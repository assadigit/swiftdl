#!/usr/bin/env node
// Toolbar-refinement Session 05 — runtime QA over the built app/dist: the
// Speed Limiter and Scheduler entry points.
//
// - Preset / custom / unlimited flows driven through REAL clicks on the
//   toolbar square and the Network card chip (the two views of the one
//   store), each verifying both surfaces agree at every step (DECISIONS
//   "Speed Limiter": "Sidebar and toolbar are two views of one source of
//   truth").
// - The custom flow rides the existing Settings→Speed tab; the schedule
//   flow rides the existing Settings→Queue controls — reuse, not a second
//   settings view; the one-sided daily-window save error stays.
// - Persistence-after-restart, UI half: the ?limit=/?sched= knobs seed the
//   BOOT settings payload exactly the way a real restart restores the
//   persisted Rust store (the backend half is the recorded existing
//   behavior); both surfaces must render from it at first paint, and a
//   plain reload (no seeded payload) returns to neutral — the state rides
//   the payload, never a local mirror.
// - Schedule state and disabled/error behavior: the armed matrix (none /
//   start-at / daily / both) with the one-source-of-truth tooltip
//   agreement between the Scheduler square and the gated Start button,
//   and the schedule still gating Start (queueView semantics unchanged).
// - Keyboard: Enter opens the shared menu, the arrows walk it, Esc closes
//   and returns focus to the square.
// - Captures to docs/toolbar-refinement/qa/session-05/ (both themes, wide
//   and narrow, the limiter popover open, both settings dialog alignments).
//
// Follows the established repo pattern (scripts/qa-session-03/04.mjs).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-05");
mkdirSync(OUT, { recursive: true });

const PORT = 8955;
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
const results = { runtime: [], captures: [], fixtures: [] };
const check = (ok, label, extra = "") => {
  results.runtime.push({ ok, label, extra });
  if (!ok) fail.push(`${label}${extra ? ` — ${extra}` : ""}`);
};

const b = await chromium.launch();

async function newSheet(theme, width, height, opts = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, colorScheme: theme, ...opts });
  const p = await ctx.newPage();
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} (window).__bootAt = Date.now(); }); // mock default: "system"
  return { ctx, p };
}

// The two surfaces' shared reading, from the running page.
const readLimit = (p) => p.evaluate(() => {
  const chip = document.getElementById("limit-btn");
  const btn = document.getElementById("btn-q-limit");
  const sched = document.getElementById("btn-q-sched");
  const start = document.getElementById("btn-q-start");
  return {
    chipText: chip.textContent, chipOn: chip.classList.contains("on"),
    btnOn: btn.classList.contains("t-on"), btnTitle: btn.title, btnAria: btn.getAttribute("aria-label"),
    btnEnabled: !btn.disabled, schedEnabled: !sched.disabled,
    schedOn: sched.classList.contains("t-sched"), schedTitle: sched.title, schedAria: sched.getAttribute("aria-label"),
    startTitle: start.title, startDisabled: start.disabled,
    netSpeed: document.getElementById("net-speed").textContent, netUnit: document.getElementById("net-unit").textContent,
  };
});
const menuState = (p) => p.evaluate(() => {
  const m = document.getElementById("menu");
  if (m.hidden) return { open: false };
  const r = m.getBoundingClientRect();
  return {
    open: true, x: r.x, y: r.y, w: r.width, h: r.height,
    title: m.querySelector(".mtitle")?.textContent ?? null,
    buttons: [...m.querySelectorAll("button")].map((btn) => ({ label: btn.querySelector("span")?.textContent, checked: !!btn.querySelector(".mcheck") })),
    focused: document.activeElement?.querySelector("span")?.textContent ?? null,
  };
});

