# SwiftDL+ Toolbar Refinement — Session 09 Report

**Project:** SwiftDL+ Toolbar Refinement Implementation Pack v2.1.0
**Session:** 09 — Regression, release readiness and handoff (the final session)
**Date:** 2026-12-28
**Branch:** `main` (direct-to-main per owner convention)
**Start state:** HEAD `9246c25` (the Session 08 record), clean tree, in sync with `origin/main`
— Session 08's exit gate re-verified green in this rebuilt sandbox before any work: `npm run
check` PASS, `npm run build` PASS 712 ms.
**Scope rule:** the regression/release/handoff pass — prove the implementation, hand it over
cleanly. No product code changed (proven: the final set's idle frames are pixel-identical to
the committed Session 08 gate captures).

## What this session did

1. **The full regression matrix** — every suite the repo uses, re-run green in this
   environment (a fresh sandbox; the Rust half rebuilt from `SETUP-RUST-ENV.md`).
2. **The focused state and power-action safety tests** — the cargo shutdown-course filters
   plus the runtime power course through the mocked native action only. **No system
   sleep/shutdown was executed on any machine, ever, in this session** — the pack's safety
   rule held: the preview's `window.__afterFires` mirror and the cargo tests' mocked OS
   outcome are the only executions.
3. **The final screenshot set** — 34 captures, PIL-verified, with the four idle mandatory
   frames measured **pixel-identical (mean delta 0.0, changed 0.0 %)** against the committed
   Session 08 gate captures: the objective proof the release carries exactly the accepted UI.
4. **The final VLM gate** — 17 real `z-ai vision` runs against the approved concept and the
   theme/power/file-type boards; zero Critical; the two flagged Majors objectively reconciled
   with fresh measurement evidence.
5. **The sweep** — scope creep, secrets, generated files, unused assets and dead code, over
   the whole-project diff.
6. **The handoff** — `FINAL-ACCEPTANCE.md`, this report, `VLM-REVIEW-SESSION-09.md`, the
   changelog/progress records, the annotated milestone tag `toolbar-refinement-s09`.

## Files touched (this session)

| Area | File | Change |
|---|---|---|
| Final QA suite | `scripts/qa-session-09.mjs` (new) | 45 release-invariant checks + the 34-capture final set: geometry/order at 1600/1100 × both themes, the disabled ladder, the indicator words across three fixtures, the Tab order, Open Folder's no-argument invoke, the limiter's one-payload boot, and the power course through the mock (blocked stays armed/never fires; clean fires once → one-shot reset → no repeat) |
| PIL sweep | `scripts/s09-pil-verify.py` (new) | 34 captures verified non-blank with correct theme polarity + the idle frames' pixel-comparison vs the committed s08 gate (`pil-report.json`) |
| Disproof probes | `scripts/s09-narrow-proof.mjs`, `scripts/s09-ring-proof.mjs` (new) | The VLM gate's two flagged Majors, objectively disproven: the scroll-edge cut (full-size labels; the End key brings the eighth square fully inside at 1100/820 × both themes) and the armed-ring weight (identical `0 0 0 1px` geometry armed and unarmed; the 45/60/45 light mixes are the Session 05 gate-driven locked values) |
| VLM gate runners | `scripts/vlm-session-09.mjs`, `scripts/vlm-session-09-r2.mjs` (new) | The 17-run final gate (the r2 runner re-splits the evidence runs at ≤3 images after one dropped-image artifact) |
| Evidence | `docs/toolbar-refinement/qa/session-09/` | 34 captures + `test-results.json` + `pil-report.json` + `narrow-proof.json` + `ring-proof.json`; `qa/vlm/vlm-s09-*.json` (17 raw model runs) |
| Handoff docs | `docs/toolbar-refinement/FINAL-ACCEPTANCE.md`, `SESSION-09-REPORT.md`, `VLM-REVIEW-SESSION-09.md` (new); `CHANGELOG.md`, `PROGRESS.md` (the Session 09 records) | The acceptance report, this report, the review, the changelog entry, the progress log |

**No product code changed** — zero hunks in `app/ui/src/*`, `app/src-tauri/*`, `app/ui/public/**`
or `tools/*` this session.

## Tests / build — exact commands and outcomes

| Command | Outcome |
|---|---|
| `npm ci` (in `app`) | OK — typescript 5.9.3 + vite 7.1.12 from the lockfile |
| `npm run check` (in `app`) | **PASS** — `tsc --noEmit` + the 4 legacy suites (170/170) + icon-family + toolbar + queue-activity + limiter/scheduler + after-downloads + open-folder + the visual-a11y contract (26/26) |
| `npm run build` (in `app`) | **PASS** — 712 ms; `app/dist` written |
| `node tools/test_extension.cjs` | **PASS** (the one CI node test outside `check`) |
| `node scripts/qa-session-03.mjs` … `-08.mjs` | **PASS — 156/156, 108/108, 51/51, 98/98, 69/69, 137/137** (the six prior runtime suites on the fresh build; their regenerated captures restored to the committed state — the re-runs recorded here, the established pattern) |
| `node scripts/qa-session-09.mjs` | **PASS — 45/45** final-acceptance checks |
| `python3 scripts/s09-pil-verify.py` | **PASS** — 34/34 captures (light ≈ 231–243, dark ≈ 46–51 mean luminance; non-blank) + the four idle frames pixel-identical to the committed s08 gate (mean delta 0.0) |
| `node scripts/s09-narrow-proof.mjs` | **PASS** — the scroll-edge disproof (both themes × 1100/820) |
| `node scripts/s09-ring-proof.mjs` | **PASS** — the ring geometry recorded (identical `0 0 0 1px`; locked mixes 45/60/45 light, 55/70/55 dark) |
| `cargo test --workspace` (the `SETUP-RUST-ENV.md` recipe: rustup 1.101.0 minimal + `/tmp/sysroot`, `CARGO_PROFILE_DEV_DEBUG=0`) | **PASS — 194/0/12, exit 0** (178 app + 16 engine) — the Session 07 baseline reproduced exactly |
| `cargo test --workspace --bin swiftdl-app shutdown` | **PASS — 17/17** (the power course: lifecycle pause→countdown→power-off-once; countdown arming; OS-refusal parking; cancel releasing only op-owned work; the review gates; persistence round-trips) |
| `cargo test --workspace --bin swiftdl-app pause` | **PASS — 8/8** (pause ownership + manual-pause immunity) |
| `cargo test --workspace --bin swiftdl-app review` / `… lifecycle` | **PASS — 2/2, 1/1** |
| `cargo build -p swiftdl-app` | **PASS** — exit 0 (the CI parity build) |
| `CHROME=~/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome bash scripts/e2e-linux-external-install.sh` | **PASS** — the Linux e2e (browser-connect spec §3.3): the CRX packs, the ID derivation reproduces the pinned manifest key `knmfjbmojepkdiflnckpfjimfmjfcbgh`, the silent install lands in the profile |
| `python3 docs/specs/…/05-QA-and-Testing/validate_pack.py` | **PASS** — the pack's canonical refs + 96 file-type PNGs + themed toolbar assets present |
| `node scripts/vlm-session-09.mjs` + `vlm-session-09-r2.mjs` | **17 real model runs, zero Critical, overall gate PASS** (below) |

## Screenshots and VLM outcome

- **34 evidence captures** in `qa/session-09/`: the eight mandatory frames (idle + active ×
  light + dark × 1600 + 1100), 1366/820 both themes, the 2× DPI pair (3200×2000), the armed
  power states + the popover (both themes), the countdown/review-gate/blocked record, the
  armed rings, the state ladder pair, the wrapped-toast pair, the focus ring at the 820
  minimum, the file-type family rows, the reduced-motion pair, plus the four narrow
  scrolled-end disproof captures. All PIL-verified non-blank with correct theme polarity.
- **VLM: available and executed — overall gate PASS.** The mandatory full pass:
  idle-light-wide **9.3**, idle-dark-wide **9.4**, idle-light-narrow **9.4**,
  idle-dark-narrow **9.6**, active-light-wide **8.7**, active-dark-wide **9.3**,
  active-light-narrow **9.5** (Critical: none, Major: none), active-dark-narrow **9.0** with
  one Major **objectively reconciled** (the scroll-edge cut — disproven by the narrow-proof;
  the same frame scored a clean PASS in its light twin). The evidence runs: power light
  **9.6** / dark **10** / popover **9.3** (after the round-1 dropped-image artifact was
  re-split at ≤3 images per run), family **9.7** ("distinctness — PASS… every category reads
  as its own mark"), states **9.7 / 9.4 / 9.6**, hdpi **9.2**. **Zero Critical deviations in
  any of the seventeen runs.** The one remaining Major (the light armed rings' perceived
  weight) is disproven by measurement — identical `0 0 0 1px` geometry; the tint strengths
  are Session 05's gate-driven locked values — and the model's own verdict on that run was
  PASS, "does not block". Full reconciliation in `VLM-REVIEW-SESSION-09.md`.

## The sweep (scope creep, secrets, generated files, unused assets, dead code)

- **Scope:** the whole-project diff (`855d11a..HEAD`) touches exactly the allowed surface —
  the UI source files, the single planned backend addition (`open_default_folder`), the 184
  bundled icon assets + manifest, the 9 contract suites, the per-session QA/VLM tooling, and
  docs/evidence. No sidebar/row/dialog/settings rules, no extra toolbar actions, no
  dependency changes, no unrelated refactors. The "not redesigned" rule is proven twice:
  Session 08's pixel proof vs the s07 baselines, and this session's pixel-identical idle
  frames vs the s08 gate.
- **Secrets:** the full-diff scan (token/key/password patterns) and a scan of every new file
  this session are clean. The session's GitHub token never touched a file — the clone URL
  was reset to the clean remote immediately after cloning, and pushes use one-shot
  authenticated URLs, never a stored credential.
- **Generated files:** `app/dist`, `target/`, `node_modules/`, `app/src-tauri/gen/` are all
  gitignored and untracked; the one cargo-test log byproduct
  (`app/src-tauri/com.swiftdl.app/swiftdl.log`) was deleted before the commit and is
  documented here. `Cargo.lock` stays committed per repo convention.
- **Unused assets:** the icon-family contract re-proves 184 bundled assets byte-identical to
  the pack with manifest↔disk agreement (green in `npm run check`); the pack validator
  passes; no orphaned assets exist.
- **Dead code:** none added — every new script was executed this session; no product code
  changed at all.

## Known issues, risks, scope deviations (the residual list — all explicit)

1. **The manual Windows smoke pass is the one remaining manual step** — this is a Linux
   headless sandbox: the Tauri shell cannot run here (the standing limitation since Session
   03). The owner's step on a Windows machine: run the app, click Open Folder once against a
   configured temp directory (expect success — the command is unit-tested; the UI half was
   runtime-QA'd), and exercise one full after-download course if desired. **No power action
   was ever executed on a real machine by this project** — system sleep/shutdown behavior is
   verified only in the mocked harness (the preview mirror + the cargo tests' mocked OS
   outcome), exactly as the pack's safety rule demands.
2. **The carried backend finding** (Session 06 issue 1, unchanged, out of this UI project's
   scope): `manager.rs`'s `when_done_review` flag is never armed, so the review gate's
   resolutions are inert in the real backend; the smallest safe fix is arming the flag in
   `finish()`'s Review arm. The backend owner's call.
3. **The six carried visual residuals** from Session 08 (all Minor, all evidenced, all
   locked-or-advisory): the divider's ~2:1 hairline; the light Paused dot at 2.49:1 under
   the word-redundancy exemption; the header's own ellipsis behavior at 820 (pre-existing);
   the dark disabled ink at 3.87:1 (the greyed-out register); the toast icon's first-line
   alignment; the concept's footer status bar (concept-only). Plus this session's advisory
   notes: the Scheduler artwork's calendar-day accent, the fold detail at the ~28–32 px row
   scale, Data-vs-Other neutral similarity — pack-artwork notes for a future revision, not
   code changes.
4. **CI's macOS compile job cannot complete — a pre-existing account/runner condition, not a
   code failure:** every CI run on this repo (including the pre-project baseline `855d11a`)
   shows the same split — the ubuntu `test` job (the full authoritative suite: UI build, the
   four node contracts, `cargo test --workspace`, `cargo build -p swiftdl-app`) **passes**,
   while the `macos` compile-check job is **cancelled by GitHub at exactly 15:00** (the
   workflow sets no `timeout-minutes`; the account-level macOS-runner allocation cancels
   it), which marks the run's overall badge "failure". Verified at job level on the baseline
   run (52148462173) and the project's runs (52151224793, 52207422265, 52207654761). The
   Session 09 push's run (52215824107): **the `test` job completed SUCCESS — every step
   green on GitHub's runner for the final commit** (the UI build, all four node contracts,
   `cargo test --workspace`, `cargo build -p swiftdl-app`); the macos job queued/cancelled
   per the standing condition. Full record in `FINAL-ACCEPTANCE.md` §7. The macOS compile
   check therefore remains unverified through CI — mitigated by
   the project's Rust changes compiling and testing green on Linux, touching no
   macOS-specific paths (the opener plugin is cross-platform); re-running the macos job when
   the runner allocation allows is the owner's step.
5. **No scope expansion**: no product code changed this session; the approved visual
   reference and the locked decisions are binding to the end.

## Commit / push / tag status

- **Checkpoint commits:** the Session 09 pair on `main` — the QA/evidence checkpoint
  (`test(qa): Session 09 — final regression, VLM gate and acceptance evidence`) plus this
  PROGRESS record commit on top (repo convention, matching Sessions 01–08).
- **Push: COMPLETE at wrap-up** — the pair pushed fast-forward to `origin/main`
  (`9246c25..<record> main -> main`, exit 0, no force-push, clean tree, local `main` in sync
  with the remote). One fresh owner-provided token was used for the clone, the push and the
  tag push only as one-shot authenticated URLs; it was never stored in any file or remote
  config. Per the owner's own security note, the token appeared in plaintext in the chat and
  should be revoked/rotated now that the wrap-up push is done.
- **Milestone tag:** the annotated `toolbar-refinement-s09` created on the session's
  checkpoint (collision-checked first: no such tag existed; `-s03` and `-s06` are its
  siblings) and pushed. This is the plan's final milestone tag.
- **No release, no version bump** (the pack rule + the repo release policy): the app version
  stays **0.13.17** (verified in `tauri.conf.json` + the workspace `Cargo.toml`); the
  project's changes ride `[Unreleased]` in the root changelog; a public semantic release
  requires the owner's version-policy review — the milestone tag is the release-candidate
  checkpoint, per `CHECKPOINT-AND-RELEASE-POLICY.md`.
- **The final release (wrap-up addendum, owner-ordered):** the pre-release published on the
  milestone tag — https://github.com/assadigit/swiftdl/releases/tag/toolbar-refinement-s09 —
  "SwiftDL+ Toolbar Refinement — Final Acceptance (release candidate)", published 2026-12-28,
  flagged `prerelease` with `make_latest=false` (`v0.13.17` untouched as the repository's
  latest release). This is exactly the policy's release-candidate path made public at the
  owner's wrap-up order — no version bump, no public semantic release; the public `vX.Y.Z`
  product release stays the owner's pipeline's product. The wrap-up CI-record commit
  (`a283a15`) reproduced the standing CI split on GitHub's runner: the authoritative ubuntu
  `test` job SUCCESS, the macos job cancelled per the pre-project runner condition (run
  52217606009).
- **The product release (the wrap-up's second act — the owner's version-policy decision,
  delegated back with the order "publish a real product release"):** **v0.13.18 published
  live** — https://github.com/assadigit/swiftdl/releases/tag/v0.13.18, 13 assets (the
  CI-built Windows x64 + ARM64 installers, the Linux AppImage/deb/rpm, the browser
  extension pack, `SHA256SUMS.txt`), `releases/latest` → v0.13.18. The release pair on
  `main`: `a4b5aa7` (the 0.13.18 bump + the changelog fold — version strings only, the
  accepted UI byte-identical, verified `npm run check`/`build`/`test_extension.cjs` PASS
  before the tag) and `c00092b` (the `release.yml` create-draft first-run fix — a 404's
  stdout JSON was being PATCHed as the id; the same bug shaped the v0.13.17
  dispatch-until-it-sticks ride). The checksums uploaded by hand (the checksums job
  skipped per the standing macOS capacity cancellation — the v0.13.17 precedent). CI on
  both commits: the ubuntu `test` job SUCCESS 17/17. The full record: `PROGRESS.md`'s
  Session 09 log, final bullets.

## Handoff (final — no Session 10)

The plan's nine sessions are complete. The handoff artifacts:

- **`FINAL-ACCEPTANCE.md`** — the acceptance report: every command/outcome, the screenshot
  and VLM record, the commit/push/tag links, the residual risks, the deployment/build
  artifact status, and the completed final-handoff checklist.
- `docs/toolbar-refinement/PROGRESS.md` (the Session 09 record + the nine-session log),
  `docs/toolbar-refinement/CHANGELOG.md` (the feature changelog), the root `CHANGELOG.md`
  (the product-facing `[Unreleased]` entries from Sessions 02–08).
- The evidence tree: `qa/baseline/`, `qa/session-02…09/`, `qa/vlm/` (Sessions 01–09's raw
  VLM runs).
- Reproducibility: every suite is a committed script (`scripts/qa-session-*.mjs`,
  `scripts/vlm-session-*.mjs`, the `tools/test_*.cjs` contracts in `npm run check`); the
  Rust recipe is `docs/swiftdl-plus/SETUP-RUST-ENV.md`; the capture path is the built
  `app/dist` + the mock's documented QA knobs — nothing in the handoff depends on this
  session's sandbox state.

**Remaining estimate:** none — the plan is delivered (9/9 sessions). The one manual step
(the Windows smoke pass) and the two owner calls (the backend review-gate fix; any public
release/version bump) are listed above and in `FINAL-ACCEPTANCE.md`.
