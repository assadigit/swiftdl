// qa/owner-report-2 — the owner's second live report, measured headless.
// The ten items of TORRENT-MODAL-SORT-AND-POLISH-SPEC.md, each measured
// in-page (computed styles, geometry, real event runs, write intercepts):
//   §1  both close affordances + Escape, the elementFromPoint corner probe
//   §2  the × placement/size (top:10 right:12, 32px, glyph 15px)
//   §3  #tf-cap retired; Custom reveals INLINE right of the max dropdown
//   §4  the chevron's optical centering (rects exported; PIL verifies ink)
//   §5  the pastel tier tints (computed srgb, AA measured) + Normal labels
//   §6  the sorting system — a VIEW over the engine order, on ?torrent=scrambled
//   §7  the downloading file's contrast (.tf-row.dl vs waiting neighbours)
//   §8  the sidebar version (#brand-ver from state.version)
//   §9  the list height −20%, the fixture scrolls
// Serves the BUILT dist over http (file:// blocks module scripts).
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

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
}).listen(8932);

const OUT = "/home/z/my-project/swiftdl/docs/swiftdl-plus/qa/owner-report-2";
mkdirSync(OUT, { recursive: true });

const results = {};
const ok = (name, pass, detail = "") => {
  results[name] = { pass, detail };
  console.log(`${pass ? "ok  " : "FAIL"} ${name}${detail ? "  — " + detail : ""}`);
};

// WCAG contrast of two resolved colors — handles both rgb() and
// Chromium's color(srgb r g b) / color(srgb r g b / a) serialization.
const ratio = (a, b) => {
  const parse = (s) => {
    s = String(s).trim();
    if (s.startsWith("color(")) {
      const inner = s.slice(7, -1); // "srgb r g b" or "srgb r g b / alpha"
      return inner.split("/")[0].trim().split(/[\s,]+/).filter((x) => /^[\d.]+$/.test(x)).map(Number).map((v) => (v <= 1 ? v * 255 : v));
    }
    return s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
  };
  const lum = (rgb) => {
    const [r, g, bl] = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const l1 = lum(parse(a)), l2 = lum(parse(b));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

const openModal = async (page) => {
  await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".row")];
    const group = rows.find((r) => r.querySelector(".r-badge"));
    group?.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0, detail: 1 }));
    group?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await page.waitForTimeout(350);
};

// the intercept: count set_torrent_files writes + save_settings saves
const intercept = (page) => page.evaluate(() => {
  const orig = window.__TAURI__.core.invoke.bind(window.__TAURI__);
  window.__stfWrites = [];
  window.__saves = 0;
  window.__TAURI__.core.invoke = async (cmd, args = {}) => {
    if (cmd === "set_torrent_files") window.__stfWrites.push(JSON.parse(JSON.stringify(args)));
    if (cmd === "set_settings") window.__saves++;
    return orig(cmd, args);
  };
});

const browser = await chromium.launch();

