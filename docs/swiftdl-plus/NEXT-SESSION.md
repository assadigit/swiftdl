# SwiftDL+ — Next Session Prompt

> **The open directive: the owner's
> SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1 pack** (uploaded at `bd84f23`,
> 2026-12-23) — the network-graph lane. **Network graph Session 0
> (reconnaissance, DECISIONS #84), Session 1 (the data model and rolling
> history, DECISIONS #85), Session 2 (the large chart's structure and
> axes, DECISIONS #86), Session 3 (the hover inspection and the keyboard
> path, DECISIONS #87) and Session 4 (the compact Network card and theme
> polish, DECISIONS #88) are COMPLETE.** The audit at
> `docs/swiftdl-plus/NETWORK-GRAPH-SESSION-0-AUDIT.md` stays the
> authoritative repository-side companion; Session 1's model lives in
> `app/ui/src/history.ts`, Session 2's axis policy + Session 3's hover
> policy in `app/ui/src/chart.ts`, and Session 2–4's renderers in
> `app/ui/src/main.ts` (`speedChart` for the details graph, the compact
> branch of `areaChart` for the card — both fed stamped Samples + the
> draw-time now). **Next: pack Session 5 — the integration/perf/visual
> QA pass that closes the lane.**
>
> Session 5's task (IMPLEMENTATION_PLAN + TEST_AND_ACCEPTANCE + the
> NEXT-SESSION notes): the full verification pass over BOTH finished
> charts — run the whole battery again (build+check, extension,
> cargo 165/0/11), then TEST_AND_ACCEPTANCE's edge-case matrix end to
> end on the running mock: no active downloads, paused, completed,
> failed, very low KB/s speeds, sudden spikes far above the range
> (the details chart's expansion + the card's recent-window rescale),
> speed falling after a high peak, the peak sample aging out of the
> window, no samples yet / short startup history (the card's
> intentional partial-window state, Session-4-QA'd), irregular sample
> cadence (the mock's `?video` freeze or a throttled source),
> multiple concurrent downloads (the aggregate scope), the resize
> matrix (the details sidebar / app window — the canvases redraw on
> `resize`), theme switching while visible (mid-session, both charts),
> hover near the first and last samples, the tooltip near the chart
> edges, reduced-motion enabled. The engineering checks: bounded
> sample storage (RETAIN_MS on both histories — the 120-count caps
> retired in Session 4 even as identifiers) and no duplicate
> listeners/listeners accumulation across panel rebuilds and the idle
> path. The visual pass: compare against
> `assets/reference-original-swiftdl-screen.webp` +
> `concept-02-crisper-live-curve.png` + `concept-03-axes-and-
> interaction.png` — no unintended changes to navigation, rows, the
> download list or the footer; no clipping, axis collision, tooltip
> overflow, sticky-footer displacement or illegible labels. Then the
> records: PIL + VLM rounds in `qa/network-graph-session-5/`, the
> changelog's lane summary (the [Unreleased] entries may be consolidated
> into the lane's closing shape the way the queue-control pack did), and
> the lane's close-out in DECISIONS/PROGRESS/TEST-RESULTS/VLM-RESULTS.
> After Session 5 the network-graph lane is COMPLETE (the pack's five
> sessions all shipped); the next owner word is "release it" — the
> `release_json_maps_to_the_update` fixture sits at v0.13.5, one version
> above the app.
>
> The owner's other standing lanes stay as they were: the real-machine
> pass on the shipped v0.13.4 UI, "release it" for a future cut
> ([Unreleased] is OPEN — the network-graph sessions fill it), the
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
**owner then uploaded the network-graph pack at `bd84f23`**; Network
graph Session 0 (DECISIONS #84) audited the repository for it, Network
graph Session 1 (DECISIONS #85) shipped the data model and rolling
history, Session 2 (DECISIONS #86) shipped the large chart's structure
and axes, Session 3 (DECISIONS #87) shipped the hover inspection and
the keyboard path, and **Network graph Session 4 (DECISIONS #88)
shipped the compact Network card and theme polish** (the card's
time-mapped X over the same moving window — HISTORY, the 120-slot
x-slot cap, retired outright with the index-spaced path; the same
straight-segment 2px line + gradient-fill language, the per-call fill
option folded away; the light/dark stops tuned independently — the dark
fill a step more transparent, graphite clarity over muddy blocks; the
geometric baseline + mid hint with no axes, no labels, no canvas text;
the endpoint marker on the newest real sample, never at idle; the
honest flat idle line kept, now half-pixel-crisp; the aria-hidden
canvas carrying no hover layer — the Session-3 regression baseline
proven under an active details hover).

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

**The network-graph facts the lane runs on (Sessions 0–4 locked):**
the two charts have different, intentional scopes (compact = aggregate,
details = selected item — labels imply exactly that; preserved,
DECISIONS #84, re-pinned in §27); samples arrive as bare numbers every
500 ms with the `downloads` event and are **stamped at arrival in
ingest()** (`Date.now()` per event — the source sends none); retention
is **time-bounded** (`history.ts`: 60 s window + 2 s buffer, on both
histories; the 120-count caps and the HISTORY identifier retired in
Session 4); a paused item's samples age out (the Speed section settles
to the honest quiet state — never fabricated zeros); the idle zero-push
(Session 6) and hiddenDirty (Session 10.2) patterns ride the model
unchanged; the Peak label reads the visible-window peak (`windowPeak`)
with the restrained ring marking it on-chart; the speeds are
EMA-smoothed real byte deltas (never synthetic); no chart library
exists (Canvas 2D only — no new dependency); **both charts now draw
through the same seam** — `areaChart(canvas, win: Sample[], { axes,
now })` in main.ts dispatches to `speedChart` (the details graph: the
labeled 319×56 chart with the hover layer) or the compact branch (the
192×34 card: no axes, no labels, the baseline + mid hint, the endpoint
marker, the honest idle treatment, the dark fill stop at "2E" vs the
shared light "40"); `#ins-graph` is focusable with the diff-guarded
aria-label, `#net-graph` keeps aria-hidden (both pinned in §27); the
graph CSS rules are carved out of §21's button-ladder check; the §27
contract group reads "Sessions 1–4" and pins the model + the axes + the
hover + the compact card (the (m) block — ten source pins, four
honestly-flipped call-site pins).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Network-graph Session 4 feat commit (this session) on Session 3's
  `207ecb9` on Session 2's `876cf82` on Session 1's `b225bdc` on
  Session 0's records `fff75d0` on the owner's pack upload `bd84f23` on
  the Session 14.2 records `9f17cd5` on the v0.13.4 release chore
  `7a03b76` (tag `v0.13.4`). The tree was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+, and the
  README states the fork and its UI/UX/functional differences vs the
  original SwiftDL (fork point v0.6.5).
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is
  OPEN** (five entries now: Session 4's compact-card entry + Session
  3's hover inspection + Session 2's labeled chart + Session 1's
  rolling window + time-bounded Network card); the
  `release_json_maps_to_the_update` fixture pre-sets **v0.13.5**. The
  full session history lives in PROGRESS.md and DECISIONS.md (numbered,
  **#88 the latest at this writing**). The latest QA dir is
  `qa/network-graph-session-4/` (the six captures + the probes log +
  the computed JSON + six VLM rounds), then `qa/network-graph-
  session-3/`, `-2/`, `-1/` and `-0/`.
- **v0.13.4 is live** (latest, release 494839846,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.4): 4 assets
  (SwiftDL_0.13.4_x64-setup.exe 7,097,532 bytes sha256
  58d34007…3019, the extension zip, the firefox xpi, SHA256SUMS.txt),
  the public download re-verified byte-identical; the macOS/Linux
  installers honestly pending the fourteen-tag wall.
- Sandbox: **fully recycled again before Session 4** — rustup 1.100.1 +
  the sysroot debs + npm ci rebuilt per SETUP-RUST-ENV.md (the full
  battery green on both sides of the change). Re-verify every piece at
  the next start: the sysroot script lives at
  /home/z/my-project/scripts/setup-sysroot.sh, the env wrapper at
  scripts/cargo-env.sh, the dev-server launcher at scripts/devserver.sh
  (setsid-detached, port 5179), the git auth helper at
  scripts/git-askpass.sh (GIT_ASKPASS over the token file), the token
  out-of-repo at `/home/z/my-project/.github-token` (never echoed,
  never committed), and the QA tooling at /home/z/my-project/scripts/
  session4-capture.sh + session4-crops.py + session4-vlm.sh (the
  agent-browser capture + PIL pass + the six-round VLM driver —
  reusable for Session 5's matrix; Session 3's scripts died with the
  recycle and were recreated from these notes). Operational notes from
  Session 4's run: **agent-browser eval prints DOUBLE-encoded JSON**
  (parse twice — jxy-style helper); the test battery runs from the repo
  ROOT (`node tools/test_extension.cjs` — not app/tools); the mock's
  ubuntu-26.04 COMPLETES ~9 min into a run (reload the page for any QA
  pass longer than that); the app's document-level Escape closes the
  inspector (Session 3 layered the canvas's Escape — never re-bubble
  it); the settings dialog re-applies the app theme on save — dark
  captures set `window.setTheme('dark')` AFTER the reload, never
  before; row selection rides a REAL mousedown at the row's center
  (agent-browser mouse move + down + up — a synthetic .click() does not
  select); the hover point sits at a left-REGION position (canvas x +
  90 — the extreme-left sample honestly ages out within ~1 s); PIL
  hairline detection needs the luminance-step method (the fill tints
  the hairlines; dark hairlines are brightness PEAKS on graphite, light
  ones dips); page-wide capture means shift ~2 with the list rows'
  relative timestamps — compare the CARD-REGION crop means, not the
  page means. An agent context can die mid-implementation — on resume,
  read the tree's actual state (git status + the working diff) before
  re-doing anything; the §27 pins that stale out mid-change get
  flipped, not preserved.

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
