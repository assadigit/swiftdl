# VLM Review — Session 11 (the v2.2 Visual Fidelity Correction)

**Method:** `scripts/vlm-session-11.mjs` drives the `z-ai vision` CLI (GLM
vision) through a structured review — the brief's ten acceptance areas
scored 0–10, deviations graded Critical / Major / Minor with regions and
corrections, a PASS / NEEDS-REVISION / BLOCKED verdict — with the approved
populated concept (`APPROVED-POPULATED-LIGHT.png`, the owner's `1574.png`)
as the primary reference. Fifteen runs per round: the primary desktop
comparison (1586×992, light), dark at the same size, the popover open in
both themes, the downloading state with a full 60 s graph in both themes,
idle in both themes, the compact desktop (1108×694) in both themes, the
narrow desktop (820×620) in both themes, the icon family's atlases, the
Network card hover, and the 2× DPI frames. Raw JSON: `qa/vlm/vlm-s11-*.json`
(each file holds the closing round's run; the earlier rounds are quoted
below from their logs). Captures: `qa/session-11/`.

Four rounds ran. Each round's findings were triaged against objective
evidence (DOM measurement in `qa-session-11.mjs`, pixel measurement of the
concept) before anything was changed; a finding was fixed only when the
implementation was genuinely at fault.

## Round 1 — the first build (overall 6–9; three Critical viewport-fit findings)

| Run | Overall | Verdict | Findings that mattered |
|---|---|---|---|
| light populated 1586 | 9 | NEEDS-REVISION | **Major:** the video thumbnail read as a small glyph, not a thumbnail-like tile |
| light / dark popover | 8–9 | PASS | Minors: row icons smaller than the concept's; the concept's selected row misattributed |
| light / dark downloading | 8–9 | PASS | Minors: the Network card's time markers not discernible; no explicit per-row "Downloading" word |
| compact 1108 (both themes) | 7 | NEEDS-REVISION | **Critical:** the next square peeked in partially at the initial scroll position; no visible overflow indicator |
| narrow 820 (both themes) | 6–7 | NEEDS-REVISION | **Critical:** the same partial square; the divider not visible; the status word truncated to "Dow…"; the footer lost its remaining bytes |
| icon family | 9 | PASS | Minors |

**Fixed:** the tile column widened to 52 px with a 52 × 29 video thumbnail
and 34 px artwork; the explicit green "● Downloading" state on the active
row; the time markers redrawn (they had been a zero-length segment — a real
bug the finding exposed); the popover's row artwork and the square's
open-popover tint (`aria-expanded`).

## Round 2 — whole squares (overall 7–9; the narrow light run PASS)

The strip was fitted to a whole number of squares with scroll snapping.
The narrow-820 light run rose to 9 / PASS; the status chip's word stopped
truncating (`#q-word` / `#q-counts`); the footer gained its fallback ladder.

**Remaining Majors:** at 1108 the right-edge shade landed on the new
breathing room, so three hidden squares had **no visible affordance**
(both themes); the dark narrow run read the compact 116 × 124 step's
predecessor (112 × 120) as under-sized; the icon-family run judged the
concept's own blue zip tile against the implementation's orange one (a run
artifact — the implementation shows the pack's dedicated orange zipper).

**Fixed:** chevron indicator pills over the strip's edges (one square per
click); the compact step raised to 116 × 124 (inside the band); the dark
popover's selected tint strengthened; the narrow-list metadata slots made
to yield so the row's state word stays whole.

## Round 3 — indicators and ticks (overall 7–9; zero Critical; every responsive run PASS)

| Run | Overall | Verdict |
|---|---|---|
| compact 1108 light / dark | 9 / 9 | PASS / PASS |
| narrow 820 light / dark | 9 / 9 | PASS / PASS |
| light populated / popover / downloading / idle | 9 / 9 / 9 / 8 | PASS ×4 |
| dark populated / popover / downloading / idle | 9 / 9 / 9 / 8 | PASS, PASS, PASS, NEEDS-REVISION |
| icon family / netcard hover / hdpi 2× | 7 / 9 / 7 | NEEDS-REVISION, PASS, NEEDS-REVISION |

**Remaining Majors:** the dark idle frame had been captured before the
first-run card's payload landed (capture timing — the light frame shows
it); the 2× run mis-scaled its pixel estimates and was given only the light
frame; the Start Queue glyph's solid bar read as a media "skip" mark.

