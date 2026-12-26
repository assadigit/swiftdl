# TORRENT-MODAL-SORT-AND-POLISH-SPEC — the owner's second live report, spec'd for the next session

Written 2026-12-26, Session N+12's planning pass. The owner ran the
v0.13.12 build live and reported the items below, explicitly asking for
**planning and spec now, implementation next session**. This document is
the implementation contract: every item carries its diagnosis (or design),
the exact recipe, the QA that proves it, and the contract pins. The two
uploaded screenshots (545f.png the modal state, hjhjhj.png the black
rectangle marking where Custom's inline field must appear) could not be
rendered by the model this session — the two interpretation points they
carry are pinned from the owner's text and flagged §0 below.

The standing split holds: the headless QA measures what it can; the
owner verifies live at the next checkpoint.

## §0 The two interpretation points (flagged, decided)

1. **"inline approximately where I drew a black rectangle"** (item 3):
   hjhjhj.png marks a spot NEXT TO the Maximum-simultaneous row — read
   as: the number field + Apply render on the SAME line, immediately
   right of the max dropdown, not on the next line (the current
   `#tf-max-custom` is a separate flex row under it). If the owner's
   rectangle meant something else, the next session's first checkpoint
   adjusts placement only — the mechanism (same-line reveal, item 3)
   stays.
2. **"the height of this container is too much, make it like 20% less
   height, with more scrolling"** (the last item): with 545f.png showing
   the modal, read as the MODAL'S FILE LIST (`.tf-list`, today
   `max-height: min(46vh, 380px)`) — ~20% shorter (~`min(37vh, 304px)`),
   the overflow scrolling more of the rows. The modal's overall
   `max-height: calc(100vh - 48px)` stays (the window chrome rule).

## §1 (P0) Both close affordances dead — diagnose FIRST, then fix

**The report:** "neither close button nor done button didn't close the
torrent modal page."

**The facts:** the wiring exists — `main.ts:2207-2208`
(`$("tf-x").onclick = …close(); $("tf-close").onclick = …close();`) —
and the v0.13.12 QA (qa/owner-report-1) never exercised a close click.
The battery's close pins are source-asserts only. So the bug is live
and the cause is unproven. The ladder, in order of suspicion:

- **(a) The × is covered.** `.tf-x` is `position:absolute; top:0;
  right:0` — the dialog's FIRST child — with **no z-index**. `.tf-head`
  follows it in the DOM with `position:relative` and no
  pointer-events:none; a later-positioned relative sibling paints OVER
  an earlier absolute one at the same stacking level, so the head's
  transparent box (which spans the full width, `padding-right: 28px`
  only reserves VISUAL room) can swallow the ×'s clicks. Verify with
  `document.elementFromPoint` at the ×'s center — if it returns
  `.tf-head` or `#tf-name` instead of `.tf-x`, that is the bug.
