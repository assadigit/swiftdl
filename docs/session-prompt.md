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
today** — the gate must be added to `extension/background.js` `shouldTake()`
(and the Firefox `fileResponse` path), plus storage on both sides and a sync
model (app = editor of record; extension store = cache; push piggybacks on
ping/handoff replies; popup writes through).

**Authoritative docs (read them; do not guess):**
- Spec: `docs/spec-filetype-gate.md` — problem, groups, decision flow, data
  model, classification algorithm, sync design, UI, strings, test matrix T1–T15.
- Plan: `docs/plan-filetype-gate.md` — 4 sessions × checkpoints, commit
  messages, acceptance map, risk register.
- History: `docs/SESSION-NOTES.md` — appended at every checkpoint.

## 2. What each session covers

- **Session 1 — Gate core (extension):** `extension/filetypes.js` (classify +
  GROUPS + fixture), wire the gate into `shouldTake`/`fileResponse`, video
  grabs follow the Videos toggle, popup toggles + kept row, extension tests.
- **Session 2 — App settings + panel UI:** `settings.rs` model (`fileTypeGroups`,
  rev, tidy), `get_state` exposure, File types tab (master row, five group rows
  with chip editors, reset), gate the clipboard-watch + grabber paths, UI tests.
- **Session 3 — Sync:** ping/handoff reply push, `swiftdl.filetypes` RPC +
  native fallback, popup write-through + pendingSync, jump-to-panel, sync tests.
- **Session 4 — Polish:** a11y pass, edge hardening (T10/T11, Firefox interplay,
  master-off), docs/CHANGELOG, final QA, light/dark screenshots.

Find the exact checkpoint you're on in `SESSION-NOTES.md` (last "Next:" line).

## 3. Working rules

- **Per-session branch** off `main`: `feature/filetype-gate-s<n>`.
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
  tools/test_extension.cjs`, `cargo test --workspace` when Rust touched. The
  fixture `extension/tests/filetypes-fixture.json` is the single truth for
  classify on all sides.
- **Mock-first development:** `cd app && npm run dev` → http://localhost:5179
  runs the full UI with `mock.ts` simulating downloads — no Rust build needed
  for UI work (CONTRIBUTING.md "UI only"). Only Sessions 2–3 touch Rust.
- **Both themes** on every UI change; screenshot light+dark for the changelog.
- **No new dependencies** (the project is deliberately dependency-light).
- **CI:** every push runs `ci.yml` (fmt + clippy + test). Keep it green.

## 4. Key code map (verified during investigation)

| What | Where |
|---|---|
| The gate to modify | `extension/background.js` `shouldTake()` (line ~139), `fileResponse()` (line ~186, Firefox) |
| Extension settings store | `chrome.storage.sync`, `DEFAULTS` in `background.js:11` |
| Popup | `extension/popup.html`, `popup.js`, `popup.css` |
| App settings | `app/src-tauri/src/settings.rs` (Settings struct, BUILT_IN categories, tidy_categories) |
| State to UI | `app/src-tauri/src/commands.rs` `get_state` → `app/ui/src/api.ts` (typed `Settings`) |
| Settings UI | `app/ui/index.html` (settings nav `data-tab`, panels) + `app/ui/src/main.ts` (~1040-1300) |
| RPC port | `app/src-tauri/src/rpc.rs` (dispatch, `aria2.getVersion`, `swiftdl.download`) |
| Native host | `app/src-tauri/src/native_host.rs` (message handling, `via_local_api`) |
| Single-instance arg jumps | `app/src-tauri/src/main.rs:94-142` (`--add`, `--prepare`, `--open`) |
| Clipboard-watch gate to replace | `app/ui/src/main.ts:776` (hardcoded regex) |
| Video player button | `extension/content.js` |
| Extension test harness | `tools/test_extension.cjs` |
| Mock backend for UI dev | `app/ui/src/mock.ts` |

## 4b. Push credentials

Pushes go to `https://github.com/assadigit/swiftdl.git`. Do **not** put any
token inside a file that is committed — GitHub's push protection blocks pushes
containing credential strings, and the token must never enter git history.

Configure the remote once per session (the sandbox can be recycled):

```
git remote set-url origin https://<TOKEN>@github.com/assadigit/swiftdl.git
```

Use the token the **user** provides in the chat (it was used to create the
fork and clone; it is never stored in this repo). If pushes fail
authentication, stop and ask the user for a fresh token.

## 5. When you're done with a session

1. Run the full test suite once more.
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
   workflow on GitHub shows green.
5. Report to the user: checkpoint(s) done, commits pushed, what remains.

## 6. Spec acceptance (what "done" means, spec §13)

1. Group off → browser keeps that type on Chromium + Firefox paths, kept row
   shows in popup. 2. All-on default = today's behavior. 3. App/extension
   stores converge per §9. 4. Video grabs honor Videos toggle with visible
   off-state. 5. All tests green, fixture T1–T15 on both runners. 6. Light +
   dark screenshots on the new panel.
