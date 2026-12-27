#!/usr/bin/env node
// Toolbar-refinement Session 06 — runtime QA over the built app/dist: the
// After Downloads power-action popover and the safety course.
//
// - Menu selection through REAL clicks: the popover opens under the square
//   (the shared menu), the three locked options with the pack artwork rows,
//   the checkmark on the selection; picking an option applies immediately
//   (set_settings) with both surfaces (popover + Settings→Queue segment)
//   reading the one store in both directions.
// - Keyboard operation: Enter opens, ArrowDown/ArrowUp/Home/End walk, Enter
//   applies, Esc closes and returns focus to the square.
// - Color states, both themes: Off the plain neutral square (no ring class,
//   no dot, neutral artwork, unchanged surface), Shutdown the red ring +
//   the pack's red artwork, Standby the amber ring + the pack's orange
//   artwork — surface background identical in all three states (never a
//   fill), the ring exactly the tokenized hairline.
// - The seeded boot payloads (?after=) render at first paint (the restart
//   UI half); a plain reload returns to neutral (no local mirror); the
//   Settings-only "close" value reads honestly (neutral square, no
//   checkmark on any popover row).
// - The when-done course (the mock mirrors the Rust manager's designed
//   semantics; the OS call itself is the backend's half, never faked in a
//   preview):
//   * blocked: a paused (then a downloading) item blocks the fire — the
//     selection stays armed until a genuinely complete batch;
//   * one-shot reset: a clean terminal batch fires ONCE and consumes the
//     selection back to "nothing" (the square returns to Off on its own
//     through the settings payload);
//   * no repeat firing after a later batch: the second seeded download
//     completes after the reset and nothing re-fires;
//   * failure review: the terminal-with-failures batch parks at the gate
//     (selection stays armed), Retry re-queues and keeps it armed, Cancel
//     consumes, Proceed acknowledges and fires.
// - The scheduled-shutdown safety course regressions (existing fixtures):
//   countdown warning ticking + cancellation (only origin-Shutdown work
//   resumes; the user-paused item stays paused; progress bytes preserved
//   through the pause→cancel→resume cycle), postpone (+10 minutes),
//   the held fault surface ("Nothing will turn off") and its way out.
// - Captures to docs/toolbar-refinement/qa/session-06/ (three states × both
//   themes, wide + narrow, the popover open in both themes, the countdown/
//   review/held dialogs, the Settings alignment, header crops).
//
// Follows the established repo pattern (scripts/qa-session-04/05.mjs).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-06");
mkdirSync(OUT, { recursive: true });

const PORT = 8956;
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
  await p.addInitScript(() => { try { localStorage.removeItem("theme"); } catch {} });
  return { ctx, p };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms = 12000, step = 250) {
  const t0 = Date.now();
  let last;
  while (Date.now() - t0 < ms) { last = await fn(); if (last) return last; await sleep(step); }
  return last;
}

