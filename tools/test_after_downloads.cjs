// Toolbar-refinement Session 06 — the After Downloads power-action
// contract.
//
// 1. The pure selector (util.ts, run directly via the transpile pattern):
//    afterChip is the ONE state derivation every surface paints — the
//    toolbar square's artwork variant, ring tint, label color, tooltip
//    and accessible name; the popover's checkmark; the QA. AFTER_OPTIONS
//    is the one locked three-option list (Do nothing / Shut down computer
//    / Standby). The Settings segment's fourth value "close" is honestly
//    none of the three (DECISIONS pins the popover at three options).
// 2. The wiring (main.ts): renderQueue derives the square from afterChip
//    (art swap + ring class + tooltip/aria); the popover opens through
//    the shared showMenu (keyboard: Esc/arrows/Enter + focus return) with
//    the pack's own artwork on each row; selecting is an immediate
//    setting change through the ONE saveSettings path (the setLimit
//    precedent) — set_settings only, no new backend command, no JS
//    timer, no storage. The UI NEVER executes a power action: firing is
//    the backend's completion-of-batch course alone.
// 3. No parallel state: the stored value is the existing
//    settings.whenDone (api.ts); the Settings→Queue segment stays the
//    4-value surface unchanged; the backend's safety course is untouched
//    (when_done_state, the mem::replace one-shot reset, resolve_review,
//    cancel/postpone, power.rs's real per-OS calls) — the source pins
//    document the authoritative course the UI reuses.
// 4. The stylesheet: the two armed states tint the hairline ring and the
//    label only (red on the destructive token, amber on the app's
//    orange/amber text family) — no dimension, no fill; Off/Do nothing
//    keeps the plain neutral square with no dot, badge or accent; the
//    popover rows carry the pack artwork at menu-icon size.
// 5. The preview mirror + QA knobs (mock.ts): ?after=<kind> seeds the
//    boot payload; the when-done step mirrors when_done_state (blocked /
//    review / fire-with-one-shot-reset) and records the fired kind for
//    the QA; resolve_when_done models the designed resolutions (retry /
//    remove / proceed / cancel); NOTHING in the preview powers anything
//    off — no fake OS behavior, per the session's exit gate.
const fs = require("fs"), path = require("path"), assert = require("assert");
const vm = require("vm");
const root = path.join(__dirname, "..");
const n = (ok, label) => { assert.ok(ok, label); };

const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
const utilSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
const mockSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
const apiSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");

