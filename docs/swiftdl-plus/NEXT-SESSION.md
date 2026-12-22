# SwiftDL+ — Next Session Prompt

> **The open directive: none standing — Session 12 shipped the README
> fork statement and released the owner's two follow-ups as v0.13.2
> (the calmer 24px/13px percentage + the Download-later Queue progress
> card), and the tree waits on the owner.** The lanes the owner may
> open, in either order:
>
> 1. **The real-machine pass on 0.13.2** (the owner's acceptance
>    check, as ever): the % now reads 24px/13px (the mid-band of the
>    owner's "30-40% smaller" — a further step to 20px or 22px is a
>    one-line change in `.rpct` if the owner reads 24px as still too
>    big; the 63px "100%" fit means the 64px floor would step to
>    ~56px at 22px digits, re-derive it the same live way, never
>    scale it), and the Queue progress card rides the later view with
>    the owner's example numbers staged in the mock
>    (`?queue=laterset`). Session 11's QA evidence
>    (`qa/session-11-queue-meta/`, 16/16 PASS) covers both — this
>    release changed no pixels beyond them.
> 2. **New work, then "release it" again** — `[Unreleased]` is EMPTY
>    (the 0.13.2 cut promoted the two Session 11 entries whole); new
>    user-facing work fills it first. The next cut's position is
>    pre-set: the `release_json_maps_to_the_update` fixture sits at
>    **v0.13.3**, exactly one version above the app — bump the five
>    version places (workspace Cargo.toml, the three swiftdl-*
>    Cargo.lock blocks, tauri.conf.json, extension/manifest.json),
>    reposition the fixture one version above the app again, move the
>    dated heading with the compare-link pair, tag, dispatch
>    `release.yml` on the tag fresh (read the answer — the wall
>    below), and fall back to the out-of-CI Windows path while it
>    stands (the **0.13.2 recipe is the freshest recording** —
>    TEST-RESULTS "Session 12" and DECISIONS #80; a sandbox recycle
>    takes exactly two pieces: the xwin splat — which rebuilds fast
>    from the surviving ~/.cargo xwin 0.10.0 binary + its HTTP cache
>    on the same pin (SDK 10.0.26100, default symlink layer; verify
>    the windows.h case-collision symlink) — and 7-Zip (the Debian
>    7zip 25.01 deb via apt-get download + dpkg -x, run by its
>    absolute path); /tmp/llvm (trixie LLVM 20.1.8), /tmp/nsiswin
>    (NSIS 3.11-1, NSISDIR/NSIS_PATH), /tmp/pcstub (both appindicator
>    stubs) and /tmp/sysroot have survived recycles so far — re-verify
>    each before relying on it; smoke-test clang-cl/lld-link before
>    the big build; then the recorded walls: ';'-separated INCLUDE/LIB,
>    RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING, CARGO_BUILD_JOBS=1, the
>    linux target wiped for disk, tauri CLI 2.13.1 via npx,
>    resolve-not-POST at the publish), then record in
>    DECISIONS/PROGRESS/TEST-RESULTS. The 0.13.2 verification tooling
>    lives at `/home/z/my-project/scripts/verify-0.13.2/` (the
>    embedded-stream verifier + the installer battery) — reusable for
>    the next cut with the version strings edited.
> 3. **When Actions capacity returns:** first land the small
>    create-or-get fix in release.yml (resolve the tag's existing
>    release first and use its id; POST only when none exists),
>    verify it with the first live dispatch, then dispatch the
>    TWELVE carried tags (v0.9.9 through v0.13.2), then remove each
>    release's pending note by hand. The lane stays the owner's to
>    trigger. The housekeeping items also remain: three stale
>    non-main branches (docs/filetype-gate, feature/filetype-gate-s1,
>    docs-reverify-2026-12-16) and two pre-SwiftDL+ draft releases
>    (v0.9.4, v0.9.6, invisible to the public).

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
**Session 10 (DECISIONS #77) implemented it**, **Session 10.2 released
it as v0.13.1 (DECISIONS #78)**, **Session 11 (DECISIONS #79) shipped
the owner's two follow-ups** (the row's big % stepped 38px/20px →
24px/13px; the Download-later sidebar's Queue progress card), and
**Session 12 (DECISIONS #80) shipped the README fork statement and
released both as v0.13.2** — battery green before and after, identical
counts (**cargo 165/0/11**, npm check green with §23/§25 standing,
extension harness exit 0); the installer verified at the 0.13.1
standard (18 byte-exact streams, both extension legs, the compiled
literals) and published live with the public download re-verified
byte-identical. Session 12 changed no pixels — Session 11's QA
(16/16 PASS, 0C/0M) covers the shipped UI.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, last re-tested fresh at the v0.13.2
cut — now spans **twelve tags** (v0.9.9 through v0.13.2) and holds
their macOS/Linux installers pending. Each release body carries its
honest pending-platforms note.

**Session 8's honest boundaries (for whatever touches this next):**
old saves' download-later items read as user-paused and stay that
way (no migration, the owner-approved decision e); a new save's
`"later"` origin is forward-only (an older backend refuses it — the
same seam `shutdown` opened); the expedite ask does not survive a
crash (the item waits as ordinary queued work under the hold).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Session 12 records (this commit) on the v0.13.2 release chore
  `ed8fab9` (tag `v0.13.2`, pushed) and the README statement
  `aac99fd`. The tree was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+, and
  the README now states the fork and its UI/UX/functional differences
  vs the original SwiftDL (fork point v0.6.5).
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is
  empty** (the 0.13.2 cut promoted the two Session 11 entries whole);
  the `release_json_maps_to_the_update` fixture pre-sets **v0.13.3**.
  The full session history lives in `PROGRESS.md` and `DECISIONS.md`
  (numbered, **#80** the latest at this writing). The latest QA dir
  is `qa/session-11-queue-meta/` (the shipped UI's evidence).
- **v0.13.2 is live** (latest, release 492898373,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.2): 4 assets
  (the exe SwiftDL_0.13.2_x64-setup.exe, the extension zip, the
  firefox xpi, SHA256SUMS.txt), the public download re-verified
  byte-identical (200, 7,098,458 bytes, sha256 326d51fd…c30f1d4); the
  macOS/Linux installers honestly pending the twelve-tag wall.
- Sandbox: recycled since Session 11 — the repo re-synced at
  `eb535c1` (no re-clone needed), token re-established out-of-repo
  (never echoed, never committed; it lives at
  `/home/z/my-project/.github-token`); the ~/.cargo toolchain,
  /tmp/sysroot, /tmp/llvm, /tmp/nsiswin and /tmp/pcstub SURVIVED the
  recycle; the xwin splat and 7-Zip are the two pieces a recycle
  takes — both rebuild in minutes (the xwin HTTP cache keeps the
  splat fast and the pin stable). If a future recycle takes the rest,
  the rebuild is the first act (SETUP-RUST-ENV.md).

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
   background processes die with the shell, so detach anything
   long-running with `setsid` wrapping the whole command — a bare
   `&` on a chain dies with the tool call; a stray backgrounded npm
   build can empty `app/dist` mid-window (vite's emptyOutDir) — if
   dist reads missing, re-run `npm run build` before concluding
   anything; vite's outDir is `app/dist` with root `ui/`, paths
   print relative to `app/`; the agent-browser daemon resolves
   relative screenshot paths against ITS start cwd — pass absolute
   paths; the mock's default preview auto-starts all three work
   items, so queued-row evidence wants `?queue=scheduled`; the mock
   keeps downloading in real time — captures of the default preview
   are live moments, frozen knobs (`?queue=laterset`, `laterunk`) for
   byte-stable shots; /tmp is ephemeral across RECYCLES but has
   survived some — re-verify each piece before relying on it; the
   settings dialog re-applies the app theme on save — dark captures
   set `window.setTheme('dark')` AFTER the reload, never before, and
   force the theme explicitly between sections so it never leaks; a
   right-justified flex row that does not fit overflows LEFTWARD and
   scrollWidth cannot see it — measure with getBoundingClientRect;
   the sandbox cannot reach archive.org — the LLVM 20.1.8
   cross-build line comes from apt.llvm.org's trixie pool (fetched by
   direct pool URL when apt cannot see the repo); zstd is not
   preinstalled — extract it from the Debian deb before unpacking
   Arch packages; `renderList`'s `replaceChildren` wipes non-model
   DOM nodes every tick — a QA probe row must ride a MutationObserver
   to survive the screenshot round-trip; a CTA hover capture must
   first make sure the button is ENABLED — the composer's Download
   sits disabled with an empty URL and `:hover:not(:disabled)` cannot
   engage; a real-mouse hover capture must measure the target's
   coordinates AFTER the boot onboarding strip inserts above the
   list — the strip shifts the rows down under a pointer aimed too
   early, so verify `:hover` + the pill's computed opacity before
   shooting, retrying with fresh coordinates; the download window
   needs `?confirm=<token>` to boot its views). The out-of-CI Windows
   build's own walls are in DECISIONS #80 (the freshest recording),
   #78 and #75: the xwin splat rebuild + 7-Zip deb re-download are
   the two recycle casualties; ';'-separated INCLUDE/LIB for
   clang-cl/lld-link (rustc drives lld-link — clang-cl only compiles,
   link with `lld-link` directly, never through clang-cl's own
   driver); 7-Zip by absolute path (a bare `7z` from PATH is a
   wrapper that execs the compiled-in path and loses the codecs);
   makensis honors NSISDIR; the appindicator stub .pc entries go
   under BOTH names; asset re-downloads need octet-stream Accept
   alone plus -L; resolve the existing draft, never POST a parallel
   one.
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   §0 of the governing spec lays out. When the owner says "release
   it", cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
