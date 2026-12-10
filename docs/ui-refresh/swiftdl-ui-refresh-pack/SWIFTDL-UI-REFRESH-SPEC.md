# SwiftDL UI Refresh — Implementation Specification

## Objective
Refresh SwiftDL's existing desktop UI without changing the download engine, browser integration, download semantics, or product capabilities. Priorities are a distinctive warm light theme, a comfortable neutral-graphite dark theme, a green primary download action, a more spacious New Download dialog, progressive disclosure for **only** Mirrors and SHA-256, and a consistent category icon family.

## Scope and guardrails
- Work in the existing Tauri 2 + TypeScript/Vite application UI (`app/ui`). Keep the Rust engine and backend contracts unchanged.
- Preserve all current download fields, information, values, controls, workflows, and semantics.
- Do not redesign unrelated screens or introduce new product features.
- Preserve current theme switching and system-theme behavior.
- Treat the dialog visibility requirements in Section 3 as strict requirements, not suggestions.

## 1. Visual identity and theme tokens
Use a warm, mineral/stone light theme and a neutral black-graphite dark theme. The dark surfaces must read as graphite/charcoal, not green-gray, navy, blue-gray, purple, or teal. Avoid absolute black (`#000000`), neon accents, glossy gradients, and generic AI-dashboard styling.

### Light theme
| Token | Value | Use |
|---|---|---|
| `--app-bg` | `#F2F1EB` | Main window background |
| `--sidebar-bg` | `#ECEBE4` | Navigation/sidebar |
| `--surface` | `#FAF9F4` | Cards and dialogs |
| `--surface-raised` | `#FFFFFF` | Raised popovers/menus where needed |
| `--surface-subtle` | `#F0EFE8` | Input fills and secondary regions |
| `--border` | `#DDDCD3` | Dividers and control borders |
| `--text-primary` | `#2E342F` | Main text |
| `--text-secondary` | `#737B72` | Secondary labels |
| `--text-muted` | `#8B9188` | Hints and tertiary metadata |
| `--accent` | `#26834F` | Green primary action and restrained state accents |
| `--accent-hover` | `#217A49` | Primary action hover |
| `--accent-subtle` | `#E5EFE7` | Soft selected/active backgrounds |

### Dark theme — neutral graphite
| Token | Value | Use |
|---|---|---|
| `--app-bg` | `#242424` | Main window background |
| `--sidebar-bg` | `#282828` | Navigation/sidebar |
| `--surface` | `#303030` | Cards and dialogs |
| `--surface-raised` | `#383838` | Raised popovers/menus where needed |
| `--surface-subtle` | `#2B2B2B` | Secondary regions |
| `--input-bg` | `#292929` | Text/select input fills |
| `--border` | `#414141` | Dividers and control borders |
| `--text-primary` | `#EEEEEA` | Main text |
| `--text-secondary` | `#B8B8B2` | Secondary labels |
| `--text-muted` | `#969690` | Hints and tertiary metadata |
| `--accent` | `#26834F` | Green primary action; do not tint the general surfaces green |
| `--accent-hover` | `#217A49` | Primary action hover |
| `--accent-subtle` | `#393D3A` | Very restrained selected/active background |

The `--accent` is green because the primary download action is explicitly required to be green. This green is an action color only: **do not use dark green as the dark-theme background, sidebar, dialog, card, or input color**. Keep the dark palette neutral graphite. White text on `#26834F` provides approximately 4.7:1 contrast.

### Surface hierarchy
- Use graphite rather than pure black: the main background should be visibly lifted from black and comfortable for prolonged use.
- Build visible depth through small neutral luminance steps: app background → sidebar/content → card/dialog → raised surface. Do not introduce a green or navy hue cast into those surfaces.
- Keep borders subtle but visible. Avoid excessive outlines and heavy shadows.
- Use a restrained radius scale (approximately 8–12 px for controls/cards and 14–18 px for dialogs); follow existing project conventions where consistent.
- Use the existing typography unless a real legibility issue is found. Do not introduce a decorative display font.

## 2. Primary download action
- `Start download` must be a green primary button in both light and dark themes.
- Use `--accent` for its normal state and `--accent-hover` for hover/pressed states.
- Keep the label white and sufficiently prominent; preserve current action semantics.
- Disabled, loading and keyboard-focus states must be visually distinct and accessible. Do not communicate disabled state through color alone.
- `Cancel` and `Download later` remain secondary actions. Do not make all footer buttons green.

