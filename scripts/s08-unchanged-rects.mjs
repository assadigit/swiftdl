#!/usr/bin/env node
// Session 08 — the "not unintentionally redesigned" proof, part 1: dump the
// deterministic-region rects from the running build (the layout is shared
// with the Session 07 captures; only the toolbar band changed this session).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";

const APP_DIST = "app/dist";
createServer((req, res) => {
  try {
    const rel = req.url.split("?")[0];
    const file = rel === "/" ? "/index.html" : rel;
    const body = readFileSync(APP_DIST + file);
    res.writeHead(200, { "content-type": file.endsWith(".html") ? "text/html" : file.endsWith(".js") ? "text/javascript" : file.endsWith(".css") ? "text/css" : "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(8974);

const b = await chromium.launch();
const rects = {};
for (const theme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await p.goto(`http://127.0.0.1:8974/?winctrls=1`);
  await p.waitForSelector(".t-btn");
  await new Promise((r) => setTimeout(r, 700));
  rects[theme] = await p.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return { y: b.y, bottom: b.bottom, x: b.x, right: b.right }; };
    return {
      nav: r(document.querySelector(".nav")),
      netHead: r(document.querySelector(".net-head")),
      netSpeed: r(document.querySelector(".net-speed")),
      settingsBtn: r(document.getElementById("btn-settings")),
      brand: r(document.querySelector(".side-top")),
      header: r(document.querySelector(".header")),
    };
  });
  await ctx.close();
}
writeFileSync("docs/toolbar-refinement/qa/session-08/unchanged-rects.json", JSON.stringify(rects, null, 2));
console.log(JSON.stringify(rects, null, 1));
await b.close();
process.exit(0);
