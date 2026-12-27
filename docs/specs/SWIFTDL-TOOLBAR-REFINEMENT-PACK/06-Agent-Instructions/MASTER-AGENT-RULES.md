# Master Coding-Agent Rules

## Required first actions

1. Locate this ZIP in the repository root and extract it into a clearly named spec directory such as `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/`. Do not dump every file into the repo root.
2. Preserve the ZIP itself until the implementation is accepted; do not delete/rename it.
3. Read `README-FIRST.md`, `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md`, `04-Implementation-Sessions/SESSION-PLAN.md`, this rules file, and the current repository's own agent instructions.
4. Audit branch, git status, latest commit, tags and current architecture before editing. Never overwrite user changes or start from an old snapshot.

## Scope discipline

- Implement only the agreed toolbar refinement and directly necessary integrations.
- Do not redesign sidebar, download rows, dialogs or settings pages.
- Do not add more toolbar actions than the eight listed. No Delete Completed, Stop All, Grabber, Tell a Friend.
- Do not introduce generic icon-library substitutions, emojis, text glyph icons or base64 raster fallbacks in production. Use the supplied original toolbar SVG/PNG assets for toolbar controls. For file-type icons, use the supplied premium dimensional transparent PNG assets directly; they are the canonical artwork in both themes. Never substitute flat SVGs, icon fonts, generic symbols or emoji for file-type icons.
- Use the dedicated glossy Music/MP3 file icon for audio downloads and the correct category-specific artwork for known categories. The supplied 12-category family must be visibly distinct (video, music, document, image, archive, program, spreadsheet, presentation, text, data, font, other). Do not let all rows fall back to a generic document icon. Keep row geometry unchanged.
- Keep existing queue, download-engine and power-action semantics; reuse existing services and native commands.
- No duplicated state store for speed limiter, scheduler or after-download action.
- Do not invent unsupported macOS/Linux behavior if current app release is Windows-only; keep abstractions safe and report platform coverage.

## Work style

- Work autonomously; do not ask the owner to repeat decisions already in this pack.
- If source conflicts with the spec, investigate and document the smallest safe reconciliation. Ask only if a material product decision cannot be resolved from source and the pack.
- Start every session from current `main`/working feature branch state and the previous session's progress/changelog; do not restart or discard completed work.
- No unrelated refactors, dependency upgrades or formatting sweeps.
- Prefer small, reviewable commits and existing patterns.
- Keep user data and secrets out of logs/screenshots/commits.

## Checkpoints, commits and pushes

At each session end:
1. Run targeted tests and all practical required checks.
2. Capture/inspect screenshots and finish VLM gate where UI changed.
3. Update project `CHANGELOG.md` (or feature changelog if repo convention differs), `PROGRESS.md`, and session report.
4. Commit a coherent checkpoint with a descriptive message.
5. Push the working branch to origin. Never force-push, rewrite shared history or push directly to protected main if project convention prohibits it.
6. At major milestones, create annotated checkpoint tags such as `toolbar-refinement-s03` and push tags. Do not make a public semantic release until final verification and repository version/release policy are checked.
7. If push/auth/network is unavailable, keep the local commit, save exact command/error and clearly flag the remote checkpoint as not pushed. Never claim it was pushed.

Recommended milestone tags: after Session 03 (toolbar foundation), Session 06 (power safety complete), Session 09 (final acceptance). Use unique tag names and check for collisions before creation.

## Mandatory VLM checks

Use `05-QA-and-Testing/VLM-CHECKLIST.md` and `06-Agent-Instructions/VLM-PROMPT-TEMPLATE.md`. Every session that changes the UI or assets must run a VLM screenshot/asset comparison against the canonical approved populated concept and relevant theme references. The VLM must explicitly judge whether the work is following the approved concept, not whether it is merely attractive. Do not claim VLM approval without real model/tool execution and recorded findings. If unavailable, mark the gate BLOCKED, save manual-review evidence and resume at the next capable session. A build that compiles but has not been visually reviewed is not complete.

## Session-end handoff contract

Each session must end with:
- What changed and files touched.
- Tests/build/lint/typecheck commands and exact outcomes.
- Screenshot paths and VLM score/findings or explicit blocked status.
- Commit SHA, push status, branch and tag/release status.
- Changelog and progress document paths.
- Known issues, risks and scope deviations.
- A fully written prompt for the next session, naming the exact next session file and instructing the next agent to read the latest changelog/progress and continue from current branch without restarting.
- Remaining-session estimate and rough remaining-work percentage (best estimate, not promise).

## Final release gate

Do not create a public release or bump app version simply because the pack asks for regular checkpoints. First inspect existing release conventions and CI. The final session may create a GitHub release only if build/tests/QA pass, version policy is clear, and no owner approval is required by repo rules. Otherwise publish a release-candidate tag and document the remaining steps.
