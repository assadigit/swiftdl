# Plan: File-type control — multi-session implementation

Companion to `docs/spec-filetype-gate.md` (the binding spec). This plan breaks
the work into **4 sessions** with checkpoints, Conventional Commits, and pushes
to `origin/main` of assadigit/swiftdl after every checkpoint.

**Working agreements (all sessions):**

- Branch per session off `main`: `feature/filetype-gate-<phase>`.
- Every checkpoint ends with: tests green (`npm run check` in `app/`,
  `node tools/test_extension.cjs`, `cargo test --workspace` where touched),
  commit, push, next-step note in `SESSION-NOTES.md` updated.
  **A checkpoint is only "done" when its push has succeeded** (`git push` exit 0).
- Conventional Commits with scope `ui`, `extension`, `app` or `release`
  (per CONTRIBUTING.md). CHANGELOG "Unreleased" entry in every commit that
  users would notice. Spec §10.4 strings are final; if a session must change
  a string, change the spec in the same commit with rationale.
- CI runs on GitHub Actions on every push (repo has `ci.yml`).
- Sessions start by re-reading the spec + this plan + `SESSION-NOTES.md`
  (continuity file, appended every checkpoint).
- If a session finishes early, pull the next checkpoint forward; never leave
  uncommitted work at session end. If a session ends mid-checkpoint, commit
  WIP with a `chore(wip)` prefix and note the exact resume point in
  SESSION-NOTES.md.

---

## Session 1 — Gate core (extension)

**Goal:** the type gate exists and works end-to-end in the extension; popup
shows state read-only.

| # | Checkpoint | Work | Commit |
|---|---|---|---|
| 1.1 | Gate module + fixture | `extension/filetypes.js`: `GROUPS` (five groups, defaults per spec §5), `classify(filename, mime)` (spec §8.3, MIME fallback), `normalizeExt`. `extension/tests/filetypes-fixture.json` with T1–T12 classification rows | `feat(extension): add file-type gate module with shared fixture` |
| 1.2 | Wire the gate | `background.js` `shouldTake` gains the type gate after existing checks (spec §6): read `fileTypes.groups`, classify `item.filename` (fallback `item.finalUrl` path), group off → return false + log `#<id> type gate: kept by the browser (<Group>)` + write `lastKept` to `storage.local` (name, group, url, at). `fileResponse` (Firefox path) classifies before `cancel` | `feat(extension): take over downloads only for enabled file types` |
| 1.3 | Video grabs follow Videos toggle | `content.js` player button + popup video rows show off-state when Videos off (spec §7); "magnet" message unchanged | `feat(extension): video grabs honor the Videos toggle` |
| 1.4 | Popup read-only surfaces | `popup.js`/`popup.html`: File types section (five switches, functionally live, §10.2), kept-by-browser row from `lastKept` ("Download with SwiftDL anyway" = `sendToApp`, explicit intent), "Manage in SwiftDL" link | `feat(extension): popup file-type toggles and kept-by-browser row` |
| 1.5 | Tests + docs | `tools/test_extension.cjs` gains classify cases from the fixture + `shouldTake` sims (group on/off, master off, min-size interplay); SESSION-NOTES entry; CHANGELOG "Unreleased" | `test(extension): fixture-driven gate cases in the extension harness` |

**Exit:** With any group off, downloads of that type stay in the browser on
both engine paths, kept row shows, all tests green, push succeeded.

## Session 2 — App side: settings + panel UI

**Goal:** the app is the editor of record; the panel exists.

| # | Checkpoint | Work | Commit |
|---|---|---|---|
| 2.1 | Settings model | `settings.rs`: `FileTypeGroup` struct, `file_type_groups`, `file_types_rev` (`#[serde(default)]`), `tidy_file_types()` (five groups once, disjoint lists, lowercase/dedupe); unit tests | `feat(app): file-type settings with tidy and rev counter` |
| 2.2 | API surface | `commands.rs`: include `fileTypeGroups` in `get_state`; `api.ts` `Settings` interface gains the field; `mock.ts` default state gains it | `feat(ui): expose file-type groups to the UI` |
| 2.3 | File types tab | `index.html` nav `data-tab="types"` + panel; `main.ts`: master row (Take over downloads — writes through to extension store via existing `set_settings` → ping-push is Session 3; here it persists app-side), five group rows with icon/covers/switch/expandable chip editor, Reset to defaults with confirm popover, learn-more paragraph, dimming rules (off rows dimmed except expanded) | `feat(ui): File types settings tab` |
| 2.4 | Gate the app-side paths | `util.ts` gains `classify` (fixture-aligned); `main.ts:776` clipboard-watch regex → `classify` (offer only when group on); grabber result rows get "browser keeps" tag when group off | `feat(ui): clipboard watch and grabber follow the file-type gate` |
| 2.5 | Tests + themes | `tools/test_filetypes.cjs` (fixture vs `util.ts` classify, run in `npm run check`); light/dark screenshot verification (save to `docs/assets/types-light.png`, `types-dark.png`, referenced in PR); SESSION-NOTES; CHANGELOG | `test(ui): fixture checks for the UI classify copy` |

