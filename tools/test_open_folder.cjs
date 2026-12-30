// Toolbar-refinement Session 07 — the Open Folder + Clear List contract.
//
// 1. commands.rs carries the eighth square's own command — the project's
//    single planned backend addition (the Session 01 audit's promise):
//    open_default_folder resolves the CONFIGURED download dir through the
//    guarded default_folder_target helper (settings.download_dir, never
//    a selected item's parent and never a category subfolder), applies
//    the engine's lazy-create convention through ensure_download_dir
//    (a missing folder is created, an uncreatable one is an honest
//    error naming it), then hands the typed path to the SAME validated
//    opener-plugin API every open_* command rides. No shell runs, no
//    command string is built, and the UI passes no argument at all —
//    there is nothing to inject (TECHNICAL-BEHAVIOR "no raw untrusted
//    path in a shell string").
// 2. The pure helpers carry their own unit tests (the commands.rs module
//    pattern), pinning the configured-dir resolution, the unset guard,
//    the lazy create and the honest error.
// 3. api.ts types the command [void, void] — no UI-supplied path — and
//    main.rs registers it.
// 4. The eighth square ships enabled (Session 03's honest-disabled
//    interim superseded), its tooltip/accessible name carrying the
//    configured target (the limiter/scheduler state-tooltip pattern,
//    with the honest neutral fallback), wired through call() so the
//    backend's error strings surface as toasts; the per-item open_folder
//    stays the rows' own reveal action (a different semantics, never
//    reused here).
// 5. The preview mirror (mock.ts) records the resolved target for the
//    runtime QA and drives the fallback paths through the ?folder=
//    knobs — without faking an OS open.
// 6. Clear List regression matrix (DECISIONS "separate, quieter,
//    semantically unchanged"): on the title row beside Search (Session
//    10's move — the toolbar row is the squares' alone), before the strip
//    in DOM order, the quiet chip (never a ninth square), resting
//    disabled, the same askClearCompleted semantics (no dialog by
//    default, the Settings confirm toggle, the delete-files box,
//    completed-only, files staying on disk), the same enablement rule,
//    the same quiet CSS pair.
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const n = (ok, label) => { assert.ok(ok, label); };

const rs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "commands.rs"), "utf8");
const mainRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "main.rs"), "utf8");
const api = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
const mockSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");

// ---- 1: the Rust command -----------------------------------------------------------
const cmdAt = rs.indexOf("pub fn open_default_folder");
n(cmdAt > -1, "open_default_folder exists in commands.rs");
const cmdBlock = rs.slice(cmdAt, rs.indexOf("}", rs.indexOf("opener().open_path", cmdAt)) + 1);
n(/pub fn open_default_folder\(m: Mgr\) -> Result<\(\), String>/.test(cmdBlock),
  "the command takes NO path argument (nothing to inject) and reports honestly");
n(cmdBlock.includes("default_folder_target(&m.settings())"),
  "the target resolves through the guarded helper over the authoritative settings");
n(cmdBlock.includes("ensure_download_dir(&dir)"),
  "the missing-directory behavior rides the lazy-create helper before the open");
n(/opener\(\)\.open_path\(dir\.to_string_lossy\(\), None::<&str>\)/.test(cmdBlock),
  "the open goes through the SAME validated opener-plugin API as every open_* command (reveal/open, never a shell)");
for (const banned of ["Command::new", "process::Command", "shell", "cmd /c", "explorer.exe", "xdg-open", "open -a", "spawn"]) {
  n(!cmdBlock.includes(banned), `no shell/command construction inside the command: ${banned}`);
}
// The helpers: the configured dir (never an item parent / category dir),
// the unset guard, the engine-convention lazy create.
const tgtAt = rs.indexOf("pub(crate) fn default_folder_target");
n(tgtAt > -1 && rs.slice(tgtAt, tgtAt + 700).includes("settings.download_dir.clone()"),
  "default_folder_target returns the CONFIGURED settings.download_dir");
n(!rs.slice(tgtAt, tgtAt + 700).includes("category_dir"), "never a category subfolder");
n(!rs.slice(tgtAt, tgtAt + 700).includes("item("), "never a selected item's parent (that is open_folder's semantics)");
const ensureAt = rs.indexOf("pub(crate) fn ensure_download_dir");
n(ensureAt > -1, "ensure_download_dir exists");
const ensureBlock = rs.slice(ensureAt, ensureAt + 700);
n(ensureBlock.includes("dir.is_dir()") && ensureBlock.includes("create_dir_all"),
  "an existing folder is a no-op, a missing one is created (the engine's download.rs lazy-create convention)");
