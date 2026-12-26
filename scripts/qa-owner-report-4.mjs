// qa/owner-report-4 — the owner's fourth live report, measured headless on
// the BUILT dist (the plain fixture reproduces the report's own case: a
// wide admitted window where spillover pieces land bytes on waiting files
// while ONE file moves). The four items:
//   §1  the motion rule — exactly ONE moving row despite ≥3 rows holding
//       bytes; the mover advances; the dripped rows keep their clocks
//   §2  the tier menu reads High / Normal / Low top to bottom
//   §3  Low carries muted text + the grey wash — measurably distinct
//       from a Normal control, still full-strength (never disabled look)
//   §4  the whole-torrent estimate in the header — remaining over the
//       measured speed, the seed count beside it, live across ticks
// Plus the close-path regression guards (the third report's fixes hold).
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
}).listen(8934);

const OUT = "/home/z/my-project/swiftdl/docs/swiftdl-plus/qa/owner-report-4";
mkdirSync(OUT, { recursive: true });

const results = {};
const ok = (name, pass, detail = "") => {
  results[name] = { pass, detail };
  console.log(`${pass ? "ok  " : "FAIL"} ${name}${detail ? "  — " + detail : ""}`);
};

// WCAG contrast of two resolved colors (color(srgb …) and rgb() both).
const ratio = (a, b) => {
  const parse = (s) => {
    s = String(s).trim();
    if (s.startsWith("color(")) {
      const inner = s.slice(7, -1);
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

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1120, height: 700 } });
await page.goto("http://127.0.0.1:8934/?torrent=plain");
await page.waitForTimeout(1200); // warm the fixture: the mover runs, the spillover drips land

// ============================ §1 the motion rule ============================
await openModal(page);
await page.waitForTimeout(1300); // >2 event ticks past the open reset

const motion = await page.evaluate(() => {
  const rows = [...document.querySelectorAll(".tf-row")];
  const state = (el) => el.className.includes("dl") ? "moving" : el.querySelector(".tf-status")?.className.includes("done") ? "done" : "waiting";
  return rows.map((el) => ({
    i: Number(el.dataset.i),
    state: state(el),
    icon: el.querySelector(".tf-status svg use")?.getAttribute("href") || el.querySelector(".tf-status svg")?.innerHTML.slice(0, 40) || "",
    pct: Number(el.querySelector(".tf-bar")?.getAttribute("aria-valuenow") ?? 0),
    bytes: (el.querySelector(".tf-size")?.textContent.match(/\(([\d.]+ [KMG]i?B)\)$/)?.[1]) ?? "",
    wash: getComputedStyle(el).boxShadow,
  }));
});
const movers = motion.filter((r) => r.state === "moving");
const withBytes = motion.filter((r) => r.bytes);
ok("(§1a) exactly ONE moving row — the wide window with spillover bytes lights one arrow, not three", movers.length === 1, `${movers.length} moving of ${motion.length} rows; rows with bytes: ${withBytes.map((r) => r.i).join(",")}`);
ok("(§1b) the trap's precondition reproduced — at least three admitted rows hold bytes while one moves (the old p>0 rule would light them all)", withBytes.length >= 3, `${withBytes.length} rows hold bytes: ${withBytes.map((r) => r.i).join(",")}`);
ok("(§1c) every non-moving, non-done row keeps the clock (no arrow, no wash)", motion.filter((r) => r.state === "waiting").every((r) => !r.wash.includes("inset")), `${motion.filter((r) => r.state === "waiting").length} waiting rows`);

// the mover advances; the dripped rows gain bytes WITHOUT ever lighting
const sample = () => page.evaluate(() => [...document.querySelectorAll(".tf-row")].map((el) => ({
  i: Number(el.dataset.i), pct: Number(el.querySelector(".tf-bar")?.getAttribute("aria-valuenow") ?? 0), dl: el.className.includes("dl"),
})));
const s1 = await sample();
await page.waitForTimeout(1100);
const s2 = await sample();
const adv = s2.filter((r, n) => r.pct > s1[n].pct);
ok("(§1d) across a second only the mover advances percent — the dripped rows' fractions never light the wash", adv.length >= 1 && adv.every((r) => r.dl) && s2.every((r) => r.dl === (s1.find((x) => x.i === r.i)?.dl ?? false)), `advanced: ${adv.map((r) => r.i).join(",")} · .dl rows: ${s2.filter((r) => r.dl).map((r) => r.i).join(",")}`);

await page.screenshot({ path: `${OUT}/motion-one-arrow.png` });

// ==================== §2 the tier menu order — High/Normal/Low ====================
const menuOrder = await page.evaluate(() => {
  const dd = document.querySelector(".tf-row .tf-tier")?.nextElementSibling;
  dd?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  const menu = document.querySelector(".dd-menu");
  return menu ? [...menu.querySelectorAll("[data-v]")].map((b) => b.dataset.v) : null;
});
ok("(§2a) the tier menu reads High / Normal / Low top to bottom (values 1 / 0 / 2)", menuOrder !== null && menuOrder.join(",") === "1,0,2", menuOrder ? `values ${menuOrder.join(",")}` : "no menu opened");
const labels = await page.evaluate(() => [...document.querySelectorAll(".dd-menu [data-v]")].map((b) => b.textContent.trim()));
ok("(§2b) the labels spell High, Normal, Low — Normal the default in the middle", labels.join(" / ") === "High / Normal / Low", labels.join(" / "));

