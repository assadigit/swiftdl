#!/usr/bin/env node
// Toolbar-refinement Session 07 — runtime QA over the built app/dist: the
// Open Folder command and the finalized Clear List placement.
//
// - Open Folder against the CONFIGURED default directory through REAL
//   clicks: the square ships enabled, the tooltip/accessible name carry
//   the configured target, the command resolves the settings payload's
//   downloadDir (never an item's parent, never a category subfolder), and
//   the invoke carries NO argument at all (nothing to inject — the
//   backend's own guard answers the fallback paths).
// - The fallback/error behavior, both knobs: ?folder=gone (an uncreatable
//   path) surfaces the backend's own honest error as the standard error
//   toast with nothing recorded as opened; ?folder=unset (the guarded
//   empty-dir state) renders the neutral tooltip honestly and answers a
//   click with the guard's error.
// - Keyboard and accessibility: the arrow walk reaches the eighth square
//   (End lands on it now that it is enabled), Enter activates it, focus
//   recenters it inside the strip at the narrow width, the accessible
//   name equals the tooltip, and natural Tab order places Clear List
//   right AFTER Open Folder.
// - The Clear List regression matrix: separate (outside the strip, after
//   the divider, the quiet chip), quieter (height well under the square,
//   elev surface), semantically unchanged (rests disabled with no
//   completed work; the no-dialog default clears exactly the completed
//   set with deleteFiles false — files stay on disk; the Settings toggle
//   restores the confirm dialog with the delete-files box; cancel keeps,
//   confirm removes).
// - Geometry at 1600 and 1100, both themes: the eighth square keeps
//   90×90, the strip scrolls with the folder square fully reachable at
//   1100, Clear List stays pinned visible outside the strip, and the
//   toolbar's end alignment leaves no awkward dead space at either width.
// - Captures to docs/toolbar-refinement/qa/session-07/ (light + dark at
//   wide + narrow, the toolbar-end crops, the focus ring, the error
//   toast, the unset state, the confirm dialog).
//
// Follows the established repo pattern (scripts/qa-session-04/05/06.mjs).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIST = join(ROOT, "app", "dist");
const OUT = join(ROOT, "docs", "toolbar-refinement", "qa", "session-07");
mkdirSync(OUT, { recursive: true });

const PORT = 8961;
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

// The eighth square's shared reading, from the running page.
const readFolder = (p) => p.evaluate(() => {
  const btn = document.getElementById("btn-q-folder");
  const img = btn.querySelector(".t-art");
  const cs = getComputedStyle(btn);
  const r = btn.getBoundingClientRect();
  return {
    enabled: !btn.disabled, title: btn.title, aria: btn.getAttribute("aria-label"),
    art: img?.dataset.art ?? null, src: img?.getAttribute("src") ?? null,
    w: cs.width, h: cs.height, bg: cs.backgroundColor,
    rect: { x: r.x, right: r.right, y: r.y, bottom: r.bottom },
  };
});
const readClear = (p) => p.evaluate(() => {
  const btn = document.getElementById("btn-q-clear");
  const strip = document.querySelector(".t-strip");
  const cs = getComputedStyle(btn);
  const r = btn.getBoundingClientRect(), sr = strip.getBoundingClientRect();
  return {
    disabled: btn.disabled, title: btn.title, aria: btn.getAttribute("aria-label"),
    w: cs.width, h: cs.height,
    rect: { x: r.x, right: r.right, y: r.y, h: r.height },
    outsideStrip: r.x >= sr.right - 2,
    visible: r.right <= window.innerWidth && r.width > 0,
    hasSep: !!document.querySelector(".t-end .t-sep"),
  };
});
const store = (p) => p.evaluate(() => window.__TAURI__.core.invoke("get_state").then((s) => ({ downloadDir: s.settings.downloadDir, confirmClear: s.settings.confirmClearCompleted, items: s.items.map((i) => ({ id: i.id, name: i.filename, status: i.status, path: i.path })) })));
const opens = (p) => p.evaluate(() => window.__folderOpens);
// Wraps the mock's invoke so the QA can witness exactly what the UI sends.
const spyInvoke = (p) => p.evaluate(() => {
  window.__invokes = [];
  const orig = window.__TAURI__.core.invoke;
  window.__TAURI__.core.invoke = (cmd, args) => {
    window.__invokes.push({ cmd, args });
    return orig(cmd, args);
  };
});
const invokesFor = (p, cmd) => p.evaluate((c) => window.__invokes.filter((x) => x.cmd === c), cmd);
const toasts = (p) => p.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent).join(" | "));

