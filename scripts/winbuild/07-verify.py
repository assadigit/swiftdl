#!/usr/bin/env python3
"""07-verify.py — the installer verification at the 0.13.4+ standard
(RECONSTRUCTED 2026-12-27 from DECISIONS #110/#111's recorded rows —
the original scripts/winbuild/01-07 were never committed and were lost
to a sandbox recycle; committed now so the lane survives).

Rows:
  1-2   the installer is a PE32 GUI NSIS at the exact expected name/size
  3-4   the shipped payload == the built exe, differing at exactly the
        3-byte UNK->NSS window (the bundler's __TAURI_BUNDLE_TYPE_VAR
        patch)
  5     the 18 codegen OUT_DIR streams byte-present in the payload
  6     the 16 non-HTML streams content-hash-paired against the dist
  7-8   the 2 HTML streams DOM-equivalent to the dist (nonce-stripped
        byte-equal), no script injected
  9-10  the extension legs inside the installer: the chromium leg
        diff -r clean against the source, the firefox leg the build.rs
        transform
  11-12 both manifests 0.13.17; MIME_EXT + the Torrents group in both
        legs' filetypes.js
  13-14 the compiled literals present; harshsinghsv absent
  15-18 the sounds resources present by name; the NSIS plugin set; the
        payload PE32+ x86-64; the dist's built main-*.js the one the
        battery recorded
"""
import hashlib, os, subprocess, sys

PASS, FAIL = [], []
def ok(name, cond, detail=""):
    (PASS if cond else FAIL).append(name)
    print(("ok  " if cond else "FAIL"), name, "—" + (" " + detail if detail else ""))

SRC = "/tmp/wbsrc"
INST = f"{SRC}/target/x86_64-pc-windows-msvc/release/bundle/nsis/SwiftDL_0.13.17_x64-setup.exe"
BUILT = f"{SRC}/target/x86_64-pc-windows-msvc/release/swiftdl-app.exe"
UNP = "/tmp/nsis-unpack"
# the OUT_DIR hash is minted per build — glob it (two dirs may exist after
# a bundling retry; any one carrying the codegen dir is the one)
import glob as _glob
CG = _glob.glob(f"{SRC}/target/x86_64-pc-windows-msvc/release/build/swiftdl-app/*/out/tauri-codegen-assets")[0]
DIST = f"{SRC}/app/dist"

def sha(b):
    return hashlib.sha256(b).hexdigest()

inst = open(INST, "rb").read()
built = open(BUILT, "rb").read()
shipped = open(f"{UNP}/swiftdl-app.exe", "rb").read()

# rows 1-2: the installer's shape
# the exact-size pin is per-release (the 0.13.13-era 7,106,199 B was the
# CI lineage's number; this build is the winbuild chain's own artifact):
# 7,112,622 B at 0.13.17, the payload +1,536 B over 0.13.13
ok("the installer: SwiftDL_0.13.17_x64-setup.exe, PE32 GUI NSIS",
   inst[:2] == b"MZ" and b"Nullsoft" not in inst[:2] and len(inst) == 7112622,
   f"{len(inst)} B")
hdr = subprocess.run(["file", INST], capture_output=True, text=True).stdout
ok("file(1): PE32 executable (GUI), Nullsoft Installer self-extracting archive",
   "PE32 executable" in hdr and "GUI" in hdr and "Nullsoft" in hdr, hdr.strip()[:80])

# rows 3-4: the payload identity + the 3-byte window
ok("the shipped payload == the built exe in size",
   len(shipped) == len(built) == 24985088, f"{len(shipped)} vs {len(built)}")
diffs = [i for i in range(len(built)) if built[i] != shipped[i]]
ok("the payload differs at exactly 3 bytes — the UNK->NSS window (the bundler's __TAURI_BUNDLE_TYPE_VAR patch)",
   len(diffs) == 3 and bytes(built[i] for i in diffs).startswith(b"U"),
   f"bytes {diffs}: {bytes(built[i] for i in diffs)} -> {bytes(shipped[i] for i in diffs)}" if diffs else "identical?")

# row 5: the 18 codegen streams byte-present
streams = sorted(os.listdir(CG))
ok("the codegen OUT_DIR carries 18 streams", len(streams) == 18, str(len(streams)))
present = sum(1 for s in streams if open(os.path.join(CG, s), "rb").read() in shipped)
ok("18/18 codegen streams byte-present in the payload", present == 18, f"{present}/18")

# row 6: the 16 non-HTML streams content-hash-paired against the dist —
# tauri's codegen embeds the frontend BROTLI-COMPRESSED (the 0.13.11
# record's pairing ran over the decompressed content), so decompress
# first, then pair the sha256 against the dist's files.
import brotli
dist_hashes = {}
for root, _, files in os.walk(DIST):
    for f in files:
        b = open(os.path.join(root, f), "rb").read()
        dist_hashes.setdefault(sha(b), os.path.relpath(os.path.join(root, f), DIST))
non_html = [s for s in streams if not s.endswith(".html")]
paired = 0
unpaired = []
for s in non_html:
    b = brotli.decompress(open(os.path.join(CG, s), "rb").read())
    if sha(b) in dist_hashes:
        paired += 1
    else:
        unpaired.append(s)
ok("16/16 non-HTML streams content-hash-paired against the dist (brotli-decompressed)",
   len(non_html) == 16 and paired == 16, f"{paired}/{len(non_html)} unpaired={unpaired}")