n(ensureBlock.includes('format!("could not create the download folder'),
  "an uncreatable path is an honest error naming the folder");
n(mainRs.includes("commands::open_default_folder,"), "main.rs registers the command");

// ---- 2: the unit tests at the pure edges ------------------------------------------
n(rs.includes("fn default_folder_target_is_the_configured_download_dir()"),
  "unit test: the configured download dir is the target");
n(rs.includes("fn default_folder_target_refuses_an_unset_dir()"),
  "unit test: the unset-dir guard refuses honestly");
n(rs.includes("fn ensure_download_dir_creates_a_missing_folder_lazily()"),
  "unit test: the lazy create makes the missing folder chain");
n(rs.includes("fn ensure_download_dir_names_the_folder_in_an_honest_error()"),
  "unit test: the uncreatable path names the folder in its error");

// ---- 3: the bridge + the square ---------------------------------------------------
n(api.includes("open_default_folder: [void, void];"),
  "api.ts types the command with NO argument (no UI-supplied path exists to inject)");
const stripStart = html.indexOf('id="t-strip"');
const strip = html.slice(stripStart, html.indexOf("</div>", stripStart));
n(strip.includes('id="btn-q-folder"') && !strip.includes('id="btn-q-folder" disabled'),
  "the eighth square ships enabled (Session 03's honest-disabled interim superseded by the command's arrival)");
const folderChunk = strip.slice(strip.indexOf('id="btn-q-folder"'), strip.indexOf("</button>", strip.indexOf('id="btn-q-folder"')));
n(folderChunk.includes('title="Open the default download folder"') && folderChunk.includes('aria-label="Open the default download folder"'),
  "the resting markup carries the neutral tooltip = accessible name (the first settings payload confirms/replaces it)");
n(folderChunk.includes('data-art="open-downloads-folder"') && folderChunk.includes("icons/toolbar/light/open-downloads-folder.png"),
  "the glass icon pack's open-downloads-folder PNG rides the eighth square (theme-aware through refreshToolbarArt)");
n(strip.indexOf('id="btn-q-folder"') > strip.indexOf('id="btn-q-after"'),
  "Open Folder stays the eighth and last square");

// ---- 4: the wiring -----------------------------------------------------------------
n(mainSrc.includes('$("btn-q-folder").onclick = () => { void call("open_default_folder"); };'),
  "the square opens the configured default download folder through its own command via call() (errors toast)");
n(!/btn-q-folder[^;]*open_folder[^_]/.test(mainSrc.replace('call("open_default_folder")', "")),
  "the square never reuses the per-item open_folder command (a different semantics)");
const folderPaint = mainSrc.slice(mainSrc.indexOf("Toolbar-refinement Session 07 (DECISIONS \"Open Folder\")"), mainSrc.indexOf("Toolbar-refinement Session 07 (DECISIONS \"Open Folder\")") + 1400);
n(folderPaint.includes("settings().downloadDir") && folderPaint.includes('`Open the default download folder — ${settings().downloadDir}`'),
  "the live tooltip carries the configured target (the limiter/scheduler state-tooltip pattern)");
n(folderPaint.includes(': "Open the default download folder";'),
  "the honest neutral fallback when no dir is configured (the guarded unset case renders truthfully)");
n(folderPaint.includes('folderBtn.title = folderTitle;') && folderPaint.includes('folderBtn.setAttribute("aria-label", folderTitle);'),
  "the tooltip and accessible name stay the same string");
n(!/folderBtn\.disabled\s*=/.test(mainSrc), "no enablement state is derived for the square — the command answers honestly itself");
n(!mainSrc.includes('localStorage') || !folderPaint.includes("localStorage"), "no local mirror of the download dir (the settings payload is the one truth)");

// ---- 5: the preview mirror ---------------------------------------------------------
n(mockSrc.includes("open_default_folder: () => {"),
  "the preview backend mirrors the command");
n(mockSrc.includes("__folderOpens") && mockSrc.includes("__folderOpens.push(settings.downloadDir)"),
  "each successful resolution records the CONFIGURED target for the runtime QA");
