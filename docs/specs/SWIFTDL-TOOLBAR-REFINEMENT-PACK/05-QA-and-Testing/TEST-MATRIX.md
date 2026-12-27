# QA and Acceptance Matrix

## A. Toolbar structure and visual

- [ ] Exactly eight square actions and exact approved order.
- [ ] All eight buttons have equal outer dimensions at baseline scale.
- [ ] Hybrid custom toolbar SVG icon above text label; no emoji, generic Lucide/icon font substitution.
- [ ] File rows use the supplied dimensional 3D PNG file-type icons (not flat glyphs); MP3 uses the purple music-note tile.
- [ ] Light/Dark file-type PNGs load from their correct folders with alpha intact at 64/128/256 px; no broken paths or fallback placeholders.
- [ ] Runtime screenshot visually matches the supplied file-type atlas and individual assets; VLM explicitly checks for the same glossy folded-page artwork.
- [ ] Labels visible; long labels wrap consistently to two lines.
- [ ] New Download is sole emerald-filled toolbar action.
- [ ] Neutral buttons use persistent low-contrast surface and restrained shadow.
- [ ] Clear List is separate, secondary, and remains semantically unchanged.
- [ ] Focus, hover, pressed and disabled states are visibly distinct but restrained.
- [ ] Icons are optically balanced at 24/28/32/34 px and both themes.
- [ ] Search/title/window controls preserve their existing positions and behavior.

## B. Responsive and accessibility

- [ ] At 1600px, toolbar matches wide concept.
- [ ] At 1366px and 1100px, toolbar scrolls horizontally; no button wraps, shrinks into illegibility, disappears, or overlaps.
- [ ] All off-screen buttons remain keyboard reachable; horizontal scroll follows focus when needed.
- [ ] Clear List remains reachable after Open Folder in logical order.
- [ ] Tooltips and accessible names describe actions and selected state.
- [ ] Tab order follows visual order; Enter/Space activate; Escape closes popovers.
- [ ] Focus rings visible in both themes.
- [ ] `prefers-reduced-motion` removes pulse movement but retains state color.
- [ ] Small text contrast ≥ 4.5:1; large text and icon control boundaries meet WCAG AA as applicable.

## C. Queue semantics

- [ ] Start Queue starts eligible waiting work only.
- [ ] Pause Queue invokes global pause and does not overwrite per-download manual pause.
- [ ] Resume Queue releases global pause but does not resume manually paused downloads.
- [ ] Download Later items remain included/excluded exactly as current approved semantics specify.
- [ ] Scheduler holds/start-times/daily windows retain existing behavior.
- [ ] Buttons disabled only when action cannot be performed; disabled state remains readable.
- [ ] Mixed-state UI doesn't claim Downloading when no transfer is active.

## D. Activity indicator matrix

- [ ] Empty/no work -> Idle (muted grey, static).
- [ ] At least one real transfer -> Downloading (green dot + subtle ~2s pulse).
- [ ] Global/aggregate paused with no active transfer -> Paused (static orange).
- [ ] Eligible work is waiting with no active transfer -> Waiting (static muted state).
- [ ] Active + waiting -> Downloading with truthful counts.
- [ ] Scheduled but not active -> Waiting visual bucket, richer schedule label may remain.
- [ ] Failure-only/no eligible active or waiting work -> Idle visual bucket plus existing failure summary; verify product-specific precedence.
- [ ] Reduced motion -> same green indicator without animation.

## E. Speed Limiter and Scheduler

- [ ] Toolbar speed action opens the existing control.
- [ ] Toolbar and Network card always show the same limit.
- [ ] Unlimited, presets and custom value work; no stale value.
- [ ] Setting persists/reloads according to current product model.
- [ ] Scheduler opens existing settings; no duplicated scheduler state.

## F. After Downloads safety (critical)

- [ ] Off is neutral icon; no colored dot or marker.
- [ ] Shutdown is red; Standby orange; button surface stays neutral.
- [ ] Popover has exactly three options and correct checkmark.
- [ ] Keyboard and screen reader can select each action.
- [ ] Does not fire when any download remains unfinished/paused under the approved completion definition.
- [ ] Failures stop at explicit review gate; no silent shutdown on failure.
- [ ] Existing progress save confirmation completes before action; errors block shutdown/standby.
- [ ] Cancellable countdown is shown and announced; notification and Cancel/Postpone behavior is preserved where existing.
- [ ] Cancellation resumes only work paused by the power-action flow; user-paused work remains paused.
- [ ] Native action errors are surfaced; no false success.
- [ ] Selected one-shot action resets to Off after successful execution and is persisted consistently.
- [ ] No second execution from same completion event; no firing after app restart/replay.
- [ ] Tests mock OS shutdown/sleep calls; never actually shut down a dev/test machine.

## G. Open Folder and Clear List

- [ ] Open Folder opens configured default download directory via safe native integration.
- [ ] Missing path is handled gracefully; no unsafe shell concatenation.
- [ ] Clear List behavior matches pre-change behavior exactly (records/categories/confirmation semantics captured in Session 01).
- [ ] Clear List does not unexpectedly delete files on disk.

## H. Build and regression

- [ ] Typecheck/lint/tests/build pass using repository scripts.
- [ ] Focused unit and integration tests pass.
- [ ] Existing download rows, empty states, Network graph, sidebar, per-download window, browser integration, notifications and queue tests show no regression.
- [ ] Light and dark screenshots are captured for final QA.
- [ ] VLM review is attached; no claimed pass without actual tool/model execution.
