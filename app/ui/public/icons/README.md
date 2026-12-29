# Bundled icon assets (toolbar icons v4.0.0)

Two families live here, from two sources of truth.

## Toolbar — the corrected custom hybrid family (v2.2 correction, v4.0.0)

**Provenance.** `toolbar/svg/` is **SwiftDL+'s own custom hybrid family**
(toolbar icons v2), authored to the approved populated concept by
`scripts/build-toolbar-icons-v2.mjs` and baked with the app's per-theme
inks. The byte-identical source of truth, the glyph table and the stroke
system live at `assets/swiftdl-plus/toolbar-icons-v2/`. The Session 10
Material Symbols vendor pack (a generic library) is retired by the v2.2
visual-fidelity correction: the concept's custom direction is the
requirement, and swapping one generic icon library for another is not.

- `toolbar/svg/` — 24 theme-baked SVGs, named `{light,dark}-<action>.svg`
  (12 actions: the eight approved actions with After Downloads as its
  three state variants `after-downloads-{off,shutdown,standby}`, the
  popover's `after-nothing` mark, plus `clear-list`).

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
toolbar family's equivalent rule is the v2 custom family). The video
category adds a **thumbnail placeholder** (`file-types/video-thumb.svg`,
one theme-neutral 16:9 SVG) that the row renderer shows in place of the
document-style glyph — the approved concept's video tile.

## Layout

| Path | Contents |
|---|---|
| `file-types/light/`, `file-types/dark/` | 96 transparent PNGs — 12 categories (`video music document image archive program spreadsheet presentation text data font other`) × 4 sizes (512 / 256 / 128 / 64). The **256 px file is the base name** (`music.png`); other sizes are suffixed (`music-512.png`, `music-128.png`, `music-64.png`). |
| `file-types/video-thumb.svg` | The video row's 16:9 thumbnail placeholder (one theme-neutral SVG, v2.2 correction). |
| `toolbar/svg/` | 24 theme-baked custom-family SVGs, named `{light,dark}-<action>.svg` (12 actions × 2 themes; no PNG exports — the SVGs serve every surface). |
| `manifest.json` | Machine-readable map of every path (v4.0.0). |

## How the app uses them

- **Download rows** render the **64 px** file-type PNG (pack README rule 4:
  compact list rows) at 34 CSS px inside the 40 px `.r-tile` (the 52 px tile
  column — the v2.2 correction's tile weight), theme-aware; a **video** row
  renders the 16:9 thumbnail placeholder (52 × 29) instead. The artwork key is `ftArtOf(category, filename)` and
  the path is `ftRowArtPath(art, theme)` in `app/ui/src/util.ts` — exported
  and contract-tested (`tools/test_toolbar_icons.cjs`, run by
  `npm run check`).
  The mapping rides the **existing** classifier: the 7 row categories map
  to their pack counterparts, and the five sub-artwork keys
  (spreadsheet / presentation / text / data / font) refine Documents and
  Other rows by extension only where the classifier's own extension lists
  already draw that line; anything uncertain falls back to the category
  icon (pack `FILE-TYPE-ICON-MAPPING.md` rules).
- **Toolbar squares** render the theme-baked SVG at 44 CSS px default
  (40 on the ≤1200px compact step); Clear List at 32 px and the
  After-Downloads popover rows at 26 px, theme-aware via
  `toolbarArtPath(art, theme)` + `refreshToolbarArt` (`app/ui/src/util.ts`,
  `main.ts`).

## Verification

`tools/test_toolbar_icons.cjs` (part of `npm run check`) asserts, on every
run: the 24 toolbar SVGs are byte-identical to the vendored v2 source and
carry the family's 64-grid shape, inks and stroke weights (never a
Material glyph); all 96 file-type PNGs exist, are byte-identical to the
pack source and RGBA at their declared size; the video thumbnail exists;
the manifest agrees with the disk; and — when `app/dist/` has been built —
the production bundle carries the same files.
