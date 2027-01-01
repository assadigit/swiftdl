// SwiftDL main window. Talks to the Rust backend through api.ts; opened
// in a normal browser, mock.ts stands in for the backend.

import "./styles.css";
import { invoke, listen, currentWindow, $ } from "./api";
import type { Item, Settings, IntegrationStatus, BrowserStatus, Incoming, ProbeInfo, Header, Status, Commands, UpdateInfo, PhoneLink } from "./api";
import { icon, CATS, catOf, catDir, parts, bytes, speed, dur, when, esc, host, segBar, styledSelect, defaultCategories, defaultFileTypeGroups, isAbsolute, takesOver, gateExtOf, torrentTakes, queueView, activityOf, activityChip, fmtNextStart, inProgressView, laterView, laterable, unifiedOrder, queuePositions, dropPosition, stepPosition, parkPosition, promotePosition, activeDropPosition, activeStepPosition, pastedLinks, classifyLink, localInputOf, parseLocalInput, shutdownProblem, shutdownHint, shutdownWarningText, countdownText, reviewLabels, compareFiles, ftArtOf, ftRowArtPath, toolbarArtPath, limitChip, scheduleChip, afterChip, AFTER_OPTIONS } from "./util";
import type { Category, FileTypeGroup, QueuePending, TbArt } from "./util";
import { pushSample, pruneSamples, windowSamples, windowPeak, WINDOW_MS } from "./history";
import type { Sample } from "./history";
import { niceTop, yTicks, X_TICKS_MS, nearestSample, stepSample, tooltipX, tooltipY } from "./chart";
import { FONT_STACKS, applyFontFamily } from "./font";

const appWindow = currentWindow();
const target = (e: Event) => e.target as HTMLElement;

const hydrate = () => document.querySelectorAll<HTMLElement>("i[data-icon]").forEach((el) => {
  const tpl = document.createElement("template");
  tpl.innerHTML = icon(el.dataset.icon || "file");
  const svg = tpl.content.firstElementChild as SVGElement;
  if (el.className) svg.classList.add(...el.className.split(" "));
  el.replaceWith(svg);
});

const cat = (it: { category: string }) => CATS[it.category] || CATS.Other;
// The category family glyphs (Bundle A, Session 5.1): every site renders
// them in its own neutral muted grey (owner decision, DECISIONS.md #39 —
// the per-category colour tint and its --c plumbing were retired).
const typeIcon = (name: string) => { const c = CATS[name] || CATS.Other; return `<span class="ni-type">${icon(c.icon, true)}</span>`; };
const ftile = (it: { category: string }, lg = false) => { const c = cat(it); return `<div class="ftile${lg ? " lg" : ""}">${icon(c.icon)}</div>`; };

// Status glyph: a progress ring that fills clockwise while downloading
// (pause bars inside when paused), a dotted ring when queued, and filled
// badges for done and failed.
type StatusLike = { status: Status; size: number | null; downloaded: number };
function statusIcon(it: StatusLike) {
  const s = it.status;
  if (s === "completed") return `<svg class="status" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7.25" fill="var(--green)"/><path d="m5.1 8.2 2 2 3.8-4" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  if (s === "error") return `<svg class="status" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7.25" fill="var(--red)"/><path d="M8 4.6v4.2" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><circle cx="8" cy="11.2" r="1" fill="#fff"/></svg>`;
  if (s === "queued") return `<svg class="status" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.4" fill="none" stroke="var(--faint)" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="0.1 3.25"/></svg>`;
  const color = s === "paused" ? "var(--amber)" : "var(--accent)";
  const r = 6.4, c = 2 * Math.PI * r, p = Math.max(0.03, Math.min(1, pct(it) / 100));
  const inner = s === "paused"
    ? `<path d="M6.6 6v4M9.4 6v4" stroke="${color}" stroke-width="1.5" stroke-linecap="round"/>`
    : `<path d="M8 5.4v4.6M6.1 8.3 8 10.2l1.9-1.9" fill="none" stroke="${color}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg class="status" viewBox="0 0 16 16"><circle cx="8" cy="8" r="${r}" fill="none" stroke="var(--track)" stroke-width="1.7"/><circle cx="8" cy="8" r="${r}" fill="none" stroke="${color}" stroke-width="1.7" stroke-linecap="round" stroke-dasharray="${(c * p).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 8 8)"/>${inner}</svg>`;
}

const pct = (it: StatusLike) => (it.size ? Math.min(100, (it.downloaded / it.size) * 100) : it.status === "completed" ? 100 : 0);
const eta = (it: Item) => (it.speed > 0 && it.size ? (it.size - it.downloaded) / it.speed : Infinity);
// Session 3 (queue-control pack): the waiting positions are computed once
// per render from the authoritative items (their order among the waiting
// IS the scheduler's execution priority) — `queuePositions` in util.ts.
// meta()'s `Queued #N` chip, the menu's Move enablement and the drag
// handle's aria all read this map, so every surface reports the same
// numbers the backend would.
let qpos: Map<number, number> = new Map();
const queuePos = (it: Item) => qpos.get(it.id) || 0;
const isActive = (it: Item) => it.status === "downloading" || it.status === "queued";
const ext = (name: string) => (/\.([a-z0-9]{1,5})$/i.exec(name || "") || [])[1]?.toUpperCase() || "";
const STATUS: Record<Status, string> = { downloading: "Downloading", queued: "Queued", paused: "Paused", completed: "Completed", error: "Failed" };

// ---------- state ----------
// Session 1 (network-graph pack): retention moved off the sample count onto
// the time-bounded history.ts model — the 60 s window + the minimal 2 s
// buffer, on BOTH histories. Session 4 retires the count cap's last use:
// the old 120-slot cap (the compact card's x-slot cap alone since
// Session 2's axes took the details graph time-mapped) is gone with the
// index-spaced path — both charts now map X over the moving window by the
// samples' own stamps.
const LIMITS = [0, 256, 1024, 5120, 10240];
interface State {
  version: string;
  items: Item[]; settings: Settings | null; view: string; search: string; selected: number | null; picked: Set<number>; pending: Incoming[];
  speedHist: Map<number, Sample[]>; totalHist: Sample[]; typesOpen: boolean; integration: IntegrationStatus | null;
}
const state: State = {
  version: "",
  items: [], settings: null, view: "all", search: "", selected: null, picked: new Set<number>(), pending: [],
  speedHist: new Map(), totalHist: [], typesOpen: true, integration: null,
};
const settings = (): Settings => state.settings as Settings;
interface View { name: string; icon: string; test: (i: Item) => boolean }
const VIEWS: Record<string, View> = {
  all: { name: "All downloads", icon: "inbox", test: () => true },
  // Session 8 (DOWNLOAD-LATER-BASKET-SPEC §4): In progress is the
  // actively-transferring view plus the owner's temporary pauses; the
  // waiting and postponed work moved to the later view below.
  active: { name: "In progress", icon: "arrowDown", test: inProgressView },
  later: { name: "Download later", icon: "clock", test: laterView },
  completed: { name: "Completed", icon: "doneCircle", test: (i) => i.status === "completed" },
  failed: { name: "Failed", icon: "alert", test: (i) => i.status === "error" },
};
const byId = (id: number | null) => state.items.find((i) => i.id === id);
// Search (spec §8): partial, case-insensitive match on the filename, the
// file's extension and its category. The existing category/status view
// filter and the search combine (AND) — searching never clears the user's
// current view. No debounce: the local list is small and every keystroke
// re-renders promptly.
function matchesSearch(it: Item, q: string): boolean {
  if (!q) return true;
  const name = it.filename.toLowerCase();
  const e = ext(it.filename).toLowerCase();
  const catName = it.category.toLowerCase();
  return name.includes(q) || catName.includes(q) || (e !== "" && (q === e || q === `.${e}`));
}
function visible() {
  const v = VIEWS[state.view];
  const q = state.search.trim().toLowerCase();
  return state.items.filter((it) => (v ? v.test(it) : it.category === state.view) && matchesSearch(it, q));
}
// Session 3 (queue-control pack, spec §4.1): ONE continuous list — no
// Active/Queued/Completed section headings, no separate Queue page. The
// display order (unifiedOrder in util.ts) puts running work first and the
// waiting work right behind it in the queue's own order, each block
// keeping the arrangement the old grouped list had. It is a pure
// derivation of the authoritative items: no view, search or future
// display sort can ever write back into the scheduler's priority — the
// only mutations are the reorder commands (reorder_queue /
// download_next), which the backend acknowledges by pushing the next
// items event.
const orderIds = () => unifiedOrder(visible()).map((i) => i.id);

// ---------- charts ----------
// Network graph Session 2 (the owner's pack, IMPLEMENTATION_PLAN's "Large
// chart structure and axes" pass): the details Speed graph's renderer
// grows out of the old dead `grid` seam (DECISIONS #84: the branch no call
// site ever passed — the natural place the labeled axes grew from). The
// axes mode (the #ins-graph call) draws the SELECTED item's own visible
// 60 s window with time-mapped X over the moving window, the dynamic y
// scale (chart.ts's rounded ladder + headroom + contraction hysteresis,
// zero-safe), hairline gridlines from the --border family, the green
// gradient fill unified with the net card's language, the endpoint dot on
// the newest real sample and the restrained peak ring on the visible-
// window peak. Session 4 brings the compact path (the net card's AGGREGATE
// scope, #84 locked) into the same language — time-mapped X, the same
// gradient fill, the endpoint marker — without the analytical density:
// no axes, no tick labels (SPEC §8); the card stays glanceable and
// aria-hidden (the number above it is the information).
// Both call sites now pass the window's stamped Samples + the draw-time
// now (the bare-number index-spaced path and its 120-slot x cap are
// retired with Session 4); the fill rides unconditionally on both charts
// — the Sessions 1–3 fill inconsistency is fully resolved.
function areaChart(canvas: HTMLCanvasElement, win: Sample[], { axes = false, now = 0, hover = null as { x: number } | null } = {}): { s: Sample; x: number; y: number } | null {
  const dpr = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return null;
  if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const ctx = canvas.getContext("2d")!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const css = getComputedStyle(document.documentElement);
  const accent = css.getPropertyValue("--accent").trim();
  const grid = css.getPropertyValue("--border").trim();
  const faint = css.getPropertyValue("--faint").trim();
  const muted = css.getPropertyValue("--muted").trim();
  // Network graph Session 3: the hover layer's own surface tokens — the
  // tooltip reads the elevated surface + the stronger border step + the
  // text color, read live per draw like every other token (the theme
  // switch keeps working mid-session).
  const elev = css.getPropertyValue("--elev").trim();
  const cross = css.getPropertyValue("--border-2").trim();
  const text = css.getPropertyValue("--text").trim();
  if (axes) { speedChart(ctx, w, h, win, now, { accent, grid, faint, muted, elev, cross, text }); return null; }
  // ---------- the compact Network card (Network graph Session 4) ----------
  // The pack's SPEC §8 + DESIGN_STANDARDS §8: the SAME green data-line +
  // gradient-fill language as the large chart — the fill inconsistency
  // Sessions 1–3 left as the recorded status quo is resolved HERE — without
  // the analytical density: NO axes and NO tick labels, the canvas keeping
  // its aria-hidden (the number above is the information; the graph is
  // glanceable decoration, never an interactive surface — no hover layer
  // exists here). X is TIME-mapped over the moving window — a sample lands
  // where its own arrival stamp puts it (the index-spaced x treatment and
  // its 120-slot x cap are retired; short histories honestly occupy their
  // true span near Now instead of stretching across the card), the right
  // edge is now with a hair of room for the endpoint marker. The y scale
  // keeps the card's own recent-window policy — no labels to keep round, so
  // chart.ts's ladder stays the details graph's — and the curve is STRAIGHT
  // segments (the large chart's crisp character; the old midpoint-bezier
  // smoothing is retired with the index spacing).
  const vals = win.map((s) => s.v);
  // The y-scale follows the RECENT window (the last quarter of the visible
  // window, min 8 samples), not the whole buffer: at idle the recent
  // samples are real zeros, and scaling to stale full-intensity history
  // would keep a tall plateau on screen for the whole window's decay —
  // implying traffic the backend is no longer reporting (spec §9 "avoid
  // implying network activity"). The card settles to its flat real
  // baseline within seconds of going idle instead of ~60 s.
  const recent = vals.slice(-Math.max(8, Math.floor((vals.length || 1) / 4)));
  const max = Math.max(1, ...recent) * 1.2;
  // The card's geometry: a hair of breathing room above and below (the
  // endpoint marker's halo must not clip at the top; the baseline hairline
  // sits a hair above the card's bottom edge) and the plot spanning the
  // full width minus the marker's room at Now.
  const top = 3, base = h - 3, left = 0, right = w - 5;
  const pw = right - left, ph = base - top;
  const cut = now - WINDOW_MS;
  const x = (t: number) => left + (pw * (t - cut)) / WINDOW_MS;
  const y = (v: number) => base - (v / max) * ph;
  // The structure hint first (SPEC §8: "a subtle baseline and a small
  // endpoint marker … If space permits, use a very faint baseline/grid
  // hint"): the baseline — the 0 division the fill fades toward — and one
  // faint hint at the plot's own midpoint, both the --border family's
  // hairlines on the half-pixel, the quietest layer under everything.
  // GEOMETRIC, not value divisions: no labels give them meaning, so a fixed
  // line never slides when the scale floats (no breathing on noise).
  ctx.strokeStyle = grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, Math.round(top + ph / 2) + 0.5);
  ctx.lineTo(w, Math.round(top + ph / 2) + 0.5);
  ctx.stroke();
  // v2.2 correction (Session 11): the baseline in the stronger border ink
  // (a proper chart floor) with three subtle 4 px time ticks RISING from it
  // at 45 / 30 / 15 s — so the plot reads as a 60 s chart at rest and in a
  // young window (never a blank line mistaken for a finished graph). The
  // fill fades to transparent at the baseline, so the floor stays crisp
  // under it. Geometric, like the midpoint hint.
  // (The baseline and its time ticks are drawn AFTER the fill — below —
  // so they stay crisp over the gradient instead of sinking under it.)
  // When the RECENT window is all zeros (idle), the stale tail would tower
  // over the 1-byte floor of the recent-based scale — its area fill would
  // cover the whole widget and read as traffic the backend is no longer
  // reporting. The idle card therefore draws only the recent flat series
  // (real zeros) in the faint ramp, no fill, no marker — the honest flat
  // idle line kept exactly as Session 6 established it (spec §9 — never a
  // fabricated wiggle, and the line keeps the samples' truth visible).
  const quiet = !recent.some((v) => v > 0);
  const series = quiet ? win.slice(-recent.length) : win;
  const pts = series.map((s) => [x(s.t), y(s.v)] as [number, number]);
  if (pts.length >= 2) {
    const path = new Path2D();
    pts.forEach(([px, py], i) => (i ? path.lineTo(px, py) : path.moveTo(px, py)));
    if (!quiet) {
      const area = new Path2D(path);
      area.lineTo(pts[pts.length - 1][0], base);
      area.lineTo(pts[0][0], base);
      area.closePath();
      // The large chart's exact gradient language, tuned per theme
      // INDEPENDENTLY (SPEC §9 + the owner's Session-4 note): the dark
      // stop a step more transparent than the light one — graphite
      // clarity over muddy blocks on this small surface (the one
      // deliberate divergence from the details chart's stop, QA-tuned on
      // the dark card crop and recorded in DECISIONS #88). The owner's
      // 2026-12-24 visibility pass raised BOTH stops well past the old
      // 18%/25% (the fill read as invisible under a mid-height curve)
      // and added a mid stop holding ~half the top alpha at 55% depth —
      // the wedge now reads as a gradient across its whole height, the
      // dark stop still the more transparent of the pair.
      const [aTop, aMid] = document.documentElement.dataset.theme === "dark" ? ["47", "21"] : ["55", "26"];
      const g = ctx.createLinearGradient(0, top, 0, base);
      g.addColorStop(0, accent + aTop); g.addColorStop(0.55, accent + aMid); g.addColorStop(1, accent + "00");
      ctx.fillStyle = g;
      ctx.fill(area);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
    } else {
      ctx.strokeStyle = faint;
      ctx.lineWidth = 1;
    }
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // The quiet flat line rides the half-pixel: base sits on an integer y,
    // and an unshifted 1px stroke there straddles two pixel rows (a muddy,
    // textured read over the baseline hairline). The +0.5 translate lands
    // it on one clean row — the honest flat idle line, crisp like every
    // other stroke on this canvas.
    if (quiet) { ctx.save(); ctx.translate(0, 0.5); ctx.stroke(path); ctx.restore(); }
    else ctx.stroke(path);
  }
  // The endpoint marker on the newest REAL sample (SPEC §8: "a small
  // endpoint marker for the newest real sample"): the large chart's
  // halo-disc + dot treatment at the card's own small scale — visible but
  // small (DESIGN_STANDARDS §3). Never at idle: there the newest real
  // sample is a zero, and an accent dot on the faint flat line would
  // contradict the card's dimmed, honest quiet state.
  if (!quiet && pts.length >= 1) {
    const [ex, ey] = pts[pts.length - 1];
    ctx.beginPath();
    ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = accent + "26";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex, ey, 2.25, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
  }
  // v2.2 correction (Session 11): the baseline in the stronger border ink
  // (a proper chart floor) with three subtle 5 px time ticks RISING from it
  // at 45 / 30 / 15 s in the muted ink — drawn over the fill so the plot
  // reads as a 60 s chart at rest, in a steady transfer and in a young
  // window alike (never a blank line mistaken for a finished graph).
  ctx.strokeStyle = cross;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, Math.round(base) + 0.5);
  ctx.lineTo(w, Math.round(base) + 0.5);
  ctx.stroke();
  ctx.strokeStyle = muted;
  ctx.beginPath();
  for (const ago of [45, 30, 15]) {
    const tx = Math.round(x(now - ago * 1000)) + 0.5;
    ctx.moveTo(tx, Math.round(base) - 4.5);
    ctx.lineTo(tx, Math.round(base) + 0.5);
  }
  ctx.stroke();
  // v2.2 correction (Session 11): the hover crosshair — the sample nearest
  // the pointer (within 24 px) gets a full-height hairline and a ringed
  // marker; the caller floats the tooltip from the returned point.
  if (hover) {
    let best: Sample | null = null, bd = 24, bx = 0, by = 0;
    for (const sm of win) {
      const px = x(sm.t), d = Math.abs(px - hover.x);
      if (d < bd) { bd = d; best = sm; bx = px; by = y(sm.v); }
    }
    if (best) {
      ctx.strokeStyle = cross;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(Math.round(bx) + 0.5, top);
      ctx.lineTo(Math.round(bx) + 0.5, base);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = elev;
      ctx.fill();
      ctx.strokeStyle = quiet ? faint : accent;
      ctx.lineWidth = 2;
      ctx.stroke();
      return { s: best, x: bx, y: by };
    }
  }
  return null;
}

// The details Speed graph's axis renderer (Network graph Session 2, the
// #ins-graph call). Geometry: the axes pay for themselves out of the
// canvas's budget — y labels in a left gutter sized to the current tick
// labels, x labels in a bottom strip, breathing room at the top sized to
// the TOP TICK LABEL's own half-height (the owner's 2026-12-24 fix: the
// old 4px top put a middle-baseline 11.5px label's upper half past the
// canvas edge — "10.00 MB/s" clipped; 12px holds the full glyphs inside),
// and a hair of room at Now for the endpoint dot. The canvas height itself
// is the owner-raised 84px (styles.css #ins-graph — the §21 carve-out). X is
// TIME-mapped over the moving window: a sample lands where its own stamp
// puts it (windowSamples is the view), the right edge is now, and the
// 60/45/30/15/Now guides divide the window — never sample-index spacing.
// The line is straight polyline segments (the concept's crisp character —
// no smoothing that could bend the data), the fill is the net card's exact
// gradient language, and the markers are restrained: a live endpoint dot
// on the newest real sample and an open ring on the visible-window peak
// (the #ins-peak label states that value — never a second on-chart value
// label). The y-scale state (insTop) is the inspector section's own, a
// few hundred lines down at the insKey reset — a different download never
// inherits the previous one's scale. Session 3 adds the hover layer (the
// crosshair + highlight + tooltip this renderer's own canvas draws for
// the selection the handlers below hold) and publishes the draw's own
// geometry so the pointer handler resolves X → time through the SAME
// mapping that drew — never a parallel geometry of its own. Session 4
// folds the standalone fill option away: both charts ride the gradient
// unconditionally (the fill is no longer a per-call choice — the compact
// card's own path draws it from the same language).
function speedChart(ctx: CanvasRenderingContext2D, w: number, h: number, win: Sample[], now: number, tok: { accent: string; grid: string; faint: string; muted: string; elev: string; cross: string; text: string }) {
  if (!win.length) return; // an empty window is the hidden section's own quiet state
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font");
  const label = `500 11.5px ${font}`;
  // The dynamic y scale: the window's own maximum through the rounded
  // ladder policy (immediate expansion, hysteresis on contraction — the
  // invariant top ≥ max × 1.06 keeps the curve off the top division).
  const max = win.reduce((m, s) => Math.max(m, s.v), 0);
  insTop = niceTop(max, insTop);
  const ticks = yTicks(insTop);
  // The tick labels ride the app's own formatter (speed(), binary-1024
  // bytes/s — one convention across the app); the baseline reads "0".
  const yLabel = (v: number) => (v > 0 ? speed(v) : "0");
  ctx.font = label;
  const gutter = Math.ceil(Math.max(...ticks.map((v) => ctx.measureText(yLabel(v)).width))) + 10;
  const left = gutter, right = w - 5, top = 12, base = h - 16;
  const pw = right - left, ph = base - top;
  const cut = now - WINDOW_MS;
  // Network graph Session 3: the draw publishes its own geometry (CSS px)
  // for the pointer handler — the same left/right/top/base/cut that drew
  // this frame resolve the next pointermove's X → time.
  insGeom = { left, right, top, base, w, cut };
  const x = (t: number) => left + (pw * (t - cut)) / WINDOW_MS;
  const y = (v: number) => base - (v / insTop) * ph;
  // Gridlines: the --border family at hairline weight, aligned on the
  // half-pixel — the quietest layer (DESIGN_STANDARDS §2.5). Horizontal
  // divisions at the y ticks; vertical time markers at the x ticks (the
  // approved decisions' pair; concept-03's verticals).
  ctx.strokeStyle = tok.grid;
  ctx.lineWidth = 1;
  for (const v of ticks) {
    const gy = Math.round(y(v)) + 0.5;
    ctx.beginPath(); ctx.moveTo(left, gy); ctx.lineTo(right, gy); ctx.stroke();
  }
  for (const ms of X_TICKS_MS) {
    const gx = Math.round(x(now - ms)) + 0.5;
    ctx.beginPath(); ctx.moveTo(gx, top); ctx.lineTo(gx, base); ctx.stroke();
  }
  // Axis labels: muted, 11.5px — the app's own small-text grade (the
  // concept's ~12px muted). Y labels right-aligned in the gutter, on
  // their divisions; X labels centered under their guides, with the end
  // labels clamped inside the canvas at this width.
  ctx.fillStyle = tok.muted;
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (const v of ticks) ctx.fillText(yLabel(v), left - 8, y(v));
  const XL = ["60s ago", "45s", "30s", "15s", "Now"];
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  X_TICKS_MS.forEach((ms, i) => {
    const half = ctx.measureText(XL[i]).width / 2;
    let cx = x(now - ms);
    if (cx - half < 0) cx = half;
    if (cx + half > w) cx = w - half;
    ctx.fillText(XL[i], cx, base + 4);
  });
  // The data: straight segments at their measured times. Fewer than two
  // samples draws no line (never a fabricated point to connect to).
  const pts = win.map((s) => [x(s.t), y(s.v)] as [number, number]);
  if (pts.length >= 2) {
    const path = new Path2D();
    pts.forEach(([px, py], i) => (i ? path.lineTo(px, py) : path.moveTo(px, py)));
    {
      const area = new Path2D(path);
      area.lineTo(pts[pts.length - 1][0], base);
      area.lineTo(pts[0][0], base);
      area.closePath();
      // The owner's 2026-12-24 visibility pass (the compact card rides the
      // same direction): the old top stop at 25% read as no fill at all
      // under a mid-height curve — a linear fade to zero spends most of
      // the area below a tenth of the top alpha. The top stop now 35% with
      // a mid stop holding 18% at 55% depth, so the wedge reads as a
      // gradient across its whole height; the card's dark stop stays the
      // more transparent of the pair (DECISIONS #88's divergence kept).
      const g = ctx.createLinearGradient(0, top, 0, base);
      g.addColorStop(0, tok.accent + "59");
      g.addColorStop(0.55, tok.accent + "2E");
      g.addColorStop(1, tok.accent + "00");
      ctx.fillStyle = g;
      ctx.fill(area);
    }
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke(path);
  }
  // The visible-window peak's restrained marker: an open ring on the
  // curve at the first sample holding the window's max — the ring marks
  // the moment, the Peak label above the chart states the value. A peak
  // that IS the newest sample draws no second marker: the endpoint dot
  // already marks that point (never a doubled marker at one spot).
  let peakI = 0;
  for (let i = 1; i < win.length; i++) if (win[i].v > win[peakI].v) peakI = i;
  const lastI = win.length - 1;
  if (peakI !== lastI) {
    ctx.strokeStyle = tok.accent;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(pts[peakI][0], pts[peakI][1], 3.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The endpoint dot on the newest real sample (concept-02/03's live
  // endpoint): a restrained translucent halo disc under a solid dot.
  const [ex, ey] = pts[lastI];
  ctx.beginPath();
  ctx.arc(ex, ey, 6, 0, Math.PI * 2);
  ctx.fillStyle = tok.accent + "26";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ex, ey, 3, 0, Math.PI * 2);
  ctx.fillStyle = tok.accent;
  ctx.fill();
  // The hover-inspection layer (Network graph Session 3, SPEC §7), drawn on
  // the render loop's own canvas — never a second canvas or a DOM overlay
  // (the footprint has no room for either). The selection rides the held
  // sample's own timestamp: between pointer events the crosshair follows
  // THAT sample as the window moves under it (jitter prevention — no
  // re-pick), and the caller above retires the selection when the sample
  // ages out. No transition or animation exists anywhere in this layer —
  // the crosshair and tooltip appear on the next redraw, so
  // prefers-reduced-motion is respected by construction.
  const held = insHover;
  const hi = held ? win.findIndex((s) => s.t === held.t) : -1;
  if (hi >= 0) {
    const s = win[hi];
    const hx = x(s.t), hy = y(s.v);
    // The thin crosshair: the --border-2 family's hairline on the
    // half-pixel — one quiet step above the gridlines, full plot height,
    // aligned to the selected sample's own x.
    ctx.strokeStyle = tok.cross;
    ctx.lineWidth = 1;
    const cx = Math.round(hx) + 0.5;
    ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx, base); ctx.stroke();
    // The compact tooltip: the exact speed (the app's own speed() — one
    // convention across live speed, ticks, Peak and this read) + the
    // sample's own arrival stamp as a wall-clock time, on the elevated
    // surface token with a hairline border. One line, centered on the
    // sample, kept inside the canvas by the chart.ts flip/clamp policy
    // (the 319 px width is tight), above the point where that fits.
    const spd = speed(s.v);
    const clk = insClock(s.t);
    ctx.font = `650 11.5px ${font}`;
    const wSpd = ctx.measureText(spd).width;
    ctx.font = `500 11.5px ${font}`;
    const wClk = ctx.measureText(` · ${clk}`).width;
    const bw = wSpd + wClk + 16, bh = 20;
    // The box rides the PLOT's own band — off the y-label gutter at the
    // left, inside the plot's right edge (the flip near both edges).
    const bx = tooltipX(hx, left, right, bw);
    const by = tooltipY(hy, top, base, bh);
    // The elevation: one soft shadow under the box (DESIGN_STANDARDS §7
    // "compact, elevated, theme-aware" — SPEC §9 dark wants the box's
    // separation from the graphite surface; the shadow reads as elevation
    // in both themes, kept restrained: blur 5, offset 2, alpha .28).
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
    ctx.shadowBlur = 5;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = tok.elev;
    rr(ctx, bx, by, bw, bh, 4);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = tok.cross;
    ctx.lineWidth = 1;
    rr(ctx, bx, by, bw, bh, 4);
    ctx.stroke();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = tok.text;
    ctx.font = `650 11.5px ${font}`;
    ctx.fillText(spd, bx + 8, by + bh / 2 + 0.5);
    ctx.fillStyle = tok.muted;
    ctx.font = `500 11.5px ${font}`;
    ctx.fillText(` · ${clk}`, bx + 8 + wSpd, by + bh / 2 + 0.5);
    // The selected point, ON TOP of the tooltip: the endpoint's own
    // restrained halo-disc + solid-dot treatment, so the highlighted
    // sample reads through even in the rare clamped case where the box
    // must sit over it (the placement policy above keeps that the
    // exception — and the adjacent fluctuations stay visible around it).
    ctx.beginPath();
    ctx.arc(hx, hy, 6, 0, Math.PI * 2);
    ctx.fillStyle = tok.accent + "26";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hx, hy, 3, 0, Math.PI * 2);
    ctx.fillStyle = tok.accent;
    ctx.fill();
  }
}

// A small rounded-rect path (ctx.roundRect's portable equivalent — the
// app's WebView2 and WebKitGTK surfaces may predate the roundRect
// extension; arcTo renders identically at this 4px radius).
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- the details graph's hover inspection (Network graph Session 3) ----------
// The selection's identity: the sample's own arrival stamp — never its
// index (the window moves under the pointer and an index would silently
// drift onto a different sample; the stamp keeps the selection STABLE
// while the window advances, and it retires when the sample ages out —
// pruned in renderInspector's chart section). `by` separates the two
// entry paths so each dismisses on its own terms: pointer-leave clears a
// pointer selection, blur/Escape a keyboard one.
let insHover: { t: number; by: "pointer" | "keys" } | null = null;
// The last draw's plot geometry (CSS px), published by speedChart — the
// pointer handler resolves X → time through the same mapping that drew.
let insGeom: { left: number; right: number; top: number; base: number; w: number; cut: number } | null = null;
// The canvas's accessible name, diff-guarded so it only writes on real
// change (the Peak label and the current speed elsewhere stay the
// non-hover truth — this label only ADDS the inspection read).
let insLabel = "";
const INS_ARIA_BASE = "Speed graph for the selected download, last 60 seconds. Left and right arrow keys step through the measured samples.";
// The sample's own stamp as a stable local wall clock (HH:MM:SS) — a
// deterministic 24-hour read keeps the compact tooltip's width predictable
// inside the tight 319 px canvas.
const insClock = (t: number) => {
  const d = new Date(t), p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
};
function insAria(win: Sample[]) {
  const cv = $("ins-graph") as HTMLCanvasElement;
  const held = insHover;
  const s = held ? win.find((x) => x.t === held.t) : undefined;
  const label = s ? `${INS_ARIA_BASE} Inspecting ${speed(s.v)} at ${insClock(s.t)}.` : INS_ARIA_BASE;
  if (insLabel !== label) { insLabel = label; cv.setAttribute("aria-label", label); }
}
// The pointer path: X → time through the DRAWN geometry → the nearest REAL
// sample by time (chart.ts's policy over the windowSamples view — never an
// interpolated point). The redraw rides the render loop's own path and
// happens only when the selection actually CHANGES — moving within one
// sample's span redraws nothing (jitter and rerender-spam prevention; the
// render loop's own 500 ms ticks keep the window advancing under a still
// pointer without any pointer event).
function insPointerMove(e: PointerEvent) {
  const it = byId(state.selected);
  const g = insGeom;
  if (!it || !g || $("ins-graph-sec").hidden) return;
  const rect = (e.currentTarget as HTMLCanvasElement).getBoundingClientRect();
  const px = e.clientX - rect.left;
  const frac = Math.max(0, Math.min(1, (px - g.left) / (g.right - g.left)));
  const t = g.cut + frac * WINDOW_MS;
  const now = Date.now();
  const win = windowSamples(pruneSamples(state.speedHist.get(it.id) || [], now), now);
  const i = nearestSample(win, t);
  if (i < 0) { if (insHover) { insHover = null; renderInspector(); } return; }
  if (!insHover || insHover.t !== win[i].t) { insHover = { t: win[i].t, by: "pointer" }; renderInspector(); }
}
// Pointer-leave dismissal (SPEC §7) — clears a pointer-sourced selection.
function insPointerLeave() {
  if (insHover && insHover.by === "pointer") { insHover = null; renderInspector(); }
}
// The keyboard path (SPEC §7's "reasonable focus/selection path"): the
// canvas is focusable (tabindex=0, role="img", the diff-guarded accessible
// name above); the arrows step the selection through the window's REAL
// samples via the same chart.ts policy the pointer uses (clamped at the
// ends, entering at the live end); Escape dismisses. The Peak label and
// the current speed stay the non-hover truth for every reader.
function insKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape") {
    // Escape layering: an active selection is dismissed HERE and the key
    // stops (stopPropagation — the document-level Escape closes the whole
    // inspector by design, and a keyboard user clearing the crosshair must
    // not lose the panel with it); with NO selection the key falls through
    // untouched to the app's own Close (Esc) behavior.
    if (insHover) { e.stopPropagation(); insHover = null; renderInspector(); }
    return;
  }
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  const it = byId(state.selected);
  if (!it || $("ins-graph-sec").hidden) return;
  const now = Date.now();
  const win = windowSamples(pruneSamples(state.speedHist.get(it.id) || [], now), now);
  const held = insHover;
  const cur = held ? win.findIndex((s) => s.t === held.t) : -1;
  const i = stepSample(win, cur, e.key === "ArrowLeft" ? -1 : 1);
  if (i < 0) return;
  if (!insHover || insHover.t !== win[i].t) { insHover = { t: win[i].t, by: "keys" }; renderInspector(); }
}
function insBlur() {
  if (insHover && insHover.by === "keys") { insHover = null; renderInspector(); }
}

