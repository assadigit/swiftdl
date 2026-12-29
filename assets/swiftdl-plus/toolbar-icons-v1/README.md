# SwiftDL+ Toolbar Icons v1 — Material Symbols Rounded (fill1)

The toolbar artwork family introduced by Toolbar-refinement Session 10
(2026-12-29), replacing the implementation pack's custom artwork (the
owner's QA round on v0.13.18: "the icons are very low quality and ugly —
we can enjoy from a standard pack of icons"). The approved visual concept
(`docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/01-Visual-Concepts/`) draws
its toolbar in filled Material-style glyphs, so the standard pack is
**Material Symbols Rounded, fill1, 24 px design grid** — the `svg/`
directory here is the byte-identical source of truth the icon contract
(`tools/test_toolbar_icons.cjs`) pins.

## Provenance

- Upstream: <https://github.com/google/material-design-icons>
  (`symbols/web/<glyph>/materialsymbolsrounded/<glyph>_fill1_24px.svg`,
  fetched 2026-12-29; cached verbatim under `upstream/`).
- License: Apache-2.0 (`LICENSE` here, upstream's own copy).
- Build: `node scripts/build-toolbar-icons-v1.mjs` (idempotent; `--refetch`
  re-pulls the upstream glyphs, then re-bakes `svg/` and the app copies).

## The mapping (11 actions → glyphs)

| Action | Glyph | Light ink | Dark ink |
| --- | --- | --- | --- |
| new-download | `download` | #FFFFFF (on the emerald card) | #FFFFFF |
| start-queue | `play_arrow` | #26384E | #E4EAF1 |
| pause-queue | `pause` | #26384E | #E4EAF1 |
| resume-queue | `play_circle` | #26384E | #E4EAF1 |
| scheduler | `calendar_clock` | #26384E | #E4EAF1 |
| speed-limiter | `speed` | #26384E | #E4EAF1 |
| after-downloads-off | `power_settings_new` | #26384E | #E4EAF1 |
| after-downloads-shutdown | `power_settings_new` | #DC4949 (the state red) | #DC4949 |
| after-downloads-standby | `bedtime` | #D99032 (the state amber) | #D99032 |
| open-folder | `folder_open` | #26384E | #E4EAF1 |
| clear-list | `delete_sweep` | #26384E | #E4EAF1 |

The ink recipe carries over unchanged from the retired family (the
per-theme slate ink, white on the emerald primary, the two After-Downloads
state colors), so the squares' states keep their established colors — only
the silhouettes changed. The After-Downloads variants are recolors of the
one power glyph, exactly as before.

## What was retired

The custom artwork family (`docs/specs/…/02-Custom-Icons/` toolbar SVG +
the 66 toolbar PNG exports, 11 actions × {256,128,64} × light/dark) is
retired with this family: nothing referenced the PNG exports (the SVGs
serve every surface at 15–32 px), so they are removed rather than
regenerated. The file-type PNG family (rows, 96 files) is untouched —
it keeps its own contract.
