#!/usr/bin/env node
// Toolbar glass icon pack (v5.0.0) — the objective runtime QA on the BUILT
// dist, headless Chromium, the mock-backed preview. Per theme (light, dark)
// × window step (1120×700 default · 1366×768 mid · 1586×992 wide) at 2×:
//   A. the per-frame icon log from document start — every animation frame's
//      data-theme + the nine squares' resolved file, load state and
//      visibility. A frame "paints" a wrong-theme icon only when a square is
//      LOADED + VISIBLE + pointing at the other theme's file; none may, ever
//      (the dark cold start is the case the stylesheet's theme gate covers
//      before main.ts runs — measured WITHOUT it: ~70 ms of light icons).
//   B. per square: the key → the resolved theme's PNG, native size, the
//      square --t-art box, object-fit contain centred, no filter/background/
//      added shadow, opacity 1 unless the square is disabled (the existing
//      affordance); every PNG requested and answered 200; no console errors;
//      no ≥400 responses.
//   C. a RUNTIME flip (setTheme, no reload) both ways: re-points all nine;
//      the per-frame log after the flip paints no previous-theme icon.
//   D. the After-Downloads square across off / shutdown / standby: the one
//      after-download artwork in every state, the ring class + tooltip +
//      aria carrying the state; the popover's three rows keep the v2 marks
//      (28 px, loaded, one checkmark).
//   E. tile + label geometry — identical to a baseline run's geometry.json
//      when --base is given (a layout-regression diff), else recorded.
//   F. a crop of every square for scripts/qa-glass-icons-map.py (the
//      pixel-level "which artwork is really in this slot" check).
// Usage: node scripts/qa-glass-icons.mjs [--dist <dir>] [--out <dir>] [--base <geometry.json>]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf(k); return i > -1 ? argv[i + 1] : d; };
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = resolve(ROOT, arg("--dist", "app/dist"));
const OUT = resolve(ROOT, arg("--out", "docs/toolbar-refinement/qa/glass-icons"));
const BASE = arg("--base", null);
mkdirSync(OUT, { recursive: true });

