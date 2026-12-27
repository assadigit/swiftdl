# Master Implementation Specification

## Objective

Refine the SwiftDL+ main-window toolbar so IDM users recognize the essential download-manager operations immediately, while SwiftDL+ keeps its current premium, restrained visual identity. The toolbar must be composed of eight square icon-above-label actions and one separate Clear List action.

## Required final surface

Header row: page title, four-state activity indicator, search field and native window controls.  
Toolbar row: the eight actions from `DECISIONS.md`, one horizontal scrolling strip, and separately placed Clear List.  
Main content and sidebar: preserve existing layout and behavior.  
Network card: preserve existing graph/metrics and synchronize Speed Limiter state.

## Button geometry and spacing

- Start at 88–92 × 88–92 CSS px, same outer dimensions for all eight buttons at the default scale.
- Button radius: 9–11 px; use the app's current radius scale if it is already close.
- Icon frame: 28–34 px; icons are centered and optically balanced, labels have consistent line-height and baseline.
- Long labels may wrap to two lines. No individual width expansion.
- Gaps: approximately 8–12 px; use modest extra group gaps between primary / queue / utility groups.
- Button surfaces remain visible at rest but subtle. Hover: one small surface/value step brighter; pressed: slightly lower/darker; disabled: neutral with readable contrast and a clear disabled affordance; keyboard focus: visible high-contrast focus ring.
- Avoid heavy dividers, excessive elevation, thick outlines, gradients on neutral buttons, rainbow icon colors, 3D bevels and per-action card variations.

## Button order and behavior

1. **New Download** — existing primary flow and keyboard shortcut remain intact; emerald fill; white icon/label; never disabled merely because queue is paused.
2. **Start Queue** — use the existing authoritative queue command. Preserve manually paused downloads and current Download Later semantics. Disable only when there is no eligible work or the action cannot run.
3. **Pause Queue** — use the authoritative global queue pause. Must not overwrite individual/manual pause intent.
4. **Resume Queue** — releases global queue pause without resuming downloads the user manually paused. Do not conflate Start and Resume.
5. **Scheduler** — open existing schedule/queue controls. Do not build a parallel scheduler. Respect existing named queue, start-at and daily-window semantics.
6. **Speed Limiter** — shortcut to existing speed-limit controls. Both toolbar and sidebar Network control display/change the same shared value and active state.
7. **After Downloads** — stateful single button and three-option popover described in `TECHNICAL-BEHAVIOR.md`.
8. **Open Folder** — invoke the existing native open-in-file-manager action for the default download directory. Handle missing/unavailable directory gracefully; no shell-command construction from untrusted input.

Clear List is separate, not a ninth square button. Preserve current action semantics and destructive confirmation if currently present. Do not silently change which records Clear List removes.

## Status indicator

Keep it beside the page title in the top header. Render only the four approved aggregate states. Determine the state from the authoritative download/queue state model; document precedence for mixed active + waiting + paused downloads. Never infer active transfer merely from queue state `Running`. Downloading uses a slow, subtle green pulse. Use CSS transform/opacity/box-shadow (not JS timers). Honor `prefers-reduced-motion`; reduced-motion mode uses a static green dot with no pulse but retains green state color.

## Visual reference hierarchy

1. `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` is the canonical high-fidelity populated reference approved by the user. Match its toolbar geometry, icon scale, button surfaces, spacing, popover, list hierarchy, network card and status placement. It must not be replaced by a simplified wireframe or empty-state-only mockup.
2. `01-Visual-Concepts/Reference/LIGHT-DARK-DESIGN-SYSTEM-BOARD.png` and the other paired-theme boards are supporting visual references for dark theme, icon family, file-type artwork, status colors, network graph and power-action options.
3. `02-Custom-Icons/toolbar/` contains the theme-aware toolbar SVG/PNG assets. `02-Custom-Icons/file-types/` contains the separate premium dimensional file-type PNG artwork. File-type PNGs are canonical and must be used directly; do not replace them with flat SVGs, icon-font glyphs or generic symbols.
4. `01-Visual-Concepts/Light/01-empty-idle-supporting-reference.png` is only an empty-state mood reference; its toolbar predates the final eight-action decision and must not override the locked composition.
5. Generated concept sample names, file sizes, progress percentages and network speeds are illustrative. Never hardcode them into product behavior.

## File-type icon family

Use the supplied category-specific artwork for file icons where the current download row/category UI displays a file-type icon. The icon set includes Video, Music, Document, Image, Compressed Archive, Program, Spreadsheet, Presentation, Text, Data, Font and Other. The agent must audit the existing extension/category classifier and map real extensions to the closest existing product category; do not create a parallel file classifier. See `03-Specification/FILE-TYPE-ICON-MAPPING.md`.

The download-row geometry, typography, metadata layout and progress layout are out of scope. This is an icon-artwork substitution only. Use the supplied separate Light/Dark transparent PNG artwork at the closest suitable resolution (64/128/256/512 px). Preserve the full folded-corner silhouette, transparent padding and soft shadow. The 3D PNG files are the canonical artwork; do not redraw, flatten, vectorize or substitute them. Unknown or unsupported extensions must use the neutral Other icon.

## VLM review is mandatory

A screenshot is not considered visually verified merely because the build compiles. Every session with UI changes must:
1. Build/run the real app at the specified viewport(s).
2. Capture screenshots for light and dark mode.
3. Provide the screenshots to an available vision-language model (VLM) or agent vision capability.
4. Ask it to compare against the corresponding concept images and score: structure, proportions, icon identity, typography, spacing, surfaces, theme parity, state correctness, clipping, responsiveness and visual regressions.
5. Fix material mismatches and recapture before declaring the session complete.
6. Save a concise `VLM-REVIEW-SESSION-NN.md` with screenshot paths, model/tool used, findings, changed items and residual differences.

If no VLM capability is available in the agent environment, state this explicitly; do not claim a VLM pass. Perform a manual screenshot audit, save the screenshots and review notes, and mark the VLM gate BLOCKED rather than silently waived. Resume the VLM gate at the next session/environment where available.

## Definition of done

- All eight actions are implemented, functional, semantically accessible and keyboard-operable.
- Speed limit state has one source of truth.
- Power action reuses existing safe execution course; no bypass.
- Four-state indicator is accurate and reduced-motion safe.
- Both themes match references; small text meets at least 4.5:1 contrast.
- Toolbar scrolls horizontally without clipping or losing actions.
- Existing queue behavior and Clear List semantics pass regression tests.
- Automated tests/builds pass; test gaps documented.
- VLM comparison completed for applicable screens or accurately marked blocked.
- Changes committed and pushed; session checkpoint notes and next-session prompt exist.
