# Toolbar Refinement — Test Evidence (Session 01 baseline)

Environment: sandbox Linux, Node v24.23.0 / npm 11.21.3, Rust stable via
rustup, GTK/WebKit sysroot per `docs/swiftdl-plus/SETUP-RUST-ENV.md`
(`CARGO_PROFILE_DEV_DEBUG=0`). HEAD at run time: `855d11a` (main).

## UI contract tests

```
cd app && npm run check        # = tsc --noEmit + 4 contract suites
```

- exit 0
- type-check: clean (no errors)
- `tools/test_filetypes.cjs` + `test_download_dialog.cjs` + `test_torrent_modal.cjs`: **170/170 contract asserts pass**
- `tools/test_browser_offer.cjs`: "Browser-connect dialog + offer contract holds"

## UI build

```
cd app && npm run build        # tsc --noEmit && vite build -> app/dist
```

- exit 0; `vite v7.1.12` built in **769 ms**; outputs `app/dist/index.html`
  (47.92 kB) + assets (CSS/JS) as listed by Vite.

## Rust workspace tests

```
. "$HOME/.cargo/env"
export PKG_CONFIG_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig:/usr/lib/x86_64-linux-gnu/pkgconfig
export LD_LIBRARY_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu
export CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_RUSTFLAGS="-L /tmp/sysroot/usr/lib/x86_64-linux-gnu"
export CARGO_INCREMENTAL=0 CARGO_PROFILE_DEV_DEBUG=0
cargo test --workspace
```

- **exit code 0**
- `swiftdl-app`: 174 passed / 0 failed / 12 ignored (186 tests, 0.39 s)
- `swiftdl-cli`: 0 tests
- `swiftdl-engine`: 16 passed / 0 failed (0.55 s) + 0 doc-tests
- **Total: 190 passed / 0 failed / 12 ignored**
- Full log: `qa/cargo-test-baseline.log`; summary lines: `qa/test-summary.txt`.
- Disk after run: 51% used (4.7 GB free).

## Baseline captures

8/8 screenshots in `qa/baseline/` (1600×1000 & 1100×850 × light & dark ×
populated & `?queue=idle`), Playwright Chromium over the built `app/dist`
(mock backend auto-installed; theme driven by emulated `prefers-color-scheme`
because mock settings default `theme:"system"`). PIL verification: non-blank,
theme polarity by mean luminance (light ≈ 238-245, dark ≈ 44-47). Capture
parameters: `qa/baseline/capture-log.json`; capture script:
`scripts/baseline_screens.py` (outside the repo, sandbox tooling).

## VLM runs (real model, `z-ai vision` — GLM vision)

- Concept geometry study: `qa/vlm/vlm-approved-concept.json`
- Asset verification (atlases, toolbar atlas, actual PNG contact sheet):
  `qa/vlm/vlm-atlas-light.json`, `vlm-atlas-dark.json`, `vlm-tbatlas.json`,
  `vlm-contact.json`
- Baseline gap analysis: `qa/vlm/vlm-baseline-light.json` (light vs
  APPROVED-POPULATED-LIGHT), `qa/vlm/vlm-baseline-dark.json` (dark vs dark
  component board) — findings summarized in `VLM-REVIEW-SESSION-01.md`.
