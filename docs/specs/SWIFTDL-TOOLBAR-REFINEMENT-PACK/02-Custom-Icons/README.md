# SwiftDL+ Custom Icon Assets

## File-type icons — corrected premium artwork

The file-type icon family has been replaced with the dimensional, glossy, folded-corner artwork shown in the approved style reference and the matching asset atlas. These are **not** the earlier flat line-symbol placeholders.

- `file-types/light/` — transparent PNGs with light-theme shadow treatment.
- `file-types/dark/` — transparent PNGs with dark-theme shadow treatment.
- `previews/file-types/` — exact visual atlases of the individual PNG files in each theme.
- `file-types/source-artwork/` — generated master sheet and user-provided style reference.

Each category has 512, 256, 128 and 64 px exports:
`video`, `music`, `document`, `image`, `archive`, `program`, `spreadsheet`, `presentation`, `text`, `data`, `font`, `other`.

**The 256 px filename is the base filename** (for example `music.png`). Other sizes use suffixes (`music-512.png`, `music-128.png`, `music-64.png`).

Use the PNG artwork for file rows/cards. Keep transparency; do not flatten the images onto a theme background. The light/dark versions have separately tuned soft shadows. The colored icon face remains consistent across themes so category recognition is stable.

### File type mapping

- Music: `.mp3`, `.wav`, `.flac`, `.aac`, `.m4a`, `.ogg`
- Video: `.mp4`, `.m4v`, `.mov`, `.mkv`, `.avi`, `.webm`
- Archive: `.zip`, `.rar`, `.7z`, `.tar`, `.gz`, `.bz2`
- Program: `.exe`, `.msi`, `.app`, `.dmg`, `.deb`, `.rpm`, `.bin`
- Spreadsheet: `.xls`, `.xlsx`, `.csv`, `.ods`
- Presentation: `.ppt`, `.pptx`, `.key`, `.odp`
- Image: `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.bmp`, `.tif`, `.tiff`
- Document: `.pdf`, `.doc`, `.docx`, `.odt`
- Text: `.txt`, `.md`, `.log`, `.rtf`
- Data: `.json`, `.xml`, `.yaml`, `.yml`, `.db`, `.sqlite`
- Font: `.ttf`, `.otf`, `.woff`, `.woff2`
- Other: unknown or unclassified file types

The existing repository classifier remains authoritative. Session 01 must reconcile the mapping against actual code and must not regress categories already supported.

## Toolbar icons

`toolbar/light/` and `toolbar/dark/` contain the theme-specific toolbar PNG assets. `toolbar/svg/` contains their scalable SVG sources. The semantic After Downloads states are separate: Off (neutral), Shutdown (red), Standby (orange). Clear List is a separate secondary action.

## Canonical usage rules

1. File-type icons: use the supplied 3D transparent PNGs; do not replace them with generic icon fonts, emoji, flat SVGs, or hand-redrawn approximations.
2. Toolbar controls: use the supplied toolbar SVG artwork where the UI pipeline supports SVG; otherwise use the matching PNG.
3. Preserve the file-type icon aspect ratio and transparent padding. Do not crop off the folded corner or soft shadow.
4. Choose 64 px for compact list rows, 128 px for standard rows, 256 px for detail/large previews, and 512 px for high-DPI or scaling contexts.
5. The asset manifest is authoritative for paths and category names.
