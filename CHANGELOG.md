# Changelog

All notable changes to SwiftDL are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed
- **The font family is a dropdown beside Theme, not its own grid.** Settings →
  Appearance now reads as three rows — Theme, Font family, Interface size —
  and the picker is the app's own dropdown (the same one every other select
  uses) instead of the eleven-button comparison grid. Inter stays the default
  and sits first in the list; each entry in the open menu still shows its
  name in its own typeface, the choice still restyles the interface the
  moment you make it, and Save / Cancel / Escape behave exactly as before.
- **The first-run banner's action is "Browser settings", not "Add to
  Firefox".** The bar that appears over the empty list now carries one
  button, which opens Settings on the Browser page — the one place every
  browser this machine has is served from (one-click browsers go to their
  stores, the guided ones to the guide). Naming a single browser on the bar
  pushed the wrong flow on machines whose browser it wasn't.

### Fixed
- **Picking a browser no longer shows another browser's box.** Clicking
  "Add to Chrome" (or Brave, or Vivaldi) in Settings → Browser opens that
  browser's own guide alone — the one-click rows, Firefox's among them, no
  longer ride along inside it, and the dialog's title and subtitle match the
  flow you asked for.
- **A copy button sits next to the extensions address** in the guide's first
  step ("Type `chrome://extensions` in the address bar") — the folder path's
  own idiom, so the fiddliest step is a paste instead of a typing exercise.

## [0.13.25] - 2027-01-01