- **(b) The Done button's click never reaches it.** `#tf-close` is a
  `<button value="close" class="btn primary">` inside the dialog but
  OUTSIDE any `<form method="dialog">` (the dialog's form is the
  confirm-foot's sibling — check `ui/index.html` `#dlg-torrent`). The
  `onclick` should still fire; but if some overlay (`#tip`? the
  `.dd-menu` from a prior open, left in the DOM?) sits above the foot,
  the same elementFromPoint test finds it. Also check the
  `pointerdown`-drag's `document` listener isn't consuming the up-event.
- **(c) The webview's dialog close itself.** If both onclicks fire and
  `.close()` runs but the dialog stays, that is a webview2
  `HTMLDialogElement.close()` quirk — the fallback is
  `dlg.open = false` + a class-based hide, but do NOT jump here before
  (a)/(b) measure clean.

**The recipe:** reproduce in the headless harness FIRST (open the
seeded modal, click `#tf-x` at its real coordinates —
`page.click("#tf-x")` — then `#tf-close`; assert `#dlg-torrent.open`
false both ways and the `close` event firing). The headless engine and
the webview share the DOM/stacking semantics, so (a)/(b) reproduce
headless if they are the cause; only a true (c) would pass headless
and fail live — in that case record it as the webview trap and apply
the fallback. The fix per cause:

- (a) → `.tf-x { z-index: 2; }` (above the head) AND
  `.tf-head { pointer-events: none; }` with its interactive children
  (`#tf-name` is text-only — nothing in the head is interactive, so
  the whole head can go pointer-transparent, restoring the ×'s clicks
  without moving anything).
- (b) → whatever elementFromPoint names, it gets the same treatment
  (z-index or pointer-events), and the Done button gets a
  `formmethod`-independent guard: wrap the foot in
  `<form method="dialog">` if it is not, so Enter/Escape native paths
  agree with the click path.
- (c) → `close()` plus `dlg.open = false` and the QA records the
  webview quirk in the traps list.

**QA:** the harness clicks BOTH affordances at real coordinates (not
`.click()` — real `page.click` with the element centered), asserts
`open === false`, the modal's `close` event fired once, and the
backdrop gone (`getComputedStyle(dlg).display` / the ::backdrop
paint). Add `page.keyboard.press("Escape")` as the third path.

## §2 The × button's placement and size

**The report:** "too near to edge of container, it needs proper
spacing, also a little bigger."

**The recipe:** `.tf-x` moves off the very corner —
`top: 10px; right: 12px` (matching the guide-x's `top:10px;
right:12px` rhythm at `.guide-x`), and grows 28 → **32px** square,
the glyph 13 → **15px**, `border-radius: 10px`. The head's
`padding-right` reservation follows: 28px → **44px** so the name
still clears the bigger button. Keep `:hover`'s `--btn-hover` wash and
the `:focus-visible` ring (add one — it has none; the window button's
own `box-shadow: inset 0 0 0 1px var(--accent-text)` recipe).

**QA:** measured — `getBoundingClientRect` of `.tf-x`: ≥10px from the
dialog's right edge, ≥8px from its top, width/height 32px; the head's
name never underflows the button (the name's right < the ×'s left).

## §3 Files at a time retired + Custom goes inline

**The report:** "files at a time is redundant, because we have maximum
sim downloads. when user picks custom, the fields and input must appear
inline approximately where I drew a black rectangle, instead of next
line."

**The decisions, both owner-directed:**

- **`#tf-cap` (Files at a time) is RETIRED from the modal's option
  block.** The control reads the per-torrent `torrentParallel`; the
  owner's verdict is that `maxConcurrent` (Maximum simultaneous
  downloads) is the one that matters — two adjacent number controls
  describing overlapping things reads as redundant. The removal is UI
  + plumbing: the `<label>` row, `capVal()`, `tfWrite`'s cap argument,
  the `capSel.innerHTML` build, its `styledSelect` call. **The backend
  command keeps its `cap` parameter** (`set_torrent_files` is the
  engine's write; the modal passes `null` = no per-torrent cap, the
  item's existing value rides through untouched) — check
  `tfApply(order, priorities, cap)` call sites and keep the parameter
  shaped, passing the item's CURRENT cap so a reorder never silently
  resets it (`capVal()` becomes `it.torrentParallel ?? null`, still
  flowing through). The Rust side is untouched; the serialized shape is
  unchanged.
- **Custom reveals INLINE on the same row:** picking `Custom` in the
  max dropdown reveals `[number field][Apply]` immediately to the
  dropdown's right — inside the same `.tf-opt-row` flex line (the
  current `#tf-max-custom` div, `hidden`, moves INTO the label after
  `#tf-max` — or the label becomes a div to avoid label-activation
  surprises, see the styledSelect trap below — and drops its
  full-width row styling: `display:inline-flex; margin-left:8px;`).
  Apply keeps §5.2's exact write path (`saveSettings` +
  `maxConcurrent`), Enter in the field keeps firing Apply. The
  number field keeps the bordered-control recipe (30px, the 84px
  width fits "10").

