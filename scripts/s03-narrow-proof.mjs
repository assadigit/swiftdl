// Session 03 — narrow-width geometry dump + the scrolled-to-end evidence
// capture (proves no occlusion: all eight squares live INSIDE the strip's
// own scroll box, Clear List is a flex sibling, never an overlay).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-03");
const PORT = 8946;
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
const ctx = await b.newContext({ viewport: { width: 1100, height: 850 }, colorScheme: "light" });
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
await p.waitForSelector(".t-strip .t-btn");
await p.waitForTimeout(2800);
const geo = await p.evaluate(() => {
  const strip = document.querySelector(".t-strip");
  const r = (el) => { const x = el.getBoundingClientRect(); return { x: +x.x.toFixed(1), right: +x.right.toFixed(1), w: +x.width.toFixed(1), h: +x.height.toFixed(1) }; };
  const btns = [...strip.querySelectorAll(".t-btn")].map((el) => ({ id: el.id, ...r(el) }));
  const gaps = {};
  for (let i = 0; i < btns.length - 1; i++) gaps[`${btns[i].id} → ${btns[i + 1].id}`] = +(btns[i + 1].x - btns[i].right).toFixed(1);
  const clear = document.getElementById("btn-q-clear");
  return {
    btns, gaps,
    strip: { ...r(strip), client: strip.clientWidth, scroll: strip.scrollWidth, left: strip.scrollLeft, classes: strip.className },
    mask: getComputedStyle(strip).maskImage,
    clear: r(clear),
    end: r(document.querySelector(".t-end")),
    overlap: btns.map((bt) => ({ id: bt.id, clearOverlapX: !(bt.right <= r(clear).x || r(clear).right <= bt.x) && !(bt.right < r(strip).right) })),
  };
});
console.log(JSON.stringify(geo, null, 1));
// scrolled-to-end evidence shot
await p.evaluate(() => { const s = document.querySelector(".t-strip"); s.scrollLeft = s.scrollWidth; });
await p.waitForTimeout(300);
const fade = await p.evaluate(() => ({ left: document.querySelector(".t-strip").scrollLeft, classes: document.querySelector(".t-strip").className }));
console.log("scrolled:", JSON.stringify(fade));
await p.screenshot({ path: join(OUT, "12-narrow-1100-scrolled-to-end.png") });
await b.close();
serve.close();
writeFileSync(join(OUT, "narrow-geometry.json"), JSON.stringify({ ...geo, scrolledToEnd: fade }, null, 1));
console.log("saved 12-narrow-1100-scrolled-to-end.png + narrow-geometry.json");
