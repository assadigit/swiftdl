#!/usr/bin/env python3
"""Session 22.1 PIL verification — the updater banner captures.

Checks, per the house truthfulness rule (0.3.7):
1. Every capture renders non-blank (ink ratio > 1% vs the modal color).
2. The light/dark pair really differs (mean-brightness delta >= 20).
3. The streamed progress bar is pixel-honest:
   - available / error / verifying / starting / indeterminate captures: NO
     bar ink in the 3px band at the banner's bottom edge (bar hidden);
   - progress captures: bar ink present, and its right edge lands within
     the 39% (resp. 100%) of the banner's 612px width the DOM evidence
     records (ev-banner-progress-*.json: width 38.7097% / 100%).
Banner geometry (measured from the DOM at capture time): CSS x 200..812,
y 56..96, bar 3px at the bottom -> DPR2 pixels x 400..1624, band y 188..192.
DOM truth (text, aria-valuenow, hidden flags) lives in the ev-banner-*.json
files; this script re-derives only the pixels.
"""
from PIL import Image
import json, collections, sys, pathlib

qa = pathlib.Path(__file__).parent
out = {"captures": {}, "bar": {}, "pass": True}

# DPR2 pixel geometry of #update's bottom bar band (see docstring).
X0, X1 = 400, 1624          # the banner's horizontal extent
BAND_Y = (188, 193)         # the 3px bottom edge band (inclusive-exclusive)

def ink(img):
    px = list(img.getdata())
    modal = collections.Counter(px).most_common(1)[0][0]
    diff = sum(1 for p in px if p != modal)
    return diff / len(px)

def mean_brightness(img):
    g = img.convert("L")
    return sum(g.getdata()) / (g.width * g.height)

def bar_ink_extent(img):
    """Ink pixels in the bar band and the x-extent of the rightmost one."""
    ink_px = []
    for y in range(*BAND_Y):
        for x in range(X0, X1):
            r, g, b = img.getpixel((x, y))[:3]
            # The accent greens are saturated; the group/track greys are not.
            if g > 90 and g > r + 25 and g > b + 25:
                ink_px.append(x)
    if not ink_px:
        return 0, None
    return len(ink_px), (min(ink_px), max(ink_px))

STATES = ["available", "progress", "progress-100", "verifying", "starting", "error", "indeterminate"]
imgs = {}
for st in STATES:
    for th in ["light", "dark"]:
        name = f"banner-{st}-{th}.png"
        img = Image.open(qa / name).convert("RGB")
        imgs[name] = img
        ratio = ink(img)
        out["captures"][name] = {"size": f"{img.width}x{img.height}", "ink_ratio": round(ratio, 4), "non_blank": ratio > 0.01}
        if ratio <= 0.01:
            out["pass"] = False

# 2. Theme pairs really differ.
deltas = {}
for st in STATES:
    lb = mean_brightness(imgs[f"banner-{st}-light.png"]); db = mean_brightness(imgs[f"banner-{st}-dark.png"])
    deltas[st] = round(lb - db, 1)
    if lb - db < 20:
        out["pass"] = False
out["theme_delta"] = deltas

# 3. The bar: hidden everywhere except the two progress states, where its
#    extent matches the DOM-recorded percent of the 612px banner width.
BAR_EXPECT = {"progress": (0.38 * 612, 0.40 * 612), "progress-100": (0.99 * 612, 1.01 * 612)}
for st in STATES:
    for th in ["light", "dark"]:
        img = imgs[f"banner-{st}-{th}.png"]
        count, extent = bar_ink_extent(img)
        if st in BAR_EXPECT:
            lo, hi = BAR_EXPECT[st]
            width_css = ((extent[1] - X0) / 2.0) if extent else 0  # extent in DPR2 px -> CSS px
            ok = count > 0 and lo <= width_css <= hi
            out["bar"][f"banner-{st}-{th}.png"] = {"count": count, "css_width": round(width_css, 1), "expected": f"{lo:.0f}-{hi:.0f}px", "ok": ok}
        else:
            ok = count == 0
            out["bar"][f"banner-{st}-{th}.png"] = {"count": count, "ok": ok, "rule": "bar hidden"}
        if not ok:
            out["pass"] = False

out["verdict"] = "PASS" if out["pass"] else "FAIL"
json.dump(out, open(qa / "pil-verification.json", "w"), indent=1)
print(json.dumps(out, indent=1))
sys.exit(0 if out["pass"] else 1)
