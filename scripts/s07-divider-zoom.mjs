#!/usr/bin/env node
// Toolbar-refinement Session 07 — the round-2 follow-up evidence: 2× DPI
// zoom crops of the Clear List divider (light + dark) answering the states
// run's one conditional ask, plus the confirm-dialog re-capture without
// the stray "Settings saved" toast (the capture flow saved Settings first;
// this run waits the toast out before clicking Clear List).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-07");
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
// The 2× DPI divider zoom crops (the states run's conditional ask).
for (const theme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: theme, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  const box = await p.evaluate(() => {
    const folder = document.getElementById("btn-q-folder").getBoundingClientRect();
    const clear = document.getElementById("btn-q-clear").getBoundingClientRect();
    const x = Math.max(0, folder.right - 30);
    return { x, y: folder.y, width: Math.min(clear.right + 24, window.innerWidth) - x, height: folder.height };
  });
  await p.screenshot({ path: join(OUT, `14-divider-zoom-${theme}-2x.png`), clip: box });
  console.log(`captured 14-divider-zoom-${theme}-2x.png`, JSON.stringify(box));
  await ctx.close();
}
// The confirm dialog, re-captured with the save toast waited out.
{
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: "light" });
  const p = await ctx.newPage();
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.click("#btn-settings");
  await p.waitForSelector("#dlg-settings[open]", { timeout: 8000 });
  if (!await p.evaluate(() => document.getElementById("set-clear-confirm").checked)) {
    await p.evaluate(() => { document.getElementById("set-clear-confirm").click(); });
  }
  await p.click("#form-settings button[type=submit]");
  await p.waitForTimeout(3400); // the "Settings saved" toast lives 2800ms
  await p.click("#btn-q-clear");
  await p.waitForTimeout(400);
  const toasts = await p.evaluate(() => document.querySelectorAll(".toast").length);
  await p.screenshot({ path: join(OUT, "11-clear-confirm-dialog-light-1600.png") });
  console.log("re-captured 11-clear-confirm-dialog-light-1600.png; stray toasts present:", toasts);
  await ctx.close();
}
await b.close();
serve.close();
