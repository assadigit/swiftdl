// Toolbar-refinement Session 03 — runtime QA over the built app/dist:
// DOM/order, size parity (88–92 square, radius 9–11, all eight equal),
// keyboard tab order + activation, horizontal scroll and no clipping at
// 1600/1366/1100 widths, theme-correct artwork, Clear List separation —
// plus the session's capture set (light/dark × wide/narrow × populated/idle)
// saved to docs/toolbar-refinement/qa/session-03/.
//
// Follows the established repo pattern (scripts/qa-reshoot.mjs): serve the
// built app/dist with a one-file http server, drive it with Playwright,
// emulate the theme through prefers-color-scheme (mock default theme is
// "system"), let mock.ts stand in for the backend.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const DIST = new URL("../../app/dist/", import.meta.url).pathname; // not used; see below
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-03");
mkdirSync(OUT, { recursive: true });

const PORT = 8943;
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

const ORDER = ["btn-q-add", "btn-q-start", "btn-q-pause", "btn-q-resume", "btn-q-sched", "btn-q-limit", "btn-q-after", "btn-q-folder"];
const fail = [];
const results = { runtime: [], captures: [] };
const check = (ok, label, extra = "") => {
  results.runtime.push({ ok, label, extra });
  if (!ok) fail.push(`${label}${extra ? ` — ${extra}` : ""}`);
};

const b = await chromium.launch();

async function newSheet(theme, width, height) {
  const ctx = await b.newContext({ viewport: { width, height }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} }); // mock default: "system"
  return { ctx, p };
}

