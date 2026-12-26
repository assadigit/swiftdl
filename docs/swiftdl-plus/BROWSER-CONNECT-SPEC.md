# BROWSER-CONNECT-SPEC — the extension installs itself (the next sprint)

The owner's ask, 2026-12-26: *getting SwiftDL+ into Chrome today is a
painstaking manual path (chrome://extensions → Developer mode → Load
unpacked → paste a path); most users will fail it, and in practice only
power users ever connect a browser. Make the process flawless, easy as
a piece of cake, nearly instant — the software does the work, the user
approves and authorizes.*

This spec is the implementation companion to the sprint plan document
(`download/SwiftDL-Next-Sprint-Plan-Browser-Connect.docx`). It is what
the implementing session works from: the audit's file:line facts, the
design, the three sessions, the QA lane, the risks.

## §0 The one-line summary

Roughly ninety percent of the effortless path is already built and
dormant. The app already writes the sanctioned external-extensions
registrations, already has the store buttons, already detects the
connection. Everything waits on `STORE_PUBLISHED = false`
(app/src-tauri/src/browser.rs:33) because the extension has never been
published to the Chrome Web Store. Publish it, flip the flag, redesign
the connect dialog, ship v0.13.16.

## §1 Current state, from the audit (v0.13.15)

| What | Where | Status |
| --- | --- | --- |
| The 4-step manual guide (chrome://extensions, Developer mode, Load unpacked, paste `%LOCALAPPDATA%\SwiftDL\extension`) | `app/ui/index.html` `dlg-ext` (line 430+); `openExtensionGuide()` in `app/ui/src/main.ts:1375` | The only path offered to Chromium users |
| Native messaging host registration, self-healing every launch (`com.swiftdl.host`) | `browser.rs register()` (~line 105); HKCU `NativeMessagingHosts` per browser on Windows, profile folders on macOS/Linux, plus the Firefox `allowed_extensions` form | Live |
| The external-extensions offer: HKCU `Software\<Browser>\Extensions\<id>` with `update_url` = the Web Store, for Chrome/Edge/Brave (Windows) and External Extensions JSON (macOS); per-user, no admin | `browser.rs offer_extension()` (line 312), wired to the `offer_extension` setting (default true) at `main.rs:125` and `manager.rs:863` | **Built, dormant** — browsers only resolve this for items that exist on the Web Store |
| Store buttons + onboarding banner branch + Settings → Browser per-browser rows and "asks to enable on next start" subtitles | `main.ts renderOnboard()` (1355), `renderBrowserPanel()` (1428); `openStore()` (1424) → `open_store_in` in `browser.rs` (381) | Built, gated on `storeAvailable` |
| Connection detection: the native host stamps last-seen per browser; the guide polls every 1.5 s and auto-closes | `browser.rs mark_extension_seen()` (~line 83); `guidePoll` in `main.ts:1395` | Live |
| The stable extension ID, pinned by the manifest `key` | `extension/manifest.json` `key`; `EXTENSION_IDS = ["knmfjbmojepkdiflnckpfjimfmjfcbgh"]` in `browser.rs:28`; the native host's `allowed_origins` pins the same | Pinned — must survive publishing |
| Firefox | live on Firefox Add-ons since v0.3.0 (`FIREFOX_STORE_URL`), one click via `openStore("firefox")` | Done |
| The `STORE_PUBLISHED` gate | `browser.rs:33` with the flip-me comment; surfaces as `IntegrationStatus.store_available` (`status()`, line ~388) | **The blocker** |

Read on "pro users": no license, payment or Pro gate exists anywhere in
the app or extension (the audit searched). The owner's "only pro users
can install" reads as *power users* — the manual flow is the filter. If a
paid tier was meant, that is a separate product decision.

## §2 The design: the three-tier connect ladder

The mechanism is the one the browsers document for exactly this case —
software that bundles an extension. Verified against the official docs
(§7):

- **Tier 0 — the automatic offer (zero navigation).** The app's existing
  `offer_extension(true)` write. On the browser's next start it fetches
  the extension from the store and shows **its own enable prompt**
  ("New extension added"); one click on Enable finishes the install,
  with auto-updates. Chrome, Edge, Brave on Windows and macOS (Edge's
  docs explicitly accept the Chrome Web Store `update_url`). New UX
  duty: the dialog must say the prompt appears on next start, and offer
  to restart the browser (the exe paths are already known via
  `browser_exe()`).
- **Tier 1 — the one-click store button.** `open_store_in()` opens the
  listing directly in the chosen browser; the user clicks Add +
  confirms. Covers Vivaldi (installs from the Chrome Web Store natively)
  and unbranded Chromium, and every Linux user (Linux ignores per-user
  external extensions). Firefox already works this way.
- **Tier 2 — the manual guide, demoted.** Today's dialog stays reachable
  as `Advanced: install manually` — for offline machines, enterprise
  policies (`BlockExternalExtensions`), or a store outage. Never the
  first thing a user sees.

Publishing shape: **unlisted** — no store listing/search, but anyone
with the link installs. Updates then flow through the store channel
(today's bundled-folder installs only refresh when the app updates).

## §3 The three sessions

### Session A — the unlock (publishing, near-zero code)
1. Register the CWS developer account (one-time US$5; **the owner must
   do this — it needs a payment method the sandbox does not have**).
2. Upload the existing `swiftdl-extension.zip` (the release artifact,
   47 KB, MV3).
3. **Verify the uploaded item's ID is still
   `knmfjbmojepkdiflnckpfjimfmjfcbgh`** — the manifest `key` pins it and
   the native host's `allowed_origins` depends on it. If it drifted,
   stop and update `EXTENSION_IDS` + retest before any code flip.
4. Privacy tab, honest: single purpose — send downloads to SwiftDL with
   the page's own cookies/referrer; broad host permission because
   downloads happen on any site; native messaging to the local app.
5. Visibility: unlisted. Submit for review.
   - Known platform facts: brand-new publishers are capped at two
     published extensions initially; after review passes there is a
     30-day window to publish before the submission reverts to draft;
     review time is not guaranteed on any timeline — hence Session B
     lands behind the flag either way.
6. Smoke test from the link (the owner's machine or a clean profile):
   install, the connect dialog notices (`mark_extension_seen`), one
   download is caught.

**Exit:** the listing installs from its direct link and the extension
connects to the app; review at least submitted.

### Session B — the flip and the flow (the code)
1. `browser.rs:33` → `STORE_PUBLISHED = true`. The onboarding banner and
   Settings → Browser switch to store buttons automatically (they branch
   on `storeAvailable` already).
2. The connect dialog (`dlg-ext`) redesign:
   - a row per installed browser: logo, name, a short state line
     (Connected · last active … / Not connected), one **Add to <name>**
     button → `open_store_in`;
   - a **restart hint** while a Tier 0 registration is pending
     ("Chrome will ask you to enable SwiftDL on its next start"), with a
     restart offer;
   - keep the existing waiting-for-connection poll + auto-close;
   - an **Advanced: install manually** link → today's guide (Tier 2).
3. The mock preview knob: `?store=1` fakes
   `IntegrationStatus.storeAvailable` (the mock's `integration`
   command result) so the store-mode UI is testable headlessly here.
4. Contract pins + the headless lane (§4).

**Exit:** the full battery green over the built app; VLM-verified
captures of the new dialog in store mode.

### Session C — hardening and release v0.13.16
1. Edge cases: Vivaldi and Chromium rows (Tier 1 only — `external:
   false` is correct for Vivaldi; leave it), Linux (store button only),
   the manual fallback reachable and documented.
2. Copy polish + the changelog fold; the standard release chain
   (winbuild 06/07, three-way sums, public re-verification).
3. **Release blocker:** the owner's two-minute real-Windows smoke test
   — install from the store link, watch the dialog close itself, catch
   one download. The sandbox cannot run a real Chrome; this gate is the
   only thing it cannot cover.

## §4 The QA lane

- **Contract pins** (`tools/test_extension.cjs`, plus the modal file's
  pattern): `STORE_PUBLISHED == true`; the dialog's store-mode markup
  (per-browser rows, the restart hint, the manual link demoted); the
  onboarding banner's store-button branch; the `?store=1` knob.
- **Headless over the built dist** (the house pattern,
  `scripts/qa-owner-report-*.mjs`): open the connect dialog, assert the
  browser rows, the pending-restart hint, the manual fallback, and the
  connected transition when the mock's `lastSeen` flips; capture + VLM.
- **The extension battery** (`tools/test_extension.cjs`) keeps guarding
  the extension code — this sprint does not change it.
- **The release battery** is the standard chain.

## §5 Risks

| Risk | Read | Mitigation |
| --- | --- | --- |
| Review slow / objects to broad host permissions | Real, timeline unguaranteed | Submit first; the code lands behind the flag regardless; appeal with the single-purpose justification; Tier 2 keeps working throughout |
| The upload mints a different ID | Low — the `key` pins it | Verify immediately after upload; if drifted, update `EXTENSION_IDS` and retest, never ship blind |
| Tier 0 needs a browser restart | Expected | The dialog states it and offers the restart; Tier 1 stays one click away |
| `BlockExternalExtensions` / enterprise policy | Out of scope to fight | Tier 2 documented; the store button often still works where only external installs are blocked |
| Linux per-user external extensions unsupported | Platform fact | Tier 1 covers Linux |
| Unlisted still requires review — not instantly live | Platform rule | The flip waits on the listing resolving, not on submission |

## §6 Next-session kickoff, in order

1. Read this file end to end; re-verify the audit lines against the
   then-current tree.
2. Ask the owner to do the US$5 developer registration (the one step the
   agent cannot).
3. Publish per §3-A; verify the ID first.
4. Flip + build per §3-B; run the §4 lane with captures.
5. Release v0.13.16 through the standard chain; the owner's real-Chrome
   smoke test is the last gate.

## §7 Verified sources (2026-12-27)

- Chrome external extensions — developer.chrome.com/docs/extensions/how-to/distribute/install-extensions:
  on Windows/macOS the `update_url` "must point to the Chrome Web
  Store"; users "will have to enable the extension using the following
  confirmation dialog"; local-CRX external installs blocked since
  Chrome 33 (Win) / 44 (mac); Linux keeps local CRX, system-wide dirs
  only.
- Edge alternate distribution — learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/developer-guide/alternate-distribution-options:
  the registry method accepts `update_url =
  https://clients2.google.com/service/update2/crx`; the
  `BlockExternalExtensions` policy exists.
- CWS publish — developer.chrome.com/docs/webstore/publish: deferred
  publishing, the two-published-extensions cap for new publishers, the
  30-day post-review publish window.
- CWS distribution — developer.chrome.com/docs/webstore/cws-dashboard-distribution:
  unlisted items create no listing but allow anyone with the link to
  install.
- CWS registration — developer.chrome.com/docs/webstore/register: the
  one-time fee.
- Vivaldi — help.vivaldi.com/desktop/appearance-customization/extensions
  and vivaldi.com/blog/chrome-web-store-extensions-in-vivaldi-browser:
  Vivaldi installs from the Chrome Web Store (Settings → Privacy and
  Security → Google Extensions → Web Store).
