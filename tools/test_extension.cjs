// Exercise connection selection, browser fallback and the file-type gate
// without a running browser.
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const event = () => ({ addListener() {} });
const store = {};
// The onMessage listener background.js registers, captured so message
// handlers can be driven directly (the grab off-state sims).
let messageListener = null;
const messageEvent = { addListener: (fn) => { messageListener = fn; } };
// The contextMenus.onClicked listener, captured the same way (the scheme
// filter test drives it directly).
let menuListener = null;
const menuEvent = { addListener: (fn) => { menuListener = fn; } };
// What storage.sync.get returns; tests overlay values here. `set` writes
// back into the overlay, like the real store would.
const sync = {};
let native = async () => ({ ok: true, version: "1" });
let download = async () => 1;
const chrome = {
  storage: {
    sync: {
      get: async (defaults) => ({ ...defaults, ...sync }),
      set: async (values) => { Object.assign(sync, values); },
    },
    local: { get: async (key) => ({ [key]: store[key] }), set: async (value) => Object.assign(store, value) },
    session: { get: async () => ({}), set: async () => {}, remove: async () => {} },
  },
  runtime: { sendNativeMessage: (...args) => native(...args), onInstalled: event(), onStartup: event(), onMessage: messageEvent },
  tabs: { onCreated: event(), onUpdated: event(), onRemoved: event() },
  downloads: { onDeterminingFilename: event(), onCreated: event(), download: (...args) => download(...args) },
  webRequest: { onResponseStarted: event() },
  contextMenus: { onClicked: menuEvent },
  action: { setBadgeBackgroundColor() {}, setBadgeText() {} },
  cookies: { getAll: async () => [] },
};
let fetchHandler = async () => ({ ok: true, json: async () => ({ result: { version: "2" } }) });
const context = vm.createContext({
  chrome, console, navigator: { userAgent: "test" }, URL,
  setTimeout: (fn, ms) => ms === 800 ? setTimeout(fn, 0) : 0,
  clearTimeout() {},
  fetch: (...args) => fetchHandler(...args),
  // The service worker pulls in the file-type gate this way; so does this.
  importScripts: (...files) => { for (const f of files) vm.runInContext(fs.readFileSync(`extension/${f}`, "utf8"), context); },
});
vm.runInContext(fs.readFileSync("extension/background.js", "utf8"), context);
(async () => {
  assert.equal((await vm.runInContext("ping()", context)).via, "helper");
  store.api = { port: 6800, secret: "test" };
  native = async () => ({ ok: false, error: "helper unavailable" });
  assert.equal((await vm.runInContext("ping()", context)).via, "port");

  // Port returning non-JSON / HTTP error must not look like success.
  fetchHandler = async () => ({ ok: false, json: async () => null });
  native = async () => ({ ok: true, version: "1" });
  await vm.runInContext('handOver({id:3,url:"https://example.test/small.txt"})', context);
  assert.equal(store.lastHandoff.status, "helper");

  // Port succeeding records accepted.
  fetchHandler = async () => ({ ok: true, json: async () => ({ result: "OK" }) });
  await vm.runInContext('handOver({id:4,url:"https://example.test/accepted.zip"})', context);
  assert.equal(store.lastHandoff.status, "accepted");

  // A project with an official mirror list gets its own link, not the mirror's.
  for (const [url, want] of [["https://download.documentfoundation.org/a.iso", "https://download.documentfoundation.org/a.iso"], ["https://example.test/a.iso", "https://mirror.test/a.iso"]]) {
    assert.equal(vm.runInContext(`downloadUrl({url:"${url}",finalUrl:"https://mirror.test/a.iso"})`, context), want);
  }

  delete store.api;
  native = async () => { throw Error("host unavailable"); };
  await vm.runInContext('handOver({id:1,url:"https://example.test/file"})', context);
  assert.equal(store.lastHandoff.status, "browser");
  download = async () => { throw Error("browser failed"); };
  await vm.runInContext('handOver({id:2,url:"https://example.test/file2"})', context);
  assert.equal(store.lastHandoff.status, "failed");

  // ---------- file-type gate: classify truth table ----------
  // The fixture (extension/tests/filetypes-fixture.json) is the spec; every
  // row must pass against the loaded module (the same object the gate uses).
  const fixture = JSON.parse(fs.readFileSync("extension/tests/filetypes-fixture.json", "utf8"));
  for (const row of fixture.classify) {
    const got = vm.runInContext(
      `SwiftDLFileTypes.classify(${JSON.stringify(row.input.filename || "")}, ${JSON.stringify(row.input.mime || "")}, ${JSON.stringify(row.input.groups || null)})`,
      context,
    );
    assert.equal(got, row.expect, `${row.id}: classify(${JSON.stringify(row.input)}) = ${got}, want ${row.expect}`);
  }
  console.log(`Fixture truth table: ${fixture.classify.length} rows pass`);

  // ---------- shouldTake gate sims ----------
  // All-on default: today's behavior — the gate lets it through.
  const item = (over = {}) => ({ id: 7, state: "in_progress", url: "https://example.test/report.pdf", finalUrl: "https://example.test/report.pdf", filename: "report.pdf", totalBytes: 4096, ...over });
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item())})`, context), true, "default all-on: take");

  // Group off: browser keeps; lastKept recorded; log line emitted.
  sync.fileTypes = { rev: 0, pendingSync: false, groups: { Videos: { on: true }, Documents: { on: false } } };
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item())})`, context), false, "Documents off: keep");
  assert.equal(store.lastKept.group, "Documents", "lastKept group");
  assert.equal(store.lastKept.name, "report.pdf", "lastKept name");
  assert.ok(store.lastKept.at > 0, "lastKept at");
  // The exact §10.4 log line went to the local log store (last entry).
  const logEntries = (store.log || []).map((e) => e.replace(/^[^#]*#/, "#"));
  assert.ok(logEntries.some((e) => e.includes("#7 type gate: kept by the browser (Documents)")), `log line: ${logEntries.at(-1)}`);

  // Master off (T13): the gate short-circuits before even classifying.
  sync.enabled = false;
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item())})`, context), false, "master off: keep (T13)");
  sync.enabled = true;

  // All-off: nothing is taken.
  sync.fileTypes.groups = { Videos: { on: false }, Documents: { on: false }, Compressed: { on: false }, Pictures: { on: false }, Others: { on: false } };
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item())})`, context), false, "all off: keep");
  assert.equal(store.lastKept.group, "Documents", "all off still names the group");
  sync.fileTypes = undefined;

  // Min-size interplay: the size gate runs before the type gate, and a size
  // rejection must not touch lastKept (only the type gate records one).
  const keptBefore = JSON.stringify(store.lastKept);
  sync.minSizeKB = 10;
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item({ totalBytes: 1024 }))})`, context), false, "under min size: keep");
  assert.equal(JSON.stringify(store.lastKept), keptBefore, "size rejection leaves lastKept alone");
  sync.minSizeKB = 0;

  // A group on lets the same item through again.
  sync.fileTypes = { rev: 0, groups: { Documents: { on: true } } };
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item({ totalBytes: 1024 }))})`, context), true, "group on: take");
  assert.equal(JSON.stringify(store.lastKept), keptBefore, "no new lastKept when taken");
  sync.fileTypes = undefined;

  // T10 through the live gate: zip removed from Compressed's list falls to
  // Others — an all-on store except the edit. Others on → taken (no gate
  // change); the classification is the fixture's row, here through shouldTake.
  sync.fileTypes = { rev: 0, groups: {
    Compressed: { on: true, extensions: ["rar", "7z", "tar", "gz", "tgz", "xz", "bz2", "zst", "iso", "img"] },
    Others: { on: true },
  } };
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item({ url: "https://example.test/x.zip", filename: "x.zip" }))})`, context), true, "T10: zip falls to Others, Others on → taken");
  sync.fileTypes.groups.Others.on = false;
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item({ url: "https://example.test/x.zip", filename: "x.zip" }))})`, context), false, "T10: Others off too → kept, named Others");
  assert.equal(store.lastKept.group, "Others", "T10: lastKept names the catch-all");
  sync.fileTypes = undefined;

  // T12 through the live gate: a .torrent file is a Torrents item since
  // Session 25 (the group's default list), so the group's toggle rules it;
  // Torrents off keeps it, named for the group.
  sync.fileTypes = { rev: 0, groups: { Torrents: { on: false } } };
  assert.equal(await vm.runInContext(`shouldTake(${JSON.stringify(item({ url: "https://example.test/f.torrent", filename: "f.torrent" }))})`, context), false, "T12: .torrent kept when Torrents off");
  assert.equal(store.lastKept.group, "Torrents", "T12: lastKept names Torrents");
  sync.fileTypes = undefined;

  // Firefox path (fileResponse): a taken response is cancelled for SwiftDL;
  // a group-off one is left untouched. Each case uses its own address: a
  // taken handoff that fails falls back to the browser and marks the address
  // "browser once", which would otherwise bleed into the next case.
  const fileResponse = (headers, url) => vm.runInContext(
    `fileResponse({ method: "GET", statusCode: 200, url: ${JSON.stringify(url)}, responseHeaders: ${JSON.stringify(headers)}, documentUrl: "", requestId: "r9" })`,
    context,
  );
  const fileHeaders = (disposition, type = "video/mp4") => [
    { name: "Content-Disposition", value: disposition },
    { name: "Content-Type", value: type },
    { name: "Content-Length", value: "1048576" },
  ];
  // Saved-to-disk response with attachment: taken → cancelled for SwiftDL.
  let res = await fileResponse(fileHeaders('attachment; filename="clip.mp4"'), "https://example.test/one.mp4");
  assert.equal(res.cancel, true, "Firefox path: taken response cancelled");
  // Videos off: not cancelled, and lastKept says so.
  sync.fileTypes = { rev: 0, groups: { Videos: { on: false } } };
  res = await fileResponse(fileHeaders('attachment; filename="clip.mp4"'), "https://example.test/two.mp4");
  assert.equal(res.cancel, undefined, "Firefox path: group off, response untouched");
  assert.equal(store.lastKept.name, "clip.mp4", "Firefox path: lastKept from disposition name");
  assert.equal(store.lastKept.group, "Videos", "Firefox path: classified from the real Content-Type");
  // Videos on again: cancelled.
  sync.fileTypes = { rev: 0, groups: { Videos: { on: true } } };
  res = await fileResponse(fileHeaders('attachment; filename="clip.webm"'), "https://example.test/three.mp4");
  assert.equal(res.cancel, true, "Firefox path: group on, cancelled again");
  // No filename + octet-stream (T9 through the gate): classify says Others
  // from the MIME alone; Others off keeps it, lastKept falls back to the
  // URL's basename, not an empty name.
  sync.fileTypes = { rev: 0, groups: { Others: { on: false } } };
  res = await fileResponse(fileHeaders("attachment", "application/octet-stream"), "https://example.test/downloads/setup-suite");
  assert.equal(res.cancel, undefined, "Firefox path: no-name octet-stream, Others off → untouched");
  assert.equal(store.lastKept.group, "Others", "T9: octet-stream classifies as Others");
  assert.equal(store.lastKept.name, "setup-suite", "T9: lastKept name falls back to the URL's basename");
  // .torrent file (T12 through the gate): Torrents since Session 25; kept
  // when Torrents is off (its own store state — the Others-off store above
  // no longer reaches the file).
  sync.fileTypes = { rev: 0, groups: { Torrents: { on: false } } };
  res = await fileResponse(fileHeaders('attachment; filename="linux.torrent"', "application/x-bittorrent"), "https://example.test/four.torrent");
  assert.equal(res.cancel, undefined, "Firefox path: .torrent with Torrents off → untouched");
  assert.equal(store.lastKept.group, "Torrents", "T12: lastKept names the Torrents group");
  assert.equal(store.lastKept.name, "linux.torrent", "T12: lastKept from the disposition name");
  // Master off through the Firefox path too (T13): everything untouched,
  // and no lastKept — the gate short-circuits before classifying.
  const keptAtT13 = JSON.stringify(store.lastKept);
  sync.enabled = false;
  res = await fileResponse(fileHeaders('attachment; filename="clip.mp4"'), "https://example.test/five.mp4");
  assert.equal(res.cancel, undefined, "Firefox path: master off → untouched (T13)");
  assert.equal(JSON.stringify(store.lastKept), keptAtT13, "T13: master off records no new lastKept");
  sync.enabled = true;
  // A SHOWN type (rendered, not saved — Firefox shows its own viewer) never
  // reaches the gate: the saved-vs-rendered heuristic runs first (§6).
  res = await fileResponse(fileHeaders("", "application/pdf"), "https://example.test/view.pdf");
  assert.equal(res.cancel, undefined, "Firefox path: rendered PDF never reaches the gate");
  sync.fileTypes = undefined;

  // ---------- sync: the push merges on a newer rev (T15) ----------
  const groupsAt = (videos) => ({
    Videos: { on: videos, extensions: ["mp4"] }, Documents: { on: true, extensions: ["pdf"] },
    Compressed: { on: true, extensions: ["zip"] }, Pictures: { on: true, extensions: ["png"] }, Others: { on: true, extensions: ["exe"] },
  });
  // A fresh store, then a newer push from the app: groups replace, rev moves.
  sync.fileTypes = { rev: 3, pendingSync: false, groups: groupsAt(true) };
  const push15 = { rev: 4, enabled: true, groups: groupsAt(false) };
  await vm.runInContext(`mergeFileTypes(${JSON.stringify(push15)})`, context);
  assert.equal(sync.fileTypes.rev, 4, "T15: newer push merges, rev updated");
  assert.equal(sync.fileTypes.groups.Videos.on, false, "T15: the app's groups won");
  assert.equal(sync.fileTypes.pendingSync, false, "T15: merge clears pendingSync");
  // A stale push (older rev) must not overwrite a newer local state.
  await vm.runInContext(`mergeFileTypes(${JSON.stringify({ rev: 2, groups: groupsAt(true) })})`, context);
  assert.equal(sync.fileTypes.groups.Videos.on, false, "older rev ignored");
  assert.equal(sync.fileTypes.rev, 4, "rev stays at the newer one");

  // ---------- sync: pendingSync defers pushes, retries on the next reply (T14) ----------
  // The popup wrote while the app was unreachable: the store is pending. The
  // next reply first retries the push, and only then takes the app's news —
  // here the retry succeeds and the app's answer (same groups, newer rev)
  // merges over it.
  sync.enabled = true;
  sync.fileTypes = { rev: 4, pendingSync: true, groups: groupsAt(true) };
  let nativeCalls = [];
  native = async (_host, msg) => {
    nativeCalls.push(msg?.type);
    return { ok: true };
  };
  delete store.api; // no port: the helper path is the one to take
  await vm.runInContext(`mergeFileTypes(${JSON.stringify({ rev: 5, enabled: true, groups: groupsAt(false) })})`, context);
  assert.ok(nativeCalls.includes("filetypes"), `the pending write retries through the helper (calls: ${nativeCalls.join(",")})`);
  assert.equal(sync.fileTypes.rev, 5, "T14: after the retry lands, the push merges");
  assert.equal(sync.fileTypes.pendingSync, false, "T14: pendingSync cleared once the app took the write");
  // Still unreachable: the store stays pending and the push is deferred.
  sync.fileTypes = { rev: 4, pendingSync: true, groups: groupsAt(true) };
  native = async () => { throw Error("host unavailable"); };
  await vm.runInContext(`mergeFileTypes(${JSON.stringify({ rev: 9, groups: groupsAt(false) })})`, context);
  assert.equal(sync.fileTypes.pendingSync, true, "T14: unreachable app keeps the store pending");
  assert.equal(sync.fileTypes.groups.Videos.on, true, "T14: push deferred while pending");

  // ---------- sync: the write-through reports failure so the popup marks pending ----------
  // pushFileTypes returns false when neither the port nor the helper answers.
  const failAll = await vm.runInContext(`pushFileTypes(${JSON.stringify(sync.fileTypes)})`, context);
  assert.equal(failAll, false, "both channels down: pushFileTypes reports failure");
  // With the port up and the app answering, the same push succeeds.
  store.api = { port: 6800, secret: "test" };
  fetchHandler = async () => ({ ok: true, json: async () => ({ result: { rev: 6 } }) });
  const okPush = await vm.runInContext(`pushFileTypes(${JSON.stringify(sync.fileTypes)})`, context);
  assert.equal(okPush, true, "port answers: pushFileTypes succeeds");
  fetchHandler = async () => ({ ok: true, json: async () => ({ result: { version: "2" } }) });

  // ---------- video grabs: the master switch and the Videos toggle rule ----------
  // The popup's and the player's grab buttons go through the "grab" handler.
  // Master off (spec §5: interception fully disabled, video grabs included):
  // refused with the reason, never a silent no-op.
  const ask = (msg) => new Promise((resolve) => {
    messageListener(msg, {}, resolve);
  });
  sync.enabled = false;
  let grabAnswer = await ask({ type: "grab", url: "https://example.test/v/clip.mp4", filename: "clip.mp4" });
  assert.equal(grabAnswer.ok, false, "master off: grab refused (spec §5)");
  assert.ok(/not taking over/.test(grabAnswer.error), `master off grab says why: ${grabAnswer.error}`);
  sync.enabled = true;
  // Videos off (spec §7): refused with the hint.
  sync.fileTypes = { rev: 0, groups: { Videos: { on: false } } };
  grabAnswer = await ask({ type: "grab", url: "https://example.test/v/clip.mp4", filename: "clip.mp4" });
  assert.equal(grabAnswer.ok, false, "Videos off: grab refused");
  assert.ok(/Videos are kept/.test(grabAnswer.error), `Videos-off grab says why: ${grabAnswer.error}`);
  // Videos on: goes through to the app.
  sync.fileTypes = { rev: 0, groups: { Videos: { on: true } } };
  native = async () => ({ ok: true });
  delete store.api;
  grabAnswer = await ask({ type: "grab", url: "https://example.test/v/clip.mp4", filename: "clip.mp4" });
  assert.equal(grabAnswer.ok, true, "Videos on: grab hands over");
  // The "media" reply carries both flags for the surfaces' off-states.
  const mediaReply = await ask({ type: "media", tabId: 1, pageUrl: "https://example.test/x" });
  assert.equal(mediaReply.videosOff, false, "media reply carries videosOff");
  assert.equal(mediaReply.masterOff, false, "media reply carries masterOff");
  sync.fileTypes = undefined;

  // ---------- sync: the master switch travels with the groups ----------
  // The app turning the master switch off reaches the store's `enabled`.
  sync.fileTypes = { rev: 5, pendingSync: false, groups: groupsAt(true) };
  await vm.runInContext(`mergeFileTypes(${JSON.stringify({ rev: 6, enabled: false, groups: groupsAt(true) })})`, context);
  assert.equal(sync.enabled, false, "the push's master switch lands in the store");
  await vm.runInContext(`mergeFileTypes(${JSON.stringify({ rev: 7, enabled: true, groups: groupsAt(true) })})`, context);
  assert.equal(sync.enabled, true, "and back on again");

  // ---------- context menu: the scheme filter (Session 21, upstream e8b4b4e) ----------
  // A right-click hands over the app's four link kinds — http, https, ftp
  // and magnet (a magnet right-click used to draw the red "!" and never
  // reach the app); anything else still flashes the badge without a handoff.
  let badges = [], handed = [];
  const realSetBadgeText = chrome.action.setBadgeText;
  chrome.action.setBadgeText = (o) => badges.push(o.text);
  native = async (_host, msg) => { handed.push(msg); return { ok: true }; };
  delete store.api; // no port: the helper path is the one under observation
  sync.enabled = true;
  sync.fileTypes = undefined;
  const click = (linkUrl) => menuListener({ linkUrl, pageUrl: "https://example.test/page" }, { id: 5 });
  await click("magnet:?xt=urn:btih:abcdef");
  await click("ftp://files.example/a.iso");
  await click("https://example.test/ok.zip");
  await click("javascript:alert(1)");
  await click("file:///etc/passwd");
  assert.equal(handed.length, 3, "only the app's link kinds hand over (magnet, ftp, http)");
  assert.equal(handed[0].url, "magnet:?xt=urn:btih:abcdef", "a magnet right-click reaches the app");
  assert.equal(handed[0].referrer, "https://example.test/page", "the page is the referrer");
  assert.equal(handed[1].url, "ftp://files.example/a.iso", "an ftp right-click reaches the app");
  assert.equal(handed[2].url, "https://example.test/ok.zip", "an https right-click still reaches the app");
  assert.ok(badges.filter((b) => b === "!").length === 2, `non-app links flash the red "!": ${JSON.stringify(badges)}`);
  assert.ok(badges.filter((b) => b === "✓").length === 3, `taken links flash the green check: ${JSON.stringify(badges)}`);
  chrome.action.setBadgeText = realSetBadgeText;

  // The "anyway" message path keeps the same four link kinds (Session 21:
  // the widened filter applied there too, consistent with the app's set).
  sync.fileTypes = undefined;
  native = async (_host, msg) => { handed.push(msg); return { ok: true }; };
  const anywayMagnet = await ask({ type: "anyway", url: "magnet:?xt=urn:btih:abcdef" });
  assert.equal(anywayMagnet.ok, true, "anyway: a magnet link goes through");
  const anywayFtp = await ask({ type: "anyway", url: "ftp://files.example/a.iso" });
  assert.equal(anywayFtp.ok, true, "anyway: an ftp link goes through");
  const anywayBad = await ask({ type: "anyway", url: "javascript:alert(1)" });
  assert.equal(anywayBad.ok, false, "anyway: a non-app link is refused");
  assert.ok(/not a web, ftp or magnet link/.test(anywayBad.error), `anyway says why: ${anywayBad.error}`);

  // ---------- magnet clicks: the Torrents group rules (Session 25 §3) ----------
  // The page button's magnet hand-off follows the gate's sixth group now:
  // Torrents off → ok:false and the content script leaves the click to the
  // browser (content.js's !res?.ok fallback); on → the app takes it. A
  // missing group reads as on, so an older store is unaffected. The
  // explicit-intent surfaces (the context menu and "anyway" above, the
  // composer paste) stay ungated — spec §3/§6, pinned by the sims above.
  sync.fileTypes = { rev: 0, groups: { Torrents: { on: false } } };
  let magnetReply = await ask({ type: "magnet", url: "magnet:?xt=urn:btih:abcdef", pageUrl: "https://example.test/page" });
  assert.equal(magnetReply.ok, false, "Torrents off: a magnet click stays with the browser (Session 25)");
  assert.equal(magnetReply.error, undefined, "the Torrents refusal is quiet — the content script falls back to the browser");
  sync.fileTypes = { rev: 0, groups: { Torrents: { on: true } } };
  magnetReply = await ask({ type: "magnet", url: "magnet:?xt=urn:btih:abcdef", pageUrl: "https://example.test/page" });
  assert.equal(magnetReply.ok, true, "Torrents on: a magnet click hands over (Session 25)");
  sync.fileTypes = undefined;
  magnetReply = await ask({ type: "magnet", url: "magnet:?xt=urn:btih:abcdef", pageUrl: "https://example.test/page" });
  assert.equal(magnetReply.ok, true, "no store / an older store: the missing Torrents group reads as on");

  console.log("Extension connection, fallback, file-type gate, sync and context-menu scheme checks passed");
})().catch((e) => { console.error(e); process.exitCode = 1; });