// ---- A: neutral boot + the preset flow from the toolbar square ---------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800); // let the live mock settle its transitions
  let r = await readLimit(p);
  check(r.chipText === "No limit" && !r.chipOn, "A1 neutral boot: the Network chip reads No limit, not on", r.chipText);
  check(!r.btnOn && r.btnTitle === "Speed limiter — no limit" && r.btnAria === r.btnTitle, "A2 neutral boot: the square carries no on-state, the neutral tooltip = aria", r.btnTitle);
  check(!r.schedOn && r.schedTitle === "Scheduler — no schedule set" && r.schedAria === r.schedTitle, "A3 neutral boot: the Scheduler square is neutral", r.schedTitle);
  check(r.btnEnabled && r.schedEnabled, "A4 the entry points never disable");

  // The shared popover: same menu the Network chip opens, anchored under the square.
  const btnBox = await p.evaluate(() => { const r = document.getElementById("btn-q-limit").getBoundingClientRect(); return { x: r.x, y: r.bottom, w: r.width }; });
  await p.click("#btn-q-limit");
  await p.waitForTimeout(300); // the 0.1 s pop animation must settle before geometry reads
  let m = await menuState(p);
  check(m.open, "A5 the square opens the shared limit menu");
  check(m.title === "Speed limit", "A6 the menu carries its established title", m.title);
  check(JSON.stringify(m.buttons.map((x) => x.label)) === JSON.stringify(["No limit", "256 KB/s", "1.00 MB/s", "5.00 MB/s", "10.0 MB/s", "Custom…"]),
    "A7 the menu rides the existing LIMITS presets + Custom… (one settings store)", JSON.stringify(m.buttons.map((x) => x.label)));
  check(m.buttons[0].checked && !m.buttons.slice(1).some((x) => x.checked), "A8 the checked entry reflects the current unlimited state");
  check(Math.abs(m.x - btnBox.x) <= 2 && m.y >= btnBox.y + 2 && m.y <= btnBox.y + 12,
    "A9 popover alignment: the menu anchors to the square's left edge, just below it", `menu ${m.x},${m.y} vs btn ${btnBox.x},${btnBox.y}`);

  // Pick the 5.00 MB/s preset (entries: 0 title, 1..5 presets, 6 sep, 7 custom).
  await p.click('#menu button[data-i="4"]');
  await p.waitForTimeout(900);
  const toast5 = await p.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent).join(" | "));
  check(toast5.includes("Speed limited to 5.00 MB/s"), "A10 the preset applies with the established toast", toast5);
  r = await readLimit(p);
  check(r.chipText === "≤ 5.00 MB/s" && r.chipOn, "A11 the Network chip reads the cap with its on tint", r.chipText);
  check(r.btnOn && r.btnTitle === "Speed limiter — ≤ 5.00 MB/s" && r.btnAria === r.btnTitle, "A12 the square's compact on-state + value-carrying tooltip/aria", r.btnTitle);
  check(r.btnTitle.includes(r.chipText), "A13 synchronization: the tooltip carries the chip's exact reading", `${r.btnTitle} vs ${r.chipText}`);

  // The re-opened menu's checkmark moved to the chosen preset.
  await p.click("#btn-q-limit");
  m = await menuState(p);
  check(m.buttons[3].checked && !m.buttons[0].checked, "A14 the re-opened menu checks the active preset (both views, one store)");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  check((await menuState(p)).open === false, "A15 Esc closes the menu");
  check(await p.evaluate(() => document.activeElement === document.getElementById("btn-q-limit")), "A16 Esc returns focus to the square that opened it");
  await ctx.close();
}

