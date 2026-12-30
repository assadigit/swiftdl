// Toolbar-refinement Session 03 — the eight-button toolbar contract,
// re-cut by Session 10, CORRECTED by the v2.2 visual-fidelity pass
// (Session 11: the approved populated concept is the source of truth —
// the substantial near-square boxes, the custom icon family, Clear List
// at the toolbar row's far right behind a divider, and a strip that
// SCROLLS when the row cannot hold all eight instead of squeezing them),
// then RE-CUT by Session 12 — the owner's "one-sitting" directive after
// testing v0.13.20: "I just want to see all icons in one-sitting without
// needing to slide." Smaller tiles that FLEX across the row, Clear List as
// a regular tile (the owner's choice: "make clear list a button like
// others"), and the strip scrolling only as the fallback below the tiles'
// floor (DECISIONS #129 supersedes #120's scroll-first rule and #122's
// divider + end block).
//
// 1. index.html carries nine tiles in the locked order: the eight square
//    actions of the DECISIONS order, each an icon-above-label <button> with
//    the bundled artwork (data-art + the light PNG src — the premium 3D
//    glass icon pack v5.0.0, re-cut from the custom SVG family), a title
//    tooltip and an accessible name, then Clear List as the ninth tile
//    inside the strip (class t-btn t-clear — the same geometry rule, its
//    Session 14 semantics unchanged); no divider, no end block, never on
//    the title row.
// 2. styles.css holds the geometry contract: every tile an equal flex
//    share of the row (flex: 1 1 0) bounded by --t-floor (80 px) and
//    --t-max (124 px) on a portrait 13:14 ratio, radius 10–12 by step, over
//    one uniform --t-gap rhythm (no group spacers), the icon box at ≈35 %
//    of the tile on three window steps (30 px / 36 px / 44 px), the label
//    on a fixed two-line band (11.5 / 12.5 / 13.5 px), the state ladder
//    (hover/pressed/disabled/focus) and the concept's emerald New Download
//    pair. The strip never wraps, never trades labels, never shrinks a
//    tile under its floor; at the default 1120×700 window and above all
//    nine tiles are visible at once (measured: 86 × 93 at 1120, no
//    overflow), and only a row narrower than nine floor tiles (≈1060 px
//    windows) scrolls horizontally inside its own area (the edge shade and
//    the chevrons mark it); nothing else in the application scrolls
//    sideways.
// 3. util.ts toolbarArtPath resolves every action × theme to a bundled
//    file that exists on disk (the glass pack's PNG pairs for the squares,
//    the v2 custom family's SVGs for the popover's three marks).
// 4. main.ts wires the strip: the existing queue command set rides
//    Start/Pause/Resume unchanged; Scheduler/After Downloads/Speed
//    Limiter open existing surfaces; Open Folder rides its own
//    open_default_folder command (Session 07, detailed in
//    tools/test_open_folder.cjs); focus recenters inside the strip;
//    arrow keys walk the row; the artwork re-points on theme flips
//    (refreshToolbarArt at module start — before first paint — + at boot
//    + in the data-theme observer), fitted with object-fit: contain.
// 5. No Stop queue, no Delete Completed / Stop All / Grabber / Tell a
//    Friend — the pack's forbidden-action list.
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
  ["btn-q-limit", "Speed Limiter", "speed-limit", null],
  ["btn-q-after", "After Downloads", "after-download", null],
  ["btn-q-folder", "Open Folder", "open-downloads-folder", null],
];
let last = -1;
for (const [id, label, art, extra] of ORDER) {
  const at = strip.indexOf(`id="${id}"`);
  n(at > last, `${id} appears in the locked order (after the previous action)`);
  n(at > -1, `${id} exists inside the strip`);
  last = at;
  const chunk = strip.slice(at, strip.indexOf("</button>", at));
  n(chunk.includes(`data-art="${art}"`), `${id} carries the pack artwork key ${art}`);
  n(chunk.includes(`icons/toolbar/light/${art}.png`), `${id}'s src is the bundled light PNG export`);
  n(chunk.includes('width="88" height="88"'), `${id}'s artwork box attrs read 88 px (the wide step's doubled box; the CSS var sizes it)`);
  n(chunk.includes('aria-label="'), `${id} carries an accessible name`);
  n(chunk.includes(`>${label}<`), `${id}'s visible label reads ${label}`);
  n(chunk.includes("t-label"), `${id} is icon-above-label (.t-label)`);
  if (extra) n(strip.slice(Math.max(0, at - 80), at).includes(`t-btn ${extra}`), `${id} keeps its ${extra} class`);
}
const squares = (strip.match(/class="t-btn/g) || []).length;
assert.equal(squares, 9, `nine tiles in the strip — the eight actions plus Clear List (found ${squares})`);
// New Download is the only filled emerald square
n((strip.match(/class="t-btn t-add"/g) || []).length === 1, "New Download is the one emerald primary");
// Clear List: a regular tile — the ninth inside the strip after Open Folder
// (Session 12, the owner's "make clear list a button like others"; the
// v2.2 end block + divider and the Session 10 title-row placement are both
// superseded — DECISIONS #129). Never on the title row.
const clearAt = html.indexOf('id="btn-q-clear"');
const queueAt = html.indexOf('id="h-queue"');
const stripAt = html.indexOf('id="t-strip"');
const trackEnd = html.indexOf("</div>", html.indexOf('class="t-track"'));
n(clearAt > queueAt && clearAt > stripAt, "Clear List sits inside the toolbar row, after the eight actions");
n(clearAt < trackEnd, "Clear List sits INSIDE the strip's track (a regular tile, not an end block outside it)");
const clearChunk = html.slice(html.lastIndexOf("<button", clearAt), html.indexOf("</button>", clearAt));
n(clearChunk.includes('class="t-btn t-clear"'), "Clear List is a regular .t-btn tile (the t-clear class stays its styling hook)");
n(clearChunk.includes('data-art="clear-list"') && clearChunk.includes('icons/toolbar/light/clear-list.png') && clearChunk.includes('width="88" height="88"'), "Clear List carries the glass pack's clear-list PNG on the tiles' artwork box");
n(clearChunk.includes('<span class="t-label">Clear List</span>'), "Clear List is icon-above-label like the other tiles");
n(!html.includes('class="t-sep"'), "the divider is retired (Session 12 — nothing sits between the strip and Clear List)");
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
  "header order: title row, then the toolbar row (the nine tiles)");

// ---- 2: geometry + states (styles.css) --------------------------------------------
// Session 12 re-cuts the geometry contract (superseding the v2.2 fixed
// 118 × 128 / 116 × 124 squares and, before them, the Session 10 flex
// 56–104 × 84 squeeze): every tile is an equal flex share of the row
// between an 80 px floor and a 124 px ceiling, as tall as their content
// (v0.13.23: the icon box doubled to 60/72/88 px — the owner's "100 %
// bigger" after testing v0.13.22 — so the former fixed 13:14 ratio, which
// capped the tile below the doubled icon, is retired), so nine tiles fit
// the default 1120×700 window (≈86 × 113 each) without scrolling and rest
// at the ceiling on wide windows. The icon/label ladder rides three window
// steps (60/72/88 px icons; 11.5/12.5/13.5 px labels). The strip scrolls
// only below the floor.
const floor = /--t-floor: (\d+)px;/.exec(css), max = /--t-max: (\d+)px;/.exec(css);
const radius = /--t-radius: (\d+)px;/.exec(css);
n(floor && +floor[1] === 80, `the tile floor is 80 px (found ${floor && floor[1]}) — nine floor tiles need 784 px of row`);
n(max && +max[1] === 124, `the tile ceiling is 124 px (found ${max && max[1]}) — the v2.2 band's top, never larger`);
n(radius && +radius[1] >= 10 && +radius[1] <= 14, `the radius is 10–14 px (found ${radius && radius[1]})`);
n(/\.t-btn \{\s*flex: 1 1 0; min-width: var\(--t-floor\); max-width: var\(--t-max\); border-radius: var\(--t-radius\);/.test(css) && !/\.t-btn \{[^}]*aspect-ratio/.test(css),
  "every tile is an equal flex share bounded by the floor and the ceiling, its height its content (the fixed 13:14 ratio is retired — it capped the tile below the doubled icon) — nine fill the row, none is squeezed under the floor");
n(!/\.t-btn \{[^}]*flex: none;/.test(css) && !css.includes("--t-w:"), "the fixed-size geometry pair is retired (the tiles flex)");
n(/\.t-strip \{[^}]*flex: 0 1 auto; width: 100%;[^}]*min-width: 0; overflow-x: auto;[^}]*scrollbar-width: none;[^}]*scroll-snap-type: x mandatory;/s.test(css),
  "the strip's basis is the full row without grow (the fallback fit can shrink it to whole tiles) and it is the scrolling fallback area (native scrollbar hidden — the edge shade and chevrons are the indicator; snapped to tile starts)");
