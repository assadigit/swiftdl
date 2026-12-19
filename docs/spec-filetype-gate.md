# Spec: File-type control — choose what SwiftDL takes over from the browser (amended: §14 — Torrents)

- **Status:** Implemented (2026-12-10)
- **Owner:** assadigit/swiftdl (fork of harshsinghsv/swiftdl @ v0.6.5, `cf2d67d`)
- **Type:** UI/UX rework + functional feature (extension, native host, RPC, app UI)
- **Companion docs:** `docs/plan-filetype-gate.md` (session plan), `docs/session-prompt.md` (kickoff prompt)

---

## 1. Problem

SwiftDL's browser extension takes over **every** download the browser starts
(as long as it is enabled for the site and above the minimum size). A user
cannot say "take my videos, but let the browser keep PDFs". Investigation on
2026-12-09 confirmed no format check exists anywhere on the interception path:

| Layer | Gate today | Format check |
|---|---|---|
| Extension `shouldTake` — `extension/background.js:139-151` | enabled, state, scheme, Alt-bypass, browserOnce, per-site, min-size | **none** |
| Firefox response stopper `fileResponse` — `background.js:186-202` | saved-vs-rendered heuristic (disposition/MIME) | **none** |
| Native host `refused()` — `app/src-tauri/src/native_host.rs:59` | server refusal only (403 / sign-in page) | **none** |
| RPC `hand_over` — `app/src-tauri/src/rpc.rs:40-47` | http/https only | **none** |
| Manager `incoming()` — `app/src-tauri/src/manager.rs:495` | ask-vs-quiet routing only | **none** |
| Settings — `app/src-tauri/src/settings.rs` | 6 categories, used **only** for folder sorting | **none** |
| Popup — `extension/popup.js` | enabled, min-size, per-site | **none** |

Two adjacent oddities found during investigation:

- The app's clipboard-watch offer uses a **hardcoded** extension regex at
  `app/ui/src/main.ts:776` (zip|rar|7z|iso|exe|…|pdf|torrent) — a frozen
  proto-gate this feature replaces.
- The context-menu items ("Download with SwiftDL" on links/media) bypass all
  gates today; they are explicit intent and stay exempt.

**Consequence today:** keeping the browser for PDFs means disabling the
extension entirely or Alt-clicking every link. Users who want SwiftDL only for
big files (videos, archives) have no way to express that.

## 2. Users and scenarios

- **U1 — videos only.** Downloads big media with SwiftDL's segmented engine;
  wants PDFs/CSVs/images to stay in the browser (viewer tabs). *Setup: File
  types → Videos on, everything else off.*
- **U2 — everything except videos.** Gets big zips from work; the browser is
  fine for single clips. *Setup: all on, Videos off.*
- **U3 — fine-grained.** Wants zip/7z/tar taken but rar kept by the browser.
  *Setup: Compressed on, edit its list, remove rar.*
- **U4 — video sites.** Uses the "Download video" button on players; that flow
  follows the Videos toggle and shows a clear off-state, never a dead button.
- **U5 — discovers the gate late.** A download stays in the browser; they open
  the popup and see a "kept by browser" row naming the file and its group,
  with a one-click "Download with SwiftDL anyway" and a "File types" link.
- **U6 — one-off keep.** With all groups on, wants one file to stay in the
  browser: Alt-click (existing bypass) remains.

## 3. Non-goals

- No per-site × per-type overrides.
- No scheduling rules per type ("zip only at night").
- No engine changes — the engine stays type-agnostic.
- No full settings editor in the popup; the panel in the app is the editor.
- No changes to explicit-intent flows (composer add, context menus,
  CLI/MCP `add_unattended`, RPC `swiftdl.add`, playlists, metalinks).
- Torrents/magnets: exempt — no file exists to classify at handoff (a `.torrent`
  file itself classifies as Others).
- No import/export, no date-audit trail in v1 (see §11).

## 4. Vocabulary

- **Interception** — browser download start → app receiving it: `shouldTake`,
  `fileResponse`, native host, RPC port.
- **Gate** — the single decision "does SwiftDL take this one?".
- **Group** — one of five user-facing sets: **Videos, Documents, Compressed,
  Pictures, Others**. A group is **on** (SwiftDL takes it) or **off** (browser
  keeps it). No third state.