// ---------- sidebar ----------
function renderNav() {
  const count = (fn: (i: Item) => boolean) => state.items.filter(fn).length;
  const live = state.items.some((i) => i.status === "downloading");
  const item = (view: string, label: string, ic: string, n: number, extra = "") =>
    `<button class="nav-item ${state.view === view ? "on" : ""}" data-view="${view}"><span class="ni-icon">${ic}</span><span class="ni-label">${label}</span>${extra}<span class="ni-count">${n || ""}</span></button>`;
  // Session 13 (the owner's ask): the Download later item states the
  // basket's not-yet-downloaded weight in a red parenthetical right
  // after the name — "Download later (20.2 GB)". Feasible with no new
  // data transaction: the Add dialog's own probe already fetched the
  // size when the link was pasted, and Session 13 passes it through
  // submitAdd, so the sum is a pure derivation of the authoritative
  // items like every other sidebar number. The card's honesty rule
  // owns it — every basket item's size must be known or the
  // parenthetical stays absent (never a partial sum that would
  // understate what is left); it rides inside the label's ellipsis
  // clamp and never replaces the item count beside it.
  const laterList = state.items.filter(VIEWS.later.test);
  const laterKnown = laterList.length > 0 && laterList.every((i) => i.size);
  const laterRem = laterKnown ? laterList.reduce((s, i) => s + Math.max(0, (i.size || 0) - i.downloaded), 0) : null;
  const laterLabel = laterRem != null ? `Download later <span class="ni-w">(${bytes(laterRem)})</span>` : "Download later";
  let html = item("all", "All downloads", icon("inbox"), state.items.length) +
    item("active", "In progress", icon("arrowDown"), count(VIEWS.active.test), live ? '<span class="ni-live"></span>' : "") +
    item("later", laterLabel, icon("clock"), laterList.length) +
    item("completed", "Completed", icon("doneCircle"), count(VIEWS.completed.test));
  const failed = count(VIEWS.failed.test);
  if (failed || state.view === "failed") html += item("failed", "Failed", icon("alert"), failed);
  html += `<button class="nav-sec ${state.typesOpen ? "" : "closed"}" data-toggle="types">Types ${icon("chevDown")}</button>`;
  if (state.typesOpen) for (const name of Object.keys(CATS)) html += item(name, name, typeIcon(name), count((i) => i.category === name));
  if ($("nav").innerHTML !== html) $("nav").innerHTML = html;

  const active = state.items.filter((i) => i.status === "downloading");
  const queued = state.items.filter((i) => i.status === "queued").length;
  const total = active.reduce((s, i) => s + (i.speed || 0), 0);
  // The widget's aggregate is the real sum of the downloading items' speeds
  // (spec §9: current aggregate download speed, from real samples only —
  // never fabricated). The idle state is explicit: at zero speed the number
  // reads 0 B/s, the footer says Idle and the widget itself dims so the
  // "clearly idle" requirement reads at a glance, not only in the text.
  const [v, u] = total > 0 ? parts(total) : ["0", "B"];
  $("net-speed").textContent = v;
  $("net-unit").textContent = `${u}/s`;
  $("net").classList.toggle("idle", total === 0);
  const left = active.reduce((s, i) => s + Math.max(0, (i.size || 0) - i.downloaded), 0);
  // v2.2 correction (Session 11): the footer names the state first —
  // "Downloading…" in the status emerald while a transfer runs, otherwise
  // the activity bucket's own word (Paused / Waiting / Idle) — and the
  // counts follow as the detail that ellipsizes when the card runs out of
  // room (the state word never does).
  const act = state.settings ? activityOf(state.items, state.settings) : "idle";
  $("net-state").textContent = act === "downloading" ? "Downloading…" : act === "paused" ? "Paused" : act === "waiting" ? "Waiting" : "Idle";
  // The full form first; when a form would ellipsize at this card width,
  // the ladder drops the queued count (already in the title row's status),
  // then the active count, so the remaining bytes stay readable.
  const detailEl = $("net-detail");
  const forms = active.length
    ? [`${active.length} active${queued ? `, ${queued} queued` : ""} · ${bytes(left)} left`, `${active.length} active · ${bytes(left)} left`, `${bytes(left)} left`, `${bytes(left)}`]
    : queued ? [`${queued} queued`] : [""];
  for (const f of forms) {
    detailEl.textContent = f;
    if (detailEl.scrollWidth <= detailEl.clientWidth) break;
  }
  $("net").classList.toggle("downloading", active.length > 0);
  // A configured limit shows quietly (spec §9): the chip states the cap; the
  // amber tint marks it as an active constraint, not a status.
  // Toolbar-refinement Session 05: the reading itself moved into the pure
  // limitChip selector (util.ts) — the SAME derivation the toolbar square's
  // tooltip and compact on-state read, so both surfaces are one source of
  // truth by construction (DECISIONS "Speed Limiter": sidebar and toolbar
  // are two views of one store). Output unchanged: "≤ X/s" / "No limit".
  const lim = limitChip(state.settings?.speedLimitKib || 0);
  $("limit-btn").textContent = lim.label;
  $("limit-btn").classList.toggle("on", lim.active);
  // Network graph Session 1 (DECISIONS #84, the scope locked): the card
  // charts the AGGREGATE's visible 60 s window — the real sum of the
  // downloading items' speeds, aged on read so the window advances even
  // between events. Samples to the renderer (Session 4 moved the card onto
  // the same time-mapped window the details graph rides — the aggregate
  // scope itself never changes).
  drawNetGraph();
}

// v2.2 correction (Session 11): the Network card's graph draw, shared by
// the render path and the pointer layer. The hover mark (the pointer's x
// inside the canvas, or null) survives re-renders — the card keeps the
// crosshair on the sample under the pointer while the window advances.
let netHover: { x: number } | null = null;
function drawNetGraph() {
  const canvas = $("net-graph");
  const now = Date.now();
  const hit = areaChart(canvas, windowSamples(pruneSamples(state.totalHist, now), now), { now, hover: netHover });
  const tip = $("net-tip");
  if (!hit || !netHover) { tip.hidden = true; return; }
  const age = Math.max(0, Math.round((now - hit.s.t) / 1000));
  tip.textContent = `${hit.s.v > 0 ? speed(hit.s.v) : "0 B/s"} · ${age < 1 ? "just now" : `${age} s ago`}`;
  tip.hidden = false;
  const w = canvas.clientWidth, tw = tip.offsetWidth, th = tip.offsetHeight;
  const left = Math.max(0, Math.min(w - tw, hit.x - tw / 2));
  tip.style.left = `${left}px`;
  tip.style.top = `${Math.max(-2, Math.min(canvas.clientHeight - th, hit.y - th - 10))}px`;
}

// ---------- sidebar queue meta (Session 11, the owner's ask) ----------
// While the Download later view is selected, the sidebar states the
// basket's combined weight (the owner's example: "Queue Downloads:
// 24.2GB, Downloaded: 200MB which shows the progress also progress
// percent — Queue Progress"): the sum of the later view's real sizes
// (Queue downloads), the bytes already on disk among them (Downloaded),
// and the progress percent those two make. A pure derivation of the
// authoritative items on every render, like every other sidebar number
// — never a local mirror. The percent follows the row's honesty rule
// (a % must never be invented): it needs every basket item's size
// known; unknown sizes render "—" for the total and the percent while
// the real Downloaded bytes still show. Below 10% it reads one decimal
// ("0.8%") so a 200 MB start on a 24.2 GB basket still shows as the
// progress it is — the owner's own example numbers; at 10% and above it
// floors like the row. The card hides entirely while another view is
// selected or the basket is empty — the view's empty state already
// explains itself.
// Session 13 (the owner's follow-up) adds the Remaining row: the sum
// of each basket item's not-yet-downloaded weight (size − downloaded,
// floored at 0) — a 200 MB file with nothing on disk reads 200 MB
// remaining, never the 0 B the Downloaded row alone would say. The
// same honesty rule owns it: unknown sizes render "—" and never a
// partial sum that would understate what is left. The card also
// compacts this session: the heading row is retired (the region keeps
// its aria-label; the rows speak for themselves), so three rows plus
// the 4px bar ride a tighter pad than the old two.
function renderQueueMeta() {
  const later = state.items.filter(VIEWS.later.test);
  const show = state.view === "later" && later.length > 0;
  $("qmeta").hidden = !show;
  if (!show) return;
  const known = later.every((i) => i.size);
  const total = later.reduce((s, i) => s + (i.size || 0), 0);
  const dl = later.reduce((s, i) => s + (i.downloaded || 0), 0);
  $("qm-total").textContent = known ? bytes(total) : "—";
  $("qm-dl").textContent = bytes(dl);
  $("qm-rem").textContent = known ? bytes(Math.max(0, total - dl)) : "—";
  const p = known ? Math.min(100, (dl / total) * 100) : null;
  $("qm-fill").style.width = p != null ? `${p.toFixed(2)}%` : "0%";
  const pctEl = $("qm-pct");
  pctEl.textContent = p == null ? "—" : p < 10 ? `${Math.round(p * 10) / 10}%` : `${Math.floor(p)}%`;
  pctEl.classList.toggle("unk", p == null);
}

// ---------- header ----------
function renderHeader(list: Item[]) {
  const v = VIEWS[state.view];
  $("h-icon").innerHTML = v ? icon(v.icon) : typeIcon(state.view);
  $("h-name").textContent = v ? v.name : state.view;
  $("h-count").textContent = list.length ? String(list.length) : "";
  // The live field stays in step with state.search however it changed (typed
  // here, cleared from the no-results state, reset by a view switch), and the
  // clear affordance appears only with a query to clear.
  if (document.activeElement !== searchInput) searchInput.value = state.search;
  searchClear.hidden = !state.search;
}

// ---------- queue toolbar (Session 2, queue-control pack spec §3) ----------
// The aggregate status and the three commands' availability derive from the
// authoritative model on every render — the items and settings the backend
// last pushed, never a local mirror of the hold. `qPending` is only the
// duplicate-invocation guard while a command's acknowledgement is in
// flight; the durable transition state (Pausing…) derives from the hold
// plus the transfers that have not acknowledged their stop yet.
let qPending: QueuePending | null = null;
// The downloads that were active when Pause queue was asked — when the
// transition settles, comparing their landed statuses is the partial-
// failure truth (spec §3.2: "6 of 7 paused", never a silent loss).
let qPauseWatch: number[] | null = null;
let qLastWord = "";
const qBtn = { start: $("btn-q-start"), pause: $("btn-q-pause"), resume: $("btn-q-resume") } as const;
// Session 14 (the owner's ask): the far-right Clear list command — the
// same can-it-act rule as the three queue commands (disabled while
// nothing is completed).
const qClear = $("btn-q-clear");

function renderQueue() {
  if (!state.settings) return;
  const view = queueView(state.items, settings(), Date.now(), qPending);
  qBtn.start.disabled = !view.canStart;
  qBtn.pause.disabled = !view.canPause;
  qBtn.resume.disabled = !view.canResume;
  // Session 14: Clear list acts exactly where it can — some completed
  // download to remove — and rests disabled otherwise.
  qClear.disabled = !state.items.some((i) => i.status === "completed");
  // Tooltips: the pack's fixed texts, with the schedule's next start riding
  // the Start tooltip while a closed window is what holds the queue back
  // (spec §3.3's "disabled with next-start tooltip").
  qBtn.start.title = view.nextStart !== null && !view.canStart
    ? `Start the queue — waiting for the schedule (starts at ${fmtNextStart(view.nextStart, Date.now())})`
    : "Start the queue — waiting and Download later downloads";
  // Toolbar-refinement Session 05 — the two entry-point squares reflect the
  // authoritative settings (DECISIONS "Speed Limiter": sidebar and toolbar
  // are two views of ONE source of truth; TECHNICAL-BEHAVIOR: the toolbar
  // button is only a shortcut/entry point, the existing controls stay
  // authoritative). The compact on-state ring + the value-carrying tooltip
  // ride the same pure selectors the Network card chip reads (limitChip /
  // scheduleChip in util.ts) — no second derivation site, no width change,
  // and the square keeps opening the same existing surfaces (the
  // limitEntries menu / Settings→Queue) wired in Session 03. Unlimited is
  // explicit ("no limit"), never a stale previous cap.
  const limChip = limitChip(settings().speedLimitKib);
  const limitTitle = limChip.active ? `Speed limiter — ${limChip.label}` : "Speed limiter — no limit";
  const limitBtn = $("btn-q-limit");
  limitBtn.classList.toggle("t-on", limChip.active);
  limitBtn.title = limitTitle;
  limitBtn.setAttribute("aria-label", limitTitle);
  const schChip = scheduleChip(settings().startAt, settings().dailyStart, settings().dailyEnd, Date.now());
  const schedTitle = schChip.armed ? `Scheduler — ${schChip.detail}` : "Scheduler — no schedule set";
  const schedBtn = $("btn-q-sched");
  schedBtn.classList.toggle("t-sched", schChip.armed);
  schedBtn.title = schedTitle;
  schedBtn.setAttribute("aria-label", schedTitle);
  // Toolbar-refinement Session 06 (DECISIONS "After Downloads"): the
  // power square is a pure view over the same settings.whenDone value the
  // Settings segment and the backend's one-shot safety course own. The
  // artwork swaps to the pack's own state variant (off neutral / shutdown
  // red / standby orange — never a second colored marker elsewhere), the
  // hairline ring tints red/amber with the label following (the Session 05
  // compact selected-state treatment; the surface stays neutral, Off keeps
  // no dot and no accent), and the tooltip/accessible name carry the
  // selection. The one-shot reset rides the settings payload itself: the
  // backend resets whenDone to "nothing" when it fires, the settings event
  // re-renders, and the square returns to the neutral Off on its own.
  const aft = afterChip(settings().whenDone);
  const afterBtn = $("btn-q-after");
  const afterArt = afterBtn.querySelector<HTMLImageElement>(".t-art");
  if (afterArt) {
    // Toolbar glass icon pack (v5.0.0): the square wears the pack's ONE
    // After-Download artwork in every state (no state variants ship with
    // the pack) — the ring tint, the label, the tooltip and the popover's
    // checkmark below carry the state. Only the theme pair needs keeping
    // honest here (the MutationObserver path re-points every .t-art; this
    // render keeps the pair honest even if it runs first).
    if (afterArt.dataset.art !== aft.art) afterArt.dataset.art = aft.art;
    setArtSrc(afterArt, toolbarArtPath(aft.art, rowTheme()));
  }
  afterBtn.classList.toggle("t-after-shutdown", aft.ring === "t-after-shutdown");
  afterBtn.classList.toggle("t-after-standby", aft.ring === "t-after-standby");
  afterBtn.title = aft.title;
  afterBtn.setAttribute("aria-label", aft.title);
  // Toolbar-refinement Session 07 (DECISIONS "Open Folder"): the eighth
  // square's tooltip/accessible name carry the CONFIGURED target — the
  // same state-carrying-tooltip pattern the limiter/scheduler squares
  // ride — so the user can see which folder the command opens before
  // clicking. The neutral form (a backend that has not answered yet, or
  // the guarded unset case) stays honest; the square itself is never
  // disabled: the command either opens the folder or surfaces the
  // backend's honest error toast (the guarded, error-verbose rule), so
  // there is no enablement state to derive.
  const folderBtn = $("btn-q-folder");
  const folderTitle = settings().downloadDir
    ? `Open the default download folder — ${settings().downloadDir}`
    : "Open the default download folder";
  folderBtn.title = folderTitle;
  folderBtn.setAttribute("aria-label", folderTitle);
  // Toolbar-refinement Session 04 (DECISIONS "Activity indicator"): the
  // chip becomes the four-state indicator — the dot style and the state
  // class come from activityChip's pure bucket (Downloading / Paused /
  // Waiting / Idle), never from the queue's Running alone, while the
  // richer counts and the honest transition words stay in the text
  // (queueView keeps owning the three commands' enablement above).
  const chip = activityChip(state.items, settings(), Date.now(), qPending);
  const st = $("q-status");
  st.className = `q-status ${chip.state}`;
  // v2.2 correction (Session 11): the dot carries every state — neutral
  // grey static (Idle), emerald pulse (Downloading), amber (Paused), muted
  // blue-grey (Waiting — the closed schedule included, its "starts at …"
  // detail in the text). The decorative "Z zz" idle glyph is retired.
  $("q-dot").hidden = false;
  // v2.2 correction (Session 11): the word and the counts are separate
  // spans — the word never truncates, the counts ellipsize first.
  $("q-word").textContent = chip.word;
  $("q-counts").textContent = chip.counts ? ` · ${chip.counts}` : "";
  // The live region carries the state word alone, and only when it actually
  // changed — the counts may tick freely without narrating every step
  // (spec §9: no excessive live-region chatter). Session 04: the announced
  // word is the four-state word (the transition words ride it while a
  // command is in flight — an honest announcement, never a fifth dot).
  if (chip.word !== qLastWord) {
    qLastWord = chip.word;
    $("q-live").textContent = `Queue ${chip.word}`;
  }
  // The pause watch settles when the hold is set and every transfer has
  // acknowledged its stop: report the partial truth only when a download
  // failed to pause (a full success is what the status chip already says).
  if (qPauseWatch && view.state === "paused") {
    const settled = qPauseWatch.map((id) => byId(id)).filter((i): i is Item => !!i);
    const paused = settled.filter((i) => i.status === "paused").length;
    const failed = settled.filter((i) => i.status === "error").length;
    if (failed) toast(`Queue paused — ${paused} of ${paused + failed} transfers paused, ${failed} failed`, "err");
    qPauseWatch = null;
  }
}

/** Run one of the three queue commands: snapshot, guard, invoke — and let
 *  the authority answer. The settings/downloads events the backend emits
 *  drive the re-render; nothing here flips a status on its own. */
function runQueue(cmd: QueuePending) {
  if (qPending) return;
  qPending = cmd;
  if (cmd === "pause") qPauseWatch = state.items.filter((i) => i.status === "downloading").map((i) => i.id);
  else qPauseWatch = null;
  renderQueue();
  call(cmd === "start" ? "start_queue" : cmd === "pause" ? "pause_queue" : "resume_queue")
    .catch(() => {})
    .finally(() => { qPending = null; renderQueue(); });
}

// ---------- list ----------
// Session 3 (queue-control pack): one continuous list — the old status
// section headers and their element pool are retired entirely with the
// pack's "no section headings" rule; rows are keyed by download id.
interface RowEl extends HTMLDivElement { _c: HTMLElement[]; _k: string[] }
const rowEls = new Map<number, RowEl>();
// The drag-and-drop wire (spec §4.3): a private MIME type, so the app's
// own dragged-URL drop overlay never mistakes a row drag for a dropped
// link, and only waiting rows ever start one.
const DRAG_MIME = "application/x-swiftdl-queue";
let dragId: number | null = null;
function makeRow(id: number): RowEl {
  const el = document.createElement("div") as RowEl;
  el.className = "row"; el.dataset.id = String(id);
  // One cluster answers "what is this file" (the category tile) and "what is
  // happening to it" (the status glyph pinned to its corner), so the filename
  // keeps the room the old status-glyph column took (spec §4.2).
  // Wide two-line row (spec §4.3 / DECISIONS.md #5): line 1 = filename with
  // the extension chip (and the error reason on failed rows), line 2 =
  // metrics, then the full-width striped bar below. Session 10
  // (ROW-CTA-GUIDE-POLISH-SPEC §4): the % — "the most important
  // information for that row", the owner's ranking — leaves line 1 and
  // becomes the row's right-hand block in its own .rpct slot. Session 14
  // (the owner's dd.png rectangle): the % block sits at the card's right
  // edge where the owner drew it. The hover-action rework (the owner's
  // inline-buttons spec, superseding Session 14's covering idiom outright):
  // the floating pill is RETIRED — the actions now live in a fixed-width
  // .r-act slot, a real grid column immediately LEFT of the % column, so
  // the % is never covered by anything and nothing shifts on hover. Every
  // row carries the same four-column geometry (tile / name / action slot /
  // %) — completed rows keep the empty % column reserved so the right edge
  // aligns across the list, and the slot's buttons (34px) fit the standing
  // row heights, so no row grows on hover either. The .r-handle grip
  // (Session 3) is the waiting rows' drag affordance — revealed on
  // hover/focus only, a real button so the keyboard path rides the same
  // reorder command as the mouse (arrow keys move, Enter opens the menu).
  el.innerHTML = `<button type="button" class="r-handle" hidden title="Reorder in queue — drag, or use the arrow keys">${icon("grip")}</button><span class="r-tile"><span class="r-type"></span><span class="r-status"></span></span><div class="r-lines"><div class="r-text"><div class="r-main"></div><div class="r-meta"></div></div></div><div class="r-act"></div><span class="rpct"></span><div class="r-bar" hidden></div>`;
  const handle = el.firstElementChild as HTMLElement;
  const tile = el.children[1] as HTMLElement;
  const lines = el.children[2] as HTMLElement;
  const text = lines.children[0] as HTMLElement;
  handle.setAttribute("aria-label", "Reorder in queue — drag, or use the arrow keys");
  // Seven slots: type, status, r-main, r-meta, rpct, bar, act — the %
  // got its own slot (Session 10 §4) so its text and state class update
  // per tick through the same _k cache as every other slot. The inline-
  // buttons rework: the .r-act slot now precedes .rpct in the row's
  // children (it renders immediately left of the % column), so the slot
  // indices count children [3] act / [4] rpct / [5] bar.
  el._c = [tile.children[0] as HTMLElement, tile.children[1] as HTMLElement, text.children[0] as HTMLElement, text.children[1] as HTMLElement, el.children[4] as HTMLElement, el.children[5] as HTMLElement, el.children[3] as HTMLElement]; el._k = [];
  return el;
}
function set(el: RowEl, i: number, html: string) { if (el._k[i] !== html) { el._k[i] = html; el._c[i].innerHTML = html; } }
// Line 1: filename, extension chip, error (failed rows) — and nothing else.
// Session 10 (ROW-CTA-GUIDE-POLISH-SPEC §4): the inline % is retired from
// the name line; the owner's ranking inverts the old 3.1 hierarchy — the %
// is the row's primary numeric cue, rendered as its own right-hand block
// (the 3.1 "never larger than the filename" clause is superseded,
// DECISIONS #77). The failed row keeps its real frozen % too (red — the
// same downloaded/size truth) in that block, so the right edge reads as
// one consistent state column across downloading/paused/queued/failed; the
// error reason stays beside the name (S3-6 subordination, 2.2).
function nameLine(it: Item) {
  const e = ext(it.filename);
  return `<span class="r-name" title="${esc(it.filename)}">${esc(it.filename.replace(/\.[^.]+$/, "") || it.filename)}</span>${e ? `<span class="r-ext">${e}</span>` : ""}${it.status === "error" ? `<span class="r-err" title="${esc(it.error || "Failed")}">${esc(it.error || "Failed")}</span>` : ""}`;
}
// The row's % block (Session 10 §4): the big display-font number with the
// smaller sign, state-colored like the bar (downloading green, paused
// amber, queued muted, failed red). The standing rule is unchanged: the %
// is empty for completed rows, unknown sizes and indeterminate rows — a %
// must never be invented. One cached key drives both the digits and the
// state class, so a state flip at the same number still recolors.
// Session 14 (the owner's dd.png ask): the remaining time rides WITH the
// % as a smaller muted line under the digits, inside the same gutter
// block, so the two numbers that answer "how much is left" read as one
// unit at the row's right edge (the old metrics-line ETA slot is
// retired). The remaining line appears only while a real transfer with a
// known size and a positive rate can derive it — never fabricated (spec
// §5) — and rides the cached key so it ticks with the digits through the
// same slot. The inline-buttons rework: the owner's spec pins the %
// column at exactly 64px, so the remaining line drops its "remaining"
// word and reads as the bare duration in parens — "(7s)", "(23h 59m)" —
// the one form every real duration fits inside at 11px without bleeding
// over the action slot (the old 100px gutter tolerated the full phrase;
// the new pinned column cannot, and a clipped phrase reads worse than a
// compact one).
function updatePct(el: RowEl, it: Item) {
  const p = it.size ? Math.floor(pct(it)) : null;
  const show = p != null && it.status !== "completed";
  const rem = it.status === "downloading" && it.speed > 0 && it.size && it.size - it.downloaded > 0 ? dur(eta(it)) : "";
  const key = show ? `${it.status}:${p}:${rem}` : "";
  if (el._k[4] !== key) {
    el._k[4] = key;
    const e = el._c[4];
    e.className = show ? `rpct ${it.status}` : "rpct";
    e.innerHTML = show ? `<b>${p}</b><span class="pct-sign">%</span>${rem ? `<span class="pct-eta">(${rem})</span>` : ""}` : "";
  }
}
// Line 2: the metrics. Session 14 (the owner's ask, the "imagex / 20kb"
// example): the file's WEIGHT leads the line — the total size, left-aligned
// in the same 112px column the old downloaded/total pair used, so it sits
// directly under the filename instead of floating mid-line — and the
// downloaded bytes follow as their own .m-dl slot, then the speed; the ETA
// moved under the % (updatePct). Rows that owe no live transfer keep the
// state word / timestamp in the tail slot. Values the model does not have
// stay "—" / empty — never fabricated (spec §5).
function meta(it: Item) {
  // The torrent group manager (spec §9): a multi-file torrent's meta
  // line states its size in files — "8 of 10 files" when a selection
  // exists, the plain count otherwise.
  const fAll = it.torrentFileInfo?.length ?? 0;
  const fWanted = it.torrentFileInfo?.filter((f) => f.wanted).length ?? 0;
  const filesN = fAll > 1 ? `<span class="m-files">${fWanted === fAll ? `${fAll} files` : `${fWanted} of ${fAll} files`}</span>` : "";
  // UX-POLISH-SPEC §3.3 — every value explains itself. The WEIGHT leads the
  // line with an explicit "total" label (the planning value, the line's one
  // bold number); the received bytes follow with their "downloaded" label;
  // the live speed and its state close the line as one group. An unknown
  // size never invents a number (the honest word, like the New download
  // window's own row). Completed rows keep the same grammar in their
  // quieter treatment (.row.done in styles.css) — size and time only,
  // never a fabricated live speed.
  const size = `<span class="m-size"><b>${it.size != null ? bytes(it.size) : "Unknown size"}</b>${it.size != null ? `<span class="m-lab">total</span>` : ""}</span>`;
  const dl = `<span class="m-dl"><b>${bytes(it.downloaded)}</b><span class="m-lab">downloaded</span></span>`;
  switch (it.status) {
    case "downloading":
      // v2.2 correction (Session 11): the explicit state word closes the line
      // (the concept's "● Downloading"), after the live speed — the two ride
      // one .m-live group so the unit and the state read together.
      return `${filesN}${size}${dl}<span class="m-live"><span class="m-speed">${it.speed > 0 ? speed(it.speed) : "Connecting…"}</span><span class="m-state st-dl">Downloading</span></span>`;
    case "queued": return `${filesN}${size}<span class="m-state">Waiting in queue · #${queuePos(it)}</span>`;
    case "paused": return `${filesN}${size}${dl}<span class="m-state st-paused">Paused</span>`;
    case "error": return `${filesN}${size}${dl}<span class="m-when">${when(it.addedAt)}</span>`;
    // The category moved onto the row tile, so the completed meta line is
    // just size + timestamp (spec §4.2); no bar, no % — the corner check is
    // the success indication (spec §4.3 static success). Session 14: the
    // size now sits first, under the name — the owner's "imagex / 20kb"
    // lockup.
    default: return `${filesN}${size}<span class="m-when">${when(it.completedAt)}</span>`;
  }
}
// The wide progress component (spec §4.3, as the owner re-directed it
// Session 10 — ROW-CTA-GUIDE-POLISH-SPEC §3): fill width is always the real
// item.downloaded/size — never a faked value. Downloading = the striped
// emerald crawl (the window's living calibration, styles.css); paused
// amber, failed red, queued neutral — all static, never animated; the
// sheen/glow are retired for the row (the stripes are the surface).
// Unknown total size: downloading paints the 30% traveling band; every
// other state paints NO fill at all (the retired full-width band read
// as 100% until the size landed — the owner's flash, spec §3.4) — the
// row's status text carries those states.
// The bar's DOM is built once per shape (state, indeterminate) and updated
// imperatively after that, so progress ticks move the fill through its CSS
// transition instead of rebuilding it — the crawl would restart on every
// tick otherwise. Segmentation stays in the inspector's connection map
// (util.ts segBar): the row bar keeps a single fill, because per-part
// hairlines read as texture at row scale and a moving pattern must not
// imply extra progress (spec §4.3).
function updateBar(el: RowEl, it: Item) {
  const bar = el._c[5];
  const show = it.status !== "completed";
  const cls = it.status === "downloading" ? "dl" : it.status === "paused" ? "paused" : it.status === "error" ? "failed" : "queued";
  const key = show ? `${cls}${it.size ? "" : "-indet"}` : "";
  if (el._k[5] !== key) {
    el._k[5] = key;
    el.classList.toggle("with-bar", show);
    bar.hidden = !show;
    if (!show) { bar.innerHTML = ""; bar.removeAttribute("role"); bar.removeAttribute("aria-label"); bar.removeAttribute("aria-valuenow"); return; }
    bar.className = `r-bar rbar ${cls}${it.size ? "" : " indet"}`;
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-label", it.size ? `${it.filename} progress` : `${it.filename} progress unknown`);
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.innerHTML = "<i></i>";
  }
  if (!show) return;
  if (!it.size) return; // indeterminate: the band's width comes from its class
  const p = Math.min(100, (it.downloaded / it.size) * 100);
  (bar.firstElementChild as HTMLElement).style.width = `${p}%`;
  bar.setAttribute("aria-valuenow", String(Math.floor(p)));
}
// Hover/focus-revealed row actions (spec §4.4, re-authored by the owner's
// inline-buttons spec): the state's own PRIMARY action, its deliberate
// postpone where the state can run one, and More — every one an existing
// act()/itemMenu command path, and never an action the row's state cannot
// run (no Pause on a completed row). The button sets follow the owner's
// state table exactly: Connecting/Downloading = Pause, Download later,
// More; Paused = Resume, Download later, More; Waiting in queue = Start
// now, Download later, More; In Download later = Start now, More; Failed
// = Retry, More (the deliberate postpone is refused by the backend's own
// move_to_later — Session 8 spec §2 leaves errors untouched — so the
// honest set is Retry + More); Completed = Open file, Show in folder,
// More. Every accessible name carries the filename (the owner's example:
// "Pause Agisoft.Metashape.rar") so a screen reader announces which
// download the action targets; the same string rides the 400ms tooltip.
// The owner's cancel ask (2026-12-25): every on-going / in-progress row
// (connecting, downloading, waiting in queue, paused in the queue — the
// shutdown-paused included) carries Cancel as a fourth inline button
// immediately left of More, riding act("delete") — the very path the
// item menu's "Cancel download…" entry rides — so the destructive
// confirm ("Cancel this download?" — stop the transfer, delete the
// partial data) is never bypassed by the shortcut. The parked basket rows
// (origin "later") stay Start now + More (a parked download is not
// on-going), and failed/completed rows keep their own sets unchanged.
function moveLater(ids: number[]) {
  call("move_to_later", { ids }).catch(() => {});
}
function actions(it: Item) {
  const b = (a: string, label: string, ic: string) => `<button type="button" data-a="${a}" aria-label="${esc(label)}">${icon(ic)}</button>`;
  const fn = it.filename;
  const more = b("more", `More actions for ${fn}`, "more");
  // The owner's cancel ask: the x-glyph button on every on-going /
  // in-progress row, riding the existing delete path (askDelete opens the
  // "Cancel this download?" confirm for live rows — the same safety the
  // menu's entry gives, now one hover away).
  const cancel = b("delete", `Cancel ${fn}`, "x");
  if (it.status === "completed") return b("open", `Open ${fn}`, "open") + b("folder", `Show ${fn} in folder`, "folder") + more;
  if (it.status === "error") return b("resume", `Retry ${fn}`, "retry") + more;
  if (it.status === "queued") return b("startnow", `Start ${fn} now`, "bolt") + b("later", `Move ${fn} to Download later`, "clock") + cancel + more;
  const later = b("later", `Move ${fn} to Download later`, "clock");
  if (it.status === "downloading") return b("pause", `Pause ${fn}`, "pause") + later + cancel + more;
  const o = it.pauseOrigin ?? "user";
  if (o === "later") return b("startnow", `Start ${fn} now`, "bolt") + more;
  if (o === "shutdown") return b("resume", `Resume ${fn}`, "play") + cancel + more;
  return b("resume", `Resume ${fn}`, "play") + later + cancel + more;
}
// Toolbar-refinement Session 02 — the row artwork's theme set. The app
// resolves the theme onto <html data-theme> (theme.ts: "system" follows
// the OS, an explicit choice overrides it), and the light/dark PNG
// exports are separately tuned, so a flip must re-point every rendered
// row without waiting for the next download tick.
const rowTheme = (): "light" | "dark" => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
let tileTheme = rowTheme();
// Toolbar-refinement Session 03: the squares' artwork re-points on the
// same flip — one refresh walks every data-art image (the strip's nine
// squares), the same never-invert rule the rows follow (the pack ships
// separately-tuned light/dark exports; neither is a recolor of the other).
// Only a square whose file is not already the resolved theme's is
// re-pointed: an identical src would reload and re-decode the same image
// (a needless swap at boot and on every re-render).
function refreshToolbarArt() {
  const theme = rowTheme();
  document.querySelectorAll<HTMLImageElement>(".t-art").forEach((img) => {
    const art = img.dataset.art as TbArt | undefined;
    if (art) setArtSrc(img, toolbarArtPath(art, theme));
  });
}
// Toolbar glass icon pack (v5.0.0): points a square at a theme's file.
// While the new file loads and decodes the square is hidden (.t-swap): an
// <img> keeps showing its OLD bitmap until the new one is ready, and the
// other theme's icon must never linger on the new surface — the square
// goes blank for the few milliseconds the swap takes, then shows the right
// file. Un-hides only when this very request is the square's current,
// complete image (a rapid double flip resolves the older request first;
// it must not reveal the square mid-way). decode() is every Tauri engine's
// (WebKit, WebView2, WebKitGTK); the load event is the fallback.
function setArtSrc(img: HTMLImageElement, path: string) {
  if (img.src.endsWith(`/${path}`)) return;
  img.classList.add("t-swap");
  img.src = path;
  const show = () => { if (img.complete && img.src.endsWith(`/${path}`)) img.classList.remove("t-swap"); };
  const decoded = img.decode?.();
  if (decoded && typeof decoded.then === "function") decoded.then(show, show);
  else img.addEventListener("load", show, { once: true });
}
// The squares' static srcs are the LIGHT files, so the first correction
// runs here, at module start, not only after boot's settings round-trip
// (the stylesheet's theme gate hides any stale square meanwhile, so no
// wrong-theme icon paints even before this line). Boot and the data-theme
// observer call it again (idempotent — only a genuinely stale square is
// re-pointed).
refreshToolbarArt();
new MutationObserver(() => {
  const next = rowTheme();
  if (next === tileTheme) return;
  tileTheme = next;
  refreshToolbarArt();
  rowEls.forEach((el, id) => {
    const it = byId(id);
    if (!it) return;
    const img = el._c[0].querySelector<HTMLImageElement>("img.r-art");
    if (img) img.src = ftRowArtPath(ftArtOf(it.category, it.filename), tileTheme);
  });
}).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
function updateRow(el: RowEl, it: Item) {
  el.classList.toggle("sel", state.selected === it.id || state.picked.has(it.id));
  // Completed rows read quieter than active ones (spec §4.1): the filename
  // steps down to the secondary text ramp — still 7.0:1 light / 5.7:1 dark on
  // the row surface, so it stays comfortably legible.
  el.classList.toggle("done", it.status === "completed");
  // The active-download highlight (the owner's 2026-12-26 report): the
  // transferring row reads at a glance — the accent-tinted ground + the
  // left accent edge (.row.downloading in styles.css). The one state the
  // tint marks is "downloading"; every other state keeps its plain row
  // surface.
  el.classList.toggle("downloading", it.status === "downloading");
  // The cross-block drag (the owner's 2026-12-25 ask): the reorder
  // affordance rides BOTH live blocks — the waiting rows (the queue's own
  // priority, unchanged since the queue-control pack) and the
  // transferring rows (the display order + the two block-crossing
  // drops). Paused, failed and finished rows keep no affordance: they
  // are not part of either block, and a row whose state changed mid-drag
  // loses its own handle on the next authoritative render.
  const reorderable = it.status === "queued" || it.status === "downloading";
  const handle = el.firstElementChild as HTMLElement;
  handle.hidden = !reorderable;
  handle.setAttribute("aria-label", `Reorder ${it.filename} — drag, or use the arrow keys`);
  handle.title = `Reorder ${it.filename} — drag, or use the arrow keys`;
  el.draggable = reorderable;
  (el.children[1] as HTMLElement).title = it.category;
  // Toolbar-refinement Session 02 — the row tile's artwork is now the pack's
  // dimensional glossy PNG family (the supplied Light/Dark transparent
  // exports, 64 px render, never a flat substitute), keyed onto the
  // EXISTING classifier via ftArtOf: the 7 row categories map to their pack
  // counterparts, Documents/Other refine by extension where reliable, and
  // the neutral Other artwork answers everything else. The tile's geometry
  // (34 px box, corner status badge) is untouched — artwork only.
  const art = ftArtOf(it.category, it.filename);
  // The torrent group manager (spec §9): the stack badge marks a multi-file
  // torrent — a group of downloads riding one row.
  const files = it.torrentFileInfo?.filter((f) => f.wanted).length ?? 0;
  // v2.2 correction (Session 11): a video row shows the 16:9 thumbnail
  // tile (.r-thumb) where every other category shows its 28 px artwork —
  // the approved concept's video tile, through the same classifier key.
  const thumb = art === "video";
  (el.children[1] as HTMLElement).classList.toggle("thumb", thumb);
  set(el, 0, `<img class="r-art${thumb ? " r-thumb" : ""}" src="${ftRowArtPath(art, rowTheme())}" alt="" ${thumb ? 'width="52" height="29"' : 'width="34" height="34"'} draggable="false" decoding="async">` + (isGroup(it) ? `<span class="r-badge" title="${files} files — a torrent group">${icon("stack")}</span>` : ""));
  set(el, 1, statusIcon(it));
  set(el, 2, nameLine(it));
  set(el, 3, meta(it));
  updatePct(el, it);
  updateBar(el, it);
  const a = actions(it);
  if (el._k[6] !== a) {
    // A state flip rebuilds the buttons (Pause becomes Resume); hand focus to
    // the same slot so keyboard users never lose it mid-interaction.
    const activeEl = document.activeElement;
    const active = activeEl && el._c[6].contains(activeEl) ? [...el._c[6].children].indexOf(activeEl) : -1;
    el._k[6] = a; el._c[6].innerHTML = a;
    if (active >= 0) (el._c[6].children[active] as HTMLElement).focus();
  }
}
function renderList() {
  // Session 3: the real waiting positions for this render — one map from
  // the authoritative items, read by the Queued #N chip and the Move
  // enablement (never recomputed from the visible order: a filtered view
  // must not renumber the queue).
  qpos = queuePositions(state.items);
  const list = unifiedOrder(visible());
  const nodes: HTMLElement[] = [];
  for (const it of list) {
    let el = rowEls.get(it.id);
    if (!el) { el = makeRow(it.id); rowEls.set(it.id, el); }
    updateRow(el, it);
    nodes.push(el);
  }
  for (const id of rowEls.keys()) if (!byId(id)) rowEls.delete(id);
  const root = $("rows");
  if (root.children.length !== nodes.length || nodes.some((n, i) => root.children[i] !== n)) {
    // A reorder re-inserts row elements, which would drop a focused row
    // action to the body — carry the focus across the move.
    const btn = document.activeElement instanceof HTMLElement && document.activeElement.closest(".r-act, .r-handle") ? document.activeElement : null;
    const rowOf = btn?.closest(".row") as HTMLElement | null;
    root.replaceChildren(...nodes);
    if (rowOf && btn?.classList.contains("r-handle")) (rowOf.querySelector(".r-handle") as HTMLElement | undefined)?.focus();
    else if (rowOf && btn) {
      const slot = [...btn.parentElement!.children].indexOf(btn);
      (rowOf.querySelectorAll(".r-act button")[slot] as HTMLElement | undefined)?.focus();
    }
  }

  $("empty").hidden = list.length > 0;
  if (!list.length) {
    // Purposeful empty states (spec §10, Session 6.2), derived only from the
    // real model: a set query keeps the 5.2 no-results state exactly
    // (DECISIONS #23 — verified and kept, never rebuilt); a truly empty app
    // keeps the onboarding idiom; every other view gets its own concise
    // copy plus one fitting action — New download where adding fills the
    // view, nothing where it would not (nothing failed is good news). The
    // queue group needs no state of its own: it simply does not render
    // while nothing is queued. Same visual language as "No downloads
    // yet" — the same glyph/title/text/actions slots, not a new design.
    const q = state.search.trim();
    // Session 20 (R3, UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §4): once any
    // browser extension is connected the user knows how to handle it from
    // Settings — the empty dashboard's pitch hides. The same `connected`
    // signal the Settings → Browser panel uses (any browser with a
    // lastSeen), folded into the first-run gate exactly as the spec's code:
    // with it, ext is true only for a truly empty app AND no connection.
    const connected = (state.integration?.browsers || []).some((b) => b.lastSeen);
    let title = "No downloads yet";
    let text = "Paste a link, drop one onto this window, or start a download in your browser.";
    let add = true, ext = !q && !state.items.length && !connected;
    if (q) {
      title = "No results";
      text = `No downloads match “${q}”.`;
      add = false; ext = false;
    } else if (state.items.length) {
      // Downloads exist, so this view is empty for a reason; the
      // extension pitch belongs to the first-run state alone.
      ext = false;
      if (state.view === "active") {
        title = "Nothing in progress";
        text = "Anything you start or pause for the moment shows up here while it transfers.";
      } else if (state.view === "later") {
        title = "Nothing for later";
        text = "Downloads you postpone — Download later, or Move to Download later on a row — wait here for the queue.";
      } else if (state.view === "completed") {
        title = "No completed downloads";
        text = "Finished downloads will show up here.";
      } else if (state.view === "failed") {
        title = "No failed downloads";
        text = "If a download goes wrong, it will show up here to retry.";
        add = false;
      } else {
        // The remaining views are the category views.
        title = `No ${state.view} downloads`;
        text = `A download lands here when its file type puts it in ${state.view}.`;
      }
    }
    $("empty-title").textContent = title;
    $("empty-text").textContent = text;
    // The no-results state must be distinguishable from the empty dashboard at
    // a glance, not only by its text (spec §8's dedicated state): a search
    // glyph replaces the download arrow while a query is set.
    $("empty-icon").innerHTML = q ? icon("searchOff") : icon("download");
    // Session 20 (R2): the owner's outline art carries the dashboard-empty
    // state alone; every other state keeps the Session 6.2 tile+glyph.
    const dashboardEmpty = !q && !state.items.length;
    $("empty-art").hidden = !dashboardEmpty;
    $("empty-icon").hidden = dashboardEmpty;
    // The no-results state offers its clear-search action (spec §8); the
    // other states offer New download only where it helps.
    $("empty-actions").hidden = !add;
    $("empty-ext").hidden = !ext;
    $("empty-search-actions").hidden = !q;
  }
  return list;
}

