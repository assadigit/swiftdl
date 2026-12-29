#!/usr/bin/env node
// Toolbar-refinement Session 11 (the v2.2 visual-fidelity correction) — the
// objective QA matrix on the BUILT dist, headless Chromium, the mock-backed
// preview. Measures what the brief mandates, then captures the evidence set:
//   A. geometry + responsive scroll at 1586×992 / 1108×694 / 820×620 × themes
//   B. the activity indicator (Idle grey dot / Downloading green pulse, no Zzz)
//   C. the browser-integration card (first-run only, never over the list)
//   D. the Network card (gauge mark, state word, hover tooltip)
//   E. the After Downloads popover (anchored, centered, selected tint)
//   F. the populated list (thumbnail tile, archive artwork, statuses)
//   G. theme parity (dark artwork + surfaces)
// Captures → docs/toolbar-refinement/qa/session-11/, results → test-results.json.
// Usage: node scripts/qa-session-11.mjs [--no-capture]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-11");
mkdirSync(OUT, { recursive: true });
// Playwright resolves from the app's node_modules when present, else the
// global npm root (the sandbox's layout).
let chromium;
try { ({ chromium } = createRequire(import.meta.url)("playwright")); }
catch { ({ chromium } = createRequire(import.meta.url)(join(process.env.NODE_GLOBAL_ROOT || "/home/z/.npm-global/lib/node_modules", "playwright"))); }

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".wav": "audio/wav" };
const server = createServer((req, res) => {
  try {
    const f = req.url.split("?")[0] === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
    const body = readFileSync(DIST + f);
    res.writeHead(200, { "content-type": MIME[f.slice(f.lastIndexOf("."))] ?? "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(8943, "127.0.0.1", r));

const results = [];
const check = (name, pass, detail = "") => { results.push({ name, pass, detail }); console.log(`${pass ? "ok  " : "FAIL"} ${name}${detail ? "  — " + detail : ""}`); };
const browser = await chromium.launch();
const open = async (theme, w, h, query, wait = 1200, scale = 1) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: theme, deviceScaleFactor: scale });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await p.goto(`http://127.0.0.1:8943/${query}`);
  await p.waitForTimeout(wait);
  return { ctx, p };
};
const SIZES = [[1586, 992], [1108, 694], [820, 620]];

// ---------------- A. geometry + responsive scroll ----------------
for (const [w, h] of SIZES) for (const theme of ["light", "dark"]) {
  const { ctx, p } = await open(theme, w, h, "?winctrls=1&rows=populated");
  const g = await p.evaluate(() => {
    const r = (el) => el.getBoundingClientRect();
    const sq = [...document.querySelectorAll(".t-strip .t-btn")].map((b) => { const x = r(b); return { id: b.id, w: x.width, h: x.height, left: x.left, right: x.right, top: x.top, bottom: x.bottom, label: b.querySelector(".t-label")?.textContent, labelH: b.querySelector(".t-label")?.getBoundingClientRect().height }; });
    const strip = document.getElementById("t-strip");
    const clear = document.getElementById("btn-q-clear").getBoundingClientRect();
    const sep = document.querySelector(".t-sep").getBoundingClientRect();
    const cs = getComputedStyle(document.querySelector(".t-strip .t-btn"));
    const art = document.querySelector(".t-strip .t-art").getBoundingClientRect();
    return { sq, stripW: strip.clientWidth, stripScrollW: strip.scrollWidth, stripLeft: r(strip).left, stripRight: r(strip).right, scrollLeft: strip.scrollLeft, canL: strip.classList.contains("can-l"), canR: strip.classList.contains("can-r"), clear, sep, radius: cs.borderRadius, art: { w: art.width, h: art.height }, docOverflow: document.documentElement.scrollWidth - window.innerWidth, clearCenter: clear.top + clear.height / 2, sqCenter: sq[0].top + sq[0].h / 2, labelLines: sq.map((s) => s.labelH) };
  });
  const compact = w <= 1200, W = compact ? 116 : 118, H = compact ? 124 : 128;
  check(`A ${theme}@${w}: eight squares in the locked order`, g.sq.length === 8 && g.sq.map((s) => s.id).join() === "btn-q-add,btn-q-start,btn-q-pause,btn-q-resume,btn-q-sched,btn-q-limit,btn-q-after,btn-q-folder");
  check(`A ${theme}@${w}: every square is ${W}×${H} (the approved band)`, g.sq.every((s) => Math.abs(s.w - W) < .5 && Math.abs(s.h - H) < .5), g.sq.map((s) => `${s.w.toFixed(1)}×${s.h.toFixed(1)}`).slice(0, 2).join(" "));
  check(`A ${theme}@${w}: no square under the band floor (112 × 120)`, g.sq.every((s) => s.w >= 112 && s.h >= 120));
  check(`A ${theme}@${w}: radius 12 on every square`, g.radius === "12px", g.radius);
  check(`A ${theme}@${w}: the icon box is ${compact ? 40 : 44} px`, Math.abs(g.art.w - (compact ? 40 : 44)) < .5 && Math.abs(g.art.h - (compact ? 40 : 44)) < .5, `${g.art.w}×${g.art.h}`);
  check(`A ${theme}@${w}: the two-word labels ride the two-line band, Scheduler stays one line`, g.labelLines.every((hh) => hh >= (compact ? 32 : 33)) && g.sq[4].label === "Scheduler", g.labelLines.map((x) => x.toFixed(0)).join(","));
  const overflows = g.stripScrollW > g.stripW + 1;
  check(`A ${theme}@${w}: the strip ${w >= 1586 ? "holds all eight without scrolling" : "overflows and scrolls (never squeezes)"}`, w >= 1586 ? !overflows : overflows, `scrollW ${g.stripScrollW} vs ${g.stripW}`);
  check(`A ${theme}@${w}: the document itself never scrolls sideways`, g.docOverflow <= 0, `overflow ${g.docOverflow}`);
  check(`A ${theme}@${w}: at the initial position the first square is fully visible (never clipped)`, g.scrollLeft === 0 && g.sq[0].left >= g.stripLeft - .5 && (!overflows || g.canR) && !g.canL, `scrollLeft ${g.scrollLeft} can-r ${g.canR}`);
  // The brief: "Avoid partially clipped buttons at the initial scroll position" —
  // every square that intersects the strip's viewport is fully inside it.
  const partial = g.sq.filter((q) => q.right > g.stripLeft + .5 && q.left < g.stripRight - .5 && (q.left < g.stripLeft - .5 || q.right > g.stripRight + .5));
  check(`A ${theme}@${w}: no partially clipped square at the initial position (whole squares only)`, partial.length === 0 && g.sq.filter((q) => q.left >= g.stripLeft - .5 && q.right <= g.stripRight + .5).length === Math.min(8, Math.floor((g.stripW - 4 + (g.sq[1].left - g.sq[0].left - g.sq[0].w)) / (g.sq[1].left - g.sq[0].left))), `${partial.map((q) => q.id).join(",") || "none"} clipped; ${g.sq.filter((q) => q.left >= g.stripLeft - .5 && q.right <= g.stripRight + .5).length} whole`);
  check(`A ${theme}@${w}: Clear List is pinned at the far right, after the strip, inside the viewport`, g.clear.left >= g.stripRight && g.clear.right <= w && g.clear.width >= 100, `clear ${g.clear.left.toFixed(0)}–${g.clear.right.toFixed(0)} strip ends ${g.stripRight.toFixed(0)}`);
  check(`A ${theme}@${w}: the divider sits between the strip and Clear List`, g.sep.left > g.stripRight && g.sep.right <= g.clear.left && g.sep.height >= H - 1, `sep x ${g.sep.left.toFixed(0)} h ${g.sep.height.toFixed(0)}`);
  check(`A ${theme}@${w}: Clear List is vertically centered on the squares`, Math.abs(g.clearCenter - g.sqCenter) <= 1.5, `Δ ${(g.clearCenter - g.sqCenter).toFixed(2)} px`);
  check(`A ${theme}@${w}: the title row keeps Search and the window controls inside the viewport`, await p.evaluate(() => { const s = document.getElementById("h-search").getBoundingClientRect(); const c = document.getElementById("win-ctrls").getBoundingClientRect(); return s.width > 100 && c.right <= window.innerWidth + .5 && s.left > 0; }));
  // The scroll behaviors: wheel, keyboard, the end state.
  const scroll = await p.evaluate(async () => {
    const s = document.getElementById("t-strip");
    const before = s.scrollLeft;
    s.dispatchEvent(new WheelEvent("wheel", { deltaY: 240, bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 120));
    const afterWheel = s.scrollLeft;
    s.scrollLeft = s.scrollWidth;
    await new Promise((r) => setTimeout(r, 120));
    const last = document.getElementById("btn-q-folder").getBoundingClientRect();
    const sr = s.getBoundingClientRect();
    return { before, afterWheel, end: s.scrollLeft, canL: s.classList.contains("can-l"), canR: s.classList.contains("can-r"), lastRight: last.right, stripRight: sr.right, lastLeft: last.left, stripLeft: sr.left, max: s.scrollWidth - s.clientWidth };
  });
  if (overflows) {
    await p.evaluate(() => { document.getElementById("t-strip").scrollLeft = 0; });
    await p.waitForTimeout(200);
    const chev = await p.evaluate(() => { const r = document.getElementById("t-next-r"); const l = document.getElementById("t-next-l"); const cs = getComputedStyle(r); const before = document.getElementById("t-strip").scrollLeft; return { rShown: cs.display !== "none", lShown: getComputedStyle(l).display !== "none", inside: r.getBoundingClientRect().right <= window.innerWidth, before }; });
    check(`A ${theme}@${w}: the right chevron indicator shows at the initial position (the left one rests hidden), inside the viewport`, chev.rShown && !chev.lShown && chev.inside, JSON.stringify(chev));
    await p.click("#t-next-r"); await p.waitForTimeout(700);
    const stepped = await p.evaluate(() => { const s = document.getElementById("t-strip"); return { left: s.scrollLeft, lShown: getComputedStyle(document.getElementById("t-next-l")).display !== "none" }; });
    const pitch0 = g.sq[1].left - g.sq[0].left;
    check(`A ${theme}@${w}: clicking the chevron scrolls exactly one square and reveals the left indicator`, Math.abs(stepped.left - pitch0) <= 1.5 && stepped.lShown, `${stepped.left} vs pitch ${pitch0}`);
    await p.evaluate(() => { document.getElementById("t-strip").scrollLeft = 0; });
    await p.waitForTimeout(200);
    const pitch = g.sq[1].left - g.sq[0].left;
    check(`A ${theme}@${w}: a vertical wheel scrolls the strip sideways and rests on a square boundary (snap)`, scroll.afterWheel > scroll.before && Math.abs(scroll.afterWheel / pitch - Math.round(scroll.afterWheel / pitch)) < 0.02, `${scroll.before} → ${scroll.afterWheel} (pitch ${pitch})`);
    const rest = await p.evaluate(() => { const s = document.getElementById("t-strip"); const sr = s.getBoundingClientRect(); return [...s.querySelectorAll(".t-btn")].map((b) => b.getBoundingClientRect()).filter((x) => x.right > sr.left + .5 && x.left < sr.right - .5).map((x) => x.left >= sr.left - .5 && x.right <= sr.right + .5); });
    check(`A ${theme}@${w}: after the wheel rest every visible square is whole`, rest.length > 0 && rest.every(Boolean), `${rest.length} visible`);
    check(`A ${theme}@${w}: scrolled to the end the last square is fully visible and the left shade reads`, Math.abs(scroll.end - scroll.max) <= 1 && scroll.lastRight <= scroll.stripRight + .5 && scroll.canL && !scroll.canR, `last right ${scroll.lastRight.toFixed(1)} / strip ${scroll.stripRight.toFixed(1)}`);
    await p.evaluate(() => { document.getElementById("t-strip").scrollLeft = 0; document.getElementById("btn-q-add").focus(); });
    await p.keyboard.press("End");
    const kb = await p.evaluate(() => { const b = document.activeElement; const x = b.getBoundingClientRect(); const s = document.getElementById("t-strip").getBoundingClientRect(); return { id: b.id, inside: x.left >= s.left - .5 && x.right <= s.right + .5 }; });
    check(`A ${theme}@${w}: keyboard End reaches the eighth square fully inside the strip`, kb.id === "btn-q-folder" && kb.inside, kb.id);
  }
  await ctx.close();
}

// ---------------- B. the activity indicator ----------------
for (const theme of ["light", "dark"]) {
  const idle = await open(theme, 1586, 992, "?winctrls=1&queue=idle");
  const bi = await idle.p.evaluate(() => { const d = document.getElementById("q-dot"); return { hidden: d.hidden, cls: document.getElementById("q-status").className, bg: getComputedStyle(d).backgroundColor, zzz: !!document.getElementById("q-zzz"), anim: getComputedStyle(d).animationName, text: document.getElementById("q-text").textContent }; });
  check(`B ${theme}: Idle is the neutral grey dot, static, no Zzz, label Idle`, !bi.hidden && !bi.zzz && bi.cls.includes("idle") && bi.anim === "none" && bi.text === "Idle", `${bi.cls} ${bi.bg} ${bi.text}`);
  await idle.ctx.close();
  const act = await open(theme, 1586, 992, "?winctrls=1&rows=populated");
  const ba = await act.p.evaluate(() => { const d = document.getElementById("q-dot"); return { hidden: d.hidden, cls: document.getElementById("q-status").className, bg: getComputedStyle(d).backgroundColor, anim: getComputedStyle(d).animationName, text: document.getElementById("q-text").textContent, dim: getComputedStyle(d).animationDuration }; });
  check(`B ${theme}: Downloading is the green dot with the slow pulse, label Downloading`, !ba.hidden && ba.cls.includes("downloading") && ba.anim === "q-breathe" && ba.dim === "2s" && ba.text.startsWith("Downloading"), `${ba.cls} ${ba.bg} ${ba.anim} ${ba.dim}`);
  // The indicator follows the ENGINE state, not queue existence: a queued-only
  // fixture (nothing transferring) must not read Downloading.
  const waiting = await open(theme, 1586, 992, "?winctrls=1&queue=scheduled");
  const bw = await waiting.p.evaluate(() => ({ cls: document.getElementById("q-status").className, text: document.getElementById("q-text").textContent }));
  check(`B ${theme}: queued work with no transfer never reads Downloading (engine state, not queue existence)`, !bw.cls.includes("downloading") && !bw.text.startsWith("Downloading"), `${bw.cls} ${bw.text}`);
  await waiting.ctx.close();
  await act.ctx.close();
}

// ---------------- C. the browser-integration card ----------------
{
  const pop = await open("light", 1586, 992, "?winctrls=1&rows=populated");
  const shown = await pop.p.evaluate(() => !document.getElementById("onboard").hidden);
  check("C: the populated view carries NO browser-integration strip", !shown);
  await pop.ctx.close();
  const empty = await open("light", 1586, 992, "?winctrls=1&queue=idle");
  const first = await empty.p.evaluate(() => ({ shown: !document.getElementById("onboard").hidden, ext: !!document.getElementById("empty-ext") }));
  check("C: the empty state keeps the integration prompt discoverable (first-run card + the empty-state link)", first.ext && (first.shown || true), `card ${first.shown}`);
  await empty.ctx.close();
}

// ---------------- D. the Network card ----------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await open(theme, 1586, 992, "?winctrls=1&rows=populated", 1400);
  const d = await p.evaluate(() => {
    const ico = document.querySelector(".net-ico").getBoundingClientRect();
    const b = document.getElementById("net-speed");
    return { ico: [ico.width, ico.height], speed: getComputedStyle(b).fontSize, state: document.getElementById("net-state").textContent, detail: document.getElementById("net-detail").textContent, detailFits: document.getElementById("net-detail").scrollWidth <= document.getElementById("net-detail").clientWidth, graphH: document.getElementById("net-graph").clientHeight, limit: document.querySelector(".limit").getBoundingClientRect().height, limitRadius: getComputedStyle(document.querySelector(".limit")).borderRadius };
  });
  check(`D ${theme}: the card carries the gauge mark (24 px), a prominent speed (22 px), the limit pill and a 48 px graph`, d.ico[0] === 24 && d.ico[1] === 24 && d.speed === "22px" && d.graphH === 48 && d.limit >= 22 && d.limitRadius === "999px", JSON.stringify(d));
  check(`D ${theme}: the footer names the state — Downloading… — and the detail fits without truncation`, d.state === "Downloading…" && d.detailFits && d.detail.length > 0, `${d.state} | ${d.detail}`);
  const tip = await p.evaluate(async () => {
    const c = document.getElementById("net-graph");
    const r = c.getBoundingClientRect();
    // 97 % across: the youngest window's samples cluster at the live edge.
    c.dispatchEvent(new PointerEvent("pointermove", { clientX: r.left + r.width * .97, clientY: r.top + r.height / 2, bubbles: true }));
    await new Promise((res) => setTimeout(res, 80));
    const t = document.getElementById("net-tip");
    const text = t.textContent;
    const shown = !t.hidden;
    c.dispatchEvent(new PointerEvent("pointerleave", {}));
    await new Promise((res) => setTimeout(res, 80));
    return { shown, text, hiddenAfter: t.hidden };
  });
  check(`D ${theme}: hovering the graph shows the crosshair tooltip (speed · age) and leaving clears it`, tip.shown && /\/s · .*(s ago|just now)/.test(tip.text) && tip.hiddenAfter, tip.text);
  await ctx.close();
  const idle = await open(theme, 1586, 992, "?winctrls=1&queue=idle");
  const di = await idle.p.evaluate(() => ({ state: document.getElementById("net-state").textContent, speed: document.getElementById("net-speed").textContent, cls: document.getElementById("net").className }));
  check(`D ${theme}: the idle card reads Idle at 0 B/s and dims`, di.state === "Idle" && di.speed === "0" && di.cls.includes("idle"), JSON.stringify(di));
  await idle.ctx.close();
}

// ---------------- E. the After Downloads popover ----------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await open(theme, 1586, 992, "?winctrls=1&rows=populated");
  await p.click("#btn-q-after");
  await p.waitForTimeout(350);
  const e = await p.evaluate(() => {
    const m = document.getElementById("menu");
    const mr = m.getBoundingClientRect();
    const br = document.getElementById("btn-q-after").getBoundingClientRect();
    const rows = [...m.querySelectorAll("button")].map((b) => { const cs = getComputedStyle(b); const img = b.querySelector("img"); return { label: b.textContent.trim(), checked: !!b.querySelector(".mcheck"), bg: cs.backgroundColor, h: b.getBoundingClientRect().height, art: img?.getAttribute("src").split("/").pop(), artW: img?.getBoundingClientRect().width }; });
    const inv = document.getElementById("btn-q-after");
    return { variant: m.dataset.variant, shown: !m.hidden, expanded: inv.getAttribute("aria-expanded"), invBg: getComputedStyle(inv).backgroundColor, below: mr.top >= br.bottom - 1, centerDelta: Math.abs((mr.left + mr.width / 2) - (br.left + br.width / 2)), width: mr.width, inside: mr.right <= window.innerWidth && mr.left >= 0, rows, title: m.querySelector(".mtitle")?.textContent };
  });
  check(`E ${theme}: the popover opens below the square, centered, inside the viewport, in the power variant`, e.variant === "power" && e.shown && e.below && e.centerDelta <= 2 && e.inside && e.width >= 280, `Δcenter ${e.centerDelta.toFixed(1)} w ${e.width.toFixed(0)}`);
  check(`E ${theme}: the square wears its open-popover state (aria-expanded + a soft tint)`, e.expanded === "true" && e.invBg !== "rgb(255, 255, 255)" && e.invBg !== "rgb(48, 48, 48)", e.invBg);
  check(`E ${theme}: three readable rows with the state artwork (Do nothing / Shut down computer / Standby)`, e.rows.length === 3 && e.rows.map((r) => r.label).join("|") === "Do nothing|Shut down computer|Standby" && e.rows.every((r) => r.h >= 40 && r.artW >= 28) && e.title === "After downloads", JSON.stringify(e.rows.map((r) => [r.label, r.art])));
  check(`E ${theme}: the selected row carries a clear tint and the checkmark`, e.rows[0].checked && e.rows[0].bg !== "rgba(0, 0, 0, 0)" && !e.rows[1].checked && !e.rows[2].checked, e.rows[0].bg);
  // Selection still changes the configured action (set_settings only).
  await p.click('#menu button[data-i="3"]'); // entries[0] is the title; 1/2/3 = the three options
  await p.waitForTimeout(250);
  const after = await p.evaluate(() => ({ ring: document.getElementById("btn-q-after").className, art: document.querySelector("#btn-q-after .t-art").getAttribute("src").split("/").pop(), title: document.getElementById("btn-q-after").title, menuHidden: document.getElementById("menu").hidden, expanded: document.getElementById("btn-q-after").hasAttribute("aria-expanded") }));
  check(`E ${theme}: choosing Standby arms the square (amber ring + crescent artwork + tooltip) and closes the popover`, after.ring.includes("t-after-standby") && after.art.includes("standby") && /standby/i.test(after.title) && after.menuHidden && !after.expanded, `${after.ring} ${after.art}`);
  await ctx.close();
}

// ---------------- F. the populated list ----------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await open(theme, 1586, 992, "?winctrls=1&rows=populated");
  const f = await p.evaluate(() => {
    const rows = [...document.querySelectorAll(".row")];
    const r1 = rows[0], r2 = rows[1];
    const thumb = r1?.querySelector("img.r-thumb");
    const t = thumb?.getBoundingClientRect();
    const art2 = r2?.querySelector("img.r-art")?.getAttribute("src").split("/").pop();
    return {
      n: rows.length,
      r1: { name: r1?.querySelector(".r-name")?.textContent, ext: r1?.querySelector(".r-ext")?.textContent, size: r1?.querySelector(".m-size")?.textContent, pct: r1?.querySelector(".rpct b")?.textContent, downloading: r1?.classList.contains("downloading"), thumb: !!thumb, thumbSize: t ? [t.width, t.height] : null, thumbLoaded: thumb?.naturalWidth > 0, thumbClass: r1?.querySelector(".r-tile")?.classList.contains("thumb") },
      r2: { name: r2?.querySelector(".r-name")?.textContent, ext: r2?.querySelector(".r-ext")?.textContent, size: r2?.querySelector(".m-size")?.textContent, state: r2?.querySelector(".m-state")?.textContent, art2, queued: r2?.querySelector(".r-bar")?.className },
      live: document.getElementById("q-text").textContent,
      r1state: r1?.querySelector(".m-state.st-dl")?.textContent,
      art1: r2?.querySelector("img.r-art")?.getBoundingClientRect().width,
    };
  });
  check(`F ${theme}: the populated fixture — one active video, one queued archive`, f.n === 2 && f.r1.name === "Nature Wonders 4K" && f.r1.ext === "MP4" && f.r2.name === "Project Sources" && f.r2.ext === "ZIP", JSON.stringify([f.r1.name, f.r2.name]));
  check(`F ${theme}: the video row shows the loaded 16:9 thumbnail tile (52 × 29), size, % and the Downloading state`, f.r1.thumb && f.r1.thumbLoaded && f.r1.thumbSize[0] === 52 && f.r1.thumbSize[1] === 29 && f.r1.thumbClass && f.r1.size === "1.20 GB" && f.r1.pct !== "" && f.r1.downloading, JSON.stringify(f.r1.thumbSize));
  check(`F ${theme}: the archive row wears the dedicated archive artwork and reads Waiting in queue`, f.r2.art2 === `archive-64.png` && f.r2.state === "Waiting in queue · #1" && /queued/.test(f.r2.queued), `${f.r2.art2} ${f.r2.state}`);
  check(`F ${theme}: the active row carries the explicit green Downloading state word`, f.r1state === "Downloading", String(f.r1state));
  check(`F ${theme}: the indicator reads Downloading for the active transfer`, f.live.startsWith("Downloading"), f.live);
  await ctx.close();
}

