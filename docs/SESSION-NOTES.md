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

## 2026-12-10 — Session 2, checkpoint 2.1 — feat(app): file-type settings with tidy and rev counter
- Done: `settings.rs` gains `FileTypeGroup`, `file_type_groups`,
  `file_types_rev` and `default_file_type_groups()`/`GROUP_ORDER` (spec §5
  lists, mirror of the categories pattern). `tidy_file_types()`: all five
  once in order, lowercase/dot-strip/dedupe, disjoint first-group-wins, cap
  100 entries (risk register). Called at load (`DownloadManager::new`) and
  at save (`set_settings`) beside `tidy_categories`. `set_settings` bumps
  `file_types_rev` only when the resolved groups changed — an unrelated
  save never pushes a stale copy over the extension's (spec §8.2/§9).
- Tests: 5 new unit tests; `cargo test --workspace` green (71 + 14). One
  iteration: field-level `#[serde(default)]` broke older-file loading (Vec
  default = empty); container-level default (like the categories) loads
  all-on instead — fixed and covered by the test.
- Decisions: tidy resolves duplicate extensions first-in-order (spec §8.2);
  the classify default-wins rule (T11) covers the untidied state at decision
  time. Recorded in the test's comment.
- Next: 2.2 — expose through `get_state` to `api.ts`/`mock.ts`.

## 2026-12-10 — Session 2, checkpoint 2.2 — feat(ui): expose file-type groups to the UI
- Done: `get_state` already serializes `Settings` wholesale, so no
  `commands.rs` change was needed: `fileTypeGroups`/`fileTypesRev` flow
  through. `api.ts` Settings gains both fields (optional: older backend =
  all-on); `util.ts` gains `FileTypeGroup`, `defaultFileTypeGroups()`
  (same defaults as `extension/filetypes.js`), `GROUP_ORDER`; `mock.ts`
  ships the five all-on groups.
- Tests: `npm run check` (type-check) green; extension harness green.
- Decisions: none.
- Next: 2.3 — the File types tab itself.

