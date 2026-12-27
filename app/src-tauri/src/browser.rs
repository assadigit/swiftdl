//! Browser integration, all per-user (no admin rights):
//!
//! - Registers the app as a native messaging host so the extension can
//!   reach it. Runs on every launch, so it heals itself if the app moves.
//! - Offers the extension to installed Chromium browsers through their
//!   "external extensions" mechanism. Browsers never install extensions
//!   silently; on next start they resolve the extension from the store
//!   their registry entry points at and show their own "New extension
//!   added" prompt — the user clicks Enable. Edge resolves from Edge
//!   Add-ons, Chrome/Brave from the Chrome Web Store (browser-connect
//!   spec §1: those are the only stores consumer Windows/macOS accept).
//! - On Linux, where self-hosted CRXs remain sanctioned, the offer (or
//!   the package post-install, system-wide) points at the gupdate
//!   manifest this repo's releases host; Linux needs no enable prompt.
//! - Detects which browsers are installed and when the extension last
//!   talked to the app, for the onboarding card.

use anyhow::Result;
use serde::Serialize;
use serde_json::json;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager};

pub const HOST_NAME: &str = "com.swiftdl.host";

/// Extension IDs allowed to talk to the app. The first is fixed by the
/// `key` in `extension/manifest.json` (keep that key when publishing so
/// the ID stays the same). The second is the Edge Add-ons listing's own
/// ID — Edge assigns its own, and the two may differ (spec §3.1). While
/// certification runs, this is a MOCK: replace the `edge` entry with the
/// real ID read off the live listing (a data change, not a redesign —
/// `allowed_origins` and the registry key name take it automatically).
/// The third is the Linux CRX lane's signing key (see `LINUX_CRX_ID`).
pub const EXTENSION_IDS: &[&str] = &[
    "knmfjbmojepkdiflnckpfjimfmjfcbgh",
    "edgeedgeedgeedgeedgeedgeedgeedge",
    LINUX_CRX_ID,
];
/// The Chromium-family ID per browser: the guide path's manifest-key ID,
/// the Edge listing's ID for Edge, the Linux signing key's ID for the CRX.
pub fn extension_id(browser: &str) -> &str {
    match browser {
        "edge" => EXTENSION_IDS[1],
        // Chromium derives a CRX install's ID from the signing key, not
        // the manifest key (proven in the sandbox e2e) — so the Linux
        // lane names files and origins with the dedicated key's ID.
        "linux" => LINUX_CRX_ID,
        _ => EXTENSION_IDS[0],
    }
}
/// The Firefox add-on's ID (browser_specific_settings in its manifest).
pub const FIREFOX_ID: &str = "swiftdl@harshhh.me";
pub const STORE_UPDATE_URL: &str = "https://clients2.google.com/service/update2/crx";
/// Edge's own store, the update URL Microsoft's distribution doc names.
pub const EDGE_STORE_UPDATE_URL: &str = "https://edge.microsoft.com/extensionwebstorebase/v1/crx";
/// The store an `update_url`/`open_store` must resolve through, per browser.
pub fn store_update_url(browser: &str) -> &'static str {
    match browser {
        "edge" => EDGE_STORE_UPDATE_URL,
        _ => STORE_UPDATE_URL,
    }
}

/// Which browsers can take the extension from a store their own external-
/// extensions mechanism accepts (spec §1.2). Chrome and Brave install
/// from the Chrome Web Store — not paid for here, so their buttons stay
/// off until the owner ever lists there; Edge resolves from Edge Add-ons.
pub const EDGE_STORE_PUBLISHED: bool = false;

/// The add-on's listing on Firefox Add-ons (live since 0.3.0).
pub const FIREFOX_STORE_URL: &str = "https://addons.mozilla.org/firefox/addon/swiftdl-integration/";
/// The Edge Add-ons listing, once certification passes. Same story as
/// `EXTENSION_IDS[1]`: MOCK until the listing is live.
pub const EDGE_STORE_URL: &str = "https://microsoftedge.microsoft.com/addons/detail/edgeedgeedgeedgeedgeedgeedgeedge";
/// The Linux self-hosted CRX lane's signing key ID. The original
/// manifest private key is not in this fork, so per spec §3.3 the lane
/// gets a dedicated key — its private half is the `SWIFTDL_CRX_KEY_B64`
/// repo secret (delivered to the owner as `swiftdl-crx-key.b64`), and the
/// release workflow asserts every packed CRX derives exactly this ID.
/// Pinned alongside in `app/src-tauri/build.rs` (`LINUX_ID`) and
/// `release.yml` (`LINUX_CRX_ID`): the ID is data, all three move together.
pub const LINUX_CRX_ID: &str = "chjgchbphmpalalhfffkbinfdmcaigpp";
/// The Linux lane's self-hosted gupdate manifest on GitHub releases. Live
/// with the first release that ships `swiftdl-updates.xml`.
pub const LINUX_UPDATE_MANIFEST_URL: &str =
    "https://github.com/assadigit/swiftdl/releases/latest/download/swiftdl-updates.xml";

