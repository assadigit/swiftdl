// SwiftDL browser integration.
//
// 1. Catches downloads the browser starts and hands them to the SwiftDL app
//    (through native messaging), with the cookies and referrer the site
//    expects, so downloads behind a login keep working. If the app isn't
//    installed or refuses, the browser simply finishes the download itself.
// 2. Watches each tab's network traffic for video and audio files so the
//    page button and the popup can offer them for download.

const HOST = "com.swiftdl.host";

// The file-type gate's tables and classify() (docs/spec-filetype-gate.md).
// Shared with the popup and content scripts; the service worker is a
// classic script, so it pulls the module in here.
importScripts("filetypes.js");

const DEFAULTS = { enabled: true, minSizeKB: 0, disabledSites: [], fileTypes: SwiftDLFileTypes.defaultFileTypes() };

const getSettings = () => chrome.storage.sync.get(DEFAULTS);
const hostOf = (url) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

// Last few events, kept for troubleshooting (service worker console or
// chrome.storage.local "log").
async function log(event) {
  console.log("SwiftDL:", event);
  try {
    const { log: entries = [] } = await chrome.storage.local.get("log");
    entries.push(`${new Date().toISOString()} ${event}`);
    await chrome.storage.local.set({ log: entries.slice(-30) });
  } catch { /* Logging must never interrupt a download. */ }
}

// ---------- talking to the app ----------

// The app's local API (Settings > Remote control) is a second way to reach it,
// for when the browser can't use the native helper. Port and secret are kept
// on this computer only.
const apiConfig = async () => {
  const { api } = await chrome.storage.local.get("api");
  return api?.secret ? { port: Number(api.port) || 6800, secret: api.secret } : null;
};

async function apiCall(method, params = []) {
  const cfg = await apiConfig();
  if (!cfg) throw new Error("no port and secret set");
  let res;
  try {
    res = await fetch(`http://127.0.0.1:${cfg.port}/jsonrpc`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: [`token:${cfg.secret}`, ...params] }),
    });
  } catch {
    return { ok: false, error: "SwiftDL isn't running, or its remote control is off (Settings > Remote control)" };
  }
  const body = await res.json().catch(() => null);
  if (res.ok === false || !body) return { ok: false, error: "SwiftDL did not accept the request" };
  if (body.error) return { ok: false, error: body.error.message === "Unauthorized" ? "The secret doesn't match the one in SwiftDL" : body.error.message };
  if (body.result === undefined) return { ok: false, error: "SwiftDL sent an unexpected response" };
  // A reply carrying file types doubles as a sync push (spec §9).
  if (body.result?.fileTypes) mergeFileTypes(body.result.fileTypes);
  return { ok: true, version: body.result?.version };
}

async function cookieHeader(url) {
  try {
    const cookies = await chrome.cookies.getAll({ url });
    return cookies.map((c) => `${c.name}=${c.value}`).join("; ");
  } catch {
    return "";
  }
}

// ---------- file-type sync (spec §9) ----------
// The app is the editor of record; this store is a cache plus the popup's
// quick-write surface. Every reply that reaches the app can carry the groups
// it should have; merge them when the pushed rev is newer and nothing local
// is waiting to go the other way.

// A popup toggle that couldn't reach the app, retried on the next reply.
let pendingSync = false;

async function mergeFileTypes(push) {
  const { fileTypes } = await chrome.storage.sync.get("fileTypes");
  const store = fileTypes || SwiftDLFileTypes.defaultFileTypes();
  // A local edit that hasn't reached the app goes first: the app applies it
  // and answers with the same groups at a bumped rev, which then merges. The
  // master switch rides along — it lives outside the fileTypes store, so it
  // must be read separately and sent with the retry.
  if (store.pendingSync) {
    const { enabled } = await getSettings();
    const sent = await pushFileTypes(store, enabled);
    if (!sent) return; // still unreachable; keep waiting for the next reply
  }
  if (!push?.groups || typeof push.rev !== "number" || push.rev <= store.rev) return;
  const groups = {};
  for (const name of SwiftDLFileTypes.ORDER) {
    const g = push.groups?.[name];
    if (g) groups[name] = { on: g.on !== false, extensions: Array.isArray(g.extensions) ? g.extensions : [] };
  }
  await chrome.storage.sync.set({ fileTypes: { rev: push.rev, pendingSync: false, groups } });
  await log(`file types: applied the app's copy (rev ${push.rev})`);
  // The master switch travels with the groups (spec §10.1): the app is the
  // editor of record for it too, and the popup's row follows at once.
  if (typeof push.enabled === "boolean" && push.enabled !== (await getSettings()).enabled) {
    await chrome.storage.sync.set({ enabled: push.enabled });
    await log(push.enabled ? "take-over switch: on, from the app" : "take-over switch: off, from the app");
  }
}

