# Multi-session Implementation Plan (9 Sessions)

Each session is independently checkpointed. Do not combine sessions just to save time. Every session ends with tests, a VLM/manual screenshot audit as applicable, a changelog entry, a commit, a push attempt, an updated progress log, and a ready-to-copy next-session prompt.

## Session 01 — Repository audit, architecture map and baseline

**Goal:** Establish the real implementation surface before touching code.

Tasks:
- Extract pack at repository root; read all required docs.
- Inspect git status, branches, tags, last commits, repository instructions/AGENTS.md/CLAUDE.md, project manifests, UI architecture, icon pipeline, current toolbar, queue controller, speed limit state, schedule controls, power-action service, download directory native command, theme tokens, accessibility and screenshot/test harness.
- Resolve README/CHANGELOG/version drift; record actual app version and source-of-truth.
- Capture untouched baseline screenshots at 1600×1000 and a narrow 1100×850 viewport, light and dark. Capture empty/idle and active/queue examples where practical.
- Verify how to launch UI, build app and run tests.
- Produce `docs/toolbar-refinement/SESSION-01-AUDIT.md` with files, existing features, reuse plan, gaps, test commands, risks and implementation task map. No feature implementation except instrumentation needed for baseline.

**Checkpoint:** audit committed/pushed; baseline screenshots saved; no unrelated edits.

**VLM:** inspect baseline to confirm references are compatible with actual existing app shell; record discrepancies. The design concept does not supersede repo realities.

**Exit gate:** owner decisions are locked; all implementation dependencies mapped; any missing critical capability is described with safe implementation path.

## Session 02 — Custom icon integration and token mapping

**Goal:** Install the provided original icon asset family and map to the app theme tokens.

Tasks:
- Inspect current asset bundling: toolbar SVG/PNG and file-type dimensional PNG resources. Package all required files without dropping alpha channels.
- Integrate eight toolbar icons + After Downloads three state variants + secondary Clear List icon.
- Use the supplied toolbar SVG theme variants and the supplied Light/Dark file-type PNGs exactly as authored. Preserve the file-type artwork, shadows, proportions and transparent edges.
- Add asset manifest/license/provenance notes and verify packaging.
- Add icon previews/story/demo if project has a pattern.

**Tests:** icon asset existence, render at 24/28/32/34 px, no broken SVG/PNG resource path; verify file-type PNGs are the supplied glossy artwork at runtime in both themes, with no flat substitute or lost alpha.

**VLM:** compare icon shape/weight to both atlas PNGs and screenshot targets. Fix icons with inconsistent optical weight.

**Exit gate:** all assets resolve in dev and production build; no generic icon substitutions.

## Session 03 — Eight-button toolbar foundation

**Goal:** Implement the toolbar geometry and layout without changing queue command semantics.

Tasks:
- Implement the eight square icon-above-label actions in approved order.
- Keep all eight dimensions identical at baseline, same radius, consistent gaps and grouped spacing.
- New Download stays emerald; other buttons remain neutral.
- Keep Clear List separate and quieter.
- Header: title, compact four-state activity status, search and window controls.
- Toolbar scrolls horizontally at constrained widths; preserve labels and action order.
- Tooltips, keyboard focus, disabled/hover/pressed states and accessible labels.

**Tests:** DOM/order, size parity, keyboard tab/activation, horizontal scroll and no clipping at 1600/1366/1100 widths.

**VLM:** screenshot comparison at wide and narrow widths, light and dark. Review square-ness, icon-label alignment, surface and shadows.

**Exit gate:** toolbar only, wired to existing actions where available; no duplicate features; all eight actions visible/reachable.

## Session 04 — Queue controls and activity indicator

**Goal:** Wire queue actions and four-state activity status to authoritative state.

Tasks:
- Connect Start/Pause/Resume to existing queue commands.
- Preserve manual-pause immunity, eligible-waiting semantics, Download Later inclusion and scheduling rules verified in Session 01.
- Implement pure state selector: Idle / Downloading / Paused / Waiting. Keep richer status text in existing summary if appropriate.
- Green pulse: ~2 s, calm outer ring; reduced motion uses static green dot.
- Prevent false Downloading when queue is merely running but not transferring.

**Tests:** state matrix (idle, one active, active+waiting, globally paused, individually paused, waiting-only, scheduled, failed-only, mixed states), queue command regression and screen-reader status announcements.

**VLM:** compare four-state visual variants and active/idle screenshots in both themes.

