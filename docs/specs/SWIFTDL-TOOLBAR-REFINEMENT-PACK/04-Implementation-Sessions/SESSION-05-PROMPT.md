# Session 05 — Speed Limiter and Scheduler entry points

You are continuing the SwiftDL+ Toolbar Refinement project. Do not restart or discard prior work.

## Before work

1. Read the latest repository `PROGRESS.md`, `CHANGELOG.md`, previous session report and this pack's `README-FIRST.md`.
2. Inspect `git status`, current branch, latest commit and remote. Preserve all user changes.
3. Re-read the relevant parts of `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md` and `06-Agent-Instructions/MASTER-AGENT-RULES.md`.
4. Confirm the previous session's exit gate and tests are satisfied. If not, fix or document before proceeding.

## Session scope

05 — Speed Limiter and Scheduler entry points

**Goal:** Expose existing functionality through the toolbar without parallel state.

Tasks:
- Speed Limiter opens/reuses the current Network/Speed controls.
- Network card and toolbar reflect the same value and active/unlimited state.
- Scheduler opens/reuses current queue scheduling controls. Preserve daily windows and start-at rules.
- Show compact selected-state or tooltip detail without widening toolbar button.

**Tests:** preset/custom/unlimited setting updates, synchronization between controls, persistence after restart, schedule state and disabled/error behavior.

**VLM:** verify button labels, popover/dialog alignment, and unchanged Network card appearance in both themes.

**Exit gate:** one source of truth per function; no duplicated settings view or changed scheduling behavior.

## Mandatory session-end contract

- Run all targeted tests plus the relevant build/lint/typecheck. Record exact commands and outcomes.
- Capture real-app screenshots in Light and Dark at wide and narrow sizes for any UI/asset change.
- Run the VLM comparison using `06-Agent-Instructions/VLM-PROMPT-TEMPLATE.md`, comparing against `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` and the relevant theme/asset boards. Ask explicitly whether the work is faithfully following the approved concept. Fix Critical/Major deviations. If no VLM is available, mark BLOCKED and never claim a pass.
- Save `VLM-REVIEW-SESSION-05.md`, screenshots, test evidence and a session report in the repo.
- Update changelog and progress. Commit and push the checkpoint. Never force-push.
- At milestone Sessions 03, 06 and 09, create and push the annotated milestone tag specified in the checkpoint policy (after collision check).
- End by printing the complete prompt for Session 06 from this directory. For Session 09, produce the final acceptance report and handoff instead.

Do not expand scope. The approved visual reference and locked decisions are binding; existing source behavior and safety are authoritative.
