// Typed bridge to the Rust backend. Every command the UI calls is listed in
// `Commands`, with the argument and result types the Rust side uses
// (app/src-tauri/src/commands.rs), so a mismatch is a compile error.
//
// In a normal browser there is no Tauri; mock.ts installs a stand-in
// backend on window.__TAURI__ before anything here runs.
import "./mock";
import type { Category, FileTypeGroup } from "./util";

export type Status = "queued" | "downloading" | "paused" | "completed" | "error";
export type Header = [string, string];

export interface Item {
  id: number;
  url: string;
  filename: string;
  path: string;
  size: number | null;
  downloaded: number;
  status: Status;
  error: string | null;
  category: string;
  queue: string;
  addedAt: number;
  completedAt: number | null;
  resumable: boolean;
  headers: Header[];
  remaining: [number, number][];
  /** Live (start, pos, end) per connection. */
  segments: [number, number, number][];
  speed: number;
  connections: number;
  format: string | null;
  torrentFiles: number[] | null;
  note: string | null;
  checksum?: string | null;
  verified?: boolean;
  peers?: number | null;
  seeds?: number | null;
  /** Session 1 (queue-control pack): pause ownership — who set the
   *  current pause. Only meaningful while status is "paused"; an older
   *  backend omits it, which reads as "user". Session 5 adds "shutdown"
   *  (the scheduled-shutdown operation's own pause, released by Cancel
   *  shutdown / Postpone alone); Session 8 adds "later" — the queue's
   *  basket, released by Start queue / Resume queue / the schedule's
   *  opening. */
  pauseOrigin?: "user" | "later" | "globalhold" | "shutdown" | "queue";
  /** The torrent group manager (spec §6): the manifest captured at
   *  add time — one entry per file in the torrent, wanted or not (the
   *  modal shows the whole group; the wanted flag is fixed at add).
   *  Older items carry nothing: no modal for those. */
  torrentFileInfo?: TorrentFileEntry[] | null;
  /** The drag order over the manifest indexes; null = manifest order. */
  torrentFileOrder?: number[] | null;
  /** One tier byte per manifest index: 0 Normal, 1 High, 2 Low
   *  (rank High → Normal → Low — the rank is not the byte value). */
  torrentFilePriority?: number[] | null;
  /** How many files at a time the window admits; null = All. */
  torrentParallel?: number | null;
  /** Live bytes done per manifest index (the downloads event only). */
  torrentFileProgress?: number[] | null;
  /** The live window: manifest indexes currently admitted. */
  torrentSelected?: number[] | null;
}

