# Visual Concepts — Canonical Reference and Theme Boards

## Canonical target

`Reference/APPROVED-POPULATED-LIGHT.png` is the high-fidelity populated SwiftDL+ concept the user approved. It is the primary target for the toolbar proportions, eight square actions, icon-above-label hierarchy, popover placement, populated download list, progress treatment, network sidebar card, header activity status and bottom status strip. This is the visual baseline that the previous pack failed to preserve.

Do not reduce this target to a simplified empty-state wireframe. The agent must study the image at full resolution and document the measurable geometry before implementation.

## Supporting boards

The other `Reference/*.png` files are generated visual-system boards. They show the complementary dark theme, empty state, toolbar icon family, file-type icons, power states, activity states and network graph. Some generated boards may contain imperfect sample text or illustrative differences; use them for visual language, not literal product data or exact layout authority.

## Theme references

- `Light/02-active-downloading-approved-reference.png`: exact approved populated light-mode reference.
- `Light/01-empty-idle-supporting-reference.png`: supporting empty/idle appearance only; its toolbar predates the final eight-action decision and must not override it.
- `Dark/01-dark-theme-and-empty-state-board.png` and `Dark/02-dark-theme-component-board.png`: supporting dark-mode style and component references.

## Required implementation captures

The coding agent must capture the real application at 1600×1000 and 1100×850 (or the closest supported sizes), in Light and Dark, for: (1) empty/Idle, (2) populated/Downloading, and (3) After Downloads Off, Shutdown and Standby. Captures must be saved in the repository under a session-specific QA directory and compared with the relevant references using the VLM protocol.

The pack intentionally does not pretend that generated concept images are actual running-app screenshots. VLM acceptance is performed against the agent's real build.
