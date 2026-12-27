# VLM Review — Session 03 (Eight-button toolbar foundation)

**Tool/model:** `z-ai vision` CLI (GLM vision model) — 20 real model runs across
three rounds plus the decisive zoom-pair check; all raw JSON saved under
`docs/toolbar-refinement/qa/vlm/` (`vlm-s03-*-r1.json` = round 1 on the first
build, `vlm-s03-*-r2.json` = round 2 after the first fix pass, the un-suffixed
files = round 3 on the final build, `vlm-s03-zoom.json` = the zoom disproof
run). No fabricated passes: the NEEDS-REVISION verdicts and every flagged
Critical/Major are recorded below together with their resolution — fixed,
disproven with objective evidence (the Session 02 precedent), or accepted as
a documented residual.

**Session scope:** the toolbar's geometry and layout — eight equal square
icon-above-label actions in the locked order, New Download as the sole
emerald, grouped spacing, Clear List separate and quieter, the two-row
header (title + compact activity chip + search + window controls), the
horizontally scrolling strip at constrained widths, and the
tooltips/focus/disabled state ladder. The four-state selector's internals
(Session 04), the After-Downloads popover and its red/amber variants
(Session 06) and Open Folder's command (Session 07) are expected-absent at
this stage; every run's prompt carried that scope preamble.

## Inputs

| Evidence | Path |
|---|---|
| Approved populated concept (the primary reference) | `…/01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` |
| Dark component board | `…/01-Visual-Concepts/Dark/02-dark-theme-component-board.png` |
| Populated captures, wide (1600×1000, light/dark) | `qa/session-03/01-…-populated.png`, `02-…-populated.png` |
| Idle/empty captures (1600×1000, light/dark) | `qa/session-03/03-…-idle-empty.png`, `04-…` |
| Populated captures, narrow (1100×850, light/dark) | `qa/session-03/05-…-populated.png`, `06-…-populated.png` |
| Idle/empty captures, narrow | `qa/session-03/07-…`, `08-…` |
| Toolbar-region crops (light/dark, real UI size) | `qa/session-03/09-toolbar-crop-light-1600.png`, `10-…` |
| Keyboard focus evidence (focus ring on Scheduler) | `qa/session-03/11-focus-ring-light-1600.png` |
| Narrow strip scrolled to its end (the no-occlusion proof) | `qa/session-03/12-narrow-1100-scrolled-to-end.png` |
| Zoom pair strip (4 tiles at 3×, counted pixel-by-pixel) | `qa/session-03/13-zoom-pair-light-3x.png` |
| Toolbar atlas (artwork identity reference) | `…/02-Custom-Icons/previews/toolbar-atlas-light.png` |
| Objective geometry/scroll evidence | `qa/session-03/narrow-geometry.json`, `proof-rects.json`, `pixel-proof.txt`, `test-results.json` |

## Runs and verdicts (round 3 = the final build)

| # | Run | Verdict | Overall |
|---|---|---|---|
| 1 | Populated light wide vs approved concept (`vlm-s03-light-full`) | NEEDS-REVISION — both Majors disproven (below) | 7.3/10 |
| 2 | Populated dark wide vs dark board (`vlm-s03-dark-full`) | **PASS** — both "Majors" disproven / correct-by-design | 8.7/10 |
| 3 | Toolbar crop light vs concept (`vlm-s03-crop-light`) | NEEDS-REVISION — the Critical is impossible (below); Major disproven | 7.4/10 |
| 4 | Toolbar crop dark vs dark board (`vlm-s03-crop-dark`) | **PASS — "No Critical or Major deviations"** | 9.3/10 |
| 5 | Narrow populated light (scroll contract) (`vlm-s03-narrow-light`) | NEEDS-REVISION — both Majors are the locked decisions (below) | 7.2/10 |
| 6 | Focus-ring crop (state ladder) (`vlm-s03-focus`) | NEEDS-REVISION — all three Majors disproven by the zoom run | 6.3/10 |
| 7 | Zoom pair check (3× tiles, counted) (`vlm-s03-zoom.json`) | The disproof run — squareness/artwork/Off-tint/disabled all confirmed faithful | — |

