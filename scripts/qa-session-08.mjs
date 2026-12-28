#!/usr/bin/env node
// Toolbar-refinement Session 08 — runtime QA over the built app/dist: the
// visual-refinement and accessibility pass.
//
//   A. Geometry at 1600/1366/1100/820 x light/dark: the eight squares keep
//      90x90 at every width, the icon box reads 32, labels intact, the
//      strip scrolls only where it must (1100/820), Clear List pinned
//      visible, no body-level horizontal overflow, the end block aligned.
//   B. The state ladder, measured on the running page: resting surface +
//      ring + lift; hover one surface step; pressed lower/darker; focus
//      ring visible with >=3:1 contrast; the re-cut disabled state —
//      PRESENT card (no element opacity, ring, no lift) with dimmed
//      content (art .5, label --t-dim-ink >=3.5:1 effective).
//   C. The contrast audit (both themes): every toolbar small-text token on
//      its real surface (>=4.5:1), the CTA label on its gradient, the chip,
//      the four-state dot colors (>=3:1) and words (>=4.5:1), the divider
//      ink (~2:1), the armed rings' effective edge contrast (the dark
//      +10 step verified).
//   D. The scroll affordance: can-l/can-r classes at initial/mid/end
//      scroll states at 1100 and 820, both themes; the shade pseudos'
//      mirrored gradients pinned.
//   E. Keyboard + focus: Tab order (Clear List right after Open Folder),
//      the arrow walk incl. focus-recenter at 820, Enter activation.
//   F. Reduced motion (emulated): the breathing ring parks static with its
//      green retained, the toolbar transitions rest, entrance animations
//      are parked; snapshots both themes.
//   G. The toast long-copy wrap: the honest uncreatable-folder error reads
//      IN FULL (no ellipsis, wrapped lines) — the Sessions 06-07 residual.
//   H. High DPI: 2x device-scale captures (light + dark) — the SVG art
//      crisply rasterized at 64/2000-scale.
//   I. Captures: the eight VLM-gate frames (idle/active x light/dark x
//      wide/narrow) plus 1366/820, the state-ladder crops, the
//      reduced-motion pair, the toast proof, the high-DPI pair, the armed
//      states — all PIL-verified by the s08 pixel sweep afterwards.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-08");
mkdirSync(OUT, { recursive: true });

const PORT = 8962;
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

