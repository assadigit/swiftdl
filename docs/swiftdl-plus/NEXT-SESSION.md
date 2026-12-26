# SwiftDL+ — Next Session Prompt

> **The Torrent UX Fixes lane continues — Session B (the files modal's
> visual lane, spec §4) is the mission.** The owner's 2026-12-26 bug
> list is speced in **docs/swiftdl-plus/TORRENT-UX-FIXES-SPEC.md** —
> the lane's authority (§4 this session). Session A landed: the New
> download window now answers "what was I trying to download?" before
> any peer is found, the finding-peers phase visibly moves (the
> exempted spinner + the elapsed-seconds counter, proven by pixel-diff
> under both media states), the Start button sweeps while probing with
> no fake percentage, and the 100% flash is dead on all three progress
> surfaces (the creation-sequence trace proves it). The engine, the
> RPC/MCP surface, the extension and every identifier remain untouched
> — this lane is UI-layer only, riding `probe_torrent`,
> `set_torrent_files` and the settings save path.

---

## What is live (the state a next session inherits)

- **Latest release: v0.13.10** (release 497881326, the full 4-asset
  set, publicly re-verified at #105). `[Unreleased]` now carries the
  four Session A user-facing lines (Added/Changed/Fixed); the lane's
  release (v0.13.11, the pre-set position) rides at Session C's end
  per spec §5.3.
- **The lane's baseline:** main = origin at this session's commit (post
  #107); the battery green BOTH sides of the session (51/51 → **70/70**
  npm check, test_extension exit 0, `main-B3XYBtZe.js`, cargo
  166/0/12 + 16/0/0 — identical counts before and after).
- **The QA lane `qa/ux-fixes-1/` is OPEN** (its README the house
  shape): the magnet-phase captures (normal + reduced), the
  two-frame spinner pixel-diff pairs, the resolved capture, the
  creation-sequence trace evidence, PIL + VLM round 1 (17/17 PASS).
  Session B appends its modal captures (light, dark, 375px) and its
  VLM round to the same lane.
- **The wall spans TWENTY tags** (v0.9.9 through v0.13.10 — the
  workflow_dispatch 422, account-level). The macOS/Linux installers
  stay pending the standing position (when capacity returns: the
  create-or-get fix in `release.yml` lands FIRST, then the workflow
  re-runs on every carried tag).
- DECISIONS numbered through **#107**.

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
  account-level) — plus the lane's own traps, updated this session:
  the webview cannot render in this sandbox (the UI proof is the
  vite+mock QA lane + VLM); the modal row handlers listen on
  **mousedown** (a synthetic `.click()` never opens things — the
  torrent-group-1 round-2 find); **a rotating spinner has no stable
  bounding box** — Playwright element screenshots retry until the
  element detaches, so clip-based page screenshots are the recorded
  workaround; the mock's QA knobs now include `?flash=trace` (the
  creation-sequence trace, the step loop frozen while it runs),
  `?slow` (the 5.2 s probe) and the rewritten fixture magnet
  (percent-encoded dn, two tr= params, the dd8255ec… hash); a
  magnet's `dn=` is untrusted text — property assignments only, esc()
  wherever HTML is interpolated; styledSelect must keep the native
  `<select>` as the value holder (download.ts).

## First five minutes

