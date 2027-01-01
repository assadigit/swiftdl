// The per-download window, like IDM's:
//   download.html?confirm=<token>  "New download": a file caught from the
//                                  browser, waiting for Start / Later / Cancel
//   download.html?id=<id>          live progress, then "Download complete"

import "./styles.css";
import "./download.css";
import { invoke, listen, currentWindow, LogicalSize, $ } from "./api";
import type { Item, Incoming, Header, MediaInfo, TorrentInfo, AddRequest, ProbeInfo, Settings, Quality } from "./api";
import { applyFontFamily } from "./font";
import { icon, CATS, catOf, catDir, bytes, speed, dur, when, esc, host, catInfo, segBar, styledSelect } from "./util";

const win = currentWindow();

// The category glyph in the window header: the family glyph renders in the
// tile's neutral muted grey (owner decision, DECISIONS.md #39 — the
// per-category colour tint and its --c plumbing were retired).
const glyph = (name: string, _n = "") => { const c = catInfo(name); return `<span class="glyph">${icon(c.icon)}</span>`; };
// Download windows show the full date for anything older than an hour.
const whenFull = (ms: number | null) => {
  if (!ms) return "";
  return Date.now() - ms < 3600_000 ? when(ms) : new Date(ms).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
};

const view = $("view");

// The window grows and shrinks to fit what it shows.
const fit = () => {
  if (!win || !LogicalSize) return;
  // The card plus the 16px transparent margin on each side (for its shadow).
  // 528 + 32 = 560 px wide: the spec's target for the New download dialog.
  const root = $("root");
  const h = Math.ceil(Math.max(root.getBoundingClientRect().height, root.scrollHeight)) + 32;
  // A resize that fails (or lands before the layout settles) must not leave the buttons cut off.
  Promise.resolve(win.setSize(new LogicalSize(560, Math.min(780, h)))).catch(() => setTimeout(fit, 400));
};
new ResizeObserver(fit).observe($("root"));
// Again once the page and fonts have settled; some screens report their size late.
window.addEventListener("load", () => [100, 400, 1200].forEach((t) => setTimeout(fit, t)));
const setTitle = (t: string) => { $("w-title").textContent = t; document.title = t; win?.setTitle(t); };

$("w-min").onclick = () => win?.minimize();
$("w-close").onclick = () => (win ? win.close() : window.close());
document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("w-close").click(); });
document.addEventListener("contextmenu", (e) => { if (!(e.target as HTMLElement & HTMLInputElement).closest<HTMLElement>("input")) e.preventDefault(); });

const params = new URLSearchParams(location.search);

// Adds the download, or shows why it couldn't be added above the buttons
// (a failed click must never just do nothing). Returns its id, or null.

async function addDownload(req: AddRequest): Promise<number | null> {
  view.querySelector<HTMLElement>(".add-err")?.remove();
  try {
    return await invoke("add_download", { req });
  } catch (e) {
    view.querySelector<HTMLElement>(".d-foot")?.insertAdjacentHTML("beforebegin", `<p class="err add-err">Couldn't add the download: ${esc(String(e))}</p>`);
    return null;
  }
}

