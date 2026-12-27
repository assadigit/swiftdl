# Session 04 — Queue controls and activity indicator

You are continuing the SwiftDL+ Toolbar Refinement project. Do not restart or discard prior work.

## Before work

1. Read the latest repository `PROGRESS.md`, `CHANGELOG.md`, previous session report and this pack's `README-FIRST.md`.
2. Inspect `git status`, current branch, latest commit and remote. Preserve all user changes.
3. Re-read the relevant parts of `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md` and `06-Agent-Instructions/MASTER-AGENT-RULES.md`.
4. Confirm the previous session's exit gate and tests are satisfied. If not, fix or document before proceeding.

## Session scope

04 — Queue controls and activity indicator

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

## Mandatory session-end contract

- Run all targeted tests plus the relevant build/lint/typecheck. Record exact commands and outcomes.
- Capture real-app screenshots in Light and Dark at wide and narrow sizes for any UI/asset change.
- Run the VLM comparison using `06-Agent-Instructions/VLM-PROMPT-TEMPLATE.md`, comparing against `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` and the relevant theme/asset boards. Ask explicitly whether the work is faithfully following the approved concept. Fix Critical/Major deviations. If no VLM is available, mark BLOCKED and never claim a pass.
- Save `VLM-REVIEW-SESSION-04.md`, screenshots, test evidence and a session report in the repo.
- Update changelog and progress. Commit and push the checkpoint. Never force-push.
- At milestone Sessions 03, 06 and 09, create and push the annotated milestone tag specified in the checkpoint policy (after collision check).
- End by printing the complete prompt for Session 05 from this directory. For Session 09, produce the final acceptance report and handoff instead.

Do not expand scope. The approved visual reference and locked decisions are binding; existing source behavior and safety are authoritative.
