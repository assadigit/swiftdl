// The owner's 2026-12-27 report, verified against the real CSS: at every
// step of the ?flash=trace timeline, what fill width does the row bar
// paint? Before the fix, the unknown-size step painted the 30% traveling
// band (mid-loop it sat at half the track — the "50% then 0" blink).
// After the fix, unknown size paints width 0. No browser needed: the CSS
// cascade is applied by hand, exactly as the engine would.
const fs = require("fs");
const css = fs.readFileSync("/home/z/my-project/swiftdl/app/ui/src/styles.css", "utf8");
const dcss = fs.readFileSync("/home/z/my-project/swiftdl/app/ui/src/download.css", "utf8");

// The bar classes the render path assigns at each ?flash=trace step
// (updateBar in main.ts): status -> cls, size -> " indet".
const steps = [
  { t: 0,    status: "queued",      size: 0,        note: "born queued, size unknown" },
  { t: 700,  status: "downloading", size: 0,        note: "downloading, size still unknown (was the 30% band blink)" },
  { t: 1500, status: "downloading", size: 512 * 1024 * 1024, downloaded: 1 * 1024 * 1024, note: "the size lands — the real percent from 0" },
  { t: 2300, status: "downloading", size: 512 * 1024 * 1024, downloaded: 26 * 1024 * 1024, note: "climbing" },
];

// Extract a rule's body from a sheet (first match wins, like the cascade).
function rule(sel, sheet) {
  const m = (sheet || css).match(new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{([^}]*)\\}"));
  return m ? m[1] : null;
}

// The width the fill <i> paints for a state, per the current sheet.
function fillWidth(status, size, downloaded) {
  const cls = status === "downloading" ? "dl" : status === "queued" ? "queued" : "";
  const indet = !size;
  // model-owned width (updateBar): the real percent, or nothing when unknown
  const model = size ? (downloaded / size) * 100 : null;
  if (!indet) return model;
  // indeterminate: what does the sheet paint now?
  const indetRule = rule(".rbar.indet i");
  if (!indetRule) throw new Error("no .rbar.indet i rule found");
  const w = (indetRule.match(/width: (\d+)/) || [])[1];
  const mw = (indetRule.match(/min-width: (\d+)/) || [])[1];
  if (w === "0" && mw === "0") return 0; // retired: nothing paints
  // the retired band form: width 30% + travel animation
  const band = rule(".rbar.dl.indet i");
  if (band && /width: 30%/.test(band)) return "30% band traveling (mid-loop ≈ half the track)";
  throw new Error("unexpected indet rule: " + indetRule);
}

let bad = 0;
for (const s of steps) {
  const w = fillWidth(s.status, s.size, s.downloaded);
  const verdict = s.size ? w.toFixed(2) + "% (real)" : String(w);
  const ok = !s.size ? w === 0 : true;
  if (!ok) bad++;
  console.log(`t=${String(s.t).padStart(4)}ms  ${s.note}: paints ${verdict}${ok ? "" : "  <-- FAIL"}`);
}
// And the completed state keeps stripes (the muted pair, static) — the
// per-download window's done rule lives in download.css:
const done = rule(".dlw .segbar.done i", dcss);
console.log("done fill:", done ? done.replace(/\s+/g, " ").trim() : "MISSING");
if (!done || !/#22774A/.test(done) || !/#32B371/.test(done) || !/150deg/.test(done)) bad++;
if (/animation/.test(done || "")) { console.log("FAIL: done carries an animation"); bad++; }
console.log(bad === 0 ? "\nVERDICT PASS — a download begins at 0 (no band flash); done keeps the muted stripes, static" : `\nVERDICT FAIL (${bad})`);
process.exit(bad === 0 ? 0 : 1);