// ---------- New download (caught from the browser) ----------
async function confirmView(token: number) {
  setTitle("New download");
  const inc = await invoke("confirm_info", { token });
  if (!inc) { view.innerHTML = `<p class="muted">This download is no longer available.</p>`; return; }
  const { settings } = await invoke("get_state");
  const headers: Header[] = [];
  if (inc.cookies) headers.push(["Cookie", inc.cookies]);
  if (inc.referrer) headers.push(["Referer", inc.referrer]);
  if (inc.userAgent) headers.push(["User-Agent", inc.userAgent]);
  let dir = settings.downloadDir, dirTouched = false, info: ProbeInfo | null = null;
  if (await invoke("is_media_url", { url: inc.url })) return mediaView(token, inc, settings, headers);
  if (await invoke("is_torrent_url", { url: inc.url, filename: inc.filename || null })) return torrentView(token, inc, settings, headers);

  const dirFor = (cat: string) => catDir(settings, cat);
  // Field layout per the UI refresh spec (§3): file identity, Address, file
  // details (size + resumability + connections), editable Category, Save to,
  // then ONE collapsed disclosure holding only Mirrors and SHA-256 (§4).
  // Every other field stays visible while it is collapsed.
  view.innerHTML = `
    <div class="d-head"><span id="c-tile" class="tile">${glyph("Other")}</span><div class="d-name"><input id="c-name" spellcheck="false" placeholder="Getting file details…"><div class="d-sub"><span class="st">${esc(host(inc.url))}</span></div></div></div>
    <div class="d-fields">
      <div class="f-row"><span class="f-k">Address</span><span class="f-v"><span class="url" title="${esc(inc.url)}">${esc(inc.url)}</span></span></div>
      <div class="f-row"><span class="f-k">Size</span><span class="f-v" id="c-size"><span class="spinner"></span><span class="muted">Checking…</span></span></div>
      <div class="f-row"><span class="f-k">Category</span><span class="f-v"><select id="c-cat">${Object.keys(CATS).map((c) => `<option>${c}</option>`).join("")}</select></span></div>
      <div class="f-row"><span class="f-k">Save to</span><span class="f-v"><span class="path" id="c-dir" title=""></span><button class="btn sm" id="c-browse">Change</button></span></div>
      <div class="adv"${settings.showAdvancedDownloadOptions ? "" : " hidden"}>
        <button type="button" class="adv-toggle" id="c-adv" aria-expanded="false" aria-controls="c-adv-body">
          ${icon("chevDown")}<span>Advanced options</span><span class="adv-hint">Mirrors and checksum</span>
        </button>
        <div class="adv-body" id="c-adv-body" hidden>
          <div class="f-row"><span class="f-k">Mirrors</span><span class="f-v"><input id="c-mirrors" spellcheck="false" title="Other addresses of the same file. The parts are shared between all of them, and a failing one is skipped." placeholder="Optional: other links to the same file"></span></div>
          <div class="f-row"><span class="f-k">SHA-256</span><span class="f-v"><input id="c-sum" spellcheck="false" placeholder="Optional: paste it to check the file"></span></div>
        </div>
      </div>
    </div>
    <div class="d-foot">
      <button class="btn" id="c-later">Download later</button>
      <span class="grow"></span>
      <button class="btn" id="c-cancel">Cancel</button>
      <button class="btn primary" id="c-start" disabled>Start download</button>
    </div>`;
  const setDir = (d: string) => { dir = d; $("c-dir").textContent = d; $("c-dir").title = d; };
  setDir(dir);
  $("c-start").focus();
  // Collapsed on every open; expanding and collapsing keeps whatever was
  // typed (the inputs stay in the DOM, only hidden) and never submits.
  $("c-adv").onclick = () => {
    const open = $("c-adv").getAttribute("aria-expanded") === "true";
    $("c-adv").setAttribute("aria-expanded", String(!open));
    $("c-adv-body").hidden = open;
  };

  try {
    info = await invoke("probe_url", { url: inc.url, headers });
    const suggested = /\.[a-z0-9]{2,5}$/i.test(inc.filename || "") ? inc.filename!.split(/[\\/]/).pop() : "";
    const name = suggested || info.filename;
    const category = suggested ? catOf(name, settings.categories) : info.category;
    $("c-name").value = name;
    $("c-cat").value = category;
    $("c-tile").innerHTML = glyph(category, name);
    setDir(suggested ? dirFor(category) : info.dir);
    $("c-size").innerHTML = `<b>${info.size != null ? bytes(info.size) : "Unknown size"}</b><span class="muted">${info.resumable ? `Resumable · up to ${settings.connections} connections` : "Can't resume · 1 connection"}</span>`;
    $("c-start").disabled = false;
  } catch (e) {
    $("c-name").value = inc.filename || "download";
    $("c-size").innerHTML = `<span class="err">Couldn't reach the file: ${esc(String(e))}</span>`;
  }
  styledSelect($("c-cat") as HTMLSelectElement);
  $("c-cat").onchange = () => { $("c-tile").innerHTML = glyph($("c-cat").value, $("c-name").value); if (!dirTouched) setDir(dirFor($("c-cat").value)); };
  $("c-browse").onclick = async () => { const d = await invoke("pick_folder", { start: dir }); if (d) { setDir(d); dirTouched = true; } };
  $("c-sum").addEventListener("input", () => $("c-sum").classList.remove("bad"));
  $("c-mirrors").addEventListener("input", () => $("c-mirrors").classList.remove("bad"));
  $("c-cancel").onclick = () => { invoke("forget_confirm", { token }); $("w-close").click(); };
  const add = async (start: boolean) => {
    const filename = $("c-name").value.trim();
    if (!filename) return;
    const sum = $("c-sum").value.trim().toLowerCase();
    if (sum && !/^[a-f0-9]{64}$/.test(sum)) { $("c-sum").classList.add("bad"); $("c-sum").title = "A SHA-256 is 64 letters and digits"; $("c-sum").focus(); return; }
    const mirrors = $("c-mirrors").value.split(/[\s,]+/).filter(Boolean);
    if (mirrors.some((m) => !/^https?:\/\/\S+$/i.test(m))) { $("c-mirrors").classList.add("bad"); $("c-mirrors").title = "Mirrors are http(s) links, separated by spaces or commas"; $("c-mirrors").focus(); return; }
    const id = await addDownload({ url: inc.url, filename, dir, headers, start, window: win?.label, checksum: sum || null, mirrors });
    if (id == null) return;
    invoke("forget_confirm", { token });
    if (!start) { $("w-close").click(); return; }
    history.replaceState(null, "", `?id=${id}`);
    progressView(id);
  };
  $("c-later").onclick = () => add(false);
  $("c-start").onclick = () => add(true);
  // Enter in a text field starts the download; Enter on the category
  // dropdown, the disclosure or any other button is that control's own action.
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !$("c-start").disabled && !(e.target as HTMLElement & HTMLInputElement).matches("button, select")) { e.preventDefault(); $("c-start").click(); } });
}

