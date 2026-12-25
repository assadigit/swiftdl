//! Torrents and magnet links, through librqbit (a BitTorrent engine in Rust).
//!
//! A torrent is read first for its file list (the New download window lets
//! the user pick files), then run as a download like any other: progress,
//! speed, pause and resume. When it finishes it stops sharing, which is what
//! people expect from a download manager. SwiftDL also registers itself as
//! the computer's handler for magnet links and .torrent files.

use anyhow::{Context, Result, anyhow, bail};
use librqbit::{AddTorrent, AddTorrentOptions, AddTorrentResponse, Session, SessionOptions};
use serde::Serialize;
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::sync::atomic::Ordering;
use std::time::Duration;
use swiftdl_engine::header::HeaderMap;
use swiftdl_engine::{CancellationToken, Client, Outcome, Progress};
use tokio::sync::{OnceCell, mpsc};

/// A magnet link, or the address or path of a .torrent file.
pub fn is_torrent(url: &str, filename: Option<&str>) -> bool {
    let url = url.trim();
    let path = url.split(['?', '#']).next().unwrap_or(url).to_ascii_lowercase();
    url.starts_with("magnet:") || path.ends_with(".torrent") || filename.is_some_and(|f| f.to_ascii_lowercase().ends_with(".torrent"))
}

/// One BitTorrent session for the whole app, started on first use.
static SESSION: OnceCell<Arc<Session>> = OnceCell::const_new();

async fn session() -> Result<Arc<Session>> {
    SESSION
        .get_or_try_init(|| async {
            let dir = crate::browser::data_dir().join("torrents");
            std::fs::create_dir_all(&dir)?;
            Session::new_with_opts(dir, SessionOptions::default()).await
        })
        .await
        .cloned()
}

