// Toolbar glass icon pack (v5.0.0 of the bundled icon set) — the
// icon-family contract. The file-type half is the Toolbar-refinement
// Session 02 contract unchanged; the toolbar half is re-cut: the nine
// squares now wear the project owner's premium 3D glass pack.
//
// 1a. The FILE-TYPE family under app/ui/public/icons/ is unchanged and
//    byte-identical to the pack source (docs/specs/…/02-Custom-Icons/):
//    96 file-type PNGs (12 categories × {512,256,128,64} × light/dark),
//    every PNG RGBA at its declared size (alpha survives packaging;
//    never flattened, never re-encoded). Plus the video-row thumbnail
//    placeholder (file-types/video-thumb.svg, one theme-neutral file).
// 1b. The TOOLBAR family is the premium 3D glass icon pack vendored at
//    assets/swiftdl-plus/toolbar-icons-v3/ (the supplied
//    download_manager_icon_pack_alpha.zip): 18 RGBA PNGs (nine actions ×
//    light/dark) byte-identical to the vendored source and to the SHA-256
//    the manifest pins, each theme its own file (never an inversion), the
//    master preview sheet absent from the bundle, the pack's own
//    transparent padding intact — never re-encoded, cropped, recoloured or
//    flattened. The After-Downloads popover's three option marks stay the
//    v2 custom hybrid family's SVGs (6 files), byte-identical to the
//    vendored v2 source; the squares' retired SVGs are gone.
// 2. manifest.json (v5.0.0) agrees with the disk, row by row, and
//    carries the new provenance.
// 3. ftArtOf/ftArtPath (util.ts) hold the mapping contract: the 7 row
//    categories map to their pack counterparts; the five sub-artwork keys
//    refine Documents/Other by extension only; anything uncertain falls
//    back to the category icon; unknown → neutral other. .mp3 paints the
//    purple music artwork.
// 3b. toolbarArtPath resolves the nine squares to the resolved theme's PNG
//    and the popover marks to the theme-paired SVG; afterChip wears the one
//    After-Download artwork in every state; the squares' markup, the early
//    theme refresh and the contain-fit carry the contract.
// 4. The row renderer wires the artwork in (source contract on main.ts)
//    and the row geometry is untouched (.r-tile stays 34 px; the retired
//    --c tint idiom stays absent).
// 5. When app/dist/ has been built, the production bundle carries the
//    same files, byte for byte.
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert"), crypto = require("crypto");
const root = path.join(__dirname, "..");
const ts = require(path.join(root, "app", "node_modules", "typescript"));
const n = (ok, label) => { assert.ok(ok, label); };

const PACK = path.join(root, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "02-Custom-Icons");
const VENDOR = path.join(root, "assets", "swiftdl-plus", "toolbar-icons-v3");
const VENDOR_V2 = path.join(root, "assets", "swiftdl-plus", "toolbar-icons-v2");
const ICONS = path.join(root, "app", "ui", "public", "icons");

const FT_CATS = ["video", "music", "document", "image", "archive", "program", "spreadsheet", "presentation", "text", "data", "font", "other"];
// The nine squares' keys — the glass pack's own file names, in the toolbar's locked order.
const TB_ACTIONS = ["new-download", "start-queue", "pause-queue", "resume-queue", "scheduler", "speed-limit", "after-download", "open-downloads-folder", "clear-list"];
// The After-Downloads popover's three option marks (the v2 custom hybrid family's SVGs).
const TB_MARKS = ["after-nothing", "after-downloads-shutdown", "after-downloads-standby"];