// ---------- New download from a video site (YouTube and others) ----------
// These go through yt-dlp: the page is probed for its qualities, and the
// chosen one becomes the download's format.
const safeName = (s: string) => s.replace(/[<>:"/\\|?*\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().replace(/[. ]+$/, "").slice(0, 150) || "video";
async function mediaView(token: number, inc: Incoming, settings: Settings, headers: Header[]) {
  let dir = settings.downloadDir, dirTouched = false, info: MediaInfo | null = null;
  const dirFor = (cat: string) => catDir(settings, cat);
  view.innerHTML = `
    <div class="d-head"><span id="c-tile" class="tile">${glyph("Video")}</span><div class="d-name"><input id="c-name" spellcheck="false" placeholder="Getting video details…"><div class="d-sub"><span class="st">${esc(host(inc.url))}</span></div></div></div>
    <div class="d-fields">
      <div class="f-row"><span class="f-k">Address</span><span class="f-v"><span class="url" title="${esc(inc.url)}">${esc(inc.url)}</span></span></div>
      <div class="f-row"><span class="f-k">Quality</span><span class="f-v" id="c-q"><span class="spinner"></span><span class="muted" id="c-status">Getting video details…</span></span></div>
      <div class="f-row"><span class="f-k">Save to</span><span class="f-v"><span class="path" id="c-dir" title=""></span><button class="btn sm" id="c-browse">Change</button></span></div>
    </div>
    <div class="d-foot">
      <button class="btn" id="c-later" disabled>Download later</button>
      <span class="grow"></span>
      <button class="btn" id="c-cancel">Cancel</button>
      <button class="btn primary" id="c-start" disabled>Start download</button>
    </div>`;
  const setDir = (d: string) => { dir = d; $("c-dir").textContent = d; $("c-dir").title = d; };
  setDir(dirFor("Video"));
  // Say what is actually happening, with the seconds so far: fetching the
  // video tools the first time, otherwise waiting on the site.
  const site = host(inc.url).replace(/^www\./, "");
  const started = Date.now();
  const status = setInterval(async () => {
    const el = document.getElementById("c-status");
    if (!el) return;
    const note = await invoke("probe_note").catch(() => null);
    const s = Math.round((Date.now() - started) / 1000);
    el.textContent = note ? `${note.replace(" · ", "… ")}${note.includes("%") ? "" : "…"}`
      : s < 3 ? "Getting video details…" : `Asking ${site} about this video… ${s} s`;
  }, 500);
  const quality = (): Quality => info!.qualities[Number($("c-qs").value) || 0];
  const applyQuality = () => {
    const q = quality(), cat = q.ext === "mp4" || q.ext === "webm" ? "Video" : "Music";
    $("c-name").value = $("c-name").value.replace(/\.[a-z0-9]{2,4}$/i, "") + `.${q.ext}`;
    $("c-tile").innerHTML = glyph(cat, $("c-name").value);
    if (!dirTouched) setDir(dirFor(cat));
  };
  try {
    // The extension may have read the qualities from the page already: then
    // there is nothing to wait for.
    const known = inc.qualities?.length ? inc.qualities : null;
    info = known
      ? { title: (inc.filename || "video").replace(/\.[a-z0-9]{2,4}$/i, ""), site: "", duration: null, qualities: known }
      : await invoke("probe_media", { url: inc.url, headers });
    // A stream's own title is just its playlist's name ("index", "master"),
    // so use the page's title that came with it from the browser.
    const stream = /\.(m3u8|mpd)(?:$|[?#])/i.test(inc.url);
    const title = stream && inc.filename ? inc.filename.replace(/\.[a-z0-9]{2,4}$/i, "") : info.title;
    $("c-name").value = `${safeName(title)}.${info.qualities[0].ext}`;
    $("c-q").innerHTML = `<select id="c-qs">${info.qualities.map((q, i) => `<option value="${i}">${esc(q.label)}${q.size ? ` · ${bytes(q.size)}` : ""}</option>`).join("")}</select>`;
    // Default to the best quality up to 1080p: 4K files are huge, and
    // they're one click away.
    const preferred = known && inc.pick != null ? inc.pick : info.qualities.findIndex((q) => /^\d+p/.test(q.label) && parseInt(q.label) <= 1080 && !/HDR/.test(q.label));
    $("c-qs").value = String(Math.max(0, preferred));
    $("c-qs").onchange = applyQuality;
    styledSelect($("c-qs") as HTMLSelectElement);
    applyQuality();
    $("c-start").disabled = $("c-later").disabled = false;
    $("c-start").focus();
  } catch (e) {
    $("c-name").value = "";
    $("c-q").innerHTML = `<span class="err">${esc(String(e))}</span>`;
  } finally {
    clearInterval(status);
  }
  $("c-browse").onclick = async () => { const d = await invoke("pick_folder", { start: dir }); if (d) { setDir(d); dirTouched = true; } };
  $("c-cancel").onclick = () => { invoke("forget_confirm", { token }); $("w-close").click(); };
  const add = async (start: boolean) => {
    const filename = safeName($("c-name").value);
    if (!filename || !info) return;
    const q = quality();
    const id = await addDownload({ url: inc.url, filename, dir, headers, start, window: win?.label, format: q.format, size: q.size ?? null });
    if (id == null) return;
    invoke("forget_confirm", { token });
    if (!start) { $("w-close").click(); return; }
    history.replaceState(null, "", `?id=${id}`);
    progressView(id);
  };
  $("c-later").onclick = () => add(false);
  $("c-start").onclick = () => add(true);
  // Enter in a text field starts the download; Enter on the category
  // dropdown, the disclosure or any other button is that control's own action.
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !$("c-start").disabled && !(e.target as HTMLElement & HTMLInputElement).matches("button, select")) { e.preventDefault(); $("c-start").click(); } });
}

// ---------- New download from a torrent or magnet link ----------
// The torrent is read for its files; the user picks which to download.
async function torrentView(token: number, inc: Incoming, settings: Settings, headers: Header[]) {
  let dir = settings.downloadDir, info: TorrentInfo | null = null;
  const magnet = inc.url.startsWith("magnet:");
  // The magnet's own facts, parsed client-side on arrival (spec §3.3): the
  // dn display name, the btih hash and the tracker count are all IN the
  // link, so the window answers "what was I trying to download?" before
  // any peer is found. The query is split by hand, not URLSearchParams —
  // a "+" in a dn is a plus, not a space — and a malformed percent escape
  // just drops the fact, never the window. A magnet's dn is untrusted
  // text: it only ever rides .value/.title, never an HTML interpolation.
  const magnetFacts = (() => {
    if (!magnet) return null;
    const q = inc.url.slice(inc.url.indexOf("?") + 1);
    const vals = (k: string) => q.split("&").filter((p) => p.startsWith(k + "=")).map((p) => p.slice(k.length + 1));
    const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return ""; } };
    const hash = (vals("xt").map((v) => /^urn:btih:/i.exec(v) ? v.slice(9) : "").find(Boolean) || "").slice(0, 8);
    return { dn: dec(vals("dn")[0] || ""), hash, trackers: vals("tr").length };
  })();
  // The sub-line beside the name: the link's own identity, true from the
  // first paint and after the metadata lands alike.
  const sub = magnet
    ? `Magnet link${magnetFacts!.hash ? ` · ${esc(magnetFacts!.hash)}` : ""}${magnetFacts!.trackers ? ` · ${magnetFacts!.trackers} tracker${magnetFacts!.trackers === 1 ? "" : "s"}` : ""}`
    : "Torrent";
  view.innerHTML = `
    <div class="d-head"><span class="tile">${glyph("Compressed")}</span><div class="d-name"><input id="c-name" spellcheck="false" placeholder="${magnet ? "Untitled magnet" : "Reading the torrent…"}" readonly><div class="d-sub"><span class="st">${sub}</span></div></div></div>
    <div class="t-files" id="t-files"><div class="t-wait"><span class="spinner"></span><span class="muted" id="t-wait-text">${magnet ? "Finding peers who share it. This can take a few seconds." : "Reading the file list…"}</span></div></div>
    <div class="d-fields">
      <div class="f-row"><span class="f-k">Selected</span><span class="f-v" id="t-sel"><span class="muted">Resolving…</span></span></div>
      <div class="f-row"><span class="f-k">Save to</span><span class="f-v"><span class="path" id="c-dir" title=""></span><button class="btn sm" id="c-browse">Change</button></span></div>
    </div>
    <div class="d-foot">
      <button class="btn" id="c-later" disabled>Download later</button>
      <span class="grow"></span>
      <button class="btn" id="c-cancel">Cancel</button>
      <button class="btn primary probing" id="c-start" disabled>Start download</button>
    </div>`;
  if (magnetFacts?.dn) { $("c-name").value = magnetFacts.dn; $("c-name").title = magnetFacts.dn; }
  // The wait line's seconds-so-far counter (mediaView's pattern, spec §3.1):
  // a liveness cue that depends on no animation setting.
  const started = Date.now();
  const tick = setInterval(() => {
    const el = document.getElementById("t-wait-text");
    if (!el) return;
    const s = Math.round((Date.now() - started) / 1000);
    el.textContent = magnet
      ? s < 3 ? "Finding peers who share it. This can take a few seconds." : `Finding peers who share it… ${s} s`
      : s < 3 ? "Reading the file list…" : `Reading the file list… ${s} s`;
  }, 500);
  const setDir = (d: string) => { dir = d; $("c-dir").textContent = d; $("c-dir").title = d; };
  setDir(dir);
  const chosen = (): number[] => [...view.querySelectorAll<HTMLInputElement>(".t-file input[data-i]:checked")].map((c) => Number(c.dataset.i));
  const update = () => {
    const sel = chosen(), size = sel.reduce((a, i) => a + info!.files[i].size, 0);
    $("t-sel").textContent = `${sel.length} of ${info!.files.length} file${info!.files.length === 1 ? "" : "s"} · ${bytes(size)}`;
    $("c-start").disabled = $("c-later").disabled = sel.length === 0;
    const all = $("t-all"); if (all) all.checked = sel.length === info!.files.length;
  };
  try {
    info = await invoke("probe_torrent", { url: inc.url, headers });
    $("c-name").value = info.name;
    $("c-name").title = info.name;
    const many = info.files.length > 1;
    $("t-files").innerHTML = (many ? `<label class="t-file t-allrow"><input type="checkbox" id="t-all" checked><span>All files</span><span class="muted">${bytes(info.size)}</span></label>` : "") +
      info.files.map((f, i) => `<label class="t-file"><input type="checkbox" data-i="${i}" checked><span title="${esc(f.path)}">${esc(f.path)}</span><span class="muted">${bytes(f.size)}</span></label>`).join("");
    $("t-files").addEventListener("change", (e) => {
      if ((e.target as HTMLElement & HTMLInputElement).id === "t-all") view.querySelectorAll<HTMLInputElement>(".t-file input[data-i]").forEach((c) => (c.checked = (e.target as HTMLElement & HTMLInputElement).checked));
      update();
    });
    update();
    $("c-start").focus();
  } catch (e) {
    $("t-files").innerHTML = `<div class="t-wait"><span class="err">${esc(String(e))}</span></div>`;
  } finally {
    // The probe is over either way: the counter stops, the sweep stops, the
    // button settles — solid green and enabled when files came back, the
    // plain disabled state when they didn't (spec §3.2).
    clearInterval(tick);
    $("c-start").classList.remove("probing");
  }
  $("c-browse").onclick = async () => { const d = await invoke("pick_folder", { start: dir }); if (d) setDir(d); };
  $("c-cancel").onclick = () => { invoke("forget_confirm", { token }); $("w-close").click(); };
  const add = async (start: boolean) => {
    if (!info) return;
    const sel = chosen();
    if (!sel.length) return;
    const files = sel.length === info.files.length ? [] : sel;
    const size = sel.reduce((a, i) => a + info!.files[i].size, 0);
    // The torrent group manager (spec §6): the manifest rides with the
    // add — one entry per file with its wanted flag, so the download's
    // files modal has the whole group to work over.
    const manifest = info.files.map((f, i) => ({ path: f.path, size: f.size, wanted: files.length === 0 || files.includes(i) }));
    const id = await addDownload({ url: inc.url, filename: info.name, dir, headers, start, window: win?.label, size, torrentFiles: files, torrentFileInfo: manifest });
    if (id == null) return;
    invoke("forget_confirm", { token });
    if (!start) { $("w-close").click(); return; }
    history.replaceState(null, "", `?id=${id}`);
    progressView(id);
  };
  $("c-later").onclick = () => add(false);
  $("c-start").onclick = () => add(true);
}

