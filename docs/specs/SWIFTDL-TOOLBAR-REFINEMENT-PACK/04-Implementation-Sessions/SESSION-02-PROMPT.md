# Session 02 — Custom icon integration and token mapping

You are continuing the SwiftDL+ Toolbar Refinement project. Do not restart or discard prior work.

## Before work

1. Read the latest repository `PROGRESS.md`, `CHANGELOG.md`, previous session report and this pack's `README-FIRST.md`.
2. Inspect `git status`, current branch, latest commit and remote. Preserve all user changes.
3. Re-read the relevant parts of `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md` and `06-Agent-Instructions/MASTER-AGENT-RULES.md`.
4. Confirm the previous session's exit gate and tests are satisfied. If not, fix or document before proceeding.

## Session scope

02 — Custom icon integration and token mapping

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

## Mandatory session-end contract

- Run all targeted tests plus the relevant build/lint/typecheck. Record exact commands and outcomes.
- Capture real-app screenshots in Light and Dark at wide and narrow sizes for any UI/asset change.
- Run the VLM comparison using `06-Agent-Instructions/VLM-PROMPT-TEMPLATE.md`, comparing against `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` and the relevant theme/asset boards. Ask explicitly whether the work is faithfully following the approved concept. Fix Critical/Major deviations. If no VLM is available, mark BLOCKED and never claim a pass.
- Save `VLM-REVIEW-SESSION-02.md`, screenshots, test evidence and a session report in the repo.
- Update changelog and progress. Commit and push the checkpoint. Never force-push.
- At milestone Sessions 03, 06 and 09, create and push the annotated milestone tag specified in the checkpoint policy (after collision check).
- End by printing the complete prompt for Session 03 from this directory. For Session 09, produce the final acceptance report and handoff instead.

Do not expand scope. The approved visual reference and locked decisions are binding; existing source behavior and safety are authoritative.
