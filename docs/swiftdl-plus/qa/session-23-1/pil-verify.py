#!/usr/bin/env python3
"""Session 23.1 PIL verification — the update-settings + updater captures.

Checks, per the house truthfulness rule (0.3.7):
1. Every capture renders non-blank (ink ratio > 1% vs the modal color).
2. Every light/dark pair really differs (mean-brightness delta >= 20).
3. The streamed progress bar stays pixel-honest on the progress captures:
   bar ink present with its right edge at the DOM-recorded percent of the
   banner's 612px width (ev-banner-progress-*.json: width 38.7097% resp.
   100%), and NO bar ink in the banner's bottom band on every hidden-bar
   state (available, verifying, starting, error, dismissed) and in the
   pre-banner smoke/settings captures.
Banner geometry is read from the ev files (x 200, y 56, w 612, h 40 CSS
-> DPR2 x 400..1624, bar band y 186..192), not hardcoded.
"""
from PIL import Image
import json, collections, pathlib, sys

qa = pathlib.Path(__file__).parent
out = {"captures": {}, "bar": {}, "pairs": {}, "pass": True}

def ink(img):
    px = list(img.getdata())
    modal = collections.Counter(px).most_common(1)[0][0]
    return sum(1 for p in px if p != modal) / len(px)

def mean_brightness(img):
    g = img.convert("L")
    return sum(g.getdata()) / (g.width * g.height)

def rect_of(ev_name):
    d = json.loads((qa / ev_name).read_text())
    r = d["rect"]
    x0, y1 = int(r["x"] * 2), int((r["y"] + r["h"]) * 2)
    return int(r["x"] * 2), int((r["x"] + r["w"]) * 2), y1 - 6, y1

def bar_ink(img, band):
    """Green ink pixels in the bar band and the x-extent of the rightmost."""
    X0, X1, Y0, Y1 = band
    ink_px = []
    for y in range(Y0, Y1):
        for x in range(X0, X1):
            r, g, b = img.getpixel((x, y))[:3]
            if g > 90 and g > r + 25 and g > b + 25:
                ink_px.append(x)
    if not ink_px:
        return 0, None
    return len(ink_px), (min(ink_px), max(ink_px))

STATES = [
    "updates-settings", "manual-check-available", "manual-check-uptodate", "manual-check-error",
    "banner-available", "banner-progress", "banner-progress-100", "banner-verifying",
    "banner-starting", "banner-error", "banner-error-dismissed",
    "main-window", "download-window",
]
imgs = {}
for st in STATES:
    pair = {}
    for th in ["light", "dark"]:
        name = f"{st}-{th}.png"
        img = Image.open(qa / name).convert("RGB")
        imgs[name] = img
        ratio = ink(img)
        out["captures"][name] = {"size": f"{img.width}x{img.height}", "ink_ratio": round(ratio, 4), "non_blank": ratio > 0.01}
        if ratio <= 0.01:
            out["pass"] = False
        pair[th] = mean_brightness(img)
    delta = abs(pair["light"] - pair["dark"])
    out["pairs"][f"{st}"] = {"light_mean": round(pair["light"], 1), "dark_mean": round(pair["dark"], 1), "delta": round(delta, 1)}
    if delta < 20:
        out["pass"] = False

# Bar honesty. Progress states must show ink at the DOM-recorded width;
# every hidden-bar state must show none.
BAR_SHOW = {"banner-progress": "38.7097%", "banner-progress-100": "100%"}
for st, width in BAR_SHOW.items():
    for th in ["light", "dark"]:
        ev = json.loads((qa / f"ev-{st}-{th}.json").read_text())
        assert ev["bar"]["width"] == width, f"ev mismatch {st}-{th}: {ev['bar']['width']}"
        band = rect_of(f"ev-{st}-{th}.json")
        n, extent = bar_ink(imgs[f"{st}-{th}.png"], band)
        # Expected right edge: X0 + width% of the banner span.
        X0, X1 = band[0], band[1]
        expected = X0 + float(width.rstrip("%")) / 100 * (X1 - X0)
        ok = n > 0 and abs(extent[1] - expected) <= 8
        out["bar"][f"{st}-{th}"] = {"ink_px": n, "extent": extent, "expected_right": round(expected, 1), "ok": ok}
        if not ok:
            out["pass"] = False

BAR_HIDE = ["banner-available", "banner-verifying", "banner-starting", "banner-error", "banner-error-dismissed"]
for st in BAR_HIDE:
    for th in ["light", "dark"]:
        band = rect_of(f"ev-{st}-{th}.json")
        n, _ = bar_ink(imgs[f"{st}-{th}.png"], band)
        ok = n == 0
        out["bar"][f"{st}-{th}"] = {"ink_px": n, "ok": ok, "rule": "no bar ink while hidden"}
        if not ok:
            out["pass"] = False

# The pre-banner surfaces (settings, manual checks, smoke) have no banner
# at capture time: the same bottom band must be free of bar ink too.
for st in ["updates-settings", "manual-check-available", "manual-check-uptodate", "manual-check-error", "main-window"]:
    for th in ["light", "dark"]:
        band = (400, 1624, 186, 192)  # the banner's parked spot, from ev-banner-*.rect
        n, _ = bar_ink(imgs[f"{st}-{th}.png"], band)
        ok = n == 0
        out["bar"][f"{st}-{th}"] = {"ink_px": n, "ok": ok, "rule": "no banner shown at capture time"}
        if not ok:
            out["pass"] = False

(qa / "pil-verification.json").write_text(json.dumps(out, indent=1) + "\n")
print("PASS" if out["pass"] else "FAIL")
for k, v in out["bar"].items():
    if not v["ok"]:
        print("BAR FAIL", k, v)
