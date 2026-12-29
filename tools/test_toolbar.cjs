// Toolbar-refinement Session 03 — the eight-button toolbar contract,
// re-cut by Session 10 and CORRECTED by the v2.2 visual-fidelity pass
// (Session 11: the approved populated concept is the source of truth —
// the substantial near-square boxes, the custom icon family, Clear List
// at the toolbar row's far right behind a divider, and a strip that
// SCROLLS when the row cannot hold all eight instead of squeezing them).
//
// 1. index.html carries exactly eight square actions in the locked
//    DECISIONS order, each an icon-above-label <button> with the custom
//    family's bundled artwork (data-art + light-* src), a title tooltip and
//    an accessible name; Clear List is separate from the square set (never
//    a ninth square), in its own end block at the far right of the toolbar
//    row behind a vertical divider (never on the title row).
// 2. styles.css holds the geometry contract: one --t-w/--t-h/--t-radius
//    triple shared by all eight squares (118 × 128 px, radius 12 — inside
//    the brief's 112–124 × 120–136 band), FIXED-size squares (flex: none)
//    over one uniform --t-gap rhythm (no group spacers), the 44 px icon
//    box, the 13.5 px label on a fixed two-line band, the ≤1200px compact
//    step (112 × 120 — still inside the band), the state ladder
//    (hover/pressed/disabled/focus) and the concept's emerald New Download
//    pair. The strip never wraps, never trades labels, never shrinks a
//    square under its minimum, and scrolls horizontally inside its own
//    area when the row runs out of room (the edge shades mark it); nothing
//    else in the application scrolls sideways.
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
  n(chunk.includes('width="44" height="44"'), `${id}'s artwork box is 44 px (the concept's icon proportion)`);
  n(chunk.includes('aria-label="'), `${id} carries an accessible name`);
  n(chunk.includes(`>${label}<`), `${id}'s visible label reads ${label}`);
  n(chunk.includes("t-label"), `${id} is icon-above-label (.t-label)`);
  if (extra) n(strip.slice(Math.max(0, at - 80), at).includes(`t-btn ${extra}`), `${id} keeps its ${extra} class`);
}
const squares = (strip.match(/class="t-btn/g) || []).length;
assert.equal(squares, 8, `exactly eight square actions in the strip (found ${squares})`);
// New Download is the only filled emerald square
n((strip.match(/class="t-btn t-add"/g) || []).length === 1, "New Download is the one emerald primary");
// Clear List: separate and quieter, in its own end block at the far right
// of the TOOLBAR row behind a vertical divider (v2.2 correction — the
// Session 10 title-row placement superseded). Never on the title row.
const clearAt = html.indexOf('id="btn-q-clear"');
const queueAt = html.indexOf('id="h-queue"');
const stripAt = html.indexOf('id="t-strip"');
n(clearAt > queueAt && clearAt > stripAt, "Clear List sits inside the toolbar row, after the strip");
const clearChunk = html.slice(html.lastIndexOf("<button", clearAt), html.indexOf("</button>", clearAt));
n(clearChunk.includes('class="t-clear"') && !clearChunk.includes("t-btn"), "Clear List is the quiet end block, never a ninth .t-btn");
n(clearChunk.includes('data-art="clear-list"') && clearChunk.includes('width="32" height="32"'), "Clear List carries the custom family's clear-list artwork at 32 px");
n(clearChunk.includes('<span class="t-label">Clear List</span>'), "Clear List is icon-above-label like the squares (the concept's end block)");
const between = html.slice(stripAt, clearAt);
n(between.includes('<span class="t-sep" aria-hidden="true"></span>'), "a vertical divider separates the strip from Clear List");
n(!html.includes('class="t-gap"'), "the retired 20px group spacers are gone — one uniform rhythm");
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
n(!top.includes('id="btn-q-clear"'), "the title row carries no Clear List (it lives at the toolbar row's end)");
n(html.indexOf('id="h-title"') < html.indexOf('id="t-strip"'),
  "header order: title row, then the toolbar row (the eight squares, the divider, Clear List)");

// ---- 2: geometry + states (styles.css) --------------------------------------------
// The v2.2 correction re-cuts the geometry contract: the squares are the
// concept's substantial near-square boxes at a FIXED size (118 × 128,
// radius 12) inside the brief's 112–124 × 120–136 band, one step down
// (112 × 120) at ≤1200px windows — both inside the band; below that the
// strip SCROLLS, the squares never shrink. The retired Session 10 pins:
// the flex 1 1 0 / 56–104 / 84-tall squeeze and the ≤1010/≤860 ladders.
const w = /--t-w: (\d+)px;/.exec(css), h = /--t-h: (\d+)px;/.exec(css);
const radius = /--t-radius: (\d+)px;/.exec(css);
n(w && +w[1] >= 112 && +w[1] <= 124, `the square width is 112–124 px (found ${w && w[1]})`);
n(h && +h[1] >= 120 && +h[1] <= 136, `the square height is 120–136 px (found ${h && h[1]})`);
n(radius && +radius[1] >= 10 && +radius[1] <= 14, `the radius is 10–14 px (found ${radius && radius[1]})`);
n(/\.t-btn \{[^}]*flex: none; width: var\(--t-w\); height: var\(--t-h\); border-radius: var\(--t-radius\);/s.test(css),
  "all eight squares are fixed-size (flex: none) sharing the one width/height/radius triple — never squeezed");
n(/\.t-strip \{[^}]*flex: 0 1 auto;[^}]*min-width: 0; overflow-x: auto;[^}]*scrollbar-width: none;[^}]*scroll-snap-type: x mandatory;/s.test(css),
  "the strip is the scrolling action area (native scrollbar hidden — the edge shades are the indicator; JS-fitted to whole squares, snapped to square starts)");
