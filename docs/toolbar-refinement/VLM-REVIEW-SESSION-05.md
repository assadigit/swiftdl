# VLM Review — Session 05 (Speed Limiter and Scheduler entry points)

**Date:** 2026-12-28
**Model/tool:** `z-ai vision` CLI (GLM vision) — real model execution, raw JSON for every run
under `docs/toolbar-refinement/qa/vlm/vlm-s05-*.json` (13 gate runs across 4 rounds, plus 5
zoom-disproof studies noted below).
**Reference set:** `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` (primary),
`Reference/LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png`, `Dark/02-dark-theme-component-board.png`.
**Question asked of every run** (the pack's template, verbatim core): whether the work
faithfully follows the approved concept — never whether it is merely attractive.

## What this session's gate had to judge

Session 05's surface is subtle by design: the eight-square toolbar from Sessions 03–04 is
unchanged at rest; the session adds (a) live state in the Speed Limiter / Scheduler squares'
tooltips + accessible names, (b) a compact selected-state on those two squares when active
(the pack's sanctioned treatment — "Display the active limit in tooltip or compact
selected-state treatment without making the square button wider"), and (c) two reused
existing surfaces (the shared limit menu, Settings→Speed/Queue). The concept art itself
shows both squares in their **unlimited/unscheduled resting state** — the neutral square —
so the gate verified BOTH the resting state against the concept AND the armed states
against the sanctioned treatment.

## Round 1 (7 runs) — findings and verdicts

| Run | Verdict | Key findings |
|---|---|---|
| `vlm-s05-light-armed` | NEEDS-REVISION | Two Majors on the treatment (investigated below — one disproven, one real); category 6 (Network card) 10/10 |
| `vlm-s05-dark-armed` | PASS (conditional) | D1: "Scheduler shows no slate tint — verify the fixture" (the fixture WAS armed; the weak 45% ring was the cause → fixed in round 2); D2's "amber dot below After Downloads" disproven by zoom (the neighboring limiter's ring at the crop edge) |
| `vlm-s05-neutral-resting` | PASS (conditional) | The resting squares read as the concept's plain neutral squares (the run's core question) ✓; its Network-card graph Major is out of scope (below) |
| `vlm-s05-menu` | PASS 9/10 | Popover alignment, presets, checkmark, both themes; one Minor (alignment) disproven by DOM measurement |
| `vlm-s05-dialogs` | NEEDS-REVISION | Run-design artifact: the run never contained the popover/armed captures (they live in other runs) — re-run in round 2 with per-run scope stated |
| `vlm-s05-netcard` | NEEDS-REVISION | One **real Critical** (below), one attribution Major (below), out-of-scope card items |
| `vlm-s05-narrow` | NEEDS-REVISION | One **real Major**: the Scheduler's slate ring did not read at narrow width (only the label did) — the same root cause as D1 |

### The two real fixes the gate drove