// ---------- progress / complete ----------
let current: Item | null = null, details = false, armedTimer = 0, unlisten: (() => void) | null = null;
async function progressView(id: number) {
  current = await invoke("get_item", { id });
  render();
  unlisten?.();
  unlisten = await listen("downloads", (e) => {
    const it = e.payload.find((i) => i.id === id);
    if (!it) { $("w-close").click(); return; }
    current = it;
    render();
  });
}

let layout = "";
function render() {
  const it = current;
  if (!it) return;
  const cat = it.category || catOf(it.filename);
  const pct = it.size ? Math.min(100, (it.downloaded / it.size) * 100) : it.status === "completed" ? 100 : 0;
  const eta = it.speed > 0 && it.size ? (it.size - it.downloaded) / it.speed : Infinity;

  // One card for every state; only the status line, bar colour, stats and
  // buttons change, so finishing a download feels like the same window.
  const state = it.status === "completed" ? "done" : it.status === "error" ? "error" : it.status === "downloading" ? "run" : "paused";
  const paused = state === "paused";
  const torrent = Array.isArray(it.torrentFiles);
  const media = !!it.format || torrent;
  // UX-POLISH-SPEC §6.3: ONE Details disclosure for the technical metadata —
  // Location, resume support, the Address, and the connection/part table —
  // across standard, video and torrent downloads alike, collapsed by
  // default so the primary progress view stays focused. The underlying
  // values are never removed: the kv keeps rendering every tick while the
  // wrapper is hidden, so reopening shows the live truth.
  const showDetails = details;
  const connTable = !media && (state === "run" || state === "paused");
  // The queued flag rides the key too: it shares the paused card, and the
  // Resume control differs between a genuine pause (amber) and a waiting
  // queue member (the standing green primary).
  const key = `${state}:${showDetails}:${connTable}:${it.status === "queued"}`;
  if (layout !== key) {
    layout = key;
    const buttons = {
      run: `<button class="btn" data-a="cancel">Cancel</button><button class="btn" data-a="pause">${icon("pause")}Pause</button>`,
      // §6.1: a genuine pause answers in the paused state's own amber
      // language with a play glyph — never the green primary action while
      // the bar and status say Paused. A queued card keeps its standing
      // green Resume (the bar and status there say Waiting in queue).
      paused: `<button class="btn" data-a="cancel">Cancel</button>${it.status === "queued" ? `<button class="btn primary" data-a="resume">Resume</button>` : `<button class="btn resume" data-a="resume">${icon("play")}Resume</button>`}`,
      done: `<button class="btn" data-a="folder">Show in folder</button><button class="btn" data-a="close">Close</button><button class="btn primary" data-a="open">Open</button>`,
      error: `<button class="btn" data-a="close">Close</button><button class="btn primary" data-a="resume">Retry</button>`,
    }[state];
    view.innerHTML = `
      <div class="d-head"><span class="tile">${glyph(cat, it.filename)}</span><div class="d-name"><b title="${esc(it.filename)}">${esc(it.filename)}</b><div class="d-sub" id="p-sub"></div></div></div>
      <div class="p-top"><span id="p-left"></span><span class="p-pct" id="p-pct"></span></div>
      <div class="segbar" id="p-bar"></div>
      <div class="p-meta" id="p-right"></div>
      <div class="pdet" id="p-details"${showDetails ? "" : " hidden"}>
        <div class="kv" id="p-kv"></div>
        ${showDetails && connTable ? `<div class="conn"><div class="cscroll"><table class="ctable"><thead><tr><th>Part</th><th>Size</th><th>Received</th><th>Status</th></tr></thead><tbody id="p-rows"></tbody></table></div></div>` : ""}
      </div>
      <div class="d-foot">
        <button class="ghost-btn" data-a="details" aria-expanded="${showDetails}" aria-controls="p-details">${icon(showDetails ? "chevUp" : "chevDown")}${showDetails ? "Hide details" : "Show details"}</button>
        <span class="grow"></span>${buttons}
      </div>`;
  }

  const dir = it.path.replace(/[\\/][^\\/]*$/, "");
  // Every byte is in but the file is still being put together or checked.
  const finishing = state === "run" && !!it.size && it.downloaded >= it.size;
  const status = {
    run: [it.note || (finishing ? "Finishing…" : media ? (it.downloaded ? "Downloading" : "Starting…") : it.connections ? "Downloading" : "Connecting…"), "var(--accent)"],
    // §6.1: the paused state speaks amber everywhere — the bar, the status
    // word, the Resume control. A QUEUED member of the paused card is a
    // waiting state, not a pause: its bar already reads the neutral grey
    // (the `queued` class), so its status word reads the same neutral voice
    // while its control stays the green Start-the-queue action.
    paused: [it.status === "queued" ? "Waiting in queue" : "Paused", it.status === "queued" ? "var(--muted)" : "var(--amber)"],
    done: ["Completed", "var(--green)"],
    error: [it.error || "Failed", "var(--red)"],
  }[state];
  setTitle(state === "done" ? "Download complete" : state === "error" ? "Download failed" : `${Math.floor(pct)}% · ${it.filename}`);
  // §6.1: the status word carries its state's semantic colour (downloading
  // green, paused amber, done green, failed red), so the status text, the
  // bar and the primary control all speak the same state.
  $("p-sub").innerHTML = `<span class="st ${state === "error" ? "err" : ""}" style="color:${status[1]}" title="${esc(status[0])}">${esc(status[0])}</span><span class="from">from ${esc(host(it.url))}</span>`;
  $("p-pct").textContent = it.size || state === "done" ? `${Math.floor(pct)}%` : "";
  // Still preparing (fetching the video tools): no numbers to show yet.
  const preparing = state === "run" && !!it.note && !it.downloaded;
  $("p-left").textContent = preparing ? "" : state === "done" ? bytes(it.size) : it.size ? `${bytes(it.downloaded)} of ${bytes(it.size)}` : bytes(it.downloaded);
  const conns = it.connections ? `${it.connections} connection${it.connections === 1 ? "" : "s"}` : "";
  // §6.4: the live metadata reads as distinct inline groups with a
  // deliberate gap — speed first, remaining time second, connection count
  // third — never one string padded with repeated spaces.
  const metaGroups = state === "run" && !finishing && !preparing ? [speed(it.speed), `${dur(eta)} left`, conns].filter(Boolean)
    : state === "done" ? [`Finished ${whenFull(it.completedAt)}`] : [];
  $("p-right").innerHTML = metaGroups.map((g) => `<span>${esc(g)}</span>`).join("");
  const bar = $("p-bar");
  // `queued` rides along `paused` (the window's state machine has no queued
  // card): download.css gives it the neutral waiting treatment the spec's
  // state table asks for, instead of paused amber.
  const indet = !it.size && state === "run";
  bar.className = ["segbar", state, it.status === "queued" ? "queued" : "", indet ? "indet" : ""].filter(Boolean).join(" ");
  // The traveling band and a real fill never share an element: the width
  // transition would animate 30% → 1%, painting wider than real progress
  // for its whole run. Rebuild the fill on the indeterminate flip so the
  // first known-size paint reads the real percent, never a band's shadow
  // (spec §3.4).
  if ((bar.dataset.indet === "1") !== indet) { bar.dataset.indet = indet ? "1" : ""; bar.innerHTML = ""; }
  segBar(bar, null, undefined, pct);
  const row = (k: string, v: string, cls = "") => `<span class="k">${k}</span><span class="v"><span class="${cls}" title="${esc(v)}">${esc(v)}</span></span>`;
  const kv = row("Location", dir, "path") +
    (state === "done" ? "" : torrent ? row("Files", it.torrentFileInfo?.length ? (it.torrentFileInfo.filter((f) => f.wanted).length === it.torrentFileInfo.length ? `${it.torrentFileInfo.length} files` : `${it.torrentFileInfo.filter((f) => f.wanted).length} of ${it.torrentFileInfo.length} files`) : (it.torrentFiles!.length ? `${it.torrentFiles!.length} selected` : "All")) : media ? row("Quality", qualityLabel(it.format)) : row("Resume", it.resumable ? "Supported" : "Not supported by this server")) +
    row("Address", it.url);
  if ($("p-kv").innerHTML !== kv) $("p-kv").innerHTML = kv;

  if (showDetails && connTable) {
    const segs = (it.segments || []).filter(([s, , e]) => e > s);
    $("p-rows").innerHTML = segs.map(([s, p, e], n) => {
      const done = p >= e;
      return `<tr class="${done ? "done" : ""}"><td>${n + 1}</td><td>${bytes(e - s)}</td><td>${Math.floor(((p - s) / Math.max(1, e - s)) * 100)}%</td><td>${done ? "Done" : paused ? "Paused" : "Receiving"}</td></tr>`;
    }).join("") || `<tr><td colspan="4" class="muted">Parts appear once the download starts.</td></tr>`;
  }
}

