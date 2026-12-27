# SwiftDL+ Toolbar Refinement — Initiator Prompt (Session 01)

Repository: https://github.com/assadigit/swiftdl

You are starting a multi-session, autonomous implementation project. The ZIP `SWIFTDL-TOOLBAR-REFINEMENT-IMPLEMENTATION-PACK-v2.1.zip` is in the repository root.

## Mandatory first action: extract the ZIP

Before inspecting or changing source code, extract the ZIP from the repository root into:

`docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/`

Preserve the ZIP in the repository root until the full project is accepted. Do not extract every file into the repository root. Verify the extracted file count and open `README-FIRST.md`.

## Then execute Session 01 only

1. Read `README-FIRST.md`, `03-Specification/DECISIONS.md`, `MASTER-SPEC.md`, `TECHNICAL-BEHAVIOR.md`, `FILE-TYPE-ICON-MAPPING.md`, `04-Implementation-Sessions/SESSION-PLAN.md`, `06-Agent-Instructions/MASTER-AGENT-RULES.md` and `05-QA-and-Testing/VLM-CHECKLIST.md`.
2. Read all existing repository agent instructions and inspect the current Git status, branch, remote, recent commits and tags. Preserve all pre-existing user work.
3. Audit the existing toolbar, queue controller, activity state model, speed limiter, scheduler, post-download action service, native folder-open integration, theme tokens, icon/resource pipeline, file-extension classifier, download row component and test/screenshot tooling.
4. Verify current README/CHANGELOG/manifests/tags and resolve any version/documentation drift. Do not assume or bump the version.
5. Capture baseline real-app screenshots at 1600×1000 and 1100×850 (or nearest supported), Light and Dark, including empty/Idle and populated/Downloading states where feasible. Run baseline build/tests.
6. Study `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` at full resolution. Record toolbar geometry, action dimensions, gaps, icon sizes, popover placement, download row and Network card structure. This approved image is the canonical visual target; do not substitute the older simplified references.
7. Verify each supplied asset's presence and rendering. Inspect both `02-Custom-Icons/previews/file-types/file-type-atlas-light.png` and `...dark.png`, then open the actual PNG files in `file-types/light/` and `file-types/dark/`. These are premium glossy dimensional folded-page icons. Confirm the runtime uses these exact PNGs (512/256/128/64 exports), not the old flat symbols, generic glyphs or an unrelated preview. Map existing extensions to the correct artwork, especially `.mp3` to the purple Music icon, video to Video, `.zip` to Archive, and known documents/images/programs to their category icons. Do not alter row geometry or create a parallel classifier.
8. Produce an audit report and implementation map with exact file paths, reusable functions, capability gaps, tests, risks and session dependencies. Do not implement the toolbar yet.
9. Run a VLM baseline review if available. If unavailable, explicitly mark VLM BLOCKED and save a manual review; never claim a pass.
10. Update progress/changelog templates in the repository, make a clean Session 01 checkpoint commit, push the branch to origin, and report exact SHA and push status. Do not create a public semantic release in Session 01.
11. End by printing the complete next-session prompt for Session 02. Include test evidence, VLM verdict, changed files, risks, commit SHA, push status and remaining estimate.

## Execution contract

Work autonomously across the nine sessions in `04-Implementation-Sessions/SESSION-PLAN.md`. At the end of every session, run targeted tests, capture screenshots, perform mandatory VLM checks for UI/assets, update progress/changelog, commit and push. Create annotated milestone tags after Sessions 03, 06 and 09 (check for collisions; never force-push). Each session must end with a complete prompt for the next session.

Use existing queue, speed-limit, scheduler, folder and power-safety systems. Do not duplicate them. Preserve queue semantics, manual pause behavior, saved-progress safety, failure review, cancellation and postpone behavior. The download engine is not a redesign target.

The canonical visual target is the approved populated concept. A merely functional or generic-looking implementation is not acceptable. If a VLM identifies material deviations, fix them before closing the session.