export interface Settings {
  downloadDir: string;
  connections: number;
  maxConcurrent: number;
  queues: Record<string, number>;
  speedLimitKib: number;
  sortIntoCategories: boolean;
  /** Each category's folder and extensions (Settings, #30). */
  categories: Category[];
  /** Which file types SwiftDL takes over from the browser (File types tab).
   *  Five groups; an older backend would omit them — treat as all-on. */
  fileTypeGroups?: FileTypeGroup[];
  /** Bumped on every save that changes the groups; the extension compares it. */
  fileTypesRev?: number;
  /** The master switch behind the file-type gate; an older backend omits it. */
  takeOverDownloads?: boolean;
  askBeforeDownload: boolean;
  /** UX-POLISH-SPEC §5: show the Advanced options disclosure (Mirrors and
   *  SHA-256) in both New download entry points. The owner's chosen
   *  default is off; an older backend omits it, which reads as off. */
  showAdvancedDownloadOptions?: boolean;
  /** The torrent group manager lane (spec §14): whether Clear list
   *  asks before removing completed downloads. False (the owner's
   *  chosen default — an older backend omits it) clears with no
   *  dialog; true restores the confirm. */
  confirmClearCompleted?: boolean;
  notifyOnComplete: boolean;
  /** Event sounds, independent of desktop notifications (Session 8.1;
   *  NOTIFICATIONS-SPEC §1). The audio itself arrives with Phase 9. */
  notifySounds: boolean;
  offerExtension: boolean;
  onboardingDismissed: boolean;
  showProgressWindow: boolean;
  closeToTray: boolean;
  theme: "system" | "light" | "dark" | string;
  /** Locally bundled UI typeface; "system" follows the platform font. */
  fontFamily: string;
  seedUntil: "stop" | "1" | "2" | "forever" | string;
  /** Once all downloads finish: "nothing", "close", "sleep" or "shutdown". */
  whenDone: string;
  /** The queue is held until this time (ms since epoch); 0 = no schedule. */
  startAt: number;
  dailyStart: string;
  dailyEnd: string;
  /** Session 1 (queue-control pack): the manual global hold — the
   *  persisted "Pause queue" state, restored before any dispatch after
   *  a restart. Only the queue commands and the New download window's
   *  Start download clear it; an older backend omits it (no hold). */
  manualHold?: boolean;
  /** Session 4 (queue-control pack, spec §5.4): the time-triggered
   *  "Shut down computer at" schedule — separate from whenDone (which
   *  fires on completion) and from startAt/the daily window (which hold
   *  the queue). The switch is the state; the remembered local time
   *  (ms since epoch, 0 = none) survives while it is off. */
  shutdownEnabled: boolean;
  shutdownAt: number;
  /** Proxy for downloads, like http://127.0.0.1:8080; empty follows the system's. */
  proxy: string;
  /** Send downloads out from this local address only (a VPN adapter's). */
  bindAddress: string;
  /** Offer to download a link on the clipboard when switching to SwiftDL. */
  watchClipboard: boolean;
  runAtStartup: boolean;
  /** Unpack finished archives beside themselves. */
  extractArchives: boolean;
  /** "realdebrid", "alldebrid" or "premiumize". */
  debridProvider: string;
  /** The service's API token; empty = not used. */
  debridToken: string;
  /** Interface size in percent (90-150). */
  uiScale: number;
  /** "ask", "high" (best up to 1080p), "best" or "audio". */
  videoDefault: string;
  /** Subtitle languages to embed, like "en, hi"; empty = none. */
  videoSubtitles: string;
  /** SponsorBlock: "off", "mark" or "remove". */
  videoSponsorblock: string;
  /** Embed the title, channel, chapters and thumbnail. */
  videoEmbedInfo: boolean;
  /** A local aria2-compatible API; applies after a restart. */
  apiEnabled: boolean;
  apiPort: number;
  apiSecret: string;
  /** Let other devices on the network reach the API and the web remote. */
  apiLan: boolean;
  /** Look for a newer release on a schedule. */
  autoCheckUpdates: boolean;
  /** Hours between automatic update checks (1, 6, 12 or 24). */
  updateIntervalHours: number;
  /** The release the user skipped; empty = none. */
  skippedUpdateVersion: string;
}

export interface Incoming {
  url: string;
  filename?: string | null;
  referrer?: string | null;
  cookies?: string | null;
  userAgent?: string | null;
  /** A video's qualities, read from the page by the extension. */
  qualities?: Quality[] | null;
  pick?: number | null;
}

export interface AppState { items: Item[]; settings: Settings; pending: Incoming[]; version: string }
export interface UpdateInfo { version: string; page: string; size: number; canInstall: boolean }
/** Phone pairing: "ready" with a link and QR code, or why not. */
export interface PhoneLink { state: "ready" | "restart" | "offline" | "off"; url: string | null; qr: string | null }
/** The AI assistant (MCP) connection, and the program assistants start. */
export interface AiSetup { state: "ready" | "restart" | "off"; exe: string }
export interface ProbeInfo { filename: string; size: number | null; resumable: boolean; category: string; dir: string }
export interface BrowserStatus { id: string; name: string; installed: boolean; autoOffer: boolean; lastSeen?: number | null }
/** Per-browser store availability (browser-connect spec §4 B1): the Edge
 *  Add-ons listing has its own liveness, Firefox AMO is live, the Chrome
 *  Web Store listing does not exist. */
export interface IntegrationStatus { browsers: BrowserStatus[]; lastSeen: number | null; storeUrl: string; storeAvailable: boolean; stores: [string, boolean][] }
export interface Quality { label: string; format: string; ext: string; size: number | null }
export interface PlaylistInfo { title: string; entries: { url: string; title: string; duration: number | null }[] }
export interface MediaInfo { title: string; site: string; duration: number | null; qualities: Quality[] }
export interface TorrentInfo { name: string; size: number; files: { path: string; size: number }[] }
/** One file in a torrent's manifest (the torrent group manager, spec
 *  §6): what it's called, how big it is, and whether it was chosen at
 *  add time — the modal never changes the wanted flag (§4). */
export interface TorrentFileEntry { path: string; size: number; wanted: boolean }
export interface AddRequest {
  url: string; filename: string; dir: string; headers?: Header[]; start: boolean;
  window?: string | null; format?: string | null; size?: number | null; torrentFiles?: number[] | null;
  /** The manifest captured at add time from the probe (spec §6) —
   *  one entry per file, so the files modal has the full list. */
  torrentFileInfo?: TorrentFileEntry[] | null;
  checksum?: string | null;
  mirrors?: string[];
}

