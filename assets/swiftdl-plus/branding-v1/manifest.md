# SwiftDL+ Branding Assets v1

## App icon
- Source: `branding/swiftdl-plus-icon.svg`
- Canvas/viewBox: 1024 × 1024.
- Composition: four rounded vertical strokes above a downward-pointing chevron, preserving the supplied SwiftDL reference orientation. Not rotated or mirrored.
- Accent: emerald/mint horizontal motion trails enter horizontally from the LEFT, visibly to the left of the mark.
- PNG master: `branding/swiftdl-plus-icon-1024.png`.

## Category icon family
- Seven SVGs in `categories/`: video, music, programs, compressed, documents, images, other.
- Each uses a 24 × 24 viewBox, rounded linework and transparent background.
- Colors: Video #9B78E8; Music #D96AA8; Programs #4F91E8; Compressed #D9A441; Documents #43B99A; Images/Pictures #E58A55; Other #9299A3.
- Raster previews at 64 and 128 px are in `exports/categories/`.

## Platform exports
- `exports/tauri/`: 32x32.png, 128x128.png, 128x128@2x.png, 512x512.png, icon.png, icon.ico, and icon.icns if supported by the raster exporter.
- `exports/windows-store/`: Square logo PNGs at 30, 44, 50, 71, 89, 107, 142, 150, 284, 310 and 1240 px.
- `previews/`: light/dark app-icon and category-icon sheets for VLM review.

## Licensing / provenance
The original SwiftDL icon reference was supplied by the project owner. The new vector treatment and category icon artwork in this bundle were authored for SwiftDL+. The app-mark remains a derivative of the upstream SwiftDL visual identity. The upstream repository license has not been independently cleared here; the project owner must verify applicable permissions before redistribution/release. No third-party font, stock image or external icon pack is included.

## Integration instructions
Treat SVGs as source of truth. Before copying, compare the repository's existing Tauri icon pipeline and exact expected paths; do not overwrite unrelated platform assets. Keep internal application identifiers unchanged. Verify at 16, 24, 32, 48, 64, 128, 256 and 512 px. Confirm the four strokes and downward chevron remain recognizable. Apply category colors consistently across sidebar, rows, filters and detail surfaces. Generate any additional pipeline-specific exports from SVG and document them in the changelog.
