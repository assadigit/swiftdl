// Session 9.1 (NOTIFICATIONS-SPEC §5 "Sound playback architecture" /
// §6 "Platform behavior" / MASTER-IMPLEMENTATION-PLAN Phase 9.1): the
// sound playback infrastructure for the five download events.
//
// The route decision (DECISIONS.md #30): playback is NATIVE. The Rust
// process owns the audio stream through rodio/CPAL — WASAPI on Windows,
// CoreAudio on macOS, ALSA on Linux — never the WebView. An in-page
// <audio> route would be subject to the WebView's autoplay policies
// (tauri#9968: WebView2 refused programmatic playback without a user
// gesture until wry force-enabled the flag) and to media suspension when
// the app is hidden or backgrounded (WebKit bug 203293: WKWebView media
// stops when the app leaves the foreground; WebView2 hosts may suspend
// the webview entirely, which stops media). SwiftDL+ lives in the tray by
// design — downloads finish while the main window is closed to it — so a
// WebView-bound sound would die exactly when it is needed. The native
// route plays from the manager's own process: window visibility is
// irrelevant, the OS's own volume and mute govern the sound (§5), and no
// OS permission is involved (§6).
//
// The delivered assets (Session 9.2, Bundle B —
// SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip, validated per ASSET-HANDOFF
// §3 / NOTIFICATIONS-SPEC §7 and preserved byte-identical at
// assets/swiftdl-plus/sounds-v1/): the five §7 WAVs live in the production
// pipeline at app/src-tauri/sounds/ and ship through tauri.conf.json's
// bundle.resources "sounds/": "sounds/" mapping, so the resolver finds
// them at resource_dir()/sounds/<asset> in an installed app and beside
// the app crate on a dev run. They are integrated exactly as delivered —
// never regenerated, re-encoded or "improved". A resolver that somehow
// finds none (a broken install) logs once and plays nothing; nothing is
// ever substituted. The test double records what WOULD play, and it
// lives inside the tests only.
//
// Where events come from (§5): the authoritative manager, never a visual
// component. Session 8.2's EventGate already produces exactly the five
// deduped, transition-true events; this service SUBSCRIBES at the
// manager's own fired-loops (schedule()/finish()) and never re-derives a
// transition — a remount, a hydration pass or a reopened page cannot
// replay a sound, because it cannot fire an event there in the first
// place.

use std::collections::VecDeque;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc;
use std::sync::{Arc, Mutex};

use crate::manager::DownloadEvent;
use tauri::{AppHandle, Manager};

/// NOTIFICATIONS-SPEC §2/§7: each of the five download events names its
/// bundled sound asset. These five are the whole mapping — nothing else
/// has a sound. The delivered files (Session 9.2, Bundle B) live in the
/// production pipeline at app/src-tauri/sounds/ and resolve through
/// `resolve_asset` below.
pub fn asset_for(ev: &DownloadEvent) -> &'static str {
    SoundKey::of(ev).asset()
}

/// The five event keys as the sound layer sees them (§2). A failure with
/// a safe reason and one without are the same cue.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum SoundKey {
    Started,
    Paused,
    Resumed,
    Completed,
    Failed,
}

/// §5: completion and failure are the news — they outrank the transient
/// start/pause/resume cues, and a failure must never be drowned out by a
/// just-fired start.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
enum Priority {
    High,
    Low,
}

impl SoundKey {
    fn of(ev: &DownloadEvent) -> Self {
        match ev {
            DownloadEvent::Started => Self::Started,
            DownloadEvent::Paused => Self::Paused,
            DownloadEvent::Resumed => Self::Resumed,
            DownloadEvent::Completed => Self::Completed,
            DownloadEvent::Failed(_) => Self::Failed,
        }
    }

    fn asset(&self) -> &'static str {
        match self {
            Self::Started => "download-started.wav",
            Self::Paused => "download-paused.wav",
            Self::Resumed => "download-resumed.wav",
            Self::Completed => "download-completed.wav",
            Self::Failed => "download-failed.wav",
        }
    }

    fn priority(&self) -> Priority {
        match self {
            Self::Completed | Self::Failed => Priority::High,
            Self::Started | Self::Paused | Self::Resumed => Priority::Low,
        }
    }
}

/// How many sounds may wait at once (§5: "a small queue" — three is the
/// most a user can meaningfully parse anyway).
const MAX_PENDING: usize = 3;

