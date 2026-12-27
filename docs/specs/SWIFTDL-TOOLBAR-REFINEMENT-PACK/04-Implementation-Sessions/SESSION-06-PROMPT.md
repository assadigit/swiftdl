# Session 06 — After Downloads power-action popover and safety

You are continuing the SwiftDL+ Toolbar Refinement project. Do not restart or discard prior work.

## Before work

1. Read the latest repository `PROGRESS.md`, `CHANGELOG.md`, previous session report and this pack's `README-FIRST.md`.
2. Inspect `git status`, current branch, latest commit and remote. Preserve all user changes.
3. Re-read the relevant parts of `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md` and `06-Agent-Instructions/MASTER-AGENT-RULES.md`.
4. Confirm the previous session's exit gate and tests are satisfied. If not, fix or document before proceeding.

## Session scope

06 — After Downloads power-action popover and safety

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

## Mandatory session-end contract

- Run all targeted tests plus the relevant build/lint/typecheck. Record exact commands and outcomes.
- Capture real-app screenshots in Light and Dark at wide and narrow sizes for any UI/asset change.
- Run the VLM comparison using `06-Agent-Instructions/VLM-PROMPT-TEMPLATE.md`, comparing against `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` and the relevant theme/asset boards. Ask explicitly whether the work is faithfully following the approved concept. Fix Critical/Major deviations. If no VLM is available, mark BLOCKED and never claim a pass.
- Save `VLM-REVIEW-SESSION-06.md`, screenshots, test evidence and a session report in the repo.
- Update changelog and progress. Commit and push the checkpoint. Never force-push.
- At milestone Sessions 03, 06 and 09, create and push the annotated milestone tag specified in the checkpoint policy (after collision check).
- End by printing the complete prompt for Session 07 from this directory. For Session 09, produce the final acceptance report and handoff instead.

Do not expand scope. The approved visual reference and locked decisions are binding; existing source behavior and safety are authoritative.