// ---------- inspector ----------
let insKey: string | null = null;
// The details Speed graph's y-scale top (Network graph Session 2): the
// chart.ts policy's state, reset when the panel re-targets — a different
// download (or the same one through a status change) starts a new scale,
// never inherits the previous item's.
let insTop = 0;
// The detail page's address disclosure state (spec §5): hidden by default,
// revealed per session by the Show/Hide control. Reset when the panel
// re-targets a different download (a new item starts concealed).
let insAddrOpen = false;
function renderInspector() {
  const panel = $("inspector");
  const it = byId(state.selected);
  if (!it) { panel.hidden = true; insKey = null; insTop = 0; insAddrOpen = false; insHover = null; insGeom = null; return; }
  panel.hidden = false;
  const key = `${it.id}:${it.status}`;
  const dl = it.status === "downloading";
  if (insKey !== key) {
    insKey = key;
    insTop = 0;
    // Session 3: a re-targeted panel starts with no hover selection and no
    // stale geometry — the fresh canvas carries none of the previous item's
    // inspection state (and its listener set dies with the old element,
    // so no duplicates can accumulate across remounts).
    insHover = null;
    insGeom = null;
    insLabel = "";
    panel.innerHTML = `<div class="ins-scroll">
        <div class="ins-top"><span class="ins-glyph">${icon(cat(it).icon)}</span><div class="ins-head"><div class="ins-title">${esc(it.filename)}</div><div class="ins-meta" id="ins-chips"></div></div><button class="sq-btn" data-ins="close" title="Close (Esc)">${icon("x")}</button></div>
        <div class="ins-sec"><div class="ins-sec-head">Progress<span id="ins-pct"></span></div><div class="ins-bar rbar" id="ins-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"></div><dl class="props" id="ins-stats"></dl></div>
        <div class="ins-sec" id="ins-graph-sec"><div class="ins-sec-head">Speed<span id="ins-peak"></span></div><canvas id="ins-graph" tabindex="0" role="img" aria-label="${INS_ARIA_BASE}"></canvas></div>
        <div class="ins-sec"><div class="ins-sec-head">Details</div><dl class="props" id="ins-props"></dl></div>
      </div>
      <div class="ins-foot" id="ins-foot"></div>`;
    // The fresh canvas gets its hover listeners exactly once per build
    // (Network graph Session 3): the pointer path (move/leave) and the
    // keyboard path (keydown/blur — the focusable canvas above).
    const cv = $("ins-graph") as HTMLCanvasElement;
    cv.addEventListener("pointermove", insPointerMove);
    cv.addEventListener("pointerleave", insPointerLeave);
    cv.addEventListener("keydown", insKeyDown);
    cv.addEventListener("blur", insBlur);
  }
  const finishing = dl && !!it.size && it.downloaded >= it.size;
  const meta = `<span class="st-${it.status}">${finishing ? "Finishing…" : STATUS[it.status]}</span><span class="trunc">from ${esc(host(it.url))}</span>`;
  if ($("ins-chips").innerHTML !== meta) $("ins-chips").innerHTML = meta;

  // The detail page's prominent % (spec §5) — same state coloring as the
  // row's line-1 %; empty when the size is unknown, never invented.
  $("ins-pct").textContent = it.size ? `${Math.floor(pct(it))}%` : "";
  $("ins-pct").className = `ins-pct ${it.status}`;
  // The bar reuses the 3.1 wide-bar treatment (states, sheen/glow while
  // downloading only, indeterminate band, reduced-motion guard) — one bar
  // design across surfaces, not a fork. DOM built once per shape; only the
  // fill width moves afterwards.
  const bar = $("ins-bar");
  const barCls = it.status === "downloading" ? "dl" : it.status === "paused" ? "paused" : it.status === "error" ? "failed" : it.status === "queued" ? "queued" : "done";
  const shape = `${barCls}${it.size ? "" : "-indet"}`;
  if (bar.dataset.shape !== shape) {
    bar.dataset.shape = shape;
    bar.className = `ins-bar rbar ${barCls}${it.size ? "" : " indet"}`;
    bar.innerHTML = "<i></i>";
    bar.setAttribute("aria-label", it.size ? `${it.filename} progress` : `${it.filename} progress unknown`);
  }
  if (it.size) {
    const p = Math.min(100, pct(it));
    (bar.firstElementChild as HTMLElement).style.width = `${p}%`;
    bar.setAttribute("aria-valuenow", String(Math.floor(p)));
  } else bar.removeAttribute("aria-valuenow");
  // The per-connection map rides the same bar as hairline marks (the
  // inspector's "how"): the fill stays one continuous element — the same
  // wide-bar geometry as the rows (VLM S6-1/C1: eight separate part-fills
  // with gaps between them read as a broken/dashed bar on the 4px skin;
  // the segmentation detail belongs in the marks, not in splitting the
  // fill). segBar(null-mode) builds exactly one <i> fill + <b> marks at
  // segment boundaries. The fill's width is segBar's alone — the old
  // `width = ""` reset before it was retired with the flash fix (an
  // unset width on the block-level <i> fills the track; spec §3.4).
  if (it.size && (it.segments || []).length > 1) {
    segBar(bar, null, undefined, pct(it));
    (it.segments || []).slice(1).forEach(([s]) => {
      if (s >= it.size!) return;
      const b = document.createElement("b");
      b.style.left = `${(s / it.size!) * 100}%`;
      bar.appendChild(b);
    });
  }
  const row = (k: string, v: string) => `<dt>${k}</dt><dd><span>${v}</span></dd>`;
  const stats = it.status === "completed"
    ? row("Size", bytes(it.size)) + row("Finished", when(it.completedAt) || "—") + (it.verified ? row("Checksum", "SHA-256 matches") : "")
    : row("Downloaded", it.size ? `${bytes(it.downloaded)} of ${bytes(it.size)}` : bytes(it.downloaded)) +
      (dl && !finishing ? row("Speed", it.speed > 0 ? speed(it.speed) : "Connecting…") + row("Time left", it.speed > 0 && it.size && it.size - it.downloaded > 0 ? dur(eta(it)) : "—") : "") +
      (dl && it.connections ? row("Connections", String(it.connections)) : "");
  if ($("ins-stats").innerHTML !== stats) $("ins-stats").innerHTML = stats;

  // Network graph Session 1 (DECISIONS #84, the scope locked): the
  // details graph charts the SELECTED item's own speed — the compact
  // card's aggregate never leaks in here. The history is aged on read so
  // the window truly advances between events: while the item is paused
  // (or done/errored) nothing is pushed for it and its old samples age
  // out — the section settles to the honest quiet state, never a stale
  // curve and never fabricated zeros. The peak is the highest real
  // sample inside the visible 60 s window (windowPeak: never all-time,
  // never stale — the window itself evicts old samples).
  // Session 2 (the pack's large-chart pass): the draw rides the axes
  // renderer — the window's Samples (stamps and all) + the draw-time now,
  // never the bare numbers — so X is time-mapped over the moving window
  // and the labeled scale rides chart.ts's policy (the gradient fill,
  // the endpoint dot and the peak ring come with it).
  const now = Date.now();
  const hist = pruneSamples(state.speedHist.get(it.id) || [], now);
  const win = windowSamples(hist, now);
  $("ins-graph-sec").hidden = !win.some((s: Sample) => s.v > 0);
  if (!$("ins-graph-sec").hidden) {
    // Network graph Session 3: the selection rides the held sample's own
    // stamp; when that sample ages out of the moving window the selection
    // retires with it (dismissal by aging — never a silent jump onto
    // another sample). Drawn this frame: the crosshair, the highlight and
    // the tooltip all ride the render loop's own canvas redraw.
    const held = insHover;
    if (held && !win.some((s: Sample) => s.t === held.t)) insHover = null;
    areaChart($("ins-graph"), win, { axes: true, now });
    $("ins-peak").textContent = `Peak ${speed(windowPeak(hist, now))}`;
    // The keyboard path's accessible name (diff-guarded — the Peak label
    // and the current speed stay the non-hover truth for every reader).
    insAria(win);
  } else {
    insHover = null;
    insGeom = null;
  }

  // The address disclosure (spec §5, the core 3.2 requirement): the source
  // URL is hidden by default on this detail page; a small control next to
  // Address reveals it. Revealed, it spans the full props width below the
  // label column and wraps at any length (never widens the panel/window);
  // the row scrolls into view so the reveal is actually visible in the
  // panel's scroll area (VLM S6-2: a wrapped URL that lands below the fold
  // read as clipped). The copy button keeps the existing copy path. The
  // New Download dialog's address stays visible — the disclosure is this
  // page only.
  const dir = it.path.replace(/[\\/][^\\/]*$/, "");
  const props = `
    <dt>Location</dt><dd><button type="button" class="link" data-ins="folder" title="${esc(it.path)}">${esc(dir)}</button><button type="button" class="copy" data-ins="copy-path" title="Copy path" aria-label="Copy path">${icon("copy")}</button></dd>
    <dt>Address</dt><dd><button type="button" class="ins-addr-toggle" data-ins="addr" aria-expanded="${insAddrOpen}" aria-controls="ins-addr" title="${insAddrOpen ? "Hide address" : "Show address"}">${icon("chevron")}${insAddrOpen ? "Hide address" : "Show address"}</button><span class="ins-addr" id="ins-addr" ${insAddrOpen ? "" : "hidden"}>${esc(it.url)}</span>${insAddrOpen ? `<button type="button" class="copy" data-ins="copy" title="Copy link" aria-label="Copy link">${icon("copy")}</button>` : ""}</dd>
    <dt>Queue</dt><dd><select class="queue-select" id="ins-queue" aria-label="Download queue" ${it.status === "downloading" || it.status === "completed" ? "disabled" : ""}><option value="">Default</option>${Object.keys(settings().queues || {}).map((q) => `<option value="${esc(q)}"${q === it.queue ? " selected" : ""}>${esc(q)}</option>`).join("")}</select></dd>
    <dt>Resumable</dt><dd><span>${it.resumable ? "Yes" : "No, the server doesn't support it"}</span></dd>
    <dt>Added</dt><dd><span>${new Date(it.addedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}</span></dd>
    ${it.error ? `<dt>Error</dt><dd><span style="color:var(--red)" title="${esc(it.error)}">${esc(it.error)}</span></dd>` : ""}`;
  if ($("ins-props").innerHTML !== props) {
    $("ins-props").innerHTML = props;
    // A reveal that lands below the panel's fold reads as clipped (VLM
    // S6-2/F-final): scroll the whole Address row — INCLUDING the copy
    // button's line below the URL block — into view so the reveal and its
    // copy affordance stay reachable at a glance (the 2026-12-13
    // re-verification measured the copy line's bottom edge 0.125px past
    // the panel fold; scrolling the dd's bottom edge instead of its top
    // covers both lines).
    if (insAddrOpen) {
      const cell = $("ins-addr")?.closest("dd");
      cell?.scrollIntoView({ block: "nearest" });
      const scroller = cell?.closest(".ins-scroll");
      const over = cell && scroller ? cell.getBoundingClientRect().bottom - scroller.getBoundingClientRect().bottom : 0;
      if (over > 0 && scroller) scroller.scrollTop += over;
    }
  }

  const primary = it.status === "completed" ? `<button class="btn primary" data-ins="open">Open</button>`
    : it.status === "error" ? `<button class="btn" data-ins="browser" title="Open the link in your browser, which downloads it with your own session">Download in browser</button><button class="btn primary" data-ins="resume">Retry</button>`
    : isActive(it) ? `<button class="btn" data-ins="pause">Pause</button>`
    : `<button class="btn primary" data-ins="resume">Resume</button>`;
  const foot = `<button class="btn" data-ins="folder">Show in folder</button>${primary}<button class="btn icon" data-ins="more" title="More">${icon("more")}</button>`;
  if ($("ins-foot").innerHTML !== foot) $("ins-foot").innerHTML = foot;
}

// ---------- browser integration ----------
let loadedOnce = false;
async function loadIntegration() {
  const before = state.integration?.lastSeen || 0;
  // Session 20 (R3): the empty dashboard's pitch is gated on no connected
  // browser, so a change in that signal must re-render the empty state —
  // boot resolution included (integration starts null, so a first status
  // carrying a connection flips the gate and re-renders; an unchanged
  // gate re-renders nothing).
  const wasConnected = (state.integration?.browsers || []).some((b) => b.lastSeen);
  try { state.integration = await invoke("integration_status"); } catch { state.integration = null; }
  const now = state.integration;
  // The extension checks in as soon as it is added or reloaded: say so at once.
  if (now?.lastSeen && now.lastSeen > before && (!before || $("dlg-ext").open)) {
    const who = now.browsers.filter((x) => x.lastSeen).sort((x, y) => (y.lastSeen || 0) - (x.lastSeen || 0))[0];
    if ($("dlg-ext").open) $("dlg-ext").close();
    if (loadedOnce) toast(`Connected in ${who?.name || "your browser"}`, "ok");
  }
  loadedOnce = true;
  renderOnboard();
  if ((state.integration?.browsers || []).some((b) => b.lastSeen) !== wasConnected) render();
  if ($("dlg-settings").open) renderBrowserPanel();
}
const installedBrowsers = (): BrowserStatus[] => (state.integration?.browsers || []).filter((b) => b.installed);
// Browser-connect spec §4 B3: the ?store=edge knob fakes the Edge listing
// being live so the new dialog modes are testable headlessly (no real Edge
// here). Real runs read the backend's per-browser availability.
const storeKnob = new URLSearchParams(location.search).get("store");
function storeLive(b: BrowserStatus): boolean {
  if (storeKnob === "edge") return b.id === "edge" || b.id === "firefox";
  if (storeKnob === "all") return b.id !== "chromium";
  return state.integration?.stores?.find(([id, live]) => id === b.id)?.[1] ?? false;
}
function renderOnboard() {
  const card = $("onboard");
  const i = state.integration;
  // v2.2 correction (Session 11): the browser-integration card is a
  // first-run prompt, never a persistent strip over the populated list —
  // it shows only while the library holds no download at all (the empty
  // state's own "Get the browser extension" link and Settings → Browser
  // keep integration discoverable afterwards). Dismissal and the
  // connected-extension rule are unchanged.
  const show = !!i && !i.lastSeen && !state.settings?.onboardingDismissed && installedBrowsers().length > 0 && state.items.length === 0;
  card.hidden = !show;
  if (!show || !i) return;
  // One button, to the one place every browser is served from: Settings →
  // Browser (its Add rows route one-click browsers to their stores and the
  // guided ones to the guide). Naming a browser here instead — "Add to
  // Firefox" — pushed the wrong flow on machines whose browser it wasn't.
  const html = `<span class="ob-icon">${icon("globe")}</span>
    <span class="ob-text"><b>Connect your browser</b>Catch downloads automatically and get a download button on videos</span>
    <span class="ob-actions"><button class="link-btn" data-open-browser-settings>Browser settings</button><button class="sq-btn" data-dismiss title="Dismiss">${icon("x")}</button></span>`;
  // innerHTML never reads back identical, so compare with what we wrote last;
  // rebuilding it on every poll replaced the button mid-click.
  if (card.dataset.html !== html) { card.innerHTML = html; card.dataset.html = html; }
}
// One flow for every entry point: the banner, the empty state, the command
// palette and each browser in Settings → Browser.
const EXT_PAGE: Record<string, string> = { edge: "edge://extensions", brave: "brave://extensions", vivaldi: "vivaldi://extensions", firefox: "about:debugging" };
let guidePoll = 0;
// The dialog's mode is decided by what the machine has (spec §3.4): the
// easiest browser first. storeLive rows are one-click; the guide serves
// the rest. Firefox never shows the guide — AMO is live.
function connectTargets(): { oneClick: BrowserStatus[]; guided: BrowserStatus[] } {
  const rows = installedBrowsers();
  const oneClick = rows.filter((b) => b.id === "firefox" || storeLive(b));
  const guided = rows.filter((b) => b.id !== "firefox" && !storeLive(b));
  return { oneClick, guided };
}
async function openExtensionGuide(browserId?: string) {
  const { oneClick, guided } = connectTargets();
  // A store-live browser goes straight to its store, never the guide;
  // Firefox likewise (its AMO listing is live since 0.3.0).
  const picked = installedBrowsers().find((x) => x.id === browserId);
  if (picked && (storeLive(picked) || picked.id === "firefox")) return openStore(picked.id);
  const dir = await invoke("extension_dir").catch(() => null);
  const path = (dir || "%LOCALAPPDATA%\\SwiftDL\\extension");
  $("ext-path").textContent = path;
  $("ext-path").title = path;
  const focus = picked || guided[0];
  const b = focus ? installedBrowsers().find((x) => x.id === focus.id) : undefined;
  // Step 1's address carries its own copy button (the folder path's
  // idiom): typing chrome://extensions by hand is the fiddliest step.
  const page = EXT_PAGE[focus?.id || ""] || "chrome://extensions";
  $("ext-step1").innerHTML = `Type <span class="guide-url"><code>${page}</code><button type="button" class="sq-btn" data-copy-page="${esc(page)}" title="Copy address">${icon("copy")}</button></span> in the address bar${b ? `, or open it in ${b.name}:` : ""}`;
  const choices = b ? [b] : guided.filter((x) => x.id !== "firefox");
  $("ext-browsers").innerHTML = choices.map((x) => `<button type="button" class="btn sm" data-open-ext="${x.id}"><img class="blogo sm" src="browsers/${x.id}.svg" alt="">Open in ${x.name}</button>`).join("");
  // A picked browser gets its own flow: the guide for it alone, none of the
  // one-click rows riding along (the owner's report — Chrome's dialog carried
  // Firefox's box). The rows lead only the generic entry points (the empty
  // state, the command palette), sorted by ease (Edge before Firefox — every
  // Windows machine has it — then anything else store-live).
  const solo = !!browserId;
  const rank = (x: BrowserStatus) => (x.id === "edge" ? 0 : 1);
  $("ext-rows").innerHTML = !solo && oneClick.length
    ? [...oneClick].sort((a, x) => rank(a) - rank(x)).map((x) => `<div class="ext-row">
      <img class="blogo" src="browsers/${x.id}.svg" alt="" width="28" height="28">
      <div class="sr-text"><b>${x.name}</b><span>${x.id === "edge" ? "One click — Edge installs SwiftDL+ from its own store and asks you to enable it on its next start" : "One click — opens your browser's extension page"}</span></div>
      <button type="button" class="btn sm" data-row-store="${x.id}">Add to ${x.name}</button></div>`).join("")
    : "";
  // Mode copy: guide alone, or rows + guide; the Edge restart hint rides
  // only when Edge is (or will be) offered — never in a picked browser's
  // own flow, where its row isn't shown.
  $("ext-steps").hidden = !solo && oneClick.length > 0 && guided.length === 0;
  $("ext-title").textContent = !solo && oneClick.length ? "Connect your browser" : "Add the browser extension";
  $("ext-sub").textContent = !solo && oneClick.length
    ? "The easiest browsers first — Chrome's manual steps are below if you need them."
    : "The extension came with SwiftDL+. Add it in four steps; this window notices as soon as it connects.";
  $("ext-chrome-note").hidden = oneClick.length === 0;
  // The one-click sentence only makes sense beside the rows it describes.
  $("ext-oneclick-line").hidden = solo;
  $("ext-restart-note").hidden = solo || !(oneClick.some((x) => x.id === "edge") || storeKnob === "edge");
  $("ext-folder-note").hidden = $("ext-saveas-note").hidden = oneClick.length > 0 && guided.length === 0 && !browserId;
  $("ext-wait").textContent = "Waiting for the extension to connect…";
  if (!$("dlg-ext").open) $("dlg-ext").showModal();
  if (b && !oneClick.length) openExtPage(b.id);
  // Check often while the guide is open, so it notices the connection at once.
  clearInterval(guidePoll);
  guidePoll = window.setInterval(() => {
    if (!$("dlg-ext").open) return clearInterval(guidePoll);
    loadIntegration();
  }, 1500);
}
// The address's copy button is rebuilt with step 1 on every open, so it's
// served by delegation on the line that carries it.
$("ext-step1").addEventListener("click", (e) => {
  const b = target(e).closest<HTMLElement>("[data-copy-page]");
  if (b) copy(b.dataset.copyPage!, "Address copied, paste it into the address bar");
});
async function openExtPage(id: string) {
  copy($("ext-path").textContent || "", "Folder path copied, paste it into the picker");
  try { await invoke("open_extensions_page", { browser: id }); }
  catch (e) { toast(esc(String(e)), "err"); }
}
$("ext-browsers").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-open-ext]"); if (b) openExtPage(b.dataset.openExt!); });
$("ext-rows").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-row-store]"); if (b) openStore(b.dataset.rowStore!); });
// Session 10 (ROW-CTA-GUIDE-POLISH-SPEC §2): the guide's corner X — the
// settings-close (v0.9.1) precedent, the same one-liner every composer X
// uses. Esc keeps working natively (method="dialog"), the footer "Done"
// stays, and the connect auto-close in loadIntegration() stays.
$("ext-x").onclick = () => $("dlg-ext").close();
$("ext-copy").innerHTML = icon("copy");
$("ext-copy").onclick = () => copy($("ext-path").textContent || "", "Folder path copied");
$("ext-open").onclick = () => call("open_extension_folder");
// The banner's single button opens Settings → Browser — the panel that
// serves every browser this machine has (one-click rows and the guide).
$("onboard").addEventListener("click", async (e) => {
  if (target(e).closest<HTMLElement>("[data-guide]")) return openExtensionGuide();
  if (target(e).closest<HTMLElement>("[data-open-browser-settings]")) return openSettings("browser");
  if (target(e).closest<HTMLElement>("[data-dismiss]")) {
    await saveSettings({ ...settings(), onboardingDismissed: true });
    renderOnboard();
  }
});
async function openStore(browser: string) {
  await call("open_store", { browser });
  toast(browser === "firefox" ? "Opened Firefox Add-ons. Click “Add to Firefox” there."
    : browser === "edge" ? "Opened the Edge Add-ons page. Click “Get” there; Edge asks you to enable SwiftDL+ on its next start."
    : "Opened the extension page. Click “Add to browser” there.", "ok");
}
function renderBrowserPanel() {
  const i = state.integration;
  if (!i) return;
  const hint = "Click Add next to a browser below";
  const connected = i.browsers.filter((b) => b.lastSeen).sort((a, b) => (b.lastSeen || 0) - (a.lastSeen || 0));
  const logo = (b: BrowserStatus, cls = "") => `<img class="blogo ${cls}" src="browsers/${b.id}.svg" alt="" width="28" height="28">`;
  $("ext-status").innerHTML = connected.length
    ? `${logo(connected[0])}<div class="sr-text"><b>Connected in ${connected.map((b) => b.name).join(", ").replace(/, ([^,]*)$/, " and $1")}</b><span>Last active ${when(connected[0].lastSeen).toLowerCase()}</span></div>`
    : `<div class="sr-text"><b>Not connected yet</b><span>${hint}</span></div>`;
  const rank = (b: BrowserStatus) => (b.lastSeen ? 2 : b.installed ? 1 : 0);
  $("browser-list").innerHTML = [...i.browsers].sort((a, b) => rank(b) - rank(a)).map((b) => {
    const sub = b.lastSeen ? `Connected · last active ${when(b.lastSeen).toLowerCase()}`
      : !b.installed ? "Not installed"
      : storeLive(b) ? (b.id === "edge" ? "Installed · asks to enable SwiftDL+ on next start" : "Installed · one click from its store")
      : b.autoOffer ? "Installed · asks to enable once its store listing is live"
      : "Installed · the guide below loads it by hand";
    return `<div class="set-row">
      ${logo(b, b.installed || b.lastSeen ? "" : "off")}
      <div class="sr-text"><b>${b.name}</b><span>${sub}</span></div>
      ${!b.lastSeen && b.installed ? `<button type="button" class="btn sm" data-add="${b.id}">Add to ${b.name}</button>` : ""}</div>`;
  }).join("");
  $("ext-saveas").hidden = !connected.length;
  // The automatic offer only serves browsers whose store can resolve it
  // (Edge Add-ons now, Chrome/Brave once a listing ever exists).
  ($("set-offer").closest(".set-group") as HTMLElement).hidden = !i.browsers.some((b) => b.autoOffer && storeLive(b));
}
$("set-log").onclick = () => call("open_log");
// Session 25 §2: the About panel's fork button — one click opens this fork's
// GitHub page through the same open_url command the update banner's "Open
// release page" uses (the opener plugin, the default browser). The URL is
// the canonical one update.rs already points every check at; nothing else
// in the panel changes.
const FORK_URL = "https://github.com/assadigit/swiftdl";
$("set-fork").onclick = () => { invoke("open_url", { url: FORK_URL }).catch(() => {}); };
$("browser-list").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-add]"); if (b) openExtensionGuide(b.dataset.add); });

