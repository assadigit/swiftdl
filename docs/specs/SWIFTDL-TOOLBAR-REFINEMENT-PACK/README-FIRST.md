# SwiftDL+ Toolbar Refinement — Start Here

**Pack version:** 2.1.0  
**Target repository:** https://github.com/assadigit/swiftdl  
**Scope:** main-window toolbar plus directly related status, file-type icon, speed, scheduler, folder and post-download interactions.

## What changed in this corrected pack

This pack replaces the earlier, insufficiently faithful visual reference set. The user-approved populated SwiftDL+ concept is now the primary visual authority. The package also includes a new custom file-type icon family with separate transparent PNG exports for Light and Dark themes, plus original glossy dimensional artwork.

## Contents

- `01-Visual-Concepts/Reference/`: the approved populated concept and generated high-fidelity light/dark concept boards.
- `01-Visual-Concepts/Light/` and `Dark/`: supporting theme references. These are not substitutes for screenshots captured from the running app.
- `02-Custom-Icons/toolbar/`: original toolbar SVG and PNG artwork, separately themed.
- `02-Custom-Icons/file-types/`: original glossy dimensional file-type icons for video, music, document, image, archive, program, spreadsheet, presentation, text, data, font and other. Each category has separate transparent Light/Dark PNGs at 512, 256, 128 and 64 px. The PNGs are the canonical artwork; no flat SVG substitutes are included.
- `03-Specification/`: locked decisions, master spec, technical behavior, design tokens and file-type mapping.
- `04-Implementation-Sessions/`: nine staged sessions with checkpoints, mandatory VLM gates, tests and next-session prompts.
- `05-QA-and-Testing/`: functional, visual, accessibility, responsive and safety acceptance criteria plus pack validator.
- `06-Agent-Instructions/`: master rules, VLM prompt and first-session initiator.
- `07-Project-Management/`: progress/changelog templates and final handoff checklist.

## First action

Put this ZIP in the repository root. Start a fresh coding-agent session with `START-SESSION-01-PROMPT.md`. The agent's first action must be to extract the ZIP from the repository root into `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/`, preserve the ZIP, then read the specification and audit the current source before coding.

## Visual source-of-truth hierarchy

1. `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` is the canonical, user-approved populated layout and toolbar target. Do not simplify it into a generic wireframe.
2. `01-Visual-Concepts/Reference/LIGHT-DARK-DESIGN-SYSTEM-BOARD.png` and related boards establish the light/dark treatment, file icon family, power states, status indicator and network graph styling.
3. `03-Specification/DECISIONS.md` and `MASTER-SPEC.md` govern exact behavior and locked decisions.
4. The current repository source is authoritative for existing functionality and platform support.

Generated concept images are visual targets, not source code. Their sample file names, progress values and speeds are illustrative only. The coding agent must capture actual app screenshots and run the VLM checks; never claim a VLM pass based only on the concept art.

## Non-goals

Do not redesign unrelated pages, dialogs, settings architecture, download engine or sidebar information architecture. Download-row layout stays unchanged; only file-type icon artwork may be updated. Preserve existing queue, speed-limit, scheduler and power-action safety semantics.
