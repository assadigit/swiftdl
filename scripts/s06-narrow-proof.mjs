import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = "/home/z/my-project/swiftdl-work";
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-06");
const PORT = 8967;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };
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
for (const [theme, kind, name] of [["light", "shutdown", "23-narrow-light-shutdown-scrolled-full.png"], ["dark", "standby", "24-narrow-dark-standby-scrolled-full.png"]]) {
  const ctx = await b.newContext({ viewport: { width: 1100, height: 850 }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await p.goto(`http://127.0.0.1:${PORT}/?after=${kind}&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  const geo = await p.evaluate(() => {
    const strip = document.getElementById("t-strip");
    const out = { scrollWidth: strip.scrollWidth, clientWidth: strip.clientWidth, canR: getComputedStyle(strip).getPropertyValue("--can-r"), squares: {} };
    for (const btn of strip.querySelectorAll(".t-btn")) {
      const id = btn.id, r = btn.getBoundingClientRect();
      out.squares[id] = { label: btn.querySelector(".t-label").textContent, w: r.width, h: r.height, lines: btn.querySelector(".t-label").getClientRects().length, x: Math.round(r.x) };
    }
    return out;
  });
  console.log(theme, "initial geometry:", JSON.stringify({ scrollWidth: geo.scrollWidth, clientWidth: geo.clientWidth, after: geo.squares["btn-q-after"], folder: geo.squares["btn-q-folder"] }));
  // scroll until After Downloads is fully inside
  await p.evaluate(() => {
    const strip = document.getElementById("t-strip");
    const r = document.getElementById("btn-q-after").getBoundingClientRect();
    const cut = r.right - (strip.getBoundingClientRect().right);
    if (cut > 0) strip.scrollLeft += cut + 12;
  });
  await p.waitForTimeout(600);
  const after = await p.evaluate(() => {
    const strip = document.getElementById("t-strip");
    const r = document.getElementById("btn-q-after").getBoundingClientRect();
    const sr = strip.getBoundingClientRect();
    return { x: Math.round(r.x), w: r.width, fullyInside: r.left >= sr.left && r.right <= sr.right, scrollLeft: Math.round(strip.scrollLeft), canR: !!document.querySelector(".t-strip"), labelLines: document.getElementById("btn-q-after").querySelector(".t-label").getClientRects().length };
  });
  console.log(theme, "scrolled:", JSON.stringify(after));
  await p.screenshot({ path: join(OUT, name) });
  await ctx.close();
}
await b.close();
serve.close();
console.log("scrolled narrow captures written");