// ---- runtime contract at 1600/1366/1100 × light/dark (populated fixture) ----
for (const width of [1600, 1366, 1100]) {
  for (const theme of ["light", "dark"]) {
    const { ctx, p } = await newSheet(theme, width, 850);
    await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
    await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
    await p.waitForTimeout(2800); // let the live mock settle its transitions
    const m = await p.evaluate((ORDER) => {
      const strip = document.querySelector(".t-strip");
      const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom, top: r.top, left: r.left }; };
      const stripR = rect(strip);
      const btns = [...strip.querySelectorAll(".t-btn")];
      const ids = btns.map((x) => x.id);
      const data = btns.map((el) => {
        const label = el.querySelector(".t-label");
        const cs = getComputedStyle(el);
        return {
          id: el.id, disabled: el.disabled, aria: el.getAttribute("aria-label"),
          label: label?.textContent, labelRect: rect(label), rect: rect(el),
          radius: parseFloat(cs.borderRadius), bg: cs.backgroundImage, bgc: cs.backgroundColor,
          imgLoaded: [...el.querySelectorAll("img")].every((i) => i.complete && i.naturalWidth > 0),
          imgSrc: el.querySelector("img")?.getAttribute("src"),
        };
      });
      const clear = document.getElementById("btn-q-clear");
      const chip = document.getElementById("q-status");
      const title = document.getElementById("h-name");
      const search = document.getElementById("h-search");
      return {
        ids, data, stripR, stripScroll: { client: strip.clientWidth, scroll: strip.scrollWidth },
        clearRect: rect(clear), clearVisible: !!(clear.offsetParent || clear.getClientRects().length),
        chipRect: rect(chip), titleRect: rect(title), searchRect: rect(search),
        docW: document.documentElement.scrollWidth, win: innerWidth,
        themeAttr: document.documentElement.dataset.theme,
      };
    }, ORDER);
    const tag = `${theme} @${width}`;
    // DOM order
    check(JSON.stringify(m.ids) === JSON.stringify(ORDER), `${tag}: DOM order is the locked eight`, m.ids.join(","));
    // size parity
    const ws = new Set(m.data.map((d) => d.rect.w.toFixed(1))), hs = new Set(m.data.map((d) => d.rect.h.toFixed(1)));
    check(ws.size === 1 && hs.size === 1, `${tag}: all eight squares share one size`, [...ws].join("/") + " × " + [...hs].join("/"));
    const size = m.data[0].rect;
    check(size.w >= 88 && size.w <= 92 && size.h >= 88 && size.h <= 92, `${tag}: the square is 88–92 px`, `${size.w.toFixed(1)}×${size.h.toFixed(1)}`);
    check(new Set(m.data.map((d) => d.radius)).size === 1, `${tag}: one radius for all eight`, String(m.data[0].radius));
    check(m.data[0].radius >= 9 && m.data[0].radius <= 11, `${tag}: radius 9–11 px`, String(m.data[0].radius));
    check(new Set(m.data.map((d) => d.rect.y.toFixed(1))).size === 1, `${tag}: one baseline row (equal y)`, "");
    // New Download the only emerald fill; others flat surfaces
    const emerald = m.data.filter((d) => d.bgc && d.bgc !== "rgba(0, 0, 0, 0)" ? d.bgc : d.bg.includes("gradient"));
    check(m.data[0].bg.includes("gradient") && m.data[0].id === "btn-q-add", `${tag}: New Download fills emerald (gradient)`, m.data[0].bgc);
    check(m.data.slice(1).every((d) => !d.bg.includes("gradient")), `${tag}: the other seven keep neutral surfaces`, "");
    // artwork loaded + theme-correct
    check(m.data.every((d) => d.imgLoaded), `${tag}: all eight artwork images load`, "");
    check(m.data.every((d) => d.imgSrc.includes(`/${m.themeAttr === "dark" ? "dark" : "light"}-`)), `${tag}: artwork serves the resolved theme`, m.data[0].imgSrc);
    // labels intact (no clipping inside the button band)
    check(m.data.every((d) => d.labelRect.h <= 30.5 && d.labelRect.w <= d.rect.w + 0.5), `${tag}: labels render inside the square (≤2 lines, no width spill)`, "");
    check(m.data.every((d) => d.label && d.label.trim().length > 0), `${tag}: every square keeps its label`, "");
    // scroll contract
    const { client, scroll } = m.stripScroll;
    if (width >= 1366) check(scroll <= client + 1, `${tag}: wide width holds all eight without scrolling`, `scroll ${scroll} vs client ${client}`);
    else check(scroll > client, `${tag}: constrained width scrolls the strip`, `scroll ${scroll} vs client ${client}`);
    check(m.docW <= m.win + 1, `${tag}: no page-level horizontal overflow`, `doc ${m.docW} vs win ${m.win}`);
    // no clipping after scrolling to the last square
    await p.evaluate(() => { const s = document.querySelector(".t-strip"); s.scrollLeft = s.scrollWidth; });
    await p.waitForTimeout(120);
    const end = await p.evaluate(() => {
      const strip = document.querySelector(".t-strip");
      const stripR = strip.getBoundingClientRect();
      const folder = document.getElementById("btn-q-folder");
      const label = folder.querySelector(".t-label");
      const r = folder.getBoundingClientRect(), lr = label.getBoundingClientRect();
      return { stripR: { right: stripR.right, left: stripR.left }, folder: { right: r.right, left: r.left }, label: { right: lr.right, left: lr.left } };
    });
    check(end.folder.right <= end.stripR.right + 1, `${tag}: the last square scrolls fully into view`, JSON.stringify(end));
    check(end.label.right <= end.stripR.right + 1, `${tag}: no label clipped at the strip edge`, "");
    // Clear List separate + visible
    check(m.clearRect.h <= 34 && m.clearRect.h < m.data[0].rect.h && m.clearVisible, `${tag}: Clear List stays the quiet chip (short vs square), visible`, `${m.clearRect.w.toFixed(0)}x${m.clearRect.h.toFixed(0)}px`);
    check(m.clearRect.x >= m.stripR.right - 2, `${tag}: Clear List sits outside the strip`, "");
    check(m.clearRect.right <= m.win, `${tag}: Clear List never clips the viewport`, "");
    // header row contract
    check(m.chipRect.bottom <= m.stripR.top, `${tag}: the activity chip rides the title row`, JSON.stringify({ cb: m.chipRect.bottom, st: m.stripR.top }));
    check(m.chipRect.right <= m.searchRect.left, `${tag}: chip before Search`, JSON.stringify({ cr: m.chipRect.right, sl: m.searchRect.left }));
    // keyboard: derived tab order over enabled squares
    const expectedTab = m.data.filter((d) => !d.disabled).map((d) => d.id);
    await p.evaluate(() => { document.body.focus(); });
    const trail = [];
    for (let i = 0; i < 45; i++) {
      await p.keyboard.press("Tab");
      const id = await p.evaluate(() => document.activeElement?.id || document.activeElement?.className || "");
      if (id) trail.push(id);
      if (trail.filter((t) => expectedTab.includes(t)).length === expectedTab.length) break;
    }
    const stripTrail = trail.filter((id) => expectedTab.includes(id));
    check(JSON.stringify(stripTrail) === JSON.stringify(expectedTab), `${tag}: tab order walks the enabled squares in DOM order`, trail.join(" → "));
    // activation: Enter on New Download opens the composer
    await p.focus("#btn-q-add");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(150);
    const composerOpen = await p.evaluate(() => document.getElementById("dlg-add").open);
    check(composerOpen, `${tag}: Enter on New Download opens the composer`, "");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(120);
    // arrow keys walk the strip (ARIA toolbar)
    await p.focus("#btn-q-add");
    await p.keyboard.press("ArrowRight");
    const afterArrow = await p.evaluate(() => document.activeElement?.id || "");
    check(expectedTab.indexOf(afterArrow) === 1, `${tag}: ArrowRight walks to the next enabled square`, afterArrow);
    await p.keyboard.press("End");
    const endFocus = await p.evaluate(() => document.activeElement?.id || "");
    check(endFocus === expectedTab[expectedTab.length - 1], `${tag}: End lands on the strip's last enabled square`, endFocus);
    const centered = await p.evaluate(() => {
      const s = document.querySelector(".t-strip");
      const f = document.activeElement;
      return { left: f.getBoundingClientRect().left - s.getBoundingClientRect().left, client: s.clientWidth, w: f.getBoundingClientRect().width };
    });
    check(centered.left >= -1, `${tag}: focus recenters the square inside the strip`, JSON.stringify(centered));
    await ctx.close();
  }
}

