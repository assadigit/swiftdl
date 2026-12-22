# SwiftDL+ — Next Session Prompt

> **No open directive.** Session 8 (DECISIONS #74) shipped the
> download-later basket, and **Session 8.2 (DECISIONS #75) cut it as
> v0.13.0** on the owner's "wrap up this session" + "do the regular
> push commit deploy and releases" directive: published live (latest,
> release 492145065, 4 assets — the cross-built Windows installer + the
> extension zip + the firefox xpi + SHA256SUMS.txt), the battery green
> at the cut state exactly as at the Session 8 close (165/0/11 cargo,
> 23 check groups, extension exit 0), the embedded frontend verified
> one level deeper than the house standard (all EIGHTEEN dist files
> byte-exact inside the shipped exe). `[Unreleased]` is now empty and
> the `release_json_maps_to_the_update` fixture pre-sets **v0.13.1**.
> The owner's next directive is the next session.
>
> **If the owner says "release it":** cut per the UX-REFRESH-AND-
> UPSTREAM-MIRROR-SPEC §7 flow the 0.9.9–0.13.0 cuts used — but only
> whatever `[Unreleased]` has accumulated by then (an empty cut offers
> every user an update with nothing behind it; the Session 7 precedent
> applies). The mechanics: bump the five version places (workspace
> Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
> extension/manifest.json), reposition the
> `release_json_maps_to_the_update` fixture one version above, move
> `[Unreleased]` to the dated heading with the compare-link pair, tag,
> dispatch `release.yml` on the tag fresh (read the answer — the wall
> below), and fall back to the out-of-CI Windows path while it stands
> (the 0.13.0 recipe is recorded in TEST-RESULTS "Session 8 / 8.2" and
> DECISIONS #75, including this session's new walls: ';'-separated
> INCLUDE/LIB, the 7z absolute-path rule, makensis's NSISDIR override,
> the octet-stream-only asset re-download, resolve-not-POST at the
> publish), then record in DECISIONS/PROGRESS/TEST-RESULTS.

---

## The standing record (what came before the owner's next directive)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1 through
10.3, green and published), the five-session UX refresh & upstream
mirror plan closed with **v0.10.0** (DECISIONS #55–#59), the post-plan
owner passes ran through **v0.11.0** (Sessions 24–25.3, DECISIONS
#60–#64), the seven-session queue-control pack shipped as **v0.12.0**
(Sessions 0–6, DECISIONS #65–#72), Session 7 wrapped up without a cut
(DECISIONS #73), and Session 8 (DECISIONS #74,
`DOWNLOAD-LATER-BASKET-SPEC.md`) shipped the download-later basket,
which **Session 8.2 released as v0.13.0** (DECISIONS #75): the `later`
pause origin, `move_to_later`, Start queue lighting whenever
waiting-or-later work exists, Start download's expedite set, the
redefined In progress / Download later sidebar views. The battery at
the v0.13.0 cut state: cargo **165/0/11** (app 149, engine 16), npm
check **23 contract groups**, extension harness green — the current
tree is exactly that state.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested fresh at the v0.13.0 cut —
now spans **ten tags** (v0.9.9 through v0.13.0) and holds their
macOS/Linux installers pending. Each release body carries its honest
pending-platforms note; the v0.13.0 note states the honest lane (the
older notes' "attach automatically" claim was disproved by the Session
7 probe and is not repeated). **When capacity returns:** first land
the small create-or-get fix in release.yml (resolve the tag's existing
release first and use its id; POST only when none exists), verify it
with the first live dispatch, then dispatch the ten tags, then remove
each release's pending note by hand. The lane stays the owner's to
trigger. The housekeeping items also remain: three stale non-main
branches (docs/filetype-gate, feature/filetype-gate-s1,
docs-reverify-2026-12-16) and two pre-SwiftDL+ draft releases (v0.9.4,
v0.9.6, invisible to the public).

**Session 8's honest boundaries (for whatever touches this next):**
old saves' download-later items read as user-paused and stay that way
(no migration, the owner-approved decision e); a new save's `"later"`
origin is forward-only (an older backend refuses it — the same seam
`shutdown` opened); the expedite ask does not survive a crash (the
item waits as ordinary queued work under the hold).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Session 8.2 records (this commit) on the release chore
  `7747e5c` (tag `v0.13.0`, pushed), on the Session 8 records
  `fe4b393`, on the Session 8 feature `7bb573f`, on the Session 7
  wrap-up records `861da4d`, on the 0.12.0 release record `f67590f`,
  on the chore(release) commit `c7dc4d6`. The tree was clean and
  synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced (the later basket extended
  the manager's own state model and the UI's own surfaces; the engine
  crate is untouched); every internal identifier (com.swiftdl.app,
  extension/native-messaging IDs, app-data paths, registry keys,
  updater identifiers, tauri.conf productName/bundle identifiers) is
  unchanged; user-facing labels read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` — **`[Unreleased]` is
  empty** (v0.13.0 took the Session 8 entries); the fixture pre-sets
  **v0.13.1**. The full session history lives in `PROGRESS.md`
  (newest-first section list) and `DECISIONS.md` (numbered, #75 the
  latest at this writing). The latest QA dir is `qa/session-8-later/`.
- **v0.13.0 is live** (latest, release 492145065,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.0): 4 assets,
  the public download re-verified byte-identical.

## The standing rules (every future session)

1. Read the governing spec (whatever the owner's next directive
   produces — or, for a release, the UX spec §7 lane plus the standing
   record above), the tail of `DECISIONS.md` and the latest
   `qa/session-*` dir first; re-sync before any work
   (`git pull --ff-only origin main`).
2. Rebuild the sandbox environment per
   `docs/swiftdl-plus/SETUP-RUST-ENV.md` when compiling, and run the
   full battery before and after touching anything: `cd app &&
   npm run build && npm run check`; `node tools/test_extension.cjs`;
   `cargo test --workspace`. Operational traps are recorded in the
   prior session prompts, `TEST-RESULTS.md` and the specs (the sandbox
   recycles take whole clones with them — the remote is the truth;
   background processes die with the shell, so detach the vite preview
   with setsid; vite logs 127.0.0.1:5179; the agent-browser daemon
   resolves relative screenshot paths against ITS start cwd — pass
   absolute paths; the mock's default preview auto-starts all three
   work items, so queued-row evidence wants `?queue=scheduled`; the
   mock keeps downloading in real time; /tmp is ephemeral; the settings
   dialog re-applies the app theme on save — dark captures set
   `window.setTheme('dark')` AFTER the reload, never before; a
   right-justified flex row that does not fit overflows LEFTWARD and
   scrollWidth cannot see it — measure with getBoundingClientRect; the
   sandbox cannot reach archive.org — the LLVM 20.1.8 cross-build line
   comes from apt.llvm.org's trixie pool; zstd is not preinstalled —
   extract it from the Debian deb before unpacking Arch packages).
   The out-of-CI Windows build's own walls are in DECISIONS #75:
   ';'-separated INCLUDE/LIB for clang-cl/lld-link; 7-Zip by absolute
   path (a bare `7z` loses its codecs); makensis honors NSISDIR;
   asset re-downloads need octet-stream Accept alone plus -L; resolve
   the existing draft, never POST a parallel one.
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   §0 of the governing spec lays out. When the owner says "release it",
   cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
