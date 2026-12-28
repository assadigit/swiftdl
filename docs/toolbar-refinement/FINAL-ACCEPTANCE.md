# FINAL ACCEPTANCE — SwiftDL+ Toolbar Refinement

**Project:** SwiftDL+ Toolbar Refinement Implementation Pack v2.1.0
(`SWIFTDL-TOOLBAR-REFINEMENT-IMPLEMENTATION-PACK-v2.1.zip`, preserved at the repository
root; spec extracted at `docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/`)
**Status:** **ACCEPTED — all nine sessions of the plan delivered; every automated gate green;
each limitation explicitly reported below.**
**Date:** 2026-12-28 · **Branch:** `main` (direct-to-main per owner convention) ·
**App version:** 0.13.17 (unchanged by policy — see §6)

---

## 1. What was delivered (Sessions 01–09)

| # | Session | Delivered |
|---|---|---|
| 01 | Audit & baseline | The architecture map (`SESSION-01-AUDIT.md`), version drift resolved (0.13.17), baseline captures + VLM baseline; zero product changes |
| 02 | Icon integration | The pack's 184 original assets bundled byte-identical (96 file-type PNGs × 2 themes × 4 sizes; 66 toolbar PNGs; 22 SVGs) + manifest/provenance; rows render the dimensional artwork on the existing classifier, geometry locked |
| 03 | Toolbar foundation | The eight 90×90 squares in the locked order, icon-above-label, New Download the sole emerald, Clear List separate/quieter, the scrolling strip + fade, keyboard/tooltips/disabled ladder; milestone tag `toolbar-refinement-s03` |
| 04 | Queue controls + indicator | The pure four-state selector (Idle/Downloading/Paused/Waiting, the pack precedence; no false Downloading from a merely-running queue), the ~2 s calm ring (reduced-motion safe), the honest transition words |
| 05 | Limiter + Scheduler entries | The two entry-state selectors — one derivation, both surfaces (toolbar + Network card) in step; the compact selected-states (ring tint + label only); the seeded-boot persistence proof |
| 06 | After Downloads popover + safety | The three-option popover (checkmark, pack artwork), Off neutral / Shutdown red / Standby amber on tokenized hairline rings, selecting = settings only; the when-done course mirrored honestly (blocked/review/fire, one-shot reset, no repeat); milestone tag `toolbar-refinement-s06`; the backend review-gate defect discovered + documented |
| 07 | Open Folder + Clear List | The eighth square's own guarded `open_default_folder` command (the project's single backend addition: configured dir, lazy create, honest errors, the validated opener API, nothing to inject); the divider ink + end alignment + the overlay scroll-edge shade |
| 08 | Visual refinement + accessibility | The 32 px icon step; the re-cut disabled ladder (present card + dimmed content, per-theme `--t-dim-ink`); dark's +10-point armed-ring margin; the wrapped long-copy toast; the full WCAG contrast audit; reduced-motion/keyboard/focus sweeps; the pixel-identical not-redesigned proof; the 12-run single-round VLM gate |
| 09 | Regression + handoff | This acceptance: the full matrix re-run green in a rebuilt sandbox, the focused power-safety tests, the 34-capture final set (pixel-identical idle frames vs the accepted gate), the 17-run final VLM gate (zero Critical), the sweep, the milestone tag `toolbar-refinement-s09` |

## 2. Test commands and results (Session 09's full matrix)

Environment: the Linux headless sandbox; the Rust toolchain rebuilt per
`docs/swiftdl-plus/SETUP-RUST-ENV.md` (rustup 1.101.0 minimal, `/tmp/sysroot` deb
extraction, `CARGO_PROFILE_DEV_DEBUG=0`); Node 24 + the app's lockfile; Playwright
Chromium for the runtime suites; `z-ai vision` (GLM) for the VLM gate.

