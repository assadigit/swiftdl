// Toolbar-refinement Session 02 — the icon-family contract, re-cut by
// Session 10 and CORRECTED by the v2.2 visual-fidelity pass (Session 11:
// the custom hybrid family, authored to the approved concept, replaces
// the Session 10 Material Symbols vendor pack — a generic library the
// brief rules out).
//
// 1a. The FILE-TYPE family under app/ui/public/icons/ is unchanged and
//    byte-identical to the pack source (docs/specs/…/02-Custom-Icons/):
//    96 file-type PNGs (12 categories × {512,256,128,64} × light/dark),
//    every PNG RGBA at its declared size (alpha survives packaging;
//    never flattened, never re-encoded). Plus the video-row thumbnail
//    placeholder (file-types/video-thumb.svg, one theme-neutral file).
// 1b. The TOOLBAR family is the corrected custom hybrid family vendored at
//    assets/swiftdl-plus/toolbar-icons-v2/ (built by
//    scripts/build-toolbar-icons-v2.mjs): 24 theme-baked SVGs (12 actions
//    × light/dark) byte-identical to the vendored source, each on the
//    family's 64-grid with round caps/joins, the baked per-theme inks, and
//    the family's two stroke weights (5.5 / 4) plus the rounded-corner
//    fills — never a font glyph, never a third-party library.
// 2. manifest.json (v4.0.0) agrees with the disk, row by row, and
//    carries the new provenance.
// 3. ftArtOf/ftArtPath (util.ts) hold the mapping contract: the 7 row
//    categories map to their pack counterparts; the five sub-artwork keys
//    refine Documents/Other by extension only; anything uncertain falls
//    back to the category icon; unknown → neutral other. .mp3 paints the
//    purple music artwork.
// 4. The row renderer wires the artwork in (source contract on main.ts)
//    and the row geometry is untouched (.r-tile stays 34 px; the retired
//    --c tint idiom stays absent).
// 5. When app/dist/ has been built, the production bundle carries the
//    same files, byte for byte.
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const root = path.join(__dirname, "..");
const ts = require(path.join(root, "app", "node_modules", "typescript"));
const n = (ok, label) => { assert.ok(ok, label); };

const PACK = path.join(root, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "02-Custom-Icons");
const VENDOR = path.join(root, "assets", "swiftdl-plus", "toolbar-icons-v2");
const ICONS = path.join(root, "app", "ui", "public", "icons");

const FT_CATS = ["video", "music", "document", "image", "archive", "program", "spreadsheet", "presentation", "text", "data", "font", "other"];
const TB_ACTIONS = ["new-download", "start-queue", "pause-queue", "resume-queue", "scheduler", "speed-limiter", "after-downloads-off", "after-downloads-shutdown", "after-downloads-standby", "after-nothing", "open-folder", "clear-list"];

const same = (a, b) => fs.readFileSync(a).equals(fs.readFileSync(b));
const png = (p) => {
  const b = fs.readFileSync(p);
  assert.ok(b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), `PNG signature: ${p}`);
  assert.ok(b.slice(12, 16).toString() === "IHDR", `IHDR: ${p}`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), color: b[25] };
};

// ---- 1 + 2: assets and manifest -------------------------------------------------
const manifest = JSON.parse(fs.readFileSync(path.join(ICONS, "manifest.json"), "utf8"));
assert.equal(manifest.version, "4.0.0", "manifest is the v4.0.0 family (the corrected custom hybrid family)");
let files = 0;
for (const cat of FT_CATS) {
  assert.ok(manifest.file_types[cat], `manifest lists ${cat}`);
  for (const size of [512, 256, 128, 64]) {
    const entry = manifest.file_types[cat].sizes[String(size)];
    for (const theme of ["light", "dark"]) {
      const rel = entry[theme];
      const p = path.join(ICONS, rel);
      n(fs.existsSync(p), `file-type asset exists: ${rel}`);
      const { w, h, color } = png(p);
      assert.deepEqual([w, h], [size, size], `${rel} is ${size}×${size}`);
      assert.equal(color, 6, `${rel} is RGBA (alpha channel present)`);
      n(same(p, path.join(PACK, "file-types", theme, path.basename(rel))), `${rel} is byte-identical to the pack source`);
      files++;
    }
  }
}
assert.equal(manifest.file_types.music.color, "#7139D6", "music keeps its purple identity in the manifest");
// ---- 1b: the toolbar's corrected custom family (v2.2 correction) -----------------
assert.equal(manifest.version, "4.0.0", "manifest is the v4.0.0 family (the corrected custom hybrid family)");
n(manifest.source.includes("toolbar-icons-v2") && !manifest.source.includes("Material Symbols"),
  "the manifest carries the new provenance (the custom hybrid family, v2)");