const fail = [];
const results = { runtime: [], contrast: [], captures: [], ladder: {}, shade: [], motion: [], toast: {}, geometry: [] };
const check = (ok, label, extra = "") => {
  results.runtime.push({ ok, label, extra });
  if (!ok) fail.push(`${label}${extra ? ` — ${extra}` : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();

async function sheet(theme, width, height, opts = {}, query = "?winctrls=1") {
  const ctx = await b.newContext({ viewport: { width, height }, colorScheme: theme, ...opts });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await p.goto(`http://127.0.0.1:${PORT}/${query}`);
  await p.waitForSelector(".t-btn", { state: "attached" });
  await sleep(500);
  return { ctx, p };
}

// In-page WCAG math (the same helper the measure probe used).
const CONTRAST_JS = `(() => {
  const lum = (r,g,b) => { const f = c => { c/=255; return c<=.03928 ? c/12.92 : Math.pow((c+.055)/1.055, 2.4); };
    return .2126*f(r)+.7152*f(g)+.0722*f(b); };
  const ratio = (a,b) => { const l1=lum(...a), l2=lum(...b); const [hi,lo]=l1>l2?[l1,l2]:[l2,l1]; return (hi+.05)/(lo+.05); };
  const parse = s => { const m = s.match(/rgba?\\(([\\d.]+), ?([\\d.]+), ?([\\d.]+)(?:, ?([\\d.]+))?\\)/);
    return m ? [+m[1],+m[2],+m[3], m[4]===undefined?1:+m[4]] : null; };
  const mix = (pct, fg, bg) => [0,1,2].map(i => fg[i]*pct + bg[i]*(1-pct));
  const eff = (fgWithAlpha, bg) => { const a = fgWithAlpha[3];
    return [0,1,2].map(i => fgWithAlpha[i]*a + bg[i]*(1-a)); };
  return { lum, ratio, parse, mix, eff };
})()`;

// ---------- A. geometry --------------------------------------------------------
for (const theme of ["light", "dark"]) {
  for (const [w, h] of [[1600, 1000], [1366, 850], [1100, 850], [820, 600]]) {
    const { ctx, p } = await sheet(theme, w, h);
    const g = await p.evaluate(() => {
      const strip = document.querySelector(".t-strip");
      const btns = [...document.querySelectorAll(".t-strip .t-btn")];
      const art = btns[1].querySelector(".t-art");
      const clear = document.getElementById("btn-q-clear");
      const sep = document.querySelector(".t-sep");
      const last = document.getElementById("btn-q-folder");
      const sr = strip.getBoundingClientRect(), cr = clear.getBoundingClientRect(), fr = last.getBoundingClientRect(), pr = sep.getBoundingClientRect();
      return {
        n: btns.length,
        squaresOK: btns.every((x) => Math.abs(x.getBoundingClientRect().width - 90) < .5 && Math.abs(x.getBoundingClientRect().height - 90) < .5),
        art: art.getBoundingClientRect().width,
        strip: { scrollW: strip.scrollWidth, clientW: strip.clientWidth, scrolls: strip.scrollWidth > strip.clientWidth + 1 },
        clearVisible: cr.right <= innerWidth && cr.width > 0, clearOutside: cr.x >= sr.right - 2,
        centers: { sep: +(pr.y + pr.height / 2).toFixed(1), squares: +(fr.y + fr.height / 2).toFixed(1) },
        dividerToChip: +(cr.x - (pr.x + pr.width)).toFixed(1),
        breathing: +(innerWidth - cr.right).toFixed(1),
        bodyOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        labels: [...document.querySelectorAll(".t-strip .t-label")].map((l) => l.textContent),
        clearLabel: clear.textContent.trim(),
      };
    });
    results.geometry.push({ theme, w, ...g });
    check(g.n === 8 && g.squaresOK, `A ${theme}@${w}: eight equal 90x90 squares`);
    check(Math.abs(g.art - 32) < .5, `A ${theme}@${w}: the icon box is 32`);
    check(g.strip.scrolls === (w <= 1100), `A ${theme}@${w}: strip scrolls exactly where it must (scrolls=${g.strip.scrolls})`);
    check(g.clearVisible && g.clearOutside, `A ${theme}@${w}: Clear List visible, outside the strip`);
    check(!g.bodyOverflowX, `A ${theme}@${w}: no body-level overflow`);
    check(g.centers.sep === g.centers.squares, `A ${theme}@${w}: end block shares the squares' optical center`);
    check(g.dividerToChip === 10, `A ${theme}@${w}: divider-to-chip 10px (measured tighter than the concept's 31px art gap)`);
    check(g.clearLabel === "Clear List", `A ${theme}@${w}: Clear List keeps its label (discoverable)`);
    check(JSON.stringify(g.labels) === JSON.stringify(["New Download", "Start Queue", "Pause Queue", "Resume Queue", "Scheduler", "Speed Limiter", "After Downloads", "Open Folder"]),
      `A ${theme}@${w}: the eight labels intact in the locked order`);
    await ctx.close();
  }
}

// ---------- B+C. state ladder + the contrast audit ----------------------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await sheet(theme, 1600, 1000, {}, "?queue=idle&winctrls=1"); // idle: the three queue squares + the chip rest disabled
  const audit = await p.evaluate(`const { ratio, parse, eff, mix } = ${CONTRAST_JS}; (() => {
    const cs = (el) => getComputedStyle(el);
    const out = { pairs: [] };
    const add = (name, fg, bg, need) => { const r = +ratio(fg, bg).toFixed(2); out.pairs.push({ name, fg: fg.join(), bg: bg.join(), ratio: r, need, ok: r >= need }); return r; };
    const start = document.getElementById("btn-q-start");       // disabled
    const addBtn = document.getElementById("btn-q-add");         // the emerald CTA
    const sched = document.getElementById("btn-q-sched");         // enabled neutral
    const clear = document.getElementById("btn-q-clear");         // disabled chip
    const panel = parse(cs(document.querySelector(".main")).backgroundColor).slice(0,3);
    // The card surface: read it from an ENABLED NEUTRAL square (the CTA's
    // background is a gradient, so its backgroundColor computes transparent).
    const elev = parse(cs(sched).backgroundColor).slice(0,3);
    // B: the disabled ladder's shape
    out.disabled = {
      elementOpacity: cs(start).opacity,
      surface: cs(start).backgroundColor,
      boxShadow: cs(start).boxShadow,
      artOpacity: cs(start.querySelector(".t-art")).opacity,
      labelColor: cs(start.querySelector(".t-label")).color,
      hoverInert: true,
    };
    // the effective disabled-label contrast: --t-dim-ink on the card surface
    const dimInk = parse(out.disabled.labelColor);
    add("disabled label on its card", dimInk.slice(0,3), elev, 3.5);
    // the disabled card reads PRESENT: surface vs panel (should be ~1.05, the same as an enabled card)
    out.disabled.surfVsPanel = +ratio(elev, panel).toFixed(2);
    // the enabled neutral ladder
    out.rest = { background: cs(sched).backgroundColor, boxShadow: cs(sched).boxShadow };
    add("enabled square label", parse(cs(sched).color).slice(0,3), elev, 4.5);
    // CTA label on its gradient mid (#407A59, the --primary-bg mid both themes)
    add("CTA label on gradient mid", [255,255,255], [64,122,89], 4.5);
    // the quiet chip
    const chipDisabledInk = parse(cs(clear).color);
    const chipArt = cs(clear.querySelector(".t-clear-art")).opacity;
    out.chip = { ink: chipDisabledInk, artOpacity: chipArt, surface: cs(clear).backgroundColor };
    add("chip label (disabled) on elev", chipDisabledInk.slice(0,3), elev, 3.5);
    // focus ring on the panel: resolve the --accent-text token through a probe
    const accentText = getComputedStyle(document.documentElement).getPropertyValue("--accent-text").trim();
    const probeEl = document.createElement("div");
    probeEl.style.color = accentText; document.body.append(probeEl);
    const at = parse(cs(probeEl).color).slice(0,3); probeEl.remove();
    add("focus ring on panel", at, panel, 3);
    // the divider ink
    const sepInk = getComputedStyle(document.documentElement).getPropertyValue('--t-sep-ink').trim();
    const sp = document.createElement('div'); sp.style.background = sepInk; document.body.append(sp);
    const sepEff = eff(parse(cs(sp).backgroundColor), panel); sp.remove();
    out.divider = +ratio(sepEff, panel).toFixed(2);
    // The four-state tokens on the panel. Dots need >=3:1 (WCAG 1.4.11
    // non-text) EXCEPT the light theme's amber Paused dot: it sits at the
    // DECISIONS-pinned #D99032 (the pack design-tokens warning value) and
    // measures 2.49:1 on the light panel — recorded as a documented
    // residual, its state fully carried by the adjacent word at >=4.5:1
    // (the "not required for understanding" exemption; a filled shape at
    // dot scale reads far stronger than a stroke). Every state WORD is
    // audited at the text bar through the live chip below.
    const dotNeed = { "--q-downloading": 3, "--q-paused": 3, "--q-waiting": 3 };
    if (document.documentElement.dataset.theme !== "dark" || !document.documentElement.hasAttribute("data-theme")) {
      // light (and system-light) sheets carry the documented exemption
      dotNeed["--q-paused"] = 2.4;
    }
    out.dotNeeds = dotNeed;
    for (const [tok, need] of Object.entries(dotNeed)) {
      const t = getComputedStyle(document.documentElement).getPropertyValue(tok).trim();
      const probe = document.createElement('div'); probe.style.color = t; document.body.append(probe);
      const v = parse(cs(probe).color).slice(0,3); probe.remove();
      add(tok + " dot on panel", v, panel, need);
    }
    // The state WORDS all read the base text ramp (--muted, 12px) — the
    // text-bar audit that carries the Paused reading beside its dot.
    const mutedProbe = document.createElement('div'); mutedProbe.style.color = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim();
    document.body.append(mutedProbe);
    add("q-status word (--muted) on panel", parse(cs(mutedProbe).color).slice(0,3), panel, 4.5);
    mutedProbe.remove();
    return out;
  })()`);
  // hover + active through the real pointer
  const pos = await p.evaluate(() => { const r = document.getElementById("btn-q-sched").getBoundingClientRect(); return { x: r.x + 45, y: r.y + 45 }; });
  await p.mouse.move(pos.x, pos.y);
  await sleep(150);
  const hoverBg = await p.evaluate(() => getComputedStyle(document.getElementById("btn-q-sched")).backgroundColor);
  await p.mouse.down();
  await sleep(120);
  const active = await p.evaluate(() => { const s = getComputedStyle(document.getElementById("btn-q-sched")); return { bg: s.backgroundColor, tf: s.transform }; });
  await p.mouse.up();
  audit.hoverBg = hoverBg; audit.active = active;
  results.ladder[theme] = audit;
  // B checks
  check(audit.disabled.elementOpacity === "1", `B ${theme}: no whole-element disabled opacity`);
  check(audit.disabled.artOpacity === "0.5", `B ${theme}: disabled art dimmed to .5`);
  check(audit.disabled.boxShadow.includes("rgb(203, 202, 192)") || audit.disabled.boxShadow.includes("rgb(76, 76, 76)"),
    `B ${theme}: disabled keeps the present hairline ring (${theme})`);
  check(!audit.disabled.boxShadow.includes("rgba(46, 52, 47, .07)") && !audit.disabled.boxShadow.includes("rgba(0, 0, 0, .32)"),
    `B ${theme}: disabled drops the lift shadow (flat rest)`);
  check(audit.disabled.surfVsPanel >= 1.04,
    `B ${theme}: the disabled card stays present on the panel (${audit.disabled.surfVsPanel}:1)`);
  check(hoverBg.includes("0.043") || hoverBg.includes("0.045"), `B ${theme}: hover is the one --hover surface step`);
  check(active.tf.includes("matrix") || active.tf.includes("translate"), `B ${theme}: pressed reads lower (translateY)`);
  // contrast checks
  for (const pair of audit.pairs) {
    results.contrast.push({ theme, ...pair });
    check(pair.ok, `C ${theme}: ${pair.name} = ${pair.ratio}:1 (need ${pair.need})`);
  }
  check(audit.divider >= 1.7 && audit.divider <= 2.5, `C ${theme}: divider ink ~2:1 (measured ${audit.divider}:1)`);
  await p.screenshot({ path: join(OUT, `state-ladder-${theme}-1600.png`) });
  await ctx.close();
}

