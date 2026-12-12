# SwiftDL+ — Test Results

Only commands actually executed, with real outcomes. Environment notes at
the bottom. Update at every session.

## Session 1.2 — Brand labels (2026-12-12)

Environment rebuilt from scratch in this sandbox (fresh clone at `8ed2cec`;
`npm ci`, rustup 1.100.1 stable, GTK/WebKit sysroot at `/tmp/sysroot` per
SETUP-RUST-ENV.md — 80 debs, `gtk OK`/`webkit OK`). /tmp is ephemeral, so
the sysroot was re-created this session as documented.

### Baseline re-run (pre-change, HEAD `8ed2cec`)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 6 output files, ✓ built in 741 ms |
| `npm run check` | **PASS** — a11y markup contract, filetype gate (18 fixture rows), dialog visibility contract |
| `node tools/test_extension.cjs` | **PASS** — connection, fallback, file-type gate and sync checks |

(`cargo test --workspace` baseline runs below were executed as part of the
same rebuild; the workspace compiled clean and the combined result matches
the post-change run exactly.)

### Post-change (SwiftDL+ labels: 11 files, 62 lines)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — ✓ built in 432 ms; `dist/index.html` + `dist/download.html` carry `<title>SwiftDL+</title>` |
| `npm run check` | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds" |
| `node tools/test_extension.cjs` | **PASS** — "Extension connection, fallback, file-type gate and sync checks passed" |
| `cargo test --workspace` | **PASS** — swiftdl-app 77 passed / 0 failed / **11 ignored** (Windows-only), swiftdl-engine 14 passed / 0 failed, swiftdl-cli 0 tests → **91 passed, 0 failed, 11 ignored — identical to baseline**. Rust files changed this session (main.rs, mcp.rs, media.rs, metalink.rs, extract.rs, native_host.rs, remote.html, rpc.rs); both the pre- and post-change workspace runs passed with the same counts. The 2 pre-existing warnings (unused workspace `repository` field, trailing semicolon) remain. `rpc.rs::serves_the_web_remote_page` updated to assert `<title>SwiftDL+ Remote</title>` — passes. |
| Label grep (source) | **PASS** — every remaining `SwiftDL` in app sources is a deliberate keep; see the table in TEST-RESULTS (below) and DECISIONS.md #11 |

### Source-contract grep (label surfaces)

Remaining `SwiftDL` (as opposed to `SwiftDL+`) in app code, with reason:

