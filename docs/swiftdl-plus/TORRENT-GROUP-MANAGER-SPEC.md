# SwiftDL+ — Torrent Group Manager + Clear-list Without Confirmation

> **The lane's authority.** The owner's 2026-12-25 asks, after the 0.13.9
> publish closed: (a) a magnet link that carries many files — a TV season,
> a discography — is a **group of downloads**, treated as one: a badge on
> the download row marking multi-file torrents, clicking the row opens a
> files modal listing what the magnet is downloading, and inside it
> per-file priority **Low / Normal / High** and a draggable "..." grip to
> change the order — **the uTorrent model**: mark ep1/ep2 High and they
> finish first, so watching starts while the rest arrive; (b) the small
> separate ask, same lane: **Clear list clears completed downloads with no
> confirmation by default** (the not-downloaded ones remain), with a
> Settings toggle to bring the confirm back.
>
> This spec was lost with the sandbox recycle between the 0.13.9 session
> and this one (it was a working-tree file, never committed). It is
> reconstructed from the kickoff digest, which carried its full §-level
> content; §15 records the owner's answers as the kickoff relayed them.
> Nothing was left to decide: the owner answered the open questions on
> 2026-12-25 and the resolutions below are those answers.

## Table of contents

1. §1 The asks, verbatim intent
2. §2 What exists today
3. §3 Engine facts (verified against librqbit 9.1.0 crate source)
4. §4 What the modal never does
5. §5 House rule: real numbers only
6. §6 Data model — the Item fields
7. §7 Window semantics — tiers, order, cap, stall valve, reporting
8. §8 The command surface
9. §9 The row — badge and open paths
10. §10 The files modal
11. §11 The mock fixture
12. §12 Acceptance checklist
13. §13 Build order (one commit per step where sensible)
14. §14 Clear list without confirmation
15. §15 The owner's answers (2026-12-25)

## §1 The asks, verbatim intent

A magnet link that carries many files — a TV season, a discography — is a
group of downloads, and the owner wants it treated as one:

- a **badge on the download row** marking multi-file torrents;
- **clicking the row opens a files modal** listing what the magnet is
  downloading;
- inside it, **per-file priority Low / Normal / High** and a **draggable
  "..." grip** to change the order — the uTorrent model: mark ep1/ep2 High
  and they finish first, so watching starts while the rest arrive.

Plus the small separate ask, same lane: **Clear list clears completed
downloads with no confirmation by default** (the not-downloaded ones
remain), with a Settings toggle to bring the confirm back.

## §2 What exists today

- A torrent is added through the New download window's torrent view: the
  file list is probed (`probe_torrent`), checkboxes choose files, and
  `AddRequest.torrent_files` (a `Vec<usize>` of indexes, empty = all)
  rides into the Item as `torrent_files`. Its presence marks the download
  as a torrent.
- `torrent::run()` adds the torrent once with `only_files` from the
  chosen set, then a 500 ms loop reads `handle.stats()` and stores
  `progress.total = stats.total_bytes` /
  `progress.downloaded = stats.progress_bytes` (only once live), notes
  peer counts, and breaks on `stats.finished`.
- The row has no torrent-specific affordances; the progress window's Files
  line reads `N selected` / `All`.
- Clear list (`askClearCompleted`) always opens the `dlg-delete` confirm.
- There is no per-file anything after the add: no reorder, no priority,
  no live per-file progress.

## §3 Engine facts (verified in crate source)

librqbit 9.1.0 — verified against the crate source, not guessed:

1. **There is no per-file bandwidth priority.** No API splits bandwidth
   between a torrent's files; nothing in the engine weighs one file
   against another. Any UI that promises a bandwidth percentage is a lie
   and this spec forbids it.
2. **`Session::update_only_files` is public** — it swaps the live
   selection (the wanted set) on a running torrent handle. This is the
   one honest lever: change which files the engine is working on, and it
   decides when.
3. **The piece picker is filename-sorted within any selection.** Give it
   ep1 + ep20 and it still interleaves pieces by filename order across
   the whole wanted set — which is exactly why a naive "select
   everything, mark two High" reproduces the "some from ep1, some from
   ep20" spread the owner wants gone.
