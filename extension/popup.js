// Which captured stream is the video being watched. `items` is newest first.
// A tab that stays open collects streams from every video played in it, and
// their links expire, so the oldest is often stale. Prefer the newest playlist
// that lists several qualities (the main one); failing that, the oldest of the
// recent ones, since a player loads its main playlist first.
function pickStream(items) {
  const streams = items.filter((m) => m.kind === "hls" || m.kind === "dash");
  const main = streams.find((m) => m.qualities?.length > 1) || streams.find((m) => m.qualities?.length);
  if (main || !streams.length) return main || null;
  return streams.filter((m) => streams[0].at - m.at < 60000).at(-1);
}

const DEFAULTS = { enabled: true, minSizeKB: 0, disabledSites: [], fileTypes: SwiftDLFileTypes.defaultFileTypes() };
const $ = (id) => document.getElementById(id);
const DL_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/></svg>`;
const CHECK = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5.5 12.5 4 4 9-9"/></svg>`;

const bytes = (n) => {
  if (!n) return "";
  const u = ["B", "KB", "MB", "GB"]; let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n < 10 && i ? n.toFixed(1) : Math.round(n)} ${u[i]}`;
};
const VIDEO_SITE = /(^|\.)(youtube\.com|youtube-nocookie\.com|vimeo\.com|x\.com|twitter\.com|reddit\.com|instagram\.com|tiktok\.com|facebook\.com|twitch\.tv|dailymotion\.com|bilibili\.com)$/i;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function main() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const settings = await chrome.storage.sync.get(DEFAULTS);
  // Only real websites get the per-site switch, not browser or extension pages.
  let host = "";
  try { const u = new URL(tab.url); if (/^https?:$/.test(u.protocol)) host = u.hostname.replace(/^www\./, ""); } catch {}

  $("enabled").checked = settings.enabled;
  $("min-size").value = String(settings.minSizeKB);
  $("site").textContent = host;
  $("site-row").hidden = !host;
  $("site-on").checked = !settings.disabledSites.includes(host);

  $("enabled").onchange = (e) => {
    chrome.storage.sync.set({ enabled: e.target.checked });
    // Write-through (spec §9): the app keeps the editor-of-record copy.
    chrome.runtime.sendMessage({ type: "enabled-set", on: e.target.checked }).catch(() => {});
  };
  $("min-size").onchange = (e) => chrome.storage.sync.set({ minSizeKB: Number(e.target.value) });
  $("site-on").onchange = () => chrome.runtime.sendMessage({ type: "toggle-site", tabId: tab.id, pageUrl: tab.url });
  $("open").onclick = () => chrome.runtime.sendMessage({ type: "show" }).then(() => window.close());

  async function checkConnection() {
    $("check-connection").disabled = true;
    $("check-result").textContent = "Checking…";
    let r;
    try { r = await chrome.runtime.sendMessage({ type: "ping" }); }
    catch { r = { ok: false, error: "The extension could not reach its background service. Reload the extension and try again." }; }

    $("status").className = `status ${r?.ok ? "ok" : "off"}`;
    $("status").querySelector("span").textContent = r?.ok ? "Connected" : "Not connected";
    $("missing").hidden = !!r?.ok;
    if (!r?.ok) {
      const e = String(r?.error || "");
      // The browser's own words, in plain terms.
      $("why").textContent = /not found|forbidden|not allowed/i.test(e)
        ? "This browser can't find SwiftDL's helper. Install SwiftDL with its installer (not just the .exe file), open it once, then reload this extension."
        : e ? `The browser said: ${e}` : "Open the app once. If it's already open, restart the browser.";
    }
    $("main").hidden = !r?.ok;
    $("open").hidden = !r?.ok;
    if (r?.via === "port") $("status").querySelector("span").textContent = "Connected (port)";
    $("check-result").textContent = r?.ok
      ? (r.via === "port" ? "SwiftDL responded through the port. This does not test a download." : "The browser helper responded. A download handoff has not been tested.")
      : "Connection failed. Follow the steps below and check again.";
    $("check-connection").disabled = false;
  }
  $("check-connection").onclick = checkConnection;
  checkConnection();
  const showHandoff = async () => {
    const { lastHandoff } = await chrome.storage.local.get("lastHandoff");
    if (!lastHandoff) return;
    const messages = {
      accepted: "Last browser download: accepted by SwiftDL through the port.",
      helper: "Last browser download: sent to the helper. Check SwiftDL to confirm it arrived.",
      browser: "Last browser download: SwiftDL could not accept it, so the browser was asked to download it.",
      failed: "Last browser download: SwiftDL and the browser could not start it. Try the original link again.",
    };
    $("handoff-result").textContent = messages[lastHandoff.status] || "";
  };
  showHandoff();
  chrome.storage.onChanged.addListener((changes, area) => { if (area === "local" && changes.lastHandoff) showHandoff(); });

  chrome.storage.local.get("api").then(({ api }) => {
    $("api-port").value = api?.port || "";
    $("api-secret").value = api?.secret || "";
    $("port").open = !!api?.secret;
  });
  $("api-save").onclick = async () => {
    const port = Number($("api-port").value.trim()) || 6800;
    const secret = $("api-secret").value.trim();
    await chrome.storage.local.set({ api: secret ? { port, secret } : null });
    const r = await chrome.runtime.sendMessage({ type: "ping" });
    $("api-msg").textContent = r?.ok ? "Connected" : (r?.error || "Not connected");
    if (r?.ok) setTimeout(() => location.reload(), 600);
  };

  const { items = [], videosOff = false, masterOff = false } = await chrome.runtime.sendMessage({ type: "media", tabId: tab.id, pageUrl: tab.url });
  const files = items.filter((m) => m.kind === "file");
  // The oldest stream is the player's main playlist, with every quality.
  const stream = pickStream(items);
  const title = (tab.title || "download").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  const MIME_EXT = { "video/quicktime": "mov", "video/x-matroska": "mkv", "video/x-msvideo": "avi", "video/x-flv": "flv", "video/x-ms-wmv": "wmv", "audio/mpeg": "mp3", "audio/x-m4a": "m4a" };
  const ext = (m) => (/\.([a-z0-9]{2,4})(?:$|[?#])/i.exec(new URL(m.url).pathname) || [])[1]?.toLowerCase() || MIME_EXT[m.mime] || (m.mime.split("/")[1] || "mp4").replace(/^x-/, "").slice(0, 4);

  // Videos off (or the master switch off): the rows stay (media sniffing is
  // unaffected, spec §7) but go dimmed with a disabled button, and one hint
  // line gives the reason.
  const off = videosOff || masterOff;
  const offHint = masterOff
    ? "SwiftDL is not taking over downloads. Turn on Catch downloads above."
    : "Videos are kept by the browser — manage in File types";
  const dl = off
    ? (attrs) => `<button class="dl" ${attrs} disabled aria-disabled="true" aria-label="${esc(offHint)}" title="${esc(offHint)}">${DL_ICON}</button>`
    : (attrs) => `<button class="dl" ${attrs} aria-label="Download with SwiftDL" title="Download with SwiftDL">${DL_ICON}</button>`;

  let html = files.map((m, i) => {
    const e = ext(m);
    const audio = /^audio/.test(m.mime) || /mp3|m4a|aac|ogg|opus|flac|wav/.test(e);
    return `<div class="m${off ? " off" : ""}"><span class="tag">${e.toUpperCase()}</span><span class="mt"><b>${audio ? "Audio" : "Video"}</b><span title="${esc(m.url)}">${m.size ? bytes(m.size) : esc(new URL(m.url).hostname)}</span></span>${dl(`data-i="${i}"`)}</div>`;
  }).join("");
  if (stream) html += `<div class="m${off ? " off" : ""}"><span class="tag stream">${stream.kind.toUpperCase()}</span><span class="mt"><b>Stream</b><span>Choose the quality in SwiftDL</span></span>${dl("data-stream")}</div>`;
  // Video sites go through SwiftDL's quality picker, whatever the page loaded.
  if (host && VIDEO_SITE.test(host)) {
    html = `<div class="m${off ? " off" : ""}"><span class="tag">PAGE</span><span class="mt"><b>This video</b><span>Choose the quality in SwiftDL</span></span>${dl("data-page")}</div>`;
  }
  if (off) html += `<p class="hint off">${esc(offHint)}</p>`;
  // All off: no group will take anything — say so once, plainly (spec §5).
  const groups = settings.fileTypes?.groups || {};
  if (groups.Videos !== undefined && Object.values(groups).every((g) => !g.on)) {
    html += `<p class="hint off">Every file type is off. SwiftDL will take over nothing.</p>`;
  }
  $("media").innerHTML = html;
  $("found").hidden = !html;
  $("media").onclick = async (e) => {
    const b = e.target.closest(".dl");
    if (!b || b.disabled) return;
    const m = b.hasAttribute("data-page") ? { url: tab.url } : b.hasAttribute("data-stream") ? stream : files[Number(b.dataset.i)];
    const name = b.hasAttribute("data-page") ? title : b.hasAttribute("data-stream") ? `${title}.mp4` : `${title}.${ext(m)}`;
    const r = await chrome.runtime.sendMessage({ type: "grab", url: m.url, filename: name, tabId: tab.id, pageUrl: tab.url });
    b.innerHTML = r?.ok ? CHECK : DL_ICON;
    b.classList.toggle("done", !!r?.ok);
  };

  // ---------- File types (spec §10.2) ----------
  // Five quick toggles. The write is local for now (the gate reads this
  // store, so the effect is instant); the write-through to the app and its
  // rev/pendingSync bookkeeping are Session 3.
  const GROUP_ICON = {
    Videos: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9.5 5 3-5 3z" fill="currentColor" stroke="none"/></svg>',
    Documents: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
    Compressed: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="5" rx="1.5"/><path d="M5 9v10a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19V9"/><path d="M12 9v11" stroke-dasharray="2 2.5"/></svg>',
    Pictures: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m5.5 18 4.2-4.2 3 3 3.3-3.3 3 3.2"/></svg>',
    Others: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6V4M12 20v-2M6 12H4m16 0h-2M6.8 6.8 5.4 5.4m13.2 13.2-1.4-1.4M6.8 17.2 5.4 18.6M18.6 5.4l-1.4 1.4"/><circle cx="12" cy="12" r="3.2"/></svg>',
  };
  const typeList = $("type-list");
  const renderTypes = (groups) => {
    typeList.innerHTML = SwiftDLFileTypes.ORDER.map((name) => {
      const on = groups[name]?.on !== false;
      return `<label class="row trow"><span class="gi" aria-hidden="true">${GROUP_ICON[name]}</span><span class="txt">${name}</span><span class="switch"><input type="checkbox" data-group="${name}" ${on ? "checked" : ""} aria-label="Take over ${name}"><i></i></span></label>`;
    }).join("");
  };
  renderTypes(settings.fileTypes?.groups || SwiftDLFileTypes.defaultGroups());
  // A ping's merge (spec §9) re-renders the toggles: the listener fires
  // after this section is up, so the race checkConnection would have had
  // can't happen.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    if (changes.fileTypes) renderTypes(changes.fileTypes.newValue?.groups || SwiftDLFileTypes.defaultGroups());
    if (changes.enabled) $("enabled").checked = changes.enabled.newValue !== false;
  });
  typeList.onchange = async (e) => {
    const input = e.target.closest("input[data-group]");
    if (!input) return;
    const { fileTypes } = await chrome.storage.sync.get("fileTypes");
    const store = fileTypes || SwiftDLFileTypes.defaultFileTypes();
    const groups = store.groups || SwiftDLFileTypes.defaultGroups();
    if (groups[input.dataset.group]) groups[input.dataset.group].on = input.checked;
    // Local write first: the gate reads this store, so the effect is instant.
    await chrome.storage.sync.set({ fileTypes: { ...store, groups } });
    // Then write-through to the app (spec §9). Unreachable app: the
    // background marks the store pendingSync and retries on the next
    // reply that gets through.
    chrome.runtime.sendMessage({ type: "filetypes-set" }).catch(() => {});
  };
  $("manage").onclick = async (e) => {
    e.preventDefault();
    await chrome.runtime.sendMessage({ type: "show", filetypes: true }).catch(() => {});
    window.close();
  };

  // ---------- Kept by the browser (spec §8.4, §10.2) ----------
  const KEPT_TTL = 10 * 60 * 1000; // "recent": the latest one, within 10 minutes
  const renderKept = async () => {
    const { lastKept } = await chrome.storage.local.get("lastKept");
    const fresh = lastKept && Date.now() - lastKept.at < KEPT_TTL ? lastKept : null;
    $("kept").hidden = !fresh;
    if (!fresh) return;
    $("kept-icon").innerHTML = GROUP_ICON[fresh.group] || GROUP_ICON.Others;
    $("kept-name").textContent = fresh.name || "a download";
    $("kept-name").title = fresh.url || "";
    $("kept-dl").disabled = false;
    // The row's meaning in one name: which file, and what happens.
    $("kept-dl").setAttribute("aria-label", `Download ${fresh.name || "this file"} with SwiftDL anyway — it was kept by the browser as ${fresh.group}`);
  };
  renderKept();
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes.lastKept) renderKept();
  });
  $("kept").onclick = async (e) => {
    if (e.target.id === "kept-link") { e.preventDefault(); $("manage").click(); return; }
    if (e.target.id !== "kept-dl") return;
    const { lastKept } = await chrome.storage.local.get("lastKept");
    if (!lastKept?.url) return;
    $("kept-dl").disabled = true;
    const r = await chrome.runtime.sendMessage({ type: "anyway", url: lastKept.url, referrer: lastKept.referrer || "" }).catch(() => null);
    $("kept-dl").disabled = false;
    $("kept-dl").textContent = r?.ok ? "Sent to SwiftDL" : "Download with SwiftDL anyway";
  };
}
main();
