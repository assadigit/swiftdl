# SwiftDL+ — Next Session Prompt

> **The open directive: none standing — Session 14's six-part
> toolbar-and-row pass is SHIPPED AND RELEASED as v0.13.4** (the Clear
> list command at the queue row's far right, the file's weight moved
> under the name, the sleeping Idle "Z zz", the breathing Running dot,
> the bordered queue commands, the % + remaining time as one unit at
> the row's right edge, and the counts never reading zero — live as
> the latest release, 4 assets, verified and published), **and the
> tree waits on the owner.** The lanes the owner may open, in either
> order:
>
> 1. **The real-machine pass on the v0.13.4 UI** (the owner's
>    acceptance check, as ever — the installer is
>    SwiftDL_0.13.4_x64-setup.exe on the releases page): the six
>    changes to eyeball are the trash-glyph **Clear list** beside the
>    queue commands (disabled while nothing is completed; its confirm
>    states "the files stay on disk" with the also-delete checkbox
>    unchecked; it clears every completed download from every
>    category, whichever view is open), the file's **total size
>    sitting directly under the name** with the downloaded bytes as
>    their own slot (folding away below 920px), the grey **"Z zz"**
>    while the queue rests, the green dot's soft **breathing ring**
>    while transfers actually move (it parks under reduced motion),
>    the outlined reading of **Start/Pause/Resume queue + Clear list**,
>    and **"41%" with "(5m 25s remaining)" as one unit at the row's
>    right edge** — plus "Running - 3 active" never carrying a
>    "0 waiting" segment. Session 14's evidence
>    (`qa/session-14-toolbar-row/`, the implementation-time VLM
>    confirmation) covers all of it.
> 2. **New owner asks first, "release it" after** — [Unreleased] is
>    EMPTY at this writing; a release needs new shipped work under it
>    first. The next cut's position is pre-set: the
>    `release_json_maps_to_the_update` fixture sits at **v0.13.5**,
>    exactly one version above the app — bump the five version places
>    (workspace Cargo.toml, the three swiftdl-* Cargo.lock blocks,
>    tauri.conf.json, extension/manifest.json), reposition the fixture
>    one version above the app again, move the dated heading with the
>    compare-link pair, tag, dispatch `release.yml` on the tag fresh
>    (read the answer — the wall below), and fall back to the
>    out-of-CI Windows path while it stands (the **0.13.4 recipe is
>    the freshest recording** — TEST-RESULTS "Session 14 / 14.2" and
>    DECISIONS #83; the cut scripts live as
>    `/home/z/my-project/scripts/{build,rebundle,package,publish,verify}-0.13.4.sh`
>    — adapt the version strings; the verification tooling is
>    `/home/z/my-project/scripts/verify-0.13.4/` — the embedded-verify
>    crate rebuilds in ~14 s at brotli =9.1.1, then edit the version
>    literals in verify-0.13.4.sh; NOTE the 14.2 operational finds:
>    the tauri CLI resolves the NSIS compiler at **$NSISDIR/makensis**
>    — the /tmp/nsiswin Windows-layout tree needs makensis at its root
>    beside the Include/Stubs/Plugins symlinks; the apt.llvm.org pool
>    ships no clang-cl binary — the `clang --driver-mode=cl` wrapper
>    provides it and libLLVM lives in the multiarch
>    /usr/lib/x86_64-linux-gnu (LD_LIBRARY_PATH needs both dirs); the
>    xwin manifest lists the SDK as **10.0.26100** (no trailing .0)
>    with CRT 14.44.17.14; the Debian NSIS 3.11-1 tree ships its own
>    Include/Win/RestartManager.nsh — no kichik fetch needed; the
>    codegen's compressed streams land at
>    `release/build/swiftdl-app/<hash>/out/tauri-codegen-assets` under
>    the Cargo 1.100 layout. The /tmp state at this cut: /tmp/llvm
>    (the 20.1.8 set), /tmp/xwin/splat, /tmp/nsiswin + /tmp/winroot,
>    /tmp/sysroot, /tmp/pcstub, the tauri CLI cache in ~/.cache/tauri
>    — /tmp is ephemeral across RECYCLES: re-verify each piece before
>    relying on it, and remember the cargo-test recipe's FULL env
>    incl. `CARGO_PROFILE_DEV_DEBUG=0` for the disk wall —
>    SETUP-RUST-ENV §4/§5); then the recorded walls: ';'-separated
>    INCLUDE/LIB, RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING,
>    CARGO_BUILD_JOBS=1, target/debug wiped for disk, resolve-not-POST
>    at the publish, then record in DECISIONS/PROGRESS/TEST-RESULTS.
> 3. **When Actions capacity returns:** first land the small
>    create-or-get fix in release.yml (resolve the tag's existing
>    release first and use its id; POST only when none exists),
>    verify it with the first live dispatch, then dispatch the
>    FOURTEEN carried tags (v0.9.9 through v0.13.4), then remove each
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
the owner's two follow-ups** (the 24px/13px percentage; the
Download-later Queue progress card), **Session 12 (DECISIONS #80)
shipped the README fork statement and released both as v0.13.2**,
**Session 13 (DECISIONS #81) shipped the owner's three-part follow-up**
(the card compacted with its Remaining row, the nav's red weight, the
probed size passed through) **and Session 13.2 (DECISIONS #82) released
it as v0.13.3**, and **Session 14 shipped the owner's six-part
toolbar-and-row pass** (the c.png + dd.png annotations: Clear list, the
weight under the name, the sleeping Idle, the breathing Running, the
bordered queue commands, the % + remaining unit, the no-zero counts) at
`ace4a4d` — **and Session 14.2 (DECISIONS #83) released it as
v0.13.4** — the owner's "Release it." + "wrap up this session", cut at
`7a03b76`, the whole cross-build environment rebuilt from the full
recycle (one new find: the tauri CLI resolves makensis at
$NSISDIR/makensis), the Windows installer cross-built out-of-CI (cold
436-crate graph, ~11 min), the embedded frontend verified with the
rebuilt tooling (16/18 streams byte-exact, the 2 HTMLs decompressed to
a serialization-only delta, 18/18 byte-present — 396,786 bytes,
+649 vs 0.13.3), published live (latest, release 494839846, 4 assets,
the public download re-verified byte-identical).

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, last re-tested fresh at the v0.13.4
cut — now spans **fourteen tags** (v0.9.9 through v0.13.4) and holds
their macOS/Linux installers pending. Each release body carries its
honest pending-platforms note.

**Session 14's honest boundaries:** Clear list clears completed items
only (failed/queued/paused work stays, by the owner's chosen scope);
the weight under the name is the file's total size and reads — (with
no parenthetical guess) when the size is unknown; the breathing ring
and the Z zz glyph park under prefers-reduced-motion; the remaining
time under the % derives only from a live transfer (never fabricated);
the waiting count segment appears only when something is actually
waiting.

**Session 13's honest boundaries (the weight's):** items added BEFORE
Session 13 (and any add whose probe didn't carry a size — RPC, batch,
grabber, magnet) keep `size: null` and read — / no parenthetical until
their first transfer (the engine's own probe then stores the real
total); the parenthetical and the card's total/percent/remaining need
EVERY basket item's size known (never a partial sum); the ≤920px
narrow sidebar retires the parenthetical outright (never a clipped
weight); the probed size is display-truth only — `AddRequest.size`
rides the backend's own "expected size, when known up front" seam and
the engine overwrites it with the authoritative total at the first
transfer.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  the Session 14.2 records (this commit) on the v0.13.4 release chore
  `7a03b76` (tag `v0.13.4`) on the Session 14 feat `ace4a4d`, on the
  v0.13.3 records `85fbf0b` and the release chore `d147fcc`. The tree
  was clean and synced at each push.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+, and the
  README states the fork and its UI/UX/functional differences vs the
  original SwiftDL (fork point v0.6.5).
- The user-facing changelog is `CHANGELOG.md` — **[Unreleased] is
  EMPTY** (the six Session 14 entries written directly under
  [0.13.4] - 2026-12-23 by the cut, the feat commit's honest repair);
  the `release_json_maps_to_the_update` fixture pre-sets **v0.13.5**.
  The full session history lives in `PROGRESS.md` and `DECISIONS.md`
  (numbered, **#83 the latest at this writing). The latest QA dir is
  `qa/session-14-toolbar-row/` (the surviving Session 14 evidence).
- **v0.13.4 is live** (latest, release 494839846,
  https://github.com/assadigit/swiftdl/releases/tag/v0.13.4): 4 assets
  (SwiftDL_0.13.4_x64-setup.exe 7,097,532 bytes sha256
  58d34007…3019, the extension zip, the firefox xpi, SHA256SUMS.txt),
  the public download re-verified byte-identical (200, 7,097,532
  bytes, the same sha256); the macOS/Linux installers honestly
  pending the fourteen-tag wall.
- Sandbox: FULLY recycled before Session 14.2 — the toolchain, the
  registry, the xwin binary + splat, /tmp/llvm, /tmp/sysroot, NSIS,
  7z, the pcstub, the cut script and the verify tooling were all
  rebuilt this session (the recipe deltas recorded in DECISIONS #83);
  at the cut's end /tmp holds the rebuilt llvm/xwin-splat/nsiswin/
  winroot/sysroot/pcstub and the windows target is WARM (the 436-crate
  release graph) — re-verify each piece after any recycle; the token
  lives out-of-repo at `/home/z/my-project/.github-token` (never
  echoed, never committed). Disk note: target/debug was wiped for the
  release build (a future cargo-test battery rebuilds it from the
  SETUP-RUST-ENV §4/§5 recipe).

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
   test --workspace` — with the §4/§5 recipe's FULL env
   (`PKG_CONFIG_PATH` + `LD_LIBRARY_PATH` + the `-L /tmp/sysroot`
   rustflags + `CARGO_INCREMENTAL=0` + `CARGO_PROFILE_DEV_DEBUG=0`,
   or the ~10 GB disk wall bites mid-graph). Operational traps are
   recorded in the prior session prompts, `TEST-RESULTS.md` and the
   specs (the sandbox recycles take whole clones with them — the
   remote is the truth; background processes die with the shell, so
   detach anything long-running with `setsid` wrapping the whole
   command — a bare `&` on a chain dies with the tool call, and note
   `A && B &` backgrounds the whole chain: cd inside it does not
   stick; the persistent shell resets its cwd between tool calls —
   use absolute paths every time; a stray backgrounded npm build can
   empty `app/dist` mid-window (vite's emptyOutDir) — if dist reads
   missing, re-run `npm run build` before concluding anything; vite's
   outDir is `app/dist` with root `ui/`, paths print relative to
   `app/`; the mock's default preview auto-starts all three work
   items, so queued-row evidence wants `?queue=scheduled`; the mock
   keeps downloading in real time — frozen knobs (`?queue=laterset`,
   `laterunk`) for byte-stable shots; /tmp is ephemeral across
   RECYCLES but has survived some — re-verify each piece before
   relying on it; the settings dialog re-applies the app theme on
   save — dark captures set `window.setTheme('dark')` AFTER the
   reload, never before; the sandbox cannot reach archive.org — the
   LLVM 20.1.8 cross-build line comes from apt.llvm.org's trixie
   pool; `zstd` is not preinstalled — extract it from the Debian deb
   before unpacking Arch packages; `renderList`'s `replaceChildren`
   wipes non-model DOM nodes every tick — a QA probe row must ride a
   MutationObserver to survive the screenshot round-trip; the
   download window needs `?confirm=<token>` to boot its views). The
   out-of-CI Windows build's own walls are in DECISIONS #83 (the
   freshest recording, the from-zero rebuild), #82, #80, #78 and #75:
   the xwin splat rebuild is the recycle's usual casualty; ';'-separated
   INCLUDE/LIB for clang-cl/lld-link (rustc drives lld-link — the
   clang-cl wrapper only compiles, link with `lld-link` directly);
   **the tauri CLI resolves the NSIS compiler at $NSISDIR/makensis —
   the nsiswin tree needs makensis at its root**; 7-Zip by absolute
   path; makensis honors NSISDIR; the appindicator stub .pc entries
   go under all three names; asset re-downloads need octet-stream
   Accept alone plus -L; resolve the existing draft, never POST a
   parallel one.
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   §0 of the governing spec lays out. When the owner says "release
   it", cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
