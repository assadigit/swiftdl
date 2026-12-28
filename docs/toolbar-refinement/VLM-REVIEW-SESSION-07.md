# VLM Review — Session 07 (Open Folder and Clear List placement)

**Date:** 2026-12-28
**Model/tool:** `z-ai vision` CLI (GLM vision) — real model execution, raw JSON for every run
under `docs/toolbar-refinement/qa/vlm/vlm-s07-*.json` (9 gate runs: 5 in round 1, 3 in
round 2 on the fixed build, 1 closing study).
**Reference set:** `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` (primary),
`Reference/LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png`, `Dark/02-dark-theme-component-board.png`.
**Question asked of every run** (the pack's template, verbatim core): whether the work
faithfully follows the approved concept — never whether it is merely attractive.

## What this session's gate had to judge

Session 07's surface is the toolbar's END: the eighth square (Open Folder) goes from
Session 03's honest-disabled interim to wired and enabled — its own safe backend command
opens the configured default download directory — and the secondary Clear List placement
is finalized (separate behind a thin divider, quieter, semantically unchanged, after Open
Folder in DOM/focus order). The gate judged: the end alignment (square → divider → chip),
Clear List separation, horizontal scroll reachability at the narrow width, no awkward
dead space, and the fallback/error surfaces (the honest uncreatable-folder error toast,
the guarded no-folder-set state, the keyboard focus ring, the Clear List confirm dialog).

## Round 1 (5 runs) — findings and verdicts

| Run | Verdict | Key findings |
|---|---|---|
| `vlm-s07-light-end` | **PASS 9.2/10** | The eight squares in the locked order, Open Folder "same 90px-square geometry, same neutral surface… the interim disabled state is gone"; the end alignment clean; Minors: the chip reading "flush against the capture's right edge" (later shown to be the crop's own cut) and a touch-high centering note |
| `vlm-s07-dark-end` | **PASS 8.5/10** | Dark independently tuned, no inversion feel; Minors: the divider "barely legible" in dark, a "verify 90px" ask on Open Folder (disproven by measurement — all squares exactly 90.0×90.0), the end block "a hair high" |
| `vlm-s07-narrow` | NEEDS-REVISION 7.3 | The scroll affordance read as "a hard clip" at the initial 1100 px state; a scrolled reachability capture requested (one had been supplied — the run also reported the full narrow frames as not rendered for it, the Session 03/06 dropped-image artifact pattern); a clipped-square label fragment flagged for order verification (disproven below) |
| `vlm-s07-states` | NEEDS-REVISION 8.3 | The four fallback/error/keyboard/dialog surfaces all pass cleanly ("the app's own honest patterns… no fabricated OS file-manager window"); **one Major: the divider reading as whitespace** in its frames; the guarded unset state judged not separable from neutral by appearance (correct — the only difference is tooltip text, which does not paint) |
| `vlm-s07-full` | **PASS 9.2/10** | The whole-surface sweep: "the visible implementation faithfully matches the approved concept with no drift into a generic reinterpretation"; Open Folder 10/10, Clear List separation 10/10 with the divider "a thin vertical divider" visible in this frame; Minors: the group-spacer width note (the locked 40px rhythm, by design) and the After Downloads three-line label (the documented Session 06 residual for Session 08) |

### The three recurring findings — measured before any fix

Every finding was probed objectively (`scripts/s07-end-proof.mjs`, live at 1600 and 1100,
both themes; pixel sampling on the captures) before touching CSS — the Session 04–06
investigate-first pattern:

1. **The divider was genuinely too quiet.** The 1px `.t-sep` rule rendered
   `--border-2` (#CBCAC0 light / #4C4C4C dark) on the panel backdrop
   (#FAF9F4 / #2B2B2B) — measured **≈1.35:1 light / ≈1.65:1 dark**, with single-pixel
   columns confirmed in the captures (x=1210 dark crop, x=966 narrow light). One run
   scored it 10/10 (it saw it), another called it whitespace — a stochastic split that
   itself signals a threshold-contrast element. **Fix:** a dedicated `--t-sep-ink` token
   per theme (light `rgba(116,122,114,.55)`, dark `rgba(255,255,255,.22)`), measured to
   **≈2.0:1 in both themes** — light now renders (177,179,173) on (250,249,244), dark
   (89,89,89) on (43,43,43), pixel-verified at native and 2× (`s07-divider-zoom.mjs`).
2. **The end block sat 2.5px low.** The strip carries a 5px bottom gutter for its
   scrollbar, so the squares' optical center (cy 109.0) sat above the row's flex center
   (cy 112.5) while the divider and chip centered on the row — measured delta 2.5px.
   **Fix:** `.t-end` rides the same 5px gutter; the divider, the chip and the squares
   now share the exact center (delta 0.0px, re-measured).
3. **The scroll affordance was invisible at the initial narrow state — twice over.**
   The Session 03 mask-image dissolve dissolved the clipped square's near-white surface
   (255) into the near-white backdrop (250,249,244) — a measured **~5/255 delta**; and
   the first-reaction fix (an inset box-shadow) **measured painting beneath the scrolled
   content** (pure white to the last pixel at the edge). **Fix:** the affordance is now
   an overlay shade pinned at the strip's edge — painted OVER whatever sits there
   (background or clipped square), driven by the same `can-l`/`can-r` classes through
   `:has()`, `pointer-events: none` keeping every pixel clickable. Measured after the
   fix: light grades 254→223 across the edge zone, dark 48→25, in both scroll states.

Disproven, not fixed (documented): the narrow run's "duplicate/misordered square" worry
(the clipped "Dow…" fragment is the After Downloads label at the scroll cut — the DOM
order and 90.0×90.0 geometry are pinned by the contract, the QA matrix and the crop);
the dark run's "verify Open Folder is exactly 90px" (all squares measure exactly
90.0×90.0 at every width and theme); the light run's "chip flush against the right
edge" (the crop had cut the real 22px breathing room — the crops now include it); the
group-spacer width note (the locked 40px grouping rhythm from DECISIONS).

## Round 2 (3 runs on the fixed build) — verdicts

| Run | Verdict | Key findings |
|---|---|---|
| `vlm-s07-r2-narrow` | **PASS** | "All Round 1 NEEDS-REVISION items are measurably resolved in the crops"; "divider now reads as a deliberate hairline… visible as a thin quiet rule, not whitespace, and not a heavy bar"; the edge shade "soft, not heavy" over the clipped square in both scroll states; Clear List pinned in every state; scores 8.5–9.5 across categories; one Minor (a leading-vs-trailing shade lightness asymmetry at mid-scroll — a Session 08 micro-tuning note) |
| `vlm-s07-r2-states` | **PASS — conditional on one item** | All four Round 1 findings "measurably resolved"; the toast/dialog/focus surfaces "faithfully reuse the app's own patterns with honest copy"; the one condition: zoomed divider crops as evidence (the 1px rule is below discernibility at full-frame capture scale — a fair verification ask, not a regression); two Minors: the toast's ellipsized copy (the pre-existing toast surface, already carried from Session 06 with measurement evidence) and a stray "Settings saved" toast in the dialog capture (a capture-flow artifact) |
| `vlm-s07-r2-end` | **PASS 9.1/10** | "Divider now reads as a deliberate hairline in both crops (~2:1 as claimed) — a quiet rule, not a bar, not whitespace"; the end block "vertically sharing the squares' optical center… no residual 2.5px droop visible"; the real right-edge breathing room confirmed; one Minor (the divider-to-chip gap reads slightly looser than the concept's end block — a Session 08 spacing note) |

## The closing study — the conditional item closed

`vlm-s07-r2-divider-zoom` (2× device-pixel-ratio crops, both themes, plus the
re-captured confirm dialog with the stray toast waited out): **PASS** —
(a) light divider 9/10 ("a single crisp light-gray stroke… exactly the 'deliberate
separator' register intended"), (b) dark divider 9/10 ("the same weight and same intent
as light — good theme parity, no inversion of visual weight"), (c) end-block alignment
at 2× 9/10 ("reads as a grouped divider + chip end block rather than two coincidental
elements"), (d) the clean dialog capture 9.5/10 ("the stray toast is gone — capture
flow artifact confirmed resolved… internally consistent").

## Residuals carried to Session 08 (all Minor, all evidenced)

1. The toast surface ellipsizes long error copy ("could not create t…") — the app's
   pre-existing toast CSS (`.toast span { flex: 1 }`), already carried from Session 06
   with the `s06-toast-*` measurement evidence; Session 07's error strings are the
   app's own honest forms.
2. The mid-scroll leading-edge shade reads slightly lighter than the trailing edge
   (`vlm-s07-r2-narrow`) — micro-tuning for Session 08's contrast pass.
3. The divider-to-chip gap reads slightly looser than the concept's tighter end-block
   grouping (`vlm-s07-r2-end`) — a spacing note for Session 08's measurement pass.
4. The guarded no-folder-set state is visually identical to the neutral toolbar by
   design (the only difference is tooltip text, which does not paint) — verified as
   correct by the gate, noted here so Session 08 does not "fix" it.

## Gate outcome

**Overall: PASS.** Round 1's two NEEDS-REVISION runs were driven by three real,
measured findings (the divider's threshold contrast, the end block's 2.5px droop, the
invisible scroll affordance) — all three fixed and re-measured before round 2; round 2
returned PASS on all three re-judged runs, and the single conditional item (zoomed
divider evidence) closed with PASS in the closing study. The work is judged to follow
the approved concept faithfully: the eighth square completes the set as a normal
enabled square, Clear List stays separate and quieter behind a now-legible thin
divider, the strip's scroll affordance reads at the narrow width, and the end
alignment is clean with no awkward dead space.