**Exit:** panel fully usable in mock mode (`npm run dev`), app store persists,
tests green, push succeeded.

## Session 3 — Sync: ping push + write-through

**Goal:** app ↔ extension stores converge per spec §9.

| # | Checkpoint | Work | Commit |
|---|---|---|---|
| 3.1 | Ping push | `rpc.rs` `aria2.getVersion` and `swiftdl.download` success replies carry `fileTypes: { groups, rev }`; `native_host.rs` ping + download replies carry it (read settings.json, embed resolved groups + rev); extension merges on newer rev (defer if pendingSync) | `feat(app): push file-type groups on ping and handoff replies` |
| 3.2 | Write-through | `rpc.rs` new `swiftdl.filetypes` method (validate, tidy, persist, bump rev, return rev); `native_host.rs` new `{type:"filetypes"}` handler (persist; forward via local API when app running to avoid write races); popup toggle handler: local write → port call → native fallback → `pendingSync` on failure | `feat(extension): popup write-through for file-type settings` |
| 3.3 | Jump to panel | `background.js` "Manage in SwiftDL" → native `show`; app `--filetypes` arg (like `--add`/`--prepare` in `main.rs` single-instance) opens Settings on File types tab | `feat(app): open Settings on the File types tab from the popup` |
| 3.4 | Sync tests | `test_extension.cjs` simulates ping push merge (T14/T15): newer-rev merge, pendingSync defers push, last-writer-wins warn; `cargo test` for `swiftdl.filetypes` persist + rev bump + native-host filetypes path | `test(app): file-type sync round-trip` |
| 3.4b | **Push checkpoint** | All green → push | *(covered by 3.4 commit push)* |

**Exit:** change in app → popup open shows it; popup toggle → app store updates;
offline popup edit → converges on next ping; tests green, push succeeded.

## Session 4 — Polish, a11y, release

**Goal:** ship-quality.

| # | Checkpoint | Work | Commit |
|---|---|---|---|
| 4.1 | A11y pass on new surfaces | Panel: switches are real `<input type=checkbox>` with labels (existing switch primitive), `aria-hidden` on group icons, panel is labelled, keyboard-navigable chip editor (add input focus, chip remove buttons focusable). Popup section: labelled switches, kept row is a list item with visible text (not color-only) | `fix(ui): a11y for the File types panel` |
| 4.2 | Edge hardening | Verify: master-off short-circuit, all-off, no-extension+octet-stream, `.torrent`, list-removed default extension (T10), disjoint-list edit collision (T11), Firefox saved-vs-rendered + type-gate interplay, Alt bypass unaffected | `fix(extension): harden the type gate edge cases` |
| 4 PR | (cont. 4.2) | Re-run full matrix incl. Firefox path | *(same commit)* |
| 4.3 | Docs & changelog | CHANGELOG Unreleased → feature blurb; README "File types" mention in Features list; spec status → Implemented; SESSION-NOTES final entry | `docs: file-type control feature` |
| 4.4 | Final QA + tag | Full suite: `npm run check`, `test_extension.cjs`, `test_filetypes.cjs`, `cargo test --workspace`; light/dark screenshots; final review of all commits; tag `v0.7.0` if maintainer blessing, else leave on main | `chore(release): 0.7.0` *(only if version bump decided)* |

**Exit:** feature complete per spec §13 acceptance criteria; everything pushed.

---

## Acceptance map (spec §13 → sessions)

| Spec criterion | Where covered |
|---|---|
| 1. Group off → browser keeps (both engine paths) + kept row | S1 (1.2, 1.4), S4 (4.2 Firefox interplay) |
| 2. All-on default = today's behavior | S1 (1.2 default), S4 (4.2) |
|  convergence | S3 (3.1–3.4) |
| 4. Video grabs honor Videos toggle | S1 (1.3) |
| 5. All tests green, fixture T1–T15 both runners | S1/S2/S3 test checkpoints |
| 6. Light/dark screenshots | S2 (2.5) |

## Risk register

| Risk | Mitigation |
|---|---|
| `chrome.storage.sync` size cap (~8KB per item) — five lists + rev fit easily; custom lists could grow | Cap each group list at 100 entries in tidy (app) and on input (UI) |
| Firefox `webRequestBlocking` not granted | Path already conditionally registered; gate runs in `onCreated` there — same module, no extra work |
| Write races (popup write-through vs app save) | Single app store + rev counter; last-writer-wins + warn (spec §9); forward-through-local-API pattern already exists (`via_local_api`) |
| Extension store is per-browser-profile (user has two browsers) | Sync area travels with the profile; documented limitation; app is editor of record |
| Service worker asleep at decision time | Gate reads storage at `shouldTake` time (already async, ~ms) |
| Settings dialog height fixed at 540px — new tab adds height | Panel scrolls within the dialog; five rows + expandable editors fit the existing scroll model |

## SESSION-NOTES.md format (appended every checkpoint)

```
## <date> — Session <n>, checkpoint <n.k> — <commit>
- Done: <one line>
- Tests: <what ran, what passed>
- Decisions: <any spec deviations, with rationale>
- Next: <exact next checkpoint>
```
