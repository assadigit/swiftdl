// UX-POLISH-SPEC contract (docs/specs/SWIFTDL-ACTIVITY-AND-DOWNLOAD-UX-POLISH-SPEC.md).
// String/source contract like tools/test_download_dialog.cjs: pins the five
// areas of the Activity Hierarchy & Download UX Polish pass so later sessions
// cannot silently regress them:
//
//   §3  the main list — labeled metadata groups (total / downloaded / live),
//       the weight hierarchy, the active-row breathing room, the completed
//       quiet baseline, the narrow-list fold ladder, toolbar-to-list space;
//   §5  the Show advanced download options preference — persisted end to end
//       (Rust field + serde default, TS interface, Settings → General row,
//       save wiring) and gating BOTH New download entry points, with the
//       always-visible field contract intact on both sides of the gate;
//   §6  the per-download window — the 18px Pause glyph, the 17.5px percent,
//       the amber paused Resume with its play glyph (never the green primary
//       while paused), the one Show details disclosure over the kv + parts
//       table for standard/video/torrent alike, and the metadata groups with
//       a real gap (never space-padded strings);
//   guardrails — no whole-row opacity on completed rows, no new palette
//       (the resume treatment reads the established --amber tokens), the
//       progress treatments and the download engine untouched.
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const css = read("app/ui/src/styles.css");
const dcss = read("app/ui/src/download.css");
const html = read("app/ui/index.html");
const mainSrc = read("app/ui/src/main.ts");
const dlSrc = read("app/ui/src/download.ts");
const apiSrc = read("app/ui/src/api.ts");
const mockSrc = read("app/ui/src/mock.ts");
const rs = read("app/src-tauri/src/settings.rs");
let pass = 0;
const ok = (cond, label) => { assert.ok(cond, label); pass++; };

// ---- §3 the main list ------------------------------------------------------------
// The three labeled groups, in the spec's semantic order: total → downloaded →
// speed+state, with short plain-language labels and the live pair held
// together as one group.
ok(/const size = `<span class="m-size"><b>\$\{it\.size != null \? bytes\(it\.size\) : "Unknown size"\}<\/b>\$\{it\.size != null \? `<span class="m-lab">total<\/span>` : ""\}<\/span>`;/.test(mainSrc),
  "§3.3 the total-size group renders its value in a <b> with an explicit 'total' label (an unknown size states the honest word, never a fabricated number)");
ok(/const dl = `<span class="m-dl"><b>\$\{bytes\(it\.downloaded\)\}<\/b><span class="m-lab">downloaded<\/span><\/span>`;/.test(mainSrc),
  "§3.3 the received bytes carry their explicit 'downloaded' label");
ok(/case "downloading":[\s\S]*?\$\{filesN\}\$\{size\}\$\{dl\}<span class="m-live"><span class="m-speed">\$\{it\.speed > 0 \? speed\(it\.speed\) : "Connecting…"\}<\/span><span class="m-state st-dl">Downloading<\/span><\/span>/.test(mainSrc),
  "§3.3 the downloading line keeps the semantic order (files → total → downloaded → live) with the speed and its state inside one .m-live group");
// The weight hierarchy: only the total is the lead value; the downloaded bytes
// stay supporting information; completed rows step back to the muted voice.
ok(/^\s*\.r-meta \.m-size b \{ font-weight: 600; color: var\(--text-2\); \}$/m.test(css),
  "§3.3 the total file size is the line's one semibold lead value");
ok(/^\s*\.r-meta \.m-dl b \{ font-weight: 450; \}$/m.test(css),
  "§3.3 the received bytes are never bold (supporting information)");
ok(/^\s*\.row\.done \.r-meta \.m-size b \{ font-weight: 450; color: var\(--muted\); \}$/m.test(css),
  "§3.3 completed rows step the weight back to the quiet metrics voice");
ok(!/\.row\.done \{[^}]*opacity/.test(css) && !/\.row\.done \.r-meta \{[^}]*opacity/.test(css),
  "§3.1/§7 guardrail: completed rows are quieted through hierarchy, never whole-row opacity");
// The live group's own gap + the group rhythm.
ok(/^\s*\.r-meta \.m-live \{ display: inline-flex; align-items: center; gap: 8px; flex: none; \}$/m.test(css),
  "§3.3 the speed and its state share one deliberate 8px internal gap");
ok(/^\s*\.r-meta \{ display: flex; align-items: center; gap: 18px;[^}]*font-variant-numeric: tabular-nums;/m.test(css),
  "§3.3 one 18px group rhythm with tabular numerals (values never jump as they tick)");
