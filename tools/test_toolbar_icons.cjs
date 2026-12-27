// Toolbar-refinement Session 02 — the icon-family contract.
//
// 1. The bundled asset family under app/ui/public/icons/ is complete and
//    byte-identical to the pack source (docs/specs/…/02-Custom-Icons/):
//    96 file-type PNGs (12 categories × {512,256,128,64} × light/dark),
//    66 toolbar PNGs (11 actions × {256,128,64} × light/dark), 22 toolbar
//    SVGs — every PNG RGBA at its declared size (alpha survives packaging;
//    never flattened, never re-encoded).
// 2. manifest.json agrees with the disk, row by row.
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
const ICONS = path.join(root, "app", "ui", "public", "icons");

const FT_CATS = ["video", "music", "document", "image", "archive", "program", "spreadsheet", "presentation", "text", "data", "font", "other"];
const TB_ACTIONS = ["new-download", "start-queue", "pause-queue", "resume-queue", "scheduler", "speed-limiter", "after-downloads-off", "after-downloads-shutdown", "after-downloads-standby", "open-folder", "clear-list"];

const same = (a, b) => fs.readFileSync(a).equals(fs.readFileSync(b));
const png = (p) => {
  const b = fs.readFileSync(p);
  assert.ok(b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), `PNG signature: ${p}`);
  assert.ok(b.slice(12, 16).toString() === "IHDR", `IHDR: ${p}`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), color: b[25] };
};

// ---- 1 + 2: assets and manifest -------------------------------------------------
const manifest = JSON.parse(fs.readFileSync(path.join(ICONS, "manifest.json"), "utf8"));
assert.equal(manifest.version, "2.1.0", "manifest is the pack's v2.1.0 family");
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
for (const act of TB_ACTIONS) {
  assert.ok(manifest.toolbar[act], `manifest lists toolbar action ${act}`);
  for (const size of [256, 128, 64]) {
    for (const theme of ["light", "dark"]) {
      const rel = manifest.toolbar[act].png[String(size)][theme];
      const p = path.join(ICONS, rel);
      n(fs.existsSync(p), `toolbar asset exists: ${rel}`);
      const { w, h, color } = png(p);
      assert.deepEqual([w, h], [size, size], `${rel} is ${size}×${size}`);
      assert.equal(color, 6, `${rel} is RGBA`);
      n(same(p, path.join(PACK, "toolbar", theme, path.basename(rel))), `${rel} is byte-identical to the pack source`);
      files++;
    }
  }
  for (const theme of ["light", "dark"]) {
    const rel = manifest.toolbar[act].svg[theme];
    const p = path.join(ICONS, rel);
    n(fs.existsSync(p), `toolbar svg exists: ${rel}`);
    assert.ok(fs.readFileSync(p, "utf8").includes("<svg"), `${rel} is SVG`);
    n(same(p, path.join(PACK, "toolbar", "svg", path.basename(rel))), `${rel} is byte-identical to the pack source`);
    files++;
  }
}
// The After-Downloads state variants and Clear List are all in the family.
for (const state of ["after-downloads-off", "after-downloads-shutdown", "after-downloads-standby", "clear-list"]) {
  n(TB_ACTIONS.includes(state), `the ${state} asset rides the family`);
}
assert.equal(files, 184, `exactly 184 bundled assets (found ${files})`);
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
n(mainSrc.includes('img class="r-art"'), "updateRow renders the bundled PNG (no flat substitute)");
n(mainSrc.includes("ftArtPath(art, rowTheme())"), "the row artwork is theme-aware");
n(mainSrc.includes('attributeFilter: ["data-theme"]'), "a theme flip re-points rendered rows");
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
n(/\.r-tile \{[^}]*width: 34px;[^}]*height: 34px/.test(css), "the row tile keeps its 34 px geometry");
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
  assert.equal(distFiles, 186, `dist carries all 184 assets + manifest.json + README.md (found ${distFiles})`);
  console.log(`Production bundle carries all ${distFiles} icon files, byte-identical`);
}

console.log(`Icon family contract holds: ${files} assets verified (byte-identical, RGBA, sized) + mapping + renderer + geometry`);
