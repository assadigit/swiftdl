//! The download list: queueing, persistence, live progress, and the bridge
//! between the engine and the UI. All state sits behind one mutex that is
//! never held across an `.await`.

use crate::settings::Settings;
use anyhow::Result;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::Ordering;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
use swiftdl_engine::header::{HeaderMap, HeaderName, HeaderValue};
use swiftdl_engine::{CancellationToken, Client, Outcome, Progress, Request, SpeedLimiter};
use tauri::{AppHandle, Emitter};

#[derive(Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Debug)]
#[serde(rename_all = "lowercase")]
pub enum Status {
    Queued,
    Downloading,
    Paused,
    Completed,
    Error,
}

/// Session 1 (QUEUE-STATE-AND-POWER-ACTION-MODEL §1): pause ownership —
/// WHO paused a download, so a global command can release exactly the
/// work it held. The status stays `Paused` for all of them; only the
/// origin tells a user's own pause from the queue's hold. Conceptually
/// the model doc also names a `shutdown` origin for the scheduled
/// shutdown flow — that arrives with Session 5, which owns it.
#[derive(Clone, Copy, Serialize, Deserialize, PartialEq, Eq, Debug, Default)]
#[serde(rename_all = "lowercase")]
pub enum PauseOrigin {
    /// Paused by the user for this download — the per-item Pause action,
    /// a born-paused "Download later", or a crash-restored download.
    /// Nothing but the user resumes it: never Resume queue, never Start
    /// queue, never a Start download on another file (invariant 5).
    #[default]
    User,
    /// Was active when the user paused the entire queue ("Pause queue").
    /// "Resume queue" and an explicit Start download release it; it
    /// survives restart paired with the persisted manual hold.
    GlobalHold,
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Item {
    pub id: u64,
    pub url: String,
    pub filename: String,
    pub path: PathBuf,
    pub size: Option<u64>,
    pub downloaded: u64,
    pub status: Status,
    pub error: Option<String>,
    /// Session 1: pause ownership — who set the current pause. Only
    /// meaningful while `status == Paused` (and, while a pause is in
    /// flight, as the origin the running task will record). Older
    /// downloads.json files load as `user`, the established migration
    /// pattern, which keeps every pre-Session-1 pause user-paused.
    #[serde(default)]
    pub pause_origin: PauseOrigin,
    pub category: String,
    /// Empty is the default queue.
    #[serde(default)]
    pub queue: String,
    pub added_at: u64,
    pub completed_at: Option<u64>,
    pub resumable: bool,
    /// Cookie/Referer/User-Agent captured by the browser extension. Kept so
    /// resuming still works on sites that need a login; cleared on completion.
    #[serde(default)]
    pub headers: Vec<(String, String)>,
    /// Missing byte ranges, for the connection map. Empty when complete or
    /// when the server can't do ranges.
    #[serde(default)]
    pub remaining: Vec<(u64, u64)>,
    /// Live `(start, pos, end)` per connection segment, for the download
    /// window's connection view.
    #[serde(default, skip_deserializing)]
    pub segments: Vec<(u64, u64, u64)>,
    /// Bytes per second, smoothed. Live only, not meaningful on disk.
    #[serde(default, skip_deserializing)]
    pub speed: f64,
    #[serde(default, skip_deserializing)]
    pub connections: usize,
    /// yt-dlp format for downloads from video sites (YouTube and others),
    /// which go through yt-dlp instead of the engine.
    #[serde(default)]
    pub format: Option<String>,
    /// For a torrent or magnet link: the files chosen (empty = all). Its
    /// presence marks the download as a torrent.
    #[serde(default)]
    pub torrent_files: Option<Vec<usize>>,
    /// Live status text, such as "Merging video and audio".
    #[serde(default, skip_deserializing)]
    pub note: Option<String>,
    /// SHA-256 the user gave to check the finished file against.
    #[serde(default)]
    pub checksum: Option<String>,
    /// Other addresses of the same file (from a Metalink).
    #[serde(default)]
    pub mirrors: Vec<String>,
    /// The finished file matched `checksum`.
    #[serde(default)]
    pub verified: bool,
}

/// A download sent by the browser extension, waiting for the user to
/// confirm it in the Add dialog.
#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Incoming {
    pub url: String,
    #[serde(default)]
    pub filename: Option<String>,
    #[serde(default)]
    pub referrer: Option<String>,
    #[serde(default)]
    pub cookies: Option<String>,
    #[serde(default)]
    pub user_agent: Option<String>,
    /// A video's qualities, read by the extension from the page itself, so
    /// the New download window can show them without asking yt-dlp.
    #[serde(default)]
    pub qualities: Option<Vec<crate::media::Quality>>,
    /// Which of `qualities` the user clicked.
    #[serde(default)]
    pub pick: Option<usize>,
}

impl Incoming {
    /// A usable file name sent by the extension (e.g. a video page's title),
    /// if it has an extension; otherwise the server's name is better.
    pub fn suggested_name(&self) -> Option<String> {
        let name: String = self.filename.as_deref()?.chars().map(|c| if "<>:\"/\\|?*".contains(c) || c.is_control() { '_' } else { c }).collect();
        let name = name.trim().trim_end_matches('.').to_string();
        Path::new(&name).extension().is_some().then_some(name)
    }

