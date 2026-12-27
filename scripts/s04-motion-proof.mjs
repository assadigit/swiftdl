#!/usr/bin/env node
// Toolbar-refinement Session 04 — the ring's motion proof. A static capture
// cannot show the ~2 s breathing ring, so this script catches the dot at
// four phases of the cycle (frames 600 ms apart), crops the indicator at
// 6× zoom, picks the visually most-different pair and saves it beside the
// measured RMS delta — objective evidence that the calm ring expands and
// rests (CSS animation, no JS timer), paired with the QA's computed-style
// proof (animation-name q-breathe, duration 2s, infinite).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-04");
mkdirSync(OUT, { recursive: true });
const PORT = 8945;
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
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: "light" });
const p = await ctx.newPage();
await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
await p.waitForTimeout(2800);

// The indicator's box (dot + ring reach) in page coordinates.
const box = await p.evaluate(() => {
  const dot = document.getElementById("q-dot");
  const r = dot.getBoundingClientRect();
  return { x: r.x, y: r.y, w: r.width, h: r.height };
});
// Crop generous room around the dot so the ~6 px ring halo lands inside,
// then zoom 6× with nearest-neighbor so the phases compare honestly.
const clip = { x: Math.floor(Math.max(0, box.x - 14)), y: Math.floor(Math.max(0, box.y - 14)), width: Math.ceil(box.w + 28), height: Math.ceil(box.h + 28) };
const frames = [];
for (let i = 0; i < 4; i++) {
  const buf = await p.screenshot({ clip });
  frames.push(await sharp(buf).resize(clip.width * 6, clip.height * 6, { kernel: "nearest" }).png().toBuffer());
  if (i < 3) await p.waitForTimeout(600);
}
await ctx.close();
await b.close();
serve.close();

// The RMS delta between every pair; the most different pair is the proof.
const raws = [];
for (const f of frames) raws.push(await sharp(f).raw().toBuffer({ resolveWithObject: true }));
const rms = (a, b) => {
  let s = 0;
  for (let i = 0; i < a.data.length; i++) s += (a.data[i] - b.data[i]) ** 2;
  return Math.sqrt(s / a.data.length);
};
let best = { d: -1, i: 0, j: 1 };
const table = [];
for (let i = 0; i < raws.length; i++) for (let j = i + 1; j < raws.length; j++) {
  const d = Math.round(rms(raws[i], raws[j]) * 10) / 10;
  table.push([i, j, d]);
  if (d > best.d) best = { d, i, j };
}
// Stack the chosen pair side by side with phase labels.
const W = raws[0].info.width, H = raws[0].info.height, GAP = 12;
const label = (t) => Buffer.from(`<svg width="${W}" height="30"><rect width="100%" height="100%" fill="#1c1c1c"/><text x="10" y="21" font-family="monospace" font-size="17" fill="#fff">${t}</text></svg>`);
await sharp({ create: { width: W * 2 + GAP, height: (H + 30) * 2 + GAP, channels: 3, background: "#1c1c1c" } })
  .composite([
    { input: label(`frame ${best.i} — the ring's phase A`), left: 0, top: 0 },
    { input: frames[best.i], left: 0, top: 30 },
    { input: label(`frame ${best.j} — the ring's phase B (600 ms x ${best.j - best.i} later)`), left: W + GAP, top: 0 },
    { input: frames[best.j], left: W + GAP, top: 30 },
  ])
  .png().toFile(join(OUT, "19-ring-motion-pair.png"));

// The full cycle strip (the VLM round-3 follow-up): all four frames,
// 600 ms apart — 2.4 s > one full 2 s cycle, so the strip spans the
// whole breath and shows the core staying stable while the halo swells
// and rests (no flashing).
const SLBL = 26;
await sharp({ create: { width: W, height: (H + SLBL) * frames.length, channels: 3, background: "#1c1c1c" } })
  .composite(frames.flatMap((f, i) => [
    { input: Buffer.from(`<svg width="${W}" height="${SLBL}"><rect width="100%" height="100%" fill="#1c1c1c"/><text x="10" y="19" font-family="monospace" font-size="15" fill="#fff">t+${i * 600} ms</text></svg>`), left: 0, top: i * (H + SLBL) },
    { input: f, left: 0, top: i * (H + SLBL) + SLBL },
  ]))
  .png().toFile(join(OUT, "21-ring-cycle-strip.png"));

writeFileSync(join(OUT, "motion-proof.json"), JSON.stringify({
  cycle: "2s ease-in-out infinite (computed-style proof in test-results.json)",
  frames: 4, spacingMs: 600,
  pairwiseRms: table.map(([i, j, d]) => `f${i}-f${j}: ${d}`),
  chosenPair: [`frame ${best.i}`, `frame ${best.j}`], rms: best.d,
  verdict: best.d > 3 ? "the ring visibly breathes between phases (RMS > 3)" : "INSUFFICIENT DELTA — investigate",
}, null, 2));
console.log(`motion pair saved (frames ${best.i}/${best.j}, RMS ${best.d}); pairwise: ${table.map(([i, j, d]) => `f${i}-f${j}:${d}`).join("  ")}`);
process.exit(best.d > 3 ? 0 : 1);
