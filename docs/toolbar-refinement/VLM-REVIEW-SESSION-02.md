# VLM Review — Session 02 (Custom icon integration and token mapping)

**Tool/model:** `z-ai vision` CLI (GLM vision model) — 7 real model runs, all
raw JSON saved under `docs/toolbar-refinement/qa/vlm/vlm-s02-*.json`. No
fabricated passes; the two NEEDS-REVISION verdicts and every flagged Major
are recorded below together with their resolution evidence.

**Session scope:** icon family bundling + file-type artwork substitution in
download rows; the toolbar UI itself is Session 03 (the old pill toolbar in
these screenshots is expected and correct).

## Inputs

| Evidence | Path |
|---|---|
| File-type atlas, light | `…/02-Custom-Icons/previews/file-types/file-type-atlas-light.png` |
| File-type atlas, dark | `…/02-Custom-Icons/previews/file-types/file-type-atlas-dark.png` |
| Toolbar atlas, light | `…/02-Custom-Icons/previews/toolbar-atlas-light.png` |
| Toolbar atlas, dark | `…/02-Custom-Icons/previews/toolbar-atlas-dark.png` |
| Populated captures (light/dark, 1600×1000) | `qa/session-02/01-…-populated.png`, `02-…-populated.png` |
| Artwork-coverage captures (`?rows=filetypes`, light/dark) | `qa/session-02/09-…-filetypes.png`, `10-…-filetypes.png` |
| Zoom pair strip (7×: app pixels vs pack artwork, all 13 rows) | `qa/session-02/zoom-check.png` |
| Bundled-toolbar contact sheet (rendered from the shipped files) | `qa/session-02/toolbar-bundled-contact-sheet.png` |

## Runs and verdicts

| # | Run | Verdict | Score |
|---|---|---|---|
| 1 | Populated light vs light atlas (`vlm-s02-light.json`) | **NEEDS-REVISION** — 3 Majors raised; **all three resolved as scale misreads / factually disproven** (see below) | 6–9/10 per check |
| 2 | 7× zoom pair check, every row's exact pixels vs the pack artwork (`vlm-s02-zoom.json`) | 12/13 pairs FAITHFUL; 1 legibility note (below) | — |
| 3 | Populated dark vs dark atlas (`vlm-s02-dark.json`) | **PASS** (conditional; condition already satisfied — see M-ISO) | 8–9/10 |
| 4 | Coverage light vs light atlas (`vlm-s02-coverage-light.json`) | **PASS** | 9/10 |
| 5 | Coverage dark vs dark atlas (`vlm-s02-coverage-dark.json`) | **PASS** | 9/10 |
| 6 | Bundled toolbar set vs light toolbar atlas (`vlm-s02-toolbar.json`) | **PASS** | 8/10 |
| 7 | Bundled toolbar set vs dark toolbar atlas (`vlm-s02-toolbar-dark.json`) | **NEEDS-REVISION** — on atlas-incompleteness grounds only (see T-1/T-2), not bundling defects | — |

## The light populated run's Majors — and their resolution

The run raised three Majors. Each was re-tested with a targeted 7× zoom pair
check (the exact rendered pixels, not a downscaled page view) plus the
byte-identity contract:

- **"ZIP/GZ/ISO rows use a generic download-arrow glyph, not the archive
  zipper" (M1)** — resolved: the zoom pair check (run 2) confirms
  `wallpaper-pack-aurora.zip → archive` is the SAME artwork as the pack's
  orange zipper tile; the objective pixel proof (below) shows the rendered
  archive tiles match the pack's `archive-64.png` at RMS 17–19 vs 93–199 for
  any wrong category. At 1600×1000 page scale the zipper glyph reads as a
  vertical mark — the misread the zoom check was built to settle.
- **"ISO should be the neutral Other tile" (M2)** — resolved against the
  spec: `03-Specification/FILE-TYPE-ICON-MAPPING.md`'s archive row lists
  `.iso` explicitly, and the app's authoritative classifier (`BUILT_IN`,
  `util.ts`) classifies `.iso` under Compressed. Both authorities agree:
  ISO → archive artwork. (The atlas image carries no extension lists, which
  is why the model could not know this.)
- **"Program tile overridden by per-file brand logos (VS Code logo)" (M3)**
  — resolved: the program artwork is a single fixed PNG, byte-identical to
  the pack source (contract test), and the zoom pair check confirms the
  `</>`+gear artwork. No per-file logo substitution exists in the code path
  (`ftArtOf` is category/extension-only).

