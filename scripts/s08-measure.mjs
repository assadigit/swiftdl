#!/usr/bin/env node
// Toolbar-refinement Session 08 — the PRE-TUNING measurement probe.
// Investigate first (the Session 04–07 pattern): objective numbers from the
// running built app BEFORE any CSS change, so every tuning decision carries
// its before-measurement. Output: qa/session-08/measure-before.json (+ a
// few crops in qa/session-08/measure/).
//
// Measures, both themes:
//   A. geometry at 1600/1366/1100/820 (squares, icon box, strip scroll,
//      Clear List pinned, label band)
//   B. the state ladder's computed styles (resting / hover / active /
//      disabled / focus-visible) — effective colors derived in-page
//   C. WCAG contrast for the toolbar's text/indicator tokens on their real
//      surfaces (labels, CTA, chip, status words, focus ring)
//   D. the armed rings' effective ring color on their surfaces
//   E. the end block (divider ink, divider→chip distances, centers)
//   F. the toast long-copy fit (scrollWidth vs clientWidth)
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-08");
mkdirSync(OUT, { recursive: true });
mkdirSync(join(OUT, "measure"), { recursive: true });

const PORT = 8968;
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

const b = await chromium.launch();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function sheet(theme, width, height, query = "") {
  const ctx = await b.newContext({ viewport: { width, height }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await p.goto(`http://127.0.0.1:${PORT}/${query}`);
  await p.waitForSelector(".t-btn", { state: "attached" });
  await sleep(450);
  return { ctx, p };
}

const R = { geometry: [], ladder: [], contrast: [], rings: [], endblock: [], toast: null };

// ---- in-page helpers -------------------------------------------------------
const CONTRAST_JS = `(() => {
  const lum = (r,g,b) => { const f = c => { c/=255; return c<=.03928 ? c/12.92 : Math.pow((c+.055)/1.055, 2.4); };
    return .2126*f(r)+.7152*f(g)+.0722*f(b); };
  const ratio = (a,b) => { const l1=lum(...a), l2=lum(...b); const [hi,lo]=l1>l2?[l1,l2]:[l2,l1]; return (hi+.05)/(lo+.05); };
  const parse = s => { const m = s.match(/rgba?\\(([\\d.]+), ?([\\d.]+), ?([\\d.]+)(?:, ?([\\d.]+))?\\)/);
    return m ? [+m[1],+m[2],+m[3], m[4]===undefined?1:+m[4]] : null; };
  const over = (fg, bg) => { const a = fg[3]; return [0,1,2].map(i => Math.round(fg[i]*a + bg[i]*(1-a))); };
  return { lum, ratio, parse, over };
})()`;

// A. geometry ---------------------------------------------------------------
for (const theme of ["light", "dark"]) {
  for (const [w, h] of [[1600, 1000], [1366, 850], [1100, 850], [820, 600]]) {
    const { ctx, p } = await sheet(theme, w, h, "?winctrls=1");
    const g = await p.evaluate(() => {
      const strip = document.querySelector(".t-strip");
      const btns = [...document.querySelectorAll(".t-strip .t-btn")];
      const art = document.querySelector(".t-art");
      const clear = document.getElementById("btn-q-clear");
      const clr = clear.getBoundingClientRect(), sr = strip.getBoundingClientRect();
      return {
        squares: btns.map((x) => { const r = x.getBoundingClientRect(); return [+r.width.toFixed(1), +r.height.toFixed(1)]; }),
        artSize: art.getBoundingClientRect().width,
        strip: { scrollW: strip.scrollWidth, clientW: strip.clientWidth, scrolls: strip.scrollWidth > strip.clientWidth + 1 },
        clearVisible: clr.right <= innerWidth && clr.width > 0, clearX: +clr.x.toFixed(1), stripRight: +sr.right.toFixed(1),
        bodyOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        labels: btns.map((x) => x.querySelector(".t-label").textContent),
      };
    });
    R.geometry.push({ theme, w, ...g });
    await ctx.close();
  }
}

// B/C. state ladder + contrast ----------------------------------------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await sheet(theme, 1600, 1000, "?queue=idle&winctrls=1"); // idle: queue commands disabled
  const ladder = await p.evaluate(`const { ratio, parse, over } = ${CONTRAST_JS}; (() => {
    const cs = (el) => getComputedStyle(el);
    const start = document.getElementById("btn-q-start");   // disabled (no work)
    const add = document.getElementById("btn-q-add");       // emerald CTA
    const sched = document.getElementById("btn-q-sched");
    const folder = document.getElementById("btn-q-folder");
    const label = start.querySelector(".t-label");
    const out = {};
    const panel = parse(cs(document.querySelector(".main")).backgroundColor);
    const strip = document.querySelector(".t-strip");
    const elev = parse(cs(add).backgroundColor);
    out.tokens = { panel, elev: [255,255,255,1] /* elev below via disabled read */ };
    out.disabled = {
      opacity: cs(start).opacity,
      background: cs(start).backgroundColor,
      boxShadow: cs(start).boxShadow,
      labelColor: cs(label).color,
      labelFontSize: cs(label).fontSize,
    };
    // effective disabled label: whole-element opacity .55 blends label toward panel over dimmed surface
    const lab = parse(out.disabled.labelColor);
    const surfA = parse(out.disabled.background); // elev (255,255,255) but element at .55 over panel
    const panelC = panel.slice(0,3);
    const dimSurf = [0,1,2].map(i => Math.round(surfA[i]*.55 + panelC[i]*.45));
    const dimLab = [0,1,2].map(i => Math.round(lab[i]*.55 + dimSurf[i]*.45));
    out.disabled.effSurface = dimSurf;
    out.disabled.effLabel = dimLab;
    out.disabled.labelContrast = +ratio(dimLab, dimSurf).toFixed(2);
    out.disabled.surfaceVsPanel = +ratio(dimSurf, panelC).toFixed(2);
    // resting neutral square (sched, enabled)
    out.rest = { background: cs(sched).backgroundColor, boxShadow: cs(sched).boxShadow, color: cs(sched).color };
    // the resting surface vs panel (how present the card is)
    out.rest.contrastSurface = +ratio(parse(out.rest.background).slice(0,3), panelC).toFixed(2);
    // CTA label on its gradient (mid #407A59)
    out.cta = { label: cs(add.querySelector(".t-label")).color, grad: cs(add).backgroundImage };
    const white = [255,255,255], mid = [64,122,89];
    out.cta.labelContrast = +ratio(white, mid).toFixed(2);
    // clear chip resting
    const clear = document.getElementById("btn-q-clear");
    out.clear = { color: cs(clear).color, background: cs(clear).backgroundColor, height: cs(clear).height };
    out.clear.labelContrast = +ratio(parse(out.clear.color).slice(0,3), [255,255,255]).toFixed(2);
    // focus ring (outline from :focus-visible; accent-text token on panel)
    out.focus = { outline: getComputedStyle(document.documentElement).getPropertyValue("--accent-text").trim(),
      panelContrast: +ratio(parse('rgb(31,122,70)').slice(0,3), panelC).toFixed(2) };
    // the strip's backdrop (panel under the strip)
    out.stripBg = cs(strip).backgroundColor;
    // disabled art opacity ride
    out.disabledArtOpacity = cs(start.querySelector(".t-art")).opacity;
    return out;
  })()`);
  R.ladder.push({ theme, ...ladder });
  // hover + active effective surfaces via real pointer
  const hover = await p.evaluate(() => { const b = document.getElementById("btn-q-sched"); const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.mouse.move(hover.x, hover.y);
  await sleep(120);
  const hoverBg = await p.evaluate(() => getComputedStyle(document.getElementById("btn-q-sched")).backgroundColor);
  R.ladder.find((l) => l.theme === theme).hoverBg = hoverBg;
  await ctx.close();
}

// D. armed rings (both themes; seeded knobs) --------------------------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await sheet(theme, 1600, 1000, "?limit=5120&sched=daily&after=shutdown&winctrls=1");
  const rings = await p.evaluate(() => {
    const read = (id) => { const b = document.getElementById(id); return { boxShadow: getComputedStyle(b).boxShadow, color: getComputedStyle(b).color, title: b.title }; };
    return { limit: read("btn-q-limit"), sched: read("btn-q-sched"), after: read("btn-q-after") };
  });
  R.rings.push({ theme, ...rings });
  await p.screenshot({ path: join(OUT, "measure", `armed-${theme}-1600.png`) });
  await ctx.close();
}
// standby ring too (amber pair) — one extra boot
{
  const { ctx, p } = await sheet("dark", 1600, 1000, "?after=standby&winctrls=1");
  R.rings.push({ theme: "dark-standby", after: await p.evaluate(() => ({ boxShadow: getComputedStyle(document.getElementById("btn-q-after")).boxShadow, color: getComputedStyle(document.getElementById("btn-q-after")).color })) });
  await ctx.close();
}

// E. end block + divider + shades (narrow, both scroll states) -------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await sheet(theme, 1100, 850, "?winctrls=1");
  const end0 = await p.evaluate(() => {
    const sep = document.querySelector(".t-sep"), clear = document.getElementById("btn-q-clear");
    const last = document.getElementById("btn-q-folder");
    const s = sep.getBoundingClientRect(), c = clear.getBoundingClientRect(), l = last.getBoundingClientRect();
    const strip = document.querySelector(".t-strip");
    return { sepX: +s.x.toFixed(1), sepW: +s.width.toFixed(1), clearX: +c.x.toFixed(1), lastRight: +l.right.toFixed(1),
      sepCenterY: +(s.y + s.height / 2).toFixed(1), squareCenterY: +(l.y + l.height / 2).toFixed(1),
      canL: strip.classList.contains("can-l"), canR: strip.classList.contains("can-r") };
  });
  const shot0 = join(OUT, "measure", `shade-${theme}-1100-initial.png`);
  await p.screenshot({ path: shot0 });
  // mid scroll
  const stripSel = "#t-strip";
  await p.evaluate((sel) => { const s = document.querySelector(sel); s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2; }, stripSel);
  await sleep(150);
  const endMid = await p.evaluate(() => { const s = document.querySelector(".t-strip"); return { scrollLeft: s.scrollLeft, canL: s.classList.contains("can-l"), canR: s.classList.contains("can-r") }; });
  const shotMid = join(OUT, "measure", `shade-${theme}-1100-mid.png`);
  await p.screenshot({ path: shotMid });
  // full end
  await p.evaluate((sel) => { document.querySelector(sel).scrollLeft = 1e9; }, stripSel);
  await sleep(150);
  const endEnd = await p.evaluate(() => { const s = document.querySelector(".t-strip"); return { scrollLeft: s.scrollLeft, canL: s.classList.contains("can-l"), canR: s.classList.contains("can-r") }; });
  const shotEnd = join(OUT, "measure", `shade-${theme}-1100-end.png`);
  await p.screenshot({ path: shotEnd });
  R.endblock.push({ theme, initial: end0, mid: endMid, end: endEnd, shots: [shot0, shotMid, shotEnd] });
  await ctx.close();
}

// F. toast fit --------------------------------------------------------------
{
  const { ctx, p } = await sheet("light", 1600, 1000, "?folder=gone&winctrls=1");
  await p.click("#btn-q-folder");
  await p.waitForSelector(".toast", { timeout: 6000 });
  const toast = await p.evaluate(() => {
    const t = document.querySelector(".toast");
    const span = t.querySelector("span");
    return { text: span.textContent, spanClientW: span.clientWidth, spanScrollW: span.scrollWidth,
      clipped: span.scrollWidth > span.clientWidth + 1, toastW: t.getBoundingClientRect().width,
      whiteSpace: getComputedStyle(span).whiteSpace, maxW: getComputedStyle(t).maxWidth };
  });
  R.toast = toast;
  await p.screenshot({ path: join(OUT, "measure", "toast-long-copy-light.png") });
  await ctx.close();
}

writeFileSync(join(OUT, "measure-before.json"), JSON.stringify(R, null, 2));
console.log("== PRE-TUNING MEASUREMENTS ==");
for (const g of R.geometry) {
  const sq = g.squares[0];
  console.log(`${g.theme} @${g.w}: squares ${sq[0]}x${sq[1]} x${g.squares.length} art=${g.artSize} strip scroll=${g.strip.scrolls} clearVisible=${g.clearVisible} overflowX=${g.bodyOverflowX}`);
}
for (const l of R.ladder) {
  console.log(`\n[${l.theme}] disabled: opacity=${l.disabled.opacity} effLabel=${l.disabled.effLabel} effSurf=${l.disabled.effSurface} labelContrast=${l.disabled.labelContrast}:1 surfVsPanel=${l.disabled.surfaceVsPanel}:1`);
  console.log(`   rest: surfVsPanel=${l.rest.contrastSurface}:1 bg=${l.rest.background} hoverBg=${l.hoverBg}`);
  console.log(`   cta label contrast=${l.cta.labelContrast}:1  clear label=${l.clear.labelContrast}:1 (h ${l.clear.height})  focus=${l.focus.outline} on panel ${l.focus.panelContrast}:1`);
}
for (const r of R.rings) {
  const pick = (x) => (x ? x.boxShadow : "(none)").slice(0, 90);
  console.log(`\n[${r.theme}] limit ring: ${pick(r.limit)}\n   sched ring: ${pick(r.sched)}\n   after: ${pick(r.after)}`);
}
for (const e of R.endblock) console.log(`\n[${e.theme}] end: sep@${e.initial.sepX} clear@${e.initial.clearX} lastSquareRight=${e.initial.lastRight} centers sep=${e.initial.sepCenterY} sq=${e.initial.squareCenterY} canL/canR ${e.initial.canL}/${e.initial.canR} -> mid ${e.mid.canL}/${e.mid.canR} -> end ${e.end.canL}/${e.end.canR}`);
console.log(`\ntoast: "${R.toast?.text}" clipped=${R.toast?.clipped} spanScrollW=${R.toast?.spanScrollW} clientW=${R.toast?.spanClientW} toastW=${R.toast?.toastW}`);
await b.close();
process.exit(0);
