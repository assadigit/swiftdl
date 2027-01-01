// Preview backend: only active when the page is opened in a normal browser
// (no Tauri). Simulates downloads, including per-connection segments and
// dynamic splitting, so the UI can be developed without building Rust.
// In the real app this file does nothing.
import type { Item, Settings, Status, Commands } from "./api";
import { catOf, catDir, defaultCategories, defaultFileTypeGroups } from "./util";

declare global { interface Window { __video?: unknown } }

(() => {
  if (window.__TAURI__) return;
  // ?video: the launch film drives this page frame by frame (video/launch.html),
  // so nothing runs on timers and answers come back at once.
  const VIDEO = location.search.includes("video");

  const MB = 1024 * 1024, GB = 1024 * MB;
  const now = Date.now();
  let nextId = 1;
  let settings: Settings = {
    downloadDir: "C:\\Users\\you\\Downloads", connections: 8, maxConcurrent: 1, queues: {}, speedLimitKib: 0,
    sortIntoCategories: true, categories: defaultCategories(), fileTypeGroups: defaultFileTypeGroups(), fileTypesRev: 0, takeOverDownloads: true, askBeforeDownload: true, notifyOnComplete: true, notifySounds: true, confirmClearCompleted: false, showAdvancedDownloadOptions: false,
    offerExtension: true, onboardingDismissed: false, showProgressWindow: true, closeToTray: true, theme: "system", fontFamily: "inter", seedUntil: "stop", whenDone: "nothing", startAt: 0, dailyStart: "", dailyEnd: "", manualHold: false, shutdownEnabled: false, shutdownAt: 0, proxy: "", bindAddress: "", watchClipboard: false, runAtStartup: true, extractArchives: false, debridProvider: "realdebrid", debridToken: "", uiScale: 100, videoDefault: "ask", videoSubtitles: "", videoSponsorblock: "off", videoEmbedInfo: true, apiEnabled: false, apiPort: 6800, apiSecret: "", apiLan: false, autoCheckUpdates: true, updateIntervalHours: 12, skippedUpdateVersion: "",
  };
  if (VIDEO) Object.assign(settings, { downloadDir: "C:\\Users\\Harsh\\Downloads", onboardingDismissed: true });
  // UX-POLISH-SPEC §10 QA knob: ?adv=1 boots with the advanced-options
  // preference ON, so both New download entry points can be captured in
  // their on state (a browser page cannot share the Settings dialog's
  // saved state across contexts; the real persistence path is the Rust
  // settings round-trip test plus the Settings → General wiring).
  if (location.search.includes("adv=1")) settings.showAdvancedDownloadOptions = true;
  // Toolbar-refinement Session 06: the when-done mirror's gate + QA
  // instrumentation. reviewOpen mirrors the designed g.when_done_review
  // (one gate at a time; every resolution closes it); window.__afterFires
  // records each fired kind so the runtime QA can assert a fire happened
  // — and, in the no-repeat case, that one did NOT. Preview tooling only:
  // the array and the reset it witnesses mirror the Rust manager's
  // designed one-shot course (mem::replace(when_done, "nothing")), never
  // anything the product itself runs.
  let reviewOpen = false;
  (window as unknown as { __afterFires: string[] }).__afterFires = [];
  // Toolbar-refinement Session 07: the open-folder mirror's QA
  // instrumentation. window.__folderOpens records each command's resolved
  // target so the runtime QA can assert the CONFIGURED default download
  // directory opened (never an item's parent). Preview tooling only: the
  // real backend's open_default_folder hands the resolved path to the
  // opener plugin; a browser preview has no file manager, so nothing
  // fakes one.
  (window as unknown as { __folderOpens: string[] }).__folderOpens = [];
  // A stand-in QR code: a grid with a few dark squares.
  const phoneReady = () => ({ state: "ready" as const, url: `http://192.168.1.20:${settings.apiPort}/#s=${settings.apiSecret}`,
    qr: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21"><rect width="21" height="21" fill="#fff"/><path fill="#000" d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0zM9 9h3v3H9zM15 15h2v2h-2z"/></svg>` });
  const catFor = (name: string) => catOf(name, settings.categories);
  const dirFor = (cat: string) => catDir(settings, cat);

  // Each simulated download keeps a list of segments {pos, end} like the engine.
  interface Seg { start: number; pos: number; end: number; rate: number }
  const sims = new Map<number, Seg[]>();
  // Session 8 (DOWNLOAD-LATER-BASKET-SPEC §2): the expedite set — an
  // explicit Start download under the manual hold may claim a start slot
  // (mirroring the Rust manager's Inner.expedite).
  const expedite = new Set<number>();
  function makeSegs(size: number, n: number, doneFrac = 0): Seg[] {
    const chunk = size / n, segs: Seg[] = [];
    for (let i = 0; i < n; i++) {
      const start = Math.floor(i * chunk), end = i === n - 1 ? size : Math.floor((i + 1) * chunk);
      segs.push({ start, pos: Math.floor(start + (end - start) * doneFrac * (0.6 + Math.random() * 0.8)), end, rate: 0.6 + Math.random() * 0.8 });
      segs[i].pos = Math.min(segs[i].pos, end);
    }
    return segs;
  }
  function item(filename: string, size: number, status: Status, ago: number, extra: Partial<Item> & { frac?: number } = {}): Item {
    const category = catFor(filename);
    const { frac = 0, ...rest } = extra;
    const it: Item = {
      id: nextId++, url: `https://downloads.example.com/files/${encodeURIComponent(filename)}`, filename,
      path: `${dirFor(category)}\\${filename}`, size, downloaded: status === "completed" ? size : 0, status, error: null, category, queue: "",
      addedAt: now - ago * 60000, completedAt: status === "completed" ? now - ago * 60000 + 90000 : null,
      resumable: true, headers: [], remaining: [], segments: [], speed: 0, connections: 0, format: null, torrentFiles: null, note: null, pauseOrigin: "user", ...rest,
    };
    if (status !== "completed" && size) sims.set(it.id, makeSegs(size, settings.connections, frac));
    sync(it);
    return it;
  }
  function sync(it: Item) {
    const segs = sims.get(it.id);
    if (!segs) return;
    it.remaining = segs.filter((s) => s.pos < s.end).map((s): [number, number] => [s.pos, s.end]);
    it.segments = segs.map((s): [number, number, number] => [s.start, s.pos, s.end]).sort((a, b) => a[0] - b[0]);
    it.downloaded = (it.size || 0) - it.remaining.reduce((a, [p, e]) => a + (e - p), 0);
  }

  const items = [
    item("ubuntu-26.04-desktop-amd64.iso", 6.1 * GB, "downloading", 3, { frac: 0.36 }),
    item("Big_Buck_Bunny_4K_60fps.mp4", 812 * MB, "downloading", 5, { frac: 0.18 }),
    item("blender-5.2-windows-x64.msi", 412 * MB, "queued", 6),
    item("lofi-sessions-vol3.flac", 286 * MB, "paused", 75, { frac: 0.34 }),
    item("dataset-images-2026.tar.gz", 3.4 * GB, "error", 180, { frac: 0.31, error: "Server returned 403 Forbidden (link may have expired)" }),
    item("Annual-Report-2026.pdf", 14.2 * MB, "completed", 40),
    item("wallpaper-pack-aurora.zip", 88 * MB, "completed", 1500),
    item("VSCodeUserSetup-x64-1.108.exe", 98 * MB, "completed", 1520),
    item("podcast-episode-212.mp3", 61 * MB, "completed", 4000),
  ];

  // ---------- the torrent group fixture (spec §11) ----------
  // Terra Nova S01: 10 episode files, 8 wanted (2 unchecked at add), a
  // non-natural manifest order, one High and one Low, cap 3 — and a
  // stepper that advances per-file progress THROUGH the tier-exclusive
  // window semantics (the pure rule the Rust side pins, mirrored for
  // the fixture only). The mock's set_torrent_files mirrors the real
  // command's validation; ?torrent=plain boots the inert all-Normal
  // variant (the v0.13.9 behavior proof).
  const EP = 350 * MB;
  function terraNova(plain: boolean): Item {
    const paths = [
      "Terra.Nova.S01E02.1080p.mkv", "Terra.Nova.S01E07.1080p.mkv", "Terra.Nova.S01E01.1080p.mkv",
      "Terra.Nova.S01E05.1080p.mkv", "Terra.Nova.S01E09.1080p.mkv", "Terra.Nova.S01E03.1080p.mkv",
      "Terra.Nova.S01E10.1080p.mkv", "Terra.Nova.S01E04.1080p.mkv", "Terra.Nova.S01E06.1080p.mkv",
      "Terra.Nova.S01E08.1080p.mkv",
    ];
    // 8 wanted: indexes 4 (E09) and 8 (E06) unchecked at add.
    const wanted = [true, true, true, true, false, true, true, true, false, true];
    const info = paths.map((p, i) => ({ path: p, size: EP, wanted: wanted[i] }));
    const it = item("Terra Nova S01", 10 * EP, "downloading", 4, {
      url: "magnet:?xt=urn:btih:terranova-s01-fixture",
      torrentFiles: [0, 1, 2, 3, 5, 6, 7, 9],
      torrentFileInfo: info,
      torrentFileOrder: plain ? null : [2, 0, 3, 7, 1, 6, 9, 5],
      torrentFilePriority: plain ? null : [0, 0, 1, 0, 0, 0, 0, 0, 0, 2],
      torrentParallel: plain ? null : 3,
      torrentFileProgress: new Array(10).fill(0),
      torrentSelected: [],
    });
    // The owner's fourth report's trap, seeded honestly: the two files
    // behind the picker's front hold static spillover bytes (landed once,
    // never growing — exactly the owner's live screenshot: three rows
    // with bytes, one row actually moving). The OLD p>0 rule lit all
    // three; the motion rule lights the mover alone.
    it.torrentFileProgress![1] = 4.2 * MB;
    it.torrentFileProgress![2] = 4.8 * MB;
    it.downloaded = 9 * MB;
    sims.delete(it.id);
    return it;
  }
  // The tier rank (spec §7.1's encoding trap): High first, Normal, Low
  // last — NOT the byte order (0 Normal / 1 High / 2 Low).
  const tierRank = (t: number) => (t === 1 ? 0 : t === 0 ? 1 : 2);
  // The mock's window(): the pure rule mirrored for the fixture (spec
  // §11). One tier's not-done files at a time, drag order within it,
  // done files pinned, cap limiting the active tier.
  function torrentWindow(it: Item): number[] {
    const manifest = it.torrentFileInfo || [];
    const order = it.torrentFileOrder?.length ? it.torrentFileOrder.filter((i) => manifest[i]?.wanted) : manifest.map((_, i) => i).filter((i) => manifest[i].wanted);
    const progress = it.torrentFileProgress || [];
    const done = (i: number) => progress[i] >= manifest[i].size;
    const prio = (i: number) => it.torrentFilePriority?.[i] ?? 0;
    const open = order.filter((i) => !done(i));
    const ranked = open.slice().sort((a, b) => tierRank(prio(a)) - tierRank(prio(b)));
    const best = ranked.length ? tierRank(prio(ranked[0])) : 0;
    const group = ranked.filter((i) => tierRank(prio(i)) === best);
    const cap = it.torrentParallel ?? group.length;
    const admitted = group.slice(0, Math.max(1, cap));
    const pinned = order.filter((i) => done(i));
    return [...pinned, ...admitted];
  }
  // The fixture's stepper: the admitted window's FIRST file advances, the
  // rest stand still — visibly tier by tier, file by file. One file at a
  // time mirrors the real engine's filename-sorted piece picker within
  // any selection (the owner's third report: all-admitted is not
  // all-downloading — a wide torrentSelected with one row moving).
  function stepTorrent(it: Item) {
    const manifest = it.torrentFileInfo!;
    const progress = it.torrentFileProgress!;
    const admitted = torrentWindow(it);
    it.torrentSelected = admitted;
    const order = it.torrentFileOrder?.length ? it.torrentFileOrder : manifest.map((_, i) => i);
    for (const i of order) {
      if (!admitted.includes(i) || progress[i] >= manifest[i].size) continue;
      progress[i] = Math.min(manifest[i].size, progress[i] + (1.4 + Math.random() * 0.8) * MB);
      break;
    }
    let got = 0;
    for (let i = 0; i < manifest.length; i++) if (manifest[i].wanted) got += progress[i];
    it.downloaded = got;
    it.speed = 2.4 * MB;
    it.connections = 9;
    // The seeds field rides the fixture too (the engine reports it on
    // live torrents; the modal's estimate line shows it beside the ETA).
    it.seeds = 14;
    if (manifest.every((f, i) => !f.wanted || progress[i] >= f.size)) {
      Object.assign(it, { status: "completed", completedAt: Date.now(), speed: 0, connections: 0 });
      it.seeds = null;
      it.torrentSelected = [];
    }
  }
  if (!VIDEO) {
    const t = new URLSearchParams(location.search).get("torrent");
    if (t === "group" || t === "plain" || t === "seed" || t === "scrambled") {
      const it = terraNova(t === "plain");
      // ?torrent=seed (the Session B QA knob): the fixture lands with the
      // High file at 100%, the admitted window mid-climb and one at 10% —
      // so a capture shows the striped downloading fill, the solid green
      // done fill and the 0% standing fills side by side, at honest widths
      // (the stepper's own per-file progress, only pre-advanced).
      if (t === "seed") {
        const EPn = EP;
        it.torrentFileProgress = [0.25 * EPn, 0, 1 * EPn, 0.55 * EPn, 0, 0, 0.10 * EPn, 0, 0, 0];
        let got = 0;
        for (let i = 0; i < it.torrentFileInfo!.length; i++) if (it.torrentFileInfo![i].wanted) got += it.torrentFileProgress[i];
        it.downloaded = got;
      }
      // ?torrent=scrambled (the sort lane's QA knob, §6.5): the engine
      // order is UNTOUCHED (identity — no order ever written) while the
      // manifest's NAMES arrive out of episode order, and the sizes vary
      // — so the modal's natural-filename default visibly re-orders the
      // rows, the descending and size sorts each have a measurable
      // effect, and a drag while sorted proves the engine-order math
      // against a known identity baseline.
      if (t === "scrambled") {
        const SIZES = [700, 350, 500, 150, 900, 250, 450, 400, 800, 300].map((m) => m * MB);
        it.torrentFileInfo = it.torrentFileInfo!.map((f, i) => ({ ...f, size: SIZES[i] }));
        it.torrentFileOrder = null;
        it.size = SIZES.reduce((a, s) => a + s, 0);
        it.torrentSelected = [];
      }
      items.unshift(it);
    }
  }

  // The Torrent UX Fixes lane (spec §3.4 QA): the creation-sequence trace.
  // A download is born queued with NO size yet (the HTTP response or the
  // magnet's metadata still on the way), goes downloading still unknown,
  // then the size lands at ~1% and climbs — every step emitting so the QA
  // lane can DOM-measure the fill width at each paint. The retired
  // full-width band used to read as 100% at the first of these steps (the
  // owner's flash). The step loop is frozen for the trace's lifetime: the
  // scripted events are the only movement, so the series is deterministic.
  const flashTrace = !VIDEO && new URLSearchParams(location.search).get("flash") === "trace";
  // UX-POLISH-SPEC §10: the ?media=prep knob's single frozen card — the
  // preparing state has no movement to simulate (the real note arrives
  // while the video tools fetch, before any transfer), so like flashTrace
  // the stepper stands down for the page's lifetime.
  const mediaPrep = !VIDEO && new URLSearchParams(location.search).get("media") === "prep";
  if (flashTrace) {
    items.length = 0;
    sims.clear();
    const it = item("ubuntu-27.04-beta-desktop-amd64.iso", 0, "queued", 0);
    it.url = "https://releases.example.com/27.04/ubuntu-27.04-beta-desktop-amd64.iso";
    it.path = `${dirFor(it.category)}\\ubuntu-27.04-beta-desktop-amd64.iso`;
    items.push(it);
    const step1 = () => emit("downloads", clone());
    setTimeout(() => { Object.assign(it, { status: "downloading", connections: 3 }); step1(); }, 700);
    setTimeout(() => { Object.assign(it, { size: 512 * MB, downloaded: MB, remaining: [[MB, 512 * MB]], segments: [[0, MB, 512 * MB]] }); step1(); }, 1500);
    setTimeout(() => { Object.assign(it, { downloaded: 26 * MB, remaining: [[26 * MB, 512 * MB]], segments: [[0, 26 * MB, 512 * MB]] }); step1(); }, 2300);
  }

  // UX-POLISH-SPEC §10 QA knob: ?media=item adds a yt-dlp video download in
  // progress — the per-download window's media card (the Quality row behind
  // the Details disclosure, no connection table) — and ?media=prep the
  // preparing state (the video tools still fetching: no bytes, no numbers,
  // the note carries the state). Mock-only preview instrumentation, like
  // the torrent/rows knobs above (named ?media — the ?video search string
  // is the launch film's own frame-by-frame mode flag).
  if (!VIDEO) {
    const v = new URLSearchParams(location.search).get("media");
    if (v === "item" || v === "prep") {
      // prep owns the page alone (the frozen card pattern, above)
      if (v === "prep") { items.length = 0; sims.clear(); }
      const it = item("Big Buck Bunny (2008) - Blender Open Movie.mp4", 412 * MB, "downloading", 2, { frac: v === "item" ? 0.42 : 0 });
      it.url = "https://www.youtube.com/watch?v=aqz-KE-bpKQ";
      it.format = "bv*[height=1080]+ba/v[height<=1080]+ba";
      it.category = "Video";
      it.connections = 0;
      if (v === "prep") { it.note = "Downloading the video tools…"; it.downloaded = 0; it.size = null; sims.delete(it.id); }
      items.unshift(it);
    }
  }

  // Toolbar-refinement Session 02: ?rows=filetypes swaps the list for the
  // file-type artwork coverage fixture — one row per artwork key (the 12
  // pack categories plus a no-extension name), spanning every row state, so
  // QA captures and the VLM gate can compare the rendered tiles against the
  // pack's file-type atlases. A ?queue=… knob given alongside still wins
  // (its own preview semantics are untouched).
  if (!VIDEO && new URLSearchParams(location.search).get("rows") === "filetypes") {
    items.length = 0;
    sims.clear();
    const add = (f: string, size: number, status: Status, ago: number, extra: Partial<Item> & { frac?: number } = {}) => { items.push(item(f, size, status, ago, extra)); };
    add("conference-keynote-2026.mp4", 1.9 * GB, "downloading", 3, { frac: 0.42 });
    add("podcast-episode-212.mp3", 61 * MB, "downloading", 5, { frac: 0.18 });
    add("brand-font-400.woff2", 4.2 * MB, "queued", 6);
    add("library-backup.sqlite", 812 * MB, "error", 12, { frac: 0.07, error: "Server returned 403 Forbidden (link may have expired)" });
    add("aurora-4k-photo.png", 18.4 * MB, "completed", 40);
    add("VSCodeUserSetup-x64-1.108.exe", 98 * MB, "completed", 150);
    add("wallpaper-pack-aurora.zip", 88 * MB, "completed", 1500);
    add("Annual-Report-2026.pdf", 14.2 * MB, "paused", 75, { frac: 0.5 });
    add("budget-2027.xlsx", 2.1 * MB, "completed", 2200);
    add("quarterly-review.pptx", 41 * MB, "queued", 90);
    add("release-notes.txt", 12 * 1024, "completed", 4000);
    add("server-access.log", 4.8 * MB, "completed", 4200);
    const dump = item("unnamed-dump", 500 * MB, "paused", 20, { frac: 0.2 });
    dump.pauseOrigin = "later";
    items.push(dump);
  }

  // v2.2 correction (Session 11): ?rows=populated swaps the list for the
  // approved concept's populated test state — one active video download and
  // one queued compressed archive — so QA captures and the VLM gate can
  // compare the list's hierarchy against the concept at matching states
  // (the video row's thumbnail tile, the archive artwork, the Downloading
  // and Waiting-in-queue statuses). Preview tooling only: nothing here
  // runs in the product, and the values are the concept's own sample.
  if (!VIDEO && new URLSearchParams(location.search).get("rows") === "populated") {
    items.length = 0;
    sims.clear();
    items.push(item("Nature Wonders 4K.mp4", 1.2 * GB, "downloading", 3, { frac: 0.62 }));
    items.push(item("Project Sources.zip", 45.7 * MB, "queued", 6));
  }

  // v2.2 correction (Session 11): ?noupdate=1 keeps the mock's automatic
  // update check quiet (settings only, the ?limit= pattern) so long evidence
  // captures show the list, not the updater's banner — a pre-existing app
  // surface with its own QA coverage. Preview tooling only.
  if (new URLSearchParams(location.search).get("noupdate") === "1") settings.autoCheckUpdates = false;

  // Toolbar glass icon pack (v5.0.0): ?theme=dark|light seeds the STORED
  // theme the way the real backend answers get_state, so the runtime QA
  // can drive a dark cold start exactly as the app runs one (boot's
  // setTheme takes the settings value, which otherwise overrode whatever
  // localStorage held). Settings-only, the ?limit=/?sched= pattern.
  const themeKnob = new URLSearchParams(location.search).get("theme");
  if (themeKnob === "dark" || themeKnob === "light") settings.theme = themeKnob;

  // Toolbar-refinement Session 03: ?winctrls=1 — the QA capture knob that
  // paints the native window controls into browser captures. In the real
  // app the shell always shows them (main.ts hides them only in a plain
  // browser, where no window can be minimized); this sandbox cannot run
  // the Tauri shell (PROGRESS: the built-UI capture path), so the gate's
  // captures carry the controls by un-hiding them after main.ts's browser
  // check settles. Visual only: the buttons stay no-ops without appWindow.
  if (new URLSearchParams(location.search).get("winctrls") === "1") {
    setTimeout(() => { const el = document.getElementById("win-ctrls"); if (el) el.hidden = false; }, 0);
  }

  // Session 2 (queue-control pack): ?queue=… previews the toolbar's states
  // for the QA captures, the way ?noext/?updateerr preview their cases —
  // paused (the manual hold on, its work settled), scheduled (a one-shot
  // start-at two hours out, nothing started), idle/empty (no items). The
  // default is the live preview (Running).
  if (!VIDEO) {
    const q = new URLSearchParams(location.search).get("queue");
    if (q === "paused") {
      settings.manualHold = true;
      items.filter((i) => i.status === "downloading").forEach((i) => { i.status = "paused"; i.pauseOrigin = "globalhold"; i.speed = 0; i.connections = 0; });
    } else if (q === "userpaused") {
      // Toolbar-refinement Session 04: the individually-paused preview —
      // every download the user parked themselves, NO global hold (the
      // manual-pause-immunity scenario's resting state: Resume queue has
      // nothing to release, Start queue has no waiting work). The
      // four-state indicator reads Paused — all eligible work is
      // intentionally paused — where the legacy aggregate word said Idle.
      items.filter((i) => ["downloading", "queued"].includes(i.status)).forEach((i) => { i.status = "paused"; i.pauseOrigin = "user"; i.speed = 0; i.connections = 0; });
    } else if (q === "failed") {
      // Toolbar-refinement Session 04: the failed-only preview — terminal
      // errors awaiting their review, nothing active, nothing eligible
      // waiting: the four-state indicator reads Idle (failed work is
      // terminal, not waiting; the rows and the review flow carry the
      // failures — the indicator never claims a transfer).
      items.length = 0;
      sims.clear();
      items.push(item("dataset-images-2026.tar.gz", 3.4 * GB, "error", 180, { frac: 0.31, error: "Server returned 403 Forbidden (link may have expired)" }));
      items.push(item("archive-org-scan-2026.zip", 1.1 * GB, "error", 65, { error: "Connection reset by peer after 3 retries" }));
    } else if (q === "scheduled") {
      settings.startAt = Date.now() + 2 * 3600 * 1000;
      items.filter((i) => i.status === "downloading").forEach((i) => { i.status = "queued"; i.speed = 0; i.connections = 0; });
    } else if (q === "idle") {
      items.length = 0;
      sims.clear();
    } else if (q === "later") {
      // Session 8: the owner's exact scenario — one download-later item,
      // nothing else; Start queue lights for the later basket.
      items.length = 0;
      sims.clear();
      const it = item("office-2027-pro-plus.iso", 4.6 * GB, "paused", 2);
      it.pauseOrigin = "later";
      items.push(it);
    } else if (q === "laterset") {
      // Session 11: the owner's sidebar example — a fuller later basket,
      // 24.2 GB across two postponed items with 200 MB already on disk,
      // so the Queue progress card reads exactly like the ask that named
      // it (Queue downloads 24.2 GB / Downloaded 200 MB / 0.8%). Session
      // 13 adds the Remaining row and the nav parenthetical the same
      // numbers make (Remaining 24.0 GB / "Download later (24.0 GB)").
      // Frozen like the later knob: the fixed preview carries no live
      // sim, so the captured numbers are byte-stable.
      items.length = 0;
      sims.clear();
      const mk = (filename: string, size: number, done: number) => {
        const it = item(filename, size, "paused", 2);
        it.pauseOrigin = "later";
        sims.delete(it.id);
        it.downloaded = done;
        it.remaining = [[done, size]];
        it.segments = [[0, done, size]];
        items.push(it);
      };
      mk("opensuse-tumbleweed-dvd-x86_64.iso", 18.2 * GB, 150 * MB);
      mk("stable-diffusion-models-pack.tar", 6.0 * GB, 50 * MB);
    } else if (q === "laterunk") {
      // Session 11: the honest-boundary preview — one later item with an
      // unknown size (a magnet awaiting its metadata): the card shows the
      // real Downloaded bytes but never invents a total or a percent
      // (Queue downloads —, Downloaded 0 B, Remaining —, the percent — on
      // the muted ramp, the bar flat) and the nav item carries
      // no parenthetical — the Session 13 rule reads the same basket.
      items.length = 0;
      sims.clear();
      const it = item("magnet-batch-2026.torrent", 0, "paused", 2);
      it.pauseOrigin = "later";
      items.push(it);
    } else if (q === "shutdown") {
      // Session 4: previews Settings → Queue with the scheduled shutdown
      // armed — the switch on and a moment 90 minutes out. Nothing fires
      // in the preview; only the staged settings shape is captured.
      settings.shutdownEnabled = true;
      settings.shutdownAt = Date.now() + 90 * 60000;
    } else if (q === "countdown") {
      // Session 5: previews the countdown warning the moment the schedule
      // fires — every download paused by the operation (pauseOrigin
      // "shutdown"), the deadline a full minute out. The dialog opens on
      // the boot-time shutdown-op event below; Cancel/Postpone answer
      // through the mocked commands.
      settings.shutdownEnabled = true;
      settings.shutdownAt = Date.now();
      items.filter((i) => ["downloading", "queued"].includes(i.status)).forEach((i) => { i.status = "paused"; i.pauseOrigin = "shutdown"; i.speed = 0; i.connections = 0; });
    } else if (q === "held") {
      // Session 5: previews the safely-held fault state — a transfer
      // failed to pause, so the power request was cancelled and the
      // warning switched to the error surface with Cancel as the way out.
      settings.shutdownEnabled = true;
      settings.shutdownAt = Date.now();
      items.filter((i) => i.status === "downloading").forEach((i) => { i.status = "paused"; i.pauseOrigin = "shutdown"; i.speed = 0; i.connections = 0; });
    } else if (q === "review") {
      // Session 5: previews the after-finish failure review gate — the
      // batch otherwise done (the running work completed), the failed
      // item listed, the parked action "shutdown".
      items.filter((i) => i.status === "downloading").forEach((i) => { i.status = "completed"; i.downloaded = i.size || 0; i.completedAt = Date.now(); sims.delete(i.id); });
      items.filter((i) => i.status === "queued").forEach((i) => { i.status = "completed"; i.downloaded = i.size || 0; i.completedAt = Date.now(); });
      settings.whenDone = "shutdown";
      reviewOpen = true; // the gate is open from boot in this fixture
    }
  }

  // Toolbar-refinement Session 06: ?after=off|shutdown|standby|close seeds
  // the BOOT settings payload (the restart-restored-value path, the ?limit/
  // ?sched pattern) so the square's three states and the honest close
  // reading render at first paint with no click path involved.
  // ?afterfire=clean|blocked|review|standby|close drives the when-done
  // course fixtures for the runtime QA: a tiny fast batch (~2-4 MB, done in
  // a few ticks) plus the armed selection, with the blocked/review kinds
  // adding the exact blockers the backend's when_done_state names.
  if (!VIDEO) {
    const aftKnob = new URLSearchParams(location.search).get("after");
    if (aftKnob === "shutdown" || aftKnob === "standby" || aftKnob === "close") settings.whenDone = aftKnob === "standby" ? "sleep" : aftKnob;
    const fire = new URLSearchParams(location.search).get("afterfire");
    if (fire) {
      items.length = 0;
      sims.clear();
      settings.whenDone = fire === "standby" ? "sleep" : fire === "close" ? "close" : "shutdown";
      items.push(item("tiny-drivers-pack.zip", 3 * MB, "downloading", 0));
      if (fire === "blocked") {
        // The paused/user blocker: when_done_state is NotComplete — the
        // action stays armed, nothing fires while it waits.
        const p = item("held-back-install.iso", 900 * MB, "paused", 5);
        p.pauseOrigin = "user";
        items.push(p);
      } else if (fire === "review") {
        // The failure: a terminal batch with an error parks the action at
        // the review gate (when_done stays armed while it is open).
        items.push(item("corrupted-archive.part1.rar", 700 * MB, "error", 5, { error: "Connection reset while transferring" }));
      } else if (fire === "clean" || fire === "shutdown") {
        // The no-repeat fixture: a SECOND tiny download sits queued behind
        // the first (maxConcurrent 1 keeps them sequential) — it completes
        // after the one-shot reset, and nothing may fire again.
        items.push(item("tiny-firmware-update.zip", 2 * MB, "queued", 0));
      }
    }
  }

  // Toolbar-refinement Session 05: ?limit=<kib> and ?sched=<kind> seed the
  // BOOT settings payload the way a real restart restores the persisted
  // store — the UI's restart half of the persistence proof (the Rust
  // store's own half is the backend's existing, tested behavior). The
  // settings ride the exact payload shapes the backend pushes, so both
  // surfaces (the Network card chip and the toolbar squares) must render
  // from them at first paint with no click path involved. ?limit=5120 →
  // 5.00 MB/s; ?sched=daily → a 22:00–06:00 nightly window (byte-stable
  // for captures); ?sched=startat → a start-at two hours out (the
  // ?queue=scheduled shape, settings only); ?sched=both → both together.
  if (!VIDEO) {
    const lim = new URLSearchParams(location.search).get("limit");
    if (lim && Number(lim) > 0) settings.speedLimitKib = Number(lim);
    const sched = new URLSearchParams(location.search).get("sched");
    if (sched === "daily") { settings.dailyStart = "22:00"; settings.dailyEnd = "06:00"; }
    else if (sched === "startat") settings.startAt = Date.now() + 2 * 3600 * 1000;
    else if (sched === "both") { settings.startAt = Date.now() + 2 * 3600 * 1000; settings.dailyStart = "22:00"; settings.dailyEnd = "06:00"; }
    // Toolbar-refinement Session 07: ?folder=unset seeds the guarded
    // empty-dir state — the honest rendering of a hand-edited
    // settings.json whose download folder was never filled (the backend's
    // startup fill normally guarantees a value). Settings-only, the
    // ?limit=/?sched= pattern: the surfaces render it, the command's own
    // guard answers a click with the honest error.
    if (new URLSearchParams(location.search).get("folder") === "unset") settings.downloadDir = "";
  }

  type Listener = (e: { payload: unknown }) => void;
  const listeners: Record<string, Listener[]> = {};
  const emit = (ev: string, payload: unknown) => (listeners[ev] || []).forEach((cb) => cb({ payload }));
  const clone = (): Item[] => JSON.parse(JSON.stringify(items));

  function schedule() {
    const d = new Date();
    const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    const { dailyStart: start, dailyEnd: end } = settings;
    const outside = start && end && start !== end && (start < end ? time < start || time >= end : time < start && time >= end);
    if (settings.startAt > Date.now() || outside) return;
    // Session 8 (spec §2): the manual hold gates every start except an
    // expedited one (an explicit Start download under the hold) — like
    // the Rust scheduler's expedite budget.
    const held = settings.manualHold;
    let running = items.filter((i) => i.status === "downloading").length;
    const active: Record<string, number> = {};
    items.filter((i) => i.status === "downloading").forEach((i) => { active[i.queue] = (active[i.queue] || 0) + 1; });
    for (const it of items) {
      if (running >= settings.maxConcurrent) break;
      if (held && !expedite.has(it.id)) continue;
      const limit = settings.queues[it.queue] || settings.maxConcurrent;
      if (it.status === "queued" && (active[it.queue] || 0) < limit) { it.status = "downloading"; expedite.delete(it.id); active[it.queue] = (active[it.queue] || 0) + 1; running++; }
    }
  }

  // Toolbar-refinement Session 06: the when-done course's preview mirror
  // of the Rust manager's finish() block — run ONLY when a download
  // actually completed this tick ("a completion just happened" is the
  // backend's own call-site precondition; an empty startup never fires).
  // The pure states mirror manager.rs when_done_state() exactly:
  // NotComplete (anything queued/paused/downloading — a paused download
  // blocks the action outright) leaves the selection armed and does
  // nothing; Review (a terminal batch with failures) opens the failure
  // review gate once, the selection staying armed while it is open;
  // Fire consumes the ONE-SHOT selection back to "nothing" exactly like
  // the backend's std::mem::replace and pushes the settings payload the
  // square re-renders from. NOTHING here powers off or quits anything:
  // the OS call (power.rs) and the app exit are the backend's half, they
  // cannot exist inside a browser preview and are never faked — the
  // preview records the fired kind for the QA (window.__afterFires) and
  // the honest reset the UI must show.
  function whenDoneStep(completedNow: boolean) {
    if (!completedNow || reviewOpen || settings.whenDone === "nothing") return;
    const blocked = items.some((i) => ["queued", "paused", "downloading"].includes(i.status));
    if (blocked) return; // NotComplete — the action stays armed, nothing fires
    if (items.some((i) => i.status === "error")) {
      reviewOpen = true;
      emit("when-done-review", { kind: settings.whenDone });
      return;
    }
    const fired = settings.whenDone; // Fire — the one-shot reset
    settings.whenDone = "nothing";
    (window as unknown as { __afterFires: string[] }).__afterFires.push(fired);
    emit("settings", { ...settings });
  }

  function step() {
    if (flashTrace || mediaPrep) return; // a scripted/frozen page owns the step loop
    const limit = settings.speedLimitKib * 1024;
    const active = items.filter((i) => i.status === "downloading");
    let completedNow = false;
    for (const it of items) {
      if (it.status !== "downloading") { it.speed = 0; it.connections = 0; continue; }
      if (it.torrentFileInfo) { stepTorrent(it); continue; }
      const segs = sims.get(it.id) || (sims.set(it.id, makeSegs(it.size || 0, settings.connections)), sims.get(it.id)!);
      let perConn = (1.1 + Math.random() * 0.6) * MB; // like a server capping each connection
      // Toolbar-refinement Session 05 (the VLM round-1 find): the per-
      // connection model could overshoot the shared cap a few percent (the
      // rate multipliers 0.6–1.4 average above 1.0), so the Network card's
      // number read 5.03–5.26 MB/s against its own "≤ 5.00 MB/s" chip. The
      // Rust engine caps the aggregate authoritatively; the preview now
      // mirrors that honestly — the per-connection allowance also fits the
      // item's fair share of the cap across the tick's live segments, so
      // bytes, positions and the displayed speed can never contradict the
      // chip the way the real engine never would.
      if (limit) {
        const rateSum = segs.reduce((a, s) => a + (s.pos < s.end ? s.rate : 0), 0);
        perConn = Math.min(perConn, limit / Math.max(1, active.length) / Math.max(0.001, rateSum));
      }
      let got = 0;
      for (const s of segs) {
        if (s.pos >= s.end) continue;
        const step = Math.min(s.end - s.pos, perConn * s.rate * 0.5);
        s.pos += step; got += step;
      }
      // Dynamic segmentation: a finished connection takes half of the biggest gap.
      const busy = segs.filter((s) => s.pos < s.end);
      while (busy.length < settings.connections) {
        const big = busy.sort((a, b) => (b.end - b.pos) - (a.end - a.pos))[0];
        if (!big || big.end - big.pos < 4 * MB) break;
        const mid = Math.floor(big.pos + (big.end - big.pos) / 2);
        const s: Seg = { start: mid, pos: mid, end: big.end, rate: 0.6 + Math.random() * 0.8 };
        big.end = mid; segs.push(s); busy.push(s);
      }
      const inst = got * 2;
      it.speed = it.speed ? it.speed * 0.6 + inst * 0.4 : inst;
      it.connections = busy.length;
      sync(it);
      if (!it.remaining.length) {
        Object.assign(it, { status: "completed", completedAt: Date.now(), speed: 0, connections: 0, downloaded: it.size || 0 });
        sims.delete(it.id);
        completedNow = true;
      }
    }
    schedule();
    emit("downloads", clone());
    whenDoneStep(completedNow);
  }
  if (VIDEO) {
    window.__video = {
      step,
      set(id: number, patch: Partial<Item>) { const it = items.find((i) => i.id === id); if (it) { Object.assign(it, patch); sims.delete(id); } emit("downloads", clone()); },
      last: () => items.at(-1),
    };
  } else setInterval(step, 500);

  type Impl = { [K in keyof Commands]: (args: Commands[K][0]) => Commands[K][1] | Promise<Commands[K][1]> };
  const commands: Impl = {
    get_state: () => ({ items: clone(), settings: { ...settings }, pending: [], version: "0.13.25 (preview)" }),
    probe_url: async ({ url }) => {
      if (!VIDEO) await new Promise((r) => setTimeout(r, 700));
      let name = decodeURIComponent(new URL(url).pathname.split("/").filter(Boolean).pop() || "download.bin");
      // The engine infers an extension for extensionless media links from a
      // content-type or query mime hint (Session 21 / upstream d857609);
      // the mock mirrors that so the composer shows the inferred name too.
      if (!/\.[a-z0-9]{2,5}$/i.test(name)) {
        const u = new URL(url);
        const raw = u.searchParams.get("mime_type") || u.searchParams.get("mime") || u.searchParams.get("content-type") || "";
        const mime = raw.includes("/") ? raw : raw.replace("_", "/");
        const ext = { "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "audio/mpeg": "mp3", "audio/mp4": "m4a", "image/jpeg": "jpg", "image/png": "png" }[mime];
        if (ext) name = `${name}.${ext}`;
      }
      const category = catFor(name);
      const size = VIDEO && /ubuntu/.test(name) ? 5.9 * GB : Math.round((40 + Math.random() * 900) * MB);
      return { filename: name, size, resumable: true, category, dir: dirFor(category) };
    },
    add_download: ({ req }) => {
      // Session 8 (spec §2): "Download later" births into the queue's
      // basket (origin later); an explicit Start download keeps the hold
      // and its work paused and rides the expedite set instead — instant
      // work is not queue work, and Resume queue owns the hold's release.
      const it = item(req.filename, Math.round((120 + Math.random() * 600) * MB), req.start ? "queued" : "paused", 0);
      it.url = req.url; it.path = `${req.dir}\\${req.filename}`; it.addedAt = Date.now();
      if (!req.start) it.pauseOrigin = "later";
      if (req.start && settings.manualHold) expedite.add(it.id);
      items.push(it); schedule(); return it.id;
    },
    pause: ({ ids }) => { ids.forEach((id) => expedite.delete(id)); items.filter((i) => ids.includes(i.id) && ["downloading", "queued"].includes(i.status)).forEach((i) => { i.status = "paused"; i.pauseOrigin = "user"; i.speed = 0; }); },
    resume: ({ ids }) => { items.filter((i) => ids.includes(i.id) && ["paused", "error"].includes(i.status)).forEach((i) => { i.status = "queued"; i.error = null; }); schedule(); },
    // Session 8 (spec §2): the deliberate postpone, mirroring the Rust
    // manager — an active download stops into the basket, a waiting one
    // parks there, a user/hold pause changes hands into it; work already
    // in the basket, the shutdown operation's pauses, errors and
    // completed downloads are untouched.
    move_to_later: ({ ids }) => {
      ids.forEach((id) => expedite.delete(id));
      items.filter((i) => ids.includes(i.id)).forEach((i) => {
        if (i.status === "downloading") { i.status = "paused"; i.pauseOrigin = "later"; i.speed = 0; i.connections = 0; }
        else if (i.status === "queued") { i.status = "paused"; i.pauseOrigin = "later"; }
        else if (i.status === "paused" && (i.pauseOrigin === "user" || i.pauseOrigin === "globalhold")) i.pauseOrigin = "later";
      });
      emit("downloads", clone());
    },
    // Session 1 (queue-control pack): the three global queue commands,
    // mirroring the Rust manager's semantics — the hold persists in the
    // settings object (the simulated settings.json), pause ownership
    // separates the hold's work from the user's own pauses, and Resume
    // queue never resumes a download the user paused individually.
    pause_queue: () => {
      settings.manualHold = true;
      items.filter((i) => i.status === "downloading").forEach((i) => { i.status = "paused"; i.pauseOrigin = "globalhold"; i.speed = 0; i.connections = 0; });
      emit("settings", { ...settings });
      emit("downloads", clone());
    },
    resume_queue: () => {
      settings.manualHold = false;
      items.filter((i) => i.status === "paused" && (i.pauseOrigin === "globalhold" || i.pauseOrigin === "later")).forEach((i) => { i.status = "queued"; });
      emit("settings", { ...settings });
      schedule();
      emit("downloads", clone());
    },
    start_queue: () => {
      // Session 8 (spec §2): the basket's own button — release the later
      // basket to waiting, then the nudge (the schedule and the ceiling
      // still gate what actually starts).
      items.filter((i) => i.status === "paused" && i.pauseOrigin === "later").forEach((i) => { i.status = "queued"; });
      schedule(); emit("downloads", clone());
    },
    // Session 5 (queue-control pack): the countdown warning's two ways
    // out and the review gate's resolutions, mirroring the Rust manager
    // — cancel releases only the operation's pauses and disarms the
    // passed schedule; postpone moves the moment ten minutes out; the
    // resolutions re-derive the batch under them.
    cancel_shutdown: () => {
      settings.shutdownEnabled = false;
      items.filter((i) => i.status === "paused" && i.pauseOrigin === "shutdown").forEach((i) => { i.status = "queued"; });
      emit("settings", { ...settings });
      schedule();
      emit("downloads", clone());
    },
    postpone_shutdown: () => {
      settings.shutdownAt = Date.now() + 10 * 60000;
      items.filter((i) => i.status === "paused" && i.pauseOrigin === "shutdown").forEach((i) => { i.status = "queued"; });
      emit("settings", { ...settings });
      schedule();
      emit("downloads", clone());
    },
    // Session 5 (queue-control pack) + Toolbar-refinement Session 06: the
    // review gate's resolutions, mirroring the DESIGNED Rust course
    // (manager.rs resolve_review, pinned by its unit tests) — every
    // resolution re-derives the batch under it and closes the gate: Retry
    // re-queues the failures and the action stays armed for the re-run
    // batch's next completion; Remove clears them and fires at once when
    // the rest is complete; Proceed (the acknowledge) fires only on a
    // fully terminal batch (failures allowed), nothing happening on one
    // that stopped being terminal; Cancel consumes the action. The same
    // caveat as the whole preview mirror: this models the designed
    // course, and the runtime QA drives it; the real backend's
    // resolve_when_done currently early-returns behind its never-armed
    // when_done_review flag (a pre-existing upstream defect documented in
    // the Session 06 report — out of the UI project's scope to fix).
    resolve_when_done: ({ action }) => {
      reviewOpen = false; // every resolution closes the gate
      if (action === "retry") {
        items.filter((i) => i.status === "error").forEach((i) => { i.status = "queued"; i.error = null; });
        schedule();
      } else if (action === "remove") {
        for (let k = items.length - 1; k >= 0; k--) if (items[k].status === "error") { sims.delete(items[k].id); items.splice(k, 1); }
        // Resolution::Fire when the batch under it is otherwise complete.
        if (settings.whenDone !== "nothing" && !items.some((i) => ["queued", "paused", "downloading"].includes(i.status))) {
          const fired = settings.whenDone;
          settings.whenDone = "nothing";
          (window as unknown as { __afterFires: string[] }).__afterFires.push(fired);
          emit("settings", { ...settings });
        }
      } else if (action === "proceed") {
        // The acknowledge: fires only on the fully terminal batch — a
        // queued/paused/running item leaves the action armed (Dropped).
        if (!items.some((i) => ["queued", "paused", "downloading"].includes(i.status))) {
          const fired = settings.whenDone;
          settings.whenDone = "nothing";
          (window as unknown as { __afterFires: string[] }).__afterFires.push(fired);
          emit("settings", { ...settings });
        }
      } else if (action === "cancel") {
        settings.whenDone = "nothing";
        emit("settings", { ...settings });
      }
      emit("downloads", clone());
    },
    restart: ({ ids }) => { items.filter((i) => ids.includes(i.id) && ["paused", "error"].includes(i.status) && !i.format && !i.torrentFiles).forEach((i) => { i.status = "queued"; i.error = null; i.downloaded = 0; i.remaining = []; i.segments = []; }); schedule(); },
    remove: ({ ids }) => { for (const id of ids) { const k = items.findIndex((i) => i.id === id); if (k >= 0) items.splice(k, 1); sims.delete(id); } },
    set_settings: ({ settings: s }) => { settings = s; schedule(); },
    set_zoom: ({ percent }) => { document.documentElement.style.zoom = String(percent / 100); },
    phone_link: () => (settings.apiEnabled && settings.apiLan ? phoneReady() : { state: "off", url: null, qr: null }),
    connect_phone: () => { Object.assign(settings, { apiEnabled: true, apiLan: true, apiSecret: settings.apiSecret || "0123456789abcdef0123456789abcdef" }); return phoneReady(); },
    restart_app: () => location.reload(),
    ai_setup: ({ enable }) => {
      if (enable) Object.assign(settings, { apiEnabled: true, apiSecret: settings.apiSecret || "0123456789abcdef0123456789abcdef" });
      return { state: settings.apiEnabled ? "ready" : "off", exe: "C:\\Program Files\\SwiftDL\\swiftdl-app.exe" };
    },
    pick_folder: () => "C:\\Users\\you\\Desktop",
    open_file: () => {}, open_folder: () => {}, open_url: () => {}, open_extension_folder: () => {},
    // Toolbar-refinement Session 07: the eighth square's command, mirrored.
    // The real backend resolves settings.download_dir, creates it if
    // missing (the engine's lazy-create convention), then hands the typed
    // path to the opener plugin. The preview records the resolved target
    // on window.__folderOpens for the runtime QA; the ?folder= knobs drive
    // the fallback paths: unset = the guarded empty-dir case (a
    // hand-edited settings.json; the boot payload renders it honestly,
    // including the neutral tooltip), gone = an uncreatable path (a drive
    // that is not there) surfacing the backend's own honest error. No
    // argument exists to inject; nothing fakes an OS open.
    open_default_folder: () => {
      const knob = new URLSearchParams(location.search).get("folder");
      if (!settings.downloadDir) throw new Error("no download folder is set — pick one in Settings → General");
      if (knob === "gone") throw new Error(`could not create the download folder ${settings.downloadDir}: The system cannot find the path specified. (os error 3)`);
      (window as unknown as { __folderOpens: string[] }).__folderOpens.push(settings.downloadDir);
    },
    extension_dir: () => "C:\\Users\\you\\AppData\\Local\\SwiftDL\\extension",
    default_dir: ({ filename }) => dirFor(catFor(filename)),
    // ?noext previews the not-connected case; ?store=edge fakes the Edge
    // Add-ons listing being live so the connect dialog's Edge mode is
    // testable headlessly (browser-connect spec §4 B3).
    integration_status: () => {
      const knob = new URLSearchParams(location.search).get("store");
      const base = location.search.includes("noext") ? {
        browsers: [
          { id: "chrome", name: "Chrome", installed: true, autoOffer: true },
          { id: "edge", name: "Edge", installed: true, autoOffer: true },
          { id: "brave", name: "Brave", installed: true, autoOffer: true },
          { id: "vivaldi", name: "Vivaldi", installed: false, autoOffer: false },
          { id: "chromium", name: "Chromium", installed: false, autoOffer: false },
          { id: "firefox", name: "Firefox", installed: true, autoOffer: false },
        ],
        lastSeen: null, storeUrl: "", storeAvailable: false,
      } : {
        browsers: [
          { id: "chrome", name: "Chrome", installed: true, autoOffer: true },
          { id: "edge", name: "Edge", installed: true, autoOffer: true },
          { id: "brave", name: "Brave", installed: true, autoOffer: true, lastSeen: Date.now() - 16 * 60000 },
          { id: "vivaldi", name: "Vivaldi", installed: false, autoOffer: false },
          { id: "chromium", name: "Chromium", installed: false, autoOffer: false },
          { id: "firefox", name: "Firefox", installed: true, autoOffer: false },
        ],
        lastSeen: Date.now() - 16 * 60000,
        storeUrl: "https://chromewebstore.google.com/detail/knmfjbmojepkdiflnckpfjimfmjfcbgh",
        storeAvailable: false,
      };
      const live = (id: string) => id === "firefox" || (knob === "edge" && id === "edge") || (knob === "all" && id !== "chromium");
      return { ...base, stores: base.browsers.map((b) => [b.id, live(b.id)]) };
    },
    open_store: () => {}, open_extensions_page: () => {}, open_log: () => {},
    get_item: ({ id }) => JSON.parse(JSON.stringify(items.find((i) => i.id === id) || null)),
    confirm_info: () => (location.search.includes("torrent") ? { url: "magnet:?xt=urn:btih:dd8255ecdc7ca55fb0bbf81323d87062db1f6d1c&dn=Blender%20Open%20Movies%20Collection&tr=udp%3A%2F%2Ftracker.example.com%3A1337&tr=udp%3A%2F%2Ftracker2.example.org%3A80", filename: "" } : VIDEO && !location.search.includes("yt") ? { url: "https://releases.ubuntu.com/26.04.1/ubuntu-26.04.1-desktop-amd64.iso", filename: "", referrer: "https://ubuntu.com/download/desktop" } : location.search.includes("yt") ? { url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", filename: "" } : { url: "https://cdn.example.net/releases/Obsidian-2.4.1-setup.exe", filename: "", referrer: "https://obsidian.example.net/download" }),
    forget_confirm: () => {}, probe_note: () => null, set_url: () => {},
    // Session 3 (queue-control pack): the reorder semantics of the Rust
    // manager — only waiting downloads move, the position is 0-based
    // among the waiting (clamped to the end), everything else keeps its
    // relative order, and a download that stopped waiting (it started
    // mid-drag) is refused. Download next keeps its own command, same
    // move-to-front semantics as the manager's.
    download_next: ({ id }) => {
      const at = items.findIndex((i) => i.id === id && i.status === "queued");
      if (at < 0) return false;
      const first = items.findIndex((i) => i.status === "queued");
      items.splice(first, 0, items.splice(at, 1)[0]);
      emit("downloads", clone());
      return true;
    },
    reorder_queue: ({ id, pos }) => {
      const at = items.findIndex((i) => i.id === id && i.status === "queued");
      if (at < 0) throw new Error("Only waiting downloads can be reordered.");
      const waiting = items.filter((i) => i.status === "queued");
      const to = Math.max(0, Math.min(pos, waiting.length - 1));
      const cur = waiting.findIndex((i) => i.id === id);
      if (to !== cur) {
        const moved = items.splice(at, 1)[0];
        const rest = items.filter((i) => i.status === "queued");
        const at2 = to < rest.length ? items.indexOf(rest[to]) : items.indexOf(rest[rest.length - 1]) + 1;
        items.splice(at2, 0, moved);
      }
      emit("downloads", clone());
      return to;
    },
    // The cross-block drag (the owner's 2026-12-25 ask), mirroring the Rust
    // manager's three commands. One honest preview divergence, noted here:
    // the park lands at once — the preview has no engine task whose stop
    // needs acknowledging, so the queued status flips immediately instead of
    // through finish(); the refusal texts and the seat math match the
    // manager's. The promote attempts a start through the same schedule()
    // the preview already runs; the running reorder is the display-only
    // move. The `[01-50]` pattern expansion stays a Rust-side behavior the
    // preview does not need.
    park_to_queue: ({ id, pos }) => {
      const it = items.find((i) => i.id === id);
      if (!it || it.status !== "downloading") throw new Error("Only transferring downloads can move into the queue.");
      const at = items.indexOf(it);
      items.splice(at, 1);
      const waiting = items.filter((i) => i.status === "queued");
      const to = Math.max(0, Math.min(pos, waiting.length));
      const before = to < waiting.length ? items.indexOf(waiting[to]) : (waiting.length ? items.indexOf(waiting[waiting.length - 1]) + 1 : items.length);
      items.splice(before, 0, it);
      it.status = "queued";
      it.speed = 0;
      it.connections = 0;
      emit("downloads", clone());
      return to;
    },
    promote_to_active: ({ id, pos }) => {
      const it = items.find((i) => i.id === id);
      if (!it || it.status !== "queued") throw new Error("Only waiting downloads can start now.");
      const at = items.indexOf(it);
      items.splice(at, 1);
      const actives = items.filter((i) => i.status === "downloading");
      const firstOther = items.findIndex((i) => i.status === "queued");
      const before = pos < actives.length ? items.indexOf(actives[Math.max(0, Math.min(pos, actives.length - 1))]) : null;
      const insertAt = before == null ? (firstOther >= 0 ? firstOther : items.length) : firstOther >= 0 ? Math.min(before, firstOther) : before;
      items.splice(insertAt, 0, it);
      schedule();
      emit("downloads", clone());
      // A fresh read after schedule(): the mock's scheduler may have
      // started the promoted item (or not — a full ceiling leaves it
      // waiting at the front).
      const after = items.find((i) => i.id === id);
      return after != null && after.status === "downloading";
    },
    reorder_active: ({ id, pos }) => {
      const it = items.find((i) => i.id === id);
      if (!it || it.status !== "downloading") throw new Error("Only transferring downloads can be reordered.");
      const at = items.indexOf(it);
      items.splice(at, 1);
      const actives = items.filter((i) => i.status === "downloading");
      const to = Math.max(0, Math.min(pos, actives.length));
      const insertAt = to < actives.length ? items.indexOf(actives[to]) : (actives.length ? items.indexOf(actives[actives.length - 1]) + 1 : items.length);
      items.splice(insertAt, 0, it);
      emit("downloads", clone());
      return to;
    },
    set_queue: ({ id, queue }) => { const it = items.find((i) => i.id === id); if (it) it.queue = queue; schedule(); }, add_metalink: async () => ["ubuntu.iso", 3],
    is_playlist_url: ({ url }: { url: string }) => /playlist\?list=/.test(url),
    probe_playlist: async () => ({ title: "Popular Music Videos", entries: [
      { url: "https://www.youtube.com/watch?v=a1", title: "BELLAKEO (Video Oficial) - Peso Pluma, Anitta", duration: 235 },
      { url: "https://www.youtube.com/watch?v=a2", title: "Arcangel - FN8 (Video Lyric)", duration: 650 },
      { url: "https://www.youtube.com/watch?v=a3", title: "Becky G - POR EL CONTRARIO (Performance Video)", duration: 235 },
      { url: "https://www.youtube.com/watch?v=a4", title: "A very long title that needs to be cut off at the end of the row because it just keeps going", duration: 3723 },
    ] }),
    add_playlist: ({ entries }: { entries: unknown[] }) => entries.length,
    grab_page: async () => [
      { url: "https://example.com/guide.pdf", name: "guide.pdf" }, { url: "https://example.com/report.docx", name: "report.docx" },
      { url: "https://example.com/photo1.jpg", name: "photo1.jpg" }, { url: "https://example.com/photo2.jpg", name: "photo2.jpg" },
      { url: "https://example.com/talk.mp4", name: "talk.mp4" }, { url: "https://example.com/data.zip", name: "data.zip" },
      { url: "https://example.com/about", name: "about" },
    ], open_in_browser: () => {},
    // The batch add the paste prompt and the multi-row composer ride: each
    // plain link becomes a real preview item — the name comes from the
    // URL's last segment, the way the Rust path probes it — started right
    // away or parked in the later basket (born paused with the later
    // origin), the Add dialog's two submit choices. The `[01-50]` pattern
    // expansion stays a Rust-side behavior the preview does not simulate.
    add_links: ({ text, later }) => {
      const links = text.split(/[\s,]+/).filter((t) => /^(https?|ftp):\/\//i.test(t) || /^magnet:\?/i.test(t));
      for (const url of links) {
        const name = decodeURIComponent(url.split("?")[0].split("#")[0].split("/").filter(Boolean).pop() || "") || "download.bin";
        const it = item(name, Math.round((120 + Math.random() * 600) * MB), later ? "paused" : "queued", 0);
        it.url = url;
        it.addedAt = Date.now();
        if (later) it.pauseOrigin = "later";
        items.push(it);
      }
      if (!later) schedule();
      emit("downloads", clone());
      return links.length;
    },
    show_main: () => {},
    check_update: () => {
      if (location.search.includes("updateerr")) throw new Error("HTTP status client error (403 rate limit exceeded) for url (https://api.github.com/repos/assadigit/swiftdl/releases/latest)");
      if (location.search.includes("uptodate")) return null;
      return { version: "0.14.0", page: "https://github.com/assadigit/swiftdl/releases/latest", size: location.search.includes("updateUnknown") ? 0 : 31 * MB, canInstall: true };
    },
    set_skipped_update_version: ({ version }: { version: string }) => { settings = { ...settings, skippedUpdateVersion: version }; },
    // The streamed install's event sequence, as the backend's
    // download_installer emits it (Session 22 / upstream a863fe86) — the QA
    // captures ride this. ?updateError makes the install fail instead, with
    // the backend's own refusal text, so the error banner can be captured;
    // ?updateUnknown streams with no total, the no-content-length case the
    // indeterminate-bar rule covers.
    install_update: () => {
      if (location.search.includes("updateError")) throw new Error("the release has no SHA256 digest, so it cannot be verified; open the release page instead");
      const unknown = location.search.includes("updateUnknown");
      const total = unknown ? null : 31 * MB;
      setTimeout(() => emit("update-progress", { phase: "downloading", downloaded: unknown ? 4 * MB : 12 * MB, total }), 600);
      setTimeout(() => emit("update-progress", { phase: "downloading", downloaded: unknown ? 11 * MB : 31 * MB, total }), 2000);
      setTimeout(() => emit("update-progress", { phase: "verifying", downloaded: unknown ? 11 * MB : 31 * MB, total }), 3000);
      setTimeout(() => emit("update-progress", { phase: "starting", downloaded: unknown ? 11 * MB : 31 * MB, total }), 4000);
      // The real backend's install never resolves — the app exits so the
      // installer can replace it — so the banner's phase machine keeps the
      // downloading layout until the sequence ends.
      return new Promise<void>(() => {});
    },
    filetypes_requested: () => false,
    is_media_url: ({ url }) => /(^|\.)(youtube\.com|youtu\.be|vimeo\.com)\//.test(url.replace(/^https?:\/\//, "").replace(/^www\./, "")),
    open_new_download: () => {},
    is_torrent_url: ({ url, filename }) => /^magnet:|\.torrent($|\?)/i.test(url) || /\.torrent$/i.test(filename || ""),
    set_torrent_files: ({ id, order, priorities, cap }) => {
      const it = items.find((i) => i.id === id);
      if (!it) throw new Error("Download not found.");
      const manifest = it.torrentFileInfo;
      if (!manifest) throw new Error("This download has no torrent file list.");
      const n = manifest.length;
      if (order && (order.length !== n || new Set(order).size !== n || order.some((i) => i < 0 || i >= n))) throw new Error("The file order must list every file exactly once.");
      if (priorities && (priorities.length !== n || priorities.some((t) => t > 2))) throw new Error("Every file needs a priority of Low, Normal or High.");
      if (cap != null && (cap < 1 || cap > n)) throw new Error(`The cap is between 1 and ${n} files.`);
      it.torrentFileOrder = order ?? null;
      it.torrentFilePriority = priorities ?? null;
      it.torrentParallel = cap ?? null;
      emit("downloads", clone());
    },
    probe_torrent: async () => {
      // ?slow stretches the probe (the QA's magnet-phase capture): five
      // seconds is enough for the elapsed-seconds counter to reach its
      // "… 4 s" form and for the two spinner frames 300 ms apart.
      if (!VIDEO) await new Promise((r) => setTimeout(r, location.search.includes("slow") ? 5200 : 1200));
      return { name: "Blender Open Movies Collection", size: 9.4 * GB, files: [
        { path: "Big Buck Bunny/big_buck_bunny_1080p.mp4", size: 3.1 * GB }, { path: "Big Buck Bunny/subtitles/en.srt", size: 42 * 1024 },
        { path: "Sintel/sintel_1080p.mkv", size: 2.6 * GB }, { path: "Tears of Steel/tears_of_steel_1080p.mov", size: 3.7 * GB },
        { path: "README.txt", size: 3 * 1024 }] };
    },
    probe_media: async () => {
      if (!VIDEO) await new Promise((r) => setTimeout(r, 900));
      return { title: "Big Buck Bunny 60fps 4K - Official Blender Foundation Short Film", site: "Youtube", duration: 634, qualities: [
        { label: "2160p60", format: "bv*[height=2160]+ba", ext: "mp4", size: 1.9 * GB }, { label: "1440p60", format: "bv*[height=1440]+ba", ext: "mp4", size: 980 * MB },
        { label: "1080p60", format: "bv*[height=1080]+ba", ext: "mp4", size: 412 * MB }, { label: "720p60", format: "bv*[height=720]+ba", ext: "mp4", size: 198 * MB },
        { label: "Audio only", format: "ba[ext=m4a]/ba", ext: "m4a", size: 9.8 * MB }] };
    },
  };

  window.__TAURI__ = {
    core: {
      invoke: async (cmd: string, args: unknown = {}) => {
        const fn = (commands as Record<string, (a: unknown) => unknown>)[cmd];
        if (!fn) throw new Error(`mock: unknown command ${cmd}`);
        return fn(args);
      },
    },
    event: { listen: async (ev: string, cb: Listener) => { (listeners[ev] ||= []).push(cb); return () => {}; } },
  };

  // Session 5: the preview knobs' boot-time events, deferred until the
  // app's listeners are registered (boot's awaits resolve first). The
  // payloads mirror the backend's ShutdownEvent/WhenDoneReviewEvent
  // serde shapes exactly.
  if (!VIDEO) {
    const q = new URLSearchParams(location.search).get("queue");
    if (q === "countdown") {
      setTimeout(() => emit("shutdown-op", { phase: "countdown", at: settings.shutdownAt, deadline: Date.now() + 60_000, reason: null, priorHold: false, postponeMs: 600_000 }), 400);
    } else if (q === "held") {
      setTimeout(() => emit("shutdown-op", { phase: "held", at: settings.shutdownAt, deadline: 0, reason: "A download could not be paused safely, so the computer will not turn off. Downloads stay paused.", priorHold: false, postponeMs: 600_000 }), 400);
    } else if (q === "review") {
      setTimeout(() => emit("when-done-review", { kind: "shutdown" }), 400);
    }
  }

  if (!VIDEO) document.addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("div");
    b.className = "preview-banner";
    b.textContent = "Preview · simulated downloads";
    document.body.append(b);
  });
})();
