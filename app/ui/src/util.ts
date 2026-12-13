// Shared by the main window and the download windows: icons, file
// categories and number formatting.

const P: Record<string, string> = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  // The no-results empty state's glyph (spec §8's dedicated state): the
  // search icon with a slash — same stroke family, unmistakably "found
  // nothing", distinct from the empty-dashboard download arrow.
  searchOff: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/><path d="m3.2 8.2 15.6 7.6"/>',
  compose: '<path d="M12 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20h11a2.5 2.5 0 0 0 2.5-2.5V12"/><path d="M17.6 3.6a2 2 0 0 1 2.8 2.8L12.5 14.3 9 15l.7-3.5z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 20h14"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5a13 13 0 0 1 0 17M12 3.5a13 13 0 0 0 0 17"/>',
  chevron: '<path d="m9.5 6 6 6-6 6"/>',
  chevDown: '<path d="m6 9.5 6 6 6-6"/>',
  chevUp: '<path d="m6 14.5 6-6 6 6"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  folder: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5H9l2 2h7.5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  open: '<path d="M14 4.5h5.5V10M19.5 4.5 11 13M18 14v4a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 18V8a1.5 1.5 0 0 1 1.5-1.5h4"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  retry: '<path d="M4.5 12a7.5 7.5 0 0 1 13.2-4.8L19.5 9M19.5 4.5V9H15M19.5 12a7.5 7.5 0 0 1-13.2 4.8L4.5 15M4.5 19.5V15H9"/>',
  trash: '<path d="M4.5 7h15M10 11v6M14 11v6M6.5 7l.8 11.2A2 2 0 0 0 9.3 20h5.4a2 2 0 0 0 2-1.8L17.5 7M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2"/>',
  more: '<circle cx="6" cy="12" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="18" cy="12" r="1.1"/>',
  gauge: '<path d="m12 14 3.5-3.5"/><path d="M4 18a8.5 8.5 0 1 1 16 0"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  clipboard: '<rect x="6" y="4.5" width="12" height="16" rx="2"/><path d="M9.5 4.5h5v2.5h-5z"/>',
  check: '<path d="m5.5 12.5 4 4 9-9"/>',
  inbox: '<path d="M4 13.5 6.5 6h11l2.5 7.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18z"/><path d="M4 13.5h4.5l1 2h5l1-2H20"/>',
  arrowDown: '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
  doneCircle: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8v5M12 16h.01"/>',
  bolt: '<path d="M13 3.5 5.5 13.5H11l-1 7 7.5-10H12z"/>',
  hash: '<path d="M5 9h14M5 15h14M10 4 8 20M16 4l-2 16"/>',
  keyboard: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10"/>',
  video: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M7.5 4.5v15M16.5 4.5v15M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>',
  // The category family (docs/ui-refresh/…/SWIFTDL-UI-REFRESH-SPEC.md §5):
  // charcoal strokes with a restrained sage-green detail (`.acc`, filled).
  // Recreated from the pack's reference PNGs so it stays crisp at 16–32 px
  // and follows the theme through --icon-acc. The sage fold flap is drawn at
  // classic dog-ear size (larger than the reference's) so the accent still
  // reads at 16 px.
  catVideo: '<rect x="2.75" y="5" width="18.5" height="14" rx="3.2"/><path class="acc" d="M9.3 8.9v6.2l5.4-3.1z"/>',
  catDoc: '<path d="M6.1 2.7h8.3l5.4 4.4v12.4a1.7 1.7 0 0 1-1.7 1.7H6.1a1.7 1.7 0 0 1-1.7-1.7V4.4a1.7 1.7 0 0 1 1.7-1.7z"/><path class="acc" d="M14.4 2.7v4.4h5.4z"/><path d="M7.2 11.3h9.4M7.2 13.9h9.8M7.9 16.6h7.4"/>',
  catArchive: '<path d="M6.1 2.7h8.3l5.4 4.4v12.4a1.7 1.7 0 0 1-1.7 1.7H6.1a1.7 1.7 0 0 1-1.7-1.7V4.4a1.7 1.7 0 0 1 1.7-1.7z"/><path class="acc" d="M14.4 2.7v4.4h5.4z"/><path d="M12 5.4v1.5M12 8.1v1.5M12 10.8v1.5"/><path d="M11.65 13.2v1.2c-1.1.45-1.9 1.5-1.9 2.85a2.2 2.2 0 0 0 4.4 0c0-1.35-.8-2.4-1.9-2.85v-1.2z"/>',
  catPicture: '<rect x="2.75" y="5" width="18.5" height="14" rx="3.2"/><path class="acc" d="M4.9 17.2 9.3 11.6l3.4 3.4 3.5-1.4.9 3.6z"/><circle class="acc" cx="17.2" cy="8.8" r=".85"/>',
  catOther: '<path d="M6.1 2.7h8.3l5.4 4.4v12.4a1.7 1.7 0 0 1-1.7 1.7H6.1a1.7 1.7 0 0 1-1.7-1.7V4.4a1.7 1.7 0 0 1 1.7-1.7z"/><path class="acc" d="M14.4 2.7v4.4h5.4z"/><circle cx="9" cy="13.4" r="1" fill="currentColor" stroke="none"/><circle cx="12.7" cy="13.4" r="1" fill="currentColor" stroke="none"/><circle cx="16.4" cy="13.4" r="1" fill="currentColor" stroke="none"/>',
  // Music and Programs joined the family with owner approval on 2026-12-11
  // (spec §5 note): same box construction as Videos/Pictures — charcoal
  // rounded box, sage accent on the category symbol (the note's heads+beam,
  // two app tiles) drawn large enough to read at 16 px, so their 16 px
  // variants keep the geometry rather than trade detail for a wedge flap.
  catMusic: '<rect x="2.75" y="5" width="18.5" height="14" rx="3.2"/><path d="M8.8 14.9V7.6l8.2-1.5v7.2"/><path class="acc" d="M8.8 7.6h8.2v1.9H8.8z"/><circle class="acc" cx="6.6" cy="14.9" r="2.3"/><circle class="acc" cx="14.8" cy="13.3" r="2.3"/>',
  catPrograms: '<rect x="2.75" y="5" width="18.5" height="14" rx="3.2"/><path d="M2.75 8.6h18.5"/><circle cx="6.2" cy="6.8" r=".62" fill="currentColor" stroke="none"/><circle cx="8.9" cy="6.8" r=".62" fill="currentColor" stroke="none"/><rect class="acc" x="5.9" y="10.5" width="6" height="6" rx="1.4"/><rect class="acc" x="13.1" y="10.5" width="6" height="6" rx="1.4"/>',
  // 16 px variants for the page-based family icons: a bigger wedge flap (the
  // classic dog-ear triangle reads as a fleck at that size) and no zipper
  // dashes on the archive page (three dots become noise). Used by icon(name,
  // true) at the 16 px render sites (.ni-type, .ft-ic); the 19–32 px sites
  // keep the full detail above.
  catDoc16: '<path d="M6.1 2.7h8.3l5.4 4.4v12.4a1.7 1.7 0 0 1-1.7 1.7H6.1a1.7 1.7 0 0 1-1.7-1.7V4.4a1.7 1.7 0 0 1 1.7-1.7z"/><path class="acc" d="M11.5 2.7h2.9v5.2h5.7z"/><path d="M7.2 11.3h9.4M7.2 13.9h9.8M7.9 16.6h7.4"/>',
  catArchive16: '<path d="M6.1 2.7h8.3l5.4 4.4v12.4a1.7 1.7 0 0 1-1.7 1.7H6.1a1.7 1.7 0 0 1-1.7-1.7V4.4a1.7 1.7 0 0 1 1.7-1.7z"/><path class="acc" d="M11.5 2.7h2.9v5.2h5.7z"/><path d="M11.65 13.2v1.2c-1.1.45-1.9 1.5-1.9 2.85a2.2 2.2 0 0 0 4.4 0c0-1.35-.8-2.4-1.9-2.85v-1.2z"/>',
  catOther16: '<path d="M6.1 2.7h8.3l5.4 4.4v12.4a1.7 1.7 0 0 1-1.7 1.7H6.1a1.7 1.7 0 0 1-1.7-1.7V4.4a1.7 1.7 0 0 1 1.7-1.7z"/><path class="acc" d="M11.5 2.7h2.9v5.2h5.7z"/><circle cx="9" cy="13.4" r="1" fill="currentColor" stroke="none"/><circle cx="12.7" cy="13.4" r="1" fill="currentColor" stroke="none"/><circle cx="16.4" cy="13.4" r="1" fill="currentColor" stroke="none"/>',
  catMusic16: '<rect x="2.75" y="5" width="18.5" height="14" rx="3.2"/><path d="M8.8 14.9V7.6l8.2-1.5v7.2"/><path class="acc" d="M8.8 7.6h8.2v1.9H8.8z"/><circle class="acc" cx="6.6" cy="14.9" r="2.3"/><circle class="acc" cx="14.8" cy="13.3" r="2.3"/>',
  catPrograms16: '<rect x="2.75" y="5" width="18.5" height="14" rx="3.2"/><path d="M2.75 8.6h18.5"/><circle cx="6.2" cy="6.8" r=".62" fill="currentColor" stroke="none"/><circle cx="8.9" cy="6.8" r=".62" fill="currentColor" stroke="none"/><rect class="acc" x="5.9" y="10.5" width="6" height="6" rx="1.4"/><rect class="acc" x="13.1" y="10.5" width="6" height="6" rx="1.4"/>',
  music: '<path d="M9 17.5V6.3l10-1.8v11"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  app: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9h17"/><path d="M6.6 6.8h.01M9 6.8h.01" stroke-width="2.2"/>',
  archive: '<path d="M12 3.3 20 7.4v9.2l-8 4.1-8-4.1V7.4z"/><path d="m4 7.4 8 4.1 8-4.1M12 11.5v9.2M8 5.3l8 4.1"/>',
  doc: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h6"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="m20.5 15.5-4.5-4.5-9.5 8.5"/>',
  file: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5"/>',
};
export type IconName = keyof typeof P | string;
/** `small` picks the 16 px variant when one exists (bigger fold wedge, no
 *  zipper dashes) — see the catXxx16 entries above. */
