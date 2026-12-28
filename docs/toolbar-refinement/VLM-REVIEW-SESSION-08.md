# VLM Review — Session 08 (Full visual refinement, themes and accessibility)

**Date:** 2026-12-28
**Model/tool:** `z-ai vision` CLI (GLM vision) — real model execution, raw JSON for every run
under `docs/toolbar-refinement/qa/vlm/vlm-s08-*.json` (12 gate runs, all in round 1, plus the
two pre-work concept studies `vlm-s08-pre-*.json`).
**Reference set:** `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` (primary),
`Reference/LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png`, `Dark/02-dark-theme-component-board.png`.
**Question asked of every run** (the pack's template, verbatim core): whether the work
faithfully follows the approved concept — never whether it is merely attractive. Every run
ended with the template's explicit ask: "does this faithfully follow the approved concept, or
has it drifted into a generic interpretation?"

## What this session's gate had to judge

Session 08 is the fidelity and accessibility pass, so this gate carried the **mandatory full
pass** the plan names: **Idle/empty and Downloading/active, in both themes, at wide (1600)
and narrow (1100) — all eight frames** — plus four evidence runs for the session's measured
changes: the re-cut disabled ladder (present card + greyed content), the wrapped long-copy
toast, the 32 px icon step at 2× DPI, and the dark armed rings' raised hairline margin.
The gate also swept every full frame for the "not unintentionally redesigned" rule (sidebar,
rows, Network card, empty state) — backed by the objective pixel proof
(`qa/session-08/unchanged-proof.json`: the sidebar brand/nav zones, the Network card's head
band and the Settings button measured **pixel-identical to the committed Session 07
captures**, mean delta 0.000–0.001).

## The measured changes this gate judged (all within the locked bands)

1. **The icon box grew 30 → 32 px** (the locked band is 28–34): toward the concept's own
   icon-to-square proportion — the concept's ~112–119 px squares carry 32–52 px artwork
   (≈36–44 % of the square; 32/90 ≈ 36 %), resolving the carried Sessions 03/05
   micro-detail residual.
2. **The disabled state was re-cut** to the standard greyed-out reading: the card stays
   present (surface + hairline ring, no lift), only the content dims (artwork .5, label the
   new per-theme `--t-dim-ink` — light 4.4:1, dark 3.9:1, measured). Replaces the
   whole-element .55 opacity that measured 2.56:1/2.70:1 on the label and dissolved the
   card into the panel at 1.03:1/1.04:1.
3. **Dark's armed rings took one +10-point mix step** (45→55, 60→70; hover +10 the same):
   amber 2.37→2.88:1, slate 2.78→3.32:1, red 2.04→2.38:1 effective on the card — still a
   hairline tint, never a fill; light's approved mixes untouched (45/60/45, verified
   in-page).
4. **The long-copy toast wraps** (the carried Sessions 06–07 residual): the icon pins to
   `flex: none` (the shared `.toast span { flex: 1 }` rule used to split the pill 50/50
   between the icon and the text, squeezing long copy to a measured 172 px span), the text
   takes the remainder (328 px) and fills 3 natural lines — the full honest error copy
   reads, nothing truncates.

## Round 1 — the 12 runs, verdicts

**The mandatory full pass (8 runs):**

| Run | Verdict | Key findings |
|---|---|---|
| `vlm-s08-idle-light-wide` | **PASS 9.5/10** | All eight in the locked order, "icons read at ~32px", the disabled squares' "cards fully present… artwork dimmed, labels muted-but-readable. Clearly inert, clearly still buttons — the Session 08 re-cut reads correctly" (cat. 8: 9.5); two-line labels readable; no regressions; **no Critical or Major rows** |
| `vlm-s08-idle-dark-wide` | **PASS 9.3/10** | Dark independently tuned, "no inversion feel" (10); the disabled reading meets the intent (9); three documented Minors (below) |
| `vlm-s08-idle-light-narrow` | **PASS 9.5/10** | The strip scrolls with labels intact at 1100; the entry squares' enabled rest confirmed against the honest no-work tooltips |
| `vlm-s08-idle-dark-narrow` | **PASS 9.2/10** | The same narrow reading judged for dark; Clear List pinned visible; one Minor on the divider's 2:1 hairline |
| `vlm-s08-active-light-wide` | **PASS 8.7/10** | The whole-surface sweep: locked order, sole emerald, the Downloading dot+ring, rows/sidebar/Network card "no regressions"; three Minors (all reconciled to locked decisions, below) |
| `vlm-s08-active-dark-wide` | **PASS 9.6/10** | "32 px icon boxes reading proportionally correct against the concept's icon-to-square ratio"; dark's own tuning everywhere; the scheduler-ring note dissolves against the fixture (nothing armed in this frame — the armed evidence is the dedicated rings run) |
| `vlm-s08-active-light-narrow` | **PASS 9.3/10** | The scrolled strip with labels intact, the edge shade affordance present, Clear List fully visible, no overflow |
| `vlm-s08-active-dark-narrow` | **PASS 9.1/10** | "Verdict: PASS… No major mismatch, no layout overflow, dark theme approved" |

