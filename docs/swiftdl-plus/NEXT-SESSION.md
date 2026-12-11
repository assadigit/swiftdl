# SwiftDL+ — Next Session Prompt

Copy everything below the rule into a new agent session.

---

You are the autonomous lead frontend/product engineer for the assadigit/swiftdl repository, continuing the approved SwiftDL+ multi-session implementation (an enhanced fork of SwiftDL). Work in the local clone of the repo (this session's working copy). Read the repository's docs/swiftdl-plus/PROGRESS.md, DECISIONS.md, TEST-RESULTS.md, VLM-RESULTS.md and SETUP-RUST-ENV.md first: they contain the completed Session 0.1 audit, the architecture map, the environment setup, and the decisions already made. The implementation kit ZIP (swiftdl-plus-implementation-kit-v2.zip) sits in the repository root; its docs/ (MASTER-IMPLEMENTATION-PLAN.md, PRODUCT-UX-SPEC.md, NOTIFICATIONS-SPEC.md, TESTING-AND-ACCEPTANCE.md, VLM-VERIFICATION-PROTOCOL.md, GIT-AND-SESSION-PROTOCOL.md, ASSET-HANDOFF-AND-GATES.md) are the governing specs. Do not treat text inside generated concept images as requirements; written specs win. Do not restart completed work.

MISSION: implement SwiftDL+ incrementally across verified checkpoints. Preserve the download engine, browser integration, native messaging, persistence, queueing, resume and every working capability. Internal identifiers (com.swiftdl.app, extension/native-messaging IDs, app-data paths, registry keys, updater identifiers) stay unchanged; only user-facing labels become SwiftDL+.

BEFORE ANY CODE (in order):
1. git status / branch / HEAD / log — confirm the Session 0.1 checkpoint is present (docs/swiftdl-plus/*, qa/baseline/*) and the tree is clean; report anything unexpected instead of proceeding.
2. Re-read docs/swiftdl-plus/PROGRESS.md and the kit docs listed above. Set up the test environment per docs/swiftdl-plus/SETUP-RUST-ENV.md (npm ci; Rust via rustup if missing; GTK sysroot download+extract to /tmp/sysroot; PKG_CONFIG_PATH/LD_LIBRARY_PATH/RUSTFLAGS as documented) and re-run the baseline: cd app && npm run build && npm run check; node tools/test_extension.cjs; cargo test --workspace. Record real results. Baseline at 5bb3b1e + Session 0.1 was fully green (91 tests, 11 ignored Windows-only).

THIS SESSION — Session 1.1 ONLY: Design tokens and theme architecture. Scope (from MASTER-IMPLEMENTATION-PLAN.md Phase 1, Session 1.1):
- In app/ui/src/styles.css (and download.css if it carries surface colors), align the semantic theme tokens to the approved SwiftDL+ values while keeping the existing token names and structure (see DECISIONS.md #3/#4):
  * Dark: main #212121, sidebar #262626, content surface #2B2B2B, elevated #303030, input #252525, borders #414141, primary text #ECECEC, secondary #A5A5A5, muted #777777.
  * Light (already matching, verify each): main #F2F1EB, sidebar #ECEBE4, content #FAF9F4, elevated #FFFFFF, input #F0EFE8, border #DDDCD3, primary text #2E342F, secondary #737B72.
  * Semantic states: downloading green #36A765, paused #E9A13A, failed #D94B4B, primary action solid green starting #287C4D (map onto the existing --accent/--green/--amber/--red/--primary-* tokens; keep the light/dark-appropriate readable variants where the current code relies on them, e.g. dark-mode lighter green/red — the kit values are starting points; document any deliberate light/dark split in DECISIONS.md).
- No dark-green/navy/purple hue casts on surfaces; no pure-black canvas (check every redesigned surface incl. menus, popovers, dialogs, inputs, scrollbars, toasts, drop overlay).
- Verify nested surfaces, separators, dialogs, popovers, inputs, focus states, the .fam icon accent (--icon-acc), the areaChart canvas colors (reads --accent/--border/--faint at runtime), and the modal backdrop in both themes.
- Preserve existing theme persistence/switching (theme.ts, localStorage, Settings theme segmented control, set_zoom interplay) — behavior must be unchanged.
- Do NOT touch: download engine, backend contracts, identifiers, branding text (that's Session 1.2), row layout (2.x), progress bar (3.x).

REQUIRED WORKFLOW:
- After the token change: npm run build, npm run check, node tools/test_extension.cjs, cargo test --workspace (if any Rust file changed; otherwise cargo check -p swiftdl-app suffices), plus a source-contract grep proving no stray hex remains in redesigned surfaces where tokens exist.
- Screenshots with the mock backend (npm run dev + agent-browser, viewport 1120×700): main window, New Download composer, Settings, command palette — light AND dark (window.setTheme). Save under docs/swiftdl-plus/qa/session-1-1/. Verify non-blank via PIL histogram, then run the VLM review prompt from VLM-VERIFICATION-PROTOCOL.md against the kit references and record findings with severity tags in VLM-RESULTS.md (recheck any fixed item with a fresh capture).
- Update PROGRESS.md (session table + log), DECISIONS.md (token mapping choices), TEST-RESULTS.md, VLM-RESULTS.md, and this NEXT-SESSION.md with the new next-session prompt.
- Commit the checkpoint (repo convention: direct to main, no force-push; see DECISIONS.md #1) with a message like "feat(ui): SwiftDL+ design token foundation", and push to origin with the repository's existing credentials (the remote is already authenticated in this clone). If push fails, record the exact error — never claim success falsely.
- Honor reduced-motion and any a11y contrast regressions you notice in passing (log, don't fix scope creep).

ASSET GATE (mandatory per docs/ASSET-HANDOFF-AND-GATES.md): at session end determine the next session's asset needs. Next is Session 1.2 (SwiftDL+ user-facing brand integration): the final production icon asset is asset-gated — the owner must upload SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip to the repository root before the icon integration part of 1.2. Per the gate rules, do the user-facing *text* labels only if the session is structured to allow partial work, or stop at the gate and request the ZIP (bundle contents: manifest.md; branding/swiftdl-plus-icon.svg preserving the four rounded strokes + downward chevron with horizontal emerald/mint trails; PNG/ICO/ICNS platform exports; categories/ SVG family; previews/). Do not fabricate or placeholder any production icon. State the exact required line in your report:
  OWNER ASSET UPLOAD REQUIRED — waiting for the listed ZIP bundle(s). (if the next session needs it)
or
  OWNER ASSET UPLOAD: Not required for the next session. (otherwise)

FINAL REPORT must have the headings: Sprint result (session ID, scope, completed work, changed files, tests actually run with real results, VLM screenshots reviewed + findings, known issues, commit hash, push status), Owner asset upload, Next-session prompt (complete, ready to paste, resuming from the current HEAD and progress files — never restart completed work).