// ---- A: open the existing configured default directory ---------------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600); // let the live mock settle its transitions
  await spyInvoke(p);
  const s = await store(p);
  let r = await readFolder(p);
  check(r.enabled, "A1 the eighth square ships enabled (Session 03's honest-disabled interim superseded)");
  check(r.title === `Open the default download folder — ${s.downloadDir}` && r.aria === r.title,
    "A2 the tooltip = accessible name carries the CONFIGURED target", r.title);
  check(r.w === "90px" && r.h === "90px", "A3 the square keeps its 90×90 geometry", `${r.w}×${r.h}`);
  check(r.art === "open-folder" && r.src.includes("light-open-folder.svg"), "A4 the pack's open-folder artwork rides unchanged", `${r.art} ${r.src}`);
  await p.click("#btn-q-folder");
  await p.waitForTimeout(400);
  let rec = await opens(p);
  check(rec.length === 1 && rec[0] === s.downloadDir, "A5 the REAL click opened the configured default download directory", JSON.stringify(rec));
  check(!s.items.some((i) => rec[0] === i.path.replace(/\\[^\\]+$/, "")) || s.downloadDir === rec[0],
    "A6 the target is the settings payload's dir — the configured root, never a selected item's parent (open_folder's semantics)", rec[0]);
  const calls = await invokesFor(p, "open_default_folder");
  check(calls.length === 1 && (calls[0].args === undefined || calls[0].args === null || JSON.stringify(calls[0].args) === "{}"),
    "A7 the invoke carries NO argument (no UI-supplied path exists to inject)", JSON.stringify(calls.map((c) => c.args)));
  check(!(await toasts(p)).includes("error"), "A8 no error toast on the good path");
  // A second click opens it again — the command is a plain idempotent open.
  await p.click("#btn-q-folder");
  await p.waitForTimeout(300);
  rec = await opens(p);
  check(rec.length === 2 && rec[1] === s.downloadDir, "A9 a repeat click re-opens the same configured target (idempotent open)", JSON.stringify(rec));
  await ctx.close();
}

// ---- B: keyboard + accessibility -------------------------------------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await spyInvoke(p);
  const s = await store(p);
  // The arrow walk's End lands on the LAST ENABLED square — Open Folder,
  // now that it takes focus (Session 03's walk skipped it while disabled).
  await p.focus("#btn-q-add");
  await p.keyboard.press("End");
  check(await p.evaluate(() => document.activeElement === document.getElementById("btn-q-folder")),
    "B1 the strip's arrow walk lands on Open Folder (End → the last enabled square)");
  await p.keyboard.press("ArrowLeft");
  check(await p.evaluate(() => document.activeElement === document.getElementById("btn-q-after")),
    "B2 ArrowLeft walks back to After Downloads");
  await p.keyboard.press("ArrowRight");
  check(await p.evaluate(() => document.activeElement === document.getElementById("btn-q-folder")),
    "B3 ArrowRight returns to Open Folder");
  await p.keyboard.press("Enter");
  await p.waitForTimeout(400);
  let rec = await opens(p);
  check(rec.length === 1 && rec[0] === s.downloadDir, "B4 Enter on the focused square runs the command (the keyboard path opens the same target)", JSON.stringify(rec));
  // Natural Tab order: the last square, then Clear List right after it.
  await p.evaluate(() => document.getElementById("btn-q-folder").focus());
  await p.keyboard.press("Tab");
  check(await p.evaluate(() => document.activeElement === document.getElementById("btn-q-clear")),
    "B5 natural Tab order places Clear List right AFTER Open Folder (the locked focus order)");
  const r = await readFolder(p);
  check(r.aria === r.title, "B6 the accessible name equals the tooltip (one string, both surfaces)", r.aria);
  await ctx.close();
}