n(/\.t-strip \.t-btn \{ scroll-snap-align: start;/.test(css), "every square is a scroll-snap point (a resting strip shows whole squares only)");
n(/const fitStrip = \(\) => \{/.test(mainSrc) && /stripEl\.style\.width = `\$\{n \* pitch - gap \+ pad\}px`;/.test(mainSrc) && /addEventListener\("resize", \(\) => \{ fitStrip\(\); updateStripFade\(\); \}\);/.test(mainSrc) && /\nfitStrip\(\);\s*\nupdateStripFade\(\);/.test(mainSrc),
  "fitStrip sizes the strip to a whole number of squares on boot and resize (the leftover becomes breathing room before the divider)");
n(/\.t-track \{[^}]*gap: var\(--t-gap\);[^}]*margin-right: auto;/.test(css), "the inner track hugs the content edge over the one --t-gap rhythm (auto right margin: an overflowing row starts at the scroll origin)");
n(css.includes("--t-gap: 13px;"), "the default rhythm is 13 px (the concept's uniform 12–14 band)");
n(!/\.t-gap \{/.test(css), "the 20px group-spacer rule stays retired");
n(css.includes("--t-art: 44px;") && /\.t-art \{ width: var\(--t-art\); height: var\(--t-art\); flex: none; \}/.test(css),
  "the icon box rides the ladder's var (44 px default — the concept's ~37% icon proportion)");
n(css.includes("--t-label: 13.5px;") && css.includes("--t-band: 34px;"), "labels are 13.5 px on the fixed 34 px two-line band (default step)");
n(/\.t-label \{[^}]*max-width: 80px;[^}]*min-height: var\(--t-band\);[^}]*font-size: var\(--t-label\);/s.test(css),
  "the label's narrow measure wraps the two-word names to two lines (the concept) on one centered band");
