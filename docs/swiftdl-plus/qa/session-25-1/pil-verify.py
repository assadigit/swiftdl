#!/usr/bin/env python3
"""Session 25 PIL verification — the owner's three-part batch
(the About fork button, the Torrents gate group, the Queue settings tab).

Checks, per the house truthfulness rule:
1. Every capture renders non-blank (ink ratio > 1% vs the modal color).
2. Every light/dark pair really differs (mean-brightness delta >= 20).
3. The fork button's label really renders: ink inside the button's box
   (DOM-recorded rect) in both themes.
4. The hover state really changes the button: the mean absolute deviation
   inside the button box differs between the base and hover captures
   (light .055 -> .094 alpha fill; dark #252525 -> #333333).
5. The catTorrent glyph really renders: stroke ink inside the Torrents
   row's .ft-ic box (DOM-recorded rect, the editor-open state the capture
   shows) in both themes.

Geometry comes from the DOM rects recorded in the ev-*.json files
(DPR 2, viewport 820x520): the About panel's fork button at
x 617.8..752.1, y 304.9..334.9 CSS px (PNG px = CSS x2); the Torrents
row's .ft-ic box at x 270..300, y 216.2..246.2 CSS px in the editor-open,
row-scrolled state the filetypes-torrents captures show (the row spans
198.1..341.2 there — the state was re-measured and reproduces exactly).
"""
from PIL import Image
import collections, json, pathlib, sys

qa = pathlib.Path(__file__).parent
out = {"captures": {}, "pairs": {}, "fork": {}, "hover": {}, "glyph": {}, "pass": True}
CAPS = [
    "settings-queue", "settings-queue-timing", "settings-speed-after",
    "filetypes-torrents", "filetypes-torrents-top", "about-fork", "about-fork-hover",
]
# DOM-recorded CSS-px rects (x, y, w, h), DPR 2.
FORK_BTN = (617.8, 304.9, 134.3, 30.0)
TORRENT_ICON = (270.0, 216.2, 30.0, 30.0)

def load(name):
    return Image.open(qa / name).convert("RGB")

def ink(img):
    px = list(img.getdata())
    modal = collections.Counter(px).most_common(1)[0][0]
    return sum(1 for p in px if p != modal) / len(px)

def mean_brightness(img):
    g = img.convert("L")
    return sum(g.getdata()) / (g.width * g.height)

def crop_css(img, rect, dpr=2):
    x, y, w, h = rect
    return img.crop((round(x * dpr), round(y * dpr), round((x + w) * dpr), round((y + h) * dpr)))

def box_dev(img, rect):
    """Mean absolute deviation from the box's own modal (background) color."""
    crop = crop_css(img, rect)
    px = list(crop.getdata())
    modal = collections.Counter(px).most_common(1)[0][0]
    return sum(sum(abs(a - b) for a, b in zip(p, modal)) for p in px) / len(px)

# 1 + 2: non-blank, and the theme pairs really differ.
for cap in CAPS:
    for theme in ("light", "dark"):
        r = ink(load(f"{cap}-{theme}.png"))
        out["captures"][f"{cap}-{theme}"] = {"ink": round(r, 4)}
        if r <= 0.01:
            out["pass"] = False
for cap in CAPS:
    d = abs(mean_brightness(load(f"{cap}-light.png")) - mean_brightness(load(f"{cap}-dark.png")))
    out["pairs"][cap] = round(d, 1)
    if d < 20:
        out["pass"] = False

# 3: the fork button's label renders (ink inside the button box).
for theme in ("light", "dark"):
    r = ink(crop_css(load(f"about-fork-{theme}.png"), FORK_BTN))
    out["fork"][theme] = {"inkInButton": round(r, 4), "note": "the View on GitHub label + border, DPR2 crop"}
    if r <= 0.01:
        out["pass"] = False

# 4: hover changes the button's fill (base vs hover captures, same box).
for theme in ("light", "dark"):
    base = crop_css(load(f"about-fork-{theme}.png"), FORK_BTN)
    hov = crop_css(load(f"about-fork-hover-{theme}.png"), FORK_BTN)
    diff = sum(sum(abs(a - b) for a, b in zip(p, q)) for p, q in zip(base.getdata(), hov.getdata())) / (base.width * base.height)
    out["hover"][theme] = {"meanAbsDiff": round(diff, 3), "note": "DOM: light alpha .055 -> .094; dark #252525 -> #333333"}
    if diff < 0.5:
        out["pass"] = False

# 5: the catTorrent glyph renders (stroke ink inside the .ft-ic box).
for theme in ("light", "dark"):
    r = ink(crop_css(load(f"filetypes-torrents-{theme}.png"), TORRENT_ICON))
    dev = box_dev(load(f"filetypes-torrents-{theme}.png"), TORRENT_ICON)
    out["glyph"][theme] = {"inkInIconBox": round(r, 4), "meanDev": round(dev, 2), "note": "the horseshoe-magnet stroke, 1.8-width, DPR2 crop"}
    if r <= 0.01:
        out["pass"] = False

(qa / "pil-verification.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps(out, indent=1))
sys.exit(0 if out["pass"] else 1)
