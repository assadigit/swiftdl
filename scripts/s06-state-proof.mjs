#!/usr/bin/env node
// Toolbar-refinement Session 06 — the objective three-state proof: the
// After Downloads square keeps its exact 90×90 geometry in Off / Shutdown /
// Standby × both themes (never wider); the armed states change ONLY the ring
// tint, the label color and the artwork variant; the surface background is
// identical in all three states (DECISIONS: never tint the entire button
// background); Off keeps the neutral ring with no dot or badge; and the
// ring values are per-theme (not an inversion). Reads computed styles from
// the running built app (the ?after= knobs seed the armed states).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-06");
mkdirSync(OUT, { recursive: true });
const PORT = 8966;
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
  const btn = document.getElementById("btn-q-after");
  const r = btn.getBoundingClientRect();
  const cs = getComputedStyle(btn);
  return {
    x: r.x, y: r.y, w: r.width, h: r.height,
    ringShutdown: btn.classList.contains("t-after-shutdown"), ringStandby: btn.classList.contains("t-after-standby"),
    shadow: cs.boxShadow, color: cs.color, bg: cs.backgroundColor,
    label: btn.querySelector(".t-label").textContent, labelColor: getComputedStyle(btn.querySelector(".t-label")).color,
    art: btn.querySelector(".t-art")?.dataset.art ?? null,
    dotCount: btn.querySelectorAll('.ni-dot, [class*="dot"], [class*="badge"]').length,
    childNodes: [...btn.children].map((c) => c.className),
  };
});
const sheetFor = async (theme, kind) => {
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1${kind ? `&after=${kind}` : ""}`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(1600);
  const st = await read(p);
  await ctx.close();
  return st;
};

const proof = {};
for (const theme of ["light", "dark"]) {
  const off = await sheetFor(theme, null);
  const sd = await sheetFor(theme, "shutdown");
  const st = await sheetFor(theme, "standby");
  proof[theme] = { off, shutdown: sd, standby: st };

  check(off.w === 90 && off.h === 90 && sd.w === 90 && sd.h === 90 && st.w === 90 && st.h === 90,
    `${theme}: the 90×90 geometry lock in all three states`, `${off.w} ${sd.w} ${st.w}`);
  check(off.x === sd.x && sd.x === st.x && off.y === sd.y, `${theme}: the square never moves (no layout shift between states)`);
  check(!off.ringShutdown && !off.ringStandby, `${theme}: Off carries no ring class (the plain neutral square)`);
  check(off.dotCount === 0, `${theme}: Off carries no dot, badge or accent`);
  check(sd.ringShutdown && !sd.ringStandby && st.ringStandby && !st.ringShutdown, `${theme}: each armed state toggles exactly its own ring class`);
  check(off.art === "after-downloads-off" && sd.art === "after-downloads-shutdown" && st.art === "after-downloads-standby",
    `${theme}: the artwork variant swaps per state (the pack's three variants)`, `${off.art}/${sd.art}/${st.art}`);
  check(off.bg === sd.bg && sd.bg === st.bg, `${theme}: the surface background is identical in all three states (never a fill)`, `${off.bg} vs ${sd.bg} vs ${st.bg}`);
  check(off.shadow !== sd.shadow && off.shadow !== st.shadow && sd.shadow !== st.shadow,
    `${theme}: the ring tint changes per state (Off neutral, Shutdown red, Standby amber)`);
  check(off.label === sd.label && sd.label === st.label && off.label === "After Downloads",
    `${theme}: the label text never changes (the state adds no text, no width)`);
  check(off.labelColor !== sd.labelColor && off.labelColor !== st.labelColor,
    `${theme}: the label color follows the state`);
  check(off.childNodes.join() === sd.childNodes.join() && sd.childNodes.join() === st.childNodes.join(),
    `${theme}: the square's children never change (no dot/badge element added)`, off.childNodes.join());
  check(!/rgb\(220, 73, 73/.test(sd.shadow) && !sd.color.includes("220, 73, 73"),
    `${theme}: the app token paints the shutdown state, not the raw pack reference #DC4949`, sd.shadow);
}
// The tints are per-theme distinct (not an inversion).
check(proof.light.shutdown.shadow !== proof.dark.shutdown.shadow, "the two themes render their own red ring values (independently tuned)");
check(proof.light.standby.shadow !== proof.dark.standby.shadow, "the two themes render their own amber ring values (independently tuned)");
check(proof.light.shutdown.labelColor !== proof.light.standby.labelColor, "light: the red and amber states stay distinct label colors");

await b.close();
serve.close();
writeFileSync(join(OUT, "state-proof.json"), JSON.stringify(proof, null, 2));
if (fail.length) { for (const f of fail) console.log("FAIL:", f); process.exit(1); }
console.log("three-state proof: geometry locked 90×90 across Off/Shutdown/Standby × both themes, ring tint + label + artwork only, surface identical, Off dotless — state-proof.json");
