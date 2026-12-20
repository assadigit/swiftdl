# SwiftDL+ — Next Session Prompt

> **Active directive: the queue-control implementation pack — execute
> Session 4 next.** The owner placed
> `SWIFTDL-QUEUE-CONTROL-IMPLEMENTATION-PACK.zip` in the repo root
> (commit `f82e37b`, 2026-12-20) and directed its seven-session
> autonomous execution. **Session 0 (audit) is COMPLETE** —
> `docs/swiftdl-plus/QUEUE-CONTROL-SESSION-0-AUDIT.md`, DECISIONS #65.
> **Session 1 (the authoritative global manual hold/resume semantics,
> pause ownership, persistence across restart, Start queue vs Resume
> queue, the explicit Start-download override, and the global
> concurrency ceiling pinned across named queues — Rust state and
> tests, typed command stubs only in the UI bridge) is COMPLETE** at
> `feat(queue): add persistent global hold and concurrency ceiling`
> (PROGRESS Session 1, DECISIONS #66, TEST-RESULTS "Session 1" —
> battery 136/0/11). **Session 2 (the four-command toolbar — New
> download, Start queue, Pause queue, Resume queue — and the aggregate
> global queue status inline in the title/search toolbar, responsive
> two-level wrapping, icon-only narrow mode, palette sync, a11y; the
> header's view-scoped Pause all / Resume all retired; zero Rust
> bytes) is COMPLETE** at `feat(ui): add visible global queue toolbar
> controls` (PROGRESS Session 2, DECISIONS #67, TEST-RESULTS
> "Session 2" — battery 136/0/11, VLM two rounds with both round-1
> defects fixed). **Session 3 (the unified download list — one
> continuous list with the status section headings retired, real
> Queued #N positions from the authoritative order, drag-and-drop for
> waiting downloads only via a hover/focus grip, Move up / Move down
> / the retained Download next all through the one new
> `reorder_queue` scheduler command with reorder persistence and the
> mid-drag race refused, the display order proven a pure
> non-mutating derivation, the Completed group's Clear retired with
> the headings) is COMPLETE** at `feat(queue-ui): support unified
> list queue ordering` (PROGRESS Session 3, DECISIONS #68,
> TEST-RESULTS "Session 3" — battery **142/0/11** with the six new
> `queue_reorder_tests`, the new §19/§19b contract groups, VLM two
> rounds with the one real round-1 defect — the grip's sub-pixel
> outline dots — fixed and pixel-verified). **The next session is the
> pack's Session 4 only: Settings → Queue — make Maximum simultaneous
> downloads the primary section as the one global ceiling across
> named queues (the existing per-queue caps stay subordinate),
> refine the existing When all downloads finish action, retain the
> Start queue at / Daily download window behavior, add the separate
> scheduled computer shutdown enable + local date/time setting (the
> shutdown lifecycle itself is Session 5), add NO second queue-order
> editor — an explanatory note pointing back to the main list's
> dragging instead — and fix the stale queue-validation tab switch
> the Session 0 audit recorded (`showTab("speed")` must be the Queue
> panel).** Work main-only, resume from the Session 3 commit, rebuild
> the compile environment per SETUP-RUST-ENV.md (the full battery is
> mandatory again), and follow the pack's EXECUTION-RULES + this
> file's standing rules.
>
> **If the owner says "release it" during the pack:** whatever
> `[Unreleased]` has accumulated cuts per the flow below — the note
> stands unchanged.
>
> **If the owner says "release it" again (the standing note):** whatever the next directive
> accumulates in CHANGELOG `[Unreleased]` (which the queue-control
> line has opened — Sessions 1, 2 and 3 took the first entries) cuts per the
> UX-REFRESH-AND-UPSTREAM-MIRROR-
> SPEC §7 flow the 0.9.9–0.11.0 cuts used — bump versions, move
> `[Unreleased]` to the dated heading, tag, build, publish, and record
> in DECISIONS/PROGRESS/TEST-RESULTS — including the honest
> **out-of-CI Windows installer** path if the account-level Actions
> capacity wall still stands (every dispatch 422 since v0.9.9,
> re-tested on all eight tags at the 0.11.0 cut: v0.9.9–v0.11.0; the
> 0.11.0 recipe — the LLVM/xwin/NSIS cross-build — is recorded in
> TEST-RESULTS.md "Session 25.1 / 25.3"). Test the wall fresh before
> assuming it: dispatch `release.yml` on the new tag and read the
> answer.

---

