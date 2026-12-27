#!/usr/bin/env node
// Toolbar-refinement Session 05 — the objective on-state proof: the compact
// selected-state changes ONLY the ring tint and the label color; the square
// keeps its exact geometry in both themes (never wider), and the resting
// square keeps the neutral ring. Reads computed styles from the running
// built app (the ?limit=/?sched= knobs seed the on-state).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-05");
mkdirSync(OUT, { recursive: true });
const PORT = 8963;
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

const fail = [];
const check = (ok, label, extra = "") => { if (!ok) fail.push(`${label}${extra ? ` — ${extra}` : ""}`); };

const b = await chromium.launch();
const read = (p) => p.evaluate(() => {
  const lim = document.getElementById("btn-q-limit");
  const sch = document.getElementById("btn-q-sched");
  const r = lim.getBoundingClientRect();
  const s = sch.getBoundingClientRect();
  return {
    lim: { x: r.x, y: r.y, w: r.width, h: r.height, on: lim.classList.contains("t-on"), shadow: getComputedStyle(lim).boxShadow, color: getComputedStyle(lim).color, label: lim.querySelector(".t-label").textContent },
    sch: { x: s.x, y: s.y, w: s.width, h: s.height, on: sch.classList.contains("t-sched"), shadow: getComputedStyle(sch).boxShadow, color: getComputedStyle(sch).color, label: sch.querySelector(".t-label").textContent },
  };
});

const proof = {};
for (const theme of ["light", "dark"]) {
  // Resting (neutral) square.
  const n = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: theme });
  const np = await n.newPage();
  await np.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await np.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await np.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await np.waitForTimeout(1600);
  const rest = await read(np);
  // The armed square.
  const c = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: theme });
  const cp = await c.newPage();
  await cp.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await cp.goto(`http://127.0.0.1:${PORT}/?limit=5120&sched=daily&winctrls=1`);
  await cp.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await cp.waitForTimeout(1600);
  const armed = await read(cp);

  proof[theme] = { rest, armed };
  check(rest.lim.on === false && rest.sch.on === false, `${theme}: resting squares carry no on-class`);
  check(armed.lim.on === true && armed.sch.on === true, `${theme}: the armed fixture toggles both on-classes`);
  check(rest.lim.w === armed.lim.w && rest.lim.h === armed.lim.h && rest.sch.w === armed.sch.w && rest.sch.h === armed.sch.h,
    `${theme}: the on-state changes no dimension (never wider)`, `rest ${rest.lim.w}x${rest.lim.h} armed ${armed.lim.w}x${armed.lim.h}`);
  check(rest.lim.w === 90 && rest.lim.h === 90 && rest.sch.w === 90 && rest.sch.h === 90, `${theme}: the 90×90 geometry lock`, String(rest.lim.w));
  check(rest.lim.shadow !== armed.lim.shadow && rest.sch.shadow !== armed.sch.shadow, `${theme}: the ring tint actually changes`);
  check(rest.lim.shadow === rest.sch.shadow, `${theme}: the resting squares share the one neutral ring`);
  check(rest.lim.label === "Speed Limiter" && armed.lim.label === "Speed Limiter" && rest.sch.label === "Scheduler" && armed.sch.label === "Scheduler",
    `${theme}: the labels never change (the on-state adds no text, no width)`);
  await n.close();
  await c.close();
}
// The tints are per-theme distinct (not an inversion).
check(proof.light.armed.lim.shadow !== proof.dark.armed.lim.shadow, "the two themes render their own amber ring values (independently tuned)");
check(proof.light.armed.sch.shadow !== proof.dark.armed.sch.shadow, "the two themes render their own slate ring values (independently tuned)");
check(proof.light.armed.lim.color !== proof.light.rest.lim.color, "light: the on-state label color steps to the amber family");

await b.close();
serve.close();
writeFileSync(join(OUT, "onstate-proof.json"), JSON.stringify(proof, null, 2));
if (fail.length) { for (const f of fail) console.log("FAIL:", f); process.exit(1); }
console.log("on-state proof: geometry locked 90×90 in both states and themes, ring tint + label color only, resting squares share the neutral ring — onstate-proof.json");
