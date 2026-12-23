# SwiftDL+ — Next Session Prompt

> **The open directive: the owner's "release it."** The network-graph
> lane is **COMPLETE** — the owner's SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1
> pack (uploaded at `bd84f23`, 2026-12-23) ran its five sessions end to
> end: Session 0 (reconnaissance, DECISIONS #84), Session 1 (the data
> model and rolling history, #85), Session 2 (the large chart's
> structure and axes, #86), Session 3 (the hover inspection and the
> keyboard path, #87), Session 4 (the compact Network card and theme
> polish, #88) and **Session 5 (the integration/perf/visual QA
> close-out, DECISIONS #89 — zero code changes, the whole
> TEST_AND_ACCEPTANCE matrix green, the lane's close-out report)**.
> The lane's code lives where Sessions 1–4 shipped it: the model in
> `app/ui/src/history.ts`, the axis + hover policy in
> `app/ui/src/chart.ts`, the renderers in `app/ui/src/main.ts`
> (`speedChart` for the details graph, the compact branch of
> `areaChart` for the card — both fed stamped Samples + the draw-time
> now). The verification evidence sits in
> `docs/swiftdl-plus/qa/network-graph-session-5/` (23 captures + the
> probes log + the computed JSON + the crops + twelve VLM rounds).
>
> **Next: when the owner says "release it", cut v0.13.5** — the
> `release_json_maps_to_the_update` fixture sits at v0.13.5, one
> version above the app, and [Unreleased] holds the lane's
> consolidated entries ready for the cut. The release lane: date the
> `[Unreleased]` block as `[0.13.5]` in CHANGELOG.md, sync the app's
> version fields (Tauri config + package metadata per the previous
> cuts), verify the updater fixture maps to the update, commit the
> release chore, tag `v0.13.5` exactly like v0.13.4 (the tag drives the
> CI's release build), and record the cut in DECISIONS + PROGRESS.
> Note the standing Actions-capacity wall honestly in the release body
> (every dispatch 422 since v0.9.9 — fourteen tags hold their
> macOS/Linux installers pending; the release body carries its honest
> pending-platforms note the way all fourteen prior bodies do).

---

## The standing record (what came before the next session)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1 through
10.3, green and published), the five-session UX refresh & upstream
mirror plan closed with **v0.10.0** (DECISIONS #55–#59), the post-plan
owner passes ran through **v0.11.0** (Sessions 24–25.3, DECISIONS
#60–#64), the seven-session queue-control pack shipped as **v0.12.0**
(Sessions 0–6, DECISIONS #65–#72), Session 7 wrapped up without a cut
(DECISIONS #73), Session 8 (DECISIONS #74) shipped the download-later
basket, which **Session 8.2 released as v0.13.0** (DECISIONS #75),
Session 9 (DECISIONS #76) authored the row/CTA/guide polish spec,
**Session 10 (DECISIONS #77) implemented it**, **Session 10.2 released
it as v0.13.1 (DECISIONS #78)**, **Session 11 (DECISIONS #79) shipped
the owner's two follow-ups** (the 24px/13px percentage; the
Download-later Queue progress card), **Session 12 (DECISIONS #80)
shipped the README fork statement and released both as v0.13.2**,
**Session 13 (DECISIONS #81) shipped the owner's three-part follow-up**
and **Session 13.2 (DECISIONS #82) released it as v0.13.3**, **Session
14 shipped the owner's six-part toolbar-and-row pass** at `ace4a4d` and
**Session 14.2 (DECISIONS #83) released it as v0.13.4** — **the owner
then uploaded the network-graph pack at `bd84f23` and its five sessions
all shipped: Sessions 0–4 at `5fafaf8` (DECISIONS #84–#88), Session 5's
verification close-out after it (DECISIONS #89)** — the lane is
COMPLETE and the next owner word is **"release it"**.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, last re-tested fresh at the v0.13.4
cut — now spans **fourteen tags** (v0.9.9 through v0.13.4) and holds
their macOS/Linux installers pending. Each release body carries its
honest pending-platforms note.

**Session 14's honest boundaries:** Clear list clears completed items
only (failed/queued/paused work stays, by the owner's chosen scope);
the weight under the name is the file's total size and reads — (with
no parenthetical guess) when the size is unknown; the breathing ring
and the Z zz glyph park under prefers-reduced-motion; the remaining
time under the % derives only from a live transfer (never fabricated);
the waiting count segment appears only when something is actually
waiting.

**The network-graph facts the lane locked (Sessions 0–5, verified):**
the two charts have different, intentional scopes (compact = aggregate,
details = selected item — labels imply exactly that; #84, re-pinned in
§27); samples arrive as bare numbers every 500 ms with the `downloads`
event and are stamped at arrival in ingest(); retention is
time-bounded (`history.ts`: 60 s window + 2 s buffer, RETAIN_MS on both
histories; the count caps and the HISTORY identifier retired); a
paused item's samples age out (the Speed section settles to the honest
quiet state — never fabricated zeros); the idle zero-push and
hiddenDirty patterns ride the model unchanged; the Peak label reads
the visible-window peak (`windowPeak`) with the restrained open ring
marking it on-chart — and the ring suppresses where the newest sample
IS the peak (never a doubled marker; §27); the y scale is chart.ts's
rounded ladder over the app's 1024 unit tiers with the ≥6% headroom
and the ×2.5 contraction hysteresis; the speeds are EMA-smoothed real
byte deltas (never synthetic); no chart library exists (Canvas 2D
only); both charts draw through the same seam —
`areaChart(canvas, win: Sample[], { axes, now })`; `#ins-graph` is
focusable with the diff-guarded aria-label, `#net-graph` keeps
aria-hidden; the §27 contract group reads "Sessions 1–4" and holds
after the QA-only close-out (nothing to flip — the identical bundle
hash before and after Session 5's battery is the honest
no-source-change proof).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Network-graph Session 5 records commit (this session) on Session
  4's `5fafaf8` on Session 3's `207ecb9` on Session 2's `876cf82` on
  Session 1's `b225bdc` on Session 0's records `fff75d0` on the owner's
  pack upload `bd84f23` on the Session 14.2 records `9f17cd5` on the
  v0.13.4 release chore `7a03b76` (tag `v0.13.4`). The tree was clean
  and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+, and the
  README states the fork and its UI/UX/functional differences vs the
  original SwiftDL (fork point v0.6.5).
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is OPEN
  and consolidated**: the lane's five shipped entries now read as the
  lane's closing summary (the two rebuilt graphs + the labeled
  inspectable details chart + the unified compact card), ready for the
  v0.13.5 cut. The full session history lives in PROGRESS.md and
  DECISIONS.md (numbered, **#89 the latest at this writing**). The
  latest QA dir is `qa/network-graph-session-5/` (23 captures + the
  probes log + the computed JSON + the crops + 12 VLM rounds), then
  `qa/network-graph-session-4/`, `-3/`, `-2/`, `-1/` and `-0/`.
- **v0.13.4 is live** (latest, release 494839846,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.4): 4 assets
  (SwiftDL_0.13.4_x64-setup.exe 7,097,532 bytes sha256 58d34007…3019,
  the extension zip, the firefox xpi, SHA256SUMS.txt), the public
  download re-verified byte-identical; the macOS/Linux installers
  honestly pending the fourteen-tag wall.
- Sandbox: **fully recycled a third time before Session 5** — the
  recovery path is now proven: token → clone → verify the expected
  head → rustup + the sysroot debs + npm ci per SETUP-RUST-ENV.md →
  the QA tooling recreated from these notes. Re-verify every piece at
  the next start: the sysroot script lives at
  /home/z/my-project/scripts/setup-sysroot.sh, the env wrapper at
  scripts/cargo-env.sh, the dev-server launcher at scripts/devserver.sh
  (setsid-detached, port 5179), the git auth helper at
  scripts/git-askpass.sh (GIT_ASKPASS over the token file), the token
  out-of-repo at `/home/z/my-project/.github-token` (never echoed,
  never committed), and the QA tooling at /home/z/my-project/scripts/
  session5-capture.sh + session5-crops.py + session5-vlm.sh (the
  edge-case-matrix capture + the PIL pass + the twelve-round VLM
  driver — reusable as the template for any future visual lane).
  Operational notes from Session 5's run: **agent-browser's
  hardware-level mouse events do not land on the app's handlers in
  this headless build** — row selection, the limit menu and the queue
  buttons ride the NEXT-SESSION-sanctioned dispatched
  MouseEvent/PointerEvent with real client coordinates (elementFromPoint
  verifies the target; the hardware path silently no-ops); **agent-browser
  eval prints DOUBLE-encoded JSON** (parse twice — the scripts'
  xyof helper reads it via stdin); the test battery runs from the repo
  ROOT (`node tools/test_extension.cjs` — not app/tools); the mock's
  ubuntu-26.04 COMPLETES ~9 min into a run (reload the page for any QA
  pass longer than that — every capture block reloads fresh); the
  `?video` harness freezes the mock's timers and exposes
  `window.__video.step()/set()/last()` — the deterministic driver for
  spike/irregular-cadence evidence (samples still stamp at real arrival
  times, so window aging needs wall-clock waits ~62 s); the app's
  document-level Escape closes the inspector (the canvas's Escape is
  layered — never re-bubble it); the settings dialog re-applies the
  app theme on save — dark captures set `window.setTheme('dark')` AFTER
  the reload, never before; row selection rides mousedown; the hover
  point at canvas x+90 lands near the window's left region while the
  page is young — the oldest (boot-zero) sample honestly reads the
  app's em-dash; PIL hairline detection needs the luminance-step method
  with green ink EXCLUDED (the curve rows read as dips otherwise) and
  the crosshair detector must sample the between-label row bands (the
  y-label glyph anti-aliasing matches the hairline tone inside the
  label bands; the tooltip box can cover the crosshair's middle so a
  full-height threshold false-negatives); page-wide capture means
  shift ~2 with the list rows' relative timestamps — compare the
  CARD-REGION crop means, not the page means. An agent context can die
  mid-implementation — on resume, read the tree's actual state (git
  status + the working diff) before re-doing anything; the §27 pins
  that stale out mid-change get flipped, not preserved.

## The standing rules (every future session)

1. Read the governing record first: for a release session, the release
   lane's own history (RELEASE-0.9.1.md, the v0.13.x release chores in
   DECISIONS #75/#78/#80/#82/#83) + the tail of `DECISIONS.md` and the
   latest `qa/session-*` dir; re-sync before any work
   (`git pull --ff-only origin main`).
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
   The out-of-CI Windows build's own walls are in DECISIONS #83 (the
   freshest recording, the from-zero rebuild), #82, #80, #78 and #75:
   the xwin splat rebuild is the recycle's usual casualty;
   ';'-separated INCLUDE/LIB for clang-cl/lld-link (rustc drives
   lld-link — the clang-cl wrapper only compiles, link with
   `lld-link` directly); **the tauri CLI resolves the NSIS compiler at
   $NSISDIR/makensis — the nsiswin tree needs makensis at its root**;
   7-Zip by absolute path; makensis honors NSISDIR; the appindicator
   stub .pc entries go under all three names; asset re-downloads need
   octet-stream Accept alone plus -L; resolve the existing draft,
   never POST a parallel one.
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