| Site | Reason kept |
|---|---|
| `app/ui/src/main.ts:346` `%LOCALAPPDATA%\SwiftDL\extension` | real directory path string (fallback display) |
| `app/ui/src/main.ts:1,771,1348,1526` | code comments |
| `app/ui/src/{api,util}.ts` (4 hits) | doc comments only |
| `app/ui/src/styles.css:1` | CSS header comment |
| `app/ui/src/mock.ts:166,170` | mock fake Windows install paths (mirror the real `C:\Program Files\SwiftDL` install dir; not a label) |
| `app/ui/index.html:275` | HTML comment |
| `app/ui/public/browsers/README.md` | attribution note (upstream browser logos) |
| `app/src-tauri/tauri.conf.json:3,16,37` | **productName/window title/bundle description stay `SwiftDL`** (internal identifier contract, DECISIONS.md #7) |
| `app/src-tauri/src/{settings,commands,rpc,phone,torrent,browser,update,native_host}.rs` (non-comment hits) | native-messaging manifest descriptions next to HOST_NAME, Windows registry progids (`SwiftDL.Torrent`, `Software\SwiftDL\Capabilities`), User-Agent `SwiftDL` (update.rs GitHub client), release-asset filenames in tests — all integration/identifier surfaces |
| `app/src-tauri/src/media.rs:747` | "Download it with the **SwiftDL extension**" — refers to the browser-extension store listing (name unchanged) |
| `extension/*` (popup, background, content, manifest) | published extension store listing + native-messaging contract (out of app-UI scope; `SwiftDL Integration` manifest name, `default_title` etc.) |
| `tools/test_extension.cjs`, `tools/test_download_dialog.cjs` | test harness copy/comments |
| `site/`, `.github/` | marketing site + release workflow describing the upstream product and its real release assets |

Rust user-facing strings converted this session: tray labels/tooltip
("Open/Quit SwiftDL+", tooltip "SwiftDL+"), startup log line, MCP
serverInfo title + instructions + tool descriptions + result strings, MCP
user-facing errors, media.rs Spotify/playlist/stream errors, metalink/extract
error contexts, native_host filetypes-sync errors, `remote.html`
title/header/brand/copy + matching rpc.rs test. manager.rs notification
titles carry no brand label ("Download complete", "Unpacked", …) — the OS
supplies the app display name from the bundle, which stays SwiftDL
(PRODUCT-UX-SPEC §1: "where OS configuration permits").

### QA screenshots (mock backend, 1120×700)

`docs/swiftdl-plus/qa/session-1-2/` — 12 files, all PIL-verified non-blank
(non-white ratios 0.11–1.00):

| File | Content |
|---|---|
| `main-{light,dark}.png` | Dashboard with sidebar brand + breadcrumbs + window title (`document.title` SwiftDL+) |
| `composer-{light,dark}.png` | New Download composer, breadcrumb brand |
| `settings-general-{light,dark}.png` | Settings → General (relabeled copy) |
| `settings-about-{light,dark}.png` | Settings → About (brand heading, version, debug-log copy) |
| `palette-{light,dark}.png` | Command palette |
| `download-window-{light,dark}.png` | Per-download window title bar (`SwiftDL+`) — new capture target this session |

Theme persistence used the app's own Settings → General → Theme → Save
path (DECISIONS.md #9). VLM review in VLM-RESULTS.md (all Major claims
refuted by objective evidence; 0 confirmed defects; 2 pre-existing items
deferred to 10.2).

## Session 1.1 — Design tokens (2026-12-12)

Environment rebuilt from scratch in this sandbox (fresh clone at `6947a81`;
`npm ci`, rustup 1.x stable, GTK/WebKit sysroot at `/tmp/sysroot` per
SETUP-RUST-ENV.md — all 80 debs extracted, `gtk OK`/`webkit OK`).

### Baseline re-run (pre-change, HEAD `6947a81`)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 10 modules, 6 output files, 479 ms |
| `npm run check` | **PASS** — a11y markup contract, filetype gate (18 fixture rows), dialog visibility contract |
| `node tools/test_extension.cjs` | **PASS** — connection, fallback, file-type gate and sync checks |

### Post-change (token alignment + search-ring fix)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — ✓ built in 446 ms |
| `npm run check` | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds" (dialog test §7 now asserts the kit palette — see DECISIONS.md #10) |
| `node tools/test_extension.cjs` | **PASS** — "Extension connection, fallback, file-type gate and sync checks passed" |
| `cargo test --workspace` | **PASS** — exit 0; swiftdl-app 77 passed / 0 failed / **11 ignored** (Windows-only), swiftdl-engine 14 passed / 0 failed, swiftdl-cli bin 0 tests → **91 passed, 0 failed, 11 ignored — identical to the Session 0.1 baseline**. No Rust file changed this session; the suite ran once against the CSS-only working tree (CSS is not part of the Rust build) and once at the end. |

### Source-contract grep (stray hex)

`grep -n "#[0-9a-fA-F]{3,6}" styles.css download.css`: every literal hex is
inside the `:root` / `:root[data-theme="dark"]` token blocks, except the
three documented exceptions (window-close hover `#e5484d`/`#fff`, switch
knob `#fff`, data-URI select chevron `%238a8e98`) and one false positive
(`#add` = the `#add-chips` ID selector). `download.css` contains **zero**
literal hex after `.btn.armed` was tokenized to `--on-accent`. Full mapping
in DECISIONS.md #10.

### QA screenshots (mock backend, 1120×700)

`docs/swiftdl-plus/qa/session-1-1/` — all PIL-verified non-blank, then
**pixel-verified against the kit values** (tolerance ±2/channel):

| Check | Dark | Light |
|---|---|---|
| canvas `--bg` | `#212121` exact | `#F2F1EB` exact |
| sidebar | `#262626` exact | `#ECEBE4` exact |
| content panel | `#2B2B2B` exact | `#FAF9F4` exact |
| modal/dialog `--elev` (composer/settings/palette/drop card) | `#303030` exact | `#FFFFFF` exact |
| settings nav rail `--group` | `#252525` exact | `#F0EFE8` exact |
| context menu surface | `#2f2f2f` (rgba(48,48,48,.92) composite) | `#fffefd` composite |
| modal scrim | `#131313` composite | `#afafab` composite |
| old `#242424` canvas | absent | — |

Files: `main-{light,dark}.png`, `composer-{light,dark}.png`,
`settings-general-{light,dark}.png`, `palette-{light,dark}.png`,
`context-menu-{light,dark}.png`, `drop-{light,dark}.png` (+ `vlm/*.json`
review transcripts). Workflow note: theme must be persisted via Settings →
Theme + Save (closing Settings reverts unsaved previews — first capture
attempt had this bug; re-captured correctly). VLM review in
VLM-RESULTS.md.

## Session 0.1 — Baseline (2026-12-11)

### Frontend (app/, Node 22 / npm)

| Command | Result |
|---|---|
| `npm ci` | OK (clean install from lockfile) |
| `npm run build` (`tsc --noEmit && vite build`) | **PASS** — 10 modules, 6 output files, 413 ms |
| `npm run check` (`tsc --noEmit` + `tools/test_filetypes.cjs` + `tools/test_download_dialog.cjs`) | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds (spec §3/§4)" |
| `node tools/test_extension.cjs` (repo root) | **PASS** — "Extension connection, fallback, file-type gate and sync checks passed" |

### Rust (workspace)

| Command | Result |
|---|---|
| `cargo test -p swiftdl-engine` | **PASS** — 14 passed, 0 failed |
| `cargo test -p swiftdl-cli` | **PASS** — 0 tests in bin |
| `cargo check -p swiftdl-app` | **PASS** — 2 pre-existing warnings (`unused function is_metalink`, unused workspace `repository` field) |
| `cargo test -p swiftdl-app` | **PASS** — 77 passed, 0 failed, **11 ignored** (Windows-only: registry/launch-agent tests, `#[cfg(windows)]`-gated) |
| `cargo test --workspace` | **PASS** — combined: 91 passed, 0 failed, 11 ignored |

**Pre-existing failures: NONE.** Baseline is fully green. The 2 compiler
warnings and 11 ignored tests are pre-existing and are not attributed to
SwiftDL+.

### Baseline screenshots (mock backend)

Workflow: `npm run dev` (Vite, port 5179, mock.ts active) + headless
Chromium (agent-browser/Playwright), viewport 1120×700 (app default window
size), `window.setTheme('light'|'dark')` to force themes. All files
verified non-blank via PIL pixel-histogram check.

| File (qa/baseline/) | Content |
|---|---|
| `main-light.png` / `main-dark.png` | Dashboard: 3 downloading, 1 queued, 1 paused, 1 failed, 4 completed items |
| `composer-light.png` / `composer-dark.png` | Main-window New Download dialog (mock probe) |
| `settings-general-light.png` / `settings-general-dark.png` | Settings → General tab |
| `palette-light.png` | Command palette (Ctrl+K) |
| `context-menu-dark.png` | Row context menu open |

### Environment limitations (honest reporting)

- **No display / no real Tauri runtime in this sandbox.** UI screenshots
  come from the Vite dev server + mock backend (the repo's documented UI
  workflow), not the packaged desktop app. Real native notifications, tray
  behavior, sounds-while-hidden etc. cannot be verified here; those checks
  are deferred to owner-run acceptance (and CI macOS/Linux jobs where
  applicable). Nothing in this session required them.
- **Rust toolchain had to be installed** (rustup 1.100.1). The Tauri app
  crate needs GTK/WebKit system libraries; sandbox has no sudo, so the
  needed `.deb`s were downloaded and extracted to a **local sysroot**
  `/tmp/sysroot` with `PKG_CONFIG_PATH`/`LD_LIBRARY_PATH`/`RUSTFLAGS=-L…`
  pointing at it. `/tmp` is ephemeral per session: future sessions must
  re-create it (commands preserved in
  `docs/swiftdl-plus/SETUP-RUST-ENV.md`).
- **Disk pressure:** the 10 GB sandbox fills up during full app-crate
  builds; `target/debug/build` cleanup between runs is required (also
  documented in SETUP-RUST-ENV.md).
- The 11 ignored app tests are Windows-only and remain ignored on Linux;
  they pass in CI's matrix only implicitly (CI has no Windows job; they
  are `#[cfg(windows)]` so they only compile there).

## Verification commands for future sessions

```bash
# Frontend
cd app && npm run build && npm run check
cd .. && node tools/test_extension.cjs
# Rust (after SETUP-RUST-ENV.md)
. "$HOME/.cargo/env"
export PKG_CONFIG_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig:/usr/lib/x86_64-linux-gnu/pkgconfig
export LD_LIBRARY_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu
export CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_RUSTFLAGS="-L /tmp/sysroot/usr/lib/x86_64-linux-gnu"
export CARGO_INCREMENTAL=0
cargo test --workspace
# Screenshots (mock backend)
cd app && npm run dev &   # port 5179
agent-browser set viewport 1120 700 && agent-browser open http://127.0.0.1:5179/
```
