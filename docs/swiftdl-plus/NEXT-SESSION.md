# SwiftDL+ — Next Session Prompt

> **The open directive: none — the owner's word governs the next
> session.** The owner's cancel ask shipped (2026-12-25, `fa71e0f`,
> DECISIONS #95) and **Sessions 3/3.2 released it as v0.13.8**
> (2026-12-25, `2e84579`, DECISIONS #96): every on-going / in-progress
> row now carries a fourth inline action — Cancel, the x glyph
> immediately left of More, riding the item menu's own askDelete confirm
> (never bypassed) — with the slot widened 118px → 160px as one lane for
> every row (More pinned at the same x, the % column still pinned at
> 64px), the parked basket/failed/completed sets unchanged, app/ui
> alone. **[Unreleased] is now empty**; the
> release_json_maps_to_the_update fixture pre-sets **v0.13.9**, one
> version above the app. The v0.13.7 lane before it stays as recorded
> (release 496534598). The next session's version step is the owner's
> call — a patch-level 0.13.9 (the fixture already pre-set) or a
> feature-level 0.14.0.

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
Inline action slot Session 2 released it as v0.13.7 (#94)**, and **the
owner's cancel ask shipped (DECISIONS #95, `fa71e0f`) and Sessions 3/
3.2 released it as v0.13.8 (#96, this session's cut)**. The next
owner word governs.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested fresh at every cut — now
spans **eighteen tags** (v0.9.9 through v0.13.8) and holds their
macOS/Linux installers pending. Each release body carries its honest
pending-platforms note (the v0.13.8 body reads "eighteen tags now,
v0.9.9 through v0.13.8").

**The inline-action-slot facts the lane locked (DECISIONS #93/#95, now
shipping in v0.13.8):** every row carries one four-column grid
(`34px minmax(0,1fr) 160px 64px`, column-gap 12, right padding 18
left / 16 right) — the tile, the flexing name (a long name
ellipsizes BEFORE the slot), the **160px action slot (4×34px r9
buttons joined by 8px gaps — the cancel ask's fourth button; the
three-button states right-align inside the same lane so More stays
pinned at the slot's right edge at a constant x)**, and the pinned
64px % column (the reserved EMPTY % column on completed/indeterminate
rows keeps every row's right edge aligned; tabular digits). The bar
spans all four columns below the slot; the 46px/62px row heights
stand (34px buttons fit both — no row grows on hover); the fixed
geometry applies at every width. The state sets (Connecting/
Downloading: Pause, Download later, **Cancel**, More; Paused in queue
(user/globalhold/shutdown origins): Resume, [Download later where
laterable], **Cancel**, More; Waiting: Start now, Download later,
**Cancel**, More; In Download later: Start now, More — a parked
download is not on-going, no Cancel; Failed: Retry, More; Completed:
Open file, Show in folder, More), every accessible name carries the
filename (the cancel's reads "Cancel <file>"), the 400ms #tip
tooltip rides pointer AND keyboard focus, Menu / Shift+F10 opens More
from a focused button, and .menu-open keeps the buttons visible while
the More menu is open. **The inline Cancel is `data-a="delete"`
riding the existing act("delete") → askDelete → remove chain — the
exact path the item menu's "Cancel download…" entry rides, so the
"Cancel this download?" confirm (stop + delete the partial data) is
never bypassed by the one-hover shortcut.** Two honest deviations
recorded not papered over (from #93): the Failed set drops the
spec's Download later (mark_items_later refuses errors by its Session
8 contract) and the "Completed, file missing → Download again" set is
unrenderable (the item model carries no file-existence signal).
laterable() covers the waiting rows (the backend parks waiting work
directly — the §22 matrix). The remaining-time line compacts to
"(7s)". **Start now's two paths** — waiting rows ride the expedite
command (download_next, "Will download next"), basket rows ride
resume. Verification: the §28 contract group (extended with the §28(c)
cancel-ask group) + the §13/§20/§22/§23 pins in
tools/test_download_dialog.cjs, live-DOM geometry measured (160/8/16/
16/64 exact, buttons 34×34), 10 captures + 2 VLM rounds in
qa/inline-buttons-1/ + the frozen-knob repaint find and its settle
recipe (focus + a translateZ(0) nudge + ≥250 ms, retried until
PIL-verified) in its computed evidence.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the release-records commit (`docs: record Release 0.13.8 (Inline
  action slot Sessions 3/3.2)`) on the v0.13.8 release chore
  `2e84579` (tag `v0.13.8`, lightweight exactly like every prior tag)
  on the cancel-ask implementation+records `fa71e0f` on the v0.13.7
  records pair (`780ab59`/`dfd28e9`) on the v0.13.7 release chore
  `02c4f2f` (tag `v0.13.7`) on the inline-action-slot pair
  (`d79453d`/`534eed5`) on the v0.13.6 lane below. The tree was clean
  and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+, and the
  README states the fork and its UI/UX/functional differences vs the
  original SwiftDL (fork point v0.6.5).
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is
  empty** (the cancel entry rode out as [0.13.8] - 2026-12-25, the
  first Added-section entry in the file); the [Unreleased] compare
  link reads v0.13.8...HEAD. The full session history lives in
  PROGRESS.md and DECISIONS.md (numbered, **#96 the latest at this
  writing**). The latest QA dir is `qa/inline-buttons-1/` (10 captures
  + 2 VLM rounds + the computed/PIL evidence), then
  `qa/inline-buttons-0/`, `qa/network-graph-owner-fixes/`,
  `qa/network-graph-session-5/` and the rest.
- **v0.13.8 is live** (latest, release 496820067,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.8): 4 assets
  (SwiftDL_0.13.8_x64-setup.exe 7,065,941 bytes sha256
  1060e4f4…6b16, −993 vs 0.13.7 — the payload 24,863,232 bytes, the
  SAME size as 0.13.7's, the same rustc line, with the codegen streams
  +17 bytes carrying the cancel UI; the extension zip 47,635 B; the
  firefox xpi 47,394 B; SHA256SUMS.txt 270 B), the public download
  re-verified byte-identical and the public SHA256SUMS.txt matching
  the public exe; the macOS/Linux installers honestly pending the
  eighteen-tag wall.
- Sandbox: **fully recycled an eighth time before this release cut**
  (the clone tree and app/node_modules survived; the toolchain, /tmp
  trees and remote-tracking refs did not — the fetch re-synced
  `d79453d` → `780ab59`). The recovery path proven again: token →
  fetch/verify the expected head → rustup 1.101.0 (the same line as
  the 0.13.7 cut) + `rustup target add x86_64-pc-windows-msvc` + the
  sysroot debs + npm ci per SETUP-RUST-ENV.md → the tooling recreated.
  **Two new operational finds (DECISIONS #96): the sandbox now blocks
  `ln -s` outright** — the unsuffixed lld-link/llvm-rc/llvm-ar ride
  small `exec` shell wrappers in /tmp/llvm/usr/bin instead of symlinks
  (the clang-cl `--driver-mode=cl` wrapper unchanged, LD_LIBRARY_PATH
  at the LLVM libs still riding for every call); **a detached
  `setsid bash -c` does not inherit ~/.cargo/bin** — absolute paths
  required inside any detached chain (xwin et al). The QA lane's own
  find: the frozen mock knobs never repaint on their own — the settle
  recipe rides qa/inline-buttons-1/computed-evidence.json. What this
  session built and where (all under /home/z/my-project/scripts/ —
  survive-recycle): the cut script at `scripts/cut-0.13.8.py` (adapt
  for the next cut), the verify tooling at `scripts/verify-0.13.8.py`
  (the embedded-frontend verification with the html-event-stream
  DOM-equivalence method — the template for the next release), the
  build chain at `scripts/build-win-0.13.8.sh`, the publish script at
  `scripts/publish-0.13.8.sh`, the sysroot provisioner at
  `scripts/provision-sysroot.sh`, the battery wrapper at
  `scripts/battery.sh`, the env wrapper at `scripts/cargo-env.sh` and
  the git auth helper at `scripts/git-askpass.sh` (GIT_ASKPASS over
  the token file), the token out-of-repo at
  `/home/z/my-project/.github-token` (never echoed, never committed).
  The cross-build pieces live in /tmp (recycled away): /tmp/llvm (the
  trixie LLVM 20.1.8 debs walked by URL), /tmp/msvc (the xwin 0.10.0
  splat at SDK 10.0.26100 / CRT 14.44.17.14, 631 MB), /tmp/nsiswin
  (the nsis + nsis-common tree, makensis at its root), /tmp/7zbin
  (7z + 7z.so co-located), /tmp/pcstub. xwin 0.10.0 installs via
  `cargo install xwin --version 0.10.0 --locked` (1m 50s) when absent.
  The standing traps all hold: the tauri CLI takes `build` directly
  after the package spec; NSISDIR rides every makensis call incl.
  `-VERSION`; asset uploads ride the uploads.github.com host (the
  release object's own upload_url); resolve the existing draft, never
  POST a parallel one; the SHA256SUMS dir holds only the release
  assets; verify the release authenticated and the public download
  unauthenticated (the #82 rate-limit trap); the toolchain smoke test
  before the big build; the battery from the repo ROOT with the §4/§5
  full env (or the ~10 GB disk wall bites mid-graph); the
  CARGO_PROFILE_DEV_DEBUG=0 recipe; `git config core.fileMode false`
  kills the post-recycle mode noise (100%-of-files showing 644→755).
  Session 5's operational notes stand (agent-browser's hardware mouse
  events no-op in this headless build — dispatch MouseEvent/
  PointerEvent; agent-browser eval prints DOUBLE-encoded JSON — parse
  twice; the mock's ubuntu-26.04 COMPLETES ~9 min into a run; the
  `?video` harness freezes the mock's timers; row selection rides
  mousedown; page-wide capture means shift ~2; PIL hairline
  detection needs the luminance-step method with green ink EXCLUDED).

## The standing rules (every future session)

1. Read the governing record first: for a release session, the
   release lane's own history (RELEASE-0.9.1.md, the v0.13.x release
   chores in DECISIONS #75/#78/#80/#82/#83/#90/#92/#94/#96) + the tail
   of `DECISIONS.md` and the latest `qa/session-*` dir; re-sync before
   any work (`git fetch` + `git pull --ff-only origin main`).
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
   `laterunk`) for byte-stable shots; the frozen knobs never repaint
   — the QA settle recipe before any capture judgment; /tmp is
   ephemeral across RECYCLES but has survived some — re-verify each
   piece before relying on it; `renderList`'s `replaceChildren` wipes
   non-model DOM nodes every tick — a QA probe row must ride a
   MutationObserver to survive the screenshot round-trip; row
   selection rides `mousedown` (dispatch it — the hardware path
   no-ops in this headless build); the download window needs
   `?confirm=<token>` to boot its views). The out-of-CI Windows
   build's own walls are in DECISIONS #96 (the freshest recording),
   #94, #92, #90, #83, #82, #80, #78 and #75: the xwin splat rebuild
   is the recycle's usual casualty; **no `ln -s` — exec shell
   wrappers for the unsuffixed LLVM tools**; **absolute paths inside
   any detached chain (~/.cargo/bin is not inherited)**; ';'-separated
   INCLUDE/LIB for clang-cl/lld-link (rustc drives lld-link — the
   clang-cl wrapper only compiles, link with `lld-link` directly);
   **the tauri CLI resolves the NSIS compiler at $NSISDIR/makensis —
   the nsiswin tree needs makensis at its root, and NSISDIR rides for
   every makensis call incl. `-VERSION`**; the NSISDIR tree needs
   BOTH the nsis and nsis-common debs; 7-Zip by absolute path (7z +
   7z.so co-located); the appindicator stub .pc entries go under all
   three names; asset re-downloads need octet-stream Accept alone
   plus -L on the **asset-ID endpoint**; asset UPLOADS ride the
   **uploads.github.com host** (the release object's upload_url);
   resolve the existing draft, never POST a parallel one; the
   SHA256SUMS dir holds only the release assets when the sums are
   assembled.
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
