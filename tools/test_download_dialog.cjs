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

// 9. The main-window composer (index.html + main.ts) must satisfy the same
//    §6 visibility contract as the per-download window (Session 4.1; the
//    composer-parity decision in DECISIONS.md #21): an Advanced options
//    disclosure holding ONLY Mirrors and SHA-256, collapsed by default with
//    aria wiring, values surviving the toggle; the Address input, Category
//    SELECT and submit/queue actions stay outside it.
const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
const composer = html.slice(html.indexOf('id="dlg-add"'), html.indexOf('id="dlg-grab"'));
assert.ok(composer.includes('id="dlg-add"'), "could not bracket the composer dialog");
const composerBody = composer.slice(composer.indexOf('id="add-adv-body"'), composer.indexOf('<div class="comp-foot">'));
assert.ok(composer.includes('id="add-adv-body"') && composerBody.includes('id="add-mirrors"'), "Mirrors must be inside the composer's Advanced options body");
assert.ok(composerBody.includes('id="add-sum"'), "SHA-256 must be inside the composer's Advanced options body");
const advInputs = (composerBody.match(/<input/g) || []).length;
assert.equal(advInputs, 2, "the composer's disclosure body holds exactly two inputs (Mirrors, SHA-256)");
for (const forbidden of ["add-url", "add-cat", "add-folder", "add-filename"]) {
  assert.ok(!composerBody.includes(`id="${forbidden}"`), `${forbidden} must NOT be inside Advanced options (only Mirrors and SHA-256 are)`);
}
assert.ok(composer.includes('class="adv-body" id="add-adv-body" hidden'), "the composer's Advanced options must start hidden");
assert.ok(composer.includes('id="add-adv" aria-expanded="false" aria-controls="add-adv-body"'), "the disclosure button must start aria-expanded=false and control its body");
const mts = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
assert.ok(/add-adv"\)\.onclick[\s\S]{0,220}hidden = open/.test(mts), "toggling the composer's disclosure must only flip the body's hidden state (values preserved)");
assert.ok(/\$\("add-adv"\)\.setAttribute\("aria-expanded", String\(!open\)\)/.test(mts), "the toggle must keep aria-expanded in step");
assert.ok(mts.includes('id="add-cat') || /`\$\{Object\.keys\(CATS\)\.map\(\(c\) => `<option\$\{c === add\.cat/.test(mts), "the composer must render an editable Category <select> (spec §6)");
assert.ok(/cat\.onchange = \(\) => \{/.test(mts) && /catDir\(settings\(\), cat\.value\)/.test(mts), "changing the composer's category must be wired (re-classify + re-target folder)");
assert.ok(/add-sum"\)\.value\.trim\(\)\.toLowerCase\(\)/.test(mts) && /add-mirrors"\)\.value\.split/.test(mts), "submit must read and validate the Advanced values (SHA-256 64 hex; mirrors http(s))");
assert.ok(/checksum: sum \|\| null, mirrors/.test(mts), "the composer's add_download request must carry checksum and mirrors");
assert.ok(html.includes('id="add-later"'), "Download later must remain a composer action");

// 10. The Start/Download button: solid kit green with a subtle shadow and no
//    texture in BOTH surfaces (spec §6) — background is flat (no gradient
//    image), the shadow is one soft drop in the button's own green.
const btnCss = css.slice(css.indexOf(".btn.primary"), css.indexOf(".btn.danger"));
assert.ok(/--primary-bg/.test(btnCss), "the primary button background must be the flat token green");
assert.ok(!/gradient|url\(/i.test(btnCss.replace(/\/\*[\s\S]*?\*\//g, "")), "the primary button must carry no texture/gradient");
assert.ok(/box-shadow: 0 1px 2px/.test(btnCss) || /\.btn\.primary:not\(:disabled\) \{ box-shadow: 0 1px 2px/.test(css), "the primary button must have a subtle shadow (spec §6)");
const dcss = fs.readFileSync(path.join(root, "app", "ui", "src", "download.css"), "utf8");
assert.ok(/\.d-foot \.btn\.primary[^\n]*box-shadow: 0 1px 2px/.test(dcss), "the confirm window's Start download must have a subtle shadow (spec §6)");
assert.ok(!/gradient|url\(/i.test(dcss.split(".d-foot .btn.primary")[1]?.slice(0, 200) || ""), "the Start download button must carry no texture");

// 11. Search (Session 5.2, spec §8 / TESTING-AND-ACCEPTANCE "Category/search"):
//     a live header field filters the list by partial, case-insensitive
//     filename, extension or category; the no-results state offers a clear
//     action; "/" focuses the field and Esc clears it; Ctrl K stays the
//     palette. The visible list derives from the same filter (visible ⊆
//     matches ⊇ visible; counts agree) because renderList renders visible().
assert.ok(html.includes('id="h-search-input"'), "the header must carry a live search input");
assert.ok(html.includes('aria-label="Search downloads by name, extension or category"'), "the search input must state its matching scope");
assert.ok(html.includes('id="h-search-clear"'), "the field must carry a clear affordance");
assert.ok(html.includes('id="empty-clear-search"'), "the no-results empty state must offer a Clear search action");
assert.ok(html.includes('id="empty-search-actions"'), "the no-results actions must render in their own group");
// Exactly ONE search affordance in the header (the VLM round-1 Critical):
// the old Ctrl K pill was removed when the live field landed — the palette
// stays reachable through the sidebar button and the Ctrl K shortcut.
assert.ok(!html.includes('id="btn-search"'), "the superseded Search/Ctrl K pill must not sit beside the live search field (one affordance)");
assert.ok(html.includes('id="btn-palette"'), "the command palette stays reachable from the sidebar");
assert.ok(/function matchesSearch/.test(mts) && /catName\.includes\(q\)/.test(mts) && /it\.category\.toLowerCase\(\)/.test(mts), "search must match the item's category (case-insensitive, partial)");
assert.ok(/it\.filename\.toLowerCase\(\)/.test(mts) && /ext\(it\.filename\)\.toLowerCase\(\)/.test(mts), "search must match the filename and the extension");
assert.ok(/q === e \|\| q === \`\.\$\{e\}\`/.test(mts), "the extension must match its token with or without the leading dot");
assert.ok(/state\.search\.trim\(\)\.toLowerCase\(\)/.test(mts), "the query must be trimmed and lower-cased before matching");
assert.ok(/\(v \? v\.test\(it\) : it\.category === state\.view\) && matchesSearch\(it, q\)/.test(mts), "the view filter and the search must combine (search never clears the user's view)");
assert.ok(/searchInput\.addEventListener\("input"/.test(mts) && /setSearch\(searchInput\.value\)/.test(mts), "typing in the field must drive the filter");
assert.ok(/"No results"/.test(mts) && /No downloads match/.test(mts), "an empty search result must render the dedicated no-results state");
assert.ok(/\$\("empty-search-actions"\)\.hidden = !q/.test(mts), "the Clear search action must appear exactly when a query is set");
assert.ok(/e\.key === "Escape"[\s\S]{0,200}setSearch\(""\)/.test(mts), "Esc in the search field must clear the query");
assert.ok(/k === "\/"[\s\S]{0,80}searchInput\.focus\(\)/.test(mts), '"/" must focus the search field');
assert.ok(/k\.toLowerCase\(\) === "k"[\s\S]{0,120}openPalette\(\)/.test(mts), "Ctrl K must still open the command palette");
assert.ok(/searchInput\.value = state\.search/.test(mts), "renderHeader must keep the field in step with state.search");
assert.ok(/searchClear\.hidden = !state\.search/.test(mts), "the field's clear affordance must appear only with a query");
assert.ok(/q \? icon\("searchOff"\) : icon\("download"\)/.test(mts), "the no-results glyph must differ from the empty-dashboard arrow (VLM F-08/D-F4 kernel)");
assert.ok(/!visible\(\)\.some\(\(i\) => i\.id === state\.selected\)/.test(mts), "a selection filtered out by the search must be dropped (no orphaned detail panel — VLM F-04 kernel)");

// 12. Empty states (Session 6.2, spec §10 / MASTER-PLAN Phase 6): the
//     purposeful per-view states derive only from the real model. A set
//     query keeps the 5.2 no-results state EXACTLY (title, quoted text,
//     searchOff glyph, Clear search action — see §11); a truly empty app
//     keeps the onboarding idiom (title + text + BOTH actions); each
//     other view (In-progress/Completed/Failed/category) gets its own
//     concise title and text, with New download offered only where
//     adding fills the view (not the failed view), and the browser-
//     extension action kept to the first-run state alone. The queue
//     group needs no state of its own — it simply does not render while
//     nothing is queued.
for (const s of [
  "Nothing in progress",
  "Anything you start, queue or pause will show up here until it finishes or fails.",
  "No completed downloads",
  "Finished downloads will show up here.",
  "No failed downloads",
  "If a download goes wrong, it will show up here to retry.",
]) {
  assert.ok(mts.includes(s), `the per-view empty states must carry their purposeful copy: ${JSON.stringify(s)}`);
}
assert.ok(mts.includes("No ${state.view} downloads"), "the category empty state must title itself with the view's name");
assert.ok(mts.includes("A download lands here when its file type puts it in ${state.view}."), "the category empty state must explain the file-type mechanism");
assert.ok(mts.includes('title = "No downloads yet"') && mts.includes("Paste a link, drop one onto this window, or start a download in your browser."), "the onboarding idiom must keep its established title and text");
assert.ok(!mts.includes('"Nothing here"'), "the generic pre-6.2 empty title must be replaced by the per-view states");
assert.ok(/\$\("empty-actions"\)\.hidden = !add/.test(mts), "the actions group must be gated per state, not by the raw item count");
assert.ok(/\$\("empty-ext"\)\.hidden = !ext/.test(mts), "the Get-the-extension action must stay exclusive to the first-run idiom");
assert.ok(/state\.view === "failed"\) \{[\s\S]{0,300}add = false/.test(mts), "the failed empty state must offer no New download action (nothing to add that helps)");
assert.ok(mts.indexOf('title = "No results"') < mts.indexOf("else if (state.items.length)"), "the query branch must win before the per-view branches (searching inside any view — even an empty app — shows the no-results state)");

// 13. Context menus (Session 7.1, spec §11 / MASTER-PLAN Phase 7): the item
//     menu offers the state-appropriate action set — Open gated on completed,
//     Show in folder, View details, Pause/Resume/Retry per the 2.2 state
//     matrix, Copy link, Remove — and the multi-selection menu gates
//     Pause/Resume on what the selection can actually run. The menu itself
//     must be keyboard-operable: it takes focus on open, Esc closes it, the
//     arrows/Home/End walk its entries, and focus returns to the invoker.
//     Destructive semantics: removal never silently deletes a file — the
//     delete-files checkbox rides only on the remove dialog, which alone
//     carries the deleteFiles flag to the remove command.
assert.ok(/"View details", run: \(\) => select\(it\.id\)/.test(mts), "the item menu must offer View details through the select() path (the inspector is the detail surface)");
assert.ok(/"Open", keys: \["Enter"\], enabled: it\.status === "completed"/.test(mts), "Open must stay gated on completed (never active for an unfinished item)");
assert.ok(/isActive\(it\) \? \{ icon: "pause", label: "Pause", keys: \["Space"\]/.test(mts), "Pause must follow the 2.2 state matrix (active items only)");
assert.ok(/label: it\.status === "error" \? "Retry" : "Resume", keys: \["Space"\], enabled: it\.status !== "completed"/.test(mts), "Resume/Retry must follow the state matrix and never be active for completed items");
assert.ok(/it\.status === "completed" \? b\("open", "Open", "open"\)\s+:\s+it\.status === "error" \? b\("resume", "Retry", "retry"\)\s+:\s+isActive\(it\) \? b\("pause", "Pause", "pause"\)\s+:\s+b\("resume", "Resume", "play"\)/.test(mts), "the hover pills must keep the per-state first action (2.2 matrix unchanged)");
assert.ok(/const anyActive = items\.some\(isActive\);/.test(mts) && /label: `Pause \$\{items\.length\}`, enabled: anyActive/.test(mts), "the multi menu must gate Pause on the selection holding an active item");
assert.ok(/const anyHalted = items\.some\(\(i\) => i\.status === "paused" \|\| i\.status === "error"\);/.test(mts) && /label: `Resume \$\{items\.length\}`, enabled: anyHalted/.test(mts), "the multi menu must gate Resume on the selection holding a halted (paused/failed) item");
assert.ok(/function closeMenu\(\) \{[\s\S]{0,240}if \(inv && inv\.isConnected\) inv\.focus\(\);/.test(mts), "closing the menu must hand focus back to what opened it");
assert.ok(/if \(!\$\("menu"\)\.hidden\) \{[\s\S]{0,160}k === "Escape"[\s\S]{0,80}closeMenu\(\); return;/.test(mts), "an open menu must own Escape before the row shortcuts");
assert.ok(/k === "ArrowDown" \|\| k === "ArrowUp" \|\| k === "Home" \|\| k === "End"\) \{ e\.preventDefault\(\); menuKey\(k\); return; \}/.test(mts) && /function menuKey\(k: string\)/.test(mts), "arrows/Home/End must walk the open menu's entries");
assert.ok(/\[\.\.\.menu\.querySelectorAll<HTMLButtonElement>\("button:not\(\[disabled\]\)"\)\]\[0\]\?\.focus\(\);/.test(mts), "showMenu must focus the first enabled entry on open");
assert.ok(/menuInvoker = invoker \?\? null;/.test(mts), "showMenu must remember its invoker for the focus return");
// The destructive contract (§11): "Remove from list" never deletes the file.
assert.ok(html.includes("<span>Also delete the file from disk</span>"), "the delete-files option must stay separate and clearly worded");
assert.ok(/\$\("del-files-row"\)\.hidden = live;/.test(mts) && /\$\("del-files-row"\)\.hidden = live === items\.length;/.test(mts), "the delete-files checkbox may appear only when the removal includes completed items");
assert.ok(/deleteFiles: \$\("del-files"\)\.checked/.test(mts), "the remove command must carry the checkbox state — never a silent delete");
assert.ok(/label: it\.status === "completed" \? "Remove…" : "Cancel download…"/.test(mts), "the menu's destructive entry must name the real semantics per state (remove vs cancel)");
console.log("Context menu contract holds (spec §11: state matrix, keyboard access, destructive semantics)");

// 14. Notifications settings (Session 8.1, spec §12 / NOTIFICATIONS-SPEC §1 /
//     MASTER-PLAN Phase 8): a simple Settings → Notifications section with
//     exactly two global, independent toggles — Desktop notifications and
//     Notification sounds. No per-event matrix. Both persist through the
//     existing Settings model (notifyOnComplete + the new notifySounds; no
//     new storage keys), and OS notification permission is requested only in
//     the user-understandable context of the save that turns desktop
//     notifications on — never at launch. No event wiring (8.2 scope).
const apis = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
const mock = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
const rs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "settings.rs"), "utf8");
const mgr = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "manager.rs"), "utf8");
assert.ok(html.indexOf('data-panel="notifications"') > -1 && html.indexOf('data-tab="notifications"') > -1, "Settings must gain a Notifications tab and panel");
const notif = html.slice(html.indexOf('data-panel="notifications"'), html.indexOf('data-panel="about"'));
assert.ok(notif.includes('id="set-notify"') && notif.includes('id="set-notify-sounds"'), "the Notifications panel must carry both toggles");
assert.strictEqual((notif.match(/class="switch"/g) || []).length, 2, "exactly two toggles — no per-event settings matrix");
assert.strictEqual((html.match(/id="set-notify"/g) || []).length, 1, "the desktop-notifications switch appears once (moved out of General)");
assert.strictEqual((html.match(/id="set-notify-sounds"/g) || []).length, 1, "the sounds switch appears once");
assert.ok(notif.includes("<b>Desktop notifications</b>") && notif.includes("<b>Notification sounds</b>"), "the toggles carry their spec labels");
assert.ok(notif.includes("permission") && notif.includes("never at launch"), "the section must explain the OS-permission context honestly (never at launch)");
assert.ok(!html.includes("Notify me when a download finishes"), "the old General-row copy is retired with the move");
// Persistence through the existing model, each field from its own input.
assert.ok(/\$\("set-notify"\)\.checked = s\.notifyOnComplete;/.test(mts) && /\$\("set-notify-sounds"\)\.checked = s\.notifySounds;/.test(mts), "load must bind each toggle to its own field");
assert.ok(/notifyOnComplete: \$\("set-notify"\)\.checked,/.test(mts) && /notifySounds: \$\("set-notify-sounds"\)\.checked,/.test(mts), "save must persist each toggle from its own input (independence)");
assert.ok(/notifyOnComplete: boolean;/.test(apis) && /notifySounds: boolean;/.test(apis), "the typed Settings bridge carries both fields");
assert.ok(/notifyOnComplete: true, notifySounds: true,/.test(mock), "the mock's default settings carry both fields");
assert.ok(/pub notify_on_complete: bool,/.test(rs) && /pub notify_sounds: bool,/.test(rs) && /notify_sounds: true,/.test(rs), "the Rust Settings persist notify_sounds next to notify_on_complete (serde default true for older files)");
// The permission contract: in-context only, on the off→on transition, in the
// existing set_settings path (no new backend command), nothing at launch.
assert.ok(/if settings\.notify_on_complete && !self\.settings\(\)\.notify_on_complete \{[\s\S]{0,200}request_permission\(\);/.test(mgr), "the OS permission request must fire only on the save that turns desktop notifications on");
assert.strictEqual((mgr.match(/request_permission/g) || []).length, 1, "exactly one permission request site — never at launch");
assert.ok(!mts.includes("requestPermission") && !mock.includes("requestPermission") && !mts.includes("new Notification("), "the UI must not request permission or fire notifications itself (8.2 scope: no event wiring)");

console.log("Notifications settings contract holds (spec §12/NOTIFICATIONS-SPEC §1: two independent toggles, in-context permission)");

console.log("New download dialog visibility contract holds (spec §3/§4; composer parity per §6)");