4. **`stats.file_progress`** exists per file (a `Vec` aligned with the
   file indexes); `stats.total_bytes` covers ALL files, wanted or not —
   so reporting the wanted-set totals from `total_bytes` is wrong when a
   selection exists (§7.2).
5. `stats.finished` is the engine's "all wanted files done" — a fine
   completion signal **only** when the wanted set is stable; with live
   selection changes the honest completion is "every wanted file done"
   (§7.4).
6. No fork, no reaching into `pub(crate)`, no streaming-path hacks. The
   tier-exclusive window over `update_only_files` is the whole honest
   feature.

**The uTorrent rule** (the owner's model): mark ep1/ep2 High and they
finish first, so watching starts while the rest arrive. The honest
implementation of "finish first" is a finishing order, not a bandwidth
split: the window drains High before Normal starts.

## §4 What the modal never does

- The modal never adds or removes wanted files. The wanted set is fixed
  at add time (the New download window's checkboxes). The modal manages
  order and tiers over that fixed set; a file not chosen at add time
  never appears in the modal (it isn't being downloaded), and no control
  in the modal adds it.
- The modal never promises a bandwidth percentage. Tiers are finishing
  order, stated as such (§10.5).
- The modal never fabricates numbers (§5).

## §5 House rule: real numbers only

Every number the UI shows is real: per-file progress comes from
`stats.file_progress`; speed only as a UI-measured delta with its
"estimate" title (§10.3); nothing invented, nothing decorative. A file
with no live data shows "—", never 0%.

## §6 Data model — the Item fields

All `Option` + `#[serde(default)]` so every pre-lane `downloads.json`
loads unchanged (the established migration pattern):

- `torrent_file_info: Option<Vec<TorrentFileEntry>>` — the manifest
  captured at add time: `(path, size)` per file, all files, probed
  order. Only written when the probe ran (multi-file torrents with the
  add window's file list; the path also carries single-file torrents so
  the modal has something to show).
- `torrent_file_order: Option<Vec<usize>>` — the drag order over the
  manifest's indexes. `None` = the manifest's own order.
- `torrent_file_priority: Option<Vec<u8>>` — one tier byte per manifest
  index. **Encoding: 0 = Normal (the default byte), 1 = High, 2 = Low.**
  Ranked High (1) → Normal (0) → Low (2); **the rank is not the byte
  value** — sort by (tier-rank, position-in-order). `None` = all Normal.
- `torrent_parallel: Option<usize>` — the cap, how many files at a time
  the window admits. `None` = All (no cap).
- Live-only (`#[serde(default, skip_deserializing)]`), reported in the
  downloads event:
  - `torrent_file_progress: Option<Vec<u64>>` — bytes done per file
    (manifest-aligned), from `stats.file_progress`.
  - `torrent_selected: Option<Vec<usize>>` — the current window (the
    indexes currently admitted into the wanted set driving the engine).

`TorrentLayout` (in `torrent::Job`, not the Item): the tuple the run task
works from — manifest + order + priorities + cap — with the pure window
function (§7.1). The Item keeps the serde-surviving fields; the Job
carries the working layout; `set_torrent_files` (§8.1) updates both.

## §7 Window semantics

### §7.1 The tier-exclusive window — `window()`

A **pure** function over the layout (unit-testable without the engine):

```
window(manifest, order, priorities, cap) -> Vec<usize>   // the admitted set
```

Rules:

1. Partition the wanted files by tier: High, Normal, Low.
2. **Tiers are window-exclusive: one tier's non-done files at a time.**
   High drains before Normal starts; Normal before Low. Rationale
   (owner's answer 3, §15): librqbit's piece picker is filename-sorted
   within any selection — mixing tiers in one wanted set reproduces the
   "some from ep1, some from ep20" spread the owner wants gone.
   Window-exclusivity is the only honest way tier order shows up in
   finishing order.
3. Within a tier: the drag order decides, capped at `cap` files
   ("files at a time"); `None`/0 = All.
4. A file already done anywhere in the set is always admitted (it costs
   nothing — it's finished; keeping it selected is harmless) — actually:
   a done file never blocks a slot and never re-appears as work; the
   window admits only non-done files of the active tier, up to cap,
   plus every done wanted file (so the engine's wanted set stays
   monotone — never un-selects a file that has bytes, which would
   discard check state).
5. All-Normal + cap All = every wanted file at once — **the
   v0.13.9 behavior, bit-for-bit.** The inert-until-used invariant,
   pinned by a test.
6. **The stall valve:** if the active tier's admitted window has made no
   byte progress for 15 minutes (a held-out file behind dead peers), the
   window widens to admit the next file(s) — the tier order still holds
   for what finishes first, but one stalled file must not starve the
   whole tier. The valve resets when progress resumes. The 15-minute
   figure is a named constant. This rule is about admission, not
   bandwidth.
7. Empty wanted set → empty window.

**Ranking note (the encoding trap):** tier byte 0 = Normal, 1 = High,
2 = Low. The RANK order is High → Normal → Low, which is byte order
1 → 0 → 2, NOT byte ascending. Sort by (rank, position-in-order) with
rank(High) < rank(Normal) < rank(Low).

### §7.2 Reporting (the honest totals)

`progress.total` / `progress.downloaded` become the **wanted-set sums**
from `stats.file_progress` — NOT `stats.total_bytes` (which covers all
files, wanted or not; §3.4). With no selection-restriction (all files
wanted) the sums equal the old numbers — the inert case holds. The
per-file progress vector rides the TorrentLive shared state out (§6).

### §7.3 Applying a new window

`update_only_files` on the handle, live. The pause→update→unpause cycle
when the engine refuses a live swap from a finished state: pause the
torrent (the engine's own pause), apply, unpause — a cycle the owner
never sees (no status flicker in the row; it stays "Downloading"). A
magnet still initializing (metadata not yet arrived) defers the
window-apply until the metadata exists — the add path already waits for
the engine's own readiness before stats exist.

### §7.4 Completion

Completion is **every wanted file done** — derive it from
`file_progress` over the wanted set; `stats.finished` alone is NOT
completion (a selection change mid-flight can leave `finished` stale or
late). The backfill: when the last wanted file completes, any remaining
manifest files are not wanted and were never downloaded — the item's
files stay as they are, the run loop breaks Completed, and the seeding
choice applies as before.

## §8 The command surface

### §8.1 `set_torrent_files` (one command)

`set_torrent_files(id, order, priorities, cap)` — one command carries
order + tiers + cap together (a single gesture in the modal is one
authoritative write, not three). Validation in the house string-error
style: the id must be a torrent with a manifest; order must be a
permutation of the manifest indexes (or None); priorities same length,
bytes in 0..=2; cap None or 1..=manifest len. Persistence under the
manager lock (the Item fields), the control channel to a running task
(§7.3), and the inert guarantee: a call that lands all-Normal + cap All
must not change what the engine is doing (it may still write the fields
— the fields are the truth of what the user set; the window is derived).

### §8.3 Untouched surfaces

Engine crate, browser extension, native messaging, RPC/MCP surface,
identifiers: **untouched**. `set_torrent_files` joins `commands.rs` only.

## §9 The row — badge and open paths

- **The badge:** a stack icon (two files overlapping — the established
  two-tone family idiom) on the row's tile corner or beside the type
  glyph, marking multi-file torrents (manifest with > 1 file). Single
  file torrents show no badge (they are not groups).
- **The meta line** gains "N files" for multi-file torrents (the count
  of manifest files; "8 of 10" when a selection exists).
- **Open paths** (any one opens the modal): single-click on the row
  opens it **and selects the row** (a multi-file torrent row's primary
  click affordance is the group; Ctrl/Shift-click stay multi-select —
  the plain click is the one that opens); double-click opens (it already
  selected on the first click); Enter opens when the row is selected;
  the item menu gains "Manage files".
- Rows that are not multi-file torrents keep today's click behavior
  exactly (select; double-click toggles/open per today).

## §10 The files modal

### §10.1 Shell

`dlg-torrent`, a native `<dialog>` (the `dlg-*` `showModal()` idiom),
titled with the torrent's name. Header: name + total size + the honest
hint (§10.5). Summary chips: wanted count, done count, tier counts.
The cap select: "Files at a time: All / 1 / 2 / 3 / 5" (a `<select>`
in the styled-select idiom or the seg control family — one widget, the
house style's native-first rule wins: a styled `<select>`).

### §10.2 File rows

Each row: the grip ("..." drag handle, the main list's grip contract —
HTML5 drag with the private-MIME discipline; **synthetic DragEvent
works headless**, the QA lane rides it), a status glyph (done = check,
active = downloading animation state, waiting = clock/dot), the name,
the size, a mini progress bar (real `file_progress/size`), the speed
(UI-measured delta, §10.3), and the tier select (Low / Normal / High).
Rows are dense (the list's row language, not the settings' set-row
language).

### §10.3 Speed, honestly

Per-file speed is a UI-measured delta of `file_progress` between
downloads events, shown as an estimate — the title reads "estimated
from recent progress" — never presented as an engine-reported figure.
Zero-progress active files show "—" not "0 B/s" (an estimate of zero is
not a zero measurement).

### §10.4 Live updates + focus

The modal updates its rows from the downloads event (the same event
the main list rides — the modal is open over the live item). Row
elements are keyed (the slot-cache idiom): text and bars update in
place; a reorder re-inserts rows (carrying focus the main list's way).
Tier selects and grips stay interactive mid-update; a tier change the
user is making is never clobbered by an event render (change applies
immediately per gesture, §10.2's immediate apply).

### §10.5 The honest hint

One line, in the modal, plain words: what the tiers do. Wording
(roughly, the QA pass polishes): "High files finish first, Low files
wait — the cap sets how many files download at once. SwiftDL can't
split speed between files; it downloads in the order you set." The UI
copy **never** promises a bandwidth percentage. Tier-select tooltips:
High — "downloads first"; Low — "waits until the rest finish"; Normal
— "downloads after High files".

### §10.6 A11y contract

The modal is a native dialog (focus trap for free, Esc closes — the
`dlg-*` idiom). The grip is a real button with an accessible name
("Reorder file in download order — drag, or use the arrow keys");
Alt+ArrowUp/Down moves the focused file (Alt+arrows, the row-grip
keyboard contract). The tier select is a labeled `<select>` per row
("Priority for <file>"). The status glyph is not the only signal — the
row's state rides the name's title and the mini bar's aria. The
modal's live region announces reorders ("Moved <file> to position N")
and tier changes.

### §10.7 Responsive

`clamp()` widths, the file rows collapse gracefully at narrow widths
(speed column hides first, then the mini bar), and nothing overflows
at 375px.

### §10.8 The state table

- Completed files: read-only manifest rows — done glyph, full bar, the
  tier select disabled (a finished file's tier means nothing; changing
  it is a no-op on the outcome).
- Active tier files: enabled rows, admitted in the window.
- Waiting files: enabled rows (their tier/order changes apply — the
  next window derivation sees them).
- A completed TORRENT (item-level completed): the modal becomes a
  read-only manifest — every row read-only, the cap select disabled,
  the honest hint replaced by "Download complete".

## §11 The mock fixture

`mock.ts` gains a torrent group fixture (the mock mirrors `window()`
for the fixture only — the pure function's semantics, reimplemented
for the preview backend): **Terra Nova S01**: 10 episode files (plus
none extra — 10 files), 8 wanted (2 unchecked at add), non-natural
order (shuffled manifest order), one file High, one file Low, cap 3,
and a `schedule()`-adjacent stepper that advances file progress
**through the tier-exclusive window semantics** — visible tier by
tier, file by file, so the QA captures show the window moving. The
mock's `set_torrent_files` mirrors the command's validation and
refusals.

## §12 Acceptance checklist

A multi-file mock torrent (the fixture):

1. shows the badge on its row;
2. opens the modal from single-click, double-click, Enter, and the
   item menu's "Manage files";
3. lists the 10 manifest files (8 wanted, 2 not — shown as not-chosen
   or hidden per §4: hidden, they're not downloaded);
4. reorders by drag (the grip) and Alt+arrows;
5. changes tiers (High/Normal/Low selects);
6. caps to 3 (the select) and the window visibly narrows;
7. advances visibly tier by tier, file by file, in the order set;
8. survives pause/resume with order+priorities intact;
9. an untouched all-Normal torrent behaves exactly as v0.13.9 (the
   inert proof — pinned by a test, not just observed);
10. every number shown is real (progress from file_progress; speed
    the UI delta with its estimate title);
11. Clear list removes completed items with no dialog by default,
    keeps the not-downloaded ones, and the Settings toggle restores
    the confirm (the §14.3 tests).

## §13 Build order (one commit per step where sensible)

1. **Pure Rust core** — the Item fields (§6), `TorrentLayout` in
   `torrent::Job`, the pure `window()` (§7.1) + the stall-valve
   admission helper, their unit batteries, the serde back-compat
   round-trip test.
2. **`torrent::run()` wiring** — initial window at `add_torrent`
   (only_files), the 500 ms loop's control-channel arm and
   window-advance check, `update_only_files` apply (§7.3), the stall
   valve (§7.1 rule 6), the reporting change (§7.2), the TorrentLive
   shared state out, the §7.4 backfill, wanted-set completion.
3. **`set_torrent_files` command (§8.1)** — validation, persistence,
   the control channel to a running task.
4. **UI plumbing** — api.ts types, download.ts passes
   `torrentFileInfo` from the add window's probe, mock.ts fixture
   (§11).
5. **Row (§9)** — badge, meta line, open paths, "Manage files".
6. **Modal (§10)** — the full §10 surface.
7. **Clear list (§14, separable — anytime after step 1).**
8. **Tests + QA** — `tools/test_torrent_modal.cjs` into
   `npm run check`; the QA lane `qa/torrent-group-1/`; records.

## §14 Clear list without confirmation

### §14.1 The behavior

- Default (new setting `confirm_clear_completed: bool`, **default
  `false`** — the owner's no-confirm ask): Clear list removes every
  completed download from the list **with no dialog**, in the same
  single `remove` call the confirm path rides (`deleteFiles: false` —
  files stay on disk), the not-downloaded ones untouched, the same
  selection cleanup, the same toast ("Cleared N completed downloads").
- The toggle ON: `dlg-delete` shows exactly as today (the §14.3
  contract: Cancel keeps everything, OK removes with the checkbox's
  choice).
- Clear list stays a **list action**: completed items only, never
  files, never the not-downloaded ones. The toggle only decides whether
  `dlg-delete` shows.
- `#[serde(default)]` + `impl Default` — older settings.json loads with
  the no-confirm behavior (the owner's chosen default).

### §14.2 The Settings row

General section, the `set-ask` family markup, beside "Confirm browser
downloads": a `set-row` switch labeled "Confirm clearing completed" —
b: "Ask before Clear list removes completed downloads". The id:
`set-clear-confirm`.

### §14.3 Tests

- The no-confirm path calls `remove` with the completed ids,
  `deleteFiles: false`, no dialog shown (a `dlg-delete` open-count
  assert in the mock/headless test).
- The confirm path (toggle on) shows the dialog; Cancel keeps
  everything; OK removes.
- The not-downloaded ones never ride the call.
- The source contract: `confirm_clear_completed` in Settings (Rust +
  api.ts + mock.ts), the index.html row, the `askClearCompleted`
  branch.

## §15 The owner's answers (2026-12-25)

The kickoff relays these as the spec's recorded resolutions (§15):

1. **What does "priority" mean honestly?** (asked because librqbit has
   no per-file bandwidth split) — Answer: the uTorrent outcome is the
   goal — High files finish first so watching starts while the rest
   arrive. The finishing-order window IS the feature; the UI copy
   never promises a bandwidth percentage.
2. **Tier semantics: mixed or exclusive?** — Answer: exclusive windows,
   one tier's non-done files at a time; High drains before Normal
   starts. (Because the piece picker is filename-sorted within any
   selection: mixing would reproduce the ep1/ep20 spread the owner
   wants gone.)
3. (Same as 1/2's rationale — recorded as the answer to the
   "why exclusive" question.)
4. **Clear list default?** — no confirmation by default; a Settings
   toggle brings the confirm back. Files stay on disk in the
   no-confirm path; the not-downloaded ones remain untouched.

Nothing is left to decide; the build order (§13) is the implementation
contract.

---

*Reconstructed 2026-12-25 by the session that implements it. The
original file was lost in the sandbox recycle; the kickoff digest
carried its full content and this reconstruction is faithful to it.
Any deviation found between this text and the code's reality is
recorded in DECISIONS.md the house way.*
