# Toolbar Refinement Feature Changelog

Feature-level changelog for the SwiftDL+ Toolbar Refinement project, kept here
so the root `CHANGELOG.md` continues to carry product changes only (repo
convention: `CONTRIBUTING.md` — root changelog gets product entries under
**Unreleased** as each session ships user-visible changes). Follows Keep a
Changelog.

## [Unreleased] — Toolbar refinement

### The release notes' badge style — v0.13.23 onwards (2026-12-30)

The owner, after the v0.13.23 publish: "from now on, release in this style"
(the model is https://github.com/armanlife/arman-vpn-client/releases/tag/v1.0.24):
a clean `SwiftDL X.Y.Z` title, a `## ✨ What's Changed` section of terse
`**Topic:** sentence.` bullets, and a `## Download` table whose every asset
is a colour-coded shields.io badge button. `scripts/release-notes.mjs`
builds it from CHANGELOG.md's `[X.Y.Z]` bullets + the release's actual
assets (a draft is found by listing) and prints `{name, body}` for the
publisher. Badges link to the TAG-pinned asset URLs — never the model's
`releases/latest/download` form, because SwiftDL ships pre-releases and
`latest` stays on the promoted build (the verify-first policy). v0.13.23's
notes were PATCHed to the style (name "SwiftDL 0.13.23", prerelease and
make_latest untouched); all 11 badges verified to render, all 11 hrefs
resolve to real assets.

### The icons doubled — v0.13.23 (2026-12-30)

The owner, after testing v0.13.22: "the icons are too small make them like
100% bigger." UI-only (zero Rust, zero extension logic).

#### Changed
- `--t-art` 30 / 36 / 44 → **60 / 72 / 88 px** by window step — each glass
  icon reads ≈53 × 40–48 px at the default window (was ≈27 × 20–24). The
  ladder comment, `index.html`'s intrinsic-size attrs (88) and comment, the
  bundled `README.md` + `manifest.json` `toolbar_usage` follow.
- The tiles' fixed `13 / 14` aspect ratio is **retired**: a tile is now as
  tall as its content (icon box + stack + the fixed two-line band + padding)
  — ≈86 × 113 at the default window (was 86 × 93), ≈86 × 113 at the owner's
  1117 × 695 window, 124 × 153 at the ceiling — because the ratio capped the
  tile 20 px below the doubled icon. Width floor / ceiling (80 / 124 px), the
  one-sitting fit (nine tiles at the default window, no scrolling) and the
  narrow-window scrolling fallback are unchanged. The left edge shade
  (`::before`) spans the tiles' real height (`top: 6px; bottom: 8px`) instead
  of a fixed 100 px.
- Contracts re-pinned: `test_toolbar.cjs` (the ladder, the attrs, the
  content-sized tile, the summary), `test_toolbar_icons.cjs` (the ladder +
  no aspect ratio), `test_visual_a11y.cjs` (§2), `test_download_dialog.cjs`
  (the `.h-queue` regex); version pins. `npm run check` PASS.
- QA: `scripts/qa-glass-icons.mjs` **306/306** at the doubled size (no
  geometry baseline — the geometry changed by design: 86 × 113 measured);
  `scripts/qa-glass-icons-map.py` **54/54** with the 60 / 72 / 88 boxes;
  evidence regenerated in `qa/glass-icons/`.

### The glass toolbar icon pack — v0.13.22 (2026-12-30)

The project owner's premium 3D glass icon pack
(`download_manager_icon_pack_alpha.zip`, preserved at the repository
root): the nine squares' artwork replaced by the supplied 18 RGBA PNGs
(nine actions × light/dark), everything else about the toolbar unchanged.
UI-only (zero Rust, zero extension logic). Record:
`assets/swiftdl-plus/toolbar-icons-v3/README.md`.

#### Changed
- `icons/toolbar/{light,dark}/<key>.png` — byte-for-byte from the ZIP
  (SHA-256 pinned in `manifest.json` v5.0.0); the squares' 18 SVGs retired
  from the bundle; the After-Downloads popover's three marks (`after-nothing`,
  `after-downloads-shutdown`, `after-downloads-standby`) stay the v2
  family's SVGs — they tell the three options apart, and the pack ships no
  per-option marks.
- The key per square is the pack's own file name (`speed-limit`,
  `after-download`, `open-downloads-folder` take over from the v2 keys;
  `toolbarArtPath` resolves the nine PNG keys to the resolved theme's file and
  the three marks to the theme-paired SVG).
- `.t-art` keeps the square `--t-art` box (30 / 36 / 44) and gains
  `object-fit: contain` — the landscape exports keep their aspect ratio,
  share one width and sit centred; never stretched or cropped; the tiles'
  geometry is unchanged (measured against the baseline build).
- After Downloads wears the one `after-download` artwork in every state
  (`afterChip().art` is constant); the ring tint, label, tooltip and the
  popover checkmark carry the state.
- **The theme gate** (`styles.css`): under `data-theme="dark"` any
  `img.t-art` whose `src` is not a `/toolbar/dark/` file is hidden (and vice
  versa). The inlined theme script sets `data-theme` in `<head>`, so a dark
  cold start never paints the static light srcs — measured before the gate:
  nine light PNGs loaded and visible for ≈70 ms. `setArtSrc` (`main.ts`) hides
  a square (`.t-swap`) while its new file loads and decodes, so a runtime
  flip never lingers the old bitmap; `refreshToolbarArt` now also runs at
  module start and re-points only a stale square.
- `mock.ts`: `?theme=dark|light` QA knob (settings-only, the `?limit`
  pattern) so a dark cold start can be driven the way the app runs one.

#### Added
- `scripts/qa-glass-icons.mjs` — **312 objective runtime checks** (the
  per-frame paint log from document start, per-square rendering facts,
  runtime flips, the After-Downloads states + popover, a geometry diff
  against a baseline build) + crops; `scripts/qa-glass-icons-map.py` — the
  pixel-level best-match check (**54/54 squares**).
- Evidence: `qa/glass-icons/` (`results.json`, `summary.txt`, strips, crops).

### Session 12 — the "one-sitting" toolbar (2026-12-29)

The owner's directive after testing the v0.13.20 pre-release: "I just want
to see all icons in one-sitting without needing to slide." Smaller tiles
that share the row, Clear List as a regular tile, and scrolling only as the
narrow-window fallback. UI-only (zero Rust, zero extension logic). Decision
#129 in `docs/swiftdl-plus/DECISIONS.md` (supersedes #120 and #122). Full
record: `SESSION-12-REPORT.md`.

#### Changed
- **Nine tiles in one strip:** the eight actions in the locked order, then **Clear List as a regular tile** (`t-btn t-clear` — the same geometry rule, card surface and disabled ladder; its Session 14 semantics untouched). The v2.2 divider and end block are retired, freeing ≈130 px of row.
- **The tiles flex across the row** (`flex: 1 1 0`) between an 80 px floor and a 124 px ceiling on a 13:14 portrait ratio; the strip's basis is the full row (no grow) so a fallback fit can shrink it to whole tiles. Measured: 86 × 93 px at the default 1120 × 700 window (and the owner's 1117 px frame), 112 × 121 at 1366, 124 × 133.5 at 1586 — **all nine visible, no chevron, the wheel moves nothing**.
- **The icon/label ladder** rides three window steps that keep the icon at ≈35 % of the tile: 30 px icons / 11.5 px labels / 29 px band / radius 10 (≤1200 px windows), 36 / 12.5 / 31 / 11 (1201–1500), 44 / 13.5 / 34 / 12 (≥1501 — the v2.2 proportions).
- **The fallback below the floor** (rows narrower than nine floor tiles, ≈1060 px windows; the 820 px minimum shows six): the tiles rest at 80 px, `fitStrip` (main.ts) shrinks the strip to a whole number of them — the leftover is the chevron's own gutter, so no tile sits under the chevron — with the Session 11 snap, edge shade, chevrons, wheel and keyboard course unchanged.
- Start and Resume stay separate: the owner offered the merge only "if there is still not enough space"; nine tiles fit the default window with room to spare.

