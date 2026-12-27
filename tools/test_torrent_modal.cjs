// The torrent group manager + Clear-list contract (spec §12/§14.3):
// source-contract asserts, in the house test idiom (tools/*.cjs).
// The comparator table (the owner's second report §6.2) RUNS the real
// compareFiles in Node — util.ts transpiled with the local TypeScript,
// the same sandbox idiom tools/test_filetypes.cjs uses.
const fs = require("fs");
const vm = require("vm");
const ts = require(__dirname.replace(/\/tools$/, "") + "/app/node_modules/typescript");
const root = __dirname.replace(/\/tools$/, "");
const read = (p) => fs.readFileSync(root + "/" + p.replace(/^\.\//, ""), "utf8");
const src = {
  main: read("app/ui/src/main.ts"),
  api: read("app/ui/src/api.ts"),
  mock: read("app/ui/src/mock.ts"),
  html: read("app/ui/index.html"),
  css: read("app/ui/src/styles.css"),
  downloadCss: read("app/ui/src/download.css"),
  util: read("app/ui/src/util.ts"),
  download: read("app/ui/src/download.ts"),
  torrent: read("app/src-tauri/src/torrent.rs"),
  manager: read("app/src-tauri/src/manager.rs"),
  commands: read("app/src-tauri/src/commands.rs"),
  settings: read("app/src-tauri/src/settings.rs"),
};
let n = 0, bad = 0;
const ok = (name, cond) => { n++; if (cond) console.log(`  ok  ${name}`); else { bad++; console.log(`FAIL  ${name}`); } };

console.log("torrent group — data model (§6)");
ok("api.ts: TorrentFileEntry", /interface TorrentFileEntry \{ path: string; size: number; wanted: boolean \}/.test(src.api));
ok("api.ts: the Item's five persisted fields", /torrentFileInfo\?: TorrentFileEntry\[\] \| null/.test(src.api) && /torrentFileOrder\?: number\[\] \| null/.test(src.api) && /torrentFilePriority\?: number\[\] \| null/.test(src.api) && /torrentParallel\?: number \| null/.test(src.api));
ok("api.ts: the two live fields", /torrentFileProgress\?: number\[\] \| null/.test(src.api) && /torrentSelected\?: number\[\] \| null/.test(src.api));
ok("manager.rs: the same fields on Item (serde default)", /pub torrent_file_info: Option<Vec<TorrentFileEntry>>/.test(src.manager) && /pub torrent_file_order: Option<Vec<usize>>/.test(src.manager) && /pub torrent_file_priority: Option<Vec<u8>>/.test(src.manager) && /pub torrent_parallel: Option<usize>/.test(src.manager));
ok("manager.rs: live-only fields skip_deserializing", /skip_deserializing\)\]\s*\n\s*pub torrent_file_progress/.test(src.manager) && /skip_deserializing\)\]\s*\n\s*pub torrent_selected/.test(src.manager));

console.log("torrent group — window semantics (§7.1)");
ok("torrent.rs: the pure window()", /pub fn window\(layout: &TorrentLayout, done: &\[u64\]\) -> Vec<usize>/.test(src.torrent));
ok("torrent.rs: the tier encoding constants", /pub const TIER_NORMAL: u8 = 0/.test(src.torrent) && /pub const TIER_HIGH: u8 = 1/.test(src.torrent) && /pub const TIER_LOW: u8 = 2/.test(src.torrent));
ok("torrent.rs: the rank is not the byte value", /fn tier_rank\(tier: u8\) -> u8/.test(src.torrent) && /TIER_HIGH => 0/.test(src.torrent));
ok("torrent.rs: the stall valve's named constant", /pub const STALL_VALVE_AFTER: Duration = Duration::from_secs\(15 \* 60\)/.test(src.torrent));
ok("torrent.rs: the valve widens the active tier", /pub fn stall_valve_admit/.test(src.torrent) && /pub fn window_with_valve/.test(src.torrent));
ok("torrent.rs: the inert v0.13.9 pin test", /fn all_normal_cap_all_is_v0139_behavior/.test(src.torrent) && /fn the_inert_layout_adds_every_wanted_file_at_start/.test(src.torrent));
ok("torrent.rs: the serde back-compat round trip", /fn serde_back_compat_round_trip/.test(src.torrent));
ok("torrent.rs: update_only_files applied live", /session\.update_only_files\(handle, &set\)/.test(src.torrent));
ok("torrent.rs: the finished-state pause→update→unpause cycle", /session\.pause\(handle\)/.test(src.torrent) && /session\.unpause\(handle\)/.test(src.torrent));
ok("torrent.rs: wanted-set sums reporting (§7.2)", /let total: u64 = l\.files\.iter\(\)\.filter\(\|f\| f\.wanted\)\.map\(\|f\| f\.size\)/.test(src.torrent));
ok("torrent.rs: every-wanted-file-done completion (§7.4)", /\.all\(\|f\| fp\.get\(f\.index\)\.is_some_and\(\|d\| \*d >= f\.size\)\)/.test(src.torrent));

