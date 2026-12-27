# NEXT SESSION — the checkpoint after v0.13.17 ships live

The owner's two 2026-12-27 progress-bar reports are FIXED and
**v0.13.17 is PUBLISHED** (Session N+15/N+16, DECISIONS #115, commit
2321f7c): the fake-progress blink (the retired 30% indeterminate
traveling band — an unknown size paints nothing now, a download always
begins at 0; `tools/verify-no-flash.js` PASS) and the completed bar
keeps the muted striped pair #22774A/#32B371, never a solid fill.
The release went out the #114 way — the winbuild chain rebuilt from
zero in-sandbox, installer 07-verify 20/20, published at
github.com/assadigit/swiftdl/releases/tag/v0.13.17 with seven assets,
sha256sum -c 6/6 OK over the public bytes.

## First five minutes

1. Re-clone https://github.com/assadigit/swiftdl.git at main's tip
   (the sandbox recycles between sessions; the tree, /tmp and Rust do
   not survive it — the remote is the source of truth), set the
   remote with the owner's token (in the kickoff prompt; never
   committed). `cd app && npm install && npm run check`, then from
   the repo root `node tools/test_download_dialog.cjs`, `node
   tools/test_torrent_modal.cjs`, `node tools/test_extension.cjs`,
   `node tools/test_filetypes.cjs`, `node tools/test_browser_offer.cjs`
   (all green today: 15 suites, torrent-modal 170/170), `node
   tools/verify-no-flash.js` (VERDICT PASS), `cd app/ui && npx tsc
   --noEmit && npm run build`. Rust per SETUP-RUST-ENV.md only when
   the engine lane is touched.

2. Confirm the release state: releases/latest → v0.13.17, seven
   assets, the tag's commit 2321f7c.

## The one standing blocker (the owner's manual step, not code)

GitHub Actions is DISABLED on this fork at a level the API cannot
clear: `actions/permissions` reads enabled:true and the PUT returns
204, but every dispatch 422s "Actions has been disabled for this
repository" — the fork's UI-only gate. The owner must flip it once in
the browser: **repo → Settings → Actions → General → Actions
permissions → Allow all actions → Save.** After that, dispatch
`.github/workflows/release.yml` with tag v0.13.17: its create-draft
step is create-or-get idempotent (it finds the PUBLISHED release by
tag and only refreshes the body — safe), and the CI matrix can add
the macOS/Linux installers this sandbox cannot build. If the owner
already flipped it, verify the run goes green and close the item.

## If the owner reports live-verify findings on the two fixes

The QA lane is deterministic and headless-safe: serve the BUILT dist
over http (file:// blocks module scripts) with `?flash=trace` — the
creation-sequence fixture walks born-queued → downloading-unknown →
size-lands-at-~1% → 26MB/512MB, and the fill width at every step
must be 0 → 0 → 0.20% → 5.08% (DOM-measure the `.r-bar i` width;
`tools/verify-no-flash.js` pins the CSS side). The done-state:
`.dlw .segbar.done i` / `.tf-bar.done i` carry the muted pair,
computed style shows the repeating-linear-gradient and animation:
none. The inspector's 4px `.ins-bar.done` is deliberately flat — the
frozen 3.1 non-goal (see the styles.css comment) — do not "fix" it
unless the owner asks.

## Housekeeping the next session may ride

- The two old v0.9.x drafts (release ids 485661951, 484748934) sit in
  the releases list; ask the owner whether to publish or delete them.
- The 07-verify exact-size row is per-release now (7,112,622 B at
  0.13.17; lift it at the next tag — or derive it from the built
  artifact instead of hardcoding).
- The `?store=edge` mock knob and the whole browser-connect sprint
  shipped in 0.13.16; the Edge listing's real ID from the live store
  remains a constants swap when the owner publishes it.

## The standing traps (all hold)

The top-layer trap (menus home inside dialog[open]); draggable
ancestors swallow clicks; the label-activation trap; the
mousedown-stopPropagation guards; the pointer drag stays THE drag; the
full-permutation write (tfApply pads the wanted-only order — never
send the partial view order to set_torrent_files); the .dd base rule
lives in styles.css (keep it in step with download.css's); serve the
dist over http; elementFromPoint over assumption; SETUP-RUST-ENV.md;
CARGO_PROFILE_DEV_DEBUG=0 (the disk wall — watch df); uploads ride
uploads.github.com; resolve the existing release by tag, never POST a
parallel draft; a magnet's dn= is untrusted; the winbuild chain is
committed (scripts/winbuild/01-07) but the /tmp toolchain recycles
per session — re-run 01/02/03 then 06/06c, retarget the verify at the
new version (the installer name, the payload size row, the dist's
main-*.js pin), and verify before any upload; SHA256SUMS written from
the downloaded-back assets, uploaded last; the unauthenticated
re-verification closes every release; macOS/Linux installers stay
pending the owner's Actions flip; the anonymous GitHub API from this
sandbox is often IP-rate-limited — authenticate the checks.