n(mockSrc.includes('get("folder") === "unset"') && mockSrc.includes('settings.downloadDir = ""'),
  "the ?folder=unset knob seeds the guarded empty-dir state (settings-only, the ?limit=/?sched= pattern)");
n(mockSrc.includes('knob === "gone"') && mockSrc.includes("could not create the download folder"),
  "the ?folder=gone knob surfaces the backend's own honest uncreatable-path error");
n(!/window\.open\(/.test(mockSrc.slice(mockSrc.indexOf("open_default_folder: () => {"), mockSrc.indexOf("open_default_folder: () => {") + 900)),
  "nothing fakes an OS file-manager open in the preview");

// ---- 6: Clear List regression matrix ----------------------------------------------
// Session 12 (the owner's "one-sitting" directive, DECISIONS #129): Clear
// List is a regular tile — the ninth inside the strip after Open Folder
// (the v2.2 end block + divider and the Session 10 title-row placement
// are both superseded). Natural Tab order: the eight actions, then Clear
// List. Its Session 14 semantics are untouched by the move.
const clearAt = html.indexOf('id="btn-q-clear"');
n(clearAt > stripStart, "Clear List sits in the toolbar row after the eight actions (Session 12; was: an end block after the strip, before that on the title row)");
n(html.slice(html.indexOf('class="h-top"'), html.indexOf('id="h-queue"')).indexOf('id="btn-q-clear"') === -1, "Clear List is not on the title row");
n(!html.includes('class="t-sep"') && !html.includes('class="t-end"'), "no divider and no end-cap (Session 12 retires the v2.2 divider; the Session 10 end-cap stays retired)");
const clearChunk = html.slice(html.lastIndexOf("<button", clearAt), html.indexOf("</button>", clearAt));
n(clearChunk.includes('class="t-btn t-clear"'), "a regular tile now (Session 12 — was: the quiet block, never a ninth square)");
n(clearChunk.includes('disabled'), "still rests disabled (enablement derives from the completed set)");
n(clearChunk.includes('title="Clear completed downloads from the list — the files stay on disk"'),
  "the tooltip keeps its exact Session 14 semantics");
n(clearChunk.includes('aria-label="Clear list"'), "the accessible name keeps its exact form");
n((strip.match(/class="t-btn/g) || []).length === 9, "nine tiles in the strip — the eight actions plus Clear List (Session 12)");
// Semantics unchanged: the click snapshots the completed set at click time;
// the default clear runs with no dialog, the Settings toggle restores the
// confirm; the confirm owns the delete-files box; only completed rows go.
n(mainSrc.includes("qClear.onclick = () => askClearCompleted(state.items.filter((i) => i.status === \"completed\"))"),
  "the click still snapshots the completed set at click time");
n(mainSrc.includes("qClear.disabled = !state.items.some((i) => i.status === \"completed\");"),
  "the can-it-act rule still derives from the authoritative items");
n(mainSrc.includes("if (!settings().confirmClearCompleted) {") &&
  mainSrc.includes('call("remove", { ids: items.map((i) => i.id), deleteFiles: false });'),
  "the no-dialog default still removes completed only with files staying on disk");
n(mainSrc.includes('toast(`Cleared ${items.length} completed download'),
  "the completion toast keeps its form");
n(mainSrc.includes('$("del-files").checked') && mainSrc.includes("dlg.showModal();"),
  "the Settings confirm path still owns the delete-files box and the dialog");
// Clear List has no geometry of its own (Session 12): it rides the .t-btn
// tile rule — same surface, same disabled ladder, same hover.
n(!/\.t-clear \{\s*flex: none;/.test(css) && !/\.t-end \{/.test(css) && !/\.t-sep \{/.test(css), "no Clear List geometry rule, no end-cap, no divider rule (Session 12)");
n(/@media \(prefers-reduced-motion: reduce\) \{ \.t-btn, \.t-clear \{ transition: none; \}/.test(css),
  "the Clear List tile keeps the reduced-motion rest");

console.log("Open Folder contract holds: the eighth square rides its own guarded open_default_folder command (configured dir, lazy create, honest errors, the validated opener path, nothing to inject), the state-carrying tooltip, the preview mirror with its QA knobs, and Clear List unchanged in semantics — now a regular ninth tile inside the strip (Session 12's one-sitting move)");