## Objective pixel proof (companion to the VLM runs)

Every rendered row tile was cropped from real screenshots and compared with
the expected pack artwork (28 px render vs pack 64 px render, badge-free
window; control = the closest WRONG category):

- Coverage fixture (`?rows=filetypes`): 13/13 light + 13/13 dark — RMS 9–22
  vs controls 53–96. All OK.
- Populated fixture (default list incl. `.iso`, `.tar.gz`, `.flac`): 9/9
  light + 9/9 dark — RMS 12–21 vs controls 83–199. All OK.
- The `img.r-art` `src` was additionally asserted to serve the resolved
  theme's set (light pages serve `light/`, dark pages serve `dark/`), and
  `data-theme` was asserted to equal the emulated scheme.
- Evidence: `qa/session-02/pixel-proof.txt` (both fixture runs).

## Explicit fidelity question

Asked in every run: *"Does this faithfully follow the approved concept
artwork, or has it drifted into a generic interpretation?"*

- Coverage dark (run 5): *"It faithfully follows the approved concept
  artwork, not a generic interpretation. Hue mapping (including the
  easily-drifted purple Music and indigo Font), glyph identity (zipper,
  code+gear, pie+legend, network graph), and the folded-corner glossy
  language all carry over to row scale. It is the atlas asset set, not a
  lookalike redraw."* — PASS, 9/10, ~92% confidence.
- Coverage light (run 4): *"faithfully follows the approved concept
  artwork — hues, glyphs, folds, and light-theme rendering are a direct 1:1
  carry of the atlas, not a generic flat-icon reinterpretation."* — PASS,
  9/10, 92%.
- Populated dark (run 3): *"It faithfully follows the approved dark-theme
  atlas… this is not a generic flat-file-icon fallback."* — PASS
  (conditional), 82%.
- Populated light (run 1): flagged localized drift (M1–M3), all disproven
  as above; its own positive findings: MP3/purple 9/10 ("clearly the
  approved asset"), light-theme set 9/10, tile placement 8/10.
- Zoom pair check (run 2): 12/13 same-artwork + all 13 key choices correct.

## Toolbar bundling runs (Session 03 groundwork)

- Run 6 (vs light atlas): every action's geometry and internal detail
  matches; semantic tints correct (off neutral, shutdown red, standby amber);
  new-download emerald intact — PASS 8/10.
- Run 7 (vs dark atlas) raised two notes, both properties of the pack, not
  the bundling:
  - **T-1: the atlas images do not preview the shutdown/standby variants.**
    The pack's authoritative `asset-manifest.json` defines
    `after-downloads-shutdown` and `after-downloads-standby` as shipped
    files, and the bundled copies are byte-identical to them (contract
    test). The atlas preview is incomplete, not the asset set; Session 03
    will judge the variants at real UI size.
  - **T-2: "dark-64 renders read fainter than the atlas cells"** — the
    bundled files are the pack's own dark exports, byte-identical; the
    perceived weight delta is the atlas's larger render size. No re-tint is
    permitted (DECISIONS #39 spirit; artwork is canonical as authored).

## Residuals (accepted, documented)

1. **Glyph micro-detail at the locked row size.** At the unchanged 34 px
   tile (artwork displayed at 28 px), the smallest internal details of some
   artworks (the program tile's gear, the text tiles' fold) sit at or below
   legibility. The artwork itself is byte-identical to the canonical files;
   MASTER-SPEC forbids redrawing, and row geometry is locked. The pack's own
   README prescribes the 64 px export for compact rows — followed.
2. **Completed-row tiles read subtler** (shadow de-emphasis at row scale) —
   noted by the model itself as de-emphasis, not substitution.
3. **Status badge crowding on error rows** — pre-existing badge geometry,
   unchanged by design (row geometry lock); flagged only as a note.
4. **rtf keeps the document artwork** (not text) — the mapping sheet's text
   row does not list `.rtf`; the asset README's shorter list disagrees; the
   specification-level sheet was followed.

## Overall verdict

**PASS for Session 02's scope.** The file-type artwork gate is green: both
themes independently tuned and correctly served, all 12 categories + neutral
Other verified in-app, MP3 = purple Music confirmed by model runs and pixel
proof, dimensional glossy fidelity (fold, gradient, shadow, alpha) confirmed
at row scale, zero generic substitutions (byte-identity contract +
44 tile pixel checks + 7 model runs). Toolbar assets are bundled, manifest'd
and atlas-compared; their real-UI judgment belongs to Session 03, which is
exactly the pack's sequencing.
