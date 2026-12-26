# NEXT SESSION — the lane closed, the release whole

The Torrent UX Fixes lane is DONE end to end (Sessions A + B + C,
spec §3/§4/§5, every contract battery-proven, the QA lane PASS), and
the v0.13.11 release is WHOLE: release 498448066 carries its full
4-asset set — the extension zip + firefox xpi (Session C's end), the
Windows installer + SHA256SUMS (Session N+10's close-out, #110),
all re-verified unauthenticated, the release body's completion truth
in place. main = origin/main = the records commit, tree clean,
battery 103/103 + 166/0/12 + 16/0/0.

## What rides next, in order

1. **First five minutes**: re-clone from
   https://github.com/assadigit/swiftdl.git at the lane's final
   commit, set the remote with the owner's token (supplied in the
   kickoff; never committed). Read DECISIONS #110 (the installer
   close-out — this session's two new winbuild traps live there),
   PROGRESS's Session N+10 entry, TEST-RESULTS's release + installer
   tables. Health: `cd app && npm install && npm run check`
   (103/103), `node ../tools/test_extension.cjs` (repo root),
   `npm run build`; Rust per SETUP-RUST-ENV.md then
   CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace (166/0/12 +
   16/0/0).

2. **The standing wall — release.yml's create-or-get fix — is the
   capacity-gated FIRST-MOVER** (unchanged position): the
   workflow_dispatch 422s on every tag (twenty tags now) because the
   release job POSTs a fresh draft where the run's re-drive finds one
   already live; the fix is resolve-or-create (GET by tag → use it,
   else POST), the same discipline the out-of-CI passes apply
   manually at the REST layer (#104/#110's (e) legs). Until capacity
   returns, the macOS/Linux installers stay honestly pending it —
   and when it lands, they ride CI the way Windows rides CI.

3. **The owner's standing verifications**: the native-gesture drag
   check in the real app (the qa/ux-fixes-1/README.md note stays
   PENDING until the owner reports — if the contract lines still
   leave it dead, the pre-spec'd fallback is a pointer-based drag,
   its own session); the live-app probe leg of Session A (as
   before).

## The standing traps (all hold)

SETUP-RUST-ENV.md for cargo; CARGO_PROFILE_DEV_DEBUG=0 (the disk
wall); the tauri CLI takes build directly; asset uploads ride
uploads.github.com; resolve the existing release, never POST a
parallel draft; the wall is account-level (422, twenty tags); the
webview cannot render in this sandbox (the QA rides vite+mock +
measurement); the modal row handlers listen on mousedown; the mock's
knobs (?torrent=seed, ?queue=review for the completed state,
?flash=trace, ?slow); a magnet's dn= is untrusted text (property
assignments only); styledSelect keeps the native select as the value
holder (the lazy prototype descriptor — util.ts loads in the
Node-VM harness); the serialized tier bytes 0/1/2 UNTOUCHED (labels
only); **the winbuild traps of #109 + #110** (the pool can 404
again — Debian clang-19/lld-19 is the proven fallback; the xwin
splat rides --disable-symlinks with the case fixes BATCHED in one
transitive pass, ~170 copies, both quoted and angle includes; the
SDK's mixed-case .Lib files need lowercase copies for lld-link;
xwin's real lib layout is the three dirs; CC_x86_64_pc_windows_msvc
must point at clang-cl for aws-lc-sys; NSISDIR + makensis on PATH;
the npx subshell needs the cargo env re-sourced).