- **Category** — the existing six sorting folders + Other. Unchanged; sorting
  and gating are separate concerns with separate editors.
- **Unknown type** — no extension and unrecognized MIME → Others.
- **MIME fallback** — classification by `Content-Type` when the filename gives
  no usable extension (§8.3).

## 5. Groups

| Group | Default extensions (lowercase, no dot) |
|---|---|
| **Videos** | mp4 mkv avi mov webm flv wmv m4v mpg mpeg 3gp ts — plus mp3 wav flac aac ogg m4a opus wma (one toggle for all audio-video; users read "videos" as AV) |
| **Documents** | pdf doc docx xls xlsx ppt pptx odt txt rtf epub csv md |
| **Compressed** | zip rar 7z tar gz tgz xz bz2 zst iso img |
| **Pictures** | jpg jpeg png gif webp svg bmp heic avif |
| **Others** | exe msi dmg pkg deb rpm apk appimage msix bat jar — plus everything unknown (catch-all, always present in the UI) |

- Defaults mirror the category defaults in `settings.rs` `BUILT_IN` (Programs
  folds into Others) but are **independent lists**: editing the gate list never
  changes sorting and vice versa. Same defaults, separate concerns.
- "All on" = exactly today's behavior. "All off" = interception fully
  disabled, including video-page grabs (consistent with user intent; the popup
  shows an all-off hint row).
- The per-group list is editable (add/remove extensions). Removing a default
  (e.g. rar) really removes it — classification then falls through to Others
  only if no other group lists it.

## 6. Decision flow

```
browser download starts
  ├─ extension enabled?            no ──► browser keeps
  ├─ per-site enabled?             no ──► browser keeps
  ├─ min-size gate (existing)?  under ──► browser keeps
  ├─ Alt held / browserOnce (existing)? ──► browser keeps
  ├─ [NEW] type gate:
  │     group = classify(filename, mime)
  │     group ON  ──► hand off to SwiftDL (existing handoff, unchanged)
  │     group OFF ──► browser keeps; log "#<id> type gate: kept by the
  │                    browser (<Group>)"; record lastKept in storage.local
  └─ (unchanged) handoff: port → helper; on failure the browser keeps it
```

- Gate order: after the existing checks, before any handoff side effect.
  `shouldTake` is already async; one `storage.get` adds ~ms.
- **Firefox path:** `fileResponse` computes the filename (Content-Disposition)
  first, then calls the same type gate before `cancel: true`.
- **Explicit-intent flows are exempt** (§3): composer, context menus,
  CLI/MCP, RPC add, "Download with SwiftDL anyway" on the kept row.
- **Alt-click bypass remains** the one-off escape hatch for any gate.

## 7. Video-site grabs (YouTube etc.)

Player "Download video" buttons, the popup media list, and the PAGE row for
video sites are video downloads by definition — they follow the **Videos
toggle**:

- **Videos on:** behavior exactly as today.
- **Videos off:** the player button and popup video rows switch to a clear
  off-state — visible, disabled-looking, with "Videos are kept by the browser —
  manage in File types". Never a silent no-op.