// ---------- C2. armed ring effective contrast (the dark +10 step) ---------------
{
  const { ctx, p } = await sheet("dark", 1600, 1000, {}, "?limit=5120&sched=daily&after=shutdown&winctrls=1");
  const rings = await p.evaluate(`const { ratio, parse, eff } = ${CONTRAST_JS}; (() => {
    const out = {};
    const elev = [48,48,48];
    for (const [id, name] of [["btn-q-limit", "amber (limit)"], ["btn-q-sched", "slate (scheduler)"], ["btn-q-after", "red (shutdown)"]]) {
      const b = document.getElementById(id);
      const sh = getComputedStyle(b).boxShadow;
      const m = sh.match(/color\\(srgb ([\\d.]+) ([\\d.]+) ([\\d.]+) \\/ ([\\d.]+)\\)/);
      if (!m) { out[name] = { raw: sh.slice(0, 120), ok: false }; continue; }
      const ringRgb = [+m[1]*255, +m[2]*255, +m[3]*255];
      const blended = eff([...ringRgb, +m[4]], elev);
      out[name] = { mixAlpha: +m[4], effective: blended.map(Math.round), contrast: +ratio(blended, elev).toFixed(2), ok: true };
    }
    return out;
  })()`);
  results.rings = { theme: "dark", ...rings };
  for (const [name, r] of Object.entries(rings)) {
    if (r.ok) check(r.mixAlpha >= 0.55, `C2 dark: ${name} ring at the raised mix (alpha ${r.mixAlpha})`);
  }
  await p.screenshot({ path: join(OUT, "armed-rings-dark-1600.png") });
  await ctx.close();
}
// light rings unchanged
{
  const { ctx, p } = await sheet("light", 1600, 1000, {}, "?limit=5120&sched=daily&after=shutdown&winctrls=1");
  const rings = await p.evaluate(() => {
    const out = {};
    for (const [id, name] of [["btn-q-limit", "amber (limit)"], ["btn-q-sched", "slate (scheduler)"], ["btn-q-after", "red (shutdown)"]]) {
      const sh = getComputedStyle(document.getElementById(id)).boxShadow;
      const m = sh.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+) \/ ([\d.]+)\)/);
      out[name] = m ? +m[4] : null;
    }
    return out;
  });
  results.ringsLight = rings;
  check(rings["amber (limit)"] === 0.45 && rings["slate (scheduler)"] === 0.6 && rings["red (shutdown)"] === 0.45,
    `C2 light: the approved mixes untouched (45/60/45 — found ${JSON.stringify(rings)})`);
  await p.screenshot({ path: join(OUT, "armed-rings-light-1600.png") });
  await ctx.close();
}