**The trap, recorded from the v0.13.12 session:** the max dropdown's
`.dd` button sits inside the `<label class="tf-opt-row">` — if the
inline field also lives inside the label, a click on the FIELD can
re-dispatch to the label's hidden select on some engines. The fix:
change that one row from `<label>` to `<div class="tf-opt-row">`
(the span keeps the row's text styling) — label activation is only a
benefit for bare inputs, and this row's select is hidden anyway.

**QA:** the cap row gone (zero `#tf-cap` in the modal DOM, the
contract pins flipped from "renders through styledSelect" to
"retired, the write path keeps the parameter"); Custom's reveal
measured on the SAME line (the field's `getBoundingClientRect().top`
within 2px of the dropdown's, its `.left` > the dropdown's `.right`,
no new row: the opts block's child count unchanged on the reveal);
Apply still writes (the mock intercepts one `save_settings`); Enter
in the field fires Apply.

## §4 The chevron, optically centered

**The report:** "still chevrons of drop-down menu are not aligned, they
must be center aligned with the number or content inside them (see how
down-chevron is not properly aligned against 1 in files at a time)."

**The diagnosis:** the v0.13.12 fix pinned the chevron to the button's
RIGHT EDGE (space-between) — geometrically correct, but the chevron
GLYPH is optically top-heavy inside its 16px viewBox: `chevDown`'s
stroke runs `y 9.5 → 15.5`, leaving 9.5 units above and 8.5 below at
the 12px render, and the glyph's visual mass sits low against the
button's centered single-line text. The fix is optical, not
structural:

- Add a dedicated small-chevron variant (or shift the existing one):
  the dropdown chevron centers its viewBox — `chevDown` becomes
  `<path d="m6 9 6 6 6-6"/>` (symmetric: 9/15 midpoint 12) — OR keep
  the glyph and give the svg a translateY(-0.5px) nudge. Prefer the
  symmetric viewBox: `y 9→15` has equal 9-unit margins above/below at
  center 12, and the same chevron family (chevron/chevUp) is checked
  for the same optical centering where they sit next to text.
- The row-scale variants (`.tf-row .dd svg.ic` at 10px) get the same
  treatment — the nudge is in the glyph definition, so every site
  inherits it.

**QA:** pixel-measured — screenshot the `#tf-max-btn` (and one
`.tf-row .dd`), crop the chevron's bounding box, and assert its
vertical center within 1px of the label text's center (both rects
from the DOM, the glyph's ink box from the PIL crop: the ink's min-y
and max-y average vs the text's). Do the same on the New download
window's two selects (the shared component, one assert each).

## §5 Pastel tier tints + the rename to Normal

**The report:** "do a slight color coding (pastel color) for different
priorities — high a tinge of red, medium orange, low stays grey" and
"change the keyword from low high medium, to Normal High Low. medium
becomes normal."

**The decisions:**

- **The labels change, the VALUES FREEZE.** The serialized tier bytes
  `0 / 1 / 2` (Normal / High / Low) are untouched — the engine, the
  `set_torrent_files` wire, saved state, every existing torrent: only
  the displayed strings change. `Medium` → **`Normal`** everywhere it
  renders: the option text, the button label, the tooltips' wording
  ("downloads after High files" stays — it never named Medium), the
  aria-labels, the tf-summary chips, the contract asserts that pin
  the option strings.
- **The pastel tints** ride the `.dd` button of each row's tier
  control (and the matching `.on` option inside the open menu):
  - High → a tinge of red: `color-mix(in srgb, #C0392B 10%,
    var(--panel))` on the button ground, the label text unchanged
    (AA: the ground mix is 10% of a mid red over the panel — body text
    at 4.5:1+ keeps its ratio; measure both themes).
  - Normal → orange: `color-mix(in srgb, #E67E22 10%, var(--panel))`.
  - Low → **stays grey** (the owner's words) — the current
    `--panel` + `--border-2` bordered-control recipe unchanged; Low is
    the neutral.
  - The 10% mixes are the "pastel tinge" calibration: start at 10%,
    PIL-measure the tint's delta vs the panel (the captures must SHOW
    the three grounds differ), and adjust once toward 8%/12% if the
    first capture reads flat. Dark theme: the same mixes over the
    dark panel — verify the text contrast holds (the recipe measures
    it; if the dark mix reads muddy, 8% there).
  - The dropdown's open menu highlights the CURRENT option with the
    same tint family (`Low/Medium/High` options carry their tint when
    `.on`), so the menu agrees with the button.

**QA:** each tier's button ground sampled (PIL: the three grounds
distinct — red-family hue for High, orange-family for Normal, the
panel grey for Low; light + dark); the label texts read
Normal/High/Low in the DOM; the serialized values pinned: a tier
change writes `0/1/2` exactly as before (the mock intercept asserts
the priorities array is unchanged-in-kind); the chips read
"N Normal · H High · L Low" style (existing summary wording with
Normal).

## §6 The sorting system (the big one)

**The report, condensed:** per-column sort handles; the Files column
understands episodic conventions (S01E01 < S01E02 — E-number orders
episodes), alphabetical, Greek/roman numerals (File I, File V1, File
IV), plain numbers (File 1/2/3, part 1/2/3), "sensitive to numbers";
the size ("file weight") column sorts high↔low; DEFAULT: the system
intelligently sorts by filename convention, user can override per
column, with a reset-to-default button.

### §6.1 The architecture

- **The comparator lives in `util.ts`** (the no-DOM shared home, like
  `queueView` — the contract harness runs it in Node). One pure
  function: `fileOrderKey(name: string)` → the natural-sort key, and
  `compareFiles(a, b)` built on it. No DOM, no imports.
- **The sort state is UI-LOCAL, never written to the engine.** The
  engine's `order` (the finish order the user sets by dragging) is
  THE authority for downloads; the modal's sort is a VIEW. This is the
  critical design decision: sorting must not fight the reorder. So:
  - The rows render in `tfOrder(it)`'s engine order BY DEFAULT (as
    today).
  - A column sort applies a COMPARATOR OVER THE VIEW: the rows
    re-render sorted by the chosen column, and **the drag keeps
    writing the ENGINE order it always wrote** — a drag while sorted
    applies the engine-order math against the VISIBLE positions
    exactly as today (`tfRows.map(dataset.i)` — the pointer-drag's
    from/to math is order-agnostic, it moves the dragged file to the
    target's POSITION IN THE ENGINE ORDER — verify that with a
    test: sort by size, drag row 1 onto row 3, assert the engine
    order write is the same splice math as unsorted).
  - **Sorting by a column DISABLES the engine-order display** until
    reset: the rows show the sort, the engine order is untouched, and
    the sort indicator + a "Reset to default sorting" button (§6.4)
    restores the engine-order view. The drag remains fully available
    while sorted (it writes the engine order; the visible row then
    lands where the sort puts it — the live region announces the
    ENGINE position, and the spec's honesty rule applies: the
    announcement says "queue position N" for the engine order, so
    the two never blur).