// ---- C: the fallback/error knobs -------------------------------------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?folder=gone&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  const s = await store(p);
  await p.click("#btn-q-folder");
  await p.waitForTimeout(400);
  const t = await toasts(p);
  check(t.includes("could not create the download folder"), "C1 the uncreatable path surfaces the backend's own honest error as the standard toast", t);
  check((await opens(p)).length === 0, "C2 nothing recorded as opened on the failure");
  check(t.toLowerCase().includes(s.downloadDir.toLowerCase().split("\\").pop() ?? "") || t.includes("Downloads"), "C3 the error names the folder it could not open", t);
  await ctx.close();
}
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?folder=unset&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  const s = await store(p);
  const r = await readFolder(p);
  check(s.downloadDir === "", "C4 ?folder=unset seeds the guarded empty-dir state honestly", s.downloadDir);
  check(r.title === "Open the default download folder" && r.aria === r.title, "C5 the unset state keeps the honest NEUTRAL tooltip (no empty path painted)", r.title);
  check(r.enabled, "C6 the square stays enabled — the command's guard answers, not a fake disabled state");
  await p.click("#btn-q-folder");
  await p.waitForTimeout(400);
  const t = await toasts(p);
  check(t.includes("no download folder is set"), "C7 the guard's honest error answers the click", t);
  check((await opens(p)).length === 0, "C8 nothing recorded as opened on the guarded path");
  await ctx.close();
}

// ---- D: the Clear List regression matrix -----------------------------------------
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await spyInvoke(p);
  let s = await store(p);
  let c = await readClear(p);
  const sq = await readFolder(p);
  check(!c.disabled, "D1 populated list: Clear List can act (completed work present)");
  check(c.outsideStrip && c.visible && c.hasSep, "D2 Clear List separate: outside the strip, pinned visible, behind the thin divider");
  check(parseFloat(c.h) < parseFloat(sq.h) && parseFloat(c.h) <= 34, "D3 Clear List quieter: the low chip, never a ninth square", `${c.h} vs ${sq.h}`);
  const completed = s.items.filter((i) => i.status === "completed");
  check(completed.length >= 2, "D4 the fixture carries a completed set to clear", String(completed.length));
  // The no-dialog default: exactly the completed set goes, files stay on disk.
  await p.click("#btn-q-clear");
  await p.waitForTimeout(900); // the mock's ticker re-renders the list
  const removes = await invokesFor(p, "remove");
  check(removes.length === 1 && removes[0].args.deleteFiles === false, "D5 the default clear removes with deleteFiles FALSE — the files stay on disk", JSON.stringify(removes.map((x) => x.args.deleteFiles)));
  const after = await store(p);
  const byId = new Map(s.items.map((i) => [i.id, i.name]));
  const removedNames = removes[0].args.ids.map((id) => byId.get(id)).filter(Boolean);
  const wasCompleted = removedNames.every((nm) => completed.some((x) => x.name === nm));
  check(wasCompleted && removedNames.length === completed.length, "D6 exactly the completed set went — nothing else", `${removedNames.length}/${completed.length}`);
  check(!after.items.some((i) => i.status === "completed"), "D7 no completed download remains after the clear");
  check(after.items.length === s.items.length - completed.length, "D8 the non-completed rows all stay", `${after.items.length}/${s.items.length}`);
  const t = await toasts(p);
  check(t.includes(`Cleared ${completed.length} completed download`), "D9 the completion toast keeps its exact form", t);
  c = await readClear(p);
  check(c.disabled, "D10 the chip rests disabled again once nothing is completed (the can-it-act rule)");
  await ctx.close();
}
{
  // The Settings toggle restores the confirm dialog: the real form path
  // (open Settings → General → Confirm clearing completed → Save).
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await spyInvoke(p);
  await p.click("#btn-settings");
  await p.waitForSelector("#dlg-settings[open]", { timeout: 8000 });
  if (!await p.evaluate(() => document.getElementById("set-clear-confirm").checked)) {
    await p.evaluate(() => { document.getElementById("set-clear-confirm").click(); });
  }
  await p.click("#form-settings button[type=submit]");
  await p.waitForTimeout(800);
  const s2 = await store(p);
  check(s2.confirmClear === true, "D11 the Settings toggle saved through the real form (confirmClearCompleted on)");
  await p.click("#btn-q-clear");
  await p.waitForTimeout(400);
  const dlgOpen = await p.evaluate(() => document.getElementById("dlg-delete").open);
  check(dlgOpen, "D12 the confirm dialog opens before anything is removed");
  const dlgText = await p.evaluate(() => ({
    title: document.getElementById("del-title").textContent,
    text: document.getElementById("del-text").textContent,
    filesRow: !document.getElementById("del-files-row").hidden,
  }));
  const n = s2.items.filter((i) => i.status === "completed").length;
  check(dlgText.title === `Clear ${n} completed download${n === 1 ? "" : "s"}?`, "D13 the dialog's title keeps its exact form", dlgText.title);
  check(dlgText.text.includes("The files stay on disk"), "D14 the dialog keeps its files-stay-on-disk copy", dlgText.text);
  check(dlgText.filesRow, "D15 the delete-files choice is present in the confirm path");
  // Cancel keeps everything.
  await p.evaluate(() => { document.getElementById("dlg-delete").close(""); });
  await p.waitForTimeout(500);
  const kept = await store(p);
  check(kept.items.length === s2.items.length, "D16 cancel keeps every row (nothing removed)");
  check((await invokesFor(p, "remove")).length === 0, "D17 no remove call left the page on cancel");
  // Confirm removes the completed set.
  await p.click("#btn-q-clear");
  await p.waitForTimeout(300);
  await p.evaluate(() => { document.getElementById("dlg-delete").close("ok"); });
  await p.waitForTimeout(900);
  const done = await store(p);
  const rm = await invokesFor(p, "remove");
  check(rm.length === 1 && done.items.length === s2.items.length - n, "D18 confirming removes exactly the completed set", `${done.items.length}/${s2.items.length}-${n}`);
  await ctx.close();
}
{
  // The empty list: the chip rests disabled — no dialog, no remove call.
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?queue=idle&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await spyInvoke(p);
  const c = await readClear(p);
  check(c.disabled && c.visible, "D19 the empty list rests the chip disabled while it stays visible (discoverable, never hidden)");
  await p.click("#btn-q-clear", { force: true }).catch(() => {});
  await p.waitForTimeout(400);
  check((await invokesFor(p, "remove")).length === 0, "D20 a disabled chip issues no command");
  await ctx.close();
}