pub fn store_url() -> String {
    format!("https://chromewebstore.google.com/detail/{}", EXTENSION_IDS[0])
}

/// The store listing per browser, for buttons that open it.
pub fn store_url_for(browser: &str) -> String {
    match browser {
        "firefox" => FIREFOX_STORE_URL.to_string(),
        "edge" => EDGE_STORE_URL.to_string(),
        _ => store_url(),
    }
}

/// Whether this browser has a store page worth opening today. Firefox is
/// live on AMO; Edge goes live the moment the owner flips
/// `EDGE_STORE_PUBLISHED` (which the swap-in of the real listing ID
/// accompanies); the Chrome Web Store listing does not exist.
pub fn store_available_for(browser: &str) -> bool {
    match browser {
        "firefox" => true,
        "edge" => EDGE_STORE_PUBLISHED,
        _ => false,
    }
}

/// Same folder Tauri uses for `app_data_dir`, computed without a running
/// app so the native-host process can use it too.
pub fn data_dir() -> PathBuf {
    let id = "com.swiftdl.app";
    #[cfg(windows)]
    let base = std::env::var_os("APPDATA").map(PathBuf::from);
    #[cfg(target_os = "macos")]
    let base = std::env::var_os("HOME").map(|h| PathBuf::from(h).join("Library/Application Support"));
    #[cfg(all(unix, not(target_os = "macos")))]
    let base = std::env::var_os("XDG_DATA_HOME")
        .map(PathBuf::from)
        .or_else(|| std::env::var_os("HOME").map(|h| PathBuf::from(h).join(".local/share")));
    base.unwrap_or_default().join(id)
}

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis() as u64).unwrap_or(0)
}

fn read_seen() -> serde_json::Value {
    std::fs::read_to_string(data_dir().join("extension.json"))
        .ok()
        .and_then(|t| serde_json::from_str(&t).ok())
        .unwrap_or_else(|| json!({}))
}

/// Called by the native host on every message from the extension, with the
/// browser that launched it when that could be worked out.
pub fn mark_extension_seen(browser: Option<&str>) {
    let dir = data_dir();
    let _ = std::fs::create_dir_all(&dir);
    let now = now_ms();
    let mut seen = read_seen();
    seen["lastSeen"] = json!(now);
    if let Some(b) = browser {
        if !seen["browsers"].is_object() {
            seen["browsers"] = json!({});
        }
        seen["browsers"][b] = json!(now);
    }
    let _ = std::fs::write(dir.join("extension.json"), seen.to_string());
}

/// Firefox-based browsers use Firefox's extension add-ons and native messaging,
/// so they count as Firefox here (Zen, LibreWolf, Waterfox, Floorp, Mullvad).
fn is_firefox_fork(name: &str) -> bool {
    let stem = name.strip_suffix(".exe").unwrap_or(name);
    matches!(stem, "zen" | "zen-bin" | "zen-browser" | "librewolf" | "waterfox" | "floorp" | "mullvadbrowser" | "mullvad-browser")
}

/// Maps a browser executable path to one of our browser ids.
pub fn browser_from_exe(path: &str) -> Option<&'static str> {
    let p = path.to_lowercase().replace('\\', "/");
    let name = p.rsplit('/').next().unwrap_or(&p);
    if name.starts_with("brave") {
        Some("brave")
    } else if name.starts_with("msedge") || name.starts_with("microsoft edge") {
        Some("edge")
    } else if name.starts_with("vivaldi") {
        Some("vivaldi")
    } else if name.starts_with("firefox") || is_firefox_fork(name) {
        Some("firefox")
    } else if p.contains("chromium") {
        Some("chromium")
    } else if name.starts_with("chrome") || name.starts_with("google chrome") {
        Some("chrome")
    } else {
        None
    }
}

// ---------- native messaging host ----------

