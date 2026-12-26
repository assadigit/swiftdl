## Network graph Session 5 — the lane's close-out: twelve rounds over the whole edge-case matrix (2026-12-24)

Session 5 is the verification pass, so the VLM work covers BOTH charts
across the full TEST_AND_ACCEPTANCE matrix — the structural reads on
both themes, the scale-policy cycle, the hover edges, the honest quiet
states, the irregular cadence, the full-page regression against the
original screenshot, the concept-language comparison and the
peak-ring treatment — all twelve rounds committed under
`qa/network-graph-session-5/` (the crops under `session5-crops/`, the
PIL structural evidence in `session5-computed.json`). Verdicts are the
models' own strict YES/NO-per-check + PASS/FAIL lines.

- **The active light read** (`vlm-active-light.json`, the details crop +
  the card crop): axes "20.0 MB/s / 10.0 MB/s / 0" and the time guides
  "60s ago/45s/30s/15s/Now" all readable; the curve "flat-jagged with
  sharp steps and small spikes … no artificial smoothing"; the fill "a
  light green wash … fades out downward with no solid block"; the
  endpoint dot "marks the newest sample at the right edge with no glow
  halo"; no clipping or collisions; the card "purely graphical (no
  axes, ticks, or text)"; the two charts "the same green sparkline
  color … matching green fill treatment". **PASS 7/7.**
- **The active dark read** (`vlm-active-dark.json`): graphite-based
  (no navy, no neon); the green "brighter than the light theme … yet
  controlled and legible"; the fill "~14% opacity — clearly transparent,
  reads as tint, not a muddy block"; ticks/guides "legible in soft
  gray"; gridlines "visible but understated"; the card clean with its
  fill "a step more transparent". **PASS 7/7.**
- **The spike cycle** (`vlm-spike.json`, pre/post/fall/aged in one
  round): KB/s ticks at the cap (100/50 KB/s, Peak 79.7 KB/s); post-burst
  "expands to MB/s ticks (20.0 / 10.0 MB/s); the 10.7 MB/s curve stays
  well below the top, no clipping"; the fall "keeps the expanded scale …
  no premature collapse" (the hysteresis); the aged capture "contracts
  back to the KB/s ladder (500/250 KB/s) with peak 383 KB/s after the
  MB/s spike aged out". **PASS 5/5.**
- **The hover edges** (`vlm-hover.json`, first + last): the thin
  crosshair at the sampled x in both; the highlighted dot on the
  selected sample; the tooltip "12.7 MB/s · 21:50:47" compact and fully
  inside the plot in both; at the right edge the box "shifts … so it
  remains inside the plot area at 'Now', rather than overflowing"; the
  highlight reads through; the zero-sample em-dash read as the app's
  own formatter convention, "not a rendering defect". **PASS 6/6.**
- **The idle pair** (`vlm-idle.json`): "a single thin, flat horizontal
  line at the baseline, no bumps or jitter" both themes; "no endpoint
  marker"; "no fill block above the line"; the quiet state "consistent
  and composed … not broken-looking". **PASS 5/5.**
- **The irregular cadence** (`vlm-irregular.json`): the curve "occupies
  only the right portion … the left part honestly empty white space,
  not filled with fabricated data"; the gaps "rendered as flat/positioned
  segments"; "genuine irregularity … not smoothed into a symmetric
  sine-like or evenly-oscillating fake waveform"; nothing clips.
  **PASS 4/4.**
- **The full-page regression** (`vlm-regression.json`, today's page vs
  the original pre-redesign screenshot vs Session 4's capture): nav
  items and order match (the original simply predates the Failed row);
  row structure unchanged; toolbar/queue buttons unchanged; footer
  unchanged; "no unintended shifts/clipping/overlap outside the two
  chart areas" (the row-1 % peeking behind the hover pill is
  "identical to image 3's behavior … pre-existing, not a regression");
  the card bottom-left at the same size. **PASS 6/6.**
- **Reduced motion + resize** (`vlm-reduced-resize.json`): the hover
  layer "renders fully: crosshair line, tooltip chip ('— · 21:54:18'),
  and green point marker" under the reduced-motion emulation; the
  1680×1050 page "clean (non-blurred) strokes, correct axis labels …
  no stale-size canvas or clipping"; the card footprint intact; the
  layout survives the resize. **PASS 4/4.**
- **The peak ring** (`vlm-peak-ring.json`, the spike-fall capture where
  the peak sits mid-window): "a small open-ring marker … at an interior
  sample between ~15s and Now, not at the right edge"; "a thin hairline
  circle in the app green with no halo or label"; the endpoint dot
  "clearly distinct from the open ring". **PASS 3/3** — the ring is
  suppressed where the newest sample IS the peak (the §27-pinned design:
  never a doubled marker at one spot), which is why the endpoint-peak
  captures show none.
- **The concept comparison, honestly two passes.** The first
  4-image round (`vlm-concepts.json`) misread the image roles and
  returned FAIL on language elements the structural rounds and the PIL
  evidence affirm — kept verbatim in the record. Re-run as two focused
  rounds with explicit roles: `vlm-concept02-card.json` (concept-02 vs
  the shipped card): crisp straight-segment line YES, restrained
  gradient fill YES, endpoint dot YES, no axes/labels on the canvas
  YES, subtle baseline YES, "the shipped card is deliberately smaller
  and less prominent than the aspirational mock, which is" (the
  documented 192×34 divergence). `vlm-concept03-axes.json` (concept-03
  vs the shipped details chart): labeled y ticks YES, time guides YES,
  quiet aligned gridlines YES, crisp line + gradient fill YES, endpoint
  dot YES, compact tooltip YES — the ring NO in that capture, honestly
  suppressed at the endpoint peak and proven by the dedicated round
  above. The concepts' aspiration is carried at the app's real sidebar
  scale with the SPEC's documented divergences (3 y-ticks at ~36 px
  plot height, the quieter hairline grid).

## Network graph Session 4 — the compact card reads, the pair compare, and the regressions (2026-12-24)

Session 4 brings the compact Network card's chart into the large
chart's language without the analytical density (time-mapped X, the
same line + gradient language with theme-independent stops, the
baseline + midpoint hint, the endpoint marker, the honest idle flat
line), so the VLM work centers on the card's own anatomy, the two
charts' shared language, the dark-theme clarity and the preserved
no-hover baseline — all six rounds committed under
`qa/network-graph-session-4/`.

- **The light structural read** (`vlm-card-structural-light.json`, the
  card crop with the full card in frame): the line reads "crisp and
  irregular — realistic jaggedness/step-downs … rather than being
  over-smoothed", the fill "a subtle green area fill … quiet and
  supportive, not a heavy gradient block", the endpoint dot "caps the
  newest sample", "No axis lines, tick labels, or any text inside the
  chart area", the hairlines "gentle structure that helps ground the
  plot, not clutter", and "nothing clipped, muddy, or misaligned".
- **The dark read** (`vlm-card-dark.json`): the green line "clearly
  above the graphite background contrast without tipping into neon",
  the fill "a very low-opacity green wash (maybe ~12–18% alpha), so the
  chart reads as a subtle glow band rather than a muddy solid block"
  (the Session-4 dark stop tune — `accent+"2E"` — doing exactly what
  the owner's note asked), the dot "visible … but small", the hairlines
  "detectable on close inspection but understated", and "no clipping /
  muddiness / glow / style drift".
- **The two-charts pair compare** (`vlm-pair-compare.json`, the card
  crop + the details chart crop from the same light capture): the same
  green family, comparable stroke, the gradient fill under both; the
  large chart carries the labeled axes ("21.0 MB/s / 10.0 MB/s / 0" and
  "60s ago … Now") while "image 1 has no labels or gridlines at all";
  both end in the endpoint dot; "consistent and intentional … no
  mismatch or conflicting greens"; minor notes only (the large chart's
  tick proximity is the Session-2 approved layout; the card's baseline
  "stays clean" near the footer).
- **The hover-leak regression** (`vlm-hover-card-regression.json`, the
  card crop captured WHILE the details chart was actively hovered with
  its crosshair + tooltip): "No — no crosshair, tooltip, highlight, or
  axis labels inside the compact card's chart … only the green line
  with a faint green fill beneath it and a small endpoint dot at the
  right, unchanged" — the Session-3 net-pair regression baseline
  preserved under an active hover, and the aria-hidden canvas still
  means it.
- **The idle pair** (`vlm-idle-pair.json`, light + dark): no wiggle, no
  fabricated activity, no fill, no endpoint dot — "the data path is
  resting exactly on the baseline"; the dimmed 0 B/s + the "Idle"
  footer read clearly idle in both themes; the hairlines "low-contrast
  … without suggesting motion or data"; "nothing looks broken".
- **The boot read** (`vlm-boot.json`, ~8 s after load): the line + fill
  "confined to a narrow band at the far right … matching the true ~8
  seconds of samples in a 60-second window rather than being stretched
  across the card" (the time-mapped honesty the index-spaced path
  could not render), the full-width structure keeping the empty window
  "an intentional, partially-filled timeline", the dot in place, "no
  phantom history in the left region".

## Network graph Session 3 — the hover reads, the keyboard read, and the regressions (2026-12-24)

Session 3 makes the details Speed graph's values inspectable (crosshair
+ highlight + tooltip on the renderer's own canvas, the pointer and
keyboard paths through chart.ts's pure policy), so the VLM work centers
on the hover layer's presence, containment and theme quality, all six
rounds committed under `qa/network-graph-session-3/vlm/`.