// ---- E: geometry + reachability, both themes, wide + narrow ----------------------
for (const [theme, width, tag] of [["light", 1600, "wide"], ["dark", 1600, "wide"], ["light", 1100, "narrow"], ["dark", 1100, "narrow"]]) {
  const { ctx, p } = await newSheet(theme, width, 850);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  const geo = await p.evaluate(() => {
    const strip = document.querySelector(".t-strip");
    const folder = document.getElementById("btn-q-folder").getBoundingClientRect();
    const clear = document.getElementById("btn-q-clear").getBoundingClientRect();
    const sep = document.querySelector(".t-end .t-sep").getBoundingClientRect();
    return {
      scrollable: strip.scrollWidth > strip.clientWidth + 1,
      scrollWidth: strip.scrollWidth, clientWidth: strip.clientWidth,
      folder: { x: folder.x, right: folder.right, y: folder.y, w: folder.width, h: folder.height },
      clear: { x: clear.x, right: clear.right, w: clear.width, h: clear.height },
      sep: { x: sep.x, w: sep.width },
      win: window.innerWidth,
      rowRight: strip.parentElement.getBoundingClientRect().right,
    };
  });
  const r = await readFolder(p);
  check(r.w === "90px" && r.h === "90px", `E1 ${theme}/${tag}: the eighth square keeps 90×90`, `${r.w}×${r.h}`);
  check(r.src.includes(`${theme === "dark" ? "dark" : "light"}-open-folder.svg`), `E2 ${theme}/${tag}: the artwork is the theme-paired variant`, r.src);
  if (tag === "wide") {
    check(!geo.scrollable, `E3 ${theme}/wide: 1600 holds the whole row (no scroll needed)`, `${geo.scrollWidth}/${geo.clientWidth}`);
    check(geo.folder.right <= geo.clientWidth + 1, `E4 ${theme}/wide: Open Folder fully visible without scrolling`);
    // The end alignment: the divider + Clear List hug the row's right edge —
    // no awkward dead space AFTER Clear List, and the strip flexes so the
    // gap sits between the last square and the divider (the concept's own
    // Clear-List-at-the-far-end reading).
    check(geo.clear.right >= geo.rowRight - 2, `E5 ${theme}/wide: Clear List pinned at the toolbar's right edge (no dead space after it)`, `${geo.clear.right}/${geo.rowRight}`);
    check(geo.sep.x > geo.folder.right + 8, `E6 ${theme}/wide: the divider separates Clear List from the square set`, `${geo.sep.x} > ${geo.folder.right}`);
  } else {
    check(geo.scrollable, `E3 ${theme}/narrow: 1100 scrolls the strip (labels intact, nothing removed)`, `${geo.scrollWidth}/${geo.clientWidth}`);
    check(geo.clear.visible !== false && geo.clear.right <= geo.win, `E4 ${theme}/narrow: Clear List stays fully visible outside the scrolling strip`, `${geo.clear.x}+${geo.clear.w}`);
    // Scroll the strip to its end: the eighth square reaches full view.
    await p.evaluate(() => { const s = document.querySelector(".t-strip"); s.scrollLeft = s.scrollWidth; });
    await p.waitForTimeout(200);
    const end = await p.evaluate(() => {
      const strip = document.querySelector(".t-strip").getBoundingClientRect();
      const f = document.getElementById("btn-q-folder").getBoundingClientRect();
      const label = document.querySelector("#btn-q-folder .t-label").getBoundingClientRect();
      return { stripR: strip.right, f: { x: f.x, right: f.right }, label: { right: label.right } };
    });
    check(end.f.right <= end.stripR + 1, `E5 ${theme}/narrow: Open Folder scrolls fully into view`, JSON.stringify(end.f));
    check(end.label.right <= end.stripR + 1, `E6 ${theme}/narrow: its label is not clipped at the strip edge`, JSON.stringify(end.label));
    // Focus recenters the square for a keyboard user (the reachability path).
    await p.evaluate(() => document.getElementById("btn-q-limit").focus());
    await p.keyboard.press("End");
    await p.waitForTimeout(350);
    const focused = await p.evaluate(() => {
      const strip = document.querySelector(".t-strip");
      const f = document.getElementById("btn-q-folder").getBoundingClientRect();
      return { active: document.activeElement.id, x: f.x, right: f.right, left: strip.getBoundingClientRect().x, rightEdge: strip.getBoundingClientRect().right };
    });
    check(focused.active === "btn-q-folder" && focused.right <= focused.rightEdge + 1 && focused.x >= focused.left - 1,
      `E7 ${theme}/narrow: keyboard focus recenters Open Folder fully inside the strip`, JSON.stringify(focused));
  }
  await ctx.close();
}