n(/\.t-track \{ display: flex; align-items: center; gap: var\(--t-gap\); flex: 1 1 0; min-width: min-content; justify-content: center; \}/.test(css),
  "the track takes the strip's width on a zero basis with the tiles' floor as its own minimum (never the labels' unwrapped width — the Session 12 measurement caught exactly that), centring the tiles at the ceiling");
n(/\.t-strip \.t-btn \{ scroll-snap-align: start;/.test(css), "every tile is a scroll-snap point (a resting strip shows whole tiles only)");
n(/const fitStrip = \(\) => \{\s*stripEl\.style\.removeProperty\("width"\);\s*stripEl\.style\.removeProperty\("margin-left"\);\s*placeChevrons\(\);\s*if \(stripEl\.scrollWidth <= stripEl\.clientWidth \+ 1\) return;/.test(mainSrc) && /const n = Math\.max\(1, Math\.floor\(\(avail - 2 \* GUTTER \+ gap\) \/ pitch\)\);/.test(mainSrc) && /stripEl\.style\.width = `\$\{n \* pitch - gap \+ pad\}px`;/.test(mainSrc),
  "fitStrip is the FALLBACK fit only: the strip fills the row unless it overflows, then shows a whole number of floor tiles between two reserved chevron gutters (Session 12 VLM finding: a pill must never cover a tile)");
n(/addEventListener\("resize", \(\) => \{ fitStrip\(\); updateStripFade\(\); \}\);/.test(mainSrc) && /\nfitStrip\(\);\s*\nupdateStripFade\(\);/.test(mainSrc),
  "the fit runs on resize and at boot; the fade classes follow");
n(css.includes("--t-gap: 8px;"), "the default rhythm is 8 px (nine tiles fit the default window)");
n(!/\.t-gap \{/.test(css), "the 20px group-spacer rule stays retired");
n(css.includes("--t-art: 60px;") && /\.t-art \{ width: var\(--t-art\); height: var\(--t-art\); flex: none; object-fit: contain; \}/.test(css),
  "the icon box rides the ladder's var (60 px on the everyday 86 px tile — twice the concept's 30 px, v0.13.23) and fits the glass pack's landscape PNGs with object-fit: contain (never stretched or cropped)");
n(css.includes("--t-label: 11.5px;") && css.includes("--t-band: 29px;"), "labels are 11.5 px on the fixed 29 px two-line band (everyday step)");
n(/\.t-label \{[^}]*max-width: 100%;[^}]*min-height: var\(--t-band\);[^}]*font-size: var\(--t-label\);/s.test(css),
  "the label fills the tile's inner width and wraps the two-word names to two lines (the concept) on one centered band");
const mid = /@media \(min-width: 1201px\) \{ \.h-queue \{ --t-gap: 10px; --t-art: 72px; --t-label: 12\.5px; --t-band: 31px;/.exec(css);
n(mid, "the mid step (≥1201 px) carries 72 px icons and 12.5 px labels (tiles ≈94–124 px)");
const wide = /@media \(min-width: 1501px\) \{ \.h-queue \{ --t-gap: 12px; --t-art: 88px; --t-label: 13\.5px; --t-band: 34px;/.exec(css);
n(wide, "the wide step (≥1501 px) carries 88 px icons and 13.5 px labels on the 124 px ceiling tiles");
n(!/\.t-strip \{[^}]*flex-wrap/s.test(css), "the strip never wraps");
n(/\.h-queue:has\(\.t-strip\.can-l\)::before/.test(css) && /\.h-queue:has\(\.t-strip\.can-r\) \.t-next-r \{ display: grid; \}/.test(css) && /\.h-queue:has\(\.t-strip\.can-l\) \.t-next-l \{ display: grid; \}/.test(css),
  "the overflow indicators ride the can-l/can-r classes (the left shade + the chevron pills)");
n(html.includes('class="t-next t-next-r" id="t-next-r" tabindex="-1"') && html.includes('class="t-next t-next-l" id="t-next-l" tabindex="-1"'), "the two chevron indicators exist outside the Tab order (the arrow walk is the keyboard path — never an overflow menu: every square stays in the strip)");
n(/nextR\.addEventListener\("click", \(\) => stepStrip\(1\)\);/.test(mainSrc) && /stripEl\.scrollBy\(\{ left: dir \* \(first\.offsetWidth \+ gap\), behavior: "smooth" \}\);/.test(mainSrc), "a chevron scrolls the strip by exactly one square");
n(!/\.t-sep \{/.test(css) && !css.includes("--t-sep-ink"), "the divider rule and its ink tokens are retired (Session 12)");
n(!/\.t-clear \{\s*flex: none;/.test(css) && !/\.t-clear-art/.test(css), "Clear List has no geometry of its own — it rides the .t-btn tile rule entirely (its class appears only in the reduced-motion rule; Session 12)");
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
n(!/\.t-clear:not\(:disabled\):hover/.test(css), "Clear List rides the tiles' own hover rule (no separate quiet stand-in — Session 12)");
n(!css.includes("@media (min-width: 1650px)") && !css.includes("@media (max-width: 960px)"),
  "the superseded 1650/960 header trades are retired (the strip scrolls instead)");
n(css.includes("--t-lift: rgba(46, 52, 47, .07);") && css.includes("--t-lift: rgba(0, 0, 0, .32);"),
  "the squares' subtle rest lift is tuned per theme (light and dark independently)");
n(/@media \(prefers-reduced-motion: reduce\) \{ \.t-btn, \.t-clear \{ transition: none; \}/.test(css), "the state transitions rest under reduced motion");

// ---- 3: toolbarArtPath (util.ts) --------------------------------------------------
const utilSrc2 = utilSrc; // keep the readable name
n(/export type TbArt = TbPng \| TbMark;/.test(utilSrc2) && utilSrc2.includes("after-downloads-standby") && utilSrc2.includes('"after-download"'),
  "TbArt is the nine glass-pack PNG keys + the popover's three SVG marks (incl. the single after-download square key)");
n(/export function toolbarArtPath\(art: TbArt, theme: "light" \| "dark"\): string \{\s*return TB_PNG\.has\(art\) \? `icons\/toolbar\/\$\{theme\}\/\$\{art\}\.png` : `icons\/toolbar\/svg\/\$\{theme\}-\$\{art\}\.svg`;/.test(utilSrc2),
  "toolbarArtPath resolves the squares to the resolved theme's PNG and the popover marks to the theme-paired SVG (never an inversion)");
n(utilSrc2.includes('"after-nothing"'), "TbArt carries the popover's Do-nothing mark (v2.2 correction)");
n(utilSrc2.includes('{ option: "off", label: "Do nothing", art: "after-nothing", value: "nothing" }'), "the Do-nothing row keeps the prohibit mark (the concept); the square wears the glass pack's one after-download file");
for (const act of Object.keys(manifest.toolbar)) {
  for (const theme of ["light", "dark"]) {
    const rel = manifest.toolbar[act].png ? manifest.toolbar[act].png[theme] : manifest.toolbar[act].svg[theme];
    const p = path.join(root, "app", "ui", "public", "icons", rel);
    n(fs.existsSync(p), `the resolved artwork exists on disk: ${rel}`);
    assert.equal(path.basename(p), path.basename(manifest.toolbar[act].png ? manifest.toolbar[act].png[theme] : manifest.toolbar[act].svg[theme]));
  }
}

// ---- 4: wiring (main.ts) -----------------------------------------------------------
n(mainSrc.includes("toolbarArtPath") && mainSrc.includes("refreshToolbarArt"), "main.ts imports the resolver and defines the theme refresh");
n(/function refreshToolbarArt\(\) \{\s*const theme = rowTheme\(\);\s*document\.querySelectorAll[^)]*\.t-art"\)/.test(mainSrc),
  "the refresh walks every tile's .t-art (Clear List's artwork rides the same class — Session 12)");
n(/new MutationObserver\(\(\) => \{[\s\S]{0,400}refreshToolbarArt\(\);/.test(mainSrc) && /async function boot\(\) \{[\s\S]{0,400}refreshToolbarArt\(\);/.test(mainSrc) && /^refreshToolbarArt\(\);$/m.test(mainSrc),
  "the refresh rides the data-theme flip, boot AND module start (a dark cold start never paints a light icon)");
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

console.log("Toolbar contract holds (Session 12 — the owner's one-sitting directive): nine flex tiles in the locked order (the eight actions + Clear List as a regular tile; 80–124 px wide, as tall as their content, ≈86×113 at the default window — all visible at once, no sliding), one 8px rhythm, the glass icon pack's PNGs at 60/72/88px (object-fit: contain, twice v0.13.22 at the owner's direction) theme-aware by window step, the strip scrolls only below the floor (edge shade + chevrons + wheel), no divider, no Zzz, header title+status+search+controls, queue commands unchanged, existing actions wired, Open Folder wired to its Session 07 command");
