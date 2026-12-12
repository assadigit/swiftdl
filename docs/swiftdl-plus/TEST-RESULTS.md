# SwiftDL+ — Test Results

Only commands actually executed, with real outcomes. Environment notes at
the bottom. Update at every session.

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
