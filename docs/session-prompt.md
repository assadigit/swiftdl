# Session kickoff — SwiftDL UI refresh (follow-up session)

You are resuming work on the **UI/UX refresh** for SwiftDL (fork:
`assadigit/swiftdl`). This prompt gives every new session its full context.
The repo is at `/home/z/my-project/swiftdl` (cloned, remote set, token below).

## 0. First five minutes of every session

1. `cd /home/z/my-project/swiftdl && git status && git log --oneline -8` — see
   where things stand. The sandbox recycles between sessions: if
   `/home/z/my-project/swiftdl` is missing, clone it again from
   `https://github.com/assadigit/swiftdl.git`.
2. Read, in this order:
   - `docs/SESSION-NOTES.md` → the section "# SwiftDL UI refresh — session log"
   - `docs/ui-refresh/swiftdl-ui-refresh-pack/SWIFTDL-UI-REFRESH-SPEC.md`
     (THE binding spec) and its README (owner corrections)
   - `CHANGELOG.md` → `[Unreleased]`
3. Health check: `cd app && npm install && npm run check` (tsc + fixture +
   dialog-contract tests), `node ../tools/test_extension.cjs`, `npm run
   build`. Rust (`cargo test --workspace`) could NOT run in the previous
   session's sandbox (no toolchain); run it here if available — the only Rust
   diff so far is two window constants in `app/src-tauri/src/windows.rs`.

## 1. Mission

The main refresh shipped in one pass (UI Session 1–5, 2026-12-10): warm
mineral light theme, neutral graphite dark theme (#242424→#383838 ladder, no
green/navy cast), green primary actions (#26834F) in both themes, the New
download dialog rebuilt with **Advanced options = Mirrors + SHA-256 only**
(collapsed by default, values preserved), and the five category icons as
two-tone SVGs (charcoal + sage `--icon-acc`). Everything is covered by
`tools/test_download_dialog.cjs` (source contract) and the QA screenshots in
`docs/ui-refresh/qa/`. **Do not redo any of this.** The follow-up session is
polish and verification only.

## 2. Remaining work (in priority order)

1. **Run the Rust suite** if a toolchain is available: `cargo test
   --workspace` and `cargo build -p swiftdl-app` (expected green; the diff is
   `WINDOW_WIDTH` 520→528 and initial height 470→500 in windows.rs plus
   `backgroundColor` #242424 in tauri.conf.json). Record the result in
   `docs/SESSION-NOTES.md`.
2. **Settings → General polish**: the "Theme" row's description ("System
   follows your computer's light or dark setting") is ellipsized mid-sentence
   at the current width (pre-existing). Either shorten the copy or let the
   description wrap to two lines (`.set-row .sr-text span` is `nowrap`).
3. **16 px icon variants (optional)**: at 16 px the page icons' sage fold
   flap and the archive zipper pull read as flecks. A simplified small-size
   variant set (bigger flap, no zipper dashes) would sharpen the sidebar.
   The icons live in `util.ts` (`catVideo/catDoc/catArchive/catPicture/
   catOther`), `.acc` styling in `styles.css` (`svg.ic .acc`).
4. **Music/Programs family icons (needs owner approval)**: they still use
   the colored legacy icons (`music`, `app`). Once approved, add them to the
   two-tone family and drop the `--c` tint exception in `typeIcon()`/
   `ftile()` in `main.ts` and `glyph()` in `download.ts`.
5. If the owner approves a release: bump the version, move `[Unreleased]`
   to a dated section, and follow the release steps the previous features
   used (see the 0.7.0 notes in `docs/SESSION-NOTES.md`).

## 3. Guardrails (unchanged)

- Backend/download-engine behaviour is untouched — keep it that way.
- The dialog visibility contract is a hard requirement; `node
  tools/test_download_dialog.cjs` must stay green. If a change breaks it,
  the change is wrong.
- No new UI frameworks or dependencies. Work in `app/ui` (+ `app/src-tauri`
  only for window chrome constants).
- Commit style: see `git log` (conventional commits, lowercase scopes).
  Push to `main` at each stable checkpoint with the repo token.

## 4. Verification checklist for any visual change

`cd app && npx vite --port 5199 --strictPort`, then open
`http://127.0.0.1:5199/` (main window; mock backend) and
`http://127.0.0.1:5199/download.html?confirm=0` (the New download dialog).
Set themes with `agent-browser set media light|dark` (theme "system"
follows it). Check: no green/navy cast on dark surfaces, green Start
download in both themes, Advanced options collapsed by default with only
Mirrors + SHA-256 inside, values preserved after toggling, and category
icons rendering two-tone. Save evidence screenshots under
`docs/ui-refresh/qa/`.
