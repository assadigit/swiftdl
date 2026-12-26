# SwiftDL+ — the Torrent UX Fixes Lane (the owner's bug list)

> **The lane's authority.** The owner's 2026-12-26 bug report (two
> screenshots, 1.png the New download window in the magnet phase and
> 2.png the torrent files modal) plus one general ask. Every item below
> is the owner's ask; §2 is the diagnosis (each defect mapped to its
> mechanism in the code, with the file:line evidence); §3–§5 are the
> session contracts; §6 the QA lane; §7 the guardrails. This lane is
> **UI-layer only**: the engine crate, the RPC/MCP surface, the
> extension and every internal identifier are untouched — every
> contract rides existing commands (`probe_torrent`,
> `set_torrent_files`, the settings save path).

## Table of contents

1. §1 The asks (the owner's list, verbatim intent)
2. §2 The diagnosis — every defect, its mechanism
3. §3 Session A — the New download window + the flash fix
4. §4 Session B — the files modal, the visual lane
5. §5 Session C — the functional lane + the release
6. §6 The QA lane (computed evidence + VLM rounds)
7. §7 The guardrails (standing + lane-specific)
8. §8 Checkpoints, commits, releases

## §1 The asks (the owner's list, verbatim intent)

1. **The finding-peers phase needs visible motion** (1.png). "Finding
   peers who share it, this can take a few seconds" is okay as text,
   but there must be a **moving loading animation** so the user sees
   progress is being made and knows to wait. And the **Start download
   button becomes a loading container — it greens over time until it
   is finally clickable**.
2. **The magnet card must answer "what was I trying to download?"**
   (1.png). Clicking a magnet link gives no clue what was requested;
   the window must show the magnet's details — its title etc.
3. **The torrent files modal has UI/UX defects** (2.png):
   - **A** — margins and padding are too tight, everything sits on the
     edge; use the app's standard spacing and rounded edges, consistent
     with SwiftDL+'s design language.
   - **B** — the dropdowns (the cap, the per-row priority) are basic,
     Windows-98 native selects; they must be styled and rounded. And a
     new option in the box: **Maximum simultaneous downloads** with
     options 1 2 3 4 5 plus **Custom** — choosing Custom reveals a
     field for the number and an **Apply** button that takes effect.
   - **C** — **drag and drop does not work**: the grips exist but the
     file download priority order could not be changed.
   - **D** — the per-file progress bar is too basic; it must inherit
     the app's striped bar with more weight, and show the percent like
     "678 MB - 10% (67 MB)".
   - **E** — the Low/Normal/High dropdown has no title; it needs a
     header like "Bandwidth priority" — and the stylized treatment.
   - **F** — the Done button is not visible enough; a real CTA with
     appropriate spacing.
   - **G** — the box needs a close button.
   - **H** — the UI structure: Heading / metadata / a border / then
     "Maximum simultaneous downloads : (drop down)".
   - **J** — the UX writing is not understandable enough
     ("high files finish first etc."); make it result-oriented, one
     sentence each, in the owner's style:
     - *Maximum simultaneous downloads: means how many files download
       at the same time.*
     - *Bandwidth priority: has low, medium, high values. Pick "High"
       for files you want to download faster.*
     - *Drag and drop: use the handle to customize the order of
       downloads.*
4. **The 100% flash (general, not torrent-specific).** When a file is
   put to download, for a fraction of a second the loading bar goes to
   100, then restarts from 0 and continues. Hide that: **the bar
   always starts from absolute zero.**

## §2 The diagnosis — every defect, its mechanism

VLM round 0 over the owner's two screenshots (2026-12-26) confirmed
every visual claim. The code study then found each mechanism:

- **1 — the frozen spinner.** The `.spinner` class
  (styles.css:1073) animates `spin .7s linear infinite`, but the
  `prefers-reduced-motion: reduce` guard (styles.css:1475) parks it at
  `animation: none`. On a system reporting reduced motion (a Windows
  default in several configurations) the finding-peers spinner is a
  frozen ring — exactly the owner's report. The torrent wait line is
  download.ts:252; the state has no non-animated liveness cue at all
  (mediaView has one: the elapsed-seconds counter, download.ts:182-189).
- **2 — no magnet details.** torrentView (download.ts:247-262) shows
  only a readonly placeholder ("Asking peers for the details…"), a
  "Selected —" row, and nothing derived from the magnet URI itself.
  The `dn=` display name, the `xt=urn:btih:` hash and the `tr=`
  tracker count are all available **immediately, client-side, before
  any peer is found** — they are simply never parsed.
- **3A — the tight layout.** The modal's internal spacing is pinned
  small (styles.css:1495-1528: the head margins 0/2px, the list gap
  2px, rows flush) with no inset rhythm consistent with the app's
  cards; the VLM read the top as clipped and the whole box as
  edge-crammed.
- **3B — the native selects.** The modal's cap select and the ten
  per-row tier selects are bare `<select>` elements (main.ts:1941-1946,
  1981-1985). **The app already ships the fix**: `styledSelect`
  (download.ts:437-484) — "The system dropdown is a plain white list
  on Windows. This keeps the `<select>` as the value holder but shows
  the choices in the app's own menu" — used by the New download
  window's category and quality selects, but never ported to the main
  window. The max-simultaneous control does not exist yet; the app
  setting is `settings.max_concurrent` (settings.rs:131, default **3**,
  settings.rs:252), surfaced only in Settings → General as a 1-10
  stepper (index.html:356, main.ts:3179/3506).
- **3C — the dead drag.** The modal's drag handlers exist
  (main.ts:1987-1991, 2054-2068) and passed the synthetic-event QA, but
  they lack the **effectAllowed/dropEffect contract** the working
  list drag sets (main.ts:1786-1805: `setData` + `effectAllowed =
  "move"` on dragstart, `preventDefault()` + `dropEffect = "move"` on
  dragover). Without it the browser can disallow the drop — the drag
  never lands in the real webview. A second, compounding risk:
  tfUpdate (main.ts:2072-2077) calls tfBuild on every order change,
  and tfBuild calls `replaceChildren` (main.ts:2000) — a rebuild
  mid-gesture destroys the row being dragged. The list drag works in
  the owner's real app; the modal drag does not — both facts are
  evidence for the contract-lines difference.
- **3D — the basic bar.** `.tf-bar` is a 4px unlabelled track
  (styles.css:1522-1523) with no striped language, while the row's
  `.rbar.dl` is the house bar: 8px, 999px-rounded, inset-shadow track,
  the two-shade green striped crawl (styles.css:613-623) — the look
  the owner means by "our striped good looking bar with more weight".
- **3E — the untitled priority column.** The tier selects carry only
  an aria-label and a tooltip; no visible header. The owner's copy
  names the values **low, medium, high** — today the middle value
  reads "Normal" (main.ts:1982).
- **3F/3G — the weak CTA and no close.** The modal has one `btn`
  "Done" (index.html, dlg-torrent) — a gray pill — and no × close
  affordance.
- **3J — the copy.** The hint (main.ts:1947-1949) explains the
  mechanism ("High files finish first, Low files wait — … can't split
  speed …") instead of the result.
- **4 — the 100% flash.** updateBar (main.ts:937-959): when the size
  is unknown, the function returns **without setting a width**
  (main.ts:955) and the `indet` class paints the band — for the
  non-downloading states that band is `width: 100%; opacity: .35`
  (styles.css:672): **a full-width fill that reads as 100%**. The
  moment the size lands, the fill drops to ~0% and climbs — the flash.
  The same family: the inspector resets the fill to `width: ""`
  (main.ts:1224) and the reduced-motion guard parks even the
  downloading indeterminate band at full width (styles.css:1468-1469).

## §3 Session A — the New download window + the flash fix

**Scope: items 1, 2, 4.** All in download.ts / main.ts / the CSS; no
command changes.

### §3.1 The finding-peers motion (item 1, first half)

- The `.t-wait` spinner **keeps moving under `prefers-reduced-motion:
  reduce`** — it is an essential status indicator (the WCAG
  2.3.3 essential-activity exemption), so the guard's `.spinner`
  kill gains a scoped exception for the torrent wait state. Every
  other animation keeps the standing guard.
- The wait line gains the **elapsed-seconds counter** exactly like
  mediaView's (download.ts:182-189): "Finding peers who share it… 12 s"
  — a liveness cue that does not depend on any animation setting.
- The QA proves motion by **computation, not eyeballing**: two frames
  300 ms apart, the spinner's bounding box pixel-diffed — a non-zero
  diff under BOTH media states (normal and emulated reduced motion)
  is the PASS.

### §3.2 The Start download button as a loading container (item 1, second half)

- While the probe runs, the Start download button carries an
  **indeterminate green sweep** inside itself (the `indet-travel`
  language, styles.css:673) and stays disabled; when `probe_torrent`
  resolves, the sweep stops, the button becomes the solid green
  primary (enabled, focused — the focus call already exists).
- **No percentage ever appears on the button** (§5 of the group
  manager spec: real numbers only) — peer discovery has no knowable
  duration, so the treatment is the sweep, never a fake fill fraction.
- On probe failure the button returns to its plain disabled state and
  the wait line shows the error (the current path).

### §3.3 The magnet details — "what was I trying to download?" (item 2)

- torrentView parses the magnet URI **client-side on arrival**:
  - `dn=` (percent-decoded) → shown in the name input as the interim
    title — `esc()`'d like every interpolated string (a magnet's dn
    is untrusted text);
  - `xt=urn:btih:` → the short hash (first 8 chars) in the sub-line
    beside "Magnet link";
  - `tr=` count → "Magnet link · 3 trackers" when present.
- The "Selected" row reads "Resolving…" (muted) instead of a bare
  "—" until the metadata lands, then the real "N of M files · size".
- When `probe_torrent` resolves, the dn/hash interim values are
  replaced by the torrent's real name and file list (the current
  behavior). No dn in the link → the hash line alone ("Untitled
  magnet" is honest when even the dn is absent).
- Contract: **the window answers "what was I trying to download?"
  before any peer is found** (what the link says), and fully after
  (what the torrent says).

### §3.4 The flash fix — the bar starts at absolute zero (item 4)

- The contract: **the fill never paints wider than real progress.**
- The unknown-size, not-yet-downloading indeterminate band
  (`width: 100%; opacity: .35`, styles.css:672) is **retired** — an
  unknown size paints **no fill at all**; the row's status text
  ("Connecting…", "Starting…") carries the state.
- The downloading-unknown-size band keeps its 30% traveling form
  (styles.css:671 — it reads as activity, not as a full bar), and the
  reduced-motion guard stops parking it at full width
  (styles.css:1468).
- All three surfaces: the row bar (updateBar), the download window's
  segbar, and the inspector bar (main.ts:1224's `width = ""` reset —
  an unset width on a block-level `i` fills the track).
- QA evidence: the mock lane drives the creation sequence
  (size-unknown event → size-known event at ~1%) and **DOM-measures
  the fill width at every step** — never wider than the first real
  progress, and the first known-size paint reads 0%.

## §4 Session B — the files modal, the visual lane

**Scope: items 3A, 3B-styling, 3D, 3E, 3F, 3G, 3H, 3J.** The
structure per the owner's H, in one `dlg-torrent` rebuild:

```
[×]
Heading            (the torrent's name)
Metadata           (N files · size · N downloading)
────────────────────────────────────── (the border)
Maximum simultaneous downloads : (styled dropdown)   ← §5.2 wires it
Files at a time : (styled dropdown)
Drag and drop: use the handle to set the order downloads finish in.
──────────────────────────────────────
[the file list — grip · name · progress label · bar · priority]
                                    [Done — the primary CTA]
```

### §4.1 Spacing and rounding (A)

- No content on an edge: the modal's inner insets, the head spacing,
  the list gap (2px today) and the foot padding move to the app's
  card rhythm (the same language as `dlg-review` / `dlg-delete`);
  every corner that rounds elsewhere rounds here. Exact px follow the
  existing design tokens; the contract is the VLM verdict on the
  captures: nothing crammed, nothing clipped, consistent with the
  rest of SwiftDL+.

### §4.2 The styled dropdowns (B-styling, E)

- `styledSelect` moves to a shared home (util.ts) and serves both
  windows; the modal's cap select, the per-row tier selects and the
  new max-simultaneous select all render through it — **no bare
  `<select>` is visible in the modal**. The native element stays the
  value holder (the component's own contract, download.ts:437).

### §4.3 The Bandwidth priority header + the value labels (E, J)

- A visible column header: **"Bandwidth priority"**.
- The UI value labels become **Low / Medium / High** (the owner's
  copy; today's middle value reads "Normal"). The serialized tier
  numbers are untouched (0 = Medium, 1 = High, 2 = Low) — a label
  change only, recorded in DECISIONS when it lands.
- The per-select tooltips keep the behavior words ("downloads first",
  "waits until the rest finish"); the honesty sentence ("SwiftDL
  can't split speed between files") moves to the header's tooltip —
  always true, no longer the visible paragraph.

### §4.4 The bar upgrade + the progress label (D)

- `.tf-bar` inherits the `.rbar.dl` language: 8px height (from 4px),
  the 999px rounded track with the inset shadow, **the two-shade
  striped crawl while the file downloads**, the solid green done
  state, the 3px minimum fill.
- The size cell becomes the **progress label in the owner's format**:
  `678 MB · 10% (67 MB)` — total, percent, downloaded; 0% shows the
  total alone; 100% shows `678 MB · 100%`. The label survives the
  375px collapse (the bar may not).

### §4.5 The CTA and the close (F, G)

- **Done** becomes the green primary CTA with proper foot spacing.
- An **× icon button** joins the modal's top-right (`aria-label
  "Close"`, the native Esc path unchanged); both close the dialog.

### §4.6 The copy (J)

The hint paragraph is replaced by the owner's three result-oriented
lines (house-polished, the owner's words kept):

- **Maximum simultaneous downloads:** how many files download at the
  same time.
- **Bandwidth priority:** Low, Medium or High. Pick **High** for
  files you want to download faster.
- **Drag and drop:** use the handle to set the order downloads
  finish in.

## §5 Session C — the functional lane + the release

**Scope: items 3B-setting, 3C; then the release.**

### §5.1 The drag fix (C)

- **Primary fix — the effect contract**: the modal's dragstart sets
  `dataTransfer.setData` **and `effectAllowed = "move"`**, and the
  dragover sets `preventDefault()` **and `dropEffect = "move"`** —
  mirroring the working list drag line-for-line (main.ts:1786-1805).
- **Stability leg**: tfBuild's `replaceChildren` never fires
  mid-gesture — a dragging flag defers the rebuild until the drop
  (or the dragend) completes; live updates keep the in-place path.
- **The diagnostic protocol**: the sandbox cannot exercise native
  DnD, so the QA asserts the source contract (the three lines above
  present, the suppression flag wired) and the **owner verifies live
  in the real app** at the checkpoint. If the contract lines still
  leave the drag dead in the owner's app, the pre-spec'd fallback is
  a pointer-based drag (mousedown/move/up on the grip — the same
  event family the webview provably delivers), its own follow-up
  session.
- Alt+arrows (the keyboard path) stays, and its discoverability is
  re-checked against the grip's tooltip.

### §5.2 The Maximum simultaneous downloads control (B)

- The styled dropdown in the §4 structure: options **1 2 3 4 5 +
  Custom**; the current value preselected. **Custom** reveals a
  number field (1-10, the Settings stepper's range) and an **Apply**
  button; applying writes through the existing settings save path —
  the same `max_concurrent` the Settings → General stepper edits,
  taking effect live (the queue re-plans on the next start pass).
- **The honest scope**: this is the app-wide "across every queue"
  setting, surfaced in the modal per the owner's ask; the modal and
  the Settings page read and write the same value. The fresh-install
  default stays **3** (settings.rs:252); the owner's sketch said
  "[default 1]" — the dropdown mirrors the standing setting rather
  than changing the app default, and changing that default is the
  owner's separate call, not smuggled in here.
- Completed torrents: the control renders disabled (the §10.8
  read-only rule).

### §5.3 The release

- v0.13.11 (the pre-set next position) rides at the lane's end, the
  full #103/#104 recipe — the extension assets, the publish, the
  out-of-CI Windows installer, the three-way SHA256SUMS uploaded
  last — after the whole lane is battery-green and the QA lane
  carries its PASS verdict. An earlier release at any checkpoint is
  the owner's call (a Session-A-only 0.13.11 with the modal lane
  shipping as 0.13.12 is the natural split if wanted).

## §6 The QA lane (computed evidence + VLM rounds)

The lane lives at `qa/ux-fixes-1/`, its README carrying the table
and the verdicts, the house shape:

- **The New download window (Session A)**: the magnet-phase capture
  (the spinner card + the sweep button + the dn title visible), the
  two-frame pixel-diff motion proof (§3.1) under both media states,
  the resolved capture (the green button, the file list).
- **The flash (Session A)**: the creation-sequence fill-width trace
  (§3.4) — a DOM-measured series proving never-wider-than-real.
- **The modal (Session B)**: light, dark and 375px-narrow captures —
  the new structure, a styled dropdown open, the bar labels, the CTA,
  the close button; the VLM round checks the §4.1 contract (spacing,
  rounding, nothing clipped) plus a11y (§10.6 unchanged).
- **The drag (Session C)**: the synthetic drop sequence (the existing
  lane's method) + the new source-contract asserts + the owner's
  live verification note recorded in the README.
- **VLM rounds per session** in the house protocol: every claim
  checked by measurement or source, refuted findings recorded, real
  finds fixed honestly with the captures retaken.
- `tools/test_torrent_modal.cjs` grows with every session's contract
  asserts (the tier relabel, the header, the copy lines, the drag
  contract lines, the max-simultaneous wiring, the flash rule), and
  the npm run check count grows with them.

## §7 The guardrails (standing + lane-specific)

- The standing house rules all hold: plain comments, `esc()` on every
  interpolated string (the magnet's `dn=` doubly so — it is untrusted
  text), native elements, §10.6 a11y, 375px responsive, direct
  commits to main with honest prefixes, fetch before push, never
  force-push, the battery green before AND after every session's
  changes, no signing (CI parity).
- The **inert-until-used invariant stays pinned** (all-Normal + cap
  All = the v0.13.9 behavior, bit-for-bit — the two tests); this lane
  is UI-layer and does not touch the window semantics.
- Engine crate, RPC/MCP surface, extension, identifiers: untouched.
  No new commands — everything rides `probe_torrent`,
  `set_torrent_files` and the settings save path.
- Real numbers only: no fake progress on the button (§3.2), no fake
  defaults in the max-simultaneous control (§5.2), the percent label
  computed from real per-file progress (§4.4).
- The two live_* tests stay the on-demand ignored pair.

## §8 Checkpoints, commits, releases

- **Session A** (§3): implement, battery before/after, the QA lane's
  first captures + VLM round, `docs` records, commit + push.
- **Session B** (§4): implement, battery, captures + VLM round,
  records, commit + push.
- **Session C** (§5): implement, battery, the drag verification,
  records — then the v0.13.11 cut + the full release recipe.
- Every session ends with NEXT-SESSION.md rewritten for the next
  checkpoint, and the kickoff prompt relayed to the owner.