const same = (a, b) => fs.readFileSync(a).equals(fs.readFileSync(b));
const sha256 = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const png = (p) => {
  const b = fs.readFileSync(p);
  assert.ok(b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), `PNG signature: ${p}`);
  assert.ok(b.slice(12, 16).toString() === "IHDR", `IHDR: ${p}`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), color: b[25] };
};
// The bounding box of non-transparent pixels, straight from the PNG's
// IDAT (zlib-inflated, un-filtered scanlines) — proves the alpha channel
// is real and the pack's 12 px transparent padding survived packaging.
const alphaBox = (p) => {
  const zlib = require("zlib");
  const b = fs.readFileSync(p);
  let at = 8, idat = [], w, h, ct, bd;
  while (at < b.length) {
    const len = b.readUInt32BE(at), type = b.slice(at + 4, at + 8).toString();
    const data = b.slice(at + 8, at + 8 + len);
    if (type === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); bd = data[8]; ct = data[9]; }
    if (type === "IDAT") idat.push(data);
    at += 12 + len;
  }
  assert.equal(ct, 6, `${p}: colour type 6 (RGBA)`); assert.equal(bd, 8, `${p}: 8-bit depth`);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * 4; let x0 = w, y0 = h, x1 = -1, y1 = -1, maxA = 0, prev;
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)];
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let x = 0; x < stride; x++) { // undo the PNG filters in place (bytes, mod 256)
      const a = x >= 4 ? line[x - 4] : 0, bb = y ? prev[x] : 0, c = y && x >= 4 ? prev[x - 4] : 0;
      if (filter === 1) line[x] = (line[x] + a) & 255; else if (filter === 2) line[x] = (line[x] + bb) & 255;
      else if (filter === 3) line[x] = (line[x] + ((a + bb) >> 1)) & 255;
      else if (filter === 4) { const pa = Math.abs(bb - c), pb = Math.abs(a - c), pc = Math.abs(a + bb - 2 * c); line[x] = (line[x] + (pa <= pb && pa <= pc ? a : pb <= pc ? bb : c)) & 255; }
    }
    for (let x = 0; x < w; x++) { const al = line[x * 4 + 3]; if (al > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (al > maxA) maxA = al; }
    prev = line;
  }
  return { x0, y0, x1, y1, w, h, maxA };
};

// ---- 1 + 2: assets and manifest -------------------------------------------------
const manifest = JSON.parse(fs.readFileSync(path.join(ICONS, "manifest.json"), "utf8"));
assert.equal(manifest.version, "5.0.0", "manifest is the v5.0.0 family (the premium 3D glass icon pack)");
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
// ---- 1b: the toolbar's glass icon pack (v5.0.0) ---------------------------------
assert.equal(manifest.version, "5.0.0", "manifest is the v5.0.0 family (the premium 3D glass icon pack)");
n(manifest.source.includes("toolbar-icons-v3") && !manifest.source.includes("Material Symbols"),
  "the manifest carries the new provenance (the glass pack, vendored at toolbar-icons-v3)");
