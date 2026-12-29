// Toolbar-refinement Session 10 — the standard icon pack build.
//
// The owner's QA round (2026-12-29, on v0.13.18) retired the pack's custom
// toolbar artwork ("the icons are very low quality and ugly — we can enjoy
// from a standard pack of icons") and the approved concept's own icon
// language is filled Material-style glyphs. This script vendors Material
// Symbols Rounded (fill1, 24px design size) from google/material-design-icons
// (Apache-2.0), bakes the app's per-theme ink per action, and emits:
//
//   assets/swiftdl-plus/toolbar-icons-v1/svg/   — the vendored source of
//     truth (22 baked SVGs, byte-identical to the app copies; the test
//     contract pins this directory)
//   app/ui/public/icons/toolbar/svg/            — the app's bundled copies
//
// Usage: node scripts/build-toolbar-icons-v1.mjs [--refetch]
//   --refetch pulls the upstream glyphs again (network); without it the
//   script only re-bakes from the cached upstream/ directory.
import { mkdirSync, writeFileSync, readFileSync, existsSync, readdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const VENDOR = join(root, "assets", "swiftdl-plus", "toolbar-icons-v1");
const UPSTREAM = join(VENDOR, "upstream");
const SRC = join(VENDOR, "svg");
const APP = join(root, "app", "ui", "public", "icons", "toolbar", "svg");
const RAW = "https://raw.githubusercontent.com/google/material-design-icons/master/symbols/web";

// The eleven toolbar actions → their Material Symbols Rounded (fill1) glyphs.
// The After-Downloads square keeps its three state variants (neutral / red
// shutdown / amber standby) as pure recolors of the one power glyph — the
// Session 06 state language, now on the standard pack's silhouette.
const MAP = {
  "new-download": "download",
  "start-queue": "play_arrow",
  "pause-queue": "pause",
  "resume-queue": "play_circle",
  "scheduler": "calendar_clock",
  "speed-limiter": "speed",
  "after-downloads-off": "power_settings_new",
  "after-downloads-shutdown": "power_settings_new",
  "after-downloads-standby": "bedtime",
  "open-folder": "folder_open",
  "clear-list": "delete_sweep",
};

// The app's existing ink recipe, carried over unchanged from the retired
// artwork family: the primary slate ink per theme, white on the emerald
// New Download card, and the two After-Downloads state colors.
const INK = {
  light: { primary: "#26384E" },
  dark: { primary: "#E4EAF1" },
};
const COLOR = {
  "new-download": { light: "#FFFFFF", dark: "#FFFFFF" },
  "after-downloads-shutdown": { light: "#DC4949", dark: "#DC4949" },
  "after-downloads-standby": { light: "#D99032", dark: "#D99032" },
};

const refetch = process.argv.includes("--refetch");
mkdirSync(UPSTREAM, { recursive: true });
mkdirSync(SRC, { recursive: true });
mkdirSync(APP, { recursive: true });

// 1. Fetch (or reuse) the upstream fill1 rounded glyphs.
const glyphs = [...new Set(Object.values(MAP))];
if (refetch || glyphs.some((g) => !existsSync(join(UPSTREAM, `${g}.svg`)))) {
  for (const g of glyphs) {
    const url = `${RAW}/${g}/materialsymbolsrounded/${g}_fill1_24px.svg`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`fetch failed ${res.status}: ${url}`);
    const body = await res.text();
    if (!body.includes("<path") || !body.includes("960")) throw new Error(`unexpected glyph body for ${g}`);
    writeFileSync(join(UPSTREAM, `${g}.svg`), body);
    console.log(`fetched ${g}`);
  }
}

// 2. Bake the theme inks: one clean SVG per action × theme.
let written = 0;
for (const [action, glyph] of Object.entries(MAP)) {
  const upstream = readFileSync(join(UPSTREAM, `${glyph}.svg`), "utf8");
  const d = /<path d="([^"]+)"/.exec(upstream);
  if (!d) throw new Error(`no path in upstream ${glyph}`);
  const viewBox = /viewBox="([^"]+)"/.exec(upstream)[1];
  for (const theme of ["light", "dark"]) {
    const fill = COLOR[action]?.[theme] || INK[theme].primary;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="${viewBox}"><path fill="${fill}" d="${d[1]}"/></svg>\n`;
    writeFileSync(join(SRC, `${theme}-${action}.svg`), svg);
    writeFileSync(join(APP, `${theme}-${action}.svg`), svg);
    written++;
  }
}

// 3. The app copy set must be exactly the vendored set — no strays.
const appFiles = readdirSync(APP).sort();
const srcFiles = readdirSync(SRC).sort();
if (appFiles.join() !== srcFiles.join()) {
  console.error(`app/svg and vendored svg diverge:\n  app:  ${appFiles.join(", ")}\n  vend: ${srcFiles.join(", ")}`);
  process.exit(1);
}
console.log(`baked ${written} SVGs (${Object.keys(MAP).length} actions × 2 themes) into ${SRC} and ${APP}`);