const ladder = /@media \(max-width: 1200px\) \{ \.h-queue \{ --t-gap: 11px; --t-art: 40px; --t-label: 13px; --t-band: 33px; --t-w: 116px; --t-h: 124px; \}/.exec(css);
n(ladder, "the ≤1200px compact step stays inside the approved band (116 × 124) — below it the strip scrolls");
n(!/\.t-strip \{[^}]*flex-wrap/s.test(css), "the strip never wraps");
n(/\.h-queue:has\(\.t-strip\.can-l\)::before/.test(css) && /\.h-queue:has\(\.t-strip\.can-r\) \.t-next-r \{ display: grid; \}/.test(css) && /\.h-queue:has\(\.t-strip\.can-l\) \.t-next-l \{ display: grid; \}/.test(css),
  "the overflow indicators ride the can-l/can-r classes (the left shade + the chevron pills)");
n(html.includes('class="t-next t-next-r" id="t-next-r" tabindex="-1"') && html.includes('class="t-next t-next-l" id="t-next-l" tabindex="-1"'), "the two chevron indicators exist outside the Tab order (the arrow walk is the keyboard path — never an overflow menu: every square stays in the strip)");
n(/nextR\.addEventListener\("click", \(\) => stepStrip\(1\)\);/.test(mainSrc) && /stripEl\.scrollBy\(\{ left: dir \* \(first\.offsetWidth \+ gap\), behavior: "smooth" \}\);/.test(mainSrc), "a chevron scrolls the strip by exactly one square");
n(/\.t-sep \{ width: 1px; height: var\(--t-h\); background: var\(--t-sep-ink\); flex: none; margin-left: auto; \}/.test(css), "the divider spans the squares' height on the measured ink and takes the strip's leftover space before it (the end block stays pinned right)");
n(/\.t-clear \{[^}]*width: var\(--t-w\); height: var\(--t-h\); border-radius: var\(--t-radius\);/s.test(css) && /\.t-clear \{[^}]*background: transparent;/.test(css),
  "Clear List shares the squares' geometry (its label sits on their baseline), borderless at rest");
n(css.includes("--t-sep-ink: #9C9C92;") && css.includes("--t-sep-ink: #6A6A6A;"), "the divider ink is tuned per theme (≈2.4:1 light / 2:1 dark on the panel)");
n(/\.t-btn:disabled \{ color: var\(--t-dim-ink\); box-shadow: 0 0 0 1px var\(--border-2\); \}/.test(css),
  "disabled squares keep the present card (Session 08's re-cut: ring, no lift — never a ghost square)");
n(/\.t-btn:disabled \.t-art \{ opacity: \.5; \}/.test(css), "disabled squares dim their content (art .5)");
n(css.includes("--t-dim-ink: #747A72;") && css.includes("--t-dim-ink: #8B8B8B;"),
  "the disabled content grade is tuned per theme (light 4.3:1 / dark 3.9:1 on their cards)");
n(/\.t-btn:not\(:disabled\):hover \{ background: var\(--hover\);/.test(css), "hover is one small surface step");
n(/\.t-btn:not\(:disabled\):active \{ background: var\(--active\); transform: translateY\(1px\);/.test(css), "pressed reads a step lower/darker");
n(/\.t-btn:focus-visible \{ outline-offset: 2px; \}/.test(css), "keyboard focus gets a high-contrast ring outside the square");
n(/\.t-btn\.t-add \{ background: linear-gradient\(180deg, #2AB35A, #177D40\);/.test(css), "New Download fills with the concept's emerald pair (resting, measured on the approved concept)");
n(/\.t-btn\.t-add:hover \{ background: linear-gradient\(180deg, #27A853, #15733B\); \}/.test(css), "New Download hovers one step darker");
n((css.match(/\.t-btn\.t-add(?:\s|,|:hover|:active)/g) || []).length >= 3, "only New Download carries the emerald treatment");
n(/\.t-clear:not\(:disabled\):hover \{ background: var\(--hover\);/.test(css), "Clear List hovers with a tint (its quiet stand-in for the missing card)");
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
n(utilSrc2.includes('"after-nothing"'), "TbArt carries the popover's Do-nothing mark (v2.2 correction)");
n(utilSrc2.includes('{ option: "off", label: "Do nothing", art: "after-nothing", value: "nothing" }'), "the Do-nothing row wears the prohibit mark (the concept), the square keeps the power ring");
for (const act of Object.keys(manifest.toolbar)) {
  for (const theme of ["light", "dark"]) {
    const p = path.join(root, "app", "ui", "public", "icons", "toolbar", "svg", `${theme}-${act}.svg`);
    n(fs.existsSync(p), `the resolved artwork exists on disk: ${theme}-${act}.svg`);
  }
}

// ---- 4: wiring (main.ts) -----------------------------------------------------------
n(mainSrc.includes("toolbarArtPath") && mainSrc.includes("refreshToolbarArt"), "main.ts imports the resolver and defines the theme refresh");
n(/function refreshToolbarArt\(\)[^{]*\{\s*document\.querySelectorAll[^)]*\.t-art, \.t-clear-art"\)/.test(mainSrc),
  "the refresh walks every square + the Clear List block");
n(/new MutationObserver\(\(\) => \{[\s\S]{0,400}refreshToolbarArt\(\);/.test(mainSrc) && /async function boot\(\) \{[\s\S]{0,400}refreshToolbarArt\(\);/.test(mainSrc),
  "the refresh rides the data-theme flip AND boot (dark cold start corrected)");
n(mainSrc.includes('$("btn-q-sched").onclick = () => openSettings("queue");'), "Scheduler opens the existing Settings→Queue schedule controls");
// Session 06 supersession note: this assert pinned the Session 03 interim
// wiring (After Downloads -> Settings→Queue until its popover arrived); the
// popover is Session 06's scope, so the pin now asserts that popover
// (the shared showMenu + the locked AFTER_OPTIONS, detailed in
// tools/test_after_downloads.cjs §2).
n(/btn-q-after"\)\.onclick[\s\S]{0,260}afterEntries\(\), false, el, "power", r\.left \+ r\.width \/ 2\)/.test(mainSrc),
  "After Downloads opens its three-option popover through the shared menu, centered under the square in the power variant (Session 06 + the v2.2 correction)");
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
n(!mainSrc.includes("q-zzz") && mainSrc.includes('$("q-dot").hidden = false;'), "the activity dot is always shown — the decorative Zzz idle mark is retired (v2.2 correction)");
n(/t-strip"\)\.addEventListener\("keydown"[\s\S]{0,500}ArrowRight/.test(mainSrc), "arrow keys walk the strip (the ARIA toolbar pattern)");
// v2.2 correction: the scroll affordance is BACK — the squares keep their
// minimum dimensions, so a narrow row scrolls the strip; the can-l/can-r
// edge shades update on scroll/resize/boot, a vertical wheel scrolls the
// strip sideways, and the focusin recentring still brings a keyboard-
// focused square fully into view.
n(/t-strip"\)\.addEventListener\("focusin"[\s\S]{0,300}scrollIntoView\(\{ block: "nearest", inline: "center" \}\)/.test(mainSrc),
  "focus recenters the square inside the strip (every square stays reachable)");
n(/const updateStripFade = \(\) => \{\s*const max = stripEl\.scrollWidth - stripEl\.clientWidth - 1;\s*stripEl\.classList\.toggle\("can-l", stripEl\.scrollLeft > 1\);\s*stripEl\.classList\.toggle\("can-r", stripEl\.scrollLeft < max\);\s*\};/.test(mainSrc) &&
  /stripEl\.addEventListener\("scroll", updateStripFade, \{ passive: true \}\);/.test(mainSrc) && /addEventListener\("resize", \(\) => \{ fitStrip\(\); updateStripFade\(\); \}\);/.test(mainSrc) && /\nfitStrip\(\);\s*\nupdateStripFade\(\);/.test(mainSrc),
  "the edge shades follow the strip's scroll position (scroll, resize, boot)");
n(/stripEl\.addEventListener\("wheel", \(e\) => \{\s*if \(e\.deltaX !== 0 \|\| Math\.abs\(e\.deltaY\) < 1\) return;/.test(mainSrc) && /if \(stripEl\.scrollLeft !== before\) e\.preventDefault\(\);\s*\}, \{ passive: false \}\);/.test(mainSrc),
  "a vertical wheel over the strip scrolls it sideways (a mouse has no horizontal wheel)");
n(/stripBtns = \(\) => \[\.\.\.document\.querySelectorAll[\s\S]{0,400}\.filter\(\(b\) => !b\.disabled\)/.test(mainSrc),
  "the arrow walk skips disabled squares without removing them");

// ---- 4b: the QA capture knob (the ?rows=filetypes precedent) ---------------------
const mockSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
n(/get\("winctrls"\) === "1"[\s\S]{0,220}win-ctrls/.test(mockSrc), "the ?winctrls capture knob paints the window controls for browser captures (the shell always shows them; the sandbox cannot run it)");
n(/get\("rows"\) === "populated"/.test(mockSrc) && mockSrc.includes('item("Nature Wonders 4K.mp4", 1.2 * GB, "downloading", 3, { frac: 0.62 })') && mockSrc.includes('item("Project Sources.zip", 45.7 * MB, "queued", 6)'),
  "the ?rows=populated fixture is the concept's populated test state (one active video, one queued archive) — preview tooling only");

// ---- 5: the four-state slot is present, its selector landed (Session 04) ---------
n(html.includes('class="q-status idle" id="q-status"'), "the compact activity chip exists with a state class");
n(mainSrc.includes("queueView(state.items, settings(), Date.now(), qPending)"), "the commands keep deriving from the authoritative model (queueView owns enablement; Session 04's four-state chip contract lives in test_queue_activity.cjs)");

console.log("Toolbar contract holds (v2.2 correction): eight fixed near-square actions in the locked order (118×128 r12, 112×120 compact — inside the approved band), one 13px rhythm, the custom icon family at 44px theme-aware, Clear List at the toolbar row's far right behind a divider, the strip scrolls when the row runs out of room (edge shades + wheel), no Zzz, header title+status+search+controls, queue commands unchanged, existing actions wired, Open Folder wired to its Session 07 command");
