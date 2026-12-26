import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
const DIST = "/home/z/my-project/swiftdl/app/dist";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const serve = createServer((req, res) => {
  try {
    const file = req.url.split("?")[0].replace("/", "/index.html") || "/index.html";
    const body = readFileSync(DIST + (req.url.split("?")[0] === "/" ? "/index.html" : req.url.split("?")[0]));
    res.writeHead(200, { "content-type": MIME[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(8933);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1120, height: 700 } });
await p.goto("http://127.0.0.1:8933/?torrent=seed");
await p.waitForTimeout(600);
const info = await p.evaluate(() => {
  const dl = document.querySelector(".row.downloading");
  if (!dl) return { found: false, statuses: [...document.querySelectorAll(".row")].map(r => r.className) };
  const r = dl.getBoundingClientRect();
  return { found: true, rect: { x: r.x, y: r.y, w: r.width, h: r.height }, bg: getComputedStyle(dl).backgroundColor, cls: dl.className };
});
console.log(JSON.stringify(info).slice(0, 400));
await p.screenshot({ path: "/home/z/my-project/swiftdl/docs/swiftdl-plus/qa/owner-report-1/main-list-highlight.png" });
await b.close(); serve.close();
