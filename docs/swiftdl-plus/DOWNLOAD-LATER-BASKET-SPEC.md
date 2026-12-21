# SwiftDL+ — The Download-later Basket Spec (Session 8)

| | |
|---|---|
| Authored | 2026-12-22 (the session after the Session 7 wrap-up) |
| Status | Shipped — see `DECISIONS.md` #74 |
| Base line | `main` @ `861da4d` (docs-only on the v0.12.0 cut `f67590f` / `c7dc4d6`) |
| Plan | 1 working session; release only on the owner's directive |
| Companion docs | `NEXT-SESSION.md`, `DECISIONS.md` (#74), `PROGRESS.md`, `TEST-RESULTS.md`, `qa/session-8-later/` |

The owner's directive, quoted verbatim (chat, 2026-12-22):

> To test queue, I selected a download and checked download later, in
> this way I already had one download item, waiting to be downloaded, so
> logically the queue button of start queue should have brighten up but
> it didn't.
>
> There are two types of download:
>
> Instant and right now download = no queue, it's downloading and finishes.
> Download later = queue, so queue items must be activated for every
> item that is either in queue or download later selected. which in this
> case it didn't.
>
> Also we should add another list item in the sidebar:
>
> All Downloads / In progress (currently being downloaded actively) /
> Download Later (aka queue) / Completed
>
> all download later download items or things that are stopped and not
> being currently downloaded will go to Download later part.
>
> In progress only shows items that are currently being actively downloaded.
>
> what do you think?
>
> actually i have another idea too, we need to weight options:
>
> if download is temporarily paused, it must remain on the in progress,
> (for example paused for 5 minutes), but if user changed their mind and
> they want to postpone this download to some later time in future it
> must go to download later (queue) section. so even progressing
> downloads, when getting paused, a new button must appear that make user
> able to move this download to download later basket.

The analysis reply offered five judgement calls, labelled (a)–(e); the
owner's answer was **"go with your recommendations"** — this spec is
those five recommendations, worked out to the last mechanic.

---

## 0. The working contract for this session

1. One session = this package. §2 (model), §3 (backend), §4 (UI),
   §5 (tests), §6 (QA), §7 (records). Nothing else; small cleanups
   inside touched files are fine.
2. Engine crate untouched (`crates/engine`); every identifier
   (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
   registry keys, updater identifiers, tauri.conf productName/bundle
   identifiers) untouched. The work extends the manager's state model
   and the UI's own surfaces, exactly like the queue-control pack did.
3. Full battery before and after (`app: npm run build && npm run check`;
   `node tools/test_extension.cjs`; `cargo test --workspace`), the
   sandbox rebuilt per `SETUP-RUST-ENV.md`. Direct commits to `main`
   with honest prefixes; fetch before push; never force-push.
4. No release: `[Unreleased]` accumulates in `CHANGELOG.md`; the
   `release_json_maps_to_the_update` fixture stays pre-positioned at
   v0.12.1 for the next real cut.

## 1. The bug the owner found — the dead Start button

The trace, in the shipped code:

- "Download later" sends `add_download` with `start: false`
  (download.ts `confirmView`).
- The manager births the item **Paused, origin User** — the queue-control
  pack's Session 1 decision: *"Download later is born paused as the
  user's choice — Resume queue must never release it"* (manager.rs,
  invariant 5 of the model doc §3).
- The toolbar's Start enablement counts only `queued` items as waiting:
  `canStart = !held && active === 0 && waiting > 0 && …` (util.ts
  `queueView`), `waiting = status === "queued"`.
- So a download-later item is invisible to all three queue commands:
  Start stays dark, the status reads Idle, and the only way out is a
  per-row Resume. Worse, the sidebar files it under **In progress**
  (its test is "anything not completed/error").

That is not a broken button; it is a model mismatch. The pack's model
says *download later = your personal pause, protected from the queue*.
The owner's model says *download later = queue membership*. Both are
coherent; they cannot both drive the same buttons. The owner's is the
better UX — the dead end is the proof — so this spec replaces the
pack's class assignment for download-later work and keeps the
protection only where the owner asked for it (the temporary pause).

## 2. The model — a fourth pause origin and the two classes

**Origins.** The pack gave every pause an owner: `user`, `globalhold`,
`shutdown`. This spec adds **`later`** — the queue's basket:

- **Born later**: "Download later" in any New-download surface births
  the item Paused with origin `later` (was `user`). The pack's
  invariant-5 comment is rewritten: Resume queue never releases a
  **user** pause — the later basket is the queue's own class and is
  released by the queue's own events.
