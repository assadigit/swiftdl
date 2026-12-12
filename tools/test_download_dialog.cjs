// Assert the New download dialog's visibility contract (UI refresh spec §3/§4):
// the Advanced options disclosure may hide exactly two fields — Mirrors and
// SHA-256. Address, size (+ resumability + connections), the editable
// Category selector and Save to must stay in the collapsed dialog, and
// toggling must not touch their values. String/source contract like
// tools/test_filetypes.cjs; the interactive walk runs in the QA pass.
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "app", "ui", "src", "download.ts"), "utf8");

const dialog = src.slice(src.indexOf("async function confirmView"), src.indexOf("// ---------- New download from a video site"));
assert.ok(dialog.includes("confirmView"), "could not locate confirmView()");

// 1. Only Mirrors and SHA-256 live inside the collapsed body.
const advBody = dialog.slice(dialog.indexOf('id="c-adv-body"'), dialog.indexOf('class="d-foot"'));
assert.ok(dialog.includes('id="c-adv-body"') && dialog.indexOf('class="d-foot"') > dialog.indexOf('id="c-adv-body"'), "could not bracket the disclosure body");
assert.ok(advBody.includes('id="c-mirrors"'), "Mirrors must be inside the Advanced options body");
assert.ok(advBody.includes('id="c-sum"'), "SHA-256 must be inside the Advanced options body");
for (const forbidden of ["add-url", "c-cat", "c-dir", "c-browse", "c-size", "c-name"]) {
  assert.ok(!advBody.includes(`id="${forbidden}"`), `${forbidden} must NOT be inside Advanced options (only Mirrors and SHA-256 are)`);
}
const inputsInBody = (advBody.match(/<input/g) || []).length;
assert.equal(inputsInBody, 2, "the disclosure body holds exactly two inputs (Mirrors, SHA-256)");

// 2. The always-visible fields are rendered outside it, above the footer.
const body = dialog.slice(0, dialog.indexOf('class="d-foot"'));
for (const id of ["c-name", "c-size", "c-cat", "c-dir", "c-browse"]) {
  assert.ok(dialog.indexOf(`id="${id}"`) < dialog.indexOf('id="c-adv-body"'), `id="${id}" must come before the Advanced options body`);
  assert.ok(body.includes(`id="${id}"`), `id="${id}" must be present in the main dialog, not the disclosure`);
}
assert.ok(body.includes('class="f-row"><span class="f-k">Address</span>'), "the Address label and URL row must be visible in the main dialog");

// 3. Collapsed by default, aria wiring, and the toggle only flips hidden/expanded.
assert.ok(dialog.includes('class="adv-body" id="c-adv-body" hidden'), "Advanced options must start hidden");
assert.ok(dialog.includes('aria-expanded="false"'), "the disclosure button must start aria-expanded=false");
assert.ok(dialog.includes('aria-controls="c-adv-body"'), "the disclosure button must reference its body for screen readers");
assert.ok(/c-adv"\)\.onclick[\s\S]{0,200}hidden = open/.test(dialog), "toggling must only flip the body's hidden state (values preserved)");
assert.ok(!/innerHTML\s*=\s*""/.test(dialog.slice(dialog.indexOf("c-adv").onclick ?? 0)), "the toggle must never clear values");

// 4. The green primary action and secondary footer actions.
assert.ok(dialog.includes('class="btn primary" id="c-start" disabled>Start download'), "Start download must be the primary action");
assert.ok(dialog.includes('id="c-later">Download later'), "Download later must remain a secondary action");
assert.ok(dialog.includes('id="c-cancel">Cancel'), "Cancel must remain a secondary action");

// 5. Size row carries resumability + connection information alongside the size.
assert.ok(/c-size"\)\.innerHTML[\s\S]*?Resumable · up to \$\{settings\.connections\} connections/.test(dialog), "the size row must show resumability and the connection count");
assert.ok(/Can't resume · 1 connection/.test(dialog), "the non-resumable case must also stay visible");

// 6. Category stays editable (a real <select>), not a static label.
assert.ok(dialog.includes('<select id="c-cat">'), "Category must remain an editable <select>");
assert.ok(dialog.includes('$("c-cat").onchange'), "changing the category must still be wired");

// 7. The theme contract: the SwiftDL+ kit palette (MASTER-IMPLEMENTATION-PLAN
//    §5). Dark is the kit graphite ladder; the primary action is the kit
//    green in both themes; light stays warm stone. Light/dark readable
//    splits are recorded in docs/swiftdl-plus/DECISIONS.md #10.
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
const dark = css.slice(css.indexOf('[data-theme="dark"]'));
assert.ok(/--bg: #212121/.test(dark) && /--sidebar: #262626/.test(dark) && /--panel: #2B2B2B/.test(dark) && /--elev: #303030/.test(dark), "the dark surfaces must be the kit graphite ladder (#212121 → #262626 → #2B2B2B → #303030)");
assert.ok(/--text: #ECECEC/.test(dark) && /--text-2: #A5A5A5/.test(dark), "the dark text ramp must be the kit primary/secondary greys");
assert.ok(/--accent: #36A765/.test(dark), "the dark progress/interactive green is the kit downloading green");
assert.ok(/--primary-bg: #287C4D/.test(dark), "the dark primary button background must be the kit primary green, not white");
assert.ok(/--amber: #E9A13A/.test(dark), "the dark paused state is the kit amber");
const light = css.slice(0, css.indexOf('[data-theme="dark"]'));
assert.ok(/--primary-bg: #287C4D/.test(light), "the light primary button background must be the kit primary green, not black");
assert.ok(/--accent: #287C4D/.test(light) && /--green: #287C4D/.test(light), "the light greens sit on the kit primary green (readable split; #36A765 fails AA on light surfaces)");
assert.ok(/--bg: #F2F1EB/.test(light) && /--panel: #FAF9F4/.test(light), "the light surfaces must be the kit warm stone palette");

// 8. Category icons: all seven categories use the generated two-tone family
//    (Music/Programs extended with owner approval on 2026-12-11, spec §5).
const util = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
for (const [cat, ic] of [["Video", "catVideo"], ["Music", "catMusic"], ["Programs", "catPrograms"], ["Compressed", "catArchive"], ["Documents", "catDoc"], ["Images", "catPicture"], ["Other", "catOther"]]) {
  assert.ok(new RegExp(`${cat}: \\{ color: "[^"]+", icon: "${ic}", tone: "family" \\}`).test(util), `${cat} must use the generated family icon ${ic}`);
}

console.log("New download dialog visibility contract holds (spec §3/§4)");