// Session 10.2 (perf, measured): render() is a pure function of state, so
// while the window is hidden (minimized, tray-resident — closeToTray keeps
// the app running with no visible window) the DOM/canvas work it does every
// backend tick is pure waste: measured on the mock, mutations continue at
// ~12/s in a hidden tab while the engine already suspends frame production
// (rAF 121/2 s visible → ~0 hidden). The gate skips the repaint and paints
// once the moment the window returns (visibilitychange, belt-and-braces the
// existing focus path for platforms that deliver focus before visibility).
// State, events, toasts, dialogs, sounds and notifications are untouched —
// only the invisible repaint is deferred.
let hiddenDirty = false;
function render() {
  if (document.hidden) { hiddenDirty = true; return; }
  if (state.selected != null && !byId(state.selected)) state.selected = null;
  // A selected row filtered out of the current search leaves an orphaned
  // detail panel beside a list that no longer contains it — drop the
  // selection instead (it comes back with a cleared search; re-selecting
  // is one click, and the panel's own Close path also runs this).
  if (state.selected != null && !visible().some((i) => i.id === state.selected)) state.selected = null;
  for (const id of [...state.picked]) if (!byId(id)) state.picked.delete(id);
  const list = renderList();
  renderNav();
  renderQueueMeta();
  renderHeader(list);
  renderQueue();
  renderInspector();
}

// ---------- toasts ----------
type ToastKind = "info" | "ok" | "err" | "dl";
function toast(msg: string, kind: ToastKind = "info") {
  const el = document.createElement("div");
  el.className = "toast";
  const ic = kind === "ok" ? "check" : kind === "err" ? "alert" : kind === "dl" ? "download" : "info";
  el.innerHTML = `<span class="t-ic ${kind}">${icon(ic)}</span><span>${msg}</span>`;
  $("toasts").append(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 200); }, 2800);
  while ($("toasts").children.length > 3) $("toasts").firstElementChild?.remove();
}
/** invoke(), with any error shown as a toast. */
async function call<K extends keyof Commands>(cmd: K, ...args: Commands[K][0] extends void ? [] : [Commands[K][0]]): Promise<Commands[K][1]> {
  try { return await invoke(cmd, ...args); } catch (e) { toast(esc(String(e)), "err"); throw e; }
}

// ---------- actions ----------
const resume = (ids: number[]) => { if (ids.length) call("resume", { ids }); };
const restart = (ids: number[]) => { if (ids.length) call("restart", { ids }); };
const pause = (ids: number[]) => { if (ids.length) call("pause", { ids }); };
const copy = (text: string, msg: string) => navigator.clipboard.writeText(text).then(() => toast(msg, "ok"));
function toggle(it: Item | null | undefined) {
  if (!it || it.status === "completed") return;
  if (isActive(it)) pause([it.id]); else resume([it.id]);
}
function askDelete(it: Item | null | undefined) {
  if (!it) return;
  const dlg = $("dlg-delete");
  const live = it.status !== "completed";
  $("del-title").textContent = live ? "Cancel this download?" : "Remove from list?";
  $("del-text").textContent = live ? `“${it.filename}” will stop and its partial data will be deleted.` : `“${it.filename}” will be removed from SwiftDL+.`;
  $("del-ok").textContent = live ? "Cancel download" : "Remove";
  $("del-files").checked = false;
  $("del-files-row").hidden = live;
  dlg.returnValue = "";
  dlg.onclose = () => {
    if (dlg.returnValue !== "ok") return;
    call("remove", { ids: [it.id], deleteFiles: $("del-files").checked });
    toast(live ? "Download cancelled" : "Removed from list", "ok");
  };
  dlg.showModal();
}
// The downloads marked with Ctrl/Shift+click, or just the selected one.
const chosen = (): Item[] => {
  const ids = new Set(state.picked);
  if (state.selected != null) ids.add(state.selected);
  return state.items.filter((i) => ids.has(i.id));
};
function askDeleteMany(items: Item[]) {
  if (items.length < 2) return askDelete(items[0]);
  const dlg = $("dlg-delete");
  const live = items.filter((i) => i.status !== "completed").length;
  $("del-title").textContent = `Remove ${items.length} downloads?`;
  $("del-text").textContent = live ? `${live} still running or waiting will stop and their partial data will be deleted. The rest will be removed from SwiftDL+.` : `${items.length} downloads will be removed from SwiftDL+.`;
  $("del-ok").textContent = `Remove ${items.length}`;
  $("del-files").checked = false;
  $("del-files-row").hidden = live === items.length;
  dlg.returnValue = "";
  dlg.onclose = () => {
    if (dlg.returnValue !== "ok") return;
    call("remove", { ids: items.map((i) => i.id), deleteFiles: $("del-files").checked });
    state.picked.clear();
    toast(`Removed ${items.length} downloads`, "ok");
  };
  dlg.showModal();
}
// Session 14 (the owner's ask, the c.png rectangle): Clear list — one
// confirm that removes every completed download from the list in a single
// remove call (all categories, whichever view is open — the owner's
// chosen scope). The dialog states the default plainly — the files stay
// on disk — and the "Also delete the file from disk" checkbox stays
// available for the destructive pass, unchecked by default, the same
// affordance askDeleteMany gives a completed selection. Selection state
// pointing at removed rows is cleared with them so nothing dangles.
function askClearCompleted(items: Item[]) {
  if (!items.length) return;
  // The owner's 2026-12-25 ask (spec §14): Clear list clears the
  // completed set with NO dialog by default — the same single remove
  // call (files stay on disk), the same selection cleanup, the same
  // toast. The Settings toggle brings the confirm back.
  if (!settings().confirmClearCompleted) {
    call("remove", { ids: items.map((i) => i.id), deleteFiles: false });
    for (const i of items) state.picked.delete(i.id);
    if (state.selected != null && items.some((i) => i.id === state.selected)) state.selected = null;
    toast(`Cleared ${items.length} completed download${items.length === 1 ? "" : "s"}`, "ok");
    return;
  }
  const dlg = $("dlg-delete");
  const n = items.length;
  $("del-title").textContent = `Clear ${n} completed download${n === 1 ? "" : "s"}?`;
  $("del-text").textContent = `${n} completed download${n === 1 ? "" : "s"} will be removed from the list. The files stay on disk.`;
  $("del-ok").textContent = `Clear ${n}`;
  $("del-files").checked = false;
  $("del-files-row").hidden = false;
  dlg.returnValue = "";
  dlg.onclose = () => {
    if (dlg.returnValue !== "ok") return;
    call("remove", { ids: items.map((i) => i.id), deleteFiles: $("del-files").checked });
    for (const i of items) state.picked.delete(i.id);
    if (state.selected != null && items.some((i) => i.id === state.selected)) state.selected = null;
    toast(`Cleared ${n} completed download${n === 1 ? "" : "s"}`, "ok");
  };
  dlg.showModal();
}
function manyMenu(items: Item[], x: number, y: number) {
  const ids = items.map((i) => i.id);
  // The 2.2 state matrix, extended to the menu (spec §11: never expose an
  // action the state cannot run): Pause needs something active to pause,
  // Resume something halted (paused or failed) to resume.
  const anyActive = items.some(isActive);
  const anyHalted = items.some((i) => i.status === "paused" || i.status === "error");
  // Session 8 (spec §4): the bulk postpone rides the same command, where
  // any selected download is eligible for it.
  const anyLaterable = items.some(laterable);
  showMenu(x, y, [
    { title: `${items.length} downloads selected` },
    { icon: "pause", label: `Pause ${items.length}`, enabled: anyActive, run: () => pause(ids) },
    { icon: "play", label: `Resume ${items.length}`, enabled: anyHalted, run: () => resume(ids) },
    { icon: "clock", label: `Move ${items.length} to Download later`, enabled: anyLaterable, run: () => moveLater(ids) },
    "-",
    { icon: "trash", label: `Remove ${items.length}…`, danger: true, run: () => askDeleteMany(items) },
  ]);
}
function act(name: string, it: Item | null | undefined, anchor?: HTMLElement) {
  if (!it) return;
  switch (name) {
    case "open": return void call("open_file", { id: it.id });
    case "folder": return void call("open_folder", { id: it.id });
    case "pause": return pause([it.id]);
    case "resume": return resume([it.id]);
    case "later": return moveLater([it.id]);
    // The inline-buttons spec's Start now (the owner's table): a waiting
    // download rides the app's own expedite command (Download next — front
    // of the queue, so the scheduler starts it at the next dispatch); a
    // basket download rides the ordinary resume (back to waiting in place,
    // then the scheduler decides by the real ceiling). Two honest single-
    // item paths — never a hold or window bypass.
    case "startnow": return void (it.status === "queued" ? downloadNext(it) : resume([it.id]));
    case "browser": return void call("open_in_browser", { url: it.url });
    case "copy": return void copy(it.url, "Link copied");
    case "copy-path": return void copy(it.path, "Path copied");
    case "delete": return askDelete(it);
    case "more": { const r = anchor!.getBoundingClientRect(); return itemMenu(it, r.right - 220, r.top - 8, true, anchor); }
  }
}function select(id: number | null, scroll = true) {
  state.selected = id;
  render();
  if (scroll && id != null) rowEls.get(id)?.scrollIntoView({ block: "nearest" });
}
function move(d: number) {
  const ids = orderIds();
  if (!ids.length) return;
  const i = state.selected == null ? -1 : ids.indexOf(state.selected);
  select(ids[i < 0 ? (d > 0 ? 0 : ids.length - 1) : Math.max(0, Math.min(ids.length - 1, i + d))]);
}

// ---------- menus ----------
interface MenuEntry { label: string; icon?: string; art?: TbArt; keys?: string[]; enabled?: boolean; danger?: boolean; checked?: boolean; dot?: string; run: () => void }
type MenuLine = MenuEntry | "-" | { title: string };
// The open menu owns the keyboard (spec §11: menus must work for mouse,
// keyboard and touch): it takes focus on open, Esc closes it and hands focus
// back to what opened it, and the arrows/Home/End walk its entries. The
// row slot's buttons reach it through act("more") and keep their own tab-
// stop path. The inline-buttons rework: while a menu is open with its
// invoker inside a row's action slot, that row carries .menu-open — the
// one state that keeps the buttons visible without hover or focus (the
// owner's rule: the More menu must not blank the buttons that opened it).
let menuInvoker: HTMLElement | null = null;
let menuRow: HTMLElement | null = null;
function closeMenu() {
  const menu = $("menu");
  if (menu.hidden) return;
  menu.hidden = true;
  delete menu.dataset.variant;
  const inv = menuInvoker;
  menuInvoker = null;
  inv?.removeAttribute("aria-expanded");
  if (menuRow) { menuRow.classList.remove("menu-open"); menuRow = null; }
  if (inv && inv.isConnected) inv.focus();
}
function menuKey(k: string) {
  const bs = [...$("menu").querySelectorAll<HTMLButtonElement>("button:not([disabled])")];
  if (!bs.length) return;
  const i = bs.indexOf(document.activeElement as HTMLButtonElement);
  const n = k === "Home" ? 0 : k === "End" ? bs.length - 1 : i < 0 ? (k === "ArrowDown" ? 0 : bs.length - 1) : (i + (k === "ArrowDown" ? 1 : -1) + bs.length) % bs.length;
  bs[n].focus();
}
function showMenu(x: number, y: number, entries: MenuLine[], above = false, invoker?: HTMLElement, variant = "", centerX: number | null = null) {
  const menu = $("menu");
  // v2.2 correction (Session 11): a named variant lets one menu — the After
  // Downloads popover — carry the concept's larger popover geometry (the
  // title, the option rows, the selected-row tint) without touching the
  // compact menus everywhere else. closeMenu clears it.
  menu.dataset.variant = variant;
  const artSize = variant === "power" ? 28 : 15;
  if (variant === "power" && invoker) invoker.setAttribute("aria-expanded", "true");
  menu.innerHTML = entries.map((e, i) => e === "-" ? `<div class="msep"></div>` : "title" in e ? `<div class="mtitle">${e.title}</div>` :
    `<button data-i="${i}" class="${e.danger ? "danger" : ""}" ${e.enabled === false ? "disabled" : ""}>${e.art ? `<img class="m-art" src="${toolbarArtPath(e.art, rowTheme())}" alt="" width="${artSize}" height="${artSize}" draggable="false" decoding="async">` : e.icon ? icon(e.icon) : e.dot ? `<span class="ni-dot" style="background:${e.dot};margin:0 3px"></span>` : ""}<span>${e.label}</span>${e.checked ? `<span class="mcheck">${icon("check")}</span>` : e.keys ? `<span class="mh">${e.keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span>` : ""}</button>`).join("");
  menu.onclick = (ev) => { const b = target(ev).closest<HTMLElement>("button[data-i]"); if (b) { closeMenu(); (entries[Number(b.dataset.i)] as MenuEntry).run(); } };
  menu.hidden = false;
  // Layout boxes (offsetWidth/Height), not the transformed rect: the pop-in
  // animation scales the rect for its first 100 ms and would mis-center.
  const mw = menu.offsetWidth, mh = menu.offsetHeight;
  if (above) y = y - mh;
  // A centered popover (the After Downloads variant) hangs its middle on
  // the anchor's center, then clamps inside the window like every menu.
  if (centerX != null) x = centerX - mw / 2;
  menu.style.left = `${Math.max(8, Math.min(x, innerWidth - mw - 8))}px`;
  menu.style.top = `${Math.max(8, Math.min(y, innerHeight - mh - 8))}px`;
  menuInvoker = invoker ?? null;
  // A menu opened from inside a row keeps that row's buttons visible for
  // as long as it stays open (the .menu-open class, cleared in closeMenu).
  if (menuRow) { menuRow.classList.remove("menu-open"); menuRow = null; }
  menuRow = invoker?.closest<HTMLElement>(".row") ?? null;
  if (menuRow && invoker?.closest(".r-act")) menuRow.classList.add("menu-open");
  [...menu.querySelectorAll<HTMLButtonElement>("button:not([disabled])")][0]?.focus();
}
async function downloadNext(it: Item) {
  const ok = await invoke("download_next", { id: it.id }).catch(() => false);
  toast(ok ? "Will download next" : "It's not waiting in the queue", ok ? "ok" : undefined);
}
// ---------- Session 3 (queue-control pack, spec §4.3): reordering ----------
// Every mode — drag-and-drop, the menu's Move up / Move down, the drag
// handle's arrow keys — resolves to ONE scheduler command, reorder_queue,
// with Download next (move to front) keeping its own retained command.
// The backend is the authority: it moves the item, persists the order and
// pushes the next items event, and this UI only computes the target
// position from the authoritative array (stepPosition / dropPosition in
// util.ts) — so no display arrangement (view filter, search, the unified
// block order itself) can ever leak into the execution priority.
// The cross-block drag (the owner's 2026-12-25 ask) adds three siblings
// beside reorder_queue — the park (a transferring download dropped into
// the waiting block: it pauses like a pause, its partial data kept, and
// lands in the waiting line at the dropped position), the promote (a
// waiting download dropped into the running block: Start now's truth,
// the max-concurrent ceiling respected — a full ceiling leaves it "will
// download next") and the running-block display reorder (concurrent
// transfers keep transferring) — with the same one-authority shape.
async function moveTo(it: Item, pos: number | null, silent = false) {
  if (pos === null) return; // not waiting, or already at the edge — nothing to ask
  try {
    const landed = await invoke("reorder_queue", { id: it.id, pos });
    if (!silent) { toast(`Moved to Queued #${landed + 1}`, "ok"); announceMove(it, landed + 1, state.items.filter((i) => i.status === "queued").length); }
  } catch (e) {
    // The refusal is the race answer: the item stopped waiting (it started
    // while the drag or the menu was open) — the queue kept its order.
    toast(esc(String(e)), "err");
  }
}
const moveBy = (it: Item, delta: 1 | -1) => moveTo(it, stepPosition(state.items, it.id, delta));
// The cross-block siblings: the display move rides reorder_active; the
// two block-crossing drops ride park_to_queue / promote_to_active. Each
// computes its target from the authoritative array through the pure
// helpers in util.ts, and the backend's refusal is the race answer.
async function moveActive(it: Item, pos: number | null, silent = false) {
  if (pos === null) return;
  try {
    const landed = await invoke("reorder_active", { id: it.id, pos });
    if (!silent) { toast("Moved — the transfer keeps running", "ok"); announceMove(it, landed + 1, state.items.filter((i) => i.status === "downloading").length); }
  } catch (e) { toast(esc(String(e)), "err"); }
}
const moveActiveBy = (it: Item, delta: 1 | -1) => moveActive(it, activeStepPosition(state.items, it.id, delta));
async function parkToQueue(it: Item, pos: number | null) {
  if (pos === null) return;
  try {
    const landed = await invoke("park_to_queue", { id: it.id, pos });
    toast(`Moved to Queued #${landed + 1} — the transfer pauses, progress kept`, "ok");
    announceMove(it, landed + 1, state.items.filter((i) => i.status === "queued").length);
  } catch (e) { toast(esc(String(e)), "err"); }
}
async function promoteToActive(it: Item, pos: number | null) {
  if (pos === null) return;
  try {
    const started = await invoke("promote_to_active", { id: it.id, pos });
    toast(started ? `Started ${it.filename}` : `${it.filename} will download next`, started ? "dl" : "ok");
  } catch (e) { toast(esc(String(e)), "err"); }
}
// One polite live region announces every completed move — the drag, Alt +
// arrows, the grip's arrows, the menu's Move up/Move down: the row, its
// landed position and its block's size, once per move.
function announceMove(it: Item, oneBased: number, of: number) {
  $("row-live").textContent = `${it.filename} moved to position ${oneBased} of ${of}`;
}
// The drag wire: a waiting OR transferring row can start a drag (updateRow
// clears the flag with the state); the drop target must be a row of the
// same two live blocks — paused, failed and finished rows are not drop
// targets. The custom MIME type keeps the app's own dragged-URL overlay
// out of it, and every drag state is cleared in endDrag — on drop, on
// dragend (cancel) and on the render that follows a backend push.
// `dragStatus` remembers which block the drag started in: the INTENT the
// drop resolves against, so a download that changed state mid-drag falls
// to the honest race answer (never, say, parking a download that started
// on its own after the drag began).
let dragStatus: "queued" | "downloading" | null = null;
function endDrag() {
  dragId = null;
  dragStatus = null;
  hideDragLabel();
  for (const el of $("rows").querySelectorAll(".dragging, .drop-above, .drop-below")) el.classList.remove("dragging", "drop-above", "drop-below");
}
// The semantic label (the owner's rule: a cross-block drop announces
// itself, so a status change is never a surprise): a small pill pinned
// above the insertion edge — "Move to queue — pauses download" when a
// transferring row is dragged into the waiting block, "Start now" when a
// waiting row is dragged into the running one. Within one block the
// green insertion line alone stays (the v0.12.0 language). Position-only
// and never animating: reduced motion changes nothing about it.
let dragLabel: HTMLElement | null = null;
function showDragLabel(anchor: HTMLElement, dragged: Item, anchorIt: Item) {
  const intoQueue = dragged.status === "downloading" && anchorIt.status === "queued";
  const intoActive = dragged.status === "queued" && anchorIt.status === "downloading";
  if (!intoQueue && !intoActive) return hideDragLabel();
  if (!dragLabel) { dragLabel = document.createElement("div"); dragLabel.id = "drag-label"; dragLabel.setAttribute("aria-hidden", "true"); document.body.append(dragLabel); }
  dragLabel.textContent = intoQueue ? "Move to queue — pauses download" : "Start now";
  const r = anchor.getBoundingClientRect();
  dragLabel.style.left = `${Math.max(6, Math.min(r.left + 10, innerWidth - dragLabel.offsetWidth - 6))}px`;
  dragLabel.style.top = `${Math.max(6, r.top - dragLabel.offsetHeight - 6)}px`;
}
function hideDragLabel() { dragLabel?.remove(); dragLabel = null; }
$("rows").addEventListener("dragstart", (e) => {
  const r = target(e).closest<HTMLElement>(".row");
  const it = r ? byId(Number(r.dataset.id)) : undefined;
  if (!r || !it || (it.status !== "queued" && it.status !== "downloading") || !e.dataTransfer) { e.preventDefault(); return; } // the two live blocks only
  dragId = it.id;
  dragStatus = it.status;
  e.dataTransfer.setData(DRAG_MIME, String(it.id));
  e.dataTransfer.effectAllowed = "move";
  r.classList.add("dragging");
});
$("rows").addEventListener("dragover", (e) => {
  if (dragId === null || !e.dataTransfer) return;
  for (const el of $("rows").querySelectorAll(".drop-above, .drop-below")) el.classList.remove("drop-above", "drop-below");
  const r = target(e).closest<HTMLElement>(".row");
  const it = r ? byId(Number(r.dataset.id)) : undefined;
  if (!r || !it || (it.status !== "queued" && it.status !== "downloading")) { e.dataTransfer.dropEffect = "none"; hideDragLabel(); return; } // the two live blocks only
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  const rect = r.getBoundingClientRect();
  r.classList.add(e.clientY > rect.top + rect.height / 2 ? "drop-below" : "drop-above");
  const dragged = byId(dragId);
  if (dragged) showDragLabel(r, dragged, it);
});
$("rows").addEventListener("drop", async (e) => {
  if (dragId === null) return;
  e.preventDefault();
  const r = target(e).closest<HTMLElement>(".row");
  const below = r?.classList.contains("drop-below") ?? false;
  const dragged = byId(dragId);
  const anchor = r ? byId(Number(r.dataset.id)) : undefined;
  const intent = dragStatus;
  endDrag();
  // A drop outside the live blocks — or on the row itself — is a no-op.
  if (!r || !dragged || !anchor || intent === null || dragged.id === anchor.id) return;
  // The four resolutions, by the drag's own origin block and the anchor's
  // live state: the authoritative array decides, and a state that changed
  // mid-drag falls to the command's own refusal with an honest toast.
  if (intent === "queued") {
    // The race guard (model doc §6): a waiting row that started mid-drag
    // has nothing to reorder or promote — the order it would have written
    // never happens.
    if (dragged.status !== "queued") { toast(`${dragged.filename} started downloading — order kept`, "err"); return; }
    if (anchor.status === "queued") return void moveTo(dragged, dropPosition(state.items, dragged.id, anchor.id, below));
    if (anchor.status === "downloading") return void promoteToActive(dragged, promotePosition(state.items, dragged.id, anchor.id, below));
    return;
  }
  if (dragged.status !== "downloading") { toast(`${dragged.filename} is no longer transferring — order kept`, "err"); return; }
  if (anchor.status === "downloading") return void moveActive(dragged, activeDropPosition(state.items, dragged.id, anchor.id, below));
  if (anchor.status === "queued") return void parkToQueue(dragged, parkPosition(state.items, dragged.id, anchor.id, below));
});
$("rows").addEventListener("dragend", endDrag);
// A link that expired: copy the fresh one, then this carries on where it stopped.
async function replaceLink(it: Item) {
  const url = await readClip();
  if (!url) return toast("Copy the new link first, then choose this again");
  try { await invoke("set_url", { id: it.id, url }); toast("Link replaced, resuming", "ok"); }
  catch (e) { toast(esc(String(e)), "err"); }
}
function itemMenu(it: Item, x: number, y: number, above = false, invoker?: HTMLElement) {
  showMenu(x, y, [
    { icon: "open", label: "Open", keys: ["Enter"], enabled: it.status === "completed", run: () => act("open", it) },
    { icon: "folder", label: "Show in folder", keys: ["O"], run: () => act("folder", it) },
    // §11's View details: the inspector is the detail surface (Session 3.2);
    // selecting the row shows it — the same path a plain click on the row takes.
    { icon: "info", label: "View details", run: () => select(it.id) },
    // The torrent group manager (spec §9): the modal's menu path.
    { icon: "stack", label: "Manage files", enabled: isGroup(it), run: () => openTorrentModal(it) },
    "-",
    isActive(it) ? { icon: "pause", label: "Pause", keys: ["Space"], run: () => pause([it.id]) }
      : { icon: it.status === "error" ? "retry" : "play", label: it.status === "error" ? "Retry" : "Resume", keys: ["Space"], enabled: it.status !== "completed", run: () => resume([it.id]) },
    // Session 8 (spec §4): the deliberate postpone — eligible exactly
    // where the row pill offers it, so the two surfaces never disagree.
    { icon: "clock", label: "Move to Download later", enabled: laterable(it), run: () => moveLater([it.id]) },
    { icon: "retry", label: "Start over", enabled: it.status === "error" && !it.format && !it.torrentFiles, run: () => restart([it.id]) },
    // Session 3 (spec §4.3) + the cross-block rework: Move up / Move down
    // ride the same command drag-and-drop resolves to within the row's
    // OWN block — reorder_queue for waiting rows (the real priority),
    // reorder_active for transferring rows (display order, the transfer
    // keeps running) — and Download next stays the retained move-to-front
    // (waiting rows only). The enablement reads the real waiting
    // positions (qpos) or the running block's size, so the entries grey
    // out at the block's edges.
    { icon: "chevUp", label: "Move up", enabled: it.status === "queued" ? queuePos(it) > 1 : it.status === "downloading" && state.items.filter((i) => i.status === "downloading").length > 1, run: () => (it.status === "downloading" ? moveActiveBy(it, -1) : moveBy(it, -1)) },
    { icon: "chevDown", label: "Move down", enabled: it.status === "queued" ? queuePos(it) < state.items.filter((i) => i.status === "queued").length : it.status === "downloading" && state.items.filter((i) => i.status === "downloading").length > 1, run: () => (it.status === "downloading" ? moveActiveBy(it, 1) : moveBy(it, 1)) },
    { icon: "play", label: "Download next", enabled: it.status === "queued", run: () => downloadNext(it) },
    { icon: "open", label: "Download in browser", enabled: it.status === "error", run: () => act("browser", it) },
    { icon: "link", label: "Replace link from clipboard", enabled: it.status === "error" || it.status === "paused", run: () => replaceLink(it) },
    { icon: "link", label: "Copy link", keys: ["C"], run: () => act("copy", it) },
    "-",
    { icon: "trash", label: it.status === "completed" ? "Remove…" : "Cancel download…", keys: ["Del"], danger: true, run: () => askDelete(it) },
  ], above, invoker);
}
document.addEventListener("mousedown", (e) => { if (!target(e).closest<HTMLElement>("#menu") && !target(e).closest<HTMLElement>("#limit-btn") && !target(e).closest<HTMLElement>("[data-ins=more]")) { $("menu").hidden = true; menuInvoker = null; if (menuRow) { menuRow.classList.remove("menu-open"); menuRow = null; } } });
document.addEventListener("contextmenu", (e) => { if (!target(e).closest<HTMLElement>("input, textarea")) e.preventDefault(); });


// ---------- the torrent files modal (spec §10) ----------
// One dialog for a multi-file torrent: what the magnet is downloading,
// per-file priority Low / Normal / High, the drag order and the cap.
// The tiers are FINISHING ORDER, never a bandwidth percentage — the
// honest hint line below says so in plain words.
let tfId: number | null = null;
let tfRows: HTMLDivElement[] = [];
// §5.1's stability leg: while a gesture is live, tfBuild's
// replaceChildren never fires — a rebuild mid-drag would drop the
// dragged row's source element (the drop then lands on a dead node).
// Live updates keep the in-place tfUpdate path; the rebuild defers
// until the drop or the dragend settles it.
let tfDragging = false;
// The deferred rebuild's marker: set when tfBuild was suppressed
// mid-gesture, consumed when the gesture settles.
let tfPendingBuild = false;
// §5.1's settle path: the drag's own end (drop/dragend) clears the
// gesture state; a rebuild deferred mid-gesture runs here, outside it.
function tfSettle() {
  tfDragging = false;
  if (tfPendingBuild) { tfPendingBuild = false; tfBuild(); }
}
const isGroup = (it: Item) => (it.torrentFileInfo?.length ?? 0) > 1;
const tfItem = (): Item | undefined => (tfId == null ? undefined : byId(tfId));

function tfApply(order: number[] | null, priorities: number[], cap: number | null) {
  if (tfId == null) return;
  // The write carries the FULL permutation the manager's validation
  // demands (the order must list every file exactly once) — the moved
  // wanted files in their new order, then every manifest index the
  // partial view order doesn't name (the unwanted files, manifest
  // order). The engine's TorrentLayout.order is itself "a permutation
  // of the WANTED files' positions" and filters to wanted before use,
  // so the pad is invisible to the window math — but without it the
  // modal's write was REJECTED for any torrent with unchecked files
  // (the v0.13.12 lane's measured move was the local re-append; the
  // toast was the only trace). Found by the sort lane's write-count
  // QA, fixed at the write boundary. Null order = "no order write"
  // (the engine keeps whatever it had — the manager's Option, the
  // untouched torrent's natural default).
  const it = tfItem();
  const manifest = it?.torrentFileInfo;
  const full = order == null ? null : order.slice();
  if (full && manifest) for (let i = 0; i < manifest.length; i++) if (!full.includes(i)) full.push(i);
  call("set_torrent_files", { id: tfId, order: full, priorities, cap }).catch((e) => toast(esc(String(e)), "err"));
}
function readTiers(): number[] {
  const it = tfItem();
  if (!it || !it.torrentFileInfo) return [];
  const tiers: number[] = it.torrentFileInfo.map((_, i) => it.torrentFilePriority?.[i] ?? 0);
  for (const el of tfRows) {
    const i = Number(el.dataset.i);
    const selEl = el.querySelector(".tf-tier") as HTMLSelectElement | null;
    if (selEl) tiers[i] = Number(selEl.value);
  }
  return tiers;
}
// §3 of the owner's second report: "Files at a time" is RETIRED from the
// modal, but the set_torrent_files write KEEPS its cap parameter — the
// item's CURRENT cap rides through on every write, so a reorder or tier
// change never silently resets it (null = no per-torrent cap, exactly
// the no-op the engine treats it as).
const capVal = (): number | null => tfItem()?.torrentParallel ?? null;
function tfOrder(it: Item): number[] {
  const manifest = it.torrentFileInfo!;
  const order = (it.torrentFileOrder?.length ? it.torrentFileOrder.slice() : manifest.map((_, i) => i)).filter((i) => manifest[i]?.wanted);
  for (let i = 0; i < manifest.length; i++) if (manifest[i].wanted && !order.includes(i)) order.push(i);
  return order;
}

// ---------- the modal's sort lane (§6 — THE SORT IS A VIEW) ----------
// The sort state is UI-LOCAL and NEVER written to the engine: the
// engine's order stays THE authority for downloads, a sort click only
// re-renders the view (set_torrent_files is never fired by sorting).
// The DEFAULT view (tfSort null) is the engine order — except a torrent
// whose engine order is UNTOUCHED (no explicit order ever written):
// there the view is the natural filename order, the owner's "the system
// intelligently sorts based on the file name conventions" for fresh
// torrents. The moment a drag writes the engine order, the engine order
// IS the default view — one authority, one smart default, nothing
// applied silently.
let tfSort: { col: "name" | "size"; dir: 1 | -1 } | null = null;

// The view order: the engine order seen through tfSort (or the natural
// filename default for an untouched torrent). Pure — never a write.
function tfView(it: Item): number[] {
  const order = tfOrder(it);
  const manifest = it.torrentFileInfo!;
  const untouched = !it.torrentFileOrder?.length;
  if (!tfSort && !untouched) return order;
  const byName = (a: number, b: number) => compareFiles(manifest[a].path, manifest[b].path);
  if (!tfSort) return order.slice().sort(byName); // the untouched default: natural filename order
  const cmp = tfSort.col === "name" ? byName : (a: number, b: number) => manifest[a].size - manifest[b].size;
  return order.slice().sort((a, b) => cmp(a, b) * tfSort!.dir); // ties ride the stable engine order
}

// The header's three-state handles (↑ / ↓ / off), the engaged column's
// accent, the aria-sort cells and the reset chip — kept in step here so
// every path (open, sort click, reset, live rebuild) shows the same state.
function tfSyncSortUI() {
  const nameBtn = $("tf-sort-name") as HTMLButtonElement;
  const sizeBtn = $("tf-sort-size") as HTMLButtonElement;
  const reset = $("tf-sort-reset") as HTMLElement;
  for (const [btn, cell, col] of [[nameBtn, "tf-cols-files", "name"], [sizeBtn, "tf-cols-size", "size"]] as const) {
    const on = tfSort?.col === col;
    const dir = on ? tfSort!.dir : 0;
    btn.className = `tf-sort${on ? " on" : ""}`;
    btn.innerHTML = dir === 1 ? icon("chevUp") : dir === -1 ? icon("chevDown") : icon("sortPair");
    btn.setAttribute("aria-label", on ? (col === "name" ? `Sort by filename, ${dir === 1 ? "ascending" : "descending"}` : `Sort by file size, ${dir === 1 ? "smallest first" : "largest first"}`) : col === "name" ? "Sort by filename" : "Sort by file size");
    $(cell).setAttribute("aria-sort", dir === 1 ? "ascending" : dir === -1 ? "descending" : "none");
  }
  reset.hidden = !tfSort;
}

// A handle click cycles ↑ → ↓ → off and RE-RENDERS ONLY — the engine
// order is never written by a sort interaction (the §6.1 contract).
function tfSortClick(col: "name" | "size") {
  tfSort = !tfSort || tfSort.col !== col ? { col, dir: 1 } : tfSort.dir === 1 ? { col, dir: -1 } : null;
  tfSyncSortUI();
  tfRenderRows();
  $("tf-live").textContent = tfSort
    ? tfSort.col === "name" ? `Sorted by filename${tfSort.dir === -1 ? ", reversed" : ""}` : `Sorted by size, ${tfSort.dir === 1 ? "smallest first" : "largest first"}`
    : "Default sorting";
}

function openTorrentModal(it: Item) {
  if (!isGroup(it)) return;
  tfId = it.id;
  tfSort = null; // a fresh modal session opens in the default view
  tfMotion.delete(it.id); // ...and with no motion claim (the first event lights the mover)
  tfBuild();
  ($("dlg-torrent") as HTMLDialogElement).showModal();
}

// The owner's fourth report: the whole-torrent estimate, in the modal's
// own header — the same honest math the details panel's "Time left" row
// uses (the wanted bytes still missing over the currently measured
// speed), with the seed count beside it when the engine reports one.
// Hidden whenever there is nothing measurable to say: a paused or
// stalled torrent (speed 0) shows no number rather than an invented
// one, and a completed torrent already reads "Download complete."
function tfEta(it: Item) {
  const el = $("tf-eta") as HTMLParagraphElement | null;
  if (!el) return;
  // The remaining bytes of what was actually ASKED FOR: the wanted
  // files' own unfetched bytes, not `size - downloaded` (an item's size
  // counts every file in the manifest — the two unchecked episodes
  // would sit in the estimate forever, the fourth report's own
  // measured find: 24m on an 8-of-10 torrent that finishes in 19m).
  const rem = it.torrentFileInfo
    ? it.torrentFileInfo.reduce((a, f, n) => a + (f.wanted ? Math.max(0, f.size - (it.torrentFileProgress?.[n] ?? 0)) : 0), 0)
    : it.size ? it.size - it.downloaded : 0;
  if (it.status !== "downloading" || !it.speed || rem <= 0) { el.hidden = true; return; }
  const bits = [`About ${dur(rem / it.speed)} left`, `at ${speed(it.speed)}`];
  if (it.seeds) bits.push(`${it.seeds} seed${it.seeds === 1 ? "" : "s"}`);
  el.textContent = bits.join(" · ");
  el.hidden = false;
}

function tfBuild() {
  const it = tfItem();
  // §5.1's stability leg: a rebuild mid-gesture replaces every row
  // node (replaceChildren) — the drag's source element included — so it
  // waits for the gesture to settle. The queued rebuild runs at the
  // drop/dragend (tfSettle below).
  if (it && tfDragging) { tfPendingBuild = true; return; }
  if (!it || !it.torrentFileInfo) return;
  const manifest = it.torrentFileInfo;
  const wanted = manifest.filter((f) => f.wanted).length;
  $("tf-name").textContent = it.filename;
  // The owner's third report §1: "22 downloading" read as a lie — every
  // WANTED file is selected, but an all-Normal torrent admits the whole
  // manifest into the window at once while the engine still moves one
  // file at a time. The count says SELECTED; the rows themselves say
  // which file is downloading NOW (tfRenderRows's moving rule).
  $("tf-sub").textContent = `${manifest.length} files · ${bytes(manifest.reduce((a, f) => a + f.size, 0))} · ${wanted} selected`;
  tfEta(it);
  const tiers = it.torrentFilePriority || [];
  const high = tiers.filter((t) => t === 1).length, low = tiers.filter((t) => t === 2).length;
  const normal = manifest.filter((f, i) => f.wanted && tiers[i] !== 1 && tiers[i] !== 2).length;
  // §5, the owner's second report: the keyword set is Normal / High / Low
  // (Medium becomes Normal) — the serialized bytes 0/1/2 are FROZEN, only
  // the labels change.
  $("tf-summary").innerHTML = `<span class="tf-chip">${wanted} of ${manifest.length} files download</span>` +
    (normal ? `<span class="tf-chip">${normal} Normal</span>` : "") + (high ? `<span class="tf-chip">${high} High</span>` : "") + (low ? `<span class="tf-chip">${low} Low</span>` : "");
  const itemDone = it.status === "completed";
  // The max-simultaneous control, live (§5.2): options 1–5 + Custom with
  // the app-wide setting preselected — the same maxConcurrent the
  // Settings → General stepper edits, written through the same save
  // path (never a default change: the mirror, not a new value). Custom
  // reveals the number field (1–10, the stepper's range) + Apply.
  // Completed torrents render it disabled (§10.8's read-only rule).
  const maxSel = $("tf-max") as HTMLSelectElement;
  const cur = state.settings?.maxConcurrent ?? 1;
  const inRange = [1, 2, 3, 4, 5].includes(cur);
  const optsMax = ["1", "2", "3", "4", "5", "Custom"];
  maxSel.innerHTML = optsMax.map((o) => `<option value="${o === "Custom" ? "custom" : o}"${(o === "Custom" ? !inRange : cur === Number(o)) ? " selected" : ""}>${o}</option>`).join("");
  maxSel.value = maxSel.value; // the option swap doesn't run styledSelect's label setter — this re-renders the .dd label
  maxSel.disabled = itemDone;
  tfMaxCustom(itemDone);
  tfSyncSortUI();
  styledSelect(maxSel);
  maxSel.onchange = () => {
    if (maxSel.value === "custom") { tfMaxCustom(false); return; }
    // A direct selection applies through the same settings save path
    // (§5.2): the queue re-plans on the next start pass.
    const v = Number(maxSel.value);
    if (itemDone) return;
    void saveSettings({ ...settings(), maxConcurrent: v }).then(() => {
      $("tf-live").textContent = `Now downloading up to ${v} files at the same time`;
    });
  };
  $("tf-live").textContent = itemDone ? "Download complete." : "";
  tfEta(it);
  tfRenderRows();
}

// §5.2's Custom branch: selecting Custom reveals the number field
// (1–10, the Settings stepper's range) + Apply; the Apply writes
// maxConcurrent through the existing settings save path (the same
// value the Settings page edits — the queue re-plans on the next
// start pass). Any other selection applies immediately on change.
function tfMaxCustom(itemDone: boolean) {
  const maxSel = $("tf-max") as HTMLSelectElement;
  const box = $("tf-max-custom") as HTMLElement | null;
  const input = $("tf-max-n") as HTMLInputElement | null;
  const apply = $("tf-max-apply") as HTMLButtonElement | null;
  if (!box || !input || !apply) return;
  const custom = maxSel.value === "custom";
  box.hidden = !custom;
  if (custom) {
    const cur = state.settings?.maxConcurrent ?? 1;
    input.value = String(cur);
    if (!itemDone) input.focus();
  }
  input.disabled = itemDone;
  apply.disabled = itemDone;
}
async function tfMaxApply() {
  const input = $("tf-max-n") as HTMLInputElement | null;
  if (!input) return;
  const clamp = (v: number, lo: number, hi: number, d: number) => Math.min(hi, Math.max(lo, Number.isFinite(v) ? v : d));
  const v = clamp(Math.floor(Number(input.value) || 0), 1, 10, 1);
  await saveSettings({ ...settings(), maxConcurrent: v });
  $("tf-live").textContent = `Now downloading up to ${v} files at the same time`;
  tfMaxCustom(false);
}

// The owner's third report §4: the CLOSED tier control carries the
// tier's own signal and nothing else — High the one colour (the mild
// red wash), Low the muted label, Normal the plain neutral control
// (no class at all). The OPEN menu is the app's standard neutral
// dropdown; no tier paints a menu.
function syncTierBtn(tierSel: HTMLSelectElement) {
  const tierBtn = tierSel.nextElementSibling as HTMLElement | null;
  if (!tierBtn) return;
  tierBtn.classList.remove("tier-high", "tier-low");
  const v = Number(tierSel.value);
  if (v === 1) tierBtn.classList.add("tier-high");
  else if (v === 2) tierBtn.classList.add("tier-low");
}

// The owner's fourth report: bytes on disk is not motion — the piece
// picker's multi-file pieces land incidental bytes on waiting files, so
// the v0.13.14 "begun" test (`p > 0`) lit three rows green while one
// file moved. The honest signal is MOTION: a row is downloading now
// only while its byte count is actually rising, a gain inside the last
// few seconds keeping the arrow lit through the per-tick jitter. A
// fresh modal session makes NO motion claim (the tracker resets on
// open) — the first downloads event, about a second, lights the mover
// and only the mover.
const MOTION_MS = 5000;
const tfMotion = new Map<number, { prev: number[]; last: number[] }>();
function tfMovingRow(it: Item, i: number, p: number, fileDone: boolean): boolean {
  let m = tfMotion.get(it.id);
  if (!m) { m = { prev: [], last: [] }; tfMotion.set(it.id, m); }
  const now = Date.now();
  if (p > (m.prev[i] ?? p)) m.last[i] = now;
  m.prev[i] = p;
  return it.status === "downloading" && !fileDone && (it.torrentSelected || []).includes(i) && now - (m.last[i] ?? 0) < MOTION_MS;
}

function tfRenderRows() {
  const it = tfItem();
  if (!it || !it.torrentFileInfo) return;
  const manifest = it.torrentFileInfo;
  const order = tfView(it); // §6: the VIEW (the sort or the natural default); the engine order stays the authority
  const progress = it.torrentFileProgress || [];
  const tiers = it.torrentFilePriority || [];
  const itemDone = it.status === "completed";
  const nodes: HTMLDivElement[] = [];
  for (const i of order) {
    const f = manifest[i];
    const el = document.createElement("div");
    el.className = "tf-row";
    el.dataset.i = String(i);
    el.draggable = false; // the pointer drag owns reordering (below) — HTML5
    // draggable on the row is what swallowed the dropdown clicks in the
    // webview (a press on the .dd started a drag instead of a click).
    el.tabIndex = 0;
    const p = progress[i] ?? 0;
    const pctv = f.size ? Math.min(100, (p / f.size) * 100) : 0;
    const fileDone = p >= f.size;
    const tier = tiers[i] ?? 0;
    // §1, the owner's third report + the fourth's correction: the file
    // DOWNLOADING NOW is the one the window admits AND whose byte count
    // is actually rising — admission alone is not motion, and neither is
    // a few incidental bytes on disk (the multi-file pieces). A waiting
    // row keeps the clock; only a moving row carries the wash, the arrow
    // and the striped crawl.
    const moving = tfMovingRow(it, i, p, fileDone);
    el.classList.toggle("dl", moving);
    const pctTxt = fileDone ? "100%" : `${Math.floor(pctv)}%`;
    const sizeTxt = pctv < 0.5 ? bytes(f.size) : `${bytes(f.size)} · ${pctTxt}${fileDone ? "" : ` (${bytes(p)})`}`;
    el.innerHTML = `
      <button type="button" class="tf-grip" title="Reorder ${esc(f.path)} — drag, or use the arrow keys" aria-label="Reorder ${esc(f.path)} — drag, or use the arrow keys">${icon("grip")}</button>
      <span class="tf-status ${fileDone ? "done" : moving ? "active" : "wait"}" title="${fileDone ? "Done" : moving ? "Downloading now" : "Waiting"}">${fileDone ? icon("check") : moving ? icon("arrowDown") : icon("clock")}</span>
      <span class="tf-name" title="${esc(f.path)}" data-size="${sizeTxt}">${esc(f.path)}</span>
      <span class="tf-size">${sizeTxt}</span>
      <span class="tf-bar${fileDone ? " done" : moving ? " dl" : ""}" role="progressbar" aria-label="${esc(f.path)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.floor(pctv)}"><i style="width:${pctv}%"></i></span>
      <select class="tf-tier" aria-label="Bandwidth priority for ${esc(f.path)}" ${fileDone || itemDone ? "disabled" : ""} title="${tier === 1 ? "downloads first" : tier === 2 ? "waits until the rest finish" : "downloads after High files"}">
        <option value="1"${tier === 1 ? " selected" : ""}>High</option>
        <option value="0"${tier !== 1 && tier !== 2 ? " selected" : ""}>Normal</option>
        <option value="2"${tier === 2 ? " selected" : ""}>Low</option>
      </select>`;
    // §4, the owner's fourth report: the menu reads High / Normal / Low
    // top to bottom — High at the top, Normal the default in the middle
    // — while the serialized values stay FROZEN at 0/1/2 (the engine's
    // own encoding). Every row's dropdown is the app's own styled
    // control; a finished file keeps the same (disabled) control, never
    // a bare native select, and the open menu carries no tier tint at
    // all.
    const tierSel = el.querySelector(".tf-tier") as HTMLSelectElement;
    if (!fileDone && !itemDone) tierSel.onchange = () => { syncTierBtn(tierSel); tfWrite(); };
    styledSelect(tierSel);
    syncTierBtn(tierSel);
    const grip = el.querySelector(".tf-grip") as HTMLButtonElement;
    grip.addEventListener("pointerdown", (e) => {
      if (itemDone || e.button !== 0) return;
      // The pointer-based drag (the owner's 2026-12-26 report: the HTML5
      // gesture never delivered a drop in the real webview — the
      // pre-spec'd fallback from the Session C record). The press starts
      // on the grip, the rows between light up as the pointer moves, and
      // the release on a row performs the move the old drop did — the
      // same single set_torrent_files write, the same live-region line.
      e.preventDefault();
      const list = $("tf-rows");
      tfDragging = true;
      el.classList.add("dragging");
      let over: HTMLElement | null = null;
      const move = (ev: PointerEvent) => {
        const t = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>(".tf-row") ?? null;
        if (t === over) return;
        over?.classList.remove("drop-above", "drop-below");
        over = t && t !== el ? t : null;
        if (over) {
          const r = over.getBoundingClientRect();
          over.classList.add(ev.clientY > r.top + r.height / 2 ? "drop-below" : "drop-above");
        }
      };
      const finish = () => {
        list.removeEventListener("pointermove", move);
        document.removeEventListener("pointerup", finish);
        el.classList.remove("dragging");
        over?.classList.remove("drop-above", "drop-below");
        const target = over;
        tfSettle();
        if (target) {
          // §6: THE DRAG WRITES THE ENGINE ORDER IT ALWAYS WROTE. The
          // from/to math runs against the ENGINE order (the authority) —
          // the dragged file lands at the target's ENGINE position,
          // whether the view is sorted or not; unsorted, visible ===
          // engine and this is bit-for-bit today's splice. The live
          // region announces the ENGINE position, so the two orders
          // never blur (§6.1's honesty rule).
          const it = tfItem();
          if (!it || !it.torrentFileInfo) return;
          const order = tfOrder(it);
          const fromIdx = order.indexOf(i), to = order.indexOf(Number(target.dataset.i));
          if (to >= 0 && fromIdx >= 0 && to !== fromIdx) {
            order.splice(to, 0, order.splice(fromIdx, 1)[0]);
            tfApply(order, readTiers(), capVal());
            if (!tfSort) tfReorder(order); // an engaged sort keeps its arrangement — the engine order rides beneath
            $("tf-live").textContent = `Moved ${f.path} to position ${to + 1}`;
          }
        }
      };
      list.addEventListener("pointermove", move);
      document.addEventListener("pointerup", finish, { once: true });
    });
    el.addEventListener("keydown", (e) => {
      if (e.altKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
        e.preventDefault();
        tfMove(i, e.key === "ArrowUp" ? -1 : 1);
      }
    });
    nodes.push(el);
  }
  $("tf-rows").replaceChildren(...nodes);
  tfRows = nodes;
}

// One gesture = one authoritative write (spec §10.2's immediate apply).
// The order written is the ENGINE order when one exists — a tier change
// while sorted never bakes the sort into the engine (§6.1) — and on an
// UNTOUCHED torrent a tier change writes NO order at all: writing the
// standing identity order would flip the view from the natural filename
// default to the manifest order (the visible shuffle on a mere
// priority pick, found driving the owner's third report §4).
function tfWrite() {
  const it = tfItem();
  if (!it) return;
  tfApply(it.torrentFileOrder?.length ? tfOrder(it) : null, readTiers(), capVal());
  $("tf-live").textContent = "Order and priorities applied";
}

// Alt+arrows: the same engine-order math as the pointer drag — the
// file steps one ENGINE position, the live region says the engine place.
function tfMove(i: number, dir: number) {
  const it = tfItem();
  if (!it) return;
  const order = tfOrder(it);
  const at = order.indexOf(i), to = at + dir;
  if (at < 0 || to < 0 || to >= order.length) return;
  order.splice(to, 0, order.splice(at, 1)[0]);
  tfApply(order, readTiers(), capVal());
  if (it.torrentFileInfo) $("tf-live").textContent = `Moved ${it.torrentFileInfo[i].path} to position ${to + 1}`;
  if (!tfSort) tfReorder(order);
}

function tfReorder(order: number[]) {
  const map = new Map(order.map((i, n) => [i, n]));
  tfRows.sort((a, b) => map.get(Number(a.dataset.i))! - map.get(Number(b.dataset.i))!);
  $("tf-rows").append(...tfRows);
}

// The modal's HTML5 drag listeners are RETIRED with the native gesture
// (the owner's 2026-12-26 verdict: no webview ever delivered a drop) —
// the pointer drag on the grip owns reordering, and the QA lane drives
// it headless with real PointerEvents, which the synthetic DragEvent
// route never allowed (the drag store never opens outside a native
// gesture). Alt+arrows keeps the keyboard path through tfMove.

// Live row updates from the downloads event (spec §10.4): in-place
// text and bars; an order change rebuilds — never mid-gesture (§5.1's
// stability leg: the deferral runs once the drag settles).
function tfUpdate() {
  const it = tfItem();
  if (!it) { ($("dlg-torrent") as HTMLDialogElement).close(); return; }
  // §6: the live-update compare runs against the VIEW (the sort, or the
  // natural default) — a sorted modal must not rebuild on every tick
  // just because the view differs from the engine order.
  const order = tfView(it);
  const cur = tfRows.map((el) => Number(el.dataset.i));
  if (order.join() !== cur.join()) { if (!tfDragging) tfBuild(); return; }
  if (!it.torrentFileInfo) return;
  const progress = it.torrentFileProgress || [];
  const manifest = it.torrentFileInfo;
  for (const el of tfRows) {
    const i = Number(el.dataset.i);
    const f = manifest[i];
    const p = progress[i] ?? 0;
    const pctv = f.size ? Math.min(100, (p / f.size) * 100) : 0;
    const fileDone = p >= f.size;
    // §1 + the fourth report's correction: the moving rule, kept live —
    // a row is active while the window admits it AND its byte count is
    // actually rising (motion, not mere bytes on disk) AND the item
    // itself runs; admission alone is not motion.
    const moving = tfMovingRow(it, i, p, fileDone);
    // The owner's progress label (§4.4), kept live: total · percent
    // (downloaded); 0% shows the total alone, 100% reads 100%.
    const sizeTxt = fileDone ? `${bytes(f.size)} · 100%` : pctv < 0.5 ? bytes(f.size) : `${bytes(f.size)} · ${Math.floor(pctv)}% (${bytes(p)})`;
    const bar = el.querySelector(".tf-bar i") as HTMLElement | null;
    if (bar && f.size) bar.style.width = `${pctv}%`;
    const barEl = el.querySelector(".tf-bar") as HTMLElement | null;
    if (barEl) {
      // The striped crawl only while the file moves (§4.4); done is the
      // muted striped pair (the owner's 2026-12-27 report — stripes in a
      // calmer green, never a solid fill); a waiting file stands still.
      barEl.className = `tf-bar${fileDone ? " done" : moving ? " dl" : ""}`;
      if (f.size) barEl.setAttribute("aria-valuenow", String(Math.floor(pctv)));
    }
    const sizeEl = el.querySelector(".tf-size") as HTMLElement | null;
    if (sizeEl && f.size) sizeEl.textContent = sizeTxt;
    const nameEl = el.querySelector(".tf-name") as HTMLElement | null;
    if (nameEl) nameEl.dataset.size = sizeTxt;
    const st = el.querySelector(".tf-status") as HTMLElement | null;
    if (st) {
      st.className = `tf-status ${fileDone ? "done" : moving ? "active" : "wait"}`;
      st.title = fileDone ? "Done" : moving ? "Downloading now" : "Waiting";
      st.innerHTML = fileDone ? icon("check") : moving ? icon("arrowDown") : icon("clock");
    }
    // §7: the .dl highlight rides live — the moving file lights up as
    // the stepper admits it, dims when it finishes.
    el.classList.toggle("dl", moving);
  }
  tfEta(it); // the estimate rides every event — speed and remaining move per tick
}

// The owner's third report §2 — the REAL close bug, root-caused at
// last: the closed dialog STAYED PAINTED. An author `display` rule
// (.modal.torrent's flex column) outranks the UA sheet's
// `dialog:not([open]) { display: none }` outright, so every close path —
// the ×, Done's method="dialog" submit, Escape, tfUpdate — flipped the
// open flag while the box kept painting over the window with
// pointer-events live, swallowing every click (the task-manager
// force-close was the only way out). The fix is the CSS [open] guard
// (styles.css); close() alone is the whole truth now. The old
// open-flag-flip belt-and-braces is RETIRED — it only made the FLAG
// read honest, which is exactly how the headless QA passed while the
// screen stayed broken.
function tfClose() {
  ($("dlg-torrent") as HTMLDialogElement).close();
}$("tf-x").onclick = () => tfClose();
$("tf-close").onclick = () => tfClose();
// §6.3/§6.4: the three-state sort handles (one sort at a time — the
// second column's click clears the first) and the reset chip, rendered
// only while a sort is engaged. A sort click NEVER writes.
$("tf-sort-name").onclick = () => tfSortClick("name");
$("tf-sort-size").onclick = () => tfSortClick("size");
$("tf-sort-reset").onclick = () => {
  tfSort = null;
  tfSyncSortUI();
  tfRenderRows();
  $("tf-live").textContent = "Default sorting";
};
// §5.2: the Custom branch's Apply — one click, one settings write.
$("tf-max-apply").onclick = () => void tfMaxApply();
$("tf-max-n").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); void tfMaxApply(); } });

