# Session 11 Report — v2.2 Visual Fidelity Correction

**Date:** 2026-12-29 · **Project:** SwiftDL+ Toolbar Refinement (the
owner's v2.2 corrective brief) · **Repo:** `assadigit/swiftdl`, branch
`main`, direct-to-main per owner convention · **Version:** 0.13.19 (no
bump — the changes ride `[Unreleased]`; a release is the owner's call)

## The brief

"This is a corrective implementation, NOT a redesign. The approved
populated concept is the visual source of truth. The current running
application is the implementation being corrected." The brief's
priorities: P0 toolbar geometry and proportions, Clear List placement,
the custom icon family; P1 the activity status, the browser-extension
banner, the Network card, the download list; P2 the After Downloads
popover; both themes; a mandatory VLM acceptance loop; regression
testing; checkpoints and a handoff.

## Mandatory first steps — what was found

1. **Git:** `main` at `0e0a3ed` (Session 10's close-out), clean tree, in
   sync with `origin/main`.
2. **Specifications read:** the pack's `MASTER-SPEC.md`,
   `DECISIONS.md`, `TECHNICAL-BEHAVIOR.md`, the visual concepts, the
   toolbar-refinement `PROGRESS.md`, `SESSION-10-REPORT.md`,
   `FINAL-ACCEPTANCE.md`, `docs/swiftdl-plus/DECISIONS.md` (#117–119 are
   the Session 10 decisions this pass corrects).
3. **Components identified:** `app/ui/index.html` (header + toolbar
   markup), `app/ui/src/styles.css` (`.h-queue` / `.t-strip` / `.t-btn` /
   `.t-clear`, `.q-status`, `.net*`, `.row*`, `.menu*`), `main.ts`
   (`renderQueue`, `renderNav`, `drawNetGraph`, `areaChart`,
   `renderOnboard`, `updateRow`, `showMenu`, the strip wiring),
   `util.ts` (`activityOf`, `afterChip`, `AFTER_OPTIONS`, `toolbarArtPath`,
   `ftArtOf`), `mock.ts` (the preview fixtures), `theme.ts`.
4. **Baseline screenshots** (light and dark, 1586×992, built dist +
   mock): stored under `qa/session-11/before/`.
5. **Custom assets in use:** Session 10 had replaced the pack's custom
   toolbar artwork with Material Symbols Rounded (a generic library,
   `assets/swiftdl-plus/toolbar-icons-v1/`, 22 SVGs). The file-type PNG
   family (96 files) was the pack's own and untouched.
6. **Assets vs the concept:** the original pack's toolbar set shared the
   concept's hybrid direction but **drifted on four silhouettes** —
   Start Queue (lines + triangle vs the concept's speaker), Pause Queue
   (bars with side ticks vs two plain bars), Resume Queue (a rotate
   arrow vs a plain ring), Open Folder (a folder with a green arrow vs a
   filled open folder) — and mixed 2.5–5.0 stroke widths. Neither the
   pack set nor the Material set met the concept, so the family was
   corrected (below) rather than substituted.

## What was corrected (UI-only — zero Rust, zero extension logic)

| Brief item | Before (v0.13.19) | After |
|---|---|---|
| P0 toolbar geometry | flex squares 56–104 × 84, one-line labels, 30 px Material glyphs | fixed **118 × 128 r12** (112 × 120 at ≤1200 px), 44 px icons, two-line labels on a fixed band, 13 px rhythm |
| P0 responsive | squeezed to fit, no scroll | the strip **scrolls** (hidden native scrollbar, edge shades, wheel + keyboard, first square flush at start); nothing else scrolls sideways |
| P0 Clear List | title row, beside Search | **toolbar row's far right**, 1 px divider, icon-above-label end block on the squares' geometry, borderless at rest |
| P0 icons | Material Symbols (generic) | **custom hybrid family v2**, 24 theme-baked SVGs authored to the concept (`scripts/build-toolbar-icons-v2.mjs`) |
| P1 Idle | grey "Z zz" glyph | **neutral grey dot**, muted label, static |
| P1 browser banner | a strip under the toolbar on every view | **first-run only** (empty library); empty-state link + Settings → Browser keep it discoverable |
| P1 Network card | number + bare graph, no gauge, no state word | speedometer mark, 22 px speed, limit pill, baseline + time ticks, hover crosshair/tooltip, state-first footer |
| P1 list | 28 px artwork in a 34 px tile; "Queued · #N" | 52 px tile column, 34 px artwork, **16:9 video thumbnail** (52 × 29), "● Downloading", "Waiting in queue · #N" |
| P2 popover | 220 px menu, 30 px rows, no selected tint | 288 px, 44 px rows, 26 px artwork, selected-row tint, centered under the square |
| New Download | the milder CTA pair | the concept's emerald pair (#2AB35A → #177D40) on the square only |

Decisions #120–#128 (`docs/swiftdl-plus/DECISIONS.md`) record each
correction and the Session 10 decisions they supersede (#117, #118, #119).

### The icon family

One 64-grid, one 48 px optical box, two stroke weights (5.5 silhouettes /
4 details), round caps and joins; per-theme inks (light `#26384E` /
`#6C7D91`, dark `#E4EAF1` / `#9EADBE`), white on the emerald card, the
shutdown red and the standby orange. Twelve glyphs: New Download (filled
arrow, outlined tray), Start Queue (filled speaker), Pause Queue (two
filled bars), Resume Queue (outlined ring, filled play), Scheduler
(outlined calendar, filled clock badge), Speed Limiter (outlined gauge,
filled hub), After Downloads (outlined power ring — the red Shutdown
variant, the orange crescent Standby variant), Do nothing (the popover's
prohibit ring), Open Folder (filled, quiet back tab), Clear List
(outlined trash). Atlases: `assets/swiftdl-plus/toolbar-icons-v2/previews/`.

### Honest limits stated up front

- The video thumbnail is a **category placeholder** (a 16:9 landscape
  illustration): the backend ships no frame grabs, so no row can show a
  real frame. A frame-grab pipeline would be a backend feature.
- The list keeps the owner's dense row heights and row grammar (no table
  column headers, no footer status bar); the correction brings the tile
  weight, the thumbnail, the archive artwork and the explicit statuses.
- The light palette stays the owner's warm mineral (the concept's cooler
  blue-grey surfaces are not a target — DECISIONS #10).

## Contracts

`test_toolbar.cjs`, `test_toolbar_icons.cjs`, `test_open_folder.cjs`,
`test_after_downloads.cjs`, `test_queue_activity.cjs`,
`test_visual_a11y.cjs`, `test_download_dialog.cjs` re-pinned to the
corrected truth, every superseded assert carrying its note (the repo's
pattern). `npm run check`: **PASS** (tsc + 12 suites).

## Objective QA — `scripts/qa-session-11.mjs` (127/127)

Geometry and scroll at 1586×992 / 1108×694 / 820×620 × light/dark (every
square exactly 118 × 128 or 112 × 120; none under the band floor; the
strip holds all eight at 1586 and scrolls at 1108/820; the document
never scrolls sideways; the first square flush at the initial position;
Clear List pinned after the strip inside the viewport, centered on the
squares within 1.5 px; the divider between; wheel / keyboard End / the
scrolled end fully visible), the indicator (Idle grey static, Downloading
green `q-breathe` 2 s, a queued-only fixture never reads Downloading),
the first-run card (absent on the populated view), the Network card (gauge
24 px, speed 22 px, graph 48 px, pill radius, the state word, the detail
never truncated, the hover tooltip shown then cleared), the popover
(below, centered within 2 px, inside the viewport, three rows with the
state artwork, the selected tint, choosing Standby arms the square), the
populated list (thumbnail 52 × 29 loaded, archive artwork,
"Waiting in queue · #1", "● Downloading"), theme parity (dark artwork on
every surface, graphite `#2B2B2B` panel, the concept's emerald).
Results: `qa/session-11/test-results.json`.

## VLM acceptance — `scripts/vlm-session-11.mjs`

Fifteen structured runs (`z-ai vision`) against the brief's ten
acceptance categories with the approved concept as the primary
reference; raw JSON in `qa/vlm/vlm-s11-*.json`; the full record, scores,
deviations and their resolutions in `VLM-REVIEW-SESSION-11.md`.

## Regression

`npm run check` PASS · `npm run build` PASS · `node tools/test_extension.cjs`
PASS · `qa-session-11.mjs` 127/127 · the VLM gate (see the review). The
queue commands (`runQueue` → `start_queue` / `pause_queue` /
`resume_queue`), `openComposer`, the Scheduler/Limiter entry surfaces,
`open_default_folder`, `askClearCompleted`, the After Downloads
`set_settings`-only selection and the backend's countdown course are
unchanged by construction (pinned by their contracts; the popover
selection is driven through real clicks in the QA). Rust untouched.
The native-shell smoke pass (Windows) remains the owner's manual step —
this sandbox cannot run the Tauri shell.

## Commits

See `PROGRESS.md` (the Session 11 rows) for the exact SHAs and the push
status.
