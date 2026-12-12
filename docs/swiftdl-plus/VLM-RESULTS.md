# SwiftDL+ — VLM Results

Vision-model review record per the kit's `VLM-VERIFICATION-PROTOCOL.md`.
VLM tool: `z-ai vision` CLI. Captures: headless Chromium via
agent-browser against the Vite dev server with the mock backend, viewport
1120×700. Findings table uses the required format (ID / Severity /
Screen-region / Observed mismatch / Required correction / Rechecked).

## Session 1.2 — Brand-label checkpoint review (2026-12-12)

### Captures reviewed

12 captures in `qa/session-1-2/` (all PIL-verified non-blank, all at
1120×700): `main-{light,dark}.png`, `composer-{light,dark}.png`,
`settings-general-{light,dark}.png`, `settings-about-{light,dark}.png`,
`palette-{light,dark}.png`, `download-window-{light,dark}.png` (the
per-download confirm window — added this session because it carries the
window-title brand). Theme persisted per screen via the app's own
Settings → Theme → Save path (DECISIONS.md #9). References compared:
`dashboard-light-dark-approved-direction.png`,
`full-ui-concept-board.png` (prior sessions' reference set; this session's
delta is labels, so the review prompt added the 1.2 scope note — brand
renders exactly `SwiftDL+`, no broken spacing/overlap, themes internally
consistent; icons/row layout/progress geometry excluded as 2.x/3.x/5.x).
Transcripts: `qa/session-1-2/vlm/review-{main,composer,settings-general,
settings-about,palette}-{light,dark}.json` + `brand-zoom` reads
(recorded in this file below).

### Triage discipline

Same as 1.1: every finding was checked against objective evidence before
any action — live-DOM dumps via agent-browser (`getBoundingClientRect`
measurements), pixel analysis of the captures, `git log -S` history checks,
and computed-style reads. Findings S2-1/S2-3/S2-4/S2-6/S2-7 were refuted
by that evidence; only pre-existing conditions (S2-5, S2-8) were logged
for later phases.

### Findings

| ID | Severity | Screen/region | Observed mismatch (VLM claim) | Triage / Required correction | Rechecked |
|---|---|---|---|---|---|
| S2-1 | ~~Major~~ → Refuted | Sidebar brand, "+" kerning "suspect"/"tightly kerned against L" | DOM: `.brand span` = exactly `SwiftDL+`, letter-spacing −0.14px (unchanged family/size); three independent zoomed VLM reads of a 7× crop all transcribed the plus as attached with normal spacing and no defect. The 1.1 review of the same surface read "SwiftDL" identically rendered. No change. | — | — |
| S2-2 | ~~Major (process)~~ → Covered | "Dark theme / About heading / window title not verifiable from this screenshot" | Single-image reviews cannot see other captures; the matrix *did* include dark themes, the About heading (`settings-about-{light,dark}` verified `SwiftDL+`), and the document title (DOM `document.title` = `SwiftDL+`; per-download window title bar `SwiftDL+` in `download-window-{light,dark}`). Not a defect. | — | — |
| S2-3 | ~~Major~~ → Refuted | "Green accent system violates neutral graphite palette" (light and dark settings reviews) | Kit master plan §5 explicitly reserves green for primary action and downloading/healthy progress; Session 1.1 deliberately set `--primary-bg`/`--accent` to kit values (#287C4D/#36A765) with the "no green-tinted *surfaces*" rule verified by pixel sampling (R=G=B on all surfaces, 0% chroma). The VLM asked for slate-gray accents, which would contradict the kit's "Start button solid green in both themes". No change. | — | — |
| S2-4 | ~~Major~~ → Refuted | "Settings dialog heading does not carry the product brand" | The Settings dialog heading is and always was plain "Settings" (verified in commits 2216b40→8ed2cec via `git log -S`); it is not in the DECISIONS.md #7 audited label surface map, and PRODUCT-UX-SPEC §12 requires the *user-facing title* (window/About), not every dialog heading. No change. | — | — |
| S2-5 | ~~Major~~ → Refuted (pre-existing behavior) | "Dialog body text clipped at the sticky footer" (last settings row) | The settings panel body is `overflow-y: auto` (styles.css `.set-main section`); measured `scrollHeight` 1327 vs `clientHeight` 485 — it scrolls. Scrolled to bottom: last row bottom 543 < footer top 565 → fully visible. This is normal scroll behavior, identical pre-change (no CSS or layout changed this session). No change. | — | — |
| S2-6 | ~~Major~~ → Refuted | Composer Download button "Ctrl + truncated" hint | DOM: button content is `Download <kbd>Ctrl ↵</kbd>` — the VLM misread the return-arrow glyph `↵` as a truncated plus; kbd rect (43×18px) sits fully inside the 146×30px button. No change. | — | — |
| S2-7 | ~~Minor~~ → Refuted | Various "verification gap" process findings per single image | Covered by the full matrix (see S2-2). No change. | — | — |
| S2-8 | Minor → Deferred (pre-existing) | About pane Debug-log description ends in "…" (ellipsized) | Measured in the live DOM: pre-change string scrollW 395 > clientW 393 (already ellipsized before this session); post-change 405 > 393. The +1 char widened an already-overflowing line; it did not flip a fitting line into overflow. Pre-existing `white-space: nowrap` pattern (`.sr-text.wrap` exists for wrap-cases). Logged for Phase 10.2 polish; not a 1.2 regression. | Pending 10.2 | — |
| S2-9 | Polish → Deferred (pre-existing) | Toast flush against bottom edge (palette-dark); palette footer keycaps tight; "Clear" link dimmer than metadata; kbd-chip contrast | All pre-existing styling, unrelated to labels (no CSS changed this session). Logged for Phase 10.2. | Pending 10.2 | — |

### Brand-label objective verification (primary 1.2 check — all PASS)

Beyond the VLM, every relabeled surface was verified in the live DOM:
`document.title`, sidebar brand, drop-overlay text, all three dialog
breadcrumbs, composer idle copy, Settings copy (startup, clipboard, proxy,
network address, API, LAN warning, when-done "Quit SwiftDL+", debug log),
About heading, extension-guide strings (in-page copy and `ext-path` path
kept as the real `%LOCALAPPDATA%\SwiftDL\extension` directory), update
banner `SwiftDL+ <version> is available`, and the per-download window
title bar. Full list with reasons in DECISIONS.md #11.

### Summary

0 Critical, 0 Major defects confirmed. All Major VLM claims were refuted
by objective evidence (DOM measurement, git history, pixel analysis); 2
pre-existing Minor/Polish conditions logged for Phase 10.2. Brand label
renders exactly `SwiftDL+` on every audited surface in both themes.

## Session 1.1 — Token checkpoint review (2026-12-12)

### Captures reviewed

All 12 captures in `qa/session-1-1/` (main, composer, Settings → General,
command palette, row context menu, drop overlay — each in light AND dark;
`window.setTheme` forced via the app's own Settings → Theme + Save path).
References compared: `dashboard-light-dark-approved-direction.png` (main
windows), `full-ui-concept-board.png` (dialogs/palette). Review prompt per
VLM-VERIFICATION-PROTOCOL.md §5 with a Session-1.1 scope note (token/surface
focus; known Phase 2.2/3.1/5.1/8.1 deltas excluded). Transcripts:
`qa/session-1-1/vlm/review-{main,dialogs,surfaces}.json`,
`recheck-search.json`.

### Triage discipline

Every VLM finding was checked against objective evidence before any action:
exact pixel sampling of the captures (surfaces measure the kit values with
R=G=B — zero chroma), live-DOM dumps through the running mock app, the CSS
source, and WCAG math. The VLM is a review aid; several findings were
refuted and no change was made for them.

### Findings

| ID | Severity | Screen/region | Observed mismatch (VLM claim) | Triage / Required correction | Rechecked |
|---|---|---|---|---|---|
| S1-1 | ~~Critical~~ → Refuted | Dark surfaces "carry a green/olive cast" | Pixel-sampled: every dark surface is an exact neutral kit value (bg #212121, sidebar #262626, panel #2B2B2B, elev #303030 — R=G=B, 0% chroma). The perceived green is the sidebar network sparkline + row progress fills (accent by design). VLM's proposed replacement values (#1E1F1F etc.) are not kit values and would introduce hue. No change. | — |
| S1-2 | ~~Critical~~ → Refuted | "URL behind a 'Show address' disclosure in the New Download dialog" | No "Show address" string exists anywhere in the app source; the composer renders a visible URL input. (The disclosure pattern belongs to the *detail page* in the reference — where the spec requires it.) No change. | — |
| S1-3 | ~~Critical~~ → Refuted | "Size + resumable/connections chips absent from the composer" | Live-DOM dump of the captured state: chips render as "547 MB \| Compressed \| Up to 8 connections \| Downloads / Compressed" with the URL visible. No change. | — |
| S1-4 | ~~Major~~ → Refuted | "Dark canvas near pure black (#0a–#0e)" | Canvas measures exactly `#212121` (right-edge strip, 3 samples). The VLM sampled the modal scrim (rgba(0,0,0,.55) over #212121 ≈ #131313), which is intended; its suggested values would add a navy cast. No change. | — |
| S1-5 | ~~Major~~ → Refuted | "Modal barely darkened / no scrim" | Scrims exist at rgba(34,36,33,.35) light and rgba(0,0,0,.55) dark — ≈ the values the VLM itself prescribed (24–48% / 55–65%). Pixel-verified in captures. No change. | — |
| S1-6 | ~~Minor~~ → Refuted | "51% percent label is large saturated green with glow" | `.pct` is `color: var(--muted)` (grey, 12px); the mini bar fill is a flat `--accent` (no gradient/glow in the CSS). The big green % exists only in the reference mockup (Phase 3.1 work). No change. | — |
| S1-7 | ~~Minor/Polish~~ → Refuted | "rows lack hairline separators"; "kbd chip poor contrast"; "Save-to path low contrast"; "Open-folder button green" | Rows have 1px `--border` separators; the on-green kbd chip is already a translucent-white overlay (the VLM's own correction); path text is `--muted` #999999 = 4.63:1 (AA); the "Open folder" green button is reference-image content, not an implementation screen. No change. | — |
| S1-8 | Minor → **Fixed** | Search field boundary | The search button's ring used the weak `--border` while other input-like controls use `--border-2`. Fix: `.search-btn` ring → `--border-2`, hover → `--faint` (matches `.sq-btn.bordered`). | **Yes** — fresh captures, VLM recheck: delineated in both themes, no hue casts, no pure black, no other Critical/Major |
| S1-9 | Minor/Polish → Deferred (pre-existing, not token regressions) | Group-header quietness + colored status icons; sidebar selected pill weight; ni-live green count dot | Phase 2.1 (navigation/grouping session) per master plan. Logged. | Pending 2.1 |
| S1-10 | Minor → Deferred | Sidebar sparkline green area-fill "washes the widget" | Spec §9 permits a line/area graph; weight/styling revisit belongs to Phase 6.1 (network widget). Logged. | Pending 6.1 |
| S1-11 | Minor → Deferred | Palette selected-row highlight contrast; theme-segment selected pill | Pre-existing `--active` strength (8% overlay); keyboard-focus visibility pass is Phase 10.2. Logged. | Pending 10.2 |
| S1-12 | Minor → Deferred | Disabled context-menu items very low contrast (opacity .4) | Disabled items are exempt from WCAG contrast and correctly non-interactive; may be raised in Phase 7.1 (context menus). Logged. | Pending 7.1 |

### Session 1.1 a11y log (recorded, not fixed — out of 1.1 scope)

- Dark `--faint #777777` = 3.16:1 on panel for the quietest 11.5–12px text
  (counts, placeholders, timestamps) — below AA 4.5:1; mirrors the light
  theme's pre-existing faint (~3.0:1). Candidate for a both-theme bump in
  Phase 10.2.
- Light `--muted #737B72` (kit secondary) ≈ 4.2:1 on panel for 12px
  metadata — kit-specified value, just under AA.
- Light amber `#b9780c` 3.4:1 and reds ~4.0–4.4:1 as small status text
  (pre-existing; kit values would be worse — see DECISIONS.md #10).
- No `prefers-reduced-motion` guard exists app-wide yet (animations: pop,
  toast, spin, indet, slide) — Phase 3.1 (progress animation) and 10.2.

### Summary

1 Critical-by-VLM item was fixed in scope (S1-8); 0 Critical/Major defects
remain per the recheck. All refutations are backed by pixel measurements,
live-DOM dumps or source greps recorded above and in TEST-RESULTS.md.

## Session 0.1 — Baseline & reference review (2026-12-11)

### References reviewed (kit `references/`)

| Reference | Method | Key facts extracted |
|---|---|---|
| `swiftdl-plus-icon-selected-concept.png` | VLM description | Dark squircle tile; four white rounded vertical strokes (middle two longest); white downward chevron; emerald/mint horizontal speed trails entering from the LEFT flowing toward the symbol; green rim glow on the left edge. Consistent with the kit's written icon rules (chevron down, trails left→right, no play arrow, no vertical trails). |
| `dashboard-light-dark-approved-direction.png` | VLM description | Two windows (light + dark): sidebar with All/In-progress/Completed + category list + network sparkline widget; rows = icon tile, bold filename, metadata line ("768 MB of 1.5 GB • 2.4 MB/s • 01:48 remaining"), large green % for active, check for completed, circular action buttons; green progress bar spanning full card width; group headers bold with lighter counts; active rows in cards, completed as quiet divided rows. (Visual direction only — written spec overrides incidental mockup text.) |
| `full-ui-concept-board.png` | VLM description | Same dashboard layout; New Download dialog shows file identity + Category + Save to with "Show address" disclosure + collapsed Advanced (Mirrors, SHA-256); detail page masks address behind eye-toggle; state cards: downloading green / paused orange / failed red / completed static green. Confirms the kit's detail-page address-disclosure requirement direction. |
| `swiftdl-original-icon-reference.webp` | Read (not VLM — file inspection) | Original dark tile + four white strokes + downward chevron, matching the live `app/icon.svg` in the repo. |

### Baseline screenshots reviewed

Reviewed with the protocol's review prompt (hierarchy/spacing/progress
width/state colors focus). All eight baseline captures
(`qa/baseline/main-light.png`, `main-dark.png`, `composer-light.png`,
`composer-dark.png`, `settings-general-light.png`,
`settings-general-dark.png`, `palette-light.png`,
`context-menu-dark.png`) inspected.

| ID | Severity | Screen/region | Observed mismatch vs approved direction | Required correction | Rechecked |
|---|---|---|---|---|---|
| B-1 | Major | Main dashboard rows (both themes) | Progress bars are narrow (~100 px) inside the right metadata column, not a wide dominant element spanning the row; no animated sheen; mini-bar only | Phase 3.1: wide progress bar spanning content width with restrained continuous animation (this is the expected pre-change state — baseline gap, not a regression) | Pending Phase 3 |
| B-2 | Minor | Main dashboard rows | Category shown as color-dot pill (right side) on completed rows; icon tile smaller than the reference's large format tile | Phase 2.2/5.1: larger file-identity icon tile; category icon family across rows | Pending Phase 2/5 |
| B-3 | Minor | Row actions | Actions only via selection/inspector/context menu — no hover-revealed inline row actions | Phase 2.2: hover/focus-revealed actions with keyboard access | Pending Phase 2 |
| B-4 | Minor | Composer dialog (main window) | Chips layout shows size/category/folder; mirrors/SHA-256 inputs absent from this surface (they exist only in the per-download confirm window) | Phase 4.1: verify parity needs; add Mirrors/SHA-256 inputs here under an Advanced disclosure if the contract applies to this surface too | Pending Phase 4 |
| B-5 | Polish | Settings → General | "Notify when a download finishes" is a single toggle; kit requires two independent toggles (Desktop notifications / Notification sounds) | Phase 8.1: replace with the two-toggle Notifications section | Pending Phase 8 |
| B-6 | Info | Dark theme palette | Current graphite #242424/#282828/#303030/#383838 vs kit target #212121/#262626/#2B2B2B/#303030 — one step brighter, text #EEEEEA vs #ECECEC | Phase 1.1: align dark tokens to kit values (light theme already matches kit exactly) | **Resolved in Session 1.1** — pixel-verified exact kit values |

No Critical findings in the baseline (it is the pre-change state; the
gaps above are precisely the approved-direction deltas the plan addresses).

### Notes

- VLM cannot prove behavior — all B-items are paired with the functional
  plan; screenshots are evidence of current state only.
- Icon-asset-specific validation (B-2 final form, tray/taskbar sizes)
  waits for `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip` (asset pending).
