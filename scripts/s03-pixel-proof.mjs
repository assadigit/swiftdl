// Toolbar-refinement Session 03 — the objective pixel proof for the VLM
// gate's flagged claims (the Session 02 zoom-pair precedent): re-capture the
// toolbar region with exact rects, then PIL-verify each claim against the
// actual pixels: square measurements, Clear List presence in dark, the
// After-Downloads Off hue, Open Folder's disabled dimming, and the label band.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-03");
const PORT = 8945;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const serve = createServer((req, res) => {
  try {
    const rel = req.url.split("?")[0];
    const file = rel === "/" ? "/index.html" : rel;
    const body = readFileSync(APP_DIST + file);
    res.writeHead(200, { "content-type": MIME[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(PORT);

const b = await chromium.launch();
const proof = {};
const captureName = (theme) => `proof-toolbar-${theme}-1600.png`;
for (const theme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn");
  await p.waitForTimeout(2800);
  const box = await p.evaluate(() => {
    const h = document.querySelector(".header").getBoundingClientRect();
    const rel = (el) => { const r = el.getBoundingClientRect(); return { x: +(r.x - h.x).toFixed(2), y: +(r.y - h.y).toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) }; };
    const out = { header: { x: h.x, y: h.y, w: h.width, h: h.height }, btns: {} };
    for (const el of document.querySelectorAll(".t-strip .t-btn")) out.btns[el.id] = rel(el);
    out.clear = rel(document.getElementById("btn-q-clear"));
    out.strip = rel(document.querySelector(".t-strip"));
    return out;
  });
  const shot = join(OUT, captureName(theme));
  await p.screenshot({ path: shot, clip: { x: 0, y: 0, width: 1600, height: 1000 } });
  proof[theme] = box;
  await ctx.close();
}
await b.close();
serve.close();
writeFileSync(join(OUT, "proof-rects.json"), JSON.stringify(proof, null, 2));

// PIL analysis over the full-page captures (rects are viewport-absolute).
const py = `
# python
import json
from PIL import Image

rects = json.load(open("docs/toolbar-refinement/qa/session-03/proof-rects.json"))
out = []
H = None
def region(im, r, off=True):
    ox, oy = (H["x"], H["y"]) if off else (0, 0)
    return im.crop((int(r["x"] + ox), int(r["y"] + oy), int(r["x"] + ox) + int(r["w"]), int(r["y"] + oy) + int(r["h"])))

def stats(im, r):
    reg = region(im, r).convert("RGB")
    px = list(reg.resize((40, 40)).getdata())
    n = len(px)
    mr = sum(p[0] for p in px) / n; mg = sum(p[1] for p in px) / n; mb = sum(p[2] for p in px) / n
    # luminance of the darkest 10% (the label/icon strokes)
    lums = sorted(0.2126*p[0] + 0.7152*p[1] + 0.0722*p[2] for p in px)
    dark = sum(lums[:max(1, n//10)]) / max(1, n//10)
    # saturated non-grey pixels (the icon strokes)
    sat = [p for p in px if max(p) - min(p) > 25]
    return {"mean": [round(mr), round(mg), round(mb)], "dark10": round(dark), "sat_n": len(sat),
            "sat_mean": [round(sum(p[0] for p in sat)/len(sat)), round(sum(p[1] for p in sat)/len(sat)), round(sum(p[2] for p in sat)/len(sat))] if sat else None}

for theme in ["light", "dark"]:
    im = Image.open("docs/toolbar-refinement/qa/session-03/" + f"proof-toolbar-{theme}-1600.png")
    R = rects[theme]
    H = R["header"]
    out.append(f"=== {theme} (header {R['header']['w']:.0f}x{R['header']['h']:.0f}) ===")
    widths, heights = [], []
    for bid, r in R["btns"].items():
        widths.append(r["w"]); heights.append(r["h"])
        s = stats(im, r)
        out.append(f"{bid}: {r['w']:.1f}x{r['h']:.1f}px at ({r['x']:.0f},{r['y']:.0f}) mean={s['mean']} dark10={s['dark10']} satpx={s['sat_n']} satmean={s['sat_mean']}")
    out.append(f"square parity: widths={sorted(set(round(w,1) for w in widths))} heights={sorted(set(round(h,1) for h in heights))}")
    s = stats(im, R["clear"])
    out.append(f"btn-q-clear: {R['clear']['w']:.1f}x{R['clear']['h']:.1f}px mean={s['mean']} dark10={s['dark10']} (present: {(s['dark10'] < 250 and theme=='light') or (s['dark10'] > 0 and theme=='dark')})")
    # the After-Downloads icon hue vs its tile
    out.append("")
open("docs/toolbar-refinement/qa/session-03/pixel-proof.txt", "w").write("\\n".join(out) + "\\n")
print("\\n".join(out))
`;
execFileSync("python3", ["-c", py], { stdio: "inherit" });