## The standing record (what came before the owner's next directive)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1 through
10.3 done, green and published), the five-session UX refresh & upstream
mirror plan (Sessions 19–23,
`docs/swiftdl-plus/UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC.md`) closed with
**v0.10.0** (DECISIONS #55–#59), and the post-plan owner passes run
24.1 (the empty-dashboard calibration, shipped as **v0.10.1**,
DECISIONS #60/#61), 24.3 (the Session 25 spec, DECISIONS #62), **25.1**
(the owner's second batch, DECISIONS #63) and **25.3** (the v0.11.0
cut, DECISIONS #64): the About panel's "SwiftDL+ fork on GitHub"
button riding `open_url` at the canonical
https://github.com/assadigit/swiftdl; the file-type gate's sixth group
**Torrents** — two-sense membership (the inherent magnet scheme, the
editable `torrent` chip) across all four synchronized copies, the
magnet hand-off and the clipboard offer following the group's toggle,
the explicit-intent surfaces ungated, the gate spec amended with §14,
fixture T12 flipped and T22/T23 added; and the **Queue settings tab**
(the inbox glyph) carrying the three owner-named rows plus the
queue-timing card out of Speed — all shipped as **v0.11.0** (live,
latest, 4 assets: the out-of-CI Windows installer byte-verified, both
extension legs, SHA256SUMS). The battery's last recorded green counts
at the release state: npm check (15 contract groups §1–§24), extension
harness (20 fixture rows + the magnet-case sims), cargo 125/0/11 —
advanced by the queue-control line to cargo 136/0/11 at Session 1
(identical at Session 2 — zero Rust bytes), then **cargo 142/0/11 and
npm check 17 groups at Session 3** (the six `queue_reorder_tests` and
the §19 unified-list source contract + §19b unified-order behavioral
matrix joining the Session 2 §18/§18b pair).

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested on all eight tags at every
cut — holds the macOS/Linux installers of v0.9.9 through v0.11.0
pending. Each of those release bodies carries its honest
pending-platforms note; the re-run path is dispatching `release.yml`
on each tag when capacity returns (the installers then attach
automatically and the notes come off). This remains the one open
re-run lane and stays the owner's to trigger.

**The Session 2 carried risk (for the earliest fitting session):**
the Resume-mid-transition stranding race is guarded in the UI (Resume
disabled until the pause transition settles) but not hardened in Rust
— `finish()` recording GlobalHold ownership after a concurrent resume
cleared the hold would strand the item paused with no hold to resume
(per-row resume still works). DECISIONS #67d records the shape.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the queue-control Session 3 commit
  (`feat(queue-ui): support unified list queue ordering`, on the
  Session 2 toolbar `74953f2`, on the Session 1 pair
  `4780d2b`/`212a31f`, on the Session 0 audit `99fcaf2`, on the 25.3
  records). The tree was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume are never replaced (Sessions 1–3 extended the
  manager's own state model and the UI's own render surface — the
  engine crate is untouched; Session 3's reorder writes the same
  items vector `save()` always wrote, no new persisted state); every
  internal identifier (com.swiftdl.app, extension/native-messaging
  IDs, app-data paths, registry keys, updater identifiers, tauri.conf
  productName/bundle identifiers) is unchanged; user-facing labels
  read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` (`[Unreleased]` carries
  the queue-control line's entries since Session 1 — the owner's next
  cut takes them). The full session history lives in `PROGRESS.md`
  (newest-first section list) and `DECISIONS.md` (numbered, #68 the
  latest at this writing).

## The standing rules (every future session)

1. Read the governing spec (whatever the owner's next directive
   produced — or, for a release, the UX spec §7 lane plus the standing
   record above), the tail of `DECISIONS.md` and the latest
   `qa/session-*` dir first; re-sync before any work
   (`git pull --ff-only origin main`).
2. Rebuild the sandbox environment per
   `docs/swiftdl-plus/SETUP-RUST-ENV.md` when compiling, and run the
   full battery before and after touching anything: `cd app && npm run
   build && npm run check`; `node tools/test_extension.cjs`;
   `cargo test --workspace`. Operational traps are recorded in the
   prior session prompts, `TEST-RESULTS.md` and the specs (the sandbox
   recycles take whole clones with them — the remote is the truth;
   background processes die with the shell; the mock keeps downloading
   in real time; node_modules eviction; /tmp is ephemeral; the
   settings dialog re-applies the app theme on save — and the mock's
   boot confirms theme "system", so dark captures set
   `window.setTheme('dark')` AFTER the reload, never before; vite logs
   127.0.0.1:5179).
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   §0 of the governing spec lays out. When the owner says "release it",
   cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