// ---------- events ----------
// Session 3: the Completed group header's Clear button is retired with
// the group headers themselves (the pack's one-continuous-list rule);
// removing finished downloads stays available per row and per selection
// (the row's context menu, Del on a selection, the selection menu).
// Hover/focus row actions run the same act() paths as the context menu and
// inspector (spec §4.4) — they only pick the command up from the button.
$("rows").addEventListener("click", (e) => {
  const b = target(e).closest<HTMLElement>(".r-act button");
  if (!b) return;
  hideTip();
  const r = b.closest<HTMLElement>(".row");
  const it = r ? byId(Number(r.dataset.id)) : undefined;
  if (it) act(b.dataset.a!, it, b);
});
// The drag handle opens the same item menu the row's More button does —
// the keyboard path's discoverable home, with Move up / Move down /
// Download next right at the top for a waiting row.
$("rows").addEventListener("click", (e) => {
  const h = target(e).closest<HTMLElement>(".r-handle");
  if (!h || h.hidden) return;
  const r = h.closest<HTMLElement>(".row");
  const it = r ? byId(Number(r.dataset.id)) : undefined;
  if (it) itemMenu(it, 0, 0, false, h);
});
// The inline-buttons rework — the keyboard paths the owner's spec adds:
// Menu / Shift+F10 on any focused action button opens that row's More
// menu anchored at the button (the same act("more") path the click takes;
// the keydown's preventDefault also keeps the WebView's follow-up
// contextmenu event from double-opening it). Enter/Space need nothing —
// the buttons are real <button>s with their native activation.
$("rows").addEventListener("keydown", (e) => {
  const b = target(e).closest<HTMLElement>(".r-act button");
  if (!b || !(e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey))) return;
  e.preventDefault();
  e.stopPropagation();
  const r = b.closest<HTMLElement>(".row");
  const it = r ? byId(Number(r.dataset.id)) : undefined;
  if (it) act("more", it, b);
});
// ---------- the action buttons' tooltip (the owner's ~400ms ask) ----------
// One fixed-position layer for the slot's buttons: the accessible name
// (verb + filename) shows after a 400ms dwell, above the button, clamped
// inside the window — for the pointer AND for keyboard focus, so a sighted
// keyboard user reads the icons too. Leaving the button, blurring it, a
// click, a row rebuild that replaced the hovered button, or any list
// scroll hides it. Reduced-motion does not change it (a tooltip is not
// motion — it appears with no transition, exactly like the menu).
let tipEl: HTMLElement | null = null;
let tipBtn: HTMLElement | null = null;
let tipTimer: number | undefined;
function showTip(b: HTMLElement) {
  if (!b.isConnected) { tipBtn = null; hideTip(); return; } // the row rebuilt under the pointer
  const text = b.getAttribute("aria-label");
  if (!text) return;
  if (!tipEl) { tipEl = document.createElement("div"); tipEl.id = "tip"; document.body.append(tipEl); }
  tipEl.textContent = text;
  const r = b.getBoundingClientRect();
  const w = tipEl.offsetWidth, h = tipEl.offsetHeight;
  tipEl.style.left = `${Math.max(6, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 6))}px`;
  tipEl.style.top = `${Math.max(6, r.top - h - 6)}px`;
}
function hideTip() { if (tipEl) { tipEl.remove(); tipEl = null; } }
function tipSchedule(b: HTMLElement | null) {
  if (b === tipBtn) return; // still the same button — no restart
  tipBtn = b;
  if (tipTimer) { clearTimeout(tipTimer); tipTimer = undefined; }
  hideTip();
  if (b) tipTimer = window.setTimeout(() => { tipTimer = undefined; showTip(b); }, 400);
}
$("rows").addEventListener("pointerover", (e) => tipSchedule(target(e).closest<HTMLElement>(".r-act button")));
$("rows").addEventListener("pointerout", (e) => {
  const to = e.relatedTarget as HTMLElement | null;
  if (to?.closest?.(".r-act button") === tipBtn) return; // still inside the same button
  tipSchedule(null);
});
$("rows").addEventListener("focusin", (e) => tipSchedule(target(e).closest<HTMLElement>(".r-act button")));
$("rows").addEventListener("focusout", (e) => {
  const to = e.relatedTarget as HTMLElement | null;
  if (to?.closest?.(".r-act button") === tipBtn) return;
  tipSchedule(null);
});
$("list").addEventListener("scroll", hideTip, { passive: true });
$("rows").addEventListener("mousedown", (e) => {
  if (target(e).closest<HTMLElement>(".r-act")) return; // the buttons act on the row; don't also select it
  if (target(e).closest<HTMLElement>(".r-handle")) return; // the grip reorders (drag or click), never selects
  const r = target(e).closest<HTMLElement>(".row"), it = r ? byId(Number(r.dataset.id)) : undefined;
  if (!it || e.button !== 0) return;
  if (e.detail === 2) { if (isGroup(it)) openTorrentModal(it); else if (it.status === "completed") act("open", it); else toggle(it); return; }
  // Ctrl/Cmd+click adds or removes one; Shift+click takes everything in between.
  if (e.ctrlKey || e.metaKey) {
    if (state.selected != null) state.picked.add(state.selected);
    if (state.picked.has(it.id) && state.selected !== it.id) state.picked.delete(it.id); else state.picked.add(it.id);
    state.selected = it.id;
    render();
    return;
  }
  if (e.shiftKey && state.selected != null) {
    const ids = orderIds(), a = ids.indexOf(state.selected), b = ids.indexOf(it.id);
    if (a >= 0 && b >= 0) { state.picked = new Set(ids.slice(Math.min(a, b), Math.max(a, b) + 1)); render(); return; }
  }
  state.picked.clear();
  select(it.id, false);
  // The torrent group manager (spec §9): a multi-file torrent's
  // plain click opens its files modal — the group IS the row's
  // primary affordance (Ctrl/Shift clicks stay multi-select above).
  if (isGroup(it)) openTorrentModal(it);
});
// A right-click inside the row opens the full item menu (the same surface
// the More button reaches); the pointer event's own position anchors it. A
// keyboard-synthesized contextmenu (detail 0 — the Menu key while a slot
// button is focused) is skipped: the keydown handler above already opened
// the anchored menu, and a (0,0) anchor would only misplace a duplicate.
$("rows").addEventListener("contextmenu", (e) => {
  if (e.detail === 0 && target(e).closest<HTMLElement>(".r-act button")) return;
  const r = target(e).closest<HTMLElement>(".row"); const it = r ? byId(Number(r.dataset.id)) : undefined; if (it && state.picked.size > 1 && state.picked.has(it.id)) { e.preventDefault(); manyMenu(chosen(), e.clientX, e.clientY); } else if (it) { e.preventDefault(); itemMenu(it, e.clientX, e.clientY); }
});
$("list").addEventListener("mousedown", (e) => { if (!target(e).closest<HTMLElement>(".row") && !target(e).closest<HTMLElement>(".empty") && state.selected != null) { state.selected = null; render(); } });
$("inspector").addEventListener("change", async (e) => {
  const input = target(e) as HTMLSelectElement;
  const it = byId(state.selected);
  if (input.id !== "ins-queue" || !it) return;
  try { await invoke("set_queue", { id: it.id, queue: input.value }); }
  catch (error) { toast(String(error), "err"); renderInspector(); }
});
$("inspector").addEventListener("click", (e) => {
  const b = target(e).closest<HTMLElement>("[data-ins]");
  if (!b) return;
  if (b.dataset.ins === "close") { state.selected = null; render(); return; }
  // The address disclosure (spec §5): toggle, then re-render — the props
  // row rebuilds with the URL shown/hidden and the control's label, title
  // and aria-expanded flip together.
  if (b.dataset.ins === "addr") { insAddrOpen = !insAddrOpen; renderInspector(); return; }
  act(b.dataset.ins!, byId(state.selected), b);
});
$("nav").addEventListener("click", (e) => {
  if (target(e).closest<HTMLElement>("[data-toggle]")) { state.typesOpen = !state.typesOpen; render(); return; }
  const b = target(e).closest<HTMLElement>("[data-view]");
  // Switching views resets the search (the pre-existing behavior; a fresh
  // view starts unfiltered) — through setSearch so the field stays truthful.
  if (b) { searchInput.blur(); setSearch(""); state.view = b.dataset.view!; render(); }
});
// Session 2 (queue-control pack): the toolbar's four commands. The three
// queue commands ride the same guarded runQueue() the palette uses; the
// view-scoped Pause all / Resume all bulk buttons that lived here are
// retired with the toolbar's arrival (DECISIONS #67) — per-item bulk
// pause/resume stays in the palette, the selection menu and the rows.
$("btn-q-add").onclick = () => openComposer();
// Session 14: the far-right Clear list command — the completed set is
// snapshotted at click time (never a stale render's list), and the confirm
// owns the rest.
qClear.onclick = () => askClearCompleted(state.items.filter((i) => i.status === "completed"));
qBtn.start.onclick = () => runQueue("start");
qBtn.pause.onclick = () => runQueue("pause");
qBtn.resume.onclick = () => runQueue("resume");
// Toolbar-refinement Session 03 — the four new squares. Each is an entry
// point to an EXISTING surface (the exit gate's "wired to existing actions
// where available"): Scheduler opens the Settings→Queue schedule controls
// (start-at + daily window — the audit's Session 05 map names this exact
// destination); Speed Limiter opens the same limitEntries menu the Network
// card's chip opens (one settings store, one source of truth). Session 06
// gives After Downloads its own locked three-option popover — the same
// showMenu machinery (Esc/arrows/Enter + focus return) over the one
// settings.whenDone value the backend's one-shot safety course owns;
// selecting is an immediate set_settings (the setLimit pattern), execution
// stays the backend's completion-of-batch course, never a UI-side power
// call. Session 07 wires Open Folder to its own open_default_folder
// command — the project's single backend addition — which opens the
// CONFIGURED default download directory through the same validated
// opener-plugin path every open_* command rides (no shell, no
// UI-supplied path, nothing to inject; the per-item open_folder stays
// the rows' own reveal action, a different semantics).
$("btn-q-sched").onclick = () => openSettings("queue");
// v2.2 correction (Session 11): the popover anchors directly below the
// After Downloads square, centered under it (the concept's placement);
// showMenu clamps it inside the window.
$("btn-q-after").onclick = (e) => {
  const el = e.currentTarget as HTMLElement;
  const r = el.getBoundingClientRect();
  showMenu(r.left, r.bottom + 8, afterEntries(), false, el, "power", r.left + r.width / 2);
};
$("btn-q-limit").onclick = (e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); showMenu(r.left, r.bottom + 6, limitEntries(), false, e.currentTarget as HTMLElement); };
$("btn-q-folder").onclick = () => { void call("open_default_folder"); };
// The strip's keyboard contract (TECHNICAL-BEHAVIOR "Responsive
// scrolling"): Tab order stays natural (the buttons are real buttons),
// arrow keys walk the row the ARIA toolbar pattern asks for, and focus
// centers the button inside the strip — so a keyboard user reaches the
// off-screen squares. The walk skips disabled squares (they cannot take
// focus) but never removes them from the order.
const stripBtns = () => [...document.querySelectorAll<HTMLButtonElement>(".t-strip .t-btn")];
$("t-strip").addEventListener("keydown", (e) => {
  const k = e.key;
  if (k !== "ArrowRight" && k !== "ArrowLeft" && k !== "Home" && k !== "End") return;
  const btns = stripBtns().filter((b) => !b.disabled);
  if (!btns.length) return;
  e.preventDefault();
  const focused = btns.indexOf(document.activeElement as HTMLButtonElement);
  const next = k === "Home" ? btns[0]
    : k === "End" ? btns[btns.length - 1]
    : k === "ArrowRight" ? btns[Math.min(btns.length - 1, focused + 1)]
    : btns[Math.max(0, focused - 1)];
  next?.focus();
});
$("t-strip").addEventListener("focusin", (e) => {
  const b = target(e).closest<HTMLElement>(".t-btn");
  if (b) b.scrollIntoView({ block: "nearest", inline: "center" });
});
// Toolbar-refinement Session 12 (the owner's "one-sitting" directive,
// DECISIONS #129): the nine tiles flex across the row (styles.css), so at
// the default 1120×700 window and above every tile is visible at once and
// the strip never scrolls. The scroll affordance below is the FALLBACK for
// windows narrower than nine floor tiles (≈1060 px): the can-l/can-r
// classes drive the edge shade and the chevron indicators, updated on
// every scroll, on resize and at boot. A vertical wheel over the strip
// scrolls it sideways (a mouse has no horizontal wheel; a trackpad's own
// deltaX is left to the native path), and the focusin recentring above
// still brings a keyboard-focused tile fully into view.
const stripEl = $("t-strip");
const updateStripFade = () => {
  const max = stripEl.scrollWidth - stripEl.clientWidth - 1;
  stripEl.classList.toggle("can-l", stripEl.scrollLeft > 1);
  stripEl.classList.toggle("can-r", stripEl.scrollLeft < max);
};
stripEl.addEventListener("scroll", updateStripFade, { passive: true });
stripEl.addEventListener("wheel", (e) => {
  if (e.deltaX !== 0 || Math.abs(e.deltaY) < 1) return;
  const max = stripEl.scrollWidth - stripEl.clientWidth;
  if (max <= 0) return;
  const before = stripEl.scrollLeft;
  stripEl.scrollLeft += e.deltaY;
  if (stripEl.scrollLeft !== before) e.preventDefault();
}, { passive: false });
addEventListener("resize", () => { fitStrip(); updateStripFade(); });
// The fallback fit (Session 11's whole-square rule, kept for the widths
// where nine floor tiles cannot fit): the strip is first let to fill the
// row (the CSS flex share sizes the tiles); only when the row overflows
// is its visible width fitted to a WHOLE number of floor tiles — the
// leftover becomes the chevron's own gutter, so the initial and every
// resting (snap) position shows whole tiles and no tile sits under the
// chevron. When everything fits the strip keeps the full row width.
const GUTTER = 34; // a chevron pill (26) + its 4 px breathing room either side
const fitStrip = () => {
  stripEl.style.removeProperty("width");
  stripEl.style.removeProperty("margin-left");
  placeChevrons();
  if (stripEl.scrollWidth <= stripEl.clientWidth + 1) return;
  const track = stripEl.querySelector<HTMLElement>(".t-track");
  const first = stripEl.querySelector<HTMLElement>(".t-btn");
  if (!track || !first) return;
  const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || "0") || 0;
  const pitch = first.offsetWidth + gap;
  const cs = getComputedStyle(stripEl);
  // clientWidth includes the strip's own horizontal padding; the fitted
  // border-box width must carry it too (the tiles + the padding).
  const pad = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const avail = stripEl.clientWidth - pad;
  if (!pitch || !avail) return;
  // Both gutters are reserved before counting tiles: the left one is a
  // margin before the strip, the right one is whatever remains after it —
  // never less than a pill, so no chevron ever covers a tile.
  const n = Math.max(1, Math.floor((avail - 2 * GUTTER + gap) / pitch));
  stripEl.style.marginLeft = `${GUTTER - 2}px`; // the strip's own -2 px bleed stays
  stripEl.style.width = `${n * pitch - gap + pad}px`;
  placeChevrons();
};
// The chevron indicators sit in the fitted strip's gutters (inside the
// row's coordinate space) and scroll one tile per click.
const nextL = $("t-next-l"), nextR = $("t-next-r");
const placeChevrons = () => {
  const left = stripEl.offsetLeft;
  nextL.style.left = `${left - GUTTER + 4}px`;
  nextR.style.left = `${left + stripEl.offsetWidth + 4}px`;
};
const stepStrip = (dir: 1 | -1) => {
  const first = stripEl.querySelector<HTMLElement>(".t-btn");
  const track = stripEl.querySelector<HTMLElement>(".t-track");
  if (!first || !track) return;
  const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || "0") || 0;
  stripEl.scrollBy({ left: dir * (first.offsetWidth + gap), behavior: "smooth" });
};
nextL.addEventListener("click", () => stepStrip(-1));
nextR.addEventListener("click", () => stepStrip(1));
fitStrip();
updateStripFade();
// The Network card's hover layer: a pointer over the graph marks the
// sample under it (crosshair + tooltip, drawNetGraph); leaving clears it.
const netGraph = $("net-graph");
netGraph.addEventListener("pointermove", (e) => {
  const r = netGraph.getBoundingClientRect();
  netHover = { x: e.clientX - r.left };
  drawNetGraph();
});
netGraph.addEventListener("pointerleave", () => { netHover = null; drawNetGraph(); });
$("btn-add").onclick = $("empty-add").onclick = () => openComposer();
$("btn-palette").onclick = () => openPalette();
$("btn-settings").onclick = () => openSettings();
$("empty-ext").onclick = () => openExtensionGuide();

