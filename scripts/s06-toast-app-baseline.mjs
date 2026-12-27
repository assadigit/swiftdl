
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const ROOT = "/home/z/my-project/swiftdl-work";
const APP_DIST = ROOT + "/app/dist";
const PORT = 8970;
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
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: "light" });
const p = await ctx.newPage();
await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
await p.waitForTimeout(2000);
// The app's OWN established toast: the limiter preset (Session 05).
await p.click("#btn-q-limit");
await p.evaluate(() => { const bs = [...document.querySelectorAll("#menu button")]; bs.find((x) => x.querySelector("span")?.textContent === "5.00 MB/s").click(); });
await p.waitForTimeout(500);
const lim = await p.evaluate(() => {
  const t = [...document.querySelectorAll(".toast")].pop();
  const span = t.querySelector("span:not(.t-ic)");
  return { text: span.textContent, client: span.clientWidth, scroll: span.scrollWidth, fits: span.clientWidth >= span.scrollWidth };
});
console.log("the app's own limiter toast:", JSON.stringify(lim));
await b.close();
serve.close();
