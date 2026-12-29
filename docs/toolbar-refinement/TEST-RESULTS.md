# Toolbar Refinement — Test Evidence

## Session 11 (v2.2 visual fidelity correction)

Environment: sandbox Linux, Node v24.24.0 / npm 11.21.3, Playwright
(global install) + Chromium, `z-ai vision` CLI (GLM vision). HEAD at run
time: the Session 11 checkpoints on top of `0e0a3ed` (main). Raw
artifacts: `qa/session-11/` (captures, `before/`, `test-results.json`),
`qa/vlm/vlm-s11-*.json`.

```
cd app && npm run check        # tsc + all 12 contract suites
```

- exit 0; type-check clean; 170/170 download-dialog contracts, 27/27
  visual-a11y, the icon family at **121 assets** (24 custom SVGs + 96
  file-type PNGs + the video thumbnail, byte-identical to their sources),
  toolbar / open-folder / queue-activity / limiter-scheduler /
  after-downloads / browser-offer / filetypes — re-pinned to the corrected
  truth with supersession notes.

```
cd app && npm run build        # tsc --noEmit && vite build
node tools/test_extension.cjs
```

- exit 0; **PASS** (0.6–0.8 s across the session's builds); extension
  parity test **PASS**.

```
node scripts/qa-session-11.mjs # 139 objective runtime checks + 30 captures
```

- **PASS — 147/147**: geometry (eight squares exactly 118 × 128 at 1586,
  116 × 124 at 1108/820; none under the band floor; radius 12), responsive
  scroll (all eight fit at 1586; the strip overflows at 1108/820; whole
  squares only at the initial position; the first square flush; the wheel
  scrolls and rests on a square boundary; keyboard End reaches the eighth
  square; the scrolled end fully visible; the document never scrolls
  sideways), Clear List (pinned after the strip inside the viewport,
  centered on the squares ≤ 1.5 px, the divider between), the indicator
  (Idle grey static / Downloading green `q-breathe` 2 s / a queued-only
  fixture never reads Downloading), the first-run card (absent on the
  populated view), the Network card (gauge 24 px, speed 22 px, graph
  48 px, pill radius, the state word, the detail never truncated, the
  hover tooltip shown then cleared), the popover (below, centered ≤ 2 px,
  inside the viewport, three rows with the state artwork at 28 px, the
  selected tint, `aria-expanded` + tint on the square, Standby arming the
  square), the populated list (thumbnail 52 × 29 loaded, archive artwork,
  "Waiting in queue · #1", "● Downloading"), theme parity (dark artwork on
  every surface, graphite `#2B2B2B`, the concept's emerald).

```
node scripts/vlm-session-11.mjs   # the mandatory VLM gate (15 runs)
```

- The structured review against the brief's ten acceptance categories with
  the approved concept as the primary reference — scores, deviations and
  their resolutions in `VLM-REVIEW-SESSION-11.md`.

Rust: untouched (UI-only diff; CI runs the workspace suite on push). The
native-shell smoke pass remains the owner's manual step.

## Session 08 (full visual refinement, themes and accessibility)

Environment: sandbox Linux, Node v24.23.0 / npm 11.21.3, Playwright 1.57 +
Chromium, `z-ai vision` CLI (GLM vision). HEAD at run time: the Session 08
feature checkpoint on top of `8bef4ad` (main). Full evidence tables:
`SESSION-08-REPORT.md`; raw artifacts: `qa/session-08/`.

```
cd app/ui && npm run check      # tsc + all prior contracts + the new visual-a11y contract
```

- exit 0; type-check clean; the 4 legacy suites 170/170; **the new
  `tools/test_visual_a11y.cjs`: 26/26** (the disabled ladder, the 32 px step,
  the dark ring margin, the toast wrap, the motion/focus guards, the
  concept-values sweep)

```
cd app/ui && npm run build      # tsc --noEmit && vite build
```

- exit 0; **PASS — 699–758 ms** across the session's runs

```
node scripts/s08-measure.mjs            # the pre-tuning measurement probe
node scripts/qa-session-08.mjs          # 137 runtime checks + 14 capture sets
node scripts/s08-unchanged-rects.mjs && python3 scripts/s08-unchanged-proof.py
node scripts/qa-session-03.mjs          # regression: 156/156
node scripts/qa-session-04.mjs          # regression: 108/108
node scripts/qa-session-05.mjs          # regression: 51/51
node scripts/qa-session-06.mjs          # regression: 98/98
node scripts/qa-session-07.mjs          # regression: 69/69
node scripts/vlm-session-08.mjs         # the VLM gate: 12 runs
```

- `s08-measure.mjs`: the before-numbers recorded in
  `qa/session-08/measure-before.json` (the disabled labels 2.56:1/2.70:1 on a
  1.03:1/1.04:1 surface; the dark rings 2.78/2.37/2.04:1; the toast 802 px in a
  172 px span; geometry 90.0×90.0 ×8 at every width).
- `qa-session-08.mjs`: **PASS — 137/137** (geometry at 1600/1366/1100/820 ×
  both themes; the state ladder through real pointer/keyboard; the full WCAG
  contrast audit recorded in `qa/session-08/test-results.json`; the
  scroll-affordance class/gradient pins; the keyboard walk with
  focus-recentering; the emulated reduced-motion rest; the toast wrap proof;
  the 2× DPI pair).
- The not-redesigned proof: **PASS** — the sidebar brand/nav zones, the
  Network card head band and the Settings button **pixel-identical (mean
  delta 0.000–0.001)** to the committed Session 07 baselines, both themes
  (`qa/session-08/unchanged-proof.json`).
- Regressions: **156/156, 108/108, 51/51, 98/98, 69/69** on the fixed build
  (the suites' regenerated evidence restored to the committed state).
- VLM gate: **12 real runs in one round, all PASS, zero Critical/Major** —
  the mandatory full pass (idle + active × light + dark × wide + narrow:
  9.5 / 9.3 / 9.5 / 9.2 / 8.7 / 9.6 / 9.3 / 9.1) + states 9.1 + toast 9.5 +
  hdpi 9.6 + rings PASS; raw JSON `qa/vlm/vlm-s08-*.json`;
  `VLM-REVIEW-SESSION-08.md`.
- `cargo test --workspace`: not run — zero Rust files changed (Sessions
  02–06 precedent); the recorded Session 07 baseline (**194/0/12, exit 0**)
  stands for the unchanged Rust tree.
- Captures: 25 images in `qa/session-08/`, all PIL-verified (theme polarity
  light ≈ 231–243 / dark ≈ 24–50; the high-DPI pair at 3200×2000).

## Session 02 (icon integration)

Environment: sandbox Linux, Node v24.23.0 / npm 11.21.3, Python Playwright
+ Chromium (captures), `z-ai vision` CLI (GLM vision). HEAD at run time:
Session 02 working tree on top of `46d3dad` (main).

```
cd app && npm run check        # = tsc --noEmit + 5 contract suites
```

- exit 0; type-check clean
- the four pre-existing suites: **170/170 contract asserts pass** +
  browser-offer contract holds
- `tools/test_toolbar_icons.cjs` (new, part of `check`): **icon family
  contract holds — 184 assets verified (byte-identical to the pack source,
  RGBA, sized) + mapping + renderer + geometry**, and with a built dist:
  **production bundle carries all 186 icon files, byte-identical**

```
cd app && npm run build        # tsc --noEmit && vite build -> app/dist
```

- exit 0; PASS — 701–737 ms across the session's runs; `app/dist/icons/`
  verified (96 + 66 PNGs RGBA at declared sizes, byte-identical; 22 SVGs;
  manifest + provenance README).

### Asset resolution (dev AND production)

Playwright over both a `vite dev` server and the served production build:
**all 185 referenced paths resolve (HTTP 200) with natural size 64×64; the
file-type PNGs render at 24/28/32/34 px with zero broken images** — results
recorded in `qa/session-02/capture-log.json`.

### Row artwork pixel proof

Every rendered row tile, both fixtures (default populated list incl. `.iso`,
`.tar.gz`, `.flac`; `?rows=filetypes` coverage fixture) × both themes —
**44/44 tiles match the expected pack artwork** (badge-free window RMS
9–22 vs 53–199 against the closest wrong category; `img.r-art` src asserted
to serve the resolved theme's set): `qa/session-02/pixel-proof.txt`.

### Rust

`cargo test --workspace` not re-run — no Rust changed this session
(baseline on record: 190 passed / 0 failed / 12 ignored, exit 0).

### VLM (real model, `z-ai vision` — GLM vision)

7 runs, raw JSON in `qa/vlm/vlm-s02-*.json`; findings, resolutions and the
overall PASS verdict in `VLM-REVIEW-SESSION-02.md`.

---

## Session 01 baseline

Environment: sandbox Linux, Node v24.23.0 / npm 11.21.3, Rust stable via
rustup, GTK/WebKit sysroot per `docs/swiftdl-plus/SETUP-RUST-ENV.md`
(`CARGO_PROFILE_DEV_DEBUG=0`). HEAD at run time: `855d11a` (main).

## UI contract tests

```
cd app && npm run check        # = tsc --noEmit + 4 contract suites
```

- exit 0
- type-check: clean (no errors)
- `tools/test_filetypes.cjs` + `test_download_dialog.cjs` + `test_torrent_modal.cjs`: **170/170 contract asserts pass**
- `tools/test_browser_offer.cjs`: "Browser-connect dialog + offer contract holds"

## UI build

```
cd app && npm run build        # tsc --noEmit && vite build -> app/dist
```

- exit 0; `vite v7.1.12` built in **769 ms**; outputs `app/dist/index.html`
  (47.92 kB) + assets (CSS/JS) as listed by Vite.

## Rust workspace tests

```
. "$HOME/.cargo/env"
export PKG_CONFIG_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig:/usr/lib/x86_64-linux-gnu/pkgconfig
export LD_LIBRARY_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu
export CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_RUSTFLAGS="-L /tmp/sysroot/usr/lib/x86_64-linux-gnu"
export CARGO_INCREMENTAL=0 CARGO_PROFILE_DEV_DEBUG=0
cargo test --workspace
```

- **exit code 0**
- `swiftdl-app`: 174 passed / 0 failed / 12 ignored (186 tests, 0.39 s)
- `swiftdl-cli`: 0 tests
- `swiftdl-engine`: 16 passed / 0 failed (0.55 s) + 0 doc-tests
- **Total: 190 passed / 0 failed / 12 ignored**
- Full log: `qa/cargo-test-baseline.log`; summary lines: `qa/test-summary.txt`.
- Disk after run: 51% used (4.7 GB free).

## Baseline captures

8/8 screenshots in `qa/baseline/` (1600×1000 & 1100×850 × light & dark ×
populated & `?queue=idle`), Playwright Chromium over the built `app/dist`
(mock backend auto-installed; theme driven by emulated `prefers-color-scheme`
because mock settings default `theme:"system"`). PIL verification: non-blank,
theme polarity by mean luminance (light ≈ 238-245, dark ≈ 44-47). Capture
parameters: `qa/baseline/capture-log.json`; capture script:
`scripts/baseline_screens.py` (outside the repo, sandbox tooling).

## VLM runs (real model, `z-ai vision` — GLM vision)

- Concept geometry study: `qa/vlm/vlm-approved-concept.json`
- Asset verification (atlases, toolbar atlas, actual PNG contact sheet):
  `qa/vlm/vlm-atlas-light.json`, `vlm-atlas-dark.json`, `vlm-tbatlas.json`,
  `vlm-contact.json`
- Baseline gap analysis: `qa/vlm/vlm-baseline-light.json` (light vs
  APPROVED-POPULATED-LIGHT), `qa/vlm/vlm-baseline-dark.json` (dark vs dark
  component board) — findings summarized in `VLM-REVIEW-SESSION-01.md`.
