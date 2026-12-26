#!/bin/bash
# 03-tools.sh — the rest of the winbuild chain (DECISIONS #104/#110):
# the idempotent lld-link wrapper (rustc's own -flavor link stripped
# first), the clang-cl wrapper for CC_x86_64_pc_windows_msvc (cc-rs
# otherwise falls back to host gcc and dies on pthread types), NSIS
# 3.11 with Contrib on PATH (the tauri bundler needs makensis), 7-Zip
# (renamed 7z/7z.so, co-located — the verify lane's unpacker), and the
# toolchain smoke test (clang-cl compiles windows.h, lld-link links a
# PE32+ x64 GUI exe).
set -e -o pipefail
# the appindicator pcstubs (#104's recipe: the tauri CLI probes pkg-config
# for a tray library even when bundling for Windows — four names answered
# by a stub)
mkdir -p /tmp/pcstub
for name in libappindicator-3.0 libappindicator3-0.1 libayatana-appindicator-3.0 libayatana-appindicator3-0.1; do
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
for name in libappindicator-3.0 libappindicator3-0.1 libayatana-appindicator-3.0 libayatana-appindicator3-0.1; do
  touch /tmp/pcstub/lib/$name.so
done
export PKG_CONFIG_PATH="/tmp/pcstub:/usr/lib/x86_64-linux-gnu/pkgconfig:/tmp/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig"

export LD_LIBRARY_PATH=/tmp/llvm/usr/lib/x86_64-linux-gnu:/tmp/llvm/usr/lib/llvm-20/lib
LLVMBIN=/tmp/llvm/usr/lib/llvm-20/bin

# 1. the wrappers
mkdir -p /tmp/wrappers
cat > /tmp/wrappers/lld-link <<'EOF'
#!/bin/bash
# idempotent (the #104 find): rustc passes '-flavor link'; strip the
# PAIR always, never twice-accumulate
args=()
skip=0
for a in "$@"; do
  if [ "$skip" = 1 ]; then skip=0; continue; fi
  if [ "$a" = "-flavor" ]; then skip=1; continue; fi
  args+=("$a")
done
exec /tmp/llvm/usr/lib/llvm-20/bin/lld-link "${args[@]}"
EOF
chmod +x /tmp/wrappers/lld-link
cat > /tmp/wrappers/clang-cl <<'EOF'
#!/bin/bash
# the CC_x86_64_pc_windows_msvc wrapper (DECISIONS #110): injects the
# xwin SDK/CRT include paths — cc-rs passes none for the msvc target and
# a bare clang-cl cannot find windows.h on a Linux host
exec /tmp/llvm/usr/lib/llvm-20/bin/clang-cl \
  -I/tmp/xwin/splat/sdk/include/um \
  -I/tmp/xwin/splat/sdk/include/ucrt \
  -I/tmp/xwin/splat/sdk/include/shared \
  -I/tmp/xwin/splat/crt/include \
  "$@"
EOF
chmod +x /tmp/wrappers/clang-cl
cat > /tmp/wrappers/llvm-ar <<'EOF'
#!/bin/bash
exec /tmp/llvm/usr/lib/llvm-20/bin/llvm-ar "$@"
EOF
chmod +x /tmp/wrappers/llvm-ar
cat > /tmp/wrappers/llvm-rc <<'EOF'
#!/bin/bash
exec /tmp/llvm/usr/lib/llvm-20/bin/llvm-rc "$@"
EOF
chmod +x /tmp/wrappers/llvm-rc

# 2. NSIS 3.11 from the Debian pool (Contrib included)
mkdir -p /tmp/nsis-deb && cd /tmp/nsis-deb
[ -f nsis_3.11-1_amd64.deb ] || apt-get download nsis 2>/dev/null | head -1
[ -f nsis-common*.deb ] || apt-get download nsis-common 2>/dev/null | head -1
[ -f nsis-pluginapi*.deb ] || apt-get download nsis-pluginapi 2>/dev/null | head -1
for d in *.deb; do dpkg -x "$d" /tmp/nsiswin; done
export NSISDIR=/tmp/nsiswin/usr/share/nsis
export PATH="/tmp/nsiswin/usr/bin:$PATH"
makensis -VERSION && echo "NSIS at $NSISDIR"

# 3. 7-Zip (the verify lane's unpacker; 7zz co-located as 7z + 7z.so)
mkdir -p /tmp/7zip && cd /tmp/7zip
[ -f 7zip_*.deb ] || apt-get download 7zip 2>/dev/null | head -1
for d in *.deb; do dpkg -x "$d" /tmp/7zip/root; done
# Debian's 7zip 25.01: the real binary + 7z.so co-located at /usr/lib/7zip
SEVENDIR=/tmp/7zip/root/usr/lib/7zip
export PATH="$SEVENDIR:$PATH"
"$SEVENDIR/7z" | head -3

# 4. the smoke test: clang-cl + the SDK compile windows.h; lld-link
#    links a real PE32+ x64 GUI exe
cd /tmp
cat > smoke.c <<'EOF'
#include <windows.h>
int WINAPI wWinMain(HINSTANCE h, HINSTANCE p, PWSTR c, int s) { return 0; }
EOF
INC="-I/tmp/xwin/splat/sdk/include/um -I/tmp/xwin/splat/sdk/include/shared -I/tmp/xwin/splat/sdk/include/ucrt -I/tmp/xwin/splat/crt/include"
/tmp/wrappers/clang-cl /nologo --target=x86_64-pc-windows-msvc $INC /Fo:smoke.obj /c smoke.c
/tmp/wrappers/lld-link /nologo /entry:wWinMain /subsystem:console /machine:x64 /out:smoke.exe smoke.obj \
  /libpath:/tmp/xwin/splat/sdk/lib/um/x86_64 /libpath:/tmp/xwin/splat/sdk/lib/ucrt/x86_64 /libpath:/tmp/xwin/splat/crt/lib/x86_64 kernel32.lib
file smoke.exe | grep -q "PE32+ executable for MS Windows" && echo "SMOKE-PASS"
df -h / | tail -1
echo "TOOLS-DONE"
