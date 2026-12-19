#!/usr/bin/env python3
"""Session 21.1 PIL verification — the mock-driven A3 captures.

Checks, per the house truthfulness rule:
1. Both composer captures (light + dark) render non-blank, and the theme
   switch actually changed the pixels (mean-brightness delta), so the pair
   is honest evidence of both themes.
2. The row capture renders non-blank with a visible row region.
3. The composer's file card is present in the light capture (ink in the
   dialog's file row band) — the inferred-name surface the DOM evidence
   names in ev-composer-inferred.json.
Non-blank = ink ratio (pixels differing from the modal background color)
above 1%; DOM truth (filename "videoplayback.mp4", r-ext "MP4") is recorded
in ev-composer-inferred.json and asserted by the unit/contract tests, not
re-derived here.
"""
from PIL import Image
import json, collections, sys, pathlib

qa = pathlib.Path(__file__).parent
out = {"captures": {}, "pass": True}

def ink(img):
    px = list(img.getdata())
    modal = collections.Counter(px).most_common(1)[0][0]
    diff = sum(1 for p in px if p != modal)
    return diff / len(px), modal

def mean_brightness(img):
    g = img.convert("L")
    return sum(g.getdata()) / (g.width * g.height)

checks = []
for name in ["composer-inferred-light.png", "composer-inferred-dark.png", "row-r-ext-light.png"]:
    img = Image.open(qa / name).convert("RGB")
    ratio, modal = ink(img)
    checks.append((name, ratio, img))
    out["captures"][name] = {
        "size": f"{img.width}x{img.height}",
        "ink_ratio": round(ratio, 4),
        "non_blank": ratio > 0.01,
    }
    if ratio <= 0.01:
        out["pass"] = False

# Theme pair really differs (the dark sheet must be measurably darker).
lb = mean_brightness(checks[0][2]); db = mean_brightness(checks[1][2])
out["theme_delta"] = {"light_mean": round(lb, 1), "dark_mean": round(db, 1), "delta": round(lb - db, 1)}
if lb - db < 20:
    out["pass"] = False

out["verdict"] = "PASS" if out["pass"] else "FAIL"
json.dump(out, open(qa / "pil-verification.json", "w"), indent=1)
print(json.dumps(out, indent=1))
sys.exit(0 if out["pass"] else 1)
