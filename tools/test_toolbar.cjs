// Toolbar-refinement Session 03 — the eight-button toolbar contract.
//
// 1. index.html carries exactly eight square actions in the locked
//    DECISIONS order, each an icon-above-label <button> with the pack's
//    bundled artwork (data-art + light-* src), a title tooltip and an
//    accessible name; Clear List is separate from the square set (never a
//    ninth square), after a divider, outside the scrolling strip.
// 2. styles.css holds the geometry contract: one --t-size/--t-radius pair
//    shared by all eight squares (88–92 px, radius 9–11), the 28–34 px
//    icon box, the 12–13 px label on a fixed two-line band, the strip's
//    horizontal-scroll (no wrap, no icon-only trade), the state ladder
//    (hover/pressed/disabled/focus) and the emerald New Download pair.
// 3. util.ts toolbarArtPath resolves every action × theme to a bundled
//    file that exists on disk (the Session 02 manifest family).
// 4. main.ts wires the strip: the existing queue command set rides
//    Start/Pause/Resume unchanged; Scheduler/After Downloads/Speed
//    Limiter open existing surfaces; Open Folder rides its own
//    open_default_folder command (Session 07, detailed in
//    tools/test_open_folder.cjs); focus recenters inside the
//    strip; arrow keys walk the row; the artwork re-points on theme flips
//    (refreshToolbarArt at boot + in the data-theme observer).
// 5. No ninth square, no Stop queue, no Delete Completed / Stop All /
//    Grabber / Tell a Friend — the pack's forbidden-action list.
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const n = (ok, label) => { assert.ok(ok, label); };

const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
const utilSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "app", "ui", "public", "icons", "manifest.json"), "utf8"));