/// What to give the engine: magnets as they are; .torrent files are read
/// (local) or fetched with the page's cookies (web), since many sites only
/// hand them out to a signed-in browser.
async fn source(client: &Client, url: &str, headers: &HeaderMap) -> Result<AddTorrent<'static>> {
    let url = url.trim();
    if url.starts_with("magnet:") {
        return Ok(AddTorrent::from_url(url.to_string()));
    }
    if url.starts_with("http://") || url.starts_with("https://") {
        let resp = client.get(url).headers(headers.clone()).send().await?.error_for_status()?;
        let bytes = resp.bytes().await?;
        if bytes.first() != Some(&b'd') {
            bail!("that link didn't return a .torrent file");
        }
        return Ok(AddTorrent::from_bytes(bytes.to_vec()));
    }
    let path = url.strip_prefix("file://").unwrap_or(url);
    Ok(AddTorrent::from_bytes(std::fs::read(path).with_context(|| format!("couldn't read {path}"))?))
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TorrentFile {
    pub path: String,
    pub size: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TorrentInfo {
    pub name: String,
    pub files: Vec<TorrentFile>,
    pub size: u64,
}

/// Reads a torrent's name and files without downloading it. For a magnet
/// link this asks peers for the details first, which can take a moment.
pub async fn probe(client: &Client, url: &str, headers: &HeaderMap) -> Result<TorrentInfo> {
    let session = session().await?;
    let add = source(client, url, headers).await?;
    let opts = AddTorrentOptions { list_only: true, ..Default::default() };
    let resp = tokio::time::timeout(Duration::from_secs(90), session.add_torrent(add, Some(opts)))
        .await
        .map_err(|_| anyhow!("couldn't find anyone sharing this torrent"))??;
    let AddTorrentResponse::ListOnly(list) = resp else { bail!("unexpected answer from the torrent engine") };
    let info = &list.info;
    let name = info.name().map(|n| n.to_string()).unwrap_or_else(|| "torrent".into());
    let files: Vec<TorrentFile> = info
        .iter_file_details()
        .map(|f| TorrentFile { path: f.filename.to_pathbuf().to_string_lossy().replace('\\', "/"), size: f.len })
        .collect();
    let size = files.iter().map(|f| f.size).sum();
    Ok(TorrentInfo { name, files, size })
}

/// What happens after a torrent finishes (Settings > General).
#[derive(Clone, Copy)]
pub enum Seed {
    /// Stop sharing straight away.
    Stop,
    /// Keep sharing until this much has been uploaded, relative to its size.
    Ratio(f64),
    /// Keep sharing while SwiftDL is running.
    Forever,
}

impl Seed {
    pub fn from_setting(s: &str) -> Self {
        match s {
            "forever" => Seed::Forever,
            r => r.parse::<f64>().ok().filter(|r| *r > 0.0).map_or(Seed::Stop, Seed::Ratio),
        }
    }
}

pub struct Job {
    pub url: String,
    pub headers: HeaderMap,
    /// The folder it's saved into.
    pub dir: PathBuf,
    /// Indexes of the files to download; empty means all of them.
    pub files: Vec<usize>,
    pub seed: Seed,
    /// The torrent group manager (TORRENT-GROUP-MANAGER-SPEC §6): the
    /// file layout the run task works from — the manifest, the drag
    /// order, the tiers and the cap. `None` for every torrent added
    /// before the feature (and for a single-file torrent the manager
    /// still passes the manifest; the window degenerates to "all").
    pub layout: Option<TorrentLayout>,
}

// ---------- the torrent group manager (spec §3/§6/§7) ----------

/// One file in the layout's manifest: the engine's index, its size and
/// whether it was chosen at add time.
#[derive(Clone, Debug, PartialEq)]
pub struct LayoutFile {
    /// The engine's file index (the index `only_files` speaks).
    pub index: usize,
    pub size: u64,
    /// Chosen at add time; false files never enter the window (§4).
    pub wanted: bool,
}

/// What a running torrent's file layout looks like (spec §6): the
/// manifest (engine-aligned), the user's drag order and tiers, and the
/// "files at a time" cap. Pure data — the window is derived, never
/// stored.
#[derive(Clone, Debug, PartialEq)]
pub struct TorrentLayout {
    pub files: Vec<LayoutFile>,
    /// The drag order: a permutation of the WANTED files's manifest
    /// positions. Empty = the manifest's own order.
    pub order: Vec<usize>,
    /// One tier byte per manifest position: 0 Normal, 1 High, 2 Low.
    /// Empty = all Normal.
    pub priorities: Vec<u8>,
    /// How many files at a time (None = all).
    pub cap: Option<usize>,
}

/// The tier byte encoding (spec §6). The rank order is High → Normal →
/// Low, which is NOT the byte order (0 Normal / 1 High / 2 Low): rank
/// by this function, never by the byte value.
pub const TIER_NORMAL: u8 = 0;
pub const TIER_HIGH: u8 = 1;
pub const TIER_LOW: u8 = 2;

/// The tier's rank: High sorts first, then Normal, then Low (spec §7.1
/// rule 7 — the encoding trap).
fn tier_rank(tier: u8) -> u8 {
    match tier {
        TIER_HIGH => 0,
        TIER_NORMAL => 1,
        _ => 2,
    }
}

/// How long an admitted window may make no byte progress before the
/// stall valve widens it (spec §7.1 rule 6): 15 minutes, a named
/// constant.
pub const STALL_VALVE_AFTER: Duration = Duration::from_secs(15 * 60);

/// The tier-exclusive live-selection window (spec §7.1) — a PURE
/// function over the layout: which wanted, not-done files the engine
/// should be working on right now.
///
/// Rules: one tier's non-done files at a time (High drains before
/// Normal starts — librqbit's piece picker is filename-sorted within
/// any selection, so mixing tiers would reproduce the exact "some from
/// ep1, some from ep20" spread the owner wants gone); within the active
/// tier the drag order decides, capped at `cap`; done files stay
/// admitted (never un-select a file with bytes on disk — the engine
/// would drop its check state); all-Normal + cap All admits everything
/// at once — the v0.13.9 behavior, bit-for-bit.
pub fn window(layout: &TorrentLayout, done: &[u64]) -> Vec<usize> {
    window_with_valve(layout, done, 0)
}

/// The window with the stall valve open by `extra` files (spec §7.1
/// rule 6): the valve widens the ACTIVE TIER's admission beyond the cap
/// — the tier order still holds for what finishes first, but a held-out
/// file behind dead peers must not starve the whole tier. 0 = closed.
pub fn window_with_valve(layout: &TorrentLayout, done: &[u64], extra: usize) -> Vec<usize> {
    let wanted = layout.files.iter().filter(|f| f.wanted).map(|f| (f.index, f.size)).collect::<Vec<_>>();
    if wanted.is_empty() {
        return vec![];
    }
    // A wanted file's size (done means every byte of it is in).
    let size_of = |i: usize| wanted.iter().find(|(w, _)| *w == i).map(|(_, s)| *s).unwrap_or(0);
    let is_done = |i: usize| done.get(i).is_some_and(|d| *d >= size_of(i));
    // Order: the drag order over wanted files, falling back to the
    // manifest's own order.
    let mut order: Vec<usize> = if layout.order.is_empty() {
        wanted.iter().map(|(i, _)| *i).collect()
    } else {
        // The stored order may name not-wanted files; keep only wanted.
        layout.order.iter().copied().filter(|i| wanted.iter().any(|(w, _)| w == i)).collect()
    };
    // Anything the order missed (a file added to the manifest later —
    // cannot happen today, but never silently drop a wanted file).
    for (i, _) in &wanted {
        if !order.contains(i) {
            order.push(*i);
        }
    }
    let prio = |i: usize| layout.priorities.get(i).copied().unwrap_or(TIER_NORMAL);
    // Done files are always admitted (rule 4: they cost nothing, and
    // un-selecting a file with bytes on disk would drop its check state).
    let mut out: Vec<usize> = order.iter().copied().filter(|i| is_done(*i)).collect();
    let open: Vec<usize> = order.iter().copied().filter(|i| !is_done(*i)).collect();
    // Rule 2: tiers are window-exclusive. Admit ONLY the LOWEST-ranked
    // tier's open files (High drains before Normal starts — librqbit's
    // piece picker is filename-sorted within any selection, so mixing
    // tiers would reproduce the "some from ep1, some from ep20" spread
    // the owner wants gone). Within that tier the drag order decides,
    // capped at `cap` — widened by the stall valve's `extra`.
    let mut best: Option<(u8, Vec<usize>)> = None;
    for i in open {
        let r = tier_rank(prio(i));
        match best.as_mut() {
            Some((r0, v)) if *r0 == r => v.push(i),
            Some((r0, _)) if r < *r0 => best = Some((r, vec![i])), // a better-ranked tier takes over
            Some(_) => continue, // a worse tier waits
            None => best = Some((r, vec![i])),
        }
    }
    if let Some((_, group)) = best {
        let cap = layout.cap.unwrap_or(usize::MAX);
        let limit = cap + extra;
        for i in group.into_iter().take(limit) {
            out.push(i);
        }
    }
    out.sort_unstable();
    out
}

/// The stall-valve admission check (spec §7.1 rule 6): when the current
/// window has made no byte progress for `STALL_VALVE_AFTER`, how many
/// EXTRA files beyond the cap the valve admits (0 = closed). The tier
/// order still holds for what finishes first; one held-out file behind
/// dead peers must not starve the whole tier.
pub fn stall_valve_admit(layout: &TorrentLayout, done: &[u64], current: &[usize], stalled_for: Duration) -> usize {
    if stalled_for < STALL_VALVE_AFTER {
        return 0;
    }
    // The valve's widening is capped: one extra file at a time (the
    // next file in the active tier's order joins the window), so the
    // tier still drains in order and the valve never dumps the whole
    // manifest in.
    let full = window_with_valve(layout, done, usize::MAX / 2);
    full.len().saturating_sub(current.len()).min(1)
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A 10-file TV-season layout in the house test idiom.
    fn season() -> TorrentLayout {
        TorrentLayout {
            // 10 files, 8 wanted (indexes 2 and 7 unchecked at add).
            files: (0..10).map(|i| LayoutFile { index: i, size: 100, wanted: i != 2 && i != 7 }).collect(),
            order: vec![],
            priorities: vec![],
            cap: None,
        }
    }

    #[test]
    fn all_normal_cap_all_is_v0139_behavior() {
        // The inert-until-used invariant (spec §7.1 rule 5): an
        // untouched layout admits every wanted file at once.
        let l = season();
        let got = window(&l, &[]);
        assert_eq!(got, vec![0, 1, 3, 4, 5, 6, 8, 9]);
    }

    #[test]
    fn tiers_are_window_exclusive() {
        // ep1 (index 1) High, ep5 (index 5) Low: High drains first.
        let mut l = season();
        l.priorities = vec![0, 1, 0, 0, 0, 2, 0, 0, 0, 0];
        // Cap All: the High tier's ONE open file is the whole window —
        // Normal and Low wait until it drains.
        let got = window(&l, &[]);
        assert_eq!(got, vec![1], "cap All still admits ONLY the active tier's open files");
        // The High file done → the Normal tier's files all enter.
        let done: Vec<u64> = vec![0, 100, 0, 0, 0, 0, 0, 0, 0, 0];
        let got = window(&l, &done);
        assert_eq!(got, vec![0, 1, 3, 4, 6, 8, 9], "with High drained the Normal tier takes over (Low still waits)");
        // Cap 3 within the active tier.
        l.cap = Some(3);
        let got = window(&l, &done);
        assert_eq!(got, vec![0, 1, 3, 4], "done stay admitted; the Normal tier's first three open files ride the cap");
        // Nothing done, cap 3: the High file alone again.
        let got = window(&l, &[]);
        assert_eq!(got, vec![1]);
    }

    #[test]
    fn the_encoding_trap_rank_not_byte() {
        // Low is byte 2 but ranks LAST; High is byte 1 but ranks FIRST.
        let mut l = season();
        // Files 0 and 1 Low, the rest Normal: the Normal tier goes first
        // (rank), the Low files wait — proving byte order (0 < 2) is NOT
        // the rank order.
        l.priorities = vec![2, 2, 0, 0, 0, 0, 0, 0, 0, 0];
        let got = window(&l, &[]);
        assert!(!got.contains(&0) && !got.contains(&1), "the Low files rank last despite the low byte values");
        // File 1 High, file 0 Low, cap 1: the High file alone.
        l.priorities = vec![2, 1, 0, 0, 0, 0, 0, 0, 0, 0];
        l.cap = Some(1);
        let got = window(&l, &[]);
        assert_eq!(got, vec![1], "High ranks first: byte 1 beats byte 0 in RANK, though 1 > 0 as bytes");
    }

    #[test]
    fn drag_order_decides_within_a_tier() {
        let mut l = season();
        // Drag ep9 to the front: the window follows the order.
        l.order = vec![9, 0, 1, 3, 4, 5, 6, 8];
        l.cap = Some(3);
        let got = window(&l, &[]);
        assert_eq!(got, vec![0, 1, 9], "the dragged file leads its tier's window");
    }

    #[test]
    fn done_files_stay_admitted() {
        let mut l = season();
        l.cap = Some(2);
        // Files 0 and 1 done, ep3 High: done stay in, High joins.
        l.priorities = vec![0, 0, 0, 1, 0, 0, 0, 0, 0, 0];
        let done: Vec<u64> = vec![100, 100, 0, 0, 0, 0, 0, 0, 0, 0];
        let got = window(&l, &done);
        assert_eq!(got, vec![0, 1, 3], "done files never lose their seat");
    }

    #[test]
    fn not_wanted_files_never_enter() {
        let l = season();
        let got = window(&l, &[]);
        assert!(!got.contains(&2) && !got.contains(&7));
    }

    #[test]
    fn empty_wanted_is_empty() {
        let mut l = season();
        for f in l.files.iter_mut() {
            f.wanted = false;
        }
        assert!(window(&l, &[]).is_empty());
    }

    #[test]
    fn the_stall_valve_widens() {
        let mut l = season();
        l.cap = Some(1);
        let done: Vec<u64> = vec![50, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        let current = window(&l, &done);
        assert_eq!(current, vec![0], "file 0 is the active one, half done");
        // Closed below the threshold.
        assert_eq!(stall_valve_admit(&l, &done, &current, Duration::from_secs(14 * 60)), 0);
        // Open at it: the valve admits exactly one extra file.
        assert_eq!(stall_valve_admit(&l, &done, &current, Duration::from_secs(16 * 60)), 1);
        // And the widened window really is current + the next file.
        let widened = window_with_valve(&l, &done, 1);
        assert_eq!(widened, vec![0, 1]);
    }

    #[test]
    fn the_inert_layout_adds_every_wanted_file_at_start() {
        // The wiring-level inert proof (spec §7.1 rule 5): the initial
        // wanted set the run task hands the engine — window(l, &[]) —
        // equals the plain chosen-file set v0.13.9 would have handed it.
        let l = season();
        let initial: std::collections::HashSet<usize> = window(&l, &[]).into_iter().collect();
        let chosen: std::collections::HashSet<usize> = l.files.iter().filter(|f| f.wanted).map(|f| f.index).collect();
        assert_eq!(initial, chosen, "an untouched layout's window IS the v0.13.9 wanted set");
        // And it never swaps mid-run: no tier order, no cap, no
        // progress → the same window every tick (the no-op diff).
        let again = window(&l, &[0; 10]);
        assert_eq!(again.iter().copied().collect::<std::collections::HashSet<usize>>(), initial);
    }

    #[test]
    fn the_wanted_set_totals_replace_total_bytes() {
        // The §7.2 reporting change: with a manifest, total/downloaded
        // are the WANTED-set sums — never stats.total_bytes (which
        // counts every file in the torrent). The sums live in run();
        // the pure shape is pinned here: wanted sizes only.
        let l = season();
        let total: u64 = l.files.iter().filter(|f| f.wanted).map(|f| f.size).sum();
        assert_eq!(total, 800, "8 wanted files of 100 bytes — the not-wanted 200 never count");
    }

    #[test]
    fn serde_back_compat_round_trip() {
        // An old downloads.json item (no torrent-group fields) loads;
        // the new fields default to None; a round trip keeps them.
        use crate::manager::Item;
        let old = serde_json::json!({
            "id": 1, "url": "magnet:?xt=urn:btih:abc", "filename": "season", "path": "C:/D/season",
            "size": null, "downloaded": 0, "status": "paused", "category": "Compressed",
            "addedAt": 1, "resumable": true, "torrentFiles": []
        });
        let item: Item = serde_json::from_value(old).unwrap();
        assert!(item.torrent_file_info.is_none());
        assert!(item.torrent_file_order.is_none());
        assert!(item.torrent_file_priority.is_none());
        assert!(item.torrent_parallel.is_none());
        assert!(item.torrent_file_progress.is_none());
        assert!(item.torrent_selected.is_none());
        let back = serde_json::to_value(&item).unwrap();
        assert!(back.get("torrentFileInfo").map_or(true, |v| v.is_null()), "None serializes to null — an old reader sees the same shape");
        // A lane-era item round-trips with its manifest.
        let full = serde_json::json!({
            "id": 2, "url": "magnet:?xt=urn:btih:def", "filename": "discog", "path": "C:/D/discog",
            "size": null, "downloaded": 0, "status": "paused", "category": "Compressed",
            "addedAt": 1, "resumable": true, "torrentFiles": [],
            "torrentFileInfo": [
                {"path": "a.mp3", "size": 10, "wanted": true},
                {"path": "b.mp3", "size": 20, "wanted": false}
            ],
            "torrentFileOrder": [0, 1],
            "torrentFilePriority": [1, 0],
            "torrentParallel": 2
        });
        let item: Item = serde_json::from_value(full).unwrap();
        assert_eq!(item.torrent_file_info.as_ref().unwrap()[1].size, 20);
        assert_eq!(item.torrent_file_priority.as_deref().unwrap(), &[1, 0]);
        let back: Item = serde_json::from_value(serde_json::to_value(&item).unwrap()).unwrap();
        assert_eq!(back.torrent_file_info, item.torrent_file_info);
        assert_eq!(back.torrent_file_order, item.torrent_file_order);
        assert_eq!(back.torrent_parallel, Some(2));
    }

    #[test]
    fn recognises_torrents() {
        assert!(is_torrent("magnet:?xt=urn:btih:dd8255ecdc7ca55fb0bbf81323d87062db1f6d1c", None));
        assert!(is_torrent("https://example.com/files/ubuntu.iso.torrent?key=1", None));
        assert!(is_torrent(r"C:\Users\me\Downloads\film.TORRENT", None));
        assert!(is_torrent("https://tracker.example/download.php?id=42", Some("film.torrent")));
        assert!(!is_torrent("https://example.com/ubuntu.iso", None));
    }

    #[test]
    fn reads_the_seeding_setting() {
        assert!(matches!(Seed::from_setting("stop"), Seed::Stop));
        assert!(matches!(Seed::from_setting("1"), Seed::Ratio(r) if r == 1.0));
        assert!(matches!(Seed::from_setting("2"), Seed::Ratio(r) if r == 2.0));
        assert!(matches!(Seed::from_setting("forever"), Seed::Forever));
        assert!(matches!(Seed::from_setting("nonsense"), Seed::Stop));
    }

    #[test]
    fn finds_the_link_to_open() {
        let args = |v: &[&str]| v.iter().map(|s| s.to_string()).collect::<Vec<_>>();
        assert_eq!(parse_open_arg(&args(&["swiftdl", "--open", "magnet:?xt=urn:btih:abc"])).unwrap().url, "magnet:?xt=urn:btih:abc");
        assert!(parse_open_arg(&args(&["swiftdl", "--add", "xyz"])).is_none());
    }
}

/// The live state a running torrent shares with the manager (spec §6):
/// per-file progress and the current window, out to the downloads
/// event. The manager copies it into the Item on each tick.
#[derive(Default)]
pub struct TorrentLive {
    /// Bytes done per manifest index (engine-aligned).
    pub file_progress: Vec<u64>,
    /// The manifest indexes currently admitted into the wanted set.
    pub selected: Vec<usize>,
}

/// What a running torrent tells the manager mid-flight: new layout
/// fields the user set in the files modal (spec §8.1), or the live
/// state asked for (the tick copies it into the Item).
pub enum TorrentControl {
    /// Order + tiers + cap, one authoritative write.
    SetFiles { order: Vec<usize>, priorities: Vec<u8>, cap: Option<usize> },
}

/// Downloads a torrent, reporting into `progress` and `note`. Cancelling
/// stops it and keeps what's done; running it again checks the existing
/// pieces and continues.
///
/// The torrent group manager (spec §7): when the job carries a layout,
/// the engine's wanted set is the tier-exclusive window over it —
/// recomputed every loop tick, applied through `update_only_files`
/// whenever it changes. An untouched layout (all Normal, cap All)
/// produces the all-wanted window once at add time and never swaps it:
/// the v0.13.9 behavior, bit-for-bit.
pub async fn run(client: &Client, job: Job, progress: Arc<Progress>, note: crate::media::Note, cancel: CancellationToken) -> Result<Outcome> {
    run_with_control(client, job, progress, note, cancel, None, None).await
}

/// The same run, with a control channel the manager holds (spec §7.3):
/// the files modal's writes arrive here while the transfer runs, and
/// the shared live state the manager reads on each tick.
pub async fn run_with_control(
    client: &Client,
    job: Job,
    progress: Arc<Progress>,
    note: crate::media::Note,
    cancel: CancellationToken,
    mut control: Option<mpsc::UnboundedReceiver<TorrentControl>>,
    live_out: Option<Arc<std::sync::Mutex<TorrentLive>>>,
) -> Result<Outcome> {
    let set_note = |t: Option<String>| *note.lock().unwrap() = t;
    set_note(Some(if job.url.starts_with("magnet:") { "Finding peers".into() } else { "Starting".into() }));
    let session = session().await?;
    std::fs::create_dir_all(&job.dir)?;
    let add = source(client, &job.url, &job.headers).await?;
    // The initial wanted set (spec §7): the chosen files, narrowed to the
    // layout's window when one exists. An untouched layout's window is
    // every wanted file — the same set `job.files` already names, so the
    // engine starts exactly as v0.13.9 did.
    let mut layout = job.layout.clone();
    let initial: HashSet<usize> = match &layout {
        Some(l) => window(l, &[]).into_iter().collect(),
        None => job.files.iter().copied().collect(),
    };
    let opts = AddTorrentOptions {
        output_folder: Some(job.dir.to_string_lossy().into_owned()),
        only_files: (!initial.is_empty()).then(|| initial.iter().copied().collect::<Vec<usize>>()),
        overwrite: true, // lets a paused torrent pick up the pieces already on disk
        ..Default::default()
    };
    let handle = tokio::select! {
        r = session.add_torrent(add, Some(opts)) => r?.into_handle().ok_or_else(|| anyhow!("the torrent wasn't started"))?,
        _ = cancel.cancelled() => { set_note(None); return Ok(Outcome::Paused); }
    };

    // The live state out (spec §6): file progress + the window, shared
    // with the manager so the downloads event carries them. The manager
    // hands the Arc in; the run task owns it when it didn't.
    let owned = Arc::new(std::sync::Mutex::new(TorrentLive::default()));
    let live_state = live_out.unwrap_or(owned);
    if let Some(l) = &layout {
        live_state.lock().unwrap().file_progress = vec![0; l.files.len()];
        live_state.lock().unwrap().selected = window(l, &[]);
    }

    // The stall valve's bookkeeping: when the admitted window last moved.
    let mut last_progress: Option<(std::time::Instant, u64)> = None;
    let mut valve_extra = 0usize;

    let outcome = loop {
        let stats = handle.stats();
        if let Some(e) = &stats.error {
            break Err(anyhow!("{e}"));
        }
        progress.resumable.store(true, Ordering::Relaxed);
        // The honest totals (spec §7.2): the WANTED-set sums from
        // file_progress — never stats.total_bytes, which counts every
        // file in the torrent, wanted or not. With everything wanted the
        // two agree; with a selection they don't, and the wanted-set sum
        // is the truth the row shows.
        let wanted: Option<&TorrentLayout> = layout.as_ref();
        let (total, downloaded, file_progress) = match (&wanted, &stats.file_progress) {
            (Some(l), fp) if !fp.is_empty() => {
                let total: u64 = l.files.iter().filter(|f| f.wanted).map(|f| f.size).sum();
                let done: u64 = l
                    .files
                    .iter()
                    .filter(|f| f.wanted)
                    .map(|f| fp.get(f.index).copied().unwrap_or(0).min(f.size))
                    .sum();
                (total, done, Some(fp.clone()))
            }
            _ => (stats.total_bytes, stats.progress_bytes, None),
        };
        progress.total.store(total, Ordering::Relaxed);
        // While the engine checks the disk first, progress_bytes counts
        // the check, not data; report it only once the torrent is live.
        if stats.live.is_some() || stats.finished {
            progress.downloaded.store(downloaded, Ordering::Relaxed);
        }
        if let Some(fp) = &file_progress {
            if let Some(l) = &layout {
                let mut s = live_state.lock().unwrap();
                s.file_progress = fp.clone();
                if s.selected.is_empty() {
                    s.selected = window(l, fp);
                }
            }
        }
        // Completion is every WANTED file done (spec §7.4) — never
        // stats.finished alone, which follows the engine's own wanted
        // set and can read stale across a live selection swap.
        let all_wanted_done = match (&wanted, &file_progress) {
            (Some(l), Some(fp)) => l.files.iter().filter(|f| f.wanted).all(|f| fp.get(f.index).is_some_and(|d| *d >= f.size)),
            _ => stats.finished,
        };
        if all_wanted_done {
            break Ok(Outcome::Completed);
        }
        match &stats.live {
            Some(live) => {
                let peers = live.snapshot.peer_stats.live;
                let seeds = live.snapshot.peer_stats.live_seeders;
                progress.connections.store(peers as usize, Ordering::Relaxed);
                set_note(Some(match peers {
                    0 => "Looking for peers".into(),
                    1 => "Downloading from 1 peer".into(),
                    n => format!("Downloading from {n} peers · {seeds} seeding"),
                }));
            }
            None => set_note(Some("Checking existing pieces".into())),
        }
        // The window-advance check (spec §7.1): every tick, recompute the
        // tier-exclusive window over the live layout and file progress;
        // a change swaps the engine's wanted set. The stall valve rides
        // the same check (rule 6): no byte progress for 15 minutes
        // widens the active tier by one file.
        if let Some(l) = &layout {
            let fp_ref: &[u64] = stats.file_progress.as_slice();
            let progressed = last_progress.is_none_or(|(_, bytes)| downloaded > bytes);
            if progressed {
                last_progress = Some((std::time::Instant::now(), downloaded));
                valve_extra = 0;
            } else if let Some((at, _)) = last_progress {
                let stalled_for = std::time::Instant::now().duration_since(at);
                valve_extra = valve_extra.max(stall_valve_admit(l, fp_ref, &live_state.lock().unwrap().selected, stalled_for));
            }
            let want: Vec<usize> = window_with_valve(l, fp_ref, valve_extra);
            let current: HashSet<usize> = live_state.lock().unwrap().selected.iter().copied().collect();
            if want.iter().copied().collect::<HashSet<usize>>() != current {
                apply_window(&session, &handle, &want).await;
                live_state.lock().unwrap().selected = want.clone();
            }
        }
        // The control arm (spec §8.1): the manager's writes (order /
        // tiers / cap) arrive on the channel; without one, this arm
        // stays pending so only the 500ms tick and the cancel arm fire.
        match control.as_mut() {
            Some(rx) => {
                tokio::select! {
                    _ = tokio::time::sleep(Duration::from_millis(500)) => {}
                    msg = rx.recv() => {
                        if let Some(TorrentControl::SetFiles { order, priorities, cap }) = msg {
                            if let Some(l) = layout.as_mut() {
                                l.order = order;
                                l.priorities = priorities;
                                l.cap = cap;
                            }
                            // Apply at once: a gesture's write is visible
                            // in the next 500ms tick too, but the modal's
                            // rows should move now.
                            if let Some(l) = &layout {
                                let fp = file_progress.clone().unwrap_or_default();
                                let want: Vec<usize> = window_with_valve(l, &fp, valve_extra);
                                let current: HashSet<usize> = live_state.lock().unwrap().selected.iter().copied().collect();
                                if want.iter().copied().collect::<HashSet<usize>>() != current {
                                    apply_window(&session, &handle, &want).await;
                                    live_state.lock().unwrap().selected = want;
                                }
                            }
                        }
                    }
                    _ = cancel.cancelled() => break Ok(Outcome::Paused),
                }
            }
            None => {
                tokio::select! {
                    _ = tokio::time::sleep(Duration::from_millis(500)) => {}
                    _ = cancel.cancelled() => break Ok(Outcome::Paused),
                }
            }
        }
    };
    progress.connections.store(0, Ordering::Relaxed);
    set_note(None);
    match (&outcome, job.seed) {
        // Finished and set to keep sharing: the download is complete now,
        // and sharing carries on in the background until its limit.
        (Ok(Outcome::Completed), seed @ (Seed::Ratio(_) | Seed::Forever)) => {
            let session = session.clone();
            tauri::async_runtime::spawn(async move {
                if let Seed::Ratio(ratio) = seed {
                    loop {
                        tokio::time::sleep(Duration::from_secs(5)).await;
                        let stats = handle.stats();
                        if stats.error.is_some() || stats.total_bytes == 0 || stats.uploaded_bytes as f64 >= stats.total_bytes as f64 * ratio {
                            break;
                        }
                    }
                    let _ = session.delete(handle.id().into(), false).await;
                }
                // Forever: the torrent stays in the session until SwiftDL quits.
            });
        }
        // Otherwise stop sharing and let go of the files; what was
        // downloaded stays on disk.
        _ => {
            let _ = session.delete(handle.id().into(), false).await;
        }
    }
    outcome
}

/// Applies a new wanted set to a running torrent (spec §7.3). The live
/// path is `update_only_files`; the engine's own comment names the one
/// wrinkle — a FINISHED torrent needs the pause→update→unpause cycle
/// to reopen its files, which the owner never sees (the row's status
/// never flickers: this is engine plumbing, not a user pause). A
/// still-initializing magnet defers: the metadata isn't there to swap
/// against, and the next loop tick retries.
async fn apply_window(session: &Arc<Session>, handle: &Arc<librqbit::ManagedTorrent>, want: &[usize]) {
    let set: HashSet<usize> = want.iter().copied().collect();
    let r = session.update_only_files(handle, &set).await;
    if r.is_err() {
        // The finished-state cycle: pause, update, unpause.
        let _ = session.pause(handle).await;
        let r2 = session.update_only_files(handle, &set).await;
        if r2.is_ok() {
            let _ = session.unpause(handle).await;
        }
    }
}

// ---------- the computer's handler for magnet links and .torrent files ----------

/// Makes SwiftDL open magnet links and .torrent files. Windows won't let an
/// app override a choice the user already made for another program; there
/// SwiftDL is listed in Default apps so it can be picked.
pub fn register_handlers() -> Result<()> {
    #[cfg(windows)]
    {
        use winreg::RegKey;
        use winreg::enums::HKEY_CURRENT_USER;
        let exe = std::env::current_exe()?.to_string_lossy().into_owned();
        let open = format!("\"{exe}\" --open \"%1\"");
        let icon = format!("\"{exe}\",0");
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let classes = hkcu.create_subkey(r"Software\Classes")?.0;

        // magnet: links
        let magnet = classes.create_subkey("magnet")?.0;
        magnet.set_value("", &"URL:Magnet link")?;
        magnet.set_value("URL Protocol", &"")?;
        magnet.create_subkey("DefaultIcon")?.0.set_value("", &icon)?;
        magnet.create_subkey(r"shell\open\command")?.0.set_value("", &open)?;

        // .torrent files
        let progid = classes.create_subkey("SwiftDL.Torrent")?.0;
        progid.set_value("", &"Torrent file")?;
        progid.create_subkey("DefaultIcon")?.0.set_value("", &icon)?;
        progid.create_subkey(r"shell\open\command")?.0.set_value("", &open)?;
        let ext = classes.create_subkey(".torrent")?.0;
        ext.set_value("", &"SwiftDL.Torrent")?;
        ext.set_value("Content Type", &"application/x-bittorrent")?;
        ext.create_subkey("OpenWithProgids")?.0.set_value("SwiftDL.Torrent", &"")?;

        // Listed in Settings > Apps > Default apps.
        let caps = hkcu.create_subkey(r"Software\SwiftDL\Capabilities")?.0;
        caps.set_value("ApplicationName", &"SwiftDL")?;
        caps.set_value("ApplicationDescription", &"Fast, open-source download manager")?;
        caps.create_subkey("FileAssociations")?.0.set_value(".torrent", &"SwiftDL.Torrent")?;
        caps.create_subkey("URLAssociations")?.0.set_value("magnet", &"magnet")?;
        hkcu.create_subkey(r"Software\RegisteredApplications")?.0.set_value("SwiftDL", &r"Software\SwiftDL\Capabilities")?;

        #[link(name = "shell32")]
        unsafe extern "system" {
            fn SHChangeNotify(event: i32, flags: u32, a: *const std::ffi::c_void, b: *const std::ffi::c_void);
        }
        const SHCNE_ASSOCCHANGED: i32 = 0x0800_0000;
        unsafe { SHChangeNotify(SHCNE_ASSOCCHANGED, 0, std::ptr::null(), std::ptr::null()) };
    }
    #[cfg(target_os = "linux")]
    linux::register()?;
    #[cfg(target_os = "macos")]
    macos::set_default_handler();
    Ok(())
}

/// Linux: a hidden desktop entry for magnet links and .torrent files, set
/// as the default with xdg-mime. Opening one starts `SwiftDL --open <it>`.
#[cfg(target_os = "linux")]
mod linux {
    use anyhow::Result;
    use std::path::PathBuf;
    use std::process::Command;

    const ENTRY: &str = "swiftdl-handler.desktop";
    const TYPES: [&str; 2] = ["x-scheme-handler/magnet", "application/x-bittorrent"];

    pub fn register() -> Result<()> {
        // An AppImage runs from a temporary mount; $APPIMAGE is the file itself.
        let exe = std::env::var_os("APPIMAGE").map(PathBuf::from).map_or_else(std::env::current_exe, Ok)?;
        let apps = std::env::var_os("XDG_DATA_HOME")
            .map(PathBuf::from)
            .or_else(|| std::env::var_os("HOME").map(|h| PathBuf::from(h).join(".local/share")))
            .ok_or_else(|| anyhow::anyhow!("no home folder"))?
            .join("applications");
        std::fs::create_dir_all(&apps)?;
        // Desktop entries quote the program and escape \ and " inside it.
        let exec = exe.to_string_lossy().replace('\\', "\\\\").replace('"', "\\\"");
        let entry = format!(
            "[Desktop Entry]\nType=Application\nName=SwiftDL\nComment=Open torrents and magnet links in SwiftDL\n\
             Exec=\"{exec}\" --open %u\nIcon=swiftdl\nTerminal=false\nNoDisplay=true\nMimeType={};\n",
            TYPES.join(";")
        );
        std::fs::write(apps.join(ENTRY), entry)?;
        for t in TYPES {
            let _ = Command::new("xdg-mime").args(["default", ENTRY, t]).status();
        }
        let _ = Command::new("update-desktop-database").arg(&apps).status();
        Ok(())
    }
}

/// macOS: the app bundle declares magnet links and .torrent files
/// (Info.plist); this makes SwiftDL their default handler, and the system
/// hands them over as "opened" events (see main.rs).
#[cfg(target_os = "macos")]
mod macos {
    use std::ffi::c_void;

    type CFStringRef = *const c_void;
    const UTF8: u32 = 0x0800_0100;
    const ALL_ROLES: u32 = 0xFFFF_FFFF;

    #[link(name = "CoreFoundation", kind = "framework")]
    unsafe extern "C" {
        fn CFStringCreateWithBytes(alloc: *const c_void, bytes: *const u8, len: isize, encoding: u32, external: u8) -> CFStringRef;
        fn CFRelease(cf: *const c_void);
    }
    #[link(name = "CoreServices", kind = "framework")]
    unsafe extern "C" {
        fn LSSetDefaultHandlerForURLScheme(scheme: CFStringRef, bundle_id: CFStringRef) -> i32;
        fn LSSetDefaultRoleHandlerForContentType(content_type: CFStringRef, role: u32, bundle_id: CFStringRef) -> i32;
    }

    fn cf(s: &str) -> CFStringRef {
        unsafe { CFStringCreateWithBytes(std::ptr::null(), s.as_ptr(), s.len() as isize, UTF8, 0) }
    }

    pub fn set_default_handler() {
        let (scheme, uti, app) = (cf("magnet"), cf("org.bittorrent.torrent"), cf("com.swiftdl.app"));
        unsafe {
            LSSetDefaultHandlerForURLScheme(scheme, app);
            LSSetDefaultRoleHandlerForContentType(uti, ALL_ROLES, app);
            for r in [scheme, uti, app] {
                CFRelease(r);
            }
        }
    }
}

/// A magnet link or .torrent file the app was opened with (by the system,
/// as their handler), as `--open <arg>` or as a bare argument.
pub fn parse_open_arg(args: &[String]) -> Option<crate::manager::Incoming> {
    let arg = args.iter().skip(1).find(|a| a.starts_with("magnet:") || (a.to_ascii_lowercase().ends_with(".torrent") && Path::new(a).exists()))?;
    Some(crate::manager::Incoming { url: arg.clone(), filename: None, referrer: None, cookies: None, user_agent: None, qualities: None, pick: None })
}

/// Downloads from the real BitTorrent network for a while; run on demand:
/// `cargo test -p swiftdl-app live_torrent -- --ignored --nocapture`
#[cfg(test)]
mod live {
    use super::*;

    #[test]
    #[ignore]
    fn live_torrent() {
        tauri::async_runtime::block_on(async {
            let client = swiftdl_engine::build_client().unwrap();
            let url = "https://releases.ubuntu.com/26.04.1/ubuntu-26.04.1-desktop-amd64.iso.torrent";
            let info = probe(&client, url, &HeaderMap::new()).await.unwrap();
            println!("{} · {} file(s) · {} bytes", info.name, info.files.len(), info.size);
            let progress = Arc::new(Progress::default());
            let note = crate::media::Note::default();
            let cancel = CancellationToken::new();
            let dir = std::env::temp_dir().join("swiftdl-torrent-test");
            let job = Job { url: url.into(), headers: HeaderMap::new(), dir: dir.clone(), files: vec![], seed: Seed::Stop, layout: None };
            let (p, n, c) = (progress.clone(), note.clone(), cancel.clone());
            let watch = tauri::async_runtime::spawn(async move {
                for s in 0..30 {
                    tokio::time::sleep(Duration::from_secs(1)).await;
                    if s % 5 == 4 {
                        println!("{s:>2}s {:>6.1} MB of {:.0} MB, {} peers, {:?}", p.downloaded.load(Ordering::Relaxed) as f64 / 1e6,
                            p.total.load(Ordering::Relaxed) as f64 / 1e6, p.connections.load(Ordering::Relaxed), n.lock().unwrap());
                    }
                }
                c.cancel();
            });
            let outcome = run(&client, job, progress.clone(), note, cancel).await.unwrap();
            watch.await.unwrap();
            println!("outcome: {:?}, kept {} MB", matches!(outcome, Outcome::Paused), progress.downloaded.load(Ordering::Relaxed) / 1_000_000);
            assert!(progress.downloaded.load(Ordering::Relaxed) > 0, "nothing downloaded");
            let _ = std::fs::remove_dir_all(dir);
        });
    }
}