pub fn register(data_dir: &Path) -> Result<()> {
    let exe = std::env::current_exe()?;
    let manifest = json!({
        "name": HOST_NAME,
        "description": "SwiftDL download manager",
        "path": exe,
        "type": "stdio",
        "allowed_origins": EXTENSION_IDS.iter().map(|id| format!("chrome-extension://{id}/")).collect::<Vec<_>>(),
    });
    let body = serde_json::to_vec_pretty(&manifest)?;

    #[cfg(windows)]
    {
        use winreg::RegKey;
        use winreg::enums::HKEY_CURRENT_USER;
        let dir = data_dir.join("native-host");
        std::fs::create_dir_all(&dir)?;
        let file = dir.join(format!("{HOST_NAME}.json"));
        std::fs::write(&file, &body)?;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        for b in BROWSERS {
            let (key, _) = hkcu.create_subkey(format!(r"{}\NativeMessagingHosts\{HOST_NAME}", b.reg_root))?;
            key.set_value("", &file.to_string_lossy().as_ref())?;
        }
    }

    #[cfg(not(windows))]
    {
        let mut bases: Vec<PathBuf> = BROWSERS.iter().map(|b| home().join(b.config_dir)).filter(|p| p.is_dir()).collect();
        // Forks (Helium, Thorium, ungoogled-chromium, Opera, …) keep their
        // profile under their own folder name, so find them by shape.
        for p in chromium_profile_dirs(&home()) {
            if !bases.contains(&p) { bases.push(p); }
        }
        for base in bases {
            let dir = base.join("NativeMessagingHosts");
            std::fs::create_dir_all(&dir)?;
            std::fs::write(dir.join(format!("{HOST_NAME}.json")), &body)?;
        }
    }
    register_firefox(data_dir, &exe)
}

/// Chromium-family profile folders under the user's config root, one or two
/// levels down (`~/.config/net.imput.helium`, `~/.config/BraveSoftware/Brave-Browser`).
/// A Chromium profile root holds a `Local State` file.
#[cfg_attr(windows, allow(dead_code))]
fn chromium_profile_dirs(home: &Path) -> Vec<PathBuf> {
    #[cfg(target_os = "macos")]
    let root = home.join("Library/Application Support");
    #[cfg(not(target_os = "macos"))]
    let root = home.join(".config");
    let mut out = Vec::new();
    let subdirs = |p: &Path| -> Vec<PathBuf> {
        std::fs::read_dir(p).into_iter().flatten().flatten().map(|e| e.path()).filter(|p| p.is_dir()).collect()
    };
    for a in subdirs(&root) {
        if a.join("Local State").is_file() { out.push(a); continue; }
        for b in subdirs(&a) {
            if b.join("Local State").is_file() { out.push(b); }
        }
    }
    out
}

/// Firefox keeps its own native messaging registration, naming the add-on
/// by ID ("allowed_extensions") rather than by origin.
fn register_firefox(data_dir: &Path, exe: &Path) -> Result<()> {
    let manifest = json!({
        "name": HOST_NAME,
        "description": "SwiftDL download manager",
        "path": exe,
        "type": "stdio",
        "allowed_extensions": [FIREFOX_ID],
    });
    let body = serde_json::to_vec_pretty(&manifest)?;
    #[cfg(windows)]
    {
        use winreg::RegKey;
        use winreg::enums::HKEY_CURRENT_USER;
        let dir = data_dir.join("native-host");
        std::fs::create_dir_all(&dir)?;
        let file = dir.join(format!("{HOST_NAME}.firefox.json"));
        std::fs::write(&file, &body)?;
        let (key, _) = RegKey::predef(HKEY_CURRENT_USER).create_subkey(format!(r"Software\Mozilla\NativeMessagingHosts\{HOST_NAME}"))?;
        key.set_value("", &file.to_string_lossy().as_ref())?;
    }
    #[cfg(not(windows))]
    {
        let _ = data_dir;
        #[cfg(target_os = "macos")]
        let (profile, dir) = ("Library/Application Support/Firefox", "Library/Application Support/Mozilla/NativeMessagingHosts");
        #[cfg(not(target_os = "macos"))]
        let (profile, dir) = (".mozilla", ".mozilla/native-messaging-hosts");
        if home().join(profile).is_dir() {
            let dir = home().join(dir);
            std::fs::create_dir_all(&dir)?;
            std::fs::write(dir.join(format!("{HOST_NAME}.json")), &body)?;
        }
    }
    Ok(())
}

// ---------- browsers ----------

