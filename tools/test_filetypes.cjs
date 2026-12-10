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

console.log(`UI gate copy: ${n} fixture rows + takesOver/gateExtOf checks pass`);
