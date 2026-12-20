# Queue Control — Session 0 Audit, Architecture Map & Implementation Contract

**Plan:** `SWIFTDL-QUEUE-CONTROL-IMPLEMENTATION-PACK.zip` (repo root, owner
commit `f82e37b`, 2026-12-20). This audit follows
`implementation/SESSION-BY-SESSION-BLUEPRINT.md` Session 0 and is the
authoritative repository-side companion to the pack for Sessions 1–6.
The pack is the product contract; this document maps it onto the actual
checked-in code (code is authoritative over prose — EXECUTION-RULES §1).

**Audited at:** `main` @ `f82e37b` (clean tree; fresh clone).
**Scope of change in Session 0:** documentation only (plus the one stale
README line the blueprint permits) — no behavior change.

---

## 1. Repository state and conventions

- Stack: **Tauri 2 + TypeScript/Vite UI (no framework), Rust workspace**
  (`crates/engine` = `swiftdl-engine`, `crates/cli`, `app/src-tauri` =
  `swiftdl-app`). UI builds to `app/dist`, embedded by Tauri.
- Convention (DECISIONS #1, NEXT-SESSION.md): **direct commits to `main`**,
  no feature branches, never force-push, `git pull --ff-only` before work,
  fetch before push. Commit style: honest prefix + description.
- Session documentation conventions: this `docs/swiftdl-plus/` family
  (PROGRESS.md session log, DECISIONS.md numbered, NEXT-SESSION.md the
  standing next-session record, TEST-RESULTS/VLM-RESULTS for evidence,
  `qa/session-*` for screenshots). No AGENTS.md/CLAUDE.md exists.
- `CHANGELOG.md`: Keep-a-Changelog; `[Unreleased]` is **empty** and is
  reserved for user-facing product change — Session 0 changed no behavior,
  so it takes no changelog entry (Session 1 opens `[Unreleased]`).
- CI: `.github/workflows/ci.yml` runs on push to `main`/`master` and PRs —
  npm ci+build, `tools/test_filetypes.cjs`, `tools/test_download_dialog.cjs`,
  `tools/test_extension.cjs`, `cargo test --workspace`, `cargo build -p
  swiftdl-app` (Linux) + `cargo check` (macOS). Release: tag-driven
  `release.yml` (draft release from CHANGELOG, all platforms). Known issue:
  account-level Actions capacity wall (dispatch 422 since v0.9.9; the
  Windows installer cuts were made out-of-CI — NEXT-SESSION.md standing
  record). Assume CI may not run; report honestly what is observed.
- Full battery per the standing rules (rebuild the sandbox environment per
  `SETUP-RUST-ENV.md` before `cargo test --workspace`): `cd app && npm run
  build && npm run check`, `node tools/test_extension.cjs`,
  `cargo test --workspace`.

## 2. Architecture map — the surfaces this pack touches

### 2.1 Download engine (crates/engine)

| Path | Role |
|---|---|
| `crates/engine/src/download.rs` | `run(client, Request, Progress, CancellationToken, SpeedLimiter) -> Result<Outcome>`; `Outcome::{Completed, Paused}`. Pause = cancel token → task returns `Paused` promptly (`tokio::select!` on `cancel.cancelled()`). |
| `crates/engine/src/state.rs` | `SavedState` — the `.swiftdl` resume file beside the `.part` file; atomic write (tmp+rename); validators (ETag/Last-Modified/size/ranges) checked on resume. **This is the checkpoint machinery the scheduled shutdown must wait on.** |
| `crates/engine/src/lib.rs` | re-exports `run`, `probe`, `saved_remaining`, `saved_match`, `rebase_saved`, `resolve_dest`, `CancellationToken`, `SpeedLimiter`. |

### 2.2 Manager / scheduler (app/src-tauri/src/manager.rs — 2,000 lines)

`DownloadManager` owns **all queue state behind one `Mutex<Inner>`** (never
held across `.await`). `Inner`: `items: Vec<Item>`, `settings`, `running:
HashMap<u64, Running>`, `confirms` (New-download windows), `windows`,
`restart`, `events: EventGate`, `next_id`, `dirty`.

- **`Item`** (persisted in `downloads.json`): id, url, filename, path, size,
  downloaded, **`status: Status`** (`Queued|Downloading|Paused|Completed|
  Error`), error, category, **`queue: String`** (empty = Default), added_at,
  completed_at, resumable, headers, remaining, checksum, mirrors, verified.
  All new fields historically arrive with `#[serde(default)]` — the
  established backward-compatible migration pattern.
- **`schedule()`** (manager.rs:816) — THE dispatcher, called after
  add/resume/restart/set_queue/set_settings/finish/check_start_time, plus
  every ~5 s from the ticker. Under the single lock:
  - `held = settings.start_at > now_ms() || !daily_window_open(daily_start,
    daily_end, now)` → `free = 0` (no new starts). Running downloads are
    NOT interrupted by the window closing — preserved semantics.
  - else `free = max_concurrent.max(1).saturating_sub(running.len())` —
    **`max_concurrent` is already enforced as a total global ceiling across
    every queue** (running.len() counts all queues).
  - Per-item gate: `claim_queue_slot(&mut active, &settings.queues,
    settings.max_concurrent, &i.queue)` — per-queue caps from the named
    queues map; queues without an entry use `max_concurrent` as their cap
    (this includes the Default "" queue). `.take(free)` bounds starts.
  - Because start reservation happens entirely inside the single mutex,
    two queues can never double-claim the last global slot; the
    serialized-command requirement of the model doc is structurally met.
    Session 1 adds tests that pin this invariant.
- **`tick()`** every 500 ms (`start_ticker`): `check_start_time()` (one-shot
  `start_at` hold release → `schedule()`), `schedule()` every 10th tick
  (~5 s), live progress copy into items + `downloads` event + periodic save.
- **`pause(ids)` / `resume(ids)`** — per-id only. Pause cancels the
  running token (the task's `finish()` then writes `Paused` + saves state)
  and flips `Queued → Paused` directly. Resume: `Paused|Error → Queued` +
  schedule. **No pause-ownership exists** — `Status::Paused` conflates
  user-paused, born-paused ("Download later"), and (future) globally-held.
- **`add(AddRequest)`** — `start: bool` from the New-download flow:
  `start: false` ("Download later") is **born `Paused`**; `start: true`
  ("Download"/"Start download") is born `Queued`. `AddRequest.start` is the
  hook for the explicit-Start override in the model doc §3.
- **`download_next(id)`** — `move_to_front_queued`: moves a **Queued**
  item to the first queued position in the items vector (the queue order
  IS the `items` order among queued). The only reorder API today.
- **`set_queue(id, queue)`** — moves a stopped/queued item between named
  queues (validates against `settings.queues`; removed queues fall back to
  Default via `clear_removed_queues`).
- **`finish(id, result)`** — task end: writes progress/state into the
  item, `Completed|Paused|Error` transitions, notifications/sounds via
  `EventGate`, save + `schedule()`. **`when_done` fires here**:
  `idle = running.is_empty() && !items.any(Queued)` and a completion just
  happened; then `power(kind)` — **gaps vs the pack**: paused and failed
  items do NOT block the action, there is no failure review gate, and the
  action is one-shot (`when_done` reset to `"nothing"` — the once-per-batch
  protection; empty startup never fires it because it needs a completion
  event).
- **`power(kind)`** (manager.rs:1203) — "close" → `app.exit(0)`;
  "sleep"/"shutdown" via `std::process::Command` per platform (Windows
  `shutdown /s /t 60` + `rundll32` sleep; macOS `pmset`/`osascript`;
  Linux `systemctl suspend|poweroff`), fired 5 s after a notification.
  **Not injectable, not testable as-is** — Session 5 must extract a
  power-adapter boundary (fake adapter in tests; the current commands
  become the real implementation) while keeping typed, fixed argument
  lists (no string interpolation).
- **EventGate / ItemGate** — notification transition truth + dedup for the
  five download events (started/resumed/paused/completed/failed). Tracks
  "stopped" semantics for notification purposes only — **not** pause
  ownership; do not conflate when adding hold semantics.
- Persistence: `save()` writes `downloads.json` (items) + `settings.json`
  atomically-ish (`save_json`). Startup (`new`): load + `tidy_loaded_items`
  — **a `Downloading` item restores as `Paused`** (like IDM) — and `EventGate`
  seeds restore states. `set_settings()` re-applies limits, clears removed
  queues from items, saves, reschedules.

### 2.3 Settings (app/src-tauri/src/settings.rs)

`Settings` (persisted `settings.json`, camelCase, missing fields default):
`connections` (per download), **`max_concurrent`** (default 3 — global
ceiling at dispatch, see 2.2), **`queues: BTreeMap<String, usize>`** (named
queues + per-queue caps; `name = limit` UI, limit 1–10), `speed_limit_kib`,
`when_done` ("nothing"|"close"|"sleep"|"shutdown", one-shot),
**`start_at`** (ms epoch, 0 = none; one-shot hold), **`daily_start/daily_end`**
(HH:MM; overnight windows supported — `daily_window_open` + tests), `theme`,
`close_to_tray`, `run_at_startup`, … **No global-hold field, no scheduled
shutdown fields — both are new (Sessions 1/4/5).** `set_settings` runs
tidy fns; the tidy-* + older-settings-* tests are the migration-test
pattern to follow.

### 2.4 Tauri command surface (app/src-tauri/src/commands.rs, registered in main.rs)

Relevant today: `get_state` (items+settings+pending+version), `pause`,
`resume`, `restart`, `remove`, `add_download(req)`, `download_next`,
`set_queue`, `set_url`, `set_settings`, `open_new_download`. Events
emitted: `downloads` (snapshot), `settings`, `show-download`, `incoming`,
`filetypes`, `update-progress`. **No queue-level commands exist.** Also
`rpc.rs` (aria2-compatible API): `aria2.pauseAll/unpauseAll` are per-item
bulk pause/resume of all Downloading+Queued ids — a fourth "pause all"
surface to keep semantically distinct from the new global hold (default:
leave aria2 semantics unchanged; revisit only if the owner directs).

### 2.5 Main window UI (app/ui)

- `index.html`: sidebar (brand, **palette btn**, **New download btn
  (btn-add, small square, top of sidebar)**, nav, Network widget,
  Settings); header `h-title` (view icon/name/count) + `h-actions`
  (**`btn-pause-all` / `btn-resume-all` ghost buttons — view-filtered bulk
  per-item actions, NOT a queue hold**, hidden unless applicable) +
  search + window controls; `#rows` list + `#empty` + inspector;
  dialogs: composer (`dlg-add`), settings (`dlg-settings`, tabs
  General/Speed/**Queue**/Browser/File types/Notifications/About),
  palette (`dlg-palette`), delete, ext guide, phone/AI.
- `main.ts` (2,214 lines): `renderNav` (counts), `renderHeader` (pause/resume
  all visibility), `renderList` — **the list is grouped into five status
  sections with `ghead` headers** (Downloading/Queued/Paused/Failed/
  Completed, counts; Completed has Clear) — `GROUPS` at main.ts:92;
  queued rows show `Queued · #N` (client-side position among queued
  items, `queuePos`); rows: tile icon, status icon (dotted ring queued,
  amber pause bars, green ring), name+ext+error+%, meta, bar (approved
  striped/progress treatment), hover actions (pause/resume/retry,
  folder, more). `itemMenu`: Pause/Resume/Retry/Start over/**Download
  next (queued only)**/Replace link/Copy link/Remove. **No drag-and-drop
  on rows at all** (drag handling only catches dropped URLs → composer);
  no Move up/Move down; no display sort UI in the list (views + search
  only — so "display sort must not mutate queue order" has no current
  conflict; document as "no display sorting exists").
- `settings-close.ts` — settings dialog close/restore behavior.
- `api.ts` — typed `Commands` map + `Events` (the compile-checked bridge;
  new commands must be added here, and mirrored in `mock.ts`).
- `mock.ts` — full simulated backend for browser dev + QA screenshots;
  its `schedule()` mirrors the Rust semantics (global `running >=
  max_concurrent` break + per-queue caps with fallback) — **keep in
  lockstep when the scheduler semantics change** (Sessions 1–5), or
  visual QA will lie.
- `theme.ts`/`styles.css` — tokens: light warm-mineral; **dark graphite
  exactly the pack's palette** (`#212121` bg / `#262626` sidebar /
  `#2B2B2B` content / `#303030` elevated / `#414141` borders /
  `#ECECEC` primary / `#A5A5A5` secondary; green accent `--accent`,
  amber `--amber`, red `--red`). Radius/spacing ladder, `prefers-reduced-
  motion` handling, focus rings — reuse; do not invent a second system.
- `tauri.conf.json`: main window 1120×700, **min 820×520**, frameless.
  The 820px floor is the "minimum supported width" for the narrow tests.
- Empty state: current art/CTA (Sessions 20/24 owner-calibrated) — keep;
  queue controls appear but disabled (Session 2).
- Palette (`paletteItems`): bulk "Pause all downloads"/"Resume all
  downloads", speed limits, settings, navigation — **no global queue
  commands**; spec §9 wants the three queue commands here (Session 2).

### 2.6 Tray & lifecycle (app/src-tauri/src/main.rs)

Tray menu: Open / Ignore speed limit (check) / Quit — **no queue items**.
Close-to-tray behavior; save on close; single-instance handoff; autostart
with `--background`; notification click → `show-download`. Startup
restores paused-ify running items (2.2). **Adding tray queue items is a
Session 2 decision — the spec only requires synchronization "where an
existing control surface already exposes queue actions"; the tray does
not today. The palette does expose bulk pause/resume, so it must be
synchronized.**

## 3. Existing-vs-required capability matrix

| # | Pack requirement | Current state | Gap size |
|---|---|---|---|
| 1 | Toolbar: New download + Start queue + Pause queue + Resume queue, always visible, disabled when inapplicable | Header has only view-scoped "Pause all"/"Resume all" bulk buttons; New download is a sidebar square button | **New UI** (Session 2) |
| 2 | Aggregate queue status (Running/Paused/Scheduled/Idle + active/waiting counts, next-start time) | None in the toolbar (sidebar Network footer shows "N active, M queued · left", not a queue-state indicator) | **New** (Session 2) |
| 3 | Global manual queue hold, persisted across restart, applied across all named queues, holds waiting work | **Does not exist at all** (no settings field, no manager state, no command) | **New core** (Session 1) |
| 4 | Pause ownership: user vs global-held vs shutdown-held, individually paused stays paused on global resume | `Status::Paused` conflates all origins; EventGate tracks notification truth only | **New field/model** (Session 1) |
| 5 | Start queue / Resume queue semantics (schedule-aware, no bypass) | N/A (commands don't exist) | New (Session 1) |
| 6 | Explicit Start download clears the manual hold; Download later does not | `AddRequest.start` exists (born Queued vs born Paused) but no hold to clear | New hook (Session 1) |
| 7 | One global max simultaneous downloads across all named queues; per-queue caps subordinate | **Already enforced in code**: `free = max_concurrent − running.len()` (global) + per-queue caps (subordinate, fallback = max_concurrent); Queue-tab copy and named-queues help text already document it | **Verify + test + make wording primary** (Session 1 tests; Session 4 UI copy) — no new mechanism needed |
| 8 | Lowering the cap does not cancel active work; raising fills slots | Already the behavior (saturating free; fill on next schedule ≤5 s) | Tests (Session 1) |
| 9 | Drag-and-drop reordering of waiting downloads in the main list + Queued #N chip + drag handle on hover | `Queued · #N` exists; **no row drag at all**; only `download_next` (move to front) exists | **New UI + new reorder command(s)** (Session 3) |
| 10 | Keyboard/context Move up/Move down/Move to front | Only "Download next" (move to front) exists | New (Session 3) |
| 11 | One continuous list, no Active/Queued group headings | **Conflict: current list is grouped into five status sections with headers** (GROUPS/ghead) | Convert in Session 3 (keep row treatments, ordering rule: running identifiable + queue order among waiting preserved) |
| 12 | Settings → Queue: concurrency primary + power actions + scheduled shutdown + reorder explainer; keep start-at/daily window | Queue tab exists (v0.11.0) with connections/simultaneous/named queues/when-done/start-at/daily-window. Missing: scheduled shutdown, explainer note, global-ceiling primary framing | Extend (Session 4) + new capability (Session 5) |
| 13 | When all downloads finish: paused items block; failed items require review/acknowledge | **Fires when running empty + nothing Queued** — paused and failed items do NOT block; no review surface | Behavior fix (Session 5) |
| 14 | Scheduled shutdown at a chosen time: hold + pause + checkpoint ack + warning/countdown + cancel/postpone + OS power via safe platform integration | **Does not exist.** `power()` is the only power path: direct `std::process::Command`, fired only when already idle, not injectable, no countdown, no cancel | **New lifecycle + adapter refactor** (Session 5) |
| 15 | Tray/palette sync | Palette exposes bulk pause/resume (must sync); tray has nothing (nothing to sync — optional addition) | Session 2 |
| 16 | Light/dark, a11y, reduced motion, empty state, browser banner, network widget preserved | Present and owner-calibrated (Sessions 10–24); tokens match the pack's graphite dark exactly | Preserve (all sessions; VLM in 6) |
| 17 | Tests for state model, scheduler races, reorder persistence, power safety | 91 Rust unit tests in app + 16 engine + node contract tests; none cover hold/ownership/reorder/shutdown | New tests each session |

### Conflicts / staleness found (documented, minimal fixes)

1. **README.md:154 stale** — "In Settings → Speed, define named queues" —
   v0.11.0 moved named queues to Settings → Queue. Fixed in this session
   (the blueprint's permitted documentation-only correction).
2. **main.ts queue validation switches the wrong tab** — on invalid named
   queues / daily-window input, `showTab("speed")` + focus run although
   those fields live on the **Queue** panel (stale from the v0.11.0 move).
   A code fix; scheduled for Session 4 (Settings polish) — recorded here.
3. **when_done gating** — see matrix #13; the pause/checkpoint safety net
   for the NEW scheduled shutdown must wait for engine acknowledgement
   (task ends with `Outcome::Paused` and `finish()` saves), not UI state.
4. **Status group headers** — matrix #11: the pack's end state is a
   continuous list; current grouped presentation is the main structural
   UI change of Session 3. The pack's "do not add group headings" reads
   as the target state given the visual direction sketch; treat removal
   as the intended change and verify with the acceptance matrix.
5. Mock (`mock.ts`) scheduler must mirror every scheduler change, or
   dev-mode visual QA (agent-browser + mock, port 5179) diverges from the
   real app.

## 4. Confirmed state & persistence design (for Sessions 1–6)

- **Global manual hold**: a persisted boolean in `Settings` (serde
  `#[serde(default)]` — false for every existing settings.json; the
  proven migration pattern: file_type_groups/queues before it). Restored
  at startup BEFORE any dispatch (`DownloadManager::new` seeds + first
  `schedule()` reads it). Single source of truth in Rust; the UI never
  mirrors it to localStorage.
- **Pause ownership**: an `#[serde(default)]` origin marker on `Item`
  (e.g. user vs global-held) set by pause paths, so Resume-queue resumes
  only global-held work; born-paused ("Download later") stays user-level
  paused. Exact representation is Session 1's first tested decision; the
  EventGate stays notifications-only.
- **Holds model** (per QUEUE-STATE-AND-POWER-ACTION-MODEL §1): `manual`
  (persisted), `scheduled-window` (computed — already exists as `held`),
  `scheduled-shutdown` (transient operation state, Session 5). All
  dispatch gating stays inside `schedule()` under the one mutex.
- **Concurrency**: keep `max_concurrent` as the global ceiling (it
  already is); add tests pinning: global never exceeded with concurrent
  queues; per-queue caps subordinate; lowering never cancels actives.
- **Reorder**: the items-vec order among Queued items is the authoritative
  queue priority (today's `download_next` already relies on it); Session 3
  adds a serialized reorder command (drag + keyboard + menu all call it),
  persisted via the existing `save()`.
- **Power**: Session 5 extracts an injectable adapter boundary around the
  current platform commands; when_done gating extended (paused blocks,
  failure review gate with explicit acknowledge); scheduled shutdown keeps
  its own timer/operation token with startup reconciliation.
- **Settings additions** (Session 4/5): scheduled-shutdown enable +
  date/time (+ postpone semantics), all with serde defaults; existing
  start_at/daily window untouched.

## 5. Sequenced change plan (pack sessions → code touchpoints)

- **Session 1 — authoritative queue state (Rust)**: settings.rs field +
  manager.rs hold/ownership + commands pause_queue/resume_queue/
  start_queue (+ main.rs registration, api.ts + mock.ts mirrors);
  add()-Start-download override; schedule() hold gating; unit tests
  (manager.rs `queue_tests` style + settings migration tests). UI stays
  unchanged this session except the typed command stubs.
- **Session 2 — toolbar + status (UI)**: index.html header, main.ts
  renderHeader/status derivation + command enablement matrix, styles.css
  token-compliant additions, palette sync, responsive 820px behavior,
  a11y labels; mock.ts status mirroring; visual QA via mock + VLM.
- **Session 3 — unified list + ordering (UI + Rust)**: main.ts renderList
  → continuous list + `Queued #N` chip + hover drag handle + drag only
  for waiting; new manager/commands reorder API (same op for drag,
  keyboard, context menu); race guards (item becomes active mid-drag);
  row/menu tests + persistence tests.
- **Session 4 — Settings → Queue (UI)**: panel reorganization (concurrency
  primary, power-after-finish, scheduled-shutdown enable+datetime, reorder
  explainer), validation fixes incl. the showTab("queue") bug, settings
  persistence/migration tests.
- **Session 5 — shutdown lifecycle + power safety (Rust + UI)**: shutdown
  state machine in manager.rs (timer on the ticker, shutdown hold, pause +
  checkpoint-acknowledgement wait, warning/countdown event + cancel/
  postpone), power adapter extraction + fake in tests, when_done hardening
  (paused blocks; failure review gate), startup revalidation.
- **Session 6 — integration, regression, VLM, delivery**: full battery,
  the qa/ACCEPTANCE-AND-TEST-PLAN.md §10 screenshot matrix (light/dark ×
  wide/820 × states), VLM against design/VISUAL-DIRECTION.md, docs/
  changelog/README, final report.

## 6. Baseline checks actually run in this session (sandbox)

- `cd app && npm ci` — OK.
- `cd app && npm run check` — **PASS** (tsc --noEmit + the 15 contract
  groups incl. file-type gate, download dialog, queue-tab contract).
- `node tools/test_extension.cjs` — **PASS** (extension harness).
- `cargo test -p swiftdl-engine` — **16/16 PASS** (rustc 1.100.1 installed
  this session; note TEST-RESULTS recorded "14 engine tests" at an older
  cut — two tests were added since that note; the accurate current count
  is 16).
- NOT run this session (no behavior changed; deferred to Session 1 in a
  fully built environment): `cargo test --workspace` (needs the
  SETUP-RUST-ENV.md sysroot — the app crate links GTK/WebKit),
  `cargo build -p swiftdl-app`, full visual QA.

## 7. Risks / blockers

- **Actions capacity wall** (dispatch 422 since v0.9.9): CI may not run
  on push; report observed status honestly. Tag/release workflows are the
  owner's lane; this plan cuts no release unless directed.
- No Windows/macOS here: platform power code is verifiable by unit tests
  with fakes + CI compile only; real-machine verification stays the
  owner's.
- `cargo test --workspace` requires the documented sysroot rebuild at
  Session 1 (sandbox disk constraints; the working recipe is in
  SETUP-RUST-ENV.md).
- The pack's sessions assume Windows is the owner's platform (shutdown
  `/s /t 60`, `shutdown /a` cancel note) — the adapter must still keep
  the macOS/Linux arms the current `power()` has.