    pub fn headers(&self) -> Vec<(String, String)> {
        let mut h = vec![];
        if let Some(c) = self.cookies.as_ref().filter(|c| !c.is_empty()) {
            h.push(("Cookie".into(), c.clone()));
        }
        if let Some(r) = self.referrer.as_ref().filter(|r| !r.is_empty()) {
            h.push(("Referer".into(), r.clone()));
        }
        if let Some(u) = self.user_agent.as_ref().filter(|u| !u.is_empty()) {
            h.push(("User-Agent".into(), u.clone()));
        }
        h
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AddRequest {
    pub url: String,
    pub filename: String,
    pub dir: PathBuf,
    #[serde(default)]
    pub headers: Vec<(String, String)>,
    /// False adds it paused ("Download later").
    pub start: bool,
    /// Label of the window this was added from (the "New download"
    /// window), which then becomes the download's progress window.
    #[serde(default)]
    pub window: Option<String>,
    /// yt-dlp format, for a video-site download (see `Item::format`).
    #[serde(default)]
    pub format: Option<String>,
    /// Expected size, when known up front (video qualities).
    #[serde(default)]
    pub size: Option<u64>,
    /// SHA-256 to check the finished file against.
    #[serde(default)]
    pub checksum: Option<String>,
    /// Other addresses of the same file.
    #[serde(default)]
    pub mirrors: Vec<String>,
    /// A torrent: the files to download (see `Item::torrent_files`).
    #[serde(default)]
    pub torrent_files: Option<Vec<usize>>,
}

struct Running {
    path: PathBuf,
    cancel: CancellationToken,
    progress: Arc<Progress>,
    last: (u64, Instant),
    speed: f64,
    note: crate::media::Note,
    /// Session 1: the pause origin of the cancel this task's end records
    /// — `None` until something asks for a pause. A user pause always
    /// overwrites it (sticky, invariant 5); the global hold only takes
    /// downloads nobody else asked to pause.
    cancel_origin: Option<PauseOrigin>,
}

struct Inner {
    items: Vec<Item>,
    settings: Settings,
    running: HashMap<u64, Running>,
    pending: Vec<Incoming>,
    /// Downloads caught from the browser, waiting in a "New download" window.
    confirms: HashMap<u64, Incoming>,
    next_confirm: u64,
    /// Download id -> label of the window showing its progress.
    windows: HashMap<u64, String>,
    /// Plain-file downloads asked to ignore saved progress on their next start.
    restart: std::collections::HashSet<u64>,
    /// Session 8.2 (NOTIFICATIONS-SPEC §3): transition truth and dedup
    /// for the five download events, kept in step with `items` under the
    /// same lock.
    events: EventGate,
    next_id: u64,
    dirty: bool,
}

pub struct DownloadManager {
    app: AppHandle,
    client: Client,
    limiter: Arc<SpeedLimiter>,
    /// The tray's "Ignore speed limit" is on.
    limit_off: std::sync::atomic::AtomicBool,
    data_dir: PathBuf,
    /// One-shot: this launch came with --filetypes ("Manage in SwiftDL" in
    /// the extension popup), so the UI opens Settings on the File types tab
    /// at boot and clears the flag.
    filetypes_tab: std::sync::atomic::AtomicBool,
    /// Session 9.1 (NOTIFICATIONS-SPEC §5): the sound playback service —
    /// it subscribes to the EventGate's fired events through this
    /// manager's own call sites, never a UI render, and its single gate
    /// is the notify_sounds preference (independent of the desktop-
    /// notifications master, spec §1).
    sounds: crate::sounds::SoundService,
    inner: Mutex<Inner>,
}

impl DownloadManager {
    pub fn new(app: AppHandle, data_dir: PathBuf, default_download_dir: PathBuf) -> Result<Arc<Self>> {
        std::fs::create_dir_all(&data_dir)?;
        let mut settings: Settings = load_json(&data_dir.join("settings.json")).unwrap_or_default();
        settings.tidy_categories();
        settings.tidy_file_types();
        settings.tidy_update_interval();
        settings.tidy_shutdown();
        if settings.download_dir.as_os_str().is_empty() {
            settings.download_dir = default_download_dir;
        }
        let mut items: Vec<Item> = load_json(&data_dir.join("downloads.json")).unwrap_or_default();
        tidy_loaded_items(&mut items, &settings.queues, settings.manual_hold);
        for item in &mut items {
            if item.status != Status::Completed && item.remaining.is_empty() {
                item.remaining = swiftdl_engine::saved_remaining(&item.path).unwrap_or_default();
            }
        }
        let next_id = items.iter().map(|i| i.id).max().unwrap_or(0) + 1;
        // Session 9.1 (NOTIFICATIONS-SPEC §5/§6): the sound service rides
        // the native OS audio stack through this process (rodio/CPAL), not
        // the WebView — SwiftDL+ lives in the tray while downloads finish,
        // and WebView media is not reliable there (DECISIONS.md #30).
        let sounds_on = settings.notify_sounds;
        let sounds = crate::sounds::SoundService::new(std::sync::Arc::new(
            crate::sounds::NativeBackend::new(app.clone()),
        ));
        let mgr = Arc::new(Self {
            app,
            client: {
                crate::media::set_proxy(&settings.proxy);
                crate::media::set_bind(&settings.bind_address);
                swiftdl_engine::build_client_opts(&settings.proxy, &settings.bind_address)?
            },
            limit_off: std::sync::atomic::AtomicBool::new(false),
            limiter: Arc::new(SpeedLimiter::new(settings.speed_limit_kib * 1024)),
            data_dir,
            filetypes_tab: std::sync::atomic::AtomicBool::new(false),
            sounds,
            inner: Mutex::new(Inner {
                items,
                settings,
                running: HashMap::new(),
                pending: vec![],
                confirms: HashMap::new(),
                next_confirm: 1,
                windows: HashMap::new(),
                restart: std::collections::HashSet::new(),
                events: EventGate::default(),
                next_id,
                dirty: false,
            }),
        });
        // Session 8.2 (spec §3): what came back from disk is a baseline, not
        // a transition — nothing notifies at launch. But it decides how the
        // first live transition reads: a restored stopped download resumes
        // when it transfers again, and a restored queued one drains silently
        // at startup instead of announcing a "start" the user never saw.
        {
            let mut g = mgr.inner.lock().unwrap();
            let seeds: Vec<(u64, Status)> = g.items.iter().map(|i| (i.id, i.status)).collect();
            for (id, status) in seeds {
                g.events.restored_as(id, status);
            }
        }
        // Session 9.1 (NOTIFICATIONS-SPEC §1): the "Notification sounds"
        // preference (8.1) gates the service from the first moment;
        // set_settings keeps it in step on every save.
        mgr.sounds.set_enabled(sounds_on);
        Ok(mgr)
    }

    pub fn client(&self) -> &Client {
        &self.client
    }

    pub fn app_handle(&self) -> &AppHandle {
        &self.app
    }

    pub fn settings(&self) -> Settings {
        self.inner.lock().unwrap().settings.clone()
    }

    pub fn snapshot(&self) -> Vec<Item> {
        self.inner.lock().unwrap().items.clone()
    }

    /// Where a file of this category goes by default.
    pub fn default_dir(&self, category: &str) -> PathBuf {
        self.settings().category_dir(category)
    }

    /// The category of a file name, by the extensions set in Settings.
    pub fn category(&self, filename: &str) -> String {
        self.settings().category_of(filename)
    }

    pub fn add(self: &Arc<Self>, req: AddRequest) -> u64 {
        let filename = req.filename.trim().to_string();
        let path = swiftdl_engine::resolve_dest(&req.dir, &filename);
        // Before taking the lock: `category` takes it too (#32).
        let category = self.category(&filename);
        let id = {
            let mut g = self.inner.lock().unwrap();
            if req.start {
                // Session 1 (QUEUE-STATE-AND-POWER-ACTION-MODEL §3, explicit
                // Start download): a start request releases the manual
                // global hold and the work it held — individually paused
                // downloads keep their pause, and the schedule window and
                // the global concurrency ceiling still gate what may
                // actually start. One critical section, before the item
                // joins the queue, so nothing can start mid-override.
                g.settings.manual_hold = false;
                release_globally_held(&mut g.items);
            }
            let id = g.next_id;
            g.next_id += 1;
            g.items.push(Item {
                id,
                url: req.url,
                filename: path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or(filename.clone()),
                category,
                queue: String::new(),
                path,
                size: req.size,
                downloaded: 0,
                status: if req.start { Status::Queued } else { Status::Paused },
                // "Download later" is born paused as the user's choice —
                // Resume queue must never release it (invariant 5/§3).
                pause_origin: PauseOrigin::User,
                error: None,
                added_at: now_ms(),
                completed_at: None,
                resumable: true,
                headers: req.headers,
                remaining: vec![],
                segments: vec![],
                speed: 0.0,
                connections: 0,
                format: req.format,
                torrent_files: req.torrent_files,
                note: None,
                checksum: req.checksum,
                mirrors: req.mirrors,
                verified: false,
            });
            if let Some(label) = req.window {
                g.windows.insert(id, label);
            }
            // Session 8.2 (spec §3): "Download later" is born paused, so its
            // first active transfer later reads as a resume; creating the
            // record itself is not a start event.
            g.events.born(id, !req.start);
            id
        };
        self.changed();
        if req.start {
            // The hold change must outlive a crash: persist it (and the
            // new item) right away, like Pause/Resume queue do.
            self.save();
        }
        self.schedule();
        id
    }

    pub fn pause(self: &Arc<Self>, ids: &[u64]) {
        {
            let mut g = self.inner.lock().unwrap();
            let mut stopped_waiting: Vec<u64> = vec![];
            for id in ids {
                if let Some(r) = g.running.get_mut(id) {
                    // Session 1: a user pause owns the pause it starts,
                    // over any earlier in-flight ask (sticky — invariant 5:
                    // Resume queue can never release it).
                    r.cancel_origin = Some(PauseOrigin::User);
                    r.cancel.cancel(); // the task marks it paused when it stops
                } else if let Some(item) = g.items.iter_mut().find(|i| i.id == *id && i.status == Status::Queued) {
                    item.status = Status::Paused;
                    item.pause_origin = PauseOrigin::User;
                    stopped_waiting.push(*id);
                }
            }
            // Session 8.2 (spec §3): pausing a download that never
            // transferred is not a pause event — nothing was paused. But it
            // now counts as stopped, so its first transfer later reads as a
            // resume, not a start. (An active one's pause notifies from
            // finish(), where the real transition lands.)
            for id in stopped_waiting {
                g.events.observe(id, Status::Paused, None);
            }
        }
        self.changed();
    }

    pub fn resume(self: &Arc<Self>, ids: &[u64]) {
        {
            let mut g = self.inner.lock().unwrap();
            for item in g.items.iter_mut().filter(|i| ids.contains(&i.id)) {
                if matches!(item.status, Status::Paused | Status::Error) {
                    item.status = Status::Queued;
                    item.error = None;
                }
            }
        }
        self.changed();
        self.schedule();
    }

    /// Session 1 (QUEUE-STATE-AND-POWER-ACTION-MODEL §3): Pause queue.
    /// One critical section persists the manual global hold — blocking new
    /// starts before anything else can run — then pauses every active
    /// download across every named queue as the hold's own work (the
    /// running task's end, `finish()`, is the pause/checkpoint
    /// acknowledgement; an item shows Paused only after its transfer
    /// really stopped with its state saved). Waiting items keep waiting:
    /// the hold is what stops their starts, so the waiting order is
    /// untouched. A download the user already asked to pause keeps the
    /// user's ownership.
    pub fn pause_queue(self: &Arc<Self>) {
        {
            let mut g = self.inner.lock().unwrap();
            g.settings.manual_hold = true;
            mark_running_globally_held(&mut g.running);
        }
        self.changed();
        self.save();
        let _ = self.app.emit("settings", self.settings());
    }

    /// Session 1 (model doc §3): Resume queue. Clears the manual hold
    /// (persisted) and releases only the work the global pause held, back
    /// to waiting in place — a download paused by the user stays paused,
    /// whatever its queue. The scheduler then decides what may actually
    /// start: the start-at/daily-window schedule and the global
    /// concurrency ceiling still apply, so a closed window means
    /// Scheduled, never a silent start.
    pub fn resume_queue(self: &Arc<Self>) {
        {
            let mut g = self.inner.lock().unwrap();
            g.settings.manual_hold = false;
            release_globally_held(&mut g.items);
        }
        self.changed();
        self.save();
        let _ = self.app.emit("settings", self.settings());
        self.schedule();
    }

    /// Session 1 (model doc §3): Start queue — a nudge, never a bypass.
    /// It only ever starts eligible waiting work: the manual hold stays,
    /// the start-at/daily-window schedule stays, and the global
    /// concurrency ceiling decides how much. (Resume queue is the
    /// command that clears a manual hold.)
    pub fn start_queue(self: &Arc<Self>) {
        self.schedule();
    }

    /// Re-queues stopped downloads to start from byte 0 (discarding mismatched
    /// or non-resumable saved progress).
    pub fn restart(self: &Arc<Self>, ids: &[u64]) {
        {
            let mut g = self.inner.lock().unwrap();
            let marked = mark_restart(&mut g.items, ids);
            g.restart.extend(marked);
        }
        self.changed();
        self.schedule();
    }

    pub fn remove(self: &Arc<Self>, ids: &[u64], delete_files: bool) {
        let removed: Vec<Item> = {
            let mut g = self.inner.lock().unwrap();
            for id in ids {
                if let Some(r) = g.running.get(id) {
                    r.cancel.cancel();
                }
            }
            let (gone, keep) = std::mem::take(&mut g.items).into_iter().partition(|i| ids.contains(&i.id));
            g.items = keep;
            gone
        };
        for item in &removed {
            // Running ones clean up their own temp files when their task ends.
            if item.status != Status::Downloading {
                remove_temp_files(&item.path);
            }
            if delete_files && item.status == Status::Completed {
                let _ = std::fs::remove_file(&item.path);
            }
        }
        self.changed();
    }

    /// Makes the computer's start-up list match the setting.
    pub fn apply_autostart(&self) {
        use tauri_plugin_autostart::ManagerExt;
        let want = self.settings().run_at_startup;
        let launcher = self.app.autolaunch();
        match launcher.is_enabled() {
            Ok(now) if now != want => {
                if let Err(e) = if want { launcher.enable() } else { launcher.disable() } {
                    crate::log::line(&format!("could not change start with the computer: {e}"));
                }
            }
            Ok(_) => {}
            Err(e) => crate::log::line(&format!("could not read start with the computer: {e}")),
        }
    }

    pub fn set_settings(self: &Arc<Self>, mut settings: Settings) {
        settings.tidy_categories();
        settings.tidy_file_types();
        settings.tidy_update_interval();
        settings.tidy_shutdown();
        // A save that changed the resolved groups or the master switch bumps
        // the revision the extension compares against (spec §8.2/§9).
        // Unchanged groups keep it, so an unrelated save never pushes a
        // stale copy over the extension's.
        if self.settings().file_type_groups != settings.file_type_groups || self.settings().take_over_downloads != settings.take_over_downloads {
            settings.file_types_rev = settings.file_types_rev.saturating_add(1);
        }
        crate::media::set_proxy(&settings.proxy);
        crate::media::set_bind(&settings.bind_address);
        self.apply_limit(settings.speed_limit_kib);
        // Session 8.1 (NOTIFICATIONS-SPEC §1): the save that turns desktop
        // notifications on is the one user-understandable moment to ask the
        // OS for notification permission — never at launch, never on an
        // unrelated save. A denial is respected: the preference stays as the
        // user set it and the OS simply does not show notifications until its
        // own settings allow it again (the request fires once more on the
        // next off→on transition). The desktop plugin resolves this without
        // prompting (its documented behavior); sounds need no permission.
        if settings.notify_on_complete && !self.settings().notify_on_complete {
            use tauri_plugin_notification::NotificationExt;
            let _ = self.app.notification().request_permission();
        }
        if let Err(e) = crate::browser::offer_extension(settings.offer_extension) {
            crate::log::line(&format!("could not update browser extension offer: {e:#}"));
        }
        // Open windows (download windows) follow the theme at once.
        let _ = self.app.emit("settings", &settings);
        // Session 9.1 (NOTIFICATIONS-SPEC §1): the sounds toggle keeps
        // storing its preference (8.1) and now also gates playback — off
        // means the service never plays, a pending queue included.
        let sounds_on = settings.notify_sounds;
        {
            let mut g = self.inner.lock().unwrap();
            // Session 1: the manual global hold is queue-control state, not
            // a preference — only the queue commands and the explicit Start
            // download override change it. A Settings save carrying a copy
            // from before Pause/Resume queue must not silently flip it.
            settings.manual_hold = g.settings.manual_hold;
            clear_removed_queues(&mut g.items, &settings.queues);
            g.settings = settings;
        }
        self.sounds.set_enabled(sounds_on);
        self.changed();
        self.apply_autostart();
        self.save();
        self.schedule();
    }

    /// Saves the skipped update version without emitting "settings": that
    /// event re-opens Settings in the UI and would discard unsaved form
    /// edits while the user is in the dialog. The caller updates its local
    /// settings state from the command path instead.
    pub fn set_skipped_update_version(self: &Arc<Self>, version: String) {
        {
            let mut g = self.inner.lock().unwrap();
            if g.settings.skipped_update_version == version {
                return;
            }
            g.settings.skipped_update_version = version;
        }
        self.changed();
        self.save();
    }

    /// This launch asked for the File types tab (--filetypes, from the
    /// extension popup's "Manage in SwiftDL"); the UI reads it once at boot.
    pub fn note_filetypes_tab(&self, want: bool) {
        self.filetypes_tab.store(want, Ordering::Relaxed);
    }

    /// Takes the one-shot --filetypes request, if there was one.
    pub fn take_filetypes_tab(&self) -> bool {
        self.filetypes_tab.swap(false, Ordering::Relaxed)
    }

    fn apply_limit(&self, kib: u64) {
        let off = self.limit_off.load(Ordering::Relaxed);
        self.limiter.set_rate(if off { 0 } else { kib * 1024 });
    }

    /// The tray's "Ignore speed limit": flips it, and returns whether it is on.
    pub fn toggle_limit(&self) -> bool {
        let off = !self.limit_off.fetch_xor(true, Ordering::Relaxed);
        let kib = self.inner.lock().unwrap().settings.speed_limit_kib;
        self.apply_limit(kib);
        off
    }

    /// A Metalink link: fetches the list, then downloads the file from all its
    /// mirrors, checking the checksum it lists. Returns the file's name and
    /// how many addresses it has.
    pub async fn add_metalink(self: &Arc<Self>, url: &str) -> Result<(String, usize), String> {
        let text = self.client.get(url).send().await.map_err(|e| e.to_string())?.error_for_status().map_err(|e| e.to_string())?.text().await.map_err(|e| e.to_string())?;
        let m = crate::metalink::parse(&text).map_err(|e| format!("{e:#}"))?;
        let dir = self.default_dir(&self.category(&m.name));
        let n = m.urls.len();
        self.add(AddRequest {
            url: m.urls[0].clone(),
            filename: m.name.clone(),
            dir,
            headers: vec![],
            start: true,
            window: None,
            format: None,
            size: m.size,
            torrent_files: None,
            checksum: m.sha256,
            mirrors: m.urls[1..].to_vec(),
        });
        Ok((m.name, n))
    }

    /// Moves a waiting download to the front of the queue.
    pub fn download_next(&self, id: u64) -> bool {
        let moved = move_to_front_queued(&mut self.inner.lock().unwrap().items, id);
        if moved {
            self.changed();
            self.save();
        }
        moved
    }

    /// Session 3 (queue-control pack, model doc §6): the one authoritative
    /// reorder operation every surface shares — drag-and-drop in the main
    /// list, the menu's Move up / Move down, the drag handle's arrow keys.
    /// Moves the waiting download `id` to `pos` (0-based among the waiting
    /// set, clamped to the end), persists the new order through the same
    /// `save()` every queue change uses, and returns the position it
    /// landed at. An id that is not waiting any more — unknown, active,
    /// paused, finished — is refused: that is the race answer for a drop
    /// whose drag outlived a dispatch (the item started mid-drag), where
    /// the honest outcome is "no change, the authority re-renders the
    /// list", never a reordered active transfer. The move happens under
    /// the one mutex `schedule()` plans its starts under, so a reorder can
    /// never interleave with a dispatch: either the item was still waiting
    /// and lands at its new position before the next dispatch reads the
    /// order, or it had already started and the reorder refuses.
    pub fn reorder_queue(&self, id: u64, pos: usize) -> Result<usize, String> {
        let landed = {
            let mut g = self.inner.lock().unwrap();
            reorder_queued(&mut g.items, id, pos).ok_or_else(|| "Only waiting downloads can be reordered.".to_string())?
        };
        self.changed();
        self.save();
        Ok(landed)
    }

    /// Move a stopped or queued item to a configured queue.
    pub fn set_queue(self: &Arc<Self>, id: u64, queue: String) -> Result<(), String> {
        let queue = queue.trim().to_string();
        {
            let mut g = self.inner.lock().unwrap();
            if !queue.is_empty() && !g.settings.queues.contains_key(&queue) {
                return Err("That queue no longer exists.".into());
            }
            let item = g.items.iter_mut().find(|item| item.id == id).ok_or("Download not found.")?;
            if item.status == Status::Downloading || item.status == Status::Completed {
                return Err("Pause the download before changing its queue.".into());
            }
            item.queue = queue;
        }
        self.changed();
        self.save();
        self.schedule();
        Ok(())
    }

    /// The chosen debrid service and its token.
    pub fn debrid(&self) -> (String, String) {
        let g = self.inner.lock().unwrap();
        (g.settings.debrid_provider.clone(), g.settings.debrid_token.clone())
    }

    pub fn item(&self, id: u64) -> Option<Item> {
        self.inner.lock().unwrap().items.iter().find(|i| i.id == id).cloned()
    }

    /// A download arrived from the browser extension. Like IDM, it gets its
    /// own small "New download" window rather than the main window.
    /// Starts looking a YouTube video up, so its download starts at once.
    pub fn prepare(self: &Arc<Self>, inc: &Incoming) {
        let (client, url, headers) = (self.client.clone(), inc.url.clone(), inc.headers());
        tauri::async_runtime::spawn(async move { crate::media::prepare(&client, &url, headers).await });
    }

    pub fn incoming(self: &Arc<Self>, inc: Incoming) {
        self.prepare(&inc);
        // A new address for a paused or failed download (its link expired and
        // was clicked again on the page): that download continues instead.
        if !crate::media::is_media_url(&inc.url) && !crate::torrent::is_torrent(&inc.url, inc.filename.as_deref()) && self.has_stopped_files() {
            let this = self.clone();
            tauri::async_runtime::spawn(async move {
                if !this.continue_with(&inc).await {
                    this.incoming_as_new(inc);
                }
            });
            return;
        }
        self.incoming_as_new(inc);
    }

    fn incoming_as_new(self: &Arc<Self>, inc: Incoming) {
        // Video sites always ask: there's a quality to choose.
        if self.settings().ask_before_download || crate::media::is_media_url(&inc.url) || crate::torrent::is_torrent(&inc.url, inc.filename.as_deref()) {
            self.new_download_window(inc);
            return;
        }
        self.add_quiet(inc);
    }

    /// A link from an AI assistant (MCP) or a script: started straight away,
    /// with no window. Videos download at `quality` ("high" = up to 1080p,
    /// "best" or "audio"); files get their real name from the server first,
    /// and a fresh link for a stopped download continues it.
    pub fn add_unattended(self: &Arc<Self>, url: &str, quality: Option<&str>) -> Result<(), String> {
        let url = url.trim();
        if !(url.starts_with("http://") || url.starts_with("https://") || url.starts_with("ftp://") || url.starts_with("magnet:")) {
            return Err("Only http, https, ftp and magnet links".into());
        }
        let inc = Incoming { url: url.to_string(), filename: None, referrer: None, cookies: None, user_agent: None, qualities: None, pick: None };
        let quality = match quality.unwrap_or("high") {
            q @ ("high" | "best" | "audio") => q.to_string(),
            other => return Err(format!("Unknown quality \"{other}\": use high, best or audio")),
        };
        if crate::torrent::is_torrent(url, None) {
            // A torrent's files are chosen in its window.
            self.new_download_window(inc);
        } else if crate::media::is_media_url(url) {
            self.prepare(&inc);
            self.add_video_quietly(inc, quality);
        } else {
            self.add_quiet(inc);
        }
        Ok(())
    }

    /// Links pasted in bulk (a list, or a pattern like `file[01-50].zip`):
    /// each is probed for its name and started, without a window per file.
    pub fn add_links(self: &Arc<Self>, text: &str) -> usize {
        let links = crate::batch::expand_links(text);
        for url in &links {
            let inc = Incoming { url: url.clone(), filename: None, referrer: None, cookies: None, user_agent: None, qualities: None, pick: None };
            if crate::media::is_media_url(url) || crate::torrent::is_torrent(url, None) {
                self.new_download_window(inc);
            } else {
                self.add_quiet(inc);
            }
        }
        links.len()
    }

    /// Probes for the real file name, then starts the download right away.
    fn add_quiet(self: &Arc<Self>, inc: Incoming) {
        let this = self.clone();
        tauri::async_runtime::spawn(async move {
            if this.has_stopped_files() && this.continue_with(&inc).await {
                return;
            }
            let headers = inc.headers();
            let probed = swiftdl_engine::probe(&this.client, &inc.url, &to_header_map(&headers)).await.ok().map(|r| r.filename);
            let filename = inc.suggested_name().or(probed).unwrap_or_else(|| "download.bin".into());
            let dir = this.default_dir(&this.category(&filename));
            this.add(AddRequest { url: inc.url, filename, dir, headers, start: true, window: None, format: None, size: None, torrent_files: None, checksum: None, mirrors: vec![] });
        });
    }

    /// Opens a "New download" window for `inc`.
    /// The videos picked from a playlist, each as its own download in the chosen
    /// shape ("high", "best" or "audio"). Returns how many were added.
    pub fn add_playlist(self: &Arc<Self>, entries: &[(String, String)], mode: &str) -> usize {
        let (format, ext, category) = crate::media::playlist_format(mode);
        for (url, title) in entries {
            self.add(AddRequest {
                url: url.clone(),
                filename: format!("{}.{ext}", clean_name(title)),
                dir: self.default_dir(category),
                headers: vec![],
                start: true,
                window: None,
                format: Some(format.to_string()),
                size: None,
                torrent_files: None,
                checksum: None,
                mirrors: vec![],
            });
        }
        entries.len()
    }

    /// A video link: opens the New download window to choose a quality, unless
    /// Settings says to start straight away with a default.
    pub fn new_download_window(self: &Arc<Self>, inc: Incoming) {
        let mode = self.settings().video_default;
        if mode != "ask" && crate::media::is_media_url(&inc.url) && !crate::torrent::is_torrent(&inc.url, inc.filename.as_deref()) {
            self.add_video_quietly(inc, mode);
            return;
        }
        self.open_confirm_window(inc);
    }

    /// Looks up the video's qualities (the extension may have sent them), picks
    /// one by the default, and starts. If anything goes wrong, the window opens
    /// so the person can see why and choose.
    fn add_video_quietly(self: &Arc<Self>, inc: Incoming, mode: String) {
        let this = self.clone();
        tauri::async_runtime::spawn(async move {
            let found: Result<(String, Vec<crate::media::Quality>), String> = match inc.qualities.clone().filter(|q| !q.is_empty()) {
                Some(q) => Ok((inc.filename.clone().unwrap_or_default(), q)),
                None => crate::media::probe(&this.client, &inc.url, inc.headers()).await.map(|i| (i.title, i.qualities)).map_err(|e| format!("{e:#}")),
            };
            let picked = found.ok().and_then(|(title, qs)| {
                // A quality chosen on the page beats the default.
                let at = inc.pick.filter(|&n| n < qs.len()).or_else(|| pick_quality(&qs, &mode))?;
                Some((title, qs[at].clone()))
            });
            let Some((title, q)) = picked else {
                this.open_confirm_window(inc);
                return;
            };
            let name = format!("{}.{}", clean_name(if title.trim().is_empty() { "video" } else { &title }), q.ext);
            let category = if matches!(q.ext.as_str(), "m4a" | "mp3" | "opus" | "ogg" | "webm" | "aac" | "flac") && q.label == "Audio only" { "Music" } else { "Video" };
            let dir = this.default_dir(category);
            this.add(AddRequest {
                url: inc.url.clone(),
                filename: name,
                dir,
                headers: inc.headers(),
                start: true,
                window: None,
                format: Some(q.format),
                size: q.size,
                torrent_files: None,
                checksum: None,
                mirrors: vec![],
            });
        });
    }

    fn open_confirm_window(&self, inc: Incoming) {
        let token = {
            let mut g = self.inner.lock().unwrap();
            let token = g.next_confirm;
            g.next_confirm += 1;
            g.confirms.insert(token, inc);
            token
        };
        if let Err(e) = crate::windows::open(&self.app, &format!("new-{token}"), &format!("confirm={token}"), "New download") {
            crate::log::line(&format!("could not open the New download window: {e:#}"));
        }
    }

    pub fn take_pending(&self) -> Vec<Incoming> {
        std::mem::take(&mut self.inner.lock().unwrap().pending)
    }

    /// What a "New download" window was opened for.
    pub fn confirm_info(&self, token: u64) -> Option<Incoming> {
        self.inner.lock().unwrap().confirms.get(&token).cloned()
    }

    pub fn forget_confirm(&self, token: u64) {
        self.inner.lock().unwrap().confirms.remove(&token);
    }

    /// Opens (or keeps) the progress window for each newly started
    /// download, unless the user turned that off.
    fn open_progress_windows(&self, ids: &[u64]) {
        use tauri::Manager as _;
        let to_open: Vec<(u64, String)> = {
            let mut g = self.inner.lock().unwrap();
            if !g.settings.show_progress_window {
                return;
            }
            let missing: Vec<u64> = ids
                .iter()
                .copied()
                .filter(|id| g.windows.get(id).is_none_or(|label| self.app.get_webview_window(label).is_none()))
                .collect();
            missing
                .into_iter()
                .map(|id| {
                    g.windows.insert(id, format!("dl-{id}"));
                    let title = g.items.iter().find(|i| i.id == id).map(|i| i.filename.clone()).unwrap_or_default();
                    (id, title)
                })
                .collect()
        };
        for (id, title) in to_open {
            if let Err(e) = crate::windows::open(&self.app, &format!("dl-{id}"), &format!("id={id}"), &title) {
                crate::log::line(&format!("could not open the download window: {e:#}"));
            }
        }
    }

    /// Starts queued downloads until `max_concurrent` are running.
    fn schedule(self: &Arc<Self>) {
        let (to_start, fired): (Vec<(u64, Request, Kind, Arc<Progress>, crate::media::Note, CancellationToken)>, Vec<(u64, String, DownloadEvent)>) = {
            let mut g = self.inner.lock().unwrap();
            let Inner { items, running, settings, restart, events, .. } = &mut *g;
            // Session 1 (model doc §5): one global reservation across every
            // named queue — the manual hold and the start-at/daily-window
            // schedule gate it to zero, and it counts what is running
            // everywhere, so two queues can never both take the last slot.
            let now_hhmm = chrono::Local::now().format("%H:%M").to_string();
            let free = free_start_slots(settings, running.len(), now_ms(), &now_hhmm);
            let connections = settings.connections;
            let mut active: HashMap<String, usize> = HashMap::new();
            for item in items.iter().filter(|i| i.status == Status::Downloading) {
                *active.entry(item.queue.clone()).or_default() += 1;
            }
            let mut fired: Vec<(u64, String, DownloadEvent)> = vec![];
            // Session 1: the plan is decided first, inside this same
            // critical section — the constraint check and the slot
            // reservation are one atomic step under the single mutex —
            // then applied to the chosen items in queue order.
            let start_ids = plan_starts(items, &mut active, &settings.queues, settings.max_concurrent, free);
            let to_start = start_ids
                .into_iter()
                .filter_map(|id| {
                    let item = items.iter_mut().find(|i| i.id == id)?;
                    let id = item.id;
                    item.status = Status::Downloading;
                    // Session 8.2 (NOTIFICATIONS-SPEC §3): the real start or
                    // resume — a queued/waiting download actually enters
                    // active transfer (creating the record, or showing the
                    // New download dialog, is not one). Startup's drain of
                    // the restored queue stays silent inside the gate.
                    if let Some(ev) = events.observe(id, Status::Downloading, None) {
                        fired.push((id, item.filename.clone(), ev));
                    }
                    let req = Request {
                        url: item.url.clone(),
                        dest: item.path.clone(),
                        connections,
                        headers: to_header_map(&item.headers),
                        restart: restart.remove(&id),
                        mirrors: item.mirrors.clone(),
                    };
                    let progress = Arc::new(Progress::default());
                    progress.downloaded.store(item.downloaded, Ordering::Relaxed);
                    progress.total.store(item.size.unwrap_or(0), Ordering::Relaxed);
                    let cancel = CancellationToken::new();
                    let note = crate::media::Note::default();
                    running.insert(
                        id,
                        Running {
                            path: item.path.clone(),
                            cancel: cancel.clone(),
                            progress: progress.clone(),
                            last: (item.downloaded, Instant::now()),
                            speed: 0.0,
                            note: note.clone(),
                            cancel_origin: None,
                        },
                    );
                    let kind = match (&item.torrent_files, &item.format) {
                        _ if crate::ftp::is_ftp(&item.url) => Kind::Ftp,
                        (Some(files), _) => Kind::Torrent(files.clone()),
                        (None, Some(format)) => Kind::Media(format.clone()),
                        (None, None) => Kind::File,
                    };
                    Some((id, req, kind, progress, note, cancel))
                })
                .collect();
            (to_start, fired)
        };
        for (id, name, ev) in fired {
            // Session 9.1 (NOTIFICATIONS-SPEC §5): the same gate-fired
            // transition drives the sound service — never a UI render,
            // never re-derived (the EventGate decided it under the lock).
            // Spec §1: the two preferences are independent, so the cue
            // rides the event whether or not the OS notification shows.
            self.sounds.play(&ev);
            self.show_event(id, &name, ev);
        }
        if to_start.is_empty() {
            return;
        }
        self.open_progress_windows(&to_start.iter().map(|t| t.0).collect::<Vec<_>>());
        for (id, req, kind, progress, note, cancel) in to_start {
            let this = self.clone();
            tauri::async_runtime::spawn(async move {
                let check_note = note.clone();
                let result = match kind {
                    // A stream picked in the extension: our own downloader.
                    Kind::Media(format) if crate::stream::parse_format(&format).is_some() => {
                        let (video, audio) = match crate::stream::parse_format(&format).unwrap_or_default() {
                            // Audio only: the sound track is the one to download.
                            (None, Some(a)) => (Some(a), None),
                            other => other,
                        };
                        let job = crate::stream::Job { video: video.unwrap_or_else(|| req.url.clone()), audio, dest: req.dest.clone(), headers: req.headers.clone() };
                        crate::stream::run(&this.client, job, progress, note, cancel).await
                    }
                    Kind::Media(format) => {
                        let headers = req.headers.iter()
                            .filter_map(|(k, v)| Some((k.as_str().to_string(), v.to_str().ok()?.to_string())))
                            .collect();
                        let job = crate::media::Job { url: req.url.clone(), format, dest: req.dest.clone(), headers, extras: this.settings().video_extras() };
                        crate::media::run(&this.client, job, progress, note, cancel).await
                    }
                    Kind::Torrent(files) => {
                        // A torrent saves into a folder; `dest` is its name inside it.
                        let dir = req.dest.parent().map(Path::to_path_buf).unwrap_or_default();
                        let seed = crate::torrent::Seed::from_setting(&this.settings().seed_until);
                        let job = crate::torrent::Job { url: req.url.clone(), headers: req.headers.clone(), dir, files, seed };
                        crate::torrent::run(&this.client, job, progress, note, cancel).await
                    }
                    Kind::Ftp => crate::ftp::run(req.url.clone(), req.dest.clone(), progress, cancel).await,
                    Kind::File => {
                        // A file-hosting link goes through Real-Debrid, when set up.
                        let mut req = req;
                        let (service, token) = this.debrid();
                        match crate::debrid::resolve(&this.client, &service, &token, &req.url).await {
                            Ok(Some(direct)) => {
                                req.url = direct.url;
                                req.headers = Default::default();
                                swiftdl_engine::run(&this.client, &req, progress, cancel, this.limiter.clone()).await
                            }
                            Ok(None) => swiftdl_engine::run(&this.client, &req, progress, cancel, this.limiter.clone()).await,
                            Err(e) => Err(e),
                        }
                    }
                };
                let result = this.verify(id, result, &check_note).await;
                this.finish(id, result);
            });
        }
        self.changed();
    }

    /// Shows one download event as an OS notification (Session 8.2, spec
    /// §4): the event phrase is the title and the file name the body; a
    /// failure adds a safe, concise reason only when one is available —
    /// never a URL, token, cookie or header value. The notification carries
    /// the download's id, so clicking it opens the app at that download's
    /// detail (main.rs's on_action). The desktop-notifications master
    /// switch (notify_on_complete) gates it, like every OS notification
    /// this app shows. The app's display name comes from the bundle.
    fn show_event(&self, id: u64, filename: &str, event: DownloadEvent) {
        if !self.settings().notify_on_complete {
            return;
        }
        use tauri_plugin_notification::NotificationExt;
        let (title, body) = match event {
            DownloadEvent::Started => ("Download started", filename.to_string()),
            DownloadEvent::Paused => ("Download paused", filename.to_string()),
            DownloadEvent::Resumed => ("Download resumed", filename.to_string()),
            DownloadEvent::Completed => ("Download completed", filename.to_string()),
            DownloadEvent::Failed(reason) => ("Download failed", match reason {
                Some(r) => format!("{filename}: {r}"),
                None => filename.to_string(),
            }),
        };
        let _ = self.app.notification().builder()
            .id(i32::try_from(id).unwrap_or(0))
            .title(title)
            .body(body)
            .show();
    }

    fn finish(self: &Arc<Self>, id: u64, result: Result<Outcome>) {
        let mut fired: Vec<(u64, String, DownloadEvent)> = vec![];
        let mut completed = false;
        let mut unpack: Option<PathBuf> = None;
        {
            let mut g = self.inner.lock().unwrap();
            let running = g.running.remove(&id);
            let extract_enabled = g.settings.extract_archives;
            // The transition the task's end means, noted while the item is
            // borrowed; observed just below (spec §3: one authoritative
            // transition per task end, deduped by the gate).
            let mut transition: Option<(Status, Option<String>, String)> = None;
            match g.items.iter_mut().find(|i| i.id == id) {
                None => {
                    // Removed while running: drop what it left behind.
                    if let Some(r) = &running {
                        remove_temp_files(&r.path);
                    }
                }
                Some(item) => {
                    if let Some(r) = &running {
                        item.downloaded = r.progress.downloaded.load(Ordering::Relaxed);
                        let total = r.progress.total.load(Ordering::Relaxed);
                        if total > 0 {
                            item.size = Some(total);
                        }
                        item.resumable = r.progress.resumable.load(Ordering::Relaxed);
                        item.remaining = r.progress.remaining.lock().unwrap().clone();
                        item.segments = r.progress.segments.lock().unwrap().clone();
                    }
                    item.speed = 0.0;
                    item.connections = 0;
                    item.note = None;
                    match result {
                        Ok(Outcome::Completed) => {
                            completed = true;
                            if extract_enabled && item.torrent_files.is_none() && crate::extract::is_archive(&item.filename) {
                                unpack = Some(item.path.clone());
                            }
                            item.status = Status::Completed;
                            item.completed_at = Some(now_ms());
                            item.size = item.size.or(Some(item.downloaded));
                            item.downloaded = item.size.unwrap_or(item.downloaded);
                            item.headers.clear();
                            item.remaining.clear();
                            transition = Some((Status::Completed, None, item.filename.clone()));
                        }
                        Ok(Outcome::Paused) => {
                            item.status = Status::Paused;
                            // Session 1: the pause keeps its owner — the user
                            // who asked for this download's pause, or the
                            // global hold that took it (invariant 5: only
                            // the owner's release resumes it).
                            item.pause_origin = running.as_ref().map_or(PauseOrigin::User, origin_of_cancelled);
                            transition = Some((Status::Paused, None, item.filename.clone()));
                        }
                        Err(e) => {
                            item.status = Status::Error;
                            let plain = item.format.is_none() && item.torrent_files.is_none();
                            item.error = Some(explain_error(&format!("{e:#}"), plain && item.downloaded > 0));
                            crate::log::line(&format!("download {} failed ({}): {e:#}", item.filename, item.url));
                            // Spec §4: only the safe, curated phrase — the
                            // raw error (URLs, headers, tokens) never
                            // becomes notification text.
                            transition = Some((Status::Error, safe_reason(&format!("{e:#}")), item.filename.clone()));
                        }
                    }
                }
            }
            if let Some((status, reason, name)) = transition {
                if let Some(ev) = g.events.observe(id, status, reason) {
                    fired.push((id, name, ev));
                }
            }
        }
        for (id, name, ev) in fired {
            // Session 9.1 (NOTIFICATIONS-SPEC §5): the same gate-fired
            // transition drives the sound service — never a UI render,
            // never re-derived (the EventGate decided it under the lock).
            // Spec §1: the cue plays whether or not the OS notification
            // itself is allowed to show (independent preferences).
            self.sounds.play(&ev);
            self.show_event(id, &name, ev);
        }
        if let Some(path) = unpack {
            let app = self.app.clone();
            // Session 8.2 (spec §1): the desktop-notifications master
            // switch gates every OS notification this app shows.
            let notify = self.settings().notify_on_complete;
            std::thread::spawn(move || {
                use tauri_plugin_notification::NotificationExt;
                let name = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
                match crate::extract::unpack(&path) {
                    Ok(dir) => {
                        crate::log::line(&format!("unpacked {name} into {}", dir.display()));
                        if notify {
                            let _ = app.notification().builder().title("Unpacked").body(format!("{name} is in {}", dir.display())).show();
                        }
                    }
                    Err(e) => {
                        crate::log::line(&format!("couldn't unpack {name}: {e:#}"));
                        if notify {
                            let _ = app.notification().builder().title("Couldn't unpack").body(format!("{name}: {e}")).show();
                        }
                    }
                }
            });
        }
        self.changed();
        self.save();
        self.schedule();
        // "When all downloads finish": once nothing is running or waiting.
        let action = {
            let mut g = self.inner.lock().unwrap();
            let idle = g.running.is_empty() && !g.items.iter().any(|i| i.status == Status::Queued);
            if completed && idle && g.settings.when_done != "nothing" {
                Some(std::mem::replace(&mut g.settings.when_done, "nothing".into()))
            } else {
                None
            }
        };
        if let Some(kind) = action {
            let settings = self.inner.lock().unwrap().settings.clone();
            let _ = self.app.emit("settings", &settings);
            self.save();
            self.power(&kind);
        }
    }

    /// Checks a finished file against the SHA-256 the user gave, if any.
    async fn verify(self: &Arc<Self>, id: u64, result: Result<Outcome>, note: &crate::media::Note) -> Result<Outcome> {
        if !matches!(result, Ok(Outcome::Completed)) {
            return result;
        }
        let Some((want, path)) = self.item(id).and_then(|i| i.checksum.clone().map(|c| (c, i.path.clone()))) else { return result };
        *note.lock().unwrap() = Some("Checking the file".into());
        match tauri::async_runtime::spawn_blocking(move || sha256_file(&path)).await {
            Ok(Ok(got)) if got.eq_ignore_ascii_case(want.trim()) => {
                if let Some(i) = self.inner.lock().unwrap().items.iter_mut().find(|i| i.id == id) {
                    i.verified = true;
                }
                result
            }
            Ok(Ok(got)) => Err(anyhow::anyhow!("The file's SHA-256 doesn't match. Expected {}, got {got}. It may be corrupted or not the file you meant.", want.trim())),
            _ => Err(anyhow::anyhow!("The file finished, but couldn't be read to check it.")),
        }
    }

    /// Paused or failed plain-file downloads that could take a new address.
    fn stopped_files(&self) -> Vec<(u64, PathBuf, String)> {
        let g = self.inner.lock().unwrap();
        g.items
            .iter()
            .filter(|i| matches!(i.status, Status::Paused | Status::Error) && i.format.is_none() && i.torrent_files.is_none() && i.size.is_some())
            .map(|i| (i.id, i.path.clone(), i.filename.clone()))
            .collect()
    }

    fn has_stopped_files(&self) -> bool {
        !self.stopped_files().is_empty()
    }

    /// Automatic link refresh: if `inc` is a new address for a paused or
    /// failed download (a link that expired, clicked again on the page), that
    /// download takes the new address and the browser's fresh cookies, and
    /// continues where it stopped. It must be the same file: the same size and
    /// server validators (ETag, Last-Modified), or with no validators to go
    /// on, also the same name. Anything else is a new download (false).
    async fn continue_with(self: &Arc<Self>, inc: &Incoming) -> bool {
        let stopped = self.stopped_files();
        if stopped.is_empty() {
            return false;
        }
        let headers = inc.headers();
        let header_map = to_header_map(&headers);
        let probe = swiftdl_engine::probe(&self.client, &inc.url, &header_map);
        let Ok(Ok(remote)) = tokio::time::timeout(Duration::from_secs(10), probe).await else { return false };
        let names: Vec<String> = [Some(remote.filename.clone()), inc.suggested_name()].into_iter().flatten().map(|n| plain_name(&n)).collect();
        let Some((id, name)) = stopped.into_iter().find_map(|(id, path, filename)| match swiftdl_engine::saved_match(&path, &remote) {
            Some(true) => Some((id, filename)),
            Some(false) if names.contains(&plain_name(&filename)) => Some((id, filename)),
            _ => None,
        }) else {
            return false;
        };
        if !headers.is_empty() {
            let mut g = self.inner.lock().unwrap();
            if let Some(item) = g.items.iter_mut().find(|i| i.id == id) {
                item.headers = headers;
            }
        }
        if let Err(e) = self.set_url(id, &inc.url) {
            crate::log::line(&format!("could not continue {name} with its new link: {e}"));
            return false;
        }
        crate::log::line(&format!("continued {name} with a new link"));
        // Session 8.2 (spec §1): the desktop-notifications master switch
        // gates this pre-existing notice too (all working capability kept;
        // with the switch on it behaves exactly as before).
        if self.settings().notify_on_complete {
            use tauri_plugin_notification::NotificationExt;
            let _ = self.app.notification().builder().title("Continuing with the new link").body(format!("{name} picks up where it stopped.")).show();
        }
        true
    }

    /// Replaces a stopped download's address (an expired link, refreshed) and
    /// resumes it where it left off.
    pub fn set_url(self: &Arc<Self>, id: u64, url: &str) -> Result<(), String> {
        let url = url.trim();
        if !(url.starts_with("http://") || url.starts_with("https://")) {
            return Err("That isn't a web link".into());
        }
        {
            let mut g = self.inner.lock().unwrap();
            let Some(item) = g.items.iter_mut().find(|i| i.id == id) else { return Err("Download not found".into()) };
            if item.format.is_some() || item.torrent_files.is_some() {
                return Err("Only regular file downloads can change address".into());
            }
            if matches!(item.status, Status::Completed | Status::Downloading) {
                return Err("Pause the download first".into());
            }
            item.url = url.to_string();
            item.error = None;
            swiftdl_engine::rebase_saved(&item.path, url);
        }
        self.resume(&[id]);
        Ok(())
    }

    /// Quit, sleep or shut down, with a notice first.
    fn power(&self, kind: &str) {
        use tauri_plugin_notification::NotificationExt;
        crate::log::line(&format!("all downloads finished: {kind}"));
        if kind == "close" {
            self.app.exit(0);
            return;
        }
        let body = if kind == "sleep" { "Going to sleep in a few seconds." } else { "Shutting down in 60 seconds. To cancel, run: shutdown /a" };
        // Session 8.2 (spec §1): the desktop-notifications master switch
        // gates this pre-existing notice too.
        if self.settings().notify_on_complete {
            let _ = self.app.notification().builder().title("Downloads finished").body(body).show();
        }
        let kind = kind.to_string();
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_secs(5));
            let mut cmd;
            #[cfg(windows)]
            {
                use std::os::windows::process::CommandExt;
                cmd = if kind == "sleep" {
                    let mut c = std::process::Command::new("rundll32.exe");
                    c.args(["powrprof.dll,SetSuspendState", "0,1,0"]);
                    c
                } else {
                    let mut c = std::process::Command::new("shutdown");
                    c.args(["/s", "/t", "60"]);
                    c
                };
                cmd.creation_flags(0x0800_0000);
            }
            #[cfg(target_os = "macos")]
            {
                cmd = if kind == "sleep" {
                    let mut c = std::process::Command::new("pmset");
                    c.arg("sleepnow");
                    c
                } else {
                    let mut c = std::process::Command::new("osascript");
                    c.args(["-e", "tell app \"System Events\" to shut down"]);
                    c
                };
            }
            #[cfg(all(unix, not(target_os = "macos")))]
            {
                cmd = std::process::Command::new("systemctl");
                cmd.arg(if kind == "sleep" { "suspend" } else { "poweroff" });
            }
            if let Err(e) = cmd.spawn() {
                crate::log::line(&format!("could not {kind}: {e}"));
            }
        });
    }

    /// Starts the held queue once its start time has come.
    fn check_start_time(self: &Arc<Self>) {
        let due = {
            let mut g = self.inner.lock().unwrap();
            if g.settings.start_at != 0 && now_ms() >= g.settings.start_at {
                g.settings.start_at = 0;
                true
            } else {
                false
            }
        };
        if due {
            let settings = self.inner.lock().unwrap().settings.clone();
            let _ = self.app.emit("settings", &settings);
            self.save();
            self.schedule();
        }
    }

    /// Called every 500 ms: copies live progress into items, computes
    /// speeds, and pushes a snapshot to the UI when something changed.
    pub fn tick(&self, n: u64) {
        let (snapshot, active) = {
            let mut g = self.inner.lock().unwrap();
            let Inner { items, running, dirty, .. } = &mut *g;
            let now = Instant::now();
            for (id, r) in running.iter_mut() {
                let done = r.progress.downloaded.load(Ordering::Relaxed);
                let dt = now.duration_since(r.last.1).as_secs_f64();
                if dt > 0.0 {
                    let instant = done.saturating_sub(r.last.0) as f64 / dt;
                    r.speed = if r.speed == 0.0 { instant } else { r.speed * 0.6 + instant * 0.4 };
                }
                r.last = (done, now);
                if let Some(item) = items.iter_mut().find(|i| i.id == *id) {
                    item.downloaded = done;
                    let total = r.progress.total.load(Ordering::Relaxed);
                    if total > 0 {
                        item.size = Some(total);
                    }
                    item.speed = r.speed;
                    item.connections = r.progress.connections.load(Ordering::Relaxed);
                    item.remaining = r.progress.remaining.lock().unwrap().clone();
                    item.segments = r.progress.segments.lock().unwrap().clone();
                    item.note = r.note.lock().unwrap().clone();
                }
            }
            let active = !running.is_empty();
            if !active && !*dirty {
                return;
            }
            *dirty = false;
            (items.clone(), active)
        };
        self.taskbar_progress(&snapshot);
        let _ = self.app.emit("downloads", snapshot);
        if active && n % 10 == 0 {
            self.save();
        }
    }

    /// Progress on taskbar buttons (#28): the main window shows all running
    /// downloads together, and each download's own window shows that download,
    /// so it's there when the main window is closed to the tray. A bar while
    /// sizes are known, a pulse while they aren't.
    fn taskbar_progress(&self, items: &[Item]) {
        use tauri::Manager;
        use tauri::window::{ProgressBarState, ProgressBarStatus};
        static LAST: Mutex<Option<HashMap<String, u64>>> = Mutex::new(None);
        const NONE: u64 = u64::MAX;
        const PULSE: u64 = u64::MAX - 1;
        fn state(running: &[&Item]) -> u64 {
            let (done, total) = running.iter().filter_map(|i| i.size.filter(|s| *s > 0).map(|s| (i.downloaded.min(s), s))).fold((0u64, 0u64), |a, b| (a.0 + b.0, a.1 + b.1));
            match (running.is_empty(), total) {
                (true, _) => NONE,
                (false, 0) => PULSE,
                (false, t) => done * 100 / t,
            }
        }
        let running: Vec<&Item> = items.iter().filter(|i| i.status == Status::Downloading).collect();
        let mut wanted = vec![("main".to_string(), state(&running))];
        {
            let g = self.inner.lock().unwrap();
            for (id, label) in &g.windows {
                let one: Vec<&Item> = running.iter().copied().filter(|i| i.id == *id).collect();
                wanted.push((label.clone(), state(&one)));
            }
        }
        let mut last = LAST.lock().unwrap();
        let last = last.get_or_insert_with(HashMap::new);
        last.retain(|label, _| wanted.iter().any(|(l, _)| l == label));
        for (label, s) in wanted {
            if last.insert(label.clone(), s) == Some(s) {
                continue;
            }
            let Some(w) = self.app.get_webview_window(&label) else {
                // Not open (yet): try again on the next tick.
                last.remove(&label);
                continue;
            };
            let bar = match s {
                NONE => ProgressBarState { status: Some(ProgressBarStatus::None), progress: None },
                PULSE => ProgressBarState { status: Some(ProgressBarStatus::Indeterminate), progress: None },
                p => ProgressBarState { status: Some(ProgressBarStatus::Normal), progress: Some(p) },
            };
            let _ = w.set_progress_bar(bar);
        }
    }

    fn changed(&self) {
        self.inner.lock().unwrap().dirty = true;
    }

    pub fn save(&self) {
        let (items, settings) = {
            let g = self.inner.lock().unwrap();
            (g.items.clone(), g.settings.clone())
        };
        let _ = save_json(&self.data_dir.join("downloads.json"), &items);
        let _ = save_json(&self.data_dir.join("settings.json"), &settings);
    }

    pub fn start_ticker(self: &Arc<Self>) {
        let this = self.clone();
        tauri::async_runtime::spawn(async move {
            let mut tick = tokio::time::interval(Duration::from_millis(500));
            for n in 0u64.. {
                tick.tick().await;
                this.check_start_time();
                if n % 10 == 0 { this.schedule(); }
                this.tick(n);
            }
        });
        self.schedule();
    }

}