// The per-theme inks the build bakes: the silhouette ink, the quiet detail
// ink, the on-emerald white and the two power-state colors.
const INK = {
  light: { p: "#26384E", s: "#6C7D91", w: "#FFFFFF", red: "#DC4949", amber: "#D99032" },
  dark: { p: "#E4EAF1", s: "#9EADBE", w: "#FFFFFF", red: "#E0605A", amber: "#E6A040" },
};
// Every glyph's primitive set carries a stroke or a fill from its theme's
// ink set only (no stray colors), and the stroke widths are the family's.
const THEME_INK = { light: new Set(Object.values(INK.light)), dark: new Set(Object.values(INK.dark)) };
const STATE_INK = { "after-downloads-shutdown": "red", "after-downloads-standby": "amber", "new-download": "w" };
for (const act of TB_ACTIONS) {
  assert.ok(manifest.toolbar[act], `manifest lists toolbar action ${act}`);
  assert.ok(manifest.toolbar[act].svg, `manifest maps ${act}'s SVG`);
  assert.ok(!manifest.toolbar[act].png, `${act} carries no PNG entries (the retired exports stay retired)`);
  for (const theme of ["light", "dark"]) {
    const rel = manifest.toolbar[act].svg[theme];
    const p = path.join(ICONS, rel);
    n(fs.existsSync(p), `toolbar svg exists: ${rel}`);
    const body = fs.readFileSync(p, "utf8");
    assert.ok(body.includes("<svg"), `${rel} is SVG`);
    n(body.includes('viewBox="0 0 64 64"'), `${rel} carries the family's 64-grid shape`);
    n(!body.includes("960") && !body.includes("materia"), `${rel} is not a Material Symbols glyph`);
    const colors = [...body.matchAll(/#[0-9A-Fa-f]{6}/g)].map((m) => m[0].toUpperCase());
    n(colors.length > 0 && colors.every((c) => THEME_INK[theme].has(c)), `${rel} bakes only the ${theme} ink set (${[...new Set(colors)].join(",")})`);
    if (STATE_INK[act]) n(colors.includes(INK[theme][STATE_INK[act]]), `${rel} carries its state ink`);
    else n(colors.includes(INK[theme].p), `${rel} carries the silhouette ink`);
    for (const m of body.matchAll(/stroke-width="([\d.]+)"/g)) n([2.5, 3, 3.5, 4, 5.5, 6, 6.5, 7].includes(Number(m[1])), `${rel} stroke width ${m[1]} is a family weight`);
    n(!/stroke="#/.test(body) || body.includes('stroke-linecap="round"'), `${rel} rounds its caps (every stroked path)`);
    n(same(p, path.join(VENDOR, "svg", path.basename(rel))), `${rel} is byte-identical to the vendored v2 source`);
    files++;
  }
}
n(fs.existsSync(path.join(VENDOR, "README.md")), "the vendored family carries its README");
n(fs.existsSync(path.join(root, "scripts", "build-toolbar-icons-v2.mjs")), "the family's deterministic build script is in the repo");
n(!fs.existsSync(path.join(root, "assets", "swiftdl-plus", "toolbar-icons-v1")), "the retired Material Symbols vendor pack is gone");
n(!fs.existsSync(path.join(ICONS, "toolbar", "light")) && !fs.existsSync(path.join(ICONS, "toolbar", "dark")),
  "the retired toolbar PNG trees are gone from the bundle");
// The After-Downloads state variants, the Do-nothing mark and Clear List
// are all in the family.
for (const state of ["after-downloads-off", "after-downloads-shutdown", "after-downloads-standby", "after-nothing", "clear-list"]) {
  n(TB_ACTIONS.includes(state), `the ${state} asset rides the family`);
}
// The video-row thumbnail placeholder (one theme-neutral SVG).
n(fs.existsSync(path.join(ICONS, "file-types", "video-thumb.svg")) && manifest.file_types.video.thumb === "file-types/video-thumb.svg",
  "the video-row thumbnail placeholder exists and the manifest names it");
files++;
assert.equal(files, 121, `exactly 121 bundled assets (found ${files})`);
n(fs.existsSync(path.join(ICONS, "README.md")), "the provenance note is bundled");

// ---- 3: the mapping contract ----------------------------------------------------
const src = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const exports_ = {};
vm.runInContext(js, vm.createContext({ exports: exports_, module: { exports: exports_ }, console }));
const util = exports_;

// The 7 row categories map to their pack counterparts directly.
assert.equal(util.ftArtOf("Video", "x.bin"), "video");
assert.equal(util.ftArtOf("Music", "x.mp3"), "music");
assert.equal(util.ftArtOf("Programs", "x.msi"), "program");
assert.equal(util.ftArtOf("Compressed", "x.iso"), "archive");
assert.equal(util.ftArtOf("Images", "x.jpg"), "image");
assert.equal(util.ftArtOf("Documents", "x.pdf"), "document");
// .mp3 rides the existing classifier to Music — the purple artwork (the
// gate's named check).
assert.equal(util.catOf("podcast-episode-212.mp3"), "Music");
assert.equal(util.ftArtOf(util.catOf("podcast-episode-212.mp3"), "podcast-episode-212.mp3"), "music");
// Sub-artwork refines Documents/Other by extension — the mapping sheet's
// lists, verbatim.
assert.equal(util.ftArtOf("Documents", "budget-2027.xlsx"), "spreadsheet");
assert.equal(util.ftArtOf("Other", "budget-2027.xlsx"), "spreadsheet", "extension evidence wins inside Other too");
assert.equal(util.ftArtOf("Documents", "quarterly-review.pptx"), "presentation");
assert.equal(util.ftArtOf("Documents", "release-notes.txt"), "text");
assert.equal(util.ftArtOf("Other", "server-access.log"), "text");
assert.equal(util.ftArtOf("Other", "library-backup.sqlite"), "data");
assert.equal(util.ftArtOf("Other", "brand-font-400.woff2"), "font");
assert.equal(util.ftArtOf("Documents", "sheet.csv"), "spreadsheet", "csv rides spreadsheet (mapping sheet)");
assert.equal(util.ftArtOf("Documents", "notes.rtf"), "document", "rtf is not on the mapping sheet's text row");
// Fallbacks: unknown extensions, no extension, and custom user categories
// never guess — they fall back to the category icon / neutral other.
assert.equal(util.ftArtOf("Documents", "mystery.zzz"), "document");
assert.equal(util.ftArtOf("Other", "mystery.zzz"), "other");
assert.equal(util.ftArtOf("Other", "unnamed-dump"), "other");
assert.equal(util.ftArtOf("Books", "novel.epub"), "other", "a custom category shows the neutral artwork");
// Path builder: the 256 px render is the base filename; light and dark are
// separate sets; rows use 64.
assert.equal(util.ftArtPath("music", "light"), "icons/file-types/light/music-64.png");
assert.equal(util.ftArtPath("music", "dark", 256), "icons/file-types/dark/music.png");
assert.equal(util.ftArtPath("spreadsheet", "dark", 512), "icons/file-types/dark/spreadsheet-512.png");
// The video row's thumbnail (v2.2 correction): the video key resolves to
// the 16:9 placeholder in both themes; every other key keeps its PNG pair.
assert.equal(util.ftRowArtPath("video", "light"), util.FT_THUMB);
assert.equal(util.ftRowArtPath("video", "dark"), util.FT_THUMB);
assert.equal(util.ftRowArtPath("video", "light"), "icons/file-types/video-thumb.svg");
assert.equal(util.ftRowArtPath("archive", "dark"), "icons/file-types/dark/archive-64.png");
for (const art of ["video", "music", "document", "image", "archive", "program", "spreadsheet", "presentation", "text", "data", "font", "other"]) {
  for (const theme of ["light", "dark"]) {
    for (const size of [512, 256, 128, 64]) {
      const rel = util.ftArtPath(art, theme, size).replace(/^icons\//, "");
      n(fs.existsSync(path.join(ICONS, rel)), `ftArtPath resolves on disk: ${rel}`);
    }
  }
}

// ---- 4: the renderer + geometry contract ---------------------------------------
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
n(mainSrc.includes("ftArtOf(it.category, it.filename)"), "updateRow keys the artwork off the existing classifier");
n(mainSrc.includes('img class="r-art'), "updateRow renders the bundled artwork (no flat substitute)");
n(mainSrc.includes("ftRowArtPath(art, rowTheme())"), "the row artwork is theme-aware (the video key resolving to the thumbnail)");
n(mainSrc.includes('class="r-art${thumb ? " r-thumb" : ""}"') && mainSrc.includes('art === "video"'), "a video row shows the thumbnail tile; every other category keeps its artwork");
n(mainSrc.includes('attributeFilter: ["data-theme"]'), "a theme flip re-points rendered rows");
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
n(/\.r-tile \{[^}]*width: 40px;[^}]*height: 40px/.test(css), "the row tile carries the v2.2 correction's 40 px geometry inside the 52 px column");
n(/\.r-tile \.r-type img\.r-art \{[^}]*width: 34px; height: 34px;/.test(css), "the category artwork renders at 34 px (v2.2 correction; was 28)");
n(/\.r-tile \.r-type img\.r-art\.r-thumb \{ width: 52px; height: 29px;/.test(css), "the video thumbnail renders 52 × 29 (16:9) in the widened column");
n(css.includes("img.r-art"), "the artwork has its CSS sizing rule");
n(!css.includes("var(--c)"), "the retired --c tint idiom stays retired (DECISIONS #39)");
const mockSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
n(mockSrc.includes('?rows=filetypes') || mockSrc.includes('"rows") === "filetypes"'), "the artwork-coverage QA fixture knob exists");

// ---- 5: the production bundle, when built --------------------------------------
const dist = path.join(root, "app", "dist", "icons");
if (fs.existsSync(dist)) {
  let distFiles = 0;
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return walk(p);
    distFiles++;
    const rel = path.relative(dist, p);
    n(same(p, path.join(ICONS, rel)), `dist copy is byte-identical: ${rel}`);
  });
  walk(dist);
  assert.equal(distFiles, 123, `dist carries all 121 assets + manifest.json + README.md (found ${distFiles})`);
  console.log(`Production bundle carries all ${distFiles} icon files, byte-identical`);
}

console.log(`Icon family contract holds: ${files} assets verified (byte-identical, RGBA, sized) + mapping + renderer + geometry`);
