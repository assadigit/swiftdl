# SwiftDL+ — Decisions and Architecture Map

Reversible engineering decisions and the session-0.1 audit map. Kit docs
govern: `MASTER-IMPLEMENTATION-PLAN.md`, `PRODUCT-UX-SPEC.md`,
`NOTIFICATIONS-SPEC.md`, `ASSET-HANDOFF-AND-GATES.md` (inside the kit ZIP
at the repo root).

## Decisions

1. **Work on `main`, not a feature branch.** The repo has no
   branch/PR convention (owner commits directly to `main`; no PR template
   beyond a generic one). The kit prefers "the project's existing branch/PR
   convention" first, feature branch otherwise — this repo's convention is
   direct-to-main, so Session 0.1+ checkpoints commit to `main` and push.
   Reversible: history is linear and every session is a clean checkpoint.
2. **Kit location.** The kit ZIP stays in the repo root (owner-uploaded);
   a reference extraction lives outside the repo at the agent workspace
   (not committed) to avoid duplicating ~3.8 MB into git. The canonical
   requirements text that future sessions need is preserved by quoting
   key values into these docs.
3. **Palette reconciliation.** Current CSS is *close to* but not exactly
   the SwiftDL+ kit values. Kit dark: bg #212121 / sidebar #262626 /
   content #2B2B2B / elevated #303030 / input #252525 / border #414141 /
   text #ECECEC / secondary #A5A5A5 / muted #777777. Current dark: bg
   #242424 / sidebar #282828 / panel #303030 / elev #383838 / group #2B2B2B
   / border #414141 / text #EEEEEA / text-2 #C6C6C0 / muted #B8B8B2.
   Current light: bg #F2F1EB / sidebar #ECEBE4 / panel #FAF9F4 / elev
   #FFFFFF / group #F0EFE8 / border #DDDCD3 / text #2E342F / muted #737B72
   — matches the kit light values exactly. Session 1.1 will shift the dark
   tokens to the kit values (one luminance step darker, slightly dimmer
   text) and keep the light theme as-is; both remain neutral graphite /
   warm stone with no hue cast (the explicit kit rule). The existing UI
   refresh spec (#242424→#383838) is superseded by the kit per the
   source-of-truth hierarchy (kit > prior spec).
4. **Semantic colors.** Kit starting points: downloading green #36A765,
   paused #E9A13A, failed #D94B4B, primary action #287C4D. Current: green
   #26834F/#3fa877, amber #b9780c/#d9a03e, red #cf4540/#e0605a. Session 1.1
   aligns state colors to kit values while preserving the existing
   token names so component code changes minimally.
5. **"Wide progress bar" scope (Phase 3).** Current rows put a narrow
   mini-bar in the right metadata column. The redesign moves to a wide
   two-line row (name/metrics above, full-width progress bar below), which
   is a row-layout change (Phase 2.2) interacting with the progress
   component (3.1); sequence stays per master plan.
6. **Two "New Download" surfaces.** The dialog-visibility contract applies
   to both the main-window composer and the per-download confirm window;
   `tools/test_download_dialog.cjs` covers only download.ts. Session 4.1
   will extend coverage to the main-window composer (chips layout has
   size/category/folder visible, mirrors/SHA-256 exist as AddRequest
   fields but no inputs in the composer — inputs for mirrors/checksum may
   need adding there to reach parity; verify against real behavior first).
7. **App name surfaces (Phase 1.2).** User-facing "SwiftDL+" label sites
   identified: `app/ui/index.html` (title, sidebar brand, breadcrumbs ×3,
   drop text, settings copy ~10 strings), `app/ui/download.ts` window
   titles, `main.ts` copy (~12 strings), Rust tray tooltip/menu labels
   (`main.rs` lines 50–54), notification titles in `manager.rs`, tauri.conf
   `productName` stays **SwiftDL** (bundle/identifier `com.swiftdl.app`,
   updater, NSIS, extension/native-messaging IDs untouched). The
   `%LOCALAPPDATA%\SwiftDL\extension` display string is a *path* — keep
   as-is (it is the real directory).
8. **Sound architecture (Phase 9).** No sound deps exist today. Plan: Rust
   side playback (rodio or similar, decided in Session 9.1 after checking
   crate fit for Windows/macOS/Linux), driven by the same transition
   detection used for notifications; settings gain an independent
   `notify_sounds` bool persisted next to `notify_on_complete`. Mock/test
   adapter until Bundle B lands; nothing shipped silent.
9. **VLM tooling.** `z-ai vision` CLI works for screenshot review
   (glm-4.6v-plus etc.); local Chromium via agent-browser for captures.
   Screenshot workflow: mock backend (`npm run dev`), `window.setTheme()`
   to force themes, screenshot, PIL non-blank check, VLM review against the
   kit references.

## Architecture map (Session 0.1 audit)

**Stack:** Tauri 2.12.5 (tray-icon feature) + TypeScript/Vite UI (no
framework — hand-rolled render functions with innerHTML diffing), Rust
download engine `crates/engine`, desktop layer `app/src-tauri` (bin
`swiftdl-app`), browser extension `extension/` (MV3 + generated Firefox
build). Workspace: engine, cli, app.

**UI entry points (app/ui):**

- `index.html` + `main.ts` — the main window (dashboard, sidebar,
  inspector/details panel, settings dialog, command palette, composer
  "New download" dialog, playlist/grab/phone/AI dialogs).
- `download.html` + `download.ts` — per-download windows: confirm (new
  download from browser), live progress, media (video quality), torrent
  file pickers.
- `styles.css` + `download.css` — all styling; CSS custom properties under
  `:root` and `:root[data-theme="dark"]` (~50 tokens), one `.fam` icon
  family accent var `--icon-acc`.
- `theme.ts` — theme preference: "system"|"light"|"dark", localStorage
  `theme` + matchMedia, `window.setTheme`, inlined into HTML head at build
  (vite.config.ts `inlineTheme`) so no flash; app confirms from settings.
- `api.ts` — typed command bridge (`Commands` map, events `downloads`,
  `settings`, `incoming`, `filetypes`), `mock.ts` installs a full simulated
  backend when `__TAURI__` absent (simulated segmentation, 9 sample items).
- `util.ts` — inline SVG icon set (`P` map, 60+ icons incl. catVideo/
  catMusic/catPrograms/catArchive/catDoc/catPicture/catOther + 16px
  variants), CATS (7 categories w/ colors), category/filetype-gate logic,
  `segBar` progress renderer, formatting helpers.

**Download lifecycle (the model SwiftDL+ must preserve):**

- Status enum: `queued | downloading | paused | completed | error`
  (api.ts `Status`); rows grouped in fixed order with per-group sorting
  (main.ts `GROUPS`/`grouped()`).
- State flow: `get_state` (boot) → items[]; `listen("downloads")` pushes
  full item arrays every update (~progress ticks); events emit on
  settings change and pending incoming downloads.
- Commands: add/probe/pause/resume/restart/remove/open/queue/metalink/
  playlist/grab/phone/ai/update…
- Engine persistence: range-state saved every second (`crates/engine`
  state.rs — "resume after crash"); manager.rs orchestrates queue
  (maxConcurrent, queues map), notifications on completion, archive
  extraction, tray integration (`close_to_tray`), auto-update checks.

**Settings persistence:** `app/src-tauri/src/settings.rs` — struct with
serde, saved through `set_settings` command; UI reads via `get_state`;
theme + uiScale applied through `window.setTheme` / `set_zoom`.

**Notifications today:** `tauri-plugin-notification` 2.8.0 registered in
main.rs; manager.rs fires on: download complete (gated by
`notify_on_complete`), unpack success/failure, link replacement notice,
all-downloads-finished. No sounds, no other events.

**Tray:** `build_tray` (main.rs) — tooltip "SwiftDL", menu Open/Quit,
left-click shows main window; close-to-tray behavior via settings.

**Test infrastructure:**

- `app/package.json`: `build` = `tsc --noEmit && vite build`; `check` =
  tsc + `tools/test_filetypes.cjs` + `tools/test_download_dialog.cjs`
  (source-contract tests, Node asserts).
- `tools/test_extension.cjs` — extension logic harness w/ importScripts
  stub, fixture-driven file-type gate tests.
- Rust: engine has 14 unit tests (segmentation/mirrors/resume-state);
  app has 77 unit tests (+11 ignored Windows-only) in manager/media/rpc/
  torrent/etc.
- CI runs: UI build, 3 Node tests, cargo test --workspace, cargo build -p
  swiftdl-app (Linux) + cargo check (macOS).
- Screenshot/QA: prior project used `docs/ui-refresh/qa/*.png` — no
  automated screenshot harness; this project uses agent-browser + mock
  backend (DECISIONS #9).

**Icon pipeline:** `app/icon.svg` (source vector, 64×64 viewBox, four
rounded strokes + chevron) → `app/src-tauri/icons/` exports (32/64/128/
128@2 PNG, icon.ico, icon.icns, Windows Store squares) → referenced in
`tauri.conf.json` bundle.icon + NSIS installerIcon; tray icon from
default; `app/ui/public/logo.svg` used in UI headers/breadcrumbs (16/20/
14 px). No CI icon-generation step; exports are checked in.

**Browser extension:** MV3 in `extension/` (Firefox build generated in
app build.rs with ID `swiftdl@harshhh.me`); native messaging host in
`app/src-tauri/src/native_host.rs`; registry keys in `browser.rs`/
`windows.rs`. All identifiers must remain untouched.