struct Browser {
    id: &'static str,
    name: &'static str,
    /// Registry root under HKCU (Windows).
    #[cfg_attr(not(windows), allow(dead_code))]
    reg_root: &'static str,
    /// Profile folder under $HOME (macOS / Linux).
    #[cfg_attr(windows, allow(dead_code))]
    config_dir: &'static str,
    /// Reads the external-extensions registration (store-resolved installs).
    external: bool,
}

#[cfg(windows)]
const BROWSERS: &[Browser] = &[
    Browser { id: "chrome", name: "Chrome", reg_root: r"Software\Google\Chrome", config_dir: "", external: true },
    Browser { id: "edge", name: "Edge", reg_root: r"Software\Microsoft\Edge", config_dir: "", external: true },
    Browser { id: "brave", name: "Brave", reg_root: r"Software\BraveSoftware\Brave-Browser", config_dir: "", external: true },
    Browser { id: "vivaldi", name: "Vivaldi", reg_root: r"Software\Vivaldi", config_dir: "", external: false },
    Browser { id: "chromium", name: "Chromium", reg_root: r"Software\Chromium", config_dir: "", external: false },
];
#[cfg(target_os = "macos")]
const BROWSERS: &[Browser] = &[
    Browser { id: "chrome", name: "Chrome", reg_root: "", config_dir: "Library/Application Support/Google/Chrome", external: true },
    Browser { id: "edge", name: "Edge", reg_root: "", config_dir: "Library/Application Support/Microsoft Edge", external: true },
    Browser { id: "brave", name: "Brave", reg_root: "", config_dir: "Library/Application Support/BraveSoftware/Brave-Browser", external: true },
    Browser { id: "vivaldi", name: "Vivaldi", reg_root: "", config_dir: "Library/Application Support/Vivaldi", external: false },
    Browser { id: "chromium", name: "Chromium", reg_root: "", config_dir: "Library/Application Support/Chromium", external: false },
];
#[cfg(all(unix, not(target_os = "macos")))]
const BROWSERS: &[Browser] = &[
    Browser { id: "chrome", name: "Chrome", reg_root: "", config_dir: ".config/google-chrome", external: false },
    Browser { id: "edge", name: "Edge", reg_root: "", config_dir: ".config/microsoft-edge", external: false },
    Browser { id: "brave", name: "Brave", reg_root: "", config_dir: ".config/BraveSoftware/Brave-Browser", external: false },
    Browser { id: "vivaldi", name: "Vivaldi", reg_root: "", config_dir: ".config/vivaldi", external: false },
    Browser { id: "chromium", name: "Chromium", reg_root: "", config_dir: ".config/chromium", external: false },
];

#[cfg(not(windows))]
fn home() -> PathBuf {
    PathBuf::from(std::env::var_os("HOME").unwrap_or_default())
}

/// Where the browser's program lives, if it's installed.
fn browser_exe(id: &str) -> Option<PathBuf> {
    #[cfg(windows)]
    {
        let env = |k: &str| std::env::var_os(k).map(PathBuf::from);
        let pf = [env("ProgramFiles"), env("ProgramFiles(x86)"), env("LOCALAPPDATA")];
        let rel = match id {
            "chrome" => r"Google\Chrome\Application\chrome.exe",
            "edge" => r"Microsoft\Edge\Application\msedge.exe",
            "brave" => r"BraveSoftware\Brave-Browser\Application\brave.exe",
            "vivaldi" => r"Vivaldi\Application\vivaldi.exe",
            "chromium" => r"Chromium\Application\chrome.exe",
            "firefox" => r"Mozilla Firefox\firefox.exe",
            _ => return None,
        };
        pf.into_iter().flatten().map(|b| b.join(rel)).find(|p| p.exists())
    }
    #[cfg(target_os = "macos")]
    {
        let app = match id {
            "chrome" => "Google Chrome.app",
            "edge" => "Microsoft Edge.app",
            "brave" => "Brave Browser.app",
            "vivaldi" => "Vivaldi.app",
            "chromium" => "Chromium.app",
            "firefox" => "Firefox.app",
            _ => return None,
        };
        [PathBuf::from("/Applications").join(app), home().join("Applications").join(app)].into_iter().find(|p| p.exists())
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        let names: &[&str] = match id {
            "chrome" => &["google-chrome", "google-chrome-stable"],
            "edge" => &["microsoft-edge", "microsoft-edge-stable"],
            "brave" => &["brave-browser", "brave"],
            "vivaldi" => &["vivaldi", "vivaldi-stable"],
            "chromium" => &["chromium", "chromium-browser"],
            "firefox" => &["firefox", "firefox-esr"],
            _ => return None,
        };
        let path = std::env::var_os("PATH")?;
        std::env::split_paths(&path).flat_map(|d| names.iter().map(move |n| d.join(n))).find(|p| p.exists())
    }
}