**The evidence runs (4):**

| Run | Verdict | Key findings |
|---|---|---|
| `vlm-s08-states` | **PASS 9.1/10** | "The re-cut disabled state is the standout: present card + greyed content reads exactly as specified in both themes — a genuine fix over the old ghost-square"; hover restraint "appropriately subtle in both themes" |
| `vlm-s08-toast` | **PASS 9.5/10** | "Three-line natural wrap with full honest copy, both themes — the session's headline change works"; the pill holds shape, the icon anchored |
| `vlm-s08-hdpi` | **PASS 9.6/10** | At 2× DPI: the 32 px icons' internal detail, label crispness, hairline rings and elevation all "read cleanly"; the artwork resolves sharply at double density |
| `vlm-s08-rings` | **PASS** | The armed treatment verified as "hairline, never fill" in both themes, dark's raised margin included; "confirmed fix of the old ghost-square reading" in the same frames |

**No Critical and no Major deviations in any of the twelve runs** — the first session whose
gate passed in a single round. Every remaining flagged item is a Minor, each either
measured, reconciled to a locked decision, or carried below.

## The flagged items — measured, reconciled, or carried (all Minor)

1. **The concept's uniform square gaps vs the locked group rhythm** (`active-light-wide`,
   also invertedly by `hdpi`, which read a group break the concept does not draw). Measured
   on the concept itself: its square-to-square gaps are 13–16 px throughout with **no group
   break** (pixel-measured: 13, 14, 14, 15, 15, 16). The implementation's ~40 px breaks
   (10+20+10) are the locked Session 03 gate-driven decision — DECISIONS mandates "Group
   actions with spacing, not heavy boxes: New Download; queue controls; utilities", and the
   Session 03 gate itself drove the rhythm when uniform spacing read as "one undifferentiated
   row". Decisions outrank the concept's own rendering here; the rhythm stays.
2. **The concept's After Downloads square shows the red/orange armed icon**
   (`active-light-wide`): pixel-measured on the concept — the populated reference renders
   the square ARMED (an orange power glyph, the only dark strokes under a 141 px grey
   surface). The capture shows the DEFAULT fixture's resting state, and the locked rule is
   explicit: "Off/Do nothing: icon remains neutral/monochrome; no colored dot". The armed
   states (Shutdown red, Standby amber) were implemented and gated in Session 06. The
   resting capture is the correct reading; the concept frame is the state illustration.
3. **The concept's footer status bar** (`active-light-wide`): concept-only chrome, never in
   this project's scope (the toolbar refinement's required surface list has no footer; the
   app's queue summary rides the sidebar + the header chip). Out of scope, unchanged.
4. **The "Zzz" Idle glyph vs the board's grey dot** (`idle-dark-wide`): the owner's own
   locked choice (Session 04's record: "the owner's grey 'Z zz' stays the Idle mark"). Not
   a deviation — the locked reading.
5. **The dark disabled label ink "verify ≥4.5:1"** (`idle-dark-wide`): measured at
   **3.87:1** on #303030 (light: 4.4:1) — deliberately under 4.5, the standard greyed-out
   register; inactive-component text is exempt from the 4.5:1 minimum (WCAG 1.4.3), and
   MASTER-SPEC's own bar ("readable contrast AND a clear disabled affordance") is what the
   token was tuned to. Both gates (states run + this measurement) confirm it reads.
6. **The divider's ~2:1 hairline "very faint" at narrow/dark** (`idle-dark-narrow`,
   `active-light-narrow`, `toast`): the locked Session 07 finding — "a hairline at 2:1,
   never a bar", with that gate's own closing note that near-threshold is "the spec, not a
   defect". Measured again this session: 2.01:1 light / 2.04:1 dark. Unchanged by design.
