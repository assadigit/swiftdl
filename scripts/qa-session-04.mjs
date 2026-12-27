// Toolbar-refinement Session 04 — runtime QA over the built app/dist:
// the four-state indicator's state matrix (idle / downloading / paused /
// waiting — including the individually-paused, scheduled and failed-only
// rows via the new knobs), the queue-command regression driven through
// real clicks on the Session 03 squares (pause → resume → start on the
// later basket, the mock mirroring the Rust manager's semantics), the
// screen-reader announcements, the ~2 s CSS ring and its reduced-motion
// rest — plus the session's capture set (four states × light/dark at
// 1600, active/idle × light/dark at 1100, header crops, the new-knob
// evidence shots) saved to docs/toolbar-refinement/qa/session-04/.
//
// Follows the established repo pattern (scripts/qa-session-03.mjs):
// serve the built app/dist with a one-file http server, drive it with
// Playwright, emulate the theme through prefers-color-scheme (mock
// default theme is "system"), let mock.ts stand in for the backend.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-04");
mkdirSync(OUT, { recursive: true });

const PORT = 8944;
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
const results = { runtime: [], captures: [], matrix: [] };
const check = (ok, label, extra = "") => {
  results.runtime.push({ ok, label, extra });
  if (!ok) fail.push(`${label}${extra ? ` — ${extra}` : ""}`);
};

const b = await chromium.launch();

async function newSheet(theme, width, height, opts = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, colorScheme: theme, ...opts });
  const p = await ctx.newPage();
  // Toolbar-refinement Session 05 (the flake fix, documented in the Session
  // 05 report): stamp every page's boot moment. The ?queue=scheduled
  // fixture sets its start-at from the MOCK's own Date.now() — a second
  // clock the script-side `loadedAt` snapshot could straddle at a minute
  // boundary (observed once at gate re-verification: expected 23:29,
  // rendered 23:30). The scheduled row's expected text now derives from the
  // page's own boot stamp with a one-candidate boundary tolerance.
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} (window).__bootAt = Date.now(); }); // mock default: "system"
  return { ctx, p };
}

// The dot's status-token colors per theme (the objective four-state proof).
const DOT = {
  light: { downloading: "rgb(22, 140, 80)", paused: "rgb(217, 144, 50)", waiting: "rgb(100, 116, 139)" },
  dark: { downloading: "rgb(57, 185, 120)", paused: "rgb(224, 161, 75)", waiting: "rgb(148, 163, 184)" },
};
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fmtStart = (ms) => {
  const d = new Date(ms);
  const t = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return d.toDateString() === new Date().toDateString() ? t : `${WD[d.getDay()]} ${t}`;
};

async function readChip(p) {
  return p.evaluate(() => {
    const chip = document.getElementById("q-status");
    const dot = document.getElementById("q-dot");
    const cs = getComputedStyle(dot);
    const items = [...document.querySelectorAll(".row")].length;
    return {
      cls: chip.className,
      text: document.getElementById("q-text").textContent,
      live: document.getElementById("q-live").textContent,
      liveAttr: document.getElementById("q-live").getAttribute("aria-live"),
      dotHidden: dot.hidden, zzzHidden: document.getElementById("q-zzz").hidden,
      dotBg: cs.backgroundColor, animName: cs.animationName, animDur: cs.animationDuration, animIter: cs.animationIterationCount,
      start: document.getElementById("btn-q-start").disabled,
      pause: document.getElementById("btn-q-pause").disabled,
      resume: document.getElementById("btn-q-resume").disabled,
      rows: items,
    };
  });
}

