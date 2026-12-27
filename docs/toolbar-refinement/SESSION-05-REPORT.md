# SwiftDL+ Toolbar Refinement — Session 05 Report

**Project:** SwiftDL+ Toolbar Refinement Implementation Pack v2.1.0
**Session:** 05 — Speed Limiter and Scheduler entry points
**Date:** 2026-12-28
**Branch:** `main` (direct-to-main per owner convention)
**Start state:** HEAD `62a9a70` (Session 04 record), clean tree — Session 04's
exit gate re-verified green in this environment before any work: `npm run check`
PASS (170/170 legacy + all contracts), `npm run build` PASS 719 ms, and
`node scripts/qa-session-04.mjs` **108/108 on re-run**. One caveat found and
fixed during that re-verification: the scheduled-fixture exact-text assert had
a minute-boundary flake (two separate clocks — the script's pre-snapshot vs
the page's boot clock — observed once as expected "23:29"-family vs rendered
"23:30"; the pre-work re-run confirmed 108/108). The fix (a page-boot stamp +
boundary-tolerance candidates) is part of this session's tooling work and the
Session 04 suite is now deterministic.
**Scope rule:** expose existing functionality through the toolbar without
parallel state — one source of truth per function; no duplicated settings
view; no changed scheduling behavior.

## What changed and files touched