cd /home/z/my-project/swiftdl && git status && git log --oneline -5
— the sandbox recycles between sessions (re-clone from
https://github.com/assadigit/swiftdl.git and set the remote with the
owner's token, supplied in the kickoff message; never committed).
Read, in this order:
docs/swiftdl-plus/TORRENT-UX-FIXES-SPEC.md — THE AUTHORITY, §4 this
session (§2's diagnosis carries every file:line)
docs/swiftdl-plus/DECISIONS.md #107 + the tail (the standing rules)
docs/swiftdl-plus/PROGRESS.md — the Session N+7 entry
CHANGELOG.md → [Unreleased] (Session B's lines join the four there)
docs/swiftdl-plus/qa/ux-fixes-1/README.md — the lane so far
Health check before touching anything:
cd app && npm install && npm run check (**70/70**), node
../tools/test_extension.cjs (repo root), npm run build. Rust:
docs/swiftdl-plus/SETUP-RUST-ENV.md, then CARGO_PROFILE_DEV_DEBUG=0
cargo test --workspace (166/0/12 + 16/0/0; the two live_* tests are
the ignored pair).

## The mission — Session B (spec §4): the files modal's visual lane

One `dlg-torrent` rebuild in the owner's H structure:

```
[×]
Heading            (the torrent's name)
Metadata           (N files · size · N downloading)
────────────────────────────────────── (the border)
Maximum simultaneous downloads : (styled dropdown)   ← §5.2 wires it
Files at a time : (styled dropdown)
Drag and drop: use the handle to set the order downloads finish in.
──────────────────────────────────────
[the file list — grip · name · progress label · bar · priority]
                                    [Done — the primary CTA]
```

1. **§4.1 Spacing and rounding (A):** no content on an edge — the
   inner insets, the head spacing, the 2px list gap, the foot padding
   move to the app's card rhythm (the `dlg-review` / `dlg-delete`
   language); every corner that rounds elsewhere rounds here. The
   contract is the VLM verdict on the captures: nothing crammed,
   nothing clipped.
2. **§4.2 The styled dropdowns (B-styling):** `styledSelect` moves to
   a shared home (util.ts) and serves BOTH windows — the cap select,
   the per-row tier selects and the new max-simultaneous select all
   render through it; **no bare `<select>` visible in the modal**; the
   native element stays the value holder.
3. **§4.3 The header + the labels (E, J):** a visible "Bandwidth
   priority" column header; the UI labels become **Low / Medium /
   High** (today's middle reads "Normal") — the serialized tier
   numbers are untouched (0/1/2), a label change only, recorded in
   DECISIONS; the per-select tooltips keep the behavior words; the
   honesty sentence moves to the header's tooltip.
4. **§4.4 The bar + the progress label (D):** `.tf-bar` inherits the
   `.rbar.dl` language — 8px (from 4px), the 999px rounded track with
   the inset shadow, the two-shade striped crawl while downloading,
   the solid green done state, the 3px minimum fill; the size cell
   becomes the owner's format `678 MB · 10% (67 MB)` (0% shows the
   total alone; 100% shows `678 MB · 100%`; the label survives the
   375px collapse — the bar may not).
5. **§4.5 The CTA + the close (F, G):** Done becomes the green
   primary CTA with proper foot spacing; an × icon button joins the
   top-right (`aria-label "Close"`, the native Esc path unchanged);
   both close the dialog.
6. **§4.6 The copy (J):** the hint paragraph replaced by the owner's
   three result-oriented lines, house-polished, the owner's words
   kept.
7. The QA lane grows the modal captures — **light, dark and
   375px-narrow**, a styled dropdown open, the bar labels, the CTA,
   the close — plus VLM round 2 (the §4.1 spacing/rounding contract +
   §10.6 a11y unchanged); the contract asserts grow in
   tools/test_torrent_modal.cjs (the tier relabel, the header, the
   copy lines, no bare select in the modal); CHANGELOG [Unreleased]
   gains the modal's user-facing lines. Battery green before AND
   after. Records (DECISIONS #108, TEST-RESULTS, PROGRESS, this file
   rewritten for Session C), commit + push, and the session-reply
   prompt relayed to the owner.

## Guardrails (the standing rules, unchanged)

The inert-until-used invariant stays pinned (all-Normal + cap All =
the v0.13.9 behavior, bit-for-bit — the two tests). No per-file
bandwidth promises anywhere in the copy; tiers are finishing order.
Completed = every wanted file done; the modal never adds/removes
wanted files (§4); every number the UI shows is real (§5); Clear list
stays a list action. House style: plain comments, esc() on every
interpolated string, native elements, the a11y contract (§10.6),
responsive at 375px. Engine crate, extension, RPC/MCP, identifiers:
untouched — this lane rides only existing commands (probe_torrent,
set_torrent_files, the settings save path). Direct commits to main,
honest prefixes, git fetch before push, never force-push; battery
green before and after touching anything. The §5.2 max-simultaneous
WIRING and the drag fix are Session C — B ships the visual lane (the
placeholder row for the control can render disabled if the structure
needs it, but the Apply wiring waits for C).
