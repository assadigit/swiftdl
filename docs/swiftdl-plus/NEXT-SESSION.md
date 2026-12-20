# SwiftDL+ — Next Session Prompt

> **Active directive: none open — Release 0.11.0 shipped.** The owner's
> second post-plan directive batch (the About fork button, the Torrents
> magnet category, the Queue settings tab) was executed in Session 25.1
> per `docs/swiftdl-plus/SESSION-25-SPEC.md` ("Shipped", commit
> `8718ab2`) and **released as v0.11.0** in Session 25.3 on the owner's
> "push commit release" wrap-up directive (commit `8694e0c`, tag
> `v0.11.0`, release 489736683 — live, latest, 4 assets, DECISIONS
> #64). **The next session works only on what the owner next
> directs.**
>
> **If the owner says "release it" again:** whatever the next directive
> accumulates in CHANGELOG `[Unreleased]` (empty at this writing —
> v0.11.0 took its entry) cuts per the UX-REFRESH-AND-UPSTREAM-MIRROR-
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
harness (20 fixture rows + the magnet-case sims), cargo 125/0/11.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested on all eight tags at every
cut — holds the macOS/Linux installers of v0.9.9 through v0.11.0
pending. Each of those release bodies carries its honest
pending-platforms note; the re-run path is dispatching `release.yml`
on each tag when capacity returns (the installers then attach
automatically and the notes come off). This remains the one open
re-run lane and stays the owner's to trigger.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Session 25.3 records commit (the v0.11.0 release chore `8694e0c`
  + the DECISIONS #64 / PROGRESS / TEST-RESULTS / NEXT-SESSION
  refresh). The tree was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume are never touched; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` (`[Unreleased]` is empty
  — the owner's next cut takes its entry from whatever ships next).
  The full session history lives in `PROGRESS.md` (newest-first
  section list) and `DECISIONS.md` (numbered, #64 the latest at this
  writing).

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
