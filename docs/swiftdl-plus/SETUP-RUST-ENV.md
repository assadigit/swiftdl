# SwiftDL+ — Rust Environment Setup (sandbox)

The sandbox has no sudo and no pre-installed GTK/WebKit development
libraries, but `apt-get download` works. Re-create this setup at the start
of any session that needs to compile the Tauri app crate.

## 1. Rust toolchain (if missing)

```bash
curl -sSf https://static.rust-lang.org/rustup/dist/x86_64-unknown-linux-gnu/rustup-init -o /tmp/rustup-init
chmod +x /tmp/rustup-init && /tmp/rustup-init -y --default-toolchain stable --profile minimal
. "$HOME/.cargo/env"
```

## 2. Local sysroot with GTK/WebKit dev libraries

Downloads .debs (no install) and extracts them to `/tmp/sysroot`:

```bash
mkdir -p /tmp/debs && cd /tmp/debs
# core webkit/gtk stack (+ ALSA for rodio/CPAL since Session 9.1, and the
# libdbus-1-3 runtime — see the note below the loops)
for p in libwebkit2gtk-4.1-dev libwebkit2gtk-4.1-0 libjavascriptcoregtk-4.1-dev \
         libjavascriptcoregtk-4.1-0 libsoup-3.0-dev libsoup-3.0-0 libgtk-3-dev \
         libgtk-3-0t64 libatk1.0-dev libatk1.0-0t64 libatk-bridge2.0-dev \
         libatk-bridge2.0-0t64 libgdk-pixbuf-2.0-dev libpango1.0-dev libcairo2-dev \
         libepoxy-dev libcloudproviders-dev libatspi2.0-dev libsystemd-dev \
         libxkbcommon-dev libwayland-dev libwayland-egl-backend-dev libxkbcommon-x11-dev \
         libgbm-dev libdrm-dev libxcomposite-dev libxdamage-dev libxshmfence-dev \
         libxinerama-dev libxkbfile-dev libxau-dev libxdmcp-dev libbsd-dev libmd-dev \
         libmd0 libbsd0 libgl-dev libglx-dev libglx-mesa0 libglvnd-core-dev \
         libopengl-dev libegl1 libglx0 libegl-dev libgles2-mesa-dev \
         libasound2-dev libasound2t64 libdbus-1-3 ; do
  apt-get download $p 2>/dev/null | head -1
done
for d in *.deb; do dpkg -x "$d" /tmp/sysroot; done
```

Note (Session 9.1): extract the `libdbus-1-3` runtime and REMOVE the
static `/tmp/sysroot/usr/lib/x86_64-linux-gnu/libdbus-1.a` that
`libdbus-1-dev` ships — the static archive references libsystemd
symbols (`sd_listen_fds`/`sd_is_socket`) that nothing else links, so a
plain `cargo build --bin swiftdl-app` fails at link time with them
undefined (the test binaries `cargo test` builds never hit that archive
member, which is why earlier sessions never saw it). With the runtime
`.so.3` extracted, the dev package's `libdbus-1.so` symlink resolves and
`-ldbus-1` picks the shared library.

Transitive deps that also matter: glib/libxml2/x11 stack, harfbuzz, pcre2,
ffi, ice/sm/xtst, gudev, mount, selinux, sepol, graphite2, uuid etc. — the
`for` loop below covers the rest used by gtk+-3.0/webkit2gtk-4.1
pkg-config chains:

```bash
for p in libglib2.0-dev libxml2-dev libx11-dev libxcb1-dev libxrandr-dev \
         libxcursor-dev libxi-dev libxfixes-dev libxrender-dev libxext-dev \
         libdbus-1-dev libharfbuzz-dev libfribidi-dev libthai-dev libdatrie-dev \
         libpng-dev libjpeg62-turbo-dev libtiff-dev libwebp-dev libpcre2-dev \
         libffi-dev libglvnd-dev libice-dev libsm-dev libxtst-dev libgudev-1-dev \
         libmount-dev libsepol-dev libselinux1-dev libsysfs-dev libgraphite2-dev \
         libblkid-dev libuuid1 uuid-dev shared-mime-info fonts-dejavu-core ; do
  apt-get download $p 2>/dev/null | head -1
done
for d in *.deb; do dpkg -x "$d" /tmp/sysroot; done
```

## 3. Verify pkg-config chain

```bash
export PKG_CONFIG_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig:/usr/lib/x86_64-linux-gnu/pkgconfig
pkg-config --exists gtk+-3.0 && echo "gtk OK"    # both must print OK
pkg-config --exists webkit2gtk-4.1 && echo "webkit OK"
pkg-config --exists alsa && echo "alsa OK"        # since 9.1: rodio/CPAL needs it
rm -f /tmp/sysroot/usr/lib/x86_64-linux-gnu/libdbus-1.a   # see the note above
```

If either fails, `pkg-config --cflags gtk+-3.0` prints the missing package
name — download it the same way and re-extract.

## 4. Cargo environment

```bash
. "$HOME/.cargo/env"
export PKG_CONFIG_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig:/usr/lib/x86_64-linux-gnu/pkgconfig
export LD_LIBRARY_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu
export CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_RUSTFLAGS="-L /tmp/sysroot/usr/lib/x86_64-linux-gnu"
export CARGO_INCREMENTAL=0
cargo test --workspace
```

## 5. Disk pressure

The sandbox disk (~10 GB) fills during full app builds.

**Cargo 1.100 layout change (found 2026-12-16, second 11.3
re-verification):** unit artifacts now land in
`target/debug/build/<pkg>/<hash>/out/`, not `target/debug/deps/`
(verified with a clean control project). The old remedy
`rm -rf target/debug/build` therefore deletes ALL compiled progress
and must NOT be used mid-build — and with the new layout the
full-debug workspace graph exceeds the disk outright (libgtk alone is
an 83 MB rlib; a full-debug run spent 2.8 GB at ~70% of the graph
before "No space left on device").

The working recipe: export `CARGO_PROFILE_DEV_DEBUG=0` before
`cargo test --workspace`. Debuginfo does not affect test counts
(110/0/11 identical), the whole graph plus the 3 test binaries
compile in one pass (3m 34s on 2 cores) inside the budget, ~1 GB
still free.

```bash
export CARGO_PROFILE_DEV_DEBUG=0
cargo test --workspace
df -h /
```