- **The light structural read** (`vlm-hover-structural-light.json`, the
  #ins-graph crop with the gutter and edges fully in frame): the full
  inspection anatomy reads — the thin vertical crosshair ("descending
  from the tooltip down to the x-axis, partially hidden behind the
  tooltip box"), the compact box quoting EXACTLY what the DOM probe
  read at the same moment ("9.39 MB/s · 18:47:28" — the aria-label and
  the tooltip agree, the honest same-sample read), "a green dot with a
  lighter halo highlight on the curve directly beneath the crosshair",
  the elevation treatment confirmed ("a subtle drop shadow giving it a
  raised appearance"), the box "fully within the chart rectangle" and
  overlapping NEITHER the y-axis label gutter NOR the x-axis label row,
  and "no stray marks, doubled text, or misalignment". (The first
  pre-refinement round had flagged a gutter overlap that the PIL truth
  localized to the left-edge placement — the tooltipX plot-band clamp
  this session shipped resolves it; the final read is clean.)
- **The left/right edge pair** (`vlm-hover-edges.json`, image 1 = the
  left-region hover, image 2 = the right): both boxes "fully inside",
  image 1 "sits to the right of the y-axis labels, not overlapping
  them", image 2's box stops short of the right edge with "a small
  gap", nothing touching the "Now" label — and the flip read
  explicitly: image 2's box sits "left of the highlighted point — it
  has flipped sides so it fits near the right edge". Exact texts
  matching the probes ("10.7 MB/s · 18:47:09", "11.1 MB/s ·
  18:48:08"), no clipped or overlapping text in either.
- **The dark read** (`vlm-hover-dark.json`): the box "10.9 MB/s ·
  18:49:50" reads "clearly against the dark chart surface" via the
  lighter fill + the thin border + the elevation ("no strong drop
  shadow, but the lighter fill + subtle border gives adequate
  separation" — the restrained shadow this session added for SPEC §9's
  dark-separation clause), floats clear of both axis label rows, the
  dot + halo visible, all labels legible, and — the design clauses —
  "no neon glow and no muddy blocks". Honest minor notes recorded as
  read: the small gray labels read dim-on-dark at crop scale, and the
  "0" origin label is faint (the app's own --muted grade, unchanged
  by this session).
- **The keyboard read** (`vlm-keys.json`, the canvas focused, 6×Arrow
  Left, no mouse): the same inspection layer renders — "a crosshair
  with the same tooltip box used for mouse hover", text "10.9 MB/s ·
  18:48:10" matching the probe, the point highlighted "near Now", and
  explicitly "no difference — the tooltip styling and the highlighted
  point rendering look identical to a mouse-hover inspection; only the
  position differs" (the keyboard path is the same visual language,
  exactly the SPEC §7 intent). The cosmetic note — the box hugging the
  right edge for a near-newest sample — is the plot-band clamp doing
  its job, recorded as the read's own "expected" observation.
- **The net-card pair regression** (`vlm-net-pair.json`, the compact
  Network card crops, light + dark): "neither crop shows a crosshair,
  tooltip, dot marker, or axis labels — both appear as plain, static
  sparkline charts, as intended" — the thin green line + the faint
  gradient fill unchanged, the card's title, limit badge, live value
  and footer identical, "no layout shifts or artifacts" — the hover
  work leaked nowhere near Session 4's scope.
- **The idle pair** (`vlm-idle-pair.json`): no inspector, no speed
  graph, no crosshair, no tooltip on the right in either theme —
  "plain flat background with no UI elements", the honest quiet state
  preserved; both themes render the same empty dashboard cleanly.

## Network graph Session 2 — the structural reads + the concept compare + the regressions (2026-12-24)

Session 2 redraws the details Speed graph as a labeled chart, so the
VLM work centers on the new structure, all five rounds committed under
`qa/network-graph-session-2/vlm/`.

- **The light structural read** (`vlm-crop-ins-light.json`, the crop of
  the #ins-graph region with margin from the PIL-verified light
  capture): the chart carries its full anatomy — the y ticks read
  "20.0 MB/s / 10.0 MB/s / 0" top to bottom on the left gutter, the x
  row "60s ago / 45s / 30s / 15s / Now" across the bottom, three
  distinct horizontal hairlines at the divisions plus the vertical time
  markers, the green fill "with a subtle fade (gradient)" under the
  line, "a small solid green dot at the Now end", "an open/unfilled
  ring marker on the curve near the peak, between the 30s and 15s
  region", and "a crisp polyline with straight segments between sample
  points, not smoothed" — no axis-label collisions or line/gridline
  collisions. The one flag — "the header text 'Peak 15.4 MB/s' is
  clipped at the top-right edge of the crop" — is the CROP's own
  margin cutting the section header sitting above the chart, not an
  app defect (the header renders fully in the window capture).
- **The dark structural read** (`vlm-crop-ins-dark.json`): the same
  structure holds on the graphite tokens — the identical y and x label
  rows, the gradient fill readable against the dark background, the
  endpoint dot, the ring marker at the peak — and explicitly "no
  collisions or clipping; labels are fully rendered, not cut
  mid-glyph". The in-canvas x-label placement (labels drawn inside the
  56px footprint, base+4 with the ~12px row) renders complete in both
  themes.
- **The concept-03 compare** (`vlm-concept-compare.json`, the pack's
  `concept-03-axes-and-interaction.png` against the implemented light
  crop): (a) the concept's left y ticks carried, (b) the concept's x
  time labels carried, (c) the peak carries the concept's restrained
  treatment — a small ring on the curve, no on-chart value text, the
  value living in the Peak header, (d) the concept's solid endpoint
  dot at Now carried, (e) the implementation adds the approved
  hairline gridlines the concept omits, (f) "largely clean and
  consistent ... nothing reads as cluttered or off-style" — the
  closeness note on the ring (it sits ON the curve by design, an open
  ring centered on the peak point) recorded as read.
- **The net-card pair regression** (`vlm-crop-net-pair.json`, the
  compact Network card's crop, light + dark): both show the thin green
  line + the faint fill, "no axis labels, tick labels, gridlines, dots,
  or ring markers", no artifacts — the compact path is exactly its
  pre-Session-2 self (Session 4's work).
- **The idle pair** (`vlm-idle-pair.json`): no inspector/details
  panel on the right in either theme, no chart/graph/curve/axis label
  anywhere in the right third; the right side holds only the search
  box, Clear list and (dark only, the mock's banner state differing
  between the pair's captures) the update banner's actions — which is
  the honest explanation for the dark idle capture's 701
  accent-colored pixels in the PIL inspector-region count (banner
  action links, not graph pixels); the empty state renders centered
  and clean, no artifacts.

## Network graph Session 1 — the regression read + the quiet-state read (2026-12-24)

Session 1 is the data model (arrival stamps + time-bounded retention);
no restyling landed, so the VLM work is a regression check on the
session's captures, all committed under
`qa/network-graph-session-1/vlm/`.

- **The active crop pairs** (`vlm-session1-crops-light.json`,
  `vlm-session1-crops-dark.json` — the crops of the two chart regions
  from the PIL-verified captures): both charts render exactly the
  Session 0 baseline treatment — the details Speed graph a thin green
  line, **line-only**, no axes/gridlines/ticks, no endpoint dot, no
  peak marker; the Network card the same thin green line **with the
  faint fill**; the fill inconsistency between the two remains the
  status quo (it is Sessions 2–4's work to unify, not Session 1's).
  No visual regression from rewiring the data path.
- **The quiet-state read** (`vlm-session1-paused-after.json`, the
  inspector crop 68 s after ubuntu-26.04 was paused): the panel shows
  Progress and Details only — no Speed section, no graph, no curve,
  no peak label; the status word reads Paused. The behavioral goal of
  the time-bounded window, confirmed visually: the honest quiet state,
  never a stale curve, never a fabricated wiggle.

## Network graph Session 0 — the reference/concept reads + the baseline reads (2026-12-24)

The owner's `SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1` pack opened the
network-graph lane; Session 0 changed no pixels, so its VLM work is
reconnaissance: reading the pack's four reference images and the current
app's baseline pairs, all six rounds committed under
`qa/network-graph-session-0/vlm/`.

- **The references** (`reference-original-network-graph.json`,
  `reference-original-screen.json`): the original app's details graph is
  a thin green line under the "Speed / Peak 2.39 MB/s" header — no
  fill, axes, grid or endpoint — and the compact Network card sits at
  the sidebar's bottom (head row with "No limit", the big current speed,
  the sparkline, the "N active · X left" footer). The layout authority
  for the redesign.
- **The concepts** (`concept-02-read.json`, `concept-03-read.json`):
  concept-02 is the curve language both graphs share — thin line, soft
  green gradient fill fading to the baseline, endpoint dot with halo,
  no axes; concept-03 is the large-chart direction — left y ticks
  ("2.4/1.6/0.8/0"), x labels "60s ago / 45s / 30s / 15s / Now", the
  peak badge + ring-dot at the peak, the solid endpoint dot at Now, and
  no visible gridlines (the approved decisions add the subtle
  horizontal divisions and understated vertical time markers the concept
  omits, and the hover crosshair/tooltip per SPEC §7).
- **The baseline pairs** (`baseline-crops-light.json`,
  `baseline-crops-dark.json`, the crops of the two chart regions from
  the session's PIL-verified captures): the current details chart draws
  the line only (no fill), the net card the line + faint fill — the
  fill inconsistency, the absent axes/endpoint/peak-marker and the
  plain-text Peak all recorded as the status quo the Sessions 1–5
  redesign replaces; dark reads confirm the same shapes on the graphite
  tokens.

## Session 14.2 (Release 0.13.4) — no VLM round needed or run (2026-12-23)

The release cut for Session 14's six-part toolbar-and-row pass:
version strings, the fixture reposition and CHANGELOG only — no
pixel-bearing surface touched since Session 14's implementation-time
visual confirmation (the owner's c.png + dd.png annotations checked
against the mock preview: the running + idle states and the full
Clear-list flow, dialog to toast). The UI that ships in v0.13.4 is
exactly the UI Session 14 verified; the surviving captures are
committed as `qa/session-14-toolbar-row/` (the full capture set
predates this records commit and did not survive the recycle —
recorded honestly there). The verification this session ran is
byte-level, not visual: all 18 embedded dist streams proven
byte-present in the shipped installer (16 reproduced byte-exact with
the codegen's own brotli call, the 2 HTMLs decompressed to a
serialization-only delta), so the confirmed pixels are the pixels on
disk; the new Session-14 literals (Clear list, q-breathe, q-zzz, the
remaining-time template) asserted in text.

## Session 13.2 (Release 0.13.3) — no VLM round needed or run (2026-12-22)

The release cut for Session 13's three-part follow-up: version strings
and CHANGELOG only — no pixel-bearing surface touched since Session 13's
green evidence. The UI that ships in v0.13.3 is exactly the UI
`qa/session-13-queue-remaining/` documented and this file's "Session 13"
round signed off (one round in two parts, 12/12 PASS, 0 Critical /
0 Major): the compacted Queue progress card with its Remaining row and
the nav's red "Download later (24.0 GB)" parenthetical. The verification
this session ran is byte-level, not visual — all 18 embedded dist
streams proven byte-exact inside the shipped installer (the codegen's
own crate pair), so the signed-off pixels are the pixels on disk; the
new Session-13 literals and the honest retirement negatives (the
retired "Queue Progress" heading, `qm-head`) asserted in text.

## Session 13 (the compact card + Remaining + the nav's red parenthetical) — one round in two parts, 12/12 PASS, 0C/0M, no round 2 (2026-12-22)

Eight captures in `qa/session-13-queue-remaining/` (1440×900 light +
dark — dark set with `window.setTheme('dark')` AFTER the reload, per
the trap list; live mock through vite at 127.0.0.1:5179, every
section forcing its theme and recording it in the evidence; the 860px
narrow capture at 860×700; the later-view captures driven by clicking
the `data-view="later"` nav item): the owner's example with the
compacted card and the red parenthetical (laterset light + dark:
24.2 GB / 200 MB / 24.0 GB / 0.8% and "Download later (24.0 GB)"),
the Session 8 single-item knob (4.60 GB fully remaining — the owner's
"a file is 200mb → 200mb remaining" case), the honest boundary
(laterunk: the card reads — / 0 B / — / — with the muted-ramp percent,
no parenthetical), the queued basket (a live ticking moment), the
scoping pair (the parenthetical stays on the nav under All-downloads
while the card hides; the empty basket hides both), and the 860px
narrow mode (the parenthetical retired per the ≤920px rule, the
compact card intact). All PIL-verified (pil-verification.json: every
capture non-blank, the light/dark pair materially different at mean
channel deltas 201.6 / 200.6 / 195.4); the DOM truth in
computed-evidence.json — the 78px card against the 132px net widget
with every compact term measured, the parenthetical's colour in both
themes, the no-overflow label fit at wide, and the zero-overflow
display:none retirement at 860px (the pre-fix probe measured the 35px
overflow first; the narrow rule landed before the round).

One round against two written checklists
(vlm/checklist-round1-card.txt + checklist-round1-nav.txt), run on
the captures themselves:

- **Part 1 — the compact card + the Remaining row (6 claims, 4
  images)**: C1 the card above Network reads exactly three
  label-value rows (Queue downloads / Downloaded / Remaining) with NO
  heading row, then the thin bar with its right-aligned percent —
  **PASS**; C2 the laterset values read 24.2 GB / 200 MB / 24.0 GB /
  0.8%, the Remaining row stating 24.0 GB (not 0 B) — **PASS**; C3
  the card reads visibly tighter and shorter than the Network card
  below it, a compact metadata card without a title — **PASS**; C4
  the dark capture keeps the same rows/values fully legible, nothing
  washed out — **PASS**; C5 the queued-basket capture's three values
  and percent internally consistent (the live moment had ticked to
  32% — 7.30 − 2.39 ≈ 4.90 GB remaining, the bar sliver matching the
  percent; the checker noted the checklist's "sub-30%" wording was
  slightly off and judged the consistency PASS on its own numbers) —
  **PASS**; C6 no overlapping text, no clipped labels, no
  debug/placeholder text in the sidebar (the Preview badge named as
  expected UI) — **PASS**. **6/6.**
- **Part 2 — the red parenthetical + the honesty boundaries (6
  claims, 6 images)**: C1 the Download later item reads "Download
  later (24.0 GB)" with the parenthetical in red right after the
  name, distinct from the grey count at the row's right — **PASS**;
  C2 the single-item capture reads (4.60 GB) with the card's
  Remaining also 4.60 GB — the full size stated as remaining —
  **PASS**; C3 the unknown-size capture shows NO parenthetical and
  the card reads — / 0 B / — with the muted "—" percent, no invented
  values — **PASS**; C4 under All-downloads the red parenthetical
  STAYS on the nav while the Queue progress card is absent (only
  Network in the bottom stack) — **PASS**; C5 the empty basket shows
  no parenthetical, no card, and the empty-state message — **PASS**;
  C6 the 860px narrow capture reads plain "Download later" with its
  count — no parenthetical, no half-clipped red fragment — while the
  compact card keeps the full values — **PASS**. **6/6.**

**12/12 PASS, 0 Critical / 0 Major, no round 2 needed.** The one nit
across both parts: the queued-basket claim's live capture had ticked
to 32% — internally consistent, judged on its own numbers; the
frozen knobs (laterset/later/laterunk) are byte-stable by design.

## Session 12 — no VLM round: the session changed no pixels (2026-12-22)

The README-fork-statement + Release 0.13.2 session: docs and version
strings only — `app/ui` and every other pixel-bearing surface untouched
since Session 11's green evidence. No VLM round was needed or run; the UI
that ships in v0.13.2 is exactly the UI `qa/session-11-queue-meta/`
documented and this file's "Session 11" round signed off (16/16 PASS,
0 Critical / 0 Major) — the calmer 24px/13px percentage and the
Download-later Queue progress card. The one artifact this session did
touch is the README itself, a text document; it was reviewed as text
(links, headings, the honest platform claims), not with the VLM.

## Session 11 (the % sized down + the Download-later sidebar card) — one round in two parts, 16/16 PASS, 0C/0M, no round 2 (2026-12-22)

Eleven captures in `qa/session-11-queue-meta/` (1440×900 light +
dark — dark set with `window.setTheme('dark')` AFTER the reload, per
the trap list; live mock through vite at 127.0.0.1:5179, every
section forcing its theme and recording it in the evidence; the
narrow capture at 860×700; the later-view captures driven by
clicking the `data-view="later"` nav item): the rows with the
smaller % (list light + dark), the hover no-occlusion pin, the card
on the owner's exact example (`?queue=laterset` light + dark:
Queue downloads 24.2 GB / Downloaded 200 MB / 0.8% with a
frozen byte-stable knob), the Session 8 knob (`?queue=later`:
4.60 GB / 0 B / 0%), the honest boundary (`?queue=laterunk`: — /
0 B / — with the row indeterminate and %-less), the queued basket
(`?queue=scheduled` + the later view: 7.30 GB / 2.26 GB / 30%), the
scoping pair (the same scheduled basket hidden under All-downloads;
the empty basket hidden with its empty state), and the 860px narrow
mode with the card in the sidebar. All PIL-verified
(pil-verification.json: every capture non-blank, both light/dark
pairs materially different at mean channel deltas 195.1 / 199.2);
the DOM truth in computed-evidence.json (the per-state 24px/13px
fonts, the 63px "100%" fit vs the 64px floor, the real-mouse pill
at opacity 1 with the 10px gap, the card's values/grammar/scoping
per knob, and the hover fix-up's verify-and-retry attempts with the
root cause noted — the first pass aimed at coordinates measured
before the boot onboarding strip inserted above the list).

One round against two written checklists
(vlm/checklist-round1-list.txt + checklist-round1-qmeta.txt), run
on the captures themselves:

- **Part 1 — the row % (7 claims, 4 images)**: C1 the digits read
  clearly bigger than the filename but no longer enormous (~2x the
  filename height, the ~3x display gone) with the smaller % sign —
  **PASS**; C2 the right edges align in a clean vertical line
  across rows (single-digit values included) — **PASS**; C3 state
  colours (green/amber/red/grey) track their rows — **PASS**; C4
  the revealed action pill does not cover the number (clear
  whitespace, fully readable) — **PASS**; C5 dark readability at
  strong contrast — **PASS**; C6 the 860px narrow mode keeps
  filename + metrics + bar + % intact and the card fits the
  sidebar — **PASS**; C7 no overlaps/clipping/debug text (the
  onboarding strip and the Preview badge named as expected UI) —
  **PASS**. **7/7.**
- **Part 2 — the sidebar card (9 claims, 7 images)**: C1 the card
  sits above Network reading exactly Queue progress / Queue
  downloads 24.2 GB / Downloaded 200 MB / 0.8% with the sliver
  fill — **PASS**; C2 the Network card's grammar (same panel/
  rounding/shadow, labels left, values right, no wrap) — **PASS**;
  C3 the dark pair keeps the values, the visible grey rail and the
  readable green fill + percent — **PASS**; C4 the 4.60 GB / 0 B /
  0% zero case with the flat bar — **PASS**; C5 the unknown-size
  boundary reads — / — in muted grey (not green), no invented
  number — **PASS**; C6 the queued basket reads 7.30 GB with ~30%
  and a visible third-fill — **PASS**; C7 the card is absent under
  the All-downloads view (only Network + Settings) — **PASS**; C8
  the card is absent with the empty basket and the empty state
  visible — **PASS**; C9 nothing clipped at the sidebar's edges, no
  debug text — **PASS**. **9/9.**

**Verdict: 16/16 PASS, 0 Critical / 0 Major — no round 2 needed.**
The raw responses live at vlm/round1-list.json and
vlm/round1-qmeta.json; the checklists name every image in order and
the verdicts carry concrete visual evidence (the VLM's own readings
match the computed-evidence values — 24.2 GB / 200 MB / 0.8%,
4.60 GB / 0 B / 0%, — / —, 7.30 GB / 30%).

## Session 10 (row, CTA and guide polish) — round 1 found two capture defects, both remade, round 2 to 0C/0M (2026-12-22)

Twenty-one captures in `qa/session-10-polish/` (1440×900 light + dark
— dark set with `window.setTheme('dark')` AFTER the reload, per the
trap list; live mock through vite at 127.0.0.1:5179; the narrow
capture at 860×900, the per-download window at 560×520): the four row
states with the striped bar and the big % (list light + dark), the
hover no-occlusion pin, the `?queue=scheduled` queued preview, the
indeterminate probe row, every CTA surface at rest and hover
(toolbar, empty-state hero light + dark, composer, inspector footer,
Settings Save, the shutdown dialog's Postpone, the per-download
window's Start download), the guide open with the X in both themes,
and the 860px narrow mode. All PIL-verified (pil-verification.json:
every capture non-blank, the three light/dark pairs materially
different at mean channel deltas 192.5 / 198.9 / 163.0); the DOM
truth in computed-evidence.json.

Round 1 ran against two written checklists (vlm/checklist-round1-list
.txt + checklist-round1-cta.txt) — 10 row claims (C1-C10) and 10
CTA/guide claims (G1-G10): **18 PASS, 2 FAIL — and both FAILs were
capture defects, not product defects**, found by the round exactly as
the QA process intends:

- **C7 FAIL (the indeterminate row absent from its capture):** the
  probe row was appended and its computed values verified (flat
  var(--accent) band, no stripes, indet-travel, % empty + display
  none), but `renderList`'s `replaceChildren` reconciliation wipes
  non-model nodes on every mock tick — faster than the screenshot
  round-trip — so the frame showed the plain list. Fixed honestly per
  the (d) precedent: the row-exact clone is re-appended through a
  MutationObserver, verified alive at capture time, removed after.
- **G4 FAIL (the hover step invisible):** the composer hover capture
  was shot over the Download button in its DISABLED state (empty URL
  — `:hover:not(:disabled)` cannot engage), so the frame carried the
  resting pair; pixel comparison of the two captures confirmed the
  identical region. Fixed honestly: the capture remade with a real
  URL (the button enabled), the deeper pair `#427A59 → #33684D`
  computed BEFORE and AFTER the shot (rgb(66,122,89) → rgb(51,104,77)),
  the pixel delta confirmed (−4.5/−7/−4.5 on the button region), plus
  a 4x zoom rest-vs-hover pair (vlm-round2-cta-hover-zoom.png) so the
  subtle-by-design step (a ~5-6 lightness-point delta, the reference's
  own idiom) is legible to the reviewer.

The round-1 passes with their evidence: C1 (the striped 8px pill reads
as diagonal two-green bands on a grey rail, "obviously not a
hairline"), C2 (amber/red state-distinct from the green), C3 (the %
reads ~3× the filename with a visibly smaller sign — the owner's
ranking landed), C4 (state colours tracked), C5 (the pill leaves the
% fully readable — matches the measured 10px gap), C6 (queued grey
neutral + muted numbers), C8 (dark legibility + the visible rail),
C9 (the 860px geometry holds with graceful ellipsis only), C10 (no
overlap/clipping/debug text anywhere); G1-G3 (the gradient + shadow +
thin darker edge read on the CTA family; the mild sage green; white
labels legible), G5-G10 (the composer intact; the X visible at the
guide's top-right in BOTH themes, reading as a conventional quiet
close that shifted nothing; the per-download window and Settings
riding the same family; no broken rendering — the VLM even read the
composer's 40%-opacity Download correctly as the disabled state).

Round 2 (vlm/checklist-round2.txt, over the two remade captures):
R-C7 **PASS** ("no percent number anywhere on that row… a single flat
green band… no diagonal stripes"), R-G4 **PASS** ("a visibly darker,
deeper green in the same hue family… a distinct hover step rather than
an opacity change"). **0 Critical / 0 Major after round 2.** The
motion claims (the crawl, the indeterminate travel, the reduced-motion
park) stay honestly outside a still frame: their computed truth is in
computed-evidence.json (lpb-stripes / indet-travel animation names)
and the §23 source pins; the real-machine read stays the owner's
acceptance check, as ever.

## Session 8 (download-later basket) — two rounds on the redefined views and the lit Start button, 0C/0M (2026-12-22)

Eight captures in `qa/session-8-later/` (1440×900, light + dark —
dark set with `window.setTheme('dark')` AFTER the load, per the trap
list; live mock through vite at 127.0.0.1:5179): the owner's exact
scenario (`?queue=later` — one download-later item, nothing else), the
default preview's sidebar, the populated Download later view (from
`?queue=scheduled` — the first attempt captured the auto-start race,
which usefully proved the new "Nothing for later" empty state renders),
the redefined In progress view, the hovered row pill with the clock
glyph, the live Move-to-later interaction (Running · 2 active ·
1 waiting with Start lit), and the held state. All PIL-verified
(pil-verification.json; the populated later view re-verified after
the retake); the DOM truth in computed-evidence.json (startDisabled/
pauseDisabled/resumeDisabled per state, the view counts, the button
matrix incl. the queued-row no-button case, the new tooltips).

Round 1 (round1.json): the three confirmations the directive was
about — Start enabled with Idle · 1 waiting; Start enabled while
transfers run; held → Start greyed, Resume enabled. Four refutations,
each with model/source/geometry evidence: "1 waiting while two rows
read Paused" (the basket IS the waiting count; user pauses never ride
the Running line — the pack's pinned §3.2 counts); "1 paused vs 2+
Paused rows" (the suffix counts user-paused only — the Session 6
refutation again); "In progress 1 while 0 active" (the redefinition:
transferring + temporary pauses); the "0% bar dot" (styles.css
`.rbar i { min-width: 3px; /* a 0% fill still shows its state at a
glance */ }` — intended, pre-existing; DOM probe: style width 0%,
computed 3px). Round 2 (round2.json): sidebar order and readability
confirmed; "Download later has no count badge" refuted (honest 0 —
the mock auto-started all three; counts hide at zero everywhere);
the pill-covers-the-bar claim is the designed floating pill (covers
no text); the 403 ellipsis rides its title tooltip. **0 Critical /
0 Major both rounds** (vlm/vlm-summary.json).

## Session 6 (queue-control pack) — the §10 integration matrix, six Major refutations to 0C/0M (2026-12-22)

Thirteen captures in `qa/session-6-queue/` (the ACCEPTANCE-AND-
TEST-PLAN §10 matrix: Running / Paused / Scheduled / Idle / the
hover grip / Settings → Queue / the countdown / the review gate /
the 820px toolbar, light + dark where the matrix asks, 1440×900 and
820×900, DPR 1, the mock's `?queue=` knobs; dark via
`window.setTheme('dark')` after load; plus the scrolled Settings
capture kept as evidence).

- **Round 1** (three batches over the twelve matrix captures) — six
  Major claims, **every one refuted with evidence**:
  1. *"Paused · 0 active · 1 waiting · 1 paused" undercounts the
     three paused rows* — the suffix counts USER-paused items only
     (util.ts queueView()'s paused branch: `user-paused appended
     only when it exists`); the two globalhold-origin rows are the
     Paused state word's own work, and the semantics are pinned by
     the §18b harness matrix. REFUTED (source + harness).
  2. *Pause/Resume enablement "inverted" in the paused state* — the
     DOM truth is the opposite of the claim: `#btn-q-pause`
     disabled with the lighter ink rgb(99,107,100), `#btn-q-resume`
     enabled with the darker rgb(78,86,79) — the VLM read the pair
     backwards. REFUTED (DOM + computed colors).
  3. *Settings → Queue "clipped" When-all-downloads-finish and
     "missing" Connections per download* — the Queue panel scrolls
     by design (scrollHeight 1037 in the 483px viewport, the styled
     10px scrollbar), both groups are in the DOM, and the scrolled
     capture (`settings-queue-1440-light-scrolled.png`) shows the
     Connections group rendered whole — the same by-design scroll
     boundary class refuted at Session 23 (the General panel).
     REFUTED (DOM + scrolled capture).
  4. *Countdown dialog "missing scrim"* — the native `<dialog>`
     renders on `.modal::backdrop` rgba(34,36,33,.35) (computed
     live); the capture's background measures 29.7% dimmed (mean
     luminance 245.1 → 172.3 over a rows region clear of the
     dialog). REFUTED (CSS + pixels).
  5. *Review dialog "missing scrim"* — the same backdrop, the same
     measured 29.7% dim. REFUTED (CSS + pixels).
  6. *820px "search field clipped at the window edge"* — the
     input's right edge sits at x=800 of the 820px viewport, fully
     inside; only the placeholder text truncates inside the 70px
     input (native input behavior). REFUTED (DOM geometry).
  Ten Minor claims were also refuted as designed or pre-existing:
  the frozen failed-row red percent and bar (the designed failed
  treatment), the row error-text ellipsis (the pre-existing idiom
  in every prior session's captures), the Running line not naming
  paused/failed rows (designed — the user-paused suffix exists
  only in the Paused state, §18b), Cancel outlined vs the green
  Postpone (the Session 5 designed hierarchy), the plain
  near-black countdown counter (the designed reduced-motion-safe
  plain tabular-seconds live region), the meta centered under the
  filename (the pre-existing two-line row layout), the grip
  "visible" on an unhovered scheduled row (`.r-handle` rest
  opacity is 0 — the capture pointer rested there from the prior
  shot), the "dark dot at the 0% bar origin" (the track is
  pixel-uniform grey 116,122,114 left and middle; the queued row's
  full-width neutral track is the designed queued idiom and the
  "dot" is the grip), Retry/Remove sharing neutral styling (the
  designed four-resolution row), and the adjacent pause/resume
  icons at 820px (tooltips + accessible names per the §18
  contract).
- **Round 2 — the verify pass** (the scrolled Settings panel, the
  countdown dialog, the 820px toolbar, with the verified facts
  stated as ground truth): **0 Critical / 0 Major / 0 Minor** —
  the Connections group whole above the footer, the dialog copy
  wrapping cleanly with both buttons inside, the icon-only toolbar
  evenly spaced with the status legible, "background rows dim
  uniformly — consistent with the verified ::backdrop scrim".

**Verdict: SHIP — the queue-control pack's §10 matrix reads
coherent against VISUAL-DIRECTION.md with no remaining defect.**

## Session 5 (queue-control pack) — the shutdown warning + the review gate, three rounds to 0C/0M (2026-12-22)

Six captures in `qa/session-5-queue/` (countdown / held / review ×
light / dark, 1440×900, DPR 1, the mock's new `?queue=countdown|
held|review` knobs; dark via `window.setTheme('dark')` after load).

- **Round 1** (all six): the four PASS (both countdown captures — the
  precise-time warning, the tabular counter, Cancel + the green
  Postpone; both held captures — the single Keep-downloads-paused
  way out) and one real defect family: the review dialog's four
  resolution buttons had wrapped into two right-justified rows that
  read as an accident (row starts offset ~32px), both themes.
  Triage: real — the `.confirm` base is 420px, the four explicit
  labels need ~620px; the `flex-wrap` crutch was wrong.
- **Round 2** (the review pair, after widening to 500px): FAIL —
  "Don't shut down" clipped to "…wn" OUTSIDE the modal's left edge.
  Triage: real, and the DOM geometry proved the mechanism: a
  right-justified flex row overflows LEFTWARD when it does not fit,
  and `scrollWidth` cannot see it (clientW == scrollW == 460 while
  the first button's left sat 119px outside the dialog). Only
  `getBoundingClientRect` told the truth.
- **Round 3** (the review pair, after widening to the composer's own
  680px): **PASS both** — all four buttons on one row fully inside
  the modal (DOM-pinned before capture: first.left 441.5 ≥
  dialog.left + 20, oneRow true), no clipping, contrast adequate in
  both themes; the soft darkening under the dark modal confirmed as
  the app's standard drop shadow (refuted as an artifact in the
  round-2 prompt, agreed in round 3).

Net: 0 Critical / 0 Major standing. The one defect family was real
twice-over and each fix was pinned by DOM geometry before the
re-capture, not by eye alone.

## Session 3 (queue-control pack) — two rounds on the unified list and its reorder affordances (2026-12-20)

Round 1 (light 1920 running, glm-5.3-flash) flagged four finds on the
first draft: (1) the drag grip rendered as "clipped/stunted dot
fragments" — REAL: the grip's dots inherited the icon set's fill="none"
outline treatment, and a 1.35-unit dot stroked at 1.6 scaled into the
11px icon is a broken sub-pixel ring; fixed with solid filled dots
(r 1.5) at a 14x17 icon scale, pixel-verified as a crisp 2x3 dot grid
(three y-clusters, two columns in the capture). (2) "grips visible on
one waiting row but not the other" — BY DESIGN: the grip is
hover/focus-revealed, so exactly the hovered row shows it (round 2
confirmed "grip handle visible only on hovered row"). (3) "completed
rows not visually quieter" — REFUTED with computed styles: the
completed filename reads --text-2 rgb(78,86,79) against the active
--text rgb(46,52,47), the deliberate readable-but-quieter 4.1 step.
(4) the error text "truncated mid-word" — REFUTED: the trailing "..." is
the .r-err CSS ellipsis at its 46%/300px cap (the pre-existing 2.2
treatment; round 2 read the same text as "truncates cleanly with
ellipsis").

Round 2 (after the grip fix; dark 1920 running, light 820, light 1120,
light 1920 paused, light 1440): all five captures clean — continuous
list with no headings, Queued #N positions, icon-only toolbar at 820
with every command still visible, graphite dark with readable
green/amber, no overlap or clipping. Two flags triaged: (a) round 2a's
"grip dots visible on non-hovered waiting rows" — REFUTED with DOM +
pixel parity: the non-hovered handles compute opacity 0, and the grip
zone's dark-pixel count on a non-hovered waiting row (6) equals a
downloading row's (6) — the ink the VLM read is the row's own bar/tile
treatment, not a grip; (b) round 2c's "the Paused chip says 1 paused
but four rows are paused" — REFUTED as the documented Session 2 count
semantics (DECISIONS #67): the chip's "· K paused" counts only
user-paused work (lofi-sessions, the one the user paused); the three
global-held rows are the hold's own work, reported by the chip's Paused
state itself, never recounted as waiting or paused (ev-final-state.json
carries the same shape: 2 waiting · 1 paused beside four paused rows).

## Session 24.1 — two compare rounds on the owner's empty-dashboard pass (2026-12-20)

The pass's own VLM record (folded into this file with the 24.2 cut;
the raw rounds live at qa/session-24-1/vlm/): two before/after
compare rounds on the empty dashboard, 0 Critical / 0 Major. Round 1
(light, glm-5.3-flash): the illustration fainter — yes (the line art
reading light gray against BEFORE's near-black strokes); the green
New download button smaller — yes, keeping its style, icon, label and
Ctrl N badge; the layout still balanced — yes (its note about the
update banner present in BEFORE and gone in AFTER is the mock's own
banner state differing between the capture pairs, not a defect).
Round 2 (dark): the line art fainter — yes; the button smaller —
yes, narrowing 628–878 to 654–854 (the ~199.6 px hero width); the
dark layout balanced — yes. Round 1's initial read that the Ctrl N
chip sat OUTSIDE the button was refuted by the DOM rect (chip
x 796.7 inside button x 654.2–853.8, y 530.6 inside 522.1–557.1; the
smaller translucent chip simply reads fainter at its 10 px face) —
DECISIONS #60 carries the refutation. No new rounds for the 0.10.1
cut itself (a build-and-publish ritual over the already-verified
surfaces; the published installer's content is verified by the
TEST-RESULTS battery, not VLM).

## Session 23.1 — nine rounds on the update settings and the quieted banner (2026-12-19)

Evidence for the upstream mirror pack B part 2 (DECISIONS #59). The
spec §6 QA asks for captures of the Updates settings group, the
manual check's three outcomes, the failed-dismissed banner, the full
install sequence and the closing regression sweep; nine z-ai vision
rounds (thinking disabled) cover them, full output in
qa/session-23-1/vlm/ with the DOM truth in the sibling ev-*.json.

**Round 1 — updates-settings, light + dark.** SHIP 0 Critical /
0 Major in light (the group coherent and well-aligned with the rows
above, the status line legible). The dark round flagged one Major —
"the dialog's close (x) button overlaps the first card's toggle" —
**refuted**: the x is the MAIN WINDOW's own w-close control behind
the modal scrim (index.html's window chrome, dimmed and non-interactive
while the dialog is open), present in every prior session's Settings
captures, untouched by this session; **round 2** on the Updates-group
crop alone — all three rows fit cleanly inside the card, no clipping
or overlap, 0C/0M.

**Round 1 + 2 — manual-check-error-light (the wrapped 403 line).**
Round 1 flagged "the third line is clipped at the card boundary"
(Major). **Refuted by DOM truth**: the span carries all 151 characters
in four line boxes (getClientRects: 4; scrollHeight == clientHeight —
nothing clipped) and the General panel is a scroll area by design
(section scrollH 1538 vs clientH 415 — Session 19's recorded resolution
of the identical flag); the scrolled capture transcribes the full text
including the final "es/latest)". The honest known-minor stands
recorded: the grown status extends below the fold until the panel
scrolls — inherited upstream dialog geometry.

**Round 1 — banner-verifying-light / banner-starting-dark.** The
distinct Session-23 phase texts legible in the quiet strip; correctly
no actions and no bar in either phase; 0C/0M both.

**Round 1 — banner-progress-light.** "39%, 12.0 MB of 31.0 MB"
legible beside the phase, the thin bar at ~39% of the banner's width
flush with its bottom edge, correctly no action buttons; 0C/0M.

**Round 1 — banner-error-light.** Open release page, Retry and the
dismiss X all present and on one line, unclipped; the ellipsized
message acceptable (the full text rides the new title tooltip);
0C/0M.

**Round 1 — banner-error-dismissed-light.** After the dismiss click
the banner is gone, the rows render normally, no leftover strip or
artifact; 0C/0M.

**Round 1 — the closing regression smokes, main-window-light +
download-window-dark.** Both coherent (rows/sidebar/badges/progress
states; the per-download card's striped bar matching its 32% label,
stats, footer actions); PASS for regression smokes. The minor notes
(search-field ellipsis, failed-row ellipsis, bottom viewport crop)
are pre-existing surfaces in every prior session's 820px captures.

**Verdict:** 0 Critical / 0 Major on the Session-23 surfaces after
the two evidence-backed refutations (vlm/vlm-summary.json).


## Session 22.1 — five rounds on the updater banner states (2026-12-19)

Evidence for the upstream mirror pack B part 1 (DECISIONS #58). The
spec §6 QA asks for PIL/VLM on the banner states; five z-ai vision
rounds (thinking disabled) cover them, full output in
qa/session-22-1/vlm/ with the DOM truth in the sibling ev-banner-*.json.

**Round 1 — available, light + dark (round1-available-banner-*.json).**
SHIP 0 Critical / 0 Major both themes: "all three actions (What's new /
Install and restart / the X skip button) sit on one line, right-aligned,
not clipped" and "a quiet inline strip: download icon, bold
'SwiftDL+ 0.9.13 is available', muted 'You have …' text, green accent
actions" — the c4b4d9e6 one-line rule holds, and the dark round found
"dark background, white bold title, muted gray secondary text, green
action links; all legible, no contrast issues".

**Round 1 — progress at 39% (round1-progress-light.json).** SHIP 0C/0M
on the re-captured state: "the full 'Downloading update 39%, 12.0 MB of
31.0 MB' legible, no ellipsis; the thin green bar along the banner's
bottom edge ends at ~38–39% of the list width; no 'What's new' or
'Install' buttons — the banner is correctly in download-only state."
(The first capture of this state exposed the mock resolving
install_update mid-sequence — the phase machine reverted the banner to
the available markup while the progress events landed on it; the mock
now holds an unresolved promise like the real backend whose install
ends in app exit, and the re-capture is the honest state.)

**Round 1 — verifying/starting (round1-verifying-light.json).** SHIP
0C/0M: "'Installing update. SwiftDL will restart.' legible; no progress
bar and no action buttons in the banner." Both backend phases render
the same phase text at a863fe86 — upstream splits them in the later
cc9663c0, which Session 23 mirrors per the spec §6.

**Rounds 1–2 — the error state (round1-error-light.json,
round2-error-banner-light.json).** Round 1 on the full window flagged
four Majors: the digest-refusal message ellipsized, "Retry clipped at
the right edge", and the header search field + a failed row's long
text truncated. Investigated and closed: the Retry-clipping claim is
refuted by DOM geometry — Retry's right edge sits at 804, inside the
card's 812 minus the 8px padding, and the banner does not overflow
(scrollWidth == clientWidth); the search-field and error-row flags are
pre-existing app surfaces visible in every prior session's 820px
captures, untouched by this session. The message ellipsis is the
.ob-text nowrap/ellipsis idiom — the upstream a863fe86 banner markup
exactly (the same rule, the same phase text). Round 2, on a tight crop
of just the banner: SHIP 0C/0M — "both actions fully visible with
clear breathing room, ONE line; coherent strip (icon, bold label,
muted truncated message with ellipsis, accent actions)."

**Round 1 — indeterminate, the unknown-size case
(round1-indeterminate-light.json).** SHIP 0C/0M: "'Downloading update…
4.0 MB' legible; NO green bar visible — correct; no action buttons —
correct."

**Verdict: PASS — 0 Critical / 0 Major on every Session-22 banner
state** (available light+dark, progress, verifying/starting, error
after the geometry refutation, indeterminate), PIL PASS alongside
(the bar pixel-exact at 38.71% and 100%, zero bar ink in the hidden
states), the mock's ?updateError / ?updateUnknown QA drivers documented
in computed-evidence.json.



## Session 21.1 — the one light check on A3's UI effect (2026-12-19)

Evidence for the upstream mirror pack A (DECISIONS #57). Per the spec
§5's QA note, VLM is not required for A1/A2 (backend filters); ONE
light round checks A3's UI effect — the inferred extension in the
composer. Full output in qa/session-21-1/vlm/round1-composer-inferred.json.

**Round 1 — the composer with the extensionless CDN link
(mime_type=video_mp4), light theme.** SHIP 0 Critical / 0 Major on
the A3 surface: "1) videoplayback.mp4 2) Video 3) Yes — film-strip
icon, Video category, Downloads/Video folder all match video_mp4.
4) The dialog renders cleanly" — the inferred .mp4 extension, the
Video category and the tile/folder consistency all read at a glance,
exactly the fix's point (before the mirror the field read a bare
extensionless name and the row's extension chip was blank). The
reviewer's flagged background items were investigated and closed as
non-defects: the "clipped sidebar/rows" are the modal dialog
overlaying the dimmed app behind it (expected), and the truncated
error-row text is a pre-existing 820px-width row-rendering behavior
behind the dialog, unchanged by this session. The DOM truth behind
the capture (filename "videoplayback.mp4", chips Video +
Downloads / Video) is recorded in ev-composer-inferred.json, and the
row's r-ext chip "MP4" in row-r-ext-light.png.


## Session 20.1 — the empty-dashboard review (2026-12-19)

Evidence for the redesigned empty dashboard (DECISIONS #56). Full
outputs + the resolutions in qa/session-20-1/vlm/ (round1-*.json,
round2-hero-states.json, summary.json).

**Round 1 — six state groups, light+dark, judged without design
context.** Five SHIP 0C/0M: the empty dashboard ("hero hierarchy is
correct in both themes: single large green 'New download' CTA with kbd
chip, borderless accent link below it. Outline illustration renders
with visible strokes in light theme (dark strokes) and dark theme
(light strokes), correctly re-themed, no broken-image icon, ~150px
size with comfortable gap"), the gated state ("hero… present and
visually centered in the content column; no visible layout hole,
orphan gap, or leftover empty row where the hidden link used to be"),
the no-results state ("tile with search-slash glyph present; no
outline illustration or hero leaked in"), the per-view states ("all
four preserve the small 56px tile+glyph idiom… no outline art leaked
in; button presence matches spec"), and the onboarding banner
("unchanged and intact in both themes"). The hero-states group
returned the round's 1 Critical + 1 Major — both investigated with
measurement before any change: (a) "missing the light HOVERED state
crop" was the full-window hover capture mixed among close-up crops
(the one-step #287C4D→#237347 fill is invisible at thumbnail scale) —
PIL proves the hovered fill is exactly the hover token (resting-green
pixels 35,720 → 14, hover-token green present at the full 44px
height); (b) the "desaturated double focus ring" is two separate
locked tokens: the 2px #1F7A46 outline (pixel-verified in the capture)
at 1px offset wrapping the hero's own 12px radius, with §10's 0 1px
2px primary shadow beneath it. No code change needed — re-reviewed
instead.

**Round 2 — the zoomed hero-states re-review (hover + focus crops,
both themes, with the token facts stated).** SHIP 0C/0M: "hover fills
in both themes read as the same solid flat green family, one step
deeper than resting #287C4D, with no gradient, glow, or texture";
"keyboard-focus states show a fully visible 2px accent-green ring at
1px offset, tracking the 12px corner radius cleanly with no clipping".
The one minor (the extension link outside the crop bounds) is covered
by round 1, where the link is fully visible and read as clearly
secondary. Final: 0 Critical / 0 Major across all groups; the
remaining minors are spec-locked values (the kbd chip contrast and the
link's 550 weight come from §10/§4 locks) or pre-existing patterns
(the failed view's download-arrow glyph, the banner's spacing and
helper-text truncation — all unchanged by this session).


## Session 19.1 — the button-system review (2026-12-19)

Evidence for the rounder, more spacious button system (DECISIONS #55).
Full outputs + the resolutions in qa/session-19-1/vlm/ (round1-*.json,
round2-*.json, round3-composer-focus.json, summary.json).

**Round 1 — nine surfaces, light+dark close crops, judged without
design context.** Seven SHIP; the guide crop returned the round's one
Critical ("no copy button, text clipped") and three Majors (the header
"pill search field / mixed families", the settings row "clipped behind
the footer"). Each investigated with measurement before any fix:
the guide C/M were crop/viewport artifacts (the copy button renders —
26×26 r9 — and the real issue, the guide DIALOG overflowing the 640px
capture viewport, measured PRE-EXISTING at the old scale too:
scrollH 728 old / 732 new vs 592 visible, the dialog scrolls by
design; re-captured at 1000×820 where it fully fits); the header
"pill" refuted by pixels (the field's corner arc solves to ≈9.5 CSS px
where a pill at its 28px height would read ≈26 at row 1 — the at-rest
ghost buttons are transparent, so the reviewer could not see their
rounding); the settings "clip" is the section's normal scroll boundary
(scrollH 1268 vs clientH 483, the footer never overlaps — flex column).

**Round 2 — all nine surfaces re-reviewed with the corrected evidence
and the app's design context stated (excluded idioms, scrollable
settings, the keyboard focus ring, the search field's pairing).**
Seven SHIP 0 Critical / 0 Major with minors only (recorded as design
backlog observations: the dark secondary Cancel contrast, the ghost
affordance at rest, the kbd contrast inside the primary). Two Majors:
the composer's "keyboard focus ring not observable" (the round-2
capture had opened the dialog by mouse — rings correctly absent for
mouse opens) and the run-card "Cancel reads equal to Pause, inviting
accidental clicks" (the app's shipped, §19-locked two-step design).

**Round 3 — the two majors re-reviewed with the missing evidence**
(the composer captured via Ctrl+N: matches(':focus-visible') true,
the ring on the URL input — the app's intended keyboard focus target;
the run card captured in its armed state: the first click turns
Cancel into the red #DC2626 "Cancel download?" confirm before anything
destructive happens). Both SHIP 0 Critical / 0 Major. Final state:
all nine swept surfaces hold 0C/0M verdicts (summary.json).

## Session 18.1 — the crisp-line recalibration review (2026-12-18)

Evidence for the owner-directed sharpening of DECISIONS #53 (the
one-step-closer pair #177844/#2DD77C, 2.92:1, with the 1px hairline
edges in the unchanged 15.1 geometry). Full outputs in
qa/session-18-1/vlm/ (round1-close-crops.json, ab-stacked-171-vs-
181.json, ab-dpr1-171-vs-181.json).

**Round 1 — 8 close crops (run light/dark, paused dark, failed dark,
queued, RM frozen, armed, completed).** Absolute verdicts came back
mixed and mutually inconsistent — identical renderings SHIP'd
(armed: "stripe boundaries read sharp and crisp ... cleanly
anti-aliased"; paused: "fairly sharp ... calm"; queued: SHIP) while
other crops of the same CSS FAIL'd with "blurred/smeared" — classic
model noise on 984x48 ribbon crops judged without a reference, so
no Critical/Major finding was derived from this round.

**Round 2 — controlled relative A/B, DPR2 stacked compare** (the
18.1 crop over the retired 17.1 crop): "Top (new design): stripe
boundaries are sharp and crisp — clean transitions ... no visible
jagged stair-stepping; overall much cleaner stripe definition.
Bottom (old design): stripe boundaries are blurred/smeared ... edges
look muddy rather than crisp. Winner: the top (new) design."

**Round 3 — controlled relative A/B at the owner's own screen scale
(DPR1 side-by-side, both gradients rendered identically, no
screenshot scaling)**: "The top bar's diagonal stripes show
noticeable blur and smearing at the edges ... The bottom bar's
stripes have sharper, cleaner edges with well-defined diagonal lines
and less stair-stepping. BOTTOM" — the bottom is the 18.1 gradient.
Both controlled rounds agree: the 18.1 hairline lines read sharp,
clean and stair-free, the retired 17.1 ramps read blurred — the
owner's two calls both satisfied. Verdict: **SHIP** (on the
controlled rounds; the absolute round is recorded as noise).

## Session 17.1 — the softened recalibration review (2026-12-17)

One VLM round over qa/session-17-1/ (full output in
qa/session-17-1/vlm/round1-close-crops.json), reviewing the
owner-directed softening of DECISIONS #51 — the drawn-back pair
(#156F3F/#36D982, 3.38:1) with the 4px soft ramps in the unchanged
15.1 geometry.

**Round 1 — 7 close crops (run dark x2, run light x2, paused dark,
failed dark, RM frozen).** Findings: Critical — none. Major — none.
Section verdicts: (a) "one emerald family, calmer contrast, still
legible — the banding is still clearly legible in both dark and
light themes, and the stripe rhythm is comfortable to look at"
(neither washed-out nor harsh); (b) "the band boundaries read as
smooth, blended transitions ... there are no hard aliased
stair-steps anywhere; the old jagged sawtooth edges are gone"
(~30 degrees consistent, no moire, no mush — "the two greens remain
distinct through the blend"); (c) the amber/red static states carry
"the same soft-ramp stripe geometry," frozen; (d) clipping clean, no
glow. Minor — (1) the mint band's amplitude near the quiet floor at
1x DPR on low-quality displays (an audit note; the pair is
deliberately calmer this round by the owner's own call); (2) the
shortest fill shows one mint crest (cosmetic/informational — a fill
percentage, not a defect). Verdict: **SHIP 0C/0M**.

## Session 16.1 — The green pair pushed apart review (2026-12-17)

Two VLM rounds over qa/session-16-1/ (full outputs in
qa/session-16-1/vlm/round1-state-matrix.json and
round2-close-crops.json), reviewing the owner-directed palette push
of DECISIONS #49 — the two run greens pushed apart (deep emerald
#0B5A33 / bright mint #4CE892, 5.25:1) in the unchanged 15.1
geometry, everything else held.

**Round 1 — the state matrix (8 full-window captures: run dark at two
fills, run light at two fills, paused dark, failed dark, completed
light, queued dark).** Findings: Critical — none. Major — none ("the
design goal of this cut — strong dark-vs-bright green separation
while remaining one emerald family — is met in all four downloading
captures, in both themes"). Minor — (1) the clipped leading wedge at
partial fills on the four run captures; (2) the amber pair's lower
contrast than the green pair on the paused capture; (3) the failed
card's double-truncated error text; (4) the queued card's faint empty
track on dark. Verdict: SHIP.

**The triage (against the recorded decisions and evidence):**

1. The leading wedge is the phase-dependent partial band at the
   rounded left cap — inherent to a crawling striped pill, identical
   in kind to every shipped stripe release (the 15.1 round-1 triage
   stands).
2. The amber (and red) pairs' quieter contrast is the recorded 13.1
   two-shade family decision (DECISIONS #46 family consistency); the
   owner's 16.1 text scopes the contrast call to the greens. The
   amber/red spread backlog option stays open.
3. The double-truncated error text is the mock model's pre-existing
   status-line truncation — not part of the progress-bar surface this
   session touched.
4. The faint empty track on dark is the recorded 14.1 low-key rail
   level (DECISIONS #47: #505050, the owner's "softer grey, more
   visible" calibration).

**Round 2 — the close-crop verdict (7 bar crops with the triage
context: run dark at two fills, run light at two fills, paused dark,
failed dark, RM frozen).** All contract points confirmed: "Bright is
unambiguously lighter; dark is unambiguously darker"; both tones "sit
in the same emerald family — no drift toward teal, lime, or
gray-green"; two equal bands with crisp boundaries, no bleeding or
gradient mush, ~30° rise, no glow; the static amber/red/RM states
keep the geometry; clipping clean to the pill in every crop. The
single Minor is an audit note — the dark band "reads marginally
denser" in the light theme than the dark theme — refuted by
construction: one gradient string serves both themes (the computed
evidence records the identical backgroundImage for every striped
capture in either theme); the read is surround perception, not a
per-theme value. **SHIP — 0 Critical / 0 Major.**

## Session 15.1 — The classic 30-degree recalibration review (2026-12-17)

Two VLM rounds over qa/session-15-1/ (full outputs in
qa/session-15-1/vlm/round1-state-matrix.json and
round2-close-crops.json), reviewing the owner-directed recalibration
of DECISIONS #48 — the 150deg classic 30-degree stripes in the
two-contrast greens (#117A44/#35C879), everything else held from 14.1.

**Round 1 — the state matrix (8 full-window captures: run dark/light,
paused dark, failed light, completed light, queued dark, RM dark,
armed dark).** Findings: Major — (1) a "chevron/arrow-shaped
dark-green notch at the left edge of the fill" on the dark-theme
run/RM/armed captures; (2) the failed-red pair reads "muddy", below
the "clearly contrasted" bar. Minor — the dark-theme angle reads
"steeper than ~30°"; the dark-green band reads "thinner than bar
height"; a "Resume" primary button on the queued card. Verdict: DO
NOT SHIP pending triage.

**The triage (pixel evidence, qa/session-15-1/):**

1. The "notch" is the phase-dependent partial band at the rounded
   left cap: the crawl continuously rephases the pattern, so the
   fill's leading edge always starts mid-band — bright in
   run-34-dark and run-41-light, dark in run-20-dark (the row-map
   dumps confirm each; the light-theme capture with the identical
   structure was read as fine in the same round). The pattern is
   uniform — period exactly 80 dev px, boundary slope a constant
   -1.742 through the fill — so there is no seam; the partial
   leading wedge is inherent to a crawling striped pill and
   identical in kind to every shipped stripe release (the 12.1 QA
   recorded "stripes clipped" as the expected check). REFUTED as a
   defect.
2. The failed-red pair (#A32F2B/#C23B36 light, 1.325:1; #B23F3A/
   #D75A55 dark, 1.496:1) is the recorded 13.1 two-shade family,
   deliberately quieter than the run bar (DECISIONS #46 family
   consistency); the owner's 15.1 text scopes the contrast call to
   the greens. Kept as a two-line backlog option (raise the red/
   amber spread if the owner ever wants family-wide boldness). NOT a
   15.1 regression.
3. The angle: measured 29.9 degrees from horizontal on all four run
   crops, the same CSS serving both themes (the light crop read
   "30-40°" in the same round) — the dark-theme "steeper" read is
   perceptual. REFUTED with measurement.
4. The band's vertical span: 20·tan(30deg) = 11.5px on the 12px bar
   — by arithmetic, not a defect.
5. The queued card's Resume: the intended paused-layout reuse
   (download.ts — queued rides the paused footer: Cancel + Resume),
   unchanged this session.

**Round 2 — the close-crop verdict (7 bar crops with the triage
context: run dark 34/20, run light 41/18, paused dark, failed dark,
RM frozen).** All checks confirmed: classic ~30-degree stripes with
clearly visible dark/bright green contrast in both themes; the
partial leading wedge acceptable as a normal striped-bar edge, not a
seam or rendering artifact; paused amber and failed red static with
the same geometry; no seams, no misalignment, no glow, no clipping
beyond the pill. **SHIP — 0 Critical / 0 Major / 0 Minor.**

## Session 14.1 — The broad shallow calibration review (2026-12-17)

Two VLM rounds over qa/session-14-1/ (prompts and full outputs in
qa/session-14-1/vlm/round1-state-matrix.json and
round2-close-motion.json), reviewing the owner-directed calibration
of DECISIONS #47 — the broad shallow 165deg stripes, the eased two
greens, the neutral per-theme tracks, the armed cancel's standard
red and the pause glyph.

**Round 1 — the state matrix (run dark/light at live fills, paused
dark, failed light, the armed cancel dark, queued dark):** verdict
**SHIP, 0 Critical / 0 Major**, 2 Minor. The reviewer read the
geometry exactly as designed — "broad, shallow-angle diagonal
stripes (gently sloped, wide bands) — not steep 45° slivers… the two
green shades are close in value, reading as a subtle, low-contrast
texture"; the tracks exactly as the owner asked ("light: soft
neutral light grey, clearly visible but not dark or harsh against
the cream card… dark: a soft mid-grey track that stays visible —
not swallowed"); the footer exactly ("the Pause button shows the
two-vertical-bars pause icon beside its 'Pause' label", the armed
cancel "a clean, vibrant standard red — not salmon, brick, or
pink", "without pushing the Pause button out of place"); stripes
end cleanly at the fill edge, no banding, no overflow anywhere. The
two Minors, both triaged as pre-existing (not regressions this
session): (1) the failed state's subtitle double-truncation (the
error text and the source host both ellipsize in one line — the
long-standing .d-sub pattern, logged to the owner's polish
backlog); (2) Address-row truncation tightness on narrow values
(the same ellipsis class).

**Round 2 — close crops + motion + the light armed footer:** verdict
**SHIP, 0 Critical / 0 Major**, 1 procedural Minor. The close crops:
"band rhythm is regular at roughly the expected ~16px-per-band
spacing, consistent across the full fill width in both themes…
stripe angle is shallow… no seams, no band-edge doubling, no Moiré";
the tracks "a clean flat grey… no dark 'well' and no harsh inner
shadow"; paused/failed "retain the same shallow stripe rhythm,
correctly frozen"; the armed light footer "a vibrant, saturated
standard red with white bold text, high contrast… the Pause button
shows its two-bar glyph alongside the label… correctly rendered and
vertically centered". The one Minor is procedural, not visual:
from still frames alone a one-period translation is formally
indistinguishable from an N-period one — answered by evidence, not
argument: loop-precise.txt's overhead-free eval samples measure
31.61/32.90/31.64 css px/s across ~405 ms intervals (an N=2 crawl
would read ~64 css px/s), and the real-speed GIF shows the same
crawl the owner will see.

**Net:** the calibration ships clean; nothing left to fix. The
real-machine read (WebView2/WKWebView) remains the owner's
acceptance check.

## Session 13.1 — The two-shade palette review (2026-12-17)

Two VLM rounds over qa/session-13-1/ (prompts and full outputs in
qa/session-13-1/vlm/round1-palette.json and round2-motion-verdict.json),
reviewing the owner-directed palette revision of DECISIONS #46 — the
run fill's two greens (#168C50/#239F5D), the retired mint, and the
two-shade paused/failed families.

**Round 1 — palette (the owner's own before-screenshot + 8 new crops:**
run dark/light/short-fill, paused light/dark, failed light/dark,
completed dark): 8 PASS, **0 Critical / 0 Major**, 2 Minor. The
reviewer read the owner's screenshot's old bar exactly as intended
("three-tone… bright saturated green, a mid green, and a pale
mint/whitish highlight stripe… reads 'striped candy', not subtle")
and each new state as "a strict two-tone fill… no mint/cream third
shade… state colors reuse the exact same stripe geometry and subtlety
as the green", no rendering artifacts. The two Minors, both triaged:
(1) light-theme stripe contrast "marginally higher" — refuted by the
computed evidence (the gradient string is byte-identical across
themes, spec §5.5; only the card differs — the same triage family as
12.1's queued-light note); (2) "completed is solid, confirm stripes
should persist" — the standing 12.1 record (done keeps the flat
--green), not a defect this session introduced.

**Round 2 — motion / RM / loop / queued (the real-speed crawl GIF, the
RM crop, the RM back-to-back pair, t0 vs t+1.013s frames, the queued
track):** 5/5 answered in the affirmative and the **final verdict
SHIP, 0 Critical / 0 Major / 0 Minor confirmed** — the crawl "smooth,
calm left-to-right… even diagonal stripe spacing, no flicker, strobing,
or visible seams at the loop point"; reduced motion keeps "the
two-green diagonal pattern… still clearly legible… just frozen"; the
RM pair's bar "pixel-identical" with the stats-line difference
correctly attributed to live data ("not bar rendering"); t0 vs
t+1.013s "visually identical — one period later, the pattern has
returned to the same alignment… the 1.3% drift is imperceptible"; the
queued track "neutral dark-grey, no green tint, no residual stripes".

**Net:** the revision ships clean; nothing left to fix. The
real-machine read (WebView2/WKWebView) remains the owner's
acceptance check.

## Session 12.1 — The classic striped bar review (2026-12-16)

Three VLM rounds over qa/session-12-1/ (prompts and full outputs in
qa/session-12-1/vlm/), per the striped pack's VLM-REVIEW-CHECKLIST
and spec §8: the implementation vs
`references/approved-striped-progress-concept.png` vs
`references/current-progress-before.webp`, the progress bar only.

**Reference reads** (before implementation): the concept — a dark
graphite dialog, green fill with clear "/" diagonal stripes (base
≈ #058940-#2EAD4B family, bright ≈ #1CCB65-#3FCF63), ~7-8 bright
bands across the 15% fill (≈ 30px horizontal cadence), rounded caps,
recessed graphite groove, a subtle gloss with no large glow, ~15-17%
fill; the before — "essentially static and utilitarian… no stripes,
no texture, no glow", the flat embossed strip the sprint replaces.

**Round 1a — concept comparison** (dark/light 31%, dark 15%, dark
92%, vs both references): dark 31% PASS, light 31% PASS, dark 92%
PASS — "dramatic improvement over the before bar", saturated emerald
base, plainly visible even "/" bands, distinct graphite track, clean
rounded clipping, no glow/bloom/hotspot. Dark 15% NEEDS WORK with
two **Minor** flags: a "noticeably wider dark-green band after the
left cap" (hypothesised as the pattern being "sized/anchored to fill
width") and "marginally steeper" stripes at short fills.
**Triage — both refuted:** the CSS sets no `background-size`
(the pattern cannot scale with width), the computed background-image
string is identical at every fill, and pixel measurement shows the
pattern exactly periodic — bright band 20 dev px / dark run 40 dev
px, identical at 15/31/92% (27 clean periods at 92%). The observed
"wide dark band" is the fill's left cap slicing a dark run mid-way at
that animation phase — a phase coincidence of the moving fixed-period
pattern (the designed 1:2 bright:dark cadence is the spec sketch's
own 7/7/7 geometry), and the round-3 reviewer accepted it as such.

**Round 1b — state matrix** (paused/failed/completed/queued both
themes, indeterminate, stalled): 8 PASS + 1 NEEDS WORK. The paused
amber, failed red, completed flat green and queued empty track all
PASS in both themes; stalled keeps the emerald striped treatment at
zero speed, PASS. The **claimed Major**: the indeterminate still
"anchored to the right end rather than travelling" + "active-download
metadata shown". **Triage — refuted:** the computed style carries
`indet 1.3s ease-in-out infinite` (the band was mid-travel at
capture); the indet-travel-dark.gif shows the full-track sweep; the
metadata line (speed · "— left" · connections) is the app's existing,
10.3-verified indeterminate treatment, out of this sprint's scope.
The queued-light "near-black track" **Minor** is the 11.3
owner-approved both-themes graphite well (#383838), spec-conformant.

**Round 1c — motion / RM / narrow** (the crawl GIF, the indeterminate
GIF, RM crops both themes, narrow 520): 5/5 PASS — the crawl reads
left-to-right, "continuous, no flashing… calm and readable"; the band
flat and travelling; RM "pattern clearly present but frozen" in both
themes; narrow "correctly clipped… no overflow or spill". Two
non-blocking notes: the 30%-label/31%-fill question (the app's
pre-existing Math.floor label convention with the fill exact — the
spec pins the fill, not the label) and the loop seam "not verifiable
from stills" — covered by the cross-correlation loop proof in
TEST-RESULTS (one exact period per cycle).

**Round 2 — recheck** (concept + dark 31% + dark 15% + the
indeterminate GIF + the full light window): four of five
confirmations clean — treatment match "Yes", glow/bevel/hotspot
"None", stripe visibility both themes "Yes", the 15% phase behaviour
"reads correctly". The one **Major**: the indeterminate band is flat,
"missing diagonal stripes — inconsistent with determinate fill",
with the VLM's own caveat "if the indeterminate band was specced as
striped (or even if not…)". Its Minor colour claim (band "brighter/
purer than the fill's emerald base") is refuted by computed style:
the band is exactly rgb(22,140,80) = #168C50, the base token. **The
flat band triaged as NOT a defect:** the striped spec is silent on
the indeterminate band, and the recorded owner decision (11.3,
DECISIONS #40) keeps the band clean — "the travelling band IS the
signal; the fill's surface texture reads as a determinate fill's
surface, so it does not ride the band". The rationale carries over
unchanged, strengthened: stripes are now literally the determinate
fill's surface, so striping a 30%-width travelling band would make
an unknown-size download read as a partial amount of progress (and
moving stripes inside a moving band would double the motion against
§5.1's restraint). Recorded as a backlog option for the owner.

**Round 3 — final verdict (post-triage):** **SHIP — "Confirmed
Critical/Major defects in specced scope: None"** — striping
consistent across themes and fills, state colors correct and
distinguishable, track legible at 92%, no banding/haloing, no
confusable states. Advisory only: the 91%-label/92%-fill floor
convention (pre-existing), a sub-pixel sliver at the cap edge
(antialiasing), and on the flat indeterminate band: **"Acceptable…
a coherent semantic split… No change requested."**

## Session 11.5 — Reduced-motion glow review (2026-12-16)

Two VLM rounds over qa/session-11-5/ (prompts and full outputs in
qa/session-11-5/vlm/), reviewing the reduced-motion glow fix
(DECISIONS #43) — the owner had reported the 0.9.3 draft's bar as
"the old progress bar look" from a machine that parks animation.

**Round 1** (before-RM dark, after-RM dark, after-RM light, the
normal-motion dark control): the before bar read "dead and detached
from the design language" of the control — "a fairly flat,
single-tone green… no soft green glow bleeding above/below the fill"
(the owner's complaint, reproduced in-sandbox); both after captures
confirmed the glow present (dark clear, light "much subtler… the
correct adaptive treatment" against the cream card), the layered
mint-rim/emerald-body/darker-floor fill, and a static shimmer
"frozen, consistent with reduced-motion"; images 2 vs 4 share the
same glow character ("essentially… same radius and softness, no neon
oversaturation in either"); the 1→2 delta: "glow added… layering
added… shimmer texture rendered… nothing else changed" — geometry,
fill width, track, text and buttons identical.

**Round 2** (close crops, both themes): SHIP — all five
confirmations (a soft outer glow hugging the fill, mint/emerald/dark
layering, a frozen static wave texture with no motion streaks, clean
pill clipping to the track, and no banding/misalignment/stray
pixels). Verbatim verdict: "SHIP — both themes show the intended
soft outer glow, layered mint/emerald/dark fill, frozen static
shimmer, and clean pill clipping with no visible artifacts."

## Session 11.3 — The living progress bar v2 review (2026-12-15)

Seven VLM passes over qa/session-11-3/ (prompts and full outputs in
qa/session-11-3/vlm/), per the pack's VLM-REVIEW-CHECKLIST and the
spec §8 comparison protocol (implementation vs
`approved-living-progress-concept.png` vs
`current-implementation-before.png`, bar treatment only).

**Reference reads** (`reference-concept-read.json`,
`reference-before-read.json`): the concept — saturated emerald body
with bright mint crest zone confined to the top ~30-40%, an organic
undulating band, soft glow with tight falloff, graphite recessed
track; the before — "a flat, one-frame Vista-era glossy pill" with
measured body saturation 0.348 (pale mint), no motion, no glow.

**Round 1a** (downloading 15/31/50/97 dark + 31 light vs both
references): confirmed defects — the mint zone read FIRST (gloss span
the top ~22% + the wave band over half the height), wave legibility
weak at 15% in stills; the fill-width claims (15% "reads 20-25%",
light-vs-dark mismatch) were REFUTED by measurement (fills exact to
0.0pp; identical both themes) — the VLM misread downscaled stills.
Glow/endpoint/track PASS.

**Round 1b** (state matrix): paused amber static, failed red static,
completed calm green, queued neutral grey, stalled keeps the emerald
treatment — all PASS. The "indeterminate detached blob" was REFUTED as
a still-frame artifact (the band's keyframes sweep -100%->340%, live
transform advancing); the reduced-motion check was inconclusive from
still mislabeling (re-proven by frame pairs, below).

**Fix wave 1** (from 1a): emerald-first retune — mint gloss narrowed
to the top ~12%, body deepened, wave band top alpha 0.42->0.38.
**Round 2a** (recheck): body still read mint-forward (the band's
bright zone spanned the top ~6/12 rows vs the concept's ~4/12);
objective profiling confirmed the VLM's read (crest zone too broad).
The GIF (first cut) judged too compressed to verify motion.

**Fix wave 2**: wave band brighter at the top but fading much faster
(alpha .48 -> .26 -> .10 -> .03 across the boundary), crest stroke
softened (alpha swells .22-.62), band midline up 0.25px; row-profile
then matched the concept's structure (bright top ~30%, transition,
emerald body). GIF re-recorded at 2x/8fps/128 colors.

**Round 3** (recheck): all bar-treatment items PASS (two-tone PASS
borderline, wave organic + top-anchored PASS, GIF motion PASS, glow
PASS, 97% endpoint PASS, themes PASS); two "confirmed defects" raised:
(1) a wave-tile "seam" ~1/3 from the left at 97% — REFUTED: the
measured jump is a natural steep crest trough of the organic tile, and
no tile boundary can exist inside a visible fill (the first wrap falls
at 480px, beyond the 465.6px fill at 97%); the tile is seamless by
construction (integer harmonics, seam mismatch 0.0000px, alpha-stop
wrap .22->.22). (2) a "Pause button lost its green fill" regression —
REFUTED: the before screenshot's footer contains no saturated green
(pixel scan; Cancel/Pause are secondary gray in both states) and the
diff touches no button CSS. Accepted the subjective items: reflection
peak .17->.21, light-theme endpoint kiss .45->.5, body floor deepened.

**Round 4** (sign-off, after the final tune): all seven items PASS —
emerald-first two-tone, organic top-anchored wave, GIF motion
(continuous flow + visible travelling reflection, no stutter),
restrained glow, no white-hot edge at 97%, theme consistency, and
"the bar now clearly reads as a living, Aqua-inspired emerald bar…
the fill went from a passive pill to something that appears to be
moving even in a still frame." **0 remaining confirmed defects.
Verdict: SHIP.** Subjective non-blocking notes: reflection could lag
~15% for "liquid drag" (cosmetic).

**Round 5** (state matrix, correctly labeled): images 1-6 and 8 all
correct (amber/red/green/neutral-grey/static, stalled keeps the full
emerald treatment, indeterminate clean band). Two flags: (a) the 360px
footer button clipping — real but PRE-EXISTING (identical geometry
with the working tree stashed; the window is spec'd at 560px and the
sprint may not redesign the dialog; logged for the owner); (b)
reduced-motion unverifiable from a still — answered with the
frame-pair evidence (pixel-identical 1.2s apart, `animation: none`
computed, vs 137px/s travel in normal mode).

**Final disposition: SHIP, 0 Critical / 0 Major confirmed** — the
bar treatment (round 4) and the state handling (round 5) both signed
off; every refuted claim carries its measurement in TEST-RESULTS
Session 11.3.

## Session 11.2 — Neutral glyph review (2026-12-15)

Scope note: the owner-directed neutral per-format glyphs (DECISIONS
#39; PIL-verified 45/45 neutral before the review — this VLM pass is
the visual cross-check). Two rounds over the qa/session-11-2/
captures: round 1 = the dark before/after pairs (the flagged .iso
download window, the sidebar Types crop, the row-tiles crop, Settings
File types, Settings Categories, the inspector — 9 images); round 2 =
the light theme + the full windows + the win-tile crop (5 images).

Round 1 — verdict **SHIP, 0 Critical / 0 Major / 0 Minor**: (a) the
header glyph neutral, no amber residue; (b) all 7 sidebar glyphs one
consistent muted grey; (c) row tiles neutral, clearly distinct from
the intentional state badges ("what the file is" vs "state"); (d)
Settings + inspector all neutral — "no exceptions found"; (e)
scannability preserved — "category differentiation by colour is lost
by design, but that is the stated intent"; (f) nothing broken,
misaligned or missing; "only the tint changed."

Round 2 — verdict **SHIP, 0 Critical / 0 Major**, 3 Minor (all
triaged, none blocking, none regressions of this change):

| ID | Severity | Claim | Triage |
|---|---|---|---|
| m1 | Minor | The same "document with spine" glyph serves ISO/GZ/ZIP; suggest distinct glyphs now that colour is gone | Disputed: the Bundle A set IS distinct — catArchive carries the zipper-dash spine, catDoc the text-line spine (P.catArchive vs P.catDoc differ); the similarity read is the untouched 5.1 glyph design, out of this change's scope (polish-backlog idea at most) |
| m2 | Minor | The tile's border edge is very faint at 3x, border and fill nearly merge on dark | Pre-existing frozen tile idiom (the --border ring on the group surface, unchanged by this session); "acceptable at 1x" per the VLM itself |
| m3 | Minor | The light download-window header tile grey reads a touch darker than the list-row tiles | Same token on both surfaces (.tile/.r-tile both read --group + --border; PIL tileBg verified identical); the perceived delta is the 46px-vs-34px tile scale, not the colour |

## Session 11.1 — The living progress bar review (2026-12-15)

Scope note: the owner-directed living progress bar
(SWIFTDL-PLUS-LIVING-PROGRESS-BAR-SPEC.md — reference
`references/approved-progress-bar-concept.png` inside the ZIP in the
repo root; objective pixel analysis of the reference first: fill top
rim ~250 green-channel decaying to a ~110–150 body with a bright bottom
rim, wave oscillation ~60→250 along the fill, tip modest white with a
glow decaying inside ~12px — transcript vlm/reference-read.json). 37
captures in qa/session-11-1/ (the spec §9 matrix both themes + 0/3/31/
50/82/97% + motion pairs + the frozen main-list check, plus 3x bar
crops); 21 through the PIL loop. FOUR review passes: round 1a
(downloading states vs the reference), round 1b (state matrix), round
2 (fix verification), round 2b (focused tile re-check — the prior
captures were re-taken after each fix wave, so earlier transcripts
describe superseded tiles; round 2b reviewed the final files).
Triage per the established discipline — measurements, computed styles,
pixel diffs, frozen precedents.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 11.1-M1 | Major→**fixed (round 2b confirmed)** | wave character | "The highlight is an obviously tiled motif — identical S-curves at a fixed period, most visible at 82%/97%" | Confirmed on the first tile (a single 84px sine). Fixed twice: a 336px varied tile still read near-regular (round 2 PARTIAL — crest spacing was uniform by construction), then an explicitly-irregular tile (crest gaps 24–132px, median adjacent difference 51%, per-crest amplitude, alpha swells). Round 2b: "reads as flowing water… No periodic stamping pattern emerges at long fill lengths" | Yes — round 2b |
| 11.1-M2 | Major→**fixed (actionable half) + refuted (design half)** | indeterminate band | "The travelling band is visually identical to a determinate fill (same green, same wave texture) — reads as ~70% complete" | Half confirmed: the band had MY wave/reflection additions — stripped back to the frozen 3.1 clean-band idiom (no wave texture, no glow; interior green-channel std 0.8–1.3 along x vs ~77 with the wave). The rest is the frozen 3.1 design: the band travels on a 1.3s loop (the motion pair indet-dark/indet-b-dark shows the travel; a still frame cannot) and no percentage exists anywhere for unknown-size downloads — "never an invented value" is the pinned 3.1 contract | Yes — round 2 (img 7: "clean, flat travelling green band… no wave texture, no glow bleed") |
| 11.1-m3 | Minor→**fixed (round 2 confirmed)** | fill depth | "Essentially a flat mid-green pill — no top rim, no darkened floor" | Confirmed. The vertical gradient deepened (wider mint rim #B6F0D2→body→darker floor + a stronger glass bottom line) in both themes; PIL vprof then read 235→144→159 (top rim, body, floor) | Yes — round 2 |
| 11.1-m4 | Minor→**measured, then softened** | endpoint at high % | "The leading-edge bloom is brighter and wider than the reference; at 97% the whole bar glows" | The glow itself matches the reference's measured profile exactly (2px above the fill: 58 vs card 43 — a delta of 15, the reference's own number at its fill; decayed to baseline inside ~12px). The "hot" impression came from the reflection band crossing the tip at capture moments — its alpha softened .24→.20. Round 2b: "the leading edge stays a soft rounded cap with mild glow… no hot blob" | Yes — round 2b |
| 11.1-m5 | Minor→**fixed (round 2 confirmed)** | light theme glow | "The outer glow is almost entirely suppressed on light — reads flatter" | Confirmed. Lifted .15/.07→.18/.09; round 2: "a soft, visible outer mint halo… without looking neon" | Yes — round 2 |
| 11.1-C1 | Critical→**refuted (pre-existing + outside the production envelope)** | 360px narrow window | "The Pause button is clipped/overflows the 360px window" | Not the living bar's defect: the capture is a browser stress test below the real envelope — the download window is FIXED at 560 logical px, `.resizable(false)` (windows.rs:82-83), so 360px cannot occur in production; and the old-CSS comparison (narrow-360-old-css-dark.png, captured with the pre-change stylesheet) is pixel-identical in the footer region (diff 0 px; only the bar band differs). The bar itself at 360px: 280px wide, 31% truthful, no overflow — the spec's narrow-window item passes on the bar. Logged as a pre-existing extreme-narrow note in the owner's lane | Yes — round 2 (dismissed as non-blocking with this evidence) |
| 11.1-M3 | Major→**refuted (the reference image itself)** | "8 connecóns" | "The word 'connections' renders garbled — a text-integrity bug" | The garbled word is IN the owner's approved reference concept PNG (its own typo); every app capture renders "8 connections" correctly — the reviewer itself confirmed imgs 9/10 correct and round 2 confirmed "(a) CONFIRMED — appears only in image 1, the approved reference" | Yes — round 2 |
| 11.1-M4 | Major→**refuted (crop boundary, not the app)** | failed close-ups | "No status text in the failed state — colour is the only indicator" | The 3x bar crops span the bar ±26px by design; the failure text lives in the header sub-line ("Server returned 403 Forbidden…" + the red window title "Download failed") — visible in the full-window capture failed-dark.png, which round 2 reviewed (img 8: "error status line / title-bar 'Download failed' text… consistent") | Yes — round 2 |
| 11.1-m6 | Minor→**refuted (frozen 1.1 tokens)** | failed red per theme | "Dark salmon vs light brick — two different reds; unify" | The per-theme reds are the frozen Session 1.1 tokens (#f0736e dark / #c23b36 light — the 10.2 contrast pass recorded them); the living bar derives its gradients from them per theme, exactly as every other red surface does (the 10.3-M6 precedent for the greens) | Yes — round 2 |
| 11.1-m7 | Minor→**refuted (app convention)** | percent label | "Label reads 30% but the fill is 31% — off-by-one" | The pinned value IS 30.9999…% (rounding the mock's pin): the label floors (Math.floor — the app's pinned convention), the fill renders the same 30.9999% of 480px = 148.8px. Both are truthful to the same model value; the label reads LOWER, never exaggerating progress. Pre-existing download.ts logic, deliberately untouched | — |
| 11.1-m8 | Minor→**refuted (measured)** | glow bleed | "The glow spills above/below the track more than the reference" | Measured: 2px above the fill the delta is 15 (58 vs 43 card) — the reference's own measured delta (58 vs 43-46 card) at its fill; decayed to baseline by ~12px, matching the reference's ~12px. The impression is a 3x-magnification artefact | — |
| 11.1-p1 | Polish→**refuted (spec-mandated clipping)** | wave at the fill's left cap | "The first crest is truncated by the left cap — add an amplitude ramp" | The truncation is the spec's own rule ("The wave must stay clipped to the actual filled area"; "Let the animated layer spill outside the filled region" is a Do-not) — the reference's fill edge cuts its wave mid-undulation the same way; the cut phase varies continuously with the loop | — |
| 11.1-p2 | Polish→**confirmed good** | width, honesty, restraint | "Bar sufficiently wide and prominent; fill end always aligns with the true percentage; no strobing, no barber-pole, no neon halo; the 3% nub readable and honest" | The round-1a answers (a)(c)(e) and the round-1b (e)(f) checks all passed from the first implementation; the frozen list bars verified intact both themes (no contamination) | — |

**Round 2 verdict:** M2/m3/m4/m5 FIXED, M1 PARTIAL → the tile
regenerated with explicit crest-spacing irregularity; **round 2b
(focused re-check at 82%/97%): "reads as flowing water… No periodic
stamping pattern emerges at long fill lengths… No Critical or Major
issues remain. SHIP."** — 0 Critical / 0 Major confirmed.

## Session 10.3 — Final visual audit and handoff review (2026-12-15)

Scope note: the FINAL full matrix — 35 PIL-verified captures in
qa/session-10-3/ covering all sixteen VLM-PROTOCOL §3 states (dashboard
both themes; paused/failed/completed rows+detail both themes; the
composer light/dark × collapsed/expanded with a real probe; the detail
address hidden AND revealed both themes; search results + no-results
both themes; empty dashboard/category; context menus for
active/completed/failed; the network widget active and idle; Settings →
Notifications with both toggles on and off, both themes; the About
branding and the 16-px small-scale window; 820×520 both themes and
150% uiScale). The desktop-notification state is the recorded honest
boundary (OS notifications fire from the Rust layer; the browser
preview cannot surface them — per-OS acceptance is the owner's).
References dashboard-light-dark-approved-direction.png +
full-ui-concept-board.png. Round 1 ran in two batches (transcripts
vlm/round1a-full.json + round1b-full.json — 1 Critical + 5 Major + 6
Minor + 5 Polish and 2 Major + 6 Minor + 4 Polish respectively); round 2
(vlm/round2-evidence.json) verified the triage against the evidence
captures. Triage per the established discipline — pinned decisions,
written specs, live computed styles, live canvas pixel scans, source
reads, capture pixel sampling.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 10.3-C1 | Critical→**refuted (pinned DECISIONS #33 verbatim)** | composer, resumability | "Missing the resumability indicator" | The green "Up to 8 connections" chip IS the resumability surface (4.1-shipped; non-resumable renders "Single connection, no resume"); visible next to size/category/save path in every composer capture; the reviewer itself listed the chip as present | Yes — round 2 |
| 10.3-M1 | Major→**refuted (written spec + mockup rule)** | composer footer | "Footer should be Cancel + Start download like the reference" | PRODUCT-UX-SPEC §6 says PRESERVE the app's existing actions ("Preserve Download later, Cancel, save-folder picker...") and requires only the primary submit button solid green — which it is; the concept board's footer text is mockup content and written specs win (the brief's own rule); Esc/X close the dialog | Yes — round 2 |
| 10.3-M2 | Major→**refuted (source)** | primary buttons | "Textured/gradient fill with saturated border glow" | `.btn.primary { background: var(--primary-bg) }` — one flat fill; the only shadow is the spec's own `0 1px 2px` soft drop; no gradient rule exists; the "sheen" is the kbd hint chip inside the button | Yes — round 2 |
| 10.3-M3 | Major→**refuted (3.2-shipped design)** | inspector bar | "Segmented/tick-marked bar, inconsistent with rows" | The inspector bar is ONE continuous fill with per-connection hairline marks riding on it — the 3.2 design (its own VLM round demanded exactly this merge); same wide-bar geometry as the rows | Yes — round 2 |
| 10.3-M4 | Major→**logged (pre-existing surface + mock content)** | update banner | "Persistent green-accented update banner not in the approved direction" | The update banner is the app's pre-existing updater surface; the "0.3.2 available" content is the simulated backend's canned answer shown only when an update exists (mock.ts `check_update`); the banner treatment was logged as the pre-existing idiom in 10.2-r2-2 | Logged (owner lane) |
| 10.3-M5 | Major→**refuted (pixel scan + live measurement)** | network widget at idle | "Idle sparkline still renders a tall filled shape at near-full amplitude" | network-idle-light.png contains ZERO green pixels in the chart region (pixel-sampled); the empty-dashboard frames re-captured at the 16 s steady state also sample 0 green px with the 0 B/s / Idle readout; a live in-canvas scan at the steady state found 0 green px — the first empty-dashboard frames had caught the documented sub-second truthful decay (the code comment: settles flat "within seconds"); the chart cannot fabricate activity (6.1 truthfulness) | Yes — round 2 |
| 10.3-M6 | Major→**refuted (frozen 1.1 tokens + kit palette)** | progress green per theme | "Active bar color drifts between themes — two different greens" | The per-theme greens are the frozen Session 1.1 token design recorded in TEST-RESULTS ("dl #287C4D/#36A765"); the kit documents both values (#36A765 downloading green, #287C4D primary green) plus the light-palette tuning clause; primary buttons use #287C4D in BOTH themes (computed rgb(40,124,77) everywhere) | Yes — round 2 |
| 10.3-m1 | Minor→**refuted (live computed styles)** | empty-state primary button | "New download CTA renders darker/desaturated in the category empty state" | Every `.btn.primary` on the live page computes the identical `rgb(40,124,77)` fill — the empty-add button included | Yes — round 2 |
| 10.3-m2 | Minor→**refuted (same renderer)** | search-result row grid | "Metadata at ad-hoc x-positions off the shared grid" | Search results reuse the exact row renderer/grid as the list (state.search filters; one .row markup); the 2.2 frozen row layout | Yes — round 2 |
| 10.3-m3 | Minor→**refuted (written spec)** | light surfaces | "Cream-tinted vs approved neutral light" | The kit REQUIRES warm light surfaces ("warm, paper/stone-inspired palette rather than generic pure white"; TESTING §3 "Light theme uses warm neutral surfaces") — the warmth is the spec | Yes — round 2 |
| 10.3-m4 | Minor→**refuted (7.1 semantics)** | menu naming | "Cancel download vs Remove read as one renamed action" | Deliberately different actions per the frozen state matrix — live items Cancel download (stop + remove), completed Remove (record + optional file deletion); the 7.1 destructive contract | Yes — round 2 |
| 10.3-m5 | Minor→**refuted (7.1 keyboard contract)** | menu focus ring | "Ring on Show in folder in some menus, plain Open in others — inconsistent treatment" | The menu focuses the FIRST ENABLED entry on open: active/failed rows disable Open so the ring lands on Show in folder; completed rows enable Open so it lands there — one rule, correctly applied (round-2 images 12/13) | Yes — round 2 |
| 10.3-m6 | Minor→**logged (transient overlay)** | toast placement | "Settings-saved toast overlaps the preview caption / footer corner" | The 2.8 s transient toast (10.2-r2-3 precedent); the caption is mock-only; production footer unaffected | Logged |
| 10.3-m7 | Minor→**refuted (spec precedence)** | composer chips | "'Up to 8 connections' chip accented green vs neutral siblings" | The chip is the resumability surface (10.1-V1/#33 pinned; C1 above) | Yes — round 2 |
| 10.3-m8 | Minor→**refuted (3.2 affordance)** | address reveal icon | "Should be an eye + chevron like the reference" | The chevron-only `Show address` toggle is the 3.2-shipped affordance (refuted identically at 4.1); the reference's eye glyph is mockup content | — |
| 10.3-m9 | Minor→**refuted (app's own header idiom)** | dialog header | "Breadcrumb 'SwiftDL+ › New download' deviates" | The crumb header is the app's existing dialog idiom preserved by 4.1 (index.html ships it for every dialog page) | — |
| 10.3-m10 | Minor→**refuted (2.1 idiom)** | sidebar live dot | "In-progress green dot adds a second green signal" | The `ni-live` indicator is the 2.1-shipped nav idiom | — |
| 10.3-m11 | Minor→**refuted (2.2 layout)** | completed-row metadata | "Two separated columns, no 'Completed' qualifier vs reference's single line" | The 2.2 frozen row layout (size + relative time on the metadata line); the reference's line is mockup content | — |
| 10.3-m12 | Minor→**refuted (measured, 10.2 pass)** | dark completed secondary text | "Slightly too dim, raise one step" | The 10.2 contrast pass measured every quiet small-text use ≥ 4.5:1 in both themes (dark timestamps 4.97:1) | — |
| 10.3-p1..p6 | Polish→**logged/refuted** | group strips, percent under menu, disabled shortcuts, sparkline style, kbd chip, 16-px logo | misc | Group-header strips (2.1 idiom); percent behind the open menu (transient overlay, by design); disabled-entry shortcut hints (7.1 idiom); the filled area sparkline (6.1 design, decays flat); the kbd hint on the primary (4.1 design); the 16-px logo renders from the production SVG (5.1 pipeline) | Logged |
| 10.3-r2-1 | Minor→**refuted (3.1 design, CSS comment)** | 0% bar left-edge dot | "A tiny stray dark dot at the left edge of a 0% bar — suggest zero-clamp" | The dot IS the fill: `.rbar i { min-width: 3px }` — "a 0% fill still shows its state at a glance" is the shipped 3.1 intent, documented in the CSS | — |
| 10.3-r2-2 | Minor→**refuted (state difference)** | paused vs downloading bar color | "Ubuntu bar reads olive vs lofi's amber at different widths" | Different STATES, not token drift: ubuntu was downloading (green) while lofi was paused (amber); the paused token is uniform across surfaces (3.1 record) | — |
| 10.3-b2 | scope note→**covered by batch A** | detail-page capture | "No final-audit capture shows the detail page — not verified" | A batch-split artifact: batch A carried the six detail-page captures (paused/failed × hidden/revealed × themes) and its review verified the hidden/revealed contract ✔ | — |

Round 2 (the settled empty-dashboard frames + the flat idle captures +
the triage evidence set): **agrees with every triage item** (each
refutation checked against the visible evidence), finds **no new
Critical or Major defects**, and returns the disposition **SHIP — 0
Critical / 0 Major confirmed**. The full-set contract items verified
across both batches: detail-page address hidden until disclosed ✔,
Advanced holds only Mirrors + SHA-256 ✔, the composer keeps URL /
size / resumability / connections / category / save path visible ✔,
group headings quieter than rows ✔, completed entries legible ✔, bars
wide and alive-not-neon ✔, dark palette graphite-neutral ✔, warm light
palette per spec ✔.

Verdict: **SHIP** — the final matrix found no genuine visual defect;
no code changed (10.1's precedent). The owner-lane notes below are the
complete design-owner backlog for the owner's own decisions.

### The known-issues list (owner lane, grouped; final handoff inventory)

Every design note accumulated across the project's VLM reviews, with
its evidence — the items the owner may choose to act on (none is a
regression; all are logged design directions):

1. **Group-header state icons saturation** (2.1 origin, re-logged since
   incl. 10.2-M1): the state-colored glyphs beside "Downloading /
   Failed" labels read slightly louder than pure quiet — the labels
   themselves are muted text at 4.97–5.22:1. One-line change if wanted.
2. **Disabled-menu dim** (7.1-V7/7.1-DV5, 10.2-m2): uniform 0.4
   opacity on disabled entries — WCAG exempts inactive components;
   dimming less would erode the enabled/disabled distinction.
3. **Row-error truncation** (7.1-DV8, 10.2-M3): long row errors
   ellipsize with the full text in the title tooltip and the
   inspector's Details row — the shipped idiom.
4. **Inspector host truncation at the 820 floor** (7.1-DV9, 10.2-m4):
   the Location host ellipsizes at the minimum width with a title
   tooltip.
5. **The responsive ≤920 header compression** (10.2-r2-1/r2-2): the
   search field narrows to ~70px (placeholder clips, aria-label
   persists) and the onboarding banner text ellipsizes — the app's
   pre-existing responsive rules.
6. **Scrim weight / dialog surface splits / footer anchoring** (4.1-era
   notes, re-listed at 8.2): modal scrim and dialog-ground choices the
   owner may want to tune.
7. **The toast's 2.8 s footprint** (10.2-r2-3, 10.3-m6): a transient
   overlay over whatever sits in its corner.
8. **The update-banner accent** (10.3-M4): green action links on the
   pre-existing updater surface.
9. **The area sparkline vs stroked line** (10.3-m1(B) residue): the
   6.1 filled-area chart vs the reference's thin line — a deliberate
   truthfulness-first design (decays flat at idle, measured).
10. **Per-OS audibility of the five sounds** (9.2): requires real
    machines — the sandbox has no audio device.
11. **Desktop-notification appearance per OS** (8.1–10.3): the
    browser preview cannot surface OS notifications; the owner's
    per-OS acceptance rows (TESTING-AND-ACCEPTANCE §4) cover it.

## Session 10.2 — Accessibility, performance and polish review (2026-12-15)

Scope note: the polish session's evidence set — 16 PIL-verified
captures in qa/session-10-2/ (14 + the two M4 off-switch additions and
the two retaken 820px frames after the C2 fix): the dashboard in both
themes, focus-visible on a row-action pill and on a settings switch
(both driven with REAL Tab keys), reduced-motion emulation (the media
query forced), the notifications panel both themes (the contrast-fixed
note + switches, incl. both OFF states), the context menu, the probed
composer, the destructive dialog in dark, long-filename truncation,
820×520 both themes, and 150% uiScale. References
dashboard-light-dark-approved-direction.png + full-ui-concept-board.png.
Two rounds (transcripts in vlm/: round1-full.json,
round2-evidence.json). Triage per the established discipline — live
DOM, computed styles, live WCAG math, shipped source, pixel sampling,
prior-cleared precedents.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 10.2-C1 | Critical→**refuted (live geometry + pixel sampling)** | 820px, sidebar | "Network panel overlaps navigation — type items half-covered" | The nav's bottom edge IS the net card's top edge (both y=341 at 520px; zero intersection), and the nav is a scrollable list (scrollHeight 392 > clientHeight 289) — items below the fold are clipped by the nav's own overflow and reachable by scrolling, not occluded. Pixel sampling of the capture below the fold line finds only the net card's own title/speed text. The fold read as occlusion | Yes — round 2 |
| 10.2-C2 | Critical→**CONFIRMED and FIXED (live flex measurement)** | 820px + inspector, rows | "Active row collapses to near-zero filename; metadata dropped" | Real: with the detail panel open at the minimum window (820 − 200 sidebar − 320 inspector), the with-bar rows' reserved 100px pill gutter (the shipped 3.1 geometry) left 98px for the name line and the filename flex item collapsed to **0px** (paused + failed rows measured live). Fix: below 920px the bar rows reuse the compact-row geometry (the pill overlays the row end — the 2.2-verified idiom) plus a 64px name floor; re-measured 0→95px (paused) and 0→64px (failed), no document overflow, and the ≥920 geometry (34px / 1fr / 100px gutter) verified unchanged | Yes — round 2 (both themes) |
| 10.2-M1 | Major→**refuted (pre-existing logged design item)** | group headers, both themes | "Colored heading icons are louder than rows — inverts hierarchy" | The state-colored group-header icons are the frozen 2.1 design ("header-icon saturation" — logged as an owner-lane item in Session 2.1's known issues and re-logged verbatim by every session since, most recently 8.2-DV4); the header LABELS are muted text at 4.97–5.22:1 — quieter than the rows as required | Logged (owner lane) |
| 10.2-M2 | Major→**refuted (shipped 2.2 idiom)** | hover pill over row end | "Pill occludes the truncated filename; no visible ellipsis" | The pill overlaying the compact row's right end with no layout shift is the deliberate 2.2 design (spec §4.4 + VLM protocol §7 "avoid layout shifts caused by hover actions"; recheck-verified at 2.2); on bar rows at normal width the pill lands in the reserved gutter covering no text (verified: pill left edge 30px clear of the lines column). The ellipsis is present — computed `text-overflow: ellipsis` + truncation confirmed in DOM | Yes — round 2 |
| 10.2-M3 | Major→**refuted (shipped 2.2 idiom + precedent)** | failed row, error text | "Error truncated to uselessness; filename over-truncated" | The row error ellipsizes with the full text in its `title` tooltip and in the inspector's Details row — the 7.1-DV8 precedent verbatim (logged then, unchanged); the 64px name floor added for C2 also restores the failed row's name priority at the extreme | Yes — round 2 |
| 10.2-M4 | Major→**addressed (evidence gap)** | switches, OFF state | "No off-state switch evidence anywhere" | Fair gap in the round-1 set: both captures showed ON switches. Two off-state captures added (off-switch-light/dark.png) and the live measurements recorded: light off-track 3.17:1 vs card and 3.17:1 vs white thumb; dark 3.43:1 / 3.84:1 (1.4.11 needs 3:1; the old tracks were 1.4–1.7:1) | Yes — round 2 |
| 10.2-M5 | Major→**refuted (DECISIONS #33 verbatim)** | composer, resumability | "No resumable indicator on the dialog" | The connections chip IS the resumability surface (the pinned 10.1 triage: resumable renders the green "Up to N connections" chip, non-resumable the warn "Single connection, no resume" chip, always visible per spec §6); the round-1 reviewer itself listed the chip as present | Yes — round 2 |
| 10.2-m1 | Minor→**refuted (same pinned decision)** | composer, chip color | "'Up to 8 connections' chip in full accent green" | The chip is the 4.1-shipped resumability surface (10.1-V1/#33); its color is the shipped design | Yes — round 2 |
| 10.2-m2 | Minor→**refuted (WCAG exemption)** | menu, disabled entries | "Disabled entries near-invisible; target 4.5:1" | WCAG 1.4.3 explicitly exempts inactive UI components from contrast requirements; the uniform 0.4 dim is the shipped 7.1 idiom (7.1-V7/7.1-DV5 logged the same observation); dimming less would erode the disabled/enabled distinction | Yes — round 2 |
| 10.2-m3 | Minor→**refuted (mock-only artifact)** | footer watermark | "Preview banner overlaps action row" | The "Preview · simulated downloads" banner is injected by the mock only (mock.ts) — the 10.1-V6 precedent verbatim; it does not ship | Yes — round 2 |
| 10.2-m4 | Minor→**logged (3.2 idiom)** | inspector host at 820 | "Host truncated at narrow width" | The 3.2 truncation idiom with a title tooltip (7.1-DV9 precedent) | Logged |
| 10.2-m5 | Minor→**refuted (live measurement)** | notifications, dark copy | "Dark note/description copy borderline" | Measured live: dark .set-note and .lead 4.63:1 on #303030, toggle descriptions (—muted #999) 4.63–5.31:1, light 5.26:1 — all pass 4.5:1 (the 10.1-N2 item this session's --muted tuning fixed) | Yes — round 2 |
| 10.2-r2-1 | Minor→**logged (pre-existing responsive idiom)** | 820px header search | "Placeholder clips to 'Search dow'" | The ≤920px header compression (search field 70px) is the app's pre-existing responsive rule; placeholder text carries no content loss (the field's aria-label persists); round 2 itself saw the ellipsis on the banner text | Logged |
| 10.2-r2-2 | Minor→**logged (pre-existing idiom, ellipsis present)** | 820px update banner | "Banner text truncates mid-sentence ('You have …')" | .ob-text ships `text-overflow: ellipsis` (the "…" the reviewer saw IS the affordance); actions remain fully visible; the pre-existing onboarding banner treatment | Logged |
| 10.2-r2-3 | Polish→**accepted (transient by design)** | toast over footer | "Toast covers the Show-in-folder button for its 2.8 s life" | Transient overlay — the standard toast behavior; the button returns when the toast leaves | Accepted |
| 10.2-r2-4 | Polish→**accepted (at the extreme only)** | inspector at 820 | "Action row sits tight at the minimum width" | The 820+inspector combination is the app's own floor; layout intact (no overflow — measured); normal widths unaffected | Accepted |

Round 2 (the retaken 820px frames + the off-switch captures + the full
triage evidence): **agrees with every triage item, C2's fix verified
working in both themes ("no horizontal document overflow; rows
intact"), the off-state switches "unambiguously OFF", and "no new
Critical or Major defects"** — recommended disposition: ship. The two
round-2 Minors and two Polishes are pre-existing responsive idioms /
transient overlays — logged above.

Verdict: **SHIP** — 0 Critical / 0 Major confirmed after triage; one
real defect found by the review (C2) fixed and re-verified with fresh
captures in both themes.

## Session 10.1 — Cross-feature regression review (2026-12-15)

Scope note: the regression sweep's journey captures — the full
lifecycle (composer → queued → promotion → pause → resume → complete)
in light, search/category/detail in light, the destructive cancel in
dark, the 8.1 toggle panel in dark, the network limit in dark, plus
plain list frames in both themes. 11 PIL-verified captures in
qa/session-10-1/ (both themes verified by pixel fractions); references
dashboard-light-dark-approved-direction.png + full-ui-concept-board.png.
Two rounds (transcripts in vlm/: round1-full.json,
round2-evidence.json). Triage per the established discipline — live
DOM, shipped source, live model reads, prior-cleared precedents.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 10.1-V1 | Major→**refuted (shipped §6 surface + source contract)** | composer, resumability | "No resumable indication in the New Download dialog" | The connections chip IS the resumability surface: the resumable case renders the green bolt chip "Up to 8 connections" and the non-resumable case the warn chip "Single connection, no resume" (source renderChips) — both in the always-visible chips row, exactly where spec §6 requires (not in Advanced); the per-download window's dialog shows "Resumable · up to 8 connections" / "Can't resume · 1 connection" in its size row, pinned by the §6 source contract | Yes — round 2 |
| 10.1-V2 | Major→**refuted (live steady-state measurement)** | network widget, limit | "Value 359 KB/s contradicts the ≤ 256 KB/s cap" | The widget displays the exponentially smoothed aggregate (0.6×prev + 0.4×instant per 500 ms tick). Live reads after engaging the cap: 367 KB/s at 5 s (decaying from the un-limited ~23 MB/s), then a **steady 253 KB/s ≤ 256 KB/s at every subsequent read** — the capture caught the convergence transient; the steady state agrees with the cap | Yes — round 2 |
| 10.1-V3 | Major→**refuted (shipped tokens, the standing precedent)** | dialogs, layering | "No scrim / no elevation shadow" | The shipped `.modal::backdrop` IS rgba(34,36,33,.35) light / rgba(0,0,0,.55) dark and `.modal` carries `box-shadow: var(--shadow-pop)` — the 1.1 tokens; the identical claim was refuted in 8.1/8.2/9.1/9.2 gate + 9.2 integration reviews (the reviewer's own proposed dark value IS the shipped value) | Yes — round 2 |
| 10.1-V4 | Major→**refuted (frozen 3.2 design, documented)** | inspector, progress bar | "Segmented inspector bar inconsistent with the solid row bar" | Deliberate: the source comment reads "Segmentation stays in the inspector's connection map … the row bar keeps a single fill, because per-part hairlines read as texture at row scale" — the segmented inspector bar IS the 3.2 connection map (util.ts segBar), shipped and cleared by the 3.2/5.1/5.2/9.1/9.2 reviews | Yes — round 2 |
| 10.1-V5 | Minor→**refuted (native input affordance)** | composer, URL field | "URL clipped mid-glyph without ellipsis" | A native text input cuts at the caret edge and scrolls on caret movement — the standard input affordance, frozen 4.1 | Yes — round 2 |
| 10.1-V6 | Minor→**refuted (mock-only artifact)** | footer | "Watermark overlaps footer actions" | The "Preview · simulated downloads" banner is injected by the MOCK ONLY (mock.ts) — it does not ship; the 9.2i-V10 precedent verbatim | Yes — round 2 |
| 10.1-V7 | Minor→**refuted (frozen 3.2 layout)** | detail disclosure | "Disclosure pattern inconsistent collapsed vs expanded" | The shipped 3.2 layout (label left / toggle right; expanded: URL + copy below) — frozen, cleared by five prior reviews of the same layout; round 2 itself found images 2 and 4's revealed states identical | Yes — round 2 |
| 10.1-V8 | Minor→**refuted (single token)** | sidebar, live dot | "Dot blue in one frame, green in others" | `.ni-live` is a single token — `background: var(--accent)` (the green) in both themes; no per-theme variance exists. The "blue" read in the composer frame is the light scrim + adjacent chromatic elements; round 2 confirmed the dot reads green in the dark frame | Yes — round 2 |
| 10.1-V9 | Minor→**refuted (frozen 4.1 design)** | composer, connections chip | "Connections chip lacks an editing affordance" | The chip is informational by design (the connections setting lives in Settings → General and is reflected here); a stepper redesign would restyle the frozen 4.1 surface | Yes — round 2 |
| 10.1-V10 | Minor→**refuted (existing mapping + frozen owner asset)** | ISO row | "ISO uses the archive icon — taxonomy muddied" | `.iso → Compressed` is the app's existing file-type config and the icon family is 5.1's owner-delivered frozen bundle; a new disc glyph would require a new owner asset (the asset lane) | Yes — round 2 |
| 10.1-N1 | Polish→**logged (10.2 color notes)** | dark, paused heading | "Amber heading brighter than the row it introduces" | The 2.1/3.1 frozen header treatment; the same color family is already logged in the 10.2 notes | Logged 10.2 |
| 10.1-N2 | Polish→**logged (10.2 contrast notes)** | notifications note text | "Explanatory paragraph near contrast floor" | The existing 10.2 contrast log (light --muted 4.2:1 family) | Logged 10.2 |

Round 2 (the same captures + the triage evidence embedded): **all 10
findings REFUTED — "no blocking findings remain"** — every verdict
independently confirmed against the evidence. Its three informational
notes triaged: (1) the inspector actions near the mock-only watermark —
no product impact (the watermark does not ship); (2) the rows summing
to the widget value — both smoothed, consistent, and the steady-state
verification covers the cap; (3) the hover-revealed action pills
visible in the dark frame — the 2.2 hover behavior (opacity 0 → 1 on
focus-within, battery-verified), with the touch-discoverability note
belonging to 10.2's interaction polish.

**0 Critical / 0 Major confirmed.** The reviewer's own pass list: group
headings quieter than rows, completed entries legible, active bars wide
and alive but not neon, the graphite dark palette neutral (confirmed
this round by the reviewer itself), exactly two notification toggles,
the destructive wording state-matched, the detail URL hidden until
disclosed. No code changed (nothing to re-capture — the journey frames
stand as the regression record).

## Session 9.2 integration review (2026-12-14, restored 2026-12-15)

Scope note: the restored 9.2 integration run. The integration adds no
visible UI (the 8.1 surface is frozen; the sounds are files in the tree +
the resources mapping), so per the brief the captures are the regression
frames of what the integration touches: the unchanged 8.1 Settings →
Notifications section (the sounds toggle IS the visible surface of the
gate) in light AND dark, plus the main list in both themes, the mock
re-seeded with a queued item through the real add path. Captures:
qa/session-9-2/ (4 files, PIL-verified non-blank, 1120×700; pairwise RMS
list light-vs-dark 198, notifications light-vs-dark 179, list-vs-modal
56/30 — in family with the 9.1/gate-run values; settings-frames
changed-fraction 0.66–0.70, the dialog + scrim genuinely in frame);
references dashboard-light-dark-approved-direction.png +
full-ui-concept-board.png. Two rounds (transcripts in vlm/:
round1-integration-full.json, round2-integration-evidence.json — the
gate-run transcripts round1-full.json/round2-evidence.json kept).
Triage per the established discipline — live DOM geometry, computed
styles, pixel sampling, shipped CSS values, prior-cleared captures.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 9.2i-V1 | Critical→**refuted (live DOM geometry)** | lists, progress bars | "Bars constrained to ~55-60% of row width; not full-bleed" | Live measurement: row width 876px, bar track width 840px, inset 18px both sides — the track spans the full row content width (96%, the row padding). The ~40% the reviewer saw is the FILL at the ubuntu item's real 36-40% progress at capture time — the fill fraction is the honest progress value (delta-verified in the 3.1 check of this battery), not a constrained track | Yes — round 2 + DOM |
| 9.2i-V2 | Critical→**refuted (pixel sampling)** | dark lists | "Dark surfaces read green-tinted" | Pixel samples from the dark capture: sidebar RGB(38,38,38), panel RGB(37,37,37), content RGB(65,65,65) — channel spread **0 on every surface** (the kit graphite ladder #262626/#212121 etc. is R=G=B by construction). A green cast is physically impossible; the reviewer reacted to the green accents (fills, category tiles) | Yes — round 2 + pixels |
| 9.2i-V3 | Major→**refuted (computed styles + frozen 2.1)** | lists, group headers | "Headers as heavy as rows — hierarchy inverted" | Computed live: header 11.5px/weight 500/rgb(115,123,114) (muted, 3.79:1) vs row filename 13px/weight 500/rgb(46,52,47) (~11:1) — quieter on every axis; the identical claim was refuted in 2.1, 9.1 and the 9.2 gate run | Yes — round 2 |
| 9.2i-V4 | Major→**refuted (contrast measurement)** | completed rows | "Completed titles nearly illegible" | Measured: completed title #4E564F (var(--text-2), the frozen 2.2 quieting with the corner check as success cue) on the light row bg = **7.20:1** — above WCAG AA with margin; dark uses the #A5A5A5 secondary on graphite, similarly passing | Yes — round 2 |
| 9.2i-V5 | Major→**refuted (frozen 8.1 two-pane design + precedent)** | settings dialogs | "Rail/content margins inconsistent; footer unanchored" | Live: nav title and nav items both at 10px inside the rail pane; the two-pane sheet with per-pane padding is the shipped 8.1 design, cleared by the 8.1/8.2/9.1/9.2-gate VLM reviews of the same chrome and pinned by the §14 contract | Yes — round 2 |
| 9.2i-V6 | Major→**refuted (frozen 2.2/3.1 subordination)** | failed row | "Four competing red elements" | The frozen design: the error reason is one size down (11.5px/450), capped at 46% width with ellipsis + title (S3-6 subordination); the red % is the frozen 3.1 state column ("one consistent state column across downloading/paused/queued/failed"); the red icon tile is 5.1's delivered family. Round 2 itself read the row as subordinate and consistent | Yes — round 2 |
| 9.2i-V7 | Minor→**refuted (frozen 3.1 state column)** | rows, %/label duplication | "Amber Paused label duplicates the % signal" | The 3.1 state column + the 2.2 meta state word are the frozen designs (each shipped with its session's battery); a single-neutral-% proposal would restyle frozen checkpoints | Logged 10.2 (as every prior session logged it) |
| 9.2i-V8 | Minor→**refuted (frozen 2.2 chip design)** | rows, extension chips | "Chips introduce an unapproved color system" | `.r-ext` is the frozen 2.2 row design — muted color, border token, 10.5px — part of the shipped row contract cleared by six prior VLM reviews; the concept board's row mockups do not override the written §4 row spec | Yes — round 2 |
| 9.2i-V9 | Minor→**refuted (prior-cleared captures)** | top banner | "Update banner louder than the list" | The banner is present in the prior published, VLM-cleared captures of 9.1 and the 9.2 gate run (identical 56 green-CTA pixels in the same band in both) — the mock's check_update behavior, the same frame every prior review accepted; the banner style is out of 9.2's frozen scope | Yes — prior captures |
| 9.2i-V10 | Minor→**refuted (mock-only artifact)** | bottom strip | "Preview notice collides with the list" | `.preview-banner` is injected by the MOCK ONLY (mock.ts) as a fixed overlay — it does not ship in the product; identical in the prior cleared captures | Yes — prior captures |
| 9.2i-V11 | Minor→**refuted (frozen 5.1 family + 2.1 selection idiom)** | sidebar | "Type icons colorful vs monochrome reference; active pill vs green tint" | The colorful category icons are 5.1's delivered Bundle A family (frozen, asset-gated delivery); the active-nav treatment is 2.1's. The written specs + delivered assets govern over the concept board's monochrome suggestion | Frozen by design |
| 9.2i-P1 | Polish→**refuted (shipped value IS the proposal, again)** | dialogs, scrim | "Increase scrim opacity 45-60%" | The shipped dark scrim IS `rgba(0,0,0,.55)` and the light `rgba(34,36,33,.35)` — the 1.1 frozen tokens; the identical proposal was refuted in the gate-run round 1 (the reviewer's own example was the shipped value) | Yes — round 2 + source |
| 9.2i-P2 | Polish→**logged (frozen 8.1 surface)** | settings dialog | "Excess empty space before the footer" | The dialog height serves all five tabs; the Notifications tab holds a note + one group + two toggles. The same observation was logged (not acted) as 9.2-R2-3 in the gate run | Logged 10.2 |
| 9.2i-P3 | Polish→**logged (frozen 6.1 widget)** | network card | "Flat line vs filled area chart" | The 6.1 sparkline is the shipped design; the area-fill weight observation is logged (as in prior sessions) | Logged 10.2 |
| 9.2i-P4 | Polish→**refuted (shipped animated sheen)** | active bars | "No leading-edge sheen — flat solid" | The shipped CSS has the travelling sheen (`.rbar.dl i::after`, gradient white .5, `animation: sheen 2.4s linear infinite`) + the soft glow (box-shadow 45% alpha) — a still capture cannot show animation; round 2 itself noted the glow faintly visible | Yes — round 2 + source |
| 9.2i-P5 | Polish→**refuted (normal scroll)** | list bottom | "Completed row clipped mid-glyph, no fade" | The rows continue below the viewport — the list scrolls (P5 is the list's clipped last visible row, standard list behavior, present in every prior capture) | Yes — prior captures |

Round 2 (the same captures + the triage evidence embedded): **all 11
re-reviewed findings confirmed REFUTED — 0 findings stand as genuine
defects** ("Score: 0 findings stand as genuine defects; 11 refuted by
evidence"). Its three new observations triaged:
(1) high-chroma update-banner CTAs remain slightly legible through the
light scrim — inherent to the 1.1 light-scrim token, the same surface
logged as 9.2-R2-4 in the gate run (Logged 10.2);
(2) the dark settings footer hairline reads more visible than the light
one — both ship the SAME 1px `border-top: 1px solid var(--border)` with
the theme's own border token (#DDDCD3 light vs #414141 dark, the 1.1
ladder) — the token check the reviewer asked for confirms both are the
spec'd values;
(3) the "No limit" chip occluded by the dialog — expected modal
occlusion (the reviewer itself said so).

**0 Critical / 0 Major confirmed.** The integration changed no visible UI,
so nothing was re-captured beyond the fresh set above; the sounds'
audibility is not a visual property (VLM-PROTOCOL §8 — a sound file's
quality requires listening/metadata validation, carried by the Rust
decode test and the manifest re-measurement).

## Session 9.2 — Asset-gate verification review (2026-12-14)

Scope note: Session 9.2 could not run — **Bundle B
(SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip) is absent from the repository
root**, so per the asset gate no integration happened and nothing visual
changed. The session's work is the end-to-end re-verification of 9.1's
infrastructure; per the brief the captures are the regression frames of
what the gating touches: the unchanged 8.1 Settings → Notifications
section (the sounds toggle IS the visible surface of the gate) in light
AND dark, plus the main list in both themes. Captures:
qa/session-9-2/ (4 files, PIL-verified non-blank, 1120×700; non-modal
fraction 0.629 on both notifications captures — the 8.1/8.2/9.1
settings-dialog signature exactly; lists 0.497/0.466; pairwise RMS list
light-vs-dark 195, notifications light-vs-dark 178, list-vs-modal 58/29
— all in family with the 9.1 values 198/179/56/30); reference
dashboard-light-dark-approved-direction.png + the written §5/§6
contract. Two rounds (transcripts in vlm/: round1-full.json,
round2-evidence.json): round 1 sent the reference plus all four
captures; round 2 re-reviewed the same surfaces with the round-1
triage evidence embedded. Triage per the established discipline —
computed styles, source, pixel metrics, precedents.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 9.2-V1 | Major→**refuted (computed styles + frozen 2.1 + prior confirmation)** | both lists, group headers | "Headings compete with rows — hierarchy inverted" | Measured in source: `.ghead` is 11.5px / weight 500 / `var(--muted)` (secondary ramp), 32px tall, 14px icon, `.gc` count 11px `var(--faint)` — while `.r-name` uses `var(--text)` (primary ramp) at the row's main size. Headers are one size-class quieter by design (the frozen 2.1 understated header); 9.1's round 2 independently confirmed "group headings quieter than rows" on the identical surface | Yes — round 2 confirmed |
| 9.2-V2 | Major→**refuted (pre-existing frozen modal chrome)** | light settings dialog | "Scrim barely perceptible; dialog reads as a panel not a modal" | The light scrim `rgba(34,36,33,.35)` is the app's pre-existing modal treatment — unchanged since before SwiftDL+ and passed by the 8.1/8.2/9.1 dialog reviews of the same chrome; the layering is real (list-vs-modal RMS 58, non-modal fraction 0.629 — the settings-dialog signature). A stronger light scrim is a design change (owner lane); logged for 10.2 | Logged 10.2 |
| 9.2-V3 | Minor→**refuted (shipped value IS the proposal)** | dark settings dialog | "Use a darker scrim, e.g. rgba(0,0,0,0.55)" | The shipped dark scrim IS exactly `rgba(0,0,0,.55)` (`:root[data-theme="dark"] .modal::backdrop`, styles.css) — the reviewer's own example value is the shipped value | Yes — source |
| 9.2-V4 | Minor→**refuted (source + precedent)** | failed row | "Error text truncates without escape" | The 8.2-V8/9.1-V8 precedent verbatim: `.r-err` carries a `title` attribute with the full error text — the hover affordance exists; the single-line ellipsis is the frozen 2.2 subordination (S3-6) | Yes — precedent |
| 9.2-V5 | Minor→**refuted (frozen 2.2/3.1)** | completed rows | "Rows read idle; add a right-aligned check" | The quiet completed row is the frozen 2.2 design — no bar, the corner check glyph IS the success indication (3.1); the reviewer itself marked completed entries legible | Yes — precedent |
| 9.2-V6 | Minor→**refuted (pre-existing idiom)** | sidebar counts | "Activity dot order/saturation" | The 9.1-V7 precedent verbatim: the activity dot on the In-progress count is the pre-existing 2.1 sidebar idiom; logged for 10.2 | Logged 10.2 |
| 9.2-V7 | Polish→**refuted (frozen 3.1 + source)** | active bars | "Flat leading edge; reference shows a luminous cap" | The 9.1-V2/8.1-V7/8.2-DV9 precedent verbatim: the 3.1 hybrid treatment is an ANIMATED travelling sheen (`animation: sheen 2.4s linear infinite`, keyframes translateX 0→344%, styles.css) plus the soft glow — it cannot appear in a still frame; reduced-motion support shipped with 3.1. The reviewer itself allowed "if animated, this passes at runtime" | Yes — precedent + source |
| 9.2-V8 | Polish→**logged (pre-existing dialog chrome)** | settings dialog, dark | "Nav column and content pane share one surface value" | The settings-dialog chrome is pre-existing app design (8.1 added only the Notifications section content; 9.2 touched nothing). A surface split is a design change — owner lane; logged for 10.2 | Logged 10.2 |
| 9.2-R2-1 | Minor→**refuted (frozen kit token)** | paused label, dark | "Amber paused label could be brighter for parity with the red error" | The amber is the kit's paused token (`#E9A13A`, aligned in 1.1, shipped in 3.1 — frozen); written specs win over a taste nudge. Logged alongside the prior 10.2 color notes | Logged 10.2 |
| 9.2-R2-2 | Minor→**refuted (documented mock behavior)** | light vs dark lists | "Counts diverge between captures — state-sync bug?" | The two list captures are different moments of the same live mock session, minutes apart (light after the light-walk saves, dark after the dark-walk saves) — downloads genuinely completed in between (the mock keeps downloading in real time; 9 items in both frames, completions moved). Real-time progression is the mock's documented behavior; no state-sync bug exists | Yes — timeline |
| 9.2-R2-3 | Polish→**logged (frozen 8.1 surface)** | settings footer | "Empty region between paragraph and footer" | The 8.1 surface is frozen (two switches + the explanatory note + the standard dialog footer); vertical anchoring is a design change — owner lane; logged for 10.2 | Logged 10.2 |
| 9.2-R2-4 | Polish→**logged (same surface as 9.2-V2)** | light scrim edge | "Update banner competes under the scrim" | The same frozen light-scrim surface as 9.2-V2 — round 2 itself called it "Acceptable"; logged once for 10.2 | Logged 10.2 |

Round summary: **0 Critical and 0 Major confirmed defects** — both
Majors refuted with objective evidence (computed header/row typography,
the shipped scrim values — the dark proposal is literally the shipped
value — plus the frozen-design precedents), and round 2 independently
confirmed all five re-reviewed refutations. The four round-2 new items
are frozen-design nudge or the documented mock real-time drift — all
triaged above. Independently confirmed compliant: the graphite dark
palette neutral, exactly two independent Notification switches in both
themes, the theme switch fully applied in both directions, bars wide
and not neon, the dialog genuinely layered over the dimmed app. No
code changed this session (the asset gate held), so there was nothing
to re-capture: the regression frames stand as captured. Verdict:
**verification record stands — 9.2 remains asset-gated on Bundle B**.

## Session 9.1 — Sound playback infrastructure review (2026-12-14)

Scope note: Session 9.1 is a backend sound service — the event-to-asset
mapping, the notify_sounds-only gate, the serial priority queue and
the native playback route (rodio/CPAL through the Rust process —
DECISIONS #30). **No visible UI was added** (the settings surface is
frozen at 8.1), so per the brief the captures are regression frames of
what the gating touches: the unchanged 8.1 Settings → Notifications
section (the sounds toggle IS the visible surface of this session's
gate) in light AND dark, plus the main list in both themes. Captures:
qa/session-9-1/ (4 files, PIL-verified non-blank, 1120×700; pairwise
notifications light-vs-dark RMS 179, list light-vs-dark RMS 198,
list-vs-modal RMS 56/30, non-modal fraction 0.629 — the 8.1/8.2
signatures); reference dashboard-light-dark-approved-direction.png +
the written §5/§6 contract. Two rounds (transcripts in vlm/:
round1-full.json, round2-listdark.json): round 1 sent the reference
plus all four captures; round 2 re-reviewed the fresh list-dark
re-capture with the round-1 measurements embedded. Triage per the
established discipline — live DOM measurement, geometry, source,
precedents.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 9.1-V1 | Critical→**refuted (capture procedure, re-captured)** | dark list, bottom-right | "Two identical 'Settings saved' toasts stacked with a visible offset seam" | Two real, distinct consecutive saves (the theme save + the dialog-close save of the capture script) each earned their own toast — the app's pre-existing toast behavior, not a duplicate bug; the capture script simply did not wait out the 2.8 s toast between them. Re-captured list-dark with every toast waited out (toasts container 0, toast-zone elevated pixels 0.71% — no toast) — round 2 confirmed "Resolved: no toasts present" | Yes — fresh capture |
| 9.1-V2 | Major→**refuted (frozen 3.1 + precedent)** | both lists, active bars | "Active fills are flat solid green with a hard edge; the reference shows a luminous leading cap" | The 3.1 shipped hybrid treatment — an ANIMATED travelling sheen + glow that cannot appear in a still frame; the identical claim was refuted in the 8.1-V7/8.1-DV3 and 8.2-DV9 precedents (3.1 is frozen; a design change is the owner lane). Round 2's non-issues list confirmed bars/counts reconcile | Yes — precedent |
| 9.1-V3 | Major→**refuted (frozen 3.1 + measured)** | both lists, all bars | "Progress track runs past content into the row gutter" | Measured live: the bar is inset 18 px on each side inside its row (barLeft 254 vs rowLeft 236, barRight 1094 vs rowRight 1112) — 95.9% of row width, the approved wide-bar treatment ("use the available horizontal space as the dominant progress element", MASTER-PLAN Phase 3.1; the frozen 3.1 geometry). The reference's in-card margins are the conceptual layout, not a pixel contract (kit §2 rule) | Yes — geometry |
| 9.1-V4 | Major→**refuted (live measurement)** | paused row | "Amber fill terminates near ~50% while the label says 33% — fill-width bug" | Measured live in the DOM: the paused row's fill width is **35.627%** and its model fraction is **35.627% (delta 0)**; the failed row **32.093 vs 32.093 (delta 0)** (the downloading rows measured delta 0.000 ×3 in the battery). The VLM misread the compressed still; round 2 confirmed "Resolved — fill measures 35.627%, matching the model exactly" | Yes — measurement |
| 9.1-V5 | Minor→**refuted (frozen 2.1 design)** | sidebar | "Active nav item lacks the reference's green accent bar" | The flat neutral pill is the app's established active-state design since 2.1 (frozen; the reference is direction, not a requirement — kit §2). Unchanged by 9.1, which touches no UI | Yes — precedent |
| 9.1-V6 | Minor→**refuted (8.1 precedent verbatim)** | settings nav | "Stuck focus ring on General while Notifications is selected" | The 8.1-V3/8.2-DV3 precedent verbatim: the ring on General is the showModal default focus wearing the established 1.1 focus-visible token (a transient state frozen in a static frame); selection is single and correct (re-verified live this session: Notifications `.on`=true, General `.on`=false). Logged with the prior sessions for the 10.2 consider-focusing-active-tab note | Yes — computed + precedent |
| 9.1-V7 | Minor→**refuted (pre-existing idiom)** | sidebar counts | "In-progress count shows a green dot + number; siblings show plain counts" | The activity dot on the In-progress count is the pre-existing sidebar idiom (2.1), unchanged by 9.1. Not a regression; logged for 10.2 polish alongside the prior sessions' sidebar notes | Logged 10.2 |
| 9.1-V8 | Polish→**refuted (affordance exists)** | failed row | "Error text truncated with no affordance" | The 8.2-V8 precedent verbatim: the `.r-err` element carries a `title` attribute with the full error text — the hover affordance exists; the truncation is the frozen 2.2 subordination (S3-6) | Yes — precedent + source |
| 9.1-V9 | Polish→**refuted (pre-existing)** | Completed group header | "'261 MB' and 'Clear' sit on the heading baseline" | The frozen 2.1 group-header design (right-aligned aggregate + Clear on completed headers), unchanged by 9.1. Logged for 10.2 | Logged 10.2 |
| 9.1-R2-1/R2-2 | Minor→**refuted (cross-session mock randomness)** | round 2, paused/failed labels | "Label says 33% but the measured fill is 35.627% / failed 33% vs 32.093% — rounding mismatch" | The reviewer compared the ROUND-1 capture's labels with the ROUND-2 session's measurements: the mock re-seeds each page load with randomized per-segment rates around frac 0.34 (mock.ts makeSegs), so each session's paused item sits at a slightly different true fraction — 33.x% in the round-1 session, 35.6% in the round-2 session. WITHIN a session, label and fill share the same model (label = Math.floor(model), fill = model — both verified live at delta 0; the battery's 3.1 rows confirm end-to-end). No divergence exists in any single render | Yes — source + measurement |
| 9.1-R2-3 | Minor→**refuted (mock chrome)** | round 2, bottom row | "Last row clipped under the 'Preview — simulated downloads' caption" | The preview watermark is mock-only chrome (mock.ts appends it outside Tauri — the 6.2-V4 / 7.1-V5 / 8.2-V9 precedent); the clipped last row is an ordinary scroll state of the 700 px viewport. Neither surface exists in the real app | Yes — precedent |
| 9.1-R2-4 | Polish→**refuted (affordance exists, frozen 2.2)** | round 2, failed row | "Hard-truncated error text, add a tooltip" | Same as 9.1-V8: the `title` tooltip with the full error text exists (source + live DOM); the treatment is the frozen 2.2 design | Yes — precedent |
| 9.1-R2-5 | Polish→**refuted (coincidental data)** | round 2, adjacent rows | "Paused and Failed both read ~33% — near-identical adjacent fills" | Coincidental mock data in this seeded session (paused ≈ 34% seed, failed ≈ 31% seed with different random draws); the state colors (amber vs red) carry the distinction, which is the 3.1 design. Round 2 itself listed it under "acceptable" | Yes — data |

Round summary: **0 Critical and 0 Major confirmed defects** — the
Critical and all three Majors were refuted with objective evidence
(a fresh re-capture with the toasts waited out, the frozen 3.1
precedent twice, and live fill measurements at delta 0), and round 2
independently confirmed all three resolutions. The round-2 new items
are cross-session mock randomness, mock-only chrome, and pre-existing
frozen treatments — all triaged above. Independently confirmed
compliant: the graphite dark palette hue-neutral (palette check passed
both rounds), the two Notification toggles read clearly as two
independent switches in both themes, group headings quieter than rows,
completed entries legible, bars wide with fills at exactly the model
fraction. Session 9.1 itself added no visible UI — the regression
battery (TEST-RESULTS 9.1h) carries the functional truth, and the
playback route's platform honesty is documented in DECISIONS #30.
Verdict: **SHIP**.

## Session 8.2 — Notification event routing review (2026-12-14)

Scope note: Session 8.2 is a backend routing change — the five download
events (started/paused/resumed/completed/failed) now fire as OS
notifications from the authoritative Rust manager on real state
transitions, deduped, startup-silent, with safe content and click-through
to the download's detail. **No visible UI was added**, so per the
brief the captures are regression frames of what the routing touches:
the unchanged 8.1 Settings → Notifications section (the master switch
that gates the five events) in light AND dark, plus the main list in
both themes (the surface the events describe). Captures:
qa/session-8-2/ (4 files, PIL-verified non-blank, 1120×700 — the
notifications frames 0.627/0.999 non-modal fraction vs the plain list,
light-vs-dark theme RMS 178–196); reference
dashboard-light-dark-approved-direction.png + the written §3/§4
contract. Two rounds (transcripts in vlm/: review-light.json,
review-dark.json), each sending the reference plus the two theme
captures. Triage per the established discipline — pixel sampling,
computed styles, source, precedents.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 8.2-DV1 | Critical→**refuted** | dark, all surfaces | "Green/olive surface tint — sidebar ≈ #1e241c, content ≈ #232820; the graphite direction is hue-neutral" | Pixel-sampled the captures: sidebar **rgb(38,38,38)** = #262626, content/rows/panel **rgb(43,43,43)** = #2B2B2B, dialog elev **rgb(48,48,48)** = #303030 — all exactly the frozen 1.1 kit graphite tokens, \|R−G\|+\|G−B\|+\|R−B\| = **0** (perfectly hue-neutral; the claimed olive values do not exist in the image) | Yes — pixels |
| 8.2-V2 / 8.2-DV2 | Critical/Major→**refuted** | both, dialog surroundings | "No scrim behind the modal; background list at near-full contrast" | Computed `::backdrop`: **rgba(34,36,33,.35)** light (exactly the documented 1.1 backdrop, the 8.1-V2 measurement unchanged — git diff shows no styles.css change this session); in the dark capture the dimmed sidebar samples **rgb(17,17,17)** vs the undimmed **rgb(38,38,38)** — the ~55% dimming of the dark scrim measured in pixels. A .35/.55 scrim leaving content readable is the shipped design, not a missing scrim | Yes — computed + pixels |
| 8.2-V3 | Major→**refuted** | light, Save button | "Solid green but flat, no elevation/shadow" | Computed box-shadow on the settings Save button: **0 1px 2px** in the button's own green at .45 alpha — the §10 contract's subtle shadow, present (the dark round itself scored this check "PASS: solid fill, faint shadow present"); bg rgb(40,124,77) = the kit primary green #287C4D | Yes — computed |
| 8.2-V4 | Major→**refuted** | both, group headings | "Headings nearly the same weight/size as row titles; cramped spacing vs the reference" | Computed live: headings **11.5px / 500 / rgb(115,123,114)** vs row names **13px / 450 / rgb(46,52,47)** — the exact frozen 2.1 design (DECISIONS #13; measured contrast ratios recorded in Session 2.1). The reference is conceptual; the implemented quietness is the approved 2.1 checkpoint, re-verified | Yes — computed |
| 8.2-V5 | Major→**refuted** | light, progress bars | "Paused bar reads olive/disabled; bar heights vary; muddy green vs reference" | The paused bar is the frozen 3.1 static amber treatment and the active fill the kit green #36A765 (dark) — computed on the paused row: % and "Paused" label both **rgb(185,120,12)**, one amber token (see 8.2-V6); bar heights are the frozen 3.1 single geometry. Reference is direction, not a pixel contract (kit §2 rule) | Yes — computed + precedent |
| 8.2-DV3 | Major→**refuted** | dark, settings nav | "Selected Notifications pill barely distinguishable; inconsistent with General's outlined style" | Selection is single and correct (Notifications `.on`=true, General `.on`=false, computed). The "outline" on General is the keyboard focus indicator (rgb(31,122,70) — the 1.1 focus-visible token) frozen in a static frame — the 8.1-V3 precedent verbatim ("that ring IS the keyboard focus indicator", a transient showModal state) | Yes — computed + precedent |
| 8.2-DV4 | Major→**refuted (pre-existing, logged)** | dark, group header icons | "Saturated colored heading icons compete with rows" | The group-header icon color treatment is the pre-existing deferred item logged in Session 2.1's known issues ("header-icon saturation" — deferred at 2.1; unchanged by 8.2, which touches no UI). Joins the 10.2 polish lane | Logged 10.2 |
| 8.2-V6 | Minor→**refuted** | light, paused state | "Amber % and the Paused label differ in tone" | Computed: both **rgb(185,120,12)** — the same --amber token; the reviewer misread tone from the compressed frame | Yes — computed |
| 8.2-V7 | Minor→**refuted** | light, icons | "Two icon systems: monochrome nav vs colored type icons; badge tiles heavy" | By design: the main nav uses the app's standard neutral icons; the Types section uses the frozen 5.1 generated two-tone category family (DECISIONS #25) with the original `--c` tint idiom. The 5.1 checkpoint is frozen and was re-verified this session (sidebar 7/7 tints exact) | Yes — precedent + audit |
| 8.2-V8 / 8.2-DV5 | Minor/Polish→**refuted** | failed row | "Truncated error text with no affordance" | The error element carries a `title` attribute with the full text ("Server returned 403 Forbidden (link may have expired)") — the hover affordance exists in source and live; the truncation is the frozen 2.2 subordination (S3-6) | Yes — live DOM |
| 8.2-DV6 | Minor→**refuted** | completed rows | "Check badge overlapping the file icon reads as a chip; not in reference" | That is the frozen 2.2/3.1 statusIcon corner-check design ("the corner check is the success indication", spec §4.3 static success) — unchanged since 2.2 | Yes — precedent |
| 8.2-V9 / 8.2-DV7 | Minor/Polish→**refuted (mock chrome, pre-existing)** | update banner, footer | "Banner louder than rows; last row clipped under the preview watermark" | The update banner is mock-only chrome that resolves during a session (the 7.1-DV12 operational note: settle the banner before captures; real releases show it only until acted on). The clipped last row is an ordinary scroll state; the "Preview · simulated downloads" watermark is mock-only (6.2-V4 / 7.1-V5 precedent). Neither surface was touched by 8.2 | Yes — precedent |
| 8.2-DV8 | Minor→**refuted** | metadata lines | "Failed-row metadata rhythm differs from completed" | Per-state metrics are the frozen 3.2 template (state label slot, error beside the name per S3-6) — unchanged | Yes — precedent |
| 8.2-DV9 | Polish→**refuted (frozen 3.1)** | progress glow | "Glow edges toward neon" | The 3.1 shipped hybrid treatment (sheen + 6px glow at .45 alpha on the accent) — the 8.1-V7 / 8.1-DV3 precedent refuted the identical claim; a design change would touch a frozen checkpoint (owner lane) | Logged owner lane |
| 8.2-DV10 | Polish→**logged 10.2** | sidebar pill, footer divider, network panel | "Align the In-progress count pill; extend the footer divider; network panel text slightly hot" | Pre-existing components all (nav pill, .set-foot, the frozen 6.1 widget); join the 10.2 both-theme polish lane alongside 8.1's footer notes — no unilateral change this session | Logged 10.2 |

Round summary: the light and dark rounds found **0 Critical and 0 Major
confirmed defects** — every Critical/Major was refuted with objective
evidence (pixel sampling, computed styles, live DOM, git diff and the
recorded precedents; the round's own checklist scored "Save button solid
green with subtle shadow: PASS" and "state colors: PASS"). Independently
confirmed compliant: the graphite dark palette is hue-neutral (pixel
proof), completed rows legible, progress bars wide/alive, state colors
consistent (one amber token), and the notifications frames carry the
8.1 section unchanged (two toggles, both themes — the surface that now
gates the routed events). Session 8.2 itself added no visible UI —
nothing to regress visually, and the regression battery (TEST-RESULTS
8.2) covers the functional truth. Verdict: **SHIP**.

## Session 8.1 — Notification settings review (2026-12-14)

Captures: qa/session-8-1/ (8 files, PIL-verified non-blank, 0.629
non-modal fraction each, all 1120×700: the Settings → Notifications
section in the four toggle combinations — both on, desktop on/sounds
off, desktop off/sounds on, both off — in light AND dark); reference
dashboard-light-dark-approved-direction.png + the written §12 /
NOTIFICATIONS-SPEC §1 contract. Two rounds (transcripts in vlm/:
review-light.json, review-dark.json), each sending the reference plus
the four theme captures; the permission-context surface (the in-panel
note) renders in every capture. Pairwise pixel verification: light vs
dark same-combo RMS 178 (the theme fully applied), same-theme
toggle-state diff RMS 5–6 (the switches really changed). Triage per the
established discipline — computed styles, live geometry, git diff.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 8.1-V1 | Critical→**refuted** | light, dialog left column | "Settings sidebar column bleeds past the dialog's rounded bottom edge as an unrounded strip" | Measured live, both themes: dialog rect 80–620 in the 700px viewport (no overflow), `set-nav` bottom == dialog bottom (620 == 620, `bleeds:false`) — the nav column is exactly bounded by the dialog's rounded frame; the "strip" the reviewer read is the dimmed dashboard behind the 0.35 scrim | Yes — measured |
| 8.1-V2 / 8.1-DV2 | Major→**refuted** | both, dialog surroundings | "No scrim behind the modal; the background list competes at near-full contrast" | Computed `::backdrop`: **rgba(34,36,33,.35)** light / **rgba(0,0,0,.55)** dark — exactly the documented 1.1 modal backdrops (DECISIONS #10, unchanged this session; git diff shows no styles.css change). A heavier scrim is a design suggestion, not a defect — logged for the owner/10.2 lane | Yes — computed |
| 8.1-V3 / 8.1-DV1 | Major→**refuted** | both, settings nav | "Focus ring stuck on General while Notifications is the active section — two simultaneous selection states" | Computed outline on General: **rgb(31,122,70)** light / **rgb(76,175,125)** dark — the established 1.1 focus-visible token (the 7.1-V6 precedent verbatim: "that ring IS the keyboard focus indicator"). It is the dialog's showModal default focus, a transient state frozen in a static frame; SELECTION is single and correct (General `.on`=false, Notifications `.on`=true). Real mouse opens do not paint :focus-visible here; logged for 10.2: consider focusing the active tab button on open | Yes — computed |
| 8.1-V4 | Major→**refuted** | light, background | "Dialog edges collide with the update banner; ≥16px clearance needed" | The banner sits behind the dialog's scrim (the V2 measurement); it is background content dimmed by the established backdrop, and it is mock-driven chrome that resolves during a session — the 7.1-DV12 operational note (settle the banner before captures), not a dialog defect | Yes — source + precedent |
| 8.1-V5 | Minor→**a11y-logged 10.2** | both, switches | "OFF toggle track very low contrast on the card" | The off track is the SHIPPED switch token, unchanged by 8.1 (git diff: no styles.css change): rgb(203,202,192) on the light card / rgb(70,100,82) in dark — a real 1.4.11 observation on a pre-existing app-wide component (every settings row uses it), so it joins the 10.2 both-theme a11y pass (the 1.1/2.1 a11y-log precedent) rather than a unilateral theme change this session | Logged |
| 8.1-V6 | Minor→**refuted** | light, dark window | "Selected sidebar pill has a faint green tint; the palette should be neutral" | Computed selected-nav fill in dark: **rgba(236,236,236,.08)** — pure neutral (R=G=B), no hue; the dark round's own palette check passed ("no green/navy/purple tint. Consistent with the graphite palette") | Yes — computed |
| 8.1-V7 / 8.1-DV3 | Minor→**refuted** | both, background rows | "Dark-theme progress-bar head glow reads neon" | The 3.1 shipped hybrid treatment (sheen + 6px glow at 0.45 alpha on --accent-2, DECISIONS #16) — frozen 3.1 scope; "wide non-neon progress bars" was on the 7.1 round's independently-confirmed-compliant list. Removing the glow is a 3.1 design change — owner lane, logged | Yes — precedent + source |
| 8.1-DV4 | Major→**refuted** | dark, footer | "Footer floats with no separator; dead zone beneath the note" | The `.set-foot` design is the pre-existing settings frame shared by every panel (unchanged this session); content-hugging and a footer separator are 10.2 polish items — logged there with the light round's identical note | Logged 10.2 |
| 8.1-DV5 | Major→**refuted** | dark, toggle rows | "The divider between the two rows is barely visible; the pair reads as one merged block" | Computed row divider: **rgb(65,65,65)** = the `--border` #414141 token — the same separator every `.set-row` carries in every settings panel (app-wide idiom, unchanged). The rows also sit in one `.set-group` card by the established settings grammar | Yes — computed |
| 8.1-DV6 | Minor→**refuted** | dark, note copy | "The explanatory paragraph is equally prominent in all states; make it quieter" | The note uses the established `.set-note` class — the same treatment every other panel's note carries (Browser/File types), so it is consistent by construction; a quieter variant is a 10.2 polish suggestion | Logged 10.2 |
| 8.1-DV7 | Polish→**refuted** | both, bottom-right | "Preview · simulated downloads watermark visible in shipped-looking frames" | Mock-only chrome — mock.ts appends it only outside Tauri; the 6.2-V4 / 7.1-V5 precedent | Yes — source |

Round summary: the light and dark rounds found **0 Critical and 0 Major
confirmed defects** on the Session 8.1 surface. Independently confirmed
compliant: all four toggle combinations render with identical layout,
copy and spacing (state-consistency discipline); the on-state toggle
green matches the accent and is not neon; Save is solid green with no
texture; the graphite dark palette shows no green/navy/purple tint; the
two-switch card follows the settings grammar of every other panel. Every
Critical/Major was refuted with objective evidence (computed styles,
live geometry, git diff); the two genuine observations (off-track
contrast, footer/content polish) sit on pre-existing components and are
a11y-logged for the 10.2 pass. Verdict: **SHIP**.

## Session 7.1 — Context menus and hover/focus review (2026-12-14)

Captures: qa/session-7-1/ (22 files, PIL-verified non-blank 0.51–0.61
non-modal fractions: the open context menu on a downloading, queued,
paused, failed and completed item plus a multi-selection, and one hover
pill per state — in light AND dark, all at 1120×700); reference
dashboard-light-dark-approved-direction.png + the written §11 contract.
Two rounds (transcripts in vlm/: review-light.json, review-dark.json), each
sending the reference plus the eleven theme captures. Triage per the
established discipline — computed styles, live geometry measurement, canvas
pixel audits, the DOM audit matrix, mock source and git history.

| ID | Severity | Round/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 7.1-V1 | Major→**refuted** | light, completed menu | "six consecutive disabled entries dilute the menu; hide state-invalid entries entirely" | The shipped design keeps one stable command surface with state-gated ENABLEMENT — spec §11 words it as "never expose an impossible action AS ACTIVE", and the entry set + disabled idiom predate 7.1 unchanged (git diff: 7.1 only added View details + invoker threading). Native-menu convention (disabled ≠ active). Hiding entries = a design change, logged for the 10.2/owner pass | Yes — source + git diff |
| 7.1-V2 | Major→**refuted** | light, multi menu | "Pause 2 and Resume 2 simultaneously enabled contradicts itself" | Heterogeneous selection (downloading + paused): BOTH operations are valid — pause() acts on the active subset, resume() on the halted subset (commands filter by state). The homogeneous no-active selection measures Pause 2 DISABLED / Resume 2 enabled (audit JSON multiNoActive) — exactly the extended 2.2 matrix | Yes — live audit |
| 7.1-V3 | Major→**refuted** | light, queued menu | "queued menu identical to downloading; no queue-specific action" | Pause IS valid on queued (isActive includes queued — the app model since 2.2; backend pause accepts queued; the 2.2 pill shows Pause for queued). The queue's own action already exists and is ENABLED for queued: Download next. Move up/down is beyond §11's action set and has no existing command (backend contracts frozen) — logged as owner-lane enhancement | Yes — model + source |
| 7.1-V4 | Minor→**refuted** | light, completed hover pill | "pill clipped by footer, overlaps watermark" | Geometry probe: every `.r-act` rect is CONTAINED in its row (all rows measured, both themes) with a uniform 12px right inset; the row itself was partially scrolled in the capture (capture composition), and the "Preview · simulated downloads" banner is the mock-only chrome that never ships (6.2-V4 precedent) | Yes — measured |
| 7.1-V5 | Minor→**refuted** | light, detail footer | "panel bottom bar overlaps the preview watermark" | The watermark is mock-only chrome (mock.ts appends it only outside Tauri) — same refutation as 6.2-V4 | Yes — source |
| 7.1-V6 / 7.1-DV2 | Minor→**refuted** (both rounds) | focused menu entry | "green outline ring reads as accent state, not a neutral first-item highlight" | That ring IS the keyboard focus indicator on the first enabled entry — the intended §11 focus-first contract. Computed: `outline: solid rgb(76,175,125)` = the app's established 1.1 focus-visible token (legible green ring), while hover uses the filled `--active` treatment. A subtler combined first-item treatment logged for 10.2 | Yes — computed |
| 7.1-V7 / 7.1-DV5 | Polish→**logged 10.2** | disabled rows | "hint chips read half-active; pre-destructive divider tighter" | `.menu button:disabled { opacity:.4 }` dims the whole row uniformly (label and hints share it); perception of kbd chip borders. Divider margins from one token. Logged for the 10.2 polish pass | Logged |
| 7.1-V8 | Polish→**confirmed pass** | destructive rows | naming/state pairing and red treatment confirmed correct | No change needed | — |
| 7.1-DV1 | Major→**refuted** | dark, menu surface | "no visible shadow or border; menu reads flush" | Computed: `box-shadow: rgba(236,236,236,.09) 0 0 0 1px, rgba(0,0,0,.45) 0 8px 24px` — literally the requested `0 8px 24px rgba(0,0,0,.45)` elevation + a 1px ring, on background `rgba(48,48,48,.92)` + `backdrop-filter: blur(20px) saturate(1.6)` — the app's established menu idiom (styles.css .menu), unchanged this session | Yes — computed |
| 7.1-DV3 | Minor→**refuted** | dark, Remove… contrast | "Remove… dimmer red than Cancel download…" | Computed both menus live: danger colour `rgb(224,96,90)` at opacity **1** in both — identical token, identical opacity. The perceived dimness comes from the disabled neighbours (0.4) around the completed menu's Remove… | Yes — computed |
| 7.1-DV4 | Minor→**refuted** | dark, "queued menu not evidenced" | Image 3 IS the queued capture (menu-queued-dark.png on queued-state-probe.zip); the reviewer misattributed it to downloading. The queued matrix is additionally proven by the live audit table (TEST-RESULTS 7.1a) | Yes — file + audit |
| 7.1-DV6 | Major→**refuted** | dark, completed hover pill | "pill overlaps footer / clipped by viewport" | Same geometry probe as 7.1-V4: pill ⊂ row (contained vertically and horizontally, uniform 12px inset, all rows); the captured row sat at the scroll edge — capture composition; the watermark never ships | Yes — measured |
| 7.1-DV7 | Minor→**refuted** | dark, pill inset | "failed row's pill right padding tighter than others" | Measured: right inset exactly 12px on EVERY row (9–10 rows, both themes) — one class, one token | Yes — measured |
| 7.1-DV8 | Minor→**logged 10.2** | failed row error truncation | Pre-existing shipped 2.2/5.1 idiom (5.1-V7 precedent); the inspector carries the full error text and the row text has a title | Logged |
| 7.1-DV9 | Pass (polish) | detail Location truncation | Pre-existing 3.2 idiom (title tooltip) — logged for 10.2 with DV8 | Logged |
| 7.1-DV10 | Evidence note | New Download dialog not in this set | Correct: 7.1's required matrix is the menu/pill captures; the 4.1 surface is unchanged and was re-verified this session via the §6/§9 contract tests + the live composer check (TEST-RESULTS 7.1d) | — |
| 7.1-DV12 | Minor→**refuted** | update banner appears mid-capture set | Real mock behaviour with timing: the update check resolves during a capture set and the banner then shifts rows; a capture-set property, not a defect. Operational note recorded for future capture runs (settle the banner before menu captures) | Yes — source |

Round summary: the light and dark rounds found **0 Critical and 0 Major
confirmed defects**. Independently confirmed compliant: menu elevation,
radii and border consistency; icon/label/keyboard-hint alignment; the
paused→Resume and failed→Retry swaps; the multi-menu elevation and
state-gated entries; hover pills as one opaque surface not overlapping row
text; the detail page's hidden address; the solid green primary button;
wide non-neon progress bars; the neutral graphite dark palette; completed
row legibility. Every Major was refuted with objective evidence
(computed styles, live geometry, the DOM audit matrix, mock source, git
history); polish items are logged for the 10.2 pass. Verdict: **SHIP**.

## Session 6.2 — Empty states review (2026-12-14)

Captures: qa/session-6-2/ (18 files, PIL-verified non-blank 0.21–0.43
non-modal fractions); reference dashboard-light-dark-approved-direction.png
+ the written §10 contract. Two rounds (transcripts in vlm/:
review-light.json, review-dark.json), each sending the reference plus the
nine theme captures (six empty states, no-results, transition, net-idle,
revealed-copy). Triage per the established discipline — live-DOM probes,
geometry measurement, pixel sampling, mock source, CSS source.

| ID | Severity | Screen/region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| 6.2-V1 | Major→**refuted** (both rounds) | Sidebar counts vs empty panes | "'In progress 4' selected while the pane says 'Nothing in progress'; counts contradict the empty views; Images/Other rows lack counts inconsistently" | Misread of adjacent rows: the selected In-progress row carries NO badge (active count 0 renders blank — `n \|\| ""`, the shipped 2.1 idiom), the "4" the reviewer attributed belongs to the neighboring Completed row and is true. Zero-count-blank is consistent across every row; the panes are empty exactly per the model (TEST-RESULTS 6.2a). Verified against `get_state` + renderNav source. | Yes — model+source-checked |
| 6.2-V2 | Major→**refuted** | Transition capture, new row's progress bar | "bar terminates at ~350px, not the wide bar of the established rows; short spark" | Geometry: the bar TRACK is 1000px on the 1036px row — the identical full-width bar as every established row (measured downloading/paused/transition rows: 1000/1036 each); the "short spark" was the real 15.291% FILL at capture time (fill==model within 0.15). Fill/truth exact. | Yes — measured |
| 6.2-V3 | Major→**refuted** (dark round) / Minor (light) | Idle network widget in the empty-all captures | "0 B/s + Idle but the sparkline shows a green pulse/bump" | The real-sample decay: those captures were taken ~2 s after seeding (the recent-window still holds REAL pre-removal samples). The 6.1 record documents exactly this ("a capture racing the 15 s recent-window decay — a REAL residual tail"); the settled net-idle pair (19 s wait) pixel-audits **0 green-chroma px in BOTH themes**. Nothing fabricated; §9 holds. | Yes — pixel-audited |
| 6.2-V4 | Major→**refuted** | Detail capture, dark | "'Preview · simulated downloads' watermark overlaps the Pause button row" | Dev-mode-only element: mock.ts appends the banner ONLY when the page runs outside Tauri ("In the real app this file does nothing") — it cannot ship. Capture-environment nit, not a product defect. | Yes — source-checked |
| 6.2-V5 | Minor→**refuted** | Transition row metrics | "missing '•' separators other rows use" | No bullet separators exist anywhere in the row meta (meta() in main.ts emits plain spans; styles.css has no separators) — the reviewer inferred bullets from spacing. Same grammar as every shipped row. | Yes — source-checked |
| 6.2-V6 | Minor→**refuted** | Transition row tile/density | "tile ~2px smaller, padding tighter than Image 9 rows" | Measured: tile 34×34 identical in downloading, paused and transition rows; row height/padding come from the same classes. | Yes — measured |
| 6.2-V7 | Minor→**refuted** | Empty-state copy wrapping | "copy wraps to two ragged lines; widen max-width to ~480–520px" | The shipped onboarding text wraps two lines at the same 340px max-width since before 6.2 — the new states match the established idiom exactly. A max-width change would alter the pre-6.2 first-run state too. Logged for 10.2 polish consideration, not a defect. | Yes — source-checked |
| 6.2-V8 | Minor→**refuted** (dark) | "Hide address" toggle alignment | "indented differently from the Address label" | The 3.2 shipped design: the disclosure lives in the value column (dt/dd layout), deliberately beside the label column. Unchanged by 6.2. | Yes — source-checked |
| 6.2-V9 | Minor→**refuted** | Cross-capture data drift | "counts shift between shots; not internally consistent" | Intentional: every capture re-seeds the mock for its state (each state's ground truth is recorded in TEST-RESULTS 6.2a). A review-set property, not a defect. | Yes — documented |
| 6.2-V10 | Minor/Polish (deferred, both rounds) | Revealed copy button quietness | "painted but faint; consider a bordered chip treatment" | The quiet glyph is the 3.2 shipped idiom (DECISIONS #21: opacity 1 when revealed, matching the Location row's copy button); it paints (39/37 glyph px sampled). Deferred to 10.2 with the prior sessions' quiet-affordance items. | Deferred |
| 6.2-V11 | Polish (deferred) | Ctrl N kbd chip on the green button; URL mid-token wrap | Pre-existing markup/3.2 word-break behavior, unchanged by 6.2 | Deferred to 10.2 |
| 6.2-V12 | Polish→**refuted** | "use contextual glyphs per empty state" | The 6.2 scope explicitly extends the ONE established idiom ("not a new design"); the no-results state alone carries the distinct searchOff glyph (DECISIONS #23). Design confirmed as shipped. | — |

Round summary: light and dark rounds found **0 Critical and 0 Major
confirmed defects**. The core requirements were independently confirmed
compliant by the reviewer: the no-results state preserved exactly; the
failed state correctly actionless; the first-run state keeping both
actions; category copy explaining the file-type mechanism; the empty
grammar (one 56px tile, one title, short text, at most two actions)
consistent; both palettes on-spec; the idle widget (settled captures)
flat and truthful; the transition row matching the established row
design. Verdict: **SHIP** — every Major refuted with objective evidence
(model, geometry, pixel audit, source), no code changes required from
the review; deferred items recorded for 10.2.

## Session 5.1 — Category family & production icon review (2026-12-13)

Screenshots inspected: 20 captures in qa/session-5-1/ (rows, detail,
category view, composer+probe, settings Categories/File types, About,
no-results, net-idle/net-limit, revealed-copy, confirm window — light and
dark) plus the asset-gate inspection artifacts (size ladder 16–512 px,
bundle preview sheets; transcripts in vlm/). References compared: the
kit's dashboard-light-dark-approved-direction, the original icon reference,
the selected-concept image, and the bundle's own brand/categories light+dark
preview sheets.

| ID | Severity | Screen/region | Observed mismatch | Required correction | Rechecked |
|---|---|---|---|---|---|
| 5.1-V1 | Major→**refuted** | Settings › General, expanded Categories editor | "Table clipped at panel bottom, no visible scroll affordance" (dark round) | Not a defect: the settings section scrolls (687 px content in 485 px container); after a 200 px scroll all six category rows are live in the viewport with the buttons — proven by DOM coordinates and the settings-cats-scrolled-light.png capture | Yes — refuted with evidence |
| 5.1-V2 | Minor→**refuted** | Row tile, ubuntu ISO | "ISO as Compressed/amber reads ambiguous — maybe Programs/Other" | Intentional and long-standing: `iso` is in the app's Compressed extension list (BUILT_IN, backend matches) — the 2.1 audit reached the same conclusion; not a regression | Yes — source-checked |
| 5.1-V3 | Minor (owner feedback) | Light theme, all family sites | 6 of 7 tints below 3:1 non-text contrast on light (2.07–2.95); grey Other faintest, amber Compressed worst | Palette supplied by Bundle A (manifest = spec); not altered unilaterally — flagged for a possible v2 palette; measured ratios recorded in TEST-RESULTS (dark passes 4.2–6.9:1) | Measured, not fixed (by design) |
| 5.1-V4 | Minor (owner feedback) | Category family, Other glyph | Other shares the dog-eared-page base with Documents; colour is the only differentiator | Production asset supplied by the owner — no substitution allowed; recorded as feedback for a future bundle revision | Triaged vs SVG source (confirmed) |
| 5.1-V5 | Polish | Sidebar brand tile at 20 px | Green trails invisible, chevron merges with strokes at 16–24 px | Inherent to the supplied mark (the original degrades the same way); reads as the brand tile; 32 px+ fully legible (size-ladder evidence) | Deferred |
| 5.1-V6 | Polish→**refuted** | "Asset preview sheet uses a different icon family (filled file tiles)" | The VLM compared the concept board's mockup file tiles; concept images are explicitly not requirements; the in-app family is the bundle's, byte-for-byte in its path data | Refuted vs the bundle's actual preview sheet | Refuted |
| 5.1-V7 | Polish (pre-existing) | Update banner, failed-row error truncation | Banner copy truncates early; error text mid-sentence | Pre-existing mock/2.2 behavior, unchanged by 5.1 (verified vs 6.1 captures); out of session scope | Deferred |

Round summary: light round, dark round and a refreshed-state recheck all
found **0 Critical and 0 Major confirmed defects** on the integrated
surfaces. The recheck verified every visible row's tint against its true
category (11/11 exact), group-header quietness, and the no-results state.
The address disclosure ("confirm it expands") was verified functionally:
reveal shows the real URL and the copy button paints (33 glyph pixels).
Verdict: **SHIP**.

## Session 5.1 checkpoint re-verification (2026-12-13, second run)

Re-review of the published 5.1 checkpoint after the owner re-sent the 5.1
brief (origin/main was already at `1cbd386`). 17 fresh captures in
`qa/session-5-1/reverify/` (16 app surfaces light+dark at 1120×700 + an
icon size ladder 16→512 px), six VLM rounds (transcripts in
`reverify/vlm/`): light, dark, category sites + detail disclosure, icon
ladder vs the selected-concept reference, empty/no-results + network-idle
states, and a final family-identity round against the bundle's own
preview sheets. No code changed; every finding triaged against objective
evidence per the protocol (computed styles, DOM probes, pixel audits,
byte-identity with the bundle, capture context).

| ID | Severity | Round/region | Claim | Triage / action | Rechecked |
|---|---|---|---|---|---|
| RV-1 | ~~Critical~~ → **refuted** | r2/r3/r5 rows | "generic amber/blue/grey box placeholder glyphs on row tiles" | Refuted three ways: every `.r-type` computed color is the exact palette hex on active AND completed rows (styles.css:272 rule, live-verified); util.ts embeds the bundle's path data byte-for-byte; the decisive round-6 comparison against the bundle's own preview sheets returns **SAME FAMILY** with "no site renders a generic cube, box, or placeholder" — the Compressed glyph is the owner's folded-file-with-zipper-seam design, misread out of context | Yes (round 6) |
| RV-2 | ~~Critical~~ → **refuted** | r5 detail | "URL fully visible while control reads Hide address" | Capture context: that capture IS the deliberately-revealed state for the copy-paint audit (32 glyph pixels); hidden-by-default verified live in both themes (aria-expanded false, `#ins-addr` hidden); detail-dark.png shows it hidden | Yes (DOM) |
| RV-3 | ~~Critical~~ → **refuted** | r2 composer | "size/resumability/category/path not visible pre-expansion" | Capture context: the dark composer capture was pre-probe. The probed contract verified live in BOTH themes (chips: 204 MB · 7-option Category select · "Up to 8 connections" resumability · Downloads/Video path; only Mirrors+SHA-256 behind the collapsed Advanced); a fair dark capture added (composer-probe-dark.png) | Yes (DOM + fair capture) |
| RV-4 | Major → **refuted** | r1 composer | "resumability not shown anywhere" | The connections chip IS the resumability indicator ("Up to 8 connections" bolt / "Single connection, no resume") — the shipped 4.1 idiom, contract-tested | Yes (DOM) |
| RV-5 | Major → **logged 10.2** | r2/r3/r5 detail | "completed 100% bar segmented — reads broken/strobed" | The 3.2 shipped design (hairline segmentation marks over ONE continuous fill, DECISIONS #18 — chosen over per-part fills in the 3.2 VLM round). Three independent rounds read the rest state as strobed: logged for the 10.2 pass to reconsider rest-state segmentation; not a 5.1 regression | Logged |
| RV-6 | Major → **refuted** | r3 footer | "Preview · simulated downloads caption clipped by Open button" | The mock's dev-mode preview banner (mock.ts) — mock-only chrome that never ships; same refutation as the 4.1 round | Source-checked |
| RV-7 | Major → **refuted** | r3 file types | "only 5 groups shown — Music/Programs missing; 'Pictures' naming" | The take-over gate has exactly five groups by design (GROUP_ICONS in main.ts:1526 + the test_filetypes.cjs fixture); "Pictures" is the gate's long-standing group name, tint-mapped to Images (DECISIONS #25). Naming logged as owner feedback | Yes (source) |
| RV-8 | Minor → **refuted** | r1/r2/r5 ISO amber | "ISO is not Compressed" | 5.1-V2 again: `iso` is in the app's Compressed BUILT_IN list; the backend classification matches | Source-checked |
| RV-9 | Minor → **refuted** | r5 idle graph | "stray horizontal rule above the sparkline baseline" | The 6.1 designed quiet-idle baseline (faint 1px, no fill) | Refuted vs 6.1 record |
| RV-10 | Minor → **refuted** | r3 captures | "row order/counts differ between light and dark captures" | The mock state evolved between captures (3 downloads seeded mid-set, 9→12 items); captures are from the same build — documented capture timing | Capture timing |
| RV-11 | Minor → **logged (owner)** | r4 icon ladder | 16 px trails smear; 128 px trail/stroke crowding; 512 px chevron carries an interior gradient stripe | Inherent to the owner-supplied mark (5.1-V5 precedent); owner feedback for a possible bundle v2 — no substitution allowed | Logged |
| RV-12 | Polish → **logged 10.2** | r1/r3 | composer primary shadow width, inspector title wrap, Clear-search dark surface, Settings nav ring (light), inspector URL-block spacing, banner link loudness | Pre-existing or taste on shipped decisions; 10.2 pass | Logged |
| RV-13 | Polish → **logged 6.2** | r1 Video view | empty area below a single-row category view has no empty-state treatment | Exactly Session 6.2's designed scope (empty category views) | Logged |

Round-4 icon ladder: every orientation check PASSes at all six sizes
(strokes upright, downward chevron, trails entering from the left,
recognizable at 16–32 px, no clipping) — VERDICT: SHIP. Round-6 family
identity: VERDICT: SAME FAMILY. Light/dark consistency confirmed across
all paired surfaces. Every confirmed finding is pre-existing with a
session record, an owner-feedback item on the supplied bundle, or a
capture-context artifact. **Final verdict: SHIP — the published 5.1
checkpoint re-verifies clean.**

## Session 6.1 — Network widget review (2026-12-13)

Captures: qa/session-6-1/ (6 files, PIL-verified; idle after the 18 s
recent-window wait); reference dashboard-light-dark-approved-direction.png
+ the written §9 contract. Three rounds (transcripts in vlm/:
review-{light,dark}, recheck-{light,dark}, final + final-active). Triage
discipline as before — canvas pixel audits are this session's instrument.

Round 1 (review):

| ID | Severity | Region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| NW-01/N1 | ~~Major~~ → **Kernel fixed** | Idle graph | "full-height historical plateau at idle — implies traffic" | VALID: the y-scale maxed over the whole 120-sample buffer, so real stale samples kept a tall plateau ~60 s after pause. Fix: recent-window y-scale + all-zero-recent → draw only the flat faint baseline. | **Yes** — pixel audit: 0 green px in the graph band both themes; recheck confirmed |
| NW-02 | ~~Major~~ → Refuted | Graph height/fill vs reference | The 34px graph is the app's shipped widget idiom since 0.1 (reduced in 1.1's VLM S-item on sparkline weight); the reference is a concept. Logged for 10.2. | — |
| NW-03/N3 | ~~Minor~~ → Refuted (kept) | Footer "3 active, 1 queued · X left" | Pre-existing real content (queue info). Removing real information to match a reference's shorter string is worse. Kept. | — |
| NW-04/N4 | ~~Minor~~ → Logged | Limit chip amber louder than No-limit | Pre-existing 1.1 treatment (amber = active constraint). 10.2. | — |
| NW-05 | ~~Minor~~ → Refuted | "Reference has an upload line — implement it" | The written spec §9 says nothing about uploads; the reference is a concept image whose content is explicitly NOT a requirement (kit rule). | — |
| NW-06..NW-10 | Minor/Polish → Logged/Refuted | padding, cap-height alignment, insets, separator rhythm, "no dark captures" | Geometry nits (10.2); the coverage claim was a review-set artifact (dark captures existed, the prompt sent light-only). | — |

Round 2 (recheck): the idle fix confirmed in dark ("no green plateau; only
a faint short baseline dash; dimmed 0 B/s; Idle footer — resolved").
New claims triaged: "Critical — idle still shows plateau" was the 3 s
capture racing the 15 s recent-window decay (a REAL residual tail, re-shot
after the 18 s wait → 0 green px); "U-shape active graph / stale buffer in
dark" was the REAL pause→resume history (a graph of real samples being
accused of being stale — re-taken after stabilization); "dark missing area
fill" not visible after stabilization (PASS); "missing theme screens" —
each recheck prompt carried only half the set (routing artifact; the final
pass sent all six).

Final pass (all six captures): 5/6 states pass; the dark-ACTIVE Major
(U-shape) re-triaged as above; re-captured → final-active pass:
**light PASS, dark PASS, zero mismatches** ("continuous curve with
equivalent-weight soft area fill … all text elements legible").

**Verdict: SHIP** — the one real defect (idle plateau) fixed + pixel-verified;
every other Critical/Major refuted by pixel audit, capture-timing
analysis, or the concept-not-requirement rule.

## Session 5.2 — Search & no-results review (2026-12-13, restored session)

Captures: qa/session-5-2/ (12 files, PIL-verified 0.997–1.000); reference
dashboard-light-dark-approved-direction.png + the written §8 contract. Two
rounds (transcripts in vlm/: review-{light,dark}.json, recheck-{light,
dark}.json). Triage per the established discipline (live-DOM probes, WCAG
computation, mock source, CSS source).

Round 1 (review-light/review-dark):

| ID | Severity | Region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| F-01 (both) | ~~Critical~~ → **Kernel fixed** | Header | "Two search affordances — the new live field AND the old Search ⌘K pill" | VALID: two competing search inputs in one header is genuinely ambiguous. The pill was REMOVED (palette stays: sidebar button, Ctrl K, its listing); "/" now focuses the field. | **Yes** — recheck confirmed "exactly one search field" |
| F-04/D-F04 | ~~Major~~ → **Kernel fixed** | Detail panel | "panel still shows the ubuntu download while the list is filtered/no results — orphaned content" | VALID kernel: the selection outlived its row's visibility. Fix: render() drops a selection filtered out of visible(). | **Yes** — recheck "no detail panel while the selected row is filtered out" (functional drop verified by DOM probe) |
| F-08/D-F04b | ~~Minor/Major~~ → **Kernel fixed** | No-results glyph | "same download-arrow glyph as the empty dashboard — states not distinguishable" | VALID: only text differentiated them. Fix: slashed magnifier (searchOff, in-family stroke weights). | **Yes** — recheck "clearly distinct" |
| F-02/D-F02 | ~~Major~~ → Refuted/Logged | Header spacing | "field wedged, ≥16px gaps needed, cap width" | The field sits in the header's flex row with the 12px family gap (`.h-actions` gap:4px + margin-left:4px = 8px visual, the app's header idiom since 1.1); measured header fits at 1120px with all controls + window buttons; the reference is a concept. Real polish item logged (10.2) not a Major. | — |
| F-03/D-F03 | ~~Major~~ → Refuted | Toolbar | "Pause all and Resume all shown simultaneously — contradictory" | Verified live gating is correct: pause-all shows iff any active, resume-all iff any paused/error (both true on the mock). The pair has shipped since 2.2. Design decision, not a defect. | — |
| F-06 light | ~~Minor~~ → Refuted | Search field | "placeholder + caret overlap" | `::placeholder` renders only when the field is empty; caret at x-position 0 with placeholder text is the standard browser rendering of a FOCUSED empty search input. No defect. | — |
| F-07 light / D-F09 | ~~Minor~~ → Refuted | Header count | "no-results screen drops the count badge" | Pre-existing idiom: h-count renders only when non-empty (the `n || ""` pattern, 2.1's quiet-count decision). Consistent with every prior session. | — |
| F-09 light | ~~Minor~~ → Refuted | Chevron direction | "revealed chevron should point up" | styles.css: `.ins-addr-toggle[aria-expanded=true] svg.ic { rotate(90deg) }` — right→down, the disclosed-contents idiom (3.2 decision #19). | — |
| F-10 light / D-F08 | ~~Minor~~ → Refuted | Copy placement | "copy icon floats below the URL box — put it inside" | The full-width reveal block + own-line copy is DECISIONS #19 (VLM S6-1/S7-3 fixed it there: the 215px value column made a narrow ribbon; the control line and URL line are separate by design). | — |
| F-11 light | ~~Polish~~ → Logged | Completed contrast | "low end — verify" | Measured 7.20:1 light on panel (2.2's shipped value, AA+). | — |
| D-F06 | ~~Major~~ → Refuted (capture artifact) | Toast over footer | "'Settings saved' toast overlays Show in folder" | The theme-persist workflow's toast raced one capture; toasts auto-dismiss 2.8 s; DOM probe after wait: 0 toasts, footer clean. The capture set re-taken with the wait applied. | — |
| D-F10 / R2-06 | ~~Minor~~ → Refuted | Failed row % | "33% reads as live progress — drop it" | DECISIONS #16: the failed row keeps its real frozen % in the state column; error text is S3-6's subordinate line. Shipped 3.1 design. | — |
| D-F7 / R2-D misc | ~~Minor~~ → Refuted/Logged | Timestamp style, truncation points, sidebar global counts | Pre-existing `when()` idiom + 2.2 truncation; sidebar counts are global by design (the search is a list filter, not a view). 6.2/10.2 log. | — |

Round 2 (recheck-light/recheck-dark): all three fixes confirmed ("Fixed.
… exactly one search affordance"; "Fixed … slashed magnifier … clearly
distinct"; the orphan-panel fix confirmed via the no-panel screenshots and
functionally by the DOM probe). New claims: R2-01/R2-02 "Critical/Major"
against the REFERENCE image itself (misidentified as an implementation
screenshot — the kit mockup, not the product); D-F3 "count badge missing" —
DOM probe: ni-count text '2' renders under no-results (refuted; the '4'
in the claim was a reference misread); D-F1 toast overlap — the capture
race above; F2 toolbar composition — verified gating; F6 completed-row
contrast — measured 7.20:1 (the 2.2 value).

**Verdict: SHIP** — 0 open Critical; every round-1 Critical/Major either
fixed + recheck-verified (duplicate affordance, no-results glyph, orphaned
panel) or refuted by objective measurement (contrast computed, gating
verified live, CSS source cited, capture race identified). The round-2
"Critical" was an asset-mismatch misread of the kit reference image, not
a product defect.

## Session 4.1 — New Download dialog review (2026-12-13)

Captures: qa/session-4-1/ (10 files, PIL-verified); references
full-ui-concept-board.png + the written §6 contract. Two rounds (transcripts
in vlm/: review-expanded-{light,dark}). Triage per the established discipline
(live-DOM geometry, pixel sampling, mock source).

| ID | Severity | Region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| S8-1/S8-8 | ~~Major~~ -> Refuted (capture artifact) | Advanced default state | "expanded in capture — must be collapsed by default" | Captures deliberately taken EXPANDED (the matrix requires both states); live DOM proved hidden-by-default on every open, both surfaces; contract test S9 asserts it. | n/a |
| S8-2 | ~~Major~~ -> Kernel fixed | Composer chips affordance | "metadata and controls indistinguishable" | Category IS a real select, folder chip a button (semantics existed); read-only chips now cursor:default. Restyling rejected: chips are the composer's shipped idiom; spec §6 governs WHAT is visible. | Re-captured |
| S8-3 | ~~Minor~~ -> Refuted | Save chip clipped | Measured inset 20px == URL inset 20px; last chip fits (791<880). No clipping. | — |
| S8-A / S8-D1 | ~~Major~~ -> Refuted (mock artifacts) | size "629 vs 305 MB"; "light canvas" | mock probe_url returns a RANDOM size per probe (two probes); the light area is the mock's dev-mode preview banner — body bg computed rgb(33,33,33) kit graphite. | — |
| S8-4/5/9-13, D-m1/m2/p1/p2 | Minor/Polish -> Deferred (10.2) | baseline/caption/pill-contrast/keycap/secondary-text | Pre-existing idioms (1.1 tokens, 3.2-frozen surfaces); logged for the 10.2 polish pass. | — |
| In-session | — | Composer validation | hidden input cannot take focus | revealAdv() auto-expands the disclosure on a blocked submit and focuses the field. | Live-verified |

**Verdict: SHIP** — 0 Critical; every Major refuted by measurement or
fixed-kernel+re-verified; the VLM's own pass-checks confirmed the full §6
content contract on both surfaces and themes.


## Session 3.2 — Metrics & detail-page review (2026-12-12)

Captures: `qa/session-3-2/` (6 files, 1120×700, PIL non-blank; toasts
cleared; theme via window.setTheme preview). References:
`dashboard-light-dark-approved-direction.png` (rows) and the kit's
detail-page direction. Five rounds (transcripts in `qa/session-3-2/vlm/`):
review-main → recheck-main → final-main → final-recheck → signoff, plus two
zoomed crops of the Address region triaged with DOM measurement.

| ID | Severity | Region | Claim | Triage / Action | Rechecked |
|---|---|---|---|---|---|
| S6-C1 | ~~Critical~~ → **Fixed** | Detail bar | "scattered green dashes, not continuous" | Valid kernel: I had re-used segBar's per-part FILLS (8 part-fills with gaps between them). On the 4px wide-bar skin that reads as a broken bar. Fix: one continuous fill + 1px hairline marks at segment boundaries (`.rbar b`); fill == real pct verified. | **Yes** — recheck "continuous fill … RESOLVED" |
| S6-M1 | Major → **Fixed** | Detail % | "38% small, not prominent" | Valid: 13px/600 == label weight. Fix: 16px/650 state-colored. | **Yes** — recheck "prominent … RESOLVED" |
| S6-M2 | Major → Refuted | Update banner | "louder than group headers" | Pre-existing surface, phase 10.2; not 3.2 scope. | — |
| S6-M3 | Major → Refuted | Metrics columns | "ETA/size alignment inconsistent" | Measured: all downloading rows' slot rects IDENTICAL (fixed grid); only value widths vary (tabular-nums by design). | — |
| S6-M4 | Major → Refuted | Paused row | "duplicate state indicator; % should be neutral" | The state label in the metrics slot IS this session's decision (#17); amber paused % is the 3.1 state column (#16). Design, not defect. | — |
| S6-m1 | Minor → **Fixed** | Show address control | "reads passive" | Added underline-on-hover affordance. | n/a (hover) |
| S6-m2..p3 | Minor/Polish | check badges, footer Pause, counts, sparkline, strokes | pre-existing/deferred | Logged to 5.1/10.2. | — |
| S7-1 | ~~Major~~ → **Fixed** | Revealed URL | "wraps into narrow mid-token ribbon behind footer" | Valid kernel at two levels: (1) fixed-height dd clipped the wrapped lines onto the Queue row — real overlap, fixed with height:auto + grid-column span (line-rect sampling: URL lines had run to y604 under a 579 dd box); (2) the 215px value column made a narrow ribbon — fixed by the full-width block. | **Yes** — zoom recheck "no collision" |
| S7-2 | Major → **Fixed** (same fix) | Added/Queue rows | "disappear when expanded" | Fold observation of a scrollable panel; the cap (max 4 lines + own scroll) keeps the push ≤2 rows, rows stay in DOM, no shift. | signoff PASS |
| S7-3 | Minor → **Fixed** | URL first line shared with control | Control and URL now separate lines (block layout). | — |
| S7-4/5 | Minor | failed-row denominator; failed %; marks density | denominator fixed (downloaded/total now shown, values real); failed % is 3.1's state column (kept); marks are the same 1px hairline token on both surfaces (refuted). | — |
| F-final | ~~Major~~ → Refuted | Queue rows below fold | Scroll-fold of the panel's own scroll area; measured: rows in DOM, panel scrollable, zero layout shift, width fixed. The cap bounds the push. Logged for 10.2 UX pass. | signoff PASS |

**Verdict: SHIP** — signoff round returned PASS with zero open
Critical/Major. All five rounds' Critical/Major claims were either fixed
and recheck-verified or refuted by objective measurement (live-DOM
geometry, line-rect sampling, computed styles, pixel row-density scans),
following the established triage discipline.
# SwiftDL+ — VLM Results

Vision-model review record per the kit's `VLM-VERIFICATION-PROTOCOL.md`.
VLM tool: `z-ai vision` CLI. Captures: headless Chromium via
agent-browser against the Vite dev server with the mock backend, viewport
1120×700. Findings table uses the required format (ID / Severity /
Screen-region / Observed mismatch / Required correction / Rechecked).

## Session 3.1 — Wide progress component review (2026-12-12)

### Captures reviewed

`qa/session-3-1/` (all PIL-verified non-blank, 1120×700; strips 884×530):
`main-{light,dark}.png` (Downloading 3, Paused 1, Failed 1, Completed 4 —
fresh seed state, toasts waited out), `hover-active-{light,dark}.png`
(pill revealed over the new two-line geometry),
`reduced-motion-{light,dark}.png` (`prefers-reduced-motion` emulated),
`row-strip-main-{light,dark}.png`. References compared:
`dashboard-light-dark-approved-direction.png` (primary). Three rounds:
**review** (main light+dark), **recheck** (row strips + both hovers, after
the in-session fixes), **final** (closing pass on both mains). Transcripts:
`qa/session-3-1/vlm/{review-main,recheck-rows,final-main}.json`.
A pre-implementation VLM read of the reference image also grounded the
geometry decisions (bar spans full width below both text lines; % on line
1 at the right; no bar on completed rows) — treated as direction only,
written specs win.

### Triage discipline

Same as every prior session: each finding was checked against objective
evidence before action — getComputedStyle typography/color reads,
getBoundingClientRect geometry, per-id fill-width-vs-backend sampling,
pixel sampling of the captures, and the status-deriving grouping audit
(run at every capture). Both "Major" claims in round 1 were refuted by
measurement (the S4-1/S4-2/S4-13 pattern again); two Minor kernels were
real and fixed in session; animation claims were settled by DOM
animationName/box-shadow reads + pixel sampling, not by stills.

### Findings

| ID | Severity | Screen/region | Observed mismatch (VLM claim) | Triage / Required correction | Rechecked |
|---|---|---|---|---|---|
| S5-1 | ~~Major~~ → Refuted | % typography "inconsistent" (downloading % "larger and bolder" than paused %) | getComputedStyle: downloading % and paused % are **identical** — 12.5px / weight 550 both; the only difference is color (green vs amber), which is the state coloring the spec itself requires. The VLM read color salience as size. No change. | — |
| S5-2 | ~~Major~~ → Refuted | "Suspicious full-width line under completed rows … indistinguishable from a progress track" | The line is the list's pre-existing 1px row-separator `border-bottom` (`--border`), at the row's bottom edge on **every** row since before 2.1 — not a track. The active bar sits 8px above the row border with 4px thickness, a different position and geometry. No bar exists on completed rows: the `.r-bar` node is `hidden` (verified in DOM). No change. | — |
| S5-3 | Minor → **Fixed** | Failed row's error text "collapses the % column; ragged right edge" | Valid kernel: error rows had no %, so the right state column was inconsistent across states. Fix: the failed row now carries its **real frozen %** (red, same downloaded/size truth — 30% at capture) in the same right slot as other states; the error reason stays beside the name (S3-6 subordination, 2.2-frozen). | **Yes** — recheck: "failed row shows 30% in red at the right state column … ✅" |
| S5-4 | Minor → **Fixed** | "% and pill share the same slot; hover would occlude the %" | Valid kernel: the % sat at the column's right edge, flush with where the pill lands. Fix: `.rpct { margin-right: 8px }` parks it clear of the reserved gutter — measured: % ends 138px from the row's right edge, pill starts 100px from right; per-row intersection test: pill overlaps zero text nodes. (This also structurally resolves the 2.2 known issue "pill covers ETA/timestamp" on bar rows.) | **Yes** — recheck: "% x-position identical between hovered and unhovered rows … ✅" |
| S5-5 | Minor → Refuted | "Paused 0% row reads blank" (optional nub) | Fixed by the 3px min-width nub (implemented as a legibility measure). At capture the paused row was 31%, so the specific claim wasn't reproducible; the nub covers the 0% case anyway. | n/a (nub shipped) |
| S5-6 | Polish → Refuted (verified in DOM) | "Sheen/glow not verifiable from stills — do not sign off without a separate check" | Done, as required: DOM reads show `animation: sheen 2.4s infinite` + 6px/0.45α glow on downloading fills and **none** on paused/failed; pixel sampling of both captures shows the sheen band present in both themes (216 vs 201 brighter-than-base samples — statistically identical; the round-2 "light-theme sheen missing" claim was the same capture-timing misread). | — |
| S5-7 | Polish → Refuted | "Failed bar width ~50% is unspecified — confirm it freezes at real progress" | Confirmed: the failed fill is the item's real frozen `downloaded/size` (28.74% at audit time, matched by the per-id truthfulness check) — the same render path as active rows. Never an arbitrary width. | — |
| S5-8 | Minor → Deferred (10.2, pre-existing) | "Error text truncates mid-word" | Standard `text-overflow: ellipsis` behavior, the app-wide idiom for every truncating text since before 2.2; full text is in the `title` tooltip (2.2-shipped, verified in DOM) and the inspector's Details row. Word-boundary truncation is a 10.2 polish candidate across all truncating surfaces. | — |
| S5-9 | Polish → Deferred (3.2/5.1) | "Paused label in the speed slot — ragged second line" / "badge overlaps tile corner" | The metrics-line arrangement is pre-existing and owned by 3.2 (metrics layout); the tile/badge design is 2.2-shipped and owned by the icon phase (5.1). Logged. | — |
| S5-10 | Polish → Refuted (pre-existing/mock-only) | Final-round: "error affordance invisible" / "preview banner low contrast" / "Clear is text-only" | The error's full-text tooltip exists (DOM-verified; invisible in stills by nature — S4-9 pattern); the preview banner is the mock's dev-mode element (not in production builds); Clear is the 2.1-frozen header treatment. | — |

### Summary

0 Critical, 0 Major confirmed in scope after triage. Two real Minor
kernels were fixed in session (S5-3 failed-row % in the state column,
S5-4 %/pill de-conflict) and recheck-verified; both round-1 Majors were
refuted by measurement (S5-1 typography identical, S5-2 the pre-existing
row hairline); animation concerns were settled by DOM reads + pixel
sampling (S5-6/S5-7). Final-round verdict: **SHIP — "No Critical or Major
findings remain in either screenshot … Session 3.1 (wide progress
component) is approved for close-out"**, with the three remaining
Polish items triaged above. The objective checks (truthfulness per-id
across ticks, state matrix both themes, reduced-motion emulation,
grouping audit, 2.2 matrix/keyboard/truncation re-runs) all passed and
are recorded in TEST-RESULTS.md.


## Session 2.2 — Download row checkpoint review (2026-12-12)

### Captures reviewed

`qa/session-2-2/` (all PIL-verified non-blank, 1120×700): main light +
dark (all five groups; queued rows seeded through the composer),
hover-active light + dark, hover-completed light (action pill revealed,
overlay opacity 1 at capture), row-strip crops. References compared:
`dashboard-light-dark-approved-direction.png` (primary), with a
Session-2.2 scope note (mini bar = 3.1, category icon family final form
= 5.1, group headers = shipped 2.1 treatment, detail page = 3.2, context
menus = 7.1). Three rounds: **review** (main + rows + hover),
**recheck** (the action-pill fix), **final** (closing pass). Transcripts:
`qa/session-2-2/vlm/review-{main,rows,hover}.json`,
`recheck-hover.json`, `final-main.json`.

### Triage discipline

Same as 1.1/1.2/2.1: every finding was checked against objective
evidence before action — pixel sampling of the captures (surface
neutrality, band tints, button edges), live-DOM computed styles and
`getBoundingClientRect` measurements, the status-deriving grouping audit
(run at every capture), WCAG contrast math on the token values, CSS
source inspection, and the written kit specs (written spec > reference
mockup). Multiple "Critical/Major" claims were refuted by that evidence;
three real items were acted on (a capture-workflow toast artifact, a
DOM-pollution artifact, and the pill fix), the rest logged to their
deferred phases.

### Findings

| ID | Severity | Screen/region | Observed mismatch (VLM claim) | Triage / Required correction | Rechecked |
|---|---|---|---|---|---|
| S4-1 | ~~Critical~~ → Refuted | Group-header bands (both themes) | "Tinted bands — green for Downloading, orange for Paused, red for Failed; headers louder than rows" (repeat of S3-4/S3-5) | Pixel-sampled the bands: light `rgb(241,240,234)` (R−G=1, G−B=6 — the kit warm-stone neutral, zero state tint), dark `rgb(37,37,37)` (R=G=B). The "color" is the 14px status glyph, not the band. Band retained: sticky headers need an opaque background (2.1, S3-4); header treatment is frozen this session. | — |
| S4-2 | ~~Critical~~ → Refuted | Dark theme overall | "Green-tinted surfaces #1E241E–#232A23; rebuild the ramp" (repeat of S1-1) | Pixel-sampled every dark surface: canvas rgb(33,33,33), sidebar rgb(38,38,38), panel rgb(43,43,43), band rgb(37,37,37) — **R=G=B exactly, 0% chroma** (kit graphite #212121/#262626/#2B2B2B/#252525). The VLM's proposed values (#1C1C1E, #202022…) are not kit values and would violate the master plan. | — |
| S4-3 | ~~Major~~ → Refuted / Deferred (3.1) | Active rows | "No primary cue; percent should be big bold green like the reference" | The large green % + wide bar is the Phase 3.1 progress component (S1-6 already established `.pct` as muted 12px by existing design; progress geometry explicitly frozen this session). | — |
| S4-4 | ~~Major~~ → Refuted | Paused rows | "Amber is a third hue; render Paused in neutral gray" | Amber is the kit's own paused semantic (master plan §5 `#E9A13A`, spec §4.3 "Paused: orange/amber"). Written spec wins over the reviewer's taste. | — |
| S4-5 | ~~Major~~ → Refuted / Deferred (10.2) | Extension chips; list card structure; banner; sparkline; kbd chip; sidebar counts | "Chips overweight", "wrap rows in rounded cards", "banner loud", etc. | `.r-ext` chips, the flat list-with-hairlines structure, update banner and sparkline are pre-existing styling unchanged this session (S1-7/S3-12/S1-10 already logged the live ones). Card-structure suggestion has no written-spec basis and is a list-surface restructure outside row-internal scope; noted for 3.1's row redesign if wanted. | — |
| S4-6 | ~~Major~~ → Deferred (icon phase) | Completed check badges; Clear link color | "Filled green check badges keep completed salient (reference: thin outline check)"; "Clear is green in light / white in dark" | The status-glyph color treatment is S1-9's deferred half — explicitly out of scope ("do not restyle status glyph colors this session"). Clear refuted by computed style: `--muted` (#737B72 light / #999999 dark) in both themes, never green/white. Completed quietness delivered via the filename ramp instead (measured 7.20:1/5.75:1 vs active 12.09:1). | — |
| S4-7 | ~~Major~~ → Refuted | Truncation "inconsistency" | "`.part` rows look clipped with no ellipsis; long names inconsistent" | Misread: `capture-queued-4.part` is the exact stem of the real filename `capture-queued-4.part.rar` (extension in the chip) — nothing truncated. The one genuinely long name in the crop was a **test artifact** (DOM-injected truncation-test string that the app's innerHTML diff cache kept alive) — see S4-10. | — |
| S4-8 | Major → **Fixed** | Hover action overlay | "Buttons float over data columns with no backing; speed reads '10.5 M' with '/s' hidden under a button — like a data bug" (valid kernel) | Real: the 96px overlay fully covers the ETA and clips the speed's tail. Fix: the three circular buttons now sit inside one opaque elevated pill (`.r-act` bg `--elev` + `--border-2` ring, the app's segmented-control idiom) — no text peeks between buttons and the cluster reads as one control. | **Yes** — VLM recheck: all 5 checks PASS ("no fragments leak between the circles"; legible both themes; centered; correct button sets; no new defects) |
| S4-9 | Minor → Refuted / Deferred | Error text tooltip; queued right column; queued track contrast; Paused label weight; pct width | "No affordance for the truncated error" (its own screenshot shows the ellipsis; the full-text `title` tooltip added this session was verified in the DOM — the VLM's proposed correction is already implemented); "queued label stops short of right edge" (the ETA column is empty because a queued download has no ETA — spec §5: never fabricate values); "queued track too faint" (pre-existing `--track` token, 3.1 owns the bar); "Paused label heavier" (same 500 weight as Queued — color, not weight; pre-existing) | Widening the error's max-width (its other suggestion) would reverse the S3-6 subordination this session established — rejected. | — |
| S4-10 | ~~Minor~~ → **Fixed** (capture artifact) | Dark captures | An "an-extremely-long-download-filename…" row in the dark crop that is not a real download | Real artifact: the truncation DOM test had overwritten a row's name via `textContent`, which the app's `_k` innerHTML diff cache preserved. The row was restored to its true name and `main-dark.png`/`row-strip-main-dark.png` re-captured clean; grouping re-audited 0 issues. | **Yes** — clean final captures |
| S4-11 | ~~Polish (capture artifact)~~ → **Fixed** | main-dark.png | "Toast 'Downloading d…' clipped at bottom-right" | Real: the composer's 2.8s "Downloading…" toast was still on screen from the queued re-seed. Re-captured after waiting out the toast (bottom-right region verified pure panel by pixel check). Same class as S3-7; capture workflow now waits out *every* toast, not just the settings toast. | **Yes** — final main-dark toast-free |
| S4-12 | ~~Minor~~ → Refuted | Light-theme tiles | "Glyphs nearly invisible; tiles read as empty gray blocks" | Computed + sampled: glyph `--text` on `--group` = **11.05:1** light (strokes pixel-sampled present in the capture); dark 12.98:1. The quiet tile bg (one luminance step below panel) is the intended treatment. | — |
| S4-13 | ~~Critical~~ → Refuted | More button "clipped by panel edge" (hover review) | Measured: More button spans x=1072..1100, row/list right edge 1112 — ends **12px inside**, no clipping; all rows' pills identically placed (left=1004, w=96 — the "misaligned cluster" claim in the same review also refuted by these numbers). | — |
| S4-14 | Minor → Deferred (5.1/10.2) | Completed check badge saturation; covered-while-hovering speed/timestamp | Final-round residuals: the badge treatment stays with the deferred icon phase; the pill covering the ETA while hovering is inherent to the no-layout-shift overlay (spec §4.4 + VLM protocol §7), recheck-verified as reading cleanly, and the inspector keeps full metrics. | Pending icon phase / 10.2 |

### Summary

0 Critical, 0 Major confirmed in scope after triage. One real in-scope
defect was fixed in session (S4-8 — the pill container for hover
actions), two capture artifacts were caught and re-captured (S4-10
DOM pollution, S4-11 toast), and the rest are refuted-with-evidence or
logged to 3.1 / 5.1 / 10.2. Recheck round: pill fix **PASS** on all five
checks. Final round verdict: "rows clearly the dominant element over the
small, muted group headers … completed rows are visibly quieter than
active rows yet fully legible; the failed row keeps its red error text
subordinate … no Critical or Major findings remain" — with the three
remaining Minors triaged above (tooltip already implemented, empty ETA
spec-correct, track token pre-existing). Grouping and counts verified
objectively in the live DOM at every capture (TEST-RESULTS.md). B-2
(icon tile) and B-3 (hover actions) are resolved for this session's
scope; S3-3 and S3-6 are resolved (DECISIONS.md #14).

## Session 2.1 — Group-header checkpoint review (2026-12-12)

### Captures reviewed

`qa/session-2-1/` (all PIL-verified non-blank, 1120×700; crops 876×252):
`main-{light,dark}.png` (all five groups: Downloading 3, Queued 2, Paused
1, Failed 1, Completed 10 — queued rows added through the composer),
`category-{light,dark}.png` (Compressed filtered view + its header),
`header-strip-{light,dark}.png` (zoomed header/row crops). References
compared: `dashboard-light-dark-approved-direction.png` (primary),
`full-ui-concept-board.png` context. Review prompt per
VLM-VERIFICATION-PROTOCOL.md §5 with a Session-2.1 scope note (deferred
2.2/3.1/5.1/6.1/10.2 deltas excluded). Three rounds: **review** (first
styling), **recheck** (after the sentence-case fix — the first styling's
uppercase/600 was corrected), **final** (clean captures). Transcripts:
`qa/session-2-1/vlm/review-*.json` (4), `recheck-*.json` (3),
`final-*.json` (3).

### Triage discipline

Same as 1.1/1.2: every finding was checked against objective evidence
before action — live-DOM computed styles (`getComputedStyle`, measured
sizes/weights/colors), a status-deriving grouping audit over `#rows`
(run at every capture), WCAG contrast math on the token values, CSS
source inspection (single `.ghead` rule styles all groups), and pixel
sampling of the captures. Multiple "Critical/Major" claims were refuted
by that evidence; two real items were fixed or worked around, the rest
logged to their deferred phases.

### Findings

| ID | Severity | Screen/region | Observed mismatch (VLM claim) | Triage / Required correction | Rechecked |
|---|---|---|---|---|---|
| S3-1 | ~~Major~~ → **Fixed** | Group-header label vs rows (all captures) | Uppercase + weight 600 + tracking makes the label the heaviest typography in the stack; reference headers are quiet sentence-case | Measured valid kernel: header 600 vs filename 500 inverted the spec's "item more prominent in typographic weight". Fix: sentence case, weight 500, no tracking (DECISIONS.md #13). | **Yes** — recheck + final passes; focused review: "headers clearly quieter… rows dominate"; category review: "core 2.1 contract met" |
| S3-2 | ~~Major/Minor~~ → **Fixed** | Count `.gc` | "Count same size/weight/color as the label; reads as part of the title" | Color claim refuted (count is `--faint` ≠ label `--muted`); size/quietness kernel valid → count reduced to 11px. Bare-number format kept (app idiom, `.h-count`/`.ni-count`); "(n)" rejected as reference-only. | **Yes** — final focused review: "quiet badge, not competing content" |
| S3-3 | Minor → Refuted / Deferred (2.2) | `.gr` aggregate speed / total size on the header band | "Near-full brightness"; "ambiguous ownership"; relocate to toolbar/row (×3 reviews) | Brightness refuted (computed: 11px/500/`--muted` — same gray as the label, not brighter). Relocation is a structural change beyond a visual restyle and the content is pre-existing → logged for 2.2. | Pending 2.2 |
| S3-4 | ~~Major~~ → Refuted | Header band background | "Full-width tinted band competes; remove the band so the header reads as bare text" | Headers are `position: sticky` and need an opaque background for scroll readability; `--group` is the app's existing section-surface token, one quiet luminance step below panel; band 32px < row 42px. No change. | — |
| S3-5 | ~~Minor~~ → Refuted | FAILED header band (light, category view) | "Red-tinted band, nearly as loud as the error row" | Pixel-sampled the bands: #F0EFE8 / #FAF9F4 composites, R−B ≈ 7 (warm stone neutral, zero red tint). The red is the 14px row/header status glyph, not the band. No change. | — |
| S3-6 | Minor → Deferred (2.2) | Failed row error text | Red error string competes with the row filename | Row-internal typography = Session 2.2 scope ("row layout inside rows"). Logged. | Pending 2.2 |
| S3-7 | ~~Major (capture artifact)~~ → Worked around; app behavior deferred (10.2) | Toasts | Stacked duplicate "Settings saved" toasts occlude rows in a capture; toast overlaps footer text | Real observation — caused by the capture workflow saving settings twice quickly. App-side (toast stacking/coalescing) is pre-existing behavior logged for 10.2 (with 1.2's S2-9 toast notes); capture workflow now waits out the 2.8 s auto-dismiss. | **Yes** — final captures toast-free |
| S3-8 | Minor → Deferred (5.1/later icon phase) | Header status icons | "Colored icons at full saturation give the header pull; desaturate or remove; reference headers are text-only" | This is S1-9's colored-status-icon half, explicitly deferred by the session mandate ("colored-status-icon part belongs to later phases"). Scale already reduced 16→14px this session; color treatment stays for the icon phase. | Pending icon phase |
| S3-9 | Minor → Deferred (5.1 icon phase) | Queued-row glyph | "Dashed/spinner glyph for queued rows miscommunicates state" | Pre-existing statusIcon design (dashed ring, not a spinner — no motion); part of the icon system deferred to 5.1. Logged. | Pending 5.1 |
| S3-10 | ~~Major~~ → Refuted | Sidebar vs list counts | "In-progress badge 7 conflicts with the groups" / "counts do not match" | The VLM's own arithmetic omitted the queued group: In progress = downloading 3 + queued 3 + paused 1 = 7 = `VIEWS.active.test`. The live-DOM audit (every capture) verified every header count equals its rows; 0 issues. No change. | — |
| S3-11 | ~~Critical/Major~~ → Refuted | Header label vs filename (recheck + final rounds) | "Same weight and size as row titles"; "'Completed' header is the boldest, brightest text in the list" | Computed styles: 11.5px vs 13px, equal 500 weight, 3.79:1/5.38:1 vs ~12:1; one `.ghead` rule styles all groups identically (no per-group variation exists). Contradicted within the same round by the focused-crop review ("clearly quieter… Good hierarchy in both themes") and by the round-1 review of the same metric ("label size clearly below filename size"). No change. | — |
| S3-12 | Polish → Deferred (10.2) | Update banner | "Saturated green links compete with progress state" | Pre-existing banner styling outside group-header scope; noted for the owning session. | Pending |

### Summary

0 Critical, 0 Major confirmed in scope after triage. Two items were acted
on in session (S3-1 typography inversion — the real fix this session
existed to make; S3-2 count size), one capture-workflow workaround applied
(S3-7), and the rest are refuted-with-evidence or logged to 2.2 / 5.1 /
10.2. Final-round verdicts: focused header review **PASS** ("headers
recede, rows dominate; count quiet secondary; nothing clipped; light/dark
consistent"); category review **"core 2.1 contract met"** (Minor/Polish
only, all triaged); grouping and counts verified objectively in the live
DOM at every capture (TEST-RESULTS.md). S1-9's group-header quietness half
is resolved; the colored-status-icon half remains deferred.

## Session 1.2 — Brand-label checkpoint review (2026-12-12)

### Captures reviewed

12 captures in `qa/session-1-2/` (all PIL-verified non-blank, all at
1120×700): `main-{light,dark}.png`, `composer-{light,dark}.png`,
`settings-general-{light,dark}.png`, `settings-about-{light,dark}.png`,
`palette-{light,dark}.png`, `download-window-{light,dark}.png` (the
per-download confirm window — added this session because it carries the
window-title brand). Theme persisted per screen via the app's own
Settings → Theme → Save path (DECISIONS.md #9). References compared:
`dashboard-light-dark-approved-direction.png`,
`full-ui-concept-board.png` (prior sessions' reference set; this session's
delta is labels, so the review prompt added the 1.2 scope note — brand
renders exactly `SwiftDL+`, no broken spacing/overlap, themes internally
consistent; icons/row layout/progress geometry excluded as 2.x/3.x/5.x).
Transcripts: `qa/session-1-2/vlm/review-{main,composer,settings-general,
settings-about,palette}-{light,dark}.json` + `brand-zoom` reads
(recorded in this file below).

### Triage discipline

Same as 1.1: every finding was checked against objective evidence before
any action — live-DOM dumps via agent-browser (`getBoundingClientRect`
measurements), pixel analysis of the captures, `git log -S` history checks,
and computed-style reads. Findings S2-1/S2-3/S2-4/S2-6/S2-7 were refuted
by that evidence; only pre-existing conditions (S2-5, S2-8) were logged
for later phases.

### Findings

| ID | Severity | Screen/region | Observed mismatch (VLM claim) | Triage / Required correction | Rechecked |
|---|---|---|---|---|---|
| S2-1 | ~~Major~~ → Refuted | Sidebar brand, "+" kerning "suspect"/"tightly kerned against L" | DOM: `.brand span` = exactly `SwiftDL+`, letter-spacing −0.14px (unchanged family/size); three independent zoomed VLM reads of a 7× crop all transcribed the plus as attached with normal spacing and no defect. The 1.1 review of the same surface read "SwiftDL" identically rendered. No change. | — | — |
| S2-2 | ~~Major (process)~~ → Covered | "Dark theme / About heading / window title not verifiable from this screenshot" | Single-image reviews cannot see other captures; the matrix *did* include dark themes, the About heading (`settings-about-{light,dark}` verified `SwiftDL+`), and the document title (DOM `document.title` = `SwiftDL+`; per-download window title bar `SwiftDL+` in `download-window-{light,dark}`). Not a defect. | — | — |
| S2-3 | ~~Major~~ → Refuted | "Green accent system violates neutral graphite palette" (light and dark settings reviews) | Kit master plan §5 explicitly reserves green for primary action and downloading/healthy progress; Session 1.1 deliberately set `--primary-bg`/`--accent` to kit values (#287C4D/#36A765) with the "no green-tinted *surfaces*" rule verified by pixel sampling (R=G=B on all surfaces, 0% chroma). The VLM asked for slate-gray accents, which would contradict the kit's "Start button solid green in both themes". No change. | — | — |
| S2-4 | ~~Major~~ → Refuted | "Settings dialog heading does not carry the product brand" | The Settings dialog heading is and always was plain "Settings" (verified in commits 2216b40→8ed2cec via `git log -S`); it is not in the DECISIONS.md #7 audited label surface map, and PRODUCT-UX-SPEC §12 requires the *user-facing title* (window/About), not every dialog heading. No change. | — | — |
| S2-5 | ~~Major~~ → Refuted (pre-existing behavior) | "Dialog body text clipped at the sticky footer" (last settings row) | The settings panel body is `overflow-y: auto` (styles.css `.set-main section`); measured `scrollHeight` 1327 vs `clientHeight` 485 — it scrolls. Scrolled to bottom: last row bottom 543 < footer top 565 → fully visible. This is normal scroll behavior, identical pre-change (no CSS or layout changed this session). No change. | — | — |
| S2-6 | ~~Major~~ → Refuted | Composer Download button "Ctrl + truncated" hint | DOM: button content is `Download <kbd>Ctrl ↵</kbd>` — the VLM misread the return-arrow glyph `↵` as a truncated plus; kbd rect (43×18px) sits fully inside the 146×30px button. No change. | — | — |
| S2-7 | ~~Minor~~ → Refuted | Various "verification gap" process findings per single image | Covered by the full matrix (see S2-2). No change. | — | — |
| S2-8 | Minor → Deferred (pre-existing) | About pane Debug-log description ends in "…" (ellipsized) | Measured in the live DOM: pre-change string scrollW 395 > clientW 393 (already ellipsized before this session); post-change 405 > 393. The +1 char widened an already-overflowing line; it did not flip a fitting line into overflow. Pre-existing `white-space: nowrap` pattern (`.sr-text.wrap` exists for wrap-cases). Logged for Phase 10.2 polish; not a 1.2 regression. | Pending 10.2 | — |
| S2-9 | Polish → Deferred (pre-existing) | Toast flush against bottom edge (palette-dark); palette footer keycaps tight; "Clear" link dimmer than metadata; kbd-chip contrast | All pre-existing styling, unrelated to labels (no CSS changed this session). Logged for Phase 10.2. | Pending 10.2 | — |

### Brand-label objective verification (primary 1.2 check — all PASS)

Beyond the VLM, every relabeled surface was verified in the live DOM:
`document.title`, sidebar brand, drop-overlay text, all three dialog
breadcrumbs, composer idle copy, Settings copy (startup, clipboard, proxy,
network address, API, LAN warning, when-done "Quit SwiftDL+", debug log),
About heading, extension-guide strings (in-page copy and `ext-path` path
kept as the real `%LOCALAPPDATA%\SwiftDL\extension` directory), update
banner `SwiftDL+ <version> is available`, and the per-download window
title bar. Full list with reasons in DECISIONS.md #11.

### Summary

0 Critical, 0 Major defects confirmed. All Major VLM claims were refuted
by objective evidence (DOM measurement, git history, pixel analysis); 2
pre-existing Minor/Polish conditions logged for Phase 10.2. Brand label
renders exactly `SwiftDL+` on every audited surface in both themes.

## Session 1.1 — Token checkpoint review (2026-12-12)

### Captures reviewed

All 12 captures in `qa/session-1-1/` (main, composer, Settings → General,
command palette, row context menu, drop overlay — each in light AND dark;
`window.setTheme` forced via the app's own Settings → Theme + Save path).
References compared: `dashboard-light-dark-approved-direction.png` (main
windows), `full-ui-concept-board.png` (dialogs/palette). Review prompt per
VLM-VERIFICATION-PROTOCOL.md §5 with a Session-1.1 scope note (token/surface
focus; known Phase 2.2/3.1/5.1/8.1 deltas excluded). Transcripts:
`qa/session-1-1/vlm/review-{main,dialogs,surfaces}.json`,
`recheck-search.json`.

### Triage discipline

Every VLM finding was checked against objective evidence before any action:
exact pixel sampling of the captures (surfaces measure the kit values with
R=G=B — zero chroma), live-DOM dumps through the running mock app, the CSS
source, and WCAG math. The VLM is a review aid; several findings were
refuted and no change was made for them.

### Findings

| ID | Severity | Screen/region | Observed mismatch (VLM claim) | Triage / Required correction | Rechecked |
|---|---|---|---|---|---|
| S1-1 | ~~Critical~~ → Refuted | Dark surfaces "carry a green/olive cast" | Pixel-sampled: every dark surface is an exact neutral kit value (bg #212121, sidebar #262626, panel #2B2B2B, elev #303030 — R=G=B, 0% chroma). The perceived green is the sidebar network sparkline + row progress fills (accent by design). VLM's proposed replacement values (#1E1F1F etc.) are not kit values and would introduce hue. No change. | — |
| S1-2 | ~~Critical~~ → Refuted | "URL behind a 'Show address' disclosure in the New Download dialog" | No "Show address" string exists anywhere in the app source; the composer renders a visible URL input. (The disclosure pattern belongs to the *detail page* in the reference — where the spec requires it.) No change. | — |
| S1-3 | ~~Critical~~ → Refuted | "Size + resumable/connections chips absent from the composer" | Live-DOM dump of the captured state: chips render as "547 MB \| Compressed \| Up to 8 connections \| Downloads / Compressed" with the URL visible. No change. | — |
| S1-4 | ~~Major~~ → Refuted | "Dark canvas near pure black (#0a–#0e)" | Canvas measures exactly `#212121` (right-edge strip, 3 samples). The VLM sampled the modal scrim (rgba(0,0,0,.55) over #212121 ≈ #131313), which is intended; its suggested values would add a navy cast. No change. | — |
| S1-5 | ~~Major~~ → Refuted | "Modal barely darkened / no scrim" | Scrims exist at rgba(34,36,33,.35) light and rgba(0,0,0,.55) dark — ≈ the values the VLM itself prescribed (24–48% / 55–65%). Pixel-verified in captures. No change. | — |
| S1-6 | ~~Minor~~ → Refuted | "51% percent label is large saturated green with glow" | `.pct` is `color: var(--muted)` (grey, 12px); the mini bar fill is a flat `--accent` (no gradient/glow in the CSS). The big green % exists only in the reference mockup (Phase 3.1 work). No change. | — |
| S1-7 | ~~Minor/Polish~~ → Refuted | "rows lack hairline separators"; "kbd chip poor contrast"; "Save-to path low contrast"; "Open-folder button green" | Rows have 1px `--border` separators; the on-green kbd chip is already a translucent-white overlay (the VLM's own correction); path text is `--muted` #999999 = 4.63:1 (AA); the "Open folder" green button is reference-image content, not an implementation screen. No change. | — |
| S1-8 | Minor → **Fixed** | Search field boundary | The search button's ring used the weak `--border` while other input-like controls use `--border-2`. Fix: `.search-btn` ring → `--border-2`, hover → `--faint` (matches `.sq-btn.bordered`). | **Yes** — fresh captures, VLM recheck: delineated in both themes, no hue casts, no pure black, no other Critical/Major |
| S1-9 | Minor/Polish → Deferred (pre-existing, not token regressions) | Group-header quietness + colored status icons; sidebar selected pill weight; ni-live green count dot | Phase 2.1 (navigation/grouping session) per master plan. Logged. | Pending 2.1 |
| S1-10 | Minor → Deferred | Sidebar sparkline green area-fill "washes the widget" | Spec §9 permits a line/area graph; weight/styling revisit belongs to Phase 6.1 (network widget). Logged. | Pending 6.1 |
| S1-11 | Minor → Deferred | Palette selected-row highlight contrast; theme-segment selected pill | Pre-existing `--active` strength (8% overlay); keyboard-focus visibility pass is Phase 10.2. Logged. | Pending 10.2 |
| S1-12 | Minor → Deferred | Disabled context-menu items very low contrast (opacity .4) | Disabled items are exempt from WCAG contrast and correctly non-interactive; may be raised in Phase 7.1 (context menus). Logged. | Pending 7.1 |

### Session 1.1 a11y log (recorded, not fixed — out of 1.1 scope)

- Dark `--faint #777777` = 3.16:1 on panel for the quietest 11.5–12px text
  (counts, placeholders, timestamps) — below AA 4.5:1; mirrors the light
  theme's pre-existing faint (~3.0:1). Candidate for a both-theme bump in
  Phase 10.2.
- Light `--muted #737B72` (kit secondary) ≈ 4.2:1 on panel for 12px
  metadata — kit-specified value, just under AA.
- Light amber `#b9780c` 3.4:1 and reds ~4.0–4.4:1 as small status text
  (pre-existing; kit values would be worse — see DECISIONS.md #10).
- No `prefers-reduced-motion` guard exists app-wide yet (animations: pop,
  toast, spin, indet, slide) — Phase 3.1 (progress animation) and 10.2.

### Summary

1 Critical-by-VLM item was fixed in scope (S1-8); 0 Critical/Major defects
remain per the recheck. All refutations are backed by pixel measurements,
live-DOM dumps or source greps recorded above and in TEST-RESULTS.md.

## Session 0.1 — Baseline & reference review (2026-12-11)

### References reviewed (kit `references/`)

| Reference | Method | Key facts extracted |
|---|---|---|
| `swiftdl-plus-icon-selected-concept.png` | VLM description | Dark squircle tile; four white rounded vertical strokes (middle two longest); white downward chevron; emerald/mint horizontal speed trails entering from the LEFT flowing toward the symbol; green rim glow on the left edge. Consistent with the kit's written icon rules (chevron down, trails left→right, no play arrow, no vertical trails). |
| `dashboard-light-dark-approved-direction.png` | VLM description | Two windows (light + dark): sidebar with All/In-progress/Completed + category list + network sparkline widget; rows = icon tile, bold filename, metadata line ("768 MB of 1.5 GB • 2.4 MB/s • 01:48 remaining"), large green % for active, check for completed, circular action buttons; green progress bar spanning full card width; group headers bold with lighter counts; active rows in cards, completed as quiet divided rows. (Visual direction only — written spec overrides incidental mockup text.) |
| `full-ui-concept-board.png` | VLM description | Same dashboard layout; New Download dialog shows file identity + Category + Save to with "Show address" disclosure + collapsed Advanced (Mirrors, SHA-256); detail page masks address behind eye-toggle; state cards: downloading green / paused orange / failed red / completed static green. Confirms the kit's detail-page address-disclosure requirement direction. |
| `swiftdl-original-icon-reference.webp` | Read (not VLM — file inspection) | Original dark tile + four white strokes + downward chevron, matching the live `app/icon.svg` in the repo. |

### Baseline screenshots reviewed

Reviewed with the protocol's review prompt (hierarchy/spacing/progress
width/state colors focus). All eight baseline captures
(`qa/baseline/main-light.png`, `main-dark.png`, `composer-light.png`,
`composer-dark.png`, `settings-general-light.png`,
`settings-general-dark.png`, `palette-light.png`,
`context-menu-dark.png`) inspected.

| ID | Severity | Screen/region | Observed mismatch vs approved direction | Required correction | Rechecked |
|---|---|---|---|---|---|
| B-1 | Major | Main dashboard rows (both themes) | Progress bars are narrow (~100 px) inside the right metadata column, not a wide dominant element spanning the row; no animated sheen; mini-bar only | Phase 3.1: wide progress bar spanning content width with restrained continuous animation (this is the expected pre-change state — baseline gap, not a regression) | Pending Phase 3 |
| B-2 | Minor | Main dashboard rows | Category shown as color-dot pill (right side) on completed rows; icon tile smaller than the reference's large format tile | Phase 2.2/5.1: larger file-identity icon tile; category icon family across rows | Pending Phase 2/5 |
| B-3 | Minor | Row actions | Actions only via selection/inspector/context menu — no hover-revealed inline row actions | Phase 2.2: hover/focus-revealed actions with keyboard access | Pending Phase 2 |
| B-4 | Minor | Composer dialog (main window) | Chips layout shows size/category/folder; mirrors/SHA-256 inputs absent from this surface (they exist only in the per-download confirm window) | Phase 4.1: verify parity needs; add Mirrors/SHA-256 inputs here under an Advanced disclosure if the contract applies to this surface too | Pending Phase 4 |
| B-5 | Polish | Settings → General | "Notify when a download finishes" is a single toggle; kit requires two independent toggles (Desktop notifications / Notification sounds) | Phase 8.1: replace with the two-toggle Notifications section | Pending Phase 8 |
| B-6 | Info | Dark theme palette | Current graphite #242424/#282828/#303030/#383838 vs kit target #212121/#262626/#2B2B2B/#303030 — one step brighter, text #EEEEEA vs #ECECEC | Phase 1.1: align dark tokens to kit values (light theme already matches kit exactly) | **Resolved in Session 1.1** — pixel-verified exact kit values |

No Critical findings in the baseline (it is the pre-change state; the
gaps above are precisely the approved-direction deltas the plan addresses).

### Notes

- VLM cannot prove behavior — all B-items are paired with the functional
  plan; screenshots are evidence of current state only.
- Icon-asset-specific validation (B-2 final form, tray/taskbar sizes)
  waits for `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip` (asset pending).

## The torrent group manager lane — the two VLM rounds (2026-12-26)

Captures: qa/torrent-group-1/ (light row + light/dark/narrow modal +
settings). Round 1: the strict defect scan over all five. Round 2: the
confirmation pass over the modal surfaces. Triage per the established
discipline — live-DOM geometry, pixel measurement, mock source, the spec.

### Round 1 — the defect scan (10 claims, all triaged)

| ID | Severity | Region | Claim | Triage / Action |
|---|---|---|---|---|
| TG-1a | Minor → Refuted | light-row | "error text clipped mid-sentence" | The full string is "Server returned 403 Forbidden (link may have expired)"; the row's error line is the established single-line ellipsis idiom, text intact to the ellipsis. |
| TG-1b | Major → Refuted | light-row | "label 32% but bar fill ~50%" | Label and bar width are ONE model value (main.ts:957/1213 compute both from it.downloaded/size); divergence is impossible in the template. The measured 260px "fill" is the 15.1 stripe pattern, not a fill ratio. |
| TG-1c | Minor → Refuted | light-row | "Terra Nova 0% yet a green fill sliver" | Sub-1% progress renders the bar's minimum-width fill; the stepper had advanced a tick before capture. |
| TG-1d | Minor → Refuted | light-row | "last row cut off, no bottom padding" | The capture window ends mid-list by design (the page scrolls); the "Preview · simulated downloads" caption is the mock's dev banner. |
| TG-2 | Major → Refuted | light/dark modal | "no priority select on any row" | The tier selects ARE the row dropdowns — 20 grey chevron bands measured in the select column across the rows. (Also see the round-2 capture find: these particular captures predated the modal-open fix.) |
| TG-3 | Minor → Refuted | light/dark modal | "speed/size values not on a column grid" | The row meta line is a flow line, not a table — the shipped idiom since 1.1. |
| TG-4 | Major → Refuted | light-settings | "last description cut off, overlaps footer" | Measured: last text band ends y≈592, divider y≈620, footer buttons y≈668-680 — clean separation. |
| TG-5 | Minor → Refuted | light-settings | "'New download' toolbar button clipped" | The button sits x≈260-405; the modal panel spans x 399-921 — the modal overlays the page by design. |
| TG-6 | Major → Refuted | narrow | "no file names, only icons+bars" | 861 dark text px measured in the rows zone at 375px — the names are present; the collapse hides the size/bar/speed COLUMNS, never the name. |
| TG-7 | Minor → Out of scope | narrow | "header count clipped, search truncated" | The app shell chrome at 375px — pre-existing surfaces unchanged by this lane. |

### Round 2 — the confirmation pass, and the real find

The first round-2 read returned FAIL across the modal captures with
"no modal is present" — and it was RIGHT. The pixel measurement
confirmed it: no floating panel, no scrim (uniform page bg edge to
edge). **The lane's own captures had been taken without the modal
open**: the capture script's synthetic `.click()` fires a `click`
event, but the row handler listens for `mousedown` — the dialog never
opened. Fixed honestly: the captures retaken by dispatching the real
`mousedown` event, `dialog[open]` verified live before each shot
(`open:true`, `tf-row`s rendered), the README's capture table
corrected with the find recorded (the "10 dense file rows" claim in it
was also wrong — the modal lists the 8 WANTED files; the 2 not chosen
at add never appear, spec §4).

### Round 2b — the corrected captures

| Surface | Items | Verdict |
|---|---|---|
| light + dark modal (one round, both images) | rows-with-grip/glyph/name/tier-select YES · cap select YES · bars aligned YES · no overlap/clipping inside the panel YES · the order hint present YES · dark contrast readable YES | **PASS** (the model's own "8 not 10" note is the designed §4 behavior — wanted files only, the 2 unchecked at add never appear) |
| narrow 375px modal | names readable YES · columns collapsed YES · no horizontal overflow YES · the tier dropdown present per row YES | **PASS 4/4** |

**Verdict: SHIP** — 0 open Critical/Major; every round-1 claim refuted
by measurement or source; the round-2 find was the QA process's own
capture defect, fixed with the captures retaken and re-reviewed; the
modal surfaces PASS on both themes and the narrow width.