type Ids = { ids: number[] };
type Browser = { browser: string };
export interface Commands {
  get_state: [void, AppState];
  probe_url: [{ url: string; headers: Header[] }, ProbeInfo];
  probe_media: [{ url: string; headers: Header[] }, MediaInfo];
  probe_note: [void, string | null];
  add_links: [{ text: string; later: boolean }, number];
  is_playlist_url: [{ url: string }, boolean];
  probe_playlist: [{ url: string }, PlaylistInfo];
  add_playlist: [{ entries: { url: string; title: string }[]; mode: string }, number];
  set_url: [{ id: number; url: string }, void];
  download_next: [{ id: number }, boolean];
  // Session 3 (queue-control pack): the one authoritative reorder command
  // drag-and-drop, Move up/Move down and the drag handle's arrow keys
  // share. `pos` is 0-based among the waiting downloads (clamped to the
  // end); the result is the landed position, and a download that is not
  // waiting any more is refused — the race answer for a drop whose drag
  // outlived a dispatch.
  reorder_queue: [{ id: number; pos: number }, number];
  // The cross-block drag (the owner's 2026-12-25 ask): three siblings of
  // reorder_queue, one authority each. The park stops a transferring
  // download like a pause (partial data KEPT) and lands it back in the
  // waiting line at the dropped position; the promote seats a waiting
  // download at the dropped display position among the transferring rows
  // AND at the front of the queue, then nudges the scheduler (the result
  // is whether it actually started — a full ceiling leaves it "will
  // download next"); the running-block reorder is display order only.
  // Every one refuses a state that changed mid-drag.
  park_to_queue: [{ id: number; pos: number }, number];
  promote_to_active: [{ id: number; pos: number }, boolean];
  reorder_active: [{ id: number; pos: number }, number];
  set_queue: [{ id: number; queue: string }, void];
  // Session 5 (queue-control pack, model doc §8): the countdown warning's
  // two ways out. Cancel removes only the shutdown hold and disarms the
  // passed schedule; Postpone moves the moment a named ten minutes out.
  cancel_shutdown: [void, void];
  postpone_shutdown: [void, void];
  // Session 5 (model doc §7): the after-finish review gate's resolution —
  // retry the failures, remove them, acknowledge-and-proceed, or cancel
  // the action. An affirmative action every one; nothing fires on a
  // timeout.
  resolve_when_done: [{ action: "retry" | "remove" | "proceed" | "cancel" }, void];
  add_metalink: [{ url: string }, [string, number]];
  grab_page: [{ url: string }, { url: string; name: string }[]];
  open_in_browser: [{ url: string }, void];
  is_media_url: [{ url: string }, boolean];
  is_torrent_url: [{ url: string; filename: string | null }, boolean];
  probe_torrent: [{ url: string; headers: Header[] }, TorrentInfo];
  // The torrent group manager (spec §8.1): one command for the files
  // modal's whole write — drag order + per-file tiers (0 Normal / 1
  // High / 2 Low) + the "files at a time" cap, applied together.
  set_torrent_files: [{ id: number; order?: number[] | null; priorities?: number[] | null; cap?: number | null }, void];
  open_new_download: [{ url: string }, void];
  default_dir: [{ filename: string }, string];
  add_download: [{ req: AddRequest }, number];
  pause: [Ids, void];
  resume: [Ids, void];
  // Session 8 (DOWNLOAD-LATER-BASKET-SPEC §2): the deliberate postpone —
  // move downloads into the queue's later basket. An active item shows
  // Paused only after its transfer really stopped.
  move_to_later: [Ids, void];
  // Session 1 (queue-control pack): the three global queue commands.
  // The manager's state under its lock is the authority — the UI binds to
  // the settings/downloads events these change, never a local guess.
  pause_queue: [void, void];
  resume_queue: [void, void];
  start_queue: [void, void];
  restart: [Ids, void];
  remove: [Ids & { deleteFiles: boolean }, void];
  open_file: [{ id: number }, void];
  open_folder: [{ id: number }, void];
  // Toolbar-refinement Session 07 — the eighth square's command (the
  // project's single backend addition): open the CONFIGURED default
  // download directory (settings.downloadDir), never a UI-supplied path —
  // the command takes no argument, so there is nothing to inject.
  open_default_folder: [void, void];
  set_settings: [{ settings: Settings }, void];
  set_zoom: [{ percent: number }, void];
  phone_link: [void, PhoneLink];
  connect_phone: [void, PhoneLink];
  restart_app: [void, void];
  ai_setup: [{ enable: boolean }, AiSetup];
  open_url: [{ url: string }, void];
  extension_dir: [void, string | null];
  open_extension_folder: [void, void];
  open_extensions_page: [Browser, void];
  open_log: [void, void];
  pick_folder: [{ start: string | null }, string | null];
  integration_status: [void, IntegrationStatus];
  open_store: [Browser, void];
  get_item: [{ id: number }, Item | null];
  confirm_info: [{ token: number }, Incoming | null];
  forget_confirm: [{ token: number }, void];
  show_main: [void, void];
  filetypes_requested: [void, boolean];
  check_update: [void, UpdateInfo | null];
  set_skipped_update_version: [{ version: string }, void];
  install_update: [{ version: string }, void];
}
export interface Events {
  downloads: Item[];
  settings: Settings;
  incoming: unknown;
  filetypes: unknown;
  // Session 8.2 (NOTIFICATIONS-SPEC §4): a download's OS notification was
  // clicked; the payload is the download's id.
  "show-download": number;
  // Session 22 (UX-REFRESH §6 / upstream a863fe86): the streamed update
  // install's progress, phase by phase, to the main window's banner.
  "update-progress": { phase: "downloading" | "verifying" | "starting"; downloaded: number; total: number | null };
  // Session 5 (queue-control pack, model doc §8.8): the scheduled
  // shutdown's warning/lifecycle surface. countdown = warn now, power at
  // deadline; held = safely stopped with the reason (a pause fault or an
  // OS refusal) and Cancel as the way out; off = the OS request went out
  // (its own grace is the final backstop); stale = startup disarmed a
  // schedule whose moment passed while the app was closed.
  "shutdown-op": { phase: "countdown" | "held" | "off" | "stale"; at: number; deadline: number; reason: string | null; priorHold: boolean; postponeMs: number };
  // Session 5 (model doc §7): the after-finish action parked at the
  // failure review gate. The failed list itself derives from the
  // authoritative items the app already holds.
  "when-done-review": { kind: string };
}

