// Toolbar-refinement Session 05 — the Speed Limiter / Scheduler entry-point
// contract.
//
// 1. The pure selectors (util.ts, run directly via the transpile pattern):
//    limitChip is the ONE label/active derivation both surfaces paint (the
//    Network card chip and the toolbar square: "No limit" explicit, never a
//    stale cap; "≤ X/s" in the app's own bytes() form the limit menu has
//    always used); scheduleChip derives the entry state from the same
//    authoritative fields the queue's gating reads (a still-pending start-at
//    — the same startAt > now gate queueView holds — or a daily window with
//    both times set, the only shape the Settings save gate accepts).
// 2. The wiring (main.ts): renderNav's Network chip and renderQueue's two
//    toolbar squares both read the shared selectors — no second formatting
//    site; the tooltip/accessible name carry the state; the compact on-state
//    rides the selector's active/armed flag; the squares keep opening the
//    existing surfaces (the limitEntries menu / Settings→Queue) and invoke
//    no new backend command.
// 3. No parallel state: no new persisted field or storage key for the
//    limiter/scheduler; the scheduling rules themselves (queueView's gating,
//    the Settings one-sided-window error) are untouched.
// 4. The stylesheet: the compact selected-states swap the hairline ring's
//    tint and the label color only — same ring geometry, same surface, no
//    width/padding change — with the Speed Limiter on the app's active-
//    constraint amber (the .limit.on family) and the Scheduler on the
//    waiting slate; the resting markup stays the approved neutral square.
// 5. The QA knobs: ?limit=<kib> seeds the boot settings payload (the
//    restart-restored-value path) and ?sched=daily|startat|both the schedule
//    shapes.
const fs = require("fs"), path = require("path"), assert = require("assert");
const vm = require("vm");
const root = path.join(__dirname, "..");
const n = (ok, label) => { assert.ok(ok, label); };

const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
const utilSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
const mockSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");

// ---- 1: the pure selectors ---------------------------------------------------------
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const js = ts.transpileModule(utilSrc, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports05 = {};
  vm.runInContext(js, vm.createContext({ exports: exports05, module: { exports: exports05 }, console }));
  const u = exports05;
  n(u.limitChip && u.scheduleChip, "the Session 05 selectors must export from util.ts");

  // limitChip — the active/unlimited truth and the one shared label.
  const LIM = [
    [0, false, "No limit"],
    [256, true, "≤ 256 KB/s"],
    [1024, true, "≤ 1.00 MB/s"],
    [5120, true, "≤ 5.00 MB/s"],
    [10240, true, "≤ 10.0 MB/s"],
    [300, true, "≤ 300 KB/s"],
    [1, true, "≤ 1.00 KB/s"],
    [-0, false, "No limit"],
  ];
  for (const [kib, active, label] of LIM) {
    const c = u.limitChip(kib);
    assert.equal(c.active, active, `limitChip(${kib}).active must be ${active}`);
    assert.equal(c.label, label, `limitChip(${kib}).label must read "${label}" (got "${c.label}")`);
  }

  // scheduleChip — the entry state from the same fields the gating reads.
  const now = new Date("2026-12-28T12:00:00").getTime();
  const at = (h, m, day = 28) => new Date(`2026-12-${String(day).padStart(2, "0")}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`).getTime();
  const S = [
    // nothing configured — the honest neutral square
    [0, "", "", false, ""],
    // start-at pending (today) — the queueView `startAt > now` gate
    [at(20, 30), "", "", true, "starts at 20:30"],
    // start-at pending (another day) — the weekday rides, the Start tooltip's own shape
    [at(6, 0, 29), "", "", true, "starts at Tue 06:00"],
    // a start-at already gone never arms the square (it no longer gates anything)
    [at(11, 0), "", "", false, ""],
    // a daily window, both times — byte-stable nightly window
    [0, "22:00", "06:00", true, "daily window 22:00–06:00"],
    // one-sided windows cannot save (the Settings gate) and gate nothing — not armed
    [0, "22:00", "", false, ""],
    [0, "", "06:00", false, ""],
    // both constraints together — the later moment is what the queue waits for
    [at(20, 30), "22:00", "06:00", true, "starts at 20:30 · daily window 22:00–06:00"],
    // the degenerate always-open window (start == end, dailyWindowOpen: never closes)
    [0, "08:00", "08:00", true, "daily window 08:00–08:00"],
  ];
  for (const [startAt, ds, de, armed, detail] of S) {
    const c = u.scheduleChip(startAt, ds, de, now);
    assert.equal(c.armed, armed, `scheduleChip(${startAt}, "${ds}", "${de}") must be armed=${armed}`);
    assert.equal(c.detail, detail, `scheduleChip(${startAt}, "${ds}", "${de}").detail must read "${detail}" (got "${c.detail}")`);
  }

  // The schedule's gating semantics are UNCHANGED — the selector must agree
  // with queueView's own gates on the same inputs (no parallel scheduler).
  n(u.queueView([{ status: "queued" }], { manualHold: false, startAt: at(20, 30), dailyStart: "", dailyEnd: "" }, now).nextStart === at(20, 30),
    "the armed start-at is the same moment queueView's nextStart reports");
  n(u.scheduleChip(at(20, 30), "", "", now).armed && u.queueView([{ status: "queued" }], { manualHold: false, startAt: at(20, 30), dailyStart: "", dailyEnd: "" }, now).canStart === false,
    "the armed square and the gated Start button agree (start-at holds the queue)");

  console.log("Session 05 selectors hold (§1: the limit matrix incl. explicit unlimited, the schedule matrix incl. past start-at/one-sided/both/always-open, gating agreement with queueView)");
}

