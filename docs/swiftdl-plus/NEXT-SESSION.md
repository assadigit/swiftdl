# SwiftDL+ — Next Session Prompt

> **The torrent group manager + Clear-list lane is IMPLEMENTED,
> battery-green, and pushed — with the live-app QA and the VLM rounds
> as the remaining items.** The owner's second 2026-12-25 ask (a
> multi-file magnet treated as one group: row badge, files modal,
> per-file Low/Normal/High + drag order + cap — the uTorrent model,
> High files finish first; plus Clear list with no confirm by default
> and a Settings toggle) is in main end to end: the pure Rust core
> (tier-exclusive window + stall valve + the inert v0.13.9 pin), the
> run() wiring (update_only_files live, wanted-set reporting,
> every-wanted-done completion), the set_torrent_files command, the
> row + modal + Clear list UI, the 51-assert contract test, and the
> QA lane qa/torrent-group-1 PASS on the mock-provable checklist —
> including the tier-exclusive advance captured live (the High file
> alone at boot, then the widen to the first three Normal files in
> drag order). DECISIONS #101 carries the full record.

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

## What remains in this lane (the honest short list)

- **The live-app QA** — the two things the mock cannot prove:
  pause/resume with order + priorities intact (the Item fields persist
  under the lock; a resume re-derives the window from them), and a
  real multi-file magnet through the real engine — the update-window
  swap, the per-file progress, the completion at every-wanted-done.
  `cargo test -p swiftdl-app live_torrent -- --ignored --nocapture`
  is the on-demand probe for the engine path; the full app run rides
  the built binary against a known multi-file torrent.
- **The two VLM rounds** over the qa/torrent-group-1 captures (light
  + dark + narrow), the triage discipline as every lane before it.
- Then the **cut** (a release session's own concern): the fixture
  pre-sets v0.13.10 — the update-check lane positions it the same way
  `scripts/cut-0.13.9.py` did for its successor.