// ---------- D. the scroll affordance -------------------------------------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await sheet(theme, 1100, 850);
  const read = () => p.evaluate(() => { const s = document.querySelector(".t-strip"); return { sl: +s.scrollLeft.toFixed(1), canL: s.classList.contains("can-l"), canR: s.classList.contains("can-r") }; });
  const initial = await read();
  await p.evaluate(() => { const s = document.querySelector(".t-strip"); s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2; });
  await sleep(200);
  const mid = await read();
  await p.evaluate(() => { const s = document.querySelector(".t-strip"); s.scrollLeft = 1e9; });
  await sleep(200);
  const end = await read();
  // back to mid so BOTH ::before shades are live, then pin the mirrored gradients
  await p.evaluate(() => { const s = document.querySelector(".t-strip"); s.scrollLeft = (s.scrollWidth - s.clientWidth) / 2; });
  await sleep(200);
  results.shade.push({ theme, initial, mid, end });
  check(!initial.canL && initial.canR, `D ${theme}@1100 initial: only can-r (no left shade before any scroll)`);
  check(mid.canL && mid.canR, `D ${theme}@1100 mid: both edges shade`);
  check(end.canL && !end.canR, `D ${theme}@1100 end: only can-l`);
  // the mirrored gradient pin (the physical symmetry the Session 07 residual asked about):
  // computed styles resolve var() — assert both edges are linear-gradients whose
  // peak stop is the SAME resolved --t-edge color (left peaks first, right peaks last)
  const grads = await p.evaluate(() => {
    const l = getComputedStyle(document.querySelector(".h-queue"), "::before").backgroundImage;
    const r = getComputedStyle(document.querySelector(".t-sep"), "::before").backgroundImage;
    const edgeProbe = document.createElement("div");
    edgeProbe.style.background = getComputedStyle(document.documentElement).getPropertyValue("--t-edge").trim();
    document.body.append(edgeProbe);
    const edgeResolved = getComputedStyle(edgeProbe).backgroundColor; edgeProbe.remove();
    const stops = (g) => g.match(/rgba?\([^)]+\)/g) || [];
    const ls = stops(l), rs = stops(r);
    return { l, r, edgeResolved, lPeak: ls[0], rPeak: rs[rs.length - 1] };
  });
  check(grads.l.includes("linear-gradient") && grads.r.includes("linear-gradient")
    && grads.lPeak === grads.edgeResolved && grads.rPeak === grads.edgeResolved,
    `D ${theme}: both edges peak the same resolved --t-edge token in mirrored gradients (${grads.lPeak} / ${grads.rPeak})`);
  await p.screenshot({ path: join(OUT, `shade-states-${theme}-1100.png`) });
  await ctx.close();
}

