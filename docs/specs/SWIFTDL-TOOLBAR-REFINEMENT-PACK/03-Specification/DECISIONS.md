# Locked Design Decisions

Status: **Approved for implementation**. These are the user's explicit decisions from the design review.

## Toolbar composition

Exactly eight square primary toolbar actions, in this order:

1. New Download
2. Start Queue
3. Pause Queue
4. Resume Queue
5. Scheduler
6. Speed Limiter
7. After Downloads
8. Open Folder

Clear List stays separate as a quieter, secondary action at the far end of the toolbar when space permits. Do not add Delete Completed, Stop All, Grabber, Tell a Friend, or any extra toolbar action.

## Visual direction

- IDM-inspired affordance and recognizability, not an old-fashioned IDM clone.
- Square rounded buttons (not wide cards, not circular buttons, not triangular buttons), same dimensions for all eight actions.
- Initial reference target: 88–92 CSS px square, 9–11 px radius; refine only after measuring the real window width and existing app scale.
- Hybrid original icon artwork: bold geometric silhouettes with selected internal line detail; icon above label.
- Approx. 28–34 px icon box; 12–13 px label; consistent alignment and optical weight.
- Persistent subtle surface behind each button; modest border/shadow, not glassy, glossy or skeuomorphic.
- New Download is the only filled emerald primary action. Other toolbar buttons use neutral surfaces.
- Group actions with spacing, not heavy boxes: New Download; queue controls; utilities. Keep Clear List separate.
- Retain the app's warm-mineral light / neutral-graphite dark identity and emerald primary-action family. Do not introduce blue/purple AI styling or a navy cast.

## After Downloads

- A single stateful square icon button, not separate buttons for each power action.
- Click opens a compact three-option popover: Do nothing, Shut down computer, Standby.
- Off/Do nothing: icon remains neutral/monochrome; no colored dot, badge or accent.
- Shutdown: icon becomes red (use the current destructive-action token; reference `#DC4949`).
- Standby: icon becomes orange/amber (reference `#D99032`).
- Do not tint the entire button background. Preserve neutral surface in all three states.
- Popover shows a clear selected checkmark. The tooltip/accessibility name communicates the active selection.
- Do not add a second colored power marker elsewhere in the header; the button's own icon color is the power-state reminder.
- Preserve the repository's existing end-of-download power-action safety course. Use cancellable countdown and explicit failure review; do not bypass saved-progress confirmation, paused-download blocking, or cancellation/postponement behavior.
- After an action successfully executes, reset the one-shot post-download selection to Off/Do nothing so a future, unrelated queue completion cannot repeat the old action. Persist the selection until the action executes or the user changes it; confirm exact current persistence model in Session 01.

## Activity indicator

Exactly four aggregate display states:

- Idle: muted grey, static.
- Downloading: emerald dot with a gentle expanding outer ring / glow; approx. 2-second cycle; low amplitude; no flashing.
- Paused: orange/amber static dot.
- Waiting: muted blue-grey/neutral static dot.

The indicator must reflect actual transfer activity, not merely an unpaused queue. A queue can be Running while all current slots are occupied by a wait condition; do not mislabel it Downloading. Priority and mapping for mixed states must be documented and tested. Keep page title and activity indicator in the header.

## Speed Limiter

Promote the existing Network-sidebar speed-limit control into the toolbar as a shortcut. It must open/reuse the same underlying speed-limit state and dialog/popover. Sidebar and toolbar are two views of one source of truth; no duplicated settings. Display the active limit in tooltip or compact selected-state treatment without making the square button wider.

## Open Folder

Add as the eighth square action. It opens the existing configured default download directory using the native/system integration already present. Do not assume it should open a currently selected file's individual parent folder. Confirm intended app-wide target and existing command in Session 01. If the repository already has an equivalent action, reuse it.

## Responsive behavior

- Keep square dimensions and labels intact as the first choice.
- At narrower widths, toolbar action strip scrolls horizontally; no silent action removal, no premature icon-only conversion, no wrapping into rows.
- Clear List remains discoverable; if it sits outside the scrolling region, confirm it does not overlap or get clipped.
- Keyboard, focus and tooltip access must remain available for off-screen horizontally scrollable actions.

## Themes

Both Light and Dark themes are required. Tune surfaces, borders, hover/focus/disabled states, icons, shadows and semantic colors independently; do not simply invert colors. Use tokens and the theme-aware toolbar SVG variants in this pack as the initial baseline, then reconcile with existing app tokens. File-type icons use the separate dimensional PNG family.

## File-type icon artwork

Provide distinct category-specific icons for Video, Music (including `.mp3`), Documents, Images, Compressed, Programs and Other, with additional subtypes for Spreadsheet, Presentation, Text, Data and Font where the current classifier can identify them. The file-type artwork must use the supplied premium glossy folded-page PNGs, not flat vector substitutes. Each category has 512/256/128/64 px exports in both Light and Dark folders. Supply separate Light and Dark transparent PNG assets and original SVG sources. Keep the existing download-row geometry and category model unchanged.

## Scope boundary

The existing sidebar, Network graph/card, list rows, list filtering, download windows and empty-state illustration should not be redesigned. The Network card may remain where it is; its speed-limit UI must stay synchronized with the toolbar. Clear List retains its existing broader behavior. The empty-state hero's New Download CTA remains as-is unless only tiny alignment adjustments are required by the toolbar height. File-type icon artwork may change, but row geometry and metadata layout may not.