/// How a download is fetched.
enum Kind {
    File,
    /// An ftp:// address.
    Ftp,
    /// A video site, through yt-dlp, with this format.
    Media(String),
    /// A torrent or magnet link, with these files (empty = all).
    Torrent(Vec<usize>),
}

pub fn to_header_map(headers: &[(String, String)]) -> HeaderMap {
    let mut map = HeaderMap::new();
    for (k, v) in headers {
        if let (Ok(k), Ok(v)) = (HeaderName::from_bytes(k.as_bytes()), HeaderValue::from_str(v)) {
            map.insert(k, v);
        }
    }
    map
}

fn tidy_loaded_items(items: &mut [Item], queues: &std::collections::BTreeMap<String, usize>, manual_hold: bool) {
    for item in items.iter_mut() {
        // The app was closed mid-download: leave it paused, like IDM.
        if item.status == Status::Downloading {
            item.status = Status::Paused;
            // Session 1 (model doc §4): a download still marked active on
            // disk while the manual hold was persisted can only be a
            // global pause that was in flight when the app stopped — it
            // belongs to the hold, so Resume queue can release it. With
            // no hold persisted, the crash-restored pause stays the
            // user's, exactly as before.
            if manual_hold {
                item.pause_origin = PauseOrigin::GlobalHold;
            }
        }
    }
    clear_removed_queues(items, queues);
}

