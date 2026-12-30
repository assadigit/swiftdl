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
  // The chevron family (§4 of the second live report's spec): the glyphs'
  // viewBoxes are SYMMETRIC about 12/12 — chevDown y 9→15 (was 9.5→15.5,
  // the measured 9.5/8.5 asymmetry that sat the ink visually low against
  // the button's centered text), chevUp the mirror, chevron x 9→15. The
  // fix is in the glyph definition so every site inherits it.
  chevron: '<path d="m9 6 6 6-6 6"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  chevUp: '<path d="m6 15 6-6 6 6"/>',
  // The sort handles' neutral mark (the modal's per-column sort, §6.3):
  // both arrows stacked, symmetric about 12 — the "sortable, not engaged"
  // hint; the engaged states ride chevUp/chevDown at 10px.
  sortPair: '<path d="m8 9 4-4 4 4"/><path d="m8 15 4 4 4-4"/>',
  // Session 3 (queue-control pack): the waiting rows' drag handle — a
  // six-dot grip, the established "this row moves" mark. The dots are
  // SOLID (fill overrides the icon set's fill=none stroke outline: an
  // outlined 1.4-unit dot stroked at 1.6 renders as a broken sub-pixel
  // ring at the grip's 14px scale — the VLM round's find) and sized to
  // stay crisp dots, not specks, at that scale.
  grip: '<g fill="currentColor" stroke="none"><circle cx="9" cy="5.75" r="1.5"/><circle cx="15" cy="5.75" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18.25" r="1.5"/><circle cx="15" cy="18.25" r="1.5"/></g>',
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
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5M4 16h16M10 19.5a2 2 0 0 0 4 0"/>',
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
  // The category family: the production set from Bundle A
  // (SWIFTDL-PLUS-BRANDING-ASSETS-v1, Session 5.1; sources preserved at
  // assets/swiftdl-plus/branding-v1/categories/). One 24×24 glyph per
  // category at the designed 1.8 stroke — the inner <g> pins it so the
  // per-site svg.ic stroke overrides thin only the non-family icons. The
  // glyphs render in the neutral muted grey of their site (owner decision,
  // DECISIONS.md #39 — the per-category colour tint was retired), and one
  // design serves all sizes: icon(name, true) simply falls back to it.
  catVideo: '<g stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9v6l5-3z" fill="currentColor" stroke="none"/></g>',
  catDoc: '<g stroke-width="1.8"><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 12h7M9 15h7M9 18h5"/></g>',
  catArchive: '<g stroke-width="1.8"><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M12 9v2m0 2v2m0 2v2"/></g>',
  catPicture: '<g stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 3 3 3-4 5 6"/></g>',
  catOther: '<g stroke-width="1.8"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></g>',
  catMusic: '<g stroke-width="1.8"><path d="M10 17V5l10-2v12"/><circle cx="7" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></g>',
  catPrograms: '<g stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M8 6.5h.01M11 6.5h.01"/></g>',
  // Session 25: the Torrents group's horseshoe magnet — the two poles and
  // their keeper bar, in the family's 1.8-stroke inner-<g> style (neutral
  // currentColor, DECISIONS #39).
  catTorrent: '<g stroke-width="1.8"><path d="M7 3.5v8.5a5 5 0 0 0 10 0V3.5"/><path d="M7 8h4M13 8h4"/></g>',
  music: '<path d="M9 17.5V6.3l10-1.8v11"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  app: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9h17"/><path d="M6.6 6.8h.01M9 6.8h.01" stroke-width="2.2"/>',
  archive: '<path d="M12 3.3 20 7.4v9.2l-8 4.1-8-4.1V7.4z"/><path d="m4 7.4 8 4.1 8-4.1M12 11.5v9.2M8 5.3l8 4.1"/>',
  doc: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h6"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="m20.5 15.5-4.5-4.5-9.5 8.5"/>',
  file: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5"/>',
  // Session 2 (queue-control pack): the Scheduled state's quiet clock —
  // the neutral "waiting for the allowed time" mark on the queue status.
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  // The torrent group manager (spec §9): the multi-file torrent's
  // badge — a stack of files, the family's stroke idiom.
  stack: '<rect x="8.5" y="4" width="11" height="14" rx="2"/><path d="M15.5 4H6.5a2 2 0 0 0-2 2v12"/>',
};
export type IconName = keyof typeof P | string;
/** `small` picks the 16 px variant when one exists (bigger fold wedge, no
 *  zipper dashes) — see the catXxx16 entries above. */
export const icon = (n: IconName, small = false): string => {
  const key = small ? `${n}16` : n;
  return `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${P[key] || P[n] || P.file}</svg>`;
};

export interface Cat { icon: string }
// Every glyph renders in its site's neutral muted grey (owner decision,
// 2026-12-15: per-format marks must be neutral and lowkey — never orange
// or any other colour; see DECISIONS.md #39, which retires the Session 5.1
// per-category tint and its --c plumbing).
export const CATS: Record<string, Cat> = {
  Video: { icon: "catVideo" },
  Music: { icon: "catMusic" },
  Programs: { icon: "catPrograms" },
  Compressed: { icon: "catArchive" },
  Documents: { icon: "catDoc" },
  Images: { icon: "catPicture" },
  Other: { icon: "catOther" },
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
  ["Torrents", "torrent"],
  ["Others", "exe msi dmg pkg deb rpm apk appimage msix bat jar"],
];
/** The gate groups SwiftDL starts with: all six on, Torrents the sixth
 *  (Session 25; spec §8.1 shape minus rev/pendingSync, which live in the
 *  extension's store only). */
export const defaultFileTypeGroups = (): FileTypeGroup[] => GATE_GROUPS.map(([name, e]) => ({ name, on: true, extensions: e.split(" ") }));
/** The order groups are searched in (first wins on an untidied duplicate).
 *  Torrents sits before Others — the catch-all stays last. */
export const GROUP_ORDER = ["Videos", "Documents", "Compressed", "Pictures", "Torrents", "Others"];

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

/** Which of the six groups a file falls in (spec §8.3): the name's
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

/** Whether the Torrents group is on — the rule magnet links follow on the
 *  interception surfaces (the clipboard offer here, the extension's magnet
 *  click; Session 25 §3). A missing group or list means on, the same
 *  missing-means-on fallback takesOver uses, so an older store is
 *  unaffected until the six-group push lands. */
export function torrentTakes(groups?: FileTypeGroup[]): boolean {
  const g = (groups || []).find((x) => x.name === "Torrents");
  return !groups || !groups.length ? true : g ? g.on : true;
}

/** The category a file name falls in, by extension. */
export function catOf(name: string | null | undefined, cats: Category[] = DEFAULTS): string {
  const e = (/\.([a-z0-9]{1,10})$/i.exec(name || "") || [])[1]?.toLowerCase() || "";
  return (e && cats.find((c) => c.extensions.includes(e))?.name) || "Other";
}