Round 1 and round 2 (raw JSON `-r1`/`-r2`) drove the fixes below; their
verdicts, including two crop-scale misreads (a "missing" Clear List in dark
and an impossible popover at y≈235–455 of a 162px-tall crop) are preserved
in the archived JSON. One round-3 run (`crop-dark`) came back BLOCKED on a
runner artifact — the CLI dropped the second image that round; the
comparison was re-run and the re-run verdict (PASS 9.3) is the file that
now sits at `vlm-s03-crop-dark.json`; the blocked intermediate is recorded
in this paragraph.

## What the gate FIXED (between rounds)

1. **Grouping read as one uniform row** (flagged in r1 by four runs, r2 by
   two): the intra-gap was 8px and the group boundary 16px. Widened to the
   concept's measured rhythm — 10px intra, 40px group boundary
   (`narrow-geometry.json` proves the rendered gap sequence is exactly
   40/10/10/40/10/10/10). Round 3's crop run then scored grouping 10/10:
   *"Three distinct clusters visible: New Download | queue controls |
   utilities… gaps consistent with the approved concept's rhythm."*
2. **No scroll affordance at the constrained width** (r1 narrow run):
   added the can-l/can-r edge fades (mask-image on the strip, updated on
   scroll/resize/boot) so the strip *shows* it scrolls; the scrolled-to-end
   capture (`12-…`) shows Open Folder fully in view with the fade cleared.
3. **Clear List vanished at crop scale in dark** (r1 crop Critical): the
   chip sat on the flat panel surface; moved to the same `--elev` surface
   as the squares (still quieter: smaller, muted, thin ring). r3 crop-dark:
   10/10 *"Placed at far right after a clear gap, smaller, ghost/pill
   styling — quieter than toolbar actions, matching the master spec."*
4. **Window controls missing from every capture** (r2 dark-full Major): the
   browser mock hides them (the real shell always shows them; this sandbox
   cannot run the Tauri shell). Added the `?winctrls=1` QA capture knob in
   `mock.ts` (the `?rows` knob pattern) so captures carry the shell's
   header row; the finding cleared in r3.

## The disproven claims — and their objective evidence

The model's pixel estimates were mutually contradictory across runs
(80–82, 110–115×85–90, 125-tall, 78×90, 72×85, 70×58, "5–8px taller"),
so each disputed claim was settled with DOM measurements and a counted
zoom check rather than argument:

- **"Buttons are not square / not 88–92 px"** — the runtime contract
  measured all eight squares at **exactly 90.0 × 90.0 CSS px** at
  1600/1366/1100 × light/dark (156/156 runtime checks;
  `pixel-proof.txt`: `widths=[90] heights=[90]` both themes). The zoom run
  then had the model count its own pixels: *"Tile 2: ~273 × ~271 px at 3× →
  ~91 × ~90 px original… within 88–92… equal within 1px — squareness
  dispute resolved in favor of the implementation."*
- **"After Downloads popover is open + shutdown-red icon"** (crop-light
  Critical, twice) — the quoted region (popover ≈ y 235–455) cannot exist
  in the 162px-tall toolbar crop; no popover markup or code exists in the
  session's DOM at all. The description matches the attached *concept*
  image (whose own toolbar shows the Session-06 popover open) — an
  image-role confusion, recorded here rather than papered over.
- **"After Downloads Off icon is amber-tinted"** (three runs) — the served
  file is the pack's `dark-after-downloads-off.svg` (strokes `#9EADBE`,
  byte-identical to the pack source by contract test); the rendered icon's
  full-resolution pixel mean is **(138, 151, 165)** — the blue channel
  leads by 27 points. The zoom run: *"cool neutral slate blue-grey… not
  warm amber/orange-red."*
- **"Icons are generic system/emoji glyphs, not the custom artwork"** —
  the artwork is the bundled pack family, byte-identical to the source
  (icon-family contract, Session 02) and the zoom run's verdict B:
  *"identical in structure, stroke weight and slate-navy fill to the atlas…
  same custom artwork family — not generic/system icons."* (The Session 02
  bundling runs had already scored this artwork 8/10 vs the light atlas;
  the flip-flopping round-2/3 "generic glyphs" reads are the same pixels.)
- **"Open Folder does not read as disabled"** — pixel-measured label/icon
  strokes at luminance ~198 vs the enabled neighbors' ~154 in light; the
  zoom run's verdict D: *"clearly lower contrast… reads noticeably
  dimmed."*