| Area | File | Change |
|---|---|---|
| The pure selectors | `app/ui/src/util.ts` | `limitChip(kib)` (the active/unlimited truth + the one label form: "No limit" / "≤ X/s" in the app's own `bytes()` formatting) and `scheduleChip(startAt, dailyStart, dailyEnd, now)` (armed while a start-at is still pending — the same `startAt > now` gate `queueView` holds — or a daily window has both times, the only shape the Settings save gate accepts; the compact detail "starts at 22:00" / "daily window 22:00–06:00" / both joined). Standalone pure functions, contract-run directly — the same pattern as `activityOf`/`activityChip` |
| The Network card chip | `app/ui/src/main.ts` | `renderNav()` now derives the chip's text/on-state from the shared `limitChip` — output byte-identical to before ("≤ X/s" / "No limit", the `.on` amber tint); the old inline formatting site is gone, so the card and the toolbar are two views of one derivation by construction |
| The two entry squares | `app/ui/src/main.ts` | `renderQueue()` drives `#btn-q-limit`/`#btn-q-sched` from the same selectors: the compact on-state classes (`t-on`/`t-sched`) from `active`/`armed`, the dynamic tooltip and `aria-label` carrying the live state ("Speed limiter — ≤ 5.00 MB/s" / "— no limit"; "Scheduler — daily window 22:00–06:00" / "— starts at 22:00" / "— no schedule set"). Unlimited is explicit, never a stale cap |
| The compact selected-state | `app/ui/src/styles.css` | `.t-on` (the active-constraint amber, the same family `.limit.on` wears) and `.t-sched` (the waiting slate `--q-waiting`, the family a closed schedule paints the queue's Waiting state) — hairline-ring tint + label color ONLY: same ring geometry, same surface, same artwork, same 90×90 box. The slate runs at a 60% mix (the VLM round-1 fix; 45% was indistinguishable from the neutral ring); the amber pair at 45/60% untouched |
| The resting markup | `app/ui/index.html` | The two squares' static tooltips/aria-labels are the neutral forms the first settings payload confirms or replaces (was: static action-only texts) |
| QA knobs | `app/ui/src/mock.ts` | `?limit=<kib>` and `?sched=daily|startat|both` seed the BOOT settings payload the way a real restart restores the persisted Rust store (the UI half of the persistence proof). Also the VLM-gate-driven preview fix: the mock's speed model now caps the aggregate honestly (round 1's crops read 5.03–5.26 MB/s against the card's own "≤ 5.00 MB/s" chip; the per-connection allowance now fits the item's fair share of the cap across the tick's live segments) |
| Contract | `tools/test_limiter_scheduler.cjs` (new), `app/package.json` | The Session 05 contract joins `npm run check`: the limit matrix (0/256/1024/5120/10240/custom — the exact `bytes()` strings, explicit unlimited), the schedule matrix (none/past/other-day start-at, daily both/one-sided, both, always-open), the gating-agreement pins with `queueView`, the wiring (both surfaces from the shared selectors, no second formatting site, no new command/timer/storage in the render path, the Session 03 entry surfaces unchanged), the no-parallel-state pins (existing Settings fields only, the one-sided save gate's exact error, the existing Custom surface), the stylesheet contract (tint + label only, no dimension/fill; neutral resting markup), the knobs |
| QA tooling | `scripts/qa-session-05.mjs` (new), `scripts/s05-onstate-proof.mjs` (new), `scripts/qa-session-04.mjs` (flake fix) | The 51-check runtime suite (below) + the objective on-state proof (90×90 in both states × both themes, ring/label only, resting squares share the neutral ring) + the Session 04 scheduled-fixture determinism fix (page-boot stamp) |
| VLM gate | `scripts/vlm-session-05.mjs` + `-r2`/`-r3`/`-r4` | 13 real model runs across 4 rounds + 5 zoom-disproof studies; raw JSON in `qa/vlm/` |
| Evidence | `docs/toolbar-refinement/qa/session-05/` | 16 captures (armed/neutral × light/dark at 1600 + 1100, start-at fixture, the shared popover open × both themes, both settings dialog alignments, header crops, the 10 s-settle Network card crops) + `test-results.json` (51/51) + `onstate-proof.json` |
| Reports | `VLM-REVIEW-SESSION-05.md`, this report, `CHANGELOG.md` (feature + root Unreleased), `PROGRESS.md` | The gate record, handoff and checkpoint records |

**Behavioral guarantees:** one source of truth per function — the Network card chip, the
toolbar squares' tooltips/aria and their on-states all read the two pure selectors in
`util.ts`, and the toolbar buttons still open the SAME surfaces Session 03 wired (the
`limitEntries()` menu — same entries, same checkmark logic; `openSettings("queue")` /
`openSettings("speed")` via Custom…) — no new settings view, no new backend command, no
JS timer, no local storage, no schema field. The scheduling behavior is untouched:
`queueView`'s gating, the daily-window semantics, the one-sided-window save error and the
start-at rules are pinned verbatim by the contract and driven through the real Settings
UI in the runtime QA; the armed square's moment and the gated Start tooltip's moment
agree by derivation (asserted). Persistence: `set_settings`/`get_state` were already the
persisted path; the QA proves the UI renders the seeded boot payload (the restart shape)
on both surfaces at first paint, and an unseeded boot renders neutral (no local mirror).
The Rust store's half of persistence is the backend's existing, recorded behavior (the
Session 01 audit; cargo absent in this sandbox — no Rust was touched this session).

## Tests / build — exact commands and outcomes

| Command | Outcome |
|---|---|
| `npm run check` (in `app/`) | **PASS** — `tsc --noEmit` + 4 legacy suites (170/170) + browser-offer + icon-family + toolbar + queue-activity + the new limiter/scheduler contract |
| `npm run build` (in `app/`) | **PASS** — 694–753 ms across the session's runs; `app/dist` written |
| `node scripts/qa-session-04.mjs` | **PASS 108/108** after the minute-boundary flake fix (the gate re-verification run before work caught it; deterministic via the page-boot stamp; evidence images re-captured by the green re-run) |
| `node scripts/qa-session-05.mjs` | **PASS — 51/51** runtime checks: the neutral boot (both squares, chip, tooltips = aria); the toolbar preset flow (the shared menu's geometry: anchored at the square's left edge, just below, settled; the exact preset list; the checkmark on the active value; the toast; both surfaces agreeing; Esc closes and returns focus); the custom flow through the existing Settings→Speed tab (a 64-multiple custom cap — the input's own established step; both surfaces synchronized); the unlimited flow from the Network chip (the reverse-direction sync, the upward anchor, a custom cap checking no preset entry); the seeded-payload boot (the restart UI half) + the no-local-mirror reload; the armed matrix (none/daily/startat/both with the boot-stamp-derived moments, the schedule still gating Start, the two surfaces' moment agreement); the schedule UI flows through the existing Queue controls (seeded values reused, a window change reaching the tooltip, the exact one-sided error with focus on the empty field, clearing disarms, a start-at arms); the keyboard path (Enter opens, arrows walk, Enter applies to both surfaces); the capped aggregate ("5.00 MB/s vs cap 5.00 MB/s"); the entry points never disable |
| `node scripts/s05-onstate-proof.mjs` | **PASS** — geometry locked 90.0×90.0 in both states × both themes; the on-state changes ring tint + label color only; the resting squares share the one neutral ring; the two themes render their own ring values |
| `node scripts/vlm-session-05.mjs` (+ `-r2`, `-r3`, `-r4`) | 13 real model runs across 4 rounds; raw JSON in `qa/vlm/` |
| `cargo test --workspace` | **Not run** — zero Rust files changed this session (`git diff` touches `app/ui`, `tools`, `scripts`, `docs` only) and cargo is not installed in this sandbox; the recorded Session 01 baseline (190 passed / 0 failed / 12 ignored, exit 0) remains the authoritative reference |

## Screenshots and VLM outcome

- 16 evidence images in `qa/session-05/` (all PIL-verified non-blank; theme polarity
  light ≈ 237–240 / dark ≈ 46–52; the dialog captures dim to ≈ 188 under the modal
  backdrop by design).
- **VLM: available and executed** — 13 gate runs across 4 rounds. The gate drove two
  real fixes: the **slate ring strength** (45% → 60% mix — round 1 found the armed
  Scheduler ring indistinguishable from the neutral ring at wide and narrow; round 2/4
  confirmed the resolution: "no width change, no background fill… round 1's
  indistinguishability is resolved") and the **preview's honest aggregate cap** (round
  1's netcard Critical: 5.03–5.26 MB/s against the card's own "≤ 5.00 MB/s" chip → now
  pinned at the cap). Final rounds: light-armed **PASS 9.3**, narrow **PASS 9.6**,
  netcard **PASS 9.8 "No Critical or Major deviations"**, dark-armed **PASS 9.4 "No
  Critical or Major deviations"**, dialogs **PASS** (the app's own panels reused),
  neutral-resting **PASS** (the concept's plain neutral squares preserved). Every
  remaining flagged claim is recorded with an objective disproof (the zoom-verified
  no-fill reading; the DOM-measured flush popover anchor; the concept's own popover
  artwork misattributed; the locked `--q-waiting` token citation; the out-of-scope
  unchanged card with the baseline citation) or carried as a documented residual
  (dark ring-contrast margin → Session 08). Full report: `VLM-REVIEW-SESSION-05.md`.

## Known issues, risks, scope deviations

1. **The custom-limit input's 64 KiB step** — the Settings custom field
   (`step="64"`) accepts only 64-multiples; a non-multiple (e.g. 300) fails the
   browser's own step validation silently on Save. Existing app behavior, out of the
   toolbar project's scope (the settings dialog is not to be redesigned); documented
   here as an observation, not changed. The QA uses a compliant 320.
2. **The persistence proof's split** — the UI half is proven here (the seeded boot
   payload renders on both surfaces at first paint; no local mirror; the unseeded
   reload returns to neutral); the Rust store's half (settings file → `get_state` at
   boot) is the backend's existing behavior and remains verified by the Rust suite's
   recorded baseline (cargo absent in this sandbox — no Rust was touched).
3. **The scheduler's armed marker is settings-derived, not window-state-derived** —
   the square arms while a schedule is *configured* (pending start-at or a both-times
   window), even when the window is momentarily open (transfers running inside it).
   That is the honest reading of "the schedule is set" and matches the Start
   tooltip's own gating; the momentary gating state still lives on the Start
   button's tooltip and the four-state chip. A time-of-day-dependent ring was
   rejected as state flicker.
4. **Dark ring-contrast margin** (VLM residual) — the armed rings' legibility on dark
   is acceptable but thin at a glance; carried to Session 08's accessibility pass
   (with the Sessions 03/04 disabled-surface residuals).
5. **Preview-banner watermark** rides all captures (the established mock marker).
6. **Shell capture limit** — the Tauri shell cannot run in this sandbox; the
   built-UI + mock capture path with `?winctrls=1` remains the established pattern;
   the real-shell smoke pass stays Session 09's.
7. **No scope expansion**: sidebar, Network card, rows, dialogs' internals, engine and
   all Rust code untouched (the card's `renderNav` change is a same-output
   derivation move, byte-identical rendering — pinned by the contract); no new
   toolbar actions; the two new knobs follow the existing `?queue=` pattern; the
   mock's throttle fix is preview-backend tooling, not product code.

## Commit / push / tag status

- **Checkpoint commits:** the Session 05 pair on `main` — the feature checkpoint
  (`feat(ui): Session 05 — …`) plus the PROGRESS record commit on top (repo
  convention, matching Sessions 01–04).
- **Push:** both commits pushed to `origin/main` (no force-push; direct push per
  owner convention). Push status verified after the push.
- **Milestone tag:** none this session — the checkpoint policy's milestone tags fall
  after Sessions 03/06/09; `toolbar-refinement-s03` exists, the next due is
  `toolbar-refinement-s06` after Session 06 (collision-check before creation).
- **No release, no version bump** (pack rule).

## Next session

**Session 06 — After Downloads power-action popover and safety** (see
`docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/04-Implementation-Sessions/SESSION-06-PROMPT.md`,
printed at the end of this handoff): the stateful three-option popover (Do nothing / Shut
down / Standby) on the existing safety infrastructure — Off neutral, Shutdown red, Standby
orange, surface stays neutral, checkmark + tooltip reflect the selection, one-shot reset,
platform support states, and the full safety course reuse (completion-of-batch detection,
countdown, progress-save, failure review, cancellation/postpone). The DOM it needs is
Session 03's (`#btn-q-after` opening the existing when-done control meanwhile) plus the
audit's power-service map. **The milestone tag `toolbar-refinement-s06` is due after
Session 06** (collision-check first).

**Remaining estimate:** Sessions 06–09 of the plan — roughly 35–40% of the pack's
implementation work remains (06 the power popover + safety, 07 open-folder/clear-list
finalization, 08 visual refinement + accessibility incl. the carried contrast residuals,
09 regression + handoff); best estimate, not a promise.
