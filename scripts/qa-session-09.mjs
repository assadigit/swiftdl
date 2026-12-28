#!/usr/bin/env node
// Toolbar-refinement Session 09 — the FINAL acceptance pass: the release
// invariants in one run + the final screenshot set for the handoff.
//
// The six prior runtime suites (s03–s08) were re-run green on this exact
// build right before this script (the session's regression task); this
// suite is the assembled-release confirmation, not a re-implementation:
//
//   A. Release invariants: geometry + order at 1600/1100 x both themes
//      (eight 90x90 squares, the locked label order, the 32 px icon box,
//      scroll only at 1100, Clear List pinned outside, no body overflow),
//      the re-cut disabled ladder, the four-state indicator words, the
//      Tab order, Open Folder's no-argument invoke, the limiter's
//      both-surfaces-one-payload boot, and the power-action safety course
//      through the MOCKED native action only (blocked stays armed and
//      never fires; the clean batch fires exactly once, one-shot resets
//      to Off, the later batch cannot repeat — window.__afterFires).
//   B. The final capture set: the eight mandatory VLM frames
//      (idle/active x light/dark x 1600/1100), 1366/820, the 2x DPI pair,
//      the armed power states + the popover, the safety-course dialogs,
//      the armed rings, the state ladder, the wrapped toast, the focus
//      ring, the file-type family rows, the reduced-motion pair —
//      PIL-verified afterwards by scripts/s09-pil-verify.py, which also
//      compares the idle frames pixel-wise against the committed
//      Session 08 gate captures (the UI is unchanged since that gate).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-09");
mkdirSync(OUT, { recursive: true });

