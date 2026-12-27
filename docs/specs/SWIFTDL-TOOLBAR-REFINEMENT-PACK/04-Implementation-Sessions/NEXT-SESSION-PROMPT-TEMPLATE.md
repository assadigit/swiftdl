# Next-session prompt template

Continue the SwiftDL+ Toolbar Refinement implementation from the current working branch. Do not restart, reset, cherry-pick stale work or discard prior session changes.

First read the extracted pack's `README-FIRST.md`, `03-Specification/DECISIONS.md`, `03-Specification/MASTER-SPEC.md`, `03-Specification/TECHNICAL-BEHAVIOR.md`, `04-Implementation-Sessions/SESSION-PLAN.md`, `06-Agent-Instructions/MASTER-AGENT-RULES.md`, the latest `PROGRESS.md`, and all previous session reports/changelog entries. Inspect `git status`, current branch and latest commit before editing.

Execute **Session [NN] — [NAME] only**. Meet its tasks and exit gate. Reuse existing systems; preserve queue/manual pause/power-action safety semantics. Run targeted and regression tests, capture light/dark screenshots, and perform mandatory VLM comparison using `05-QA-and-Testing/VLM-CHECKLIST.md`. Save the VLM report or explicitly mark its gate blocked.

At session end: update changelog/progress/session report; commit; push the branch; create milestone tag if this is a tagged milestone; report exact test results, commit SHA, push/tag status, screenshots, VLM score, deviations, blockers and next-session estimate. Then provide the complete prompt for Session [NN+1].
