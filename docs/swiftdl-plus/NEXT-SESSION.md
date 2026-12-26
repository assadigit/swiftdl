# SwiftDL+ — Next Session Prompt

> **The Torrent UX Fixes lane is OPEN — Session A is the mission.**
> The owner's 2026-12-26 bug list (two screenshots + one general ask)
> is speced in **docs/swiftdl-plus/TORRENT-UX-FIXES-SPEC.md** — the
> lane's authority. Three sessions with checkpoints: A the New
> download window + the flash fix (§3), B the files modal's visual
> lane (§4), C the functional lane + the v0.13.11 release (§5). The
> diagnosis is done (spec §2, DECISIONS #106): the spinner parks
> under the reduced-motion guard, the magnet's dn= is never parsed,
> the modal's selects are native while styledSelect already ships in
> download.ts, **the modal drag lacks the effectAllowed/dropEffect
> contract the working list drag sets**, the tf-bar is a 4px plain
> track vs the 8px striped rbar, and **the 100% flash is the
> unknown-size indeterminate band** (updateBar returns without a
> width; the indet class paints a full-width 35% fill). The lane is
> UI-layer only — no new commands; engine, RPC/MCP, extension and
> identifiers untouched.

---

## What is live (the state a next session inherits)

- **Latest release: v0.13.10** (release 497881326, published
  2026-12-26T00:43:30Z UTC) — the torrent group manager + Clear list
  riding, the full 4-asset set (the Windows installer 7,105,215 B +
  the extension zip + the firefox xpi + SHA256SUMS.txt), publicly
  re-verified at the #105 completeness pass. `[Unreleased]` empty;
  the release body states the current truth.
- **The lane's baseline:** main = origin at the spec commit (post
  #106); the battery green at it (the #105 session: npm check 51/51,
  test_extension exit 0, vite 636 ms with `main-B0cR5TAw.js`, cargo
  166/0/12 + 16/0/0). The planning session changed docs only.
- **The wall spans TWENTY tags** (v0.9.9 through v0.13.10 — the
  workflow_dispatch 422, account-level, last re-tested 2026-12-26 at
  the #105 pass). The macOS/Linux installers stay pending the wall —
  the standing position (when capacity returns: the create-or-get fix
  in `release.yml` lands FIRST, then the workflow re-runs on every
  carried tag).
- **DECISIONS numbered through #106**; the QA lane `qa/ux-fixes-1/`
  is the next to be created (spec §6).
- **The next version position is pre-set: v0.13.11** (the
  `release_json_maps_to_the_update` fixture repositioned — every
  fixture URL and asset filename already carries it). The lane's
  release rides at Session C's end per spec §5.3 (an earlier release
  at a checkpoint is the owner's call).

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). The
  remote synced; the tree clean at the spec commit.
  The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The standing traps all hold (SETUP-RUST-ENV.md for cargo;
  CARGO_PROFILE_DEV_DEBUG=0 or the disk wall; the tauri CLI takes
  `build` directly after the package spec; asset uploads ride
  uploads.github.com; resolve the existing release, never POST a
  parallel draft; the wall is account-level, not repo-level) — the
  winbuild traps (DECISIONS #104: the idempotent lld-link wrapper,
  the explicit CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER, makensis
  on PATH) and the two #105 release-body traps (the blockquote body
  patch; the anonymous API quota — the unauthenticated `latest` check
  rides the HTML redirect).
- **The lane's own traps (spec §2, verified in the code study):** the
  modal drag is driven by synthetic DragEvents in the QA — they
  cannot catch a native-initiation failure, so the effect-contract
  asserts (§5.1) are source-level and the owner verifies live; the
  webview cannot render in this sandbox (the standing limit — the UI
  proof is the vite+mock QA lane + VLM); a magnet's `dn=` is
  untrusted text (esc() it); styledSelect must keep the native
  `<select>` as the value holder (its own contract, download.ts:437).

## First five minutes

