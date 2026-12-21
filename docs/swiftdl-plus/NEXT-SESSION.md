# SwiftDL+ — Next Session Prompt

> **No open directive.** The queue-control implementation pack
> (`SWIFTDL-QUEUE-CONTROL-IMPLEMENTATION-PACK.zip`, commit `f82e37b`)
> is **COMPLETE and SHIPPED as v0.12.0** (published live, latest,
> release 491723771, 4 assets — Sessions 0–6, DECISIONS #65–#72).
> Session 7, the wrap-up on the owner's standing "commit push deploy
> release" directive, cut **no release** — `[Unreleased]` was empty
> and no code had changed since the 0.12.0 cut, and an empty version
> would offer every user an update with nothing behind it; the
> `release_json_maps_to_the_update` fixture stays pre-positioned at
> v0.12.1 for the next real cut. The owner's next directive is the
> next session.
>
> **If the owner says "release it" again (the standing note):**
> whatever the next directive accumulates in CHANGELOG `[Unreleased]`
> cuts per the UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §7 flow the
> 0.9.9–0.12.0 cuts used — bump the five version places (workspace
> Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
> extension/manifest.json), reposition the
> `release_json_maps_to_the_update` fixture one version above, move
> `[Unreleased]` to the dated heading with the compare-link pair, tag,
> build, publish, and record in DECISIONS/PROGRESS/TEST-RESULTS —
> including the honest **out-of-CI Windows installer** path while the
> Actions capacity wall stands (every dispatch 422 since v0.9.9,
> re-tested fresh at the Session 7 wrap-up on all nine tags:
> v0.9.9–v0.12.0; the 0.12.0 recipe — apt.llvm.org's LLVM 20.1.8
> line, the xwin splat VC 14.44.17.14 + SDK 10.0.26100, NSIS 3.11-1 —
> is recorded in TEST-RESULTS.md "Session 6 / 6.2", including the
> deeper eight-file embedded-frontend verification with the dom_query
> HTML serialization and the codegen brotli stream reproduction).
> Test the wall fresh before assuming it: dispatch `release.yml` on
> the new tag and read the answer.

---

## The standing record (what came before the owner's next directive)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1
through 10.3, green and published), the five-session UX refresh &
upstream mirror plan closed with **v0.10.0** (DECISIONS #55–#59),
the post-plan owner passes ran through **v0.11.0** (Sessions
24–25.3, DECISIONS #60–#64), the seven-session queue-control pack
(Sessions 0–6, DECISIONS #65–#72) shipped as **v0.12.0** — live,
latest, 4 assets — and the Session 7 wrap-up (2026-12-22, DECISIONS
#73) cut nothing, re-tested the wall, and repaired the records. The
battery's standing green counts: npm check **22 contract groups**
and cargo **162/0/11** (app 146, engine 16) at the 0.12.0 cut state
— the current tree is docs-only on top of exactly that state,
extension harness green throughout.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested fresh at the Session 7
wrap-up on all nine tags (v0.9.9–v0.12.0, all 422 "Actions has been
disabled for this repository") — holds the macOS/Linux installers of
v0.9.9 through v0.12.0 pending. Each of those release bodies carries
its honest pending-platforms note. **The re-run lane now has a
recorded first task (DECISIONS #73, pinned by a live probe):**
release.yml's create-release job POSTs a NEW draft release for the
dispatched tag, and GitHub answers 201 with a parallel empty draft
even when the tag's published release exists — so a capacity-returned
dispatch would strand the installers on a parallel draft while the
tag-resolved extension/checksums jobs keep serving the published
release. When capacity returns: first land the small create-or-get
fix in release.yml (resolve the tag's existing release first and use
its id; POST only when none exists), verify it with the first live
dispatch, then dispatch the nine tags, then remove each release's
pending note by hand. The lane stays the owner's to trigger.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD
  at the Session 7 wrap-up records (this commit) on the 0.12.0
  release record `f67590f`, on the chore(release) commit `c7dc4d6`,
  on the Session 6 close-out `2379b53`, on the queue-control
  Sessions 0–5. The tag `v0.12.0` is pushed; the tree was clean and
  synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced (the queue line extended
  the manager's own state model and the UI's own surfaces; the
  engine crate is untouched); every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` (`[Unreleased]` is
  empty; the fixture pre-sets v0.12.1). The full session history
  lives in `PROGRESS.md` (newest-first section list) and
  `DECISIONS.md` (numbered, #73 the latest at this writing).
- Observed and left for the owner (Session 7's sweep): three stale
  non-main branches (docs/filetype-gate, feature/filetype-gate-s1,
  docs-reverify-2026-12-16) and two pre-SwiftDL+ draft releases
  (v0.9.4, v0.9.6, invisible to the public).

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
