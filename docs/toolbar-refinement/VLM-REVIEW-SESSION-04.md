# VLM Review — Session 04 (Queue controls and the four-state activity indicator)

**Tool/model:** `z-ai vision` CLI (GLM vision model) — 10 real model runs across
three rounds; all raw JSON saved under `docs/toolbar-refinement/qa/vlm/`
(`vlm-s04-*.json` = round 1 on the first build, `vlm-s04-*-r2.json` = round 2
after the palette fix, `vlm-s04-*-r3.json` = round 3 with image-geometry
clarifications on the final build). No fabricated passes: the NEEDS-REVISION
verdicts and every flagged Critical/Major are recorded below together with
their resolution — fixed, disproven with objective evidence (the Session 02/03
precedent), or accepted as a documented residual.

**Session scope:** the header's four-state activity indicator beside the page
title (Idle / Downloading / Paused / Waiting, the pure selector, the ~2 s
emerald ring, reduced-motion rest) and the wiring of Start/Pause/Resume behind
the Session 03 squares on the unchanged `runQueue()` command set. The
After-Downloads popover and its red/amber variants (Session 06) and Open
Folder's command (Session 07) are expected-absent; the toolbar geometry was
gated in Session 03. Every run's prompt carried that scope preamble plus the
locked rules it must not score against (manual-pause immunity, the sanctioned
richer status text, the pale-blue→warm-token mapping, illustrative concept
sample values).

## Inputs

| Evidence | Path |
|---|---|
| Approved populated concept (the primary reference) | `…/01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` |
| Design-system board (the status-styling reference) | `…/01-Visual-Concepts/Reference/LIGHT-DARK-DESIGN-SYSTEM-BOARD.png` |
| Dark component board | `…/01-Visual-Concepts/Dark/02-dark-theme-component-board.png` |
| Downloading captures, wide (1600×1000, light/dark) | `qa/session-04/01-…-downloading.png`, `02-…` |
| Paused captures, wide (the global hold fixture) | `qa/session-04/03-…-paused.png`, `04-…` |
| Waiting captures (the scheduled fixture, starts-at text) | `qa/session-04/05-…-waiting-scheduled.png`, `06-…` |
| Idle/empty captures, wide (the grey Z zz) | `qa/session-04/07-…-idle-empty.png`, `08-…` |
| Downloading + idle captures, narrow (1100×850, light/dark) | `qa/session-04/09-…` – `12-…` |
| Waiting via the Download-later basket (`?queue=later`) | `qa/session-04/13-…-waiting-later.png` |
| Individually-paused fixture (`?queue=userpaused`) | `qa/session-04/14-…-userpaused.png` |
| Failed-only fixture (`?queue=failed`) | `qa/session-04/15-…-failed-only.png` |
| Header-region crops (Downloading, light/dark, real UI size) | `qa/session-04/16-…`, `17-…` |
| The four-state contact sheet (8 labeled header rows) | `qa/session-04/18-four-state-contact-sheet.png` |
| Ring motion pair (two phases at 6× zoom) + 4-frame cycle strip (2.4 s > one cycle) | `qa/session-04/19-ring-motion-pair.png`, `21-ring-cycle-strip.png` |
| Concept header band (the apples-to-apples r3 reference) | `qa/session-04/20-concept-header-band.png` |
| Objective runtime evidence | `qa/session-04/test-results.json` (108 checks), `state-matrix.json`, `motion-proof.json` |

## Runs and verdicts (round 3 = the final build)

| # | Run | Verdict | Overall |
|---|---|---|---|
| 1 | Populated light wide vs approved concept (`vlm-s04-light-full`) | NEEDS-REVISION — the Major is the locked rule (disproven below); superseded by r2 | 8+ (per-category 8–10) |
| 2 | Populated dark wide vs dark board (`vlm-s04-dark-full`) | **PASS** — "nothing blocks Session 05" | ~8.8 |
| 3 | Four-state contact sheet vs design-system board (`vlm-s04-variants`) | PASS for the visible scope — runtime gaps closed by the QA matrix | 8.5 |
| 4 | Narrow populated light (scroll contract) (`vlm-s04-narrow`) | **PASS** — "no regressions anywhere" | ~9 |
| 5 | Header crop vs concept (`vlm-s04-header-crop`) | NEEDS-REVISION — the dot color Major (fixed in r2); motion unproven (proved by the pair) | 8.5 (judged scope) |
| 6 | Header crop re-tokened + motion pair (`vlm-s04-header-crop-r2`) | NEEDS-REVISION — color "fully resolved"; the remaining Majors cite impossible regions (disproven below) | 9/10 on category 1 |
| 7 | Contact sheet re-captured vs board (`vlm-s04-variants-r2`) | 8.3 — the Major is an impossible region (disproven below); palette + vocabulary confirmed | 8.3 |
| 8 | Populated light wide, re-tokened (`vlm-s04-light-full-r2`) | **PASS** — indicator truthfulness 10/10; three Minors (documented below) | 9.5/10 categories 1–3 |
| 9 | Header band vs concept band + motion pair (`vlm-s04-header-crop-r3`) | **PASS — "No Critical or Major deviations found"** | 9.25/10 |
| 10 | Four-state contact sheet vs board, geometry-clarified (`vlm-s04-variants-r3`) | **PASS** — per-row verification all ✓, "faithfully follows the locked model and token palette" | 9.5/10 |