## 3. New Download dialog — layout, spacing, and mandatory field visibility
The current dialog is too compressed. Increase breathing room without making the window unnecessarily large. This is a layout/visual hierarchy improvement, **not permission to remove or hide existing information**.

### Strict field-visibility contract
The Advanced options disclosure is allowed to hide **exactly two fields: Mirrors and SHA-256**. No other information or control may be moved inside it, hidden behind it, or removed.

| Existing dialog item | Required state | Requirement |
|---|---|---|
| Filename | Always visible | Prominent file title; wrap or truncate with tooltip if needed. |
| Source host/domain | Always visible | Keep directly beneath or near the filename. |
| **Address / download URL** | **Always visible** | Keep the Address label and URL visible in the main dialog. A long URL may be visually ellipsized to fit, but its full value must remain accessible (for example via tooltip or copy action if supported). Never put it in Advanced options. |
| **File size** (for example, `138 MB`) | **Always visible** | Keep visible in the main dialog. |
| **Resumability** (for example, `Resumable`) | **Always visible** | Keep visible alongside file size or in the same file-details group. |
| **Connection information** (for example, `up to 8 connections`) | **Always visible** | Keep visible alongside the size/resumability information. |
| **Category selector** | **Always visible and editable** | The user must still be able to choose/change Video, Music, Programs, Compressed, Documents, Images, Other, or whatever categories the app currently supports. Do not hide the selector or replace it with read-only category text. |
| **Save-to destination/path** | **Always visible** | Keep the path and existing `Change` action in the main dialog. |
| Mirrors | Hidden by default | The only first advanced field. Reveal when Advanced options is expanded. |
| SHA-256 | Hidden by default | The only second advanced field. Reveal when Advanced options is expanded. |

**Non-negotiable:** the Address, `138 MB`-style size, `Resumable` state, `up to N connections` information, Category selector, and Save-to field must all remain visible when Advanced options is collapsed. Do not make any of those items conditional on the disclosure state.

### Layout guidance
- Target a dialog width around 560–600 px on a standard desktop; respect existing platform/window constraints.
- Use approximately 24 px outer padding, 16–20 px between major sections, 10–12 px between a field label and its control, and 12–16 px between related fields.
- Controls should generally be 40–44 px high. Keep hit targets comfortable and align labels, controls and action buttons consistently.
- Separate file metadata, destination controls, optional technical fields, and actions into clear groups.
- Long filenames, URLs and paths must not force horizontal overflow. Preserve the full underlying values.

### Recommended order in the dialog
1. **File identity:** category/file-type icon, filename, and source host.
2. **Address:** visible `Address` label and visible URL value (with safe truncation only where needed).
3. **File details:** visible size + resumability + maximum connection information, grouped together.
4. **Category:** visible, editable category selector.
5. **Save to:** visible destination path and `Change` button.
6. **Advanced options:** a single collapsed-by-default disclosure containing only Mirrors and SHA-256.
7. **Footer:** `Download later`, `Cancel`, and the green `Start download` primary action.

The agent may adjust the exact arrangement (for example, place Category and Save to in a two-column row when space permits), but must preserve every field and the visibility contract above.

## 4. Advanced options — Mirrors and SHA-256 only
- Add one disclosure row titled `Advanced options` (or `Advanced settings`) with a chevron.
- On every newly opened download dialog, the section must start collapsed unless the app already has a deliberate persisted preference for this exact disclosure control.
- The disclosure content must contain **only**:
  1. Mirrors
  2. SHA-256
- Do not place Address, file size, resumability, connection count, Category, Save to, or any other existing field in this section.
- An optional hint may say `Mirrors and checksum`; do not expose the input values while collapsed.
- Expanding reveals Mirrors first and SHA-256 second, with clear labels and comfortable control heights.
- Preserve entered values if the user collapses and reopens the section during the same dialog session.
- The disclosure must work with mouse, keyboard and screen readers; expose the correct expanded/collapsed state and move focus predictably.
- Expanding/collapsing must not clear, submit, mutate, or otherwise alter the values. Existing validation and download behavior must remain unchanged.

