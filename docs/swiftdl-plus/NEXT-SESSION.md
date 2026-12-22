# SwiftDL+ — Next Session Prompt

> **The open directive: none standing — Session 10.2 released the row,
> CTA and guide polish as v0.13.1, and the tree waits on the owner.**
> The lanes the owner may open, in either order:
>
> 1. **The real-machine pass on the polish** (the owner's acceptance
>    check, as ever): the four changes are now LIVE in **v0.13.1** —
>    the guide's corner X, the 8px striped row bar, the big 38px %,
>    the milder-gradient CTA. Two calibration bands are pre-worked
>    for that pass: the %'s digits can step **38 → 44px** (3.5x) if
>    the owner reads 38px as still too small (ROW-CTA-GUIDE-POLISH-
>    SPEC §4), and the CTA pair can be redrawn from the spec's §5
>    table (every ratio already verified). The hover-pill clearance
>    needs NO calibration — the widest pill leaves the % a 10px
>    measured gap.
> 2. **"Release it" again** — `[Unreleased]` is EMPTY right now (the
>    whole polish cut as v0.13.1), so an immediate cut has nothing
>    to carry: the Session 7 empty-cut precedent applies (no release
>    until [Unreleased] holds real entries). When it next holds
>    entries, cut per the UX-REFRESH §7 flow: bump the five version
>    places (workspace Cargo.toml, the three swiftdl-* Cargo.lock
>    blocks, tauri.conf.json, extension/manifest.json), reposition
>    the `release_json_maps_to_the_update` fixture one version above
>    (it is pre-set at **v0.13.2**), move `[Unreleased]` to the
>    dated heading with the compare-link pair, tag, dispatch
>    `release.yml` on the tag fresh (read the answer — the wall
>    below), and fall back to the out-of-CI Windows path while it
>    stands (the **0.13.1 recipe is the freshest recording** —
>    TEST-RESULTS "Session 10 / 10.2" and DECISIONS #78, including
>    the walls: ';'-separated INCLUDE/LIB, the LLVM pool fetched by
>    direct URL past the missing sources.list entry in the no-sudo
>    sandbox, the toolchain smoke test before the big build, the 7z
>    absolute-path rule (the bare PATH binary is a wrapper), the
>    appindicator stub .pc entries under BOTH names, makensis's
>    NSISDIR override, the octet-stream-only asset re-download,
>    resolve-not-POST at the publish), then record in
>    DECISIONS/PROGRESS/TEST-RESULTS.

---

