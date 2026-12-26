#!/bin/bash
# The raw cross-build (no pipe truncation) — resumes from cargo's cache.
set -e -o pipefail
# the appindicator pcstubs (#104's recipe: the tauri CLI probes pkg-config
# for a tray library even when bundling for Windows — four names answered
# by a stub)
mkdir -p /tmp/pcstub
for name in libappindicator-3.0 libappindicator3-0.1 libayatana-appindicator-3.0 libayatana-appindicator3-0.1 appindicator3-0.1 ayatana-appindicator3-0.1; do # + the UN-prefixed pair (found 2026-12-27: the floating @tauri-apps/cli@2 grew new probe names — appindicator3-0.1 / ayatana-appindicator3-0.1 — the four lib-prefixed stubs alone no longer answer, the bundler panics "Can't detect any appindicator library" mid-NSIS)
cat > /tmp/pcstub/$name.pc <<EPCS
prefix=/tmp/pcstub
libdir=\${prefix}/lib
includedir=\${prefix}/include

Name: $name
Description: stub for the cross-bundler's appindicator probe
Version: 12.10.0
Libs: -L\${libdir} -l$name
Cflags: -I\${includedir}
EPCS
done
mkdir -p /tmp/pcstub/lib
for name in libappindicator-3.0 libappindicator3-0.1 libayatana-appindicator-3.0 libayatana-appindicator3-0.1 appindicator3-0.1 ayatana-appindicator3-0.1; do
  touch /tmp/pcstub/lib/$name.so
done
export PKG_CONFIG_PATH="/tmp/pcstub:/usr/lib/x86_64-linux-gnu/pkgconfig:/tmp/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig"

export HOME=/home/z
. "$HOME/.cargo/env"
export LD_LIBRARY_PATH=/tmp/llvm/usr/lib/x86_64-linux-gnu:/tmp/llvm/usr/lib/llvm-20/lib
export PATH=/tmp/wrappers:/tmp/nsiswin/usr/bin:/tmp/7zip/root/usr/lib/7zip:$PATH
export NSISDIR=/tmp/nsiswin/usr/share/nsis
export CC_x86_64_pc_windows_msvc=/tmp/wrappers/clang-cl
export CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER=/tmp/wrappers/lld-link
export CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_RUSTFLAGS="-L /tmp/xwin/splat/sdk/lib/um/x86_64 -L /tmp/xwin/splat/sdk/lib/ucrt/x86_64 -L /tmp/xwin/splat/crt/lib/x86_64"
export CARGO_BUILD_JOBS=1
export CARGO_INCREMENTAL=0
export CARGO_PROFILE_RELEASE_DEBUG=0
export OPENSSL_NO_SSE2_FOR_TESTING=1
# the define must ride the cc command line too: cc-rs appends
# CFLAGS_<target> — without it aws-lc's hrss SSE2 intrinsics hit the
# clang-cl union-|= wall (the #110 trap, its second half)
export CFLAGS_x86_64_pc_windows_msvc="-DOPENSSL_NO_SSE2_FOR_TESTING"
cd /tmp/wbsrc
# aws-lc-sys's C objects compiled under the CRT's shadowing intrinsic
# headers must not survive a header fix — clean the crate so the build
# re-compiles it against clang's own emmintrin.h
cargo clean -p aws-lc-sys --release --target x86_64-pc-windows-msvc 2>/dev/null || cargo clean -p aws-lc-sys 2>/dev/null || true
cargo build --release --target x86_64-pc-windows-msvc -p swiftdl-app > /tmp/cargo-cross.log 2>&1
echo "CARGO-CROSS-OK"
