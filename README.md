<div align="center">

<img src="app/icon.svg" width="88" alt="SwiftDL+" />

# SwiftDL+

### Every download, at full speed — the + edition.

SwiftDL+ is this repository's edition of [SwiftDL](https://github.com/harshsinghsv/swiftdl), the free, open-source download manager for Windows, macOS and Linux: the same many-connections engine underneath, with a redesigned interface, real queue control, notifications with sounds, and a hardened updater. [Everything it adds over the original is written down below.](#whats-different-in-swiftdl)

[![Latest release](https://img.shields.io/github/v/release/assadigit/swiftdl?style=flat-square&color=007aff&label=release)](https://github.com/assadigit/swiftdl/releases/latest)
[![Platforms](https://img.shields.io/badge/platforms-Windows%20%C2%B7%20macOS%20%C2%B7%20Linux-555?style=flat-square)](#download)
[![Built with Rust and Tauri](https://img.shields.io/badge/built_with-Rust_%2B_Tauri-dea584?style=flat-square&logo=rust&logoColor=white)](#how-it-works)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)

<br />

<img src="docs/assets/demo.gif" width="900" alt="Clicking Download on the Ubuntu website opens SwiftDL's New download window; after Start, the 5.9 GB file downloads over eight connections at about 29 MB/s" />

<sub>▶&nbsp; <a href="https://github.com/harshsinghsv/swiftdl/releases/download/v0.2.1/swiftdl-launch.mp4"><b>Watch the one-minute launch video</b></a></sub>

<br />
<br />

<a href="https://github.com/assadigit/swiftdl/releases/latest"><img src="https://img.shields.io/badge/Download_SwiftDL%2B-18181b?style=for-the-badge" alt="Download SwiftDL+" height="40" /></a>

[Why SwiftDL](#your-browser-is-the-bottleneck) · [What's different in +](#whats-different-in-swiftdl) · [Download](#download) · [Features](#features) · [How it works](#how-it-works) · [Browser extension](#browser-extension) · [FAQ](#faq) · [Build from source](#build-from-source)

</div>

---

## What's different in SwiftDL+

SwiftDL+ is forked from [the original SwiftDL by Harsh Singh](https://github.com/harshsinghsv/swiftdl) at v0.6.5 and built forward. The download engine — probing, segmentation, rebalancing, resume, speed limiting — is the original's, untouched, and every internal identifier is unchanged (`com.swiftdl.app`, the extension and native-messaging IDs, registry keys, app-data paths), so existing saves, profiles and extension setups carry straight over. What the + edition adds:

**The interface**

- **A new identity** (v0.9.0): a new app icon — four rounded vertical strokes over SwiftDL's chevron, with emerald and mint motion trails — through the whole Tauri pipeline, plus a designed glyph for each of the seven file categories (Video, Music, Programs, Compressed, Documents, Images, Other), one palette everywhere from the sidebar rows to Settings.
- **A warmer theme pair** (v0.8.0): light mode is warm mineral — stone surfaces, graphite text — and dark mode is comfortable neutral graphite with no navy cast. One green primary-action family across both themes.
- **Rounder, more spacious buttons** (v0.9.10): a single radius ladder and taller paddings across the app; the main CTAs carry a milder green with a subtle gradient, a thin darker edge and a soft shadow (v0.13.1).
- **Rows that state themselves** (v0.9.0, v0.12.0): one continuous list — no Downloading/Queued/Paused/Failed/Completed headings — with running work on top and waiting work in the exact order the queue will start it. Wide two-line rows: file tile, name, live metrics, state colors, a quiet hover-action pill, and a dominant state-colored percentage on the right (stepped down to a calmer size in v0.13.2) that never shows for finished downloads or unknown sizes.
- **The striped progress bar** (v0.13.1): the classic diagonal two-green stripes crawl along the per-download window's 12px bar and the row's 8px bar while a download runs, freeze in amber (paused), red (failed) or neutral grey (queued), and park as static fills under system reduced-motion.
- **Purposeful empty states** (v0.9.0, v0.9.11): every view explains itself — "Nothing in progress", "No failed downloads", "No Documents downloads" — and the first-run hero pairs the outline illustration with one oversized **New download** button, stepping the extension pitch down to a quiet link once any browser is connected.
- **Every dialog closable** (v0.9.1, v0.13.1): an always-visible **X** on every Settings tab and in the corner of the extension-setup guide.

**Queue control** (v0.12.0)

- **Authoritative queue commands on the toolbar**: **New download**, **Start queue**, **Pause queue**, **Resume queue**, with the aggregate state from the real queue — `Running · 2 active · 5 waiting`, `Paused`, `Scheduled · starts at 22:00`, `Idle`. A queue pause persists across restarts, and queue commands never touch the pauses you made yourself.
- **Reorder in the list itself**: drag a waiting row by its grip, use **Move up** / **Move down** in its menu, or **Download next** to jump to the front. The order is saved with the queue, and each waiting row shows its real place — `Queued · #N` — from the queue's own order, never from a filtered view.
- **One global ceiling**: Maximum simultaneous downloads is the one ceiling across every named queue; a named queue's own limit can only lower it.
- **A scheduled shutdown with a full safety course**: at the moment you picked, it pauses every download through the engine, waits for each one to confirm its progress is saved, and only then warns you — an in-app countdown with the exact local time, a system notification, and **Cancel shutdown** / **Postpone 10 minutes**. Cancelling releases only what the shutdown paused; if anything goes wrong, nothing turns off.
- **"When all downloads finish" waits for a genuinely finished batch**: paused downloads block it, and failures stop it at a review gate — **Retry failed**, **Remove failed**, or an explicit **Shut down anyway** — instead of firing blind.
- The command palette grew with all of it (**Start/Pause/Resume queue** in Ctrl K), and the toolbar's state changes are announced politely to screen readers.

**Download Later** (v0.13.0–v0.13.2)

- **Later work is queue work**: everything in the Download-later basket counts as waiting — **Start queue** starts it, **Resume queue** releases it, the schedule picks it up — and a new **Move to Download later** action (the row's action pill, the context menu, the bulk-selection menu) postpones any transferring or paused download into it.
- **Two honest views**: *In progress* shows what is actually transferring plus the pauses you made yourself; the new *Download later* view holds the basket. Your pause stays yours — protected, never resumed by a queue command.
- **The basket states its weight** (v0.13.2): with the Download-later list selected, the sidebar shows a Queue progress card — the combined size of everything waiting (**Queue downloads**), how much of it is already on disk (**Downloaded**), and the percent those two make, honest with a `—` for unknown sizes.

**Notifications and sounds** (v0.9.0)

- **Desktop notifications for the five real events** — started, paused, resumed, completed, failed — each fired once on the true transition, never on progress ticks, never replayed on restart; failures add a short safe reason, and clicking one opens that download.
- **Five short original sound cues** for the same events, played through the OS audio stack so they still sound with the window closed to the tray — one cue at a time, completion and failure taking priority. Two independent switches in **Settings → Notifications**.

**File-type control** (v0.7.0)

- **Choose which file types SwiftDL+ takes over** — Videos, Documents, Compressed, Pictures, Others, and Torrents (v0.11.0) — each group with its own switch in the extension popup and a full editor in **Settings → File types**. A group off means the browser keeps those downloads itself; the popup shows a kept-by-browser row with **Download with SwiftDL+ anyway**, and the two stores stay in sync.

**Updates and trust** (v0.9.13, v0.10.0)

- Updates point at **this fork's releases only** — never the original repo — and an installer is streamed to a temp file and **verified against the release's SHA256 digest and size before anything runs**. **Check for updates** and a check interval (1, 6, 12 or 24 hours) live in **Settings → General → Updates**, and **Settings → About** opens this fork on GitHub (v0.11.0).

**Accessibility and performance** (v0.9.0)

- Quiet small text meets 4.5:1 contrast on its real surface in both themes, switch OFF tracks are clearly visible, `prefers-reduced-motion` stills entrances, toasts, menus and spinners too, and a window hidden to the tray stops repainting its invisible UI entirely — downloads, events and sounds keep going.

The dated, release-by-release list lives in the [CHANGELOG](CHANGELOG.md) from **0.7.0** onward.

## Your browser is the bottleneck

Browsers download every file over **a single connection**, and many servers cap how fast each connection can go. Click Download on Ubuntu's 5.9 GB installer and Chrome settles in for nearly an hour:

<p align="center"><img src="docs/assets/problem.png" width="820" alt="Chrome's download bubble: ubuntu-26.04.1-desktop-amd64.iso at under 2 MB/s, 56 minutes left" /></p>

SwiftDL splits the same file across many connections at once and keeps every one of them busy until the last byte. Many download managers save each part as a separate file and then spend time merging them, with the file briefly taking up twice the disk space. SwiftDL writes every part straight into its place in the final file, so when the last byte arrives, the file is ready. Same file, same internet:

<p align="center"><img src="docs/assets/race.gif" width="820" alt="Same file, same internet: your browser on one connection takes 56 minutes, SwiftDL on eight connections takes 3 minutes 31 seconds" /></p>

And it saves its progress every second, so a crash, a closed laptop or a dropped Wi-Fi connection never means starting over.

It's light, too: the Windows installer is under 6 MB. The engine is written in Rust, and the app uses your system's own web view instead of bundling a browser.

## See it in action

Click a download in your browser and SwiftDL takes it from there, with your cookies, so downloads behind a login still work. On video sites, the **Download video** button on the player lets you pick a quality, from 4K and HDR down to audio only:

<p align="center"><img src="docs/assets/youtube.gif" width="820" alt="On a YouTube video, SwiftDL's Download video button opens a window with the quality set to 1080p60; the 412 MB video downloads and merges" /></p>

Everything lands in one place: live speed, every connection, queue, pause and resume.

<p align="center"><img src="docs/assets/app-dark.png" width="1000" alt="SwiftDL main window: downloads grouped by status, with live speed, connections and a detail panel" /></p>

## Download

| Platform | Installer |
| --- | --- |
| **Windows** 10 and 11 | [`SwiftDL_x.y.z_x64-setup.exe`](https://github.com/assadigit/swiftdl/releases/latest), installs per user, no admin rights needed |
| **macOS · Linux** | not yet published for SwiftDL+ — see the note below |

Then add the [browser extension](#browser-extension) so SwiftDL can catch your downloads. SwiftDL starts quietly in the tray when you sign in, so the extension always has it to hand downloads to (turn this off in **Settings → General**). It tells you when a new version is out, and on Windows installs it for you.

> [!NOTE]
> The official source for SwiftDL+ is [github.com/assadigit/swiftdl](https://github.com/assadigit/swiftdl). Download installers only from its [Releases page](https://github.com/assadigit/swiftdl/releases). SwiftDL+ releases currently ship the Windows x64 installer, the browser-extension zip and its Firefox `.xpi`, and `SHA256SUMS.txt`; the macOS and Linux installers of the recent versions are still pending the build pipeline, and the [original SwiftDL's releases](https://github.com/harshsinghsv/swiftdl/releases) remain available for those platforms.

Starting with v0.6.5, a `SHA256SUMS.txt` file is included for checking its downloads. On
Windows, run `Get-FileHash .\SwiftDL_x.y.z_x64-setup.exe -Algorithm SHA256`
in PowerShell and compare the hash with the entry for that installer. On macOS,
run `shasum -a 256 <filename>` (or `sha256sum <filename>` on Linux) and compare it with the same file.
A matching checksum checks for accidental changes; it does not by itself prove
who published the file, so get both files from the official release.

## Features

<table>
<tr>
<td width="50%" valign="top">

### A window for every download

When your browser hands over a file, a small window asks where to save it. Press **Start** and the same window shows live progress, each connection's position and speed, and finally a **Download complete** summary with **Open** and **Show in folder**.

</td>
<td width="50%" valign="top">
<img src="docs/assets/window-progress.png" alt="Download window with live progress and the per-connection view" />
</td>
</tr>
<tr>
<td width="50%" valign="top">
<img src="docs/assets/window-new.png" alt="New download window with the file's address, size, category and save location" />
</td>
<td width="50%" valign="top">

### Know what you're getting first

SwiftDL checks the file before downloading: its real name, size, type and whether the server can resume it. Pick a category and folder, or **Download later** to queue it.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Fast by design

- **Many connections per file**, up to 32.
- **Dynamic segmentation:** when a connection finishes its part, it takes half of the biggest part left, so nothing sits idle near the end.
- **No merging step:** the file is reserved up front and every connection writes straight into it. No temporary part files, no "assembling" wait, no second copy on disk.
- **Mirrors:** paste other links to the same file and the parts are shared between all of them. The fastest get the most work, and if one fails, the others take over. For LibreOffice links, SwiftDL finds the official mirrors itself and checks the finished file.

</td>
<td width="50%" valign="top">
<img src="docs/assets/window-complete.png" alt="Download complete window with Open and Show in folder" />
</td>
</tr>
</table>

**Also included**

<table>
<tr>
<td width="50%" valign="top">

**Video**

- **YouTube and most video sites,** in any quality from 4K and **HDR** down to audio only.
- **Whole playlists:** pick the videos you want, as video or audio.
- **Subtitles, cover and chapters** saved into the video, and **SponsorBlock** to mark or cut out sponsor reads.
- **Streams (HLS and DASH)** are fetched many pieces at a time, not one by one.
- **Skip the window** if you like: start straight away at your usual quality.

**Downloads**

- **Resume anything.** Pause, quit, lose your connection or crash: SwiftDL continues where it stopped.
- **File types you choose:** pick which of Videos, Documents, Compressed, Pictures and Others SwiftDL takes over from the browser; the rest stay in the browser.
- **Torrents and magnet links,** with the files you pick. FTP links and Metalink files too.
- **Paste many links at once,** including patterns like `file[01-50].zip`.
- **Find files on a page** and download the ones you want.
- **Replace a dead link** and keep the parts already downloaded.
- **Check the file** against a SHA-256 you paste in.
- **Unpack archives** (`.zip`, `.tar.gz`, `.7z`) when they finish, if you want.
- **File-hosting links** through Real-Debrid, AllDebrid or Premiumize, with your own account.

</td>
<td width="50%" valign="top">

**Control**

- **Queues and speed limit.** Choose how many downloads run at once, move one to the front, and cap total bandwidth. In Settings → Queue, define named queues as `name = limit`, one per line; select a waiting or paused download and choose its queue in Details. The overall concurrency limit still applies.
- **Schedule.** Hold the queue until a set time, or set a daily window when queued downloads may start. Downloads already running continue when the window closes. Quit, sleep or shut down when everything is done, if you choose.
- **Select several downloads** and pause, resume or remove them together.
- **Command palette.** Press <kbd>Ctrl</kbd> <kbd>K</kbd> to find a download or run any action.
- **Works with AI assistants.** SwiftDL is an MCP server: ask Claude to download a link or check on your downloads.
- **Connect your phone with a QR code:** send links to your PC and follow downloads from your phone, on the same Wi-Fi.
- **Remote control.** An aria2-compatible API for tools like AriaNg and scripts, and a web page to follow downloads from your phone. Off by default, and protected by a secret.

**Network**

- **Proxies,** including SOCKS5, or your system's proxy settings.
- **Send downloads out through one network adapter,** so if your VPN drops, downloads stop instead of leaking.
- **Watch the clipboard** for links, if you turn it on.
- **Expired links pick up where they stopped.** When a download's link expires, click it on the website again: SwiftDL checks it's the same file and continues, instead of starting over.

**Everyday**

- **Lives in the tray** and starts with your computer. Close the window and downloads keep going.
- **Progress on the taskbar button.**
- **Tidy by default.** Files are sorted into Video, Music, Programs, Compressed and Documents folders.
- **Light and dark,** and an interface size setting from 90 to 150%.

</td>
</tr>
</table>

<div align="center">
<img src="docs/assets/app-light.png" alt="SwiftDL in light mode" width="1000" />
</div>

## How it works

<img src="docs/assets/how-it-works.svg" alt="Your browser hands the link and cookies to SwiftDL; the app asks where to save it and shows a window; the engine checks the file, reserves it and downloads every part over its own connection, straight into the final file." width="1100" />

1. **Check.** SwiftDL asks the server for the first byte. The answer reveals the file's size and whether it can be downloaded in parts.
2. **Reserve.** The full-size file is created on disk, so every connection can write to its own place.
3. **Split.** The file is divided into parts, one per connection, each fetched with an HTTP range request.
4. **Rebalance.** When a connection finishes early, it takes over half of the largest remaining part. One that crawls next to the others is replaced, and if the server refuses some connections, SwiftDL goes on with the ones it allows.
5. **Save progress.** The list of missing ranges is saved every second, which is what makes resume work after a crash.

### Benchmark

<img src="docs/assets/benchmark.svg" alt="On a server that limits each connection to 2 MB/s: 1 connection 2.0 MiB/s in 32 seconds, 8 connections 15.9 MiB/s in 4 seconds, 16 connections 25.1 MiB/s in 2.6 seconds." width="820" />

Eight connections finishing in exactly an eighth of the time shows the rebalancing at work: no connection is left idle while another finishes alone. You can run this yourself with [`tools/throttle_server.py`](tools/throttle_server.py).

## Browser extension

The SwiftDL extension works in **Chrome, Edge, Brave, Vivaldi and Firefox**, and in their forks such as Opera, Helium, Thorium, ungoogled-chromium, Zen, LibreWolf and Waterfox:

- Sends browser downloads to SwiftDL, with your cookies and referrer.
- **Choose which file types SwiftDL takes over** — Videos, Documents, Compressed, Pictures or Others — in its popup or in SwiftDL's Settings → File types; a group switched off stays in the browser.
- Adds **Download with SwiftDL** to the right-click menu on links and media.
- Shows a **Download video** button over video players.
- Hold <kbd>Alt</kbd> while clicking a link to let the browser handle that download.
- Can be turned off for a single site from its popup.

**Firefox:** install it from [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/swiftdl-integration/), or click **Add to Firefox** in SwiftDL's **Settings → Browser**. The same extension also ships as a `.xpi` on each [release](https://github.com/assadigit/swiftdl/releases/latest), if you prefer installing it by hand.

**Chrome, Edge, Brave and Vivaldi:** the extension comes with SwiftDL, so there's nothing extra to download. In SwiftDL, click **Add the extension** (or go to **Settings → Browser**) and follow the four steps:

1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked**.
4. Choose SwiftDL's extension folder. The **Open extension folder** button takes you there. On Windows it's `%LOCALAPPDATA%\SwiftDL\extension`.

Use that folder rather than a copy: it stays in place while SwiftDL is installed and is refreshed when SwiftDL updates. If you don't have the app installed, `swiftdl-extension.zip` on the [latest release](https://github.com/assadigit/swiftdl/releases/latest) has the same files.

**Portable copy, or SwiftDL running as administrator?** The extension normally reaches SwiftDL through a helper that the installer registers with your browser. Where that isn't possible, turn on **Remote control** in SwiftDL's Settings and enter its port and secret under **Connect through a port instead** in the extension's popup.

Once the extension is on the Chrome Web Store, SwiftDL will offer it automatically: Chrome, Edge and Brave show a one-time **New extension added** prompt and you click **Enable**. No browser lets an app install an extension silently.

## FAQ

<details>
<summary><b>Is it really faster?</b></summary>

When the server limits each connection, which many do, yes, by roughly the number of connections (see the [benchmark](#benchmark)). It also helps on long or unreliable routes, where a single connection can get stuck at a crawl: SwiftDL replaces the slow ones. When a single connection already fills your internet line, more connections can't add speed you don't have, but resume and the queue still help.
</details>

<details>
<summary><b>How is it different from IDM?</b></summary>

It's free, open source and runs on Windows, macOS and Linux. It also never merges: download managers like IDM save each part as a separate file and assemble them at the end, which takes time and briefly needs twice the disk space. SwiftDL writes every part straight into the final file.
</details>

<details>
<summary><b>Can it download videos from YouTube?</b></summary>

Yes, and from Vimeo, X, Reddit and other video sites, including whole YouTube playlists. Click the **Download video** button on the player (or paste the link into **New download**) and pick a quality, from 4K and HDR down to audio only. These sites don't serve a plain file, so SwiftDL uses [yt-dlp](https://github.com/yt-dlp/yt-dlp) to find the video, downloads it itself over many connections, and uses ffmpeg to join the video and audio. Both are downloaded the first time you need them (on macOS and Linux, install ffmpeg with Homebrew or your package manager), and yt-dlp is kept up to date. Only download what you have the right to. DRM-protected video, like Netflix, will never be supported.
</details>

<details>
<summary><b>What happens if my PC crashes mid-download?</b></summary>

Open SwiftDL and press **Resume**. Progress is saved every second, so at most a second of data is downloaded again, as long as the server supports resuming. SwiftDL tells you up front when it doesn't.
</details>

<details>
<summary><b>Do downloads that need a login work?</b></summary>

Yes, when they come from the browser extension. It passes the site's cookies, referrer and user agent along with the link. They're stored with the download so resume works too, and cleared when it completes.
</details>

<details>
<summary><b>Can I control it from my phone or a script?</b></summary>

Yes. Turn on **Remote control** in Settings. SwiftDL then answers aria2's API, so tools like AriaNg and your own scripts can add and manage downloads, and it serves a small web page for following downloads from your phone. It's off by default, every call needs your secret, and it only listens on your computer unless you allow your local network.
</details>

<details>
<summary><b>Does SwiftDL collect any data?</b></summary>

No. It has no accounts, analytics or telemetry. It only connects to the servers you download from, and to GitHub to check for updates and to fetch yt-dlp, ffmpeg and Deno when you first need them.
</details>

<details>
<summary><b>How do I uninstall it?</b></summary>

Use **Apps & features** on Windows (or remove the app on macOS and Linux). The uninstaller also removes SwiftDL's browser registrations.
</details>

## Build from source

You need [Rust](https://rustup.rs) and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/) for your OS.

```bash
git clone https://github.com/assadigit/swiftdl
cd swiftdl
cargo install tauri-cli --version "^2" --locked
cargo test --workspace
cd app/src-tauri && cargo tauri dev
```

| Path | What it is |
| --- | --- |
| [`crates/engine`](crates/engine) | The download engine: probing, segmentation, rebalancing, resume and speed limiting |
| [`crates/cli`](crates/cli) | `swiftdl`, a command-line downloader built on the engine |
| [`app/src-tauri`](app/src-tauri) | The desktop app: download manager, windows, tray and browser integration |
| [`app/ui`](app/ui) | The interface |
| [`extension`](extension) | The browser extension (Manifest V3; the Firefox build is generated from it) |
| [`tools`](tools) | A throttled test server and a native-messaging test client |
| [`video`](video) | The launch films, rendered frame by frame from HTML |
| [`packaging`](packaging) | Generates winget and Homebrew files for a release |

Working on the interface only? It is TypeScript, built with Vite: run `npm install` and `npm run dev` in `app/`, then open http://localhost:5179. A simulated backend fills it with downloads, so no Rust build is needed. Run `npm run build` once before building the app with Cargo.

## Contributing

Bug reports, ideas and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem privately, see [SECURITY.md](SECURITY.md). Release notes are in the [CHANGELOG](CHANGELOG.md).

## License

SwiftDL is released under the [MIT License](LICENSE) by its original author, Harsh Singh; SwiftDL+ is this fork of it and carries the same license.
