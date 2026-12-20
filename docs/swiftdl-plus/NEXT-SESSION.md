# SwiftDL+ — Next Session Prompt

> **Active directive: the queue-control implementation pack — execute
> Session 5 next.** The owner placed
> `SWIFTDL-QUEUE-CONTROL-IMPLEMENTATION-PACK.zip` in the repo root
> (commit `f82e37b`, 2026-12-20) and directed its seven-session
> autonomous execution. **Sessions 0–3 are COMPLETE** (the audit;
> the authoritative global hold/resume semantics, pause ownership,
> the Start-download override and the global concurrency ceiling;
> the four-command toolbar with the aggregate status; the unified
> list with waiting-only reordering — see PROGRESS Sessions 0–3,
> DECISIONS #65–#68, battery 142/0/11 at Session 3). **Session 4
> (Settings → Queue — Maximum simultaneous downloads as the primary
> section with the named-queue subordination stated and connections
> as its own distinct concept, the When-all-downloads-finish
> selector reused, the separate scheduled-shutdown enable + local
> date/time setting stored but inert, the reorder explainer with the
> Show-the-main-list link and NO second order editor, Start queue
> at / the daily window retained byte-for-byte, and the stale
> `showTab("speed")` validation bug fixed to the Queue panel) is
> COMPLETE** at `feat(settings): expand queue concurrency and power
> scheduling` (PROGRESS "Session 4", DECISIONS #69, TEST-RESULTS
> "Session 4" — battery **cargo 145/0/11** with the three new
> settings migration/round-trip/tidy tests, npm check green with
> the new §20 source contract + §20b behavioral matrix, VLM two
> rounds with both round-1 defects — the two ellipsis-truncated
> descriptions — fixed via the `.sr-text.wrap` idiom and verified).
> **The next session is the pack's Session 5 only: complete the
> scheduled-shutdown lifecycle and the safe power-action
> integration.** At the configured local time: create a
> shutdown-pending operation token, capture the prior
> hold/manual-pause state, apply a shutdown-specific hold across all
> named queues, pause every active download through the real
> scheduler/engine path, wait for the pause/checkpoint
> acknowledgements (never UI state), then show the in-app warning +
> countdown with Cancel and Postpone (a named, testable duration —
> the pack suggests 60s — under reduced motion too) and only then
> request the OS power-off. Extract the power boundary into an
> injectable platform adapter around the current `power()` commands
> (typed, fixed argument lists, never a shell string built from
> user data); tests ride a fake adapter and never power off the
> machine. Cancellation removes ONLY the shutdown hold and restores
> the pre-countdown state — a manual pause stays, individually
> paused downloads stay paused, a running queue resumes only what
> the schedule permits. Harden `when_done` per the model doc §7:
> paused and failed items block the action, failures require an
> explicit review surface (retry / remove / acknowledge-and-proceed
> — an affirmative action, never a timeout), the once-per-batch
> protection stays, and an empty startup still never fires.
> Reconcile a restart with an armed shutdown time without firing
> stale (compare time + operation state). The carried risk from
> Session 2 (the Resume-mid-transition stranding race, DECISIONS
> #67d) is Rust work in exactly this area — fix it in this session
> if it fits. Work main-only, resume from the Session 4 commit,
> rebuild the compile environment per SETUP-RUST-ENV.md (the full
> battery is mandatory again), and follow the pack's
> EXECUTION-RULES + this file's standing rules.
>
> **If the owner says "release it" during the pack:** whatever
> `[Unreleased]` has accumulated cuts per the flow below — the note
> stands unchanged.
>
> **If the owner says "release it" again (the standing note):** whatever the next directive
> accumulates in CHANGELOG `[Unreleased]` (which the queue-control
> line has opened — Sessions 1 through 4 took the first entries) cuts per the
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
(identical at Session 2 — zero Rust bytes), cargo 142/0/11 and npm
check 17 groups at Session 3 (the six `queue_reorder_tests` and the
§19 unified-list source contract + §19b behavioral matrix joining the
Session 2 §18/§18b pair), then **cargo 145/0/11 at Session 4** (the
three scheduled-shutdown settings tests) with the dialog harness at
20/20 summary lines (the §20 Queue-tab source contract + §20b
shutdown-semantics matrix joining).

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested on all eight tags at every
cut — holds the macOS/Linux installers of v0.9.9 through v0.11.0
pending. Each of those release bodies carries its honest
pending-platforms note; the re-run path is dispatching `release.yml`
on each tag when capacity returns (the installers then attach
automatically and the notes come off). This remains the one open
re-run lane and stays the owner's to trigger.

**The Session 2 carried risk (for the earliest fitting session —
Session 5's Rust work is that place):** the Resume-mid-transition
stranding race is guarded in the UI (Resume disabled until the pause
transition settles) but not hardened in Rust — `finish()` recording
GlobalHold ownership after a concurrent resume cleared the hold would
strand the item paused with no hold to resume (per-row resume still
works). DECISIONS #67d records the shape.

**The Session 4 staging note:** the scheduled-shutdown SETTING ships
armed-and-inert by design — `shutdownEnabled`/`shutdownAt` persist,
validate and migrate, but nothing reads them yet; the countdown,
warning, holds and OS call are Session 5's blueprint session (the
switch's description text already tells the user the full behavior —
finish the lifecycle before any release is cut, or the copy and the
changelog entry over-promise).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the queue-control Session 4 commit
  (`feat(settings): expand queue concurrency and power scheduling`,
  on the Session 3 ordering `48493db`, on the Session 2 toolbar
  `74953f2`, on the Session 1 pair `4780d2b`/`212a31f`, on the
  Session 0 audit `99fcaf2`, on the 25.3 records). The tree was clean
  and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume are never replaced (Sessions 1–4 extended the
  manager's own state model and the UI's own surfaces — the engine
  crate is untouched; Session 4's shutdown fields are plain serde
  settings, no scheduler change); every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf
  productName/bundle identifiers) is unchanged; user-facing labels
  read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` (`[Unreleased]` carries
  the queue-control line's entries since Session 1 — the owner's next
  cut takes them; Session 4's entry honestly scopes the shutdown
  SETTING, with the lifecycle due in Session 5's entry). The full
  session history lives in `PROGRESS.md` (newest-first section list)
  and `DECISIONS.md` (numbered, #69 the latest at this writing).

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
   background processes die with the shell, so detach the vite
   preview with setsid; the mock keeps downloading in real time;
   node_modules eviction; /tmp is ephemeral; the settings dialog
   re-applies the app theme on save — and the mock's boot confirms
   theme "system", so dark captures set `window.setTheme('dark')`
   AFTER the reload, never before; vite logs 127.0.0.1:5179).
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   §0 of the governing spec lays out. When the owner says "release it",
   cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