// ---------- header search ----------
// One source of truth for the live field, the filter and the no-results
// state: setSearch updates state.search, re-renders and keeps the input and
// its clear affordance in step. renderHeader back-fills the field only when
// it isn't focused (the user may be typing), so a programmatic clear writes
// the field directly here — a focused field showing a stale query over an
// unfiltered list would be a lie.
function setSearch(q: string) {
  state.search = q;
  searchInput.value = q;
  render();
}
const searchInput = $("h-search-input") as HTMLInputElement;
const searchClear = $("h-search-clear") as HTMLElement;
searchInput.addEventListener("input", () => setSearch(searchInput.value));
// Esc in the field clears the query instead of just blurring (the palette's
// Esc-closes idiom, applied to search); a second Esc then blurs.
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    e.preventDefault();
    if (searchInput.value) setSearch("");
    else searchInput.blur();
  }
});
const clearSearch = () => { setSearch(""); searchInput.focus(); };
searchClear.onclick = clearSearch;
$("empty-clear-search").onclick = clearSearch;
$("w-min").onclick = () => appWindow?.minimize();
$("w-max").onclick = () => appWindow?.toggleMaximize();
$("w-close").onclick = () => appWindow?.close();
if (!appWindow) $("win-ctrls").hidden = true;

async function setLimit(k: number) {
  await saveSettings({ ...settings(), speedLimitKib: k });
  toast(k ? `Speed limited to ${bytes(k * 1024)}/s` : "Speed limit removed", "ok");
}
const limitEntries = (): MenuLine[] => [
  { title: "Speed limit" },
  ...LIMITS.map((k): MenuEntry => ({ label: k ? `${bytes(k * 1024)}/s` : "No limit", checked: k === settings().speedLimitKib, run: () => setLimit(k) })),
  "-",
  { icon: "sliders", label: "Custom…", run: () => openSettings("speed") },
];
$("limit-btn").onclick = (e) => { const r = (e.currentTarget as HTMLElement).getBoundingClientRect(); showMenu(r.left, r.top - 6, limitEntries(), true, e.currentTarget as HTMLElement); };

// Toolbar-refinement Session 06 (DECISIONS "After Downloads" +
// TECHNICAL-BEHAVIOR "After Downloads state machine"): the locked
// three-option popover — Do nothing / Shut down computer / Standby — a
// pure view over the one settings.whenDone value. The rows carry the
// pack's own theme-aware artwork (the neutral off, the red shutdown, the
// orange standby variants bundled in Session 02), the checkmark sits on
// the selected row (the concept's popover shape), and the list itself is
// AFTER_OPTIONS — the same one derivation the QA and the contract read.
// Selecting is an immediate setting change through the one saveSettings
// path (the setLimit precedent — the Settings segment stays the second
// view of the same store, both directions synchronized by the settings
// payload). The popover never executes anything: firing is the backend's
// completion-of-batch course alone (paused/queued/downloading block,
// failures park at the review gate, the one-shot reset) — no UI-side
// power call, no shortcut, nothing unsafe. Platform note: power.rs
// carries real per-OS calls for Windows/macOS/Linux, so no option is
// disabled on supported desktop targets and nothing fakes support.
async function setAfter(v: string) {
  await saveSettings({ ...settings(), whenDone: v });
  const c = afterChip(v);
  toast(`After downloads — ${c.label}`, "ok");
}
const afterEntries = (): MenuLine[] => {
  const cur = afterChip(settings().whenDone).option;
  return [
    { title: "After downloads" },
    ...AFTER_OPTIONS.map((o): MenuEntry => ({ label: o.label, art: o.art, checked: cur === o.option, run: () => setAfter(o.value) })),
  ];
};

document.addEventListener("keydown", (e) => {
  const mod = e.ctrlKey || e.metaKey, k = e.key;
  if (mod && k.toLowerCase() === "k") { e.preventDefault(); if (!$("dlg-palette").open) openPalette(); return; }
  // An open menu owns the keyboard first (spec §11): Esc closes it and hands
  // focus back to what opened it; the arrows/Home/End walk its entries —
  // before the row shortcuts, which stay intact when no menu is open.
  if (!$("menu").hidden) {
    if (k === "Escape") { e.preventDefault(); closeMenu(); return; }
    if (k === "ArrowDown" || k === "ArrowUp" || k === "Home" || k === "End") { e.preventDefault(); menuKey(k); return; }
  }
  // The paste prompt's own Esc — layered after the menu (a menu above it
  // owns the key first) and never against a dialog (pasting is suppressed
  // while any dialog is open, so the two never share the stage).
  if (k === "Escape" && !$("paste-prompt").hidden && !document.querySelector("dialog[open]")) { hidePastePrompt(); return; }
  if (document.querySelector("dialog[open]") || target(e).closest?.("input, textarea, select")) return;
  // The cross-block drag's keyboard path (the owner's ask): Alt + Arrow
  // moves the FOCUSED row within its own block — a waiting row through
  // the queue's real priority, a transferring row through the display
  // order — through the same commands the mouse paths ride, announced
  // through the live region. Focus anywhere inside a row counts (its
  // buttons, its grip): rows themselves are not focusable elements.
  if (e.altKey && (k === "ArrowUp" || k === "ArrowDown")) {
    const rowEl = target(e).closest?.(".row") as HTMLElement | null;
    const rowIt = rowEl ? byId(Number(rowEl.dataset.id)) : null;
    if (rowIt && (rowIt.status === "queued" || rowIt.status === "downloading")) {
      e.preventDefault();
      if (rowIt.status === "queued") moveBy(rowIt, k === "ArrowUp" ? -1 : 1);
      else moveActiveBy(rowIt, k === "ArrowUp" ? -1 : 1);
    }
    return;
  }
  // Session 3 (spec §4.3) + the cross-block rework: the drag handle's
  // keyboard path — with the grip focused, the arrow keys move the row
  // through its own block's command (a drag's exact resolution), instead
  // of walking the list. They take the handle's focus as their scope,
  // exactly like the menu's own arrow handling above.
  const grip = target(e).closest?.(".r-handle") as HTMLElement | null;
  if (grip && !grip.hidden && (k === "ArrowUp" || k === "ArrowDown")) {
    e.preventDefault();
    const rowIt = byId(Number(grip.closest<HTMLElement>(".row")?.dataset.id));
    if (rowIt) (rowIt.status === "downloading" ? moveActiveBy(rowIt, k === "ArrowUp" ? -1 : 1) : moveBy(rowIt, k === "ArrowUp" ? -1 : 1));
    return;
  }
  // A focused button (row action, header Clear) handles Space/Enter with its
  // native activation; firing the selected row's shortcut too would act on
  // two rows at once.
  if ((k === " " || k === "Enter") && target(e).closest?.("button")) return;
  const it = byId(state.selected);
  if (mod && k.toLowerCase() === "n") { e.preventDefault(); openComposer(); }
  else if (mod && k === ",") { e.preventDefault(); openSettings(); }
  else if (mod && k.toLowerCase() === "a") { e.preventDefault(); state.picked = new Set(orderIds()); render(); }
  else if (mod) return;
  else if (k === "ArrowDown" || k === "j") { e.preventDefault(); move(1); }
  else if (k === "ArrowUp" || k === "k") { e.preventDefault(); move(-1); }
  else if (k === " ") { e.preventDefault(); toggle(it); }
  else if (k === "Enter" && it) { e.preventDefault(); if (isGroup(it)) openTorrentModal(it); else if (it.status === "completed") act("open", it); else toggle(it); }
  else if ((k === "Delete" || k === "Backspace") && (it || state.picked.size)) { e.preventDefault(); askDeleteMany(chosen()); }
  else if (k === "o" && it) act("folder", it);
  else if (k === "c" && it) act("copy", it);
  else if (k === "n") openComposer();
  // "/" focuses the header search (the field is the quick filter; the
  // palette keeps Ctrl K) — Esc there clears the query (spec §8).
  else if (k === "/") { e.preventDefault(); searchInput.focus(); searchInput.select(); }
  else if (k === "Escape") { state.selected = null; state.picked.clear(); render(); }
});

const firstUrl = (t: string | null | undefined) => (t || "").split(/\s+/).find((s) => /^(https?:\/\/|magnet:\?)\S+$/i.test(s));
// ---------- the paste prompt (the owner's Ctrl+V ask) ----------
// Plain-text paste detection: anywhere outside an editable field and
// outside every dialog (the Add dialog handles its own paste), a paste
// that is one http(s) URL — or several lines where every line is one —
// opens the NON-MODAL prompt below instead of the composer: the preview,
// the classification label and the two actions the Add dialog itself
// offers. Anything else stays COMPLETELY silent (pastedLinks' rules:
// mixed text, prose around a link, non-http schemes — magnet: and ftp:
// wait for a future extension, honestly noted — an empty or unreadable
// clipboard, absurd lengths). The composer stays one keystroke away
// (Ctrl N) and its own rows keep their paste; this surface is the
// direct, glanceable offer.
let pasteLinks: string[] = [];
function showPastePrompt(links: string[]) {
  pasteLinks = links;
  const one = links.length === 1;
  $("pp-title").textContent = one ? "Link detected" : `${links.length} links detected`;
  // The classification label (a LABEL only — both actions are offered
  // either way): "Download link" when the URL points at a file or a known
  // direct-download host, plain "Link" otherwise.
  const dl = links.filter((l) => classifyLink(l) === "download").length;
  $("pp-chip").textContent = one ? (dl ? "Download link" : "Link") : dl === links.length ? "Download links" : dl ? `${dl} download links` : "Links";
  $("pp-url").textContent = one ? links[0] : links.slice(0, 3).join("  ·  ") + (links.length > 3 ? `  ·  +${links.length - 3} more` : "");
  $("pp-url").title = one ? links[0] : links.join("\n");
  $("pp-now").textContent = one ? "Download now" : `Download ${links.length} now`;
  $("pp-later").textContent = one ? "Download later" : `Put ${links.length} in Download later`;
  $("paste-prompt").hidden = false;
  $("pp-now").focus();
}
function hidePastePrompt() { $("paste-prompt").hidden = true; }
// Both actions feed the normal add flow — the same batch path the
// composer's multi-row submit rides: Download now probes each name and
// starts it (a full ceiling seats the rest in the waiting queue),
// Download later parks the batch in the queue's later basket (the Add
// dialog's own two choices, applied at once). Video and torrent links
// keep their own window, exactly as adding them anywhere does; duplicate
// URLs surface through the add flow's own rules.
async function runPastePrompt(later: boolean) {
  const links = pasteLinks;
  hidePastePrompt();
  const n = await call("add_links", { text: links.join("\n"), later });
  if (state.view !== "all" && state.view !== "active") state.view = "all";
  toast(later ? `Added ${n} download${n === 1 ? "" : "s"} for later` : `Adding ${n} download${n === 1 ? "" : "s"}`, later ? "ok" : "dl");
}
$("pp-now").onclick = () => void runPastePrompt(false);
$("pp-later").onclick = () => void runPastePrompt(true);
$("pp-x").onclick = hidePastePrompt;
// Click-away dismisses; no auto-dismiss — the prompt waits for an answer,
// and a re-paste replaces its content (the same URL prompts again).
document.addEventListener("mousedown", (e) => { if (!$("paste-prompt").hidden && !target(e).closest("#paste-prompt")) hidePastePrompt(); });
document.addEventListener("paste", (e) => {
  if (document.querySelector("dialog[open]") || target(e).closest?.("input, textarea, select, [contenteditable]")) return;
  const links = pastedLinks(e.clipboardData?.getData("text"));
  if (links) showPastePrompt(links);
});
let drag = 0;
document.addEventListener("dragenter", (e) => { if ([...(e.dataTransfer?.types || [])].some((t) => t === "text/uri-list" || t === "text/plain")) { drag++; $("drop").hidden = false; } });
document.addEventListener("dragleave", () => { if (--drag <= 0) { drag = 0; $("drop").hidden = true; } });
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => {
  e.preventDefault(); drag = 0; $("drop").hidden = true;
  const url = firstUrl(e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain"));
  if (url) openComposer({ url });
});

// ---------- command palette ----------
interface PalItem { label: string; icon?: string; type?: string; status?: Item; sub?: string; keys?: string[]; run: () => void }
type PalLine = PalItem | { title: string };
const pal: { items: PalLine[]; sel: number } = { items: [], sel: 0 };
const selectable = () => pal.items.filter((i): i is PalItem => !("title" in i));
function paletteItems(q: string): PalLine[] {
  q = q.trim().toLowerCase();
  const match = (s: string) => !q || s.toLowerCase().includes(q);
  const out: PalLine[] = [];
  const actions: PalItem[] = [
    { icon: "plus", label: "New download", keys: ["Ctrl", "N"], run: () => openComposer() },
    // Session 2 (queue-control pack, spec §9): the three queue commands ride
    // the palette beside the toolbar — the same guarded runQueue() the
    // buttons use, one authority for every surface. The per-item bulk
    // entries below stay distinct: they pause/resume individual downloads,
    // never the queue's hold.
    { icon: "play", label: "Start queue", run: () => runQueue("start") },
    { icon: "pause", label: "Pause queue", run: () => runQueue("pause") },
    { icon: "play", label: "Resume queue", run: () => runQueue("resume") },
    { icon: "pause", label: "Pause all downloads", run: () => pause(state.items.filter(isActive).map((i) => i.id)) },
    { icon: "play", label: "Resume all downloads", run: () => resume(state.items.filter((i) => i.status === "paused" || i.status === "error").map((i) => i.id)) },
    ...LIMITS.map((k): PalItem => ({ icon: "gauge", label: k ? `Limit speed to ${bytes(k * 1024)}/s` : "Remove speed limit", run: () => setLimit(k) })),
    { icon: "settings", label: "Open settings", keys: ["Ctrl", ","], run: () => openSettings() },
    { icon: "globe", label: "Set up browser extension", run: () => openExtensionGuide() },
  ].filter((a) => match(a.label));
  const views: PalItem[] = [
    ...Object.entries(VIEWS).map(([k, v]): PalItem => ({ icon: v.icon, label: `Go to ${v.name}`, run: () => { state.view = k; render(); } })),
    ...Object.keys(CATS).map((c): PalItem => ({ type: c, label: `Go to ${c}`, run: () => { state.view = c; render(); } })),
  ].filter((a) => match(a.label));
  const dls = state.items.filter((i) => q && (i.filename.toLowerCase().includes(q) || i.url.toLowerCase().includes(q))).slice(0, 8)
    .map((i): PalItem => ({ status: i, label: i.filename, sub: STATUS[i.status], run: () => { state.view = "all"; select(i.id); } }));
  if (dls.length) out.push({ title: "Downloads" }, ...dls);
  if (actions.length) out.push({ title: "Actions" }, ...actions);
  if (views.length && q) out.push({ title: "Navigation" }, ...views);
  else if (!q) out.push({ title: "Navigation" }, ...views.slice(0, 4));
  return out;
}
function renderPalette() {
  const q = $("pal-q").value;
  pal.items = paletteItems(q);
  const sel = selectable();
  pal.sel = Math.min(pal.sel, Math.max(0, sel.length - 1));
  let n = -1;
  $("pal-list").innerHTML = sel.length ? pal.items.map((i) => {
    if ("title" in i) return `<div class="pal-sec">${i.title}</div>`;
    n++;
    const ic = i.status ? statusIcon(i.status) : i.type ? typeIcon(i.type) : icon(i.icon || "file");
    return `<button class="pal-item ${n === pal.sel ? "on" : ""}" data-n="${n}"><span class="pi-ic">${ic}</span><span class="pi-label">${esc(i.label)}${i.sub ? `<span class="pi-sub">${i.sub}</span>` : ""}</span>${i.keys ? `<span class="pi-right">${i.keys.map((k) => `<kbd>${k}</kbd>`).join("")}</span>` : ""}</button>`;
  }).join("") : `<div class="pal-empty">No results for “${esc(q)}”</div>`;
  $("pal-list").querySelector(".pal-item.on")?.scrollIntoView({ block: "nearest" });
}
function openPalette() {
  pal.sel = 0;
  $("pal-q").value = "";
  renderPalette();
  $("dlg-palette").showModal();
  $("pal-q").focus();
}
function runPalette(n: number) {
  const item = selectable()[n];
  if (!item) return;
  $("dlg-palette").close();
  item.run();
}
$("pal-q").addEventListener("input", () => { pal.sel = 0; renderPalette(); });
$("pal-q").addEventListener("keydown", (e) => {
  const count = selectable().length;
  if (e.key === "ArrowDown") { e.preventDefault(); pal.sel = (pal.sel + 1) % Math.max(1, count); renderPalette(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); pal.sel = (pal.sel - 1 + count) % Math.max(1, count); renderPalette(); }
  else if (e.key === "Enter") { e.preventDefault(); runPalette(pal.sel); }
});
$("pal-list").addEventListener("mousemove", (e) => {
  const b = target(e).closest<HTMLElement>(".pal-item");
  if (b && Number(b.dataset.n) !== pal.sel) { pal.sel = Number(b.dataset.n); $("pal-list").querySelectorAll(".pal-item").forEach((x) => x.classList.toggle("on", x === b)); }
});
$("pal-list").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>(".pal-item"); if (b) runPalette(Number(b.dataset.n)); });
$("dlg-palette").addEventListener("click", (e) => { if (e.target === $("dlg-palette")) $("dlg-palette").close(); });

// ---------- composer (new download) ----------
// Session 13 adds `probedUrl`: the URL whose probe filled `info` — the
// honest guard that only the probed file's size ever reaches the model
// (submitAdd compares it against the submitted URL; an edited link
// never carries the previous file's weight).
const add: { headers: Header[]; seq: number; timer: number; dirTouched: boolean; dir: string; info: ProbeInfo | null; probedUrl: string; suggest: string; cat: string; adv: boolean } =
  { headers: [], seq: 0, timer: 0, dirTouched: false, dir: "", info: null, probedUrl: "", suggest: "", cat: "Other", adv: false };
interface ComposerInput { url: string; headers?: Header[]; filename?: string | null }
function openComposer(incoming?: ComposerInput) {
  const dlg = $("dlg-add");
  if (dlg.open) return;
  add.headers = incoming?.headers || [];
  add.suggest = incoming?.filename || "";
  add.dirTouched = false;
  add.info = null;
  add.probedUrl = "";
  add.cat = "Other";
  add.dir = state.settings?.downloadDir || "";
  // (the multi-row batch, E) every open starts from ONE row — the batch
  // rows of a previous session clear, the first row keeping its exact
  // single-file behavior.
  for (const row of [...document.querySelectorAll<HTMLElement>("#add-urls .comp-row")].slice(1)) row.remove();
  clearRowError($("add-url") as HTMLInputElement);
  $("add-url").value = incoming?.url || "";
  $("add-file").hidden = true;
  // Collapsed on every open (spec §6); typed values stay (they live in the
  // inputs, only hidden). Reset only the derived state.
  // UX-POLISH-SPEC §5: the Advanced options row exists at all only when the
  // persisted preference says so — read once here, at open time, so saving
  // the setting affects newly opened composers and never mutates one that
  // is already open (renderComposerMode reuses this snapshot, never the
  // live settings).
  add.adv = !!state.settings?.showAdvancedDownloadOptions;
  $("add-adv").setAttribute("aria-expanded", "false");
  $("add-adv-body").hidden = true;
  renderChips();
  setState("idle");
  renderComposerMode();
  dlg.showModal();
  $("add-url").focus();
  if (incoming?.url) probe();
  else readClip().then((u) => { if (u && !$("add-url").value) { $("add-url").value = u; $("add-url").select(); probe(); } });
}
// ---------- the multi-row batch (the owner's "another link" ask, E) ----------
// The composer grows rows: "Add another link" appends a focused input row
// (the fast path to pasting a batch of links in one sitting), a
// multi-line paste into any row splits across rows starting there, and
// with more than one row the dialog becomes a BATCH add — the per-file
// surfaces (the probe block, the chips, Mirrors/SHA-256) hide, every row
// validates at submit (a bad or duplicate row blocks it until fixed or
// removed), and the two standing buttons apply the dialog's existing
// now-vs-later choice to ALL rows at once through the one batch add
// path. ONE row keeps the exact single-file behavior, probe and all.
const ROWS_MAX = 50; // the soft cap: the Add-another button rests disabled
const composerRows = (): HTMLInputElement[] => [...document.querySelectorAll<HTMLInputElement>("#add-urls input.comp-url")];
function makeComposerRow(): HTMLElement {
  const row = document.createElement("div");
  row.className = "comp-row";
  row.innerHTML = `<input class="comp-url" type="url" placeholder="Paste a link…" autocomplete="off" spellcheck="false" aria-label="Download link"><button type="button" class="comp-row-x sq-btn" aria-label="Remove this link" title="Remove this link">${icon("x")}</button><span class="comp-row-err" aria-live="polite"></span>`;
  return row;
}
function addComposerRow(value = "", focusRow = true): HTMLInputElement | null {
  const rows = composerRows();
  if (rows.length >= ROWS_MAX) { toast(`Up to ${ROWS_MAX} links at once`, "err"); return null; }
  const row = makeComposerRow();
  const input = row.querySelector("input")!;
  if (value) input.value = value;
  $("add-urls").append(row);
  renderComposerMode();
  if (focusRow) { input.focus(); row.scrollIntoView({ block: "nearest" }); }
  return input;
}
// The batch summary line — re-derived on every keystroke while the dialog
// is a batch (the filled count is live, never stale), and the per-file
// surfaces' visibility, in one place: with one row the single-file
// behavior stands exactly as before; with more, the summary states the
// truth (each file's name and folder come from its server at add time)
// and the buttons arm for the batch submit. The in-flight probe of the
// single-row era is discarded when rows appear (add.seq), so a late
// probe result can never write the hidden file block.
function updateBatchSummary() {
  const rows = composerRows();
  const filled = rows.filter((r) => r.value.trim()).length;
  $("add-batch").textContent = `${rows.length} link rows · ${filled} filled — each file's name and folder come from its server when it's added`;
}
function renderComposerMode() {
  const rows = composerRows();
  const batch = rows.length > 1;
  $("add-file").hidden = batch || !add.info;
  $("add-chips").hidden = batch;
  // UX-POLISH-SPEC §5: hidden entirely — no reserved gap, no divider — when
  // the preference is off (the row's own border-top is display:none with
  // it), and in a batch like before (Mirrors/SHA-256 are per-file fields).
  ($("add-adv").closest(".adv") as HTMLElement).hidden = batch || !add.adv;
  $("add-batch").hidden = !batch;
  if (batch) {
    clearTimeout(add.timer);
    add.seq++;
    updateBatchSummary();
    $("add-state").hidden = true;
    $("add-start").disabled = $("add-later").disabled = false;
  }
  $("add-more").disabled = rows.length >= ROWS_MAX;
}
function rowErrorEl(input: HTMLInputElement): HTMLElement | null { return input.closest(".comp-row")?.querySelector(".comp-row-err") || null; }
function clearRowError(input: HTMLInputElement) { const el = rowErrorEl(input); if (el) el.textContent = ""; input.classList.remove("bad"); input.removeAttribute("title"); }
function flagRowError(input: HTMLInputElement, msg: string) { const el = rowErrorEl(input); if (el) el.textContent = msg; input.classList.add("bad"); input.title = msg; }
// Enter in a filled row appends the next row (the keyboard path to a
// batch); Shift+Enter (like Ctrl+Enter, the button's printed hint)
// submits with the dialog's primary choice. The form-submit an Enter in
// an input would fire natively is suppressed — the key belongs to the
// row. Tab moves between rows natively.
$("add-urls").addEventListener("keydown", (e) => {
  const input = target(e) as HTMLInputElement;
  if (!input.classList.contains("comp-url") || e.key !== "Enter") return;
  e.preventDefault();
  if (e.shiftKey || e.ctrlKey || e.metaKey) { if (!$("add-start").disabled) submitAdd(true); return; }
  if (input.value.trim()) addComposerRow();
});
// A multi-line paste splits across rows starting at the row that received
// it: N lines fill N rows (creating what is missing, capping at the soft
// limit), and the focus lands on the last one — the owner's "10 lines
// pasted into row 1 auto-create 10 rows" path. A single-line paste keeps
// the native behavior: row 1 probes it exactly as before.
$("add-urls").addEventListener("paste", (e) => {
  const input = target(e) as HTMLInputElement;
  if (!input.classList.contains("comp-url")) return;
  const text = e.clipboardData?.getData("text") || "";
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    // The single-row era's one convenience kept verbatim: a one-line
    // [01-50] pattern expands at once through the batch add. In a batch
    // it stays in its row — the batch submit expands it server-side.
    if (/\[\d+-\d+\]/.test(text) && composerRows().length === 1) {
      e.preventDefault();
      void invoke("add_links", { text, later: false }).then((n) => {
        if (!n) return toast("No links found in what you pasted", "err");
        $("dlg-add").close();
        if (state.view !== "all" && state.view !== "active") state.view = "all";
        toast(`Adding ${n} download${n === 1 ? "" : "s"}`, "dl");
      }).catch(() => toast("No links found in what you pasted", "err"));
    }
    return;
  }
  e.preventDefault();
  const rows = composerRows();
  const at = Math.max(0, rows.indexOf(input));
  let last: HTMLInputElement | null = null;
  for (let i = 0; i < lines.length; i++) {
    const row = rows[at + i] || addComposerRow("", false);
    if (!row) break;
    row.value = lines[i];
    last = row;
  }
  renderComposerMode();
  last?.focus();
  last?.closest(".comp-row")?.scrollIntoView({ block: "nearest" });
});
// Per-row remove: the last remaining row is protected (row 1 carries no
// X at all), focus hands to the row that took this one's place, and a
// return to one row re-enters the single-file behavior (probe included).
$("add-urls").addEventListener("click", (e) => {
  const x = target(e).closest<HTMLElement>(".comp-row-x");
  if (!x) return;
  const row = x.closest<HTMLElement>(".comp-row");
  const rows = composerRows();
  const at = rows.indexOf(row?.querySelector("input.comp-url") as HTMLInputElement);
  row?.remove();
  renderComposerMode();
  const after = composerRows();
  (after[Math.min(at, after.length - 1)] || after[0])?.focus();
  if (after.length === 1 && $("add-url").value.trim()) { add.info = null; add.probedUrl = ""; probe(); }
});
// Typing clears the row's submit-time error state and keeps the batch
// summary's filled count live; row 1's own input listener keeps the
// single-file probe debounce.
$("add-urls").addEventListener("input", (e) => {
  const input = target(e) as HTMLInputElement;
  if (!input.classList.contains("comp-url")) return;
  clearRowError(input);
  if (composerRows().length > 1) updateBatchSummary();
});
$("add-more").onclick = () => addComposerRow();
// Opt-in: switching back to SwiftDL after copying a download link offers to download it.
let lastClip = "";
window.addEventListener("focus", async () => {
  if (!state.settings?.watchClipboard || $("dlg-add").open || $("dlg-settings").open) return;
  const u = await readClip();
  if (!u || u === lastClip) return;
  // The old hardcoded extension list is replaced by the gate (spec §10.3):
  // a file link is offered only when its group is on. Links with no
  // extension (plain pages) never offered, exactly as today. Magnet links
  // follow the Torrents group now (Session 25 §3) — the same rule the
  // extension's magnet click follows; other media pages stay explicit-
  // intent flows outside the gate.
  const gate = takesOver(u, state.settings?.fileTypeGroups);
  const fileLink = gateExtOf(u) !== "";
  const magnet = /^magnet:/i.test(u);
  if (magnet && !torrentTakes(state.settings?.fileTypeGroups)) return;
  const media = magnet || (await invoke("is_media_url", { url: u }).catch(() => false));
  if (!media && !(fileLink && gate.takes)) return;
  lastClip = u;
  openComposer();
});
const readClip = (): Promise<string | undefined> => (navigator.clipboard?.readText?.() || Promise.resolve("")).then(firstUrl).catch(() => undefined);
function setState(kind: "idle" | "loading" | "error" | "done", msg = "") {
  const el = $("add-state");
  el.className = `comp-state ${kind === "error" ? "err" : ""}`;
  el.innerHTML = kind === "loading" ? `<span class="spinner"></span>Fetching file details…` : kind === "error" ? `${icon("alert")}${esc(msg)}` : kind === "idle" ? `SwiftDL+ checks the file's name and size before downloading.` : "";
  el.hidden = kind === "done";
  $("add-start").disabled = $("add-later").disabled = kind !== "done";
}
function renderChips() {
  const i = add.info;
  const folder = add.dir.split(/[\\/]/).filter(Boolean).slice(-2).join(" / ") || add.dir;
  $("add-chips").innerHTML = i ? [
    `<span class="chip">${icon("hash")}<span>${i.size != null ? bytes(i.size) : "Unknown size"}</span></span>`,
    `<select id="add-cat" title="Category" aria-label="Category">${Object.keys(CATS).map((c) => `<option${c === add.cat ? " selected" : ""}>${c}</option>`).join("")}</select>`,
    i.resumable ? `<span class="chip ok">${icon("bolt")}<span>Up to ${state.settings?.connections || 8} connections</span></span>` : `<span class="chip warn">${icon("info")}<span>Single connection, no resume</span></span>`,
    `<button type="button" class="chip" id="add-folder" title="${esc(add.dir)}">${icon("folder")}<span>${esc(folder)}</span>${icon("chevDown")}</button>`,
  ].join("") : "";
  // The Category selector is editable (spec §6): choosing one re-classifies
  // the download and re-targets the save folder exactly like download.ts —
  // unless the folder was picked by hand.
  const cat = $("add-cat") as HTMLSelectElement | null;
  if (cat) {
    cat.value = add.cat;
    cat.onchange = () => {
      add.cat = cat.value;
      if (!add.dirTouched) add.dir = catDir(settings(), cat.value);
      const c = CATS[cat.value] || CATS.Other;
      $("add-tile").innerHTML = `<div class="ftile">${icon(c.icon)}</div>`;
      renderChips();
    };
  }
}
async function probe() {
  // The batch never probes one URL: with more than one row the add is a
  // batch add (each file's details come from its own server at submit),
  // so validation happens per row then. An in-flight probe from the
  // single-row era is discarded by renderComposerMode's add.seq bump.
  if (composerRows().length > 1) return;
  const url = $("add-url").value.trim();
  if (!/^(https?:\/\/|ftp:\/\/|magnet:\?)\S+/i.test(url)) { add.info = null; add.probedUrl = ""; $("add-file").hidden = true; renderChips(); if (url) setState("error", "Paste a web link (http://, https:// or ftp://) or a magnet link"); else setState("idle"); return; }
  // A playlist page: choose which videos, and video or audio.
  if (await invoke("is_playlist_url", { url }).catch(() => false)) {
    $("dlg-add").close();
    openPlaylist(url);
    return;
  }
  // A Metalink lists several mirrors of one file: download from all of them.
  if (/\.(meta4|metalink)(\?|#|$)/i.test(url)) {
    try {
      const [name, n] = await invoke("add_metalink", { url });
      $("dlg-add").close();
      if (state.view !== "all" && state.view !== "active") state.view = "all";
      toast(`Downloading ${esc(name)} from ${n} address${n === 1 ? "" : "es"}`, "dl");
    } catch (e) { setState("error", `Couldn't read that Metalink: ${e}`); }
    return;
  }
  const seq = ++add.seq;
  // Video sites need a quality and torrents a file choice: their own window.
  const special = await invoke("is_media_url", { url }).catch(() => false) || await invoke("is_torrent_url", { url, filename: null }).catch(() => false);
  if (special) {
    $("dlg-add").close();
    invoke("open_new_download", { url });
    return;
  }
  setState("loading");
  try {
    const info = await invoke("probe_url", { url, headers: add.headers });
    if (seq !== add.seq) return;
    const suggested = /\.[a-z0-9]{2,5}$/i.test(add.suggest) ? add.suggest.split(/[\\/]/).pop()! : "";
    const name = suggested || info.filename;
    const category = suggested ? catOf(name, settings().categories) : info.category;
    const resolved = suggested ? { ...info, filename: name, category, dir: catDir(settings(), category) } : info;
    add.info = resolved;
    add.probedUrl = url;
    add.cat = resolved.category;
    if (!add.dirTouched) add.dir = resolved.dir;
    // A name from the extension (e.g. the video page's title) beats a
    // generic server name like "videoplayback".
    $("add-filename").value = name;
    $("add-tile").innerHTML = ftile(resolved);
    $("add-sub").textContent = host(url);
    $("add-file").hidden = false;
    renderChips();
    setState("done");
  } catch (e) {
    if (seq !== add.seq) return;
    add.info = null; add.probedUrl = ""; $("add-file").hidden = true; renderChips();
    setState("error", `Couldn't reach that link: ${e}`);
  }
}
// ---------- playlists ----------
type PlEntry = { url: string; title: string; duration: number | null };
const pl = { items: [] as PlEntry[], picked: new Set<string>(), mode: "high" };
const length = (s: number | null) => (s ? (s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}` : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`) : "");
function renderPlaylist() {
  $("pl-chips").querySelectorAll<HTMLElement>("[data-m]").forEach((c) => c.classList.toggle("on", c.dataset.m === pl.mode));
  $("pl-list").innerHTML = pl.items.map((f) => `<label class="grab-row"><input type="checkbox" data-u="${esc(f.url)}"${pl.picked.has(f.url) ? " checked" : ""}><span class="gn" title="${esc(f.title)}">${esc(f.title)}</span><span class="gh">${length(f.duration)}</span></label>`).join("");
  const n = pl.picked.size;
  $("pl-go").disabled = !n;
  $("pl-go").textContent = n ? `Download ${n} video${n === 1 ? "" : "s"}` : "Download";
  $("pl-all").textContent = pl.items.length && pl.picked.size === pl.items.length ? "Select none" : "Select all";
}
async function openPlaylist(url: string) {
  pl.items = []; pl.picked.clear(); pl.mode = "high";
  $("pl-title").textContent = "";
  $("pl-state").textContent = "Reading the playlist…";
  renderPlaylist();
  $("dlg-playlist").showModal();
  try {
    const info = await invoke("probe_playlist", { url });
    pl.items = info.entries; pl.picked = new Set(info.entries.map((e) => e.url));
    $("pl-title").textContent = info.title;
    $("pl-state").textContent = `${info.entries.length} videos`;
    renderPlaylist();
  } catch (e) { $("pl-state").textContent = `Couldn't read that playlist: ${e}`; }
}
$("pl-x").onclick = () => $("dlg-playlist").close();
$("pl-chips").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-m]"); if (b) { pl.mode = b.dataset.m!; renderPlaylist(); } });
$("pl-list").addEventListener("change", (e) => { const i = target(e) as HTMLInputElement; if (i.dataset.u) { i.checked ? pl.picked.add(i.dataset.u) : pl.picked.delete(i.dataset.u); renderPlaylist(); } });
$("pl-all").onclick = () => { pl.picked = pl.picked.size === pl.items.length ? new Set() : new Set(pl.items.map((e) => e.url)); renderPlaylist(); };
$("pl-go").onclick = async () => {
  const entries = pl.items.filter((e) => pl.picked.has(e.url)).map((e) => ({ url: e.url, title: e.title }));
  const n = await invoke("add_playlist", { entries, mode: pl.mode }).catch(() => 0);
  $("dlg-playlist").close();
  if (state.view !== "all" && state.view !== "active") state.view = "all";
  toast(`Adding ${n} download${n === 1 ? "" : "s"}`, "dl");
};

