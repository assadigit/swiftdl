# SwiftDL+ Toolbar Refinement — Session 01 Audit

**Project:** SwiftDL+ Toolbar Refinement Implementation Pack v2.1.0
**Session:** 01 — Repository audit, architecture map and baseline
**Date:** 2026-12-28
**Branch:** `main` (origin/main, up to date at start; repository convention is direct-to-main — see `docs/swiftdl-plus/PROGRESS.md` decision #1)
**HEAD at audit time:** `855d11a` ("Add files via upload")
**Pack extracted to:** `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/` (234 files; ZIP preserved at repository root)
**Scope rule:** audit only — no toolbar implementation in this session.

All `file:line` references are as of HEAD `855d11a`.

---

## 1. Repository baseline

- **Git:** clean working tree on `main`, tracking `origin/main` (`https://github.com/assadigit/swiftdl.git`). Remote branches: `docs-reverify-2026-12-16`, `docs/filetype-gate`, `feature/filetype-gate-s1` (all stale doc/feature branches; toolbar work follows the owner's direct-to-main convention).
- **Tags:** 57 annotated release tags, latest `v0.13.17`.
- **Recent history:** the SwiftDL+ multi-session program (queue control, network graph, progress bars, notifications, browser-connect) concluded at `855d11a`; CHANGELOG sections up to `0.13.17` (2026-12-27).
- **Repo agent instructions:** no `AGENTS.md`/`CLAUDE.md`. Authoritative repo conventions: `CONTRIBUTING.md` (Conventional Commits; update `CHANGELOG.md` under **Unreleased**; UI changes check light+dark and include screenshots), `docs/swiftdl-plus/PROGRESS.md` + `SETUP-RUST-ENV.md` (sandbox Rust recipe), `docs/swiftdl-plus/DECISIONS.md` (owner's locked decisions, notably #39 tint retirement, #1 direct-to-main).
- **Pre-existing user work:** none uncommitted (tree clean). Nothing was overwritten; no old snapshot used.

## 2. Version / documentation drift — resolved

| Surface | Value | Location |
|---|---|---|
| Workspace manifest | `0.13.17` | `Cargo.toml:6` |
| Tauri app manifest | `0.13.17` (`version.workspace`) | `app/src-tauri/Cargo.toml:4` |
| Tauri config | `0.13.17` | `app/src-tauri/tauri.conf.json` |
| Extension manifest | `0.13.17` | `extension/manifest.json:4` |
| Tags | `v0.13.17` latest | git tags |
| CHANGELOG | `[Unreleased]` empty; top released section `[0.13.17] - 2026-12-27` | `CHANGELOG.md` |

**Verdict: no version drift.** The drift the pack anticipated (README prose referencing v0.13.2-era features, changelog visible to 0.11.0) is a documentation-lag artifact only: `README.md` feature bullets are annotated up to v0.13.2 and do not narrate 0.13.3–0.13.17 changes, while all manifests/tags/changelog agree at 0.13.17. **No version bump is performed or assumed anywhere in this pack** (per pack rule; releases follow the maintainer convention in CONTRIBUTING.md "Releasing"). Actual app version source of truth: the workspace `Cargo.toml` (0.13.17), echoed by `get_state` (`CARGO_PKG_VERSION`, commands.rs:13-20).

## 3. Architecture map

| Layer | Location | Notes |
|---|---|---|
| UI (vanilla TS + CSS, Vite) | `app/ui/src/` (`main.ts` 4343 lines, `styles.css` 1749) | No framework; Tauri v2 globals; mock backend `mock.ts` auto-installs when `window.__TAURI__` absent |
| UI entry | `app/ui/index.html` (main window), `app/ui/download.html` (per-download window) | Built into `app/dist`, embedded by Tauri |
| Desktop backend | `app/src-tauri/src/` (`manager.rs` 4449 = queue controller) | 60 Tauri commands (main.rs:180-246), 7 event names |
| Download engine | `crates/engine` (probe/segment/state/limiter/download) | Not a redesign target |
| Extension | `extension/` (MV3 + Firefox) | Out of scope |

## 4. Audited systems

### 4.1 Current toolbar / header (the refinement surface)

Structure (`app/ui/index.html:53-111`, custom titlebar because `tauri.conf.json` sets `decorations:false`):

- `.h-title` row: view icon + `#h-name` ("All downloads") + `#h-count` (renderHeader main.ts:706-716).
- `.h-queue` row (index.html:66-91) — today's toolbar: `#btn-q-add` (New download, primary pill), `#btn-q-start` / `#btn-q-pause` / `#btn-q-resume` (ghost pills, icon-left-of-label), `.h-qsep`, aggregate status chip `#q-status` (`#q-dot`/`#q-zzz`/`#q-clock`/`#q-text`), far right `#btn-q-clear` (Clear list, ghost pill).
- `.h-actions`: search field `#h-search` + window controls `#win-ctrls` (min/max/close; hidden in plain browser, main.ts:2653).
- CSS: `styles.css:268-403` — `.header` min-height 48px, `.h-queue` second row 42px (single row ≥1650px, icon-only ≤960px), `.q-btn` outlined "ghost" style, `.q-status` chip with breathing dot.

**Gap vs target:** only 4 of the 8 approved actions exist (New download, Start/Pause/Resume queue) as small wide pills with icon-left-of-label; Scheduler, Speed Limiter, After Downloads, Open Folder have no toolbar presence; Clear List is a pill at row end rather than a separated quiet control; no square icon-above-label geometry anywhere.

**Reusable:** button row container `.h-queue`, `runQueue()` dispatch (main.ts:782-794, 2615-2617), `openComposer()` (main.ts:2610), `askClearCompleted()` (main.ts:1606-1635), disabled-state logic (`renderQueue` main.ts:738-780; `canStart/canPause/canResume` util.ts:657-659), tooltip/title layer and `#tip` (main.ts:2503-2545), live regions `#q-live`/`#row-live`.

### 4.2 Queue controller (authoritative — must not be duplicated)

Backend commands (api.ts:259-261 → commands.rs:129-164 → manager.rs):

| Action | Manager fn | Semantics |
|---|---|---|
| `start_queue` | `manager.start_queue()` manager.rs:769-779 | Releases only the Download-later basket (`release_later` M:772), then `schedule()`; never bypasses the manual hold or schedule gates |
| `pause_queue` | `pause_queue()` M:732-741 | Sets `settings.manual_hold`, marks running work `PauseOrigin::GlobalHold` |
| `resume_queue` | `resume_queue()` M:751-762 | Clears hold; releases **only** origin-GlobalHold (M:755) + later basket (M:756) |
| per-item pause/resume | `pause()` M:645-675 / `resume()` M:677-689 | User-origin pauses are sticky (invariant 5): `release_globally_held()` M:2615-2621 and `release_later()` M:2630-2639 never touch `PauseOrigin::User` |

- `PauseOrigin` enum M:35-71: `User` (default), `Later` (Download-later basket, born paused M:598-603), `GlobalHold`, `Shutdown`, `Queue`. Landing rule `pause_lands()` M:2725-2745 (stranding-race guard) applied in `finish()` M:1680-1693.
- Schedule gates: `starts_held()` M:2525-2530 (start_at future, daily window closed, manual hold, live shutdown op); global ceiling `plan_starts` M:2588-2608 with per-queue caps `claim_queue_slot` M:2509-2515; scheduler never interrupts running transfers (M:2519-2524).
- `set_settings` M:836-887 cannot flip `manual_hold` (queue-control state, not a preference — M:874-878).
- 500ms ticker: `start_ticker()` M:2260-2276; dispatcher `schedule()` M:1380-1571.

**Toolbar plan:** the four queue buttons call the existing commands via `runQueue()` unchanged. 13 `queue_hold_tests` + 6 reorder + 6 cross-block + 2 migration tests in manager.rs:3155-3860 are the regression net.

### 4.3 Activity state model

- UI has a **pure, tested aggregate selector already**: `queueView(items, settings, now, pending)` util.ts:608-663 → `QueueState = running | paused | scheduled | idle | pausing | resuming` with counts and `canStart/canPause/canResume`. Rendered by `renderQueue()` main.ts:738-780 into the `#q-status` chip.
- Authoritative "actually transferring" = any item `status === "downloading"` (api.ts:10); backend truth is the `Inner.running` map (M:381, tick M:2147-2197 emits `"downloads"` snapshots).
- **Gap for the four-state indicator:** the approved states are Downloading / Paused / Waiting / Idle. `queueView` lacks a Waiting bucket distinct from running-with-slots-waiting and does not distinguish "queue running but nothing transferring". A small pure selector with the pack precedence (Downloading if any item downloading → Paused if manualHold → Waiting if eligible queued work → Idle) will be added in Session 04, derived from the same inputs as `queueView`; richer text stays in `#q-text` (per TECHNICAL-BEHAVIOR.md; `scheduled` must not paint as Downloading).
- Taskbar progress exists (M:2203-2245); window title is static (index.html:6); tray tooltip static.

### 4.4 Speed limiter

- State: `Settings.speed_limit_kib` (KiB/s, **0 = unlimited**, settings.rs:134-135; api.ts:71 `speedLimitKib`). Single source of truth; persisted via whole-Settings `set_settings` (C:194-197 → M:836-887, which also `apply_limit()`s at once M:850).
- Engine: shared token-bucket `SpeedLimiter` (limiter.rs:11-44, debt-carrying, 1s burst cap) consumed per chunk (download.rs:417, 499); instance created M:495.
- UI surfaces today: Network card `#limit-btn` chip (index.html:41-46) → presets `LIMITS=[0,256,1024,5120,10240]` KiB (main.ts:70) via menu `limitEntries()` main.ts:2659-2664 → `setLimit()` main.ts:2655-2658 → `saveSettings({speedLimitKib})`; Settings→Speed tab `#set-limits` seg + custom (main.ts:3547-3551, 3869); tray "Ignore speed limit" toggle (`toggle_limit` M:922-927, **runtime-only, unpersisted**).
- **Toolbar plan (Session 05):** button opens the same menu component (reuse `limitEntries`); both surfaces already read the one `settings` object; no new state. No dedicated speed-limit command exists and none is needed.

### 4.5 Scheduler

- Backend fields: `start_at`/`daily_start`/`daily_end` (S:181-185), named queues `queues: BTreeMap<String, usize>` (S:132-133); `check_start_time()` M:2126-2143, `daily_window_open()` M:3880-3891 (overnight wrap), `schedule_opened` basket release M:2558-2560.
- UI: Settings→Queue tab only (index.html:353-378: `#set-startat`, `#set-daily-start/end`, `#set-shutdown`); toolbar chip shows Scheduled + next-start tooltip (`renderQueue` main.ts:750-752, `fmtNextStart` util.ts:517-521).
- **Toolbar plan (Session 05):** Scheduler button = entry point to the existing Settings→Queue scheduling controls (openSettings("queue")); no parallel scheduler.

### 4.6 Post-download action service (power) — reuse whole

- `power.rs`: typed `PowerAction::{Sleep,Shutdown}` P:16-22, `PowerAdapter` trait P:35-52, real `OsPower` P:57-73; per-OS native calls P:79-115 (Windows `rundll32 powrprof.dll,SetSuspendState 0,1,0` / `shutdown /s /t 60` with `/a` cancel; macOS `pmset sleepnow` / `osascript`; Linux `systemctl suspend|poweroff`). No shell string is built from untrusted input.
- State machine (manager.rs): `ShutdownOp` M:281-297 with token idempotency, `ShutdownPhase` Pausing→Countdown→Firing→Held M:299-317; pure core `shutdown_step()` M:2783-2812; **countdown arms only when every pause is acknowledged and nothing faulted** (M:2793-2802); countdown 60s (M:268), postpone +10min (M:273); cancellable (`cancel_shutdown` M:2033-2048 — releases only origin-Shutdown work, preserves prior manual hold) and postponable (`postpone_shutdown` M:2057-2071).
- **One-shot reset already implemented**: `when_done` (settings `"nothing"|"close"|"sleep"|"shutdown"`, S:178-180, "used once, then back to nothing") is reset via `std::mem::replace(...,"nothing")` at M:1780 and on gate fire M:2093. Completion-of-batch condition `when_done_state()` M:2820-2833 (paused items block; Error terminal batch → review).
- Failure review gate: `"when-done-review"` event M:1793 + `#dlg-review` dialog (index.html:543-555, `openReview` main.ts:4256-4283) + `resolve_when_done` M:2081-2124 (retry/remove/proceed/cancel, all affirmative).
- Countdown UI: `#dlg-shutdown` modal (index.html:528-538) with `#sd-count` live region, Cancel/Postpone (main.ts:4182-4243), driven by `"shutdown-op"` phases.
- **Toolbar plan (Session 06):** the After-Downloads button is a **view over `settings.whenDone`** — popover selects the existing value (spec's three options = nothing/shutdown/standby mapping; the Settings seg additionally offers "close" — popover stays 3-option per locked DECISIONS; Settings seg unchanged), state coloring per pack (off neutral / shutdown `--red` / standby `--amber`), tooltip via existing title layer. Zero new backend.
- Platform support: Windows/macOS/Linux all implemented; extension of the tray/notification path unchanged.

### 4.7 Native folder-open

- Existing commands via **tauri-plugin-opener** (Cargo.toml:37, plugin init main.rs:112): `open_file` C:176-180, `open_folder` C:182-192 — item-scoped: reveals the item file, or its `.part`, or opens the parent dir. Also `open_url`/`open_in_browser`/`open_log`/`open_extension_folder`. Path goes through the opener plugin API (validated), never a shell string.
- Default download directory: `settings.download_dir` (S:126-127), empty → OS Downloads at startup (M:454-456); `default_dir` command returns it (C:72-75, `manager.default_dir()` M:560-562).
- **Capability gap (Session 07):** no command today opens the **default download directory itself**. Small, safe addition following the same pattern: a `open_default_folder` command (Rust-side `OpenerExt::open_path(settings.download_dir)` with existence check + graceful error). This is the only backend addition the whole project needs.

### 4.8 Theme tokens

- Light `:root` styles.css:13-65; dark `[data-theme="dark"]` styles.css:70-111. Confirmed warm-mineral light (`--bg #F2F1EB`, stone/graphite ladder) and neutral-graphite dark (`#212121→#303030`, no navy cast) — matching the pack's required identity and close to pack `design-tokens.json` (app tokens are the authority to reconcile toward, per DECISIONS).
- Key tokens for the toolbar: `--panel/--elev/--border/--border-2`, `--text/--text-2/--muted`, `--accent #287C4D` (light) / `#36A765` (dark), `--green`, `--amber` (warning; `#8f6209`/`#E9A13A`), `--red` (destructive; `#c23b36`/`#f0736e`), `--primary-bg #407A59` gradient CTA family, focus ring `:focus-visible` styles.css:131 (`outline: 2px solid var(--accent-text)`).
- Theme switching: theme.ts + `window.setTheme` (main.ts:4289 boot-applies `settings.theme`; default "system" resolves via `prefers-color-scheme`). **QA note: mock default theme is "system" — dark-mode captures require `prefers-color-scheme: dark` emulation, not localStorage.**

### 4.9 Icon / resource pipeline

- Production icons are **inline SVG-in-JS**: path map `P` (util.ts:4-89) → `icon(name)` (util.ts:93-96) `<svg viewBox="0 0 24 24" stroke="currentColor">`; static icons via `<i data-icon>` hydration (main.ts:16-22). File assets in `app/ui/public/`: `logo.svg`, `browsers/*.svg`, `empty/swiftdl-empty-outline-{light,dark}.png`. Vite copies public/ into dist.
- **Gap:** the pack's assets (22 toolbar SVGs, 66 toolbar PNGs at 256/128/64, 96 file-type PNGs at 512/256/128/64, both themes, plus atlases and source artwork) are **not yet bundled** — Session 02 installs them (proposed home: `app/ui/public/icons/toolbar/{light,dark}/` and `app/ui/public/icons/file-types/{light,dark}/`, referenced by filename from the row renderer and toolbar; packaging = plain Vite public copy, alpha preserved).
- Per-category color tint `--c` idiom was **retired** (owner DECISIONS #39, 2026-12-15; grep confirms zero `var(--c)` in CSS). New file-type artwork is self-colored PNGs — no tint plumbing needed.

### 4.10 File-extension classifier

- **Row categories (authoritative for list rows):** `CATS` util.ts:103-111 — exactly 7: Video, Music, Programs, Compressed, Documents, Images, Other; `catOf(name, cats)` util.ts:218-221 via `/\.([a-z0-9]{1,10})$/i`; `BUILT_IN` lists util.ts:117-124 (**Music: mp3 wav flac aac ogg m4a opus wma; Video: mp4 mkv avi mov webm flv wmv m4v mpg mpeg 3gp ts; Compressed: zip rar 7z tar gz tgz xz bz2 zst iso img; Documents: pdf doc docx xls xlsx ppt pptx odt txt rtf epub csv md; Programs: exe msi dmg pkg deb rpm apk appimage msix bat jar; Images: jpg jpeg png gif webp svg bmp heic avif**). User-editable via Settings→General→Categories.
- **Browser-takeover gate (separate system):** `GATE_GROUPS` util.ts:133-140 — 6 groups (audio extensions ride the Videos group), `classify()` util.ts:172-196; contract-tested by `tools/test_filetypes.cjs` vs `extension/tests/filetypes-fixture.json`.
- **Pack reconciliation (Session 02):** the pack's 12 artwork categories map onto the 7 row categories as: video→video, music→music, image→image, archive→compressed, program→programs, document→document, and spreadsheet/presentation/text/data/font → sub-artwork only where the classifier can distinguish them **within** the existing Documents/Other categories without a new classifier (FILE-TYPE-ICON-MAPPING.md rules: fall back to category icon when unreliable; never break the sidebar category model; `.mp3` must paint the purple Music icon — it already classifies to Music). Row icon box stays 34px.

### 4.11 Download row component

- `makeRow()` main.ts:807-846; row grid styles.css:432-440: `34px tile | 1fr text | 160px actions | 64px pct`, height 46px (62 with bar); `.r-tile` 34×34 (styles.css:504) with inline SVG family glyph 20×20 + `.r-status` 18×18 badge; `.r-ext` chip; `.rpct` 24px display font; striped `.rbar` progress styles.css:619-689 (aria progressbar, main.ts:950-960); state classes `.row.downloading` accent edge etc.
- **Scope:** icon artwork substitution only (Session 02, via the PNG family at 64px in rows); row geometry, typography and metadata layout are explicitly out of scope (MASTER-SPEC "icon-artwork substitution only").

### 4.12 Test / screenshot tooling

- **UI contract tests:** `npm run check` = `tsc --noEmit` + `tools/test_filetypes.cjs` + `test_download_dialog.cjs` + `test_torrent_modal.cjs` + `test_browser_offer.cjs` (string/source-contract style; 170/170 asserts pass at baseline).
- **Build:** `npm run build` (tsc + vite → `app/dist`, 769 ms at baseline).
- **Rust:** `cargo test --workspace` per SETUP-RUST-ENV.md sandbox recipe (results below).
- **Screenshots:** established repo pattern = serve `app/dist`, drive with Playwright, capture to `docs/…/qa/` (scripts/qa-reshoot.mjs, scripts/probe.mjs precedents; docs/swiftdl-plus/qa/ holds prior sessions' captures + `vlm/*.json`). Mock state knobs: `?queue=idle|paused|scheduled|later|countdown|held|review|shutdown` (mock.ts:232-315; `?queue=idle` = empty state), `?torrent=…`, `?store=…`; theme via system-scheme emulation. Baseline captures in `docs/toolbar-refinement/qa/baseline/` (8 files + capture-log.json).
- **VLM:** available in this environment via the `z-ai vision` CLI (GLM vision model). Baseline reviews executed this session (below) — the VLM gate is **not** blocked.

## 5. Pack asset verification

- ZIP `SWIFTDL-TOOLBAR-REFINEMENT-IMPLEMENTATION-PACK-v2.1.zip` (23,917,052 bytes) preserved at repo root; extracted 234/234 files into `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/`.
- **File-type PNGs:** 96/96 verified programmatically — RGBA (transparent), exact declared sizes 512/256/128/64, non-blank, 12 categories × 2 themes (file-types/light|dark). Manifest `asset-manifest.json` v2.1.0 lists per-category colors (music `#7139D6` purple) and paths — all resolve.
- **Toolbar assets:** 66 PNGs (256 base + -128 + -64, both themes) + 22 theme-specific SVGs (11 actions × light/dark, incl. after-downloads-{off,shutdown,standby}); all RGBA and non-blank.
- **VLM inspection of the actual PNG files** (contact sheet of music/video/archive/other across sizes and themes, plus both atlases): confirmed premium **glossy dimensional folded-page** artwork — rounded page tile, folded corner, vertical gradient, inner highlight, soft shadow, per-theme shadow tuning; Music is purple with note glyph; sizes are consistent renders of one artwork; nothing flat, generic or low-quality. Toolbar atlas: hybrid geometric silhouettes with internal detail; New Download on emerald tile; After-Downloads Off desaturated neutral (shutdown/standby variants exist as separate files).
- **Concept target measurements** (VLM full-resolution study of `APPROVED-POPULATED-LIGHT.png`, 1586×992): eight equal square buttons ≈ 100-115×136 px (icon-above-two-line-label), radius ≈ 10-12, intra-group gaps ≈ 12, larger group gap ≈ 40 + thin divider before a separate Clear List; New Download the sole filled emerald; header = title + green dot "Downloading" + search + window controls; popover anchored below After Downloads with three options and a checkmark on the selected row; rows ≈ 100 px with 60×60 type tile, striped green bar, status dot; Network card = "No limit" pill + speed + green sparkline. **Reconciliation note:** the concept paints some selection states in pale blue — per locked DECISIONS the implementation maps these to the app's warm-mineral tokens (`--active`/`--hover`, emerald family); the concept's bottom status strip is outside the pack's required final surface (header + toolbar only) and is **not** an implementation target.

## 6. Baseline evidence (Session 01)

| Check | Command | Result |
|---|---|---|
| UI contract tests | `npm run check` (app/) | **PASS** — 170/170 asserts across 4 suites |
| UI build | `npm run build` (app/) | **PASS** — 769 ms, `app/dist` written |
| Rust workspace tests | `cargo test --workspace` (SETUP-RUST-ENV.md env) | **PASS** — exit 0: swiftdl-app 174 passed / 0 failed / 12 ignored, engine 16 passed / 0 failed, cli 0; total **190 passed / 0 failed / 12 ignored** (run log `/tmp/cargo-test.log`; disk 51% after) |
| Baseline screenshots | Playwright over built `app/dist` + mock | 8/8 captured & verified (1600×1000 and 1100×850 × light/dark × populated/idle-empty), non-blank, theme polarity verified by luminance (light ≈ 240, dark ≈ 44-47) |
| VLM baseline review | `z-ai vision` (GLM vision) | Executed for light (vs approved concept) and dark (vs dark component board) — verdicts NEEDS-REVISION (expected pre-implementation), **shell confirmed structurally compatible**; full findings in `VLM-REVIEW-SESSION-01.md` |

## 7. Capability gaps and implementation map

| # | Gap / task | Session | Reuse |
|---|---|---|---|
| 1 | Bundle pack assets (toolbar PNG/SVG + file-type PNGs, both themes) into `app/ui/public/icons/…`; manifest + provenance note | 02 | Vite public pipeline; `asset-manifest.json` |
| 2 | File-type artwork substitution in rows: map 12 pack categories onto existing 7-category classifier (subtypes within Documents/Other where reliable); rows render the PNG (64px) instead of inline SVG glyph; `.mp3`→purple Music | 02 | `catOf`/`typeIcon`/`ftile` (util.ts:218, main.ts:28-29, 1040); `.r-tile` 34px unchanged |
| 3 | Toolbar geometry: 8 equal square icon-above-label buttons (88-92 CSS px, radius 9-11, icon 28-34, label 12-13), grouped spacing, horizontal scroll strip at narrow widths, Clear List separate at end | 03 | `.h-queue` container; `q-btn` a11y patterns (title/aria/disabled logic), `#tip` tooltips, focus-visible ring |
| 4 | Wire queue buttons + four-state activity indicator (pure selector: Downloading > Paused(manualHold) > Waiting > Idle) beside header title; green pulse 2s, reduced-motion static | 04 | `runQueue()`, `queueView` inputs (util.ts:608), `renderQueue`, existing pulse CSS `q-breathe` |
| 5 | Speed Limiter toolbar shortcut (same menu, same `speedLimitKib`) + Scheduler entry (opens Settings→Queue) | 05 | `limitEntries()` main.ts:2659, `setLimit()` 2655, `openSettings("queue")` |
| 6 | After Downloads stateful button + 3-option popover over `when_done`; Off neutral / Shutdown red / Standby amber; checkmark + accessible name | 06 | `settings.whenDone` (api.ts:99-115), existing safety course: countdown dialog, review gate, one-shot reset M:1780 — no backend change |
| 7 | Open Folder (8th action): open default download dir; new small Rust command following opener pattern | 07 | `tauri-plugin-opener`, `default_dir()` M:560, `settings.download_dir` |
| 8 | Visual refinement, theme parity, a11y/contrast/reduced-motion pass, regression suite | 08 | tokens §4.8 |
| 9 | Full regression + release readiness + FINAL-ACCEPTANCE.md | 09 | all above + CI |

**Known watch-outs / risks:**
1. No dedicated speed-limit command — toolbar reuses whole-Settings `saveSettings` (single source of truth preserved; tray ignore-toggle stays runtime-only).
2. Only backend addition in the entire project: `open_default_folder` command (Session 07). Keep it guarded and error-verbose; no shell strings.
3. `when_done` has a fourth value "close" in Settings; the popover stays 3-option per locked decision — document the reconciliation, don't change Settings.
4. Mock theme default "system" — QA captures must emulate `prefers-color-scheme`.
5. Dormant `"incoming"` event listener (main.ts:4315) — backend never emits; leave as-is, note only.
6. Concept-vs-token reconciliation: blue selection accents in concept art → warm-mineral tokens; concept footer strip out of scope (do not build).
7. `.h-queue` currently wraps to a second row below 1650px and hides labels ≤960px — the new strip must instead scroll horizontally with labels intact (MASTER-SPEC responsive rules supersede these two media queries).
8. Window min-width 820 (tauri.conf.json) — 1100×850 and narrower must scroll, not wrap.
9. Sandbox disk budget: Rust test graph with `CARGO_PROFILE_DEV_DEBUG=0` fits (~1 GB free after); do not run full debug builds.
10. VLM gate: available via `z-ai vision`; never claim a pass without a real run; save reports per session.

## 8. Session dependencies

Sessions 02→03 are asset-then-geometry; 04 depends on 03's DOM; 05/06 depend on 03's button slots (not on each other); 07 needs only 03; 08 depends on 02-07 being in; 09 is regression+release. Every session ends with: targeted tests, light+dark captures, VLM report or explicit BLOCKED, changelog/progress update, commit, push, next-session prompt. Milestone tags after 03/06/09: `toolbar-refinement-s03`, `-s06`, `-s09` (none exist today — collision check clean).

## 9. Exit gate status

- Owner decisions locked: yes (pack DECISIONS.md + repo DECISIONS.md; nothing to re-ask).
- All implementation dependencies mapped: yes (§4, §7).
- Missing critical capability: none blocking; the single `open_default_folder` command addition is mapped with a safe path (§4.7).
- No toolbar code implemented (scope respected); instrumentation only (screenshots, tests, docs).