// ---- captures: light/dark × wide/narrow × populated/idle ----------------------
const shots = [
  ["light", 1600, 1000, "", "01-light-1600x1000-populated.png"],
  ["dark", 1600, 1000, "", "02-dark-1600x1000-populated.png"],
  ["light", 1600, 1000, "?queue=idle", "03-light-1600x1000-idle-empty.png"],
  ["dark", 1600, 1000, "?queue=idle", "04-dark-1600x1000-idle-empty.png"],
  ["light", 1100, 850, "", "05-light-1100x850-populated.png"],
  ["dark", 1100, 850, "", "06-dark-1100x850-populated.png"],
  ["light", 1100, 850, "?queue=idle", "07-light-1100x850-idle-empty.png"],
  ["dark", 1100, 850, "?queue=idle", "08-dark-1100x850-idle-empty.png"],
];
for (const [theme, w, h, qs, name] of shots) {
  const { ctx, p } = await newSheet(theme, w, h);
  await p.goto(`http://127.0.0.1:${PORT}/${qs}${qs ? "&" : "?"}winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  await p.screenshot({ path: join(OUT, name) });
  results.captures.push(name);
  await ctx.close();
}
// toolbar-region crops (VLM zoom input) + the keyboard focus ring, both themes
for (const [theme, name] of [["light", "09-toolbar-crop-light-1600.png"], ["dark", "10-toolbar-crop-dark-1600.png"]]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  const box = await p.evaluate(() => {
    const r = document.querySelector(".header").getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await p.screenshot({ path: join(OUT, name), clip: box });
  results.captures.push(name);
  await ctx.close();
}
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  await p.focus("#btn-q-sched");
  await p.waitForTimeout(250);
  const box = await p.evaluate(() => {
    const r = document.querySelector(".header").getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await p.screenshot({ path: join(OUT, "11-focus-ring-light-1600.png"), clip: box });
  results.captures.push("11-focus-ring-light-1600.png");
  await ctx.close();
}

await b.close();
serve.close();
writeFileSync(join(OUT, "test-results.json"), JSON.stringify(results, null, 2));
const passed = results.runtime.filter((r) => r.ok).length;
console.log(`runtime checks: ${passed}/${results.runtime.length} pass`);
for (const f of fail) console.log("FAIL:", f);
if (fail.length) process.exit(1);
console.log("captures:", results.captures.join(", "));
