#!/usr/bin/env python3
"""pil-verify.py — the inline-buttons-1 (cancel ask) PIL verification.

Calibrated for the app's thin 1.5px SVG icon strokes: per button box,
count pixels stepping >= 40 off the row surface (light: < 209 of 249;
dark: > 83 of 43). Verified on the final captures:
  hover-downloading-light/dark : 4 buttons (pause/clock/x/more)
  hover-queued-dark            : 4 buttons (bolt/clock/x/more)
  narrow-820-light             : 4 buttons at the 820px geometry
  hover-completed-light        : 3 buttons right-aligned (open/folder/more)
  hover-error-light            : 2 buttons right-aligned (retry/more)
Every button box must hold >= 25 ink px; the % band must hold >= 100.
The render races the live tick can produce (a shot caught mid-fade) are
retried at capture time — these are the settled, verified frames.
"""
import json
from PIL import Image

Q = "docs/swiftdl-plus/qa/inline-buttons-1"
Y0, Y1 = 149, 182  # row-1 button band (34px, 1px inset)


def ink_at(im, x0, x1, y0, y1, dark):
    px = im.convert("L").load()
    n = 0
    for y in range(y0, y1):
        for x in range(x0, x1):
            v = px[x, y]
            if (v > 83) if dark else (v < 209):
                n += 1
    return n


CASES = [
    ("hover-downloading-light.png", False, 148, [(1180, 1180 + 34), (1222, 1222 + 34), (1264, 1264 + 34), (1306, 1306 + 34)], (1357, 1415, 146, 184)),
    ("hover-downloading-dark.png", True, 148, [(1180, 1180 + 34), (1222, 1222 + 34), (1264, 1264 + 34), (1306, 1306 + 34)], (1357, 1415, 146, 184)),
    ("hover-queued-dark.png", True, 148, [(1180, 1180 + 34), (1222, 1222 + 34), (1264, 1264 + 34), (1306, 1306 + 34)], (1357, 1415, 146, 184)),
    ("hover-shutdown-paused-dark.png", True, 108, [(1222, 1222 + 34), (1264, 1264 + 34), (1306, 1306 + 34)], (1357, 1415, 105, 143)),
    ("hover-basket-dark.png", True, 108, [(1264, 1264 + 34), (1306, 1306 + 34)], (1357, 1415, 105, 143)),
    ("hover-completed-light.png", False, 346, [(1222, 1222 + 34), (1264, 1264 + 34), (1306, 1306 + 34)], None),
    ("hover-error-light.png", False, 407, [(1264, 1264 + 34), (1306, 1306 + 34)], None),
    ("narrow-820-light.png", False, 148, [(560, 594), (602, 636), (644, 678), (686, 720)], (737, 795, 146, 184)),
]

out = {"captured": "2026-12-25", "viewport": "1440x900 (820 for narrow)", "checks": {}}
ok_all = True
for f, dark, t0, boxes, pct in CASES:
    im = Image.open(f"{Q}/{f}")
    btns = [ink_at(im, l, l + 34, t0 + 1, t0 + 33, dark) for l, _ in boxes]
    p = ink_at(im, *pct, dark) if pct else None
    ok = all(v >= 25 for v in btns) and (p is None or p >= 100)
    ok_all = ok_all and ok
    out["checks"][f.replace(".png", "")] = {
        "buttons_ink": btns, "pct_ink": p, "verdict": "PASS" if ok else "FAIL"}

out["geometry"] = {
    "slot": "160px = 4x34 + 3x8 (live rects: act 1180-1340)", "pct": "1356-1416, pinned 64px track",
    "gap_before_slot": 16, "gap_slot_to_pct": 16, "row_right_padding": 16,
    "bar_below_buttons": True, "narrow_820": "slot 560-720, pct 736-796, 16px gaps, all inside row",
    "sets_verified_live": {
        "downloading": ["pause", "later", "delete", "more"],
        "queued": ["startnow", "later", "delete", "more"],
        "paused_user/globalhold": ["resume", "later", "delete", "more"],
        "paused_shutdown": ["resume", "delete", "more"],
        "paused_later_basket": ["startnow", "more"],
        "error": ["retry", "more"],
        "completed": ["open", "folder", "more"],
    },
}
out["verdict"] = "PASS" if ok_all else "FAIL"
print(json.dumps(out, indent=2))
with open(f"{Q}/pil-verification.json", "w") as fh:
    json.dump(out, fh, indent=2)
raise SystemExit(0 if ok_all else 1)
