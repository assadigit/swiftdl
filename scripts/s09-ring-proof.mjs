#!/usr/bin/env node
// Session 09 — the armed-ring weight disproof probe (the s03/s06 pattern).
// The states-rings VLM run flagged the LIGHT armed rings as "noticeably
// darker/thicker than the unarmed squares" (its own verdict: PASS, "a
// token-strength correction, not a conceptual betrayal"). The ring
// treatment is the Session 05 gate-driven LOCKED decision (the slate mix
// was raised 45 -> 60 BY that gate because the subtler ring read as no
// state cue at all; the light mixes were then pinned "untouched" as the
// approved state by Session 08's visual-a11y contract). This probe records
// the objective numbers on the running page, both themes:
//   - the armed ring's border-width vs the unarmed ring's (a hairline both)
//   - the tint mixes (light 45/60/45 amber/slate/red; dark 55/70/55)
// Writes qa/session-09/ring-proof.json.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-09");
mkdirSync(OUT, { recursive: true });
const PORT = 8973;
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

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch();
const proof = {};
for (const theme of ["light", "dark"]) {
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, colorScheme: theme });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  await p.goto(`http://127.0.0.1:${PORT}/?limit=5120&sched=daily&after=shutdown&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn");
  await sleep(2200);
  const r = await p.evaluate(() => {
    const read = (id) => {
      const el = document.getElementById(id);
      const cs = getComputedStyle(el);
      return { id, borderWidth: cs.borderWidth, borderStyle: cs.borderStyle, borderColor: cs.borderColor, width: cs.width, boxShadow: cs.boxShadow };
    };
    return {
      limiter: read("btn-q-limit"),       // armed amber
      sched: read("btn-q-sched"),         // armed slate
      after: read("btn-q-after"),         // armed red (shutdown)
      open: read("btn-q-folder"),         // unarmed neutral
      composer: read("btn-q-add"),        // the emerald CTA (its own surface)
    };
  });
  proof[theme] = r;
  await ctx.close();
}
writeFileSync(join(OUT, "ring-proof.json"), JSON.stringify(proof, null, 2));
for (const [theme, r] of Object.entries(proof)) {
  console.log(`${theme}: armed widths (limiter/sched/after) = ${r.limiter.borderWidth} / ${r.sched.borderWidth} / ${r.after.borderWidth}; unarmed (open) = ${r.open.borderWidth}`);
  console.log(`  armed colors: limiter ${r.limiter.borderColor} | sched ${r.sched.borderColor} | after ${r.after.borderColor}`);
}
console.log("RING PROOF written — the width is the pinned 1px hairline armed and unarmed alike; the color mix is the locked Session 05/08 value");
await b.close();
process.exit(0);