// The write-through side of the sync: hand the app this store's groups. Port
// first (it also reaches an app running as administrator), native helper
// second. `enabled` (the master switch) rides along when asked to.
async function pushFileTypes(store, enabled) {
  if (await apiConfig()) {
    try {
      const r = await apiCall("swiftdl.filetypes", [{ groups: store.groups, ...(enabled !== undefined ? { enabled } : {}) }]);
      if (r.ok) return true;
      await log(`file-type push through the port failed: ${r.error}`);
    } catch (e) {
      await log(`file-type push through the port failed: ${e?.message || e}`);
    }
  }
  try {
    const reply = await chrome.runtime.sendNativeMessage(HOST, { type: "filetypes", groups: store.groups, ...(enabled !== undefined ? { enabled } : {}) });
    if (reply?.ok) return true;
    await log(`file-type push through the helper failed: ${reply?.error || "no reason given"}`);
  } catch (e) {
    await log(`file-type push through the helper failed: ${e?.message || e}`);
  }
  return false;
}

async function sendToApp({ url, referrer, filename, qualities, pick }) {
  const message = {
    type: "download",
    url,
    referrer: referrer || "",
    filename: filename ? filename.split(/[\\/]/).pop() : "",
    cookies: await cookieHeader(url),
    userAgent: navigator.userAgent,
    // A video's qualities, read from the page, so the app needn't look them up.
    ...(qualities ? { qualities, pick } : {}),
  };
  // The browser starts SwiftDL for this message even when the app is
  // closed. A start that fails once (the computer is busy, an update is
  // still being written) usually works a moment later, so try twice.
  let reply;
  // A port set up in the popup comes first: the helper can start and say "ok"
  // and still not reach an app that runs as administrator (#16).
  if (await apiConfig()) {
    reply = await apiCall("swiftdl.download", [message]);
    if (reply.ok) return "port";
    await log(`local API failed, trying the helper: ${reply.error}`);
  }
  try {
    reply = await chrome.runtime.sendNativeMessage(HOST, message);
  } catch (e) {
    await log(`native host failed, retrying: ${e?.message || e}`);
    await new Promise((r) => setTimeout(r, 800));
    reply = await chrome.runtime.sendNativeMessage(HOST, message);
  }
  if (!reply?.ok) throw new Error(reply?.error || "SwiftDL did not accept the download");
  if (reply.fileTypes) await mergeFileTypes(reply.fileTypes);
  return "helper";
}

// Report which connection works, including a helper that replied but rejected ping.
async function ping() {
  let nativeError = "";
  try {
    const reply = await chrome.runtime.sendNativeMessage(HOST, { type: "ping" });
    if (reply?.ok) {
      if (reply.fileTypes) await mergeFileTypes(reply.fileTypes);
      return { ok: true, version: reply.version, via: "helper" };
    }
    nativeError = reply?.error || "The helper did not accept the connection.";
  } catch (e) {
    nativeError = String(e?.message || e);
  }
  if (!(await apiConfig())) return { ok: false, error: nativeError };
  const result = await apiCall("aria2.getVersion");
  return result.ok ? { ok: true, version: result.version, via: "port" } : { ok: false, error: result.error, native: nativeError };
}

function flashBadge(text, color, tabId) {
  chrome.action.setBadgeBackgroundColor({ color });
  chrome.action.setBadgeText({ text, ...(tabId ? { tabId } : {}) });
  setTimeout(() => refreshBadge(tabId), 2500);
}

