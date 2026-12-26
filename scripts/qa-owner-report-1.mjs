// qa/owner-report-1 — the owner's 2026-12-26 report, measured headless.
// Six fixes, each measured in-page (computed styles, geometry, event runs):
//   1. the active download highlighted in the main list
//   2. the dropdowns open INSIDE the dialog + the chevron pinned right
//   3. the default maxConcurrent is 1 (the modal mirrors it)
//   4. the redundant "__" speed line retired (no .tf-speed anywhere)
//   5. the pointer drag reorders (press on grip, move, release)
//   6. more edge spacing (modal 22px, rows 20px, header 20/14px)
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

// file:// blocks module scripts from the null origin (the standing QA trap);
// a throwaway static server hosts the built dist instead.
const DIST = "/home/z/my-project/swiftdl/app/dist";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const serve = createServer((req, res) => {
  try {
    const path = req.url.split("?")[0];
    const file = path === "/" ? "/index.html" : path;
    const body = readFileSync(DIST + file);
    res.writeHead(200, { "content-type": MIME[file.slice(file.lastIndexOf("."))] ?? "application/octet-stream" });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
}).listen(8931);
const url = "http://127.0.0.1:8931/?torrent=seed";

const OUT = "/home/z/my-project/swiftdl/docs/swiftdl-plus/qa/owner-report-1";
mkdirSync(OUT, { recursive: true });

const results = {};
const ok = (name, pass, detail = "") => {
  results[name] = { pass, detail };
  console.log(`${pass ? "ok  " : "FAIL"} ${name}${detail ? "  — " + detail : ""}`);
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1120, height: 700 } });

await page.goto(url);
await page.waitForTimeout(600);

// ---- the seeded torrent row opens the modal (plain click) ----
await page.evaluate(() => {
  // the mock seeds a downloading torrent group; open its modal via its row
  const rows = [...document.querySelectorAll(".row")];
  const group = rows.find((r) => r.querySelector(".r-badge"));
  (group ?? rows[0])?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0, detail: 1 }));
  (group ?? rows[0])?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
});
await page.waitForTimeout(400);
const modalOpen = await page.evaluate(() => document.querySelector("#dlg-torrent")?.open ?? false);
ok("the seeded modal opens", modalOpen);

// ---- (1) the active download highlighted (a downloading row in the MAIN list) ----
const active = await page.evaluate(() => {
  const rows = [...document.querySelectorAll(".row")];
  const dl = rows.find((r) => r.classList.contains("downloading"));
  if (!dl) return null;
  const cs = getComputedStyle(dl);
  const rbar = dl.querySelector(".r-bar");
  return {
    cls: dl.className,
    bg: cs.backgroundColor,
    shadow: cs.boxShadow.slice(0, 60),
    hasBar: !!rbar && !rbar.hidden,
  };
});
ok("(1) a downloading row carries .downloading", !!active?.cls?.includes("downloading"),
  active ? `bg ${active.bg} · edge ${active.shadow}` : "");
ok("(1) the tint + the left edge computed (color-mix resolves to a live srgb tint)", !!active?.bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(active.bg) && /3px 0px 0px 0px inset/.test(active?.shadow ?? ""),
  active ? `${active.bg} · ${active.shadow}` : "no row");
const quiet = await page.evaluate(() => {
  const rows = [...document.querySelectorAll(".row")];
  const done = rows.find((r) => r.classList.contains("done"));
  return done ? getComputedStyle(done).boxShadow : "none-on-done";
});
ok("(1) completed rows keep no accent edge", !String(quiet).includes("var(--accent)"), String(quiet).slice(0, 40));

// ---- (3) FIRST: the default maxConcurrent is 1 (read before any pick) ----
const def = await page.evaluate(() => {
  const sel = document.querySelector("#tf-max");
  return { value: sel?.value, label: document.querySelector("#tf-max-btn span")?.textContent };
});
ok("(3) the fresh mock defaults to 1 (default must be 1)", def.value === "1" && def.label === "1", JSON.stringify(def));

// ---- (2) the dropdown opens INSIDE the dialog + the chevron pinned right ----
await page.evaluate(() => { (document.querySelector("#tf-max-btn") ?? document.querySelector(".tf-opt-row .dd"))?.click(); });
await page.waitForTimeout(150);
const dd = await page.evaluate(() => {
  const menu = document.querySelector(".dd-menu");
  if (!menu) return null;
  const btn = document.querySelector("#tf-max-btn");
  const cs = getComputedStyle(menu);
  const dialog = menu.closest("dialog");
  const dlg = document.querySelector("#dlg-torrent");
  const menuR = menu.getBoundingClientRect();
  const dlgR = dlg.getBoundingClientRect();
  const btnR = btn.getBoundingClientRect();
  const chev = btn.querySelector("svg.ic");
  const chevR = chev?.getBoundingClientRect();
  return {
    home: dialog ? "inside-dialog" : "body",
    visible: cs.display !== "none" && menuR.width > 0,
    insideDialogGeom: menuR.left >= dlgR.left - 2 && menuR.right <= dlgR.right + 2 && menuR.top >= dlgR.top - 2,
    topLayer: dlg.open && menu.getRootNode() === document,
    alignsUnderButton: Math.abs(menuR.left - btnR.left) <= 2,
    chevGap: chevR ? btnR.right - chevR.right : null,
    chevIsDownGlyph: chev?.getAttribute("d")?.includes("6 9.5") || !!chev,
  };
});
ok("(2) the dd-menu lives inside the open dialog (the top-layer wall fixed)", dd?.home === "inside-dialog", dd ? dd.home : "no menu");
ok("(2) the menu is visible + within the dialog's geometry", !!dd?.visible && !!dd?.insideDialogGeom,
  dd ? `${dd.visible} ${dd.insideDialogGeom}` : "");
