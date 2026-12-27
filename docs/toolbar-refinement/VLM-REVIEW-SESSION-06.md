# VLM Review — Session 06 (After Downloads power-action popover and safety)

**Date:** 2026-12-28
**Model/tool:** `z-ai vision` CLI (GLM vision) — real model execution, raw JSON for every run
under `docs/toolbar-refinement/qa/vlm/vlm-s06-*.json` (8 gate runs across 2 rounds, plus
the session's pre-work board/concept studies and the toast zoom study noted below).
**Reference set:** `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` (primary),
`Reference/LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png`, `Dark/02-dark-theme-component-board.png`.
**Question asked of every run** (the pack's template, verbatim core): whether the work
faithfully follows the approved concept — never whether it is merely attractive.

## What this session's gate had to judge

Session 06's surface is a state machine on one square: the toolbar is otherwise unchanged
from Sessions 03–05; the session adds (a) the three-option popover (Do nothing / Shut
down computer / Standby) with the pack artwork rows and a right-aligned checkmark,
(b) the stateful square — Off the plain neutral square with **no dot, badge or accent**
(the locked DECISIONS explicitly override the power board's orange-dot suggestion),
Shutdown the pack's red power artwork + the destructive-token hairline ring + label,
Standby the pack's orange crescent + the amber ring + label, surface neutral in all
three states, (c) the safety dialogs (countdown / review gate / held fault) which are
the app's own pre-existing surfaces reused, and (d) the close-state reading (the
Settings-only "Quit SwiftDL+" value renders neutral with no popover checkmark). The
token layer was a designed adaptation the gate was explicitly asked to verify: the
locked DECISIONS say "use the current destructive-action token; reference #DC4949" and
"orange/amber (reference #D99032)" — the icon artwork carries the reference colors, the
ring/label ride the app tokens (`--red` #c23b36/#f0736e, `--amber`), per the Session 05
compact selected-state precedent.

## Round 1 (7 runs) — findings and verdicts

| Run | Verdict | Key findings |
|---|---|---|
| `vlm-s06-light-states` | **PASS 9/10** | "No Critical or Major deviations found in the visible states" — the state progression reads neutral → red → orange, surface neutral throughout; the token rule verified: the red "reads as the app token… not the raw #DC4949" |
| `vlm-s06-dark-states` | **PASS 9.8/10** | "No Critical or Major deviations found in what is visible"; explicitly confirmed the board's orange dot is overridden by the locked DECISIONS ("the absence is correct"); dark independently tuned, no inversion feel |
| `vlm-s06-popover` | **PASS 9.4/10** | Three options with the pack artwork rows, the checkmark right-aligned on the selected row, both themes; the shared-menu surface judged faithful; three Minors (below) |
| `vlm-s06-narrow` | NEEDS-REVISION 6.3 | Two Majors — both one reading: the armed square "clipped mid-square" at 1100 px. Investigated: the strip's **designed initial scroll state** (the last square at the cut behind the edge fade). Disproven in round 2 (below) |
| `vlm-s06-dialogs` | **PASS 9/10** | "No Critical or Major" — the countdown copy ("Every download is paused and its progress saved", ticking counter, Cancel/Postpone), the review gate naming the failed download, the held fault all judged faithful existing surfaces |
| `vlm-s06-close` | **PASS 9/10** | The close state reads "identically to Scheduler/Speed Limiter's neutral weight… does not read as an armed power state" — the honest-reading design goal verified; "nothing on the toolbar reads as armed" |
| `vlm-s06-headers` | **PASS** (all categories 10/10) | The zoom-level check the template asks for: "the red reads as the app token — the slightly muted #c23b36 family, not the raw reference #DC4949 — and the dark red is a lighter contrast-cleared variant (#f0736e family), confirming independent theme tuning"; "no colored background fill, no dot, no badge… the armed tile's width and footprint match the adjacent squares" |

### The narrow-width claim — round 2's disproof (the Sessions 03–05 pattern)

Round 1 read the strip's **initial** scroll position at 1100 px — where the last square
sits at the scroll cut behind the designed right-edge fade — as a clipped-label defect.
The objective evidence assembled before the re-run:

- **DOM geometry** (`scripts/s06-narrow-proof.mjs`, live at 1100×850): every one of the
  eight squares measures exactly 90.0×90.0 with its full label in the DOM; the strip's
  scrollWidth is 850 px against a 698 px viewport — it scrolls **only** at the constrained
  width (at 1600/1366 the row fits, the Session 03 QA's own matrix).
- **Scroll reachability**: 64 px of scroll brings the armed After Downloads square fully
  inside the viewport — two new captures (`23/24-narrow-*-scrolled-full.png`) show the
  square complete with label, ring and artwork, Open Folder and Clear List reachable
  beyond it; keyboard focus recenters any focused square (the Session 03 contract).
- The locked rule round 1 quoted — "no silent action removal, no premature icon-only
  conversion" — is satisfied exactly: nothing is removed, nothing converts, the scroll
  is the designed reachability path.

**Round 2 (`vlm-s06-narrow-r2`) — PASS 10/10 on all four categories.** The model's own
framing correction: "Round 1 scored the initial-state cut square as a clipped-label
defect. The evidence pair disproofs that reading: the partial square at the cut is the
designed scroll affordance (edge fade present)… DECISIONS satisfied verbatim." It further
noted the fade "preserves the variant color (red/amber) through the fade — a nice
detail." No Critical or Major deviations; two cosmetic Minors (the faded label hint
reads "Dow…" — the actual label showing through the designed fade — and the symmetric
left-edge fade after scrolling).

### The toast zoom study — a surface observation, out of this session's scope

The popover run's Minor "confirmation toast text truncates" was investigated to ground:
a zoom study confirmed the clip is real ("After downloads — …" with an ellipsis), and a
live DOM measurement found the mechanism: the app's pre-existing toast CSS applies
`flex: 1` to **both** spans inside a toast (`.toast span` matches the icon span and the
text span), so the two split the pill and the text ellipsizes (`nowrap` + `ellipsis`)
beyond its half. The baseline proof: the app's own established Session 05 toast
"Speed limited to 5.00 MB/s" measures the same clip (client 102 px vs scroll 174 px,
`scripts/s06-toast-app-baseline.mjs`), and the app's existing copies run longer than
Session 06's ("Shutdown cancelled — downloads resume as the schedule allows", 63 chars).
This is the app's established toast surface, not a Session 06 regression; the Session 06
copy stays consistent with the family. Carried to Session 08's visual/accessibility pass
as an observation with the measurement evidence.

### Remaining Minors (documented residuals)

1. **Popover anchor offset** — the implementation's popover sits slightly higher/closer
   to the square than the concept's generous offset, left-anchored (the shared
   `showMenu` convention every popover in the app uses, VLM-accepted since Session 05 for
   the limiter). Judged faithful in the popover run (9.4); residual note for Session 08's
   fine pass.
2. **Popover row glyph size** — the rows' pack artwork renders at the menu-icon size
   (15 px, the app's established `.menu svg.ic` size) rather than the concept's larger
   row art. Consistency with the app's own menu language won by design; the standby
   crescent reads thinner at this size — noted for Session 08.
3. **Dark ring-contrast margin** (the popover run's Minor on capture 11) — the same
   carried residual as Sessions 04/05 (the armed rings' legibility on dark is acceptable
   but thin at a glance); already scheduled for Session 08's accessibility pass.
4. **Shutdown hairline "slightly more present than subtle" at zoom** (light run) — the
   ring is the sanctioned Session 05 treatment shape at the same 45% mix the amber pair
   uses; "still reads as a hairline" per the run itself. No change.
5. **Modal overlaps** (dialogs run) — countdown/gate dialogs overlap content by design;
   the Settings footer clipping in the alignment capture is the dialog's own scroll
   behavior. Existing surfaces, unchanged.
6. **Coverage-gap Minors in per-run scopes** (dark run) — by run design; the popover run
   carries the dark popover captures (11/12), the narrow run the narrow states, the
   dialogs run the safety surfaces.

## Verdict

**Overall gate verdict: PASS.** Eight real model runs across two rounds (light 9.0,
dark 9.8, popover 9.4, dialogs 9.0, close 9.0, headers 10/10 categories, narrow-r2
10/10 after the disproof), plus the toast zoom study and the narrow-proof capture
script. The stateful square, the popover, the safety surfaces and the honest close
reading were each judged to faithfully follow the approved concept and the locked
decisions — with the token-layer adaptations, the no-dot Off rule, the neutral surfaces
and the three-state progression explicitly verified rather than assumed. No Critical or
Major deviation stands; the six residuals above are documented with evidence and
scheduled (Session 08's visual/accessibility pass) or reconciled by the locked decisions
themselves. Raw JSON for every run: `qa/vlm/vlm-s06-*.json`.