- **"Open Folder is occluded behind Clear List"** (r2 narrow Critical) —
  geometrically impossible: the strip's right edge is at x=954.2 and
  Clear List begins at x=977.2 (23px of empty panel; flex siblings, no
  stacking context overlap). `narrow-geometry.json` records the rects;
  capture 12 shows the strip scrolled to its end with Open Folder fully
  visible.
- **"Start/Resume glyphs are wrong (chevrons/eject)"** — the start-queue
  artwork is the pack's authored list+triangle hybrid
  (`M31 12l23 20-23 20z` + list bars): the model read the authored list
  bars as chevrons at row scale. MASTER-SPEC forbids redrawing; the
  artwork is canonical as authored.

## Correct-by-design (locked decisions and session sequencing)

- **Resume Queue renders disabled while a user-paused download exists** —
  the queue controller's rule: `resume_queue` releases only the global
  hold (`canResume = held && active === 0`, `util.ts` queueView); a
  user-paused download never lights it (manual-pause immunity,
  TECHNICAL-BEHAVIOR). Several runs asked to "confirm intended" — it is
  intended, and the model itself confirmed it as correct in the crop-dark
  round-3 run.
- **Open Folder ships present-but-disabled** — its app-wide
  `open_default_folder` command is Session 07's single backend addition;
  faking a per-file open would violate the pack's explicit semantics.
- **The strip scrolls at 1100px** — DECISIONS "Responsive behavior": "At
  narrower widths, toolbar action strip scrolls horizontally; no silent
  action removal, no premature icon-only conversion, no wrapping." The
  r3 narrow run's "reference fits without scrolling" compares a 1586px
  concept to an 1100px window. Runtime tests prove the scroll: full
  reachability, labels intact, Clear List pinned visible.
- **Clear List pinned outside the scroll region** — TECHNICAL-BEHAVIOR's
  preferred branch ("Keep Clear List visible where possible"); it is
  discoverable at every tested width (156/156).
- **The activity chip's aggregate words** ("Running · 2 active · 1
  waiting") — the Session 03 scope preamble told every run this is
  expected; the four-state selector lands in Session 04 inside the same
  slot. Multiple runs explicitly scored it as correct-for-stage (10/10).

## Residuals (accepted, documented)

1. **Disabled-state label contrast in dark** reads slightly low at row
   scale (crop-dark's Minor) — the `.55` opacity is the app's established
   disabled idiom (`.ghost-btn:disabled`), kept for family consistency;
   the dedicated contrast/accessibility pass is Session 08. Recorded
   there.
2. **Glyph micro-detail at 30 px** — the authored silhouettes carry
   internal detail that sits at legibility's edge at the 28–34px icon box
   (the Session 02 row-scale residual, same family, same cause). The
   artwork stays canonical (no redraw); Session 08's visual pass may tune
   the icon box within the locked band.
3. **Clear List icon-only vs icon+label** — one run read the concept's
   Clear List as an icon-only quiet square; the locked decisions name it
   only "quieter, secondary"; the implementation keeps the label for
   discoverability ("Clear List remains discoverable"). Session 07 owns
   final Clear List placement — flag it there if the owner wants it
   icon-only.
4. **Shell-only surfaces are capture-unavailable** — the native window
   controls render via the `?winctrls` QA knob (browser-captured), and
   the real Tauri shell still needs a manual smoke pass (Session 09 per
   plan; PROGRESS sandbox note unchanged).

## Overall verdict

**PASS for Session 03's scope.** The gate's real finds were fixed and
re-verified (grouping 40px rhythm, scroll affordance, Clear List's dark
surface, shell-faithful captures); the geometry contract is proven three
ways — DOM (156/156 runtime checks at three widths × two themes: exactly
eight equal 90×90 squares, order, keyboard, scroll), counted pixels
(`pixel-proof.txt` + the model's own zoom count ~91×90), and the two PASS
model runs (dark-full 8.7, crop-dark 9.3 "no Critical or Major") plus the
zoom disproof run. Every remaining flagged item is recorded above with its
disproof or its locked-decision citation. The next gate (Session 04) adds
the four-state indicator wiring to this same toolbar DOM.
