# SwiftDL+ — Next Session Prompt

> **The open directive: the owner's
> SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1 pack** (uploaded at `bd84f23`,
> 2026-12-23) — the network-graph lane. **Network graph Session 0
> (reconnaissance, DECISIONS #84), Session 1 (the data model and rolling
> history, DECISIONS #85), Session 2 (the large chart's structure and
> axes, DECISIONS #86) and Session 3 (the hover inspection and the
> keyboard path, DECISIONS #87) are COMPLETE.** The audit at
> `docs/swiftdl-plus/NETWORK-GRAPH-SESSION-0-AUDIT.md` stays the
> authoritative repository-side companion; Session 1's model lives in
> `app/ui/src/history.ts` and Session 2's axis policy + Session 3's hover
> policy (nearestSample / stepSample / tooltipX / tooltipY) in
> `app/ui/src/chart.ts` (both pure, §27-run), the renderer + the hover
> handlers in `app/ui/src/main.ts` (`speedChart` / `insPointerMove` /
> `insKeyDown` / the `insHover` state). **Next: pack Session 4 — the
> compact Network card.**
>
> Session 4's task (IMPLEMENTATION_PLAN + SPEC §8 + the NEXT-SESSION
> notes): bring the compact card's chart into the same visual language
> WITHOUT the analytical density — the preserved 192×34 footprint, NO
> axes and NO tick labels; the same green data-line + gradient-fill
> language as the large chart (the fill inconsistency between the two
> charts that Sessions 1–3 left as the recorded status quo is resolved
> HERE — "Use the same green data-line and area-fill language as the
> large chart"); a subtle baseline and a small endpoint marker on the
> newest real sample; the curve keeps its crisp, naturally irregular
> character (no over-smoothing); a very faint baseline/grid hint only if
> it does not clutter; the existing live speed text, limit control,
> footer text and card dimensions all stay; the AGGREGATE scope #84
> locked is untouched (the card charts the aggregate's visible window —
> same network scope its label implies); both themes tuned
> INDEPENDENTLY (the dark fill more transparent than light if needed —
> graphite clarity over muddy blocks); the reduced-motion and
> low/zero-activity appearance verified (the honest flat idle line
> stays honest — the card's zero samples are real, never a fabricated
> wiggle); the compact chart stays GLANCEABLE. The renderer seam:
> `areaChart($("net-graph"), …)` in main.ts renderNet + the idle-boot
> draw (the bare-numbers path with its own index-spaced x treatment —
> Session 4 retires it onto the time-mapped window the same way Session
> 2 did for the details graph, HISTORY becoming the x-slot cap that
> retires honestly); the compact canvas KEEPS its aria-hidden (it is
> not an interactive surface — Session 3's §27 pin holds; no hover /
> crosshair / tooltip leaks into the card — the Session-3 VLM
> regression round is the baseline to preserve).
>
> After Session 4, the lane closes with Session 5 — the
> integration/perf/visual QA pass (TEST_AND_ACCEPTANCE's full edge-case
> matrix, PIL + VLM rounds in `qa/network-graph-session-*/`,
> bounded-memory and no-duplicate-listener checks, the resize/theme
> matrix, the changelog's lane summary). The two chart call sites and
> the renderer seam are mapped in the audit §2/§4/§8 (`renderNet` /
> `renderInspector` / `areaChart` → `speedChart` in app/ui/src/main.ts
> — Canvas 2D only, no new chart dependency).
>
> The owner's other standing lanes stay as they were: the real-machine
> pass on the shipped v0.13.4 UI, "release it" for a future cut
> ([Unreleased] is OPEN — the network-graph sessions fill it; the next
> cut's position is pre-set: the `release_json_maps_to_the_update`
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
and **Session 14.2 (DECISIONS #83) released it as v0.13.4** — the
**owner then uploaded the network-graph pack at `bd84f23`; Network
graph Session 0 (DECISIONS #84) audited the repository for it**, **Network
graph Session 1 (DECISIONS #85) shipped the data model and rolling
history** (arrival-stamped samples, time-bounded retention on both
histories, the visible-window Peak, §27 — the lane's first user-facing
change, [Unreleased] opened), **Network graph Session 2 (DECISIONS #86)
shipped the large chart's structure and axes** (the labeled chart inside
the preserved 319×56: the rounded-ladder dynamic y with headroom +
hysteresis, the time-mapped X, the hairline gridlines, the gradient
fill, the endpoint dot, the peak ring, the retargeting scale reset),
and **Network graph Session 3 (DECISIONS #87) shipped the hover
inspection and the keyboard path** (the pointer→nearest-real-sample
selection riding the sample's own stamp with honest aging-out
dismissal, the crosshair + on-top highlight + compact speed·timestamp
tooltip clamped to the plot band with the elevation shadow, the
change-only redraw guard, the focusable canvas with arrow stepping +
Escape layering, prefers-reduced-motion respected by construction).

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

**The network-graph facts the lane runs on (Sessions 0–3 locked):**
the two charts have different, intentional scopes (compact = aggregate,
details = selected item — labels imply exactly that; preserved,
DECISIONS #84, re-pinned in §27); samples arrive as bare numbers every
500 ms with the `downloads` event and are **stamped at arrival in
ingest()** (`Date.now()` per event — the source sends none); retention
is **time-bounded** (`history.ts`: 60 s window + 2 s buffer, on both
histories; the 120-count caps retired); a paused item's samples age out
(the Speed section settles to the honest quiet state — never fabricated
zeros); the idle zero-push (Session 6) and hiddenDirty (Session 10.2)
patterns ride the model unchanged; the Peak label reads the
visible-window peak (`windowPeak`) with the restrained ring marking it
on-chart; the speeds are EMA-smoothed real byte deltas (never
synthetic); no chart library exists (Canvas 2D only — no new
dependency); the details graph draws through `speedChart` (main.ts)
over the pure `chart.ts` policy — **the y ladder is binary-tiered**
(the 1/2/2.5/5 mantissas over 1024 tiers, so ticks label in the app's
own speed() units), **HEADROOM 1.06 / CONTRACT 2.5 / the 2 KB/s zero
floor**, the scale state `insTop` resets on retarget; `#ins-graph` is
319×56 and `#net-graph` 192×34 at the 1440 QA scale (both preserved;
the axes pay for themselves inside the footprint — labels are canvas
geometry, not DOM); `#ins-graph-sec` hides until the item's window
holds a positive sample (the quiet empty state — keep it intentional);
**the details canvas is now focusable** (tabindex=0 + role="img" + the
diff-guarded aria-label — Session 3's flip; #net-graph KEEPS
aria-hidden, pinned from index.html); the hover state `insHover` rides
the sample's own stamp with `insGeom` as the draw's published
geometry; the graph CSS rules are carved out of §21's button-ladder
check (safe to restyle; the §27 contract group pins the model + the
axes + the hover and grows the redesign's pins); **the compact path
keeps its index-spaced quiet treatment until Session 4** (HISTORY
stays its x-slot cap alone — Session 4 retires it onto time-mapped X).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Network-graph Session 3 feat commit (this session) on Session 2's
  `876cf82` on Session 1's `b225bdc` on Session 0's records `fff75d0`
  on the owner's pack upload `bd84f23` on the Session 14.2 records
  `9f17cd5` on the v0.13.4 release chore `7a03b76` (tag `v0.13.4`).
  The tree was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+, and the
  README states the fork and its UI/UX/functional differences vs the
  original SwiftDL (fork point v0.6.5).
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is
  OPEN** (four entries now: Session 3's hover inspection + Session 2's
  labeled chart + Session 1's rolling window + time-bounded Network
  card); the `release_json_maps_to_the_update` fixture pre-sets
  **v0.13.5**. The full session history lives in PROGRESS.md and
  DECISIONS.md (numbered, **#87 the latest at this writing**). The
  latest QA dir is `qa/network-graph-session-3/` (the eight captures +
  the probes log + the computed JSON + six VLM rounds), then
  `qa/network-graph-session-2/`, `-1/` and `-0/`.
- **v0.13.4 is live** (latest, release 494839846,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.4): 4 assets
  (SwiftDL_0.13.4_x64-setup.exe 7,097,532 bytes sha256
  58d34007…3019, the extension zip, the firefox xpi, SHA256SUMS.txt),
  the public download re-verified byte-identical; the macOS/Linux
  installers honestly pending the fourteen-tag wall.
- Sandbox: **fully recycled before Session 3** — the whole environment
  was rebuilt from zero (rustup 1.100.1 + the sysroot debs + npm ci per
  SETUP-RUST-ENV.md, the full battery green on both sides of the
  change). Re-verify every piece at the next start: the sysroot script
  lives at /home/z/my-project/scripts/setup-sysroot.sh, the env wrapper
  at scripts/cargo-env.sh, the dev-server launcher at
  scripts/devserver.sh (setsid-detached, port 5179), the token
  out-of-repo at `/home/z/my-project/.github-token` (never echoed,
  never committed), and the QA tooling at
  /home/z/my-project/scripts/session3-capture.sh +
  session3-crops.py (the agent-browser capture + PIL pass — reusable
  for Session 4's card shots). Operational note from Session 2's
  resume: an agent context can die mid-implementation — on resume,
  read the tree's actual state (git status + the working diff) before
  re-doing anything; the §27 pins that stale out mid-change get
  flipped, not preserved.
- Session 3's own operational traps, for the QA passes ahead:
  agent-browser's `mouse move` fires a real pointermove on the canvas
  (hover is automatable — the row still needs the mousedown trap); an
  extreme-left hover selects the OLDEST window sample, which honestly
  ages out within ~1 s (capture timing: hover a left-REGION position
  for the stable shot, probe the edge case separately); the mock's
  ubuntu-26.04 COMPLETES ~9 min into a run (reload the page for any QA
  pass longer than that); the app's document-level Escape closes the
  inspector (Session 3 layered the canvas's Escape — never re-bubble
  it); the settings dialog re-applies the app theme on save — dark
  captures set `window.setTheme('dark')` AFTER the reload, never
  before.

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
   relying on it; `renderList`'s `replaceChildren` wipes non-model DOM
   nodes every tick — a QA probe row must ride a MutationObserver to
   survive the screenshot round-trip; row selection rides `mousedown`
   (a synthetic `.click()` on a row will not open the inspector —
   dispatch the mousedown or use the real pointer); the download
   window needs `?confirm=<token>` to boot its views). The
   out-of-CI Windows build's own walls are in DECISIONS #83 (the
   freshest recording, the from-zero rebuild), #82, #80, #78 and #75:
   the xwin splat rebuild is the recycle's usual casualty;
   ';'-separated INCLUDE/LIB for clang-cl/lld-link (rustc drives
   lld-link — the clang-cl wrapper only compiles, link with `lld-link`
   directly); **the tauri CLI resolves the NSIS compiler at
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
