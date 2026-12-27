
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const ROOT = "/home/z/my-project/swiftdl-work";
const APP_DIST = ROOT + "/app/dist";
const PORT = 8969;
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
await p.waitForTimeout(1500);
const cands = ["Speed limited to 5.00 MB/s", "Speed limit removed", "Will download next", "Shutdown cancelled — downloads resume as the schedule allows", "After downloads — standby", "After downloads — do nothing"];
const out = await p.evaluate((cands) => {
  const res = {};
  const host = document.getElementById("toasts");
  for (const c of cands) {
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span class="t-ic ok">${""}</span><span>${c}</span>`;
    host.append(el);
    const span = el.querySelector("span:last-child");
    res[c] = { pillW: Math.round(el.getBoundingClientRect().width), client: span.clientWidth, scroll: span.scrollWidth, fits: span.clientWidth >= span.scrollWidth };
    el.remove();
  }
  return res;
}, cands);
console.log(JSON.stringify(out, null, 2));
await b.close();
serve.close();