// ---------- find files on a page ----------
type Found = { url: string; name: string };
const grab = { all: [] as Found[], picked: new Set<string>(), cat: "File", q: "" };
const looksLikeFile = (n: string) => /\.[a-z0-9]{2,5}$/i.test(n) && !/\.(html?|php|aspx?|jsp|js|css|json|xml|map)$/i.test(n);
function grabVisible(): Found[] {
  const query = grab.q.trim().toLowerCase();
  return grab.all.filter((f) => (grab.cat === "File" ? looksLikeFile(f.name) : grab.cat === "All" ? true : looksLikeFile(f.name) && catOf(f.name, state.settings?.categories) === grab.cat)
    && (!query || f.name.toLowerCase().includes(query) || f.url.toLowerCase().includes(query)));
}
function renderGrab() {
  const list = grabVisible();
  const cats = ["File", ...Object.keys(CATS).filter((c) => c !== "Other" && grab.all.some((f) => looksLikeFile(f.name) && catOf(f.name, state.settings?.categories) === grab.cat)), "All"];
  $("grab-chips").innerHTML = cats.map((c) => `<button type="button" class="chip${c === grab.cat ? " on" : ""}" data-c="${c}" aria-pressed="${c === grab.cat}"><span>${c === "File" ? "All files" : c === "All" ? "Every link" : c}</span></button>`).join("");
  // A row whose group is off gets a quiet "browser keeps" tag (spec §10.3);
  // clicking still adds — that's explicit intent.
  const keeps = (name: string) => {
    const g = takesOver(name, state.settings?.fileTypeGroups);
    return g.takes ? "" : `<span class="gk">${icon("info")}<span>browser keeps</span></span>`;
  };
  $("grab-list").innerHTML = list.map((f) => `<label class="grab-row"><input type="checkbox" data-u="${esc(f.url)}"${grab.picked.has(f.url) ? " checked" : ""}><span class="gn" title="${esc(f.url)}">${esc(f.name || f.url)}</span>${keeps(f.name || f.url)}<span class="gh">${esc(host(f.url))}</span></label>`).join("") || `<p class="muted" style="padding:10px 12px">Nothing here.</p>`;
  const n = grab.picked.size;
  if (grab.all.length) $("grab-state").textContent = `${list.length} shown · ${n} selected`;
  $("grab-go").disabled = !n;
  $("grab-go").textContent = n ? `Download ${n} file${n === 1 ? "" : "s"}` : "Download";
  $("grab-all").textContent = list.length && list.every((f) => grab.picked.has(f.url)) ? "Select none" : "Select all";
}
let grabRequest = 0;
async function loadGrab() {
  const request = ++grabRequest;
  const url = $("grab-url").value.trim();
  if (!/^https?:\/\//i.test(url)) return;
  $("grab-state").textContent = "Reading the page…";
  try {
    const found = await invoke("grab_page", { url });
    if (request !== grabRequest) return;
    grab.all = found;
    grab.picked.clear();
    $("grab-state").textContent = grab.all.length ? `${grabVisible().length} files on this page` : "No links found on this page";
    renderGrab();
  } catch (e) { if (request === grabRequest) $("grab-state").textContent = `Couldn't read that page: ${e}`; }
}
$("add-grab").onclick = () => {
  const url = $("add-url").value.trim();
  $("dlg-add").close();
  $("grab-url").value = /^https?:\/\//i.test(url) ? url : "";
  grabRequest++; grab.all = []; grab.picked.clear(); grab.cat = "File"; grab.q = ""; $("grab-filter").value = ""; $("grab-state").textContent = ""; renderGrab();
  $("dlg-grab").showModal();
  $("grab-url").focus();
  if ($("grab-url").value) loadGrab();
};
$("grab-x").onclick = () => $("dlg-grab").close();
$("grab-url").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); loadGrab(); } });
$("grab-url").addEventListener("paste", () => setTimeout(loadGrab, 50));
$("grab-filter").addEventListener("input", () => { grab.q = $("grab-filter").value; renderGrab(); });
$("grab-chips").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-c]"); if (b) { grab.cat = b.dataset.c!; renderGrab(); } });
$("grab-list").addEventListener("change", (e) => { const i = target(e) as HTMLInputElement; if (i.dataset.u) { i.checked ? grab.picked.add(i.dataset.u) : grab.picked.delete(i.dataset.u); renderGrab(); } });
$("grab-all").onclick = () => { const list = grabVisible(); const all = list.every((f) => grab.picked.has(f.url)); list.forEach((f) => (all ? grab.picked.delete(f.url) : grab.picked.add(f.url))); renderGrab(); };
$("grab-go").onclick = async () => {
  const n = await invoke("add_links", { text: [...grab.picked].join("\n"), later: false }).catch(() => 0);
  $("dlg-grab").close();
  if (state.view !== "all" && state.view !== "active") state.view = "all";
  toast(`Adding ${n} download${n === 1 ? "" : "s"}`, "dl");
};
// (the multi-row batch, E) The multi-line paste handler that lived here —
// an immediate add_links on any multi-line or pattern paste — is retired
// with the batch rows: a multi-line paste now SPLITS across the rows (the
// delegated handler in the composer block above), reviewed before
// anything is added, and the one-line [01-50] pattern keeps its old
// immediate expansion through the same handler. Row 1's input listener
// keeps the single-file probe debounce.
$("add-url").addEventListener("input", () => { clearTimeout(add.timer); add.timer = window.setTimeout(probe, 400); });
$("add-chips").addEventListener("click", async (e) => {
  if (!target(e).closest<HTMLElement>("#add-folder")) return;
  const dir = await call("pick_folder", { start: add.dir || null });
  if (dir) { add.dir = dir; add.dirTouched = true; renderChips(); }
});
// Advanced options: the only disclosure in the composer (spec §6) — it holds
// exactly Mirrors and SHA-256, starts collapsed, and toggling only flips the
// body's hidden state so whatever was typed survives (same contract as the
// per-download window's #c-adv). revealAdv() expands it (a blocked submit
// needs its field visible and focusable).
const revealAdv = () => {
  if ($("add-adv-body").hidden) {
    $("add-adv").setAttribute("aria-expanded", "true");
    $("add-adv-body").hidden = false;
  }
};
$("add-adv").onclick = () => {
  const open = $("add-adv").getAttribute("aria-expanded") === "true";
  $("add-adv").setAttribute("aria-expanded", String(!open));
  $("add-adv-body").hidden = open;
};
$("add-mirrors").addEventListener("input", () => $("add-mirrors").classList.remove("bad"));
$("add-sum").addEventListener("input", () => $("add-sum").classList.remove("bad"));
$("add-paste").onclick = async () => {
  const u = await readClip();
  if (!u) return toast("No link on the clipboard");
  // In a batch, the clipboard's link fills the first empty row (or grows
  // one); alone, row 1 keeps its exact probe path.
  if (composerRows().length > 1) {
    const empty = composerRows().find((r) => !r.value.trim());
    const row = empty || addComposerRow("", false);
    if (row) { row.value = u; row.focus(); }
    return;
  }
  $("add-url").value = u; probe();
};
$("add-x").onclick = () => $("dlg-add").close();
$("add-later").onclick = () => submitAdd(false);
$("form-add").addEventListener("submit", (e) => { e.preventDefault(); if (!$("add-start").disabled) submitAdd(true); });
$("dlg-add").addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !$("add-start").disabled) { e.preventDefault(); submitAdd(true); } });
$("dlg-add").addEventListener("close", () => { add.seq++; setTimeout(nextPending, 150); });
async function submitAdd(start: boolean) {
  // (the multi-row batch, E) The batch path — more than one row: every
  // non-empty row must be a web/ftp/magnet link and unique within the
  // batch ("Duplicate of row N", 1-based); the first bad row takes focus
  // with its message and NOTHING is added until it is fixed or removed —
  // the classic, predictable block. The whole batch then rides the
  // dialog's existing now-vs-later choice (Download = start now; Download
  // later = the basket) through the one batch add path. An empty row is
  // skipped, not an error.
  const inputs = composerRows();
  if (inputs.length > 1) {
    const seen = new Map<string, number>();
    const valid: string[] = [];
    const flagged: HTMLInputElement[] = [];
    inputs.forEach((input, i) => {
      clearRowError(input);
      const v = input.value.trim();
      if (!v) return;
      if (!/^(https?:\/\/|ftp:\/\/|magnet:\?)\S+$/i.test(v)) { flagRowError(input, "Not a web, ftp or magnet link"); flagged.push(input); return; }
      const dupe = seen.get(v);
      if (dupe !== undefined) { flagRowError(input, `Duplicate of row ${dupe}`); flagged.push(input); return; }
      seen.set(v, i + 1);
      valid.push(v);
    });
    const firstBad = flagged[0] || null;
    if (firstBad) { firstBad.focus(); return; } // blocked: fix or remove the row
    if (!valid.length) return;
    const n = await call("add_links", { text: valid.join("\n"), later: !start });
    $("dlg-add").close();
    if (state.view !== "all" && state.view !== "active") state.view = "all";
    toast(start ? `Adding ${n} download${n === 1 ? "" : "s"}` : `Added ${n} download${n === 1 ? "" : "s"} for later`, start ? "dl" : "ok");
    return;
  }
  const filename = $("add-filename").value.trim();
  if (!filename) return;
  // Advanced values validate exactly like the per-download window: a SHA-256
  // is 64 letters and digits; mirrors are http(s) links. A bad one expands
  // the disclosure (it may be hidden) and focuses its field instead of
  // submitting — the error is never silent.
  const sum = $("add-sum").value.trim().toLowerCase();
  if (sum && !/^[a-f0-9]{64}$/.test(sum)) { revealAdv(); $("add-sum").classList.add("bad"); $("add-sum").title = "A SHA-256 is 64 letters and digits"; $("add-sum").focus(); return; }
  const mirrors = $("add-mirrors").value.split(/[\s,]+/).filter(Boolean);
  if (mirrors.some((m) => !/^https?:\/\/\S+$/i.test(m))) { revealAdv(); $("add-mirrors").classList.add("bad"); $("add-mirrors").title = "Mirrors are http(s) links, separated by spaces or commas"; $("add-mirrors").focus(); return; }
  // Session 13 (the owner's feasibility note answered): the dialog's own
  // probe — the fetch that already ran to check the link while it was
  // typed — carried the file's size, and passing it along is what makes a
  // Download-later item state its weight with NO new data transaction
  // (a fresh fetch the moment the queue is merely viewed would be one;
  // this is not). The guard: only the probed file's own URL may carry its
  // size (an edited link never inherits the previous file's weight), an
  // unknown size (probe failed, magnet, RPC/batch add) passes null and
  // rides the honesty rule as before — and the model's number stays what
  // it always was, a display-truth the engine's own probe overwrites
  // with the authoritative total at the first transfer.
  const size = add.info && add.probedUrl === $("add-url").value.trim() ? add.info.size : null;
  const id = await call("add_download", { req: { url: $("add-url").value.trim(), filename, dir: add.dir || settings().downloadDir, headers: add.headers, start, size, checksum: sum || null, mirrors } });
  $("dlg-add").close();
  if (state.view !== "all" && state.view !== "active") state.view = "all";
  select(id);
  toast(start ? `Downloading ${esc(filename)}` : `${esc(filename)} added for later`, start ? "dl" : "ok");
}
function nextPending() {
  if ($("dlg-add").open) return;
  const inc = state.pending.shift();
  if (!inc) return;
  const headers: Header[] = [];
  if (inc.cookies) headers.push(["Cookie", inc.cookies]);
  if (inc.referrer) headers.push(["Referer", inc.referrer]);
  if (inc.userAgent) headers.push(["User-Agent", inc.userAgent]);
  openComposer({ url: inc.url, headers, filename: inc.filename });
}

// ---------- settings ----------
// Interface size: the whole window scales (the download windows keep their size).
// The whole page is zoomed by the app: CSS zoom made the layout taller than the
// window, cutting off its bottom when maximized (#29).
const applyScale = (pct?: number) => { invoke("set_zoom", { percent: pct && pct >= 80 && pct <= 160 ? pct : 100 }).catch(() => {}); };
let setScale = 100, setDebridProvider = "realdebrid", setVideoDef = "ask", setSponsor = "off";
function renderSponsor() { $("set-sponsor").querySelectorAll<HTMLElement>("[data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === setSponsor)); }
$("set-sponsor").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-v]"); if (b) { setSponsor = b.dataset.v!; renderSponsor(); } });
function renderVideoDef() { $("set-videodef").querySelectorAll<HTMLElement>("[data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === setVideoDef)); }
$("set-videodef").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-v]"); if (b) { setVideoDef = b.dataset.v!; renderVideoDef(); } });
// The local API needs a secret: make one when it is turned on without one.
const apiHint = () => { $("set-api-hint").textContent = `Web remote: http://127.0.0.1:${$("set-api-port").value || 6800}   ·   For tools: /jsonrpc`; };
$("set-api").addEventListener("change", () => {
  if ($("set-api").checked && !$("set-api-secret").value.trim()) {
    $("set-api-secret").value = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
});
$("set-api-port").addEventListener("input", apiHint);
function renderScale() { $("set-scale").querySelectorAll<HTMLElement>("[data-v]").forEach((b) => b.classList.toggle("on", Number(b.dataset.v) === setScale)); }
$("set-scale").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-v]"); if (b) { setScale = Number(b.dataset.v); renderScale(); applyScale(setScale); } });
function renderDebridProvider() { $("set-debrid-provider").querySelectorAll<HTMLElement>("[data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === setDebridProvider)); }
$("set-debrid-provider").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-v]"); if (b) { setDebridProvider = b.dataset.v!; renderDebridProvider(); } });
let setDir = "", setLimitKib = 0, setThemeChoice = "system", setFontFamily = "inter", setSeed = "stop", setWhenDone = "nothing", setStartAt = 0;
function renderWhenDone() {
  $("set-whendone").querySelectorAll<HTMLElement>("[data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === setWhenDone));
}
$("set-whendone").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-v]"); if (b) { setWhenDone = b.dataset.v!; renderWhenDone(); } });
// Automatic update checks, staged in the form until Save.
let setUpdateInterval = 12;
function renderUpdateInterval() {
  const on = $("set-auto-check-updates").checked;
  $("set-update-interval").querySelectorAll<HTMLButtonElement>("[data-v]").forEach((b) => {
    b.classList.toggle("on", Number(b.dataset.v) === setUpdateInterval);
    b.disabled = !on;
  });
}
$("set-update-interval").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-v]"); if (b) { setUpdateInterval = Number(b.dataset.v); renderUpdateInterval(); } });
$("set-auto-check-updates").addEventListener("change", renderUpdateInterval);
// "Start at 02:00" means the next 02:00: tonight, or tomorrow if it has passed.
function nextTime(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
  return d.getTime();
}
function renderStartAt() {
  const on = setStartAt > Date.now();
  $("set-startat").value = on ? new Date(setStartAt).toTimeString().slice(0, 5) : "";
  $("set-startat-hint").textContent = on ? `Downloads wait until ${new Date(setStartAt).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}` : "Downloads wait until this time, once";
}
$("set-startat").addEventListener("change", () => { setStartAt = $("set-startat").value ? nextTime($("set-startat").value) : 0; renderStartAt(); });
$("set-startat-clear").addEventListener("click", () => { setStartAt = 0; renderStartAt(); });
// Session 4 (queue-control pack, spec §5.4): the time-triggered "Shut
// down computer at" schedule, staged exactly like Start-at above — the
// switch is the state, the remembered local moment survives while it is
// off, and nothing reaches the backend until Save. The pure derivations
// (input value, parse, hint, the save-time problem) live in util.ts,
// run by the §20b matrix.
let setShutdownOn = false, setShutdownAt = 0;
function renderShutdown() {
  $("set-shutdown").checked = setShutdownOn;
  $("set-shutdown-at").value = localInputOf(setShutdownAt);
  $("set-shutdown-at").disabled = !setShutdownOn;
  $("set-shutdown-clear").disabled = !setShutdownOn;
  $("set-shutdown-hint").textContent = shutdownHint(setShutdownOn, setShutdownAt, Date.now());
}
$("set-shutdown").addEventListener("change", () => { setShutdownOn = $("set-shutdown").checked; renderShutdown(); });
$("set-shutdown-at").addEventListener("change", () => { setShutdownAt = parseLocalInput($("set-shutdown-at").value); renderShutdown(); });
$("set-shutdown-clear").addEventListener("click", () => { setShutdownAt = 0; renderShutdown(); });
// Session 4 (spec §5.2): the queue-order explainer's way back to the one
// ordering surface — close the dialog (the close handler restores the
// theme/scale preview exactly like Cancel, so nothing staged here is
// saved) and show the unified list, cleared of view filters and search so
// the waiting rows (and their grips) are the first thing seen.
$("set-queue-list").onclick = () => { $("dlg-settings").close(); state.view = "all"; state.search = ""; $("h-search-input").value = ""; render(); };
function renderSeed() {
  $("set-seed").querySelectorAll<HTMLElement>("[data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === setSeed));
}
$("set-seed").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-v]"); if (b) { setSeed = b.dataset.v!; renderSeed(); } });
function renderThemeChoice() {
  $("set-theme").querySelectorAll<HTMLElement>("[data-v]").forEach((b) => b.classList.toggle("on", b.dataset.v === setThemeChoice));
}
function renderFontChoice() {
  const sel = $("set-font") as HTMLSelectElement;
  if (sel.value !== setFontFamily) sel.value = setFontFamily; // the styled .dd's label follows the value setter
}
// The dropdown's change is the whole preview flow: a known key applies at
// once; Save keeps it, Cancel/close restores the saved one (restoreTheme).
$("set-font").addEventListener("change", () => {
  const v = ($("set-font") as HTMLSelectElement).value;
  if (!Object.hasOwn(FONT_STACKS, v)) return;
  setFontFamily = v;
  applyFontFamily(v);
});
// The app's own dropdown (util.ts styledSelect) — the menu lists every name
// in its own typeface (.font-menu, styles.css).
styledSelect($("set-font") as HTMLSelectElement);
// Picking a theme previews it at once; Cancel puts the saved one back.
$("set-theme").addEventListener("click", (e) => {
  const b = target(e).closest<HTMLElement>("[data-v]");
  if (!b) return;
  setThemeChoice = b.dataset.v!;
  renderThemeChoice();
  window.setTheme(setThemeChoice);
});
const restoreTheme = () => { window.setTheme(settings().theme); applyScale(settings().uiScale); applyFontFamily(settings().fontFamily); };
$("dlg-settings").addEventListener("cancel", restoreTheme); // Escape
$("dlg-settings").addEventListener("close", () => { restoreTheme(); applyScale(state.settings?.uiScale); });
function openSettings(tab = "general") {
  const s = settings();
  setThemeChoice = s.theme || "system";
  renderThemeChoice();
  setFontFamily = s.fontFamily || "inter";
  renderFontChoice();
  applyFontFamily(setFontFamily);
  setSeed = s.seedUntil || "stop";
  renderSeed();
  setWhenDone = s.whenDone || "nothing";
  renderWhenDone();
  $("set-queues").value = Object.entries(s.queues || {}).map(([name, limit]) => `${name} = ${limit}`).join("\n");
  setStartAt = s.startAt || 0;
  // Session 4: the scheduled shutdown re-seeds from the saved settings on
  // every open — unsaved edits (and the staged form itself) never survive
  // a Cancel, so a cancelled dialog can never arm or disarm a shutdown.
  setShutdownOn = !!s.shutdownEnabled;
  setShutdownAt = s.shutdownAt || 0;
  renderShutdown();
  $("set-daily-start").value = s.dailyStart || "";
  $("set-daily-end").value = s.dailyEnd || "";
  renderStartAt();
  setDir = s.downloadDir; $("set-dir").textContent = setDir;
  $("set-sort").checked = s.sortIntoCategories;
  setCats = structuredClone(s.categories?.length ? s.categories : defaultCategories());
  $("set-cats-panel").hidden = true;
  renderCats();
  setTypes = structuredClone(s.fileTypeGroups?.length ? s.fileTypeGroups : defaultFileTypeGroups());
  typeExpanded.clear();
  renderTypes();
  $("set-takeover").checked = s.takeOverDownloads ?? true;
  $("set-ask").checked = s.askBeforeDownload;
  // UX-POLISH-SPEC §5: staged like every General toggle — seeded from the
  // saved preference on open, saved on Save, dropped on Cancel/Escape.
  $("set-adv-opts").checked = !!s.showAdvancedDownloadOptions;
  $("set-clear-confirm").checked = !!s.confirmClearCompleted;
  $("set-notify").checked = s.notifyOnComplete;
  $("set-notify-sounds").checked = s.notifySounds;
  $("set-clip").checked = s.watchClipboard;
  $("set-startup").checked = s.runAtStartup;
  $("set-extract").checked = s.extractArchives;
  $("set-proxy").value = s.proxy || "";
  $("set-bind").value = s.bindAddress || "";
  $("set-debrid").value = s.debridToken || "";
  setDebridProvider = s.debridProvider || "realdebrid";
  renderDebridProvider();
  setScale = s.uiScale || 100;
  renderScale();
  setVideoDef = s.videoDefault || "ask";
  $("set-subs").value = s.videoSubtitles || "";
  setSponsor = s.videoSponsorblock || "off";
  renderSponsor();
  $("set-vinfo").checked = s.videoEmbedInfo ?? true;
  renderVideoDef();
  $("set-auto-check-updates").checked = s.autoCheckUpdates !== false;
  setUpdateInterval = UPDATE_INTERVALS.includes(s.updateIntervalHours) ? s.updateIntervalHours : 12;
  renderUpdateInterval();
  $("set-check-update").disabled = checking || installBusy();
  setUpdateStatus(checking ? "Checking…" : s.skippedUpdateVersion ? `Version ${s.skippedUpdateVersion} is skipped. Check for updates to look again.` : `You have version ${state.version}.`);
  $("set-api").checked = s.apiEnabled;
  $("set-api-port").value = String(s.apiPort || 6800);
  $("set-api-secret").value = s.apiSecret || "";
  $("set-api-lan").checked = s.apiLan;
  apiHint();
  $("set-offer").checked = s.offerExtension;
  $("set-progress-win").checked = s.showProgressWindow;
  $("set-tray").checked = s.closeToTray;
  loadIntegration();
  $("set-conns").value = String(s.connections);
  $("set-concurrent").value = String(s.maxConcurrent);
  setLimitKib = s.speedLimitKib;
  renderLimits();
  $("set-err").textContent = "";
  showTab(tab);
  $("dlg-settings").showModal();
}
function renderLimits() {
  $("set-limits").innerHTML = LIMITS.map((k) => `<button type="button" data-k="${k}" class="${k === setLimitKib ? "on" : ""}">${k ? bytes(k * 1024) + "/s" : "Off"}</button>`).join("");
  const c = $("set-limit-custom");
  if (document.activeElement !== c) c.value = LIMITS.includes(setLimitKib) ? "" : String(setLimitKib);
}
$("set-limits").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-k]"); if (b) { setLimitKib = Number(b.dataset.k); renderLimits(); } });
$("set-limit-custom").addEventListener("input", (e) => { setLimitKib = Math.max(0, Number.parseInt($("set-limit-custom").value, 10) || 0); renderLimits(); });
function showTab(tab: string) {
  $("set-err").textContent = "";
  $("set-nav").querySelectorAll<HTMLElement>("[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  document.querySelectorAll<HTMLElement>("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab));
  // Nothing to save on these tabs (Browser has a setting only once the store listing exists).
  ($("dlg-settings").querySelector(".set-foot") as HTMLElement).hidden = tab === "about" || (tab === "browser" && !(state.integration?.browsers || []).some((b) => b.autoOffer && storeLive(b)));
}
$("set-nav").addEventListener("click", (e) => { const b = target(e).closest<HTMLElement>("[data-tab]"); if (b) showTab(b.dataset.tab!); });
document.querySelectorAll<HTMLElement>(".stepper").forEach((st) => st.addEventListener("click", (e) => {
  const b = target(e).closest<HTMLElement>("[data-d]");
  if (!b) return;
  const input = $(st.dataset.for!);
  input.value = String(Math.min(+input.max, Math.max(+input.min, (+input.value || 0) + Number(b.dataset.d))));
}));
// ---------- Settings → Categories (#30) ----------
// Each category's folder (a name inside the download folder, or a full path)
// and file types. An extension belongs to one category, so typing it into one
// takes it out of the others.
let setCats: Category[] = [];
const parseExts = (v: string) => [...new Set(v.split(/[\s,;]+/).map((e) => e.trim().replace(/^\*?\./, "").toLowerCase()).filter(Boolean))];
function catsSummary() {
  const changed = JSON.stringify(setCats) !== JSON.stringify(defaultCategories());
  $("set-cats-sum").textContent = changed ? "Your own folders and file types" : "Folders and file types for each category";
}
function renderCats() {
  $("set-cats").innerHTML = setCats.map((c, i) => `<div class="cat-row">
    <span class="cat-name">${icon((CATS[c.name] || CATS.Other).icon, true)}${esc(c.name)}</span>
    <span class="cat-folder"><input class="txt" data-i="${i}" data-f="folder" value="${esc(c.folder)}" placeholder="Download folder" spellcheck="false" autocomplete="off" title="${esc(c.folder)}"><button type="button" class="sq-btn" data-pick="${i}" title="Choose a folder">${icon("folder")}</button></span>
    <input class="txt" data-i="${i}" data-f="ext" value="${esc(c.extensions.join(", "))}" placeholder="None" spellcheck="false" autocomplete="off">
  </div>`).join("");
  catsSummary();
}
$("set-cats-edit").onclick = () => { const p = $("set-cats-panel"); p.hidden = !p.hidden; $("set-cats-edit").textContent = p.hidden ? "Edit…" : "Done"; };
$("set-cats-reset").onclick = () => { setCats = defaultCategories(); renderCats(); };
$("set-cats").addEventListener("input", (e) => {
  const t = target(e) as HTMLInputElement;
  const c = setCats[Number(t.dataset.i)];
  if (!c) return;
  if (t.dataset.f === "folder") { c.folder = t.value; t.title = t.value; }
  else c.extensions = parseExts(t.value);
  catsSummary();
});
// Leaving a file-types box: take its extensions out of the other categories.
$("set-cats").addEventListener("change", (e) => {
  const t = target(e) as HTMLInputElement;
  if (t.dataset.f !== "ext") return;
  const c = setCats[Number(t.dataset.i)];
  const moved: string[] = [];
  for (const o of setCats) {
    if (o === c) continue;
    const keep = o.extensions.filter((x) => !c.extensions.includes(x));
    if (keep.length !== o.extensions.length) { moved.push(`.${o.extensions.filter((x) => !keep.includes(x)).join(", .")} from ${o.name}`); o.extensions = keep; }
  }
  renderCats();
  if (moved.length) toast(`Moved ${moved.join("; ")} to ${c.name}`, "ok");
});
$("set-cats").addEventListener("click", async (e) => {
  const b = target(e).closest<HTMLElement>("[data-pick]");
  if (!b) return;
  const c = setCats[Number(b.dataset.pick)];
  const d = await call("pick_folder", { start: isAbsolute(c.folder) ? c.folder : setDir || null });
  if (d) { c.folder = d; renderCats(); }
});
// ---------- Settings → File types ----------
// The gate's editor of record (spec §10.1): six group rows (Torrents joined
// as the sixth in Session 25), each with a switch and an expandable list
// editor. Staged like every other tab: Save writes and bumps the revision;
// Cancel restores.
const GROUP_COVERS: Record<string, string> = {
  Videos: "mp4, mkv, webm … and audio like mp3, flac",
  Documents: "pdf, docx, xlsx, pptx …",
  Compressed: "zip, rar, 7z, tar …",
  Pictures: "jpg, png, webp, svg …",
  Torrents: "magnet links and .torrent files",
  Others: "programs, installers and unknown types",
};
const GROUP_ICONS: Record<string, string> = { Videos: "catVideo", Documents: "catDoc", Compressed: "catArchive", Pictures: "catPicture", Torrents: "catTorrent", Others: "catOther" };
let setTypes: FileTypeGroup[] = [];
const typeExpanded = new Set<string>();
function typesSummary() {
  const off = setTypes.filter((g) => !g.on).map((g) => g.name).join(", ");
  $("types-hint").textContent = off ? `${off} off — the browser keeps those` : "SwiftDL+ takes over every file type";
}
// Re-rendering replaces every control, so keyboard users would lose their
// place after each toggle. `focus` puts it back: "g<i>-switch" (the group's
// toggle), "g<i>-add" (the add input), "g<i>-x<ext>" (a chip's ×, after a
// remove), or "g<i>-edit" (the Edit…/Done button).
function focusTypes(which: string) {
  const el = $("types-groups").querySelector<HTMLElement>(`[data-f="${which}"]`);
  if (el) { el.focus(); if (el instanceof HTMLInputElement && el.type === "checkbox") el.checked = el.defaultChecked; }
}
function renderTypes() {
  $("types-groups").innerHTML = setTypes.map((g) => {
    const i = setTypes.indexOf(g);
    const open = typeExpanded.has(g.name);
    const dim = !g.on && !open ? " dim" : "";
    return `<div class="ft-group${dim}" data-g="${esc(g.name)}">
      <label class="set-row ft-head">
        <span class="ft-ic" aria-hidden="true">${icon(GROUP_ICONS[g.name] || "file", true)}</span>
        <span class="sr-text"><b>${esc(g.name)}</b><span>${esc(GROUP_COVERS[g.name] || "")}</span></span>
        <button type="button" class="link-btn ft-edit" data-t="${i}" data-f="g${i}-edit">${open ? "Done" : "Edit…"}</button>
        <span class="switch"><input type="checkbox" data-t="${i}" data-f="g${i}-switch" ${g.on ? "checked" : ""} aria-label="Take over ${esc(g.name)}"><i></i></span>
      </label>
      <div class="ft-editor" ${open ? "" : "hidden"}>
        <div class="ft-chips">${g.extensions.map((e, j) => `<span class="chip">${icon("hash")}<span>${esc(e)}</span><button type="button" class="ft-x" data-t="${i}" data-x="${esc(e)}" data-f="g${i}-x${j}" aria-label="Remove ${esc(e)}">${icon("x")}</button></span>`).join("")}</div>
        <input class="txt ft-add" data-t="${i}" data-f="g${i}-add" placeholder="Add, like txt or .iso" spellcheck="false" autocomplete="off" aria-label="Add an extension to ${esc(g.name)}">
      </div>
    </div>`;
  }).join("");
  typesSummary();
}
// "Edit…" toggles the list editor for that group only. The button that was
// clicked keeps focus through the re-render.
$("types-groups").addEventListener("click", (e) => {
  const b = target(e).closest<HTMLElement>("[data-t]");
  if (!b) return;
  const g = setTypes[Number(b.dataset.t)];
  if (!g) return;
  if (b.classList.contains("ft-edit")) {
    typeExpanded.has(g.name) ? typeExpanded.delete(g.name) : typeExpanded.add(g.name);
    renderTypes();
    focusTypes(`g${b.dataset.t}-edit`);
  } else if (b.classList.contains("ft-x")) {
    const gone = b.dataset.x || "";
    const at = g.extensions.indexOf(gone); // where it sat among the chips
    g.extensions = g.extensions.filter((x) => x !== gone);
    renderTypes();
    // Focus the × that now sits where the removed one was (Tab continues
    // from there), or the add input when the last chip went.
    focusTypes(g.extensions.length ? `g${b.dataset.t}-x${Math.min(at, g.extensions.length - 1)}` : `g${b.dataset.t}-add`);
  }
});
// The switch rows are labels, so a change arrives here; keep focus on the
// same control after the re-render. Only checkbox rows toggle: the add
// input also carries data-t but is not a switch.
$("types-groups").addEventListener("change", (e) => {
  const t = target(e) as HTMLInputElement;
  if (t.tagName !== "INPUT" || t.type !== "checkbox" || !t.dataset.t) return;
  const g = setTypes[Number(t.dataset.t)];
  if (!g) return;
  g.on = t.checked;
  renderTypes();
  focusTypes(`g${t.dataset.t}-switch`);
});
// Typing an extension adds a chip; Enter commits, blur commits. A blur
// commit must not steal focus from wherever the user tabbed to, so only
// the Enter path refocuses the (re-rendered) add input.
$("types-groups").addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const t = target(e) as HTMLInputElement;
  if (!t.classList.contains("ft-add")) return;
  e.preventDefault();
  commitAdd(t, true);
});
$("types-groups").addEventListener("blur", (e) => {
  const t = target(e) as HTMLInputElement;
  if (t.classList.contains("ft-add")) commitAdd(t);
}, true);
function commitAdd(input: HTMLInputElement, refocus = false) {
  const g = setTypes[Number(input.dataset.t)];
  const v = input.value.trim().toLowerCase().replace(/^\*?\./, "");
  input.value = "";
  if (!g || !v) return;
  // An extension belongs to one group: adding it here takes it out of the
  // others, like the categories editor.
  const moved: string[] = [];
  for (const o of setTypes) {
    if (o === g || !o.extensions.includes(v)) continue;
    o.extensions = o.extensions.filter((x) => x !== v);
    moved.push(`.${v} from ${o.name}`);
  }
  if (!g.extensions.includes(v)) g.extensions.push(v);
  renderTypes();
  if (refocus) focusTypes(`g${input.dataset.t}-add`); // Enter commit: stay put for the next entry
  if (moved.length) toast(`Moved ${moved.join(", ")} to ${g.name}`, "ok");
}
// Reset asks first (spec §10.1); the shared confirm dialog does the asking.
$("types-reset").onclick = () => {
  const dlg = $("dlg-delete");
  $("del-title").textContent = "Reset file types?";
  $("del-text").textContent = "All groups go back on with their original lists. Your own lists are replaced.";
  $("del-files-row").hidden = true;
  $("del-ok").textContent = "Reset";
  dlg.returnValue = "";
  dlg.onclose = () => {
    if (dlg.returnValue !== "ok") return;
    setTypes = defaultFileTypeGroups();
    renderTypes();
  };
  dlg.showModal();
};