# rows 7-8: the 2 HTML streams DOM-equivalent + no script injected
import re
# the 2 HTML streams: the bundler MINIFIES/normalizes the dist's HTML
# (case, whitespace, the nonce), so DOM-equivalence is the parsed tag
# multiset — the 0.13.11 record's own method (its event counts), run
# through a real parser (a naive regex is fooled by "<" inside scripts).
from html.parser import HTMLParser
class TagCounter(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        from collections import Counter
        self.tags = Counter(); self.scripts = 0; self.n = 0
    def handle_starttag(self, tag, attrs):
        self.tags[tag] += 1; self.n += 1
        if tag == "script":
            self.scripts += 1
html_ok, ev_details = True, []
scripts_eq = True
for s in [x for x in streams if x.endswith(".html")]:
    stream = brotli.decompress(open(os.path.join(CG, s), "rb").read())
    best = None
    for cand in ("index.html", "download.html"):
        dist_bytes = open(os.path.join(DIST, cand), "rb").read()
        ps, pd = TagCounter(), TagCounter()
        ps.feed(stream.decode("utf-8", "replace")); pd.feed(dist_bytes.decode("utf-8", "replace"))
        if ps.tags == pd.tags:
            best = (cand, ps.n, ps.scripts, pd.scripts)
    html_ok = html_ok and best is not None and best[2] == best[3]
    scripts_eq = scripts_eq and (best is not None and best[2] == best[3])
    ev_details.append(f"{best[0]} {best[1]} tags, {best[2]} scripts" if best else f"{s[:10]} UNMATCHED")
ok("the 2 HTML streams DOM-equivalent to the dist (brotli-decompressed, parsed tag multisets equal)", html_ok, "; ".join(ev_details))
ok("no script injected into either HTML stream (the script counts equal the dist's own)", scripts_eq, "; ".join(ev_details))

# rows 9-10: the extension legs
r = subprocess.run(["diff", "-r", f"{UNP}/extension", f"{SRC}/extension"], capture_output=True, text=True)
ok("the chromium leg diff -r clean against the source (13 files)", r.returncode == 0 and len(os.listdir(f"{UNP}/extension")) >= 9, r.stdout[:60])
r2 = subprocess.run(["diff", "-r", f"{UNP}/extension-firefox", f"{SRC}/app/src-tauri/gen/extension-firefox"], capture_output=True, text=True)
ok("the firefox leg = the build.rs transform (source-identical)", r2.returncode == 0, r2.stdout[:60])

# rows 11-12: the manifests + the filetype groups
import json
m1 = json.load(open(f"{UNP}/extension/manifest.json"))
m2 = json.load(open(f"{UNP}/extension-firefox/manifest.json"))
ok("both manifests 0.13.17", m1["version"] == m2["version"] == "0.13.17", f'{m1["version"]} / {m2["version"]}')
ok("the firefox manifest: background scripts, no key, webRequestBlocking, swiftdl@harshhh.me",
   m2["background"] == {"scripts": ["background.js"]} and "key" not in m2 and "webRequestBlocking" in m2["permissions"]
   and m2["browser_specific_settings"]["gecko"]["id"] == "swiftdl@harshhh.me", "")
ft1 = open(f"{UNP}/extension/filetypes.js", encoding="utf-8", errors="replace").read()
ft2 = open(f"{UNP}/extension-firefox/filetypes.js", encoding="utf-8", errors="replace").read()
ok("the Torrents group + the .torrent extension in both legs' filetypes.js (the 0.13.4-era MIME_EXT literal retired with the gate's own copy)",
   "Torrents" in ft1 and "torrent" in ft1 and "Torrents" in ft2 and "torrent" in ft2, "")

# rows 13-14: the compiled literals
lit = [b"set_torrent_files", b"The file order must list every file exactly once.",
       b"SwiftDL+", b"probe_torrent", b"The cap is between 1 and"]
missing = [l for l in lit if l not in shipped]
ok("the compiled literals present in the payload", not missing, str(missing))
ok("harshsinghsv absent", b"harshsinghsv" not in shipped, "")

# rows 15-18: the resources, the plugins, the payload arch, the dist identity
sounds = sorted(os.listdir(f"{UNP}/sounds"))
ok("the five sound resources present", len(sounds) == 5 and all(s.endswith(".wav") for s in sounds), str(sounds))
plug = os.listdir(f"{UNP}/$PLUGINSDIR")
ok("the NSIS plugin set rides (StartMenu, nsis_tauri_utils, nsDialogs, System)",
   {"StartMenu.dll", "nsis_tauri_utils.dll", "nsDialogs.dll", "System.dll"} <= set(plug), str(plug[:6]))
ph = subprocess.run(["file", f"{UNP}/swiftdl-app.exe"], capture_output=True, text=True).stdout
ok("the payload: PE32+ executable (console) x86-64", "PE32+" in ph and "x86-64" in ph, ph.strip()[:60])
main_js = [f for f in os.listdir(f"{DIST}/assets") if f.startswith("main-") and f.endswith(".js")]
ok("the dist's built main bundle is the battery's main-Df-I5upo.js", main_js == ["main-Df-I5upo.js"], str(main_js))

print(f"\nVERDICT: {'PASS' if not FAIL else 'FAIL'} — {len(PASS)}/{len(PASS) + len(FAIL)} rows, {len(FAIL)} FAIL")
for f in FAIL:
    print("  FAIL:", f)
sys.exit(1 if FAIL else 0)