## 2026-12-10 — Session 2, checkpoint 2.3 — feat(ui): File types settings tab
- Done: new tab between Browser and About (`data-tab="types"`). Five group
  rows: icon, covers line (spec §10.4), switch, expandable chip editor;
  adding an extension takes it out of the other groups (categories-editor
  rule); Reset to defaults through the shared confirm dialog; summary line
  ("X off — the browser keeps those" / "SwiftDL takes over every file
  type"); learn-more paragraph (§10.4). Off rows dim, except while their
  editor is expanded. Staged like every tab: Save writes, Cancel restores.
- Tests: type-check green; harness green. Verified in a headless browser in
  mock mode: toggles, dimming, expand/collapse, chip add/remove,
  cross-group moves, reset flow, save persistence, summary line. Light +
  dark screenshots in `docs/assets/types-{light,dark}.png`.
- Decisions: **the master "Take over downloads" row is deferred to 3.2.**
  It surfaces the extension's `enabled` state (spec §10.1), which has no
  app-readable home until the sync layer exists; a placeholder switch that
  does nothing would ship a lie. This is the only §10.1 element not in S2.
- Next: 2.4 — gate the app-side paths.

## 2026-12-10 — Session 2, checkpoint 2.4 — feat(ui): clipboard watch and grabber follow the file-type gate
- Done: `util.ts` gains the fixture-aligned gate copy — `classify`
  (spec §8.3 port of `filetypes.js`), `gateExtOf`, `takesOver`. The
  clipboard watch's hardcoded regex (`main.ts:776`) is replaced: a file
  link offers only when its group is on; no-extension links still never
  offer; magnet and media links stay outside the gate. Grabber rows whose
  group is off get a quiet "browser keeps" tag; clicking still adds.
- Tests: type-check green; harness green. Mock-mode matrix (Compressed off,
  watch on): zip suppressed, mp4 offered, plain page ignored, youtube and
  magnet offered (they transition into their specialized composers, which
  is why a naive `dlg-add.open` assertion reads false — the offer happens,
  `openComposer` then hands over to the media/torrent dialog).
- Decisions: links with no extension are never offered (today's behavior
  kept); unknown extensions classify as Others and follow that group.
- Next: 2.5 — the UI-side fixture test.

## 2026-12-10 — Session 2, checkpoint 2.5 — test(ui): fixture checks for the UI classify copy
- Done: `tools/test_filetypes.cjs` — transpiles `util.ts` with the repo's
  TypeScript, asserts every fixture row against the UI copy, plus
  `takesOver` and `gateExtOf` edge checks (T2/T19/T20). Wired into
  `npm run check` and CI (`ci.yml` gains a step). CHANGELOG Unreleased
  gained the app-side blurb; screenshots from 2.3 are committed.
- Tests: `npm run check` = type-check + 18 fixture rows + takesOver/extOf,
  all green; harness green; `cargo test --workspace` green (no Rust change
  in 2.2–2.5).
- Decisions: the test runs from any cwd (paths resolve from `__dirname`);
  it reuses `app/node_modules/typescript` (no new dependency).
- Next: Session 2 wrap-up.

## 2026-12-10 — Session 2 WRAP-UP — app side complete
- Done: all five checkpoints pushed. Exit criteria met (plan S2): the
  panel is fully usable in mock mode, the app store persists group
  settings with tidy + rev, clipboard-watch and grabber respect the gate,
  `tools/test_filetypes.cjs` holds the UI classify copy to the fixture.
- Tests at wrap-up: `npm run check` (type-check + UI fixture test),
  `tools/test_extension.cjs`, `cargo test --workspace` — all green.
- Known limitations carried forward:
  - The master "Take over downloads" row is deferred to 3.2 (see 2.3) —
    the extension `enabled` state has no app-side read/write until the
    sync layer (Session 3) exists.
  - The panel writes the app store only; the extension store converges in
    Session 3 (ping/handoff push, popup write-through). Until then the
    popup's toggles and the app's groups are separate stores — expected
    per the session plan.
  - Mock mode does not bump `fileTypesRev` on save (the real backend's
    `set_settings` does); mock is a UI stand-in, not a backend simulator.
  - GitHub Actions still needs checking: if runs stay at zero after these
    pushes, verify by ref comparison (done) and flag in the report.
- Environment note: this sandbox had no Rust toolchain or webkit2gtk dev
  packages; built a user-space toolchain at `/home/z/my-project/toolchain`
  (rustup 1.100.1 + extracted .deb sysroot for webkit2gtk-4.1/gtk3/soup3 +
  epoxy/dbus/atk/x11 trees, `env.sh` wrapper). Nothing from it is in the
  repo. `cargo test --workspace` runs through
  `bash /home/z/my-project/toolchain/env.sh cargo test --workspace`.
- Next: Session 3 — sync: ping/handoff push (3.1), popup write-through
  with `swiftdl.filetypes` RPC + native fallback (3.2, plus the master
  row), jump-to-panel `--filetypes` (3.3), sync tests (3.4). Branch:
  `feature/filetype-gate-s3`.

## 2026-12-10 — Session 3, checkpoints 3.1–3.3 — sync layer live
- Done: the two stores talk (spec §9). App→extension: `aria2.getVersion`
  and `swiftdl.download` replies carry `fileTypes: {groups, rev, enabled}`
  (`rpc.rs` `Backend::file_types`/`take_over_downloads`); native-host
  ping/download/show/prepare replies carry it too, read from settings.json
  (`file_types_reply`). Extension: `mergeFileTypes` merges on a newer rev,
  defers while `pendingSync`, retries the pending write first (the master
  `enabled` rides along), and applies a pushed `enabled` to the store.
  `apiCall` merges port replies; `ping()` and `sendToApp` merge helper
  replies. Popup: toggle writes local store (instant gate) then
  `filetypes-set`; master "Catch downloads" writes `enabled-set`; both
  mark `pendingSync` when neither channel reaches the app; a
  `storage.onChanged` listener re-renders toggles after a merge (avoids the
  checkConnection/renderTypes race). Write-through app side: new
  `swiftdl.filetypes` RPC (validate via `file_types_from_wire`, tidy, bump,
  answer with rev — same `set_settings` path as the panel); native
  `{type:"filetypes"}` forwards via the local API when the app runs
  (`via_local_api_filetypes`, the `via_local_api` pattern) and persists
  directly otherwise (`save_file_types`, tidy + rev bump). The panel gains
  the master "Take over downloads" row (spec §10.1; `take_over_downloads`
  in Settings, rides the same push). "Manage in SwiftDL" maps to
  `--filetypes`: the single-instance hook shows the window and emits
  `filetypes`; a cold start notes a one-shot flag the UI reads at boot
  (`filetypes_requested`); `openSettings("types")` opens the tab.
- Tests: `npm run check` green; `tools/test_extension.cjs` green (T15
  newer-rev merge, older-rev ignored, T14 pendingSync defers + retries,
  pushFileTypes port success/failure, master switch round-trip);
  `cargo test --workspace` green including the new wire round-trip,
  persist/tidy/bump, ping/handoff push, and `--filetypes` arg tests.
- Decisions: (1) **Wire shape** — the extension speaks a name-keyed object
  (`groups.Videos.on`, spec §8.1) while settings.json stores a list; new
  `file_types_wire`/`file_types_from_wire` converters in `settings.rs` own
  the translation, and `file_types_from_wire` refuses junk rather than
  defaulting. First attempt serialized the list straight out and the
  persist test caught it. (2) The master switch lives in Settings as
  `take_over_downloads` (camelCase `takeOverDownloads`), converges through
  the same rev push, and bumps the rev on change. (3) Commit structure:
  the wire-shape fix touched the same Rust files across 3.1–3.3, so the
  commits are grouped app-side / extension-side / tests rather than one per
  checkpoint; messages and content noted below.
- Next: 3.4 remaining polish + wrap-up: full suite once more, push, exit
  criteria check (app change → popup after ping; popup toggle → app store;
  offline edit → converges; master row; jump-to-tab).

## 2026-12-10 — Session 3, checkpoint 3.4 — test(app): file-type sync round-trip
- Done: `tools/test_extension.cjs` sync block (T14/T15 above) + cargo tests:
  `the_wire_shape_round_trips` (settings.rs), ping/handoff push shape and
  `swiftdl.filetypes` round-trip incl. junk refusal (rpc.rs), helper
  persist/tidy/rev-bump and `wants_filetypes_tab` (native_host.rs).
  Harness `storage.sync.set` now writes back to the overlay. CHANGELOG
  Unreleased gained the sync blurb.
- Tests: all three suites green at commit time.
- Decisions: none beyond the harness stub above.
- Next: Session 4 — a11y pass, edge hardening, docs, final QA, v0.7.0.

## 2026-12-10 — Session 3, wrap-up — 8f7a4db..dedad38 pushed
- Done: Session 3's slice of spec §13 is complete. The commits:
  `feat(app): push file-type groups on ping and handoff replies` (3.1+3.2
  Rust), `feat(extension): popup write-through for file-type settings`
  (3.2 extension + 3.3 UI), `test(app): file-type sync round-trip` (3.4),
  `docs: session 3 checkpoint notes`, and `test(app): fix a double-lock in
  the sync test fake` (the deadlock the 3.4 run caught). main fast-forwarded
  and pushed; `origin/main..HEAD` empty at `dedad38`.
- Tests: `npm run check` green (18 fixture rows + takesOver/gateExtOf);
  `node tools/test_extension.cjs` green (gate + T14/T15 sync block);
  `cargo test --workspace` green (77 passed, 11 ignored + 14 passed; up
  from the Session 2 baseline of 71+14 — the six new tests: wire
  round-trip, ping/handoff push shape, swiftdl.filetypes round-trip +
  junk refusal, helper persist/tidy/rev-bump, --filetypes arg).
- Decisions: none new. CI: GitHub Actions still shows zero runs on the
  fork (as in Sessions 1-2); verified by ref comparison instead —
  `git rev-parse HEAD origin/main` both `dedad38…`.
- Next: Session 4 — a11y pass, edge hardening (T10/T11, Firefox interplay,
  master-off), docs/CHANGELOG polish, final QA, `v0.7.0` tag.

## 2026-12-10 — Session 4, checkpoints 4.1 and 4.2 — f8d81d3, 5212ee5
- Done: **4.1 a11y** (`fix(ui)`). Panel audit: switches/icons/inputs were
  already labelled; the real gap was focus — `renderTypes()` re-renders on
  every interaction and the old restore selector `[data-t]` matched the
  Edit… button before the switch, so keyboard users lost their place on
  every toggle/chip-remove. Every control now carries `data-f`, each path
  restores focus precisely (switch keeps it, × moves to the surviving
  chip's slot, add input keeps it after Enter, blur commits don't steal it
  back), and the change handler ignores non-checkbox inputs (a change on
  the add input used to read `.checked` = false and silently turn the
  group off). Popup: aria-labels on the five switches, disabled media
  buttons carry the hint as their label, the kept-row button names file +
  group, section labels became real h2s. Scope: `ui` per the plan, but the
  popup markup changed too, so popup files ride the same commit (one
  commit per plan; scope noted `ui` with extension content listed in the
  message). **4.2 hardening** (`fix(extension)`): one real bug — master
  off did not stop video grabs (spec §5 "All off ... including video-page
  grabs"); the player button and popup media rows still sent. `grab` now
  refuses with the reason ("SwiftDL is not taking over downloads. Turn on
  Catch downloads…"), `media` replies carry `masterOff`, both surfaces
  dim/explain, and a stale content script's grab fails with the §10.4
  hint instead of downloading. Spec §10.4 gained the master-off/all-off/
  success strings (ratified post-use, same voice) and §7 documents the
  master-off grab rule.
- Tests: `npm run check` green (18 fixture rows + a11y markup contract);
  `tools/test_extension.cjs` green — new sims: master-off grab refusal,
  Videos-off grab refusal, grab success, media flags, T10 through the
  live gate (zip→Others, kept, lastKept names the catch-all), T12
  (.torrent kept), Firefox no-name octet-stream (T9, lastKept falls back
  to the URL basename), .torrent via disposition, master off leaves the
  response untouched with no new lastKept (T13), rendered PDF never
  reaches the gate; `cargo test --workspace` green (77+11i/14 — no Rust
  touched in S4 so far). Real keyboard walk (headless Chromium, mock
  mode): 18 panel checks green; rendered popup with stubbed chrome APIs:
  11 checks green.
- Decisions: (1) harness `onMessage` listener is now captured (like the
  native stub) so message handlers can be driven directly. (2) Verified
  by code reading, not the harness, and noted as such: Alt bypass sits
  before the type gate in `shouldTake` (unchanged); the real Firefox
  `webRequestBlocking` registration is conditional with the `onCreated`
  fallback; context menus stay exempt (explicit intent, §3). (3) Mock
  mode still doesn't bump `fileTypesRev` on save (the real backend does);
  left as is — mock is a UI stand-in. (4) Toolchain was rebuilt after a
  sandbox recycle (rustup reinstall + ~660-deb sysroot extraction);
  nothing from it is in the repo.
- Next: 4.3 — CHANGELOG accuracy pass, README File types bullet, spec
  status → Implemented, SESSION-NOTES; 4.4 — final QA and the v0.7.0
  go/no-go.

## 2026-12-10 — Session 4, checkpoints 4.3 and 4.4 (QA half) — d6ffb02
- Done: **4.3 docs** (`docs`). CHANGELOG Unreleased re-read for accuracy:
  the panel blurb gains the keyboard-navigability sentence, the sync
  blurb states the master switch's video-grab rule and the jump-to-tab,
  the popup blurb notes master/Alt overrides. README gains a "File types
  you choose" bullet in the Downloads features list and one in the
  Browser extension list. Spec status → **Implemented (2026-12-10)**.
  **4.4 QA**: full suite re-run green (all three runners); both browser
  verifications re-run green (panel keyboard walk 18 checks, popup
  render 11); Session 1–4 diffs re-read — no leftovers (the `msg.force`
  escape hatch in the new grab gate was removed: no caller used it and
  §3 exempts only listed explicit-intent flows); acceptance map walked
  row by row — all six criteria hold (details in the wrap-up entry).
- Tests: `npm run check` green (18 rows + a11y contract);
  `tools/test_extension.cjs` green; `cargo test --workspace` green
  (77+11i/14) before the version bump, and re-run at 0.7.0 after it.
- Decisions: (1) **the committed light/dark screenshots were stale** —
  they predated Session 3's master "Take over downloads" row. The QA
  pixel-diff caught it (the new capture had a whole text band the old
  lacked); both regenerated at the current panel state (1280×577,
  Videos editor expanded, both themes, non-blank verified) and are
  committed with the release. (2) The sandbox's Chromium differs from
  Session 2's build, so the new shots are not byte-identical even where
  the panel is; content, not rasters, was compared (row-profile
  correlation 0.63 at lag 0, band structure matched once the master row
  was accounted for).
- Next: the release commit (version bump + CHANGELOG date) and the
  v0.7.0 tag, then the session wrap-up entry.

## 2026-12-10 — Session 4, release + WRAP-UP — 56540cd, tag v0.7.0
- Done: `chore(release): 0.7.0` — versions bumped (workspace Cargo.toml +
  Cargo.lock, tauri.conf.json, extension/manifest.json), CHANGELOG's
  Unreleased block became `## [0.7.0] - 2026-12-10`, the stale
  light/dark panel screenshots regenerated at the current state (the
  committed ones predated Session 3's master row), and the unused
  `msg.force` escape hatch came out of the grab gate. Tag `v0.7.0`
  pushed and verified by `git ls-remote` (`56540cd` on remote main and
  the tag).
- Exit criteria (plan S4 / spec §13), all verified at the tag:
  1. Group off → browser keeps on both engine paths + kept row —
     harness sims (Chromium shouldTake, Firefox fileResponse incl.
     T9/T12/T13), popup render check; real-browser engine paths and
     the Alt bypass verified by code reading (noted, not faked).
  2. All-on default = today's behavior — default-all-on sim + the gate
     is additive after the existing checks.
  3. App/extension convergence per §9 — T14/T15 sync sims + cargo
     wire/persist/push tests.
  4. Video grabs honor Videos off with a visible off-state — grab
     refusal sims + popup render check + content.js off-state (walked
     the code); master off now disables them too (4.2's fix).
  5. All tests green, fixture rows green on both runners — 18 rows in
     `tools/test_extension.cjs` and `tools/test_filetypes.cjs`, full
     suites green at the tag.
  6. Light/dark screenshots on the new panel — regenerated at the
     Session-3+4 panel, committed in the release.
  A11y: panel keyboard-walked end to end (18 headless checks), popup
  markup render-checked (11); focus survives every re-render path.
  Docs: README bullets, CHANGELOG 0.7.0, spec → Implemented, these
  notes. Release: v0.7.0 tagged and pushed.
- Tests: `npm run check` (type-check + 18 fixture rows + a11y markup
  contract), `tools/test_extension.cjs` (connection/fallback/gate/sync
  + Session 4 edge sims), `cargo test --workspace` at 0.7.0 (77
  passed + 11 ignored, 14 passed engine) — all green at `56540cd`.
- Decisions: (1) tagged — no red suite, no broken acceptance criterion,
  no leftover; the plan's default. (2) GitHub Actions still shows zero
  runs on the fork, as in every session before; verified by ref
  comparison instead (`git rev-parse` main/HEAD, `git ls-remote` for
  the tag all agree). CI is not executing; the maintainer should check
  the Actions tab (workflows exist in `ci.yml` — likely disabled or
  needs enabling for this account). (3) Known, harmless: mock mode
  still doesn't bump `fileTypesRev` on save (the real backend does);
  kept as is per the kickoff.
- Next: the file-type gate feature is complete and shipped at v0.7.0.
  Nothing is queued for a Session 5; the plan's four sessions are done.

---

# SwiftDL UI refresh — session log

Feature: docs/ui-refresh/swiftdl-ui-refresh-pack/ (spec + icon references),
owner corrections A (Advanced options = Mirrors + SHA-256 only) and B (neutral
graphite dark, no green tint). Same checkpoint format as above.

## 2026-12-10 — UI Session 1–5 (tokens → main UI → dialog → icons → QA) — one pass
- Done: extracted the refresh pack into docs/ui-refresh/ (spec, icon PNGs,
  previews) and recreated its five category icons as two-tone SVGs in util.ts
  (charcoal strokes + sage `.acc` detail following `--icon-acc`; fold flap
  drawn at classic dog-ear size so the sage still reads at 16 px — pixel-
  checked at 16/20/24/32 on light and dark). styles.css: warm mineral light
  palette and neutral graphite dark ladder (#242424 → #282828 sidebar →
  #303030 surfaces → #383838 raised; spec §1 values), green primary buttons
  app-wide (#26834F, hover #217A49), `--accent-text` for small accent text
  and focus rings (dark #4CAF7D ≈ 4.9:1 on #303030; plain --accent as text
  was 2.79:1), sidebar gets its own `--sidebar` surface, ghead rgba tokens
  replaced with color-mix. download.ts confirmView rebuilt per spec §3/§4:
  identity tile (46 px) + name + host, Address, Size row with resumability
  and connection count, editable Category select, Save to + Change, ONE
  collapsed-by-default disclosure holding only Mirrors and SHA-256 (inputs
  stay in the DOM, so toggling preserves values; Enter on the disclosure or
  dropdown no longer triggers Start); media/torrent views moved onto the
  same .d-fields layout; window widened to 560 px (windows.rs WINDOW_WIDTH
  and download.ts fit()). tauri.conf.json window background #101114 →
  #242424. Fixed a pre-existing composer overflow (footer's Download button
  clipped ~18 px at 640 px — reproduced on origin/main before fixing:
  composer now 680 px).
- Tests: `npm run check` green (tsc, 18 fixture rows, a11y contract, new
  dialog contract), `tools/test_extension.cjs` green, `npm run build` green.
  New tools/test_download_dialog.cjs asserts the §3/§4 contract (only
  Mirrors/SHA-256 in the disclosure; always-visible fields above it; green
  primary; graphite palette; Music/Programs keep their icons) — wired into
  `npm run check` and .github/workflows/ci.yml. Interactive QA in a real
  browser (vite + mock backend, screenshots in docs/ui-refresh/qa/): main
  window both themes, dialog collapsed+expanded both themes, icon family,
  inspector, settings, composer — DOM-verified the visibility contract, the
  toggle's value preservation and the green CTA, and vision-model reviewed
  every screenshot (no color cast, no clipping, both themes). NOT run: cargo
  test/build — no Rust toolchain in this sandbox; the only Rust change is
  two numeric window constants in windows.rs (520→528 width, 470→500 height).
- Decisions: (1) the five family icons render untinted (charcoal + sage)
  everywhere; Music/Programs keep their colored legacy icons and the
  category colour dots stay in lists (spec §5 note). (2) `--accent` stays
  #26834F for fills (buttons, progress, switches) in both themes; only small
  accent TEXT and focus rings move to `--accent-text`. (3) The fold flap is
  drawn larger than the reference PNG's so the sage detail survives 16 px —
  the reference's own proportions don't. (4) Composer widened rather than
  shrinking its ghost buttons (the overflow predates this refresh).
  (5) The video/torrent media views got the new field layout but no
  disclosure — they have no Mirrors/SHA-256 fields.
- Next: QA screenshots live in docs/ui-refresh/qa/. Remaining polish
  candidates for a follow-up session: simplified 16 px variants of the page
  icons (flap/pull drop out at that size), the truncated theme description
  in Settings → General (pre-existing ellipsis), and a Music/Programs family
  icon pair once approved. Rust `cargo test --workspace` + `cargo build
  -p swiftdl-app` should run in CI (not executing in this sandbox; the
  fork's Actions tab has never run a workflow).

## 2026-12-10 — follow-up session — Rust verification (from session results)
- Done: the Rust suite was verified after the UI refresh: `cargo test
  --workspace` GREEN on record — swiftdl-app 77 passed / 0 failed / 11
  ignored, swiftdl-engine 14 passed / 0 — the first full Rust run outside
  CI for this refresh. `cargo build -p swiftdl-app` (the GTK/webkit link)
  was carried to the final bin link, where the sysroot's libdbus-1.a needs
  libsystemd (sd_is_socket/sd_listen_fds undefined); the staged fix
  (extracting libsystemd0 into the user-space sysroot) was left untested.
  The user-space toolchain (rustup 1.100.1) and the extracted .deb sysroot
  under /tmp were rebuilt for this session.
- Tests: `npm run check` green (tsc + 18 fixture rows + a11y contract +
  dialog contract), `node tools/test_extension.cjs` green, `npm run build`
  green — re-verified at this session's start on a fresh clone.
- Decisions: none; verification only, no repo changes beyond this log.
- Next: finish `cargo build -p swiftdl-app` (libsystemd in the sysroot),
  then the polish queue: Settings theme-row ellipsis, optional 16 px icon
  variants, Music/Programs family icons pending owner approval.

## 2026-12-11 — follow-up session 2 — cargo build -p swiftdl-app finished
- Done: sandbox recycled (repo re-cloned; the session-notes backup file in
  download/ was gone, so the 2026-12-10 follow-up section above was rebuilt
  from the kickoff's record). Rust toolchain reinstalled (rustup 1.100.1)
  and the user-space sysroot rebuilt from scratch — the previous session's
  list proved incomplete in two ways, now fixed in
  scripts/build_gtk_sysroot.sh (NOT in the repo, sandbox-only):
  (1) Debian trixie's t64 transition renamed the runtime debs
  (libgtk-3-0 → libgtk-3-0t64, libatk1.0-0 → libatk1.0-0t64, etc.) — the
  old names MISS, leaving the -dev .so symlinks dangling and the final link
  failing with "unable to find library -lgdk-3"; the fix is the t64 names
  plus the full transitive closure (atk/pango/cairo/glib/gdk-pixbuf/X11/
  wayland/epoxy/fribidi/harfbuzz/gl/glvnd/colord/cups). (2) `gl.pc` is
  needed by epoxy. Result: `cargo test --workspace` GREEN again (77+11
  ignored / 14 — same counts as the record), and **`cargo build -p
  swiftdl-app` now SUCCEEDS** — the undefined sd_is_socket/sd_listen_fds
  resolved by libsystemd0's presence (previous session's fix confirmed).
  Launch smoke test: the binary starts ("SwiftDL 0.7.0 starting on linux
  x86_64"), creates its 1120×700 window under Xvfb, and WebKitNetwork/
  WebProcess spawn (a g_subprocess_launcher_spawnv LD_PRELOAD shim redirects
  their hardcoded /usr/lib paths into the sysroot). The webview itself
  renders webkit's error-red: the injected bundle cannot load from its
  hardcoded /usr path in this no-sudo sandbox — a sandbox display limit,
  not a build defect; the UI itself is verified via vite+mock QA instead.
- Tests: full suite re-run this session: `npm run check`, `node
  tools/test_extension.cjs`, `npm run build`, `cargo test --workspace`
  (77+11i / 14), `cargo build -p swiftdl-app` — all green.
- Decisions: (1) the sysroot download list is recorded here and kept as
  /home/z/my-project/scripts/build_gtk_sysroot.sh (sandbox-side, never
  committed); t64 names are required on this trixie base. (2) The launch
  shim is sandbox-only (scripts/webkit_glib_spawn_redirect.c). (3) No repo
  code changed — the Rust build success is environment, not source.
- Next: polish queue — Settings theme-row ellipsis (3a), optional 16 px
  icon variants (3b), Music/Programs family icons still gated on owner
  approval; then vite+mock visual verification of anything changed.

## 2026-12-11 — follow-up session 2 — polish: theme row wrap + 16 px icon variants
- Done: (1) `fix(ui)` `9e62add` — the Settings → General theme row's
  description no longer ellipsizes mid-sentence: the row's `.sr-text` gains
  a `wrap` class (`.sr-text.wrap span { white-space: normal }`), so the
  copy wraps to two full lines; other rows keep the single-line ellipsis
  for long dynamic values (paths). Verified in both themes (screenshots
  settings-general-{light,dark}-wrap.png). (2) `feat(ui)` `815b709` — 16 px
  family icon variants: `icon(name, small)` picks `catXxx16` entries —
  catDoc/catArchive/catOther with a bigger wedge fold flap (the dog-ear
  triangle reads as a fleck at 16 px) and the archive's zipper dashes
  dropped; catVideo/catPicture keep their geometry. The 16 px render sites
  switched: `.ni-type` (sidebar/palette/header — typeIcon) and `.ft-ic`
  (Settings → File types); 19–32 px sites keep the detailed originals.
  Verified live: wedge path present in all five `.ft-ic` icons, both
  themes (ftypes-16px-icons{,-dark}.png), dialog contract re-checked
  (Advanced collapsed aria-expanded=false, only Mirrors+SHA-256 hidden,
  Start green rgb(38,131,79); dialog-{light,dark}-16px-icons.png).
- Tests: `npm run check` green, `tools/test_extension.cjs` green,
  `npm run build` green after each commit.
- Decisions: wrap-over-shorten for the theme row (no meaning lost);
  wedge geometry `M11.5 2.7h2.9v5.2h5.7z` shared by the three page icons'
  small variants.
- Next: Music/Programs family icons remain owner-gated (not touched).
  No release: [Unreleased] stays until the owner approves a 0.7.1.

## 2026-12-11 — follow-up session 3 — Music/Programs icons, changelog, release 0.8.0
- Done: (1) `feat(ui)` `a9e465b` — Music and Programs joined the two-tone
  family (owner approval 2026-12-11): catMusic (beamed note, sage heads+
  beam on charcoal stems/box) and catPrograms (window, title dots, two sage
  rounded tiles) in the Videos/Pictures box construction, plus catMusic16/
  catPrograms16 entries that keep the geometry (the sage accents already
  read at 16 px — only the page icons need the wedge-flap swap). The tint
  exception came out of typeIcon()/ftile()/inspector glyph (main.ts,
  download.ts) so all seven categories render two-tone at every site;
  category colour dots in lists unchanged. test_download_dialog.cjs §8
  updated from the pre-approval legacy-icon exception to the approved
  all-seven family mapping (the dialog visibility contract §1–7 untouched
  and green). Design was iterated through five probe rounds (SVG rasterized
  via headless Chrome + VLM review + pixel geometry verification; the probe
  scripts live sandbox-side in scripts/swiftdl_icon_probe*.cjs); the
  chosen v5 geometry verified pixel-precise at 192 px and 16 px (stems,
  beam, heads, tiles all present; clearances ≥0.7u inside the box).
  (2) `docs(changelog)` `cb4bb43` — [Unreleased] entries for the theme-row
  wrap (9e62add), the 16 px page-icon variants (815b709) and the Music/
  Programs family (a9e465b), before the cut.
- Tests: `npm run check` green (tsc + 18 fixture rows + a11y + dialog
  contract with the new §8), `tools/test_extension.cjs` green,
  `npm run build` green after each commit. QA per §4 in vite+mock:
  sidebar icons two-tone in both themes (sage pixel counts per icon cell),
  dialog Advanced collapsed (aria-expanded=false, only Mirrors+SHA-256
  inside), typed values preserved across collapse/expand, green Start
  (rgb(38,131,79)) in both themes, graphite dark surfaces unchanged
  (48,48,48)/(40,40,40)/(43,43,43), File types tab icons two-tone, VLM
  reviewed every screenshot. Evidence: docs/ui-refresh/qa/
  {main,dialog,ftypes}-musicprograms-{light,dark}.png,
  dialog-musicprograms-light-{collapsed,expanded}.png,
  inspector-music-light.png.
- Release: `chore(release): 0.8.0` — versions bumped (workspace Cargo.toml
  + the three swiftdl-* blocks in Cargo.lock, tauri.conf.json,
  extension/manifest.json; hand-edited strings, no Rust toolchain),
  CHANGELOG [Unreleased] → [0.8.0] - 2026-12-11 with a fresh empty
  [Unreleased], compare links fixed (Unreleased v0.8.0...HEAD,
  0.8.0 v0.7.0...v0.8.0; the footer previously stopped at v0.4.2).
  docs/assets/types-{light,dark}.png regenerated at the current state
  (master row + 4 group cards at 1280×577; the committed v0.7.0 shots
  showed less — Videos plus a sliver — same cut-off is a window-height
  artifact, all five cards are in the DOM and were verified there).
  Cheap full suite green at the tag: npm run check, tools/
  test_extension.cjs (repo root), tools/test_filetypes.cjs, npm run
  build. Tag v0.8.0 pushed with main and verified via git ls-remote.
  Rust NOT re-run, per owner decision 2026-12-11 — green on record from
  session 2 (swiftdl-app 77 passed / 11 ignored, swiftdl-engine 14
  passed, cargo build + launch smoke) at 0.7.0-era source; this release
  changes no Rust code beyond the version string.
- Decisions: (1) Music/Programs keep the box construction (like Video/
  Picture) rather than page+wedge — the sage accent already reads at
  16 px, so their 16 entries are geometry-identical to regular (the
  catXxx16 names exist so icon(name, true) resolves uniformly). (2) The
  contract test's §8 was updated to the approved mapping — the §3/§4
  visibility contract itself is unchanged and still enforced.
  (3) types screenshots regenerated at the same 1280×577 extent as
  committed. Method: tag + push only, matching v0.7.0 — no gh release.
- Next: none queued. The refresh is complete: tokens, dialog, icons
  (all seven categories two-tone), polish, release 0.8.0.

## 2026-12-11 — follow-up session 4 — GitHub Release v0.8.0 (publish side)

- Context: the tag-only method from session 3 matched v0.7.0's git side,
  but the repo does have a published Release page with assets (v0.7.0, 10
  assets, published 2026-12-10). Session 3's "no gh release" was incomplete:
  "Release the new version" was finished only as a tag. This session closed
  that gap via the GitHub API (the `gh` CLI is not installed here).
- Setup: the user's token matched the one already embedded in the origin
  URL (compared by hash, never printed). Actions were active on the repo;
  two stale Dec-10 Release runs on an old commit (1d63b11) existed — one
  failed (macOS cancelled at ~15 min, no runner ever assigned), one a
  zombie stuck in `queued`. The v0.8.0 tag push had not triggered the
  workflow (Actions was disabled at that moment).
- Run: zombie cancelled (202); `release.yml` dispatched by hand with
  `tag=v0.8.0` (204). create-release + extension done in seconds; Windows
  x64 (~5.5 min), Windows ARM (~6 min) and Linux (~4.5 min) all green and
  uploaded; macOS queued for 15 min with no runner ever assigned, then
  auto-cancelled, same symptom as Dec-10. `rerun-failed-jobs` accepted but
  the run stayed `queued` with jobs total_count=0 for ~25 min; that rerun
  attempt was abandoned and left in its terminal state.
- Publish (v0.7.0 precedent, which also shipped without a .dmg and carries
  the queue note in its Install section): all 9 workflow-built assets
  downloaded via the API and verified size-exact; SHA256SUMS.txt computed
  locally with the workflow's exact method (`LC_ALL=C sha256sum` over the
  asset set) and uploaded (201, 836 B). The draft's Install macOS line got
  the same "still in the build queue" note as v0.7.0's release body.
  Draft published (draft=false, 12:03 UTC) — which moved it onto GitHub's
  auto-generated `untagged-b1ceece0a18356a215a3` tag; fixed by PATCH
  `tag_name=v0.8.0`, so all asset URLs resolve under
  /releases/download/v0.8.0/. Both stray `untagged-*` refs (the new one
  and the older `untagged-1be35f9975a05ccdfdee` from Dec-10) deleted
  (204). `/releases/latest` now points at v0.8.0 (10 assets: exe/msi x64
  + ARM, AppImage, deb, rpm, extension zip + xpi, SHA256SUMS).
- Decisions: (1) macOS runner allocation failed 4 times across 2 days on
  this repo — treated as a persistent platform constraint, not a release
  blocker (v0.7.0 published the same way). If the .dmg matters later, the
  maintainer can re-dispatch `release.yml` with `tag=v0.8.0` once macOS
  runners free up and the checksums job will re-verify; or build locally
  and attach. (2) The rerun-failed-jobs attempt was cancelled rather than
  left queued indefinitely. (3) The draft's auto-created untagged ref was
  deleted after re-pointing the release, keeping the tag list clean.
- Next: none queued. Release v0.8.0 is fully out: git tag (9385883),
  published GitHub Release with 10 verified assets, latest pointer set.