// Toolbar-refinement Session 02 — the pack's dimensional file-type artwork
// family, mapped onto the EXISTING classifier (never a parallel one). The
// pack ships 12 artwork keys: five row categories map one-to-one
// (video/music/program/archive/image), and the sub-artwork keys refine
// Documents/Other/custom rows BY EXTENSION ONLY where the classifier's own
// extension lists already draw that line — anything uncertain falls back
// to the category icon, never a guess (pack
// 03-Specification/FILE-TYPE-ICON-MAPPING.md).
// The lists follow that spec sheet exactly: csv rides spreadsheet (its
// text-row clause only applies "when not classified as spreadsheet", which
// it always is), and rtf stays on the document artwork (the mapping sheet's
// text row does not list it).
export type FtArt = "video" | "music" | "program" | "archive" | "image" | "document" | "spreadsheet" | "presentation" | "text" | "data" | "font" | "other";
const FT_BY_CATEGORY: Record<string, FtArt> = { Video: "video", Music: "music", Programs: "program", Compressed: "archive", Images: "image" };
const FT_SPREADSHEET = "xls xlsx xlsm ods csv tsv".split(" ");
const FT_PRESENTATION = "ppt pptx pptm odp key".split(" ");
const FT_TEXT = "txt md log json xml yaml yml ini toml".split(" ");
const FT_DATA = "db sqlite sqlite3 sql parquet avro orc".split(" ");
const FT_FONT = "ttf otf woff woff2 eot".split(" ");
const FT_SUB: [string[], FtArt][] = [[FT_SPREADSHEET, "spreadsheet"], [FT_PRESENTATION, "presentation"], [FT_TEXT, "text"], [FT_DATA, "data"], [FT_FONT, "font"]];

/** The artwork key a download row shows. The five categories the pack maps
 *  one-to-one keep their artwork whatever the extension — the classifier is
 *  authoritative. Documents, Other and custom user categories refine by
 *  extension where the mapping sheet draws a reliable line, then fall back
 *  to the category's own artwork (document / the neutral other) — never a
 *  guess, never a parallel classifier. */
export function ftArtOf(category: string, filename: string | null | undefined): FtArt {
  const direct = FT_BY_CATEGORY[category];
  if (direct) return direct;
  const e = (/\.([a-z0-9]{1,10})$/i.exec(filename || "") || [])[1]?.toLowerCase() || "";
  for (const [list, art] of FT_SUB) if (e && list.includes(e)) return art;
  return category === "Documents" ? "document" : "other";
}

/** The bundled artwork path for a key and theme (light/dark are separately
 *  tuned exports — never an inversion). The 256 px render is the base
 *  filename (`music.png`); rows use the 64 px export per the pack README
 *  ("64 px for compact list rows"). Paths are app-rooted (public/). */
export function ftArtPath(art: FtArt, theme: "light" | "dark", size: 512 | 256 | 128 | 64 = 64): string {
  return `icons/file-types/${theme}/${size === 256 ? art : `${art}-${size}`}.png`;
}

/** v2.2 correction (Session 11): the video row's artwork is a THUMBNAIL —
 *  a 16:9 landscape frame (the approved concept's video tile), not the
 *  category's document-style glyph. One theme-neutral SVG serves both
 *  themes; every other category keeps ftArtPath's PNG pair. */
export const FT_THUMB = "icons/file-types/video-thumb.svg";
export function ftRowArtPath(art: FtArt, theme: "light" | "dark"): string {
  return art === "video" ? FT_THUMB : ftArtPath(art, theme);
}

// Toolbar glass icon pack (v5.0.0) — the nine toolbar squares' artwork
// keys, the pack's own names. The premium 3D glass family ships as 18
// individually transparent RGBA PNGs (nine actions × light/dark — each
// theme its own tuned export, never an inversion), bundled byte-for-byte
// under icons/toolbar/{light,dark}/<key>.png and shown exactly as
// supplied (no filter, no tint, no crop; object-fit: contain keeps their
// aspect ratio inside the square art box). The After-Downloads square
// wears the pack's one After-Download artwork (the red-orange monitor
// with the neutral grey clock) in EVERY state: its state reads in the
// ring tint, the label colour, the tooltip and the popover's checkmark
// (afterChip), never in a recoloured icon. Clear List is the ninth tile.
export type TbPng = "new-download" | "start-queue" | "pause-queue" | "resume-queue" | "scheduler" | "speed-limit" | "after-download" | "open-downloads-folder" | "clear-list";
/** The After-Downloads popover's three option marks — the custom hybrid
 *  family's theme-baked SVGs (prohibit ring / red power ring / orange
 *  crescent) that tell the three options apart by meaning. The glass pack
 *  ships one After-Download artwork and no per-option marks, so these stay
 *  the popover's own; they never appear on a toolbar square. */
export type TbMark = "after-nothing" | "after-downloads-shutdown" | "after-downloads-standby";
export type TbArt = TbPng | TbMark;
const TB_PNG: ReadonlySet<string> = new Set<TbPng>(["new-download", "start-queue", "pause-queue", "resume-queue", "scheduler", "speed-limit", "after-download", "open-downloads-folder", "clear-list"]);

/** The bundled toolbar artwork path for a key and theme. The nine squares'
 *  glass PNGs are the pack's separately-tuned theme exports (fixed-color
 *  artwork, so the resolved theme's file is served — the same
 *  never-invert rule the file-type PNGs follow); the popover's three marks
 *  stay the theme-paired SVGs of the custom hybrid family. Paths are
 *  app-rooted (public/). */
