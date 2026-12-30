# SwiftDL+ Toolbar Icons v3 — the premium 3D glass icon pack

**Installed by:** the toolbar glass icon pack (v5.0.0 of the bundled
icon set) · **Source:** `download_manager_icon_pack_alpha.zip` (the
project owner's supplied artwork, preserved at the repository root; its
own note is kept verbatim as `README.txt` here) · **License:** original
SwiftDL+ artwork supplied by the project owner (the project's own)

## What this family is

Eighteen individually transparent RGBA PNGs — nine toolbar actions × a
light-mode export and a dark-mode export — in the 3D glass treatment:
a white/light (or charcoal/dark) rounded-square container, a saturated
sculpted glyph, and a small badge where the action calls for one. Every
file carries real alpha and a baked-in 12 px of transparent padding on
all four sides, so the silhouettes, shadows and badges stay clear on any
surface. **Nothing here is re-encoded, cropped, recoloured, filtered or
regenerated** — the bytes are the ZIP's.

| Action (key) | File | Visual |
|---|---|---|
| New Download (`new-download`) | `light/new-download.png` · `dark/new-download.png` | bright green download arrow, green circular badge with a white plus (the primary green) |
| Start Queue (`start-queue`) | `…/start-queue.png` | standalone green play triangle — no ring, no badge |
| Pause Queue (`pause-queue`) | `…/pause-queue.png` | two vertical orange/yellow pause bars |
| Resume Queue (`resume-queue`) | `…/resume-queue.png` | grey/blue-grey clockwise circular arrow with a green play inside it |
| Scheduler (`scheduler`) | `…/scheduler.png` | blue calendar header and mounting accents, neutral date squares, blue clock badge |
| Speed Limit (`speed-limit`) | `…/speed-limit.png` | gauge: grey-blue left, orange-red right, red needle and hub |
| After Download (`after-download`) | `…/after-download.png` | monitor with a red-orange screen and power symbol, **neutral grey** clock badge (never blue), stand underneath |
| Open Downloads Folder (`open-downloads-folder`) | `…/open-downloads-folder.png` | layered folder with tabs, a quieter green arrow up-right, no badge |
| Clear List (`clear-list`) | `…/clear-list.png` | trash bin, red circular badge with a white X |

**Start vs. Resume** is the critical pair: Start is the bare green play;
Resume is the green play *inside* the circular arrow. They are never
interchangeable.

## The system

- **Native sizes:** landscape, ≈206–222 × 170–189 px per file (each file
  its own crop; the manifest records every size). **Not square** — render
  with `object-fit: contain` (the app does) or an equivalent
  aspect-preserving fit; never `cover`, never a forced square stretch.
- **Transparency:** 8-bit RGBA; bodies sit at alpha 253–254, the
  anti-aliased edges and glass shadows carry the soft alpha, and the
  fully transparent pixels hide no color. Never flattened onto a
  background.
- **Themes:** `light/` and `dark/` are separately tuned exports of the
  same forms for the app's `#FAF9F4` (light) and `#2B2B2B` (dark)
  surfaces. Light mode serves `light/`, dark mode serves `dark/` —
  never an inverted or filtered light icon in dark mode.
- **Outputs:** `light/<key>.png`, `dark/<key>.png` — 18 files,
  byte-identical to the app's bundled copies under
  `app/ui/public/icons/toolbar/{light,dark}/` (`tools/test_toolbar_icons.cjs`
  pins the identity and the SHA-256 recorded in `manifest.json` on every
  check).

## Previews

`previews/all-icons-light-and-dark.png` — the pack's master sheet (light
rows above dark rows). **A preview only**: it is not bundled and never a
toolbar asset.

## How the earlier family was replaced

The v2 custom hybrid family (`toolbar-icons-v2/`, 24 theme-baked 64-grid
SVGs) dressed the squares from the v2.2 visual-fidelity correction
(Session 11) until this pack. The owner supplied the glass pack as the
squares' new artwork; its nine files replace the squares' SVGs. Three of
the v2 SVGs per theme — `after-nothing`, `after-downloads-shutdown`,
`after-downloads-standby` — stay in service as the After-Downloads
popover's option marks (the glass pack ships one After-Download artwork
and no per-option marks), so the v2 directory remains their source of
truth.

## Integration notes

- The After-Downloads square wears the one `after-download` artwork in
  every state; the app's ring tint, label colour, tooltip and the
  popover's checkmark carry the state — the pack has no state variants
  and none were invented.
- Each file's own 12 px transparent padding is the only padding; the
  app adds no background, shadow or border of its own behind them.
- The pack's `README.txt` is kept as supplied for provenance.
