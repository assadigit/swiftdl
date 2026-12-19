// SwiftDL file-type gate: which of the six groups a file belongs to
// (Torrents joined as the sixth in Session 25).
//
// One algorithm (docs/spec-filetype-gate.md §8.3), shared by the service
// worker (importScripts), the popup (script tag) and the content scripts
// (manifest list). Pure data and functions only: no chrome.* calls here.
// The truth table for classify() is extension/tests/filetypes-fixture.json;
// every test runner asserts it row for row. The fixture is the spec.

const SwiftDLFileTypes = (() => {
  // Spec §5. Same defaults as the sorting categories, but independent
  // lists: editing a gate list never changes sorting, and vice versa.
  const GROUPS = {
    Videos: ["mp4", "mkv", "avi", "mov", "webm", "flv", "wmv", "m4v", "mpg", "mpeg", "3gp", "ts",
      "mp3", "wav", "flac", "aac", "ogg", "m4a", "opus", "wma"],
    Documents: ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "odt", "txt", "rtf", "epub", "csv", "md"],
    Compressed: ["zip", "rar", "7z", "tar", "gz", "tgz", "xz", "bz2", "zst", "iso", "img"],
    Pictures: ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp", "heic", "avif"],
    Torrents: ["torrent"],
    Others: ["exe", "msi", "dmg", "pkg", "deb", "rpm", "apk", "appimage", "msix", "bat", "jar"],
  };

  // The order groups are searched in. Tidy keeps the lists disjoint, so the
  // order only matters for untidied states (see classify). Torrents sits
  // before Others — the catch-all stays last.
  const ORDER = ["Videos", "Documents", "Compressed", "Pictures", "Torrents", "Others"];

  // A fresh copy of the six groups, all on (the storage shape of spec §8.1).
  function defaultGroups() {
    const groups = {};
    for (const name of ORDER) groups[name] = { on: true, extensions: [...GROUPS[name]] };
    return groups;
  }

  // The whole fileTypes store a fresh extension starts with (spec §8.1).
  function defaultFileTypes() {
    return { rev: 0, pendingSync: false, groups: defaultGroups() };
  }

  // "MP4", ".zip " and "RAR" all become "mp4", "zip", "rar".
  function normalizeExt(raw) {
    return String(raw ?? "").toLowerCase().trim().replace(/^\.+/, "");
  }

  // The extension of a file name or address, or "" when there is none.
  // Everything from the first "?" or "#" is parameters, not part of the
  // name; a trailing dot is not an extension either ("archive.tar.gz.").
  function extOf(name) {
    const stem = String(name ?? "").split(/[?#]/)[0].split(/[\\/]/).pop() || "";
    const base = stem.replace(/\.+$/, "");
    const dot = base.lastIndexOf(".");
    if (dot < 1) return ""; // no dot, or a dot-file like ".gitignore": no extension
    return normalizeExt(base.slice(dot + 1));
  }

  // Spec §8.3. The name's extension decides when a group lists it; a name
  // with no extension (or one no group lists) falls back to the MIME type;
  // anything still unrecognised is the catch-all. `groups` is the resolved
  // store (spec §8.1); leave it out for the defaults.
  function classify(filename, mime, groups) {
    const ext = extOf(filename);
    if (ext) {
      // Tidy keeps the lists disjoint, so normally exactly one group lists
      // the extension. Where an untidied state lists it in several, the
      // group that lists it by default wins — a custom listing only takes
      // over once the other group removes it (spec §12 T11).
      let custom = null;
      for (const name of ORDER) {
        const list = (groups?.[name]?.extensions ?? GROUPS[name]) || [];
        if (!list.map(normalizeExt).includes(ext)) continue;
        if (GROUPS[name].includes(ext)) return name;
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

  return { GROUPS, ORDER, defaultGroups, defaultFileTypes, normalizeExt, extOf, classify };
})();
