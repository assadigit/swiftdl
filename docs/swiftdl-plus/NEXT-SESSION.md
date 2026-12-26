# SwiftDL+ — Next Session Prompt

> **The Torrent UX Fixes lane continues — Session C (the functional
> lane + the release, spec §5) is the mission.** The owner's
> 2026-12-26 bug list is speced in
> **docs/swiftdl-plus/TORRENT-UX-FIXES-SPEC.md** — the lane's
> authority (§5 this session). Sessions A + B landed: the New download
> window answers "what was I trying to download?" before any peer is
> found and visibly moves while probing, the 100% flash is dead on all
> three progress surfaces, and the files modal now wears the owner's H
> structure end to end — the app's card rhythm, every dropdown the
> shared styledSelect (no bare select visible), the "Bandwidth
> priority" header over Low/Medium/High, the 8px striped bar with the
> "350 MB · 26% (91.0 MB)" label, the green Done CTA and the × close.
> The engine, the RPC/MCP surface, the extension and every identifier
> remain untouched — this lane is UI-layer only, riding probe_torrent,
> set_torrent_files and the settings save path.

---

## What is live (the state a next session inherits)

- **Latest release: v0.13.10** (release 497881326, the full 4-asset
  set, publicly re-verified at #105). `[Unreleased]` now carries the
  five user-facing lines (Added/Changed/Fixed — Session A's four +
  Session B's modal Changed line); the lane's release (v0.13.11, the
  pre-set position) rides at THIS session's end per spec §5.3.
- **The lane's baseline:** main = origin at this session's commit (post
  #108); the battery green BOTH sides of the session (70/70 → **92/92**
  npm check, test_extension exit 0, `main-B3XYBtZe.js` →
  `main-BKlt5jwR.js`, cargo 166/0/12 + 16/0/0 — identical counts
  before and after).
- **The QA lane `qa/ux-fixes-1/` carries both sessions** (its README
  the house shape): the magnet-phase captures (normal + reduced), the
  two-frame spinner pixel-diff pairs, the resolved capture, the
  creation-sequence trace evidence, PIL + VLM round 1 (17/17 PASS) —
  plus Session B's modal captures (light, dark, dd-open, 375px-narrow),
  the `?torrent=seed` knob, the in-page evidence JSON and VLM round 2
  (three passes, the two real finds fixed honestly, the final round
  6/6 both themes, narrow 5/5, dd-open 4/4). Session C appends its
  drag-contract evidence and the owner's live-verification note to the
  same lane.
- **The wall spans TWENTY tags** (v0.9.9 through v0.13.10 — the
  workflow_dispatch 422, account-level). The macOS/Linux installers
  stay pending the standing position (when capacity returns: the
  create-or-get fix in `release.yml` lands FIRST, then the workflow
  re-runs on every carried tag).
- DECISIONS numbered through **#108**.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). The
  remote synced; the tree clean at this session's commit. The engine,
  browser integration, native messaging, persistence, queueing and
  resume untouched; every internal identifier unchanged; user-facing
  labels read SwiftDL+.
- The standing traps all hold (SETUP-RUST-ENV.md for cargo;
  CARGO_PROFILE_DEV_DEBUG=0 or the disk wall; the tauri CLI takes
  `build` directly; asset uploads ride uploads.github.com; resolve
  the existing release, never POST a parallel draft; the wall is
  account-level) — plus the lane's own traps, updated through both
  sessions: the webview cannot render in this sandbox (the UI proof
  is the vite+mock QA lane + VLM); the modal row handlers listen on
  **mousedown** (a synthetic `.click()` never opens things); **a
  rotating spinner has no stable bounding box** — clip-based page
  screenshots are the recorded workaround; the mock's QA knobs are
  `?flash=trace` (the creation sequence, the step loop frozen),
  `?slow` (the 5.2 s probe), `?torrent=seed` (the modal fixture
  pre-advanced — honest widths side by side) and `?torrent=plain` (the
  inert v0.13.9 shape); a magnet's `dn=` is untrusted text — property
  assignments only, esc() wherever HTML is interpolated; styledSelect
  lives in util.ts now and MUST keep the native `<select>` as the
  value holder (its prototype descriptor is resolved lazily — util.ts
  loads inside the Node-VM contract harness, where a module-level
  HTMLSelectElement lookup crashes); **the modal's size-label column
  is minmax(150px, 176px)** — the owner's label format wraps below
  150px at 12px (the round-2b measurement); the tier labels read
  Medium/High/Low with the serialized 0/1/2 UNTOUCHED (DECISIONS
  #108 — a label change only).

## First five minutes

cd /home/z/my-project/swiftdl && git status && git log --oneline -5
— the sandbox recycles between sessions (re-clone from
https://github.com/assadigit/swiftdl.git and set the remote with the
owner's token, supplied in the kickoff message; never committed).
Read, in this order:
docs/swiftdl-plus/TORRENT-UX-FIXES-SPEC.md — THE AUTHORITY, §5 this
session (§2's diagnosis carries every file:line; §5.2's honest-scope
clause is binding)
docs/swiftdl-plus/DECISIONS.md #108 + the tail (the standing rules)
docs/swiftdl-plus/PROGRESS.md — the Session N+8 entry
CHANGELOG.md → [Unreleased] (the five lines; the release folds them)
docs/swiftdl-plus/qa/ux-fixes-1/README.md — the lane so far
Health check before touching anything:
cd app && npm install && npm run check (**92/92**), node
../tools/test_extension.cjs (repo root), npm run build. Rust:
docs/swiftdl-plus/SETUP-RUST-ENV.md, then CARGO_PROFILE_DEV_DEBUG=0
cargo test --workspace (166/0/12 + 16/0/0; the two live_* tests are
the ignored pair).

## The mission — Session C (spec §5): the functional lane + the release

1. **§5.1 The drag fix (C):** the PRIMARY fix is the effect contract —
   the modal's dragstart sets `dataTransfer.setData` **and
   `effectAllowed = "move"`**, the dragover sets `preventDefault()`
   **and `dropEffect = "move"`** — mirroring the working list drag
   line-for-line (main.ts's queue drag is the reference). The
   STABILITY leg: tfBuild's `replaceChildren` never fires mid-gesture
   — a dragging flag defers the rebuild until the drop/dragend; live
   updates keep the in-place tfUpdate path. The DIAGNOSTIC PROTOCOL:
   the sandbox cannot exercise native DnD, so the QA asserts the
   source contract (the three lines present, the flag wired) and the
   **owner verifies live in the real app** at the checkpoint — the
   README records the note either way. If the contract lines still
   leave the drag dead in the owner's app, the pre-spec'd fallback is
   a pointer-based drag (mousedown/move/up on the grip), its own
   follow-up session. Alt+arrows stays; re-check the grip's tooltip
   discoverability.
2. **§5.2 The Maximum simultaneous downloads control (B):** the
   disabled placeholder Session B rendered goes LIVE — options **1 2 3
   4 5 + Custom**, the current value preselected (the dropdown mirrors
   the standing `max_concurrent` setting, default 3 — the owner's
   sketch said "[default 1]" and the spec pins the mirror, NOT a
   default change); **Custom** reveals a number field (1-10, the
   Settings stepper's range) and an **Apply** button; applying writes
   through the existing settings save path (the same max_concurrent
   the Settings → General stepper edits, taking effect live — the
   queue re-plans on the next start pass). The honest scope: this is
   the app-wide "across every queue" setting surfaced in the modal;
   the modal and the Settings page read and write the same value.
   Completed torrents: the control renders disabled (§10.8).
3. **§5.3 The release:** v0.13.11 (the pre-set position) at the
   lane's end — the full #103/#104 recipe: the version strings
   (workspace Cargo.toml, the three swiftdl-* Cargo.lock blocks,
   tauri.conf.json, extension/manifest.json), the release fixture
   repositioned, CHANGELOG [Unreleased] folded under the dated
   heading with the compare-link pair, the extension assets, the
   publish, the out-of-CI Windows installer + the three-way
   SHA256SUMS uploaded last, the public re-verification. Only after
   the whole lane is battery-green AND the QA lane carries its PASS
   verdict.
4. The QA lane grows: the drag source-contract asserts + the synthetic
   drop sequence (the existing method) + the owner's live-verification
   note; the max-simultaneous wiring measured (the value round-trips
   the settings save path in the mock); the contract asserts grow in
   tools/test_torrent_modal.cjs (the drag contract lines, the
   max-simultaneous wiring, the flash rule stays pinned); CHANGELOG
   [Unreleased] gains the functional lines. Battery green before AND
   after. Records (DECISIONS #109, TEST-RESULTS, PROGRESS, this file
   rewritten for the post-lane state), commit + push, and the
   session-reply prompt relayed to the owner.

## Guardrails (the standing rules, unchanged)

The inert-until-used invariant stays pinned (all-Normal + cap All =
the v0.13.9 behavior, bit-for-bit — the two tests). No per-file
bandwidth promises anywhere in the copy; tiers are finishing order.
Completed = every wanted file done; the modal never adds/removes
wanted files; every number the UI shows is real (no fake progress, no
fake defaults in the max-simultaneous control — the dropdown mirrors
the standing setting); Clear list stays a list action. House style:
plain comments, esc() on every interpolated string, native elements
(the a11y contract), responsive at 375px. Engine crate, extension,
RPC/MCP, identifiers: untouched — this lane rides only existing
commands (probe_torrent, set_torrent_files, the settings save path).
Direct commits to main, honest prefixes, git fetch before push, never
force-push; battery green before and after touching anything. The
v0.13.11 release is THIS session's, per §5.3 — an earlier cut is never
the default; if the owner asks for a split (Session-A-only 0.13.11
with the modal as 0.13.12), that is the owner's call recorded in
DECISIONS, not the agent's.
