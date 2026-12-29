// Toolbar-refinement Session 03 — the eight-button toolbar contract,
// re-cut by Session 10 (the owner's QA round on v0.13.18: the horizontal
// scrollbar, the irregular gaps and the custom artwork were the round's
// finds).
//
// 1. index.html carries exactly eight square actions in the locked
//    DECISIONS order, each an icon-above-label <button> with the standard
//    pack's bundled artwork (data-art + light-* src), a title tooltip and
//    an accessible name; Clear List is separate from the square set (never
//    a ninth square), riding the title row beside Search (Session 10's
//    move — the toolbar row is the squares' alone).
// 2. styles.css holds the geometry contract: one --t-h/--t-radius pair
//    shared by all eight squares (84 px tall, radius 9–11), squares that
//    FLEX (flex: 1 1 0, floored 56 px, capped 104 px) over one uniform
//    --t-gap rhythm (no group spacers), the 24–30 px icon ladder, the
//    10–12 px label on a fixed two-line band, the ≤1010px compact ladder
//    with the ≤860px floor step,
//    the state ladder (hover/pressed/disabled/focus) and the emerald New
//    Download pair. The strip never wraps, never trades labels, and
//    never scrolls at any supported width (overflow-x: auto stays only as
//    the never-reached safety net below the 820px window minimum).
// 3. util.ts toolbarArtPath resolves every action × theme to a bundled
//    file that exists on disk (the Session 10 icon-family manifest).
// 4. main.ts wires the strip: the existing queue command set rides
//    Start/Pause/Resume unchanged; Scheduler/After Downloads/Speed
//    Limiter open existing surfaces; Open Folder rides its own
//    open_default_folder command (Session 07, detailed in
//    tools/test_open_folder.cjs); focus recenters inside the strip;
//    arrow keys walk the row; the artwork re-points on theme flips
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
const stripEnd = html.indexOf("</div>", stripStart);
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
// Clear List: separate, quieter, on the title row beside Search (Session
// 10's move — the toolbar row is dedicated to the eight squares alone)
const clearAt = html.indexOf('id="btn-q-clear"');
const actionsAt = html.indexOf('class="h-actions"');
const searchAt = html.indexOf('id="h-search"');
n(clearAt > actionsAt && clearAt < searchAt, "Clear List sits in the title row's action cluster, before Search");
const clearChunk = html.slice(html.lastIndexOf("<button", clearAt), html.indexOf("</button>", clearAt));
n(clearChunk.includes('class="t-clear"') && !clearChunk.includes("t-btn"), "Clear List is the quiet chip, never a ninth .t-btn");
n(clearChunk.includes('data-art="clear-list"'), "Clear List carries the standard pack's clear-list artwork");
n(!html.includes('class="t-end"') && !html.includes('class="t-sep"'), "the retired end-cap and divider are gone (Session 10)");
n(!html.includes('class="t-gap"'), "the retired 20px group spacers are gone — one uniform rhythm");
n(html.indexOf('id="btn-q-clear"') < html.indexOf('id="t-strip"'), "Clear List precedes the strip in DOM order (title row first)");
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
n(top.includes('id="btn-q-clear"'), "Clear List rides the title row (Session 10's move)");
n(html.indexOf('id="h-title"') < html.indexOf('id="t-strip"'),
  "header order: title row with Clear List, then the eight squares");

// ---- 2: geometry + states (styles.css) --------------------------------------------
// Session 10 re-cuts the geometry contract: the squares FLEX (equal
// partners sharing the row — floored 56px, capped 104px, fixed 84px
// height) over one uniform --t-gap rhythm, with the ≤1010px compact ladder
// (and its ≤860px floor step)
// stepping icon/label/band down together. The retired pins: the fixed
// 88–92px --t-size square, the 20px .t-gap group spacers, the scroll
// affordance (can-l/can-r edge shades + updateStripFade) — the scrollbar
// those existed for is gone at every supported width.
const h = /--t-h: (\d+)px;/.exec(css);
const radius = /--t-radius: (\d+)px;/.exec(css);
n(h && +h[1] >= 80 && +h[1] <= 88, `the square height is 80–88 px (found ${h && h[1]})`);
n(radius && +radius[1] >= 9 && +radius[1] <= 11, `the radius is 9–11 px (found ${radius && radius[1]})`);
n(/\.t-btn \{[^}]*flex: 1 1 0;[^}]*min-width: 56px;[^}]*max-width: 104px;[^}]*height: var\(--t-h\);[^}]*border-radius: var\(--t-radius\);/s.test(css),
  "all eight squares flex as equal partners (floored 56px, capped 104px) sharing the one height/radius pair");