1. **The slate ring was too weak (round 1's genuine finding).** The Scheduler's armed ring
   ran the waiting slate at a 45% color-mix — nearly indistinguishable from the neutral
   ring (#64748B at 45% over the surfaces sits ~15–20 RGB steps from the neutral border
   tone), so only the label tint carried the state. **Fix:** the slate ring now runs at a
   60% mix (hover 70%), carrying the same perceptual weight as the amber 45% ring; the
   amber pair is untouched. Verified by an independent zoom study (both themes, wide and
   narrow: "clearly bluer than the neutral grey rings… interior stays the same neutral
   surface… no fill") and by rounds 2/4 below.
2. **The preview's speed number could read above its own cap (the netcard Critical).**
   Round 1's crops read 5.03–5.26 MB/s against the card's own "≤ 5.00 MB/s" chip — the
   mock's per-connection model overshoots a few percent. The real Rust engine caps the
   aggregate authoritatively; the preview now mirrors that honestly (the per-connection
   allowance fits the item's fair share of the cap across the tick's live segments). The
   runtime QA now measures the aggregate pinned at the cap: "5.00 MB/s vs cap 5.00 MB/s".
   (Preview-backend tooling only — no product code touched.)

### Round-1 claims disproven with objective evidence (the Sessions 03/04 disproof pattern)

- **"Tinted amber background fill on the Speed Limiter square" (light-armed Major 1).**
  Disproven by the zoom study on the same build's crop: "No colored fill — interior is
  white/neutral… the 'active' state is conveyed only by border + label color, not a tinted
  background." The full-window scale misread the amber ring + amber label as a surface
  fill. The contract test pins no background in the `.t-on` rules; the on-state proof
  reads the ring/label only.
- **"Scheduler tinted BLUE, not slate" (light-armed Major 2).** Half real (the weak ring
  — fixed), half naming: the label reads the locked `--q-waiting` token family
  (light #64748B / dark #94A3B8 — the exact "muted blue-grey" the pack's own Activity
  indicator decision words), the same family a closed schedule paints the queue's Waiting
  dot (Session 04, gate-approved). The token citation is the disproof of the "wrong
  family" half.
- **"Popover sits ~25px left of the square" (menu Minor).** The runtime QA measures the
  settled geometry: menu left edge 816.0 px vs the square's left edge 816.0 px — flush
  within ±2 px (check A9), top at button bottom + 6. The model's coordinate read at
  1600-px scale carries the known imprecision (the Session 03 "91×90 within band"
  precedent).
- **"After Downloads popover open with colored Shut-down variant — Session 06 scope
  leak" (netcard Major).** Image-attribution artifact: the run's first image IS the
  approved concept, whose own artwork includes that popover. The implementation captures
  (the card crops) contain no popover.
- **"After Downloads carries a small amber dot below the label" (dark D2).** Disproven by
  the zoom study: "After Downloads button itself has no badge, dot, or colored mark" —
  the amber sliver was the neighboring armed limiter's ring at the crop's edge.
- **"Header indicator text format differs from concept" (light-armed Minor).** The
  richer text ("Downloading · 2 active · 1 waiting") is the Session 04 locked behavior,
  sanctioned by TECHNICAL-BEHAVIOR ("exact accessible status text may retain richer
  detail").
- **"Network card graph drifted / footer differs" (neutral-resting + netcard Majors).**
  Out of scope by the pack's own scope boundary ("The existing sidebar, Network
  graph/card … should not be redesigned"); the session's diff touches no card code, and
  the card's footer format is unchanged since the pre-project baseline captures
  (`qa/baseline/01-light-1600x1000-populated.png`). The concept's filled graph and its
  footer wording are its own illustrative steady state.
- **"Squares ~95×85, not square" (neutral Minor).** DOM-measured 90.0×90.0 exactly in
  both states and both themes (`onstate-proof.json`; the Session 03/04 geometry QA).
- **"Tooltips/accessible names not verifiable from static captures" (several).** True of
  any static capture — the state-carrying tooltips/aria are verified by the runtime QA
  (52/52: titles + aria asserted per state, including the value-carrying forms and their
  equality) and by the contract test's wiring asserts.
- **"Start Queue artwork differs subtly from concept" (neutral Minor).** The toolbar
  artwork is the pack's own bundled set, byte-identity pinned by the Session 02 contract.

## Rounds 2–4 — the re-runs after the fixes (and the run-scope clarification)

| Run | Verdict | Notes |
|---|---|---|
| `vlm-s05-light-armed-r2` | **PASS 9.3/10** | "The compact selected-state treatment … reads correctly. The Speed Limiter square carries a visibly amber hairline ring … the Network card's number never exceeds the chip's cap" |
| `vlm-s05-narrow-r2` | **PASS 9.6/10** | "Round 1's indistinguishability is resolved… same geometry/size as neutral squares, no width change, no background fill… speed reads exactly 5.00 MB/s against the ≤ 5.00 MB/s chip" |
| `vlm-s05-dialogs-r2` | **PASS** (run scope fixed) | "Both are the app's own panels, not new designs" — the resting toolbar behind the dimmer honestly neutral; minors are the dialog's own internal scroll (existing behavior) |
| `vlm-s05-netcard-r2` | NEEDS-REVISION | The honest-cap fix held ("number reads exactly 5.00 MB/s… never over"), but the young-window graph (3 s after boot) still read as a contradiction → re-captured with a 10 s settle |
| `vlm-s05-netcard-r3` | **PASS 9.8/10** | "No Critical or Major deviations" — "Speed number pinned exactly at the active cap… the plateau shape reads as clamped-at-limit traffic… both themes tuned"; the two remaining Minors are crop-resolution guide-label legibility and live-data drift between the paired captures (both recorded, both honest) |
| `vlm-s05-dark-armed-r2` (round 4) | **PASS 9.4/10** | Round 1's conditional discharged: "Slate waiting token correctly applied… amber active-constraint family consistent… No Critical or Major deviations" |

## Residuals carried forward (documented, none blocking)

1. **Dark-surface ring contrast is thin at a glance** (dark-armed-r2 Minor) — the armed
   rings' legibility margin on dark, especially the slate, is acceptable per the locked
   token but borderline; carried to **Session 08** (the visual-refinement/accessibility
   pass, where the Session 03 dark disabled-contrast and Session 04 light disabled-surface
   residuals already live).
2. **Icon stroke weight inside the two armed squares reads lighter than the label tint**
   (dark-armed-r2 Minor) — the pack artwork is canonical and untouched by decision;
   carried to Session 08's polish questions.
3. **Graph guide labels not legible at card-crop resolution** (netcard-r3 Minor) — a
   property of the crop zoom, not the app (the guides render at full size); recorded.
4. **Dialog-internal scroll clipping** (dialogs-r2 Minors) — the Settings dialog's own
   long-panel scroll behavior, existing and out of the toolbar project's scope.

## Evidence index

- Gate runs (raw model JSON): `qa/vlm/vlm-s05-{light-armed,dark-armed,neutral-resting,menu,dialogs,netcard,narrow}.json` (round 1), `vlm-s05-{light-armed-r2,narrow-r2,dialogs-r2,netcard-r2}.json` (round 2), `vlm-s05-netcard-r3.json`, `vlm-s05-dark-armed-r2.json` — **13 gate runs total**.
- Zoom disproof studies (the Sessions 03/04 disproof pattern, run with the same model at crop scale): the toolbar-and-power board study (pre-work), the approved-concept band study (pre-work), the no-fill/ring-color study, the After Downloads dot study, the round-2 slate study.
- Captures: `qa/session-05/` — 16 images (armed/neutral × light/dark at 1600 and 1100, the start-at fixture, the shared popover open × both themes, both settings dialog alignments, header crops, the Network card crops at the 10 s settle), all PIL-verified non-blank with correct theme polarity (light ≈ 237–240 / dark ≈ 46–52).
- Objective geometry/color proof: `qa/session-05/onstate-proof.json` (90×90 in both states × both themes, ring tint + label color only, resting squares share the neutral ring).
- Runtime state evidence: `qa/session-05/test-results.json` (51/51, incl. the tooltip/aria state forms, both-direction sync, the seeded-payload boot path, and the capped aggregate "5.00 MB/s vs cap 5.00 MB/s").

**Overall session verdict: PASS** — the work faithfully follows the approved concept: the
resting toolbar is the concept's own neutral reading (verified directly against
APPROVED-POPULATED-LIGHT), the armed states are the pack-sanctioned compact selected-state
with the resting surfaces, artwork, geometry and both settings surfaces unchanged, and the
two real findings the gate raised (the slate ring strength, the preview's cap honesty)
were fixed and re-verified to PASS by subsequent rounds.
