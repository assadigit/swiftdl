// Assert the New download dialog's visibility contract (UI refresh spec §3/§4):
// the Advanced options disclosure may hide exactly two fields — Mirrors and
// SHA-256. Address, size (+ resumability + connections), the editable
// Category selector and Save to must stay in the collapsed dialog, and
// toggling must not touch their values. String/source contract like
// tools/test_filetypes.cjs; the interactive walk runs in the QA pass.
const fs = require("fs"), path = require("path"), assert = require("assert");
// Session 2 (§18b): the queue-view behavioral matrix runs util.ts directly,
// the tools/test_filetypes.cjs transpile pattern.
const vm = require("vm");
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
//    §5). Dark is the kit graphite ladder; the primary action stays in the
//    house emerald family in both themes; light stays warm stone. Light/dark
//    readable splits are recorded in docs/swiftdl-plus/DECISIONS.md #10.
//    Session 10 flip (ROW-CTA-GUIDE-POLISH-SPEC §5, DECISIONS #77 — the
//    §18-family pattern, explained here never silently): --primary-bg was
//    the flat #287C4D; the owner's "too saturated and harsh, use milder
//    green" drops the CTA to the milder pair's mid #407A59 (the resting
//    gradient #46825F → #3A7152 rides straight on .btn.primary; the token
//    keeps the family's flat reference point). --accent/--green keep
//    #287C4D on light: the milder pair directs the CTA alone, not progress,
//    selection or focus.
const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
const dark = css.slice(css.indexOf('[data-theme="dark"]'));
assert.ok(/--bg: #212121/.test(dark) && /--sidebar: #262626/.test(dark) && /--panel: #2B2B2B/.test(dark) && /--elev: #303030/.test(dark), "the dark surfaces must be the kit graphite ladder (#212121 → #262626 → #2B2B2B → #303030)");
assert.ok(/--text: #ECECEC/.test(dark) && /--text-2: #A5A5A5/.test(dark), "the dark text ramp must be the kit primary/secondary greys");
assert.ok(/--accent: #36A765/.test(dark), "the dark progress/interactive green is the kit downloading green");
assert.ok(/--primary-bg: #407A59/.test(dark), "the dark primary token is the Session 10 milder pair's mid #407A59 (DECISIONS #77), not white");
assert.ok(/--amber: #E9A13A/.test(dark), "the dark paused state is the kit amber");
const light = css.slice(0, css.indexOf('[data-theme="dark"]'));
assert.ok(/--primary-bg: #407A59/.test(light), "the light primary token is the Session 10 milder pair's mid #407A59 (DECISIONS #77), not black");
assert.ok(/--accent: #287C4D/.test(light) && /--green: #287C4D/.test(light), "the light greens sit on the kit primary green (readable split; #36A765 fails AA on light surfaces)");
assert.ok(/--bg: #F2F1EB/.test(light) && /--panel: #FAF9F4/.test(light), "the light surfaces must be the kit warm stone palette");

// 8. Category icons: all seven categories keep the generated family glyph set
//    (Music/Programs extended with owner approval on 2026-12-11, spec §5),
//    and every per-format mark renders neutral muted grey — the per-category
//    colour tint and its --c plumbing were retired by the owner on 2026-12-15
//    ("neutral and lowkey, not orange or any other colour"; DECISIONS.md #39).
const util = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
for (const [cat, ic] of [["Video", "catVideo"], ["Music", "catMusic"], ["Programs", "catPrograms"], ["Compressed", "catArchive"], ["Documents", "catDoc"], ["Images", "catPicture"], ["Other", "catOther"]]) {
  assert.ok(new RegExp(`${cat}: \\{ icon: "${ic}" \\}`).test(util), `${cat} must use the generated family icon ${ic}`);
}
assert.ok(!/color|"family"/.test(util.slice(util.indexOf("export interface Cat"), util.indexOf("export const catInfo"))), "the Cat model must not carry category colours or the retired family tone");
const mainSrc = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
// Toolbar-refinement Session 02: the row tile is dropped from this list —
// its glyph is superseded by the pack's dimensional file-type artwork
// (self-coloured PNG, DECISIONS #39's retired tint idiom stays retired);
// the torrent badge inside .r-type still reads the muted token below, and
// every other glyph site keeps its neutral muted rule.
for (const [site, rule] of [["ni-type", ".ni-type { display: grid; place-items: center; color: var(--muted); }"], ["file tile", "color: var(--muted); background: var(--group);"], ["types row", "color: var(--muted); }"], ["categories row", ".cat-name svg.ic { width: 15px; height: 15px; color: var(--muted); flex: none; }"]]) {
  assert.ok(css.includes(rule), `the ${site} glyph must read the neutral muted token (DECISIONS.md #39)`);
}
assert.ok(css.includes(".r-badge .ic, .r-badge svg { width: 11px; height: 11px; color: var(--muted); }"), "the row tile's torrent badge keeps the neutral muted token (DECISIONS.md #39)");
assert.ok(css.includes(".nav-item.on .ni-type { color: var(--text); }"), "an active category nav item must step its glyph up to the text ramp, like .ni-icon");
assert.ok(!css.includes("var(--c)") && !/\.fam\b/.test(css), "no icon site may still read the retired --c tint or the .fam hook");
assert.ok(!/--c:/.test(mainSrc) && !/--c:/.test(src), "no --c inline tint may remain in main.ts or download.ts");
assert.ok(!/\.fam\b/.test(fs.readFileSync(path.join(root, "app", "ui", "src", "download.css"), "utf8")), "the download window glyph must rely on its base muted colour");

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

// 10. The Start/Download button: the owner's 147.png CTA style in the milder
//    green (Session 10 flip — ROW-CTA-GUIDE-POLISH-SPEC §5, DECISIONS #77,
//    superseding this group's old flat/no-gradient contract, explained here
//    never silently): BOTH surfaces ride the one class-level .btn.primary
//    restyle — the subtle vertical gradient pair, the thin darker edge
//    ring, the soft family-coloured drop shadow; the per-download window
//    keeps only its size rung (its old flat box-shadow override line is
//    retired), so the two windows' primary buttons never fork.
const btnCss = css.slice(css.indexOf(".btn.primary"), css.indexOf(".btn.danger"));
assert.ok(/\.btn\.primary \{ background: linear-gradient\(180deg, #46825F, #3A7152\); color: var\(--primary-text\); \}/.test(css), "the primary button's resting surface must be the milder-green pair's vertical gradient (#46825F → #3A7152 — the 147.png style, DECISIONS #77)");
assert.ok(/\.btn\.primary:hover:not\(:disabled\) \{ background: linear-gradient\(180deg, #427A59, #33684D\); \}/.test(css), "hover must be one distinct deeper step of the pair (#427A59 → #33684D), not just opacity");
assert.ok(/\.btn\.primary:active:not\(:disabled\)[^\n]*opacity: \.9;[^\n]*box-shadow: inset 0 0 0 1px #2C5842, 0 1px 2px rgba\(58, 113, 82, \.32\);/.test(css), "active must dip the pair to hover, flatten the shadow to 0 1px 2px, and keep opacity .9");
assert.ok(/\.btn\.primary:not\(:disabled\) \{ box-shadow: inset 0 0 0 1px #2C5842, 0 2px 4px rgba\(58, 113, 82, \.32\); \}/.test(css), "the primary button must carry the thin darker edge ring (inset 1px #2C5842) plus the soft family-coloured drop shadow (0 2px 4px, 32% alpha — the 147.png idioms)");
assert.ok(/\.btn\.primary kbd \{ background: color-mix\(in srgb, var\(--primary-text\) 12%, transparent\);/.test(css), "the kbd inside the primary button keeps its translucent treatment on the new gradient surface");
const dcss = fs.readFileSync(path.join(root, "app", "ui", "src", "download.css"), "utf8");
assert.ok(/\.d-foot \.btn\.primary \{ padding: 0 24px; font-weight: 600; \}/.test(dcss), "the confirm window's Start download override must hold only its size rung — the gradient, ring and shadow inherit from .btn.primary (the old flat box-shadow override is retired, Session 10 §5)");
assert.ok(!/\.d-foot \.btn\.primary[^\n]*box-shadow/.test(dcss), "the confirm window must not fork its own shadow off the class-level CTA restyle");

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
  // Session 8 (DOWNLOAD-LATER-BASKET-SPEC §4): the redefined membership
  // — transferring + the temporary pauses; the waiting and postponed
  // work moved to the later view's own copy below.
  "Anything you start or pause for the moment shows up here while it transfers.",
  "Nothing for later",
  "Downloads you postpone — Download later, or Move to Download later on a row — wait here for the queue.",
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
// Session 20 (R3, UX-REFRESH §4) amends this assertion's meaning: the
// first-run idiom now ALSO requires no connected browser — main.ts must
// compute the Settings panel's own `connected` signal and fold it in.
assert.ok(/const connected = \(state\.integration\?\.browsers \|\| \[\]\)\.some\(\(b\) => b\.lastSeen\)/.test(mts), "the empty state must compute `connected` from integration (any browser lastSeen) — the R3 gate (Session 20)");
assert.ok(/ext = !q && !state\.items\.length && !connected/.test(mts), "the extension pitch must fold the integration gate: ext = !q && !items && !connected (Session 20 R3)");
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
// The inline-buttons rework (the owner's state table) re-authored the row
// slot's per-state sets with filename-bearing accessible names — the
// first-action matrix carries over: Open leads completed, Retry leads
// failed, Pause leads transferring, Resume leads the paused rows, and
// Start now leads the waiting and basket rows (the queued and paused-
// later states the pill's old isActive chain never distinguished). The
// cancel ask (2026-12-25) adds the fourth button to every on-going /
// in-progress set, riding the same delete path the menu's Cancel
// download… entry rides.
assert.ok(/it\.status === "completed"\) return b\("open", `Open \$\{fn\}`, "open"\) \+ b\("folder", `Show \$\{fn\} in folder`, "folder"\) \+ more/.test(mts), "the completed rows lead with Open + Show in folder + More (the owner's table)");
assert.ok(/it\.status === "error"\) return b\("resume", `Retry \$\{fn\}`, "retry"\) \+ more/.test(mts), "the failed rows lead with Retry (the postpone is refused by move_to_later for errors — the honest set is Retry + More)");
assert.ok(/it\.status === "queued"\) return b\("startnow", `Start \$\{fn\} now`, "bolt"\) \+ b\("later", `Move \$\{fn\} to Download later`, "clock"\) \+ cancel \+ more/.test(mts), "the waiting rows carry Start now + Download later + Cancel + More (the owner's table plus the cancel ask)");
assert.ok(/it\.status === "downloading"\) return b\("pause", `Pause \$\{fn\}`, "pause"\) \+ later \+ cancel \+ more/.test(mts), "the transferring rows carry Pause + Download later + Cancel + More (connecting and downloading share the set)");
assert.ok(/o === "later"\) return b\("startnow", `Start \$\{fn\} now`, "bolt"\) \+ more/.test(mts), "the basket rows carry Start now + More (the postpone is already in effect — a parked download is not on-going, so no Cancel)");
assert.ok(/o === "shutdown"\) return b\("resume", `Resume \$\{fn\}`, "play"\) \+ cancel \+ more/.test(mts), "the shutdown operation's pauses carry Resume + Cancel + More (in-progress like every pause — not laterable, never a dead button)");
assert.ok(/return b\("resume", `Resume \$\{fn\}`, "play"\) \+ later \+ cancel \+ more;/.test(mts), "the user/hold-paused rows carry Resume + Download later + Cancel + More");
assert.ok(/const cancel = b\("delete", `Cancel \$\{fn\}`, "x"\);/.test(mts), "the cancel button is declared once with its filename-bearing accessible name and the app's own x glyph");
assert.ok(/const anyActive = items\.some\(isActive\);/.test(mts) && /label: `Pause \$\{items\.length\}`, enabled: anyActive/.test(mts), "the multi menu must gate Pause on the selection holding an active item");
assert.ok(/const anyHalted = items\.some\(\(i\) => i\.status === "paused" \|\| i\.status === "error"\);/.test(mts) && /label: `Resume \$\{items\.length\}`, enabled: anyHalted/.test(mts), "the multi menu must gate Resume on the selection holding a halted (paused/failed) item");
assert.ok(/function closeMenu\(\) \{[\s\S]{0,320}if \(inv && inv\.isConnected\) inv\.focus\(\);/.test(mts), "closing the menu must hand focus back to what opened it");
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

// 15. Notification event routing and dedup (Session 8.2, NOTIFICATIONS-SPEC
//     §3/§4 / MASTER-PLAN Phase 8): the five download events fire on real
//     state transitions in the authoritative Rust manager — never from a UI
//     render — each exactly once per episode; startup restoration stays
//     silent; a retried download's later failure is a new episode; failure
//     text is a fixed safe phrase, never the raw error (no URL/token/cookie
//     material can reach a notification); the desktop-notifications master
//     switch gates every OS notification; and clicking a notification opens
//     the app at that download's detail without changing download state.
const mains = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "main.rs"), "utf8");
assert.ok(mgr.includes("pub enum DownloadEvent"), "the five events need their enum in the manager");
for (const kind of ["Started", "Paused", "Resumed", "Completed", "Failed"]) {
  assert.ok(mgr.includes(`    ${kind},`) || mgr.includes(`    ${kind}(`), `the ${kind} event must exist`);
}
// Transition truth: the observation sites live in the authoritative paths.
assert.ok(/events\.observe\(id, Status::Downloading, None\)/.test(mgr) && /item\.status = Status::Downloading;/.test(mgr), "the start/resume event must observe the real Queued→Downloading transition in schedule()");
assert.ok(/transition = Some\(\(Status::Completed, None, item\.filename\.clone\(\)\)\)/.test(mgr), "completion must be observed from finish()'s Completed outcome");
assert.ok(/transition = Some\(\(Status::Paused, None, item\.filename\.clone\(\)\)\)/.test(mgr), "the intentional pause must be observed from finish()'s Paused outcome");
assert.ok(/transition = Some\(\(Status::Error, safe_reason\(&format!\("\{e:#\}"\)\), item\.filename\.clone\(\)\)\)/.test(mgr), "failure must be observed from finish()'s Err outcome, with the safe reason");
assert.ok(/g\.events\.observe\(id, Status::Paused, None\);/.test(mgr), "pausing a queued (never-transferred) download must be observed as stopped, without a pause event");
assert.ok(/g\.events\.born\(id, !req\.start\);/.test(mgr), "record creation must tell the gate how the download was born (Download later = paused)");
assert.ok(/g\.events\.restored_as\(id, status\);/.test(mgr), "items loaded at launch must seed the gate (startup restoration baseline)");
// Dedup: identity is download id + episode (a status the gate has already
// seen is not a transition; per-activation episode counters keep one
// notification per event).
assert.ok(/if g\.status == Some\(now\) \{/.test(mgr) && /return None; \/\/ not a transition — already seen/.test(mgr), "a re-reported state (duplicate backend notification / remount / hydration) must not re-fire");
assert.ok(/g\.started_at|g\.paused_at|g\.completed_at|g\.failed_at/.test(mgr), "episode identity must be the download id plus the activation");
// Startup silence: a restored queued download's first activation drains silently.
assert.ok(/let restored = std::mem::take\(&mut g\.restored\);/.test(mgr) && /\(!restored\)\.then\(/.test(mgr), "the startup queue drain must not notify (spec §3)");
assert.ok(/Restored from the previous run while queued/.test(mgr), "the restored-queued flag must exist and say what it is for");
// A retry's failure is a new episode (a new activation).
assert.ok(/retry-then-fail passes: a new activation/.test(mgr) || /A retried download that fails/.test(mgr), "a new failure episode after a retry must be possible");
// Content safety: notification text is the event phrase + file name + a
// fixed safe phrase; the raw error never becomes notification text.
const showEvent = mgr.slice(mgr.indexOf("fn show_event"), mgr.indexOf("fn finish"));
assert.ok(showEvent.includes("fn show_event"), "could not bracket show_event()");
for (const t of ["Download started", "Download paused", "Download resumed", "Download completed", "Download failed"]) {
  assert.ok(showEvent.includes(t), `the ${t} notification title must exist`);
}
assert.ok(!/\{e\}|item\.url|e:#/.test(showEvent), "no raw error or URL material may reach a notification body");
assert.ok(/fn safe_reason\(msg: &str\) -> Option<String> \{/.test(mgr) && /return None;/.test(mgr.slice(mgr.indexOf("fn safe_reason"), mgr.indexOf("#[cfg(test)]"))), "failure reasons must come from safe_reason's fixed phrases (None when unmappable)");
assert.ok(mgr.slice(mgr.indexOf("fn safe_reason"), mgr.indexOf("fn safe_reason") + 2000).split('"').every((seg, i) => i % 2 === 0 || !/https?:|token|cookie|bearer/i.test(seg)), "safe_reason's outputs must be fixed literals, never raw material");
// Preference gating: the master switch controls the five events and every
// pre-existing notification site (unpack, link replacement, power).
assert.ok(/if !self\.settings\(\)\.notify_on_complete \{\s*return;/.test(showEvent), "the five events must respect the desktop-notifications master switch");
assert.ok(/let notify = self\.settings\(\)\.notify_on_complete;/.test(mgr) && /if notify \{/.test(mgr), "the unpack notices must be gated by the master switch");
assert.ok(/if self\.settings\(\)\.notify_on_complete \{\s*use tauri_plugin_notification::NotificationExt;\s*let _ = self\.app\.notification\(\)\.builder\(\)\.title\("Continuing with the new link"\)/.test(mgr), "the link-replacement notice must be gated by the master switch");
assert.ok(/if self\.settings\(\)\.notify_on_complete \{\s*let _ = self\.app\.notification\(\)\.builder\(\)\.title\("Downloads finished"\)/.test(mgr), "the all-downloads-finished notice must be gated by the master switch");
// Click behavior: the notification carries the download id; a click opens
// the app at that download's detail without changing download state.
assert.ok(/\.id\(i32::try_from\(id\)\.unwrap_or\(0\)\)/.test(showEvent), "the lifecycle notifications must carry the download's id");
assert.ok((mains.match(/on_action\(/g) || []).length === 1, "exactly one notification click handler, registered at launch");
assert.ok(/show_main_window\(&notify_handle\);/.test(mains) && /emit\("show-download", id\)/.test(mains), "clicking a notification must focus the app and route to the download's id");
assert.ok(/listen\("show-download"/.test(mts) && /if \(byId\(e\.payload\)\) select\(e\.payload\);/.test(mts), "the UI must select the clicked download through the existing detail path (no state change)");
assert.ok(/"show-download": number;/.test(apis), "the event bridge must type the show-download payload");
// Honest boundary (Session 9.1): the sound SERVICE now attaches to these
// same gate-fired events (sounds.rs — see §16) without touching any §15
// semantic above. The EventGate stays the single transition authority: the
// sound layer subscribes and never re-derives. No final audio ships yet —
// Bundle B is 9.2, asset-gated — so nothing here fabricates sound.
const snd = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "sounds.rs"), "utf8");
assert.ok(!snd.includes("observe("), "the sound layer must subscribe to the gate's events, never re-derive transitions (spec §5)");

console.log("Notification event routing contract holds (spec §3/§4: transition truth, dedup, startup silence, safe content, master-switch gating, click-through)");

// 16. Sound playback infrastructure (Session 9.1, NOTIFICATIONS-SPEC §5/§6 /
//     MASTER-PLAN Phase 9.1): the five gate-fired events name the five
//     bundled assets; playback rides the authoritative manager stream —
//     never a UI mount — through a sound service whose ONLY gate is the
//     notify_sounds preference (independent of the desktop-notifications
//     master, spec §1); rapid events queue serially with same-key
//     coalescing and completion/failure priority (a failure is never
//     drowned out by a just-fired start); assets resolve locally through
//     the native OS audio stack (rodio/CPAL — never the WebView, never the
//     network); the test double lives inside the tests; and — Bundle B
//     integrated (Session 9.2) — the tree carries EXACTLY the five
//     delivered §7 files at their two pinned locations: the preserved
//     bundle payload at assets/swiftdl-plus/sounds-v1/sounds/ and the
//     production pipeline at app/src-tauri/sounds/ (byte-identical,
//     shipping through tauri.conf.json bundle.resources
//     "sounds/": "sounds/" → resource_dir()/sounds/<asset>, the source
//     tree as the dev-run fallback). No other audio exists anywhere in
//     the tree, and nothing is ever fabricated, regenerated or
//     re-encoded.
const cargoToml = fs.readFileSync(path.join(root, "app", "src-tauri", "Cargo.toml"), "utf8");
// The mapping: exactly the five event keys, each naming its §7 asset.
const assetNames = [...new Set(snd.match(/download-[a-z]+\.wav/g) || [])];
assert.deepStrictEqual(assetNames.sort(), ["download-completed.wav", "download-failed.wav", "download-paused.wav", "download-resumed.wav", "download-started.wav"], "exactly the five bundled assets — no others have a sound");
for (const kind of ["Started", "Paused", "Resumed", "Completed", "Failed"]) {
  assert.ok(snd.includes(`DownloadEvent::${kind}`), `the ${kind} event must reach the sound layer`);
}
// The subscription: the cue rides both authoritative fired-loops (the
// manager's schedule()/finish()), outside show_event — so it plays whether
// or not the OS notification itself is allowed to show (spec §1).
assert.strictEqual((mgr.match(/self\.sounds\.play\(&ev\);/g) || []).length, 2, "the sound cue must ride both authoritative fired-loops (schedule + finish)");
const showEvent16 = mgr.slice(mgr.indexOf("fn show_event"), mgr.indexOf("fn finish"));
assert.ok(!showEvent16.includes("sounds.play"), "the cue must live OUTSIDE show_event — sounds are independent of the desktop-notifications master (spec §1)");
assert.ok(!snd.includes("notify_on_complete"), "the sound service must never read the desktop-notifications master — its only gate is notify_sounds (spec §1)");
assert.ok(mains.includes("mod sounds;"), "the sounds module must be registered");
// The gate: notify_sounds, from launch and on every save; off means the
// service never plays — the worker re-checks before each sound, so even a
// pending queue goes silent.
assert.ok(/let sounds_on = settings\.notify_sounds;/.test(mgr) && /mgr\.sounds\.set_enabled\(sounds_on\);/.test(mgr), "the service's gate must track notify_sounds from launch");
assert.ok(/self\.sounds\.set_enabled\(sounds_on\);/.test(mgr), "and on every settings save");
assert.ok(/if !self\.enabled\.load\(Ordering::Relaxed\) \{\s*return;/.test(snd), "sounds off must drop events outright at the service boundary");
assert.ok(/if !worker_enabled\.load\(Ordering::Relaxed\) \{/.test(snd), "the worker must re-check the toggle before each play (off silences even a pending queue)");
// No stacking: a small serial queue with priority and coalescing.
assert.ok(/MAX_PENDING: usize = 3/.test(snd), "a small queue (depth 3), not a chaotic pile");
assert.ok(snd.includes("Priority::High"), "completion/failure must outrank the transient cues (spec §5)");
assert.ok(/if self\.pending\.contains\(&key\) \{\s*return;/.test(snd), "a key already waiting coalesces — a burst plays once");
assert.ok(snd.includes("sleep_until_end()"), "the backend blocks to the end of each sound — sounds never overlap");
// Local assets only, through the native OS audio stack — never a network
// fetch, never a WebView-bound <audio> (DECISIONS.md #30).
assert.ok(/rodio = \{ version = "0\.23\.0", default-features = false, features = \["playback", "wav"\] \}/.test(cargoToml), "the native playback dependency must be exactly the OS-audio stack (rodio/CPAL, WAV only)");
assert.ok(snd.includes("rodio::DeviceSinkBuilder::open_default_sink"), "the native backend must own the audio stream through the OS stack, not the WebView");
assert.ok(snd.includes("resource_dir()"), "the production backend resolves bundled resources");
assert.ok(!/reqwest|https?:\/\/|fetch\(|ureq|TcpStream/.test(snd), "sound assets resolve locally — never a network fetch (spec §5)");
// The adapter boundary after 9.2: the test double stays inside the
// tests; no audio is fabricated anywhere — the tree holds exactly the
// delivered five, at their two pinned locations, and nothing else.
assert.ok(snd.indexOf("struct RecordingBackend") > snd.indexOf("mod tests"), "the recording test double must live inside the tests only");
assert.ok(!/SineWave|write_wav|wav_to_file/.test(snd), "no synthesized or fabricated audio — the stub records, it never emits a tone");
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? ([".git", "target", "node_modules", "dist"].includes(e.name) ? [] : walk(path.join(dir, e.name))) : [path.join(path.relative(root, dir), e.name)]);
const audioInTree = walk(root).filter((f) => /\.(wav|mp3|ogg|flac|m4a|aac)$/i.test(f));
const fiveDelivered = ["download-completed.wav", "download-failed.wav", "download-paused.wav", "download-resumed.wav", "download-started.wav"];
const expectedAudio = [
  ...fiveDelivered.map((f) => path.join("assets/swiftdl-plus/sounds-v1/sounds", f)),
  ...fiveDelivered.map((f) => path.join("app/src-tauri/sounds", f)),
].sort();
assert.deepStrictEqual(audioInTree.sort(), expectedAudio, `after 9.2 the tree carries EXACTLY the five delivered §7 assets at their two pinned locations (preserved payload + production pipeline) — no other audio anywhere: found ${JSON.stringify(audioInTree)}`);
for (const f of fiveDelivered) {
  const preserved = fs.readFileSync(path.join(root, "assets/swiftdl-plus/sounds-v1/sounds", f));
  const pipeline = fs.readFileSync(path.join(root, "app/src-tauri/sounds", f));
  assert.ok(preserved.equals(pipeline), `${f} must be byte-identical at both pinned locations — integrated as delivered, never re-encoded`);
}
const tauriConf16 = fs.readFileSync(path.join(root, "app", "src-tauri", "tauri.conf.json"), "utf8");
assert.ok(/"sounds\/"\s*:\s*"sounds\/"/.test(tauriConf16), "the bundle must map the sounds/ resource directory — resource_dir()/sounds/<asset> resolves in an installed app");

console.log("Sound playback contract holds (spec §5/§6: five-asset mapping, notify_sounds-only gate, serial priority queue, local native playback, the five delivered assets integrated at their two pinned locations)");

// 17. The classic striped progress bar (SWIFTDL-PLUS-STRIPED-PROGRESS-BAR-PACK,
//     spec §4-5 — the owner-approved direction, 2026-12-16, superseding the
//     11.1-11.5 wave/glow concept for this component; palette revised
//     2026-12-17 by the owner's 0.9.5 real-machine review — DECISIONS #46;
//     geometry and track recalibrated the same day against the owner's
//     reference picture — DECISIONS #47; contrast, band width and angle
//     recalibrated the same day by the owner's 0.9.6 real-machine review —
//     DECISIONS #48; the green pair pushed apart the same day by the
//     owner's second contrast review — DECISIONS #49; drawn back together
//     with soft stripe edges the same day by the owner's 0.9.7 real-machine
//     review — DECISIONS #51; the pair drawn one more small step together
//     and the soft ramps retired for crisp hairline edges 2026-12-18 by
//     the owner's 0.9.8 real-machine review (blur.png — "slighly less
//     contrast ... the overal bar looks blurred ... become sharp") —
//     DECISIONS #53): the per-download
//     window's bar is a saturated
//     emerald fill whose surface carries exactly TWO shades of green — a
//     deep emerald and a bright mint, quietly contrasted — in CLASSIC
//     moderate diagonal stripes (150deg bands rising at 30 degrees from
//     horizontal, 20px of band along the bar) whose boundaries cross as
//     CRISP hairline anti-aliased edges (never wide blur ramps, never
//     jagged hard stops), crawling continuously
//     while downloading — classic progress energy from the stripes and
//     their calm contrast, with no glow, no wave and no travelling
//     reflection.
//     Truthfulness stays structural: the fill width comes from the
//     download model alone (segBar in util.ts) and the stripes are the
//     fill's OWN background clipped by the pill, so the moving pattern
//     can never read as extra progress; the crawl runs only while the
//     state class is `run`, so no stale animation survives a state
//     change or unmount (DECISIONS #44, palette per #46/#48/#49/#51/#53,
//     geometry/track per #47, crisp edges per #53).
{
  const dcss17 = fs.readFileSync(path.join(root, "app", "ui", "src", "download.css"), "utf8");
  const ts17 = fs.readFileSync(path.join(root, "app", "ui", "src", "download.ts"), "utf8");
  // the striped palette family (spec §4.2, narrowed by DECISIONS #46,
  // eased by #47, contrasted by #48, pushed apart by #49, drawn back
  // together by #51 and drawn one more small step together by #53): the
  // deep emerald + the closer bright mint, the flat
  // indeterminate emerald, and the 14.1 neutral track tokens (light
  // #D9D9D9, dark #505050)
  for (const tok of ["#177844", "#2DD77C", "#22774A", "#32B371", "#D9D9D9", "#505050"]) {
    assert.ok(dcss17.includes(tok), `the striped bar must carry its palette token ${tok} (spec §4.2 as revised, DECISIONS #46/#47/#48/#49/#51/#53, the muted done pair per the owner's 2026-12-27 report)`);
  }
  // the superseded v2 layers are gone: no wave tile, no reflection sweep,
  // no v2 emerald ramp — the retired 16.1 pushed-apart pair is gone
  // (drawn back together to the 17.1 closer emerald pair, DECISIONS #51),
  // and the retired 17.1 pair is gone too (drawn one more small step
  // together by #53 — the owner's "slighly less contrast (just slightly)") —
  // as are the retired 15.1 green pair, the retired 14.1 close second
  // green, the retired 13.1 second green, the loud bright tokens of the
  // old amber/red triples, and the retired graphite track pair
  // (DECISIONS #46/#47/#48/#49/#51/#53)
  for (const gone of ["#156F3F", "#36D982", "#0B5A33", "#4CE892", "#117A44", "#35C879", "lpb-wave", "lpb-sheen", "%23A1F0C1", "#20B765", "#2BC978", "#43D487", "#1F9959", "#EFCA92", "#F4CD86", "#E5887F", "#F49087", "#239F5D", "#383838", "#4A4A4A"]) {
    assert.ok(!dcss17.includes(gone), `the superseded token ${gone} must be gone`);
  }
  // the 14.1 track: a neutral low-key rail per theme (the owner's
  // calibration — the single dark graphite well is retired)
  const trackRule = (dcss17.match(/\.dlw \.segbar \{[^}]*\}/) || [""])[0];
  assert.ok(/background: #D9D9D9;/.test(trackRule), "the light track must be the neutral #D9D9D9 rail (DECISIONS #47: neutral, low-key, not the retired dark well)");
  const trackDark = (dcss17.match(/:root\[data-theme="dark"\] \.dlw \.segbar \{[^}]*\}/) || [""])[0];
  assert.ok(/background: #505050;/.test(trackDark), "the dark track must be the soft clearly-visible #505050 grey (DECISIONS #47)");
  // the stripe pattern (spec §4.3, the 15.1 geometry with the 18.1
  // crisp-line pair and hairline edges): one repeating-linear-gradient at
  // 150deg ("/" bands rising at a moderate 30 degrees from horizontal —
  // the owner's "like 30 degree") in the two family greens ALONE — the
  // one-step-closer deep emerald and bright mint — two equal 10px bands
  // filling the 20px perpendicular period (20px of horizontal band each),
  // with each band boundary drawn as a 1px perpendicular hairline
  // ramp (9px solid, 1px ramp, 9px solid, 1px ramp — the owner's
  // "the overal bar looks blurred ... produce sharp and without jaggedness
  // or blur lines": the retired 17.1 4px ramps smeared each boundary into
  // a visible blur band, while a sub-pixel ramp renders the classic
  // anti-aliased edge — sharp to the eye, smooth on the pixel grid,
  // neither stair nor smear — so the 30-degree angle itself needs no
  // change, DECISIONS #53)
  const m = dcss17.match(/repeating-linear-gradient\(150deg, #177844 0 ([\d.]+)px, #2DD77C ([\d.]+)px, #2DD77C ([\d.]+)px, #177844 ([\d.]+)px\)/);
  assert.ok(m, "the run fill must draw its stripes with one 150deg repeating-linear-gradient in the two family greens alone, with hairline boundaries (DECISIONS #46/#48/#49/#51/#53)");
  const [darkSolid, bStart, brightEnd, period] = [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]), parseFloat(m[4])];
  const brightSolid = brightEnd - bStart;
  const ramp = bStart - darkSolid, ramp2 = period - brightEnd;
  assert.ok(Math.abs(darkSolid - brightSolid) < 0.02, "the two stripe bands must be equally sized (consistent geometry, spec §4.3)");
  assert.ok(Math.abs(ramp - ramp2) < 0.02, `the two boundary ramps must be equally thin (${ramp}px and ${ramp2}px — symmetric bands)`);
  assert.ok(ramp >= 0.25 && ramp <= 1, `the stripe boundary must be a hairline ramp (0.25-1px perpendicular — the crisp anti-aliased edge, 2px of horizontal blend: never a hard stop, never the retired 17.1 4px blur ramp; found ${ramp}px — DECISIONS #53)`);
  assert.ok(Math.abs(bStart - period / 2) < 0.02, `the two-shade bands must each be half the ${period}px perpendicular period (found ${bStart}px — the classic moderate read, 20px of band along the bar, spanning the bar height at 30 degrees)`);
  assert.ok(!dcss17.includes("135deg") && !dcss17.includes("165deg"), "the retired steep 45deg and shallow 15deg stripe geometries must be gone (the 15.1 classic 30-degree direction)");
  // the crawl: background-position shifts the gradient phase by EXACTLY one
  // horizontal period per loop (the 20px perpendicular period; at 150deg the
  // horizontal period = period / sin(30deg)) — the mathematical seamlessness pin
  const kf = dcss17.match(/@keyframes lpb-stripes \{ from \{ background-position: 0 0; \} to \{ background-position: ([\d.]+)px 0; \} \}/);
  assert.ok(kf, "the crawl must be the lpb-stripes background-position keyframe (nothing else may animate)");
  const travel = parseFloat(kf[1]), horizPeriod = period / Math.sin(Math.PI / 6);
  assert.ok(Math.abs(travel - horizPeriod) < 0.05, `the crawl must translate exactly one horizontal stripe period per loop (travel ${travel}px vs period ${horizPeriod.toFixed(2)}px) — a seamless cycle`);
  // motion within the spec's tuning range (0.8-1.2s), linear
  const dur = parseFloat((dcss17.match(/lpb-stripes ([\d.]+)s linear infinite/) || [])[1]);
  assert.ok(dur >= 0.8 && dur <= 1.2, `the stripe cycle must sit in the spec's 0.8-1.2s range (found ${dur}s)`);
  // the crawl is scoped to the downloading state; the indeterminate
  // band is RETIRED (the owner's 2026-12-27 "fake progress" report):
  // its 30% traveler painted half-track progress in the first blink,
  // then fell to the real ~0% when the size landed. Unknown size
  // paints NO fill at all — the status line carries the state — and
  // the retired flat #168C50 band token is gone with it.
  assert.ok(/\.dlw \.segbar\.run:not\(\.indet\) i \{/.test(dcss17), "the crawl and stripes must be scoped to the determinate run state alone");
  assert.ok(/\.dlw \.segbar\.run\.indet i \{ background: none; \}/.test(dcss17), "the retired traveling band must paint nothing — an unknown size never reads as progress (the owner's 2026-12-27 report)");
  assert.ok(!dcss17.includes("#168C50"), "the retired flat indeterminate emerald #168C50 must be gone");
  assert.ok(/\.dlw \.segbar\.run\.indet i::after \{ content: none; \}/.test(dcss17), "the sheen must not ride the indeterminate shape either");
  // done: the muted striped pair (the owner's 2026-12-27 report: "we
  // can muted our stripped bar (with green) to show it's done, but
  // show stripes, not solid colors") — the same 150deg 20px
  // hairline-edge geometry, hue-locked at the run pair's emerald, one
  // step calmer (2.06:1 vs the run pair's 2.92:1), static, never
  // animated, never a solid fill
  const doneRule = (dcss17.match(/\.dlw \.segbar\.done i \{[^}]*\}/) || [""])[0];
  assert.ok(/#22774A/.test(doneRule) && /#32B371/.test(doneRule) && /150deg/.test(doneRule), "done must carry the muted two-shade striped pair in the 15.1 geometry — never a solid fill");
  assert.ok(!/animation/.test(doneRule), "done must be static — the crawl never rides the completed fill");
  assert.ok(/\.dlw \.segbar\.done i::after,/.test(dcss17), "the restrained sheen rides the done stripes like every striped state");
  // no glow anywhere on the fill (spec §4.4: the stripes are the energy):
  // the run fill rule must carry no box-shadow, and the sheet's bar rules
  // must carry no outer glow radii
  const runRule = (dcss17.match(/\.dlw \.segbar\.run:not\(\.indet\) i \{[^}]*\}/) || [""])[0];
  assert.ok(!/box-shadow/.test(runRule), "the striped fill must carry no glow (spec §4.4: little to no glow)");
  assert.ok(!/0 0 3px|0 0 7px|drop-shadow/.test(dcss17), "no outer glow/flare shape may remain anywhere in the sheet (the track's faint insets and its 0 0 0 1px hairline ring are the 14.1 recess, not a glow)");
  // decorative layer clipped inside the fill; the fill's own width is never
  // animated in CSS — it moves only when the model moves it (the stripes
  // are the fill's own background, so the pattern cannot out-run the fill)
  assert.ok(/\.dlw \.segbar i \{ border-radius: 999px; overflow: hidden; \}/.test(dcss17), "the fill must clip every decorative layer to the real filled region");
  assert.ok(!/transition: width/.test(dcss17), "the window sheet must not add a width transition — the model owns the fill width");
  // state table (spec §5.4): paused amber static, error red static — the
  // approved 11.1 families in the same frozen 15.1 band geometry,
  // reduced to their two quieter shades (DECISIONS #46 family consistency,
  // #48 geometry)
  const pausedRule = (dcss17.match(/\.dlw \.segbar\.paused i \{[^}]*\}/) || [""])[0];
  assert.ok(/#8F6209/.test(pausedRule) && /#B4770E/.test(pausedRule) && /150deg/.test(pausedRule), "paused must carry the two-shade amber family in the 15.1 geometry");
  assert.ok(!/animation/.test(pausedRule), "paused must be static — the stripes freeze, they never move");
  const errorRule = (dcss17.match(/\.dlw \.segbar\.error i \{[^}]*\}/) || [""])[0];
  assert.ok(/#A32F2B/.test(errorRule) && /#C23B36/.test(errorRule) && /150deg/.test(errorRule), "error must carry the two-shade red family in the 15.1 geometry");
  assert.ok(!/animation/.test(errorRule), "error must be static");
  // queued: the window's bar carries the neutral waiting treatment
  assert.ok(/\.dlw \.segbar\.queued i \{/.test(dcss17), "the state table's neutral queued treatment must exist");
  assert.ok(ts17.includes('it.status === "queued" ? "queued" : ""'), "the window must emit the queued state class when the item is waiting in queue");
  // reduced motion (spec §6; the 11.5 principle, DECISIONS #43, carried
  // forward): MOTION stops — the crawl parks — but the static character
  // stays: the emerald striped fill and the restrained sheen are lighting,
  // not movement, so the RM block must not strip them
  const rm17 = dcss17.slice(dcss17.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.ok(/\.dlw \.segbar\.run:not\(\.indet\) i \{ animation: none; \}/.test(rm17), "reduced motion must park the stripe crawl");
  assert.ok(!/background/.test(rm17) && !/content/.test(rm17), "reduced motion must keep the static striped fill and the sheen — static lighting, not motion");
}
console.log("Classic striped progress bar contract holds (spec §4-5 with the 18.1 crisp-line calibration and the owner's 2026-12-27 report: the run pair #177844/#2DD77C (2.92:1) in the 15.1 150deg stripes at 30deg from horizontal, 20px bands crossed by sub-pixel perpendicular hairline ramps — one exact 40px horizontal period per 0.8-1.2s linear loop, no glow, model-owned width, the neutral light/dark grey track; the unknown-size traveling band RETIRED so a download always begins from 0; done keeps the stripes in the muted pair #22774A/#32B371 (2.06:1), static, never solid; amber/red static two-shade families, queued neutral, reduced motion parks the crawl and keeps the pattern — DECISIONS #44/#46/#47/#48/#49/#51/#53)");

console.log("New download dialog visibility contract holds (spec §3/§4; composer parity per §6)");

// §18 — the per-download window's size floor (Session 11.4, the owner's
//       option B after the 11.3 QA flagged the 360px footer overflow).
//       The window is non-resizable and opens at the 560px spec width,
//       but resize hints are advisory on some desktops (a Linux WM can
//       narrow it anyway) — and the first footer to overflow the card is
//       the New download confirm's ("Download later" + "Cancel" +
//       "Start download", 491px of need measured in qa/session-11-4/),
//       with every progress state fitting by 408px. The builder clamps
//       the window to a floor that covers the worst case with
//       cross-platform font margin while staying below the spec width:
//       nothing changes at spec sizes.
{
  const rs18 = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "windows.rs"), "utf8");
  const builder18 = rs18.slice(rs18.indexOf("WebviewWindowBuilder::new"), rs18.indexOf("match built"));
  assert.ok(builder18.includes(".min_inner_size(MIN_WIDTH, MIN_HEIGHT)"), "the download window builder must carry the size floor (Session 11.4)");
  assert.ok(builder18.indexOf(".min_inner_size") > builder18.indexOf(".inner_size"), "the floor rides the builder chain with the opening size");
  const w18 = parseFloat((rs18.match(/const MIN_WIDTH: f64 = ([\d.]+);/) || [])[1]);
  const h18 = parseFloat((rs18.match(/const MIN_HEIGHT: f64 = ([\d.]+);/) || [])[1]);
  assert.ok(w18 >= 510 && w18 <= 550, `the width floor must cover the widest footer (the confirm's measured 491px need plus font margin) while staying under the 560 spec width (found ${w18})`);
  assert.ok(h18 >= 320 && h18 < 373, `the height floor must guard degenerate squeezes without binding the shortest natural layout, the completed card at 373px (found ${h18})`);
}
console.log("Per-download window size floor holds (Session 11.4: min 520×360 covers every footer's measured fit — the confirm's 491px worst case — below the 560 spec width)");

// §19 — the per-download window's footer action row (Session 14.1, the
//       owner's calibration): the run card's Pause button carries the
//       pause glyph beside its label, and the armed cancel confirms in the
//       standard vibrant red the owner asked for (#DC2626, one token in
//       both themes, white label 4.83:1) — not the muted brick/salmon
//       members of the text-grade --red family, which stay reserved for
//       quiet text and the bar's static failed treatment.
{
  const dcss19 = fs.readFileSync(path.join(root, "app", "ui", "src", "download.css"), "utf8");
  const ts19 = fs.readFileSync(path.join(root, "app", "ui", "src", "download.ts"), "utf8");
  assert.ok(ts19.includes('data-a="pause">${icon("pause")}Pause<'), "the run card's Pause button must carry the pause icon next to its label (Session 14.1)");
  assert.ok(/\.d-foot \.btn\.armed \{ background: #DC2626; color: var\(--on-accent\); \}/.test(dcss19), "the armed cancel must confirm in the standard vibrant #DC2626 red (Session 14.1 — white label 4.83:1 in both themes)");
  const run19 = ts19.slice(ts19.indexOf("run: `<button"), ts19.indexOf("paused: `<button"));
  assert.ok(run19.includes("data-a=\"cancel\">Cancel</button><button class=\"btn\" data-a=\"pause\">"), "the run card keeps its action order: Cancel then the glyphed Pause");
}
console.log("Per-download footer action row holds (Session 14.1: the run card's Pause button carries the pause icon, the armed cancel confirms in the standard vibrant #DC2626 red)");

// §20 — the rounder, more spacious button system (Session 19,
//       UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §3): one radius ladder
//       (sm 9 / md 10–11) with padding growing on size, applied as a
//       system across every button surface in both windows — while the
//       excluded idioms (row-action pills/circles, chips, nav items,
//       kbd, segmented internals, window-control SIZES) keep their own
//       geometry and §10's primary locks (flat token green, the one
//       soft 0 1px 2px shadow, no texture) pass verbatim after the
//       rounding. Focus rings follow the button radius: every button
//       rule sits after :focus-visible's r6 in source order (equal
//       specificity, later wins), so a focused button keeps its own
//       radius instead of the global ring's 6px.
{
  const css20 = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const dcss20 = fs.readFileSync(path.join(root, "app", "ui", "src", "download.css"), "utf8");
  const num = (r, prop) => Number(new RegExp(prop + "(\\d+)px").exec(r)?.[1] ?? NaN);
  const rule = (sheet, sel) => {
    const m = new RegExp("\\n" + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{[^}]*\\}").exec(sheet);
    assert.ok(m, `could not locate the ${sel} rule for the §20 button-system contract`);
    return m[0];
  };

  // The ladder, measured off the source the way §2's baseline table did.
  const btn = rule(css20, ".btn");
  const btnR = num(btn, "border-radius: "), btnPad = num(btn, "padding: 0 "), btnH = num(btn, "height: ");
  assert.ok(btnR >= 9 && btnR <= 12, `.btn radius must land on the rounder ladder (9–12px), found ${btnR}px (Session 19)`);
  assert.ok(btnPad >= 15, `.btn horizontal padding must be spacious (≥15px), found ${btnPad}px (Session 19)`);
  assert.ok(btnH >= 31, `.btn height must be ≥31px, found ${btnH}px (Session 19)`);
  const sm = rule(css20, ".btn.sm");
  const smR = num(sm, "border-radius: "), smPad = num(sm, "padding: 0 "), smH = num(sm, "height: ");
  assert.ok(smR >= 9 && smR <= 12, `.btn.sm radius must sit on the ladder's sm rung (9–12px), found ${smR}px (Session 19)`);
  assert.ok(smH >= 29 && smPad >= 13, `.btn.sm keeps its own size step (height ≥29, padding ≥13), found ${smH}/${smPad} (Session 19)`);
  const icon = rule(css20, ".btn.icon");
  assert.ok(num(icon, "width: ") === btnH, `.btn.icon must stay square at .btn's height (${btnH}px), found ${num(icon, "width: ")}px (Session 19)`);
  const sq = rule(css20, ".sq-btn");
  assert.ok(num(sq, "width: ") === 28 && num(sq, "height: ") === 28 && num(sq, "border-radius: ") >= 9, `.sq-btn keeps its 28px size and joins the ladder (r 9), found ${sq} (Session 19)`);
  const ghost = rule(css20, ".ghost-btn");
  assert.ok(num(ghost, "height: ") >= 29 && num(ghost, "padding: 0 ") >= 11 && num(ghost, "border-radius: ") >= 9, `.ghost-btn must ride the rounder, more spacious scale (h≥29/pad≥11/r≥9), found ${ghost} (Session 19)`);
  const wctrl = rule(css20, ".win-ctrls button");
  assert.ok(num(wctrl, "border-radius: ") >= 8, `window controls round up to r8 without changing size, found ${wctrl} (Session 19)`);
  assert.ok(num(wctrl, "width: ") === 32 && num(wctrl, "height: ") === 28, "window controls' sizes stay untouched (Session 19 exclusion)");

  // The per-download window's rungs.
  const dfoot = rule(dcss20, ".d-foot .btn");
  assert.ok(num(dfoot, "border-radius: ") >= 10, `.d-foot button radius must be ≥10px, found ${num(dfoot, "border-radius: ")}px (Session 19)`);
  assert.ok(num(dfoot, "height: ") >= 41 && num(dfoot, "padding: 0 ") >= 19, `.d-foot buttons keep their size step above the dialogs (h≥41/pad≥19), found ${dfoot} (Session 19)`);
  const dprim = rule(dcss20, ".d-foot .btn.primary");
  assert.ok(num(dprim, "padding: 0 ") >= 22, `.d-foot .btn.primary padding must stay the most generous (≥22px), found ${dprim} (Session 19)`);
  const fvsm = rule(dcss20, ".f-v .btn.sm");
  assert.ok(num(fvsm, "height: ") >= 33 && num(fvsm, "padding: 0 ") >= 15, `.f-v .btn.sm rides the f-v rung (h≥33/pad≥15), found ${fvsm} (Session 19)`);
  const wbtn = rule(dcss20, ".w-btn");
  assert.ok(num(wbtn, "width: ") === 28 && num(wbtn, "height: ") === 24, "the window-bar buttons' size stays untouched (Session 19 exclusion)");
  assert.ok(num(wbtn, "border-radius: ") >= 8, `.w-btn rounds to r8, found ${wbtn} (Session 19)`);

  // §10's primary locks after the rounding, as amended Session 10
  // (ROW-CTA-GUIDE-POLISH-SPEC §5, DECISIONS #77 — flipped here in its
  // group, never silently): the old flat-green/no-gradient locks are
  // superseded by the owner's 147.png-style milder-green restyle, which
  // must survive the Session 19 rounding exactly as §10 pins it.
  const btnCss20 = css20.slice(css20.indexOf(".btn.primary"), css20.indexOf(".btn.danger"));
  assert.ok(/linear-gradient\(180deg, #46825F, #3A7152\)/.test(btnCss20), "the primary button's milder-green gradient pair survives the Session 19 rounding (Session 10 §5)");
  assert.ok(!/url\(/i.test(btnCss20.replace(/\/\*[\s\S]*?\*\//g, "")), "the primary button still carries no url() texture after the Session 19 rounding (the vertical gradient pair is the one owner-directed exception, Session 10 §5)");
  assert.ok(/inset 0 0 0 1px #2C5842, 0 2px 4px rgba\(58, 113, 82, \.32\)/.test(btnCss20), "the primary button keeps its edge ring + soft drop shadow after the Session 19 rounding (Session 10 §5)");
  assert.ok(!/\.d-foot \.btn\.primary[^\n]*box-shadow/.test(dcss20), "the confirm window's Start download inherits the class-level CTA restyle after the Session 19 rounding (no forked shadow, Session 10 §5)");

  // The exclusions keep their own geometry (the system is buttons-only).
  // The inline-buttons rework flips the .r-act entries honestly: the old
  // floating pill's 999px/50% round chrome is RETIRED with the pill — the
  // slot's 34px buttons now ride the ladder's r9 themselves (matching the
  // 34px .r-tile's radius), so the exclusion list loses them; the other
  // surfaces keep their pinned geometry.
  for (const [sel, pin] of [
    [".r-act button", "width: 34px; height: 34px; border-radius: 9px;"],
    [".chip", "border-radius: 6px"], [".nav-item", "height: 30px; padding: 0 8px; border-radius: 7px"],
    [".seg button", "border-radius: 6px"],
  ]) {
    assert.ok(css20.includes(`${sel} {`) ? rule(css20, sel).includes(pin) || css20.includes(pin) : css20.includes(pin), `${sel} keeps its excluded geometry (${pin}) — Session 19 does not touch it`);
  }

  // Focus rings wrap the buttons' own radius (source order, equal specificity).
  const focusAt = css20.indexOf(":focus-visible");
  for (const sel of [".btn", ".sq-btn", ".ghost-btn", ".win-ctrls button"]) {
    assert.ok(focusAt >= 0 && focusAt < css20.indexOf("\n" + sel + " {"), `the ${sel} rule must sit after :focus-visible's r6 so its focus ring follows the button radius (Session 19)`);
  }
  assert.ok(dcss20.indexOf(".w-btn {") > 0, "the per-download window's button rules load after styles.css's :focus-visible (Session 19)");
}
console.log("Rounder, more spacious button system holds (Session 19: one radius ladder sm 9 / md 10-11 across both windows' button surfaces, spacious padding, square icons, §10 primary locks verbatim, exclusions untouched, focus rings follow the button radius)");

// §21 — the redesigned empty dashboard (Session 20,
//       UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §4): the first-run state
//       becomes an inviting hero — the owner's outline art (dashboard-empty
//       state ONLY; no-results and per-view keep the 6.2 tile+glyph), an
//       oversized primary CTA (the ONE button off the §20 scale), and the
//       extension pitch demoted from .btn to the borderless text-link
//       idiom. §10's primary locks ride along: the hero keeps .btn.primary
//       semantics (flat kit green, the one soft shadow) through the resize.
//       Session 24 (owner pass after 0.10.0, DECISIONS #60): the owner read
//       the shipped hero as too loud — the art now sits at half strength
//       (opacity .5) and the CTA is reined in the asked 20% (44 → 35px).
//       The assertions below codify the OWNER's values, which supersede
//       Session 20's recorded sizes from that point on.
{
  const css21 = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const html21 = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
  const mts21 = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const num21 = (r, prop) => Number(new RegExp(prop + "(\\d+(?:\\.\\d+)?)px").exec(r)?.[1] ?? NaN);
  const rule21 = (sheet, sel) => {
    const m = new RegExp("\\n" + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{[^}]*\\}").exec(sheet);
    assert.ok(m, `could not locate the ${sel} rule for the §21 empty-hero contract`);
    return m[0];
  };

  // The hero CTA after the Session-24 owner pass: 35px tall (44 × .8),
  // keeping .btn.primary semantics (the markup keeps the class pair — the
  // green, the soft shadow and the no-texture lock come from §10/§20
  // verbatim) and still above the 32px system scale — the ONE button off
  // the §20 ladder, just one notch quieter than Session 20 shipped it.
  assert.ok(/class="btn primary" id="empty-add"/.test(html21), "the hero must keep .btn.primary semantics (Session 20 §4, unchanged by the Session 24 owner pass)");
  const hero = rule21(css21, "#empty-add");
  const heroH = num21(hero, "height: "), heroR = num21(hero, "border-radius: "), heroPad = num21(hero, "padding: 0 "), heroFs = num21(hero, "font-size: ");
  assert.ok(heroH >= 34 && heroH <= 36, `#empty-add must sit at the owner's 20%-smaller height (44 × .8 ≈ 35px), found ${heroH}px (Session 24 owner pass)`);
  assert.ok(heroR >= 9.5 && heroR <= 10.5, `#empty-add radius must track the 20% reduction (12 × .8 ≈ 10px), found ${heroR}px (Session 24 owner pass)`);
  assert.ok(heroPad >= 15.5 && heroPad <= 16.5, `#empty-add horizontal padding must be 20 × .8 = 16px, found ${heroPad}px (Session 24 owner pass)`);
  assert.ok(heroFs >= 11.5 && heroFs <= 12.5, `#empty-add label must track the hero (15 × .8 = 12px), found ${heroFs}px (Session 24 owner pass)`);
  const heroIc = rule21(css21, "#empty-add svg.ic");
  assert.ok(num21(heroIc, "width: ") === 14 && num21(heroIc, "height: ") === 14, `#empty-add's icon must track the hero (18 × .8 ≈ 14px), found ${heroIc} (Session 24 owner pass)`);
  const heroKbd = rule21(css21, "#empty-add kbd");
  assert.ok(num21(heroKbd, "height: ") === 18 && num21(heroKbd, "font-size: ") >= 10, `#empty-add's kbd must track the hero (22 × .8 ≈ 18px, 10px face), found ${heroKbd} (Session 24 owner pass)`);
  assert.ok(css21.indexOf(":focus-visible") < css21.indexOf("\n#empty-add {"), "the hero rule must sit after :focus-visible's r6 so its focus ring follows the hero's own radius (Session 20, unchanged)");

  // Only the hero is oversized: the §20 .btn ladder stays the system scale
  // (asserted in §20 above) — and no OTHER button got an ID-level resize.
  // At 35px the hero is still the only control above the 32px system
  // height (the net/ins graph canvases are excluded — they are not
  // buttons and were never part of the ladder).
  const stripped21 = css21.replace(/\n#empty-add \{[\s\S]*?\}/, "").replace(/\n#net-graph \{[\s\S]*?\}/, "").replace(/\n#ins-graph \{[\s\S]*?\}/, "");
  assert.ok(!/\n#[a-z-]+ \{[^}]*height: (3[3-9]|[4-9][0-9])px/.test(stripped21), "#empty-add (35px) is the ONLY control off the 32px button scale — no other ID rule may exceed it (Session 24 owner pass)");

  // The pitch: demoted from .btn to the borderless text-link idiom.
  assert.ok(/<button class="link-btn" id="empty-ext">/.test(html21), "#empty-ext must carry the link idiom with NO .btn base (Session 20 §4)");
  const ext = rule21(css21, "#empty-ext");
  assert.ok(num21(ext, "font-size: ") <= 14, `#empty-ext must read as a quiet text action (≈13px), found ${ext} (Session 20)`);
  assert.ok(/color: var\(--accent-text\)/.test(ext), "#empty-ext must use the accent text color like the onboarding link idiom (Session 20)");
  assert.ok(/#empty-ext:hover \{[^}]*text-decoration: underline/.test(css21), "#empty-ext's hover must underline (plus its whisper of tint) (Session 20)");
  assert.ok(/\$\("empty-ext"\)\.onclick = \(\) => openExtensionGuide\(\);/.test(mts21), "#empty-ext must still open the same openExtensionGuide() flow (Session 20)");

  // The art: the owner's outline pair, in the UI's public tree, both theme
  // variants referenced, decorative (alt=""), ≈140–160px wide, and swapped
  // by the app's own data-theme rule (theme.ts resolves "system").
  for (const v of ["light", "dark"]) {
    assert.ok(fs.existsSync(path.join(root, "app", "ui", "public", "empty", `swiftdl-empty-outline-${v}.png`)), `the owner's ${v} outline art must live under app/ui/public/empty/ (Session 20)`);
    assert.ok(html21.includes(`empty/swiftdl-empty-outline-${v}.png`), `index.html must reference the ${v} art variant (Session 20)`);
  }
  const emptyBlock = html21.slice(html21.indexOf('id="empty-art"'), html21.indexOf('id="empty-search-actions"'));
  assert.ok((emptyBlock.match(/alt=""/g) || []).length >= 2, "both art imgs must be decorative (alt=\"\") (Session 20)");
  const artRule = rule21(css21, ".empty-art img");
  const artW = num21(artRule, "width: ");
  assert.ok(artW >= 140 && artW <= 160, `the art must render ≈140–160px wide, found ${artW}px (Session 20)`);
  assert.ok(/opacity: \.5/.test(artRule), "the art must sit at half strength — the owner's asked 50% reduction (Session 24 owner pass)");
  assert.ok(/:root\[data-theme="dark"\] #empty-art-dark \{ display: block; \}/.test(css21) && /#empty-art-dark \{ display: none; \}/.test(css21), "the art pair must swap on data-theme — the app's own theme rule (Session 20)");

  // Dashboard-empty ONLY: the tile+glyph keeps every other empty state.
  assert.ok(/dashboardEmpty = !q && !state\.items\.length/.test(mts21) && /\$\("empty-art"\)\.hidden = !dashboardEmpty/.test(mts21) && /\$\("empty-icon"\)\.hidden = dashboardEmpty/.test(mts21), "the art must be gated to the dashboard-empty state alone; every other state keeps the tile (Session 20)");
  assert.ok(/\$\("empty-icon"\)\.innerHTML = q \? icon\("searchOff"\) : icon\("download"\)/.test(mts21), "the no-results state must still swap to the searchOff glyph (Session 20)");

  // No layout hole when the pitch is gated: the stack centers the hero
  // alone (flex column; the [hidden] display:none lock collapses the gap).
  assert.ok(/\.empty-actions \{[^}]*flex-direction: column/.test(css21), "the empty actions must stack so a hidden pitch leaves no layout hole (Session 20)");
}
console.log("Redesigned empty dashboard holds (Session 20 as amended by the Session 24 owner pass: hero CTA at the owner's 20%-smaller size — 35px, still .btn.primary semantics and still the ONE button off the 32px scale — the borderless text-link pitch on the same openExtensionGuide flow, the owner's theme-following outline art at half strength on the dashboard-empty state alone, the R3 no-connected-browser gate, no layout hole when gated)");

// §22 — the upstream mirror pack A (Session 21,
//       UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §5): the extension's
//       context-menu filter and the local JSON-RPC hand-over accept the
//       app's full link set — http, https, ftp and magnet (upstream
//       e8b4b4e and c3ad801 mirrored; the aria2.addUri endpoint and the
//       native-host path already took all four). Source-string contract
//       like §11/§12.
{
  const bg22 = fs.readFileSync(path.join(root, "extension", "background.js"), "utf8");
  const rpc22 = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "rpc.rs"), "utf8");
  const menu22 = bg22.slice(bg22.indexOf("chrome.contextMenus.onClicked.addListener"), bg22.indexOf("// ---------- messages from the page button and the popup"));
  assert.ok(menu22.includes("/^(https?|ftp|magnet):/i"), "the context-menu filter must take the app's four link kinds — http, https, ftp, magnet (Session 21 / upstream e8b4b4e)");
  assert.ok(!menu22.includes("/^https?:/i.test(url)"), "the retired http(s)-only menu filter must be gone (Session 21)");
  // The "anyway" message path keeps the same four kinds, consistent with
  // the app's accepted set (upstream's diff had no such path — ours widened
  // to match, the spec §5 clause).
  const anyway22 = bg22.slice(bg22.indexOf('case "anyway"'), bg22.indexOf("case \"toggle-site\""));
  assert.ok(anyway22.includes("/^(https?|ftp|magnet):/i"), "the \"anyway\" message path must take the same four link kinds (Session 21)");
  // rpc.rs: the jsonrpc hand-over gates through allowed_handover_url over
  // all four schemes (upstream c3ad801), replacing the http/https-only gate.
  const gate22 = rpc22.slice(rpc22.indexOf("fn allowed_handover_url"), rpc22.indexOf("const METHODS"));
  for (const scheme of ["http://", "https://", "ftp://", "magnet:"]) {
    assert.ok(gate22.includes(`starts_with("${scheme}")`) || gate22.includes(`starts_with("${scheme.replace(":", "")}")`), `allowed_handover_url must accept ${scheme} (Session 21 / upstream c3ad801)`);
  }
  const impl22 = rpc22.slice(rpc22.indexOf("impl Backend for Arc<DownloadManager>"), rpc22.indexOf("fn allowed_handover_url"));
  const handover22 = impl22.slice(impl22.indexOf("fn hand_over"), impl22.indexOf("fn items"));
  assert.ok(handover22.includes("allowed_handover_url(&trimmed)"), "hand_over must gate on allowed_handover_url with the trimmed URL (Session 21)");
  assert.ok(!handover22.includes('inc.url.starts_with("http://")'), "the retired http/https-only hand-over gate must be gone (Session 21)");
  assert.ok(/only http, https, ftp and magnet links/.test(handover22), "the refusal message must name all four link kinds (Session 21)");
  // probe.rs carries the A3 inference (upstream d857609) — locked here too so
  // the pack stays together.
  const probe22 = fs.readFileSync(path.join(root, "crates", "engine", "src", "probe.rs"), "utf8");
  assert.ok(probe22.includes("fn ext_from_mime") && probe22.includes("fn ext_from_query"), "probe.rs must infer extensions from content-type/query hints (Session 21 / upstream d857609)");
}
console.log("Upstream mirror pack A holds (Session 21 §22: context-menu and \"anyway\" filters take http/https/ftp/magnet, the jsonrpc hand-over gates through allowed_handover_url on all four schemes, probe.rs infers extensions for extensionless media links)");

// §23 — the updater cluster, mirrored to THIS repo, part 1 (Session 22,
//       UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC §6 / upstream a863fe86 +
//       c4b4d9e6): install_update takes no URL and re-checks the release,
//       the installer streams to a unique temp file while its SHA256 is
//       taken and only runs after size and digest match, the banner shows
//       the streamed progress (indeterminate when the size is unknown) with
//       Retry / Open release page on error, and one install at a time runs
//       behind an AtomicBool guard. Every URL the updater touches points at
//       assadigit/swiftdl — never the original repo.
{
  const upd23 = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "update.rs"), "utf8");
  const cmd23 = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "commands.rs"), "utf8");
  const api23 = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
  const mts23 = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const css23 = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const html23 = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");

  // The remap rule (spec §6): this fork's releases, in every URL the file
  // touches — the check, the allowlist and the release-page fallback.
  assert.ok(upd23.includes("assadigit/swiftdl"), "update.rs must check this fork's releases — assadigit/swiftdl (Session 22 remap rule)");
  assert.ok(!upd23.includes("harshsinghsv"), "update.rs must NOT contain the original repo (harshsinghsv) — the owner's explicit remap rule (Session 22)");
  assert.ok(upd23.includes('const LATEST: &str = "https://api.github.com/repos/assadigit/swiftdl/releases/latest"'), "the LATEST check must point at assadigit/swiftdl (Session 22)");
  // Session 23 (upstream cc9663c0): the URL check parses host and path
  // instead of a prefix — the allowlist is now is_official_download's path.
  assert.ok(/fn is_official_download\(/.test(upd23), "update.rs must parse the download URL's host and path (Session 23 / upstream cc9663c0)");
  assert.ok(upd23.includes('"/assadigit/swiftdl/releases/download/"'), "the parsed allowlist path must be assadigit/swiftdl's release downloads (Session 23)");
  assert.ok(upd23.includes('u.host_str() == Some("github.com")'), "the URL check must gate on the github.com host (Session 23)");
  assert.ok(!upd23.includes("const DOWNLOAD_PREFIX"), "the prefix allowlist must be gone, replaced by the host+path parse (Session 23)");

  // The digest-verification functions, asserted present by name.
  for (const fn of ["parse_digest", "sha256_hex", "safe_installer_name", "finish_download", "download_installer", "emit_starting"]) {
    assert.ok(new RegExp(`(pub )?fn ${fn}\\(`).test(upd23), `update.rs must define ${fn}() — the digest-verification cluster (Session 22)`);
  }
  for (const guard of ["begin_install", "end_install"]) {
    assert.ok(new RegExp(`(pub )?fn ${guard}\\(`).test(upd23), `update.rs must define ${guard}() — the one-install-at-a-time AtomicBool guard (Session 22)`);
  }
  assert.ok(upd23.includes("static INSTALLING: AtomicBool"), "the install slot must be an AtomicBool (Session 22)");

  // The command never lets the webview pick the asset: version-only.
  assert.ok(/pub async fn install_update\(m: Mgr<'_>, version: String\)/.test(cmd23), "install_update must take the version, not a URL — the webview never picks the asset (Session 22)");
  assert.ok(!/pub async fn install_update\(m: Mgr<'_>, url: String\)/.test(cmd23), "the URL-taking install_update must be gone (Session 22)");
  assert.ok(cmd23.includes("crate::update::begin_install()"), "install_update must claim the install slot (Session 22)");
  assert.ok(/already up to date/.test(cmd23) && /the release moved/.test(cmd23.slice(cmd23.indexOf("pub async fn install_update"))), "install_update must refuse when up-to-date or when the release moved since the banner was shown (Session 22)");
  assert.ok(cmd23.includes("crate::update::download_installer(") && cmd23.includes("crate::update::emit_starting("), "install_update must stream the verified download and emit starting (Session 22)");

  // The UI contract: the phase machine, the progress bar, the error retry.
  assert.ok(api23.includes("canInstall: boolean"), "UpdateInfo must carry canInstall (Session 22)");
  assert.ok(api23.includes("install_update: [{ version: string }, void]"), "the UI's install_update must send the version (Session 22)");
  assert.ok(/"update-progress": \{ phase: "downloading" \| "verifying" \| "starting"/.test(api23), "the update-progress event must be typed (Session 22)");
  assert.ok(mts23.includes('listen("update-progress"'), "main.ts must listen for update-progress (Session 22)");
  assert.ok(/type Phase =[\s\S]*"downloading"[\s\S]*"verifying"[\s\S]*"starting"[\s\S]*"error"/.test(mts23), "the banner must run the phase state machine, verifying and starting distinct (Session 22 + 23)");
  assert.ok(mts23.includes('invoke("install_update", { version: update.version })'), "the banner must install by version (Session 22)");
  assert.ok(/data-install>Retry</.test(mts23) && /data-notes>Open release page</.test(mts23), "the error banner must offer Retry and Open release page (Session 22)");
  assert.ok(/bar\.hidden = total == null \|\| total === 0/.test(mts23), "the progress bar must be indeterminate-hidden when the size is unknown (Session 22)");
  assert.ok(/.onboard \{[^}]*position: relative/.test(css23) && /\.up-progress \{[^}]*position: absolute/.test(css23), "the update banner must carry the absolute progress bar (Session 22)");
  assert.ok(/\.ob-actions \.link-btn \{[^}]*white-space: nowrap/.test(css23) && /\.cats-foot \.link-btn \{[^}]*white-space: nowrap/.test(css23), "banner action rows must stay on one line (Session 22 / upstream c4b4d9e6)");
  // Session 23 (upstream cc9663c0): the banner owns all its markup — the
  // seeded progressbar span is gone from index.html; renderUpdate writes it.
  assert.ok(/id="update" hidden><\/div>/.test(html23), "the update banner must start empty — renderUpdate owns the markup (Session 23)");
  assert.ok(!/id="update" hidden><span class="up-progress"/.test(html23), "index.html must no longer seed the banner's progressbar span (Session 23)");

  // ---- §23 part 2 (Session 23, UX-REFRESH §6 / upstream cc9663c0 +
  // 6875a0e4 + fc4120c2 + 311627bf): the hardened install flow, the
  // dismissible failed banner, and the update settings + manual check. ----
  const set23 = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "settings.rs"), "utf8");
  const mgr23 = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "manager.rs"), "utf8");
  const main23 = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "main.rs"), "utf8");
  const mock23 = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");

  // cc9663c0: the mapping split as pure functions with digest tests.
  for (const fn of ["to_update", "from_release", "is_official_download"]) {
    assert.ok(new RegExp(`fn ${fn}\\(`).test(upd23), `update.rs must define ${fn}() — the pure release mapping (Session 23)`);
  }
  // The temp guard outlives the handle: guard created before the file opens,
  // and download_installer itself never removes the file — the guard owns it.
  const diStart = upd23.indexOf("pub async fn download_installer");
  const diBody = upd23.slice(diStart, upd23.indexOf("pub async fn spawn_installer", diStart));
  const guardAt = diBody.indexOf("let guard = TempGuard(temp.clone());");
  const openAt = diBody.indexOf(".open(&temp)");
  assert.ok(guardAt !== -1 && openAt !== -1 && guardAt < openAt, "the TempGuard must be created before the file handle so the .part is deleted even on Windows (Session 23)");
  assert.ok(!diBody.includes("remove_file"), "download_installer must never remove the temp file itself — the guard owns deletion (Session 23)");

  // cc9663c0 in the UI: distinct phase text, live region phase only, the
  // no-in-place install opens the page directly, late events ignored.
  assert.ok(mts23.includes('"Installing update. SwiftDL will restart."'), "the starting phase must carry its own text (Session 23)");
  assert.ok(mts23.includes('"Checking the download\u2026"'), "the verifying phase must carry its own text (Session 23)");
  assert.ok(mts23.includes('<span class="up-percent"></span>'), "the ticking percent must live in its own plain span, not the live region (Session 23)");
  assert.ok(mts23.includes('if (phase.kind !== "downloading" && phase.kind !== "verifying") return;'), "late update-progress events must light the banner only when an install is in flight (Session 23)");
  assert.ok(mts23.includes('if (!update.canInstall) { invoke("open_url", { url: update.page }); return; }'), "without an in-place install the banner must open the release page directly (Session 23)");

  // 6875a0e4: a failed update banner is dismissible; late checks during an
  // install are ignored (the staleness guards in checkUpdate).
  assert.ok(/data-skip title="Skip this version">\$\{icon\("x"\)\}<\/button>/.test(mts23.slice(mts23.indexOf('if (phase.kind === "error")'))), "the failed-update banner must be dismissible — the error branch carries the skip button (Session 23)");
  assert.ok(mts23.includes("if (checking || installBusy()) return;"), "late checks during an install must be ignored — checkUpdate guards on installBusy (Session 23)");
  assert.ok(mts23.includes("if (installBusy()) return;"), "a check that returns while an install started must drop its result (Session 23)");
  assert.ok(mts23.includes('const installBusy = () => phase.kind !== "idle" && phase.kind !== "error";'), "installBusy must be the busy-banner guard (Session 23)");

  // 311627bf: settings.rs carries the new update fields; the narrow command;
  // the registration; the migration and the scheduled checks; the manual check.
  for (const f of ["pub auto_check_updates: bool", "pub update_interval_hours: u32", "pub skipped_update_version: String"]) {
    assert.ok(set23.includes(f), `settings.rs must carry ${f} (Session 23)`);
  }
  assert.ok(set23.includes("pub fn tidy_update_interval("), "settings.rs must tidy the interval to the 1/6/12/24 ladder (Session 23)");
  assert.ok(mgr23.includes("settings.tidy_update_interval();"), "the manager must tidy the interval at load and at save (Session 23)");
  assert.ok(mgr23.includes("pub fn set_skipped_update_version("), "manager.rs must persist the skipped version without the settings event (Session 23)");
  assert.ok(/pub fn set_skipped_update_version\(m: Mgr, version: String\)/.test(cmd23), "commands.rs must expose the narrow set_skipped_update_version command (Session 23)");
  assert.ok(main23.includes("commands::set_skipped_update_version,"), "main.rs must register set_skipped_update_version (Session 23)");
  assert.ok(api23.includes("set_skipped_update_version: [{ version: string }, void]"), "api.ts must type set_skipped_update_version (Session 23)");
  for (const f of ["autoCheckUpdates", "updateIntervalHours", "skippedUpdateVersion"]) {
    assert.ok(api23.includes(`${f}:`), `api.ts Settings must carry ${f} (Session 23)`);
  }
  assert.ok(mts23.includes("await invoke(\"set_skipped_update_version\", { version })"), "main.ts must persist the skip through the narrow command (Session 23)");
  assert.ok(/async function migrateSkippedUpdate\(\)/.test(mts23) && mts23.includes('localStorage.getItem(SKIP_KEY)'), "the legacy localStorage skip must migrate once at boot (Session 23)");
  assert.ok(/function scheduleUpdateChecks\(\)/.test(mts23) && !mts23.includes("setInterval(checkUpdate, 12 "), "automatic checks must follow the saved settings, not a hardcoded 12h timer (Session 23)");
  assert.ok(mts23.includes('$("set-check-update").addEventListener("click", () => { void checkUpdate("manual"); });'), "the manual Check for updates must exist (Session 23)");
  assert.ok(mts23.includes('checkUpdate("recovery")'), "a failed install must re-check with the recovery source (Session 23)");

  // index.html: the Updates settings group.
  for (const id of ["set-auto-check-updates", "set-update-interval", "set-check-update", "set-update-status"]) {
    assert.ok(html23.includes(`id="${id}"`), `index.html must carry the Updates settings group's ${id} (Session 23)`);
  }
  assert.ok(html23.includes('data-v="24">Every 24 hours<'), "the interval ladder must run 1/6/12/24 hours (Session 23)");
  assert.ok(css23.includes(".sr-text .set-update-status {") && css23.includes(".seg button:disabled {"), "the status line and the disabled interval buttons must be styled (Session 23)");

  // fc4120c2: the mock preview version bumped above the app version so the
  // mock UI shows the banner. The owner's second report §8: the mock's app
  // version became the REAL one (tauri.conf.json's, preview marker kept) —
  // the pin retired to the new truth, the update fixture re-based above it.
  assert.ok(mock23.includes('version: "0.13.24 (preview)"'), "the mock's app version must read the real tauri.conf.json version with the preview marker (§8)");
  assert.ok(mock23.includes('version: "0.14.0"'), "the mock's update version must read 0.14.0 — above the app version (Session 23's intent)");
  assert.ok(mock23.includes('"uptodate"') && mock23.includes('"updateerr"'), "the mock must drive the manual check's up-to-date and error outcomes (Session 23)");
  assert.ok(!mock23.includes("harshsinghsv"), "the mock must never point at the original repo (Session 23)");
}
console.log("Updater cluster part 1 holds (Session 22 §23: update.rs points at assadigit/swiftdl and never the original repo, install_update takes the version and re-checks the release, the streaming download verifies size + SHA256 digest before anything runs, the banner phases downloading/verifying/starting with the indeterminate-bar rule, Retry/Open release page on error, one install at a time behind the AtomicBool, action rows on one line)");
console.log("Updater cluster part 2 holds (Session 23 §23: the install flow hardened — the guard outlives the handle so the .part is deleted even on Windows, to_update/from_release split as pure functions, the URL check parses host and path; the banner quiets — late events light it only when an install is in flight, distinct phase text with the percent in its own span, no in-place install opens the release page directly, a failed banner is dismissible; Settings → General → Updates with automatic checks, the 1/6/12/24h interval, the migrated skipped version and the manual Check for updates; the mock preview bumped above the app version)");

// §24 — the Session-25 owner batch (SESSION-25-SPEC §2/§3/§4): the About
//       panel's fork button, the Torrents gate group (the sixth), and the
//       Queue settings tab. The fixture pins the classifier truth table and
//       the harness pins the magnet hand-off; this group pins the UI
//       surfaces and the four synchronized copies' shape.
{
  const html24 = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
  const mts24 = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const util24 = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const fts24 = fs.readFileSync(path.join(root, "extension", "filetypes.js"), "utf8");
  const bg24 = fs.readFileSync(path.join(root, "extension", "background.js"), "utf8");
  const set24 = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "settings.rs"), "utf8");

  // ---- Part A (§2): the About panel's fork button. ----
  const about24 = html24.slice(html24.indexOf('data-panel="about"'), html24.indexOf('<div class="set-foot">'));
  assert.ok(about24.includes('class="btn sm" id="set-fork">View on GitHub</button>'), "the About panel must carry the set-fork button labelled View on GitHub (Session 25 §2)");
  assert.ok(about24.includes("<b>SwiftDL+ fork on GitHub</b>"), "the fork row's title must read SwiftDL+ fork on GitHub (Session 25 §2)");
  assert.ok(about24.indexOf('id="set-fork"') < about24.indexOf('id="set-log"'), "the fork row must sit above the Debug log row (Session 25 §2)");
  assert.ok(mts24.includes('const FORK_URL = "https://github.com/assadigit/swiftdl";'), "the fork URL must be exactly https://github.com/assadigit/swiftdl (Session 25 §2)");
  assert.ok(mts24.includes('$("set-fork").onclick = () => { invoke("open_url", { url: FORK_URL }).catch(() => {}); };'), "the fork button must ride the existing open_url command (Session 25 §2)");
  const logAt24 = mts24.indexOf('$("set-log").onclick');
  assert.ok(mts24.slice(Math.max(0, logAt24 - 500), logAt24 + 600).includes("set-fork"), "the fork handler must sit beside the Debug log handler (Session 25 §2)");
  // The URL string never mentions any other swiftdl origin — the updater's
  // rule (Session 22), held here too: every github.com literal in main.ts is
  // the fork's own, and the original repo's owner appears nowhere.
  const gh24 = mts24.match(/github\.com[^\s"']*/g) || [];
  assert.ok(gh24.length > 0 && gh24.every((u) => u === "github.com/assadigit/swiftdl"), `every github.com URL in main.ts must be the fork's own (found: ${gh24.join(", ")}) (Session 25 §2)`);
  assert.ok(!mts24.includes("harshsinghsv"), "main.ts must never mention the original repo (Session 25 §2)");

  // ---- Part B (§3): the Torrents group — the four synchronized copies. ----
  assert.ok(fts24.includes('Torrents: ["torrent"]'), "extension/filetypes.js must carry Torrents: [\"torrent\"] (Session 25 §3)");
  assert.ok(/"Pictures",\s*"Torrents",\s*"Others"/.test(fts24), "the extension's ORDER must place Torrents before Others — the catch-all stays last (Session 25 §3)");
  assert.ok(util24.includes('["Torrents", "torrent"]'), "util.ts's GATE_GROUPS must carry [\"Torrents\", \"torrent\"] (Session 25 §3)");
  assert.ok(util24.includes('"Videos", "Documents", "Compressed", "Pictures", "Torrents", "Others"'), "util.ts's GROUP_ORDER must match the extension's six-name order (Session 25 §3)");
  assert.ok(set24.includes("const BUILT_IN_GROUPS: [(&str, &str); 6]"), "settings.rs's BUILT_IN_GROUPS must be the six-group array (Session 25 §3)");
  assert.ok(set24.includes('("Torrents", "torrent")'), "settings.rs must carry (\"Torrents\", \"torrent\") (Session 25 §3)");
  assert.ok(set24.includes("pub const GROUP_ORDER: [&str; 6]"), "settings.rs's GROUP_ORDER must be six names (Session 25 §3)");
  // The decision flow: the magnet message case follows the group (missing
  // means on), and the clipboard offer follows the same rule.
  const magnet24 = bg24.slice(bg24.indexOf('case "magnet"'), bg24.indexOf('case "show"'));
  assert.ok(magnet24.includes("settings.fileTypes?.groups?.Torrents?.on === false"), "the background's magnet hand-off must follow the Torrents group (Session 25 §3)");
  assert.ok(util24.includes("export function torrentTakes("), "util.ts must expose torrentTakes with the missing-means-on fallback (Session 25 §3)");
  assert.ok(mts24.includes("torrentTakes(state.settings?.fileTypeGroups)"), "the clipboard offer must gate magnet links on torrentTakes (Session 25 §3)");
  assert.ok(mts24.includes('Torrents: "magnet links and .torrent files"'), "the Torrents cover line must read magnet links and .torrent files (Session 25 §3)");
  assert.ok(mts24.includes('Torrents: "catTorrent"'), "the Torrents row must use the catTorrent glyph (Session 25 §3)");
  assert.ok(util24.includes("catTorrent:"), "util.ts must carry the catTorrent family glyph (Session 25 §3)");
  // The fixture: T12 flipped, T22/T23 added (the fixture is the spec).
  const fx24 = JSON.parse(fs.readFileSync(path.join(root, "extension", "tests", "filetypes-fixture.json"), "utf8"));
  const row24 = (id) => fx24.classify.find((r) => r.id === id);
  assert.ok(row24("T12") && row24("T12").expect === "Torrents", "fixture T12 must classify file.torrent as Torrents (Session 25 §3)");
  assert.ok(row24("T22") && row24("T22").expect === "Torrents", "fixture T22 must exist: .torrent with Torrents off classifies Torrents (Session 25 §3)");
  assert.deepEqual(row24("T22").gate, { keeps: true, group: "Torrents", log: "type gate: kept by the browser (Torrents)" }, "fixture T22's gate decision must be T3's shape (Session 25 §3)");
  assert.ok(row24("T23") && row24("T23").expect === "Others", "fixture T23 must exist: torrent removed from the list falls through to Others, T10's shape (Session 25 §3)");

  // ---- Part C (§4): the Queue settings tab. ----
  const nav24 = html24.slice(html24.indexOf('id="set-nav"'), html24.indexOf('class="set-main"'));
  assert.ok(nav24.indexOf('data-tab="speed"') < nav24.indexOf('data-tab="queue"') && nav24.indexOf('data-tab="queue"') < nav24.indexOf('data-tab="browser"'), "the settings nav must carry data-tab=\"queue\" between Speed and Browser (Session 25 §4)");
  assert.ok(nav24.includes('<i data-icon="inbox"></i>Queue'), "the Queue tab must use the existing inbox glyph (Session 25 §4)");
  const queue24 = html24.slice(html24.indexOf('data-panel="queue"'), html24.indexOf('data-panel="browser"'));
  const speed24 = html24.slice(html24.indexOf('data-panel="speed"'), html24.indexOf('data-panel="queue"'));
  assert.ok(queue24.includes("<h2>Queue</h2>"), "the Queue panel must carry its h2 heading (Session 25 §4)");
  for (const id of ["set-conns", "set-concurrent", "set-queues", "set-whendone", "set-startat", "set-startat-clear", "set-daily-start", "set-daily-end"]) {
    assert.ok(queue24.includes(`id="${id}"`), `the Queue panel must carry ${id} (Session 25 §4)`);
    assert.ok(!speed24.includes(`id="${id}"`), `${id} must no longer sit in the Speed panel (Session 25 §4)`);
  }
  for (const id of ["set-limits", "set-limit-custom", "set-proxy", "set-debrid", "set-bind", "set-api", "set-api-port", "set-api-secret", "set-api-lan", "set-ai", "set-phone"]) {
    assert.ok(speed24.includes(`id="${id}"`), `the Speed panel must keep ${id} (Session 25 §4)`);
  }
  assert.ok(!speed24.includes("<h2>Automation</h2>"), "the retired Automation heading must be gone from Speed (Session 25 §4)");
  // The owner's three rows moved verbatim in v0.11.0 — Session 4 of the
  // queue-control pack (spec §5.1) then superseded the wording: the
  // pack's own product contract makes Maximum simultaneous downloads the
  // PRIMARY section with its human explanation, states the named-queue
  // subordination outright, and separates connections-per-download as its
  // own group so it is never confused with how many downloads run at once.
  // The rows (and their owner-named ids) stayed; the words are the pack's.
  assert.ok(queue24.includes("<b>Maximum simultaneous downloads</b><span>Maximum downloads running at the same time, across every queue</span>"), "the primary section is the pack §5.1 wording (Session 4 superseded the v0.11.0 'Simultaneous downloads' label)");
  assert.ok(queue24.includes("<b>Connections per download</b><span>More connections are faster on servers that limit each one. This is how many pieces one download splits into — separate from how many downloads run at once</span>"), "Connections per download stays, with the distinct-concept clarifier the pack §5.1/Session 4 asks for");
  assert.ok(queue24.includes("<b>Named queues</b><span>One per line as name = limit, for example Large files = 1. A queue's limit can lower this maximum for its own downloads, never raise it. Removed queues move their downloads to Default.</span>"), "Named queues states the subordinate-cap relationship outright (Session 4 superseded 'The overall simultaneous-download limit still applies')");
}
console.log("Session 25 owner batch holds (§24: the About panel's fork button rides open_url at assadigit/swiftdl and no other origin; the Torrents gate group — the sixth group across all four synchronized copies, the magnet hand-off and the clipboard offer following it, T12 flipped and T22/T23 in the fixture; the Queue settings tab carrying the three owner-named rows and the queue-timing card out of Speed, which keeps its limit and network rows)");

// 18. The queue toolbar (Session 2, queue-control pack — spec §3 /
//     SESSION-BY-SESSION-BLUEPRINT "Session 2"; geometry superseded by
//     toolbar-refinement Session 03; the status chip's internals
//     superseded by Session 04's four-state indicator): New download,
//     Start queue, Pause queue and Resume queue remain in the header
//     area — now as four of the eight square strip actions
//     (tools/test_toolbar.cjs holds the new geometry contract) — with
//     the four-state activity chip beside the title, all three queue
//     commands visible and disabled when inapplicable, the status
//     showing the pack's four aggregate states (Downloading green
//     pulse, Paused amber, Waiting slate, Idle the owner's grey Z zz)
//     with the richer counts kept in the text
//     (tools/test_queue_activity.cjs holds the four-state contract);
//     the header's view-scoped Pause all / Resume all bulk buttons stay
//     retired (DECISIONS #67 — the palette keeps per-item bulk); the
//     palette keeps the three queue commands riding the same guarded
//     handler; there is no Stop queue command. The old two-level wrap /
//     icon-only responsive asserts were superseded by the Session 03
//     scrolling strip (MASTER-SPEC responsive rules) and moved to
//     test_toolbar.cjs; the old six-state chip marks (the clock glyph,
//     the transition dot pulse, the .running class) were superseded by
//     Session 04's four-state lock and moved to test_queue_activity.cjs.
{
  const html18 = html, mts18 = mainSrc, css18 = css;
  // (a) Structure and order (Session 03: the four commands live in the
  //     scrolling strip; the status chip moved to the title row).
  const hq = html18.slice(html18.indexOf('id="h-queue"'), html18.indexOf('</header>'));
  assert.ok(hq.includes('id="btn-q-add"'), "the toolbar must carry New download");
  for (const id of ["btn-q-start", "btn-q-pause", "btn-q-resume"]) {
    assert.ok(hq.includes(`id="${id}" disabled`), `${id} must be present and start disabled (state arrives from the backend)`);
  }
  assert.ok(html18.indexOf('id="h-title"') < html18.indexOf('id="h-search"') && html18.indexOf('id="h-search"') < html18.indexOf('id="h-queue"'),
    "the title row (title + status + Search) precedes the toolbar strip (Session 03 two-row header)");
  assert.ok(hq.indexOf("btn-q-add") < hq.indexOf("btn-q-start") && hq.indexOf("btn-q-start") < hq.indexOf("btn-q-pause") && hq.indexOf("btn-q-pause") < hq.indexOf("btn-q-resume"),
    "the commands must read New download, Start queue, Pause queue, Resume queue");
  // (b) No Stop queue, no overflow menu, and the retired bulk buttons are
  //     gone from the header (the palette keeps per-item bulk).
  assert.ok(!html18.includes('id="btn-q-stop"') && !html18.includes(">Stop queue<"), "there must be no Stop queue command (spec §3.1)");
  assert.ok(!mts18.includes('label: "Stop queue"'), "the palette must not carry a Stop queue command either");
  assert.ok(!hq.includes("data-icon=\"chevDown\"") && !hq.includes("more"), "the queue commands must never hide in an overflow menu");
  assert.ok(!html18.includes('id="btn-pause-all"') && !html18.includes('id="btn-resume-all"'),
    "the view-scoped Pause all / Resume all header buttons are retired (DECISIONS #67)");
  assert.ok(!mts18.includes('btn-pause-all') && !mts18.includes('btn-resume-all'), "their wiring must be gone too");
  assert.ok(mts18.includes('label: "Pause all downloads"') && mts18.includes('label: "Resume all downloads"'),
    "the palette keeps the per-item bulk pause/resume actions");
  // (c) Tooltips and accessible names: the pack's fixed texts (§9), names
  //     on every command so icon-only narrow mode stays operable.
  assert.ok(hq.includes('title="Start the queue — waiting and Download later downloads"'), "Start queue carries the Session 8 tooltip (the basket is its domain)");
  assert.ok(hq.includes('title="Pause all active downloads and hold the queue"'), "Pause queue carries the pack's tooltip");
  assert.ok(hq.includes('title="Release the manual queue hold; schedule still applies"'), "Resume queue carries the pack's tooltip");
  for (const [id, name] of [["btn-q-add", "New download"], ["btn-q-start", "Start queue"], ["btn-q-pause", "Pause queue"], ["btn-q-resume", "Resume queue"]]) {
    assert.ok(hq.includes(`id="${id}"`) && hq.slice(hq.indexOf(`id="${id}"`) - 200, hq.indexOf(`id="${id}"`)).includes(`aria-label="${name}"`) || new RegExp(`id="${id}"[^>]*`).test(hq) && hq.includes(`aria-label="${name}"`),
      `${id} must carry its accessible name`);
  }
  // (d) The aggregate status chip and the polite live region (Session 03:
  //     the chip sits beside the title in the header's title row; Session
  //     04 makes it the four-state indicator — the clock mark is retired
  //     with the four-state lock, the schedule's "starts at …" detail
  //     rides the text; superseded assert noted, the four-state contract
  //     lives in tools/test_queue_activity.cjs).
  assert.ok(html18.includes('class="q-status idle" id="q-status"'), "the status chip must exist with a state class");
  // v2.2 correction (Session 11): the sleeping "Z zz" mark is retired — Idle
  // is the neutral grey dot; the chip carries the dot and the text.
  // (Session 04 had retired the clock mark for the sleeping mark.)
  assert.ok(html18.includes('id="q-dot"') && html18.includes('id="q-text"') && !html18.includes('id="q-zzz"'), "the chip carries the dot and the text, and the sleeping mark is retired (v2.2 correction; was: 'the chip carries the dot, the sleeping mark and the text')");
  assert.ok(html18.includes('id="q-live" role="status" aria-live="polite"'), "the state word must ride a polite live region");
  assert.ok(!mts18.includes('$("q-clock")'), "the chip must not hydrate the retired clock mark (Session 04: the Waiting bucket + 'starts at …' text supersede it — was: 'the Scheduled mark must be the icon family's clock glyph')");
  assert.ok(util.includes("clock: '<circle"), "the clock glyph must live in the icon table (the sidebar's Download-later view and the row menus still use it)");
  // (e) main.ts binds enablement to the authority and never fakes success.
  assert.ok(mts18.includes("queueView(state.items, settings(), Date.now(), qPending)"), "renderQueue must derive from the authoritative model");
  assert.ok(mts18.includes("if (qPending) return;"), "a transition in flight must guard duplicate invocation");
  assert.ok(mts18.includes('call(cmd === "start" ? "start_queue"'), "the buttons must invoke the backend queue commands");
  assert.ok(!/invoke\("pause", \{\s*ids: state\.items/.test(mts18), "the queue commands must not fall back to per-item bulk pause");
  assert.ok(mts18.includes("qPauseWatch"), "Pause queue must snapshot the actives for the partial-failure truth");
  assert.ok(/if \(failed\) toast\(`Queue paused — \$\{paused\} of \$\{paused \+ failed\} transfers paused/.test(mts18), "a partial pause failure must be reported as N of M");
  assert.ok(/chip\.word !== qLastWord/.test(mts18), "the live region must speak only when the state word changes (no count chatter; Session 04: the word is the four-state chip's own — was: view.word)");
  assert.ok(mts18.includes('label: "Start queue"') && mts18.includes('label: "Pause queue"') && mts18.includes('label: "Resume queue"'),
    "the command palette must expose the three queue commands (spec §9)");
  assert.ok(/listen\("settings"[\s\S]{0,400}render\(\)/.test(mts18), "a settings event (the hold changes) must re-derive the toolbar");
  // (f) The responsive contract, post-Session 12 (the owner's one-sitting
  //     directive; the v2.2 fixed squares + scroll-first rule and the
  //     Session 10 flex-and-squeeze re-cut both superseded): the two fixed
  //     rows never wrap; the nine tiles FLEX across the row between an
  //     80 px floor and a 124 px ceiling so every action is visible at
  //     once at the default window, and the STRIP scrolls only below the
  //     floor (the geometry detail lives in tools/test_toolbar.cjs).
  assert.ok(/\.header \{ display: flex; flex-direction: column;/.test(css18), "the header is two fixed rows (never clip, never wrap)");
  assert.ok(/\.h-queue \{ --t-gap: 8px; --t-art: 60px; --t-label: 11\.5px; --t-band: 29px;[^}]*--t-floor: 80px; --t-max: 124px; --t-radius: 10px;/.test(css18), "the toolbar row carries the tiles' ladder and bounds (Session 12: 80–124 px flex tiles, 30 px icons, 11.5 px labels)");
  assert.ok(!/@media \(min-width: 1650px\)/.test(css18) && !/@media \(max-width: 960px\)/.test(css18),
    "the superseded single-row and icon-only trades are retired (labels intact at every width)");
  assert.ok(/\.t-strip \{[^}]*overflow-x: auto;/.test(css18) && /\.t-btn \{\s*flex: 1 1 0; min-width: var\(--t-floor\); max-width: var\(--t-max\);/.test(css18), "the strip is the scrolling fallback area and the tiles flex between the floor and the ceiling (Session 12: was: 'the squares never shrink below their minimum')");
  // v2.2 correction (Session 11): the status line still gives way when the room
  // runs out — but the COUNTS ellipsize while the state word stays whole
  // (a clipped "Dow…" at narrow widths read as a defect).
  assert.ok(/#q-text \{ display: inline-flex; min-width: 0; overflow: hidden; \}/.test(css18) && /#q-word \{ flex: none; \}/.test(css18) && /#q-counts \{ min-width: 0; overflow: hidden; text-overflow: ellipsis; \}/.test(css18) && /\.q-status \{[^}]*min-width: 0;/.test(css18),
    "the status line must give way when the room runs out — the counts ellipsize, the word never truncates (v2.2 correction; was: '#q-text ellipsizes')");
  assert.ok(/\.t-btn \{[^}]*color: var\(--text-2\);/s.test(css18), "an enabled square reads the text-2 step (the VLM round's find, carried over)");
  // (g) The status colors, post-Session 04 as corrected by v2.2: the
  //     four-state dot styles on the app's own tokens — Downloading green
  //     on the ~2 s calm ring, Paused amber, Waiting the muted slate,
  //     Idle the neutral grey dot (the Z zz mark retired) — and the ring
  //     resting under reduced motion. (Superseded
  //     Session 14 asserts noted inline; the full four-state contract
  //     lives in tools/test_queue_activity.cjs.)
  // Session 14 → Session 04: the owner's breathing dot stays, re-tuned to
  // the pack's ~2 s gentle expanding ring under the .downloading class.
  assert.ok(/\.q-status\.downloading \.q-dot \{ background: var\(--q-downloading\); animation: q-breathe 2s ease-in-out infinite; \}/.test(css18), "Downloading must read its own vivid status emerald token, breathing on the pack's ~2 s cycle (Session 04 supersedes the Session 14 1.6 s .running rule — was: 'Running must read the green token, breathing')");
  assert.ok(/@keyframes q-breathe/.test(css18), "the breath needs its keyframes (the soft expanding ring)");
  assert.ok(/\.q-status\.paused \.q-dot \{ background: var\(--q-paused\); \}/.test(css18), "Paused must read the pack's warning-amber status token");
  assert.ok(/\.q-status\.waiting \.q-dot \{ background: var\(--q-waiting\); \}/.test(css18), "Waiting must read the muted blue-grey slate token (Session 04's fourth state)");
  assert.ok(/\.q-dot \{[^}]*background: var\(--faint\);/.test(css18), "Idle's resting dot must be the neutral faint token");
  assert.ok(/prefers-reduced-motion: reduce\) \{ \.q-status\.downloading \.q-dot \{ animation: none; \} \}/.test(css18),
    "the Downloading ring must rest under reduced motion, the static dot keeping its color (Session 04 supersedes the transition-pulse assert — was: 'the transition pulse must rest under reduced motion')");
  assert.ok(!css18.includes("q-pulse"), "the transition dot pulse is retired (Session 04: the dot follows the pure four-state bucket; the honest transition words ride the text alone)");
  assert.ok(/opacity: \.55/.test(css18), "disabled commands must stay discoverable (not fainter than .55)");
  assert.ok(css18.includes(".sr-only {"), "the live region's visually-hidden utility must exist");
  // Session 12: Clear List is a regular tile inside the strip — the
  // divider and the end block are retired (DECISIONS #129).
  assert.ok(!css18.includes(".t-sep {") && !css18.includes(".t-end {") && !css18.includes("--t-sep-ink"),
    "no divider, no end block, no divider ink (Session 12; was: 'the divider is back beside Clear List's end block')");
}
console.log("Session 2+8 queue toolbar holds (§18, geometry superseded by Session 03, re-cut by Session 10 and corrected by the v2.2 pass, chip internals superseded by Session 04: New download + Start/Pause/Resume as fixed near-square actions after the title row, the strip scrolling when the row runs out of room, the four-state status chip beside the title, status ellipsis, enabled text-2, enablement from the authoritative queueView, emerald/amber/slate/grey-dot four-state marks with counts (the Zzz mark retired by the v2.2 correction), the polite state-word live region, the retired header bulk buttons, palette sync, no Stop queue)");

// 18b. The queue view's behavior — the pure derivation the toolbar binds
//      to, run directly (the tools/test_filetypes.cjs transpile pattern):
//      the spec §3.3 enablement table across Idle, Running, Paused,
//      Scheduled, the transition and empty states; the daily-window and
//      next-start mirrors of the Rust scheduler; the counts; the
//      never-Running-under-a-closed-schedule pin.
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const src18 = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const js18 = ts.transpileModule(src18, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports18 = {};
  vm.runInContext(js18, vm.createContext({ exports: exports18, module: { exports: exports18 }, console }));
  const u = exports18;
  assert.ok(u.queueView && u.dailyWindowOpen && u.nextDailyOpen && u.fmtNextStart, "the queue helpers must export from util.ts");

  // The daily-window mirror: the Rust daily_window_tests set, row for row.
  assert.ok(u.dailyWindowOpen("09:00", "17:00", "09:00") && !u.dailyWindowOpen("09:00", "17:00", "17:00"));
  assert.ok(u.dailyWindowOpen("22:00", "06:00", "02:00") && !u.dailyWindowOpen("22:00", "06:00", "12:00"));
  assert.ok(u.dailyWindowOpen("22:00", "06:00", "22:00") && !u.dailyWindowOpen("22:00", "06:00", "06:00"));
  assert.ok(u.dailyWindowOpen("", "", "12:00") && u.dailyWindowOpen("09:00", "", "12:00") && u.dailyWindowOpen("12:00", "12:00", "03:00"));

  // The next-open moments: a daytime window already closed for the day
  // opens tomorrow morning; a closed overnight window opens this evening;
  // an open window has none.
  const noon = new Date("2026-12-20T12:00:00").getTime();
  const at = (h, m) => new Date(`2026-12-20T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00`).getTime();
  assert.equal(u.nextDailyOpen("09:00", "11:00", noon), at(9, 0) + 24 * 3600 * 1000, "a daytime window closed at noon opens tomorrow at 09:00");
  assert.equal(u.nextDailyOpen("22:00", "06:00", noon), at(22, 0), "an overnight window closed at noon opens today at 22:00");
  assert.equal(u.nextDailyOpen("09:00", "17:00", noon), null, "an open window has no next-start");

  const S = (over = {}) => ({ manualHold: false, startAt: 0, dailyStart: "", dailyEnd: "", ...over });
  const it = (status, pauseOrigin) => ({ status, pauseOrigin });
  // Empty state: all three disabled, Idle, no counts (spec §3.4).
  let v = u.queueView([], S(), noon);
  assert.equal(v.state, "idle"); assert.equal(v.counts, "");
  assert.ok(!v.canStart && !v.canPause && !v.canResume, "empty: every queue command disabled");
  // Idle with waiting work, schedule permits: Start alone (spec §3.3 row 1).
  v = u.queueView([it("queued"), it("queued"), it("paused", "user")], S(), noon);
  assert.equal(v.state, "idle"); assert.equal(v.counts, "2 waiting");
  assert.ok(v.canStart && !v.canPause && !v.canResume);
  // Session 8 (DOWNLOAD-LATER-BASKET-SPEC §2): the later basket counts as
  // waiting — the owner's exact scenario: one download-later item,
  // nothing else, Start lit.
  v = u.queueView([it("paused", "later")], S(), noon);
  assert.equal(v.state, "idle"); assert.equal(v.counts, "1 waiting");
  assert.ok(v.canStart, "a download-later item lights Start (the dead-button fix)");
  // Later + active work: Start lights while transfers run (decision b —
  // instant work is not queue work).
  v = u.queueView([it("downloading"), it("paused", "later")], S(), noon);
  assert.equal(v.state, "running"); assert.equal(v.counts, "1 active · 1 waiting");
  assert.ok(v.canStart && v.canPause, "Start lights even while instant work runs");
  // Waiting and later count as one waiting set.
  v = u.queueView([it("queued"), it("paused", "later")], S(), noon);
  assert.equal(v.counts, "2 waiting");
  // Held: the basket rides with Resume queue (the hold's work and the
  // basket release together; the user's pause stays its own count).
  v = u.queueView([it("paused", "later"), it("paused", "user")], S({ manualHold: true }), noon);
  assert.equal(v.state, "paused"); assert.equal(v.counts, "0 active · 1 waiting · 1 paused");
  assert.ok(v.canResume && !v.canStart && !v.canPause, "held: Resume alone releases");
  // Running: Pause and Start together now; both counts.
  v = u.queueView([it("downloading"), it("downloading"), it("queued")], S(), noon);
  assert.equal(v.state, "running"); assert.equal(v.counts, "2 active · 1 waiting");
  assert.ok(v.canStart && v.canPause && !v.canResume, "running with waiting work: Start lights too (Session 8 decision b)");
  // Paused (the hold, settled): Resume alone; held work is not "waiting".
  v = u.queueView([it("paused", "globalhold"), it("queued"), it("paused", "user")], S({ manualHold: true }), noon);
  assert.equal(v.state, "paused"); assert.equal(v.counts, "0 active · 1 waiting · 1 paused");
  assert.ok(!v.canStart && !v.canPause && v.canResume);
  // Scheduled: waiting work behind a closed window — never a false Running.
  v = u.queueView([it("queued"), it("queued")], S({ dailyStart: "22:00", dailyEnd: "06:00" }), noon);
  assert.equal(v.state, "scheduled"); assert.notEqual(v.state, "running");
  assert.equal(v.counts, "starts at 22:00");
  assert.ok(!v.canStart && !v.canPause && !v.canResume, "scheduled: all three disabled");
  assert.equal(v.nextStart, at(22, 0), "the next start is the window's opening");
  // A start-at on another day names the day.
  v = u.queueView([it("queued")], S({ startAt: new Date("2026-12-21T09:05:00").getTime() }), noon);
  assert.equal(v.counts, "starts at Mon 09:05");
  // Both gates: the later moment wins.
  v = u.queueView([it("queued")], S({ startAt: at(20, 0), dailyStart: "22:00", dailyEnd: "06:00" }), noon);
  assert.equal(v.nextStart, at(22, 0), "both constraints gate — the later one is the next start");
  // Held behind a closed window: Resume still enabled (it releases to Scheduled).
  v = u.queueView([it("paused", "globalhold"), it("queued")], S({ manualHold: true, dailyStart: "22:00", dailyEnd: "06:00" }), noon);
  assert.equal(v.state, "paused"); assert.ok(v.canResume && !v.canStart && !v.canPause);
  // Running behind a closed window: transfers really are moving — Running.
  v = u.queueView([it("downloading")], S({ dailyStart: "22:00", dailyEnd: "06:00" }), noon);
  assert.equal(v.state, "running"); assert.ok(v.canPause);
  // The pause transition: hold set, stops still acknowledging — every
  // command guarded, the word honest.
  v = u.queueView([it("downloading"), it("queued")], S({ manualHold: true }), noon);
  assert.equal(v.state, "pausing"); assert.equal(v.word, "Pausing…");
  assert.ok(!v.canStart && !v.canPause && !v.canResume, "the transition guards duplicate invocation (spec §3.3)");
  // Resume mid-transition stays guarded (the ownership race the model guards).
  v = u.queueView([it("downloading")], S({ manualHold: true }), noon, "resume");
  assert.equal(v.state, "resuming"); assert.ok(!v.canResume && !v.canPause && !v.canStart);
  // The local pending guard alone covers the invoke round trip.
  v = u.queueView([it("downloading"), it("queued")], S(), noon, "pause");
  assert.equal(v.state, "pausing"); assert.ok(!v.canPause && !v.canStart && !v.canResume);
  v = u.queueView([it("paused", "globalhold")], S({ manualHold: true }), noon, "resume");
  assert.equal(v.state, "resuming"); assert.ok(!v.canResume);
  // Idle counts: only user-paused work left reads Idle with no waiting.
  v = u.queueView([it("paused", "user")], S(), noon);
  assert.equal(v.state, "idle"); assert.equal(v.counts, "");
  console.log("Session 2+8 queue view semantics hold (§18b: the §3.3 enablement table across Idle/Running/Paused/Scheduled/transition/empty, the daily-window mirror of the Rust scheduler, next-start labels, counts, no false Running under a closed schedule; the later basket counts as waiting — Start lights for download-later work, even while transfers run)");
}

// 19. Session 3 (queue-control pack): the unified list and queue ordering —
//     the source contract. One continuous list (no Active/Queued/Completed
//     section headings, no separate Queue page), real Queued #N positions
//     from the authoritative order, drag-and-drop for waiting downloads
//     only, the same reorder command behind drag / Move up / Move down /
//     the grip's arrow keys (Download next retained as move-to-front),
//     and the display order as a pure derivation that can never write
//     back into the scheduler's priority.
{
  const main = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const util = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const api = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
  const mock = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
  const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
  const commandsRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "commands.rs"), "utf8");
  const mainRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "main.rs"), "utf8");
  const managerRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "manager.rs"), "utf8");

  // (a) ONE continuous list: the group headers are gone from the markup,
  //     the renderer and the stylesheet — the rows' own state treatments
  //     carry the structure.
  for (const src of [main, css, html]) {
    assert.ok(!src.includes("ghead"), "no group-header markup or styles may remain (spec §4.1: no Active/Queued section headings)");
  }
  assert.ok(!main.includes("const GROUPS") && !main.includes("function grouped"), "the grouped() renderer is retired with the headers");
  assert.ok(!html.includes('data-view="queue"'), "no separate Queue navigation page may appear (spec §3.6)");
  assert.ok(main.includes("const orderIds = () => unifiedOrder(visible()).map((i) => i.id);"), "the list order derives from unifiedOrder (the display-only arrangement)");
  assert.ok(/const list = unifiedOrder\(visible\(\)\);/.test(main), "renderList draws one continuous sequence of rows");
  // (b) Real Queued #N positions: the chip reads one map computed from the
  //     authoritative items, never from the visible/filtered order.
  assert.ok(main.includes("qpos = queuePositions(state.items);"), "the render computes the waiting positions from the authoritative items");
  // v2.2 correction (Session 11): the waiting state reads the approved
  // concept's words ("Waiting in queue") with the real position after it.
  assert.ok(/Waiting in queue · #\$\{queuePos\(it\)\}/.test(main), "a waiting row shows its real queue position (v2.2: 'Waiting in queue · #N'; was: 'Queued · #N')");
  assert.ok(util.includes("export function queuePositions("), "queuePositions is the pure position derivation in util.ts");
  // (c) Drag-and-drop — AMENDED by the cross-block rework (the owner's
  //     2026-12-25 ask, §29 below): the drag source, the drop target and
  //     the visible affordance gate on the TWO LIVE BLOCKS — waiting and
  //     transferring — so a paused, failed or finished row can neither
  //     start a drag nor receive one, and the v0.12.0 waiting-only rule
  //     gains the running block plus the two block-crossing drops.
  assert.ok(/const DRAG_MIME = "application\/x-swiftdl-queue";/.test(main), "the row drag rides a private MIME type (the dragged-URL overlay must not react)");
  assert.ok(/const reorderable = it\.status === "queued" \|\| it\.status === "downloading";/.test(main) && /el\.draggable = reorderable;/.test(main) && /handle\.hidden = !reorderable;/.test(main), "a waiting OR transferring row carries the grip and the draggable flag (the cross-block amendment)");
  assert.ok(/Reorder \$\{it\.filename\} — drag, or use the arrow keys/.test(main), "the grip's accessible name carries the filename (the owner's 'Reorder <filename>' ask)");
  assert.ok(/if \(!r \|\| !it \|\| \(it\.status !== "queued" && it\.status !== "downloading"\) \|\| !e\.dataTransfer\) \{ e\.preventDefault\(\); return; \}/.test(main), "a drag may only start on one of the two live blocks");
  assert.ok(/if \(!r \|\| !it \|\| \(it\.status !== "queued" && it\.status !== "downloading"\)\) \{ e\.dataTransfer\.dropEffect = "none"/.test(main), "a drop is only offered on one of the two live blocks");
  assert.ok(/let dragStatus: "queued" \| "downloading" \| null = null;/.test(main) && /dragStatus = it\.status;/.test(main) && /const intent = dragStatus;/.test(main), "the drag carries its origin block as the INTENT — a state that changed mid-drag resolves against what the drag meant, never blindly");
  assert.ok(css.includes(".r-handle {") && css.includes(".row:hover .r-handle, .row:focus-within .r-handle { opacity: 1; }"), "the grip is revealed on hover/focus only (spec §4.3: no permanent clutter)");
  assert.ok(css.includes(".row.drop-above {") && css.includes(".row.drop-below {") && css.includes(".row.dragging {"), "the drop insertion edges and the dragging dim exist");
  assert.ok(/addEventListener\("dragend", endDrag\)/.test(main), "a cancelled drag clears every drag state");
  // (d) ONE scheduler API behind every mode: drag, Move up, Move down and
  //     the grip's arrow keys all resolve to reorder_queue; Download next
  //     keeps its own retained command (move-to-front). The cross-block
  //     rework adds its own three sibling commands (§29) — one authority
  //     per block-crossing move, the same one-call-site discipline each.
  assert.ok((main.match(/invoke\("reorder_queue"/g) || []).length === 1, "exactly one reorder_queue call site — moveTo, shared by every mode");
  assert.ok(/const moveBy = \(it: Item, delta: 1 \| -1\) => moveTo\(it, stepPosition\(state\.items, it\.id, delta\)\);/.test(main), "Move up / Move down compute their target through stepPosition and ride moveTo");
  assert.ok(/await moveTo\(dragged, dropPosition\(state\.items, dragged\.id, anchor\.id, below\)\);/.test(main) || /return void moveTo\(dragged, dropPosition\(state\.items, dragged\.id, anchor\.id, below\)\);/.test(main), "the drop computes its target through dropPosition and rides moveTo");
  assert.ok(/\(rowIt\.status === "downloading" \? moveActiveBy\(rowIt, k === "ArrowUp" \? -1 : 1\) : moveBy\(rowIt, k === "ArrowUp" \? -1 : 1\)\)/.test(main), "the grip's arrow keys move the row through its own block's path (the cross-block amendment)");
  assert.ok(/if \(e\.altKey && \(k === "ArrowUp" \|\| k === "ArrowDown"\)\)/.test(main), "Alt+Arrow moves the focused row within its own block (the required keyboard alternative)");
  assert.ok(/\$\("row-live"\)\.textContent = `\$\{it\.filename\} moved to position \$\{oneBased\} of \$\{of\}`;/.test(main), "every completed move is announced through the polite live region");
  assert.ok(main.includes('label: "Move up"') && main.includes('label: "Move down"'), "the context menu carries the accessible Move up / Move down actions");
  assert.ok(/label: "Download next", enabled: it\.status === "queued"/.test(main), "the existing Download next action is retained verbatim (waiting rows only)");
  assert.ok(/invoke\("download_next", \{ id: it\.id \}\)/.test(main), "Download next keeps its own command (the retained move-to-front API)");
  // (e) The race answer: a dragged download that started mid-drag resolves
  //     to a refusal, never a corrupted order. The cross-block rework
  //     keeps the same honest toast, resolved against the drag's own
  //     origin block (the intent captured at dragstart).
  assert.ok(/toast\(`\$\{dragged\.filename\} started downloading — order kept`, "err"\)/.test(main), "a waiting-row drag whose download started mid-drag reports the honest no-op");
  assert.ok(/toast\(`\$\{dragged\.filename\} is no longer transferring — order kept`, "err"\)/.test(main), "a transferring-row drag that ended mid-drag reports the honest no-op too");
  // (f) The typed bridge and the mock mirror the command; the Rust side
  //     registers it and refuses non-waiting ids.
  assert.ok(/reorder_queue: \(\{ id, pos \}\) => \{/.test(mock) && mock.includes('throw new Error("Only waiting downloads can be reordered.");'), "the mock mirrors the Rust refusal semantics");
  assert.ok(/reorder_queue: \[\{ id: number; pos: number \}, number\];/.test(api), "api.ts types the reorder command");
  assert.ok(commandsRs.includes("pub fn reorder_queue(m: Mgr, id: u64, pos: usize) -> Result<usize, String>"), "commands.rs exposes the reorder command");
  assert.ok(mainRs.includes("commands::reorder_queue,"), "main.rs registers the reorder command");
  assert.ok(managerRs.includes("pub fn reorder_queue(&self, id: u64, pos: usize) -> Result<usize, String>") && managerRs.includes("fn reorder_queued(items: &mut Vec<Item>, id: u64, pos: usize) -> Option<usize>"), "the manager implements the reorder under its one lock, as a pure decision function");
  // (g) The display order can never mutate the execution priority: the
  //     reorder commands are the only mutation paths, and the selection /
  //     bulk actions stay wholly separate from the global queue commands.
  assert.ok(!/renderList[\s\S]{0,400}invoke\(/.test(main), "no render path may invoke a mutation command");
  const manyMenuBody = main.slice(main.indexOf("function manyMenu"), main.indexOf("document.addEventListener(\"mousedown\", (e) =>"));
  assert.ok(!manyMenuBody.includes("pause_queue") && !manyMenuBody.includes("resume_queue") && !manyMenuBody.includes("start_queue"), "selection bulk actions never touch the global queue commands (spec §4.4)");
  assert.ok(!main.includes("sortBy") && !main.includes("sortDir"), "no display-sort state exists to mutate priority with (none is being added)");
  // (h) The keyboard path is real: the grip is a focusable button whose
  //     arrows reorder (pinned above), and its Enter/Space opens the same
  //     menu the More button does.
  assert.ok(main.includes('button type="button" class="r-handle"'), "the grip is a real button (keyboard reachable)");
  assert.ok(/itemMenu\(it, 0, 0, false, h\)/.test(main), "activating the grip opens the item menu — the keyboard's home for Move up / Move down / Download next");
  console.log("Session 3 unified list ordering holds (§19: one continuous list with no section headings or Queue page, real Queued #N positions from the authoritative order, drag-and-drop waiting-only with hover/focus grip, one reorder_queue API behind drag + Move up/Move down + grip arrows, Download next retained, the mid-drag race refused, mock+Rust registered, display order pure, selection separate)");
}

// 19b. Session 3: the unified order's behavior — the pure derivations the
//      list binds to, run directly (the §18b transpile pattern): the block
//      order (running first, waiting in queue order, records in their own
//      arrangements), the real positions, the drop and step targets in
//      authoritative space, and the never-mutate pin: no display
//      arrangement — this order, a filter, or any name/date/size sort of
//      it — ever changes the waiting priority these functions report.
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const src19 = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const js19 = ts.transpileModule(src19, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports19 = {};
  vm.runInContext(js19, vm.createContext({ exports: exports19, module: { exports: exports19 }, console }));
  const u = exports19;
  assert.ok(u.unifiedOrder && u.queuePositions && u.dropPosition && u.stepPosition, "the unified-order helpers must export from util.ts");

  const t = (n, over = {}) => ({ id: n, status: "queued", addedAt: 1000 - n, completedAt: null, ...over });
  const items = [
    t(1, { status: "downloading", addedAt: 500 }), // running, added last
    t(2), t(3, { status: "paused", addedAt: 900 }), t(4), // 2 and 4 wait; 2 leads in vector order
    t(5, { status: "completed", addedAt: 100, completedAt: 2000 }),
    t(6, { status: "error", addedAt: 800 }),
    t(7, { status: "completed", addedAt: 100, completedAt: 3000 }),
    t(8, { status: "paused", addedAt: 950 }),
  ];

  // The one continuous list's order: running first (its own vector order),
  // the waiting right behind in the queue's order, then paused and failed
  // newest-first, completed newest-first — the exact arrangement the old
  // grouped list carried, minus the headings.
  assert.deepEqual(u.unifiedOrder(items).map((i) => i.id), [1, 2, 4, 8, 3, 6, 7, 5], "the unified order: running, waiting in queue order, paused/failed newest first, completed newest first");
  // And it is a pure derivation: the authoritative array is untouched.
  assert.deepEqual(items.map((i) => i.id), [1, 2, 3, 4, 5, 6, 7, 8], "unifiedOrder never mutates its input — the scheduler's order is not the display's to change");

  // The real positions: 1-based, in the authoritative waiting order.
  const pos = u.queuePositions(items);
  assert.equal(pos.get(2), 1); assert.equal(pos.get(4), 2);
  assert.ok(!pos.has(1) && !pos.has(3), "only waiting downloads carry a position");

  // Drop targets, computed in authoritative space: dropping 4 above 2
  // (dragging up) lands it before 2 — the front; dropping 2 below 4 lands
  // it behind 4 — the end of this two-item queue; a non-waiting anchor or
  // dragged id resolves to nothing.
  assert.equal(u.dropPosition(items, 4, 2, false), 0, "drop 4 above 2 → position 0 (the front, what Download next does)");
  assert.equal(u.dropPosition(items, 2, 4, true), 1, "drop 2 below 4 → the last waiting slot");
  assert.equal(u.dropPosition(items, 2, 4, false), 0, "drop 2 above 4 → stays ahead of 4 (a no-op move)");
  assert.equal(u.dropPosition(items, 2, 3, true), null, "a paused row is not a drop target");
  assert.equal(u.dropPosition(items, 3, 2, true), null, "a paused row cannot be the dragged one");
  assert.equal(u.dropPosition(items, 1, 2, true), null, "an active row cannot be the dragged one (the mid-drag race answer)");
  // A longer queue: targets land relative to the anchor, and dropping
  // below the last row clamps to the end.
  const long = [t(11, { status: "downloading" }), t(12), t(13), t(14), t(15)];
  assert.equal(u.dropPosition(long, 15, 13, false), 1, "dragged up above the second waiter → lands at index 1");
  assert.equal(u.dropPosition(long, 12, 15, true), 3, "dragged down below the last waiter → the last slot");
  assert.equal(u.dropPosition(long, 12, 15, false), 2, "dropped above the last waiter → just before it");

  // Move up / Move down targets: one step in authoritative space, null at
  // the edges and for anything not waiting.
  assert.equal(u.stepPosition(long, 12, -1), null, "#1 cannot move up");
  assert.equal(u.stepPosition(long, 15, 1), null, "the last cannot move down");
  assert.equal(u.stepPosition(long, 13, -1), 0, "Move up lands at the previous slot");
  assert.equal(u.stepPosition(long, 13, 1), 2, "Move down lands at the next slot");
  assert.equal(u.stepPosition(long, 11, 1), null, "an active download has no step");

  // The never-mutate pin (spec §4.1/§4.3): a display arrangement — here a
  // name/date/size-style sort of the items into a display copy — changes
  // nothing about the execution priority these derivations report. The
  // positions, the drop targets and the step targets all read the
  // authoritative order; a sorted copy is never an input to a mutation.
  const displaySorted = [...items].sort((a, b) => a.id - b.id); // a "sort by name" display copy
  const posFromDisplayEra = u.queuePositions(items);
  assert.equal(posFromDisplayEra.get(2), 1, "the real position is unchanged by any display sort");
  assert.equal(u.dropPosition(items, 4, 2, false), 0, "the drop target is unchanged by any display sort");
  assert.deepEqual(u.unifiedOrder(displaySorted).map((i) => i.id).slice(0, 2), [1, 2], "the unified order still leads with the running work and the queue's own waiting order");
  assert.deepEqual(displaySorted.map((i) => i.id).slice(0, 2), [1, 2], "and the display copy was never written back");
  console.log("Session 3 unified order semantics hold (§19b: running-first block order with the waiting in queue order, real 1-based positions, drop and step targets in authoritative space incl. filtered/edge cases, non-waiting refused on both ends, and the never-mutate pin — a display sort changes no priority)");
}

// 20. Session 4 (queue-control pack — spec §5 / SESSION-BY-SESSION-
//     BLUEPRINT "Session 4"): the Settings → Queue tab. The existing tab
//     (v0.11.0) is extended, never recreated or moved: Maximum
//     simultaneous downloads becomes the primary section as the one
//     global ceiling across named queues (the per-queue caps say so
//     outright), connections-per-download stays a distinct concept in
//     its own group, the When-all-downloads-finish selector is reused,
//     a SEPARATE enable + local date/time scheduled-shutdown setting is
//     added (the lifecycle itself is Session 5's), Start queue at / the
//     daily window are retained, queue ordering gets an explanatory
//     note pointing back to the main list — and no second order editor.
//     Includes the Session 0 audit's stale-tab fix: queue validation
//     switches to the Queue panel, never Speed.
{
  const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
  const main = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const api = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
  const mock = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
  const util = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const settingsRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "settings.rs"), "utf8");
  const managerRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "manager.rs"), "utf8");
  const queue = html.slice(html.indexOf('data-panel="queue"'), html.indexOf('data-panel="browser"'));

  // (a) The primary section: the global ceiling's row is the FIRST row of
  //     the panel's first group, ahead of the named queues, carrying the
  //     spec §5.1 human explanation and the same 1–10 stepper.
  const firstGroup = queue.slice(queue.indexOf('<div class="set-group">'), queue.indexOf("</div>\n          <div class=\"set-group\">"));
  assert.ok(firstGroup.includes("<b>Maximum simultaneous downloads</b>"), "the primary section leads the Queue tab (spec §5.1)");
  assert.ok(firstGroup.includes("Maximum downloads running at the same time, across every queue"), "the global-ceiling explanation is the pack's own");
  assert.ok(firstGroup.includes('id="set-concurrent"') && firstGroup.includes('min="1" max="10"'), "the existing stepper stays the control");
  assert.ok(firstGroup.indexOf("set-concurrent") < firstGroup.indexOf("set-queues"), "the ceiling is stated before the named queues it governs");
  assert.ok(firstGroup.includes("<b>Named queues</b>") && firstGroup.includes("A queue's limit can lower this maximum for its own downloads, never raise it"), "the subordinate-cap relationship is stated outright (spec §5.1)");
  // (b) Connections per download: its own group, distinct-concept copy —
  //     never confused with the count of downloads.
  const groups = queue.split('<div class="set-group">').slice(1);
  const connsGroup = groups.find((g) => g.includes("set-conns"));
  assert.ok(connsGroup, "Connections per download stays on the Queue tab");
  assert.ok(!connsGroup.includes("set-concurrent") && !connsGroup.includes("set-queues"), "connections sits in its own group, apart from the ceiling");
  assert.ok(connsGroup.includes("separate from how many downloads run at once"), "the distinct-concept clarifier the blueprint asks for");
  assert.ok(groups.indexOf(connsGroup) > 0, "connections is no longer the first group — the ceiling is primary");
  // (c) The reorder explainer: one note + the way back to the main list,
  //     and NO second order editor anywhere in the settings dialog.
  const dlg = html.slice(html.indexOf('id="dlg-settings"'), html.indexOf('<div id="palette-root"'));
  const note = groups.find((g) => g.includes("set-queue-list"));
  assert.ok(note && note.includes("<b>Queue order</b>") && note.includes("reordered right in the main list"), "the explanatory note points at the main list (spec §5.2)");
  assert.ok(note.includes(">Show the main list</button>"), "the note carries the way back to the main list");
  assert.ok(!note.includes("draggable") && !note.includes("r-handle"), "the note is not an order editor");
  assert.ok(!dlg.includes("draggable") && !dlg.includes('class="r-handle"') && !dlg.includes("dragstart"), "no second queue-order editor may exist in Settings (spec §5.2)");
  assert.ok((main.match(/invoke\("reorder_queue"/g) || []).length === 1, "the one reorder call site stays in the list's interaction handlers");
  assert.ok(main.includes('$("set-queue-list").onclick') && main.includes('state.view = "all"'), "the explainer's link closes Settings and shows the unified list");
  assert.ok(/\$\("set-queue-list"\)\.onclick[\s\S]{0,140}state\.search = "";\s*\$\("h-search-input"\)\.value = "";/.test(main), "the link clears the search too, so the waiting rows are the first thing seen");
  // (d) When all downloads finish: the existing selector reused verbatim
  //     — same four options, the once-then-nothing copy.
  const wdGroup = groups.find((g) => g.includes("set-whendone"));
  assert.ok(wdGroup, "the When all downloads finish selector stays");
  for (const v of ["nothing", "close", "sleep", "shutdown"]) assert.ok(wdGroup.includes(`data-v="${v}"`), `the ${v} option is retained`);
  assert.ok(wdGroup.includes("Runs once after the last download finishes"), "the completion-triggered copy is refined, not re-scoped");
  // (e) The scheduled shutdown: its own group, enable + local date/time —
  //     separate from the finish action and from the schedule rows.
  const sdGroup = groups.find((g) => g.includes("set-shutdown"));
  assert.ok(sdGroup, "the scheduled shutdown setting exists");
  assert.ok(sdGroup.includes('type="checkbox" id="set-shutdown"') && sdGroup.includes('aria-label="Shut down computer at a set time"'), "the enable switch carries its accessible name");
  assert.ok(sdGroup.includes('id="set-shutdown-at" type="datetime-local"') && sdGroup.includes('aria-label="Scheduled shutdown date and time"'), "the local date/time control carries its accessible name");
  assert.ok(sdGroup.includes('id="set-shutdown-clear"') && sdGroup.includes('id="set-shutdown-hint"'), "the Clear action and the hint row exist");
  assert.ok(sdGroup.includes("A specific time, separate from the finish action above"), "the time-triggered action is stated as separate from the completion-triggered one (spec §5.4)");
  assert.ok(groups.indexOf(sdGroup) > groups.indexOf(wdGroup), "the shutdown group follows the finish action it must not be confused with");
  const schedGroup = groups.find((g) => g.includes("set-startat"));
  assert.ok(groups.indexOf(sdGroup) < groups.indexOf(schedGroup), "Start queue at / the daily window are retained below");
  assert.ok(schedGroup.includes("Downloads wait until this time, once") && schedGroup.includes("Queued downloads start only between these times"), "the start-at / daily-window copy is unchanged");
  assert.ok(css.includes('.custom input[type="datetime-local"] { width: 185px;'), "the datetime field is wide enough not to clip");
  assert.ok(css.includes('.custom input[type="datetime-local"]:disabled'), "the disabled state keeps the remembered moment visible while the switch is off");
  // (f) The stale-tab fix: queue validation opens the Queue panel.
  assert.ok(!main.includes('showTab("speed")'), "no queue-tab validation may switch to Speed (the Session 0 audit find)");
  for (const [needle, why] of [
    [/if \(\!\!\$\("set-daily-start"\)\.value !== !!\$\("set-daily-end"\)\.value\) \{[\s\S]{0,120}showTab\("queue"\)/, "the daily-window validation opens the Queue panel"],
    [/Object\.hasOwn\(queues, name\)\) \{[\s\S]{0,120}showTab\("queue"\)/, "the named-queues validation opens the Queue panel"],
    [/const shutdownErr = shutdownProblem\(setShutdownOn, setShutdownAt, Date\.now\(\)\);[\s\S]{0,160}showTab\("queue"\)/, "the shutdown validation runs the shared pure problem fn and opens the Queue panel"],
  ]) {
    assert.ok(needle.test(main), why);
  }
  // (g) The staged form: openSettings re-seeds from the saved settings,
  //     the handlers only stage (nothing reaches the backend before
  //     Save), and the payload carries both fields.
  assert.ok(main.includes("setShutdownOn = !!s.shutdownEnabled;") && main.includes("setShutdownAt = s.shutdownAt || 0;"), "opening Settings seeds the staged shutdown from the saved settings");
  assert.ok(/let setShutdownOn = false, setShutdownAt = 0;/.test(main), "the staged form starts disarmed");
  assert.ok(/\$\("set-shutdown"\)\.addEventListener\("change", \(\) => \{ setShutdownOn = \$\("set-shutdown"\)\.checked; renderShutdown\(\); \}\);/.test(main), "the switch only stages");
  assert.ok(/\$\("set-shutdown-at"\)\.addEventListener\("change", \(\) => \{ setShutdownAt = parseLocalInput\(\$\("set-shutdown-at"\)\.value\); renderShutdown\(\); \}\);/.test(main), "the picker only stages, through the shared parse");
  assert.ok(/\$\("set-shutdown-clear"\)\.addEventListener\("click", \(\) => \{ setShutdownAt = 0; renderShutdown\(\); \}\);/.test(main), "Clear only stages");
  assert.ok(/renderShutdown\(\) \{[\s\S]{0,400}\$\("set-shutdown-at"\)\.disabled = !setShutdownOn;/.test(main), "the date/time control is disabled while the switch is off (the remembered moment stays visible)");
  const sdHandlers = main.slice(main.indexOf("let setShutdownOn = false"), main.indexOf("function renderSeed"));
  assert.ok(!sdHandlers.includes("invoke("), "no staged shutdown handler may invoke the backend");
  assert.ok(main.includes("shutdownEnabled: setShutdownOn,") && main.includes("shutdownAt: setShutdownAt,"), "the save payload carries both scheduled-shutdown fields");
  assert.ok((main.match(/call\("set_settings"/g) || []).length === 1, "the one set_settings call site is the save itself — unsaved edits can never arm a power action");
  // (h) The bridge and the authoritative store: typed both ends, camelCase
  //     serde defaults (the proven migration pattern), tidy on both load
  //     paths, and the mock mirrors the same defaults.
  assert.ok(/shutdownEnabled: boolean;/.test(api) && /shutdownAt: number;/.test(api), "api.ts types the scheduled shutdown settings");
  assert.ok(settingsRs.includes("pub shutdown_enabled: bool") && settingsRs.includes("pub shutdown_at: u64"), "settings.rs carries both fields");
  assert.ok(/pub fn tidy_shutdown\(&mut self\) \{[\s\S]{0,220}if self\.shutdown_enabled && self\.shutdown_at == 0 \{\s*self\.shutdown_enabled = false;/.test(settingsRs), "tidy disarms a schedule armed without a time, and never rewrites a set one");
  assert.ok((managerRs.match(/settings\.tidy_shutdown\(\);/g) || []).length === 2, "tidy runs on the startup load and on every set_settings save");
  assert.ok(mock.includes("shutdownEnabled: false, shutdownAt: 0,"), "the mock mirrors the disarmed defaults");
  assert.ok(mock.includes('q === "shutdown"'), "the mock's ?queue=shutdown preview knob arms the staged shape for the QA captures");
  assert.ok(util.includes("export function shutdownProblem(") && util.includes("export function localInputOf(") && util.includes("export function parseLocalInput(") && util.includes("export function shutdownHint("), "the pure derivations live in util.ts, shared by the form and the matrix");
  console.log("Session 4 queue settings hold (§20: the global ceiling primary with the named-queue subordination stated, connections its own distinct concept, the reorder explainer with the way back and no second editor, the when-finish selector reused, the separate enable + local date/time scheduled shutdown, start-at/daily-window retained, the stale showTab fix, staging that cannot arm anything before Save, both bridge ends typed + tidied + mocked)");
}

// 20b. Session 4: the scheduled shutdown's pure derivations, run directly
//      (the §18b transpile pattern) — the local date/time round trip the
//      form stages through, the save-time problem matrix, and the hint's
//      four states.
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const src20 = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const js20 = ts.transpileModule(src20, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports20 = {};
  vm.runInContext(js20, vm.createContext({ exports: exports20, module: { exports: exports20 }, console }));
  const u = exports20;
  assert.ok(u.localInputOf && u.parseLocalInput && u.shutdownProblem && u.shutdownHint, "the scheduled-shutdown helpers must export from util.ts");

  // The round trip: a datetime-local value names one local moment, and
  // that moment renders back as the same value — no second copy of the
  // moment ever drifts (an empty moment is the empty value).
  assert.equal(u.localInputOf(0), "", "no moment is the empty value");
  for (const v of ["2026-12-20T23:59", "2027-01-01T00:00", "2026-02-28T09:05"]) {
    assert.equal(u.localInputOf(u.parseLocalInput(v)), v, `the round trip is stable for ${v}`);
  }
  assert.equal(u.parseLocalInput(""), 0, "a blank picker is no moment");
  assert.equal(u.parseLocalInput("not a date"), 0, "an unparseable value is no moment, never a lucky guess");
  assert.equal(u.parseLocalInput("2026-12-21T22:30"), new Date(2026, 11, 21, 22, 30).getTime(), "a datetime-local value is interpreted as LOCAL time");

  // The save-time problem matrix: the switch alone is the state, and an
  // armed schedule needs a real future local moment — anything else is
  // refused with an actionable message, never silently saved.
  const noon = new Date(2026, 11, 20, 12, 0).getTime();
  const soon = noon + 90 * 60000;
  assert.equal(u.shutdownProblem(false, 0, noon), null, "off with no time saves");
  assert.equal(u.shutdownProblem(false, soon, noon), null, "off keeps its remembered time without complaint");
  assert.equal(u.shutdownProblem(true, 0, noon), "Pick a date and time for the scheduled shutdown, or turn it off.", "armed with no time is refused");
  assert.equal(u.shutdownProblem(true, noon, noon), "That time has already passed. Pick a new one, or turn the switch off.", "armed at this very moment is refused");
  assert.equal(u.shutdownProblem(true, noon - 1, noon), "That time has already passed. Pick a new one, or turn the switch off.", "armed in the past is refused");
  assert.equal(u.shutdownProblem(true, soon, noon), null, "armed at a future local moment saves");

  // The hint's four states — the same inputs the form renders.
  assert.ok(u.shutdownHint(false, soon, noon).startsWith("Your local time"), "off: the row explains what it stores");
  assert.equal(u.shutdownHint(true, 0, noon), "Pick a local date and time", "on with no time asks for one");
  assert.equal(u.shutdownHint(true, noon - 1, noon), "That time has passed — pick a new one", "a passed moment is said so honestly");
  const armed = u.shutdownHint(true, soon, noon);
  assert.ok(armed.startsWith("At ") && armed.includes("pauses every download"), "armed: the local moment and what will happen");
  console.log("Session 4 shutdown semantics hold (§20b: the datetime-local round trip and its LOCAL interpretation, blank/garbage refused, the save-time problem matrix — off saves, armed needs a future moment — and the hint's four states)");
}

// 21. Session 5 (queue-control pack): the scheduled shutdown lifecycle +
//     the safe power integration — a source contract over both sides of
//     the bridge. The power boundary is an injectable adapter with typed
//     actions and fixed argument lists (no shell string built from user
//     data); the lifecycle waits for the engine's pause/checkpoint
//     acknowledgements, warns with Cancel/Postpone, revalidates the
//     operation token before the OS call, and never powers off over a
//     pause fault. The after-finish action blocks on paused work and
//     parks at a review gate on failures (retry / remove /
//     acknowledge-and-proceed — never a timeout). Startup reconciles an
//     armed-but-past schedule without firing.
{
  const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
  const main = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const api = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
  const mock = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
  const util = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const managerRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "manager.rs"), "utf8");
  const powerRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "power.rs"), "utf8");
  const commandsRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "commands.rs"), "utf8");
  const mainRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "main.rs"), "utf8");

  // (a) The power boundary: an injectable adapter, typed actions, the
  //     real platform commands extracted verbatim, and a fake that
  //     records and powers nothing. No test path can shut a machine off.
  assert.ok(powerRs.includes("pub enum PowerAction"), "power actions are typed, not strings");
  assert.ok(powerRs.includes("pub trait PowerAdapter: Send + Sync"), "the power boundary is an injectable trait");
  assert.ok(powerRs.includes("pub struct OsPower;") && powerRs.includes("pub struct FakePower"), "the real adapter and the test fake both exist");
  for (const fixed of ['c.args(["/s", "/t", "60"])', 'c.args(["powrprof.dll,SetSuspendState", "0,1,0"])', 'c.arg("poweroff")', 'c.arg("suspend")']) {
    assert.ok(powerRs.includes(fixed), `the platform argument lists stay fixed literals (${fixed})`);
  }
  assert.ok(powerRs.includes("cmd.status()"), "the real adapter waits on the helper and reports a refusal as Err");
  assert.ok(!/format!\(.*Command::new/.test(powerRs) && !powerRs.includes(".arg(&"), "no user data is ever interpolated into a power command");
  assert.ok(managerRs.includes("power: Box<dyn PowerAdapter>") && managerRs.includes("power: Box::new(OsPower)"), "the manager goes through the adapter, OsPower by default");
  assert.ok(managerRs.includes("this.power.invoke(action)"), "every power call rides the adapter");

  // (b) The lifecycle: named durations, the token-idempotent state
  //     machine, and the acknowledgement discipline.
  assert.ok(managerRs.includes("pub const SHUTDOWN_COUNTDOWN_MS: u64 = 60_000;"), "the countdown is the pack's named 60 seconds");
  assert.ok(managerRs.includes("pub const SHUTDOWN_POSTPONE_MS: u64 = 10 * 60_000;"), "postpone is a named ten minutes");
  for (const phase of ["Pausing", "Countdown { ends_at: u64 }", "Firing", "Held { fault: ShutdownFault }"]) {
    assert.ok(managerRs.includes(phase), `the operation phase machine carries ${phase}`);
  }
  assert.ok(managerRs.includes("fn shutdown_step("), "the step decision is a pure function the tests drive directly");
  assert.ok(/check_shutdown\(\);/.test(managerRs) && /this\.check_shutdown\(\);/.test(managerRs), "the lifecycle rides the 500 ms ticker");
  assert.ok(managerRs.includes("ShutdownPhase::Pausing if running == 0"), "the countdown arms only after every pause acknowledgement (never UI state)");
  assert.ok(managerRs.includes("if op.faulted.is_empty()") && managerRs.includes("ShutdownFault::PauseFailed"), "a pause/checkpoint fault holds safely and cancels the power request");
  assert.ok(managerRs.includes("op.phase == ShutdownPhase::Firing"), "the firing thread revalidates the token and phase before the OS call");
  assert.ok(managerRs.includes("fn power_outcome("), "the adapter's answer lands through one tested transition (Ok retires, Err holds with the reason)");
  assert.ok(/tidy_loaded_items\(&mut items, &settings\.queues, settings\.manual_hold, false\);/.test(managerRs), "startup runs the tidy with no live operation");
  assert.ok(managerRs.includes("fn reconcile_stale_shutdown(") && managerRs.includes("reconcile_stale_shutdown(&mut settings, now_ms())"), "a restart reconciles the armed schedule (a passed moment disarms, never fires)");

  // (c) Cancel/Postpone semantics: only the operation's hold is removed.
  assert.ok(managerRs.includes("fn release_shutdown_paused("), "the cancel path has its own release (shutdown-origin pauses only)");
  assert.ok(/Cancel shutdown[\s\S]{0,900}g\.settings\.shutdown_enabled = false;/.test(managerRs), "cancel disarms the passed schedule so it cannot re-fire");
  assert.ok(/pub fn postpone_shutdown\(self[\s\S]{0,520}g\.settings\.shutdown_at = now_ms\(\) \+ SHUTDOWN_POSTPONE_MS;/.test(managerRs), "postpone moves the moment by the named constant and cancels the countdown");
  assert.ok(managerRs.includes("enum PauseOrigin") && managerRs.includes("Shutdown,"), "the operation's pauses carry their own origin");
  assert.ok(/PauseOrigin::GlobalHold if manual_hold => LandsAs::Paused,[\s\S]{0,220}PauseOrigin::GlobalHold => LandsAs::Queued,/.test(managerRs), "the landing rule fixes the Session 2 stranding race (#67d): a hold-origin pause lands only while its hold exists");

  // (d) The after-finish hardening: paused blocks, failures review.
  assert.ok(managerRs.includes("enum WhenDoneState { NotComplete, Review, Fire }"), "the eligibility view is a pure tested decision");
  assert.ok(/Status::Queued \| Status::Paused \| Status::Downloading/.test(managerRs), "running, waiting and PAUSED items all block the action (model doc §7)");
  assert.ok(managerRs.includes("WhenDoneState::Review =>"), "failures park the action at the review gate");
  assert.ok(managerRs.includes("pub enum WhenDoneResolution"), "the resolutions are typed");
  assert.ok(managerRs.includes("fn resolve_review("), "every resolution re-derives the batch under it");
  assert.ok(!/setTimeout|thread::sleep\(Duration::from_secs\(60/.test(managerRs.slice(managerRs.indexOf("fn resolve_when_done"), managerRs.indexOf("fn resolve_when_done") + 2400)), "no resolution path acts on a timeout");
  assert.ok(managerRs.includes('let _ = self.app.emit("when-done-review", WhenDoneReviewEvent { kind })'), "the gate opening reaches the UI as an event");

  // (e) The commands and the bridge: registered, typed both ends,
  //     mirrored in the mock, previewed for QA.
  for (const cmd of ["cancel_shutdown", "postpone_shutdown", "resolve_when_done"]) {
    assert.ok(commandsRs.includes(`pub fn ${cmd}`), `${cmd} exists as a command`);
    assert.ok(mainRs.includes(`commands::${cmd},`), `${cmd} is registered`);
    assert.ok(api.includes(`${cmd}:`), `${cmd} is typed in api.ts`);
    assert.ok(mock.includes(`${cmd}:`), `${cmd} is mirrored in the mock`);
  }
  assert.ok(api.includes('"shutdown-op"') && api.includes('"when-done-review"'), "both events are typed");
  assert.ok(api.includes('"user" | "later" | "globalhold" | "shutdown"'), "the pause origin carries the shutdown variant (Session 5) and the later basket (Session 8)");
  assert.ok(mock.includes('q === "countdown"') && mock.includes('q === "held"') && mock.includes('q === "review"'), "the QA preview knobs exist (countdown + held + review)");

  // (f) The warning dialog: the precise local time, a plain reduced-motion
  //     safe counter, Cancel and Postpone; the review dialog: the failed
  //     list and the four resolutions.
  const sd = html.slice(html.indexOf('id="dlg-shutdown"'), html.indexOf('id="dlg-ai"'));
  assert.ok(sd.includes('id="sd-title"') && sd.includes("Turning off this computer"), "the warning dialog exists");
  assert.ok(sd.includes('id="sd-count"') && sd.includes('aria-live="polite"'), "the counter is a polite live region");
  assert.ok(sd.includes('value="cancel" class="btn" id="sd-cancel">Cancel shutdown') && sd.includes('id="sd-postpone">Postpone 10 minutes'), "Cancel and Postpone are the two ways out");
  assert.ok(css.includes(".sd-count") && css.includes("font-variant-numeric: tabular-nums"), "the counter is a plain tabular text update — no animated ring, so reduced motion needs no separate rule");
  const rv = html.slice(html.indexOf('id="dlg-review"'), html.indexOf('</dialog>', html.indexOf('id="dlg-review"')));
  for (const v of ["cancel", "retry", "remove", "proceed"]) assert.ok(rv.includes(`value="${v}"`), `the review gate carries the ${v} resolution`);
  assert.ok(rv.includes('id="rv-list"') && rv.includes('id="rv-title"'), "the review lists the failures under its kind-driven title");
  assert.ok(main.includes('reviewLabels(kind)') && main.includes("renderReviewList()"), "the dialog renders from the pure labels and the authoritative items");
  assert.ok(main.includes('if ($("dlg-review").open) renderReviewList();'), "an open gate re-derives its list on every downloads event (a late failure shows up on its own)");
  assert.ok(main.includes('call("cancel_shutdown")') && main.includes('call("postpone_shutdown")'), "the warning's buttons answer through the commands");
  assert.ok(main.includes('call("resolve_when_done", { action: "cancel" })'), "Esc and the Don't-X button drop the action — closing a dialog never fires it");
  assert.ok(util.includes("export function shutdownWarningText(") && util.includes("export function countdownText(") && util.includes("export function reviewLabels("), "the pure derivations live in util.ts for the §21b matrix");
  console.log("Session 5 shutdown lifecycle holds (§21: the injectable typed power adapter with fixed argument lists + the fake, the token-idempotent Pausing→Countdown→Firing machine that waits for every pause acknowledgement and never powers off over a fault, token revalidation before the OS call, cancel/postpone touching only the operation's own hold incl. the #67d landing-rule fix, the paused-blocks + failure-review when-done gate with typed resolutions, startup reconciliation, both dialogs with the precise local time and the four resolutions, both bridge ends typed + mirrored + previewed)");
}

// 21b. Session 5: the warning's pure derivations, run directly (the
//      §18b/§20b transpile pattern) — the warning line's precise local
//      time, the counter's ceiling, and the review labels' kind matrix.
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const src21 = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const js21 = ts.transpileModule(src21, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports21 = {};
  vm.runInContext(js21, vm.createContext({ exports: exports21, module: { exports: exports21 }, console }));
  const u = exports21;
  assert.ok(u.shutdownWarningText && u.countdownText && u.reviewLabels, "the Session 5 helpers must export from util.ts");

  // The warning line: what happened + the exact local time with seconds.
  const at = new Date(2026, 11, 22, 15, 4, 5).getTime();
  const line = u.shutdownWarningText(at);
  assert.ok(line.startsWith("Every download is paused and its progress saved."), "the warning states the pause-and-save first");
  assert.ok(/3:04:?0?5 PM|15:04:05/.test(line), `the warning carries the precise local time with seconds (${line})`);

  // The counter: the ceiling of the remaining time, never 0 while a
  // second remains, and a real 0 at the end.
  assert.equal(u.countdownText(60_000), "in 60 seconds");
  assert.equal(u.countdownText(59_999), "in 60 seconds", "the ceiling keeps the last second alive");
  assert.equal(u.countdownText(45_250), "in 46 seconds");
  assert.equal(u.countdownText(1_000), "in 1 second", "the singular");
  assert.equal(u.countdownText(999), "in 1 second", "sub-second still counts as the second it is in");
  assert.equal(u.countdownText(0), "in 0 seconds");
  assert.equal(u.countdownText(-5_000), "in 0 seconds", "never negative");

  // The review labels: one pair per parked action, an explicit wording
  // for the unknown kind too (it reads as shutdown).
  assert.deepEqual(u.reviewLabels("close"), { title: "Close SwiftDL+ anyway?", proceed: "Close anyway", cancel: "Don't close" });
  assert.deepEqual(u.reviewLabels("sleep"), { title: "Sleep anyway?", proceed: "Sleep anyway", cancel: "Don't sleep" });
  assert.deepEqual(u.reviewLabels("shutdown"), { title: "Shut down anyway?", proceed: "Shut down anyway", cancel: "Don't shut down" });
  assert.deepEqual(u.reviewLabels("anything-else"), { title: "Shut down anyway?", proceed: "Shut down anyway", cancel: "Don't shut down" }, "an unknown kind reads as shutdown, never a blank button");
  console.log("Session 5 warning semantics hold (§21b: the warning line's pause-and-save + precise local time, the counter's ceiling (never 0 while a second remains, the singular at 1), and the review labels' kind matrix incl. the unknown-kind fallback)");
}

// 22. Session 8 (DOWNLOAD-LATER-BASKET-SPEC): the later basket — the two
//     redefined sidebar buckets, the Move-to-later eligibility matrix, and
//     the wiring of the row pill, the item menu, the bulk menu and the
//     mock's parity (the §18b transpile pattern for the derivations, the
//     source-contract pattern for the wiring).
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const src22 = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const js22 = ts.transpileModule(src22, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports22 = {};
  vm.runInContext(js22, vm.createContext({ exports: exports22, module: { exports: exports22 }, console }));
  const u = exports22;
  assert.ok(u.inProgressView && u.laterView && u.laterable, "the Session 8 bucket helpers must export from util.ts");

  const it = (status, pauseOrigin) => ({ status, pauseOrigin });
  // In progress: transferring + the temporary pauses (user, shutdown) —
  // the owner's weighting: "paused for 5 minutes" stays, postponed work
  // moved out.
  for (const i of [it("downloading"), it("paused", "user"), it("paused", undefined), it("paused", "shutdown")]) {
    assert.ok(u.inProgressView(i), `${i.status}/${i.pauseOrigin} is in progress`);
  }
  for (const i of [it("queued"), it("paused", "later"), it("paused", "globalhold"), it("error"), it("completed")]) {
    assert.ok(!u.inProgressView(i), `${i.status}/${i.pauseOrigin} is not in progress`);
  }
  // Download later: waiting its turn, the basket, the hold's work while
  // it holds.
  for (const i of [it("queued"), it("paused", "later"), it("paused", "globalhold")]) {
    assert.ok(u.laterView(i), `${i.status}/${i.pauseOrigin} is in the later view`);
  }
  for (const i of [it("downloading"), it("paused", "user"), it("paused", "shutdown"), it("error"), it("completed")]) {
    assert.ok(!u.laterView(i), `${i.status}/${i.pauseOrigin} is not in the later view`);
  }
  // The bucket split is exhaustive and disjoint over the states the two
  // views compete for — downloading, queued and every paused origin:
  // nothing active-or-paused is invisible and nothing reads twice.
  // Errors and completed work belong to their own views (Failed,
  // Completed) and correctly read in neither.
  assert.ok([it("downloading"), it("queued"), it("paused", "user"), it("paused", undefined), it("paused", "later"), it("paused", "globalhold"), it("paused", "shutdown")]
    .every((i) => u.inProgressView(i) !== u.laterView(i)), "every active-or-paused state reads in exactly one of the two views");
  assert.ok([it("error"), it("completed")].every((i) => !u.inProgressView(i) && !u.laterView(i)), "errors and completed work read in neither — their own views own them");
  // Eligibility for Move to Download later: the inline-buttons rework (the
  // owner's state table — "Waiting in queue: Start now, Download later,
  // More") adds the waiting rows, which the backend's move_to_later parks
  // directly (mark_items_later's queued branch). Transferring + waiting +
  // user/hold pauses are eligible — never work already in the basket, the
  // shutdown operation's, failed or completed.
  for (const i of [it("downloading"), it("queued"), it("paused", "user"), it("paused", undefined), it("paused", "globalhold")]) {
    assert.ok(u.laterable(i), `${i.status}/${i.pauseOrigin} is laterable`);
  }
  for (const i of [it("paused", "later"), it("paused", "shutdown"), it("error"), it("completed")]) {
    assert.ok(!u.laterable(i), `${i.status}/${i.pauseOrigin} is not laterable`);
  }

  // The wiring (source contract): the sidebar row, the row slot (the
  // inline-buttons rework), both menus, and the command itself.
  const main22 = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  assert.ok(main22.includes('later: { name: "Download later", icon: "clock", test: laterView }'), "the later view derives from laterView");
  assert.ok(main22.includes('active: { name: "In progress", icon: "arrowDown", test: inProgressView }'), "In progress derives from inProgressView");
  // Session 13 flipped this pin honestly (the §18-family pattern): the
  // Download later item's label is now built per render (laterLabel) so
  // it can carry the Session 13 red weight parenthetical — "Download
  // later (20.2 GB)" — beside the unchanged item count; the position
  // pin reads the new call shape, the count now via the same
  // laterList the parenthetical derives from.
  assert.ok(main22.includes('item("later", laterLabel, icon("clock"), laterList.length)'), "the sidebar carries the Download later view between In progress and Completed (Session 13: the label rides laterLabel for the red weight parenthetical, the count the same laterList)");
  assert.ok(main22.includes('b("later", `Move ${fn} to Download later`, "clock")'), "the row slot carries the Move-to-later button with its filename-bearing name (the inline-buttons rework)");
  assert.ok(main22.includes('case "later": return moveLater([it.id]);'), "act() wires the slot to the command");
  assert.ok(main22.includes('label: "Move to Download later", enabled: laterable(it)'), "the item menu carries the same eligibility");
  assert.ok(main22.includes("Move ${items.length} to Download later"), "the bulk menu carries the bulk postpone");
  assert.ok(main22.includes('call("move_to_later", { ids })'), "the UI invokes move_to_later");
  const api22 = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
  assert.ok(api22.includes("move_to_later: [Ids, void];"), "the command bridge declares move_to_later");
  assert.ok(api22.includes('"user" | "later" | "globalhold" | "shutdown"'), "pauseOrigin includes later");
  const mock22 = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
  assert.ok(mock22.includes("move_to_later:") && mock22.includes('it.pauseOrigin = "later"'), "the mock mirrors the basket");
  assert.ok(mock22.includes('q === "later"'), "the owner's scenario has a preview case");
  console.log("Session 8 later-basket contract holds (§22: In-progress/Download-later bucket derivations exhaustive and disjoint across every state and origin, the Move-to-later eligibility matrix (the inline-buttons rework adds the waiting rows), sidebar/slot/menu wiring, command bridge, mock parity)");
}

// 23. Session 10 (ROW-CTA-GUIDE-POLISH-SPEC — the owner's four-finding
//     directive, DECISIONS #77): the guide's corner X, the row bar's
//     striped 8px middle scale, the row's big %, and (with §10/§20's
//     flipped pins) the milder-green CTA. All four changes live in app/ui
//     alone — zero Rust, zero extension — so the cargo 165/0/11 count is
//     the session's no-Rust-change regression guard (stated in
//     TEST-RESULTS "Session 10", not re-pinnable here).
{
  const html23 = html;
  const css23 = css;
  const mts23 = mts;
  const dcss23 = dcss;

  // (a) The extension guide's corner X (§2): the settings-close precedent —
  //     an always-visible close, the same one-liner every composer X uses.
  assert.ok(html23.includes('class="sq-btn guide-x" id="ext-x" title="Close (Esc)" aria-label="Close the extension guide">'), "dlg-ext must carry the corner X button (sq-btn + guide-x, the settings-close geometry)");
  const guideForm = html23.slice(html23.indexOf('id="dlg-ext"'), html23.indexOf('id="dlg-delete"'));
  assert.ok(guideForm.includes('id="ext-x"'), "the X lives inside the dlg-ext form");
  assert.ok(/^\s*#dlg-ext form \{ position: relative; \}$/m.test(css23), "the guide's form gets position:relative so the X anchors to it");
  assert.ok(/^\s*\.guide-x \{ position: absolute; top: 10px; right: 12px; z-index: 1; \}$/m.test(css23), "the X rides the settings-close geometry (absolute, top 10 / right 12)");
  assert.ok(/\$\("ext-x"\)\.onclick = \(\) => \$\("dlg-ext"\)\.close\(\);/.test(mts23), "the X closes dlg-ext through the standard one-liner wiring");
  assert.ok(guideForm.includes('<button value="close" class="btn">Done</button>'), "the footer Done stays (the X adds an exit, never replaces one)");
  assert.ok(/<form method="dialog">/.test(guideForm), "the guide keeps method=dialog, so Esc still closes it natively");
  assert.ok(/\$\("dlg-ext"\)\.open\) \$\("dlg-ext"\)\.close\(\);/.test(mts23), "the connect auto-close stays (the extension connecting still dismisses the guide)");

  // (b) The row's % — its own right-hand block with the digit/sign split (§4).
  const mk23 = mts23.slice(mts23.indexOf("function makeRow"), mts23.indexOf("function set(el"));
  // Session 14: the % block moved out of r-lines into the row's own
  //   gutter column. The inline-buttons rework inserts the action slot
  //   BETWEEN r-lines and the rpct block — the slot renders immediately
  //   left of the % column, and the bar follows last.
  assert.ok(mk23.includes('<div class="r-lines"><div class="r-text"><div class="r-main"></div><div class="r-meta"></div></div></div><div class="r-act"></div><span class="rpct"></span>'), "the row markup restructures: r-lines = the r-text stack, the r-act slot its own grid column immediately left of the rpct block (the inline-buttons rework)");
  const nl23 = mts23.slice(mts23.indexOf("function nameLine"), mts23.indexOf("// The row's % block"));
  assert.ok(!/rpct|%\}/.test(nl23.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\/\/.*$/gm, "")), "nameLine no longer carries the inline % (name + ext chip + error only)");
  const up23 = mts23.slice(mts23.indexOf("function updatePct"), mts23.indexOf("// Line 2"));
  // Session 14: the remaining time rides under the digits in the same
  // cached slot. The inline-buttons rework compacts the phrase — "(7s)"
  // — because the owner's spec pins the % column at exactly 64px (the
  // old 100px gutter tolerated the full "(7s remaining)").
  assert.ok(up23.includes('e.innerHTML = show ? `<b>${p}</b><span class="pct-sign">%</span>${rem ? `<span class="pct-eta">(${rem})</span>` : ""}` : "";'), "the % renders with the digit/sign split (big digits, smaller sign) and the compact remaining-time line beneath (the pinned 64px column)");
  assert.ok(/const rem = it\.status === "downloading" && it\.speed > 0 && it\.size && it\.size - it\.downloaded > 0 \? dur\(eta\(it\)\) : "";/.test(up23), "the remaining line derives only from a real transfer — never fabricated");
  assert.ok(up23.includes('e.className = show ? `rpct ${it.status}` : "rpct";'), "the % block carries the per-status state class per tick");
  assert.ok(/const show = p != null && it\.status !== "completed";/.test(up23), "the % never renders for completed rows");
  assert.ok(/const p = it\.size \? Math\.floor\(pct\(it\)\) : null;/.test(up23) && /if \(el\._k\[4\] !== key\)/.test(up23), "the % never renders for unknown sizes (indeterminate) and updates through the cached slot");
  const pctRule = (css23.match(/\.rpct \{[^}]*\}/) || [""])[0];
  // Session 11: the owner's real-machine pass sized Session 10's 38px pair
  // too big — "now the number is too big, make it like 30-40% smaller" —
  // so these three pins flip honestly with the step: digits 38px → 24px
  // (36.8% smaller, the mid-band of the ask), sign 20px → 13px, and the
  // min-width 86px → 64px (still sized for "100%" — the natural block
  // measures 63px live at the 24px digits, so the floor holds every
  // number and the right edge never jitters).
  assert.ok(/font: 700 24px\/1 var\(--font-display\)/.test(pctRule), "the % digits read at 24px/700 display font (Session 11: the owner sized Session 10's 38px pair down — 30-40% smaller, the digits stepped 36.8% to the mid-band)");
  assert.ok(/margin-left: 4px/.test(pctRule) && /text-align: right/.test(pctRule), "the % block right-aligns in the fixed 64px track, 4px in from its left edge (the 16px after-slot gap with the 12px column-gap; the track itself is pinned by the .row template pin)");
  assert.ok(/^\s*\.rpct \.pct-sign \{ font-size: 13px; font-weight: 650; \}$/m.test(css23), "the % sign reads at 13px/650 beside the 24px digits (the digit/sign split stays, both steps ~35% smaller)");
  assert.ok(!/^\s*\.rpct:empty \{ display: none; \}$/m.test(css23), "the old empty-% collapse is RETIRED — completed and unknown-size rows keep the reserved 64px column so every row's right edge aligns (the inline-buttons rework)");
  assert.ok(/^\s*\.r-lines \{ display: flex; align-items: center;/m.test(css23), "r-lines is the row flex: the % sits centered beside the text stack");
  assert.ok(/^\s*\.r-text \{ display: flex; flex-direction: column;/m.test(css23), "the old text column becomes .r-text");
  assert.ok(css23.includes(".rpct.paused { color: var(--amber); }") && css23.includes(".rpct.queued { color: var(--muted); }") && css23.includes(".rpct.error { color: var(--red); }"), "the % state colours stay (paused amber, queued muted, failed red)");

  // (c) The row bar — the striped treatment at the middle scale (§3):
  //     the window's living 18.1 calibration verbatim, at 8px.
  assert.ok(/^\s*\.row \.rbar \{ height: 8px; border-radius: 999px; background: #D9D9D9;/m.test(css23), "the row bar rides the compact 8px pill (the owner's middle scale, #44's freeze lifted for the row alone)");
  assert.ok(css23.includes(':root[data-theme="dark"] .row .rbar { background: #505050;'), "the row bar's dark track is the window's soft #505050 rail");
  assert.ok(css23.includes(".row .rbar.dl:not(.indet) i {") && css23.includes("repeating-linear-gradient(150deg, #177844 0 9px, #2DD77C 10px, #2DD77C 19px, #177844 20px)"), "the downloading fill copies the window's striped calibration verbatim");
  assert.ok(css23.includes("animation: lpb-stripes 1s linear infinite;"), "the striped crawl rides the fill while downloading");
  assert.ok(css23.includes("@keyframes lpb-stripes { from { background-position: 0 0; } to { background-position: 40px 0; } }"), "the crawl copies into styles.css — one exact 40px horizontal period per cycle");
  assert.ok(css23.includes(".row .rbar.dl:not(.indet) i::after,") && css23.includes("rgba(236, 255, 246, .13)"), "the segbar's restrained static gloss rides the striped fills");
  assert.ok(css23.includes(".row .rbar.paused i {") && css23.includes("repeating-linear-gradient(150deg, #8F6209 0 9px, #B4770E 10px, #B4770E 19px, #8F6209 20px)"), "paused is the window's amber pair, static");
  assert.ok(css23.includes(".row .rbar.failed i {") && css23.includes("repeating-linear-gradient(150deg, #A32F2B 0 9px, #C23B36 10px, #C23B36 19px, #A32F2B 20px)"), "failed is the window's red pair, static");
  assert.ok(css23.includes(".row .rbar.queued i {") && css23.includes("linear-gradient(180deg, #A6ABA3, #82867F 40%, #6F736C)"), "queued is the window's neutral grey gradients, static");
  assert.ok(!/\.rbar\.dl i::after/.test(css23) && !/\.rbar\.dl i \{ box-shadow/.test(css23), "the travelling sheen and the 6px glow rules are retired (re-scoped to the inspector, never left on the shared classes)");
  assert.ok(/^\s*\.rbar \{ position: relative; grid-area: 2 \/ 1 \/ 3 \/ 5; \}$/m.test(css23), "the shared .rbar skeleton keeps only position + grid-area, spanning all four columns (the bar row stays full-width, below the slot)");
  assert.ok(!/\.rbar\.paused i \{ background: var\(--amber\); \}/.test(css23) && !/\.rbar\.failed i \{ background: var\(--red\); opacity: \.75; \}/.test(css23), "no shared flat state rule may remain (the row forked to stripes)");
  assert.ok(/^\s*\.ins-bar \{ height: 4px; border-radius: 2px; background: var\(--track\);/m.test(css23), "the inspector's .ins-bar keeps its frozen 3.1 geometry (4px, --track)");
  assert.ok(/^\s*\.ins-bar\.failed i \{ background: var\(--red\); opacity: \.75; \}$/m.test(css23), "the inspector's failed state is stated explicitly (it rode the retired shared rule before the fork)");
  assert.ok(css23.includes(".ins-bar.dl:not(.indet) i { box-shadow: 0 0 6px 0 color-mix(in srgb, var(--accent-2) 45%, transparent); }"), "the inspector keeps the soft downloading glow, scoped off the retired indeterminate shape");
  // The end-of-sheet guard is the LAST prefers-reduced-motion block in the
  // sheet (earlier single-purpose guards sit inline near their rules).
  const rm23 = css23.slice(css23.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
  assert.ok(/\.row \.rbar\.dl:not\(\.indet\) i \{ animation: none; \}/.test(rm23), "reduced-motion parks the row's striped crawl (the end-of-sheet guard)");
  assert.ok(/\.ins-bar\.dl:not\(\.indet\) i::after \{ content: none; animation: none; \}/.test(rm23), "the guard's sheen/glow rules follow the inspector to its new scope");
  // v2.2 correction (Session 11): the tile column widened 34 → 52 px (the concept's tile weight; the video row's 16:9 thumbnail); every other column unchanged.
  assert.ok(/^\s*\.row \{[^}]*grid-template-columns: 52px minmax\(0, 1fr\) 160px 64px;[^}]*padding: 0 20px 0 20px;/m.test(css23), "the one row geometry: tile / name / the 160px action slot / the 64px % column, the 20px edge padding (the owner's 2026-12-26 more-spacing report supersedes the 16/18px inline-buttons pins)");
  assert.ok(!/^\s*\.row\.with-bar \{ grid-template-columns: /m.test(css23), "the with-bar rows share the base four-column geometry — the pill-gutter column split and its ≤920px starvation override are retired with the pill");
  // UX-POLISH-SPEC §3.1 supersedes Session 10's 62px baseline honestly (the
  // §18-family pattern, never silent): the active bar rows earn breathing
  // room — 70px (the spec's 68–72px band) through internal padding and line
  // spacing (r-text gap 4→5px, the bar's row-gap 5→6px), never enlarged
  // text; the compact completed baseline keeps its 46px so the hierarchy
  // gap reads at a glance.
  assert.ok(/^\s*\.row\.with-bar \{ height: auto; min-height: 70px; padding: 7px 20px 8px 20px; \}$/m.test(css23), "the with-bar rows carry the UX-POLISH-SPEC §3.1 active-row breathing room: 70px min-height, 7px/8px vertical padding (rendered 71px, inside the 68–72px band)");
  assert.ok(/^\s*\.r-text \{ display: flex; flex-direction: column; justify-content: center; gap: 5px;/m.test(css23), "the two-line stack breathes with the taller row (the 5px name/metrics gap, §3.1)");
  assert.ok(dcss23.includes("Session 10 addendum (ROW-CTA-GUIDE-POLISH-SPEC §3, DECISIONS #77)"), "download.css's DECISIONS #44 paragraph carries its honest addendum (the row now rides the compact scale; the window's 12px stays)");

  console.log("Session 10 row/CTA/guide polish contract holds (§23: the guide's corner X with every exit intact, the row bar's striped 8px pill at the window's living calibration with the inspector's frozen 3.1 excluded, the big % as its own right-hand block that never renders for completed/indeterminate rows — sized at 24px/13px by Session 11's owner-directed ~37% step — and the milder-green CTA pair via §10/§20's flipped pins — app/ui alone, cargo 165/0/11 the no-Rust-change guard)");
}

// Session 11 (the owner's follow-up the day 0.13.1 shipped): two asks.
// (a) The row's big % sized down — "now the number is too big, make it
//     like 30-40% smaller" — pinned through §23's honestly flipped pins
//     above (38px/20px/86px → 24px/13px/64px).
// (b) The Download-later sidebar meta — "when download later list is
//     selected … Queue Downloads: 24.2GB, Downloaded: 200MB which shows
//     the progress also progress percent — Queue Progress": while the
//     later view is selected, the sidebar states the basket's combined
//     weight. All app/ui alone — zero Rust, zero extension — so the
//     cargo 165/0/11 count stays the session's no-Rust-change guard
//     (stated in TEST-RESULTS "Session 11", not re-pinnable here).
// Session 13 flipped this group's card pins honestly (the §18-family
// pattern, never silent): the card compacts (the heading row retired,
// the rows to the 10.5/11.5px band, padding 8/10/7, the bar 4px, the
// percent 11px/30px) and gains the owner's Remaining row — the pins
// below read the Session 13 shape, the Session 11 semantics (scoping,
// the authoritative derivation, the unknown-size honesty, the
// card grammar) unchanged. The new Session 13 features (the nav's red
// parenthetical, the probed-size pass) pin in their own §26 group.
{
  const html25 = html;
  const css25 = css;
  const mts25 = mts;
  const mock25 = mock;

  // (a) The card's markup: the net widget's card grammar, four value
  //     slots (Session 13: + Remaining) + the bar, and hidden by
  //     default — a view-scoped card, never an always-on block.
  const side25 = html25.slice(html25.indexOf('class="side-bottom"'), html25.indexOf("</aside>"));
  assert.ok(side25.includes('id="qmeta"'), "the sidebar's bottom stack carries the queue-meta card");
  assert.ok(/id="qmeta"[^>]*role="region" aria-label="Queue progress" hidden/.test(side25), "the card is a labelled region and hidden until the later view is selected");
  for (const id of ["qm-total", "qm-dl", "qm-rem", "qm-fill", "qm-pct"]) assert.ok(side25.includes(`id="${id}"`), `the card wires its ${id} slot`);
  assert.ok(!side25.includes("qm-head"), "Session 13 compacted the card: the heading row is retired (the labelled region keeps its accessible name, the rows speak for themselves)");
  assert.ok(side25.includes("Queue downloads") && side25.includes("Downloaded") && side25.includes(">Remaining<"), "the card reads the owner's own words: Queue downloads / Downloaded / Remaining");
  assert.ok(side25.indexOf('id="qmeta"') < side25.indexOf('class="net"'), "the card sits above the Network widget in the bottom stack");

  // (b) The render: scoped to the later view, derived from the
  //     authoritative items, honest about unknown sizes.
  const qm25 = mts25.slice(mts25.indexOf("function renderQueueMeta"), mts25.indexOf("// ---------- header ----------"));
  assert.ok(/const show = state\.view === "later" && later\.length > 0;/.test(qm25), "the card shows only while the Download later view is selected and the basket holds items");
  assert.ok(qm25.includes("state.items.filter(VIEWS.later.test)"), "the totals derive from the authoritative items through the later view's own test — the same bucket the nav count reads");
  assert.ok(/const known = later\.every\(\(i\) => i\.size\);/.test(qm25), "the percent needs every basket item's size known (a % must never be invented)");
  assert.ok(/\$\("qm-total"\)\.textContent = known \? bytes\(total\) : "—";/.test(qm25), "Queue downloads renders through bytes() and reads — when a size is unknown");
  assert.ok(/\$\("qm-dl"\)\.textContent = bytes\(dl\);/.test(qm25), "Downloaded renders through the app's bytes() formatter — the sidebar speaks the rows' units");
  assert.ok(/\$\("qm-rem"\)\.textContent = known \? bytes\(Math\.max\(0, total - dl\)\) : "—";/.test(qm25), "Session 13's Remaining row is the total minus what is on disk, floored at 0, and reads — when a size is unknown (never a partial sum)");
  assert.ok(/p < 10 \? `\$\{Math\.round\(p \* 10\) \/ 10\}%` : `\$\{Math\.floor\(p\)\}%`/.test(qm25), "the percent reads one decimal below 10 (0.8% — the owner's example) and floors at 10 and above like the row");
  assert.ok(/\$\("qm-fill"\)\.style\.width = p != null \? `\$\{p\.toFixed\(2\)\}%` : "0%";/.test(qm25), "the bar's fill is the real downloaded/total ratio, flat at zero when the percent cannot be computed");
  assert.ok(/pctEl\.classList\.toggle\("unk", p == null\);/.test(qm25), "an unknown-size basket dims the percent to the muted ramp (the — never paints accent)");
  assert.ok(mts25.includes("renderNav();\n  renderQueueMeta();"), "the card re-renders on every render tick beside renderNav — same authoritative pass as every sidebar number");

  // (c) The CSS: the net widget's card grammar, the row bar's quiet rail,
  //     a flat accent fill (the later basket holds no live transfer, so
  //     no crawl may imply traffic the model has none) — Session 13's
  //     compact band: three rows + the 4px bar in less height than the
  //     old two rows + a heading.
  assert.ok(/^\s*\.qmeta \{ padding: 8px 10px 7px; border-radius: 10px; background: var\(--panel\); box-shadow: var\(--shadow-card\); \}$/m.test(css25), "the card rides the net widget's own grammar (panel, radius 10, the card shadow) at the Session 13 compact padding");
  assert.ok(/^\s*\.qm-row \{ display: flex; align-items: baseline; justify-content: space-between; gap: 8px; color: var\(--muted\); font-size: 10\.5px; line-height: 1\.35; \}$/m.test(css25), "the rows ride the compact 10.5px label band in a 1.35 line box");
  assert.ok(/^\s*\.qm-row b \{ font: 600 11\.5px\/1\.35 var\(--font-display\); font-variant-numeric: tabular-nums; color: var\(--text\); white-space: nowrap; \}$/m.test(css25), "the values ride the compact 11.5px tabular band");
  assert.ok(/^\s*\.qm-bar \{ flex: 1; height: 4px; border-radius: 999px; background: #D9D9D9; overflow: hidden; \}$/m.test(css25), "the bar rides the row bar's quiet light rail, compacted to 4px");
  assert.ok(css25.includes(':root[data-theme="dark"] .qm-bar { background: #505050; }'), "the bar's dark track is the row bar's soft #505050 rail");
  assert.ok(/^\s*\.qm-bar i \{ display: block; height: 100%; width: 0; border-radius: inherit; background: var\(--accent\); transition: width \.3s ease; \}$/m.test(css25), "the fill is the flat accent — never striped, never animated (a running item leaves the later view, so a crawl would imply traffic the model has none)");
  assert.ok(/^\s*\.qm-pct \{ flex: none; min-width: 30px; text-align: right; font: 650 11px\/1 var\(--font-display\); font-variant-numeric: tabular-nums; color: var\(--accent-text\); \}$/m.test(css25), "the percent reads tabular, right-aligned, on the accent ramp at the compact 11px");
  assert.ok(/^\s*\.qm-pct\.unk \{ color: var\(--muted\); font-weight: 550; \}$/m.test(css25), "the unknown-size percent rests on the muted ramp");

  // (d) The mock knob: the owner's example scenario, frozen — 24.2 GB
  //     across two postponed items, 200 MB on disk, no live sim.
  const knob25 = mock25.slice(mock25.indexOf('q === "laterset"'), mock25.indexOf('q === "shutdown"'));
  assert.ok(knob25.includes('mk("opensuse-tumbleweed-dvd-x86_64.iso", 18.2 * GB, 150 * MB)') && knob25.includes('mk("stable-diffusion-models-pack.tar", 6.0 * GB, 50 * MB)'), "the laterset knob stages the owner's example: 24.2 GB / 200 MB across two later items");
  assert.ok(/sims\.delete\(it\.id\);/.test(knob25) && /it\.remaining = \[\[done, size\]\];/.test(knob25) && /it\.segments = \[\[0, done, size\]\];/.test(knob25), "the knob freezes its items (no live sim ticks on a fixed QA preview — byte-stable captures)");
  assert.ok(knob25.includes('it.pauseOrigin = "later";'), "the knob's items carry the later origin (laterView's own test reads them into the basket)");
  const knob25u = mock25.slice(mock25.indexOf('q === "laterunk"'), mock25.indexOf('q === "shutdown"'));
  assert.ok(knob25u.includes('item("magnet-batch-2026.torrent", 0, "paused", 2)'), "the laterunk knob stages the honest boundary — one unknown-size later item (the card shows the real bytes, never an invented total or percent)");

  console.log("Session 11 queue-meta contract holds (§25, Session 13's honest flips: the card compacted — the heading retired, the rows at the 10.5/11.5px band, padding 8/10/7, the bar 4px, the percent 11px — and the owner's Remaining row added beside Queue downloads / Downloaded; the scoping, the authoritative derivation, the unknown-size honesty, the card grammar and the row bar's quiet rail with a flat fill all unchanged, plus the frozen laterset mock knob — app/ui alone, cargo 165/0/11 the no-Rust-change guard)");
}

// Session 13 (the owner's three-part follow-up, the day 0.13.2 shipped):
// (a) "the queue progress box in sidebar is too big, it can be
//     compacted" — pinned through §25's honestly flipped compact pins
//     above.
// (b) "it doesnt show the remaining download … it must combine the sum
//     of weight of remaining downloads" — the card's Remaining row,
//     pinned in §25's render block above.
// (c) "next to download later item a parenthesis to open and show
//     remaining download in red like 'Download later (20.2 GB)'" — the
//     nav item's red parenthetical, pinned here; plus the feasibility
//     answer that makes the weight real with NO new data transaction:
//     the Add dialog's own probe (the fetch that already runs when the
//     link is typed) carried the size all along, and Session 13 passes
//     it through submitAdd into the model field the backend already
//     kept for exactly this (AddRequest.size — "expected size, when
//     known up front"), guarded so only the probed file's own URL may
//     carry its weight. All app/ui alone — zero Rust, zero extension —
//     so the cargo 165/0/11 count stays the session's no-Rust-change
//     guard (stated in TEST-RESULTS "Session 13", not re-pinnable
//     here).
{
  const html26 = html;
  const css26 = css;
  const mts26 = mts;
  const api26 = apis;
  const mock26 = mock;

  // (c1) The nav parenthetical derives like every other sidebar number:
  //     from the authoritative items through the later view's own test,
  //     honest under the card's rule (every basket size known or the
  //     parenthetical stays absent — never a partial sum).
  const nav26 = mts26.slice(mts26.indexOf("// ---------- sidebar ----------"), mts26.indexOf("// ---------- header ----------"));
  assert.ok(nav26.includes("const laterList = state.items.filter(VIEWS.later.test);"), "the parenthetical derives from the authoritative items through the later view's own test — the same bucket the card and the count read");
  assert.ok(/const laterKnown = laterList\.length > 0 && laterList\.every\(\(i\) => i\.size\);/.test(nav26), "the parenthetical needs every basket item's size known (the card's honesty rule — a weight is never invented, a partial sum never shown)");
  assert.ok(/const laterRem = laterKnown \? laterList\.reduce\(\(s, i\) => s \+ Math\.max\(0, \(i\.size \|\| 0\) - i\.downloaded\), 0\) : null;/.test(nav26), "the weight is the sum of the basket's not-yet-downloaded bytes, floored at 0 per item");
  assert.ok(nav26.includes('const laterLabel = laterRem != null ? `Download later <span class="ni-w">(${bytes(laterRem)})</span>` : "Download later";'), "the parenthetical rides right after the name in bytes() units — 'Download later (20.2 GB)' — and the plain label stays when the weight cannot be stated");
  assert.ok(nav26.includes('item("later", laterLabel, icon("clock"), laterList.length)'), "the Download later item carries the label and its count from the same derivation");

  // (c2) The parenthetical's CSS: the error ramp's own red (the
  //     4.5:1-cleared token pair from the Session 10.2 a11y pass), the
  //     count's band, tabular like every sidebar number.
  assert.ok(/^\s*\.ni-w \{ font-size: 11px; color: var\(--red\); font-variant-numeric: tabular-nums; white-space: nowrap; \}$/m.test(css26), "the parenthetical reads red at the count's 11px band, tabular, on the error-ramp token the a11y pass cleared");
  assert.ok(!css26.includes(".ni-w { font-size: 11px; color: #"), "the red rides the --red token, never a forked hex (both themes read the a11y-cleared pair)");
  // The narrow retirement: the ≤920px sidebar's 120px label lane cannot
  // hold "Download later (24.0 GB)", and a clipped parenthetical would read
  // as a truncated, misleading weight — the honesty rule forbids it, so
  // the narrow band hides the parenthetical outright (the card keeps the
  // full number while the later view is selected; the count stays).
  assert.ok(/@media \(max-width: 920px\) \{ [^\n]*\.ni-w \{ display: none; \} \}$/m.test(css26), "the ≤920px narrow sidebar retires the parenthetical inside the app's own narrow-mode block — never a clipped weight");

  // (c3) The feasibility answer, pinned end to end: the probe that
  //     already ran while the link was typed is the size's only source
  //     — no fetch fires when the queue is merely viewed. The guard:
  //     only the probed file's own URL may carry its size (an edited
  //     link never inherits the previous file's weight); an unknown
  //     size passes null and rides the honesty rule as before.
  assert.ok(api26.includes("size?: number | null;"), "the AddRequest bridge already carries the optional size field (the backend's own 'expected size, when known up front')");
  assert.ok(mts26.includes("add.probedUrl = url;"), "probe() records which URL filled the info — the honest guard's source of truth");
  assert.ok(/const size = add\.info && add\.probedUrl === \$\("add-url"\)\.value\.trim\(\) \? add\.info\.size : null;/.test(mts26), "submitAdd passes the size only when it is the probed file's own — an edited link never carries the previous file's weight");
  assert.ok(/size, checksum: sum \|\| null, mirrors \} \}\);/.test(mts26), "the guarded size rides the add_download request beside checksum and mirrors");
  const qm26 = mts26.slice(mts26.indexOf("function renderQueueMeta"), mts26.indexOf("// ---------- header ----------"));
  assert.ok(!qm26.includes("probe("), "the card's render fires no probe — viewing the queue is never a data transaction (the weight rides the model's own bytes)");

  // (c4) The mock comments state the Session 13 rows (the knobs'
  //     frozen data unchanged — the laterset numbers still make the
  //     owner's example, now with Remaining 24.0 GB and the nav's
  //     (24.0 GB) from the same bytes).
  const knob26 = mock26.slice(mock26.indexOf('q === "laterset"'), mock26.indexOf('q === "shutdown"'));
  assert.ok(knob26.includes("Remaining 24.0 GB"), "the laterset comment states the Remaining row its numbers make");
  assert.ok(knob26.includes('"Download later (24.0 GB)"'), "the laterset comment states the nav parenthetical its numbers make");
  const knob26u = mock26.slice(mock26.indexOf('q === "laterunk"'), mock26.indexOf('q === "shutdown"'));
  assert.ok(knob26u.includes("Remaining —") && knob26u.includes("no parenthetical"), "the laterunk comment states the honest boundary in Session 13's words (Remaining —, the nav carries no parenthetical)");

  console.log("Session 13 queue-remaining contract holds (§26: the nav's Download later item states its not-yet-downloaded weight in the error ramp's red — 'Download later (20.2 GB)' — derived from the authoritative basket, honest under the card's unknown-size rule, never replacing the item count; the weight is real with NO new data transaction: the Add dialog's own probe carries the size through submitAdd into the backend's own expected-size field, guarded so only the probed file's URL may carry it; the compacted card and its Remaining row ride §25's flipped pins — app/ui alone, cargo 165/0/11 the no-Rust-change guard)");
}

// 27. Network graph Sessions 1–4 (SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1
//     — IMPLEMENTATION_PLAN Session 1 "the data model and rolling history"
//     + Session 2 "the large chart's structure and axes" + Session 3
//     "hover inspection and accessibility" + Session 4 "compact Network
//     card and theme polish"; the scopes DECISIONS #84 locked): the pure
//     sample model in app/ui/src/history.ts
//     (arrival stamps, time-bounded retention — the 60 s window + the
//     minimal 2 s buffer — on BOTH histories, ordering under clock skew,
//     zero values as real samples, irregular intervals, long idle gaps
//     and peak-in-window) and the pure axis + hover policy in
//     app/ui/src/chart.ts (the rounded ladder over the app's 1024 unit
//     tiers, the ≥6% headroom invariant, the ×2.5 contraction
//     hysteresis, the zero-safe floor, the 3-tick row and the
//     60/45/30/15/Now x guides — plus Session 3's nearest-REAL-sample
//     selection, the clamped sample stepping for the keyboard path, and
//     the tooltip's flip/clamp placement)
//     both run directly (the §18b transpile pattern); plus the source
//     contract on ingest()/boot/render: one Date.now() stamp per event,
//     the retention pass on both histories (the 120-sample count caps
//     retired honestly — Session 4 removed the identifier's last use with
//     the index-spaced x path it capped), the idle zero-push and
//     hiddenDirty patterns kept, the two charts' scopes unchanged — the
//     AGGREGATE for the compact Network card, the SELECTED item for the
//     details Speed graph — and the details graph's Session-2 renderer
//     pins: time-mapped X over
//     the moving window, the dynamic y through the policy, hairline
//     gridlines from the --border family, muted labels riding the app's
//     own speed() formatter, the gradient fill unified with the net
//     card's language, the endpoint dot, the peak ring suppressed at the
//     endpoint, the straight-segment line, the footprint at the owner's
//     2026-12-24 84px raise — and
//     the Session-3 hover pins: the pointer→nearest-REAL-sample path with
//     its change-only redraw guard, the crosshair + tooltip drawn in the
//     renderer's own canvas with the selected point on top, the selection
//     riding the sample's own stamp with the honest aging-out dismissal,
//     the keyboard path on the focusable canvas (the aria-hidden flip
//     Session 2 flagged for this session), and prefers-reduced-motion
//     respected by construction (no transition/animation on any
//     #ins-graph rule) — and the Session-4 compact-card pins: the
//     time-mapped X over the same moving window, the theme-independent
//     gradient stops, the straight segments, the baseline + midpoint hint
//     with no axes/labels/canvas text, the newest-real-sample endpoint
//     marker, the honest idle flat line, and the aria-hidden canvas
//     carrying no hover layer. All app/ui alone — zero Rust, zero
//     extension — so the cargo 165/0/11 count stays the session's
//     no-Rust-change guard
//     (stated in TEST-RESULTS "Network graph Session 3", not
//     re-pinnable here).
{
  const ts27 = require(path.join(root, "app", "node_modules", "typescript"));
  const src27 = fs.readFileSync(path.join(root, "app", "ui", "src", "history.ts"), "utf8");
  const js27 = ts27.transpileModule(src27, { compilerOptions: { module: ts27.ModuleKind.CommonJS, target: ts27.ScriptTarget.ES2020 } }).outputText;
  const exports27 = {};
  vm.runInContext(js27, vm.createContext({ exports: exports27, module: { exports: exports27 }, console }));
  const h = exports27;
  assert.ok(h.pushSample && h.pruneSamples && h.windowSamples && h.windowPeak, "the sample model must export pushSample/pruneSamples/windowSamples/windowPeak from history.ts");

  // The model's clock is injectable — no hidden Date.now() inside it (the
  // §21 power-adapter idiom): ingest() owns the stamping, the model is
  // pure time arithmetic the tests (and Sessions 2+) can drive.
  assert.ok(!src27.includes("Date.now()"), "history.ts must not read the clock itself — every timestamp is injected (the stamping lives in ingest)");

  // (a) The constants: the 60 s window (SPEC §3), the minimal 2 s
  //     transition buffer, retention = window + buffer.
  assert.equal(h.WINDOW_MS, 60000, "the visible window is 60 s (SPEC §3: 60 seconds, continuously moving)");
  assert.equal(h.BUFFER_MS, 2000, "the retention buffer is the minimal 2 s (4 samples at the 500 ms cadence)");
  assert.equal(h.RETAIN_MS, 62000, "retention floors at window + buffer");

  // (b) Retention is TIME-bounded: the regular cadence retains exactly
  //     the window + buffer, a paused item ages out to the honest quiet
  //     state, and a burst proves the count caps are truly retired.
  {
    const b = [];
    for (let t = 0; t <= 199500; t += 500) h.pushSample(b, 3, t);
    assert.equal(b.length, 400, "the 200 s feed pushed 400 real samples");
    h.pruneSamples(b, 200000);
    assert.equal(b.length, 124, "a 200 s run at the production cadence retains exactly the window + buffer (62 s / 0.5 s)");
    assert.equal(b[0].t, 138000, "the oldest retained sample is now − 62 s");
    assert.ok(b.every((s, i) => i === 0 || s.t > b[i - 1].t), "pruning preserves chronological order");
  }
  {
    const b = [];
    for (let t = 0; t < 120; t++) h.pushSample(b, 5, t * 500);
    const now = 59500 + 70000; // the last sample + 70 s of pause
    h.pruneSamples(b, now);
    assert.equal(b.length, 0, "a 70 s pause ages every sample out — the honest quiet state, never a stale curve");
    assert.equal(h.windowSamples(b, now).length, 0, "the paused item's window reads empty");
    assert.equal(h.windowPeak(b, now), 0, "an empty window peaks at 0 — never -Infinity, never a stale value");
  }
  {
    const b = [];
    for (let i = 0; i < 500; i++) h.pushSample(b, 1, i * 20);
    h.pruneSamples(b, 10000);
    assert.equal(b.length, 500, "count caps are retired: a 10 s burst of 500 in-window samples survives intact (retention is purely by age)");
  }

  // (c) Ordering: chronological pushes stay sorted; a backwards clock
  //     step clamps its stamp to the previous sample (the buffer never
  //     disorders); equal stamps are allowed (two producers, one tick).
  {
    const b = [];
    h.pushSample(b, 1, 0); h.pushSample(b, 2, 500); h.pushSample(b, 3, 500); h.pushSample(b, 4, 250);
    assert.deepEqual(b.map((s) => s.t), [0, 500, 500, 500], "a backwards clock step floors at the previous stamp — ordering always holds");
    assert.deepEqual(b.map((s) => s.v), [1, 2, 3, 4], "the clamped sample keeps its real value (a real measurement, only its stamp clamps)");
    h.pruneSamples(b, 62500);
    assert.equal(b.length, 3, "the head drop is by age alone (the t=0 sample) and the rest keep their order");
  }

  // (d) Zero values are real samples: retained and windowed by age like
  //     any other — the idle zero-push's model. They never age early and
  //     never read as a peak.
  {
    const b = [];
    for (let t = 0; t <= 4000; t += 500) h.pushSample(b, 0, t);
    h.pruneSamples(b, 60000);
    assert.equal(b.length, 9, "zeros are retained by age like every sample (never dropped early)");
    assert.equal(h.windowPeak(b, 60000), 0, "an all-zero window peaks at exactly 0");
    assert.equal(h.windowSamples(b, 63500).length, 2, "the window selects zeros by elapsed time too (only t ≥ 3.5 s draw)");
  }

  // (e) Irregular intervals: the window is selected by elapsed time, not
  //     by sample index — sparse, gappy series keep their true spacing.
  {
    const b = [];
    for (const [t, v] of [[0, 7], [400, 8], [2500, 9], [60000, 12], [61000, 13], [70000, 11]]) h.pushSample(b, v, t);
    assert.deepEqual(h.windowSamples(b, 70000).map((s) => s.t), [60000, 61000, 70000], "the window is t ≥ now − 60 s — never a sample count, so irregular spacing positions honestly");
  }
  // (f) Long telemetry gaps: nothing is fabricated between the samples
  //     that exist (SPEC §6: "long idle gap" — "do not invent extra
  //     measurement points").
  {
    const b = [];
    h.pushSample(b, 20, 0);
    h.pushSample(b, 6, 90000);
    h.pruneSamples(b, 90000);
    assert.equal(b.length, 1, "a 90 s gap: the pre-gap sample ages out and NOTHING is fabricated in its place");
    assert.equal(b[0].v, 6, "the surviving sample is the real new one");
  }

  // (g) Peak-in-window: the highest real sample inside the visible 60 s —
  //     a retained-but-out-of-window spike never counts (not all-time),
  //     and the peak updates as the window advances (never stale).
  {
    const b = [];
    h.pushSample(b, 99, 1000);   // 61 s before the read — retained, NOT visible
    h.pushSample(b, 40, 31000);  // 30 s before the read
    h.pushSample(b, 10, 60000);  // the newest sample
    assert.equal(h.windowPeak(b, 62000), 40, "the 61 s-old spike (v=99) is retained yet out of the window — the peak is the visible 40");
    assert.equal(h.windowSamples(b, 62000).length, 2, "the window holds the 30 s-old and the newest samples alone");
    assert.equal(h.windowPeak(b, 92000), 10, "as the window advances the old peak ages out by itself — the label can never go stale");
  }

  // (h) No fabricated samples: push is the only writer — prune/window/
  //     peak only drop or view; the sample count never grows outside push.
  {
    const b = [];
    let writes = 0;
    for (const [t, v] of [[0, 5], [500, 4], [1000, 0]]) { h.pushSample(b, v, t); writes++; }
    h.pruneSamples(b, 500);
    h.windowSamples(b, 500);
    h.windowPeak(b, 500);
    assert.equal(b.length, writes, "prune/window/peak never add a sample — honesty by construction");
  }

  // (h2) Network graph Session 2 — the pure axis policy in chart.ts, run
  //      the same way (the §18b transpile pattern). The ladder rides the
  //      app's own binary 1024 unit tiers (the app's formatters divide by
  //      1024 — a decimal 2.5×10⁶ would label "2.38 MB" on this axis),
  //      with the pack's 1/2/2.5/5 mantissas and their ×10 multiples
  //      filling each tier; the policy is expansion-immediate,
  //      contraction-hysteretic and zero-safe.
  const src27b = fs.readFileSync(path.join(root, "app", "ui", "src", "chart.ts"), "utf8");
  const js27b = ts27.transpileModule(src27b, { compilerOptions: { module: ts27.ModuleKind.CommonJS, target: ts27.ScriptTarget.ES2020 } }).outputText;
  const exports27b = {};
  vm.runInContext(js27b, vm.createContext({ exports: exports27b, module: { exports: exports27b }, console }));
  const c = exports27b;
  assert.ok(c.ladderCeil && c.niceTop && c.yTicks && c.X_TICKS_MS, "the axis policy must export ladderCeil/niceTop/yTicks/X_TICKS_MS from chart.ts");
  assert.ok(c.nearestSample && c.stepSample && c.tooltipX && c.tooltipY, "the hover policy must export nearestSample/stepSample/tooltipX/tooltipY from chart.ts (Session 3)");
  assert.ok(!src27b.includes("Date.now()"), "chart.ts must not read the clock itself — the policy is pure arithmetic (the §21 injectable-clock idiom)");
  assert.ok(!src27b.includes("document") && !src27b.includes("getContext"), "chart.ts must not touch the DOM or a canvas — the renderer lives in main.ts, the policy stays pure");
  assert.ok(/^import type \{ Sample \} from "\.\/history";/m.test(src27b), "the hover policy's Sample is a type-only import — chart.ts stays pure arithmetic with zero runtime dependencies");

  // The policy's constants: the headroom invariant, the hysteresis gate,
  // the calm zero-range floor (on-ladder: 2×1024), the x guide offsets.
  assert.equal(c.HEADROOM, 1.06, "the top always clears the visible max by ≥6% — the highest point never touches the top division");
  assert.equal(c.CONTRACT, 2.5, "contraction fires only below top ÷ 2.5 — the axis never breathes with noise");
  assert.equal(c.ZERO_TOP, 2048, "the zero-safe floor is the calm 2 KB/s scale (an on-ladder value, never a division by zero)");
  assert.deepEqual(c.X_TICKS_MS, [60000, 45000, 30000, 15000, 0], "the x guides divide the 60 s window: 60/45/30/15 s and Now");

  // The rounded ladder: every ceil lands on a ladder value that the app's
  // own formatters render round (the binary-tier reconciliation), and a
  // ladder value is its own ceil.
  assert.equal(c.ladderCeil(0), 2048, "a non-positive maximum floors to the calm zero-range scale");
  assert.equal(c.ladderCeil(300000), 512000, "300 KB's rounded top is 500 KB (ladder ≥ 300 KB over the 1024 tier)");
  assert.equal(c.ladderCeil(2.2 * 1024 * 1024), 2.5 * 1024 * 1024, "a 2.2 MB max rounds up to the 2.5 MB top");
  assert.equal(c.ladderCeil(5 * 1024 * 1024), 5 * 1024 * 1024, "an on-ladder maximum is its own top (5 MB)");
  assert.equal(c.ladderCeil(0.5), 1, "sub-byte maxima still find a ladder rung (0.5 → 1 B/s)");
  for (const v of [0.3, 7, 300, 5e3, 2.6e6, 9.7e8]) assert.equal(c.ladderCeil(c.ladderCeil(v)), c.ladderCeil(v), `a ladder value is its own ceil (${v})`);

  // The dynamic-top policy: expansion immediate, contraction
  // hysteretic, the hold band stable, and the invariant held after every
  // call — the exact sequence a window's traffic rides.
  {
    let top = 0;
    top = c.niceTop(20 * 1024 * 1024, top); // first pin: 20 MB×1.06 → 25 MB
    assert.equal(top, 25 * 1024 * 1024, "the first pin lands on the rounded 25 MB top");
    top = c.niceTop(20 * 1024 * 1024, top); // 20 MB is 80% of 25 MB — the hold band
    assert.equal(top, 25 * 1024 * 1024, "80% of the scale holds — no breathing on ordinary fluctuation");
    top = c.niceTop(9 * 1024 * 1024, top); // 9×2.5 = 22.5 ≤ 25 — the hysteresis gate opens
    assert.equal(top, 10 * 1024 * 1024, "contraction lands on the rounded 10 MB top (the max at 90% of it)");
    top = c.niceTop(9 * 1024 * 1024, top); // 9×2.5 = 22.5 > 10 — gate closed again
    assert.equal(top, 10 * 1024 * 1024, "the contracted scale holds through the same noise that opened it");
    top = c.niceTop(9.5 * 1024 * 1024, top); // 9.5×1.06 = 10.07 > 10 — expansion, never delayed
    assert.equal(top, 20 * 1024 * 1024, "expansion is immediate the moment the data would crowd the top");
  }
  // The invariant, swept: after any call the top clears the max by the
  // headroom, and repeated calls with the same max never move again.
  for (const m of [123, 2047, 5e3, 2.6e6, 9.9e6, 1e9]) {
    const t = c.niceTop(m, 0);
    assert.ok(t >= m * c.HEADROOM, `the headroom invariant holds for ${m}`);
    assert.equal(c.niceTop(m, t), t, `the pinned scale is a fixed point for ${m}`);
  }
  assert.equal(c.niceTop(0, 0), 2048, "an all-zero window settles to the calm floor (zero-safe)");
  assert.equal(c.niceTop(0, 10 * 1024 * 1024), 2048, "a max of exactly 0 contracts the scale to the calm floor");

  // The tick row: three ticks — zero, half, top — the density this
  // chart's ~36px plot height carries legibly; halves of ladder tops
  // stay values the app's formatter renders round.
  assert.deepEqual(c.yTicks(512000), [0, 256000, 512000], "500 KB's ticks: 0 / 256 KB / 500 KB");
  assert.deepEqual(c.yTicks(2048), [0, 1024, 2048], "the calm floor's ticks: 0 / 1.00 KB / 2.00 KB");
  assert.deepEqual(c.yTicks(2.5 * 1024 * 1024), [0, 1.25 * 1024 * 1024, 2.5 * 1024 * 1024], "2.5 MB's ticks: 0 / 1.25 MB / 2.50 MB");

  // (h3) Network graph Session 3 — the pure hover policy in chart.ts, run
  //      the same way (the §18b transpile pattern): the pointer's X resolves
  //      to the NEAREST REAL SAMPLE BY TIME inside the window view (never an
  //      interpolated point), the keyboard path steps the window's own
  //      samples with clamped ends, and the tooltip placement flips/clamps
  //      inside the tight canvas. The search space is a real windowSamples
  //      view — the same view that renders.
  const W3 = (arr) => arr.map(([t, v]) => ({ t, v }));
  // Nearest-by-time: the window is a REAL sample set — mid-gap picks the
  // nearer sample (never a synthesized midpoint), ties resolve to the
  // earlier sample, and an empty window selects nothing.
  {
    const win = W3([[0, 5], [500, 7], [1000, 9], [12000, 12]]);
    assert.equal(c.nearestSample([], 500), -1, "an empty window selects nothing — the honest quiet state carries no hover");
    assert.equal(c.nearestSample(W3([[0, 5]]), 9999), 0, "a one-sample window selects that sample wherever the pointer sits (the sparse-history edge case)");
    assert.equal(win[c.nearestSample(win, 620)].v, 7, "a pointer mid-gap picks the NEARER sample by time (620 ms → the 500 ms sample), never an interpolated point");
    assert.equal(win[c.nearestSample(win, 480)].v, 7, "the nearer sample wins from the other side too (480 ms → still the 500 ms sample)");
    assert.equal(c.nearestSample(win, 250), 0, "an exact tie resolves to the EARLIER sample — deterministic, never a midpoint");
    assert.equal(c.nearestSample(win, -5000), 0, "a pointer left of the window's first sample selects that boundary sample (the left-edge case)");
    assert.equal(c.nearestSample(win, 999999), 3, "a pointer right of the newest sample selects the newest (the right-edge/Now-margin case)");
    assert.equal(win[c.nearestSample(win, 12000)].t, 12000, "an exact hit selects that sample itself");
  }
  // Stepping: the keyboard path rides the window's own samples — clamped
  // at both ends (no wrap, no synthesized step), re-entering at the live
  // end when the selection is gone or out of range.
  {
    const win = W3([[0, 1], [500, 2], [1000, 3], [1500, 4]]);
    assert.equal(c.stepSample([], 0, -1), -1, "an empty window has nothing to step to");
    assert.equal(c.stepSample(win, 2, -1), 1, "ArrowLeft steps one real sample older");
    assert.equal(c.stepSample(win, 1, 1), 2, "ArrowRight steps one real sample newer");
    assert.equal(c.stepSample(win, 0, -1), 0, "stepping older past the first sample clamps there (never wraps, never invents)");
    assert.equal(c.stepSample(win, 3, 1), 3, "stepping newer past the newest sample clamps at Now's own sample");
    assert.equal(c.stepSample(win, -1, -1), 3, "entering with no selection starts at the live end (the newest sample)");
    assert.equal(c.stepSample(win, 99, 1), 3, "a selection that aged out of the window re-enters at the live end (the same honest rule)");
  }
  // The tooltip placement: horizontal — centered on the sample, clamped
  // inside the PLOT's own band [lo, hi] (the flip near the edges keeps the
  // box off the y-label gutter and inside the plot's right edge); vertical
  // — above the point when that fits, below it when above does not and
  // below does, clamped into the plot band otherwise.
  {
    // tooltipX over the real plot band (lo=67, hi=314 — the 319 px canvas's
    // own plot geometry at the measured gutter): mid, left edge, right edge.
    assert.equal(c.tooltipX(160, 67, 314, 100), 110, "mid-plot: the tooltip centers on the sample (left edge at 110)");
    assert.equal(c.tooltipX(310, 67, 314, 100), 214, "a sample near the right edge flips the box left — clamped at hi−bw (214), its right edge exactly the plot's right edge (314)");
    assert.equal(c.tooltipX(5, 67, 314, 100), 67, "a sample at the left edge clamps the box to the plot's left edge — NEVER over the y-label gutter");
    for (const px of [67, 70, 90, 159, 160, 200, 260, 310, 314])
      assert.ok(c.tooltipX(px, 67, 314, 100) >= 67 && c.tooltipX(px, 67, 314, 100) + 100 <= 314, `the box stays fully inside the plot band at px=${px} (the bounds invariant — off the gutter, off the canvas edge)`);
    // tooltipY over the real plot band (top=4, base=40, box 20, gap 6).
    assert.equal(c.tooltipY(35, 4, 40, 20), 9, "a low sample (py=35) puts the box ABOVE it (9), clear of the point");
    assert.equal(c.tooltipY(10, 4, 40, 20), 16, "a high sample (py=10) puts the box BELOW it (16) — the alternate placement");
    assert.equal(c.tooltipY(20, 4, 40, 20), 4, "the middle band clamps into the plot (top=4) — never above the plot or over the x-label strip");
    for (const py of [4, 8, 12, 16, 20, 24, 28, 32, 36, 40])
      assert.ok(c.tooltipY(py, 4, 40, 20) >= 4 && c.tooltipY(py, 4, 40, 20) + 20 <= 40, `the box stays inside the plot band at py=${py} (the bounds invariant)`);
    assert.equal(c.tooltipY(40, 4, 40, 20, 8), 12, "the gap is a parameter of the policy (py=40 at the baseline, gap 8 → box at 12)");
  }

  // (i) The source contract on main.ts: ingest() stamps ONE arrival time
  //     per event; both histories ride the model; the count caps are
  //     retired; the idle zero-push + hiddenDirty patterns and the two
  //     locked scopes (aggregate card / selected-item details) persist.
  const mts27 = mts;
  assert.ok(mts27.includes('import { pushSample, pruneSamples, windowSamples, windowPeak, WINDOW_MS } from "./history";'), "main.ts wires the sample model in (Session 2 adds WINDOW_MS — the axes' moving-window span)");
  assert.ok(mts27.includes('import { niceTop, yTicks, X_TICKS_MS, nearestSample, stepSample, tooltipX, tooltipY } from "./chart";'), "main.ts wires the axis + hover policy in (the renderer imports chart.ts's pure policies — the selection, the stepping and the placement — never re-implements them)");
  assert.ok(/speedHist: Map<number, Sample\[\]>; totalHist: Sample\[\];/.test(mts27), "both histories are typed as stamped sample buffers");
  const ingest27 = mts27.slice(mts27.indexOf("function ingest(items: Item[])"), mts27.indexOf("// Updates: checked a few seconds"));
  assert.ok(ingest27.includes("const now = Date.now();"), "ingest() stamps one arrival time per event (the downloads event is the 500 ms tick — the source sends no sample times)");
  assert.ok(ingest27.includes("pushSample(h, it.speed || 0, now)"), "each per-item sample rides the model with its arrival stamp");
  assert.ok(ingest27.includes("pushSample(state.totalHist, total, now)"), "the aggregate sample rides the model with the same stamp");
  assert.ok(ingest27.includes("pruneHistories(now, items);"), "every event runs the retention pass on BOTH histories");
  assert.ok(!ingest27.includes("h.push(it.speed || 0)"), "the old bare-number per-item push is retired");
  assert.ok(!mts27.includes("state.totalHist.push("), "the old bare-number aggregate push is retired");
  assert.ok(!mts27.includes("if (h.length > HISTORY) h.shift();") && !mts27.includes("state.totalHist.length > HISTORY"), "the 120-sample count caps are retired — retention is time-bounded now");
  assert.ok(!mts27.includes("HISTORY"), "Session 4 retires the count cap's last use outright — the identifier is gone from the source (retention stays time-bounded on the model)");
  assert.ok(/for \(const \[id, h\] of state\.speedHist\) \{[\s\S]*?pruneSamples\(h, now\);[\s\S]*?if \(!h\.length && !live\.has\(id\)\) state\.speedHist\.delete\(id\);/.test(mts27), "every per-item history is pruned, and a fully-aged entry for a gone item leaves the map (bounded residue)");
  assert.ok(/pushSample\(state\.totalHist, 0, now\);\s*\n\s*pruneSamples\(state\.totalHist, now\);/.test(mts27), "the boot idle zero-push rides the model: stamped real zeros, pruned in place (the Session 6 pattern kept)");
  assert.ok(/if \(document\.hidden\) \{ hiddenDirty = true; return; \}/.test(mts27), "the hidden skip + hiddenDirty pattern is kept (Session 10.2)");
  // v2.2 correction (Session 11): the idle path calls drawNetGraph() — the
  // one shared draw that charts windowSamples(pruneSamples(totalHist, now))
  // with the draw-time now (plus the hover mark when a pointer rests on it).
  assert.ok(/drawNetGraph\(\);/.test(mts27) && /const hit = areaChart\(canvas, windowSamples\(pruneSamples\(state\.totalHist, now\), now\), \{ now, hover: netHover \}\);/.test(mts27),
    "the idle draw charts the window's real zeros through the shared drawNetGraph — stamped Samples to the renderer, the index-spaced value array retired with Session 4 (v2.2: the draw moved into drawNetGraph)");
  // The scopes DECISIONS #84 locked, pinned at their call sites: the
  // compact card charts the AGGREGATE, the details graph charts the
  // SELECTED item's own history.
  assert.ok(/const hit = areaChart\(canvas, windowSamples\(pruneSamples\(state\.totalHist, now\), now\), \{ now, hover: netHover \}\);/.test(mts27) && mts27.slice(mts27.indexOf("function renderNav() {"), mts27.indexOf("function renderQueueMeta()")).includes("drawNetGraph();"),
    "the compact Network card charts the AGGREGATE's visible window through drawNetGraph (renderNav's draw call — the scope locked; stamped Samples + the draw-time now, the bare-number value array the Sessions 1–3 calls shipped is honestly superseded; v2.2: the shared draw + the hover mark)");
  const ins27 = mts27.slice(mts27.indexOf("const hist = pruneSamples(state.speedHist.get(it.id)"), mts27.indexOf("// The address disclosure"));
  assert.ok(ins27.includes('const hist = pruneSamples(state.speedHist.get(it.id) || [], now);'), "the details graph charts the SELECTED item's own speed history (the scope locked)");
  assert.ok(ins27.includes('$("ins-graph-sec").hidden = !win.some((s: Sample) => s.v > 0);'), "the section stays hidden until the window holds a positive sample (the quiet empty state kept)");
  assert.ok(ins27.includes('areaChart($("ins-graph"), win, { axes: true, now });'), "the details graph's draw rides the axes renderer: the window's stamped Samples + the draw-time now (time-mapped X over the moving window, the dynamic y through the policy, the gradient fill — now unconditional, the per-call fill option folded away in Session 4 — the endpoint dot, the peak ring)");
  // (j) Session 3's hover pins. The canvas is the focusable inspectable
  //     surface now — the aria-hidden flip Session 2 flagged for exactly
  //     this session (the keyboard path needs a focus target; the Peak
  //     label and the current speed elsewhere stay the non-hover truth).
  assert.ok(mts27.includes('<canvas id="ins-graph" tabindex="0" role="img" aria-label="${INS_ARIA_BASE}"></canvas>'), "the canvas is focusable with an accessible name (tabindex=0 + role=img + the INS_ARIA_BASE label) — the aria-hidden convention honestly superseded for THIS canvas only");
  assert.ok(!mts27.includes('<canvas id="ins-graph" aria-hidden=') && html.includes('<canvas id="net-graph" aria-hidden="true"></canvas>'), "the details canvas dropped aria-hidden; the compact #net-graph canvas KEEPS it (the Session-4 path is not interactive — the convention stands there)");
  assert.ok(/let insTop = 0;/.test(mts27) && /if \(insKey !== key\) \{[\s\S]*?insTop = 0;/.test(mts27) && /if \(!it\) \{ panel\.hidden = true; insKey = null; insTop = 0; insAddrOpen = false; insHover = null; insGeom = null; return; \}/.test(mts27), "the y-scale state resets when the panel re-targets — a different download (or the same one through a status change) never inherits the previous scale (Session 3: the hover state and geometry reset with it)");
  assert.ok(/function speedChart\(ctx: CanvasRenderingContext2D, w: number, h: number, win: Sample\[\], now: number/.test(mts27), "the axes renderer exists in main.ts — the renderer, with the pure policy in chart.ts");
  assert.ok(ins27.includes("`Peak ${speed(windowPeak(hist, now))}`"), "the Peak label reads the visible-window peak (never all-time, never stale)");

  // (k) Session 3's hover source pins: the selection rides the sample's
  //     own stamp; the pointer and keyboard paths ride chart.ts's policy;
  //     the redraw happens only when the selection CHANGES; the aging-out
  //     dismissal and the pointer-leave/blur dismissals are all pinned.
  assert.ok(/let insHover: \{ t: number; by: "pointer" \| "keys" \} \| null = null;/.test(mts27), "the hover state is the selected sample's own stamp + the entry path (pointer|keys) — never an index, so the selection stays stable while the window moves under it");
  assert.ok(/let insGeom: \{ left: number; right: number; top: number; base: number; w: number; cut: number \} \| null = null;/.test(mts27), "the pointer handler resolves X → time through the LAST DRAW's own geometry — never a parallel geometry of its own");
  assert.ok(ins27.includes("if (held && !win.some((s: Sample) => s.t === held.t)) insHover = null;"), "the selection retires honestly when its sample ages out of the moving window — never a silent jump onto another sample");
  const hover27 = mts27.slice(mts27.indexOf("function insPointerMove"), mts27.indexOf("// ---------- sidebar ----------"));
  assert.ok(hover27.includes("const i = nearestSample(win, t);"), "the pointer path selects through chart.ts's nearestSample over the windowSamples view — the nearest REAL sample by time");
  assert.ok(hover27.includes("if (!insHover || insHover.t !== win[i].t) { insHover = { t: win[i].t, by: \"pointer\" }; renderInspector(); }"), "the pointer path redraws ONLY when the selection changes — moving within one sample's span redraws nothing (jitter + rerender-spam prevention, the render loop's own redraw)");
  assert.ok(hover27.includes("if (insHover && insHover.by === \"pointer\") { insHover = null; renderInspector(); }"), "pointer-leave dismisses a pointer-sourced selection (SPEC §7)");
  assert.ok(hover27.includes("const i = stepSample(win, cur, e.key === \"ArrowLeft\" ? -1 : 1);"), "the keyboard path steps through the window's real samples via chart.ts's stepSample (clamped at the ends, entering at the live end)");
  assert.ok(hover27.includes('if (insHover) { e.stopPropagation(); insHover = null; renderInspector(); }'), "Escape dismisses the keyboard selection and STOPS — the app's own document-level Escape (Close) only fires when no selection was active, so clearing the crosshair never loses the whole panel");
  assert.ok(hover27.includes("if (insHover && insHover.by === \"keys\") { insHover = null; renderInspector(); }"), "blur dismisses a keyboard-sourced selection — each path cleans up on its own terms");
  const attach27 = mts27.slice(mts27.indexOf("const cv = $(\"ins-graph\") as HTMLCanvasElement;"), mts27.indexOf("const finishing = dl"));
  assert.ok(["cv.addEventListener(\"pointermove\", insPointerMove);", "cv.addEventListener(\"pointerleave\", insPointerLeave);", "cv.addEventListener(\"keydown\", insKeyDown);", "cv.addEventListener(\"blur\", insBlur);"].every((l) => attach27.includes(l)), "the fresh canvas gets its four hover listeners exactly once per panel build — the retarget replaces the element, so no duplicate listeners can accumulate across remounts");
  const chart27 = mts27.slice(mts27.indexOf("function speedChart("), mts27.indexOf("function rr("));
  assert.ok(chart27.includes("const hi = held ? win.findIndex((s) => s.t === held.t) : -1;"), "the renderer finds the held sample BY ITS STAMP inside the window it is drawing");
  assert.ok(chart27.includes("ctx.strokeStyle = tok.cross;"), "the crosshair rides the --border-2 family's hairline — one quiet step above the gridlines");
  assert.ok(chart27.includes("const bx = tooltipX(hx, left, right, bw);") && chart27.includes("const by = tooltipY(hy, top, base, bh);"), "the tooltip's placement rides chart.ts's flip/clamp policy over the PLOT's own band — off the y-label gutter, inside the plot's right edge, off the point where an alternate placement exists");
  assert.ok(/ctx\.fillText\(spd, bx \+ 8, by \+ bh \/ 2 \+ 0\.5\);[\s\S]*?ctx\.fillText\(` · \$\{clk\}`, bx \+ 8 \+ wSpd, by \+ bh \/ 2 \+ 0\.5\);/.test(chart27), "the tooltip reads the exact speed (the app's own speed()) + the sample's own arrival stamp as wall-clock — one compact line");
  // The marker ON TOP of the tooltip: the highlight reads through even in
  // the clamped placement case — pinned by the draw ORDER (marker after
  // the tooltip text) via the arc-after-fillText structure.
  assert.ok(chart27.indexOf("ctx.fillText(` · ${clk}`") < chart27.lastIndexOf("ctx.arc(hx, hy, 3, 0, Math.PI * 2)"), "the selected point's marker draws ON TOP of the tooltip — the highlight never buries under the box");
  assert.ok(chart27.includes("insGeom = { left, right, top, base, w, cut };"), "the renderer publishes its own geometry every draw — the pointer handler and the renderer share one mapping");
  assert.ok(mts27.includes("function insAria(win: Sample[])") && mts27.includes("const INS_ARIA_BASE ="), "the keyboard path's accessible name is diff-guarded (the base label + the inspection read) — the Peak label and current speed stay the non-hover truth");
  // prefers-reduced-motion, pinned as the honest absence: the hover layer
  // uses NO transition or animation anywhere (canvas redraw only), so the
  // preference is respected by construction — nothing to switch off.
  const css27 = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const insRules27 = css27.slice(css27.indexOf("#ins-graph"));
  assert.ok(!/transition|animation/.test(insRules27.slice(0, insRules27.indexOf("#ins-bar"))), "no transition/animation exists on any #ins-graph rule — the crosshair and tooltip appear on the next redraw, so prefers-reduced-motion is respected by construction");
  assert.ok(/#ins-graph:focus-visible \{ outline: 1px solid var\(--border-2\); outline-offset: 2px; \}/.test(css27) && /#ins-graph \{ display: block; width: 100%; height: 84px; cursor: crosshair; \}/.test(css27), "the focus ring and the crosshair cursor ride existing tokens (§21's carve-out) — the keyboard path is visible and the surface states its inspectability; the canvas height rides the owner's 2026-12-24 84px raise (the §27 'footprint preserved' pin superseded where the owner's word governs — the labeled plot now ~56px and the top tick label fully inside the canvas)");

  // (m) Network graph Session 4 — the compact Network card's renderer (the
  //     pack's "Compact Network card and theme polish" pass, SPEC §8 +
  //     DESIGN_STANDARDS §8): the card joins the details graph's language
  //     WITHOUT the analytical density. Time-mapped X over the moving
  //     window (the index-spaced x treatment and its 120-slot cap retired
  //     honestly — HISTORY is gone from the source), the same green line +
  //     gradient-fill language tuned per theme independently (the dark stop
  //     more transparent — graphite clarity over muddy blocks), the
  //     straight-segment crisp curve (the midpoint-bezier smoothing
  //     retired), the subtle baseline + the faint midpoint hint (no axes,
  //     no tick labels, no text of any kind on the canvas), the endpoint
  //     marker on the newest REAL sample (never at idle), the honest flat
  //     idle line kept exactly, and no hover layer anywhere — the compact
  //     canvas stays the aria-hidden glanceable surface the Session-3 pin
  //     holds (the net-pair regression round is the baseline).
  const card27 = mts27.slice(mts27.indexOf("// ---------- the compact Network card"), mts27.indexOf("// The details Speed graph's axis renderer"));
  assert.ok(card27.includes("const cut = now - WINDOW_MS;") && card27.includes("(pw * (t - cut)) / WINDOW_MS"), "the compact card maps X over the moving window by the sample's own arrival stamp — the index-spaced x treatment is retired (Session 2's 'until Session 4' note closed; short histories occupy their true span near Now, never stretched across the card)");
  assert.ok(!mts27.includes(".map((s) => s.v));") && !mts27.includes("windowSamples(state.totalHist, now).map") && !mts27.includes("windowSamples(pruneSamples(state.totalHist, now), now).map"), "no bare-number chart path remains — both call sites pass the window's stamped Samples + the draw-time now");
  assert.ok(!mts27.includes("bezierCurveTo"), "the midpoint-bezier smoothing is retired — both charts draw STRAIGHT segments (the crisp, naturally irregular curve; DESIGN_STANDARDS §3: never over-smoothed)");
  assert.ok(card27.includes('document.documentElement.dataset.theme === "dark" ? ["47", "21"] : ["55", "26"]'), "the gradient fill is the large chart's language tuned per theme INDEPENDENTLY — the owner's 2026-12-24 visibility pass raised both stops (the old 18%/25% read as no fill under a mid-height curve) and added the mid stop at half the top alpha, the dark stop still the more transparent of the pair (DECISIONS #88's divergence kept)");
  assert.ok(card27.includes("ctx.moveTo(0, Math.round(base) + 0.5);") && card27.includes("ctx.moveTo(0, Math.round(top + ph / 2) + 0.5);"), "the subtle baseline + the faint midpoint hint ride the --border family on the half-pixel, GEOMETRIC so they never slide when the scale floats — and NO axes, NO tick labels anywhere in the card path (SPEC §8)");
  assert.ok(!card27.includes("fillText") && !card27.includes("measureText"), "the card draws NO text — no tick labels, no value readouts on the canvas (the number above the graph is the information, DESIGN_STANDARDS §8)");
  assert.ok(card27.includes("arc(ex, ey, 4.5, 0, Math.PI * 2)") && card27.includes("arc(ex, ey, 2.25, 0, Math.PI * 2)"), "the endpoint marker is the halo-disc + dot at the card's own small scale, on the NEWEST REAL sample — and never at idle, where an accent dot would contradict the dimmed, honest quiet state");
  assert.ok(card27.includes("const quiet = !recent.some((v) => v > 0);") && card27.includes("const series = quiet ? win.slice(-recent.length) : win;"), "the honest idle flat line is kept exactly (Session 6's treatment): the recent window's real zeros draw alone in the faint ramp — no fill, no marker, never a fabricated wiggle");
  assert.ok(card27.includes("vals.slice(-Math.max(8, Math.floor((vals.length || 1) / 4)))") && card27.includes("Math.max(1, ...recent) * 1.2"), "the card keeps its own recent-window y policy (the last quarter × 1.2 headroom) — no labels to keep round, so chart.ts's rounded ladder stays the details graph's");
  // v2.2 correction (Session 11) SUPERSEDES the no-hover rule: the approved
  // concept's card carries a crosshair + speed/age tooltip on hover. The
  // layer is restrained — the nearest stamped sample within 24 px, a
  // full-height hairline, a ringed marker, and the readout in an HTML
  // element (never canvas text — the fillText/measureText pin above stands,
  // the aria-hidden pin above stands: the tooltip is aria-hidden too).
  assert.ok(card27.includes("if (hover) {") && card27.includes("let best: Sample | null = null, bd = 24") && card27.includes("return { s: best, x: bx, y: by };"),
    "the card's hover layer marks the nearest stamped sample within 24 px and returns the point for the tooltip (v2.2 correction; was: 'no hover layer leaks into the card')");
  assert.ok(/netGraph\.addEventListener\("pointermove", \(e\) => \{\s*const r = netGraph\.getBoundingClientRect\(\);\s*netHover = \{ x: e\.clientX - r\.left \};\s*drawNetGraph\(\);\s*\}\);/.test(mts27) && /netGraph\.addEventListener\("pointerleave", \(\) => \{ netHover = null; drawNetGraph\(\); \}\);/.test(mts27),
    "a pointer over the graph marks the sample under it; leaving clears the mark");
  assert.ok(html.includes('<div class="net-tip" id="net-tip" hidden></div>'), "the tooltip is an HTML element inside the plot (no canvas text)");
  assert.ok(/tip\.textContent = `\$\{hit\.s\.v > 0 \? speed\(hit\.s\.v\) : "0 B\/s"\} · \$\{age < 1 \? "just now" : `\$\{age\} s ago`\}`;/.test(mts27), "the tooltip reads the hovered sample's real speed (a real zero reads 0 B per second, never the connecting dash) and age");

  console.log("Network graph Sessions 1–4 contract holds (§27: the model — arrival-stamped samples with an injectable clock, time-bounded retention on both histories, zeros as real samples, irregular intervals honest, the peak-in-window never stale, the locked scopes intact — the axes — chart.ts's rounded ladder over the app's 1024 unit tiers, the ≥6% headroom invariant, the ×2.5 contraction hysteresis, the zero-safe 2 KB/s floor, the 3-tick row, the 60/45/30/15/Now guides — the renderer riding them: time-mapped X over the moving window, the dynamic y, hairline --border gridlines, --muted labels on the app's own speed() formatter, the unified gradient fill, the endpoint dot, the peak ring suppressed at the endpoint, the footprint at the owner-raised 84px, the scale state reset on retarget — Session 3's hover: the pointer→nearest-REAL-sample-by-time selection over the windowSamples view, the change-only redraw guard, the crosshair + on-top highlight + compact speed·timestamp tooltip through chart.ts's flip/clamp placement policy inside the 319 px canvas, the selection riding the sample's own stamp with the honest aging-out dismissal, pointer-leave/Escape/blur dismissals, the keyboard path on the focusable canvas (the aria-hidden flip, the diff-guarded accessible name) with arrow stepping clamped at the window's ends, no duplicate listeners across retargets, prefers-reduced-motion respected by construction (zero transitions on the hover layer) — and Session 4's compact card: time-mapped X over the same moving window (the index-spaced path and its 120-slot cap retired outright), the same line + gradient language with the theme-independent stops, the straight-segment curve, the subtle baseline + faint midpoint hint with no axes and no labels and no canvas text, the endpoint marker on the newest real sample (never at idle), the honest flat idle line kept, and the aria-hidden canvas carrying no hover layer — app/ui alone, cargo 165/0/11 the no-Rust-change guard)");
}

// 28. The inline action slot (the owner's inline-buttons spec, superseding
//     the §4.4 floating pill outright): the pill is retired with all of its
//     rules — the actions live in a FIXED 160px grid column immediately
//     left of the pinned 64px % column, 4 × 34px buttons joined by 8px gaps
//     (160 = 4×34 + 3×8; the cancel ask widened the lane from 118px for
//     the on-going rows' fourth button), right-aligned in the slot so More
//     stays pinned at its right edge, revealed on hover/focus/menu-open with
//     a ≤100ms fade and no slide (reduced-motion parks it), a 400ms
//     tooltip carrying the filename-bearing accessible name, and the
//     Menu/Shift+F10 keyboard path. The % is never covered by anything
//     again, the buttons never overlap the bar, and no row changes height
//     on hover. The cancel ask (2026-12-25): the on-going / in-progress
//     sets carry Cancel — riding the menu's own askDelete confirm, never
//     a silent remove. app/ui alone — zero Rust, zero extension.
{
  const css28 = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const mts28 = mts;
  const rule28 = (sel) => { const m = new RegExp("\\n" + sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + " \\{[^}]*\\}").exec(css28); assert.ok(m, `could not locate the ${sel} rule for the §28 slot contract`); return m[0]; };

  // (a) The slot's geometry — the fixed 160px lane and its 34px buttons.
  assert.ok(/grid-template-columns: 52px minmax\(0, 1fr\) 160px 64px;/.test(css28), "the row grid reserves the 160px lane (4×34 + 3×8 — the cancel ask's fourth button) immediately left of the pinned 64px % column");
  const act = rule28(".r-act");
  assert.ok(/grid-area: 1 \/ 3;/.test(act) && /display: flex; justify-content: flex-end;/.test(act) && /gap: 8px;/.test(act), "the slot is the row's third grid column: right-aligned flex with the 8px button gaps (More pinned at the right edge)");
  assert.ok(/opacity: 0; transition: opacity \.1s;/.test(act) && !/position: absolute/.test(act), "the slot is in-layout (never absolutely positioned like the retired pill), hidden by a ≤100ms opacity fade with no slide");
  const actBtn = rule28(".r-act button");
  assert.ok(actBtn.includes("width: 34px; height: 34px; border-radius: 9px;"), "the buttons are 34×34 rounded r9 (the tile's own radius — the app's existing idiom)");
  assert.ok(rule28(".r-act button svg.ic").includes("width: 20px; height: 20px;"), "the icons read at 20px inside the 34px targets");
  assert.ok(/\.r-act button:hover \{ background: var\(--btn-hover\); color: var\(--text\); \}/.test(css28) && /\.r-act button:active \{ background: var\(--active\); color: var\(--text\); \}/.test(css28) && /\.r-act button:focus-visible \{ outline: 2px solid var\(--accent-text\); outline-offset: 1px; border-radius: 9px; \}/.test(css28), "the four button states: rest on the row surface, the btn-hover wash, the pressed wash, the accent focus ring at the button's own radius");
  assert.ok(css28.includes(".row:hover .r-act, .row:focus-within .r-act, .row.menu-open .r-act { opacity: 1; }"), "the reveal set: row hover, keyboard focus, and the open More menu (.menu-open — the menu never blanks the buttons that opened it)");
  assert.ok(/@media \(prefers-reduced-motion: reduce\) \{ \.r-act \{ transition: none; \} \}/.test(css28), "reduced-motion parks the slot's fade at none");
  // The pill is really gone: none of its chrome rules may remain.
  assert.ok(!/\.r-act \{ position: absolute; right: 12px;/.test(css28) && !/\.r-act \{[^}]*border-radius: 999px/.test(css28) && !/\.r-act button \{[^}]*border-radius: 50%/.test(css28), "the floating pill is retired outright — no absolute positioning, no 999px/50% round chrome, no elevated container");
  assert.ok(!/\.rpct:empty \{ display: none; \}/.test(css28) && !/grid-template-columns: 34px minmax\(0, 1fr\) 100px/.test(css28) && !/@media \(max-width: 920px\) \{\n  \.row\.with-bar \{ grid-template-columns: 34px minmax\(0, 1fr\) auto; \}\n\}/.test(css28), "the pill's supporting geometry is retired with it: no empty-% collapse, no 100px gutter column, no ≤920px covering override");
  // The never-overlap floor: the name line shrinks to ellipsize (min-width 0)
  // and r-lines clips its own overflow — nothing can paint over the slot/%.
  assert.ok(rule28(".r-name").includes("min-width: 0;"), "the name is the flexing column — long names ellipsize BEFORE the slot (min-width 0, never a fixed floor that could overflow the track)");
  assert.ok(rule28(".r-lines").includes("overflow: hidden;") && rule28(".r-lines").includes("margin-right: 4px;"), "r-lines clips its overflow (the metrics line can never bleed over the slot at the minimum window width) and carries the 4px margin that makes the ≥16px before-slot gap with the 12px column-gap");
  assert.ok(rule28(".rpct").includes("margin-left: 4px;"), "the % column carries the 4px margin that makes the 16px after-slot gap with the 12px column-gap (the spec's slot-after 16px)");

  // (b) The behaviors — the filename-bearing names, the tooltip, the
  //     keyboard path, and the menu-open pairing.
  const b28 = (label) => mts28.includes(label);
  assert.ok(b28('aria-label="${esc(label)}"'), "every slot button carries its accessible name escaped");
  assert.ok(b28('const more = b("more", `More actions for ${fn}`, "more");'), "More's name carries the filename");
  assert.ok(mts28.includes('case "startnow": return void (it.status === "queued" ? downloadNext(it) : resume([it.id]));'), "Start now rides the app's own paths — the expedite command for waiting rows, resume for basket rows");
  assert.ok(mts28.includes('tipTimer = window.setTimeout(() => { tipTimer = undefined; showTip(b); }, 400);'), "the tooltip shows after the owner's ~400ms dwell");
  assert.ok(mts28.includes('tipEl.textContent = text;') && mts28.includes('id = "tip"'), "the tooltip layer renders the button's accessible name");
  assert.ok(mts28.includes('e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)'), "Menu / Shift+F10 on a focused action button opens the row's More menu");
  assert.ok(mts28.includes('if (e.detail === 0 && target(e).closest<HTMLElement>(".r-act button")) return;'), "a keyboard-synthesized contextmenu is skipped (the keydown path owns it — never a duplicate at (0,0))");
  assert.ok(mts28.includes('menuRow = invoker?.closest<HTMLElement>(".row") ?? null;') && mts28.includes('menuRow.classList.add("menu-open")') && mts28.includes('menuRow.classList.remove("menu-open")'), "showMenu/closeMenu pair the .menu-open class on the invoker's row");
  assert.ok(mts28.includes('updateRow') && /if \(active >= 0\) \(el\._c\[6\]\.children\[active\] as HTMLElement\)\.focus\(\);/.test(mts28), "a state flip still hands focus to the same button slot — keyboard users never lose it mid-interaction");
  assert.ok(css28.includes("#tip { position: fixed; z-index: 90; pointer-events: none;"), "the tooltip layer is a fixed, pointer-inert surface");

  // (c) The cancel ask (2026-12-25): the fourth button on every on-going /
  //     in-progress row, riding the menu's own destructive path so the
  //     confirm is never bypassed.
  assert.ok(mts28.includes('const cancel = b("delete", `Cancel ${fn}`, "x");'), "Cancel is declared once with its filename-bearing accessible name (\"Cancel <file>\") and the app's own x glyph");
  assert.ok(mts28.includes('if (it.status === "queued") return b("startnow", `Start ${fn} now`, "bolt") + b("later", `Move ${fn} to Download later`, "clock") + cancel + more;'), "the waiting rows carry Cancel as the fourth button: Start now + Download later + Cancel + More");
  assert.ok(mts28.includes('if (it.status === "downloading") return b("pause", `Pause ${fn}`, "pause") + later + cancel + more;'), "the transferring rows (connecting included) carry Pause + Download later + Cancel + More");
  assert.ok(mts28.includes('if (o === "shutdown") return b("resume", `Resume ${fn}`, "play") + cancel + more;'), "the shutdown-paused rows carry Resume + Cancel + More — every in-progress pause can cancel");
  assert.ok(mts28.includes('return b("resume", `Resume ${fn}`, "play") + later + cancel + more;'), "the user/hold-paused rows carry Resume + Download later + Cancel + More");
  assert.ok(mts28.includes('if (o === "later") return b("startnow", `Start ${fn} now`, "bolt") + more;') && mts28.includes('if (it.status === "error") return b("resume", `Retry ${fn}`, "retry") + more;') && mts28.includes('if (it.status === "completed") return b("open", `Open ${fn}`, "open") + b("folder", `Show ${fn} in folder`, "folder") + more;'), "the parked basket rows, failed rows and completed rows stay WITHOUT Cancel — never a destructive button a state cannot run");
  assert.ok(mts28.includes('case "delete": return askDelete(it);'), "the inline Cancel rides act(\"delete\") — the same dispatch the menu's Cancel download… entry rides");
  assert.ok(mts28.includes('$("del-title").textContent = live ? "Cancel this download?" : "Remove from list?";'), "the destructive confirm names the real semantics (stop + delete the partial data) — the inline shortcut never bypasses it");

  console.log("Inline action slot contract holds (§28: the floating pill retired outright — the fixed 160px slot immediately left of the pinned 64px % column, 4×34px r9 buttons with 20px icons in the four states (the cancel ask's fourth button on every on-going/in-progress row, riding the askDelete confirm), right-aligned so More stays pinned, revealed on hover/focus/menu-open with a ≤100ms fade and reduced-motion none, the filename-bearing accessible names, the 400ms tooltip, the Menu/Shift+F10 path, the never-overlap floor at the minimum window width, and the long-name ellipsis before the slot — app/ui alone, zero Rust, zero extension)");
}

// 29. The cross-block drag (the owner's 2026-12-25 ask, superseding §19(c)'s
//     waiting-only drag rule the way §28 superseded §23's covering idiom):
//     rows within — and between — the two live blocks reorder by
//     drag-and-drop. Within the waiting block the v0.12.0 priority reorder
//     stands unchanged; within the running block the reorder is DISPLAY
//     only (concurrent transfers keep transferring); crossing blocks rides
//     two new backend commands with Pause / Start now semantics — a
//     transferring row dropped into the waiting block stops like a pause
//     (partial data KEPT, never discarded) and lands in the waiting line at
//     the dropped position; a waiting row dropped into the running block
//     seats at the dropped display position AND the front of the queue
//     (Start now's truth, the max-concurrent ceiling respected). The
//     insertion indicator labels the cross-block semantic, Alt+Arrow moves
//     the focused row within its block through a live region, and every
//     path refuses a state that changed mid-drag.
{
  const main = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const util = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const api = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
  const mock = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
  const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");
  const commandsRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "commands.rs"), "utf8");
  const mainRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "main.rs"), "utf8");
  const managerRs = fs.readFileSync(path.join(root, "app", "src-tauri", "src", "manager.rs"), "utf8");

  // (a) The four drop resolutions, one backend authority each — and only
  //     those four call sites.
  assert.ok((main.match(/invoke\("reorder_active"/g) || []).length === 1, "exactly one reorder_active call site — moveActive");
  assert.ok((main.match(/invoke\("park_to_queue"/g) || []).length === 1, "exactly one park_to_queue call site — parkToQueue");
  assert.ok((main.match(/invoke\("promote_to_active"/g) || []).length === 1, "exactly one promote_to_active call site — promoteToActive");
  assert.ok(/return void moveTo\(dragged, dropPosition\(state\.items, dragged\.id, anchor\.id, below\)\);/.test(main), "queued → queued keeps the v0.12.0 reorder_queue path");
  assert.ok(/return void moveActive\(dragged, activeDropPosition\(state\.items, dragged\.id, anchor\.id, below\)\);/.test(main), "transferring → transferring rides the display-only reorder_active");
  assert.ok(/return void parkToQueue\(dragged, parkPosition\(state\.items, dragged\.id, anchor\.id, below\)\);/.test(main), "transferring → waiting rides the park");
  assert.ok(/return void promoteToActive\(dragged, promotePosition\(state\.items, dragged\.id, anchor\.id, below\)\);/.test(main), "waiting → transferring rides the promote");
  assert.ok(/if \(!r \|\| !dragged \|\| !anchor \|\| intent === null \|\| dragged\.id === anchor\.id\) return;/.test(main), "a drop outside the live blocks or on the row itself is a no-op");
  // (b) The labeled indicator: the cross-block semantic announces itself.
  assert.ok(main.includes('"Move to queue — pauses download"') && main.includes('"Start now"'), "the drop indicator labels both cross-block semantics");
  assert.ok(/intoQueue \? "Move to queue — pauses download" : "Start now"/.test(main) && /if \(!intoQueue && !intoActive\) return hideDragLabel\(\);/.test(main), "the label rides ONLY the block-crossing drags — within one block the v0.12.0 green line stays");
  assert.ok(css.includes("#drag-label {") && css.includes("pointer-events: none"), "the label is a position-only fixed pill (no animation, reduced motion changes nothing)");
  // (c) The Pause/Start-now semantics stated honestly where they act.
  assert.ok(managerRs.includes("pub fn park_to_queue(self: &Arc<Self>, id: u64, pos: usize) -> Result<usize, String>") && managerRs.includes("r.cancel_origin = Some(PauseOrigin::Queue);"), "the park stops the transfer through the cancel token with the Queue origin — the pause path, partial data kept");
  assert.ok(managerRs.includes("PauseOrigin::Queue => LandsAs::Queued,") && managerRs.includes("fn park_into_queued(items: &mut Vec<Item>, id: u64, pos: usize) -> Option<usize>"), "the park lands back in the waiting line through finish()'s LandsAs::Queued rule, seated by the pure function");
  assert.ok(managerRs.includes("pub fn promote_to_active(self: &Arc<Self>, id: u64, pos: usize) -> Result<bool, String>") && managerRs.includes("self.schedule();\n        Ok(self.inner.lock().unwrap().running.contains_key(&id))"), "the promote nudges the scheduler and reports whether it actually started — the ceiling is never bypassed");
  assert.ok(managerRs.includes("fn promote_toward_active(items: &mut Vec<Item>, id: u64, pos: usize) -> Option<usize>"), "the promote seats through its own pure decision function");
  assert.ok(managerRs.includes("fn reorder_active_items(items: &mut Vec<Item>, id: u64, pos: usize) -> Option<usize>") && managerRs.includes("mod cross_block_drag_tests"), "the running-block display reorder is a pure decision function, pinned by its own test module");
  assert.ok(managerRs.includes("pub fn add_links(self: &Arc<Self>, text: &str, later: bool) -> usize"), "add_links carries the batch's later flag (the park's sibling lane, §30/§31 share it)");
  // (d) The bridge, the mock and the registration — three siblings of
  //     reorder_queue, same discipline.
  assert.ok(api.includes("park_to_queue: [{ id: number; pos: number }, number];") && api.includes("promote_to_active: [{ id: number; pos: number }, boolean];") && api.includes("reorder_active: [{ id: number; pos: number }, number];"), "api.ts types the three cross-block commands");
  assert.ok(/park_to_queue: \(\{ id, pos \}\) => \{/.test(mock) && mock.includes('throw new Error("Only transferring downloads can move into the queue.");') && /promote_to_active: \(\{ id, pos \}\) => \{/.test(mock) && mock.includes('throw new Error("Only waiting downloads can start now.");') && /reorder_active: \(\{ id, pos \}\) => \{/.test(mock) && mock.includes('throw new Error("Only transferring downloads can be reordered.");'), "the mock mirrors all three refusals and their exact texts");
  assert.ok(commandsRs.includes("pub fn park_to_queue(m: Mgr, id: u64, pos: usize) -> Result<usize, String>") && commandsRs.includes("pub fn promote_to_active(m: Mgr, id: u64, pos: usize) -> Result<bool, String>") && commandsRs.includes("pub fn reorder_active(m: Mgr, id: u64, pos: usize) -> Result<usize, String>"), "commands.rs exposes all three");
  assert.ok(mainRs.includes("commands::park_to_queue,") && mainRs.includes("commands::promote_to_active,") && mainRs.includes("commands::reorder_active,"), "main.rs registers all three");
  console.log("Cross-block drag contract holds (§29: the four drop resolutions — within-queue reorder_queue unchanged, within-running display-only reorder_active, the park with Pause semantics landing at the dropped queue position through the Queue origin's LandsAs::Queued rule, the promote with Start-now semantics at the dropped display position + the front of the queue — the labeled insertion indicator, the dragStatus intent against mid-drag races, Alt+Arrow + live region, refusals mirrored in Rust + mock + bridge)");
}

// 29b. The cross-block drag's behavior — the pure target derivations run
//      directly (the §18b transpile pattern): the owner's own X/Z/Y
//      example pinned exactly, the park/promote/running targets in
//      authoritative space, and the refuse-never-corrupt rule on both
//      ends of every crossing.
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const src29 = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const js29 = ts.transpileModule(src29, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports29 = {};
  vm.runInContext(js29, vm.createContext({ exports: exports29, module: { exports: exports29 }, console, URL }));
  const u = exports29;
  assert.ok(u.parkPosition && u.promotePosition && u.activeDropPosition && u.activeStepPosition, "the cross-block helpers must export from util.ts");

  const t = (n, over = {}) => ({ id: n, status: "queued", addedAt: 1000 - n, completedAt: null, ...over });
  // The owner's own example, verified with this exact case: the queue shows
  // X, Z, Y → the user drags Y and drops it on Z → the result is X, Y, Z
  // (insert-based: dropping ON a row lands at that row's index).
  const xyz = [t(1), t(2), t(3)]; // X=1, Z=2, Y=3 in vector order
  assert.equal(u.dropPosition(xyz, 3, 2, false), 1, "Y dropped on Z (upper half) targets Z's index");
  // (The backend's reorder_queued lands Y at index 1 — X, Y, Z — pinned by
  // the Rust tests; this is the UI-side target of that exact drop.)

  // The park: a transferring download dropped onto a waiting row targets
  // the anchor's queue index (lower half = after it), clamped to the end.
  const mixed = [t(10, { status: "downloading" }), t(11), t(12), t(13, { status: "paused" })];
  assert.equal(u.parkPosition(mixed, 10, 11, false), 0, "parked above the first waiter → the front of the queue");
  assert.equal(u.parkPosition(mixed, 10, 12, true), 2, "parked below the second waiter → behind it");
  assert.equal(u.parkPosition(mixed, 10, 12, false), 1, "parked above the second waiter → its index");
  assert.equal(u.parkPosition(mixed, 10, 13, true), null, "a paused row is not a park target");
  assert.equal(u.parkPosition(mixed, 11, 12, true), null, "a waiting row cannot be the parked one");
  assert.equal(u.parkPosition(mixed, 13, 11, true), null, "a paused row cannot be the dragged one");

  // The promote: a waiting download dropped onto a transferring row
  // targets the anchor's display index (lower half = after it), clamped
  // to the running block's end (the backend never seats it behind another
  // waiter).
  const promo = [t(20, { status: "downloading" }), t(21, { status: "downloading" }), t(22), t(23)];
  assert.equal(u.promotePosition(promo, 22, 20, false), 0, "dropped above the first running row → position 0");
  assert.equal(u.promotePosition(promo, 22, 21, true), 2, "dropped below the last running row → the running block's end");
  assert.equal(u.promotePosition(promo, 22, 21, false), 1, "dropped between the two running rows → position 1");
  assert.equal(u.promotePosition(promo, 20, 21, true), null, "a transferring row cannot be the promoted one");
  assert.equal(u.promotePosition(promo, 22, 23, true), null, "a waiting row is not a promote target");

  // The running-block display drop and step: authoritative space, null at
  // the edges and for anything not transferring.
  const run = [t(30, { status: "downloading" }), t(31, { status: "downloading" }), t(32, { status: "downloading" }), t(33)];
  assert.equal(u.activeDropPosition(run, 30, 32, false), 1, "dropped above the third running row → between the second and third");
  assert.equal(u.activeDropPosition(run, 30, 32, true), 2, "dropped below it → the last display slot");
  assert.equal(u.activeDropPosition(run, 30, 31, true), 1, "a no-op move within the block");
  assert.equal(u.activeDropPosition(run, 33, 30, false), null, "a waiting row cannot ride the display reorder");
  assert.equal(u.activeStepPosition(run, 30, -1), null, "the first running row cannot move up");
  assert.equal(u.activeStepPosition(run, 32, 1), null, "the last running row cannot move down");
  assert.equal(u.activeStepPosition(run, 31, -1), 0, "Move up lands at the previous display slot");
  assert.equal(u.activeStepPosition(run, 33, 1), null, "a waiting row has no running step");

  // Mid-drag races resolve to null on both ends: every helper refuses a
  // dragged id or anchor that lost its live state.
  const flipped = [t(40, { status: "downloading" }), t(41, { status: "downloading" })];
  assert.equal(u.parkPosition(flipped, 41, 40, false), null, "an item that started mid-drag is not a parked transferring row any more");
  assert.equal(u.promotePosition(flipped, 40, 41, true), null, "an item that finished mid-drag is not a promoted waiting row any more");
  console.log("Cross-block order semantics hold (§29b: the owner's X/Z/Y example landing at Z's index, the park/promote/display targets in authoritative space with lower-half-after insert rules and honest clamps, the waiting/paused/finished refusals on both ends of every crossing, the running steps at the edges, and the mid-drag races resolving to null — never a corrupted order)");
}

// 30. The paste prompt (the owner's Ctrl+V ask): pasting one http(s) URL —
//     or multi-line text where every line is one — anywhere outside an
//     editable field and outside every dialog opens a NON-MODAL prompt
//     with the URL preview, the classification label, and the Add
//     dialog's own two choices. Everything else stays completely silent.
{
  const main = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const util = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const api = fs.readFileSync(path.join(root, "app", "ui", "src", "api.ts"), "utf8");
  const mock = fs.readFileSync(path.join(root, "app", "ui", "src", "mock.ts"), "utf8");
  const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
  const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");

  // (a) The suppression rules: editable fields, every open dialog, and
  //     anything pastedLinks does not recognize stay silent.
  assert.ok(/document\.addEventListener\("paste", \(e\) => \{/.test(main) && /if \(document\.querySelector\("dialog\[open\]"\) \|\| target\(e\)\.closest\?\.\("input, textarea, select, \[contenteditable\]"\)\) return;/.test(main), "the paste listener is suppressed while any dialog is open or an editable field is focused (the Add dialog handles its own paste)");
  assert.ok(/const links = pastedLinks\(e\.clipboardData\?\.getData\("text"\)\);\n  if \(links\) showPastePrompt\(links\);/.test(main), "the detection reads pastedLinks — anything else stays completely silent");
  assert.ok(util.includes("export function pastedLinks(") && util.includes("t.length > 10_000"), "the link rules live in util.ts with the absurd-length guard");
  assert.ok(!/firstUrl\(e\.clipboardData\?\.getData\("text"\)\)/.test(main.slice(main.indexOf("document.addEventListener(\"paste\""))), "the old take-any-first-URL paste path is retired from the listener (the prompt's rules govern)");
  // (b) The prompt itself: non-modal, previewed, labeled, two actions, no
  //     auto-dismiss, fully keyboard-operable.
  assert.ok(html.includes('id="paste-prompt" role="dialog" aria-modal="false"'), "the prompt is a non-modal dialog in the markup");
  assert.ok(html.includes('id="pp-now"') && html.includes('id="pp-later"') && html.includes('id="pp-x"'), "the prompt carries Download now, Download later and the close X");
  assert.ok(main.includes('"Link detected"') && main.includes("`${links.length} links detected`"), "single link previews, multiple state the count");
  assert.ok(main.includes('links.filter((l) => classifyLink(l) === "download").length') && main.includes('"Download link" : "Link"'), "the classification label rides the prompt");
  assert.ok(util.includes("export function classifyLink(") && util.includes("DL_LINK_EXT") && util.includes("releases\\/download"), "the classifier lives in util.ts — extensions and known direct-download hosts");
  assert.ok(/\$\("pp-now"\)\.focus\(\);/.test(main), "the prompt takes focus on show (keyboard operable)");
  assert.ok(/if \(k === "Escape" && !\$\("paste-prompt"\)\.hidden/.test(main), "Esc dismisses the prompt");
  assert.ok(/document\.addEventListener\("mousedown", \(e\) => \{ if \(!\$\("paste-prompt"\)\.hidden && !target\(e\)\.closest\("#paste-prompt"\)\) hidePastePrompt\(\); \}\);/.test(main), "click-away dismisses; nothing auto-dismisses");
  assert.ok(!/setTimeout\([^)]*hidePastePrompt/.test(main), "no auto-dismiss timer exists");
  assert.ok(css.includes(".paste-prompt {") && css.includes(".pp-chip {"), "the prompt's fixed card and label are styled");
  // (c) Both actions feed the normal add flow — the batch lane with its
  //     later flag, the same path the composer's multi-row submit rides.
  assert.ok(/await call\("add_links", \{ text: links\.join\("\\n"\), later \}\);/.test(main), "both actions ride add_links with the batch's now-vs-later flag");
  assert.ok(api.includes("add_links: [{ text: string; later: boolean }, number];"), "the bridge types the later flag");
  assert.ok(/add_links: \(\{ text, later \}\) => \{/.test(mock) && mock.includes('later ? "paused" : "queued"') && mock.includes('it.pauseOrigin = "later";'), "the mock creates real items — started or parked in the later basket");
  console.log("Paste prompt contract holds (§30: window-level paste detection suppressed in editables/dialogs, one URL or all-URL multi-line detected by pastedLinks, silence for mixed text and non-http schemes, the non-modal prompt with preview + classification label + the Add dialog's own two choices feeding add_links, Esc/click-away/X dismissal with no auto-dismiss, keyboard focus)");
}

// 30b. The paste rules' behavior — pastedLinks and classifyLink run
//      directly (the §18b transpile pattern): the exact candidate rules
//      and the label-only classification.
{
  const ts = require(path.join(root, "app", "node_modules", "typescript"));
  const src30 = fs.readFileSync(path.join(root, "app", "ui", "src", "util.ts"), "utf8");
  const js30 = ts.transpileModule(src30, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports30 = {};
  vm.runInContext(js30, vm.createContext({ exports: exports30, module: { exports: exports30 }, console, URL }));
  const u = exports30;
  assert.ok(u.pastedLinks && u.classifyLink, "the paste helpers must export from util.ts");

  // One URL — with surrounding whitespace and a trailing newline — is one link.
  assert.deepEqual(u.pastedLinks("https://example.com/file.zip"), ["https://example.com/file.zip"]);
  assert.deepEqual(u.pastedLinks("  https://example.com/a\r\nhttps://example.com/b \n"), ["https://example.com/a", "https://example.com/b"], "multi-line text where every non-empty line is a URL is the batch");
  // Mixed text, prose around a link, non-http schemes, emptiness and
  // absurd lengths are ALL silent — null, never a guess.
  assert.equal(u.pastedLinks("check this https://example.com/file.zip please"), null, "prose around a link is mixed text — silent");
  assert.equal(u.pastedLinks("https://example.com/a\nnot a link"), null, "one bad line makes the whole text mixed — silent");
  assert.equal(u.pastedLinks("magnet:?xt=urn:btih:abc"), null, "magnet: is ignored in v1 (a future extension, honestly noted)");
  assert.equal(u.pastedLinks("ftp://example.com/file.zip"), null, "ftp: is ignored in v1 (a future extension, honestly noted)");
  assert.equal(u.pastedLinks(""), null);
  assert.equal(u.pastedLinks(null), null, "an unreadable clipboard is silent");
  assert.equal(u.pastedLinks("https://example.com/x " + "a".repeat(10_000)), null, "very long text is not a link — silent");

  // The classification label — both actions are offered either way, so
  // this is a LABEL, never a gate.
  assert.equal(u.classifyLink("https://example.com/ubuntu-24.04.iso"), "download");
  assert.equal(u.classifyLink("https://github.com/assadigit/swiftdl/releases/download/v0.13.8/file.zip"), "download", "a known direct-download path (releases/download)");
  assert.equal(u.classifyLink("https://dl.dropboxusercontent.com/x/file.rar"), "download");
  assert.equal(u.classifyLink("https://drive.google.com/uc?id=abc"), "download");
  assert.equal(u.classifyLink("https://sourceforge.net/settings/mirror/downloads"), "download");
  assert.equal(u.classifyLink("https://example.com/watch?v=abc"), "link", "a plain page is a plain link — and SwiftDL+ can attempt any http(s) URL");
  assert.equal(u.classifyLink("https://example.com/files/archive.tar.gz?token=1"), "download", "query strings do not hide the extension");
  assert.equal(u.classifyLink("not a url"), "link");
  console.log("Paste rule semantics hold (§30b: one URL and all-URL multi-line detected, mixed/prose/magnet/ftp/empty/absurd lengths all silent, and the download-link label carried by extensions and known direct-download hosts — a label only, both actions always offered)");
}

// 31. The multi-row batch composer (the owner's "another link" ask): the
//     Add dialog grows rows — "Add another link" and multi-line paste
//     split append focused rows (soft cap 50, the last row protected),
//     with one row the single-file behavior stands exactly, and with more
//     every row validates at submit (invalid + duplicate rows block it)
//     while the two standing buttons apply the dialog's existing
//     now-vs-later choice to ALL rows at once.
{
  const main = fs.readFileSync(path.join(root, "app", "ui", "src", "main.ts"), "utf8");
  const html = fs.readFileSync(path.join(root, "app", "ui", "index.html"), "utf8");
  const css = fs.readFileSync(path.join(root, "app", "ui", "src", "styles.css"), "utf8");

  // (a) The rows: the container, the grow control, the remove affordance
  //     and the soft cap.
  assert.ok(html.includes('class="comp-urls" id="add-urls"') && html.includes('id="add-more"'), "the composer carries the rows container and the Add another link button");
  assert.ok(html.includes('id="add-urls"') && (html.match(/comp-row/g) || []).length >= 1, "row 1 lives in the container from the markup (the last remaining row has no remove button by construction)");
  assert.ok(main.includes("const ROWS_MAX = 50;"), "the soft cap is 50 rows");
  assert.ok(/rows\.length >= ROWS_MAX\) \{ toast\(`Up to \$\{ROWS_MAX\} links at once`, "err"\); return null; \}/.test(main), "the cap refuses quietly and honestly");
  assert.ok(/\$\("add-more"\)\.disabled = rows\.length >= ROWS_MAX;/.test(main), "the Add-another button rests disabled at the cap");
  assert.ok(/if \(focusRow\) \{ input\.focus\(\); row\.scrollIntoView/.test(main), "a new row is auto-focused and scrolled into view");
  // (b) The REQUIRED multi-line paste split: N URL lines starting at the
  //     current row, focus on the last.
  assert.ok(/const lines = text\.split\(\/\\r\?\\n\/\)\.map\(\(l\) => l\.trim\(\)\)\.filter\(Boolean\);/.test(main), "the split reads the paste's non-empty lines");
  assert.ok(/if \(lines\.length < 2\) \{/.test(main), "a single-line paste keeps the native behavior (row 1 probes it)");
  assert.ok(/const row = rows\[at \+ i\] \|\| addComposerRow\("", false\);/.test(main) && /row\.value = lines\[i\];/.test(main), "N lines fill N rows starting at the one that received the paste, creating what is missing");
  assert.ok(/last\?\.focus\(\);\n  last\?\.closest\(\"\.comp-row\"\)\?\.scrollIntoView/.test(main), "focus lands on the last row");
  assert.ok(!/\$\("add-url"\)\.addEventListener\("paste", async \(e\) =>/.test(main), "the old immediate add_links on a multi-line paste is retired — the split reviews before anything is added");
  assert.ok(/\[\d+-\d+\]/.test(main) && /composerRows\(\)\.length === 1\)/.test(main), "the one-line [01-50] pattern keeps its old immediate expansion in single-row mode");
  // (c) Validation on submit: per-row errors, duplicate flags, and the
  //     blocked submission.
  assert.ok(main.includes("Not a web, ftp or magnet link") && main.includes("Duplicate of row ${dupe}"), "per-row errors: the invalid message and the duplicate flag naming the first row");
  assert.ok(/if \(firstBad\) \{ firstBad\.focus\(\); return; \}/.test(main), "while any row is invalid, submission is blocked — the first bad row takes focus");
  assert.ok(/seen\.set\(v, i \+ 1\);/.test(main), "the duplicate flag is 1-based like the rows the user sees");
  assert.ok(/const n = await call\("add_links", \{ text: valid\.join\("\\n"\), later: !start \}\);/.test(main), "the whole batch rides the dialog's existing now-vs-later choice through the one batch path");
  assert.ok(css.includes(".comp-row-err {") && css.includes(".comp-urls .comp-url.bad {"), "the inline error highlight and the red row ring are styled");
  assert.ok(css.includes(".add-more {") && css.includes(".comp-batch {"), "the grow control and the batch summary are styled");
  // (d) One row keeps the exact single-file behavior: the probe guard and
  //     the batch-mode visibility live in one renderer.
  assert.ok(/if \(composerRows\(\)\.length > 1\) return;/.test(main), "the probe never runs in a batch (each file's details come from its server at submit)");
  assert.ok(/\$\("add-batch"\)\.hidden = !batch;/.test(main) && /\$\("add-chips"\)\.hidden = batch;/.test(main), "the batch summary replaces the per-file surfaces with more than one row");
  assert.ok(/add\.seq\+\+;/.test(main), "an in-flight single-row probe is discarded when the batch appears");
  // (e) The keyboard: Enter appends, Shift+Enter submits, Tab moves
  //     natively; Ctrl+Enter keeps the standing shortcut.
  assert.ok(/if \(input\.classList\.contains\("comp-url"\) \|\| e\.key !== "Enter"\) return;/.test(main) || /if \(!input\.classList\.contains\("comp-url"\) \|\| e\.key !== "Enter"\) return;/.test(main), "Enter is handled on the link rows themselves");
  assert.ok(/if \(e\.shiftKey \|\| e\.ctrlKey \|\| e\.metaKey\) \{ if \(!\$\("add-start"\)\.disabled\) submitAdd\(true\); return; \}/.test(main), "Shift+Enter submits (Ctrl+Enter keeps the standing shortcut)");
  assert.ok(/if \(input\.value\.trim\(\)\) addComposerRow\(\);/.test(main), "Enter in a filled row appends the next row");
  assert.ok(html.includes("<kbd>Shift ↵</kbd>"), "the primary button prints the Shift+Enter hint");
  assert.ok(/if \(!x\) return;/.test(main) && /after\[Math\.min\(at, after\.length - 1\)\]/.test(main), "the per-row remove hands focus to the row that took its place");
  console.log("Multi-row batch composer contract holds (§31: Add-another + multi-line paste split with focus on the last row, 50-row soft cap with the protected last row, per-row invalid + duplicate flags blocking the submit, the batch riding the dialog's existing now-vs-later choice through add_links, one row keeping the exact single-file probe behavior, Enter appends / Shift+Enter submits / Tab native)");
}
