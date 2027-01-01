# UX Polish — QA evidence (Activity Hierarchy & Download UX Polish)

Spec: `docs/specs/SWIFTDL-ACTIVITY-AND-DOWNLOAD-UX-POLISH-SPEC.md`
Branch: `feature/download-ux-polish` · captures taken with the browser preview
backend (`app/ui/src/mock.ts`), which mirrors the Rust model's states.

`before/` — `main` at 044b3b3, before the change. `after/` — the branch.

## Measured before → after (DOM-measured, viewport 1440×900 unless noted)

### A. Main download list

| Measurement | Before | After |
|---|---|---|
| Active (bar) row height | 67 px | 72 px (min-height 70; spec band 68–72) |
| Completed row height | 46 px | 46 px (compact baseline kept) |
| Metadata line | `6.10 GB2.38 GB12.5 MB/sDownloading` (unlabeled) | `6.10 GB total · 2.17 GB downloaded · 10.6 MB/s ● Downloading` |
| Total-size weight | 400 (plain) | 600 semibold, `--text-2` — the line's one lead value |
| Downloaded-bytes weight | 400 | 450 (never bold — supporting info) |
| Completed metadata | size + time, plain | same grammar, stepped to 450/`--muted` (no whole-row opacity: 1.0) |
| Toolbar tiles → header divider | 1 px | 17 px (spec 14–18) |
| First row inset after divider | 0 px | 8 px |
| Speed ↔ state grouping | loose siblings | one `.m-live` group, 8 px internal gap |

Narrow-list ladder (container widths, verified no overlaps at every step):
downloaded group folds at ≤860 → plain-language labels at ≤760 → fixed slot
widths yield at ≤640. The default 1120 px window's list (~870 px) shows the
full labeled line. Filename/slot/percent clearances measured at list widths
1196/876/816/692/412: zero collisions across all nine rows.

### B. Show advanced download options (Settings → General)

| Check | Result |
|---|---|
| Default (fresh + older settings files) | off — Rust `#[serde(default)]` + `Default` false; older-file test in `settings.rs` |
| Off, browser-caught New download | `.adv` display:none — no gap, no divider; Address/size/resumability/Category/Save to/footer all present |
| Off, main composer | row hidden; `display:none`, takes no space |
| On (both entry points) | disclosure rendered, collapsed (`aria-expanded="false"`), exactly Mirrors + SHA-256 |
| Save/Cancel staging | Save persists through `set_settings` (verified via `get_state`); Cancel drops the staged edit |
| Already-open composer | reads the preference once at open (`add.adv` snapshot) — a later save never mutates it |
| Mirrors/SHA-256 validation (on) | bad SHA-256 → `.bad` + title, submit blocked; bad mirror → same; valid values submit and the window switches to progress |
| camelCase round trip | `"showAdvancedDownloadOptions":true` ↔ struct (Rust unit test) |

### C/D. Per-download progress window