// ---- captures ----------------------------------------------------------------------
async function shot(theme, width, height, url, name, clip) {
  const { ctx, p } = await newSheet(theme, width, height);
  await p.goto(url);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  if (clip) {
    const box = await p.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }, clip.sel);
    if (clip.pad) { box.x = Math.max(0, box.x - clip.pad); box.width += clip.pad * 2; }
    await p.screenshot({ path: join(OUT, name), clip: box });
  } else {
    await p.screenshot({ path: join(OUT, name) });
  }
  results.captures.push(name);
  await ctx.close();
  return { ctx, p };
}
await shot("light", 1600, 1000, `http://127.0.0.1:${PORT}/?winctrls=1`, "01-light-1600x1000-populated.png");
await shot("dark", 1600, 1000, `http://127.0.0.1:${PORT}/?winctrls=1`, "02-dark-1600x1000-populated.png");
await shot("light", 1100, 850, `http://127.0.0.1:${PORT}/?winctrls=1`, "03-light-1100x850-populated.png");
await shot("dark", 1100, 850, `http://127.0.0.1:${PORT}/?winctrls=1`, "04-dark-1100x850-populated.png");
// The toolbar-end crops (the VLM zoom input): the eighth square + divider +
// Clear List at the row's end — alignment, separation, dead space. The clip
// is padded 26px past the row's bounds so the VLM sees the real right-edge
// breathing room (round 1's flush-edge reading was the crop's own cut).
await shot("light", 1600, 1000, `http://127.0.0.1:${PORT}/?winctrls=1`, "05-toolbar-end-crop-light-1600.png", { sel: ".h-queue", pad: 26 });
await shot("dark", 1600, 1000, `http://127.0.0.1:${PORT}/?winctrls=1`, "06-toolbar-end-crop-dark-1600.png", { sel: ".h-queue", pad: 26 });
// The narrow end: scrolled to the last square, Clear List still pinned.
{
  const { ctx, p } = await newSheet("light", 1100, 850);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.evaluate(() => { const s = document.querySelector(".t-strip"); s.scrollLeft = s.scrollWidth; });
  await p.waitForTimeout(300);
  const box = await p.evaluate(() => { const r = document.querySelector(".h-queue").getBoundingClientRect(); return { x: Math.max(0, r.x - 26), y: r.y, width: r.width + 52, height: r.height }; });
  await p.screenshot({ path: join(OUT, "07-toolbar-end-crop-light-1100-scrolled.png"), clip: box });
  results.captures.push("07-toolbar-end-crop-light-1100-scrolled.png");
  await ctx.close();
}
// The INITIAL narrow state with the strip's scroll-edge shade reading on
// background (round 1's "hard clip" finding) + a mid-scroll frame where a
// square rides under the shade — the affordance proof pair.
{
  const { ctx, p } = await newSheet("light", 1100, 850);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  const box2 = await p.evaluate(() => { const r = document.querySelector(".h-queue").getBoundingClientRect(); return { x: Math.max(0, r.x - 26), y: r.y, width: r.width + 52, height: r.height }; });
  await p.screenshot({ path: join(OUT, "12-narrow-initial-edge-shade-light-1100.png"), clip: box2 });
  results.captures.push("12-narrow-initial-edge-shade-light-1100.png");
  await p.evaluate(() => { const s = document.querySelector(".t-strip"); s.scrollLeft = Math.round((s.scrollWidth - s.clientWidth) / 2); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: join(OUT, "13-narrow-midscroll-edge-shade-light-1100.png"), clip: box2 });
  results.captures.push("13-narrow-midscroll-edge-shade-light-1100.png");
  await ctx.close();
}
// The keyboard focus ring on the eighth square.
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.evaluate(() => document.getElementById("btn-q-folder").focus());
  await p.waitForTimeout(300);
  await p.screenshot({ path: join(OUT, "08-focus-ring-open-folder-light-1600.png") });
  results.captures.push("08-focus-ring-open-folder-light-1600.png");
  await ctx.close();
}
// The honest error toast (?folder=gone after the click).
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?folder=gone&winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.click("#btn-q-folder");
  await p.waitForTimeout(500);
  await p.screenshot({ path: join(OUT, "09-error-toast-gone-light-1600.png") });
  results.captures.push("09-error-toast-gone-light-1600.png");
  await ctx.close();
}
// The guarded unset state.
await shot("light", 1600, 1000, `http://127.0.0.1:${PORT}/?folder=unset&winctrls=1`, "10-unset-neutral-light-1600.png");
// The Clear List confirm dialog (the Settings-toggle path).
{
  const { ctx, p } = await newSheet("light", 1600, 1000);
  await p.goto(`http://127.0.0.1:${PORT}/?winctrls=1`);
  await p.waitForSelector(".t-strip .t-btn", { timeout: 10000 });
  await p.waitForTimeout(2600);
  await p.click("#btn-settings");
  await p.waitForSelector("#dlg-settings[open]", { timeout: 8000 });
  if (!await p.evaluate(() => document.getElementById("set-clear-confirm").checked)) {
    await p.evaluate(() => { document.getElementById("set-clear-confirm").click(); });
  }
  await p.click("#form-settings button[type=submit]");
  await p.waitForTimeout(800);
  await p.click("#btn-q-clear");
  await p.waitForTimeout(400);
  await p.screenshot({ path: join(OUT, "11-clear-confirm-dialog-light-1600.png") });
  results.captures.push("11-clear-confirm-dialog-light-1600.png");
  await ctx.close();
}
// The tooltip-carrying hover state on the eighth square (the OS tooltip is
// not paintable headless; the focus ring capture 08 carries the same
// square's keyboard surface).

await b.close();
serve.close();
writeFileSync(join(OUT, "test-results.json"), JSON.stringify(results, null, 2));
const passed = results.runtime.filter((r) => r.ok).length;
console.log(`runtime checks: ${passed}/${results.runtime.length} pass`);
for (const f of fail) console.log("FAIL:", f);
if (fail.length) process.exit(1);
console.log("captures:", results.captures.join(", "));
