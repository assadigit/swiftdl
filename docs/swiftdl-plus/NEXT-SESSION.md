# SwiftDL+ — Next Session Prompt

> **The open directive: the owner's
> SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1 pack** (uploaded at `bd84f23`,
> 2026-12-23) — the network-graph lane. **Network graph Session 0
> (reconnaissance) is COMPLETE** (DECISIONS #84; the audit at
> `docs/swiftdl-plus/NETWORK-GRAPH-SESSION-0-AUDIT.md` is the authoritative
> repository-side companion for the pack's Sessions 1–5; the baseline
> evidence lives in `qa/network-graph-session-0/`). **Next: pack Session 1
> — the data model and rolling history.**
>
> Session 1's task (IMPLEMENTATION_PLAN.md): stamp every sample with its
> arrival time at ingest (`Date.now()` — the source sends none; the
> `downloads` event is the 500 ms tick, backend ticker / mock parity);
> move retention from the 120-sample count (`HISTORY` in main.ts) to a
> **time-bounded 60 s + minimal buffer** on BOTH histories
> (`state.speedHist` per item, `state.totalHist` aggregate) so the windows
> truly advance — including while an item is paused (its old samples age
> out; the graph renders the honest quiet state, never fabricated
> samples); keep the idle zero-push and `hiddenDirty` patterns intact;
> add unit coverage for retention, ordering, zero values, irregular
> intervals and peak-in-window (the tools/test_filetypes.cjs transpile
> pattern can drive a pure module, or the new §27 contract group's runtime
> section). **Preserve the semantics Session 0 locked** (DECISIONS #84):
> the compact Network card charts the AGGREGATE speed; the details
> Speed graph charts the SELECTED item's own speed — no silent change.
> Rebuild the Rust environment per SETUP-RUST-ENV.md BEFORE touching code
> (the fresh sandbox holds no cargo — Session 0 honestly did not run the
> cargo half; Sessions 1+ restore the standing before/after 165/0/11
> guard) and run the full battery before and after.
>
> After Session 1, the lane continues per the pack's plan: Session 2 —
> the large chart's structure and axes (the moving 60 s window, dynamic
> rounded y ticks with headroom and hysteresis, x labels "60s ago…Now",
> subtle grid, the green gradient fill, endpoint dot, visible-window
> peak into `#ins-peak`; compare against `concept-03-axes-and-interaction.png`
> and the committed baselines; open `[Unreleased]` in CHANGELOG.md with
> the user-facing entries as they land); Session 3 — hover inspection
> (crosshair, highlighted real sample, exact-speed + timestamp tooltip,
> bounds-flipping, keyboard path, `prefers-reduced-motion` respected);
> Session 4 — the compact card (same line/gradient language, subtle
> baseline + endpoint, NO axes, 192×34 preserved, both themes tuned
> independently); Session 5 — the integration/perf/visual QA pass
> (TEST_AND_ACCEPTANCE's full edge-case matrix, PIL + VLM rounds in
> `qa/network-graph-session-*/`, bounded-memory and no-duplicate-listener
> checks). The two chart call sites and the renderer seam are mapped in
> the audit §2/§4/§8 (`renderNet` / `renderInspector` / `areaChart` in
> app/ui/src/main.ts — the dead `grid` branch is where the axes grow
> from; no new chart dependency, Canvas 2D only).
>
> The owner's other standing lanes stay as they were: the real-machine
> pass on the shipped v0.13.4 UI, "release it" for a future cut
> ([Unreleased] is EMPTY — the network-graph sessions will fill it; the
> next cut's position is pre-set: the `release_json_maps_to_the_update`
> fixture sits at v0.13.5, one version above the app), the
> Actions-capacity wall's housekeeping when capacity returns, and the
> three stale non-main branches + two pre-SwiftDL+ draft releases.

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
14 shipped the owner's six-part toolbar-and-row pass** at `ace4a4d`
and **Session 14.2 (DECISIONS #83) released it as v0.13.4** — and the
**owner then uploaded the network-graph pack at `bd84f23`, and Network
graph Session 0 (DECISIONS #84) audited the repository for it** (no
behavior change; the audit + baseline + records only).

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

**The network-graph facts Session 0 locked (the lane's ground rules):**
the two charts have different, intentional scopes (compact = aggregate,
details = selected item — labels imply exactly that; preserved, DECISIONS
#84); samples arrive as bare numbers every 500 ms with the `downloads`
event and carry **no timestamps** (Session 1 stamps arrival times);
`HISTORY = 120` @ 500 ms is 60 s in production; the backend goes quiet
at idle (the boot zero-push interval continues the aggregate's
timeline; the per-item's pauses must age out honestly); the current
Peak is `Math.max` over the retained buffer (stale-retaining while
paused — the moving window fixes the label by construction); the
speeds are EMA-smoothed real byte deltas (real measurements, never
synthetic); no chart library exists (Canvas 2D only — no new
dependency); `areaChart`'s `grid` branch is dead code and the seam the
axes grow from; `#ins-graph` is 319×56 and `#net-graph` 192×34 at the
1440 QA scale (preserve both); `#ins-graph-sec` hides until the item's
history holds a positive sample (the quiet empty state — keep it
intentional); the formatters are binary-1024 bytes/s (`speed()` reads
"—" at exactly 0); the graph CSS rules are carved out of §21's
button-ladder check (safe to restyle; a new §27 contract group pins
the redesign).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Network-graph Session 0 records commit (this session) on the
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
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is
  EMPTY**; the `release_json_maps_to_the_update` fixture pre-sets
  **v0.13.5**. The full session history lives in `PROGRESS.md` and
  `DECISIONS.md` (numbered, **#84 the latest at this writing**). The
  latest QA dirs are `qa/network-graph-session-0/` (the baselines) and
  `qa/session-14-toolbar-row/` (the shipped Session 14 evidence).
- **v0.13.4 is live** (latest, release 494839846,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.4): 4 assets
  (SwiftDL_0.13.4_x64-setup.exe 7,097,532 bytes sha256
  58d34007…3019, the extension zip, the firefox xpi, SHA256SUMS.txt),
  the public download re-verified byte-identical; the macOS/Linux
  installers honestly pending the fourteen-tag wall.
- Sandbox: FULLY recycled before this session — no Rust toolchain, no
  /tmp cross-build state, no prior scripts; the node battery rebuilt
  and green (vite 529 ms, npm check exit 0, the three node harnesses
  exit 0), cargo honestly not run (SETUP-RUST-ENV.md §1–§5 rebuilds it
  when the guard is needed). The dev-server launcher lives at
  `/home/z/my-project/scripts/devserver.sh` (setsid-detached, port
  5179). The token lives out-of-repo at
  `/home/z/my-project/.github-token` (never echoed, never committed).

## The standing rules (every future session)

1. Read the governing spec (for this lane:
   SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1's SPEC/DESIGN_STANDARDS/
   IMPLEMENTATION_PLAN/TEST_AND_ACCEPTANCE plus the Session 0 audit),
   the tail of `DECISIONS.md` and the latest `qa/session-*` dir first;
   re-sync before any work (`git pull --ff-only origin main`).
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
   relying on it; the settings dialog re-applies the app theme on
   save — dark captures set `window.setTheme('dark')` AFTER the
   reload, never before; the sandbox cannot reach archive.org — the
   LLVM 20.1.8 cross-build line comes from apt.llvm.org's trixie
   pool; `zstd` is not preinstalled — extract it from the Debian deb
   before unpacking Arch packages; `renderList`'s `replaceChildren`
   wipes non-model DOM nodes every tick — a QA probe row must ride a
   MutationObserver to survive the screenshot round-trip; the
   download window needs `?confirm=<token>` to boot its views). The
   out-of-CI Windows build's own walls are in DECISIONS #83 (the
   freshest recording, the from-zero rebuild), #82, #80, #78 and
   #75: the xwin splat rebuild is the recycle's usual casualty;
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
   the governing spec's end-of-session format lays out (the pack's
   START_SESSION_PROMPT: phase completed, summary, files changed, tests
   run and exact outcomes, screenshots and comparison findings, commit
   hash and push status, known issues / remaining work, a
   ready-to-copy continuation prompt, remaining session/effort
   estimate). When the owner says "release it", cut the release per
   the spec's release lane and record it in DECISIONS and PROGRESS.
