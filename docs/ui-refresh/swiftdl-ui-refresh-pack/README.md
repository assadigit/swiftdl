# SwiftDL UI Refresh Pack

Contents:
- `SWIFTDL-UI-REFRESH-SPEC.md`: updated implementation-ready UI/UX specification.
- `icons/light/`: transparent category icon PNGs for light surfaces.
- `icons/dark/`: transparent category icon PNGs for dark surfaces.
- `icons-preview.png`: preview of both icon variants on warm light and neutral graphite dark surfaces.
- `generated-icon-strip-reference.png`: original generated five-icon strip.

Important dialog rule: Advanced options contains **only Mirrors and SHA-256**. Address, file size, resumability, connection count, editable Category selector, and Save-to destination remain visible when Advanced options is collapsed.

The dark palette is neutral graphite, not dark green. The Start download action remains green in both themes.

The PNGs are reference/usable raster assets. For best production quality, recreate them as SVGs using the same geometry so the app can use theme-aware strokes and scale cleanly.