/// The anti-stacking policy (§5) as pure logic, mirroring the EventGate's
/// design: no OS audio in here, so every rule is unit-testable.
///
/// - Never overlap: the service plays one asset at a time (the backend
///   blocks until a sound finishes — see `NativeBackend`).
/// - Same-key coalescing: a key already waiting plays once — a burst of
///   three simultaneous starts is one start cue, not a pile-up.
/// - Priority: a High event (completed/failed) is inserted before any
///   waiting Low ones, so the news plays next, not after two stale
///   transient cues; when the queue is full, a High event displaces the
///   OLDEST waiting Low one — never the reverse (no transient cue ever
///   displaces news).
/// - Depth cap: past `MAX_PENDING`, an incoming Low event is dropped (a
///   stale cue is no loss) and an incoming High event is dropped only
///   when every slot already holds High news.
#[derive(Default)]
struct SoundQueue {
    pending: VecDeque<SoundKey>,
}

impl SoundQueue {
    fn push(&mut self, key: SoundKey) {
        // Coalesce: a key already waiting says it once.
        if self.pending.contains(&key) {
            return;
        }
        if self.pending.len() >= MAX_PENDING {
            match key.priority() {
                Priority::High => {
                    // Displace the oldest waiting Low cue — the queue is
                    // full, and news outranks a transient cue.
                    match self.pending.iter().position(|k| k.priority() == Priority::Low) {
                        Some(i) => {
                            self.pending.remove(i);
                        }
                        // All slots hold High events already: keep them.
                        None => return,
                    }
                }
                Priority::Low => return,
            }
        }
        // High events jump ahead of waiting Low ones (after any High
        // events already waiting, keeping their order); Low events take
        // their place at the end.
        let at = match key.priority() {
            Priority::High => self
                .pending
                .iter()
                .rposition(|k| k.priority() == Priority::High)
                .map_or(0, |i| i + 1),
            Priority::Low => self.pending.len(),
        };
        self.pending.insert(at, key);
    }

    fn pop(&mut self) -> Option<SoundKey> {
        self.pending.pop_front()
    }

    fn clear(&mut self) {
        self.pending.clear();
    }
}

/// Plays one bundled asset, blocking until it has finished. Called only
/// on the sound worker thread — the blocking IS the serialization that
/// keeps events from overlapping (§5).
pub trait SoundBackend: Send + Sync {
    fn play(&self, asset: &str);
}

/// The sound service (§5): the one entry the manager calls per
/// authoritative gate-fired event, and the global gate for it. The gate
/// is the 8.1 "Notification sounds" preference (`notify_sounds`) ALONE —
/// sounds are independent of the desktop-notifications master (§1) — and
/// the manager keeps it in step at launch and on every settings save, so
/// "off" means no event sound ever, including one already waiting.
pub struct SoundService {
    enabled: Arc<AtomicBool>,
    queue: Arc<Mutex<SoundQueue>>,
    backend: Arc<dyn SoundBackend>,
    tx: Mutex<mpsc::Sender<()>>,
}

impl SoundService {
    pub fn new(backend: Arc<dyn SoundBackend>) -> Self {
        let (tx, rx) = mpsc::channel();
        let enabled = Arc::new(AtomicBool::new(false));
        let queue = Arc::new(Mutex::new(SoundQueue::default()));
        let worker_queue = queue.clone();
        let worker_enabled = enabled.clone();
        let worker_backend = backend.clone();
        std::thread::Builder::new()
            .name("swiftdl-sound".into())
            .spawn(move || {
                // Each wake drains the queue serially; sounds never
                // overlap because play() blocks to the end of each one.
                while rx.recv().is_ok() {
                    loop {
                        if !worker_enabled.load(Ordering::Relaxed) {
                            worker_queue.lock().unwrap().clear();
                            break;
                        }
                        let key = worker_queue.lock().unwrap().pop();
                        match key {
                            None => break,
                            Some(k) => worker_backend.play(k.asset()),
                        }
                    }
                }
            })
            .expect("sound worker thread");
        Self { enabled, queue, backend, tx: Mutex::new(tx) }
    }

    /// The notify_sounds preference: off drops events outright and
    /// silences whatever was waiting.
    pub fn set_enabled(&self, on: bool) {
        self.enabled.store(on, Ordering::Relaxed);
        if !on {
            self.queue.lock().unwrap().clear();
        }
    }

    /// One authoritative gate-fired event from the manager (Session 8.2's
    /// deduped stream — this service never re-derives a transition).
    pub fn play(&self, ev: &DownloadEvent) {
        if !self.enabled.load(Ordering::Relaxed) {
            return;
        }
        {
            let mut q = self.queue.lock().unwrap();
            q.push(SoundKey::of(ev));
        }
        let _ = self.tx.lock().unwrap().send(());
    }
}

