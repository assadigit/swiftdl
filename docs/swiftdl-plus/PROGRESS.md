# SwiftDL+ — Progress

Multi-session implementation of the approved SwiftDL+ experience. Source
of truth for requirements: the implementation kit at
`swiftdl-plus-implementation-kit-v2.zip` (extracted reference copy kept in
the repo root alongside this documentation). Session log below; decisions
in `DECISIONS.md`, test evidence in `TEST-RESULTS.md`, visual evidence in
`VLM-RESULTS.md`.

## Current state

- **Branch:** `main` (repository has no feature-branch/PR convention; the
  owner's commits push directly to `main`. SwiftDL+ work also goes to
  `main` to match that convention — see DECISIONS.md #1.)
- **HEAD at session start:** `8ed2cec` ("feat(ui): SwiftDL+ design token
  foundation")
- **Session 0.1 status:** COMPLETE (audit, mapping, baseline, screenshots)
- **Session 1.1 status:** COMPLETE (design tokens aligned to the kit values,
  both themes verified; see Session 1.1 log below)
- **Session 1.2 status:** Part A COMPLETE (user-facing labels → SwiftDL+,
  both themes verified, tests/VLM green); **Part B (production icon)
  asset-blocked** — `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip` not uploaded;
  no fabricated icons. Icon integration resumes with Bundle A.
- **Next session:** 2.1 — Navigation, sections and grouping
  (asset-independent; may proceed while Bundle A is pending).

## Phase / session status

| Phase | Session | Status |
|---|---|---|
| 0 Baseline | 0.1 Audit & baseline | **Complete** |
| 1 Design foundation | 1.1 Tokens & theme architecture | **Complete** |
| 1 Design foundation | 1.2 SwiftDL+ brand integration | **Part A complete** (labels, this commit); Part B (icon) **asset-blocked** — Bundle A pending |
| 2 Dashboard | 2.1 Nav, sections, grouping | Not started (next) |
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

## Session 1.2 — SwiftDL+ user-facing brand integration (2026-12-12)

**Scope:** Part A (asset-independent, done): relabel every user-facing
"SwiftDL" → "SwiftDL+" on the audited surface map (DECISIONS.md #7),
leaving all internal identifiers, paths, contracts and attribution
untouched. Part B (production icon): asset-gated on Bundle A
(`SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip`), which was NOT present in the
repo root → stopped after Part A per ASSET-HANDOFF-AND-GATES.md §2; no
icon was fabricated or substituted.

**Completed (Part A):**

1. **Label conversion** — 11 files, 62 lines (full inventory in
   DECISIONS.md #11): `index.html` (title, sidebar brand, drop overlay,
   3 breadcrumbs, ~12 Settings strings, About heading, extension-guide
   copy), `download.html` (title + per-download window title bar),
   `main.ts` (delete-dialog ×2, composer idle, file-types summary,
   phone/AI dialogs, update banner), Rust `main.rs` (tray labels +
   tooltip, startup log), `mcp.rs` (serverInfo title/instructions, tool
   descriptions, result + error strings), `media.rs` / `metalink.rs` /
   `extract.rs` / `native_host.rs` (user-facing error strings),
   `remote.html` (web-remote title/brand/copy) + matching `rpc.rs` test
   assertion.
2. **Deliberately kept as "SwiftDL"** (with reasons, TEST-RESULTS.md
   table): tauri.conf productName/window title/bundle description,
   `%LOCALAPPDATA%\SwiftDL\extension`, mock install paths,
   native-messaging manifest + HOST_NAME, Windows registry progids,
   User-Agent + release asset names, `serverInfo.name "swiftdl"`,
   extension/ store listing, site/.github marketing, all comments.
   manager.rs notification titles carry no brand (OS supplies the app
   display name from the bundle).
3. **Verification:** `npm run build` ✓ (432 ms), `npm run check` ✓,
   `tools/test_extension.cjs` ✓, `cargo test --workspace` ✓ — 91 passed /
   0 failed / 11 ignored (identical to baseline; Rust files changed).
   Live-DOM exact-string checks on every converted surface; 12
   PIL-verified screenshots (light+dark × main/composer/Settings
   General/Settings About/palette/download-window); VLM review of all 10
   main captures — every Major claim refuted by objective evidence
   (DOM measurement, git history, pixel analysis), 0 confirmed defects,
   2 pre-existing items deferred to 10.2 (VLM-RESULTS.md Session 1.2).

**Known issues:** the About debug-log description is ellipsized —
pre-existing (measured pre-change 395 > 393 px), not flipped by the +1
char; deferred to Phase 10.2. Toast-bottom/palette-keycap spacing
observations also pre-existing (Phase 10.2 log).

**Risks / blockers:** Part B icon integration blocked on Bundle A upload
(owner action). Next session 2.1 needs no assets.

## Session 1.1 — Design tokens and theme architecture (2026-12-12)

**Scope:** align the semantic theme tokens in `app/ui/src/styles.css` to the
approved SwiftDL+ kit values (light verified, dark shifted), keep the
existing token names/structure, verify every redesigned surface in both
themes, and leave behavior (theme persistence/switching, zoom, engine,
identifiers, row layout, progress bar) untouched.

**Completed:**

1. **Token alignment** (mapping and split rationale in DECISIONS.md #10):
   dark surfaces to the kit graphite ladder — bg `#212121`, sidebar `#262626`,
   panel `#2B2B2B` (content card), elev `#303030` (dialogs/menus/toasts),
   group/input `#252525`, border `#414141`; dark text ramp `#ECECEC /
   #A5A5A5 / #999999 / #777777` (kit primary/secondary + documented AA split
   and kit muted); dark state colors — green `#36A765` (kit downloading
   green), amber `#E9A13A` (kit paused), red kept at the readable
   `#e0605a`; primary button `#287C4D` (kit primary action) in BOTH themes
   with hover `#237347`; light theme verified already matching the kit and
   unchanged except the green family (`#287C4D` family, kit primary). Light
   theme stays warm stone — verified.
2. **Source contract**: every literal hex now lives inside the two token
   blocks. The only exceptions (documented in DECISIONS.md #10): the native
   window-close hover (`#e5484d`/`#fff` platform convention), the
   always-white switch knob, and the select-chevron glyph inside a data-URI
   (mid-gray both themes). `.btn.danger`/`.btn.armed` labels tokenized to
   `--on-accent`.
3. **One VLM-driven in-scope fix**: the search field boundary moved from
   `--border` to the input-boundary token `--border-2` (VLM F-08, see
   VLM-RESULTS.md), matching `.sq-btn.bordered`/`.custom input` usage.
4. **Theme contract test updated** (`tools/test_download_dialog.cjs` §7):
   now asserts the kit palette (graphite ladder, kit greens/amber, warm
   stone light). The old assertions pinned the superseded UI-refresh values
   (DECISIONS.md #3). No other test needed changes.
5. **Verification** (details in TEST-RESULTS.md): `npm run build`,
   `npm run check`, `tools/test_extension.cjs`, `cargo test --workspace`
   (91 passed / 0 failed / 11 ignored Windows-only — identical to baseline;
   no Rust file changed). Objective pixel verification of every captured
   surface against the kit values in both themes (bg/sidebar/panel/elev/
   group/menu/scrim/drop card — all exact). 12 QA screenshots
   (main, composer, Settings, palette, context menu, drop overlay × light/
   dark) + PIL non-blank + VLM review with triage (2 VLM "Critical" claims
   refuted by live-DOM/pixel evidence; 1 finding fixed and rechecked).

**Known issues / a11y log** (recorded, deliberately not fixed here — see
DECISIONS.md #10 and VLM-RESULTS.md): dark `--faint #777777` at 3.16:1 on
panel for the quietest text (counts/placeholders) — mirrors the light
theme's pre-existing faint level (~3.0:1); light `--muted #737B72` (kit
secondary) at ~4.2:1 for 12px metadata (kit-specified value); light amber
`#b9780c` 3.4:1 and reds ~4.0–4.4:1 as small status text (pre-existing);
no `prefers-reduced-motion` guard app-wide yet (Phase 3.1/10.2). Deferred
VLM observations: group-header quietness + colored status icons (2.1),
sparkline area-fill weight (6.1), palette selected-row contrast (10.2),
disabled menu-item contrast (7.1).

**Risks / blockers:** none. Next session 1.2 text labels need no assets;
its icon integration part is asset-gated (Bundle A).

## Remaining work

Per phase table above. The immediate next session is 2.1 (Navigation,
sections and grouping — asset-independent; see NEXT-SESSION.md). The
pending asset lane: Bundle A `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip` for
the Session 1.2 Part B production icon (plus Phase 5.1 category icons);
Bundle B `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip` for Phase 9.2 sounds.
Asset-independent sessions continue while those are pending.
