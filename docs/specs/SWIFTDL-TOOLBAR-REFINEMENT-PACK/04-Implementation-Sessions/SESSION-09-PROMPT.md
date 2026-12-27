# Session 09 — Regression, release readiness and handoff

You are continuing the SwiftDL+ Toolbar Refinement project. Do not restart or discard prior work.

## Before work

1. Read the latest repository `PROGRESS.md`, `CHANGELOG.md`, previous session report and this pack's `README-FIRST.md`.
2. Inspect `git status`, current branch, latest commit and remote. Preserve all user changes.
3. Re-read the relevant parts of `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md` and `06-Agent-Instructions/MASTER-AGENT-RULES.md`.
4. Confirm the previous session's exit gate and tests are satisfied. If not, fix or document before proceeding.

## Session scope

09 — Regression, release readiness and handoff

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

## Mandatory session-end contract

- Run all targeted tests plus the relevant build/lint/typecheck. Record exact commands and outcomes.
- Capture real-app screenshots in Light and Dark at wide and narrow sizes for any UI/asset change.
- Run the VLM comparison using `06-Agent-Instructions/VLM-PROMPT-TEMPLATE.md`, comparing against `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` and the relevant theme/asset boards. Ask explicitly whether the work is faithfully following the approved concept. Fix Critical/Major deviations. If no VLM is available, mark BLOCKED and never claim a pass.
- Save `VLM-REVIEW-SESSION-09.md`, screenshots, test evidence and a session report in the repo.
- Update changelog and progress. Commit and push the checkpoint. Never force-push.
- At milestone Sessions 03, 06 and 09, create and push the annotated milestone tag specified in the checkpoint policy (after collision check).
- End by printing the complete prompt for Session 10 from this directory. For Session 09, produce the final acceptance report and handoff instead.

Do not expand scope. The approved visual reference and locked decisions are binding; existing source behavior and safety are authoritative.
