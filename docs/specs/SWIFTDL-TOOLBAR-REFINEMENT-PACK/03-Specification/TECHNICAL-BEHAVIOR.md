# Technical Behavior and Safety Contracts

## Repository baseline and facts to verify

The public repository README describes an existing authoritative queue controller, a global pause that does not alter user-made individual pauses, Download Later entries counting as waiting work, and existing completion power-action safety. It also documents that power actions wait for a genuinely finished batch; paused downloads block completion; failures go through a review gate; scheduled shutdown pauses work through the engine and waits for progress to be saved before a cancellable warning/countdown. Session 01 must verify the current source code and tests before reusing these details. Do not rely on README prose alone.

The README currently describes UI/queue additions with versions later than the visible top Changelog heading (README references up to v0.13.2 while the changelog page's latest visible section was 0.11.0). Treat this as a repository version/documentation drift to resolve in Session 01 by checking actual manifests, tags, commits and source state; do not hardcode a version bump into this pack.

## Queue actions

Use existing command/event architecture. Do not manipulate individual records from the UI to simulate a global command. Confirm idempotency, disabled states, races and error feedback. Manual pause overrides must remain protected when Start/Resume queue is used. Scheduler restrictions and explicit single-item starts must follow the currently approved product rules and tests.

## After Downloads state machine

States: `none` (Do nothing / Off), `shutdown`, `standby`.

- Clicking opens the existing menu/popover anchored to the toolbar button.
- Selecting a state is an immediate setting change; use one canonical persisted value if persistence is part of the current feature.
- Off visual state: neutral icon, no state dot.
- Shutdown: red icon. Standby: orange icon. Keep button surface neutral.
- Tooltips, accessible name and menu checkmark describe the current state.
- Do not execute on individual download completion; trigger only from the authoritative completion-of-batch condition.
- Preserve existing safety gates: genuinely finished batch, no unfinished/paused active work, saved progress confirmation if any active work is stopped by an existing scheduled power path, explicit failure review, system notification/countdown, Cancel and Postpone if already supported. If any safety precondition fails, do nothing and show the existing recovery path.
- Power action countdown: use the existing countdown service/UI if available. Do not create a second timer service. Countdown must be cancellable. Never use browser page close or a JS timeout as the only power safety mechanism.
- On cancellation, restore only the queue work that the power-action mechanism itself paused; keep user-paused items paused.
- If a power action fails or is cancelled, keep application state truthful and report failure. Never say success before the native/system call confirms it.
- After successfully executing the selected one-shot action, reset the post-download preference to `none` (Off), and persist the reset where appropriate. This avoids repeating a stale action after a subsequent unrelated batch. If existing code intentionally models this preference differently, document and test the reconciliation rather than silently changing it.
- Shutdown and Standby actions need platform-specific confirmation that the current supported OS integration works. On platforms with unsupported or unsafe behavior, disable the selection with a clear explanation; do not fake support.

## Speed limiter

- The toolbar button is only a shortcut/entry point; existing Network/Speed setting remains authoritative.
- Clicking opens/reuses the existing speed limit control.
- Selecting a preset or custom value updates one state store and updates both surfaces immediately.
- Unlimited state must be explicit, not represented by a stale previous limit.
- Avoid a second independent persisted speed limit. Test synchronization and app restart persistence.

## Open Folder

- Open the default download directory using the existing native bridge/command or platform abstraction.
- Do not use a raw untrusted path in a shell string. Pass a validated path through the native API and prefer a safe open-in-file-manager API.
- Missing directory: create only if current product convention says so; otherwise show a useful message or open the nearest existing parent. Confirm behavior in Session 01.
- Test Windows as the primary target; keep cross-platform code guarded if the current repository targets only Windows builds.

## Activity indicator precedence

Implement a small pure selector over authoritative state. Proposed precedence, to validate against the actual queue model:

1. Downloading if at least one transfer is actually transferring bytes / is in active transfer state.
2. Paused if the user's global pause is active or all eligible active work is intentionally paused and no transfer is active.
3. Waiting if there is eligible queued work but no active transfer and no paused aggregate state takes precedence.
4. Idle if there is no active or eligible waiting work.

Do not label `Scheduled` as Downloading. The four approved visual categories are only visual buckets; exact accessible status text may retain richer detail such as `Scheduled · starts at 22:00` or `Running · 2 active · 5 waiting` next to/within the existing queue summary, without adding a fifth dot style. Validate precedence with mixed state tests and existing queue semantics.

## Responsive scrolling

The toolbar action viewport uses native horizontal scrolling with keyboard accessibility and visible focus. Use a sensible scroll affordance / fade only when needed. Preserve the same button width and label visibility; no wrapping and no hiding. Ensure the scrollbar does not consume excessive vertical height or look browser-default if the app already has a scrollbar style. Keep Clear List visible where possible; if constrained, include it at the end of the same scrollable strip after a divider so it remains reachable and in logical DOM order.
