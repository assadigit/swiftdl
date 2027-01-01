# SwiftDL+ — Activity Hierarchy & Download UX Polish

**Status:** Implementation-ready proposal  
**Date:** 2027-01-01  
**Scope:** Main download list, New Download composers, and the per-download progress window  
**Related baseline:** \`docs/ui-refresh/swiftdl-ui-refresh-pack/SWIFTDL-UI-REFRESH-SPEC.md\`

## 1. Objective

Polish the download experience so active transfers are the visual priority, completed downloads read as quiet history, important numbers explain themselves, and the per-download window exposes technical information progressively.

This is a refinement of the current SwiftDL+ interface and its established visual language. It is not a new visual redesign.

### Outcomes

1. An actively transferring download should have noticeably more visual weight than a completed item.
2. The main list should feel less compressed, especially around active rows and the toolbar/list boundary.
3. Users should understand total file size, bytes received, live speed, and transfer state without having to know the application.
4. Advanced Mirrors and SHA-256 fields should be absent from the normal download flow by default, but recoverable through a setting.
5. The progress window should make Pause/Resume state and progress percentage easier to read.
6. Location, resume support, source URL, and connection-level information should remain available without occupying the default progress view.

## 2. Existing design decisions to preserve

The current code already contains several useful foundations. Keep them:

- The main window uses one continuous download list. Do not reintroduce separate Active / Queued / Completed section headings.
- Downloading rows already receive a subtle green surface and a left accent edge.
- Completed rows already omit the progress bar and percentage and use quieter filename styling.
- The main-list percentage is already separated into a right-side column, with remaining time below it.
- The progress bar already uses distinct state treatments: green while downloading and amber while paused.
- The New Download dialog already keeps essential file information visible and limits its advanced fields to Mirrors and SHA-256.
- Retain the existing warm mineral light theme, neutral graphite dark theme, typography, icon family, and semantic color system.

Do not replace the current styling with generic cards, gradients, glass effects, or a new accent palette.

## 3. Main download list: active work versus completed history

### 3.1 Visual hierarchy

The list should communicate that a download currently in progress is an active task, while a completed download is a record of something that has already happened.

**Downloading row — primary state**

- Give the downloading row more vertical breathing room than a completed row.
- Target approximately 68–72 px minimum height for a row with a progress bar, compared with the current compact baseline of approximately 62 px. Adjust internal padding and line spacing together; do not achieve the height by enlarging every text element.
- Keep the filename easy to scan, preserve the progress bar, and preserve the prominent percentage/ETA block at the right.
- Retain the green left edge and subtle green-tinted background. It may be strengthened slightly if screenshot testing shows that the active row is still too easy to miss, but it must remain calm rather than neon or heavily filled.
- Keep the current row actions and their hit targets. Hovering or focusing actions must not resize the row or move the percentage column.

**Completed row — secondary state**

- Keep completed rows compact, approximately 46–50 px.
- Do not show a progress bar or percentage on completed rows.
- Use muted filename and metadata colors, a quiet completion mark, and no active green row background or active left stripe.
- Keep the filename and relevant metadata readable. Do not lower the opacity of the entire row; that would also weaken action controls, icons, and text.
- Keep Open, Show in folder, and other existing completed-item actions available.
- Do not make completed entries look disabled, deleted, or unavailable.

The contrast should come primarily from hierarchy, spacing, progress visibility, and restrained state color—not from making completed text illegible.

### 3.2 Row spacing and rhythm

- Increase the internal vertical padding of downloading rows as part of the taller row target.
- Preserve the current continuous-list structure and its quiet separators. Do not turn every row into an individually floating card.
- Keep a consistent horizontal alignment for the file tile, filename, metadata, action slot, and percentage.
- Retain the existing responsive behavior. At narrower widths, remove lower-priority metadata before allowing the filename, transfer state, or percentage to collide.

### 3.3 Main-list metadata: make every value self-explanatory

The current order—total size, downloaded bytes, speed, then status—is a good information order, but the values are not sufficiently self-describing.

For a downloading item, make the line read as three clearly separated groups:

| Priority | Example | Treatment |
|---|---|---|
| 1. Total file size | **41.3 MB total** | Strongest metadata value; semibold and slightly more prominent |
| 2. Bytes received | 8.92 MB downloaded | Secondary value, with an explicit downloaded label |
| 3. Live transfer | 1.59 MB/s · ● Downloading | Keep speed and its state together; use the existing downloading dot/color |

Design requirements:

- Preserve this semantic order: total size → downloaded amount → speed and state.
- The total file size is important planning information. It must be visually stronger than the received-byte count and timestamp.
- Use short, plain-language labels such as “total” and “downloaded”. Do not rely on the developer knowing what an unlabeled number represents.
- The unit “MB/s” already communicates speed. Keep it immediately adjacent to the “Downloading” state so the two are read as one live-transfer group.
- Use a consistent spacing system between the three groups. Prefer layout gaps or grid columns over arbitrary runs of spaces or manually tuned per-value margins.
- Keep tabular numerals so values do not visually jump as they update.
- Do not make all values bold. The total size is the lead value; the other values remain supporting information.
- For completed rows, show the total size and completion time in the quieter completed treatment. Do not invent a live speed or downloaded-progress presentation for a finished transfer.

At narrow widths, collapse the downloaded-byte group first. Preserve total size and the speed/state group for an actively downloading item. The percentage and progress bar remain the primary progress indicators.

### 3.4 Percentage and ETA

The main-list percentage is already a useful focal point.

- Preserve its dedicated right-side column and existing prominent treatment.
- Keep the ETA directly beneath the percentage in a smaller, muted style.
- Keep both values aligned to the same right edge.
- Do not enlarge the percentage further as part of this task; the requested hierarchy is already present in the current implementation.
- Unknown file sizes must continue to omit a fabricated percentage or ETA.

## 4. Toolbar-to-list separation

The toolbar currently feels too close to the first download row.

- Add visible vertical breathing room between the bottom of the toolbar tiles and the horizontal divider separating the header from the list.
- Aim for approximately 14–18 px between the bottom of the toolbar tiles and that divider.
- Give the first list row a small additional inset after the divider, approximately 8 px where the current layout permits.
- Achieve this through the header/toolbar container spacing, not by changing toolbar tile dimensions, artwork size, order, labels, or behavior.
- The window must not gain an unnecessary large blank band. Check the result at the normal application window size and at narrower supported widths.

## 5. New Download: advanced options become an opt-in preference

### 5.1 User-facing behavior

The default New Download experience should be as simple as possible.

Add one persisted Boolean preference in **Settings → General**:

**Label:** Show advanced download options  
**Description:** Show optional Mirrors and SHA-256 fields when adding a download.  
**Default:** Off for new installations and existing profiles that do not yet have this preference.

Place it near the existing browser-download confirmation setting, in the General settings group that contains download behavior.

When the preference is **off**:

- Do not render the “Advanced options” disclosure row in the normal New Download interface.
- Do not leave an empty divider, reserved gap, placeholder, or collapsed header where it used to be.
- Keep the standard dialog visually focused on file identity, Address, file size/resumability/connections, Category, Save to, and the primary actions.
- Do not remove or disable Mirrors or SHA-256 support in the application or download engine.

When the preference is **on**:

- Show the existing “Advanced options” disclosure in the New Download interface.
- Keep it collapsed when a new dialog opens.
- Its contents remain exactly Mirrors and SHA-256.
- Preserve the existing validation, input values during expand/collapse, and submission behavior.

The preference should control both standard file-download entry points consistently:

1. The browser-caught, per-download New Download window.
2. The main-window Add/New Download composer.

Do not create two separate preferences for these two entry points.

The setting changes visibility only. It must not change a download's behavior, erase saved download information, or alter the backend request contract. Specialized video/torrent flows should remain unchanged unless they expose the same optional Mirrors/SHA-256 fields.

### 5.2 Essential information must stay visible

This is an explicit visibility contract. Hiding the Advanced options row must not move any of the following into a hidden section:

- Filename and source host.
- Address / source URL.
- File size.
- Resumability information and maximum connection information.
- Editable Category selector.
- Save-to path and its Change action.
- Download later, Cancel, and Start download actions.

This preserves the information-visibility requirements in the existing UI refresh specification. This spec changes only whether the optional Advanced options disclosure itself is available.

### 5.3 Persistence and compatibility

- Add the setting to the shared Settings model and the persisted Rust settings structure using the project's established naming/serialization conventions.
- Give the new field a safe default of false so older settings files deserialize without requiring a manual migration.
- Ensure the settings UI stages, saves, cancels, and restores this preference consistently with the existing settings form.
- The main composer and per-download window must read the saved preference from the same settings source.
- Toggling the setting should affect newly opened composers. It should not mutate a composer that is already open.
- When enabled, all existing Mirrors and SHA-256 validation and submit logic remains intact.

## 6. Per-download progress window

The progress window should concentrate on the transfer itself. Its default view should answer: what file is this, how much has transferred, what is the current rate, and what can I do?

### 6.1 Pause and Resume control

- Increase the Pause icon from its current small treatment to approximately 18–20 px.
- Keep the button's existing comfortable height and text label. The icon must remain centered and aligned with the label, with enough gap to avoid a crowded button.
- When the user pauses a transfer, the control changes to Resume and adopts the same warm amber/orange state language as the paused progress bar.
- Include a clearly visible play/resume icon in the paused state. The icon and label should communicate the paused/resumable state without relying on color alone.
- Do not leave the Resume control styled as the green primary download action while the bar and status say Paused.
- Keep Cancel visually secondary and preserve all current action semantics.
- The control must remain keyboard accessible and retain an adequate hit target.

Use the established paused-state tokens and theme-aware contrast. Do not invent an unrelated orange palette.

### 6.2 Progress percentage

- Increase the progress percentage in the per-download window from its current 15 px treatment to approximately 17–18 px.
- Keep it semibold, tabular, and right-aligned.
- Keep the amount transferred / total amount on the opposite side of the same line.
- The percentage should be easier to notice, but must not compete with the filename or become a hero headline.
- Preserve truthful progress behavior, including unknown-size and preparing states.

### 6.3 Move technical metadata under one Details disclosure

The following information is useful occasionally but does not need to occupy the default progress view:

- Location / save directory.
- Resume support.
- Source Address / full URL.
- Per-connection or per-part breakdown.

Move these into one collapsed-by-default **Show details** disclosure (or retain the existing label and behavior if it is already the clearest label). Do not create multiple separate disclosure controls for these technical details.

When expanded, show the relevant fields for the item type:

- Standard file: Location, Resume support, Address, and the existing connection/part table when applicable.
- Video: Location, Quality, and Address.
- Torrent: Location, file-selection summary, and Address.

When collapsed:

- Keep the filename and source host visible.
- Keep the amount transferred / total amount, percentage, progress bar, live speed, ETA, and connection count visible when applicable.
- Keep Pause/Resume, Cancel, and other state-appropriate actions visible.
- Do not remove the underlying values or make them impossible to retrieve.
- Do not change progress calculations, connection behavior, or download actions.

The disclosure must work with mouse and keyboard, expose its expanded state to assistive technology, and preserve the current values when closed and reopened. Keep long paths and URLs fully accessible when expanded; truncation must not destroy the underlying value.

### 6.4 Metadata spacing

The live progress metadata currently combines speed, remaining time, and connection count. Keep those three facts together but give them consistent spacing.

- Prefer distinct inline metadata groups with a deliberate gap over a string padded with repeated spaces.
- Keep the speed first, remaining time second, and connection count third.
- Keep tabular numerals and ensure the line wraps or compacts safely at narrow window widths.
- Do not let the technical details disclosure push the primary progress controls below the visible area in the normal window size.

## 7. Accessibility, themes, and interaction rules

- All changes must work in both the warm light theme and neutral graphite dark theme.
- Keep semantic colors consistent: green means downloading/active; amber means paused; red remains reserved for failure/destructive actions.
- Do not use opacity on whole completed rows to create hierarchy.
- Maintain readable text contrast on the actual surfaces. Muted text is still text and must remain legible.
- Keep focus indicators visible and keyboard navigation predictable.
- Every disclosure must expose aria-expanded and aria-controls correctly.
- Do not add hover-only access to essential information or actions.
- Respect the existing reduced-motion behavior. Do not add new progress animations or decorative effects as part of this polish.

## 8. Suggested implementation touchpoints

Inspect the latest code before changing it; these paths are starting points, not an instruction to assume the current implementation has not evolved.

| Area | Likely files |
|---|---|
| Main list row structure, metadata, percentage, and settings behavior | \`app/ui/src/main.ts\` |
| Main list spacing, active/completed styling, toolbar/list separation | \`app/ui/src/styles.css\` |
| New Download and per-download progress markup/state | \`app/ui/src/download.ts\` |
| Per-download progress and dialog styles | \`app/ui/src/download.css\` and shared styles in \`app/ui/src/styles.css\` |
| General settings controls | \`app/ui/index.html\` |
| Shared TypeScript Settings interface | \`app/ui/src/api.ts\` |
| Persisted settings defaults and serialization | Relevant settings model/defaults in \`app/src-tauri\` |

Do not assume the TypeScript interface alone is sufficient for persistence. Trace the existing settings read, default, save, and restore path end to end.

## 9. Non-goals and regression guardrails

- Do not change the download engine, segmentation, resume behavior, queue ordering, scheduler, browser integration, file paths, or request semantics.
- Do not remove Mirrors or SHA-256 functionality.
- Do not hide essential New Download information.
- Do not redesign the toolbar or replace its artwork.
- Do not redesign the inspector or unrelated settings screens.
- Do not change the progress bar's established visual treatment or progress math.
- Do not convert the continuous main list into a collection of floating cards.
- Do not use a global opacity reduction to mute completed items.
- Do not remove any existing download actions.

## 10. Acceptance criteria and QA

Test the implementation in both light and dark themes.

### Main window
- With one active transfer and one completed item visible, the active transfer is immediately the visual focal point.
- The active row has visibly more breathing room than the completed row.
- The completed row remains readable and actionable but does not compete with the active transfer.
- The toolbar tiles have clear breathing room before the header/list divider, and the first row is not pressed against that divider.
- A first-time user can distinguish total size, downloaded amount, and live speed/state from the metadata line.
- The total file size is more prominent than the downloaded amount.
- The main-list percentage and ETA remain aligned and readable.
- At narrower widths, no metadata overlaps the filename, action slot, or percentage. Lower-priority downloaded bytes may fold away first.

### New Download preference
- The preference is visible in Settings → General and is off by default.
- The off state removes the Advanced options row entirely from both standard New Download entry points.
- The on state restores the disclosure in both entry points, collapsed by default.
- Mirrors and SHA-256 still validate and submit correctly when enabled.
- Address, file size, resumability/connections, Category, Save to, and all primary actions remain available regardless of the preference.
- The saved setting survives application restart and behaves safely for existing settings files.

### Per-download progress window
- The Pause icon is visibly larger and remains well aligned with its label.
- After pausing, the bar, status, and Resume control communicate the same amber paused state.
- The percentage is slightly larger and remains subordinate to the filename.
- The default view is focused on progress, speed, ETA, connection count, and actions.
- Show details reveals Location, Resume support, Address, and applicable connection/file details; hiding it restores the clean progress view without losing values.
- Standard file, video, and torrent progress windows remain usable.

### Final verification
- Run the UI build and the repository's relevant tests.
- Capture before/after screenshots at the normal window size and at a narrower supported width.
- Check both themes, active/completed, paused/resumed, unknown-size/preparing, failed, video, and torrent states.
- Report the files changed, tests run, screenshots reviewed, and any unresolved visual trade-offs.

## 11. Recommended implementation order

1. Implement the advanced-options preference end to end, including safe persisted defaults.
2. Refine the main-list metadata labels and spacing.
3. Refine active/completed row hierarchy and toolbar/list breathing room.
4. Polish the progress-window Pause/Resume control and percentage.
5. Move technical metadata into the single Details disclosure.
6. Run the acceptance checks and compare screenshots at normal and narrow widths.

Keep the implementation scoped to these requirements. Prefer small, testable changes over broad component rewrites.
