# SwiftDL+ — Progress

Multi-session implementation of the approved SwiftDL+ experience. Source
of truth for requirements: the implementation kit at
`swiftdl-plus-implementation-kit-v2.zip` (extracted reference copy kept in
the repo root alongside this documentation). Session log below; decisions
in `DECISIONS.md`, test evidence in `TEST-RESULTS.md`, visual evidence in
`VLM-RESULTS.md`.

## Current state

- **Branch:** `main` (repository has no feature-branch/PR convention; the
  owner's commits push directly to `main`. SwiftDL+ work will also go to
  `main` to match that convention — see DECISIONS.md #1.)
- **HEAD at session start:** `5bb3b1e` ("Add files via upload" — the kit ZIP)
- **Session 0.1 status:** COMPLETE (audit, mapping, baseline, screenshots)
- **Next session:** 1.1 — Design tokens and theme architecture

## Phase / session status

| Phase | Session | Status |
|---|---|---|
| 0 Baseline | 0.1 Audit & baseline | **Complete** — this commit |
| 1 Design foundation | 1.1 Tokens & theme architecture | Not started (next) |
| 1 Design foundation | 1.2 SwiftDL+ brand integration | Not started — asset-gated (Bundle A) for icon |
| 2 Dashboard | 2.1 Nav, sections, grouping | Not started |
| 2 Dashboard | 2.2 Row layout & interactions | Not started |
| 3 Progress & detail | 3.1 Wide progress component | Not started |
| 3 Progress & detail | 3.2 Metrics & detail page | Not started |
| 4 New Download dialog | 4.1 Dialog layout & visibility | Not started (much already true; verify + polish) |
| 5 Categories & search | 5.1 Category icon/color system | Not started — final icons asset-gated (Bundle A) |
| 5 Categories & search | 5.2 Search & organization | Not started |
| 6 Network & empty states | 6.1 Network widget | Not started |
| 6 Network & empty states | 6.2 Empty states | Not started |
| 7 Context menus | 7.1 Context menu & hover actions | Not started |
| 8 Notifications | 8.1 Settings & system integration | Not started |
| 8 Notifications | 8.2 Event routing & dedup | Not started |
| 9 Sounds | 9.1 Sound playback infrastructure | Not started — final audio asset-gated (Bundle B) |
| 9 Sounds | 9.2 Integrate final five sounds | Not started — asset-gated (Bundle B) |
| 10 Final QA | 10.1/10.2/10.3 | Not started |

## Session 0.1 — Audit and baseline (2026-12-11)

**Scope:** git/CI audit, architecture and UI mapping, icon pipeline
identification, baseline screenshots light+dark, pre-change test run,
progress-file scaffolding. No behavior changes (exit gate requires it).

**Completed:**

1. **Git audit.** Clean worktree on `main`, up to date with `origin/main`.
   History: file-type-gate project sessions (SESSION-NOTES.md), the
   UI-refresh project (docs/ui-refresh/…, sessions through "two-tone icons
   for music and programs", release 0.8.0 published), and the kit upload
   `5bb3b1e`. CI (`.github/workflows/ci.yml`): Linux `cargo test
   --workspace` + `cargo build -p swiftdl-app` + the three Node test
   scripts + UI build; macOS `cargo check -p swiftdl-app`.
2. **Architecture map** (details in DECISIONS.md §Architecture map).
3. **Icon pipeline identified.** Original vector: `app/icon.svg` =
   `app/ui/public/logo.svg` — dark rounded square (vertical gradient
   #2e3036→#16171b), four white rounded vertical strokes (two long, two
   short), white downward chevron. Platform exports: `app/src-tauri/icons/`
   (PNG ladder incl. Windows Store Square logos, icon.ico, icon.icns,
   icon.png). Tauri bundle icon list in `tauri.conf.json`. Tray uses the
   same icon via `main.rs` build_tray.
4. **Baseline screenshots** (mock backend via `npm run dev` + headless
   Chromium, viewport 1120×700 = the app's default window): light/dark main
   window, light/dark New Download composer, light/dark Settings →
   General, light command palette, dark context menu on a row. Stored in
   `qa/baseline/`. All verified non-blank via pixel histogram.
5. **Pre-change tests** (all green — see TEST-RESULTS.md): `npm run build`,
   `npm run check` (tsc + filetypes + dialog-contract tests),
   `tools/test_extension.cjs`, `cargo test --workspace` (91 tests: 77 app +
   14 engine; 11 ignored are Windows-specific registry tests).

**Key findings that shape the coming sessions:**

- The repo already contains a *completed* UI-refresh project that
  implemented much of the previous spec (graphite dark/warm light themes,
  green primary, dialog visibility contract, two-tone category icon
  family). SwiftDL+ builds on top of it; the palette is close but not
  identical to the SwiftDL+ kit values (see DECISIONS.md #3).
- The current main-window rows use a narrow (~100 px) progress bar in the
  right-hand metadata column — the kit's "wide, dominant progress bar" is
  Phase 3 work and is the biggest visible delta.
- There are two download-entry UIs: the main-window composer
  (`dlg-add` in main.ts, chips layout) and the per-download "New download"
  window (`download.ts` confirmView, field-row layout). Both must satisfy
  the visibility contract (only Mirrors + SHA-256 collapsed); only
  download.ts is covered by the existing test.
- Notifications today: `notify_on_complete` setting (single toggle) +
  `tauri-plugin-notification` used from `manager.rs` on completion,
  archive-unpack events, link-replacement, and all-finished. No sounds, no
  started/paused/resumed/failed events, no per-event dedup logic, no
  independent sound toggle. Phase 8/9 design must fit this shape.
- No app-crate test currently covers notifications; 11 ignored tests are
  Windows-only (registry/launch-agent).

**Risks / blockers:** none blocking Session 1.1. Sandbox limitations
documented in TEST-RESULTS.md (no display for real Tauri runtime; app-crate
tests need a local sysroot for GTK/WebKit; disk pressure from target/).

## Remaining work

Per phase table above. The immediate next session is 1.1 (design tokens
and theme architecture) — asset-independent.