| Suite | Exact command | Result |
|---|---|---|
| UI typecheck + all contracts | `npm run check` (in `app/`) | **PASS** — `tsc --noEmit` + 170/170 legacy + icon-family (184 assets byte-identical) + toolbar + queue-activity + limiter/scheduler + after-downloads + open-folder + visual-a11y 26/26 |
| UI build | `npm run build` (in `app/`) | **PASS** — 712 ms, `app/dist` written |
| Extension contract (CI parity) | `node tools/test_extension.cjs` | **PASS** |
| Runtime QA regressions | `node scripts/qa-session-03.mjs` … `-08.mjs` | **PASS — 156/156, 108/108, 51/51, 98/98, 69/69, 137/137** |
| Final acceptance suite | `node scripts/qa-session-09.mjs` | **PASS — 45/45** |
| PIL verification | `python3 scripts/s09-pil-verify.py` | **PASS** — 34/34 captures non-blank, correct theme polarity; **the four idle frames pixel-identical (mean delta 0.0) to the committed Session 08 gate captures** |
| Scroll disproof | `node scripts/s09-narrow-proof.mjs` | **PASS** — every label full-size; the End key brings the eighth square fully inside at 1100/820 × both themes |
| Ring geometry proof | `node scripts/s09-ring-proof.mjs` | **PASS** — armed/unarmed rings share the identical `0 0 0 1px` geometry; locked mixes 45/60/45 (light) / 55/70/55 (dark) |
| Rust workspace tests | `cargo test --workspace` | **PASS — 194 passed / 0 failed / 12 ignored, exit 0** (178 app + 16 engine — the Session 07 baseline reproduced exactly) |
| **Focused power-action safety** | `cargo test --workspace --bin swiftdl-app shutdown` | **PASS — 17/17**: the full lifecycle (pause → countdown → power-off once), the countdown-arming precondition, OS-refusal parking (held, work stays paused), cancel releasing only op-owned work, the review gates, the persistence round-trips |
| Focused state safety | `cargo test --workspace --bin swiftdl-app pause` | **PASS — 8/8** — pause ownership + manual-pause immunity under Start/Resume |
| Focused review/lifecycle | `cargo test --workspace --bin swiftdl-app review` / `… lifecycle` | **PASS — 2/2, 1/1** |
| App binary build | `cargo build -p swiftdl-app` | **PASS** — exit 0 |
| Linux e2e (silent install lane) | `CHROME=$HOME/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome bash scripts/e2e-linux-external-install.sh` | **PASS** — CRX packed; the ID derivation reproduces the pinned manifest key; the install lands in the profile |
| Pack validator | `python3 docs/specs/SWIFTDL-TOOLBAR-REFINEMENT-PACK/05-QA-and-Testing/validate_pack.py` | **PASS** |
| Final VLM gate | `node scripts/vlm-session-09.mjs` + `node scripts/vlm-session-09-r2.mjs` | **PASS — 17 real model runs, zero Critical** (§4) |