// ---- 1: the pure selector + the locked option list --------------------------
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const js = ts.transpileModule(utilSrc, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports06 = {};
  vm.runInContext(js, vm.createContext({ exports: exports06, module: { exports: exports06 }, console }));
  const u = exports06;
  n(u.afterChip && u.AFTER_OPTIONS, "the Session 06 selector and option list must export from util.ts");

  // AFTER_OPTIONS — exactly the three locked options, in the locked
  // order, with the concept's own labels and the pack artwork variants.
  assert.equal(u.AFTER_OPTIONS.length, 3, "the popover stays three-option (DECISIONS locks it)");
  const [[o1, l1, a1, v1], [o2, l2, a2, v2], [o3, l3, a3, v3]] = u.AFTER_OPTIONS.map((o) => [o.option, o.label, o.art, o.value]);
  assert.deepStrictEqual([o1, o2, o3], ["off", "shutdown", "standby"], "the locked order: off, shutdown, standby");
  assert.deepStrictEqual([l1, l2, l3], ["Do nothing", "Shut down computer", "Standby"], "the concept's exact option labels");
  // v2.2 correction (Session 11): the Do-nothing row wears the concept's
  // prohibit ring (after-nothing). The popover's three marks stay the v2
  // custom family's SVGs (the glass icon pack v5.0.0 ships no per-option
  // marks); the SQUARE wears the pack's ONE after-download artwork in every
  // state — the afterChip matrix below pins it.
  assert.deepStrictEqual([a1, a2, a3], ["after-nothing", "after-downloads-shutdown", "after-downloads-standby"], "the three popover row marks (v2.2: the concept's prohibit mark on Do nothing) stay the v2 family's");
  assert.deepStrictEqual([v1, v2, v3], ["nothing", "shutdown", "sleep"], "the stored values each option selects (the backend's own whenDone vocabulary)");

  // afterChip — the full state matrix, one row per surface reading.
  const M = [
    // The square's artwork is the glass pack's single after-download file in
    // every state (v5.0.0 — no state variants ship with the pack); the
    // ring, the label, the title and the checkmark carry the state.
    ["nothing", "off", "after-download", "Do nothing", "After downloads — do nothing", null],
    ["shutdown", "shutdown", "after-download", "Shut down computer", "After downloads — shut down computer", "t-after-shutdown"],
    ["sleep", "standby", "after-download", "Standby", "After downloads — standby", "t-after-standby"],
    ["close", null, "after-download", "Quit SwiftDL+", "After downloads — quit SwiftDL+ (chosen in Settings)", null],
    ["", "off", "after-download", "Do nothing", "After downloads — do nothing", null],
    [null, "off", "after-download", "Do nothing", "After downloads — do nothing", null],
    [undefined, "off", "after-download", "Do nothing", "After downloads — do nothing", null],
  ];
  for (const [v, option, art, label, title, ring] of M) {
    const c = u.afterChip(v);
    assert.equal(c.option, option, `afterChip(${JSON.stringify(v)}).option must be ${option}`);
    assert.equal(c.art, art, `afterChip(${JSON.stringify(v)}).art must be ${art}`);
    assert.equal(c.label, label, `afterChip(${JSON.stringify(v)}).label must read "${label}"`);
    assert.equal(c.title, title, `afterChip(${JSON.stringify(v)}).title must read "${title}"`);
    assert.equal(c.ring, ring, `afterChip(${JSON.stringify(v)}).ring must be ${ring}`);
  }
  // "close" is a real armed action, but neither of the popover's two
  // power options — no checkmark lies on the three rows (option null).
  n(u.afterChip("close").option === null, "the Settings-only 'close' value checks no popover row (the honest reading)");
  // Every popover value maps to its own option (the checkmark target).
  for (const o of u.AFTER_OPTIONS) assert.equal(u.afterChip(o.value).option, o.option, `afterChip(${o.value}).option round-trips the popover option`);

  console.log("Session 06 selector holds (§1: the three locked options in order with the pack artwork + the state matrix incl. the honest 'close' reading)");
}