// ==================== §3 the Low wash — distinct, never disabled ====================
// pick Low on a waiting row (never the mover) through the real menu
const pickLow = await page.evaluate(() => {
  const row = [...document.querySelectorAll(".tf-row")].find((el) => !el.className.includes("dl") && !el.querySelector(".tf-status")?.className.includes("done"));
  const dd = row?.querySelector(".tf-tier")?.nextElementSibling;
  dd?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  const low = [...document.querySelectorAll(".dd-menu [data-v]")].find((b) => b.dataset.v === "2");
  low?.click();
  return row ? Number(row.dataset.i) : -1;
});
await page.waitForTimeout(300);
const tiers = await page.evaluate((lowIdx) => {
  const btn = (i) => [...document.querySelectorAll(".tf-row")].find((el) => Number(el.dataset.i) === i)?.querySelector(".dd");
  const low = btn(lowIdx), plain = [...document.querySelectorAll(".tf-row .dd")].find((b) => !b.className.includes("tier-") && b !== low);
  if (!low || !plain) return null;
  const cs = (el) => getComputedStyle(el);
  return {
    lowText: cs(low).color, lowBg: cs(low).backgroundColor, lowOpacity: cs(low).opacity, lowCursor: cs(low).cursor, lowPointerEvents: cs(low).pointerEvents, lowBtn: low.textContent.trim(),
    plainText: cs(plain).color, plainBg: cs(plain).backgroundColor, plainCursor: cs(plain).cursor,
    rowBg: cs(document.querySelector(".tf-row")).backgroundColor,
  };
}, pickLow);
ok("(§3a) the picked row's closed control carries the Low signal (tier-low), a plain control stays Normal", tiers !== null && /Low/.test(tiers.lowBtn) && tiers.lowBg !== tiers.plainBg, tiers ? `low bg ${tiers.lowBg} vs plain ${tiers.plainBg}` : "no rows");
const lowContrast = tiers ? ratio(tiers.lowText, tiers.lowBg) : 0;
ok("(§3b) Low reads MUTED against its own ground — measurably quieter than a Normal control's label (a real step down, not the same look)", tiers !== null && lowContrast < ratio(tiers.plainText, tiers.plainBg) - 0.8, `low label ${lowContrast.toFixed(2)}:1 vs normal ${ratio(tiers.plainText, tiers.plainBg).toFixed(2)}:1`);
ok("(§3c) Low is still a FULL-STRENGTH control — no disabled look (opacity 1, the pointer-events the app's own .dd idiom carries), and the label stays readable (≥3:1)", tiers !== null && tiers.lowOpacity === "1" && tiers.lowPointerEvents !== "none" && tiers.lowCursor === tiers.plainCursor && lowContrast >= 3, `opacity ${tiers?.lowOpacity} · pointer-events ${tiers?.lowPointerEvents} · cursor ${tiers?.lowCursor} · ${lowContrast.toFixed(2)}:1`);

await page.screenshot({ path: `${OUT}/tier-low-contrast.png` });

// ==================== §4 the whole-torrent estimate ====================
const eta1 = await page.evaluate(() => ({ text: document.querySelector("#tf-eta")?.textContent ?? "", hidden: document.querySelector("#tf-eta")?.hidden ?? true }));
ok("(§4a) the estimate line shows in the header — remaining over the measured speed, the seed count beside it", !eta1.hidden && /^About \d+[hm] \d*[ms]?s? left · at [\d.]+ [KMGT]?B\/s · \d+ seeds$/.test(eta1.text), JSON.stringify(eta1));
const mins = eta1.text.match(/About (?:(\d+)h )?(\d+)m/);
// 8×350 MiB wanted at a constant 2.4 MiB/s ≈ 19–20m from a cold start; the
// warmup only moves the mover's first ~2–6 MiB — the window is generous
ok("(§4b) the estimate's math is the honest one — the WANTED 8×350 MiB at 2.4 MB/s lands in the 18–21 minute window (the two unchecked episodes never ride in)", mins !== null && (Number(mins[1] ?? 0) * 60 + Number(mins[2])) >= 18 && (Number(mins[1] ?? 0) * 60 + Number(mins[2])) <= 21, eta1.text);
await page.waitForTimeout(1100);
const eta2 = await page.evaluate(() => document.querySelector("#tf-eta")?.textContent ?? "");
ok("(§4c) the estimate rides the events — it re-renders live as the remaining shrinks", eta2 !== eta1.text, `${eta1.text} → ${eta2}`);
await page.screenshot({ path: `${OUT}/eta-header.png` });

// ==================== the close regression guards ====================
await page.evaluate(() => { document.querySelector("#dlg-torrent").addEventListener("close", () => window.__closes = (window.__closes || 0) + 1); });
await page.click("#tf-x", { force: false });
await page.waitForTimeout(250);
let closed = await page.evaluate(() => ({ open: document.querySelector("#dlg-torrent").open, n: window.__closes || 0, shown: getComputedStyle(document.querySelector("#dlg-torrent")).display }));
ok("(R1) the × still closes — open=false AND display:none (the third report's CSS guard holds)", closed.open === false && closed.n === 1 && closed.shown === "none", JSON.stringify(closed));
await openModal(page);
await page.click("#tf-close", { force: false });
await page.waitForTimeout(250);
closed = await page.evaluate(() => ({ open: document.querySelector("#dlg-torrent").open, n: window.__closes || 0, shown: getComputedStyle(document.querySelector("#dlg-torrent")).display }));
ok("(R2) Done still closes — the form's native method=dialog path agrees", closed.open === false && closed.n === 2 && closed.shown === "none", JSON.stringify(closed));

await browser.close();
serve.close();

writeFileSync(`${OUT}/evidence-owner-report-4.json`, JSON.stringify(results, null, 2));
const pass = Object.values(results).filter((r) => r.pass).length;
console.log(`\n${pass}/${Object.keys(results).length} measured checks pass`);
process.exit(pass === Object.keys(results).length ? 0 : 1);
