// Assert the browser-connect dialog + offer surface (browser-connect spec §4 B
// + §5): the connect dialog leads with the easiest browser the machine has —
// Edge's store row first, Firefox's AMO next, then the guided install for
// Chrome/Brave/Vivaldi — with the Edge restart hint, the honest Chrome copy,
// the ?store=edge knob, and the per-browser store availability replacing the
// single Chrome-Web-Store gate. Since 0.13.26: a picked browser gets its own
// flow (no other browser's row rides along), step 1's address carries a copy
// button, and the first-run banner routes to Settings → Browser instead of
// naming a browser. String/source contract like tools/test_download_dialog.cjs;
// the interactive walk runs in the QA pass.
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const read = (...p) => fs.readFileSync(path.join(root, ...p), "utf8");
const html = read("app", "ui", "index.html");
const ts = read("app", "ui", "src", "main.ts");
const css = read("app", "ui", "src", "styles.css");
const mock = read("app", "ui", "src", "mock.ts");
const rust = read("app", "src-tauri", "src", "browser.rs");

// 1. The dialog keeps the 4-step guide (Chrome's own consent path) and gains
//    the one-click rows that lead it, with the per-mode copy slots.
assert.ok(html.includes('id="ext-rows"'), "the connect dialog needs the one-click rows container");
assert.ok(html.includes('id="ext-title"') && html.includes('id="ext-sub"'), "the dialog needs per-mode title/subtitle slots");
for (const step of ["Open the extensions page", "Turn on Developer mode", "Click Load unpacked", "Choose SwiftDL+'s extension folder"]) {
  assert.ok(html.includes(step), `the 4-step guide must stay (${step})`);
}
assert.ok(html.includes('id="ext-restart-note"'), "the Edge restart hint rides the dialog");
assert.ok(/Edge will ask you to enable SwiftDL\+/.test(html), "the restart hint must set the expectation in Edge's own words");
assert.ok(/Chrome only allows extensions from Google's own store/.test(html), "the honest Chrome copy must survive");
assert.ok(html.includes('id="ext-steps"'), "the guide list is its own element so rows-only mode can hide it");
assert.ok(html.includes('data-copy-page="chrome://extensions"'), "step 1's address carries a copy button next to it");
assert.ok(/\.guide-url \{/.test(css), "the address copy button has its own inline style");

// 2. The dialog logic: rows sorted by ease (Edge before everything), the
//    store-live routing (never the guide for a store-live browser), and the
//    knob that fakes the Edge listing for headless QA.
assert.ok(/const rank = \(x: BrowserStatus\) => \(x\.id === "edge" \? 0 : 1\)/.test(ts), "Edge sorts first among the one-click rows");
assert.ok(/storeKnob === "edge"/.test(ts) && /storeKnob === "all"/.test(ts), "the ?store= knob must fake store availability");
assert.ok(/if \(picked && \(storeLive\(picked\) \|\| picked\.id === "firefox"\)\) return openStore\(picked\.id\)/.test(ts), "a store-live browser routes to its store, never the guide");
assert.ok(/\$\("ext-restart-note"\)\.hidden = solo \|\| !\(oneClick\.some\(\(x\) => x\.id === "edge"\) \|\| storeKnob === "edge"\);/.test(ts), "the restart hint shows exactly when Edge is offered — never in a picked browser's own flow");

// 3. A picked browser gets its own flow (the owner's report: Chrome's dialog
//    carried Firefox's one-click row), and the banner routes to the settings.
assert.ok(/const solo = !!browserId;/.test(ts), "the guide knows when one browser was picked");
assert.ok(/\$\("ext-rows"\)\.innerHTML = !solo && oneClick\.length/.test(ts), "the one-click rows ride only the generic entry, never a picked browser's flow");
assert.ok(/\$\("ext-title"\)\.textContent = !solo && oneClick\.length \? "Connect your browser" : "Add the browser extension";/.test(ts), "a picked browser gets the guide's own title and subtitle");
assert.ok(/\$\("ext-oneclick-line"\)\.hidden = solo;/.test(ts), "the one-click sentence rides only beside the rows it describes");
assert.ok(/\$\("ext-step1"\)\.addEventListener\("click"[\s\S]*?\[data-copy-page\][\s\S]*?copy\(b\.dataset\.copyPage!, "Address copied, paste it into the address bar"\)/.test(ts), "clicking the address copy button copies the address shown");
assert.ok(/<button class="link-btn" data-open-browser-settings>Browser settings<\/button>/.test(ts), "the banner's one action is the Browser settings button");
assert.ok(/closest<HTMLElement>\("\[data-open-browser-settings\]"\)\) return openSettings\("browser"\);/.test(ts), "it opens Settings on the Browser tab");
assert.ok(!/data-store="\$\{b\.id\}"/.test(ts), "the banner no longer names a browser's store");

// 4. Per-browser store availability replaces the single Chrome gate, and the
//    offer toggle / settings foot follow the browsers that can resolve it.
assert.ok(/stores: \[string, boolean\]\[\]/.test(read("app", "ui", "src", "api.ts")), "IntegrationStatus carries per-browser stores");
assert.ok(/b\.autoOffer && storeLive\(b\)/.test(ts), "the offer toggle gates on a browser that can actually resolve the store");
assert.ok(!/storeAvailable && browserId/.test(ts), "the old single-store gate is gone from the guide routing");

// 5. The mock: both fixture branches carry `stores`, and the knob flips Edge.
assert.ok(/const live = \(id: string\) => id === "firefox" \|\| \(knob === "edge" && id === "edge"\)/.test(mock), "the mock's ?store=edge knob");
assert.ok(/stores: base\.browsers\.map\(\(b\) => \[b\.id, live\(b\.id\)\]\)/.test(mock), "the mock derives stores for both fixtures");

// 6. The backend: Edge resolves from Edge Add-ons, the ID is data, Linux is
//    self-hosted with <id>.json filenames (the ID comes from the filename).
assert.ok(rust.includes('pub const EDGE_STORE_UPDATE_URL: &str = "https://edge.microsoft.com/extensionwebstorebase/v1/crx"'), "Edge's update_url is Microsoft's documented one");
assert.ok(/store_update_url\(browser: &str\)/.test(rust), "update URLs are per-browser");
assert.ok(/fn extension_id\(browser: &str\) -> &str/.test(rust), "the extension ID is per-browser data");
assert.ok(rust.includes("EDGE_STORE_PUBLISHED"), "the Edge listing liveness is one flag");
assert.ok(/LINUX_UPDATE_MANIFEST_URL/.test(rust), "the Linux lane points at the self-hosted gupdate manifest");
assert.ok(/format!\("\{id\}\.json"\)/.test(rust), "Linux offer JSONs are named <extension-id>.json");
assert.ok(/External Extensions/.test(rust), "the per-user Linux scan dir is Chromium's own");
for (const dir of ["/usr/share/google-chrome/extensions", "/usr/share/microsoft-edge/extensions", "/usr/share/chromium/extensions", "/usr/share/brave-browser/extensions", "/opt/vivaldi/extensions"]) {
  assert.ok(rust.includes(dir), `the verified Linux scan dir ${dir} must be pinned in the payload table`);
}

// 7. Firefox stays one click on AMO — nothing in this sprint regresses it.
assert.ok(rust.includes('pub const FIREFOX_STORE_URL: &str = "https://addons.mozilla.org/firefox/addon/swiftdl-integration/"'), "the AMO listing URL stays");
assert.ok(/browser === "firefox" \|\| \(storeLive\(b\)/.test(ts) || /b\.id === "firefox" \|\| storeLive\(b\)/.test(ts), "Firefox rides the one-click rows without a knob");

console.log("Browser-connect dialog + offer contract holds (spec §4 B: per-browser stores, ease-sorted rows, the Edge restart hint, the honest Chrome copy, the ?store=edge knob, Linux <id>.json payloads; 0.13.26: a picked browser's own flow, the address copy button, the banner's Browser settings button)");
