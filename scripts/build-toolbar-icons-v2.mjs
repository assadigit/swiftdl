// Toolbar icons v2 — the corrected custom hybrid family (v2.2 visual-fidelity
// correction, Session 11).
//
// The approved populated concept (1574.png / APPROVED-POPULATED-LIGHT.png)
// draws the toolbar in a custom HYBRID language: bold filled silhouettes
// (the pause bars, the speaker cone, the folder) balanced with outlined
// structure (the tray, the resume ring, the calendar, the gauge, the power
// ring, the trash) on one optical box with one stroke weight. The original
// pack artwork shared that direction but drifted on four silhouettes
// (Start/Pause/Resume/Open Folder) and mixed 2.5–5.0 stroke widths; the
// Session 10 Material Symbols substitution is a generic library, which the
// v2.2 brief rules out. This script authors the family to the concept:
//
//   - one 64-grid, one 48-px optical box centred at (32, 32);
//   - two stroke weights only — 5.5 for silhouettes, 4 for inner details —
//     round caps and joins everywhere;
//   - one ink pair per theme (primary / secondary) plus the state colors
//     (the emerald card's white, the shutdown red, the standby orange);
//   - filled + outlined details balanced per glyph, never a font glyph.
//
// It emits the vendored source of truth
//   assets/swiftdl-plus/toolbar-icons-v2/svg/   (24 baked SVGs)
// and the app's byte-identical bundled copies
//   app/ui/public/icons/toolbar/svg/
// Deterministic and offline: the glyphs below are the whole input.
//
// Usage: node scripts/build-toolbar-icons-v2.mjs
import { mkdirSync, writeFileSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VENDOR = join(root, "assets", "swiftdl-plus", "toolbar-icons-v2");
const SRC = join(VENDOR, "svg");
const APP = join(root, "app", "ui", "public", "icons", "toolbar", "svg");

// The inks. `p` = primary (the slate silhouette ink), `s` = secondary (the
// quieter detail ink), `w` = the on-emerald white. The two power states
// carry their reference colors (the pack's #DC4949 / #D99032 — the app's
// token layer adapts the ring and label around them).
export const INK = {
  light: { p: "#26384E", s: "#6C7D91", w: "#FFFFFF", red: "#DC4949", amber: "#D99032" },
  dark: { p: "#E4EAF1", s: "#9EADBE", w: "#FFFFFF", red: "#E0605A", amber: "#E6A040" },
};

// A glyph is a list of primitives on the 64-grid. `d` paths: `stroke` draws
// the outline (round caps/joins), `fill` paints the shape; `ink` names the
// INK slot. Weights: 5.5 silhouette / 4 detail — nothing else.
const S = 5.5, D = 4;
const strokes = (ink, w, ...ds) => ds.map((d) => ({ d, stroke: ink, w }));
const fills = (ink, ...ds) => ds.map((d) => ({ d, fill: ink }));
const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

export const GLYPHS = {
  // A bold white arrow landing in an outlined tray (the concept: filled
  // arrow, outlined tray, the card's emerald showing through).
  "new-download": (i) => [
    ...strokes(i.w, 7, "M32 7.5v24", "M17.5 20 32 34.5 46.5 20"),
    ...strokes(i.w, 6, "M9 40.5v5a6 6 0 0 0 6 6h34a6 6 0 0 0 6-6v-5"),
  ],
  // The speaker: an OUTLINED driver box and a filled cone (the concept's
  // Start — the hybrid balance; a solid bar read as a media "skip" mark).
  "start-queue": (i) => [
    ...strokes(i.p, D, "M15.5 24h5.5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5.5a2 2 0 0 1-2-2V26a2 2 0 0 1 2-2z"),
    ...fills(i.p, "M25 11 50 32 25 53z"),
    { d: "M25 11 50 32 25 53z", stroke: i.p, w: 3, linejoin: "round" },
  ],
  // Two filled rounded bars (the concept's Pause — plain, no side ticks).
  "pause-queue": (i) => fills(i.p, "M18.5 11h7a3.5 3.5 0 0 1 3.5 3.5v35a3.5 3.5 0 0 1-3.5 3.5h-7a3.5 3.5 0 0 1-3.5-3.5v-35a3.5 3.5 0 0 1 3.5-3.5z", "M38.5 11h7a3.5 3.5 0 0 1 3.5 3.5v35a3.5 3.5 0 0 1-3.5 3.5h-7a3.5 3.5 0 0 1-3.5-3.5v-35a3.5 3.5 0 0 1 3.5-3.5z"),
  // An outlined ring around a filled play (the concept's Resume — a plain
  // ring, not a rotate arrow).
  "resume-queue": (i) => [
    ...strokes(i.p, S, circ(32, 32, 21.25)),
    ...fills(i.p, "M27 22.5 42.5 32 27 41.5z"),
    { d: "M27 22.5 42.5 32 27 41.5z", stroke: i.p, w: 3, linejoin: "round" },
  ],
  // An outlined calendar with a filled clock badge (the pack's own reading,
  // the concept's silhouette).
  "scheduler": (i) => [
    ...strokes(i.p, S, "M15 13.5h-1a5 5 0 0 0-5 5v30a5 5 0 0 0 5 5h29", "M43 23.5v-5a5 5 0 0 0-5-5h-1", "M9 26h34"),
    ...strokes(i.p, S, "M19.5 7.5v9", "M36.5 7.5v9"),
    ...fills(i.s, circ(45, 45, 12.5)),
    ...strokes(i.w, 3.5, "M45 38.5V45l4.5 2.8"),
  ],
  // The gauge: a thick arc, a needle and its hub (the concept — no ticks).
  "speed-limiter": (i) => [
    ...strokes(i.p, S, "M12.27 51.18A21 21 0 1 1 51.73 51.18"),
    ...strokes(i.p, S, "M32 44l9.2-11"),
    ...fills(i.p, circ(32, 44, 5.5)),
  ],
  // The power ring: a stem into a ring open at the top.
  "power": (i) => [
    ...strokes(i.p, S, "M32 8.5v22", "M42.5 16.8A21 21 0 1 1 21.5 16.8"),
  ],
  // The filled open folder: the back tab in the quiet ink, the front flap
  // in the silhouette ink (the concept's open folder).
  "open-folder": (i) => [
    ...fills(i.s, "M9.5 21.5a4.5 4.5 0 0 1 4.5-4.5h10.2a3 3 0 0 1 2.1.9l4.6 4.6a3 3 0 0 0 2.1.9H50a4.5 4.5 0 0 1 4.5 4.5v3H9.5z"),
    ...fills(i.p, "M7 30.5h50a2.6 2.6 0 0 1 2.5 3.3l-4.2 14.2a4.5 4.5 0 0 1-4.3 3.3H13a4.5 4.5 0 0 1-4.3-3.3L4.5 33.8A2.6 2.6 0 0 1 7 30.5z"),
  ],
  // The outlined trash (the concept's Clear List).
  "clear-list": (i) => [
    ...strokes(i.p, S, "M11.5 17h41", "M25 9.5h14", "M17.5 17l2.4 32.2a4.2 4.2 0 0 0 4.2 3.8h15.8a4.2 4.2 0 0 0 4.2-3.8L46.5 17"),
    ...strokes(i.p, D, "M27 27.5v14", "M37 27.5v14"),
  ],
  // The crescent (Standby) — filled, in the standby orange.
  "crescent": (i) => [
    ...fills(i.amber, "M41 9.5A22.5 22.5 0 1 0 54.5 43 17.5 17.5 0 0 1 41 9.5z"),
    { d: "M41 9.5A22.5 22.5 0 1 0 54.5 43 17.5 17.5 0 0 1 41 9.5z", stroke: i.amber, w: 2.5, linejoin: "round" },
  ],
  // The prohibit ring (Do nothing) — the concept's "nothing" mark.
  "prohibit": (i) => [
    ...strokes(i.p, S, circ(32, 32, 21.25), "M17.5 46.5l29-29"),
  ],
};

// The action → glyph map (the eleven toolbar keys + the popover's
// "Do nothing" mark). The After-Downloads button keeps its three state
// variants; `after-nothing` is the popover row's own mark.
const MAP = {
  "new-download": ["new-download", {}],
  "start-queue": ["start-queue", {}],
  "pause-queue": ["pause-queue", {}],
  "resume-queue": ["resume-queue", {}],
  "scheduler": ["scheduler", {}],
  "speed-limiter": ["speed-limiter", {}],
  "after-downloads-off": ["power", {}],
  "after-downloads-shutdown": ["power", { p: "red" }],
  "after-downloads-standby": ["crescent", {}],
  "after-nothing": ["prohibit", {}],
  "open-folder": ["open-folder", {}],
  "clear-list": ["clear-list", {}],
};

const esc = (v) => v;
function bake(action, theme) {
  const [name, sub] = MAP[action];
  const base = INK[theme];
  const ink = { ...base };
  for (const [k, v] of Object.entries(sub)) ink[k] = base[v];
  const prims = GLYPHS[name](ink);
  const body = prims.map((pr) => {
    // Outlined: fill none + round caps/joins. Filled: the shape alone.
    // Filled + stroke: the stroke rounds the shape's corners.
    const attrs = pr.fill ? [`fill="${pr.fill}"`] : ['fill="none"'];
    if (pr.stroke) attrs.push(`stroke="${pr.stroke}"`, `stroke-width="${pr.w}"`, `stroke-linecap="round"`, `stroke-linejoin="${pr.linejoin || "round"}"`);
    return `    <path d="${pr.d}" ${attrs.join(" ")}/>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">\n${body}\n</svg>\n`;
}

for (const dir of [SRC, APP]) { rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true }); }
let written = 0;
for (const action of Object.keys(MAP)) for (const theme of ["light", "dark"]) {
  const svg = bake(action, theme);
  const file = `${theme}-${action}.svg`;
  writeFileSync(join(SRC, file), svg);
  writeFileSync(join(APP, file), svg);
  written += 2;
}
console.log(`toolbar icons v2: ${Object.keys(MAP).length} actions × 2 themes baked → ${readdirSync(SRC).length} vendored SVGs, ${readdirSync(APP).length} bundled copies`);
export { bake, MAP };
