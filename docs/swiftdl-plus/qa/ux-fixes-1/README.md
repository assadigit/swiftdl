# qa/ux-fixes-1 — the Torrent UX Fixes lane, Session A QA (the New download window + the flash fix)

The lane's authority: `TORRENT-UX-FIXES-SPEC.md` (§3 Session A, §4
Session B below). This README opens the lane; Session C appends its
section.

## Computed evidence

URLs (vite dev, the mock): `download.html?confirm=1&torrent&slow` (the
5.2 s probe — the counter's elapsed form), `download.html?confirm=1&torrent`
(the 1.2 s probe — the resolve), `/?flash=trace` and
`download.html?id=<n>&flash=trace` (the creation-sequence knob).

### §3.1 The finding-peers motion — proven by computation

Two frames of the spinner's bounding box, 300 ms apart, PIL-diffed
(`spinner-*-1.png` / `spinner-*-2.png`, 54×54 each):

- Normal motion: **pixel-diff 13353** (non-zero — the ring advanced).
- Emulated `prefers-reduced-motion: reduce`: **pixel-diff 13353**
  (non-zero — the exemption holds: the torrent-wait spinner keeps
  spinning, an essential status indicator per WCAG 2.3.3, scoped to
  `.t-wait` alone).

The equal values are deterministic, not suspicious: 300 ms at the .7 s
spin is the same 154° rotation both times, and the scripted sleeps align
the phases. In-page: the computed `animation-name` of the exempted
spinner reads `spin` under the guard, while the button's sweep parks at
`none`/`opacity 0` (its liveness is the counter, which needs no
animation — "Finding peers who share it… 3 s" measured live in both
media states).

### §3.2 The Start button as a loading container

Measured in-page: while probing the button is `disabled`, carries
`.probing`, and its `::after` animation is `indet-travel` (the
indeterminate green sweep — no percentage; the text never leaves "Start
download"). On resolve: `disabled` false, `.probing` gone, the button
focused, solid green. Under the guard: the sweep parks at
`animation: none; opacity: 0`, the button stays disabled.

### §3.3 The magnet details — "what was I trying to download?"

Before any peer is found (measured at ~2.7 s into the probe):
the name input reads **"Blender Open Movies Collection"** (the link's
`dn=`, percent-decoded), the sub-line reads **"Magnet link · dd8255ec ·
2 trackers"** (the `xt=` hash's first 8 chars, the `tr=` count), and the
Selected row reads **"Resolving…"** (muted). After the metadata lands:
the real name replaces the dn, the Selected row reads
**"5 of 5 files · 9.40 GB"**, and the sub-line keeps the link's own
identity (still true after resolve). No dn in a link → the placeholder
"Untitled magnet". One bug found and fixed during the harness run: the
hash slice was off by one (`urn:btih:` is 9 chars — `slice(8)` leaked a
leading colon, `:dd8255e`); fixed to `slice(9)` and re-verified.

### §3.4 The flash fix — the creation-sequence fill-width trace

The `?flash=trace` knob scripts a download's birth: queued with no size
(the response still on the way) → downloading still unknown → the size
lands at 0.19% → climbing to 5.08%. Every step DOM-measured on all
three surfaces, normal motion and reduced:

| Step | Row bar (482 px) | Inspector (279 px) | Window segbar (1000 px) |
|---|---|---|---|
| s0 queued + unknown | **0% — no fill** | **0% — no fill** | **0% — no fill** |
| s1 downloading + unknown | 30.0% (the traveling band, transform advancing) | 30.0% (band) | 30.0% (band) |
| s2 size lands (1 MB/512 MB) | **0.62%** (the 3 px 0% sliver; % column "0%") | **3 px sliver, "0%"** | **0.2%** (the true 0.195%, inline) |
| s3 climbing (26 MB/512 MB) | 5.08% | 5.07% | 5.08% |

Under `prefers-reduced-motion: reduce`: the same four steps with the
s1 band **parked at 30%** (transform identical across samples — motion
stops, the band's own width stays; never the retired 100% park), and
s0/s2/s3 identical to normal motion.

The contract: **the fill never paints wider than real progress.** The
old full-width 35% band (styles.css:672, `width: 100%; opacity: .35`)
painted a 100%-reading fill at s0 — the owner's flash; it is retired
(unknown + not downloading paints nothing; the status text carries the
state). The first known-size paint reads 0% on every surface — the
segbar's 0.2% is the inline true fraction (the flip rebuilds the fill,
so the 30% band never transitions into the first real percent), the
row and inspector show their designed 3 px 0% sliver. The kept
traveling band (downloading + unknown, styles.css:671) is activity, not
progress — and the guard parks it at its own 30%, never the full track.

## Captures (PIL-verified non-blank, 1376 px wide @2×)

| File | Content |
|---|---|
| `magnet-phase.png` | The New download window mid-probe: the dn title, the hash+trackers sub-line, the spinner card with the elapsed counter, "Resolving…", the disabled Start button with the sweep caught mid-travel |
| `magnet-phase-reduced.png` | The same under emulated reduced motion: the sweep parked (a clean solid button), the spinner still exempted and spinning |
| `magnet-resolved.png` | The resolved window: the real name, the All-files + 5-file list, "5 of 5 files · 9.40 GB", the solid green enabled focused Start button |
| `spinner-normal-1/2.png`, `spinner-reduced-1/2.png` | The two-frame pixel-diff pairs (§3.1) |

## VLM round 1 (2026-12-26)

All 17 claims verified PASS across the three captures: the dn title,
the hash+trackers sub-line, the spinner + elapsed counter, "Resolving…",
the sweep visible mid-probe and absent under reduced motion, no
percentage on the button, the resolved list + real Selected text + the
enabled focused green CTA, nothing clipped/crammed, no stray characters.
One observation recorded (not a defect): the probing button reads as
solid green rather than greyed — that is §3.2's design (the button keeps
its green ground so the sweep is visible at full color; it is disabled
in the DOM, verified in-page). The VLM found no defects; the one
implementation bug of the session (the off-by-one hash slice) was found
by the harness's own text assert before the VLM pass and fixed with the
captures retaken.

## Verdict

**PASS** on every Session A contract the mock can prove: the motion
(§3.1, by pixel-diff under both media states), the button (§3.2, by
computed animation + state), the magnet details (§3.3, by text asserts
before and after the resolve), the flash (§3.4, by the DOM-measured
creation-sequence trace on all three surfaces under both media states).
The tools/test_torrent_modal.cjs contract asserts grew 51 → 70 (19 new
Session A asserts). The live-app leg (the real probe over real peers)
rides the owner's next verification, as the lane's standing split
allows.

## Session B (2026-12-26) — the files modal's visual lane (spec §4)

URL (vite dev, the mock): `/?torrent=seed` — the new QA knob: the
Terra Nova fixture lands with the High file at 100%, the admitted
window mid-climb and one file at 10%, so one capture shows the striped
downloading fill, the solid green done fill and the standing fills
side by side (the stepper's own per-file progress, only pre-advanced —
honest widths, never faked). The modal opens by dispatching the real
`mousedown` on the row (the recorded trap: the row handler listens on
mousedown, a synthetic `.click()` never opens things).

### Computed evidence (in-page, both themes)

- **§4.1 the card rhythm:** dialog padding **16px** (was 0 — content
  sat on the edge), border-radius 14px, the list gap **6px** (was 2px),
  row radius 10px, the foot `padding-top 12px` with its own border —
  the dlg-review/dlg-delete language.
- **§4.2 no bare select:** `tf-cap`, `tf-max` and all 8 tier selects
  `hidden` (the native elements stay the value holders), their `.dd`
  buttons rendered in their place; the cap menu opens as the app's own
  `.dd-menu` listing All/1/2/3/5/8 with **3 on** (measured, light +
  dark); a tier pick through the menu writes — "Order and priorities
  applied" in the live region, the row's button label flips to High.
- **§4.3 the header + the labels:** "Bandwidth priority" over the tier
  column (grid-column 7, measured both themes), its tooltip carrying
  the honesty sentence; the value labels read **Medium / High / Low**
  (never "Normal"), the serialized 0/1/2 untouched (the write path
  readTiers→set_torrent_files unchanged).
- **§4.4 the bar + the label:** computed 8px height, 999px radius, the
  inset shadow (the .rbar.dl recipe verbatim), `min-width 3px` on the
  fill, the downloading fill a `repeating-linear-gradient(150deg,
  #177844…#2DD77C…)` with `animation: lpb-stripes` — the row bar's own
  two-shade crawl. The labels measured live: `350 MB · 100%`,
  `350 MB · 26% (91.0 MB)`, `350 MB` (0% shows the total alone — the
  spec's exact rule), every label ONE line after the size column moved
  to minmax(150px, 176px) (the wrap find below).
- **§4.5 the CTA + the close:** `#tf-close` is `btn primary` (the
  green gradient measured); `#tf-x` present, `aria-label "Close"`;
  **both** close the dialog (measured), Esc still closes (measured).
- **§4.6 the copy:** "Maximum simultaneous downloads :" +
  "Files at a time :" rows, the drag line, all three owner's lines in
  the H structure; the max-simultaneous placeholder renders DISABLED
  (the Apply wiring is Session C §5.2 — never a control that lies).
- **375px narrow:** the dialog fits (327px wide, `overflowX false`),
  the bar/size columns hide, and the progress label **survives** via
  the `.tf-name::after`/`data-size` line under the name (the pseudo
  measured `content: attr(data-size)` rendering, VLM-confirmed "a
  size/progress label beneath" each name).

### Captures (PIL-verified non-blank, @2×)

| File | Content |
|---|---|
| `modal-light.png` | The rebuilt modal, light: the H structure head to foot — name + metadata + chips, the two dropdown rows, the drag line, the rule, the "Files" / "Bandwidth priority" headers, 8 rows (striped crawling fills, a solid 100% fill, standing 0% rows), the green Done |
| `modal-dark.png` | The same in dark |
| `modal-dd-open.png` | The styled cap dropdown open below its control — the app's own menu, 3 highlighted |
| `modal-narrow.png` | The modal at 375px — the collapse (bar/size hidden), the label under each name, the priority + CTA intact |

### VLM round 2 (2026-12-26) — the §4.1/§10.6 contract

Three passes over the captures (the protocol: every claim checked, real
finds fixed honestly with the captures retaken):

- **Round 2 (initial):** 7/8 on light — three real findings: the
  "Bandwidth priority" header sat at the grid's auto-placed columns
  1–2 (crammed against "Files") instead of over the tier column; the
  dd buttons read as bare text on the modal's white ground (the 5.5%
  wash); the striped fill needed a mid-progress capture to be visible
  (the `?torrent=seed` knob answered that). All three fixed: the
  header explicitly placed (`grid-column 3` / `grid-column 7`), the
  `?seed` knob added, captures retaken.
- **Round 2b:** the ring claim re-checked — the `--border-2` ring
  measured present in both themes but still reading quiet; the real
  find of the pass was the **label wrap**: every mid-progress label
  ("350 MB · 25% (90.4 MB)") wrapped to two lines in the 128px cell.
  Fixed in-system: the size column widened to `minmax(150px, 176px)`
  (re-measured: every label one line), the dd controls moved to the
  `.sq-btn.bordered` recipe (`--panel` ground + the `--border-2` ring).
- **Round 2c (final):** **6/6 YES both themes** — the ring visible, the
  labels one-line, nothing clipped/crammed. Narrow: **5/5 YES**. The
  dd-open capture: **4/4 YES**. The final light pass 7/8 with the one
  "NO (partial)" being the spec's own rule read correctly by the VLM
  (0% rows show the total alone; the 100% row reads `350 MB · 100%`) —
  recorded as the contract, not a defect. One timing note recorded
  from round 2: a capture's percents read one stepper tick ahead of
  the DOM measurement taken two seconds earlier (28% vs 27%) — the
  label format is the claim, the live value keeps moving by design.

**Session B verdict: PASS** — every §4 contract the mock can prove is
proven by measurement (the geometry, the styling, the labels, the
writes, the close paths), with the VLM rounds' two real finds (the
header placement, the label wrap) fixed honestly and the captures
retaken. The contract asserts grew 70 → 92 (22 new §4 asserts). The
drag fix and the max-simultaneous Apply wiring ride Session C, per
the spec's session split.

## Session C (2026-12-26) — the functional lane (spec §5)

URLs (vite dev, the mock): `/?torrent=seed` (the drag + the
max-simultaneous wiring) and `/?torrent=seed&queue=review` (the
completed-item state — the review knob completes every download, so the
modal renders its read-only form). The modal opens by the recorded
mousedown trap (mousedown + mouseup + click on the row).

### §5.1 The drag — the effect contract + the stability leg

- **The source contract** (tools/test_torrent_modal.cjs §5.1 asserts):
  the modal's dragstart sets `setData(DRAG_MIME, i)` AND
  `effectAllowed = "move"`; the dragover sets `preventDefault()` AND
  `dropEffect = "move"` — line-for-line the working list drag's pair
  (main.ts:1789-1805 the reference).
- **The synthetic drop sequence** (the existing lane's method — a real
  `DataTransfer` carried by synthetic `DragEvent`s on the seeded modal):
  order before `2,0,3,7,1,6,9,5`, the MIME carried
  `application/x-swiftdl-queue`, the drop's `preventDefault` observed,
  order after `0,3,7,2,1,6,9,5` — and the write intercepted at the
  invoke boundary: exactly ONE `set_torrent_files` with the same
  order, the DOM matching the write.
- **The stability leg**: a pinned row node held through the mock's
  live downloads tick mid-gesture (1.2 s) stayed in the DOM, still the
  first row — `replaceChildren` never fired while `tfDragging`; after
  the drop the same node had moved to position 3 by `tfReorder`, never
  replaced. The `dragend`-only path: order unchanged, no write — the
  settle path clears the gesture and runs the deferred rebuild.
- **The recorded trap, re-measured**: this headless chromium's
  `DataTransfer.effectAllowed` and `dropEffect` read `none` after
  synthetic assignment (the drag store never opens outside a native
  gesture) — so the QA cannot observe the effect fields at runtime;
  the effect-contract lines are pinned by the source asserts, and the
  runtime proof is the drop landing, the write firing and the order
  moving (all measured above). The owner verifies the native gesture
  in the real app at the checkpoint — **the owner's live-verification
  note: ANSWERED (2026-12-26): the drag does NOT work in the real
  app** — the pre-spec'd fallback rode the same day as the report
  (see "The owner's 2026-12-26 report" below): the native HTML5 drag
  is RETIRED on the modal rows in favour of the pointer-based drag —
  which is also what un-broke the dropdown clicks (a press on a `.dd`
  inside a draggable row started a drag instead of a click).
- **Alt+arrows stays** (the keyboard path, unchanged), the grip's
  tooltip keeping "drag, or use the arrow keys" (the discoverability
  re-check).

## The owner's 2026-12-26 report — the six fixes, measured
(`qa/owner-report-1/`, evidence-owner-report.json — 17/17 checks)

The owner ran the real app and reported: prioritizing works; the active
download not visible enough; the chevron misaligned; the dropdowns hard
or impossible to click (max simultaneous, files-at-a-time); the "__"
line next to Bandwidth priority redundant; the drag dead; the spacing
from the edges still too tight. Every line root-caused, fixed and
measured headless (the harness serves the built dist over http —
file:// blocks module scripts from the null origin, the standing trap):

1. **The active download highlighted**: `.row.downloading` — a 7%
   accent wash + a 3px accent edge on the row's left rim, toggled in
   updateRow; completed/paused/failed rows keep plain surfaces.
   Measured: the computed bg resolves to a live srgb tint, the left
   rim paints 183/244 green pixels, a `.row.done` carries no accent
   edge. The tint stacks on `.sel` (12% over the selection ground).
2. **The dropdowns open**: the root cause was NOT the click wiring —
   `styledSelect` appended the `.dd-menu` to `document.body`, and a
   native `<dialog>` renders in the browser's TOP LAYER, so the menu
   painted BEHIND the modal (present in the DOM, invisible to the
   user; the headless asserts passed because they never looked
   through the paint). The menu now homes inside
   `sel.closest("dialog[open]")` (body as the fallback), positioned
   against the button's viewport rect. The chevron: pinned right via
   `justify-content: space-between`, the downward glyph (`chevDown`),
   the 90° rotation retired. The clicks: the modal rows were
   `draggable` — a press on the `.dd` started an HTML5 drag in the
   webview and swallowed the click; the rows are no longer draggable
   (the pointer drag owns reordering), and the `.dd` + its menu stop
   mousedown propagation. Measured: the menu lives inside the dialog,
   within its geometry, aligned under its button; the chevron gap
   10px at the right edge; a pick lands (value 2 selected through
   the guard).
3. **The default is 1**: `max_concurrent: 1` in settings.rs (the
   older-settings test now pins that Default AND the legacy-file path
   agree on 1 — never 3), the mock and every UI fallback (`?? 1`,
   both clamps) matching. Measured: the fresh mock's dropdown
   reads 1.
4. **The "__" line retired**: the per-file speed cell (a mostly-
   placeholder "—" beside every tier dropdown) is gone — the column,
   the header slot, the speed tick and its state all removed; the
   bandwidth header rides column 6 directly over the dropdowns.
   Measured: zero `.tf-speed` cells, a six-column row grid.
5. **The drag works — the pointer fallback**: press on the grip
   (button 0 only), the rows between light the insertion edges, the
   release performs the drop's own move — the same single
   `set_torrent_files` write, the same order math, the live region
   announcing the move. Alt+arrows unchanged. Measured: the reorder
   `2,0,3,7,1,6,9,5 → 0,3,7,2,1,6,9,5`, "Moved Terra.Nova… position 4".
6. **More edge spacing**: the modal 16→22px insets, the main rows
   18/16→20px at both edges, the header 18/8→20/14px. Measured: all
   three computed paddings; the row band samples the wash across its
   width.

Captures (PIL-verified non-blank, all 1120×700): modal-open (the
dropdowns + the retired column), dropdown-open (the menu inside the
dialog, under its button), modal-dark (the dark pair),
main-list-highlight (the wash + the rim). The contract suite grew to
**119/119** (16 new §6 asserts; the stale HTML5-drag pins retired).

### §5.2 The Maximum simultaneous downloads control, live

Measured in-page (the mock's standing `maxConcurrent`):

- **The mirror**: the dropdown renders options `1|2|3|4|5|custom`
  with the standing value selected (3) and the control ENABLED on a
  downloading item — never a fake default.
- **Custom**: selecting it reveals the number field + Apply under the
  row (measured: the box visible, the input pre-filled with the
  standing value, computed styles the app's bordered-control recipe —
  `--panel` ground + the `--border-2` ring, 30px height matching the
  dropdown).
- **Apply writes through the save path**: input 7 + Apply → exactly
  one `set_settings {maxConcurrent: 7}` (intercepted at the invoke
  boundary); `get_state` round-trips 7; the live region reads "Now
  downloading up to 7 files at the same time". The Settings → General
  stepper then reads 7 — the modal and the Settings page read and
  write the same value. Reopening the modal: the dropdown sits on
  Custom with the field at 7.
- **A direct selection** (5): one `set_settings {maxConcurrent: 5}`,
  the live region updated, the dropdown reading 5.
- **The clamp**: input 99 + Apply writes 10 (the Settings stepper's
  1–10 range), `get_state` confirming.
- **The completed item** (`&queue=review`): the select, the number
  field and the Apply all render DISABLED, the rows not draggable, the
  live region "Download complete." (§10.8's read-only rule).
- **375px narrow**: the custom row 295px inside the 327px modal, the
  input 84px, no horizontal overflow (scrollWidth = clientWidth = 375).

### Captures (PIL-verified non-blank)

| File | Content |
|---|---|
| `modal-custom-open.png` | The modal with Custom selected — the number field + Apply revealed under the max-simultaneous row, the app's bordered-control recipe |
| `modal-custom-narrow.png` | The same at 375px — the custom row fits, no overflow |
| `modal-completed.png` | The completed item's read-only modal — the control disabled, "Download complete." in the live region |

No VLM round this session: the §5 surface is wiring, not pixels —
every claim above is a DOM measurement or an intercepted write, the
pixel-level contracts having carried their PASS at Session B (the
lane's protocol: VLM rounds per session where there are pixels to
judge; here the two real finds would be invisible to a VLM by
construction). The evidence JSON: `evidence-session-c.json`.

**Session C verdict: PASS** on every §5 contract the mock can prove —
the effect contract pinned by source asserts, the drop sequence
landing with its single authoritative write, the stability leg holding
the nodes through the live tick, the max-simultaneous round-trip
through the real save path (both branches, the clamp, the completed
disable, the narrow fit). The owner's native-gesture verification
rides the checkpoint as the lane's standing split allows. The contract
asserts grew 92 → 103 (11 new §5 asserts, the one stale §4 placeholder
pin updated in place).

## The lane's verdict (Session C close, 2026-12-26)

**The Torrent UX Fixes lane: PASS end to end** — Sessions A + B + C
every contract proven (the motion, the button, the magnet details, the
flash trace, the modal's visual contract, the drag's effect contract
+ synthetic drop + stability, the max-simultaneous round-trip), the
contract asserts 51 → 103 across the lane, the battery green before
and after every session (cargo 166/0/12 + 16/0/0 identical
throughout). The v0.13.11 release rides the lane: release 498448066
published live, the extension assets from the tag's exact source,
re-verified unauthenticated. The Windows installer + SHA256SUMS are
the lane's one honest remainder (the #103 precedent — this pass's
apt.llvm.org pool down, every package 404; the release body states
it exactly; a follow-up out-of-CI pass attaches them). The owner's
native-gesture verification of the modal drag rides the checkpoint,
the README note PENDING.


## The second live checkpoint (2026-12-26, hours after v0.13.12)

**The verdict, recorded either way:** the owner ran the v0.13.12 build
live and reported ten new items (the details in
TORRENT-MODAL-SORT-AND-POLISH-SPEC.md, DECISIONS #112). Of the six
v0.13.12 fixes: **the handles/drag work** ("the handles work
properly" — the pointer drag's live verification PASSED, the Session C
fallback's own checkpoint closed), the mechanics of the dropdowns/
default/spacing landed — and the close-bug (both affordances dead
live while the wiring exists) is the one regression, spec'd §1 with
its diagnosis ladder (the stacking suspect: `.tf-x` has no z-index
under the full-width `.tf-head` box; the elementFromPoint test
decides). The chevron's geometry fixed but its OPTICAL centering
remains (§4 — the glyph's 9.5/8.5 asymmetry). The ten items are
spec'd, not implemented, by the owner's explicit instruction; the
next session implements against the spec.
