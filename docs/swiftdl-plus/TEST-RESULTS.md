# SwiftDL+ — Test Results

Only commands actually executed, with real outcomes. Environment notes at
the bottom. Update at every session.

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