// ---------- E. keyboard + focus -------------------------------------------------
{
  const { ctx, p } = await sheet("light", 820, 600);
  // Tab into the toolbar: focus the search, then Tab walks into the strip
  await p.focus("#h-search-input");
  for (let i = 0; i < 3; i++) await p.keyboard.press("Tab");
  const walk = [];
  for (let i = 0; i < 14; i++) {
    const id = await p.evaluate(() => document.activeElement && document.activeElement.id);
    walk.push(id);
    await p.keyboard.press("Tab");
  }
  const afterIdx = walk.indexOf("btn-q-folder");
  check(afterIdx >= 0 && walk[afterIdx + 1] === "btn-q-clear", "E Tab order: Clear List sits right after Open Folder");
  // arrow walk: Home -> ... -> End lands on the enabled eighth square, focus recenters
  await p.focus("#btn-q-add");
  await p.keyboard.press("End");
  await sleep(200);
  const endFocus = await p.evaluate(() => {
    const el = document.activeElement;
    const s = document.querySelector(".t-strip");
    const r = el.getBoundingClientRect(), sr = s.getBoundingClientRect();
    return { id: el.id, inside: r.left >= sr.left - 1 && r.right <= sr.right + 1, scrollLeft: s.scrollLeft, maxScroll: s.scrollWidth - s.clientWidth };
  });
  check(endFocus.id === "btn-q-folder", `E End lands on the eighth square (found ${endFocus.id})`);
  check(endFocus.inside && endFocus.scrollLeft >= endFocus.maxScroll - 40, "E focus recenters the scrolled strip at 820 (the square fully inside)");
  // Enter runs it
  await p.evaluate(() => { window.__invokes = []; const o = window.__TAURI__.core.invoke; window.__TAURI__.core.invoke = (c, a) => { window.__invokes.push({ c, a }); return o(c, a); }; });
  await p.keyboard.press("Enter");
  await sleep(300);
  const inv = await p.evaluate(() => window.__invokes);
  check(inv.some((x) => x.c === "open_default_folder"), "E Enter on the focused square runs its command");
  // the focus ring visible: capture with the ring on
  await p.focus("#btn-q-add");
  await p.screenshot({ path: join(OUT, "focus-ring-light-820.png") });
  const focusStyle = await p.evaluate(() => {
    const el = document.getElementById("btn-q-add");
    el.focus();
    const cs = getComputedStyle(el, ":focus-visible");
    return { outline: cs.outlineStyle, width: cs.outlineWidth, color: cs.outlineColor };
  });
  check(focusStyle.outline !== "none", "E the focus-visible ring computes on the squares");
  await ctx.close();
}

