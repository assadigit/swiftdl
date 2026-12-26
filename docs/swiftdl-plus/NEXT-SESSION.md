# NEXT SESSION — the report answered, the release whole

The owner's 2026-12-26 live-app report is ANSWERED end to end: all six
fixes landed, measured headless (qa/owner-report-1, 17/17), the contract
suite at 119/119, and the v0.13.12 release published (release 498576695
at the tag `fc0d986`) — the report-answering body live, the extension
assets from the tag's exact source. The owner verifies the six in the
real app at the next checkpoint (the standing split; if anything still
misbehaves, the same report lane rides again).

## The lane's recorded truth (read first)

DECISIONS #111 is the session's record — three of the six report
lines were ONE wall the headless lane could never see: **the native
`<dialog>` renders in the browser's TOP LAYER**, so any menu
appended to `document.body` paints behind the modal (present in the
DOM, invisible through the paint — headless asserts that check
existence pass while the user sees nothing); **HTML5-draggable
ancestors swallow mousedown clicks** in the webview (a press on a
button inside a draggable row starts a drag instead of a click);
and **the native HTML5 drag never delivers a drop in the webview**
— the pointer-based fallback is now THE drag (the Session C
verdict confirmed live by the owner; the pre-spec'd fallback ridden
the same day).

## What rides next, in order

1. **First five minutes**: re-clone from
   https://github.com/assadigit/swiftdl.git at the lane's final
   commit, set the remote with the owner's token (supplied in the
   kickoff; never committed). Read DECISIONS #111, PROGRESS's
   Session N+11 entry, TEST-RESULTS's Session N+11 table, the
   qa/owner-report-1 evidence. Health: `cd app && npm install &&
   npm run check` (119/119), `node ../tools/test_extension.cjs`
   (repo root), `npm run build`; Rust per SETUP-RUST-ENV.md then
   CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace (166/0/12 +
   16/0/0).

2. **The standing wall — release.yml's create-or-get fix — stays
   the capacity-gated FIRST-MOVER** (unchanged): the
   workflow_dispatch 422s on every tag (twenty-one tags now); the
   fix is resolve-or-create at the REST layer (GET by tag → use,
   else POST), the discipline the out-of-CI passes apply manually.
   Until capacity returns, the macOS/Linux installers stay honestly
   pending it.

3. **The owner's next live verification**: the six fixes in the
   real app (the dropdowns opening ON the modal, the clicks landing,
   the drag moving rows, the active download's highlight, the
   default 1, the spacing) — the README's report lane records the
   verdict either way. If the pointer drag also misbehaves
   anywhere, the keyboard path (Alt+arrows) stays the guaranteed
   route and the report lane rides again.

## The standing traps (all hold)

SETUP-RUST-ENV.md for cargo; CARGO_PROFILE_DEV_DEBUG=0 (the disk
wall — hit again this session, the debug artifacts wiped, the
battery re-run green); the tauri CLI takes build directly; asset
uploads ride uploads.github.com; resolve the existing release,
never POST a parallel draft (498576695 IS the live v0.13.12
release); the wall is account-level (422, twenty-one tags); **the
top-layer trap: anything appended to document.body from inside a
native dialog paints BEHIND it — menus home inside
`dialog[open]`** (styledSelect's menuHome); **draggable ancestors
swallow button clicks in the webview** (the modal rows are not
draggable anymore; the .dd + its menu stop mousedown propagation);
the mock's knobs (?torrent=seed, ?queue=review, ?flash=trace,
?slow); **the QA harness must serve the built dist over http —
file:// blocks module scripts from the null origin**; a magnet's
dn= is untrusted text (property assignments only); the serialized
tier bytes 0/1/2 UNTOUCHED (labels only); the winbuild traps of
#109/#110 unchanged (the pool can 404 again; the batched case-fix
scan covers quoted AND angle includes; the .Lib lowercasing; the
three-dir lib layout; CC_x86_64_pc_windows_msvc at clang-cl;
NSISDIR + makensis on PATH; the npx subshell needs the cargo env
re-sourced).
