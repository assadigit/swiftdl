# SwiftDL+ — UX Refresh & Upstream Mirror Spec (Sessions 19–23)

| | |
|---|---|
| Authored | 2026-12-19 (Session 18.3 — the wrap-up/spec session after Release 0.9.9) |
| Status | Approved — owner-directed in chat, 2026-12-19 |
| Base line | `main` @ `727087b` (Release 0.9.9 published) |
| Plan | 5 working sessions (19–23), each ending in a push + a release |
| Companion docs | `NEXT-SESSION.md` (standing handoff), `DECISIONS.md`, `PROGRESS.md`, `qa/` evidence tree |

This spec turns the owner's 2026-12-19 requests into five self-contained
work packages. Every future session in this plan must read this file
first, work only its own package, and end with the house rhythm
(§0). The owner explicitly asked for: multi-session execution with
checkpoints, a next-session prompt at the end of every session, and
regular commits and releases.

---

## 0. The working contract for every session (read first)

1. **One session = one package.** Do the session's scope only; do not
   start the next package's work. Small cleanups inside touched files
   are fine.
2. **Start every session** by reading this spec top to bottom, then the
   tail of `docs/swiftdl-plus/NEXT-SESSION.md`, `DECISIONS.md` (last
   entries), and the latest `qa/session-*` dir for the house QA style.
   Re-sync the clone first: `git pull --ff-only origin main`.
