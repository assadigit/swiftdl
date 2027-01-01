use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

/// A file type's category: which extensions belong to it and where "Sort by
/// file type" saves it. The names are fixed (the sidebar and icons use them);
/// the folder and extensions are the user's (#30).
#[derive(Clone, Serialize, Deserialize, PartialEq, Debug)]
#[serde(rename_all = "camelCase", default)]
pub struct Category {
    pub name: String,
    /// A folder name inside the download folder ("Videos"), or a full path
    /// anywhere ("D:\Media\Video"). Empty saves into the download folder.
    pub folder: String,
    /// Lowercase, without the dot.
    pub extensions: Vec<String>,
}

impl Default for Category {
    fn default() -> Self {
        Self { name: String::new(), folder: String::new(), extensions: vec![] }
    }
}

const BUILT_IN: [(&str, &str); 6] = [
    ("Video", "mp4 mkv avi mov webm flv wmv m4v mpg mpeg 3gp ts"),
    ("Music", "mp3 wav flac aac ogg m4a opus wma"),
    ("Programs", "exe msi dmg pkg deb rpm apk appimage msix bat jar"),
    ("Compressed", "zip rar 7z tar gz tgz xz bz2 zst iso img"),
    ("Documents", "pdf doc docx xls xlsx ppt pptx odt txt rtf epub csv md"),
    ("Images", "jpg jpeg png gif webp svg bmp heic avif"),
];

pub fn default_categories() -> Vec<Category> {
    BUILT_IN
        .iter()
        .map(|(name, exts)| Category { name: name.to_string(), folder: name.to_string(), extensions: exts.split(' ').map(String::from).collect() })
        .collect()
}

/// One of the six file-type groups the gate sorts downloads into (spec §5,
/// Torrents the sixth since Session 25). Independent of the sorting
/// categories: editing a gate list never changes sorting, and vice versa.
#[derive(Clone, Serialize, Deserialize, PartialEq, Debug)]
#[serde(rename_all = "camelCase", default)]
pub struct FileTypeGroup {
    /// "Videos", "Documents", "Compressed", "Pictures", "Torrents" or "Others".
    pub name: String,
    /// Off: the browser keeps downloads of this group.
    pub on: bool,
    /// Lowercase, without the dot.
    pub extensions: Vec<String>,
}

impl Default for FileTypeGroup {
    fn default() -> Self {
        Self { name: String::new(), on: true, extensions: vec![] }
    }
}

/// Spec §5. Same defaults as the sorting categories (Programs folds into
/// Others), but separate lists. Torrents is the sixth group (Session 25):
/// its `torrent` extension rides beside the inherent magnet scheme, which
/// the gate rules on the magnet hand-off path rather than in any list.
const BUILT_IN_GROUPS: [(&str, &str); 6] = [
    ("Videos", "mp4 mkv avi mov webm flv wmv m4v mpg mpeg 3gp ts mp3 wav flac aac ogg m4a opus wma"),
    ("Documents", "pdf doc docx xls xlsx ppt pptx odt txt rtf epub csv md"),
    ("Compressed", "zip rar 7z tar gz tgz xz bz2 zst iso img"),
    ("Pictures", "jpg jpeg png gif webp svg bmp heic avif"),
    ("Torrents", "torrent"),
    ("Others", "exe msi dmg pkg deb rpm apk appimage msix bat jar"),
];

/// The order groups are searched in; tidy keeps the lists disjoint, so this
/// only matters for untidied states (first group wins on a duplicate).
/// Torrents sits before Others — the catch-all stays last.
pub const GROUP_ORDER: [&str; 6] = ["Videos", "Documents", "Compressed", "Pictures", "Torrents", "Others"];

pub fn default_file_type_groups() -> Vec<FileTypeGroup> {
    GROUP_ORDER
        .iter()
        .zip(BUILT_IN_GROUPS.iter())
        .map(|(name, (_, exts))| FileTypeGroup { name: name.to_string(), on: true, extensions: exts.split(' ').map(String::from).collect() })
        .collect()
}