### Added
- **A "Show advanced download options" setting in Settings → General.** Off
  by default, so the New download window stays focused on the essentials: the
  address, the file's size and resumability, the category and the destination.
  Turn it on and the Advanced options disclosure — exactly Mirrors and SHA-256,
  nothing else — returns to both places you add a download (the window a
  browser download opens and the main window's New download), still collapsed
  until you expand it. The choice is saved with your other settings, and an
  existing settings file that predates it simply starts with it off.

### Changed
- **Active transfers get room to breathe; completed ones read as quiet
  history.** A downloading row now stands about 70 px tall (was 62) with more
  space between its lines, while a completed row keeps its compact 46 px — so
  the list shows at a glance what is happening and what has already happened.
  Completed rows stay fully readable and actionable; nothing is greyed out or
  faded.
- **Every number in the list explains itself.** The line under a filename now
  reads as three clearly separated groups — the total file size ("41.3 MB
  total", the strongest value), the amount received so far ("8.92 MB
  downloaded"), and the live speed beside its state ("1.59 MB/s ·
  Downloading"). The numbers stay tabular so they don't jitter as they update,
  and on a narrow window the downloaded amount folds away first.
- **More space between the toolbar and the list.** The header carries about
  16 px of breathing room below its tiles before the divider, and the first
  row sits 8 px below it, so the list no longer feels pressed against the
  toolbar.
- **The download window's paused state speaks with one voice.** The
  Pause/Resume icons are bigger (18 px) and the percentage reads easier
  (17.5 px), and pausing turns the control into a clearly recognisable amber
  Resume with a play icon — the bar, the status text and the button all say
  the same thing, where before the button stayed green while the bar had
  already turned amber. The live speed, remaining time and connection count
  sit as cleanly spaced groups instead of one cramped string.
- **A cleaner default progress window.** Location, resume support, the address
  and the per-connection breakdown now live behind one collapsed "Show
  details" disclosure — for video and torrent downloads too, with their
  quality and file selection — leaving the default view focused on the
  filename, the amounts, the percentage, the speed and the actions. Nothing
  was removed: expanding the disclosure shows the same live values, and long
  addresses and paths stay fully available.

## [0.13.24] - 2027-01-01

### Added
- **A new Appearance section in Settings.** Theme, Interface size and the
  new Font family live together there; the first two moved from General with
  their behaviour unchanged, and the section previews each choice as soon as
  you make it.
- **Ten locally bundled typefaces: Inter, Manrope, Plus Jakarta Sans, DM Sans,
  Nunito Sans, Outfit, Urbanist, Rubik, Geist and IBM Plex Sans.** Each ships
  inside the app as a variable font, so every weight renders with no internet
  connection and no font service at runtime; the SIL Open Font License notice
  for each family is in the repository (`app/ui/fonts/licenses`). System
  default remains an optional choice.
- **Inter is the default typeface** — on a fresh install, for an existing
  settings file that has no saved choice, and whenever a saved value is
  unknown or invalid (the backend accepts only the bundled keys).
- **Live preview, saved on Save.** Choosing a typeface restyles the interface
  at once (each option in the picker shows its name in its own style); Save
  keeps the choice, Cancel or Escape restores the previous one, and the app
  comes back in the saved typeface on the next start. An appearance save
  leaves every other setting as it was.

### Changed
- **Every window follows the typeface.** The New download, progress, media
  and torrent windows take the saved choice beside the main window, and the
  last choice is remembered so that no window flashes the system font before
  the app confirms it — the same pre-paint treatment the theme already had.

## [0.13.23] - 2026-12-30

### Changed
- **Icons:** twice the size at every window step (60 / 72 / 88 px icon boxes,
  previously 30 / 36 / 44) — each glass icon reads about 53 × 44 px on the
  everyday tile (was about 27 × 22).
- **Tiles:** grown to hold the bigger icons (about 86 × 113 px at the default
  window, previously 86 × 93); widths, labels, tooltips, order and shortcuts
  unchanged.
- **One row:** all nine actions still sit in one row without scrolling at the
  default 1120 × 700 window and at 1117 × 695; narrower windows still scroll
  the strip with their chevrons.

## [0.13.22] - 2026-12-30

### Changed
- **The toolbar's nine buttons wear a new icon set — a premium 3D glass
  icon pack.** New Download (the green download arrow with its plus badge),
  Start Queue (the plain green play), Pause Queue (the orange pause bars),
  Resume Queue (the play inside a circular arrow), Scheduler (the blue
  calendar with its clock badge), Speed Limiter (the gauge), After Downloads
  (the red-orange monitor with its grey clock), Open Folder (the folder with
  the green arrow) and Clear List (the trash with the red X) are now
  individually transparent PNGs supplied by the project owner, shown exactly
  as supplied — no filters, no tinting, no recoloring, no stretching: each
  icon keeps its own shape, centred in its button, with its soft shadows
  intact. Light and dark mode each use their own tuned set (never an inverted
  light icon in dark mode), and switching themes swaps every icon at once.
- **After Downloads shows the same monitor icon in every state.** Its state
  stays readable in the red or amber outline and label (shut down / standby),
  its tooltip and the checkmark in its popover; the popover's three options
  keep their own distinct marks.
- **No icon ever flashes the wrong theme.** On a dark-mode start, or while
  switching themes, a button goes blank for the few milliseconds its new
  icon takes to load rather than showing the other theme's icon.
- Everything else about the toolbar is unchanged: the same nine buttons in
  the same order, sizes, labels, tooltips, shortcuts, disabled states and the
  one-sitting layout. (Record: `assets/swiftdl-plus/toolbar-icons-v3/README.md`;
  runtime QA: `scripts/qa-glass-icons.mjs`, evidence in
  `docs/toolbar-refinement/qa/glass-icons/`.)

## [0.13.21] - 2026-12-29

### Changed
- **Every toolbar action is visible at once — no more sliding.** The
  toolbar buttons are smaller cards that share the row's width evenly, so
  at the default window (and any window from about 1060 px wide up) all
  nine actions sit in one row without a carousel: at the default size each
  tile is about 86 × 93 px with a 30 px icon and a two-line label; on wide
  windows the tiles grow to at most 124 px with the large 44 px icons.
  **Clear List is now a regular button like the others** at the end of the
  row (the separate divider block is gone); it still rests disabled until
  something is completed and still asks before removing anything. Only
  windows narrower than about 1060 px fall back to scrolling the toolbar
  on its own (toolbar-refinement Session 12).

## [0.13.20] - 2026-12-29

### Changed
- **The toolbar matches the approved concept again.** The eight action
  buttons are substantial near-square cards (about 118 × 128 px, 116 × 124
  on compact windows) with large custom icons and two-line labels, as the
  approved design draws them — no longer the short, wide, compressed
  cards of 0.13.19. When the window is too narrow to hold all eight, the
  toolbar scrolls sideways on its own (a soft shade marks the hidden
  edge; the mouse wheel, touchpad and arrow keys all scroll it) instead
  of squeezing a card below its proper size. Nothing else in the window
  scrolls sideways (toolbar-refinement Session 11, the v2.2 visual-fidelity
  correction).
- **Custom toolbar icons return, corrected to the concept.** The generic
  icon library of 0.13.19 is replaced by SwiftDL+'s own icon family — one
  stroke weight, one optical size, filled and outlined details balanced,
  drawn to the approved concept: the arrow into its tray, the speaker, the
  pause bars, the ring-around-play, the calendar with its clock, the
  speedometer, the power symbol, the open folder and the trash can, each
  tuned for the light and the dark theme.
- **Clear List is back at the far right of the toolbar**, behind a vertical
  divider and separate from the scrolling cards — same confirm dialog, same
  "disabled while nothing is completed" rule.
- **The activity indicator is simpler:** Idle now shows a plain grey dot
  and a muted "Idle" (the sleeping "Zzz" mark is gone); Downloading keeps
  the green, gently pulsing dot.
- **The "Connect your browser" prompt only appears while your download
  list is empty** — it no longer takes a row above a populated list. The
  empty state's link and Settings → Browser keep it reachable.
- **The Network card reads at a glance:** a speedometer icon beside the
  current speed, the speed limit as a clear pill, a baseline with subtle
  time markers under the 60-second graph, and a tooltip with the speed
  and time when you hover the graph. The card's footer names the state
  ("Downloading…", "Idle") before the counts.
- **Video downloads show a thumbnail-style landscape tile** instead of a
  document icon, the file-type artwork is a little larger, an active row
  states "Downloading" in green, and queued rows read "Waiting in queue".
- **The After Downloads menu is roomier:** a clear heading, larger icons,
  readable rows and a highlighted selected option — still anchored right
  below its button, with the same shutdown countdown safety.
- The toolbar's New Download card uses the brighter green of the approved
  design.

## [0.13.19] - 2026-12-29

### Changed
- **The toolbar no longer scrolls sideways — it fits.** The eight action
  cards now share the toolbar row as equal partners, flexing to the width
  you give the window instead of overflowing into a horizontal scrollbar
  with a clipped "After Downloads" label. Every card keeps its icon and
  full label at every size the window allows, from the default down to the
  820px minimum: the row simply steps down one compact size together
  (slightly tighter rhythm, 24px icons, 11px labels), and one more notch at
  the smallest sizes so even the widest label word stays inside its card on
  every platform's fonts. The scrollbar, its edge shades and the two wide
  "group breaks" that read as uneven gaps are gone — one uniform rhythm,
  the same distance between every card (toolbar-refinement Session 10, the
  owner's QA round on 0.13.18).
- **The toolbar icons are now a standard icon pack.** The custom-drawn
  artwork is retired in favor of Material Symbols (Rounded, filled) — the
  same filled-glyph language the approved concept boards drew — vendored
  from Google's Apache-2.0 set and baked with the app's own theme inks:
  filled play/pause for the queue, the calendar-clock, the speed gauge,
  the power symbol for After Downloads (still tinting red for Shut down
  and amber for Standby), the open folder and the download-into-tray on
  the emerald New Download card. Every glyph is a crisp single-path
  vector at any size, in both themes (toolbar-refinement Session 10).
- **Clear List moved out of the toolbar.** The whole top toolbar section is
  now dedicated to the eight action cards; the quiet Clear List chip rides
  the title row beside the search box instead — same look, same confirm
  dialog, same "disabled while nothing is completed" rule, one less thing
  squeezing the cards (toolbar-refinement Session 10).

## [0.13.18] - 2026-12-28

### Added
- **Disabled toolbar buttons are now easier to recognize at a glance.** A button you
  can't use right now — Start Queue with nothing waiting, Clear List with nothing
  completed — keeps its card fully visible (the same surface and outline as every other
  button) while its icon and label fade to a muted grey: clearly switched off, clearly
  still a button, and still perfectly readable in both the light and dark themes. The
  old treatment dimmed the whole square, which washed it into the background and left
  its label faint; the labels now measure roughly twice the contrast they did before
  (toolbar-refinement Session 08).
- **Toasts can finally tell you what actually went wrong.** Long messages — the honest
  folder-couldn't-be-created error, long file names — used to be cut off with an
  ellipsis after a few words, and the message text only got half the toast's width to
  begin with. The toast icon now keeps its own small slot and the text gets the rest,
  wrapping onto as many lines as the message needs: you read the whole error, not
  "could not create t…" (toolbar-refinement Session 08).
- **The activity indicator beside the title is the four-state light.** The
  compact status chip in the header now shows exactly four aggregate states —
  Downloading (an emerald dot with a gentle expanding ring on a calm ~2-second
  cycle), Paused (an amber static dot), Waiting (a muted blue-grey static dot)
  and Idle (the sleeping grey "Z zz") — driven by the queue's authoritative
  state, never by an unpaused queue alone: a running queue with nothing
  transferring reads Waiting, scheduled work never paints green (its
  "starts at …" detail rides the text), and downloads paused individually by
  the user read Paused rather than Idle. The richer counts stay beside the
  state word ("Downloading · 2 active · 1 waiting"), the state word is
  announced politely to screen readers when it changes, reduced motion rests
  the ring at a static dot that keeps its color, and the state-change
  words during a pause or resume stay honest while transfers finish
  acknowledging. Start/Pause/Resume keep riding the same queue commands as
  always (toolbar-refinement Session 04).
- **The toolbar is the eight square actions.** The main window's toolbar is
  rebuilt as the approved eight equal square buttons in the locked order —
  New Download, Start Queue, Pause Queue, Resume Queue, Scheduler, Speed
  Limiter, After Downloads, Open Folder — each 90×90 px with the pack's
  custom icon artwork above its two-line label, grouped by spacing (New
  Download | queue controls | utilities), New Download the only filled
  emerald. Clear List stays separate and quieter at the far end. The header
  is now two rows: the title with the compact activity chip beside it and
  Search and the window controls at the right, then the action strip —
  which scrolls horizontally at narrow widths with every label and action
  kept, instead of collapsing to icon-only pills. Tooltips, keyboard focus
  (arrow keys walk the strip; focus recenters into view) and clear
  disabled states throughout. Scheduler opens the existing queue schedule
  settings, Speed Limiter opens the same limit menu as the Network card,
  and After Downloads opens the existing "When all downloads finish"
  control; Open Folder appears disabled until its safe open-folder command
  arrives with this refinement's later sessions. Queue semantics are
  untouched — Start/Pause/Resume ride the same commands as before
  (toolbar-refinement Session 03).
- **Download rows get the dimensional file-type icon family.** The row tile
  now renders the custom glossy folded-page artwork (transparent PNGs,
  separately tuned Light/Dark sets shown per the live theme): video, music
  (`.mp3` included — the purple tile), programs, compressed, images and
  documents map straight from the existing download categories, and
  spreadsheet / presentation / text / data / font get their own artwork
  where the classifier's extension lists already distinguish them;
  everything else keeps the neutral tile. Row geometry, typography and
  metadata layout are unchanged, and the icon set is bundled unmodified from
  the approved artwork pack (toolbar-refinement Session 02; the toolbar
  itself follows in the next sessions).

### Changed
- **Toolbar icons render a little larger** — the icon artwork in each button grew from
  30 to 32 pixels (inside the approved design's size band), so the fine line detail in
  the custom icons reads more clearly next to their labels.
- **In the dark theme, the colored rings on armed buttons read a little better.** When
  Speed Limiter, Scheduler or After Downloads carries a state, the thin colored ring
  around the button was easy to miss on the dark background; it now takes one measured
  step stronger — still a thin hairline accent, never a colored fill. The light theme
  is unchanged.
- **The Open Folder toolbar button now works.** The eighth square opens the folder
  SwiftDL+ downloads into — the default download folder configured in Settings, shown
  right in the button's tooltip so you always know where a click lands. If that folder
  doesn't exist yet (nothing has been downloaded to it), it's created on the spot, the
  same way a new download creates it; if it can't be opened (a removed drive, for
  example), you get an honest error naming the folder instead of a silent failure. The
  open goes through the system's own folder-opening API — no shell commands, and the
  button sends no path of its own anywhere (toolbar-refinement Session 07).
- **The toolbar's end is easier to read.** The thin divider between the eight action
  squares and the quiet Clear List chip is now visible in both light and dark themes
  (it was so faint it read as empty space), the divider and the Clear List chip now
  sit exactly level with the squares' center, and when the toolbar scrolls at narrow
  window widths its cut edge now carries a soft shade showing there is more to either
  side — visible whether the edge shows a button or plain background, in both themes.
  Clear List itself is unchanged: the same placement, the same quiet look, the same
  behavior (completed downloads only, files stay on disk, the optional confirm).
- **The After Downloads toolbar button is now the stateful power control.** Clicking
  it opens a compact popover with the three choices — Do nothing, Shut down computer,
  Standby — each shown with its own icon and a checkmark on the current selection, and
  picking one applies immediately (the same setting the "When all downloads finish"
  options in Settings → Queue have always owned — one setting, two places to change
  it, always in step). The button itself now shows the state: with nothing armed it
  stays the plain neutral square exactly as before (no dot, no badge); with Shut down
  chosen its power icon turns red and the button's thin ring and label take the app's
  red; with Standby the icon turns to the orange standby crescent with the amber ring
  — the button surface itself stays neutral in every state, never a colored fill, and
  the tooltip and screen-reader name always say what is selected. The safety course is
  exactly the one the app already had: nothing ever fires on a single download's
  completion — only when a batch genuinely finishes (a paused download keeps waiting),
  failures go through the same review gate first, and once the chosen action actually
  runs the selection resets itself to Do nothing so a later, unrelated batch can never
  repeat it. Note for this build: in the desktop app the failure-review dialog's
  buttons currently need a backend fix to take effect (a flagged defect, not part of
  this toolbar work) (toolbar-refinement Session 06).
- **The Speed Limiter and Scheduler toolbar buttons now carry their live
  state.** The two squares are still shortcuts to the same controls as
  always — the Speed Limiter opens the same limit menu the Network card
  chip opens, and the Scheduler opens the same queue scheduling settings
  (start-at time and the daily window, unchanged) — but each square now
  shows when it is active: a subtly tinted hairline ring (amber for the
  speed limit, matching the Network card's own "≤ …/s" chip; the waiting
  slate for a configured schedule) with the label following, and the
  tooltip/accessible name states the current setting ("Speed limiter —
  ≤ 5.00 MB/s" or "no limit"; "Scheduler — daily window 22:00–06:00",
  "starts at 22:00" or "no schedule set"). The buttons stay the same size,
  the icons and neutral surfaces are untouched, and with nothing active the
  squares look exactly as before. Changing the limit from the toolbar, the
  Network card, the command palette or the settings dialog updates every
  view at once — one setting, one reading everywhere, saved like before
  (toolbar-refinement Session 05).

## [0.13.17] - 2026-12-27

### Fixed
- **A download always begins at 0 — the fake-progress blink is gone.**
  For the first moments of a download (the HTTP response or the
  magnet's metadata still on the way, the size unknown) the bars
  painted a 30%-wide band traveling the track: mid-loop it sat at
  half the track, so the first blink read as 50-60% progress, then
  the size landed and the bar dropped to its real ~0%. The traveling
  band is retired on every surface (the main-window rows, the
  per-download window, the inspector, the torrent-modal file bars):
  an unknown size paints no fill at all — the status text
  ("Connecting…", "Starting…") carries the state — and the first
  known-size paint reads the real percent from 0. The inspector's
  travelling sheen and soft glow are scoped off the shape as well,
  so nothing lights an empty track. Verified by
  `tools/verify-no-flash.js` against the `?flash=trace` timeline.
- **The completed bar keeps the stripes — muted, never solid.** On
  completion the per-download window's bar and the torrent-modal file
  bars flipped to a flat solid green, dropping the striped language
  mid-story. Done now draws the same 150° two-shade striped pattern
  in a muted pair — deep `#22774A` with `#32B371` (hue-locked at the
  run pair's emerald, one step calmer: 2.06:1 stripe contrast against
  the run pair's 2.92:1) — static, never animated, and the restrained
  sheen rides it like every striped state. `tools/verify-no-flash.js`
  pins both behaviors.

### Changed
- **The release workflow's draft step is idempotent:** a re-dispatch
  with the same tag (e.g. after setting the `SWIFTDL_CRX_KEY_B64`
  secret) now finds and reuses the existing draft — the assets
  re-upload with `--clobber` into the same release — instead of
  failing on `already_exists`.

## [0.13.16] - 2026-12-27

### Added
- **The browser-connect sprint (BROWSER-CONNECT-SPEC §3): connecting a
  browser stops being a power-user ritual.** The connect dialog leads
  with the easiest browser the machine has — a one-click Edge row (its
  own store, its own Enable prompt) and Firefox's AMO row first, with
  Chrome's manual steps below and honest copy about why they exist.
  Store availability is per browser (`stores` on the integration
  status), replacing the single Chrome-Web-Store gate; `?store=edge`
  fakes the Edge listing for headless QA. Contract pins:
  `tools/test_browser_offer.cjs` in CI.
- **The Edge lane (Windows):** the per-user offer now writes the Edge
  key with the Edge Add-ons update URL
  (`https://edge.microsoft.com/extensionwebstorebase/v1/crx`) and the
  Edge listing's own ID — Edge resolves the extension from its store on
  next start and shows its own Enable prompt. Ships against a mocked
  Edge ID; the real ID from the live listing is a constants swap.
- **The Linux lane:** the self-hosted external-extensions install the
  Chromium family sanctions — the app writes per-user
  `~/.config/<browser>/External Extensions/<id>.json` (the ID is the
  filename; the pref loaders derive it from the name), the .deb ships
  the system-wide `/usr/share/<browser>/extensions/<id>.json` payloads
  (Tauri `deb.files`, written by `build.rs`), and the release chain
  packs the CRX (`swiftdl.crx`) plus the gupdate manifest
  (`swiftdl-updates.xml`) alongside the zip/xpi. The CRX is signed with
  a dedicated key (ID `chjgchbphmpalalhfffkbinfdmcaigpp`, private half
  in the `SWIFTDL_CRX_KEY_B64` repo secret) — Chromium derives a CRX
  install's ID from the signing key, and the release asserts every pack
  matches the pin before it ships.
- **Owner verification scripts:** `tools/verify-browser-connect.sh`
  (Linux) and `tools/verify-browser-connect.ps1` (Windows) confirm every
  write — registry keys, offer JSONs, the release's manifest/CRX, the
  native host — with PASS/FAIL lines, no code reading.
- **An in-sandbox e2e** (`scripts/e2e-linux-external-install.sh`): packs
  the real extension as a CRX3 and proves Chromium's silent external
  install end to end — the ID-derivation check reproduces the pinned
  manifest-key ID exactly.

## [0.13.15] - 2026-12-27

### Fixed
- **Only the file actually downloading reads as downloading.** The
  v0.13.14 "begun" test (any bytes on disk) was the wrong signal: a
  torrent's pieces can span file boundaries and an earlier window can
  leave bytes behind, so waiting files held a few megabytes while one
  file moved — and lit up green three-wide while the setting said one. A
  row is now active only while its byte count is actually rising (a gain
  in the last few seconds keeps it lit through the per-second jitter,
  and a fresh modal session makes no claim until the first event
  arrives); waiting rows keep their clock no matter what they hold.
- **The estimate counts what you asked for.** A torrent's size counts
  every file in the manifest, so the two unchecked episodes would have
  sat inside the estimate forever (24m on a torrent that finishes in
  19m). The remaining bytes now come from the wanted files' own
  unfetched bytes.

### Changed
- **The priority menu reads High / Normal / Low top to bottom** — High
  at the top, Normal the default in the middle.
- **Low is now clearly quieter than Normal** — the muted label on a
  grey-washed ground, a real step down from the plain control while
  still a full-strength, clickable dropdown (never the disabled look —
  Low is an active state, just a low priority).

### Added
- **The torrent files window now shows the estimated completion time**
  of the whole torrent in its header — remaining bytes over the
  currently measured speed, with the seed count beside it, updated live
  with every event. Hidden while there is nothing measurable to say
  (paused, stalled, done).

## [0.13.14] - 2026-12-27

### Fixed
- **The torrent files window now actually closes.** The real bug was CSS, not
  wiring: an author `display: flex` on the window outranked the browser's own
  closed-dialog `display: none`, so every close path — the ×, Done, Enter and
  Escape — flipped the closed flag while the window stayed painted on screen,
  swallowing every click in the app (the task-manager force-close was the only
  way out). The flex column now rides behind an `[open]` guard and every close
  path hides the window again.
- **Only the file actually moving reads as downloading now.** Every admitted
  file was marked an active download — with all-Normal priorities and no
  per-file cap the engine admits the whole manifest into the window at once,
  so every row lit up with the green arrow while one file moved. A row is
  active only while the window admits it AND it has begun (bytes on disk):
  one arrow, one striped bar, one wash; waiting files show the clock. The
  subtitle now counts "selected", not "downloading".
- **Sorting no longer breaks the column header.** The "Default sorting" chip
  shared the header's grid, so the moment it appeared it stole ~111px from the
  name column and dragged "Bandwidth priority" over the progress bars (its
  phantom seventh track had also been shifting every header 8px left of its
  column, and the Size header never sat over the size column at all). The
  header now rides the row grid's own six tracks; the reset chip rides the
  sort-status line under the list, where it can never move a column.
- **A finished file keeps the app's styled priority control** (disabled)
  instead of a bare native select.
- **Picking a priority no longer reshuffles an untouched file list.** A
  tier change used to write the standing identity order too, which flipped
  the view from the natural filename order to the raw manifest order. A
  priority pick now writes only the priorities; a real reorder (drag,
  Alt+arrows) is what writes an order.

### Changed
- **The priority dropdown speaks the app's own neutral design tokens** — no
  warm tint on the menu, the Normal option or the default control. Only the
  chosen tier carries a signal: High a mild red wash, Normal nothing, Low a
  muted label. The list reads Low / Normal / High top to bottom with Normal
  the default (the serialized values stay 0/1/2).
- **Done is slightly bigger** — the footer's own call-to-action scale, a step
  above the standard button.

## [0.13.13] - 2026-12-27

### Fixed
- **The torrent files window's close button and Done button now close the window.**
  The window's own header panel no longer swallows their clicks, and every close path —
  the ×, Done, Enter and Escape — now agrees. A belt-and-braces guard also flips the
  window-closed flag directly, in case a webview build ever ignores the standard close call.
- **The dropdown chevrons are now properly centered against their labels.** The shared
  dropdown style was missing from the main window (it only existed in the download
  window), so the chevron sat on the text baseline; the glyph itself is now symmetric too.
- **Reordering a torrent's files now actually saves** when the torrent has unchecked
  files. The save was being silently rejected by validation for partially-selected
  torrents; the order now lists every file exactly as the engine requires.

### Changed
- **"Files at a time" retired from the torrent files window** — Maximum simultaneous
  downloads is the one that matters. The torrent's own cap rides through every change
  untouched.
- **Picking Custom now reveals the number field and Apply inline**, on the same line
  right of the dropdown, not on the next one.
- **Medium is now Normal** (the priority wording): the tiers read Normal / High / Low,
  with a slight pastel tint — a tinge of red for High, orange for Normal, Low stays grey.
- **The files list is about 20% shorter** and scrolls more of the rows.
- The version number now shows in the sidebar next to SwiftDL+.

### Added
- **Sorting in the torrent files window.** The Files and size columns gain ↑/↓ sort
  handles; the natural filename order understands episodes (S01E01 before S01E10),
  plain numbers, roman numerals and spelled Greek names. Sorting never changes the
  download order — the drag stays the authority — and a Default sorting button brings
  the original view back.
- **The file downloading now is highlighted in the files window** — the same accent
  edge and wash the main list uses.

## [0.13.12] - 2026-12-26

### Fixed
- **The dropdown menus in the torrent files window now actually open.**
  They were rendering behind the window itself — the menu now opens on
  top of it, aligned under its button, and the chevron sits properly
  at the button's right edge. Clicks land the first time.
- **Drag and drop in the torrent files window now works.** The rows
  reorder when you press the handle, drag and release — the previous
  drag never started in the app's browser.
- **The download running right now is clearly marked in the list** —
  a soft green highlight and a green edge on its left, so the active
  download stands out at a glance.

### Changed
- **New installs download one file at a time by default.** The
  Maximum simultaneous downloads setting now starts at 1 (change it
  any time — 1 to 10, or per window in the torrent files modal).
- **The redundant dash line next to Bandwidth priority is gone**, and
  the header sits right above the priority dropdowns.
- **More breathing room from the edges** — the torrent files window,
  the download list and the header all gain wider insets.

## [0.13.11] - 2026-12-26

### Added
- **The New download window now tells you what a magnet link is before
  anyone shares it.** The moment the window opens, the link's own name
  sits in the title field and its identity — "Magnet link · the short
  hash · how many trackers" — sits under it, so you always know what
  you were trying to download, even while the peers are still being
  found. Until the details arrive, the Selected row honestly says
  "Resolving…" instead of a bare dash.

### Changed
- **The finding-peers wait now visibly moves.** The spinner keeps
  spinning even on systems that turn animations off (it is the one
  essential exception — a frozen ring reads as a dead search), and the
  wait line counts the seconds for you: "Finding peers who share it…
  12 s".
- **The Start download button becomes its own loading indicator while
  SwiftDL+ asks the peers for the file list:** a soft green sweep
  travels across the button until it resolves — never a fake percentage,
  because peer discovery has no knowable duration — then the button
  turns to the solid, clickable green and takes the focus.
- **The torrent files modal gets the app's own design language
  end to end.** Every dropdown is now SwiftDL+'s own styled control
  (the priority column reads Low / Medium / High under a visible
  "Bandwidth priority" header), every corner and inset follows the
  same spacing rhythm as the rest of the app, the per-file bar is
  the heavy striped progress bar (the downloading files crawl, the
  finished one rests solid green), and each file's line reads
  "350 MB · 10% (35.0 MB)" — the total, the percent and how much of
  it is already on disk; a file that hasn't started shows just its
  total. **Done** is now a proper green call to action and the box
  gains a close button in its top-right corner (Esc keeps working).
  The "how it works" paragraph gave way to three plain sentences —
  what simultaneous downloads mean, what Bandwidth priority means,
  and what the drag handle is for — so the dialog explains the
  result, not the mechanism.

### Fixed
- **A new download no longer flashes a 100% bar for a split second
  before starting from zero.** While a download's size is still unknown
  it shows no fill at all — the status text carries the state — and the
  moment the size is known the bar starts at a true 0% and climbs from
  there, never wider than the real progress. This holds on every
  progress surface (the row, the per-download window, the inspector)
  and under reduced-motion settings too, where the indeterminate band
  used to freeze as a full-width fill that read as 100%.
- **Drag-and-drop now works in the torrent files modal.** The rows were
  draggable on paper but the drag never landed: the modal was missing
  the drag-effect contract the main list sets (the browser could refuse
  the drop), and a live refresh could rebuild the file list mid-drag,
  pulling the row out from under the cursor. Both fixed — the drag
  carries a proper "move" effect and the list holds still until the
  drop settles. Alt+arrows keeps working as the keyboard path.

### Added
- **The Maximum simultaneous downloads control in the torrent files
  modal is now live.** The dropdown reads your real setting — the same
  one the Settings page's stepper edits — offers 1 through 5 plus
  Custom, and writes back through the same save path, so changing it
  here re-plans the queue just like changing it in Settings. Custom
  opens a number field (1–10) with an Apply button. On a completed
  torrent the control sits disabled, read-only like the rest of the
  modal.

## [0.13.10] - 2026-12-26

### Added
- **A torrent that carries many files — a TV season, a discography — is
  now a group of downloads you can manage as one.** Its download row
  wears a small stack badge and states its size in files ("8 of 10
  files"); clicking the row (or double-clicking, pressing Enter, or the
  item menu's Manage files) opens a files modal listing everything the
  magnet is downloading. Inside it each file has a priority — Low,
  Normal or High — and a drag grip to change the order, plus a "files
  at a time" cap: this is the uTorrent model, so marking episode 1 and
  2 High makes them finish first and watching starts while the rest
  arrive. The priorities are finishing order, honestly: SwiftDL cannot
  split speed between files, and the modal says so in plain words — it
  downloads in the order you set, one priority tier at a time.
- **Clear list now clears completed downloads with no confirmation.**
  The files stay on disk and anything not finished is untouched — the
  same removal it always did, minus the dialog. A new Settings → General
  toggle, "Confirm clearing completed", brings the confirm back.

## [0.13.9] - 2026-12-25

### Added
- **Download rows can now be dragged within — and between — the
  transferring and waiting parts of the list.** Waiting rows were already
  reorderable among themselves; now a transferring row can also be dropped
  into the waiting line — it pauses the way Pause does (its partial data
  is kept, never discarded) and lands in the waiting line at the dropped
  position, so the queue resumes it in its own order — and a waiting row
  can be dropped among the transferring rows, which seats it there and
  starts it now when a slot is free, or leaves it first in line with a
  "will download next" when the maximum simultaneous downloads is reached.
  A drop that crosses between the two parts labels what it means — "Move
  to queue — pauses download", "Start now" — so a status change is never a
  surprise; within the transferring part a move changes the display order
  only (concurrent transfers keep running), and within the waiting part
  the real start order changes as before. The drag handle and the menu's
  Move up / Move down follow their own part of the list, Alt+ArrowUp /
  Alt+ArrowDown moves the focused row, every completed move is announced
  politely to screen readers, and a row whose state changed mid-drag is
  refused with an honest note instead of a corrupted order. The new
  arrangement persists with the queue, like every reorder before it.
- **The New download dialog can hold a whole batch of links at once.**
  **Add another link** appends a new link row (already focused, up to
  50), and pasting a multi-line list of links into any row splits it
  across rows starting there — a 10-line paste becomes 10 rows, with the
  focus landing on the last one. With more than one row the dialog
  becomes a batch add: each row is validated on submit, a row that isn't
  a web, ftp or magnet link — or one that duplicates an earlier row
  ("Duplicate of row 3") — is flagged in red and nothing is added until
  it is fixed or removed, while the two standing buttons apply the
  dialog's existing Download / Download later choice to every valid row at
  once. Enter in a filled row adds the next row, Shift+Enter (or the
  Download button) submits, and every row but the last can be removed.
  With a single row the dialog behaves exactly as it always has — file
  details, category, folder, mirrors and checksum included.

### Changed
- **Pasting a link anywhere outside a text field now shows a small
  non-modal offer instead of opening the New download window.** Pasting
  one http(s) link — or several lines where every line is one — shows the
  URL (or "3 links detected") with a label: "Download link" when it
  points at a file (a common download extension or a known
  direct-download host like a GitHub releases/download link, Dropbox's
  direct host, Drive, SourceForge or MediaFire), plain "Link" otherwise —
  either way both actions are offered. **Download now** adds and starts
  the link(s) right away; **Download later** parks the batch in the
  queue's Download-later basket — the two choices the New download dialog
  itself offers, applied without opening it. Anything else stays
  completely silent: prose around a link, mixed text, magnet or ftp
  links (a possible future addition, honestly noted), an empty clipboard.
  Esc, clicking away, or the × closes the offer — it never dismisses
  itself — and the New download window stays one Ctrl N away for picking
  a folder, a category or a checksum.

## [0.13.8] - 2026-12-25

### Added
- **On-going and in-progress downloads can be cancelled right on the
  row.** Connecting, downloading, waiting-in-queue and paused rows now
  carry a fourth inline action button — Cancel, an X glyph immediately
  left of More — in the row's action slot. It rides the exact path the
  item menu's "Cancel download…" entry always rode: the "Cancel this
  download?" confirm that stops the transfer and deletes the partial
  data, so the one-hover shortcut never bypasses the safety dialog. The
  slot widens from 118px to 160px to hold the fourth button (4 × 34px +
  3 × 8px gaps) for every row — one geometry, the % column stays pinned
  at its 64px — while completed, failed and parked-in-Download-later
  rows keep their own unchanged button sets (a parked download is not
  on-going; their removal stays behind More).

## [0.13.7] - 2026-12-25

### Changed
- **The download rows' hover actions moved out of the floating pill and
  into the row itself.** The old pill — a small circle that floated over
  the row's right edge and covered the percentage while it showed — is
  retired with all of its code. Every row now reserves a fixed 118px
  action slot immediately left of the percentage column: three 34px
  icon buttons with the app's own styling, in the state's own set
  (Pause / Download later / More while transferring, Start now /
  Download later / More while waiting, Open file / Show in folder / More
  when completed, and so on), More always pinned at the slot's right
  edge. The percentage is never covered by anything again, nothing
  shifts on hover, long filenames ellipsize before the slot, and the
  buttons appear on hover, on keyboard focus and while their More menu
  is open — with tooltips after a short delay, the filename in every
  button's accessible name, and Menu / Shift+F10 opening More from the
  keyboard. Waiting rows also gain the deliberate Download-later
  action on the row itself (they park into the later list directly).

## [0.13.6] - 2026-12-24

### Changed
- **The speed graphs' gradient fill is now clearly visible.** The soft
  green fade under both speed graphs' curves sat at an opacity so low
  it read as no fill at all — the top of the fade is raised well past
  the old value with a mid-tone hold, so the area under the curve now
  reads as a real gradient across its whole height instead of
  vanishing into the background.
- **The details Speed graph's axis labels no longer clip at the top.**
  The highest y-axis label (e.g. "10.00 MB/s") used to run past the
  chart's top edge with its upper half cut off; the chart now reserves
  breathing room sized to the label itself above the top division, so
  every tick label sits fully inside the canvas.
- **Both speed graphs are taller.** The details Speed graph grows from
  56px to 84px (its usable plot band grows by more than half) and the
  sidebar Network card's graph from 34px to 44px — more visible detail
  in the same glanceable spots.

## [0.13.5] - 2026-12-24

### Changed
- **The network speed graphs are rebuilt — both of them, in one shared
  language.** The details panel's Speed graph and the compact Network
  card's sparkline now plot only real, time-stamped speed measurements
  over a genuinely moving 60-second window: every sample lands where its
  own arrival time puts it, old samples leave the left edge as the
  window advances, and nothing is ever invented, interpolated or frozen
  on screen. While a download is paused, finished or failed, its old
  samples age out and the graph settles to its quiet "no data yet"
  state — and at idle the card keeps its honest flat real baseline,
  with no fill and no marker.
- **The details Speed graph is now a labeled, inspectable chart** in the
  same 319×56 footprint. It grew real axes — y-tick labels in the app's
  own KB/s / MB/s units, time guides (60s ago / 45s / 30s / 15s / Now)
  and quiet hairline gridlines — with a y scale that is dynamic but
  calm: it expands the moment real speed would crowd the top, holds
  through ordinary fluctuation, and only contracts after the traffic
  has genuinely fallen away, so the axis never breathes with noise and
  the curve never clips. Hovering (or focusing the chart and using the
  arrow keys) picks the nearest REAL measured sample by time and draws
  a thin crosshair with a compact tooltip carrying that sample's exact
  speed and its own wall-clock timestamp; the tooltip flips sideways
  near the edges instead of spilling out or covering the axis labels,
  it disappears the moment the pointer leaves or the sample ages out,
  and a screen-reader label narrates the inspection while the Speed and
  Peak headers stay the always-readable truth. A small endpoint dot
  tracks the newest sample at "Now", and a restrained open ring marks
  the visible-window peak the "Peak" label states — **Peak follows the
  window**, stepping down as old spikes leave it instead of sitting at
  a long-gone high.
- **The compact Network card now speaks the same language** — the same
  crisp straight-segment curve and green gradient fill as the large
  chart, the same time-mapped window (short histories honestly occupy
  their true span near "Now" instead of stretching across the card),
  plus a subtle baseline and a small endpoint marker on the newest real
  sample — without the analytical density: no axes, no tick labels, no
  canvas text, the big number stays the information. The light and dark
  themes are tuned independently: the dark fill runs a step more
  transparent so the graphite surface stays clean instead of muddying.
  The accessibility split is unchanged — the card stays decorative
  (aria-hidden, no hover inspection), the details graph carries the
  inspection layer — sample memory stays bounded over the app's
  lifetime, and reduced-motion users get the same instant, motionless
  rendering everywhere.

## [0.13.4] - 2026-12-23

### Added
- **Clear list empties the finished work in one move.** A trash-glyph
  **Clear list** command joins the queue row's right edge: one confirm
  removes every completed download — all categories, whichever list is
  open. The dialog states the default plainly (the files stay on
  disk), keeps the "Also delete the file from disk" checkbox
  unchecked, and the button sits disabled while nothing is completed.

### Changed
- **The file's size now sits right under its name.** The total weight
  leads the metrics line in the same left-aligned column as the
  filename above it — the "imagex / 20kb" lockup — with the downloaded
  bytes as their own slot, folding away in the narrow window where the
  old size column used to hide, and the speed after them.
- **Idle sleeps.** While the queue rests, the green dot gives way to a
  grey "Z zz" glyph, so the quiet state reads as quiet; every other
  state keeps its own mark.
- **Running breathes.** While transfers actually move, the green dot
  pulses with a soft radiating ring — something IS being downloaded
  reads from across the room — and the pulse rests under reduced
  motion.
- **The queue commands read as buttons.** Start/Pause/Resume queue and
  Clear list beside them carry the app's own low-weight outline, so
  the group reads as outlined commands next to the filled New
  download; hover steps the outline one tone deeper.
- **The percentage and the remaining time sit together at the row's
  right edge.** "41%" with "(5m 25s remaining)" beneath it reads as
  one unit in the row's reserved slot; the old metrics-line ETA slot
  is retired, and the remaining time derives only from a real
  transfer — never a fabricated estimate.
- **The queue counts never read zero.** "Running - 3 active", never
  "Running - 3 active - 0 waiting" — the waiting segment appears only
  when something is actually waiting.

## [0.13.3] - 2026-12-22

### Added
- **Download later now states what is left, right on the item.** The
  sidebar's Download later entry carries its not-yet-downloaded weight
  as a red parenthetical — for example **Download later (20.2 GB)** —
  next to the unchanged item count, visible from any list. Items whose
  size isn't known show no parenthetical rather than an invented
  number, and the narrow sidebar hides it instead of clipping a
  half-readable weight.

### Changed
- **The Queue progress card tells you what remains, and got smaller.**
  The Download later sidebar card now shows a third figure —
  **Remaining**, the combined weight still to download (a 200 MB file
  with nothing on disk reads 200 MB remaining, not the 0 B the
  Downloaded row alone would say), alongside Queue downloads and
  Downloaded with the progress bar and percent. The card itself was
  compacted: the title row is gone and the rows, bar and padding are
  tighter, so it now holds three figures in less space than it used to
  hold two.
- **New downloads keep the size the Add dialog already fetched.** The
  check the dialog runs while you paste a link also learns the file's
  size; that number now travels into the download's record, so a
  Download later item can state its weight without the app fetching
  anything again. The real size still takes over the moment the
  transfer starts, exactly as before.

## [0.13.2] - 2026-12-22

### Changed
- **The row's big percentage stepped down to a calmer size.** The
  progress number that made the row its own billboard is now about 37%
  smaller — still the row's biggest, clearest number in the same
  state colors, right where it was, just no longer shouting. The %
  sign shrank with it, and it still never appears for finished
  downloads or unknown sizes.

### Added
- **Download later now states its weight in the sidebar.** Selecting
  the Download later list shows a Queue progress card above the
  Network card: the combined size of everything waiting (Queue
  downloads), how much of it is already on disk (Downloaded), and the
  percent those two make, with a slim progress bar — for example
  24.2 GB across the basket, 200 MB on disk, 0.8%. Items with an
  unknown size never invent a number (—), and the card hides when
  another list is selected or the basket is empty.

## [0.13.1] - 2026-12-22

### Added
- **The extension guide can be closed from its corner.** The window that
  walks you through adding the browser extension now has an always-visible
  **X** in its top-right corner — the same close every other dialog has.
  Escape, the **Done** button and the automatic close on connect all keep
  working.

### Changed
- **The download row's progress line is now a striped bar.** The thin
  hairline under a downloading file became an 8px rounded bar with the
  classic diagonal two-green stripes — the same treatment as the separate
  downloads window, at a middle scale — quietly crawling while the
  download runs and freezing in amber (paused), red (failed) or neutral
  grey (queued) when it isn't. The small number window's 12px bar and the
  details panel's compact bar keep their own sizes.
- **The row's percentage is the big number it deserves.** The progress
  percentage moved out of the name line and became the row's dominant
  right-hand figure — bold display digits about three times their old
  size with a smaller % sign, colored by state (green, amber, grey, red).
  It still never appears for finished downloads or when the size is
  unknown.
- **The green action buttons are softer and less flat.** New download,
  Download, Start download, Save, Resume, Open extension folder and
  friends now carry a subtle vertical gradient in a milder green, a thin
  darker edge and a soft drop shadow, with a slightly deeper step on
  hover — replacing the old flat, more saturated green. Every other
  button family keeps its flat style.

## [0.13.0] - 2026-12-22

### Added
- **Download later is the queue's own work now.** A download added with
  "Download later" — or moved there with the new per-download
  **Move to Download later** action (the row's action pill, the context
  menu and the bulk-selection menu, on transferring and paused downloads
  alike) — counts as waiting work: **Start queue** lights up for it and
  starts it, **Resume queue** releases it together with a paused queue,
  and the schedule opening (the "Start the queue at" time arriving, or
  the daily window opening) picks it up with the queue. A temporary
  pause stays what it always was — yours, protected, shown in In
  progress; the deliberate postpone is the move.
- A **Download later** view in the sidebar, between In progress and
  Completed: everything waiting its turn, postponed into the basket, or
  stopped by Pause queue while it holds. **In progress** now shows only
  what is actually transferring, plus downloads paused for the moment —
  the two views are the pause-vs-postpone weighting.

### Changed
- **Start queue no longer needs an empty queue.** It lights whenever
  there is waiting or Download-later work, even while other downloads
  run; the simultaneous-download limit still decides how many start.
- **Start download no longer releases a paused queue.** A download
  started with "Start download" begins right away even while the queue
  is held, but the paused queue and the work it holds stay paused —
  Resume queue releases them. (Before, starting any download silently
  un-paused the whole queue.)

## [0.12.0] - 2026-12-22

### Added
- The **scheduled shutdown now runs its full course safely**. At the
  moment you picked, SwiftDL+ pauses every download through the engine
  itself, waits for each one to acknowledge that its progress is saved,
  and only then warns you: an in-app countdown with the exact local time
  it will turn the computer off, a system notification, and two ways out —
  **Cancel shutdown** and **Postpone 10 minutes**. Cancelling releases
  only what the shutdown paused: a download you paused yourself stays
  paused, a queue you paused yourself stays held, and anything else
  resumes only as your schedule allows. Postponing moves the moment ten
  minutes out and lets work continue in the meantime. If a download
  cannot be paused safely, or the computer refuses the power request,
  nothing turns off — the downloads stay safely paused and the warning
  says exactly what went wrong.
- **When all downloads finish** now waits for a genuinely finished
  batch. Paused downloads block the action (a held download is not a
  finished one), and if anything failed, the action stops at a review
  gate listing the failures with the file names and reasons, and three
  explicit ways forward: **Retry failed**, **Remove failed**, or
  acknowledge them and **Shut down anyway** / **Sleep anyway** / **Close
  SwiftDL+ anyway**. Nothing fires on a timer, and simply closing the
  notice cancels the action rather than running it.
- Restarting SwiftDL+ with a scheduled shutdown whose time passed while
  it was closed no longer fires anything: the schedule is disarmed (the
  remembered time is kept, as always) and a notice says so.
- The main download list is now **one continuous list**: the
  Downloading / Queued / Paused / Failed / Completed section headings
  are gone, and every row carries its state in its own treatment —
  the progress bar, speed and ETA while downloading, the amber pause
  bars, the quieter completed rows — with currently running work at
  the top and the waiting line right behind it in the exact order the
  queue will start it.
- Waiting downloads can now be **reordered right in the list**: drag a
  waiting row by the six-dot grip that appears on hover or keyboard
  focus (a green line marks where it will land), or use the new
  **Move up** / **Move down** entries in the row's menu. The grip is a
  real button: focus it and the arrow keys move the row, Enter opens
  the same menu. **Download next** stays as the move-to-front action.
  Every one of these paths rides the same scheduler operation, which
  refuses anything that is not waiting any more — a download that
  started while you were dragging simply keeps its place and the list
  tells you so — and the new order is saved with the queue, so it
  survives restarting SwiftDL.
- Waiting rows show their real place in line, `Queued · #N`, computed
  from the queue's own order — never from the visible list, so a
  search, a category view or a smaller window never renumbers the
  queue.
- The main toolbar now carries the four queue commands: **New download**,
  **Start queue**, **Pause queue** and **Resume queue**, with the
  aggregate queue state beside them — `Running · 2 active · 5 waiting`,
  `Paused · 0 active · 5 waiting`, `Scheduled · starts at 22:00` or
  `Idle`. Running reads green, Paused amber, Scheduled shows a clock with
  the next start time, and the counts come from the real queue, not the
  visible rows. All three queue commands stay visible at every window
  size and disable themselves when they cannot act; on narrow windows
  they become icon-only with tooltips and accessible names, and the
  header wraps to two levels instead of clipping. The command palette
  (Ctrl K) gains Start queue, Pause queue and Resume queue.
- Pausing the queue now reports a partial failure honestly: if a
  transfer fails to pause, a notice states how many of them did pause
  (for example "6 of 7 transfers paused, 1 failed").
- The toolbar's status changes are announced politely to screen readers
  (the state word alone, without narrating every count tick), and each
  command carries a tooltip that also names the next scheduled start
  time when the schedule is what holds the queue back.
- Settings → Queue gained a separate **scheduled shutdown** setting:
  turn on **Shut down computer at** and pick a local date and time. It
  is kept apart from **When all downloads finish** — one fires at a
  moment you choose, the other when the last download finishes — and
  turning the switch off remembers the moment for next time. Saving
  with the switch on but no time (or a time already past) is refused
  with a clear message instead of quietly storing a shutdown that can
  never happen.

### Changed
- Settings → Queue is reorganized around the queue's own priorities:
  **Maximum simultaneous downloads** is now the primary setting, stated
  as the one ceiling across every queue, with the named-queues editor
  right under it saying outright that a queue's limit can only lower
  that maximum for its own downloads, never raise it. **Connections
  per download** moves to its own group at the end with a note that it
  is how many pieces one download splits into — separate from how many
  downloads run at once. **Start queue at** and the **daily download
  window** are unchanged.
- Settings → Queue now explains that waiting downloads are reordered
  right in the main list (drag a row by its grip, or use Move up /
  Move down in its menu), with a **Show the main list** link that
  closes Settings and takes you there — Settings holds no second
  order editor.
- The "Clear" button that sat on the Completed section heading is
  retired with the headings themselves: removing finished downloads
  stays available per row (the context menu's Remove, or select rows
  and press Del) — nothing else about the completed rows changes.
- The header's view-scoped "Pause all" / "Resume all" buttons are
  retired, replaced by the always-visible queue commands; pausing or
  resuming every download individually remains available in the command
  palette, the selection menu and each row's actions.
- The queue engine gains authoritative global queue commands — Pause
  queue, Resume queue and Start queue — behind the app's command
  surface. A pause made by Pause queue now persists across restarts:
  after reopening SwiftDL, the queue stays held until you resume it. A
  download that was active when the queue was paused returns to
  waiting on Resume queue, while downloads you paused yourself stay
  paused; the queue's waiting order never changes through any of it.
  The schedule (Start queue at, the daily download window) and the
  simultaneous-downloads limit still decide what may actually start —
  Resume queue on a closed window leaves everything Scheduled rather
  than silently running.
- An explicit Start download in the New download window now releases
  the global hold and lets the held work return to waiting; Download
  later keeps the hold. Your own per-download pauses are never resumed
  by any of the queue commands.
- The simultaneous-downloads limit is now pinned by tests as one
  global ceiling across every named queue: a named queue's own cap can
  only lower what it starts, never raise the total, and lowering the
  limit lets running downloads finish instead of interrupting them.

### Fixed
- Saving Settings with a Queue-tab mistake (a half-filled daily window,
  an unreadable named-queues line, or a scheduled shutdown armed with
  no time) now keeps you on the Queue tab with the message and the
  offending field — it used to jump to the Speed tab, a leftover from
  before these settings moved to Queue.

## [0.11.0] - 2026-12-20

### Added
- Settings → About gained a "View on GitHub" button that opens this fork's
  page — source code, issues and releases — in your default browser.
- File types gains a Torrents category. Magnet links and .torrent
  downloads can now be turned off like every other group: the
  extension stops taking magnet link clicks, the clipboard stops
  offering them and the browser keeps .torrent downloads itself.

### Changed
- Settings gains a Queue tab. Connections per download, Simultaneous
  downloads, Named queues and the queue-timing card (When all
  downloads finish, Start the queue at, Daily download window) move
  out of Speed, which now holds the speed limit and network rows.
  Nothing about the values or behavior changes — the controls are the
  same ones in a place of their own.

## [0.10.1] - 2026-12-20

### Changed
- The empty dashboard's first-run hero reads quieter: the outline
  illustration sits at half strength, and the "New download" button is
  20% smaller on every dimension (44 → 35px tall) while keeping its
  green primary look.

## [0.10.0] - 2026-12-19

### Added
- Check for updates from Settings → General → Updates: the button clears a
  skipped version and reports up to date, available or the check's error.
  Automatic checks can be turned off, run every 1, 6, 12 or 24 hours as
  you choose, and the skipped version is kept in settings.json (an older
  build's localStorage skip moves there once on start).

### Changed
- The update banner is quieter and the install flow harder: late progress
  events only light the banner while an install is in flight, verifying and
  starting show their own text with the ticking percent kept out of the
  screen-reader live region, a failed update banner can be dismissed, and
  without an in-place install the banner opens the release page directly
  instead of pretending to download. A failed download's temp file is
  deleted even on Windows, and the installer URL check parses the host and
  path rather than trusting a prefix.

## [0.9.13] - 2026-12-19

### Changed
- Installing an update from the banner now runs through the re-checked
  release instead of a URL the page held: the installer streams to a unique
  temp file while its SHA256 is computed, and it only runs after both the
  size and the digest match the ones GitHub publishes with the asset. The
  banner follows the install phase by phase — downloading with a progress
  bar (indeterminate when the size is unknown), then verifying, then
  starting — one install can run at a time, and a failed install offers
  Retry and Open release page right in the banner.

### Security
- Update downloads are verified against the release's SHA256 digest before
  anything runs; a truncated, corrupted or digest-less installer is deleted,
  never executed. The update check, the download allowlist and the release
  page all point at this repository's releases — never the original
  SwiftDL repo the code was forked from.

### Fixed
- The update banner's action row (and the categories footer's links) no
  longer wrap onto a second line on narrow windows.

## [0.9.12] - 2026-12-19

### Fixed
- Right-clicking a magnet link (or an ftp:// one) in the browser now sends
  it to SwiftDL through the extension's context menu, like a left-click on
  a magnet link already did — previously it only flashed a red "!" on the
  extension icon. The menu, and the popup's "Download with SwiftDL anyway"
  path, now accept the same four link kinds the app itself takes: http,
  https, ftp and magnet.
- The local JSON-RPC API (`swiftdl.download`, the Remote-control page's
  hand-off route) accepts ftp and magnet handovers too, and trims stray
  whitespace around the URL before validating it — the native messaging
  path and aria2.addUri already took all four link kinds.
- Extensionless media links (such as CDN video URLs whose last path
  segment carries no `.ext`) now get a sensible file extension: the probe
  reads the content type — or, for generic `application/octet-stream`
  answers, a `mime_type=`/`mime`/`content-type` query hint — and appends
  the matching `.mp4`, `.webm`, `.mp3` and so on, so the filename, the
  row's extension chip and the category folder (Video, Music, …) are no
  longer blank or dumped into Other. The grabbed-media fallback names in
  the page button and the popup learn the same mime-to-extension map, so
  quicktime/mkv/avi/flv/wmv/mpeg/mp3/m4a handovers keep their extensions.

## [0.9.11] - 2026-12-19

### Changed
- The first-run empty dashboard is redesigned into an inviting hero
  (UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §4, Session 20): the owner's
  outline illustration replaces the generic tile under "No downloads
  yet" (a 150px-wide art that follows the app theme — including the
  "system" preference — through the same rule every other theme asset
  uses), the "New download" call-to-action grows into the one oversized
  button in the app (44px tall with 20px padding, 12px corners, a 15px
  label, an 18px icon and a keyboard hint scaled to match — about 1.5×
  its pre-Session-19 footprint, while keeping the solid kit green, the
  subtle shadow and every other button on the Session-19 scale), and
  "Get the browser extension" steps down from a full button to a quiet
  borderless text link (accent green, hover underline) that opens the
  same setup guide.

### Fixed
- The browser-extension pitch no longer appears on the empty dashboard
  once any browser extension is connected: the user has it handled, and
  Settings → Browser remains the place to manage it. The empty state
  re-renders the moment the connection status resolves after startup,
  and hiding the pitch leaves no layout hole — the call-to-action
  centers alone. The no-results and per-view empty states, the search
  glyph and the onboarding banner are unchanged.

## [0.9.10] - 2026-12-19

### Changed
- Every button in the app is rounder and more spacious, applied as one
  system (UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §3, Session 19): a single
  radius ladder — small buttons and square tool buttons at 9px, regular
  buttons at 10px, the per-download window's footer actions at 11px,
  window controls and the window-bar buttons at 8px — with taller,
  more generous buttons throughout (the standard button grows from
  30px to 32px tall with 16px side padding, the small Settings-row
  buttons from 28px to 30px with 13px padding, the per-download
  footer actions from 40px to 42px with 20-24px padding, the
  per-download form-row buttons from 32px to 34px). The header search
  field pairs with the rounder header buttons (+2px radius), and its
  inner clear control keeps the system's proportions. Icon buttons
  stay square, focus rings follow each button's own radius, and the
  deliberately excluded idioms (row-action circles, chips, nav items,
  menu items, kbd, segmented controls, window-control sizes) keep
  their geometry. The striped progress bar and the token palette are
  untouched.

## [0.9.9] - 2026-12-18

### Changed
- The per-download window's striped progress bar is sharpened to the
  owner's 0.9.8 real-machine review: the two greens sit one more small
  step closer together (a slightly calmer contrast between the deep
  emerald and the bright mint), and the soft blur ramps between the
  stripes are retired for crisp anti-aliased hairline edges — each
  stripe boundary now crosses as a sharp line (about 2px of blend)
  rather than a smeared gradient band, with no jagged stair-stepping,
  so the diagonal lines read clean and sharp at the unchanged 30
  degree angle. The stripe geometry, crawl speed and every state
  treatment (paused amber, failed red, queued, completed,
  indeterminate) are unchanged.

## [0.9.8] - 2026-12-17

### Changed
- The per-download window's striped progress bar is softened to the
  owner's 0.9.7 real-machine review: the two greens are drawn back
  together — a calmer contrast between the deep emerald and the
  bright mint, roughly midway between the previous two calibration
  steps — and each stripe boundary is now drawn as a short soft
  gradient ramp instead of a hard edge, so the diagonal lines render
  smooth and gently blended rather than jagged. The stripe angle,
  width, crawl speed and every state treatment (paused amber,
  failed red, queued, completed, indeterminate) are unchanged.

## [0.9.7] - 2026-12-17

### Changed
- The per-download window's striped progress bar is recalibrated to
  the owner's 0.9.6 real-machine reviews (Sessions 15.1 and 16.1):
  the stripes are wider and more classic — moderate diagonal bands
  rising at 30 degrees from horizontal (up from the very shallow 15
  degrees), each about 20px wide along the bar and spanning the
  bar's full height — and the two greens are strongly contrasted: a
  deep dark emerald alternating with a bright mint green, the pair
  pushed apart so the bright band reads distinctly brighter and the
  dark band distinctly darker (more than double the previous
  contrast), while the bar still reads as one clearly striped
  emerald fill crawling seamlessly one 40px period per second.
  Paused amber and failed red carry the same geometry, frozen; the
  track, the completed, queued and indeterminate treatments, and
  the reduced-motion behavior are unchanged.

## [0.9.6] - 2026-12-17

### Changed
- The per-download window's striped progress bar is calibrated to the
  owner's reference picture (Session 14.1): the stripes are now broad and
  shallow — wide diagonal bands rising at a gentle 15 degrees, each
  reading about 16px along the bar (up from the steep 45-degree slivers)
  — and the two greens sit one more small step closer in contrast (the
  deep emerald #168C50 fill alternating with the quieter mid green
  #1F9959), so the bar reads as one calm emerald with a broad, subtle
  stripe surface crawling seamlessly one 32px period per second. The
  track behind the bar is now a neutral, low-key grey rail in both
  themes instead of the single dark graphite well: light mode gets a
  quiet neutral grey (the old bar read too dark and too contrasty on
  the light card) and dark mode a clearly visible softer grey.
  Paused amber and failed red carry the same broad shallow geometry,
  frozen; completed, queued and the indeterminate (unknown-size) band
  keep their existing treatments. The fill width stays bound to the
  real download progress alone, and machines with system animations
  off see the broad stripe pattern as a static fill.
- The per-download window's Cancel download confirmation now shows a
  standard vibrant red (#DC2626, the same token in both themes) instead
  of the muted brick/salmon tone, and the Pause button carries a pause
  icon beside its label (Session 14.1).

## [0.9.5] - 2026-12-17

### Changed
- The per-download window's progress bar is now the classic striped
  bar (the owner's approved striped concept, Session 12.1): a
  saturated emerald fill with clearly visible brighter diagonal
  stripes that crawl continuously while a download is active —
  classic macOS progress energy from the stripes themselves. The
  previous living-bar treatment (the organic wave, the travelling
  reflection and the glow) is retired for this component: the fill
  carries no glow at all, only a restrained static sheen. Paused
  downloads show the same stripe pattern frozen in amber, failed
  ones in red; completed and queued keep their existing treatments,
  and the indeterminate (unknown-size) band keeps its clean flat
  travelling-band idiom. The fill width remains bound exclusively
  to the real download progress — only the stripe pattern moves —
  and machines with system animations off see the same striped fill
  as a static pattern.

## [0.9.4] - 2026-12-16

### Fixed
- On machines with system animations turned off (for example Windows
  "Animation effects" disabled, or some remote-desktop sessions), the
  per-download window's progress bar lost its glow along with its
  motion and read as a flat, lifeless pill — the very "old progress
  bar look" reported from a real machine running v0.9.3. The
  reduced-motion guard now stops only what actually moves: the wave
  still parks (its organic texture stays, frozen) and the travelling
  reflection still goes, while the glow, the layered emerald fill and
  the mint endpoint remain — they are lighting, not movement. A
  machine with animations off now shows the full character of the
  living bar, frozen mid-wave; every animation still honours the
  system setting.

## [0.9.3] - 2026-12-16

### Changed
- The per-download window's progress bar is now the living bar v2
  (the owner's approved v2 concept, Session 11.3): a more saturated
  emerald fill — the mint gloss confined to a narrow top rim, the
  body reading emerald first — with a clearly visible organic wave
  flowing through the filled region (the 14s crawl of the first
  living bar became a 3.6s loop, so it finally reads as motion), a
  soft travelling reflection, a real but narrow glow and a controlled
  mint leading edge. The track is the same recessed graphite in both
  themes. A download waiting in the queue now shows its own neutral
  grey bar instead of paused amber. As before, the fill width and the
  percent come from the download engine alone — the wave, reflection
  and glow are clipped inside the real filled region and never imply
  extra progress; a stalled download keeps its numbers while the light
  keeps moving; paused amber and failed red stay static, and the
  motion layers park under reduced motion.

### Fixed
- The per-download window can no longer be squeezed into a broken
  layout: it now carries a 520px minimum width (and a 360px minimum
  height), so on desktops where a window manager resizes windows even
  against the no-resize setting, every footer button stays inside the
  card. The floor sits below the window's normal 560px width, so
  nothing changes in normal use. (The 11.3 QA pass had caught the
  progress footer's Pause button overflowing the card's edge when the
  window was manually narrowed to 360px; the window's widest footer —
  the New download dialog's "Download later / Cancel / Start
  download" row — needs 491px, which the new floor covers with
  cross-platform font margin.)

## [0.9.2] - 2026-12-15

### Added
- The per-download window's progress bar is now a living bar (the
  owner-approved concept direction, Session 11.1): a recessed graphite
  track, a layered emerald fill — bright mint rim, rich body, glass floor —
  with a smooth organic wave and a soft reflection continuously moving
  inside the filled region while a download runs, and a restrained green
  glow hugging the fill. Classic macOS Aqua life with modern SwiftDL+
  restraint: the wave stays clipped to the real filled region and the
  fill width keeps coming from the download engine alone, so the motion
  never implies extra progress; a stalled download keeps its numbers
  while the light keeps moving. Paused holds a static, softly shaded
  amber fill and failed a static red, both motionless; completed keeps
  its green. Both themes, and the motion layers park (with the fill's
  depth retained) under reduced motion. The main list and inspector
  bars keep their own frozen scale and treatment.

### Changed
- Per-file-format icons are neutral now (the owner's dark-mode review,
  Session 11.2): dark mode had them orange and the owner asked for "a
  muted color, like lighter grey on the dark background" — neutral and
  lowkey, not orange or any other colour. Every per-format mark now
  renders its surface's own muted token — the sidebar Types glyphs,
  the list-row tiles, the per-download window's header glyph, the
  inspector glyph, the composer tile, Settings → File types rows and
  Settings → Categories, where the colour dot became the category's own
  glyph so both Settings sections read one language. The category
  colour system itself is retired (DECISIONS #39) — the Cat model drops
  color/tone and the tint plumbing is deleted app-wide — while the
  glyph shapes, the engine, the progress bars and all state colours are
  untouched, and an active sidebar category steps up to the regular
  text colour like every other nav item.

## [0.9.1] - 2026-12-15

### Fixed
- The per-download progress window's bar is now a chunky, IDM-style bar
  (12px, up from the 6px hairline the shared bar style used) with the
  percent reading larger above it — the owner's real-machine pass on the
  v0.9.0 build found the thin bar undersized for the window whose whole
  job is showing one download's progress. The main list and inspector
  bars keep their own finer scale.
- Settings now always has a visible way to close it: an X on every tab,
  and the tabs with nothing to save (About; Browser before the store
  listing) swap Cancel/Save for a footer Close button instead of hiding
  the footer entirely — the v0.9.0 pass found those tabs left Escape as
  the only way out. The X and Close behave exactly like Cancel: unsaved
  edits and the unsaved theme preview are discarded.

## [0.9.0] - 2026-12-15

### Added
- The final notification sounds (Session 9.2, NOTIFICATIONS-SPEC §7 /
  ASSET-HANDOFF Bundle B): five original, short, restrained cues —
  started, paused, resumed, completed, failed — delivered as canonical
  48 kHz mono 16-bit PCM WAVs and integrated exactly as delivered
  (validated per the asset contract: every manifest measurement
  independently re-measured). The files ship through the app's bundled
  resources (resource_dir()/sounds) with the source tree as the dev-run
  fallback, so the 9.1 service now plays the real cues through the OS
  audio stack instead of resolving nothing. Completion and failure
  remain the news; per-OS audibility is the owner's acceptance check on
  real machines.
- Sound playback infrastructure for download events (Session 9.1,
  NOTIFICATIONS-SPEC §5/§6): a native sound service in the Rust layer
  — played through the OS audio stack (WASAPI/CoreAudio/ALSA via
  rodio/CPAL), never through the app's WebView, so a cue still works
  while the window is closed to the tray — rides the same authoritative
  download-event stream as the desktop notifications (real transitions
  only, deduplicated, nothing replayed on a reopened page) and maps the
  five events to five bundled sound files by name. The "Notification
  sounds" switch now actually gates playback, on its own: sounds play
  with desktop notifications off, and stay silent with sounds off and
  notifications on. Rapid events never pile up — one sound at a time,
  with completion and failure taking priority over start/pause/resume
  and a burst of the same cue playing once. (Session 9.2 then
  integrated the final delivered files — see above; this entry's
  "until they do" boundary was the honest 9.1 state, superseded by
  the delivered integration.)
- Desktop notifications for the five download events (Session 8.2,
  NOTIFICATIONS-SPEC §3/§4): started, paused, resumed, completed and
  failed each fire once on the real state transition — a download
  actually entering active transfer, an intentional pause, a paused
  download actually returning to transfer, a completion, a failure (a
  retried download that fails again is a new event) — never on every
  progress update, never twice for the same episode, and never for
  downloads merely restored at startup. Failed notifications add a
  short safe reason when one is known (a fixed phrase like "The site
  refused the download (403)."); the raw error, with its links, cookies
  and tokens, never reaches a notification. Clicking one opens the app
  at that download's detail. The Desktop notifications switch governs
  these and every other notification the app shows (unpack results,
  the refreshed-link notice, the all-downloads-finished notice) — each
  still works exactly as before while the switch is on.
- A simple Notifications section in Settings (Session 8.1, spec §12 /
  NOTIFICATIONS-SPEC §1): two global, independent switches — **Desktop
  notifications** (the "notify me when a download finishes" preference,
  moved out of General into its own tabbed section) and **Notification
  sounds** (a new `notifySounds` preference persisted through the existing
  Settings model — no new storage keys, no per-event matrix). Each switch
  works on its own: sounds can be off while OS notifications still appear
  silently, and sounds can be on while OS notifications are off. Turning
  desktop notifications on asks your computer for permission in that
  moment — never at launch — and a denial is respected: the preference
  stays, the OS simply stays quiet until it is allowed again. The sounds
  preference stores the setting; the event wiring and audio assets
  arrive with later phases.
- State-aware context menus with safe keyboard/touch access for every menu
  surface (Session 7.1, spec §11): the item menu gains the missing
  **View details** entry (it selects the row, which opens the inspector —
  the detail surface built in 3.2), the multi-selection menu now gates
  Pause and Resume on what the selection can actually run (the 2.2 state
  matrix extended to menus: Pause N needs an active item in the selection,
  Resume N a paused or failed one — an all-completed selection shows Pause
  muted, exactly as a single completed item does), and every menu — item,
  multi-selection and the network speed-limit chip — now takes keyboard
  focus when it opens (first enabled entry), walks its enabled entries
  with the arrow keys/Home/End, and hands focus back to whatever opened it
  on Esc or on activating an entry (the row's More pill, the inspector's
  More button, the limit chip). The hover pills' tab-stop path, the row
  keyboard shortcuts and all shipped menu entries are unchanged and were
  re-verified live.
- Purposeful empty states for every view (Session 6.2): a fresh app
  keeps the onboarding state ("No downloads yet" with New download and
  Get the browser extension), and each now-empty view explains itself
  with concise copy — "Nothing in progress" (whose text teaches what
  the view holds: downloading, queued and paused), "No completed
  downloads", "No failed downloads" (deliberately no action — nothing
  to add helps a failure view), and "No <category> downloads" with the
  file-type explanation — offering New download exactly where adding
  fills the view. The search no-results state from 5.2 is unchanged
  and stays visually distinct, and the generic "Nothing here"
  placeholder title is retired. Every state derives only from the real
  list model and clears within one backend tick after an add or
  remove (verified at 117 ms / 129 ms on the mock).
- Production SwiftDL+ application icon (owner-supplied Bundle A,
  `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip`): the vector source now lives at
  `app/icon.svg` and `app/ui/public/logo.svg`, and every export in the
  Tauri pipeline (`app/src-tauri/icons/`: 32/64/128/128@2x PNG, icon.png,
  icon.ico, icon.icns, and the Windows Store square set + StoreLogo) is
  the new mark — four rounded vertical strokes over the original
  downward chevron with horizontal emerald/mint motion trails entering
  from the left. Two pipeline exports the bundle does not ship were
  generated from its 1024-px master with the bundle's own downscale
  method: `icons/64x64.png` and `icons/icon.png` (512, from the bundle's
  512 export); `StoreLogo.png` maps the bundle's Square50x50Logo export.
  The bundle's editable sources and manifest are preserved under
  `assets/swiftdl-plus/branding-v1/`. Bundle IDs, `productName`, registry
  keys and every internal identifier are unchanged — this is an asset
  swap, not an identity change.

### Changed
- Accessibility, contrast and quiet-performance polish (Session 10.2,
  recorded at handoff): every quiet small-text use now meets 4.5:1 on
  its real surface in both themes (the light secondary text ramp was
  retuned — timestamps, counts and labels moved off the faintest step
  onto the darker one; the light amber and red status colors were
  deepened; the dark error red was lifted), switch OFF tracks are now
  clearly visible against their cards (previously near-invisible at
  1.4:1, now over 3:1) with the ON state's green untouched,
  `prefers-reduced-motion` now stills every entrance, toast, menu,
  spinner and progress-fill transition (not just the progress bars),
  and a window hidden to the tray stops re-rendering its invisible UI
  entirely (it repaints once when shown again — a measured ~12
  paints/second to zero) while downloads, events and sounds continue
  untouched. At the minimum window width with the details panel open,
  filenames no longer collapse to zero width: narrow windows switch to
  the compact row layout with a 64-px filename floor.
- The download-category icon family is now the production set from the
  same bundle: one 24×24 glyph per category (Video, Music, Programs,
  Compressed, Documents, Images, Other) drawn at the bundle's designed
  1.8 stroke, replacing the interim two-tone charcoal+sage family and its
  separate 16 px variants. Each category site tints its glyph with the
  bundle's category colour through the app's `--c` custom property —
  sidebar Types items, download-row tiles, view headers, the inspector,
  the New Download composer and confirm-window tiles, the command palette,
  the Settings file-type groups and the Settings category dots all follow
  one palette (Video `#9B78E8`, Music `#D96AA8`, Programs `#4F91E8`,
  Compressed `#D9A441`, Documents `#43B99A`, Images `#E58A55`, Other
  `#9299A3`). Row tiles keep their neutral background with only the glyph
  tinted; the composer tile returns to the app's original
  category-tinted tile treatment. The category model itself (the seven
  categories and their classification) is unchanged.

## [0.8.0] - 2026-12-11

### Changed
- New visual identity across the app (docs/ui-refresh): a warm mineral light
  theme (stone surfaces `#F2F1EB`–`#FAF9F4`, graphite text) replaces the
  cool white-on-grey, and the dark theme switches from near-black navy to
  comfortable neutral graphite (`#242424` background, `#282828` sidebar,
  `#303030` cards and dialogs, `#383838` raised surfaces) with no green or
  blue cast. Theme switching and the system-follows behaviour are unchanged.
- Every primary action, including `Start download`, is now the same green
  (`#26834F`, white label) in both themes, with a distinct hover step; small
  accent text and focus rings use a legible green tuned per theme
  (`--accent-text`) so links and outlines stay readable on graphite.
- The New download window was rebuilt around clear groups with generous
  spacing (560 px wide, 42 px rows, 40 px controls): file identity (category
  tile, name, source), Address, size with resumability and connection
  information, an editable Category selector, and Save to with Change.
  `Mirrors` and `SHA-256` moved behind a collapsed-by-default `Advanced
  options` disclosure (chevron, `Mirrors and checksum` hint, aria-expanded
  wiring) — expanding and collapsing keeps typed values, and Enter on the
  disclosure or category dropdown no longer starts the download.
- The five supplied category icons (Videos, Documents, Compressed, Pictures,
  Other) were recreated as clean two-tone SVGs (charcoal strokes with a
  sage-green detail, theme-aware through `--icon-acc`) used in the sidebar,
  command palette, header, inspector, New download windows, the composer and
  Settings → File types; Music and Programs keep their existing icons and
  colours, and category colour dots in lists are unchanged.
- Music and Programs join the two-tone category icon family: a beamed note
  (sage noteheads and beam on charcoal stems) and an app window with two
  sage tiles, in the same rounded box as Videos/Pictures, at both the
  regular and 16 px sizes — so all seven categories now render two-tone
  everywhere, while the category colour dots in lists are unchanged.
- The page-based category icons (Documents, Compressed, Other) get
  simplified 16 px variants at the small render sites (sidebar, palette,
  header, Settings → File types): a bigger fold flap so the sage wedge
  still reads at 16 px, and no zipper dashes on the archive page (the
  three dashes become noise at that size). The 19–32 px sites keep the full
  detail.
- The Settings → General theme row's description now wraps to two full
  lines instead of being cut off mid-sentence by an ellipsis; other rows
  keep the single-line ellipsis for long dynamic values such as paths.
- The main window's composer (New download from the toolbar) is 680 px wide:
  its footer's `Download` button was clipped by ~18 px at 640 px (a
  pre-existing overflow, verified against the previous release).

### Added
- `tools/test_download_dialog.cjs`: a source contract that fails the build if
  anything but Mirrors and SHA-256 is hidden behind Advanced options, or if
  the always-visible fields, the green primary action, the graphite dark
  palette or the category icon mapping regress. Runs in `npm run check`
  and CI.

## [0.7.0] - 2026-12-10

### Added
- Choose which file types SwiftDL takes over from the browser: five groups
  (Videos, Documents, Compressed, Pictures, Others), each with its own
  switch in the extension popup. A group off means the browser keeps those
  downloads itself; the popup shows a "kept by browser" row with a one-click
  "Download with SwiftDL anyway", and video download buttons on players
  follow the Videos toggle with a clear off-state. The master switch and
  Alt-click still override everything.
- Edit each group's list of file types in the app's new Settings → File
  types tab: turn groups on or off, add or remove extensions (an extension
  belongs to one group), reset to the defaults, and see what is off. The
  clipboard offer and the "Find files on a page" list follow the same
  groups: a link whose group is off shows "browser keeps" instead. The
  panel is fully keyboard-navigable: focus stays on the switch you just
  toggled or the chip you just removed, and every control is labelled for
  screen readers.
- The two stores now sync: changes made in the app reach the popup the next
  time it checks the connection or a download is handed over, and the popup's
  toggles write straight through to the app (through its local API or the
  helper), with an edit made while SwiftDL is closed syncing at the next
  check. A master "Take over downloads" switch joins both surfaces — off,
  it stops browser downloads *and* video grabs — and "Manage in SwiftDL"
  in the popup opens the app's Settings on the File types tab.

## [0.6.5] - 2026-12-05

### Added
- Check the browser extension's connection and see whether the last handoff reached SwiftDL or returned to the browser.
- Publish SHA-256 checksums for release assets.
- Filter files found on a page by name or address and see how many are selected.
- Set a daily time window for starting queued downloads.
- Create named download queues with their own concurrency limits.
- Restart errored file downloads from scratch with **Start over** when saved progress cannot be resumed.

### Fixed
- Reject incorrect byte ranges and preserve partial downloads when saved progress no longer matches the file, the server stops supporting resume, or the destination becomes occupied.

### Changed
- Drag the video download button out of the way when it covers a site control (#31).

## [0.6.2] - 2026-12-01

### Fixed
- With "Ask where to save each file" on, Chrome, Edge, Brave and other
  Chromium browsers showed their Save As box next to SwiftDL's window. The
  extension now takes the download before the browser shows that box.
- Firefox, set to ask where to save files, showed its save box too. The
  add-on now stops a file's response as it arrives and hands it to SwiftDL,
  so the box never opens and the page you were on stays put.

## [0.6.1] - 2026-11-30

### Fixed
- The app froze on every "Start download" in 0.6.0, on all systems (#32).

## [0.6.0] - 2026-11-29

### Added
- **Connect an AI assistant** (Settings → Browser): SwiftDL is an MCP server,
  so Claude and other assistants can add downloads ("download this video as
  audio") and check, pause and resume them. Settings shows the line to paste
  into Claude Code and the config for Claude Desktop. Videos added this way
  start at once at the quality asked for, without a window.
- **Connect your phone** (Settings → Browser): one button turns on the
  connection and shows a QR code. Scan it on the same Wi-Fi and the phone
  opens SwiftDL's remote page already signed in: send links to the PC, and
  follow, pause and resume downloads.
- **Video extras** (Settings → General): subtitles in the languages you list,
  embedded in the video; SponsorBlock, to mark sponsor reads as chapters or
  cut them out; and the title, channel, chapters and thumbnail saved into the
  file (on by default). They're added after the video is downloaded, so a
  problem with one never fails the download.
- **Expired links continue automatically.** When a paused or failed download's
  link has expired, clicking the download on the website again continues it
  from where it stopped, with the new link and the browser's fresh cookies,
  instead of starting a new download. It only does this when the new link is
  the same file: the same size and server version (ETag or Last-Modified), or,
  without those, also the same name. A download that fails because its link
  expired now says so, and says what to do.
- **Edit the categories** (#30): Settings → General → Categories sets each
  category's folder (a name inside the download folder, a full path anywhere,
  or empty for the download folder itself) and its file types. Typing a file
  type into one category takes it out of the others.

## [0.5.2] - 2026-11-29

### Fixed
- **The update banner's buttons didn't respond when the download list was
  empty** (#20). The empty-list message covered them.
- **Taskbar progress showed only on the main window** (#28). Each download's
  own window now shows that download's progress on its taskbar button too, so
  it's there when the main window is closed to the tray.

## [0.5.1] - 2026-11-26

### Added
- **Download progress on the taskbar button** (#28): a bar for the running
  downloads, or a pulse while their sizes aren't known yet.

### Fixed
- **Downloads from the browser didn't arrive when SwiftDL ran as
  administrator** (#16). With Remote control on, the browser helper now hands
  downloads over through SwiftDL's port first, and the extension tries a port
  set in its popup before the helper.
- **Interface size above 100% cut off the bottom of the window** when it was
  enlarged or maximized (#29). The whole page is now zoomed by the app.

## [0.5.0] - 2026-11-24

### Added
- **Start with the computer.** SwiftDL opens quietly in the tray at sign-in, so
  the browser extension always has an app to hand downloads to. It is on by
  default; Settings > General > Start with the computer turns it off.
- **The extension can connect through a port.** Where the browser can't use
  SwiftDL's helper (a portable copy, for example), switch on Remote control in
  SwiftDL, then enter its port and secret in the extension's popup (#16).

### Fixed
- **Linux: the save folder was named `Downloads\Video`** (a backslash) when
  sorting by file type (#26).

## [0.4.3] - 2026-11-23

### Added
- **Mirrors field** in the New download window: paste other links to the same
  file and the parts are shared between all of them (#23).

### Fixed
- **The browser's own download box showed next to SwiftDL's window.** The
  extension now drops the browser's download at once; if SwiftDL can't be
  reached, the browser downloads the file itself.
- **"8 connections" while the server let only one through.** Connections are
  counted only while data is arriving, and the New download window says "up
  to 8".
- **Linux: the New download window opened behind other windows** (#24). It now
  stays on top and asks the desktop to point at it.
- **macOS: "Python.framework is damaged"** (#21). yt-dlp now runs from an
  unpacked copy whose quarantine mark is cleared. Untested on a Mac.

## [0.4.2] - 2026-11-18

### Added
- **Select several downloads** (Ctrl/Cmd+click, Shift+click, Ctrl+A) and remove,
  pause or resume them together (#12).
- **Skip the video window.** Settings > General > Video links: start straight
  away at up to 1080p, the best available, or audio only (#17).
- **YouTube playlists.** Paste a playlist link to choose which videos to take,
  as video (up to 1080p or the best available) or as audio only (#17).
  Spotify links say plainly that its music is copy-protected.
- **HDR as its own quality choice** ("2160p HDR" next to "2160p") (#15). A plain
  "2160p" used to pick the HDR stream on videos that have one.

### Fixed
- **In-app update on Windows x64 installed the ARM64 installer**, which Windows
  refuses to run ("This app can't run on your PC"). The updater now picks the
  installer for the PC's own CPU, and the ARM64 installer is named
  `..._arm64_installer.exe` so older versions can't pick it by mistake.
- The New download window was cut off at the bottom since 0.4.0 added the
  SHA-256 row (#14). It starts taller and resizes more reliably.
- Firefox-based browsers (Zen, LibreWolf, Waterfox, Floorp, Mullvad) are
  recognised as Firefox, so SwiftDL shows them as connected (#18).
- macOS: yt-dlp's Python.framework was reported "damaged" on YouTube pages
  (#21). SwiftDL now clears macOS's quarantine mark from its tools folder.
  Not tested on a Mac.
- The extension popup says why it can't reach SwiftDL, for example when only
  the .exe was copied and not installed (#16).

## [0.4.1] - 2026-11-14

### Changed
- The video button on web pages is calmer: a flat button, and after sending it
  says "Sent" with a tick in the button itself instead of opening a box with
  one line of green text. Short messages and problems appear in a note sized
  to its words.

## [0.4.0] - 2026-11-10

### Added
- **More kinds of downloads.** `ftp://` links with resume; Metalink files
  (`.meta4`, `.metalink`) that download one file from several mirrors at once
  (the engine checks each mirror's size and falls over to another if one
  fails); a SHA-256 field that checks the finished file; and unpacking of
  finished `.zip`, `.tar.gz`, `.tar` and `.7z` archives (optional).
- **File-hosting links through a debrid service.** Real-Debrid, AllDebrid or
  Premiumize, with your own API token.
- **Find files on a page.** New download > Find files on a page lists the
  files a page links to, with category filters, and downloads the ones you pick.
- **Paste many links at once**, including patterns like `file[01-50].zip`.
- **Automation.** Quit, sleep or shut down when all downloads finish (once),
  and hold the queue until a chosen time.
- **Queue.** Waiting downloads show their place ("Queued #2"), "Download next"
  moves one to the front, "Clear" removes finished downloads from the list,
  and the tray has "Ignore speed limit".
- **Network.** SOCKS5 proxies, a network address to send downloads out from
  (a dropped VPN stops downloads instead of leaking), and an optional
  clipboard watcher.
- **Local API and web remote** (off by default). An aria2-compatible API for
  tools like AriaNg and scripts, and SwiftDL's own web page to watch and
  control downloads from a browser or phone. Needs a secret on every call, is
  local-only unless you allow your network, and refuses non-local hosts.
- **Interface size** setting (90 to 150%).
- **Replace a dead link.** Right-click a failed or paused download > Replace
  link from clipboard keeps the parts already downloaded.
- **Packaging.** An experimental Windows ARM64 build, and a script that writes
  winget and Homebrew files for a release.

### Changed
- Downloads now follow the system's proxy settings (they had been ignoring
  them).
- The extension asks the site before taking a download over from the browser.
  If the site refuses (403, a sign-in page), the browser keeps the download.
- A failed download has a "Download in browser" button.
- Plainer messages for sign-in-only videos and expired stream links.

### Fixed
- Google Drive share links now download the file instead of a warning page,
  and a link that answers with a web page instead of a file fails clearly.
- A tab left open for hours offered a stale stream; it now offers the newest.
- Possible fix for Bilibili failing with `[Errno 22]` on some Windows PCs
  (yt-dlp's output is read as raw bytes through plain pipes). Not reproduced
  here, so not confirmed.

## [0.3.5] - 2026-11-07

### Fixed
- YouTube downloads for signed-in browsers. The browser's YouTube cookies
  made the quick lookup find no formats, so the download fell back to a slow,
  single-connection yt-dlp run after 10-15 seconds. Quick lookups now go
  without cookies; the lookup with a JavaScript runtime keeps them.
- YouTube is looked up with the JavaScript runtime first, which solves its
  speed checks; without that, its servers send the file at a crawl.

### Changed
- The video quality menu is one short row per quality with its size, and
  fits without a scrollbar.
- On YouTube, the lookup starts once the pointer rests on a video for a
  second (not on every video watched), so the download usually starts the
  moment a quality is picked.

## [0.3.3] - 2026-11-07

### Added
- **Instant quality menu on any site.** The extension reads the qualities of
  the stream the page is already playing (HLS or DASH) and, on YouTube, from
  the player itself, so 1080p, 4K and the rest show at once.
- **SwiftDL downloads streams itself.** HLS and DASH pieces are fetched many
  at a time with the browser's cookies and joined into one MP4, with no wait
  for yt-dlp. Handles AES-128 streams, separate audio, and pause/resume.
- **Faster YouTube.** The video is looked up while you pick a quality, then
  downloaded directly over 16 connections (yt-dlp stays as the fallback).

### Changed
- The new logo everywhere: app, tray, installer, extension.
- A styled Windows installer (sidebar and header art, SwiftDL icons).
- The quality and category menus match the app instead of the system list.
- The app notices the extension within seconds of it being added.
- Tools (ffmpeg, yt-dlp) download over 8 connections; ffmpeg takes about a
  minute instead of up to twenty.
- The New download window says what it is actually waiting for, and gives
  up after 90 seconds instead of spinning forever.

## [0.3.2] - 2026-11-07

### Added
- **HLS and DASH streams** (`.m3u8` and `.mpd`). Videos that stream in
  pieces now download: the extension's video button and popup offer the
  stream, the New download window lists its qualities, and the pieces are
  joined into one MP4. Pasting a stream link into New download works too.
  The page's cookies, referrer and user agent go along, since stream
  servers often check them.
- **Update notifications.** SwiftDL checks GitHub for a new release a few
  seconds after it starts and twice a day. A banner shows the new version
  with "What's new" and an install button: on Windows it downloads the
  installer, closes SwiftDL, updates and reopens it; on macOS it downloads
  the .dmg, and on Linux it opens the release page. A skipped version stays
  quiet until the next one.
- **SwiftDL Integration is on Firefox Add-ons**
  (https://addons.mozilla.org/firefox/addon/swiftdl-integration/). Add to
  Firefox in Settings → Browser now opens the listing instead of the
  temporary-add-on steps.

### Changed
- **The interface is TypeScript.** `app/ui` is built by Vite in strict
  TypeScript, and every call to the backend is checked against the Rust
  types, so a mismatch is a build error. The look is unchanged.

### Added
- **Debug log.** SwiftDL writes what it does and any errors (failed
  downloads, yt-dlp errors, crashes) to `swiftdl.log` in its data folder.
  Settings → About → Open log, to attach to a bug report. (#4)

### Fixed
- **"Couldn't reach SwiftDL" from the video button** when the app was
  closed. The browser starts SwiftDL for each download, and a start that
  failed once is now retried. The message also says what really went wrong:
  after the extension is updated, pages that were already open must be
  reloaded, and the button now says so instead of blaming the app.
- **Pasting a YouTube or magnet link froze the app** on Windows: the New
  download window was created on the main thread, which deadlocks WebView2.
  Windows are now created on their own thread. (#4)
- Double-clicking a running download did nothing: the row's details are
  redrawn every half second, which swallowed the second click.
- The extension guide showed the folder path without its backslashes when
  SwiftDL couldn't look it up.
- Reading a video page gives up after 20 seconds without an answer instead
  of waiting forever.
- **Chromium forks can connect** (Helium, Thorium, ungoogled-chromium, Opera
  and others): on macOS and Linux SwiftDL now registers its native messaging
  host in any Chromium-style profile folder, not only five known browsers. (#2)
- **YouTube on systems without a bundled JavaScript runtime**: yt-dlp is told
  to use Deno, Node, Bun or QuickJS when one is installed, videos that only
  offer separate video and audio streams still download, and a missing
  runtime gets a clear message instead of "Requested format is not
  available". (#3)
- **Add the extension did nothing**: the banner was rebuilt every 15 seconds,
  which could swallow the click. (#1)

### Changed
- **One way to add the extension.** The banner, the empty state, the command
  palette and Settings → Browser all open the same guide. Each installed
  browser has an *Add to …* button that opens that browser's extensions page
  and copies the folder path, and the guide closes by itself as soon as the
  extension connects. (#1)
- Settings → Browser explains how to stop the browser's own Save As prompt
  showing as well as SwiftDL's. (#4)
- Settings → Browser shows the browsers' real logos, with status as text, and
  hides Save and Cancel when there's nothing to save.

## [0.3.1] - 2026-11-04

### Fixed
- **Magnet links and .torrent files did nothing** when you clicked Start
  download or Download later: adding a download only accepted web links, and
  the window didn't show the error. Magnet links and .torrent files on your
  computer are now accepted, pasting a magnet link into New download works,
  and any error adding a download is shown in the window.

### Added
- **Firefox add-on.** The extension now runs in Firefox 140 and later, built
  from the same code with Firefox's manifest and shipped with the app and as
  `swiftdl-firefox.xpi`. SwiftDL registers its native messaging host for
  Firefox, and Settings → Browser lists Firefox.

## [0.3.0] - 2026-11-01

### Added
- **Torrents and magnet links.** SwiftDL downloads torrents with its own
  BitTorrent engine (librqbit): the New download window lists the files to
  pick from, and progress shows peers and seeds.
- **Opens magnet links and .torrent files.** SwiftDL registers as the
  computer's handler for both on Windows, macOS and Linux, and the browser
  extension sends magnet links and .torrent downloads to it.
- **Seeding choice.** Settings → General → After a torrent finishes: stop
  sharing, share until a ratio of 1 or 2, or keep sharing. The download is
  ready either way.

## [0.2.3] - 2026-10-31

### Changed
- The download window's progress bar is a solid, easy-to-read bar instead of a
  thin line, and the status no longer starts with a coloured dot.

## [0.2.2] - 2026-10-31

### Added
- **Theme setting.** Settings → General → Theme: System (follow the computer's
  light or dark mode), Light or Dark. Picking one previews it at once, and open
  download windows follow it.

### Fixed
- The extension's "Download video" button no longer breaks onto two lines on
  large videos.

## [0.2.1] - 2026-10-30

### Added
- **YouTube and other video sites.** The video button, the popup and the New
  download window offer each quality, from 4K down to audio only. These sites
  go through yt-dlp, with ffmpeg joining video and audio; both are fetched on
  first use (ffmpeg comes from the system on macOS and Linux) and yt-dlp is
  checked for updates daily. The download window shows yt-dlp's progress and
  steps such as merging.

### Changed
- **Adding the extension is a guided step.** Until the extension is on the
  Chrome Web Store, *Add the extension* opens a four-step guide that points at
  the copy SwiftDL installs, with a button to open that folder, instead of
  store buttons that led nowhere. The automatic-offer switch is hidden until
  the listing exists.
- **Simpler extension popup.** A compact menu in the app's style: the status
  under the name, single-line settings, and the video list only when the page
  has something to download.
- The New download window comes to the front instead of flashing in the
  taskbar.
- The README now points at the installed extension folder rather than the zip.

### Fixed
- Settings → Browser showed every browser as needing the extension even when
  it was connected. SwiftDL now records which browser the extension talked to
  from, and marks that browser as connected.
- Contacts that didn't come from a browser (such as a test) no longer count
  as the extension being connected.
- The extension popup no longer shows "SwiftDL isn't installed" while it is
  connected.
- The download window's shadow no longer shows as a faint box around it.

## [0.2.0] - 2026-10-30

### Added
- **A window for every download.** A file caught from the browser opens a
  small *New download* window (address, category, save location, size) instead
  of the main window. Starting it turns the same window into live progress, with
  each connection's start position and progress, and then a *Download complete*
  summary with Open and Show in folder.
- **Download video button.** The extension detects video and audio files a page
  loads and shows a button over video players that lists them. The popup lists
  them too, and the toolbar icon shows how many were found.
- **Automatic extension offer.** SwiftDL registers its extension with installed
  Chrome, Edge and Brave, which show a one-time *New extension added* prompt
  (requires the Chrome Web Store listing). A *Connect your browser* bar and a
  Browser settings page show which browsers were found and whether the
  extension has connected.
- **Alt+click bypass**, a per-site switch and a small-file threshold in the
  extension.
- **System tray.** Closing the main window keeps downloads and browser
  integration running; the tray menu opens or quits SwiftDL.
- The engine reports each connection's start, position and end.
- The uninstaller removes SwiftDL's browser registrations.
- Test pages for the extension in `tools/throttle_server.py`.

### Changed
- Calmer visual design: neutral buttons, one system-blue accent for progress
  and focus, no gradients, label/value details instead of boxed stat cards.
- New graphite logo.
- Redesigned extension popup in the app's style.
- Connections are shown as one rounded slot per connection, in both the main
  window and the download window.
- Softer file-type tiles throughout the app.

### Fixed
- Frameless windows no longer show the light Windows 11 border, and download
  windows no longer show white edges around their frame.

## [0.1.0] - 2026-10-30

### Added
- Segmented, resumable download engine: multiple connections per file, dynamic
  segmentation (idle connections take half of the largest remaining part),
  pre-allocated output written in place, resume file saved every second,
  retries with backoff, and a global speed limiter.
- `swiftdl` command-line tool.
- Desktop app (Tauri 2) with a queue, categories, settings, notifications,
  command palette, inspector with speed chart, and light and dark themes.
- Chromium extension (Manifest V3) that hands browser downloads to the app with
  cookies, referrer and user agent, plus a *Download with SwiftDL* context menu.
- The app doubles as the native messaging host and registers itself per user.
- GitHub Actions for CI and tagged releases (Windows, macOS, Linux and the
  extension zip).

[0.9.12]: https://github.com/assadigit/swiftdl/compare/v0.9.11...v0.9.12
[0.9.13]: https://github.com/assadigit/swiftdl/compare/v0.9.12...v0.9.13
[0.11.0]: https://github.com/assadigit/swiftdl/compare/v0.10.1...v0.11.0
[0.10.1]: https://github.com/assadigit/swiftdl/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/assadigit/swiftdl/compare/v0.9.13...v0.10.0
[Unreleased]: https://github.com/assadigit/swiftdl/compare/v0.13.15...HEAD
[0.13.15]: https://github.com/assadigit/swiftdl/compare/v0.13.14...v0.13.15
[0.13.14]: https://github.com/assadigit/swiftdl/compare/v0.13.13...v0.13.14
[0.13.13]: https://github.com/assadigit/swiftdl/compare/v0.13.12...v0.13.13
[0.13.12]: https://github.com/assadigit/swiftdl/compare/v0.13.11...v0.13.12
[0.13.11]: https://github.com/assadigit/swiftdl/compare/v0.13.10...v0.13.11
[0.13.10]: https://github.com/assadigit/swiftdl/compare/v0.13.9...v0.13.10
[0.13.9]: https://github.com/assadigit/swiftdl/compare/v0.13.8...v0.13.9
[0.13.8]: https://github.com/assadigit/swiftdl/compare/v0.13.7...v0.13.8
[0.13.7]: https://github.com/assadigit/swiftdl/compare/v0.13.6...v0.13.7
[0.13.6]: https://github.com/assadigit/swiftdl/compare/v0.13.5...v0.13.6
[0.13.5]: https://github.com/assadigit/swiftdl/compare/v0.13.4...v0.13.5
[0.13.4]: https://github.com/assadigit/swiftdl/compare/v0.13.3...v0.13.4
[0.13.3]: https://github.com/assadigit/swiftdl/compare/v0.13.2...v0.13.3
[0.13.2]: https://github.com/assadigit/swiftdl/compare/v0.13.1...v0.13.2
[0.13.1]: https://github.com/assadigit/swiftdl/compare/v0.13.0...v0.13.1
[0.13.0]: https://github.com/assadigit/swiftdl/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/assadigit/swiftdl/compare/v0.11.0...v0.12.0
[0.9.11]: https://github.com/assadigit/swiftdl/compare/v0.9.10...v0.9.11
[0.9.10]: https://github.com/assadigit/swiftdl/compare/v0.9.9...v0.9.10
[0.9.9]: https://github.com/assadigit/swiftdl/compare/v0.9.8...v0.9.9
[0.9.8]: https://github.com/assadigit/swiftdl/compare/v0.9.7...v0.9.8
[0.9.7]: https://github.com/assadigit/swiftdl/compare/v0.9.6...v0.9.7
[0.9.6]: https://github.com/assadigit/swiftdl/compare/v0.9.5...v0.9.6
[0.9.5]: https://github.com/assadigit/swiftdl/compare/v0.9.4...v0.9.5
[0.9.4]: https://github.com/assadigit/swiftdl/compare/v0.9.3...v0.9.4
[0.9.3]: https://github.com/assadigit/swiftdl/compare/v0.9.2...v0.9.3
[0.9.2]: https://github.com/assadigit/swiftdl/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/assadigit/swiftdl/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/assadigit/swiftdl/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/harshsinghsv/swiftdl/compare/v0.7.0...v0.8.0
[0.4.2]: https://github.com/harshsinghsv/swiftdl/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/harshsinghsv/swiftdl/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/harshsinghsv/swiftdl/compare/v0.3.5...v0.4.0
[0.3.5]: https://github.com/harshsinghsv/swiftdl/compare/v0.3.3...v0.3.5
[0.3.3]: https://github.com/harshsinghsv/swiftdl/compare/v0.3.2...v0.3.3
[0.3.2]: https://github.com/harshsinghsv/swiftdl/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/harshsinghsv/swiftdl/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/harshsinghsv/swiftdl/compare/v0.2.3...v0.3.0
[0.2.3]: https://github.com/harshsinghsv/swiftdl/compare/v0.2.2...v0.2.3
[0.2.2]: https://github.com/harshsinghsv/swiftdl/compare/v0.2.1...v0.2.2
[0.2.1]: https://github.com/harshsinghsv/swiftdl/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/harshsinghsv/swiftdl/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/harshsinghsv/swiftdl/releases/tag/v0.1.0