/// The pure resolution policy behind `NativeBackend::asset_path`: an
/// installed app resolves `<bundled resources>/sounds/<asset>` first; a
/// dev run (resources not yet copied) falls back to the source tree
/// beside the app crate. Local files only — the caller passes the app's
/// `resource_dir()` and the crate's own manifest dir, and tests inject
/// their own directories.
fn resolve_asset(bundled_dir: Option<&Path>, dev_dir: &Path, asset: &str) -> Option<PathBuf> {
    if let Some(dir) = bundled_dir {
        let p = dir.join("sounds").join(asset);
        if p.is_file() {
            return Some(p);
        }
    }
    let dev = dev_dir.join("sounds").join(asset);
    dev.is_file().then_some(dev)
}

/// The production backend (Session 9.1's route, DECISIONS.md #30): plays
/// a bundled asset through the OS audio stack, owned by this process —
/// WASAPI on Windows, CoreAudio on macOS, ALSA on Linux (rodio/CPAL). A
/// tray-hidden or suspended window changes nothing, the OS's own volume
/// and mute apply, and no permission is requested.
///
/// The device opens lazily on the first sound that actually resolves, so
/// the pre-9.2 tree (no assets) touches no audio device at all; a machine
/// with no usable device is logged once and stays quiet — a notification
/// app must not spam a broken device (§6: document gaps, don't fake).
pub struct NativeBackend {
    app: AppHandle,
    warned: AtomicBool,
    device: Mutex<NativeDevice>,
}

enum NativeDevice {
    Unopened,
    Open { sink: rodio::MixerDeviceSink, player: rodio::Player },
    Dead,
}

impl NativeBackend {
    pub fn new(app: AppHandle) -> Self {
        Self {
            app,
            warned: AtomicBool::new(false),
            device: Mutex::new(NativeDevice::Unopened),
        }
    }

    /// Local bundled assets only (§5: never the network). The release
    /// layout resolves through the bundled resources; a dev run (cargo
    /// run / tauri dev, where resources are not yet copied) falls back to
    /// the source tree next to the app crate. The pure function is the
    /// whole resolution policy — unit-tested against injected dirs below.
    fn asset_path(&self, asset: &str) -> Option<PathBuf> {
        resolve_asset(
            self.app.path().resource_dir().ok().as_deref(),
            Path::new(env!("CARGO_MANIFEST_DIR")),
            asset,
        )
    }

    fn warn_missing_once(&self, asset: &str) {
        if !self.warned.swap(true, Ordering::Relaxed) {
            crate::log::line(&format!(
                "notification sounds: asset {asset} not resolvable (the five delivered files ship in app/src-tauri/sounds and the bundle resources); nothing plays"
            ));
        }
    }
}

