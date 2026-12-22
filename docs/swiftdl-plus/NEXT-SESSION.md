# SwiftDL+ — Next Session Prompt

> **The open directive: implement
> `docs/swiftdl-plus/ROW-CTA-GUIDE-POLISH-SPEC.md` (Session 10).**
> Session 9 (DECISIONS #76) authored it from the owner's four-finding
> report (chat, 2026-12-22, with the `ff.png` main-window screenshot;
> the `147.png` CTA style reference and `2.png` downloads-window
> screenshot decoded by this session's VLM pass):
>
> 1. the extension-setup guide window (`dlg-ext`) has no close button —
>    add one (the settings-close v0.9.1 precedent: an always-visible
>    corner X);
> 2. the main row's progress line is too narrow — the striped bar
>    version at the middle scale: **8px pill** (between today's 4px and
>    the window's 12px), the window's living striped calibration;
> 3. the CTAs are too flat — the 147.png style (subtle vertical
>    gradient, thin darker edge ring, soft drop shadow) in a **milder
>    green** (saturation 51% → 30-32%, every ratio verified in the
>    spec's §5 table);
> 4. the row's `%` is too small — **38px/700 digits + 20px/650 sign**
>    (3.04x), its own right-hand block, the most important information
>    on the row.
>
> The spec is the governing document: its §0 is the session contract
> (all four changes in `app/ui` alone — zero Rust, zero extension,
> cargo **165/0/11** as the no-Rust-change guard; full battery before
> and after; QA `qa/session-10-polish/` light + dark with the
> no-occlusion hover pin and a VLM round; `[Unreleased]` filled;
> records as DECISIONS **#77**). No release, no version bump — the
> fixture stays pre-set at **v0.13.1**; the owner's next "release it"
> cuts whatever `[Unreleased]` holds then, per the UX-REFRESH §7 lane
> (the Session 7 empty-cut precedent applies).
>
> **If the owner says "release it" instead:** cut per the UX-REFRESH
> §7 flow the 0.9.9-0.13.0 cuts used — but only whatever `[Unreleased]`
> has accumulated by then. The mechanics: bump the five version places
> (workspace Cargo.toml, the three swiftdl-* Cargo.lock blocks,
> tauri.conf.json, extension/manifest.json), reposition the
> `release_json_maps_to_the_update` fixture one version above, move
> `[Unreleased]` to the dated heading with the compare-link pair, tag,
> dispatch `release.yml` on the tag fresh (read the answer — the wall
> below), and fall back to the out-of-CI Windows path while it stands
> (the 0.13.0 recipe is recorded in TEST-RESULTS "Session 8 / 8.2" and
> DECISIONS #75, including the new walls: ';'-separated INCLUDE/LIB,
> the 7z absolute-path rule, makensis's NSISDIR override, the
> octet-stream-only asset re-download, resolve-not-POST at the
> publish), then record in DECISIONS/PROGRESS/TEST-RESULTS.

---

## The standing record (what came before Session 10)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1 through
10.3, green and published), the five-session UX refresh & upstream
mirror plan closed with **v0.10.0** (DECISIONS #55–#59), the post-plan
owner passes ran through **v0.11.0** (Sessions 24–25.3, DECISIONS
#60–#64), the seven-session queue-control pack shipped as **v0.12.0**
(Sessions 0–6, DECISIONS #65–#72), Session 7 wrapped up without a cut
(DECISIONS #73), Session 8 (DECISIONS #74,
`DOWNLOAD-LATER-BASKET-SPEC.md`) shipped the download-later basket,
which **Session 8.2 released as v0.13.0** (DECISIONS #75), and
**Session 9 (DECISIONS #76) authored the row, CTA and guide polish
spec** — a docs-only session; no code changed since the v0.13.0 cut
state, whose standing green battery (cargo **165/0/11** — app 149,
engine 16; npm check **23 contract groups**; extension harness green)
therefore still covers this tree exactly.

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
  the Session 9 records (this commit) on the Session 8.2 records
  `78ccea7` on the release chore `7747e5c` (tag `v0.13.0`, pushed), on
  the Session 8 records `fe4b393`, on the Session 8 feature `7bb573f`,
  on the Session 7 wrap-up records `861da4d`, on the 0.12.0 release
  record `f67590f`, on the chore(release) commit `c7dc4d6`. The tree
  was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` — **`[Unreleased]` is
  empty** (Session 10 fills it with the four polish entries); the
  fixture pre-sets **v0.13.1**. The full session history lives in
  `PROGRESS.md` and `DECISIONS.md` (numbered, **#76** the latest at
  this writing). The latest QA dir is `qa/session-8-later/`; Session
  10 creates `qa/session-10-polish/`.
- **v0.13.0 is live** (latest, release 492145065,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.0): 4 assets,
  the public download re-verified byte-identical.
- Sandbox: the whole clone was lost to another recycle before Session
  9 — it re-cloned from origin at `78ccea7` (identity + token
  re-established; the token lives out-of-repo at
  `/home/z/my-project/.github-token`, never echoed, never committed).
  If the clone is gone again, the re-clone is the first act of the
  session, per SETUP-RUST-ENV.md.

## The standing rules (every future session)

1. Read the governing spec (for Session 10:
   `ROW-CTA-GUIDE-POLISH-SPEC.md` — or, for a release, the UX spec §7
   lane plus the standing record above), the tail of `DECISIONS.md`
   and the latest `qa/session-*` dir first; re-sync before any work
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
   comes from apt.llvm.org's trixie pool; zstd is not preinstalled —
   extract it from the Debian deb before unpacking Arch packages).
   The out-of-CI Windows build's own walls are in DECISIONS #75:
   ';'-separated INCLUDE/LIB for clang-cl/lld-link; 7-Zip by absolute
   path (a bare `7z` loses its codecs); makensis honors NSISDIR; asset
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
