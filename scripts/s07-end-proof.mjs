#!/usr/bin/env node
// Toolbar-refinement Session 07 — the objective proof probe for the VLM
// round-1 findings: (1) the .t-sep divider's rendered contrast in both
// themes (is it a divider or whitespace?); (2) the Clear List chip's
// vertical center vs the squares' optical center; (3) the can-r scroll
// fade at the narrow width (does the mask actually paint?); (4) the Open
// Folder square's exact geometry vs its siblings (the dark run's "verify
// 90px" ask); (5) the chip's right-edge breathing room vs the concept's.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const PORT = 8962;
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
const probe = async (theme, width) => {
  const ctx = await b.newContext({ viewport: { width, height: 850 }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2400);
  const m = await p.evaluate(() => {
    const px = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; };
    const strip = document.querySelector(".t-strip");
    const sep = px(document.querySelector(".t-sep"));
    const clear = px(document.getElementById("btn-q-clear"));
    const folder = px(document.getElementById("btn-q-folder"));
    const after = px(document.getElementById("btn-q-after"));
    const sched = px(document.getElementById("btn-q-sched"));
    const row = px(document.querySelector(".h-queue"));
    const cs = getComputedStyle(document.querySelector(".t-sep"));
    const stripCs = getComputedStyle(strip);
    // pixel-sample the divider's center column and its flanking background
    const c = document.createElement("canvas");
    c.width = 6; c.height = 1;
    const g = c.getContext("2d");
    // sample through the page: draw the region using an SVG foreignObject is
    // not possible; instead read the computed colors of the divider + the
    // header background for the contrast math.
    const bgcs = getComputedStyle(document.querySelector("header"));
    return {
      theme: document.documentElement.dataset.theme ?? "auto",
      sep: { ...sep, bg: cs.backgroundColor, w: cs.width, h: cs.height },
      headerBg: bgcs.backgroundColor,
      clear: { ...clear },
      folder: { ...folder }, after: { ...after }, sched: { ...sched },
      row,
      strip: { canL: strip.classList.contains("can-l"), canR: strip.classList.contains("can-r"), mask: stripCs.maskImage || stripCs.webkitMaskImage, scrollW: strip.scrollWidth, clientW: strip.clientWidth, padBottom: stripCs.paddingBottom },
      window: { w: window.innerWidth },
    };
  });
  await ctx.close();
  return m;
};

const lum = (rgb) => {
  const m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(rgb);
  if (!m) return null;
  const [r, g, b2, a = 1] = [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
  const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return { L: 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b2), a };
};
const ratio = (a, b) => { const [hi, lo] = a.L >= b.L ? [a, b] : [b, a]; return ((hi.L * hi.a + lo.L * (1 - hi.a) + 0.05) / (lo.L + 0.05)); };

for (const theme of ["light", "dark"]) {
  const wide = await probe(theme, 1600);
  const narrow = await probe(theme, 1100);
  const sepL = lum(wide.sep.bg), hdrL = lum(wide.headerBg);
  console.log(`\n===== ${theme} =====`);
  console.log(`divider: ${wide.sep.w} x ${wide.sep.h}, bg ${wide.sep.bg}; header bg ${wide.headerBg}; contrast ratio ${(sepL && hdrL) ? ratio(sepL, hdrL).toFixed(2) : "?"}:1`);
  console.log(`centers: squares cy=${wide.folder.cy.toFixed(1)} (folder), chip cy=${wide.clear.cy.toFixed(1)}, divider cy=${wide.sep.cy.toFixed(1)}, row cy=${wide.row.cy.toFixed(1)} -> chip-vs-square delta ${(wide.clear.cy - wide.folder.cy).toFixed(1)}px, divider-vs-square delta ${(wide.sep.cy - wide.folder.cy).toFixed(1)}px`);
  console.log(`geometry: folder ${wide.folder.w.toFixed(1)}x${wide.folder.h.toFixed(1)} after ${wide.after.w.toFixed(1)}x${wide.after.h.toFixed(1)} sched ${wide.sched.w.toFixed(1)}x${wide.sched.h.toFixed(1)}`);
  console.log(`right edge: chip right=${wide.clear.x + wide.clear.w} window=${wide.window.w} -> gap ${(wide.window.w - (wide.clear.x + wide.clear.w)).toFixed(1)}px; row right=${wide.row.x + wide.row.w}`);
  console.log(`narrow strip: can-l=${narrow.strip.canL} can-r=${narrow.strip.canR} scrollW=${narrow.strip.scrollW} clientW=${narrow.strip.clientW} mask=${JSON.stringify(narrow.strip.mask).slice(0, 60)}`);
}
await b.close();
serve.close();