// ---------- Connect your phone ----------
// A QR code for the web remote, on this PC's network address, with the
// secret in the link so the phone is signed in at once.
async function showPhone() {
  const dlg = $("dlg-phone"), body = $("phone-body");
  const render = (p: PhoneLink) => {
    if (p.state === "ready" && p.qr) {
      body.innerHTML = `<div class="phone-qr">${p.qr}</div>
        <ol><li>Join the same Wi-Fi as this PC.</li><li>Point your phone's camera at the code and open the link.</li><li>Add it to your home screen to come back in one tap.</li></ol>
        <div class="phone-url">${esc(p.url || "")}</div>
        <p class="phone-warn">Anyone who scans this code on your Wi-Fi can control SwiftDL+. To stop that, change the secret in Local API below.</p>`;
    } else if (p.state === "restart") {
      body.innerHTML = `<p>SwiftDL+ needs to restart once to open the connection for your phone. Downloads continue after the restart.</p><button type="button" class="btn primary" id="phone-restart">Restart SwiftDL+</button>`;
      $("phone-restart").onclick = () => invoke("restart_app");
    } else if (p.state === "offline") {
      body.innerHTML = `<p>This PC doesn't seem to be on a network right now. Connect it to Wi-Fi or a cable, then try again.</p>`;
    } else {
      body.innerHTML = `<p>Your phone opens a page from SwiftDL+ over your Wi-Fi: paste a link there and it downloads on this PC, and you can follow and pause downloads.</p>
        <p class="phone-warn">This turns on the Local API for your network, with a long random secret. Only do this on a network you trust: the connection isn't encrypted.</p>
        <button type="button" class="btn primary" id="phone-on">Turn on and show the code</button>`;
      $("phone-on").onclick = async () => {
        const p2 = await invoke("connect_phone");
        const s = (state.settings = (await invoke("get_state")).settings);
        // Keep the open Settings form in step, or saving it would undo this.
        $("set-api").checked = s.apiEnabled;
        $("set-api-lan").checked = s.apiLan;
        $("set-api-secret").value = s.apiSecret;
        render(p2);
      };
    }
  };
  render(await invoke("phone_link"));
  if (!dlg.open) dlg.showModal();
}
$("set-phone").onclick = () => showPhone();

// ---------- Connect an AI assistant (MCP) ----------
// Assistants start SwiftDL's own program with --mcp; it talks to this app
// through the local API. Shows the line to paste for Claude Code, and the
// config for Claude Desktop and other MCP apps.
async function showAi(enable = false) {
  const dlg = $("dlg-ai"), body = $("ai-body");
  const a = await invoke("ai_setup", { enable });
  if (enable) {
    const s = (state.settings = (await invoke("get_state")).settings);
    $("set-api").checked = s.apiEnabled;
    $("set-api-secret").value = s.apiSecret;
  }
  if (a.state === "off") {
    body.innerHTML = `<p>An assistant like Claude can then download links for you ("download this video in 1080p") and tell you how your downloads are going. Downloads run in SwiftDL+ as usual.</p>
      <p class="phone-warn">This turns on the Local API on this PC only, with a random secret.</p>
      <button type="button" class="btn primary" id="ai-on">Turn on</button>`;
    $("ai-on").onclick = () => showAi(true);
  } else if (a.state === "restart") {
    body.innerHTML = `<p>SwiftDL+ needs to restart once to open the connection. Downloads continue after the restart.</p><button type="button" class="btn primary" id="ai-restart">Restart SwiftDL+</button>`;
    $("ai-restart").onclick = () => invoke("restart_app");
  } else {
    const exe = a.exe;
    const cli = `claude mcp add swiftdl -- "${exe}" --mcp`;
    const json = JSON.stringify({ mcpServers: { swiftdl: { command: exe, args: ["--mcp"] } } }, null, 2);
    body.innerHTML = `<h4>Claude Code</h4><div class="code"><pre>${esc(cli)}</pre><button type="button" class="btn sm" data-copy="cli">Copy</button></div>
      <h4>Claude Desktop and other apps</h4><div class="code"><pre>${esc(json)}</pre><button type="button" class="btn sm" data-copy="json">Copy</button></div>
      <p class="try">In Claude Desktop, add this in Settings → Developer → Edit Config, then restart it. Then try: "Download the latest Ubuntu ISO with SwiftDL+."</p>`;
    body.querySelectorAll<HTMLElement>("[data-copy]").forEach((b) => (b.onclick = async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy === "cli" ? cli : json); b.textContent = "Copied"; } catch { toast("Couldn't copy: select the text instead"); }
    }));
  }
  if (!dlg.open) dlg.showModal();
}
$("set-ai").onclick = () => showAi();
$("set-browse").onclick = async () => { const d = await call("pick_folder", { start: setDir || null }); if (d) { setDir = d; $("set-dir").textContent = d; } };
$("set-cancel").onclick = () => { restoreTheme(); $("dlg-settings").close(); };
async function saveSettings(s: Settings) {
  await call("set_settings", { settings: s });
  // The backend tidies some values (categories), so keep its copy.
  try { state.settings = (await invoke("get_state")).settings; } catch { state.settings = s; }
  scheduleUpdateChecks();
  render();
}
$("form-settings").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("set-err").textContent = "";
  // Session 4 (spec §5.4): the time-triggered shutdown saves only a real
  // future local moment — never a switch armed with nothing to fire, never
  // a moment already gone. The Queue panel is where the fields live — the
  // stale Speed-tab switch the Session 0 audit recorded is gone for every
  // queue validation below too.
  const shutdownErr = shutdownProblem(setShutdownOn, setShutdownAt, Date.now());
  if (shutdownErr) {
    showTab("queue");
    $("set-err").textContent = shutdownErr;
    (setShutdownAt ? $("set-shutdown-at") : $("set-shutdown")).focus();
    return;
  }
  if (!!$("set-daily-start").value !== !!$("set-daily-end").value) {
    showTab("queue");
    $("set-err").textContent = "Set both daily window times, or clear both.";
    ($("set-daily-start").value ? $("set-daily-end") : $("set-daily-start")).focus();
    return;
  }
  const queues: Record<string, number> = Object.create(null);
  for (const line of $("set-queues").value.split("\n").map((line: string) => line.trim()).filter(Boolean)) {
    const match = /^(.*?)\s*=\s*(\d+)$/.exec(line);
    const name = match ? match[1].trim() : "";
    if (!match || !name || name.length > 60 || Number(match[2]) < 1 || Number(match[2]) > 10 || Object.hasOwn(queues, name)) {
      showTab("queue");
      $("set-err").textContent = "Use one unique queue per line: name = limit (1–10).";
      $("set-queues").focus();
      return;
    }
    queues[name] = Number(match[2]);
  }
  const clamp = (v: string, lo: number, hi: number, d: number) => Math.min(hi, Math.max(lo, Number.parseInt(v, 10) || d));
  await saveSettings({
    downloadDir: setDir || settings().downloadDir,
    sortIntoCategories: $("set-sort").checked,
    categories: setCats,
    fileTypeGroups: setTypes,
    fileTypesRev: settings().fileTypesRev || 0,
    takeOverDownloads: $("set-takeover").checked,
    connections: clamp($("set-conns").value, 1, 32, 8),
    maxConcurrent: clamp($("set-concurrent").value, 1, 10, 1),
    queues,
    speedLimitKib: setLimitKib,
    askBeforeDownload: $("set-ask").checked,
    showAdvancedDownloadOptions: $("set-adv-opts").checked,
    confirmClearCompleted: $("set-clear-confirm").checked,
    notifyOnComplete: $("set-notify").checked,
    notifySounds: $("set-notify-sounds").checked,
    watchClipboard: $("set-clip").checked,
    runAtStartup: $("set-startup").checked,
    extractArchives: $("set-extract").checked,
    proxy: $("set-proxy").value.trim(),
    bindAddress: $("set-bind").value.trim(),
    debridProvider: setDebridProvider,
    debridToken: $("set-debrid").value.trim(),
    uiScale: setScale,
    videoDefault: setVideoDef,
    videoSubtitles: $("set-subs").value.trim(),
    videoSponsorblock: setSponsor,
    videoEmbedInfo: $("set-vinfo").checked,
    apiEnabled: $("set-api").checked && !!$("set-api-secret").value.trim(),
    apiPort: clamp($("set-api-port").value, 1024, 65535, 6800),
    apiSecret: $("set-api-secret").value.trim(),
    apiLan: $("set-api-lan").checked && $("set-api-secret").value.trim().length >= 12,
    offerExtension: $("set-offer").checked,
    showProgressWindow: $("set-progress-win").checked,
    closeToTray: $("set-tray").checked,
    onboardingDismissed: settings().onboardingDismissed,
    theme: setThemeChoice,
    fontFamily: setFontFamily,
    seedUntil: setSeed,
    whenDone: setWhenDone,
    startAt: setStartAt,
    dailyStart: $("set-daily-start").value,
    dailyEnd: $("set-daily-end").value,
    shutdownEnabled: setShutdownOn,
    shutdownAt: setShutdownAt,
    autoCheckUpdates: $("set-auto-check-updates").checked,
    updateIntervalHours: setUpdateInterval,
    skippedUpdateVersion: settings().skippedUpdateVersion,
  });
  $("dlg-settings").close();
  toast("Settings saved", "ok");
});

// ---------- data ----------
// Network graph Session 1 (the pack's data model): every sample is stamped
// with its ARRIVAL time at receive — one Date.now() per event (the source
// sends no sample times; the downloads event IS the 500 ms tick, backend
// ticker / mock parity). Retention is time-bounded on BOTH histories (the
// 60 s window + the minimal 2 s buffer, history.ts) so the windows truly
// advance: while an item is paused nothing is pushed for it, and its old
// samples age out on their stamps — absence, never fabricated samples.
function ingest(items: Item[]) {
  state.items = items;
  const now = Date.now();
  let total = 0;
  for (const it of items) {
    if (it.status !== "downloading") continue;
    const h = state.speedHist.get(it.id) || [];
    pushSample(h, it.speed || 0, now);
    state.speedHist.set(it.id, h);
    total += it.speed || 0;
  }
  pushSample(state.totalHist, total, now);
  pruneHistories(now, items);
  render();
}
// The retention pass: both histories drop samples older than the window +
// buffer, and a per-item entry whose samples have fully aged out leaves
// the map once its item is gone — the histories stay bounded over the
// app's lifetime (no per-download residue accumulates, SPEC §6).
function pruneHistories(now: number, items: Item[]) {
  pruneSamples(state.totalHist, now);
  const live = new Set(items.map((it) => it.id));
  for (const [id, h] of state.speedHist) {
    pruneSamples(h, now);
    if (!h.length && !live.has(id)) state.speedHist.delete(id);
  }
}
// Updates: checked a few seconds after start, then on the interval from
// Settings. A skipped version stays quiet; the next one shows again.
let update: UpdateInfo | null = null;
// Legacy only: older builds kept the skipped version here. Migrated to
// Settings on boot, then removed (see migrateSkippedUpdate).
const SKIP_KEY = "swiftdl.skipUpdate";
const UPDATE_INTERVALS = [1, 6, 12, 24];
const updateIntervalHours = () => {
  const h = settings().updateIntervalHours;
  return UPDATE_INTERVALS.includes(h) ? h : 12;
};
// The install's phase lives here, not in renderUpdate's arguments, so a
// periodic re-check or a re-render can never wipe an in-progress banner.
type Phase =
  | { kind: "idle" }
  | { kind: "downloading"; downloaded: number; total: number | null }
  | { kind: "verifying" }
  | { kind: "starting" }
  | { kind: "error"; message: string };
let phase: Phase = { kind: "idle" };
let checking = false;
const installBusy = () => phase.kind !== "idle" && phase.kind !== "error";
const notSkipped = () => update?.version !== (settings().skippedUpdateVersion || "");
function setUpdateStatus(text: string) {
  $("set-update-status").textContent = text;
}
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));
async function persistSkippedVersion(version: string) {
  await invoke("set_skipped_update_version", { version });
  if (state.settings) state.settings.skippedUpdateVersion = version;
}
function clearLegacySkipKey() {
  try { localStorage.removeItem(SKIP_KEY); } catch {}
}
// One-time move of the old localStorage skip into Settings, before any
// update check is scheduled. A failed write keeps the key for the next boot.
async function migrateSkippedUpdate() {
  let legacy = "";
  try { legacy = localStorage.getItem(SKIP_KEY) || ""; } catch { return; }
  if (!legacy) return;
  if (settings().skippedUpdateVersion) { clearLegacySkipKey(); return; }
  try {
    await persistSkippedVersion(legacy);
    clearLegacySkipKey();
  } catch {}
}
let updateTimeout: ReturnType<typeof setTimeout> | null = null;
let updateTimer: ReturnType<typeof setInterval> | null = null;
let appliedCheck: { on: boolean; hours: number } | null = null;
// Applies the saved automatic-check settings to the timers. Unchanged
// settings leave the timers alone, so unrelated saves don't shift checks.
function scheduleUpdateChecks() {
  const on = settings().autoCheckUpdates !== false;
  const hours = updateIntervalHours();
  if (appliedCheck && appliedCheck.on === on && appliedCheck.hours === hours) return;
  const wasOn = appliedCheck?.on ?? false;
  if (updateTimeout) { clearTimeout(updateTimeout); updateTimeout = null; }
  if (updateTimer) { clearInterval(updateTimer); updateTimer = null; }
  appliedCheck = { on, hours };
  if (!on) return;
  // An interval-only change replaces the recurring timer without an extra
  // check a few seconds later.
  if (!wasOn) updateTimeout = setTimeout(() => { void checkUpdate("auto"); }, 5000);
  updateTimer = setInterval(() => { void checkUpdate("auto"); }, hours * 3_600_000);
}
function renderUpdate() {
  const card = $("update");
  // A busy install keeps its banner even if this version was skipped.
  card.hidden = !update || (!installBusy() && !notSkipped());
  if (card.hidden || !update) return;
  if (phase.kind !== "idle" && phase.kind !== "error") {
    const label =
      phase.kind === "downloading" ? "Downloading the update…"
      : phase.kind === "verifying" ? "Checking the download…"
      : "Installing update. SwiftDL will restart.";
    // The live region only ever carries the phase; the ticking percent goes
    // to its own plain span, so screen readers hear the phase, not the noise.
    card.innerHTML = `<span class="ob-icon">${icon("download")}</span>
      <span class="ob-text"><b>SwiftDL+ ${esc(update.version)} is available</b><span class="up-status" aria-live="polite">${esc(label)}</span><span class="up-percent"></span></span>
      <span class="up-progress" role="progressbar" aria-label="Update download" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden></span>`;
    return;
  }
  if (phase.kind === "error") {
    card.innerHTML = `<span class="ob-icon">${icon("download")}</span>
      <span class="ob-text"><b>Update failed</b><span class="up-status" aria-live="polite" title="${esc(phase.message)}">${esc(phase.message)}</span></span>
      <span class="ob-actions"><button class="link-btn" data-notes>Open release page</button><button class="link-btn" data-install>Retry</button><button class="sq-btn" data-skip title="Skip this version">${icon("x")}</button></span>
      <span class="up-progress" hidden></span>`;
    return;
  }
  const install = update.canInstall ? "Install and restart" : "Get it";
  card.innerHTML = `<span class="ob-icon">${icon("download")}</span>
    <span class="ob-text"><b>SwiftDL+ ${esc(update.version)} is available</b><span class="up-status">You have ${esc(state.version)}</span></span>
    <span class="ob-actions"><button class="link-btn" data-notes>What's new</button><button class="link-btn" data-install>${install}</button><button class="sq-btn" data-skip title="Skip this version">${icon("x")}</button></span>
    <span class="up-progress" role="progressbar" aria-label="Update download" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden></span>`;
}
function fmtMb(bytes: number) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
/** The bar inside the update banner; only its value and the percent change here. */
function renderProgress(p: { downloaded: number; total: number | null }) {
  if (phase.kind !== "downloading") return;
  phase.downloaded = p.downloaded;
  if (p.total != null) phase.total = p.total;
  const card = $("update"), bar = card.querySelector(".up-progress") as HTMLElement | null;
  const percentEl = card.querySelector(".up-percent");
  if (!bar) return;
  const total = phase.total;
  bar.hidden = total == null || total === 0;
  if (total != null && total > 0) {
    const percent = Math.min(100, Math.max(0, (p.downloaded / total) * 100));
    bar.style.width = `${percent}%`;
    bar.setAttribute("aria-valuenow", String(Math.round(percent)));
    const of = `${fmtMb(p.downloaded)} of ${fmtMb(total)}`;
    bar.setAttribute("aria-valuetext", of);
    if (percentEl) percentEl.textContent = ` ${Math.round(percent)}%, ${of}`;
  } else if (percentEl) {
    percentEl.textContent = ` ${fmtMb(p.downloaded)}`;
  }
}
async function checkUpdate(source: "auto" | "manual" | "recovery" = "auto") {
  if (checking || installBusy()) return;
  checking = true;
  $("set-check-update").disabled = true;
  setUpdateStatus("Checking…");
  try {
    if (source === "manual") {
      // Looking again means the skipped version counts no more, even if
      // this check fails or finds nothing newer.
      try {
        if (settings().skippedUpdateVersion) await persistSkippedVersion("");
        clearLegacySkipKey();
      } catch (err) {
        setUpdateStatus(`Couldn't check for updates: ${errText(err)}`);
        return;
      }
      let fresh: UpdateInfo | null;
      try { fresh = await invoke("check_update"); } catch (err) {
        // An install started meanwhile already owns the banner and status.
        if (!installBusy()) setUpdateStatus(`Couldn't check for updates: ${errText(err)}`);
        return;
      }
      // The install may have started while this check was in flight; its
      // result is stale then, and must not overwrite the busy banner.
      if (installBusy()) return;
      if (phase.kind === "error" && fresh?.version !== update?.version) phase = { kind: "idle" };
      update = fresh;
      renderUpdate();
      setUpdateStatus(fresh ? `Version ${fresh.version} is available.` : "SwiftDL+ is up to date.");
      return;
    }
    let fresh: UpdateInfo | null;
    try { fresh = await invoke("check_update"); } catch { return; }
    if (installBusy()) return;
    // Automatic checks turned off while this one was in flight: drop it.
    if (source === "auto" && settings().autoCheckUpdates === false) return;
    if (phase.kind === "error" && fresh?.version !== update?.version) phase = { kind: "idle" };
    update = fresh;
    renderUpdate();
    if (source === "recovery") setUpdateStatus(fresh ? `Version ${fresh.version} is available.` : "SwiftDL+ is up to date.");
  } finally {
    checking = false;
    $("set-check-update").disabled = installBusy();
    // An automatic check doesn't own the Settings status line; put the
    // plain summary back if it left "Checking…" behind.
    if (source === "auto" && $("set-update-status").textContent === "Checking…") {
      const skipped = settings().skippedUpdateVersion || "";
      setUpdateStatus(skipped ? `Version ${skipped} is skipped. Check for updates to look again.` : `You have version ${state.version}.`);
    }
  }
}
$("set-check-update").addEventListener("click", () => { void checkUpdate("manual"); });
$("update").addEventListener("click", async (e) => {
  const b = (e.target as HTMLElement).closest("button");
  if (!b || !update) return;
  if (b.hasAttribute("data-notes")) invoke("open_url", { url: update.page });
  else if (b.hasAttribute("data-skip")) {
    // A busy install keeps its banner; only an idle or failed one can skip.
    if (installBusy()) return;
    try {
      await persistSkippedVersion(update.version);
      phase = { kind: "idle" };
      renderUpdate();
    } catch {
      toast("Couldn't skip this version", "err");
    }
  } else if (b.hasAttribute("data-install")) {
    // Without an in-place install the backend only opens the release page;
    // open it here so the banner never claims to be downloading.
    if (!update.canInstall) { invoke("open_url", { url: update.page }); return; }
    phase = { kind: "downloading", downloaded: 0, total: update.size || null };
    renderUpdate();
    try {
      await invoke("install_update", { version: update.version });
      phase = { kind: "idle" };
      renderUpdate();
    } catch (err) {
      phase = { kind: "error", message: String(err) };
      renderUpdate();
      // The release may have moved since the banner was shown; the error text
      // stays up, but Retry and the banner must reflect the new release.
      checkUpdate("recovery");
    }
  }
});
// Progress for an in-place update, streamed by the installer download. Tauri
// does not promise the event lands before the invoke reply, so a late event
// must never light the banner up on its own: only an install in flight listens.
listen("update-progress", (e) => {
  const { phase: kind, downloaded, total } = e.payload;
  if (phase.kind !== "downloading" && phase.kind !== "verifying") return;
  if (kind === "downloading") {
    renderProgress({ downloaded, total });
  } else if (kind === "verifying" || kind === "starting") {
    if (phase.kind !== kind) {
      phase = kind === "verifying" ? { kind: "verifying" } : { kind: "starting" };
      renderUpdate();
    }
  }
}).catch(() => {});

// ---------- Session 5 (queue-control pack): the shutdown warning + the failure review ----------
// The backend owns the whole lifecycle (the countdown event carries the
// deadline and the postpone step); the dialog only renders it. The pure
// phrases (the warning line, the seconds counter, the review labels) live
// in util.ts and run in the §21b matrix.
let sdDeadline = 0;
let sdTimer: number | null = null;
function renderSdCount() {
  const left = sdDeadline - Date.now();
  $("sd-count").textContent = countdownText(left);
  // Reduced motion keeps the count a plain text update (never an animated
  // ring or bar); it is content, not animation, and it needs no motion.
  if (left <= 0) { $("sd-count").textContent = "turning off…"; stopSdTimer(); }
}
function stopSdTimer() {
  if (sdTimer !== null) { clearInterval(sdTimer); sdTimer = null; }
}
function openShutdownWarning(at: number, deadline: number, priorHold: boolean, postponeMs: number) {
  sdDeadline = deadline;
  $("sd-title").textContent = "Turning off this computer";
  $("sd-text").textContent = shutdownWarningText(at);
  $("sd-cancel").textContent = "Cancel shutdown";
  // The postpone label rides the backend's named constant, and the button
  // carries the honest restore note: a prior manual hold stays held.
  $("sd-postpone").textContent = `Postpone ${Math.round(postponeMs / 60000)} minutes`;
  $("sd-postpone").hidden = false;
  $("sd-count").hidden = false;
  renderSdCount();
  stopSdTimer();
  sdTimer = window.setInterval(renderSdCount, 250);
  const dlg = $("dlg-shutdown");
  dlg.returnValue = "";
  // The pre-countdown queue state tells the user what a cancel restores.
  $("sd-cancel").title = priorHold ? "The queue stays paused — it was paused before the shutdown" : "Downloads resume as the schedule allows";
  dlg.onclose = () => {
    stopSdTimer();
    // Esc ("" ) reads as Cancel too: the safe direction — an accidental
    // keypress must never be what powers off the machine.
    if (dlg.returnValue === "postpone") {
      call("postpone_shutdown");
      toast("Shutdown postponed — the countdown is off", "ok");
    } else {
      call("cancel_shutdown");
      toast(priorHold ? "Shutdown cancelled — the queue stays paused" : "Shutdown cancelled — downloads resume as the schedule allows", "ok");
    }
  };
  dlg.showModal();
}
function openShutdownHeld(reason: string) {
  stopSdTimer();
  $("sd-title").textContent = "Shutdown stopped";
  $("sd-text").textContent = `${reason} Nothing will turn off.`;
  $("sd-cancel").textContent = "Keep downloads paused";
  $("sd-postpone").hidden = true;
  $("sd-count").hidden = true;
  const dlg = $("dlg-shutdown");
  dlg.returnValue = "";
  dlg.onclose = () => {
    // The only way out of a held fault: cancel (which releases the
    // operation's own pauses back to waiting).
    call("cancel_shutdown");
    toast("Shutdown cancelled — downloads resume as the schedule allows", "ok");
  };
  dlg.showModal();
}
listen("shutdown-op", (e) => {
  const op = e.payload;
  if (op.phase === "countdown") openShutdownWarning(op.at, op.deadline, op.priorHold, op.postponeMs);
  else if (op.phase === "held") openShutdownHeld(op.reason || "The shutdown could not continue.");
  else if (op.phase === "off") {
    // The OS request is out (its own grace is the final backstop); close
    // the warning and say so.
    stopSdTimer();
    if ($("dlg-shutdown").open) $("dlg-shutdown").close();
    toast("Turning off this computer…", "info");
  } else if (op.phase === "stale") {
    toast("The scheduled shutdown time passed while SwiftDL+ was closed — it was cancelled", "info");
  }
}).catch(() => {});

// The after-finish review gate (model doc §7): the failed list derives
// from the authoritative items, re-derived on every downloads event while
// the gate is open, so a failure that appeared after the gate opened
// shows up on its own.
function renderReviewList() {
  const failed = state.items.filter((i) => i.status === "error");
  $("rv-text").textContent = failed.length === 1
    ? "1 download failed. Retry it, remove it from the list, or acknowledge it and run the action anyway."
    : `${failed.length} downloads failed. Retry them, remove them from the list, or acknowledge them and run the action anyway.`;
  $("rv-list").innerHTML = failed.map((i) => `<div class="rv-row"><span class="rv-name">${esc(i.filename)}</span><span class="rv-err">${esc(i.error || "Failed")}</span></div>`).join("");
}
function openReview(kind: string) {
  const labels = reviewLabels(kind);
  $("rv-title").textContent = labels.title;
  $("rv-proceed").textContent = labels.proceed;
  $("rv-cancel").textContent = labels.cancel;
  renderReviewList();
  const dlg = $("dlg-review");
  dlg.returnValue = "";
  dlg.onclose = () => {
    const v = dlg.returnValue || "cancel";
    if (v === "retry") {
      const n = state.items.filter((i) => i.status === "error").length;
      call("resolve_when_done", { action: "retry" });
      toast(`Retrying ${n} failed download${n === 1 ? "" : "s"}`, "ok");
    } else if (v === "remove") {
      call("resolve_when_done", { action: "remove" });
      toast("Failed downloads removed", "ok");
    } else if (v === "proceed") {
      call("resolve_when_done", { action: "proceed" });
    } else {
      // Esc and the Don't-X button both drop the action honestly —
      // nothing fires because a dialog closed.
      call("resolve_when_done", { action: "cancel" });
      toast("The after-finish action was cancelled", "info");
    }
  };
  dlg.showModal();
}
listen("when-done-review", (e) => openReview(e.payload.kind)).catch(() => {});
async function boot() {
  hydrate();
  const s = await invoke("get_state");
  state.settings = s.settings;
  window.setTheme(s.settings.theme);
  applyFontFamily(s.settings.fontFamily);
  // Toolbar-refinement Session 03: correct the toolbar squares' artwork to
  // the resolved theme on cold start (Session 10: the boot-time scroll
  // affordance call retired with the scrolling composition).
  refreshToolbarArt();
  applyScale(s.settings.uiScale);
  state.pending = s.pending;
  state.version = s.version;
  $("version").textContent = `Version ${s.version}`;
  // §8, the owner's second report: the version beside the brand in the
  // sidebar — exactly the state's string, faded.
  $("brand-ver").textContent = s.version;
  ingest(s.items);
  nextPending();
  loadIntegration();
  // Every 2 s until a browser connects, so adding the extension shows up at
  // once; after that a slow check is enough. Also on coming back to the
  // window. Skipped while hidden (the focus/visibility listeners below
  // refresh it the moment the window returns).
  let tick = 0;
  setInterval(() => { if (document.hidden) return; if (!state.integration?.lastSeen || ++tick % 8 === 0) loadIntegration(); }, 2000);
  window.addEventListener("focus", () => { loadIntegration(); if (hiddenDirty) { hiddenDirty = false; render(); } });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && hiddenDirty) { hiddenDirty = false; render(); } });
  await migrateSkippedUpdate();
  scheduleUpdateChecks();
  await listen("downloads", (e) => { ingest(e.payload); if ($("dlg-review").open) renderReviewList(); if (($("dlg-torrent") as HTMLDialogElement).open) tfUpdate(); });
  // A one-time setting finished (when-done fired, or the queue's start time came).
  // Session 2: a settings event can also carry the queue hold (Pause/Resume
  // queue persist it), so the toolbar re-derives from the new authority.
  await listen("settings", (e) => { state.settings = e.payload; applyFontFamily(e.payload.fontFamily); scheduleUpdateChecks(); if ($("dlg-settings").open) openSettings(); render(); });
  await listen("incoming", () => invoke("get_state").then((s) => { state.pending.push(...s.pending); nextPending(); }));
  // "Manage in SwiftDL" from the extension popup: a second launch passed
  // --filetypes to this window. Cold starts read the same wish at boot below.
  await listen("filetypes", () => openSettings("types"));
  // Session 8.2 (NOTIFICATIONS-SPEC §4): a download's OS notification was
  // clicked — select it here so its detail shows (the inspector is the
  // detail surface), without changing any download state. The download may
  // be gone or filtered out by then; select()/render() drop it in that
  // case, and nothing else changes.
  await listen("show-download", (e) => { if (byId(e.payload)) select(e.payload); });
  if (await invoke("filetypes_requested").catch(() => false)) openSettings("types");
  setInterval(() => {
    if (!state.items.some((i) => i.status === "downloading")) {
      // The aggregate's live timeline at idle: real zeros stamped at their
      // arrival and time-bounded like every other sample (Session 1 keeps
      // the Session 6 pattern — the honest zero-push — intact).
      const now = Date.now();
      pushSample(state.totalHist, 0, now);
      pruneSamples(state.totalHist, now);
      // The model keeps its truthful zero samples while hidden; only the
      // redraw of a graph nobody can see is skipped (Session 10.2, measured
      // pass — the draw resumes on the visibilitychange render above).
      if (document.hidden) { hiddenDirty = true; return; }
      drawNetGraph();
    }
  }, 500);
  addEventListener("resize", () => render());
}
boot();