// ---- 2: the wiring — one derivation site, two views --------------------------------
{
  // The Network card chip rides the shared selector (the output is the
  // output it always had — now provably the same string the toolbar paints).
  n(mainSrc.includes("const lim = limitChip(state.settings?.speedLimitKib || 0);"), "renderNav derives the Network chip from the shared limitChip selector");
  n(mainSrc.includes('$("limit-btn").textContent = lim.label;') && mainSrc.includes('$("limit-btn").classList.toggle("on", lim.active);'), "the Network chip's text and on-state come from the selector (unchanged appearance)");
  n(!mainSrc.includes("`≤ ${bytes(lim * 1024)}/s`"), "the old inline chip formatting site is gone (no second label derivation)");

  // The two toolbar squares: the state, the tooltip, the accessible name and
  // the compact on-state all from the selectors.
  n(mainSrc.includes("const limChip = limitChip(settings().speedLimitKib);"), "renderQueue derives the toolbar square's state from the same limitChip");
  n(mainSrc.includes('limitBtn.classList.toggle("t-on", limChip.active);'), "the compact on-state rides the selector's active flag");
  n(mainSrc.includes('limitBtn.title = limitTitle;') && mainSrc.includes('limitBtn.setAttribute("aria-label", limitTitle);'), "the tooltip and accessible name carry the live state");
  n(mainSrc.includes('const limitTitle = limChip.active ? `Speed limiter — ${limChip.label}` : "Speed limiter — no limit";'), "unlimited is explicit — never a stale previous cap");
  n(mainSrc.includes("const schChip = scheduleChip(settings().startAt, settings().dailyStart, settings().dailyEnd, Date.now());"), "the Scheduler square derives from the shared scheduleChip");
  n(mainSrc.includes('schedBtn.classList.toggle("t-sched", schChip.armed);'), "the Scheduler's compact on-state rides the armed flag");
  n(mainSrc.includes('const schedTitle = schChip.armed ? `Scheduler — ${schChip.detail}` : "Scheduler — no schedule set";'), "the Scheduler's tooltip carries the schedule specifics");

  // The entry points stay the Session 03 wiring — existing surfaces only.
  n(mainSrc.includes('$("btn-q-sched").onclick = () => openSettings("queue");'), "Scheduler keeps opening the existing Settings→Queue controls (no parallel scheduler view)");
  n(/btn-q-limit"\)\.onclick[\s\S]{0,200}limitEntries\(\), false/.test(mainSrc), "Speed Limiter keeps opening the same limitEntries menu the Network chip opens (one settings store)");

  // The render path adds no new backend command and no JS timer — the
  // squares are pure views of the settings the backend last pushed.
  const renderBody = mainSrc.slice(mainSrc.indexOf("function renderQueue()"), mainSrc.indexOf("/** Run one of the three queue commands"));
  n(!/invoke\(|call\(/.test(renderBody), "the entry-state render invokes no backend command (a pure view of the pushed settings)");
  n(!/setInterval|setTimeout|requestAnimationFrame/.test(renderBody), "no JS timer may drive the entry states");
  n(!renderBody.includes("localStorage"), "the entry states read no local storage (one source of truth: the settings payload)");

  console.log("Session 05 wiring holds (§2: both surfaces from the shared selectors, state-carrying tooltip/aria, the Session 03 entry surfaces unchanged, no new command)");
}

// ---- 3: no parallel state / no changed scheduling behavior --------------------------
{
  // The settings fields the selectors read are the store's own (api.ts
  // Settings) — no new UI-side field, no second persisted store.
  const apiSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
  n(apiSrc.includes("speedLimitKib: number;") && apiSrc.includes("startAt: number;") && apiSrc.includes("dailyStart: string;") && apiSrc.includes("dailyEnd: string;"),
    "the derivations read the existing Settings fields only (no schema addition)");
  // The scheduling rules and the Settings validations are untouched.
  n(mainSrc.includes('"Set both daily window times, or clear both."'), "the one-sided daily-window save gate keeps its exact error");
  n(utilSrc.includes("export function dailyWindowOpen(start: string, end: string, hhmm: string): boolean {"), "the daily-window semantics stay where they live (the Rust scheduler's mirror)");
  n(!mainSrc.includes("scheduleChip(") || !mainSrc.includes("function scheduleChip"), "scheduleChip is a pure selector, never re-implemented in the renderer");
  // No new dialogs: the custom limit still opens the existing Speed tab.
  n(mainSrc.includes('run: () => openSettings("speed")'), "the Custom… entry keeps opening the existing Settings→Speed tab");

  console.log("Session 05 no-parallel-state holds (§3: existing fields only, the save gate and window semantics untouched, the existing Custom surface)");
}

// ---- 4: the stylesheet — compact selected-states, geometry untouched ----------------
{
  // The two on-states: tint + label color only, on the base ring's own shape.
  n(/\.t-btn\.t-on \{ color: var\(--amber\); box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--amber\) 45%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
    "the limiter's on-state is the active-constraint amber hairline (the .limit.on family)");
  n(/\.t-btn\.t-sched \{ color: var\(--q-waiting\); box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--q-waiting\) 60%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
    "the scheduler's on-state is the waiting slate at the legible mix (the VLM round-1 fix; the family its closed window paints the queue)");
  // The on-rules may not touch the square's geometry (DECISIONS: never wider).
  const onRule = (cls) => css.slice(css.indexOf(`.t-btn.${cls} {`), css.indexOf("}", css.indexOf(`.t-btn.${cls} {`)) + 1);
  for (const cls of ["t-on", "t-sched"]) {
    const rule = onRule(cls);
    n(!/width|height|padding|min-width|flex-basis/.test(rule), `.${cls} changes no dimension (the square never widens)`);
    n(!/background:\s*linear-gradient/.test(rule), `.${cls} keeps the neutral surface (no fill, the concept's neutral squares)`);
  }
  // The resting markup stays the approved neutral square: no on-class at
  // rest, the neutral tooltips until the first payload lands.
  n(!html.includes('class="t-btn t-on"') && !html.includes('class="t-btn t-sched"'), "the resting squares carry no on-class (the approved neutral look)");
  n(html.includes('title="Speed limiter — no limit"') && html.includes('title="Scheduler — no schedule set"'), "the static tooltips are the neutral forms");

  console.log("Session 05 stylesheet holds (§4: tinted hairline + label color only — no dimension, no fill; neutral resting markup)");
}

// ---- 5: the QA knobs ----------------------------------------------------------------
{
  const block = mockSrc.slice(mockSrc.indexOf("?limit=<kib>"), mockSrc.indexOf("type Listener"));
  n(block.includes('settings.speedLimitKib = Number(lim)'), "the ?limit knob seeds the boot settings payload (the restart-restored-value path)");
  n(block.includes('"22:00"') && block.includes('"06:00"'), "the ?sched=daily knob seeds the byte-stable nightly window");
  n(block.includes("settings.startAt = Date.now() + 2 * 3600 * 1000"), "the ?sched=startat knob seeds the pending start-at (the queue-scheduled shape, settings only)");
  n(block.includes("sched === \"both\""), "the ?sched=both knob seeds both constraints together");
  n(!block.includes("manualHold") && !block.includes("items."), "the knobs touch settings only (no item or hold surgery)");

  console.log("Session 05 QA knobs hold (§5: ?limit= and ?sched=daily|startat|both seed the boot payload, settings only)");
}

console.log("Session 05 limiter/scheduler entry-point contract: one shared derivation per function, both views in step, the existing surfaces unchanged");