// The three surfaces' shared reading, from the running page.
const readAfter = (p) => p.evaluate(() => {
  const btn = document.getElementById("btn-q-after");
  const img = btn.querySelector(".t-art");
  const cs = getComputedStyle(btn);
  return {
    ringShutdown: btn.classList.contains("t-after-shutdown"),
    ringStandby: btn.classList.contains("t-after-standby"),
    art: img?.dataset.art ?? null, src: img?.getAttribute("src") ?? null,
    title: btn.title, aria: btn.getAttribute("aria-label"),
    bg: cs.backgroundColor, shadow: cs.boxShadow, labelColor: cs.color,
    w: cs.width, h: cs.height,
    seg: [...document.querySelectorAll("#set-whendone [data-v]")].map((x) => ({ v: x.dataset.v, on: x.classList.contains("on") })),
  };
});
const menuState = (p) => p.evaluate(() => {
  const m = document.getElementById("menu");
  if (m.hidden) return { open: false };
  const r = m.getBoundingClientRect();
  return {
    open: true, x: r.x, y: r.y, w: r.width, h: r.height,
    title: m.querySelector(".mtitle")?.textContent ?? null,
    buttons: [...m.querySelectorAll("button")].map((btn) => ({
      label: btn.querySelector("span")?.textContent,
      checked: !!btn.querySelector(".mcheck"),
      art: btn.querySelector("img.m-art")?.getAttribute("src") ?? null,
      disabled: btn.disabled,
    })),
    focused: document.activeElement?.querySelector("span")?.textContent ?? null,
  };
});
const store = (p) => p.evaluate(() => window.__TAURI__.core.invoke("get_state").then((s) => ({ whenDone: s.settings.whenDone, shutdownAt: s.settings.shutdownAt, shutdownEnabled: s.settings.shutdownEnabled })));
const fires = (p) => p.evaluate(() => window.__afterFires);
const items = (p) => p.evaluate(() => window.__TAURI__.core.invoke("get_state").then((s) => s.items.map((i) => ({ name: i.filename, status: i.status, origin: i.pauseOrigin, downloaded: i.downloaded }))));
const clickMenuRow = async (p, label) => {
  const idx = await p.evaluate((l) => {
    const bs = [...document.querySelectorAll("#menu button")];
    const i = bs.findIndex((x) => x.querySelector("span")?.textContent === l);
    return i < 0 ? -1 : Number(bs[i].dataset.i);
  }, label);
  if (idx < 0) throw new Error(`menu row ${label} not found`);
  await p.click(`#menu button[data-i="${idx}"]`);
};

// ---- A: neutral boot + menu selection through real clicks -----------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800); // let the live mock settle its transitions
  let r = await readAfter(p);
  check(!r.ringShutdown && !r.ringStandby && r.art === "after-downloads-off" && r.src.includes("light-after-downloads-off.svg"),
    "A1 neutral boot: the plain neutral square, the Off artwork, no ring", `${r.art} ${r.src}`);
  check(r.title === "After downloads — do nothing" && r.aria === r.title, "A2 neutral boot: the Off tooltip = accessible name", r.title);
  check(r.w === "90px" && r.h === "90px", "A3 the square keeps its 90×90 geometry", `${r.w}×${r.h}`);
  const offBg = r.bg, offShadow = r.shadow;

  // Open the popover through the square: three locked options, the pack
  // artwork rows, the checkmark on the current Off selection.
  const btnBox = await p.evaluate(() => { const r = document.getElementById("btn-q-after").getBoundingClientRect(); return { x: r.x, y: r.bottom, w: r.width }; });
  await p.click("#btn-q-after");
  await p.waitForTimeout(300); // the pop animation settles before geometry reads
  let m = await menuState(p);
  check(m.open, "A4 the square opens the popover (the shared menu)");
  check(m.title === "After downloads", "A5 the popover carries its title", m.title);
  check(JSON.stringify(m.buttons.map((x) => x.label)) === JSON.stringify(["Do nothing", "Shut down computer", "Standby"]),
    "A6 exactly the three locked options, in the locked order", JSON.stringify(m.buttons.map((x) => x.label)));
  check(m.buttons.every((x) => !x.disabled), "A7 no option disabled — power.rs carries real per-OS calls on every desktop target");
  check(m.buttons[0].checked && !m.buttons[1].checked && !m.buttons[2].checked, "A8 the checkmark sits on Do nothing (the current selection)");
  check(m.buttons[0].art.includes("light-after-downloads-off.svg") && m.buttons[1].art.includes("light-after-downloads-shutdown.svg") && m.buttons[2].art.includes("light-after-downloads-standby.svg"),
    "A9 the popover rows carry the pack's own artwork variants (theme-aware)", JSON.stringify(m.buttons.map((x) => x.art)));
  check(Math.abs(m.x - btnBox.x) <= 2 && m.y >= btnBox.y + 2 && m.y <= btnBox.y + 12,
    "A10 popover alignment: anchored to the square's left edge, just below it", `menu ${m.x},${m.y} vs btn ${btnBox.x},${btnBox.y}`);

  // Select Shut down computer: immediate setting change, both surfaces agree.
  await clickMenuRow(p, "Shut down computer");
  await p.waitForTimeout(600);
  const toast1 = await p.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent).join(" | "));
  check(toast1.includes("After downloads — Shut down computer"), "A11 the selection applies with its toast", toast1);
  r = await readAfter(p);
  check(r.ringShutdown && !r.ringStandby && r.art === "after-downloads-shutdown" && r.src.includes("light-after-downloads-shutdown.svg"),
    "A12 the square takes the shutdown state: red ring class + the pack's red artwork", `${r.art}`);
  check(r.title === "After downloads — shut down computer" && r.aria === r.title, "A13 the tooltip/accessible name carry the selection", r.title);
  check((await store(p)).whenDone === "shutdown", "A14 the one store reads the stored value", (await store(p)).whenDone);
  check(r.bg === offBg, "A15 the surface never fills (the same background as Off)", `${offBg} vs ${r.bg}`);

  // The re-opened popover checks the selected row; the Settings segment (the
  // second view) agrees.
  await p.click("#btn-q-after");
  m = await menuState(p);
  check(m.buttons[1].checked && !m.buttons[0].checked && !m.buttons[2].checked, "A16 the re-opened popover checks Shut down computer (one store, two views)");
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  check((await menuState(p)).open === false, "A17 Esc closes the popover");
  check(await p.evaluate(() => document.activeElement === document.getElementById("btn-q-after")), "A18 Esc returns focus to the square that opened it");
  await ctx.close();
}

