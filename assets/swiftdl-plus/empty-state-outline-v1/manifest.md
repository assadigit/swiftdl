# SwiftDL+ Empty-State Outline Assets v1

## Files

| File | Format | Size (px) | Notes |
|---|---|---|---|
| `swiftdl-empty-outline-light.png` | PNG RGBA | 1089 × 887 | light-theme illustration |
| `swiftdl-empty-outline-dark.png` | PNG RGBA | 1089 × 887 | dark-theme variant |
| `swiftdl-empty-outline-light.svg` | SVG (image-embedded) | viewBox 0 0 1089 887 | wraps the light PNG raster |
| `swiftdl-empty-outline-dark.svg` | SVG (image-embedded) | viewBox 0 0 1089 887 | wraps the dark PNG raster |

- Aspect ratio ≈ 1.23:1 (landscape-ish square).
- The SVG files embed the PNG rasters as base64 `<image>` elements —
  they are not true vectors; treat the PNGs as the source of truth.
- Both variants are full-bleed artwork on transparent background.

## Integration contract (Session 20)

- Copy `swiftdl-empty-outline-light.png` and
  `swiftdl-empty-outline-dark.png` into `app/ui/public/empty/`.
- Render in place of the `#empty-icon` tile for the dashboard "No
  downloads yet" state only, ≈140–160 px wide, decorative (`alt=""`).
- Theme variant selection follows the app's own rule: the
  `data-theme` attribute on `<html>` (with "system" resolving through
  `app/ui/src/theme.ts`'s media listener).
- The no-results empty state keeps its `searchOff` glyph; other
  per-view empty states keep their current tile+glyph.
- Do not recolor, crop, or upscale the artwork.
