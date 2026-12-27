# File-Type Icon Mapping

The pack supplies distinct Light/Dark transparent PNG artwork for the following categories. These are premium dimensional folded-page icons, not flat line glyphs; the PNG artwork is canonical. This mapping is a proposal to reconcile against the repository's existing classifier in Session 01; existing product categories and behavior remain authoritative.

| Asset key | Display category | Common extensions / MIME hints |
|---|---|---|
| `video` | Video | `.mp4`, `.m4v`, `.mkv`, `.avi`, `.mov`, `.wmv`, `.webm`, `.mpeg`, `.mpg`, `.3gp`; `video/*` |
| `music` | Music | `.mp3`, `.wav`, `.flac`, `.aac`, `.m4a`, `.ogg`, `.opus`, `.wma`, `.aiff`; `audio/*` |
| `document` | Documents | `.pdf`, `.doc`, `.docx`, `.odt`, `.rtf`, `.epub`, `.pages` |
| `image` | Images | `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.bmp`, `.tif`, `.tiff`, `.svg`, `.heic`, `.avif`; `image/*` |
| `archive` | Compressed | `.zip`, `.rar`, `.7z`, `.tar`, `.gz`, `.bz2`, `.xz`, `.tgz`, `.zst`, `.cab`, `.iso` |
| `program` | Programs | `.exe`, `.msi`, `.msix`, `.appx`, `.bat`, `.cmd`, `.com`, `.scr`, `.deb`, `.rpm`, `.appimage` |
| `spreadsheet` | Spreadsheet (within Documents unless current UI has a separate category) | `.xls`, `.xlsx`, `.xlsm`, `.ods`, `.csv`, `.tsv` |
| `presentation` | Presentation (within Documents unless current UI has a separate category) | `.ppt`, `.pptx`, `.pptm`, `.odp`, `.key` |
| `text` | Text (within Documents unless current UI has a separate category) | `.txt`, `.md`, `.log`, `.json`, `.xml`, `.yaml`, `.yml`, `.ini`, `.toml`, `.csv` when not classified as spreadsheet |
| `data` | Data / database (within Other unless current UI has a separate category) | `.db`, `.sqlite`, `.sqlite3`, `.sql`, `.parquet`, `.avro`, `.orc` |
| `font` | Font (within Other unless current UI has a separate category) | `.ttf`, `.otf`, `.woff`, `.woff2`, `.eot` |
| `other` | Other | Unknown extensions, no extension, or unrecognized MIME type |

## Rules

- Normalize extensions case-insensitively and use the existing classifier's MIME/extension precedence.
- Do not break the current left-sidebar category model to expose extra categories solely because the icon pack has more icon types. Spreadsheet, presentation, text, data and font may remain subtypes of existing Documents/Other groups.
- When the existing classifier cannot distinguish a subtype reliably, fall back to the existing category icon rather than guessing from the filename.
- File type icon assets are separate from toolbar action icons. Do not use the Music icon as a generic document icon or the Other icon for known MP3/video/archive files.
- Preserve the current download-row layout and icon bounding box. The task is to improve the artwork, not redesign rows.
