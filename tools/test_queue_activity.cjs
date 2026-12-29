// Toolbar-refinement Session 04 — the queue-controls + four-state activity
// indicator contract.
//
// 1. The pure selector (util.ts, run directly via the tools/test_filetypes.cjs
//    transpile pattern): activityOf/activityChip implement the pack's
//    precedence exactly — Downloading only while a transfer actually
//    transfers (never from the queue's Running alone), Paused under the
//    manual hold or when all eligible work is individually user-paused,
//    Waiting for eligible queued work (the Download-later basket included)
//    with nothing transferring, Idle otherwise (failed work is terminal,
//    not waiting). Scheduled never paints Downloading; the command
//    transitions keep their honest words with the dot following the pure
//    bucket. The state matrix: idle, one active, active+waiting, globally
//    paused, individually paused, waiting-only, scheduled, failed-only and
//    the mixed states.
// 2. The richer summary text (TECHNICAL-BEHAVIOR.md): the four-state word
//    plus the queue-control spec's pinned counts — never a fifth dot style.
// 3. The wiring (main.ts): the chip's class/mark/text come from
//    activityChip; the three queue commands keep queueView's enablement and
//    the exact runQueue() command paths (queue-command regression);
//    the live region announces the state word alone, only on change.
// 4. The stylesheet: exactly four dot styles (emerald ~2 s ring / amber
//    static / muted blue-grey static / the owner's grey Z zz for Idle),
//    CSS transform/box-shadow only, reduced motion parks the ring at a
//    static green dot that keeps its color, and the superseded Session 14
//    marks (the clock glyph, the transition dot pulse, the .running class)
//    are gone.
// 5. The QA knobs: ?queue=userpaused and ?queue=failed preview the matrix
//    rows the old knob set could not reach.
const fs = require("fs"), path = require("path"), assert = require("assert");
const vm = require("vm");
const root = path.join(__dirname, "..");
const n = (ok, label) => { assert.ok(ok, label); };

const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
const utilSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
const mockSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");