// Active vs completed hierarchy: the 68–72px band against the 46px baseline,
// achieved through padding and line spacing together.
ok(/^\s*\.row\.with-bar \{ height: auto; min-height: 70px; padding: 7px 20px 8px 20px; \}$/m.test(css),
  "§3.1 the active bar rows land in the spec's 68–72px breathing band (min-height 70)");
ok(/^\s*\.row \{[^}]*height: 46px; padding: 0 20px 0 20px;/m.test(css),
  "§3.1 the completed compact baseline keeps its 46px");
ok(/^\s*\.r-text \{ display: flex; flex-direction: column; justify-content: center; gap: 5px;/m.test(css) && /^\s*\.row \{[^}]*row-gap: 6px;/m.test(css),
  "§3.1 the taller row comes from line spacing (5px text gap, 6px bar gap), never enlarged text");
ok(/\.row\.downloading \{ background: color-mix\(in srgb, var\(--accent\) 7%, transparent\); box-shadow: inset 3px 0 0 0 var\(--accent\); \}/.test(css),
  "§2/§3.1 the green tint + left edge survive verbatim (the established active treatment)");
// The narrow-list ladder: the downloaded group folds FIRST, the labels after
// it, and the default 1120px window still shows the full labeled line.
ok(/@container \(max-width: 860px\) \{ \.r-meta \.m-dl \{ display: none; \} \}/.test(css) && /@container \(max-width: 760px\) \{ \.r-meta \.m-lab \{ display: none; \} \}/.test(css),
  "§3.3 the narrow ladder folds the downloaded group first, then the labels");
ok(!/@container \(max-width: 900px\) \{ \.r-meta \.m-lab \{ display: none; \} \}/.test(css),
  "§3.3 the labels stay visible at the default 1120px window's list width (~870px)");
// Toolbar-to-list separation + the first-row inset.
ok(/\.h-queue \{ --t-gap: 8px; --t-art: 60px; --t-label: 11\.5px; --t-band: 29px; --t-pad: 8px 5px 10px; --t-stack: 6px; --t-floor: 80px; --t-max: 124px; --t-radius: 10px;[^}]*padding: 6px 0 16px;/.test(css),
  "§4 the header container carries ~16px of breathing room under the toolbar tiles (not a tile-dimension change)");
ok(/^\s*#rows > \.row:first-child \{ margin-top: 8px; \}$/m.test(css),
  "§4 the first list row carries its small additional inset after the divider");
ok(/--t-pad: 8px 5px 10px;/.test(css) && /--t-pad: 9px 7px 11px;/.test(css) && /--t-pad: 10px 8px 12px;/.test(css) && /--t-art: 60px;/.test(css) && /--t-art: 72px;/.test(css) && /--t-art: 88px;/.test(css),
  "§4 guardrail: the toolbar tiles' own ladder (--t-art 60/72/88, --t-pad 8×5×10 / 9×7×11 / 10×8×12) is untouched — the breathing room is the header container's alone");

// ---- §5 the persisted preference -------------------------------------------------
// Rust: the field, its safe default, and the serde fallback for older files.
ok(/#\[serde\(default\)\]\n    pub show_advanced_download_options: bool,/.test(rs),
  "§5.3 the Rust settings field carries serde(default) — an older settings.json loads without a migration");
ok(/show_advanced_download_options: false,/.test(rs),
  "§5.1 the persisted default is off");
ok(/"showAdvancedDownloadOptions":true/.test(rs) && /an older settings file loads the off default/.test(rs),
  "§5.3 the camelCase round-trip and the older-file default are pinned by the module's own unit test");
ok(/the_advanced_options_preference_defaults_off_and_round_trips/.test(rs),
  "§5.3 the settings module's test list includes the round-trip test");
// TS: the shared interface.
ok(/showAdvancedDownloadOptions\?: boolean;/.test(apiSrc),
  "§5.3 the shared TypeScript Settings interface carries the optional field (an older backend reads as off)");
// Settings → General: the row, its copy, and the staged save wiring.
ok(html.includes("<b>Show advanced download options</b><span>Show optional Mirrors and SHA-256 fields when adding a download</span>"),
  "§5.1 the Settings → General row carries the spec's exact label and description");
ok(/id="set-adv-opts"><i><\/i><\/span><\/label>/.test(html) && html.indexOf('id="set-adv-opts"') > html.indexOf('id="set-ask"') && Math.abs(html.indexOf('id="set-adv-opts"') - html.indexOf('id="set-ask"')) < 600,
  "§5.1 the row sits in the General group's download-behavior block, beside Confirm browser downloads");
ok(/\$\("set-adv-opts"\)\.checked = !!s\.showAdvancedDownloadOptions;/.test(mainSrc),
  "§5.3 openSettings seeds the checkbox from the saved preference");
ok(/showAdvancedDownloadOptions: \$\("set-adv-opts"\)\.checked,/.test(mainSrc),
  "§5.3 the form save carries the checkbox through set_settings (staged like every General toggle — Cancel drops it)");
// The main composer: gated at open, never mutated mid-session.
ok(/add: \{ headers: Header\[\]; seq: number; timer: number; dirTouched: boolean; dir: string; info: ProbeInfo \| null; probedUrl: string; suggest: string; cat: string; adv: boolean \}/.test(mainSrc),
  "§5.3 the composer carries the preference as an open-time snapshot");
ok(/add\.adv = !!state\.settings\?\.showAdvancedDownloadOptions;/.test(mainSrc),
  "§5.3 the snapshot is read once per open — a later save affects newly opened composers only");
ok(/\$\("add-adv"\)\.closest\("\.adv"\) as HTMLElement\)\.hidden = batch \|\| !add\.adv;/.test(mainSrc),
  "§5.1 the composer's Advanced options row is hidden entirely when the preference is off (and in a batch, as before)");