**Fixed:** the idle captures settle longer; the 2× run carries both
themes and the CSS-px note; Start Queue redrawn as an outlined driver box
with a filled cone (the concept's hybrid balance).

## Round 4 — the closing round on the final build

| Run | Overall | Verdict | Confidence | C / M / m |
|---|---|---|---|---|
| light-populated-1586 (the primary comparison) | 9 | PASS | high | 0 / 0 / 4 |
| dark-populated-1586 | 9 | PASS | high | 0 / 0 / 3 |
| light-popover-1586 | 9 | NEEDS-REVISION | high | 0 / 1 / 3 |
| dark-popover-1586 | 9 | PASS | high | 0 / 0 / 3 |
| light-downloading-1586 | 9.1 | PASS | medium | 0 / 0 / 3 |
| dark-downloading-1586 | 9 | PASS | high | 0 / 0 / 4 |
| light-idle-1586 | 9 | PASS | high | 0 / 0 / 2 |
| dark-idle-1586 | 9 | PASS | high | 0 / 0 / 5 |
| compact-1108 | 9 | PASS | high | 0 / 0 / 3 |
| compact-dark-1108 | 9 | PASS | high | 0 / 0 / 3 |
| narrow-820 | 9 | PASS | high | 0 / 0 / 3 |
| narrow-dark-820 | 9 | PASS | high | 0 / 0 / 3 |
| icon-family | 8 | PASS | medium | 0 / 0 / 4 |
| netcard-hover | 9 | PASS | high | 0 / 0 / 1 |
| hdpi-2x | 9 | PASS | high | 0 / 0 / 3 |

**Mean overall 8.94 · 14 / 15 PASS · zero Critical · one Major · 47 Minor.**

### The one Major — reconciled with evidence, not changed

The light-popover run states "the concept highlights 'Shut down computer'
with a soft blue tint and a blue checkmark." Pixel measurement of the
concept says otherwise: the tinted row background (220, 232, 249) is the
**Do nothing** row (y ≈ 298–322), and the checkmark's dark cluster sits at
x ≈ 1386–1395, y ≈ 304–316 — on that same row; the dark pixels the model
took for a checkmark on the Shut down row (x ≈ 1372–1380, y ≈ 360–370) are
the last letters of "computer". The implementation's selected row is Do
nothing, as in the concept. Defaulting the selection to Shut down would
also arm a shutdown by default — a power-action behavior change the brief
forbids ("Do not change the underlying power-action behavior"). The stored
default stays `nothing`.

## What the gate confirmed (the closing round's "correct" lists, condensed)

- Eight near-square cards in the locked order, inside the mandated band by
  DOM measurement (118 × 128 at 1586; 116 × 124 at 1108 and 820), radius
  12, prominent custom icons, centered two-line labels.
- Whole squares only at the initial and every resting scroll position; the
  chevron affordance where squares are hidden; nothing else scrolls
  sideways; Clear List pinned at the right behind the divider at every
  size and never in the title row.
- One custom icon family (optical size, stroke weight, filled/outlined
  balance) in both themes; the New Download emerald the sole filled card.
- Idle = the grey static dot with a muted label and no Zzz; Downloading =
  the green dot with the green label; no browser strip on the populated
  view; the first-run card on the empty state.
- The Network card's gauge mark, speed hierarchy, limit pill, baseline,
  green gradient and state-first footer; the hover tooltip.
- The video thumbnail tile against the archive artwork, the metadata, the
  sizes, the progress and the explicit statuses.
- The popover anchored below its square, roomy, readable, the selected row
  tinted with its checkmark, red / orange / neutral semantics.
- Dark is graphite, not black or navy, with its own artwork and surfaces.

## Residual Minors (carried, none violates the brief)

1. The chevron pill overlaps the last visible square's right edge by a few
   pixels (it reads as a carousel affordance; a reserved gutter would cost
   width at every size).
2. In captures taken seconds after boot the time ticks are faint (they are
   5 px marks in the muted ink by design — "subtle time markers"); the
   full-window frames show them.
3. The video placeholder tile is smaller than the concept's (the owner's
   dense row heights are unchanged); a play cue could be added.
4. The popover extends left of its square when centered (the concept's is
   left-aligned with a caret); the dark selected tint reads softly.
5. The search field's placeholder truncates at 820 px; the disabled Clear
   List reads dim on the populated dark narrow frame (nothing completed).
6. Idle's grey dot is small relative to the header text; the limit is a
   text pill rather than a dedicated row.
7. The Shutdown glyph shares the power silhouette with After Downloads
   (red is the differentiator, as the concept draws it).
8. The list rows are denser than the concept's and carry no table column
   headers or footer status bar (the owner's iterated row design).
