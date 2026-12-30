# Bundled icon assets (toolbar glass icon pack v5.0.0)

Two families live here, from two sources of truth.

## Toolbar — the premium 3D glass icon pack (v5.0.0)

**Provenance.** The nine toolbar squares wear the project owner's own
3D glass family, supplied as `download_manager_icon_pack_alpha.zip`
(preserved at the repository root): 18 individually transparent RGBA
PNGs — nine actions × a light export and a dark export, each theme tuned
on its own surface (never an inversion). They are vendored byte-for-byte
at `assets/swiftdl-plus/toolbar-icons-v3/` and bundled byte-for-byte here:
no re-encode, no crop, no stretch, no filter, no tint, no flattening. The
alpha channel, the glass shading, the 12 px of transparent padding around
every silhouette and badge and every color as authored — the emerald New
Download arrow with its plus badge, the standalone green Start play, the
orange pause bars, the grey ring-and-play of Resume, the blue calendar
header and clock badge of the Scheduler, the grey-and-orange gauge of the
Speed Limiter, the red-orange monitor with its **neutral grey** clock of
After Downloads, the folder with its quieter green arrow, and the trash
with its red X badge — are exactly as supplied. The pack's master sheet
(`all-icons-light-and-dark.png`) is a preview only: vendored under
`previews/`, never bundled, never a toolbar asset.

- `toolbar/light/`, `toolbar/dark/` — the nine PNGs per theme, named by
  the pack's own action names: `new-download` (New Download), `start-queue`
  (Start Queue), `pause-queue` (Pause Queue), `resume-queue` (Resume
  Queue), `scheduler` (Scheduler), `speed-limit` (Speed Limiter),
  `after-download` (After Downloads), `open-downloads-folder` (Open
  Folder), `clear-list` (Clear List).
- `toolbar/svg/` — the After-Downloads **popover's** three option marks
  (`after-nothing`, `after-downloads-shutdown`, `after-downloads-standby`),
  the earlier custom hybrid family's theme-baked SVGs
  (`assets/swiftdl-plus/toolbar-icons-v2/`), kept because they tell the
  three options apart by meaning — the glass pack ships one After-Download
  artwork and no per-option marks. They never appear on a toolbar square.

**License / usage.** Original SwiftDL+ artwork supplied by the project
owner for this application. Use as supplied: do not substitute flat SVGs,
icon fonts, generic icon-library glyphs or emoji for these assets, do not
recolour, filter, invert, crop or flatten them, and do not seat them on a
background — the toolbar family's rule is the supplied artwork itself.

## File types — the owner's original artwork (unchanged)

**Provenance.** Every file under `file-types/` is copied
byte-for-byte, unmodified from the project owner's original artwork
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
`MASTER-SPEC.md` — the file-type family keeps the pack's rules). The video
category adds a **thumbnail placeholder** (`file-types/video-thumb.svg`,
one theme-neutral 16:9 SVG) that the row renderer shows in place of the
document-style glyph — the approved concept's video tile.

## Layout

| Path | Contents |
|---|---|
| `file-types/light/`, `file-types/dark/` | 96 transparent PNGs — 12 categories (`video music document image archive program spreadsheet presentation text data font other`) × 4 sizes (512 / 256 / 128 / 64). The **256 px file is the base name** (`music.png`); other sizes are suffixed (`music-512.png`, `music-128.png`, `music-64.png`). |
| `file-types/video-thumb.svg` | The video row's 16:9 thumbnail placeholder (one theme-neutral SVG, v2.2 correction). |
| `toolbar/light/`, `toolbar/dark/` | 18 transparent RGBA PNGs — the glass pack's nine actions × light/dark, its own landscape exports (≈206–222 × 170–189 px, 12 px transparent padding, real alpha). |
| `toolbar/svg/` | 6 theme-baked SVGs — the After-Downloads popover's three option marks × light/dark (the custom hybrid family, v2). |
| `manifest.json` | Machine-readable map of every path (v5.0.0), with the glass pack's per-file SHA-256 and the archive's own. |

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
- **Toolbar squares** render the resolved theme's glass PNG in a fixed
  square art box — `--t-art`: 60 CSS px on the ≤1200 px window step, 72 px
  on the mid step, 88 px on the wide step (twice v0.13.22, the owner's
  "100 % bigger") — fitted with
  `object-fit: contain`: the artwork keeps its own aspect ratio, the nine
  icons share one width across the tiles and each sits centred, while the
  PNGs' own 12 px padding keeps every silhouette and badge clear. The
  light/dark pair is chosen by `toolbarArtPath(art, theme)` and re-pointed
  by `refreshToolbarArt` (`app/ui/src/util.ts`, `main.ts`) at module start,
  at boot and on every `data-theme` change — the existing theme
  architecture (`theme.ts`, the `localStorage` choice), nothing parallel;
  a dark cold start never paints a light icon. The After-Downloads square
  wears the single `after-download` file in every state (its ring tint,
  label, tooltip and the popover's checkmark carry the state). The
  After-Downloads popover's three option rows render the SVG marks at 28 px.

## Verification

`tools/test_toolbar_icons.cjs` (part of `npm run check`) asserts, on every
run: the 96 file-type PNGs are byte-identical to the pack source and RGBA
at their declared size; the 18 toolbar PNGs are byte-identical to the
vendored glass pack and match the manifest's pinned SHA-256, RGBA, light and
dark distinct files, the master sheet absent from the bundle; the 6 popover
marks are byte-identical to the vendored v2 source; the manifest agrees
with the disk; the squares' markup, the resolver, the theme refresh and the
contain-fit carry the contract; and — when `app/dist/` has been built — the
production bundle carries the same files.
