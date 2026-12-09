# SwiftDL file-type gate — session log

Appended at every checkpoint (format per docs/plan-filetype-gate.md).

## 2026-12-09 — Session 0 (spec/plan authoring) — docs committed
- Done: investigation confirmed no format gate exists on any interception path
  (extension `shouldTake`/`fileResponse`, native host `refused`, RPC
  `hand_over`, manager `incoming`, settings, popup). Wrote
  `docs/spec-filetype-gate.md` (approved for implementation),
  `docs/plan-filetype-gate.md` (4 sessions × checkpoints),
  `docs/session-prompt.md` (kickoff prompt).
- Tests: `npm run check` green at baseline `cf2d67d` (v0.6.5).
- Decisions: five groups (Videos, Documents, Compressed, Pictures, Others);
  Music folded into Videos; app = editor of record, extension store = cache,
  push piggybacks on ping/handoff replies; popup writes through; torrents and
  explicit-intent flows exempt; `main.ts:776` hardcoded clipboard regex to be
  replaced by classify().
- Next: Session 1, checkpoint 1.1 — `extension/filetypes.js` module +
  `extension/tests/filetypes-fixture.json` with classification rows T1–T12.

## 2026-12-09 — Session 1, checkpoint 1.1 — feat(extension): add file-type gate module with shared fixture
- Done: `extension/filetypes.js` (`SwiftDLFileTypes`: `GROUPS` per spec §5,
  `ORDER`, `defaultGroups`/`defaultFileTypes` in the §8.1 storage shape,
  `normalizeExt`, `extOf`, `classify` with the §8.3 MIME fallback) and
  `extension/tests/filetypes-fixture.json` with the classification rows
  T1–T12 plus strengthening rows T16–T21 (dot-file, trailing dot,
  URL-as-name, recognized extension over octet-stream, pictures MIME
  fallback, audio in the AV group).
- Tests: `node tools/test_extension.cjs` green (module not wired yet, so no
  new cases there — that is 1.5); all 18 fixture rows verified row-for-row
  against the module in a scratch harness outside the repo; `npm run check`
  green; no Rust touched.
- Decisions: (1) duplicate resolution for untidied states (T11): the group
  that lists the extension **by default** wins; a custom listing takes over
  only once the other group removes it — recorded in the fixture note.
  (2) `extOf` drops a trailing dot and treats dot-files (`.gitignore`) as
  extension-less. (3) T13 (master off) is `shouldTake`'s existing `enabled`
  check; T14/T15 need the sync layer (Session 3).
- Next: Session 1, checkpoint 1.2 — wire the type gate into
  `background.js` `shouldTake` (after the existing checks) and the Firefox
  `fileResponse` path, with the `lastKept` record and log line.

## 2026-12-09 — Session 1, checkpoint 1.2 — feat(extension): take over downloads only for enabled file types
- Done: `shouldTake` ends with the type gate (spec §6) — classify
  `item.filename` (fallback `finalUrl` path) + `item.mime` against
  `settings.fileTypes.groups`; group off → return false with log
  `#<id> type gate: kept by the browser (<Group>)` (spec §10.4) and
  `lastKept` {name, group, url, at} in `storage.local` via new
  `recordKept()` (spec §8.4). Firefox `fileResponse` passes `mime` on the
  item so the gate sees the real Content-Type; the classify happens in
  `shouldTake` before `cancel: true` as before. Service worker loads the
  module via `importScripts("filetypes.js")`; `DEFAULTS` gains
  `fileTypes: SwiftDLFileTypes.defaultFileTypes()`.
- Tests: `node tools/test_extension.cjs` green — harness gained an
  `importScripts` stub that loads real files (full fixture-driven cases
  are 1.5); `npm run check` unaffected; no Rust touched.
- Decisions: gate reads the full settings once (existing pattern) — one
  storage read per decision, ~ms, matches the risk register.
- Next: Session 1, checkpoint 1.3 — video grabs follow the Videos toggle
  (content.js player button + popup video rows off-state, spec §7; "magnet"
  message unchanged).

## 2026-12-09 — Session 1, checkpoint 1.3 — feat(extension): video grabs honor the Videos toggle
- Done: `background.js` "media" reply gains `videosOff` (Videos group off)
  — one source for both surfaces. `content.js`: the player button goes
  dimmed (`.btn.dimmed`); clicking it opens the panel with the §10.4 hint
  "Videos are kept by the browser — manage in File types" instead of
  sending — visible, explained, never a silent no-op (spec §7). The state
  is cached like `disabled` and invalidated by `storage.onChanged` on
  `fileTypes`. `popup.js`: media rows stay listed (sniffing unaffected)
  but dimmed (`.m.off`) with disabled buttons titled with the same hint;
  the hint line also renders under the list, plus an all-off line
  "Every file type is off. SwiftDL will take over nothing." when every
  group is off. `popup.css` gains the off styles. "magnet" unchanged
  (explicit intent); alt-click bypass unchanged.
- Tests: `node --check` on the three files; `tools/test_extension.cjs`
  green; `npm run check` green.
- Decisions: the popup's all-off line is new copy (not in §10.4); plain
  voice, matches the spec's table style — flagged here; if the maintainer
  wants it in §10.4, add it to the spec in Session 4's docs pass.
- Next: Session 1, checkpoint 1.4 — popup File types section (five small
  switches, §10.2), kept-by-browser row from `lastKept` with "Download
  with SwiftDL anyway" (explicit intent → `sendToApp`) and "Manage in
  SwiftDL" link.