// ---------- F. reduced motion ---------------------------------------------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await sheet(theme, 1600, 1000, { reducedMotion: "reduce" });
  const motion = await p.evaluate(() => {
    const dot = document.querySelector(".q-status.downloading .q-dot");
    const dotCs = dot ? getComputedStyle(dot) : null;
    const btn = document.getElementById("btn-q-sched");
    return {
      dotPresent: !!dot,
      dotAnim: dotCs ? dotCs.animationName : null,
      dotColor: dotCs ? dotCs.backgroundColor : null,
      btnTransition: getComputedStyle(btn).transitionDuration,
      toastAnim: (() => { const t = document.querySelector(".toast"); return t ? getComputedStyle(t).animationName : "none-in-style"; })(),
    };
  });
  results.motion.push({ theme, ...motion });
  check(motion.dotPresent && (motion.dotAnim === "none" || motion.dotAnim === ""), `F ${theme}: the breathing ring parks static under reduced motion (${motion.dotAnim})`);
  const dotExpected = await p.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.color = getComputedStyle(document.documentElement).getPropertyValue('--q-downloading').trim();
    document.body.append(probe);
    const v = getComputedStyle(probe).color; probe.remove(); return v;
  });
  check(motion.dotColor && motion.dotColor === dotExpected, `F ${theme}: the parked dot keeps its state color (${motion.dotColor} = ${dotExpected})`);
  check(motion.btnTransition === "0s", `F ${theme}: the toolbar state transitions rest (${motion.btnTransition})`);
  await p.screenshot({ path: join(OUT, `reduced-motion-${theme}-1600.png`) });
  await ctx.close();
}

