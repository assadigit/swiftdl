# Session 10 Report — Toolbar QA Round: Fit, Rhythm, Standard Icons

**Date:** 2026-12-29 · **Project:** SwiftDL+ Toolbar Refinement (post-Session 09
owner QA) · **Repo:** `assadigit/swiftdl`, branch `main`, direct-to-main per
owner convention · **Version:** 0.13.18 → **0.13.19**

## The owner's round (the requirements, verbatim)

On the v0.13.18 release (two screenshots attached — the approved concept
`1574.png` and the actual build `5656.png`):

1. "there is a horizental scroll problem" — the toolbar strip overflowed at
   everyday window widths into a styled scrollbar, clipping "After
   Downloads".
2. "there is a gap between items" — the two 20px `.t-gap` group spacers
   broke the rhythm (40px between groups vs 10px inside).
3. "the icons are very low quality and ugly, we can enjoy from an standard
   pack of icons."
4. "to save space, we can move clear button to another place and dedicate
   the whole top section to icon cards."
5. "I suggest you see the visual concepts and verify against this actual
   work."

## The diagnosis (verified against the concept boards and both screenshots)

- **Scroll:** 8 × 90px fixed squares + 2 × 20px spacers + the ~110px
  Clear end-cap = ~960px demand vs ~850px of row at the 1120px default
  window (sidebar 236px, header padding 34px). VLM on the actual build
  confirmed the scrollbar and the clipped label.
- **Icons:** the custom 64-grid artwork (mixed 3.4–5.0 stroke widths,
  hand-drawn silhouettes) reads muddy at 30px. VLM on the concept
  confirmed it specifies **filled Material-style glyphs** — the standard
  pack is Material Symbols Rounded (fill1).
- **Clear List:** already outside the strip, but its end-cap consumed
  ~110px of the row the squares needed.

## The fix (all in `app/ui`, zero Rust, zero extension logic)

1. **The squares flex** (`styles.css`, DECISIONS #117): `flex: 1 1 0`,
   floored 56px, capped 104px, fixed 84px height, one uniform `--t-gap:
   8px` rhythm; the strip centers the row (`justify-content: center`);
   the spacers, the scrollbar styling, the can-l/can-r edge shades and
   `updateStripFade` (main.ts) are retired; `overflow-x: auto` stays as
   the never-reached safety net.
2. **The geometry ladder** (`styles.css`): ≤1010px steps to 6px rhythm /
   24px icons / 11px labels (measured: Linux fallback fonts run ~15%
   wider than Segoe UI — the 12px default needs ~1015px for its widest
   label word); ≤860px steps to 10px labels / 4px rhythm (the 820px
   window minimum). The two `@media` rules ride AFTER `.t-btn`/`.t-label`
   so their overrides win the cascade (a real cascade-order bug caught
   and fixed during the visual gate).
3. **The standard icon pack** (DECISIONS #118): 22 theme-baked SVGs —
   Material Symbols Rounded fill1 vendored at
   `assets/swiftdl-plus/toolbar-icons-v1/` (Apache-2.0, upstream cache +
   README + LICENSE), built by `scripts/build-toolbar-icons-v1.mjs`.
   Glyph map: download / play_arrow / pause / play_circle /
   calendar_clock / speed / power_settings_new (×3 recolors: neutral,
   shutdown red, standby amber=bedtime) / folder_open / delete_sweep.
   The app's ink recipe carried over unchanged. The 66 retired toolbar
   PNGs removed; `manifest.json` → v3.0.0 with the new provenance; the
   file-type PNG family untouched.
4. **Clear List relocated** (index.html + styles.css, DECISIONS #119):
   the quiet chip rides the title row beside Search; `.t-end`/`.t-sep`
   retire; Session 14 semantics, the chip look and the Tab order are
   unchanged.

## Contracts updated (the pinned truth moves with the decisions)

`test_toolbar.cjs` (geometry ladder, Clear's new home, retired
fade/spacer pins), `test_toolbar_icons.cjs` (v3.0.0 manifest, the
vendored byte-identity + glyph shape/ink checks, 118 assets),
`test_open_folder.cjs` + `test_download_dialog.cjs` + `test_visual_a11y.cjs`
(location + ladder pins), `test_torrent_modal.cjs` + `test_download_dialog.cjs`
(version pins 0.13.19). Docs: DECISIONS #117–119, CHANGELOG 0.13.19,
icons README, manifest.

## Verification

- `npm run check`: **all 12 suites green** — tsc, 170/170 download-dialog
  contracts, 27/27 visual/a11y, the icon family (118 assets, dist
  byte-identical 120 files), toolbar/open-folder/queue/limiter/after
  suites.
- `npm run build`: clean.
- **Objective layout matrix** (headless Chromium, `?winctrls=1`, measured
  via DOM): at 820 / 861 / 921 / 1009 / 1011 / 1120 / 1400px —
  **`overflow: 0` at every width**, uniform gaps per step (8/6/4px),
  equal card widths (68.8 → 104px capped), zero label overflow at the
  820 floor on the widest fallback font (worst residual: 4px centered
  box overflow at 861px = 2px bleed into 4px padding, invisible).
- **VLM gate** (3 runs): 1120 light — no scrollbar, uniform gaps, "a
  standard filled icon pack (Material Symbols style)… consistent, filled,
  well-matched", Clear List in the title row, no clipped labels; 820
  compact — all eight cards legible, nothing bleeding (the flagged
  "title overlap" was objectively disproven: all title-row boxes
  separated by 10–16px); 1120 dark — light ink contrasts well, emerald
  card intact, no invisible/broken icons.
- Rust: untouched by construction (UI-only diff; CI runs the workspace
  suite on push).

## Release

v0.13.19 — prerelease on the tag (the repo's verify-first policy: the
owner promotes to Latest after the visual round; v0.13.18 keeps the
badge meanwhile). Installer artifacts from the release pipeline;
SHA256SUMS uploaded manually if the checksums job is skipped by the
known macOS runner capacity condition.

## Release (final state)

- **v0.13.19 prerelease published:** https://github.com/assadigit/swiftdl/releases/tag/v0.13.19
  (13 assets: Win x64 setup/MSI, Win ARM64 installer/MSI, Linux AppImage/deb/rpm,
  the extension set, updates.xml, SHA256SUMS.txt). v0.13.18 kept the Latest
  badge until the owner's visual round — the repo's verify-first policy.
- **CI gate:** the push's ubuntu `test` job SUCCESS (run 52418577880); the macos
  job cancelled per the standing runner condition — the documented split. The
  Release pipeline (run 52418950793): create-release / extension / the three
  productive app legs (windows-latest, windows-11-arm, ubuntu-22.04) all
  SUCCESS; the macOS leg cancelled on the standing capacity condition, so the
  checksums job skipped — **SHA256SUMS.txt** hand-computed from GitHub's own
  upload digests (one spot-verified by re-download + hash), the v0.13.17/18
  precedent.
- **The promotion — v0.13.19 is the live release (the owner's round passed):**
  the owner reviewed the final captures (1120 light/dark, 820 compact) and
  ordered the release ("Release it on github"). Before the flip, the
  SHA256SUMS.txt was re-verified against GitHub's own asset digests — **12/12
  exact, zero mismatch**. Promoted 2026-12-29: `prerelease=false`,
  `make_latest=true` — **`releases/latest` → v0.13.19**, 13 assets live at
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.19. v0.13.18 steps
  down per the channel policy; the in-app updater (it follows
  `releases/latest`) now offers 0.13.19 to every 0.13.18 install.
