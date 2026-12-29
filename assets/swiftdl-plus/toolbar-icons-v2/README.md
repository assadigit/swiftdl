# SwiftDL+ Toolbar Icons v2 — the corrected custom hybrid family

**Installed by:** the v2.2 visual-fidelity correction (Session 11) ·
**Build:** `node scripts/build-toolbar-icons-v2.mjs` (deterministic, offline)
**License:** original SwiftDL+ artwork (the project's own)

## What this family is

The approved populated concept
(`docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png`)
draws the toolbar in a custom HYBRID language — bold filled silhouettes
balanced with outlined structure on one optical box with one stroke
weight. This family is authored to that concept:

| Action | Silhouette | Treatment |
|---|---|---|
| New Download | an arrow landing in a tray | filled arrow (white), outlined tray |
| Start Queue | a speaker (bar + cone) | filled |
| Pause Queue | two bars | filled |
| Resume Queue | a ring around a play | outlined ring, filled play |
| Scheduler | a calendar with a clock badge | outlined calendar, filled badge |
| Speed Limiter | a gauge (arc, needle, hub) | outlined arc, filled hub |
| After Downloads (Off) | a power ring | outlined |
| After Downloads (Shutdown) | the power ring, red | outlined |
| After Downloads (Standby) | a crescent, orange | filled |
| Do nothing (`after-nothing`, the popover row) | a prohibit ring | outlined |
| Open Folder | an open folder | filled (quiet back tab, silhouette front) |
| Clear List | a trash can | outlined |

## The system

- **Grid:** 64 × 64, one 48 px optical box centred at (32, 32).
- **Stroke weights:** 5.5 for silhouettes, 4 for inner details (the
  rounded-corner fills ride 2.5–3); round caps and joins everywhere.
- **Inks per theme:** light — silhouette `#26384E`, detail `#6C7D91`;
  dark — silhouette `#E4EAF1`, detail `#9EADBE`; the on-emerald white
  `#FFFFFF`; the state colors shutdown `#DC4949` (dark `#E0605A`) and
  standby `#D99032` (dark `#E6A040`). Never an inversion: each theme's
  set is tuned on its own surface.
- **Outputs:** `svg/{light,dark}-<action>.svg` — 24 files, byte-identical
  to the app's bundled copies under `app/ui/public/icons/toolbar/svg/`
  (`tools/test_toolbar_icons.cjs` pins the identity on every check).

## Why the earlier families were replaced

- The original pack artwork (toolbar-refinement pack v2.1.0) shared the
  direction but drifted on four silhouettes (Start / Pause / Resume /
  Open Folder) and mixed 2.5–5.0 stroke widths.
- Session 10 substituted Material Symbols Rounded (a generic library,
  Apache-2.0). The v2.2 brief rules out swapping one generic icon library
  for another and asks for the concept's custom direction — this family.

## Previews

`previews/toolbar-atlas-{light,dark}.png` — rendered from the exact SVGs
at the toolbar's 44 px render size (the app's own squares) and at 2×.
