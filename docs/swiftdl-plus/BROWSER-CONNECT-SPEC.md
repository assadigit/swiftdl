# BROWSER-CONNECT-SPEC v2 — the extension installs itself, without a paid store

> **Implementation status (Session B, 2026-12-27):** §3a–c are **Built**
> against the mocked Edge ID (`eclipseedgeaaaaaaaaaaaaaaaaaaaaa` — a
> stand-in shaped like a real CRX ID; swap instructions in §3.1). Firefox
> stays **Live** on AMO. The Linux lane is Built end to end and verified
> in-sandbox against real Chromium (the e2e script,
> `scripts/e2e-linux-external-install.sh`). Session A (the owner's Edge
> Add-ons publishing) is **Pending owner** — the step-by-step lives in
> `download/SwiftDL-Edge-Publishing-Checklist.docx`.

The owner's ask, 2026-12-26: *getting SwiftDL+ into Chrome today is a
painstaking manual path (chrome://extensions → Developer mode → Load
unpacked → paste a path); most users will fail it, and in practice only
power users ever connect a browser. Make the process flawless, easy as
a piece of cake, nearly instant — the software does the work, the user
approves and authorizes.*

The v1 spec leaned on a Chrome Web Store listing. The owner then ruled
out the one-time US$5 CWS registration (no payment method available),
so **v2 was re-researched from zero under a hard constraint: no paid
accounts anywhere.** This file replaces v1 wholesale. The companion plan
document is `download/SwiftDL-Next-Sprint-Plan-Browser-Connect.docx`
(v2.0), which carries the full reasoning and the source list.

## §0 The one-line summary

For Chrome on a consumer machine, Google has closed every non-store
door — verified from their own policy templates, not assumed (§1). So
the sprint automates the browsers whose doors are open and free:
**Edge gets the full one-click treatment via Edge Add-ons (free
registration, GitHub sign-in), Firefox is already done, Linux gets the
sanctioned self-hosted silent install, and Chrome gets the fastest
guided install Chrome permits — with the connect dialog leading with
the easiest browser the user has installed.**

## §1 Verified constraints (checked December 2026 — do not re-litigate)

Each of these is quoted from the primary source (§8). They define the
design space:

1. **Policy force-install (ExtensionInstallForcelist /
   ExtensionSettings) is dead on consumer machines.** Google's ADMX:
   "On Microsoft Windows instances, apps and extensions from outside
   the Chrome Web Store can only be forced installed if the instance
   is joined to a Microsoft Active Directory domain, joined to
   Microsoft Azure Active Directory or enrolled in Chrome Enterprise
   Core." (macOS: MDM / MCX / CEC.) A home PC is none of these.
   Same sentence in ExtensionSettings. Edge's policy page has the
   same clause — non-domain Windows Edge force-installs are limited
   to **Edge Add-ons items**, which is exactly the door we use.
2. **External extensions (the registry offer the app already writes)
   must resolve to the store on Windows and macOS.** Local-CRX
   external installs: blocked since Chrome 33 (Windows) and 44 (macOS).
   Self-hosted update URLs survive **only on Linux, system-wide**.
3. **--load-extension is dead in Chrome branded stable since 137** —
   and it was a launch argument (per-process), never a persistent
   install, so it was never a solution even where it existed.
4. **Edge Add-ons is free** — "There is no registration fee for
   submitting extensions to the Microsoft Edge program" — and Partner
   Center sign-in works **with a GitHub account** (an MSA is created
   from it). Individual accounts, short verification. Certification:
   "up to seven business days."
5. **Firefox Add-ons was free** and the listing is already live
   (since v0.3.0).
6. **A script that operates Chrome's own UI — toggle Developer mode,
   click Load unpacked, type into the folder picker — is ruled out on
   evidence, not taste.** The DevTools protocol cannot drive chrome://
   WebUI pages at all, and since Chrome 136 (March 2025) the
   remote-debugging switches are ignored on the default profile
   entirely — Google's own announcement: they "will no longer be
   respected if attempting to debug the default Chrome data
   directory," a deliberate anti-malware hardening. Writing the
   extension straight into the profile is equally dead: extension
   install state lives in Secure Preferences nodes that Chrome covers
   with HMACs and verifies at startup, resetting entries an outside
   program wrote — unless the script *forges* valid MACs, which is
   the documented technique of the adware family that protection
   exists to catch. That leaves blind synthetic input (SendInput /
   UIA / AppleScript) into a browser that never consented to be
   driven — which breaks per locale (the toggle is
   "Entwicklermodus" on a German machine), per Chrome UI redesign,
   per display scale, needs a macOS Accessibility grant on Mac, and
   matches the behavioral signature (a program clicking inside a
   browser) that SmartScreen/EDR heuristics and Chrome's own 2025
   anti-sideload campaign (§1.3) exist to flag. The guide already
   automates everything Chrome permits a program to do; the gestures
   that remain are Chrome's own consent gate, which is the point.