## 5. File-category icon family
The generated reference set is included under `icons/`. The icons share a transparent background and consistent visual footprint, using charcoal/light strokes with a restrained sage-green detail.

| Category | Asset | Visual motif |
|---|---|---|
| Videos | `video.png` | Video frame with play symbol |
| Documents | `document.png` | Folded page with text lines |
| Compressed | `compressed.png` | Archive page with zipper |
| Pictures | `picture.png` | Picture frame with landscape and sun |
| Others | `other.png` | Folded page with ellipsis |

### Production implementation
- Use the PNGs as the approved visual reference. Prefer recreating them as clean SVGs in the project so stroke/fill colors can follow theme tokens and icons remain crisp at 16, 20, 24 and 32 px.
- If using PNGs directly, use the matching `icons/light/` or `icons/dark/` variant; keep transparency and do not add a background tile unless the surrounding component already uses one.
- Normalize visible icon size and baseline; use a consistent 24 px box in list rows and approximately 32–36 px for the New Download identity area.
- Use the icons consistently in the download list, category filters and New Download dialog wherever those five categories are represented. Do not mix with unrelated emoji or arbitrary icon packs.
- Map categories from the actual detected file type/extension, not only the filename text. Keep a safe `Other` fallback for unknown or extensionless files.
- Ensure category detection and icon selection are presentation-only; do not modify backend classification rules as part of this visual task.

**Existing category coverage note:** the supplied screenshot also shows `Music` and `Programs`. The requested generated family contains five icons and does not include dedicated Music/Program symbols. Do not silently misclassify either as Documents or Pictures. Keep their existing semantic icons for now, or use the application's existing icon fallback until a matching icon is approved. The category selector itself must remain visible and functional regardless of icon-family coverage.

## 6. Responsive and accessibility behavior
- The dialog must remain usable at the smallest supported window size. Avoid horizontal overflow from long filenames, URLs, paths or expanded advanced controls.
- Keep keyboard tab order aligned with visual order. Use visible focus indicators in both themes.
- Verify text and control contrast; do not rely on pale gray text for essential information.
- Ensure the green button, disabled controls and disclosure states are distinguishable without relying only on hue.
- Respect operating-system scaling and the existing app UI scale setting.
- Confirm that every always-visible field in the visibility contract remains visible in both themes and in the collapsed state.

## 7. Implementation sequence
1. Introduce/update semantic theme tokens. Verify the light theme and the neutral graphite dark theme before continuing; inspect the dark palette for unwanted green/navy hue casts.
2. Refine the New Download dialog hierarchy and spacing while preserving every currently visible field; turn the primary action green in both themes.
3. Implement the collapsed-by-default Advanced options disclosure around **Mirrors and SHA-256 only**. Add a regression test that asserts all other dialog data/controls remain visible while collapsed.
4. Integrate the five category icons, using the supplied image assets as visual references and preferably SVG production variants.
5. Run the existing UI build and relevant tests; inspect screenshots in both themes and at normal/compact window sizes.

## Acceptance checklist
- [ ] Light theme uses warm off-white/stone surfaces and graphite text, not generic neutral white/gray everywhere.
- [ ] Dark theme uses neutral black-graphite surfaces (`#242424` to `#383838` hierarchy), visibly lifted from pure black and comfortable to view.
- [ ] Dark-theme background, sidebar, dialogs, cards and inputs have no dark-green or navy/blue hue cast.
- [ ] `Start download` remains green in both themes; secondary actions remain secondary.
- [ ] The dialog has clearly separated content groups and noticeably more spacing.
- [ ] **Only Mirrors and SHA-256** are hidden behind Advanced options.
- [ ] Address/URL, size, resumability, connection count, Category selector, and Save-to destination remain visible and usable while Advanced options is collapsed.
- [ ] Category selector remains editable; it is not replaced by a static category label.
- [ ] Collapsing Advanced options does not erase entered Mirrors/SHA-256 values or alter their behavior.
- [ ] The five generated category icons are consistent in size, stroke weight and visual style.
- [ ] File category mapping uses the actual category/extension and safely handles unknown types.
- [ ] Music and Programs are not incorrectly mapped to one of the five requested categories.
- [ ] No backend/download-engine behavior has changed.
- [ ] Build and relevant tests pass; screenshots have been visually checked in both themes and with Advanced options collapsed/expanded.