/// The wire shape the extension speaks (spec §8.1/§9): an object keyed by
/// group name, each `{ on, extensions }`. settings.json stores a list; this
/// is the translation for ping/handoff pushes and the popup's writes.
pub fn file_types_wire(groups: &[FileTypeGroup]) -> serde_json::Value {
    let map: serde_json::Map<String, serde_json::Value> = GROUP_ORDER
        .iter()
        .filter_map(|name| groups.iter().find(|g| &g.name == name).map(|g| {
            (name.to_string(), serde_json::json!({ "on": g.on, "extensions": g.extensions }))
        }))
        .collect();
    serde_json::Value::Object(map)
}

/// Reads the wire shape back into the storage shape. Only the six known
/// names load (tidy fills any gap); anything else is an error, so a bad
/// write is refused instead of quietly becoming the defaults. A missing
/// name skips — an older extension store that never heard of Torrents
/// reads as "on" until the app's next six-group push lands.
pub fn file_types_from_wire(v: &serde_json::Value) -> Result<Vec<FileTypeGroup>, String> {
    let Some(map) = v.as_object() else { return Err("file-type groups: an object keyed by group name".into()) };
    let mut out = Vec::new();
    for name in GROUP_ORDER {
        let Some(g) = map.get(name) else { continue };
        let Some(obj) = g.as_object() else { return Err(format!("file-type groups: {name} must be an object with on and extensions")) };
        out.push(FileTypeGroup {
            name: name.to_string(),
            on: obj.get("on").and_then(serde_json::Value::as_bool).unwrap_or(true),
            extensions: obj
                .get("extensions")
                .and_then(serde_json::Value::as_array)
                .map(|a| a.iter().filter_map(|e| e.as_str().map(String::from)).collect())
                .unwrap_or_default(),
        });
    }
    Ok(out)
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
pub struct Settings {
    /// Empty means "the system Downloads folder", filled in at startup.
    pub download_dir: PathBuf,
    /// Connections per download.
    pub connections: usize,
    /// Downloads running at the same time; the rest wait in the queue.
    pub max_concurrent: usize,
    /// Named queues and their maximum simultaneous downloads.
    pub queues: std::collections::BTreeMap<String, usize>,
    /// Global limit across all downloads, KiB/s. 0 = unlimited.
    pub speed_limit_kib: u64,
    /// Save into Downloads\Video, Downloads\Music... by file type.
    pub sort_into_categories: bool,
    /// The categories' folders and extensions, editable in Settings.
    pub categories: Vec<Category>,
    /// Which file types SwiftDL takes over from the browser (spec §5). An
    /// older settings file omits the field; the container-level serde default
    /// then fills in the all-on default groups, like the categories.
    pub file_type_groups: Vec<FileTypeGroup>,
    /// Bumped on every save that touches the groups, so the extension can
    /// tell its copy is stale (spec §9). Older files load as 0.
    pub file_types_rev: u64,
    /// The master switch behind the file-type gate: off stops SwiftDL taking
    /// any browser download (spec §10.1). The extension store keeps the
    /// working copy; this is the editor-of-record value it converges to.
    pub take_over_downloads: bool,
    /// Show the Add dialog for downloads caught from the browser.
    pub ask_before_download: bool,
    /// UX-POLISH-SPEC §5: show the Advanced options disclosure (Mirrors and
    /// SHA-256) in the New download composers. Off hides the optional
    /// fields from both standard entry points — the browser-caught window
    /// and the main-window composer — without touching their validation or
    /// the add_download request. The owner's chosen default is the simple
    /// flow (off); an older settings file omits the field and loads false,
    /// like every field before it.
    #[serde(default)]
    pub show_advanced_download_options: bool,
    /// The torrent group manager lane (spec §14): whether Clear list
    /// asks before removing completed downloads. False is the owner's
    /// chosen default — the no-confirm clear; older files load it false.
    #[serde(default)]
    pub confirm_clear_completed: bool,
    pub notify_on_complete: bool,
    /// Play the SwiftDL+ event sounds for download events. Independent of
    /// notify_on_complete (NOTIFICATIONS-SPEC §1): sounds off still allows
    /// silent OS notifications; sounds on still allows OS notifications off.
    /// The audio assets and event wiring arrive with Phases 8.2/9; until
    /// then this stores the preference only.
    pub notify_sounds: bool,
    /// Ask installed browsers to offer the extension (they prompt once).
    pub offer_extension: bool,
    /// The user closed the "connect your browser" card.
    pub onboarding_dismissed: bool,
    /// Open a small progress window for each download as it starts.
    pub show_progress_window: bool,
    /// Closing the main window keeps SwiftDL running in the tray.
    pub close_to_tray: bool,
    /// "system", "light" or "dark".
    pub theme: String,
    /// Bundled UI typeface key; "system" follows the platform default.
    pub font_family: String,
    /// After a torrent finishes: "stop", a share ratio such as "1" or "2",
    /// or "forever".
    pub seed_until: String,
    /// Once all downloads are done: "nothing", "close", "sleep" or "shutdown".
    /// Used once, then back to "nothing".
    pub when_done: String,
    /// Hold the queue until this time (ms since epoch). 0 = no schedule.
    pub start_at: u64,
    /// Optional local daily window for starting queued downloads (HH:MM).
    pub daily_start: String,
    pub daily_end: String,
    /// Session 1 (QUEUE-STATE-AND-POWER-ACTION-MODEL §1/§4): the manual
    /// global queue hold — the persisted "Pause queue" reason, distinct
    /// from the schedule holds above (which are computed at dispatch) and
    /// from a per-download pause. True survives restart and gates every
    /// new start across all named queues until "Resume queue" or an
    /// explicit Start download clears it. Older settings files default
    /// to false, like every field before it.
    pub manual_hold: bool,
    /// Session 4 (queue-control pack, spec §5.4): the time-triggered
    /// "Shut down computer at" schedule — the enable switch beside its
    /// own local date/time, kept separate from `when_done` above (which
    /// is completion-triggered) and from `start_at`/the daily window
    /// (which hold the queue). `shutdown_at` is ms since epoch in the
    /// user's local time; 0 means no time picked. Turning the switch off
    /// keeps the remembered time so it can come back on; the shutdown
    /// lifecycle that fires at the moment is Session 5's.
    pub shutdown_enabled: bool,
    pub shutdown_at: u64,
    /// Proxy for downloads, e.g. "http://127.0.0.1:8080". Empty follows the
    /// system's. Downloads use a change after SwiftDL restarts.
    pub proxy: String,
    /// Send downloads out from this local address only (a VPN adapter's, say).
    pub bind_address: String,
    /// When switching to SwiftDL, offer to download a link on the clipboard.
    pub watch_clipboard: bool,
    /// Start with the computer, quietly in the tray, so the browser extension
    /// always has an app to hand downloads to.
    pub run_at_startup: bool,
    /// Unpack finished .zip, .tar.gz and .7z files into a folder beside them.
    pub extract_archives: bool,
    /// Interface size in percent (90-150).
    pub ui_scale: u32,
    /// What a video link does: "ask" (the New download window), or start at once
    /// in "high" (best up to 1080p), "best" or "audio" (sound only).
    pub video_default: String,
    /// Subtitle languages to embed in videos, like "en" or "en, hi". Empty = none.
    pub video_subtitles: String,
    /// SponsorBlock for YouTube: "off", "mark" (chapters) or "remove" (cut out).
    pub video_sponsorblock: String,
    /// Embed the thumbnail as cover art, the title, channel and chapters.
    pub video_embed_info: bool,
    /// A local, aria2-compatible API for tools like AriaNg. Needs a restart.
    pub api_enabled: bool,
    pub api_port: u16,
    /// Every API call must carry this secret. The API stays off while it is empty.
    pub api_secret: String,
    /// Also let other devices on the local network reach the API and the web
    /// remote (a phone). Only used with a secret of 12 or more characters.
    pub api_lan: bool,
    /// Which debrid service the token is for: "realdebrid", "alldebrid" or "premiumize".
    pub debrid_provider: String,
    /// The service's API token. Empty = not used.
    pub debrid_token: String,
    /// Check for updates on its own.
    pub auto_check_updates: bool,
    /// Hours between automatic update checks (1, 6, 12 or 24).
    pub update_interval_hours: u32,
    /// Version the user skipped. Empty = nothing skipped.
    pub skipped_update_version: String,
}

impl Default for Settings {
    fn default() -> Self {
        Self {
            download_dir: PathBuf::new(),
            connections: 8,
            max_concurrent: 1,
            queues: std::collections::BTreeMap::new(),
            speed_limit_kib: 0,
            sort_into_categories: true,
            categories: default_categories(),
            file_type_groups: default_file_type_groups(),
            file_types_rev: 0,
            take_over_downloads: true,
            ask_before_download: true,
            show_advanced_download_options: false,
            confirm_clear_completed: false,
            notify_on_complete: true,
            notify_sounds: true,
            offer_extension: true,
            onboarding_dismissed: false,
            show_progress_window: true,
            close_to_tray: true,
            theme: "system".into(),
            font_family: "inter".into(),
            seed_until: "stop".into(),
            when_done: "nothing".into(),
            start_at: 0,
            daily_start: String::new(),
            daily_end: String::new(),
            manual_hold: false,
            shutdown_enabled: false,
            shutdown_at: 0,
            proxy: String::new(),
            bind_address: String::new(),
            watch_clipboard: false,
            run_at_startup: true,
            extract_archives: false,
            ui_scale: 100,
            video_default: "ask".into(),
            video_subtitles: String::new(),
            video_sponsorblock: "off".into(),
            video_embed_info: true,
            api_enabled: false,
            api_port: 6800,
            api_secret: String::new(),
            api_lan: false,
            debrid_provider: "realdebrid".into(),
            debrid_token: String::new(),
            auto_check_updates: true,
            update_interval_hours: 12,
            skipped_update_version: String::new(),
        }
    }
}

impl Settings {
    /// What to add to finished videos.
    pub fn video_extras(&self) -> crate::media::Extras {
        crate::media::Extras { subtitles: self.video_subtitles.clone(), sponsorblock: self.video_sponsorblock.clone(), embed_info: self.video_embed_info }
    }

    /// The category of a file name, by its extension ("Other" if none fits).
    pub fn category_of(&self, filename: &str) -> String {
        let ext = Path::new(filename).extension().map(|e| e.to_string_lossy().to_lowercase()).unwrap_or_default();
        self.categories
            .iter()
            .find(|c| !ext.is_empty() && c.extensions.iter().any(|e| *e == ext))
            .map(|c| c.name.clone())
            .unwrap_or_else(|| "Other".into())
    }

    /// Where a file of this category goes by default.
    pub fn category_dir(&self, category: &str) -> PathBuf {
        let folder = self.categories.iter().find(|c| c.name == category).map(|c| c.folder.trim()).unwrap_or("");
        if !self.sort_into_categories || folder.is_empty() {
            self.download_dir.clone()
        } else if Path::new(folder).is_absolute() {
            PathBuf::from(folder)
        } else {
            self.download_dir.join(folder)
        }
    }

    pub fn tidy_update_interval(&mut self) {
        if !matches!(self.update_interval_hours, 1 | 6 | 12 | 24) {
            self.update_interval_hours = 12;
        }
    }

    /// Session 4 (queue-control pack, spec §5.4): an armed scheduled
    /// shutdown without a date/time cannot ever fire, so it loads/saves
    /// disarmed — the Settings form refuses that state, and this keeps
    /// a hand-edited or API-written settings.json just as honest. A
    /// disarmed schedule keeps its remembered time (the switch can come
    /// back on), and a set time is never rewritten here: the stale-time
    /// reconciliation (an armed time that passed while the app was
    /// closed) is the lifecycle's job, Session 5's.
    pub fn tidy_shutdown(&mut self) {
        if self.shutdown_enabled && self.shutdown_at == 0 {
            self.shutdown_enabled = false;
        }
    }

    /// Accept only the system font or one of the ten typefaces bundled with the UI.
    /// This keeps hand-edited settings and API writes from selecting arbitrary CSS families.
    pub fn tidy_font_family(&mut self) {
        if !matches!(
            self.font_family.as_str(),
            "system"
                | "manrope"
                | "plus-jakarta-sans"
                | "dm-sans"
                | "nunito-sans"
                | "inter"
                | "outfit"
                | "urbanist"
                | "rubik"
                | "geist"
                | "ibm-plex-sans"
        ) {
            self.font_family = "inter".into();
        }
    }

    /// Cleans up the categories as saved: every built-in one is there once,
    /// in the usual order, extensions are lowercase without dots, and an
    /// extension belongs to one category only (the first that lists it).
    pub fn tidy_categories(&mut self) {
        let mut seen = std::collections::HashSet::new();
        let saved = std::mem::take(&mut self.categories);
        self.categories = default_categories()
            .into_iter()
            .map(|d| {
                let mut c = saved.iter().find(|c| c.name == d.name).cloned().unwrap_or(d);
                c.folder = c.folder.trim().trim_end_matches(['/', '\\']).to_string();
                if c.folder.is_empty() && !saved.iter().any(|s| s.name == c.name) {
                    c.folder = c.name.clone();
                }
                c.extensions = c
                    .extensions
                    .iter()
                    .flat_map(|e| e.split([',', ' ', ';']))
                    .map(|e| e.trim().trim_start_matches("*.").trim_start_matches('.').to_lowercase())
                    .filter(|e| !e.is_empty() && seen.insert(e.clone()))
                    .collect();
                c
            })
            .collect();
    }

    /// Cleans up the file-type groups as saved (spec §8.2): all six exist
    /// once, in order, extensions are lowercase without dots, lists stay
    /// disjoint (the first group wins on a duplicate) and capped at 100
    /// entries per group (spec §11 risk register). An `on` flag of a saved
    /// group carries over to the tidied one.
    pub fn tidy_file_types(&mut self) {        let mut seen = std::collections::HashSet::new();
        let saved = std::mem::take(&mut self.file_type_groups);
        self.file_type_groups = default_file_type_groups()
            .into_iter()
            .map(|d| {
                let mut g = saved.iter().find(|g| g.name == d.name).cloned().unwrap_or(d);
                g.extensions = g
                    .extensions
                    .iter()
                    .flat_map(|e| e.split([',', ' ', ';']))
                    .map(|e| e.trim().trim_start_matches("*.").trim_start_matches('.').to_lowercase())
                    .filter(|e| !e.is_empty() && seen.insert(e.clone()))
                    .take(100)
                    .collect();
                g
            })
            .collect();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn with(cats: Vec<Category>) -> Settings {
        let mut s = Settings { download_dir: PathBuf::from("/home/me/Downloads"), categories: cats, ..Default::default() };
        s.tidy_categories();
        s
    }

    #[test]
    fn font_family_defaults_and_only_accepts_bundled_choices() {
        let mut s = Settings::default();
        assert_eq!(s.font_family, "inter");
        s.font_family = "not-a-bundled-font".into();
        s.tidy_font_family();
        assert_eq!(s.font_family, "inter");
        s.font_family = "manrope".into();
        s.tidy_font_family();
        assert_eq!(s.font_family, "manrope");
    }

    #[test]
    fn sorts_by_the_users_folders_and_extensions() {
        let mut cats = default_categories();
        cats[0].folder = "Videos".into(); // Video
        cats[0].extensions.push(".MKA".into());
        cats[1].folder = "/mnt/music/".into(); // Music
        cats[4].folder = String::new(); // Documents: into the download folder
        let s = with(cats);
        assert_eq!(s.category_of("Film.MKV"), "Video");
        assert_eq!(s.category_of("track.mka"), "Video");
        assert_eq!(s.category_of("noext"), "Other");
        assert_eq!(s.category_dir("Video"), PathBuf::from("/home/me/Downloads/Videos"));
        #[cfg(unix)]
        assert_eq!(s.category_dir("Music"), PathBuf::from("/mnt/music"));
        assert_eq!(s.category_dir("Documents"), PathBuf::from("/home/me/Downloads"));
        assert_eq!(s.category_dir("Other"), PathBuf::from("/home/me/Downloads"));
    }

    #[test]
    fn an_extension_belongs_to_one_category_and_missing_ones_come_back() {
        let mut cats = default_categories();
        cats.retain(|c| c.name != "Images");
        cats[1].extensions.push("mp4".into()); // Music also claims mp4
        let s = with(cats);
        assert_eq!(s.categories.len(), 6);
        assert_eq!(s.category_of("a.mp4"), "Video");
        assert!(!s.categories[1].extensions.contains(&"mp4".to_string()));
        assert_eq!(s.category_dir("Images"), PathBuf::from("/home/me/Downloads/Images"));
    }

    #[test]
    fn older_settings_get_the_default_categories() {
        let s: Settings = serde_json::from_str(r#"{"sortIntoCategories":true}"#).unwrap();
        assert_eq!(s.categories, default_categories());
        // The fresh-install default is one download at a time (the owner's
        // 2026-12-26 report); an older settings file without the field
        // falls back to the same Default, so every untouched install
        // agrees on 1 — never 3.
        assert_eq!(s.max_concurrent, 1, "an older settings file loads with the one-at-a-time default");
        assert_eq!(Settings::default().max_concurrent, 1, "the Default impl is one download at a time");
        assert!(s.queues.is_empty());
        assert_eq!(s.daily_start, "");
        assert_eq!(s.daily_end, "");
        assert!(!s.manual_hold, "an older settings file loads with no manual hold");
        assert!(s.auto_check_updates);
        assert_eq!(s.update_interval_hours, 12);
        assert_eq!(s.skipped_update_version, "");
    }

    #[test]
    fn the_manual_hold_persists_in_camel_case_and_round_trips() {
        // Session 1: Pause queue persists its hold in settings.json; a
        // restart restores it before any dispatch.
        let s = Settings { manual_hold: true, ..Default::default() };
        let json = serde_json::to_string(&s).unwrap();
        assert!(json.contains(r#""manualHold":true"#), "{json}");
        let back: Settings = serde_json::from_str(&json).unwrap();
        assert!(back.manual_hold);
        // And an explicit false survives too (Resume queue persisted it).
        let back: Settings = serde_json::from_str(&json.replace("manualHold\":true", "manualHold\":false")).unwrap();
        assert!(!back.manual_hold);
    }

    #[test]
    fn older_settings_load_with_no_scheduled_shutdown() {
        // Session 4: a pre-queue-pack settings.json (and any file written
        // by the Session 1–3 states) omits both shutdown fields and loads
        // disarmed with no time — nothing is lost, nothing fires.
        let s: Settings = serde_json::from_str(r#"{"sortIntoCategories":true,"whenDone":"shutdown","startAt":1700000000000,"dailyStart":"09:00","dailyEnd":"17:00","manualHold":true}"#).unwrap();
        assert!(!s.shutdown_enabled);
        assert_eq!(s.shutdown_at, 0);
        // The neighbours the Queue tab shares a panel with stay intact.
        assert_eq!(s.when_done, "shutdown");
        assert_eq!(s.start_at, 1_700_000_000_000);
        assert_eq!(s.daily_start, "09:00");
        assert_eq!(s.daily_end, "17:00");
        assert!(s.manual_hold);
    }

    #[test]
    fn the_scheduled_shutdown_persists_in_camel_case_and_round_trips() {
        // Session 4: the time-triggered schedule persists beside its
        // enable switch; a restart reads the same armed moment back.
        let s = Settings { shutdown_enabled: true, shutdown_at: 1_768_000_000_000, ..Default::default() };
        let json = serde_json::to_string(&s).unwrap();
        assert!(json.contains(r#""shutdownEnabled":true"#), "{json}");
        assert!(json.contains(r#""shutdownAt":1768000000000"#), "{json}");
        let back: Settings = serde_json::from_str(&json).unwrap();
        assert!(back.shutdown_enabled && back.shutdown_at == 1_768_000_000_000);
        // An explicit off keeps the remembered time (the switch alone is
        // the state; turning it off is not forgetting the moment).
        let off = json.replace("shutdownEnabled\":true", "shutdownEnabled\":false");
        let back: Settings = serde_json::from_str(&off).unwrap();
        assert!(!back.shutdown_enabled);
        assert_eq!(back.shutdown_at, 1_768_000_000_000, "a disarmed schedule keeps its time");
    }

    #[test]
    fn tidy_disarms_a_scheduled_shutdown_without_a_time() {
        // Armed but no time: cannot fire, so it disarms (the Settings
        // form refuses this; hand-edited files are tidied the same way).
        let mut s = Settings { shutdown_enabled: true, shutdown_at: 0, ..Default::default() };
        s.tidy_shutdown();
        assert!(!s.shutdown_enabled);
        // Disarmed with a time: the time is remembered, not cleared.
        let mut s = Settings { shutdown_enabled: false, shutdown_at: 1_768_000_000_000, ..Default::default() };
        s.tidy_shutdown();
        assert!(!s.shutdown_enabled && s.shutdown_at == 1_768_000_000_000);
        // Armed with a time — including one already in the past, which
        // the lifecycle (Session 5) reconciles, never this tidy — stays
        // exactly as saved.
        for at in [1u64, 1_768_000_000_000] {
            let mut s = Settings { shutdown_enabled: true, shutdown_at: at, ..Default::default() };
            s.tidy_shutdown();
            assert!(s.shutdown_enabled && s.shutdown_at == at, "tidy never rewrites a set time");
        }
        // And an ordinary save with the switch off never arms it.
        let mut s = Settings { shutdown_enabled: false, shutdown_at: 0, ..Default::default() };
        s.tidy_shutdown();
        assert!(!s.shutdown_enabled);
    }

    #[test]
    fn update_settings_round_trip_in_camel_case() {
        let s = Settings {
            auto_check_updates: false,
            update_interval_hours: 6,
            skipped_update_version: "0.10.0".into(),
            ..Default::default()
        };
        let json = serde_json::to_string(&s).unwrap();
        assert!(json.contains(r#""autoCheckUpdates""#));
        assert!(json.contains(r#""updateIntervalHours""#));
        assert!(json.contains(r#""skippedUpdateVersion""#));
        let back: Settings = serde_json::from_str(&json).unwrap();
        assert!(!back.auto_check_updates);
        assert_eq!(back.update_interval_hours, 6);
        assert_eq!(back.skipped_update_version, "0.10.0");
    }

    #[test]
    fn invalid_update_intervals_become_twelve_hours() {
        for hours in [0, 5, 7, 999] {
            let mut s = Settings {
                update_interval_hours: hours,
                ..Default::default()
            };
            s.tidy_update_interval();
            assert_eq!(s.update_interval_hours, 12);
        }
        for hours in [1, 6, 12, 24] {
            let mut s = Settings {
                update_interval_hours: hours,
                ..Default::default()
            };
            s.tidy_update_interval();
            assert_eq!(s.update_interval_hours, hours);
        }
    }

    #[test]
    fn older_settings_get_the_default_file_type_groups() {
        let s: Settings = serde_json::from_str(r#"{"sortIntoCategories":true}"#).unwrap();
        assert_eq!(s.file_type_groups, default_file_type_groups());
        // Session 25: the six groups, Torrents the sixth.
        assert_eq!(s.file_type_groups.len(), 6);
        assert_eq!(s.file_type_groups[4].name, "Torrents");
        assert_eq!(s.file_type_groups[4].extensions, vec!["torrent".to_string()]);
        assert_eq!(s.file_types_rev, 0);
    }

    #[test]
    fn older_settings_load_the_sounds_default_independently() {
        // Session 8.1: notify_sounds rides next to notify_on_complete. A
        // pre-8.1 settings.json omits it and loads the true default, and the
        // two stay independent — one off never drags the other.
        let s: Settings = serde_json::from_str(r#"{"notifyOnComplete":false}"#).unwrap();
        assert!(!s.notify_on_complete);
        assert!(s.notify_sounds, "an older file with notifications off still loads the sounds default (true)");
    }

    #[test]
    fn the_advanced_options_preference_defaults_off_and_round_trips() {
        // UX-POLISH-SPEC §5.3: show_advanced_download_options defaults to the
        // simple flow. An older settings file omits the field and loads
        // false (the container-level serde default), never an error, and an
        // explicit value round-trips through the camelCase wire shape.
        assert!(!Settings::default().show_advanced_download_options, "the fresh-install default is off");
        let s: Settings = serde_json::from_str(r#"{"sortIntoCategories":true}"#).unwrap();
        assert!(!s.show_advanced_download_options, "an older settings file loads the off default");
        let s = Settings { show_advanced_download_options: true, ..Default::default() };
        let json = serde_json::to_string(&s).unwrap();
        assert!(json.contains(r#""showAdvancedDownloadOptions":true"#), "{json}");
        let back: Settings = serde_json::from_str(&json).unwrap();
        assert!(back.show_advanced_download_options);
        // And an explicit off survives too (Settings → General saved it).
        let back: Settings = serde_json::from_str(&json.replace("showAdvancedDownloadOptions\":true", "showAdvancedDownloadOptions\":false")).unwrap();
        assert!(!back.show_advanced_download_options);
        // The neighbouring download-behaviour fields stay untouched by the
        // save that carried the preference.
        assert!(back.ask_before_download);
    }

    fn with_groups(groups: Vec<FileTypeGroup>) -> Settings {
        let mut s = Settings { download_dir: PathBuf::from("/home/me/Downloads"), file_type_groups: groups, ..Default::default() };
        s.tidy_file_types();
        s
    }

    #[test]
    fn tidy_keeps_all_six_groups_once_in_order() {
        let mut groups = default_file_type_groups();
        groups.retain(|g| g.name != "Pictures"); // one missing
        groups[0].on = false; // Videos off carries over
        let s = with_groups(groups);
        assert_eq!(s.file_type_groups.len(), 6);
        assert_eq!(s.file_type_groups.iter().map(|g| g.name.as_str()).collect::<Vec<_>>(), GROUP_ORDER.to_vec());
        assert!(!s.file_type_groups[0].on, "an off group stays off through tidy");
        assert!(s.file_type_groups[2].on);
        assert_eq!(s.file_type_groups[3].extensions, default_file_type_groups()[3].extensions);
    }

    #[test]
    fn tidy_normalizes_and_keeps_lists_disjoint() {
        let mut groups = default_file_type_groups();
        // Untidied state: two groups claim rar, one with junk case/dots.
        groups[0].extensions = vec!["MP4".into(), ".mkv".into(), " rar ".into()];
        groups[2].extensions = vec!["zip".into(), "RAR".into(), "".into(), "7z".into()];
        let s = with_groups(groups);
        let videos = &s.file_type_groups[0];
        let compressed = &s.file_type_groups[2];
        assert_eq!(videos.extensions, vec!["mp4", "mkv", "rar"]);
        // First group in order wins the duplicate (spec §8.2); Compressed
        // keeps only what Videos did not take. classify's default-wins rule
        // (fixture T11) covers the untidied state at decision time instead.
        assert_eq!(compressed.extensions, vec!["zip", "7z"]);
    }

    #[test]
    fn tidy_caps_lists_at_100_entries() {
        let mut groups = default_file_type_groups();
        let many: Vec<String> = (0..150).map(|i| format!("z{i}")).collect();
        groups[0].extensions = many;
        let s = with_groups(groups);
        assert_eq!(s.file_type_groups[0].extensions.len(), 100);
        assert_eq!(s.file_type_groups[0].extensions.first().map(String::as_str), Some("z0"));
    }

    #[test]
    fn the_wire_shape_round_trips() {
        // The extension speaks {Videos: {on, extensions}} (spec §8.1);
        // settings.json stores a list. Both directions must agree.
        let mut groups = default_file_type_groups();
        groups[0].on = false;
        groups[2].extensions.retain(|e| e != "zip");
        let wire = file_types_wire(&groups);
        assert_eq!(wire["Videos"]["on"], false, "keyed by name, like the extension's store");
        assert!(!wire["Compressed"]["extensions"].as_array().unwrap().iter().any(|e| e.as_str() == Some("zip")));
        let back = file_types_from_wire(&wire).unwrap();
        assert_eq!(back, groups, "wire -> storage is lossless for known names");
        // Junk is refused, never defaulted: a non-object is an error, and so
        // is a group that isn't an object.
        assert!(file_types_from_wire(&serde_json::json!("nope")).is_err());
        assert!(file_types_from_wire(&serde_json::json!({ "Videos": 42 })).is_err());
        assert!(file_types_from_wire(&serde_json::json!({})).unwrap().is_empty());
    }

    #[test]
    fn edited_group_lists_survive_tidy() {
        // T10: zip removed from Compressed really removes it.
        let mut groups = default_file_type_groups();
        groups[2].extensions.retain(|e| e != "zip");
        groups[2].on = false;
        let s = with_groups(groups);
        assert!(!s.file_type_groups[2].extensions.contains(&"zip".to_string()));
        assert!(!s.file_type_groups[2].on);
        assert!(s.file_type_groups[1].on);
    }
}