fn clear_removed_queues(items: &mut [Item], queues: &std::collections::BTreeMap<String, usize>) {
    for item in items.iter_mut() {
        if !item.queue.is_empty() && !queues.contains_key(&item.queue) {
            item.queue.clear();
        }
    }
}

fn move_to_front_queued(items: &mut Vec<Item>, id: u64) -> bool {
    let pos = items.iter().position(|i| i.id == id && i.status == Status::Queued);
    let first = items.iter().position(|i| i.status == Status::Queued);
    match (pos, first) {
        (Some(pos), Some(first)) => {
            let item = items.remove(pos);
            items.insert(first, item);
            true
        }
        _ => false,
    }
}

/// Session 3 (model doc §6): move the waiting download `id` to `pos`
/// (0-based among the waiting set, clamped to the last position) while
/// every other item — waiting or not — keeps its relative order: the
/// queue priority is the items-vector order among the waiting, so a move
/// rewrites exactly one waiting item's priority and leaves the records
/// around it (completed, failed, paused, active) in their own order.
/// Returns the landed position, or `None` when `id` is not a waiting
/// download — unknown, active, paused or finished — which is how a drag
/// that outlived a dispatch is resolved safely instead of corrupting the
/// order. `pos == 0` is exactly `move_to_front_queued` (Download next);
/// the equivalence is pinned by test.
fn reorder_queued(items: &mut Vec<Item>, id: u64, pos: usize) -> Option<usize> {
    let dragged_at = items.iter().position(|i| i.id == id && i.status == Status::Queued)?;
    // The waiting set before the move: the clamp bounds `pos` to a real
    // final position (0..=waiting.len()-1, the dragged item included).
    let waiting: Vec<usize> = items.iter().enumerate().filter(|(_, i)| i.status == Status::Queued).map(|(n, _)| n).collect();
    let pos = pos.min(waiting.len() - 1);
    if pos == waiting.iter().position(|&n| n == dragged_at)? {
        return Some(pos); // already there — an honest no-op, like Download next on #1
    }
    let item = items.remove(dragged_at);
    // Where the moved item lands in vector space: before the `pos`-th of
    // the remaining waiting items, or right after the last one when the
    // move is to the end of the queue.
    let remaining: Vec<usize> = items.iter().enumerate().filter(|(_, i)| i.status == Status::Queued).map(|(n, _)| n).collect();
    let insert_at = match remaining.get(pos) {
        Some(&before) => before,
        None => remaining.last().map_or(items.len(), |&last| last + 1),
    };
    items.insert(insert_at, item);
    Some(pos)
}