export function toolbarArtPath(art: TbArt, theme: "light" | "dark"): string {
  return TB_PNG.has(art) ? `icons/toolbar/${theme}/${art}.png` : `icons/toolbar/svg/${theme}-${art}.svg`;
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

// The system dropdown is a plain white list on Windows. This keeps the
// <select> as the value holder but shows the choices in the app's own menu.
// Shared home (the Torrent UX Fixes lane, spec §4.2): born in download.ts
// for the New download window's category/quality selects, moved here so
// the main window's modal dropdowns render through the same component.
// The prototype descriptor is resolved lazily — util.ts loads in Node
// (the contract harness) where HTMLSelectElement does not exist.
let nativeValue: PropertyDescriptor | undefined;
export function styledSelect(sel: HTMLSelectElement) {
  if (sel.dataset.styled) return;
  nativeValue ??= Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!;
  sel.dataset.styled = "1";
  sel.hidden = true;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "dd";
  btn.id = `${sel.id}-btn`;
  if (sel.disabled) btn.disabled = true;
  sel.after(btn);
  // The chevron rides its own slot pinned to the button's right edge
  // (the owner's 2026-12-26 report: it floated mid-button after the
  // label text). space-between keeps the text left and the glyph right
  // at every width; the downward chevron needs no rotation.
  const label = () => { btn.innerHTML = `<span>${esc(sel.selectedOptions[0]?.text || "")}</span>${icon("chevDown")}`; };
  // Keep the button in step when code sets the value.
  Object.defineProperty(sel, "value", {
    get: () => nativeValue!.get!.call(sel),
    set: (v) => { nativeValue!.set!.call(sel, v); label(); },
  });
  label();
  // The menu's home layer (the owner's 2026-12-26 report: the menus
  // "didn't open" in the real app): a native <dialog> renders in the
  // browser's TOP LAYER, so a menu appended to document.body paints
  // behind the modal — present in the DOM (headless asserts passed)
  // but invisible to the user. The menu now appends inside the select's
  // own open dialog (the modal's stacking context), positioning against
  // the button's viewport rect unchanged (the .dd-menu is fixed).
  const menuHome = () => sel.closest("dialog[open]") ?? document.body;
  // A mousedown inside a draggable ancestor starts an HTML5 drag gesture
  // in the webview, which swallows the click before it lands on the
  // button (the "hard to click / not clickable at all" report). Stop the
  // propagation so the press stays a press.
  btn.addEventListener("mousedown", (e) => e.stopPropagation());
  btn.onclick = (e) => {
    e.stopPropagation();
    document.querySelector(".dd-menu")?.remove();
    const menu = document.createElement("div");
    menu.className = `menu dd-menu${sel.dataset.menuClass ? " " + sel.dataset.menuClass : ""}`;
    menu.innerHTML = [...sel.options].map((o, i) =>
      `<button type="button" data-i="${i}" data-v="${esc(o.value)}" class="${i === sel.selectedIndex ? "on" : ""}">${esc(o.text)}</button>`).join("");
    const home = menuHome();
    home.append(menu);
    const r = btn.getBoundingClientRect();
    const isFixed = getComputedStyle(menu).position === "fixed";
    if (!isFixed) {
      // An absolutely-positioned menu inside the dialog is placed from
      // the dialog's own origin — translate the viewport rect by it.
      const hr = home.getBoundingClientRect();
      menu.style.left = `${Math.min(r.left - hr.left, hr.width - menu.offsetWidth - 8)}px`;
      menu.style.top = "0px";
      const below = innerHeight - r.bottom - 8, above = r.top - 8;
      const down = menu.offsetHeight <= below || below >= above;
      menu.style.maxHeight = `${down ? below : above}px`;
      menu.style.top = down ? `${r.bottom - hr.top + 4}px` : `${r.top - hr.top - 4 - Math.min(menu.offsetHeight, above)}px`;
    } else {
      menu.style.minWidth = `${r.width}px`;
      menu.style.left = `${Math.min(r.left, innerWidth - menu.offsetWidth - 8)}px`;
      const below = innerHeight - r.bottom - 8, above = r.top - 8;
      const down = menu.offsetHeight <= below || below >= above;
      menu.style.maxHeight = `${down ? below : above}px`;
      menu.style.top = down ? `${r.bottom + 4}px` : `${r.top - 4 - Math.min(menu.offsetHeight, above)}px`;
    }
    (menu.querySelector(".on") as HTMLElement | null)?.scrollIntoView({ block: "nearest" });
    const close = () => { menu.remove(); document.removeEventListener("click", close); };
    menu.onclick = (ev) => {
      const b = (ev.target as HTMLElement).closest<HTMLElement>("[data-i]");
      if (!b) return;
      sel.selectedIndex = Number(b.dataset.i);
      label();
      sel.dispatchEvent(new Event("change"));
      close();
    };
    menu.addEventListener("mousedown", (ev) => ev.stopPropagation());
    setTimeout(() => document.addEventListener("click", close));
  };
}

// ---------- Session 2 (queue-control pack): the toolbar's queue state ----------
// Pure derivation of the aggregate queue view the main toolbar shows. The
// model is the backend's own: the items and settings the manager last
// pushed (api.ts mirrors). These functions stay standalone — no DOM, no
// imports — so the contract test runs them directly the way
// tools/test_filetypes.cjs runs the gate classifier, and the mock, the
// real backend and the tests all agree on one semantics.

/** The item fields the queue view reads. `pauseOrigin` arrives with
 *  Session 1's state; an older payload without it reads as "user". */
export interface QueueItemLike { status: string; pauseOrigin?: string }
/** The settings fields the queue view reads (api.ts `Settings`). */
export interface QueueSettingsLike { manualHold?: boolean; startAt: number; dailyStart: string; dailyEnd: string }
/** A queue command still awaiting the backend's acknowledgement. */
export type QueuePending = "start" | "pause" | "resume";

/** `HH:MM` of a moment, the shape the daily window and the Start-at picker
 *  speak. */
export const hhmmOf = (ms: number): string =>
  `${String(new Date(ms).getHours()).padStart(2, "0")}:${String(new Date(ms).getMinutes()).padStart(2, "0")}`;

/** Whether the daily download window is open — the exact mirror of the
 *  Rust scheduler's `daily_window_open` (manager.rs): empty or invalid
 *  times leave the queue unrestricted, `start == end` means always open,
 *  and a window that crosses midnight wraps. */
export function dailyWindowOpen(start: string, end: string, hhmm: string): boolean {
  const minute = (s: string): number | null => {
    const m = /^(\d{2}):(\d{2})$/.exec(s || "");
    if (!m) return null;
    const h = Number(m[1]), min = Number(m[2]);
    return h < 24 && min < 60 ? h * 60 + min : null;
  };
  const s = minute(start), e = minute(end), n = minute(hhmm);
  if (s === null || e === null || n === null || s === e) return true;
  return s < e ? n >= s && n < e : n >= s || n < e;
}

/** The next moment a closed daily window opens, in ms since epoch — the
 *  start time's next occurrence after `now`. Null when the window is open
 *  or unset (nothing to wait for). */
export function nextDailyOpen(start: string, end: string, now: number): number | null {
  if (dailyWindowOpen(start, end, hhmmOf(now))) return null;
  const m = /^(\d{2}):(\d{2})$/.exec(start || "");
  if (!m) return null;
  const d = new Date(now);
  d.setHours(Number(m[1]), Number(m[2]), 0, 0);
  if (d.getTime() <= now) d.setDate(d.getDate() + 1);
  return d.getTime();
}

// Session 4 (queue-control pack, spec §5.4): the scheduled shutdown's
// local date/time, as pure derivations the Settings form stages and the
// §20b matrix runs — never a second copy of the moment in the DOM.

/** The value a datetime-local input carries for a moment, in the user's
 *  local time: `YYYY-MM-DDTHH:mm`, or "" for no moment. */
export function localInputOf(ms: number): string {
  if (!ms) return "";
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** The moment a datetime-local value names, interpreted as LOCAL time
 *  (the input never carries an offset). 0 when the value is blank or
 *  does not name a real moment. */
export function parseLocalInput(v: string): number {
  const t = Date.parse(v);
  return Number.isNaN(t) ? 0 : t;
}

/** The scheduled shutdown's save-time problem, or null when the staged
 *  form may save: an armed schedule needs a real future local time —
 *  a past one can never fire, so the user is asked to move it or clear
 *  the switch, never silently saved as a shutdown that will not happen. */
export function shutdownProblem(on: boolean, at: number, now: number): string | null {
  if (!on) return null;
  if (!at) return "Pick a date and time for the scheduled shutdown, or turn it off.";
  if (at <= now) return "That time has already passed. Pick a new one, or turn the switch off.";
  return null;
}

/** The Date and time row's hint under the scheduled shutdown: the armed
 *  moment in the user's own words for their own clock, or what the row
 *  is waiting for. */
export function shutdownHint(on: boolean, at: number, now: number): string {
  if (!on) return "Your local time — SwiftDL+ turns the computer off once, at this moment";
  if (!at) return "Pick a local date and time";
  if (at <= now) return "That time has passed — pick a new one";
  return `At ${new Date(at).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} — SwiftDL+ pauses every download and turns the computer off`;
}

// Session 5 (queue-control pack, model doc §8): the countdown warning's
// pure derivations — the phrase under the precise local time and the
// live seconds counter, run by the §21b matrix and bound to the DOM by
// main.ts (never a second copy of the moment in the DOM: the deadline
// arrives on the shutdown-op event and the clock reads it).

/** The countdown dialog's explanatory line: what happened and the exact
 *  local moment the computer turns off. */
export function shutdownWarningText(at: number): string {
  return `Every download is paused and its progress saved. SwiftDL+ turns this computer off at ${new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}.`;
}

/** The countdown's seconds phrase — the ceiling of the remaining time so
 *  the counter never reads 0 while a second remains. */
export function countdownText(remainingMs: number): string {
  const s = Math.max(0, Math.ceil(remainingMs / 1000));
  return s === 1 ? "in 1 second" : `in ${s} seconds`;
}

/** The review gate's kind-driven labels (model doc §7): the title and the
 *  two resolutions whose wording depends on the parked action. */
export function reviewLabels(kind: string): { title: string; proceed: string; cancel: string } {
  if (kind === "close") return { title: "Close SwiftDL+ anyway?", proceed: "Close anyway", cancel: "Don't close" };
  if (kind === "sleep") return { title: "Sleep anyway?", proceed: "Sleep anyway", cancel: "Don't sleep" };
  return { title: "Shut down anyway?", proceed: "Shut down anyway", cancel: "Don't shut down" };
}

export type QueueState = "running" | "paused" | "scheduled" | "idle" | "pausing" | "resuming";
export interface QueueView {
  state: QueueState;
  /** The state word alone (Running / Paused / …) — the live-region text. */
  word: string;
  /** The aggregate counts after the state word ("" when there is nothing
   *  to add — Idle with no work, the transition words). */
  counts: string;
  active: number; waiting: number; userPaused: number;
  /** The next moment the schedule allows a start, when one gates (ms). */
  nextStart: number | null;
  /** The three commands' availability (spec §3.3). */
  canStart: boolean; canPause: boolean; canResume: boolean;
}

const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** The next-start label: the time on the day it lands, the weekday too
 *  when it is another day (the Settings Start-at hint's own shape). */
export function fmtNextStart(ms: number, now: number): string {
  const d = new Date(ms);
  const t = hhmmOf(ms);
  return d.toDateString() === new Date(now).toDateString() ? t : `${WD[d.getDay()]} ${t}`;
}

// ---------- the natural filename comparator (the torrent modal's sort) ----------
// TORRENT-MODAL-SORT-AND-POLISH-SPEC §6.2 — the owner's examples are the
// QA table: S01E01 < S01E02 < S01E10 (the episodic convention dominant,
// season-major/episode-minor), File 1 < File 2 < File 10 (numeric runs,
// never lexicographic), part 1/2/3, File I < File IV < File V1 (roman
// numerals on word boundaries — "Vive" is never 5), File Alpha < File
// Beta (the spelled Greek letters), plain text by localeCompare. Pure,
// no DOM — the contract harness runs this in Node.

/** The episodic convention: S01E01, s1e1, s01e01e02 (multi-episode). */
const EPI = /s(\d{1,4})e(\d{1,4})(?:e(\d{1,4}))?/i;
// Roman numerals as STANDALONE tokens, the practical range 1–39,
// case-insensitive — built from the tens and units so no entry is a
// typo. A letters run is one token, so "Vive"/"mix" never match.
// u runs from 0 so the pure tens land too (x/xx/xxx = 10/20/30) —
// starting at 1 skipped them and "File X" sorted as text (spec §6.2's
// 1–39 range, found in the Session N+17 spec sweep).
const ROMAN: Record<string, number> = {};
{
  const U = ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix"];
  for (let t = 0; t <= 3; t++) for (let u = 0; u <= 9; u++) {
    const s = "x".repeat(t) + U[u];
    if (s) ROMAN[s] = t * 10 + u;
  }
}
// The spelled Greek letters' alphabet positions (alpha=0 … omega=23).
const GREEK: Record<string, number> = {};
["alpha", "beta", "gamma", "delta", "epsilon", "zeta", "eta", "theta", "iota", "kappa",
  "lambda", "mu", "nu", "xi", "omicron", "pi", "rho", "sigma", "tau", "upsilon",
  "phi", "chi", "psi", "omega"].forEach((g, i) => { GREEK[g] = i; });

export type FileTok = { t: "epi"; s: number; e: number; e2: number } | { t: "num"; n: number } | { t: "text"; s: string };

/** The natural-sort key: the episodic pattern (dominant, position 0)
 *  then the name's runs — digits compare numerically, letters by
 *  localeCompare; roman numerals and the spelled Greek letters become
 *  their ordinal values. */
export function fileOrderKey(name: string): FileTok[] {
  const lower = name.toLowerCase();
  const key: FileTok[] = [];
  const m = EPI.exec(lower);
  if (m) key.push({ t: "epi", s: Number(m[1]), e: Number(m[2]), e2: m[3] ? Number(m[3]) : 0 });
  for (const run of lower.matchAll(/[\p{L}]+|[\p{N}]+/gu)) {
    const tok = run[0];
    if (/^[\p{N}]+$/u.test(tok)) key.push({ t: "num", n: Number(tok) });
    else if (ROMAN[tok] != null) key.push({ t: "num", n: ROMAN[tok] });
    else if (GREEK[tok] != null) key.push({ t: "num", n: GREEK[tok] });
    else key.push({ t: "text", s: tok });
  }
  return key;
}

/** Natural filename order: the episodic pattern first (a name carrying
 *  SxxEyy sorts before one without — the season's episodes lead), then
 *  run by run — numbers before words, numbers numerically, words by
 *  localeCompare; the raw string is the deterministic last resort. */
export function compareFiles(a: string, b: string): number {
  const ka = fileOrderKey(a), kb = fileOrderKey(b);
  const rank = (t: FileTok) => (t.t === "epi" ? 0 : t.t === "num" ? 1 : 2);
  const n = Math.min(ka.length, kb.length);
  for (let i = 0; i < n; i++) {
    const ta = ka[i], tb = kb[i];
    if (ta.t !== tb.t) return rank(ta) - rank(tb);
    if (ta.t === "epi" && tb.t === "epi") {
      const d = ta.s - tb.s || ta.e - tb.e || ta.e2 - tb.e2;
      if (d) return d;
    } else if (ta.t === "num" && tb.t === "num") {
      const d = ta.n - tb.n;
      if (d) return d;
    } else if (ta.t === "text" && tb.t === "text") {
      const d = ta.s.localeCompare(tb.s);
      if (d) return d;
    }
  }
  return ka.length - kb.length || a.localeCompare(b);
}

/** Derive the toolbar's aggregate queue view (queue-control pack spec
 *  §3.2/§3.3). Pure — a function of the authoritative items, settings,
 *  the clock and the local transition guard. Transition states come
 *  first: a pause is in flight while the hold is set and transfers are
 *  still acknowledging their stop (the engine's checkpoint, never a UI
 *  guess), and success is never announced before it happened. Running
 *  means transfers are actually moving — a closed schedule with nothing
 *  running reads Scheduled, never a false Running. */
export function queueView(items: QueueItemLike[], s: QueueSettingsLike, now: number, pending: QueuePending | null = null): QueueView {
  const active = items.filter((i) => i.status === "downloading").length;
  // Session 8 (DOWNLOAD-LATER-BASKET-SPEC §2): the queue's own work is
  // what Start queue acts on — waiting downloads plus the later basket
  // (paused/later). The hold's work stays out of "waiting" (the pack's
  // pinned reading: held is held, not waiting) and the user's pauses
  // stay their own count.
  const waiting = items.filter((i) => i.status === "queued" || (i.status === "paused" && i.pauseOrigin === "later")).length;
  const userPaused = items.filter((i) => i.status === "paused" && (i.pauseOrigin ?? "user") === "user").length;
  const held = !!s.manualHold;
  const startAtHeld = s.startAt > now;
  const windowClosed = !dailyWindowOpen(s.dailyStart, s.dailyEnd, hhmmOf(now));
  // Both constraints must pass before a start is allowed, so the next
  // allowed moment is the later of the two when both gate.
  const gates: number[] = [];
  if (startAtHeld) gates.push(s.startAt);
  const dailyNext = nextDailyOpen(s.dailyStart, s.dailyEnd, now);
  if (dailyNext !== null) gates.push(dailyNext);
  const nextStart = gates.length ? Math.max(...gates) : null;
  const busy = pending !== null;

  let state: QueueState;
  if (pending === "resume") state = "resuming";
  else if (pending === "pause" || (held && active > 0)) state = "pausing";
  else if (held) state = "paused";
  else if (active > 0) state = "running";
  else if (waiting > 0 && (startAtHeld || windowClosed)) state = "scheduled";
  else state = "idle";

  // Session 14 (the owner's ask): the waiting count appears only when
  // something is actually waiting — "Running · 1 active", never
  // "Running · 1 active · 0 waiting". The paused reading keeps its
  // spec-pinned "0 active" lead (§3.2) but drops a zero waiting segment
  // the same way; Idle's waiting count was already conditional.
  let counts = "";
  if (state === "running") counts = `${active} active${waiting ? ` · ${waiting} waiting` : ""}`;
  else if (state === "paused") counts = `0 active${waiting ? ` · ${waiting} waiting` : ""}${userPaused ? ` · ${userPaused} paused` : ""}`;
  else if (state === "scheduled" && nextStart !== null) counts = `starts at ${fmtNextStart(nextStart, now)}`;
  else if (state === "idle" && waiting) counts = `${waiting} waiting`;

  // The three commands (spec §3.3 + Session 8's decision b): all
  // visible, each enabled only where it can act, and every one guarded
  // while a transition is in flight. Start no longer requires an empty
  // queue — instant work is not queue work, so the button lights
  // whenever the queue class has work, even while transfers run; the
  // ceiling still decides how many actually start. Resume also waits
  // out the pause transition — releasing the hold while stops are
  // still acknowledging would land their ownership after the release
  // and strand them (the race the state model's table guards).
  const canPause = !held && active > 0 && !busy;
  const canResume = held && active === 0 && !busy;
  const canStart = !held && waiting > 0 && !startAtHeld && !windowClosed && !busy;

  const word = { running: "Running", paused: "Paused", scheduled: "Scheduled", idle: "Idle", pausing: "Pausing…", resuming: "Resuming…" }[state];
  return { state, word, counts, active, waiting, userPaused, nextStart, canStart, canPause, canResume };
}

// ---------- Toolbar-refinement Session 04: the four-state activity indicator ----------
// DECISIONS.md "Activity indicator" + MASTER-SPEC "Status indicator" +
// TECHNICAL-BEHAVIOR.md "Activity indicator precedence": exactly four
// aggregate display states — Idle / Downloading / Paused / Waiting —
// derived from the same authoritative inputs as queueView, never from
// the queue's Running alone. A queue can sit unheld with nothing
// transferring (schedule closed, between scheduler ticks, only the
// Download-later basket): that reads Waiting, never a false
// Downloading. Scheduled work never paints green — its "starts at …"
// detail rides the summary text beside the Waiting dot.

/** The four approved aggregate display states (the visual buckets). */
export type ActivityState = "idle" | "downloading" | "paused" | "waiting";

/** The pack precedence, pure over the authoritative items and settings:
 *  1. Downloading — at least one transfer is actually transferring
 *     bytes (status "downloading" is the backend's authoritative
 *     active-transfer truth, api.ts's Item.status).
 *  2. Paused — the manual global hold is active with nothing
 *     transferring, or (no hold) every remaining download is an
 *     individual user pause: all eligible work intentionally parked.
 *  3. Waiting — eligible queued work (the waiting set plus the
 *     Download-later basket, the Session 8 inclusion) with nothing
 *     transferring and no hold.
 *  4. Idle — nothing active and nothing eligible waiting (completed
 *     and failed items are terminal, not waiting work). */
export function activityOf(items: QueueItemLike[], s: QueueSettingsLike): ActivityState {
  if (items.some((i) => i.status === "downloading")) return "downloading";
  if (s.manualHold) return "paused";
  if (items.some((i) => i.status === "queued" || (i.status === "paused" && i.pauseOrigin === "later"))) return "waiting";
  if (items.some((i) => i.status === "paused" && (i.pauseOrigin ?? "user") === "user")) return "paused";
  return "idle";
}

/** The chip's whole reading in one pure derivation: the four-state
 *  bucket (the dot style and the chip's state class) plus the richer
 *  summary text — TECHNICAL-BEHAVIOR.md: "the four approved visual
 *  categories are only visual buckets; exact accessible status text
 *  may retain richer detail". The counts keep the queue-control spec's
 *  pinned shapes (active/waiting/paused counts, the later basket
 *  inside waiting, "0 active" lead under the hold, the schedule's
 *  next start when it gates). The command transitions keep their
 *  honest words (Pausing… / Resuming…) with the DOT following the
 *  pure bucket: bytes still acknowledging their stop are still moving,
 *  so the green holds until the last acknowledgement lands — the
 *  indicator never announces a pause that has not happened yet. */
export interface ActivityChip {
  /** The visual bucket (the dot style + the chip's state class). */
  state: ActivityState;
  /** The displayed word: the bucket's own word, or the honest
   *  transition word while a queue command is in flight. */
  word: string;
  /** The richer counts after the word ("" when there is nothing
   *  to add — Idle, the transition words). */
  counts: string;
}

const ACT_WORD: Record<ActivityState, string> = { downloading: "Downloading", paused: "Paused", waiting: "Waiting", idle: "Idle" };

export function activityChip(items: QueueItemLike[], s: QueueSettingsLike, now: number, pending: QueuePending | null = null): ActivityChip {
  const v = queueView(items, s, now, pending);
  const state = activityOf(items, s);
  if (v.state === "pausing" || v.state === "resuming") return { state, word: v.word, counts: "" };
  let counts = "";
  if (state === "downloading") counts = `${v.active} active${v.waiting ? ` · ${v.waiting} waiting` : ""}`;
  else if (state === "paused") {
    counts = s.manualHold
      ? `0 active${v.waiting ? ` · ${v.waiting} waiting` : ""}${v.userPaused ? ` · ${v.userPaused} paused` : ""}`
      : `${v.userPaused} paused`;
  } else if (state === "waiting") {
    counts = v.nextStart !== null ? `starts at ${fmtNextStart(v.nextStart, now)}` : String(v.waiting);
  }
  return { state, word: ACT_WORD[state], counts };
}

// ---------- Toolbar-refinement Session 05: the limiter/scheduler entry states ----------
// DECISIONS.md "Speed Limiter": "Sidebar and toolbar are two views of one
// source of truth; no duplicated settings. Display the active limit in
// tooltip or compact selected-state treatment without making the square
// button wider." The two pure derivations below ARE that one source: the
// Network card chip, the toolbar square's tooltip/accessible name, its
// compact on-state and the QA all read them — never a second formatting
// or derivation site in the renderer. They stay standalone like the
// Session 04 selectors so the contract test runs them directly.

/** The speed-limit reading both surfaces paint: `active` is the
 *  active/unlimited truth (0 = unlimited, always explicit — never a
 *  stale previous limit masquerading as "off"), `label` the value in
 *  the exact form the app's established surfaces use ("No limit" /
 *  "≤ 5.00 MB/s" — the same bytes() formatting the limit menu and the
 *  Network chip have always used). */
export interface LimitChip { active: boolean; label: string }

export function limitChip(kib: number): LimitChip {
  return { active: kib > 0, label: kib > 0 ? `≤ ${bytes(kib * 1024)}/s` : "No limit" };
}

/** The scheduler's entry-state reading: `armed` while a schedule is
 *  actually configured (a still-pending start-at — the same
 *  `startAt > now` gate queueView holds — or a daily window with both
 *  times set, the only shape the Settings save gate accepts), `detail`
 *  the compact schedule specifics ("starts at 22:00", "daily window
 *  22:00–06:00", or both joined). No parallel scheduler: these derive
 *  from the same authoritative settings fields the queue's gating
 *  reads; a past start-at or a one-sided window is unrestricted, the
 *  same reading dailyWindowOpen gives the queue itself. */
export interface ScheduleChip { armed: boolean; detail: string }

export function scheduleChip(startAt: number, dailyStart: string, dailyEnd: string, now: number): ScheduleChip {
  const parts: string[] = [];
  if (startAt > now) parts.push(`starts at ${fmtNextStart(startAt, now)}`);
  if (dailyStart && dailyEnd) parts.push(`daily window ${dailyStart}–${dailyEnd}`);
  return { armed: parts.length > 0, detail: parts.join(" · ") };
}

// ---------- Toolbar-refinement Session 06: the After Downloads power state ----------
// DECISIONS.md "After Downloads": "A single stateful square icon button…
// Click opens a compact three-option popover: Do nothing, Shut down
// computer, Standby… Off/Do nothing: icon remains neutral/monochrome; no
// colored dot, badge or accent… Do not tint the entire button
// background." TECHNICAL-BEHAVIOR.md "After Downloads state machine":
// "Selecting a state is an immediate setting change… Tooltips, accessible
// name and menu checkmark describe the current state." The pure
// derivations below ARE that one state: the toolbar square's artwork,
// ring, label and tooltip/accessible name, the popover's checkmark, the
// Settings→Queue segment and the QA all read them — never a second
// derivation site. The stored value is the backend's own
// `settings.whenDone` (api.ts), the same field the Rust manager's
// one-shot post-download course consumes; nothing here fires, pauses or
// powers anything — execution stays the backend's completion-of-batch
// course (manager.rs `when_done_state`: paused/queued/downloading block,
// failures park at the review gate, `mem::replace(..., "nothing")` on
// fire — the never-an-unsafe-shortcut rule).

/** The three locked popover options. The Settings segment's fourth value
 *  "close" (Quit SwiftDL+) is deliberately NOT one of them — the popover
 *  stays three-option per the locked DECISIONS, and the selector reads it
 *  honestly below. */
export type AfterOption = "off" | "shutdown" | "standby";

/** The popover's option marks — the custom hybrid family's theme-aware SVGs
 *  stay the icon-color authority there: Off the neutral prohibit ring the
 *  approved concept draws on the "Do nothing" row (after-nothing, v2.2
 *  correction), Shutdown the red power ring, Standby the orange crescent.
 *  The SQUARE wears the glass pack's one After-Download artwork in every
 *  state (toolbar glass icon pack v5.0.0 ships no state variants): its
 *  state reads in the ring tint, the label colour, the tooltip and the
 *  popover's checkmark, never in a recoloured icon. */
export type AfterArt = TbMark;

/** The After Downloads reading every surface paints: `option` is the
 *  popover's checkmark target (the three locked options; `null` is the
 *  honest "none of the three is selected" — the stored value is the
 *  Settings-only "close"), `art` the square's artwork key (the pack's
 *  single After-Download artwork, the same in every state), `label` the
 *  popover/seg word, `title` the tooltip and accessible-name form, and
 *  `ring` the compact selected-state class the square takes. */
export interface AfterChip { option: AfterOption | null; art: "after-download"; label: string; title: string; ring: "t-after-shutdown" | "t-after-standby" | null }

/** The three locked popover options in their locked order, with the
 *  artwork and the stored value each selects. The popover, the QA and
 *  the contract all read this one list. */
export const AFTER_OPTIONS: { option: AfterOption; label: string; art: AfterArt; value: string }[] = [
  { option: "off", label: "Do nothing", art: "after-nothing", value: "nothing" },
  { option: "shutdown", label: "Shut down computer", art: "after-downloads-shutdown", value: "shutdown" },
  { option: "standby", label: "Standby", art: "after-downloads-standby", value: "sleep" },
];

export function afterChip(whenDone: string | null | undefined): AfterChip {
  const v = whenDone || "nothing";
  // The square's artwork is the pack's one After-Download file in every
  // branch (the glass pack has no state variants); the ring tint, the label
  // colour, the tooltip and the popover checkmark carry the state.
  if (v === "shutdown") return { option: "shutdown", art: "after-download", label: "Shut down computer", title: "After downloads — shut down computer", ring: "t-after-shutdown" };
  if (v === "sleep") return { option: "standby", art: "after-download", label: "Standby", title: "After downloads — standby", ring: "t-after-standby" };
  if (v === "close") {
    // "close" (Quit SwiftDL+) is a real armed action, but it is neither of
    // the popover's two power options — tinting its ring red or amber would
    // misreport it, so the square stays the neutral ring, the popover
    // shows no checkmark (none of the three is selected), and the tooltip
    // carries the truth. The smallest honest reconciliation of the
    // Settings-only fourth value (Session 01 audit, reconciliation note 3).
    return { option: null, art: "after-download", label: "Quit SwiftDL+", title: "After downloads — quit SwiftDL+ (chosen in Settings)", ring: null };
  }
  return { option: "off", art: "after-download", label: "Do nothing", title: "After downloads — do nothing", ring: null };
}

// ---------- Session 8 (DOWNLOAD-LATER-BASKET-SPEC §4): the sidebar's buckets ----------
// Pure derivations of the two redefined views, so the contract test runs
// them directly (the §18b pattern) and main.ts only binds DOM to them.
// Display buckets only — no arrangement here ever writes back into the
// execution priority (the pack's §4.1 rule).

/** The item fields the bucket derivations read. */
export interface BucketItem { status: string; pauseOrigin?: string | null }

/** In progress (spec §4): actively transferring, or stopped only for the
 *  moment by its user (the owner's "paused 5 minutes") or by the live
 *  shutdown operation. Waiting and postponed work live in the later
 *  view — "only shows items that are currently being actively
 *  downloaded", plus the temporary pauses the owner weighted to stay. */
export function inProgressView(i: BucketItem): boolean {
  if (i.status === "downloading") return true;
  if (i.status !== "paused") return false;
  const o = i.pauseOrigin ?? "user";
  return o === "user" || o === "shutdown";
}

/** Download later (spec §4): the queue's basket — work waiting its turn
 *  (queued), work postponed into the basket (born there or moved there),
 *  and work the manual hold stopped while it stands. The hold's work
 *  returns to In progress only by starting again; while it holds, this
 *  is where the queue's stopped work reads. */
export function laterView(i: BucketItem): boolean {
  return i.status === "queued" || (i.status === "paused" && (i.pauseOrigin === "later" || i.pauseOrigin === "globalhold"));
}

/** The row-slot/menu eligibility for Move to Download later (spec §4):
 *  transferring work, work waiting its turn, and paused-for-the-moment
 *  work (the user's or the hold's — a deliberate postpone takes any of
 *  them; the backend parks waiting work directly). Work already in the
 *  basket, the shutdown operation's pauses, failed and completed work
 *  are not eligible. The inline-buttons rework (the owner's state table)
 *  adds the waiting rows: "Waiting in queue: Start now, Download later,
 *  More" — so the row slot and the menus read the same eligibility, and
 *  move_to_later's waiting branch (parks in the basket) is the path. */
export function laterable(i: BucketItem): boolean {
  if (i.status === "downloading" || i.status === "queued") return true;
  if (i.status !== "paused") return false;
  const o = i.pauseOrigin ?? "user";
  return o === "user" || o === "globalhold";
}

// ---------- Session 3 (queue-control pack): the unified list's order ----------
// Pure derivations of the one continuous list's display order and the
// waiting queue's real positions — functions of the authoritative items
// the backend last pushed, never of the DOM. They stay standalone like
// the Session 2 queue helpers so the contract test (§19b) runs them
// directly, and main.ts only binds DOM to them. Two invariants live
// here, both pinned by tests: the waiting order these functions read is
// the scheduler's own execution priority (the items-vector order among
// the waiting — queuePositions/dropPosition/stepPosition all compute in
// that space), and NO display arrangement — this block order, a view
// filter, a search, or any future sort — ever writes back: the only
// mutation paths are the reorder commands (spec §4.1/§4.3).

/** The item fields the order derivations read. */
export interface OrderItem { id: number; status: string; addedAt: number; completedAt: number | null }

/** The one continuous list's display order (spec §4.1): currently
 *  running work first so it is easy to identify, the waiting work right
 *  behind it in its explicit queue order (the execution priority itself),
 *  then the stopped and finished records — each block keeping the
 *  arrangement the old grouped list had (paused/failed newest first,
 *  completed newest first). No section headings: the rows' own state
 *  treatments carry the structure. */
export function unifiedOrder<T extends OrderItem>(items: T[]): T[] {
  const rank = (s: string) => s === "downloading" ? 0 : s === "queued" ? 1 : s === "paused" ? 2 : s === "error" ? 3 : 4;
  const vec = new Map(items.map((i, n) => [i.id, n]));
  return [...items].sort((a, b) => {
    const ra = rank(a.status), rb = rank(b.status);
    if (ra !== rb) return ra - rb;
    if (a.status === "completed") return (b.completedAt || 0) - (a.completedAt || 0);
    if (a.status === "downloading" || a.status === "queued") return (vec.get(a.id) || 0) - (vec.get(b.id) || 0);
    return b.addedAt - a.addedAt;
  });
}

/** The real waiting positions, 1-based, in the scheduler's own order —
 *  the `Queued #N` chip's truth. Derived from the authoritative items
 *  array (its order among the waiting IS the execution priority), so a
 *  re-render after any display arrangement reports the same numbers. */
export function queuePositions(items: { id: number; status: string }[]): Map<number, number> {
  const pos = new Map<number, number>();
  let n = 0;
  for (const i of items) if (i.status === "queued") pos.set(i.id, ++n);
  return pos;
}

/** The target position (0-based among the waiting) for a drop of
 *  `draggedId` onto the `anchorId` row — `below` when the pointer sat in
 *  the anchor's lower half. Computed in the authoritative waiting order
 *  (not the visible one), so a view filter or search hiding rows between
 *  the two cannot misplace the move. Null when either id is not waiting
 *  any more — the mid-drag race answer: the drop resolves to nothing
 *  rather than corrupting the order. */
export function dropPosition(items: { id: number; status: string }[], draggedId: number, anchorId: number, below: boolean): number | null {
  if (!items.some((i) => i.id === draggedId && i.status === "queued") || !items.some((i) => i.id === anchorId && i.status === "queued")) return null;
  const without = items.filter((i) => i.status === "queued" && i.id !== draggedId);
  const at = without.findIndex((i) => i.id === anchorId);
  return at < 0 ? null : at + (below ? 1 : 0);
}

/** The target position (0-based among the waiting) for one Move up
 *  (delta -1) or Move down (delta +1) step, in the authoritative order.
 *  Null when the item is not waiting, or already at the step's edge. */
export function stepPosition(items: { id: number; status: string }[], id: number, delta: 1 | -1): number | null {
  const waiting = items.filter((i) => i.status === "queued");
  const cur = waiting.findIndex((i) => i.id === id);
  if (cur < 0) return null;
  const to = cur + delta;
  return to >= 0 && to < waiting.length ? to : null;
}

// ---------- the cross-block drag (the owner's 2026-12-25 ask) ----------
// Pure target derivations for the two block-crossing drops and the
// within-running display reorder, in the same authoritative space as the
// Session-3 helpers above: the UI only computes WHICH move a drop means,
// never writes an order itself. The same refuse-never-corrupt contract
// holds — a state that changed mid-drag resolves to null, and the
// backend's own refusal is the final answer.

/** The queue position (0-based among the waiting) a TRANSFERRING download
 * lands at when dropped onto a waiting row — the park: insert at the
 * anchor's index (the anchor's lower half = after it), clamped to the
 * queue's end. Null when either side lost its state mid-drag. */
export function parkPosition(items: { id: number; status: string }[], draggedId: number, anchorId: number, below: boolean): number | null {
  if (!items.some((i) => i.id === draggedId && i.status === "downloading") || !items.some((i) => i.id === anchorId && i.status === "queued")) return null;
  const waiting = items.filter((i) => i.status === "queued");
  const at = waiting.findIndex((i) => i.id === anchorId);
  return at < 0 ? null : Math.min(waiting.length, at + (below ? 1 : 0));
}

/** The display position (0-based among the transferring) a WAITING
 * download is promoted to when dropped onto a transferring row — the
 * Start-now drop: insert at the anchor's index (lower half = after),
 * clamped to the running block's end. The backend never seats a promote
 * behind another waiter. Null on any mid-drag state change. */
export function promotePosition(items: { id: number; status: string }[], draggedId: number, anchorId: number, below: boolean): number | null {
  if (!items.some((i) => i.id === draggedId && i.status === "queued") || !items.some((i) => i.id === anchorId && i.status === "downloading")) return null;
  const actives = items.filter((i) => i.status === "downloading");
  const at = actives.findIndex((i) => i.id === anchorId);
  return at < 0 ? null : Math.min(actives.length, at + (below ? 1 : 0));
}

/** The display position (0-based among the transferring) for a drop
 * within the running block — display order only. Null on state changes. */
export function activeDropPosition(items: { id: number; status: string }[], draggedId: number, anchorId: number, below: boolean): number | null {
  if (!items.some((i) => i.id === draggedId && i.status === "downloading") || !items.some((i) => i.id === anchorId && i.status === "downloading")) return null;
  const without = items.filter((i) => i.status === "downloading" && i.id !== draggedId);
  const at = without.findIndex((i) => i.id === anchorId);
  return at < 0 ? null : at + (below ? 1 : 0);
}

/** One Move up / Move down step within the running block (display
 * order). Null at the edges and for anything not transferring. */
export function activeStepPosition(items: { id: number; status: string }[], id: number, delta: 1 | -1): number | null {
  const actives = items.filter((i) => i.status === "downloading");
  const cur = actives.findIndex((i) => i.id === id);
  if (cur < 0) return null;
  const to = cur + delta;
  return to >= 0 && to < actives.length ? to : null;
}

// ---------- the paste prompt (the owner's Ctrl+V ask) ----------
// The plain-text link rules and the classification label, pure so the
// contract test runs them directly (the §18b pattern). Both live here so
// the mock, the prompt and any future surface read ONE rule set.

/** The http(s) link(s) plain text carries: one URL, or multi-line text
 * where EVERY non-empty line is one http(s) URL. Anything else — mixed
 * text, prose around a link, non-http schemes (magnet: and ftp: wait for
 * a future extension, honestly noted), an empty or unreadable clipboard,
 * or an absurd length — reads as null: the prompt stays COMPLETELY
 * silent, never a guess. */
export function pastedLinks(text: string | null | undefined): string[] | null {
  if (!text) return null;
  const t = text.trim();
  if (!t || t.length > 10_000) return null;
  const lines = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length || lines.some((l) => !/^https?:\/\/\S+$/i.test(l))) return null;
  return lines;
}

const DL_LINK_EXT = /\.(zip|rar|7z|tar|gz|tgz|bz2|xz|iso|exe|msi|dmg|pkg|apk|deb|rpm|bin|pdf|mp3|flac|wav|ogg|m4a|mp4|mkv|webm|mov|avi|doc|docx|xls|xlsx|ppt|pptx|epub|jar)([?#].*)?$/i;
const DL_LINK_HOST = /(^|\.)(dl\.dropboxusercontent\.com|drive\.google\.com|docs\.google\.com|sourceforge\.net|mediafire\.com|cdn\.discordapp\.com)$/i;

/** The classification LABEL only — both actions are offered either way:
 * "download" when the URL points at a file (a common download extension
 * on its path, or a known direct-download host — GitHub's
 * releases/download, Dropbox's direct host, Google Drive's uc/export,
 * SourceForge, MediaFire), plain "link" otherwise — SwiftDL+ can attempt
 * any http(s) URL, so nothing is ever refused on the label's say-so. */
export function classifyLink(url: string): "download" | "link" {
  try {
    const u = new URL(url);
    if (DL_LINK_EXT.test(u.pathname)) return "download";
    if (DL_LINK_HOST.test(u.hostname) || /\/releases\/download\//.test(u.pathname) || /^\/uc\b|^\/export\b/.test(u.pathname)) return "download";
  } catch { /* not parseable — a plain link at best */ }
  return "link";
}
