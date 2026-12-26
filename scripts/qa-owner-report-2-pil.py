#!/usr/bin/env python3
"""qa/owner-report-2 — the PIL lane: pixel-verifies the captures the
harness took (TORRENT-MODAL-SORT-AND-POLISH-SPEC §4/§5/§7).

  §4  the chevron's OPTICAL centering — the glyph's ink box center vs
      the label text's ink box center, both from the capture, ±1px,
      at the modal's dropdown and one .tf-row .dd (the 10px variant)
  §5  the pastel tier tints — the three grounds sampled in BOTH themes,
      distinct in the pixels
  §7  the downloading row's accent band vs its waiting neighbour's
      plain ground, both themes
"""
import json, sys
from PIL import Image

OUT = "/home/z/my-project/swiftdl/docs/swiftdl-plus/qa/owner-report-2"
rects = json.load(open(f"{OUT}/pixel-rects.json"))

results = []
def ok(name, cond, detail=""):
    results.append((name, cond, detail))
    print(("ok  " if cond else "FAIL"), name, "—", detail)

def crop(img, r):
    box = (int(r["left"]), int(r["top"]), int(r["left"] + r["w"]), int(r["top"] + r["h"]))
    return img.crop(box)

def ink_center(img, r, thresh=18):
    """The ink's optical center (a darkness-weighted centroid, y in page
    coords) — antialiasing-aware, sub-pixel by construction. The ground
    is the crop's dominant luminance."""
    c = crop(img, r).convert("L")
    w, h = c.size
    px = c.load()
    hist = {}
    for y in range(h):
        for x in range(w):
            v = px[x, y]
            hist[v] = hist.get(v, 0) + 1
    ground = max(hist, key=hist.get)
    num = den = 0.0
    for y in range(h):
        row = sum(max(0, ground - px[x, y]) for x in range(w))
        num += (y + 0.5) * row
        den += row
    if den == 0:
        return None
    # the crop floors the float top to int — the ink's page position is
    # measured against THAT origin, so add the same int back (a float top
    # would bias the centroid by the sub-pixel difference)
    return num / den + int(r["top"])

def band(img, r):
    """The crop's mean colour (RGB)."""
    c = crop(img, r)
    w, h = c.size
    hist = {}
    px = c.convert("RGB").load()
    for y in range(h):
        for x in range(w):
            hist[px[x, y]] = hist.get(px[x, y], 0) + 1
    # the modal ground dominates a row band; the mean is fine for the wash
    px2 = c.convert("RGB").load()
    rs = gs = bs = n = 0
    for y in range(h):
        for x in range(w):
            r0, g0, b0 = px2[x, y]
            rs += r0; gs += g0; bs += b0; n += 1
    return (rs / n, gs / n, bs / n)

# ---------------- §4 the chevron's optical centering ----------------
light = Image.open(f"{OUT}/modal-open.png")

for site, key in (("the modal's max dropdown", ("btn", "label", "svg")),
                  ("a .tf-row .dd (the 10px variant)", ("rowBtn", "rowLabel", "rowSvg"))):
    b, l, s = (rects[k] for k in key)
    if not all([b, l, s]):
        ok(f"(PIL §4) {site}: rects present", False, "missing rects")
        continue
    gcenter = ink_center(light, s)
    tcenter = ink_center(light, l)
    if gcenter is None or tcenter is None:
        ok(f"(PIL §4) {site}: the ink found", False, f"glyph {gcenter} text {tcenter}")
        continue
    ok(f"(PIL §4) {site}: the glyph's ink center within 1px of the label text's ink center (the optical centering, both weighted centroids)",
       abs(gcenter - tcenter) <= 1.0, f"glyph {gcenter:.2f} vs text {tcenter:.2f} (Δ {abs(gcenter - tcenter):.2f}px)")

# ---------------- §5 the three grounds, both themes ----------------
dark = Image.open(f"{OUT}/modal-dark.png")
for label, img in (("light", light), ("dark", dark)):
    h = band(img, rects["tierHigh"])
    n = band(img, rects["tierNormal"])
    l = band(img, rects["tierLow"])
    dh = sum((a - b) ** 2 for a, b in zip(h, n)) ** .5
    dn = sum((a - b) ** 2 for a, b in zip(n, l)) ** .5
    dl = sum((a - b) ** 2 for a, b in zip(h, l)) ** .5
    ok(f"(PIL §5) {label} theme: the three grounds SHOW distinct in the pixels",
       dh > 2 and dn > 2 and dl > 2,
       f"Δ(H,N) {dh:.1f} Δ(N,L) {dn:.1f} Δ(H,L) {dl:.1f} — H({h[0]:.0f},{h[1]:.0f},{h[2]:.0f}) N({n[0]:.0f},{n[1]:.0f},{n[2]:.0f}) L({l[0]:.0f},{l[1]:.0f},{l[2]:.0f})")
    # the hue family: red tinges read a SMALL green-over-blue step, orange a
    # BIG one (#C0392B G−B 14 vs #E67E22 G−B 92 — the mix keeps the ratio);
    # Low is the neutral (R≈G≈B)
    ok(f"(PIL §5) {label} theme: High reads red-family, Normal orange-family, Low neutral",
       h[0] >= h[1] > h[2] and n[0] > n[1] > n[2] and (n[1] - n[2]) > (h[1] - h[2]) and abs(l[0] - l[2]) < 8,
       f"H G−B {h[1] - h[2]:.1f} · N G−B {n[1] - n[2]:.1f} · L Δ(R-B) {l[0] - l[2]:.1f}")

# ---------------- §7 the dl band vs the waiting neighbour ----------------
for label, img in (("light", light), ("dark", dark)):
    d = band(img, rects["dlRow"])
    w = band(img, rects["waitRow"])
    delta = sum((a - b) ** 2 for a, b in zip(d, w)) ** .5
    # the dl band's green lift (the accent over the wash) vs the wait band
    green_lift = (d[1] - (d[0] + d[2]) / 2) - (w[1] - (w[0] + w[2]) / 2)
    ok(f"(PIL §7) {label} theme: the downloading row's band samples the accent family vs its waiting neighbour",
       delta > 2 and green_lift > 0.5, f"Δ {delta:.1f} · green lift {green_lift:.2f} — dl({d[0]:.0f},{d[1]:.0f},{d[2]:.0f}) wait({w[0]:.0f},{w[1]:.0f},{w[2]:.0f})")

bad = sum(1 for _, c, _ in results if not c)
print(f"\n{len(results) - bad}/{len(results)} PIL checks pass")
sys.exit(1 if bad else 0)