3. **End every session with, in order:**
   a. Contract tests updated and green: `cd app && npm run check`
      (this runs `tools/test_download_dialog.cjs`; add/amend the
      section named for this session — §20 onward, see each package).
   b. QA evidence under `docs/swiftdl-plus/qa/session-<N>-1/`
      (DPR-2 Playwright captures against the mock backend, the house
      `computed-evidence.json`, PIL verification script + JSON, VLM
      review rounds) — same shape as sessions 15.1–18.1.
   c. A `CHANGELOG.md` entry under a fresh `## [Unreleased]` heading
      (keep-a-changelog; the release commit later turns it into
      `## [X.Y.Z] - date`).
   d. Commit + push to `origin/main`, message style
      `feat(ui): …` / `fix(ui): …` / `feat(app): …` with
      `(Session <N>.1)` suffix, as every prior session did.
   e. Cut the release for this session (§7): tag, dispatch
      `release.yml` on the tag, verify assets attach, publish the
      draft, then the `docs: record Release X.Y.Z (Session N.2)`
      commit with the QA/DECISIONS fold-ins.
   f. Append the next free `DECISIONS.md` entry (check the tail; the
      highest used number is at least #44 — do not reuse numbers).
   g. Refresh the `NEXT-SESSION.md` pointer paragraph to the next
      package.
   h. **End the session reply with the next session's prompt** taken
      from §8, adjusted for anything that actually happened (release
      number shifts, pending platforms, carried-over items).
4. **Do not regress** the striped progress bar (Session 18.1 state,
   contract §17) or any earlier contract section (§1–§19). The check
   suite is the gate; run it before every commit.
5. **GitHub auth.** The owner supplies a fine-grained token in chat.
   Use it transiently (git credential file under `/tmp/`, or an API
   script reading it from there), and delete it afterwards. Never
   commit it, never echo it into logs or QA files.
6. **If GitHub Actions capacity is exhausted** (the 0.9.9 situation):
   build the Windows installer out-of-CI exactly the 0.9.9 way
   (cross-compile from the tag source, `scripts/win_build.sh` pattern),
   write the honest release note listing which platforms are pending,
   and record the "re-run Release on the tag when capacity returns"
   follow-up. Then continue.
7. House style: owner-facing QA claims must be truthful and evidence-
   backed; never mark a capture "verified" without the PIL/VLM JSON.

---

## 1. Scope

Four owner requests map to five packages:

| Req | Owner's words | Package |
|---|---|---|
| R1 | "rounder buttons with a more spacious padding (internal) … modern and polished" | Session 19 |
| R2 | empty state: `New download` 50% bigger; extension pitch becomes a **text button**; replace the generic "no download yet" icon with the provided icon pack | Session 20 |
| R3 | "when user set even one browser extension, do not show the Get the browser extension on the main page" | Session 20 (same surface) |
| R4 | mirror 9 upstream commits from the original SwiftDL repo, "manual update from this repo not the original repo" | Sessions 21, 22, 23 |

**Non-goals** (leave untouched): the striped progress bar and its
palette; the token palette/typography; row/nav/chip density; the
category icon family; sounds; the onboarding banner; extension
identifiers (`swiftdl@harshhh.me`, native host names); the site.

---

## 2. Measured baseline (main @ 727087b, 2026-12-19)

`app/ui/src/styles.css`:

| Selector | Now |
|---|---|
| `.btn` | height 30px; padding 0 12px; border-radius 7px |
| `.btn.sm` | height 28px; padding 0 10px |
| `.btn.icon` | width 30px |
| `.sq-btn` (toolbar) | 28×28; radius 7px |
| `.ghost-btn` (header) | height 28px; padding 0 9px; radius 7px |
| `.win-ctrls button` | 32×28; radius 6px |
| `.empty-icon` | 56×56 tile; radius 14px; 24px glyph |
| `.empty-actions` | flex; gap 8px |
| `.ob-actions .link-btn` (onboarding) | height 26px; padding 0 8px; radius 6px; accent color |

`app/ui/src/download.css` (per-download window):

| Selector | Now |
|---|---|
| `.d-foot .btn` | height 40px; padding 0 18px; radius 9px |
| `.d-foot .btn.primary` | padding 0 22px |
| `.f-v .btn.sm` | height 32px; padding 0 14px |
| `.w-btn` (window bar) | 28×24; radius 6px |

Empty-state markup (`app/ui/index.html` ~53–62): `#empty` >
`#empty-icon` (tile, `icon("download")`), `#empty-title`
"No downloads yet", `#empty-text`, `#empty-actions` > `#empty-add`
(`.btn.primary`) + `#empty-ext` (`.btn`, "Get the browser extension"),
plus the `#empty-search-actions` group (no-results state, unchanged
by this plan).

Empty-state logic (`app/ui/src/main.ts` ~394–443): `ext` stays true
only for a truly empty app (`!q && !state.items.length`); search
swaps the glyph to `searchOff`; per-view states carry purposeful copy.

Browser-integration state: `state.integration` (from
`integration_status`) carries `browsers[]` with `lastSeen` —
`main.ts` ~661–665 already computes `connected` for the Settings →
Browser panel. That is the signal for R3.

Updater today (`app/src-tauri/src/update.rs`): minimal — `LATEST`
points at `api.github.com/repos/harshsinghsv/swiftdl/releases/latest`
(**the original repo** — must be remapped, §6), `run_installer`
downloads without digest verification, the UI banner
(`main.ts` ~1890–1918) keeps its skip in `localStorage`.

Contract test `tools/test_download_dialog.cjs` currently runs §1–§19
(§10 Start-download button, §12 empty states, §17 striped bar, §18
size floor…). New sections start at **§20**.

---

## 3. Session 19 — R1: Rounder, more spacious buttons (app-wide)

**Goal.** Every interactive button in both windows reads modern and
polished: visibly rounder corners and more generous internal padding,
applied consistently as a *system* (one scale, all surfaces), without
changing the app's density feel or breaking any §1–§19 lock.

**Starting calibration** (calibrate in QA; land within these ranges):

| Selector | From | Proposed |
|---|---|---|
| `.btn` | h 30 / pad 12 / r 7 | h 32 / pad 0 16 / r 10 |
| `.btn.sm` | h 28 / pad 10 / r 7 | h 30 / pad 0 13 / r 9 |
| `.btn.icon` | w 30 | w 32 (square = height) |
| `.sq-btn` | 28 / r 7 | 28 / r 9 |
| `.ghost-btn` | h 28 / pad 9 / r 7 | h 30 / pad 11 / r 9 |
| `.win-ctrls button` | r 6 | r 8 |
| `.d-foot .btn` | h 40 / pad 18 / r 9 | h 42 / pad 20 / r 11 |
| `.d-foot .btn.primary` | pad 22 | pad 24 |
| `.f-v .btn.sm` | h 32 / pad 14 | h 34 / pad 16 |
| `.w-btn` | r 6 | r 8 (size unchanged) |

Rules of the system: one radius ladder (sm 9 / md 10–11), padding grows
with size, `.icon` buttons stay square, everything still aligns to the
existing 8px-based rhythm (heights may be even numbers). Focus rings
(`:focus-visible` r 6) follow the button radius change where they wrap
buttons.

**Sweep surfaces** (all get the new scale): main-window header
(`sq-btn`, `ghost-btn`, search field's inner `sq-btn`), New Download
dialog (add-later / add-start), grabber & playlist dialogs, all
confirm dialogs, Settings rows (`.btn.sm` everywhere: Change…, Edit…,
Set up…, Open log…, Save/Cancel), extension-guide dialog buttons,
per-download window footer and its `f-v` rows, and the empty-state /
onboarding buttons (they use `.btn` too; their special Session-20
treatment builds on this scale).

**Exclusions** (deliberately unchanged): `.r-act` hover pills and row
action circles (already circular), `.chip`, nav items, `.t-file`,
`kbd`, text inputs/selects beyond a +1–2px radius alignment if needed
for visual pairing, segmented controls' internals, window controls'
sizes.

**Contract tests — new §20**: assert the `.btn` family's radius ≥ 9px
and ≤ 12px, `.btn` horizontal padding ≥ 15px, height ≥ 31px; keep
§10's existing locks passing verbatim (primary's `box-shadow:
0 1px 2px`, no gradient/texture — rounding must not disturb them);
`.d-foot` button radius ≥ 10px.

**QA (session-19-1)**: DPR-2 captures, light + dark, of: main window,
header hover states, New Download dialog, a confirm dialog, Settings
(General + a Browser row), extension guide, per-download window footer,
empty state. PIL-verify the radius/padding deltas against the §2
baseline numbers; VLM round on "modern / polished / consistent" with
0 Critical / 0 Major before ship. If a surface looks cramped at the
new scale, calibrate within the ranges above rather than exempting it.

**Release: v0.9.10** (§7). Also carry §7's pending-0.9.9 item if it is
still open (re-dispatch `release.yml` on the v0.9.9 tag).

---

## 4. Session 20 — R2 + R3: The empty state, redesigned

**Goal.** The first-run empty dashboard becomes an inviting hero:
large primary CTA, quiet text-link pitch, the owner's outline art.

Target layout (dashboard-empty state only):

```
        [ outline illustration  ~140–160px wide ]
                 No downloads yet
      Paste a link, drop one onto this window, or start a
              download in your browser.

        [   +  New download   Ctrl N   ]     ← hero, ≈1.5× today
              Get the browser extension      ← text button
```

**Hero CTA** (`#empty-add`): ≈1.5× today's linear footprint — height
≈ 44–45px, padding 0 20px, radius 12px, font-size ≈ 15px, icon 18px,
`kbd` scaled to match. It keeps `.btn.primary` semantics (solid kit
green, subtle 0 1px 2px shadow, no texture — §10 locks continue to
hold). Only this button is oversized; every other button in the app
stays on the Session-19 scale.

**Text button** (`#empty-ext`): demoted from `.btn` to a borderless
text action — accent color, weight 550, ≈13px, hover = underline (and
a whisper of tint), focus ring intact, icon dropped or kept small if
it reads well (calibrate in QA; the onboarding `.link-btn` idiom is
the reference). It opens the same `openExtensionGuide()` flow.

**Outline art** (`#empty-icon` replacement, dashboard-empty only):
the owner's pack (Appendix A) — use `swiftdl-empty-outline-light.png`
/ `-dark.png` (the SVGs are PNG-wrapped, so the PNGs are the honest
artifact), placed in `app/ui/public/empty/`, rendered ≈140–160px wide
(art is 1089×887, aspect ≈ 1.23:1), `alt=""` decorative. Theme
variant follows the app's own rule: `data-theme="dark"` on `<html>`
picks the dark art; "system" resolves via `theme.ts`'s media listener
exactly like every other theme asset. Keep a comfortable gap above the
title. The other empty states keep their current tile+glyph (search
`searchOff`, per-view glyphs) — **only** the "No downloads yet"
dashboard state changes art. If the art needs a container, prefer
transparent/no tile over a panel box (it is an illustration, not a
badge).

**R3 gating**: `ext` (whether `#empty-ext` renders) additionally
requires **no connected browser**:

```
const connected = (state.integration?.browsers || []).some(b => b.lastSeen);
ext = !q && !state.items.length && !connected;
```

Rationale (owner's): once any browser extension is set up, the user
knows how to handle it from Settings. Ensure the empty state
re-renders when integration status resolves after boot
(`loadIntegration()`), and that hiding the CTA does not leave a
layout hole (hero centers alone, `empty-actions` gap collapses).
The Settings → Browser panel, the onboarding banner and the
context-menu "Set up browser extension" entry are untouched.

**Contract tests — new §21** + amend §12: §12's line
`$("empty-ext").hidden = !ext` stays but the assertion's meaning now
includes the integration gate — add an assertion that `main.ts`
computes `connected` from `integration` and folds it into `ext`.
New §21 asserts: `#empty-add` height ≥ 42px and radius ≥ 11px via
styles.css; a `.link`-style class on `#empty-ext` (no `.btn` base);
the empty-state art files exist under `app/ui/public/empty/` and both
theme variants are referenced from `index.html`/`main.ts`; the
no-results state still swaps to `searchOff`.

**QA (session-20-1)**: light + dark captures of the dashboard-empty
state (new art, hero, text CTA), the same state with a connected
browser mocked (CTA absent, layout clean), the no-results state
(unchanged), each per-view empty state (unchanged), onboarding banner
(unchanged), plus the hero button's hover/focus. PIL-verify hero
dimensions ≈1.5× baseline and the art renders (non-blank, correct
theme). VLM: hero hierarchy reads "one clear primary action", text
button reads as secondary, no layout hole when the CTA is gated.

**Release: v0.9.11** (§7).

---

## 5. Session 21 — R4 pack A: the three small upstream fixes

Mirror these upstream commits (from the original repo; the objects
are readable from our repo's network — fetch diffs via
`gh api repos/assadigit/swiftdl/commits/<sha>` or the GitHub MCP
`get_commit` with full patch):

| # | Commit | What it does | Our confirmed gap |
|---|---|---|---|
| A1 | `e8b4b4e` | `fix(extension)`: context menu accepts http/https/**/ftp/magnet** (magnet right-click got the red "!" badge) | `extension/background.js` ~226 `/^https?:/` filter — same pre-fix state |
| A2 | `c3ad801` | `fix(rpc)`: the local JSON-RPC `add` accepts ftp and magnet handovers too | `app/src-tauri/src/rpc.rs` ~61 accepts only http/https (the native-host path at ~245 already takes all four) |
| A3 | `d857609` | `fix`: infer the file extension for extensionless media links (#36) — probe sniffs content-type/URL into a sensible `.ext` so the filename/`r-ext` chip isn't blank; touches `crates/engine/src/probe.rs` (+96), `app/ui/src/download.ts`, `main.ts`, `extension/content.js`, `popup.js` | no inference exists in our `probe.rs` today |

Port rule: mirror **behavior and tests**, not their CHANGELOG lines
(ours go under `[Unreleased]` with house wording) and not their code
formatting quirks. Where upstream's lines still match our forked
files, port close to verbatim — that keeps future mirrors cheap.
A1 also mirrors the same scheme-widening in the extension's message
path if upstream's diff shows it (their fix was 2 lines; ours may need
the popup path ~602 too — check the diff and keep both schemes
consistent with the app's accepted set).

**Tests**: extend `tools/test_extension.cjs` for the scheme filter;
add `rpc.rs` unit tests mirroring the ~245 endpoint's pattern for the
jsonrpc path; port `probe.rs`'s inference tests (upstream added them
with the fix) into `cargo test`.

**Contract — new §22**: background.js's context-menu filter matches
ftp/magnet; rpc.rs's `add` accepts all four schemes (assert on source
strings, as §11/§12 do).

**QA (session-21-1)**: unit-test evidence (extension cjs + cargo output
captured to files), plus one mock-driven UI capture: an extensionless
media link in the composer showing the inferred extension chip. VLM
not required for A1/A2 (backend); one light check on A3's UI effect.

**Release: v0.9.12** (§7).

---

## 6. Sessions 22–23 — R4 pack B: the updater cluster, mirrored to THIS repo

Five upstream commits modernize the original app's updater. Mirror
them **with the repository remapped from `harshsinghsv/swiftdl` to
`assadigit/swiftdl`** in every URL, allowlist, test and mock — the
owner's explicit instruction: the update check (manual or automatic)
must always come from **this** repo's releases, never the original.

### Session 22 — streaming install with verification

Mirror `a863fe86` (`feat(app): stream update downloads with progress
and digest verification`, Refs #34) and `c4b4d9e6` (banner actions on
one line):

- `install_update` takes no URL: re-checks the release, refuses when
  up-to-date or when the release moved since the banner was shown,
  never lets the webview pick the asset.
- The installer streams to a unique temp file while its SHA256 is
  computed; runs only after size and digest match the release's
  digest; on mismatch or missing digest the file is deleted, never
  started.
- Progress events (downloading / verifying / starting) reach the main
  window; the banner shows a progress bar — indeterminate when the
  size is unknown — with Retry / Open release page on error.
- One install at a time (AtomicBool guard).
- Banner action row stays on one line (the c4b4d9e6 CSS fix).

Remap sites: `update.rs` `LATEST` constant (→
`api.github.com/repos/assadigit/swiftdl/releases/latest`), the
`run_installer` URL allowlist (→
`https://github.com/assadigit/swiftdl/releases/download/`), the
release-page fallback URL, and every test that asserts those URLs.
`app/package.json`/`Cargo.toml` dependency additions mirror upstream
where our versions allow.

**Contract — new §23 (part 1)**: `update.rs` source contains
`assadigit/swiftdl` and **must not** contain `harshsinghsv`; digest
verification function names asserted present.

**QA (session-22-1)**: Rust unit tests ported and green (mapping,
digest, URL checks — upstream shipped tests; port them remapped);
mock-driven banner captures: available → install → progress →
verifying → starting, light + dark; error state with Retry.
PIL/VLM on the banner states.

**Release: v0.9.13** (§7).

### Session 23 — hardening + update settings + manual check

Mirror `cc9663c0` (harden install flow, quiet the banner),
`6875a0e4` (dismiss a failed update; ignore late checks during
install), `fc4120c2` (housekeeping: their changelog-to-Unreleased —
ours is already handled by house style; take the mock preview
version bump), and `311627bf` — the manual update check and update
settings, **pointing at this repo**:

- Settings → General → **Updates**: automatic checks on/off; interval
  select (1 / 6 / 12 / 24h); persisted skipped version; a manual
  **Check for updates** that clears the skip and reports up-to-date /
  available / error.
- Skipped version migrates from `localStorage["swiftdl.skipUpdate"]`
  to `settings.json` once at boot (legacy key honored one time); a
  narrow `set_skipped_update_version` command persists it without
  resetting an open Settings form.
- Automatic checks follow the saved settings (no hardcoded 12h timer).
- The `cc9663c0` behaviors: late `update-progress` events light the
  banner only when an install is already in flight; the temp-file
  guard outlives the handle (`.part` deleted even on Windows);
  distinct phase text ("Checking the download…", "Installing update.
  SwiftDL will restart."); the live region carries phase only; no
  in-place install → the banner opens the release page directly;
  `to_update`/`from_release` mapping split as pure functions with
  digest tests; the URL check parses host and path, not a prefix.
- The `6875a0e4` behaviors: a failed update banner is dismissible;
  late checks during an install are ignored.

All checks (manual and automatic) hit `assadigit/swiftdl` releases
and open its release page — the remap rule above applies to every new
line these commits introduce.

**Contract — §23 (completed)**: settings.rs carries the new update
fields; `update.rs` allowlist still `assadigit/swiftdl`-only; the
manual check exists in `commands.rs`; mock `preview` version bumped
above the app version so the mock UI shows the banner.

**QA (session-23-1)**: cargo + cjs green; captures of the Updates
settings group (light + dark), the manual-check flow's three outcomes
(mocked), the failed-dismissed banner, and the full install progress
sequence. Final regression sweep across the app (this session closes
the plan): `npm run check`, `cargo test`, main-window + download-
window smoke captures both themes.

**Release: v0.10.0** (§7) — the updater cluster is a feature-level
change and closes the plan.

---

## 7. Releases & versioning (house flow, restated)

- Sequence: **0.9.10** (S19 buttons) → **0.9.11** (S20 empty state)
  → **0.9.12** (S21 fixes) → **0.9.13** (S22 updater I) →
  **0.10.0** (S23 updater II + close-out).
- Per release: `[Unreleased]` → `## [X.Y.Z] - date` release commit
  (`chore(release): X.Y.Z`), tag `vX.Y.Z`, dispatch
  `.github/workflows/release.yml` on the tag (push events don't
  trigger on this fork — dispatch, as 0.9.7/0.9.8 did), wait for the
  build to attach assets to the draft, verify the assets
  (SHA256SUMS), publish, then the `docs: record Release X.Y.Z
  (Session N.2)` commit folding QA + DECISIONS.
- Windows fallback when Actions capacity is exhausted: the 0.9.9
  pattern (out-of-CI cross-compile, honest pending-platforms note,
  follow-up dispatch when capacity returns).
- **Carried item from 0.9.9** (check before Session 19's release;
  attempt at 18.3 first): macOS/Linux installers for v0.9.9 are
  pending Actions capacity — dispatch `release.yml` on the v0.9.9
  tag; they attach to the published release automatically. Remove the
  pending note from the release body once they land.

---

## 8. Session prompts (paste-ready)

**The end-of-session rule:** every session's reply ends with the next
session's prompt, adapted to what actually shipped (release numbers
in §7 are the default; adjust if a release number was consumed or
skipped). The prompt below starts the plan. Later prompts are
generated the same way: one paragraph, referencing this spec, the
session's package, the §0 checklist, and the release number.

**Session 19 prompt (S1 — paste this to begin):**

> You are the autonomous lead frontend/product engineer for
> assadigit/swiftdl. First re-sync the clone
> (`git pull --ff-only origin main`), then read
> `docs/swiftdl-plus/UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC.md` fully —
> it is the approved plan for Sessions 19–23 and its §0 is your
> working contract. Execute **Session 19 (Package R1: rounder, more
> spacious buttons app-wide)** exactly as §3 specifies: the §2
> baseline table is measured truth, calibrate within §3's ranges,
> sweep every surface §3 lists, keep the exclusions, add contract
> test §20, keep §1–§19 green (`cd app && npm run check`), record QA
> evidence under `docs/swiftdl-plus/qa/session-19-1/` (DPR-2 light +
> dark captures of every swept surface, computed-evidence.json, PIL
> verification, VLM rounds to 0 Critical / 0 Major), add the
> `[Unreleased]` CHANGELOG entry, commit + push, then cut and publish
> release **v0.9.10** per §7 (tag, dispatch release.yml on the tag,
> verify assets, publish, `docs: record Release 0.9.10 (Session
> 19.2)` commit, DECISIONS entry with the next free number). Also
> attempt §7's carried v0.9.9 completion dispatch if still pending.
> Do not touch the empty-state redesign (that is Session 20) or the
> striped progress bar. When Session 19 is fully closed, end your
> reply with the Session 20 prompt from this spec's §8, adjusted for
> what shipped. The GitHub fine-grained token for pushes/dispatches
> will be provided in chat; use it transiently and never store it.

*(Sessions 20–23 prompts follow the same shape — §4/§5/§6 give each
package's goal, contract sections, QA list and release number; the
previous session generates the next prompt at close.)*

---

## 9. Plan-level definition of done

All five sessions shipped, released and published (0.9.10 → 0.10.0);
`npm run check` and `cargo test` green at every tag; the §20–§23
contract sections locked; the v0.9.9 pending-platforms item closed;
CHANGELOG continuous with no gaps; NEXT-SESSION.md pointing at the
plan's completion state; and every release installable by the owner
from GitHub releases.

---

## Appendix A — Owner asset pack: `swiftdl-empty-state-outline-assets.zip`

Uploaded by the owner 2026-12-18; landed in-repo at
`assets/swiftdl-plus/empty-state-outline-v1/` (this session, 18.3):

| File | Size | Notes |
|---|---|---|
| `swiftdl-empty-outline-light.png` | 1089×887 RGBA | light-theme empty-state illustration |
| `swiftdl-empty-outline-dark.png` | 1089×887 RGBA | dark-theme variant |
| `swiftdl-empty-outline-light.svg` | 220KB | PNG-wrapped SVG (same raster) |
| `swiftdl-empty-outline-dark.svg` | 220KB | PNG-wrapped SVG (same raster) |

Usage: Session 20 copies the PNG pair into `app/ui/public/empty/` and
references them per §4. The SVGs are kept in the pack for
provenance; the UI prefers the PNGs (the SVGs embed the same raster).