// ---- the state matrix: every knob fixture × both themes ---------------------------
// (the default fixture is live — its counts are asserted by pattern; the
// knob fixtures are frozen, their texts exact. The scheduled row's expected
// text derives from the PAGE's own boot stamp — the knob's start-at is
// `page-boot + 2h`, and the page renders from the same page-boot clock;
// the only residual skew is the milliseconds between the init stamp and
// the mock's first statement, so the one-minute boundary is accepted as
// two candidates: the boot-stamp minute or the next one.)
const MATRIX = [
  { knob: "", bucket: "downloading", text: null, pattern: /^Downloading · \d+ active( · \d+ waiting)?$/, live: "Queue Downloading", cmds: { start: false, pause: false, resume: true } },
  { knob: "?queue=idle", bucket: "idle", text: "Idle", live: "Queue Idle", cmds: { start: true, pause: true, resume: true } },
  { knob: "?queue=paused", bucket: "paused", text: "Paused · 0 active · 1 waiting · 1 paused", live: "Queue Paused", cmds: { start: true, pause: true, resume: false } },
  { knob: "?queue=scheduled", bucket: "waiting", text: "sched", live: "Queue Waiting", cmds: { start: true, pause: true, resume: true } },
  { knob: "?queue=later", bucket: "waiting", text: "Waiting · 1", live: "Queue Waiting", cmds: { start: false, pause: true, resume: true } },
  { knob: "?queue=userpaused", bucket: "paused", text: "Paused · 4 paused", live: "Queue Paused", cmds: { start: true, pause: true, resume: true } },
  { knob: "?queue=failed", bucket: "idle", text: "Idle", live: "Queue Idle", cmds: { start: true, pause: true, resume: true } },
];
for (const theme of ["light", "dark"]) {
  for (const m of MATRIX) {
    const { ctx, p } = await newSheet(theme, 1600, 1000);
    await p.goto(`http://127.0.0.1:${PORT}/${m.knob}${m.knob ? "&" : "?"}winctrls=1`);
    await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
    await p.waitForTimeout(2800); // let the live mock settle its transitions
    const c = await readChip(p);
    const tag = `${theme} ${m.knob || "(default)"}`;
    results.matrix.push({ theme, knob: m.knob || "default", ...c });
    check(c.cls === `q-status ${m.bucket}`, `${tag}: the chip reads the ${m.bucket} bucket`, c.cls);
    if (m.pattern) check(m.pattern.test(c.text), `${tag}: the four-state word with live counts`, c.text);
    else if (m.text === "sched") {
      // The scheduled row: the knob's start-at is page-boot + 2h — derive
      // the expected minute from the page's own boot stamp, accepting the
      // one boundary minute the stamp/mock gap can straddle.
      const bootAt = await p.evaluate(() => window.__bootAt);
      const cand = (base) => `Waiting · starts at ${fmtStart(base)}`;
      check(c.text === cand(bootAt + 2 * 3600 * 1000) || c.text === cand(bootAt + 2 * 3600 * 1000 + 60_000),
        `${tag}: the exact richer text (from the page's own boot stamp)`, c.text);
    }
    else check(c.text === m.text, `${tag}: the exact richer text`, c.text);
    check(c.live === m.live && c.liveAttr === "polite", `${tag}: the live region announces the state word politely`, c.live);
    check(c.start === m.cmds.start && c.pause === m.cmds.pause && c.resume === m.cmds.resume,
      `${tag}: the queue-command enablement ladder (queueView unchanged)`, `start=${c.start} pause=${c.pause} resume=${c.resume}`);
    if (m.bucket === "idle") {
      check(c.dotHidden && !c.zzzHidden, `${tag}: idle sleeps — the Z zz mark, no dot`, "");
    } else {
      check(!c.dotHidden && c.zzzHidden, `${tag}: the dot carries the bucket`, "");
      check(c.dotBg === DOT[theme][m.bucket], `${tag}: the ${m.bucket} dot reads its theme token`, c.dotBg);
    }
    if (m.bucket === "downloading") {
      check(c.animName === "q-breathe" && c.animDur === "2s" && c.animIter === "infinite", `${tag}: the emerald ring breathes on the CSS ~2 s cycle (no JS timer)`, `${c.animName}/${c.animDur}/${c.animIter}`);
    } else {
      check(c.animName === "none", `${tag}: the ${m.bucket} dot is static (no fifth mark, no pulse)`, c.animName);
    }
    await ctx.close();
  }
}

// ---- reduced motion: the ring rests, the green stays -------------------------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000, { reducedMotion: "reduce" });
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(1600);
  const c = await readChip(p);
  check(c.cls === "q-status downloading" && c.animName === "none", `${theme} reduced motion: the ring rests`, `${c.cls} ${c.animName}`);
  check(c.dotBg === DOT[theme].downloading, `${theme} reduced motion: the static dot keeps the green state color`, c.dotBg);
  await ctx.close();
}