#### Added
- `scripts/qa-session-12.mjs` (**189 objective runtime checks** + a 44-frame evidence set at 1586×992 / 1366×768 / 1117×695 / 1108×694 / 820×620 × both themes), `scripts/vlm-session-12.mjs` (the 9-run VLM gate with the owner's v0.13.20 screenshot as the BEFORE frame).
- Evidence: `qa/session-12/` (captures, `before/`, `before-after-owner-size-dark-1117.png`, `test-results.json`).

#### Tests
- `npm run check` (app): **PASS** — tsc + 12 contract suites; `test_toolbar.cjs`, `test_open_folder.cjs`, `test_visual_a11y.cjs`, `test_download_dialog.cjs` re-pinned to the nine-tile truth with supersession notes.
- `npm run build` (app): **PASS**. `node tools/test_extension.cjs`: **PASS**. `qa-session-12.mjs`: **189/189**.

### Session 11 — v2.2 Visual Fidelity Correction (2026-12-29)

The corrective pass: the approved populated concept (`1574.png` /
`APPROVED-POPULATED-LIGHT.png`) is the visual source of truth; the v0.13.19
build (Session 10's flex-squeeze, Material Symbols and title-row Clear List)
is the implementation being corrected. UI-only (zero Rust, zero extension
logic). Full record: `SESSION-11-REPORT.md`; decisions #120–#128 in
`docs/swiftdl-plus/DECISIONS.md`.

#### Changed
- **Toolbar geometry (P0):** eight FIXED near-square cards — 118 × 128 px, radius 12, one step to 116 × 124 at ≤1200 px (both inside the brief's 112–124 × 120–136 band), a 13 px rhythm, a 44 px icon box (40 compact), 13.5 px labels on a fixed two-line band whose 80 px measure wraps the two-word names as the concept draws them.
- **Responsive scrolling (P0):** when the row cannot hold all eight, the action strip scrolls horizontally on its own — fitted to a whole number of squares (`fitStrip`; the leftover becomes breathing room before the divider), every square a scroll-snap point (a resting strip shows whole squares only), chevron indicator pills over the edges that still hold squares (one square per click), the native scrollbar hidden, a left edge shade when scrolled, a vertical wheel scrolls it sideways, arrow keys walk it, focus recenters; the first square is flush at the initial position, no square under its minimum, no application-wide scroll.
- **Clear List (P0):** back at the toolbar row's far right behind a 1 px divider spanning the squares' height — an icon-above-label end block sharing the squares' geometry (label on their baseline), borderless at rest, vertically centered, outside the scrolling strip; semantics unchanged.
- **Custom icon family (P0):** toolbar icons v2 — 24 theme-baked SVGs authored to the concept by `scripts/build-toolbar-icons-v2.mjs` (64-grid, 48 px optical box, stroke weights 5.5/4, round caps/joins, per-theme inks + the state colors). Start Queue = the speaker, Pause = two plain bars, Resume = a plain ring around a play, Open Folder = a filled open folder (the four silhouettes the original pack had drifted on); the popover's "Do nothing" row wears the concept's prohibit ring (`after-nothing`). The Session 10 Material Symbols vendor pack (`toolbar-icons-v1/`, its build script) is retired; `manifest.json` → v4.0.0.
- **Activity status (P1):** Idle = the neutral grey static dot + muted "Idle" (the "Z zz" mark and its rules removed); Downloading = the green dot with the ~2 s pulse + green label; the dot shows in every bucket; the engine-state rule (`activityOf`) unchanged.
- **Browser-integration card (P1):** gated on an empty library — never a strip over the populated list; the empty-state link and Settings → Browser keep it discoverable.
- **Network card (P1):** a speedometer mark beside a 22 px speed; the limit as a pill (amber when active); baseline + three subtle time ticks (45/30/15 s); a hover crosshair + tooltip (speed · age, HTML element, nearest sample within 24 px); the footer names the state first ("Downloading…" / Paused / Waiting / Idle) with the counts as the detail that gives way when the card runs out of room. Data source unchanged.
- **Download list (P1):** the tile column 34 → 52 px (square tile 40 px, artwork 34 px); video rows show a 16:9 thumbnail placeholder (`file-types/video-thumb.svg`, 52 × 29); the active row closes its metadata with a green "● Downloading"; queued rows read "Waiting in queue · #N". Dense row heights unchanged.
- **After Downloads popover (P2):** the shared menu's `power` variant — min-width 288, 8 px padding, a 16 px heading, 44 px rows, 26 px state artwork, the selected row on the selection ground with its checkmark — anchored directly below the square and centered under it (layout boxes), clamped inside the window. Countdown safety and the set_settings-only path untouched.
- **New Download** wears the concept's emerald pair (#2AB35A → #177D40; hover/pressed one step darker); the dialog CTA family keeps DECISIONS #77's milder pair.

#### Added
- QA tooling: `scripts/qa-session-11.mjs` (**127 objective runtime checks** + the 30-frame evidence set: geometry and scroll at 1586×992 / 1108×694 / 820×620 × both themes, the indicator, the first-run card, the Network card incl. the hover tooltip, the popover, the populated list, theme parity, 2× DPI, the scrolled-end and hover frames), `scripts/vlm-session-11.mjs` (the 15-run VLM gate against the brief's ten acceptance categories).
- Preview knob `?rows=populated` (the concept's populated test state) and `?noupdate=1` (keeps the mock's updater banner out of long evidence captures) — preview tooling only.
- Evidence: `qa/session-11/` (the captures, `before/` baseline frames, the before/after toolbar composites, the concept-vs-after sheet, `test-results.json`).

#### Tests
- `npm run check` (app): **PASS** — tsc + all 12 contract suites (170/170 download-dialog, 27/27 visual-a11y, the icon family at 121 assets, toolbar / open-folder / queue-activity / limiter-scheduler / after-downloads / browser-offer / filetypes), re-pinned to the corrected truth with supersession notes.
- `npm run build` (app): **PASS**.
- `node tools/test_extension.cjs`: **PASS**.
- `node scripts/qa-session-11.mjs`: **PASS — 147/147**.
- VLM gate: see `VLM-REVIEW-SESSION-11.md`.
- Rust: untouched by construction (UI-only diff; CI runs the workspace suite on push).

### Session 09 — Regression, release readiness and handoff (2026-12-28)

The final acceptance pass. **No product code changed this session** — the implementation is
exactly Session 08's accepted state (proven: the final capture set's four idle frames measure
pixel-identical, mean delta 0.0, against the committed Session 08 gate captures). This
session ran the full regression matrix, the focused state and power-action safety tests, the
final screenshot set and VLM gate, the scope/secrets/generated-files/unused-assets/dead-code
sweep, and produced the handoff (`FINAL-ACCEPTANCE.md`, `SESSION-09-REPORT.md`,
`VLM-REVIEW-SESSION-09.md`, the `toolbar-refinement-s09` milestone tag).

#### Added
- QA tooling: `scripts/qa-session-09.mjs` (**45 final-acceptance runtime checks**: geometry + order at 1600/1100 × both themes, the re-cut disabled ladder, the indicator words across the idle/active/user-paused fixtures, the Tab order, Open Folder's no-argument invoke, the limiter's both-surfaces-one-payload boot, and the power-action safety course through the mocked native action only — blocked stays armed and never fires; the clean batch fires exactly once, one-shot resets to Off, the later batch cannot repeat), `scripts/s09-pil-verify.py` (the PIL sweep: 34 captures verified non-blank with correct theme polarity + the idle frames' pixel-identity vs the Session 08 gate), `scripts/s09-narrow-proof.mjs` (the scroll-edge disproof), `scripts/s09-ring-proof.mjs` (the armed-ring geometry proof), `scripts/vlm-session-09.mjs` + `scripts/vlm-session-09-r2.mjs` (the final gate runners). Evidence: `qa/session-09/` (34 captures + the pil/narrow/ring proofs + `test-results.json`) and `qa/vlm/vlm-s09-*` (17 gate runs).
- `docs/toolbar-refinement/FINAL-ACCEPTANCE.md` — the acceptance report: every command and outcome, the screenshot and VLM record, the residual risks, the release/deployment status.
- `docs/toolbar-refinement/SESSION-09-REPORT.md` — the session handoff report.

#### Tests (the full matrix, exact commands and outcomes in the session report)
- `npm run check` (app): **PASS** — tsc + all prior contracts (the Sessions 02–08 set, incl. the 26/26 visual-a11y contract).
- `npm run build` (app): **PASS** — 712 ms.
- `node tools/test_extension.cjs` (the CI parity test outside `check`): **PASS**.
- `node scripts/qa-session-03.mjs` … `-08.mjs` (the six prior runtime suites, regression): **PASS — 156/156, 108/108, 51/51, 98/98, 69/69, 137/137**.
- `node scripts/qa-session-09.mjs`: **PASS — 45/45** final-acceptance checks; `python3 scripts/s09-pil-verify.py`: **PASS** (34/34 + pixel-identity).
- `cargo test --workspace` (the SETUP-RUST-ENV.md recipe, rebuilt in this sandbox): **PASS — 194/0/12, exit 0** (178 app + 16 engine) — the Session 07 baseline reproduced exactly.
- Focused power-action safety: `cargo test --bin swiftdl-app shutdown` **17/17**, `… pause` **8/8**, `… review` **2/2**, `… lifecycle` **1/1** — the full course (lifecycle pause→countdown→power-off-once, countdown arming, OS-refusal parking, cancel releasing only op-owned work, the review gates, persistence round-trips).
- `cargo build -p swiftdl-app`: **PASS**, exit 0.
- `scripts/e2e-linux-external-install.sh` (the repo's Linux e2e, against the Playwright Chromium): **PASS** — the CRX packs, the ID derivation reproduces the pinned manifest key, the silent install lands in the profile.
- VLM final gate: **overall PASS — 17 real runs, zero Critical**: the mandatory full pass 9.3/9.4/9.4/9.6/8.7/9.3/9.5/9.0-reconciled plus power 9.6/10/9.3, family 9.7, states 9.7/9.4/9.6, hdpi 9.2; the two flagged Majors objectively reconciled with fresh measurement evidence (the narrow-proof and the ring-proof); `VLM-REVIEW-SESSION-09.md`.

#### Not done (explicitly reported, per the exit gate)
- **The manual Windows smoke pass** — this sandbox is a Linux headless environment; the Tauri shell cannot run here (the standing limitation since Session 03). The closest equivalents all ran: the built-UI capture path (34 screenshots), the cargo safety course incl. 17 focused shutdown tests (mocked OS outcome), and the Linux e2e. The real-shell smoke pass (click Open Folder once against a configured temp directory; expect the carried backend review-gate defect) remains the owner's step on a Windows machine.
- **No version bump, no public release** — the pack rule and the repo's release policy hold: app version stays **0.13.17**, changes ride `[Unreleased]`; the milestone tag `toolbar-refinement-s09` is the release-candidate checkpoint (a public release needs the owner's version-policy review). At wrap-up the owner ordered the final release published: the pre-release on the `toolbar-refinement-s09` tag (https://github.com/assadigit/swiftdl/releases/tag/toolbar-refinement-s09, 2026-12-28) — the release-candidate checkpoint made public without a version bump; the public `vX.Y.Z` product release still awaits the owner's version-policy review and build pipeline.

### Session 08 — Full visual refinement, themes and accessibility (2026-12-28)

#### Added
- `tools/test_visual_a11y.cjs` — the Session 08 contract (part of `npm run check`, 26 asserts): the re-cut disabled ladder (present card + dimmed content, the no-ghost-opacity sweep, the per-theme `--t-dim-ink` grade), the 32 px icon step incl. the HTML attrs, the dark armed-ring margin with light's approved mixes pinned untouched, the toast long-copy wrap, the motion/focus guards (reduced-motion parking for the toolbar states, the breathing ring and every entrance animation; the visible high-contrast focus rings), and the standing concept-values sweep — no concept sample filler in production sources, the mock bails on the real backend, the toolbar's QA knobs stay mock-confined (the pack's "illustrative only" clause as a permanent contract).
- QA tooling: `scripts/qa-session-08.mjs` (**137 runtime checks**: geometry at 1600/1366/1100/820 × both themes, the state ladder through real pointer/keyboard, the full WCAG contrast audit, the scroll-affordance class/gradient pins, the keyboard walk with focus-recentering, the emulated reduced-motion rest, the toast wrap proof, the 2× DPI pair), `scripts/s08-measure.mjs` (the pre-tuning measurement evidence), `scripts/s08-unchanged-rects.mjs` + `scripts/s08-unchanged-proof.py` (the not-redesigned pixel proof), `scripts/vlm-session-08.mjs` (the gate runner). Evidence: `qa/session-08/` (25 captures + the contrast-audit/unchanged-proof/measure JSONs) and `qa/vlm/vlm-s08-*` (12 gate runs).

#### Changed
- **The toolbar icons' box grew one step, 30 → 32 px** (`styles.css` + `index.html`) — inside the locked 28–34 band, toward the approved concept's own icon-to-square proportion (measured on the concept: its ~112–119 px squares carry 32–52 px artwork). The artwork's internal line detail reads more clearly at the locked 90 px square (the carried Sessions 03/05 micro-detail residual).
- **The disabled toolbar buttons were re-cut to the standard greyed-out reading** (`styles.css`): the card stays fully present — its elevated surface and hairline ring, the little rest shadow dropped — while only the content dims (the artwork to half, the label to a new per-theme muted ink). The old whole-square dimming washed the card into the panel (measured 1.03:1 light / 1.04:1 dark — a ghost square) and left the label hard to read (2.56:1 / 2.70:1); the new labels measure 4.4:1 light / 3.9:1 dark — clearly inert, clearly still buttons, readable in both themes (the carried Sessions 03/04 residuals, resolved).
- **The dark theme's armed state rings took one measured step up** (`styles.css`, dark only): the amber Speed Limiter and Standby rings and the red Shutdown ring go from a 45 % tint to 55 %, the slate Scheduler ring from 60 % to 70 % — still a hairline, never a fill, the surface stays neutral. Effective contrast on the dark card: amber 2.37→2.88:1, slate 2.78→3.32:1, red 2.04→2.38:1 (the carried Sessions 04–06 dark-margin residual, resolved; the light theme's approved mixes untouched).
- **Long toast messages now wrap instead of truncating** (`styles.css`): the toast icon pins to its own size (the shared rule used to give it half the pill, squeezing long copy into a 172 px column) and the text takes the remainder, filling natural lines — the honest full error copy reads at last (the carried Sessions 06–07 residual, fixed with its root cause).
- `tools/test_toolbar.cjs` — the 30 px icon pin and the `.55` disabled-floor pin superseded with documented notes (the Sessions 02–07 precedent) and the new ladder pinned; `app/package.json` wires the new contract into `npm run check`.

#### Disproven (documented, no change)
- The mid-scroll edge-shade asymmetry (the Session 07 Minor): both edges ride the same `--t-edge` token in exactly mirrored 28 px gradients — pinned from the computed pseudo-styles; the perceived difference is the content under the shade at each scroll offset.
- The divider-to-chip gap "looser than the concept" (the Session 07 Minor): pixel-measured on the concept, the divider sits 31 px from the Clear List content; the implementation's 10 px card gap (21 px to the content) is tighter, not looser. Kept.

#### Tests
- `npm run check` (app): **PASS** — all prior contracts + the new visual-a11y contract (26/26).
- `npm run build` (app): **PASS** — 699–758 ms.
- `node scripts/qa-session-08.mjs`: **PASS — 137/137** runtime checks incl. the full contrast audit (both themes, recorded in `test-results.json`).
- `node scripts/qa-session-03.mjs` … `-07.mjs` (regression): **PASS — 156/156, 108/108, 51/51, 98/98, 69/69** on the fixed build.
- The not-redesigned proof: **PASS** — the sidebar brand/nav zones, the Network card's head band and the Settings button pixel-identical (mean delta 0.000–0.001) to the committed Session 07 baselines, both themes.
- VLM gate: **overall PASS — 12 real runs in a single round, zero Critical/Major**: the mandatory full pass (idle + active × light + dark × wide + narrow: 9.5 / 9.3 / 9.5 / 9.2 / 8.7 / 9.6 / 9.3 / 9.1) plus the evidence runs (states 9.1, toast 9.5, hdpi 9.6, rings PASS); six Minor residuals carried to Session 09; `VLM-REVIEW-SESSION-08.md`.
- `cargo test --workspace`: not run — zero Rust files changed (Sessions 02–06 precedent); the recorded Session 07 baseline (194/0/12, exit 0) stands for the unchanged Rust tree.

### Session 07 — Open Folder and Clear List placement (2026-12-28)

#### Added
- **The eighth square's own backend command** (`app/src-tauri/src/commands.rs` + `main.rs` registration) — `open_default_folder`, the project's single planned backend addition (the Session 01 audit's promise): resolves the CONFIGURED default download directory (`settings.download_dir` — never a selected item's parent, never a category subfolder), applies the engine's own lazy-create convention for a missing folder (`ensure_download_dir` — the same `create_dir_all` a download's start performs; an uncreatable path is an honest error naming the folder), then hands the typed path to the same validated opener-plugin API every `open_*` command rides. No shell runs, no command string is built, and the UI passes no argument at all — there is nothing to inject. Four unit tests pin the pure edges (the configured-dir resolution, the unset guard, the lazy create, the honest-error form); `cargo test --workspace` re-established in this sandbox and run for the change: **194/0/12** (the Session 01 baseline 190 + the four new tests).
- **The wired, enabled eighth square** (`app/ui/index.html` + `main.ts` + `api.ts`): `#btn-q-folder` ships enabled (Session 03's present-but-honestly-disabled interim superseded); the click rides `call("open_default_folder")` so the backend's honest error strings surface as the standard error toast; `renderQueue` derives the state-carrying tooltip/accessible name from the settings payload (`Open the default download folder — C:\Users\you\Downloads`, the limiter/scheduler pattern) with the honest neutral fallback for the guarded unset case; no enablement state is derived — the command answers honestly itself.
- **The preview mirror + QA knobs** (`app/ui/src/mock.ts`, preview tooling only): `open_default_folder` records its resolved target on `window.__folderOpens` (the runtime QA asserts the CONFIGURED dir, never an item parent, and that the invoke carries no argument); `?folder=unset` seeds the guarded empty-dir state (the neutral tooltip + the guard's honest error on click); `?folder=gone` surfaces the uncreatable-path error. Nothing fakes an OS file-manager open.
- `tools/test_open_folder.cjs` — the Session 07 contract (part of `npm run check`): the command's shape and safety pins, the four unit tests, the bridge type, the enabled square, the wiring (never the per-item `open_folder`, no local mirror), the mirror + knobs, and the **Clear List regression matrix** (placement, quiet chip, resting disabled, the exact tooltip/aria, the click-time completed snapshot, the no-dialog default with `deleteFiles: false`, the Settings confirm toggle owning the delete-files box, the quiet CSS pair).
- QA tooling: `scripts/qa-session-07.mjs` (69 runtime checks: the real-click open + the no-argument invoke spy, keyboard/Tab order with Clear List right after Open Folder, both fallback knobs, the 20-check Clear List regression matrix incl. the real Settings-form confirm path, geometry both themes × wide/narrow), `scripts/s07-end-proof.mjs` (the objective divider/centering/geometry/breathing-room probe), `scripts/s07-divider-zoom.mjs` (the 2× divider evidence + the clean dialog re-capture), `scripts/vlm-session-07.mjs` + `-r2` + `-r2b`. Evidence: `qa/session-07/` (15 captures) and `qa/vlm/vlm-s07-*` (9 gate runs).

#### Changed
- **The Clear List divider's ink** (`styles.css`): a dedicated `--t-sep-ink` token per theme — the VLM gate's round-1 Major measured the old `--border-2` rule at ≈1.35:1 light / ≈1.65:1 dark on its backdrop (reading as whitespace); now **≈2.0:1 in both themes** (pixel-verified at native and 2×). Still a 1px hairline, never a bar.
- **The end block's alignment** (`styles.css`): `.t-end` rides the strip's 5px scrollbar gutter — the divider and the Clear List chip now share the squares' optical center (measured 2.5px low before, 0.0px after).
- **The strip's scroll affordance** (`styles.css`): Session 03's mask-image fade is retired for an overlay edge shade pinned at the strip's edge through the same `can-l`/`can-r` classes via `:has()`, `pointer-events: none`. The gate's finding, measured twice: the mask dissolved the clipped square's near-white surface into the near-white backdrop (~5/255 — invisible at the initial narrow state), and a tested inset-shadow alternative painted beneath the scrolled content. The shade reads over background AND clipped squares, in both themes and both scroll states.
- `tools/test_toolbar.cjs` — the two Session 03 interim pins (the honest-disabled square, the no-wiring note) and the mask pin superseded with documented notes; `app/package.json` wires the new contract into `npm run check`.

#### Tests
- `npm run check` (app): **PASS** — all prior contracts + the new open-folder/clear-list contract.
- `npm run build` (app): **PASS** — 703–759 ms.
- `node scripts/qa-session-07.mjs`: **PASS** — 69/69 runtime checks.
- `node scripts/qa-session-03.mjs` / `-04.mjs` / `-05.mjs` / `-06.mjs` (regression): **PASS** — 156/156, 108/108, 51/51, 98/98 on the fixed build.
- `cargo test --workspace` (SETUP-RUST-ENV.md recipe): **PASS — 194/0/12, exit 0** (the single Rust change verified; the first full run since Session 01's baseline).
- VLM gate: **overall PASS** — 9 real runs across 2 rounds + the closing study; round 1's two NEEDS-REVISION runs drove three measured fixes (the divider ink, the end alignment, the affordance), round 2 + the closing study returned PASS on all re-judged categories; `VLM-REVIEW-SESSION-07.md`.

### Session 06 — After Downloads power-action popover and safety (2026-12-28)

#### Added
- **The pure After Downloads state selector** (`app/ui/src/util.ts`): `afterChip(whenDone)` — the one state derivation every surface paints (the square's artwork variant, ring, label and tooltip/accessible name; the popover's checkmark; the QA), plus `AFTER_OPTIONS` — the locked three-option list (Do nothing / Shut down computer / Standby) with the pack artwork key and the stored value each option selects (`nothing`/`shutdown`/`sleep`, the backend's own `whenDone` vocabulary). The Settings-only fourth value `close` (Quit SwiftDL+) is honestly none of the three: neutral artwork, no popover checkmark, a truthful tooltip ("After downloads — quit SwiftDL+ (chosen in Settings)") — the popover stays three-option per the locked DECISIONS, the Settings segment stays four-value, and an explicit selection replaces it.
- **The three-option popover** (`app/ui/src/main.ts` + a generic `art` field on the shared menu): clicking the square opens the compact popover through the app's one shared menu machinery (anchored at the square's left edge just below it; Esc/arrows/Home/End/Enter + focus return), each row carrying the pack's own artwork (the neutral off glyph, the red shutdown power symbol, the orange standby crescent, theme-aware) with the checkmark right-aligned on the selected row. Selecting is an immediate setting change through the one `saveSettings` path (the setLimit precedent) — `set_settings` only. **The UI never executes, requests or fakes a power action**: firing stays the backend's completion-of-batch course alone (paused/queued/downloading block; failures park at the review gate; the one-shot reset consumes the selection back to nothing — pinned by the contract's source citations and the backend's own tests).
- **The stateful square** (`app/ui/src/styles.css` + `renderQueue`): Off/Do nothing keeps the plain neutral square — neutral monochrome artwork, **no dot, badge or accent** (the locked DECISIONS override the power board's orange-dot suggestion); Shutdown paints the pack's red power artwork plus the compact selected-state treatment on the destructive token (the hairline ring tints `--red` and the label follows — the app token, not the raw reference #DC4949); Standby paints the pack's orange crescent plus the amber ring + label (the #D99032 reference lives in the artwork; the token layer keeps the contrast-cleared amber pair). Surface neutral in all three states — never a fill, never wider; the tooltip and accessible name carry the selection ("After downloads — shut down computer" / "— standby" / "— do nothing"); the one-shot reset needs no UI code — the backend's settings event carries the consumed value and the square returns to Off on its own.
- **New QA knobs + the when-done course mirror** (`app/ui/src/mock.ts`, preview-backend tooling only): `?after=shutdown|standby|close` seeds the boot payload (the restart-restored-value path); `?afterfire=clean|blocked|review|standby` seeds the course fixtures (a tiny fast batch, a user-paused blocker, a corrupted-archive failure). `whenDoneStep()` mirrors the Rust manager's finish() block exactly — NotComplete leaves the selection armed, Review opens the gate once, Fire consumes the one-shot selection and pushes the settings payload; `resolve_when_done` gains the designed `proceed` (the acknowledge — fires only on a terminal batch) and `remove`-fires-at-completion. Nothing in the preview powers, closes or fakes anything OS-side; the fired kind is recorded for the QA (`window.__afterFires`).
- `tools/test_after_downloads.cjs` — the Session 06 contract (part of `npm run check`): the selector matrix incl. the honest `close` reading, the wiring (one derivation, the popover from `AFTER_OPTIONS`, the checkmark + artwork rows, selecting = `set_settings` only, no execution/timer/storage in the UI path), the no-parallel-state pins (the existing `Settings.whenDone`, the untouched 4-value segment, the backend's safety course pinned as the authority incl. the two `mem::replace` one-shot reset sites and power.rs's real per-OS calls), the stylesheet rules (tint + label only, no dimension/fill, the dotless Off markup), the mirror + knobs.
- QA tooling: `scripts/qa-session-06.mjs` (98 runtime checks: menu selection + keyboard, color states both themes, the seeded boots, the close reading, both-direction Settings sync, the blocked/one-shot/no-repeat course, the review gate's four resolutions, the countdown cancel/postpone with pause-ownership immunity and saved progress, the held fault), `scripts/s06-state-proof.mjs` (the objective 90×90/ring/label/artwork proof across all three states × both themes), `scripts/s06-narrow-proof.mjs` (the narrow-width scroll proof — the VLM disproof pair), the toast-surface evidence probes, `scripts/vlm-session-06.mjs` + `-r2`. Evidence: `qa/session-06/` (24 captures incl. the scrolled narrow disproof pair) and `qa/vlm/vlm-s06-*` (8 gate runs across 2 rounds + the studies).

#### Changed
- `#btn-q-after` opens its own popover instead of the Session 03 interim Settings→Queue shortcut (the interim wiring's contract assert superseded with a documented note in `tools/test_toolbar.cjs`, the Sessions 02–05 precedent); the Settings→Queue segment remains the second view of the same store, unchanged.
- The shared menu gained a generic `art` row field (the pack's theme-aware toolbar artwork at the menu-icon size) — the same capability `dot` already provides; every existing menu is unchanged.
- The preview mock's `resolve_when_done` now models the designed full resolution set (retry / remove / proceed / cancel) with the one-gate-at-a-time flag — preview tooling mirroring the designed Rust course (see the Discovered note below for the real backend's defect).

#### Discovered (documented, not fixed — out of the UI project's scope)
- **The review gate's resolutions are inert in the real backend**: `manager.rs`'s `when_done_review` flag is never armed — `finish()`'s Review arm emits `when-done-review` but never sets the flag, so `resolve_when_done`'s `take().is_none()` guard (M:2086) always early-returns and the dialog's Retry/Remove/Proceed/Cancel do nothing server-side. Traced to the original feature commit `3c9ef81`. The smallest safe reconciliation for the backend owner: arm the flag beside the Review emit (`g.when_done_review = Some(g.settings.when_done.clone());`). The pure core (`resolve_review`) is correct and unit-tested; the preview models the designed course; Session 09's real-app smoke pass should expect it.

#### Tests
- `npm run check` (app): **PASS** — 170/170 pre-existing contract asserts + all prior contracts + the new after-downloads contract.
- `npm run build` (app): **PASS** — 693–791 ms across the session's runs.
- `node scripts/qa-session-06.mjs`: **PASS** — 98/98 runtime checks.
- `node scripts/s06-state-proof.mjs`: **PASS** — geometry 90×90 across Off/Shutdown/Standby × both themes, ring tint + label + artwork only, surface identical, Off dotless.
- `node scripts/qa-session-03.mjs` / `-04.mjs` / `-05.mjs` (regression): **PASS** — 156/156, 108/108, 51/51.
- VLM gate: **overall PASS** — 8 real runs across 2 rounds (light 9.0, dark 9.8, popover 9.4, dialogs 9.0, close 9.0, headers 10/10, narrow-r2 10/10 after the objective disproof); `VLM-REVIEW-SESSION-06.md`.
- `cargo test --workspace`: not run — zero Rust files changed this session and cargo is not installed in this sandbox; the recorded Session 01 baseline (190/0/12, exit 0) remains the authoritative reference.

### Session 05 — Speed Limiter and Scheduler entry points (2026-12-28)

#### Added
- **The two pure entry-state selectors** (`app/ui/src/util.ts`): `limitChip(kib)` — the active/unlimited truth plus the one label form both surfaces paint ("No limit" / "≤ 5.00 MB/s", the app's own `bytes()` formatting) — and `scheduleChip(startAt, dailyStart, dailyEnd, now)` — armed while a schedule is actually configured (a still-pending start-at, the same `startAt > now` gate `queueView` holds, or a daily window with both times, the only shape the Settings save gate accepts), with the compact detail ("starts at 22:00", "daily window 22:00–06:00", or both joined). The Network card chip, the toolbar squares and the QA all read these — never a second derivation site (DECISIONS "Speed Limiter": sidebar and toolbar are two views of one source of truth).
- **The toolbar squares' compact selected-state** (`app/ui/src/styles.css` + `renderQueue`): when a limit is active the Speed Limiter square swaps its hairline ring's tint to the app's active-constraint amber (the same family `.limit.on` wears) and its label follows; when a schedule is armed the Scheduler square takes the waiting slate (`--q-waiting`, the family a closed schedule paints the queue's Waiting state) at a 60% mix. Same ring geometry, same surface, same artwork, same 90×90 box — never wider, never a fill; the resting (unlimited/unscheduled) state stays exactly the approved concept's plain neutral square.
- **State-carrying tooltips and accessible names** on both squares: "Speed limiter — ≤ 5.00 MB/s" / "Speed limiter — no limit"; "Scheduler — starts at 22:00" / "Scheduler — daily window 22:00–06:00" / "Scheduler — no schedule set". Unlimited is explicit — never a stale previous cap. The static markup carries the neutral forms until the first settings payload lands.
- **New QA knobs**: `?limit=<kib>` and `?sched=daily|startat|both` seed the boot settings payload the way a real restart restores the persisted Rust store (the UI half of the persistence proof; the knobs touch settings only, the established `?queue=` pattern).
- `tools/test_limiter_scheduler.cjs` — the Session 05 contract (part of `npm run check`): the limit matrix with the exact `bytes()` strings, the schedule matrix (incl. past start-at, one-sided windows, both together, the always-open degenerate), the gating-agreement pins with `queueView`, the wiring (both surfaces from the shared selectors, no second formatting site, no new command/timer/storage, the Session 03 entry surfaces unchanged), the no-parallel-state pins (existing Settings fields only, the one-sided save gate's exact error, the existing Custom surface), the stylesheet contract (tint + label only, no dimension/fill; neutral resting markup), the knobs.
- QA tooling: `scripts/qa-session-05.mjs` (51 runtime checks: the preset/custom/unlimited flows through real clicks on both surfaces, both-direction sync, the seeded-payload boot + no-local-mirror reload, the armed matrix, the schedule UI flows incl. the one-sided error, the keyboard path, the capped aggregate), `scripts/s05-onstate-proof.mjs` (the objective 90×90/ring/label proof). Evidence: `qa/session-05/` (16 captures incl. the shared popover open and both settings dialog alignments) and `qa/vlm/vlm-s05-*` (13 raw model runs across 4 rounds).

#### Changed
- `renderNav()` derives the Network card chip from the shared `limitChip` selector — the output is byte-identical to before ("≤ X/s" / "No limit", the `.on` amber tint), now provably the same string the toolbar paints; the old inline formatting site is retired.
- The preview mock's speed model (`app/ui/src/mock.ts`, preview-backend tooling only) now caps the aggregate honestly: the per-connection allowance fits the item's fair share of the cap across the tick's live segments, mirroring the Rust engine's authoritative cap. The VLM gate's round 1 found the preview reading 5.03–5.26 MB/s against the card's own "≤ 5.00 MB/s" chip; it now reads at or under the cap.
- `scripts/qa-session-04.mjs` — the scheduled-fixture exact-text assert is now deterministic: the expected "starts at" minute derives from the page's own boot stamp (with the one-boundary-minute tolerance) instead of a pre-run clock snapshot that could straddle a minute boundary (observed once at Session 04 gate re-verification; 108/108 since).

#### Fixed
- **The armed Scheduler ring was invisible next to the neutral ring** — the VLM gate's round 1 found the 45% slate mix indistinguishable from the neutral border tone (only the label carried the state) at wide and narrow widths; the ring now runs at a 60% mix (hover 70%), the same perceptual weight as the amber pair. Rounds 2–4 confirmed: "no width change, no background fill… round 1's indistinguishability is resolved."

#### Tests
- `npm run check` (app): **PASS** — 170/170 pre-existing contract asserts + browser-offer + icon-family + toolbar + queue-activity + the new limiter/scheduler contract.
- `npm run build` (app): **PASS** — 694–753 ms across the session's runs.
- `node scripts/qa-session-04.mjs`: **PASS** — 108/108 (deterministic after the flake fix).
- `node scripts/qa-session-05.mjs`: **PASS** — 51/51 runtime checks.
- `node scripts/s05-onstate-proof.mjs`: **PASS** — geometry locked 90×90 in both states and themes, ring tint + label color only.
- `cargo test --workspace`: not run — zero Rust files changed this session and cargo is not installed in this sandbox; the recorded Session 01 baseline (190/0/12, exit 0) remains the authoritative reference.

#### Visual QA
- The VLM gate executed with the real `z-ai vision` (GLM vision) model — 13 runs across 4 rounds plus 5 zoom-disproof studies; raw JSON in `qa/vlm/`. The gate drove the two real fixes above, after which the final rounds returned light-armed **PASS 9.3**, narrow **PASS 9.6**, Network card **PASS 9.8 "No Critical or Major deviations"** (the visible number pinned exactly at the cap), dark-armed **PASS 9.4 "No Critical or Major deviations"**, dialogs **PASS** (the app's own panels reused) and neutral-resting **PASS** (the concept's plain neutral squares preserved). The remaining flagged claims are each recorded with objective disproofs (the zoom-verified no-fill reading; the DOM-measured flush popover anchor; the concept's own popover artwork misattributed to the implementation; the locked `--q-waiting` token citation; the out-of-scope unchanged card with the pre-project baseline citation) or carried as documented residuals (the dark ring-contrast margin → Session 08). Full report: `VLM-REVIEW-SESSION-05.md`.

### Session 04 — Queue controls and the four-state activity indicator (2026-12-28)

#### Added
- **The four-state activity indicator** (`app/ui/src/util.ts` + `main.ts` + `styles.css` + `index.html`): the header chip beside the title now renders exactly the pack's four aggregate display states, driven by the new pure selectors — `activityOf()` applies the locked precedence (Downloading while any transfer actually transfers → Paused under the manual hold or when all eligible work is individually user-paused → Waiting for eligible queued work, the Download-later basket included → Idle otherwise) and `activityChip()` adds the four-state word plus the richer counts the queue-control spec pinned ("Downloading · 2 active · 1 waiting", "Paused · 0 active · 1 waiting · 1 paused", "Waiting · starts at 22:00", "Idle"). The indicator never infers Downloading from an unpaused queue — a merely running queue with nothing transferring reads Waiting; scheduled work never paints green; the honest transition words (Pausing…/Resuming…) ride the text while the dot follows the pure bucket (bytes still acknowledging their stop stay green). The live region announces the state word alone, only on change.
- **The indicator's own status palette**: `--q-downloading`/`--q-paused`/`--q-waiting` (light #168C50/#D99032/#64748B, dark #39B978/#E0A14B/#94A3B8) — the pack's design-tokens status pair, per-theme tuned, replacing the app's deep action-family green/amber on the chip's dots only (every other surface untouched). The VLM gate drove this: measurement found the approved concept's dot at rgb(2,192,93) and the board's status emerald at rgb(0,172,54) vs the old #287C4D.
- **The ~2 s calm ring**: `q-breathe` re-tuned to the pack's cycle — one soft emerald halo swelling to ~6 px while its alpha fades 40%→0, the core scaling only to 1.16, no opacity keyframes (a breath, never a blink), CSS transform/box-shadow only (never a JS timer); `prefers-reduced-motion` parks it at a static dot that keeps its state color.
- **New QA knobs**: `?queue=userpaused` (every download individually user-paused, no hold) and `?queue=failed` (terminal errors only) — the state-matrix rows the old knob set could not reach.
- `tools/test_queue_activity.cjs` — the Session 04 contract (part of `npm run check`): the 15-row state matrix (idle, one active, active+waiting, globally paused, individually paused, waiting-only, scheduled, failed-only, mixed), the precedence pins, the no-transfer never-Downloading sweep, the transition windows, the richer-text shapes, the queue-command enablement regression pins, the wiring contract (chip from `activityChip`, commands from `queueView`, the unchanged `runQueue()`/`start_queue`/`pause_queue`/`resume_queue` set, no JS timers), the stylesheet's four-marks-only contract, the knobs.
- QA tooling: `scripts/qa-session-04.mjs` (108 runtime checks: the matrix across 7 fixtures × both themes with the dot's computed token colors and animation properties, reduced-motion rest, the pause→resume→start command regression through real clicks with the user-paused row surviving), `scripts/s04-motion-proof.mjs` (the ring's objective motion pair + 4-frame cycle strip + RMS record), `scripts/vlm-session-04.mjs`/`-r2`/`-r3` (the gate runners). Evidence: `qa/session-04/` (21 images incl. the four states × light/dark, narrow active/idle, the labeled pixel-verified contact sheet, the motion pair) and `qa/vlm/vlm-s04-*` (10 raw model runs across 3 rounds).

#### Changed
- `renderQueue()` wires the chip from `activityChip` while `queueView` keeps owning the three queue commands' enablement and tooltips — the command paths (`runQueue()` → the three backend commands) are untouched, and the runtime QA drives them through real clicks (pause → resume → start on the later basket) against the mock that mirrors the Rust manager's pause-ownership semantics.
- The Session 14 clock glyph (Scheduled's mark) retired with the four-state lock — a closed schedule paints the Waiting bucket and its "starts at …" detail rides the text; the transition dot pulse (`q-pulse`) and the six-state chip classes (`.running`/`.scheduled`/`.pausing`/`.resuming`) retired the same way; the owner's sleeping grey "Z zz" stays the Idle mark (muted grey, static — the pack's own Idle reading).
- `tools/test_download_dialog.cjs` §18: the still-valid behavioral asserts kept verbatim; the superseded chip asserts (the clock element/hydration, the 1.6 s `.running` breathe, the transition pulse, the `view.word` live-region read) replaced with the Session 04 equivalents, each with a documented note — the Session 02/03 precedent. `tools/test_toolbar.cjs` §5's note updated (the four-state selector has landed).

#### Fixed
- **The individually-paused misreading**: a queue whose only work is individually user-paused (no hold) used to read "Idle" — the four-state selector reads it Paused ("Paused · 2 paused"), the honest aggregate for all-eligible-work-intentionally-parked (the pack precedence's clause 2b).

#### Tests
- `npm run check` (app): **PASS** — 170/170 pre-existing contract asserts + browser-offer + icon-family + toolbar + the new queue-activity contract.
- `npm run build` (app): **PASS** — 729–736 ms across the final runs.
- `node scripts/qa-session-04.mjs`: **PASS** — 108/108 runtime checks (the four-state matrix with exact chip texts, token-precise dot colors, the computed animation contract, the command ladder per fixture, the live-region announcements, reduced-motion rest with color retained, and the pause→resume→start command regression).
- `node scripts/s04-motion-proof.mjs`: **PASS** — the ring's phases differ measurably across a full cycle (pairwise RMS 2.3–11; core stable, halo swells and rests).
- `cargo test --workspace`: not run — zero Rust files changed this session (UI/tests/docs only) and cargo is not installed in this sandbox; the recorded Session 01 baseline (190/0/12, exit 0) remains the authoritative reference.

#### Visual QA
- The VLM gate executed with the real `z-ai vision` (GLM vision) model — 10 runs across three rounds; raw JSON in `qa/vlm/`. The gate drove one real fix (the status palette re-token above), after which round 3 returned **header band PASS 9.25/10 "No Critical or Major deviations"**, **four-state contact sheet PASS 9.5/10** (per-row verification all ✓, "dark genuinely retuned, not an inverted light theme"), and the full-window runs scored indicator truthfulness 10/10. The remaining flagged claims are each recorded with objective disproofs (impossible regions inside 48-px crops; the concept's own popover/footer artwork misattributed to the implementation; pixel-verified neutral Off artwork; the concept's illustrative sample numbers), locked-decision citations (manual-pause immunity — confirmed by the model once the rule was stated), or accepted residuals (disabled-surface contrast → Session 08). Full report: `VLM-REVIEW-SESSION-04.md`.

### Session 03 — Eight-button toolbar foundation (2026-12-28)

#### Added
- **The eight square actions** (`app/ui/index.html` + `styles.css`): New Download, Start Queue, Pause Queue, Resume Queue, Scheduler, Speed Limiter, After Downloads, Open Folder — in the locked order, one 90×90 px geometry (`--t-size`/`--t-radius`, radius 10) shared by all eight, the pack's theme-aware SVG artwork (30 px icon box) above a 12 px two-line label band, grouped by spacing alone (10 px intra-gap, 40 px group boundaries via `.t-gap` spacers), New Download the only filled emerald (the app's own CTA gradient family), the other seven on subtle neutral surfaces (hairline ring + 1 px lift, per-theme `--t-lift`) with the hover/pressed/disabled/focus ladder.
- **Clear List separate and quieter**: a small quiet chip (30 px, muted, thin ring, the pack's clear-list artwork) after a 1 px divider, pinned outside the strip so it stays visible at every width — never a ninth square; Session 14's confirm semantics unchanged.
- **The two-row header**: `.h-top` carries the title, the compact aggregate activity chip beside it (the four-state selector's slot — its pure Idle/Downloading/Paused/Waiting logic lands in Session 04), Search and the native window controls; the eight-action strip scrolls horizontally beneath it (`overflow-x: auto`, edge fades via `can-l`/`can-r` mask classes updated on scroll/resize/boot). The superseded ≥1650px one-row and ≤960px icon-only media queries are retired (MASTER-SPEC responsive rules supersede them).
- **Keyboard + tooltip contract**: the strip carries `role="toolbar"` with arrow/Home/End walking the enabled squares (disabled squares skipped, never removed), focus recenters the square inside the strip (`scrollIntoView`), tooltips on every action, accessible names on all controls, `aria-keyshortcuts` on New Download.
- **Toolbar artwork plumbing**: `toolbarArtPath(art, theme)` in `util.ts` (the `ftArtPath` sibling — theme-paired SVG paths, never an inversion) + `refreshToolbarArt()` at boot and on every `data-theme` flip (the Session 02 row-artwork pattern extended).
- **Wiring, existing actions only**: Scheduler and After Downloads open Settings→Queue (the existing schedule controls / "When all downloads finish" seg); Speed Limiter opens the same `limitEntries()` menu the Network card chip opens (one settings store); Open Folder ships present-but-disabled until Session 07's `open_default_folder` command — never a per-file open the pack rejects. Start/Pause/Resume keep the exact `runQueue()` command paths; Clear List keeps `askClearCompleted`.
- `tools/test_toolbar.cjs` — the toolbar contract (part of `npm run check`): DOM order/labels/aria/artwork keys, geometry tokens (88–92/radius 9–11), size parity by construction, state ladder, scroll + fade, wiring, forbidden-action list, the `?winctrls` knob.
- `?winctrls=1` mock knob — the QA capture path paints the native window controls into browser captures (the real shell always shows them; this sandbox cannot run the Tauri shell; the `?rows=filetypes` precedent).
- QA tooling: `scripts/qa-session-03.mjs` (156 runtime checks across 1600/1366/1100 × light/dark + the 11-capture set), `scripts/s03-pixel-proof.mjs` (objective pixel disproof pack), `scripts/s03-narrow-proof.mjs` (narrow geometry + the scrolled-to-end capture), `scripts/vlm-session-03.mjs` (the gate runner). Evidence: `qa/session-03/` (13 captures + geometry JSONs + `pixel-proof.txt` + `test-results.json`) and `qa/vlm/vlm-s03-*` (20 raw model runs across 3 rounds + the zoom disproof).

#### Changed
- `tools/test_download_dialog.cjs` §18: the block's still-valid behavioral asserts are kept verbatim (order, no-Stop-queue, tooltips, aria names, palette sync, authority-derived enablement, status colors, live region); the superseded geometry asserts (two-level wrap, 1650px single row, ≤960px icon-only, `.h-qsep`, `.q-btn` scale/color rules) are replaced with the Session 03 strip equivalents, each with a documented note — the Session 02 single-superseded-assert precedent, extended to the block the pack itself supersedes.
- The aggregate status chip moved from the toolbar row to the header title row (`.h-top`); its markup, states, live region and `renderQueue()` logic are unchanged — Session 04 replaces its internals with the four-state selector in this slot.

#### Fixed
- None beyond the above (no bug fixes).

#### Tests
- `npm run check` (app): **PASS** — 170/170 pre-existing contract asserts + browser-offer + icon-family + the new toolbar contract (order, geometry, parity, states, wiring, no forbidden actions).
- `npm run build` (app): **PASS** — 664–785 ms across the session's runs.
- `node scripts/qa-session-03.mjs`: **PASS** — 156/156 runtime checks: DOM order at every width/theme, all eight exactly 90.0×90.0 (parity by measurement), radius 10, New Download the sole gradient fill, artwork loads + serves the resolved theme, labels intact (≤2 lines, no spill), wide widths hold the row without scrolling (1600/1366), 1100 scrolls (and only then), zero page overflow, the last square scrolls fully into view with no clipped label, Clear List visible and outside the strip at every width, the chip on the title row before Search, tab order walks the enabled squares in DOM order, Enter activates (composer opens), ArrowRight/End walk + land correctly, focus recenters into the strip.
- `cargo test --workspace`: not run — zero Rust files changed this session (UI/tests/docs only) and cargo is not installed in this sandbox; the recorded Session 01 baseline (190/0/12, exit 0) remains the authoritative reference.

#### Visual QA
- The VLM gate executed with the real `z-ai vision` (GLM vision) model — 20 runs across three rounds plus the counted zoom-pair disproof; raw JSON in `qa/vlm/`. The gate drove four real fixes (grouping widened to the concept's 40 px rhythm; the scroll-edge fade affordance; Clear List's elev surface; the `?winctrls` capture knob), after which the crop-dark comparison returned **PASS 9.3/10 "No Critical or Major deviations"** and dark-full **PASS 8.7**. The remaining flagged claims are each recorded with objective disproofs (DOM 90.0×90.0 exact at three widths × two themes; the model's own 3× zoom count ~91×90 within band; the Off artwork's cool (138,151,165) strokes vs the "amber" claim; the impossible-popover region in a 162 px crop; the 23 px panel gap where "occlusion" was claimed) or with locked-decision citations (Resume Queue's state-driven disable; scroll-at-1100; Clear List pinned). Full report: `VLM-REVIEW-SESSION-03.md`.

### Session 02 — Custom icon integration and token mapping (2026-12-28)

#### Added
- `app/ui/public/icons/` — the pack's original icon family bundled byte-for-byte (184 assets): 96 file-type PNGs (12 categories × 512/256/128/64 × light/dark, RGBA verified), 66 toolbar PNGs (11 actions incl. the After-Downloads off/shutdown/standby variants and Clear List, × 256/128/64 × both themes), 22 theme-aware toolbar SVGs.
- `app/ui/public/icons/manifest.json` — the machine-readable asset map Sessions 03+ reference (paths, sizes, themes, usage notes); `app/ui/public/icons/README.md` — provenance/license note (original pack artwork; unmodified; no flatten/crop/tint).
- `tools/test_toolbar_icons.cjs` — the icon-family contract (part of `npm run check`): asset presence, byte-identity to the pack source, PNG RGBA + declared sizes, manifest↔disk agreement, `ftArtOf`/`ftArtPath` mapping table, renderer wiring, row-geometry lock, and dist verification when built.
- `?rows=filetypes` mock knob — the QA fixture rendering one row per artwork category (12 keys + a no-extension row) across all row states, for coverage captures.
- `docs/toolbar-refinement/qa/session-02/` — 10 captures (the 8 baseline-parameter shots: 1600×1000 & 1100×850 × light/dark × populated/idle, plus 2 artwork-coverage shots), the 7× zoom pair strip, the bundled-toolbar contact sheet, `capture-log.json` (incl. dev+prod asset-resolution results), `pixel-proof.txt`; `qa/vlm/vlm-s02-*.json` (7 real VLM runs) + `VLM-REVIEW-SESSION-02.md`.

#### Changed
- **Download rows now render the pack's dimensional file-type artwork** (the glossy folded-page transparent PNG family, 64 px export shown at 28 px inside the unchanged 34 px `.r-tile`, theme-aware with light/dark sets re-pointed live on theme flips). The mapping rides the existing classifier (`ftArtOf` in `util.ts`): the five one-to-one categories keep their pack counterparts, Documents/Other/custom rows refine by extension only where the mapping sheet draws the line (spreadsheet/presentation/text/data/font), everything uncertain falls back to the category icon, unknown → neutral Other. `.mp3` paints the purple Music artwork. Row geometry, typography and metadata layout untouched. No toolbar UI yet (Session 03).

#### Fixed
- None beyond the above (no bug fixes).

#### Tests
- `npm run check` (app): PASS — 170/170 pre-existing contract asserts + browser-offer contract + the new icon-family contract (184 assets byte-identical, RGBA, sized; mapping; renderer; geometry; dist carries all 186 icon files byte-identical when built).
- `npm run build` (app): PASS — 701–737 ms across the session's runs.
- Asset resolution: all 185 referenced paths return 200 and load with natural size 64×64 on BOTH the dev server (vite) and the production build; PNGs render at 24/28/32/34 px with no broken paths (capture script, results in `qa/session-02/capture-log.json`).
- Pixel proof: every rendered row tile (both fixtures, both themes — 44 tiles) matches the expected pack artwork (RMS 9–22 vs 53–199 for wrong categories) and serves the resolved theme's set (`qa/session-02/pixel-proof.txt`).
- `cargo test --workspace`: not run — no Rust changed this session (baseline on record: 190/0/12, exit 0).

#### Visual QA
- VLM gate executed with the real `z-ai vision` (GLM vision) model — 7 runs, raw JSON in `qa/vlm/`. Coverage runs PASS 9/10 (light + dark): "It is the atlas asset set, not a lookalike redraw… faithfully follows the approved concept artwork, not a generic interpretation." Populated dark PASS (conditional satisfied by spec citation). The populated-light run's three Majors were each disproven with the 7× zoom pair check + byte-identity + the mapping sheet (details in `VLM-REVIEW-SESSION-02.md`). Toolbar bundling runs PASS 8/10 (light atlas) with the dark-atlas run's notes traced to the atlas preview's own gaps, not the bundle. Residuals documented: glyph micro-detail at the locked 28 px row size; rtf→document per the mapping sheet.

### Session 01 — Repository audit, architecture map and baseline (2026-12-28)

#### Added
- `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/` — the v2.1.0 implementation pack extracted (234 files: specs, 9-session plan, QA gates, custom icon family); source ZIP preserved at repository root.
- `docs/toolbar-refinement/SESSION-01-AUDIT.md` — full audit and implementation map (exact file paths, reusable functions, capability gaps, tests, risks, session dependencies).
- `docs/toolbar-refinement/PROGRESS.md`, this feature changelog, `VLM-REVIEW-SESSION-01.md`.
- `docs/toolbar-refinement/qa/baseline/` — 8 baseline captures (1600×1000 & 1100×850 × light/dark × populated/idle-empty) + `capture-log.json`; `qa/vlm/` raw VLM evidence.

#### Changed
- Nothing in product code (audit-only session; the download engine, queue semantics and all existing surfaces untouched).

#### Fixed
- None (no code changes).

#### Tests
- `npm run check` (app): PASS — 170/170 contract asserts (filetypes, download dialog, torrent modal, browser offer) + type-check.
- `npm run build` (app): PASS — 769 ms.
- `cargo test --workspace`: results recorded in `SESSION-01-AUDIT.md` §6 / `PROGRESS.md`.

#### Visual QA
- Baseline VLM review executed with a real vision model (`z-ai vision`): light vs `APPROVED-POPULATED-LIGHT.png` and dark vs the dark component board; verdict NEEDS-REVISION (expected — nothing implemented yet); existing shell confirmed structurally compatible with the approved target; no pass claimed. Pack asset artwork verified (dimensional glossy folded-page PNGs; Music = purple).