// ---- B: the custom flow through the existing Settings→Speed tab --------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  await p.click("#btn-q-limit");
  await p.click('#menu button[data-i="7"]'); // Custom…
  await p.waitForTimeout(400);
  const dlgOpen = await p.evaluate(() => {
    const dlg = document.getElementById("dlg-settings");
    return { open: dlg.open, speed: !document.querySelector('[data-panel="speed"]').hidden, navOn: document.querySelector('[data-tab="speed"]').classList.contains("on") };
  });
  check(dlgOpen.open && dlgOpen.speed && dlgOpen.navOn, "B1 Custom… opens the existing Settings→Speed tab (no second settings view)", JSON.stringify(dlgOpen));
  // The custom field's own step is 64 KiB — a custom cap must be a multiple
  // (320 = 5×64; the input's established granularity, not a session change).
  await p.fill("#set-limit-custom", "320");
  await p.click(".set-foot button[type=submit]");
  await p.waitForTimeout(900);
  const closed = await p.evaluate(() => !document.getElementById("dlg-settings").open);
  const r = await readLimit(p);
  check(closed, "B2 Save closes the dialog");
  check(r.chipText === "≤ 320 KB/s" && r.chipOn, "B3 the custom cap reaches the Network chip", r.chipText);
  check(r.btnOn && r.btnTitle === "Speed limiter — ≤ 320 KB/s", "B4 the custom cap reaches the toolbar square (synchronized)", r.btnTitle);
  await ctx.close();
}

// ---- C: unlimited from the Network chip (the reverse-direction sync) ----------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?limit=300&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  let r = await readLimit(p);
  check(r.chipText === "≤ 300 KB/s" && r.btnOn, "C1 the seeded 300 KB/s cap shows on both surfaces at boot", r.chipText);
  // The chip's own menu opens upward from the chip.
  const chipBox = await p.evaluate(() => { const r = document.getElementById("limit-btn").getBoundingClientRect(); return { x: r.x, y: r.y }; });
  await p.click("#limit-btn");
  await p.waitForTimeout(300);
  const m = await menuState(p);
  check(m.open && Math.abs(m.x - chipBox.x) <= 4, "C2 the Network chip opens the same menu at its own edge", "");
  check(m.y + m.h <= chipBox.y + 2, "C3 the chip's menu opens upward (its established anchor)", `menu bottom ${m.y + m.h} vs chip top ${chipBox.y}`);
  check(!m.buttons.some((x) => x.checked), "C4 a custom (non-preset) cap checks no entry — the menu checks presets only, the custom value lives in the field (the established behavior)", JSON.stringify(m.buttons.map((x) => x.checked)));
  await p.click('#menu button[data-i="1"]'); // No limit
  await p.waitForTimeout(900);
  r = await readLimit(p);
  check(r.chipText === "No limit" && !r.chipOn, "C5 unlimited is explicit on the chip (never a stale cap)", r.chipText);
  check(!r.btnOn && r.btnTitle === "Speed limiter — no limit", "C6 the toolbar square follows — the reverse-direction sync", r.btnTitle);
  await ctx.close();
}

// ---- D: persistence after restart, the UI half (the boot payload path) -------------
{
  // A seeded boot payload — the shape a real restart restores from the Rust
  // store — must reach BOTH surfaces at first paint.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?limit=5120&sched=daily&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  const r = await readLimit(p);
  check(r.chipText === "≤ 5.00 MB/s" && r.chipOn && r.btnOn && r.btnTitle === "Speed limiter — ≤ 5.00 MB/s",
    "D1 restart payload: the restored limit reaches chip + square identically", `${r.chipText} / ${r.btnTitle}`);
  check(r.schedOn && r.schedTitle === "Scheduler — daily window 22:00–06:00" && r.schedAria === r.schedTitle,
    "D2 restart payload: the restored daily window arms the Scheduler square", r.schedTitle);
  await ctx.close();
  // A plain boot (no seeded payload) returns to neutral — the state rides
  // the payload, never a local mirror (the mock re-boots from its own
  // defaults exactly as the fresh UI re-reads the backend's copy).
  const s2 = await newSheet("light", 1600, 1000);
  await s2.p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await s2.p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await s2.p.waitForTimeout(1600);
  const r2 = await readLimit(s2.p);
  check(r2.chipText === "No limit" && !r2.btnOn && !r2.schedOn, "D3 no local mirror: an unseeded boot renders neutral", `${r2.chipText} on=${r2.btnOn}/${r2.schedOn}`);
  await s2.ctx.close();
}