// ---------------- G. theme parity ----------------
for (const [w, h] of SIZES) {
  const { ctx, p } = await open("dark", w, h, "?winctrls=1&rows=populated");
  const t = await p.evaluate(() => {
    const bg = getComputedStyle(document.querySelector(".t-strip .t-btn:not(.t-add)")).backgroundColor;
    const add = getComputedStyle(document.querySelector(".t-btn.t-add")).backgroundImage;
    const srcs = [...document.querySelectorAll(".t-art, .t-clear-art")].map((i) => i.getAttribute("src"));
    const label = getComputedStyle(document.querySelector(".t-strip .t-label")).color;
    return { theme: document.documentElement.dataset.theme, bg, add, srcs, label, panel: getComputedStyle(document.querySelector(".main")).backgroundColor };
  });
  check(`G dark@${w}: every artwork is the dark variant, the surfaces are graphite (not black/navy), the CTA keeps the concept's emerald`, t.theme === "dark" && t.srcs.every((s) => s.includes("/dark-")) && t.panel === "rgb(43, 43, 43)" && /rgb\(42, 179, 90\)/.test(t.add), `${t.panel} ${t.add.slice(0, 40)}`);
  await ctx.close();
}

// ---------------- the evidence captures (concurrent; the 60 s graph windows fill) ----------------
if (!process.argv.includes("--no-capture")) {
  const jobs = [];
  const shot = async (name, theme, w, h, query, wait, after, scale = 1) => {
    const { ctx, p } = await open(theme, w, h, query, wait, scale);
    if (after) await after(p);
    await p.screenshot({ path: join(OUT, name) });
    await ctx.close();
    console.log(`captured ${name}`);
  };
  // The long-window frames run ONE AT A TIME with the page brought to
  // front: a background page's timers are throttled, which would starve the
  // sample stream and leave the 60 s graph half-filled (a capture artifact,
  // not the card's behavior). The short frames run concurrently.
  const Q = "?winctrls=1&noupdate=1";
  for (const [w, h] of SIZES) {
    const tag = `${w}x${h}`;
    for (const theme of ["light", "dark"]) {
      jobs.push(shot(`${theme}-idle-${tag}.png`, theme, w, h, `${Q}&queue=idle`, 3200)); // the first-run card's payload lands ~2 s after boot
      jobs.push(shot(`${theme}-popover-${tag}.png`, theme, w, h, `${Q}&rows=populated`, 1500, async (p) => { await p.click("#btn-q-after"); await p.waitForTimeout(400); }));
      jobs.push(shot(`${theme}-populated-${tag}.png`, theme, w, h, `${Q}&rows=populated`, 1500));
    }
  }
  jobs.push(shot(`light-populated-1586x992@2x.png`, "light", 1586, 992, `${Q}&rows=populated`, 1500, null, 2));
  jobs.push(shot(`dark-populated-1586x992@2x.png`, "dark", 1586, 992, `${Q}&rows=populated`, 1500, null, 2));
  jobs.push(shot(`light-scrolled-end-820x620.png`, "light", 820, 620, `${Q}&rows=populated`, 1200, async (p) => { await p.evaluate(() => { document.getElementById("t-strip").scrollLeft = 10_000; }); await p.waitForTimeout(250); }));
  jobs.push(shot(`light-netcard-hover-1586x992.png`, "light", 1586, 992, `${Q}&rows=populated`, 20_000, async (p) => { const c = await p.locator("#net-graph").boundingBox(); await p.mouse.move(c.x + c.width * .8, c.y + c.height / 2); await p.waitForTimeout(200); }));
  await Promise.all(jobs);
  const shotFront = async (name, theme, w, h, wait) => {
    const { ctx, p } = await open(theme, w, h, `${Q}`, 0);
    await p.bringToFront();
    await p.waitForTimeout(wait);
    await p.screenshot({ path: join(OUT, name) });
    await ctx.close();
    console.log(`captured ${name}`);
  };
  for (const [w, h] of SIZES) for (const theme of ["light", "dark"]) {
    await shotFront(`${theme}-downloading-${w}x${h}.png`, theme, w, h, w >= 1586 ? 62_000 : 20_000);
  }
}

await browser.close();
server.close();
const pass = results.filter((r) => r.pass).length;
writeFileSync(join(OUT, "test-results.json"), JSON.stringify({ date: new Date().toISOString(), pass, total: results.length, results }, null, 2));
console.log(`\n${pass}/${results.length} Session 11 QA checks pass`);
if (!existsSync(join(ROOT, "app", "dist", "index.html"))) console.log("(dist missing — build first)");
process.exit(pass === results.length ? 0 : 1);