fn mark_restart(items: &mut [Item], ids: &[u64]) -> Vec<u64> {
    let mut marked = vec![];
    for item in items.iter_mut().filter(|i| ids.contains(&i.id)) {
        if matches!(item.status, Status::Paused | Status::Error) && item.format.is_none() && item.torrent_files.is_none() {
            item.status = Status::Queued;
            item.error = None;
            item.downloaded = 0;
            item.remaining.clear();
            item.segments.clear();
            marked.push(item.id);
        }
    }
    marked
}

fn claim_queue_slot(active: &mut HashMap<String, usize>, limits: &std::collections::BTreeMap<String, usize>, fallback: usize, queue: &str) -> bool {
    let count = active.entry(queue.to_string()).or_default();
    let limit = limits.get(queue).copied().unwrap_or(fallback).max(1);
    if *count >= limit { return false; }
    *count += 1;
    true
}

// ---------- Session 1: the global queue state (QUEUE-STATE-AND-POWER-ACTION-MODEL) ----------

/// (model doc §1/§4) Whether new starts are on hold right now: a start-at
/// time still in the future, the daily window closed, or the persisted
/// manual global hold ("Pause queue"). Holds gate new starts only — a
/// running transfer is never interrupted here.
fn starts_held(settings: &Settings, now: u64, now_hhmm: &str) -> bool {
    settings.start_at > now
        || !daily_window_open(&settings.daily_start, &settings.daily_end, now_hhmm)
        || settings.manual_hold
}

/// (model doc §5) How many new starts the one global ceiling across
/// every named queue allows right now: `max_concurrent` minus what is
/// running everywhere, and nothing at all while a hold is on. This is
/// the reservation schedule() takes under its single mutex — the check
/// and the claim are one step, so no two queues can take the last slot.
/// Lowering the ceiling below the running count yields zero: active
/// work is never interrupted, nothing new starts until the count falls
/// below the cap again.
fn free_start_slots(settings: &Settings, running: usize, now: u64, now_hhmm: &str) -> usize {
    if starts_held(settings, now, now_hhmm) { 0 } else { settings.max_concurrent.max(1).saturating_sub(running) }
}

/// (model doc §5) The dispatch plan: which waiting downloads may start,
/// in queue order, within `free` global slots and the per-queue caps.
/// The caps stay subordinate — a queue's cap can lower what it starts,
/// never raise the total past the global ceiling `free` came from.
/// Claiming a slot mutates `active`; two queues planning against the
/// same `active` cannot exceed their limits.
fn plan_starts(items: &[Item], active: &mut HashMap<String, usize>, queues: &std::collections::BTreeMap<String, usize>, max_concurrent: usize, free: usize) -> Vec<u64> {
    items.iter()
        .filter(|i| i.status == Status::Queued)
        .filter(|i| claim_queue_slot(active, queues, max_concurrent, &i.queue))
        .take(free)
        .map(|i| i.id)
        .collect()
}

/// (model doc §3) The work Pause queue held, back to waiting in place —
/// queue order is the items' order, so every position is stable through
/// hold and release. Only origin-GlobalHold items move: a download
/// paused by the user keeps its pause, so Resume queue never releases
/// what it never held (invariant 5).
fn release_globally_held(items: &mut [Item]) {
    for item in items.iter_mut() {
        if item.status == Status::Paused && item.pause_origin == PauseOrigin::GlobalHold {
            item.status = Status::Queued;
        }
    }
}

/// (model doc §3) Pause queue's marking pass over the running set: every
/// active download across every named queue is cancelled into the hold's
/// ownership. A download the user already asked to pause keeps the
/// user's ownership (sticky — invariant 5). The cancelled task's end
/// (finish) records Paused with that origin — the engine's own
/// checkpoint acknowledgement, never a status written optimistically.
fn mark_running_globally_held(running: &mut HashMap<u64, Running>) {
    for r in running.values_mut() {
        if r.cancel_origin.is_none() {
            r.cancel_origin = Some(PauseOrigin::GlobalHold);
            r.cancel.cancel();
        }
    }
}

/// The origin a cancelled task's end records: whoever asked for the
/// pause. The engine only pauses through the cancel token, and an
/// unowned stop reads as the user's, like every pre-Session-1 pause.
fn origin_of_cancelled(r: &Running) -> PauseOrigin {
    r.cancel_origin.unwrap_or(PauseOrigin::User)
}

// ---------- Session 8.2: download events (NOTIFICATIONS-SPEC §3/§4) ----------

/// A download lifecycle event (NOTIFICATIONS-SPEC §2/§3). The manager
/// observes the authoritative state transitions and shows these as OS
/// notifications (spec §4); event identity is the download id plus the
/// episode (below), never the display filename alone.
#[derive(Clone, PartialEq, Eq, Debug)]
pub enum DownloadEvent {
    /// A queued/waiting download actually entered active transfer for the
    /// first time (creating the record or showing the dialog is not one).
    Started,
    /// An active transfer was intentionally paused by the user.
    Paused,
    /// A stopped download actually returned to active transfer (after a
    /// pause, a failure retried, or a restart from zero).
    Resumed,
    /// The transfer finished — once per completion episode.
    Completed,
    /// The transfer failed; the payload is a safe, concise reason only
    /// when one exists (see `safe_reason`). A retried download that fails
    /// again is a new episode and notifies again.
    Failed(Option<String>),
}

/// One download's event history. Episode identity is the download id plus
/// which activation (Queued -> Downloading transition) the event belongs
/// to, so re-reports of a state the gate has already seen never re-fire an
/// episode, while a retry (a new activation) genuinely can (spec §3).
#[derive(Default)]
struct ItemGate {
    /// The last status the gate observed for this download.
    status: Option<Status>,
    /// How many times this download entered active transfer.
    activations: u32,
    /// The activation whose start/resume was already notified (0 = never).
    started_at: u32,
    /// The activation whose intentional pause was already notified.
    paused_at: u32,
    /// The activation whose completion was already notified.
    completed_at: u32,
    /// The activation whose failure was already notified.
    failed_at: u32,
    /// The download has held a user-visible stopped state (paused or
    /// failed), so its first active transfer reads as a resume.
    stopped: bool,
    /// Restored from the previous run while queued: its first activation
    /// is the startup drain, not news (spec §3 — startup restoration
    /// must not notify).
    restored: bool,
}

/// Transition truth and dedup for the five download events (spec §3).
/// Pure logic — no OS notification in here: the manager observes a state
/// transition under its lock, the gate says which event that transition
/// means (if any), and the manager shows the notification itself.
#[derive(Default)]
pub struct EventGate {
    items: HashMap<u64, ItemGate>,
}

impl EventGate {
    fn gate(&mut self, id: u64) -> &mut ItemGate {
        self.items.entry(id).or_default()
    }

    /// A download was created. `paused` marks "Download later": born
    /// stopped, so its first active transfer later is a resume.
    fn born(&mut self, id: u64, paused: bool) {
        let g = self.gate(id);
        if g.status.is_none() {
            g.status = Some(if paused { Status::Paused } else { Status::Queued });
            g.stopped = paused;
        }
    }

    /// A download was loaded back in this state at launch. Restoring a
    /// state is a baseline, not a transition: nothing notifies, but a
    /// restored stopped download resumes (never "starts") when it
    /// transfers again, and a restored queued one drains silently.
    fn restored_as(&mut self, id: u64, status: Status) {
        let g = self.gate(id);
        if g.status.is_none() {
            g.status = Some(status);
            match status {
                Status::Paused | Status::Error => g.stopped = true,
                Status::Queued => g.restored = true,
                _ => {}
            }
        }
    }

    /// Observes a status the manager just set. Only a real transition
    /// means anything — the same state reported twice (a duplicate backend
    /// notification, a remount, a hydration pass) is nothing at all, which
    /// is the §3 dedup rule; episode counters then keep each event to one
    /// notification per activation.
    fn observe(&mut self, id: u64, now: Status, reason: Option<String>) -> Option<DownloadEvent> {
        let g = self.gate(id);
        if g.status == Some(now) {
            return None; // not a transition — already seen
        }
        let was = g.status;
        g.status = Some(now);
        match now {
            // A queued/waiting download actually entered active transfer.
            Status::Downloading => {
                g.activations += 1;
                if g.started_at == g.activations {
                    return None; // the same activation reported twice
                }
                g.started_at = g.activations;
                let restored = std::mem::take(&mut g.restored);
                let first = g.activations == 1 && !g.stopped;
                (!restored).then(|| if first { DownloadEvent::Started } else { DownloadEvent::Resumed })
            }
            // An active transfer intentionally paused (the engine pauses
            // only through the cancel token, which only a user pause
            // triggers). A download that never transferred has nothing
            // to pause-notify — but it now counts as stopped.
            Status::Paused => {
                g.stopped = true;
                g.restored = false;
                if was == Some(Status::Downloading) && g.paused_at != g.activations {
                    g.paused_at = g.activations;
                    return Some(DownloadEvent::Paused);
                }
                None
            }
            // A new failure episode — unless this activation's failure was
            // already notified (retry-then-fail passes: a new activation
            // makes it a genuinely new episode).
            Status::Error => {
                g.stopped = true;
                if was == Some(Status::Downloading) && g.failed_at != g.activations {
                    g.failed_at = g.activations;
                    return Some(DownloadEvent::Failed(reason));
                }
                None
            }
            // Once per completion episode.
            Status::Completed => {
                if was == Some(Status::Downloading) && g.completed_at != g.activations {
                    g.completed_at = g.activations;
                    return Some(DownloadEvent::Completed);
                }
                None
            }
            // (Re)queueing is not a transfer; the event fires when the
            // queued download actually starts.
            Status::Queued => None,
        }
    }
}