Net: on consumer Windows/macOS, a Chromium browser installs from its
accepted store or by the user's own hands in Developer mode. Nothing
else. No engineering should be spent trying to beat that.

## §2 Current state, from the audit (v0.13.15)

| What | Where | Status |
| --- | --- | --- |
| The 4-step manual guide (chrome://extensions, Developer mode, Load unpacked, paste `%LOCALAPPDATA%\SwiftDL\extension`) | `app/ui/index.html` `dlg-ext` (line 430+); `openExtensionGuide()` in `app/ui/src/main.ts:1375` | The only path offered to Chromium users |
| Native messaging host registration, self-healing every launch (`com.swiftdl.host`) | `browser.rs register()` (~line 105); HKCU `NativeMessagingHosts` per browser on Windows, profile folders on macOS/Linux, plus the Firefox `allowed_extensions` form | Live |
| The external-extensions offer: HKCU `Software\<Browser>\Extensions\<id>` with `update_url`, for Chrome/Edge/Brave (Windows) and External Extensions JSON (macOS); per-user, no admin | `browser.rs offer_extension()` (line 312), wired to the `offer_extension` setting (default true) | **Built, dormant** — needs a store the browser accepts (see §1) |
| Store buttons + onboarding banner branch + Settings → Browser per-browser rows and "asks to enable on next start" subtitles | `main.ts renderOnboard()` (1355), `renderBrowserPanel()` (1428); `openStore()` (1424) → `open_store_in` in `browser.rs` (381) | Built, gated on `storeAvailable` |
| Connection detection: the native host stamps last-seen per browser; the guide polls every 1.5 s and auto-closes | `browser.rs mark_extension_seen()` (~line 83); `guidePoll` in `main.ts:1395` | Live |
| The stable extension ID, pinned by the manifest `key` | `extension/manifest.json` `key`; `EXTENSION_IDS = ["knmfjbmojepkdiflnckpfjimfmjfcbgh"]` in `browser.rs:28`; `allowed_origins` pins the same | Pinned — but the **private key is not in the repo** (CONTRIBUTING.md: "The key isn't in the repository, so keep it safe"). If lost, a fresh pair is fine for the Linux lane (self-published ID joins `allowed_origins`). |
| Firefox | live on Firefox Add-ons (`FIREFOX_STORE_URL`), one click via `openStore("firefox")` | Done |
| The release chain hosts `swiftdl-extension.zip` + `swiftdl-firefox.xpi` on GitHub releases | `.github/workflows/release.yml` (extension job, line 127) | The CRX + update manifest slot in here |

Read on "pro users": no license, payment or Pro gate exists anywhere in
the app or extension (the audit searched). The owner's "only pro users
can install" reads as *power users* — the manual flow is the filter.

## §3 The design: a strategy per browser

| Browser | Route | User effort | Cost |
| --- | --- | --- | --- |
| **Edge** | Edge Add-ons listing + the existing registry offer with the **Edge store** update URL | One click on Edge's own enable prompt | Free |
| **Firefox** | Already live on AMO | One click + one confirm | Already paid |
| **Any Chromium on Linux** | System-wide external-extensions JSON → self-hosted CRX on GitHub releases | Silent (next browser start) | Free |
| **Chrome / Brave / Vivaldi / Chromium (Win + macOS)** | The guided install, polished; dialog leads with the easiest browser | The clicks Chrome itself demands | Free |

### 3.1 Edge — the flagship, fully automatic
- **Publishing (Session A, owner-side, free):** register at Partner
  Center **signing in with the GitHub account**; upload the existing
  `swiftdl-extension.zip`; privacy page — single purpose: *send
  downloads to SwiftDL with the page's own cookies/referrer*; justify
  the broad host permission (*downloads happen on any site*) and
  `nativeMessaging`; remote code: **No** (MV3, none); data usage
  certifications; privacy-policy URL; 300×300 logo from the extension
  icons; description ≥250 chars; certification notes explaining the
  native host. Visibility: Public (like AMO) or Hidden (link-only).
  Review: up to seven business days.
- **The wiring (Session B — Built):** `offer_extension()` writes
  `HKCU\Software\Microsoft\Edge\Extensions\<edge-id>` with
  `update_url = https://edge.microsoft.com/extensionwebstorebase/v1/crx`
  (the value Microsoft's own distribution doc specifies). On Edge's
  next start: the extension resolves from the store and **Edge shows
  its own enable prompt** — the user clicks Enable, done. The store
  button opens the listing in Edge (`open_store_in`).
- **The ID is data, not a redesign:** the Edge listing may carry its
  own extension ID (distinct from the manifest-key ID). Read it off the
  live listing; `EXTENSION_IDS` / `allowed_origins` take a list; the
  registry key name is the Edge ID. **Built against the mocked ID**
  `eclipseedgeaaaaaaaaaaaaaaaaaaaaa` while certification runs; the swap
  is three constants (`EXTENSION_IDS[1]`, `EDGE_STORE_URL`, and the
  PowerShell verify script's `$EdgeId`) plus flipping
  `EDGE_STORE_PUBLISHED` to `true` — one commit, no logic changes.

### 3.2 Firefox — done, keep pinned
One click via AMO. No work. QA keeps it.

### 3.3 Linux — the sanctioned self-hosted lane (Built)
- The `.deb` **ships** `/usr/share/<browser>/extensions/<id>.json` as
  package payload (Tauri's `deb.files`, generated by `build.rs`) for
  each Chromium-family browser (google-chrome, microsoft-edge,
  chromium, brave, vivaldi — Vivaldi's scan dir is
  `/opt/vivaldi/extensions`, confirmed working by its forum), each with
  `external_update_url` → an **update manifest (gupdate XML)** served
  from GitHub releases:
  `<gupdate><app appid="<id>"><updatecheck codebase="<crx url>"
  version="<x.y.z>"/></app></gupdate>` — HTTPS codebase, version must
  match the CRX's manifest, same private key across updates. **The
  filename IS the extension ID** — Chromium's `ExternalPrefLoader`
  derives the ID from the file's name, not its contents (verified in
  `external_pref_loader.cc`; the earlier draft's `swiftdl.json` would
  silently never install). The app also writes the per-user
  `~/.config/<browser>/External Extensions/<id>.json`
  (`DIR_USER_EXTERNAL_EXTENSIONS`) for browsers a user already has,
  no root needed.
- The release chain (`.github/workflows/release.yml`, extension job)
  packs the **CRX** alongside the zip/xpi and generates the update
  manifest (`swiftdl-updates.xml` + `swiftdl.crx` +
  `swiftdl-linux-extensions.zip` release assets). The private key
  rides the `SWIFTDL_CRX_KEY_B64` secret; if the owner's key is lost, a
  fresh pair is generated and its ID simply joins `allowed_origins`
  (this lane is self-published, so the ID is ours to define).
- Silent install on next browser start (Linux needs no enable prompt).
- **Verified in-sandbox:** the e2e
  (`scripts/e2e-linux-external-install.sh`) packs the real extension
  as a CRX3, serves the gupdate manifest + CRX over local HTTPS, drops
  the `<id>.json` in Chromium's module-relative scan dir (the same
  `DIR_EXTERNAL_EXTENSIONS` loader as `/usr/share/chromium/extensions`,
  reachable without root), and proves the silent install end to end.

### 3.4 Chrome / Brave / Vivaldi (Win + macOS) — guided, made optimal (Built)
- The guide already: opens the browser's own extensions page by
  launching the exe with the right internal URL, pre-copies the folder
  path, polls every 1.5 s, auto-closes on connect. The remaining steps
  (Developer mode toggle, Load unpacked, paste) are Chrome's own
  demands. **Built:** the honest copy ("Chrome only allows extensions
  from Google's own store") rides the dialog, the path copy stays
  always available, and the connect dialog (`dlg-ext`) now leads with
  a row per installed browser **sorted by ease** — Edge's one-click
  store row first, Firefox's AMO next, Chrome's steps below. Every
  Windows machine has Edge; the dialog converts Google's wall into a
  nudge toward the browser that says yes.

## §4 The three sessions

### Session A — the Edge unlock (publishing, near-zero code)
1. Owner-side, free: Partner Center registration via the GitHub
   sign-in. (This is the ONLY owner-side step left, and it costs
   nothing.)
2. Publish per §3.1; submit; record the listing's extension ID.
3. Smoke test from the listing link (owner's machine or a clean
   profile): install, the app's connect detection fires, one download
   is caught.

**Exit:** the listing installs from its link and the extension
connects; review at least submitted.

### Session B — the connect flow (the code)
1. `browser.rs`: per-browser store availability (Edge store ID +
   URL constants; `IntegrationStatus` gets per-browser availability
   instead of the single `store_available`; `allowed_origins` gains
   the Edge ID; the offer writes the Edge key with the Edge URL).
2. The connect dialog (`dlg-ext`) redesign: per-browser rows sorted
   by ease; the Edge restart hint ("Edge will ask you to enable
   SwiftDL on its next start") with a restart offer; the Chrome guide
   with step highlighting + copy-path-again + honest copy; keep the
   1.5 s poll + auto-close.
3. The mock knob: `?store=edge` fakes the Edge store availability so
   the new UI is testable headlessly here (no real Edge in the
   sandbox).
4. Contract pins + the headless battery with captures (§5).

**Exit:** full QA battery green over the built app; VLM-verified
captures of the new dialog in Edge mode.

### Session C — the Linux lane + release v0.13.16
1. CRX packing in the release chain (key question resolved — see
   §2), gupdate manifest generation, the `.deb`/`.rpm` post-install
   writes.
2. The in-sandbox end-to-end Linux external-install test (§3.3).
3. Copy polish + the changelog fold; the standard release chain
   (winbuild 06/07, three-way sums, public re-verification).
4. **Release blockers (owner-side, two minutes each):** the Edge
   one-click connect on a real Windows machine; one fresh walkthrough
   of the Chrome guide.

## §5 The QA lane

- **Contract pins** (`tools/test_extension.cjs` + the modal file's
  pattern): the per-browser store availability surface; the dialog's
  Edge mode (rows, restart hint, ordering) and Chrome mode (guide,
  highlighting); the registry offer writing the Edge URL under the
  Edge key; the `?store=edge` knob.
- **Headless over the built dist** (the house pattern,
  `scripts/qa-owner-report-*.mjs`): drive both dialog modes, flip the
  mock's store availability and `lastSeen` stamps, capture + VLM.
- **The extension battery** (`tools/test_extension.cjs`) keeps
  guarding the extension code — this sprint does not change it.
- **The Linux lane** gets the real in-sandbox Chromium install test.
- **The release battery** is the standard chain.

## §6 Risks

| Risk | Read | Mitigation |
| --- | --- | --- |
| Certification slow (≤7 business days quoted) or objects to broad host permissions | Real | Submit first; Session B runs against a mocked ID; appeal with the narrative that passed Mozilla's review for the identical code; Hidden listing preserves the mechanism |
| The Edge listing carries a different extension ID | Likely; data | `allowed_origins` / `EXTENSION_IDS` take a list — a second ID is a constant, not a redesign |
| The owner's private key is lost (CRX packing) | Possible | Fresh key pair; the Linux lane's ID is self-published and simply joins `allowed_origins` |
| Chrome/Brave/Vivaldi users still face the manual path | Certain; Google's wall | The guide does every step the browser permits; the dialog leads with Edge (every Windows machine has it) |
| Edge Add-ons updates also pass certification | Known behavior | The extension changes rarely; guide-path installs keep refreshing with app updates via the bundled folder |
| Users distrust the Edge enable prompt | Low | It is Edge's own UI naming the extension + listing; the dialog explains exactly what to expect and when |

## §7 Next-session kickoff, in order

1. Read this file end to end; re-verify the audit lines against the
   then-current tree. **Do not re-litigate §1** — those doors are
   closed by Google, verified against their own templates.
2. Owner-side, free: register at Partner Center via the GitHub
   sign-in, publish per §3.1, record the Edge listing ID.
3. Build Session B against the mocked Edge ID; swap in the real ID
   when live.
4. Run the full battery with captures, including the in-sandbox Linux
   external-install test.
5. Release v0.13.16 through the standard chain, gated on the owner's
   two smoke tests.

## §8 Verified sources (December 2026)

- **Google Chrome administrative templates** (official download:
  `dl.google.com/dl/edgedl/chrome/policy/policy_templates.zip`), the
  `ExtensionInstallForcelist` + `ExtensionSettings` entries — the
  AD / Azure AD / Chrome Enterprise Core clause (Windows) and the
  MDM / MCX / CEC clause (macOS); entry format `ID;update URL`;
  silent install, non-removable while listed; removal auto-uninstalls.
- **Chrome external extensions** —
  developer.chrome.com/docs/extensions/how-to/distribute/install-extensions:
  Windows/macOS update URLs must point to the Chrome Web Store;
  local-CRX blocked since Chrome 33 (Win) / 44 (mac); Linux keeps
  self-hosting (system-wide, silent).
- **Chrome hosting on Linux** —
  developer.chrome.com/docs/extensions/how-to/distribute/host-on-linux:
  the gupdate XML (`appid` / `codebase` / `version`), HTTPS codebase,
  same-private-key rule.
- **Edge registration** —
  learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/create-dev-account:
  no fee; GitHub sign-in; individual accounts.
- **Edge publishing** —
  learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/publish/publish-extension:
  Partner Center flow, privacy page, Hidden visibility, certification
  ≤7 business days.
- **Edge alternate distribution** —
  learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/developer-guide/alternate-distribution-options:
  the registry method with the Edge store update URL
  (`https://edge.microsoft.com/extensionwebstorebase/v1/crx`); the
  non-domain restriction.
