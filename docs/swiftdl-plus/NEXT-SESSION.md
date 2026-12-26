# SwiftDL+ — Next Session Prompt

> **The v0.13.10 release is COMPLETE and re-verified end to end.** The
> close-out session finished the one honest remainder — the Windows
> installer cross-built out-of-CI from the tag's exact source per the
> #96/#100 recipe (`SwiftDL_0.13.10_x64-setup.exe`, 7,105,215 B PE32
> GUI NSIS, sha256 `446435c88f1aff17e7ce1038ba2de6f7258c6644542affd41
> 69c408d580748cd`), verified at the 0.13.4+ standard (`scripts/
> winbuild/07-verify.py`, VERDICT PASS, 90 rows, zero FAIL), attached
> to the PUBLISHED release 497881326, with SHA256SUMS.txt assembled
> from the API re-downloads (three-way, every asset) and uploaded
> last — then the public unauthenticated re-verification of all four
> assets (HTTP 200, identical sha256s, the public sums matching the
> public exe). DECISIONS #104 carries the record. The completeness
> pass (#105, the owner's "release the latest version, no spec
> remaining" directive) then re-audited everything (the specs, the 66
> QA lanes, VLM, PROGRESS — nothing open; the diff v0.13.10..main
> docs-only), re-tested the wall (still 422, twenty tags), fixed the
> one stale thread (the release body's Windows-installer sentence,
> which still read in the future tense — now the #104 truth, verified
> live on the public page), and re-verified the full public state
> unauthenticated (all four assets, `sha256sum -c` OK, `latest` →
> v0.13.10, main = origin = `21efd9c`, 52/52 tags synced).

---

## What is live (the state a next session inherits)

- **Latest release: v0.13.10** (release 497881326, published
  2026-12-26T00:43:30Z UTC) — the torrent group manager + Clear list
  riding, and now the **full 4-asset set**: the Windows installer +
  the extension zip (47,635 B) + the firefox xpi (47,395 B) +
  SHA256SUMS.txt (270 B). The user-facing changelog: `[0.13.10] -
  2026-12-26`; `[Unreleased]` empty, its compare link reading
  v0.13.10...HEAD. The release body states the current truth (the
  installer attached and verified; only the macOS/Linux installers
  pending, and why).
- **No open thread on this release** (re-audited 2026-12-26, DECISIONS
  #105: the specs, the QA lanes, VLM-RESULTS, PROGRESS remains — all
  closed). The macOS/Linux installers stay pending the wall — the
  standing position, unchanged (when capacity returns: the
  create-or-get fix in `release.yml` lands FIRST, then the workflow
  re-runs on every carried tag).
- **The wall spans TWENTY tags** (v0.9.9 through v0.13.10 — the
  workflow_dispatch 422, account-level, re-tested fresh at the cut and
  again at the #105 completeness pass, 2026-12-26).
- **DECISIONS numbered through #105**; PROGRESS and TEST-RESULTS
  carry the close-out + completeness-pass entries; the QA lane
  `qa/torrent-group-1` is fully PASS; VLM-RESULTS carries the lane's
  two rounds.
- **The next version position is pre-set: v0.13.11** (the
  `release_json_maps_to_the_update` fixture repositioned at the cut —
  every fixture URL and asset filename already carries it). A new
  feature lane starts a fresh spec; a patch release rides the
  cut-script lineage (`scripts/cut-0.13.10.py` in the 0.13.10 tag's
  history is the latest form). **The no-empty-cut rule (#105): a
  release needs a lane with real user-facing content — with zero
  code changes since the tag, an empty 0.13.11 would force a padding
  changelog entry and push a pointless update through the updater;
  the position waits for the next real lane.**

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). The
  remote synced (`21efd9c` at the #105 pass, main = origin, 52/52
  tags identical); the tree clean.
  The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The standing traps all hold (SETUP-RUST-ENV.md for cargo;
  CARGO_PROFILE_DEV_DEBUG=0 or the disk wall; the tauri CLI takes
  `build` directly after the package spec; asset uploads ride
  uploads.github.com; resolve the existing release, never POST a
  parallel draft; the wall is account-level, not repo-level) — and
  the winbuild traps are now three deeper (DECISIONS #104): the
  lld-link wrapper must be IDEMPOTENT (rustc itself passes `-flavor
  link` to any *lld* linker name), the msvc target needs
  CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER named explicitly, and
  the tauri bundler needs makensis on PATH (NSISDIR alone is not
  enough for the bundler's binary lookup). Two #105 traps on the
  release-body leg: the pending-platforms paragraph is a BLOCKQUOTE
  (every continuation line carries "> " — a body patch that does not
  match those finds nothing), and the anonymous api.github.com quota
  (60/hr) dies mid-verification (the unauthenticated `latest` check
  rides the HTML redirect, which names the tag without the API).

## First five minutes

cd /home/z/my-project/swiftdl && git status && git log --oneline -5
— the sandbox recycles between sessions; if the repo is missing,
clone it again from https://github.com/assadigit/swiftdl.git and set
the remote with the owner's token (supplied in the kickoff message;
never committed).
Read, in this order:
docs/swiftdl-plus/NEXT-SESSION.md — this file
docs/swiftdl-plus/DECISIONS.md #104 + #105 (the 0.13.10 installer
close-out — the current shape of the release recipe — and the
completeness pass over the live release) + the tail (the standing
rules)
docs/swiftdl-plus/PROGRESS.md + TEST-RESULTS.md — the close-out and
completeness-pass entries
CHANGELOG.md → [0.13.10] (shipped; [Unreleased] empty)
Health check before touching anything:
cd app && npm install && npm run check (51/51), node ../tools/test_extension.cjs
(repo root), npm run build. Rust: docs/swiftdl-plus/SETUP-RUST-ENV.md
(the full env rebuild from zero — rustup + the sysroot debs), then
CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace (166/0/12 + 16/0/0
is the green baseline; the two live_* tests are the ignored pair, run
on demand with -- --ignored --nocapture).

## The mission (the owner's call)

1. **No standing mission** — the 0.13.10 lane is fully closed and
   re-verified. If the owner asks for a new feature lane, that starts
   a fresh spec (the TORRENT-GROUP-MANAGER-SPEC.md shape: the
   authority, the §-ed contracts, the QA lane with computed evidence).
   If the owner asks for a release, the cut-script lineage rides
   (v0.13.11 is the pre-set next position) and the #103/#104 recipe —
   the extension assets + the publish + the out-of-CI Windows
   installer + the three-way SHA256SUMS — is the proven path, end to
   end; **the no-empty-cut rule applies: a release needs a lane with
   real user-facing content (zero code changes since the tag = no
   cut; the #105 reasoning).**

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
at /home/z/my-project/scripts/winbuild/ (01–07) from the 0.13.10
close-out — rebuild it from DECISIONS #96/#100/#104 if the recycle
took it; every operational find (the gzip pool listing, the Contrib/
tree, the exec wrappers, the idempotent lld-link, the explicit linker
env, makensis on PATH) is recorded there.