/// Adds (or, when `offer` is false, removes) the registration that makes
/// each installed browser resolve the extension from the store it accepts
/// and prompt the user to enable it the next time it starts:
///
/// - Windows: `HKCU\Software\<Browser>\Extensions\<id>` with `update_url`
///   — the Edge store URL for Edge (Microsoft's own distribution doc),
///   the Web Store URL for Chrome/Brave. Chromium's loader reads HKCU
///   too, so no admin rights are needed.
/// - macOS: `External Extensions/<id>.json` under the browser's profile
///   root, same per-browser URLs.
/// - Linux: the per-user `~/.config/<browser>/External Extensions/<id>.json`
///   (Chromium's DIR_USER_EXTERNAL_EXTENSIONS scan dir), pointing at the
///   self-hosted gupdate manifest on GitHub releases. The system-wide
///   `/usr/share/<browser>/extensions/<id>.json` files are the .deb/.rpm
///   payload's to own (built into the package), not the running app's —
///   the app has no root. The filename IS the extension ID for the pref
///   loaders, so it is `<id>.json`, never a friendly name.
pub fn offer_extension(offer: bool) -> Result<()> {
    #[cfg(windows)]
    {
        use winreg::RegKey;
        use winreg::enums::HKEY_CURRENT_USER;
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        for b in BROWSERS.iter().filter(|b| b.external) {
            let id = extension_id(b.id);
            let path = format!(r"{}\Extensions\{id}", b.reg_root);
            if offer && browser_exe(b.id).is_some() {
                let (key, _) = hkcu.create_subkey(&path)?;
                key.set_value("update_url", &store_update_url(b.id))?;
            } else if !offer {
                let _ = hkcu.delete_subkey_all(&path);
            }
        }
    }
    #[cfg(target_os = "macos")]
    {
        for b in BROWSERS.iter().filter(|b| b.external) {
            let id = extension_id(b.id);
            let dir = home().join(b.config_dir).join("External Extensions");
            let file = dir.join(format!("{id}.json"));
            if offer && browser_exe(b.id).is_some() {
                std::fs::create_dir_all(&dir)?;
                std::fs::write(&file, json!({ "external_update_url": store_update_url(b.id) }).to_string())?;
            } else if !offer {
                let _ = std::fs::remove_file(&file);
            }
        }
    }
    #[cfg(all(unix, not(target_os = "macos")))]
    {
        // The Linux lane is self-hosted (spec §1.2): every JSON points at
        // the gupdate manifest; the browser fetches the CRX from GitHub
        // releases and installs silently on next start.
        let id = extension_id("linux");
        if offer {
            for b in BROWSERS {
                // Per-user only, and only for browsers that are actually
                // installed — ~/.config/<browser> is theirs.
                let dir = home().join(b.config_dir).join("External Extensions");
                if !home().join(b.config_dir).is_dir() {
                    continue;
                }
                std::fs::create_dir_all(&dir)?;
                std::fs::write(
                    dir.join(format!("{id}.json")),
                    json!({ "external_update_url": LINUX_UPDATE_MANIFEST_URL }).to_string() + "\n",
                )?;
            }
        } else {
            for b in BROWSERS {
                let _ = std::fs::remove_file(home().join(b.config_dir).join("External Extensions").join(format!("{id}.json")));
            }
        }
    }
    Ok(())
}