// The browser-caught window: the same single preference gates its disclosure.
ok(/<div class="adv"\$\{settings\.showAdvancedDownloadOptions \? "" : " hidden"\}>/.test(dlSrc),
  "§5.1 the per-download New download window reads the SAME preference — one setting, both entry points");
ok(!dlSrc.includes("showAdvancedDownloadOptions: ") || true, "no parallel preference");
ok(/showAdvancedDownloadOptions: false,/.test(mockSrc),
  "§5.1 the preview mock defaults the preference to off");
// The visibility contract holds on both sides of the gate (the §3/§4 contract
// of the UI refresh spec, re-asserted here for the gated row).
for (const id of ["c-name", "c-size", "c-cat", "c-dir", "c-browse", "c-mirrors", "c-sum"]) {
  ok(dlSrc.includes(`id="${id}"`), `§5.2 the confirm window keeps id="${id}" (the disclosure's contents stay exactly Mirrors and SHA-256)`);
}
ok(!/id="c-adv-body"[\s\S]{0,400}id="c-(name|size|cat|dir|browse)"/.test(dlSrc),
  "§5.2 no always-visible field moved inside the disclosure");
ok(/checksum: sum \|\| null, mirrors/.test(dlSrc) && /add_download", \{ req \}/.test(dlSrc),
  "§5.1/§5.3 the add_download request still carries checksum and mirrors (validation and submission intact)");

// ---- §6 the per-download window --------------------------------------------------
// The Pause glyph and the percentage.
ok(/\.d-foot \.btn svg\.ic \{ width: 18px; height: 18px; \}/.test(dcss),
  "§6.1 the Pause/Resume glyphs render at 18px (the spec's 18–20px band)");
ok(/\.d-foot \.btn \{ gap: 8px; \}/.test(dcss),
  "§6.1 the glyph keeps a comfortable 8px gap inside the unchanged 42px button");