- **The default sort IS the engine order** — NOT a filename sort.
  The owner's "System intelligently tries to sort based on the file
  name conventions" describes what the DEFAULT VIEW does for a fresh
  torrent, where the engine order arrives as [0..n] (the arrival
  order). The intelligent filename ordering applies at the MODAL's
  first open of a torrent whose engine order is untouched (identity)
  — then the view shows the natural filename sort (S01E01 first). The
  moment the user drags (or the engine order is custom), the engine
  order IS the default view and no filename sort is applied silently.
  This keeps one authority (the engine order) and one smart default
  (natural filename order for untouched torrents). Record this in
  DECISIONS as the design decision it is.

### §6.2 The natural filename comparator (the "query system")

`fileOrderKey(name)` builds a comparison key by tokenizing the name
into runs: text runs compare `localeCompare` (case-insensitive,
"alphabetical"), number runs compare numerically ("sensitive to
numbers" — File 2 < File 10, never lexicographic). The recognizers,
in priority order (all case-insensitive, matching the owner's
examples):

1. **The episodic convention (the global standard):** `S01E01`,
   `s01e01`, `S1E1`, `s01e01e02` (multi-episode) — regex
   `/s(\d{1,4})e(\d{1,4})(?:e(\d{1,4}))?/i`. The season-major,
   episode-minor: S01E01 < S01E02 < S02E01. A name with a season/
   episode pattern sorts BY THAT before any other signal; the pattern
   is the dominant key ("S01E01 is sorted higher than the 02 because
   it's the first episode" — exactly season 1, episode 1 first).
2. **Roman numerals:** standalone tokens I, II, III, IV, V, VI, …,
   XXXIX (1–39, the practical range; a word-boundary match so "Vive"
   is not 5) → their numeric value. "File I" < "File IV" < "File V1"
   (V1 = the roman V then the number 1: the tokenizer handles the
   mix — "File V1" tokenizes [text "file", roman 5, number 1]).
   Case-insensitive, but an ALL-UPPERCASE single-token file ("IV.mkv")
   still counts; "Part IV" counts.
3. **Greek-letter naming:** alpha, beta, …, omega (the 24 names,
   spelled out) → their alphabet position. "File Alpha" < "File
   Beta". (The owner wrote "greek naming" with roman examples — the
   spec covers both; Greek letters themselves (α) are covered by the
   text-run's localeCompare, the spelled names get the ordinal.)
4. **"part N" / "file N" / bare numbers:** already handled by the
   number-run tokenizer (part 1 < part 2 < part 10).
5. **Plain text:** localeCompare, case-insensitive ("alphabetical").

The comparator's output for the owner's exact examples (the QA
table, §6.5): S01E01 < S01E02 < S01E03; File 1 < File 2 < File 10;
part 1 < part 2 < part 3; File I < File IV < File V1; File Alpha <
File Beta; the mixed "Terra.Nova.S01E02" < "Terra.Nova.S01E10".

### §6.3 The sort handles (per column)

- **The Files column's handle:** a sort affordance in the
  `.tf-cols-files` header cell — a small button cycling
  filename-natural ↑ / ↓ / off (the three-state idiom: click once =
  ascending, again = descending, again = back to default/engine
  order), with the arrow glyph (the icon set's `chevUp`/`chevDown`
  at 10px) + the `aria-sort` on the header cell and the button's
  aria-label ("Sort by filename"). A visible active state (the
  app's accent) marks the engaged column.
- **The size column's handle:** the same three-state button in a new
  `.tf-cols-size` header cell (the header grid currently has no size
  cell — the header grows to match the row grid: the six-column
  row grid gets its header aligned, the size header cell added at
  column 5) — sorts by `f.size` high↔low (↑ = smallest-first per the
  arrow's meaning; the owner said "highest to lowest or vice versa"
  — the two states cover it).
- **The tier column:** NO sort handle (the tiers are the priority
  INPUT, not a view; sorting by them invites confusion with the
  engine's finish order).
- Only ONE column sorts at a time (the second column's handle
  clears the first — a single `tfSort: {col: "name"|"size"|null,
  dir: 1|-1}` state).

### §6.4 The reset button

A small "Default sorting" button (the `.tf-chip` family or a
bordered-control mini-button, `#tf-sort-reset`), rendered ONLY while
a sort is engaged, in the header row's right side (after the
bandwidth header) or under the opts block — spec'd: the `.tf-cols`
row's right end, the same muted style as the drag line. Click
restores the engine-order view (`tfSort = null`), clears the
indicators, and the live region says "Default sorting". It never
touches the engine order.

### §6.5 The QA (the owner's examples as the unit table)

- **The comparator, in the contract harness (Node, no DOM):** the
  exact example table from §6.2 asserted with the real function —
  plus the identity cases (a plain name, an all-numeric name) and
  the stability cases (two names differing only after the episode
  pattern tie on the pattern, then localeCompare).
- **The harness, headless:** seed the modal, click the Files sort
  handle (ascending) — assert the visible order is the natural
  filename sort of the fixture's names (the Terra Nova fixture's
  S01E01…S01E10 files: the engine order arrives identity so the
  natural sort IS the default — the first sort click must produce a
  DIFFERENT visible order only if the fixture's names scramble;
  use a second fixture or a renamed one so the sort's effect is
  observable — mock.ts grows a `?torrent=scrambled` knob whose
  engine order is identity but whose names are scrambled, e.g.
  files named out of episode order); click again (descending),
  click the size handle (largest first), reset — assert the
  engine-order view returned AND `set_torrent_files` was NEVER
  called by any sort click (the mock intercept counts).
- **The drag while sorted:** sort by size, pointer-drag row A onto
  row B, assert ONE `set_torrent_files` fired with the engine-order
  splice math (the same assertion as the unsorted drag, §5.1's
  contract), and the live region announced the ENGINE position.

## §7 The downloading file's contrast (the modal)

**The report:** "I want a highlight or something around the currently
being downloaded torrent files in the modal. The contrast between
downloading and not downloading files needs to be emphasized much
more."

**The diagnosis:** the current downloading state is a small green
status glyph + the striped bar — too quiet at row scale. The recipe:

- `.tf-row.dl` (add the class in `tfRenderRows`/`tfUpdate` where
  `sel.includes(i)` already computes "downloading now"): a left
  accent edge (`box-shadow: inset 3px 0 0 0 var(--accent)`) — the
  SAME edge language the main list's active rows just gained
  (v0.13.12's `.row.downloading`), so the two surfaces read one
  idiom — plus a soft accent wash `background: color-mix(in srgb,
  var(--accent) 8%, transparent)`; waiting rows keep their plain
  ground; done rows keep the green check + solid bar.
- The status glyph's backdrop strengthens (the tile's wash deeper)
  and the name text of a downloading file steps to `--text` (the
  waiting rows' names sit at `--text-2`-adjacent today — check
  `.tf-name`'s color and push downloading rows to full contrast).
- Do NOT animate the wash (reduced-motion parity; the striped bar
  already carries the motion).

**QA:** computed styles for a `.tf-row.dl` vs a `.tf-row` (the wash +
the inset edge present on one, absent on the other); PIL capture of
the seeded modal (the seed's one active file) — the active row's band
samples the accent family vs its neighbours' plain ground; dark theme
pair.

## §8 The version number in the sidebar

**The report:** "When in sidebar in top you show Swiftdl plus, show
the version number in faded text next to it."

**The recipe:** the brand row (`ui/index.html:13`) grows
`<span class="brand-ver" id="brand-ver"></span>` after "SwiftDL+";
`main.ts` fills it from `state.version` at the same place the state
lands (`state.version = s.version`, ~main.ts:4042 — set the span's
textContent there, and in the mock's `get_state` the version becomes
the app's real one: mock.ts:360's `"0.9.13 (preview)"` updates to
match `tauri.conf.json` (a `"0.13.12 (preview)"`-style string — keep
the preview marker; the harness asserts the sidebar shows EXACTLY
what the state carries). Style: `.brand-ver { color: var(--faint);
font-size: 11px; font-weight: 500; margin-left: 2px; }` — faded
(`--faint`), small, right of the brand text, `data-tauri-drag-region`
inherited from the brand div (it rides inside it, no drag-region
break — verify the drag region still spans).

**QA:** the span's textContent equals `state.version` (the mock's
"0.13.12 (preview)"); computed color resolves fainter than the
brand's `--text` (the ramp measured); the drag region intact
(`data-tauri-drag-region` still on the parent).

## §9 The list height (§0's interpretation)

Per §0.2: `.tf-list`'s `max-height: min(46vh, 380px)` →
**`min(37vh, 304px)`** (−20% both terms), the overflow-y scrolling
already in place takes the rows. The modal's own max-height is
unchanged. QA: the computed max-height, and the seeded fixture (10
files) must now SCROLL (the seed's 10 rows exceed 304px — the
harness asserts `tf-rows.scrollHeight > clientHeight`).

## §10 The battery, the contract suite, the records

- **Stale pins to retire/update** (the next session's first check
  run): the cap-select pins in test_torrent_modal.cjs (lines ~62,
  119: "the cap select renders through styledSelect" → "the cap
  control retired, the write keeps the parameter"), the Medium
  option-string pins (~63: `<option value="0"...>Medium` → Normal),
  the tf-cols grid pins (the header grows the size cell),
  the tf-list height pin if any, the brand pins (none today — add).
  The suite grows: the close-path asserts (3), the inline-Custom
  asserts (3), the chevron optical asserts (2), the tint/label
  asserts (4), the comparator table (12+), the sort-handle/reset
  asserts (6), the §7 contrast asserts (3), the version (2), the
  height (1) — the suite lands ~119 → ~150.
- **The engine, RPC/MCP, the extension, the identifiers, the
  serialized tier bytes: all untouched.** The one Rust-adjacent
  change is NONE; the mock's version string + the scrambled-fixture
  knob are mock-side.
- **The records:** DECISIONS #112 (this spec's verdicts — the
  Files-at-a-time retirement, the sort-is-a-view design, the
  Normal rename with frozen values), TEST-RESULTS the Session N+12
  table, PROGRESS the entry, NEXT-SESSION rewritten for the
  checkpoint after.
- **The release question:** the lane decides at the end — the
  v0.13.13 ride follows §5.3's recipe IF the battery lands green
  and the owner's checkpoint timing allows; the owner verifies the
  ten items live either way (the standing split). The close-bug's
  fix alone justifies a release; the spec does not gate it.

## §11 The interpretation flags, honestly stated

The two §0 readings (the black rectangle = same-line Custom; the
container = the file list) are THIS spec's best reading of the
owner's text + the screenshots the model could not render. The next
session's reply states both readings plainly; the owner corrects
either in one line if wrong, and the mechanism (not the placement)
is what the recipes pin.
