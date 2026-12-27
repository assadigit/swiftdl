# Session 03 — Eight-button toolbar foundation

You are continuing the SwiftDL+ Toolbar Refinement project. Do not restart or discard prior work.

## Before work

1. Read the latest repository `PROGRESS.md`, `CHANGELOG.md`, previous session report and this pack's `README-FIRST.md`.
2. Inspect `git status`, current branch, latest commit and remote. Preserve all user changes.
3. Re-read the relevant parts of `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md` and `06-Agent-Instructions/MASTER-AGENT-RULES.md`.
4. Confirm the previous session's exit gate and tests are satisfied. If not, fix or document before proceeding.

## Session scope

03 — Eight-button toolbar foundation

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

## Mandatory session-end contract

- Run all targeted tests plus the relevant build/lint/typecheck. Record exact commands and outcomes.
- Capture real-app screenshots in Light and Dark at wide and narrow sizes for any UI/asset change.
- Run the VLM comparison using `06-Agent-Instructions/VLM-PROMPT-TEMPLATE.md`, comparing against `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` and the relevant theme/asset boards. Ask explicitly whether the work is faithfully following the approved concept. Fix Critical/Major deviations. If no VLM is available, mark BLOCKED and never claim a pass.
- Save `VLM-REVIEW-SESSION-03.md`, screenshots, test evidence and a session report in the repo.
- Update changelog and progress. Commit and push the checkpoint. Never force-push.
- At milestone Sessions 03, 06 and 09, create and push the annotated milestone tag specified in the checkpoint policy (after collision check).
- End by printing the complete prompt for Session 04 from this directory. For Session 09, produce the final acceptance report and handoff instead.

Do not expand scope. The approved visual reference and locked decisions are binding; existing source behavior and safety are authoritative.
