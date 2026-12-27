# Toolbar Refinement Feature Changelog

Feature-level changelog for the SwiftDL+ Toolbar Refinement project, kept here
so the root `CHANGELOG.md` continues to carry product changes only (repo
convention: `CONTRIBUTING.md` — root changelog gets product entries under
**Unreleased** as each session ships user-visible changes). Follows Keep a
Changelog.

## [Unreleased] — Toolbar refinement

### Session 02 — Custom icon integration and token mapping (2026-12-28)

#### Added
- `app/ui/public/icons/` — the pack's original icon family bundled byte-for-byte (184 assets): 96 file-type PNGs (12 categories × 512/256/128/64 × light/dark, RGBA verified), 66 toolbar PNGs (11 actions incl. the After-Downloads off/shutdown/standby variants and Clear List, × 256/128/64 × both themes), 22 theme-aware toolbar SVGs.
- `app/ui/public/icons/manifest.json` — the machine-readable asset map Sessions 03+ reference (paths, sizes, themes, usage notes); `app/ui/public/icons/README.md` — provenance/license note (original pack artwork; unmodified; no flatten/crop/tint).
- `tools/test_toolbar_icons.cjs` — the icon-family contract (part of `npm run check`): asset presence, byte-identity to the pack source, PNG RGBA + declared sizes, manifest↔disk agreement, `ftArtOf`/`ftArtPath` mapping table, renderer wiring, row-geometry lock, and dist verification when built.
- `?rows=filetypes` mock knob — the QA fixture rendering one row per artwork category (12 keys + a no-extension row) across all row states, for coverage captures.
- `docs/toolbar-refinement/qa/session-02/` — 10 captures (the 8 baseline-parameter shots: 1600×1000 & 1100×850 × light/dark × populated/idle, plus 2 artwork-coverage shots), the 7× zoom pair strip, the bundled-toolbar contact sheet, `capture-log.json` (incl. dev+prod asset-resolution results), `pixel-proof.txt`; `qa/vlm/vlm-s02-*.json` (7 real VLM runs) + `VLM-REVIEW-SESSION-02.md`.

#### Changed
- **Download rows now render the pack's dimensional file-type artwork** (the glossy folded-page transparent PNG family, 64 px export shown at 28 px inside the unchanged 34 px `.r-tile`, theme-aware with light/dark sets re-pointed live on theme flips). The mapping rides the existing classifier (`ftArtOf` in `util.ts`): the five one-to-one categories keep their pack counterparts, Documents/Other/custom rows refine by extension only where the mapping sheet draws the line (spreadsheet/presentation/text/data/font), everything uncertain falls back to the category icon, unknown → neutral Other. `.mp3` paints the purple Music artwork. Row geometry, typography and metadata layout untouched. No toolbar UI yet (Session 03).

#### Fixed
- None beyond the above (no bug fixes).

#### Tests
- `npm run check` (app): PASS — 170/170 pre-existing contract asserts + browser-offer contract + the new icon-family contract (184 assets byte-identical, RGBA, sized; mapping; renderer; geometry; dist carries all 186 icon files byte-identical when built).
- `npm run build` (app): PASS — 701–737 ms across the session's runs.
- Asset resolution: all 185 referenced paths return 200 and load with natural size 64×64 on BOTH the dev server (vite) and the production build; PNGs render at 24/28/32/34 px with no broken paths (capture script, results in `qa/session-02/capture-log.json`).
- Pixel proof: every rendered row tile (both fixtures, both themes — 44 tiles) matches the expected pack artwork (RMS 9–22 vs 53–199 for wrong categories) and serves the resolved theme's set (`qa/session-02/pixel-proof.txt`).
- `cargo test --workspace`: not run — no Rust changed this session (baseline on record: 190/0/12, exit 0).

#### Visual QA
- VLM gate executed with the real `z-ai vision` (GLM vision) model — 7 runs, raw JSON in `qa/vlm/`. Coverage runs PASS 9/10 (light + dark): "It is the atlas asset set, not a lookalike redraw… faithfully follows the approved concept artwork, not a generic interpretation." Populated dark PASS (conditional satisfied by spec citation). The populated-light run's three Majors were each disproven with the 7× zoom pair check + byte-identity + the mapping sheet (details in `VLM-REVIEW-SESSION-02.md`). Toolbar bundling runs PASS 8/10 (light atlas) with the dark-atlas run's notes traced to the atlas preview's own gaps, not the bundle. Residuals documented: glyph micro-detail at the locked 28 px row size; rtf→document per the mapping sheet.

### Session 01 — Repository audit, architecture map and baseline (2026-12-28)

#### Added
- `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/` — the v2.1.0 implementation pack extracted (234 files: specs, 9-session plan, QA gates, custom icon family); source ZIP preserved at repository root.
- `docs/toolbar-refinement/SESSION-01-AUDIT.md` — full audit and implementation map (exact file paths, reusable functions, capability gaps, tests, risks, session dependencies).
- `docs/toolbar-refinement/PROGRESS.md`, this feature changelog, `VLM-REVIEW-SESSION-01.md`.
- `docs/toolbar-refinement/qa/baseline/` — 8 baseline captures (1600×1000 & 1100×850 × light/dark × populated/idle-empty) + `capture-log.json`; `qa/vlm/` raw VLM evidence.

#### Changed
- Nothing in product code (audit-only session; the download engine, queue semantics and all existing surfaces untouched).

#### Fixed
- None (no code changes).

#### Tests
- `npm run check` (app): PASS — 170/170 contract asserts (filetypes, download dialog, torrent modal, browser offer) + type-check.
- `npm run build` (app): PASS — 769 ms.
- `cargo test --workspace`: results recorded in `SESSION-01-AUDIT.md` §6 / `PROGRESS.md`.

#### Visual QA
- Baseline VLM review executed with a real vision model (`z-ai vision`): light vs `APPROVED-POPULATED-LIGHT.png` and dark vs the dark component board; verdict NEEDS-REVISION (expected — nothing implemented yet); existing shell confirmed structurally compatible with the approved target; no pass claimed. Pack asset artwork verified (dimensional glossy folded-page PNGs; Music = purple).