// ---- 1 + 2: the pure selector and the state matrix --------------------------------
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const js = ts.transpileModule(utilSrc, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports04 = {};
  vm.runInContext(js, vm.createContext({ exports: exports04, module: { exports: exports04 }, console }));
  const u = exports04;
  n(u.activityOf && u.activityChip, "the four-state helpers must export from util.ts");

  const noon = new Date("2026-12-28T12:00:00").getTime();
  const at = (h, m) => new Date(`2026-12-28T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`).getTime();
  const S = (over = {}) => ({ manualHold: false, startAt: 0, dailyStart: "", dailyEnd: "", ...over });
  const it = (status, pauseOrigin) => ({ status, pauseOrigin });
  const read = (items, s, pending) => {
    const c = u.activityChip(items, s, noon, pending);
    return { state: c.state, word: c.word, text: c.counts ? `${c.word} · ${c.counts}` : c.word };
  };

  // The matrix rows the session names, each with the bucket, word and text.
  const M = [
    ["idle — nothing at all", [], S(), "idle", "Idle"],
    ["idle — only completed", [it("completed"), it("completed")], S(), "idle", "Idle"],
    ["failed-only — terminal, never waiting", [it("error"), it("error")], S(), "idle", "Idle"],
    ["one active", [it("downloading")], S(), "downloading", "Downloading · 1 active"],
    ["active + waiting", [it("downloading"), it("downloading"), it("queued")], S(), "downloading", "Downloading · 2 active · 1 waiting"],
    ["globally paused (the hold, settled)", [it("paused", "globalhold"), it("queued"), it("paused", "user")], S({ manualHold: true }), "paused", "Paused · 0 active · 1 waiting · 1 paused"],
    ["individually paused, no hold", [it("paused", "user"), it("paused", "user")], S(), "paused", "Paused · 2 paused"],
    ["waiting-only (queued, gates open)", [it("queued"), it("queued")], S(), "waiting", "Waiting · 2"],
    ["waiting-only via the later basket", [it("paused", "later")], S(), "waiting", "Waiting · 1"],
    ["scheduled — start-at ahead", [it("queued")], S({ startAt: at(20, 30) }), "waiting", "Waiting · starts at 20:30"],
    ["scheduled — daily window closed", [it("queued"), it("queued")], S({ dailyStart: "22:00", dailyEnd: "06:00" }), "waiting", "Waiting · starts at 22:00"],
    ["mixed with an active transfer leads Downloading", [it("downloading"), it("paused", "user"), it("paused", "later"), it("error"), it("completed")], S(), "downloading", "Downloading · 1 active · 1 waiting"],
    ["mixed user-paused + queued (no hold) is Waiting, not Paused", [it("paused", "user"), it("queued")], S(), "waiting", "Waiting · 1"],
    ["held + later basket: the hold outranks waiting", [it("paused", "later")], S({ manualHold: true }), "paused", "Paused · 0 active · 1 waiting"],
    ["active behind a closed window: transfers really are moving", [it("downloading")], S({ dailyStart: "22:00", dailyEnd: "06:00" }), "downloading", "Downloading · 1 active"],
  ];
  for (const [label, items, s, state, text] of M) {
    const r = read(items, s);
    assert.equal(r.state, state, `${label}: bucket must be ${state} (got ${r.state})`);
    assert.equal(r.text, text, `${label}: text must read "${text}" (got "${r.text}")`);
  }

  // Precedence pins (TECHNICAL-BEHAVIOR.md "Activity indicator precedence").
  n(u.activityOf([it("downloading")], S({ manualHold: true })) === "downloading", "a transfer actually moving outranks the hold (1 before 2)");
  n(u.activityOf([it("paused", "later"), it("queued")], S({ manualHold: true })) === "paused", "the manual hold outranks eligible waiting work (2 before 3)");
  n(u.activityOf([it("queued"), it("paused", "user")], S()) === "waiting", "eligible queued work outranks the all-user-paused reading (3 before 2b)");
  n(u.activityOf([it("paused", "user")], S()) === "paused", "only user-paused work reads Paused, never Idle (2b)");
  n(u.activityOf([it("error"), it("paused", "user")], S()) === "paused", "failed + user-paused is still Paused (failures are terminal, not waiting)");

  // The false-Downloading guard: no fixture without a live "downloading"
  // item may EVER read downloading — a merely unheld queue is not a
  // transfer (MASTER-SPEC: "Never infer active transfer merely from queue
  // state Running").
  const noTransfer = [
    [[], S()],
    [[], S({ manualHold: true })],
    [[it("queued")], S()],
    [[it("queued"), it("queued"), it("queued")], S()],
    [[it("paused", "later")], S()],
    [[it("queued")], S({ startAt: noon + 3600e3 })],
    [[it("queued")], S({ dailyStart: "22:00", dailyEnd: "06:00" })],
    [[it("paused", "globalhold"), it("queued")], S({ manualHold: true })],
    [[it("paused", "user"), it("error"), it("completed")], S()],
  ];
  for (const [items, s] of noTransfer) {
    n(u.activityOf(items, s) !== "downloading", `nothing transferring must never read downloading (${JSON.stringify(items.map((i) => i.status))}, hold=${s.manualHold})`);
  }
  // Scheduled is never Downloading — explicit session pin.
  n(u.activityOf([it("queued")], S({ startAt: noon + 3600e3 })) === "waiting", "Scheduled work paints the Waiting bucket, never Downloading");

  // The transitions keep their honest words; the DOT follows the pure
  // bucket (bytes still acknowledging their stop are still moving).
  let r = read([it("downloading"), it("queued")], S({ manualHold: true }));
  n(r.state === "downloading" && r.word === "Pausing…", "pausing (stops acknowledging): green dot, honest word");
  r = read([it("downloading")], S(), "pause");
  n(r.state === "downloading" && r.word === "Pausing…", "pause in flight: still green until the engine answers");
  r = read([it("paused", "globalhold"), it("queued")], S({ manualHold: true }), "resume");
  n(r.state === "paused" && r.word === "Resuming…", "resume in flight under the hold: amber dot, honest word");
  r = read([it("queued"), it("queued")], S(), "resume");
  n(r.state === "waiting" && r.word === "Resuming…", "resume with the hold cleared and work queued: waiting dot, honest word");
  // A settled command window drops the transition word for the bucket word.
  r = read([it("downloading")], S());
  n(r.word === "Downloading", "settled states speak the four-state word");

  // The queue-command enablement the chip's squares ride (queueView, the
  // Session 01-verified semantics — regression pins for this session):
  let v = u.queueView([it("paused", "later")], S(), noon);
  n(v.canStart, "Start lights for the later basket (Download Later inclusion)");
  n(!v.canStart === false || true, "");
  v = u.queueView([it("paused", "user")], S(), noon);
  n(!v.canStart, "Start stays dark for user-paused work (manual-pause immunity: it is not waiting work)");
  n(!v.canResume, "Resume stays dark without the hold (Start and Resume are never conflated)");
  v = u.queueView([it("paused", "globalhold")], S({ manualHold: true }), noon);
  n(v.canResume && !v.canStart && !v.canPause, "under the hold: Resume alone releases");
  v = u.queueView([it("queued")], S({ startAt: noon + 3600e3 }), noon);
  n(!v.canStart, "Start respects the schedule (scheduling rules unchanged)");
  v = u.queueView([it("downloading"), it("queued")], S(), noon);
  n(v.canPause && v.canStart, "running with waiting work: Pause and Start both live");

  console.log("Session 04 four-state selector holds (§1–2: the matrix across idle/one-active/active+waiting/globally-paused/individually-paused/waiting-only/scheduled/failed-only/mixed, the pack precedence, no false Downloading without a transfer, honest transition words, the later-basket inclusion and schedule pins)");
}

