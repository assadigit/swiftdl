#!/usr/bin/env python3
"""Session 24.1 PIL verification — the owner's empty-dashboard pass.

Checks, per the house truthfulness rule:
1. Every capture renders non-blank (ink ratio > 1% vs the modal color).
2. Every light/dark pair really differs (mean-brightness delta >= 20).
3. The art really dropped to half strength: ink inside the art's box
   halves before -> after, within a +/-10% band (antialiased pixels
   migrate across the threshold as the strokes fade; the DOM opacity
   .5 is the exact truth, recorded in computed-evidence.json).
4. The hero really shrank ~20%: the contiguous primary-green row span
   in the CTA's x band, measured from the pixels, before (44 CSS px)
   vs after (35 CSS px) at DPR 1.

Geometry comes from the DOM rects recorded in computed-evidence.json
(DPR 1, viewport 1280x800): the empty column centers in the MAIN area
at x ~= 754 (sidebar 236px), art box x 679..829, CTA x 654.2..853.8,
art y 290.9..413 after / 286.4..417.6 before (the column is 9px taller
before: same layout, button 44 vs 35), CTA y 522.1..557.1 after /
517.6..561.6 before. The script locates the runs by ink scan inside
those bands, not by hardcoding the y numbers.
"""
from PIL import Image
import collections, json, pathlib, sys

qa = pathlib.Path(__file__).parent
out = {"captures": {}, "art": {}, "hero": {}, "pairs": {}, "pass": True}
CX = 754          # the empty column's center (DOM-recorded)
ART_X = (679, 829)  # the art box's 150px band (DOM-recorded)
BTN_X = (654, 854)  # the CTA's x band, generous (DOM: 654.2..853.8)

def load(name):
    return Image.open(qa / name).convert("RGB")

def ink(img):
    px = list(img.getdata())
    modal = collections.Counter(px).most_common(1)[0][0]
    return sum(1 for p in px if p != modal) / len(px)

def mean_brightness(img):
    g = img.convert("L")
    return sum(g.getdata()) / (g.width * g.height)

# 1 + 2: non-blank, and the theme pairs really differ.
for phase in ("before", "after"):
    for theme in ("light", "dark"):
        r = ink(load(f"{phase}-empty-{theme}.png"))
        out["captures"][f"{phase}-{theme}"] = {"ink": round(r, 4)}
        if r <= 0.01:
            out["pass"] = False
for phase in ("before", "after"):
    d = abs(mean_brightness(load(f"{phase}-empty-light.png")) - mean_brightness(load(f"{phase}-empty-dark.png")))
    out["pairs"][phase] = round(d, 1)
    if d < 20:
        out["pass"] = False

def row_ink_count(im, y, x0, x1, bg, thresh=90):
    return sum(
        1 for x in range(x0, x1)
        if sum(abs(a - b) for a, b in zip(im.getpixel((x, y)), bg)) > thresh
    )

# 3: the art's STRENGTH halves. opacity .5 halves each stroke's contrast
# against the panel, not the pixel count (a halved stroke still differs
# from the background), so the honest metric is the mean absolute deviation
# from the panel background inside the art's run, not the ink ratio. The art
# is the FIRST inked run in the column (y scan 240..460, x in the art
# band); the run ends at the first >=4-row dry gap (before the title text,
# which sits ~22px under the art box).
def art_run(im, bg):
    counts = {y: row_ink_count(im, y, *ART_X, bg) for y in range(240, 460)}
    inked = {y for y, c in counts.items() if c >= 2}
    if not inked:
        return None
    top = min(inked)
    run_end = top
    dry = 0
    for y in range(top + 1, 460):
        if y in inked:
            run_end, dry = y, 0
        else:
            dry += 1
            if dry >= 4:
                break
    crop = im.crop((ART_X[0], top, ART_X[1], run_end + 1))
    px = list(crop.getdata())
    dev = sum(sum(abs(a - b) for a, b in zip(p, bg)) for p in px) / len(px)
    return dev, (top, run_end + 1)

for theme in ("light", "dark"):
    bg = load(f"after-empty-{theme}.png").getpixel((400, 230))  # the MAIN panel behind the art (the sidebar at x<236 has a different ground)
    b, band_b = art_run(load(f"before-empty-{theme}.png"), bg)
    a, band_a = art_run(load(f"after-empty-{theme}.png"), bg)
    ratio = a / b if b else 0
    out["art"][theme] = {"before_dev": round(b, 2), "after_dev": round(a, 2),
                         "ratio": round(ratio, 3), "band_before": list(band_b), "band_after": list(band_a)}
    if not (0.45 <= ratio <= 0.55):
        out["pass"] = False

# 4: the hero's green span shrinks 44 -> 35 (ratio 0.795, accept 0.75-0.85).
def hero_span(name):
    im = load(name)
    # sample the primary green from the CTA's middle (both phases keep the
    # button's vertical center near y 539: before 517.6..561.6, after
    # 522.1..557.1); the green is the dominant non-bg color in that pixel.
    ref = None
    for y in range(525, 555):
        p = im.getpixel((CX, y))
        if p != im.getpixel((60, 300)) and p[1] > max(p[0], p[2]) - 10:
            if abs(p[0] - p[2]) < 40:  # green-ish, not the cream bg
                ref = p
                break
    if ref is None:
        return None
    rows = []
    for y in range(490, 600):
        m = sum(1 for x in range(BTN_X[0], BTN_X[1], 2)
                if abs(im.getpixel((x, y))[0] - ref[0]) < 32 and
                   abs(im.getpixel((x, y))[1] - ref[1]) < 32 and
                   abs(im.getpixel((x, y))[2] - ref[2]) < 32)
        rows.append((y, m))
    span = [y for y, m in rows if m > 40]
    return (max(span) - min(span) + 1) if span else None, ref

for theme in ("light", "dark"):
    b = hero_span(f"before-empty-{theme}.png")
    a = hero_span(f"after-empty-{theme}.png")
    if not b or not a or not b[0] or not a[0]:
        out["pass"] = False
        out["hero"][theme] = {"error": "green span not located", "raw": [b, a]}
        continue
    ratio = a[0] / b[0] if b[0] else 0
    out["hero"][theme] = {"before_px": b[0], "after_px": a[0], "ratio": round(ratio, 3),
                          "note": "DPR 1 -> CSS px; DOM-recorded heights 44 -> 35"}
    if not (0.75 <= ratio <= 0.85):
        out["pass"] = False

(qa / "pil-verification.json").write_text(json.dumps(out, indent=1) + "\n")
print(json.dumps(out, indent=1))
sys.exit(0 if out["pass"] else 1)