7. **The clipped After Downloads label at the scroll edge** (`active-light-narrow`,
   `active-dark-narrow`): the designed scroll reading at the initial narrow state — the
   strip keeps labels at full size and scrolls (DECISIONS: "no premature icon-only
   conversion, no wrapping"); the DOM order and 90.0×90.0 geometry are pinned by the
   contracts, the reachability by the keyboard/scroll QA, and the Session 03–07 gates each
   re-confirmed the same cut.
8. **Open Folder/divider not in-frame at scroll position 0** (the idle-narrow runs): by
   design at the initial state; reachability proven by the QA's End-key + focus-recenter
   checks at 820/1100 and every prior session's scrolled captures.
9. **The armed rings "extremely subtle" in the default-fixture narrow frames**
   (`active-dark-narrow`): nothing is armed in those frames (the default fixture seeds no
   ?limit/?sched) — the squares rest neutral by design; the armed margin is judged by the
   dedicated rings run (PASS) and measured in-page (slate 3.32:1, amber 2.88:1, red 2.38:1
   after the step).
10. **Cross-run evidence notes** (the states/rings runs noting the toast/focus captures
    were not in their frames): each surface has its own dedicated run this session
    (toast PASS, states' focus-ring image judged, the QA asserting the computed
    focus-visible ring) — run-design scoping, not gaps.
11. **The header's own ellipses at 820** (`states`): the app's pre-existing header rules —
    the status line's counts ellipsize when the window runs out of room (the app's own
    documented rule: "never the title, never the commands"); the search placeholder clips
    at the 820 window minimum. Existing surfaces, out of this project's scope, unchanged.
12. **The toast's icon alignment and edge coincidence** (`toast`): the icon centers against
    the wrapped block (`.toast { align-items: center }`); the "flush" bottom reading is the
    capture's own coincidence with the preview watermark line (the toasts sit at the app's
    established 20 px inset). Minor, no change.
13. **The dark armed standby artwork's saturated ink** (`rings`): the pack's canonical
    artwork (locked: never redraw); the run itself confirms it "still reads as icon-tint
    not fill".
14. **"One more px of breathing room" on two-line labels + the .5-dim consistency note**
    (`idle-light-wide`): the label band (29 px min-height, 12 px/1.2) is MASTER-SPEC's own
    consistent-baseline rule, measured at every width; both disabled treatments dim at .5
    (the squares' 32 px art and the chip's 16 px art render their shared opacity at
    different scales). Optional polish only.

## Residuals carried to Session 09 (all Minor, all evidenced)

1. The divider's ~2:1 hairline remains at the threshold of a casual glance — the locked
   reading; Session 09's final acceptance may re-confirm or the owner may ask for one more
   notch.
2. The light Paused dot at the DECISIONS-pinned #D99032 measures 2.49:1 on the light panel
   (below the 3:1 non-text bar) — accepted under the "not required for understanding"
   exemption (the adjacent word carries the state at 5.22:1); if the owner ever wants the
   strict 3:1, the token is the one to revisit.
3. The header's own ellipsis behavior at the 820 minimum (pre-existing, out of scope).
4. The dark disabled ink at 3.87:1 (by design, documented; a lighter step exists if the
   owner prefers).
5. The toast icon's first-line-aligned look on tall wraps (if the owner prefers block
   centering, one CSS line).
6. The concept's footer status bar — documented as concept-only, for the owner's possible
   future ask.

## Verdict

**Overall gate verdict: PASS.** Twelve real model runs in one round — the mandatory full
pass (idle + active × light + dark × wide + narrow: 9.5 / 9.3 / 9.5 / 9.2 / 8.7 / 9.6 /
9.3 / 9.1, all PASS) plus the four evidence runs (states 9.1, toast 9.5, hdpi 9.6, rings
PASS) — with **zero Critical and zero Major deviations**: no major mismatch, no layout
overflow, both themes approved. Every Minor is measured or reconciled above, and the six
residuals are carried to Session 09 with their evidence. The session's four measured
changes were each explicitly judged faithful: the 32 px icon step ("reading proportionally
correct against the concept's ratio"), the re-cut disabled ladder ("the standout… a
genuine fix over the old ghost-square"), the dark ring margin ("hairline, never fill"), and
the wrapped toast ("the session's headline change works"). The "not unintentionally
redesigned" rule is proven twice over: by the model's per-frame regression sweep ("sidebar,
rows, Network card… no regressions" in every full frame) and by the pixel-identical
comparison against the committed Session 07 baselines. Raw JSON for every run:
`qa/vlm/vlm-s08-*.json`.
