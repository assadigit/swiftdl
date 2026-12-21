# SwiftDL+ — Next Session Prompt

> **No open directive.** The queue-control implementation pack
> (`SWIFTDL-QUEUE-CONTROL-IMPLEMENTATION-PACK.zip`, commit `f82e37b`)
> is **COMPLETE and SHIPPED as v0.12.0** (published live, latest,
> release 491723771, 4 assets — Sessions 0–6, DECISIONS #65–#72:
> the audit; the authoritative global hold/resume with pause
> ownership and the concurrency ceiling; the four-command toolbar
> with the aggregate status; the unified list with real Queued #N
> positions and waiting-only reordering; the Settings → Queue
> reorganization with the separate scheduled-shutdown setting; the
> full safe scheduled-shutdown lifecycle with the completion review
> gate; and the Session 6 integration close-out — the §10 matrix,
> VLM to 0C/0M, the full battery green at 162/0/11 + 22 contract
> groups). The owner's next directive is the next session.
>
> **If the owner says "release it" again (the standing note):**
> whatever the next directive accumulates in CHANGELOG `[Unreleased]`
> (currently empty — the queue-control line cut as v0.12.0) cuts per
> the UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §7 flow the 0.9.9–0.12.0
> cuts used — bump versions, move `[Unreleased]` to the dated
> heading, tag, build, publish, and record in DECISIONS/PROGRESS/
> TEST-RESULTS — including the honest **out-of-CI Windows installer**
> path while the account-level Actions capacity wall stands (every
> dispatch 422 since v0.9.9, re-tested fresh at the 0.12.0 cut on
> all nine tags: v0.9.9–v0.12.0; the 0.12.0 recipe — apt.llvm.org's
> LLVM 20.1.8 line, the xwin splat VC 14.44.17.14 + SDK 10.0.26100,
> NSIS 3.11-1 — is recorded in TEST-RESULTS.md "Session 6 / 6.2",
> including the deeper eight-file embedded-frontend verification
> with the dom_query HTML serialization and the codegen brotli
> stream reproduction). Test the wall fresh before assuming it:
> dispatch `release.yml` on the new tag and read the answer.

---

## The standing record (what came before the owner's next directive)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1
through 10.3, green and published), the five-session UX refresh &
upstream mirror plan closed with **v0.10.0** (DECISIONS #55–#59),
the post-plan owner passes ran through **v0.11.0** (Sessions
24–25.3, DECISIONS #60–#64), and the seven-session queue-control
pack (Sessions 0–6, DECISIONS #65–#72) shipped as **v0.12.0** —
live, latest, 4 assets. The battery's last recorded green counts:
npm check **22 contract groups** and cargo **162/0/11** (app 146,
engine 16) at both the Session 6 integration state and the 0.12.0
cut state, extension harness green throughout.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested fresh at the 0.12.0 cut
on all nine tags — holds the macOS/Linux installers of v0.9.9
through v0.12.0 pending. Each of those release bodies carries its
honest pending-platforms note; the re-run path is dispatching
`release.yml` on each tag when capacity returns (the installers
then attach automatically and the notes come off). This remains
the one open re-run lane and stays the owner's to trigger.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD
  at the 0.12.0 release record on the chore(release) commit
  `c7dc4d6`, on the Session 6 close-out `2379b53`, on the
  queue-control Sessions 0–5 (`3c9ef81`/`df43c49`/`5a152ec`/
  `48493db`/`74953f2`/`4780d2b`/`212a31f`/`99fcaf2`), on the
  25.3 records. The tag `v0.12.0` is pushed; the tree was clean
  and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced (the queue line extended
  the manager's own state model and the UI's own surfaces; the
  engine crate is untouched); every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` (`[Unreleased]` is
  empty after the 0.12.0 cut). The full session history lives in
  `PROGRESS.md` (newest-first section list) and `DECISIONS.md`
  (numbered, #72 the latest at this writing).

## The standing rules (every future session)

1. Read the governing spec (whatever the owner's next directive
   produces — or, for a release, the UX spec §7 lane plus the
   standing record above), the tail of `DECISIONS.md` and the
   latest `qa/session-*` dir first; re-sync before any work
   (`git pull --ff-only origin main`).
2. Rebuild the sandbox environment per
   `docs/swiftdl-plus/SETUP-RUST-ENV.md` when compiling, and run
   the full battery before and after touching anything: `cd app &&
   npm run build && npm run check`; `node tools/test_extension.cjs`;
   `cargo test --workspace`. Operational traps are recorded in the
   prior session prompts, `TEST-RESULTS.md` and the specs (the
   sandbox recycles take whole clones with them — the remote is the
   truth; background processes die with the shell, so detach the
   vite preview with setsid; the mock keeps downloading in real
   time; /tmp is ephemeral; the settings dialog re-applies the app
   theme on save — dark captures set `window.setTheme('dark')`
   AFTER the reload, never before; vite logs 127.0.0.1:5179; a
   right-justified flex row that does not fit overflows LEFTWARD
   and scrollWidth cannot see it — measure with
   getBoundingClientRect; the sandbox cannot reach archive.org —
   the LLVM 20.1.8 cross-build line comes from apt.llvm.org's
   trixie pool; zstd is not preinstalled — extract it from the
   Debian deb before unpacking Arch packages).
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-
   backed QA (PIL-verified captures + VLM rounds for visual work);
   direct commits to main with honestly-prefixed messages; git
   fetch before push, never force-push.
4. Work only on what the owner directs, and end every session the
   way §0 of the governing spec lays out. When the owner says
   "release it", cut the release per the spec's release lane and
   record it in DECISIONS and PROGRESS.