n(fs.existsSync(path.join(root, "download_manager_icon_pack_alpha.zip")), "the supplied pack's ZIP is preserved at the repository root");
const pack = manifest.toolbar_glass_pack;
assert.ok(pack && pack.archive === "download_manager_icon_pack_alpha.zip", "the manifest names the pack's archive");
assert.equal(pack.archive_sha256, sha256(path.join(root, "download_manager_icon_pack_alpha.zip")), "the manifest pins the archive's own SHA-256");
const packFiles = pack.files;
// The nine squares: 18 RGBA PNGs, byte-identical to the vendored pack and
// to the manifest's pinned digest; each theme its own file (never an
// inversion of the other); the pack's 12 px transparent padding and real
// alpha intact; landscape, so nothing was cropped to a square.
for (const act of TB_ACTIONS) {
  assert.ok(manifest.toolbar[act], `manifest lists toolbar action ${act}`);
  assert.ok(manifest.toolbar[act].png && !manifest.toolbar[act].svg, `${act} is a PNG pair (its retired SVG entry stays retired)`);
  const seen = {};
  for (const theme of ["light", "dark"]) {
    const rel = manifest.toolbar[act].png[theme];
    assert.equal(rel, `toolbar/${theme}/${act}.png`, `${act}'s ${theme} path follows the {theme}/<key>.png convention`);
    const p = path.join(ICONS, rel);
    n(fs.existsSync(p), `toolbar png exists: ${rel}`);
    const { w, h, color } = png(p);
    assert.equal(color, 6, `${rel} is RGBA (alpha channel present — never flattened)`);
    n(w > h, `${rel} is the pack's landscape export (${w}×${h}), not cropped to a square`);
    assert.equal(manifest.toolbar[act].native[theme], `${w}x${h}`, `${rel}'s manifest size is the file's own`);
    const box = alphaBox(p);
    assert.ok(box.x0 === 12 && box.y0 === 12 && box.x1 === w - 13 && box.y1 === h - 13, `${rel} keeps the pack's 12 px transparent padding on all four sides`);
    n(box.maxA >= 250, `${rel}'s body is effectively opaque (max alpha ${box.maxA}) — real alpha, not a washed-out render`);
    assert.equal(packFiles[rel].sha256, sha256(p), `${rel} matches the SHA-256 the manifest pins`);
    n(same(p, path.join(VENDOR, theme, `${act}.png`)), `${rel} is byte-identical to the vendored glass pack`);
    seen[theme] = sha256(p);
    files++;
  }
  n(seen.light !== seen.dark, `${act}: the light and dark exports are distinct files (never an inverted light icon in dark mode)`);
}
n(fs.existsSync(path.join(VENDOR, "README.md")) && fs.existsSync(path.join(VENDOR, "README.txt")), "the vendored pack carries its integration README and the pack's own note");
n(!fs.existsSync(path.join(ICONS, "all-icons-light-and-dark.png")) &&
  !fs.readdirSync(ICONS, { recursive: true }).some((f) => String(f).includes("all-icons")),
  "the master preview sheet is NOT bundled (it is a preview, never a toolbar asset)");