export const icon = (n: IconName, small = false): string => {
  const key = small ? `${n}16` : n;
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${P[key] || P[n] || P.file}</svg>`;
};

export interface Cat { color: string; icon: string; /** The generated two-tone family (sage accent on charcoal strokes);
  *  renders untinted — the category colour stays on dots and tiles. */
  tone?: "family" }
export const CATS: Record<string, Cat> = {
  Video: { color: "#8b5cf6", icon: "catVideo", tone: "family" },
  Music: { color: "#ec4899", icon: "catMusic", tone: "family" },
  Programs: { color: "#3b82f6", icon: "catPrograms", tone: "family" },
  Compressed: { color: "#f59e0b", icon: "catArchive", tone: "family" },
  Documents: { color: "#10b981", icon: "catDoc", tone: "family" },
  Images: { color: "#f97316", icon: "catPicture", tone: "family" },
  Other: { color: "#8b8f98", icon: "catOther", tone: "family" },
};
export const catInfo = (name: string | null | undefined): Cat => CATS[name ?? ""] || CATS.Other;

/** A file type's category: its extensions, and the folder "Sort by file type"
 *  saves it in (a name inside the download folder, or a full path). */
export interface Category { name: string; folder: string; extensions: string[] }
const BUILT_IN: [string, string][] = [
  ["Video", "mp4 mkv avi mov webm flv wmv m4v mpg mpeg 3gp ts"],
  ["Music", "mp3 wav flac aac ogg m4a opus wma"],
  ["Programs", "exe msi dmg pkg deb rpm apk appimage msix bat jar"],
  ["Compressed", "zip rar 7z tar gz tgz xz bz2 zst iso img"],
  ["Documents", "pdf doc docx xls xlsx ppt pptx odt txt rtf epub csv md"],
  ["Images", "jpg jpeg png gif webp svg bmp heic avif"],
];
/** The categories SwiftDL starts with (matches the backend). */
export const defaultCategories = (): Category[] => BUILT_IN.map(([name, e]) => ({ name, folder: name, extensions: e.split(" ") }));
const DEFAULTS = defaultCategories();

// The file-type gate (docs/spec-filetype-gate.md §5). Independent of the
// sorting categories above: editing a gate list never changes sorting, and
// vice versa. Same defaults as the extension's filetypes.js.
export interface FileTypeGroup { name: string; on: boolean; extensions: string[] }
const GATE_GROUPS: [string, string][] = [
  ["Videos", "mp4 mkv avi mov webm flv wmv m4v mpg mpeg 3gp ts mp3 wav flac aac ogg m4a opus wma"],
  ["Documents", "pdf doc docx xls xlsx ppt pptx odt txt rtf epub csv md"],
  ["Compressed", "zip rar 7z tar gz tgz xz bz2 zst iso img"],
  ["Pictures", "jpg jpeg png gif webp svg bmp heic avif"],
  ["Others", "exe msi dmg pkg deb rpm apk appimage msix bat jar"],
];
/** The gate groups SwiftDL starts with: all five on (spec §8.1 shape minus
 *  rev/pendingSync, which live in the extension's store only). */
export const defaultFileTypeGroups = (): FileTypeGroup[] => GATE_GROUPS.map(([name, e]) => ({ name, on: true, extensions: e.split(" ") }));
/** The order groups are searched in (first wins on an untidied duplicate). */
export const GROUP_ORDER = ["Videos", "Documents", "Compressed", "Pictures", "Others"];

// The gate's classify (spec §8.3), aligned with extension/filetypes.js: the
// truth table extension/tests/filetypes-fixture.json is asserted against both
// copies (tools/test_filetypes.cjs). The fixture is the spec.
const GATE_DEFAULTS = new Map(GATE_GROUPS.map(([name, e]) => [name, e.split(" ")] as const));
const normExt = (raw: unknown): string => String(raw ?? "").toLowerCase().trim().replace(/^\.+/, "");

/** The extension of a file name or address, or "" when there is none.
 *  Everything from the first "?" or "#" is parameters; a trailing dot is not
 *  an extension either ("archive.tar.gz."); dot-files like ".gitignore"
 *  have no extension. */
export function gateExtOf(name: string | null | undefined): string {
  const stem = String(name ?? "").split(/[?#]/)[0].split(/[\\/]/).pop() || "";
  const base = stem.replace(/\.+$/, "");
  const dot = base.lastIndexOf(".");
  if (dot < 1) return "";
  return normExt(base.slice(dot + 1));
}

/** Which of the five groups a file falls in (spec §8.3): the name's
 *  extension decides when a group lists it; a name with no extension (or
 *  one no group lists) falls back to the MIME type; anything still
 *  unrecognised is the catch-all. `groups` is the resolved store (spec §8.1
 *  shape); leave it out for the defaults. */
export function classify(filename: string | null | undefined, mime?: string | null, groups?: FileTypeGroup[] | Record<string, { on: boolean; extensions: string[] }>): string {
  const ext = gateExtOf(filename);
  if (ext) {
    // Tidy keeps the lists disjoint; where an untidied state lists the
    // extension in several groups, the group listing it by default wins —
    // a custom listing takes over only once the other group removes it
    // (fixture T11).
    let custom: string | null = null;
    for (const name of GROUP_ORDER) {
      const list = (groups as Record<string, { extensions: string[] }> | undefined)?.[name]?.extensions ?? GATE_DEFAULTS.get(name) ?? [];
      if (!list.map(normExt).includes(ext)) continue;
      if (GATE_DEFAULTS.get(name)?.includes(ext)) return name;
      custom ??= name;
    }
    if (custom) return custom;
  }
  const type = String(mime ?? "").toLowerCase().split(";")[0].trim();
  if (/^video\//.test(type) || /^audio\//.test(type)) return "Videos";
  if (type === "application/pdf" || type.startsWith("application/vnd.") || type.startsWith("text/")) return "Documents";
  if (/(zip|rar|7z|tar|gzip|bzip|xz|zstd|iso)/.test(type)) return "Compressed";
  if (/^image\//.test(type)) return "Pictures";
  // Everything else — x-msdownload, x-executable, an octet-stream with no
  // name to sniff, unknown types — is the catch-all group.
  return "Others";
}

/** The gate's decision for one group list: which group the file is in, and
 *  whether SwiftDL takes it over (spec §6). `groups` in the Settings shape
 *  (FileTypeGroup[]); a missing list means all-on defaults. */
export function takesOver(filename: string | null | undefined, groups?: FileTypeGroup[]): { group: string; takes: boolean } {
  const group = classify(filename, undefined, groups as Record<string, { on: boolean; extensions: string[] }> | undefined);
  const g = (groups || []).find((x) => x.name === group);
  return { group, takes: !groups || !groups.length ? true : g ? g.on : true };
}

/** The category a file name falls in, by extension. */
export function catOf(name: string | null | undefined, cats: Category[] = DEFAULTS): string {
  const e = (/\.([a-z0-9]{1,10})$/i.exec(name || "") || [])[1]?.toLowerCase() || "";
  return (e && cats.find((c) => c.extensions.includes(e))?.name) || "Other";
}

/** `dir` plus a subfolder, with the separator the folder already uses. A
 *  backslash on Linux made a folder literally named "Downloads\Video" (#26). */
export const inFolder = (dir: string, sub: string) => `${dir}${dir.includes("\\") && !dir.includes("/") ? "\\" : "/"}${sub}`;
/** A full path: /home/..., C:\..., or \\server\share. */
export const isAbsolute = (p: string) => /^([a-z]:[\\/]|[\\/])/i.test(p);

/** Where a file of this category is saved by default (matches the backend). */
export function catDir(s: { downloadDir: string; sortIntoCategories: boolean; categories?: Category[] }, cat: string): string {
  const folder = (s.categories || DEFAULTS).find((c) => c.name === cat)?.folder.trim() || "";
  if (!s.sortIntoCategories || !folder) return s.downloadDir;
  return isAbsolute(folder) ? folder : inFolder(s.downloadDir, folder);
}

const UNITS = ["B", "KB", "MB", "GB", "TB"];
/** A byte count as [number, unit]. */
export function parts(n: number | null | undefined): [string, string] {
  if (n == null || !isFinite(n)) return ["—", ""];
  let i = 0;
  while (n >= 1024 && i < UNITS.length - 1) { n /= 1024; i++; }
  return [i === 0 ? String(Math.round(n)) : n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : String(Math.round(n)), UNITS[i]];
}
export const bytes = (n: number | null | undefined): string => (n == null ? "—" : parts(n).join(" "));
export const speed = (b: number): string => (b > 0 ? `${bytes(b)}/s` : "—");
export function dur(sec: number): string {
  if (!isFinite(sec) || sec <= 0) return "—";
  sec = Math.ceil(sec);
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}h ${m}m` : m ? `${m}m ${s}s` : `${s}s`;
}
/** A short, relative time: "Just now", "5m ago", "3:42 PM", "Yesterday", "Nov 1". */
export function when(ms: number | null | undefined): string {
  if (!ms) return "";
  const d = new Date(ms), now = new Date();
  const mins = Math.round((now.getTime() - d.getTime()) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}
const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s: unknown): string => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
export const host = (url: string): string => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