cd /home/z/my-project/swiftdl && git status && git log --oneline -5
— the sandbox recycles between sessions (it recycled mid-turn at
N+6: re-clone from https://github.com/assadigit/swiftdl.git and set
the remote with the owner's token, supplied in the kickoff message;
never committed).
Read, in this order:
docs/swiftdl-plus/TORRENT-UX-FIXES-SPEC.md — THE LANE'S AUTHORITY,
top to bottom (§2's diagnosis carries every file:line)
docs/swiftdl-plus/DECISIONS.md #106 (the lane's acceptance + the
interpretations: the Low/Medium/High relabel, the default-3 honesty
note) + the tail (the standing rules)
docs/swiftdl-plus/PROGRESS.md — the Session N+6 entry
CHANGELOG.md → [Unreleased] (the lane's entries open here as the
sessions land)
Health check before touching anything:
cd app && npm install && npm run check (51/51), node ../tools/test_extension.cjs
(repo root), npm run build. Rust: docs/swiftdl-plus/SETUP-RUST-ENV.md
(the full env rebuild from zero — rustup + the sysroot debs), then
CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace (166/0/12 + 16/0/0
is the green baseline; the two live_* tests are the ignored pair, run
on demand with -- --ignored --nocapture).

## The mission — Session A (spec §3): the New download window + the flash fix

1. **§3.1 The finding-peers motion**: the `.t-wait` spinner keeps
   moving under `prefers-reduced-motion: reduce` (the essential-status
   exemption, scoped to the torrent wait state) + the elapsed-seconds
   counter (mediaView's pattern, download.ts:182-189). QA proves
   motion by computation: two frames 300 ms apart, the spinner's box
   pixel-diffed, non-zero under BOTH media states.
2. **§3.2 The Start download button as a loading container**: the
   indeterminate green sweep (the indet-travel language) inside the
   disabled button while probing; solid green + enabled + focused on
   resolve; no percentage ever (real numbers only — discovery has no
   knowable duration).
3. **§3.3 The magnet details**: parse dn=/xt/tr= client-side on
   arrival; the dn (esc()'d) as the interim title, the short hash +
   tracker count in the sub-line, "Selected" reads "Resolving…" until
   the metadata lands. The window must answer "what was I trying to
   download?" before any peer is found.
4. **§3.4 The flash fix**: the unknown-size non-downloading
   indeterminate band (width:100%, opacity .35 — styles.css:672) is
   retired; unknown size paints no fill; the first known-size paint
   reads 0%; all three surfaces (the row's updateBar, the window's
   segbar, the inspector's width=""). QA: the creation-sequence
   fill-width trace — never wider than real progress.
5. The QA lane `qa/ux-fixes-1/` opens (its README the house shape);
   the contract asserts grow in tools/test_torrent_modal.cjs; VLM
   round 1 over the captures. CHANGELOG `[Unreleased]` opens with the
   user-facing lines. Battery green before AND after. Records
   (DECISIONS #107, TEST-RESULTS, PROGRESS, this file rewritten for
   Session B), commit + push, and the session-reply prompt relayed
   to the owner.

## Guardrails (the standing rules, unchanged)

The inert-until-used invariant stays pinned (all-Normal + cap All =
the v0.13.9 behavior, bit-for-bit — two tests). No per-file bandwidth
promises anywhere in the copy; tiers are finishing order. Completed =
every wanted file done; the modal never adds/removes wanted files
(§4); every number the UI shows is real (§5); Clear list stays a list
action (files on disk in the no-confirm path). House style: plain
comments, esc() on every interpolated string, native elements, the
a11y contract (§10.6), responsive at 375px. Engine crate, extension,
RPC/MCP, identifiers: untouched — this lane rides only existing
commands (probe_torrent, set_torrent_files, the settings save path).
Direct commits to main, honest prefixes, git fetch before push, never
force-push; battery green before and after touching anything. The
winbuild tooling rebuilds from DECISIONS #96/#100/#104 when the
release leg opens (Session C).