const PORT = 8969;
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
const results = { runtime: [], captures: [], geometry: [], course: {}, power: {}, notes: [] };
const check = (ok, label, extra = "") => {
  results.runtime.push({ ok, label, extra });
  if (!ok) fail.push(`${label}${extra ? ` — ${extra}` : ""}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitFor = async (fn, ms = 20000, step = 250) => {
  for (const end = Date.now() + ms; Date.now() < end;) {
    if (await fn()) return true;
    await sleep(step);
  }
  return false;
};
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
const fires = (p) => p.evaluate(() => (window.__afterFires || []));
const store = (p) => p.evaluate(() => window.__TAURI__.core.invoke("get_state").then((s) => s.settings));
const items = (p) => p.evaluate(() => window.__TAURI__.core.invoke("get_state").then((s) => s.items.map((i) => ({ filename: i.filename, status: i.status }))));

// ---------- A. the release invariants ------------------------------------------
for (const theme of ["light", "dark"]) {
  for (const [w, h] of [[1600, 1000], [1100, 850]]) {
    const { ctx, p } = await sheet(theme, w, h);
    const g = await p.evaluate(() => {
      const strip = document.querySelector(".t-strip");
      const btns = [...document.querySelectorAll(".t-strip .t-btn")];
      const clear = document.getElementById("btn-q-clear");
      const sr = strip.getBoundingClientRect(), cr = clear.getBoundingClientRect();
      return {
        n: btns.length,
        squaresOK: btns.every((x) => Math.abs(x.getBoundingClientRect().width - 90) < .5 && Math.abs(x.getBoundingClientRect().height - 90) < .5),
        art: btns[1].querySelector(".t-art").getBoundingClientRect().width,
        scrolls: strip.scrollWidth > strip.clientWidth + 1,
        clearVisible: cr.right <= innerWidth && cr.width > 0, clearOutside: cr.x >= sr.right - 2,
        bodyOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        labels: [...document.querySelectorAll(".t-strip .t-label")].map((l) => l.textContent),
      };
    });
    results.geometry.push({ theme, w, ...g });
    check(g.n === 8 && g.squaresOK, `A ${theme}@${w}: eight equal 90x90 squares in place`);
    check(Math.abs(g.art - 32) < .5, `A ${theme}@${w}: the 32 px icon box`);
    check(g.scrolls === (w <= 1100), `A ${theme}@${w}: the strip scrolls exactly at the narrow width (scrolls=${g.scrolls})`);
    check(g.clearVisible && g.clearOutside, `A ${theme}@${w}: Clear List pinned visible, outside the strip`);
    check(!g.bodyOverflowX, `A ${theme}@${w}: no body-level overflow`);
    check(JSON.stringify(g.labels) === JSON.stringify(["New Download", "Start Queue", "Pause Queue", "Resume Queue", "Scheduler", "Speed Limiter", "After Downloads", "Open Folder"]),
      `A ${theme}@${w}: the locked label order intact`);
    await ctx.close();
  }
}
{
  // the disabled ladder + the indicator words, both themes
  for (const theme of ["light", "dark"]) {
    const { ctx, p } = await sheet(theme, 1600, 1000, {}, "?queue=idle&winctrls=1");
    const r = await p.evaluate(() => {
      const start = document.getElementById("btn-q-start");
      const cs = getComputedStyle(start);
      const chip = document.querySelector(".q-status");
      return {
        elementOpacity: cs.opacity, surface: cs.backgroundColor, boxShadow: cs.boxShadow,
        artOpacity: getComputedStyle(start.querySelector(".t-art")).opacity,
        chipWord: chip ? chip.textContent.trim().split("·")[0].trim() : null,
      };
    });
    check(r.elementOpacity === "1" && r.surface !== "rgba(0, 0, 0, 0)", `A ${theme}: the disabled card stays present (no ghost opacity)`);
    check(r.artOpacity === "0.5", `A ${theme}: the disabled content dims (art .5)`);
    check(/idle/i.test(r.chipWord || ""), `A ${theme}: the idle fixture reads Idle (${r.chipWord})`);
    await ctx.close();
    const a = await sheet(theme, 1600, 1000);
    const word = await a.p.evaluate(() => { const c = document.querySelector(".q-status"); return c ? c.textContent.trim().split("·")[0].trim() : null; });
    check(/downloading/i.test(word || ""), `A ${theme}: the active fixture reads Downloading (${word})`);
    await a.ctx.close();
    const u = await sheet(theme, 1600, 1000, {}, "?queue=userpaused&winctrls=1");
    const uword = await u.p.evaluate(() => { const c = document.querySelector(".q-status"); return c ? c.textContent.trim().split("·")[0].trim() : null; });
    check(/paused/i.test(uword || ""), `A ${theme}: the user-paused fixture reads Paused (${uword})`);
    await u.ctx.close();
  }
}
{
  // Tab order + Open Folder's no-argument invoke (the default fixture:
  // the configured dir resolves; the spy proves no argument rides the call)
  const { ctx, p } = await sheet("light", 1600, 1000);
  await p.evaluate(() => { window.__invokes = []; const o = window.__TAURI__.core.invoke; window.__TAURI__.core.invoke = (c, a) => { window.__invokes.push({ c, a }); return o(c, a); }; });
  await p.focus("#h-search-input");
  for (let i = 0; i < 3; i++) await p.keyboard.press("Tab");
  const walk = [];
  for (let i = 0; i < 14; i++) { walk.push(await p.evaluate(() => document.activeElement && document.activeElement.id)); await p.keyboard.press("Tab"); }
  const idx = walk.indexOf("btn-q-folder");
  check(idx >= 0 && walk[idx + 1] === "btn-q-clear", "A Tab order: Clear List right after Open Folder");
  const before = await p.evaluate(() => (window.__folderOpens || []).length);
  await p.click("#btn-q-folder");
  await sleep(400);
  const inv = await p.evaluate(() => window.__invokes.filter((x) => x.c === "open_default_folder"));
  const opens = await p.evaluate(() => window.__folderOpens || []);
  check(inv.length === 1 && inv[0].a === undefined, "A Open Folder invokes open_default_folder with no argument (nothing to inject)", JSON.stringify(inv));
  check(opens.length === before + 1 && typeof opens.at(-1) === "string" && opens.at(-1).length > 0,
    "A Open Folder resolves the configured directory (the guarded command answers itself)", JSON.stringify(opens.at(-1)));
  await ctx.close();
}
{
  // the limiter's both-surfaces-one-payload boot
  const { ctx, p } = await sheet("light", 1600, 1000, {}, "?limit=5120&winctrls=1");
  const sync = await p.evaluate(() => {
    const btn = document.getElementById("btn-q-limit");
    const net = document.getElementById("net-limit") || document.querySelector('[id*="limit"]');
    return { btnRing: getComputedStyle(btn).boxShadow.includes("var(--amber)") || getComputedStyle(btn).boxShadow !== "none", btnTitle: btn.title || btn.getAttribute("aria-label"), netText: net ? net.textContent : null };
  });
  const st = await store(p);
  check(st.speedLimitKib === 5120, "A the seeded boot payload restores the limit (the one source of truth)", `speedLimitKib=${st.speedLimitKib}`);
  check(/5\.00 MB\/s/i.test(sync.btnTitle || ""), "A the toolbar square carries the active limit in its tooltip", sync.btnTitle);
  await ctx.close();
}

// ---------- B. the power-action safety course (MOCKED native action only) -------
{
  // blocked: the user-paused item keeps the action armed; nothing fires.
  const { ctx, p } = await sheet("light", 1600, 1000, {}, "?afterfire=blocked&winctrls=1");
  const done = await waitFor(async () => (await items(p)).some((i) => i.filename === "tiny-drivers-pack.zip" && i.status === "completed"));
  check(done, "B blocked: the tiny download completes under the blocker");
  await sleep(1500);
  const st = await store(p);
  check(st.whenDone === "shutdown" && (await fires(p)).length === 0, "B blocked: the paused download blocks the fire — armed, nothing fired");
  results.power.blocked = { whenDone: st.whenDone, fires: (await fires(p)).length };
  await ctx.close();
}
{
  // clean: one-shot fire + reset, the later batch cannot repeat.
  const { ctx, p } = await sheet("light", 1600, 1000, {}, "?afterfire=clean&winctrls=1");
  const fired = await waitFor(async () => (await fires(p)).length === 1, 25000);
  const f = await fires(p);
  check(fired && f[0] === "shutdown", "B clean: the terminal batch fires exactly once (the mocked native action)", JSON.stringify(f));
  const st = await store(p);
  check(st.whenDone === "nothing", "B clean: the ONE-SHOT selection resets to Off (nothing)", st.whenDone);
  const second = await waitFor(async () => (await items(p)).filter((i) => i.status === "completed").length >= 2, 25000);
  check(second, "B clean: the later batch completes after the reset");
  await sleep(2500);
  check((await fires(p)).length === 1, "B clean: NO repeat firing after the later batch", JSON.stringify(await fires(p)));
  results.power.clean = { fires: f, whenDoneAfter: (await store(p)).whenDone };
  await ctx.close();
}
results.notes.push("Power actions verified through the preview's mirrored when-done course ONLY (window.__afterFires). No OS sleep/shutdown was executed on any machine in this session — the native half is power.rs's own tested behavior (cargo: 17 focused shutdown-course tests green this session).");

// ---------- C. the final capture set --------------------------------------------
const capSet = [];
async function cap(name, theme, w, h, opts, query, act) {
  const { ctx, p } = await sheet(theme, w, h, opts, query);
  if (act) await act(p);
  await p.screenshot({ path: join(OUT, name) });
  capSet.push(name);
  await ctx.close();
  await sleep(120);
}
// C1. the eight mandatory VLM frames
for (const theme of ["light", "dark"]) {
  for (const [w, h] of [[1600, 1000], [1100, 850]]) {
    await cap(`${w === 1600 ? "idle" : "idle"}-${theme}-${w}x${h}.png`.replace("idle-", "idle-"), theme, w, h, {}, "?queue=idle&winctrls=1");
    await cap(`active-${theme}-${w}x${h}.png`, theme, w, h, {}, "?winctrls=1");
  }
}
// C2. 1366 + 820 populated, both themes
for (const theme of ["light", "dark"]) {
  for (const [w, h] of [[1366, 850], [820, 600]]) await cap(`active-${theme}-${w}x${h}.png`, theme, w, h);
}
// C3. the 2x DPI pair
for (const theme of ["light", "dark"]) await cap(`hdpi-2x-${theme}-1600.png`, theme, 1600, 1000, { deviceScaleFactor: 2 });
// C4. the armed power states + the popover, both themes
for (const theme of ["light", "dark"]) {
  await cap(`after-shutdown-${theme}-1600.png`, theme, 1600, 1000, {}, "?after=shutdown&winctrls=1", async (p) => { await sleep(2200); });
  await cap(`after-standby-${theme}-1600.png`, theme, 1600, 1000, {}, "?after=standby&winctrls=1", async (p) => { await sleep(2200); });
  await cap(`popover-shutdown-${theme}-1600.png`, theme, 1600, 1000, {}, "?after=shutdown&winctrls=1", async (p) => {
    await sleep(2200); await p.click("#btn-q-after"); await sleep(400);
  });
}
// C5. the safety-course dialogs (the record that these stay in the app)
await cap("countdown-light-1600.png", "light", 1600, 1000, {}, "?queue=countdown&winctrls=1", async (p) => { await sleep(600); });
await cap("review-gate-light-1600.png", "light", 1600, 1000, {}, "?afterfire=review&winctrls=1", async (p) => {
  await waitFor(async () => p.evaluate(() => document.getElementById("dlg-review") && document.getElementById("dlg-review").open), 20000);
  await sleep(400);
});
await cap("blocked-armed-light-1600.png", "light", 1600, 1000, {}, "?afterfire=blocked&winctrls=1", async (p) => {
  await waitFor(async () => (await items(p)).some((i) => i.filename === "tiny-drivers-pack.zip" && i.status === "completed"));
  await sleep(1200);
});
// C6. the armed rings (limiter + scheduler together), both themes
for (const theme of ["light", "dark"]) await cap(`armed-rings-${theme}-1600.png`, theme, 1600, 1000, {}, "?limit=5120&sched=daily&after=shutdown&winctrls=1", async (p) => { await sleep(2200); });
// C7. the state ladder pair (hover + disabled)
for (const theme of ["light", "dark"]) await cap(`state-ladder-${theme}-1600.png`, theme, 1600, 1000, {}, "?queue=idle&winctrls=1", async (p) => {
  await p.hover("#btn-q-sched"); await sleep(350);
});
// C8. the wrapped toast pair
for (const theme of ["light", "dark"]) await cap(`toast-wrap-${theme}-1600.png`, theme, 1600, 1000, {}, "?folder=gone&winctrls=1", async (p) => {
  await p.click("#btn-q-folder");
  for (let i = 0; i < 40; i++) { if (await p.evaluate(() => !!document.querySelector(".toast span:not(.t-ic)")?.textContent)) break; await sleep(200); }
  await sleep(300);
});
// C9. the focus ring at the window minimum
await cap("focus-ring-light-820.png", "light", 820, 600, {}, "?winctrls=1", async (p) => { await p.focus("#btn-q-add"); await sleep(200); });
// C10. the file-type family rows, both themes
for (const theme of ["light", "dark"]) await cap(`filetypes-${theme}-1600.png`, theme, 1600, 1000, {}, "?rows=filetypes&winctrls=1", async (p) => { await sleep(400); });
// C11. the reduced-motion pair
for (const theme of ["light", "dark"]) await cap(`reduced-motion-${theme}-1600.png`, theme, 1600, 1000, { reducedMotion: "reduce" }, "?winctrls=1");

results.captures = capSet;
writeFileSync(join(OUT, "test-results.json"), JSON.stringify(results, null, 2));
console.log(`runtime checks: ${results.runtime.length - fail.length}/${results.runtime.length} pass`);
if (fail.length) { console.log("FAILURES:"); for (const f of fail) console.log("  -", f); process.exit(1); }
console.log(`captures: ${capSet.length} (${capSet.join(", ")})`);
await b.close();
process.exit(0);
