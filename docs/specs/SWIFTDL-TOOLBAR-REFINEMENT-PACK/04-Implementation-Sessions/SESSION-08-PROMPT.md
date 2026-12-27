# Session 08 — Full visual refinement, themes and accessibility

You are continuing the SwiftDL+ Toolbar Refinement project. Do not restart or discard prior work.

## Before work

1. Read the latest repository `PROGRESS.md`, `CHANGELOG.md`, previous session report and this pack's `README-FIRST.md`.
2. Inspect `git status`, current branch, latest commit and remote. Preserve all user changes.
3. Re-read the relevant parts of `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md` and `06-Agent-Instructions/MASTER-AGENT-RULES.md`.
4. Confirm the previous session's exit gate and tests are satisfied. If not, fix or document before proceeding.

## Session scope

08 — Full visual refinement, themes and accessibility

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

## Mandatory session-end contract

- Run all targeted tests plus the relevant build/lint/typecheck. Record exact commands and outcomes.
- Capture real-app screenshots in Light and Dark at wide and narrow sizes for any UI/asset change.
- Run the VLM comparison using `06-Agent-Instructions/VLM-PROMPT-TEMPLATE.md`, comparing against `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` and the relevant theme/asset boards. Ask explicitly whether the work is faithfully following the approved concept. Fix Critical/Major deviations. If no VLM is available, mark BLOCKED and never claim a pass.
- Save `VLM-REVIEW-SESSION-08.md`, screenshots, test evidence and a session report in the repo.
- Update changelog and progress. Commit and push the checkpoint. Never force-push.
- At milestone Sessions 03, 06 and 09, create and push the annotated milestone tag specified in the checkpoint policy (after collision check).
- End by printing the complete prompt for Session 09 from this directory. For Session 09, produce the final acceptance report and handoff instead.

Do not expand scope. The approved visual reference and locked decisions are binding; existing source behavior and safety are authoritative.