// ---------- catching browser downloads ----------

// Hold Alt while clicking a link to let the browser download it instead.
let bypassUntil = 0;

async function siteDisabled(url) {
  const { disabledSites } = await getSettings();
  const host = hostOf(url);
  return !!host && disabledSites.includes(host);
}

// "Download in browser" in the app opens the link with #swiftdl-browser on the
// end. The browser then keeps that one download, with its own session.
const browserOnce = new Map();
const markBrowser = (u) => { if (typeof u === "string" && u.includes("#swiftdl-browser")) browserOnce.set(u.split("#")[0], Date.now() + 60000); };
chrome.tabs.onCreated.addListener((t) => markBrowser(t.pendingUrl || t.url));
chrome.tabs.onUpdated.addListener((_id, info) => markBrowser(info.url));

// Records a download the type gate left to the browser (spec §8.4), capped
// at the latest one. The popup reads it directly — no app involvement.
async function recordKept(item, group) {
  const name = (item.filename || "").split(/[\\/]/).pop() || decodeURIComponent((item.finalUrl || item.url || "").split(/[\\/]/).pop()?.split(/[?#]/)[0] || "");
  await chrome.storage.local.set({
    lastKept: { name, group, url: item.finalUrl || item.url || "", referrer: item.referrer || "", at: Date.now() },
  }).catch(() => {});
}

// This site sends each download to one mirror, and publishes all of its
// mirrors for the link itself, so SwiftDL needs the link, not the mirror
// (see app/src-tauri/src/official.rs).
const MIRRORED = ["download.documentfoundation.org"];
function downloadUrl(item) {
  try { if (MIRRORED.includes(new URL(item.url).hostname)) return item.url; } catch {}
  return item.finalUrl || item.url;
}

// Whether SwiftDL should take this browser download.
async function shouldTake(item) {
  const settings = await getSettings();
  const url = downloadUrl(item);
  await log(`created #${item.id} state=${item.state}`);
  if (!settings.enabled || item.state !== "in_progress") return false;
  // blob:, data: and file: URLs only exist inside the browser.
  if (!/^https?:/i.test(url)) return false;
  if (Date.now() < bypassUntil) { bypassUntil = 0; await log(`#${item.id} Alt held: left to the browser`); return false; }
  if ([item.url, item.finalUrl, url].some((u) => u && (browserOnce.get(String(u).split("#")[0]) || 0) > Date.now())) { await log(`#${item.id} kept by the browser, as asked in SwiftDL`); return false; }
  if (await siteDisabled(item.referrer || url)) return false;
  if (settings.minSizeKB > 0 && item.totalBytes > 0 && item.totalBytes < settings.minSizeKB * 1024) return false;
  // File-type gate (spec §6): after the existing checks, before any handoff
  // side effect. A group off means the browser keeps that download.
  const { groups } = settings.fileTypes || {};
  const group = SwiftDLFileTypes.classify(item.filename || url, item.mime, groups);
  if (groups?.[group] && !groups[group].on) {
    await log(`#${item.id} type gate: kept by the browser (${group})`);
    await recordKept(item, group);
    return false;
  }
  return true;
}

// Chromium browsers ask extensions for the file name before they show their
// "Save as" box (with "Ask where to save each file" on) and wait for the
// answer, so a download taken here never shows that box. Firefox has no such
// step: there the download is taken as soon as it's created.
const decidesFirst = !!chrome.downloads.onDeterminingFilename;
if (decidesFirst) {
  chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
    (async () => {
      let take = false;
      try { take = await shouldTake(item); } catch {}
      if (!take) return suggest();
      await takeOver(item);
    })();
    return true; // answers later
  });
}

// Firefox has no such step, and it shows its "What should Firefox do with
// this file?" or save box before the download exists. So there the response
// itself is stopped as it arrives, when it's a file to save rather than a page.
if (!decidesFirst) {
  try {
    chrome.webRequest.onHeadersReceived.addListener(
      fileResponse,
      { urls: ["http://*/*", "https://*/*"], types: ["main_frame", "sub_frame"] },
      ["blocking", "responseHeaders"],
    );
  } catch {} // no "webRequestBlocking" permission: onCreated below still works
}

// Types Firefox shows itself; any other application/* type is saved.
const SHOWN = /^application\/(pdf|json|(.+\+)?xml|(x-)?javascript|ecmascript|wasm|ogg)$/;

async function fileResponse(r) {
  if (r.method !== "GET" || r.statusCode < 200 || r.statusCode > 299) return {};
  const header = (name) => r.responseHeaders?.find((h) => h.name.toLowerCase() === name)?.value || "";
  const disposition = header("content-disposition");
  const type = header("content-type").split(";")[0].trim().toLowerCase();
  const saved = /^\s*attachment/i.test(disposition) || (type.startsWith("application/") && !SHOWN.test(type));
  if (!saved) return {};
  const item = {
    id: `r${r.requestId}`, url: r.url, state: "in_progress",
    referrer: r.documentUrl || r.originUrl || "",
    filename: dispositionName(disposition),
    mime: type,
    totalBytes: Number(header("content-length")) || 0,
  };
  if (!(await shouldTake(item))) return {};
  handOver(item);
  return { cancel: true };
}

// The file name in a Content-Disposition header, if it gives one.
function dispositionName(value) {
  const star = /filename\*\s*=\s*[^']*'[^']*'([^;]+)/i.exec(value);
  if (star) { try { return decodeURIComponent(star[1].trim().replace(/^"|"$/g, "")); } catch {} }
  const plain = /filename\s*=\s*("([^"]*)"|[^;]+)/i.exec(value);
  return plain ? (plain[2] ?? plain[1]).trim() : "";
}

chrome.downloads.onCreated.addListener(async (item) => {
  if (decidesFirst || !(await shouldTake(item))) return;
  await takeOver(item);
});

async function takeOver(item) {
  // Drop the browser's own download at once: while it lingers, the browser
  // shows its save box or download bubble next to SwiftDL's window.
  await chrome.downloads.cancel(item.id).catch(() => {});
  await chrome.downloads.erase({ id: item.id }).catch(() => {});
  await handOver(item);
}

// Gives the download to SwiftDL. If the app can't be reached, the browser is
// asked to download the file again (and keeps it this time).
async function handOver(item) {
  const url = downloadUrl(item);
  const { referrer, filename } = item;
  try {
    const via = await sendToApp({ url, referrer, filename });
    await log(`#${item.id} handed to SwiftDL`);
    await chrome.storage.local.set({ lastHandoff: { status: via === "port" ? "accepted" : "helper", at: Date.now() } }).catch(() => {});
    flashBadge("✓", "#2f9e6a");
  } catch (err) {
    await log(`#${item.id} left to the browser: ${err?.message || err}`);
    browserOnce.set(url.split("#")[0], Date.now() + 60000);
    try {
      await chrome.downloads.download({ url });
      await chrome.storage.local.set({ lastHandoff: { status: "browser", at: Date.now() } }).catch(() => {});
    } catch {
      await chrome.storage.local.set({ lastHandoff: { status: "failed", at: Date.now() } }).catch(() => {});
    }
    flashBadge("!", "#dc4b4b");
  }
}

// ---------- media detection ----------
// Per tab, the video/audio files and streams the page has loaded. Kept in
// session storage because the service worker can be stopped at any time.

const MEDIA_EXT = /\.(mp4|m4v|webm|mkv|mov|avi|flv|wmv|mp3|m4a|aac|ogg|oga|opus|flac|wav)(?:$|[?#])/i;
const STREAM_EXT = /\.(m3u8|mpd)(?:$|[?#])/i;
const SEGMENT = /\.(ts|m4s|aac)(?:$|[?#])|[?&](range|bytestart)=/i;
const MIN_FILE_BYTES = 512 * 1024;
const key = (tabId) => `media:${tabId}`;

function classify(url, mime, size) {
  if (/mpegurl/i.test(mime) || /\.m3u8(?:$|[?#])/i.test(url)) return "hls";
  if (/dash\+xml/i.test(mime) || /\.mpd(?:$|[?#])/i.test(url)) return "dash";
  const isMedia = /^(video|audio)\//i.test(mime) || MEDIA_EXT.test(url);
  if (!isMedia || /mp2t/i.test(mime) || SEGMENT.test(url)) return null;
  if (size && size < MIN_FILE_BYTES) return null;
  return "file";
}

function header(headers, name) {
  return headers?.find((h) => h.name.toLowerCase() === name)?.value || "";
}

chrome.webRequest.onResponseStarted.addListener(
  async (d) => {
    if (d.tabId < 0 || d.statusCode >= 400) return;
    const mime = header(d.responseHeaders, "content-type").split(";")[0].trim().toLowerCase();
    const range = header(d.responseHeaders, "content-range");
    const size = Number(range.split("/")[1]) || Number(header(d.responseHeaders, "content-length")) || 0;
    const kind = classify(d.url, mime, size);
    if (!kind) return;
    const url = d.url.replace(/([?&])(range|rn|rbuf)=[^&]*/gi, "$1").replace(/[?&]$/, "");
    const { [key(d.tabId)]: list = [] } = await chrome.storage.session.get(key(d.tabId));
    if (list.some((m) => m.url === url)) return;
    list.unshift({ url, kind, mime, size, at: Date.now() });
    await chrome.storage.session.set({ [key(d.tabId)]: list.slice(0, 25) });
    refreshBadge(d.tabId);
    // Read a stream's qualities now, while the video plays, so the menu has
    // them the moment it opens. (Our own fetch has no tab, so it isn't caught.)
    if (kind === "hls" || kind === "dash") {
      streamQualities(url).then(async (qualities) => {
        if (!qualities) return;
        const { [key(d.tabId)]: now = [] } = await chrome.storage.session.get(key(d.tabId));
        const item = now.find((m) => m.url === url);
        if (!item) return;
        item.qualities = qualities;
        await chrome.storage.session.set({ [key(d.tabId)]: now });
      }).catch(() => {});
    }
  },
  { urls: ["http://*/*", "https://*/*"], types: ["media", "xmlhttprequest", "other", "object"] },
  ["responseHeaders"],
);

// ---------- reading a stream's qualities (HLS) ----------
// The player already loaded this playlist; reading it again takes a moment
// and tells us every quality, so the menu can show them at once. Each choice
// carries the exact playlists for the app's own downloader.

const hlsAttr = (line, name) => {
  const m = new RegExp(`(?:^|[:,])${name}=("([^"]*)"|[^,]*)`, "i").exec(line);
  return m ? (m[2] ?? m[1]) : null;
};

async function streamQualities(url) {
  const get = async (u) => {
    const r = await fetch(u, { credentials: "include" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.text();
  };
  const text = await get(url);
  if (/<MPD[\s>]/.test(text)) return dashQualities(text, url);
  if (!text.trimStart().startsWith("#EXTM3U")) return null;
  const lines = text.split(/\r?\n/).map((l) => l.trim());
  const abs = (u) => new URL(u, url).href;
  // One playlist, no choices: download it as it is.
  if (!lines.some((l) => l.startsWith("#EXT-X-STREAM-INF"))) {
    return [{ label: "Original", format: `hls|${url}|`, ext: "mp4", size: null }];
  }
  const audio = {};
  for (const l of lines.filter((l) => l.startsWith("#EXT-X-MEDIA") && /TYPE=AUDIO/i.test(l))) {
    const g = hlsAttr(l, "GROUP-ID"), u = hlsAttr(l, "URI");
    if (g && u && (!audio[g] || /DEFAULT=YES/i.test(l))) audio[g] = abs(u);
  }
  const variants = [];
  lines.forEach((l, i) => {
    if (!l.startsWith("#EXT-X-STREAM-INF")) return;
    const uri = lines.slice(i + 1).find((x) => x && !x.startsWith("#"));
    if (!uri) return;
    const res = hlsAttr(l, "RESOLUTION");
    const height = res ? Number(res.split("x")[1]) || 0 : 0;
    const bw = Number(hlsAttr(l, "AVERAGE-BANDWIDTH") || hlsAttr(l, "BANDWIDTH")) || 0;
    const fps = Number(hlsAttr(l, "FRAME-RATE")) || 0;
    const group = hlsAttr(l, "AUDIO");
    variants.push({ height, bw, fps, video: abs(uri), audio: group ? audio[group] || "" : "" });
  });
  // Best first; one entry per height (the highest bitrate at that height).
  variants.sort((a, b) => b.height - a.height || b.bw - a.bw);
  const seen = new Set();
  const picked = variants.filter((v) => { const k = v.height || v.bw; if (seen.has(k)) return false; seen.add(k); return true; });
  if (!picked.length) return null;
  // Length of the video, from one of its playlists, to estimate sizes.
  let secs = 0;
  try {
    secs = (await get(picked[picked.length - 1].video)).split(/\r?\n/)
      .filter((l) => l.startsWith("#EXTINF:")).reduce((s, l) => s + (parseFloat(l.slice(8)) || 0), 0);
  } catch { secs = 0; }
  return picked.map((v) => ({
    label: v.height ? `${v.height}p${v.fps > 30.5 ? Math.round(v.fps) : ""}` : `${Math.round(v.bw / 1000)} kbps`,
    format: `hls|${v.video}|${v.audio}`,
    ext: "mp4",
    size: secs && v.bw ? Math.round((v.bw * secs) / 8) : null,
  }));
}

// A DASH manifest's qualities. No XML parser in a service worker, but the
// attributes needed here are plain enough to read directly.
function dashQualities(xml, url) {
  if (/<MPD[^>]*type="dynamic"/.test(xml)) return null; // live
  const iso = (s) => { const m = /P(?:(\d+)D)?T?(?:([\d.]+)H)?(?:([\d.]+)M)?(?:([\d.]+)S)?/.exec(s || ""); return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0; };
  const secs = iso((/mediaPresentationDuration="([^"]+)"/.exec(xml) || [])[1]);
  const at = (tag, name) => { const m = new RegExp(`\\s${name}="([^"]*)"`).exec(tag); return m ? m[1] : ""; };
  // Frame rates may be fractions: "30000/1001", "12800/512".
  const rate = (s) => { const [n, d] = String(s || "").split("/").map(Number); return n ? n / (d || 1) : 0; };
  const video = [], audio = [];
  // Each adaptation set, then its tracks; a track inherits its set's type.
  for (const set of xml.split(/<AdaptationSet\b/).slice(1)) {
    const head = set.slice(0, set.indexOf(">") + 1);
    const setType = at(head, "contentType") || at(head, "mimeType");
    for (const m of set.matchAll(/<Representation\b[^>]*>/g)) {
      const r = m[0], kind = `${at(r, "mimeType") || setType} ${at(r, "codecs") || at(head, "codecs")}`;
      const t = { id: at(r, "id"), bw: +at(r, "bandwidth") || 0, height: +at(r, "height") || +at(head, "height") || 0, fps: rate(at(r, "frameRate") || at(head, "frameRate")) };
      if (!t.id || /text|wvtt|stpp|ttml|image/i.test(kind)) continue;
      if (/audio|mp4a|opus|ac-3|ec-3/i.test(kind)) audio.push(t); else if (/video|avc|hvc|hev|vp0?9|av01/i.test(kind) || t.height) video.push(t);
    }
  }
  const a = audio.sort((x, y) => y.bw - x.bw)[0];
  video.sort((x, y) => y.height - x.height || y.bw - x.bw);
  const seen = new Set();
  const list = video.filter((v) => !seen.has(v.height) && seen.add(v.height)).map((v) => ({
    label: v.height ? `${v.height}p${v.fps > 30.5 ? Math.round(v.fps) : ""}` : `${Math.round(v.bw / 1000)} kbps`,
    format: `dash|${url}|${v.id}|${a ? a.id : ""}`,
    ext: "mp4",
    size: secs ? Math.round(((v.bw + (a?.bw || 0)) * secs) / 8) : null,
  }));
  if (a) list.push({ label: "Audio only", format: `dash|${url}||${a.id}`, ext: "m4a", size: secs ? Math.round((a.bw * secs) / 8) : null });
  return list.length ? list : null;
}

async function mediaFor(tabId) {
  const { [key(tabId)]: list = [] } = await chrome.storage.session.get(key(tabId));
  return list;
}

async function refreshBadge(tabId) {
  if (tabId == null) { chrome.action.setBadgeText({ text: "" }); return; }
  // Files, plus one for a stream (its playlists are one video).
  const media = await mediaFor(tabId);
  const count = media.filter((m) => m.kind === "file").length + (media.some((m) => m.kind !== "file") ? 1 : 0);
  chrome.action.setBadgeBackgroundColor({ color: "#0a84ff", tabId });
  chrome.action.setBadgeText({ text: count ? String(count) : "", tabId });
}

// A new page in the tab starts a fresh list.
chrome.tabs.onUpdated.addListener((tabId, info) => {
  if (info.status === "loading" && info.url) chrome.storage.session.remove(key(tabId)).then(() => refreshBadge(tabId));
});
chrome.tabs.onRemoved.addListener((tabId) => chrome.storage.session.remove(key(tabId)));

// ---------- right-click menu ----------

function createMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: "swiftdl-link", title: "Download with SwiftDL", contexts: ["link"] });
    chrome.contextMenus.create({ id: "swiftdl-media", title: "Download with SwiftDL", contexts: ["video", "audio", "image"] });
  });
}
chrome.runtime.onInstalled.addListener(() => { createMenus(); ping(); });
chrome.runtime.onStartup.addListener(() => { createMenus(); ping(); });
// Also check in whenever the extension loads (added, reloaded or turned back
// on), so the app notices the connection right away. Session storage is
// cleared when the extension is reloaded or turned off, so this runs once per load.
chrome.storage.session.get("checkedIn").then(({ checkedIn }) => {
  if (!checkedIn) chrome.storage.session.set({ checkedIn: true }).then(ping);
}).catch(() => {});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const url = info.linkUrl || info.srcUrl;
  // The links the app takes: web, ftp and magnet (torrents).
  if (!url || !/^(https?|ftp|magnet):/i.test(url)) return flashBadge("!", "#dc4b4b", tab?.id);
  try {
    await sendToApp({ url, referrer: info.pageUrl || tab?.url });
    flashBadge("✓", "#2f9e6a", tab?.id);
  } catch (err) {
    await log(`context menu: could not reach the app: ${err?.message || err}`);
    flashBadge("!", "#dc4b4b", tab?.id);
  }
});

// ---------- messages from the page button and the popup ----------

chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  const tabId = msg.tabId ?? sender.tab?.id;
  const pageUrl = msg.pageUrl || sender.tab?.url || "";
  (async () => {
    switch (msg?.type) {
      case "ping": return ping();
      case "bypass": bypassUntil = Date.now() + 4000; return { ok: true };
      case "media": {
        const settings = await getSettings();
        return {
          items: await mediaFor(tabId),
          disabled: await siteDisabled(pageUrl),
          // Video grabs follow the Videos toggle (spec §7): the player
          // button and the popup's media rows show an off-state instead.
          videosOff: settings.fileTypes?.groups?.Videos?.on === false,
          // ... and the master switch (spec §5: "All off" disables
          // interception, video grabs included). One flag, two surfaces.
          masterOff: settings.enabled === false,
        };
      }
      case "prepare":
        try {
          await chrome.runtime.sendNativeMessage(HOST, { type: "prepare", url: msg.url, referrer: pageUrl, cookies: await cookieHeader(msg.url), userAgent: navigator.userAgent });
        } catch { /* only a head start; the download works without it */ }
        return { ok: true };
      case "streamQualities":
        try { return { qualities: await streamQualities(msg.url) }; } catch (e) { return { qualities: null, error: String(e?.message || e) }; }
      case "grab":
        try {
          // The gate behind the popup's and the player's grab buttons:
          // explicit intent within the extension, but the master switch
          // and the Videos toggle still rule (spec §5/§7). Off: refuse
          // with the reason, so the surface can say so, not fail silently.
          {
            const settings = await getSettings();
            if (settings.enabled === false) return { ok: false, error: "SwiftDL is not taking over downloads. Turn on Catch downloads in the popup." };
            if (settings.fileTypes?.groups?.Videos?.on === false) return { ok: false, error: "Videos are kept by the browser — manage in File types" };
          }
          await sendToApp({ url: msg.url, referrer: pageUrl, filename: msg.filename, qualities: msg.qualities, pick: msg.pick });
          return { ok: true };
        } catch (e) {
          return { ok: false, error: String(e?.message || e) };
        }
      case "magnet": {
        const settings = await getSettings();
        if (!settings.enabled || (await siteDisabled(pageUrl))) return { ok: false };
        // Session 25: the Torrents group rules magnet clicks now (the gate's
        // sixth group, spec §14). A missing group is undefined, never false —
        // an older store is unaffected until the app's six-group push lands.
        if (settings.fileTypes?.groups?.Torrents?.on === false) return { ok: false };
        try {
          await sendToApp({ url: msg.url, referrer: pageUrl });
          flashBadge("✓", "#2f9e6a", tabId);
          return { ok: true };
        } catch (e) {
          return { ok: false, error: String(e?.message || e) };
        }
      }
      case "show":
        // filetypes: ask the app to open Settings on the File types tab
        // (the app learns the arg in Session 3; extra fields are ignored).
        return chrome.runtime.sendNativeMessage(HOST, { type: "show", ...(msg.filetypes ? { filetypes: true } : {}) }).catch((e) => ({ ok: false, error: String(e) }));
      case "anyway": {
        // "Download with SwiftDL anyway" on the kept row: explicit intent,
        // so it skips every gate (spec §3, §6).
        const { lastKept = {} } = await chrome.storage.local.get("lastKept");
        const url = msg.url || lastKept.url || "";
        // The same four link kinds as the context menu and the app itself.
        if (!/^(https?|ftp|magnet):/i.test(url)) return { ok: false, error: "not a web, ftp or magnet link" };
        try {
          await sendToApp({ url, referrer: msg.referrer || lastKept.referrer || "", filename: msg.filename || lastKept.name || "" });
          flashBadge("✓", "#2f9e6a", tabId);
          return { ok: true };
        } catch (e) {
          await log(`anyway: could not reach the app: ${e?.message || e}`);
          flashBadge("!", "#dc4b4b", tabId);
          return { ok: false, error: String(e?.message || e) };
        }
      }
      case "toggle-site": {
        const { disabledSites } = await getSettings();
        const host = hostOf(pageUrl);
        const next = disabledSites.includes(host) ? disabledSites.filter((h) => h !== host) : [...disabledSites, host];
        await chrome.storage.sync.set({ disabledSites: next });
        return { disabled: next.includes(host) };
      }
      // The popup wrote its file-type groups locally (the gate follows at
      // once); now hand them to the app. `pendingSync` marks a store that
      // still owes the app a write (spec §9): the next reply that reaches
      // the app retries it, and pushes are deferred until it lands. The
      // answer's rev updates the store so the app's next push doesn't
      // overwrite what we just said.
      case "filetypes-set": {
        const { fileTypes } = await chrome.storage.sync.get("fileTypes");
        const store = fileTypes || SwiftDLFileTypes.defaultFileTypes();
        const sent = await pushFileTypes(store, msg.enabled);
        if (!sent) {
          await chrome.storage.sync.set({ fileTypes: { ...store, pendingSync: true } });
          await log("file types: saved here; SwiftDL wasn't reachable, will sync when it is");
        }
        return { ok: !!sent, pending: !sent };
      }
      // The master "Catch downloads" switch, same write-through: the local
      // write already happened (the gate follows at once); this makes the
      // app's copy match. The app answers with the groups at the rev it
      // saved, which the store takes so the two stay in step.
      case "enabled-set": {
        const { fileTypes } = await chrome.storage.sync.get("fileTypes");
        const store = fileTypes || SwiftDLFileTypes.defaultFileTypes();
        const sent = await pushFileTypes(store, msg.on);
        if (!sent && !store.pendingSync) {
          await chrome.storage.sync.set({ fileTypes: { ...store, pendingSync: true } });
          await log("take-over switch: saved here; SwiftDL wasn't reachable, will sync when it is");
        }
        return { ok: !!sent, pending: !sent };
      }
    }
  })().then(respond);
  return true; // async response
});
