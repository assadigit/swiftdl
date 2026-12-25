# SwiftDL+ — Next Session Prompt

> **The 0.13.9 lane is COMPLETE — published live.** The owner's
> "Publish and release and make sure everything is finished and
> committed and pushed and released and nothing remain" directive
> finished the whole lane with the fresh Contents-write token: the
> four local commits + the tag pushed (`a783ef4..645327f`, tag
> `v0.13.9` → `7b6822b`), the Actions wall re-tested fresh at the tag
> (the same 422 "Actions has been disabled for this repository" —
> **nineteen tags now, v0.9.9 through v0.13.9**), the Windows installer
> cross-built out-of-CI from the tag source and verified at the
> 0.13.4+ standard (VERDICT PASS), and the release published live —
> **release 497540701, "SwiftDL v0.13.9", latest, 4 assets** (the exe
> 7,076,437 B sha256 `18f1071f…`, the extension zip, the firefox xpi,
> SHA256SUMS.txt), three-way digest agreement every asset, the public
> unauthenticated download re-verified 200/same-sha on all four, the
> public SHA256SUMS.txt matching the public exe. DECISIONS #100 carries
> the full record; PROGRESS and TEST-RESULTS the session entries.
> **Nothing remains in this lane.**

---

## What is live (the state a next session inherits)

- **Latest release: v0.13.9** (release 497540701, published
  2026-12-25T17:10:46Z UTC) — the cross-block drag, the paste prompt
  and the multi-row batch composer riding, items A/B carried from
  v0.13.7/v0.13.8. The user-facing changelog: `[0.13.9] - 2026-12-25`;
  `[Unreleased]` empty, its compare link reading v0.13.9...HEAD.
- **The update fixture pre-sets v0.13.10** — the position the 0.13.9
  cut left for its successor; the next cut repositions it to v0.13.11
  and counts the same way (`scripts/cut-0.13.9.py` lineage, in the
  agent workspace at `/home/z/my-project/scripts/`).
- **The Windows cross-build recipe** now carries three new operational
  finds recorded in #100: the apt.llvm.org pool listing itself arrives
  gzip (`curl -L --compressed` or the walk sees binary garbage); the
  NSISDIR tree needs **`Contrib/`** alongside Include/Stubs/Plugins/Bin
  (MUI2's include path — the first bundling pass dies on
  "!include: could not find" without it); and the session's verify
  tooling lives at `/home/z/my-project/scripts/winbuild/` (01 through
  08c: llvm download → extract/wrappers → xwin → nsis/7z/pcstub →
  smoke → build → verify → release REST).
- **The honest pending platforms:** macOS/Linux installers for every
  release since v0.9.9 stay pending the account-level Actions hold
  (the dispatch 422 re-tested fresh at this cut on the new tag — the
  wall spans nineteen tags). When capacity returns: the create-or-get
  fix in `release.yml` lands FIRST (the current job POSTs a parallel
  draft even when the tag's published release exists, which would
  strand the installers), then `release.yml` is re-run on every
  carried tag so the installers attach to the published releases.
- **DECISIONS numbered through #100**; PROGRESS and TEST-RESULTS carry
  the publish session entries; the QA lane for the shipped features is
  `qa/cross-block-paste-batch-1/` (17 computed-evidence steps, 13
  PIL-verified captures, two VLM rounds PASS).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). The
  remote synced with everything above; the tree clean. The engine,
  browser integration, native messaging, persistence, queueing and
  resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The standing traps all hold (SETUP-RUST-ENV.md for cargo;
  CARGO_PROFILE_DEV_DEBUG=0 or the disk wall; the tauri CLI takes
  `build` directly after the package spec; asset uploads ride
  uploads.github.com; resolve the existing draft, never POST a
  parallel one; the SHA256SUMS dir holds only the release assets;
  verify authenticated + public unauthenticated; **no `ln -s` — exec
  wrappers**; absolute paths inside any detached chain; the
  headless-build hardware-mouse no-op — synthetic DragEvent/
  ClipboardEvent with DataTransfer drive the drag/paste lanes; and
  now: `curl --compressed` for the LLVM pool walk, `Contrib/` in the
  NSISDIR tree).

## The standing rules (every future session)

1. Read the governing record first: for a release session, the release
   lane's own history (RELEASE-0.9.1.md, the v0.13.x release chores in
   DECISIONS #75/#78/#80/#82/#83/#90/#92/#94/#96/#100) + the tail of
   `DECISIONS.md` and the latest `qa/session-*` dir; re-sync before any
   work (`git fetch` + `git pull --ff-only origin main`).
2. Rebuild the sandbox environment per `docs/swiftdl-plus/SETUP-RUST-ENV.md`
   when compiling, and run the full battery before and after touching
   anything: `cd app && npm run build && npm run check`; `node
   tools/test_extension.cjs` (from the repo root); `cargo test
   --workspace` with the full §4/§5 env (`CARGO_PROFILE_DEV_DEBUG=0`).
   For a Windows cross-build, the `scripts/winbuild/` chain under the
   agent workspace reproduces the whole environment (DECISIONS #100c).
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   the governing spec's end-of-session format lays out. When the owner
   says "release it", cut the release per the spec's release lane and
   record it in DECISIONS and PROGRESS.