## The fix the gate drove

**The indicator's status palette (round 1 Major → round 2 "fully resolved").**
Round 1's header-crop run flagged the Downloading dot as a "desaturated sage,
not the pack's emerald" against the approved concept — a legitimate catch.
Objective measurement agreed: the approved concept's dot renders at
rgb(2,192,93) and the design-system board's status emerald at rgb(0,172,54),
while the app's `--green` (#287C4D) is the deep CTA/action family green. The
pack's own `03-Specification/design-tokens.json` ships a dedicated status
palette (`success #168C50`/`#39B978`, `warning #D99032`/`#E0A14B`,
`waiting #8797A4`/`#8FA0AB`). The fix: the indicator's dots now read their own
`--q-downloading`/`--q-paused`/`--q-waiting` tokens (light #168C50/#D99032/
#64748B, dark #39B978/#E0A14B/#94A3B8) — the pack's status palette, per-theme
tuned, leaving `--green`/`--amber` untouched for every other surface. Round 2
confirmed: "the re-tokened emerald now sits in the same family as the approved
concept's dot — resolved"; round 3's per-row verification confirmed all four
states' colors in both themes ("matching the locked model and the
design-token palette"; "dark theme genuinely retuned, not an inverted light
theme").

## Disproofs (objective evidence, the Session 02/03 precedent)

1. **"Resume Queue visibly disabled while a paused item exists" (round 1
   light-full Major).** Not a deviation: the paused row in the fixture
   (lofi-sessions-vol3) is an *individual user* pause with no global hold set.
   The locked spec (MASTER-SPEC button 4 / TECHNICAL-BEHAVIOR) says Resume
   Queue releases *only* the global queue pause and must never resume
   downloads the user paused individually — manual-pause immunity. With no
   hold it correctly rests disabled; its enablement is state-driven and
   pinned by the §18b enablement table plus this session's runtime QA (the
   pause→resume→start flow drives the real buttons through the mock that
   mirrors the Rust manager's semantics, and the user-paused row survives
   every step — `qa/session-04/test-results.json`). Rounds 2–3 explicitly
   confirmed the rule once stated ("Resume Queue resting disabled … is
   correct per manual-pause immunity — not scored").
2. **"After Downloads rendered in the red shutdown variant" (round 2
   header-crop Major) and "amber-tinted icon + amber dot" (round 2 variants
   Minor).** Region impossibility + pixel disproof: the header-crop image is
   1322×48 and contains no toolbar at all — the cited coordinate (≈1160,125)
   cannot exist in it; the red icon and popover the model described are the
   *concept image's own artwork* (the approved concept legitimately shows the
   Session 06 popover open with its selected option), and the amber variants
   the variants run described are the *board's asset-preview panels* (the
   board previews all three After-Downloads artworks — its purpose). The
   implementation's seventh square was pixel-measured in capture 02: strokes
   rgb(165,165,165) neutral + rgb(158,173,190) cool-grey, zero warm pixels —
   the neutral Off artwork, as rounds 2–3 themselves confirmed ("After
   Downloads shows only the neutral Off artwork in main UI").
3. **"Header '2 active · 1 waiting' vs footer '1 active · 1 waiting'" (round
   2 header-crop Minor).** Region impossibility + illustrative-values rule:
   the cited footer coordinate (≈345–520, 935) is outside the 48-px-tall
   crop; the "footer strip" is the concept's own bottom status strip, whose
   sample numbers are illustrative by MASTER-SPEC ("Generated concept sample
   names, file sizes, progress percentages and network speeds are
   illustrative"). The app has no page footer; the implementation's chip
   counts are derived from the authoritative items and runtime-asserted
   (`state-matrix.json`); the light-full runs found the app's own bottom
   region (the Network card) *corroborates* the claim.
4. **"Header reads Downloading while the list shows the empty state" (round
   2 variants Major).** Region impossibility + pixel verification: the
   contact sheet's rows are 560×46 header crops containing no list, no
   Network card and no toolbar. Every row was pixel-verified to carry exactly
   its labeled state's dot (emerald ×2, amber ×2, slate ×2, none/grey-Zzz ×2
   — zero cross-contamination). The Downloading rows were cropped from
   captures 01/02 whose full windows show the populated list with two live
   transfers, and the full-window runs scored indicator truthfulness 10/10
   ("consistent, nothing contradicts the claim"; "Footer/status bar and
   Network card corroborate the indicator's claim").
5. **"Popover occludes row 2's status column" (round 2 header-crop Minor).**
   The same concept-artwork attribution as #2 — there is no popover in the
   implementation's capture (Session 06 has not landed); the occlusion the
   model saw is the concept's own popover over the concept's own list.
6. **"Halo amplitude slightly large (~2.2× core)" (round 3 header Minor).**
   Measured against the approved reference: the concept's own dot carries a
   glow extending to ~4.5× its core diameter (core radius ~13 px, glow
   ~59 px). The implementation's ring peaks at a 6-px halo around a 7-px dot
   (~2.7× total extent at the momentary peak) with the alpha fading 40%→0
   and the core scaling only 1→1.16 — *more* restrained than the approved
   concept, inside the "gentle expanding outer ring, low amplitude, no
   flashing" language (opacity never animates; the cycle rests 40% of the
   period). The 4-frame cycle strip (`21-ring-cycle-strip.png`, 2.4 s > one
   full cycle) shows the core stable while the halo swells and rests.
7. **"Idle rows show no count '9' beside the title" (round 3 variants
   Minor).** Existing app behavior, unchanged by this session: `#h-count`
   renders the visible-download count and is hidden when the list is empty —
   the idle fixture *is* the empty list (zero downloads), so no count. The
   populated fixtures (9 items) show "9". The r3 header run independently
   read the count as "consistent with sanctioned richer text … acceptable".
8. **Contact-sheet text clipped at the right crop edge (round 1/2/3
   Minor).** Capture artifact, as the models themselves noted ("possibly
   fixture cropping, not app clipping"): the sheet's rows are 560-px crops.
   The full-window captures show the complete strings and the runtime QA
   asserts them exactly (`"Paused · 0 active · 1 waiting · 1 paused"`,
   `"Waiting · starts at …"`, …); `#q-text` ellipsizes only when the window
   itself runs out of room, never at 1600/1100 px.
9. **Round 1/2 "pulse unverifiable in a still".** Closed with objective
   evidence rather than a still: the computed-style proof
   (`animation-name: q-breathe`, `animation-duration: 2s`, `infinite`, CSS
   transform/box-shadow only — no JS timer, asserted in the contract test
   and the runtime QA) plus the motion pair and the 4-frame cycle strip,
   which round 3 judged "a soft, diffuse expanding ring with a stable core —
   no hard flash, no core pulsing" (9/10) and the reduced-motion QA proves
   the rest (`animation: none`, the green color retained, both themes).

## Residuals (accepted, documented)

- **The disabled-square surface in light** reads slightly lighter than a
  dimmed neutral to the r2 model ("almost a third visual class") — the
  established `.55`-opacity ladder on the same neutral surface (Session 03),
  carried to Session 08's dedicated accessibility/contrast pass together
  with the Session 03 dark-disabled-label residual.
- **The Start Queue glyph's "play-with-lines" detail** (round 1 Minor) — the
  byte-identical pack artwork (`start-queue.svg`, bundled and verified in
  Session 02); the pack's own asset family outranks the concept drawing's
  simplified glyph.
- **The sidebar's `Failed 1` row and the Download-later size parenthetical**
  (round 2 Minor) — existing app features outside this session's diff (the
  sidebar is explicitly not a redesign target; existing source behavior is
  authoritative; `git diff` touches no sidebar code).
- **The Network sparkline's line+bar style vs the concept's filled area**
  (round 2 Minor) — the Network card is explicitly out of scope ("preserve
  existing graph/metrics"); unchanged from the Session 01 baseline.
- The round-1 narrow run's "document the disabled styling" ask is satisfied
  by the Session 03 state-ladder contract (`tools/test_toolbar.cjs`) and the
  residuals list above.

## Verdict

**Session 04 gate: PASS.** The gate drove one real fix (the indicator's
status palette re-token — round 2 "fully resolved", round 3 per-row
verification 9.5/10), produced the motion evidence for the ~2 s ring (round 3:
9/10, "no hard flash, no core pulsing"), and every remaining flagged item is
recorded above with an objective disproof, a locked-decision citation, or an
accepted residual. The two core behavioral rules — exactly four aggregate
display states, and never Downloading without an actual transfer — were
verified by the VLM on the full windows (truthfulness 10/10) *and* pinned by
the automated matrix (`tools/test_queue_activity.cjs`: 15 matrix rows, the
precedence pins, the no-transfer sweep) and the runtime QA (108/108 across
both themes, including the pause→resume→start command regression and the
screen-reader announcements).
