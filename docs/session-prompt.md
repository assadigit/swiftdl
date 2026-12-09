# Session kickoff — SwiftDL file-type control

You are resuming work on the **file-type gate** feature for SwiftDL (fork:
`assadigit/swiftdl`). This prompt gives every new session its full context.
The repo is at `/home/z/my-project/swiftdl` (cloned, remote set, token below).

## 0. First five minutes of every session

1. `cd /home/z/my-project/swiftdl && git status && git log --oneline -8` — see
   where things stand.
2. Read, in this order:
   - `docs/SESSION-NOTES.md` (history of what every checkpoint did)
   - `docs/spec-filetype-gate.md` (THE binding spec)
   - `docs/plan-filetype-gate.md` (this session's checkpoints)
3. Run the quick health check: `cd app && npm install && npm run check`
   (Node/tsc), `node ../tools/test_extension.cjs`, and
   `cargo test --workspace` if any Rust is touched.
4. Check `git log origin/main..HEAD` — anything unpushed? Push it if it's a
   finished checkpoint; if it's WIP (`chore(wip)`), finish it first.

## 1. Mission

Users must be able to choose **which file types SwiftDL takes over from the
browser** — five groups (Videos, Documents, Compressed, Pictures, Others),
each on/off, set from a new **File types** tab in the app's Settings and from
quick-toggles in the extension popup. Groups off → the browser keeps those
downloads. Verified during investigation: **no format check exists anywhere
today** — the gate was added in Session 1 to `extension/background.js`
`shouldTake()` (and the Firefox `fileResponse` path). Remaining work: the
app side (settings model + File types tab), the sync layer (app = editor of
record; extension store = cache; push piggybacks on ping/handoff replies;
popup writes through), then polish.

**Authoritative docs (read them; do not guess):**
- Spec: `docs/spec-filetype-gate.md` — problem, groups, decision flow, data
  model, classification algorithm, sync design, UI, strings, test matrix T1–T15.
- Plan: `docs/plan-filetype-gate.md` — 4 sessions × checkpoints, commit
  messages, acceptance map, risk register.
- History: `docs/SESSION-NOTES.md` — appended at every checkpoint.

## 2. Where things stand (Session 1 done)

The gate is live on the extension side: a group off keeps those downloads
in the browser on both engine paths (Chromium `onCreated`/determining
filename + Firefox `fileResponse`), `lastKept` powers a "kept by browser"
row with "Download with SwiftDL anyway" (explicit intent, new `anyway`
handler), video grabs honor the Videos toggle, and the popup has five live
toggles. Commits `4b890ed..1c5c46b` on `main`. Known limitations: popup
toggles write the extension store only (write-through is Session 3); the
`show` message carries a `filetypes` flag the app doesn't understand yet
(Session 3); GitHub Actions shows zero runs on the fork (pushes succeed and
refs verify; CI not executing — check the Actions tab, likely needs
enabling).

## 3. What each session covers

- **Session 1 — Gate core (extension): DONE 2026-12-09.**
- **Session 2 — App settings + panel UI (THIS SESSION):** `settings.rs`
  model (`fileTypeGroups`, rev, tidy), `get_state` exposure, File types tab
  (master row, five group rows with chip editors, reset), gate the
  clipboard-watch + grabber paths, UI tests.
- **Session 3 — Sync:** ping/handoff reply push, `swiftdl.filetypes` RPC +
  native fallback, popup write-through + pendingSync, jump-to-panel, sync tests.
- **Session 4 — Polish:** a11y pass, edge hardening (T10/T11, Firefox interplay,
  master-off), docs/CHANGELOG, final QA, light/dark screenshots.

Find the exact checkpoint you're on in `SESSION-NOTES.md` (last "Next:" line).

## 4. Working rules

- **Per-session branch** off `main`: `feature/filetype-gate-s<n>` (this
  session: `feature/filetype-gate-s2`).
- **A checkpoint = commit + push.** Finish each row in the plan's session
  table, then `git add -A && git commit` with the plan's Conventional Commit
  message and `git push`. Don't leave a checkpoint half-pushed. Sessions may
  span breaks (sandbox recycling) — that's fine as long as each checkpoint is
  pushed before you stop work.
- **Conventional Commits**, scopes: `extension`, `app`, `ui`, `release`
  (CONTRIBUTING.md).
- **Strings are final** (spec §10.4). If a session must change a string, edit
  the spec in the same commit with rationale.
- **Tests before push:** `npm run check` (in `app/`), `node
  tools/test_extension.cjs`, `cargo test --workspace` when Rust touched (S2
  touches Rust in 2.1/2.2 — run it). The fixture
  `extension/tests/filetypes-fixture.json` is the single truth for classify
  on all sides; the UI copy of classify must pass it too (2.4/2.5).
- **Mock-first development:** `cd app && npm run dev` → http://localhost:5179
  runs the full UI with `mock.ts` simulating downloads — no Rust build needed
  for UI work (CONTRIBUTING.md "UI only"). The panel must be fully usable in
  mock mode before 2.2 wires the real store.
- **Both themes** on every UI change; screenshot light+dark for the changelog
  (2.5 saves them under `docs/assets/`).
- **No new dependencies** (the project is deliberately dependency-light).
- **CI:** every push runs `ci.yml` (fmt + clippy + test). Keep it green.
  Note: Actions currently shows zero runs on the fork — if it is still not
  executing after this session's pushes, flag it again in the report; don't
  block on it (verify pushes by ref comparison instead).

## 5. Key code map (verified; S1 landmarks added)

| What | Where |
|---|---|
| Shared classify module (S1) | `extension/filetypes.js` (`SwiftDLFileTypes`: GROUPS, ORDER, defaultGroups, classify, extOf) |
| The gate, live since S1 | `extension/background.js` `shouldTake()` (type gate at the end), `fileResponse()` (Firefox, passes `mime`), `recordKept()` → `storage.local.lastKept`, `anyway` message handler |
| Popup surfaces (S1) | `extension/popup.html` (File types section + kept row), `popup.js` (renderTypes, renderKept, GROUP_ICON), `popup.css` |
| Extension settings store | `chrome.storage.sync`, `DEFAULTS` in `background.js` (now includes `fileTypes` in spec §8.1 shape) |
| **S2.1 settings model** | `app/src-tauri/src/settings.rs` (Settings struct, BUILT_IN categories, `tidy_categories` — mirror this pattern for `FileTypeGroup`, `file_type_groups`, `file_types_rev`, `tidy_file_types`) |
| **S2.2 API surface** | `app/src-tauri/src/commands.rs` `get_state` → `app/ui/src/api.ts` (typed `Settings`) → `app/ui/src/mock.ts` (default state) |
| **S2.3 File types tab** | `app/ui/index.html` (settings nav `data-tab`, panels) + `app/ui/src/main.ts` (~1040–1300); existing switch primitive + confirm popover patterns live there |
| **S2.4 app-side gate** | `app/ui/src/util.ts` gains `classify` (fixture-aligned); `app/ui/src/main.ts:776` hardcoded clipboard regex → `classify`; grabber result rows get a "browser keeps" tag when group off |
| RPC port (Session 3) | `app/src-tauri/src/rpc.rs` (dispatch, `aria2.getVersion`, `swiftdl.download`) |
| Native host (Session 3) | `app/src-tauri/src/native_host.rs` (message handling, `via_local_api`) |
| Single-instance arg jumps (Session 3) | `app/src-tauri/src/main.rs:94-142` (`--add`, `--prepare`, `--open`) |
| Video player button | `extension/content.js` (S1: `.btn.dimmed` off-state + hint) |
| Extension test harness | `tools/test_extension.cjs` (S1: fixture rows + gate sims; `sync` overlay sets store states) |
| Mock backend for UI dev | `app/ui/src/mock.ts` |
| **S2.5 UI test** | new `tools/test_filetypes.cjs` (fixture vs `util.ts` classify), wire into `npm run check` |

## 5b. Push credentials

Pushes go to `https://github.com/assadigit/swiftdl.git`. Do **not** put any
token inside a file that is committed — GitHub's push protection blocks pushes
containing credential strings, and the token must never enter git history.

Push by URL with the token from the chat (never store it in the repo, and
never let it appear in command output — pipe through
`sed 's/ghp_[A-Za-z0-9]*/<redacted>/g'`):

```
git push https://<TOKEN>@github.com/assadigit/swiftdl.git HEAD:main
```

Use the token the **user** provides in the chat. If pushes fail
authentication, stop and ask the user for a fresh token. After each push,
verify with `git fetch origin && git log origin/main..HEAD` (must be empty).

## 6. When you're done with a session

1. Run the full test suite once more (for S2 that includes
   `cargo test --workspace` — Rust is touched).
2. Append to `docs/SESSION-NOTES.md`:
   ```
   ## <date> — Session <n>, checkpoint <n.k> — <commit>
   - Done: …
   - Tests: …
   - Decisions: …
   - Next: …
   ```
3. Commit `docs: session notes` (or amend into the checkpoint commit) and push.
4. Verify the push landed: `git log origin/main..HEAD` is empty, and the CI
   workflow on GitHub shows green (or, if Actions still shows zero runs,
   verify by ref comparison and say so in the report).
5. Report to the user: checkpoint(s) done, commits pushed, what remains.

## 7. Spec acceptance (what "done" means, spec §13)

1. Group off → browser keeps that type on Chromium + Firefox paths, kept row
   shows in popup. 2. All-on default = today's behavior. 3. App/extension
   stores converge per §9. 4. Video grabs honor Videos toggle with visible
   off-state. 5. All tests green, fixture T1–T15 on both runners. 6. Light +
   dark screenshots on the new panel.

Session 2's slice of that: the File types tab exists and works in mock mode,
the app store persists group settings with tidy + rev, the clipboard-watch
and grabber paths respect the gate, and `tools/test_filetypes.cjs` holds the
UI classify copy to the fixture.