| Measurement | Before | After |
|---|---|---|
| Pause glyph | 15×15 | 18×18 (button stays 42 px, 8 px gap) |
| Percentage | 15 px | 17.5 px (spec 17–18; filename 15.5 px display stays senior) |
| Paused Resume control | green `btn primary`, no icon | `btn resume`: `--amber` ground, play glyph (light: #8F6209/white 5.4:1; dark: #E9A13A/#241a05 7.1:1) |
| Status/bar/control agreement (paused) | bar amber, status amber, button green | all three amber |
| Queued card | bar neutral, status amber, button green | bar neutral, status `--muted`, button green (Start) — one waiting state |
| Live metadata | `"11.0 MB/s   ·   6m 0s left   ·   8 connections"` (`white-space: pre`) | three inline groups, 16 px gap, wraps safely |
| Technical metadata | always visible (kv) | one collapsed **Show details** (`aria-expanded`/`aria-controls`); expanded height 589 px < 780 cap |
| Details by type | standard only | standard: Location/Resume/Address + parts table · video: Location/Quality/Address · torrent: Location/Files/Address |
| Collapse → reopen | — | values preserved (kv keeps rendering behind `hidden`; full paths/URLs in `title`) |
| Collapsed card height | 349 px | 309 px (cleaner default view) |

States captured: downloading, completed, paused (light + dark), resumed
(→ queue under the one-at-a-time default), queued, failed, unknown-size
preparing (no fabricated %: `segbar run indet`, empty numbers), video
(`?media=item`), torrent (`?torrent=group`).

### E. Spacing/polish

Active-row padding 7/8 px + 5 px line gap + 6 px bar gap (height from
spacing, not enlarged text); toolbar container padding-bottom 8→16 px
(tile ladder `--t-art` 60/72/88 and `--t-pad` 8×5×10/9×7×11/10×8×12
untouched); metadata groups on one 18 px rhythm with tabular numerals;
first-row 8 px inset (a margin — collapses while the list is empty).

### Guardrails re-verified

Warm light + graphite dark themes captured; no whole-row opacity on
completed rows; no new palette (Resume reads `--amber`); `.row.downloading`
tint/left-edge verbatim; progress bar treatments and math untouched; the
toolbar, inspector and unrelated screens untouched.

### Preview QA knobs (mock-only)

`?adv=1` boots the preference on (browser pages cannot share the Settings
dialog's saved state across contexts); `?media=item` / `?media=prep` add a
live video download / the preparing state. The real persistence path is the
Rust round-trip test plus the Settings wiring; both knobs live in
`mock.ts` only.

## The release record — v0.13.25

**Published as the official Latest release:**
https://github.com/assadigit/swiftdl/releases/tag/v0.13.25 ("SwiftDL
0.13.25", `draft=false`, `prerelease=false`, `make_latest=true` —
`releases/latest` → v0.13.25, verified after promotion).

- **Commits:** the squash of PR #5 (`51bcd9a`), the CI wiring (`ad73f1a`),
  the release bump `b102a05` (version 0.13.25 in the eight places the
  0.13.24 bump touched; the CHANGELOG entry in the house style), tag
  `v0.13.25` on it.
- **CI:** the `test` job SUCCESS on both the PR commit and the release
  commit — the full `cargo test --workspace` plus the UI build and the
  contract suites on GitHub's ubuntu-22.04 runner, the new 65-assert UX
  polish contract included. The `macos` compile check cancelled by the
  standing condition, as on every previous run.
- **Release run:** create-release, app windows-latest, app windows-11-arm,
  app ubuntu-22.04 and extension SUCCESS. `app macos-latest` cancelled by
  the standing condition at the 15-minute queue mark — twice (the tag's own
  run and one idempotent retry dispatched for a runner; both cancelled, the
  documented macOS capacity block, so `checksums` was skipped both times).
- **SHA256SUMS.txt hand-built** per the documented contingency (the
  v0.13.20/21/22 lanes): all 13 assets re-downloaded through the
  authenticated API path and hashed against GitHub's reported digests,
  written in the `LC_ALL=C sha256sum -- *` order, attached, re-downloaded
  byte-identical.
- **The re-dispatch draft fork, consolidated:** the retry's create-release
  job could not see the existing draft (the by-tag endpoint hides drafts)
  and POSTed a second one for the same tag, so the retry's app builds
  landed in a duplicate while its extension job — which resolves by tag
  through `gh` — clobbered into the original. The duplicate (nothing
  unique: only the retry's installer builds) was deleted; the original,
  whose 13 assets the hand-built sums verify, is the published release.
  The workflow's create-release now also looks for a draft by listing
  before POSTing (the fix this race earned, with `tag_name` re-sent on
  every PATCH — the draft-update tag gotcha).
- **13 assets:** Windows Setup x64/ARM64 + MSI x64/ARM64, Linux
  AppImage/deb/rpm, the Chromium extension zip + Firefox xpi, the Linux
  silent lane (`swiftdl.crx`, `swiftdl-updates.xml`,
  `swiftdl-linux-extensions.zip`) and `SHA256SUMS.txt`. No macOS DMG this
  build (the capacity block above; v0.13.24's macOS assets remain the
  current macOS download).
- **Public bytes verified:** the by-tag endpoint resolves to the published
  release with the badge-style notes (`scripts/release-notes.mjs`), and
  unauthenticated downloads of every installer class plus the sums return
  HTTP 200 — checked before and again after the promotion.