- **Master switch off (§5's "All off" spirit):** video grabs are interception
  too — the same off-state, with the master-off hint (§10.4). The grab
  handler refuses with the reason rather than failing silently. (Added in
  Session 4's hardening pass; before it, a master-off extension still sent
  player grabs.)
- Media sniffing itself (badge counts, the popup's "On this page" list) is
  unaffected; SwiftDL still sees streams, it just won't take them over.

## 8. Data model and classification

### 8.1 Extension store (`chrome.storage.sync`)

```js
DEFAULTS.fileTypes = {
  rev: 0,                      // last app revision applied
  pendingSync: false,          // popup wrote while the app was unreachable
  groups: {                    // resolved, disjoint lists (see §10)
    Videos:    { on: true, extensions: [...defaults] },
    Documents: { on: true, extensions: [...] },
    Compressed:{ on: true, extensions: [...] },
    Pictures: { on: true, extensions: [...] },
    Others:   { on: true, extensions: [...] },
  },
};
```

`chrome.storage.sync` travels with the browser profile, so the gate follows the
user across their browsers — a feature, not a bug.

### 8.2 App store (`settings.json` via `settings.rs`)

New field (camelCase `fileTypeGroups` on the wire, `#[serde(default)]` so old
settings load unchanged and default to all-on):

```rust
pub struct FileTypeGroup { pub name: String, pub on: bool, pub extensions: Vec<String> }
pub file_type_groups: Vec<FileTypeGroup>,   // 5 entries after tidy
pub file_types_rev: u64,                    // bumped on every save touching it
```

`tidy_file_types()` (new, called where `tidy_categories` is): ensures all five
groups exist once, lowercase/dot-strips/dedupes extensions, keeps lists
disjoint (first group wins on a duplicate).

### 8.3 Classification — one algorithm, three copies, one fixture

```
classify(filename, mime):
  ext = lowercase extension of filename, query/fragment stripped
  if ext known in a group's list (order: Videos, Documents, Compressed,
     Pictures, Others — lists are disjoint, order is a formality)
      → that group
  if no ext (or unknown):
      mime prefix table:
        video/*, audio/*                          → Videos
        application/pdf, application/vnd.*, text/* → Documents
        zip/rar/7z/tar/gzip/bzip2/xz/zstd/iso mime  → Compressed
        image/*                                    → Pictures
        application/x-msdownload, x-executable     → Others
        application/octet-stream                   → sniff filename; else Others
      else → Others
  unknown → Others
```

Copies live in `extension/filetypes.js` (gate + popup + content script),
`app/ui/src/util.ts` (clipboard watch, grabber tags, panel preview), and no
Rust copy is needed (all Rust-side paths are exempt or receive already-gated
downloads; the only Rust additions are storage + sync). All copies must agree:
the truth table lives in `extension/tests/filetypes-fixture.json` and is
asserted by the extension's Node test (`tools/test_extension.cjs` gains cases)
and by a new `app/ui` type-check-time test script (`tools/test_filetypes.cjs`,
run in `npm run check`). The fixture is the spec.

### 8.4 Last-kept record (extension-local)

On a type-gate rejection, `background.js` writes to `chrome.storage.local`:
`{ lastKept: { name, group, url, at } }` (capped at the latest one). The popup
reads it directly — no app involvement.

## 9. Synchronization (app ↔ extension)

There is no app→extension push channel: native messaging and the RPC port are
extension-initiated only, and the app cannot write `chrome.storage`. Therefore:

- **Gate truth at decision time = the extension's store** (it must be local and
  fast). The app is the **editor of record**; the extension store is a cache
  plus the popup's quick-write surface.
- **App → extension:** every reply to `ping` and to a successful handoff
  piggybacks `fileTypes: { groups, rev }` (the app's resolved, disjoint lists).
  The extension merges when `rev` is newer than its stored `rev` and it has no
  `pendingSync`. Pings happen at extension install/startup/reload and on every
  popup open (`popup.js` `checkConnection`), so the popup is always fresh.
- **Extension → app (popup quick-toggles):** the popup writes its local store
  (instant gate effect), then writes through via the existing channels:
  port first (`swiftdl.filetypes` RPC, new), native message
  `{ type: "filetypes", … }` as fallback (new handler in `native_host.rs`
  persists to `settings.json`; if the app is running it forwards via the local
  API to avoid write races — same pattern as `via_local_api`). If both fail,
  set `pendingSync: true`; the next successful ping/handoff retries, and while
  pending, incoming pushes are deferred.
- **Convergence:** changes made in the app panel reach the extension at the
  next ping or handoff attempt that reaches the app (worst case: a browser
  restart or extension reload). This is a documented v1 limitation
  (acceptance: "a settings change applies after popup open, handoff attempt,
  or browser restart").
- **Conflicts:** last-writer-wins on `rev`; a collision logs a warning and
  converges on the app's next save. Acceptable in v1 (both surfaces are
  rarely open at once).

## 10. UI surfaces

### 10.1 App: "File types" settings tab (the editor)

- New tab in the settings nav between Browser and About:
  `data-tab="types"` / `data-panel="types"`.
- **Master row: "Take over downloads"** — switch + the existing extension
  `enabled` state, surfaced here for the first time (writes through like a
  popup toggle). Description: "Choose which file types SwiftDL takes from your
  browser. Turn a group off and the browser keeps those downloads itself."
- **Five group rows**, each: category icon (existing `CATS` colors — video,
  doc, archive, image, file), name, covers-line (e.g. "mp4, mkv, webm … and
  audio like mp3, flac"), switch, and an expandable **list editor** (chips of
  extensions; add via input, remove via chip ×).
- Off rows render dimmed **except while their editor is expanded** (you are
  editing the list you are about to enable).
- **"Reset to defaults"** at the bottom: confirm popover → all groups on, lists
  back to defaults, rev bump.
- Standard dialog semantics: staged like every other settings tab; Save writes
  and bumps `rev`; Cancel restores. The **Others row is always visible** (it
  is the catch-all and the all-off state).
- One "Learn more" paragraph under the list: "Browsers handle documents and
  images well; SwiftDL's segmented engine shines on big media and archives."

### 10.2 Extension popup

- New compact **File types** section under the per-site switch: five small
  switches with group icons, plus **"Manage in SwiftDL"** (native `show` →
  app Settings → File types via the existing jump).
- **Kept-by-browser row** (when `lastKept` exists and is recent): group icon,
  file name, "kept by browser" tag, **"Download with SwiftDL anyway"**
  (explicit intent → `sendToApp`), and a "File types" link.
- Videos-off state on the media list (§7) and an all-off hint row.

### 10.3 Main-window affordances

- Clipboard watch (`main.ts:776`) replaces its hardcoded regex with
  `classify()` from `util.ts`: offer only when the group is on (or the link is
  media/torrent, as today).
- Find-files-on-a-page results: rows whose group is off get a quiet
  "browser keeps" tag; clicking still adds (explicit intent).

### 10.4 Copy (final strings)

| Where | String |
|---|---|
| Tab name | File types |
| Master toggle | Take over downloads |
| Master description | Choose which file types SwiftDL takes from your browser. Turn a group off and the browser keeps those downloads itself. |
| Group covers (examples) | mp4, mkv, webm … and audio like mp3, flac / pdf, docx, xlsx, pptx … / zip, rar, 7z, tar … / jpg, png, webp, svg … / programs, installers and unknown types |
| Learn more | Browsers handle documents and images well; SwiftDL's segmented engine shines on big media and archives. |
| Popup kept row | kept by browser + Download with SwiftDL anyway |
| Videos-off hint | Videos are kept by the browser — manage in File types |
| Master-off hint (player panel) | SwiftDL is not taking over downloads. Turn on Catch downloads in the popup. |
| Master-off hint (popup media list) | SwiftDL is not taking over downloads. Turn on Catch downloads above. |
| Popup all-off hint | Every file type is off. SwiftDL will take over nothing. |
| Kept-row success | Sent to SwiftDL |
| Log line | `#<id> type gate: kept by the browser (<Group>)` |

All strings English, plain voice, no marketing. No placeholder text ships.
The master-off hints (added in Session 4's hardening pass: the master
switch must disable video grabs too, §5, and every off-state explains
itself) and the popup all-off hint and kept-row success state were
ratified after their first use; they follow the same table's voice.

## 11. Out of scope / later

- "Changed on \<date\>" audit footnotes per group.
- Badge hints for kept downloads (the badge stays a media counter).
- Per-site type overrides; scheduled type rules; Music as its own group.
- Merging the panel editor with the sorting-categories editor.

## 12. Test matrix (fixture-owned)

The fixture `extension/tests/filetypes-fixture.json` is the single source of
truth; both test runners assert it row for row. Minimum coverage:

| Case | Input | Expected |
|---|---|---|
| T1 | `movie.MP4` | Videos (case-insensitive) |
| T2 | `movie.mp4?sig=x#frag` | Videos (query/fragment stripped) |
| T3 | `report.pdf`, Documents off | browser keeps, lastKept recorded, log line |
| T4 | `setup` + `video/webm` | Videos (MIME fallback) |
| T5 | `setup` + `application/pdf` | Documents (MIME fallback) |
| T6 | `archive.tar.gz` | Compressed (final extension wins) |
| T7 | `photo.HEIC` | Pictures |
| T8 | `weird.zzz` | Others |
| T9 | no filename, `application/octet-stream` | Others |
| T10 | `x.zip` with Compressed list edited to remove zip | Others |
| T11 | custom `rar` added to Videos, Compressed keeps rar | Compressed (app-side tidy keeps lists disjoint, first-listed group wins) |
| T12 | `file.torrent` | Others |
| T13 | master toggle off | all interception off (gate short-circuits) |
| T14 | popup toggle with app unreachable | local write + pendingSync; converges after ping |
| T15 | app save bumps rev → next ping reply merges | extension store updated |

Plus behavior tests: `tools/test_extension.cjs` gains simulated
`shouldTake` cases; `cargo test` covers `tidy_file_types` round-trip and the
native-host `filetypes` persist path; `npm run check` type-checks the UI.

## 13. Acceptance criteria

1. With a group off, downloads of that type stay in the browser on Chromium
   (onDeterminingFilename path) and Firefox (response-stop path), with the
   kept-by-browser row appearing in the popup.
2. With all groups on (default), behavior is byte-for-byte today's.
3. Settings changes made in the app reach the extension per §9's convergence
   rule; popup toggles reach the app's store immediately when it is reachable.
4. Video-page grabs honor the Videos toggle with a visible off-state.
5. `npm run check`, `tools/test_extension.cjs`, `cargo test --workspace` all
   pass; fixture cases T1–T15 green on both runners.
6. Light and dark themes verified on the new panel; screenshots attached to
   the PR/commits (per CONTRIBUTING).

## 14. Amendment — the Torrents group (2026-12-20, Session 25)

The owner directed a dedicated category for torrent magnet links
(SESSION-25-SPEC §3). The gate gains a **sixth group, Torrents**, and this
amendment records what changed; the five-group wording of §5/§8.3/§12 above
stands as history — this section wins, and the fixture remains the spec's
truth table.

**Membership is two-sensed, and the split is the design:**

1. **The `magnet:` scheme — inherent, not editable.** Every magnet link is a
   Torrents item by definition, the way Videos owns video MIME types. It is
   not an extension chip and cannot be removed from the group; the group's
   cover line states it ("magnet links and .torrent files").
2. **The `torrent` extension — an ordinary editable list item.** The group's
   default list is `["torrent"]`, so a `.torrent` file download classifies
   to Torrents (fixture T12, flipped from Others). Removing the chip makes
   .torrent fall back to Others, the same fall-through T10 documents for
   zip (fixture T23, new).

**The synchronized copies (§8.3's rule) each gain the sixth entry**:
`extension/filetypes.js` (`GROUPS.Torrents = ["torrent"]`, `ORDER` gains
`"Torrents"` before `"Others"`), `app/ui/src/util.ts` (`GATE_GROUPS`/
`GROUP_ORDER`), `app/src-tauri/src/settings.rs` (`BUILT_IN_GROUPS`/
`GROUP_ORDER` as six-entry arrays; a missing name in the wire still skips —
an older extension store that never heard of Torrents reads as "on"), and
the fixture.

**The decision flow — where the group's toggle now rules:**

- The background's `"magnet"` message case (the page button's magnet click)
  returns `{ ok: false }` when `fileTypes.groups.Torrents.on === false`,
  after the existing enabled/siteDisabled checks; the content script's
  existing `!res?.ok` fallback hands the click to the browser, which routes
  magnet links to the OS default handler. A missing group is `undefined`,
  never `false` — an older store is unaffected until the app's six-group
  push lands.
- The app's clipboard offer (main.ts) offers a copied magnet link only when
  the Torrents group is on (`torrentTakes`, the same missing-means-on
  fallback) — the same rule the browser click now follows.
- `.torrent` file downloads need no new code: `classify` routes them to
  Torrents and the existing group check in `shouldTake` (§6) keeps them
  when the group is off (fixture T22, new: the gate field is T3's shape).

**What stays ungated — the explicit-intent boundary, restated (§3/§6):**
the context menu's "Download with SwiftDL" on a magnet link, the
New-download composer's paste of a magnet link, the popup's "anyway" path
and the local JSON-RPC hand-over all keep working when Torrents is off —
the owner asked SwiftDL, so SwiftDL takes it. The harness pins exactly
this boundary (the magnet right-click and `anyway` sims, unchanged).

**Surfaces:** the app's File types panel and the extension popup's type
list are ORDER-driven and render the sixth row with no further change; the
panel's master switch, `types-hint` summary and Reset-to-defaults row work
unchanged over six groups. Default **on**.