// ---- B: keyboard operation ------------------------------------------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2400);
  await p.focus("#btn-q-after");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(300);
  let m = await menuState(p);
  check(m.open && m.focused === "Do nothing", "B1 Enter opens the popover with the first option focused", m.focused);
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("ArrowDown");
  m = await menuState(p);
  check(m.focused === "Standby", "B2 ArrowDown walks the rows", m.focused);
  await p.keyboard.press("ArrowUp");
  m = await menuState(p);
  check(m.focused === "Shut down computer", "B3 ArrowUp walks back", m.focused);
  await p.keyboard.press("Home");
  m = await menuState(p);
  check(m.focused === "Do nothing", "B4 Home lands on the first row", m.focused);
  await p.keyboard.press("End");
  m = await menuState(p);
  check(m.focused === "Standby", "B5 End lands on the last row", m.focused);
  await p.keyboard.press("Enter");
  await p.waitForTimeout(600);
  const r = await readAfter(p);
  check(r.ringStandby && r.title === "After downloads — standby", "B6 Enter applies the focused row (Standby selected)", r.title);
  check((await store(p)).whenDone === "sleep", "B7 the keyboard path writes the same store value", (await store(p)).whenDone);
  await ctx.close();
}

// ---- C: color states, both themes (computed tokens; never a fill) ----------------
for (const theme of ["light", "dark"]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2400);
  const neutral = await readAfter(p);
  const tokens = await p.evaluate(() => ({
    red: getComputedStyle(document.documentElement).getPropertyValue("--red").trim(),
    amber: getComputedStyle(document.documentElement).getPropertyValue("--amber").trim(),
  }));
  check(!neutral.ringShutdown && !neutral.ringStandby && neutral.art === "after-downloads-off",
    `C1 ${theme}: Off is the plain neutral square (no ring class, no dot)`);
  await p.click("#btn-q-after");
  await clickMenuRow(p, "Shut down computer");
  await p.waitForTimeout(500);
  const sd = await readAfter(p);
  const sdRgb = (sd.shadow.match(/rgba?\((\d+), (\d+), (\d+)/) || [""])[0];
  check(sd.ringShutdown && !sd.shadow.includes("rgb(220, 73, 73"), `C2 ${theme}: shutdown ring rides the app token (the raw pack reference #DC4949 never paints the square)`, sd.shadow);
  check(sd.ringShutdown && sdRgb !== "" && sdRgb !== neutral.shadow.match(/rgba?\(\d+, \d+, \d+/)?.[0], `C2b ${theme}: the shutdown ring is a NEW color vs the neutral ring`, sdRgb);
  check(sd.bg === neutral.bg, `C3 ${theme}: shutdown keeps the same surface (never a colored background fill)`, `${neutral.bg} vs ${sd.bg}`);
  check(sd.labelColor !== neutral.labelColor, `C4 ${theme}: the label color follows the state`);
  await p.click("#btn-q-after");
  await clickMenuRow(p, "Standby");
  await p.waitForTimeout(500);
  const st = await readAfter(p);
  check(st.ringStandby && st.art === "after-downloads-standby", `C5 ${theme}: standby takes the amber ring + the pack's orange artwork`);
  check(st.bg === neutral.bg, `C6 ${theme}: standby keeps the neutral surface too`);
  await p.click("#btn-q-after");
  await clickMenuRow(p, "Do nothing");
  await p.waitForTimeout(500);
  const off = await readAfter(p);
  check(!off.ringShutdown && !off.ringStandby && off.art === "after-downloads-off" && off.shadow === neutral.shadow && off.bg === neutral.bg,
    `C7 ${theme}: returning to Off restores the exact neutral square (ring + surface)`);
  check(`${theme} tokens: red ${tokens.red} amber ${tokens.amber}`, true, `${tokens.red} / ${tokens.amber}`);
  await ctx.close();
}

// ---- D: the seeded boot payloads + the honest close reading ---------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?after=shutdown&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2400);
  let r = await readAfter(p);
  check(r.ringShutdown && r.title === "After downloads — shut down computer",
    "D1 ?after=shutdown renders at first paint (the restart-restored value path)", r.title);
  // A plain reload (no seeded payload) returns to neutral — the state rides
  // the payload, never a local mirror.
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2400);
  r = await readAfter(p);
  check(!r.ringShutdown && r.title === "After downloads — do nothing", "D2 the unseeded reload returns to neutral (no local mirror)", r.title);
  await ctx.close();
}
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?after=standby&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2400);
  const r = await readAfter(p);
  check(r.ringStandby && r.title === "After downloads — standby", "D3 ?after=standby renders at first paint", r.title);
  await ctx.close();
}
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?after=close&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2400);
  let r = await readAfter(p);
  check(!r.ringShutdown && !r.ringStandby && r.art === "after-downloads-off", "D4 ?after=close: the honest neutral artwork (close is neither power option)");
  check(r.title === "After downloads — quit SwiftDL+ (chosen in Settings)" && r.aria === r.title, "D5 the close tooltip carries the truth", r.title);
  await p.click("#btn-q-after");
  await p.waitForTimeout(300);
  const m = await menuState(p);
  check(!m.buttons.some((x) => x.checked), "D6 the popover checks no row while the Settings-only 'close' is active (none of the three is selected)");
  await clickMenuRow(p, "Standby");
  await p.waitForTimeout(500);
  r = await readAfter(p);
  check(r.ringStandby && (await store(p)).whenDone === "sleep", "D7 an explicit popover selection replaces the close value (the user's new choice wins)");
  await ctx.close();
}