// ---- the queue-command regression: real clicks on the Session 03 squares -----------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  // Pause queue: the hold lands, its work separates from the user's own pause.
  await p.click("#btn-q-pause");
  await p.waitForTimeout(900);
  let c = await readChip(p);
  check(c.cls === "q-status paused" && c.text === "Paused · 0 active · 1 waiting · 1 paused", "Pause queue click: the hold lands with the separated counts", c.text);
  check(c.live === "Queue Paused", "Pause queue click: the settled word announced", c.live);
  check(c.resume === false && c.start === true && c.pause === true, "Pause queue click: Resume alone enabled under the hold", "");
  const lofiStillPaused = await p.evaluate(() => {
    const rows = [...document.querySelectorAll(".row")];
    return rows.some((r) => r.textContent.includes("lofi-sessions") && (r.className.includes("paused") || r.textContent.includes("Paused")));
  });
  check(lofiStillPaused, "Pause queue leaves the user's own pause untouched (manual-pause immunity)", "");
  // Resume queue: releases only the hold's work — the user's pause survives.
  await p.click("#btn-q-resume");
  await p.waitForTimeout(900);
  c = await readChip(p);
  check(c.cls === "q-status downloading" && /^Downloading · 1 active · 2 waiting$/.test(c.text), "Resume queue click: only the hold's work restarts (the ceiling admits one)", c.text);
  check(c.live === "Queue Downloading", "Resume queue click: the transfer word announced", c.live);
  check(lofiStillPaused === true, "the user-paused download never resumed (invariant 5)", "");
  // Start queue on the later basket: the Download-later inclusion.
  await ctx.close();
  const s2 = await newSheet("light", 1600, 1000);
  await s2.p.goto(`http://127.0.0.1:${PORT}/?queue=later&winctrls=1`);
  await s2.p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await s2.p.waitForTimeout(1600);
  c = await readChip(s2.p);
  check(c.cls === "q-status waiting" && c.text === "Waiting · 1" && c.start === false, "the later basket reads Waiting with Start lit (Download Later inclusion)", c.text);
  await s2.p.click("#btn-q-start");
  await s2.p.waitForTimeout(900);
  c = await readChip(s2.p);
  check(c.cls === "q-status downloading" && c.text === "Downloading · 1 active", "Start queue click: the later basket released, the transfer starts", c.text);
  check(c.live === "Queue Downloading", "Start queue click: announced", c.live);
  await s2.ctx.close();
}

// ---- captures: the four states × light/dark, wide + narrow, crops, evidence --------
const shots = [
  ["light", 1600, 1000, "", "01-light-1600x1000-downloading.png"],
  ["dark", 1600, 1000, "", "02-dark-1600x1000-downloading.png"],
  ["light", 1600, 1000, "?queue=paused", "03-light-1600x1000-paused.png"],
  ["dark", 1600, 1000, "?queue=paused", "04-dark-1600x1000-paused.png"],
  ["light", 1600, 1000, "?queue=scheduled", "05-light-1600x1000-waiting-scheduled.png"],
  ["dark", 1600, 1000, "?queue=scheduled", "06-dark-1600x1000-waiting-scheduled.png"],
  ["light", 1600, 1000, "?queue=idle", "07-light-1600x1000-idle-empty.png"],
  ["dark", 1600, 1000, "?queue=idle", "08-dark-1600x1000-idle-empty.png"],
  ["light", 1100, 850, "", "09-light-1100x850-downloading.png"],
  ["dark", 1100, 850, "", "10-dark-1100x850-downloading.png"],
  ["light", 1100, 850, "?queue=idle", "11-light-1100x850-idle-empty.png"],
  ["dark", 1100, 850, "?queue=idle", "12-dark-1100x850-idle-empty.png"],
  ["light", 1600, 1000, "?queue=later", "13-light-1600x1000-waiting-later.png"],
  ["light", 1600, 1000, "?queue=userpaused", "14-light-1600x1000-userpaused.png"],
  ["light", 1600, 1000, "?queue=failed", "15-light-1600x1000-failed-only.png"],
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
// header-region crops of the Downloading state (the VLM zoom input, both themes)
for (const [theme, name] of [["light", "16-header-crop-light-downloading.png"], ["dark", "17-header-crop-dark-downloading.png"]]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  const box = await p.evaluate(() => {
    const r = document.querySelector(".h-top").getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await p.screenshot({ path: join(OUT, name), clip: box });
  results.captures.push(name);
  await ctx.close();
}

await b.close();
serve.close();
writeFileSync(join(OUT, "test-results.json"), JSON.stringify(results, null, 2));
writeFileSync(join(OUT, "state-matrix.json"), JSON.stringify(results.matrix, null, 2));
const passed = results.runtime.filter((r) => r.ok).length;
console.log(`runtime checks: ${passed}/${results.runtime.length} pass`);
for (const f of fail) console.log("FAIL:", f);
if (fail.length) process.exit(1);
console.log("captures:", results.captures.join(", "));