function qualityLabel(format: string | null) {
  const h = /height=(\d+)/.exec(format || "");
  return h ? `${h[1]}p` : /^ba/.test(format || "") ? "Audio only" : /^hls/.test(format || "") ? "Chosen in the browser" : "Best available";
}

view.addEventListener("click", async (e) => {
  const b = (e.target as HTMLElement & HTMLInputElement).closest<HTMLElement>("[data-a]");
  if (!b || !current) return;
  const id = current.id;
  switch (b.dataset.a) {
    case "details": details = !details; render(); break;
    case "pause": invoke("pause", { ids: [id] }); break;
    case "resume": layout = ""; invoke("resume", { ids: [id] }); break;
    case "open": invoke("open_file", { id }); $("w-close").click(); break;
    case "folder": invoke("open_folder", { id }); break;
    case "close": $("w-close").click(); break;
    case "cancel":
      // Ask twice instead of a second dialog: the button arms for 3 s.
      if (!b.classList.contains("armed")) {
        b.classList.add("armed"); b.textContent = "Cancel download?";
        clearTimeout(armedTimer);
        armedTimer = window.setTimeout(() => { b.classList.remove("armed"); b.textContent = "Cancel"; }, 3000);
      } else {
        await invoke("remove", { ids: [id], deleteFiles: false });
        $("w-close").click();
      }
      break;
  }
});

// Theme and typeface: the saved choice, and any change made in Settings while
// open (the main window previews live; an open download window follows on save).
invoke("get_state").then((s) => { window.setTheme(s.settings.theme); applyFontFamily(s.settings.fontFamily); }).catch(() => {});
listen("settings", (e) => { window.setTheme(e.payload.theme); applyFontFamily(e.payload.fontFamily); });

if (params.has("confirm")) confirmView(Number(params.get("confirm")));
else if (params.has("id")) progressView(Number(params.get("id")));