const extOf = (name: string) => (/\.([a-z0-9]{1,5})$/i.exec(name) || [])[1]?.toUpperCase() || "";

/** A document icon, like Finder's: a page with a folded corner, the kind's
 *  symbol in the middle and the extension along the bottom. */
export function fileIcon(name: string, category?: string, size = 36): string {
  const c = catInfo(category || catOf(name));
  const e = extOf(name).slice(0, 4);
  return `<span class="ficon" style="--s:${size}px">
    <svg class="page" viewBox="0 0 32 40" aria-hidden="true"><path d="M3 1.5h18.5L30.5 10.5V37a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 37V3A1.5 1.5 0 0 1 3 1.5z"/><path class="fold" d="M21.5 1.5v7.5a1.5 1.5 0 0 0 1.5 1.5h7.5"/></svg>
    <span class="glyph">${icon(c.icon)}</span>${e ? `<span class="ext">${e}</span>` : ""}</span>`;
}


// One progress bar for the whole file. Each connection fills its own part
// of it, with a hairline where one part ends and the next begins, so the bar
// shows both overall progress and how the parts are going.
export function segBar(el: HTMLElement, size: number | null, segments: [number, number, number][] | undefined, pct: number) {
  const segs = size ? (segments || []).filter(([s, , e]) => e > s) : [];
  const fills: [number, number][] = segs.length ? segs.map(([s, p]) => [(s / size!) * 100, ((p - s) / size!) * 100]) : [[0, pct]];
  const marks = segs.slice(1).map(([s]) => (s / size!) * 100);
  if (el.childElementCount !== fills.length + marks.length) el.innerHTML = "<i></i>".repeat(fills.length) + "<b></b>".repeat(marks.length);
  fills.forEach(([l, w], k) => { const i = el.children[k] as HTMLElement; i.style.left = `${l}%`; i.style.width = `${w}%`; });
  marks.forEach((l, k) => { (el.children[fills.length + k] as HTMLElement).style.left = `${l}%`; });
}
