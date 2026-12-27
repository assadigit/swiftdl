# Bundled icon assets (toolbar-refinement pack v2.1.0)

**Provenance.** Every file under this directory is copied **byte-for-byte,
unmodified** from the project owner's original artwork in
`docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/02-Custom-Icons/` (extracted from
`SWIFTDL-TOOLBAR-REFINEMENT-IMPLEMENTATION-PACK-v2.1.zip`, preserved at the
repository root). Nothing here is re-encoded, cropped, tinted or flattened:
the RGBA alpha channel, folded-corner silhouette, gloss and the separately
tuned light/dark soft-shadow treatments are exactly as authored.

**License / usage.** Original SwiftDL+ artwork supplied by the project owner
for this application. Use as-is; do not substitute flat SVGs, icon fonts,
generic icon-library glyphs or emoji for these assets, and do not flatten
them onto a background (pack `MASTER-AGENT-RULES.md`, `MASTER-SPEC.md`).

## Layout

| Path | Contents |
|---|---|
| `file-types/light/`, `file-types/dark/` | 96 transparent PNGs — 12 categories (`video music document image archive program spreadsheet presentation text data font other`) × 4 sizes (512 / 256 / 128 / 64). The **256 px file is the base name** (`music.png`); other sizes are suffixed (`music-512.png`, `music-128.png`, `music-64.png`). |
| `toolbar/light/`, `toolbar/dark/` | 66 PNGs — 11 toolbar actions (the eight approved actions, with After Downloads as its three state variants `after-downloads-{off,shutdown,standby}`, plus `clear-list`) × 3 sizes (256 base / 128 / 64). |
| `toolbar/svg/` | 22 theme-aware SVG sources, named `{light,dark}-<action>.svg`. |
| `manifest.json` | Machine-readable map of every path (Sessions 03+ reference). |

## How the app uses them (Session 02 state)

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
- **Toolbar assets** are bundled + manifest'd only in this session; the
  toolbar UI lands in Session 03 (`04-Implementation-Sessions/SESSION-PLAN.md`).

## Verification

`tools/test_toolbar_icons.cjs` (part of `npm run check`) asserts, on every
run: all 184 files exist, are byte-identical to the pack source, every PNG
is RGBA at its declared size, and — when `app/dist/` has been built — the
production bundle carries the same files.
