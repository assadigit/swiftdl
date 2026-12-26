# SwiftDL+ — Next Session Prompt

> **The torrent group manager + Clear-list lane is SHIPPED: v0.13.10
> published live.** The finishing session completed all three items:
> (A) the live-app QA — the new `live_torrent_group` test proved every
> §7 claim on the real network (the High file alone at boot, the live
> `update_only_files` swap, the §7.2 wanted-set totals, the
> pause→resume re-derived window, the §7.4 completion at exactly the
> wanted bytes) and the built binary ran under Xvfb through the real
> manager to a live completion; (B) the two VLM rounds — round 1's
> ten claims all refuted by measurement, round 2's real find (the
> modal captures taken without the modal open) fixed honestly with the
> captures retaken, round 2b PASS; (C) the cut `142a76b` (13 counted
> replacements, the fixture now pre-setting **v0.13.11**) + the
> release published live (draft 497881326 → both extension assets →
> publish → public re-download three-way verified). DECISIONS #102
> (the live QA) and #103 (the release) carry the records.

---

## What is live (the state a next session inherits)

- **Latest release: v0.13.10** (release 497881326, published
  2026-12-26T00:43:30Z UTC) — the torrent group manager + Clear list
  riding: a multi-file magnet as one managed group (row badge, files
  modal, Low/Normal/High tiers + drag order + cap — finishing order,
  honestly stated), and Clear list with no confirm by default + the
  Settings toggle. The user-facing changelog: `[0.13.10] -
  2026-12-26`; `[Unreleased]` empty, its compare link reading
  v0.13.10...HEAD.
- **The one honest remainder: the Windows installer + SHA256SUMS.txt
  for v0.13.10, pending out-of-CI.** The #96/#100 recipe applies as
  at v0.13.8/v0.13.9: the whole cross-build environment rebuilt from
  zero (rustup target x86_64-pc-windows-msvc; LLVM 20.1.8 walked from
  the apt.llvm.org trixie pool — the listing arrives gzip,
  `curl -L --compressed` required; the exec wrappers because the
  sandbox blocks `ln -s`; xwin 0.10.0 with SDK 10.0.26100 / CRT
  14.44.17.14; the NSISDIR tree with **Contrib/ included** — MUI2's
  include path; 7z + the pcstub), then `git archive v0.13.10` → the
  frontend built fresh inside the chain → cargo build --release at
  CARGO_BUILD_JOBS=1 (the cold 436-crate graph ~10–11 min) → the NSIS
  bundling → the 07-verify pass (VERDICT PASS, 84-row standard: the
  payload 3-byte UNK→NSS, the codegen streams, the DOM-equivalent
  HTMLs, the extension legs inside, the compiled literals, 0.13.10
  where 0.13.9 was) → the upload onto **release 497881326** (GET the
  published release by tag, never POST a second draft — the
  create-or-get discipline), then SHA256SUMS.txt assembled from the
  API-re-downloaded assets (three-way, every asset) and uploaded last.
  The session-notes' step budget forced the deferral; the release
  body's pending-platforms paragraph tells users the same thing.
- **The wall now spans TWENTY tags** (v0.9.9 through v0.13.10 — the
  workflow_dispatch 422 re-tested fresh at this cut). The standing
  macOS/Linux installer pending follows it; when capacity returns:
  the create-or-get fix in `release.yml` lands FIRST, then the
  workflow re-runs on every carried tag.
- **DECISIONS numbered through #103**; PROGRESS and TEST-RESULTS
  carry the wrap-up session entries; the QA lane `qa/torrent-group-1`
  is fully PASS (the corrected captures + the live log in `live/`);
  VLM-RESULTS carries the lane's two rounds.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). The
  remote synced (`142a76b` + the `v0.13.10` tag); the tree clean.
  The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The standing traps all hold (SETUP-RUST-ENV.md for cargo;
  CARGO_PROFILE_DEV_DEBUG=0 or the disk wall; the tauri CLI takes
  `build` directly after the package spec; asset uploads ride
  uploads.github.com; resolve the existing release, never POST a
  parallel draft; the wall is account-level, not repo-level).

## First five minutes

cd /home/z/my-project/swiftdl && git status && git log --oneline -5
— the sandbox recycles between sessions; if the repo is missing,
clone it again from https://github.com/assadigit/swiftdl.git and set
the remote with the owner's token (supplied in the kickoff message;
never committed).
Read, in this order:
docs/swiftdl-plus/NEXT-SESSION.md — this file
docs/swiftdl-plus/TORRENT-GROUP-MANAGER-SPEC.md — the shipped lane's
authority (§12 the checklist, §15 the owner's answers)
docs/swiftdl-plus/DECISIONS.md #96 + #100 (the release recipe) + #102
+ #103 (this lane's live QA + release records) + the tail (the
standing rules)
docs/swiftdl-plus/PROGRESS.md + TEST-RESULTS.md — the wrap-up entries
CHANGELOG.md → [0.13.10] (the shipped entries; [Unreleased] empty)
Health check before touching anything:
cd app && npm install && npm run check (51/51), node ../tools/test_extension.cjs
(repo root), npm run build. Rust: docs/swiftdl-plus/SETUP-RUST-ENV.md
(the full env rebuild from zero — rustup + the sysroot debs), then
CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace (166/0/12 + 16/0/0
is the green baseline; the two live_* tests are the ignored pair, run
on demand with -- --ignored --nocapture).

## The mission (one item, in order)

1. **The v0.13.10 Windows installer + SHA256SUMS, out-of-CI** — the
   whole #96/#100 recipe from the tag's exact source, the verify pass
   at the 84-row standard, the upload onto the published release
   497881326 (create-or-get; uploads.github.com), SHA256SUMS.txt
   assembled from the API re-downloads (three-way) and uploaded last,
   the public download re-verified unauthenticated, then the records:
   DECISIONS #104, TEST-RESULTS/PROGRESS entries, this file rewritten
   with the lane fully closed. If the owner asks for a new feature
   lane instead, that starts a fresh spec; this release's installer
   leg is the only open thread.

## Guardrails (the standing rules, unchanged)

The inert-until-used invariant stays pinned (all-Normal + cap All =
the v0.13.9 behavior, bit-for-bit — two tests). No per-file bandwidth
promises anywhere in the copy; tiers are finishing order. Completed =
every wanted file done; the modal never adds/removes wanted files
(§4); every number the UI shows is real (§5); Clear list stays a list
action (files on disk in the no-confirm path). House style: plain
Rust comments, esc() on every interpolated string, native elements,
the a11y contract (§10.6), responsive at 375px. Engine crate,
extension, RPC/MCP, identifiers: untouched. Direct commits to main,
honest prefixes, git fetch before push, never force-push; battery
green before and after touching anything. The winbuild tooling lives
at /home/z/my-project/scripts/winbuild/ (01–08c) from the 0.13.9 cut
— rebuild it from SESSION-NOTES/DECISIONS #96/#100 if the recycle took
it; every operational find (gzip pool listing, the Contrib/ tree, the
exec wrappers) is recorded there.
