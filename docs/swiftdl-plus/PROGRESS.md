# SwiftDL+ — Progress

Multi-session implementation of the approved SwiftDL+ experience. Source
of truth for requirements: the implementation kit at
`swiftdl-plus-implementation-kit-v2.zip` (extracted reference copy kept in
the repo root alongside this documentation). Session log below; decisions
in `DECISIONS.md`, test evidence in `TEST-RESULTS.md`, visual evidence in
`VLM-RESULTS.md`.

## Current state

- **Branch:** `main` (repository has no feature-branch/PR convention; the
  owner's commits push directly to `main`. SwiftDL+ work also goes to
  `main` to match that convention — see DECISIONS.md #1.)
- **HEAD at session start:** `d17fdd9` (the 10.2 checkpoint on the 10.1
  record `bf56e2c`, on the restored 9.2 integration `ad180f6`, on top
  of the owner's `12cc5cf`/`6d32d7a` asset uploads, the 9.2 gate-run
  record `5fa0ea6`, the 9.1 pair `d780c1b`/`19fc5ef`, the 8.2 pair
  `a647650`/`d87678c`, the 8.1 pair `5b5e086`/`d10de06`, the 7.1 pair
  `ee06468`/`5c654da`, the 6.2 pair `e247ace`+docs, the 5.1
  re-verification `34ca1b4`, 5.1 `1cbd386`/`1456cb8`, the owner's
  Bundle A upload `16ac34a`, 6.1 `be2e590`, restored 5.2 `7dcacd1`).
  Sandbox recycled again — re-cloned `origin` (assadigit/swiftdl) at
  `d17fdd9` and rebuilt the environment per SETUP-RUST-ENV.md.
- **Session 5.1 (2026-12-13):** Bundle A validated (47
  files, no path traversal, CRCs OK, manifest/SVG/colors/geometry all
  verified; two owner-feedback observations recorded, none blocking) and
  integrated: the production SwiftDL+ app icon through the full Tauri
  pipeline (app/icon.svg, app/ui/public/logo.svg, 17 files in
  app/src-tauri/icons/ incl. Windows Store squares; 64×64 generated from
  the 1024 master by the bundle's own Lanczos method; sources preserved at
  assets/swiftdl-plus/branding-v1/) + the seven-category icon family with
  the bundle's color mapping tinted through the app's original `--c`
  idiom across sidebar, rows, header, inspector, composer, download
  windows, palette and Settings. Full regression battery green; VLM SHIP
  (details in the Session 5.1 log below).
- **Session 5.1 re-verification (2026-12-13, second run):** the owner
  re-sent the 5.1 brief while origin/main already carried the published
  checkpoint (`16ac34a` → `1456cb8` → `1cbd386`); per the no-restart rule
  and the 3.1 precedent this run re-verified end-to-end instead of redoing
  it: environment rebuilt from scratch in a recycled sandbox, baseline
  identical (build 731 ms, 3 contract groups, extension exit 0, cargo
  91/0/11), the Bundle A gate re-validated independently, every live
  audit green (12/12 rows tint/category/action exact after re-seeding,
  search 7/7, disclosure + revealed-copy paint 32 px, composer contract
  incl. live tile re-tint, network idle 0 green px, dark re-audit
  identical), 17 re-verification captures + a 5-round VLM re-review —
  details in TEST-RESULTS.md / VLM-RESULTS.md "Session 5.1 checkpoint
  re-verification". **No code changes.**
- **Session 6.2 (2026-12-14):** purposeful per-view empty
  states shipped (spec §10): the 5.2 no-results state kept exactly, the
  onboarding idiom kept for a zero-item model, and per-view copy + one
  fitting action for empty In-progress/Completed/Failed/category views
  (actionless failed view by design; the extension button first-run-only;
  the queue group already hides itself when empty). Full regression
  battery green (91/0/11 cargo, build/check/extension green, 18 new
  PIL-verified captures, VLM two rounds 0 Critical/0 Major confirmed —
  every Major refuted with model/geometry/pixel/source evidence);
  details in the Session 6.2 log below.
- **Session 7.1 (2026-12-14):** state-aware context menus
  shipped (spec §11): the item menu's missing View details entry added
  (select() → the 3.2 inspector), the multi menu's Pause/Resume gated on
  the 2.2 state matrix, and every menu surface made keyboard-operable
  (focus-on-open, arrows/Home/End, Esc + focus return to the invoker);
  the destructive contract audited green with live invoke-spy evidence.
  Full battery green (build 506 ms, 4 contract groups incl. a NEW §13
  menu source contract, extension exit 0, cargo 91/0/11 no Rust change),
  22 new PIL-verified captures, VLM two rounds 0 Critical/0 Major
  confirmed — every Major refuted with computed/geometry/audit evidence;
  details in the Session 7.1 log below.
- **Session 8.1 (2026-12-14):** the notification settings
  and system integration shipped (spec §12 / NOTIFICATIONS-SPEC §1):
  a Settings → Notifications tab with exactly two independent toggles
  (Desktop notifications = the existing notify_on_complete; Notification
  sounds = a new notify_sounds bool persisted through the same Settings
  model, default true, serde default covering older files), the
  OS-permission request moved into the ONE user-understandable moment
  (the save that turns the desktop toggle on — Rust-side in the existing
  set_settings path on the off→on transition only, never at launch),
  honest boundaries recorded (the mock cannot grant OS permission; the
  desktop plugin API resolves Granted without prompting; no sound plays
  yet — 8.2 wiring, 9.2 assets). Full battery green (build 499 ms, 5
  contract groups incl. a NEW §14 notifications contract, extension
  exit 0, cargo 92/0/11 with one new serde test), 8 PIL-verified captures
  + pairwise pixel verification, the full regression battery re-run
  green, VLM two rounds 0 Critical/0 Major confirmed; details in the
  Session 8.1 log below.
- **Session 8.2 (2026-12-14):** the notification event
  routing and deduplication shipped (spec §3/§4 / MASTER-PLAN Phase 8):
  the five events (started/paused/resumed/completed/failed) fire as OS
  notifications from the authoritative Rust manager on REAL state
  transitions only — a pure `EventGate` under the manager's lock
  observing schedule()/finish()/pause() with episode identity (download
  id + activation number: re-reports dedupe, retry-then-fail is a new
  episode), startup restoration silent (restored queued items drain
  quietly), failure text from a fixed safe-phrase table (raw errors,
  URLs, tokens, cookies NEVER reach a notification), the master switch
  gating the five events and every pre-existing notification site
  (unpack/link/power — all kept working; DECISIONS #29), and
  click-through: the notification carries the download id, one
  launch-time on_action handler focuses the app and the UI selects the
  download's detail through the existing path without changing state.
  Full battery green (build 615 ms, 6 contract groups incl. a NEW §15
  routing source contract, extension exit 0, cargo 98/0/11 with 6 new
  event-gate tests), the full regression battery re-run green
  (2.1→8.1), 4 PIL-verified captures + VLM two rounds 0 Critical/0
  Major confirmed (every claim refuted with pixels/computed styles/
  precedents); details in the Session 8.2 log below.
- **Session 10.2 (2026-12-15):** the accessibility, performance and
  polish pass (MASTER-PLAN Phase 10.2, asset-independent) — the a11y
  backlog triaged item by item and FIXED at value level: the light
  text ramp retuned inside the kit's own tuning clause (--muted
  #636B64, --faint #747A72, light amber #8f6209, light red #c23b36;
  every quiet small-text use now ≥ 4.5:1 on its real surface, both
  themes), the faint TEXT moved to the muted grade at 14 usage sites,
  the dark error red lifted with a scoped dark danger-button ground,
  the switch OFF track crossing 1.4.11 (3.17/3.43:1 in both themes,
  scoped to the not-checked state), the reduced-motion guard extended
  to the whole motion surface (the pass 3.1's block logged), the
  measured hidden-window render gate (0 mutations while hidden vs
  ~12/s before), and the one real defect the VLM found — the
  0px filename collapse at 820px + inspector — fixed inside the
  scaling scope. Full battery green before AND after (build 502 ms,
  7 contract groups incl. §15+§16, extension exit 0, cargo 110/0/11
  at identical counts), 16 PIL-verified captures, VLM two rounds 0
  Critical / 0 Major confirmed after triage (details in the Session
  10.2 log below; DECISIONS #34).
- **Session 10.1 (2026-12-15):** the cross-feature regression sweep
  (MASTER-PLAN Phase 10.1) — the full lifecycle journey
  (composer → queued → promotion via context-menu pause → row-action
  pause → context-menu resume → real-time progress → completion),
  search/category/detail journeys, the destructive cancel flow, the
  8.1 toggle combos walked WHILE downloads actively progressed, the
  network limit engaged under live transfer (converging to 253 ≤ 256
  KB/s), the palette/menu keyboard paths via REAL key events, and the
  engine/extension review — ALL GREEN, **no genuine cross-feature
  defect found, no code changed**; the PHASE 0 restoration of the
  9.2 checkpoint (lost exports → re-integrated from the delivered
  Bundle B per the lost-commit precedent, pushed as `ad180f6`)
  happened first (DECISIONS #32). 11 PIL-verified captures + a
  two-round VLM review — 0 Critical / 0 Major confirmed (every
  finding refuted with live evidence; details below).
- **Session 9.2 integration (2026-12-14, restored 2026-12-15):** the
  final five sounds DELIVERED and integrated as delivered — Bundle B
  validated strictly per ASSET-HANDOFF §3 / NOTIFICATIONS-SPEC §7
  (every manifest measurement independently re-measured), the
  payload preserved at assets/swiftdl-plus/sounds-v1/ + the five
  WAVs in the production pipeline at app/src-tauri/sounds/ (a
  byte-identical pair, pinned in Rust AND §16), the tauri.conf.json
  resources mapping, the resolver extracted to a pure
  resolve_asset() + injected-dir tests, every file decoding through
  the production rodio::Decoder, §16's walk revised to the five-file
  truth, +4 sounds::tests (cargo 110/0/11), the full 16-check
  battery green, fresh captures + a two-round VLM review at 0
  Critical / 0 Major confirmed, per-OS audibility recorded as the
  owner's acceptance check (the sandbox has no audio device).
  Restored and re-verified per the lost-commit precedent after the
  original run's push failure + lost exports (DECISIONS #32).
- **Session 9.2 gate run (2026-12-14):** the asset gate fired
  (Bundle B absent — see above), so the session's work is the
  end-to-end re-verification of 9.1's infrastructure per the gate's
  fallback, recorded honestly: environment rebuilt, the full battery
  green with counts identical to the 9.1 record (build 461 ms, 7
  contract groups incl. §15 + the §16 sound contract with its honest
  pre-Bundle-B boundary, extension exit 0, cargo 106/0/11 with all 8
  `sounds::tests` green), a live mock regression spot-check (five
  groups with a seeded queued item, misplaced 0; fills delta 0.0000
  incl. static paused/failed; the 8.2 pause→resume transition in
  model+DOM; the 8.1 four-combo walk in both themes — 9 saves, both
  independence directions, restore-back), 4 PIL-verified captures in
  qa/session-9-2/ (non-modal 0.629 signature on the notifications
  frames) and a two-round VLM review — 0 Critical / 0 Major confirmed,
  every finding refuted with computed styles/source/precedents and
  round 2 independently confirming. **No code changed** (details in
  the Session 9.2 log below; DECISIONS #31).
- **Session 9.1 (2026-12-14):** the sound playback
  infrastructure shipped (spec §5/§6 / MASTER-PLAN Phase 9.1):
  a native `SoundService` (sounds.rs) — rodio 0.23/CPAL through the
  Rust process, WASAPI/CoreAudio/ALSA, never the WebView (DECISIONS
  #30: WebView audio is not reliable tray-hidden — autoplay policies
  on WebView2, WKWebView media suspension when hidden, webview
  suspension) — subscribing to the 8.2 EventGate's fired events at
  the manager's two authoritative fired-loops, gated by the 8.1
  `notify_sounds` toggle ALONE (off = never plays, mid-queue
  included; independent of the desktop master), with a serial
  priority/coalescing queue (completed/failed outrank the transient
  cues; a burst of the same key plays once; depth 3; never overlap),
  mapping exactly the five §7 assets, and an honest adapter boundary:
  Bundle B is not delivered, so the production backend resolves a
  missing asset and plays nothing — no fabricated audio anywhere
  (§16 walks the repo asserting zero audio files; the test double
  records and lives inside the tests). Full battery green (build
  485 ms, 7 contract groups — §15's boundary line revised + the NEW
  §16 sounds contract, extension exit 0, cargo 106/0/11 with 8 new
  sounds tests), the full regression battery re-run green (16/16,
  2.1→8.2), 4 PIL-verified captures + VLM two rounds 0 Critical/0
  Major confirmed (paused/failed fill claims refuted with live
  delta-0 measurements); details in the Session 9.1 log below.
- **Session 10.3 (2026-12-15):** the final visual audit and handoff
  (MASTER-PLAN Phase 10.3) — the FULL screenshot/VLM matrix: all
  sixteen protocol-§3 states, 35 PIL-verified captures in
  qa/session-10-3/ (both themes where required, the probed composer
  collapsed/expanded, the detail address hidden/revealed, search
  results/no-results, empty dashboard/category, the three context-menu
  states, the network widget active/idle, the notifications panel with
  both toggle states, the About/small-scale branding, 820×520 and
  150% uiScale); the desktop-notification state honestly not captured
  (the browser preview cannot surface Rust-side OS notifications — the
  standing boundary). The VLM review: round 1 in two batches (1
  Critical + 7 Major + 12 Minor + 9 Polish raised), every one refuted
  or logged with objective evidence (pinned decisions, written specs,
  live computed styles, live canvas pixel scans, source reads), round 2
  agreeing with every triage and confirming **0 Critical / 0 Major** —
  disposition SHIP. **No code changed** (10.1's precedent — nothing
  broken found; the only evidence-side redo was the two empty-dashboard
  frames retaken at the settled steady state). The changelog debt
  paid (10.2's user-facing polish entry added to CHANGELOG.md at
  handoff), the final implementation report written (below), the full
  battery green before and after at identical counts. The plan is
  COMPLETE — NEXT-SESSION.md is now the final handoff statement.
- **Next session:** none — the SwiftDL+ implementation plan is complete.
  NEXT-SESSION.md carries the final handoff statement (the repository
  state, the owner's remaining per-OS acceptance checks, the
  known-issues design notes, and the standing next-steps for
  post-SwiftDL+ work).
- **Release 0.9.0 (2026-12-15):** the owner-directed release cut
  (DECISIONS #36) — CHANGELOG [Unreleased] → [0.9.0] - 2026-12-15,
  version strings bumped (workspace Cargo.toml, the three swiftdl-*
  Cargo.lock blocks, tauri.conf.json, extension/manifest.json; strings
  only, no code changed), the Node battery green at the release state,
  Rust green on record from the 10.3 handoff (110/0/11, the v0.8.0
  cut's precedent), tag v0.9.0 pushed — release.yml builds the draft
  release (Windows x64 + ARM64, macOS universal, Linux, the extension,
  checksums); the owner tests from the draft and publishes.
- **3.2 re-verify restoration (2026-12-13, the Session 4.1 run):** defect confirmed
  live on origin/main (revealed copy button opacity 0 without hover — 0 glyph
  pixels in its rect; own line below the URL block, 0.125px past the panel
  fold) → fix restored (opacity 1 when revealed + reveal scroll covers the
  copy line) → re-verified with 4 fresh PIL-verified captures and the full
  regression battery re-run live (all green).
- **3.1 follow-up run (2026-12-12):** the sandbox was recycled *again
  after the 3.1 checkpoint was committed and pushed*; the re-clone found
  HEAD `aed862d` (= the 3.1 checkpoint, already on `origin/main`) rather
  than the pre-3.1 `02fb5e2` this run's brief expected. Per the
  no-restart rule, the session pivoted to end-to-end re-verification of
  the checkpoint instead of redoing it: full test suite re-run green with
  identical counts (91-0-11; build 400 ms), all 8 captures re-verified
  non-blank, and every 3.1 objective check re-run live (fill
  truthfulness per-id, state matrix both themes, reduced-motion with
  round-trip, grouping audit incl. churn, the 2.2 matrix/keyboard/
  truncation/pill-geometry re-runs) — all reproduce; the record is in
  TEST-RESULTS.md ("checkpoint re-verification"). No code changes; the
  only diff is the docs record. The audit-methodology note there (hidden
  bar keeps its last state class) is for future grouping audits.
- **Session 0.1 status:** COMPLETE (audit, mapping, baseline, screenshots)
- **Session 1.1 status:** COMPLETE (design tokens aligned to the kit values,
  both themes verified; see Session 1.1 log below)
- **Session 1.2 status:** Part A COMPLETE (user-facing labels → SwiftDL+,
  both themes verified, tests/VLM green); **Part B COMPLETE (2026-12-13,
  Session 5.1)** — Bundle A validated and the production icon integrated
  through the full Tauri pipeline + UI logo sites; see the Session 5.1 log.
- **Session 2.1 status:** COMPLETE (understated group headers, rows
  dominant, grouping/counts verified live-DOM + VLM; see Session 2.1 log)
- **Session 2.2 status:** COMPLETE (row file tile + status badge,
  hover/focus action pill, quieter completed rows, S3-3/S3-6 resolved;
  grouping re-verified, keyboard/matrix checks, VLM 0 confirmed defects;
  see Session 2.2 log)
- **Session 3.1 status:** COMPLETE (wide two-line row + state-aware
  progress bar — real fill, sheen+glow downloading only, amber/red
  static, completed barless, indeterminate band, state-colored %, the
  app's first prefers-reduced-motion guard; truthfulness/state-matrix/
  reduced-motion/grouping/2.2-checks all verified; VLM 0 confirmed
  defects after triage; see Session 3.1 log)
- **Session 3.2 status:** COMPLETE (metrics line with true values +
  fallbacks, paused/queued state label slot, detail page with the 3.1
  wide-bar treatment, prominent %, address disclosure hidden-by-default;
  all checks green; see Session 3.2 log) + **re-verified 2026-12-13** —
  the paint fix from the lost re-verification commit restored and
  re-verified end-to-end this session (see Session 4.1 log).
- **Session 4.1 status:** COMPLETE (New Download dialog visibility
  contract on BOTH surfaces: composer Advanced disclosure holding only
  Mirrors+SHA-256, collapsed by default, values persisting; editable
  Category select; subtle primary-button shadow on both surfaces; spacing
  verified at min-window 820×520 and 125% zoom; contract test extended;
  VLM 0 confirmed defects after triage; see Session 4.1 log).
- **Session 5.2 status:** COMPLETE (restored this session — see the Session
  5.2 log below). The original 2026-12-13 5.2 session's commit `d1cc273`
  never reached origin (push credentials absent) and its delivered
  checkpoint bundle was lost with the recycled sandbox; this session
  confirmed the defect live on origin/main (no header search field at all;
  `state.search` unreachable from the UI), re-implemented the session per
  the documented scope, and re-verified it end-to-end.
- **Network graph Session 6 status:** COMPLETE (the owner's three-fix
  visibility pass on the shipped Speed graphs — the gradient fill raised
  out of invisibility on both charts with a mid-tone hold, the top tick
  label's clip fixed with label-sized breathing room above the top
  division, both canvases raised to the owner-directed heights 84px/44px;
  the §27 pins updated honestly; battery green both sides at cargo
  165/0/11; the fill measured 7.3% → 25.7% dark / 38.9% light; see the
  Network graph Session 6 log below).

## Phase / session status

| Phase | Session | Status |
|---|---|---|
| 0 Baseline | 0.1 Audit & baseline | **Complete** |
| 1 Design foundation | 1.1 Tokens & theme architecture | **Complete** |
| 1 Design foundation | 1.2 SwiftDL+ brand integration | **Complete** (Part A labels + Part B production icon via Bundle A, Session 5.1) |
| 2 Dashboard | 2.1 Nav, sections, grouping | **Complete** |
| 2 Dashboard | 2.2 Row layout & interactions | **Complete** (this commit) |
| 3 Progress & detail | 3.1 Wide progress component | **Complete** (this commit) |
| 3 Progress & detail | 3.2 Metrics & detail page | **Complete** (this commit) |
| 4 New Download dialog | 4.1 Dialog layout & visibility | **Complete** (this commit; + restored 3.2-reverify fix) |
| 5 Categories & search | 5.1 Category icon/color system | **Complete** (this session; Bundle A integrated) |
| 5 Categories & search | 5.2 Search & organization | **Complete** (restored + re-verified this session) |
| 6 Network & empty states | 6.1 Network widget | **Complete** (this session; 5.1 asset-gated so 6.1 ran as the fallback) |
| 6 Network & empty states | 6.2 Empty states | **Complete** (this session) |
| 7 Context menus | 7.1 Context menu & hover actions | **Complete** (this session) |
| 8 Notifications | 8.1 Settings & system integration | **Complete** (this session) |
| 8 Notifications | 8.2 Event routing & dedup | **Complete** (this session) |
| 9 Sounds | 9.1 Sound playback infrastructure | **Complete** (mock/test adapter until Bundle B — 9.2 integrates the real files) |
| 9 Sounds | 9.2 Integrate final five sounds | **Complete** (Bundle B delivered and integrated as delivered — restored 2026-12-15 after the lost-export push failure; DECISIONS #32) |
| 10 Final QA | 10.1/10.2/10.3 | 10.1, 10.2, 10.3 **Complete** (10.3 this session — the final visual audit and handoff: the full 16-state matrix, 35 PIL-verified captures, VLM two rounds 0C/0M confirmed, no code changed; the plan is complete) |
| Post-plan owner-directed | 11.1 Living progress bar | **Complete** (the owner's approved Aqua-wave direction on the per-download window's bar; CSS-only, VLM SHIP 0C/0M) |
| Post-plan owner-directed | 11.2 Neutral per-format glyphs | **Complete** (this commit — the owner's dark-instance review fix: every per-file-format mark renders muted neutral grey, the 5.1 per-category tint retired app-wide; PIL 45/45, VLM SHIP 0C/0M) |
| Post-plan owner-directed | 11.3 Living progress bar v2 | **Complete** (this commit — the v2 pack: saturated emerald, visible flowing wave at 3.6s, moving reflection, restrained glow, queued-neutral; CSS + a queued-class line in download.ts + the new §17 contract; VLM SHIP 0C/0M) |
| Post-plan owner-directed | 11.4 Window size floor + 0.9.3 | **Complete** (this commit — the owner's option B: the per-download window's min_inner_size(520, 360) floor in windows.rs, the measured footer-fit evidence in qa/session-11-4/, the new §18 contract; cut as release 0.9.3 with the 11.3 bar v2) |
| Post-plan owner-directed | 12.1 Classic striped progress bar | **Complete** (this commit — the striped pack, on top of 11.5's RM fix / 0.9.4: the per-download window's bar becomes the classic macOS striped treatment — emerald #168C50 base, #35C879/#239F5D 135deg bands crawling exactly one 30px period per 1s, no wave/reflection/glow; paused amber + failed red as static stripes; queued/done untouched; the indeterminate band kept the clean flat idiom; CSS + §17 contract rewrite; VLM SHIP 0C/0M confirmed after triage) |


## Release 0.13.9 published — the write-token finish of the C/D/E cut on the owner's "Publish and release and make sure everything is finished and committed and pushed and released and nothing remain" directive (2026-12-25)

The directive arriving with the whole 0.13.9 lane staged local and the
one blocker the read-only token; the owner's fresh Contents-write token
carried the finish (DECISIONS #100 carries the full record):

1. **The battery re-run green at the unchanged cut state** (vite 675
   ms with the identical bundle `main-D1nqmGpl.js`, check exit 0 — 26
   contract groups, extension harness exit 0, cargo 155/0/11 +
   16/0/0), then the fetch --ff-only sync (remote still `a783ef4`)
   and the push: **`a783ef4..645327f` + the tag `v0.13.9` → `7b6822b`**
   — the read-only-token wall broken.
2. **The wall re-tested fresh at the tag before the publish** — the
   release.yml dispatch returned the same 422 "Actions has been
   disabled for this repository": **nineteen tags now** (v0.9.9
   through v0.13.9).
3. **The Windows installer cross-built out-of-CI from the v0.13.9 tag
   source**, the whole environment rebuilt from zero per the #96
   recipe, one new operational find recorded (**the NSISDIR tree needs
   `Contrib/` too** — MUI2's include path; one `cp -r` fix after the
   first bundling pass refused): **SwiftDL_0.13.9_x64-setup.exe,
   7,076,437 bytes, payload 24,885,248 bytes, sha256
   `18f1071f5fdb9c53088a25f3f9242ce65e0e8a6beb45ff825dd7f37762903f26`**,
   unsigned like the CI default. Verified at the 0.13.4+ standard
   (`scripts/winbuild/07-verify.py`, VERDICT PASS — 84 rows, zero
   FAIL): the 3-byte UNK→NSS bundler patch alone, 18/18 streams
   byte-present, 16/18 byte-exact paired by content hash, the 2 HTMLs
   DOM-equivalent (the html-event-stream method), the extension legs
   byte-identical/identical with 0.13.9 manifests, every compiled
   literal present, harshsinghsv absent.
4. **Published live** — release 497540701 (2026-12-25T17:10:46Z UTC),
   4 assets (the exe + the zip 47,635 B + the xpi 47,395 B +
   SHA256SUMS.txt 269 B), the create-or-get REST discipline honored,
   the uploads on the uploads.github.com host, three-way digest
   agreement on every asset, the release body the staged notes with
   the pending-platforms paragraph updated to the fresh re-test.
   Public re-verification: the unauthenticated download of all four
   assets 200 with the identical sha256s, the public SHA256SUMS.txt
   matching the public exe, **`releases/latest` → v0.13.9**. The
   macOS/Linux installers honestly pending the nineteen-tag wall.

Records: TEST-RESULTS "Release 0.13.9 published", DECISIONS #100,
NEXT-SESSION rewritten. Engine crate and every identifier untouched.

## Cross-block drag, paste prompt, multi-row composer — the owner's 2026-12-25 batch, items C/D/E (2026-12-25)

The owner's carried-over implementation prompt (the full context block,
resolved against the repo's own record: items A and B were found already
shipped in v0.13.7/v0.13.8 — the inline action slot and the cancel ask —
verified spec-compliant rather than redone). This session ships the three
new asks in one lane (the Session-13 three-part precedent), all verified
in one QA pass:

1. **C — the cross-block drag** (DECISIONS #97): rows within — and
   between — the transferring and waiting blocks. The park
   (`park_to_queue`) stops a transferring row like a pause (partial data
   kept) through `PauseOrigin::Queue`'s `LandsAs::Queued` rule and lands
   it in the waiting line at the dropped seat; the promote
   (`promote_to_active`) seats a waiting row at the dropped display
   position AND the front of the queue, then nudges the scheduler (a full
   ceiling leaves it "will download next" — never a bypass); the running
   block reorders display-only (`reorder_active`). The insertion edge
   labels both crossings ("Move to queue — pauses download" / "Start
   now"), `dragStatus` keeps the drag's intent against mid-drag races,
   Alt+arrows + the grip + the menu all move rows within their block
   through one live region, and the order persists with the queue.
   §19's waiting-only pins amended; §29/§29b + the Rust
   `cross_block_drag_tests` added (the owner's own X/Z/Y case pinned:
   dropping Y on Z lands X, Y, Z).
2. **D — the paste prompt** (DECISIONS #98): pasting one http(s) link —
   or all-URL multi-line text — outside any editable field and dialog
   opens the non-modal #paste-prompt: the URL preview (or "N links
   detected"), the classification label ("Download link" for extensions
   and known direct-download hosts, plain "Link" otherwise), and the Add
   dialog's own two choices — Download now (started) / Download later
   (the basket) through `add_links(later)`. Everything else silent
   (mixed text, prose, magnet:/ftp: — a future extension, empty
   clipboard); Esc/click-away/× dismiss; no auto-dismiss. The old
   first-URL-opens-composer listener retired; the mock's add_links stub
   became a real creator. §30/§30b added.
3. **E — the multi-row batch composer** (DECISIONS #99): "Add another
   link" + multi-line paste split grow up to 50 rows (the last one
   protected), Enter appends / Shift+Enter submits, per-row submit
   validation (invalid + "Duplicate of row N") blocks until fixed or
   removed, and the batch rides the dialog's existing Download /
   Download-later choice through the one batch lane; one row keeps the
   exact single-file behavior. Two QA-lane finds fixed honestly:
   `novalidate` on the form (native type=url constraint validation
   silently blocked batch submits before the per-row message could
   show) and the live filled-count in the batch summary. §31 added.
4. **QA (qa/cross-block-paste-batch-1/)** — 17 computed-evidence steps
   all green (the park's landing under a pinned ceiling, the promote's
   full-ceiling "will download next" + start-when-free, the X/Z/Y case,
   Alt+arrow + live region, the prompt's appearance/silence/both
   actions, the composer's grow/split/block/submit/remove/protection
   set), 13 PIL-verified captures, two VLM rounds (both PASS; the
   pill-covers-metadata placement on the first row recorded, the stale
   filled-count found and fixed).
5. **Battery green both sides** — build 616 ms, tsc clean, check exit 0
   (26 contract groups incl. the four new §29–§31 groups), extension
   exit 0, cargo **155/0/11** (149 + the six cross-block tests) +
   16/0/0 on the env rebuilt per SETUP-RUST-ENV.md (rustup stable,
   sysroot debs, the CARGO_PROFILE_DEV_DEBUG=0 recipe).

Records: DECISIONS #97/#98/#99, TEST-RESULTS (the session's row),
NEXT-SESSION rewritten ([Unreleased] holding the three entries).

## Inline action slot Session 3 — the owner's cancel ask: the fourth button on every on-going/in-progress row (2026-12-25)

The owner's word arriving on the shipped-and-released v0.13.7 lane:
"I want to add this icon for relevant cases: A cancel button for
on-going and in-progress downloads. then release new version." The
feature half of the directive (the release half follows as Session 3.2;
DECISIONS #95 carries the full record):

1. **The sets** — every on-going / in-progress row gains Cancel as a
   fourth slot button immediately left of More: transferring = Pause,
   Download later, Cancel, More (connecting shares the set); waiting
   in queue = Start now, Download later, Cancel, More; paused in
   queue (user / globalhold / shutdown origins) = Resume, [Download
   later where laterable], Cancel, More. The parked basket rows stay
   Start now + More (not on-going), failed rows stay Retry + More,
   completed rows stay Open file / Show in folder / More.
2. **The path** — Cancel is `data-a="delete"` riding the existing
   act("delete") → askDelete → remove chain the menu's own
   "Cancel download…" entry rides: the "Cancel this download?"
   confirm (stop + delete the partial data) is never bypassed. The
   accessible name and 400ms tooltip read "Cancel <filename>".
3. **The geometry** — the slot widens 118px → 160px (4×34 + 3×8) as
   one lane for every row: shorter sets right-align inside it (More
   stays pinned at the same x), the % column stays pinned at 64px,
   live-rect verified (act 1180–1340, gaps exactly 8px, 16px before
   and after, bar below the buttons, the completed row's More at the
   same 1340).
4. **The contracts** — §13's set assertions, §23's row-geometry
   assertion and §28's whole group updated for the fourth button and
   the 160px lane, plus a new §28(c) covering the cancel ask.
5. **QA (qa/inline-buttons-1/)** — 10 captures, every state's set
   verified live in the DOM, PIL ink counts per button all ≥30, two
   VLM rounds (the 4-button rows in both themes, the cancel tooltip
   above the x with its ring, the dialog, the 2-button basket, the
   completed 3, the narrow-820 floor). The frozen-knob repaint find
   and its settle recipe recorded in the computed evidence.
6. **Battery green both sides** — build 607 ms (bundle
   `main-P-QLvclj.js`), check exit 0 (§28 extended green), extension
   exit 0, cargo 165/0/11 (the no-Rust-change guard) on the rebuilt
   eighth-recycle env (rustup 1.101.0 the same line as the 0.13.7
   cut, the 83-deb sysroot, npm ci).

Files: app/ui/src/main.ts (the actions() sets + the comment),
app/ui/src/styles.css (the 160px lane + the comments),
tools/test_download_dialog.cjs (§13/§23/§28), CHANGELOG [Unreleased]
(the Added entry), qa/inline-buttons-1/ (the evidence pack).

## Inline action slot Session 3.2 — Release 0.13.8 cut on the owner's "then release new version" directive (2026-12-25)

The directive's release half, arriving with the cancel ask shipped and
pushed (`fa71e0f`, [Unreleased] holding the one Added entry) — a
patch-level cut on the 0.13.x line, **v0.13.8** (DECISIONS #96 carries
the full record):

1. **The cut (`2e84579`)** — `scripts/cut-0.13.8.py` (the proven
   lineage): 13 counted replacements, all exact; the fixture
   repositioned one version above the app again (**v0.13.9**);
   CHANGELOG [0.13.8] - 2026-12-25 with the compare-link pair, the one
   Added entry (the cancel button) moved under the dated heading,
   [Unreleased] left empty. Battery green before AND after at the
   identical bundle hash `main-P-QLvclj.js` and cargo 165/0/11 both
   sides; tag `v0.13.8` (lightweight) pushed with the fetch --ff-only
   discipline. The wall re-tested fresh at the tag: 422 — **eighteen
   tags now** (v0.9.9 through v0.13.8).
2. **The Windows installer cross-built out-of-CI** — the whole
   environment rebuilt from zero in the eighth-recycle sandbox, two new
   operational finds recorded (`ln -s` now blocked outright — the
   unsuffixed LLVM tools ride exec shell wrappers; a detached setsid
   bash -c does not inherit ~/.cargo/bin — absolute paths required):
   **SwiftDL_0.13.8_x64-setup.exe, 7,065,941 bytes, sha256
   1060e4f4fc9482475fddad3b76d11dfde5d46215e46b48e26bf6e6f10ba56b16**,
   unsigned like the CI default.
3. **The verification at the 0.13.4+ standard** (`scripts/verify-0.13.8.py`,
   VERDICT PASS) — the payload same-size with exactly the 3-byte
   UNK→NSS patch; 18/18 streams byte-present (399,581 B, +17 vs 0.13.7
   — the cancel UI riding), 16/18 byte-exact paired; the 2 HTMLs
   verified **DOM-equivalent** after normalizing the codegen's own
   re-serialization effects (the html-event-stream method — the stronger
   form of the 0.13.4 token attribution); the extension legs
   byte-identical/identical with 0.13.8 manifests; every compiled
   literal present, harshsinghsv absent.
4. **Published live** — release 496820067 (2026-12-25T01:55:48Z UTC),
   4 assets, three-way digest agreement on every asset, the create-or-get
   REST discipline honored, the uploads on the
   uploads.github.com host. Public re-verification: the unauthenticated
   download 200 / 7,065,941 B / the same sha; the public SHA256SUMS.txt
   matching; **`releases/latest` → v0.13.8**. The macOS/Linux installers
   honestly pending the eighteen-tag wall; the release note carries the
   honest note updated to eighteen tags.

Records: TEST-RESULTS "Inline action slot Session 3.2", DECISIONS #96,
NEXT-SESSION rewritten. Engine crate and every identifier untouched.

## Inline action slot Session 2 — Release 0.13.7 cut on the owner's "Push commit release the new version" directive (2026-12-25)

The owner's directive arriving with the inline-action-slot work shipped
and pushed (`534eed5` + the records `d79453d` — the fetch showed the
remote already synced there, so the push ask was the cut to follow) and
[Unreleased] holding the session's one entry ready: a patch-level cut on
the 0.13.x line, **v0.13.7** (DECISIONS #94 carries the full record).

1. **Sandbox recovery first** — the seventh full recycle: no cargo, no
   sysroot, no cross toolchain. The clone itself survived (the first
   recycle to leave the tree standing — only its remote-tracking refs
   were stale), the fetch re-syncing it; the environment rebuilt per
   SETUP-RUST-ENV.md (rustup stable **1.101.0** — the fresh line at this
   recycle, a bump from the 1.100.1 of every prior session, recorded as
   the honest delta; the 83-deb sysroot, gtk OK / webkit OK / alsa OK,
   `libdbus-1.a` removed, npm ci clean); the token out-of-repo at
   `/home/z/my-project/.github-token` (never echoed, never committed).
   The battery run fresh at the pre-cut head: build 631 ms (bundle
   `main-CoYWxcjl.js`), check green incl. §28, extension exit 0, cargo
   **165/0/11** — the standing record reproduced.
2. **The cut (`02c4f2f`)** — `scripts/cut-0.13.7.py` (the 0.13.5/0.13.6
   lineage rebuilt from the docs): 13 counted replacements — the version
   strings across the five places, the fixture repositioned one version
   above the app again (**v0.13.8**), CHANGELOG [0.13.7] - 2026-12-25
   with the compare-link pair, [Unreleased] left empty. Battery green at
   the cut state with the identical bundle hash; tag `v0.13.7`
   (lightweight) pushed with fetch --ff-only discipline. The wall
   re-tested fresh at the tag: 422 — **seventeen tags** now.
3. **The Windows installer cross-built out-of-CI the 0.13.6 way** —
   LLVM 20.1.8 walked by URL (https + -L; plain http 301s now), the
   clang-cl wrapper + unsuffixed symlinks, xwin 0.10.0 splat pinned
   SDK 10.0.26100 / CRT 14.44.17.14, NSIS 3.11-1 through nsis-common
   (the trixie nsis deb is binary-only now — a new find), 7zip 25.01
   (the /usr/bin wrapper execing the real binary), the pcstub, the
   smoke test PASS, the cold 436-crate graph in 10m 45s:
   **SwiftDL_0.13.7_x64-setup.exe 7,066,934 B PE32 GUI NSIS**, sha256
   f0d07182ce174fc688adfa535721991fd40f0218f231679c66bfd4f24bbe7fd6.
4. **The verification at the 0.13.4+ standard** — payload same-size
   with exactly the 3-byte UNK → NSS patch; 16/18 dist streams
   byte-exact + paired, 18/18 byte-present (399,564 B, +594 vs 0.13.6
   — the inline-action-slot UI riding); the 2 HTMLs' divergences
   attributed to the codegen's own transform; the extension legs
   byte-identical/identical with 0.13.7 manifests; the compiled
   literals all present, harshsinghsv absent.
5. **Published live** — release 496534598 (2026-12-24T19:34:32Z UTC =
   2026-12-25 local), 4 assets, SHA256SUMS from API re-downloads with
   three-way digest agreement, the create-or-get REST discipline
   honored, the public download re-verified unauthenticated (200,
   same sha) and **`releases/latest` → v0.13.7**. The macOS/Linux
   installers honestly pending the seventeen-tag wall; the release
   note carries the honest pending-platforms note.

Records: TEST-RESULTS "Inline action slot Session 2", PROGRESS (this
entry), DECISIONS #94, NEXT-SESSION rewritten. Engine crate and every
identifier untouched.

## Session — the inline action slot: the floating pill retired (2026-12-25)

The owner's directive with the full spec: remove the floating action pill
from the download row entirely (code included) and put a fixed-width
action slot inside the row, immediately left of the percentage column —
big 34px buttons, the % never covered, zero layout shift on hover, long
names ellipsizing before the slot, all states/views, tooltips with a
~400ms delay, filename-bearing accessible names, keyboard reach (Tab into
the buttons, Enter/Space native, Menu/Shift+F10 opening More), and no
overlap at the minimum window width in both themes. DECISIONS #93 carries
the full record; the essence:

1. **The one geometry** (styles.css): `34px minmax(0,1fr) 118px 64px`
   with column-gap 12 and the 16px right padding — the tile, the
   flexing name (min-width 0 + the r-lines overflow clip), the 118px
   slot (3 × 34px r9 buttons, 8px gaps, right-aligned so More stays
   pinned), the pinned 64px % column (4px margins on r-lines/rpct make
   the before/after slot gaps read 16px). Completed and unknown-size
   rows keep the reserved empty % column (the :empty collapse retired);
   the with-bar rows share the base geometry (the 100px gutter column
   and the ≤920px covering override retired with the pill); the bar
   spans all four columns below the slot; 46px/62px heights unchanged
   (no hover growth anywhere).
2. **The state sets** (main.ts actions()): the owner's table verbatim
   for the app's states — Connecting/Downloading Pause+Later+More,
   Paused Resume+Later+More, Waiting Start now+Later+More, In Download
   later Start now+More, Failed Retry+More (the table's Later is
   honestly dropped: move_to_later refuses errors by the Session 8
   contract), Completed Open+Folder+More. "Completed, file missing"
   is unrenderable (no file-existence signal in the item model) —
   both deviations recorded in #93. Start now = download_next for
   waiting, resume for basket rows; laterable() grows the waiting rows
   so the menu agrees with the slot; the eta line compacts to "(7s)"
   for the pinned 64px column.
3. **The behaviors**: reveal on row hover / focus-within / the open
   More menu (.menu-open, cleared on close and on outside-mousedown);
   the ≤100ms opacity fade with no slide, reduced-motion none; the
   #tip layer — the accessible name (verb + filename) after a 400ms
   dwell, above the button, clamped, pointer-inert; Menu/Shift+F10 on
   a focused button opens the anchored More menu (the keyboard-synthetic
   contextmenu at (0,0) skipped); failures keep surfacing through
   call()'s error toasts.
4. **Battery**: `npm run build` green (tsc + vite),
   `npm run check` green (the filetypes + download-dialog suites, 28/28
   contract sections incl. the new §28 group; §13/§20/§22/§23's
   old pill pins flipped honestly, never silently), extension
   `node tools/test_extension.cjs` exit 0. No Rust touched — cargo
   not runnable in this recycled sandbox (no toolchain), and the change
   is app/ui alone.
5. **Visual QA** (qa/inline-buttons-0/): live-DOM geometry measured
   (row right 1432, % box 1356–1416, padding-right 16, More right
   1340, gaps 16/16, buttons 34×34 at 8px gaps — the computed
   JSON); the state sets verified across the mock's knobs (default /
   scheduled / laterset / countdown); the Menu-key → menu-open →
   Esc-focus-return round trip; the tooltip text after the dwell;
   Start now's "Will download next" toast; a queued row's move-to-
   later landing in the basket with its set flipping to Start now +
   More; 6 captures + 2 VLM rounds (buttons and % cleanly separated,
   no overlap, ellipsis where truncated); the 820px-with-inspector
   extreme verified overlap-free at list width 292px with the name
   fully ellipsized — the honest cost of the pinned slot geometry
   (#93 (a)).

## Network graph Session 6.2 — Release 0.13.6 cut on the owner's "Release this new version" (2026-12-24)

The owner's "Release this new version and wrap up this session" with
Session 6's owner-fixes pass shipped and recorded (`f32acf4` + the
records `4a317eb`) and [Unreleased] holding the pass's three entries —
a patch-level cut on the 0.13.x line: **v0.13.6** (DECISIONS #92
carries the full record).

1. **Sandbox recovery first** — the sixth full recycle: no cargo, no
   sysroot, no node_modules, no clone (/tmp's old clone had even lost
   its .git). The repo re-cloned from the remote truth and verified at
   exactly the Session-6 records head `4a317eb` on the fix `f32acf4`
   on the release-records `eb9f35b`; the environment rebuilt per
   SETUP-RUST-ENV.md (rustup stable 1.100.1, the 83-deb sysroot, gtk
   OK / webkit OK / alsa OK, `libdbus-1.a` removed, npm ci clean); the
   token out-of-repo at `/home/z/my-project/.github-token` (never
   echoed, never committed).
2. **Battery BEFORE** at `4a317eb` (the pristine tree): vite build
   green (608 ms, bundle `main-DIeb3dBu.js`), npm run check exit 0
   (every contract group green incl. the §27 owner-superseded pins),
   `node tools/test_extension.cjs` exit 0, cargo **165/0/11** — the
   standing record reproduced fresh.
3. **The cut** (`3e3141a`, scripts/cut-0.13.6.py): the version strings
   0.13.5 → 0.13.6 across the five places (workspace Cargo.toml, the
   three swiftdl-* Cargo.lock blocks, tauri.conf.json,
   extension/manifest.json), the release_json_maps_to_the_update
   fixture repositioned one version above the app again (**v0.13.7** —
   the position the 0.13.5 cut pre-set for its successor), CHANGELOG
   **[0.13.6] - 2026-12-24** with the compare-link pair — the three
   [Unreleased] entries moved under the dated heading, [Unreleased]
   left empty. 14 counted replacements, all exact, the residual guard
   clean.
4. **Battery AFTER** at the cut state: **identical** — vite 608 ms with
   the identical bundle hash `main-DIeb3dBu.js` (no frontend source
   changed at the cut), check exit 0, extension exit 0, cargo
   **165/0/11**; the repositioned fixture (**v0.13.7**) green on the
   first pass. Commit `3e3141a`, tag `v0.13.6` (lightweight, exactly
   like v0.13.5/v0.13.4), pushed with `git fetch --ff-only` discipline,
   tree clean and synced.
5. **The wall re-tested fresh at the tag:** the v0.13.6
   workflow_dispatch returned the same 422 "Actions has been disabled
   for this repository" — the wall now spans **sixteen tags** (v0.9.9
   through v0.13.6).
6. **The Windows installer cross-built out-of-CI the 0.13.5 way** (the
   whole toolchain rebuilt from zero after the recycle): rustup
   1.100.1 + `rustup target add x86_64-pc-windows-msvc` (the fresh
   minimal profile carries no rust-std for the target — new find), the
   83-deb sysroot, apt.llvm.org trixie **LLVM 20.1.8** walked by URL,
   the fresh **xwin 0.10.0** splat at SDK 10.0.26100 / CRT
   14.44.17.14 (the windows.h case-collision symlink verified), the
   Debian **NSIS 3.11-1** tree through NSISDIR/NSIS_PATH (makensis at
   its root — and **NSISDIR must ride even for `makensis -VERSION`**,
   re-confirmed live on the bare call), the Debian **7zip 25.01** real
   binary by absolute path, the pcstub under all three appindicator
   names; the toolchain smoke-tested first (clang-cl compiled
   windows.h, lld-link linked a **PE32+ x64 exe**); the stale
   target/debug (2.0 GB) wiped for disk and the windows target COLD;
   the frontend built fresh inside the same detached chain (the bundle
   hash identical to the battery's — no drift). **The cold 436-crate
   release graph compiled in 11m 0s** + NSIS: **SwiftDL_0.13.6_x64-setup.exe,
   7,102,158 bytes PE32 GUI NSIS (+2,049 vs 0.13.5 — the Session-6
   graph fixes riding), sha256
   eb64a0a52114294a23145749bfee2a1e079e387ab1c62d4f5ec6bb97c0340921**,
   unsigned like the CI default.
7. **The embedded frontend verified at the 0.13.4 standard before
   publish** (the verify tooling riding from the cut session, the
   HTML attribution pass extended to attribute every token divergence
   mechanically): **16/18 byte-exact + OUT_DIR-paired** (incl. the
   shipped bundle IS the battery's bundle — `main-DIeb3dBu.js`),
   **18/18 streams byte-present — 398,970 bytes (+42 vs 0.13.5)**, the
   2 HTMLs decompressed to the exactly-attributed codegen transform
   (doctype case, self-closing expansion + whitespace-before-`>`
   collapse, bare attrs 28/28), **no script injected**; the payload vs
   the built exe the same size (25,168,384) with exactly the 3-byte
   UNK → NSS `__TAURI_BUNDLE_TYPE_VAR` patch. The extension legs
   verified inside the installer (chromium leg byte-identical to the
   tag source, firefox-leg sources identical, both manifests 0.13.6,
   MIME_EXT, the Torrents group); the compiled literals verified
   (0.13.6, com.swiftdl.app, both assadigit/swiftdl URLs, update-progress,
   .part, move_to_later, the shutdown warning; harshsinghsv absent).
8. **Published live (latest, release 496171296, 2026-12-24T13:47:14Z),
   4 assets** — the exe + the extension zip (47,635 B) + the firefox
   xpi (47,394 B) + SHA256SUMS.txt (269 B), the packaging built from
   the tag source exactly as the extension job would (git archive
   v0.13.6; the xpi through the workflow's own jq transform),
   SHA256SUMS assembled exactly as the checksums job would from the
   API-re-downloaded assets (octet-stream Accept alone plus -L; local,
   re-download and GitHub-reported digests all agree, three-way); the
   create-or-get discipline applied at the REST layer (GET by tag →
   404 → POST draft → upload → publish), no parallel drafts; the
   upload riding the **uploads.github.com host** (the api.github.com
   asset-upload form 404'd on the fresh draft — new operational find).
   The unauthenticated public download re-verified: **200, 7,102,158
   bytes, the same sha256**, and the public SHA256SUMS.txt matches the
   public exe. The macOS/Linux installers stay honestly pending the
   sixteen-tag wall; the release note carries the honest
   pending-platforms note updated to the sixteen tags. Records:
   TEST-RESULTS "Network graph Session 6.2", PROGRESS this section,
   VLM-RESULTS none (no pixels changed at the cut — no VLM round;
   Session 6's PIL-measured evidence covers the shipped UI, the
   identical bundle hash before/after the cut the proof), NEXT-SESSION
   rewritten (the fixture now pre-sets v0.13.7, [Unreleased] empty,
   the wall at sixteen tags); `docs: record Release 0.13.6 (Session
   6.2)`. Engine crate and every identifier untouched.

## Network graph Session 6 — the owner's graph visibility fixes (2026-12-24)

The owner's three complaints against the shipped Speed graphs, with the
owner's own capture attached as the before baseline: the faded gradient
too low to see, the top axis label ("10.00 mb") partly out of the
viewport, and the graph's height too low. No "release it" word — a fix
session; the three entries ride CHANGELOG [Unreleased] for the next cut
(DECISIONS #91 carries the full record).

1. **Sandbox recovery first** — the fifth full recycle: no cargo, no
   sysroot, no node_modules, no clone. The repo re-cloned from the
   remote truth and verified at exactly the release-records head
   `eb9f35b` on the v0.13.5 chore `a49e6c6`; the environment rebuilt per
   SETUP-RUST-ENV.md (rustup stable minimal, the sysroot debs, gtk OK /
   webkit OK / alsa OK, `libdbus-1.a` removed, npm ci clean); the token
   out-of-repo at `/home/z/my-project/.github-token` (never echoed,
   never committed).
2. **Battery BEFORE** at `eb9f35b` (the pristine tree): vite build green
   (637 ms), npm run check exit 0 (every contract group green incl.
   §27), `node tools/test_extension.cjs` exit 0, cargo **165/0/11** —
   the standing record reproduced fresh.
3. **The three fixes** (app/ui alone + the two §27 pin updates in
   tools/test_download_dialog.cjs): the gradient stops raised on BOTH
   charts with a mid stop at half the top alpha (details 35%/18%, card
   light 33%/dark 28% — DECISIONS #88's dark-more-transparent divergence
   kept); the details plot top 4 → 12 so the middle-baseline 11.5px top
   tick label sits fully inside the canvas; `#ins-graph` 56 → 84px,
   `#net-graph` 34 → 44px. chart.ts's comments updated for the new plot
   band; the pure functions untouched.
4. **Battery AFTER** at the fix state: identical — build+check green
   (the updated §27 group stating the owner-raised footprint), extension
   exit 0, cargo **165/0/11** (no Rust file changed).
5. **Visual QA** (`qa/network-graph-owner-fixes/` — 4 full captures + 5
   crops + the owner's before capture + probes log + computed JSON):
   PIL metrics — top-edge local-contrast 0.0 in both themes (no label
   ink at the canvas edge); plot-band green fraction 7.3% (the owner's
   before) → **25.7% dark / 38.9% light** (details) and 37.4% / 65.7%
   (card); live DOM clientHeight 84/44; the hover probe (dispatched
   PointerEvent) renders the crosshair + tooltip inside the taller
   plot. The QA script rides scripts/qa-graph-verify.py out-of-repo.

## Session 5.2 — Release 0.13.5 cut on the owner's "release it" directive (2026-12-24)

The network-graph lane's release — the lane COMPLETE with Sessions 0–5
shipped and verified — as **v0.13.5** (the patch line continued). The
cut at `a49e6c6`: the version strings 0.13.4 → 0.13.5 across the five
places, the fixture repositioned to **v0.13.6**, and CHANGELOG
[0.13.5] - 2026-12-24 with the compare-link pair (the three [Unreleased]
entries moved under the dated heading, [Unreleased] left empty as the
0.13.3 cut had left it). The battery green before AND after,
identical counts, fresh in a fully-recycled sandbox (rustup 1.100.1,
the 83-deb sysroot): vite 574 ms pre-cut / 627 ms at the cut state with
the **identical bundle hash `main-CaCA3Dis.js`** (no frontend source
changed at the cut), npm check exit 0 with every contract group green
incl. §27 "Sessions 1–4", the extension harness exit 0, cargo
**165/0/11** both sides — the repositioned fixture green on the first
pass. The wall re-tested fresh at the tag: the same 422 — **fifteen
tags now** (v0.9.9 through v0.13.5). The Windows installer cross-built
out-of-CI the 0.13.4 way with the whole environment rebuilt from zero
(rustup 1.100.1, apt.llvm.org trixie LLVM 20.1.8, the fresh xwin 0.10.0
splat at SDK 10.0.26100 / CRT 14.44.17.14 with the windows.h
case-collision symlink verified, the Debian NSIS 3.11-1 tree through
the NSISDIR/NSIS_PATH Windows-layout tree with makensis at its root,
the Debian 7zip 25.01 real binary by absolute path, the pcstub under
all three appindicator names; the toolchain smoke-tested first —
clang-cl compiled windows.h, lld-link linked a PE32+ x64 exe; one new
find recorded: xwin 0.10.0's flags moved before the subcommand, splat
takes `--output`): the cold 436-crate release graph at
CARGO_BUILD_JOBS=1 ran **10m 58s** + NSIS — **SwiftDL_0.13.5_x64-setup.exe,
7,100,109 bytes, sha256
b4b59a463a4c16fe07d40decec6a977300e54eb1c1f64c9fd6591eb452f4c890**
(+2,577 vs 0.13.4 — the network-graph UI riding), verified at the
0.13.4 standard with the tooling rebuilt as `scripts/verify-0.13.5/`
(16/18 embedded streams reproduced byte-exact with the codegen's own
brotli call and paired against the codegen's own OUT_DIR streams, the
2 HTMLs decompressed to an exactly-attributed serialization delta —
doctype case, bare attrs → attr="", self-closing expansion, whitespace
collapse, the trailing newline dropped, no script injected — 18/18
byte-present in the shipped payload, 398,928 bytes of streams +2,142
vs 0.13.4; the shipped payload differing from the built exe at exactly
the 3-byte UNK → NSS bundler patch; the extension legs 13+12 identical,
both manifests 0.13.5; the compiled literals incl. the full frontend
set) and **published live (latest, release 495422749, 4 assets, the
public download re-verified byte-identical, the public SHA256SUMS.txt
matching the public exe)**. Full record: DECISIONS #90, TEST-RESULTS
"Network graph Session 5.2" (no pixels changed at the cut — no VLM
round), NEXT-SESSION rewritten (the fixture pre-sets v0.13.6,
[Unreleased] empty, the wall at fifteen tags).

## Network graph Session 5 — the lane's integration/perf/visual QA close-out (2026-12-24)

The pack's Session 5 (IMPLEMENTATION_PLAN + TEST_AND_ACCEPTANCE): the
full verification pass over BOTH finished charts — **zero code changes**
(the lane's Sessions 1–4 shipped the code; this session verified it and
shipped only records), zero Rust, zero extension. The sandbox had FULLY
recycled a third time — no cargo, no sysroot, no node_modules, no /tmp,
no repo clone, no token file — so recovery ran first: the fine-grained
token restored out-of-repo (gitignored, never echoed, never committed),
the repo re-cloned from the remote truth and verified at exactly the
Session-4 head `5fafaf8` (the remote tip), then rustup + the sysroot +
npm ci rebuilt per SETUP-RUST-ENV.md (gtk OK / webkit OK / alsa OK,
`libdbus-1.a` removed) and the QA tooling recreated from NEXT-SESSION's
operational notes (session5-capture.sh + session5-crops.py +
session5-vlm.sh; agent-browser eval's double-encoded JSON parsed twice
as always). The battery ran green on BOTH sides of the QA with the
identical bundle hash `main-CaCA3Dis.js` before and after — the honest
no-source-change proof — cargo **165/0/11** exactly (149/0/11 +
16/0/0), extension tests exit 0, check exit 0 (12 contract groups
including the §27 "Sessions 1–4" group, which no QA-only session flips).

The TEST_AND_ACCEPTANCE edge-case matrix ran **end to end on the live
mock** into `qa/network-graph-session-5/` (23 captures + the probes
log + the computed JSON + 20 crops, all 1440×900): no-active-downloads
(`?queue=idle`, honest flat line both themes), active stable with
multiple concurrent downloads (aggregate 32.6 MB/s vs the selected
item's own 10.5 MB/s — the #84 scopes hold), paused (aggregate
zero-push within one tick; +62 s the Speed section settles to its
hidden quiet state — never fabricated samples), completed and failed
items (quiet sections, no samples fabricated), very low KB/s speeds
(the card's own limit chip → 256 KiB/s: 248–251 KB/s aggregate, KB/s
ticks on both charts), the short startup boot state, **the spike cycle
on the deterministic `?video` harness** (79.7 KB/s → burst → 10.7 MB/s
Peak with immediate scale expansion and no clipping → the fall holding
the expanded top through the ×2.5 hysteresis → +62 s the peak ages out
and the ladder contracts back to KB/s — the scale policy proven
numerically end to end, Peak 79.7 KB/s → 10.7 MB/s → 10.7 MB/s →
383 KB/s), irregular sample cadence (video steps at ~0.15 s / 5 s /
12 s / 13 s / 30 s gaps — positions by elapsed time, never evenly
spaced fakes), the long telemetry gap, the resize matrix (1200×800 /
1680×1050: footprints preserved 192×34 + 319×56, no stale canvases),
theme switching mid-session with both charts live (light→dark→light,
token tables flipping in the probes), the hover edges (crosshair at
the exact sample columns 258/256/312, the tooltip flipping inside the
plot at the right edge, pointer-leave dismissal, the nearest-real-
sample policy honestly selecting the window's first sample — a real
zero reading the app's em-dash), and reduced motion (emulated, hover
layer instant, CSS guards holding).

The engineering checks: **bounded storage** (§27's model tests assert
the time-bounded retention on both histories; the runtime read is a
flat heap plateau 5.5→5.1→5.0→5.2→4.8→5.1 MB over a 100 s live run,
`canvases:1` throughout) and **no duplicate listeners** (the page
instrumented, then a 5-selection rebuild storm: exactly 16
registrations = 4 fresh canvas builds × 4 listeners, the same-key
re-selection adding zero — the listeners die with each replaced
canvas). The visual pass: the card-region means against the Session-4
captures (idle light +0.09, idle dark −0.05, active dark −0.56, active
light +2.05 with different live digits in the band), page-wide means
within 0.8, and the full-page VLM regression round reading nav, rows,
toolbar, footer and card position unchanged against BOTH the original
screenshot and the Session-4 capture. Twelve VLM rounds total (the
concept round's first 4-image pass misread the image roles — kept
verbatim as a FAIL — and was re-run as two focused role-labeled rounds
that confirm the concept language at the app's real scale, plus the
dedicated peak-ring round proving the mid-window ring the
endpoint-peak captures honestly suppress). One operational trap
recorded for the next session: agent-browser's hardware-level mouse
events do not land on the app's handlers in this headless build —
selection and clicks ride the sanctioned dispatched
MouseEvent/PointerEvent with real client coordinates.

**The network-graph lane is COMPLETE** — the pack's five sessions all
shipped and verified. Records: TEST-RESULTS / VLM-RESULTS "Network
graph Session 5", DECISIONS #89, CHANGELOG [Unreleased] consolidated
into the lane's closing shape, NEXT-SESSION rewritten for the
post-lane state (the next owner word is "release it" — the
`release_json_maps_to_the_update` fixture sits at v0.13.5, one version
above the app).

## Network graph Session 4 — the compact Network card and theme polish (2026-12-24)

The pack's Session 4 (IMPLEMENTATION_PLAN + SPEC §8 + DESIGN_STANDARDS
§8): the compact card's chart joins the details Speed graph's language
without the analytical density, all app/ui (zero Rust, zero extension —
cargo 165/0/11 unchanged; the sandbox had recycled again — rustup
1.100.1, the sysroot, npm ci rebuilt per SETUP-RUST-ENV.md before the
baseline battery, and the Session-3 QA tooling recreated from
NEXT-SESSION's operational notes as session4-capture.sh +
session4-crops.py + session4-vlm.sh). main.ts's compact branch of
areaChart rewritten: the card receives the aggregate's stamped Samples +
the draw-time now (the bare-number index-spaced path retired — X maps
over the moving window exactly like speedChart, so a short history
honestly occupies its true span near Now instead of stretching across
the card) and HISTORY — the 120-slot x-slot cap the Sessions 1–3
records left as the compact path's own — is retired outright with it
(the identifier gone; retention stays time-bounded on the model). The
line is straight polyline segments (the midpoint-bezier smoothing
retired), 2px --accent — the large chart's exact weight and character —
and the gradient fill rides the large chart's geometry from the same
language (the Sessions 1–3 fill inconsistency resolved; the per-call
`fill` option folded away, the §27 pin flipped honestly). Themes tuned
independently per the owner's note: the light stop at the shared 25%,
the dark one at ≈18% (`accent+"2E"`) — graphite clarity over muddy
blocks, the one deliberate divergence from the details chart's stop,
recorded and VLM-read clean. The structure hint: a subtle baseline (the
0 division) + one faint mid-plot hint, --border hairlines on the
half-pixel, GEOMETRIC so they never slide when the card's recent-window
scale floats; NO axes, NO tick labels, no canvas text at all, the
canvas keeping aria-hidden and gaining no hover layer (the Session-3
net-pair regression baseline preserved — proven under an active details
hover). The endpoint marker: the halo-disc + dot at the card's small
scale on the NEWEST REAL sample, never at idle. The honest idle flat
line kept exactly (Session 6's treatment) plus the QA-found half-pixel
translate so the 1px stroke lands on one clean row over the baseline.
The card's own recent-window y policy stays (the ladder remains the
details graph's), the aggregate scope #84 locked untouched, the idle
zero-push and hiddenDirty patterns unchanged, 192×34 preserved in every
probe. §27 grew the (m) block (ten source pins) and flipped four pins
honestly. Battery on BOTH sides: before (Session 3's pushed `207ecb9`)
build 624 ms, check exit 0 (27 groups), extension 0, cargo 165/0/11;
after — build 600/584 ms, check exit 0 (the §27 line now Sessions 1–4),
extension 0, cargo 165/0/11. QA (qa/network-graph-session-4/): six
captures + the probes log + the computed JSON (the dot present in all
four active captures and absent at idle; zero label pixels; zero
crosshair columns; hairline rows 17/31 everywhere; the card-region
means against Session 3 all within 0.3) + six VLM rounds (light
structural, dark clarity, the two-charts pair compare, the hover-leak
regression, the idle pair, the boot short-history read — all clean, the
dark fill read as "a very low-opacity green wash" not a muddy block).
CHANGELOG [Unreleased] grew the compact-card entry. DECISIONS #88.
Remaining: pack Session 5 (the integration/perf/visual QA pass closing
the lane).

## Network graph Session 3 — the hover inspection and the keyboard path (2026-12-24)

The pack's Session 3 (IMPLEMENTATION_PLAN + SPEC §7): the details Speed
graph's values become inspectable, all app/ui (zero Rust, zero extension
— cargo 165/0/11 unchanged). The pure hover policy grew in
`app/ui/src/chart.ts` (nearestSample — the NEAREST REAL SAMPLE BY TIME
inside the windowSamples view, ties to the earlier sample, −1 on empty,
never an interpolated midpoint; stepSample — the keyboard's clamped
stepping through the window's own samples, re-entering at the live end;
tooltipX — the box centered on the sample, clamped to the PLOT's own
band [left, right] so it never sits over the y-label gutter and never
past the plot's right edge; tooltipY — above the point when it fits,
below when above does not, clamped into the plot band otherwise — the
Sample type imported type-only, purity kept). main.ts: the selection
`insHover { t, by: pointer|keys }` rides the sample's OWN STAMP — never
an index — so it stays stable while the window moves under the pointer
and retires honestly when the sample ages out (renderInspector prunes a
held stamp that left the window; a retarget resets it); `insGeom` is the
draw's own published geometry so the pointer handler resolves X → time
through the same mapping that drew; `insPointerMove` redraws ONLY when
the selection changes (jitter + rerender-spam guard) and pointer-leave
dismisses; the keyboard path (`insKeyDown`/`insBlur`) rides the same
policy on the focusable canvas — tabindex=0 + role="img" + a
diff-guarded aria-label (INS_ARIA_BASE + the inspection read; the Peak
label and the current speed stay the non-hover truth) — with ESCAPE
LAYERING (stopPropagation: the app's document-level Escape closes the
panel by design; clearing the crosshair must not lose the panel — the
QA round found it, the fix keeps a no-selection Escape falling through
to Close untouched); the four listeners attach exactly once per panel
build (the retarget replaces the element — no duplicates can
accumulate). speedChart's hover layer draws on the render loop's own
canvas: the thin crosshair (the --border-2 family, half-pixel, full
plot height), the compact tooltip (the exact speed on the app's own
speed() + the sample's own arrival stamp as an HH:MM:SS wall clock, on
the --elev surface with a hairline --border-2 border and ONE restrained
elevation shadow — rgba(0,0,0,.28), blur 5, offset 2 — SPEC §9's dark
separation), and the selected point ON TOP (the endpoint's own
halo-disc + dot, reading through even under the box);
prefers-reduced-motion respected by construction — no transition or
animation exists anywhere in the layer (pinned as the honest absence).
styles.css: the crosshair cursor + the focus-visible ring (§21's
carve-out). §27 grew the (h3) runtime section (the nearest/step/
placement policies, edge cases: the one-sample window, mid-gap picks,
boundary samples, the flip and clamp invariants) + the (j)/(k) source
pins, flipping honestly: the canvas's aria-hidden → the focusable
markup (THIS canvas only — #net-graph keeps the convention), the
panel-clear pin extended with the hover reset, the Escape pin on the
layering. The battery on BOTH sides of the change (the sandbox had
fully recycled — rustup 1.100.1, the sysroot, npm ci rebuilt per
SETUP-RUST-ENV.md first): before (Session 2's pushed 876cf82) vite 582
ms / 14 modules, check exit 0 (27 groups), extension 0, cargo 165/0/11;
after — vite 624 ms / 14 modules, check exit 0 (the §27 log line now
Sessions 1–3), extension 0, cargo 165/0/11 (no Rust file changed, the
guard held). QA (qa/network-graph-session-3/): the eight captures
(hover left/center/right + the pointer-leave dismissal + the 6×Arrow
keyboard step + the dark hover + the idle pair, 1440×900) + the probes
log (the honest aging at the extreme left edge — the boundary sample
selected then retired ~1 s later; the 4 s stability probe reading the
SAME stamp twice while the window moved; the Escape probe with
panelHidden:false; the 65 s hold retiring by aging; the tokens) + the
computed JSON (PIL: the crosshair column at the exact sample x in
every capture — 90/155/300/302/158, a ≥10-run of the exact --border-2
color; the tooltip box present in every hover capture and clamped to
the plot band — left x0=68 off the gutter, right x1=312 inside the
plot edge; the dismissed capture carrying NEITHER; the 3 y-tick rows
regression; the idle means 244.2/43.9 exactly) + six VLM rounds (the
light structural — crosshair + "9.39 MB/s · 18:47:28" matching the
probe, dot+halo, elevation shadow, no label overlap; the left/right
edge pair — both inside, the gutter clear, the right hover's box
"flipped sides so it fits near the right edge"; the dark read — clear
separation, all elements, no neon; the keyboard read — the same
inspection layer, identical styling, only the position differs; the
net-pair regression — no crosshair/tooltip/axes leaked into the
compact card, the line + fill unchanged; the idle pair — no inspector,
no hover). The QA pass itself drove three refinements honestly: the
Escape layering fix, the tooltip's plot-band clamp (the first left-edge
crop sat over the y-gutter), and the elevation shadow (the dark read's
weak separation). CHANGELOG [Unreleased] grew the hover-inspection
entry. DECISIONS #87. Remaining: pack Sessions 4–5 (Session 4 next —
the compact card in the same visual language).

## Network graph Session 2 — the large chart's structure and axes (2026-12-24)

The pack's Session 2 (IMPLEMENTATION_PLAN): the details Speed graph
becomes a labeled chart, all app/ui (zero Rust, zero extension — cargo
165/0/11 unchanged). The new pure policy module `app/ui/src/chart.ts`
(the rounded-top LADDER over the app's own binary 1024 unit tiers —
the 1/2/2.5/5 mantissas and their ×10 multiples, so every tick labels
in the app's own speed() units; HEADROOM 1.06; CONTRACT 2.5
hysteresis; the zero-safe 2 KB/s floor; ladderCeil / niceTop / yTicks /
X_TICKS_MS — no clock, no DOM, no canvas, the §21 idiom) and
`speedChart()` in main.ts grown out of the dead `grid` seam the audit
mapped: the preserved 319×56 footprint pays for a left y gutter + a
bottom x strip, X is time-mapped over the moving window
(windowSamples + the draw-time now — a sample lands where its own
stamp puts it), hairline --border gridlines at the three tick
divisions + the vertical time guides, --muted labels riding speed()
itself, the straight-segment line, the net card's exact gradient fill
under it, a live endpoint dot on the newest sample, and a restrained
open ring on the visible-window peak (suppressed when the peak IS the
endpoint — never a doubled marker, never a second on-chart value
label). The y-scale state insTop resets when the panel re-targets.
The old bare-numbers line-only call is honestly superseded:
areaChart($("ins-graph"), win, { axes: true, fill: true, now }); the
compact card's path is untouched until Session 4. §27 grew the (h2)
runtime section (the policy: the ladder's idempotence, the
expansion/hold/contraction/expansion sequence, the swept headroom
invariant, zero-safety, the tick rows) + the source pins (the imports,
the axes call, the aria-hidden canvas — #net-graph's convention, the
insTop resets, chart.ts's purity). The battery: vite 672 ms, 14
modules; check exit 0 (27 groups, the log line now Sessions 1–2);
extension harness exit 0; cargo 165/0/11. QA
(qa/network-graph-session-2/): the four captures (main light + dark,
the inspector open on ubuntu-26.04 via mousedown, dark reloaded then
setTheme; the idle pair) + the computed JSONs (319×56 / 192×34
preserved, the section visible, Peak 13.4/12.6 MB/s; PIL: 3 grid
rows, both label regions populated, the compact line present) + five
VLM rounds (the light + dark structural reads — full structure, no
collisions, labels fully rendered; the concept-03 compare — every
element carried, "nothing reads as cluttered or off-style"; the
net-pair regression — unchanged line + faint fill, no axes; the idle
pair — no inspector on the right, the dark capture's update banner
honestly explaining its accent pixels). CHANGELOG [Unreleased] grew
the labeled-chart entry. DECISIONS #86. Operational honesty: the
session's agent context ran out mid-implementation — the resumed run
flipped the one stale §27 pin, ran the whole battery green across the
complete change set (Session 1's pushed commit the verified
before-state), and produced the QA pass. Remaining: pack Sessions 3–5
(Session 3 next — hover inspection).

## Network graph Session 1 — the data model and rolling history (2026-12-24)

The pack's Session 1 (IMPLEMENTATION_PLAN): the sample model and the
true rolling window, all app/ui. The new pure module
`app/ui/src/history.ts` (Sample {t, v}; WINDOW_MS 60 s + BUFFER_MS 2 s
→ RETAIN_MS 62 s; pushSample / pruneSamples / windowSamples /
windowPeak; the clock injectable — ingest owns the stamping) and
main.ts wired through it: ingest() stamps one Date.now() per event
(the downloads event is the 500 ms tick; the source sends no sample
times), both histories (per-item speedHist + the aggregate totalHist)
moved off the 120-count onto time-bounded retention, the inspector
ages the selected item's history on read so a paused download's
window truly advances (the Speed section settles to the honest quiet
state after ~62 s — never a stale curve, never fabricated zeros), the
Peak label reads the visible-window peak, the idle zero-push and
hiddenDirty patterns ride the model unchanged, and fully-aged entries
for gone items leave the map (bounded memory). The scopes DECISIONS
#84 locked are untouched (aggregate card / selected-item details).
The §27 contract group (the §18b transpile pattern) runs the pack's
task-7 matrix — retention, ordering (the clock-skew clamp), zero
values, irregular intervals, long gaps, peak-in-window,
no-fabrication — plus the source pins; 27 groups now. The full battery
ran before AND after (the Rust environment rebuilt per
SETUP-RUST-ENV.md at the session's start — the fresh sandbox held no
cargo; the guard restored: cargo 165/0/11 on both sides; vite
593→560 ms, 13 modules; check exit 0, 27 groups; the extension
harness exit 0). QA (qa/network-graph-session-1/): six PIL-verified
captures — the four parity pairs (the idle means 244.2/43.9, exactly
the Session 0 baseline) plus the paused-aging behavioral pair (the
section visible at pause, hidden 68 s later, the visible Peak honestly
falling 12.3 → 11.5 MB/s as the window advanced) + the computed JSON
(footprints unchanged: 192×34 / 319×56 / card 216×132; the light
tokens identical) + three VLM reads (the active pairs match the
Session 0 baseline treatment — the fill inconsistency stays the
status quo for Sessions 2–4; the quiet-state read: no Speed section,
no curve, no peak label). CHANGELOG [Unreleased] opened (the lane's
first user-facing change). DECISIONS #85. Remaining: pack Sessions
2–5 (Session 2 next — the large chart's structure and axes).

## Network graph Session 0 — the audit and baseline (2026-12-24)

The owner's `SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1` pack (uploaded at
`bd84f23`) opened the network-graph lane; Session 0 is reconnaissance
only — the audit is `docs/swiftdl-plus/NETWORK-GRAPH-SESSION-0-AUDIT.md`
and the baseline evidence `qa/network-graph-session-0/`. What it
established: the two target surfaces are the compact Network card
(`#net-graph`, 192×34 at the 1440 QA scale — aggregate speed) and the
details panel's Speed graph (`#ins-graph`, 319×56 — the selected
download's own speed; different scopes by design, both preserved and
documented); the samples arrive as bare numbers every 500 ms with the
`downloads` event (backend ticker / mock parity, EMA-smoothed real byte
deltas) and no timestamps in the source, so Session 1 stamps arrival
times at ingest and moves retention to a time-bounded 60 s window; the
renderer is the hand-rolled Canvas 2D `areaChart` (no chart library
anywhere — no new dependency; its dead `grid` branch is the seam the
axes grow from); the current Peak is the max over the retained buffer,
stale-retaining while paused — the true moving window makes the label
honest by construction. Baseline battery in the fresh sandbox: vite
529 ms / 12 modules, npm check exit 0 (26 contract groups), the three
node harnesses exit 0 — cargo honestly not run (no Rust environment
after the recycle; this session touched no Rust and no product code,
Session 1 rebuilds per SETUP-RUST-ENV.md). Four PIL-verified baseline
captures (light/dark × active/idle) + the computed JSON + six VLM reads
committed under `qa/network-graph-session-0/`. DECISIONS #84. No
changelog entry (no behavior changed); NEXT-SESSION rewritten for
Session 1 (the rolling history + sample model). Remaining: pack
Sessions 1–5.

## Session 11.3 — The living progress bar v2 (2026-12-15)

The owner's third post-plan directed feature (the v2 sprint pack
SWIFTDL-PLUS-LIVING-PROGRESS-BAR-V2-PACK.zip in the repo root, with the
approved concept and the before screenshot inside): the 11.1 bar was
wide but still read as a static bevel/emboss strip — upgrade it to the
approved direction: a more saturated emerald fill, a clearly visible
organic flowing wave, a soft moving reflection, a real but narrow glow,
a controlled mint leading edge, and motion that runs continuously while
the real state is `downloading`. **The change is CSS plus one line in
download.ts** (the queued state class): the engine, the model, the
list/inspector bars (.rbar/.ins-bar), styles.css and every identifier
are untouched — plus the new §17 contract group in
tools/test_download_dialog.cjs and the QA evidence.

**What shipped** (the full parameters in DECISIONS #40): the spec's
token family — saturated emerald base #20B765 with #2BC978 and the
#43D487 upper light confined to a narrow top rim (the fill reads
emerald first, mint second — retuned twice through the VLM rounds),
the mint #A1F0C1 wave tile and reflection, and the graphite #383838
track with the #4A4A4A hairline edge in BOTH themes (the light card
gains the same recessed graphite well the concept shows); a NEW filled
480px wave tile — a translucent mint band anchored to the top rim whose
lower boundary undulates 2.7-8.0px of the 12px bar (three integer
harmonics + a slow amplitude swell, crest gaps 28-68px, seamless by
construction), a softer crest line with alpha swells, and a deep
emerald counter-wave near the floor — translated exactly one tile per
3.6s loop (the spec's 2.8-4.0s range; 11.1's 14s loop was the "reads
static" culprit); a 3.0s soft reflection sweep (spec 2.4-3.8s); the
spec's restrained 3px/7px glow (measured green excess +15-17 at 1px
decaying to +4-5 at 3px, run state only) with a mint inset leading
edge and no white-hot flare (measured edgeMax <= bodyMax at every
percentage); and the v2 state table — queued now carries its own
neutral grey treatment (download.ts emits the class; qa shows it at
0% and 34%), paused amber/error red/done green keep their approved
static treatments, the indeterminate band keeps the frozen clean-band
idiom, and reduced motion parks the wave with the depth retained.

Truthfulness is unchanged from 11.1 and re-verified structurally: fill
widths measured exact at every pinned value (15/31/50/97/99.2/3/1.2%,
0.0pp error), the stalled pair (two captures 1.5s apart, state
`downloading`, speed 0) shows identical widths and numbers while the
wave moved (70/147 fill columns changed >15 green units), and the
reduced-motion frame pair is pixel-identical (max channel delta 0) with
`animation: none` computed — versus 137px/s of measured tile travel in
normal mode. Stale animation cannot survive a state change or unmount:
the wave/reflection are pseudo-elements of the run-state fill.

**QA** (qa/session-11-3/): 27 state captures + 27 3x bar crops + the
animation GIF (8fps) + the reduced-motion frame-pair evidence — the
spec §8 matrix (1.2/3/15/31/50/97/99.2%, both themes, queued at 0% and
34%, paused/failed/completed both themes, indeterminate, the stalled
pair, reduced-motion both themes, narrow 360px both themes); PIL
verification on every capture (fill-width exactness, body saturation
0.70-0.78 vs the before screenshot's measured 0.348, crest-zone lift
median ~40 luminance units, glow green-excess decay, endpoint
edgeMax <= bodyMax, track #383838 exact) plus computed-style evidence
per state; a seven-pass VLM review (reference reads, round 1a/1b,
round 2a recheck, round 3, round 4 sign-off SHIP with 0 remaining
defects, round 5 state matrix) — the two round-3 "defects" (a wave
"seam" and a "Pause button regression") were both refuted with
measurement: no tile boundary exists inside a visible fill (the first
wrap falls beyond the 465.6px fill at 97%), and the before screenshot's
footer has no green button (pixel scan; the diff touches no button
CSS). Final verdicts: bar treatment SHIP (round 4), state colors and
motion semantics all correct (round 5). The one remaining VLM
observation — the 360px footer button clipping — was verified
PRE-EXISTING (identical geometry with the working tree stashed) and is
out of this sprint's scope (no broad dialog redesign; the window is
spec'd at 560px); logged for the owner. Battery green before and after
(build 439/452 ms, `npm run check` now 8 contract groups incl. the new
§17, extension exit 0; cargo not re-run — no Rust source changed, the
110/0/11 record at the 0.9.2 HEAD stands, the 11.1/11.2 precedent).

**Re-verified 2026-12-16 (fresh-sandbox run):** the standing handoff
prompt re-issued with no new directed work, so per the no-restart rule
the checkpoint was re-verified end-to-end — re-cloned origin at
`be41940` (tree clean), environment rebuilt per SETUP-RUST-ENV.md
(rustup 1.100.1, 82-deb sysroot), the full battery re-run green at
identical counts (build 516 ms, 8 contract groups incl. §17, extension
exit 0, and cargo actually run this time: 110/0/11 — the one leg the
11.3 session had carried on the 0.9.2 record). **No code changes**;
details in TEST-RESULTS "Session 11.3 checkpoint re-verification".

**Re-verified again 2026-12-16 (second fresh-sandbox run, git push
path restored):** the owner re-issued the standing handoff with a
fresh working token, still with no new directed work — re-cloned
origin at `b90d57a` (the checkpoint plus the first re-verification's
two docs commits), that run's corrected-record blob hashes
independently re-verified (PROGRESS `1749f8b8`, TEST-RESULTS
`954ead25`, byte-identical on origin), environment rebuilt, battery
green at identical counts (build 475 ms, 8 contract groups, extension
exit 0, cargo 110/0/11 — compiled with `CARGO_PROFILE_DEV_DEBUG=0`
after cargo 1.100's new target layout made the full-debug graph exceed
the sandbox disk; SETUP §5 rewritten with the trap and the recipe).
**No code changes**; published through the git push path this time.
Details in TEST-RESULTS "Session 11.3 checkpoint re-verification,
second run".

## Session 11.4 — The per-download window's size floor + release 0.9.3 (2026-12-16)

The owner's fourth post-plan directed change, picked from the 11.3
handoff's option list: **(B) "clamp the window to a min-width so the
footer can never overflow"**, then **"release it as a new version"**.
No CSS, no HTML, no engine, no identifier touched — the whole fix is
one builder line in `app/src-tauri/src/windows.rs` plus the new §18
contract group and the QA evidence.

**Measurement first** (qa/session-11-4/footer-thresholds.json): every
footer this window can show, sampled at 17 widths in the QA harness
(playwright over the built app, mock backend, pinned `?video` states,
the 11.3 evidence fields — `.d-foot` scrollWidth vs clientWidth and
lastBtnRight vs footRight). The progress states fit down to 388-410px
(the 11.3 reading — the Pause button 28px past the card edge at 360 —
reproduces exactly); the run floor 388, paused 410, done 403, error
fits everywhere sampled. But the widest footer is the **New download
confirm's** "Download later" + "Cancel" + "Start download" row at
**491px** — and the same builder serves that window. Natural heights:
373 (completed card) to 446 (confirm).

**The fix:** `.min_inner_size(MIN_WIDTH, MIN_HEIGHT)` with
`MIN_WIDTH = 520` — the confirm's 491px worst case plus 29px of
cross-platform font margin, still below the 560px spec width so
nothing changes at spec sizes (the window stays non-resizable; the
floor only catches desktops whose window managers resize against the
hint) — and `MIN_HEIGHT = 360`, below the shortest natural layout
(373px; a pure degenerate-squeeze guard). §18 of the dialog contract
pins the pair with bounds checks (510 ≤ w ≤ 550, 320 ≤ h < 373), not
just string matches.

**QA** (qa/session-11-4/): the threshold table + heights + 8 captures
(confirm and run, 520 floor and 560 spec, both themes) with the
per-capture footer geometry recorded (overflowX 0, lastBtnRight ==
footRight at the floor: 480 ≤ 480, card right 504); PIL verification
on every capture — dimensions exact at 2x, non-blank, the card edge
ring detected at the recorded cardRight in both themes, and a
theme-agnostic differential check (the footer band's beyond-edge
pixels never stronger than a shadow-only reference band higher up the
card — a leaked button would add content the reference cannot have):
8/8 PASS. The VLM pair: round 1 PASSED the layout question but caught
that the harness's dark captures had rendered light (the page's boot
re-applies settings.theme after first paint, overwriting a
localStorage pre-set — the captures retaken through the app's own
window.setTheme); round 2 confirmed all 8 correct — genuine themes,
footers contained at both widths, layouts intact. Honest boundary:
the sandbox cannot resize a real Tauri window, so the enforcement
itself is Tauri's platform layer (GTK geometry hints / Win32 /
AppKit); the evidence is the measured fit at the floor, the unchanged
spec renders, and the compiled builder. Battery green at both states
(clamp: build 501 ms, 9 contract groups, extension exit 0, cargo
110/0/11; release: build 468 ms, same counts, extension re-verified
6/6 after one transient environmental EXIT=1).

**Release 0.9.3 (DECISIONS #42):** version strings bumped (workspace
Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
extension/manifest.json), CHANGELOG [Unreleased] → [0.9.3] with the
11.3 bar-v2 entry plus the floor entry, tag v0.9.3 on the release
commit, release.yml dispatched on the tag; the owner tests from the
draft and publishes.

## Session 11.5 — Reduced motion keeps the glow (2026-12-16)

**Scope:** the owner's report after testing the 0.9.3 draft — "I
still see the old progress bar look, that the glowy concept we want
to create" — with two attachments. Diagnosis before any change: the
real-window attachment fingerprints exactly as the v2 bar with its
motion layers parked and its glow stripped (track #383838, 12px,
layered fill, glow ≈ 0 — the same computed output the harness
reproduces at HEAD under forced reducedMotion); the concept
attachment is byte-identical to the v2 pack's approved reference
(RMS 0.0); the draft's asset log shows three downloads of the 0.9.3
x64 installer. The owner WAS running 0.9.3 — on a machine that
reports prefers-reduced-motion (their own 11.3 "before" screenshot
shows the same stripped glow, so v1 "read as a static strip" there
for the same reason). The 11.1-era guard stripped the outer glow
under RM — a carried-over choice the v2 spec (§7) never asked for.

**Completed:**

1. **The fix (DECISIONS #43)** — download.css's RM block drops its
   two glow-stripping box-shadow overrides: motion stops (the wave
   parks with its texture visible, the travelling reflection goes)
   but the glow, the layered emerald fill and the mint endpoint are
   static lighting and stay — an RM machine now shows the concept's
   full character, frozen. The §17 contract pin inverted to match
   (the RM block must contain no box-shadow).
2. **QA (qa/session-11-5/)** — before/after captures under forced
   reducedMotion, both themes, with computed evidence (inset-only
   box-shadow before, the full 3px/7px stack after, the normal-motion
   control unchanged); a theme-agnostic tint-delta glow measure
   (before ≈ 0.0; after +15.5 dark / +18.3 light at 1px outside the
   fill — the normal control measures the identical +15.5 profile,
   cross-checking the 11.3 QA's +15-17-at-1px record); a
   clock-frozen frame pair pixel-identical (maxDelta 0 — nothing
   moves under RM); VLM two rounds — round 1: the before bar "dead
   and detached from the design language", the after bar matching
   the control's glow character; round 2: SHIP, all five
   confirmations, no defects, both themes (VLM-RESULTS Session 11.5).
3. **Battery** — build 513 ms, npm run check 9 contract groups
   (§17 revised), tools/test_extension.cjs exit 0; cargo not re-run —
   no Rust source changed, the 110/0/11 record at the 0.9.3 cut
   stands (the 0.9.2-cut precedent).
4. **Release 0.9.4** — version strings bumped (workspace Cargo.toml,
   the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
   extension/manifest.json), CHANGELOG [Unreleased] → [0.9.4] with
   the fix entry (the 0.9.3 cut's missing compare link paid), tag
   v0.9.4 on the release chore commit. The stale 0.9.3 draft (9 of
   12 assets — the macOS job cancelled by runner infrastructure at
   exactly 15:00, its log blob already purged, the checksums job
   skipped behind it) is superseded by this cut and removed; the
   0.9.4 build runs through the recorded dispatch mechanism (push
   events do not trigger workflows on this fork), with the owner's
   one-click fallback if the session credential lacks the Actions
   permission — the owner tests from the complete draft and
   publishes.

**Known issues / honest boundaries:** the sandbox reproduces
reduced-motion through Chromium's forced preference — the same signal
WebView2/WKWebView honour — so the real-machine RM read remains the
owner's acceptance check. The macOS leg of the release workflow stays
infrastructure-sensitive (the 0.9.3 cancel was a runner event, not a
code failure — the same tree shipped v0.9.2's macOS assets).

**Risks / blockers:** none.


## Session 14.2 — Release 0.13.4 cut on the owner's "release it" + "wrap up this session" directive (2026-12-23)

Session 14's six-part toolbar-and-row pass released as **v0.13.4**
(the patch line continued). The cut at `7a03b76` — version strings
0.13.3 → 0.13.4 across the five places, the fixture repositioned to
**v0.13.5**, CHANGELOG [0.13.4] - 2026-12-23 with the compare-link
pair (the feat commit had left [Unreleased] unfilled; the cut writes
the six entries directly under the dated heading, an honest repair) —
the battery green fresh in a fully-recycled sandbox (vite 608 ms /
12 modules, npm check exit 0 with all 26 contract groups, the three
node harnesses exit 0, cargo **165/0/11**, the repositioned fixture
green on the first pass). The wall re-tested fresh at the tag: the
same 422 — **fourteen tags now** (v0.9.9 through v0.13.4). The
Windows installer cross-built out-of-CI the 0.13.3 way with the whole
environment rebuilt from zero (the recycle took the toolchain, the
registry, the xwin binary + splat, LLVM, the sysroot, NSIS, 7z, the
pcstub, the cut script and the verify-0.13.3 tooling — the verify
tooling rebuilt as `scripts/verify-0.13.4/`; one new find recorded
for the next cut: the tauri CLI resolves the NSIS compiler at
`$NSISDIR/makensis`, so the nsiswin Windows-layout tree needs
makensis at its root): **SwiftDL_0.13.4_x64-setup.exe, 7,097,532
bytes, sha256
58d3400775cb836cab054c7e7440f69e8fbee5070aaeb28b825787022fb73019**,
verified at the 0.13.3 standard (16/18 embedded streams reproduced
byte-exact with the codegen's own brotli call, the 2 HTMLs
decompressed to a serialization-only delta, 18/18 byte-present in the
shipped payload — 396,786 bytes of streams, +649 vs 0.13.3; the
extension legs 13+12 identical, both manifests 0.13.4; the compiled
literals incl. the Session-14 set) and **published live (latest,
release 494839846, 4 assets, the public download re-verified
byte-identical)**. Full record: DECISIONS #83, TEST-RESULTS "Session
14 / 14.2", VLM-RESULTS "Session 14.2" (no pixels changed at the
cut — no VLM round), NEXT-SESSION rewritten (the fixture pre-sets
v0.13.5, [Unreleased] empty).

## Session 14 — the six-part toolbar-and-row pass (2026-12-23)

The owner's c.png + dd.png annotations, implemented in app/ui alone
(zero Rust, zero extension, every identifier untouched) and shipped
at `ace4a4d`: the **Clear list** command at the queue row's far right
(every completed download, all categories, one confirm — the files
kept on disk by default, the also-delete checkbox unchecked, the
button disabled while nothing is completed), the file's **weight
moved under the name** (the "imagex / 20kb" lockup, the downloaded
bytes as their own .m-dl slot folding below 920px), the **sleeping
Idle** (the grey "Z zz" replacing the resting dot), the **breathing
Running dot** (q-breathe, the 1.6s color-mix ring, parked under
reduced motion), the **bordered queue commands** (the .sq-btn.bordered
ring on Start/Pause/Resume queue + Clear list beside them), the **% +
remaining time as one unit at the row's right edge** (the rpct block
out of .r-lines into the row grid, the old metrics-line ETA retired,
the remaining time derived only from a real transfer), and **the
counts never reading zero** (no "0 waiting" segment — waiting appears
only when something is actually waiting). Battery green at the feat
commit (tsc + the contract harnesses with the §18g / §23b / updatePct
pins flipped); the QA evidence surviving the recycle committed as
`qa/session-14-toolbar-row/` (the implementation-time VLM
confirmation of all six + the live Clear-list flow test, dialog to
toast). Released as v0.13.4 by Session 14.2 above. *(This entry
recorded at the 14.2 cut — Session 14 predates the records commit.)*

## Session 13.2 — Release 0.13.3 cut on the owner's "release it" directive (2026-12-22)

The owner's "Release it." arriving with `[Unreleased]` holding exactly
the three Session 13 entries — a patch-level cut on the 0.13.x line:
**v0.13.3**. The sandbox had recycled since Session 13; re-synced at
`2c859bb` (clean, in sync — no re-clone needed), the battery re-run
fresh rather than trusted.

- **The cut (`d147fcc`)** — version strings 0.13.2 → 0.13.3 across the
  five places (workspace Cargo.toml, the three swiftdl-* Cargo.lock
  blocks, tauri.conf.json, extension/manifest.json), the
  release_json_maps_to_the_update fixture repositioned one version
  above the app again (**v0.13.4**; every fixture URL and asset
  filename correct as carried), CHANGELOG [Unreleased] → [0.13.3] -
  2026-12-22 with the compare-link pair. Battery green before and
  after, identical counts (**cargo 165/0/11** — app 149, engine 16;
  vite 612/607 ms; npm check exit 0 with §23's, §25's and §26's pins
  standing; extension + filetypes + download-dialog harnesses exit 0),
  the repositioned fixture green on the first pass. Commit `d147fcc`,
  tag `v0.13.3` pushed, tree clean and synced.
- **The wall re-tested fresh at the tag** — the v0.13.3 dispatch 422
  "Actions has been disabled for this repository"; the wall now spans
  **thirteen tags** (v0.9.9–v0.13.3).
- **The Windows installer cross-built out-of-CI the 0.13.2 way**
  (10m 53s release profile + NSIS, the windows target cold after the
  Session-13 disk wipe — the full 436-crate graph at JOBS=1):
  SwiftDL_0.13.3_x64-setup.exe, 7,095,693 bytes PE32 GUI NSIS
  (−2,765 vs 0.13.2), sha256 c3c7ff39…78a4, unsigned. The recycle
  took exactly one piece — the xwin splat, its HTTP cache gone too,
  re-downloaded from the Microsoft manifests on the same pin (SDK
  10.0.26100, CRT 14.44.17.14, default symlink layer, the windows.h
  case-collision symlink verified) — while the toolchain, the 806 MB
  registry, /tmp/llvm, /tmp/sysroot, the NSIS 3.11-1 tree + symlinks,
  /tmp/7z, /tmp/pcstub and the CLI's nsis_tauri_utils-0.6.1 cache all
  survived and were re-verified; both wrapper walls re-confirmed live
  first (7z's /usr/bin wrapper execs the compiled-in path — run the
  extracted binary by absolute path; makensis needs NSISDIR, -VERSION
  v3.11-1 through the tree); the toolchain smoke-tested before the
  build (clang-cl windows.h + lld-link PE32+ x64); the frontend built
  fresh inside the same detached chain (the emptyOutDir trap); tauri
  CLI 2.13.1 via npx.
- **Verified at the 0.13.2 standard** (`scripts/verify-0.13.3/`,
  ALL PASS) — all EIGHTEEN dist files byte-exact inside the shipped
  exe (396,137 bytes of streams, +376 vs 0.13.2 — the Session 13 UI
  riding); the extension legs inside the installer (chromium
  byte-identical to the tag source, firefox sources identical + the
  manifest semantically the xpi's, both 0.13.3, the four-scheme +
  magnet + MIME_EXT + Torrents pins in both legs); the compiled
  literals (both assadigit URLs, harshsinghsv absent, update-progress,
  .part, com.swiftdl.app, 0.13.3, move_to_later, the shutdown warning,
  the frontend set **plus the Session-13 set** — the
  `Download later <span class="ni-w">(` parenthetical template and
  `qm-rem` in the compiled bundle, the Queue downloads / Downloaded /
  Remaining labels in the embedded HTML — **and the honest retirement
  negatives**: the retired "Queue Progress" heading and `qm-head`
  absent).
- **Published live (latest, release 493036490), 4 assets** — the exe +
  swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt, the
  packaging built from the tag source exactly as the extension job
  would (git archive; the xpi through the workflow's own jq
  transform), SHA256SUMS as the checksums job would (three-way digest
  agreement: local / API re-download / GitHub upload), create-or-get
  at the REST layer (GET by tag → 404 → POST draft → upload →
  publish), no parallel drafts; the unauthenticated public download
  re-verified: **200, 7,095,693 bytes, the same sha256**. The
  macOS/Linux installers honestly pending the thirteen-tag wall, the
  release note carrying the updated pending-platforms note.

## Session 13 — the compact card + Remaining, the nav's red weight, the probed size passed through (2026-12-22)

The owner's three-part follow-up the day v0.13.2 shipped — "the queue
progress box in sidebar is too big, it can be compacted; also it doesnt
show the remaining download … it must combine the sum of weight of
remaining downloads" + "next to download later item a parenthesis to
open and show remaining download in red like 'Download later
(20.2 GB)'" + the feasibility note ("if combining and calculating
download later weight without any data transaction is not feasible
technically we can rule it out") — answered FEASIBLE and implemented
in `app/ui` alone (index.html, styles.css, main.ts, mock.ts, the
contract harness): zero Rust, zero extension, every identifier
untouched; DECISIONS #81 holds the record and every implementation
call.

- **The card compacted** — the heading row retired (the region keeps
  its aria-label), the rows to the 10.5px label / 11.5px value band in
  a 1.35 line box, the padding 12/12/10 → 8/10/7, the bar 6px → 4px,
  the percent 12px/34 → 11px/30: measured live, THREE value rows in
  **78px where the retired card held two in ~103.8px** (−25.8px,
  **24.9% smaller with one more row**, every retired term recorded in
  the evidence JSON), the net widget's card grammar unchanged.
- **The Remaining row** — the sum of the basket's not-yet-downloaded
  weight (`Σmax(0, size − downloaded)`): a 200 MB file with nothing
  on disk reads **200 MB remaining**, never the 0 B of the Downloaded
  row alone; unknown sizes read "—" (never a partial sum), the
  Session 11 honesty rule unchanged.
- **The nav's red parenthetical** — "Download later **(24.0 GB)**" on
  the owner's example numbers, right after the name, in the error
  ramp's own `--red` (the 4.5:1-cleared pair, measured live in both
  themes), 11px tabular, derived per render through the later view's
  own test, the item count untouched beside it; the ≤920px narrow
  sidebar retires it outright (a clipped parenthetical would read as a
  truncated, misleading weight — the honesty rule never allows one;
  the pre-fix probe measured the 35px overflow at 860px, the post-fix
  probe measured zero overflow and a display:none zero rect).
- **The feasibility answer** — the weight needs no new data
  transaction: the Add dialog's own probe (the fetch that already runs
  when a link is typed) always carried the size and `submitAdd`
  discarded it; Session 13 passes it through into `AddRequest.size`
  (the backend's own "expected size, when known up front" field, the
  video-quality path's existing seam), guarded by a new `probedUrl` so
  only the probed file's own URL may carry its weight, null when
  unknown; the engine still overwrites with the authoritative total at
  the first transfer (verified in-source), and viewing the queue fires
  no fetch, now or ever.
- **Battery** — before AND after, green: npm build (561/543 ms), npm
  check exit 0 with §22's nav pin and §25's card pins flipped honestly
  (the §18-family pattern) + the NEW **§26 Session-13 group**
  (the parenthetical's derivation/honesty rule, the `.ni-w` token pin,
  the narrow retirement, the probed-size guard end to end, the mock
  comments' new rows); extension harness exit 0; **cargo 165/0/11
  both sides** (app 149, engine 16 — the no-Rust-change guard held;
  the disk wall hit twice at the start, cured by the SETUP-RUST-ENV
  recipe's full env: LD_LIBRARY_PATH + the -L rustflags +
  CARGO_INCREMENTAL=0 + **CARGO_PROFILE_DEV_DEBUG=0**, the stale
  debug/windows targets and the verify-0.13.2 build dir wiped for
  room — the xwin splat had already recycled with /tmp, so the next
  Windows release lane rebuilds it per NEXT-SESSION).
- **QA** (qa/session-13-queue-remaining/) — 8 PIL-verified captures
  light + dark (all non-blank; the light/dark pair materially
  different, mean channel deltas 201.6/200.6/195.4): the owner's
  example (24.2 GB / 200 MB / **24.0 GB** / 0.8% + the red
  "(24.0 GB)" in both themes), the single-item knob (4.60 GB fully
  remaining), the honest boundary (— / 0 B / — / —, no parenthetical),
  the queued basket (a live moment: 7.30 / 1.97 / 5.32 GB), the
  scoping pair (the parenthetical stays on the nav under
  All-downloads — it is the nav's own label — while the card hides;
  the empty basket hides both), and the 860px narrow mode (the
  parenthetical retired cleanly, the card intact). The
  computed-evidence JSON carries the per-knob card truth, the measured
  colours, the label fit at both widths, and the compact-height
  arithmetic. **One VLM round in two parts: 12/12 PASS, 0C/0M, no
  round 2** (the one nit: the live queued-basket capture had ticked
  to 32% — internally consistent, PASS on its own numbers).

No release, no version bump: `[Unreleased]` now holds the three
Session 13 entries for the owner's next "release it" (the fixture
stays pre-set at v0.13.3). Sandbox: no recycle since Session 12 — the
tree was clean and synced at `aae6221`; a stray vite dev server from
the earlier sessions was found alive on 5179 and reused (it serves the
working tree, verified against the new markup before any capture).

**Risks / blockers:** none.


## Session 12 — the README states the fork; Release 0.13.2 cut and published (2026-12-22)

The owner's two-in-one directive: "edit the readme of project, write
down the UI and UX and functions additions and differences of this
version vs the original swiftdl" + "wrap up push commit deploy and
release" — with [Unreleased] holding exactly the two Session 11
entries, cut as **v0.13.2**. The sandbox had recycled since Session 11
— re-synced at `eb535c1` (no re-clone needed, tree clean); the
~/.cargo toolchain, /tmp/sysroot, /tmp/llvm, /tmp/nsiswin and
/tmp/pcstub SURVIVED the recycle and were re-verified; the xwin splat
and 7-Zip were rebuilt (the two pieces a recycle takes).

- **The README (`aac99fd`)** — the upstream product page rewritten as
  this fork's statement: the header names SwiftDL+ and credits the
  original (harshsinghsv/swiftdl) with the fork point pinned honestly
  (v0.6.5, the last upstream commit; the first fork work — the
  file-type gate — shipped as 0.7.0); a new "What's different in
  SwiftDL+" section between the hero and the pitch, grouped by theme
  with the introducing release named per group (the interface
  v0.8.0/v0.9.0/v0.9.10/v0.13.1; queue control v0.12.0; Download Later
  v0.13.0–v0.13.2; notifications and sounds v0.9.0; file-type control
  v0.7.0 + Torrents v0.11.0; updates and trust v0.9.13/v0.10.0;
  accessibility v0.9.0) and closed with the honest "what did NOT
  change" (the engine untouched, every identifier unchanged so saves,
  profiles and extension setups carry straight over, same MIT
  license); the repo links point at assadigit/swiftdl throughout
  (badges, download, the official-source note, the clone URL), the
  dead CI badge retired (the Actions wall means it would never read
  green), and the download table states the platform truth (the
  Windows installer published; macOS/Linux pending the wall, the
  original's releases still available there); the upstream launch
  video kept (it demonstrates the shared engine), the License section
  credits Harsh Singh by name, the Firefox paragraph adds this fork's
  per-release `.xpi`.
- **The cut (`ed8fab9`)** — version strings 0.13.1 → 0.13.2 across the
  five places (workspace Cargo.toml, the three swiftdl-* Cargo.lock
  blocks, tauri.conf.json, extension/manifest.json), the
  release_json_maps_to_the_update fixture repositioned one version
  above the app again (**v0.13.3**; every fixture URL and asset
  filename correct as carried), CHANGELOG [Unreleased] → [0.13.2] -
  2026-12-22 with the compare-link pair. Battery green before and
  after, identical counts (**cargo 165/0/11** — app 149, engine 16;
  vite 604/625 ms; npm check exit 0 with §23's and §25's pins
  standing; extension harness exit 0), the repositioned fixture green
  on the first pass. Commit `ed8fab9`, tag `v0.13.2` pushed, tree
  clean and synced.
- **The wall re-tested fresh at the tag** — the v0.13.2 dispatch 422
  "Actions has been disabled for this repository"; the wall now spans
  **twelve tags** (v0.9.9–v0.13.2).
- **The Windows installer cross-built out-of-CI the 0.13.1 way**
  (10m 33s release profile + NSIS): SwiftDL_0.13.2_x64-setup.exe,
  7,098,458 bytes PE32 GUI NSIS (+5,086 vs 0.13.1), sha256
  326d51fd…c30f1d4, unsigned. The recycle took exactly two pieces —
  the xwin splat (rebuilt through the surviving xwin 0.10.0 binary
  and its HTTP cache, the same pin: SDK 10.0.26100, default symlink
  layer, the windows.h case-collision symlink verified) and 7-Zip
  (the Debian 7zip 25.01 deb re-downloaded, run by its absolute
  path) — every other recorded wall honored and none new: the
  toolchain smoke-tested before the big build (clang-cl windows.h +
  lld-link PE32+ x64), ';'-separated INCLUDE/LIB, RC=llvm-rc,
  OPENSSL_NO_SSE2_FOR_TESTING, the appindicator stub .pc entries
  (both names), CARGO_BUILD_JOBS=1, NSIS 3.11-1 through the
  NSISDIR/NSIS_PATH tree, tauri CLI 2.13.1 via npx.
- **Verified at the 0.13.1 standard** — all EIGHTEEN dist files
  byte-exact inside the shipped exe (395,761 bytes of streams, +700
  vs 0.13.1 — the Session 11 UI riding; both HTMLs through the
  codegen's dom_query + inject_nonce_token(Flag(false)) + serialize
  transform, tauri-utils 2.10.2 html-manipulation-2, the brotli
  9.1.1 q9 pair); the extension legs inside the installer (chromium
  byte-identical, every firefox-leg source identical, the firefox
  manifest semantically = the xpi's jq-built copy, both manifests
  0.13.2, four-scheme + magnet + MIME_EXT + Torrents in both legs);
  the compiled literals (both assadigit/swiftdl URLs, harshsinghsv
  absent, update-progress, .part, com.swiftdl.app, 0.13.2,
  move_to_later, the shutdown warning + the frontend set through the
  byte-exact streams).
- **Published live (latest, release 492898373), 4 assets** — the exe +
  the extension zip + the firefox xpi + SHA256SUMS.txt assembled
  exactly as the checksums job would, from the API-re-downloaded
  assets (octet-stream Accept alone plus -L; local, re-download and
  GitHub upload digests all agree, three-way); the create-or-get
  discipline at the REST layer (GET by tag → 404 → POST draft →
  upload → publish), no parallel drafts; the unauthenticated public
  download re-verified (200, 7,098,458 bytes, byte-identical). The
  macOS/Linux installers stay honestly pending the twelve-tag wall
  with the honest create-or-get-first lane in the release notes.
- DECISIONS #80; TEST-RESULTS "Session 12"; VLM-RESULTS "Session 12"
  (no pixels changed — no round; Session 11's 16/16 covers the shipped
  UI); NEXT-SESSION.md rewritten — the fixture now pre-sets v0.13.3,
  [Unreleased] is empty, and the carried item is the twelve-tag wall.
  The owner's next directive is the next session.

**Risks / blockers:** the account-level Actions hold (nothing to do
with the code) — now twelve tags; the three stale non-main branches
(docs/filetype-gate, feature/filetype-gate-s1, docs-reverify-2026-12-16)
and the two pre-SwiftDL+ draft releases (v0.9.4, v0.9.6) remain left
for the owner.

## Session 11 — the % sized down 37% and the Download-later sidebar card (2026-12-22)

The owner's two follow-ups arriving the day v0.13.1 shipped, both
implemented in `app/ui` alone (index.html, styles.css, main.ts,
mock.ts) — zero Rust, zero extension, every identifier untouched;
DECISIONS #79 holds the record and every implementation call.

- **The % sized down** — "now the number is too big, make it like
  30-40% smaller": the Session 10 pair steps **38px/700 → 24px/700
  digits and 20px/650 → 13px/650 sign** (36.8% / 35% smaller, the
  mid-band of the ask). The block keeps its right-edge anchor
  (measured 1294px, unchanged from Session 10's evidence) and its
  steady-edge min-width — honestly re-derived, not scaled: a
  body-level `.rpct` probe measured "100%" at **63px live**, so the
  floor sets at **64px** (the first draft's scaled 54px was caught
  by the fit probe and corrected before any capture). The
  hover-pill clearance re-measured at the smaller block: the widest
  pill (116px) leaves the **same 10px gap**, no occlusion, the pill
  verified at opacity 1 under the real mouse. State colours, the
  `:empty` collapse and the 62px with-bar min-height unchanged;
  the computed digit weight stays 900 (`<b>` bolder — the family's
  computed truth since Session 10).
- **The Download-later sidebar card** — the owner's ask verbatim
  ("Queue Downloads: 24.2GB, Downloaded: 200MB which shows the
  progress also progress percent — Queue Progress"): `#qmeta` on
  the net widget's card grammar, in the sidebar's bottom stack
  ABOVE Network, shown only while the later view is selected and
  the basket holds items. **Queue downloads** = the basket's real
  size sum, **Downloaded** = the bytes already on disk among them,
  the **percent those two make** beside a 6px bar (the row bar's
  quiet `#D9D9D9/#505050` rail, a flat accent fill — the basket
  holds no live transfer, so no crawl). Honesty rules: unknown
  sizes render "—" for total and percent (the real bytes still
  show; the — rests on the muted ramp), the percent reads one
  decimal below 10 ("0.8%" — the owner's own example) and floors
  at 10 and above like the row; rendered by `renderQueueMeta()`
  beside renderNav on every pass, a pure derivation of the
  authoritative items through the later view's own test.
- **Mock knobs for the QA state evidence** — `?queue=laterset`
  stages the owner's exact example (24.2 GB / 200 MB across two
  frozen later items, byte-stable captures) and `?queue=laterunk`
  the honest boundary (one unknown-size later item: the row shows
  the indeterminate band and no %, the card reads 0 B / — / —).
- **Battery** — before AND after, green: npm build (600 ms before /
  575-601 ms after), npm check exit 0 both sides with **§23's three
  pins flipped honestly** (38/20/86 → 24/13/64, explained in the
  group comment) + the NEW **§25 Session-11 source contract** (the
  card's markup/render/CSS + both knobs); extension harness exit 0
  both sides; **cargo 165/0/11 both sides** (app 149, engine 16 —
  the no-Rust-change guard held).
- **QA** (qa/session-11-queue-meta/) — 11 PIL-verified captures
  light + dark (all non-blank; both light/dark pairs materially
  different, mean channel deltas 195.1 / 199.2): the rows with the
  smaller % (both themes), the hover no-occlusion pin, the card on
  the laterset/later/laterunk/queued-basket states, the scoping
  captures (non-empty basket hidden under All-downloads; empty
  basket hidden with the empty state), the 860px narrow mode. The
  computed-evidence JSON carries the per-state digit/sign fonts
  and colours, the 63px "100%" fit vs the 64px floor, the
  no-occlusion geometry (real-mouse pill at opacity 1), and the
  card's scoping/values/grammar per knob. One capture defect
  found and fixed during evidence-taking, before the VLM: the
  hover pass aimed at row coordinates measured before the boot
  onboarding strip inserts above the list (the strip shifts rows
  down, the pointer landed clear of the row); the fix-up re-took
  the pair with a verify-and-retry loop — the pill verified at
  opacity 1 before the capture, the attempts and root cause
  recorded in the evidence JSON. **One VLM round in two parts:
  16/16 PASS, 0 Critical / 0 Major, no round 2 needed.**

No release, no version bump: `[Unreleased]` now holds the two
Session 11 entries for the owner's next "release it" (the fixture
stays pre-set at v0.13.2). Sandbox note: recycled since Session
10.2 — the repo re-synced at `4fa0a06`, token re-established
out-of-repo, the sysroot/toolchain had survived and were
re-verified per SETUP-RUST-ENV.md.

**Risks / blockers:** none.


## Session 10.2 — Release 0.13.1 cut on the owner's "release it" directive (2026-12-22)

The row, CTA and guide polish's release. The sandbox survived Session 10
intact — no re-clone; the sysroot/toolchain re-verified per
SETUP-RUST-ENV.md, the linux target wiped before the Windows release
build for disk.

- **The cut** — the version strings 0.13.0 → 0.13.1 across the five
  places, the release_json_maps_to_the_update fixture repositioned one
  version above the app again (**v0.13.2**; every fixture URL and asset
  filename correct as carried — no stale-filename repair this time),
  CHANGELOG [Unreleased] → [0.13.1] - 2026-12-22 with the
  compare-link pair. Battery green before and after, identical counts
  (165/0/11 cargo, 23 check groups, extension exit 0, vite 585 ms at
  the cut). Commit `de8170f`, tag `v0.13.1` pushed, tree clean.
- **The wall re-tested fresh at the tag** — the v0.13.1 dispatch 422
  "Actions has been disabled for this repository"; the wall now spans
  eleven tags (v0.9.9–v0.13.1).
- **The Windows installer cross-built out-of-CI the 0.13.0 way**
  (~12 minutes wall release build + NSIS): SwiftDL_0.13.1_x64-setup.exe,
  7,093,372 bytes PE32 GUI NSIS (-2,560 vs 0.13.0), sha256
  54f662ab…c63b53, unsigned. Every recorded wall honored and none new:
  the apt.llvm.org trixie LLVM 20.1.8 package set (fetched by direct
  pool URL past the missing sources.list entry in the no-sudo sandbox,
  the toolchain smoke-tested before the big build), the xwin 0.10.0
  splat on the same pin (SDK 10.0.26100, the windows.h case-collision
  symlink verified), ';'-separated INCLUDE/LIB, RC=llvm-rc,
  OPENSSL_NO_SSE2_FOR_TESTING, the appindicator stub .pc entries (both
  names, the Libs: -L line), CARGO_BUILD_JOBS=1, NSIS 3.11-1 through
  the NSISDIR/NSIS_PATH Windows-layout tree, 7-Zip by its absolute
  path (the bare PATH binary is a wrapper exec-ing the compiled-in
  /usr/lib/7zip/7z), tauri CLI 2.13.1 via npx.
- **Verified at the 0.13.0 standard** — all EIGHTEEN dist files
  byte-exact inside the shipped exe (brotli 9.1.1 q9 streams — 395,061
  bytes of streams over the eighteen; both HTML files through the
  codegen's own dom_query nonce transform, serialized 38,300 → 38,418
  → 8,829 and 1,463 → 1,494 → 618); the extension legs inside the
  installer (chromium byte-identical, every firefox-leg source
  identical, the firefox manifest semantically identical to the xpi's
  jq-built copy, both manifests 0.13.1, four-scheme + magnet +
  MIME_EXT + Torrents in both legs); the compiled literals (both
  assadigit/swiftdl URLs, harshsinghsv absent, update-progress, .part,
  com.swiftdl.app, 0.13.1, move_to_later, and the queue-control +
  Session-8 frontend set).
- **Published live (latest, release 492762183), 4 assets** — the exe
  + the extension zip + the firefox xpi + SHA256SUMS.txt exactly as
  the checksums job would, from the API-re-downloaded assets
  (octet-stream Accept alone plus -L; local, re-download and GitHub
  upload digests all agree); the create-or-get discipline applied at
  the REST layer (GET by tag → 404 → POST draft → upload → publish),
  no parallel drafts; the unauthenticated public download re-verified
  (200, 7,093,372 bytes, byte-identical). The macOS/Linux installers
  stay honestly pending with the honest create-or-get-first lane in
  the release notes.
- DECISIONS #78; TEST-RESULTS fold-in ("Session 10 / 10.2");
  NEXT-SESSION.md rewritten — the fixture now pre-sets v0.13.2,
  [Unreleased] is empty, and the carried item is the eleven-tag wall.
  The owner's next directive is the next session.

**Risks / blockers:** the account-level Actions hold (nothing to do
with the code) — now eleven tags; the three stale non-main branches and
the two pre-SwiftDL+ draft releases remain left for the owner.

## Session 10 — the row, CTA and guide polish implemented (2026-12-22)

The spec's own working session: ROW-CTA-GUIDE-POLISH-SPEC.md §2-§5
shipped in one pass, all four owner findings fixed in `app/ui` alone
(index.html, styles.css, main.ts, download.css) — zero Rust, zero
extension, every identifier untouched; DECISIONS #77 holds the record
and every implementation call.

- **The guide's corner X** (§2): `sq-btn guide-x` at the
  settings-close geometry (absolute top 10 / right 12, the form
  position:relative), the standard X glyph, one onclick line —
  Esc, Done and the connect auto-close all verified live (each
  exit `open → false` in computed-evidence.json), the guide's
  steps/path untouched.
- **The striped row bar** (§3): the window's living 18.1 calibration
  verbatim at the owner's middle scale — 8px pill, the
  `#177844/#2DD77C` 150deg 20px-period stripes with the 1s/40px
  crawl (copied into styles.css as `lpb-stripes`), the static gloss,
  the quiet `#D9D9D9/#505050` rail, the paused/failed/queued pairs
  static; the travelling sheen and 6px glow retired for the row and
  re-scoped to `.ins-bar` (the inspector's frozen 3.1 verified
  intact: 4px/2px/--track, flat fills, dl glow + sheen); DECISIONS
  #44's freeze lifted for the row alone, the addendum recorded in
  download.css; with-bar rows 58 → 62px; reduced-motion parks the
  crawl.
- **The big %** (§4): its own right-hand block (r-lines → row flex,
  `.r-text` stack + `.rpct`), 38px/700 display digits + 20px/650
  sign, 86px min-width, state colours kept, `nameLine` drops the
  inline %; the 3.1 hierarchy clause superseded by the owner's
  ranking (DECISIONS #77); the pill-clearance anchor held with **no
  calibration** — the widest hover pill (116px, opacity 1) leaves
  the % block a 10px measured gap.
- **The milder CTA** (§5): one class-level restyle of `.btn.primary`
  — the `#46825F → #3A7152` resting pair, `#427A59 → #33684D` hover
  step, `#2C5842` edge ring, `0 2px 4px rgba(58,113,82,.32)` shadow,
  tokens shrunk to the pair mids (#407A59/#3A7153); every surface
  rides it incl. the per-download window's Start download (its
  `.d-foot` override keeps only the size rung, verified unforked);
  the owner-directed gradient exception is stated in the rewritten
  header/§6 comments; danger/neutral/ghost stay flat.
- **Battery** — before AND after, green: npm build (524 ms before /
  567 ms after), npm check exit 0 both sides — the §6/§10/§20 pins
  flipped honestly in their groups + the NEW §23 Session-10 source
  contract (the X + all exits, the % markup/split/state classes +
  the never-invented rule, the striped values + crawl + park + the
  .ins-bar exclusion, the with-bar geometry, the download.css
  addendum); extension harness exit 0 both sides; **cargo 165/0/11
  both sides** (app 149, engine 16 — the no-Rust-change guard held).
- **QA** (qa/session-10-polish/) — 21 PIL-verified captures light +
  dark (the four row states, the hover no-occlusion pin, the queued
  preview, the indeterminate probe row, every CTA surface at rest
  and hover, the guide open with the X in both themes, the 860px
  narrow mode), the computed-evidence JSON, and a two-round VLM pass
  against written checklists: round 1 = 18/20 PASS with two capture
  DEFECTS (the render-loop race ate the indeterminate probe from its
  frame; the composer hover was shot over a disabled button so
  `:hover:not(:disabled)` never engaged) — both remade honestly
  (MutationObserver-persisted probe; enabled-button capture with the
  pair computed before and after the shot + a 4x zoom pair) —
  **round 2: both PASS, 0 Critical / 0 Major**.

No release, no version bump: `[Unreleased]` now holds the four
user-facing entries for the owner's next "release it" (the fixture
stays pre-set at v0.13.1). Sandbox note: recycled again before the
session — re-cloned from origin at `d0e0d0e`, token re-established
out-of-repo, environment rebuilt per SETUP-RUST-ENV.md.

**Risks / blockers:** none.


## Session 9 — the row, CTA and guide polish spec authored for Session 10 (2026-12-22)

A spec-authoring session, per the owner's directive: "Create Spec for
this changes, then implement them in the next session, give me prompt
to initiate the session". No code changed; the four findings become
`ROW-CTA-GUIDE-POLISH-SPEC.md` (DECISIONS #76), worked out to the last
mechanic so Session 10 is a straight implementation pass:

- **The owner's four findings, decoded from the three chat pictures**
  (VLM pass this session): the extension guide (`dlg-ext`) has no
  close button; the main row's progress line is a 4px hairline (the
  window's striped bar is 12px — the owner wants the middle, striped);
  the CTAs are flat `#287C4D` (51% saturation — "too saturated and
  harsh"; the 147.png reference wants a subtle gradient + thin darker
  border + soft shadow); the row's `5%` is 12.5px — smaller than the
  15px filename, exactly inverted from the owner's ranking.
- **The spec's design calls:** the guide X per the settings-close
  (v0.9.1) precedent (absolute top-right, the `.set-x` geometry, one
  onclick line); the row bar at **8px pill** with the window's living
  striped calibration (`#177844/#2DD77C`, 150deg 20px period, 1s/40px
  crawl, static sheen; paused/failed/queued pairs; the quiet
  `#D9D9D9/#505050` rail) — DECISIONS #44's freeze lifted for the row
  bar alone, the inspector's `.ins-bar` explicitly excluded; the big %
  at **38px/700 + 20px/650 sign** (3.04x; calibration band to 44px) as
  its own right-hand block beside the text stack, state colours kept,
  the pill-clearance anchor kept, row min-height 58 → 62px; the milder
  CTA green at 30-32% saturation with every ratio verified (resting
  `#46825F → #3A7152`, white 4.55:1/5.73:1; ring `#2C5842`; hover one
  step deeper `#427A59 → #33684D`) — the owner-directed gradient
  exception granted to `.btn.primary` alone, both windows, one
  class-level change.
- **Session 10's contract** is the spec's §0: all four changes in
  `app/ui` alone (zero Rust, zero extension — cargo 165/0/11 as the
  no-Rust-change guard), the full battery before and after, QA
  captures light + dark with the no-occlusion hover pin and a VLM
  round, `[Unreleased]` filled, records as DECISIONS #77; no release
  until the owner says so.

Sandbox note: the whole clone was lost to another recycle — re-cloned
from origin (assadigit/swiftdl) at `78ccea7`, identity and token
re-established. Docs-only: no battery re-run (the Session 7 precedent
— the standing green record at the v0.13.0 cut state covers this
tree, which differs from it by these docs alone).

**Risks / blockers:** none.


## Session 8.2 — Release 0.13.0 cut on the owner's "wrap up this session + do the regular push commit deploy and releases" directive (2026-12-22)

The download-later basket's release, cut in a fresh sandbox (the whole
clone was lost to a sandbox recycle — re-cloned from origin, token
refreshed by the owner, environment rebuilt per SETUP-RUST-ENV.md).

- **The cut** — the version strings 0.12.0 → 0.13.0 across the five
  places, the release_json_maps_to_the_update fixture repositioned one
  version above the app again (v0.13.1) with its stale asset filename
  repaired, CHANGELOG [Unreleased] → [0.13.0] - 2026-12-22 with the
  compare-link pair. Battery green before and after, identical counts
  (165/0/11 cargo, 23 check groups, extension exit 0, vite 585 ms at
  the cut). Commit `7747e5c`, tag `v0.13.0` pushed, tree clean.
- **The wall re-tested fresh at the tag** — the v0.13.0 dispatch 422
  "Actions has been disabled for this repository"; the wall now spans
  ten tags (v0.9.9–v0.13.0).
- **The Windows installer cross-built out-of-CI the 0.12.0 way**
  (11m 18s release build + NSIS): SwiftDL_0.13.0_x64-setup.exe,
  7,095,932 bytes PE32 GUI NSIS, sha256 02ee8457…312cb, unsigned.
  The recipe's new walls are all recorded in DECISIONS #75
  (';'-separated INCLUDE/LIB, the 7z absolute-path rule, makensis's
  NSISDIR override, the octet-stream-only re-download, resolve-not-
  POST at the publish).
- **Verified one level deeper than the 0.12.0 standard** — all
  EIGHTEEN dist files byte-exact inside the shipped exe (brotli 9.1.1
  q9 streams; both HTML files through the codegen's dom_query nonce
  transform, serialized 37,892 → 8,627 and 1,494 → 616); the
  extension legs inside the installer (chromium byte-identical,
  firefox semantically identical, both manifests 0.13.0, four-scheme
  + magnet + MIME_EXT + Torrents in both legs); the compiled literals
  (both assadigit/swiftdl URLs, harshsinghsv absent, update-progress,
  .part, com.swiftdl.app, 0.13.0, move_to_later, and the
  queue-control + Session-8 frontend set).
- **Published live (latest, release 492145065), 4 assets** — the exe
  + the extension zip + the firefox xpi + SHA256SUMS.txt exactly as
  the checksums job would, from the API-re-downloaded assets; the
  unauthenticated public download re-verified (200, byte-identical).
  The macOS/Linux installers stay honestly pending with the honest
  create-or-get-first lane in the release notes (the "attach
  automatically" claim of the older notes is not repeated).
- DECISIONS #75; TEST-RESULTS fold-in ("Session 8 / 8.2");
  NEXT-SESSION.md rewritten — the fixture now pre-sets v0.13.1, and
  the carried item is the ten-tag wall. The owner's next directive is
  the next session.

**Risks / blockers:** the account-level Actions hold (nothing to do
with the code); the three stale non-main branches and the two
pre-SwiftDL+ draft releases remain left for the owner.


## Session 8 — The download-later basket: the dead Start button fixed, the pause-vs-postpone weighting, and the two redefined sidebar views (2026-12-22)

The owner's bug report and design directive (chat, 2026-12-22): a
download added with "Download later" left Start queue dark, and the
directive — download later is queue work; the sidebar needs
All downloads / In progress (actively downloading) / Download later
(aka queue) / Completed; a temporary pause stays in In progress but a
deliberate postpone (a new per-download button, even on progressing
downloads) moves the item into the Download later basket. The analysis
reply offered five judgement calls (a)–(e); the owner's answer: "go
with your recommendations." Shipped to spec
(DOWNLOAD-LATER-BASKET-SPEC.md, DECISIONS #74, this session's commits):

- **The model** — a fourth pause origin `later`: born-later items carry
  it (the pack's born-paused/user assignment retired for that class —
  the owner's model replaces it); `move_to_later` (new command; row
  pill, item menu, bulk menu) stops a transfer into the basket with
  the checkpoint acknowledgement a pause has, parks waiting work, or
  takes over user/globalhold pauses; user pauses keep invariant 5.
  Release events: Start queue, Resume queue, and the schedule's
  opening — `Inner.sched_gate_prev` observes the (start-at AND window)
  gate each `schedule()` run and only the observed false→true edge
  releases, never a boot into an open window, never under the hold or
  a live shutdown operation. `pause_lands`: later always lands Paused
  (sticky, per-item). No migration: old born-later items stay
  user-paused; `"later"` on disk is forward-only (the shutdown seam).
- **Decision d's mechanic** — `add` with Start no longer clears the
  hold or releases its work; it rides the transient `Inner.expedite`
  set (a second start budget: hold ignored, schedule/shutdown/ceiling
  kept, zero unless the hold stands; consumed by the start, discarded
  by pause/move/remove, never persisted).
- **The UI** — `queueView`'s waiting = queued + later and `canStart`
  drops `active === 0` (decision b); the pure `inProgressView` /
  `laterView` / `laterable` derivations in util.ts; the Download later
  sidebar view between In progress and Completed with its counts and
  its own empty state; In progress reworded (transferring + temporary
  pauses); the clock-glyph Move-to-Download-later button and menu
  entries; Start's tooltip now names the basket; mock parity incl. the
  `?queue=later` preview (the owner's exact scenario).
- **Battery** — baseline re-established in a fresh sandbox (162/0/11
  cargo, 22 check groups, extension 0) → after: **165/0/11** cargo (5
  new tests, 2 rewritten), **23** check groups (§18b's running-state
  Start pin flipped honestly; the new §22 group), extension exit 0,
  vite build green. Engine crate and every identifier untouched.
- **QA** (qa/session-8-later/) — 8 PIL-verified captures (1440×900,
  light + dark), DOM computed evidence (the owner's scenario:
  `startDisabled: false` with Idle · 1 waiting; Running · 2 active ·
  1 waiting with Start lit; the held state; the full button matrix),
  VLM two rounds 0 Critical / 0 Major — every claim refuted with
  model/source/geometry evidence (details in TEST-RESULTS.md and
  VLM-RESULTS.md "Session 8").
- **No release** — [Unreleased] carries the user-facing entries; the
  owner said nothing about a release, so nothing was cut (the
  `release_json_maps_to_the_update` fixture stays at v0.12.1 for the
  next real cut).

**Known issues / honest boundaries:** old saves' download-later items
read as user-paused and stay that way (no migration, by decision);
the expedite ask does not survive a crash (the item waits as ordinary
queued work under the hold — Start queue is the way out).

**Risks / blockers:** none.

## Session 7 — the post-0.12.0 wrap-up: nothing to cut, the wall re-tested fresh, the re-run lane's defect pinned (2026-12-22)

The owner's standing wrap-up directive ("commit push deploy release"),
arriving with `[Unreleased]` empty and no code changed since the 0.12.0
cut — the session's honest shape was verification, the one open deploy
lane, and the records (DECISIONS #73; docs-only, no battery re-run: the
standing green record at the cut state covers this tree unchanged).

- **No release cut** — the directive's standing shape is "cut whatever
  CHANGELOG [Unreleased] has accumulated"; that is nothing (the whole
  queue-control pack is v0.12.0, live since the day before). An empty
  0.12.1 would offer every user an update with nothing behind it. The
  `release_json_maps_to_the_update` fixture stays pre-positioned at
  v0.12.1 for the next real cut.
- **The wall re-tested fresh on all nine carried tags** — release.yml
  dispatched per tag (v0.9.9, v0.9.10, v0.9.11, v0.9.12, v0.9.13,
  v0.10.0, v0.10.1, v0.11.0, v0.12.0): all nine 422 "Actions has been
  disabled for this repository". The macOS/Linux installers stay
  honestly pending; every release keeps its note.
- **The re-run lane's defect pinned live** — release.yml's
  create-release job POSTs a NEW draft release for the dispatched tag,
  and a live probe proved GitHub answers 201 with a parallel empty
  draft even when the tag's published release exists (not the assumed
  422). A capacity-returned dispatch would therefore strand the
  installers on a parallel draft while the tag-resolved extension and
  checksums jobs keep serving the published release — the documented
  "attach automatically" path does not hold. First task of the
  capacity-returned session: the create-or-get fix in release.yml,
  verified by the first live dispatch, then the nine dispatches, then
  the manual pending-note removal (DECISIONS #73). The probe's two
  stray drafts (491745101 v0.12.0, 491745093 v0.9.9) were deleted at
  once and the state verified back to exact (the pre-existing drafts,
  every published release, both tags untouched).
- **The sweep** — no open issues or PRs; three stale non-main branches
  (docs/filetype-gate, feature/filetype-gate-s1,
  docs-reverify-2026-12-16) and two pre-SwiftDL+ draft releases
  (v0.9.4, v0.9.6) observed and left for the owner; the duplicated
  DECISIONS #66 entry (introduced by the Session 2 commit 74953f2)
  deduplicated to its corrected copy.
- NEXT-SESSION.md refreshed: v0.12.0 stays the standing record, the
  re-run lane's first task recorded, the owner's next directive is
  the next session.


## Session 6.2 — Release 0.12.0 cut on the owner's "wrap up this session commit push deploy release" directive (2026-12-22)

The queue-control pack's release, cut in the same session as the
Session 6 close-out (the UX spec's release lane, the standing
post-plan handoff): **the whole pack ships as v0.12.0** (published
live, latest, release 491723771, 4 assets).

- **The cut mechanics** — the version strings 0.11.0 → 0.12.0 across
  the five places (workspace Cargo.toml, the three swiftdl-*
  Cargo.lock blocks, tauri.conf.json, extension/manifest.json), the
  release_json_maps_to_the_update fixture repositioned one version
  above the app again (v0.12.1 — the position the 0.11.0 cut had
  pre-set for its successor), CHANGELOG [Unreleased] → [0.12.0] -
  2026-12-22 with the compare-link pair. Battery green at the cut
  state: vite build 647 ms, npm check 22 contract groups, extension
  harness exit 0, cargo test --workspace 162/0/11 (app 146, engine
  16) — the repositioned fixture green on the first pass.
- **The Actions capacity wall re-tested fresh at the cut on ALL NINE
  tags** — the v0.12.0 dispatch and the carried v0.9.9/v0.9.10/
  v0.9.11/v0.9.12/v0.9.13/v0.10.0/v0.10.1/v0.11.0 completion
  dispatches all 422 "Actions has been disabled for this repository"
  — the wall now spans nine tags; every carried release keeps its
  honest pending-platforms note.
- **The Windows installer cross-built out-of-CI from the v0.12.0 tag
  worktree** — the 0.11.0 recipe with one honest toolchain delta:
  this sandbox cannot reach archive.org (the Arch archive's file
  downloads redirect there), so the same upstream **LLVM 20.1.8**
  came from apt.llvm.org's trixie pool (clang-20/clang-tools-20/
  lld-20/llvm-20 + the libclang-cpp20/libllvm20/libclang-common-20
  runtimes — apt.llvm.org's 20 line had returned, un-pruning what
  the 0.9.13 session recorded); everything else exactly the 0.11.0
  way: the xwin 0.10.0 splat pinned VC 14.44.17.14 + SDK 10.0.26100
  with the default symlink layer, clang-cl through the MSVC
  INCLUDE/LIB env vars with clang's own intrinsic headers first,
  RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING, the appindicator stub
  .pc carrying the Libs: -L line, CARGO_BUILD_JOBS=1, NSIS 3.11-1
  via the Debian nsis + nsis-common packages through the NSISDIR/
  NSIS_PATH tree with the share-tree makensis symlink, nsis_tauri_
  utils fetched by the tauri CLI, tauri-cli 2.13.1 via npx:
  **SwiftDL_0.12.0_x64-setup.exe, 7,097,568 bytes PE32 GUI NSIS
  (+27,168 over 0.11.0), sha256 b1aa563ca5f86775ae6e3559806ae118f2
  6034f99f8ff86d6334a69daf330909**, unsigned like the CI default;
  the release cargo build 10m 53s (0.11.0: 10m 44s).
- **The embedded frontend verified one level deeper than the house
  standard** — all EIGHT dist files byte-exact inside the shipped
  exe (the payload extracted with 7zip first): the six assets
  (five as identical brotli q9 lgwin22 blobs; the api chunk by its
  exact codegen stream — BrotliCompress with the codegen's
  BrotliEncoderParams{quality:9}, reproduced with the same brotli
  9.1.1 crate the app builds with) and both HTML files by the
  codegen's own dom_query parse+serialize transform (serialized
  37,867 / 1,494 bytes → 8,627 / 617-byte streams, byte-exact in
  the exe — the "tauri-injected at build time" note of the 0.10.0
  record, now reproduced exactly).
- **The extension legs verified inside the installer** — both
  manifests 0.12.0, the chromium leg byte-identical to the tag
  source, the firefox manifest semantically identical to the
  release xpi's jq-built copy, the four-scheme filter + the magnet
  hand-off + MIME_EXT + the Torrents group and torrent chip in both
  legs. The compiled literals verified (the Session-23 regression
  set — both assadigit/swiftdl URLs, harshsinghsv absent,
  update-progress, .part — plus com.swiftdl.app, the 0.12.0
  version, the Rust notification title, and the whole queue-control
  literal set — Start/Pause/Resume queue, Postpone 10 minutes,
  Cancel shutdown, the shutdown warning — in the embedded
  frontend).
- **Published live (latest, release 491723771), 4 assets** —
  SwiftDL_0.12.0_x64-setup.exe + swiftdl-extension.zip +
  swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the
  checksums job would, from the API-re-downloaded assets — all
  three hashes match the local builds, and GitHub's own upload
  digests agree); the unauthenticated public download re-verified
  after publishing: 200, 7,097,568 bytes, the same sha256. The
  macOS/Linux installers honestly pending the nine-tag Actions
  wall with the re-run path recorded in the release notes.
- DECISIONS #72; TEST-RESULTS fold-in ("Session 6 / 6.2 — the
  battery at the release state"); NEXT-SESSION.md's record now
  points at v0.12.0 with the nine-tag carried item and its re-run
  path. The queue-control pack is complete and shipped; the
  owner's next directive is the next session.


## Session 6 — Queue-control pack: the integration close-out — the full battery, the §10 matrix, VLM to 0C/0M, the pack complete (2026-12-22)

Executed the pack's **Session 6 only** (the final integration
session; resumed from the Session 5 checkpoint `3c9ef81`, clean
re-synced clone; the compile environment rebuilt per
SETUP-RUST-ENV.md — rustc 1.100.1, the GTK/WebKit sysroot,
`CARGO_PROFILE_DEV_DEBUG=0`; visual QA on the mock through vite at
127.0.0.1:5179, dark captures via `window.setTheme('dark')` after
load):

- **The full battery at the integration state** — npm build green
  (tsc --noEmit + vite, 1.00 s), npm check green (**22 contract
  groups**, §1–§24 all carrying their packs), the extension harness
  exit 0, `cargo test --workspace` **162 passed / 0 failed / 11
  ignored** (app 146, engine 16) — counts identical to the Session 5
  checkpoint: no regression anywhere across the six sessions.
- **The §10 screenshot matrix** (ACCEPTANCE-AND-TEST-PLAN) captured
  from the live mock — 12 captures at 1440×900 wide / 820×900 (the
  minimum supported width), DPR 1: Running light+dark, globally
  Paused light+dark, Scheduled with the clock + next start, the
  Idle/empty state, the waiting row's hover grip, Settings → Queue,
  the shutdown countdown warning, the failure-review gate, and the
  820px toolbar light+dark — plus one scrolled Settings capture as
  round-1 refutation evidence. All PIL-verified non-blank with the
  three light/dark pairs materially different (delta ≈ 0.99); the
  per-state DOM truths in `computed-evidence.json` verify the §3.3
  enablement table live (Running → Pause enabled, Start/Resume
  disabled; Paused → Resume enabled; Scheduled → all gated; Idle →
  all three disabled with the empty state art; the 820px toolbar
  icon-only with labels hidden, widths 35/32/32/32, no overflow).
- **VLM review against VISUAL-DIRECTION.md** — round 1 in three
  batches over the matrix, round 2 the verify pass: **all six
  round-1 Major claims refuted with evidence** (the "1 paused"
  count is the designed user-paused-only suffix; the Pause/Resume
  ink is the DOM truth — Pause disabled at the lighter
  rgb(99,107,100), Resume enabled at the darker rgb(78,86,79), the
  VLM read the pair backwards; the Settings panel scrolls by design
  — 1037px of content in the 483px viewport, both contested groups
  present, the scrolled capture shows the Connections group whole;
  both dialogs sit on the real `.modal::backdrop` scrim
  rgba(34,36,33,.35) — the background measures 29.7% dimmed,
  245.1 → 172.3 mean luminance; the 820px search input's right edge
  sits at x=800 of 820, fully inside, only the native placeholder
  truncates), ten minors refuted as designed or pre-existing
  (the frozen failed-row red, the error ellipsis, the plain
  reduced-motion-safe counter, the at-rest grip opacity 0 — the
  scheduled capture's "residue" was the pointer resting there, the
  pixel-uniform queued track the "0% dot" claim misread as the
  grip); **round 2: 0 Critical / 0 Major** — details and verdicts in
  VLM-RESULTS.md "Session 6".
- **The platform-adapter safety audit** (blueprint task 7): `OsPower`
  is constructed only at the production manager (manager.rs:414);
  every lifecycle test rides `FakePower` — no test can power off the
  machine it runs on; the per-platform argument lists stay pinned by
  the §21 source contract.
- **The regression sweep** (blueprint task 3): named queues, queue
  timing, connection counts, speed settings, tray, palette,
  extension handoff, per-download pause/resume and resume after
  restart are all held green by the §1–§24 contract groups and the
  146 app tests at this state; the engine crate remains untouched
  since the pack began (16/16).
- **The exit gate**: the §1–§9 acceptance lists are pinned by the
  harness groups plus the live matrix evidence above; **no deferred
  issue remains — the queue-control pack is COMPLETE** (Sessions 0–6,
  DECISIONS #65–#71). The owner's wrap-up directive (commit, push,
  deploy, release) continues with the v0.12.0 cut in this session.

**Checkpoint:** `docs(queue): record Session 6` on main, pushed;
the QA evidence in `qa/session-6-queue/` (13 captures,
pil-verification.json, computed-evidence.json, vlm/ rounds +
summary).

## Session 5 — Queue-control pack: the scheduled-shutdown lifecycle, the safe power boundary, the hardened after-finish action (2026-12-22)

Executed the pack's **Session 5 only** (resumed from the Session 4
checkpoint `df43c49`, clean re-synced clone; the compile environment
rebuilt per SETUP-RUST-ENV.md — rustc 1.100.1, the GTK/WebKit
sysroot, `CARGO_PROFILE_DEV_DEBUG=0`; visual QA on the mock through
vite at 127.0.0.1:5179, dark captures via `window.setTheme('dark')`
after load):

- **The power boundary** (`power.rs`, new) — `PowerAction` typed,
  `PowerAdapter` injectable, `OsPower` carrying the exact per-platform
  fixed argument lists out of the old inline `power()` (now waiting on
  the helper's exit so an OS refusal is a real `Err` that keeps work
  safely paused and surfaces), and `FakePower` recording asks /
  refusing on demand so no test can power off the machine it runs on
  (blueprint task 10, EXECUTION-RULES §4).
- **The lifecycle** — `ShutdownOp`/`ShutdownPhase` (Pausing →
  Countdown → Firing, plus safely-Held fault states), transient by
  design, token-idempotent, driven from the 500 ms ticker through the
  pure `shutdown_step()`; the named constants `SHUTDOWN_COUNTDOWN_MS`
  (the pack's 60 s) and `SHUTDOWN_POSTPONE_MS` (10 min); the shutdown
  hold gates `free_start_slots` (a fifth hold); every active transfer
  is cancelled into the new `PauseOrigin::Shutdown` ownership; the
  countdown arms only when every pause/checkpoint acknowledgement
  landed (`running` empty, fault list empty); a transfer that dies
  mid-pause cancels the power request and parks the operation Held;
  the firing thread revalidates token+phase before the adapter call;
  `power_outcome()` lands the answer (Ok retires, Err holds with the
  reason). Double ticker delivery is structurally a no-op.
- **Cancel/Postpone** — `release_shutdown_paused()` returns exactly
  the operation's own pauses to waiting; the manual hold is never
  touched (the captured `prior_manual_hold` is the UI's honest toast
  copy); Cancel disarms the passed schedule (off-keeps-time);
  Postpone (refused outside a live countdown) moves the moment ten
  minutes out.
- **DECISIONS #67d fixed** — `finish()`'s landing rule
  (`pause_lands()`): a hold-origin pause lands only while its hold
  exists; a Resume queue or a cancelled shutdown that arrived while
  the stop was still acknowledging returns the item to waiting. The
  Session 2 stranding race is over (pinned by test).
- **Startup reconciliation** — `reconcile_stale_shutdown()` disarms an
  armed schedule whose moment passed while the app was closed (time
  kept, `shutdown-op`/`stale` toast, never fires);
  `tidy_loaded_items` releases the dead operation's on-disk
  Shutdown-origin pauses back to waiting.
- **The after-finish hardening** (model doc §7) — paused and held
  downloads block the action (`when_done_state()`), failures open the
  review gate (`when-done-review` event; the list re-derives while
  open), and the typed `resolve_when_done` command carries Retry /
  Remove / Proceed / Cancel through the pure `resolve_review()`: no
  timeout anywhere, closing the dialog is Cancel, the once-per-batch
  and empty-startup protections stay.
- **The UI** — the countdown warning `dlg-shutdown` (the precise
  local time via `shutdownWarningText()`, a plain tabular-seconds
  polite live region that is reduced-motion safe by construction,
  Cancel + the backend-constant Postpone label) and the review gate
  `dlg-review` (the kind-driven `reviewLabels()`, the failed list,
  the four resolutions, the composer-width 680px foot); api.ts typed,
  mock.ts mirrored with `?queue=countdown|held|review` preview knobs.

**Battery:** npm build green; npm check green (22 contract groups —
the prior 20 + the new §21 source contract and §21b behavioral
matrix); extension harness exit 0; `cargo test --workspace` **162
passed / 0 failed / 11 ignored** (app 146 = +14 shutdown_tests, engine
16; +3 more in power.rs — 145→162 against the Session 4 baseline).
**QA:** six PIL-verified captures + DOM truths + three VLM rounds in
`qa/session-5-queue/` — both real review-foot defects (the accidental
two-row wrap, then the first button clipped outside the modal by a
right-justified flex row's leftward overflow, which `scrollWidth`
cannot even see) fixed with DOM-geometry evidence and verified in
round 3 (0 Critical / 0 Major remaining).
**Checkpoint:** `feat(power): add safe scheduled shutdown and
completion review` on main, pushed. Session 6 (integration, the
§10 screenshot matrix, VLM against VISUAL-DIRECTION.md, delivery) is
next per the blueprint.

## Session 4 — Queue-control pack: Settings → Queue, the global ceiling primary and the scheduled-shutdown setting (2026-12-20)

Executed the pack's **Session 4 only** (resumed from the Session 3
checkpoint `48493db`, clean re-synced clone; the compile environment
rebuilt per SETUP-RUST-ENV.md — rustc 1.100.1, the GTK/WebKit
sysroot, `CARGO_PROFILE_DEV_DEBUG=0`; visual QA on the mock through
vite at 127.0.0.1:5179):

- **The primary section** — the Queue tab keeps its v0.11.0 nav
  position, panel and every row id, but the first group's first row
  is now **Maximum simultaneous downloads** on the same 1–10
  stepper, with the spec §5.1 human explanation ("Maximum downloads
  running at the same time, across every queue"). No new mechanism:
  Session 1 already enforced and pinned `max_concurrent` as the
  global ceiling; this session made the UI SAY it, and the
  named-queues help text now states the subordination outright
  ("A queue's limit can lower this maximum for its own downloads,
  never raise it"). §24 Part C's verbatim asserts were amended to
  the new pack wording (the amendment recorded in the harness
  comment).
- **Connections per download, a distinct concept** — the row keeps
  its title and stepper verbatim but moves to its own group at the
  panel's end, with the clarifier that it is how many pieces ONE
  download splits into — separate from how many downloads run at
  once (blueprint task 4).
- **The scheduled shutdown setting (spec §5.4)** — a separate
  "Shut down computer at" switch + a local date/time field (+
  Clear) + a live hint, in its own group after When all downloads
  finish so the time-triggered and completion-triggered actions
  cannot be confused. Two new serde-default Settings fields
  (`shutdownEnabled`/`shutdownAt` — the pair, not a sentinel, so
  the remembered moment survives the switch being off), a
  `tidy_shutdown` that disarms only the armed-without-a-time state
  and never rewrites a set time (the stale-moment reconciliation is
  Session 5's), wired into both load paths like every tidy before
  it. Three new settings.rs tests: older-file migration, camelCase
  round-trip with off-keeps-time, tidy's disarm-only rule.
- **The staged form** — exactly the Start-at idiom: openSettings
  re-seeds from the saved settings on every open, the switch /
  picker / Clear handlers only stage (nothing reaches the backend
  before Save — the one `set_settings` call site is the form's
  Save), Save refuses an armed schedule with no time or a past one
  on the Queue tab with the daily-window inline-error idiom, and
  the datetime parse/format + problem/hint texts live as pure
  util.ts derivations (`localInputOf`/`parseLocalInput`/
  `shutdownProblem`/`shutdownHint`) run directly by the new §20b
  matrix. Nothing in this session fires, pauses or powers
  anything — the lifecycle is Session 5's blueprint session.
- **The reorder explainer (spec §5.2)** — a Queue order note
  ("Waiting downloads are reordered right in the main list…")
  beside the borderless "Show the main list" link that closes
  Settings and lands on the All downloads view with the search
  cleared; §20c pins no draggable/grip/dragstart markup exists
  anywhere in the settings dialog and that the one `reorder_queue`
  call site stays in the list's handlers. NOT a second order
  editor.
- **The stale-tab fix** — all three queue validations (daily
  window, named queues, the new shutdown problem) now `showTab
  ("queue")`; the stale Speed-tab switch the Session 0 audit
  recorded is gone (§20f pins no `showTab("speed")` remains).
- **Retained verbatim** — When all downloads finish keeps its four
  options (only its copy gains "after the last download finishes"),
  and Start queue at / the daily download window keep their ids,
  controls and copy byte-for-byte.
- **Tests** — the new §20 (source contract) and §20b (behavioral
  matrix) harness groups; mock defaults + a `?queue=shutdown`
  preview knob for the armed captures; api.ts types both fields.
  Battery at the Session 4 checkpoint: npm build + check green
  (the full harness incl. §20/§20b), extension harness green,
  cargo test --workspace 145/0/11 (129 app incl. the three new
  settings tests + 16 engine).
- **QA** — five PIL-verified captures + DOM truths in
  `qa/session-4-queue/` (light/dark Queue tab, dark scrolled, the
  armed shutdown, the validation refusal), VLM two rounds: both
  round-1 defects (the two long descriptions ellipsis-truncated by
  `.sr-text span`'s nowrap) fixed with the established
  `.sr-text.wrap` idiom and verified in round 2; the pre-existing
  sidebar/panel boundary and footer scroll-occlusion idioms were
  left alone (recorded, not Session 4 regressions).

## Session 3 — Queue-control pack: the unified list, queue positions and reordering (2026-12-20)

Executed the pack's **Session 3 only** (resumed from the Session 2
checkpoint `74953f2`, clean re-synced clone; the compile environment
rebuilt from scratch per SETUP-RUST-ENV.md — rustc 1.100.1, the
GTK/WebKit sysroot with the libdbus fix, `CARGO_PROFILE_DEV_DEBUG=0`;
visual QA on the mock through vite at 127.0.0.1:5199):

- **One continuous list** — the five `ghead` status sections are
  retired (markup, renderer, element pool and styles); the list is
  one sequence of rows whose own treatments carry the state, ordered
  by the pure `unifiedOrder` derivation (util.ts, run directly by
  the new §19b contract matrix): running work first in vector
  order, the waiting line right behind it in the queue's own order,
  then paused/failed newest-first and completed newest-first — each
  block keeping exactly the arrangement the grouped list had. No
  Active/Queued headings, no separate Queue page (§19 pins both).
- **Real Queued #N positions** — one `qpos` map per render from
  `queuePositions(state.items)` (the authoritative order, never the
  visible one), read by the `Queued · #N` chip, the menu's Move
  enablement and the toasts; a search, a view filter or a narrow
  window never renumbers the queue (§19b).
- **The one reorder operation** — a new `reorder_queue(id, pos)`
  Rust command: `reorder_queued` moves a waiting item to a 0-based
  position among the waiting (clamped to the end), preserves every
  other record's relative order, runs under the same mutex
  `schedule()` plans under, and persists through the existing
  `save()` — the items-vector order IS the priority, so no new
  state, no migration. Drag-and-drop, Move up/Move down and the
  grip's arrow keys all resolve to this one command (one `invoke`
  call site, `moveTo`, pinned by §19); `download_next` is retained
  verbatim as move-to-front, and the Rust test pins
  `reorder_queued(…, 0)` ≡ `move_to_front_queued` order-for-order.
- **Drag for waiting rows only** — a six-dot grip button in the
  row's left padding lane, revealed on hover/focus (never shifting
  the columns); `draggable` and the grip arrive and leave with the
  waiting state, the drop target must be a waiting row too, and the
  drag rides a private MIME type so the app's dragged-URL overlay
  never reacts. Insertion edges render as accent lines on the
  target row (above/below the pointer's half); a cancelled drag
  clears every state.
- **The mid-drag race** — resolved as a refusal on both ends:
  `reorder_queued` returns `None` for anything not waiting (the
  dispatch won the lock first) and the drop handler checks the
  dragged item's live status for the honest "started downloading —
  order kept" toast; the serialization is structural (the single
  mutex), and the both-orders race is pinned in Rust
  (`an_item_that_started_mid_drag_is_never_reordered`).
- **Keyboard + menu** — the grip is a real button: focused arrow
  keys move the row through `moveBy` (scoped ahead of the list
  navigation in the global keydown), Enter/Space opens the same
  item menu; the menu gains Move up / Move down (chevrons, enabled
  at the queue's edges from the real positions) beside the retained
  Download next.
- **Display sort can never mutate priority** — `unifiedOrder` is a
  pure non-mutating derivation, `dropPosition`/`stepPosition`
  compute targets in authoritative space, no display-sort state
  exists (none added); §19 pins the reorder call sites and the
  render paths' purity, §19b pins the display-sort-never-mutates
  invariant behaviorally. The selection bulk menu stays wholly
  separate from the global queue commands (§19).
- **Retired with the headings** — the Completed group's Clear
  button (removal stays per row and per selection: the row menu,
  Del) — DECISIONS #68e, CHANGELOG Changed.
- **Mock fidelity** — `reorder_queue` and a truthful `download_next`
  implemented in mock.ts with the manager's semantics (waiting
  only, clamp, refuse, emit), so dev-mode QA exercises the same
  behavior the Rust side pins.

The QA round: the live mock's schedule was frozen with the real
`pause_queue` command for deterministic interaction evidence (the
simulation otherwise promotes waiting rows mid-capture), the waiting
line seeded through the real `add_download`. 8 PIL-verified captures
in `docs/swiftdl-plus/qa/session-3-queue/` (1920 running light+dark
with the hovered grip, 1920 paused light+dark, 1440, 1120, 820
light+dark) plus 4 DOM-truth files (ev-unified-order,
ev-final-state, ev-interactions with the full interaction matrix:
native drag renumber, grip-arrow keyboard move with focus preserved,
menu Move up/down edge enablement, Download next landing, illegal
drags refused on both source and target). VLM round 1 found one real
defect — the grip's dots inherited the icon set's `fill="none"`
outline and rendered as broken sub-pixel rings at 11px — fixed with
solid filled dots at a 14×17 scale and pixel-verified as a crisp 2×3
grid; its other three flags were refuted with computed styles and
pixel parity (VLM-RESULTS "Session 3"). Round 2 across the five
remaining captures: clean, with its two flags refuted on the record
(non-hovered grips are opacity 0 with byte-identical grip-zone ink;
the "1 paused" count is the Session 2 user-paused-only semantics).
Full battery green: `npm run build`, `npm run check` (the 15 prior
contract groups + the new §19 unified-list source contract and §19b
behavioral matrix), `node tools/test_extension.cjs` (exit 0 from the
repo root — the harness is cwd-sensitive, CI runs it there),
`cargo test --workspace` **142/0/11** (app 126 = the Session 2's 120
+ the 6 new `queue_reorder_tests`; engine 16). Committed as
`feat(queue-ui): support unified list queue ordering`; pushed to
`main`.

**Risks / blockers:** the Session 2 carried risk stands unchanged
(the Resume-mid-transition stranding race is UI-guarded, not yet
Rust-hardened — DECISIONS #67d; per-row resume still works). The
Actions capacity wall was re-tested fresh at this push (see
TEST-RESULTS). No Windows/macOS in the sandbox — the drag gesture's
real WebView2 feel stays the owner's to spot-check.


## Session 2 — Queue-control pack: the main toolbar and the aggregate queue status (2026-12-20)

Executed the pack's **Session 2 only** (resumed from the Session 1
checkpoint `4780d2b` + the records tail `212a31f`, clean re-synced
clone; the compile environment rebuilt from scratch per
SETUP-RUST-ENV.md — rustc 1.100.1, the GTK/WebKit sysroot,
`CARGO_PROFILE_DEV_DEBUG=0`; visual QA on the mock through vite at
127.0.0.1:5179). UI-only, exactly as the blueprint's Session 2 brief
and the audit's §5 plan pin it — **zero Rust bytes**:

- **The four-command toolbar** — `#h-queue` between the title and
  Search: New download (the primary green), Start queue, Pause queue,
  Resume queue, a separator, and the aggregate status chip. Two levels
  by default (the 1120×700 default window cannot hold one row); the
  single row returns at ≥1650px — measured against the real app's
  window controls and the longest status line after the first-draft
  1420px breakpoint clipped the title in the VLM round. Below 960px the
  group goes icon-only with tooltips and accessible names, layering
  over the app's own pre-existing ≤920px narrow mode (untouched). The
  status line is the flexible piece — it ellipsizes, never the title
  or the commands. No Stop queue, no overflow menu.
- **The aggregate status** — `Running` green (N active · M waiting),
  `Paused` amber (0 active · M waiting, plus "· K paused" only when
  user-paused work exists — held work is never counted as waiting),
  `Scheduled` with the clock glyph and the next start time (the
  start-at moment or the daily window's next opening, the later one
  when both gate, day-named when it is another day), `Idle` neutral,
  and `Pausing…`/`Resuming…` through the transitions. Transfers that
  started before a window closed keep the queue honestly `Running`;
  the no-actives case behind a closed window reads `Scheduled` — never
  a false Running (§18b pins it).
- **State-driven enablement, all visible, disabled when inapplicable**
  — the spec §3.3 matrix, derived per render by the pure `queueView()`
  in util.ts (the daily-window mirror of the Rust scheduler, run
  directly by the new §18b contract matrix): Start only from
  idle-with-waiting-work-and-open-schedule (its tooltip carries the
  next start time when the schedule is what holds it back), Pause only
  with actives and no hold, Resume only held-and-settled. A local
  `qPending` guard rides the invoke round trip; the durable transition
  state derives from the authority (hold set + actives still
  acknowledging). The settings listener now re-renders (the hold
  arrives on the settings event), so tray/scheduler-shaped external
  changes move the toolbar — proven through the mock's bridge in
  `ev-interactions.json`.
- **Partial-failure truth** — Pause queue snapshots the actives; when
  the transition settles, any that landed in Error instead of Paused
  toast "N of M transfers paused, K failed".
- **The retired bulk buttons** — the header's view-scoped
  Pause all / Resume all are gone (DECISIONS #67b: the pack's exit
  gate bans the duplicate/contradictory pause affordance; per-item
  bulk stays in the palette, the selection menu and the rows).
- **Palette sync** — Start queue / Pause queue / Resume queue join the
  palette riding the same guarded `runQueue()`; the tray is untouched
  (it exposes no queue actions today — the pack's
  sync-only-where-infrastructure-exists rule).
- **A11y** — accessible names on all four commands, the pack's fixed
  tooltips, the polite sr-only live region that speaks the state word
  alone (only on change — counts never narrate), the app's
  `:focus-visible` ring, and the transition pulse resting under
  `prefers-reduced-motion`.

The QA round: 10 PIL-verified captures + 6 DOM-truth `ev-*.json`
files in `docs/swiftdl-plus/qa/session-2-queue/` (1920 one-row ×
running/paused/scheduled/idle light + running/paused dark; 1440
two-level paused; 1120 default; 820 icon-only light+dark) and two VLM
rounds. Round 1 found two real defects — the 1420px one-row breakpoint
clipped the page title under the longest paused status, and an enabled
command was not visually told apart from the disabled ones — both
fixed (breakpoint 1650 with the status as the ellipsizing piece;
enabled commands read `--text-2`, measured ink 145 vs 194 avg RGB) and
re-verified in round 2 (all clean). Round 2's only remaining flag —
the 70px search input at the narrowest widths — is the app's own
pre-existing ≤920px narrow mode (styles.css line 910), not a Session 2
change; recorded, left untouched per the no-unrelated-cleanup rule.
Full battery green: `npm run build`, `npm run check` (the 15 prior
contract groups + the new §18 toolbar source contract and §18b
queueView behavioral matrix), `node tools/test_extension.cjs`,
`cargo test --workspace` 136/0/11 (identical to Session 1 — zero Rust
bytes). Committed as `feat(ui): add visible global queue toolbar
controls`; pushed to `main`.

**Risks / blockers:** the Resume-mid-transition stranding race is
guarded in the UI (Resume disabled until the pause transition
settles) but not yet hardened in Rust (`finish()` recording
GlobalHold ownership after a concurrent resume cleared the hold would
strand the item paused with no hold to resume — per-row resume still
works; DECISIONS #67d records it for a later session). The Actions
capacity wall stands (re-tested fresh at this session's push — see
TEST-RESULTS). No Windows/macOS in the sandbox — the toolbar's real
WebView2 rendering stays the owner's to spot-check.

## Session 1 — Queue-control pack: the authoritative global hold, pause ownership and the concurrency ceiling (2026-12-20)

Executed the pack's **Session 1 only** (resumed from the Session 0
checkpoint `99fcaf2`, clean re-synced clone; the compile environment
rebuilt from scratch per SETUP-RUST-ENV.md — rustc 1.100.1, the
GTK/WebKit sysroot, `CARGO_PROFILE_DEV_DEBUG=0`). The Rust state and
tests first, no UI redesign, exactly as the pack's Session 1 brief and
the audit's §5 plan pin it:

- **The manual global hold** — `Settings.manual_hold` (serde-default,
  the established migration pattern; older settings.json load false)
  plus the `pause_queue`/`resume_queue`/`start_queue` Tauri commands
  (registered in main.rs, mirrored as typed stubs in api.ts and
  implemented in mock.ts so the bridge and dev-mode previews stay in
  lockstep). `pause_queue` sets the hold and cancels every active
  download across every named queue in one critical section; the hold
  gates all dispatch inside `schedule()` (`starts_held` joins the
  existing start-at/daily-window holds); `resume_queue` clears it and
  releases only the hold's own work; `start_queue` is a plain nudge —
  never a hold bypass. Both hold-changing commands persist and emit
  `settings` so every surface stays in step (the same sync
  `check_start_time` has always used).
- **Pause ownership** — `Item.pause_origin` (`user`/`globalhold`,
  serde-default `user`, so every pre-Session-1 pause stays user-paused)
  and a `cancel_origin` on the running task: a user pause is sticky
  (Pause queue never claims a download the user already asked to
  pause), `finish()` records the pause with its owner when the engine
  task really stops — the checkpoint acknowledgement, never a status
  written optimistically. Resume queue / Start queue / Start download
  never release a user pause; aria2 `pauseAll`/`unpauseAll` keep their
  per-item semantics unchanged. Startup: a download still marked
  active on disk while the hold was persisted belongs to the hold (a
  pause that was in flight when the app stopped) — otherwise the
  crash-restored pause stays the user's, exactly as before.
- **The explicit Start download override** — `add()` with
  `AddRequest.start == true` (the New download window's Start, and every
  other start-now path) releases the hold and the hold's work in the
  same critical section, then persists immediately; "Download later"
  is born paused as the user's own and never touches the hold.
- **The concurrency ceiling pinned, not rebuilt** — per the audit, the
  global `max_concurrent − running.len()` reservation already held
  across queues; it was extracted into `free_start_slots` + a
  `plan_starts` decision pass (still one atomic step under the single
  mutex) and pinned by tests instead of a new mechanism. Named-queue
  caps stay subordinate; lowering the limit never interrupts active
  work.
- **set_settings** now preserves the authoritative hold — it is
  queue-control state, not a preference, so a Settings save carrying a
  stale copy can't silently flip it.

Eleven new tests (the `queue_hold_tests` module + settings round-trips)
drive the same pure decision functions the command paths use — global
pause across three queues, the sticky-user race, no start through the
pause transition, hold surviving restart (including the in-flight
crash case), resume releasing only the held work, the Start-download
override respecting the start-at/daily-window schedule and the
ceiling, Download later preserving the hold, the two-queue ceiling
race, subordinate per-queue caps, and lowering-the-cap behavior. Full
battery green (see TEST-RESULTS.md "Session 1"): `npm run build`,
`npm run check` (15 contract groups), `node tools/test_extension.cjs`,
`cargo test --workspace` 136/0/11 (app 120 = 109 + 11 new, engine 16).
`cargo fmt` was NOT run — the tree was never rustfmt-clean under the
current toolchain (rustfmt 1.100.1 wants to reformat 32 untouched
files); formatting follows the surrounding hand style per
EXECUTION-RULES §1/§6 and the recorded convention (DECISIONS #66).
CHANGELOG `[Unreleased]` opened with the queue-engine semantics
(the toolbar buttons arrive with Session 2's release). Committed as
`feat(queue): add persistent global hold and concurrency ceiling`;
pushed to `main`.

**Risks / blockers:** the toolbar/status surfaces (Session 2) are what
make these commands user-visible; until then they live behind the
command surface only. The Actions capacity wall stands, re-tested
fresh at this session's push: no CI run was created for the commit and
a manual `ci.yml` dispatch on `main` returned 422 "Actions has been
disabled for this repository" (the same wall every session since
v0.9.9 has recorded; the local full battery is the green evidence).
No Windows/macOS in the sandbox — the
engine/manager semantics are unit-tested; real-machine verification
stays the owner's.

## Session 0 — Queue-control pack: repository audit, architecture map & Session-1 contract (2026-12-20)

The owner placed `SWIFTDL-QUEUE-CONTROL-IMPLEMENTATION-PACK.zip` in the
repo root (commit `f82e37b`, on top of the 25.3 records) — the approved
IDM-inspired queue-control direction (visible Start/Pause/Resume queue
toolbar commands, persistent global hold with pause ownership, the
global concurrency ceiling, main-list drag reordering, Settings → Queue
power scheduling, and a safe scheduled shutdown). This session executed
the pack's **Session 0 only**: extracted and read all nine pack
documents, re-cloned `main` (clean, synced), and audited the actual
implementation end-to-end — engine pause/checkpoint path
(`crates/engine` `.swiftdl`/`.part` machinery), the manager/scheduler
(`manager.rs` `schedule()`/`tick()`/`finish()`/`power()`, single-mutex
dispatch), queue data flow UI → commands → manager → engine, settings
persistence (settings.json/downloads.json serde-default migration
pattern), tray/lifecycle, the main-window surfaces, and the CI/release
workflows. Findings, the existing-vs-required capability matrix, the
confirmed state/persistence design, and the code-touchpoint plan mapped
to the pack's Sessions 1–6 live in
`docs/swiftdl-plus/QUEUE-CONTROL-SESSION-0-AUDIT.md`.

Key audit truths: the global simultaneous-download ceiling **already
exists in code** (`free = max_concurrent − running.len()` at dispatch,
per-queue caps subordinate) and needs tests + primary UI framing, not
a new mechanism; the global manual hold and pause ownership **do not
exist** (Status::Paused conflates all origins); the main list is
currently **status-grouped with headers** (the pack's end state is one
continuous list — Session 3's structural change); `when_done` fires
while paused/failed items exist with no failure review; `power()` is a
direct process spawn with no injectable boundary (scheduled shutdown is
entirely new); README's "Settings → Speed" named-queues line was stale
(fixed this session — the blueprint's one permitted docs-only
correction) and `main.ts`'s queue validation still calls
`showTab("speed")` although the fields live on Queue (recorded; a code
fix scheduled for Session 4).

Checks at baseline `f82e37b`: `npm run check` PASS (15 contract
groups), `node tools/test_extension.cjs` PASS, `cargo test -p
swiftdl-engine` 16/16 PASS (rustc 1.100.1 installed this session). Full
`cargo test --workspace` deferred to Session 1 (no behavior changed; the
app crate needs the SETUP-RUST-ENV.md sysroot). CHANGELOG untouched —
`[Unreleased]` stays empty per convention (no user-facing change).
Committed as `docs(queue): map current architecture and implementation
plan`; pushed to `main`.

**Risks / blockers:** the standing Actions capacity wall (report CI
status honestly); no Windows/macOS in the sandbox (platform power code
verified by unit tests with fakes; real-machine checks stay the
owner's).


## Session 25.3 — Release 0.11.0 cut on the owner's "push commit release" directive (2026-12-20)

The wrap-up directive of the Session 25 handoff ("give me prompt for the
next session. wrap up this session. push commit release."): Session 25's
work (25.1 feat + 25.2 docs, already green and pushed) ships as v0.11.0,
exactly per the UX spec §7 flow the 0.9.9–0.10.1 cuts used. The sandbox
had been recycled again with the Session 25 clone lost — the clone was
re-created from origin (main at a6342d2, the Session 25 QA record fix),
nothing unpushed was found, and the whole release ran from that fresh
sync. The cut: the release chore 8694e0c (version strings 0.10.1 ->
0.11.0 across workspace Cargo.toml, the three swiftdl-* Cargo.lock
blocks, tauri.conf.json, extension/manifest.json; the
release_json_maps_to_the_update fixture repositioned to v0.11.1, one
version above the app again — the position the 0.10.1 cut had pre-set;
CHANGELOG [Unreleased] -> [0.11.0] - 2026-12-20 with the compare-link
pair), tag v0.11.0 pushed to origin.

Battery green at the release state (the toolchain + GTK/WebKit sysroot
rebuilt from scratch per SETUP-RUST-ENV.md, Rust 1.100.1): vite build
green, npm run check 15 contract groups (§1–§24 with §24 carrying the
Session 25 batch), the extension harness exit 0 (20 fixture rows), cargo
test --workspace 125 passed / 0 failed / 11 ignored (app 109, engine 16)
— counts identical to the 0.10.1 baseline and the 25.1 feature state.

The Actions capacity wall re-tested at the cut on ALL EIGHT tags: the
seven carried dispatches (v0.9.9/v0.9.10/v0.9.11/v0.9.12/v0.9.13/
v0.10.0/v0.10.1) plus this tag's — all 422 "Actions has been disabled
for this repository". The Windows installer cross-built out-of-CI from
the v0.11.0 tag worktree exactly the 0.10.1 way, the whole toolchain
rebuilt from scratch in the recycled sandbox (Arch-archive LLVM 20.1.8 —
clang 20.1.8-2, lld, llvm, llvm-libs — with the libedit.so.0/
libxml2.so.16 Debian-soname shims; the xwin 0.10.0 splat, SDK
10.0.26100 with the default symlink layer (the windows.h case-collision
symlink verified present); clang-cl driven through the MSVC INCLUDE/LIB
env vars with clang's own intrinsic headers first; RC=llvm-rc;
OPENSSL_NO_SSE2_FOR_TESTING; the appindicator stub .pc entries carrying
the Libs: -L line (the 0.10.1 wall, avoided this time); CARGO_BUILD_JOBS=
1; NSIS 3.11-1 via the Debian nsis + nsis-common packages on the
NSISDIR/NSIS_PATH tree with the share-tree makensis symlink, nsis_
tauri_utils v0.6.1 fetched by the tauri CLI itself; tauri-cli 2.13.1 via
npx; the NSIS payload extracted with Debian's 7zip package for the legs
verification): SwiftDL_0.11.0_x64-setup.exe, 7,070,400 bytes PE32 GUI
NSIS (+1,516 over 0.10.1), sha256
e07e565a35e33366f8144fc84bbdbd4e7aa76d971a07450db655152cfc7673d3,
unsigned like the CI default; the embedded frontend verified — all six
dist assets byte-exact inside the exe (five as identical brotli q9
lgwin22 blobs; the api chunk by its exact Rust-brotli 9.1.1 stream,
reproduced with the same crate's CompressorReader(4096, q9, lgwin22) —
one level stronger than the 0.10.1 exact-content decompression); the
extension legs verified inside the installer (both manifests 0.11.0, the
chromium leg byte-identical to the tag source, the firefox manifest
semantically identical to the release xpi's jq-built copy — build.rs
pretty-prints, jq doesn't; the four-scheme filter and the "magnet"
hand-off in both legs' background.js, MIME_EXT in both legs' content.js/
popup.js, the Torrents group and the torrent chip in both legs'
filetypes.js — the Session-25 literal set); the compiled literals
verified (the Session-23 regression set — both assadigit/swiftdl URLs,
harshsinghsv absent, up-to-date/skipped, update-progress, .part — plus
Torrents/torrent/magnet:/0.11.0/com.swiftdl.app in the app binary).
Published live as latest (release 489736683) with 4 assets: the exe, the
extension zip, the firefox xpi, and SHA256SUMS.txt assembled from the
API-re-downloaded draft assets — all three hashes match the local
builds; the unauthenticated public download re-verified (200, 7,070,400
bytes, the same sha256) — with the honest pending-platforms note now
naming all EIGHT pending tags (v0.9.9 through v0.11.0).

**Known issues / honest boundaries:** the macOS/Linux legs remain
pending the account-level Actions hold (nothing to do with the code);
nothing else new.

**Risks / blockers:** none. The standing post-plan handoff continues —
the owner's next directive is the next session.

## Session 25.1 — the owner's second post-plan batch: the About fork button, the Torrents gate group, the Queue settings tab (2026-12-20)

Session 25 executed `docs/swiftdl-plus/SESSION-25-SPEC.md` (Session 24.3's
plan, DECISIONS #62) end to end in one session, all three parts:

**§2 the About fork button** — Settings → About gains a "SwiftDL+ fork on
GitHub" row (the "View on GitHub" button, `.btn sm`) above the Debug log
row, wired beside `set-log` through the existing `open_url` command with
the canonical `https://github.com/assadigit/swiftdl` — the same URL
`update.rs` points every check at; the §24 contract holds that every
github.com literal in main.ts is the fork's own and the original repo's
owner appears nowhere.

**§3 the Torrents gate group** — the file-type gate's sixth group across
all four synchronized copies (`extension/filetypes.js`, `util.ts`'s
GATE_GROUPS/GROUP_ORDER, `settings.rs`'s BUILT_IN_GROUPS/GROUP_ORDER as
six-entry arrays, and the fixture: T12 flipped to Torrents, T22/T23
added). Two-sense membership: the `magnet:` scheme is inherent (never a
chip; the cover line states it), the `torrent` extension an ordinary
editable chip. The background's `"magnet"` hand-off and the app's
clipboard offer now follow the group's toggle (missing group means on —
an older store is unaffected until the six-group push lands); `.torrent`
rides the existing `shouldTake` classify path; the explicit-intent
surfaces (context menu, composer paste, "anyway", the local RPC
hand-over) stay ungated per the gate spec's §3/§6 rule, restated as the
gate spec's new §14 amendment (its title line now carries "amended: §14
— Torrents").

**§4 the Queue settings tab** — `data-tab="queue"` (the inbox glyph)
between Speed and Browser; a new `data-panel="queue"` with `<h2>Queue</h2>`
and two set-groups: the three owner-named rows (Connections per download,
Simultaneous downloads, Named queues — verbatim markup and ids) and the
queue-timing card moved verbatim from Speed's Automation section (When
all downloads finish / Start the queue at / Daily download window). The
reading of the spec's panel description — one h2 and two set-groups —
retires the Automation heading with the move (DECISIONS #63 records it;
the revert is one markup block). Speed keeps the limit, proxy/debrid/
bind, AI, phone and Local API rows; every control keeps its id and
wiring — the Rust settings behind them are untouched.

**Battery:** the sandbox was recycled — the clone re-synced, the Rust
toolchain and sysroot rebuilt per SETUP-RUST-ENV.md (Rust 1.100.1).
`npm run check` green with the new §24 contract group (15 groups now,
§1–§24); `node tools/test_extension.cjs` green with the flipped T12 sims
and the new magnet-case sims (Torrents off → ok:false quiet, on → ok:true,
no store → ok:true; 20 fixture rows); `cargo test --workspace` RUN and
green — 125 passed / 0 failed / 11 ignored (app 109, engine 16), counts
identical to the 0.10.1 baseline: settings.rs's six-group model with the
older-store reads-on rule, and native_host's persist test updated to pin
the five-group-write-gets-Torrents-defaulted-in truth (the battery's one
first-run catch). vite build green.

**QA** (`docs/swiftdl-plus/qa/session-25-1/`): 14 DPR-2 mock captures
light+dark at 820x520 — the Queue tab (plus the scrolled timing-card
variant), the slimmed Speed panel, the File types panel with the Torrents
row and its open chip editor (plus the from-the-top variant; the two
cover all six rows), and the About fork row (base + hover); 12 ev-*.json
DOM truths; `pil-verification.json` PASS (all captures non-blank, every
light/dark pair differs ~187–189, the fork label's ink, the hover fill
change measured 18.4/36.8 mean-abs, the catTorrent glyph's stroke ink in
both themes); 8 VLM rounds — 0 Critical / 0 Major after triage (the
panel-fold clips are the by-design scroll, the "×" and scrim bleed are
pre-existing chrome, the Debrid "clipping" claim refuted by DOM geometry
207px scrollWidth == clientWidth in a 505px row; the glyph reads as a
magnet at 16px in both themes, one minor faintness note recorded).
Honest boundaries: the real-browser magnet click both ways, the real
`open_url` open, and the popup's Torrents row are the owner's machine.
`computed-evidence.json` carries the full record.

CHANGELOG `[Unreleased]` carries the owner's next cut (expected v0.11.0,
two Added + one Changed — the release waits for the owner's directive).
Commit `8718ab2` pushed to origin/main; DECISIONS #63; NEXT-SESSION.md
refreshed.

**Risks / blockers:** none.


## Session 24.3 — the Session 25 spec: the Queue tab, the About fork button, the Torrent magnet category (2026-12-20)

The owner's second post-plan directive batch (three features, quoted
verbatim in the spec's preamble) became
`docs/swiftdl-plus/SESSION-25-SPEC.md` — the plan and spec the owner
asked for ("create a plan and spec for them, we do them in next
session, by your prompt"), written for Session 25 to execute. One
session, three parts: the About fork button riding the existing
`open_url` command with the canonical https://github.com/assadigit/
swiftdl; the Torrents gate group — the file-type gate's sixth group
across all four synchronized copies, the magnet scheme ruled by the
group's toggle on the interception surfaces while the
explicit-intent surfaces stay ungated; and the Queue settings tab
carrying the three owner-named queue rows plus the queue-timing card
(the Automation move is the spec's one flagged call, the owner's
screenshot as evidence, preserved at
`docs/swiftdl-plus/qa/session-25-spec/owner-queue-automation-card.png`).
No code changed this session; DECISIONS #62 records it, and
NEXT-SESSION.md is now the Session 25 kickoff prompt pointing at the
spec. The expected release after Session 25 is v0.11.0, on the
owner's directive.

**Risks / blockers:** none.


## Session 24.2 — Release 0.10.1 cut on the owner's standing "release it" directive (2026-12-20)

The first release directive under NEXT-SESSION.md's standing post-plan
handoff: the Session 24.1 pass (DECISIONS #60) ships as v0.10.1, a
patch cut (a styles-only change on top of 0.10.0), exactly per the
spec §7 flow the five plan releases used. The cut: the release chore
28ed660 (version strings 0.10.0 -> 0.10.1 across workspace
Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
extension/manifest.json; the release_json_maps_to_the_update fixture
repositioned to v0.10.2, one version above the app again — the
maintenance the 0.10.0 cut had gotten pre-positioned from Session 23.1
and this cut performs itself, caught first by the battery; CHANGELOG
[Unreleased] -> [0.10.1] - 2026-12-20 with the compare-link pair,
which also repairs the [0.10.0] link the 0.10.0 cut had missed — the
link block still pointed [Unreleased] at v0.9.13...HEAD), tag v0.10.1
pushed to origin.

The Actions capacity wall re-tested at the cut on ALL SEVEN tags: the
six carried dispatches (v0.9.9/v0.9.10/v0.9.11/v0.9.12/v0.9.13/
v0.10.0) plus this tag's — all 422 "Actions has been disabled for
this repository" (the actions/permissions PUT still answers 204 and
still unblocks nothing). The Windows installer cross-built out-of-CI
from the v0.10.1 tag worktree exactly the 0.10.0 way, the whole
toolchain rebuilt from scratch in the recycled sandbox (Arch-archive
LLVM 20.1.8 with the libedit.so.0/libxml2.so.16 Debian-soname shims;
the xwin splat VC 14.44.17.14 + SDK 10.0.26100; clang-cl through the
MSVC INCLUDE/LIB env vars with clang's own intrinsic headers first;
the appindicator stub .pc — this time with the Libs: -L line, without
which tauri-cli 2.13.1's get_library_path panics on its stdout[2..]
slice of the 1-byte "\n" pkg-config answer, the one new wall this
session, recorded in TEST-RESULTS; CARGO_BUILD_JOBS=1; NSIS 3.11-1
via the Debian nsis + nsis-common packages on the NSIS_PATH/NSISDIR
tree, nsis_tauri_utils v0.6.1 fetched by the tauri CLI itself).

SwiftDL_0.10.1_x64-setup.exe, 7,068,884 bytes PE32 GUI NSIS (+699
over 0.10.0), sha256
ad5850159b54accb7473cde7c1f83379ff56435a4f38972f20eab74468e9fd17,
unsigned like the CI default; the embedded frontend verified (all
six dist assets — five as identical brotli q9 lgwin22 blobs, the api
chunk by exact-content decompression), the extension legs verified
(both manifests 0.10.1, the four-scheme filter and MIME_EXT in both
legs), the compiled literals verified (the Session-23 regression set
plus the Session-24 CSS rules — the half-strength illustration rule
and the 35px hero block). Published live as latest through the REST
API with 4 assets (the exe, the extension zip, the firefox xpi,
SHA256SUMS.txt from the API-re-downloaded draft assets — all three
hashes match the local builds; the unauthenticated public download
re-verified) and the honest pending-platforms note naming all seven
pending tags (v0.9.9 through v0.10.1).

**Known issues / honest boundaries:** the macOS/Linux legs remain
pending the account-level Actions hold (nothing to do with the code);
nothing else new.

**Risks / blockers:** none. The plan stays complete; the standing
post-plan handoff continues — the owner's next directive is the next
session.

## Session 24.1 — the owner's post-plan pass on the empty dashboard (2026-12-20)

The first owner-directed session after the plan closed, shipped as
e73a38a and folded into the record here with its release: the owner
asked in chat — "Lower the opacity of download illustration by 50%
and reduce the size of download now by 20% (+ new download)" — and
the mapping (recorded in DECISIONS #60 for the owner to redirect)
lands on the empty dashboard, the one screen carrying both targets:
the outline illustration (.empty-art, one opacity: .5 rule for both
theme variants) and the "+ New download" hero CTA (every dimension
-20%: 44 -> 35px tall, padding 20 -> 16, radius 12 -> 10, label
15 -> 12, icon 18 -> 14, kbd 22/12 -> 18/10) — still the ONE button
off the 32px Session-19 scale, .btn.primary semantics intact. The
§21 contract amended to the owner's values plus the new opacity
assertion; the striped bar, the token palette and every other
Session-19/20 lock untouched. QA in qa/session-24-1/ (before/after
captures in both themes, computed evidence — opacity 1 -> 0.5,
height 44 -> 35, width 248.1 -> 199.6, font 15 -> 12, icon 18 -> 14,
kbd 22/12 -> 18/10 — PIL verification PASS, two VLM compare rounds to
0C/0M). npm run check green across all 14 groups; no Rust surface
touched so no cargo re-run (the session-23-1 battery stood). The
CHANGELOG carried the entry under [Unreleased] until the 24.2 cut.

## Session 23.2 — Release 0.10.0 cut per the UX refresh spec §7; the plan closes (2026-12-19)

The Session 23 release (the updater hardening + update settings + the
manual check, DECISIONS #59) ships, and with it the UX refresh &
upstream mirror plan's definition of done (spec §9) is met: five
sessions shipped, released and published (0.9.10 → 0.10.0), the battery
green at every tag, §20–§23 contract sections locked. The cut: the
Session 23.1 commit f9c5cec and the release chore 75bc36c (version
strings 0.9.13 -> 0.10.0 across workspace Cargo.toml, the three
swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/manifest.json;
CHANGELOG [Unreleased] -> [0.10.0] - 2026-12-19 with the compare-link
pair), tag v0.10.0 pushed to origin.

The Actions capacity wall re-tested at the cut on ALL SIX tags: the
v0.10.0 dispatch and the carried v0.9.13/v0.9.12/v0.9.11/v0.9.10/
v0.9.9 completion dispatches all return 422 "Actions has been
disabled for this repository" — every macOS/Linux installer since
0.9.9 stays pending a workflow re-run when capacity returns, with
their notes intact on all six releases. The Windows installer
cross-built out-of-CI from the v0.10.0 tag source exactly the 0.9.13
way (the same sandbox rebuilt from scratch: Arch-archive LLVM 20.1.8
clang/lld/llvm/llvm-libs with the libedit.so.0/libxml2.so.16
Debian-soname shims, the xwin splat VC 14.44.17.14 + SDK 10.0.26100
with the default symlink layer, clang-cl through the MSVC
INCLUDE/LIB env vars with clang's own intrinsic headers first,
OPENSSL_NO_SSE2_FOR_TESTING, the appindicator stub .pc entries (the
tauri CLI's "Can't detect any appindicator library" wall, worked
around exactly as 0.9.12/0.9.13 recorded), CARGO_BUILD_JOBS=1, NSIS
3.11-1 + kichik's Win/RestartManager.nsh + nsis_tauri_utils v0.6.1
through the NSIS_PATH/NSISDIR tree — this time the tauri CLI itself
also fetched the nsis_tauri_utils zip cleanly, so only makensis and
the share tree came from the local build).

SwiftDL_0.10.0_x64-setup.exe, 7,068,185 bytes PE32 GUI NSIS (-7,190
under 0.9.13 — the updater hardening removed more lines than it
added), sha256
969b1c1d48e9605ead39335b748dc90c62128641a35b07ac3bfed9c0974cf746,
unsigned like the CI default; the embedded frontend verified (all
six dist assets byte-exact — five as identical brotli q9 lgwin22
blobs, and the api chunk, whose Rust-encoder stream differs from the
C one-shot on this input, by exact-content decompression of the
embedded stream — the honest method note recorded in TEST-RESULTS);
the extension legs verified (both manifests 0.10.0, the four-scheme
filter and MIME_EXT in both legs); the compiled Session-23 literals
verified in the app binary and the bundled frontend (both
assadigit/swiftdl URLs present, harshsinghsv absent, the distinct
phase texts, the up-to-date and skipped status strings, the narrow
set_skipped_update_version command, the update-progress event and the
.part temp suffix). Published live as latest through the REST API with
4 assets (the exe, the extension zip, the firefox xpi, SHA256SUMS.txt
from the re-downloaded assets — all three hashes match the local
builds) and the honest pending-platforms note naming all six pending
tags.

**Known issues / honest boundaries:** the macOS/Linux legs remain
pending the account-level Actions hold (nothing to do with the code);
the four-line 403 error status extends below the General panel's fold
until the panel scrolls (the panel scrolls by design — the recorded
Session-19 resolution; full text proven rendered and scrollable);
the boot-window race (a manual check in the first ~5 seconds can be
restored by the auto-check's finally block) is upstream's own
checkUpdate code path, unreachable in the real backend's timing.

**Risks / blockers:** none. **The plan is complete** — NEXT-SESSION.md
now points at the completion state; any future session resumes from
the pushed HEAD and the standing post-plan handoff.


## Session 23.1 — the upstream mirror pack B part 2: the updater hardening + update settings + the manual check, mirrored to THIS repo (2026-12-19)

The last package of the UX refresh plan (spec §6 Session 23): the four
upstream commits cc9663c0 + 6875a0e4 + fc4120c2 + 311627bf mirrored
with every new URL remapped from harshsinghsv/swiftdl to
assadigit/swiftdl. cc9663c0: late update-progress events light the
banner only when an install is already in flight; the TempGuard is
created before the file handle so a failed download deletes its
.part even on Windows and a failed create never touches a file we
did not write; verifying and starting carry distinct texts (Checking
the download… / Installing update. SwiftDL will restart.) with the
live region carrying the phase only and the ticking percent in its
own plain .up-percent span; without an in-place install the banner
opens the release page directly; the release mapping split into pure
to_update/from_release functions; the URL check parses host and path
(is_official_download: https + github.com + /assadigit/swiftdl/
releases/download/) instead of the deleted DOWNLOAD_PREFIX. 6875a0e4:
the failed-update banner is dismissible (the error branch's skip X)
and late checks during an install are ignored (the stale-result
guard). fc4120c2: the mock's versions refreshed (app 0.9.13
(preview), update 0.10.0). 311627bf: Settings → General → Updates —
the automatic-check toggle, the 1/6/12/24h interval segmented control
(disabled when checks are off, tidied in settings.rs and the manager
at load and save), the persisted skipped version and the manual
Check for updates that clears the skip and reports up-to-date /
available / error; the skipped version migrates from localStorage to
settings.json once at boot; the narrow set_skipped_update_version
command persists it without emitting the settings event that would
reset an open Settings form; automatic checks follow the saved
settings (scheduleUpdateChecks replaces the hardcoded 12h timer).

Contract §23 completed (14 groups green, part 1 amended to the new
allowlist/banner-markup state); cargo test --workspace 125 passed /
0 failed / 11 ignored (app 105 -> 109); QA in qa/session-23-1/ (24
captures light+dark — the Updates group, the manual check's three
outcomes, the full install sequence with the distinct phase texts,
the failed and dismissed banners, and the closing main-window +
download-window regression sweep; 26 DOM-truth files; PIL PASS; nine
VLM rounds to 0 Critical / 0 Major after two evidence-backed
refutations).

## Session 22.2 — Release 0.9.13 cut per the UX refresh spec §7 (2026-12-19)

The Session 22 release (the updater cluster part 1, DECISIONS #58)
ships. The cut: the Session 22.1 commit e0d8593 and the release chore
3be3513 (version strings 0.9.12 -> 0.9.13 across workspace Cargo.toml,
the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
extension/manifest.json; CHANGELOG [Unreleased] -> [0.9.13] -
2026-12-19 with the compare-link pair), tag v0.9.13 pushed to origin.

The Actions capacity wall re-tested at the cut on ALL FIVE tags: the
v0.9.13 dispatch and the carried v0.9.12/v0.9.11/v0.9.10/v0.9.9
completion dispatches all return 422 "Actions has been disabled for
this repository" — every macOS/Linux installer since 0.9.9 stays
pending a workflow re-run when capacity returns, with their notes
intact on all five releases. The Windows installer cross-built
out-of-CI from the v0.9.13 tag source the 0.9.12 way (Rust 1.100.1 ->
x86_64-pc-windows-msvc, LLVM 20.1.8 userland, the xwin winsysroot splat
VC 14.44.17.14 + SDK 10.0.26100 through the space-free symlink tree,
clang-cl via the MSVC INCLUDE/LIB env vars with clang's own intrinsic
headers first, OPENSSL_NO_SSE2_FOR_TESTING, the appindicator stubs,
CARGO_BUILD_JOBS=1, NSIS 3.11-1 + the tauri plugin): the honest
toolchain note recorded in TEST-RESULTS — apt.llvm.org pruned its EOL
LLVM 20 line and GitHub's llvmorg-20.1.8 release carries no
x86_64-linux tarball, so the same upstream 20.1.8 came from the Arch
Linux archive (clang/lld/llvm/llvm-libs, with libedit.so.0 and
libxml2.so.16 satisfied through their same-API Debian sonames).

SwiftDL_0.9.13_x64-setup.exe, 7,075,375 bytes PE32 GUI NSIS (+25,364
over 0.9.12), sha256
0df5b4326fd2d3830a55e8ed109079071ed27e7e95d45a7b12572c6c066793d5,
unsigned like the CI default; the embedded frontend verified the
0.9.12 way (all six dist assets byte-exact as brotli q9 lgwin22 blobs
inside the shipped exe), the extension legs verified inside the
installer (both manifests 0.9.13, the four-scheme filter and MIME_EXT
in both legs), and the compiled Session-22 literals verified in the
app binary (both assadigit/swiftdl URLs present, harshsinghsv absent,
the update-progress event + the digest-refusal + the install-guard +
the up-to-date-refusal strings). Published live as latest through the
REST API with 4 assets (the exe, the extension zip, the firefox xpi,
SHA256SUMS.txt from the re-downloaded assets — all three hashes match
the local builds) and the honest pending-platforms note naming all
five pending tags.

**Known issues / honest boundaries:** the macOS/Linux legs remain
pending the account-level Actions hold (nothing to do with the code);
the first xwin splat attempt with --disable-symlinks silently dropped
the case-colliding SDK headers (windows.h) — the re-splat kept the
default symlink layer; GNU-style CFLAGS (--winsysroot/-isystem) are
rejected by clang-cl — the MSVC INCLUDE/LIB env vars are the working
idiom, matching the recorded "clang's own intrinsic headers FIRST"
fix.

**Risks / blockers:** none (Session 23 — the pack B part 2, cc9663c0
+ 6875a0e4 + fc4120c2 + 311627bf, the update settings + the manual
check, v0.10.0 — is the last session of the plan).


## Session 22.1 — the upstream mirror pack B part 1: the updater cluster, mirrored to THIS repo (2026-12-19)

Package R4 pack B part 1 of the UX refresh spec §6, the two upstream
mirrors with the repository remapped from harshsinghsv/swiftdl to
assadigit/swiftdl in every URL, allowlist and test the commits touch —
the owner's explicit rule that updates must always come from THIS
repo's releases.

a863fe86 (streaming install with digest verification): install_update
takes version: String, never a URL — it re-checks the release and
refuses when up-to-date or when the release moved since the banner
("SwiftDL+ {v} is now available; the banner shows the new release",
our fork's branding), so the webview never picks the asset; the
installer streams to a unique SwiftDL-update-<pid>-<nanos>.part under
a TempGuard (deleted on every drop) while its SHA256 is computed;
runs only after size and digest match the release's digest
(finish_download refuses both mismatches, deleting the file); a
missing or malformed digest refuses before any download (parse_digest
gates can_install to Windows + a verified-shape sha256);
safe_installer_name refuses anything but a bare .exe; progress events
downloading/verifying/starting reach the main window (throttled
~200ms) and the banner runs the Phase state machine — downloading
with the bar (indeterminate-hidden when the total is unknown or 0),
verifying/starting on "Installing update. SwiftDL will restart." (the
distinct "Checking the download…" phase text is upstream's later
cc9663c0, Session 23's), the error state with Retry + Open release
page; one install at a time behind the INSTALLING AtomicBool
(begin_install/end_install; a successful install keeps the slot — the
app is exiting). Update drops the public asset URL (asset_url/
asset_name/asset_digest are #[serde(skip)]) and gains size +
can_install. Remap sites: update.rs's LATEST, the DOWNLOAD_PREFIX
allowlist, the check() page fallback, and the mock's page URL.

c4b4d9e6 (the banner action row stays on one line): white-space
nowrap on .ob-actions .link-btn and .cats-foot .link-btn (our
accent-text token kept); the mock's versions refreshed the upstream
way (app "0.9.12 (preview)", banner 0.9.13 — one above, so the mock
shows the banner; size 0 under ?updateUnknown — the no-size release
for the indeterminate capture; the backend's own no-digest refusal
under ?updateError; install_update holds an unresolved promise like
the real backend whose install ends in app exit).

Tests: update.rs ports upstream's full suite (pick/compare/digest
parse + verify/no-install/name-safety/size-mismatch/digest-mismatch/
rename-into-place/missing-digest) plus every_url_points_at_this_fork
(the remap assertion, the original's name assembled from parts so the
file cannot contain the literal it scans for); tokio gains fs +
io-util; contract §23 part 1 added to tools/test_download_dialog.cjs
(13 groups green); cargo test --workspace 121 passed / 0 failed /
11 ignored (app 96 -> 105); the extension harness exit 0; vite build
green. QA in qa/session-22-1/ (14 mock-driven banner captures light +
dark across seven states with per-state DOM evidence; PIL PASS incl.
the bar pixel-exact at 38.71% and 100%; five VLM rounds to 0 Critical
/ 0 Major, the one refuted claim closed by DOM geometry). The striped
bar, the token palette and the Session-20 empty state untouched.


## Session 21.2 — Release 0.9.12 cut per the UX refresh spec §7 (2026-12-19)

The Session 21 release (the upstream mirror pack A, DECISIONS #57)
ships. The cut: the Session 21.1 commit 98350ea and the release chore
e0314d4 (version strings 0.9.11 -> 0.9.12 across workspace Cargo.toml,
the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
extension/manifest.json; CHANGELOG [Unreleased] -> [0.9.12] -
2026-12-19 with the compare-link pair), tag v0.9.12 pushed to origin.
The Actions capacity wall re-tested on ALL FOUR tags exactly as the
user's instruction and §7's carried items ask: the v0.9.12 dispatch AND
the carried v0.9.11/v0.9.10/v0.9.9 completion dispatches all return the
recorded 422 "Actions has been disabled for this repository" (the two
Release runs from 2026-12-17 still sit queued) — all three carried
items stay pending with their notes intact. On the standing §0.6
fallback the release was cut manually through the REST API: release
488710007 created as a draft with the workflow's own note shape
(CHANGELOG section + Install + the honest pending-platforms note
naming all four tags), assets uploaded (the cross-built Windows
installer + swiftdl-extension.zip + swiftdl-firefox.xpi from the tag
worktree), SHA256SUMS.txt computed from the re-downloaded assets
(all three hashes match the local builds — the checksums job's own
order), then published — live as latest with 4 assets. The Windows
cross-build (the 0.9.11 way, details in DECISIONS #57): the sandbox
was recycled so the toolchain was rebuilt from scratch — LLVM 20.1.8
from apt.llvm.org debs extracted userland (no root), xwin 0.10 splat
(--use-winsysroot-style) for the SDK, clang-cl for C + lld-link for
the link, aws-lc-sys's hrss gate + intrinsic header order solved
(OPENSSL_NO_SSE2_FOR_TESTING + clang's own intrinsic headers first —
the two halves of DECISIONS #56's recipe, rediscovered
from the raw errors), NSIS 3.11-1 (trixie's, replacing the retired
3.08) + Win/RestartManager.nsh from kichik/nsis + the
nsis_tauri_utils v0.6.1 plugin through the merged NSIS_PATH/NSISDIR
prefix, the appindicator stub .pc entries for the bundler's tray
probe. Installer verified: PE32 GUI NSIS, 7,050,011 bytes, sha256
1fedf886...f1093568; the embedded frontend byte-exact as brotli q9
blobs (the changed main/download JS + both CSS companions); the
extension legs verified inside the installer (the widened scheme
filter + MIME_EXT in both legs, manifest 0.9.12); the compiled A2
refusal literal found in the exe. All session-21 gates green at the
tag (npm run check 12 groups incl. §22, extension harness exit 0,
cargo test --workspace 112/0/11, vite build 476 ms).

**Risks / blockers:** the account-level Actions hold (the standing
wall) — re-run release.yml on v0.9.9/v0.9.10/v0.9.11/v0.9.12 when
capacity returns and remove the pending notes. Next session: 22
(R4 pack B part 1 — the updater cluster a863fe86 + c4b4d9e6 mirrored
to THIS repo, §6, release v0.9.13).


## Session 21.1 — the upstream mirror pack A: three small fixes (2026-12-19)

Package R4 pack A of the UX refresh spec (§5), DECISIONS #57: the
three small upstream commits mirrored — behavior and tests, not their
CHANGELOG lines or formatting quirks, ported close to verbatim where
our forked files still matched (all five touched files did; the full
patches fetched with the GitHub get_commit tool). A1 e8b4b4e: the
context-menu scheme filter widened (magnet/ftp right-clicks now hand
over instead of drawing the red "!"), plus our fork's "anyway"
message path widened to keep both filters on the app's accepted set.
A2 c3ad801: rpc.rs's jsonrpc hand-over trims + allowed_handover_url
(all four schemes, case-insensitive) with the aria2.addUri-style
dispatch assertions. A3 d857609: probe.rs infers the extension for
extensionless media links (ext_from_mime/ext_from_query + the
(raw_name, inferred_ext) match arm) with both upstream tests ported
(engine 14 → 16), the two composer surfaces resolve the
suggested-name category/dir, and the extension's grabbed-media
fallback names carry the same MIME_EXT map; mock.ts mirrors the
inference for the QA capture. Contract §22 added; §1–§21 kept green;
test_extension.cjs extended with the context-menu scheme section.
QA in qa/session-21-1/ (unit evidence captured to files, the
mock-driven composer captures light+dark showing the inferred
.mp4/Video, the row's r-ext chip, PIL PASS, one light VLM round —
0C/0M).

**Risks / blockers:** none.


## Session 20.2 — Release 0.9.11 cut per the UX refresh spec §7 (2026-12-19)

The Session 20 release (the redesigned empty dashboard, DECISIONS #56)
ships. The cut: the Session 20.1 commit f1ef9a2 and the release chore
e131fc6 (version strings 0.9.10 -> 0.9.11 across workspace Cargo.toml,
the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
extension/manifest.json; CHANGELOG [Unreleased] -> [0.9.11] - 2026-12-19
with the compare-link pair), tag v0.9.11 pushed to origin. The Actions
capacity wall re-tested exactly as §7's carried items ask: the v0.9.11
workflow dispatch AND the carried v0.9.10/v0.9.9 completion dispatches
all return the recorded 422 "Actions has been disabled for this
repository" (the permissions PUT still 204s without unblocking — the
two Release runs from 2026-12-17 still sit queued), so both carried
items stay pending with their notes intact. On the standing §0.6
fallback the release was cut manually through the REST API: release
488655621 created with the CHANGELOG-extracted notes plus the Install
section carrying the honest pending-platforms note; the extension legs
replicated exactly (the zip and the Firefox xpi with the jq manifest
rewrite, manifest version 0.9.11); the Windows windows-latest leg
reproduced in-sandbox from the tag's exact source (git worktree at
v0.9.11; npm run build for the frontend, then the cargo-xwin
cross-compile — Rust stable 1.100.1, target x86_64-pc-windows-msvc,
LLVM 20.1.8 from apt.llvm.org (clang-cl + a symlink for the
Debian-packaging quirk, llvm-ar, lld-link, llvm-rc), the xwin-splatted
CRT+SDK, CARGO_BUILD_JOBS=1 for the 4 GB sandbox — the first attempt
OOM-killed on the windows crate with the QA browser still resident, the
re-run clean after freeing it; the appindicator probe satisfied with
the stub pkg-config entries; NSIS 3.08-3+deb12u1 from Debian plus the
upstream Win/RestartManager.nsh (kichik/nsis — the one the 3.08
archive never shipped), makensis via the merged NSIS_PATH/NSISDIR
prefix) — producing SwiftDL_0.9.11_x64-setup.exe (7,044,796 bytes,
PE32 GUI NSIS — the +327 KB over 0.9.10 is the embedded outline art
pair, sha256
ffc3b0843eedbe2193eb9a1f1865f5c6e09abf5c536b56ed2a7809dda891fc23,
unsigned like the CI default). The embedded frontend verified the
0.9.10 way, one level deeper: the CSS, the main JS and BOTH art PNGs
matched byte-exact as brotli q9 blobs inside the shipped exe (tauri's
own compression settings), and the decompressed CSS/JS carry the exact
Session-20 rules (hero 44px/0 20px/r12/15px, icon 18px, kbd 22/12, art
150px with the data-theme swap pair, the #empty-ext link idiom with
hover underline, the actions column, .btn still 32/16/r10 with the
retired 0.9.10 hero geometry absent, the R3 fold
!q && !items.length && !connected at all three sites) —
SHA256SUMS.txt regenerated from the re-downloaded assets exactly as
the checksums job would. Published as latest at
https://github.com/assadigit/swiftdl/releases/tag/v0.9.11 (4 assets).
Battery at the cut state: build 1.13 s, npm run check 12 contract
groups (§21 the Session-20 empty-dashboard contract), extension exit
0. Records in DECISIONS #56; the QA evidence in qa/session-20-1/.

## Session 20.1 — the redesigned empty dashboard (2026-12-19)

Package R2+R3 of the UX refresh spec (§4): the first-run empty
dashboard becomes an inviting hero. The owner's outline art
(swiftdl-empty-outline-light/dark.png from
assets/swiftdl-plus/empty-state-outline-v1/, copied to
app/ui/public/empty/) replaces the Session 6.2 tile on the
dashboard-empty state ALONE — rendered 150px wide (art 1089×887,
aspect 1.23:1), alt="" decorative, theme-following through the app's
own rule: a CSS pair swapped on :root[data-theme] so "system" resolves
via theme.ts's media listener exactly like every other theme asset
(ev-empty-light/dark.json record the swap live under pref=system with
emulated media, both directions). #empty-add is the one oversized
button in the app: 44px tall (≈1.47× the pre-Session-19 30px linear
footprint — the spec's ≈1.5×), padding 0 20px, radius 12px, 15px
label, 18px icon, kbd scaled to 22px/12px; it keeps .btn.primary
semantics with §10's flat-green + 0 1px 2px shadow locks intact (the
ID rule sits after :focus-visible's r6, so the focus ring wraps the
hero's own 12px radius — pixel-verified #1F7A46 in the light capture).
Every other button stays on the Session-19 scale (§20's ladder
assertions unchanged and green). #empty-ext demotes from .btn to the
borderless link idiom (the onboarding .link-btn reference): accent
color, weight 550, 13px, hover = underline plus the accent-soft
whisper of tint, the globe icon dropped, opening the same
openExtensionGuide() flow. R3: the pitch additionally gates on no
connected browser — ext = !q && !state.items.length && !connected with
connected = (state.integration?.browsers || []).some(b => b.lastSeen),
the Settings panel's own signal; loadIntegration() re-renders the
empty state when that signal flips (boot resolution included — the
timing probe in computed-evidence.json shows ext visible at t=0 with
integration null, gated at t=300 after the status resolves), and the
hidden pitch leaves no layout hole (the actions stack re-centers the
hero alone on the column center, 613.99 vs 614.00 measured). §21 added
to the contract suite (hero ≥42px/≥11px radius via styles.css, the
link class with no .btn base, the art files + both variants
referenced, the searchOff swap, the column stack) and §12 amended with
the integration-gate assertions. QA in qa/session-20-1/ (38 DPR-2
captures, computed evidence, PIL PASS — hero footprint 44.0 CSS px in
all four resting captures at 1.467×, the art inked non-blank in both
themes with the pair materially different (227.8 vs 61.8 mean lum),
the hover step real (primary pixels 35,720 -> 14 under the #237347
token) — and VLM rounds to 0 Critical / 0 Major). The no-results and
per-view states, the onboarding banner and the Settings → Browser
panel are untouched (captured unchanged, VLM SHIP).


## Session 19.2 — Release 0.9.10 cut per the UX refresh spec §7 (2026-12-19)

The Session 19 release (the rounder, more spacious button system,
DECISIONS #55) ships. Tag v0.9.10 on the release chore commit b39d341
(version strings 0.9.9 -> 0.9.10 across workspace Cargo.toml, the three
swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/manifest.json;
CHANGELOG [Unreleased] -> [0.9.10] - 2026-12-19 with the compare-link
pair). The Actions capacity wall re-tested exactly as §7's carried item
asks: the v0.9.9 completion dispatch AND the v0.9.10 dispatch both
return the recorded 422 "Actions has been disabled for this repository"
(the permissions PUT still 204s without unblocking runs — runs 19/20
from 2026-12-17 still sit queued), so the v0.9.9 carried item stays
pending. On the standing §0.6 fallback the release was cut manually
through the REST API: release 488612166 created with the
CHANGELOG-extracted notes plus the Install section carrying the honest
pending-platforms note, the extension legs replicated exactly (the
zip and the Firefox xpi with the jq manifest rewrite, manifest version
0.9.10), the Windows windows-latest leg reproduced in-sandbox from the
tag's exact source (git worktree at v0.9.10; npm run build for the
frontend, then the cargo-xwin cross-compile — Rust stable 1.100.1,
target x86_64-pc-windows-msvc, LLVM 20.1.8 from apt.llvm.org in place
of the 0.9.9 session's 20.1.7, which is no longer published for this
distro; CARGO_BUILD_JOBS=1 to fit the 4 GB sandbox; the aws-lc-sys C
compiles take clang's own intrinsic headers ahead of the UCRT's and
hrss.c's vector gate takes the MSVC-equivalent scalar path — the
recorded 0.9.9-era workarounds for that crate under clang-cl; the
appindicator probe satisfied with the stub pkg-config entries;
NSIS 3.08-3+deb12u1 from Debian plus the upstream
Win/RestartManager.nsh the 3.08 archive never shipped, makensis via a
merged NSIS_PATH/NSISDIR prefix) — producing
SwiftDL_0.9.10_x64-setup.exe (6,717,580 bytes, PE32 GUI NSIS,
sha256 3c2ef41553f95d5124c55624a14479d8caec10afd271927141a250fb001b9390,
unsigned like the CI default), the embedded frontend verified to carry
the exact 19.1 button system (.btn height:32px/padding 0 16px/radius
10px; .d-foot .btn 42/20/11; radius 9px rungs) with the retired 0.9.9
geometry absent; SHA256SUMS.txt regenerated over the downloaded
assets exactly as the checksums job would. Published as latest at
https://github.com/assadigit/swiftdl/releases/tag/v0.9.10 (4 assets).
Battery at the cut state: build 540 ms, npm run check 11 contract
groups (§20 the Session-19 button-system contract), extension exit 0.
Records in DECISIONS #55; the QA evidence in qa/session-19-1/.

## Session 19.1 — the rounder, more spacious button system (2026-12-19)

Package R1 of the UX refresh spec (§3), the owner's "rounder buttons
with a more spacious padding (internal) … modern and polished": one
radius ladder applied as a system across every button surface in both
windows — .btn 30/12/r7 -> 32/16/r10, .btn.sm 28/10 -> 30/13/r9,
.btn.icon square at 32, .sq-btn r9 at its unchanged 28px, .ghost-btn
30/11/r9, .win-ctrls button r8 (size untouched), .d-foot .btn
40/18/9 -> 42/20/11, .d-foot .btn.primary padding 24, .f-v .btn.sm
34/16, .w-btn r8 (size untouched); the header search field pairs with
the rounder header buttons at r9 (+2, the spec's input clause) and its
22px inner clear control keeps the system's proportions (r7);
exclusions (row-action circles, chips, nav items, menu items, kbd,
segmented internals, window-control sizes) keep their geometry;
§10's primary locks pass verbatim after the rounding. Contract §20
added (the ladder measured off the source, §10 re-assertions,
exclusion pins, the focus-ring source-order lock — focus rings follow
each button's own radius, not :focus-visible's global r6). QA in
qa/session-19-1/ — 26 DPR-2 light+dark state captures of every §3
swept surface (main window, header hovers, New Download dialog,
delete confirm, Settings General + a Browser row, the extension
guide — re-captured at a viewport where the dialog fully fits after
measuring its overflow pre-existing at short viewports — the
per-download window's confirm/run/armed footers, the empty state and
its focus ring), computed-evidence.json with 12 selector proofs
against the §2 baseline (live computed geometry exact on every
rung), pil-verification.json (circle-equation corner-arc radii from
pixels: 11/11 measured green, 1 neutral on computed evidence; the
focus ring wrapping the element radius ≈10 rather than the global 6;
50/50 non-blank; themes honest), and three VLM rounds to 0 Critical /
0 Major on all nine swept surfaces (VLM-RESULTS Session 19.1) — the
round-1 flags all resolved with evidence (the guide overflow
pre-existing and scrollable, the header "pill" refuted by the pixel
arc ≈9.5, the settings scroll boundary by design, the composer
keyboard focus ring on the URL input, the run-card Cancel the §19
two-step armed confirm). Battery green: build 540 ms, npm run check
11 contract groups, extension exit 0; cargo not run in-sandbox for
tests — no Rust source changed (the 18.1 precedent; the release cut's
cross-compile itself ran green). CHANGELOG [Unreleased] carries the
entry for this cut.

## Session 18.2 — Release 0.9.9 cut on the owner's use-it directive (2026-12-18)

The owner-directed cut on their standing "Release it as a new version
so i can use" — the crisp-line recalibration (Session 18.1, DECISIONS
#53) ships. Tag v0.9.9 on the release chore commit ff0795a. The
account's Actions capacity wall (the 0.9.7/0.9.8-cut signature, now
blocking every workflow run — re-enabling the repository's Actions
permissions through the API did not unblock runs, and the tag-push
trigger fired nothing), so on the standing directive the release was
cut manually: release 488154357 created with the CHANGELOG notes, the
extension legs replicated exactly (zip + firefox xpi, manifest 0.9.9),
and the Windows windows-latest leg reproduced in-sandbox — a
cargo-xwin cross-compile (Rust 1.100.1, x86_64-pc-windows-msvc, a
minimal LLVM 20.1.7 set: clang-cl/llvm-ar/llvm-rc; pkg-config stubs
for the CLI's Linux appindicator probe; NSIS 3.08 from distro debs
plus the upstream Win includes, driven via NSIS_PATH/NSISDIR) —
producing SwiftDL_0.9.9_x64-setup.exe (6.7 MB, PE32, unsigned like
the CI default), the embedded frontend verified to carry the exact
18.1 hairline gradient with the retired 17.1 hexes absent;
SHA256SUMS.txt regenerated over the three assets exactly as the
checksums job would. The notes' Install section carries the honest
pending note for macOS/Linux (re-run release.yml on the v0.9.9 tag
when capacity returns; the v0.9.8 installers remain on the previous
release). Records in DECISIONS #54; the QA evidence in
qa/session-18-1/.


## Session 18.1 — the crisp-line recalibration (2026-12-18)

The owner's fourth review, with a real-machine blur reference picture
(blur.png): "slighly less contrast between hues of green (just
slightly)" and "the overal bar looks blurred ... produce sharp and
without jaggedness or blur lines" — an 8/10 with two calls, two
changes (DECISIONS #53): the run fill's two greens drawn one more
small step together — deep emerald #177844 alternating with bright
mint #2DD77C (2.92:1, a slight easing down from the retired 17.1
pair's 3.38:1, still above the 15.1 floor) — and the 17.1 4px blur
ramps retired for 1px perpendicular hairline edges (9px solid / 1px
ramp / 9px solid / 1px ramp) chosen by measurement: a 0.5px probe
left 25% of DPR1 boundary rows with zero blend pixels (a hard
stair), the 1px ramp leaves none at any phase, so the 30-degree
angle itself produces a healthy line and needs no change (the
owner's escape clause not exercised). The amber/red families carry
the same hairline geometry; every 15.1 geometry/motion pin carries
verbatim. §17 rewritten to the crisp-line pins; QA in
qa/session-18-1/ (13 captures + crops + the crawl GIF + loop-eval
40.19 css px/s; PIL: hairline blends 1-4 dev px with zero
zero-blend rows on every state family, the boundary at 29.7-30.9
degrees over 46 tracks, cadence equal at 40 dev px, the retired
17.1/16.1 hexes absent, the RM interior bit-identical 23040/23040;
two controlled VLM A/B rounds — DPR2 stacked and DPR1 side-by-side —
both rank the 18.1 lines decisively sharper than the retired 17.1
blur), battery green — cargo not run, no Rust toolchain in this
recycled sandbox and no Rust source changed (the recorded
precedent). CHANGELOG [Unreleased] carries the entry for the
owner's next cut.


## Session 17.1 — the softened recalibration (2026-12-17)

The owner's third contrast review, with a Motrix-style smooth-bar
reference picture (44444.png): "The contrast between hues is too
much. I want less contrast. also the lines are looking jagged and not
smooth and soft." Two calls, two changes (DECISIONS #51): the run
fill's two greens drawn back together — deep emerald #156F3F
alternating with bright mint #36D982 (3.38:1, between the retired
15.1 pair's 2.49:1 and the retired 16.1 pair's 5.25:1, both
hue-locked to the family, the average still reading the approved
emerald) — and the stripe boundaries redrawn as 4px perpendicular
soft ramps (6px solid / 4px ramp / 6px solid / 4px ramp) so the
diagonal lines render smooth and dithered instead of aliased stairs;
the amber/red families carry the same soft geometry; every 15.1
geometry/motion pin carries verbatim. §17 rewritten to the softened
pins; QA in qa/session-17-1/ (16 captures + crops + the crawl GIF +
loop-eval 40.01 css px/s; PIL: softness 11-12 dev px on every
regular boundary, the boundary rising at 29.4 degrees over 65
tracks, period 80, cadence equal, the retired 16.1 hexes absent, the
RM interior bit-identical; the leading wedge reconfirmed pre-existing
on the 16.1 crop; VLM one round SHIP 0C/0M), battery green — cargo
not run, no Rust toolchain in this recycled sandbox and no Rust
source changed (the 15.1/16.1 precedent). CHANGELOG [Unreleased]
carries the entry for the owner's next cut.


## Session 17.2 — Release 0.9.8 cut on the owner's use-it directive (2026-12-17)

The owner-directed cut on their standing "Release it as a new
version so i can use" — the softened recalibration (Session 17.1,
DECISIONS #51) ships. Tag v0.9.8 on the release chore commit ddbde12;
the release.yml dispatch (run 50065731942) lost the macOS leg to the
same day's runner-capacity wall (the 0.9.7-cut signature; the
macos-14 pin rides in the tag's tree) and the checksums job skipped
with it; the release published on the standing directive with the
complete non-macOS set (Windows x64 setup/msi + arm64 installer/msi,
Linux deb/rpm/AppImage, the extension zip + firefox xpi) plus
SHA256SUMS.txt assembled by replicating the checksums job exactly,
and the notes' macOS line carrying the honest pending note (re-run
release.yml on the v0.9.8 tag when capacity returns). Records in
DECISIONS #52; the QA evidence in qa/session-17-1/.

## Session 16.2 — Release 0.9.7 cut on the owner's use-it directive (2026-12-17)

The owner's "Release it as a new version so i can use" closed the
15.1/16.1 recalibration rounds, so the cut was issued the same day.
Contents since 0.9.6: Session 15.1's classic 30-degree recalibration
and Session 16.1's green pair pushed apart (DECISIONS #48/#49 — the
30-degree 20px bands in #117A44/#35C879 superseded in their final
form by the pushed-apart #0B5A33/#4CE892 pair at 5.25:1). Version
strings bumped (workspace Cargo.toml, the three swiftdl-* Cargo.lock
blocks, tauri.conf.json, extension/manifest.json); CHANGELOG
[Unreleased] -> [0.9.7] - 2026-12-17 with the compare link pair;
battery green at the release state (build ~2.4 s, check 10 contract
groups, extension exit 0; cargo not run — the 16.1 precedent, no Rust
toolchain in this recycled sandbox and no Rust source changed beyond
the version strings). Tag v0.9.7 on the chore commit `56d3e70`.

The release ran through the recorded dispatch mechanism — and the
macOS leg was lost to runner infrastructure on every attempt (three
macos-latest dispatches queued 15-20 minutes then cancelled with
purged logs, the 0.9.3-cut signature; the macos-14 pin commit
`8288a86`; a fourth dispatch that cancelled the job in one second;
run-level and job-level re-runs never spawn on this fork). The
published release carries the complete Windows (x64 + arm64), Linux
(deb/rpm/AppImage) and extension set with SHA256SUMS assembled by
replicating the checksums job exactly, the notes' macOS line amended
to the honest pending note, and the three superseded intermediate
drafts removed. On the owner's explicit directive the release was
published with that asset set (the standing owner-tests-and-publishes
step folded in); the macOS universal build attaches later by
re-running release.yml on the v0.9.7 tag, with the checksums job
re-run to cover the full set. The v0.9.4 and v0.9.6 drafts are left
for the owner's own call.

## Session 16.1 — The green pair pushed apart (2026-12-17)

The owner's second contrast review arrived with a reference picture
of a browser download dialog's green bar (44.png): "The stripe need
more contrast. the bright green become brighter and dark green become
darker." Direction: the two greens of the striped run fill pushed
apart — each shade one decided step further from the middle — with
everything else held.

**Completed:**

1. **The palette (DECISIONS #49a)** — the run fill's two greens are
   deep emerald #0B5A33 and bright mint #4CE892: the dark band
   darkened from 27% to 20% lightness, the bright brightened from
   50% to 60%, both hue-locked to the family's ~147-151 degrees, so
   the fill still reads as ONE clearly striped emerald (the fill's
   sRGB average #2BA162 sits on the approved 13.1 family read). The
   pair's WCAG contrast is 5.25:1 — more than double the retired
   15.1 pair's 2.49:1 (the retired tokens #117A44/#35C879 recorded
   in DECISIONS, pinned GONE from the sheet and the run crops). The
   15.1 geometry and motion carry over verbatim: one 150deg
   repeating gradient, two equal 10px bands, the exact 40px-per-1s
   seamless crawl.
2. **Held (DECISIONS #49b)** — the amber/red state pairs' recorded
   quieter contrast, the 14.1 per-theme neutral track rails, the
   flat #168C50 indeterminate band, the queued/done treatments, the
   restrained sheen, the no-glow pins, the engineering layer and
   every identifier untouched; §17 rewritten to the pushed-apart
   pins (the retired 15.1 hexes added to the GONE list).
3. **QA (qa/session-16-1/)** — 16 state captures + 14 bar crops +
   the real-speed crawl GIF + the overhead-free animation-clock loop
   proof (loop-eval.json: 40.02 css px/s, seamless): computed
   evidence — the pushed-apart two-green 150deg gradient string live
   in-browser on every striped capture with the retired rgb values
   absent, tracks exact, pause glyph live, armed rgb(220,38,38)
   exact, fills truthful; PIL — the stripe boundary rising at exactly
   30.0 degrees on all four run crops, equal-band cadence at 39/39
   dev px medians (period 78 — the AA transition band between the
   wider-apart shades costs the token scan ~1px per period; the
   geometry pins unchanged), retired shades absent, stripes clipped,
   the RM bar bit-identical; VLM two rounds SHIP 0C/0M — round 1's
   Minors triaged against the record, round 2's single audit note
   (dark band "reads denser" in light theme) refuted by
   construction: one gradient string serves both themes (VLM-RESULTS
   Session 16.1).
4. **Battery** — build 504 ms, npm run check 10 contract groups (§17
   now the 16.1 pushed-apart contract), extension exit 0; cargo not
   run — no Rust toolchain in this recycled sandbox and no Rust
   source changed (the 12.1/13.1/15.1 precedent; the 110/0/11 record
   at the 0.9.6 cut stands).

**Risks / blockers:** none. The change is palette + contract comments
only; the owner tests from the next cut's draft. The sandbox's
headless Chromium forced prefers-reduced-motion the same way as the
prior sessions' harness — the real-machine RM read remains the
owner's acceptance check.

## Session 15.1 — The classic 30-degree recalibration (2026-12-17)

The owner's 0.9.6 real-machine review arrived with their live window
screenshot (333.png — the shipped bar measured live at a 15.9-degree
rise, the 14.1 geometry, with the two greens so close they classify
as one shade): "Now the contrast is too low. wider stripes. less
degree of diagonalit, like 30 degree. with more contrast between dark
and bright hue of green." Direction: the stripes should read as
clearly separated dark and bright green bands, wider, at a classic
moderate 30-degree diagonal.

**Completed:**

1. **The geometry (DECISIONS #48a)** — the run fill is now one
   repeating-linear-gradient at 150deg ("/" bands rising 30 degrees
   from horizontal): two equal 10px perpendicular bands in the 20px
   period, each reading 20px wide along the bar (up from 16px) and
   spanning the bar's full height at 30 degrees; the crawl translates
   exactly one 40.00px horizontal period per 1s linear loop
   (20 / sin(30deg)), seamless by the carried generalised math. The
   165deg geometry retired and pinned GONE.
2. **The palette (DECISIONS #48b)** — deep emerald #117A44
   alternating with the returned bright mint #35C879 (2.49:1, up from
   1.175:1 — the reference picture's own pair, the owner's "more
   contrast between dark and bright hue of green"); the fill's
   average reads the approved 13.1 emerald; the amber/red families
   carry the new geometry frozen with their recorded quieter pairs.
3. **QA (qa/session-15-1/)** — 16 full-window 2x captures + 14 bar
   crops + the real-speed crawl GIF + the overhead-free animation-clock
   loop proof: computed evidence — the two-green 150deg gradient
   string live in-browser, tracks rgb(217,217,217)/rgb(80,80,80)
   exact, pause glyph live, armed rgb(220,38,38) exact, crawl on run
   states only, fills truthful; PIL — the stripe boundary rising at
   29.9 degrees measured on all four run crops (slope 1.742 dev
   px/px), equal-band cadence exactly 40/40 dev px (period 80) at
   every fill and theme, retired shades absent, stripes clipped, the
   RM bar bit-identical, and the crawl pinned at 40.02 css px/s by the
   overhead-free Web Animations clock proof (loop-eval.json); VLM two
   rounds — round 1's findings triaged with pixel evidence, round 2
   SHIP 0C/0M (VLM-RESULTS Session 15.1).
4. **Battery** — build 529 ms, npm run check 10 contract groups (§17
   the classic-30deg contract), extension exit 0; cargo not run — no
   Rust toolchain in this recycled sandbox and no Rust source changed
   (the 12.1/13.1 precedent; the 110/0/11 record at the 0.9.6 cut
   stands).

**Risks / blockers:** none. The change is CSS + contract only; the
owner tests from the next cut's draft. The sandbox's headless
Chromium forced prefers-reduced-motion the same way as the prior
sessions' harness — the real-machine RM read remains the owner's
acceptance check.

## Session 14.1 — The broad shallow calibration + 0.9.6 (2026-12-17)

The owner's calibration round arrived with a reference picture and
their own real-machine screenshot: "I want a little broader stripes.
with just very slightly less contrast between shades. Also the Black
bar(behind progress bar) is too dark in light mode (it can be a
neutral and low-key, it's too contrasty. and too dark in darkmode,
it should be more visible (the line behind progress bar) like a
softer grey. fix this. and I think we're good to go. Also I dont
like the red you used for cancel download, use a more vibrant and
standard red color. also add a pause icon next to pause button. I
send you a picture to see exactly what kind of stripped bar i want,
you can see it's different from yours." The reference picture's own
striped bar was measured pixel-precisely (boundary drift 3.6 px per
row + an independent VLM read of an upscaled crop agreeing): broad
bands of ~one bar-height each rising at ~15° from horizontal — the
"kind" the owner meant, structurally different from the shipped
45° slivers (DECISIONS #47).

**Completed:**

1. **The broad shallow geometry (DECISIONS #47a)** — download.css's
   run fill is now one repeating-linear-gradient at 165deg ("/"
   bands rising 15° from horizontal): two equal 4.141px perpendicular
   bands in the 8.282px period, each reading ~16px along the bar (a
   third broader than the retired geometry's horizontal footprint).
   The crawl's seamlessness math generalises — travel == perpendicular
   period / sin(15°) = 32.00px — so the keyframe translates exactly
   one horizontal period per 1s linear loop and the cycle lands on
   identical pixels; the paused amber and failed red families carry
   the same geometry frozen; the indeterminate band, queued, done and
   the list/inspector bars are untouched.
2. **The palette eased one more step (DECISIONS #47b)** — #168C50
   alternating with #1F9959 (contrast 1.175:1, from 1.263:1), the
   owner's "very slightly less contrast" read against the delivered
   13.1 pair (the reference's own pair sits at 2.4:1, which the
   owner's text declines). The retired 13.1 second green is pinned
   GONE from the sheet by the rewritten §17.
3. **The per-theme neutral track (DECISIONS #47c)** — light #D9D9D9
   (1.34:1 on the warm card — the retired well read at 10.5:1, the
   "too dark, too contrasty" of the owner's note), dark #505050
   (1.76:1, the reference's own grey — the retired well sat at
   1.09:1 and vanished). The recess survives as faint insets and a
   hairline ring.
4. **The footer action row (DECISIONS #47d/e + the new §19)** — the
   armed cancel confirms in the standard vibrant #DC2626 (one token
   in both themes, white label 4.83:1; the text-grade --red family
   stays reserved for quiet text and the bar's static failed
   treatment), and the run card's Pause button carries the icon
   set's own pause glyph beside its label. The §19 contract group
   pins both.
5. **QA (qa/session-14-1/)** — 16 full-window 2x captures + 14 bar
   crops + the real-speed crawl GIF + loop-precise.txt over the state
   matrix: computed evidence — the 165deg two-green gradient string
   live in-browser, tracks rgb(217,217,217)/rgb(80,80,80) exact,
   pause glyph live, armed rgb(220,38,38) exact, crawl on run states
   only, fills truthful within 0.7pp; PIL — equal-band cadence
   exactly 32/32 dev px (period 64) at every fill and theme, retired
   shades/graphite absent from the flat rail, stripes clipped, RM
   bar bit-identical, and the crawl pinned at 32.05 css px/s by the
   overhead-free eval-sampled loop-precise proof (the screenshot
   phase reads low exactly as the recorded 13.1 phenomenon); VLM two
   rounds SHIP 0C/0M (VLM-RESULTS Session 14.1).
6. **Battery** — before the change, on the clean HEAD `c9961f7` in
   this fresh sandbox: `npm run build` 554 ms, `npm run check` 9
   contract groups, `node tools/test_extension.cjs` exit 0, `cargo
   test --workspace` 110/0/11 (app 96 + engine 14) — the recorded
   counts reproduced. After: build 802 ms, check 10 groups (§17
   recalibrated + the new §19), extension exit 0; cargo not re-run —
   no Rust source changed (the 12.1/13.1 precedent).

**Risks / blockers:** none. The 0.9.6 release cut follows as the
companion chore commit (DECISIONS #47; the owner tests from the draft
and publishes). The sandbox's headless Chromium forced
prefers-reduced-motion the same way as the prior sessions' harness —
the real-machine RM read remains the owner's acceptance check.

## Session 14.2 — Release 0.9.6 cut on the owner's good-to-go (2026-12-17)

The owner's "fix this. and I think we're good to go" closed the
calibration round, so the cut was issued the same day. Contents since
0.9.5: the 13.1 two-shade palette (superseded in its final form by
the calibration) and Session 14.1's broad shallow calibration
(DECISIONS #47 — the 15-degree broad bands in the eased two greens,
the per-theme neutral tracks, the standard vibrant #DC2626 armed
cancel, the pause glyph). Version strings bumped (workspace
Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
extension/manifest.json); CHANGELOG [Unreleased] → [0.9.6] -
2026-12-17 with the compare link pair. Battery green at the release
state: build 533 ms, check 10 contract groups, extension exit 0,
cargo 110/0/11 run at the cut (TEST-RESULTS "Session 14.2 / Release
0.9.6"). Tag v0.9.6 on the chore commit `2d60992`; the release ran
through the recorded dispatch mechanism (release.yml workflow_dispatch
on the tag — run 49943893297 completed success) and the v0.9.6 draft
carries the complete 12-asset set; the stale incomplete 9-of-12
v0.9.5 draft is superseded and removed (the 0.9.4-cut precedent);
the v0.9.4 draft is left for the owner's own call. The owner tests
from the draft and publishes.

## Session 13.1 — The two-shade stripe palette (2026-12-17)

The owner's 0.9.5 real-machine review arrived with their own screenshot
of the live three-tone bar (the sampled top colours of the screenshot
are exactly the shipped tokens — #35C879, #239F5D, #168C50): "It's
striped, but I prefer a cleaner design, like only two shades of green
with less contrast, more subtle. It's good enough, but it's not what I
was looking for." Direction: the bar should read as one calm emerald
first, with a subtle two-shade stripe as its surface.

**Completed:**

1. **The palette (DECISIONS #46)** — download.css's run fill now
   alternates deep emerald #168C50 with mid green #239F5D as two equal
   10.605px bands in the unchanged 21.21px perpendicular period. The
   horizontal period stays exactly 30px, so the keyframe, the 1s
   linear crawl and every §17 truthfulness pin of DECISIONS #44 carry
   over verbatim — only the palette narrows: the mint #35C879 band
   (ΔL* ≈ 22 above the base) is retired; the surviving pair's
   separation is ≈ 7. Paused amber and failed red carry the same
   reduction to their two quieter shades (their 11.1 hues and frozen
   geometry kept, the bright cream/pale third bands retired); the
   retired tokens are pinned GONE from the whole sheet, comments
   included. Completed, queued, the indeterminate band and the
   list/inspector bars are untouched.
2. **§17 rewritten to the two-shade pins** — the gradient regex now
   takes the two-family-greens form with two equal bands; the palette
   token list drops the mint; the gone-list gains the five retired
   brights (#35C879, #EFCA92, #F4CD86, #E5887F, #F49087); the
   seamlessness pin becomes travel == 2 × band × √2 (the band itself
   pinned to half the unchanged 21.21px period); the paused/error
   family assertions take their two-shade forms; every other pin
   (0.8-1.2s, :not(.indet) scoping, flat band, no-glow, no width
   transition, queued neutral, RM parks the crawl and keeps the
   pattern) is textually unchanged.
3. **QA (qa/session-13-1/)** — 17 full-window 2x captures + 13 bar
   crops + the real-speed crawl GIF (21 frames at their measured
   inter-capture delays) over the state matrix: run both themes at
   three fills (35/32/18% — the mock's live progress sets the actual
   percent, recorded per capture in computed-evidence.json with the
   rendered fill within 0.7pp of the floor label), paused/failed/
   completed/queued both themes, the RM frozen pair, the loop frames
   (t0/+513ms/+1013ms). Computed evidence: the two-green gradient
   string live in-browser, crawl on run states only, fill width from
   the model, no horizontal overflow. PIL verification: the two
   greens present in near-equal pixel populations at every fill and
   theme, the mint ABSENT everywhere, the full-band cadence exactly
   30/30 dev px (1:1 — the designed equal bands; period 60 dev px),
   stripes clipped at the fill edge with the graphite track beyond,
   RM bar region bit-identical (the pair's full-image differences are
   the mock model's live text ticks — RM parks the bar, not the
   model), the loop phase advancing with residuals -4.2/-5.8 dev px
   attributed to CLI screenshot overhead (the 12.1 record's own
   residual was 4 dev px; the arithmetic crawl is pinned by the
   keyframe itself).
4. **VLM two rounds** — round 1 (the owner's own before-screenshot +
   8 new crops): 8 PASS, 0 Critical, 0 Major, 2 Minor — the
   light-theme "marginally higher stripe contrast" note refuted by
   the computed evidence (the gradient string is byte-identical
   across themes, spec §5.5; only the card differs) and the
   "completed is solid" design question is the standing 12.1 record
   (done keeps the flat --green). Round 2 (motion/RM/loop/queued):
   SHIP, 0 Critical / 0 Major / 0 Minor confirmed — the crawl calm
   and seamless, the RM pattern legible frozen, the RM pair's bar
   pixel-identical, t0 vs t+1.013s the same phase (VLM-RESULTS
   Session 13.1).
5. **Battery** — before the change, on the clean HEAD in this fresh
   sandbox: `npm run build` 503 ms (tsc + vite, 7 assets), `npm run
   check` green (9 contract groups), `tools/test_extension.cjs` exit
   0, and `cargo test --workspace` 110 passed / 0 failed / 11
   ignored (96+14, the counts of the 12.2 record reproduced
   identically) — a full 12.2-style resume verification. After the
   change: build 514 ms, check green with the rewritten §17,
   extension exit 0; cargo not re-run — no Rust source changed (the
   diff is download.css + the §17 Node contract test + docs/QA; the
   12.1 no-Rust-change precedent), the 110/0/11 above stands.

**Known issues / honest boundaries:** the indeterminate band was not
re-captured — its rule text is unchanged by this session and the 12.1
indeterminate evidence (flat band, travel GIF, frame pair) stands;
the loop residuals above are the CLI screenshot overhead, not the
animation (which is arithmetically pinned); the real-machine read of
the subtler palette (WebView2/WKWebView) remains the owner's
acceptance check, as for every visual session.

**Risks / blockers:** none.

## Session 12.3 — Release 0.9.5 cut on the owner's acceptance (2026-12-17)

The owner reported back from real-machine testing: "Version 9.4 works and
runs (with previous look of progress bar which was a failed glowing)" —
the 0.9.4 draft's mechanics accepted on their real machine (the 11.5 fix
verified there: the v2 bar reads as its wave/glow self, no dead pill), and
the parenthetical confirms 0.9.4 predates the striped bar by design: the
striped bar (Session 12.1) sits after the 0.9.4 cut in [Unreleased], so
the "failed glowing" look they see IS the superseded v2 treatment the
striped pack replaced. Their report is therefore the 0.9.4 real-machine
acceptance AND the direction to ship the striped bar in an installable
build: **Release 0.9.5** (DECISIONS #45).

**The cut (commit `ce20eed`, tag `v0.9.5`):** version strings bumped
(workspace Cargo.toml, the three swiftdl-* Cargo.lock blocks — the
core-foundation 0.9.4 dependency entry deliberately untouched,
tauri.conf.json, extension/manifest.json), CHANGELOG [Unreleased] →
[0.9.5] - 2026-12-17 (the striped-bar entry written at 12.1) with the
[0.9.5] compare link and [Unreleased] re-pointed to v0.9.5...HEAD — the
0.9.4-cut pattern, five files. Full battery green at the release state:
build 484 ms, `npm run check` 9 contract groups, extension exit 0,
cargo test --workspace 110/0/11 — run this cut (the version bump touches
Cargo.toml/Cargo.lock; the 0.9.3-cut precedent, not 0.9.4's no-Rust
shortcut). Tag pushed; release.yml dispatched with tag v0.9.5 through
the recorded mechanism (push events do not trigger workflows on this
fork) — the dispatch accepted (HTTP 204), the run observed queued
(run 49880079982). The owner tests the striped read from the 0.9.5 draft
on their machine (animations-off expectation: the stripes park as a
static pattern) and publishes.

**Known issues / honest boundaries:** the macOS leg stays
infrastructure-sensitive (the 0.9.3 runner cancel — the same tree has
shipped macOS assets since v0.9.2); if the draft is incomplete when the
owner checks, the re-run path is the workflow's own tag re-dispatch.

**Risks / blockers:** none.

## Session 12.2 — Resume re-verification (2026-12-17)

The standing handoff prompt re-issued with no new directed work (its four
candidate next steps — the real-machine acceptance of the striped bar, the
barber-pole backlog option, the compact-row geometry decision, the next
release cut — all in the owner's court); per the no-restart rule and the
3.1/5.1/11.3 re-verification precedents, the published 12.1 checkpoint was
re-verified end-to-end instead of restarting anything. Re-cloned origin at
`96e3833` (tree clean; the required pre-work reads done — this file,
DECISIONS #1–#44, TEST-RESULTS, VLM-RESULTS), environment rebuilt from
scratch per SETUP-RUST-ENV.md (`npm ci`; rustup/rustc 1.100.1; 83-deb
sysroot, `gtk OK`/`webkit OK`/`alsa OK`), the full battery re-run green at
identical counts (build 482 ms, 9 contract groups incl. §17 the striped
bar, extension exit 0, cargo 110/0/11 with `CARGO_PROFILE_DEV_DEBUG=0`),
and the qa/session-12-1 evidence independently re-verified (all 53 PNGs
non-blank via PIL, both GIFs intact, the verification JSONs re-parsed:
25 captures / 23 truthful / the RM pair identical / the five VLM round
transcripts present). **No code changes** — the only diff is the docs
record (TEST-RESULTS "Session 12.2"). Published through the git push path
with the post-push blob-hash verification. The owner's four candidate next
steps stand unchanged, as listed in TEST-RESULTS "Session 12.2".

## Session 12.1 — The classic striped progress bar (2026-12-16)

The owner's striped sprint pack (SWIFTDL-PLUS-STRIPED-PROGRESS-BAR-PACK.zip
uploaded to the repo root, d311bf0): the v2 wave/glow concept is
superseded for the per-download window's bar by a deliberate
simplification — the classic macOS-inspired moving diagonal-stripe
treatment. Energy comes from the stripes and the green contrast, not
from glow: no organic wave, no travelling reflection, no endpoint
flare, no heavy bevel.

**Completed:**

1. **The bar (DECISIONS #44)** — download.css's `.dlw .segbar` run
   treatment replaced by one `repeating-linear-gradient(135deg, …)`
   in the spec's three greens (base #168C50, bright #35C879, mid
   #239F5D; equal 7.07px perpendicular bands, period 21.21px; at 45°
   the horizontal period is exactly 30px). The crawl animates
   `background-position` by exactly that 30px per 1s linear loop —
   the mathematical seamlessness pin (no `background-size` is set: a
   sized repeating gradient would phase-reset at every tile edge and
   seam). One restrained static vertical sheen (::after, alpha ≤ .13)
   is the only lighting; the fill carries no box-shadow at all. Both
   themes share the same emerald (spec §5.5); the track keeps the
   11.3 graphite well (#383838/#4A4A4A). Paused and failed re-organise
   the approved 11.1 amber/red families into the same 135deg geometry,
   frozen; queued and done keep their existing treatments untouched;
   the indeterminate band keeps the 11.3 clean flat-band idiom
   (`:not(.indet)` scoping keeps the crawl off it). Reduced motion
   parks the crawl and keeps the static striped pattern (the 11.5 /
   DECISIONS #43 principle carried forward).
2. **Scope** — the window bar only. The list/inspector bars
   (.rbar/.ins-bar) keep their frozen 3.1 geometry and treatment: at
   their 4px the stripe effect is not legible, and the striped spec's
   compact 8-10px row would be an unrelated layout change its
   non-goals forbid (DECISIONS #44 records the reasoning and the
   follow-up option).
3. **§17 rewritten** — the v2 contract pins (wave tile, reflection
   sweep, 3px/7px glow) replaced by the striped pins: the palette
   tokens, the exact 135deg pattern with equal bands in the 7-9px
   window, the 0.8-1.2s linear cycle, the travel == one exact
   horizontal period (verified numerically: 3 × band × √2), the
   `:not(.indet)` scoping + flat band, the no-glow pins (no
   box-shadow on the fill, no outer-glow radii in the sheet), the
   width-never-animated rule, the amber/red static + queued neutral +
   ts queued-class pins, and the RM block that parks the crawl
   without stripping the pattern or the sheen.
4. **QA (qa/session-12-1/)** — 25 captures over the full §7 matrix
   (0% queued + 0% connecting, 3/15/31/50/92% active both themes,
   paused, failed, completed, queued, stalled-active, indeterminate,
   reduced-motion both themes, narrow 520/460) with computed evidence:
   every determinate fill exact (rendered == model to 0.05pp; Δpx
   0.0), the crawl on run states only (paused/failed/completed/
   queued/RM all `animation: none`), 60.0-60.8 rAF-measured fps, the
   stalled download keeps crawling, no horizontal overflow at 520/460
   (scrollWidth == innerWidth). PIL verification: bright band 20 dev
   px / dark run 40 dev px — the designed 1:2 cadence, identical at
   15/31/92% (27 clean periods at 92%); stripes clipped (no green
   past the fill edge); the RM frozen frame pair pixel-identical
   (maxDelta 0); the loop proof by cross-correlation (t+250ms shift
   17 dev px, t+1000ms residual 4 dev px of screenshot overhead —
   both arithmetically exactly 30 css px/s, one period per cycle).
   GIFs: crawl-31-dark.gif (the crawl at real speed) and
   indet-travel-dark.gif (the band's full-track travel).
5. **VLM three rounds** — round 1 (concept comparison, state matrix,
   motion/RM/narrow): 15 PASS, 2 Minor + 1 claimed Major, ALL refuted
   on triage (the 15% "wide dark band at the cap" is a phase-sliced
   partial band of the exactly-periodic pattern — the VLM's
   fill-width-anchoring hypothesis refuted by the identical measured
   periods at every fill and the absence of background-size; the
   indeterminate "docked band" was a still frame of the wired 1.3s
   travel, proven by the travel GIF; the metadata line is the app's
   existing verified indeterminate treatment; the 30%-vs-31% label is
   the app's pre-existing Math.floor convention with the fill exact).
   Round 2: SHIP on all five determinate confirmations; its one
   "Major" (flat indeterminate band) triaged as the recorded 11.3
   owner decision standing (DECISIONS #40's rationale carries over
   unchanged: stripes are now literally the determinate fill's
   surface, so they must not ride the band and read as a partial
   amount). Round 3 (final verdict, post-triage): **SHIP, 0
   Critical / 0 Major confirmed**, the flat band deemed "a coherent
   semantic split… No change requested" (VLM-RESULTS Session 12.1).
6. **Battery** — `npm run build` 469 ms (tsc + vite, 7 assets),
   `npm run check` green (tsc clean; 9 contract groups — §17 now the
   striped contract), `tools/test_extension.cjs` exit 0; cargo not
   re-run — no Rust source changed (the diff is download.css + the
   §17 test + docs/QA), the 110/0/11 record at the 0.9.4 cut stands
   (the 11.5 no-Rust-change precedent).

**Known issues / honest boundaries:** the indeterminate band stays
flat by recorded owner decision; if the owner prefers the classic
barber-pole band instead, it is a two-line change queued as a backlog
option (VLM-RESULTS Session 12.1 records the advisory). The
real-machine read (WebView2/WKWebView) remains the owner's acceptance
check, as for every visual session; the sandbox reproduces both themes
and forced reduced-motion through Chromium.

**Risks / blockers:** none.

## Session 11.2 — Neutral per-format glyphs (2026-12-15)

The owner's second post-plan directed fix, issued while reviewing the
dark instance after 11.1: the per-file-format icons were orange (the
.iso archive glyph on the download window and the amber/orange
category tints); they must be "a muted color, like lighter grey on the
dark background… neutral and lowkey, not orange or any other color."

**What shipped** (rationale in DECISIONS #39): every per-format mark
— the sidebar Types glyphs, the list-row tiles, the download-window
header glyph, the inspector glyph, the composer tile, the Settings →
File types rows, and the Settings → Categories dot (now the category's
own glyph, the .ft-ic idiom) — renders in its surface's --muted
token (#999999 dark / #636B64 light); the .ftile adopts the neutral
.r-tile/.tile idiom; the Cat model drops color/tone and the --c/.fam
plumbing is deleted app-wide. Six code files (util/main/download ts +
both sheets) + the §8 contract test; the Bundle A glyph shapes, the
engine, the progress bars and all state colours untouched.

**QA** (qa/session-11-2/): before/after captures of all glyph sites in
both themes, every rect recorded inside the screenshot's own page
state (the Settings rows scrolled into view first — the fold had
hidden rows 2–6 from the first rect pass); PIL verification 45/45
glyph sites neutral (dark stroke spreads 0 — pure neutral; light
6–8 = the muted token's own warm grey; the retired tints measured
spreads 80–131, including the flagged (192.6, 146.7, 61.0) archive
glyph); VLM two rounds — round 1 the dark before/after pairs, round 2
the light theme + full views — final verdict **SHIP, 0 Critical /
0 Major**; the three Minor notes triaged (VLM-RESULTS Session 11.2).
Battery green at the final state (build 466 ms, `npm run check` all
7 contract groups incl. the rewritten §8, extension exit 0, filetypes
green; cargo not re-run — no Rust source changed, the 110/0/11 record
stands, the 0.9.0-cut precedent). For the record: this session also
found that 11.1's main-list captures were both light-rendered (the
mock's "system" theme + headless Chromium's system-light — 11.1's
conclusions never rested on those shots; the download-window captures
were correctly themed through their own setTheme). This session's
captures pin the target theme after boot, verified from pixels
(corner #262626 dark / #ECEBE4 light).

## Session 11.1 — The living progress bar (2026-12-15)

The owner's first post-plan directed feature (the spec delivered as
SWIFTDL-PLUS-LIVING-PROGRESS-BAR-SPEC.zip in the repo root, with the
approved concept reference inside): replace the per-download window's
plain 12px bar with the approved living direction — the first concept's
organic, flowing Aqua wave with the later concept's brightness
restraint. **The change is CSS-only** (`app/ui/src/download.css`, the
sheet only download.html loads): download.ts, the engine, the
list/inspector bars (.rbar/.ins-bar), styles.css and every identifier
are untouched — the diff is one file plus the QA evidence.

**What shipped** (the full parameters in DECISIONS #38): a recessed
graphite track; a layered emerald fill (mint rim, rich body, glass
floor); an organic 420px wave tile (irregular crest gaps 24–132px with
alpha swells) translated one tile per 14s seamless loop inside the
fill; a 3.4s soft reflection sweep; a restrained 4px/10px glow with a
mint inset endpoint (no white hotspot). Truthfulness is structural —
the fill width keeps coming from the model alone and every decorative
layer is clipped inside the fill, verified by the stalled-pair capture
(wave moving, every number pixel-identical) and by PIL fill-width
checks at 0/3/31/34/50/82/97% (each within 0.1% of the pinned model
value). Paused amber / error red static and shaded; done keeps flat
--green; the indeterminate band keeps the frozen clean-band idiom;
reduced motion parks the wave with depth retained.

**QA** (qa/session-11-1/): 37 captures — the spec §9 matrix (0/3/31/50/
82/97% dark, 31% light, paused/failed both themes, completed,
reduced-motion both themes, narrow, indeterminate, the stalled and
indeterminate motion pairs, the main-list unchanged check, plus 14 3x
bar crops and the old-CSS narrow triage shot); 21 of them through the
PIL verification loop (fill-width accuracy within 0.1% at every pinned
value, non-blank, wave/glow/endpoint measurements), plus computed-style
evidence (animation on/off per state, the reduced-motion guard) and a
four-pass VLM review (reference read, round 1a downloading states,
round 1b state matrix, round 2 fix verification, round 2b focused tile
re-check) — final verdict **SHIP, 0 Critical / 0 Major**; every
unaddressed finding triaged with measurements or pixel evidence
(VLM-RESULTS Session 11.1). Battery green before and
after at identical counts (build 492/507 ms, `npm run check` all 7
contract groups, extension exit 0; cargo not re-run — no Rust source
changed, the 110/0/11 record stands, the 0.9.0-cut precedent).
Also paid: the DECISIONS #37 fold left by the API-path 0.9.1 cut.

## Session 10.3 — Final visual audit and handoff (2026-12-15)

**Routing:** the brief was the Session 10.3 prompt; origin/main HEAD
(`d17fdd9`, the 10.2 checkpoint) matched the named baseline exactly —
not stale, no parallel run. Sandbox recycled again — the clone was
re-established from origin and the environment rebuilt per
SETUP-RUST-ENV.md (rustup 1.100.1, the sysroot, npm ci); the baseline
battery re-run green at the recorded counts (build 465 ms; 7 contract
groups incl. §15 + §16 with the integrated five-asset walk; extension
exit 0; cargo 110/0/11), the five delivered WAVs verified byte-identical
at both pinned locations, the tree clean, every named checkpoint
present.

**The matrix (VLM-VERIFICATION-PROTOCOL §3, all sixteen states):** 35
captures in qa/session-10-3/, every one PIL-verified (35/35 PASS —
size, luminance, dark/light pixel fractions, theme correctness): the
dashboard both themes; paused and failed rows with the inspector in
both themes, the address hidden AND revealed in both themes; the
Completed view both themes; the New Download dialog light/dark ×
Advanced collapsed/expanded (a real probed composer — the URL filled
through real input events, the probe resolved, the 4.1 field contract
verified live before capture: filename/size/resumability chip/category/
save path visible, Mirrors+SHA-256 hidden); search results and the
no-results state in both themes; the empty dashboard (light+dark, at
the settled steady state) and an empty category view; the context menus
for active/completed/failed items (the 7.1 state matrix verified live
before each capture); the network widget active (11.1 MB/s live) and
idle (0 B/s — a flat chart, pixel-verified); Settings → Notifications
with both toggles ON and both OFF, both themes (the OFF walk through
the real settings-save path with persistence verified from get_state);
the About dialog (64-px production icon); the branding at small scale
(the 16-px logo of the floating download window); and the size
variants — 820×520 both themes and 150% uiScale through the real
settings path. The desktop-notification state (§3.15) is the recorded
honest boundary: OS notifications fire from the Rust layer; the
browser preview cannot surface them — per-OS acceptance stays with the
owner.

**The review:** round 1 ran the §5 prompt against the kit references
in two batches (1 Critical + 7 Major + 12 Minor + 9 Polish raised in
total). Every finding was triaged against objective evidence and every
Critical/Major REFUTED: the resumability claim died on DECISIONS #33
(the connections chip, verbatim again); the dialog-footer claim on
PRODUCT-UX-SPEC §6's own "preserve the app's existing actions" (the
concept board's footer text is mockup content and written specs win);
the button-texture claim on the source (one flat fill + the spec's
soft 1-2px shadow; no gradient rule exists); the inspector-bar claim
on the 3.2 design (one continuous fill with the per-connection hairline
map); the idle-sparkline claim on measurement (0 green pixels in the
idle capture AND in a live 16-second steady-state canvas scan — the
first empty-dashboard frames had caught only the documented sub-second
truthful decay); the theme-green claim on the frozen 1.1 tokens (the
kit documents both greens + its light tuning clause); the
empty-state-button claim on live computed styles (every .btn.primary =
rgb(40,124,77)). Round 2 verified every triage against the evidence
captures, found no new Critical or Major, and returned **SHIP —
0 Critical / 0 Major confirmed**; its two new Minors were refuted with
source (the 3.1 `min-width: 3px` 0% state cue; the green-vs-amber
state difference). **No code changed** — 10.1's precedent (a QA
session fixes only what it finds broken; the matrix found nothing
broken). The known-issues list — every owner-lane design note from the
whole project with its evidence — is grouped in VLM-RESULTS
"Session 10.3".

**The handoff artifacts:** the changelog debt paid (Session 10.2's
user-facing a11y/perf polish entry added to CHANGELOG.md — its only
missed documentation); the final implementation report below; the
per-OS acceptance rows that remain the owner's (TESTING-AND-ACCEPTANCE
§4: the UI/theme/icon/notification/menu/scaling rows on real Windows/
macOS/Linux machines, the audibility of the five sounds through real
speakers, the OS-permission and tray/hidden-window behaviors); and the
known-issues design notes for the owner's own decisions. No release was
fabricated (MASTER-PLAN Phase 10.3's own boundary — the owner-run
release process stays the owner's); the handoff is the pushed
checkpoint.

**Risks / blockers:** none. The implementation plan is complete;
NEXT-SESSION.md is the final handoff statement.

## SwiftDL+ — final implementation report

The approved SwiftDL+ experience is implemented, verified and shipped
as a series of frozen checkpoints on `main`, ending at this session's
handoff commit. The download engine, browser integration, native
messaging, persistence, queueing and resume are untouched throughout;
every internal identifier (com.swiftdl.app, extension/native-messaging
IDs, app-data paths, registry keys, updater identifiers, tauri.conf
productName/bundle identifiers) is unchanged; only user-facing labels
say SwiftDL+.

**What shipped, session by session:** the 0.1 audit and baseline; the
1.1 design-token foundation (the kit's graphite dark + warm stone
light, one .fam icon family); 1.2 the SwiftDL+ labels + (via 5.1's
Bundle A) the production app icon through the full Tauri pipeline; 2.1
understated group headers with live grouping/counts; 2.2 the row file
tile + status badge + hover/focus action pills (the quieter completed
rows); 3.1 the wide two-line row with the state-aware progress bar
(true fill, sheen+glow only while downloading, amber/red static, the
first reduced-motion guard); 3.2 true metrics with fallbacks + the
detail page with the address hidden until disclosed; 4.1 the New
Download dialog visibility contract (only Mirrors+SHA-256 behind the
collapsed Advanced, values persisting); 5.2 (restored) search with the
no-results state; 6.1 the truthful network widget (idle is idle, zero
means zero); 5.1 the seven-category icon family + production icon
(Bundle A, owner-delivered); 6.2 purposeful per-view empty states; 7.1
state-aware context menus with the full keyboard contract; 8.1 the
notification settings (two independent toggles, the permission request
in the one understandable moment); 8.2 the EventGate (five events on
real transitions only, dedup, safe text, click-through); 9.1 the native
SoundService (rodio/CPAL through the OS audio stack, priority queue,
the notify_sounds gate); 9.2 the five delivered sounds integrated as
delivered (Bundle B, restored per the lost-commit precedent); 10.1 the
cross-feature regression sweep (all green, no code changed); 10.2 the
a11y/perf/polish pass (the contrast ramp ≥ 4.5:1 everywhere, the
reduced-motion surface, the hidden-window render gate, the narrow-width
row guards); and 10.3 this final audit (the full matrix, 0 Critical /
0 Major, no code changed).

**The recorded honest boundaries:** per-OS audibility of the five
sounds requires real machines (the sandbox has no audio device); the
browser-preview mock cannot surface OS notifications or grant OS
permission (the 8.1-recorded boundary — the desktop plugin API resolves
Granted in production); per-OS acceptance (UI/themes/icons/
notifications/menus/scaling on real Windows/macOS/Linux, tray/hidden
behavior, OS volume/mute, notification permission) is the owner's to
verify per TESTING-AND-ACCEPTANCE §4; and the known-issues design
notes (eleven grouped items with their evidence) await the owner's own
decisions. No release was published from the agent environment — the
owner-run release process owns that step.

**Where everything lives:** the four progress documents
(PROGRESS/DECISIONS/TEST-RESULTS/VLM-RESULTS + this NEXT-SESSION
handoff) in docs/swiftdl-plus/; the QA evidence per session in
docs/swiftdl-plus/qa/session-*/ with the VLM transcripts; the
implementation kit ZIP in the repository root with its docs/ the
governing specs; the delivered assets at assets/swiftdl-plus/ (sources)
and their production copies (app/src-tauri/icons/, app/src-tauri/
sounds/ — byte-identical pairs, pinned in Rust and the §16 contract);
the changelog in CHANGELOG.md (Unreleased — the owner cuts the release
version when they ship it).

## Session 10.2 — Accessibility, performance and polish (2026-12-15)

**Routing:** the brief was the Session 10.2 prompt; origin/main HEAD
(`bf56e2c`, the 10.1 record) matched the named baseline exactly — not
stale, no parallel run. Environment rebuilt in a recycled sandbox
(rustup 1.100.1, the GTK/WebKit/ALSA/dbus sysroot, npm ci); the
baseline battery re-run green at the recorded counts (build 538 ms;
7 contract groups incl. §15 + §16 with the integrated five-asset walk;
extension exit 0; cargo 110/0/11), the five delivered WAVs verified
byte-identical at both pinned locations, the tree clean.

**The audit (all live, mock backend, 1120×700 unless noted):**
keyboard/focus — the full tab order enumerated (sidebar → header →
banner → row pills → Clear → completed pills, every stop labeled);
focus rings driven with REAL Tab keys (the row-action pill revealed at
opacity 1 via :focus-within with the 2px green token; theme/scale
segments; the switch ring on the track; native showModal traps);
aria/label coverage confirmed on every icon-only control (title +
aria-label pairs; the progress bars carry role/aria-value). Contrast
measured from the live DOM (WCAG ratio probe with background-stack
blending): the flagged backlog items measured at 2.83–4.37:1 (light)
and 2.95–4.04:1 (dark) — every failing TEXT use fixed at value level,
the WCAG-exempt and design-owner items logged with evidence.
Reduced-motion emulated via CDP (matchMedia forced; 0 running
animations vs 6; every guarded surface verified and restored on lift).
Scaling: 820×520 and 150% uiScale both overflow-free, the composer's
4.1 contract re-verified with a real probe, a 158-char filename
truncates with the full title tooltip.

**The perf measurement (measured, then gated):** rAF 121/2 s visible →
3/12 s hidden — the engine already suspends frames, so the CSS
animations need no code; but a MutationObserver measured the mock's
DOM work CONTINUING while hidden (~23 mutations/s visible, still
~12/s hidden — every 500 ms tick repainting an invisible UI; real
cost for a tray-resident app). render() now defers while
document.hidden and paints once on visibilitychange + focus; the idle
sparkline skips only the draw (model samples stay truthful); the 2 s
integration poll skips while hidden. Re-measured after the gate:
0 mutations in a 5,079 ms hidden window — the only post-hide
mutations are the single catch-up render timestamped at the
visibilitychange boundary.

**The fixes shipped** (value-level only; no frozen surface restyled;
no geometry changed at normal widths; no backend, identifier, label
or audio touched): the light ramp retune inside the kit's tuning
clause (--muted #636B64 / --faint #747A72), faint text → muted at the
14 usage sites (both themes), light amber #8f6209 + light red #c23b36,
dark red #f0736e with the scoped dark danger-button ground #C33D38,
the switch OFF tracks (#91918A light / #828282 dark, scoped to
:not(:checked) so the accent ON rule keeps winning — the first
unscoped version turned the dark ON switches grey and was caught
live), the reduced-motion extension (pop/toast/slide/fade/spin + the
width transition, the block moved to the END of the sheet after the
modal guard silently lost a same-specificity cascade), the
hidden-window gate, and — the one real defect, found by the VLM round
1 (10.2-C2) — the 0px filename collapse at 820px + inspector fixed by
the ≤920px compact-row geometry + a 64px name floor (verified: 0 →
95/64px, no overflow, ≥920px geometry unchanged).

**The review:** 16 PIL-verified captures in qa/session-10-2/ (both
themes, focus evidence, reduced-motion evidence, off-state switches
in both themes, the retaken 820px frames, 150% scale, long filename,
the probed composer, the dark destructive dialog); VLM two rounds —
round 1's 2 Critical + 5 Major triaged (one real defect fixed; the
rest refuted with geometry/computed styles/measurements/precedents —
C1's "occlusion" is a scroll fold, M1 the logged 2.1 icon item, M2/M3
the shipped 2.2 idioms, M5 the pinned #33 decision, m2 the WCAG
inactive-component exemption, m3 the mock-only banner); round 2
confirmed every triage, the C2 fix in both themes, the off-state
switches, and found **no new Critical or Major defects** —
recommended disposition: ship.

Full battery green before AND after the changes (build 538→502 ms,
7 contract groups, extension exit 0, cargo 110/0/11 at identical
counts); no console errors in any QA session. **Changed files:**
`app/ui/src/styles.css` (the tokens, the 14 usage-site color moves,
the switch track, the danger override, the reduced-motion extension,
the ≤920px with-bar rule + the name floor), `app/ui/src/main.ts`
(the hidden-window gate + the two interval guards) — and the five
documentation files. No Rust file changed; cargo counts identical.

**Risks / blockers:** none. Next session 10.3 (final visual audit and
handoff) is asset-independent and needs no owner upload.

## Session 10.1 — Cross-feature regression sweep (2026-12-15)

**Routing:** the pasted brief was the 10.1 prompt with a PHASE 0
preamble — publish the pending 9.2 checkpoint. The publication could
not run as planned: the exported bundle + format-patch were LOST with
the sandbox recycle; the defect was confirmed live (origin/main =
`12cc5cf`, `1df8369` unreachable), so per the lost-commit precedent
the session re-integrated the 9.2 work from the delivered Bundle B and
pushed it as `ad180f6` (the restoration's complete record: the "Session
9.2 integration" section below + DECISIONS #32). 10.1 then ran on top
of `ad180f6`, its baseline battery carried by the restoration run
(build 526 ms; 7 contract groups incl. §15 + §16 with the integrated
walk; extension exit 0; cargo 110/0/11; `cargo build --bin` links).

**The sweep (all live, mock backend, 1120×700, both themes, every
expectation derived from get_state at audit time; no console errors in
any session):**

1. **The full lifecycle journey (light):** a real composer add with
   probe lands queued (3 slots busy; the Queued group count exact); a
   context-menu Pause on ubuntu frees a slot and the new item PROMOTES
   to downloading within 2.5 s; row-action Pause → paused;
   context-menu Resume → downloading; a second driven add ran the same
   paths to a genuine completed state (5% → 32% → 59% → 85% → 100%
   live polls), the row moving to the Completed group with the bar
   gone and the detail surface showing Size / Finished.
2. **Search + category + detail (light):** "blender" → visible ==
   model expectation (1==1); Programs filter → 2 == model; the address
   disclosure revealed with the copy affordance at opacity 1.
3. **Keyboard paths (light, REAL key events):** Ctrl+K opens the
   palette with the input focused; arrows + Enter navigate views; the
   item menu's first ENABLED entry focused on open, arrows walk, Esc
   closes and focus returns to the invoker. (A first attempt with
   synthetic keyboard events hit the documented synthetic-focus
   harness artifact and was re-run with real events — recorded in
   TEST-RESULTS.)
4. **Destructive flow (dark):** a live download cancelled through the
   real path — the state-matched dialog ("Cancel this download?" /
   ok "Cancel download", the delete-files row hidden for live items),
   the invoke spy recording `remove {deleteFiles:false}`, the model
   counts reconciled (downloading 3→2, total 9→8).
5. **The 8.1 combos WHILE EVENTS FIRE (dark):** all four combos
   persisted exactly while two downloads actively progressed (live
   speeds 9–12 MB/s observed across the walk; both independence
   directions mid-download; exactly two switches throughout).
6. **The network limit under live transfer (dark):** "No limit" @
   22.9 MB/s → 256 KB/s engaged → the smoothed aggregate converges
   under the cap (live: 367 KB/s at 5 s decaying, then a steady
   **253 ≤ 256 KB/s** at every read) → reset. The VLM round-1
   "contradiction" claim was refuted with these live measurements.
7. **Engine + browser integration (objective check d):** the extension
   contract exit 0; the engine's 14 tests green (mirrors, resume,
   ranges, rebase, SOCKS, probe, segment, state) with the sounds
   assets in the tree — the engine crate untouched, §16 pinning no
   other audio anywhere.
8. **The 9.2 assets side:** §15 + §16 green; the five WAVs at both
   pinned locations byte-identical; the sounds toggle's surface
   rendering exactly two switches in every theme walk.

**VLM:** 11 PIL-verified captures in qa/session-10-1/ + two rounds —
round 1 raised 0 Critical / 4 Major / 6 Minor; every finding refuted
with objective evidence (the composer's resumability chip is the §6
surface pinned by the source contract; the limit converges under the
cap; the scrim + shadow are the shipped 1.1 tokens; the segmented
inspector bar is the frozen 3.2 connection map; the watermark is
mock-only; the live dot is one token; ISO→Compressed is the existing
mapping + frozen owner asset), round 2 independently confirming all
10 REFUTED — **0 Critical / 0 Major confirmed** (VLM-RESULTS Session
10.1).

**Verdict: no genuine cross-feature defect found; no code changed.**
The frozen surfaces hold together across features, themes and flows;
the download engine, browser integration and persistence are
unaffected; the five delivered sounds resolve in the tree exactly as
9.2 shipped them.

**Files (docs + evidence only, no code):** docs/swiftdl-plus/
TEST-RESULTS.md, VLM-RESULTS.md, DECISIONS.md (#32 records the PHASE 0
restoration + publication; no separate 10.1 decision — nothing
changed), PROGRESS.md (this record + the 9.2 push-status correction),
NEXT-SESSION.md (the 10.2 prompt), and qa/session-10-1/** (11 captures
+ vlm/ transcripts). Commit: "test(regression): cross-feature
regression sweep (Session 10.1)".

## Session 9.2 integration — the final five sounds (2026-12-14, restored 2026-12-15)

**Routing / restoration:** the pasted brief was the Session 10.1 prompt
with a PHASE 0 preamble — publish the pending 9.2 checkpoint. The
publication could not run as planned: the exported git bundle +
format-patch (the push-failure protocol's exports, saved to the
sandbox's download/) were **lost with the sandbox recycle**, and the
defect was confirmed live before any restoration attempt (origin/main
HEAD = `12cc5cf`, `1df8369` absent and unreachable — `git cat-file`
fails, both exports gone from the filesystem). Per the lost-commit
precedent (d40a157/d1cc273), the session then re-integrated the 9.2
work from the delivered `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip`
(still in the repository root at `6d32d7a`) rather than silently
skipping it — the same spec, the same validation, a new SHA, the redo
recorded honestly (DECISIONS #32). The re-integration ran the full 9.2
scope: strict bundle validation, the two pinned byte-identical
locations, the resources mapping, the pure resolver, the decode test,
the §16 revision, the full 16-check battery, fresh captures, the
two-round VLM review, and the docs — landing as a single combined
commit (implementation + docs together, as the lost run did), pushed
as a fast-forward onto `12cc5cf`.

**Verified:** see TEST-RESULTS "Session 9.2 integration" — the Bundle
B validation table (every manifest measurement independently
re-measured), the battery (build 526 ms; 7 contract groups incl. §15 +
the revised §16 integrated walk; extension exit 0; cargo 110/0/11
with 12 `sounds::tests`; `cargo build --bin` links), the objective
checks a–h, the 16-check regression battery 16/16, 4 PIL-verified
captures in qa/session-9-2/ (list + notifications frames, both
themes, the mock re-seeded), and the VLM two rounds — 0 Critical /
0 Major confirmed (16 findings raised, every one refuted with live
DOM geometry, computed styles, pixel sampling, shipped CSS values or
prior-cleared captures; round 2 independently confirmed all 11
re-reviewed refutations; VLM-RESULTS "Session 9.2 integration").

**Honest playback boundary:** the sandbox has no audio device —
nothing audible was verified and nothing was simulated as if run. What
the sandbox carries: the decode test (every file through the
production `rodio::Decoder`, real PCM out), the resolver tests, the
metadata/CRC/manifest validation and the source contracts. Per-OS
audibility on real machines (WASAPI/CoreAudio/ALSA, hidden/tray
behavior, OS volume/mute) remains the owner's acceptance check
(DECISIONS #30/#32).

**Files:** assets/swiftdl-plus/sounds-v1/** (the preserved bundle
payload), app/src-tauri/sounds/** (the five WAVs, byte-identical
pair), app/src-tauri/tauri.conf.json (the resources mapping),
app/src-tauri/src/sounds.rs (the pure `resolve_asset()` + 4 new tests
+ the boundary comments), tools/test_download_dialog.cjs (the §16
walk revision + the resources pin), docs/swiftdl-plus/qa/session-9-2/**
(4 fresh captures + vlm/round1-integration-full.json +
vlm/round2-integration-evidence.json, the gate-run transcripts kept),
+ the five docs records (this record, DECISIONS #32, TEST-RESULTS,
VLM-RESULTS, NEXT-SESSION → 10.1). Commit: "feat(notifications):
integrate the final five sounds (Session 9.2)" — the same message the
lost run used, on a new SHA.

## Session 9.2 — Asset gate: 9.1 infrastructure re-verification (2026-12-14)

**Routing:** the pasted brief's baseline (19fc5ef) matched the live
origin/main HEAD exactly — not stale; all sixteen required checkpoint
commits verified in history (7dcacd1 … e247ace + the 6.2 docs commit …
ee06468/5c654da … 5b5e086/d10de06 … a647650/d87678c …
d780c1b/19fc5ef), qa/session-9-1/ (4 captures + vlm/), DECISIONS #30,
the TEST/VLM 9.1 sections live, tree clean. **The asset gate fired
before anything else: `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip` is
ABSENT from the repository root** (only the Bundle A branding ZIP, the
implementation kit and the legacy UI refresh pack are present). Per
the gate rule the session did NOT fabricate, generate or placeholder
any audio — no silent WAVs, no synthesized beeps presented as final
sounds — and instead ran the verification-only fallback: 9.1's
infrastructure re-verified end-to-end, recorded as this session's
work (DECISIONS #31). Sandbox recycled — re-cloned origin
(assadigit/swiftdl) at 19fc5ef and rebuilt the environment per
SETUP-RUST-ENV.md (rustc 1.100.1 clean install; 83-deb sysroot incl.
ALSA + the libdbus-1-3 runtime with the static archive removed —
gtk OK/webkit OK/alsa OK; npm ci; agent-browser + z-ai vision).

**Scope (the fallback, per the gate):** re-verify the environment,
the baseline battery, the §16 sound contract, the sounds unit tests,
and a mock regression spot-check; capture the regression frames;
record honestly and stop at the asset gate asking the owner for
Bundle B. No integration scope ran; no code changed.

**Verified:**

1. **The battery, identical counts to the 9.1 record:** build
   461 ms; `npm run check` 7 contract groups incl. §15 and §16 (the
   sound contract still pinning the five-asset mapping, the
   notify_sounds-only gate, both authoritative subscription sites,
   the serial priority queue, the exact rodio dependency, no
   network, the test-double boundary and the honest zero-audio-
   in-tree walk); extension exit 0; cargo **106/0/11** with all 8
   `sounds::tests` green. The zero-audio walk still passes because
   it still pins the truth — no audio exists in the tree, the
   production backend resolves a missing asset and plays nothing.
2. **The live mock spot-check:** five-group grouping with a queued
   item seeded through the real add path (misplaced 0, counts
   exact); fill truthfulness at **delta 0.0000 on every measured
   row** (3 downloading at the read tick, the queued 0.0000, paused
   34.8819 / failed 28.4431 static-exact, each window-checked
   between two model reads); the 8.2 pause→resume transition
   visible in model+DOM (first action flipping resume→pause); the
   8.1 four-combo walk in BOTH themes — 9 saves, every one
   persisted through get_state AND reflected on re-open, both
   independence directions verified in both themes, restore-back
   true, the Notifications panel exactly two switches throughout.
3. **4 PIL-verified captures** in qa/session-9-2/ (list light+dark,
   notifications light+dark through the full theme QA path): the
   non-modal 0.629 settings-dialog signature on both notification
   frames; pairwise RMS 195/178 (lists/notifications light-vs-dark)
   and list-vs-modal 58/29 — in family with the 9.1 values.
4. **VLM two rounds:** round 1 raised 2 Major / 4 Minor / 2 Polish —
   every one refuted with computed styles, shipped source values
   and frozen-design precedents (notably: the "dark scrim too weak,
   use e.g. rgba(0,0,0,0.55)" proposal — the shipped dark scrim IS
   exactly that); round 2 independently confirmed all five
   re-reviewed refutations; its four new observations triaged to
   frozen designs / the documented mock real-time drift / the 10.2
   log. **0 Critical / 0 Major confirmed** (VLM-RESULTS Session 9.2).

**Honesty record:** nothing audible was verified — there are no
files to play. The mock/browser preview still cannot exercise the
OS audio stack; per-OS audibility, hidden-window playback and
volume/mute interplay remain 9.2's acceptance checks once Bundle B
is delivered. No check was simulated as if run.

**Files (docs + evidence only, no code):** docs/swiftdl-plus/
TEST-RESULTS.md, VLM-RESULTS.md, DECISIONS.md (#31), PROGRESS.md
(this record), NEXT-SESSION.md (the re-issued 9.2 prompt), and
qa/session-9-2/** (4 captures + vlm/ transcripts). Commit message:
"docs(swiftdl-plus): record the Session 9.2 asset-gate verification
(Bundle B absent)" — the integration checkpoint name stays reserved
for the real 9.2.

## Session 9.1 — Sound playback infrastructure (2026-12-14)

**Routing:** the pasted brief's baseline (d87678c) matched the live
origin/main HEAD exactly — not stale; 8.2 was complete on origin, so
the session ran the governing NEXT-SESSION.md's next session directly:
9.1 (asset-independent by design). Sandbox recycled — re-cloned origin
(assadigit/swiftdl) at d87678c, verified all fourteen checkpoints in
history (7dcacd1 … e247ace + the 6.2 docs commit … ee06468/5c654da …
5b5e086 + the 8.1 docs record d10de06 … a647650 + the 8.2 docs record
d87678c), qa/session-8-2/ (4 captures + vlm/), DECISIONS #29, the
TEST/VLM 8.2 sections live, the clean tree, and rebuilt the
environment per SETUP-RUST-ENV.md (rustc 1.100.1 clean install; 82-deb
sysroot incl. ALSA — gtk OK/webkit OK/alsa OK; npm ci; agent-browser +
z-ai vision).

**Scope:** per MASTER-PLAN Phase 9.1 / NOTIFICATIONS-SPEC §5/§6 — a
small sound service/API with the event-to-asset mapping for the five
events, riding the 8.2 EventGate's authoritative stream; gated by the
existing 8.1 "Notification sounds" toggle alone (independent of the
desktop-notifications master); local bundled assets only, resolved
through an honest adapter boundary until Bundle B arrives; a
background/tray-safe playback route chosen after inspecting the
Tauri/plugin dependencies; an anti-stacking queue with priority and
coalescing; no new settings UI, no OS permission, no new backend
commands.

**Shipped:**

1. **The route decision (DECISIONS #30):** NATIVE playback through the
   Rust process — `rodio` 0.23 (playback + wav features only) over
   CPAL: WASAPI/CoreAudio/ALSA. The WebView route was rejected on
   evidence: WebView2 blocks programmatic audio without a user gesture
   (tauri#9968, wry works around it with a forced autoplay flag),
   WKWebView media stops when the app is hidden/backgrounded (WebKit
   bug 203293), and a suspended WebView2 stops media entirely — while
   SwiftDL+ lives in the tray by design, so a WebView-bound sound
   would die exactly when a download finishes hidden. A process-owned
   stream ignores window visibility, inherits OS volume/mute (§5), and
   needs no permission (§6).
2. **The `SoundService` + `SoundQueue` (sounds.rs):** the service's
   single `play(&DownloadEvent)` entry is called at the manager's two
   authoritative fired-loops (`schedule()`/`finish()`), outside
   `show_event`, so the cue rides the gate's deduped stream without
   re-deriving a single transition (sounds.rs never calls `observe` —
   pinned by §15/§16). The pure `SoundQueue` enforces the anti-
   stacking policy: serial playback only (one worker thread, blocking
   to each sound's end; the backend also serializes through the
   device lock), same-key coalescing, High (completed/failed) priority
   over Low (started/paused/resumed) with oldest-Low displacement at
   the depth-3 cap and never the reverse — a failure is never drowned
   out by a just-fired start. Eight unit tests cover the mapping, the
   coalescing, both priority rules, the displacement cap, the off-
   gate (never plays, mid-queue disable stops the rest) and the
   end-to-end worker ordering ([failed, started, paused]).
3. **The gate wiring:** `notify_sounds` alone. The manager syncs the
   service's enable cell at launch and on every `set_settings`; the
   service drops events outright when off and its worker re-checks
   the flag before EACH play (off silences even a pending queue).
   Desktop off + sounds on still plays — the call site sits outside
   show_event's master-switch return, and sounds.rs never reads
   `notify_on_complete` (pinned). No settings-UI change, no new
   commands, no permission request — the 8.1 surface is frozen and
   re-verified unchanged.
4. **The honest adapter boundary:** the mapping names exactly the
   five §7 assets. Bundle B is not delivered, so the production
   `NativeBackend` resolves a missing file, logs once, and plays
   NOTHING — no synthesized tone, no placeholder file, no fake
   "final" audio (§16 walks the repo asserting zero audio files
   exist; the `RecordingBackend` test double records rather than
   emits and lives inside `mod tests`). The audio device opens
   lazily — only when a sound actually resolves — so the pre-9.2 tree
   touches no audio device; a headless/no-driver machine logs once
   and stays quiet forever.
5. **A §16 source contract** (tools/test_download_dialog.cjs):
   five-asset mapping, both authoritative subscription sites,
   outside-show_event independence, the notify_sounds gate wiring,
   off-never-plays at both boundaries, the queue policy (depth-3,
   priority, coalescing, no overlap), the exact rodio dependency, the
   no-network rule, the test-double boundary, and the zero-audio-in-
   tree walk. §15's closing boundary line was revised to the 9.1
   truth (the service now attaches; every semantic assertion above it
   is byte-identical).

**Verification:** baseline and final both green — build 486→485 ms;
`npm run check` 6→7 contract groups; extension exit 0; cargo
92→106/0/11 (+8 sounds tests; the app crate 84→92). The full
regression battery re-run live on the mock: 16/16 PASS — 2.1 grouping
(queued item re-seeded, five groups, misplaced 0, counts exact), 2.2
matrix + pills (0→1 on focus-within), 3.1 fills (delta 0.000 on
downloading rows AND — for the VLM triage — paused 35.627/35.627 and
failed 32.093/32.093), 3.2 disclosure + copy paint (opacity 1), 4.1
composer contract (probed URL, Programs tile, Advanced holding only
Mirrors+SHA-256, values persisting), 5.2 search (live-derived
expectations + the No-results state), 6.1 widget (37.3 MB/s; chip on
→"No limit" off), 5.1 tints (7 sidebar exact + 10/10 tiles), 6.2
empty states (Images), 7.1 per-state menu matrix + keyboard +
destructive `deleteFiles:false/true` through the invoke spy + multi
gating, 8.1 toggles (the four-combo walk in BOTH themes, 9 saves all
persisted, two switches exactly), 8.2 (§15 green + a mock-visible
transition spot check) — TEST-RESULTS 9.1a–9.1i. 4 PIL-verified
captures in qa/session-9-1/ (list light+dark — the surface the events
describe, list-dark re-captured with every toast waited out after the
round-1 observation; notifications light+dark with the dialog open —
the sounds toggle is the visible surface of this session's gating);
VLM two rounds — 0 Critical/0 Major confirmed (every claim refuted
with a fresh capture, live fill measurements at delta 0, geometry,
precedents; the paused/failed bar claim drew the new paused+failed
fill audit). Operational discoveries recorded: the sandbox's
node_modules does not survive between tool calls (npm steps now chain
`npm ci && <cmd>` in one call), and a plain `cargo build --bin` fails
on the BASELINE in this sandbox with `sd_listen_fds` undefined — a
sysroot artifact (static libdbus-1.a from libdbus-1-dev references
libsystemd); fixed by extracting the libdbus-1-3 runtime and removing
the static archive (SETUP-RUST-ENV.md §2 updated; not a repo defect —
the baseline failed identically).

**Files:** app/src-tauri/src/sounds.rs (new),
app/src-tauri/src/manager.rs (the sounds field + two fired-loop call
sites + the launch/save gate sync), app/src-tauri/src/main.rs (mod
sounds), app/src-tauri/Cargo.toml (+rodio),
tools/test_download_dialog.cjs (§15 boundary revision + §16),
docs/swiftdl-plus/SETUP-RUST-ENV.md (the libdbus sysroot note),
CHANGELOG.md, docs/swiftdl-plus/qa/session-9-1/**, + the five docs
records (this session's docs commit).

## Session 8.2 — Notification event routing and dedup (2026-12-14)

**Routing:** the pasted brief's baseline (d10de06) matched the live
origin/main HEAD exactly — not stale; 8.1 was complete on origin, so
the session ran the governing NEXT-SESSION.md's next session directly:
8.2 (asset-independent). Sandbox recycled — re-cloned origin
(assadigit/swiftdl) at d10de06, verified all the checkpoints in
history (7dcacd1 … e247ace … ee06468/5c654da … 5b5e086 + the 8.1 docs
record d10de06), qa/session-8-1/ (8 captures + vlm/), DECISIONS #28
and the TEST/VLM 8.1 sections live, and rebuilt the environment per
SETUP-RUST-ENV.md (rustc 1.100.1 clean install; 80-deb sysroot, gtk
OK/webkit OK; npm ci; agent-browser + z-ai vision). The GitHub access
token in this session's brief authenticated as the owner for the
clone.

**Scope:** per MASTER-PLAN Phase 8 / NOTIFICATIONS-SPEC §3/§4 — wire
the five event types (started, paused, resumed, completed, failed) as
OS notifications through the existing tauri-plugin-notification path,
fired on real state transitions (never on progress updates or UI
renders), deduped by download id + episode identity, silent on startup
restoration, with safe concise content (never URLs/tokens/cookies),
click-to-detail behavior, and the 8.1 desktop-notifications master
switch governing them and the pre-existing notification sites.

**Shipped:**

1. **The `EventGate` (manager.rs)** — pure transition truth and dedup:
   the gate mirrors each item's last observed status (a re-reported
   state is not a transition) and keeps per-activation episode
   counters, so duplicate backend notifications, remounts and
   hydration can't re-fire an episode while a retry (a new
   activation) genuinely can. Unit-tested in six new
   `manager::event_gate_tests` (fresh start, intentional pause,
   never-transferred pause, startup restoration, retry episodes,
   safe_reason leak-proofing).
2. **The observation sites** — exactly four, all in the authoritative
   manager under its own lock: `schedule()` (Queued→Downloading: the
   real start/resume — the spec's own words, creating a record or
   showing the dialog is not one), `finish()` (the three task
   outcomes: completed once per episode, the intentional pause, the
   failure with its safe reason), `pause()` (Queued→Paused of a
   never-transferred item: no event, but it now counts as stopped so
   its first transfer later reads as a resume), and the birth/restore
   baselines in `add()`/`new()`. `resume()`/`restart()` re-queue
   quietly; the event fires when the transfer actually begins.
3. **Startup silence (§3):** items loaded from disk seed the gate;
   nothing notifies at load, and a download persisted in the QUEUED
   state drains silently on its first activation (its completion and
   later transitions still notify); a restored paused/failed download
   resumes (never "starts") when it transfers again.
4. **Content safety (§4):** `safe_reason` maps the raw error to one
   of ten fixed literal phrases or returns None — the raw error,
   with its URLs, cookies and tokens, NEVER becomes notification
   text (leak-tested with adversarial errors). The five notification
   bodies are the event phrase + filename + optional safe phrase;
   the pre-existing "Download complete" wording was harmonized to
   the spec's "Download completed".
5. **Master-switch gating (§1; DECISIONS #29):** `notify_on_complete`
   gates the five events AND the pre-existing manager.rs sites —
   unpack success/failure, "Continuing with the new link", "Downloads
   finished" — each kept working identically while the switch is on
   (default). The sounds toggle still stores its preference only
   (9.x; no audio exists in the tree, nothing fabricated).
6. **Click-through (§4):** the five lifecycle notifications carry
   the download's id as the plugin notification id; main.rs registers
   exactly one `on_action` handler at launch (before anything can be
   shown; the plugin 2.8.0 desktop click API verified against the
   crate source) that focuses the main window and emits
   `show-download`; the UI selects the download through the existing
   `select()` detail path without changing any download state.
   Platform honesty documented: the notification server decides
   whether it reports a click (Windows only while the toast is on
   screen; macOS through the notification's options); the
   mock/browser preview cannot deliver OS clicks at all — never
   faked, the §15 contract + the live 7.1 menu matrix cover the
   wiring and the select path.

**Verification:** baseline and final both green — build 441→615 ms;
`npm run check` 5→6 contract groups (a NEW §15 notification-routing
source contract in tools/test_download_dialog.cjs: transition sites
in the manager, episode identity/dedup, startup silence, safe_reason
literals, master-switch gating of every site, click-through wiring,
no sounds); extension exit 0; cargo 92→98/0/11 (+6 event-gate tests).
The full regression battery re-run live: 2.1 grouping (queued item
re-seeded, all five groups, misplaced 0, counts exact), 2.2 matrix +
pills (0→1 on focus-within), 3.1 fills (delta 0.000), 3.2 disclosure
+ copy paint (opacity 1), 4.1 composer contract (probed URL, Advanced
holding only Mirrors+SHA-256, values persisting), 5.2 search
(live-derived expectations + the No-results state), 6.1 widget (33.8
MB/s live; chip "≤ 256 KB/s" on → "No limit" off), 5.1 tints (7/7
sidebar + 9/9 tiles), 6.2 empty states (Images), 7.1 menus (per-state
matrix incl. queued, keyboard with focus return, destructive
deleteFiles false/true through the invoke spy, multi gating) and the
8.1 toggles (the four-combo walk in BOTH themes, all 8 PASS, no new
storage keys) — all green (TEST-RESULTS 8.2a–8.2h). 4 PIL-verified
captures in qa/session-8-2/ (list light+dark — the surface the events
describe; the unchanged 8.1 notifications section light+dark with the
dialog open — the master switch that gates the routing; first
attempt closed-dialog frames caught by the pairwise pixel check and
re-captured); VLM two rounds — 0 Critical/0 Major confirmed, every
claim refuted with pixel sampling (the graphite palette sampled
perfectly hue-neutral), computed styles, live DOM and precedents
(VLM-RESULTS Session 8.2). Operational notes for future sessions:
the theme picker is a segmented control (`#set-theme [data-v]`
buttons) and saving settings closes the dialog — theme QA must click
the segment, Save, then re-open before capturing; the mock's
add_download takes `{req: {...}}`; row selection is wired on
mousedown.

**Files:** app/src-tauri/src/manager.rs, app/src-tauri/src/main.rs,
app/ui/src/api.ts, app/ui/src/main.ts, tools/test_download_dialog.cjs,
CHANGELOG.md, docs/swiftdl-plus/qa/session-8-2/**, + the five docs
records (this session's docs commit).

## Session 8.1 — Notification settings and system integration (2026-12-14)

**Routing:** the pasted brief's baseline (5c654da) matched the live
origin/main HEAD exactly — not stale this time; 7.1 was complete on
origin, so the session ran the governing NEXT-SESSION.md's next session
directly: 8.1 (asset-independent). Sandbox recycled — re-cloned origin
(assadigit/swiftdl) at 5c654da, verified all nine checkpoints in
history plus qa/session-7-1/ (22 captures + vlm/), DECISIONS #27 and
the TEST/VLM 7.1 sections live, and rebuilt the environment per
SETUP-RUST-ENV.md (rustc 1.100.1; 80-deb sysroot, gtk OK/webkit OK;
npm ci; agent-browser + z-ai vision; the GitHub token authenticated as
the owner for fetch/push).

**Scope:** per MASTER-PLAN Phase 8 / PRODUCT-UX-SPEC §12 /
NOTIFICATIONS-SPEC §1 — exactly two global, independent toggles in a
simple Settings → Notifications section, persisted through the existing
Settings model, OS permission requested only in a user-understandable
context, honest platform boundaries, NO event wiring (8.2 scope).

**Shipped:**

1. **Settings → Notifications** (a new nav tab between File types and
   About, a bell icon in the inline family idiom) holding exactly two
   `.set-row` switches in one `.set-group` card — the app's existing
   settings grammar. The old General row was MOVED, not duplicated;
   its copy is retired and pinned by the §14 source contract.
2. **Persistence:** "Desktop notifications" binds the existing
   `notify_on_complete`; "Notification sounds" is the new `notify_sounds`
   bool (default true) through the same Settings model — api.ts, mock.ts,
   main.ts load/save, settings.rs; serde's container default loads older
   files at true independently (new cargo test). No new storage keys;
   identifiers untouched.
3. **The permission context:** manager.rs `set_settings` calls
   `request_permission()` solely on the off→on transition of the desktop
   toggle — the one user-understandable moment; never at launch, never on
   an unrelated save. Denial respected (preference kept; the OS gates
   delivery; the request re-fires on the next off→on save). No new
   backend command.
4. **Honest boundaries:** the mock cannot show OS notifications or grant
   permission (stated, never faked); the desktop plugin API (2.8.0)
   resolves Granted without prompting (crate source verified); no sound
   plays at this checkpoint — the sounds toggle stores the preference;
   event wiring is 8.2 and audio assets are 9.2 (Bundle B not requested).

**Verification:** baseline and final both green — build 448→499 ms;
`npm run check` 4→5 contract groups (a NEW §14 notifications source
contract in tools/test_download_dialog.cjs: two toggles only, per-field
wiring, in-context permission, no UI-side request); extension exit 0;
cargo 91→92/0/11 (+1 serde test, no firing-behavior change). Live
audits in BOTH themes: the four-combo walk with single-flip
independence through get_state (all 8 PASS), dialog reload rehydration,
no new storage keys, and the full regression battery re-run (2.1
grouping misplaced 0; 2.2 matrix + hover pills 0→1; 3.1 delta 0.000;
3.2 disclosure + revealed-copy PAINT; 4.1 composer contract with a
probed URL; 5.2 search truthfulness; 6.1 chip + settled idle 0 green
px; 5.1 sidebar 7 tints + 12/12 tiles + composer re-tint; 6.2 empty
states 176/502 ms; 7.1 menu matrix + keyboard + destructive
deleteFiles false/true + multi gating) — all green (TEST-RESULTS
8.1a–8.1e). 8 new PIL-verified captures in qa/session-8-1/ (the four
toggle combinations × light AND dark) with pairwise pixel verification
(theme RMS 178, state diff RMS 5–6); VLM two rounds — 0 Critical/0 Major
confirmed, every Major refuted with computed styles / live geometry /
git diff (VLM-RESULTS). Operational notes for future sessions: the
mock's `add_download` treats `start:false` as PAUSED (queued needs
`start:true` with slots full — loop until one stays queued); the
composer probe needs the 400 ms debounce + the mock's 700 ms probe
delay (~1.6 s total).

**Files:** app/ui/index.html, app/ui/src/util.ts, app/ui/src/api.ts,
app/ui/src/mock.ts, app/ui/src/main.ts, app/src-tauri/src/settings.rs,
app/src-tauri/src/manager.rs, tools/test_download_dialog.cjs,
CHANGELOG.md, docs/swiftdl-plus/qa/session-8-1/**, + the five docs
records (this session's docs commit).

## Session 7.1 — Context menus and hover/focus actions (2026-12-14)

**Routing:** the owner's pasted prompt was the STALE Session 5.1 prompt
for the THIRD time (its baseline named `be2e590`), while origin/main sat
at `72fb682` = 6.2 complete on top of 5.1 complete + re-verified. The
GitHub access token in the brief authenticated as the repo owner and the
clone succeeded — Step 0 of the continuation brief resolved the previous
attempt's documented hard stop. Per the no-restart rule and the
twice-documented stale-prompt protocol the session verified the
published checkpoints and ran the governing NEXT-SESSION.md's real next
session: 7.1 (asset-independent).

**Scope:** per MASTER-PLAN Phase 7 / PRODUCT-UX-SPEC §11 —
state-appropriate context-menu actions through the existing
act()/itemMenu()/manyMenu() command paths (audit the existing menu and
close the gaps, not rebuild), menu content matched to state (never an
impossible action as active), the destructive-action contract, and
keyboard + touch access.

**Audit result (the gaps closed):**

1. **View details** was missing from the item menu (§11's action list)
   — added, wired through `select()` (the inspector IS the 3.2 detail
   surface; the same path a plain row click takes; no new command).
2. **The multi-selection menu** offered Pause N / Resume N
   unconditionally — now gated on the 2.2 state matrix: Pause N needs an
   active item in the selection, Resume N a halted (paused/failed) one.
3. **No keyboard access into the DOM-built menu** — showMenu now takes
   focus on open (first ENABLED entry), the arrows/Home/End walk the
   enabled entries (disabled skipped, wrapping), Esc closes the menu and
   returns focus to the invoker (the row More pill, the inspector More
   button, the limit chip — threaded through act("more")/itemMenu/
   showMenu), and activating an entry restores the invoker before the
   action runs (a dialog opened by Remove… still takes focus through
   showModal). The row shortcuts and the 2.2 pills' tab-stop path are
   untouched and re-verified live.
4. **The destructive contract audited, no change needed:** askDelete/
   askDeleteMany already separate remove-from-list vs cancel + the
   "Also delete the file from disk" checkbox (completed-only, separate,
   confirmed); live evidence with an invoke spy — remove goes out with
   `{deleteFiles:false}` unless the box is checked, and dismissing the
   dialog never calls remove.
5. **Open gating audited:** completed is the only model-level signal
   (backend `open_file` handles a missing file; no new command, backend
   contracts frozen).

**Verification:** baseline and final both green — build 493→506 ms;
`npm run check` 3→4 contract groups (a NEW §13 context-menu source
contract in tools/test_download_dialog.cjs: state matrix, keyboard
access, destructive semantics); extension exit 0; cargo 91/0/11 with no
Rust file changed. Live audits in BOTH themes: the per-state menu matrix
(5 states + 2 multi shapes), destructive semantics via invoke spy,
keyboard paths, and the full regression battery re-run (2.1 grouping,
2.2 matrix, 3.1 fills, 3.2 disclosure + copy paint, 4.1 composer
contract with a probed URL, 5.2 search truthfulness, 6.1 idle
0-green-px + limit chip, 5.1 tints + tile re-tint, 6.2 empty states +
25/502 ms clear latency) — all green (TEST-RESULTS 7.1a–7.1d). 22 new
PIL-verified captures in qa/session-7-1/ (menus × 6 states + hover pills
× 5 states, light and dark); VLM two rounds — 0 Critical/0 Major
confirmed, every Major refuted with computed styles / live geometry /
the audit matrix / mock source / git history (VLM-RESULTS). Operational
note: the seeded queued item is promoted by the mock's scheduler within
one tick, so queue-state audits/captures must ensure a queued item at
audit time (the backend add path works).

**Files:** app/ui/src/main.ts, tools/test_download_dialog.cjs,
CHANGELOG.md, docs/swiftdl-plus/qa/session-7-1/**, + the five docs
records (this session's docs commit).

## Session 6.2 — Empty states (2026-12-14)

**Routing:** the owner's pasted prompt was the STALE Session 5.1 prompt
(its baseline named `be2e590`), but origin/main sat at `1cbd386` = the
completed and green 5.1 (implementation `1456cb8` + its docs record).
Per the no-restart rule the session verified the published 5.1
checkpoint (history, qa/session-5-1/ 22 captures + 9 vlm transcripts,
DECISIONS #25, assets/swiftdl-plus/branding-v1/ sources, clean tree)
and ran the governing NEXT-SESSION.md's real next session: 6.2
(asset-independent).

**Parallel-run integration:** the first push was rejected (non-fast-
forward) because a second run had meanwhile published `34ca1b4` — a
docs-only 5.1 checkpoint re-verification recording the same stale-prompt
routing (17 captures + VLM re-review, no code changes). The 6.2
implementation (zero file overlap) was rebased onto it and both records
kept; PROGRESS merged by hand at the one insertion-point collision.

**Scope:** per MASTER-PLAN Phase 6 / PRODUCT-UX-SPEC §10 — purposeful
states for no downloads yet, no in-progress, no completed, empty
category and no search results; concise copy + one relevant action
where helpful; the same visual language, nothing noisy or oversized;
derived only from real list state, updating immediately after
add/remove. 5.2's no-results state verified and kept, not rebuilt.

**Completed (2 files):**

1. **`app/ui/src/main.ts`** — renderList's empty branch became a
   per-state derivation (priority: query → the frozen 5.2 no-results
   state; zero items → the onboarding idiom; otherwise per-view titles
   that name their own view — "Nothing in progress" (its text teaches
   the view's real contents: downloading, queued AND paused, because
   VIEWS.active.test includes paused), "No completed downloads", "No
   failed downloads" (actionless by design), "No {Category} downloads"
   with the file-type explanation). Actions re-use the existing
   #empty-add button (Ctrl N hint and all) where adding fills the view;
   #empty-ext stays first-run-only; the retired generic "Nothing here"
   title is gone. The queue group needs no state: no queue-only view
   exists and the group already hides when nothing is queued. No CSS,
   icon or markup changes — the same glyph/title/text/actions slots
   render (DECISIONS #26).
2. **`tools/test_download_dialog.cjs`** — new §12 source contract for
   the empty states: the per-view copy strings, the frozen no-results
   branch order (the query wins before the view branches), per-state
   actions gating, the extension button's first-run exclusivity, the
   actionless failed state, and the retired generic title.

**Verification:** baseline green before the change (build 439 ms, 3
contract groups, extension exit 0, cargo 91/0/11) and green after
(487 ms, +§12, extension 0, cargo 91/0/11 identical — no Rust file
changed). Objective battery: every empty state derives only from the
real model (6 states × both themes, DOM row counts vs the mock's
get_state); add-from-empty via the empty state's own button → row
visible in 117 ms (view stays active), remove (Del + confirm dialog)
→ empty in 129 ms; 5.2 truthfulness re-run 14/14 (incl. a category
query and a no-match query); full regression battery re-run live: 2.1
grouping (5 groups exact incl. a composer-re-seeded queued item), 2.2
action matrix + 3.1 fills (10/10 rows), 3.2 disclosure +
revealed-copy PAINT (39/37 glyph pixels), 4.1 dialog contract on both
surfaces, 5.1 category tints (sidebar 7/7, rows 9/9, composer re-tint
live), 6.1 idle/limit (0 B/s, Idle, 0 green-chroma pixels in the graph
band both themes, chip set/remove exact). 18 PIL-verified captures in
qa/session-6-2/ (6 empty states + no-results + transition + net-idle +
revealed-copy × light/dark). VLM two rounds: 0 Critical / 0 Major
confirmed — four Majors refuted with objective evidence (the
sidebar-count misread vs the blank-at-zero 2.1 idiom; the transition
bar's 1000px full-width track with its real 15.291% fill; the
pre-settle real-sample decay 6.1 already documented; the mock-only
preview banner). Verdict SHIP (VLM-RESULTS Session 6.2).

**Risks / blockers:** none. Next session 7.1 (context menus & hover
actions) needs no assets; Bundle B is first needed for Phase 9.2.

## Session 5.1 — Category icon family & production app icon (2026-12-13)

**Routing:** Bundle A (`SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip`) was present —
uploaded by the owner as `16ac34a` on top of the 6.1 checkpoint `be2e590` —
so the asset-gated 5.1 ran as planned (the first session since the gate
opened that did NOT have to route to a fallback).

**Scope:** per MASTER-PLAN Phase 5 / Session 5.1, PRODUCT-UX-SPEC §7 and
the kit's ASSET-HANDOFF §3-4: (1) validate Bundle A before any integration;
(2) Session 1.2 Part B — the production SwiftDL+ app icon through the
repo's existing pipeline; (3) the seven-category icon family with the
bundle's color mapping across every surface where a category appears.
Identifiers, theme tokens, engine, extension and all prior session scope
untouched (DECISIONS.md #25 records the integration mechanics).

**Asset gate:** PASS — 47 files, no path traversal/symlinks/absolute
paths, all CRCs OK; manifest complete; icon SVG preserves the original
four rounded vertical strokes + downward chevron (not rotated, not a play
arrow) with the approved horizontal emerald/mint trails entering from the
LEFT; all seven category SVGs at 24×24 with the exact manifest colors;
every raster export matches its claimed size; ICO/ICNS containers valid;
the bundle's own small exports are byte-exact Lanczos downscales of the
1024 master (MAD 0.000), which is the method used for the one pipeline
size the bundle does not ship (64×64). Two owner-feedback observations
recorded, neither blocking: Other shares the page base with Documents,
and 6 of 7 light-theme tints measure below the 3:1 non-text ratio (exact
numbers in TEST-RESULTS §c).

**Implementation (4 source files + asset swap):** `util.ts` — the bundle's
seven glyphs in `P` under the existing `cat*` keys (inner
`<g stroke-width="1.8">` pins the designed weight; old two-tone geometry
and `cat*16` variants removed; single design serves all sizes) + the
bundle palette in `CATS`; `main.ts` — `--c` tint plumbing at typeIcon/
ftile/updateRow/ins-glyph/add-tile and the gate-group color map; `download.ts`
— the window glyph tint; `styles.css`/`download.css` — the `.fam` untinting
overrides removed (the app's ORIGINAL tinted-tile idiom restored),
`.r-type` tint rule added, dead sage `.acc` rule removed (token definitions
kept — 1.1 scope). Icon pipeline: `app/icon.svg` + `app/ui/public/logo.svg`
+ 17 files in `app/src-tauri/icons/` replaced from the bundle's exports
(64×64 generated; icon.png = the 512 export; StoreLogo.png = the
Square50x50 export); sources + manifest preserved at
`assets/swiftdl-plus/branding-v1/`. No Rust, tauri.conf or identifier
changes.

**Verification:** baseline re-run green before the change (build 559 ms,
3 contract groups, extension tests, cargo 91/0/11) and green after (build
503 ms, same contracts, cargo 91/0/11 identical, no Rust file changed).
Full regression battery live on the mock: 2.1 grouping (5 groups, counts
exact, order correct), 2.2 action matrix (all five states exact), 3.1 bar
truthfulness (4/4 within rounding), 3.2 metrics + address disclosure +
revealed-copy PAINT (33 glyph pixels), 4.1 dialog contract on both
surfaces, 5.2 search truthfulness (filename/extension/category queries +
no-results + Clear search), 6.1 widget idle (0 B/s, 0 green pixels in the
graph) and limit chip. 20 PIL-verified captures; VLM light/dark/recheck
rounds: 0 Critical, 0 Major confirmed (one Major refuted with scroll
evidence — see VLM-RESULTS 5.1-V1); verdict SHIP.

**Risks / blockers:** none. Next session 6.2 (empty states) needs no
assets; Bundle B is first needed for Phase 9.2.

## Session 6.1 — Network widget (2026-12-13, asset-independent fallback)

**Routing note:** Session 5.1 is ASSET-GATED on Bundle A
(`SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip`), which was NOT present in the repo
root at this checkpoint (checked and re-checked after the 5.2 restoration
commit). Per the fallback rule, this session ran the asset-independent
6.1 instead and ends at the asset gate requesting Bundle A.

**Scope:** per MASTER-PLAN Phase 6 / PRODUCT-UX-SPEC §9 — the compact
sidebar Network widget: current aggregate download speed from REAL samples,
a small recent-throughput area graph, a clear idle state at zero speed
(no fabricated activity), the configured speed limit shown quietly, and
graceful handling of no-sample history and app start. The widget's real
data plumbing (renderNav's aggregate sum, totalHist sampling, the limit
menu) is preserved — restyled/completed, not rebuilt.

**Pre-change audit (all live-verified against the mock):** the widget was
already truthful — the big number equals the real sum of downloading
items' speeds (binary units; deltas ≤0.05 = render rounding only), the
graph paints the real totalHist samples, the limit chip reads
"No limit"/"≤ N KB/s" and the mock's step() genuinely caps throughput
under a limit (measured settling 6.9 → 245 KB/s under a 256 KB/s cap).
Gaps found: no widget region semantics/aria-label; the limit chip had
title but no aria-label; the idle state did not READ as idle — the
120-sample history window kept a full-height plateau of REAL stale samples
for ~60 s after the last download paused (implying traffic the backend no
longer reported — the §9 violation), and the graph scale maxed over the
whole buffer so it never flattened.

**Completed:**

1. **Idle graph truthfulness** (the session's core fix): areaChart's
   y-scale now follows the RECENT window (the last quarter of the sample
   history), not the whole buffer — at idle the recent samples are real
   zeros, so the graph settles to its flat baseline within seconds
   instead of ~60 s; and when the recent window is all-zero the stale
   tail is dropped entirely (the quiet flag: faint 1px baseline only, no
   fill, no plateau). Verified by canvas row-density probes: idle at 3 s
   and 9 s paints exactly rows 31–32 (the flat baseline), 0 green pixels
   in the graph band in BOTH themes; resume restores the real curve
   (26–27 painted rows). The inspector's Speed graph (fill:false) is
   unaffected and verified.
2. **Idle presentation (§9's "clearly says Idle"):** `.net.idle` — at
   zero aggregate the big number dims to the muted ramp (550 weight),
   the unit to faint; foot "Idle"; speed "0 B/s" — verified
   `--muted #737B72` applied live.
3. **Semantics/a11y:** the widget is a labelled region
   (`role="region" aria-label="Network"`), the canvas is aria-hidden
   (decorative), the limit chip gained `aria-label="Speed limit"` (it
   already had title), and the speed readout keeps `aria-live="off"`
   (it changes every 500 ms — a live region would spam; the footer
   carries the same information quietly).
4. **Verification:** build/check green at every round (final build
   610–647 ms); extension exit 0; `cargo test --workspace` 91/0/11 ×2,
   **no Rust file changed**. Objective checks recorded in
   TEST-RESULTS.md: aggregate truthfulness across ticks (5 samples,
   binary-unit deltas ≤0.05); limit chip states; limit enforcement
   (settling curve); idle canvas pixel audits both themes; the
   5.2/2.1/2.2/3.1/3.2/4.1 regression spot re-runs (search still
   truthful — the 6.1 change touched renderNav/areaChart only).
   6 captures in `qa/session-6-1/` (active/idle/limit × light/dark),
   PIL-verified; idle captured after the 18 s recent-window wait so the
   baseline is fully settled. VLM three rounds: round-1 Major (idle
   plateau) — the real kernel, fixed (recent-window scale + quiet idle
   rendering) and re-verified with pixel audits; recheck claims
   (missing-theme screens, "U-shape active graph", "dark missing fill")
   were capture-workflow artifacts (the recheck prompts included only
   half the set each; the U-shape was the REAL post-resume pause→ramp
   history; re-taken after stabilization both active states PASS with
   zero mismatches); remaining items (chip loudness weight, footer
   contrast) logged for 10.2. Final verdict SHIP (VLM-RESULTS.md
   Session 6.1).

**Known issues / deferred:** the limit chip's amber weight when ON
(pre-existing since 1.1, VLM'd as Minor/Polish — 10.2); footer "N active,
M queued · X left" carries the queued count (pre-existing content, kept —
removing real information to satisfy a reference would be worse); the
graph's left edge inset (Polish, 10.2).

**Risks / blockers:** Bundle A still pending for 5.1 —
`OWNER ASSET UPLOAD REQUIRED — waiting for
SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip`.

## Session 5.2 — Search & organization, restored (2026-12-13)

**Scope:** per MASTER-PLAN Phase 5 / PRODUCT-UX-SPEC §8 — partial,
case-insensitive search by filename, extension and category; a live header
search field; a dedicated no-results state with a clear-search action;
keyboard focus behavior ("/" focus, Esc clear, Ctrl K palette unchanged);
the view filter and the search combine. Grouping semantics on filtered
views re-verified (headers/counts re-derived for the matches only).

**Restoration note (the second lost-commit recovery, after d40a157's
precedent in Session 4.1):** the original 2026-12-13 5.2 session committed
`d1cc273` and documented it, but its push failed ("could not read Username
for 'https://github.com'") and the sandbox was recycled before the owner
published it; the delivered bundle + patch under
`download/swiftdl-5-2-checkpoint/` was ALSO lost with the recycled sandbox
(this session searched /home/z and /tmp — nothing survives). Origin sat at
`28a5fd8` (docs-only). Defect confirmed live: no header search field
anywhere, `state.search` writable only from code, the "No results"
empty-state branch dead code. The session was therefore re-implemented per
its documented scope and re-verified end-to-end (not silently skipped).

**Completed:**

1. **Environment recovery:** re-cloned from `origin/main` at `28a5fd8`
   (clean tree, kit ZIPs intact), rebuilt env per SETUP-RUST-ENV.md
   (rustup 1.100.1; 80-deb sysroot, gtk OK/webkit OK). Baseline fully
   green (build 456 ms; 3 contract tests; extension exit 0; cargo
   91/0/11).
2. **The live search field** (header, `.h-search`): input-boundary
   treatment (`--border-2`, the F-08 token decision), the search-btn's
   height/radius idiom, a clear affordance (`×`) appearing only with a
   query, `type="search"` + aria-label stating the matching scope.
   `/` focuses it (palette keeps Ctrl K); Esc in the field clears the
   query (then blurs); the old "Search ⌘K" header pill was REMOVED — one
   search affordance, not two (VLM round-1 Critical, valid kernel).
3. **The matching** (`matchesSearch`): filename, extension (with or
   without the leading dot, exact token), and category — all partial,
   case-insensitive; combined with the active view filter (AND); no
   debounce (small local list). `visible()` now derives from it, so
   counts, grouping headers and the list all agree by construction.
4. **The no-results state:** "No results" + `No downloads match "…"` +
   a Clear search action (its own `.empty-actions` group), and a
   DISTINCT glyph — a slashed magnifier (`searchOff`, new icon in
   util.ts's family) instead of the empty-dashboard download arrow
   (VLM F-08 kernel). Clearing: from the field's ×, from Esc, or from
   the no-results button; a view switch resets the search through the
   same `setSearch` path (field never shows a stale query over an
   unfiltered list — a bug caught and fixed during verification).
5. **Search/selection coherence:** a selected row filtered out of the
   results drops the selection (no orphaned detail panel beside a list
   that no longer contains it — VLM F-04 kernel, fixed + live-verified).
6. **Verification:** build/check green at every round (final build
   622 ms); `node tools/test_extension.cjs` exit 0; `cargo test
   --workspace` 91/0/11 (no Rust file changed).
   `tools/test_download_dialog.cjs` extended with §11 (the search
   contract: field presence + scope aria, clear affordances, the
   matching clauses, view+search combination, no-results state, Esc
   clear, "/" focus, Ctrl K palette, renderHeader field sync, the
   one-affordance rule, the distinct no-results glyph, the
   filtered-out-selection rule). Objective checks: a 49-query
   truthfulness matrix (filename partial/case/extension with and
   without dot/category; every visible row id set == the model's
   expected match set, paired against the mock's `get_state` as ground
   truth) — 49/49 exact; the 2.1 grouping audit re-run on filtered
   views at every query (0 issues); regressions re-run green: 2.2
   action matrix + keyboard focus-reveal, 3.1 fill truthfulness + state
   colors + completed barless, 3.2 metrics truthfulness + address
   disclosure + revealed-copy paint (opacity 1 + inside the fold), 4.1
   composer contract (collapsed default, editable select, values
   persist, bad-SHA-256 auto-expand + focus). 12 captures in
   `qa/session-5-2/` (search-mid/narrowed/category/no-results/clear ×
   light+dark + detail-revealed-copy × light+dark), all PIL-verified
   non-blank; theme persisted via Settings → Save (DECISIONS #9); toasts
   waited out (one recheck-round claim was a capture race on the theme
   toast — refuted after the wait was re-applied). VLM review + recheck:
   round-1 Critical (duplicate affordances) + two Majors (distinct
   no-results glyph, orphaned detail panel) fixed in-session and
   re-verified with fresh captures; every other Major/Minor refuted by
   measurement (completed-row filename 7.20:1 light — the 2.2 decision
   value; failed % is 3.1's frozen state column per DECISIONS #16;
   toolbar gating verified correct; grouping/uniformity claims are
   2.1/2.2 shipped decisions). Final verdict SHIP
   (VLM-RESULTS.md Session 5.2).

**Known issues / deferred:** failed-row mid-word ellipsis and toast
stacking (pre-existing, 10.2); "searchOff" glyph is in-family but its
final form belongs to the 5.1 icon pass (asset-gated); sidebar counts
stay global during a search (defensible, logged for 6.2's empty-state
work); the field's focus ring could be stronger (10.2 polish).

**Risks / blockers:** none. Next session 6.1 needs no assets.

## Session 4.1 — New Download dialog layout & visibility (2026-12-13)

**Scope:** per MASTER-PLAN Phase 4 / PRODUCT-UX-SPEC §6 — the visibility
contract on BOTH New Download surfaces, spacing/hierarchy polish, the
composer-parity decision (DECISIONS.md #6's open question), plus restoring
the lost 3.2-reverify paint fix (see above).

**Completed:**

1. **Environment recovery** (sandbox recycled, working copy gone): re-cloned
   from `origin/main` at `e618b56` (clean; captures + transcripts + kit ZIP
   intact), rebuilt env per SETUP-RUST-ENV.md; baseline fully green (build
   436 ms; 3 contract tests; extension exit 0; cargo 91/0/11).
2. **3.2-reverify restoration** (lost commit d40a157): defect confirmed live
   → fix restored → 4 captures + full regression battery re-verified (all
   green; TEST-RESULTS.md).
3. **Composer parity decision with live evidence (DECISIONS.md #21):** the
   per-download confirm window already satisfies §6 (verified, not rebuilt);
   the composer did NOT — Category was a read-only chip (spec: editable
   selector) and there were no Mirrors/SHA-256 inputs at all. Media/torrent
   URLs divert to the per-download window, but direct typed/pasted URLs never
   do — parity REQUIRED adding the Advanced disclosure to the composer.
4. **Composer changes:** an `Advanced options` disclosure (collapsed by
   default, aria-expanded/aria-controls, values persist across toggle — same
   contract as `#c-adv`) holding exactly Mirrors + SHA-256 inputs with the
   same validation as download.ts (SHA-256 64-hex, mirrors http(s); a blocked
   submit auto-expands the disclosure and focuses the field); an EDITABLE
   Category `<select>` in the chips row (re-classifies, re-targets the save
   folder, updates the tile — unless the folder was hand-picked);
   `submitAdd` now carries `checksum`/`mirrors` in the AddRequest;
   read-only chips state `cursor: default` (VLM #2 kernel). Start/Download
   button: solid kit green, subtle 0-1-2 shadow in the button's own green,
   no texture — on BOTH surfaces (`.btn.primary` + `.d-foot .btn.primary`).
5. **Verification:** build/check/extension green at every round (final build
   478 ms); `cargo test --workspace` 91/0/11 ×2, **no Rust file changed**.
   Objective checks in TEST-RESULTS.md: (a) visibility contract on both
   surfaces live (every always-visible field present by default; ONLY
   Mirrors+SHA-256 in the collapsed Advanced; values persist across
   toggle — both surfaces); (b) `tools/test_download_dialog.cjs` extended
   with composer-parity assertions (§9) + primary-button shadow/texture
   assertions (§10); (c) 2.1 grouping audit, 2.2 action
   matrix/keyboard/focus-carry/truncation, 3.1 bar state-colors +
   reduced-motion round-trip, 3.2 metrics truthfulness + disclosure +
   copy-button paint — all re-run green. 10 captures in `qa/session-4-1/`
   (composer + confirm window × light/dark × collapsed/expanded, min-window
   820×520 expanded, 125% zoom) all PIL-verified non-blank; VLM review in
   both themes — 0 Critical; every Major refuted by measurement (captures
   deliberately taken expanded; chip inset measured 20px == URL inset; the
   "size mismatch" is the mock's random size per probe; the "light canvas"
   around the confirm window is the mock's dev-mode preview banner, not
   production), two real kernels fixed in-session (cursor affordances;
   validation auto-expand — VLM-RESULTS.md Session 4.1).

## Session 4.1 — New Download dialog layout & visibility (2026-12-13)

**Scope:** per MASTER-IMPLEMENTATION-PLAN Phase 4 / PRODUCT-UX-SPEC §6 — the
visibility contract on BOTH New Download surfaces, spacing/hierarchy polish,
the composer-parity decision (DECISIONS.md #6's open question), plus
restoring the lost 3.2-reverify paint fix. Asset-independent — no asset ZIP
required (per ASSET-HANDOFF-AND-GATES.md).

**Completed:**

1. **Environment recovery** (sandbox recycled, working copy gone): re-cloned
   from `origin/main` at `e618b56` (clean; artifacts + kit ZIPs intact),
   rebuilt env per SETUP-RUST-ENV.md; baseline fully green (build 436 ms;
   3 contract tests; extension exit 0; cargo 91/0/11).
2. **3.2-reverify restoration** (the lost `d40a157`): defect confirmed live
   (revealed copy button opacity 0 without hover — 0 glyph pixels in its
   rect; own line below the URL block, bottom edge 0.125px past the panel
   fold) → fix restored (revealed copy paints opacity 1; reveal scroll
   covers the copy line) → re-verified: 4 fresh captures in
   `qa/session-3-2/reverify/` + the full regression battery re-run live,
   all green (TEST-RESULTS.md).
3. **Composer parity decided with live evidence (DECISIONS.md #20):** the
   per-download confirm window already satisfies §6 (verified, not
   rebuilt); the composer did NOT — Category was a read-only chip (spec:
   editable selector) and it had no Mirrors/SHA-256 inputs at all. Since
   direct typed/pasted URLs never pass through download.ts, parity
   REQUIRED adding the Advanced disclosure to the composer.
4. **Composer changes:** `Advanced options` disclosure (collapsed by
   default, aria wiring, values persist across toggle — the same contract
   as `#c-adv`) holding exactly Mirrors + SHA-256, with download.ts's
   validation (SHA-256 64-hex; mirrors http(s); a blocked submit
   auto-expands the disclosure and focuses the field — a hidden input
   cannot take focus); an EDITABLE Category `<select>` in the chips row
   (re-classifies, re-targets the save folder, updates the tile — unless
   the folder was hand-picked); `submitAdd` carries `checksum`/`mirrors`;
   read-only chips state `cursor: default` (VLM kernel). Start/Download
   button: solid kit green with a subtle 0-1-2 shadow in its own green, no
   texture — on BOTH surfaces. Dialog: usable at the app's minimum
   820×520 (expanded fits) and 125% UI scale at 1120×700.
5. **Verification:** build/check/extension green at every round (final
   build 478 ms); cargo 91/0/11 ×2, **no Rust file changed**. Objective
   checks recorded in TEST-RESULTS.md: (a) visibility contract on both
   surfaces live-DOM verified; (b) `tools/test_download_dialog.cjs`
   extended with §9 composer-parity + §10 primary-button assertions; (c)
   the 2.1/2.2/3.1/3.2 regression battery re-run green. 10 captures in
   `qa/session-4-1/` all PIL-verified non-blank; VLM in both themes — 0
   Critical, every Major refuted by measurement or fixed-kernel
   (VLM-RESULTS.md Session 4.1).

## Session 3.1 — Wide progress component (2026-12-12)

**Scope:** make the progress bar the dominant row element per PRODUCT-UX-SPEC
§4.3 — the wide two-line row geometry (DECISIONS.md #5/#16), the state-aware
bar (green + restrained sheen/glow while downloading only; amber/red static;
completed barless static success), indeterminate treatment, the state-colored
%, and the app's first `prefers-reduced-motion` guard. Replace the narrow
right-column mini bar (`.mini` + `.pct`, B-1). Keep everything 2.1/2.2
shipped intact (headers, tile/badge, action pill semantics + keyboard path,
completed quietness, error treatment, truncation; the pill may move — it
gained a reserved gutter). No detail-page work (3.2), no category icons
(5.1), no context-menu behavior (7.1), no notifications/sounds (8/9), no
Rust changes.

**Completed:**

1. **Environment recovery.** Sandbox recycled again (working copy gone).
   Re-cloned from `origin/main`, confirmed HEAD `02fb5e2` = the Session
   2.2 checkpoint with a clean tree, all 7 session-2-2 captures + VLM
   transcripts and both kit ZIPs present, then rebuilt the env per
   SETUP-RUST-ENV.md (npm ci; rustup 1.100.1; 80-deb sysroot, `gtk
   OK`/`webkit OK`). Baseline re-run fully green — identical counts to
   2.2 (TEST-RESULTS.md).
2. **Wide two-line row + state-aware bar** (rationale and final values in
   DECISIONS.md #16): every progress-owing row now renders line 1
   (filename + ext chip + error + state-colored %) over line 2 (metrics)
   with a full-width 4px bar below; completed rows keep the compact 2.2
   form (no bar, no % — corner check = success). The fill is the real
   `downloaded/size` set imperatively (DOM built once per shape so the
   sheen and width transition survive progress ticks); `.mini`/`.pct`
   removed. Downloading: kit green fill + clipped travelling sheen +
   soft accent glow; paused amber static; failed red @.75 static; queued
   faint static. Indeterminate (unknown size): travelling band, no %,
   aria "progress unknown". `role="progressbar"` + aria-valuenow on the
   bar. Segmentation stays in the inspector (evidence in #16).
3. **Reduced-motion guard** (the a11y item pending since 1.1): under
   `prefers-reduced-motion: reduce` the sheen and glow come off the
   downloading fill, the indeterminate band (row bar and the download
   window's segbar) freezes as a dim full track — the static states stay
   clear. Verified by emulating the media in the capture browser (DOM
   reads + both-theme captures).
4. **Verification:** `npm run build` ✓ (525/586 ms), `npm run check` ✓
   (3 contract tests), `tools/test_extension.cjs` ✓ twice, `cargo test
   --workspace` ✓ twice — 91 passed / 0 failed / 11 ignored, identical
   to baseline; **no Rust file changed**. Objective checks (all recorded
   in TEST-RESULTS.md): (a) per-id fill-truthfulness across ticks —
   every bar within rounding of its item's real downloaded/size; (b)
   state color matrix in both themes via computed styles; (c)
   reduced-motion emulation — sheen/glow removed, static clear;
   (d) the 2.1 grouping audit re-run — 0 issues at every capture;
   (e) the 2.2 checks re-run on the new shape — action matrix exact (no
   impossible action), keyboard (focus reveal, Space + guard, Enter,
   both focus carries), long-filename truncation without row widening;
   plus the pill-overlap measurement (the reserved gutter means the
   pill covers zero text nodes — the 2.2 known issue is resolved on bar
   rows). 8 QA captures in `qa/session-3-1/` (main light + dark, hover
   light + dark, reduced-motion light + dark, two row strips), all
   PIL-verified non-blank, toasts waited out, theme persisted via
   Settings → Save. VLM review → recheck → final per
   VLM-VERIFICATION-PROTOCOL.md — **0 Critical/Major confirmed in scope
   after triage**; two real Minor kernels fixed in session (failed-row %
   joins the state column; % parked clear of the pill) and
   recheck-verified; both round-1 Majors refuted by measurement; final
   verdict SHIP (VLM-RESULTS.md Session 3.1).

**Known issues / deferred:** the indeterminate band was verified via a
row-exact DOM probe (the mock always sets a size — not exercised against a
live backend); the fill's width transition stays under reduced motion
(progress change, not decoration — 10.2 may revisit); entrance animations
and the spinner remain unguarded (10.2 both-theme motion pass); error-text
mid-word ellipsis (pre-existing idiom, 10.2); paused "Paused" label sits
in the speed slot (3.2 metrics layout); badge/tile corner polish (5.1).

**Risks / blockers:** none. Next session 3.2 needs no assets.


## Session 3.2 — Metrics & download detail page (2026-12-12)

**Scope:** per MASTER-IMPLEMENTATION-PLAN Phase 3 / Session 3.2 and
PRODUCT-UX-SPEC §5 — the row metrics arrangement (%, downloaded/total,
speed, ETA "without crowding"), the paused state-label placement (3.1's
deferred S5-9), the download detail page metrics + wide bar, and the core
address disclosure. No category icons (5.1), no context-menu behavior
(7.1), no notifications/sounds (8/9), no Rust changes.

**Completed:**

1. **Environment recovery.** Sandbox recycled again; re-cloned from
   `origin/main` at `0ba973a` (3.1 checkpoint + its re-verification record),
   clean tree, artifacts intact; env rebuilt per SETUP-RUST-ENV.md. Baseline
   fully green (91/0/11; build 400 ms).
2. **Row metrics line** (DECISIONS #17): downloading rows show
   downloaded/total · speed · ETA in the 3.1 two-line geometry; ETA renders
   "—" when not computable and speed "Connecting…" while 0 — never
   fabricated. Paused "Paused" and queued "Queued · #n" moved into a
   dedicated `.m-state` metrics slot (same column rhythm across rows; amber
   tint on the paused word). Failed rows now show downloaded/total.
3. **Detail page** (DECISIONS #18): the inspector's Progress section reuses
   the 3.1 wide-bar classes (state colors, sheen/glow downloading-only,
   reduced-motion guard — no second bar design); segmentation rides as
   hairline marks over ONE continuous fill (VLM S6-C1 fix — per-part fills
   read broken); prominent state-colored % (16px/650); unknown values "—".
4. **Address disclosure** (DECISIONS #19, the core requirement): the URL
   is hidden by default on the detail page; a chevron control ("Show/Hide
   address", aria-expanded/aria-controls, title) reveals it as a
   full-width capped block below the control line — wraps safely, keeps
   the existing copy path, moves no other control (grid-column span), no
   window widening; the New Download dialog's address stays visible
   (regression-verified).
5. **Verification:** build/check/extension green at every round;
   `cargo test --workspace` green in 4 post-change runs (91/0/11, no Rust
   changed). Objective checks recorded in TEST-RESULTS.md: metrics
   truthfulness per-id against the mock model; disclosure behavior incl.
   a real 325-char URL wrap test + copy path + dialog regression; 2.1
   grouping audit; 2.2 matrix/keyboard/truncation re-runs; 3.1 fill/state/
   reduced-motion re-runs. 6 PIL-verified captures in `qa/session-3-2/`
   (main + detail hidden/revealed × both themes). VLM five rounds
   (review/recheck/final/final-recheck/signoff) — every Critical/Major
   either fixed + recheck-verified or refuted by measurement; signoff
   **PASS** (VLM-RESULTS.md Session 3.2).

**Known issues / deferred:** the detail panel's scroll fold (rows below
the fold when a long URL is revealed — capped, no shift; 10.2 UX pass);
Location path ellipsis is the pre-existing props idiom; the update banner
weight and other pre-existing observations logged for 10.2.

**Risks / blockers:** none. Next session 4.1 needs no assets.

## Session 0.1 — Audit and baseline (2026-12-11)

**Scope:** git/CI audit, architecture and UI mapping, icon pipeline
identification, baseline screenshots light+dark, pre-change test run,
progress-file scaffolding. No behavior changes (exit gate requires it).

**Completed:**

1. **Git audit.** Clean worktree on `main`, up to date with `origin/main`.
   History: file-type-gate project sessions (SESSION-NOTES.md), the
   UI-refresh project (docs/ui-refresh/…, sessions through "two-tone icons
   for music and programs", release 0.8.0 published), and the kit upload
   `5bb3b1e`. CI (`.github/workflows/ci.yml`): Linux `cargo test
   --workspace` + `cargo build -p swiftdl-app` + the three Node test
   scripts + UI build; macOS `cargo check -p swiftdl-app`.
2. **Architecture map** (details in DECISIONS.md §Architecture map).
3. **Icon pipeline identified.** Original vector: `app/icon.svg` =
   `app/ui/public/logo.svg` — dark rounded square (vertical gradient
   #2e3036→#16171b), four white rounded vertical strokes (two long, two
   short), white downward chevron. Platform exports: `app/src-tauri/icons/`
   (PNG ladder incl. Windows Store Square logos, icon.ico, icon.icns,
   icon.png). Tauri bundle icon list in `tauri.conf.json`. Tray uses the
   same icon via `main.rs` build_tray.
4. **Baseline screenshots** (mock backend via `npm run dev` + headless
   Chromium, viewport 1120×700 = the app's default window): light/dark main
   window, light/dark New Download composer, light/dark Settings →
   General, light command palette, dark context menu on a row. Stored in
   `qa/baseline/`. All verified non-blank via pixel histogram.
5. **Pre-change tests** (all green — see TEST-RESULTS.md): `npm run build`,
   `npm run check` (tsc + filetypes + dialog-contract tests),
   `tools/test_extension.cjs`, `cargo test --workspace` (91 tests: 77 app +
   14 engine; 11 ignored are Windows-specific registry tests).

**Key findings that shape the coming sessions:**

- The repo already contains a *completed* UI-refresh project that
  implemented much of the previous spec (graphite dark/warm light themes,
  green primary, dialog visibility contract, two-tone category icon
  family). SwiftDL+ builds on top of it; the palette is close but not
  identical to the SwiftDL+ kit values (see DECISIONS.md #3).
- The current main-window rows use a narrow (~100 px) progress bar in the
  right-hand metadata column — the kit's "wide, dominant progress bar" is
  Phase 3 work and is the biggest visible delta.
- There are two download-entry UIs: the main-window composer
  (`dlg-add` in main.ts, chips layout) and the per-download "New download"
  window (`download.ts` confirmView, field-row layout). Both must satisfy
  the visibility contract (only Mirrors + SHA-256 collapsed); only
  download.ts is covered by the existing test.
- Notifications today: `notify_on_complete` setting (single toggle) +
  `tauri-plugin-notification` used from `manager.rs` on completion,
  archive-unpack events, link-replacement, and all-finished. No sounds, no
  started/paused/resumed/failed events, no per-event dedup logic, no
  independent sound toggle. Phase 8/9 design must fit this shape.
- No app-crate test currently covers notifications; 11 ignored tests are
  Windows-only (registry/launch-agent).

**Risks / blockers:** none blocking Session 1.1. Sandbox limitations
documented in TEST-RESULTS.md (no display for real Tauri runtime; app-crate
tests need a local sysroot for GTK/WebKit; disk pressure from target/).

## Session 2.2 — Download row layout and interactions (2026-12-12)

**Scope:** refine the download row's file icon, filename, metadata and
state indicators (row-internal only); add hover/focus-revealed row
actions with keyboard access and per-state gating; make completed rows
quieter than active rows while filenames stay legible; keep long
filenames truncating gracefully without widening the row. Resolve the
deferred S3-3 (header aggregate) and S3-6 (failed-row error typography)
plus baseline B-2 (icon tile) and B-3 (hover actions). No progress-bar
geometry/animation (3.1 — the narrow right-column mini bar stays), no
category icon/color restyling (5.1, asset-gated — the existing family
is reused), no detail page (3.2), no context-menu behavior changes
(7.1). Group headers from 2.1 stay exactly as shipped.

**Completed:**

1. **Environment recovery.** Sandbox recycled again (working copy gone).
   Re-cloned from `origin/main`, confirmed HEAD `55aa980` = the Session
   2.1 checkpoint with a clean tree, the 6 session-2-1 captures + VLM
   transcripts and the kit ZIP present, then rebuilt the env per
   SETUP-RUST-ENV.md (npm ci; rustup stable; 80-deb sysroot, `gtk
   OK`/`webkit OK`). Baseline re-run fully green — identical counts to
   2.1 (TEST-RESULTS.md).
2. **Row layout** (rationale and final values in DECISIONS.md #14): every
   row now leads with a 34×34 file-identity tile (existing `.fam`
   category glyph, existing tile idiom — B-2 without new art) with the
   live status glyph on an 18px corner badge; row height 42 → 46px; the
   completed rows' `.cat` color-dot pill was removed as redundant; the
   failed row's error text stepped down to 11.5px/450 with a
   `min(46%, 300px)` cap and a full-text tooltip (S3-6); completed
   filenames step to `--text-2` (7.20:1 light / 5.75:1 dark vs active
   12.09:1 — §4.1 quiet-but-legible); the S3-3 Downloading aggregate
   speed is off the header band (redundant with the sidebar Network
   widget), the Completed total size stays (unique information).
3. **Hover/focus row actions** (B-3): an opaque elevated pill at the
   row's right edge holds three icon-only circular buttons — the state's
   own primary action (Pause / Resume / Retry / Open per state), Show in
   folder, More — every one an existing `act()`/`itemMenu` path, never an
   impossible action (matrix-audited 16/16 rows). Revealed by
   `:hover`/`:focus-within` (plus `.row.sel` on hover-less touch);
   `title` + `aria-label` on every button; keyboard: Space/Enter guard
   against shortcut double-fire (also fixes the pre-existing Clear-button
   double-fire), focus is preserved across button rebuilds and group
   moves; long filenames keep truncating with the full-name tooltip
   without widening the row.
4. **Verification:** `npm run build` ✓ (final 544 ms), `npm run check` ✓
   (3 contract tests), `tools/test_extension.cjs` ✓, `cargo test
   --workspace` ✓ twice — 91 passed / 0 failed / 11 ignored, identical to
   baseline; **no Rust file changed**. Objective checks: the 2.1
   grouping-audit pattern re-run at every capture (0 issues — grouping
   green after the row change), row-state × action matrix (all rows
   exact, no impossible action), keyboard access (focus reveal, Space,
   Enter, guard, focus carry — live key presses), truncation DOM check.
   8 QA captures in `qa/session-2-2/` (main light + dark with all five
   groups — queued re-seeded through the composer, theme persisted via
   Settings → Save, toasts waited out; hover pill on an active row in
   both themes and on a completed row), all PIL-verified non-blank; VLM
   review → recheck → final per VLM-VERIFICATION-PROTOCOL.md — **0
   Critical/Major confirmed in scope after triage**; one real defect
   fixed in session (the pill container, S4-8) and rechecked PASS; two
   capture artifacts (toast, DOM pollution) caught and re-captured
   (VLM-RESULTS.md Session 2.2).

**Known issues / deferred:** hover actions cover the row's
ETA/timestamp while the pointer rests on the row (inherent to the
no-layout-shift overlay; recheck-verified as clean); error text 4.04:1
dark (pre-existing red level); extension chips and queued track contrast
are pre-existing styling (10.2 / 3.1); colored status badges and the
queued glyph stay with the icon phase (S1-9/S3-8/S3-9); toast stacking
(10.2).

**Risks / blockers:** none. Next session 3.1 needs no assets.

## Session 2.1 — Navigation, sections and download grouping (2026-12-12)

**Scope:** make the group headers (Downloading / Queued / Paused / Failed /
Completed — exactly as `main.ts GROUPS` defines them) understated and
subordinate, keep the download rows visually dominant, verify each item sits
inside its status group, preserve filters/counts/categories exactly. No
row-layout work (2.2), no progress-bar geometry (3.1), no category icons
(5.1, asset-gated); grouping logic preserved, not rewritten.

**Completed:**

1. **Environment recovery.** The sandbox had been recycled (working copy
   lost — /home/z is ephemeral). Re-cloned from `origin/main`, confirmed
   HEAD `347568a` = the Session 1.2 Part A checkpoint with a clean tree,
   the 12 session-1-2 captures + VLM transcripts and the kit ZIP present,
   then rebuilt the env per SETUP-RUST-ENV.md (npm ci; rustup stable;
   80-deb sysroot, `gtk OK`/`webkit OK`). Baseline re-run fully green —
   identical counts to 1.2 (TEST-RESULTS.md).
2. **Audit before change.** `GROUPS`/`grouped()` logic reviewed (fixed
   order, per-group sorting, empty groups dropped); rendering is flat —
   a `.ghead` followed by its `.row` siblings inside `#rows`. Pre-change
   live-DOM audit: every row's status (derived from the row's own glyph +
   content, independent of app state) matched the header it sits under and
   every header count equalled its row count — grouping was already
   correct, so no DOM/semantics fix was needed (consistent with the
   Session 0.1 map). Post-change audit re-run green on the final captures,
   including all five groups (queued rows added through the composer).
3. **Group-header restyle** (CSS `styles.css` `.ghead` block + one-line
   markup hook `.gt` in `main.ts`; rationale in DECISIONS.md #13): label
   13px/550/`--text-2` → **11.5px/500/`--muted`** sentence case (measured
   contrast 3.79:1 light / 5.38:1 dark vs filenames at ~12:1, so rows now
   dominate on size, contrast and ink), band 36 → **32px**, header status
   icon 16 → **14px** (color treatment untouched — deferred), count →
   **11px** `--faint` (quiet secondary), trailing aggregate `.gr` kept at
   11px `--muted`. An interim uppercase/600 variant was rejected in VLM
   round 1 for violating "item more prominent in typographic weight" and
   corrected to sentence case before the final captures.
4. **Verification:** `npm run build` ✓ (448 ms), `npm run check` ✓ (3
   contract tests), `tools/test_extension.cjs` ✓, `cargo test --workspace` ✓
   — 91 passed / 0 failed / 11 ignored Windows-only, identical to baseline;
   no Rust file changed. 6 QA captures in `qa/session-2-1/` (main light +
   dark with all five groups, category-filtered view light + dark showing
   its header, two group-header zoom crops), all PIL-verified non-blank;
   VLM review + recheck + final pass per VLM-VERIFICATION-PROTOCOL.md —
   0 confirmed in-scope defects; every "Critical/Major" claim triaged
   against objective evidence and either refuted by measurement or logged
   to its deferred phase (VLM-RESULTS.md Session 2.1). S1-9's group-header
   quietness half is addressed; the colored-status-icon half stays
   deferred.

**Known issues / deferred:** light-theme header label 3.79:1 and count
2.80:1 on the group band (quiet, duplicated info — a11y-logged for the
10.2 pass); `.gr` aggregate speed/size on the header band (relocation is
2.2); failed-row error-text weight (2.2); queued-row glyph design and
header-icon saturation (5.1 icon phase); stacked identical toasts + toast
occlusion (10.2, capture workflow already waits out auto-dismiss).

**Risks / blockers:** none. Next session 2.2 needs no assets.

## Session 1.2 — SwiftDL+ user-facing brand integration (2026-12-12)

**Scope:** Part A (asset-independent, done): relabel every user-facing
"SwiftDL" → "SwiftDL+" on the audited surface map (DECISIONS.md #7),
leaving all internal identifiers, paths, contracts and attribution
untouched. Part B (production icon): asset-gated on Bundle A
(`SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip`), which was NOT present in the
repo root → stopped after Part A per ASSET-HANDOFF-AND-GATES.md §2; no
icon was fabricated or substituted.

**Completed (Part A):**

1. **Label conversion** — 11 files, 62 lines (full inventory in
   DECISIONS.md #11): `index.html` (title, sidebar brand, drop overlay,
   3 breadcrumbs, ~12 Settings strings, About heading, extension-guide
   copy), `download.html` (title + per-download window title bar),
   `main.ts` (delete-dialog ×2, composer idle, file-types summary,
   phone/AI dialogs, update banner), Rust `main.rs` (tray labels +
   tooltip, startup log), `mcp.rs` (serverInfo title/instructions, tool
   descriptions, result + error strings), `media.rs` / `metalink.rs` /
   `extract.rs` / `native_host.rs` (user-facing error strings),
   `remote.html` (web-remote title/brand/copy) + matching `rpc.rs` test
   assertion.
2. **Deliberately kept as "SwiftDL"** (with reasons, TEST-RESULTS.md
   table): tauri.conf productName/window title/bundle description,
   `%LOCALAPPDATA%\SwiftDL\extension`, mock install paths,
   native-messaging manifest + HOST_NAME, Windows registry progids,
   User-Agent + release asset names, `serverInfo.name "swiftdl"`,
   extension/ store listing, site/.github marketing, all comments.
   manager.rs notification titles carry no brand (OS supplies the app
   display name from the bundle).
3. **Verification:** `npm run build` ✓ (432 ms), `npm run check` ✓,
   `tools/test_extension.cjs` ✓, `cargo test --workspace` ✓ — 91 passed /
   0 failed / 11 ignored (identical to baseline; Rust files changed).
   Live-DOM exact-string checks on every converted surface; 12
   PIL-verified screenshots (light+dark × main/composer/Settings
   General/Settings About/palette/download-window); VLM review of all 10
   main captures — every Major claim refuted by objective evidence
   (DOM measurement, git history, pixel analysis), 0 confirmed defects,
   2 pre-existing items deferred to 10.2 (VLM-RESULTS.md Session 1.2).

**Known issues:** the About debug-log description is ellipsized —
pre-existing (measured pre-change 395 > 393 px), not flipped by the +1
char; deferred to Phase 10.2. Toast-bottom/palette-keycap spacing
observations also pre-existing (Phase 10.2 log).

**Risks / blockers:** Part B icon integration blocked on Bundle A upload
(owner action). Next session 2.1 needs no assets.

## Session 1.1 — Design tokens and theme architecture (2026-12-12)

**Scope:** align the semantic theme tokens in `app/ui/src/styles.css` to the
approved SwiftDL+ kit values (light verified, dark shifted), keep the
existing token names/structure, verify every redesigned surface in both
themes, and leave behavior (theme persistence/switching, zoom, engine,
identifiers, row layout, progress bar) untouched.

**Completed:**

1. **Token alignment** (mapping and split rationale in DECISIONS.md #10):
   dark surfaces to the kit graphite ladder — bg `#212121`, sidebar `#262626`,
   panel `#2B2B2B` (content card), elev `#303030` (dialogs/menus/toasts),
   group/input `#252525`, border `#414141`; dark text ramp `#ECECEC /
   #A5A5A5 / #999999 / #777777` (kit primary/secondary + documented AA split
   and kit muted); dark state colors — green `#36A765` (kit downloading
   green), amber `#E9A13A` (kit paused), red kept at the readable
   `#e0605a`; primary button `#287C4D` (kit primary action) in BOTH themes
   with hover `#237347`; light theme verified already matching the kit and
   unchanged except the green family (`#287C4D` family, kit primary). Light
   theme stays warm stone — verified.
2. **Source contract**: every literal hex now lives inside the two token
   blocks. The only exceptions (documented in DECISIONS.md #10): the native
   window-close hover (`#e5484d`/`#fff` platform convention), the
   always-white switch knob, and the select-chevron glyph inside a data-URI
   (mid-gray both themes). `.btn.danger`/`.btn.armed` labels tokenized to
   `--on-accent`.
3. **One VLM-driven in-scope fix**: the search field boundary moved from
   `--border` to the input-boundary token `--border-2` (VLM F-08, see
   VLM-RESULTS.md), matching `.sq-btn.bordered`/`.custom input` usage.
4. **Theme contract test updated** (`tools/test_download_dialog.cjs` §7):
   now asserts the kit palette (graphite ladder, kit greens/amber, warm
   stone light). The old assertions pinned the superseded UI-refresh values
   (DECISIONS.md #3). No other test needed changes.
5. **Verification** (details in TEST-RESULTS.md): `npm run build`,
   `npm run check`, `tools/test_extension.cjs`, `cargo test --workspace`
   (91 passed / 0 failed / 11 ignored Windows-only — identical to baseline;
   no Rust file changed). Objective pixel verification of every captured
   surface against the kit values in both themes (bg/sidebar/panel/elev/
   group/menu/scrim/drop card — all exact). 12 QA screenshots
   (main, composer, Settings, palette, context menu, drop overlay × light/
   dark) + PIL non-blank + VLM review with triage (2 VLM "Critical" claims
   refuted by live-DOM/pixel evidence; 1 finding fixed and rechecked).

**Known issues / a11y log** (recorded, deliberately not fixed here — see
DECISIONS.md #10 and VLM-RESULTS.md): dark `--faint #777777` at 3.16:1 on
panel for the quietest text (counts/placeholders) — mirrors the light
theme's pre-existing faint level (~3.0:1); light `--muted #737B72` (kit
secondary) at ~4.2:1 for 12px metadata (kit-specified value); light amber
`#b9780c` 3.4:1 and reds ~4.0–4.4:1 as small status text (pre-existing);
no `prefers-reduced-motion` guard app-wide yet (Phase 3.1/10.2). Deferred
VLM observations: group-header quietness + colored status icons (2.1),
sparkline area-fill weight (6.1), palette selected-row contrast (10.2),
disabled menu-item contrast (7.1).

**Risks / blockers:** none. Next session 1.2 text labels need no assets;
its icon integration part is asset-gated (Bundle A).

## Remaining work

Per phase table above. The immediate next session is 3.2 (Metrics &
download detail page — asset-independent; see NEXT-SESSION.md; it builds
on this session's row geometry and owns the metrics-line arrangement,
the detail-page metrics layout and the address disclosure). The pending
asset lane: Bundle A `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip` for the
Session 1.2 Part B production icon (plus Phase 5.1 category icons);
Bundle B `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip` for Phase 9.2 sounds.
Asset-independent sessions continue while those are pending.

---

## Session N+1 (2026-12-25, later) — the torrent group manager + Clear list (the owner's second 2026-12-25 lane)

**Mission:** the TORRENT-GROUP-MANAGER-SPEC end to end — a multi-file
magnet treated as one group of downloads (row badge, files modal,
per-file Low/Normal/High + drag order + cap — the uTorrent model:
High files finish first), plus Clear list with no confirmation by
default and a Settings toggle.

**Completed:**

1. **The lane's authority in history first.** The spec was lost with
   the sandbox recycle (a working-tree file, never committed);
   reconstructed faithfully from the kickoff digest's full §-level
   content and committed first (`25de927`), the loss recorded in the
   file itself. The health check before any code: frontend battery
   green, and the Rust environment rebuilt from zero (rustup + the
   sysroot recipe) to re-establish the cargo baseline 155/0/11 +
   16/0/0 — the exact v0.13.9 numbers.
2. **Pure Rust core** (`f41aaef`): the Item fields (manifest + order +
   tier bytes + cap, all Option + serde(default); live-only
   file_progress/selected skip_deserializing), TorrentLayout in
   torrent::Job, the tier-exclusive window() with the stall valve, 9
   unit tests including the inert all-Normal+cap-All v0.13.9 pin and
   the serde back-compat round trip.
3. **The run() wiring + the command** (`5630bf3`): the initial window
   at add_torrent, the 500 ms loop's control arm + window-advance
   check, update_only_files live (the finished-state
   pause→update→unpause cycle from the engine's own comment), the
   §7.2 wanted-set reporting, §7.4 completion, TorrentLive out through
   tick(), set_torrent_files with the validation battery and the
   control channel. commands.rs + main.rs registration only.
4. **The UI** (`63fe07e` + `55e25fe`): api.ts types + the manifest
   handoff from the add window, the Terra Nova mock fixture with the
   tier-exclusive stepper, the row (stack badge, "8 of 10 files" meta,
   the four open paths), the dlg-torrent modal (drag + Alt+arrows,
   tier selects, cap select, live rows, the honest hint, a11y, the
   375px collapse), Clear list no-confirm + the toggle, and
   tools/test_torrent_modal.cjs (51 contract asserts) into npm run
   check.
5. **The QA lane's own find, fixed honestly:** the fixture knob was
   inverted (the group URL booted the plain shape — the first evidence
   read showed cap:null); fixed, evidence re-run, and the
   tier-exclusive advance captured live: the High file alone at boot,
   then the widen to the first three Normal files in drag order.
   qa/torrent-group-1/ PASS on the mock-provable §12 checklist (5
   PIL-verified captures, light + dark + settings + 375px).

**Verification:** npm run check exit 0 (tsc + the three contract
tests), test_extension exit 0, vite build clean, cargo
**166/0/11 + 16/0/0** (baseline +11 app tests: the window battery,
the inert pins, the serde round trip, the wanted-set totals shape).

**Known issues / honest remains:** the live-app QA (pause/resume with
order+priorities intact, a real multi-file magnet through the real
engine — `cargo test -p swiftdl-app live_torrent` remains the on-
demand probe) and the two VLM rounds are the next session's work;
[Unreleased] is open, nothing cut.

**Risks / blockers:** none.

---

## Session N+2 (2026-12-26) — the live-app QA (item A of the finishing session)

**Mission:** the two things the mock cannot prove — pause/resume with
order + priorities intact, and a real multi-file magnet through the real
engine — plus the full app run on the built binary.

**Completed:** the Rust environment rebuilt from zero (rustup 1.101 +
the sysroot recipe), the baseline battery green, then the live proofs:
(1) `live_torrent` re-run PASS (Ubuntu 26.04.1, 48 peers, 798 MB/30s);
(2) a NEW live test `live_torrent_group` committed — the Sintel magnet
(11 files, 9 wanted, High/Low/cap 2/shuffled drag order) through
`run_with_control`: the boot window is the High file alone, a mid-flight
`SetFiles` write swaps the window live through `update_only_files`, the
§7.2 wanted-set totals hold (never `total_bytes`), the pause lands, the
resume re-derives the window from the persisted fields, and §7.4
completion fires at every-wanted-file-done with exactly the wanted
bytes; (3) the built binary under Xvfb — the webkit runtime chain
rebuilt into the sysroot + a posix_spawn/execve LD_PRELOAD shim
(`/home/z/my-project/scripts/webkit-redirect/`) so WebKitNetwork/
WebProcess spawn; the magnet routed to the New download window through
the RPC; a real Item loaded from downloads.json resumed through the
real manager and completed at 14524 wanted bytes; the Clear-list
contract proven live (the item leaves the list, every file stays on
disk). Committed e04ce3a, pushed. Records: DECISIONS #102, TEST-RESULTS
the session table, qa/torrent-group-1/live/ the log.

**Remains (the honest list):** the two VLM rounds over the
qa/torrent-group-1 captures, then the v0.13.10 cut (a release session's
own concern). The webview cannot render in this sandbox (the documented
injected-bundle limit) — the row/modal UI proof remains the vite+mock
QA lane's PASS.

---

## Session N+3 (2026-12-26, later) — the wrap-up: the VLM rounds + the 0.13.10 cut + publish

**Mission:** the finishing session's items B and C, then the close-out.

**Completed:** (1) the two VLM rounds over qa/torrent-group-1 —
round 1's ten claims all refuted (pixel measurement, the model-source
single-value proof, the spec's own §4), round 2's real find (the modal
captures were taken without the modal open — the synthetic click trap)
fixed honestly with the captures retaken via the real mousedown and
`dialog[open]` verified live, round 2b PASS (b779d84); (2) the cut
`142a76b` — cut-0.13.10.py, 13 counted replacements, the fixture to
v0.13.11, battery green both sides, tagged and pushed; (3) the wall
re-tested at the tag (422, twenty tags); (4) the release published
live (draft 497881326 → both extension assets from the tag source →
publish → the public re-download three-way verified, latest →
v0.13.10). **The Windows installer + SHA256SUMS stay pending
out-of-CI** (the #96/#100 recipe, the next session's first leg — the
cross-build chain exceeded this session's step budget; the release body
states it). Records: DECISIONS #103, TEST-RESULTS "Release 0.13.10
published", VLM-RESULTS the rounds, NEXT-SESSION rewritten.

## Session N+4 (2026-12-26, the close-out) — the v0.13.10 Windows installer + SHA256SUMS, the one honest remainder finished

**Mission:** the deferred leg of the 0.13.10 release, exactly as
NEXT-SESSION spelled it.

**Completed:** (1) the sandbox had recycled again — the repo re-cloned
at `425c6ac`, the whole environment rebuilt from the records (the
battery green first: check 51/51, extension exit 0, vite 646 ms with
the identical `main-B0cR5TAw.js`, the 83-deb sysroot + cargo
166/0/12 + 16/0/0); (2) the winbuild chain rebuilt from zero as
`scripts/winbuild/01–07` (LLVM 20.1.8 walked from the trixie pool,
xwin 0.10.0 at the standing pin, the NSISDIR tree with Contrib/, 7z +
the pcstub, the smoke test PASS) with **three new operational finds**
recorded in DECISIONS #104 (rustc's own `-flavor link` vs the wrapper
— now idempotent; the explicit
CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER; the tauri bundler needing
makensis on PATH); (3) the build from the tag's exact source:
**SwiftDL_0.13.10_x64-setup.exe, 7,105,215 B PE32 GUI NSIS, sha256
446435c88f1aff17e7ce1038ba2de6f7258c6644542affd4169c408d580748cd**;
(4) the verify pass at the 0.13.4+ standard — **VERDICT PASS, 90
rows, zero FAIL** (the 3-byte UNK→NSS, 18/18 streams, the HTMLs
DOM-equivalent through the event-stream method, the extension legs,
the literals, harshsinghsv absent); (5) the upload onto the PUBLISHED
release 497881326 (create-or-get; uploads.github.com; installer asset
943867397), then **SHA256SUMS.txt assembled from the API re-downloads
with three-way agreement on every asset and uploaded last** (asset
943868644); (6) the public re-verification — all four assets
unauthenticated HTTP 200 with the identical sha256s, the public sums
matching the public exe, `releases/latest` → v0.13.10 with the full
4-asset set. Records: DECISIONS #104, TEST-RESULTS the close-out
entry, NEXT-SESSION rewritten with the lane fully closed. The
macOS/Linux installers stay pending the twenty-tag wall — the
standing position, unchanged.

## Session N+5 (2026-12-26, the completeness pass) — the owner's "release the latest version, no spec remaining" directive

**Mission:** the owner's "release the latest version, make sure no
spec is remaining and everything is done committed pushed released" —
the #100 idiom, a completeness pass over the live v0.13.10.

**Completed:** (1) the audit — every spec, the 66 QA lane READMEs,
VLM-RESULTS, PROGRESS remains, the repo-root spec zip: nothing open;
the diff v0.13.10..main docs-only, [Unreleased] empty → **no empty
0.13.11 cut** (zero code changes since the tag; an empty cut would
force a padding changelog entry and push a pointless update through
the updater; v0.13.11 stays the pre-set next position for the next
real lane); (2) the wall re-tested fresh — 422, twenty tags,
unchanged (the macOS/Linux installers stay the standing position);
(3) the one real thread closed: the release body's stale future-tense
Windows-installer sentence (the #103 wording, never refreshed after
#104) patched to the #104 truth — the installer built, verified at
the 90-row standard, attached, SHA256SUMS covering the zip/xpi/exe —
and verified live on the public page; (4) the full public
re-verification unauthenticated — all four assets HTTP 200 at the
exact sizes/sha256s, the public SHA256SUMS `sha256sum -c` OK,
`releases/latest` → v0.13.10, `latest/download` live; (5) the sync
verification — local main = origin/main = `21efd9c`, the 52 local
tags identical to the remote's. The battery at the unchanged release
state green through the session (check 51/51, extension exit 0, vite
636 ms with the identical `main-B0cR5TAw.js`, cargo 166/0/12 + 16/0/0,
the env rebuilt from zero). Records: DECISIONS #105, TEST-RESULTS the
completeness-pass table, NEXT-SESSION updated.

## Session N+6 (2026-12-26, the planning session) — the Torrent UX Fixes lane speced

**Mission:** the owner's bug list (two screenshots + one general ask),
speced and planned into a multi-session lane with checkpoints,
regular commits, tests and VLM — then the next-session prompt.

**Completed:** (1) the sandbox recycled again mid-turn — the repo
re-cloned at `0fba25c` (the #105 records on the remote), the push
remote re-set with the owner's token; (2) VLM round 0 over the two
screenshots — every visual claim confirmed (the frozen-ring spinner,
the clueless "Selected —", the native selects, the 4px bar, the gray
Done, no close, the crammed edges, the untitled priority column);
(3) the code study with every defect mapped to its mechanism — the
reduced-motion guard parking the spinner; the magnet's dn/xt/tr never
parsed though available client-side immediately; styledSelect existing
in download.ts but never ported to the main window; **the modal drag
missing the effectAllowed/dropEffect contract the working list drag
sets** (plus the tfBuild replaceChildren rebuild risk mid-gesture);
the 4px tf-bar vs the 8px striped rbar.dl; the untitled "Normal"
column; **the 100% flash = the unknown-size indeterminate band**
(updateBar returns without a width, the indet class paints a
full-width 35% fill that reads as 100% until the size lands); the
max_concurrent setting (default 3) surfaced only in Settings; (4)
the spec written: `TORRENT-UX-FIXES-SPEC.md` — Session A the New
download window + the flash (the essential-status spinner exemption,
the elapsed-seconds counter, the Start button's indeterminate green
sweep with no fake percentage, the magnet details, the
never-wider-than-real flash contract), Session B the modal's visual
lane (the owner's H structure, the shared styledSelect, the
Bandwidth priority header + the Low/Medium/High relabel, the striped
bar with the "678 MB · 10% (67 MB)" label, the Done CTA + the ×
close, the result-oriented copy), Session C the functional lane + the
release (the drag's effect contract + mid-gesture stability + the
owner's live verification, the Maximum simultaneous downloads
dropdown riding max_concurrent, then the v0.13.11 cut + the #103/#104
recipe); the QA lane `qa/ux-fixes-1/` with computed evidence (the
two-frame pixel diff, the fill-width trace) + VLM rounds. The lane
is UI-layer only — no new commands, the engine/RPC/extension
untouched, the inert-until-used invariant pinned. Records: DECISIONS
#106, NEXT-SESSION rewritten with the Session A kickoff.

**Remains (the honest list):** the lane's three implementation
sessions per the spec's §8 checkpoints, starting with Session A.

## Session N+7 (2026-12-26, the implementation session) — the Torrent UX Fixes Session A: the New download window + the flash fix

**Mission:** spec §3 — the four Session A items, the QA lane opened,
the contract asserts grown, VLM round 1, the records, commit + push.

**Completed:** (1) the sandbox had recycled again — re-cloned at
`ec2e1c3` (the #106 spec commit), the push remote re-set with the
owner's token (never committed), the BEFORE battery green at it
(51/51, extension exit 0, the identical `main-B0cR5TAw.js`, cargo
166/0/12 + 16/0/0 after the full env rebuild from zero); (2) §3.1 —
the torrent-wait spinner exempted from the reduced-motion kill (the
WCAG 2.3.3 essential-status exemption, scoped to `.t-wait` alone) +
the elapsed-seconds counter in mediaView's pattern; (3) §3.2 — the
Start button's indeterminate green sweep while probing (the
indet-travel keyframes reused, no percentage ever), solid
green + enabled + focused on resolve, the plain disabled state on
failure; (4) §3.3 — the magnet parsed client-side on arrival (dn →
the interim title, the short hash + the tracker count in the sub-line,
"Resolving…" in the Selected row, "Untitled magnet" when the link
names nothing); (5) §3.4 — the 100% flash killed on all three
surfaces: the full-width unknown-size band retired (replaced with an
explicit zero — an unset width on the block-level fill fills the
track), the reduced-motion guard parking the kept bands at their own
30% instead of full width, the segbar rebuilding its fill on the
indeterminate flip (no band→real transition), the inspector's
`width = ""` reset retired; (6) the QA lane `qa/ux-fixes-1/` opened —
the harness 37/37, PIL 5/5 (the two-frame spinner pixel-diff non-zero
under BOTH media states), the creation-sequence fill-width trace
DOM-measured on the row + the inspector + the window segbar × both
media states (queued+unknown paints 0; first known paint 0%; the
climb exact at 5.08%), VLM round 1 17/17 PASS; (7) the finds of the
run fixed honestly: the hash slice off-by-one (urn:btih: is 9 chars —
the harness caught it) and the Playwright rotating-element stability
trap (clip-based screenshots recorded as the workaround); (8) the
contract asserts 51 → 70; CHANGELOG [Unreleased] opened; the AFTER
battery green (70/70, extension exit 0, `main-B3XYBtZe.js`, cargo
166/0/12 + 16/0/0). Records: DECISIONS #107, TEST-RESULTS the Session
A table, this entry, NEXT-SESSION rewritten for Session B.

**Remains (the honest list):** Session B (§4, the files modal's visual
lane — the owner's H structure, the shared styledSelect, the
Bandwidth priority header + the Low/Medium/High relabel, the striped
8px bar with the "678 MB · 10% (67 MB)" label, the Done CTA + the ×
close, the owner's copy) and Session C (§5, the functional lane — the
drag's effect contract + the max-simultaneous control riding
max_concurrent — then the v0.13.11 release per the #103/#104 recipe).

## Session N+8 (2026-12-26, the second implementation session) — the Torrent UX Fixes Session B: the files modal's visual lane

**Mission:** spec §4 — the owner's H structure rebuild of dlg-torrent,
the shared styledSelect, the header + the relabel, the bar + the label,
the CTA + the close, the copy, the QA lane's modal captures + VLM
round 2, the records, commit + push.

**Completed:** (1) the sandbox had recycled again — re-cloned at
`e6dabbd` (the #107 commit), the push remote re-set with the owner's
token (never committed), the BEFORE battery green at it (70/70, the
extension exit 0, `main-B3XYBtZe.js`, cargo 166/0/12 + 16/0/0 after the
full env rebuild from zero); (2) §4.2 — styledSelect moved verbatim
from download.ts to util.ts (the shared home; a disabled select now
renders a disabled button; the prototype descriptor resolved LAZILY
after the Node-VM harness crash — the battery's own find), serving the
New download window's two selects AND the modal's cap, max-simultaneous
and 8 tier selects — no bare select visible, the native element the
value holder everywhere; the max-simultaneous row renders DISABLED (the
Apply wiring is Session C's §5.2); (3) §4.1 — the card rhythm: 16px
insets (the modal had none), the 6px list gap, the 10px row radius, the
rule, the foot with its own border; (4) §4.3 — the visible "Bandwidth
priority" header (explicitly placed over the tier column after the VLM
round-2 auto-placement find) + the Low/Medium/High relabel (labels only
— the serialized 0/1/2 untouched, recorded in DECISIONS #108) + the
honesty sentence in the header's tooltip; (5) §4.4 — the .rbar.dl
recipe on .tf-bar (8px, the 999px track, the inset shadow, the striped
crawl while downloading, the 3px min fill) + the owner's label format
`350 MB · 26% (91.0 MB)` (0% the total alone, 100% bare — measured
live) + the 375px survival via .tf-name::after attr(data-size); (6)
§4.5 — Done the green primary, the × close (aria-label Close, the
w-btn idiom), both close paths + Esc measured; (7) §4.6 — the owner's
three result-oriented lines replacing the mechanism paragraph; (8) the
QA lane: the ?torrent=seed knob (honest pre-advanced widths: 100% +
mid-climb + 10% side by side), 4 captures PIL-verified, the in-page
evidence JSON, VLM round 2 in THREE passes — the two real finds (the
header auto-placement, the 128px label wrap — every mid-progress
label wrapped to two lines, the size column now minmax(150px, 176px),
re-measured one line) fixed honestly with the captures retaken, the dd
controls moved to the .sq-btn.bordered recipe (--panel + --border-2)
after the reads-as-text finding, the final round 6/6 both themes,
narrow 5/5, dd-open 4/4; (9) the contract asserts 70 → 92 (22 new §4
asserts, 3 stale pre-§4 pins updated in place); CHANGELOG [Unreleased]
gained the modal's Changed line; (10) the AFTER battery green (92/92,
extension exit 0, `main-BKlt5jwR.js`, cargo 166/0/12 + 16/0/0 —
identical counts). Records: DECISIONS #108, TEST-RESULTS the Session B
table, this entry, NEXT-SESSION rewritten for Session C.

**Remains (the honest list):** Session C (§5, the functional lane —
the drag's effectAllowed/dropEffect contract + the mid-gesture rebuild
suppression + the owner's live verification, the max-simultaneous
wiring riding max_concurrent through the settings save path with the
1-5 + Custom + number-field + Apply shape) — then the v0.13.11 release
per the #103/#104 recipe (the full 4-asset set, the publish, the
three-way SHA256SUMS uploaded last).

## Session N+9 (2026-12-26, the third implementation session) — the Torrent UX Fixes Session C: the functional lane + the v0.13.11 release

The lane's last implementation session (spec §5): the drag's effect
contract + the max-simultaneous wiring, then the release. The sandbox
recycled (the third time this lane) — the repo re-cloned, the remote
reset with the owner's token, the Rust env rebuilt from zero per
SETUP-RUST-ENV.md (rustup 1.101.0, the 82-deb sysroot, gtk/webkit/alsa
pkg-config OK, CARGO_PROFILE_DEV_DEBUG=0 the disk-wall recipe).

The work, in order: (1) the BEFORE battery green (92/92, extension
exit 0, `main-BKlt5jwR.js`, cargo 166/0/12 + 16/0/0); (2) **§5.1 the
drag fix** — the PRIMARY leg: the modal's dragstart now sets
`setData(DRAG_MIME, i)` AND `effectAllowed = "move"`, the dragover
sets `preventDefault()` AND `dropEffect = "move"` (line-for-line the
working list drag's pair, main.ts:1789-1805 the reference); the
STABILITY leg: a `tfDragging` flag gates tfBuild's replaceChildren —
mid-gesture the rebuild is deferred (tfPendingBuild), the settle
path (tfSettle, run at the drop/dragend) clears the gesture state and
runs the queued rebuild; live updates keep the in-place tfUpdate path;
Alt+arrows stays, the grip tooltip unchanged; (3) **§5.2 the
max-simultaneous control live** — the dropdown mirrors the standing
setting (options 1–5 + Custom, `state.settings.maxConcurrent` the
source, never a fake default): a direct pick writes through the
existing settings save path (saveSettings — the same set_settings the
Settings → General stepper rides); Custom reveals the number field
(1–10, the stepper's range) + Apply (clamped, Enter wired, the live
region "Now downloading up to N files at the same time"); the completed
item renders the select/field/Apply all disabled (§10.8); the honest
scope held — the app-wide setting surfaced, the fresh-install default
3 untouched; (4) the QA lane: the source-contract asserts + the
synthetic drop sequence (a real DataTransfer on the seeded modal —
order 2,0,3,7,1,6,9,5 → 0,3,7,2,1,6,9,5, exactly one
set_torrent_files intercepted, the DOM matching) + the stability
measurement (a pinned node held through the live tick mid-gesture,
never replaced) + the max-sim round-trip (7 → get_state 7 → the
Settings stepper reads 7 → the reopen sits on Custom) + 3 captures
(custom-open, custom-narrow, completed) + the owner's
live-verification note recorded PENDING; the recorded trap: this
headless chromium's DataTransfer effect fields read `none` outside a
native gesture — the effect lines are pinned by source asserts, the
runtime proof is the drop landing; (5) the contract asserts 92 → 103
(11 new §5 asserts, the one stale §4 placeholder pin updated in
place); CHANGELOG [Unreleased] gained the two functional lines (the
drag Fixed line, the max-simultaneous Added line); (6) the AFTER
battery green (103/103, extension exit 0, `main-s9wqMUJT.js`, cargo
166/0/12 + 16/0/0 — identical counts). Records: DECISIONS #109,
TEST-RESULTS the Session C table, this entry.

**The v0.13.11 release (§5.3) rode the session's end:** release
498448066 published live at the tag — the version strings (workspace
Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
extension/manifest.json, the generated firefox manifest), the
release_json_maps_to_the_update fixture repositioned to v0.13.12
(the app at 0.13.11 below it, the test green in the unchanged
166/0/12 + 16/0/0), CHANGELOG [Unreleased] folded under the dated
[0.13.11] heading with the compare-link pair, the extension zip +
the firefox xpi built from the tag's exact source (git archive
v0.13.11; the xpi through the workflow's own jq transform; both
zips CI-parity WITH tests/ — 47,635 / 47,395 bytes, the v0.13.10
sizes' family), uploaded to the published release and re-downloaded
unauthenticated with the identical sha256s. **The Windows installer +
SHA256SUMS are the honest remainder, per the #103 precedent:** this
pass's apt.llvm.org pool 404'd every package (LLVM 20 unreachable;
the Debian LLVM 19 fallback toolchain compiled through windows.h but
the SDK case-collision fixes consumed the step budget before a clean
cross-build) — the release body states it exactly; the installer
attaches to THIS published release in a follow-up out-of-CI pass.
macOS/Linux installers stay pending the standing wall.

**Remains (the honest list):** the owner's native-gesture verification
(the lane's standing split); the standing wall (the 422 on the
workflow_dispatch — the create-or-get fix lands first when capacity
returns); the macOS/Linux installers pending the same position.

## Session N+10 (2026-12-26, the installer close-out) — the v0.13.11 Windows installer + SHA256SUMS, the one honest remainder finished

The out-of-CI cross-build session per the #104 recipe, from the
v0.13.11 tag's exact source onto the PUBLISHED release 498448066.
The sandbox recycled again (fourth time this lane) — the repo
re-cloned at `118961e`, the remote reset with the owner's token, the
Rust env rebuilt from zero per SETUP-RUST-ENV.md.

The work, in order: (1) the BEFORE battery green (npm check 103/103,
extension exit 0, `main-s9wqMUJT.js`, cargo 166/0/12 + 16/0/0 — the
lane's baseline identical); (2) the pool re-check first — **healed**:
apt.llvm.org's trixie LLVM 20 index answers 85 packages, so LLVM
20.1.8 restored per the original recipe (#109's Debian-19 fallback
retired unused); (3) the winbuild toolchain rebuilt — the wrappers,
xwin 0.10.0 splat with --disable-symlinks, and **the case fixes
BATCHED in one transitive pass** (~170 exact-name copies: every
include ref, quoted and angle, over all file types, matched
case-insensitively — closing the whole class #109 met one include
at a time), plus two NEW traps recorded: the SDK's mixed-case
`.Lib` import libs (lld-link on Linux is case-sensitive — lowercase
copies created) and xwin's real three-dir lib layout; NSISDIR
makensis 3.11 on PATH, 7-Zip 25.01 co-located, the pcstubs under
four appindicator names, the toolchain smoke test PASS (clang-cl
compiled windows.h, lld-link linked a PE32+ x64 GUI exe); (4) the
build from the tag's exact source (git archive v0.13.11 → npm ci →
vite with the dist diff -r-identical → cargo release cross-build
**10m 34s** with **CC_x86_64_pc_windows_msvc at clang-cl** — cc-rs
otherwise rides the host gcc and dies on pthread types — plus
OPENSSL_NO_SSE2_FOR_TESTING → the tauri CLI's NSIS bundle):
**SwiftDL_0.13.11_x64-setup.exe, 7,110,091 bytes PE32 GUI NSIS,
sha256 fecff1b2…f31a2a, unsigned like CI**; (5) 07-verify at the
0.13.4+ standard — **VERDICT PASS, 18 rows zero FAIL**: the 3-byte
UNK→NSS window at 20288177–79, 18/18 codegen streams byte-present,
16/16 hash-paired, both HTML streams DOM-equivalent (1736 + 39
events) with no script injected, the extension legs verified inside
the installer (chromium `diff -r` clean, firefox the build.rs
transform, both manifests 0.13.11), the literals present,
harshsinghsv absent; (6) the upload — release 498448066 resolved
by ID (never a parallel draft), the installer on uploads.github.com
(asset 946975082, GitHub digest = local), the **three-way
SHA256SUMS** (local = API-re-download = GitHub digest, every asset)
uploaded LAST (asset 946977270, 270 B), the release body's pending
paragraph replaced with the completion truth; (7) the public
re-verification — all four assets unauthenticated HTTP 200 at the
exact sizes, `sha256sum -c` OK ×3, the release page clean of the
pending wording, `releases/latest` → v0.13.11 (that check through
the token — the sandbox IP rate-limited on the bare API; the
downloads themselves unauthenticated).

**The v0.13.11 release now carries its full 4-asset set.** Records:
DECISIONS #110, TEST-RESULTS the installer table, this entry,
NEXT-SESSION rewritten.

**Remains (the honest list):** the owner's native-gesture drag
verification (PENDING in qa/ux-fixes-1/README.md until the owner
reports; the pre-spec'd fallback a pointer-based drag, its own
session); the standing wall (the 422 on the workflow_dispatch —
release.yml's create-or-get fix lands first when capacity returns,
and the macOS/Linux installers ride it); nothing else — the lane's
spec §3/§4/§5 and the release are closed.

## Session N+11 (2026-12-26, the owner's report answered) — the six fixes + the v0.13.12 release

The owner ran the real app and reported six things (the bb.png report):
prioritizing works; the active download not visible enough; the chevron
misaligned; the dropdowns hard or impossible to click (max simultaneous /
files-at-a-time); the "__" line next to Bandwidth priority redundant; the
drag dead; the edge spacing still too tight.

The root causes (DECISIONS #111): **three of the six were the same wall,
and none of them could the headless lane have caught** — the dd-menu
appended to document.body painted BEHIND the native dialog's TOP LAYER
(present in the DOM, invisible through the paint; the headless asserts
checked existence, never visibility); the modal rows were HTML5
draggable, so a press on a .dd started a drag gesture and swallowed the
click; and no webview ever delivered the native drop — the Session C
verdict confirmed, the pre-spec'd pointer fallback ridden the same day
(press on the grip, the insertion edges, the release performing the
drop's own single set_torrent_files write with the live-region
announcement; the HTML5 listeners + tfDragIdx retired; Alt+arrows
unchanged). The other three: `.row.downloading` (a 7% accent wash + the
3px left rim, the ONLY tinted state); the default Maximum simultaneous
downloads 1 (settings.rs + the mock + every UI fallback, the
older-settings test pinning Default and the legacy path agree); the
tf-speed placeholder column REMOVED everywhere (the bandwidth header at
column 6 over the dropdowns); the edge spacing widened (the modal 22px,
the rows 20px, the header 20/14px).

The QA lane (qa/owner-report-1, the harness serving the BUILT dist over
http — file:// blocks module scripts, the standing trap): **17/17
measured checks** — the menu inside the dialog within its geometry
aligned under its button, the chevron gap 10px at the right edge, a
pick landing through the guard, the fresh mock reading 1, zero
tf-speed cells + a six-column grid, the pointer reorder
2,0,3,7,1,6,9,5 → 0,3,7,2,1,6,9,5 with the announcement, the three
computed paddings; 4 captures PIL-verified (the dropdown-open capture
shows the menu INSIDE the dialog; the main-list capture sampled the
wash at 81.7% of the row band and the rim at 183/244 green pixels).
The ux-fixes-1 README's native-gesture note ANSWERED.

The contract suite 103 → **119/119** (16 new §6 asserts; the stale
HTML5-drag, 16px-inset, `?? 3` and row-geometry pins retired in
place). The battery green before AND after (extension exit 0,
`main-B_rNzTkR.js`, cargo 166/0/12 + 16/0/0 identical counts; the
disk wall hit and cleared once — the debug artifacts wiped, the
battery re-run green).

**The v0.13.12 release** rode the session's end per §5.3's recipe: the
version strings (workspace, the three swiftdl-* lock blocks,
tauri.conf.json, the extension manifest), the update fixture
repositioned to v0.13.13, CHANGELOG folded under the dated [0.13.12]
heading with the compare-link pair; commit `fc0d986`, tag `v0.13.12`
pushed, **release 498576695 published live** with the report-answering
body; the extension zip + firefox xpi built from the tag's exact
source and uploaded (47,635 / 47,395 B, assets 947241032 / 947241156).
The Windows installer + SHA256SUMS attach through the warm winbuild
chain (the #110 /tmp toolchain survived the recycle).

Records: DECISIONS #111, TEST-RESULTS the Session N+11 table, this
entry, NEXT-SESSION rewritten.

## Session N+12 (2026-12-26, planning) — the owner's second report spec'd

The owner ran the v0.13.12 build live and reported ten items (545f.png
the modal, hjhjhj.png the black rectangle), explicitly: "I don't want
you to implement these in this session, instead plan and spec now,
then give me prompt to implement them in the next session."

The session's deliverable is
**TORRENT-MODAL-SORT-AND-POLISH-SPEC.md** — all ten items, each with
its diagnosis or design, the exact recipe, the QA that proves it, and
the contract pins: the close-bug's P0 diagnosis ladder (stacking is
the prime suspect — `.tf-x` has no z-index under the full-width
`.tf-head` overlay); the × placement/size; the Files-at-a-time
retirement (the wire keeps the cap parameter) + the inline Custom
reveal; the chevron's OPTICAL centering (the symmetric viewBox, the
glyph's 9.5/8.5 asymmetry measured); the pastel tier tints with the
NORMAL rename (values frozen at 0/1/2); **the sorting system** — the
comparator spec'd to the owner's exact examples (S01E01 episodic
dominant, roman numerals File I < File IV < File V1, spelled Greek,
numeric runs, localeCompare text), the per-column three-state handles,
the reset button, and the core design: THE SORT IS A VIEW, the engine
order the authority, a sort click never writes, the drag while sorted
writes the engine order it always wrote; the downloading file's
contrast; the sidebar version; the list height −20%.

**The honest interpretation flags:** the two screenshots could not be
rendered by the model this session — the black rectangle is read as
the same-line Custom anchor and the "container" as the modal's file
list; both readings are pinned in the spec (§0/§11) for the owner to
correct in one line. DECISIONS #112 records the verdicts; the
contract suite's stale-pin retirement list is spec §10 (~119 → ~150).

No code changed this session — the owner's explicit instruction. The
next session's kickoff prompt (with the token, never committed) is
delivered in the reply and saved to download/.

## Session N+13 (2026-12-27, implementation) — the owner's second report implemented, the ten items of the spec

The next session the owner asked for: TORRENT-MODAL-SORT-AND-POLISH-
SPEC.md ridden in its order, the battery green before (119/119,
extension 0, cargo 166/0/12 + 16/0/0 — the env rebuilt from zero) and
after (159/159, extension 0, `main-al8QFpFS.js`, cargo identical).

**The P0 close-bug's ladder, honestly run:** headless FIRST — real
page.clicks on ×, Done and Escape all closed the modal (the headless
engine clean), while elementFromPoint MEASURED the head's full-width
box swallowing the ×'s bottom-left corner. The (a) fix rides
(z-index 2 + the pointer-transparent head — nothing in the head is
interactive), the (b) guard rides (the foot in a form method=dialog,
all three native paths agreeing), and since headless passed while the
owner saw both dead live, the (c) webview trap rides as the
belt-and-braces: close() plus the open=false flip, recorded.

**Two measured finds beyond the spec's own diagnosis:** (1) the main
window's modal dropdowns had NO .dd base CSS — the shared component's
rule stayed download.css-scoped, so the chevron rode the text
BASELINE 2.6px high (the v0.13.12 "gap 10px" check passed on the
padding alone). The base rule moved to styles.css; with the symmetric
viewBoxes the PIL ink centroids land Δ0.30/0.66px against the labels —
the ±1px contract met at every site. (2) the modal's write was being
REJECTED for torrents with unchecked files (the UI wrote the
wanted-only permutation, the manager validates the FULL one) — the
v0.13.12 lane's measured "move" was the local re-append, the toast the
only trace. tfApply now pads to the full permutation; the engine's
window math is unchanged and the QA asserts the padded write.

**The rest of the ten:** the × at 10/12 off the corner, 32px, the
glyph 15px, the head's 44px reservation, its focus ring; Files at a
time RETIRED (the wire keeps the cap parameter — the item's CURRENT
cap rides every write) with Custom revealed INLINE inside the
now-div max row (measured same-line, Enter→Apply intercepted); the
pastel tints — High 10% red, Normal 10% orange, Low grey — PIL-distinct
both themes, AA 10.45–12.09:1 light / 10.36–11.99:1 dark, the Normal
rename with the bytes 0/1/2 FROZEN (an intercepted tier write), the
chips "6 Normal · 1 High · 1 Low", the tier menu carrying the tint
family; **the sorting system — THE SORT IS A VIEW**: compareFiles in
util.ts runs the owner's exact table in Node (12 asserts), the
untouched torrent's default view is the natural filename order (the
new ?torrent=scrambled knob makes it observable), a sort click NEVER
writes (zero set_torrent_files across ↑/↓/size/reset — the invoke
intercepted), one sort at a time, the reset chip only while engaged,
the drag while sorted writing the ENGINE order (the from/to math on
tfOrder, the live region announcing the engine position, the sorted
arrangement preserved, a tier change writing the engine order too);
`.tf-row.dl` with the inset 3px accent edge + the 8% wash (the main
list's idiom, PIL green lift 3.9/4.9 both themes); #brand-ver from
state.version in faded 11px inside the drag region (the mock's
0.9.13 → "0.13.12 (preview)", the update fixture re-based 0.14.0);
the list at min(37vh, 304px) scrolling (340 > 259).

**The QA lane owner-report-2:** 36/36 measured + 8/8 PIL over the
built dist (the http trap), the v0.13.12 lane re-run 17/17. The
stale pins retired in place; the suite 119 → 159. DECISIONS #113 the
verdicts; TEST-RESULTS the table. The two §0 interpretation flags
stand (the black rectangle = the same-line Custom anchor, the
container = the file list) — the owner corrects either in one line;
the mechanisms are pinned regardless. **The v0.13.13 release RODE, the whole §5.3 recipe in the same
session:** the versions + the fixture reposition + the CHANGELOG fold,
commit 9656672, tag v0.13.13, release 498692535 published live with
the ten-items body; the extension assets from the tag's exact source
(47,635 / 47,394 B); the Windows installer through the winbuild chain
REBUILT FROM ZERO — the #109/#110 toolchain and the never-committed
scripts were lost to the sandbox recycle, so scripts/winbuild/01-07
were reconstructed (and COMMITTED this time): LLVM 20.1.8 from
apt.llvm.org's unstable suite (the trixie suite retired — the pool
moved under per-suite roots), the xwin splat + the class-closing case
scan + the CRT intrinsic-header deletions (the _mm_* extern-decl
trap: MSVC's own emmintrin.h declares them extern, clang-cl does not
resolve them — 8 new traps recorded in DECISIONS #114), the
appindicator pcstubs under the probe's real names, the cross-build,
the NSIS bundle — SwiftDL_0.13.13_x64-setup.exe 7,108,375 B PE32 GUI
NSIS, the payload 24,983,552 B (+4,096 — the lineage's exact step);
07-verify RECONSTRUCTED and PASSED 20/20 (the brotli pairing + the
parsed-tag-multiset DOM equivalence both found and pinned); the
installer + the three-way SHA256SUMS uploaded (the sums LAST), the
release body's completion truth patched; the public re-verification
all-200 unauthenticated with sha256sum -c OK ×3 and releases/latest →
v0.13.13. macOS/Linux installers stay pending the tag wall.

## Session N+15 (2026-12-27, implementation) — the owner's progress-bar report fixed, the v0.13.17 release

The owner's two reports, both real, both root-caused to the CSS layer
(the model was already honest — `?flash=trace` proved the fills painted
only real percents): (1) the first blink of a download read 50-60% then
fell to 0 — the 30% indeterminate traveling band painted half-track
"progress" for the whole unknown-size window; retired on every surface
(row, window, inspector, torrent modal), the inspector's sheen/glow
re-scoped :not(.indet), the RM guard's band-parking lines retired with
the bands, the flat band emerald gone. (2) the completed bar reverted
to solid green — done keeps the striped language now, in the measured
muted pair #22774A/#32B371 (2.06:1 vs the run pair's 2.92:1, hue-locked
emerald), static, sheen riding it, both themes, the tf-bar done class
on both the template and live paths. tools/verify-no-flash.js walks
the ?flash=trace timeline against the real sheets — VERDICT PASS, kept
as a standing QA script. The node battery: 15 suites 100%, torrent-modal
170/170; tsc clean; vite green. Release lane: version 0.13.17
everywhere, the missed [0.13.16] CHANGELOG fold restored (its draft's
notes extracted empty — to be patched via the API), release.yml's
create-draft step made create-or-get idempotent (a re-dispatch after
the owner sets SWIFTDL_CRX_KEY_B64 reuses the draft), commit + tag
v0.13.17 pushed.

## Session N+16 (2026-12-27, release close-out) — v0.13.17 PUBLISHED live; the sandbox recycle ridden

The sandbox recycled between sessions: the tree, the /tmp toolchain
AND Rust itself were gone — the remote held everything that mattered
(commit 2321f7c, tag v0.13.17, the draft with its five
extension-family assets). The owner re-affirmed the token is
full-access; the Release dispatch still 422s "Actions has been
disabled" (the fork's UI-only gate — the API's enabled:true and the
204 PUTs don't clear it; the owner's Settings→Actions flip remains
the one manual step), so the release shipped the project's own #114
way: the winbuild chain REBUILT FROM ZERO in-sandbox — 01 LLVM
20.1.8 from the unstable suite, 02 the xwin CRT splat (128 .lib +
1498 header case-copies), 03 the wrappers + NSIS 3.11 + 7-Zip 25.01
with the SMOKE-PASS — then 06 the v0.13.17 cross-build (npm ci + vite
main-Df-I5upo.js, tauri NSIS at CARGO_BUILD_JOBS=1) and 07-verify:
**SwiftDL_0.13.17_x64-setup.exe 7,112,622 B, PE32 GUI NSIS; payload
24,985,088 B (+1,536 over 0.13.13's lineage step); VERDICT PASS
20/20** (the two 0.13.13-era hardcoded sizes in the verify rows lifted
to this build's own — the exact-size row is per-release now, the
payload row pinned 24,985,088). The draft finished — installer +
SHA256SUMS.txt uploaded, **published live**:
github.com/assadigit/swiftdl/releases/tag/v0.13.17, releases/latest →
v0.13.17, seven assets, the unauthenticated download run and
sha256sum -c 6/6 OK over the public bytes. The two owner reports are
shipped: the fake-progress blink retired (unknown size paints nothing,
a download begins at 0) and the completed bar keeps the muted stripes
(#22774A/#32B371), never a solid fill.

## Session N+17 (2026-12-27, the gate opens) — five CI bugs fixed; the release rides CI green

The owner flipped Settings → Actions and the first-ever dispatch went
through. Four Release runs + one CI run exposed five latent bugs
(DECISIONS #116): the crx3 bare filename, the reversed deb files map,
crx3's PEM-bytes API, the ARM64 rename's re-run collision, and the
retired macos-14 label. Fixed across 8d2eb07, ff5ac31, 78c5ba2,
2589a0d, 8585f87 — the tag v0.13.17 tracked the fix commits (its
delta is CI-config and docs only, no app behavior). The CI matrix now
ships what the sandbox never could: deb/AppImage/rpm (ubuntu green
twice), the x64 and arm64 MSI pair, the ARM64 installer rename clean,
and — pending run 5's macos-latest leg — the universal dmg. The
release now carries 13 assets; SHA256SUMS.txt was regenerated by hand
over the current 12 (CI's per-run rebuilds had stale'd my earlier
sums). The one stale-side find: update::tests hardcoded v0.13.14 as
"newer" — version-proofed at 8585f87. Run 5 (52114893876) carries
every fix; its checksums job will write the final SHA256SUMS itself
(clobbering my hand-uploaded one — by design).

Session N+17 addendum (the wrap-up sweep): the CI test job caught a
SIXTH latent bug — browser.rs's two Linux-lane tests mutated HOME on
parallel cargo threads; run 52115039699 caught the race live and
b73f714 added the shared static Mutex (CI test green on it). The
Session N+17 spec-compliance sweep (two read-only audits over all 12
spec docs) verified everything implemented or owner-superseded
recorded in DECISIONS — exactly ONE real code gap: the roman numeral
map skipped its pure tens (x/xx/xxx), so "File X" sorted as text;
fixed in 8330038. Specs are now zeroed out. Still pending: the macOS
dmg (four capacity cancels at exactly 15:01 — account-level runner
starvation; rerun attempt 2 fired at session end) and the checksums
job that needs it for the final SHA256SUMS.

## Session N+18 (2026-12-27, the dmg verdict) — capacity-blocked; the release verified complete without it

The sandbox recycled again — the tree was re-cloned from the remote
(the token still authenticates; the checkout at 750cb9b was intact).
The verdict session: Release run 52114893876 attempt 2 watched live —
all five other legs green, the macOS leg queued 13:57:14 and
auto-cancelled 14:12:14. The signature DECODED: "15:01" is not a time
of day, it's the QUEUE DURATION — GitHub abandons a queued macOS job
after exactly 15:00–15:01 (attempt 1: 13:22:27→13:37:27, 15:00 flat;
attempt 2: 13:57:14→14:12:14, 15:00 flat). CI's own macOS leg on
8330038 (run 52118940296) cancelled the same way
(13:56:27→14:11:27). Per the hand-off, failed jobs were re-run ONCE
(attempt 3 / attempt 2, both fired 14:14:36–37): BOTH legs cancelled
again to the second (14:14:36→14:29:37 and 14:14:37→14:29:37,
15m00–01s each) — EIGHT consecutive capacity cancels across five
runs, all in the 15:00-queued window, none ever provisioning a
runner. Not code: the workflow has no timeout/concurrency rules, and
the same account ran CI's macOS job green in 3m14s earlier (before
the pool starved). The one-retry budget is spent; per the hand-off,
NO further retries — the dmg is CAPACITY-BLOCKED, shippable only at
a quiet hour (early UTC morning) or when GitHub's macOS runner queue
clears.

The release was verified complete without it: releases/latest →
v0.13.17, 13 assets; the 12 public assets downloaded FRESH from the
live release and sha256sum -c **12/12 OK** against the release's own
SHA256SUMS.txt (the interim hand-uploaded one at 13:58:16 — correct
over exactly those 12; the checksums job never got to run because
its needs-chain ends at the cancelled macOS leg). The CI matrix's
contribution all landed: deb/AppImage/rpm sizes match the run's
ubuntu leg, both MSI legs and the ARM64 installer rename clean. CI on
8330038: the test job is green (the HOME-race lock and the version-
proofed update test both hold); its macOS leg is the same capacity
cancel — the roman fix itself is fully verified by the test lane.

Unchanged, still owner calls: the two v0.9.x drafts (485661951,
484748934, both 12 assets) and the Edge store ID constants swap
(EDGE_STORE_PUBLISHED) — both confirmed still in place this session.

Session N+18 wrap-up sweep (the owner's "anything remaining?" pass):
one final audit over everything but the dmg, and the answer is NO —
with one honest gap found and fixed on the spot. Verified this
sweep: the tag pointer (v0.13.17 → 8585f87 = the built sha; the
tag delta is release.yml + update.rs test-proofing + tauri.conf
version + docs + 07-verify rows — no app behavior); the roman fix
8330038 on main (one file, 4+/1−) with CI's test job green on it;
the HOME-race Mutex b73f714 in the post-tag lineage (both ride the
next tag by design, the N+17 record's own statement); the update
feed (swiftdl-updates.xml → 0.13.17, the crx URL correct, verified
from the fresh N+18 download); the 12 spec docs zeroed (N+17 sweep,
unchanged since); verify-no-flash.js PASS at HEAD (re-run this
sweep: begins at 0, done keeps the muted #22774A/#32B371 stripes,
static); the tracker clean (issue #1 closed, 0 open issues, 0 open
PRs); the qa/ux-fixes-1 PENDING markers read as history — the
owner's live checkpoint answered them, the pointer-drag fallback
shipped the same day (N+11, DECISIONS #111), and "the pointer drag
stays THE drag" heads the standing traps. Pages was never enabled —
no deploy task ever existed. THE GAP: the release body's Install
section promised a macOS dmg the release doesn't carry — patched
per the project's honest-body precedent (the 0.13.10/0.13.11 way:
the body states the pending truth): the macOS line now reads
"pending — the universal .dmg build is queued (GitHub macOS runner
capacity); it will be attached when a runner frees up." The queue
now lives in docs/swiftdl-plus/BACKLOG.md (B1 the dmg retry recipe,
B2/B3 the two owner calls, B4 the next-tag ride-alongs + optional
branch hygiene) — NEXT-SESSION.md thinned to point at it. The
dmg work item is CLOSED OUT as deferred; the session ends with
v0.13.17 published, verified, and honestly described.