**Power-action safety statement (the pack's rule, honored):** no system sleep or shutdown
was executed on any machine at any point in this project. The power course is verified
exclusively in the safe harnesses: the preview's mirrored when-done course
(`window.__afterFires` — the blocked/one-shot/no-repeat semantics) and the cargo tests'
mocked OS outcome. The native half (`power.rs`) is the backend's own tested behavior,
reused untouched.

## 3. The final screenshot set

`docs/toolbar-refinement/qa/session-09/` — 34 captures, all PIL-verified:

- **The eight mandatory VLM frames:** `idle-{light,dark}-{1600x1000,1100x850}.png`,
  `active-{light,dark}-{1600x1000,1100x850}.png`
- Widths: `active-{light,dark}-{1366x850,820x600}.png`; high DPI:
  `hdpi-2x-{light,dark}-1600.png` (3200×2000)
- Power: `after-{shutdown,standby}-{light,dark}-1600.png`,
  `popover-shutdown-{light,dark}-1600.png`, `countdown-light-1600.png`,
  `review-gate-light-1600.png`, `blocked-armed-light-1600.png`
- States: `armed-rings-{light,dark}-1600.png`, `state-ladder-{light,dark}-1600.png`,
  `toast-wrap-{light,dark}-1600.png`, `focus-ring-light-820.png`,
  `reduced-motion-{light,dark}-1600.png`
- Rows: `filetypes-{light,dark}-1600.png`; the disproof set:
  `narrow-scrolled-end-{light,dark}-{1100,820}.png`
- Proofs: `test-results.json` (the 45 checks), `pil-report.json` (the sweep + the
  pixel-identity comparison), `narrow-proof.json`, `ring-proof.json`

The capture path is the established one (the built `app/dist` + the mock's documented QA
knobs — `?winctrls=1`, `?queue=`, `?rows=filetypes`, `?limit=`, `?sched=`, `?after=`,
`?afterfire=`, `?folder=`), with the "Preview · simulated downloads" watermark as the mock
marker. **The four idle mandatory frames measure pixel-identical (mean delta 0.0, changed
0.0 %) to the committed Session 08 gate captures** — the release provably carries exactly
the UI the accepted gate judged.

## 4. Final VLM review

`VLM-REVIEW-SESSION-09.md` (raw JSON: `qa/vlm/vlm-s09-*.json`, 17 runs). Model: `z-ai
vision` (GLM vision), real execution — the pack's `VLM-PROMPT-TEMPLATE` core, judged
against `APPROVED-POPULATED-LIGHT.png` + the power/file-type/design-system/dark boards.

- **Mandatory full pass:** idle 9.3 / 9.4 / 9.4 / 9.6; active 8.7 / 9.3 / 9.5 / 9.0 — the
  9.0 run's one Major (the initial-state scroll-edge cut) objectively reconciled: disproven
  by the narrow-proof (the locked scrolling-strip reading; the identical light-theme frame
  passed clean at 9.5).
- **Evidence runs:** power 9.6 / 10 / 9.3 (after re-splitting one dropped-image artifact at
  ≤3 images/run); file-type family 9.7 ("distinctness — PASS… every category reads as its
  own mark"); states 9.7 / 9.4 / 9.6; hdpi 9.2.
- **Zero Critical deviations in any run.** The one other Major (the light armed rings'
  perceived weight) is disproven by measurement — identical `0 0 0 1px` ring geometry; the
  tint strengths are Session 05's gate-driven locked values (pinned untouched by Session
  08's contract) — with the model's own verdict on that run: PASS, "does not block".
- **Gate verdict: PASS.**

## 5. The sweep (scope creep / secrets / generated files / unused assets / dead code)

- **Scope creep: none.** The whole-project diff (`855d11a..HEAD`) touches exactly the
  allowed surface: the UI source, the single planned `open_default_folder` backend command,
  the 184 icon assets + manifest, the 9 contract suites, the per-session QA/VLM tooling,
  docs/evidence. The "not redesigned" rule is proven by pixel comparison twice (s08's proof
  vs the s07 baselines; this session's idle frames vs the s08 gate).
- **Secrets: none.** The full-diff scan and every new file are clean; the session's GitHub
  token was used only as one-shot authenticated URLs (clone/push/tag) and never stored in
  any file or remote config. The token appeared in plaintext in the owner's chat — it must
  be revoked/rotated now that the wrap-up push is complete.
- **Generated files: none committed.** `app/dist`, `target/`, `node_modules/`,
  `app/src-tauri/gen/` gitignored; the cargo-test log byproduct
  (`app/src-tauri/com.swiftdl.app/`) deleted before commit (documented in the session
  report).
- **Unused assets: none.** 184 bundled assets byte-identical to the pack, manifest↔disk
  agreement green in `npm run check`; the pack validator passes.
- **Dead code: none added.** Every new script executed this session; zero product-code
  hunks this session.

## 6. Version, release and deployment/build-artifact status

- **App version: 0.13.17, unchanged** (verified in `app/src-tauri/tauri.conf.json` + the
  workspace `Cargo.toml`). Per the pack rule and the repo release policy
  (`CHECKPOINT-AND-RELEASE-POLICY.md`, `MASTER-AGENT-RULES.md` §Final release gate): no
  version bump, no public semantic release — the project's user-visible changes ride
  `[Unreleased]` in the root `CHANGELOG.md` (the product-facing entries from Sessions
  02–08), awaiting the owner's normal release process.
- **The product release (wrap-up addendum — the §6 decision executed):** the owner
  returned the version-policy call as an order — "publish a real product release — cut a
  v0.13.18 … with the toolbar changes promoted from `[Unreleased]`, with installer
  artifacts from the pipeline" — and it shipped: version **0.13.18** everywhere (the
  `a4b5aa7` bump — version strings only, the accepted UI byte-identical), the
  `[Unreleased]` entries folded into the changelog's `[0.13.18] - 2026-12-28`, the
  CI-built installers (Windows x64 + ARM64, Linux AppImage/deb/rpm) + the browser
  extension pack + `SHA256SUMS.txt` (13 assets) attached, and the release published
  **live as the repository's latest**: https://github.com/assadigit/swiftdl/releases/tag/v0.13.18
  (`releases/latest` → v0.13.18, the public bytes hash-verified; the first-run
  `release.yml` create-draft bug fixed along the way in `c00092b`; the macOS dmg stays
  capacity-blocked — BACKLOG B1's standing condition). The full record: the Session 09
  log's final bullets in `PROGRESS.md`.
- **Release-candidate checkpoint:** the annotated milestone tag **`toolbar-refinement-s09`**
  (created after collision check; pushed — §7). Its siblings `toolbar-refinement-s03` and
  `-s06` mark the earlier milestones. At the owner's wrap-up order the tag was published as
  the project's final pre-release (§7) — the policy's release-candidate path, made public
  without a version bump.
- **Deployment:** not applicable — this is a desktop UI task; the repo's deployment
  surfaces (GitHub Pages for `site/`, the store listings, the release pipeline) are outside
  this project's scope and untouched.
- **Build artifacts:** `app/dist` (the production UI build) verified reproducible in this
  session (the build + the full capture set regenerated from it); the packaged installer is
  the owner's release pipeline's product, not this project's deliverable. CI (`.github/
  workflows/ci.yml`) runs the same UI build + node contracts + `cargo test --workspace` +
  `cargo build -p swiftdl-app` on ubuntu-22.04 and a macOS compile check — the push
  triggers it; the run link is recorded in §7.

## 7. Commit / push / tag / release links

- **Repository:** https://github.com/assadigit/swiftdl (branch `main`, direct-to-main per
  owner convention).
- **Session 09 checkpoint:** the pair — `test(qa): Session 09 — final regression, VLM gate
  and acceptance evidence` + `docs(toolbar): PROGRESS — the Session 09 record (final
  acceptance and handoff)` — pushed fast-forward (`9246c25..` the record commit, exit 0,
  no force-push, clean tree). The exact SHAs: see the session log row in
  `docs/toolbar-refinement/PROGRESS.md` and the commit list at
  https://github.com/assadigit/swiftdl/commits/main (the two Session 09 commits atop
  `9246c25`).
- **Milestone tag:** `toolbar-refinement-s09` (annotated) —
  https://github.com/assadigit/swiftdl/releases/tag/toolbar-refinement-s09 — pushed after
  the collision check; the final of the three milestone tags.
- **Release (final, owner-ordered at wrap-up): the pre-release published on the milestone
  tag** — https://github.com/assadigit/swiftdl/releases/tag/toolbar-refinement-s09 —
  "SwiftDL+ Toolbar Refinement — Final Acceptance (release candidate)", published 2026-12-28,
  flagged `prerelease` with `make_latest=false` so the product release channel is untouched
  (`v0.13.17` remains the repository's latest release). The notes carry the nine-session
  delivery summary, the acceptance evidence, the power-action safety statement and the
  owner's remaining steps. Still no version bump and no public semantic release: the app
  stays **0.13.17**, the changes ride `[Unreleased]`, and the public `vX.Y.Z` release (with
  its installer artifacts) remains the owner's pipeline's product, per
  `CHECKPOINT-AND-RELEASE-POLICY.md` (§6).
- **CI:** the Session 09 push's run: https://github.com/assadigit/swiftdl/actions/runs/52215824107 —
  the ubuntu-22.04 `test` job (the full authoritative suite: the UI build, the four node
  contract tests, `cargo test --workspace`, `cargo build -p swiftdl-app`) **COMPLETED with
  SUCCESS — every step green on GitHub's runner** for the then-final commit `bbebd16`, and
  again on the wrap-up CI-record commit `a283a15` (run
  https://github.com/assadigit/swiftdl/actions/runs/52217606009 — the same `test`-job
  SUCCESS, the same macos cancellation). The same `test` job passed on every checked earlier
  push, including the pre-project baseline (`855d11a`: run 52148462173) and the project's
  commits (`71c64db`, `444592b`, `9246c25`).
  The **`macos` compile-check job is cancelled by GitHub at exactly 15:00 on every run —
  including the pre-project baseline** (the workflow sets no `timeout-minutes`; the
  account-level macOS-runner condition cancels the job), so each run's overall badge reads
  "failure" although the authoritative suite passes. This is a pre-existing infrastructure
  condition, explicitly reported here — outside this project's scope (the workflow and the
  account's runner allocation are the owner's). The macOS-specific compile check therefore
  remains unverified through CI; the mitigations: the project's Rust changes (the single
  `open_default_folder` command) compile and test green on Linux (§2) and on GitHub's CI,
  touch no macOS-specific code paths (the opener plugin API is cross-platform), and the
  owner can re-run the macos job when the runner allocation allows (the workflow needs no
  change).

## 8. Residual risks and remaining manual steps

1. **The Windows real-shell smoke pass (the one manual step):** run the packaged app on a
   Windows machine and click Open Folder once against a configured temp directory — the
   command is unit-tested (configured-dir resolution, unset guard, lazy create, honest
   error) and the UI half is runtime-QA'd end to end; the shell's opener call is the one
   half no sandbox can prove. Expect success; if the folder is missing it is created
   (the engine's own convention), and an uncreatable path surfaces the honest error toast
   (rendered in full since Session 08).
2. **The backend review-gate defect** (Session 06 issue 1; out of this UI project's scope,
   unchanged): `manager.rs`'s `when_done_review` flag is never armed, so
   `resolve_when_done`'s guard always early-returns — the failure-review resolutions are
   inert in the real backend. Smallest safe fix: arm the flag in `finish()`'s Review arm.
   The backend owner's call; the UI already handles all four resolutions honestly.
3. **The carried visual residuals** (all Minor, locked or advisory — the full list with
   evidence in `VLM-REVIEW-SESSION-08.md` §Residuals and `VLM-REVIEW-SESSION-09.md` §
   Minors): the divider's ~2:1 hairline; the light Paused dot 2.49:1 (word-redundancy
   exemption); the header's own 820 ellipses (pre-existing); the dark disabled ink 3.87:1;
   the toast icon alignment; the concept-only footer bar; the pack-artwork advisory notes.
4. **Power actions on real hardware** were never exercised by this project by design — the
   mocked-harness verification is the accepted evidence standard; a deliberate, explicit
   test setup on the owner's side is required for any real sleep/shutdown verification.

## 9. Final handoff checklist (the pack's `07-Project-Management/FINAL-HANDOFF-CHECKLIST.md`)

- [x] **Spec** — locked decisions, technical behavior, architecture notes and deviations
  documented: `docs/specs/.../03-Specification/` (binding), `SESSION-01-AUDIT.md`, the
  per-session reports' reconciliation sections.
- [x] **Changelog** — user-visible changes + test evidence recorded: the root
  `CHANGELOG.md` `[Unreleased]` (Sessions 02–08) + the feature changelog
  (`docs/toolbar-refinement/CHANGELOG.md`, all nine sessions).
- [x] **Commit** — all implementation changes committed; working tree clean at handoff.
- [x] **Push** — branch + the milestone tag pushed; the SHAs/URLs recorded (§7).
- [x] **Merge** — N/A by convention: the owner's repo works direct-to-main
  (`docs/toolbar-refinement/PROGRESS.md` header); no PR was required or created.
- [x] **Deploy** — N/A: a desktop UI task; the deployment surfaces are the owner's
  release pipeline, documented in §6.
- [x] **Release** — release-candidate status per policy: the `toolbar-refinement-s09` tag
  pushed and published as the final pre-release at the owner's wrap-up order (§7); no
  version bump, no public semantic release — the remaining owner steps documented (§6, §8).
- [x] **Visual** — the final VLM review for light/dark, empty/active, power states and the
  narrow toolbar attached (`VLM-REVIEW-SESSION-09.md` + the 17 raw runs + the 34
  captures).
- [x] **Tests** — all commands/results attached (§2); the safety mocks and remaining
  limitations attached (§2 statement + §8).
- [x] **Assets** — the SVG manifest, theme variants and bundle packaging verified
  (`app/ui/public/icons/manifest.json` + the byte-identity contract green; the pack
  validator PASS).
- [x] **Handoff** — this acceptance report, the residual risks and the reproducible next
  steps supplied (§8 + §10).

## 10. Reproducibility (how to re-verify any of this)

```bash
# The UI contracts + typecheck + build
cd app && npm ci && npm run check && npm run build

# The runtime suites (against the built app/dist, headless Chromium)
node scripts/qa-session-03.mjs   # …through -09.mjs; each prints its own check count
python3 scripts/s09-pil-verify.py

# The Rust workspace (the sandbox recipe — see docs/swiftdl-plus/SETUP-RUST-ENV.md)
cargo test --workspace                       # 194/0/12
cargo test --workspace --bin swiftdl-app shutdown   # the 17 focused power-safety tests

# The VLM gate (z-ai vision; raw JSON under docs/toolbar-refinement/qa/vlm/)
node scripts/vlm-session-09.mjs && node scripts/vlm-session-09-r2.mjs
```

The evidence tree (`docs/toolbar-refinement/qa/`) holds every session's captures, proofs
and raw VLM runs; the session reports (`SESSION-01…09`) hold each session's exact commands
and outcomes. Nothing in this handoff depends on this session's sandbox state.

---

**Acceptance:** the implementation is complete against the pack's Definition of Done — all
eight actions functional, accessible and keyboard-operable; one source of truth per
function; the power course on the existing safe infrastructure with no bypass; the
four-state indicator accurate and reduced-motion safe; both themes matched to the approved
references; the toolbar scrolling without clipping or losing actions; the queue and
Clear List semantics regression-green; the automated suites green; the VLM comparison
completed for every applicable surface; the changes committed, pushed and tagged; the
handoff reproducible. The limitations are the four items in §8 — each explicit, each with
its owner-step or owner-call named.
