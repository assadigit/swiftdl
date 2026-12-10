# Session kickoff — SwiftDL file-type control

You are resuming work on the **file-type gate** feature for SwiftDL (fork:
`assadigit/swiftdl`). This prompt gives every new session its full context.
The repo is at `/home/z/my-project/swiftdl` (cloned, remote set, token below).

## 0. First five minutes of every session

1. `cd /home/z/my-project/swiftdl && git status && git log --oneline -8` — see
   where things stand. **The sandbox recycles between sessions and the clone
   does NOT survive** (lost before Session 2 and again before this prompt was
   written): if `/home/z/my-project/swiftdl` is missing,
   `git clone https://github.com/assadigit/swiftdl.git` and continue.
2. Read, in this order:
   - `docs/SESSION-NOTES.md` (history of what every checkpoint did)
   - `docs/spec-filetype-gate.md` (THE binding spec)
   - `docs/plan-filetype-gate.md` (this session's checkpoints)
3. Run the quick health check: `cd app && npm install && npm run check`
   (now also runs `tools/test_filetypes.cjs`), `node ../tools/test_extension.cjs`,
   and cargo if Rust is touched this session — see §5b (3.1–3.3 touch Rust:
   `cargo test --workspace` runs at each of those checkpoints and at wrap-up).
4. Check `git log origin/main..HEAD` — anything unpushed? Push it if it's a
   finished checkpoint; if it's WIP (`chore(wip)`), finish it first.

## 1. Mission

Users choose which file types SwiftDL takes over from the browser — five
groups (Videos, Documents, Compressed, Pictures, Others), each on/off, set
from the app's Settings → File types tab and quick-toggled in the extension
popup. Groups off → the browser keeps those downloads. The gate is live on
the extension side (Session 1) and the app side (Session 2): the panel
edits and persists the groups, and the clipboard-watch and grabber paths
respect the gate. The two stores do not talk yet. **This session builds the
sync layer**: the app pushes its resolved groups on ping/handoff replies,
the popup writes through to the app store, and "Manage in SwiftDL" jumps
straight to the File types tab.

Authoritative docs (read them; do not guess): `docs/spec-filetype-gate.md`
(§9 sync protocol, §8.1 storage shapes, §6/§7 gate, §10 UI, §12 test
matrix), `docs/plan-filetype-gate.md` (4 sessions × checkpoints),
`docs/SESSION-NOTES.md` (appended every checkpoint).

## 2. Where things stand (Sessions 1–2 done, all pushed)

Session 1 (commits `4b890ed..1c5c46b`): the gate is live on the extension
side — `shouldTake` ends with the type gate, Firefox `fileResponse` passes
the real Content-Type in, `lastKept` powers a "kept by browser" row with
"Download with SwiftDL anyway", video grabs honor the Videos toggle, the
popup has five live toggles.

Session 2 (commits `aa980bb..a20399b`): the app side. `settings.rs` has
`FileTypeGroup`/`file_type_groups`/`file_types_rev` with `tidy_file_types()`
(called at load and save; rev bumped only when the resolved groups changed).
The File types tab (between Browser and About) is fully usable: five group
rows, chip editor with cross-group moves, confirm-dialog reset, dimming,
summary line. `util.ts` has the fixture-aligned gate copy (`classify`,
`gateExtOf`, `takesOver`); the clipboard-watch regex and the grabber follow
the gate. `tools/test_filetypes.cjs` holds the UI copy to the fixture and
runs inside `npm run check`. Light/dark screenshots: `docs/assets/types-{light,dark}.png`.

Known limitations (all expected; this session or S4 resolves them):
- Popup toggles write `chrome.storage.sync` only — the app never sees them.
- The app's group changes never reach the extension store.
- The popup's "Manage in SwiftDL" sends `{type:"show", filetypes:true}`;
  `background.js` forwards the flag but the app ignores it.
- The master "Take over downloads" row is deferred to 3.2 (it surfaces the
  extension `enabled` state, which becomes writable once write-through
  exists).
- Mock mode does not bump `fileTypesRev` on save; the real backend does.
- GitHub Actions shows zero runs on the fork (pushes succeed and refs
  verify; verify by ref comparison and flag in the report).

## 3. What each session covers

- Session 1 — Gate core (extension): DONE 2026-12-09.
- Session 2 — App settings + panel UI: DONE 2026-12-10.
- Session 3 — Sync (THIS SESSION): ping/handoff push, `swiftdl.filetypes` RPC
  + native fallback, popup write-through + `pendingSync`, the master row,
  jump-to-panel, sync tests.
- Session 4 — Polish: a11y pass, edge hardening (T10/T11, Firefox interplay,
  master-off), docs/CHANGELOG, final QA, `v0.7.0` tag.
- Find the exact checkpoint in SESSION-NOTES.md (last "Next:" line).

## 4. Session 3 checkpoints (from the plan, binding)

3.1 Ping push — `rpc.rs`: `aria2.getVersion` and `swiftdl.download` success
    replies carry `fileTypes: {groups, rev}`; `native_host.rs` ping + show +
    download replies carry it (read `settings.json`, embed resolved groups +
    rev — the helper process reads the file; it has no manager). Extension
    merges when the pushed rev is newer than its stored rev AND it has no
    `pendingSync`. → `feat(app): push file-type groups on ping and handoff
    replies`
3.2 Write-through — `rpc.rs` new `swiftdl.filetypes` method (validate,
    tidy, persist, bump rev, return rev — go through the running manager's
    settings path or a settings-file write that matches it); `native_host.rs`
    new `{type:"filetypes"}` handler (persist to `settings.json`; if the app
    is running, forward via the local API to avoid write races — same
    pattern as `via_local_api`); popup toggle handler: local write (instant
    gate effect) → port call → native fallback → `pendingSync: true` when
    both fail, retried on the next successful ping/handoff, deferring
    incoming pushes while pending. Land the master "Take over downloads"
    row here too (it writes `enabled` through the same path). →
    `feat(extension): popup write-through for file-type settings`
3.3 Jump to panel — app `--filetypes` single-instance arg (like
    `--add`/`--prepare` in `main.rs:94-142`): opens the main window's
    Settings on the File types tab. The extension already sends
    `{type:"show", filetypes:true}` (`background.js:515`); `native_host.rs`
    maps it to `--filetypes`. `openSettings("types")` in `main.ts` already
    accepts a tab name; check `main.rs`'s single-instance hook and how args
    reach the UI window. → `feat(app): open Settings on the File types tab
    from the popup`
3.4 Sync tests — `test_extension.cjs` simulates the push merge (fixture
    rows T14/T15): newer-rev merge, `pendingSync` defers push,
    last-writer-wins warn; `cargo test` for `swiftdl.filetypes` persist +
    rev bump + the native-host filetypes path. Push with the 3.4 commit. →
    `test(app): file-type sync round-trip`

Exit: change in app → popup open shows it; popup toggle → app store
updates; offline popup edit → converges on next ping; tests green; push
succeeded.

## 5. Key code map (verified this session; S1+S2 landmarks included)

Extension side:
- Shared classify module (S1) — `extension/filetypes.js`
  (`SwiftDLFileTypes`: GROUPS, ORDER, `defaultFileTypes()` §8.1 shape,
  classify §8.3). Truth table: `extension/tests/filetypes-fixture.json`.
- The gate — `extension/background.js` `shouldTake` (type gate at the
  end), `fileResponse` (Firefox), `recordKept` → `storage.local.lastKept`
  (:146), `anyway` handler (:519).
- Connection paths — `background.js` `ping()` (:109 native first, then the
  `apiConfig()`/`apiCall("swiftdl.download")` port path, :85-115), `show`
  case (:515, already forwards a `filetypes` flag).
- Popup surfaces — `extension/popup.html`, `popup.js`: five toggles in
  `renderTypes`/`typeList.onchange` (:141-168 — the write-through hook
  point), `checkConnection` (:45, pings on every popup open), `$("manage")`
  → `{type:"show", filetypes:true}` (:170).
- Extension settings store — `chrome.storage.sync`, `DEFAULTS` in
  `background.js:13` (`enabled`, `minSizeKB`, `disabledSites`,
  `fileTypes: {rev, pendingSync, groups}`).

App side:
- Settings model (S2.1) — `app/src-tauri/src/settings.rs`: `FileTypeGroup`,
  `file_type_groups`, `file_types_rev`, `tidy_file_types()`,
  `default_file_type_groups()`; rev bump in `manager.rs set_settings`
  (:390, only when the resolved groups changed).
- RPC surface — `app/src-tauri/src/rpc.rs`: METHODS list (:91-94),
  `aria2.getVersion` (:175), `swiftdl.download` (:231, `hand_over`).
- Native host — `app/src-tauri/src/native_host.rs`: `handle()` match on
  `type` (:57: ping/download/show/prepare), `via_local_api` (:98),
  `parse_prepare_arg`/`parse_add_arg` (:322/:329), `launch_app` (:156).
- Single-instance args — `app/src-tauri/src/main.rs:94-142`
  (single-instance plugin + setup: prepare → incoming → show_main_window;
  the `--filetypes` hook lands here).
- UI panel (S2.3) — `app/ui/index.html` (`data-tab="types"` nav + panel),
  `app/ui/src/main.ts` `openSettings(tab)` (:1056; the File types section
  starts :1182), `util.ts` gate copy (`classify`, `gateExtOf`,
  `takesOver`), `mock.ts` (mock store).
- `get_state` — `app/src-tauri/src/commands.rs:33` (serializes Settings
  wholesale; fileTypeGroups/fileTypesRev flow through).

Tests: `tools/test_extension.cjs` (fixture rows + gate sims + sync overlay
stubs), `tools/test_filetypes.cjs` (UI copy vs fixture; inside
`npm run check`), `ci.yml` runs both + `cargo test --workspace`.

## 5b. Toolchain (Rust) — read before any cargo work

The sandbox has no root and no system Rust/webkit dev packages. A
user-space toolchain lives at `/home/z/my-project/toolchain` (survives
recycles; 654M): `debs/` + `sysroot/` (webkit2gtk-4.1, gtk3, soup3,
javascriptcore, epoxy, dbus, atk, X11 dev trees) and `env.sh`.

`~/.cargo` does NOT survive a recycle — if `cargo` is missing, reinstall
it (fast; no crates.io download needed):

    cd /home/z/my-project/toolchain/src && curl -sSf https://sh.rustup.rs -o rustup-init.sh && sh rustup-init.sh -y --default-toolchain stable --profile minimal

Always run cargo through the wrapper (adds sysroot pkg-config, link and
runtime paths):

    bash /home/z/my-project/toolchain/env.sh cargo test --workspace

If `toolchain/` itself is gone (fresh sandbox), rebuild it: the exact
recipe is in the Session 2 wrap-up entry of `SESSION-NOTES.md`; the short
version is `mkdir -p toolchain/debs` → `apt-get download <pkgs>` for
webkit2gtk-4.1-dev, gtk-3-dev and their `Requires` trees (epoxy,
cloudproviders, wayland, xi, xrandr, xcursor, xfixes, xcomposite, xdamage,
xinerama, xkbcommon, dbus, systemd-dev, atk-bridge, xtst, x11, egl-dev…;
correct names via `apt-cache search --names-only '^lib<pkg>'`, some are
not the `t64` variants the CI uses) → `dpkg-deb -x` each into
`toolchain/sysroot/`. It was built by iterating `cargo test` → reading the
missing-package errors → downloading → repeating (about three passes);
expect the same. Nothing under `toolchain/` is ever committed; it lives
outside the repo.

## 6. Working rules

- Per-session branch off main: `feature/filetype-gate-s3` (this session).
- A checkpoint = commit + push, in the plan's order, with the plan's
  Conventional Commit message (scope `extension`, `app`, `ui` or `release`).
- Tests before push: `npm run check` (in `app/`),
  `node tools/test_extension.cjs`, `cargo test --workspace` whenever Rust
  is touched (3.1–3.3 all touch Rust). Don't leave a checkpoint half-pushed.
  Sessions may span breaks (sandbox recycling) — fine as long as each
  checkpoint is pushed before you stop.
- Strings are final (spec §10.4). If a session must change a string, edit
  the spec in the same commit with rationale.
- The fixture `extension/tests/filetypes-fixture.json` is the single truth
  for classify on all sides; any copy (extension, UI, tests) must pass it.
- Mock-first development: `cd app && npm run dev` → http://localhost:5179
  runs the full UI with mock.ts (no Rust build). The sync layer is mostly
  Rust + extension JS, so mock mode only helps for the jump-to-panel UI
  (3.3); test 3.1/3.2 through the harnesses and unit tests.
- No new dependencies. CI (`ci.yml`) runs on every push; keep it green —
  if Actions still shows zero runs, verify by ref comparison and flag it.

## 7. Push credentials

Pushes go to https://github.com/assadigit/swiftdl.git. Never put the token
in a committed file or let it enter git history (GitHub push protection
blocks credential strings). Push by URL with the token from the chat:

    git push https://<TOKEN>@github.com/assadigit/swiftdl.git HEAD:main

If pushes fail authentication, stop and ask for a fresh token. After each
push, verify with `git fetch origin && git log origin/main..HEAD` (must be
empty).

## 8. When you're done with a session

1. Run the full suite once more (`npm run check`, `test_extension.cjs`,
   `cargo test --workspace`).
2. Append to `docs/SESSION-NOTES.md` per checkpoint:
   `## <date> — Session <n>, checkpoint <n.k> — <commit>` with
   Done/Tests/Decisions/Next.
3. Commit the docs and push.
4. Verify the push landed (`git log origin/main..HEAD` empty; CI green or
   verified by ref comparison — say which).
5. Report to the user: checkpoint(s) done, commits pushed, what remains.

## 9. Spec acceptance (what "done" means, spec §13)

1. Group off → browser keeps that type on Chromium + Firefox, kept row
   shows. 2. All-on default = today's behavior. 3. App/extension stores
   converge per §9 (THIS SESSION's criterion). 4. Video grabs honor the
   Videos toggle with visible off-state. 5. All tests green, fixture T1–T15
   on both runners. 6. Light + dark screenshots on the new panel.

Session 3's slice: an app-side change is visible in the popup after its
next ping; a popup toggle updates the app store (port or native fallback,
`pendingSync` when offline, converging on the next ping); "Manage in
SwiftDL" opens Settings on the File types tab; the master row works; the
sync round-trip is covered by tests (T14/T15 + cargo).

Token for the next session: the one in the kickoff message (a fresh one if
it has expired); it is only ever used in push URLs, never committed.