// ---------- the Tauri globals (withGlobalTauri) ----------
interface TauriWindow {
  label: string;
  minimize(): Promise<void>;
  toggleMaximize(): Promise<void>;
  close(): Promise<void>;
  hide(): Promise<void>;
  show(): Promise<void>;
  setFocus(): Promise<void>;
  setTitle(t: string): Promise<void>;
  setSize(s: unknown): Promise<void>;
  isMaximized(): Promise<boolean>;
  onResized(cb: () => void): Promise<() => void>;
  onDragDropEvent?(cb: (e: { payload: { type: string; paths?: string[] } }) => void): Promise<() => void>;
}
interface TauriGlobal {
  core: { invoke(cmd: string, args?: unknown): Promise<unknown> };
  event: { listen(ev: string, cb: (e: { payload: unknown }) => void): Promise<() => void> };
  window?: { getCurrentWindow?(): TauriWindow };
  dpi?: { LogicalSize: new (w: number, h: number) => unknown };
}
declare global {
  interface Window {
    __TAURI__: TauriGlobal;
    setTheme(theme: string): void;
  }
}

type Args<K extends keyof Commands> = Commands[K][0];
export function invoke<K extends keyof Commands>(
  cmd: K,
  ...args: Args<K> extends void ? [] : [Args<K>]
): Promise<Commands[K][1]> {
  return window.__TAURI__.core.invoke(cmd, args[0]) as Promise<Commands[K][1]>;
}

export function listen<K extends keyof Events>(ev: K, cb: (e: { payload: Events[K] }) => void): Promise<() => void> {
  return window.__TAURI__.event.listen(ev, cb as (e: { payload: unknown }) => void);
}

export const currentWindow = (): TauriWindow | undefined => window.__TAURI__.window?.getCurrentWindow?.();
export const LogicalSize = window.__TAURI__.dpi?.LogicalSize;

/** The page's elements by id. Every id passed is in the page's HTML, so the
 *  result is never null; the type covers the element kinds the pages use. */
export type El = HTMLElement & HTMLInputElement & HTMLDialogElement & HTMLCanvasElement & HTMLSelectElement & HTMLFormElement;
export const $ = (id: string): El => document.getElementById(id) as El;