// ---- 1: DOM, order, artwork, names ------------------------------------------------
const stripStart = html.indexOf('id="t-strip"');
const stripEnd = html.indexOf("</div>", html.indexOf('class="t-clear"'));
const strip = html.slice(stripStart, stripEnd);
const ORDER = [
  ["btn-q-add", "New Download", "new-download", "t-add"],
  ["btn-q-start", "Start Queue", "start-queue", null],
  ["btn-q-pause", "Pause Queue", "pause-queue", null],
  ["btn-q-resume", "Resume Queue", "resume-queue", null],
  ["btn-q-sched", "Scheduler", "scheduler", null],
  ["btn-q-limit", "Speed Limiter", "speed-limiter", null],
  ["btn-q-after", "After Downloads", "after-downloads-off", null],
  ["btn-q-folder", "Open Folder", "open-folder", null],
];
let last = -1;
for (const [id, label, art, extra] of ORDER) {
  const at = strip.indexOf(`id="${id}"`);
  n(at > last, `${id} appears in the locked order (after the previous action)`);
  n(at > -1, `${id} exists inside the strip`);
  last = at;
  const chunk = strip.slice(at, strip.indexOf("</button>", at));
  n(chunk.includes(`data-art="${art}"`), `${id} carries the pack artwork key ${art}`);
  n(chunk.includes(`icons/toolbar/svg/light-${art}.svg`), `${id}'s src is the bundled light SVG export`);
  n(chunk.includes('aria-label="'), `${id} carries an accessible name`);
  n(chunk.includes(`>${label}<`), `${id}'s visible label reads ${label}`);
  n(chunk.includes("t-label"), `${id} is icon-above-label (.t-label)`);
  if (extra) n(strip.slice(Math.max(0, at - 80), at).includes(`t-btn ${extra}`), `${id} keeps its ${extra} class`);
}
const squares = (strip.match(/class="t-btn/g) || []).length;
assert.equal(squares, 8, `exactly eight square actions in the strip (found ${squares})`);
// New Download is the only filled emerald square
n((strip.match(/class="t-btn t-add"/g) || []).length === 1, "New Download is the one emerald primary");
// Clear List: separate, quieter, outside the strip, after Open Folder
const clearAt = html.indexOf('id="btn-q-clear"');
const stripClose = html.indexOf('<div class="t-end">');
n(clearAt > stripClose, "Clear List sits in .t-end, outside the scrolling strip");
n(stripClose > last, "Clear List follows the eight squares in DOM order");
n(html.slice(stripClose, clearAt + 200).includes('class="t-clear"'), "Clear List is the quiet chip, never a ninth .t-btn");
n(html.slice(stripClose, clearAt + 200).includes('class="t-sep"'), "a thin divider separates Clear List from the square set");
// Tooltips + accessible names on the squares
n(strip.includes('title="New download (Ctrl N)"'), "New Download keeps its shortcut tooltip");
n(strip.includes('title="Start the queue — waiting and Download later downloads"'), "Start Queue keeps the Session 8 tooltip");
n(strip.includes('title="Pause all active downloads and hold the queue"'), "Pause Queue keeps the pack tooltip");
n(strip.includes('title="Release the manual queue hold; schedule still applies"'), "Resume Queue keeps the pack tooltip");
n(strip.includes('aria-keyshortcuts="Control+N"'), "New Download announces its shortcut");
// Open Folder wired and enabled since Session 07 (its open_default_folder
// command landed); Start/Pause/Resume start disabled (state from the backend).
// Session 03–06 supersession note: this assert pinned the honest-disabled
// interim; Session 07's contract (tools/test_open_folder.cjs) owns the full
// wiring pins now.
n(!strip.includes('id="btn-q-folder" disabled'), "Open Folder ships enabled with its Session 07 command");
n(strip.includes('id="btn-q-start" disabled') && strip.includes('id="btn-q-pause" disabled') && strip.includes('id="btn-q-resume" disabled'),
  "the three queue commands start disabled (enablement derives from the authoritative model)");
// Forbidden extras
for (const banned of ["Delete Completed", "Stop All", "Grabber", "Tell a Friend", 'id="btn-q-stop"', ">Stop queue<"]) {
  n(!html.includes(banned), `no forbidden toolbar action: ${banned}`);
}
// The header row: title + compact status chip + search + window controls, before the toolbar
const top = html.slice(html.indexOf('class="h-top"'), html.indexOf('id="h-queue"'));
n(top.includes('id="h-name"') && top.includes('id="h-count"'), "the title row carries the page title");
n(top.includes('class="q-status idle" id="q-status"'), "the compact activity chip sits beside the title (Session 04's four-state slot)");
n(top.includes('id="h-search"') && top.includes('id="win-ctrls"'), "Search and the window controls stay on the title row");
n(html.indexOf('id="h-title"') < html.indexOf('id="t-strip"') && html.indexOf('id="t-strip"') < html.indexOf('id="btn-q-clear"'),
  "header order: title row, then the eight squares, then Clear List");

// ---- 2: geometry + states (styles.css) --------------------------------------------
const size = /--t-size: (\d+)px;/.exec(css);
const radius = /--t-radius: (\d+)px;/.exec(css);
n(size && +size[1] >= 88 && +size[1] <= 92, `the square size is 88–92 px (found ${size && size[1]})`);
n(radius && +radius[1] >= 9 && +radius[1] <= 11, `the radius is 9–11 px (found ${radius && radius[1]})`);
n(/\.t-btn \{[^}]*width: var\(--t-size\); height: var\(--t-size\);[^}]*border-radius: var\(--t-radius\);/s.test(css),
  "all eight squares share the one --t-size/--t-radius geometry (parity by construction)");
// Session 08 (visual refinement): the icon box moves to the 32 px step of the
// locked 28–34 band — toward the concept's icon-to-square proportion (the
// Sessions 03/05 carried micro-detail residual). Supersedes the 30 px pin.
n(/\.t-art \{ width: 32px; height: 32px;/.test(css), "the icon box sits in the 28–34 px band (32 px — Session 08, within the band)");
n(/\.t-label \{[^}]*font-size: 12px;[^}]*line-height: 1\.2;/s.test(css) || /\.t-label \{[^}]*min-height: 29px;/s.test(css),
  "labels are 12 px on a fixed two-line band (12–13 px band, consistent baseline)");
n(/\.t-label \{[^}]*min-height: 29px;[^}]*display: grid; place-items: center;/s.test(css) || /\.t-label \{[^}]*display: grid; place-items: center;[^}]*min-height: 29px;/s.test(css),
  "one-line and two-line labels share the same centered band");
n(/\.t-strip \{[^}]*overflow-x: auto;[^}]*flex: 1 1 auto;/s.test(css) || /\.t-strip \{[^}]*flex: 1 1 auto;[^}]*overflow-x: auto;/s.test(css),
  "the strip scrolls horizontally and flexes (never wraps, never clips)");
n(!/\.t-strip \{[^}]*flex-wrap/s.test(css), "the strip never wraps");
n(css.includes(".t-gap { width: 20px; flex: none; }"), "grouping rides 20px spacers (10+20+10 = the concept's ~40px group break)");
n(/\.t-strip \{[^}]*gap: 10px;/.test(css), "the intra-group rhythm is 10px (the 8–12 band)");
// Session 08 supersedes the whole-element `.55` opacity (the Sessions 03/04
// gate-carried residual, re-measured at 2.56:1/2.70:1 label contrast with the
// dimmed card dissolving into the panel at 1.03:1/1.04:1): the disabled
// affordance is the standard greyed-out reading — the CARD stays present
// (elev surface + hairline ring, lift dropped), only the CONTENT dims.
n(/\.t-btn:disabled \{ color: var\(--t-dim-ink\); box-shadow: 0 0 0 1px var\(--border-2\); \}/.test(css),
  "disabled squares keep the present card (Session 08's re-cut: ring, no lift — never a ghost square)");
