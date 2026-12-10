// Assert the UI's gate copy (app/ui/src/util.ts) against the shared fixture,
// row for row, the way tools/test_extension.cjs does for the extension's copy
// (extension/filetypes.js). The fixture is the spec (spec §8.3/§12); both
// runners must agree. Run from anywhere: paths are resolved from this file.
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const root = path.join(__dirname, "..");
const ts = require(path.join(root, "app", "node_modules", "typescript"));
const fixture = JSON.parse(fs.readFileSync(path.join(root, "extension", "tests", "filetypes-fixture.json"), "utf8"));

// util.ts is standalone TypeScript (no imports); transpile and run it in a
// sandbox, keeping its exports.
const src = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
const js = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const exports_ = {};
vm.runInContext(js, vm.createContext({ exports: exports_, module: { exports: exports_ }, console }));
const util = exports_;

let n = 0;
for (const row of fixture.classify) {
  // The fixture's groups shape ({Videos: {on, extensions}}) is what classify
  // takes for the resolved store; a row's gate fields are the extension's
  // business, not the classifier's.
  const got = util.classify(row.input.filename, row.input.mime, row.input.groups || undefined);
  assert.equal(got, row.expect, `${row.id}: classify(${JSON.stringify(row.input)}) = ${got}, want ${row.expect} (${row.note})`);
  n++;
}

// takesOver: the on/off decision over a settings-shaped group list.
const groups = util.defaultFileTypeGroups();
const dup = util.defaultFileTypeGroups();
dup[1].on = false; // Documents off
assert.deepEqual(util.takesOver("report.pdf", dup), { group: "Documents", takes: false }, "takesOver reports the group and the gate");
assert.deepEqual(util.takesOver("song.mp3", dup), { group: "Videos", takes: true });
assert.deepEqual(util.takesOver("unknown.bin", groups), { group: "Others", takes: true }, "no list means all-on defaults");

// gateExtOf edges the fixture also covers through classify rows (T2, T19, T20).
assert.equal(util.gateExtOf("movie.mp4?sig=x#frag"), "mp4");
assert.equal(util.gateExtOf(".gitignore"), "");
assert.equal(util.gateExtOf("archive.tar.gz."), "gz");
assert.equal(util.gateExtOf("https://e.test/Setup.exe?token=1"), "exe");

// A11y contract of the File types panel's rendered markup (Session 4, 4.1):
// the render template must keep labelling every control and hiding the
// decorative icons. String checks against the source — the real keyboard
// walk runs headless in the QA pass.
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
const panel = mainSrc.slice(mainSrc.indexOf("function renderTypes"), mainSrc.indexOf('// "Edit…" toggles'));
for (const label of ["Take over ${", "Remove ${", "Add an extension to ${"]) {
  assert.ok(panel.includes(`aria-label="${label}`), `renderTypes must aria-label with "${label}`);
}
assert.ok(panel.includes('aria-hidden="true"'), "renderTypes must hide the group icons from assistive tech");
assert.ok(panel.includes('data-f="g${i}-'), "renderTypes must tag controls for focus restore");
assert.ok(mainSrc.includes('t.type !== "checkbox"'), "the change handler must ignore the add input (only switches toggle)");
assert.ok(mainSrc.includes("function focusTypes"), "the focus-restore helper must exist");
const popupSrc = fs.readFileSync(path.join(root, "extension", "popup.js"), "utf8");
assert.ok(popupSrc.includes('aria-label="Take over ${name}"'), "popup group switches must carry aria-labels");
assert.ok(popupSrc.includes('aria-disabled="true"'), "popup videos-off buttons must say they are disabled");
assert.ok(popupSrc.includes("aria-label", popupSrc.indexOf("renderKept")), "the kept row's button must be labelled");
console.log("Panel/popup a11y markup contract holds");

console.log(`UI gate copy: ${n} fixture rows + takesOver/gateExtOf checks pass`);
