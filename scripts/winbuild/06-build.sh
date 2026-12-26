#!/bin/bash
# 06-build.sh — the cross-build + NSIS bundle (DECISIONS #104/#110's
# recipe): the tag's exact source, npm ci + vite, then the tauri CLI's
# own cargo build --release --target x86_64-pc-windows-msvc at
# CARGO_BUILD_JOBS=1 with CC_x86_64_pc_windows_msvc at the clang-cl
# wrapper (cc-rs otherwise falls back to host gcc and dies on pthread
# types), the lld-link wrapper as the target linker, the three libpath
# roots (um + ucrt + crt), llvm-rc on PATH for tauri-winres, and
# makensis + NSISDIR for the bundler.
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

# the tag's exact source
rm -rf /tmp/wbsrc && mkdir -p /tmp/wbsrc
TAG="${1:-v0.13.14}"
git -C /home/z/my-project/swiftdl archive "$TAG" | tar -x -C /tmp/wbsrc
cd /tmp/wbsrc/app

# the dist: npm ci + vite (the record: the 18-file dist diff -r identical to the battery's)
npm ci --silent
npm run build 2>&1 | tail -3

# the cross-build + the NSIS bundle (the tauri CLI drives cargo itself)
npx @tauri-apps/cli@2 build --bundles nsis --target x86_64-pc-windows-msvc 2>&1 | tail -15

echo "--- the artifacts:"
ls -l /tmp/wbsrc/app/src-tauri/target/x86_64-pc-windows-msvc/release/swiftdl-app.exe 2>/dev/null || \
  ls -l /tmp/wbsrc/app/src-tauri/target/release/swiftdl-app.exe 2>/dev/null || true
find /tmp/wbsrc/app/src-tauri -name "*setup.exe" -newer /tmp/wbsrc/app/package.json | head -3
df -h / | tail -1
echo "BUILD-DONE"