**Exit gate:** no state misrepresentation; queue semantics unchanged.

## Session 05 — Speed Limiter and Scheduler entry points

**Goal:** Expose existing functionality through the toolbar without parallel state.

Tasks:
- Speed Limiter opens/reuses the current Network/Speed controls.
- Network card and toolbar reflect the same value and active/unlimited state.
- Scheduler opens/reuses current queue scheduling controls. Preserve daily windows and start-at rules.
- Show compact selected-state or tooltip detail without widening toolbar button.

**Tests:** preset/custom/unlimited setting updates, synchronization between controls, persistence after restart, schedule state and disabled/error behavior.

**VLM:** verify button labels, popover/dialog alignment, and unchanged Network card appearance in both themes.

**Exit gate:** one source of truth per function; no duplicated settings view or changed scheduling behavior.

## Session 06 — After Downloads power-action popover and safety

**Goal:** Implement the stateful power-action control using existing safety infrastructure.

Tasks:
- Three-option popover: Do nothing, Shut down computer, Standby.
- Off neutral icon, Shutdown red, Standby orange; keep button surface neutral; checkmark reflects selection.
- Tooltip, screen-reader name and optional header armed indicator reflect selected state.
- Reuse existing completion-of-batch detection, countdown, progress-save, failure review, cancellation and postpone behavior. Never implement an unsafe shortcut.
- Reset one-shot selection to Off after successful execution, subject to verified persistence design.
- Platform support/unsupported states correctly represented.

**Tests:** menu selection and keyboard operation, color states, failure review, unfinished/paused blockers, saved progress confirmation, countdown cancellation, postpone, action failure, one-shot reset, no repeat firing after later batch.

**VLM:** capture each of the three menu/toolbar states in both themes; verify Off is neutral (no orange dot), Shutdown red, Standby orange, and no colored full-button background.

**Exit gate:** all safety tests pass; if native OS integration is unavailable, ship no fake behavior and mark blocker.

## Session 07 — Open Folder and Clear List placement

**Goal:** Add the eighth action and finalize secondary Clear List placement.

Tasks:
- Reuse safe native command to open configured default download directory.
- Correct fallback/error behavior for missing directory and platforms.
- Keep Clear List separate, quieter and semantically unchanged.
- Ensure logical focus/scroll order places Clear List after Open Folder.

**Tests:** open existing default directory, unavailable/missing directory, no shell injection, keyboard and accessibility, Clear List regression matrix.

**VLM:** review toolbar end alignment, Clear List separation, horizontal scroll reachability and no awkward dead space.

**Exit gate:** Open Folder works against the configured path; Clear List unchanged.

## Session 08 — Full visual refinement, themes and accessibility

**Goal:** Achieve visual fidelity and theme parity.

Tasks:
- Tune dimensions/spacing after measuring real shell, responsive scrolling, button shadows, borders, hover/focus/pressed/disabled states.
- Compare light/dark independently; reconcile with the repo's real warm mineral/graphite palettes.
- Verify network card and sidebar are not unintentionally redesigned.
- Motion/accessibility pass: reduced motion, keyboard navigation, focus visibility, semantic labels, contrast.
- Remove any concept-only hardcoded sample values and mock states.

**Tests:** screenshot/regression suite, contrast checks, reduced-motion snapshots, small viewport, high DPI if supported.

**VLM:** mandatory full pass for Idle/empty and Downloading/active in both themes at wide and narrow widths. Save review notes and annotate any deliberate deviation.

**Exit gate:** no major mismatch, no layout overflow, both themes approved by VLM/manual gate.

## Session 09 — Regression, release readiness and handoff

**Goal:** Prove the implementation and hand it over cleanly.

Tasks:
- Run all unit/integration/e2e/build/lint/typecheck suites used by repo.
- Run focused state and power-action safety tests.
- Perform manual smoke test in actual Windows app if available; verify system sleep/shutdown only in safe test harness / mocked native action, never on a developer machine without explicit deliberate test setup.
- Compare final screenshot set and run final VLM review.
- Review diff for scope creep, secrets, generated files, unused assets and dead code.
- Update relevant docs, changelog, version only if repo release policy calls for it, release notes and asset manifest.
- Produce `FINAL-ACCEPTANCE.md` with test commands/results, screenshot paths, VLM results, commit/push/tag/release links, residual risks and deployment/build artifact status.

**Exit gate:** all checks pass or each limitation explicitly reported; working tree clean; final code committed/pushed; handoff is reproducible.