// ---- E: the Settings segment — the second view, both directions -----------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2400);
  // Toolbar → Settings: the segment shows the stored value.
  await p.click("#btn-q-after");
  await clickMenuRow(p, "Shut down computer");
  await p.waitForTimeout(500);
  await p.click("#btn-q-sched"); // opens the existing Settings→Queue controls
  await p.waitForTimeout(400);
  const seg = await readAfter(p);
  check(seg.seg.length === 4 && seg.seg[3].on && !seg.seg.slice(0, 3).some((x) => x.on),
    "E1 the Settings segment (4 values incl. Quit SwiftDL+) checks Shut down — one store, two views", JSON.stringify(seg.seg));
  // Settings → toolbar: pick Sleep, Save, the square follows.
  await p.evaluate(() => { document.querySelector('#set-whendone [data-v="sleep"]').click(); });
  await p.evaluate(() => { document.querySelector('#form-settings button[type="submit"]').click(); });
  await p.waitForTimeout(700);
  const r = await readAfter(p);
  check(r.ringStandby && r.title === "After downloads — standby", "E2 a Settings save reaches the square (both-direction sync through the one store)", r.title);
  check((await store(p)).whenDone === "sleep", "E3 the store carries the saved value", (await store(p)).whenDone);
  await p.keyboard.press("Escape");
  await ctx.close();
}