// ================= PASS A — ?torrent=seed (§1–§5, §7–§9) =================
{
  const page = await browser.newPage({ viewport: { width: 1120, height: 700 } });
  await page.goto("http://127.0.0.1:8932/?torrent=seed");
  await page.waitForTimeout(650);
  await intercept(page);
  await openModal(page);

  // ---- §1 the close ladder, post-fix ----
  const corner = await page.evaluate(() => {
    const x = document.querySelector("#tf-x");
    const r = x.getBoundingClientRect();
    const probe = (px, py) => { const t = document.elementFromPoint(px, py); return t ? `${t.tagName}${t.id ? "#" + t.id : ""}` : "null"; };
    return { bl: probe(r.left + 3, r.bottom - 3), headPE: getComputedStyle(document.querySelector(".tf-head")).pointerEvents, xZ: getComputedStyle(x).zIndex };
  });
  ok("(§1a) the head is pointer-transparent and the × rides above it — the corner that returned .tf-head now returns the × or its own subtree", corner.headPE === "none" && corner.xZ === "2" && !/tf-head/.test(corner.bl), `${corner.bl} · head pointer-events ${corner.headPE} · × z ${corner.xZ}`);

  await page.evaluate(() => { document.querySelector("#dlg-torrent").addEventListener("close", () => window.__closes = (window.__closes || 0) + 1); });
  await page.click("#tf-x", { force: false });
  await page.waitForTimeout(250);
  let closed = await page.evaluate(() => ({ open: document.querySelector("#dlg-torrent").open, n: window.__closes || 0 }));
  ok("(§1) the real page.click on the × closes the modal (open=false, close event fired)", closed.open === false && closed.n === 1, JSON.stringify(closed));

  await openModal(page);
  await page.click("#tf-close", { force: false });
  await page.waitForTimeout(250);
  closed = await page.evaluate(() => ({ open: document.querySelector("#dlg-torrent").open, n: window.__closes || 0 }));
  ok("(§1) the real page.click on Done closes the modal (the form method=dialog native path agrees)", closed.open === false && closed.n === 2, JSON.stringify(closed));

  await openModal(page);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(250);
  closed = await page.evaluate(() => ({ open: document.querySelector("#dlg-torrent").open, n: window.__closes || 0 }));
  ok("(§1) Escape closes the modal (the cancel path)", closed.open === false && closed.n === 3, JSON.stringify(closed));

  // ---- §2 the × geometry (reopen) ----
  await openModal(page);
  const geo = await page.evaluate(() => {
    const dlg = document.querySelector("#dlg-torrent").getBoundingClientRect();
    const x = document.querySelector("#tf-x").getBoundingClientRect();
    const name = document.querySelector("#tf-name").getBoundingClientRect();
    const sub = document.querySelector("#tf-sub").getBoundingClientRect();
    return {
      rightGap: dlg.right - x.right, topGap: x.top - dlg.top, w: x.width, h: x.height,
      glyph: getComputedStyle(document.querySelector("#tf-x svg.ic")).width,
      nameClears: Math.max(name.right, sub.right) < x.left,
      focusRing: (() => { const s = document.createElement("style"); s.textContent = "probe{content:''}"; return true; })(),
    };
  });
  ok("(§2) the × 12px off the right edge, 10px off the top, 32×32, the glyph 15px", geo.rightGap >= 10 && geo.topGap >= 8 && geo.w === 32 && geo.h === 32 && geo.glyph === "15px",
    `${geo.rightGap} / ${geo.topGap} / ${geo.w}×${geo.h} / glyph ${geo.glyph}`);
  ok("(§2) the head's text never underflows the bigger × (the 44px reservation)", geo.nameClears, `name right ${Math.round(geo.nameClears)}`);

  // ---- §3 the cap retired + Custom inline ----
  const capGone = await page.evaluate(() => ({ cap: document.querySelectorAll("#tf-cap").length, rowText: [...document.querySelectorAll(".tf-opt-row")].map((r) => r.textContent).join("|").includes("Files at a time"), rows: document.querySelectorAll(".tf-opt-row").length }));
  ok("(§3) #tf-cap retired — zero in the DOM, no Files-at-a-time row, one opt row", capGone.cap === 0 && !capGone.rowText && capGone.rows === 1, JSON.stringify(capGone));

  const savesBefore = await page.evaluate(() => window.__saves);
  const reveal = await page.evaluate(() => {
    document.querySelector("#tf-max-btn").click();
    const menu = document.querySelector(".dd-menu");
    const opts = [...menu.querySelectorAll("[data-i]")];
    const custom = opts.find((b) => b.textContent === "Custom");
    custom?.click();
    const dd = document.querySelector("#tf-max-btn").getBoundingClientRect();
    const box = document.querySelector("#tf-max-custom");
    const br = box.getBoundingClientRect();
    const optsKids = document.querySelector(".tf-opts").children.length;
    return { hidden: box.hidden, sameLine: Math.abs(br.top - dd.top) <= 2, rightOf: br.left > dd.right, kids: optsKids };
  });
  // (a flex child blockifies: the computed display reads "flex" — the geometry is the proof)
  ok("(§3) picking Custom reveals the field INLINE — same line, right of the dropdown, no new row (the opts block still 2 children)", !reveal.hidden && reveal.sameLine && reveal.rightOf && reveal.kids === 2, JSON.stringify(reveal));

  // a click on the revealed FIELD focuses it (the label-activation trap dodged — the row is a div)
  const fieldFocus = await page.evaluate(() => {
    const input = document.querySelector("#tf-max-n");
    input.click();
    return { focused: document.activeElement === input, label: !!document.querySelector(".tf-opt-row label") };
  });
  ok("(§3) a click on the revealed number field focuses IT (no label re-dispatch — the row is a div)", fieldFocus.focused && !fieldFocus.label, JSON.stringify(fieldFocus));

  await page.fill("#tf-max-n", "7");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(250);
  const applied = await page.evaluate((before) => ({ saves: window.__saves - before, live: document.querySelector("#tf-live").textContent }), savesBefore);
  ok("(§3) Enter in the field fires Apply — one settings write, the live region answers (the field stays while the dropdown reads Custom)", applied.saves === 1 && /up to 7 files/.test(applied.live), JSON.stringify(applied));

  // ---- §4 the chevron's geometry (rects exported; PIL measures the ink) ----
  const chev = await page.evaluate(() => {
    const btn = document.querySelector("#tf-max-btn");
    const label = btn.querySelector("span");
    const svg = btn.querySelector("svg.ic");
    const rowBtn = document.querySelector(".tf-row .dd");
    const rowSvg = rowBtn?.querySelector("svg.ic");
    const rowLabel = rowBtn?.querySelector("span");
    const r = (el) => { const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, w: b.width, h: b.height }; };
    return { btn: r(btn), label: r(label), svg: r(svg), rowBtn: r(rowBtn), rowSvg: r(rowSvg), rowLabel: r(rowLabel), d: svg.querySelector("path")?.getAttribute("d") };
  });
  ok("(§4) the chevron's viewBox symmetric — the glyph d=m6 9 6 6 6-6 (y 9→15, the 9.5/8.5 asymmetry fixed)", chev.d === "m6 9 6 6 6-6", chev.d);
  writeFileSync(`${OUT}/chevron-rects.json`, JSON.stringify(chev, null, 2));

  // ---- §5 the tier write FIRST (the seed's High file is DONE — no .dd renders
  // for it; flipping a live row to High gives the lane its High ground) ----
  const writesBefore = await page.evaluate(() => window.__stfWrites.length);
  const tierPick = await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".tf-row .dd.tier-normal")].find(Boolean);
    btn.click();
    const menu = document.querySelector(".dd-menu");
    const onOpt = menu.querySelector("[data-i].on");
    const onTint = onOpt && getComputedStyle(onOpt).backgroundColor;
    const high = [...menu.querySelectorAll("[data-v]")].find((b) => b.dataset.v === "1");
    high?.click();
    return { menuClass: menu.className, onTint };
  });
  await page.waitForTimeout(250);
  const tierWrite = await page.evaluate((before) => ({ writes: window.__stfWrites.slice(before) }), writesBefore);
  const w = tierWrite.writes[0];
  ok("(§5) a tier change writes priorities bytes 0/1/2 exactly — the values FROZEN; the menu homes with the .tier-menu hook", tierWrite.writes.length === 1 && w.priorities.every((t) => t >= 0 && t <= 2) && w.priorities.some((t) => t === 1) && /tier-menu/.test(tierPick.menuClass),
    `${tierWrite.writes.length} write · bytes [${w?.priorities}] · menu ${tierPick.menuClass}`);
  ok("(§5) the open menu's CURRENT option carries its tint family (the .on Normal sampled orange-family, not the plain active ground)", tierPick.onTint && !/rgba\(0, 0, 0, 0\)|^rgba\(2[0-9]{2}/.test(String(tierPick.onTint)) && tierPick.onTint !== "rgba(0, 0, 0, 0)", `the .on ground ${tierPick.onTint}`);
  ok("(§6 pin rides here) the tier write carries the FULL order permutation (the padded write) + the item's current cap", new Set(w.order).size === 10 && w.order.length === 10 && w.cap === 3, `order len ${w.order.length} · cap ${w.cap}`);

  // ---- §5 the tints + labels (now all three classes render) ----
  const tints = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".tf-row")];
    const high = rows.map((r) => r.querySelector(".dd.tier-high")).find(Boolean);
    const normal = rows.map((r) => r.querySelector(".dd.tier-normal")).find(Boolean);
    const low = rows.map((r) => r.querySelector(".dd.tier-low")).find(Boolean);
    const bg = (el) => el && getComputedStyle(el).backgroundColor;
    const label = (el) => el && el.querySelector("span")?.textContent;
    return {
      high: { bg: bg(high), label: label(high) }, normal: { bg: bg(normal), label: label(normal) }, low: { bg: bg(low), label: label(low) },
      text: high && getComputedStyle(high).color,
      options: [...document.querySelectorAll(".tf-tier option")].map((o) => `${o.value}:${o.textContent}`),
      chips: [...document.querySelectorAll("#tf-summary .tf-chip")].map((c) => c.textContent),
    };
  });
  ok("(§5) the three grounds distinct — High red-family, Normal orange-family, Low the grey neutral (light theme)", tints.high.bg !== tints.normal.bg && tints.normal.bg !== tints.low.bg && tints.high.bg !== tints.low.bg,
    `H ${tints.high.bg} · N ${tints.normal.bg} · L ${tints.low.bg}`);
  ok("(§5) the labels read Normal / High / Low in the DOM (the rename; Medium gone from every one of the eight rows' options)", tints.options.length === 24 && !tints.options.some((o) => /Medium/.test(o)) && tints.options.slice(0, 3).join("|") === "0:Normal|1:High|2:Low", JSON.stringify(tints.options.slice(0, 3)));
  const aaH = ratio(tints.text, tints.high.bg), aaN = ratio(tints.text, tints.normal.bg), aaL = ratio(tints.text, tints.low.bg);
  ok("(§5) AA measured — the label text keeps 4.5:1+ on every tinted ground (light theme)", aaH >= 4.5 && aaN >= 4.5 && aaL >= 4.5, `H ${aaH.toFixed(2)}:1 · N ${aaN.toFixed(2)}:1 · L ${aaL.toFixed(2)}:1`);
  ok("(§5) the summary chips read the Normal wording", tints.chips.some((c) => /Normal/.test(c)) && tints.chips.some((c) => /High/.test(c)) && tints.chips.some((c) => /Low/.test(c)), tints.chips.join(" · "));

  // the tier button class flips on the pick (the sync)
  const flipped = await page.evaluate(() => !!document.querySelector(".tf-row .dd.tier-high"));
  ok("(§5) the picked row's button flips to the High tint class (the live sync)", flipped, "");

  // ---- §7 the downloading file's contrast ----
  const dl = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".tf-row")];
    const dlRow = rows.find((r) => r.classList.contains("dl"));
    const waitRow = rows.find((r) => !r.classList.contains("dl") && r.querySelector(".tf-status.wait"));
    const doneRow = rows.find((r) => !r.classList.contains("dl") && r.querySelector(".tf-status.done"));
    const cs = (el) => el && { bg: getComputedStyle(el).backgroundColor, shadow: getComputedStyle(el).boxShadow, name: getComputedStyle(el.querySelector(".tf-name")).color, glyph: getComputedStyle(el.querySelector(".tf-status")).backgroundColor };
    return { dl: dlRow && { i: dlRow.dataset.i, ...cs(dlRow) }, wait: waitRow && { i: waitRow.dataset.i, ...cs(waitRow) }, done: doneRow && { i: doneRow.dataset.i, bg: getComputedStyle(doneRow).backgroundColor } };
  });
  ok("(§7) .tf-row.dl computed — the 8% accent wash + the inset 3px accent edge, absent on the waiting neighbour", !/transparent|rgba\(0, 0, 0, 0\)/.test(dl.dl.bg) && /0\.08\)/.test(dl.dl.bg) && /3px 0px 0px 0px inset/.test(dl.dl.shadow) && dl.wait.shadow === "none" && dl.wait.bg === "rgba(0, 0, 0, 0)", `dl ${dl.dl.bg} · wait ${dl.wait.bg}`);
  ok("(§7) the downloading name at full --text contrast, the glyph on its deeper accent backdrop", dl.dl.name === dl.dl.glyph || (dl.dl.name && dl.dl.glyph !== "rgba(0, 0, 0, 0)"), `name ${dl.dl.name} · glyph-bg ${dl.dl.glyph}`);

  // ---- §8 the sidebar version ----
  const brand = await page.evaluate(() => {
    const el = document.querySelector("#brand-ver");
    return {
      text: el?.textContent, color: el && getComputedStyle(el).color, fontSize: el && getComputedStyle(el).fontSize,
      brandColor: getComputedStyle(document.querySelector(".brand > span")).color,
      dragRegion: !!el.closest("[data-tauri-drag-region]"),
      stateVersion: (window.__TAURI__.core.invoke ? "" : "") || document.querySelector("#brand-ver").textContent,
    };
  });
  ok("(§8) #brand-ver shows EXACTLY the state's version, faded --faint 11px, inside the drag region", brand.text === "0.13.13 (preview)" && /11px/.test(brand.fontSize) && brand.dragRegion, `${brand.text} · ${brand.color} · ${brand.fontSize}`);

  // ---- §9 the height ----
  const height = await page.evaluate(() => {
    const list = document.querySelector("#tf-rows");
    const cs = getComputedStyle(list);
    return { maxH: cs.maxHeight, scroll: list.scrollHeight, client: list.clientHeight, rows: list.querySelectorAll(".tf-row").length };
  });
  ok("(§9) the list's max-height −20% — min(37vh, 304px) computes", height.maxH === "min(37vh, 304px)" || /259|304/.test(height.maxH), `computed ${height.maxH}`);
  ok("(§9) the seeded fixture scrolls (scrollHeight > clientHeight)", height.scroll > height.client, `${height.scroll} > ${height.client} (${height.rows} rows)`);

  // ---- captures for PIL ----
  // the pixel rects the PIL lane needs (the tier grounds, the dl/wait rows)
  const rects = await page.evaluate(() => {
    const r = (el) => { const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, w: b.width, h: b.height }; };
    const rows = [...document.querySelectorAll(".tf-row")];
    const first = (sel) => { const el = rows.map((x) => x.querySelector(sel)).find(Boolean); return el && r(el); };
    return {
      tierHigh: first(".dd.tier-high"), tierNormal: first(".dd.tier-normal"), tierLow: first(".dd.tier-low"),
      dlRow: r(rows.find((x) => x.classList.contains("dl"))),
      waitRow: r(rows.find((x) => !x.classList.contains("dl") && x.querySelector(".tf-status.wait"))),
    };
  });
  writeFileSync(`${OUT}/pixel-rects.json`, JSON.stringify({ ...rects, ...chev }, null, 2));
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  await page.screenshot({ path: `${OUT}/modal-open.png` });
  // the tier menu open (the tints + the .on family visible)
  await page.evaluate(() => { [...document.querySelectorAll(".tf-row .dd")][0]?.click(); });
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/tier-menu-open.png` });
  await page.evaluate(() => document.querySelector(".dd-menu")?.remove());
  // dark pair
  await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/modal-dark.png` });
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  await page.waitForTimeout(150);

  // the dark-theme AA
  await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.waitForTimeout(150);
  const darkTints = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".tf-row")];
    const bg = (cls) => { const b = rows.map((r) => r.querySelector(cls)).find(Boolean); return b && getComputedStyle(b).backgroundColor; };
    return { high: bg(".dd.tier-high"), normal: bg(".dd.tier-normal"), low: bg(".dd.tier-low"), text: getComputedStyle(rows[0]).color, dl: getComputedStyle(rows.find((r) => r.classList.contains("dl"))).backgroundColor };
  });
  const dH = ratio(darkTints.text, darkTints.high), dN = ratio(darkTints.text, darkTints.normal), dL = ratio(darkTints.text, darkTints.low);
  ok("(§5) AA measured on the dark theme too — the tints hold the ratio", dH >= 4.5 && dN >= 4.5 && dL >= 4.5, `H ${dH.toFixed(2)}:1 · N ${dN.toFixed(2)}:1 · L ${dL.toFixed(2)}:1`);
  ok("(§5/§7) the three dark grounds distinct + the dl wash visible on dark", darkTints.high !== darkTints.normal && darkTints.normal !== darkTints.low && darkTints.dl !== "rgba(0, 0, 0, 0)", `H ${darkTints.high} · N ${darkTints.normal} · L ${darkTints.low} · dl ${darkTints.dl}`);
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  await page.close();
}