/// A safe, concise failure reason for a notification (spec §4): a fixed
/// phrase chosen from what the error says. The raw error never becomes
/// notification text, so no URL, token, cookie or header value can leak;
/// an error that maps to nothing carries no reason at all.
fn safe_reason(msg: &str) -> Option<String> {
    let m = msg.to_lowercase();
    let phrase = if m.contains("403") || m.contains("forbidden") {
        "The site refused the download (403)."
    } else if m.contains("401") || m.contains("unauthorized") {
        "The site asked to sign in (401)."
    } else if m.contains("404") || m.contains("not found") {
        "The file wasn't found (404)."
    } else if m.contains("410") {
        "The file is no longer there (410)."
    } else if m.contains("no space") || (m.contains("disk") && (m.contains("full") || m.contains("space"))) {
        "No space left on the disk."
    } else if m.contains("dns") || m.contains("resolve") || m.contains("name or service not known") {
        "Couldn't find the server."
    } else if m.contains("refused") || m.contains("timed out") || m.contains("timeout") || m.contains("reset") || m.contains("unreachable") {
        "Couldn't reach the server."
    } else if m.contains("certificate") || m.contains("tls") {
        "The connection couldn't be secured."
    } else if m.contains("sha-256") || m.contains("doesn't match") {
        "The file's checksum didn't match."
    } else {
        return None;
    };
    Some(phrase.to_string())
}

#[cfg(test)]
mod queue_tests {
    use super::*;
    #[test]
    fn full_queue_does_not_block_another_queue() {
        let mut counts = std::collections::HashMap::from([("Large".to_string(), 1)]);
        let limits = std::collections::BTreeMap::from([("Large".to_string(), 1), ("Small".to_string(), 2), ("Zero".to_string(), 0)]);
        assert!(!claim_queue_slot(&mut counts, &limits, 3, "Large"));
        assert!(claim_queue_slot(&mut counts, &limits, 3, "Small"));
        assert!(claim_queue_slot(&mut counts, &limits, 3, "Small"));
        assert!(!claim_queue_slot(&mut counts, &limits, 3, "Small"));
        assert!(claim_queue_slot(&mut counts, &limits, 3, ""));
        // A zero limit is clamped to 1 so a queue never stalls permanently.
        assert!(claim_queue_slot(&mut counts, &limits, 3, "Zero"));
        assert!(!claim_queue_slot(&mut counts, &limits, 3, "Zero"));
    }

    #[test]
    fn migrates_items_clears_removed_queues_moves_next_and_restarts() {
        let mut items: Vec<Item> = serde_json::from_str(
            r#"[
                {"id":1,"url":"https://a/1.bin","filename":"1.bin","path":"1.bin","size":100,"downloaded":50,"status":"downloading","error":null,"category":"Other","addedAt":1,"completedAt":null,"resumable":true},
                {"id":2,"url":"https://a/2.bin","filename":"2.bin","path":"2.bin","size":100,"downloaded":20,"status":"queued","error":null,"category":"Other","queue":"Gone","addedAt":2,"completedAt":null,"resumable":true},
                {"id":3,"url":"https://a/3.bin","filename":"3.bin","path":"3.bin","size":100,"downloaded":30,"status":"queued","error":null,"category":"Other","queue":"Keep","addedAt":3,"completedAt":null,"resumable":true},
                {"id":4,"url":"https://a/4.bin","filename":"4.bin","path":"4.bin","size":100,"downloaded":40,"status":"error","error":"mismatch","category":"Other","queue":"Keep","addedAt":4,"completedAt":null,"resumable":true},
                {"id":5,"url":"https://youtube.com/watch?v=x","filename":"v.mp4","path":"v.mp4","size":null,"downloaded":0,"status":"error","error":"fail","category":"Video","format":"best","addedAt":5,"completedAt":null,"resumable":true}
            ]"#,
        )
        .unwrap();
        let queues = std::collections::BTreeMap::from([("Keep".to_string(), 1usize)]);
        // No persisted hold at startup: a crash-restored download keeps
        // the user's pause, exactly as before Session 1.
        tidy_loaded_items(&mut items, &queues, false);
        assert_eq!(items[0].status, Status::Paused);
        assert_eq!(items[0].pause_origin, PauseOrigin::User);
        assert_eq!(items[0].queue, "");
        assert_eq!(items[1].queue, "", "orphaned queue cleared on startup");
        assert_eq!(items[2].queue, "Keep");

        // Download next moves id 3 ahead of queued id 2, while skipping paused id 1.
        assert!(move_to_front_queued(&mut items, 3));
        let queued_ids: Vec<u64> = items.iter().filter(|i| i.status == Status::Queued).map(|i| i.id).collect();
        assert_eq!(queued_ids, vec![3, 2]);

        // Restart only re-queues plain-file stopped items (4, not video item 5).
        let marked = mark_restart(&mut items, &[4, 5]);
        assert_eq!(marked, vec![4]);
        assert_eq!(items.iter().find(|i| i.id == 4).unwrap().status, Status::Queued);
        assert_eq!(items.iter().find(|i| i.id == 4).unwrap().downloaded, 0);
        assert_eq!(items.iter().find(|i| i.id == 5).unwrap().status, Status::Error);

        // Removing a queue moves its items back to Default ("").
        clear_removed_queues(&mut items, &std::collections::BTreeMap::new());
        assert!(items.iter().all(|i| i.queue.is_empty()));
    }
}

/// Session 1 — the global queue state (QUEUE-STATE-AND-POWER-ACTION-MODEL
/// §1–§5): the manual hold, pause ownership, the Start-download override
/// and the global concurrency ceiling, driven through the same pure
/// decision functions the manager's command paths use. The
/// pause/checkpoint acknowledgement is modelled by `task_ends_paused`,
/// which mirrors finish()'s Paused arm: the Paused status is only ever
/// written by the engine task's end, never optimistically.
#[cfg(test)]
mod queue_hold_tests {
    use super::*;

    /// (id, status, queue, pauseOrigin) — origin "user"/"globalhold"/"none".
    type Spec = (u64, &'static str, &'static str, &'static str);
    fn items(specs: &[Spec]) -> Vec<Item> {
        let arr: Vec<String> = specs
            .iter()
            .map(|(id, status, queue, origin)| {
                // A non-paused item carries no origin to record; "user" is
                // the serde default, which the deserializer fills in for a
                // missing field — emit that instead of an explicit null,
                // which a plain (non-Option) enum refuses.
                let origin = if *origin == "none" { "user" } else { origin };
                format!(
                    r#"{{"id":{id},"url":"https://a/{id}.bin","filename":"{id}.bin","path":"{id}.bin","size":100,"downloaded":10,"status":"{status}","error":null,"category":"Other","queue":"{queue}","pauseOrigin":"{origin}","addedAt":{id},"completedAt":null,"resumable":true}}"#
                )
            })
            .collect();
        serde_json::from_str(&format!("[{}]", arr.join(","))).unwrap()
    }
    fn status(items: &[Item], id: u64) -> Status {
        items.iter().find(|i| i.id == id).unwrap().status
    }
    fn origin(items: &[Item], id: u64) -> PauseOrigin {
        items.iter().find(|i| i.id == id).unwrap().pause_origin
    }
    fn running_entry() -> Running {
        Running {
            path: PathBuf::from("x.bin"),
            cancel: CancellationToken::new(),
            progress: Arc::new(Progress::default()),
            last: (0, Instant::now()),
            speed: 0.0,
            note: crate::media::Note::default(),
            cancel_origin: None,
        }
    }
    /// finish()'s Paused arm: the task ended cancelled, so the item
    /// records the pause with the cancel's owner.
    fn task_ends_paused(items: &mut [Item], running: &HashMap<u64, Running>) {
        for (id, r) in running {
            if let Some(item) = items.iter_mut().find(|i| i.id == *id) {
                item.status = Status::Paused;
                item.pause_origin = origin_of_cancelled(r);
            }
        }
    }

    #[test]
    fn global_pause_takes_every_active_download_across_named_queues() {
        let mut items = items(&[
            (1, "downloading", "Large", "none"),
            (2, "downloading", "Small", "none"),
            (3, "downloading", "", "none"),
            (4, "queued", "Small", "none"),
            (5, "paused", "Large", "user"),
        ]);
        let mut running = HashMap::from([(1u64, running_entry()), (2, running_entry()), (3, running_entry())]);
        mark_running_globally_held(&mut running);
        // Every active download — in Large, in Small and in the default
        // queue — is cancelled into the hold's ownership...
        for id in [1u64, 2, 3] {
            assert!(running[&id].cancel.is_cancelled(), "download {id} was asked to stop");
            assert_eq!(running[&id].cancel_origin, Some(PauseOrigin::GlobalHold));
        }
        // ...and the engine task's end is what records the pause.
        task_ends_paused(&mut items, &running);
        for id in [1u64, 2, 3] {
            assert_eq!(status(&items, id), Status::Paused);
            assert_eq!(origin(&items, id), PauseOrigin::GlobalHold);
        }
        // Waiting work keeps waiting — the hold stops starts, not the
        // waiting list — and the user's own pause is untouched.
        assert_eq!(status(&items, 4), Status::Queued);
        assert_eq!(status(&items, 5), Status::Paused);
        assert_eq!(origin(&items, 5), PauseOrigin::User);
        // The queue position of the waiting item never moved.
        assert_eq!(items.iter().map(|i| i.id).collect::<Vec<_>>(), vec![1, 2, 3, 4, 5]);
    }

    #[test]
    fn a_user_pause_during_the_pause_queue_transition_keeps_ownership() {
        // The user paused 7 (the ask is in flight, the task still
        // running), then Pause queue arrives:
        let mut running = HashMap::from([(7u64, running_entry()), (8u64, running_entry())]);
        running.get_mut(&7).unwrap().cancel_origin = Some(PauseOrigin::User);
        running.get_mut(&7).unwrap().cancel.cancel();
        mark_running_globally_held(&mut running);
        assert_eq!(running[&7].cancel_origin, Some(PauseOrigin::User), "the user's ask keeps the pause (invariant 5)");
        assert_eq!(running[&8].cancel_origin, Some(PauseOrigin::GlobalHold));
        // The other order — Pause queue first, the user's per-download
        // pause after — overwrites the origin the same way: the user's
        // pause is sticky in both directions (pause() always sets User).
        let mut running = HashMap::from([(9u64, running_entry())]);
        running.get_mut(&9).unwrap().cancel_origin = Some(PauseOrigin::GlobalHold);
        running.get_mut(&9).unwrap().cancel_origin = Some(PauseOrigin::User);
        assert_eq!(origin_of_cancelled(&running[&9]), PauseOrigin::User);
        // An engine stop nobody asked for still reads as the user's, like
        // every pre-Session-1 pause.
        assert_eq!(origin_of_cancelled(&running_entry()), PauseOrigin::User);
    }

    #[test]
    fn no_start_slips_through_during_the_pause_transition() {
        // The hold is set in the same critical section that cancels the
        // active work, so the free reservation is zero from that instant —
        // even while the cancelled tasks are still winding down
        // (running > 0), a queued download cannot start.
        let settings = Settings { manual_hold: true, ..Default::default() };
        assert_eq!(free_start_slots(&settings, 0, 0, "12:00"), 0, "nothing queued may start");
        assert_eq!(free_start_slots(&settings, 3, 0, "12:00"), 0, "nothing starts mid-transition either");
        let items = items(&[(1, "queued", "Large", "none")]);
        let mut active: HashMap<String, usize> = HashMap::new();
        assert!(plan_starts(&items, &mut active, &settings.queues, settings.max_concurrent, 0).is_empty(), "and the dispatch plan is empty");
    }

    #[test]
    fn the_hold_survives_restart_and_resume_releases_only_its_work() {
        // What Pause queue left on disk: the hold in settings.json, one
        // download still marked active (its pause was in flight at the
        // crash), one already paused by the hold, one paused by the user,
        // one waiting.
        let settings = Settings { manual_hold: true, ..Default::default() };
        let json = serde_json::to_string(&settings).unwrap();
        let restored: Settings = serde_json::from_str(&json).unwrap();
        assert!(restored.manual_hold, "the hold persists across restart");
        let mut items = items(&[
            (1, "downloading", "Large", "none"),
            (2, "paused", "Small", "globalhold"),
            (3, "paused", "Large", "user"),
            (4, "queued", "Small", "none"),
        ]);
        let queues = std::collections::BTreeMap::from([("Large".to_string(), 2usize), ("Small".to_string(), 2usize)]);
        tidy_loaded_items(&mut items, &queues, restored.manual_hold);
        assert_eq!(status(&items, 1), Status::Paused);
        assert_eq!(origin(&items, 1), PauseOrigin::GlobalHold, "an in-flight pause belongs to the hold");
        assert_eq!(origin(&items, 2), PauseOrigin::GlobalHold);
        assert_eq!(origin(&items, 3), PauseOrigin::User);
        assert_eq!(status(&items, 4), Status::Queued);
        // The restored hold gates the first dispatch after startup.
        assert_eq!(free_start_slots(&restored, 0, 0, "12:00"), 0);
        // Resume queue: only the hold's work returns to waiting, in place.
        let released = Settings { manual_hold: false, ..restored.clone() };
        release_globally_held(&mut items);
        assert_eq!(status(&items, 1), Status::Queued);
        assert_eq!(status(&items, 2), Status::Queued);
        assert_eq!(status(&items, 3), Status::Paused, "the user's pause is not the queue's to release");
        assert_eq!(status(&items, 4), Status::Queued);
        assert_eq!(items.iter().map(|i| i.id).collect::<Vec<_>>(), vec![1, 2, 3, 4], "every queue position is stable");
        assert_eq!(free_start_slots(&released, 0, 0, "12:00"), released.max_concurrent, "with the hold gone and the window open, work flows");
    }

    #[test]
    fn resume_queue_respects_a_closed_window() {
        // The hold is cleared, but the daily window decides — no false
        // Running, no silent start (model doc §3: show Scheduled).
        let settings = Settings { manual_hold: false, daily_start: "09:00".into(), daily_end: "17:00".into(), ..Default::default() };
        assert_eq!(free_start_slots(&settings, 0, 0, "18:00"), 0, "outside the window nothing starts");
        assert_eq!(free_start_slots(&settings, 0, 0, "09:00"), settings.max_concurrent, "inside it, work flows");
        // An overnight window opens across midnight.
        let overnight = Settings { daily_start: "22:00".into(), daily_end: "06:00".into(), ..Default::default() };
        assert_eq!(free_start_slots(&overnight, 0, 0, "23:30"), overnight.max_concurrent);
        assert_eq!(free_start_slots(&overnight, 0, 0, "12:00"), 0);
    }

    #[test]
    fn start_download_clears_the_hold_but_respects_schedule_and_concurrency() {
        // The New download "Start download" override (add's critical
        // section when AddRequest.start is true): release the hold and
        // its work; individually paused downloads keep their pause.
        let mut settings = Settings { manual_hold: true, max_concurrent: 2, ..Default::default() };
        let mut items = items(&[
            (1, "paused", "Large", "globalhold"),
            (2, "paused", "Large", "user"),
        ]);
        settings.manual_hold = false;
        release_globally_held(&mut items);
        assert!(!settings.manual_hold);
        assert_eq!(status(&items, 1), Status::Queued, "the hold's work is eligible again");
        assert_eq!(status(&items, 2), Status::Paused, "the user's pause survives the override");
        // ...but the start-at schedule still gates the actual start:
        settings.start_at = 2_000_000_000_000;
        assert_eq!(free_start_slots(&settings, 0, 1_000_000_000_000, "12:00"), 0);
        // ...and so does a closed daily window:
        settings.start_at = 0;
        settings.daily_start = "09:00".into();
        settings.daily_end = "17:00".into();
        assert_eq!(free_start_slots(&settings, 0, 0, "18:00"), 0);
        // ...and the global ceiling: with both slots taken, even the new
        // download waits.
        settings.daily_start = String::new();
        settings.daily_end = String::new();
        assert_eq!(free_start_slots(&settings, 2, 0, "12:00"), 0, "at the ceiling already");
        assert_eq!(free_start_slots(&settings, 1, 0, "12:00"), 1);
    }

    #[test]
    fn download_later_preserves_the_hold() {
        // "Download later" never touches the hold, and the item is born
        // paused as the user's own choice — so neither the hold's dispatch
        // gate nor a later Resume queue mistakes it for the hold's work.
        let settings = Settings { manual_hold: true, ..Default::default() };
        let mut items = items(&[(1, "paused", "", "user")]); // born paused, like add(start: false)
        assert!(settings.manual_hold, "the hold is untouched");
        assert_eq!(free_start_slots(&settings, 0, 0, "12:00"), 0, "nothing starts while held");
        release_globally_held(&mut items);
        assert_eq!(status(&items, 1), Status::Paused, "a born-paused download is not the hold's to release");
    }

    #[test]
    fn the_global_ceiling_binds_across_named_queues_dispatching_together() {
        let mut settings = Settings { max_concurrent: 3, ..Default::default() };
        settings.queues = std::collections::BTreeMap::from([("Large".to_string(), 2usize), ("Small".to_string(), 2usize)]);
        let items = items(&[
            (1, "queued", "Large", "none"),
            (2, "queued", "Large", "none"),
            (3, "queued", "Small", "none"),
            (4, "queued", "Small", "none"),
        ]);
        // One Large download already running; the first schedule pass
        // takes a global reservation over everything running everywhere:
        let mut active: HashMap<String, usize> = HashMap::from([("Large".to_string(), 1usize)]);
        let free = free_start_slots(&settings, 1, 0, "12:00");
        assert_eq!(free, 2);
        let first = plan_starts(&items, &mut active, &settings.queues, settings.max_concurrent, free);
        // Queue order, within the global free 2 and Large's own cap: Large
        // already runs one, so its cap of 2 admits one more (id 1); its
        // second (id 2) waits, and the remaining global slot flows to
        // Small (id 3) — a queue's cap lowers only its own share.
        assert_eq!(first, vec![1, 3]);
        // The reservation is serialized under one mutex: what just
        // started counts as running everywhere, so the next queue's pass
        // sees the tighter ceiling and cannot take a third slot.
        let running = 1 + first.len();
        assert_eq!(free_start_slots(&settings, running, 0, "12:00"), 0, "the ceiling is global, not per-queue");
        let mut active_after: HashMap<String, usize> = HashMap::from([("Large".to_string(), 3usize)]);
        let second = plan_starts(&items, &mut active_after, &settings.queues, settings.max_concurrent, free_start_slots(&settings, running, 0, "12:00"));
        assert!(second.is_empty());
        assert!(1 + first.len() + second.len() <= settings.max_concurrent, "never more than the ceiling in flight");
    }

    #[test]
    fn per_queue_caps_stay_subordinate_to_the_global_ceiling() {
        let mut settings = Settings { max_concurrent: 2, ..Default::default() };
        settings.queues = std::collections::BTreeMap::from([("Small".to_string(), 1usize)]);
        let small_items = items(&[(1, "queued", "Small", "none"), (2, "queued", "Small", "none")]);
        // Small's cap of 1 lowers what it may start under a free 2...
        let mut active: HashMap<String, usize> = HashMap::new();
        assert_eq!(plan_starts(&small_items, &mut active, &settings.queues, settings.max_concurrent, 2), vec![1]);
        // ...but a cap above the global ceiling never raises the total:
        settings.queues = std::collections::BTreeMap::from([("Big".to_string(), 9usize)]);
        let big_items = items(&[(1, "queued", "Big", "none"), (2, "queued", "Big", "none"), (3, "queued", "Big", "none")]);
        let mut active: HashMap<String, usize> = HashMap::new();
        let free = free_start_slots(&settings, 0, 0, "12:00");
        assert_eq!(free, 2);
        assert_eq!(plan_starts(&big_items, &mut active, &settings.queues, settings.max_concurrent, free), vec![1, 2], "the global ceiling wins over the queue's 9");
    }

    #[test]
    fn lowering_the_ceiling_never_interrupts_active_work() {
        let settings = Settings { max_concurrent: 2, ..Default::default() };
        // Five running while the ceiling is 2: nothing new starts...
        assert_eq!(free_start_slots(&settings, 5, 0, "12:00"), 0);
        // ...and the dispatch plan only ever *starts* waiting work —
        // there is no stop path in the scheduler, so the five keep
        // running until they finish.
        let items = items(&[(1, "queued", "Large", "none")]);
        let mut active: HashMap<String, usize> = HashMap::from([("Large".to_string(), 5usize)]);
        assert!(plan_starts(&items, &mut active, &settings.queues, settings.max_concurrent, 0).is_empty());
        // Once work finishes and the count falls below the cap, the
        // freed slots dispatch again.
        assert_eq!(free_start_slots(&settings, 1, 0, "12:00"), 1);
    }
}

/// Session 3 — the unified list's reordering (QUEUE-STATE-AND-POWER-ACTION-
/// MODEL §6): the one reorder operation every surface shares, driven as the
/// pure decision function the manager's command path uses. The reorder
/// semantics pinned here: waiting items only, every other record's order
/// untouched, `pos == 0` ≡ Download next, the order persisting across
/// restart through the same downloads.json the manager saves, and the
/// mid-drag race (a queued item becomes active while the drag is in
/// flight) resolving to "refuse, never corrupt".
#[cfg(test)]
mod queue_reorder_tests {
    use super::*;

