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
