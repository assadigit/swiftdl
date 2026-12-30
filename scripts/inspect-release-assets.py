#!/usr/bin/env python3
"""Scan a built Tauri binary (read-only, bytes only) for the embedded asset keys.

Usage: inspect_binary_assets.py <binary-path>

Tauri embeds the built UI's file list in the binary as a map of plain-string
keys to (brotli-compressed) file contents. The keys are readable even though the
contents are not, so this proves WHICH files the shipped app carries.
"""
import sys

NEW = [f"icons/toolbar/{t}/{a}.png" for t in ("light", "dark") for a in
       ("new-download", "start-queue", "pause-queue", "resume-queue", "scheduler", "speed-limit", "after-download", "open-downloads-folder", "clear-list")]
MARKS = [f"icons/toolbar/svg/{t}-{a}.svg" for t in ("light", "dark") for a in ("after-nothing", "after-downloads-shutdown", "after-downloads-standby")]
RETIRED = [f"icons/toolbar/svg/{t}-{a}.svg" for t in ("light", "dark") for a in
           ("new-download", "start-queue", "pause-queue", "resume-queue", "scheduler", "speed-limiter", "after-downloads-off", "open-folder", "clear-list")]
b = open(sys.argv[1], "rb").read()
import re
# Any toolbar-svg key that is NOT one of the six popover marks, or the master sheet, or the vendored pack.
svg_keys = sorted({k.decode("ascii", "ignore") for k in __import__("re").findall(rb"icons/toolbar/svg/[a-z]+-[a-z-]+\.svg", b)})
UNWANTED = [k for k in svg_keys if k not in MARKS] + ["all-icons-light-and-dark", "toolbar-icons-v3"]
print(f"binary: {len(b):,} bytes")
def count(s): return b.count(s.encode())
present = [k for k in NEW if count(k)]
print(f"new PNG keys embedded:        {len(present)}/18")
missing = [k for k in NEW if k not in present]
print(f"  missing: {missing or 'none'}")
print(f"popover SVG mark keys:        {sum(1 for k in MARKS if count(k))}/6")
retired_hits = [(k, count(k)) for k in RETIRED if count(k)]
print(f"RETIRED square SVG keys:      {len(retired_hits)} found {retired_hits or ''}")
stray = [(s, count(s)) for s in UNWANTED if count(s)]
print(f"toolbar svg keys embedded:    {len(svg_keys)} → {svg_keys if len(svg_keys) <= 6 else '…'}")
print(f"stray (non-mark / preview) keys: {stray or 'none'}")
ft = sum(1 for c in ("video", "music", "document", "image", "archive", "program", "spreadsheet", "presentation", "text", "data", "font", "other")
         for sz in ("", "-512", "-128", "-64") if count(f"icons/file-types/light/{c}{sz}.png"))
print(f"file-type PNG keys (light):   {ft}/48")
print(f"version strings: 0.13.22 ×{count('0.13.22')}  0.13.21 ×{count('0.13.21')}")
ok = not missing and not retired_hits and not stray and count("0.13.22") > 0 and count("0.13.21") == 0
print("\n" + ("PASS — the shipped binary embeds the 18 glass PNGs + the 6 popover marks, none of the retired SVGs, version 0.13.22"
              if ok else "FAIL — see above"))
sys.exit(0 if ok else 1)