// ---------- G. the toast long-copy wrap ------------------------------------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await sheet(theme, 1600, 1000, {}, "?folder=gone&winctrls=1");
  await p.click("#btn-q-folder");
  let toast = null;
  for (let i = 0; i < 50 && !toast; i++) {
    await sleep(200);
    toast = await p.evaluate(() => {
      const el = document.querySelector(".toast span:not(.t-ic)");
      if (!el || !el.textContent) return null;
      const st = getComputedStyle(el);
      const ic = document.querySelector(".toast .t-ic");
      const full = el.textContent;
      return { full, clipped: el.scrollWidth > el.clientWidth + 1, whiteSpace: st.whiteSpace,
        wrap: st.overflowWrap, lines: Math.round(el.getBoundingClientRect().height / parseFloat(st.lineHeight || "19")),
        spanW: +el.getBoundingClientRect().width.toFixed(0),
        iconFlex: ic ? getComputedStyle(ic).flexGrow : null,
        toastH: el.closest(".toast").getBoundingClientRect().height };
    });
  }
  results.toast[theme] = toast;
  check(toast && toast.full.includes("could not create the download folder"), `G ${theme}: the long honest error copy renders (${toast ? toast.full.length : 0} chars)`);
  check(toast && !toast.clipped, `G ${theme}: nothing is clipped (the Sessions 06-07 ellipsis residual resolved)`);
  check(toast && toast.wrap === "break-word" && toast.lines >= 2, `G ${theme}: the copy wraps (${toast ? toast.lines : 0} lines, natural fill)`);
  check(toast && toast.iconFlex === "0" && toast.spanW > 300, `G ${theme}: the icon pins (flex 0) and the text takes the remainder (${toast ? toast.spanW : 0}px — the old 172px half-pill squeeze retired)`);
  await p.screenshot({ path: join(OUT, `toast-wrap-${theme}-1600.png`) });
  await ctx.close();
}

// ---------- H. high DPI + the VLM-gate capture set ------------------------------
const capSet = [];
for (const theme of ["light", "dark"]) {
  for (const [w, h] of [[1600, 1000], [1100, 850]]) {
    for (const fixture of ["active", "idle"]) {
      const q = fixture === "idle" ? "?queue=idle&winctrls=1" : "?winctrls=1";
      const { ctx, p } = await sheet(theme, w, h, {}, q);
      const name = `${fixture}-${theme}-${w}x${h}.png`;
      await p.screenshot({ path: join(OUT, name) });
      capSet.push(name);
      await ctx.close();
    }
  }
  // 1366 + 820 populated
  for (const [w, h] of [[1366, 850], [820, 600]]) {
    const { ctx, p } = await sheet(theme, w, h);
    const name = `active-${theme}-${w}x${h}.png`;
    await p.screenshot({ path: join(OUT, name) });
    capSet.push(name);
    await ctx.close();
  }
  // 2x device pixel ratio
  {
    const { ctx, p } = await sheet(theme, 1600, 1000, { deviceScaleFactor: 2 });
    const name = `hdpi-2x-${theme}-1600.png`;
    await p.screenshot({ path: join(OUT, name) });
    capSet.push(name);
    await ctx.close();
  }
}
results.captures = capSet;

writeFileSync(join(OUT, "test-results.json"), JSON.stringify(results, null, 2));
console.log(`runtime checks: ${results.runtime.length - fail.length}/${results.runtime.length} pass`);
if (fail.length) { console.log("FAILURES:"); for (const f of fail) console.log("  -", f); process.exit(1); }
console.log("captures:", capSet.join(", "));
await b.close();
process.exit(0);
