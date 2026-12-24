# SwiftDL+ — Next Session Prompt

> **The open directive: none — the owner's word governs the next
> session.** The network-graph lane is COMPLETE, **released** as
> v0.13.5 (DECISIONS #90, release 495422749, live and Latest with 4
> assets), and now **owner-patched**: the owner's three-complaint
> visibility pass (2026-12-24, DECISIONS #91) raised both charts'
> gradient fill out of invisibility, fixed the top tick label's clip
> past the canvas edge, and raised the canvases to the owner-directed
> heights (details 84px, card 44px) — battery green both sides at
> cargo 165/0/11, the fill measured 7.3% → 25.7%/38.9%. **[Unreleased]
> holds the pass's three entries** and the
> release_json_maps_to_the_update fixture sits at **v0.13.6**, one
> version above the app — the next cut (whatever the owner directs)
> ships the pass from that standard position.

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
released it as v0.13.4 (#83)** — **the owner then uploaded the
network-graph pack and its five sessions all shipped (Sessions 0–4
wrote the code, #84–#88; Session 5 verified the lane end to end with
zero code changes, #89) and Session 5.2 released the lane as v0.13.5
(#90)**, and **Session 6 shipped the owner's three-fix visibility
pass on the graphs (#91, this session)**. The next owner word governs.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, last re-tested fresh at the v0.13.5
cut — now spans **fifteen tags** (v0.9.9 through v0.13.5) and holds
their macOS/Linux installers pending. Each release body carries its
honest pending-platforms note (the v0.13.5 body reads "fifteen tags
now, v0.9.9 through v0.13.5").

**The network-graph facts the lane locked (Sessions 0–5, verified, now
shipping in v0.13.5):** the two charts have different, intentional
scopes (compact = aggregate, details = selected item — labels imply
exactly that; #84, re-pinned in §27); samples arrive as bare numbers
every 500 ms with the `downloads` event and are stamped at arrival in
ingest(); retention is time-bounded (`history.ts`: 60 s window + 2 s
buffer, RETAIN_MS on both histories; the count caps and the HISTORY
identifier retired); a paused item's samples age out (the Speed
section settles to the honest quiet state — never fabricated zeros);
the idle zero-push and hiddenDirty patterns ride the model unchanged;
the Peak label reads the visible-window peak (`windowPeak`) with the
restrained open ring marking it on-chart — and the ring suppresses
where the newest sample IS the peak (never a doubled marker; §27); the
y scale is chart.ts's rounded ladder over the app's 1024 unit tiers
with the ≥6% headroom and the ×2.5 contraction hysteresis; the speeds
are EMA-smoothed real byte deltas (never synthetic); no chart library
exists (Canvas 2D only); both charts draw through the same seam —
`areaChart(canvas, win: Sample[], { axes, now })`; `#ins-graph` is
focusable with the diff-guarded aria-label, `#net-graph` keeps
aria-hidden; the §27 contract group reads "Sessions 1–4" and held
after Session 5's QA-only close-out and after the release cut (the
identical bundle hash `main-CaCA3Dis.js` before and after the cut is
the honest no-source-change proof); **Session 6's owner-directed
supersessions now ride §27 honestly** — the height pin reads 84px
(was 56) and the card's gradient pin the raised stop pair
`["47","21"] : ["55","26"]`, both assertion messages stating the
owner's word governs; the details plot top sits at 12 so the top tick
label's middle baseline stays fully inside the canvas; the bundle
hash rode to `main-DIeb3dBu.js` with the pass.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Session-6 records commit (`docs: record Network graph Session 6
  (the owner-fixes pass)`) on the Session-6 fix commit (code + the §27
  pin updates + the QA evidence) on the release-records commit (`docs:
  record Release 0.13.5 (Session 5.2)`) on the v0.13.5 release chore
  `a49e6c6` (tag `v0.13.5`, lightweight exactly like v0.13.4) on the
  Network-graph Session 5 records commit `d668f91` on Session 4's
  `5fafaf8` on Session 3's `207ecb9` on Session 2's `876cf82` on
  Session 1's `b225bdc` on Session 0's records `fff75d0` on the
  owner's pack upload `bd84f23` on the Session 14.2 records `9f17cd5`
  on the v0.13.4 release chore `7a03b76` (tag `v0.13.4`). The tree was
  clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+, and the
  README states the fork and its UI/UX/functional differences vs the
  original SwiftDL (fork point v0.6.5).
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] holds
  the Session-6 pass's three entries** (the gradient visibility raise,
  the axis-label clip fix, the raised graph heights — dated by the
  next cut; the [Unreleased] compare link is v0.13.5...HEAD). The
  full session history lives in PROGRESS.md and DECISIONS.md
  (numbered, **#91 the latest at this writing**). The latest QA dir is
  `qa/network-graph-owner-fixes/` (4 full captures + the owner's own
  before capture + 5 crops + the probes log + the computed JSON; no
  VLM round — the complaints are arithmetic-visible), then
  `qa/network-graph-session-5/` (23 captures + 12 VLM rounds), then
  `qa/network-graph-session-4/`, `-3/`, `-2/`, `-1/` and `-0/`.
- **v0.13.5 is live** (latest, release 495422749,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.5): 4 assets
  (SwiftDL_0.13.5_x64-setup.exe 7,100,109 bytes sha256
  b4b59a46…c890, +2,577 vs 0.13.4 — the network-graph UI riding; the
  extension zip; the firefox xpi; SHA256SUMS.txt), the public download
  re-verified byte-identical and the public SHA256SUMS.txt matching
  the public exe; the macOS/Linux installers honestly pending the
  fifteen-tag wall. The embedded frontend was verified at the 0.13.4
  standard before publish (16/18 byte-exact + OUT_DIR-paired streams,
  the 2 HTMLs decompressed to the exactly-attributed codegen
  transform, 18/18 byte-present — 398,928 bytes of streams, +2,142 vs
  0.13.4; the payload vs the built exe the same size with exactly the
  3-byte UNK → NSS `__TAURI_BUNDLE_TYPE_VAR` patch).
- Sandbox: **fully recycled a fifth time before this fix pass** —
  the recovery path is proven again: token → clone → verify the
  expected head → rustup + the sysroot debs + npm ci per
  SETUP-RUST-ENV.md → the QA tooling recreated (the verify tooling at
  scripts/verify-0.13.5/ rides on from the cut session). What this
  session built and where: the provisioning script at
  /home/z/my-project/scripts/provision-rust.sh (SETUP-RUST-ENV §1–3
  as one runnable), the graph-verify script at
  /home/z/my-project/scripts/qa-graph-verify.py (the local-contrast
  clip detector + the green-fraction fill detector — the absolute-
  luminance ink detector draft is WRONG on the dark theme, the
  graphite background sits below any fixed threshold), the env
  wrapper at scripts/cargo-env.sh and the git auth helper at
  scripts/git-askpass.sh riding on from the cut session, the token
  out-of-repo at `/home/z/my-project/.github-token` (never echoed,
  never committed).
  The cross-build pieces live in /tmp (recycled away at the next
  recycle): /tmp/llvm (trixie LLVM 20.1.8, the debs re-walkable from
  apt.llvm.org/trixie/dists/llvm-toolchain-trixie-20 — the pool
  Filename paths resolve under **http://apt.llvm.org/trixie/**, not
  the repo root), /tmp/msvc (the xwin 0.10.0 splat at SDK 10.0.26100 /
  CRT 14.44.17.14), /tmp/nsiswin (the NSISDIR tree), /tmp/7zbin (7z +
  7z.so co-located), /tmp/pcstub. **New operational finds recorded
  this session:** xwin 0.10.0's selection flags sit BEFORE the
  subcommand (`xwin --accept-license --cache-dir <dir> --arch x86_64
  download|splat`) and splat takes `--output` (not `--output-dir`;
  `download` takes no flags at all); the tauri CLI's "Patching … with
  bundle type information" line patches a copy — the built exe keeps
  UNK and the installer's payload carries NSS, the same 3-byte delta
  #83 recorded; the unauthenticated API rate limit bites right after
  publish (the #82 trap — verify the release authenticated and the
  public download unauthenticated via the CDN URL); a scratch digest
  file left in the checksums dir WILL ride into SHA256SUMS.txt —
  build the sums in a dir holding only the release assets. Session
  5's operational notes stand (agent-browser's hardware mouse events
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
   chores in DECISIONS #75/#78/#80/#82/#83/#90) + the tail of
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
   The out-of-CI Windows build's own walls are in DECISIONS #90 (the
   freshest recording), #83, #82, #80, #78 and #75: the xwin splat
   rebuild is the recycle's usual casualty; ';'-separated INCLUDE/LIB
   for clang-cl/lld-link (rustc drives lld-link — the clang-cl wrapper
   only compiles, link with `lld-link` directly); **the tauri CLI
   resolves the NSIS compiler at $NSISDIR/makensis — the nsiswin tree
   needs makensis at its root**; 7-Zip by absolute path (7z + 7z.so
   co-located); makensis honors NSISDIR; the appindicator stub .pc
   entries go under all three names; asset re-downloads need
   octet-stream Accept alone plus -L on the **asset-ID endpoint**;
   resolve the existing draft, never POST a parallel one; the SHA256SUMS
   dir holds only the release assets when the sums are assembled.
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