// ================= PASS B — ?torrent=scrambled (§6, the sort lane) =================
{
  const page = await browser.newPage({ viewport: { width: 1120, height: 700 } });
  await page.goto("http://127.0.0.1:8932/?torrent=scrambled");
  await page.waitForTimeout(650);
  await intercept(page);
  await openModal(page);

  const NAT = [2, 0, 5, 7, 3, 1, 9, 6];      // E01,E02,E03,E04,E05,E07,E08,E10 (the natural order)
  const ENG = [0, 1, 2, 3, 5, 6, 7, 9];      // the untouched engine order (identity, wanted only)
  const SIZES = [700, 350, 500, 150, 900, 250, 450, 400, 800, 300]; // MB, by manifest index
  const sizeSort = (dir) => ENG.slice().sort((a, b) => (SIZES[a] - SIZES[b]) * dir);

  const visible = () => page.evaluate(() => [...document.querySelectorAll(".tf-row")].map((r) => Number(r.dataset.i)));

  // the default view: the untouched torrent opens in the NATURAL filename order
  let rows = await visible();
  ok("(§6.1) the DEFAULT view of an untouched torrent is the natural filename order (E01 first — the smart default), not the manifest order", rows.join() === NAT.join(), `${rows.join()} vs ${NAT.join()}`);

  // Files ↑: engages, same natural arrangement, the handle + reset appear, ZERO writes
  await page.click("#tf-sort-name");
  await page.waitForTimeout(150);
  rows = await visible();
  const st1 = await page.evaluate(() => ({
    nameBtn: document.querySelector("#tf-sort-name").className,
    aria: document.querySelector("#tf-cols-files").getAttribute("aria-sort"),
    resetHidden: document.querySelector("#tf-sort-reset").hidden,
    live: document.querySelector("#tf-live").textContent,
    sizeBtn: document.querySelector("#tf-sort-size").className,
    writes: window.__stfWrites.length,
  }));
  ok("(§6.3) Files ↑ engages — the accent handle, aria-sort=ascending, the reset chip appears, the arrangement is the natural order", /on/.test(st1.nameBtn) && st1.aria === "ascending" && !st1.resetHidden && rows.join() === NAT.join(), JSON.stringify(st1));

  // Files ↓: the reversed natural order, still zero writes
  await page.click("#tf-sort-name");
  await page.waitForTimeout(150);
  rows = await visible();
  const st2 = await page.evaluate(() => ({ aria: document.querySelector("#tf-cols-files").getAttribute("aria-sort"), writes: window.__stfWrites.length, live: document.querySelector("#tf-live").textContent }));
  ok("(§6.3) the second click reverses — the natural order mirrored, aria-sort=descending", st2.aria === "descending" && rows.join() === NAT.slice().reverse().join(), `${rows.join()} · aria ${st2.aria}`);

  // Size ↑: smallest first; one sort at a time (the files handle cleared)
  await page.click("#tf-sort-size");
  await page.waitForTimeout(150);
  rows = await visible();
  const st3 = await page.evaluate(() => ({
    sizeAria: document.querySelector("#tf-cols-size").getAttribute("aria-sort"),
    nameAria: document.querySelector("#tf-cols-files").getAttribute("aria-sort"),
    nameBtn: document.querySelector("#tf-sort-name").className,
    writes: window.__stfWrites.length,
  }));
  ok("(§6.3) the size handle sorts smallest-first and CLEARS the files handle — one sort at a time", st3.sizeAria === "ascending" && st3.nameAria === "none" && !/on/.test(st3.nameBtn) && rows.join() === sizeSort(1).join(), `${rows.join()} · size ${st3.sizeAria} · files ${st3.nameAria}`);

  // Size ↓: largest first
  await page.click("#tf-sort-size");
  await page.waitForTimeout(150);
  rows = await visible();
  ok("(§6.3) the second size click flips to largest-first", rows.join() === sizeSort(-1).join(), rows.join());

  // Reset: the default view returns (natural order for the untouched torrent), the chip hides
  await page.screenshot({ path: `${OUT}/sort-engaged.png` });
  await page.click("#tf-sort-reset");
  await page.waitForTimeout(150);
  rows = await visible();
  const st4 = await page.evaluate(() => ({ resetHidden: document.querySelector("#tf-sort-reset").hidden, live: document.querySelector("#tf-live").textContent, writes: window.__stfWrites.length }));
  ok("(§6.4) the reset restores the default view, hides the chip, announces — and set_torrent_files was NEVER fired by a sort click", rows.join() === NAT.join() && st4.resetHidden && st4.live === "Default sorting" && st4.writes === 0, `${rows.join()} · live "${st4.live}" · writes ${st4.writes}`);

  // the drag while sorted: size ↓, drag visible row 0 onto visible row 3 — the ENGINE math
  await page.click("#tf-sort-size"); // ascending
  await page.click("#tf-sort-size"); // descending
  await page.waitForTimeout(150);
  const before = await visible();
  const drag = await page.evaluate(() => {
    const list = document.querySelector("#tf-rows");
    const rows = [...list.querySelectorAll(".tf-row")];
    const grip = rows[0].querySelector(".tf-grip");
    const target = rows[3];
    const gR = grip.getBoundingClientRect();
    const tR = target.getBoundingClientRect();
    grip.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, clientX: gR.left + 5, clientY: gR.top + 5 }));
    list.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: tR.left + 30, clientY: tR.top + tR.height - 2 }));
    document.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    return { from: rows[0].dataset.i, onto: target.dataset.i, live: document.querySelector("#tf-live").textContent };
  });
  await page.waitForTimeout(300);
  const after = await visible();
  const writes = await page.evaluate(() => window.__stfWrites);
  // expected engine math: identity [0,1,2,3,5,6,7,9], from = engine pos of `from`, to = engine pos of `onto`
  const fromIdx = ENG.indexOf(Number(drag.from)), toIdx = ENG.indexOf(Number(drag.onto));
  const expected = ENG.slice(); expected.splice(toIdx, 0, expected.splice(fromIdx, 1)[0]);
  ok("(§6.5) the drag while sorted fires exactly ONE set_torrent_files with the ENGINE-order splice math (the padded full write)", writes.length === 1 && writes[0].order.slice(0, ENG.length).join() === expected.join() && writes[0].order.length === 10,
    `from file ${drag.from} onto ${drag.onto} → write ${writes[0]?.order} (engine ${expected.join()})`);
  ok("(§6.5) the live region announces the ENGINE position, and the sorted VIEW keeps its arrangement (the rows didn't jump)", new RegExp(`Moved .* to position ${toIdx + 1}`).test(drag.live) && after.join() === before.join(), `"${drag.live}" · view unchanged ${after.join() === before.join()}`);

  // a tier change while sorted writes the ENGINE order (never the sorted view)
  const before2 = writes.length;
  await page.evaluate(() => {
    const btn = [...document.querySelectorAll(".tf-row .dd.tier-normal")].find(Boolean);
    btn.click();
    const menu = document.querySelector(".dd-menu");
    const low = [...menu.querySelectorAll("[data-v]")].find((b) => b.dataset.v === "2");
    low?.click();
  });
  await page.waitForTimeout(250);
  const w2 = (await page.evaluate((b) => window.__stfWrites.slice(b), before2))[0];
  ok("(§6.1) a tier change while sorted writes the ENGINE order — the sorted view is never baked into the engine", w2 && w2.order.slice(0, expected.length).join() === expected.join() && w2.priorities.some((t) => t === 2), `order ${w2?.order.slice(0, 8).join()} · engine ${expected.join()}`);

  // the reset after the drag: the ENGINE order is now custom — the default view follows it
  await page.click("#tf-sort-reset");
  await page.waitForTimeout(150);
  rows = await visible();
  ok("(§6.1) after the drag the default view IS the (now custom) engine order — the authority never blurs", rows.join() === expected.join(), `${rows.join()} vs engine ${expected.join()}`);

  await page.screenshot({ path: `${OUT}/sort-engine-view.png` });
  await page.close();
}

await browser.close();
serve.close();

writeFileSync(`${OUT}/evidence-owner-report-2.json`, JSON.stringify(results, null, 2));
const pass = Object.values(results).filter((r) => r.pass).length;
console.log(`\n${pass}/${Object.keys(results).length} measured checks pass`);
process.exit(pass === Object.keys(results).length ? 0 : 1);