- **Moved later** (the owner's weighting, made real): a new per-download
  action **Move to Download later** — on a transferring download it
  stops the transfer into the basket (the same checkpoint
  acknowledgement a pause has); on a waiting download it parks there;
  on a user-paused or hold-paused download it changes hands into the
  basket. A temporary pause stays what it was: `user`, protected,
  shown in In progress.
- **Moved back**: a per-row Resume (or Retry) on a later item takes it
  out of the basket to waiting, as today — "start this one now".

**The release events for the basket** (decision a — "later stays
literal; the button (or the schedule) is the gate"):

1. **Start queue** — releases every later item to waiting, then
   schedules. A nudge, never a bypass: the manual hold stays, the
   schedule stays, the ceiling decides how much.
2. **Resume queue** — clears the hold and releases the hold's work
   **and** the later basket.
3. **The start-at schedule firing** — `check_start_time` clearing the
   one-shot "Start the queue at" moment.
4. **The daily window opening** — the moment a closed window opens.

3 and 4 are one mechanism: `schedule()` observes the schedule gate
(start-at passed **and** window open) on every run and remembers the
previous observation in `Inner` (not persisted); a `false → true`
transition with no manual hold and no live shutdown operation releases
the basket. A boot into an open window is **not** an opening — the
first observation initializes the memory, so a restart alone never
starts later work. The manual hold and the shutdown operation are not
schedule events; Resume queue and Cancel shutdown own those releases.

**The two download classes** (the owner's first paragraph):

- **Instant** — "Start download": not queue work. It starts right away,
  even under the manual hold (decision d: it no longer releases the
  hold or the work the hold held — Resume queue owns that; the
  implementation is the expedite set below). The schedule and the
  global ceiling still gate it, exactly as the pack's Start download
  did under a start-at or closed window.
- **Queue** — everything the queue commands can act on: waiting
  (`queued`), the later basket (`paused`/`later`), and the hold's work
  (`paused`/`globalhold` while the hold stands).

**Start queue enablement** (decision b): the button lights whenever
the queue class has work — `waiting > 0` where waiting = queued +
later — even while transfers run; the `active === 0` requirement is
retired. The ceiling still decides how many actually start.

**What shows where** (decisions b/c, the sidebar):

- **All downloads** — everything (unchanged).
- **In progress** — actively transferring, **plus** downloads paused
  for the moment (origin `user` — the owner's "paused 5 minutes" — and
  the live shutdown operation's `shutdown` pauses). Waiting and later
  work moved out.
- **Download later** — the queue's basket: waiting its turn
  (`queued`), postponed into the basket (`later`), and stopped by
  Pause queue while it holds (`globalhold`). This is a display bucket
  only: no display arrangement ever writes back into the execution
  priority (the pack's §4.1 rule, restated).
- **Completed**, **Failed** — unchanged; an error is not "queued for
  later".

**No migration** (decision e): old saves carry born-later items as
`user`-paused and cannot be told apart from a deliberate pause; they
keep their old reading (resume individually). Old backends reading a
new save's `"later"` origin fail its deserialization — the same
downgrade seam the pack's `shutdown` origin opened; forward-only
updates make that acceptable.

**The expedite set** (decision d's mechanic): `Inner.expedite`, a
transient `HashSet<u64>` (never persisted). `add_download` with
`start: true` under a manual hold inserts the id; `schedule()` grants
expedited items a start budget computed with the hold ignored (the
schedule, the shutdown operation and the ceiling still gate); starting
consumes the entry; `pause`, `move_to_later` and `remove` discard it.
Without a hold the expedite budget is zero and everyone claims normal
slots — one budget, no double counting.

## 3. Backend (app/src-tauri)

1. `PauseOrigin::Later` — serde lowercase `"later"`; the enum doc
   rewritten (the born-paused clause moves out of `User`).
2. `add()` — born-later origin `Later`; the `req.start` critical
   section stops clearing `manual_hold`/releasing globally-held work
   and instead (under a hold) inserts into `expedite`. `events.born`
   unchanged (born-later still births stopped).
3. `move_to_later(ids)` — the owner's postpone action, mirroring
   `pause()`'s shape: running → `cancel_origin = Later` + cancel (the
   task's end records the pause, never optimistically); queued →
   Paused/Later (+ the `stopped_waiting` event pass pause() has);
   paused user/globalhold → origin flip to Later; paused later /
   shutdown / error / completed → untouched. Discards expedite
   entries. Persists.
4. `start_queue()` — `release_later` then schedule; persists when it
   released something.
5. `resume_queue()` — additionally releases the later basket alongside
   `release_globally_held`.
6. `release_later(items) -> usize` — the basket's release, the same
   positional stability the hold's release has.
7. `schedule()` — the gate-observation memory (`Inner.sched_gate_prev:
   Option<bool>`), the `false → true` transition releasing the basket
   when neither the manual hold nor a shutdown operation stands; the
   release survives the early return (persist + emit); `plan_starts`
   takes the expedite set and its budget.
8. `commands.rs` + `main.rs` — `move_to_later` registered.
9. `tidy_loaded_items` — unchanged for later (a crash mid-later stays
   later; the boot is not a release event). The `shutdown` arm and the
   `manual_hold` arm stay as they are.

## 4. UI (app/ui)

1. `api.ts` — `Commands.move_to_later: [Ids, void]`; `pauseOrigin`
   union gains `"later"`.
2. `util.ts` `queueView` — `waiting` = queued + paused/later (the
   held work stays out of "waiting", the pack's pinned reading);
   `canStart` drops `active === 0`; counts formulas unchanged.
3. `util.ts` — two pure bucket derivations for the sidebar, so the
   contract test runs them directly (the §18b pattern):
   `inProgressView(i)` (downloading; paused user/shutdown) and
   `laterView(i)` (queued; paused later/globalhold).
4. `main.ts` — `VIEWS.later` ("Download later", the clock glyph)
   between In progress and Completed; `VIEWS.active`'s test becomes
   `inProgressView`; `renderNav` inserts the row with its count; the
   later view's empty state ("Nothing for later" / copy per §6.2's
   idiom, no action where adding would not fill it — adding would:
   New download stays); the In-progress empty-state copy updated to
   the new membership.
5. `main.ts` `actions()` — a **Move to Download later** icon button in
   the row's action pill for downloading rows and paused rows whose
   origin is not `later`/`shutdown`; `act("later")` →
   `move_to_later`; the item menu gains the entry (enabled by the same
   eligibility); `manyMenu` gains the bulk entry.
6. Tooltips — Start's copy updated to "Start the queue — waiting and
   Download later downloads" (+ the scheduled variant), in
   `index.html`, `main.ts`, and the §18 contract pin.
7. `mock.ts` — parity: born-later origin, `move_to_later`, the
   start/resume releases, the expedite-aware `schedule()`, a
   `?queue=later` preview case (the owner's exact scenario: one
   download-later item, nothing else, Start lit) for the QA captures.

## 5. Tests

- **Rust** (`queue_hold_tests` + `queue_tests`, the pure-function
  harness): the born-later origin pin updated User → Later;
  `release_later` releases exactly the basket and nothing else;
  `resume_queue`'s release path (hold's work + basket, user pauses
  kept); `move_to_later`'s four arms (running origin stickiness,
  queued park, origin flip, untouched classes) via the marking pieces;
  `plan_starts` with the expedite budget (held: only expedited start;
  not held: one budget; schedule closed: nobody); the gate-transition
  memory (first observation initializes; false→true releases;
  held-transition does not); the `"later"` serde round-trip and the
  legacy `user` default.
- **Node contract** (`tools/test_download_dialog.cjs`): §18b's
  running-state Start pin flips to enabled (the honest change —
  decision b); new later-basket rows (idle with a later item: Start
  lit; later + downloading: Running with Start lit; held: Resume
  alone); a new group for the bucket derivations and the row-button
  eligibility matrix; the tooltip pin updated.

## 6. QA (qa/session-8-later/)

Mock-backed captures (light + dark), PIL-verified non-blank, a VLM
round: the owner's exact scenario (`?queue=later` — one download-later
item, Start lit, status honest), the default preview (Running with
Start lit under the new enablement), the sidebar's new Download later
view and its count, the redefined In progress view, the row pill's
Move-to-later button on a transferring row and on a paused row, and
the held preview (`?queue=paused` — the basket holding the hold's
work). The settings dialog re-applies the theme on save: dark captures
set `window.setTheme('dark')` AFTER the reload.

## 7. Definition of done

Battery green before and after; every change above shipped with its
tests; `CHANGELOG.md` `[Unreleased]` filled; `DECISIONS.md` #74, the
`PROGRESS.md` session log, `TEST-RESULTS.md` (baseline, battery, the
flip of the §18b pin explained), `VLM-RESULTS.md` and `NEXT-SESSION.md`
updated; committed to `main` and pushed. No release, no version bump —
the owner's next "release it" cuts it per the UX spec §7 lane.