n(/\.t-btn:disabled \.t-art \{ opacity: \.5; \}/.test(css), "disabled squares dim their content (art .5)");
n(css.includes("--t-dim-ink: #747A72;") && css.includes("--t-dim-ink: #8B8B8B;"),
  "the disabled content grade is tuned per theme (light 4.3:1 / dark 3.9:1 on their cards)");
n(/\.t-btn:not\(:disabled\):hover \{ background: var\(--hover\);/.test(css), "hover is one small surface step");
n(/\.t-btn:not\(:disabled\):active \{ background: var\(--active\); transform: translateY\(1px\);/.test(css), "pressed reads a step lower/darker");
n(/\.t-btn:focus-visible \{ outline-offset: 2px; \}/.test(css), "keyboard focus gets a high-contrast ring outside the square");
n(/\.t-btn\.t-add \{ background: linear-gradient\(180deg, #46825F, #3A7152\);/.test(css), "New Download fills with the app's emerald CTA family (resting pair)");
n(/\.t-btn\.t-add:hover \{ background: linear-gradient\(180deg, #427A59, #33684D\); \}/.test(css), "New Download hovers with the CTA hover pair");
n((css.match(/\.t-btn\.t-add(?:\s|,|:hover|:active)/g) || []).length >= 3, "only New Download carries the emerald treatment");
n(/\.t-clear \{[^}]*background: var\(--elev\);[^}]*color: var\(--muted\);/s.test(css), "Clear List is the quiet chip on the elev surface (smaller, muted — never square, still discoverable)");
n(/\.t-end \{[^}]*flex: none;/s.test(css), "Clear List stays outside the strip (pinned visible)");
n(!css.includes("@media (min-width: 1650px)") && !css.includes("@media (max-width: 960px)"),
  "the superseded 1650/960 header trades are retired (the strip scrolls instead)");
n(css.includes("--t-lift: rgba(46, 52, 47, .07);") && css.includes("--t-lift: rgba(0, 0, 0, .32);"),
  "the squares' subtle rest lift is tuned per theme (light and dark independently)");
n(/@media \(prefers-reduced-motion: reduce\) \{ \.t-btn, \.t-clear \{ transition: none; \}/.test(css), "the state transitions rest under reduced motion");

// ---- 3: toolbarArtPath (util.ts) --------------------------------------------------
const utilSrc2 = utilSrc; // keep the readable name
n(/export type TbArt = /.test(utilSrc2) && utilSrc2.includes("after-downloads-standby"), "TbArt carries the eleven pack keys incl. the After-Downloads variants");
n(/export function toolbarArtPath\(art: TbArt, theme: "light" \| "dark"\): string \{\s*return `icons\/toolbar\/svg\/\$\{theme\}-\$\{art\}\.svg`;/.test(utilSrc2),
  "toolbarArtPath resolves theme-paired SVG paths (never an inversion)");
for (const act of Object.keys(manifest.toolbar)) {
  for (const theme of ["light", "dark"]) {
    const p = path.join(root, "app", "ui", "public", "icons", "toolbar", "svg", `${theme}-${act}.svg`);
    n(fs.existsSync(p), `the resolved artwork exists on disk: ${theme}-${act}.svg`);
  }
}

// ---- 4: wiring (main.ts) -----------------------------------------------------------
n(mainSrc.includes("toolbarArtPath") && mainSrc.includes("refreshToolbarArt"), "main.ts imports the resolver and defines the theme refresh");
n(/function refreshToolbarArt\(\)[^{]*\{\s*document\.querySelectorAll[^)]*\.t-art, \.t-clear-art"\)/.test(mainSrc),
  "the refresh walks every square + the Clear List chip");
n(/new MutationObserver\(\(\) => \{[\s\S]{0,400}refreshToolbarArt\(\);/.test(mainSrc) && /async function boot\(\) \{[\s\S]{0,400}refreshToolbarArt\(\);/.test(mainSrc),
  "the refresh rides the data-theme flip AND boot (dark cold start corrected)");
n(mainSrc.includes('$("btn-q-sched").onclick = () => openSettings("queue");'), "Scheduler opens the existing Settings→Queue schedule controls");
// Session 06 supersession note: this assert pinned the Session 03 interim
// wiring (After Downloads -> Settings→Queue until its popover arrived); the
// popover is Session 06's scope, so the pin now asserts that popover
// (the shared showMenu + the locked AFTER_OPTIONS, detailed in
// tools/test_after_downloads.cjs §2).
n(/btn-q-after"\)\.onclick[\s\S]{0,200}afterEntries\(\), false/.test(mainSrc), "After Downloads opens its three-option popover through the shared menu (Session 06)");
n(/btn-q-limit"\)\.onclick[\s\S]{0,200}limitEntries\(\), false/.test(mainSrc), "Speed Limiter opens the same limitEntries menu (one source of truth)");
// Session 03–06 supersession note: this assert pinned the no-wiring
// interim; the Session 07 contract (tools/test_open_folder.cjs) owns the
// full wiring pins, this one keeps the shape honest.
n(/btn-q-folder"\)\.onclick = \(\) => \{ void call\("open_default_folder"\); \};/.test(mainSrc),
  "Open Folder opens the configured default download folder through its own command (Session 07)");
n(mainSrc.includes('qBtn.start.onclick = () => runQueue("start")'), "Start Queue keeps the authoritative runQueue path");
n(mainSrc.includes('qBtn.pause.onclick = () => runQueue("pause")'), "Pause Queue keeps the authoritative runQueue path");
n(mainSrc.includes('qBtn.resume.onclick = () => runQueue("resume")'), "Resume Queue keeps the authoritative runQueue path");
n(mainSrc.includes("qClear.onclick = () => askClearCompleted"), "Clear List keeps its confirm-owned semantics");
n(/t-strip"\)\.addEventListener\("keydown"[\s\S]{0,500}ArrowRight/.test(mainSrc), "arrow keys walk the strip (the ARIA toolbar pattern)");
n(/t-strip"\)\.addEventListener\("focusin"[\s\S]{0,300}scrollIntoView\(\{ block: "nearest", inline: "center" \}\)/.test(mainSrc),
  "focus recenters the square inside the strip (off-screen squares reachable)");
// Session 07 supersession note: Session 03 pinned the mask-image fade; the
// Session 07 VLM gate measured it invisible at the initial narrow state (the
// clipped square's near-white surface dissolves into the near-white backdrop,
// delta ~5/255) and measured an inset box-shadow painting beneath the scrolled
// content — the affordance became the overlay edge shade (styles.css), pinned
// at the strip's edge through the same can-l/can-r classes via :has().
n(/\.h-queue:has\(\.t-strip\.can-l\)::before \{[^}]*pointer-events: none;[^}]*var\(--t-edge\), transparent\);/s.test(css)
  && /\.h-queue:has\(\.t-strip\.can-r\) \.t-sep::before \{[^}]*pointer-events: none;/s.test(css),
  "the strip shades its scrollable edge over content (the overlay affordance, Session 07's mechanism — clickable through)");
n(css.includes("--t-edge: rgba(46, 52, 47, .16);") && css.includes("--t-edge: rgba(0, 0, 0, .5);"), "the edge shade is tuned per theme");
n(/\.t-strip\.can-l\.can-r|:has\(\.t-strip\.can-r\)/.test(css), "both edges shade while both hold content");
n(mainSrc.includes('$("t-strip").addEventListener("scroll", updateStripFade') && mainSrc.includes('addEventListener("resize", updateStripFade)') && /async function boot\(\) \{[\s\S]{0,900}updateStripFade\(\);/.test(mainSrc),
  "the fade updates on scroll, on resize and once at boot");
n(/stripBtns = \(\) => \[\.\.\.document\.querySelectorAll[\s\S]{0,400}\.filter\(\(b\) => !b\.disabled\)/.test(mainSrc),
  "the arrow walk skips disabled squares without removing them");

// ---- 4b: the QA capture knob (the ?rows=filetypes precedent) ---------------------
const mockSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
n(/get\("winctrls"\) === "1"[\s\S]{0,220}win-ctrls/.test(mockSrc), "the ?winctrls capture knob paints the window controls for browser captures (the shell always shows them; the sandbox cannot run it)");

// ---- 5: the four-state slot is present, its selector landed (Session 04) ---------
n(html.includes('class="q-status idle" id="q-status"'), "the compact activity chip exists with a state class");
n(mainSrc.includes("queueView(state.items, settings(), Date.now(), qPending)"), "the commands keep deriving from the authoritative model (queueView owns enablement; Session 04's four-state chip contract lives in test_queue_activity.cjs)");

console.log("Toolbar contract holds: eight equal squares in the locked order, one geometry pair (90×90 r10), pack artwork theme-aware, Clear List separate and quieter, header title+status+search+controls, strip scrolls with keyboard reach, queue commands unchanged, existing actions wired, Open Folder wired to its Session 07 command");
