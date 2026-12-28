#!/usr/bin/env python3
"""Session 09 — the final PIL verification sweep.

1. Every capture in qa/session-09/ must be a real, non-blank frame with the
   correct theme polarity (the established s08 standard: light means
   luminance well above the dark band, dark well below; blank/near-solid
   frames fail).
2. The four idle mandatory frames are compared pixel-wise against the
   committed Session 08 gate captures — the UI is unchanged since that
   gate, so the released build must render the same surface (tiny
   anti-aliasing variance tolerated; anything structural fails).
Writes qa/session-09/pil-report.json.
"""
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "docs" / "toolbar-refinement" / "qa" / "session-09"
S08 = ROOT / "docs" / "toolbar-refinement" / "qa" / "session-08"

report = {"captures": [], "s08_compare": [], "fail": []}


def luminance(img: Image.Image) -> float:
    g = img.convert("L")
    hist = g.histogram()
    total = sum(hist)
    return sum(i * n for i, n in enumerate(hist)) / total


def nonblank(img: Image.Image) -> float:
    g = img.convert("L")
    hist = g.histogram()
    total = sum(hist)
    dominant = max(hist) / total
    return dominant  # share of the single most common luminance


for f in sorted(OUT.glob("*.png")):
    img = Image.open(f)
    lum = luminance(img)
    dark = "dark" in f.name
    polarity_ok = (lum < 90) if dark else (lum > 150)
    dom = nonblank(img)
    blank_ok = dom < 0.90
    entry = {"file": f.name, "size": img.size, "mean_luminance": round(lum, 1),
             "dominant_share": round(dom, 4), "polarity_ok": polarity_ok, "nonblank_ok": blank_ok}
    report["captures"].append(entry)
    if not (polarity_ok and blank_ok):
        report["fail"].append(f.name)

# The idle mandatory frames vs the committed Session 08 gate captures.
for name in ["idle-light-1600x1000.png", "idle-light-1100x850.png",
             "idle-dark-1600x1000.png", "idle-dark-1100x850.png"]:
    a, b = OUT / name, S08 / name
    if not (a.exists() and b.exists()):
        report["fail"].append(f"missing pair for {name}")
        continue
    ia, ib = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    if ia.size != ib.size:
        report["s08_compare"].append({"file": name, "sizes": [ia.size, ib.size],
                                      "mean_delta": None, "note": "size mismatch"})
        report["fail"].append(f"size mismatch {name}")
        continue
    pa, pb = ia.load(), ib.load()
    w, h = ia.size
    # Sample every 3rd pixel for speed; full-covering, deterministic.
    total = 0
    npix = 0
    diff = 0
    for y in range(0, h, 3):
        for x in range(0, w, 3):
            ca, cb = pa[x, y], pb[x, y]
            d = abs(ca[0] - cb[0]) + abs(ca[1] - cb[1]) + abs(ca[2] - cb[2])
            total += d / 3
            npix += 1
            if d > 24:
                diff += 1
    mean_delta = round(total / npix, 3)
    diff_pct = round(100 * diff / npix, 3)
    ok = mean_delta < 1.0 and diff_pct < 0.5
    report["s08_compare"].append({"file": name, "mean_delta": mean_delta,
                                  "changed_pct": diff_pct, "ok": ok})
    if not ok:
        report["fail"].append(f"s08 pixel compare {name}")

(OUT / "pil-report.json").write_text(json.dumps(report, indent=2))
n = len(report["captures"])
print(f"PIL sweep: {n - len([f for f in report['fail'] if not f.startswith('s08')])}/{n} captures verified "
      f"({len(report['s08_compare'])} idle frames compared to the committed s08 gate)")
if report["fail"]:
    print("FAIL:", *report["fail"], sep="\n  ")
    sys.exit(1)
print("PIL PASS")
