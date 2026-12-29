# Bundled icon assets (toolbar icons v3.0.0)

Two families live here, from two sources of truth.

## Toolbar — the standard icon pack (Session 10, v3.0.0)

**Provenance.** `toolbar/svg/` is **Material Symbols Rounded (fill1)** —
vendored from Google's
[material-design-icons](https://github.com/google/material-design-icons)
(Apache-2.0) and baked with the app's per-theme inks. The byte-identical
source of truth, the glyph mapping table and the upstream license live at
`assets/swiftdl-plus/toolbar-icons-v1/` (build:
`node scripts/build-toolbar-icons-v1.mjs`). The custom toolbar artwork of
the toolbar-refinement pack (and its 66 PNG exports — nothing referenced
them, the SVGs serve every surface at 15–30 CSS px) was retired by the
owner's QA round on v0.13.18: "the icons are very low quality and ugly —
we can enjoy from an standard pack of icons". The approved visual concept
(`docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/01-Visual-Concepts/`) draws
its toolbar in filled Material-style glyphs, which is exactly this pack.

- `toolbar/svg/` — 22 theme-baked SVGs, named `{light,dark}-<action>.svg`
  (11 actions: the eight approved actions with After Downloads as its
  three state variants `after-downloads-{off,shutdown,standby}`, plus
  `clear-list`).

## File types — the owner's original artwork (unchanged)

**Provenance.** Every file under `file-types/` is copied
**byte-for-byte, unmodified** from the project owner's original artwork
in `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/02-Custom-Icons/`
(extracted from `SWIFTDL-TOOLBAR-REFINEMENT-IMPLEMENTATION-PACK-v2.1.zip`,
preserved at the repository root). Nothing here is re-encoded, cropped,
tinted or flattened: the RGBA alpha channel, folded-corner silhouette,
gloss and the separately tuned light/dark soft-shadow treatments are
exactly as authored.

**License / usage.** Original SwiftDL+ artwork supplied by the project
owner for this application. Use as-is; do not substitute flat SVGs, icon
fonts, generic icon-library glyphs or emoji for these assets, and do not
flatten them onto a background (pack `MASTER-AGENT-RULES.md`,
`MASTER-SPEC.md` — the file-type family keeps the pack's rules; the
toolbar family's equivalent rule is now the vendored standard pack).

## Layout

| Path | Contents |
|---|---|
| `file-types/light/`, `file-types/dark/` | 96 transparent PNGs — 12 categories (`video music document image archive program spreadsheet presentation text data font other`) × 4 sizes (512 / 256 / 128 / 64). The **256 px file is the base name** (`music.png`); other sizes are suffixed (`music-512.png`, `music-128.png`, `music-64.png`). |
| `toolbar/svg/` | 22 theme-baked Material Symbols Rounded SVGs, named `{light,dark}-<action>.svg` (Session 10's standard pack; no PNG exports — the SVGs serve every surface). |
| `manifest.json` | Machine-readable map of every path (v3.0.0). |

## How the app uses them

- **Download rows** render the **64 px** file-type PNG (pack README rule 4:
  compact list rows) at 28 CSS px inside the unchanged 34 px `.r-tile`,
  theme-aware. The artwork key is `ftArtOf(category, filename)` and the path
  is `ftArtPath(art, theme)` in `app/ui/src/util.ts` — both exported and
  contract-tested (`tools/test_toolbar_icons.cjs`, run by `npm run check`).
  The mapping rides the **existing** classifier: the 7 row categories map
  to their pack counterparts, and the five sub-artwork keys
  (spreadsheet / presentation / text / data / font) refine Documents and
  Other rows by extension only where the classifier's own extension lists
  already draw that line; anything uncertain falls back to the category
  icon (pack `FILE-TYPE-ICON-MAPPING.md` rules).
- **Toolbar squares** (and the Clear List chip, and the After-Downloads
  popover) render the theme-baked SVG at 30 CSS px default / 24 px on the
  ≤920px compact ladder, theme-aware via `toolbarArtPath(art, theme)` +
  `refreshToolbarArt` (`app/ui/src/util.ts`, `main.ts`).

## Verification

`tools/test_toolbar_icons.cjs` (part of `npm run check`) asserts, on every
run: the 22 toolbar SVGs are byte-identical to the vendored standard pack
and carry the Material Symbols fill1 shape; all 96 file-type PNGs exist,
are byte-identical to the pack source and RGBA at their declared size; the
manifest agrees with the disk; and — when `app/dist/` has been built — the
production bundle carries the same files.
