# Network Graph — Session 0 Audit, Architecture Map & Implementation Contract

**Pack:** `SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1.zip` (repo root, owner
upload commit `bd84f23`, 2026-12-23 16:23Z — the latest commit on `main`).
The pack is the product contract: `SPEC.md` (requirements),
`DESIGN_STANDARDS.md` (visual rules), `IMPLEMENTATION_PLAN.md` (Sessions 0–5),
`TEST_AND_ACCEPTANCE.md` (acceptance), `START_SESSION_PROMPT.md`, and four
reference images (`assets/reference-original-network-graph.webp`,
`assets/reference-original-swiftdl-screen.webp` — the original app's
authority for layout; `assets/concept-02-crisper-live-curve.png` — the
curve/fill/endpoint treatment; `assets/concept-03-axes-and-interaction.png`
— the direction for the large chart's axes and peak treatment).
This audit follows IMPLEMENTATION_PLAN.md Session 0 and is the authoritative
repository-side companion for Sessions 1–5. Code is authoritative over prose
where they differ; every claim below was verified against the checked-in
tree at `bd84f23`.

**Audited at:** `main` @ `bd84f23` (clean tree, fresh clone; `origin/main`
in sync).
**Scope of change in Session 0:** documentation and QA evidence only — no
behavior change, no changelog entry (the queue-control Session 0 precedent:
`[Unreleased]` opens when Session 1 changes user-facing behavior).

---

## 1. Repository state and conventions

- v0.13.4 is live (Session 14.2, `7a03b76`, tag `v0.13.4`); `[Unreleased]`
  in `CHANGELOG.md` is **empty**; the `release_json_maps_to_the_update`
  fixture pre-sets v0.13.5. The owner's pack upload (`bd84f23`) sits on top
  of the Session 14.2 records commit.
- Conventions (DECISIONS #1, NEXT-SESSION.md): direct commits to `main`,
  never force-push, `git pull --ff-only` before work, fetch before push,
  Conventional-Commits prefixes with honest descriptions; the
  `docs/swiftdl-plus/` records family (PROGRESS session log, DECISIONS
  numbered — **#83 the latest before this session**, TEST-RESULTS /
  VLM-RESULTS evidence, NEXT-SESSION.md the standing record) and
  `qa/session-*` (or a pack-qualified dir) for captures.
- Full battery: `cd app && npm run build && npm run check`, `node
  tools/test_extension.cjs`, `cargo test --workspace` (the latter needs the
  `SETUP-RUST-ENV.md` environment — see §7 for this session's honest
  environment state).
- CI: `ci.yml` on push to main + PRs (UI build, the three Node harnesses,
  cargo test, Linux build + macOS check); `release.yml` tag-driven. The
  account-level Actions capacity wall stands (422 on every dispatch since
  v0.9.9, fourteen tags v0.9.9–v0.13.4) — assume CI may not run; report
  honestly what is observed.
- No AGENTS.md/CLAUDE.md exists; README/CONTRIBUTING describe the layout
  (`app/ui` = TS + CSS UI built by Vite into `app/dist`, `app/src-tauri` =
  desktop backend, `crates/engine` = the download engine) and the
  Conventional-Commits style. The SwiftDL+ fork statement is in README
  ("What's different in SwiftDL+", fork point v0.6.5).

## 2. The two surfaces (exactly what the pack targets)

### 2.1 Compact Network card — sidebar, lower left

Markup (`app/ui/index.html` ~41–46): `.net#net` region (`role="region"
aria-label="Network"`) containing `.net-head` ("Network" + the
`#limit-btn` speed-limit chip), `.net-speed` (`b#net-speed` + 
`span#net-unit`), `canvas#net-graph` (`aria-hidden="true"` — the graph is
decorative; the number is the information), `.net-foot#net-foot`.

Measured at the 1440×900 preview scale (the app's own QA scale): card
216×132 px, **`#net-graph` canvas 192×34 px** (CSS: `display:block;
width:100%; height:34px`, styles.css ~208). Rendered by `renderNet()`
(`app/ui/src/main.ts` ~215–236): total = sum of the downloading items'
speeds → `#net-speed`/`#net-unit`, `#net` idle class at total 0, footer
"N active · X left", then `areaChart($("net-graph"), state.totalHist)`.

### 2.2 Large details-panel graph — the inspector's Speed section

`renderInspector()` (main.ts ~682–752): the panel is rebuilt per
`${id}:${status}` shape; the section is
`.ins-sec#ins-graph-sec` → `.ins-sec-head` = **"Speed" + `span#ins-peak`**
(`Peak ${speed(max)}`) + `canvas#ins-graph` (CSS `width:100%; height:56px`,
styles.css ~842). Measured: **319×56 px** at 1440 (panel width 359).
The section is **hidden until the item's history holds a positive sample**
(`$("ins-graph-sec").hidden = !hist.some(v => v > 0)`, main.ts ~751) — the
quiet "no data yet" state. Drawn by
`areaChart($("ins-graph"), hist, { fill: false })` — a line-only chart
today. The stats rows above it carry the item's own Speed/Time left; the
section sits between Progress/stats and Details — the same position the
original screenshot and concept-03 show.

Both surfaces ride the same tokens and the same helper; the net card is
redrawn from `render()` on every `downloads` event, and additionally by the
boot idle interval (§3.3). Resize re-renders (`addEventListener("resize",
render)`).

## 3. Data pipeline — the real measurements (traced end to end)

### 3.1 Production source

`app/src-tauri/src/manager.rs` `start_ticker()` (~2003–2019): a tokio
`interval(Duration::from_millis(500))` drives `tick(n)` (~1902–1940) every
**500 ms**. Per running download, `tick` computes the instantaneous rate
from real byte deltas (`(done - last_done) / dt`) and smooths it with an
**EMA `0.6·prev + 0.4·instant`** into `r.speed` → `item.speed`, then emits
the whole items snapshot on the `"downloads"` event — but **only while
something is running or the tree is dirty** (`if !active && !*dirty
return` — the backend goes quiet at idle). No sample timestamps are sent:
`Item` (`app/ui/src/api.ts` ~13) carries `addedAt`/`completedAt` only; the
speed is a number per snapshot.

### 3.2 UI ingestion (`ingest()`, main.ts ~2360–2374)

Every `"downloads"` event (and the boot `get_state`):
- per item with `status === "downloading"`: push `it.speed || 0` into
  `state.speedHist.get(it.id)` (**per-item** history; **nothing is pushed
  while the item is paused/queued/errored** — the buffer holds the last
  samples from its active period and does not age out);
- push the aggregate (`total` = sum over downloading items) into
  `state.totalHist` on **every** event, idle included while the backend
  still emits.
- Both are bounded at **`HISTORY = 120` samples** (main.ts ~60) — at the
  500 ms cadence that is **60 seconds** of samples in production, and the
  mock matches (below). Samples are plain `number[]` — **no timestamps**;
  today's X positions are purely sample-index spaced
  (`areaChart` ~156–164).

### 3.3 Idle continuation (the aggregate's live timeline)

Because the real backend stops emitting when idle, `boot()` runs its own
**500 ms interval** (main.ts ~2753–2763): when *nothing* is downloading it
pushes a literal **0** into `state.totalHist` and redraws the net card — so
the aggregate graph's timeline continues at idle with real zeros, and the
compact card settles to its flat baseline (the `quiet` treatment, §4).
While `document.hidden` the redraw is skipped and `hiddenDirty` is set —
the `visibilitychange`/`focus` listeners re-render on return (the measured
Session 10.2 pass). **The per-item graph has no such continuation:** when
the selected item pauses, its history simply stops (stale samples retained).

### 3.4 The mock preview (`app/ui/src/mock.ts`, dev server only)

`setInterval(step, 500)` (unconditional emission, ~237) with the same
`0.6/0.4` EMA on a simulated per-connection throughput (~220) — the
preview matches the production cadence. Default items: two downloading
(ubuntu-26.04 6.1 GB, Big_Buck_Bunny 812 MB), one queued, one paused, one
error, five completed; `maxConcurrent: 3`. QA knobs by URL: `?queue=`
`paused` / `scheduled` / `idle` / `later` / `laterset` / `laterunk`
(frozen `laterset`/`laterunk` for byte-stable shots); the `?video` mode
freezes timers. Dev server: `npm run dev` on **127.0.0.1:5179**
(`strictPort`, vite.config.ts).

### 3.5 Formatters (`app/ui/src/util.ts` ~224–239)

`UNITS = ["B","KB","MB","GB","TB"]` — **binary 1024 steps, bytes per
second** (never bits): `parts(n)` → ["2.39","MB"] (2 decimals < 10, 1
< 100, rounded above); `bytes(n)` joins; `speed(b)` = `bytes(b)/s`, **"—"
for exactly 0**. The details Peak label, the net number, and (in the dead
grid branch) the y-tick labels all use these — one convention across the
app. `dur()` and `when()` exist for relative/absolute time text (tooltip
material).

## 4. The shared renderer — `areaChart()` (main.ts ~114–183)

Hand-rolled **Canvas 2D**, DPR-aware (`canvas.width = w·dpr`), reads the
theme live from computed styles: line `--accent`, grid `--border`, labels
`--faint`. Behavior as it stands:

- **Y scale**: from the *recent* window only (last quarter of the buffer,
  min 8 samples) × 1.2 headroom — a float, not a rounded tick; no
  hysteresis; no zero-safe floor beyond `Math.max(1, ...)`.
- **`grid` option** (labels + dashed gridlines + a 58 px right gutter with
  three y-labels via `speed()`) **exists but is dead code** — no call site
  passes `grid: true` today (verified: the two call sites are §2). The
  current charts therefore draw **no axes, no gridlines, no ticks**.
- **X**: index-spaced points across `span = max(min(len, 120), 30) − 1`
  sample slots; the right edge is the newest sample. Not time-based.
- **Line**: `bezierCurveTo` midpoint smoothing (mild; the spec's "do not
  over-smooth" wants straight segments or restrained interpolation), 1.5 px
  (1 px idle), round joins via the path.
- **Fill** (`fill:true` = net card only): linear gradient `--accent` @ 40%
  hex-alpha at the canvas top → 0% at the bottom, clipped to the area under
  the line. The details graph draws `fill:false` — line only. (VLM baseline
  read confirms the visible inconsistency between the two charts' fills.)
- **Idle ("quiet") treatment**: when the recent window is all zeros, only
  the recent flat series draws, the line falls to `--faint`, no fill — real
  zeros, never a fabricated wiggle (Session 6's honesty pass).
- No hover, no crosshair, no tooltip, no endpoint dot, no peak marker —
  anywhere. Peak is text only: `Peak ${speed(Math.max(...hist))}` over the
  whole retained per-item buffer (main.ts ~752).

**No chart library exists anywhere in the app** (`app/package.json` holds
only the vite/tsc toolchain; deps: none). The redesign continues Canvas 2D
on this helper's seams — no new dependency is necessary or justified
(pack rule satisfied; the dead `grid` branch is the natural place the
labeled axis grows from).

## 5. Semantics the redesign must NOT silently change (SPEC §13 answers)

Verified in code — the two charts have **different, intentional scopes**:

| Question | Verified answer |
|---|---|
| What powers the Network card's speed? | `total` = Σ `it.speed` over `status==="downloading"` items — the **aggregate** download speed (main.ts ~216–229, the Session 6 comment: "the widget's aggregate is the real sum of the downloading items' speeds… never fabricated") |
| What does the details graph chart? | `state.speedHist.get(selectedId)` — the **selected download's own speed** |
| Sample producer + cadence | backend `tick()` every 500 ms (EMA of real byte deltas); mock identical; aggregate continues at idle via the boot zero-push interval, per-item does not |
| Timestamps available? | **No** — samples are bare numbers; only `addedAt`/`completedAt` exist on items. The UI must stamp arrival times itself (§8, Session 1) |
| Current peak meaning | `Math.max` over the retained per-item buffer (~60 s while downloading; **stale-retaining while paused** — samples never age out of the buffer) |
| Do the two graphs share data? | No — aggregate (compact) vs per-item (large). Their labels imply exactly that ("Network" vs the item's "Speed"), so per SPEC §13 the scopes are **preserved and documented** (DECISIONS #84): the large graph is the selected download's 60 s window; the compact card is the aggregate 60 s window |

The new visible-window peak keeps the label honest by construction: with a
true moving 60 s window, "Peak" = the maximum real sample inside that
window (never an all-time peak, and never a stale one — the window itself
evicts old samples).

## 6. Theme system and tokens (verified)

`app/ui/src/theme.ts` sets `data-theme="light"|"dark"` on `<html>`
(localStorage + `window.setTheme`; inlined per-page at build). Full token
blocks in `styles.css` `:root` (light) and `:root[data-theme="dark"]`
(graphite — never navy/green-tinted). The values the graphs ride:

| Token | Light | Dark |
|---|---|---|
| `--accent` / `--green` (line) | `#287C4D` (medium/deep green) | `#36A765` (brighter, controlled green) |
| `--border` (grid candidate) | `#DDDCD3` | `#414141` |
| `--muted` / `--faint` (labels) | `#636B64` / `#747A72` | `#999999` / `#777777` |
| `--panel` (card/tooltip surface) | `#FAF9F4` | `#2B2B2B` |
| `--accent-soft` | `#E5EFE7` | `#393D3A` |

`areaChart` already reads tokens live per draw → theme switching works
mid-session today. DESIGN_STANDARDS' suggested `network-chart-*` tokens map
onto this existing set; only the minimum graph-specific tokens get added
(tooltip surface/border, crosshair, point ring) — tuned per theme
independently. **Reduced motion:** 4 `prefers-reduced-motion` blocks exist
in styles.css (q-breathe, stripes, sheen) + 1 in download.css; the canvas
charts are static today (redraw per sample, no animation). Any new
window-slide/transition must park under `prefers-reduced-motion`.

## 7. Test / QA surface and this session's baseline

**Contract tests** (the UI's regression surface): `npm run check` =
`tsc --noEmit` + `tools/test_filetypes.cjs` + `tools/test_download_dialog.cjs`
(source-contract Node asserts that bracket functions/markup/CSS and pin
behavior — 26 groups at this writing, §1…§26; `tools/test_extension.cjs`
runs separately). The graph code today is **unpinned** except the §21
carve-out: the empty-hero height check strips the `\n#net-graph {…}` and
`\n#ins-graph {…}` rules before asserting "no other ID-level control
exceeds 32px" (test_download_dialog.cjs ~729) — i.e. the canvas height
rules are deliberately exempt from the button ladder. **Session 2+ adds a
new §27 group** pinning the redesigned graph contract (markup, the sample
model, the axis/tick policy, hover wiring, theme tokens, RM guard), and
flips any pins the redesign honestly supersedes — the Session 11/13/14
pattern ("pins flip with the redesign, recording the owner's ask").

**Battery run this session (fresh, fully-recycled sandbox):**
`npm ci` green; `vite build` **529 ms / 12 modules**; `npm run check`
**exit 0** (all 26 contract groups); `tools/test_extension.cjs` **exit 0**;
`tools/test_filetypes.cjs` **exit 0**; `tools/test_download_dialog.cjs`
**exit 0** (the last two also inside `npm run check`). **`cargo test
--workspace` NOT run** — the recycle took the whole Rust environment and
`cargo` is absent; this session touched no Rust and no product code at all
(docs + QA evidence only — the diff is the guard), and Session 1 rebuilds
the environment per `SETUP-RUST-ENV.md` to restore the standing
before/after `165/0/11` guard for the code sessions.

**Baseline captures** (`docs/swiftdl-plus/qa/network-graph-session-0/`,
1440×900, the app's own QA scale): `baseline-main-light/dark.png` (active,
details panel open on ubuntu-26.04, net card live) +
`baseline-idle-light/dark.png` (`?queue=idle`) +
`baseline-computed-light.json` (measured: `#net-graph` 192×34, `#ins-graph`
319×56, card 216×132, panel 359, the token table above, "Peak 13.3 MB/s",
net "33.1 MB/s", "3 active · 3.81 GB left"). PIL-verified: all four
non-blank; light/dark materially different (mean 239.0 vs 47.3 active,
244.2 vs 43.9 idle). VLM baseline reads (2 rounds, in the QA dir's
`vlm/`): the details chart is a thin green line, **no fill, no axes, no
grid, no endpoint, no peak marker**; the net card is a thin green line
**with** the faint gradient fill, no endpoint; the fill inconsistency
between the two charts is the visible status quo. Concept reads recorded
in the same dir: concept-02 = the crisp line + gradient + endpoint-dot
language (no axes); concept-03 = y ticks ("2.4/1.6/0.8/0", left),
x labels ("60s ago/45s/30s/15s/Now"), peak badge + ring-dot at the peak,
solid endpoint dot at Now. The approved decisions add what the concepts
omit: subtle horizontal divisions and understated vertical time markers
(aligned to the ticks), and the hover crosshair/tooltip per SPEC §7.

## 8. Implementation contract for Sessions 1–5 (file-level)

| Phase (pack plan) | The repo seams it lands on |
|---|---|
| **1 — data model & rolling history** | `ingest()` (main.ts ~2360): stamp each sample with its **arrival time** (`Date.now()` at receive — the only real timestamp the source offers; the backend emits no sample times); keep the two scopes (per-item `speedHist` / aggregate `totalHist`); move retention from the 120-sample count to **time-bounded** (60 s + minimal buffer) so the per-item window also advances while an item is paused (real zeros absent = the honest quiet state, never fabricated samples); keep the idle zero-push and `hiddenDirty` patterns; unit tests for retention/ordering/irregular intervals/peak-in-window — a pure module the Node harness can import (the tools/test_filetypes.cjs transpile pattern) or a new §27 group's runtime section |
| **2 — large chart structure & axes** | Replace/extend `areaChart`'s dead `grid` seam on the `#ins-graph` call: margins for left y labels + bottom x labels (the 56 px height and 319 px width are the footprint to preserve; the concept's labels are ~12 px muted); time-mapped X over the moving window; dynamic y with rounded ticks (1/2/2.5/5 ×10ⁿ), headroom, hysteresis on contraction, immediate expansion, zero-safe; gridlines from `--border`-family at hairline weight; endpoint dot; visible-window peak (value into `#ins-peak` + restrained on-chart marker); CSS in styles.css (only graph rules + any new tokens); the §21 carve-out and any touched pins in test_download_dialog.cjs |
| **3 — hover & accessibility** | Pointer handlers on `#ins-graph` (the canvas today has none): nearest-sample-by-time, crosshair, highlighted point, compact theme-token tooltip (exact `speed()` + timestamp/relative), bounds-flipping, tabular numerals; keyboard/focus path per SPEC §7 (the Speed/Peak header already carries the numbers without hover — keep that true); leave-dismissal; jitter guard |
| **4 — compact card & themes** | `renderNet()`'s `areaChart($("net-graph"))` call: same line/gradient language, subtle baseline + endpoint dot, **no axes**; 192×34 preserved; light/dark tuned independently off the token table; RM verified; idle appearance intentional |
| **5 — integration, performance, visual QA** | Full battery + the edge-case matrix (TEST_AND_ACCEPTANCE); PIL-verified captures + VLM rounds in `qa/network-graph-session-*/`; bounded-memory and no-duplicate-listener checks (remount/idle paths); CHANGELOG `[Unreleased]` entries per user-facing change (Sessions 2–4 write them as they land) |

**Standing traps that apply** (NEXT-SESSION.md §2, verified still true):
`renderList`'s `replaceChildren` wipes non-model DOM nodes every tick (QA
probes ride a MutationObserver); dark captures set
`window.setTheme('dark')` **after** the reload; the persistent shell resets
cwd between tool calls (absolute paths; `setsid` for the long-running dev
server — `scripts/devserver.sh` does this); the mock keeps downloading in
real time (frozen knobs for byte-stable shots; `?queue=idle` for the idle
pair); a stray backgrounded vite build can empty `app/dist`
(emptyOutDir).

**Conflicts with the pack: none found.** The two target surfaces exist
exactly as the pack describes; the repo's token architecture, contract-test
convention and QA pipeline all support the implementation as specified. The
one documentation-level nuance — the pack's "Confirm whether the graph
represents aggregate or selected-download speed" — resolves per §5 above:
both scopes preserved, documented here and in DECISIONS #84.

**Records written this session:** this audit;
`qa/network-graph-session-0/` (4 PIL-verified baselines + computed JSON +
VLM reads); DECISIONS #84; PROGRESS / TEST-RESULTS / VLM-RESULTS "Network
graph Session 0"; NEXT-SESSION rewritten for Session 1. No changelog entry
(no behavior changed).
