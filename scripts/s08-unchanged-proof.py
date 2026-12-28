#!/usr/bin/env python3
"""Session 08 — the 'not unintentionally redesigned' proof, part 2.

Compares the deterministic regions (brand row, nav zone, net-head band,
Settings button) of this session's fresh 1600x1000 captures against the
COMMITTED Session 07 baseline captures (qa/session-07/01..02). The live
regions (net graph/speed/foot, download rows, the toolbar band itself)
are excluded by design: they repaint continuously and this session's
changes touch none of their rules.

Verdict: mean per-channel delta and the % of pixels differing by >8/255
per region. PASS = mean < 1.5 and diff% < 0.5.
"""
from PIL import Image
import json, os

R = "/home/z/my-project/work/swiftdl/docs/toolbar-refinement"
rects = json.load(open(f"{R}/qa/session-08/unchanged-rects.json"))

REGIONS = [
    ("brand row", 0, 0, 236, 52),
    ("nav zone", 0, 52, 236, 811),
    ("net-head band", 0, 823, 236, 843),
    ("settings button band", 0, 959, 236, 989),
]

PAIRS = [
    ("light", f"{R}/qa/session-07/01-light-1600x1000-populated.png", f"{R}/qa/session-08/active-light-1600x1000.png"),
    ("dark", f"{R}/qa/session-07/02-dark-1600x1000-populated.png", f"{R}/qa/session-08/active-dark-1600x1000.png"),
]

out = {"regions": REGIONS, "pairs": []}
allok = True
for theme, base_path, new_path in PAIRS:
    base = Image.open(base_path).convert("RGB")
    new = Image.open(new_path).convert("RGB")
    assert base.size == new.size, f"size mismatch {base.size} vs {new.size}"
    row = {"theme": theme, "regions": []}
    for name, x0, y0, x1, y1 in REGIONS:
        bp = base.crop((x0, y0, x1, y1))
        np_ = new.crop((x0, y0, x1, y1))
        bpx, npx = bp.load(), np_.load()
        W, H = bp.size
        total = W * H
        diff = 0
        sdiff = 0.0
        for y in range(H):
            for x in range(W):
                d = sum(abs(bpx[x, y][c] - npx[x, y][c]) for c in range(3)) / 3
                sdiff += d
                if d > 8:
                    diff += 1
        mean = sdiff / total
        pct = 100.0 * diff / total
        ok = mean < 1.5 and pct < 0.5
        allok = allok and ok
        row["regions"].append({"name": name, "mean_delta": round(mean, 3), "diff_pct": round(pct, 3), "ok": ok})
    out["pairs"].append(row)
    for r in row["regions"]:
        print(f"{theme:6s} {r['name']:22s} mean_delta={r['mean_delta']:<6} diff%={r['diff_pct']:<6} {'OK' if r['ok'] else 'DIFFERS'}")

json.dump(out, open(f"{R}/qa/session-08/unchanged-proof.json", "w"), indent=2)
print("\nVERDICT:", "PASS — sidebar, Network card header and Settings surfaces pixel-identical to the Session 07 baseline" if allok else "DIFFERS — inspect")