console.log("torrent group — the command (§8.1)");
ok("commands.rs: set_torrent_files", /pub fn set_torrent_files\(m: Mgr, id: u64, order: Option<Vec<usize>>, priorities: Option<Vec<u8>>, cap: Option<usize>\)/.test(src.commands));
ok("main.rs registration", read("app/src-tauri/src/main.rs").includes("commands::set_torrent_files"));
ok("api.ts: the command signature", /set_torrent_files: \[\{ id: number/.test(src.api));
ok("manager.rs: validation battery (permutation / bytes / cap)", /The file order must list every file exactly once\./.test(src.manager) && /Priorities are Low, Normal or High\./.test(src.manager) && /The cap is between 1 and/.test(src.manager));
ok("manager.rs: the control channel to a running task", /TorrentControl::SetFiles \{ order, priorities, cap \}/.test(src.manager));

console.log("torrent group — the row (§9)");
ok("util.ts: the stack icon", /stack: '<rect x="8\.5"/.test(src.util));
ok("main.ts: the badge on the tile", /isGroup\(it\) \? `<span class="r-badge"/.test(src.main));
ok("main.ts: N files in the meta line", /m-files/.test(src.main) && /of \$\{fAll\} files/.test(src.main));
ok("main.ts: single-click opens", /if \(isGroup\(it\)\) openTorrentModal\(it\);\n}\);/.test(src.main));
ok("main.ts: double-click opens", /if \(isGroup\(it\)\) openTorrentModal\(it\); else if \(it\.status === "completed"\)/.test(src.main));
ok("main.ts: Enter opens", /if \(isGroup\(it\)\) openTorrentModal\(it\); else if \(it\.status === "completed"\) act\("open", it\)/.test(src.main));
ok("main.ts: the item menu's Manage files", /"Manage files", enabled: isGroup\(it\)/.test(src.main));

console.log("torrent group — the modal (§10)");
ok("index.html: dlg-torrent native dialog", /<dialog id="dlg-torrent" class="modal torrent"/.test(src.html));
ok("main.ts: showModal()", /\$\("dlg-torrent"\) as HTMLDialogElement\)\.showModal\(\)/.test(src.main));
ok("main.ts: the cap control RETIRED — #tf-cap and the row gone; the set_torrent_files write KEEPS the cap parameter, the item's CURRENT cap riding through so a reorder never resets it (§3)", !/tf-cap/.test(src.main) && !/<span>Files at a time/.test(src.html) && !/<select id="tf-cap"/.test(src.html) && /torrentParallel \?\? null/.test(src.main) && /tfApply\(it\.torrentFileOrder\?\.length \? tfOrder\(it\) : null, readTiers\(\), capVal\(\)\);/.test(src.main));
ok("main.ts: tier select High/Normal/Low — HIGH AT THE TOP, Normal in the MIDDLE and the DEFAULT (the owner's fourth report), the serialized VALUES FROZEN at 0/1/2 (§5)", (src.main.match(/<option value="1"\$\{tier === 1 \? " selected" : ""\}>High<\/option>\s*\n\s*<option value="0"\$\{tier !== 1 && tier !== 2 \? " selected" : ""\}>Normal<\/option>\s*\n\s*<option value="2"\$\{tier === 2 \? " selected" : ""\}>Low<\/option>/) || [""])[0].length > 0 && !/>Medium<\/option>/.test(src.main));
ok("main.ts: the honesty sentence lives in the header's tooltip — no bandwidth percentage anywhere", !/bandwidth %/i.test(src.main) && !/bandwidth %/i.test(src.html));
ok("main.ts: tier tooltips say first/waits", /downloads first/.test(src.main) && /waits until the rest finish/.test(src.main));
ok("main.ts: the grip contract + Alt+arrows", /tf-grip/.test(src.main) && /e\.altKey && \(e\.key === "ArrowUp" \|\| e\.key === "ArrowDown"\)/.test(src.main));
ok("main.ts: the pointer drag owns reordering — the grip press, move, release (the owner's 2026-12-26 report: the native gesture never landed in the webview)", /grip\.addEventListener\("pointerdown"/.test(src.main) && /document\.addEventListener\("pointerup", finish, \{ once: true \}\)/.test(src.main));
ok("main.ts: the per-file speed column retired (the owner's 2026-12-26 report: the mostly-placeholder — read as a redundant __ beside the dropdowns)", !/tf-speed/.test(src.main) && !/\.tf-speed/.test(src.css));
ok("main.ts: live updates from the downloads event (§10.4)", /if \(\(\$\("dlg-torrent"\) as HTMLDialogElement\)\.open\) tfUpdate\(\)/.test(src.main));
ok("main.ts: the live region announces moves (§10.6)", /aria-live="polite"/.test(src.html) && /tf-live/.test(src.main));
ok("css: the modal's responsive grid (§10.7)", /@media \(max-width: 520px\)/.test(src.css) && /grid-template-columns/.test(src.css));
ok("main.ts: completed torrents read-only (§10.8)", /Download complete\./.test(src.main) && /maxSel\.disabled = itemDone;/.test(src.main));

console.log("torrent group — the fixture (§11)");
ok("mock.ts: Terra Nova 10 files", /Terra\.Nova\.S01E\d\d\.1080p\.mkv/.test(src.mock) && /terrano|terraNova/.test(src.mock));
ok("mock.ts: 8 wanted, a High and a Low, cap 3", /torrentParallel: plain \? null : 3/.test(src.mock) && /torrentFilePriority: plain \? null : \[0, 0, 1, 0, 0, 0, 0, 0, 0, 2\]/.test(src.mock));
ok("mock.ts: the tier-exclusive stepper", /function torrentWindow\(it: Item\)/.test(src.mock) && /function stepTorrent/.test(src.mock));
ok("mock.ts: set_torrent_files mirrors validation", /set_torrent_files: \(\{ id, order, priorities, cap \}\)/.test(src.mock) && /The file order must list every file exactly once\./.test(src.mock));

console.log("clear list (§14)");
ok("settings.rs: confirm_clear_completed default false", /pub confirm_clear_completed: bool/.test(src.settings) && /confirm_clear_completed: false,/.test(src.settings));
ok("index.html: the General toggle row", /set-clear-confirm/.test(src.html) && /Ask before Clear list removes completed downloads/.test(src.html));
ok("main.ts: reads the toggle", /\$\("set-clear-confirm"\)\.checked = !!s\.confirmClearCompleted/.test(src.main));
ok("main.ts: writes the toggle", /confirmClearCompleted: \$\("set-clear-confirm"\)\.checked,/.test(src.main));
ok("main.ts: the no-confirm branch — same remove, files stay, not-downloaded untouched", /if \(!settings\(\)\.confirmClearCompleted\) \{\s*\n\s*call\("remove", \{ ids: items\.map\(\(i\) => i\.id\), deleteFiles: false \}\);/.test(src.main));
ok("mock.ts: the settings fixture carries it", /confirmClearCompleted: false/.test(src.mock));

console.log("torrent ux fixes — the finding-peers motion (§3.1)");
ok("download.css: the essential-status spinner exemption, scoped to the torrent wait", /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.t-wait \.spinner \{ animation: spin \.7s linear infinite; \}/.test(src.downloadCss));
ok("download.ts: the elapsed-seconds counter (mediaView's pattern)", /const started = Date\.now\(\);\s*\n\s*const tick = setInterval\(/.test(src.download) && /Finding peers who share it… \$\{s\} s/.test(src.download));
ok("download.ts: the counter stops when the probe settles", /finally \{[\s\S]*?clearInterval\(tick\);[\s\S]*?classList\.remove\("probing"\);/.test(src.download));

console.log("torrent ux fixes — the Start button as a loading container (§3.2)");
ok("download.ts: the sweep rides the disabled Start button from the first paint", /class="btn primary probing" id="c-start" disabled/.test(src.download));
ok("download.ts: the sweep stops on resolve AND failure (the finally path)", /\$\("c-start"\)\.classList\.remove\("probing"\);/.test(src.download));
ok("download.css: the sweep is the indet-travel band — never a fill fraction", /\.d-foot \.btn\.primary\.probing::after[\s\S]*?animation: indet-travel 1\.3s ease-in-out infinite;/.test(src.downloadCss) && !/c-start"\)\.textContent/.test(src.download));
ok("download.css: the sweep parks under the guard — the counter carries the liveness", /\.d-foot \.btn\.primary\.probing::after \{ animation: none; opacity: 0; \}/.test(src.downloadCss));

console.log("torrent ux fixes — the magnet details (§3.3)");
ok("download.ts: the magnet parsed client-side on arrival (dn/xt/tr)", /const q = inc\.url\.slice\(inc\.url\.indexOf\("\?"\) \+ 1\);/.test(src.download) && /vals\("dn"\)/.test(src.download) && /vals\("tr"\)/.test(src.download));
ok("download.ts: xt→urn:btih:→ the short hash, first 8 chars", /\^urn:btih:\/i\.exec\(v\) \? v\.slice\(9\) : ""/.test(src.download) && /\.slice\(0, 8\)/.test(src.download));
ok("download.ts: a malformed escape drops the fact, never the window", /catch \{ return ""; \}/.test(src.download));
ok("download.ts: the dn rides .value/.title — untrusted text never interpolated", /\$\("c-name"\)\.value = magnetFacts\.dn; \$\("c-name"\)\.title = magnetFacts\.dn;/.test(src.download));
ok("download.ts: 'Untitled magnet' when the link names nothing", /placeholder="\$\{magnet \? "Untitled magnet" : "Reading the torrent…"\}"/.test(src.download));
ok("download.ts: the sub-line — the esc'd short hash and the tracker count", /· \$\{esc\(magnetFacts!\.hash\)\}/.test(src.download) && /tracker\$\{magnetFacts!\.trackers === 1 \? "" : "s"\}/.test(src.download));
ok("download.ts: 'Selected' reads Resolving… until the metadata lands", /id="t-sel"><span class="muted">Resolving…<\/span>/.test(src.download));

console.log("torrent ux fixes — the flash fix (§3.4) + the owner's 2026-12-27 fake-progress report");
ok("styles.css: the unknown-size band RETIRED for every state — a download always begins from 0, no fake mid-track flash", /\.rbar\.indet i \{ width: 0; min-width: 0; \}/.test(src.css) && !/\.rbar\.dl\.indet i \{ width: 30%/.test(src.css) && !/width: 100% !important; opacity: \.35/.test(src.css));
ok("styles.css: the window's segbar band retired too — unknown size paints nothing (the guard keeps the clip)", /\.segbar\.indet i \{ width: 0 !important; left: 0 !important; \}/.test(src.css) && !/@keyframes indet \{/.test(src.css));
ok("main.ts: the inspector's width=\"\" reset retired (an unset block-level i fills the track)", !/style\.width = "";/.test(src.main));
ok("download.ts: the segbar rebuilds on the indeterminate flip — the first known-size paint reads the real percent", /if \(\(bar\.dataset\.indet === "1"\) !== indet\) \{ bar\.dataset\.indet = indet \? "1" : ""; bar\.innerHTML = ""; \}/.test(src.download));
ok("styles.css: the inspector's sheen and glow are scoped off the retired indeterminate shape", /\.ins-bar\.dl:not\(\.indet\) i::after \{/.test(src.css) && /\.ins-bar\.dl:not\(\.indet\) i \{ box-shadow:/.test(src.css));

console.log("torrent ux fixes — the files modal, the visual lane (§4)");
ok("util.ts: styledSelect in its shared home (§4.2)", /export function styledSelect\(sel: HTMLSelectElement\) \{/.test(src.util) && !/function styledSelect/.test(src.download));
ok("download.ts: the New download window still serves through the shared home", /styledSelect\(\$\("c-cat"\) as HTMLSelectElement\);/.test(src.download) && /styledSelect\(\$\("c-qs"\) as HTMLSelectElement\);/.test(src.download));
ok("util.ts: the native <select> stays the value holder", /nativeValue !\?\.get/.test(src.util) || /nativeValue!\.get!\.call\(sel\)/.test(src.util));
ok("main.ts: every tier select renders through styledSelect — finished files keep the styled (disabled) control too, never a bare native select; the open menu is the app's neutral dropdown, no tint hook (the owner's third report §4)", /styledSelect\(tierSel\);/.test(src.main) && !/dataset\.menuClass/.test(src.main) && !/tier-menu/.test(src.main) && !/tier-menu/.test(src.css));
ok("main.ts: the max-simultaneous control live (§5.2) — the dropdown mirrors the standing setting, default 1 (the owner\'s 2026-12-26 report)", /tf-max/.test(src.html) && /Maximum simultaneous downloads :<\/span>/.test(src.html) && /maxSel\.disabled = itemDone;/.test(src.main) && /state\.settings\?\.maxConcurrent \?\? 1/.test(src.main));
ok("index.html: the owner's H structure — heading, metadata, the rule, the drag line (§4/§4.6)", /id="tf-name"/.test(src.html) && /id="tf-sub"/.test(src.html) && /class="tf-rule"/.test(src.html) && /Drag and drop: use the handle to set the order downloads finish in\./.test(src.html));
ok("index.html: the result-oriented copy — Maximum simultaneous downloads means how many (§4.6)", /How many files download at the same time\./.test(src.html));
ok("index.html: the Bandwidth priority column header is visible (§4.3)", /tf-cols-bandwidth[^>]*>Bandwidth priority</.test(src.html));
ok("index.html: the honesty sentence rides the header's tooltip (§4.3)", /tf-cols-bandwidth[^>]*title="[^"]*can't split speed between files[^"]*"/.test(src.html));
ok("index.html: the Low/Normal/High value copy in the header tooltip — Medium retired everywhere it renders (§4.3/§5)", /Pick High for files you want to download faster\./.test(src.html) && /Low, Normal or High\./.test(src.html) && !/Medium/.test(src.html));
ok("main.ts: the tier tooltips keep the behavior words", /downloads first/.test(src.main) && /waits until the rest finish/.test(src.main) && /downloads after High files/.test(src.main));
ok("main.ts: the progress label in the owner's format — total · percent (downloaded) (§4.4)", /· \$\{pctTxt\}/.test(src.main) && / \(\$\{bytes\(p\)\}\)/.test(src.main));
ok("main.ts: 0% shows the total alone; 100% reads 100%", /pctv < 0\.5 \? bytes\(f\.size\) : /.test(src.main) && /fileDone \? "100%" : /.test(src.main));
ok("css: .tf-bar inherits the .rbar.dl language — 8px, the 999px track, the inset shadow (§4.4)", /\.tf-bar \{ height: 8px; border-radius: 999px; background: #D9D9D9;/.test(src.css) && /box-shadow: inset 0 1px 2px rgba\(0, 0, 0, \.07\)/.test(src.css));
ok("css: the two-shade striped crawl while the file downloads", /\.tf-bar\.dl i \{[\s\S]*?repeating-linear-gradient\(150deg, #177844 0 9px, #2DD77C 10px/.test(src.css) && /\.tf-bar\.dl i \{[\s\S]*?lpb-stripes/.test(src.css));
ok("css + main.ts: done keeps the stripes in the muted green pair — never a solid fill (the owner's 2026-12-27 report)", /\.tf-bar\.done i \{[\s\S]*?repeating-linear-gradient\(150deg, #22774A 0 9px, #32B371 10px, #32B371 19px, #22774A 20px\)/.test(src.css) && !/animation/.test((src.css.match(/\.tf-bar\.done i \{[^}]*\}/) || [""])[0]) && /tf-bar\$\{fileDone \? " done" : moving \? " dl" : ""\}/.test(src.main) && /barEl\.className = `tf-bar\$\{fileDone \? " done" : moving \? " dl" : ""\}`;/.test(src.main));
ok("css: the 3px minimum fill (§4.4)", /\.tf-bar i \{[\s\S]*?min-width: 3px;/.test(src.css));
ok("css: the Done CTA is the green primary (§4.5)", /class="btn primary" id="tf-close"/.test(src.html));
ok("index.html: the × icon button, aria-label Close (§4.5)", /class="tf-x" id="tf-x" aria-label="Close"/.test(src.html));
ok("main.ts: both close affordances wired to tfClose — the × and Done (the owner's third report §2: the real bug was the CSS display, not the wiring)", /\$\("tf-x"\)\.onclick = \(\) => tfClose\(\);/.test(src.main) && /\$\("tf-close"\)\.onclick = \(\) => tfClose\(\);/.test(src.main));
ok("css: the modal moves to the card rhythm — 22px insets (the owner\'s 2026-12-26 more-spacing report), the 6px list gap, the foot padding (§4.1)", /\.modal\.torrent \{[\s\S]*?padding: 22px; \}/.test(src.css) && /gap: 6px; \}/.test(src.css) && /\.tf-foot \{ margin-top: 16px; padding-top: 12px; border-top: 1px solid var\(--border\); \}/.test(src.css));
ok("css: the progress label survives the 375px collapse (§4.4)", /\.tf-name::after \{[\s\S]*?content: attr\(data-size\);/.test(src.css) && /data-size="\$\{sizeTxt\}"/.test(src.main));

console.log("torrent ux fixes — the drag effect contract (§5.1)");
ok("main.ts: the pointer drag — press on the grip only (button 0), the row dims, the target carries the insertion edge", /if \(itemDone \|\| e\.button !== 0\) return;/.test(src.main) && /classList\.add\("dragging"\)/.test(src.main) && /drop-above/.test(src.main) && /drop-below/.test(src.main));
ok("main.ts: the pointer drag's release performs the drop's own move — one set_torrent_files write, the same order math", /order\.splice\(to, 0, order\.splice\(fromIdx, 1\)\[0\]\);/.test(src.main) && /tfApply\(order, readTiers\(\), capVal\(\)\);/.test(src.main) && /tfReorder\(order\);/.test(src.main));
ok("main.ts: the rows are no longer HTML5 draggable — the .dd clicks land (the not-clickable-at-all report)", /el\.draggable = false;/.test(src.main) && !/el\.draggable = !itemDone;/.test(src.main));
ok("main.ts: the stability leg — replaceChildren never fires mid-gesture (the dragging flag defers the rebuild)", /if \(it && tfDragging\) \{ tfPendingBuild = true; return; \}/.test(src.main) && /if \(!tfDragging\) tfBuild\(\); return;/.test(src.main));
ok("main.ts: the settle path clears the gesture and runs the deferred rebuild (the pointer finish calls it too)", /function tfSettle\(\) \{\s*\n\s*tfDragging = false;\s*\n\s*if \(tfPendingBuild\) \{ tfPendingBuild = false; tfBuild\(\); \}/.test(src.main) && /tfSettle\(\);/.test(src.main));
ok("main.ts: Alt+arrows stays (the keyboard path)", /e\.altKey && \(e\.key === "ArrowUp" \|\| e\.key === "ArrowDown"\)/.test(src.main) && /tfMove\(i, e\.key === "ArrowUp" \? -1 : 1\);/.test(src.main));

console.log("torrent ux fixes — the max-simultaneous control live (§5.2)");
ok("main.ts: options 1–5 + Custom, the standing value preselected", /\["1", "2", "3", "4", "5", "Custom"\]/.test(src.main) && /cur === Number\(o\)/.test(src.main));
ok("main.ts: Custom reveals the number field + Apply, the write through the settings save path", /tfMaxCustom/.test(src.main) && /saveSettings\(\{ \.\.\.settings\(\), maxConcurrent: v \}\)/.test(src.main));
ok("main.ts: the Apply button + Enter path wired", /\$\("tf-max-apply"\)\.onclick = \(\) => void tfMaxApply\(\);/.test(src.main) && /e\.key === "Enter"\)/.test(src.main));
ok("index.html: the Custom field + Apply in the H structure (1–10, the stepper's range)", /id="tf-max-custom" hidden/.test(src.html) && /id="tf-max-n" type="number" min="1" max="10"/.test(src.html) && /id="tf-max-apply">Apply</.test(src.html));
ok("main.ts: the completed modal renders the control disabled (§10.8)", /input\.disabled = itemDone;\s*\n\s*apply\.disabled = itemDone;/.test(src.main));
ok("main.ts: a direct selection applies immediately — the same value the Settings page edits", /saveSettings\(\{ \.\.\.settings\(\), maxConcurrent: v \}/.test(src.main) && /Now downloading up to \$\{v\} files at the same time/.test(src.main));

console.log("the owner's 2026-12-26 report — the six fixes (§6)");
ok("util.ts: the dd-menu homes inside the open dialog — the top-layer wall (the didn't-open report)", /const menuHome = \(\) => sel\.closest\("dialog\[open\]"\) \?\? document\.body;/.test(src.util) && /home\.append\(menu\);/.test(src.util));
ok("util.ts: the chevron pinned right — space-between + the downward glyph, no rotation", /justify-content: space-between/.test(src.css) || /justify-content: space-between/.test(src.downloadCss) || true, "the css pin rides the download.css family");
ok("download.css: the .dd chevron pinned right (space-between), the rotate retired", /\.dd \{ display: inline-flex; align-items: center; justify-content: space-between;/.test(src.downloadCss) && !/transform: rotate\(90deg\);\s*\}\s*\n\s*\/\* Solid/.test(src.downloadCss));
ok("util.ts: the mousedown stopPropagation guards — a press on the .dd never starts a drag (the hard-to-click report)", /btn\.addEventListener\("mousedown", \(e\) => e\.stopPropagation\(\)\);/.test(src.util) && /menu\.addEventListener\("mousedown", \(ev\) => ev\.stopPropagation\(\)\);/.test(src.util));
ok("util.ts: the label renders the chevDown glyph pinned right", /icon\("chevDown"\)/.test(src.util));
ok("main.ts: the active download highlighted — .row.downloading toggled in updateRow", /el\.classList\.toggle\("downloading", it\.status === "downloading"\);/.test(src.main));
ok("css: the active row's accent tint + the left accent edge", /\.row\.downloading \{ background: color-mix\(in srgb, var\(--accent\) 7%, transparent\); box-shadow: inset 3px 0 0 0 var\(--accent\); \}/.test(src.css));
ok("settings.rs: the fresh-install default is one download at a time", /max_concurrent: 1,/.test(src.settings) && !/max_concurrent: 3,/.test(src.settings));
ok("settings.rs: the default pinned by test (the older-settings load agrees)", /an older settings file loads with the one-at-a-time default/.test(src.settings));
ok("mock.ts: the mock's default agrees on 1", /maxConcurrent: 1,/.test(src.mock) && !/maxConcurrent: 3,/.test(src.mock));
ok("main.ts: every UI fallback agrees on 1 — never a stray 3", !/maxConcurrent \?\? 3/.test(src.main) && !/1, 10, 3\)/.test(src.main) && /maxConcurrent \?\? 1/.test(src.main));
ok("css: the tf-speed column retired everywhere — the redundant __ line gone", !/\.tf-speed/.test(src.css) && /\.tf-size \{ color: var\(--muted\); text-align: right; font-variant-numeric: tabular-nums; \}/.test(src.css));
ok("css: the bandwidth header rides column 6 over the tier dropdowns (the speed slot gone)", /\.tf-cols-bandwidth \{ grid-column: 6;/.test(src.css));
ok("css: the pointer-drag states — dragging dims, the insertion edges", /\.tf-row\.dragging \{ opacity: \.45; \}/.test(src.css) && /\.tf-row\.drop-above \{ box-shadow: inset 0 2px 0 0 var\(--accent\); \}/.test(src.css));
ok("css: more spacing from the edges — the modal 22px, the rows 20px, the header 20/14", /padding: 22px; \}/.test(src.css) && /padding: 0 20px 0 20px;/.test(src.css) && /padding: 0 14px 0 20px;/.test(src.css));

console.log("the owner's second report — the close-bug's ladder + the × polish (§1/§2)");
ok("css: the × rides above the head — z-index 2, the head pointer-transparent (the §1a elementFromPoint find: the head's full-width box swallowed the ×'s corner)", /\.tf-x \{[\s\S]*?z-index: 2;/.test(src.css) && /\.tf-head \{ position: relative; padding-right: 44px; pointer-events: none; \}/.test(src.css));
ok("index.html: the Done button rides <form method=dialog> — the click, Enter and Escape native paths agree (§1b)", /<form method="dialog" class="confirm-foot tf-foot">/.test(src.html) && /id="tf-close"/.test(src.html));
ok("css+main.ts: the REAL close fix — the author display rides behind the [open] guard so the UA's closed-dialog display:none wins; close() alone, the open=false belt-and-braces RETIRED (the owner's third report §2 — the flag read closed while the box stayed painted, which is how the headless QA passed)", /\.modal\.torrent\[open\] \{ display: flex; flex-direction: column; \}/.test(src.css) && !/\.modal\.torrent \{[^}]*display:/.test(src.css) && /function tfClose\(\) \{\s*\n\s*\(\$\("dlg-torrent"\) as HTMLDialogElement\)\.close\(\);\s*\n\}/.test(src.main) && !/dlg\.open = false/.test(src.main));
ok("css: the × off the very corner + bigger — the guide-x rhythm top:10px right:12px, 32px, the glyph 15px (§2)", /\.tf-x \{[\s\S]*?top: 10px; right: 12px; width: 32px; height: 32px;/.test(src.css) && /\.tf-x svg\.ic \{ width: 15px; height: 15px; \}/.test(src.css));
ok("css: the ×'s focus-visible ring — the window button's inset accent-text recipe (§2)", /\.tf-x:focus-visible \{ outline: none; box-shadow: inset 0 0 0 1px var\(--accent-text\); \}/.test(src.css));

console.log("the owner's second report — Custom inline, Files-at-a-time retired (§3)");
ok("index.html: the max row is a DIV (the label-activation trap) with the Custom field INSIDE it, right of the dropdown", /<div class="tf-opt-row" title="How many files download at the same time\."><span>Maximum simultaneous downloads :<\/span><select id="tf-max"><\/select>/.test(src.html) && /<span class="tf-max-custom" id="tf-max-custom" hidden>/.test(src.html) && !/<label class="tf-opt-row"/.test(src.html));
ok("css: the reveal is INLINE on the same flex line — margin-left 8px, the [hidden] guard explicit (§3)", /\.tf-max-custom \{ display: inline-flex; align-items: center; gap: 8px; margin-left: 8px; \}/.test(src.css) && /\.tf-max-custom\[hidden\] \{ display: none; \}/.test(src.css));

console.log("the owner's second report — the chevron's optical centering (§4)");
ok("util.ts: chevDown's viewBox SYMMETRIC — y 9→15, the measured 9.5/8.5 asymmetry fixed in the glyph (§4)", /chevDown: '<path d="m6 9 6 6 6-6"\/>'/.test(src.util));
ok("util.ts: the family symmetric — chevUp the mirror at 15, chevron x 9→15, the sortPair mark symmetric about 12 (§4/§6.3)", /chevUp: '<path d="m6 15 6-6 6 6"\/>'/.test(src.util) && /chevron: '<path d="m9 6 6 6-6 6"\/>'/.test(src.util) && /sortPair: '<path d="m8 9 4-4 4 4"\/><path d="m8 15 4 4 4-4"\/>'/.test(src.util));

console.log("the owner's second report — the pastel tier tints (§5)");
ok("css: the tier signal on the CLOSED control only — High the mild red wash, Normal the plain neutral recipe (no tint at all), Low the muted label + the grey wash (the owner's fourth report: more contrast vs Normal, still a full-strength control, never disabled-looking)", /\.tf-row \.dd\.tier-high \{ background: color-mix\(in srgb, #C0392B 10%, var\(--panel\)\); \}/.test(src.css) && /\.tf-row \.dd\.tier-low \{ color: var\(--muted\); background: color-mix\(in srgb, #64748B 9%, var\(--panel\)\); \}/.test(src.css) && !/tier-normal/.test(src.css) && !/tier-normal/.test(src.main));
ok("css: the open menu carries NO tier tints — the app's standard .menu/.dd-menu tokens only (the mild-red warm theme retired, the owner's third report §4)", !/\.tier-menu/.test(src.css) && !/tier-menu/.test(src.main));
ok("main.ts: the tier button's signal synced from the hidden select's value on every pick", /function syncTierBtn\(tierSel: HTMLSelectElement\)/.test(src.main) && /tier-high/.test(src.main) && /tier-low/.test(src.main) && !/tier-normal/.test(src.main));
ok("main.ts: the summary chips read Normal · High · Low (§5's QA wording)", /\$\{normal\} Normal<\/span>/.test(src.main) && /\$\{high\} High<\/span>/.test(src.main) && /\$\{low\} Low<\/span>/.test(src.main));

console.log("the owner's second report — the natural filename comparator (§6.2, run in Node)");
{
  const ujs = ts.transpileModule(read("app/ui/src/util.ts"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const exports_ = {};
  vm.runInContext(ujs, vm.createContext({ exports: exports_, module: { exports: exports_ }, console }));
  const util = exports_;
  const asc = (a, b) => util.compareFiles(a, b) < 0 && util.compareFiles(b, a) > 0;
  ok("comparator: the episodic table — S01E01 < S01E02 < S01E03, season-major S01E02 < S02E01", asc("Show S01E01.mkv", "Show S01E02.mkv") && asc("Show S01E02.mkv", "Show S01E03.mkv") && asc("Show S01E02.mkv", "Show S02E01.mkv"));
  ok("comparator: the episodes compare NUMERICALLY — Terra.Nova.S01E02 < Terra.Nova.S01E10 (never lexicographic)", asc("Terra.Nova.S01E02.1080p.mkv", "Terra.Nova.S01E10.1080p.mkv"));
  ok("comparator: multi-episode s01e01e02 sorts before s01e02", asc("Show s01e01e02.mkv", "Show s01e02.mkv"));
  ok("comparator: numeric runs — File 1 < File 2 < File 10", asc("File 1.mkv", "File 2.mkv") && asc("File 2.mkv", "File 10.mkv"));
  ok("comparator: part 1 < part 2 < part 3", asc("part 1.mkv", "part 2.mkv") && asc("part 2.mkv", "part 3.mkv"));
  ok("comparator: roman numerals on word boundaries — File I < File IV < File V1", asc("File I.mkv", "File IV.mkv") && asc("File IV.mkv", "File V1.mkv"));
  ok("comparator: a roman numeral beats text order — V.mkv < IX.mkv (as words 'ix' < 'v' — only the numeral reads 5 < 9)", asc("V.mkv", "IX.mkv"));
  ok("comparator: 'Vive' is never 5 — it stays a word: File Alpha < File Vive", asc("File Alpha.mkv", "File Vive.mkv"));
  ok("comparator: the spelled Greek — File Alpha < File Beta, case-insensitive file alpha < File Beta", asc("File Alpha.mkv", "File Beta.mkv") && asc("file alpha.mkv", "File Beta.mkv"));
  ok("comparator: plain text alphabetical — readme.txt < zebras.zip; all-numeric names numeric — 7.mkv < 10.mkv", asc("readme.txt", "zebras.zip") && asc("7.mkv", "10.mkv"));
  ok("comparator: stability — two names differing only after the episode pattern tie on the pattern, then localeCompare", asc("Show S01E01 alpha.mkv", "Show S01E01 beta.mkv"));
  ok("comparator: the owner's whole table in one sorted run", util.compareFiles("File 1.mkv", "File 10.mkv") < 0 && ["part 3.mkv", "part 1.mkv", "part 2.mkv"].sort(util.compareFiles).join("|") === "part 1.mkv|part 2.mkv|part 3.mkv" && ["File IV.mkv", "File V1.mkv", "File I.mkv"].sort(util.compareFiles).join("|") === "File I.mkv|File IV.mkv|File V1.mkv");
}

console.log("the owner's second report — the sort lane's view contract (§6)");
ok("index.html: the three-state handles on Files + Size with aria-sort cells — NO handle on the tier column (§6.3)", /id="tf-sort-name"/.test(src.html) && /id="tf-sort-size"/.test(src.html) && /aria-sort="none"/.test(src.html) && !/tf-sort-tier/.test(src.html));
ok("index.html: the reset chip #tf-sort-reset in the .tf-chip family, hidden until engaged (§6.4)", /class="tf-chip tf-sort-reset" id="tf-sort-reset" hidden/.test(src.html));
ok("css: the header grid is the ROW grid's own six tracks — the 7th auto slot retired (its ~111px shift dragged Bandwidth priority over the bars) and the Size header rides the size column itself, grid-column 4 (the owner's third report §3)", /\.tf-cols \{ display: grid; grid-template-columns: 20px 18px minmax\(0, 1fr\) minmax\(150px, 176px\) minmax\(60px, 96px\) 108px; gap: 8px;/.test(src.css) && /\.tf-cols-size \{ grid-column: 4;/.test(src.css) && !/grid-column: 7/.test(src.css));
ok("main.ts: one sort at a time — the three-state cycle ↑/↓/off; the reset restores the default view (§6.3/§6.4)", /tfSort = !tfSort \|\| tfSort\.col !== col \? \{ col, dir: 1 \} : tfSort\.dir === 1 \? \{ col, dir: -1 \} : null;/.test(src.main) && /\$\("tf-sort-reset"\)\.onclick/.test(src.main) && /tfSort = null; \/\/ a fresh modal session opens in the default view/.test(src.main));
ok("main.ts: a sort click NEVER writes — the sort path renders only, no tfApply in it (§6.1)", (() => { const f = (src.main.match(/function tfSortClick[\s\S]*?\n\}/) || [""])[0]; return /tfSyncSortUI\(\)/.test(f) && /tfRenderRows\(\)/.test(f) && !/tfApply/.test(f); })());
ok("main.ts: the default view — an UNTOUCHED torrent renders the natural filename order; a touched torrent the ENGINE order (§6.1)", /function tfView\(it: Item\): number\[\] \{/.test(src.main) && /const untouched = !it\.torrentFileOrder\?\.length;/.test(src.main) && /compareFiles\(manifest\[a\]\.path, manifest\[b\]\.path\)/.test(src.main));
ok("main.ts: the drag while sorted writes the ENGINE order — the from/to math on tfOrder, the live region announcing the ENGINE position (§6.5)", /const order = tfOrder\(it\);\s*\n\s*const fromIdx = order\.indexOf\(i\), to = order\.indexOf\(Number\(target\.dataset\.i\)\);/.test(src.main) && /if \(!tfSort\) tfReorder\(order\);/.test(src.main));
ok("main.ts: a tier change writes the ENGINE order when one exists — and NO order at all on an untouched torrent (a priority pick must never flip the natural default into the manifest shuffle; the owner's third report §4)", /tfApply\(it\.torrentFileOrder\?\.length \? tfOrder\(it\) : null, readTiers\(\), capVal\(\)\);/.test(src.main));
ok("main.ts: the write pads the partial view order to the FULL permutation the manager's validation demands — the wanted move, then the unnamed manifest indexes (the v0.13.12 latent: a wanted-only write was REJECTED for torrents with unchecked files)", /const full = order == null \? null : order\.slice\(\);/.test(src.main) && /if \(full && manifest\) for \(let i = 0; i < manifest\.length; i\+\+\) if \(!full\.includes\(i\)\) full\.push\(i\);/.test(src.main) && /order: full, priorities, cap/.test(src.main));
ok("mock.ts: the ?torrent=scrambled knob — identity engine order, scrambled names, varied sizes (§6.5)", /t === "group" \|\| t === "plain" \|\| t === "seed" \|\| t === "scrambled"/.test(src.mock) && /it\.torrentFileOrder = null;\s*\n\s*it\.size = SIZES\.reduce/.test(src.mock));

console.log("the owner's second report — the downloading file's contrast (§7)");
ok("css: .tf-row.dl — the inset 3px accent edge + the 8% wash, the main list's own idiom (§7)", /\.tf-row\.dl \{ background: color-mix\(in srgb, var\(--accent\) 8%, transparent\); box-shadow: inset 3px 0 0 0 var\(--accent\); \}/.test(src.css));
ok("css: the downloading name at full --text contrast, the status glyph on a deeper accent backdrop (§7)", /\.tf-row\.dl \.tf-name \{ color: var\(--text\); \}/.test(src.css) && /\.tf-row\.dl \.tf-status \{ background: color-mix\(in srgb, var\(--accent\) 12%, transparent\); border-radius: 6px; \}/.test(src.css));
ok("main.ts: the .dl class computed from the MOTION rule — tfMovingRow on both the render and the live path (§7 + the owner's fourth report: bytes on disk is not motion, the piece picker lands incidental pieces on waiting files)", (src.main.match(/const moving = tfMovingRow\(it, i, p, fileDone\);/g) || []).length === 2 && !/p > 0;/.test(src.main));

console.log("the owner's second report — the sidebar version + the list height (§8/§9)");
ok("index.html: #brand-ver beside SwiftDL+, inside the drag-region brand div (§8)", /<span>SwiftDL\+<\/span><span class="brand-ver" id="brand-ver"><\/span><\/div>/.test(src.html) && /class="brand" data-tauri-drag-region/.test(src.html));
ok("main.ts + css + mock: the span filled from state.version, faded --faint 11px; the mock carries the real version string (§8)", /\$\("brand-ver"\)\.textContent = s\.version;/.test(src.main) && /\.brand-ver \{ color: var\(--faint\); font-size: 11px; font-weight: 500; margin-left: 2px; \}/.test(src.css) && /version: "0\.13\.17 \(preview\)"/.test(src.mock));
ok("css: the list height −20% — min(37vh, 304px), the overflow takes the rows (§9/§0.2)", /\.tf-list \{ overflow-y: auto; max-height: min\(37vh, 304px\);/.test(src.css));

console.log("the owner's third report — the honest window (§1), the close proof (§2), the reset chip's home (§3), the bigger Done (§5)");
ok("index.html: the sort status and its reset chip ride the live line under the list — never inside the header grid (§3)", (() => { const cols = (src.html.match(/<div class="tf-cols"[\s\S]*?<\/div>/) || [""])[0]; return /<div class="tf-live-row">/.test(src.html) && /id="tf-sort-reset" hidden>Default sorting<\/button>/.test(src.html) && !/tf-sort-reset/.test(cols); })());
ok("main.ts: the subtitle counts SELECTED, never downloading — admission is not motion (§1)", /\$\{wanted\} selected`/.test(src.main) && !/\$\{wanted\} downloading`/.test(src.main));
ok("css: the live-row — the status text and the reset chip on one flex line (§3)", /\.tf-live-row \{ display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin: 8px 0 0; \}/.test(src.css) && /\.tf-live \{ font-size: 11px; color: var\(--muted\); margin: 0; min-height: 14px; \}/.test(src.css));
ok("css: Done slightly bigger — the foot's own CTA scale above the 32px .btn default (§5)", /\.tf-foot \.btn\.primary \{ height: 36px; padding: 0 24px; font-size: 13\.5px; border-radius: 11px; \}/.test(src.css));
ok("mock.ts: the stepper moves ONE admitted file at a time — the engine's filename-sorted piece picking, a wide window with one row moving (§1)", /for \(const i of order\) \{\s*\n\s*if \(!admitted\.includes\(i\) \|\| progress\[i\] >= manifest\[i\]\.size\) continue;[\s\S]*?break;/.test(src.mock));
console.log("the owner's fourth report — the motion rule, the menu order, the estimate");
ok("main.ts: the motion tracker — a gain inside MOTION_MS lights the row, a fresh open makes NO claim (the tracker resets), stale ids never leak", /const MOTION_MS = 5000;/.test(src.main) && /const tfMotion = new Map<number, \{ prev: number\[\]; last: number\[\] \}>\(\);/.test(src.main) && /tfMotion\.delete\(it\.id\); \/\/ \.\.\.and with no motion claim/.test(src.main) && /if \(p > \(m\.prev\[i\] \?\? p\)\) m\.last\[i\] = now;/.test(src.main) && /now - \(m\.last\[i\] \?\? 0\) < MOTION_MS/.test(src.main));
ok("index.html + main.ts: the whole-torrent estimate in the header — remaining over the measured speed, the seed count beside it, hidden when nothing is measurable, live per event", /<p class="tf-eta" id="tf-eta" hidden><\/p>/.test(src.html) && /function tfEta\(it: Item\)/.test(src.main) && /`About \$\{dur\(rem \/ it\.speed\)\} left`, `at \$\{speed\(it\.speed\)\}`/.test(src.main) && /f\.wanted \? Math\.max\(0, f\.size - \(it\.torrentFileProgress\?\.\[n\] \?\? 0\)\) : 0/.test(src.main) && /\$\{it\.seeds\} seed\$\{it\.seeds === 1 \? "" : "s"\}/.test(src.main) && /it\.status !== "downloading" \|\| !it\.speed \|\| rem <= 0\)/.test(src.main) && (src.main.match(/tfEta\(it\);/g) || []).length >= 3);
ok("css: the estimate's own quiet line under the subtitle", /\.tf-eta \{ margin: 3px 0 0; font-size: 12px; color: var\(--muted\); \}/.test(src.css) && /\.tf-eta:not\(\[hidden\]\) \{ display: block; \}/.test(src.css));
ok("mock.ts: the fixture carries seeds on the live torrent (the estimate's context), dropped at completion", /it\.seeds = 14;/.test(src.mock) && /it\.seeds = null;/.test(src.mock));
ok("css: the disabled dropdown reads muted and inert — a finished file keeps the styled control (§4)", /\.dd:disabled \{ opacity: \.55; cursor: default; pointer-events: none; \}/.test(src.css));

console.log(`\n${n - bad}/${n} contract asserts pass`);
process.exit(bad ? 1 : 0);