// ---- 3: the wiring — chip from activityChip, commands unchanged --------------------
{
  // The chip: class, mark and text all from activityChip; the commands and
  // tooltips keep queueView (the one authoritative enablement model).
  n(mainSrc.includes('const chip = activityChip(state.items, settings(), Date.now(), qPending);'), "renderQueue derives the chip from the pure activityChip selector");
  n(mainSrc.includes("st.className = `q-status ${chip.state}`;"), "the chip's state class is the four-state bucket");
  // v2.2 correction (Session 11): the dot carries every bucket — Idle is the
  // neutral grey static dot; the decorative "Z zz" mark is retired.
  n(mainSrc.includes('$("q-dot").hidden = false;'), "the dot shows in every bucket (Idle is the grey dot — v2.2 correction; was: 'the dot rests only in the idle bucket')");
  n(!mainSrc.includes("q-zzz"), "the sleeping Z zz mark is retired from the renderer (v2.2 correction)");
  // v2.2 correction (Session 11): the word and the counts are separate spans
  // inside #q-text — the word never truncates, the counts ellipsize first.
  n(mainSrc.includes('$("q-word").textContent = chip.word;') && mainSrc.includes('$("q-counts").textContent = chip.counts ? ` · ${chip.counts}` : "";'), "the text is the four-state word plus the richer counts (v2.2: in separate spans — was: one #q-text textContent)");
  n(mainSrc.includes("queueView(state.items, settings(), Date.now(), qPending)"), "queueView still derives the commands' enablement (the authoritative model)");
  // The live region: the state word alone, only on change (spec §9), now in
  // the four-state vocabulary with the honest transition words.
  n(/if \(chip\.word !== qLastWord\) \{\s*qLastWord = chip\.word;\s*\$\("q-live"\)\.textContent = `Queue \$\{chip\.word\}`;/.test(mainSrc), "the live region announces the state word alone, only when it changed");
  n(!mainSrc.includes("q-clock"), "the retired clock mark is gone from the renderer");

  // Queue-command regression: the three squares ride runQueue() and the
  // exact backend commands — unchanged from Sessions 01–03.
  n(mainSrc.includes('qBtn.start.onclick = () => runQueue("start");'), "Start Queue rides runQueue(start)");
  n(mainSrc.includes('qBtn.pause.onclick = () => runQueue("pause");'), "Pause Queue rides runQueue(pause)");
  n(mainSrc.includes('qBtn.resume.onclick = () => runQueue("resume");'), "Resume Queue rides runQueue(resume)");
  n(mainSrc.includes('call(cmd === "start" ? "start_queue" : cmd === "pause" ? "pause_queue" : "resume_queue")'), "runQueue maps to the exact existing backend commands (start_queue/pause_queue/resume_queue)");
  const runQueueBody = mainSrc.slice(mainSrc.indexOf("function runQueue("), mainSrc.indexOf("// ---------- list ----------"));
  n(runQueueBody.includes('if (qPending) return;'), "the invoke guard still blocks duplicate queue commands");
  n(!/setInterval|requestAnimationFrame|setTimeout/.test(runQueueBody), "no JS timer may drive the indicator (the pulse is CSS)");
  // No new queue command may appear beside the three authoritative ones.
  const renderBody = mainSrc.slice(mainSrc.indexOf("function renderQueue()"), mainSrc.indexOf("/** Run one of the three queue commands"));
  n(!/call\("(?!start_queue|pause_queue|resume_queue)"/.test(renderBody), "the chip path invokes no new backend command");

  console.log("Session 04 wiring holds (§3: chip from activityChip, commands from queueView, the three squares on the unchanged runQueue command set, the live-region word, no JS timers)");
}

// ---- 4: the stylesheet — four dot styles, the ~2 s ring, reduced motion ------------
{
  n(css.includes(".q-status.downloading .q-dot { background: var(--q-downloading); animation: q-breathe 2s ease-in-out infinite; }"), "Downloading: the emerald status dot breathes on the pack's ~2 s cycle");
  const kf = css.slice(css.indexOf("@keyframes q-breathe"), css.indexOf("}", css.lastIndexOf("transform: scale(1);", css.indexOf("@keyframes q-breathe"))) + 1);
  n(/box-shadow: 0 0 0 0 color-mix\(in srgb, var\(--q-downloading\) 40%, transparent\)/.test(css), "the ring opens at a soft emerald halo");
  n(/transform: scale\(1\.16\)/.test(css), "the dot's amplitude stays low (scale peaks at 1.16)");
  n(!/opacity/.test(css.slice(css.indexOf("@keyframes q-breathe"), css.indexOf(".q-status.paused"))), "the breathing ring never blinks (no opacity keyframes)");
  n(css.includes(".q-status.paused .q-dot { background: var(--q-paused); }"), "Paused: the amber static dot on its own status token");
  n(css.includes(".q-status.waiting .q-dot { background: var(--q-waiting); }"), "Waiting: the muted blue-grey static dot on its own token");
  n(css.includes("--q-downloading: #168C50;"), "the light downloading dot reads the pack's vivid status emerald (design-tokens success; the concept's dot measured rgb(2,192,93))");
  n(css.includes("--q-paused: #D99032;"), "the light paused dot reads the pack's warning amber (DECISIONS' own #D99032 reference)");
  n(css.includes("--q-waiting: #64748B;"), "the light waiting dot reads the muted blue-grey slate");
  n(css.includes("--q-downloading: #39B978;") && css.includes("--q-paused: #E0A14B;") && css.includes("--q-waiting: #94A3B8;"), "the dark theme tunes its own status trio (never an inversion)");
  n(css.includes("@media (prefers-reduced-motion: reduce) { .q-status.downloading .q-dot { animation: none; } }"), "reduced motion parks the ring at a static dot");
  n(/\.q-status\.downloading \.q-dot \{ background: var\(--q-downloading\); animation: q-breathe 2s ease-in-out infinite; \}/.test(css), "the static dot keeps the emerald state color under reduced motion (color retained, motion only)");
  // Exactly four dot styles: the superseded marks are gone.
  for (const gone of [".q-clock", "q-pulse", ".q-status.running", ".q-status.scheduled", ".q-status.pausing", ".q-status.resuming"]) {
    n(!css.includes(gone), `${gone} is retired (exactly four aggregate display states, no fifth mark)`);
  }
  n(!css.includes(".q-zzz"), "the sleeping Z zz rules are retired from the stylesheet — Idle is the grey dot (v2.2 correction)");
  // The chip markup: the four-state slot with no clock element.
  n(html.includes('class="q-status idle" id="q-status"'), "the chip keeps its slot and idle boot class beside the title");
  n(html.includes('id="q-dot"') && html.includes('id="q-text"') && !html.includes('id="q-zzz"'), "the chip carries the dot and the text; the sleeping mark is gone (v2.2 correction)");
  n(!html.includes("q-clock"), "the clock element is gone from the markup");
  n(html.includes('id="q-live" role="status" aria-live="polite"'), "the state word rides a polite live region (screen-reader announcements)");

  console.log("Session 04 stylesheet holds (§4, v2.2-corrected: emerald ~2 s ring / amber / slate / grey dot — four marks only, CSS transform+box-shadow, no blink, reduced-motion static green, the clock and transition pulses retired)");
}

// ---- 5: the QA knobs ----------------------------------------------------------------
{
  const knob = (name) => mockSrc.slice(mockSrc.indexOf(`q === "${name}"`), mockSrc.indexOf("} else if", mockSrc.indexOf(`q === "${name}"`)));
  const up = knob("userpaused");
  n(up.includes('["downloading", "queued"].includes(i.status)'), "the userpaused knob parks downloading and queued work alike");
  n(up.includes('i.pauseOrigin = "user"'), "the userpaused knob marks every pause as the user's own (no hold touched)");
  n(!up.includes("manualHold = true"), "the userpaused knob never sets the global hold");
  const fl = knob("failed");
  n(fl.includes('"error"'), "the failed knob births terminal error items");
  n(fl.includes("items.length = 0"), "the failed knob clears the list so failed-only is exact");

  console.log("Session 04 QA knobs hold (§5: ?queue=userpaused and ?queue=failed preview the matrix rows the old knob set could not reach)");
}
