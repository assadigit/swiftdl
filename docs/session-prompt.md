# Session kickoff — SwiftDL file-type control

You are resuming work on the **file-type gate** feature for SwiftDL (fork:
`assadigit/swiftdl`). This prompt gives every new session its full context.
The repo is at `/home/z/my-project/swiftdl` (cloned, remote set, token below).

## 0. First five minutes of every session

1. `cd /home/z/my-project/swiftdl && git status && git log --oneline -8` — see
   where things stand. **The sandbox recycles between sessions and the clone
   does NOT survive** (lost before Sessions 2 and 3): if
   `/home/z/my-project/swiftdl` is missing,
   `git clone https://github.com/assadigit/swiftdl.git` and continue.
2. Read, in this order:
   - `docs/SESSION-NOTES.md` (history of what every checkpoint did)
   - `docs/spec-filetype-gate.md` (THE binding spec)
   - `docs/plan-filetype-gate.md` (this session's checkpoints)
3. Run the quick health check: `cd app && npm install && npm run check`
   (also runs `tools/test_filetypes.cjs`), `node ../tools/test_extension.cjs`,
   and `bash /home/z/my-project/toolchain/env.sh cargo test --workspace`
   (Rust is touched in 4.2; see §5b for the toolchain).
4. Check `git log origin/main..HEAD` — anything unpushed? Push it if it's a
   finished checkpoint; if it's WIP (`chore(wip)`), finish it first.

## 1. Mission

Users choose which file types SwiftDL takes over from the browser — five
groups (Videos, Documents, Compressed, Pictures, Others), each on/off, set
from the app's Settings → File types tab and quick-toggled in the extension
popup. Groups off → the browser keeps those downloads. The gate is live on
the extension side (Session 1), the app side (Session 2), and the two stores
sync (Session 3): the app pushes its resolved groups on ping/handoff
replies, the popup writes through to the app store, and "Manage in SwiftDL"
jumps to the File types tab. **This session polishes it to ship quality**:
a11y on every new surface, edge-case hardening, docs, final QA, and the
`v0.7.0` release.

Authoritative docs (read them; do not guess): `docs/spec-filetype-gate.md`
(§6/§7 gate, §9 sync, §10 UI, §12 test matrix, §13 acceptance),
`docs/plan-filetype-gate.md` (Session 4 checkpoints),
`docs/SESSION-NOTES.md` (appended every checkpoint).

## 2. Where things stand (Sessions 1–3 done, all pushed; main at `afdea48`)

Session 1 (commits `4b890ed..1c5c46b`): the gate is live on the extension
side — `shouldTake` ends with the type gate, Firefox `fileResponse` passes
the real Content-Type in, `lastKept` powers a "kept by browser" row with
"Download with SwiftDL anyway", video grabs honor the Videos toggle, the
popup has five live toggles.

Session 2 (commits `aa980bb..a20399b`): the app side. `settings.rs` has
`FileTypeGroup`/`file_type_groups`/`file_types_rev` with `tidy_file_types()`;
the File types tab (Settings, between Browser and About) is fully usable;
`util.ts` has the fixture-aligned gate copy; clipboard-watch and grabber
follow the gate; `tools/test_filetypes.cjs` runs inside `npm run check`;
light/dark screenshots at `docs/assets/types-{light,dark}.png`.

Session 3 (commits `8f7a4db..afdea48`): the sync layer. App→extension push
on ping/handoff/native replies (`fileTypes: {groups, rev, enabled}` in
`rpc.rs`/`native_host.rs`); extension `mergeFileTypes` merges on newer rev,
defers while `pendingSync`; popup write-through via `swiftdl.filetypes` RPC /
native `{type:"filetypes"}` / `pendingSync` when offline; master
"Take over downloads" row on both surfaces; "Manage in SwiftDL" →
`--filetypes` → Settings opens on the File types tab (warm event + cold
start). Wire shape: the extension speaks a name-keyed object, settings.json
stores a list; `file_types_wire`/`file_types_from_wire` in `settings.rs` own
the translation (`from_wire` refuses junk). Tests: cargo 77+14 green,
harness gate + T14/T15 sync block green, `npm run check` green.

Known limitations (this session resolves them):
- A11y gaps on the new surfaces (4.1): panel switches are already real
  `<input type=checkbox>` with labels (verified: `main.ts:1207-1215` has
  `aria-hidden` icons, `aria-label`s on switches/chip-remove/add-input), but
  verify the whole tab is keyboard-navigable end to end and the popup rows
  (`popup.js:160`) — the group toggles there have no `aria-label` on the
  input (the `<label class="row">` wraps text, so it likely works, but the
  kept row and media list need checking against §10.2: visible text, not
  color-only).
- Mock mode does not bump `fileTypesRev` on save; the real backend does
  (harmless; leave as is unless trivial).
- GitHub Actions shows zero runs on the fork (pushes succeed and refs
  verify; verify by ref comparison and flag in the report).
- The spec header still says "Approved for implementation (2026-12-09)" —
  4.3 flips it to Implemented.

## 3. What each session covers

- Session 1 — Gate core (extension): DONE 2026-12-09.
- Session 2 — App settings + panel UI: DONE 2026-12-10.
- Session 3 — Sync: DONE 2026-12-10 (`8f7a4db..afdea48`).
- Session 4 — Polish: a11y pass, edge hardening (T10/T11, Firefox interplay,
  master-off), docs/CHANGELOG, final QA, `v0.7.0` tag (THIS SESSION).
- Find the exact checkpoint in SESSION-NOTES.md (last "Next:" line).

## 4. Session 4 checkpoints (from the plan, binding)

4.1 A11y pass — panel: switches are real `<input type=checkbox>` with
    labels (existing switch primitive), `aria-hidden` on group icons, panel
    is labelled, keyboard-navigable chip editor (add input focus, chip
    remove buttons focusable — already `button` elements, verify Tab order
    and visible focus). Popup: labelled switches, kept row is a list item
    with visible text (not color-only), media-list off-state is text+icon.
    Walk the panel and popup with the keyboard only; fix what traps or
    hides focus. Add a11y cases to the harness where cheap (e.g. assert the
    rendered rows contain `aria-label`/`role` attributes). → `fix(ui): a11y
    for the File types panel` (scope `ui` if only panel, `extension` too if
    popup markup changes — keep one commit; note the scope choice in
    SESSION-NOTES).
4.2 Edge hardening — verify and fix: master-off short-circuit (T13 exists;
    confirm it also disables video grabs per §5's "All off" and the popup
    all-off hint at `popup.js:130`), all-off, no-extension+octet-stream
    (T9), `.torrent` (T12), list-removed default extension (T10),
    disjoint-list edit collision (T11), Firefox saved-vs-rendered filename
    + type-gate interplay (§6 Firefox path: Content-Disposition first, then
    gate before `cancel`), Alt bypass unaffected (explicit-intent list §3).
    Where the harness can't reach (real Firefox, real Alt-click), verify by
    code reading and note it as such in SESSION-NOTES — do not fake it.
    Re-run the full matrix incl. the Firefox path sims. → `fix(extension):
    harden the type gate edge cases` (+ `feat(app)`/`fix(app)` Rust commits
    first if hardening needs Rust changes).
4.3 Docs & changelog — CHANGELOG Unreleased stays (already has the three
    feature blurbs; re-read for accuracy and add the a11y/master-row/jump
    specifics if missing); README "Features" list (§ at line ~139) gains a
    "File types" bullet — one sentence, plain voice, no marketing; spec
    status → "Implemented (2026-12-10)"; SESSION-NOTES final feature entry.
    → `docs: file-type control feature`
4.4 Final QA + tag — full suite (`npm run check`, `test_extension.cjs`,
    `test_filetypes.cjs`, `cargo test --workspace`); check light/dark
    screenshots still match the panel (`docs/assets/types-{light,dark}.png`);
    re-read every Session 1–4 diff once for leftovers; check the plan's
    acceptance map row by row against reality; then decide `v0.7.0`:
    **default to tagging** (`git tag v0.7.0 <final-commit> && git push
    origin refs/tags/v0.7.0`) — CHANGELOG has no version bump yet, so if
    you tag, move the Unreleased block into `## [0.7.0] - 2026-12-10` in
    the same commit; if you find a real reason not to release (red suite,
    broken acceptance criterion), leave it on main and say why. →
    `chore(release): 0.7.0` (only if the tag lands).

Exit: spec §13's six acceptance criteria hold; everything pushed; tag
landed or an explicit reason it didn't.

## 5. Key code map (S1+S2+S3 landmarks; verified through `afdea48`)

Extension side:
- Shared classify module (S1) — `extension/filetypes.js`
  (`SwiftDLFileTypes`: GROUPS, ORDER, `defaultFileTypes()` §8.1 shape,
  classify §8.3). Truth table: `extension/tests/filetypes-fixture.json`.
- The gate — `extension/background.js` `shouldTake` (type gate at the
  end), `fileResponse` (Firefox: Content-Disposition filename, then gate
  before `cancel`), `recordKept` → `storage.local.lastKept`, `anyway`
  handler.
- Connection paths — `background.js` `ping()` (native first, then the
  port path), `show` case (forwards the `filetypes` flag → `--filetypes`).
- Sync (S3) — `background.js` `mergeFileTypes` (newer rev wins, defer while
  `pendingSync`, retry pending write first, `enabled` rides along);
  `apiCall` merges port replies; `ping()`/`sendToApp` merge helper replies.
- Popup surfaces — `extension/popup.html`, `popup.js`: five toggles
  (`renderTypes`/`typeList.onchange` — writes local, then `filetypes-set`,
  `pendingSync` on double failure), master row (`enabled`), kept row,
  videos-off hint (`popup.js:127`), all-off hint (`popup.js:130`),
  `storage.onChanged` re-render, `$("manage")` → `{type:"show",
  filetypes:true}`.
- Extension settings store — `chrome.storage.sync`, `DEFAULTS` in
  `background.js:13` (`enabled`, `minSizeKB`, `disabledSites`, `fileTypes:
  {rev, pendingSync, groups}`).

App side:
- Settings model — `app/src-tauri/src/settings.rs`: `FileTypeGroup`,
  `file_type_groups`, `file_types_rev`, `take_over_downloads`,
  `tidy_file_types()`, `default_file_type_groups()`,
  `file_types_wire`/`file_types_from_wire` (junk-refusing); rev bump in
  `manager.rs set_settings` (only when the resolved groups changed).
- RPC surface — `app/src-tauri/src/rpc.rs`: METHODS, `aria2.getVersion`,
  `swiftdl.download`, `swiftdl.filetypes` (validate → tidy → bump →
  answer rev); replies carry `fileTypes` via `Backend::file_types`.
- Native host — `app/src-tauri/src/native_host.rs`: `handle()` (ping/
  download/show/prepare/filetypes), `file_types_reply` (embeds groups+rev
  from settings.json), `via_local_api_filetypes` (forwards when the app
  runs), `save_file_types` (direct persist otherwise),
  `parse_filetypes_arg`/`wants_filetypes_tab`.
- Single-instance args — `app/src-tauri/src/main.rs:94-142`:
  `--filetypes` shows the window and emits `filetypes`; cold start sets a
  one-shot flag the UI reads at boot.
- UI panel — `app/ui/index.html` (`data-tab="types"` nav + panel; master
  row `set-takeover` at index.html:250), `app/ui/src/main.ts`
  `openSettings("types")` (:1056; File types section ~:1182-1260),
  `util.ts` gate copy (`classify`, `gateExtOf`, `takesOver`), `mock.ts`
  (mock store).
- `get_state` — `app/src-tauri/src/commands.rs:33` (Settings wholesale:
  fileTypeGroups, fileTypesRev, takeOverDownloads).

Tests: `tools/test_extension.cjs` (fixture rows + gate sims + T14/T15 sync
block), `tools/test_filetypes.cjs` (UI copy vs fixture; inside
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

- Per-session branch off main: `feature/filetype-gate-s4` (this session).
- A checkpoint = commit + push, in the plan's order, with the plan's
  Conventional Commit message (scope `extension`, `app`, `ui` or `release`).
- Tests before push: `npm run check` (in `app/`),
  `node tools/test_extension.cjs`, `cargo test --workspace` whenever Rust
  is touched. Don't leave a checkpoint half-pushed. Sessions may span
  breaks (sandbox recycling) — fine as long as each checkpoint is pushed
  before you stop.
- Strings are final (spec §10.4). If a session must change a string, edit
  the spec in the same commit with rationale.
- The fixture `extension/tests/filetypes-fixture.json` is the single truth
  for classify on all sides; any copy (extension, UI, tests) must pass it.
- Mock-first development: `cd app && npm run dev` → http://localhost:5179
  runs the full UI with mock.ts (no Rust build). 4.1 is mostly UI/mock
  work; 4.2 is extension + possibly Rust — use the harnesses and unit
  tests there.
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
   converge per §9. 4. Video grabs honor the Videos toggle with visible
   off-state. 5. All tests green, fixture T1–T15 on both runners. 6. Light
   + dark screenshots on the new panel.

Session 4's slice: every criterion holds at the final tag — re-verify
each one (the acceptance map in the plan rows them against sessions; S4
owns the Firefox interplay re-check in 4.2 and the final go/no-go in 4.4).
A11y: the new surfaces are keyboard-usable and screen-reader-labelled.
Docs: README/CHANGELOG/spec-status current. Release: `v0.7.0` tagged and
pushed, or an explicit reason it wasn't.

Token for the next session: the one in the kickoff message (a fresh one if
it has expired); it is only ever used in push URLs, never committed.