// ---- F: the when-done course (blocked → one-shot fire → no repeat) --------------
{
  // blocked: the paused item keeps the action armed; a queued/downloading
  // item blocks too; the fire only comes on a genuinely complete batch.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?afterfire=blocked&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(1500);
  const done = await waitFor(async () => (await items(p)).some((i) => i.name === "tiny-drivers-pack.zip" && i.status === "completed"));
  check(done, "F1 the tiny download completes under the blocker");
  await p.waitForTimeout(1500);
  let st = await store(p);
  check(st.whenDone === "shutdown", "F2 the paused download blocks the fire — the selection stays armed", st.whenDone);
  check((await fires(p)).length === 0, "F3 nothing fired while blocked");
  let r = await readAfter(p);
  check(r.ringShutdown, "F4 the square keeps its armed state while the batch is blocked");
  // Resume the blocker: it moves queued → downloading — still blocked.
  await p.evaluate(() => { const s = window.__TAURI__.core.invoke("get_state").then((s) => window.__TAURI__.core.invoke("resume", { ids: s.items.filter((i) => i.status === "paused").map((i) => i.id) })); return s; });
  await p.waitForTimeout(2000);
  st = await store(p);
  check((await fires(p)).length === 0, "F5 a downloading item blocks the fire too (NotComplete on the same states)", (await items(p)).map((i) => i.status).join(","));
  // Remove the blocker: the batch is terminal, but no completion "just
  // happened" — the backend's own precondition keeps the action armed.
  await p.evaluate(() => window.__TAURI__.core.invoke("get_state").then((s) => window.__TAURI__.core.invoke("remove", { ids: s.items.filter((i) => i.status !== "completed").map((i) => i.id) })));
  await p.waitForTimeout(1500);
  check((await fires(p)).length === 0 && (await store(p)).whenDone === "shutdown",
    "F6 a terminal batch without a fresh completion does not fire (the call-site precondition)");
  await ctx.close();
}
{
  // the clean fire: one-shot reset through the settings payload, then the
  // later batch completes and nothing repeats.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?afterfire=clean&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  const fired = await waitFor(async () => (await fires(p)).length === 1, 20000);
  check(fired && (await fires(p))[0] === "shutdown", "G1 the clean terminal batch fires the selection exactly once", JSON.stringify(await fires(p)));
  const st = await store(p);
  check(st.whenDone === "nothing", "G2 the ONE-SHOT selection is consumed back to nothing (the mem::replace mirror)", st.whenDone);
  const r = await readAfter(p);
  check(!r.ringShutdown && r.art === "after-downloads-off" && r.title === "After downloads — do nothing",
    "G3 the square returns to the neutral Off on its own (the reset rides the settings payload)", r.title);
  // The second seeded download finishes after the reset — no repeat firing.
  const second = await waitFor(async () => {
    const its = await items(p);
    return its.filter((i) => i.status === "completed").length >= 2;
  }, 25000);
  check(second, "G4 the later batch completes too");
  await p.waitForTimeout(2500);
  check((await fires(p)).length === 1, "G5 NO repeat firing after the later batch (the stale action cannot repeat)", JSON.stringify(await fires(p)));
  check((await store(p)).whenDone === "nothing", "G6 the store stays at nothing after the later batch");
  const r2 = await readAfter(p);
  check(!r2.ringShutdown && !r2.ringStandby, "G7 the square stays neutral after the later batch");
  await ctx.close();
}
{
  // the standby kind fires the same one-shot course.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?afterfire=standby&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  const fired = await waitFor(async () => (await fires(p)).length === 1, 20000);
  check(fired && (await fires(p))[0] === "sleep", "G8 the standby selection fires the same one-shot course", JSON.stringify(await fires(p)));
  check((await store(p)).whenDone === "nothing", "G9 the standby selection resets the same way");
  await ctx.close();
}

