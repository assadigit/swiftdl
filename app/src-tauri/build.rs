// Builds the Firefox add-on next to the Chromium extension, then runs Tauri's
// build. Both use the same code (extension/); only the manifest differs:
// Firefox runs a background script rather than a service worker, identifies
// add-ons by ID, and ignores Chrome's "key".

use std::fs;
use std::path::Path;

const FIREFOX_ID: &str = "swiftdl@harshhh.me"; // also in src/browser.rs
// The Linux self-hosted lane's ID, also LINUX_CRX_ID in src/browser.rs —
// duplicated because build scripts don't see the crate's consts.
// Chromium derives a CRX install's ID from the SIGNING key, not the
// manifest key, so this is the dedicated signing key's ID (the original
// manifest private key is not in this fork). Its private half lives in
// the SWIFTDL_CRX_KEY_B64 repo secret; release.yml asserts every packed
// CRX derives exactly this ID. Also mirrored in release.yml (LINUX_CRX_ID).
const LINUX_ID: &str = "chjgchbphmpalalhfffkbinfdmcaigpp";
const LINUX_UPDATE_MANIFEST_URL: &str =
    "https://github.com/assadigit/swiftdl/releases/latest/download/swiftdl-updates.xml";

fn main() {
    let src = Path::new("../../extension");
    let out = Path::new("gen/extension-firefox");
    println!("cargo:rerun-if-changed=../../extension");
    let _ = fs::remove_dir_all(out);
    copy_dir(src, out).expect("couldn't copy the extension for Firefox");

    let mut manifest: serde_json::Value =
        serde_json::from_slice(&fs::read(src.join("manifest.json")).unwrap()).expect("extension/manifest.json isn't valid JSON");
    let m = manifest.as_object_mut().unwrap();
    m.remove("key");
    m.insert("background".into(), serde_json::json!({ "scripts": ["background.js"] }));
    // Firefox shows its save box before a download exists, so the add-on
    // stops a file's response as it arrives instead (Chrome has no blocking
    // webRequest in Manifest V3, and doesn't need it).
    if let Some(p) = m.get_mut("permissions").and_then(|p| p.as_array_mut()) {
        p.push("webRequestBlocking".into());
    }
    m.insert(
        "browser_specific_settings".into(),
        // Mozilla requires new add-ons to declare the data they collect. The
        // add-on only hands downloads (and their cookies) to SwiftDL on the
        // same computer; nothing is sent anywhere else. Needs Firefox 140+.
        serde_json::json!({ "gecko": {
            "id": FIREFOX_ID,
            "strict_min_version": "140.0",
            "data_collection_permissions": { "required": ["none"] },
        } }),
    );
    fs::write(out.join("manifest.json"), serde_json::to_vec_pretty(&manifest).unwrap()).unwrap();

    // The Linux system-wide external-extensions payload (browser-connect
    // spec §3.3): one <id>.json per Chromium-family browser, each pointing
    // at the self-hosted gupdate manifest on GitHub releases. tauri.conf.json
    // maps these into the .deb at /usr/share/<browser>/extensions/. The
    // filename IS the extension ID — Chromium's pref loaders read it from
    // the name, not the contents.
    let linux_dirs = [
        "/usr/share/google-chrome/extensions",
        "/usr/share/microsoft-edge/extensions",
        "/usr/share/brave-browser/extensions",
        "/usr/share/chromium/extensions",
        "/opt/vivaldi/extensions",
    ];
    let body = format!("{{\"external_update_url\": \"{LINUX_UPDATE_MANIFEST_URL}\"}}\n");
    for dir in linux_dirs {
        let d = Path::new("gen/linux-extensions").join(dir.strip_prefix('/').unwrap());
        fs::create_dir_all(&d).expect("couldn't create the linux-extensions payload dir");
        fs::write(d.join(format!("{LINUX_ID}.json")), &body).expect("couldn't write the linux-extensions payload");
    }

    tauri_build::build()
}

fn copy_dir(from: &Path, to: &Path) -> std::io::Result<()> {
    fs::create_dir_all(to)?;
    for entry in fs::read_dir(from)? {
        let entry = entry?;
        let target = to.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            copy_dir(&entry.path(), &target)?;
        } else {
            fs::copy(entry.path(), target)?;
        }
    }
    Ok(())
}
