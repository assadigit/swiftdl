# VLM Review — Session 09 (Final acceptance)

**Date:** 2026-12-28
**Model/tool:** `z-ai vision` CLI (GLM vision) — real model execution, raw JSON for every run
under `docs/toolbar-refinement/qa/vlm/vlm-s09-*.json` (17 gate runs: the 8 mandatory full-pass
frames, the family/hdpi/states evidence runs, and the five r2 splits that resolved one
dropped-image runner artifact).
**Reference set:** `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` (primary),
`Reference/LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png`, `Reference/FILE-TYPE-ICON-STYLE-SHEET.png`,
`Reference/LIGHT-DARK-DESIGN-SYSTEM-BOARD.png`, `Dark/02-dark-theme-component-board.png`.
**Question asked of every run** (the pack's template, verbatim core): whether the work
faithfully follows the approved concept — never whether it is merely attractive — ending with
the template's explicit ask: "does this faithfully follow the approved concept, or has it
drifted into a generic interpretation?"

## What this gate had to judge

Session 09 is the final acceptance pass. No UI change happened since Session 08's all-PASS
gate (proven pixel-wise: this session's four idle mandatory frames measure **mean delta 0.0 /
changed 0.0 %** against the committed Session 08 gate captures — `qa/session-09/pil-report.json`),
so this gate's job was to confirm the assembled whole: the **mandatory full pass**
(idle + active × light + dark × wide 1600 + narrow 1100) plus final evidence runs for the
power states and popover, the file-type icon family, the state treatment set (ladder, armed
rings, focus ring, wrapped toast) and the 2× DPI crispness.

## The runs, verdicts

**The mandatory full pass (8 runs):**

| Run | Verdict | Key findings |
|---|---|---|
| `vlm-s09-idle-light-wide` | **PASS 9.3/10** | The locked order, the sole emerald CTA, the greyed-out disabled reading "clearly inert, clearly still buttons", no regressions; three Minors (the standing spacing-rhythm note + two advisory) |
| `vlm-s09-idle-dark-wide` | **PASS 9.4/10** | "Dark independently tuned, no inversion feel"; zero deviations beyond two advisory Minors |
| `vlm-s09-idle-light-narrow` | **PASS 9.4/10** | Strip scrolls cleanly, Clear List pinned, edge shade affordance present; the scroll-edge cut correctly read as scroll behavior, not breakage |
| `vlm-s09-idle-dark-narrow` | **PASS 9.6/10** | The disabled squares 10/10; three Minors (below) |
| `vlm-s09-active-light-wide` | **PASS 8.7/10** | The whole-surface sweep vs the approved concept: rows/sidebar/Network card "no regressions"; the standing concept-reconciliation Minors (group rhythm, the concept's armed After Downloads square, the concept-only footer bar) |
| `vlm-s09-active-dark-wide` | **PASS 9.3/10** | "32 px icon boxes reading proportionally correct against the concept's ratio"; dark's own tuning everywhere |
| `vlm-s09-active-light-narrow` | **PASS 9.5/10** | "Critical: none. Major: none." |
| `vlm-s09-active-dark-narrow` | **NEEDS-REVISION 9.0/10** — one Major, reconciled below | The initial-state square cut at the strip edge read as a "clipped label"; the objective narrow-proof disproves the reading (see below) |

**The evidence runs (9):**

| Run | Verdict | Key findings |
|---|---|---|
| `vlm-s09-power` (round 1, 6 images) | artifact | The dropped-image runner artifact: the model received only 2 of 6 images and honestly marked the rest N/V (its "Major" was the evidence gap itself, not a UI deviation) — the Session 03 precedent |
| `vlm-s09-power-r2` (light pair, 3 images) | **PASS 9.6/10** | Shutdown red + hairline ring + neutral surface "correct"; Standby amber correct |
| `vlm-s09-power-r2b` (dark pair, 3 images) | **PASS 10/10** | Both power states perfect on graphite |
| `vlm-s09-power-r2c` (popover, both themes) | **PASS 9.3/10** | Anchored placement, the three locked options, the checkmark on Shut down computer, legible in both themes |
| `vlm-s09-family` (file-type family, 4 images) | **PASS 9.7/10** | "Distinctness (12 categories) — PASS… every category reads as its own mark at row scale"; both themes carry their own exports |
| `vlm-s09-states-r2` (state ladder, both themes) | **PASS 9.7/10** | The greyed-out reading confirmed in both themes; hover restraint confirmed |
| `vlm-s09-states-rings` (armed rings, both themes) | **PASS 9.4/10** | Ring tint + label only, surface neutral, no fill — "correct" in both themes; one Major (the light ring's perceived weight) reconciled below with the model's own note that it "does not block" |
| `vlm-s09-states-tail` (focus + toast) | **PASS 9.6/10** | The focus ring visible at the window minimum; the wrapped full-copy toast clean in both themes |
| `vlm-s09-hdpi` (2× DPI pair) | **PASS 9.2/10** | Icons, labels, hairlines and elevation read cleanly at double density |

## The two flagged Majors — objectively reconciled (the s03–s08 pattern)

1. **The dark-narrow scroll-edge cut** (`vlm-s09-active-dark-narrow`): the model read the
   square cut at the strip's right edge (scroll position 0, 1100 px) as a label that "must
   remain intact during horizontal scroll". **Disproven by measurement this session**
   (`scripts/s09-narrow-proof.mjs` → `qa/session-09/narrow-proof.json`, both themes ×
   1100/820): at rest every square keeps its full 90.0×90.0 geometry and its full-size 12 px
   label — the cut is the scroll container's edge, not a damaged label; one End key lands
   focus on the eighth square, brings it **fully inside the viewport with its whole
   "Open Folder" label visible**, with Clear List visible beside it — at both widths, both
   themes. This is DECISIONS' locked responsive rule verbatim: "toolbar action strip scrolls
   horizontally; no silent action removal, no premature icon-only conversion, no wrapping" —
   the same designed reading every gate since Session 03 has reconciled (VLM-REVIEW-SESSION-08
   item 7), and the same frame scored **PASS 9.5 with "Critical: none. Major: none."** in this
   session's light-narrow run.
2. **The light armed rings' perceived weight** (`vlm-s09-states-rings`): the model read the
   light armed rings as "noticeably darker/thicker than the unarmed squares" while itself
   scoring the run PASS 9.4 and calling it "a token-strength correction, not a conceptual
   betrayal… it does not block". **Disproven by measurement** (`scripts/s09-ring-proof.mjs` →
   `qa/session-09/ring-proof.json`): armed and unarmed rings share the **identical
   `0 0 0 1px` box-shadow geometry** in both themes — the ring is never thicker; only the
   tint differs. The tint strengths are the locked gate-driven values: light amber/red 45 %,
   slate 60 % — the slate mix was **raised from 45 % to 60 % by Session 05's own VLM gate**
   precisely because the subtler ring "read as no state cue at all" (the in-source comment
   documents the decision), and Session 08's visual-a11y contract pins light's mixes as the
   approved, untouched state while dark took the +10 step. Weakening them now would reverse a
   locked decision and re-break the state cue those gates demanded.

The one process artifact: `vlm-s09-power` round 1 attached 6 images and the runner delivered
only 2 — the model honestly refused to judge what it could not see (marked N/V). Re-split at
the proven 3-images-per-run bound, all three power runs delivered fully and passed (the
Session 03 "dropped-image runner artifact" precedent, same resolution).

## The Minors — measured, reconciled, or carried (all advisory at final acceptance)

1. **The standing carried set from Session 08** remains by locked decision: the divider's
   ~2:1 hairline (the locked reading); the light Paused dot at #D99032 2.49:1 under the
   "not required for understanding" exemption; the header's own ellipsis behavior at the 820
   minimum (pre-existing, out of scope); the dark disabled ink at 3.87:1 (the standard
   greyed-out register); the toast icon's first-line alignment; the concept's footer status
   bar (concept-only chrome).
2. **The Scheduler calendar glyph's small blue accent** (`idle-dark-narrow`): part of the
   pack's own canonical Scheduler artwork (locked: never redrawn) — the artwork's
   calendar-day accent, not a state dot; the square's armed state is the slate ring, gated
   separately.
3. **The fold-corner detail not resolvable at the ~28–32 px row scale** (`family`): expected
   rasterization at the locked row tile size — the family run itself scores the silhouette
   and padding PASS; the full glossy artwork lives in the board/spec context.
4. **Data vs Other read as near-identical neutrals at row scale** (`family`): both neutral by
   design, distinguishable by glyph — a note for a future pack revision, not a code change.
5. **The concept's uniform square gaps vs the locked group rhythm** (`active-light-wide`):
   the standing reconciliation — DECISIONS mandates "Group actions with spacing, not heavy
   boxes" and Session 03's gate drove the rhythm; decisions outrank the concept's own
   rendering.
6. **The concept's armed After Downloads square + the concept-only footer bar**
   (`active-light-wide`): the standing reconciliations — the concept frame illustrates the
   armed state; the locked resting rule is Off = neutral; the footer is concept-only chrome.

## Verdict

**Overall gate verdict: PASS.** Seventeen real model runs: the mandatory full pass
(9.3 / 9.4 / 9.4 / 9.6 / 8.7 / 9.3 / 9.5 / 9.0-reconciled) plus the evidence runs
(power 9.6 / 10 / 9.3, family 9.7, states 9.7 / 9.4 / 9.6, hdpi 9.2) — **zero Critical
deviations in any run**; the two flagged Majors are both objectively reconciled to locked
decisions with fresh measurement evidence (the narrow-proof and the ring-proof), and the one
process artifact was resolved by re-splitting the affected run (all three replacement runs
PASS). The final assembled surface — the eight-square toolbar in the locked order, the
four-state indicator, the power states and popover, the file-type family, the state ladder,
both themes independently tuned — is confirmed to faithfully follow the approved concept.
Raw JSON for every run: `qa/vlm/vlm-s09-*.json`.
