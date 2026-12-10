// Exercise connection selection, browser fallback and the file-type gate
// without a running browser.
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const event = () => ({ addListener() {} });
const store = {};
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
  runtime: { sendNativeMessage: (...args) => native(...args), onInstalled: event(), onStartup: event(), onMessage: event() },
  tabs: { onCreated: event(), onUpdated: event(), onRemoved: event() },
  downloads: { onDeterminingFilename: event(), onCreated: event(), download: (...args) => download(...args) },
  webRequest: { onResponseStarted: event() },
  contextMenus: { onClicked: event() },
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

  // ---------- sync: the master switch travels with the groups ----------
  // The app turning the master switch off reaches the store's `enabled`.
  sync.fileTypes = { rev: 5, pendingSync: false, groups: groupsAt(true) };
  await vm.runInContext(`mergeFileTypes(${JSON.stringify({ rev: 6, enabled: false, groups: groupsAt(true) })})`, context);
  assert.equal(sync.enabled, false, "the push's master switch lands in the store");
  await vm.runInContext(`mergeFileTypes(${JSON.stringify({ rev: 7, enabled: true, groups: groupsAt(true) })})`, context);
  assert.equal(sync.enabled, true, "and back on again");

  console.log("Extension connection, fallback, file-type gate and sync checks passed");
})().catch((e) => { console.error(e); process.exitCode = 1; });
