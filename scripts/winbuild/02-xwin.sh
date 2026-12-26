#!/bin/bash
# 02-xwin.sh — the Windows SDK/CRT splat (xwin 0.10.0) + the batched
# case-fix pass (DECISIONS #110's recipe: ONE transitive scan, every
# include ref case-insensitively matched, exact-name copies created up
# front — #109's one-at-a-time find replaced by the class-closing scan)
# + the two #110 traps: the .Lib → lowercase .lib copies (lld-link on
# Linux is case-sensitive) and the REAL lib layout (sdk/lib/um/x86_64 +
# sdk/lib/ucrt/x86_64 + crt/lib/x86_64 — not the flat sdk/lib/x86_64).
set -e
export HOME=/home/z
. "$HOME/.cargo/env"

# rustup's Windows target
rustup target add x86_64-pc-windows-msvc 2>/dev/null || true

# xwin 0.10.0 (prebuilt from the GitHub release; cargo install the fallback)
mkdir -p /tmp/xwin-bin
if [ ! -x /tmp/xwin-bin/xwin ]; then
  curl -sSfL "https://github.com/Jake-Shadle/xwin/releases/download/0.10.0/xwin-0.10.0-x86_64-unknown-linux-musl.tar.gz" -o /tmp/xwin-bin/xwin.tgz
  tar -xzf /tmp/xwin-bin/xwin.tgz -C /tmp/xwin-bin
  [ -f /tmp/xwin-bin/xwin ] || mv /tmp/xwin-bin/xwin-0.10.0-x86_64-unknown-linux-musl/xwin /tmp/xwin-bin/xwin 2>/dev/null || mv /tmp/xwin-bin/xwin /tmp/xwin-bin/xwin
fi
XWIN=/tmp/xwin-bin/xwin
"$XWIN" --version >/dev/null 2>&1 || { cargo install xwin --version 0.10.0 --root /tmp/xwin-root && XWIN=/tmp/xwin-root/bin/xwin; }

# the splat (working dir /tmp/xwin)
mkdir -p /tmp/xwin && cd /tmp/xwin
"$XWIN" --accept-license splat --disable-symlinks \
  --output /tmp/xwin/splat

echo "--- the lib layout (the #110 trap: three dirs, not flat):"
ls /tmp/xwin/splat/sdk/lib/um/x86_64 2>/dev/null | head -3
ls /tmp/xwin/splat/sdk/lib/ucrt/x86_64 2>/dev/null | head -3
ls /tmp/xwin/splat/crt/lib/x86_64 2>/dev/null | head -3

# trap: the SDK's mixed-case import libs — lowercase copies
python3 - <<'PY'
import os, shutil
root = "/tmp/xwin/splat"
n = 0
for dirpath, _, files in os.walk(root):
    for f in files:
        if f.endswith((".Lib", ".LIB")):
            src = os.path.join(dirpath, f)
            dst = os.path.join(dirpath, f.lower())
            if not os.path.exists(dst):
                shutil.copy2(src, dst)
                n += 1
print(f"lowercase .lib copies: {n}")
PY

# the class-closing case scan: every include ref (angle + quoted, all
# file types) matched case-insensitively; a ref whose on-disk case
# differs gets an exact-name copy BESIDE the real file
python3 - <<'PY'
import os, re, shutil
root = "/tmp/xwin/splat"
by_lower = {}
for dirpath, _, files in os.walk(root):
    for f in files:
        by_lower.setdefault(f.lower(), []).append(os.path.join(dirpath, f))

refs = set()
inc = re.compile(r'^[ \t]*#(?:elif|include)\s*[<"]([^">]+)[">]')
for dirpath, _, files in os.walk(root):
    for f in files:
        if not f.endswith((".h", ".hpp", ".hh", ".hxx", ".c", ".cpp", ".cxx", ".inl", ".idl", ".rc", ".inc", "")):
            continue
        try:
            with open(os.path.join(dirpath, f), errors="replace") as fh:
                for line in fh:
                    m = inc.match(line)
                    if m:
                        refs.add(m.group(1).strip())
        except OSError:
            pass

copied = set()
for ref in sorted(refs):
    name = ref.split("/")[-1]
    for real in by_lower.get(name.lower(), []):
        if os.path.basename(real) == name:
            continue
        dst = os.path.join(os.path.dirname(real), name)
        if not os.path.exists(dst):
            shutil.copy2(real, dst)
            copied.add(name)
print(f"case-closing copies: {len(copied)} distinct names (e.g. {sorted(copied)[:6]})")
PY

# THE INTRINSIC-SHADOW TRAP (found 2026-12-27, recorded): the CRT's
# splat ships MSVC's own x86 intrinsic headers, whose <emmintrin.h>
# declares _mm_cvtsi128_si32 etc. as EXTERN functions — MSVC's compiler
# magic-resolves them; clang-cl does NOT, so any aws-lc SSE2 code that
# includes <emmintrin.h> through the CRT's copy links with undefined
# _mm_* symbols. clang ships its own inline versions — delete ONLY the
# intrinsic family from the CRT copy so clang's are found. (NOT the
# whole overlap: vadefs.h/float.h/stdarg.h use include_next and need
# the CRT copy present.)
for h in emmintrin.h xmmintrin.h mmintrin.h immintrin.h ammintrin.h \
         nmmintrin.h mm3dnow.h x86intrin.h xsaveintrin.h intrin.h pshpack*.h; do
  rm -f /tmp/xwin/splat/crt/include/$h 2>/dev/null || true
done

# the splat's download archives can go (the disk wall)
rm -rf /tmp/xwin/.xwin-cache 2>/dev/null || true
df -h / | tail -1
echo "XWIN-DONE"
