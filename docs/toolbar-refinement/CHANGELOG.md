# Toolbar Refinement Feature Changelog

Feature-level changelog for the SwiftDL+ Toolbar Refinement project, kept here
so the root `CHANGELOG.md` continues to carry product changes only (repo
convention: `CONTRIBUTING.md` — root changelog gets product entries under
**Unreleased** as each session ships user-visible changes). Follows Keep a
Changelog.

## [Unreleased] — Toolbar refinement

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
