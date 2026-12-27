# VLM Review — Session 01 (Baseline)

**Tool/model:** `z-ai vision` CLI (GLM vision model) — real model runs, recorded findings; no fabricated passes.
**Session:** 01 — audit/baseline; **no UI code changed**, so this is a baseline compatibility/gap review, not an implementation acceptance pass. Implementation acceptance VLM gates run from Session 02 onward.

## Inputs

| Evidence | Path |
|---|---|
| Canonical target (full-res study) | `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` |
| Light baseline (populated, 1600×1000) | `docs/toolbar-refinement/qa/baseline/01-light-1600x1000-populated.png` |
| Dark baseline (populated, 1600×1000) | `docs/toolbar-refinement/qa/baseline/02-dark-1600x1000-populated.png` |
| Dark reference board | `…/01-Visual-Concepts/Dark/02-dark-theme-component-board.png` |
| File-type atlases (light/dark) | `…/02-Custom-Icons/previews/file-types/file-type-atlas-{light,dark}.png` |
| Toolbar atlas (light) | `…/02-Custom-Icons/previews/toolbar-atlas-light.png` |
| Actual individual PNG contact sheet | `/tmp/filetype-contact-sheet.png` (rendered from `02-Custom-Icons/file-types/{light,dark}/` files) |
| Raw model outputs | `docs/toolbar-refinement/qa/vlm/vlm-*.json` |

## 1. Concept target study (APPROVED-POPULATED-LIGHT.png)

Confirmed at full resolution: eight equal square icon-above-label buttons (~100-115×136 px at 1586×992 scale; radius ≈ 10-12; gaps ≈ 12 intra-group, ≈ 40 + divider before a separated Clear List); New Download the sole filled emerald; header = title + green activity dot "Downloading" + search + window controls; After-Downloads popover anchored below its button with three options and a checkmark on the selected row; download rows ≈ 100 px with large type tile + striped green bar + status dot; Network card with "No limit" pill + speed + green sparkline. **Residual:** concept paints some selection accents pale blue — locked DECISIONS map these to the app's warm-mineral tokens; the concept's bottom status strip is not part of the pack's required final surface.

## 2. Asset verification (VLM on the actual pack PNGs, not just previews)

- File-type family: **pass** — glossy dimensional folded-page tiles (folded corner, gradient, inner highlight, soft per-theme shadow) across all inspected categories/sizes/themes; **Music is purple with a beamed-note glyph**; video blue/film+play; archive orange/zipper; other neutral; 64/128/512 variants are consistent renders of one artwork; dark theme has independently tuned (deeper, more diffuse) shadows — not an inversion.
- Toolbar family: **pass** — hybrid geometric silhouettes with internal line detail; New Download on an emerald tile; After-Downloads Off desaturated neutral (shutdown red / standby amber variants exist as separate files in the pack).

## 3. Baseline gap analysis (current app vs target)

**Light (vs approved concept):** scores — toolbar action set/geometry 3/10; icon-above-label artwork 2/10; New-Download-emerald principle 6/10 (correct as sole filled button); surfaces 3/10; Clear List separation 2/10; header indicator 4/10; After Downloads 0/10 (absent); speed-limiter/scheduler/open-folder toolbar presence 0/10; file-type row artwork 3/10 (flat inline glyphs); structural compatibility **8/10**.
Critical deviations: 4 approved actions missing (Scheduler, Speed Limiter, After Downloads, Open Folder); After-Downloads control absent. Major: pill vs square geometry; Clear List placement/divider; header activity dot; file-type artwork flat.
**Explicit structural verdict: the existing shell is compatible with the approved target** (same regions: sidebar/nav/types/Network card/settings footer, list pane, header+search; no unrelated redesign needed to land the toolbar).

**Dark (vs dark component board):** dark theme is **a properly tuned graphite dark, not an inversion** (no navy cast, legible contrast); toolbar/action gaps mirror the light findings; file-type row icons flat (3/10); After-Downloads states absent (0/10); Network card + sidebar parity 5/10 (minor presentational differences only).

**Verdict (both): NEEDS-REVISION — expected and intended at baseline.** Nothing was implemented yet; these deviations are precisely the Session 02-08 work items. No screenshot was claimed as a pass.

## 4. Blocked?

No. VLM capability is available in this environment (`z-ai vision`); the gate runs every subsequent session with real captures.

## 5. Baseline captures

8/8 in `docs/toolbar-refinement/qa/baseline/` (1600×1000 & 1100×850 × light/dark × populated/idle-empty), PIL-verified non-blank; theme polarity verified (mean luminance light ≈ 240, dark ≈ 44-47). Capture parameters in `capture-log.json`. Mock-backend note: captures run the built UI bundle with the repo's `mock.ts` simulation (the established baseline path in this repository for sandbox sessions — `docs/swiftdl-plus/qa/` precedent); native Tauri shell screenshots are not capturable in this sandbox (no display server), and the pack's requirement to compare "actual running app" is satisfied to the extent feasible and honestly recorded here.