// ---- H: the failure review gate --------------------------------------------------
{
  // Retry: the gate opens with the failure listed, the action stays armed;
  // the re-queued failure keeps it armed (its re-run is the next batch).
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?afterfire=review&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  const gate = await waitFor(async () => p.evaluate(() => document.getElementById("dlg-review").open), 20000);
  check(gate, "H1 the terminal batch with a failure parks at the review gate (not a fire)");
  const gateTxt = await p.evaluate(() => ({ text: document.getElementById("rv-text").textContent, rows: [...document.querySelectorAll("#rv-list .rv-row .rv-name")].map((x) => x.textContent) }));
  check(gateTxt.text.startsWith("1 download failed."), "H2 the gate lists the failure honestly", gateTxt.text);
  check(gateTxt.rows.includes("corrupted-archive.part1.rar"), "H3 the failed download is named in the gate", JSON.stringify(gateTxt.rows));
  check((await store(p)).whenDone === "shutdown", "H4 the parked action stays armed while the gate is open", (await store(p)).whenDone);
  const r = await readAfter(p);
  check(r.ringShutdown, "H5 the square keeps its armed state during the gate");
  await p.click('#dlg-review button[value="retry"]');
  await p.waitForTimeout(800);
  const its = await items(p);
  check(its.some((i) => i.name === "corrupted-archive.part1.rar" && ["queued", "downloading"].includes(i.status)), "H6 Retry re-queues the failure for the re-run batch (the scheduler may already run it)");
  check((await fires(p)).length === 0 && (await store(p)).whenDone === "shutdown", "H7 Retry keeps the action armed — the re-run batch's completion re-evaluates it");
  await ctx.close();
}
{
  // Proceed (the acknowledge): fires on the terminal batch, failures allowed.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?afterfire=review&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  const gate = await waitFor(async () => p.evaluate(() => document.getElementById("dlg-review").open), 20000);
  check(gate, "H8 the proceed fixture opens the gate");
  await p.click("#rv-proceed");
  await p.waitForTimeout(800);
  check((await fires(p)).length === 1 && (await fires(p))[0] === "shutdown", "H9 Proceed acknowledges the failures and fires", JSON.stringify(await fires(p)));
  check((await store(p)).whenDone === "nothing", "H10 the acknowledge consumes the one-shot selection");
  await ctx.close();
}
{
  // Cancel: consumes the action — nothing fires.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?afterfire=review&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  const gate = await waitFor(async () => p.evaluate(() => document.getElementById("dlg-review").open), 20000);
  check(gate, "H11 the cancel fixture opens the gate");
  await p.click("#rv-cancel");
  await p.waitForTimeout(800);
  check((await fires(p)).length === 0, "H12 Cancel drops the action — nothing fires because a dialog closed");
  check((await store(p)).whenDone === "nothing", "H13 Cancel consumes the selection");
  const r = await readAfter(p);
  check(!r.ringShutdown && r.title === "After downloads — do nothing", "H14 the square returns to neutral after the cancel");
  await ctx.close();
}

