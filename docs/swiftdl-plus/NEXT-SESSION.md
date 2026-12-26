# NEXT SESSION — the Torrent UX Fixes close-out + the installer remainder

The lane is DONE (A + B + C, spec §3/§4/§5): every contract
battery-proven, the QA lane PASS, the v0.13.11 release published
(release 498448066 at the tag — the extension assets live and
re-verified unauthenticated).

## The mission, in order

1. **First five minutes**: re-clone from
   https://github.com/assadigit/swiftdl.git at the lane's final
   commit (the v0.13.11 tag + the records commit), set the remote
   with the owner's token (supplied in the kickoff; never committed).
   Read TORRENT-UX-FIXES-SPEC.md §5, DECISIONS #109 (the Session C
   record + the release's own record), PROGRESS's Session N+9 entry,
   TEST-RESULTS's Session C + release tables, qa/ux-fixes-1/README
   (the lane verdict). Health: `cd app && npm install && npm run
   check` (103/103), `node ../tools/test_extension.cjs` (repo
   root), `npm run build`; Rust per SETUP-RUST-ENV.md then
   CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace (166/0/12 +
   16/0/0).

2. **The Windows installer + SHA256SUMS remainder (the primary
   mission)**: the out-of-CI cross-build per the #96/#100/#104
   recipe from the v0.13.11 tag's exact source, onto the PUBLISHED
   release 498448066. **The new standing trap (recorded this
   session, DECISIONS #109): apt.llvm.org's pool 404s every package
   right now** — LLVM 20 unreachable; the proven fallback is
   Debian's own clang-19/lld-19 (1:19.1.7-3+b1, clang-cl targets
   x86_64-pc-windows-msvc, lld-link 19.1.7), with the xwin splat
   run with --disable-symlinks and the case-collision fixes BATCHED
   UP FRONT (the session found them one include at a time: shared/
   DriverSpecs.h, um/winbase.h — copy the real files, a symlink
   looped). Then: the build (git archive v0.13.11 → npm ci → vite →
   cargo build --release at CARGO_BUILD_JOBS=1 with
   CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER at the idempotent
   lld-link wrapper → the tauri CLI's NSIS bundle with makensis on
   PATH) → 07-verify at the 0.13.4+ standard → the upload → the
   three-way SHA256SUMS (the API-re-downloaded assets + local
   hashes + GitHub's digests) uploaded LAST → the release body's
   pending paragraph replaced with the completion truth.

3. **The records**: DECISIONS #110 (the installer close-out, the
   same shape as #104), TEST-RESULTS + PROGRESS entries, this file
   rewritten for whatever rides next (the standing wall's
   create-or-get fix in release.yml stays the capacity-gated
   first-mover; the macOS/Linux installers stay pending it).

## The standing traps (all hold)

SETUP-RUST-ENV.md for cargo; CARGO_PROFILE_DEV_DEBUG=0 (the disk
wall); the tauri CLI takes build directly; asset uploads ride
uploads.github.com; resolve the existing release, never POST a
parallel draft (498448066 IS the live release for v0.13.11); the
wall is account-level (422, twenty tags); the webview cannot render
in this sandbox (the QA rides vite+mock + measurement); the modal
row handlers listen on mousedown; the mock's knobs (?torrent=seed,
?queue=review for the completed state, ?flash=trace, ?slow); a
magnet's dn= is untrusted text (property assignments only);
styledSelect keeps the native select as the value holder (the lazy
prototype descriptor — util.ts loads in the Node-VM harness); the
serialized tier bytes 0/1/2 UNTOUCHED (labels only); the new
winbuild traps above (the pool down + the batched case-fixes).

## The owner's standing verifications

The native-gesture drag check in the real app (the README note
PENDING — if the contract lines still leave it dead, the
pre-spec'd fallback is a pointer-based drag, its own session). The
live-app probe leg of Session A (as before).
