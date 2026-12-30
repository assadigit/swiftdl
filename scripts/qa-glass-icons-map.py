#!/usr/bin/env python3
"""Pixel-level icon-mapping check for the rendered toolbar (Pillow + numpy).

Usage: qa-glass-icons-map.py [qa-dir] [dpr]

Reads the crops scripts/qa-glass-icons.mjs leaves in qa-dir (default
docs/toolbar-refinement/qa/glass-icons), and for every theme × step asks:
which of the nine bundled PNGs of that theme is really inside each square?
Each candidate is fitted into the square art box the way CSS
object-fit: contain does (width-limited, centred) and composited over the
tile's own surface (sampled from the crop's corner — the pack's transparent
padding). The square PASSES when the candidate with the smallest mean
absolute difference is the action the square is named for, and the margin to
the runner-up is positive. Independent of file names and src attributes:
it is what the pixels show. Exit 1 if any square shows the wrong artwork.
"""
import os
import sys

import numpy as np
from PIL import Image

ACTIONS = ["new-download", "start-queue", "pause-queue", "resume-queue", "scheduler",
           "speed-limit", "after-download", "open-downloads-folder", "clear-list"]
STEPS = {"default": 60, "mid": 72, "wide": 88}  # --t-art CSS px per window step (v0.13.23: twice v0.13.22)
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BUNDLE = os.path.join(ROOT, "app", "ui", "public", "icons", "toolbar")


def fit(asset: Image.Image, box: int) -> Image.Image:
    """object-fit: contain into a box×box square, centred (object-position 50% 50%)."""
    w, h = asset.size
    scale = box / max(w, h)  # the pack's exports are landscape → width-limited
    nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
    canvas = Image.new("RGBA", (box, box), (0, 0, 0, 0))
    canvas.paste(asset.resize((nw, nh), Image.LANCZOS), ((box - nw) // 2, (box - nh) // 2))
    return canvas


def main(qa_dir: str, dpr: int) -> int:
    bad = 0
    for theme in ("light", "dark"):
        for step, css in STEPS.items():
            box = css * dpr
            print(f"[{theme}/{step}] box {box}×{box} device px — best match per square (MAD, 0–255):")
            for act in ACTIONS:
                shot = Image.open(os.path.join(qa_dir, f"tile-{theme}-{step}-{act}.png")).convert("RGB")
                W, H = shot.size
                # Playwright clips element shots outward to whole device px: the crop
                # may be up to a pixel larger than the box on either axis; every
                # alignment is tried.
                if not (box <= W <= box + 2 and box <= H <= box + 2):
                    raise SystemExit(f"{act}: crop {shot.size} does not match the {box} px box")
                arr = np.asarray(shot).astype(int)
                bg = tuple(int(v) for v in arr[0, 0])  # the corner is the PNG's transparent padding → the tile's surface
                rows = []
                for cand in ACTIONS:
                    expected = fit(Image.open(os.path.join(BUNDLE, theme, f"{cand}.png")).convert("RGBA"), box)
                    e = np.asarray(expected).astype(int)
                    a = e[..., 3:4] / 255.0
                    comp = e[..., :3] * a + np.array(bg) * (1 - a)
                    best = min(float(np.abs(comp - arr[dy:dy + box, dx:dx + box]).mean())
                               for dx in range(W - box + 1) for dy in range(H - box + 1))
                    rows.append((best, cand))
                rows.sort()
                ok = rows[0][1] == act and rows[0][0] < rows[1][0]
                bad += not ok
                print(f"   {'OK ' if ok else 'BAD'} {act:23} best={rows[0][1]:23} {rows[0][0]:5.2f}   runner-up={rows[1][1]:23} {rows[1][0]:5.2f}   bg={bg}")
    print(f"\n{'PASS' if not bad else 'FAIL'} — {54 - bad}/54 squares show their expected artwork")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "docs", "toolbar-refinement", "qa", "glass-icons"),
                  int(sys.argv[2]) if len(sys.argv) > 2 else 2))