// ---- I: the scheduled-shutdown safety course (existing fixtures) ---------------
{
  // The countdown warning: ticking live region, cancel restores only the
  // operation's own pauses, progress bytes preserved through the cycle.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?queue=countdown&winctrls=1`);
  await p.waitForSelector("#dlg-shutdown[open]", { timeout: 10000 });
  const title = await p.evaluate(() => document.getElementById("sd-title").textContent);
  check(title === "Turning off this computer", "I1 the countdown warning opens with its title", title);
  const c1 = await p.evaluate(() => document.getElementById("sd-count").textContent);
  await p.waitForTimeout(900);
  const c2 = await p.evaluate(() => document.getElementById("sd-count").textContent);
  check(c1 !== c2 && /in \d+ seconds/.test(c2), "I2 the seconds counter ticks in the live region", `${c1} → ${c2}`);
  const before = await items(p);
  const ubuntu = before.find((i) => i.name === "ubuntu-26.04-desktop-amd64.iso");
  const lofi = before.find((i) => i.name === "lofi-sessions-vol3.flac");
  check(ubuntu && ubuntu.status === "paused" && ubuntu.origin === "shutdown" && ubuntu.downloaded > 0,
    "I3 the operation paused the transfer with its own origin (progress saved, not lost)", JSON.stringify({ s: ubuntu?.status, o: ubuntu?.origin, d: ubuntu?.downloaded }));
  check(lofi && lofi.status === "paused" && lofi.origin === "user", "I4 the user's own pause was not touched by the operation");
  await p.click("#sd-cancel");
  await p.waitForTimeout(900);
  const after = await items(p);
  const ubuntu2 = after.find((i) => i.name === "ubuntu-26.04-desktop-amd64.iso");
  const lofi2 = after.find((i) => i.name === "lofi-sessions-vol3.flac");
  check(["queued", "downloading"].includes(ubuntu2.status) && ubuntu2.downloaded >= ubuntu.downloaded,
    "I5 Cancel restores only the operation's pauses — the saved progress intact, never restarted", `${ubuntu2.status} ${ubuntu.downloaded} → ${ubuntu2.downloaded}`);
  check(lofi2.status === "paused" && lofi2.origin === "user", "I6 the user-paused download stays paused after the cancel (pause-ownership immunity)");
  const st = await store(p);
  check(st.shutdownEnabled === false, "I7 the passed schedule is disarmed by the cancel");
  const grew = await waitFor(async () => {
    const x = await items(p);
    const u = x.find((i) => i.name === "ubuntu-26.04-desktop-amd64.iso");
    return u && u.status === "downloading" && u.downloaded > ubuntu2.downloaded;
  }, 15000);
  check(grew, "I8 the restored transfer resumes FROM the saved progress (bytes continue, not restart)");
  await ctx.close();
}
{
  // Postpone: +10 minutes, the countdown off, work released.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?queue=countdown&winctrls=1`);
  await p.waitForSelector("#dlg-shutdown[open]", { timeout: 10000 });
  const t0 = Date.now();
  await p.click("#sd-postpone");
  await p.waitForTimeout(900);
  check(!(await p.evaluate(() => document.getElementById("dlg-shutdown").open)), "I9 Postpone closes the warning");
  const st = await store(p);
  check(st.shutdownAt >= t0 + 9 * 60000 && st.shutdownAt <= t0 + 11 * 60000, "I10 the shutdown moment moves ten minutes out", `${Math.round((st.shutdownAt - t0) / 60000)} min`);
  const its = await items(p);
  check(its.every((i) => i.origin !== "shutdown" || i.status !== "paused"), "I11 the operation's pauses are released (downloads resume)");
  const toastP = await p.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent).join(" | "));
  check(toastP.includes("Shutdown postponed — the countdown is off"), "I12 the postpone toast states the countdown is off", toastP);
  await ctx.close();
}
{
  // The held fault: nothing turns off; the only way out cancels.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?queue=held&winctrls=1`);
  await p.waitForSelector("#dlg-shutdown[open]", { timeout: 10000 });
  const t = await p.evaluate(() => ({ title: document.getElementById("sd-title").textContent, text: document.getElementById("sd-text").textContent, cancel: document.getElementById("sd-cancel").textContent }));
  check(t.title === "Shutdown stopped" && t.text.includes("Nothing will turn off"), "I13 the held fault reports the truth — nothing turns off", `${t.title}: ${t.text}`);
  check(t.cancel === "Keep downloads paused", "I14 the held surface's way out is cancel", t.cancel);
  await p.click("#sd-cancel");
  await p.waitForTimeout(800);
  check(!(await p.evaluate(() => document.getElementById("dlg-shutdown").open)), "I15 the held fault closes through its cancel");
  const its = await items(p);
  check(its.every((i) => i.origin !== "shutdown" || i.status !== "paused"), "I16 the held fault's pauses release on the way out");
  await ctx.close();
}