/// The system-wide external-extensions JSONs the .deb/.rpm packages ship
/// as payload (spec §3.3): one `<id>.json` per Chromium-family browser,
/// each pointing at the self-hosted gupdate manifest. The build script
/// copies these into the package data dirs; the verification script reads
/// them back off disk. Returns (json body, [(browser id, package dir)]).
#[cfg(all(unix, not(target_os = "macos")))]
pub fn linux_system_offer_files() -> (String, &'static [(&'static str, &'static str)]) {
    static DIRS: &[(&'static str, &str)] = &[
        ("google-chrome", "/usr/share/google-chrome/extensions"),
        ("microsoft-edge", "/usr/share/microsoft-edge/extensions"),
        ("brave", "/usr/share/brave-browser/extensions"),
        ("chromium", "/usr/share/chromium/extensions"),
        ("vivaldi", "/opt/vivaldi/extensions"),
    ];
    (json!({ "external_update_url": LINUX_UPDATE_MANIFEST_URL }).to_string(), DIRS)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BrowserStatus {
    id: &'static str,
    name: &'static str,
    installed: bool,
    /// The browser will prompt to enable the extension from the store it
    /// accepts (Edge Add-ons for Edge, Web Store for Chrome/Brave).
    auto_offer: bool,
    /// Last time the extension in this browser talked to the app.
    last_seen: Option<u64>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct IntegrationStatus {
    browsers: Vec<BrowserStatus>,
    /// Last time the extension talked to the app (ms since epoch).
    last_seen: Option<u64>,
    store_url: String,
    /// Whether the extension can be added from the Chrome Web Store yet.
    store_available: bool,
    /// Per-browser store availability (browser-connect spec §4 B1): the
    /// Edge listing has its own liveness, Firefox is live, Chrome is not.
    stores: Vec<(&'static str, bool)>,
}

pub fn status() -> IntegrationStatus {
    let seen = read_seen();
    let mut browsers: Vec<BrowserStatus> = BROWSERS
        .iter()
        .map(|b| BrowserStatus {
            id: b.id,
            name: b.name,
            installed: browser_exe(b.id).is_some(),
            auto_offer: b.external,
            last_seen: seen["browsers"][b.id].as_u64(),
        })
        .collect();
    browsers.push(BrowserStatus {
        id: "firefox",
        name: "Firefox",
        installed: browser_exe("firefox").is_some(),
        auto_offer: false,
        last_seen: seen["browsers"]["firefox"].as_u64(),
    });
    IntegrationStatus {
        store_available: false, // the Chrome Web Store listing does not exist
        stores: BROWSERS
            .iter()
            .map(|b| (b.id, store_available_for(b.id)))
            .chain(std::iter::once(("firefox", store_available_for("firefox"))))
            .collect(),
        // Only contacts traced to a browser count, so a test or a host run
        // by something else doesn't show the extension as connected.
        last_seen: browsers.iter().filter_map(|b| b.last_seen).max(),
        browsers,
        store_url: store_url(),
    }
}

/// Opens the extension's store page in a specific browser: Firefox Add-ons
/// for Firefox, Edge Add-ons for Edge, the Chrome Web Store for the rest.
pub fn open_store_in(app: &AppHandle, browser: &str) -> Result<()> {
    use tauri_plugin_opener::OpenerExt;
    let exe = browser_exe(browser).ok_or_else(|| anyhow::anyhow!("{browser} isn't installed"))?;
    #[cfg(target_os = "macos")]
    let with = exe.file_stem().map(|s| s.to_string_lossy().into_owned()).unwrap_or_default();
    #[cfg(not(target_os = "macos"))]
    let with = exe.to_string_lossy().into_owned();
    let url = store_url_for(browser);
    app.opener().open_url(url, Some(with))?;
    Ok(())
}

/// Starts a browser at its own extensions page, for "Load unpacked". Browsers
/// refuse to open internal pages from a link, but take them as a launch
/// argument.
pub fn open_extensions_page(browser: &str) -> Result<()> {
    let exe = browser_exe(browser).ok_or_else(|| anyhow::anyhow!("{browser} isn't installed"))?;
    let page = match browser {
        "edge" => "edge://extensions",
        "brave" => "brave://extensions",
        "vivaldi" => "vivaldi://extensions",
        "firefox" => "about:debugging#/runtime/this-firefox",
        _ => "chrome://extensions",
    };
    #[cfg(target_os = "macos")]
    std::process::Command::new("open").arg("-a").arg(&exe).arg("--args").arg(page).spawn()?;
    #[cfg(not(target_os = "macos"))]
    std::process::Command::new(&exe).arg(page).spawn()?;
    Ok(())
}

/// The unpacked extension shipped inside the installer, for "Load unpacked".
pub fn bundled_extension_dir(app: &AppHandle) -> Option<PathBuf> {
    let dir = app.path().resource_dir().ok()?.join("extension");
    if dir.join("manifest.json").exists() {
        return Some(dir);
    }
    // Dev builds: use the repo's copy.
    let dev = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../extension");
    dev.join("manifest.json").exists().then(|| dev.canonicalize().unwrap_or(dev))
}

#[cfg(test)]
mod tests {
    use super::*;

    // The two Linux-lane tests below mutate the HOME env var; cargo runs
    // tests on parallel threads and Edition 2024 only made the mutation
    // unsafe, not exclusive. Without a lock, one test's HOME lands inside
    // the other's window and the write goes to (or the read comes from)
    // the wrong scratch home — found live on CI run 52115039699, where
    // linux_offer_writes_per_user_jsons_for_installed_browsers read back
    // NotFound because the sibling test's remove_var("HOME") had already
    // landed mid-offer. Both tests take this lock for their whole body.
    static HOME_LOCK: std::sync::Mutex<()> = std::sync::Mutex::new(());

    #[test]
    fn finds_chromium_forks_by_shape() {
        let home = std::env::temp_dir().join(format!("swiftdl-forks-{}", std::process::id()));
        #[cfg(target_os = "macos")]
        let root = home.join("Library/Application Support");
        #[cfg(not(target_os = "macos"))]
        let root = home.join(".config");
        for d in ["net.imput.helium", "BraveSoftware/Brave-Browser", "not-a-browser"] {
            std::fs::create_dir_all(root.join(d)).unwrap();
        }
        std::fs::write(root.join("net.imput.helium/Local State"), "{}").unwrap();
        std::fs::write(root.join("BraveSoftware/Brave-Browser/Local State"), "{}").unwrap();
        let mut found = chromium_profile_dirs(&home);
        found.sort();
        std::fs::remove_dir_all(&home).ok();
        assert_eq!(found, vec![root.join("BraveSoftware/Brave-Browser"), root.join("net.imput.helium")]);
    }

    // ---------- browser-connect spec §4 B1: the per-browser store surface

    #[test]
    fn edge_gets_its_own_store_url_and_id() {
        assert_eq!(store_update_url("edge"), "https://edge.microsoft.com/extensionwebstorebase/v1/crx");
        assert_eq!(store_update_url("chrome"), STORE_UPDATE_URL);
        assert_eq!(store_update_url("brave"), STORE_UPDATE_URL);
        // Edge Add-ons assigns its own ID; the guide path keeps the key ID.
        assert_ne!(extension_id("edge"), extension_id("chrome"));
        assert_eq!(extension_id("chrome"), EXTENSION_IDS[0]);
        // Both origins can talk to the native host.
        assert!(EXTENSION_IDS.contains(&extension_id("edge")));
    }

    #[test]
    fn every_extension_id_is_a_valid_crx_id_shape() {
        // Chromium's crx_file::id_util: 32 chars of a-p. Guards the mocked
        // Edge ID against typos at swap-in time.
        for id in EXTENSION_IDS {
            assert_eq!(id.len(), 32, "{id} must be 32 chars");
            assert!(id.chars().all(|c| matches!(c, 'a'..='p')), "{id} must be a-p (Chromium ID alphabet)");
        }
    }

    #[test]
    fn linux_crx_id_is_pinned_and_talks_to_the_host() {
        // The dedicated Linux signing key's ID (spec §3.3): the release
        // chain's CRX carries it, so the payload JSON names (build.rs,
        // release.yml) and allowed_origins must agree on exactly this ID.
        assert_eq!(LINUX_CRX_ID, "chjgchbphmpalalhfffkbinfdmcaigpp");
        assert!(EXTENSION_IDS.contains(&LINUX_CRX_ID), "the Linux CRX install must reach the native host");
        assert_eq!(extension_id("linux"), LINUX_CRX_ID);
        // The lane's manifest URL rides the published release.
        assert!(LINUX_UPDATE_MANIFEST_URL.ends_with("/swiftdl-updates.xml"));
    }

    #[test]
    fn store_availability_is_per_browser() {
        // Firefox is live on AMO; the Chrome Web Store listing does not
        // exist; Edge goes live only when the flag flips with the real ID.
        assert!(store_available_for("firefox"));
        assert!(!store_available_for("chrome"));
        assert!(!store_available_for("brave"));
        assert_eq!(store_available_for("edge"), EDGE_STORE_PUBLISHED);
    }

    #[test]
    fn open_store_urls_match_the_store_per_browser() {
        assert_eq!(store_url_for("firefox"), FIREFOX_STORE_URL);
        assert_eq!(store_url_for("edge"), EDGE_STORE_URL);
        assert!(store_url_for("chrome").starts_with("https://chromewebstore.google.com/detail/"));
    }

    // ---------- the Linux lane (spec §3.3): what gets written, where

    #[cfg(all(unix, not(target_os = "macos")))]
    #[test]
    fn linux_offer_writes_per_user_jsons_for_installed_browsers() {
        let _home_guard = HOME_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        // Point $HOME at a scratch dir so the test writes nowhere real;
        // only "installed" browsers (their ~/.config dir exists) get one.
        let home = std::env::temp_dir().join(format!("swiftdl-linux-offer-{}", std::process::id()));
        std::fs::create_dir_all(home.join(".config/google-chrome")).unwrap();
        std::fs::create_dir_all(home.join(".config/chromium")).unwrap();
        // Edition 2024: env mutation is unsafe (threads); tests are single-threaded here.
        unsafe { std::env::set_var("HOME", &home) };
        offer_extension(true).unwrap();
        let id = extension_id("linux");
        for present in [".config/google-chrome", ".config/chromium"] {
            let f = home.join(present).join("External Extensions").join(format!("{id}.json"));
            let body: serde_json::Value =
                serde_json::from_str(&std::fs::read_to_string(&f).unwrap()).unwrap();
            assert_eq!(body["external_update_url"], json!(LINUX_UPDATE_MANIFEST_URL));
        }
        // A browser with no profile dir gets nothing.
        assert!(!home.join(".config/BraveSoftware/Brave-Browser/External Extensions").exists());
        // Taking the offer back removes every JSON.
        offer_extension(false).unwrap();
        assert!(!home.join(".config/google-chrome/External Extensions").join(format!("{id}.json")).exists());
        unsafe { std::env::remove_var("HOME") };
        std::fs::remove_dir_all(&home).ok();
    }

    #[cfg(all(unix, not(target_os = "macos")))]
    #[test]
    fn linux_system_dirs_match_the_verified_scan_paths() {
        // Chromium's kFilepathSinglePrefExtensions / Microsoft's doc /
        // the Vivaldi forum's working path.
        let (body, dirs) = linux_system_offer_files();
        let by_browser: std::collections::HashMap<_, _> = dirs.iter().cloned().collect();
        assert_eq!(by_browser["google-chrome"], "/usr/share/google-chrome/extensions");
        assert_eq!(by_browser["microsoft-edge"], "/usr/share/microsoft-edge/extensions");
        assert_eq!(by_browser["chromium"], "/usr/share/chromium/extensions");
        assert_eq!(by_browser["brave"], "/usr/share/brave-browser/extensions");
        assert_eq!(by_browser["vivaldi"], "/opt/vivaldi/extensions");
        // The payload JSON every package dir receives, parsed back.
        let v: serde_json::Value = serde_json::from_str(&body).unwrap();
        assert_eq!(v["external_update_url"], json!(LINUX_UPDATE_MANIFEST_URL));
        assert!(LINUX_UPDATE_MANIFEST_URL.starts_with("https://"), "the codebase URL must be HTTPS");
    }

    #[cfg(all(unix, not(target_os = "macos")))]
    #[test]
    fn linux_offer_jsons_are_named_by_the_extension_id() {
        let _home_guard = HOME_LOCK.lock().unwrap_or_else(|e| e.into_inner());
        // The pref loaders take the ID from the filename; swiftdl.json
        // would silently never install (spec §3.3 audit correction).
        let id = extension_id("linux");
        let home = std::env::temp_dir().join(format!("swiftdl-name-check-{}", std::process::id()));
        std::fs::create_dir_all(home.join(".config/chromium")).unwrap();
        unsafe { std::env::set_var("HOME", &home) };
        offer_extension(true).unwrap();
        assert!(home.join(".config/chromium/External Extensions").join(format!("{id}.json")).is_file());
        offer_extension(false).unwrap();
        unsafe { std::env::remove_var("HOME") };
        std::fs::remove_dir_all(&home).ok();
    }
}

#[cfg(test)]
mod fork_tests {
    use super::browser_from_exe;

    #[test]
    fn firefox_based_browsers_count_as_firefox() {
        for exe in [r"C:\Program Files\Zen Browser\zen.exe", "/Applications/Zen.app/Contents/MacOS/zen", "/usr/bin/librewolf", r"C:\Program Files\Waterfox\waterfox.exe", "/opt/floorp/floorp", "/usr/lib/zen-bin"] {
            assert_eq!(browser_from_exe(exe), Some("firefox"), "{exe}");
        }
        assert_eq!(browser_from_exe("/usr/bin/zenity"), None, "a dialog tool is not a browser");
        assert_eq!(browser_from_exe(r"C:\Program Files\Mozilla Firefox\firefox.exe"), Some("firefox"));
        assert_eq!(browser_from_exe(r"C:\Program Files\Google\Chrome\Application\chrome.exe"), Some("chrome"));
    }
}
