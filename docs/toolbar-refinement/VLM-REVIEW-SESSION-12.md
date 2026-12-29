# VLM Review — Session 12 (the "one-sitting" toolbar)

**Method:** `scripts/vlm-session-12.mjs` drives the `z-ai vision` CLI
(GLM vision) through a structured review — the owner's directive scored
first ("one-sitting": nine tiles, every one visible, nothing to slide), then
the ten acceptance areas 0–10, deviations graded Critical / Major / Minor
with regions and corrections, a PASS / NEEDS-REVISION / BLOCKED verdict.
Nine runs: the owner's own window size (1117 × 695) in dark-idle against the
owner's v0.13.20 screenshot (`before/owner-v0.13.20-dark-idle-1117.png`) as
the BEFORE frame, the same size in light-populated against the approved
concept, the primary 1586 × 992 comparison in both themes, the popover at
both sizes, the downloading state, the 820 × 620 fallback (initial +
scrolled to the end), and the 2× DPI frames. Raw JSON:
`qa/vlm/vlm-s12-*.json`. Captures: `qa/session-12/`.

Two rounds ran. Every finding was triaged against the objective evidence
(`qa-session-12.mjs`, DOM measurement) before anything was changed.

## Round 1 — the first build (7 / 9 PASS)

| Run | Overall | Verdict | Findings that mattered |
|---|---|---|---|
| owner-size dark idle (BEFORE vs AFTER) | 9 | PASS | — ("the AFTER frame directly answers the owner's directive") |
| owner-size light populated | 9 | PASS | Minors |
| light / dark populated 1586 | 9 / 9 | PASS | Minors |
| dark popover 1117 / downloading 1586 / hdpi 2× | 9 / 9 / 9 | PASS | Minors |
| **narrow 820** | **6** | **NEEDS-REVISION** | **Critical ×2:** the chevron pill sat ON the edge tiles — the sixth tile "half-hidden behind the chevron pill" at the initial position, the left pill "overlaps the Resume Queue tile" in the scrolled frame |
| **light popover 1586** | **7** | **NEEDS-REVISION** | Major ×3: "Clear List behind a vertical divider", "table column headers Name / Size / Progress / Status", "cool near-white surfaces" |

**The 820 finding was real.** Session 11's chevrons overlapped the last
visible square by a few pixels (a recorded Minor on 116 px squares); on the
smaller 80 px fallback tiles the same 26 px pill covered a third of a tile.

**Fixed:** `fitStrip` (main.ts) now reserves a gutter (34 px) at each end
of the fitted strip before counting tiles — the left one as a margin before
the strip, the right one as the remainder after it — and `placeChevrons`
puts each pill in its gutter. The fallback at 820 px therefore shows five
whole tiles (not six) with a pill in clear space at each edge; the QA adds
two checks that a pill never overlaps a whole tile (initial and end
positions), both themes.

**The popover finding was a run artifact, reconciled with evidence.** The
run described a divider before Clear List, table column headers and cool
surfaces — all three exist only in the APPROVED CONCEPT image attached as
the style reference; the build has no divider (`qa-session-12.mjs` asserts
no `.t-sep` at every size), no column headers (the owner's iterated row
design) and the warm mineral palette. Re-run with the images labelled
explicitly ("IMAGE 1 is the concept … score IMAGE 2 only"): **9 / PASS,
zero Critical / Major.**

## Round 2 — the closing round on the final build

| Run | Overall | Verdict | Confidence | C / M / m |
|---|---|---|---|---|
| owner-size-dark-idle (BEFORE vs AFTER) | 9 | PASS | high | 0 / 0 / 2 |
| owner-size-light-populated | 9 | PASS | high | 0 / 0 / 2 |
| light-populated-1586 (the primary comparison) | 9 | PASS | high | 0 / 0 / 3 |
| dark-populated-1586 | 9 | PASS | high | 0 / 0 / 3 |
| light-popover-1586 | 9 | PASS | high | 0 / 0 / 3 |
| dark-popover-1117 | 9 | PASS | high | 0 / 0 / 2 |
| downloading-1586 (light + dark) | 9 | PASS | high | 0 / 0 / 3 |
| narrow-820 (initial + scrolled end) | 9 | PASS | high | 0 / 0 / 3 |
| hdpi-2x (light + dark) | 9 | PASS | high | 0 / 0 / 3 |

**Mean overall 9.0 · 9 / 9 PASS · zero Critical · zero Major · 24 Minor.**
"one_sitting" scored 10 on every frame where the row fits and 8 on the
820 fallback (five tiles + pills, the accepted course).

## What the gate confirmed (the closing round's "correct" lists, condensed)

- Nine equal portrait tiles in one row at the owner's window — New
  Download, Start Queue, Pause Queue, Resume Queue, Scheduler, Speed
  Limiter, After Downloads, Open Folder and Clear List — every one fully
  visible, no chevron, no shade, nothing to slide; the row balanced inside a
  compact header.
- Clear List reads as a regular tile at the end of the row (same card
  surface, same size, trash icon, readable label), never in the title row.
- Tiles equal in size, evenly spaced, icons prominent at the smaller render
  size, two-line labels centred and legible; the emerald New Download the
  one filled card.
- The custom hybrid icon family stays crisp and recognizable at 30 px (and
  at 2× density); the grey-dot Idle and green-dot Downloading states, the
  Network card, the list artwork and statuses, and the popover are unchanged
  from the approved v2.2 correction.
- The fallback at the 820 px minimum: whole tiles only, a pill in its own
  empty gutter at each edge that never covers a tile, the scrolled frame
  reaching Clear List, nothing else clipped or scrolled sideways.
- Dark is graphite, not black or navy.

## Residual Minors (carried; none violates the directive)

1. Clear List's disabled reading (dimmed content on a present card) reads
   softly next to its enabled neighbours in dark (the Session 08 ladder,
   unchanged; the tile is inert until something completes).
2. The popover overlays the first list row's status text while open (every
   popover does) and is centred under its tile rather than left-aligned
   with a caret as the concept draws it (the Session 11 residual).
3. The Network graph's time markers are faint in captures taken seconds
   after boot (5 px marks in the muted ink by design; the full-window
   frames show them).
4. Pixel estimates by the model that the DOM contradicts: tile widths at
   1117 px are 86.1 px by measurement (the model guessed 92–95), all nine
   tiles share one width within 0.5 px (a "slightly wider New Download" was
   misjudged), and the "305 px leading gap" at 1586 was measured from the
   window edge rather than the card's.
5. The idle evidence frames carry no first-run "Connect your browser" card
   because the preview backend's default fixture reports a browser seen
   recently; the owner's real install (no browser seen yet) shows the card
   above the empty state exactly as before — `before-after-owner-size-dark-1117.png`
   uses the preview's first-run fixture (`?noext=1`) for the AFTER frame.
6. The Start Queue speaker is the least self-explanatory silhouette at the
   smaller size (the approved concept's own glyph).
7. At 820 px the fallback shows five tiles (two gutters cost the sixth);
   the window minimum is far below the owner's working size.
