# SwiftDL+ — Next Session Prompt

> **The open directive: none — the owner's word governs the next
> session.** The owner's inline-buttons spec shipped (2026-12-25,
> `534eed5`, DECISIONS #93) and **Session 2 released it as v0.13.7**
> (2026-12-25, `02c4f2f`, DECISIONS #94): the floating row pill
> retired outright for the fixed 118px action slot immediately left of
> the pinned 64px % column — the state button sets, the 400ms filename
> tooltip, Menu/Shift+F10, laterable() grown to the waiting rows,
> app/ui alone. **[Unreleased] is now empty**; the
> release_json_maps_to_the_update fixture pre-sets **v0.13.8**, one
> version above the app. The v0.13.7 lane before it stays as recorded
> (release 496534598, live and Latest with 4 assets). The next
> session's version step is the owner's call — a feature-level change
> would be the honest trigger for 0.14.0, a patch-level for 0.13.8 (the
> fixture already pre-set).

---

## The standing record (what came before the next session)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1 through
10.3, green and published), the five-session UX refresh & upstream
mirror plan closed with **v0.10.0** (DECISIONS #55–#59), the post-plan
owner passes ran through **v0.11.0** (Sessions 24–25.3, DECISIONS
#60–#64), the seven-session queue-control pack shipped as **v0.12.0**
(DECISIONS #65–#72), Session 7 wrapped up without a cut (#73), Session
8 (#74) shipped the download-later basket, released as **v0.13.0**
(#75), Session 9 authored the row/CTA/guide polish spec (#76),
**Session 10 implemented it and Session 10.2 released it as v0.13.1
(#77, #78)**, **Session 11 shipped the owner's two follow-ups** (#79),
**Session 12 shipped the README fork statement and released both as
v0.13.2 (#80)**, **Session 13 shipped the owner's three-part follow-up
and Session 13.2 released it as v0.13.3 (#81, #82)**, **Session 14
shipped the owner's six-part toolbar-and-row pass and Session 14.2
released it as v0.13.4 (#83)**, **the network-graph pack's five
sessions all shipped (Sessions 0–4 wrote the code, #84–#88; Session 5
verified the lane end to end, #89) and Session 5.2 released the lane as
v0.13.5 (#90)**, **Session 6 shipped the owner's three-fix visibility
pass (#91) and Session 6.2 released it as v0.13.6 (#92)**, **the
owner's inline-buttons spec shipped (DECISIONS #93, `534eed5`) and
Inline action slot Session 2 released it as v0.13.7 (#94, this
session's cut)**. The next owner word governs.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested fresh at every cut — now
spans **seventeen tags** (v0.9.9 through v0.13.7) and holds their
macOS/Linux installers pending. Each release body carries its honest
pending-platforms note (the v0.13.7 body reads "seventeen tags now,
v0.9.9 through v0.13.7").

**The inline-action-slot facts the lane locked (DECISIONS #93, now
shipping in v0.13.7):** every row carries one four-column grid
(`34px minmax(0,1fr) 118px 64px`, column-gap 12, right padding 18
left / 16 right) — the tile, the flexing name (a long name
ellipsizes BEFORE the slot), the 118px action slot (3×34px r9 buttons
joined by 8px gaps, right-aligned so More is pinned at the slot's
right edge at a constant x), and the pinned 64px % column (the
reserved EMPTY % column on completed/indeterminate rows keeps every
row's right edge aligned; tabular digits). The bar spans all four
columns below the slot; the 46px/62px row heights stand (34px buttons
fit both — no row grows on hover); the fixed geometry applies at every
width. The state sets (Connecting/Downloading: Pause, Download later,
More; Paused: Resume, Download later, More; Waiting: Start now,
Download later, More; In Download later: Start now, More; Failed:
Retry, More; Completed: Open file, Show in folder, More), every
accessible name carries the filename, the 400ms #tip tooltip rides
pointer AND keyboard focus, Menu / Shift+F10 opens More from a focused
button, and .menu-open keeps the buttons visible while the More menu is
open. Two honest deviations recorded not papered over: the Failed set
drops the spec's Download later (mark_items_later refuses errors by
its Session 8 contract) and the "Completed, file missing → Download
again" set is unrenderable (the item model carries no file-existence
signal). laterable() grew the waiting rows (the backend parks waiting
work directly — the §22 matrix flipped honestly). The remaining-time
line compacts to "(7s)". **(c) Start now's two paths** — waiting rows
ride the expedite command (download_next, "Will download next"),
basket rows ride resume. Verification: the §28 contract group + the
flipped §13/§20/§22/§23 pins in tools/test_download_dialog.cjs (28/28
sections), live-DOM geometry measured (16/16/64 exact, buttons
34×34, gaps 8), 6 captures + 2 VLM rounds in qa/inline-buttons-0/.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the release-records commit (`docs: record Release 0.13.7 (Inline
  action slot Session 2)`) on the v0.13.7 release chore `02c4f2f` (tag
  `v0.13.7`, lightweight exactly like v0.13.6/v0.13.5) on the
  inline-action-slot records `d79453d` on the implementation `534eed5`
  on the release-records commit (`docs: record Release 0.13.6
  (Session 6.2)`) on the v0.13.6 release chore `3e3141a` (tag
  `v0.13.6`) on the Session-6 records `4a317eb` on the Session-6 fix
  `f32acf4` on the v0.13.5 lane (`a49e6c6` tagged, `d668f91` and the
  Sessions 0–4 below). The tree was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+, and the
  README states the fork and its UI/UX/functional differences vs the
  original SwiftDL (fork point v0.6.5).
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is
  empty** (the inline-action-slot entry rode out as [0.13.7] -
  2026-12-25); the [Unreleased] compare link reads v0.13.7...HEAD. The
  full session history lives in PROGRESS.md and DECISIONS.md (numbered,
  **#94 the latest at this writing**). The latest QA dir is
  `qa/inline-buttons-0/` (6 captures + 2 VLM rounds), then
  `qa/network-graph-owner-fixes/`, `qa/network-graph-session-5/`, `-4/`,
  `-3/`, `-2/` and `-0/`.
- **v0.13.7 is live** (latest, release 496534598,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.7): 4 assets
  (SwiftDL_0.13.7_x64-setup.exe 7,066,934 bytes sha256
  f0d07182…7fd6, −35,224 vs 0.13.6 — the payload 24,863,232 bytes,
  305 KB under 0.13.6, the rustc line bump 1.100.1 → 1.101.0 the
  honest cause, the verification carrying the proof the app's own bits
  all ride; the extension zip 47,635 B; the firefox xpi 47,395 B;
  SHA256SUMS.txt 285 B), the public download re-verified
  byte-identical and the public SHA256SUMS.txt matching the public
  exe; the macOS/Linux installers honestly pending the seventeen-tag
  wall.
- Sandbox: **fully recycled a seventh time before this release cut**
  (this recycle kept the clone tree standing — a first; only the
  remote-tracking refs were stale). The recovery path proven again:
  token → fetch/verify the expected head → rustup (the fresh line is
  1.101.0) + `rustup target add x86_64-pc-windows-msvc` + the sysroot
  debs + npm ci per SETUP-RUST-ENV.md → the tooling recreated. What
  this session built and where (all under /home/z/my-project/scripts/
  — survive-recycle): the cut script at `scripts/cut-0.13.7.py` (adapt
  for the next cut), the battery wrapper at `scripts/battery.sh` (the
  FULL §4/§5 env as one runnable), the sysroot provisioner at
  `scripts/provision-sysroot.sh`, the cross-toolchain provisioner at
  `scripts/provision-cross-0.13.7.sh` (the LLVM pool walk — **https +
  curl -L now, plain http 301s**; the NSIS tree — **the trixie `nsis`
  deb is binary-only, the Stubs/Include/Plugins tree rides
  `nsis-common`**; 7zip — **/usr/bin/7z is a wrapper execing
  /usr/lib/7zip/7z, co-locate the real binary + 7z.so**; the pcstub
  under four appindicator names), the build chain at
  `scripts/build-win-0.13.7.sh` (the full env: PATH with the LLVM + 7z
  dirs, ';'-separated INCLUDE/LIB with clang's intrinsic headers
  first, CC/CXX target vars to the clang-cl wrapper, RC=llvm-rc, the
  lld-link target linker, OPENSSL_NO_SSE2_FOR_TESTING,
  CARGO_BUILD_JOBS=1, NSISDIR/NSIS_PATH at the nsiswin tree,
  PKG_CONFIG_PATH at the pcstub; **the tauri CLI via npx takes
  `build` directly after the package spec — a `tauri` prefix lands
  doubled as a CLI arg and dies**), the publish script at
  `scripts/publish-0.13.7.sh` (create/upload/sums/publish phases —
  the REST create-or-get discipline, uploads on the
  uploads.github.com host), the env wrapper at `scripts/cargo-env.sh`
  is GONE (battery.sh carries the §4/§5 env itself), the git auth
  helper at `scripts/git-askpass.sh` (GIT_ASKPASS over the token
  file), the token out-of-repo at `/home/z/my-project/.github-token`
  (never echoed, never committed), the record fragments at
  `scripts/records/`. The cross-build pieces live in /tmp (recycled
  away at the next recycle): /tmp/llvm (trixie LLVM 20.1.8, the #75
  package set + the unsuffixed symlinks), /tmp/msvc (the xwin 0.10.0
  splat pinned SDK 10.0.26100 / CRT 14.44.17.14), /tmp/nsiswin (the
  NSISDIR tree, makensis at its root), /tmp/7zbin (7z + 7z.so
  co-located), /tmp/pcstub, /tmp/sysroot. **The new operational finds
  recorded this session (DECISIONS #94):** the apt.llvm.org pool 301s
  plain http — the walk needs https + -L; the trixie nsis deb is
  binary-only (nsis-common carries the data tree); the Debian 7z
  wrapper wall (co-locate the real binary + .so); the npx tauri-CLI
  doubled-arg trap (`build` directly, no `tauri` prefix); the
  recycled checkout rides 644→755 mode-bit noise on ~1700 files —
  commit only the named files, never `git add -A`. Session 5's
  operational notes stand (agent-browser's hardware mouse events
  no-op in this headless build — dispatch MouseEvent/PointerEvent;
  agent-browser eval prints DOUBLE-encoded JSON — parse twice; the
  battery runs from the repo ROOT; the mock's ubuntu-26.04 COMPLETES
  ~9 min into a run; the `?video` harness freezes the mock's timers;
  the app's document-level Escape closes the inspector; the settings
  dialog re-applies the app theme on save; row selection rides
  mousedown; PIL hairline detection needs the luminance-step method
  with green ink EXCLUDED; page-wide capture means shift ~2 — compare
  CARD-REGION crop means).

## The standing rules (every future session)

1. Read the governing record first: for a release session, the
   release lane's own history (RELEASE-0.9.1.md, the v0.13.x release
   chores in DECISIONS #75/#78/#80/#82/#83/#90/#92/#94) + the tail of
   `DECISIONS.md` and the latest `qa/session-*` dir; re-sync before
   any work (`git pull --ff-only origin main`).
2. Rebuild the sandbox environment per
   `docs/swiftdl-plus/SETUP-RUST-ENV.md` when compiling, and run the
   full battery before and after touching anything: `cd app && npm run
   build && npm run check`; `node tools/test_extension.cjs`; `cargo
   test --workspace` — with the §4/§5 recipe's FULL env
   (`PKG_CONFIG_PATH` + `LD_LIBRARY_PATH` + the `-L /tmp/sysroot`
   rustflags + `CARGO_INCREMENTAL=0` + `CARGO_PROFILE_DEV_DEBUG=0`,
   or the ~10 GB disk wall bites mid-graph). Operational traps are
   recorded in the prior session prompts, `TEST-RESULTS.md` and the
   specs (the sandbox recycles take whole clones with them — the
   remote is the truth; background processes die with the shell, so
   detach anything long-running with `setsid` wrapping the whole
   command — a bare `&` on a chain dies with the tool call, and note
   `A && B &` backgrounds the whole chain: cd inside it does not
   stick; the persistent shell resets its cwd between tool calls —
   use absolute paths every time; a stray backgrounded npm build can
   empty `app/dist` mid-window (vite's emptyOutDir) — if dist reads
   missing, re-run `npm run build` before concluding anything; vite's
   outDir is `app/dist` with root `ui/`, paths print relative to
   `app/`; the mock's default preview auto-starts all three work
   items, so queued-row evidence wants `?queue=scheduled`; the mock
   keeps downloading in real time — frozen knobs (`?queue=laterset`,
   `laterunk`) for byte-stable shots; /tmp is ephemeral across
   RECYCLES but has survived some — re-verify each piece before
   relying on it; `renderList`'s `replaceChildren` wipes non-model DOM
   nodes every tick — a QA probe row must ride a MutationObserver to
   survive the screenshot round-trip; row selection rides `mousedown`
   (dispatch it — the hardware path no-ops in this headless build);
   the download window needs `?confirm=<token>` to boot its views).
   The out-of-CI Windows build's own walls are in DECISIONS #94 (the
   freshest recording), #92, #90, #83, #82, #80, #78 and #75: the
   xwin splat rebuild is the recycle's usual casualty; the
   apt.llvm.org walk needs https + -L; the trixie nsis deb is
   binary-only (nsis-common carries the tree); the Debian 7z wrapper
   wall; ';'-separated INCLUDE/LIB for clang-cl/lld-link (rustc drives
   lld-link — the clang-cl wrapper only compiles, link with `lld-link`
   directly); **the tauri CLI resolves the NSIS compiler at
   $NSISDIR/makensis — the nsiswin tree needs makensis at its root,
   and NSISDIR rides for every makensis call incl. `-VERSION`**; 7-Zip
   by absolute path (7z + 7z.so co-located); makensis honors NSISDIR;
   the appindicator stub .pc entries go under all the names; asset
   re-downloads need octet-stream Accept alone plus -L on the
   **asset-ID endpoint**; asset UPLOADS ride the **uploads.github.com
   host** (the release object's upload_url); resolve the existing
   draft, never POST a parallel one; the SHA256SUMS dir holds only the
   release assets when the sums are assembled.
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   the governing spec's end-of-session format lays out (phase
   completed, summary, files changed, tests run and exact outcomes,
   screenshots and comparison findings, commit hash and push status,
   known issues / remaining work, a ready-to-copy continuation prompt,
   remaining session/effort estimate). When the owner says "release
   it", cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