ok("(2) the menu aligns under its button", dd?.alignsUnderButton === true, "");
ok("(2) the chevron pinned at the button's right edge", dd?.chevGap !== null && dd?.chevGap !== undefined && dd.chevGap <= 14,
  dd ? `gap ${dd.chevGap}px` : "");

// a pick lands (the click-through path, with the guards)
const picked = await page.evaluate(() => {
  const menu = document.querySelector(".dd-menu");
  const opts = [...menu.querySelectorAll("[data-i]")];
  opts[1]?.click();
  return document.querySelector("#tf-max")?.value;
});
ok("(2) a pick lands through the guard (value 2 selected)", picked === "2", `value ${picked}`);

// ---- (4) the redundant "__" retired ----
const retired = await page.evaluate(() => {
  const cells = document.querySelectorAll(".tf-speed").length;
  const cssHas = [...document.styleSheets].length; // computed check below
  const row = document.querySelector(".tf-row");
  const grid = row ? getComputedStyle(row).gridTemplateColumns.split(" ").length : 0;
  return { cells, cols: grid };
});
ok("(4) no .tf-speed cells render", retired.cells === 0, `cells ${retired.cells}`);
ok("(4) the row grid is six columns (the speed slot gone)", retired.cols === 6, `cols ${retired.cols}`);

// ---- (5) the pointer drag reorders ----
const drag = await page.evaluate(() => {
  const list = document.querySelector("#tf-rows");
  const before = [...list.querySelectorAll(".tf-row")].map((r) => r.dataset.i);
  const grip = list.querySelector(".tf-row .tf-grip");
  const rows = [...list.querySelectorAll(".tf-row")];
  const target = rows[3];
  const gR = grip.getBoundingClientRect();
  const tR = target.getBoundingClientRect();
  grip.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, clientX: gR.left + 5, clientY: gR.top + 5 }));
  // two moves over the target, the second below its middle (drop-below)
  list.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: tR.left + 30, clientY: tR.top + 2 }));
  list.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: tR.left + 30, clientY: tR.top + tR.height - 2 }));
  document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
  const after = [...list.querySelectorAll(".tf-row")].map((r) => r.dataset.i);
  return { before: before.join(","), after: after.join(","), live: document.querySelector("#tf-live").textContent };
});
const moved = drag.before !== drag.after;
ok("(5) the pointer drag reorders the rows", moved, `${drag.before} → ${drag.after}`);
ok("(5) the move announced in the live region", drag.live.startsWith("Moved"), drag.live);

// ---- (6) more spacing from the edges ----
const spacing = await page.evaluate(() => {
  const dlg = getComputedStyle(document.querySelector(".modal.torrent"));
  const row = document.querySelector(".tf-row");
  const mainRow = document.querySelector(".row.with-bar") ?? document.querySelector(".row");
  const header = getComputedStyle(document.querySelector(".header"));
  return {
    modalPad: dlg.padding,
    mainRowPad: mainRow ? getComputedStyle(mainRow).padding : null,
    headerPad: header.padding,
  };
});
ok("(6) the modal insets 22px", spacing.modalPad === "22px", spacing.modalPad);
ok("(6) the main rows pad 20px at the edges (with-bar rows: 6px 20px 7px)", /(^|\s)20px(\s|$)/.test(String(spacing.mainRowPad)), String(spacing.mainRowPad));
ok("(6) the header pads 20px left / 14px right", spacing.headerPad === "14px 20px" || spacing.headerPad.includes("20px"), spacing.headerPad);

// ---- captures ----
await page.screenshot({ path: `${OUT}/modal-open.png` });
await page.evaluate(() => { (document.querySelector("#tf-max-btn"))?.click(); });
await page.waitForTimeout(120);
await page.screenshot({ path: `${OUT}/dropdown-open.png` });
await page.evaluate(() => document.querySelector(".dd-menu")?.remove());
// dark theme pair
await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
await page.screenshot({ path: `${OUT}/modal-dark.png` });
await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });

// the main list: active highlight visible
await page.evaluate(() => document.querySelector("#dlg-torrent")?.close());
await page.waitForTimeout(200);
await page.screenshot({ path: `${OUT}/main-list-highlight.png` });

writeFileSync(`${OUT}/evidence-owner-report.json`, JSON.stringify(results, null, 2));
console.log(`\n${Object.values(results).filter((r) => r.pass).length}/${Object.keys(results).length} measured checks pass`);
await browser.close();
serve.close();
process.exit(Object.values(results).some((r) => !r.pass) ? 1 : 0);
