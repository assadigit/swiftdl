#!/usr/bin/env node
// Release notes in the owner's chosen style (v0.13.23 onwards; the model is
// https://github.com/armanlife/arman-vpn-client/releases/tag/v1.0.24):
//
//   <release name: "SwiftDL X.Y.Z">
//   ## ✨ What's Changed
//   - **Topic:** one terse sentence.          ← CHANGELOG.md's [X.Y.Z] bullets
//   ## Download
//   <table> System | Download, one row per system, every asset a
//   colour-coded shields.io badge (Windows blue / macOS black / AppImage
//   orange / DEB red / RPM blue-grey), badges inside a cell separated by
//   <br>, exactly like the model. Two quiet lines follow the table
//   (SHA256SUMS + the Linux silent lane).
//
// Badges link to the TAG-pinned asset URLs, never `releases/latest/download`:
// SwiftDL releases go out as pre-releases and `latest` stays on the build the
// owner promoted (the verify-first policy), so a latest/download link would
// serve the wrong files.
//
// Usage: GH_TOKEN=<token> node scripts/release-notes.mjs v0.13.24
//        [--name "SwiftDL 0.13.24"]   (default "SwiftDL <version>")
//        [--json]                     (print {name, body} for the publisher)
// The release's assets come from the GitHub API (a draft is found by listing,
// since the by-tag endpoint hides drafts); the bullets come from CHANGELOG.md.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const argv = process.argv.slice(2);
const tag = argv.find((a) => /^v?\d/.test(a));
const NAME = argv.includes("--name") ? argv[argv.indexOf("--name") + 1] : null;
const JSON_OUT = argv.includes("--json");
if (!tag) { console.error("usage: GH_TOKEN=… node scripts/release-notes.mjs vX.Y.Z [--name …] [--json]"); process.exit(2); }
const version = tag.replace(/^v/, "");
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TOKEN = process.env.GH_TOKEN || process.env.SWIFTDL_TOKEN || "";
const API = "https://api.github.com/repos/assadigit/swiftdl";

// One badge per asset we place in the table: [row, label, message, color, logo].
const PLACEMENTS = [
  [/_x64-setup\.exe$/, "Windows", "Setup", "x64", "0550ae", "windows"],
  [/_arm64_installer\.exe$/, "Windows", "Setup", "ARM64", "0969da", "windows"],
  [/_x64_en-US\.msi$/, "Windows", "MSI", "x64", "218bff", "windows"],
  [/_arm64_en-US\.msi$/, "Windows", "MSI", "ARM64", "54aeff", "windows"],
  [/_universal\.dmg$/, "macOS", "DMG", "Universal", "24292f", "apple"],
  [/^SwiftDL_universal\.app\.tar\.gz$/, "macOS", "App", "Archive", "57606a", "apple"],
  [/_amd64\.AppImage$/, "Linux", "AppImage", "x64", "d1580a", "linux"],
  [/_amd64\.deb$/, "Linux", "DEB", "x64", "a80030", "debian"],
  [/\.x86_64\.rpm$/, "Linux", "RPM", "x86_64", "294172", "fedora"],
  [/^swiftdl-extension\.zip$/, "Browser extension", "Chromium", "Extension", "4285f4", "chrome"],
  [/^swiftdl-firefox\.xpi$/, "Browser extension", "Firefox", "Extension", "ff7139", "firefox"],
];
const esc = (t) => t.replace(/_/g, "__").replace(/-/g, "--"); // shields.io escaping in badge text

async function getJSON(url) {
  const res = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}`, Accept: "application/vnd.github+json" } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.json();
}
async function releaseOf(t) {
  try { return await getJSON(`${API}/releases/tags/${t}`); }
  catch { // drafts are hidden from the by-tag endpoint — find it by listing
    const rels = await getJSON(`${API}/releases?per_page=50`);
    const hit = rels.filter((r) => r.tag_name === t);
    if (hit.length !== 1) throw new Error(`no single release for ${t} (found ${hit.length})`);
    return hit[0];
  }
}

const rel = await releaseOf(tag);
const names = rel.assets.map((a) => a.name).sort();
const rows = new Map(PLACEMENTS.map(([, system]) => [system, []]));
const placed = new Set();
for (const [re, system, label, message, color, logo] of PLACEMENTS) { // the table's order, per row and within a cell: Setup x64 first, like the model release
  const name = names.find((n) => re.test(n));
  if (!name) continue;
  const badge = `https://img.shields.io/badge/${esc(label)}-${esc(message)}-${color}?logo=${logo}&logoColor=white`;
  rows.get(system).push(`<a href="https://github.com/assadigit/swiftdl/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(name)}"><img src="${badge}" alt="${label} ${message}"></a>`);
  placed.add(name);
}
const order = ["Windows", "macOS", "Linux", "Browser extension"].filter((s) => rows.get(s).length);
const table = `<table>\n<thead>\n<tr><th>System</th><th>Download</th></tr>\n</thead>\n<tbody>\n` +
  order.map((system) => `<tr><td>${system}</td><td>${rows.get(system).join("<br>")}</td></tr>`).join("\n") +
  `\n</tbody>\n</table>`;

// The bullets: CHANGELOG.md's [X.Y.Z] section, its bullet lines joined and the
// subheading lines dropped (Keep-a-Changelog bullets already carry the
// **Topic:** lead the style wants).
const text = readFileSync(join(ROOT, "CHANGELOG.md"), "utf8");
const heading = `## [${version}] `;
let at = text.startsWith(heading) ? 0 : text.indexOf(`\n${heading}`);
if (at > 0) at += 1;
if (at < 0) { console.error(`CHANGELOG.md has no [${version}] section`); process.exit(1); }
const nextHeading = text.indexOf("\n## [", at + 1);
const section = text.slice(at, nextHeading === -1 ? undefined : nextHeading);
const bullets = [];
for (const line of section.split("\n")) {
  if (/^-\s/.test(line)) bullets.push(line.trim());
  else if (bullets.length && /^\s+\S/.test(line)) bullets[bullets.length - 1] += " " + line.trim();
}
if (!bullets.length) { console.error(`the [${version}] section carries no bullets`); process.exit(1); }

const extras = names.filter((n) => !placed.has(n));
const extraLine = extras.length
  ? `\nAlso attached: ${extras.map((n) => "`" + n + "`").join(", ")}${names.includes("SHA256SUMS.txt") ? " — SHA256SUMS.txt lists the SHA-256 of every asset" : ""}.`
  : "";
const body = `## ✨ What's Changed\n\n${bullets.join("\n")}\n\n## Download\n\n${table}\n${extraLine}
`;
const out = { name: NAME || `SwiftDL ${version}`, body };
if (JSON_OUT) console.log(JSON.stringify(out));
else { console.log(`# ${out.name}\n`); console.log(out.body); console.error(`assets placed: ${placed.size}/${names.length}; extras: ${extras.join(", ") || "none"}`); }
