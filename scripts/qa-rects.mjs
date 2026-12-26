import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const DIST = "/home/z/my-project/swiftdl/app/dist";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const serve = createServer((req, res) => {
  try {
    const path = req.url.split("?")[0];
    const file = path === "/" ? "/index.html" : path;
    const body = readFileSync(DIST + file);
    res.writeHead(200, { "content-type": MIME[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(8932);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1120, height: 700 } });
await p.goto("http://127.0.0.1:8932/?torrent=seed");
await p.waitForTimeout(700);
const rects = await p.evaluate(() => {
  const out = {};
  const dl = document.querySelector(".row.downloading");
  if (dl) out.activeRow = dl.getBoundingClientRect().toJSON();
  const chev = document.querySelector("#tf-max-btn svg.ic");
  if (!chev) { // modal not open yet — open it
    const rows = [...document.querySelectorAll(".row")];
    const group = rows.find((r) => r.querySelector(".r-badge"));
    group?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0, detail: 1 }));
    group?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }
  return out;
});
await p.waitForTimeout(400);
const rects2 = await p.evaluate(() => {
  const out = {};
  const chev = document.querySelector("#tf-max-btn svg.ic");
  if (chev) out.chevron = chev.getBoundingClientRect().toJSON();
  const btn = document.querySelector("#tf-max-btn");
  if (btn) out.ddBtn = btn.getBoundingClientRect().toJSON();
  const dl = document.querySelector(".row.downloading");
  if (dl) {
    out.activeRow = dl.getBoundingClientRect().toJSON();
    out.activeBg = getComputedStyle(dl).backgroundColor;
  }
  return out;
});
console.log(JSON.stringify({ ...rects, ...rects2 }, null, 1));
await b.close(); serve.close();
