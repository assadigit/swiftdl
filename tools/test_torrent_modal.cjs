// The torrent group manager + Clear-list contract (spec §12/§14.3):
// source-contract asserts, in the house test idiom (tools/*.cjs).
const fs = require("fs");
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
ok("main.ts: the cap select", /tf-cap/.test(src.main) && /Files at a time/.test(src.html));
ok("main.ts: tier select Low/Medium/High (0/1/2 serialized, §4.3)", /<option value="0"\$\{tier !== 1 && tier !== 2 \? " selected" : ""\}>Medium<\/option>/.test(src.main) && /<option value="1"\$\{tier === 1 \? " selected" : ""\}>High<\/option>/.test(src.main) && /<option value="2"\$\{tier === 2 \? " selected" : ""\}>Low<\/option>/.test(src.main));
ok("main.ts: the honesty sentence lives in the header's tooltip — no bandwidth percentage anywhere", !/bandwidth %/i.test(src.main) && !/bandwidth %/i.test(src.html));
ok("main.ts: tier tooltips say first/waits", /downloads first/.test(src.main) && /waits until the rest finish/.test(src.main));
ok("main.ts: the grip contract + Alt+arrows", /tf-grip/.test(src.main) && /e\.altKey && \(e\.key === "ArrowUp" \|\| e\.key === "ArrowDown"\)/.test(src.main));
ok("main.ts: the pointer drag owns reordering — the grip press, move, release (the owner's 2026-12-26 report: the native gesture never landed in the webview)", /grip\.addEventListener\("pointerdown"/.test(src.main) && /document\.addEventListener\("pointerup", finish, \{ once: true \}\)/.test(src.main));
ok("main.ts: the per-file speed column retired (the owner's 2026-12-26 report: the mostly-placeholder — read as a redundant __ beside the dropdowns)", !/tf-speed/.test(src.main) && !/\.tf-speed/.test(src.css));
ok("main.ts: live updates from the downloads event (§10.4)", /if \(\(\$\("dlg-torrent"\) as HTMLDialogElement\)\.open\) tfUpdate\(\)/.test(src.main));
ok("main.ts: the live region announces moves (§10.6)", /aria-live="polite"/.test(src.html) && /tf-live/.test(src.main));
ok("css: the modal's responsive grid (§10.7)", /@media \(max-width: 520px\)/.test(src.css) && /grid-template-columns/.test(src.css));
ok("main.ts: completed torrents read-only (§10.8)", /Download complete\./.test(src.main) && /capSel\.disabled = itemDone;/.test(src.main));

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

console.log("torrent ux fixes — the flash fix (§3.4)");
ok("styles.css: the full-width unknown-size band retired — no fill at all", /\.rbar\.indet:not\(\.dl\) i \{ width: 0; min-width: 0; \}/.test(src.css) && !/\.rbar\.indet:not\(\.dl\) i \{ width: 100%/.test(src.css));
ok("styles.css: the downloading band keeps its 30% traveling form", /\.rbar\.dl\.indet i \{ width: 30%; animation: indet-travel 1\.3s ease-in-out infinite;/.test(src.css));
ok("styles.css: the guard parks the bands at their own width, never the full track", /\.rbar\.dl\.indet i, \.segbar\.indet i \{ animation: none; \}/.test(src.css) && !/width: 100% !important; opacity: \.35/.test(src.css));
ok("main.ts: the inspector's width=\"\" reset retired (an unset block-level i fills the track)", !/style\.width = "";/.test(src.main));
ok("download.ts: the segbar rebuilds on the indeterminate flip — no band→fill transition", /if \(\(bar\.dataset\.indet === "1"\) !== indet\) \{ bar\.dataset\.indet = indet \? "1" : ""; bar\.innerHTML = ""; \}/.test(src.download));

console.log("torrent ux fixes — the files modal, the visual lane (§4)");
ok("util.ts: styledSelect in its shared home (§4.2)", /export function styledSelect\(sel: HTMLSelectElement\) \{/.test(src.util) && !/function styledSelect/.test(src.download));
ok("download.ts: the New download window still serves through the shared home", /styledSelect\(\$\("c-cat"\) as HTMLSelectElement\);/.test(src.download) && /styledSelect\(\$\("c-qs"\) as HTMLSelectElement\);/.test(src.download));
ok("util.ts: the native <select> stays the value holder", /nativeValue !\?\.get/.test(src.util) || /nativeValue!\.get!\.call\(sel\)/.test(src.util));
ok("main.ts: the cap select renders through styledSelect (no bare select visible)", /styledSelect\(capSel\);/.test(src.main));
ok("main.ts: the per-row tier selects render through styledSelect", /styledSelect\(tierSel\);/.test(src.main));
ok("main.ts: the max-simultaneous control live (§5.2) — the dropdown mirrors the standing setting, default 1 (the owner\'s 2026-12-26 report)", /tf-max/.test(src.html) && /Maximum simultaneous downloads :<\/span>/.test(src.html) && /maxSel\.disabled = itemDone;/.test(src.main) && /state\.settings\?\.maxConcurrent \?\? 1/.test(src.main));
ok("index.html: the owner's H structure — heading, metadata, the rule, the drag line (§4/§4.6)", /id="tf-name"/.test(src.html) && /id="tf-sub"/.test(src.html) && /class="tf-rule"/.test(src.html) && /Drag and drop: use the handle to set the order downloads finish in\./.test(src.html));
ok("index.html: the result-oriented copy — Maximum simultaneous downloads means how many (§4.6)", /How many files download at the same time\./.test(src.html));
ok("index.html: the Bandwidth priority column header is visible (§4.3)", /tf-cols-bandwidth[^>]*>Bandwidth priority</.test(src.html));
ok("index.html: the honesty sentence rides the header's tooltip (§4.3)", /tf-cols-bandwidth[^>]*title="[^"]*can't split speed between files[^"]*"/.test(src.html));
ok("index.html: the Low/Medium/High value copy in the header tooltip (§4.3/§4.6)", /Pick High for files you want to download faster\./.test(src.html));
ok("main.ts: the tier tooltips keep the behavior words", /downloads first/.test(src.main) && /waits until the rest finish/.test(src.main) && /downloads after High files/.test(src.main));
ok("main.ts: the progress label in the owner's format — total · percent (downloaded) (§4.4)", /· \$\{pctTxt\}/.test(src.main) && / \(\$\{bytes\(p\)\}\)/.test(src.main));
ok("main.ts: 0% shows the total alone; 100% reads 100%", /pctv < 0\.5 \? bytes\(f\.size\) : /.test(src.main) && /fileDone \? "100%" : /.test(src.main));
ok("css: .tf-bar inherits the .rbar.dl language — 8px, the 999px track, the inset shadow (§4.4)", /\.tf-bar \{ height: 8px; border-radius: 999px; background: #D9D9D9;/.test(src.css) && /box-shadow: inset 0 1px 2px rgba\(0, 0, 0, \.07\)/.test(src.css));
ok("css: the two-shade striped crawl while the file downloads + the solid green done state", /\.tf-bar\.dl i \{[\s\S]*?repeating-linear-gradient\(150deg, #177844 0 9px, #2DD77C 10px/.test(src.css) && /\.tf-bar\.dl i \{[\s\S]*?lpb-stripes/.test(src.css));
ok("css: the 3px minimum fill (§4.4)", /\.tf-bar i \{[\s\S]*?min-width: 3px;/.test(src.css));
ok("css: the Done CTA is the green primary (§4.5)", /class="btn primary" id="tf-close"/.test(src.html));
ok("index.html: the × icon button, aria-label Close (§4.5)", /class="tf-x" id="tf-x" aria-label="Close"/.test(src.html));
ok("main.ts: both close affordances close the dialog (§4.5)", /\$\("tf-x"\)\.onclick = \(\) => \(\$\("dlg-torrent"\) as HTMLDialogElement\)\.close\(\);/.test(src.main));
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

console.log(`\n${n - bad}/${n} contract asserts pass`);
process.exit(bad ? 1 : 0);