// ---- E: the armed matrix (none / start-at / daily / both) + the gating agreement ----
{
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const fmtStart = (ms) => {
    const d = new Date(ms);
    const t = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    return d.toDateString() === new Date().toDateString() ? t : `${WD[d.getDay()]} ${t}`;
  };
  for (const knob of ["", "?sched=startat", "?sched=daily", "?sched=both"]) {
    const { ctx, p } = await newSheet("light", 1600, 1000);
    await p.goto(`http://127.0.0.1:${PORT}/${knob}${knob ? "&" : "?"}winctrls=1`);
    await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
    await p.waitForTimeout(1600);
    const r = await readLimit(p);
    const bootAt = await p.evaluate(() => window.__bootAt);
    const tag = knob || "(none)";
    results.fixtures.push({ knob, schedOn: r.schedOn, schedTitle: r.schedTitle, startTitle: r.startTitle });
    if (knob === "") {
      check(!r.schedOn && r.schedTitle === "Scheduler — no schedule set", "E1 none: the neutral Scheduler square", r.schedTitle);
    } else {
      check(r.schedOn, `E1 ${knob}: the square is armed`);
      if (knob === "?sched=daily") check(r.schedTitle === "Scheduler — daily window 22:00–06:00", "E2 daily: the window rides the tooltip", r.schedTitle);
      if (knob === "?sched=startat" || knob === "?sched=both") {
        const cand = (base) => `Scheduler — starts at ${fmtStart(base)}`;
        const daily = knob === "?sched=both" ? " · daily window 22:00–06:00" : "";
        const a = cand(bootAt + 2 * 3600e3) + daily, c = cand(bootAt + 2 * 3600e3 + 60_000) + daily;
        check(r.schedTitle === a || r.schedTitle === c, "E3 start-at: the pending moment rides the tooltip (from the page's own boot stamp)", r.schedTitle);
      }
      // The schedule still gates Start — queueView semantics unchanged, and
      // when a moment gates, the two surfaces speak the SAME moment (one
      // derivation). The daily-only fixture's window is time-of-day
      // dependent, so its gating is asserted for whichever side of the
      // window the boot actually lands on (both honest readings).
      const mins = new Date(bootAt).getHours() * 60 + new Date(bootAt).getMinutes();
      const windowClosed = knob === "?sched=startat" || (knob === "?sched=both") || (knob === "?sched=daily" && !(mins >= 22 * 60 || mins < 6 * 60));
      if (windowClosed) {
        check(r.startDisabled && r.startTitle.includes("waiting for the schedule"), `E4 ${knob}: the schedule still gates Start (scheduling behavior unchanged)`, r.startTitle);
        const schedTime = /starts at ([^·)]+)/.exec(r.schedTitle)?.[1]?.trim();
        const startTime = /starts at ([^)]+)\)/.exec(r.startTitle)?.[1]?.trim();
        if (knob === "?sched=daily") {
          // Daily-only: the square carries the window while the gated Start
          // carries the next open moment — one derivation means the next
          // open IS the window's start ("starts at 22:00" ⊂ "22:00–06:00").
          check(r.schedTitle.includes(startTime), `E5 ${knob}: the gated Start's next-open moment is the window's own start (one source of truth)`, `${r.schedTitle} vs ${startTime}`);
        } else {
          check(schedTime === startTime, `E5 ${knob}: the Scheduler square and the gated Start button speak the same moment (one source of truth)`, `${schedTime} vs ${startTime}`);
        }
      } else {
        // Inside the window the queue's own rules own Start (max-concurrent,
        // waiting work, the mock's ticks) — the session's invariant is only
        // that the SCHEDULE never gates it here.
        check(!r.startTitle.includes("waiting for the schedule"), `E4 ${knob}: inside the daily window, the schedule never gates Start`, r.startTitle);
      }
    }
    await ctx.close();
  }
}

