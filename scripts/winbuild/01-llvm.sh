#!/bin/bash
# 01-llvm.sh — the LLVM 20 cross-compiler leg of the winbuild chain
# (reconstructed from DECISIONS #109/#110; the /tmp toolchain and the
# untracked scripts were lost to a sandbox recycle — these are committed
# now). The trixie suite retired from apt.llvm.org since #110; the
# SAME LLVM 20.1.8 walks from the unstable suite.
set -e
mkdir -p /tmp/llvm-debs /tmp/llvm
cd /tmp/llvm-debs

python3 - <<'PY' > /tmp/llvm-urls.txt
import urllib.request, re, gzip
url = "https://apt.llvm.org/unstable/dists/llvm-toolchain-20/main/binary-amd64/Packages.gz"
raw = gzip.decompress(urllib.request.urlopen(url).read()).decode()
want = ["clang-20", "clang-tools-20", "libclang-common-20-dev", "libclang-cpp20",
        "libclang-rt-20-dev", "liblld-20", "libllvm20", "libpolly-20-dev",
        "lld-20", "llvm-20", "llvm-20-linker-tools"]
for blk in raw.split("\n\n"):
    m = re.search(r"^Package: (\S+)$", blk, re.M)
    f = re.search(r"^Filename: (\S+)$", blk, re.M)
    if m and f and m.group(1) in want:
        # the pool moved under per-suite roots (found 2026-12-27: the bare
        # /pool path 404s, /unstable/pool answers — a new trap recorded)
        print("https://apt.llvm.org/unstable/" + f.group(1))
PY

n=0
while read -r u; do
  f=$(basename "$u")
  [ -f "$f" ] || curl -sSfLO "$u"
  dpkg -x "$f" /tmp/llvm
  n=$((n+1))
done < /tmp/llvm-urls.txt
echo "extracted $n debs"
export LD_LIBRARY_PATH=/tmp/llvm/usr/lib/x86_64-linux-gnu:/tmp/llvm/usr/lib/llvm-20/lib
ls /tmp/llvm/usr/lib/llvm-20/bin/ | grep -E "clang-cl|lld-link|llvm-rc|llvm-ar"
clang-cl --version 2>/dev/null || true
/tmp/llvm/usr/lib/llvm-20/bin/clang-cl --version | head -2