// ---- 2: the wiring — one derivation, one popover, no execution -------------
{
  // The square: renderQueue derives artwork, ring, tooltip and aria from
  // the shared selector.
  n(mainSrc.includes("const aft = afterChip(settings().whenDone);"), "renderQueue derives the power square from the shared afterChip");
  // Toolbar glass icon pack (v5.0.0): one After-Download artwork for every
  // state — the render keeps only its theme pair honest (no state swap).
  n(mainSrc.includes('if (afterArt.dataset.art !== aft.art) afterArt.dataset.art = aft.art;') &&
    mainSrc.includes("setArtSrc(afterArt, toolbarArtPath(aft.art, rowTheme()));"),
    "the square wears the pack's one after-download artwork, its theme pair kept honest through the shared setArtSrc (no state swap)");
  n(mainSrc.includes('afterBtn.classList.toggle("t-after-shutdown", aft.ring === "t-after-shutdown");'), "the shutdown ring rides the selector's ring flag");
  n(mainSrc.includes('afterBtn.classList.toggle("t-after-standby", aft.ring === "t-after-standby");'), "the standby ring rides the selector's ring flag");
  n(mainSrc.includes("afterBtn.title = aft.title;") && mainSrc.includes('afterBtn.setAttribute("aria-label", aft.title);'), "the tooltip and accessible name carry the selected state");

  // The popover: the shared menu, the locked three options, the
  // checkmark, the pack artwork rows.
  n(/btn-q-after"\)\.onclick[\s\S]{0,260}afterEntries\(\), false, el, "power", r\.left \+ r\.width \/ 2\)/.test(mainSrc), "the square opens the popover below it through the shared showMenu, centered under the square in the power variant (v2.2 correction)");
  n(mainSrc.includes("const afterEntries = (): MenuLine[] => {"), "afterEntries builds the popover from the one derivation");
  const entriesBody = mainSrc.slice(mainSrc.indexOf("const afterEntries"), mainSrc.indexOf("document.addEventListener(\"keydown\"", mainSrc.indexOf("const afterEntries")));
  n(entriesBody.includes("...AFTER_OPTIONS.map"), "the popover rows ARE AFTER_OPTIONS (the locked list)");
  n(entriesBody.includes("checked: cur === o.option"), "the checkmark reflects the selection (none of the rows under 'close')");
  n(!entriesBody.includes("enabled: false") && !entriesBody.includes("disabled"), "no popover option is disabled — power.rs carries real per-OS calls for every desktop target, nothing fakes support");
  n(mainSrc.includes("run: () => setAfter(o.value)"), "selecting an option runs the one setAfter path");
  // The menu rows carry the pack's own artwork (the concept's popover
  // shows the neutral/red/orange icons), rendered theme-aware.
  n(mainSrc.includes("art?: TbArt;"), "MenuEntry carries the pack artwork key (the menu's generic art capability)");
  n(/function showMenu[\s\S]{0,900}?e\.art \? `<img class="m-art" src="\$\{toolbarArtPath\(e\.art, rowTheme\(\)\)\}"/.test(mainSrc), "the menu renders the family artwork theme-aware on the row");
  n(/const artSize = variant === "power" \? 28 : 15;/.test(mainSrc) && /menu\.dataset\.variant = variant;/.test(mainSrc), "the power variant sizes its row artwork at 28 px and names itself on the menu element (v2.2 correction)");
  n(/if \(variant === "power" && invoker\) invoker\.setAttribute\("aria-expanded", "true"\);/.test(mainSrc) && /inv\?\.removeAttribute\("aria-expanded"\);/.test(mainSrc), "the square carries aria-expanded while its popover is open and clears it on close (the concept's active card)");
  n(/\.menu\[data-variant="power"\] \{ min-width: 288px; padding: 8px; \}/.test(css) && /\.menu\[data-variant="power"\] button:has\(\.mcheck\) \{ background: color-mix\(in srgb, var\(--accent\) 14%, var\(--elev\)\);/.test(css), "the popover carries the concept's ample geometry and a clear selected-row tint");
  n(css.includes(".menu button img.m-art { width: 15px; height: 15px; flex: none; }"), "the menu artwork sits at the menu-icon size");

  // Selecting is an immediate setting change through the ONE save path —
  // never an execution.
  const setAfterBody = mainSrc.slice(mainSrc.indexOf("async function setAfter"), mainSrc.indexOf("const afterEntries"));
  n(setAfterBody.includes("await saveSettings({ ...settings(), whenDone: v });"), "selecting writes the existing whenDone field through the one saveSettings path (the setLimit precedent)");
  n(!/invoke\(|call\(/.test(setAfterBody), "selecting invokes no command of its own (set_settings only, via saveSettings)");
  n(!/shutdown|sleep|power|exit/i.test(setAfterBody.replace(/saveSettings|whenDone/g, "")), "the popover path never executes, requests or fakes a power action");

  // The render path adds no backend command and no JS timer — the
  // square is a pure view of the settings the backend last pushed (the
  // one-shot reset arrives on the settings payload the backend emits
  // when it fires).
  const renderBody = mainSrc.slice(mainSrc.indexOf("function renderQueue()"), mainSrc.indexOf("/** Run one of the three queue commands"));
  n(!/invoke\(|call\(/.test(renderBody), "the power-state render invokes no backend command (a pure view of the pushed settings)");
  n(!/setInterval|setTimeout|requestAnimationFrame/.test(renderBody), "no JS timer may drive the power state");
  n(!renderBody.includes("localStorage"), "the power state reads no local storage (one source of truth: the settings payload)");

  // Keyboard operation rides the shared menu contract, unchanged.
  n(mainSrc.includes("if (!$(\"menu\").hidden) {") && mainSrc.includes("menuKey(k);"), "the open menu owns the keyboard (Esc/arrows/Home/End) — the shared machinery, unchanged");
  n(html.includes('id="menu"'), "the popover reuses the one shared menu element (no new dialog/popover container)");

  console.log("Session 06 wiring holds (§2: the square + popover from the one selector, the shared menu's keyboard, selecting = set_settings only, no execution anywhere in the UI)");
}

// ---- 3: no parallel state / the backend's safety course untouched ----------
{
  // The stored value is the store's own field — no new UI-side field.
  n(apiSrc.includes("whenDone: string;"), "the derivation reads the existing Settings.whenDone field (no schema addition)");
  n(!/afterDone|after_done|whenDoneUi|postDownload/.test(apiSrc), "no parallel post-download field");

  // The Settings→Queue segment stays the second view of the same store,
  // unchanged (the fourth value "close" included).
  n(html.includes('data-v="close">Quit SwiftDL+</button><button type="button" data-v="sleep">Sleep</button><button type="button" data-v="shutdown">Shut down</button>'), "the Settings segment keeps its exact four options");
  n(mainSrc.includes("$(\"set-whendone\").addEventListener(\"click\"") && mainSrc.includes("renderWhenDone();", mainSrc.indexOf("set-whendone")), "the segment still stages through the existing handler");
  n(mainSrc.includes("whenDone: setWhenDone,"), "the Settings save still writes the same field (both directions through the one store)");

  // The backend's authoritative course is untouched, and pinned here as
  // the source of truth the UI reuses.
  const mgr = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "manager.rs"), "utf8");
  n(mgr.includes("fn when_done_state(items: &[Item], running_empty: bool) -> WhenDoneState"), "the completion-of-batch condition stays where it lives");
  n(mgr.includes("WhenDoneState::Fire => Some(std::mem::replace(&mut g.settings.when_done, \"nothing\".into())),") && mgr.includes("fire = Some(std::mem::replace(&mut g.settings.when_done, \"nothing\".into()));"), "the one-shot reset (mem::replace to \"nothing\") stays — no repeat firing after a later batch");
  n(mgr.includes("assert_eq!(when_done_state(&items(&[(\"completed\", \"user\"), (\"paused\", \"user\")]), true), WhenDoneState::NotComplete, \"a paused download blocks the action\""), "the paused-blocker test stays (the backend's own pin)");
  n(mgr.includes("enum WhenDoneState { NotComplete, Review, Fire }"), "the three-state eligibility stays");
  n(mgr.includes("pub fn cancel_shutdown"), "the cancellable countdown's cancel stays");
  n(mgr.includes("pub fn postpone_shutdown"), "the postpone path stays");
  n(mgr.includes("fn resolve_review"), "the failure-review resolution core stays");
  const power = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "power.rs"), "utf8");
  n(power.includes("powrprof.dll,SetSuspendState") && power.includes('c.args(["/s", "/t", "60"])'), "power.rs keeps the real Windows calls (no UI-side substitute)");
  n(power.includes('"pmset"') && power.includes('"systemctl"'), "power.rs keeps the real macOS/Linux calls (platform support is real on every desktop target)");
  n(!/invoke\("shutdown|invoke\("sleep|invoke\("power/.test(mainSrc), "the UI invokes no power command — the popover selects, the backend's course executes");

  console.log("Session 06 no-parallel-state holds (§3: the existing field + segment, the backend's safety course untouched and pinned as the authority)");
}

// ---- 4: the stylesheet — armed tints + neutral surface + neutral Off -------
{
  // The two armed states: the locked tokens, on the Session 05 ring shape.
  n(/\.t-btn\.t-after-shutdown \{ color: var\(--red\); box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--red\) 45%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
    "the shutdown state is the destructive red token (DECISIONS names the token family)");
  n(/\.t-btn\.t-after-standby \{ color: var\(--amber\); box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--amber\) 45%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
    "the standby state is the app's orange/amber family (the reference #D99032 lives in the pack artwork; the token layer keeps the contrast-cleared pair)");
  // The armed rules may not touch the square's geometry or fill it.
  for (const cls of ["t-after-shutdown", "t-after-standby"]) {
    const rule = css.slice(css.indexOf(`.t-btn.${cls} {`), css.indexOf("}", css.indexOf(`.t-btn.${cls} {`)) + 1);
    n(!/width|height|padding|min-width|flex-basis/.test(rule), `.${cls} changes no dimension (the square never widens)`);
    n(!/background:\s*linear-gradient/.test(rule), `.${cls} keeps the neutral surface (DECISIONS: do not tint the entire button background)`);
  }
  // Off/Do nothing: the plain neutral square — no dot, no badge, no
  // accent; the resting markup carries the neutral forms only.
  const btnHtml = html.slice(html.indexOf('id="btn-q-after"'), html.indexOf("</button>", html.indexOf('id="btn-q-after"')));
  n(!btnHtml.includes("ni-dot") && !btnHtml.includes("badge") && !/class="dot/.test(btnHtml), "Off carries no dot, badge or accent (DECISIONS)");
  n(!btnHtml.includes("t-after-shutdown") && !btnHtml.includes("t-after-standby"), "the resting square carries no armed class (the approved neutral look)");
  n(btnHtml.includes('title="After downloads — do nothing"') && btnHtml.includes('aria-label="After downloads — do nothing"'), "the static tooltip/aria are the neutral Off forms");

  console.log("Session 06 stylesheet holds (§4: red/amber hairline + label only — no dimension, no fill; Off is the plain neutral square)");
}

// ---- 5: the preview mirror + the QA knobs -----------------------------------
{
  // ?after=<kind> seeds the boot payload (the restart-restored-value
  // path, the ?limit/?sched pattern).
  const knob = mockSrc.slice(mockSrc.indexOf("?after=off|shutdown|standby|close"), mockSrc.indexOf("Toolbar-refinement Session 05: ?limit=<kib>"));
  n(knob.includes('settings.whenDone = aftKnob === "standby" ? "sleep" : aftKnob'), "the ?after knob seeds the boot settings payload with the right stored value");
  n(knob.includes("?afterfire=clean|blocked|review|standby|close"), "the ?afterfire fixtures drive the when-done course for the runtime QA");
  n(knob.includes('"paused", 5') && knob.includes('p.pauseOrigin = "user"', ), "the blocked fixture's blocker is a real user pause (the backend's own blocking state)");
  n(knob.includes('"error", 5'), "the review fixture carries a real error (the failure-review gate's precondition)");

  // The when-done step mirrors the backend's pure states exactly — and
  // never powers anything off in the preview.
  const step = mockSrc.slice(mockSrc.indexOf("function whenDoneStep"), mockSrc.indexOf("function step()", mockSrc.indexOf("function whenDoneStep")));
  n(step.includes('if (!completedNow || reviewOpen || settings.whenDone === "nothing") return;'), "the mirror runs only when a completion just happened and a selection is armed (the backend's own call-site precondition)");
  n(step.includes('["queued", "paused", "downloading"]'), "NotComplete blocks on the same states when_done_state names (paused items block outright)");
  n(step.includes('emit("when-done-review"'), "the terminal-with-failures batch parks at the review gate (the gate opens once)");
  n(step.includes('settings.whenDone = "nothing";'), "the fire consumes the ONE-SHOT selection back to \"nothing\" (the mem::replace mirror)");
  n(step.includes('__afterFires.push(fired)'), "the fired kind is recorded for the QA (no-repeat assertions read it)");
  n(!/location\.|window\.close|shutdown \/|SetSuspend|power/i.test(step), "the preview mirror never powers, closes or fakes anything OS-side (the exit gate's honesty)");

  // The review gate's resolutions model the designed course (retry /
  // remove / proceed / cancel), each re-deriving the batch under it.
  const resolve = mockSrc.slice(mockSrc.indexOf("resolve_when_done: ({ action })"), mockSrc.indexOf("restart: ({ ids })"));
  n(resolve.includes('action === "proceed"'), "the Proceed resolution exists (the acknowledge — the UI's fourth button was always wired to it)");
  n(resolve.includes('reviewOpen = false; // every resolution closes the gate'), "every resolution closes the gate");
  n(resolve.includes('if (settings.whenDone !== "nothing" && !items.some((i) => ["queued", "paused", "downloading"].includes(i.status)))'), "Remove fires exactly when the batch under it is otherwise complete");
  n(resolve.includes('action === "cancel"'), "Cancel consumes the action (whenDone back to nothing)");

  console.log("Session 06 preview mirror holds (§5: the ?after/?afterfire knobs, the when_done_state mirror with the one-shot reset, the designed review resolutions — and nothing fakes an OS action)");
}

console.log("Session 06 After Downloads contract: one state derivation, the locked three-option popover, the backend's safety course untouched, no unsafe shortcut anywhere");