assert.equal(fs.readdirSync(path.join(ICONS, "toolbar", "light")).length, 9, "exactly nine light PNGs are bundled");
assert.equal(fs.readdirSync(path.join(ICONS, "toolbar", "dark")).length, 9, "exactly nine dark PNGs are bundled");
// The popover's three option marks: the v2 custom hybrid family's SVGs,
// byte-identical to the vendored v2 source; the squares' retired SVGs
// (and the retired Off variant) are gone from the bundle.
for (const mark of TB_MARKS) {
  assert.ok(manifest.toolbar[mark] && manifest.toolbar[mark].svg && !manifest.toolbar[mark].png, `manifest maps the popover mark ${mark} as an SVG pair`);
  for (const theme of ["light", "dark"]) {
    const rel = manifest.toolbar[mark].svg[theme];
    assert.equal(rel, `toolbar/svg/${theme}-${mark}.svg`);
    const p = path.join(ICONS, rel);
    n(fs.existsSync(p), `popover mark svg exists: ${rel}`);
    assert.ok(fs.readFileSync(p, "utf8").includes("<svg"), `${rel} is SVG`);
    n(same(p, path.join(VENDOR_V2, "svg", path.basename(rel))), `${rel} is byte-identical to the vendored v2 source`);
    files++;
  }
}
assert.equal(fs.readdirSync(path.join(ICONS, "toolbar", "svg")).length, 6, "only the six popover marks remain under toolbar/svg");
for (const retired of ["after-downloads-off", "speed-limiter", "open-folder", ...TB_ACTIONS.filter((a) => a !== "after-download")]) {
  for (const theme of ["light", "dark"]) n(!fs.existsSync(path.join(ICONS, "toolbar", "svg", `${theme}-${retired}.svg`)), `the retired ${theme}-${retired}.svg is gone from the bundle`);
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

// ---- 3b: the toolbar resolver, markup and theme-refresh contract -----------------
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
// toolbarArtPath: the nine squares resolve to the RESOLVED theme's PNG; the
// popover's marks to the theme-paired SVG — never an inversion, never a
// filter; every key × theme resolves on disk.
for (const act of TB_ACTIONS) for (const theme of ["light", "dark"]) {
  const rel = util.toolbarArtPath(act, theme);
  assert.equal(rel, `icons/toolbar/${theme}/${act}.png`, `${act}/${theme} resolves to the ${theme} PNG`);
  n(fs.existsSync(path.join(ICONS, rel.replace(/^icons\//, ""))), `toolbarArtPath resolves on disk: ${rel}`);
}
for (const mark of TB_MARKS) for (const theme of ["light", "dark"]) {
  const rel = util.toolbarArtPath(mark, theme);
  assert.equal(rel, `icons/toolbar/svg/${theme}-${mark}.svg`, `${mark}/${theme} resolves to the ${theme} SVG mark`);
  n(fs.existsSync(path.join(ICONS, rel.replace(/^icons\//, ""))), `toolbarArtPath resolves on disk: ${rel}`);
}
// The two green-play icons are distinct keys resolving to distinct files —
// Start (bare play) and Resume (play inside the ring) are never interchanged.
assert.notEqual(util.toolbarArtPath("start-queue", "light"), util.toolbarArtPath("resume-queue", "light"));
n(!fs.readFileSync(path.join(ICONS, "toolbar", "light", "start-queue.png")).equals(fs.readFileSync(path.join(ICONS, "toolbar", "light", "resume-queue.png"))), "start-queue.png and resume-queue.png are different artwork");
// afterChip: the square wears the ONE after-download artwork in every state
// (no state variants ship with the pack); the popover keeps its three marks.
for (const v of ["nothing", "shutdown", "sleep", "close", "", null, undefined]) assert.equal(util.afterChip(v).art, "after-download", `afterChip(${JSON.stringify(v)}) wears the single after-download artwork`);
// (the vm context hands back foreign-realm arrays, so compare by value)
assert.equal(util.AFTER_OPTIONS.map((o) => o.art).join(","), "after-nothing,after-downloads-shutdown,after-downloads-standby", "the popover rows keep their three distinct marks");
// The squares' static markup: nine .t-art images, the pack's keys in the
// locked order, each pointing at the light export (the resolved theme's
// file is served by refreshToolbarArt at module start, before first paint).
const tbHtml = fs.readFileSync(path.join(root, "app", "ui", "src", "..", "index.html"), "utf8");
const stripHtml = tbHtml.slice(tbHtml.indexOf('id="t-strip"'), tbHtml.indexOf("</div>", tbHtml.indexOf('id="t-strip"')));
const ORDER = [["btn-q-add", "new-download"], ["btn-q-start", "start-queue"], ["btn-q-pause", "pause-queue"], ["btn-q-resume", "resume-queue"], ["btn-q-sched", "scheduler"], ["btn-q-limit", "speed-limit"], ["btn-q-after", "after-download"], ["btn-q-folder", "open-downloads-folder"], ["btn-q-clear", "clear-list"]];
const arts = [...stripHtml.matchAll(/class="t-art" data-art="([a-z-]+)" src="([^"]+)"/g)].map((m) => [m[1], m[2]]);
assert.deepStrictEqual(arts, ORDER.map(([, a]) => [a, `icons/toolbar/light/${a}.png`]), "the nine squares carry the pack's keys in the locked order, each with its light PNG as the static src");
n(!stripHtml.includes("toolbar/svg/"), "no square points at an SVG (the popover's SVG marks never reach a toolbar square)");
n(!/\.t-art[^{]*\{[^}]*(filter|background|box-shadow|mix-blend)/.test(fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8")), "the art box carries no filter, background or added shadow");
// main.ts: the theme refresh walks every .t-art, re-points only a stale
// square, and runs at module start (before boot's settings round-trip — a
// dark cold start never paints a light icon) as well as at boot and in
// the data-theme observer; the After-Downloads square keeps the pair honest.
n(/function refreshToolbarArt\(\) \{\s*const theme = rowTheme\(\);\s*document\.querySelectorAll[^)]*\.t-art"\)[\s\S]{0,200}if \(art\) setArtSrc\(img, toolbarArtPath\(art, theme\)\);/.test(mainSrc), "refreshToolbarArt resolves the theme once, walks every .t-art and points each square through setArtSrc");
// setArtSrc: a stale square only; hidden while the new file loads/decodes;
// un-hidden only when this very request is the square's current, complete image.
n(/function setArtSrc\(img: HTMLImageElement, path: string\) \{\s*if \(img\.src\.endsWith\(`\/\$\{path\}`\)\) return;\s*img\.classList\.add\("t-swap"\);\s*img\.src = path;\s*const show = \(\) => \{ if \(img\.complete && img\.src\.endsWith\(`\/\$\{path\}`\)\) img\.classList\.remove\("t-swap"\); \};\s*const decoded = img\.decode\?\.\(\);/.test(mainSrc),
  "setArtSrc re-points only a stale square, hides it for the swap and un-hides only its own completed image (decode() with the load fallback)");
n(mainSrc.includes("else img.addEventListener(\"load\", show, { once: true });"), "setArtSrc keeps the load-event fallback");
n(/^refreshToolbarArt\(\);$/m.test(mainSrc), "refreshToolbarArt runs at module start (the early correction before first paint)");
n(/new MutationObserver\(\(\) => \{[\s\S]{0,400}refreshToolbarArt\(\);/.test(mainSrc) && /async function boot\(\) \{[\s\S]{0,400}refreshToolbarArt\(\);/.test(mainSrc), "the refresh also runs at boot and on every data-theme flip");
n(mainSrc.includes("if (afterArt.dataset.art !== aft.art) afterArt.dataset.art = aft.art;") && mainSrc.includes("setArtSrc(afterArt, toolbarArtPath(aft.art, rowTheme()));"), "the After-Downloads square keeps its theme pair honest through the same setArtSrc (no state swap)");
// styles.css: the fixed square box fitted with object-fit: contain — the
// artwork's aspect ratio kept, never stretched or cropped — on the
// unchanged 30/36/44 ladder; the one dim is the existing disabled affordance.
const tbCss = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
n(/\.t-art \{ width: var\(--t-art\); height: var\(--t-art\); flex: none; object-fit: contain; \}/.test(tbCss), "the art box is the square --t-art box fitted with object-fit: contain");
n(!/\.t-art[^{]*\{[^}]*object-fit: (cover|fill)/.test(tbCss), "never object-fit: cover or fill (no crop, no stretch)");
for (const step of ["--t-art: 60px;", "--t-art: 72px;", "--t-art: 88px;"]) n(tbCss.includes(step), `the icon box ladder carries ${step} (v0.13.23: twice v0.13.22)`);
n(!/\.t-btn \{[^}]*aspect-ratio/.test(tbCss), "a tile is as tall as its content (the fixed ratio that capped the tile below the doubled icon is retired)");
// The theme gate: before any JS runs, a square whose src is not the resolved
// theme's file never paints (the inlined theme script sets data-theme in
// <head>); a swapping square is hidden; both by visibility (the box stays).
n(/:root\[data-theme="dark"\] img\.t-art:not\(\[src\*="\/toolbar\/dark\/"\]\) \{ visibility: hidden; \}/.test(tbCss) &&
  /:root\[data-theme="light"\] img\.t-art:not\(\[src\*="\/toolbar\/light\/"\]\) \{ visibility: hidden; \}/.test(tbCss), "the stylesheet's theme gate hides every square that is not the resolved theme's file");
n(/\.t-art\.t-swap \{ visibility: hidden; \}/.test(tbCss), "a swapping square is hidden until its new file has decoded");

// ---- 4: the renderer + geometry contract ---------------------------------------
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

console.log(`Icon family contract holds: ${files} assets verified (byte-identical, RGBA, sized; the glass pack's 18 PNGs SHA-pinned, the popover's 6 marks) + mapping + toolbar resolver/markup/theme refresh/contain-fit + renderer + geometry`);