    fn spec(id: u64, status: &str) -> String {
        format!(r#"{{"id":{id},"url":"https://a/{id}.bin","filename":"{id}.bin","path":"{id}.bin","size":100,"downloaded":10,"status":"{status}","error":null,"category":"Other","addedAt":{id},"completedAt":null,"resumable":true}}"#)
    }
    fn items(specs: &[(u64, &str)]) -> Vec<Item> {
        let arr: Vec<String> = specs.iter().map(|(id, status)| spec(*id, status)).collect();
        serde_json::from_str(&format!("[{}]", arr.join(","))).unwrap()
    }
    fn ids(items: &[Item]) -> Vec<u64> {
        items.iter().map(|i| i.id).collect()
    }
    fn waiting(items: &[Item]) -> Vec<u64> {
        items.iter().filter(|i| i.status == Status::Queued).map(|i| i.id).collect()
    }

    #[test]
    fn drag_reordering_updates_priority_and_persists_across_restart() {
        // A mixed list in vector order — the vector order among the
        // waiting IS the execution priority.
        let mut items = items(&[(1, "downloading"), (2, "queued"), (3, "completed"), (4, "queued"), (5, "queued"), (6, "paused")]);
        assert_eq!(waiting(&items), vec![2, 4, 5]);
        // Drag 5 above 2 (target position 0 among the waiting):
        assert_eq!(reorder_queued(&mut items, 5, 0), Some(0));
        assert_eq!(waiting(&items), vec![5, 2, 4], "the scheduler priority follows the drag");
        // A mid-queue move: 2 to the last waiting position.
        assert_eq!(reorder_queued(&mut items, 2, 9), Some(2), "a position past the end clamps to the last slot");
        assert_eq!(waiting(&items), vec![5, 4, 2]);
        // The move rewrote one waiting priority; every other record kept
        // its own relative order (the completed record 3 still trails the
        // active 1 and leads the paused 6 in the vector's non-waiting
        // sequence, and the actives/paused never moved at all).
        let non_waiting: Vec<u64> = items.iter().filter(|i| i.status != Status::Queued).map(|i| i.id).collect();
        assert_eq!(non_waiting, vec![1, 3, 6], "completed/failed/paused/active records keep their order");
        // Persistence: the items vector is what save() writes to
        // downloads.json and what startup loads back — the reordered
        // priority survives the round trip.
        let json = serde_json::to_string(&items).unwrap();
        let restored: Vec<Item> = serde_json::from_str(&json).unwrap();
        assert_eq!(waiting(&restored), vec![5, 4, 2], "the queue order persists across restart");
        assert_eq!(ids(&restored), ids(&items));
    }

    #[test]
    fn move_to_front_matches_existing_download_next_behavior() {
        let mut by_reorder = items(&[(1, "downloading"), (2, "queued"), (3, "paused"), (4, "queued")]);
        let mut by_next = by_reorder.clone();
        assert_eq!(reorder_queued(&mut by_reorder, 4, 0), Some(0));
        assert!(move_to_front_queued(&mut by_next, 4));
        assert_eq!(ids(&by_reorder), ids(&by_next), "reorder to 0 and Download next land on the same vector order");
        assert_eq!(waiting(&by_reorder), vec![4, 2]);
        // The no-op case reads the same on both paths: #1 stays #1.
        assert_eq!(reorder_queued(&mut by_reorder, 4, 0), Some(0));
        assert!(move_to_front_queued(&mut by_next, 4));
        assert_eq!(ids(&by_reorder), ids(&by_next));
        // And a non-waiting id is refused by both.
        assert_eq!(reorder_queued(&mut by_reorder, 1, 0), None);
        assert!(!move_to_front_queued(&mut by_next, 1));
    }

    #[test]
    fn only_waiting_downloads_can_be_reordered() {
        let mut items = items(&[(1, "downloading"), (2, "queued"), (3, "paused"), (4, "error"), (5, "completed")]);
        let before = ids(&items);
        for id in [1u64, 3, 4, 5, 99] {
            assert_eq!(reorder_queued(&mut items, id, 0), None, "id {id} is not waiting — the reorder refuses");
        }
        assert_eq!(ids(&items), before, "a refused reorder never touches the list");
    }

    #[test]
    fn an_item_that_started_mid_drag_is_never_reordered() {
        // The race the model doc §6 names: a queued item becomes active
        // while its drag is in flight. Order (a): the dispatch won — the
        // item is Downloading when the drop's reorder lands, so the
        // reorder refuses and the order it would have written never
        // happens.
        let (started_mid_drag, moved_first) = (items(&[(1, "queued"), (2, "queued"), (3, "queued")]), items(&[(1, "queued"), (2, "queued"), (3, "queued")]));
        let mut items = started_mid_drag;
        items[0].status = Status::Downloading; // the dispatch flipped 1 to active
        assert_eq!(reorder_queued(&mut items, 1, 2), None, "the now-active item is not reorderable");
        assert_eq!(waiting(&items), vec![2, 3], "and the waiting order is untouched");
        assert_eq!(items[0].status, Status::Downloading);
        // Order (b): the reorder won — it landed under the same mutex the
        // dispatcher plans under, so the next dispatch reads the new
        // order: with one free slot, the moved item is what starts.
        let mut moved_first = moved_first;
        assert_eq!(reorder_queued(&mut moved_first, 3, 0), Some(0));
        let mut active: HashMap<String, usize> = HashMap::new();
        let settings = Settings { max_concurrent: 1, ..Default::default() };
        let started = plan_starts(&moved_first, &mut active, &settings.queues, settings.max_concurrent, 1);
        assert_eq!(started, vec![3], "the dispatcher reads the reordered priority");
        // The now-active item cannot be reordered again by a second drop.
        moved_first.iter_mut().find(|i| i.id == 3).unwrap().status = Status::Downloading;
        assert_eq!(reorder_queued(&mut moved_first, 3, 2), None);
        assert_eq!(waiting(&moved_first), vec![1, 2]);
    }

    #[test]
    fn reordering_never_disturbs_the_surrounding_records() {
        // Waiting items interleaved with finished records: the queue
        // priority is defined only among the waiting, so moving 4 to the
        // front may reseat the vector but the records' own order — and
        // every other waiting item's priority — is exactly what it was.
        let mut items = items(&[(1, "completed"), (2, "queued"), (3, "error"), (4, "queued"), (5, "completed"), (6, "queued")]);
        assert_eq!(reorder_queued(&mut items, 4, 0), Some(0));
        assert_eq!(waiting(&items), vec![4, 2, 6], "only the dragged item's priority changed");
        let finished: Vec<u64> = items.iter().filter(|i| matches!(i.status, Status::Completed | Status::Error)).map(|i| i.id).collect();
        assert_eq!(finished, vec![1, 3, 5], "the completed/failed records keep their order");
        // Moving to the end seats the item after the last waiting one,
        // wherever the records sit.
        assert_eq!(reorder_queued(&mut items, 4, 2), Some(2));
        assert_eq!(waiting(&items), vec![2, 6, 4]);
        assert_eq!(finished, vec![1, 3, 5]);
    }

    #[test]
    fn a_single_waiting_download_is_stationary() {
        let mut items = items(&[(1, "downloading"), (2, "queued"), (3, "completed")]);
        assert_eq!(reorder_queued(&mut items, 2, 0), Some(0));
        assert_eq!(reorder_queued(&mut items, 2, 5), Some(0), "clamped to the only waiting slot");
        assert_eq!(ids(&items), vec![1, 2, 3]);
    }
}

/// Empty or invalid settings leave the queue unrestricted.
fn daily_window_open(start: &str, end: &str, now: &str) -> bool {
    fn minute(s: &str) -> Option<u16> {
        let (h, m) = s.split_once(':')?;
        if h.len() != 2 || m.len() != 2 { return None; }
        let (h, m) = (h.parse::<u16>().ok()?, m.parse::<u16>().ok()?);
        (h < 24 && m < 60).then_some(h * 60 + m)
    }
    let (Some(start), Some(end), Some(now)) = (minute(start), minute(end), minute(now)) else { return true };
    if start == end { return true; }
    if start < end { now >= start && now < end } else { now >= start || now < end }
}

#[cfg(test)]
mod daily_window_tests {
    use super::daily_window_open;
    #[test]
    fn daytime_and_overnight_windows() {
        assert!(daily_window_open("09:00", "17:00", "09:00"));
        assert!(!daily_window_open("09:00", "17:00", "17:00"));
        assert!(daily_window_open("22:00", "06:00", "02:00"));
        assert!(!daily_window_open("22:00", "06:00", "12:00"));
        assert!(daily_window_open("22:00", "06:00", "22:00"));
        assert!(!daily_window_open("22:00", "06:00", "06:00"));
        assert!(daily_window_open("", "", "12:00"));
        assert!(daily_window_open("09:00", "", "12:00"));
        assert!(daily_window_open("12:00", "12:00", "03:00"));
    }
}

/// A failure in plain words. A started file whose server now refuses it
/// (401, 403, 410) almost always has a link that expired, and the fix is
/// clicking it on the site again, which continues it (`continue_with`).
fn explain_error(msg: &str, resumable_progress: bool) -> String {
    let refused = ["401", "403", "410"].iter().any(|code| msg.contains(&format!("returned {code}")) || msg.contains(&format!("got {code}")));
    if refused && resumable_progress {
        format!("The link may have expired or the site may require you to sign in. Open the original page and click the download again to try to continue. ({msg})")
    } else {
        msg.to_string()
    }
}

/// A file name to compare by: lowercase, without the " (2)" that a name
/// already taken in the folder gets.
fn plain_name(name: &str) -> String {
    let name = name.trim().to_lowercase();
    let (stem, ext) = match name.rfind('.') {
        Some(dot) if dot > 0 => name.split_at(dot),
        _ => (name.as_str(), ""),
    };
    let stem = match stem.strip_suffix(')').and_then(|s| s.rsplit_once(" (")) {
        Some((base, n)) if !n.is_empty() && n.chars().all(|c| c.is_ascii_digit()) => base,
        _ => stem,
    };
    format!("{stem}{ext}")
}

fn remove_temp_files(path: &Path) {
    crate::media::cleanup(path);
    let _ = std::fs::remove_file(swiftdl_engine::part_path(path));
    let mut state = path.as_os_str().to_owned();
    state.push(".swiftdl");
    let _ = std::fs::remove_file(PathBuf::from(state));
}

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

fn load_json<T: serde::de::DeserializeOwned>(path: &Path) -> Option<T> {
    serde_json::from_str(&std::fs::read_to_string(path).ok()?).ok()
}

fn save_json<T: Serialize>(path: &Path, value: &T) -> Result<()> {
    let tmp = path.with_extension("json.tmp");
    std::fs::write(&tmp, serde_json::to_vec_pretty(value)?)?;
    std::fs::rename(&tmp, path)?;
    Ok(())
}

fn sha256_file(path: &Path) -> std::io::Result<String> {
    use sha2::{Digest, Sha256};
    use std::io::Read;
    let mut file = std::fs::File::open(path)?;
    let mut hash = Sha256::new();
    let mut buf = vec![0u8; 1 << 20];
    loop {
        let n = file.read(&mut buf)?;
        if n == 0 {
            break;
        }
        hash.update(&buf[..n]);
    }
    Ok(hash.finalize().iter().map(|b| format!("{b:02x}")).collect())
}

#[cfg(test)]
mod checksum_tests {
    #[test]
    fn hashes_a_file() {
        let p = std::env::temp_dir().join("swiftdl-sha-test.txt");
        std::fs::write(&p, b"abc").unwrap();
        assert_eq!(super::sha256_file(&p).unwrap(), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
        let _ = std::fs::remove_file(p);
    }
}

/// The quality a default means: "audio" is sound only, "best" the first (highest)
/// video, "high" the best up to 1080p that isn't HDR.
fn pick_quality(qs: &[crate::media::Quality], mode: &str) -> Option<usize> {
    let height = |q: &crate::media::Quality| q.label.split(|c: char| !c.is_ascii_digit()).next().and_then(|d| d.parse::<u32>().ok());
    let video = |q: &crate::media::Quality| q.label != "Audio only";
    match mode {
        "audio" => qs.iter().position(|q| q.label == "Audio only"),
        "best" => qs.iter().position(video),
        _ => qs.iter().position(|q| video(q) && !q.label.contains("HDR") && height(q).is_some_and(|h| h <= 1080)).or_else(|| qs.iter().position(video)),
    }
}

/// A file name from a video's title: no characters Windows refuses, no extension left over.
pub fn clean_name(title: &str) -> String {
    let t = title.trim();
    let t = match t.rsplit_once('.') {
        Some((stem, ext)) if (2..=4).contains(&ext.len()) && ext.chars().all(|c| c.is_ascii_alphanumeric()) && !stem.is_empty() => stem,
        _ => t,
    };
    let cleaned: String = t.chars().map(|c| if "\\/:*?\"<>|".contains(c) || c.is_control() { ' ' } else { c }).collect();
    let cleaned = cleaned.split_whitespace().collect::<Vec<_>>().join(" ");
    let cut: String = cleaned.chars().take(120).collect();
    let cut = cut.trim().trim_end_matches('.').to_string();
    if cut.is_empty() { "video".into() } else { cut }
}

#[cfg(test)]
mod video_default_tests {
    use super::*;
    use crate::media::Quality;