// ---- F: the schedule flows through the existing Settings→Queue controls -------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?sched=daily&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(1600);
  // Reuse: the square opens the existing Queue panel with the seeded values.
  await p.click("#btn-q-sched");
  await p.waitForTimeout(400);
  let dlg = await p.evaluate(() => ({
    open: document.getElementById("dlg-settings").open,
    queue: !document.querySelector('[data-panel="queue"]').hidden,
    navOn: document.querySelector('[data-tab="queue"]').classList.contains("on"),
    ds: document.getElementById("set-daily-start").value, de: document.getElementById("set-daily-end").value,
  }));
  check(dlg.open && dlg.queue && dlg.navOn, "F1 the Scheduler square opens the existing Settings→Queue schedule controls", JSON.stringify(dlg));
  check(dlg.ds === "22:00" && dlg.de === "06:00", "F2 the existing controls open with the live values (reused, not duplicated)", `${dlg.ds}–${dlg.de}`);
  // Change the window through the existing controls.
  await p.fill("#set-daily-start", "08:00");
  await p.fill("#set-daily-end", "12:00");
  await p.click(".set-foot button[type=submit]");
  await p.waitForTimeout(900);
  let r = await readLimit(p);
  check(r.schedTitle === "Scheduler — daily window 08:00–12:00" && r.schedOn, "F3 a saved window change reaches the square's tooltip", r.schedTitle);
  // The one-sided error gate still refuses (schedule validation unchanged).
  await p.click("#btn-q-sched");
  await p.waitForTimeout(400);
  await p.fill("#set-daily-end", "");
  await p.click(".set-foot button[type=submit]");
  await p.waitForTimeout(400);
  dlg = await p.evaluate(() => ({
    open: document.getElementById("dlg-settings").open,
    err: document.getElementById("set-err").textContent,
    focus: document.activeElement.id,
  }));
  check(dlg.open && dlg.err === "Set both daily window times, or clear both." && dlg.focus === "set-daily-end",
    "F4 the one-sided daily window still fails with the exact established error, focus on the empty field (no changed scheduling behavior)", JSON.stringify(dlg));
  // Clearing both disarms honestly.
  await p.fill("#set-daily-start", "");
  await p.fill("#set-daily-end", "");
  await p.click(".set-foot button[type=submit]");
  await p.waitForTimeout(900);
  r = await readLimit(p);
  check(!r.schedOn && r.schedTitle === "Scheduler — no schedule set", "F5 clearing the schedule disarms the square", r.schedTitle);
  // A start-at set through the existing control arms it with the moment.
  const hhmm = await p.evaluate(() => {
    const d = new Date(Date.now() + 2 * 3600 * 1000);
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  });
  await p.click("#btn-q-sched");
  await p.waitForTimeout(400);
  await p.fill("#set-startat", hhmm);
  await p.click(".set-foot button[type=submit]");
  await p.waitForTimeout(900);
  r = await readLimit(p);
  check(r.schedOn && r.schedTitle.startsWith("Scheduler — starts at "), "F6 a start-at set through the existing control arms the square", r.schedTitle);
  await ctx.close();
}

// ---- G: the keyboard path on the shared menu ----------------------------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(1600);
  await p.focus("#btn-q-limit");
  await p.keyboard.press("Enter");
  let m = await menuState(p);
  check(m.open && m.focused === "No limit", "G1 Enter opens the shared menu with the first entry focused", m.focused);
  await p.keyboard.press("ArrowDown");
  m = await menuState(p);
  check(m.focused === "256 KB/s", "G2 the arrow keys walk the menu (the §11 keyboard contract)", m.focused);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(900);
  const r = await readLimit(p);
  check(r.chipText === "≤ 256 KB/s" && r.btnOn && r.btnTitle === "Speed limiter — ≤ 256 KB/s",
    "G3 the keyboard-selected preset applies to both surfaces", `${r.chipText} / ${r.btnTitle}`);
  await ctx.close();
}