## The standing record (what came before the next session)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1 through
10.3, green and published), the five-session UX refresh & upstream
mirror plan closed with **v0.10.0** (DECISIONS #55–#59), the post-plan
owner passes ran through **v0.11.0** (Sessions 24–25.3, DECISIONS
#60–#64), the seven-session queue-control pack shipped as **v0.12.0**
(Sessions 0–6, DECISIONS #65–#72), Session 7 wrapped up without a cut
(DECISIONS #73), Session 8 (DECISIONS #74) shipped the download-later
basket, which **Session 8.2 released as v0.13.0** (DECISIONS #75),
Session 9 (DECISIONS #76) authored the row/CTA/guide polish spec,
**Session 10 (DECISIONS #77) implemented it**, and **Session 10.2
released it as v0.13.1 (DECISIONS #78)**: the four owner findings —
the guide's always-visible corner X, the row bar's striped 8px pill at
the window's living calibration, the big 38px %, the milder-green CTA
family — live for every platform the installers reach. Battery green
before and after the cut, identical counts (**cargo 165/0/11**, npm
check 23 contract groups, extension harness exit 0); the embedded
frontend verified at the 0.13.0 standard (all EIGHTEEN dist files
byte-exact inside the shipped exe), both extension legs and the
compiled literals verified inside the installer, the public download
re-verified byte-identical.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested fresh at the v0.13.1 cut —
now spans **eleven tags** (v0.9.9 through v0.13.1) and holds their
macOS/Linux installers pending. Each release body carries its honest
pending-platforms note. **When capacity returns:** first land the
small create-or-get fix in release.yml (resolve the tag's existing
release first and use its id; POST only when none exists), verify it
with the first live dispatch, then dispatch the eleven tags, then
remove each release's pending note by hand. The lane stays the owner's
to trigger. The housekeeping items also remain: three stale non-main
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
  the Session 10.2 records (this commit) on the release chore
  `de8170f` (tag `v0.13.1`, pushed) on the Session 10 records
  `99332f1`. The tree was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is
  empty** (the four polish entries cut as [0.13.1] - 2026-12-22); the
  `release_json_maps_to_the_update` fixture pre-sets **v0.13.2**. The
  full session history lives in `PROGRESS.md` and `DECISIONS.md`
  (numbered, **#78** the latest at this writing). The latest QA dir is
  `qa/session-10-polish/` (releases cut no new QA dir — the feature
  session's evidence carries).
- **v0.13.1 is live** (latest, release 492762183,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.1): 4 assets
  (the exe, the extension zip, the firefox xpi, SHA256SUMS.txt), the
  public download re-verified byte-identical; the macOS/Linux
  installers honestly pending the eleven-tag wall.
- Sandbox: the Session 10 sandbox SURVIVED intact into Session 10.2 —
  no re-clone, the sysroot/toolchain re-verified per
  SETUP-RUST-ENV.md. If the clone is gone after the next recycle, the
  re-clone is the first act of the session (the token lives
  out-of-repo at `/home/z/my-project/.github-token`, never echoed,
  never committed), per SETUP-RUST-ENV.md.

## The standing rules (every future session)

1. Read the governing spec (for a release: the UX spec §7 lane plus
   this standing record; for any new owner ask: the spec that session
   authors first), the tail of `DECISIONS.md` and the latest
   `qa/session-*` dir first; re-sync before any work
   (`git pull --ff-only origin main`).
2. Rebuild the sandbox environment per
   `docs/swiftdl-plus/SETUP-RUST-ENV.md` when compiling, and run the
   full battery before and after touching anything: `cd app && npm run
   build && npm run check`; `node tools/test_extension.cjs`; `cargo
   test --workspace`. Operational traps are recorded in the prior
   session prompts, `TEST-RESULTS.md` and the specs (the sandbox
   recycles take whole clones with them — the remote is the truth;
   background processes die with the shell, so detach the vite preview
   with setsid; vite logs 127.0.0.1:5179; the agent-browser daemon
   resolves relative screenshot paths against ITS start cwd — pass
   absolute paths; the mock's default preview auto-starts all three
   work items, so queued-row evidence wants `?queue=scheduled`; the
   mock keeps downloading in real time; /tmp is ephemeral; the
   settings dialog re-applies the app theme on save — dark captures
   set `window.setTheme('dark')` AFTER the reload, never before; a
   right-justified flex row that does not fit overflows LEFTWARD and
   scrollWidth cannot see it — measure with getBoundingClientRect; the
   sandbox cannot reach archive.org — the LLVM 20.1.8 cross-build line
   comes from apt.llvm.org's trixie pool (fetched by direct pool URL
   when apt cannot see the repo); zstd is not preinstalled — extract
   it from the Debian deb before unpacking Arch packages;
   `renderList`'s `replaceChildren` wipes non-model DOM nodes every
   tick — a QA probe row must ride a MutationObserver to survive the
   screenshot round-trip (Session 10); a CTA hover capture must first
   make sure the button is ENABLED — the composer's Download sits
   disabled with an empty URL and `:hover:not(:disabled)` cannot
   engage (Session 10); the download window needs
   `?confirm=<token>` to boot its views). The out-of-CI Windows
   build's own walls are in DECISIONS #78 (the freshest recording) and
   #75: ';'-separated INCLUDE/LIB for clang-cl/lld-link; 7-Zip by
   absolute path (a bare `7z` from PATH is a wrapper that execs the
   compiled-in path and loses the codecs); makensis honors NSISDIR;
   the appindicator stub .pc entries go under BOTH names; asset
   re-downloads need octet-stream Accept alone plus -L; resolve the
   existing draft, never POST a parallel one.
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   §0 of the governing spec lays out. When the owner says "release it",
   cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