## 2026-12-09 — Session 1, checkpoint 1.4 — feat(extension): popup file-type toggles and kept-by-browser row
- Done: popup gains the File types section (five switch rows with group
  icons in §10.2 style, "Manage in SwiftDL" link) and the kept-by-browser
  row (§8.4/§10.2): group icon + file name + "kept by browser" tag,
  "Download with SwiftDL anyway" and a "File types" link; shown while the
  latest record is under 10 minutes old. `popup.html` loads
  `filetypes.js` before `popup.js`; `popup.js` DEFAULTS gains
  `fileTypes`. Toggle writes go to the extension store (the gate reads
  it, effect instant); Session 3 adds app write-through + rev/pendingSync.
  `background.js`: `recordKept` also stores `referrer`; new "anyway"
  message handler = explicit intent, skips every gate (§3/§6); "show"
  forwards a `filetypes` flag for the jump (app learns it in Session 3).
  `popup.css` gains the section, kept-row and off-state styles — theme
  colors all come from the existing `prefers-color-scheme` tokens, so
  light and dark are covered.
- Tests: `node --check` on background.js/popup.js; harness green;
  `npm run check` green. Visual verification of the popup in a real
  browser is part of Session 4 QA (4.2/4.4); the harness runs headless.
- Decisions: kept-row freshness window = 10 minutes (spec says "recent",
  no number; recorded here). "Sent to SwiftDL" on the anyway button after
  success is new copy in the popup's existing plain voice — noted for the
  Session 4 docs pass.
- Next: Session 1, checkpoint 1.5 — fixture-driven cases in
  `tools/test_extension.cjs` (classify rows, shouldTake sims: group
  on/off, master off, min-size interplay), SESSION-NOTES, CHANGELOG
  "Unreleased" entry.

## 2026-12-09 — Session 1, checkpoint 1.5 — test(extension): fixture-driven gate cases in the extension harness
- Done: `tools/test_extension.cjs` extended. (1) The truth table: every
  fixture row asserted against the loaded module (same object the gate
  uses). (2) `shouldTake` sims: all-on default takes; group off keeps +
  `lastKept` {name, group, at} + exact §10.4 log line; master off (T13)
  short-circuits; all-off keeps and still names the group; min-size
  rejection leaves `lastKept` untouched (size gate ≠ type gate); group
  on takes with no new record. (3) Firefox `fileResponse` sims:
  attachment+Videos-on → `cancel: true`; Videos off → response untouched
  + `lastKept` from the disposition name and the real Content-Type; on
  again → cancelled. Each Firefox case uses its own address so a failed
  handoff's browser-fallback can't bleed into the next case via
  `browserOnce`. The harness's `storage.sync.get` now merges a test
  overlay (`sync`), so sims can set real store states. CHANGELOG
  "Unreleased" gained the user-facing feature blurb.
- Tests: `node tools/test_extension.cjs` — "Extension connection, fallback
  and file-type gate checks passed", 18 fixture rows green; `npm run
  check` green.
- Decisions: none beyond the harness overlay above (in-repo, tested).
- Next: Session 2, checkpoint 2.1 — `settings.rs`: `FileTypeGroup`,
  `file_type_groups`, `file_types_rev` (`#[serde(default)]`),
  `tidy_file_types()` with unit tests.

## 2026-12-09 — Session 1 WRAP-UP — gate core complete on the extension side
- Done: all five S1 checkpoints pushed and verified. Branch
  `feature/filetype-gate-s1` = `main` = `origin/main` = `1c5c46b`; tree
  clean, nothing unpushed. Commits: `4b890ed` (module + fixture), `bc1c1f6`
  (gate in shouldTake/fileResponse + lastKept), `903b482` (video grabs +
  popup media off-state), `ad58b43` (popup toggles + kept row + anyway
  handler), `1c5c46b` (fixture-driven harness cases + CHANGELOG).
- Exit criteria met (plan S1): with any group off, downloads of that type
  stay in the browser on both engine paths (Chromium `onCreated`/determining
  filename + Firefox `fileResponse`), the kept row shows in the popup, all
  tests green, pushes succeeded.
- Tests at wrap-up: `tools/test_extension.cjs` green (18 fixture rows +
  gate sims + Firefox-path sims); `npm run check` green; no Rust touched,
  so `cargo test --workspace` not required.
- Known limitations carried forward:
  - Popup toggles write the extension store only; app write-through and
    rev/pendingSync are Session 3 (3.2). `settings.fileTypes` rev is
    always 0 in S1 (no app-side editor yet).
  - "Manage in SwiftDL" forwards a `filetypes` flag on the `show` message,
    but the app doesn't understand it yet — that's Session 3 (3.3).
  - GitHub Actions shows zero runs ever on the fork (including pre-session
    pushes); pushes succeed and refs verify, but CI is not executing.
    Maintainer should check Actions tab (likely needs enabling, or is
    disabled by policy for the account). Flagged in the S1 report.
  - Copy decisions to fold into spec §10.4 in S4's docs pass: "Every file
    type is off. SwiftDL will take over nothing." (popup all-off line),
    "Sent to SwiftDL" (anyway button success state). Kept-row freshness
    window picked at 10 minutes.
  - Popup visual verification in a real browser (light + dark) deferred to
    S4 QA per plan; harness runs headless.
- Next: Session 2 — app side: settings model (2.1), `get_state` exposure
  (2.2), File types tab (2.3), gate clipboard-watch + grabber paths (2.4),
  UI tests + theme screenshots (2.5). Branch: `feature/filetype-gate-s2`.