// Playwright resolves from the app's node_modules when present, else the
// global npm root (the sandbox's layout).
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); }
catch { ({ chromium } = createRequire(import.meta.url)(join(process.env.NODE_GLOBAL_ROOT || "/home/z/.npm-global/lib/node_modules", "playwright"))); }

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".wav": "audio/wav", ".json": "application/json" };
const server = createServer((req, res) => {
  try {
    const f = req.url.split("?")[0] === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
    const body = readFileSync(DIST + f);
    res.writeHead(200, { "content-type": MIME[f.slice(f.lastIndexOf("."))] ?? "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(8945, "127.0.0.1", r));

// Runs from document start in the page: one record per distinct state per animation frame.
const FRAME_LOG = () => {
  const log = (window.__frames = []);
  const tick = () => {
    const imgs = document.querySelectorAll(".t-art");
    const theme = document.documentElement.dataset.theme || "(none)";
    // per square: the file it points at, "!" = loaded ("?" = not yet), "v" = visible ("h" = hidden)
    const srcs = [...imgs].map((i) => (i.getAttribute("src") || "").replace(/^(.*\/)?icons\/toolbar\//, "") + (i.complete && i.naturalWidth ? "!" : "?") + (getComputedStyle(i).visibility === "visible" ? "v" : "h"));
    const key = theme + "|" + srcs.join(",");
    if (log.length === 0 || log[log.length - 1].key !== key) log.push({ key, t: Math.round(performance.now()), n: imgs.length });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const paints = (key, theme) => (key.match(new RegExp(theme + "/[a-z-]+\\.png!v", "g")) || []).length;

const STEPS = [[1120, 700, "default"], [1366, 768, "mid"], [1586, 992, "wide"]];
const results = { dist: DIST, base: BASE, themes: {}, flips: [], after: {}, popover: [], geometry: {} };
let failures = 0, total = 0;
const check = (ok, label, detail) => { total++; if (!ok) failures++; console.log(`   ${ok ? "ok " : "FAIL"} ${label}${detail ? " — " + detail : ""}`); return ok; };

const browser = await chromium.launch();
const newPage = async (theme, w, h, extra = "") => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await ctx.addInitScript((t) => { try { localStorage.setItem("theme", t); } catch {} }, theme);
  await ctx.addInitScript(FRAME_LOG);
  const page = await ctx.newPage();
  const errors = [], failed = [], iconReqs = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("response", (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); if (/\/icons\/toolbar\//.test(r.url())) iconReqs.push(`${r.status()} ${r.url().replace(/^.*\/icons\/toolbar\//, "")}`); });
  await page.goto(`http://127.0.0.1:8945/index.html?rows=populated&noupdate=1&theme=${theme}${extra}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  return { ctx, page, errors, failed, iconReqs };
};

for (const theme of ["light", "dark"]) {
  results.themes[theme] = {};
  const other = theme === "dark" ? "light" : "dark";
  for (const [w, h, step] of STEPS) {
    console.log(`\n[${theme} ${step} ${w}×${h}]`);
    const { ctx, page, errors, failed, iconReqs } = await newPage(theme, w, h);
    check((await page.evaluate(() => document.documentElement.dataset.theme)) === theme, "the resolved theme is the requested one", theme);
    const frames = await page.evaluate(() => window.__frames);
    const wrong = frames.filter((f) => paints(f.key, other) > 0);
    check(frames.length > 0, "A. the per-frame log captured frames", `${frames.length} distinct states, first at ${frames[0]?.t} ms`);
    check(wrong.length === 0, "A. no frame ever PAINTS the other theme's icon (loaded + visible)", wrong.length ? `${wrong.length} frames, e.g. t=${wrong[0].t}ms` : `first frame: ${frames[0]?.key.slice(0, 52)}…`);
    check(frames.every((f) => f.key.startsWith(theme + "|")) && frames[0].t < 500, "A. data-theme is correct from the first frame; the squares resolve early", `${frames[0]?.key.split("|")[0]} · ${frames[0]?.t} ms`);
    check(!frames.some((f) => f.key.includes("svg/")), "A. no frame ever points a square at an SVG (the popover marks never reach a square)");
    const lastF = frames[frames.length - 1];
    check((lastF.key.match(/!v/g) || []).length === 9 && (lastF.key.match(/[!?][vh]/g) || []).length === 9, "A. the last frame: all nine squares loaded and visible", lastF.key.slice(0, 60));
    const squares = await page.evaluate(() => [...document.querySelectorAll(".t-strip .t-btn")].map((b) => {
      const i = b.querySelector(".t-art"); const cs = i ? getComputedStyle(i) : null; const r = i?.getBoundingClientRect(); const br = b.getBoundingClientRect(); const lb = b.querySelector(".t-label")?.getBoundingClientRect();
      return { id: b.id, art: i?.dataset.art, src: i?.currentSrc.replace(/^.*\/icons\/toolbar\//, ""), attr: i?.getAttribute("src"), nat: `${i?.naturalWidth}×${i?.naturalHeight}`, complete: i?.complete, box: r ? `${r.width}×${r.height}` : null, at: r ? `${+r.x.toFixed(1)},${+r.y.toFixed(1)}` : null, fit: cs?.objectFit, pos: cs?.objectPosition, filter: cs?.filter, bg: cs?.backgroundColor, shadow: cs?.boxShadow, opacity: cs?.opacity, tile: `${+br.width.toFixed(1)}×${+br.height.toFixed(1)}`, tileAt: `${+br.x.toFixed(1)},${+br.y.toFixed(1)}`, labelAt: lb ? `${+lb.x.toFixed(1)},${+lb.y.toFixed(1)}` : null, labelH: lb ? +lb.height.toFixed(1) : null, title: b.title, aria: b.getAttribute("aria-label"), disabled: b.disabled };
    }));
    results.geometry[`${theme}-${step}`] = squares.map((s) => ({ id: s.id, tile: s.tile, tileAt: s.tileAt, box: s.box, at: s.at, labelAt: s.labelAt, labelH: s.labelH }));
    check(squares.length === 9, "nine tiles in the strip", String(squares.length));
    const strip = await page.evaluate(() => { const s = document.getElementById("t-strip"); return { sw: s.scrollWidth, cw: s.clientWidth, canL: s.classList.contains("can-l"), canR: s.classList.contains("can-r") }; });
    check(strip.sw <= strip.cw + 1 && !strip.canL && !strip.canR, "all nine tiles fit — no scrolling, no chevrons", `scroll ${strip.sw} ≤ client ${strip.cw}`);
    if (BASE) {
      const base = JSON.parse(readFileSync(BASE, "utf8"))[`${theme}-${step}`];
      const same = JSON.stringify(base) === JSON.stringify(results.geometry[`${theme}-${step}`]);
      check(same, "E. tile + label geometry identical to the baseline build", same ? `${squares.length} tiles` : "geometry differs");
      if (!same) writeFileSync(join(OUT, `geometry-diff-${theme}-${step}.json`), JSON.stringify({ base, now: results.geometry[`${theme}-${step}`] }, null, 1));
    }
    for (const s of squares) {
      check(s.src === `${theme}/${s.art}.png` && s.attr === `icons/toolbar/${theme}/${s.art}.png`, `B. #${s.id} → ${s.art}`, `${s.src} · native ${s.nat} · box ${s.box} · "${s.title.slice(0, 44)}${s.title.length > 44 ? "…" : ""}"`);
      check(s.complete && s.nat !== "0×0", `B. #${s.id} image loaded`, s.nat);
      check(s.fit === "contain" && s.pos === "50% 50%", `B. #${s.id} object-fit contain, centred`, `${s.fit} / ${s.pos}`);
      check(s.filter === "none" && s.bg === "rgba(0, 0, 0, 0)" && s.shadow === "none" && (s.opacity === "1" || (s.disabled && s.opacity === "0.5")), `B. #${s.id} no filter / background / added shadow; opacity only dims when disabled`, `filter ${s.filter} · bg ${s.bg} · shadow ${s.shadow} · opacity ${s.opacity}${s.disabled ? " (disabled)" : ""}`);
      await page.locator(`#${s.id} .t-art`).screenshot({ path: join(OUT, `tile-${theme}-${step}-${s.art}.png`) });
    }
    check(errors.length === 0, "no console errors", errors.join(" | "));
    check(failed.length === 0, "no failed (≥400) requests", failed.join(" | "));
    const wantSet = new Set(squares.map((s) => `${theme}/${s.art}.png`));
    const got = new Set(iconReqs.filter((r) => r.startsWith("200 ")).map((r) => r.slice(4)));
    check([...wantSet].every((p) => got.has(p)) && !iconReqs.some((r) => r.startsWith("4")), "B. every square's PNG was requested and answered 200; no 4xx on any toolbar request", `${got.size} toolbar files fetched`);
    results.themes[theme][step] = { squares, iconReqs: [...got].sort(), frames: frames.length, firstFrame: frames[0], errors, failed };
    await page.locator("#h-queue").screenshot({ path: join(OUT, `strip-${theme}-${step}.png`) });
    await ctx.close();
  }
}

// C. runtime flip — per-frame: no previous-theme icon painted after the flip.
console.log("\n[flip]");
for (const [from, to] of [["light", "dark"], ["dark", "light"]]) for (let rep = 0; rep < 3; rep++) {
  const { ctx, page, errors, failed } = await newPage(from, 1120, 700);
  await page.evaluate((t) => window.setTheme(t), to);
  await page.waitForFunction((t) => [...document.querySelectorAll(".t-art")].every((i) => i.complete && i.naturalWidth && i.currentSrc.includes(`/icons/toolbar/${t}/`) && getComputedStyle(i).visibility === "visible"), to, { timeout: 5000 });
  await page.waitForTimeout(300);
  const frames = await page.evaluate(() => window.__frames);
  const after = frames.filter((f) => f.key.startsWith(to + "|"));
  const lingering = after.filter((f) => paints(f.key, from) > 0);
  const srcs = await page.evaluate(() => [...document.querySelectorAll(".t-art")].map((i) => i.currentSrc.replace(/^.*\/icons\/toolbar\//, "")));
  check(srcs.length === 9 && srcs.every((s) => s.startsWith(to + "/")) && lingering.length === 0, `C. setTheme(${JSON.stringify(to)}) #${rep + 1}: all nine re-point; no frame after the flip paints the previous theme's icon`, `${after.length} states after the flip, first: ${after[0]?.key.slice(0, 48)}…`);
  check(errors.length === 0 && failed.length === 0, "C. the flip raises no console errors / failed requests", [...errors, ...failed].join(" | "));
  results.flips.push({ from, to, rep, lingering: lingering.length, states: after.length });
  await ctx.close();
}

// D. the After-Downloads square across its states + the popover's marks.
console.log("\n[after-downloads states]");
for (const [knob, cls, title] of [["", null, "After downloads — do nothing"], ["&after=shutdown", "t-after-shutdown", "After downloads — shut down computer"], ["&after=standby", "t-after-standby", "After downloads — standby"]]) for (const theme of ["light", "dark"]) {
  const { ctx, page, errors, failed } = await newPage(theme, 1120, 700, knob);
  const sq = await page.evaluate(() => { const b = document.getElementById("btn-q-after"); const i = b.querySelector(".t-art"); return { art: i.dataset.art, src: i.currentSrc.replace(/^.*\/icons\/toolbar\//, ""), cls: b.className, title: b.title, aria: b.getAttribute("aria-label") }; });
  const ok = sq.src === `${theme}/after-download.png` && sq.art === "after-download" && sq.title === title && sq.aria === title && (cls ? sq.cls.includes(cls) : !/t-after-(shutdown|standby)/.test(sq.cls));
  check(ok, `D. ${theme} ${knob || "(off)"}: the square wears ${theme}/after-download.png; title = aria = "${title}"; ring ${cls || "neutral"}`);
  await page.locator("#btn-q-after").screenshot({ path: join(OUT, `after-${theme}${knob ? knob.slice(7) : "off"}-tile.png`) });
  await page.click("#btn-q-after");
  await page.waitForTimeout(250);
  const rows = await page.evaluate(() => [...document.querySelectorAll("#menu button")].map((b) => { const i = b.querySelector(".m-art"); return { label: b.textContent.trim(), art: i?.currentSrc.replace(/^.*\/icons\/toolbar\//, ""), nat: i?.naturalWidth, checked: !!b.querySelector(".mcheck"), w: i ? i.getBoundingClientRect().width : null }; }));
  const marks = rows.map((r) => r.art.replace(/^svg\/(light|dark)-/, "")).join(",");
  const okRows = rows.length === 3 && marks === "after-nothing.svg,after-downloads-shutdown.svg,after-downloads-standby.svg" && rows.every((r) => r.nat > 0 && r.w === 28) && rows.filter((r) => r.checked).length === 1 && rows.every((r) => r.art.startsWith(`svg/${theme}-`));
  check(okRows && errors.length === 0 && failed.length === 0, `D. ${theme} ${knob || "(off)"} popover: three rows with the ${theme} marks, loaded, 28 px, one checkmark; no errors`, rows.map((r) => `${r.label}[${r.art}${r.checked ? ",✓" : ""}]`).join(" ") + (errors.length || failed.length ? " | " + [...errors, ...failed].join(" | ") : ""));
  if (knob === "&after=shutdown") await page.screenshot({ path: join(OUT, `popover-${theme}.png`) });
  results.popover.push({ theme, knob, rows });
  await ctx.close();
}
await browser.close();
server.close();
if (!BASE) writeFileSync(join(OUT, "geometry.json"), JSON.stringify(results.geometry, null, 1));
results.summary = { total, failures };
writeFileSync(join(OUT, "results.json"), JSON.stringify(results, null, 1));
writeFileSync(join(OUT, "summary.txt"), `qa-glass-icons: ${total - failures}/${total} checks pass${failures ? `\nFAILED: ${failures}` : ""}\n`);
console.log(`\n${failures === 0 ? "PASS" : "FAIL"} — ${total - failures}/${total} checks`);
process.exit(failures === 0 ? 0 : 1);