    fn q(label: &str, ext: &str) -> Quality {
        Quality { label: label.into(), format: format!("f-{label}"), ext: ext.into(), size: None }
    }

    #[test]
    fn picks_by_default() {
        let qs = [q("2160p HDR", "mp4"), q("2160p", "mp4"), q("1080p60", "mp4"), q("1080p HDR", "mp4"), q("720p", "mp4"), q("Audio only", "m4a")];
        assert_eq!(pick_quality(&qs, "high"), Some(2), "best up to 1080p, never HDR by default");
        assert_eq!(pick_quality(&qs, "best"), Some(0));
        assert_eq!(pick_quality(&qs, "audio"), Some(5));
        assert_eq!(pick_quality(&[q("4320p", "mp4")], "high"), Some(0), "nothing at or under 1080p: take the first video");
        assert_eq!(pick_quality(&[q("720p", "mp4")], "audio"), None);
    }

    #[test]
    fn names_from_titles() {
        assert_eq!(clean_name("Noor, Khan - Aarzu (Official Music Video).mp4"), "Noor, Khan - Aarzu (Official Music Video)");
        assert_eq!(clean_name("a/b: c*d?"), "a b c d");
        assert_eq!(clean_name("Version 2.0"), "Version 2.0", "a long tail after the dot isn't an extension");
        assert_eq!(clean_name("  "), "video");
    }
}

#[cfg(test)]
mod link_refresh_tests {
    #[test]
    fn compares_names_without_the_taken_name_number() {
        let p = super::plain_name;
        assert_eq!(p("Win11_25H2.iso"), p("win11_25h2 (1).iso"));
        assert_eq!(p("report (2).pdf"), "report.pdf");
        // A year in brackets reads like a number too; that only loosens the
        // name check, and the size must still match.
        assert_eq!(p("Album (2024).zip"), "album.zip");
        assert_ne!(p("a.zip"), p("b.zip"));
        assert_eq!(p("noext (3)"), "noext");
    }

    #[test]
    fn explains_an_expired_link() {
        let e = super::explain_error("server returned 403 Forbidden", true);
        assert!(e.starts_with("The link may have expired"), "{e}");
        assert_eq!(super::explain_error("server returned 403 Forbidden", false), "server returned 403 Forbidden", "nothing saved yet: nothing to continue");
        assert_eq!(super::explain_error("server returned 404 Not Found", true), "server returned 404 Not Found");
    }
}

/// Session 8.2 (NOTIFICATIONS-SPEC §3/§4): transition truth, episode
/// dedup, startup silence and content safety for the five events —
/// exactly what the manager's observation sites rely on.
#[cfg(test)]
mod event_gate_tests {
    use super::*;

    fn one(g: &mut EventGate, id: u64, status: Status, reason: Option<String>) -> Option<DownloadEvent> {
        g.observe(id, status, reason)
    }

    #[test]
    fn a_fresh_download_starts_and_completes_once() {
        let mut g = EventGate::default();
        g.born(1, false);
        assert_eq!(one(&mut g, 1, Status::Queued, None), None, "queueing is not a transfer");
        assert_eq!(one(&mut g, 1, Status::Downloading, None), Some(DownloadEvent::Started));
        assert_eq!(one(&mut g, 1, Status::Downloading, None), None, "a re-reported status is not a transition");
        assert_eq!(one(&mut g, 1, Status::Completed, None), Some(DownloadEvent::Completed));
        assert_eq!(one(&mut g, 1, Status::Completed, None), None, "a duplicate completion report stays one event");
    }

    #[test]
    fn intentional_pause_and_resume_read_as_their_real_transitions() {
        let mut g = EventGate::default();
        g.born(2, false);
        assert_eq!(one(&mut g, 2, Status::Downloading, None), Some(DownloadEvent::Started));
        assert_eq!(one(&mut g, 2, Status::Paused, None), Some(DownloadEvent::Paused));
        assert_eq!(one(&mut g, 2, Status::Paused, None), None, "the same pause reported twice stays one event");
        assert_eq!(one(&mut g, 2, Status::Queued, None), None, "resume() re-queues quietly");
        assert_eq!(one(&mut g, 2, Status::Downloading, None), Some(DownloadEvent::Resumed), "a paused download actually returning to transfer is a resume");
    }

    #[test]
    fn pausing_a_download_that_never_transferred_emits_nothing() {
        let mut g = EventGate::default();
        // "Download later": born paused, resumed by the user.
        g.born(3, true);
        assert_eq!(one(&mut g, 3, Status::Queued, None), None);
        assert_eq!(one(&mut g, 3, Status::Downloading, None), Some(DownloadEvent::Resumed), "un-pausing it is a resume");
        // A queued download paused before it ever transferred: nothing was
        // paused — but it counts as stopped, so its first transfer reads as
        // a resume, not a start.
        g.born(4, false);
        assert_eq!(one(&mut g, 4, Status::Queued, None), None);
        assert_eq!(one(&mut g, 4, Status::Paused, None), None);
        assert_eq!(one(&mut g, 4, Status::Queued, None), None);
        assert_eq!(one(&mut g, 4, Status::Downloading, None), Some(DownloadEvent::Resumed));
    }

    #[test]
    fn startup_restoration_stays_silent() {
        let mut g = EventGate::default();
        // A queued download restored from the previous run: the startup
        // drain is not news, but its completion still is.
        g.restored_as(5, Status::Queued);
        assert_eq!(one(&mut g, 5, Status::Downloading, None), None, "the startup queue drain must not notify");
        assert_eq!(one(&mut g, 5, Status::Completed, None), Some(DownloadEvent::Completed));
        // A paused download restored at launch (nothing fires at load):
        // resuming it later is a resume, not a start.
        g.restored_as(6, Status::Paused);
        assert_eq!(one(&mut g, 6, Status::Queued, None), None);
        assert_eq!(one(&mut g, 6, Status::Downloading, None), Some(DownloadEvent::Resumed));
        // A failed download restored at launch: retrying is a resume.
        g.restored_as(7, Status::Error);
        assert_eq!(one(&mut g, 7, Status::Queued, None), None);
        assert_eq!(one(&mut g, 7, Status::Downloading, None), Some(DownloadEvent::Resumed));
        // Restoring a completed or failed record fires nothing by itself.
        g.restored_as(8, Status::Completed);
        g.restored_as(9, Status::Error);
        assert_eq!(one(&mut g, 8, Status::Completed, None), None);
        assert_eq!(one(&mut g, 9, Status::Error, None), None);
    }

    #[test]
    fn a_retry_after_a_failure_is_a_new_failure_episode() {
        let mut g = EventGate::default();
        g.born(10, false);
        assert_eq!(one(&mut g, 10, Status::Downloading, None), Some(DownloadEvent::Started));
        let first = one(&mut g, 10, Status::Error, safe_reason("download big.iso (https://cdn.example.com/f?sig=x): server returned 403 Forbidden"));
        assert_eq!(first, Some(DownloadEvent::Failed(Some("The site refused the download (403).".into()))));
        assert_eq!(one(&mut g, 10, Status::Error, None), None, "the same failure reported twice stays one event");
        // Retry: a new active transfer, then a genuinely new failure.
        assert_eq!(one(&mut g, 10, Status::Queued, None), None);
        assert_eq!(one(&mut g, 10, Status::Downloading, None), Some(DownloadEvent::Resumed));
        assert_eq!(one(&mut g, 10, Status::Error, safe_reason("something entirely novel")), Some(DownloadEvent::Failed(None)), "an unmappable error gives no reason, not a leaky one");
    }

    #[test]
    fn safe_reasons_never_carry_raw_material() {
        for raw in [
            "download big.iso (https://user:token@cdn.example.net/file?sig=abc): server returned 403 Forbidden",
            "Cookie: SESSIONID=deadbeef; the connection was reset by peer",
            "https://example.org/a - name or service not known",
            "Authorization: Bearer eyJhbGciOi... certificate verify failed",
            "GET https://a.example.io/x timed out",
        ] {
            if let Some(r) = safe_reason(raw) {
                for leak in ["http", "://", "token", "Cookie", "Bearer", "SESSIONID", "eyJ", "example", "user:", "sig="] {
                    assert!(!r.contains(leak), "the safe reason {r:?} must not leak {leak:?}");
                }
            }
        }
        assert_eq!(safe_reason("something entirely novel went wrong"), None, "an unmappable error carries no reason at all");
        assert_eq!(safe_reason("the disk is full"), Some("No space left on the disk.".into()));
        assert_eq!(safe_reason("dns: name or service not known"), Some("Couldn't find the server.".into()));
        assert_eq!(safe_reason("The file's SHA-256 doesn't match. Expected a, got b."), Some("The file's checksum didn't match.".into()));
    }
}