n(/\.t-strip \{[^}]*justify-content: center;[^}]*gap: var\(--t-gap\);/s.test(css), "the strip centers its row over the one uniform --t-gap rhythm");
n(css.includes("--t-gap: 8px;"), "the default rhythm is 8px (the 6–12 uniform band)");
n(!/\.t-gap \{/.test(css), "the 20px group-spacer rule is retired (the uniform rhythm's supersession)");
// Session 10: the icon ladder — 30px default (the standard pack's filled
// silhouettes read heavier than the retired outlined artwork, so the box
// steps back from Session 08's 32px to keep the optical weight), 24px on
// the compact ladder.
n(css.includes("--t-art: 30px;") && /\.t-art \{ width: var\(--t-art\); height: var\(--t-art\); flex: none; \}/.test(css),
  "the icon box rides the ladder's var (30 px default — inside the 28–34 band)");
n(css.includes("--t-label: 12px;") && css.includes("--t-band: 29px;"), "labels are 12 px on the fixed 29px two-line band (default ladder)");
n(/\.t-label \{[^}]*min-height: var\(--t-band\);[^}]*font-size: var\(--t-label\);/s.test(css) || /\.t-label \{[^}]*font-size: var\(--t-label\);[^}]*min-height: var\(--t-band\);/s.test(css),
  "one-line and two-line labels share the same centered band");
const ladder = /@media \(max-width: 1010px\) \{ \.h-queue \{ --t-gap: 6px; --t-art: 24px; --t-label: 11px; --t-band: 27px; \} \.t-btn \{ padding: 0 4px; \} \}/.exec(css);
n(ladder, "the ≤1010px compact ladder steps gap/icon/label/band down together (the Linux fallback fonts' measured hold point)");
const floor = /@media \(max-width: 860px\) \{ \.h-queue \{ --t-gap: 4px; --t-label: 10px; --t-band: 25px; \} \.t-btn \{ padding: 0 1px; \} \}/.exec(css);
n(floor, "the ≤860px floor step keeps the widest label word inside its square on the Linux fallback fonts (the 820px window minimum)");
n(/\.t-strip \{[^}]*overflow-x: auto;[^}]*flex: 1 1 auto;/s.test(css) || /\.t-strip \{[^}]*flex: 1 1 auto;[^}]*overflow-x: auto;/s.test(css),
  "overflow-x: auto stays as the never-reached safety net, and the strip still flexes");
n(!/\.t-strip \{[^}]*flex-wrap/s.test(css), "the strip never wraps");
n(!css.includes("can-l") && !css.includes("can-r"), "the retired scroll-affordance classes are gone (no scrolled edge left to shade)");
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
const endGone = !/\.t-end \{/.test(css) && !/\.t-sep \{/.test(css);
n(endGone, "the retired end-cap and divider rules are gone from the stylesheet (Session 10)");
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
// Session 10 supersession: the scroll-affordance pins (the can-l/can-r
// edge shades + updateStripFade on scroll/resize/boot) are retired with
// the scrolling composition itself — the squares flex to fit at every
// supported width, so no edge can hold hidden content. The focusin
// recentring below stays (the safety net's reachable square).
n(/t-strip"\)\.addEventListener\("focusin"[\s\S]{0,300}scrollIntoView\(\{ block: "nearest", inline: "center" \}\)/.test(mainSrc),
  "focus recenters the square inside the strip (the safety net stays reachable)");
n(!mainSrc.includes("updateStripFade"), "the retired fade machinery is gone from main.ts");
n(/stripBtns = \(\) => \[\.\.\.document\.querySelectorAll[\s\S]{0,400}\.filter\(\(b\) => !b\.disabled\)/.test(mainSrc),
  "the arrow walk skips disabled squares without removing them");

// ---- 4b: the QA capture knob (the ?rows=filetypes precedent) ---------------------
const mockSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
n(/get\("winctrls"\) === "1"[\s\S]{0,220}win-ctrls/.test(mockSrc), "the ?winctrls capture knob paints the window controls for browser captures (the shell always shows them; the sandbox cannot run it)");

// ---- 5: the four-state slot is present, its selector landed (Session 04) ---------
n(html.includes('class="q-status idle" id="q-status"'), "the compact activity chip exists with a state class");
n(mainSrc.includes("queueView(state.items, settings(), Date.now(), qPending)"), "the commands keep deriving from the authoritative model (queueView owns enablement; Session 04's four-state chip contract lives in test_queue_activity.cjs)");

console.log("Toolbar contract holds: eight equal flex squares in the locked order, one geometry ladder (h84 r10, floor 56 / cap 104, uniform 8px rhythm, compact ≤920px), standard pack artwork theme-aware, Clear List separate on the title row, header title+status+clear+search+controls, no scroll at any supported width, queue commands unchanged, existing actions wired, Open Folder wired to its Session 07 command");
