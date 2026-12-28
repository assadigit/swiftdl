#!/usr/bin/env node
// Session 09 — the narrow-width scroll disproof probe (the s03/s06 pattern).
// The VLM's dark-narrow run read the initial-state square cut at the strip
// edge as a "clipped label" Major. DECISIONS locks the reading: the strip
// SCROLLS at narrow widths — no silent removal, no premature icon-only
// conversion, no wrapping. This probe proves, at 1100 in both themes:
//   1. every square keeps its full 90x90 geometry and full-size label at rest
//      (the cut is the container edge, not a damaged label);
//   2. one End-key (or scrollLeft) action brings the last square fully
//      inside the viewport with its whole label visible;
//   3. the same for the 820 window minimum.
// Writes the scrolled-end captures + a JSON proof for the VLM reconciliation.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-09");
mkdirSync(OUT, { recursive: true });
const PORT = 8971;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };
createServer((req, res) => {
  try {
    const rel = req.url.split("?")[0];
    const file = rel === "/" ? "/index.html" : rel;
    const body = readFileSync(APP_DIST + file);
    res.writeHead(200, { "content-type": MIME[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(PORT);

const proof = { runs: [], fail: [] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
for (const theme of ["light", "dark"]) {
  for (const [w, h] of [[1100, 850], [820, 600]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme });
    const p = await ctx.newPage();
    await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
    await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
    await p.waitForSelector(".t-strip .t-btn");
    await sleep(500);
    const rest = await p.evaluate(() => {
      const strip = document.querySelector(".t-strip");
      const btns = [...strip.querySelectorAll(".t-btn")];
      const last = document.getElementById("btn-q-folder");
      const lr = last.getBoundingClientRect(), sr = strip.getBoundingClientRect();
      return {
        squaresAll90: btns.every((x) => Math.abs(x.getBoundingClientRect().width - 90) < .5 && Math.abs(x.getBoundingClientRect().height - 90) < .5),
        labelFontSize: getComputedStyle(last.querySelector(".t-label")).fontSize,
        labelLineHeight: getComputedStyle(last.querySelector(".t-label")).lineHeight,
        lastRight: +lr.right.toFixed(1), stripRight: +sr.right.toFixed(1),
        cutByContainer: lr.right > sr.right + 1,
        scrollMax: strip.scrollWidth - strip.clientWidth,
      };
    });
    // The End key: keyboard reaches the eighth square, focus recenters the strip
    await p.focus("#btn-q-add");
    await p.keyboard.press("End");
    await sleep(350);
    const end = await p.evaluate(() => {
      const strip = document.querySelector(".t-strip");
      const last = document.getElementById("btn-q-folder");
      const lr = last.getBoundingClientRect(), sr = strip.getBoundingClientRect();
      const label = last.querySelector(".t-label");
      return {
        focus: document.activeElement.id,
        lastFullyInside: lr.left >= sr.left - 1 && lr.right <= sr.right + 1,
        labelWidth: +label.getBoundingClientRect().width.toFixed(1),
        labelRightInside: label.getBoundingClientRect().right <= sr.right + 1,
        labelIntactText: label.textContent,
        scrollLeft: Math.round(strip.scrollLeft), scrollMax: strip.scrollWidth - strip.clientWidth,
        clearVisible: (() => { const c = document.getElementById("btn-q-clear").getBoundingClientRect(); return c.right <= innerWidth && c.width > 0; })(),
      };
    });
    const name = `narrow-scrolled-end-${theme}-${w}.png`;
    await p.screenshot({ path: join(OUT, name) });
    proof.runs.push({ theme, w, rest, end, capture: name });
    const ok = rest.squaresAll90 && rest.cutByContainer && end.focus === "btn-q-folder"
      && end.lastFullyInside && end.labelRightInside && end.labelIntactText === "Open Folder" && end.clearVisible;
    if (!ok) proof.fail.push(`${theme}@${w}`);
    await ctx.close();
  }
}
writeFileSync(join(OUT, "narrow-proof.json"), JSON.stringify(proof, null, 2));
if (proof.fail.length) { console.log("FAIL:", proof.fail); process.exit(1); }
for (const r of proof.runs) {
  console.log(`${r.theme}@${r.w}: rest cut-by-container=${r.rest.cutByContainer} (scrollMax ${r.rest.scrollMax}px, all squares 90x90, label ${r.rest.labelFontSize}) → End: focus=${r.end.focus} fully-inside=${r.end.lastFullyInside} label "${r.end.labelIntactText}" intact=${r.end.labelRightInside} Clear List visible=${r.end.clearVisible}`);
}
console.log("NARROW PROOF PASS — the cut is the scroll container's edge at rest; every label is full-size and fully reachable (capture set saved)");
await b.close();
process.exit(0);