// ---- H: the seeded cap actually throttles the mock's engine -------------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?limit=5120&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(3400); // a few ticks under the cap
  const MUL = { B: 1, KB: 1024, MB: 1024 * 1024, GB: 1024 * 1024 * 1024 };
  let max = 0;
  for (let i = 0; i < 4; i++) {
    const r = await readLimit(p);
    max = Math.max(max, parseFloat(r.netSpeed) * (MUL[r.netUnit.replace("/s", "")] || 1));
    await p.waitForTimeout(600);
  }
  const cap = 5120 * 1024;
  check(max <= cap * 1.15 && max >= cap * 0.3, "H1 the shared setting drives the engine too: the aggregate stays under the cap (and is actually constrained)", `${(max / 1024 / 1024).toFixed(2)} MB/s vs cap 5.00 MB/s`);
  await ctx.close();
}

// ---- captures: both themes, wide + narrow, the popover + dialog alignments ----------
const shots = [
  ["light", 1600, 1000, "?limit=5120&sched=daily", "01-light-1600x1000-limit-on-sched-armed.png"],
  ["dark", 1600, 1000, "?limit=5120&sched=daily", "02-dark-1600x1000-limit-on-sched-armed.png"],
  ["light", 1600, 1000, "", "03-light-1600x1000-neutral.png"],
  ["dark", 1600, 1000, "", "04-dark-1600x1000-neutral.png"],
  ["light", 1100, 850, "?limit=5120&sched=daily", "05-light-1100x850-limit-on-sched-armed.png"],
  ["dark", 1100, 850, "?limit=5120&sched=daily", "06-dark-1100x850-limit-on-sched-armed.png"],
  ["light", 1600, 1000, "?sched=startat", "07-light-1600x1000-startat-armed.png"],
  ["dark", 1600, 1000, "?sched=startat", "08-dark-1600x1000-startat-armed.png"],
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
// The shared limiter popover open under the toolbar square (both themes).
for (const [theme, name] of [["light", "09-limiter-menu-light-1600.png"], ["dark", "10-limiter-menu-dark-1600.png"]]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?limit=5120&sched=daily&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  await p.click("#btn-q-limit");
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(OUT, name) });
  results.captures.push(name);
  await ctx.close();
}
// The two settings dialog alignments the entry points reuse (queue panel
// via the Scheduler square; speed panel via Custom…).
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?sched=daily&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  await p.click("#btn-q-sched");
  await p.waitForTimeout(450);
  await p.screenshot({ path: join(OUT, "11-settings-queue-via-scheduler-light-1600.png") });
  results.captures.push("11-settings-queue-via-scheduler-light-1600.png");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  await p.click("#btn-q-limit");
  await p.waitForTimeout(300);
  await p.click('#menu button[data-i="7"]');
  await p.waitForTimeout(450);
  await p.screenshot({ path: join(OUT, "12-settings-speed-via-custom-light-1600.png") });
  results.captures.push("12-settings-speed-via-custom-light-1600.png");
  await ctx.close();
}
// Header-region crops of the armed state (the VLM zoom input, both themes).
for (const [theme, name] of [["light", "13-header-crop-light-armed.png"], ["dark", "14-header-crop-dark-armed.png"]]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?limit=5120&sched=daily&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  const box = await p.evaluate(() => {
    const r = document.getElementById("h-queue").getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await p.screenshot({ path: join(OUT, name), clip: box });
  results.captures.push(name);
  await ctx.close();
}
// The Network card crop (the unchanged card with the synchronized chip, both themes).
for (const [theme, name] of [["light", "15-net-card-light.png"], ["dark", "16-net-card-dark.png"]]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?limit=5120&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  const box = await p.evaluate(() => {
    const r = document.getElementById("net").getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await p.screenshot({ path: join(OUT, name), clip: box });
  results.captures.push(name);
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