impl SoundBackend for NativeBackend {
    fn play(&self, asset: &str) {
        let Some(path) = self.asset_path(asset) else {
            // The delivered set is complete, so a miss here means the
            // install is broken; log once, play nothing, never substitute.
            self.warn_missing_once(asset);
            return;
        };
        let file = match std::fs::File::open(&path) {
            Ok(f) => f,
            Err(_) => {
                self.warn_missing_once(asset);
                return;
            }
        };
        let source = match rodio::Decoder::try_from(file) {
            Ok(d) => d,
            Err(_) => {
                crate::log::line(&format!("notification sounds: could not decode {}", path.display()));
                return;
            }
        };
        // Holding the device lock through playback also serializes any
        // accidental concurrent caller: one sound at a time, always.
        let mut device = self.device.lock().unwrap();
        match &mut *device {
            NativeDevice::Open { sink, player } => {
                player.append(source);
                player.sleep_until_end();
                let _ = sink; // the sink keeps the output stream alive
            }
            _ => {
                match rodio::DeviceSinkBuilder::open_default_sink() {
                    Ok(sink) => {
                        let player = rodio::Player::connect_new(sink.mixer());
                        player.append(source);
                        player.sleep_until_end();
                        *device = NativeDevice::Open { sink, player };
                    }
                    Err(e) => {
                        // No usable audio device (headless CI, no driver):
                        // log once, stay quiet forever — never fake it.
                        crate::log::line(&format!("notification sounds: no usable audio device ({e}); staying quiet"));
                        *device = NativeDevice::Dead;
                    }
                }
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// The test double: records what WOULD play — no audio, ever, and
    /// nothing fabricated. Lives inside the tests only (spec §2: test
    /// doubles, not shipped assets).
    struct RecordingBackend {
        played: Mutex<Vec<String>>,
        ms: u64,
    }

    impl RecordingBackend {
        fn new() -> Self {
            Self { played: Mutex::new(vec![]), ms: 0 }
        }
        /// Simulates a short sound so the mid-queue disable race is real.
        fn slow() -> Self {
            Self { played: Mutex::new(vec![]), ms: 30 }
        }
    }

    impl SoundBackend for RecordingBackend {
        fn play(&self, asset: &str) {
            std::thread::sleep(std::time::Duration::from_millis(self.ms));
            self.played.lock().unwrap().push(asset.to_string());
        }
    }

    /// Waits up to 2 s for `cond`, polling — the service's worker thread
    /// is real, so tests wait for its work to land.
    fn settle<F: Fn() -> bool>(cond: F) -> bool {
        for _ in 0..400 {
            if cond() {
                return true;
            }
            std::thread::sleep(std::time::Duration::from_millis(5));
        }
        cond()
    }

    #[test]
    fn the_five_events_name_exactly_the_five_assets() {
        let pairs = [
            (DownloadEvent::Started, "download-started.wav"),
            (DownloadEvent::Paused, "download-paused.wav"),
            (DownloadEvent::Resumed, "download-resumed.wav"),
            (DownloadEvent::Completed, "download-completed.wav"),
            (DownloadEvent::Failed(Some("The site refused the download (403).".into())), "download-failed.wav"),
        ];
        let mut assets: Vec<&str> = pairs.iter().map(|(ev, _)| asset_for(ev)).collect();
        assets.sort_unstable();
        assert_eq!(
            assets,
            ["download-completed.wav", "download-failed.wav", "download-paused.wav", "download-resumed.wav", "download-started.wav"],
            "the mapping covers exactly the five §2 event keys"
        );
        assert_eq!(asset_for(&DownloadEvent::Failed(None)), "download-failed.wav", "a failure with no safe reason is the same cue");
    }

    #[test]
    fn a_burst_of_the_same_key_plays_once() {
        let mut q = SoundQueue::default();
        q.push(SoundKey::Started);
        q.push(SoundKey::Started);
        q.push(SoundKey::Started);
        assert_eq!(q.pop(), Some(SoundKey::Started), "three simultaneous starts are one cue");
        assert_eq!(q.pop(), None);
        // While one started cue waits, another started coalesces into it;
        // a different key does not.
        q.push(SoundKey::Started);
        q.push(SoundKey::Paused);
        q.push(SoundKey::Started);
        assert_eq!(q.pop(), Some(SoundKey::Started));
        assert_eq!(q.pop(), Some(SoundKey::Paused));
        assert_eq!(q.pop(), None);
    }

    #[test]
    fn completion_and_failure_outrank_the_transient_cues() {
        let mut q = SoundQueue::default();
        q.push(SoundKey::Started);
        q.push(SoundKey::Paused);
        // The news arrives last but plays first: a failure must not be
        // drowned out by a just-fired start (spec §5).
        q.push(SoundKey::Failed);
        assert_eq!(q.pop(), Some(SoundKey::Failed));
        assert_eq!(q.pop(), Some(SoundKey::Started));
        assert_eq!(q.pop(), Some(SoundKey::Paused));
        assert_eq!(q.pop(), None);
        // High events keep their own order among themselves.
        q.push(SoundKey::Failed);
        q.push(SoundKey::Completed);
        assert_eq!(q.pop(), Some(SoundKey::Failed));
        assert_eq!(q.pop(), Some(SoundKey::Completed));
    }

    #[test]
    fn a_high_event_displaces_the_oldest_low_one_when_full() {
        let mut q = SoundQueue::default();
        q.push(SoundKey::Started);
        q.push(SoundKey::Paused);
        q.push(SoundKey::Resumed);
        q.push(SoundKey::Failed);
        assert_eq!(q.pop(), Some(SoundKey::Failed), "the news plays first");
        assert_eq!(q.pop(), Some(SoundKey::Paused), "the oldest transient cue gave way");
        assert_eq!(q.pop(), Some(SoundKey::Resumed));
        assert_eq!(q.pop(), None);
    }

    #[test]
    fn lows_never_take_a_slot_from_high_news() {
        let mut q = SoundQueue::default();
        // The two High keys wait; a Low cue may queue behind them (there
        // is room) but never displaces one, and once the queue is full it
        // is the incoming Low that drops — not the news.
        q.push(SoundKey::Completed);
        q.push(SoundKey::Failed);
        q.push(SoundKey::Started); // room: appended → [C, F, S]
        q.push(SoundKey::Paused); // full → dropped (Low)
        q.push(SoundKey::Resumed); // full → dropped (Low)
        q.push(SoundKey::Completed); // coalesces (a High already waits)
        q.push(SoundKey::Failed); // coalesces
        assert_eq!(q.pop(), Some(SoundKey::Completed), "the news kept its slot");
        assert_eq!(q.pop(), Some(SoundKey::Failed));
        assert_eq!(q.pop(), Some(SoundKey::Started), "the transient cue that fit played after the news");
        assert_eq!(q.pop(), None, "the dropped and coalesced events are gone, not stacked");
        // (With today's five keys, only two distinct High events exist and
        // coalescing caps pending High news at two — the drop-incoming-High
        // branch of `push` is defensive for any future High key, which is
        // why it is not exercised here.)
    }

    #[test]
    fn the_sounds_off_gate_means_no_event_sound_ever() {
        let backend = Arc::new(RecordingBackend::new());
        let service = SoundService::new(backend.clone());
        // Off: nothing plays, and nothing is even queued.
        service.play(&DownloadEvent::Completed);
        std::thread::sleep(std::time::Duration::from_millis(120));
        assert!(backend.played.lock().unwrap().is_empty(), "off = the service never plays");
        // On: the gate's events route to the backend.
        service.set_enabled(true);
        service.play(&DownloadEvent::Completed);
        assert!(settle(|| backend.played.lock().unwrap().len() == 1), "on routes the gate's events to the adapter");
        assert_eq!(backend.played.lock().unwrap()[0], "download-completed.wav");
        // Off again: back to silence, permanently.
        service.set_enabled(false);
        service.play(&DownloadEvent::Failed(None));
        std::thread::sleep(std::time::Duration::from_millis(120));
        assert_eq!(backend.played.lock().unwrap().len(), 1, "off drops events outright (spec §1)");
    }

    #[test]
    fn the_service_plays_events_serially_under_the_queue_policy() {
        let backend = Arc::new(RecordingBackend::new());
        let service = SoundService::new(backend.clone());
        service.set_enabled(true);
        // A rapid burst, in a poor order: the failure must not be
        // drowned out — it plays first, then the transient cues, in
        // their arrival order, one after another (never overlapping).
        service.play(&DownloadEvent::Started);
        service.play(&DownloadEvent::Failed(None));
        service.play(&DownloadEvent::Paused);
        assert!(settle(|| backend.played.lock().unwrap().len() == 3));
        assert_eq!(
            *backend.played.lock().unwrap(),
            vec!["download-failed.wav", "download-started.wav", "download-paused.wav"],
            "serial playback, priority order, no overlap"
        );
    }

    #[test]
    fn disabling_mid_queue_stops_the_rest() {
        let backend = Arc::new(RecordingBackend::slow());
        let service = SoundService::new(backend.clone());
        service.set_enabled(true);
        service.play(&DownloadEvent::Started);
        service.play(&DownloadEvent::Paused);
        service.play(&DownloadEvent::Resumed);
        service.set_enabled(false);
        // At most the in-flight sound finishes; the rest are dropped.
        std::thread::sleep(std::time::Duration::from_millis(200));
        let n = backend.played.lock().unwrap().len();
        assert!(n <= 1, "off silences even a pending queue (at most the in-flight sound finishes): {n}");
        service.play(&DownloadEvent::Completed);
        std::thread::sleep(std::time::Duration::from_millis(120));
        assert_eq!(backend.played.lock().unwrap().len(), n, "still off: no event sound, ever");
    }

    // ---- Session 9.2: the delivered Bundle B assets (integration) ----

    /// A unique scratch dir under the system temp dir, for resolver tests.
    fn scratch_dir(tag: &str) -> PathBuf {
        let d = std::env::temp_dir().join(format!(
            "swiftdl-sounds-test-{}-{tag}",
            std::process::id()
        ));
        let _ = std::fs::remove_dir_all(&d);
        std::fs::create_dir_all(d.join("sounds")).unwrap();
        d
    }

    #[test]
    fn the_resolver_picks_bundled_resources_before_the_dev_tree() {
        let bundled = scratch_dir("bundled");
        let dev = scratch_dir("dev");
        // Both locations carry a file: the bundled resource wins.
        std::fs::write(bundled.join("sounds").join("a.wav"), b"bundled").unwrap();
        std::fs::write(dev.join("sounds").join("a.wav"), b"dev").unwrap();
        let resolved = resolve_asset(Some(&bundled), &dev, "a.wav").unwrap();
        assert_eq!(
            std::fs::read(&resolved).unwrap(),
            b"bundled",
            "an installed app resolves resource_dir()/sounds/<asset> first"
        );
        // The dev fallback only when the bundled location lacks the asset.
        std::fs::remove_file(bundled.join("sounds").join("a.wav")).unwrap();
        let resolved = resolve_asset(Some(&bundled), &dev, "a.wav").unwrap();
        assert_eq!(
            std::fs::read(&resolved).unwrap(),
            b"dev",
            "a dev run falls back to the source tree beside the app crate"
        );
        // Neither location has it: no resolution, no guess, nothing else.
        std::fs::remove_file(dev.join("sounds").join("a.wav")).unwrap();
        assert!(resolve_asset(Some(&bundled), &dev, "a.wav").is_none());
        // A dev dir without a bundled dir at all (resource_dir() err'd).
        std::fs::write(dev.join("sounds").join("b.wav"), b"dev").unwrap();
        assert!(resolve_asset(None, &dev, "b.wav").is_some());
        let _ = std::fs::remove_dir_all(&bundled);
        let _ = std::fs::remove_dir_all(&dev);
    }

    #[test]
    fn the_delivery_is_exactly_the_five_assets_in_the_pipeline_dir() {
        // The production pipeline directory holds exactly the five §7
        // names — the whole delivered set, nothing more, nothing else.
        let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("sounds");
        let mut names: Vec<String> = std::fs::read_dir(&dir)
            .unwrap()
            .map(|e| e.unwrap().file_name().to_string_lossy().into_owned())
            .collect();
        names.sort();
        let expected: Vec<String> = [
            "download-completed.wav",
            "download-failed.wav",
            "download-paused.wav",
            "download-resumed.wav",
            "download-started.wav",
        ]
        .iter()
        .map(|s| s.to_string())
        .collect();
        assert_eq!(
            names, expected,
            "app/src-tauri/sounds/ carries exactly the five delivered files"
        );
    }

    #[test]
    fn the_pipeline_copy_is_byte_identical_to_the_preserved_bundle_payload() {
        // The asset protocol (ASSET-HANDOFF §4.5): the delivered bundle is
        // preserved byte-identical under assets/swiftdl-plus/sounds-v1/,
        // and the pipeline copy must be the very same bytes — integrated
        // as delivered, never re-encoded.
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("../..");
        let preserved = root.join("assets/swiftdl-plus/sounds-v1/sounds");
        let pipeline = Path::new(env!("CARGO_MANIFEST_DIR")).join("sounds");
        for key in [SoundKey::Started, SoundKey::Paused, SoundKey::Resumed, SoundKey::Completed, SoundKey::Failed] {
            let a = std::fs::read(preserved.join(key.asset())).unwrap();
            let b = std::fs::read(pipeline.join(key.asset())).unwrap();
            assert_eq!(
                a, b,
                "the pipeline copy of {} must be byte-identical to the preserved bundle payload",
                key.asset()
            );
        }
    }

    #[test]
    fn every_delivered_asset_decodes_through_the_production_decoder() {
        // Every delivered file must decode through the same production
        // route NativeBackend plays (rodio's WAV decoder), yielding real
        // PCM — a file that cannot decode would be a silent integration
        // failure (the service would queue it and emit nothing).
        let dir = Path::new(env!("CARGO_MANIFEST_DIR")).join("sounds");
        for key in [SoundKey::Started, SoundKey::Paused, SoundKey::Resumed, SoundKey::Completed, SoundKey::Failed] {
            let file = std::fs::File::open(dir.join(key.asset())).unwrap();
            let mut decoder = rodio::Decoder::try_from(file)
                .unwrap_or_else(|e| panic!("{} must decode: {e}", key.asset()));
            let mut n = 0usize;
            let mut nonzero = false;
            for sample in &mut decoder {
                let s: f32 = sample;
                assert!(s.is_finite(), "{} produced a finite PCM sample", key.asset());
                if s != 0.0 {
                    nonzero = true;
                }
                n += 1;
            }
            assert!(n > 0, "{} produced real PCM samples", key.asset());
            assert!(nonzero, "{} is not silence: at least one nonzero sample", key.asset());
        }
    }
}
