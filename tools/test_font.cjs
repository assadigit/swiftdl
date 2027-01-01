// Appearance → Font family contract (0.13.24; the dropdown since 0.13.26).
//
// 1. One list of keys in the places that must agree: the Rust allow-list
//    (settings.rs tidy_font_family), the stacks (font.ts) and the picker's
//    <option>s (index.html — a dropdown beside Theme since 0.13.26) — plus,
//    for each bundled family, its @font-face rule (a local file, never a
//    remote URL), the file itself, its OFL notice and the .font-menu rule
//    that renders its entry in its own typeface. "system" is the one
//    unbundled choice.
// 2. Inter is the default everywhere it must be: the Rust Default and tidy
//    fallback, the dropdown's selected option, the stacks' fallback, the
//    mock.
// 3. The wiring: a choice previews at once, Save sends fontFamily, Cancel /
//    close restore the saved choice, boot and the settings event apply it;
//    the download windows follow on the same hooks as the theme; and the
//    head-inlined script applies the remembered choice before first paint.
// 4. font.ts behaviour, transpiled and run in a sandbox: a known key applies
//    its stack and is remembered; anything else (missing, unknown, a
//    prototype name) is Inter; a remembered key reapplies on load; storage
//    that throws never blocks the default.
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const root = path.join(__dirname, "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const ts = require(path.join(root, "app", "node_modules", "typescript"));
const html = read("app/ui/index.html"), css = read("app/ui/src/styles.css"), main = read("app/ui/src/main.ts"), download = read("app/ui/src/download.ts");
const fontTs = read("app/ui/src/font.ts"), settingsRs = read("app/src-tauri/src/settings.rs"), managerRs = read("app/src-tauri/src/manager.rs");
const expectFamilies = ["Inter", "Manrope", "Plus Jakarta Sans", "DM Sans", "Nunito Sans", "Outfit", "Urbanist", "Rubik", "Geist", "IBM Plex Sans"];
let checks = 0;
const ok = (cond, label) => { assert.ok(cond, label); checks++; };
const eq = (a, b, label) => { assert.deepStrictEqual(a, b, label); checks++; };
const sorted = (a) => [...a].sort();

// 1. The three lists.
const tidyBody = settingsRs.slice(settingsRs.indexOf("pub fn tidy_font_family"), settingsRs.indexOf("pub fn tidy_categories"));
const matchesAt = tidyBody.indexOf("matches!(");
const rustList = tidyBody.slice(matchesAt, tidyBody.indexOf(") {", matchesAt));
const rustKeys = [...rustList.matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
const stacksSrc = fontTs.slice(fontTs.indexOf("export const FONT_STACKS"), fontTs.indexOf("const isFontKey"));
const sysText = fontTs.match(/const SYSTEM_FONT_TEXT = '("([^"]+)")/)?.[2];
const tsKeys = [...stacksSrc.matchAll(/^\s*"?([a-z0-9-]+)"?: \{ text: (?:'("([^"]+)")|(SYSTEM_FONT_TEXT))/gm)].map((m) => ({ key: m[1], family: m[3] ?? sysText }));
const fontSel = html.match(/<select id="set-font"[^>]*data-menu-class="font-menu"[^>]*>([\s\S]*?)<\/select>/);
ok(!!fontSel, "the picker is a dropdown (a <select> feeding the app's own menu)");
const options = [...(fontSel ? fontSel[1] : "").matchAll(/<option value="([a-z0-9-]+)"( selected)?>([^<]+)<\/option>/g)];
const htmlKeys = options.map((m) => m[1]);
eq(sorted(rustKeys), sorted(tsKeys.map((k) => k.key)), "Rust's allow-list and the stacks name the same keys");
eq(sorted(htmlKeys), sorted(tsKeys.map((k) => k.key)), "the dropdown's options and the stacks name the same keys");
eq(rustKeys.length, 11, "eleven keys: the ten families + the system default");
ok(tsKeys.some((k) => k.key === "system"), '"system" is a stack key (the optional system default)');

// The families' files, @font-face rules and notices.
const faces = {};
for (const m of css.matchAll(/@font-face \{\s*font-family: "([^"]+)";\s*src: url\("([^"]+)"\) format\("(\w+)"\);/g)) faces[m[1]] = { src: m[2], format: m[3] };
for (const { key, family } of tsKeys.filter((k) => k.key !== "system")) {
  const face = faces[family];
  ok(face, `${key}: @font-face for "${family}" (its stack's first family)`);
  eq(face.src, `./fonts/${key}.ttf`, `${key}: the rule loads its local file, nothing remote`);
  eq(face.format, "truetype", `${key}: declared as truetype`);
  ok(fs.statSync(path.join(root, "app", "ui", "src", "fonts", `${key}.ttf`)).size > 50000, `${key}.ttf is present and not a stub`);
  const ofl = read(`app/ui/fonts/licenses/${key}-OFL.txt`);
  ok(ofl.includes("SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007"), `${key}: its OFL 1.1 notice is in the repository`);
  ok(/^Copyright .+\S$/m.test(ofl), `${key}: the notice carries its copyright line`);
}
eq(Object.keys(faces).length, 10, "exactly ten bundled families");
eq(sorted(Object.keys(faces)), sorted(expectFamilies), "the ten shipped families are the intended ten");
ok(!/@font-face[^}]*url\(\s*["']?https?:/.test(css), "no font is fetched from a remote URL (offline-safe)");

// 2. Inter by default.
ok(/font_family: "inter"\.into\(\),/.test(settingsRs.slice(settingsRs.indexOf("impl Default for Settings"), settingsRs.indexOf("impl Settings"))), "Rust Default is inter");
ok(tidyBody.includes('self.font_family = "inter".into();'), "Rust tidy falls back to inter");
eq(fontTs.match(/export const DEFAULT_FONT = "([^"]+)"/)?.[1], "inter", "font.ts DEFAULT_FONT is inter");
eq(options.filter((m) => m[2]).map((m) => m[1]), ["inter"], "exactly one option starts selected — Inter, the default");
ok(/fontFamily: "inter"/.test(read("app/ui/src/mock.ts")), "the preview's settings default to inter");
ok(/fontFamily: string;/.test(read("app/ui/src/api.ts")), "the UI's Settings type carries fontFamily");
// Each entry's label is its family's name ("System default" for the one
// unbundled key), and the menu renders each name in its own typeface —
// the grid's specimen idea, kept through the dropdown move.
for (const m of options) eq(m[3], m[1] === "system" ? "System default" : tsKeys.find((k) => k.key === m[1]).family, `${m[1]}: the option is labelled with its family`);
const menuFaces = {};
for (const m of css.matchAll(/\.font-menu button\[data-v="([a-z0-9-]+)"\] \{ font-family: "([^"]+)"/g)) menuFaces[m[1]] = m[2];
for (const { key, family } of tsKeys) eq(menuFaces[key], family, `${key}: the menu renders its name in its own family`);
const appearance = html.slice(html.indexOf('<section data-panel="appearance"'), html.indexOf('<section data-panel="general">'));
ok(appearance.includes('id="set-theme"') && appearance.includes('id="set-scale"'), "Theme and Interface size live in Appearance");
ok(appearance.includes('id="set-font"'), "…and the font dropdown lives beside them, in the same group");
ok(appearance.indexOf('id="set-font"') > appearance.indexOf('id="set-theme"'), "the dropdown rides right after Theme");
ok(!appearance.includes("Typography"), "the old Typography grid is gone — the dropdown replaced it");
ok(html.slice(html.indexOf('<section data-panel="general">')).includes('id="set-theme"') === false, "…and no longer in General");
ok(/<button type="button" data-tab="appearance"><i data-icon="sliders"><\/i>Appearance<\/button>/.test(html), "the nav carries the Appearance tab");

// 3. Wiring.
ok(/import \{ FONT_STACKS, applyFontFamily \} from "\.\/font";/.test(main), "main.ts takes the stacks + apply from the shared module");
ok(!/const FONT_STACKS/.test(main) && !/function applyFontFamily/.test(main), "main.ts defines neither locally (one source of truth)");
ok(/\$\("set-font"\)\.addEventListener\("change", \(\) => \{\s*const v = \(\$\("set-font"\) as HTMLSelectElement\)\.value;\s*if \(!Object\.hasOwn\(FONT_STACKS, v\)\) return;\s*setFontFamily = v;\s*applyFontFamily\(v\);/.test(main), "a choice previews the font at once");
ok(/Object\.hasOwn\(FONT_STACKS, v\)/.test(main), "the choice accepts only known keys");
ok(/styledSelect\(\$\("set-font"\) as HTMLSelectElement\);/.test(main), "the dropdown is the app's own styledSelect, like every other select");
ok(/const restoreTheme = \(\) => \{ window\.setTheme\(settings\(\)\.theme\); applyScale\(settings\(\)\.uiScale\); applyFontFamily\(settings\(\)\.fontFamily\); \};/.test(main), "Cancel / close restore the SAVED font");
ok(/\$\("dlg-settings"\)\.addEventListener\("cancel", restoreTheme\)/.test(main), "Escape restores it");
ok(/setFontFamily = s\.fontFamily \|\| "inter";\s*renderFontChoice\(\);\s*applyFontFamily\(setFontFamily\);/.test(main), "opening Settings seeds and applies the saved font");
ok(/theme: setThemeChoice,\s*fontFamily: setFontFamily,/.test(main), "Save sends fontFamily with the rest of the settings");
ok(/window\.setTheme\(s\.settings\.theme\);\s*applyFontFamily\(s\.settings\.fontFamily\);/.test(main), "boot applies the saved font");
ok(/state\.settings = e\.payload; applyFontFamily\(e\.payload\.fontFamily\);/.test(main), "a settings event applies the font");
ok(/function renderFontChoice\(\) \{\s*const sel = \$\("set-font"\) as HTMLSelectElement;\s*if \(sel\.value !== setFontFamily\) sel\.value = setFontFamily;/.test(main), "seeding sets the select's value (the styled .dd label follows it)");
ok(/invoke\("get_state"\)\.then\(\(s\) => \{ window\.setTheme\(s\.settings\.theme\); applyFontFamily\(s\.settings\.fontFamily\); \}\)/.test(download), "the download windows get the font on boot, beside the theme");
ok(/listen\("settings", \(e\) => \{ window\.setTheme\(e\.payload\.theme\); applyFontFamily\(e\.payload\.fontFamily\); \}\);/.test(download), "and follow a save while open, beside the theme");
ok(/import \{ applyFontFamily \} from "\.\/font";/.test(download), "download.ts imports the shared apply");
const head = [...read("app/vite.config.ts").matchAll(/"ui\/src\/([a-z-]+\.ts)"/g)].map((m) => m[1]);
eq(head, ["theme.ts", "font.ts"], "both the theme and the typeface are inlined into each page's <head>");
ok(/localStorage\.getItem\("font"\)/.test(fontTs) && /^\s*applyFontFamily\(remembered \?\? undefined\);$/m.test(fontTs), "the module applies the remembered choice as it loads (the head copy runs before first paint)");
eq(managerRs.split("settings.tidy_font_family();").length - 1, 2, "the manager tidies the font on load and on save");
ok(/#\[serde\(rename_all = "camelCase", default\)\]\s*pub struct Settings/.test(settingsRs), "Settings keeps the container-level serde default (an older file without fontFamily loads as Inter, nothing else lost)");

// 4. Behaviour of font.ts, transpiled and run.
const js = ts.transpileModule(fontTs, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
function load(store) {
  const props = {};
  const document = { documentElement: { style: { setProperty: (k, v) => { props[k] = v; } } } };
  const localStorage = store === "throws" ? { getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); } }
    : { map: store, getItem(k) { return k in this.map ? this.map[k] : null; }, setItem(k, v) { this.map[k] = String(v); } };
  const exports_ = {};
  vm.runInContext(js, vm.createContext({ exports: exports_, module: { exports: exports_ }, document, localStorage, console, Object }));
  return { api: exports_, props, store: localStorage.map };
}
const inter = '"Inter", "Segoe UI", sans-serif';
let w = load({});
eq(w.props["--font"], inter, "nothing remembered: the page loads in Inter");
eq(w.store.font, "inter", "and remembers Inter");
eq(w.props["--font-display"], inter, "the display stack follows");
w.api.applyFontFamily("manrope");
eq(w.props["--font"], '"Manrope", "Segoe UI", sans-serif', "a known key applies its stack");
eq(w.store.font, "manrope", "and is remembered");
w.api.applyFontFamily("system");
eq(w.props["--font"], w.api.FONT_STACKS.system.text, '"system" applies the system stack');
w = load({});
for (const bad of ["bogus", "", undefined, null, "__proto__", "constructor", "INTER", "<script>", 0]) {
  w.api.applyFontFamily(bad);
  eq(w.props["--font"], inter, `unknown ${String(bad)} → Inter`);
  eq(w.store.font, "inter", `unknown ${String(bad)} remembered as Inter`);
}
w = load({ font: "rubik" });
eq(w.props["--font"], '"Rubik", "Segoe UI", sans-serif', "a remembered key reapplies on load");
w = load({ font: "nonsense" });
eq(w.props["--font"], inter, "a stale or corrupt memory is Inter");
w = load("throws");
eq(w.props["--font"], inter, "storage that throws never blocks the default");
w.api.applyFontFamily("geist");
eq(w.props["--font"], '"Geist", "Segoe UI", sans-serif', "storage that throws never blocks an explicit choice");
console.log(`Font family contract holds (${checks} checks): ${rustKeys.length} keys in step across Rust, font.ts and the dropdown; ${Object.keys(faces).length} local families + notices, each entry rendered in its own typeface; Inter the default; preview / save / cancel / boot / download windows / head inline wired; font.ts behaviour verified`);
