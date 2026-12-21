# SwiftDL+ — Next Session Prompt

> **Active directive: the queue-control implementation pack — execute
> Session 6 next (the final integration session).** The owner placed
> `SWIFTDL-QUEUE-CONTROL-IMPLEMENTATION-PACK.zip` in the repo root
> (commit `f82e37b`, 2026-12-20) and directed its seven-session
> autonomous execution. **Sessions 0–5 are COMPLETE** (the audit; the
> authoritative global hold/resume semantics, pause ownership, the
> Start-download override and the global concurrency ceiling; the
> four-command toolbar with the aggregate status; the unified list
> with waiting-only reordering; the Settings → Queue reorganization
> with the separate scheduled-shutdown setting; and the full
> scheduled-shutdown lifecycle — the injectable typed power adapter
> (`power.rs`, `OsPower`/`FakePower`), the token-idempotent
> Pausing→Countdown→Firing state machine that waits for the engine's
> pause/checkpoint acknowledgements and never powers off over a fault,
> Cancel/Postpone removing only the operation's own hold, the
> DECISIONS #67d stranding-race fix in `finish()`'s landing rule, the
> startup reconciliation of a stale armed schedule, and the hardened
> after-finish action — paused downloads block, failures park at the
> review gate with Retry / Remove / acknowledge-and-proceed, never a
> timeout. See PROGRESS Sessions 0–5, DECISIONS #65–#70, battery
> **cargo 162/0/11** at Session 5 with npm check at 22 contract groups
> incl. the §21/§21b pair). **The next session is the pack's Session 6
> only: integration, regression, VLM review, and delivery.** Re-run
> the full battery; audit every changed surface together (toolbar,
> unified list, Settings → Queue, New download Start vs Download
> later, palette, light/dark, narrow windows, a11y, reduced motion,
> persistence, named queues); capture the qa/ACCEPTANCE-AND-TEST-PLAN
> §10 screenshot matrix (wide/narrow × light/dark ×
> Idle/Running/Paused/Scheduled + the shutdown countdown and the
> failure-review state — the two Session 5 surfaces join the matrix)
> and review against design/VISUAL-DIRECTION.md; verify the platform
> adapters are exercised only through mocks/dry-run (never a real
> power action); update CHANGELOG/README-if-needed/docs; inspect the
> final diff; commit, push, and produce the final completion report
> per the EXECUTION-RULES §7 handoff template. The plan's Session 6
> exit gate: all P0/P1 acceptance criteria pass, deferred issues
> documented with evidence, changes committed and pushed.
>
> **If the owner says "release it" during the pack:** whatever
> `[Unreleased]` has accumulated cuts per the flow below — the note
> stands unchanged.
>
> **If the owner says "release it" again (the standing note):** whatever the next directive
> accumulates in CHANGELOG `[Unreleased]` (which the queue-control
> line has opened — Sessions 1 through 5 took the first entries, and
> Session 4's entry honestly scoped the shutdown SETTING while
> Session 5's entry completes the lifecycle, so the copy no longer
> over-promises) cuts per the UX-REFRESH-AND-UPSTREAM-MIRROR-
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
**v0.10.0** (DECISIONS #55–#59), the post-plan owner passes run 24.1
(the empty-dashboard calibration, shipped as **v0.10.1**, DECISIONS
#60/#61), 24.3 (the Session 25 spec, DECISIONS #62), **25.1** (the
owner's second batch, DECISIONS #63) and **25.3** (the v0.11.0 cut,
DECISIONS #64) — all shipped as **v0.11.0** (live, latest, 4 assets).
The battery's last recorded green counts at the queue-control line:
npm check 15 groups and cargo 125/0/11 at v0.11.0 → cargo 136/0/11 at
Session 1 (zero UI bytes) → 142/0/11 + 17 groups at Session 3 →
145/0/11 + 20 groups at Session 4 → **162/0/11 + 22 groups at Session
5** (app 146 — the 14 shutdown_tests; engine 16; plus 3 power.rs
tests) with the extension harness green throughout.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested on all eight tags at every
cut — holds the macOS/Linux installers of v0.9.9 through v0.11.0
pending. Each of those release bodies carries its honest
pending-platforms note; the re-run path is dispatching `release.yml`
on each tag when capacity returns (the installers then attach
automatically and the notes come off). This remains the one open
re-run lane and stays the owner's to trigger.

**The Session 2 carried risk is CLOSED at Session 5** (DECISIONS
#67d): `finish()`'s landing rule (`pause_lands()`) returns a
hold-origin pause to waiting when its hold was cleared while the stop
was still acknowledging — pinned by
`the_landing_rule_ends_the_resume_stranding_race`.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the queue-control Session 5 commit
  (`feat(power): add safe scheduled shutdown and completion review`,
  on the Session 4 pair `5a152ec`/`df43c49`, on the Session 3 ordering
  `48493db`, on the Session 2 toolbar `74953f2`, on the Session 1 pair
  `4780d2b`/`212a31f`, on the Session 0 audit `99fcaf2`, on the 25.3
  records). The tree was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume are never replaced (Sessions 1–5 extended the
  manager's own state model and the UI's own surfaces — the engine
  crate is untouched; Session 5's power commands were extracted
  verbatim into `power.rs` behind an injectable adapter, and the
  scheduled-shutdown operation is transient manager state, never a
  persisted settings field); every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf
  productName/bundle identifiers) is unchanged; user-facing labels
  read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` (`[Unreleased]` carries
  the queue-control line's entries since Session 1 — Sessions 4 and 5
  together scope the scheduled shutdown honestly: the setting first,
  then the full lifecycle). The full session history lives in
  `PROGRESS.md` (newest-first section list) and `DECISIONS.md`
  (numbered, #70 the latest at this writing).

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
   AFTER the reload, never before; vite logs 127.0.0.1:5179; a
   right-justified flex row that does not fit overflows LEFTWARD and
   scrollWidth cannot see it — measure with getBoundingClientRect).
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   §0 of the governing spec lays out. When the owner says "release it",
   cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