// ---- captures: the three states × both themes, wide + narrow, popover, dialogs --
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  await p.screenshot({ path: join(OUT, "01-light-1600x1000-off.png") });
  results.captures.push("01-light-1600x1000-off.png");
  await ctx.close();
}
for (const [theme, name] of [["dark", "02-dark-1600x1000-off.png"], ["light", "03-light-1600x1000-shutdown.png"], ["dark", "04-dark-1600x1000-shutdown.png"], ["light", "05-light-1600x1000-standby.png"], ["dark", "06-dark-1600x1000-standby.png"]]) {
  const kind = name.includes("shutdown") ? "shutdown" : name.includes("standby") ? "standby" : null;
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1${kind ? `&after=${kind}` : ""}`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  await p.screenshot({ path: join(OUT, name) });
  results.captures.push(name);
  await ctx.close();
}
for (const [theme, kind, name] of [["light", "shutdown", "07-light-1100x850-shutdown.png"], ["dark", "standby", "08-dark-1100x850-standby.png"]]) {
  const { ctx, p } = await newSheet(theme, 1100, 850);
  await p.goto(`http://127.0.0.1:${PORT}/?after=${kind}&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2800);
  await p.screenshot({ path: join(OUT, name) });
  results.captures.push(name);
  await ctx.close();
}
// The popover open with each of the three checkmarks, both themes.
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.click("#btn-q-after");
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(OUT, "09-popover-light-off-checked.png") });
  results.captures.push("09-popover-light-off-checked.png");
  await clickMenuRow(p, "Shut down computer");
  await p.waitForTimeout(500);
  await p.click("#btn-q-after");
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(OUT, "10-popover-light-shutdown-checked.png") });
  results.captures.push("10-popover-light-shutdown-checked.png");
  await clickMenuRow(p, "Standby");
  await p.waitForTimeout(500);
  await p.click("#btn-q-after");
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(OUT, "13-popover-light-standby-checked.png") });
  results.captures.push("13-popover-light-standby-checked.png");
  await ctx.close();
}
for (const [theme, kind, name] of [["dark", "shutdown", "11-popover-dark-shutdown-checked.png"], ["dark", "standby", "12-popover-dark-standby-checked.png"]]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?after=${kind}&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.click("#btn-q-after");
  await p.waitForTimeout(350);
  await p.screenshot({ path: join(OUT, name) });
  results.captures.push(name);
  await ctx.close();
}
// Header-region crops of the armed states (the VLM zoom input).
for (const [theme, kind, name] of [["light", "shutdown", "14-header-crop-light-shutdown.png"], ["dark", "shutdown", "15-header-crop-dark-shutdown.png"], ["light", "standby", "16-header-crop-light-standby.png"], ["dark", "standby", "17-header-crop-dark-standby.png"]]) {
  const { ctx, p } = await newSheet(theme, 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?after=${kind}&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  const box = await p.evaluate(() => {
    const r = document.getElementById("h-queue").getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  await p.screenshot({ path: join(OUT, name), clip: box });
  results.captures.push(name);
  await ctx.close();
}
// The safety-course dialogs (the countdown warning, the failure review
// gate with the armed square, the held fault) + the Settings alignment.
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?queue=countdown&winctrls=1`);
  await p.waitForSelector("#dlg-shutdown[open]", { timeout: 10000 });
  await p.waitForTimeout(400);
  await p.screenshot({ path: join(OUT, "18-countdown-light-1600.png") });
  results.captures.push("18-countdown-light-1600.png");
  await ctx.close();
}
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?afterfire=review&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  const gate = await waitFor(async () => p.evaluate(() => document.getElementById("dlg-review").open), 20000);
  if (gate) { await p.waitForTimeout(400); await p.screenshot({ path: join(OUT, "19-review-gate-light-1600.png") }); results.captures.push("19-review-gate-light-1600.png"); }
  await ctx.close();
}
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?queue=held&winctrls=1`);
  await p.waitForSelector("#dlg-shutdown[open]", { timeout: 10000 });
  await p.waitForTimeout(400);
  await p.screenshot({ path: join(OUT, "20-held-light-1600.png") });
  results.captures.push("20-held-light-1600.png");
  await ctx.close();
}
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?after=shutdown&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.click("#btn-q-sched"); // the existing Settings→Queue path
  await p.waitForTimeout(450);
  await p.screenshot({ path: join(OUT, "21-settings-queue-whendone-light-1600.png") });
  results.captures.push("21-settings-queue-whendone-light-1600.png");
  await ctx.close();
}
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?after=close&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.screenshot({ path: join(OUT, "22-close-state-light-1600.png") });
  results.captures.push("22-close-state-light-1600.png");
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
