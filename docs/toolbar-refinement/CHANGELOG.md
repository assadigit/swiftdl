# Toolbar Refinement Feature Changelog

Feature-level changelog for the SwiftDL+ Toolbar Refinement project, kept here
so the root `CHANGELOG.md` continues to carry product changes only (repo
convention: `CONTRIBUTING.md` — root changelog gets product entries under
**Unreleased** as each session ships user-visible changes). Follows Keep a
Changelog.

## [Unreleased] — Toolbar refinement

### Session 06 — After Downloads power-action popover and safety (2026-12-28)

#### Added
- **The pure After Downloads state selector** (`app/ui/src/util.ts`): `afterChip(whenDone)` — the one state derivation every surface paints (the square's artwork variant, ring, label and tooltip/accessible name; the popover's checkmark; the QA), plus `AFTER_OPTIONS` — the locked three-option list (Do nothing / Shut down computer / Standby) with the pack artwork key and the stored value each option selects (`nothing`/`shutdown`/`sleep`, the backend's own `whenDone` vocabulary). The Settings-only fourth value `close` (Quit SwiftDL+) is honestly none of the three: neutral artwork, no popover checkmark, a truthful tooltip ("After downloads — quit SwiftDL+ (chosen in Settings)") — the popover stays three-option per the locked DECISIONS, the Settings segment stays four-value, and an explicit selection replaces it.
- **The three-option popover** (`app/ui/src/main.ts` + a generic `art` field on the shared menu): clicking the square opens the compact popover through the app's one shared menu machinery (anchored at the square's left edge just below it; Esc/arrows/Home/End/Enter + focus return), each row carrying the pack's own artwork (the neutral off glyph, the red shutdown power symbol, the orange standby crescent, theme-aware) with the checkmark right-aligned on the selected row. Selecting is an immediate setting change through the one `saveSettings` path (the setLimit precedent) — `set_settings` only. **The UI never executes, requests or fakes a power action**: firing stays the backend's completion-of-batch course alone (paused/queued/downloading block; failures park at the review gate; the one-shot reset consumes the selection back to nothing — pinned by the contract's source citations and the backend's own tests).
- **The stateful square** (`app/ui/src/styles.css` + `renderQueue`): Off/Do nothing keeps the plain neutral square — neutral monochrome artwork, **no dot, badge or accent** (the locked DECISIONS override the power board's orange-dot suggestion); Shutdown paints the pack's red power artwork plus the compact selected-state treatment on the destructive token (the hairline ring tints `--red` and the label follows — the app token, not the raw reference #DC4949); Standby paints the pack's orange crescent plus the amber ring + label (the #D99032 reference lives in the artwork; the token layer keeps the contrast-cleared amber pair). Surface neutral in all three states — never a fill, never wider; the tooltip and accessible name carry the selection ("After downloads — shut down computer" / "— standby" / "— do nothing"); the one-shot reset needs no UI code — the backend's settings event carries the consumed value and the square returns to Off on its own.
- **New QA knobs + the when-done course mirror** (`app/ui/src/mock.ts`, preview-backend tooling only): `?after=shutdown|standby|close` seeds the boot payload (the restart-restored-value path); `?afterfire=clean|blocked|review|standby` seeds the course fixtures (a tiny fast batch, a user-paused blocker, a corrupted-archive failure). `whenDoneStep()` mirrors the Rust manager's finish() block exactly — NotComplete leaves the selection armed, Review opens the gate once, Fire consumes the one-shot selection and pushes the settings payload; `resolve_when_done` gains the designed `proceed` (the acknowledge — fires only on a terminal batch) and `remove`-fires-at-completion. Nothing in the preview powers, closes or fakes anything OS-side; the fired kind is recorded for the QA (`window.__afterFires`).
- `tools/test_after_downloads.cjs` — the Session 06 contract (part of `npm run check`): the selector matrix incl. the honest `close` reading, the wiring (one derivation, the popover from `AFTER_OPTIONS`, the checkmark + artwork rows, selecting = `set_settings` only, no execution/timer/storage in the UI path), the no-parallel-state pins (the existing `Settings.whenDone`, the untouched 4-value segment, the backend's safety course pinned as the authority incl. the two `mem::replace` one-shot reset sites and power.rs's real per-OS calls), the stylesheet rules (tint + label only, no dimension/fill, the dotless Off markup), the mirror + knobs.
- QA tooling: `scripts/qa-session-06.mjs` (98 runtime checks: menu selection + keyboard, color states both themes, the seeded boots, the close reading, both-direction Settings sync, the blocked/one-shot/no-repeat course, the review gate's four resolutions, the countdown cancel/postpone with pause-ownership immunity and saved progress, the held fault), `scripts/s06-state-proof.mjs` (the objective 90×90/ring/label/artwork proof across all three states × both themes), `scripts/s06-narrow-proof.mjs` (the narrow-width scroll proof — the VLM disproof pair), the toast-surface evidence probes, `scripts/vlm-session-06.mjs` + `-r2`. Evidence: `qa/session-06/` (24 captures incl. the scrolled narrow disproof pair) and `qa/vlm/vlm-s06-*` (8 gate runs across 2 rounds + the studies).

#### Changed
- `#btn-q-after` opens its own popover instead of the Session 03 interim Settings→Queue shortcut (the interim wiring's contract assert superseded with a documented note in `tools/test_toolbar.cjs`, the Sessions 02–05 precedent); the Settings→Queue segment remains the second view of the same store, unchanged.
- The shared menu gained a generic `art` row field (the pack's theme-aware toolbar artwork at the menu-icon size) — the same capability `dot` already provides; every existing menu is unchanged.
- The preview mock's `resolve_when_done` now models the designed full resolution set (retry / remove / proceed / cancel) with the one-gate-at-a-time flag — preview tooling mirroring the designed Rust course (see the Discovered note below for the real backend's defect).

#### Discovered (documented, not fixed — out of the UI project's scope)
- **The review gate's resolutions are inert in the real backend**: `manager.rs`'s `when_done_review` flag is never armed — `finish()`'s Review arm emits `when-done-review` but never sets the flag, so `resolve_when_done`'s `take().is_none()` guard (M:2086) always early-returns and the dialog's Retry/Remove/Proceed/Cancel do nothing server-side. Traced to the original feature commit `3c9ef81`. The smallest safe reconciliation for the backend owner: arm the flag beside the Review emit (`g.when_done_review = Some(g.settings.when_done.clone());`). The pure core (`resolve_review`) is correct and unit-tested; the preview models the designed course; Session 09's real-app smoke pass should expect it.

#### Tests
- `npm run check` (app): **PASS** — 170/170 pre-existing contract asserts + all prior contracts + the new after-downloads contract.
- `npm run build` (app): **PASS** — 693–791 ms across the session's runs.
- `node scripts/qa-session-06.mjs`: **PASS** — 98/98 runtime checks.
- `node scripts/s06-state-proof.mjs`: **PASS** — geometry 90×90 across Off/Shutdown/Standby × both themes, ring tint + label + artwork only, surface identical, Off dotless.
- `node scripts/qa-session-03.mjs` / `-04.mjs` / `-05.mjs` (regression): **PASS** — 156/156, 108/108, 51/51.
- VLM gate: **overall PASS** — 8 real runs across 2 rounds (light 9.0, dark 9.8, popover 9.4, dialogs 9.0, close 9.0, headers 10/10, narrow-r2 10/10 after the objective disproof); `VLM-REVIEW-SESSION-06.md`.
- `cargo test --workspace`: not run — zero Rust files changed this session and cargo is not installed in this sandbox; the recorded Session 01 baseline (190/0/12, exit 0) remains the authoritative reference.

### Session 05 — Speed Limiter and Scheduler entry points (2026-12-28)

#### Added
- **The two pure entry-state selectors** (`app/ui/src/util.ts`): `limitChip(kib)` — the active/unlimited truth plus the one label form both surfaces paint ("No limit" / "≤ 5.00 MB/s", the app's own `bytes()` formatting) — and `scheduleChip(startAt, dailyStart, dailyEnd, now)` — armed while a schedule is actually configured (a still-pending start-at, the same `startAt > now` gate `queueView` holds, or a daily window with both times, the only shape the Settings save gate accepts), with the compact detail ("starts at 22:00", "daily window 22:00–06:00", or both joined). The Network card chip, the toolbar squares and the QA all read these — never a second derivation site (DECISIONS "Speed Limiter": sidebar and toolbar are two views of one source of truth).
- **The toolbar squares' compact selected-state** (`app/ui/src/styles.css` + `renderQueue`): when a limit is active the Speed Limiter square swaps its hairline ring's tint to the app's active-constraint amber (the same family `.limit.on` wears) and its label follows; when a schedule is armed the Scheduler square takes the waiting slate (`--q-waiting`, the family a closed schedule paints the queue's Waiting state) at a 60% mix. Same ring geometry, same surface, same artwork, same 90×90 box — never wider, never a fill; the resting (unlimited/unscheduled) state stays exactly the approved concept's plain neutral square.
- **State-carrying tooltips and accessible names** on both squares: "Speed limiter — ≤ 5.00 MB/s" / "Speed limiter — no limit"; "Scheduler — starts at 22:00" / "Scheduler — daily window 22:00–06:00" / "Scheduler — no schedule set". Unlimited is explicit — never a stale previous cap. The static markup carries the neutral forms until the first settings payload lands.
- **New QA knobs**: `?limit=<kib>` and `?sched=daily|startat|both` seed the boot settings payload the way a real restart restores the persisted Rust store (the UI half of the persistence proof; the knobs touch settings only, the established `?queue=` pattern).
- `tools/test_limiter_scheduler.cjs` — the Session 05 contract (part of `npm run check`): the limit matrix with the exact `bytes()` strings, the schedule matrix (incl. past start-at, one-sided windows, both together, the always-open degenerate), the gating-agreement pins with `queueView`, the wiring (both surfaces from the shared selectors, no second formatting site, no new command/timer/storage, the Session 03 entry surfaces unchanged), the no-parallel-state pins (existing Settings fields only, the one-sided save gate's exact error, the existing Custom surface), the stylesheet contract (tint + label only, no dimension/fill; neutral resting markup), the knobs.
- QA tooling: `scripts/qa-session-05.mjs` (51 runtime checks: the preset/custom/unlimited flows through real clicks on both surfaces, both-direction sync, the seeded-payload boot + no-local-mirror reload, the armed matrix, the schedule UI flows incl. the one-sided error, the keyboard path, the capped aggregate), `scripts/s05-onstate-proof.mjs` (the objective 90×90/ring/label proof). Evidence: `qa/session-05/` (16 captures incl. the shared popover open and both settings dialog alignments) and `qa/vlm/vlm-s05-*` (13 raw model runs across 4 rounds).

#### Changed
- `renderNav()` derives the Network card chip from the shared `limitChip` selector — the output is byte-identical to before ("≤ X/s" / "No limit", the `.on` amber tint), now provably the same string the toolbar paints; the old inline formatting site is retired.
- The preview mock's speed model (`app/ui/src/mock.ts`, preview-backend tooling only) now caps the aggregate honestly: the per-connection allowance fits the item's fair share of the cap across the tick's live segments, mirroring the Rust engine's authoritative cap. The VLM gate's round 1 found the preview reading 5.03–5.26 MB/s against the card's own "≤ 5.00 MB/s" chip; it now reads at or under the cap.
- `scripts/qa-session-04.mjs` — the scheduled-fixture exact-text assert is now deterministic: the expected "starts at" minute derives from the page's own boot stamp (with the one-boundary-minute tolerance) instead of a pre-run clock snapshot that could straddle a minute boundary (observed once at Session 04 gate re-verification; 108/108 since).

#### Fixed
- **The armed Scheduler ring was invisible next to the neutral ring** — the VLM gate's round 1 found the 45% slate mix indistinguishable from the neutral border tone (only the label carried the state) at wide and narrow widths; the ring now runs at a 60% mix (hover 70%), the same perceptual weight as the amber pair. Rounds 2–4 confirmed: "no width change, no background fill… round 1's indistinguishability is resolved."

#### Tests
- `npm run check` (app): **PASS** — 170/170 pre-existing contract asserts + browser-offer + icon-family + toolbar + queue-activity + the new limiter/scheduler contract.
- `npm run build` (app): **PASS** — 694–753 ms across the session's runs.
- `node scripts/qa-session-04.mjs`: **PASS** — 108/108 (deterministic after the flake fix).
- `node scripts/qa-session-05.mjs`: **PASS** — 51/51 runtime checks.
- `node scripts/s05-onstate-proof.mjs`: **PASS** — geometry locked 90×90 in both states and themes, ring tint + label color only.
- `cargo test --workspace`: not run — zero Rust files changed this session and cargo is not installed in this sandbox; the recorded Session 01 baseline (190/0/12, exit 0) remains the authoritative reference.

#### Visual QA
- The VLM gate executed with the real `z-ai vision` (GLM vision) model — 13 runs across 4 rounds plus 5 zoom-disproof studies; raw JSON in `qa/vlm/`. The gate drove the two real fixes above, after which the final rounds returned light-armed **PASS 9.3**, narrow **PASS 9.6**, Network card **PASS 9.8 "No Critical or Major deviations"** (the visible number pinned exactly at the cap), dark-armed **PASS 9.4 "No Critical or Major deviations"**, dialogs **PASS** (the app's own panels reused) and neutral-resting **PASS** (the concept's plain neutral squares preserved). The remaining flagged claims are each recorded with objective disproofs (the zoom-verified no-fill reading; the DOM-measured flush popover anchor; the concept's own popover artwork misattributed to the implementation; the locked `--q-waiting` token citation; the out-of-scope unchanged card with the pre-project baseline citation) or carried as documented residuals (the dark ring-contrast margin → Session 08). Full report: `VLM-REVIEW-SESSION-05.md`.

### Session 04 — Queue controls and the four-state activity indicator (2026-12-28)

#### Added
- **The four-state activity indicator** (`app/ui/src/util.ts` + `main.ts` + `styles.css` + `index.html`): the header chip beside the title now renders exactly the pack's four aggregate display states, driven by the new pure selectors — `activityOf()` applies the locked precedence (Downloading while any transfer actually transfers → Paused under the manual hold or when all eligible work is individually user-paused → Waiting for eligible queued work, the Download-later basket included → Idle otherwise) and `activityChip()` adds the four-state word plus the richer counts the queue-control spec pinned ("Downloading · 2 active · 1 waiting", "Paused · 0 active · 1 waiting · 1 paused", "Waiting · starts at 22:00", "Idle"). The indicator never infers Downloading from an unpaused queue — a merely running queue with nothing transferring reads Waiting; scheduled work never paints green; the honest transition words (Pausing…/Resuming…) ride the text while the dot follows the pure bucket (bytes still acknowledging their stop stay green). The live region announces the state word alone, only on change.
- **The indicator's own status palette**: `--q-downloading`/`--q-paused`/`--q-waiting` (light #168C50/#D99032/#64748B, dark #39B978/#E0A14B/#94A3B8) — the pack's design-tokens status pair, per-theme tuned, replacing the app's deep action-family green/amber on the chip's dots only (every other surface untouched). The VLM gate drove this: measurement found the approved concept's dot at rgb(2,192,93) and the board's status emerald at rgb(0,172,54) vs the old #287C4D.
- **The ~2 s calm ring**: `q-breathe` re-tuned to the pack's cycle — one soft emerald halo swelling to ~6 px while its alpha fades 40%→0, the core scaling only to 1.16, no opacity keyframes (a breath, never a blink), CSS transform/box-shadow only (never a JS timer); `prefers-reduced-motion` parks it at a static dot that keeps its state color.
- **New QA knobs**: `?queue=userpaused` (every download individually user-paused, no hold) and `?queue=failed` (terminal errors only) — the state-matrix rows the old knob set could not reach.
- `tools/test_queue_activity.cjs` — the Session 04 contract (part of `npm run check`): the 15-row state matrix (idle, one active, active+waiting, globally paused, individually paused, waiting-only, scheduled, failed-only, mixed), the precedence pins, the no-transfer never-Downloading sweep, the transition windows, the richer-text shapes, the queue-command enablement regression pins, the wiring contract (chip from `activityChip`, commands from `queueView`, the unchanged `runQueue()`/`start_queue`/`pause_queue`/`resume_queue` set, no JS timers), the stylesheet's four-marks-only contract, the knobs.
- QA tooling: `scripts/qa-session-04.mjs` (108 runtime checks: the matrix across 7 fixtures × both themes with the dot's computed token colors and animation properties, reduced-motion rest, the pause→resume→start command regression through real clicks with the user-paused row surviving), `scripts/s04-motion-proof.mjs` (the ring's objective motion pair + 4-frame cycle strip + RMS record), `scripts/vlm-session-04.mjs`/`-r2`/`-r3` (the gate runners). Evidence: `qa/session-04/` (21 images incl. the four states × light/dark, narrow active/idle, the labeled pixel-verified contact sheet, the motion pair) and `qa/vlm/vlm-s04-*` (10 raw model runs across 3 rounds).

#### Changed
- `renderQueue()` wires the chip from `activityChip` while `queueView` keeps owning the three queue commands' enablement and tooltips — the command paths (`runQueue()` → the three backend commands) are untouched, and the runtime QA drives them through real clicks (pause → resume → start on the later basket) against the mock that mirrors the Rust manager's pause-ownership semantics.
- The Session 14 clock glyph (Scheduled's mark) retired with the four-state lock — a closed schedule paints the Waiting bucket and its "starts at …" detail rides the text; the transition dot pulse (`q-pulse`) and the six-state chip classes (`.running`/`.scheduled`/`.pausing`/`.resuming`) retired the same way; the owner's sleeping grey "Z zz" stays the Idle mark (muted grey, static — the pack's own Idle reading).
- `tools/test_download_dialog.cjs` §18: the still-valid behavioral asserts kept verbatim; the superseded chip asserts (the clock element/hydration, the 1.6 s `.running` breathe, the transition pulse, the `view.word` live-region read) replaced with the Session 04 equivalents, each with a documented note — the Session 02/03 precedent. `tools/test_toolbar.cjs` §5's note updated (the four-state selector has landed).

#### Fixed
- **The individually-paused misreading**: a queue whose only work is individually user-paused (no hold) used to read "Idle" — the four-state selector reads it Paused ("Paused · 2 paused"), the honest aggregate for all-eligible-work-intentionally-parked (the pack precedence's clause 2b).

#### Tests
- `npm run check` (app): **PASS** — 170/170 pre-existing contract asserts + browser-offer + icon-family + toolbar + the new queue-activity contract.
- `npm run build` (app): **PASS** — 729–736 ms across the final runs.
- `node scripts/qa-session-04.mjs`: **PASS** — 108/108 runtime checks (the four-state matrix with exact chip texts, token-precise dot colors, the computed animation contract, the command ladder per fixture, the live-region announcements, reduced-motion rest with color retained, and the pause→resume→start command regression).
- `node scripts/s04-motion-proof.mjs`: **PASS** — the ring's phases differ measurably across a full cycle (pairwise RMS 2.3–11; core stable, halo swells and rests).
- `cargo test --workspace`: not run — zero Rust files changed this session (UI/tests/docs only) and cargo is not installed in this sandbox; the recorded Session 01 baseline (190/0/12, exit 0) remains the authoritative reference.

#### Visual QA
- The VLM gate executed with the real `z-ai vision` (GLM vision) model — 10 runs across three rounds; raw JSON in `qa/vlm/`. The gate drove one real fix (the status palette re-token above), after which round 3 returned **header band PASS 9.25/10 "No Critical or Major deviations"**, **four-state contact sheet PASS 9.5/10** (per-row verification all ✓, "dark genuinely retuned, not an inverted light theme"), and the full-window runs scored indicator truthfulness 10/10. The remaining flagged claims are each recorded with objective disproofs (impossible regions inside 48-px crops; the concept's own popover/footer artwork misattributed to the implementation; pixel-verified neutral Off artwork; the concept's illustrative sample numbers), locked-decision citations (manual-pause immunity — confirmed by the model once the rule was stated), or accepted residuals (disabled-surface contrast → Session 08). Full report: `VLM-REVIEW-SESSION-04.md`.

### Session 03 — Eight-button toolbar foundation (2026-12-28)

#### Added
- **The eight square actions** (`app/ui/index.html` + `styles.css`): New Download, Start Queue, Pause Queue, Resume Queue, Scheduler, Speed Limiter, After Downloads, Open Folder — in the locked order, one 90×90 px geometry (`--t-size`/`--t-radius`, radius 10) shared by all eight, the pack's theme-aware SVG artwork (30 px icon box) above a 12 px two-line label band, grouped by spacing alone (10 px intra-gap, 40 px group boundaries via `.t-gap` spacers), New Download the only filled emerald (the app's own CTA gradient family), the other seven on subtle neutral surfaces (hairline ring + 1 px lift, per-theme `--t-lift`) with the hover/pressed/disabled/focus ladder.
- **Clear List separate and quieter**: a small quiet chip (30 px, muted, thin ring, the pack's clear-list artwork) after a 1 px divider, pinned outside the strip so it stays visible at every width — never a ninth square; Session 14's confirm semantics unchanged.
- **The two-row header**: `.h-top` carries the title, the compact aggregate activity chip beside it (the four-state selector's slot — its pure Idle/Downloading/Paused/Waiting logic lands in Session 04), Search and the native window controls; the eight-action strip scrolls horizontally beneath it (`overflow-x: auto`, edge fades via `can-l`/`can-r` mask classes updated on scroll/resize/boot). The superseded ≥1650px one-row and ≤960px icon-only media queries are retired (MASTER-SPEC responsive rules supersede them).
- **Keyboard + tooltip contract**: the strip carries `role="toolbar"` with arrow/Home/End walking the enabled squares (disabled squares skipped, never removed), focus recenters the square inside the strip (`scrollIntoView`), tooltips on every action, accessible names on all controls, `aria-keyshortcuts` on New Download.
- **Toolbar artwork plumbing**: `toolbarArtPath(art, theme)` in `util.ts` (the `ftArtPath` sibling — theme-paired SVG paths, never an inversion) + `refreshToolbarArt()` at boot and on every `data-theme` flip (the Session 02 row-artwork pattern extended).
- **Wiring, existing actions only**: Scheduler and After Downloads open Settings→Queue (the existing schedule controls / "When all downloads finish" seg); Speed Limiter opens the same `limitEntries()` menu the Network card chip opens (one settings store); Open Folder ships present-but-disabled until Session 07's `open_default_folder` command — never a per-file open the pack rejects. Start/Pause/Resume keep the exact `runQueue()` command paths; Clear List keeps `askClearCompleted`.
- `tools/test_toolbar.cjs` — the toolbar contract (part of `npm run check`): DOM order/labels/aria/artwork keys, geometry tokens (88–92/radius 9–11), size parity by construction, state ladder, scroll + fade, wiring, forbidden-action list, the `?winctrls` knob.
- `?winctrls=1` mock knob — the QA capture path paints the native window controls into browser captures (the real shell always shows them; this sandbox cannot run the Tauri shell; the `?rows=filetypes` precedent).
- QA tooling: `scripts/qa-session-03.mjs` (156 runtime checks across 1600/1366/1100 × light/dark + the 11-capture set), `scripts/s03-pixel-proof.mjs` (objective pixel disproof pack), `scripts/s03-narrow-proof.mjs` (narrow geometry + the scrolled-to-end capture), `scripts/vlm-session-03.mjs` (the gate runner). Evidence: `qa/session-03/` (13 captures + geometry JSONs + `pixel-proof.txt` + `test-results.json`) and `qa/vlm/vlm-s03-*` (20 raw model runs across 3 rounds + the zoom disproof).

#### Changed
- `tools/test_download_dialog.cjs` §18: the block's still-valid behavioral asserts are kept verbatim (order, no-Stop-queue, tooltips, aria names, palette sync, authority-derived enablement, status colors, live region); the superseded geometry asserts (two-level wrap, 1650px single row, ≤960px icon-only, `.h-qsep`, `.q-btn` scale/color rules) are replaced with the Session 03 strip equivalents, each with a documented note — the Session 02 single-superseded-assert precedent, extended to the block the pack itself supersedes.
- The aggregate status chip moved from the toolbar row to the header title row (`.h-top`); its markup, states, live region and `renderQueue()` logic are unchanged — Session 04 replaces its internals with the four-state selector in this slot.

#### Fixed
- None beyond the above (no bug fixes).

#### Tests
- `npm run check` (app): **PASS** — 170/170 pre-existing contract asserts + browser-offer + icon-family + the new toolbar contract (order, geometry, parity, states, wiring, no forbidden actions).
- `npm run build` (app): **PASS** — 664–785 ms across the session's runs.
- `node scripts/qa-session-03.mjs`: **PASS** — 156/156 runtime checks: DOM order at every width/theme, all eight exactly 90.0×90.0 (parity by measurement), radius 10, New Download the sole gradient fill, artwork loads + serves the resolved theme, labels intact (≤2 lines, no spill), wide widths hold the row without scrolling (1600/1366), 1100 scrolls (and only then), zero page overflow, the last square scrolls fully into view with no clipped label, Clear List visible and outside the strip at every width, the chip on the title row before Search, tab order walks the enabled squares in DOM order, Enter activates (composer opens), ArrowRight/End walk + land correctly, focus recenters into the strip.
- `cargo test --workspace`: not run — zero Rust files changed this session (UI/tests/docs only) and cargo is not installed in this sandbox; the recorded Session 01 baseline (190/0/12, exit 0) remains the authoritative reference.

#### Visual QA
- The VLM gate executed with the real `z-ai vision` (GLM vision) model — 20 runs across three rounds plus the counted zoom-pair disproof; raw JSON in `qa/vlm/`. The gate drove four real fixes (grouping widened to the concept's 40 px rhythm; the scroll-edge fade affordance; Clear List's elev surface; the `?winctrls` capture knob), after which the crop-dark comparison returned **PASS 9.3/10 "No Critical or Major deviations"** and dark-full **PASS 8.7**. The remaining flagged claims are each recorded with objective disproofs (DOM 90.0×90.0 exact at three widths × two themes; the model's own 3× zoom count ~91×90 within band; the Off artwork's cool (138,151,165) strokes vs the "amber" claim; the impossible-popover region in a 162 px crop; the 23 px panel gap where "occlusion" was claimed) or with locked-decision citations (Resume Queue's state-driven disable; scroll-at-1100; Clear List pinned). Full report: `VLM-REVIEW-SESSION-03.md`.

### Session 02 — Custom icon integration and token mapping (2026-12-28)

#### Added
- `app/ui/public/icons/` — the pack's original icon family bundled byte-for-byte (184 assets): 96 file-type PNGs (12 categories × 512/256/128/64 × light/dark, RGBA verified), 66 toolbar PNGs (11 actions incl. the After-Downloads off/shutdown/standby variants and Clear List, × 256/128/64 × both themes), 22 theme-aware toolbar SVGs.
- `app/ui/public/icons/manifest.json` — the machine-readable asset map Sessions 03+ reference (paths, sizes, themes, usage notes); `app/ui/public/icons/README.md` — provenance/license note (original pack artwork; unmodified; no flatten/crop/tint).
- `tools/test_toolbar_icons.cjs` — the icon-family contract (part of `npm run check`): asset presence, byte-identity to the pack source, PNG RGBA + declared sizes, manifest↔disk agreement, `ftArtOf`/`ftArtPath` mapping table, renderer wiring, row-geometry lock, and dist verification when built.
- `?rows=filetypes` mock knob — the QA fixture rendering one row per artwork category (12 keys + a no-extension row) across all row states, for coverage captures.
- `docs/toolbar-refinement/qa/session-02/` — 10 captures (the 8 baseline-parameter shots: 1600×1000 & 1100×850 × light/dark × populated/idle, plus 2 artwork-coverage shots), the 7× zoom pair strip, the bundled-toolbar contact sheet, `capture-log.json` (incl. dev+prod asset-resolution results), `pixel-proof.txt`; `qa/vlm/vlm-s02-*.json` (7 real VLM runs) + `VLM-REVIEW-SESSION-02.md`.

#### Changed
- **Download rows now render the pack's dimensional file-type artwork** (the glossy folded-page transparent PNG family, 64 px export shown at 28 px inside the unchanged 34 px `.r-tile`, theme-aware with light/dark sets re-pointed live on theme flips). The mapping rides the existing classifier (`ftArtOf` in `util.ts`): the five one-to-one categories keep their pack counterparts, Documents/Other/custom rows refine by extension only where the mapping sheet draws the line (spreadsheet/presentation/text/data/font), everything uncertain falls back to the category icon, unknown → neutral Other. `.mp3` paints the purple Music artwork. Row geometry, typography and metadata layout untouched. No toolbar UI yet (Session 03).

#### Fixed
- None beyond the above (no bug fixes).

#### Tests
- `npm run check` (app): PASS — 170/170 pre-existing contract asserts + browser-offer contract + the new icon-family contract (184 assets byte-identical, RGBA, sized; mapping; renderer; geometry; dist carries all 186 icon files byte-identical when built).
- `npm run build` (app): PASS — 701–737 ms across the session's runs.
- Asset resolution: all 185 referenced paths return 200 and load with natural size 64×64 on BOTH the dev server (vite) and the production build; PNGs render at 24/28/32/34 px with no broken paths (capture script, results in `qa/session-02/capture-log.json`).
- Pixel proof: every rendered row tile (both fixtures, both themes — 44 tiles) matches the expected pack artwork (RMS 9–22 vs 53–199 for wrong categories) and serves the resolved theme's set (`qa/session-02/pixel-proof.txt`).
- `cargo test --workspace`: not run — no Rust changed this session (baseline on record: 190/0/12, exit 0).

#### Visual QA
- VLM gate executed with the real `z-ai vision` (GLM vision) model — 7 runs, raw JSON in `qa/vlm/`. Coverage runs PASS 9/10 (light + dark): "It is the atlas asset set, not a lookalike redraw… faithfully follows the approved concept artwork, not a generic interpretation." Populated dark PASS (conditional satisfied by spec citation). The populated-light run's three Majors were each disproven with the 7× zoom pair check + byte-identity + the mapping sheet (details in `VLM-REVIEW-SESSION-02.md`). Toolbar bundling runs PASS 8/10 (light atlas) with the dark-atlas run's notes traced to the atlas preview's own gaps, not the bundle. Residuals documented: glyph micro-detail at the locked 28 px row size; rtf→document per the mapping sheet.

### Session 01 — Repository audit, architecture map and baseline (2026-12-28)

#### Added
- `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/` — the v2.1.0 implementation pack extracted (234 files: specs, 9-session plan, QA gates, custom icon family); source ZIP preserved at repository root.
- `docs/toolbar-refinement/SESSION-01-AUDIT.md` — full audit and implementation map (exact file paths, reusable functions, capability gaps, tests, risks, session dependencies).
- `docs/toolbar-refinement/PROGRESS.md`, this feature changelog, `VLM-REVIEW-SESSION-01.md`.
- `docs/toolbar-refinement/qa/baseline/` — 8 baseline captures (1600×1000 & 1100×850 × light/dark × populated/idle-empty) + `capture-log.json`; `qa/vlm/` raw VLM evidence.

#### Changed
- Nothing in product code (audit-only session; the download engine, queue semantics and all existing surfaces untouched).

#### Fixed
- None (no code changes).

#### Tests
- `npm run check` (app): PASS — 170/170 contract asserts (filetypes, download dialog, torrent modal, browser offer) + type-check.
- `npm run build` (app): PASS — 769 ms.
- `cargo test --workspace`: results recorded in `SESSION-01-AUDIT.md` §6 / `PROGRESS.md`.

#### Visual QA
- Baseline VLM review executed with a real vision model (`z-ai vision`): light vs `APPROVED-POPULATED-LIGHT.png` and dark vs the dark component board; verdict NEEDS-REVISION (expected — nothing implemented yet); existing shell confirmed structurally compatible with the approved target; no pass claimed. Pack asset artwork verified (dimensional glossy folded-page PNGs; Music = purple).