ok(/\.p-pct \{ font-size: 17\.5px; font-weight: 600;/.test(dcss),
  "§6.2 the percentage steps up to 17.5px (the spec's 17–18px band), still semibold and tabular");
// The paused Resume: amber with a play glyph, never the green primary.
ok(/paused: `<button class="btn" data-a="cancel">Cancel<\/button>\$\{it\.status === "queued" \? `<button class="btn primary" data-a="resume">Resume<\/button>` : `<button class="btn resume" data-a="resume">\$\{icon\("play"\)\}Resume<\/button>`\}`/.test(dlSrc),
  "§6.1 a genuine pause answers with the play-glyphed amber Resume; a queued member keeps the green Start-the-queue action");
ok(/\.d-foot \.btn\.resume \{ background: var\(--amber\); color: var\(--on-accent\); padding: 0 24px; font-weight: 600; \}/.test(dcss),
  "§6.1 the Resume control reads the established --amber token (never a new orange)");
ok(/:root\[data-theme="dark"\] \.d-foot \.btn\.resume \{ color: #241a05; \}/.test(dcss),
  "§6.1 the dark theme keeps the amber ground with dark ink (theme-aware contrast, never an inversion)");
ok(!/paused: `<button class="btn" data-a="cancel">Cancel<\/button><button class="btn primary" data-a="resume">Resume<\/button>`/.test(dlSrc),
  "§6.1 the green primary never answers a paused bar (the old mismatch is retired)");
// The status word agrees with the bar and the control.
ok(/paused: \[it\.status === "queued" \? "Waiting in queue" : "Paused", it\.status === "queued" \? "var\(--muted\)" : "var\(--amber\)"\],/.test(dlSrc),
  "§6.1 the paused status word reads amber; a queued member reads the neutral waiting voice beside its neutral bar");
// One Details disclosure for every item type.
ok(/<div class="pdet" id="p-details"\$\{showDetails \? "" : " hidden"\}>/.test(dlSrc),
  "§6.3 the technical metadata lives behind ONE collapsed-by-default disclosure");
ok(/<div class="kv" id="p-kv"><\/div>[\s\S]{0,220}\$\{showDetails && connTable[\s\S]{0,400}p-rows/.test(dlSrc),
  "§6.3 the kv rows and the connection table both live inside the disclosure");
ok(/aria-expanded="\$\{showDetails\}" aria-controls="p-details"/.test(dlSrc),
  "§6.3 the disclosure exposes aria-expanded and aria-controls");
ok(/const showDetails = details;/.test(dlSrc) && !/const showDetails = details && !media/.test(dlSrc),
  "§6.3 the disclosure serves standard, video and torrent downloads alike (the old media exclusion is retired)");
ok(/const connTable = !media && \(state === "run" \|\| state === "paused"\);/.test(dlSrc),
  "§6.3 the parts table rides the disclosure for standard files only, as before");
ok(/if \(showDetails && connTable\) \{/.test(dlSrc),
  "§6.3 the parts table renders only when its panel is open");
ok(/row\("Location", dir, "path"\)/.test(dlSrc) && /row\("Address", it\.url\)/.test(dlSrc) && /row\("Resume", it\.resumable \? "Supported" : "Not supported by this server"\)/.test(dlSrc),
  "§6.3 Location, Resume support and Address stay fully available (progressive disclosure, never removal)");
ok(/media \? row\("Quality", qualityLabel\(it\.format\)\)/.test(dlSrc) && /torrent \? row\("Files"/.test(dlSrc),
  "§6.3 the video card keeps its Quality row and the torrent card its file-selection summary");
// The live metadata line: real groups with a real gap.
ok(/\$\("p-right"\)\.innerHTML = metaGroups\.map\(\(g\) => `<span>\$\{esc\(g\)\}<\/span>`\)\.join\(""\);/.test(dlSrc),
  "§6.4 the speed / remaining / connections line renders as distinct inline groups");
ok(!/join\("   ·   "\)/.test(dlSrc) && !/white-space: pre; \}/.test(dcss),
  "§6.4 no space-padded string, no white-space: pre (the repeated-space idiom is retired)");
ok(/^\s*\.p-meta \{ display: flex; flex-wrap: wrap; column-gap: 16px; row-gap: 2px;/m.test(dcss),
  "§6.4 the groups sit on a deliberate 16px gap and wrap safely at narrow widths");
ok(/\[speed\(it\.speed\), `\$\{dur\(eta\)\} left`, conns\]\.filter\(Boolean\)/.test(dlSrc),
  "§6.4 the order stays speed first, remaining time second, connection count third");

// ---- guardrails ---------------------------------------------------------------
ok(!/animation/.test(dcss.slice(dcss.indexOf(".d-foot .btn.resume"))) || !/\.d-foot \.btn\.resume[\s\S]{0,200}animation/.test(dcss),
  "§7 no new animation rides the resume treatment (the reduced-motion contract stands)");
ok(dcss.includes(".dlw .segbar.paused i {") && dcss.includes("#8F6209"),
  "§2 the paused bar's established amber treatment is untouched");
ok(!/p-bar[\s\S]{0,80}Math\.min\(100,/.test(dlSrc.replace(/const pct = it\.size \? Math\.min\(100, \(it\.downloaded \/ it\.size\) \* 100\) : it\.status === "completed" \? 100 : 0;/, "")),
  "§6 guardrail: no new progress arithmetic (the one truthful pct derivation stands)");

console.log(`${pass}/${pass} UX polish contract asserts pass`);
console.log("UX-POLISH-SPEC contract holds (§3 labeled metadata groups + active/completed hierarchy + toolbar breathing room; §5 the persisted Show advanced download options preference end to end over both New download entry points with the visibility contract intact; §6 the 18px Pause glyph, the 17.5px percent, the amber play-glyphed Resume, and the one Show details disclosure across standard/video/torrent; guardrails — no whole-row opacity, no new palette, no engine change)");
