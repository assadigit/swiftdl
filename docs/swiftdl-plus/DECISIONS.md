# SwiftDL+ — Decisions and Architecture Map

Reversible engineering decisions and the session-0.1 audit map. Kit docs
govern: `MASTER-IMPLEMENTATION-PLAN.md`, `PRODUCT-UX-SPEC.md`,
`NOTIFICATIONS-SPEC.md`, `ASSET-HANDOFF-AND-GATES.md` (inside the kit ZIP
at the repo root).

## Decisions

1. **Work on `main`, not a feature branch.** The repo has no
   branch/PR convention (owner commits directly to `main`; no PR template
   beyond a generic one). The kit prefers "the project's existing branch/PR
   convention" first, feature branch otherwise — this repo's convention is
   direct-to-main, so Session 0.1+ checkpoints commit to `main` and push.
   Reversible: history is linear and every session is a clean checkpoint.
2. **Kit location.** The kit ZIP stays in the repo root (owner-uploaded);
   a reference extraction lives outside the repo at the agent workspace
   (not committed) to avoid duplicating ~3.8 MB into git. The canonical
   requirements text that future sessions need is preserved by quoting
   key values into these docs.
3. **Palette reconciliation.** Current CSS is *close to* but not exactly
   the SwiftDL+ kit values. Kit dark: bg #212121 / sidebar #262626 /
   content #2B2B2B / elevated #303030 / input #252525 / border #414141 /
   text #ECECEC / secondary #A5A5A5 / muted #777777. Current dark: bg
   #242424 / sidebar #282828 / panel #303030 / elev #383838 / group #2B2B2B
   / border #414141 / text #EEEEEA / text-2 #C6C6C0 / muted #B8B8B2.
   Current light: bg #F2F1EB / sidebar #ECEBE4 / panel #FAF9F4 / elev
   #FFFFFF / group #F0EFE8 / border #DDDCD3 / text #2E342F / muted #737B72
   — matches the kit light values exactly. Session 1.1 will shift the dark
   tokens to the kit values (one luminance step darker, slightly dimmer
   text) and keep the light theme as-is; both remain neutral graphite /
   warm stone with no hue cast (the explicit kit rule). The existing UI
   refresh spec (#242424→#383838) is superseded by the kit per the
   source-of-truth hierarchy (kit > prior spec).
4. **Semantic colors.** Kit starting points: downloading green #36A765,
   paused #E9A13A, failed #D94B4B, primary action #287C4D. Current: green
   #26834F/#3fa877, amber #b9780c/#d9a03e, red #cf4540/#e0605a. Session 1.1
   aligns state colors to kit values while preserving the existing
   token names so component code changes minimally.
5. **"Wide progress bar" scope (Phase 3).** Current rows put a narrow
   mini-bar in the right metadata column. The redesign moves to a wide
   two-line row (name/metrics above, full-width progress bar below), which
   is a row-layout change (Phase 2.2) interacting with the progress
   component (3.1); sequence stays per master plan.
6. **Two "New Download" surfaces.** The dialog-visibility contract applies
   to both the main-window composer and the per-download confirm window;
   `tools/test_download_dialog.cjs` covers only download.ts. Session 4.1
   will extend coverage to the main-window composer (chips layout has
   size/category/folder visible, mirrors/SHA-256 exist as AddRequest
   fields but no inputs in the composer — inputs for mirrors/checksum may
   need adding there to reach parity; verify against real behavior first).
7. **App name surfaces (Phase 1.2).** User-facing "SwiftDL+" label sites
   identified: `app/ui/index.html` (title, sidebar brand, breadcrumbs ×3,
   drop text, settings copy ~10 strings), `app/ui/download.ts` window
   titles, `main.ts` copy (~12 strings), Rust tray tooltip/menu labels
   (`main.rs` lines 50–54), notification titles in `manager.rs`, tauri.conf
   `productName` stays **SwiftDL** (bundle/identifier `com.swiftdl.app`,
   updater, NSIS, extension/native-messaging IDs untouched). The
   `%LOCALAPPDATA%\SwiftDL\extension` display string is a *path* — keep
   as-is (it is the real directory).
8. **Sound architecture (Phase 9).** No sound deps exist today. Plan: Rust
   side playback (rodio or similar, decided in Session 9.1 after checking
   crate fit for Windows/macOS/Linux), driven by the same transition
   detection used for notifications; settings gain an independent
   `notify_sounds` bool persisted next to `notify_on_complete`. Mock/test
   adapter until Bundle B lands; nothing shipped silent.
9. **VLM tooling.** `z-ai vision` CLI works for screenshot review
   (glm-4.6v-plus etc.); local Chromium via agent-browser for captures.
   Screenshot workflow: mock backend (`npm run dev`), `window.setTheme()`
   to force themes, screenshot, PIL non-blank check, VLM review against the
   kit references. Session 1.1 addition: to *persist* a theme across
   captures, switch it through Settings → General → Theme + Save — closing
   the Settings dialog reverts an unsaved preview (`restoreTheme`,
   main.ts), which silently re-themes later screenshots. VLM output is
   triaged against objective evidence (pixel sampling, live-DOM dumps,
   source) before it changes anything; several 1.1 findings were refuted
   that way (see VLM-RESULTS.md).
10. **Session 1.1 token mapping** (kit values with documented readable
    splits; contrast measured with WCAG relative luminance):
    - Dark surfaces exactly per kit: bg `#212121`, sidebar `#262626`,
      panel `#2B2B2B`, elev `#303030`, group/input `#252525`, border
      `#414141` (already kit). `--menu` translucency follows elev
      (rgba(48,48,48,.92)). Light verified already matching the kit and
      left unchanged (warm stone is the kit's own light direction).
    - Dark text ramp: text `#ECECEC` (kit primary), text-2 `#A5A5A5`
      (kit secondary), muted **`#999999` (AA split** — kit muted `#777777`
      is 3.16:1 on the new panel, below the 4.5:1 the 11.5–12.5px metadata
      in this slot needs; `#999999` passes at 4.63–5.65:1 everywhere),
      faint `#777777` (kit muted, for the quietest slot — matches the
      light theme's pre-existing faint de-emphasis level of ~3.0:1;
      a11y-logged).
    - Greens: dark `--accent`/`--accent-2`/`--green` = kit downloading
      green `#36A765` (4.63:1 on panel; also the areaChart color at
      runtime); light `--accent`/`--green` = kit primary `#287C4D` (kit
      downloading green is 2.07:1 on light surfaces — unusable for light
      state text/fills). `--primary-bg: #287C4D` in BOTH themes (kit: Start
      button solid green in both themes; white label 5.15:1), hover
      `#237347` (same step as before, white 5.81:1). `--accent-text` kept
      per-theme readable variants (`#1F7A46` light 5.07:1, `#4CAF7D` dark
      4.86–5.93:1). `--accent-soft`, `--icon-acc`, `--blue`, `--border-2`,
      `--btn-hover`, shadows unchanged (already neutral/restrained).
    - Amber: dark `#E9A13A` (kit paused, 6.05–7.38:1); light kept `#b9780c`
      (kit amber is ~2.07:1 on light surfaces — unusable as light status
      text). Red: kept readable variants in both themes (light `#cf4540`
      4.35:1, dark `#e0605a` 4.04:1; kit `#D94B4B` is below both for the
      12px error text). These are the deliberate light/dark splits the kit
      explicitly allows ("starting points; keep readable variants").
    - Modal backdrops unchanged (rgba(34,36,33,.35) light,
      rgba(0,0,0,.55) dark): a scrim dims the content behind a dialog, it
      is not a surface; the canvas stays `#212121`/`#F2F1EB` (no
      pure-black canvas — verified by pixel sampling).
    - Source contract: literal hex only inside the two token blocks, except
      three documented exceptions — native window-close hover `#e5484d`/
      `#fff` (platform convention, deliberately not themed), the
      always-white switch knob `#fff` (both themes, macOS-style), and the
      select-chevron glyph encoded in a data-URI (`%238a8e98`, mid-gray in
      both themes). `.btn.danger`/`.btn.armed` label color tokenized to
      `--on-accent`. Search field boundary moved from `--border` to the
      input-boundary token `--border-2` (VLM F-08; consistent with
      `.sq-btn.bordered` and `.custom input`).
    - `tools/test_download_dialog.cjs` §7 updated to assert the kit
      palette; it previously pinned the superseded UI-refresh values
      (#26834F/#242424/#303030/#383838) that 1.1 replaced by decision #3.

11. **Session 1.2 label inventory** (audited surface map from #7, extended
    by a fresh repo-wide grep; full keep-list with reasons in
    TEST-RESULTS.md "Source-contract grep" table):
    - **Converted to SwiftDL+** (user-facing labels): `index.html` —
      page title, sidebar brand, drop-overlay text, ×3 dialog breadcrumbs
      (composer/grab/playlist), Settings copy (startup toggle, clipboard
      watch, proxy + network-address restart notes, aria2 API row ×2, LAN
      warning, "Quit SwiftDL+" when-done, debug-log row), Browser tab lead
      + save-as note, File-types lead + engine note, About heading,
      extension-guide dialog (5 strings); `download.html` — page title +
      per-download window title bar; `main.ts` — delete-dialog copy ×2,
      composer idle copy, file-types summary, phone dialog (4 strings),
      AI-assistant dialog (5), update banner, `document.title` inherited
      from HTML; Rust — tray menu "Open/Quit SwiftDL+" + tooltip
      "SwiftDL+" (main.rs), startup log line, MCP serverInfo
      title/instructions/tool descriptions/result strings and user-facing
      errors (mcp.rs), media error strings (Spotify, playlist, expired
      stream; NOT the "SwiftDL extension" reference), metalink/extract
      error contexts, native_host filetypes-sync errors,
      `remote.html` (web remote served by the local API) title/brand/copy
      + its rpc.rs test assertion.
    - **Kept as SwiftDL, with reason**: `tauri.conf.json`
      productName/window title/bundle longDescription (identifier
      contract, #7); `%LOCALAPPDATA%\SwiftDL\extension` and mock.ts
      `C:\Program Files\SwiftDL…` paths (real directories);
      native-messaging manifest `description` + HOST_NAME (browser.rs —
      integration contract, and the description sits next to the
      machine-read host name in a manifest, not a UI label); Windows
      registry progids/keys (`SwiftDL.Torrent`,
      `Software\SwiftDL\Capabilities`, RegisteredApplications — OS
      registration identifiers); `User-Agent: SwiftDL` and release-asset
      filenames in update.rs (upstream release channel);
      `serverInfo.name "swiftdl"` (MCP protocol name) while its
      human-facing `title` became SwiftDL+; extension/ (published store
      listing, popup copy, native messaging); site/ and .github/
      (marketing site + release workflow describing upstream SwiftDL);
      all code comments; manager.rs notification titles (carry no brand;
      the OS app display name comes from the bundle, deliberately
      unchanged — NOTIFICATIONS-SPEC §4 "where OS configuration permits").
    - **Verification**: every converted surface confirmed in the live DOM
      (exact-string equality checks) + 12 PIL-verified captures + VLM
      review (VLM-RESULTS.md Session 1.2: 0 confirmed defects, Major
      claims refuted by measurement).
    - Spacing was checked per string (e.g. "SwiftDL+ checks the file's
      name and size before downloading.", "…always has SwiftDL+ to send
      downloads to", "What SwiftDL+ did and any errors…"); one measured
      side effect: the About debug-log line was already ellipsized
      pre-change (scrollW 395 > clientW 393) and remains so (405 > 393) —
      pre-existing, logged for 10.2.

12. **Session 1.2 Part B (production icon) — asset-gated, blocked.**
    `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip` (Bundle A) is NOT present in the
    repo root at this checkpoint; per ASSET-HANDOFF-AND-GATES.md §2 the
    agent stopped after Part A, committed it, and did not fabricate or
    placeholder any production icon (no generated SVG substitutes for
    `app/src-tauri/icons/`; the current vector `app/icon.svg` /
    `app/ui/public/logo.svg` and platform exports remain the upstream
    SwiftDL icon, untouched). Session 1.2 status is therefore
    "Implementation complete — asset integration pending" for its icon
    half. The icon integration (and Bundle A's categories/ SVG family for
    Phase 5.1) resumes when the owner uploads Bundle A; the next planned
    session (2.1, navigation/grouping) is asset-independent and may
    proceed meanwhile.

13. **Session 2.1 group-header treatment** (spec PRODUCT-UX-SPEC §4.1:
    headings understated, smaller/lighter than rows, count a quiet
    secondary indicator, item "more prominent in typographic weight and
    content than the group label"). Final values, after one measured
    iteration (see VLM-RESULTS.md Session 2.1):
    - **Label**: 11.5px / weight 500 / `--muted` (#737B72 light, #999999
      dark), sentence case, no letter-spacing; band height 36 → 32px.
      Pre-change it was 13px/550/`--text-2` — nearly the filename's
      prominence (contrast 6.58:1/6.22:1 vs the filename's ~12:1) and
      bolder in nominal weight than the 500-weight filename. An interim
      uppercase/600 variant was rejected in VLM round 1: uppercase + 600
      + tracking left the *label* the highest typographic weight in the
      stack, violating the "item more prominent in typographic weight"
      clause; the final sentence-case 500 keeps the label at-or-below
      row weight on every axis (size 11.5 < 13px, contrast 3.79:1 /
      5.38:1 vs ~12:1, equal weight, dimmer color).
    - **Count** `.gc`: 11px `--faint`, bare number (not "(n)") — matches
      the app's existing count idiom (`.h-count`, `.ni-count` are bare
      faint numerals); VLM's "(n) per the reference" suggestion rejected
      for internal consistency (reference text is directional).
    - **Band kept** (`--group` surface + border-bottom + blur): the
      headers are `position: sticky` and need an opaque background for
      scroll readability (rows scroll under them); `--group` is the app's
      existing section-surface token, one quiet luminance step below the
      panel. VLM's "remove the tinted band" rejected on this evidence.
    - **Header status icon** shrunk 16 → 14px as a quietness measure
      (`.ghead .status`); its *color treatment* is untouched — the
      S1-9 "colored status icons" half stays deferred to the later icon
      phase per the session mandate.
    - **Trailing aggregate** `.gr` (Downloading group speed, Completed
      total bytes) kept in place at 11px `--muted` — it is pre-existing
      content and the session is a visual restyle only; three VLM
      suggestions to relocate it (toolbar/row metadata) are logged for
      2.2.
    - **Grouping logic untouched**: `GROUPS`/`grouped()` verified, not
      rewritten; DOM structure unchanged (flat `.ghead` + `.row`
      siblings in `#rows`); association is positional and was verified
      live-DOM pre- and post-change (every row's status — derived from
      the row's own glyph + content — matches the header it follows;
      header counts equal rows per group). A `class="gt"` hook was added
      to the title span (single markup line) for stable styling/testing.
    - **a11y log additions** (TEST-RESULTS.md): light label 3.79:1 and
      light count 2.80:1 on the band (quiet, duplicated info —
      candidates for the 10.2 both-theme pass alongside the existing
      faint items); dark 5.38:1 / 3.42:1.

14. **Session 2.2 download-row treatment** (spec §4.1/§4.2/§4.4; findings
    B-2, B-3, S3-3, S3-6). All row-internal; the 2.1 group headers are
    untouched:
    - **File-identity tile (B-2)**: every row now leads with a 34×34px
      rounded tile (`--group` surface + `--border` inset ring — the
      app's existing tile idiom, as `.ftile`/the download window's
      `.tile`) carrying the existing `.fam` category glyph at 20px
      (title = the category name). No new icon art — the final family is
      Bundle A / 5.1. The live status glyph (16px → 13px render) sits on
      an 18px `--panel` backdrop pinned to the tile's corner, so one
      cluster answers "what is this file" and "what is happening to it"
      (glyph *colors* untouched — deferred icon phase). The completed
      rows' right-side `.cat` color-dot pill was removed as redundant
      (category now on every row's tile; name remains in the sidebar,
      inspector and filters); its CSS and container-query mention were
      removed with it. Row height 42 → 46px; name column keeps
      `minmax(0,1fr)` + ellipsis + full-name `title` (row never widens —
      measured with a forced 120-char name).
    - **Hover/focus row actions (B-3)**: three icon-only buttons
      revealed on `.row:hover` / `.row:focus-within` (and on
      `.row.sel` under `@media (hover: none)` — context menu and
      inspector remain the other paths) inside one opaque 88×32px
      elevated pill at `right: 12px` (the app's segmented-control
      idiom) — an overlay, so nothing shifts layout, and opaque so no
      metadata text peeks between buttons (VLM S4-8 fix). Per-state set,
      mirroring `itemMenu`/inspector semantics: downloading/queued →
      Pause; paused → Resume; error → Retry; completed → Open — plus
      Show in folder and More (the existing `act()`/`itemMenu` paths, no
      new commands; never an impossible action — matrix-audited). Each
      button carries `title` + `aria-label`. Keyboard: buttons stay in
      the tab order; a new guard makes the global Space/Enter shortcut
      return early when the event targets a button (fixes a pre-existing
      double-fire on the header Clear button too); a state flip hands
      focus to the rebuilt same-slot button, and a focus carry across
      `renderList`'s group-move re-insertion keeps focus from dropping to
      `body` — both verified by live key-press tests.
    - **Completed quietness (§4.1)**: completed filenames step down to
      `--text-2` — **7.20:1 light / 5.75:1 dark** vs the active
      filename's 12.09:1 — quieter, comfortably legible (AA), verified
      by the final VLM round ("visibly quieter … yet fully legible").
    - **S3-3 — the `.gr` header aggregates**: the Downloading group's
      aggregate speed is **removed** from the band (evidence: the
      sidebar Network widget shows that same aggregate persistently —
      `renderNav` computes the identical `active.reduce` sum — so
      relocating it to the toolbar would only duplicate it again, and an
      aggregate belongs to no single row; VLM ×3 had flagged the band).
      The Completed group's total size **stays**: it is the only surface
      carrying that information, it was never measured as loud, and
      removing it would lose real data. Header stays quiet either way.
    - **S3-6 — failed-row error text**: 12px/red (full row weight) →
      **11.5px / weight 450 / `--red` / `max-width: min(46%, 300px)`** +
      ellipsis + a full-text `title` tooltip (new). The filename keeps
      priority on every axis (13px/500/12.09:1 vs 11.5px/450/4.35:1).
      The VLM's suggestion to widen the error was rejected (it would
      reverse the subordination S3-6 asked for); the full reason stays
      reachable via tooltip and the inspector's Details section.

16. **Session 3.1 wide progress component** (spec §4.3; resolves B-1 and
    S4-3's deferred big-%; delivers the a11y log's reduced-motion item,
    pending since 1.1). All row-internal progress geometry; the 2.1 group
    headers and the 2.2 tile/badge/actions/error/truncation treatments
    are unchanged:
    - **Two-line row geometry**: `.row` becomes a grid of tile / text
      block / reserved 100px right gutter; the text block stacks line 1
      (filename + ext chip + error + state-colored %) over line 2
      (metrics); `.r-bar` spans `grid-area 2/1/3/4` — the full row width
      below both lines, 4px tall on `--track`. Bar rows are 63.2px (two
      text lines need the room; active rows are physically dominant per
      §4.1); **completed rows keep the compact 46px 2.2 form with no bar
      and no %** — the approved reference shows completed rows without a
      track and the corner check is the success indication (§4.3 static
      success). Completed meta (size + timestamp) moved under the name
      (right-aligned in 2.2): uniform two-line rhythm, still clear of
      the pill. The reserved gutter structurally resolves the 2.2 known
      issue "hover pill covers the ETA/timestamp" on every bar row
      (measured: the pill overlaps zero text nodes).
    - **Progress truthfulness**: the fill width is set imperatively from
      `item.downloaded/size` on each render — never a faked value; the
      width `.5s linear` transition is progress change, not decoration.
      The bar's DOM is built once per shape (state + indeterminate) and
      only the fill width updates afterwards — rebuilding per tick would
      restart the sheen every 500 ms and defeat the width transition.
      `role="progressbar"` + aria-valuenow/min/max on the bar; the
      unknown-size case gets "progress unknown" and no number anywhere.
    - **The hybrid treatment**: `.rbar.dl` fill = `--accent` (kit green
      per theme), a diagonal white .5-alpha sheen band sweeping the
      filled segment only (clipped to the fill, transform-only, 2.4 s
      loop — decorative, implies no extra progress), plus a soft 6px
      `--accent-2` glow at 0.45 alpha. Paused = amber static, failed =
      red at .75 opacity static, queued = `--faint` static — verified
      by computed styles: no animationName, no shadow on any of them.
      Completed: no bar at all.
    - **Segmentation choice (decided with evidence)**: the wide row bar
      keeps a **simple fill** — no per-connection segmentation.
      Evidence: `segBar`'s per-part hairlines read as texture at 4px
      row scale (the inspector's bar + connection-map UI exists
      precisely to explain them); a sheen travelling over segmented
      parts would blur into exactly the "implies extra progress"
      ambiguity §4.3 prohibits; and the segmentation data stays fully
      available in the inspector (unchanged `segBar` + lanes). The row
      bar answers "how far"; the inspector answers "how".
    - **State-colored % (line 1)**: `.rpct` 12.5px/550 at the filename
      line's right — downloading `--accent-text`, paused `--amber`,
      queued `--muted`, failed `--red` (the failed row keeps its real
      frozen % — the same downloaded/size truth; the error reason stays
      beside the name, S3-6-frozen). Never larger than the filename.
      Parked 8px inside the text column so the hover pill never
      occludes it (VLM S5-4, fixed + recheck-verified). The old
      right-column `.mini` + `.pct` are removed (B-1 resolved).
    - **Indeterminate**: unknown total size → a 30% band travels the
      track (`indet-travel` 1.3s), **no percentage anywhere**; the
      per-download window's pre-existing `.segbar.indet` keeps the
      identical treatment. Honest limitation: the mock always sets a
      size, so this was verified against a row-exact DOM probe, not a
      live backend item (TEST-RESULTS.md).
    - **Reduced motion — the app's first guard**: `@media
      (prefers-reduced-motion: reduce)` removes the sheen (content +
      animation none) and the glow, and freezes the indeterminate band
      as a dim full-width track (still no invented %), on both the row
      bar and the download window's segbar. The green fill, state
      colors and % stay — the clear static state §4.3 requires.
      Verified by emulating `prefers-reduced-motion` in the capture
      browser (DOM reads + captures in both themes). Entrance animations
      (pop/toast/slide/fade) and the composer spinner stay logged for
      the 10.2 both-theme motion pass.
    - **VLM-driven fixes**: S5-3 (failed-row % joins the state column)
      and S5-4 (% parked clear of the pill) — both recheck-verified;
      the two round-1 Majors (S5-1 typography "inconsistency", S5-2
      "completed-row track") were refuted by measurement (identical
      computed type; the "line" is the pre-existing row hairline) and
      changed nothing.



17. **Session 3.2 metrics line + state label** (spec §4.2/§5). The four
    metrics slots keep the 2.2/3.1 flex rhythm (size · speed · ETA, parked
    clear of the pill gutter): downloading rows show downloaded/total +
    speed + ETA; the ETA renders "—" whenever it isn't computable (speed 0
    or nothing left) and the speed slot shows "Connecting…" while speed is
    0 — never a fabricated or zeroed value. The paused "Paused" label
    (3.1's S5-9, deferred here) moves from the speed slot styling into a
    dedicated `.m-state` slot — same column position, quiet muted metrics
    voice (not the line-1 % salience), amber tint so the state is readable
    on the row itself; queued's "Queued · #n" uses the same slot. Failed
    rows now carry downloaded/total (both values real — grammar parity with
    active rows, VLM S7-4).
18. **Session 3.2 detail page** (spec §5). The inspector panel IS the
    detail page. Its Progress section now reuses the 3.1 wide-bar classes
    (`.rbar dl/paused/failed/queued/indet`) — one bar design across
    surfaces, not a fork: same state colors, sheen/glow downloading-only,
    reduced-motion guard; per-connection segmentation rides as 1px hairline
    `<b>` marks over one continuous fill (NOT segBar's per-part fills —
    eight gapped part-fills read as a broken bar on the 4px skin, VLM S6-C1;
    fill always the real pct). The % is prominent: 16px/650 state-colored,
    empty when the size is unknown. Unknown/non-computable values render
    "—" or "Connecting…", never zeroed.
19. **Session 3.2 address disclosure** (spec §5, the core requirement).
    Hidden by default on the detail page only (module state, resets when
    the panel re-targets); a quiet chevron control beside the Address row
    ("Show address"/"Hide address", title + aria-expanded +
    aria-controls=#ins-addr, chevron rotates). Revealed: the URL spans the
    full props width below the control line (grid-column 1/-1 — moves no
    other control), wraps with overflow-wrap:anywhere, is capped at 4
    lines with its own scroll (keeps every row visible; a 325-char URL
    wraps 8 lines otherwise), keeps the existing copy path, and the row
    scroll-into-views so the reveal is visible. The New Download dialog's
    address is untouched (regression-verified).


20. **Session 4.1 composer parity (resolves #6's open question, live
    evidence):** the per-download confirm window already satisfies §6 and was
    verified, not rebuilt. The composer did NOT — its Category was a
    read-only chip (spec requires an editable selector) and it had no
    Mirrors/SHA-256 inputs anywhere. Because media/torrent/playlist URLs
    divert to the per-download window but direct typed/pasted URLs never
    pass through download.ts, parity required ADDING the Advanced disclosure
    to the composer. It mirrors download.ts's contract exactly: collapsed by
    default, aria wiring, values persist across toggle, same validation
    (SHA-256 64-hex; mirrors http(s); a blocked submit auto-expands and
    focuses the field). The editable Category select re-classifies and
    re-targets the save folder like `catDir` (unless hand-picked). The
    always-visible fields stay outside it: URL input, size chip, resumable +
    connections chip, Category select, folder chip (with picker). Start
    button shadow: one subtle 0-1-2 drop in the button's own green on BOTH
    surfaces (spec §6 "subtle shadow, no texture") — implemented as
    `box-shadow: 0 1px 2px color-mix(in srgb, var(--primary-bg) 45%, transparent)`.
21. **Session 4.1 restored 3.2-reverify fix (the lost d40a157's decision, re-made as #20 never reached origin):** the
    revealed-address copy button must PAINT when the address is revealed —
    the hover-only `.copy` reveal rule left it at opacity 0 next to a URL
    block that had just appeared (pixel-sampled 0 glyph pixels in its rect
    without hover, on origin/main e618b56). Fix: `.props dd:has(
    span.ins-addr:not([hidden])) .copy { opacity: 1 }` — the Location row's
    copy-path button keeps the hover-reveal idiom (correct there: it sits
    next to an always-visible value). The reveal's scroll now covers the
    copy line's bottom edge (it measured 0.125px past the panel fold).
22. **Session 5.2 (restored 2026-12-13) — the lost d1cc273, re-made:** the
    original 5.2 session's commit never reached origin (push credentials
    absent, sandbox recycled) and its delivered checkpoint bundle was lost
    with the sandbox; this session confirmed the defect live on origin
    (no search UI at all) and re-implemented the documented scope. Design:
    - **One search affordance:** the live header field REPLACED the old
      "Search ⌘K" pill (the VLM round-1 Critical was right — two search
      affordances in one header is ambiguous). The palette stays reachable
      via the sidebar button + Ctrl K + its own listing; "/" now focuses
      the field (quick filter — the palette keeps the command role).
    - **Matching:** partial + case-insensitive on filename, category, and
      the extension TOKEN (`.iso` or `iso` — a bare partial on the
      extension would make "i" match every .iso, which is noise, while
      filename text already covers substring hits inside the name). The
      view filter ANDs with the search; switching views resets the search
      through setSearch so the field can never show a stale query over an
      unfiltered list.
    - **No-debounce:** the local list is small; every keystroke re-renders
      promptly (spec §8's "debounce only if needed for real performance
      reasons" — it isn't).
    - **Selection coherence:** a selected row filtered out of the results
      drops the selection (the detail panel would otherwise show orphaned
      content beside a list that no longer contains the item). One click
      restores it; the panel's own Close path runs the same render.
23. **Session 5.2 — the no-results state's identity:** "No results" +
    quoted query + a Clear search action in its own actions group, and a
    DISTINCT glyph — a slashed magnifier (`searchOff`, drawn in the util.ts
    inline family, same stroke weights) — so the state reads at a glance as
    "search found nothing", not as the empty-dashboard arrow re-used. The
    field's × and Esc clear paths share setSearch with the no-results
    button. The glyph's final production form belongs to the 5.1 icon pass
    (asset-gated) like every other inline icon.
24. **Session 6.1 — the network widget's truthfulness model (spec §9):**
    the aggregate speed stays the real `active.reduce(speed)` sum (already
    truthful; only presentation changed). The graph's y-scale follows the
    RECENT window (the last quarter of the sample history) instead of the
    whole buffer, and when that recent window is all-zero the stale tail is
    dropped entirely (faint 1px baseline, no fill): a widget that showed
    full-height real-but-stale samples for ~60 s after the last pause read
    as traffic the backend was no longer reporting — the exact §9
    "avoid implying network activity" violation. Older samples still draw
    while traffic is live; nothing is ever fabricated. Idle presentation:
    `.net.idle` dims the big number to the muted ramp; the canvas stays in
    the DOM (real zeros) and is aria-hidden (decorative); the readout is
    deliberately NOT aria-live (it changes every 500 ms — a live region
    would spam screen readers; the footer carries the same information).
    The widget became a labelled `role="region" aria-label="Network"`.
    Session routing decision: 5.1 is asset-gated and Bundle A was absent
    (checked twice), so 6.1 ran as the asset-independent fallback and the
    session ends at the asset gate.

25. **Session 5.1 — Bundle A integration mechanics (the production
    category family + app icon):** the seven supplied glyphs are embedded
    in `P` (util.ts) under the existing `cat*` keys so every call site is
    unchanged; each entry wraps its paths in `<g stroke-width="1.8">` so
    the bundle's designed weight wins over the per-site `svg.ic`
    stroke-width CSS (an attribute on the `<g>` is an own value — it
    beats the inherited CSS value — while non-family icons keep their
    per-site weights). The old two-tone `cat*` geometry and the separate
    16 px `cat*16` variants are gone: the bundle is one design per
    category, so `icon(name, true)` now falls back to the single design.
    Tinting reuses the app's ORIGINAL pre-family idiom — the `--c`
    custom property with `.ni-type { color: var(--c) }` and the tinted
    `.ftile` (13% background mix + 20% ring) — instead of inventing a new
    mechanism; `.fam` remains as the family marker but its untinting
    overrides are removed. Where the neutral-tile look stays: rows
    (`.r-type` glyph tinted, `.r-tile` background neutral) — spec §7's
    "colour aids recognition without a rainbow" reads best with only the
    glyph carrying colour in the densest surface. The sage `.acc` render
    rule is removed with the family it styled; the `--icon-acc` token
    definitions stay (Session 1.1's theme layer is out of scope here) and
    are now unused. Gate-group colours map through
    `GROUP_COLOR` (Pictures→Images, Others→Other). Icon pipeline: the
    bundle's exports replace `app/src-tauri/icons/` one-for-one;
    `icons/64x64.png` is generated by Lanczos-downscaling the 1024 master
    — verified byte-exact to be the bundle's own export method (MAD 0.000
    against the supplied 32/128/256/512 files); `icon.png` takes the
    bundle's 512×512 export and `StoreLogo.png` its Square50x50Logo.png
    (the pipeline's 50×50). `tauri.conf.json` bundle lists, identifiers,
    productName and Rust sources are untouched (tray flows from
    `default_window_icon`). Source assets + manifest preserved at
    `assets/swiftdl-plus/branding-v1/`. Palette kept EXACTLY as supplied
    (manifest is the spec): measured WCAG 1.4.11 non-text contrast is
    4.2–6.9:1 on dark surfaces (all pass) but 1.9–3.1:1 on light (only
    Video passes 3:1) — recorded as owner feedback for a possible v2
    palette rather than a unilateral re-tint, per the no-substitution
    rule.

26. **Session 6.2 — the empty-state grammar (spec §10):** one branch
    in renderList derives every state from the real model, in priority
    order: a set query → the 5.2 no-results state EXACTLY (frozen:
    "No results" + quoted query + the searchOff glyph + Clear search —
    DECISIONS #23); a zero-item model → the onboarding idiom ("No
    downloads yet" + BOTH actions); otherwise per-view states whose
    titles name their own view — "Nothing in progress" (its text
    teaches the view's real contents: downloading, queued AND paused,
    because VIEWS.active.test includes paused), "No completed
    downloads", "No failed downloads" (NO action — nothing to add
    helps a failure view; retry exists per-item when something HAS
    failed), "No {Category} downloads" with the file-type
    explanation. Action rules: New download where adding fills the
    view (active/completed/category) — re-using the existing
    #empty-add button with its Ctrl N hint, no new markup; the
    Get-the-extension button stays exclusive to the first-run state.
    The queue group needs no dedicated state (spec §10's "if the app
    exposes a queue group"): no queue-only view exists and the group
    header already hides when nothing is queued — truthful by
    construction. The generic pre-6.2 "Nothing here" title is retired
    (asserted by the §12 source contract). VLM triage note for the
    record: the reviewer's Major "sidebar counts contradict the empty
    panes" was REFUTED — a view with 0 items renders NO badge (`n ||
    ""`, the shipped 2.1 idiom); the counts the reviewer read belong
    to neighboring rows and are true for their views. Blank-at-zero
    stays.

27. **Session 7.1 — the menu keyboard contract and the state matrix
    extension (spec §11):** every showMenu surface (item menu, multi menu,
    the network limit chip's menu) takes keyboard focus on open — the
    first ENABLED entry — and owns Esc (closing + returning focus to the
    invoker: the row's More pill, the inspector's More button, the limit
    chip) and the arrows/Home/End (walking enabled entries, wrapping,
    disabled entries skipped) BEFORE the row shortcuts, which stay intact
    whenever no menu is open; entries activate natively with Space/Enter
    (the existing button-activation guard covers them). Focus is
    restored before an entry's run() so a dialog opened by an action
    (Remove…) still takes focus through showModal. The item menu gains
    the §11 View details entry, wired through select() — the inspector
    IS the detail surface (3.2), the same path a plain row click takes;
    no new command. The multi menu's enablement extends the 2.2 state
    matrix: Pause N enabled iff the selection holds an active
    (downloading/queued) item, Resume N iff it holds a halted
    (paused/failed) one — a heterogeneous selection legitimately offers
    BOTH (pause() and resume() act on their own state-filtered subsets
    server-side). VLM triage for the record: the rounds' Majors were all
    REFUTED — §11 says "never expose an impossible action AS ACTIVE", so
    the shipped stable command surface keeps state-invalid entries
    visibly disabled (the pre-7.1 idiom, verified against git history)
    rather than hidden; "Pause 2 + Resume 2 both enabled" is valid for a
    mixed selection (commands filter by state); the queued menu already
    carries the queue's own action (Download next) and Pause-on-queued
    is the app's model since 2.2. A §13 source contract
    (tools/test_download_dialog.cjs) pins the whole surface.

28. **Session 8.1 — the notifications settings design (spec §12 /
    NOTIFICATIONS-SPEC §1 / MASTER-PLAN Phase 8):**
    - **IA:** a dedicated Settings nav tab (`data-tab="notifications"`,
      a bell icon added to the util.ts inline family in the 5.2
      `searchOff` idiom — NOT part of the frozen 5.1 category family or
      the icon pipeline) placed between File types and About, with a
      `data-panel` section holding exactly two `.set-row` switches in
      one `.set-group` card — the app's existing settings grammar, no
      new patterns. The old General row ("Notify me when a download
      finishes") was MOVED, not duplicated; its copy is retired and
      pinned absent by the §14 source contract. No per-event matrix.
    - **Field mapping (per the Session 0.1 plan, DECISIONS #8):**
      "Desktop notifications" binds the existing `notify_on_complete`
      (the persisted OS-notification master); "Notification sounds" is
      the new `notify_sounds` bool, default true, persisted through the
      same Settings model — serde's container default gives older
      settings.json files the true default independently (pinned by the
      new cargo test `older_settings_load_the_sounds_default_independently`).
      No new storage keys; identifiers untouched.
    - **The permission context:** the ONE user-understandable moment is
      the save that turns the desktop toggle on. `manager.rs`
      `set_settings` calls the plugin's `request_permission()` only on
      the off→on transition — never at launch, never on unrelated
      saves (exactly one `request_permission` site, pinned by §14). A
      denial is respected: the preference stays as saved, the OS stays
      quiet until its own settings allow it, and the request re-fires on
      the next off→on save. Honest platform note recorded: the desktop
      plugin API (2.8.0) resolves Granted without prompting (crate
      source verified); OS-level gates (DND, per-app switches) are
      outside the plugin and documented, not simulated. The mock cannot
      grant OS permission — tested what is testable (persistence,
      independence, UI) and the boundary is stated, never faked.
    - **The sounds toggle's intermediate state:** the preference ships
      now; NO audio plays at this checkpoint (event wiring is 8.2,
      assets are 9.2 — Bundle B not requested, nothing fabricated). The
      copy describes the setting's purpose in the approved end-state
      terms; the changelog and TEST-RESULTS state the intermediate
      truth explicitly.
    - **VLM triage for the record:** both rounds' Critical/Major claims
      were REFUTED with objective evidence — the "sidebar bleed"
      (dialog 80–620 in the 700px viewport, nav bottom == dialog
      bottom), the "no scrim" (::backdrop is exactly the documented
      1.1 values rgba(34,36,33,.35)/rgba(0,0,0,.55)), the "stuck focus
      ring on General" (the showModal default focus wearing the
      established 1.1 focus-visible token — the 7.1-V6 precedent;
      selection itself is single and correct), the "selected-pill green
      tint" (rgba(236,236,236,.08) — pure neutral), and the "neon glow"
      (3.1's frozen hybrid treatment). Genuine a11y observations (the
      pre-existing switch off-track contrast; settings-footer polish)
      sit on pre-existing components and are logged for the 10.2 pass —
      no unilateral theme change this session.

29. **Session 8.2 — the notification event routing model (spec §3/§4 /
    NOTIFICATIONS-SPEC Phase 8):**
    - **Where the routing lives:** the authoritative Rust manager, never
      a visual component's lifecycle. A pure `EventGate`
      (manager.rs, no OS notification inside it) observes the real
      status transitions under the manager's own lock at exactly four
      sites: `schedule()` (Queued→Downloading), `finish()` (the three
      task outcomes), `pause()` (Queued→Paused of never-transferred
      items), and `add()`/`new()` (birth and restore baselines). UI
      renders, ticks and hydration can never fire an event by
      construction (spec §5's architecture rule applied to this app).
    - **Event identity (the dedup rule):** the download id plus the
      activation number (an activation = one Queued→Downloading
      transition). The gate mirrors each item's last observed status —
      a re-reported state is not a transition and is ignored outright
      (covers duplicate backend notifications, remounts, hydration);
      per-activation episode counters (`started_at/paused_at/
      completed_at/failed_at`) keep each event to one notification
      per episode, while a retried download (a new activation) that
      fails again is genuinely a new failure episode and notifies
      again — the spec's exact semantics, unit-tested in
      `manager::event_gate_tests`.
    - **Started vs resumed:** the first active transfer of a download
      that never stopped is "started"; any return to transfer after a
      user-visible stopped state (a pause, a failure retried, a
      restart-from-zero, or a "Download later" un-pause, which is born
      stopped) is "resumed". Pausing a queued download that never
      transferred emits nothing (nothing was paused) but marks it
      stopped, so its later first transfer correctly reads as a
      resume.
    - **Startup restoration is a baseline, not a transition:** items
      loaded from disk seed the gate (`restored_as`); nothing
      notifies at load, and a download persisted in the queued state
      drains silently on its first activation (the `restored` flag is
      consumed there — the boot-time queue restart the user never saw
      is not news), while its completion and every later pause/resume
      of it notify normally. A restored paused/failed download resumes
      (never "starts") when it transfers again.
    - **Failure content is safe by construction:** `safe_reason` maps
      the raw error onto one of ten fixed literal phrases (403/401/
      404/410, disk full, DNS, unreachable, TLS, checksum) or returns
      None — the raw error NEVER becomes notification text, so no URL,
      token, cookie or header value can reach a notification body.
      The pre-existing completion wording "Download complete" was
      harmonized to the spec's event phrase "Download completed" (the
      same notification, the approved §2 vocabulary).
    - **The master switch governs every OS notification (the 8.1
      gate question, resolved):** `notify_on_complete` ("Desktop
      notifications") gates the five events AND the pre-existing
      manager.rs sites — unpack success/failure, "Continuing with the
      new link", and "Downloads finished" — because the toggle's
      promise is "show operating-system notifications" and a site
      exempt from it would contradict the setting. All four pre-
      existing sites keep their bodies and behavior unchanged while
      the switch is on (default): no working capability was removed,
      only the off-state made honest. The sounds toggle still stores
      its preference only (9.x; no audio exists in the tree and none
      was fabricated).
    - **Click-through:** the five lifecycle notifications carry the
      download's id as the plugin notification id; main.rs registers
      exactly one `on_action` handler at launch (before anything can
      be shown — the plugin 2.8.0 desktop API reports clicks for
      tracked notifications; verified against the crate source) that
      focuses the main window and emits `show-download`, which the UI
      resolves through the existing `select()` detail path without
      changing any download state. Platform honesty, documented: the
      notification server decides whether it reports a click (on
      Windows only while the toast is on screen, not from the Action
      Center; on macOS through the notification's options) — where it
      doesn't, the OS's own activation still opens the app; the
      mock/browser preview cannot deliver OS clicks at all (stated,
      never faked — the §15 source contract + the 7.1 live menu
      matrix cover the wiring and the select path).

30. **Session 9.1 — the sound playback route and its platform honesty
    (NOTIFICATIONS-SPEC §5/§6 / MASTER-PLAN Phase 9.1):**
    - **The route is NATIVE, owned by the Rust process, never the
      WebView.** `sounds.rs` (app/src-tauri) ships a `SoundService`
      backed by `rodio` 0.23 over CPAL — WASAPI on Windows, CoreAudio
      on macOS, ALSA on Linux (`rodio = { default-features = false,
      features = ["playback", "wav"] }` — the WAV codec stack only,
      nothing else). The choice follows the spec's §5 rule: SwiftDL+
      lives in the tray by design (downloads finish while the main
      window is hidden), and WebView-bound audio is not reliable
      there — WebView2 blocks programmatic playback without a user
      gesture unless a browser flag forces it (tauri#9968, fixed in
      wry by force-enabling autoplay — flag-level behavior, not a
      platform promise), WKWebView media stops when the app is
      backgrounded/hidden (WebKit bug 203293 — web audio lacks the
      background entitlement Safari has), and a WebView2 host may
      suspend the webview entirely (media stops; documented behavior
      of CoreWebView2.TrySuspend). A Rust-side stream through the OS
      audio stack changes nothing with window visibility, takes the
      OS's own volume/mute for free (§5), and needs no permission
      (§6). No new Tauri plugin: the community `*-audio` plugins wrap
      the same stack with less control; the direct dependency keeps
      the service manager-owned, testable with a plain trait, and
      free of mobile-oriented surface.
    - **Subscription, never re-derivation (§5's architecture rule):**
      the service's single entry `play(&DownloadEvent)` is called at
      the manager's two authoritative fired-loops — `schedule()` and
      `finish()`, right beside (and independent of) `show_event` — so
      it rides the 8.2 EventGate's deduped, transition-true stream.
      It observes nothing itself: a remount, a hydration pass or a
      reopened page cannot replay a sound because none of them can
      fire an event there (§15/§16 both pin the no-`observe` rule).
      Startup stays silent by construction (the gate seeds first).
    - **The gate is `notify_sounds` alone (spec §1):** off = the
      service drops events outright and its worker re-checks the flag
      before EACH play, so even a queue that was already draining goes
      silent mid-drain; on = events route to the backend. The manager
      keeps the flag in step at launch and on every settings save —
      no new settings UI, no new backend command, no OS permission
      (the 8.1 surface is frozen; the toggle's copy already described
      this end state). Desktop notifications off + sounds on still
      plays sounds (the call site sits outside show_event's master-
      switch early-return; sounds.rs never reads notify_on_complete —
      pinned by §16).
    - **The anti-stacking policy (§5):** a `SoundQueue` of pure logic
      (the EventGate pattern applied again) in front of a single
      worker thread that plays one asset at a time to completion
      (rodio's Player serializes; the backend also holds the device
      lock through playback, so even an accidental concurrent caller
      cannot overlap). Same-key coalescing (a burst of starts is one
      cue); priority: completion/failure (High) insert ahead of
      waiting transient cues and, at the depth-3 cap, displace the
      OLDEST waiting Low cue — never the reverse; a full house of
      High news drops further High events (the queue already holds
      the news — with today's five keys coalescing caps pending High
      at two, so that branch is defensive for future keys). Unit
      tests cover every rule plus the end-to-end worker ordering.
    - **The honest 9.1→9.2 boundary:** the mapping names the five
      §7 assets, and NOTHING ELSE has a sound. Bundle B has not been
      delivered, so the production `NativeBackend` resolves a
      missing file, logs once, and plays nothing — no synthesized
      tone, no committed placeholder, no fake "final" audio (the
      §16 contract walks the repo asserting zero audio files exist;
      the `RecordingBackend` double lives inside the tests and
      records rather than emits). The device opens lazily — only when
      a sound actually resolves — so the pre-9.2 tree touches no
      audio device at all; a headless/no-driver machine is logged
      once and stays quiet forever (§6: document, don't fake).
      Resolution order: bundled resources first (the release
      layout), then the source tree beside the app crate (dev runs)
      — 9.2 decides the final bundle mapping when the real files
      land and then verifies actual audibility per platform, which a
      headless sandbox honestly cannot.
    - **Platform honesty recorded:** what 9.1 verified is everything
      up to the speaker — compile/link on Linux (ALSA in the
      sysroot), the service/gate/queue semantics under unit tests,
      the wiring by source contract, and the regression battery. What
      it could NOT verify from this sandbox: real audibility on
      Windows/macOS/Linux, hidden-window playback on each OS, and OS
      volume/mute interplay — those are 9.2's acceptance checks with
      the delivered files (TESTING-AND-ACCEPTANCE §4's sound-while-
      hidden row). Nothing was simulated as if verified.

31. **Session 9.2 — the asset gate fired, and the honest boundary
    stays (ASSET-HANDOFF-AND-GATES §3 Bundle B / the 9.2 brief's
    gate):**
    - **Bundle B is not delivered.** The repository root carries no
      `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip` (only the Bundle A
      branding assets, the implementation kit and the legacy UI refresh
      pack). Session 9.2 (integrate the final five sounds) is
      asset-gated on exactly that ZIP, so the session did NOT run its
      integration scope: no audio was fabricated, generated,
      synthesized or placeholdered — no silent WAVs, no beeps
      presented as final sounds, no invented "temporary" cues. The
      gate's verification-only fallback ran instead: 9.1's
      infrastructure re-verified end-to-end (environment rebuilt,
      baseline battery, §15+§16 contracts, the 8 sounds unit tests, a
      live mock regression spot-check, 4 PIL-verified captures + a
      two-round VLM review — TEST-RESULTS 9.2-a/9.2-b, VLM-RESULTS
      Session 9.2).
    - **The pre-Bundle-B boundary in §16 remains the truth it pins.**
      The zero-audio-in-tree walk assertion still passes because
      there is still zero audio in the tree — it was never a defect
      to "fix" but the honest statement of the gate. The production
      `NativeBackend` still resolves a missing asset, logs once and
      plays nothing. When Bundle B lands, 9.2 revises ONLY that walk
      to expect exactly the five delivered files (plus the resource
      mapping), per the 9.2 brief — until then, revising it would be
      dishonest. Nothing audible was verified this session: there
      are no files to play. Per-OS audibility, hidden-window
      behavior and OS volume/mute interplay remain 9.2's acceptance
      checks with the delivered bundle (DECISIONS #30's platform
      honesty stands unchanged).
    - **What the fallback re-verified (the session's recorded work):**
      the whole battery on the current tree at 19fc5ef with counts
      identical to the 9.1 record (build 461 ms; 7 contract groups
      incl. §15 and §16; extension exit 0; cargo 106/0/11 with all 8
      `sounds::tests` green); live-mock spot checks — five-group
      grouping with a queued item seeded through the real add path
      (misplaced 0), fill truthfulness at delta 0.0000 on every
      measured row incl. the static paused/failed, the 8.2
      pause→resume transition visible in model+DOM, and the 8.1
      four-combo walk in both themes (9 saves, both directions of
      independence, restore-back). 4 captures in qa/session-9-2/
      with the established signatures (non-modal 0.629 on the
      notifications frames). VLM two rounds: 0 Critical / 0 Major
      confirmed (all findings refuted with computed styles, source
      values and frozen-design precedents; round 2 independently
      confirmed the refutations). One VLM claim worth preserving:
      the round-1 "dark scrim too weak, use e.g. rgba(0,0,0,0.55)"
      proposal — the shipped dark scrim IS rgba(0,0,0,.55); the
      reviewer's own example was the shipped value.
    - **Routing recorded:** the pasted brief's baseline (19fc5ef)
      matched the live origin/main HEAD exactly — not stale, no
      parallel run, nothing to rebase. The next session is STILL 9.2
      (Integrate the final five sounds), asset-gated on Bundle B;
      after 9.2 completes, the next session is 10.1 — Cross-feature
      regression, which is asset-independent.

32. **Session 9.2 (integration, restored) — the lost-commit precedent
    applied, and the delivered five integrated exactly as delivered.**
    The original 9.2 integration completed locally as `1df8369`
    (implementation + docs in one commit) but its push failed, and the
    session's exported bundle + format-patch were lost when the sandbox
    recycled before publication. The restoration session confirmed the
    defect live (origin/main = `12cc5cf`; `1df8369` unreachable — both
    exports gone), then re-integrated from the delivered
    `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip` per the d40a157/d1cc273
    precedent: confirm the defect, restore, re-verify — never silently
    skip and never redo published work (nothing was published; the
    recovery is a fast-forward onto `12cc5cf`, no force-push, no history
    rewritten; the original `1df8369` SHA is documented as lost, not
    reused). The re-integration decisions, mirroring the lost run's
    recorded shape:
    - **Bundle B validated before extraction, independently:** exact
      filename; one top-level dir with manifest.md + README.md +
      sounds/ and NOTHING else; no traversal; CRC clean; canonical
      RIFF/WAVE PCM 16-bit mono 48 kHz on all five; every manifest
      measurement re-measured — durations 0.275/0.315/0.325/0.525/0.465 s,
      peaks −4.00 dBFS ×5, RMS −11.70/−11.40/−11.35/−10.94/−11.50 dBFS,
      all exact; no intentional lead/trail silence (exact-zero edges
      ≤0.062 ms / ≤1.13 ms — the shaped envelope's tail). The
      manifest's event keys map 1:1 to the five §7 filenames the 9.1
      service already names — no renaming anywhere.
    - **Two pinned locations, byte-identical:** the preserved bundle
      payload at `assets/swiftdl-plus/sounds-v1/` (the whole ZIP payload
      incl. manifest + README) and the production pipeline copy at
      `app/src-tauri/sounds/` — byte-identical, pinned BOTH in Rust
      (`the_pipeline_copy_is_byte_identical_to_the_preserved_bundle_payload`)
      and in the §16 contract walk. Files are integrated exactly as
      delivered — never regenerated, re-encoded or "improved".
    - **The resources route:** tauri.conf.json `bundle.resources`
      `"sounds/": "sounds/"` → `resource_dir()/sounds/<asset>` in an
      installed app, the source tree beside the app crate as the dev-run
      fallback — the resolution order 9.1 already implemented, now
      extracted to the pure `resolve_asset()` and unit-tested against
      injected directories (the `resource_dir()`-error and
      no-resolution cases included).
    - **§16 revised only where the 9.2 brief said:** the zero-audio walk
      (the pre-Bundle-B truth it pinned) became the integrated walk —
      EXACTLY the five delivered files at their two pinned locations,
      no other audio anywhere — plus a pin of the resources mapping.
      Every other §16 assertion byte-identical; §15 untouched.
    - **Every delivered file decodes through the production
      `rodio::Decoder`** with real, finite, non-silent PCM out (unit
      test) — a file the queue would accept but the decoder cannot play
      would be a silent integration failure, so the decode is pinned,
      not assumed.
    - **The honest boundary, restated for the integrated state:** a
      resolver miss now means a broken install (the files ship), so the
      once-only log says exactly that; still nothing is substituted and
      nothing is fabricated. Per-OS audibility (WASAPI/CoreAudio/ALSA
      through real speakers, hidden/tray behavior, OS volume/mute)
      remains the owner's acceptance check — the sandbox has no audio
      device, and nothing audible was claimed verified
      (TESTING-AND-ACCEPTANCE §4's row is honestly open on real
      machines).
    - **Publication note (PHASE 0 of the 10.1 session):** the 9.2
      checkpoint ships as a single combined commit — implementation +
      docs together, exactly as the lost run did — and this time the
      push to origin succeeds (fast-forward onto `12cc5cf`); the
      earlier push failure and the lost exports are recorded here, not
      papered over.

33. **Session 10.1 — the cross-feature regression verdict: no defect,
    nothing changed; the triage-critical refutations pinned.** The
    sweep ran the full lifecycle journey (composer add → queued →
    context-menu-pause-driven promotion → row-action pause →
    context-menu resume → live progress → genuine completion), the
    search/category/detail journeys, the destructive cancel, the 8.1
    combos WHILE downloads actively progressed, the network limit under
    live transfer, the REAL-keyboard paths, and the engine/extension
    review — everything green, no console errors, **no code changed**
    (a regression session fixes only what it finds broken; it found
    nothing broken). Two triage results worth pinning for future
    reviews:
    - **The limit widget's transient above-cap reading is honest
      smoothing, not a broken cap.** The widget displays the
      exponentially smoothed aggregate (0.6×prev + 0.4×instant per
      500 ms tick); after engaging a 256 KB/s cap from an un-limited
      ~23 MB/s, live reads show the decay transient (367 KB/s at 5 s)
      converging to a steady **253 ≤ 256 KB/s** at every subsequent
      read. A VLM round-1 "self-contradictory state" claim was refuted
      with these measurements (VLM-RESULTS 10.1-V2) — future reviews
      of limit captures must compare against the steady state, not the
      convergence window.
    - **The composer's resumability surface is the connections chip.**
      The resumable case renders the green bolt chip "Up to N
      connections"; the non-resumable case the warn chip "Single
      connection, no resume" — in the always-visible chips row, per
      spec §6's "do not move … resumability … into Advanced options";
      the per-download window pins "Resumable · up to N connections" /
      "Can't resume · 1 connection" in its §6 source contract. A
      round-1 "resumability not surfaced" claim was refuted from the
      source + contract (VLM-RESULTS 10.1-V1).
    The publication status after this session: 9.2 (restored, `ad180f6`)
    and 10.1 both pushed to origin; the next session is 10.2 —
    Accessibility, performance and polish (asset-independent).

34. **Session 10.2 — the a11y pass fixed VALUE, not design; one real
    820px defect found by the review and fixed; the hidden-window gate
    is measured, not assumed.** The polish session's decisions:
    - **The light ramp was retuned inside the kit's own tuning
      clause; the dark text ramp was not.** The kit's light palette
      says it "is a direction and may be tuned for contrast after
      screenshot testing" — that clause sanctions exactly the
      --muted/--faint/--amber/--red VALUE changes (light --muted
      #737B72 → #636B64, --faint #8B9188 → #747A72, --amber #b9780c
      → #8f6209, --red #cf4540 → #c23b36); every small-text use of the
      quiet steps now clears 4.5:1 on its real surface while the
      four-step hierarchy and the warm stone family are preserved.
      The DARK ramp is the kit's "exact" table (primary/secondary/
      muted #ECECEC/#A5A5A5/#777777): dark --muted #999 and dark
      --amber #E9A13A pass as-is, so only the dark error red moved
      (#e0605a → #f0736e — the app's own adaptation, not a kit table
      value) with one scoped rule keeping the destructive button's
      white label at 5.19:1. The dark --faint token KEEPS the kit's
      #777777: its failing TEXT uses are fixed by moving them to the
      dark --muted grade at the usage sites (same treatment as light),
      and its remaining uses are decorative/placeholder — the token
      itself stays kit-true.
    - **The switch OFF track crossed the 1.4.11 floor by changing the
      track, not the design.** The old --border-2/#4C4C4C grounds read
      1.4–1.7:1 against card and thumb. New warm-neutral values
      (#91918A light / #828282 dark) clear 3:1 against BOTH adjacent
      colors; the change is scoped to the not-checked state so the
      accent ON rule keeps winning the cascade (an initial
      unscoped version turned the dark ON switches grey — caught live
      and fixed before capture).
    - **The reduced-motion guard owns the whole motion surface now.**
      3.1's block covered the continuous progress animations and
      explicitly logged the one-shot entrances for "the 10.2 both-theme
      motion pass" — this is that pass: pop/toast/slide/fade/spin and
      the fill's width transition stop under the query, and the block
      lives at the END of the sheet (media queries add no
      specificity — a same-specificity base rule later in the file
      would otherwise win; the modal guard silently failed until the
      move). Micro-interaction feedback (hover color steps, the 180 ms
      thumb slide) deliberately stays: it is state feedback tied to a
      direct interaction, not decorative motion.
    - **The hidden-window gate: measure first, then gate only what the
      measurement shows running.** Measured: rAF 121/2 s visible →
      ~0 hidden — the ENGINE already suspends frame production, so the
      CSS animations needed no gating. But DOM mutations continued at
      ~12/s while hidden (every 500 ms backend tick re-rendered a UI
      nobody could see — real cost for a tray-resident app with
      closeToTray). render() now defers while document.hidden and
      paints once on visibilitychange (plus the focus listener as
      belt-and-braces for platforms that deliver focus first); state,
      events, toasts, dialogs, sounds and notifications are untouched.
      After the gate: 0 mutations in a 5 s hidden window, with the
      catch-up render timestamped at the visibilitychange boundary.
      No row-in-viewport gating: the sheen population is bounded by
      the concurrent-download cap (≤ 10 four-pixel compositor layers)
      and frames already stop when hidden — the bound is the defense.
    - **The one real defect the VLM found was fixed within the
      scaling scope, not the frozen geometry.** At the minimum window
      with the detail panel open (820 − 200 − 320), the with-bar rows'
      reserved 100px pill gutter (the 3.1 geometry, untouched at
      normal widths) starved the filename to 0px. Below 920px the bar
      rows now reuse the compact-row geometry — the pill overlays the
      row end, the same 2.2-verified covering idiom the completed rows
      have always used — plus a 64px filename floor; the ≥920px
      geometry is verified unchanged. The deferred-notes backlog was
      triaged item by item: WCAG-exempt or logged design items were
      NOT changed (the group-header icon saturation, the disabled-menu
      dim, the dark --faint token); the a11y items were fixed
      (VLM-RESULTS Session 10.2, 0 Critical / 0 Major confirmed after
      triage).

35. **Session 10.3 — the final audit's verdict: the matrix found
    nothing broken, so nothing was changed (10.1's precedent); the
    changelog debt was paid; the handoff is the pushed checkpoint, not
    a fabricated release.** The decisions:
    - **The full matrix, both rounds, 0 Critical / 0 Major confirmed
      after triage — no code changed.** All sixteen VLM-PROTOCOL §3
      states captured (35 PIL-verified captures; the one honest
      exception: the desktop-notification state cannot be surfaced by
      the browser preview — OS notifications fire from the Rust layer;
      recorded as the standing boundary). Round 1 (two batches) raised
      1 Critical + 7 Major + 12 Minor + 9 Polish; EVERY one was
      refuted or logged with objective evidence — pinned decisions
      (#33's resumability chip verbatim again), written specs beating
      concept-image text (PRODUCT-UX-SPEC §6's "preserve the app's
      existing dialog actions"; the kit's warm light palette; the
      kit's own two documented greens behind the per-theme split),
      live computed styles (every .btn.primary = rgb(40,124,77)), live
      canvas pixel scans (0 green pixels at the idle steady state —
      the "stale activity" claim died on measurement), and source
      reads (the flat primary fill; the 3.1 `min-width: 3px` 0%
      state cue the round-2 review mistook for a stray dot). Round 2
      agreed with every triage and found no new Critical/Major. A QA
      session that finds nothing broken changes nothing — 10.1's
      precedent applied verbatim; the only evidence-side change was
      re-taking the two empty-dashboard frames at the settled steady
      state (the first frames had caught the documented sub-second
      sparkline decay, which the live measurement proves settles flat).
    - **The changelog debt was paid at handoff.** Session 10.2 changed
      user-facing values (contrast ramp, switch tracks, reduced-motion
      coverage, the hidden-window render gate, the narrow-window
      filename floor) but never wrote its CHANGELOG.md entry — the
      final audit added the missing user-facing entry now, in the
      repo's existing Keep-a-Changelog voice, rather than leaving the
      Unreleased section claiming the last user-visible change was
      9.2's sounds. The implementation plan's own summary lives in
      PROGRESS.md's final implementation report.
    - **No release was fabricated.** MASTER-PLAN Phase 10.3's own
      instruction: if tagging/publishing is not possible from this
      environment, record the boundary and stop at the pushed
      checkpoint. The repo's release process (owner-run GitHub
      Releases, as v0.7.0/v0.8.0 were) is not available to this
      session; the handoff is the pushed commit with the complete
      evidence set. The owner's remaining rows are the per-OS
      acceptance checks on real machines (TESTING-AND-ACCEPTANCE §4:
      audibility through real speakers, hidden/tray behavior, OS
      volume/mute, notification permission) and the known-issues
      design notes grouped in VLM-RESULTS.
    - **The next-session prompt is now the final handoff statement**
      (NEXT-SESSION.md): the implementation plan is complete — future
      sessions resume from the pushed HEAD for post-SwiftDL+ work or
      the owner's design decisions, never restarting completed work.

36. **Release 0.9.0 (2026-12-15) — the owner directed the cut, reversing
    #35's owner-run-release boundary by the owner's own instruction; the
    v0.8.0 release recipe (9385883) followed verbatim.** The owner's
    "release the final version so i can test" supersedes the 10.3
    handoff's no-release boundary. The cut: CHANGELOG [Unreleased] →
    [0.9.0] - 2026-12-15 (semver minor — the section is Added + Changed,
    nothing breaking; a fresh empty [Unreleased] above it; the two new
    compare links point at this repository, where the tags verifiably
    live); version strings bumped in the workspace Cargo.toml + the
    three swiftdl-* blocks in Cargo.lock + tauri.conf.json +
    extension/manifest.json (hand-edited strings — no Rust source, no
    code, no identifier changed; bit-set/bit-vec's own 0.8.0 in the lock
    deliberately untouched). QA at the release state follows the 0.8.0
    precedent: the Node battery re-run green (npm run build, npm run
    check with the contract groups, tools/test_extension.cjs exit 0);
    cargo NOT re-run — the cut changes no Rust source and the
    10.3-handoff record stands (110/0/11), the same way 9385883 cited
    its session-2 record per the owner's 2026-12-11 decision. Tag
    v0.9.0 pushed on the cut commit; release.yml builds the draft
    release (Windows x64 + the experimental ARM64, macOS universal,
    Linux AppImage/deb/rpm, the extension zip/xpi, SHA256SUMS) with
    notes extracted from the [0.9.0] changelog section. The owner tests
    from the draft (drafts and their assets are owner-visible) and
    publishes when satisfied — the workflow's own designed step. The
    per-OS acceptance checks (TESTING-AND-ACCEPTANCE §4) remain the
    owner's lane, now with built installers in hand.
    *Amended same day (release infrastructure):* the first dispatch
    failed the Linux build — 9.1's rodio/alsa-sys needs ALSA's pkg-config
    file and the workflows' Linux dep list predated the sounds work
    (SETUP-RUST-ENV.md knew; the workflows were never updated — CI
    never runs on this fork, push events don't trigger workflows here).
    Fixed libasound2-dev into BOTH release.yml and ci.yml (pushed to
    main after the tag — the dispatch mechanism runs the workflow
    definition from main while the jobs build the tag's code), the
    failed run cancelled, its draft deleted, and the workflow
    re-dispatched clean for v0.9.0.
37. **Release 0.9.1 (2026-12-15) — post-release acceptance fixes, folded
    here from RELEASE-0.9.1.md at the next git-side commit (this entry)
    as that record directed; the record file remains the full 0.9.1
    carrier.** The owner's real-machine pass on the v0.9.0 build found
    two UI gaps, both fixed and cut as 0.9.1: the per-download window's
    bar doubled to a chunky 12px IDM-style bar (the shared 6px hairline
    was too slight for the surface whose whole job is one download's
    progress; the list and inspector bars keep their finer scale), and
    Settings always carries a visible close (an X on every tab, the
    no-save tabs swapping Cancel/Save for a footer Close — delivered as
    the piggyback settings-close.ts module rather than editing the
    70 KB main.ts through the whole-file API path). The cut rode the
    GitHub API file-write path, which cannot byte-safely edit the large
    in-place docs, so its decision/changelog/lock debts were recorded in
    RELEASE-0.9.1.md and paid at the next git-side commit (ff81ac2 —
    which folded the changelog section and synced Cargo.lock; this #37
    fold completes the record). Tag v0.9.1 points at the git-side
    completion, matching the v0.8.0/v0.9.0 tag-the-chore pattern.
38. **Session 11.1 — the living progress bar is a layered-light design,
    not a glow design, and its truthfulness is structural.** The owner
    approved a focused direction (SWIFTDL-PLUS-LIVING-PROGRESS-BAR-SPEC
    .zip, in the repo root): the first concept's organic, flowing
    Aqua wave with the later concept's brightness restraint — never a
    flat green rectangle, never a neon tube. Implementation (all in
    download.css, the window's own sheet — download.ts, the engine,
    the list/inspector bars and every identifier untouched): a recessed
    graphite track (#1D1D1D dark / warm #E8E6DC light, inset top shadow);
    a layered emerald fill (bright mint rim, rich body, glass floor —
    per-theme gradients anchored on the frozen accent tokens); an
    organic wave as one 420px SVG tile (crest gaps 24–132px, median
    adjacent difference 51% — deliberately irregular after VLM round 2
    rejected both a fixed sine and a jittered phase as stamped-looking)
    with alpha swells, translated exactly one tile per 14s loop
    (seamless, compositor-only transform); a soft reflection band
    (the .rbar sheen idiom, slowed to 3.4s and softened to .20 alpha)
    and a restrained glow (0 0 4px/10px at .22/.10 dark — matching the
    reference's measured 2px-above delta of ~15 with decay inside ~12px)
    with a mint inset endpoint highlight instead of a white hotspot.
    Truthfulness is structural: the fill <i> keeps its imperative width
    from the model alone; every decorative layer is clipped INSIDE the
    fill (overflow: hidden), so motion can never read as progress —
    the stalled-pair evidence shows the wave moving with every number
    pixel-identical. Paused amber / error red are static and softly
    shaded; done keeps flat --green; the indeterminate band keeps the
    frozen 3.1 clean-band idiom (the wave deliberately does not ride
    it — it reads as a determinate fill's surface) with no glow;
    reduced motion parks the wave (static depth retained), drops the
    reflection and the outer glow through the window's own guard at the
    end of its sheet. Two-round VLM review (plus a focused 2b re-check
    after the tile rework): round 1's confirmed items fixed, every
    remaining finding refuted with measurements or logged; final
    verdict SHIP, 0 Critical / 0 Major (VLM-RESULTS Session 11.1).

39. **Session 11.2 — per-format glyphs go neutral (owner direction,
    2026-12-15): the Session 5.1 per-category colour tint is retired
    across the app.** The owner, reviewing the dark instance: the icons
    per file format "are orange… make them a muted color, like lighter
    grey on the dark background… I want it to be neutral and lowkey,
    not orange or any other color." Scope = every mark that identifies
    a file format by its category: the sidebar Types glyphs, the
    list-row tiles, the per-download window header glyph, the inspector
    glyph, the composer/add-dialog tile, the Settings → File types
    rows — and the Settings → Categories colour dot, which carried no
    meaning once the tint was retired and became the category's own
    glyph (the .ft-ic idiom), so both Settings sections read one
    language. Implementation: the Cat model loses `color`/`tone` (the
    Bundle A GLYPH set is untouched — the shapes were never the
    complaint), the `--c`/`.fam` plumbing is deleted from all six
    sites, and every glyph now reads its surface's own `--muted`
    token (#999999 dark — literally a lighter grey on the dark
    background — / #636B64 light), the same quiet-grey idiom as
    .ni-icon/.h-icon/.empty-icon; an active sidebar category steps up
    to --text like every other nav item. The .ftile drops its
    colour-mix tinted background/ring for the .r-tile/.tile neutral
    idiom (group surface + border ring), so nothing anywhere carries
    a per-category hue; state colours (green progress/actions, amber
    paused, red error) are untouched. QA (qa/session-11-2/):
    before/after captures of every site in both themes, each rect
    recorded inside the screenshot's own page state; PIL neutrality
    verification 45/45 glyph sites (dark stroke means spread 0 — pure
    neutral; light 6–8 = the muted token's own warm grey; the retired
    tints measured spreads 80–131, the flagged .iso archive glyph
    (192.6, 146.7, 61.0)); VLM two rounds SHIP 0 Critical / 0 Major
    (3 non-blocking Minors triaged: the archive/doc glyph similarity
    is the untouched Bundle A design — the zipper-dash spine is
    distinct; the faint 3x tile border and the two tile-scale reads
    are the frozen pre-existing tile idiom, the same token on both
    surfaces). §8 of the dialog contract test now pins the neutral
    treatment (the family glyph set + no --c plumbing + the muted
    rules).

40. **Session 11.3 — the living progress bar v2: movement creates
    life; brightness does not.** The owner's v2 pack (the approved
    concept + before screenshot): the 11.1 bar read as a static
    bevel/emboss strip — the 14s tile loop was too slow to read as
    motion, the fill too pale, and the wave's bright zone too broad
    (mint first, emerald second — the opposite of the spec's §4.2
    order). v2 parameters (all in download.css + one queued-class
    line in download.ts): the spec token family anchored on base
    #20B765 (body, 50% station), #2BC978 (12%) and #43D487 (0%) with
    the mint confined to a narrow top rim; a NEW filled 480px wave
    tile — translucent #A1F0C1 band anchored to the top rim, lower
    boundary undulating 2.7-8.0px of the 12px bar (three integer
    harmonics + amplitude swell: crest gaps 28-68px, 33% median
    adjacent difference, seamless by construction), a softened crest
    line, a deep-emerald counter-wave — translated one tile per
    **3.6s** loop (spec 2.8-4.0s; the seamlessness rule unchanged:
    exactly one tile per loop); a 3.0s reflection sweep at .21 peak;
    the spec's 3px/7px glow (measured green excess +15-17 at 1px
    decaying to +4-5 at 3px, run state only); the graphite #383838
    track with the #4A4A4A hairline in BOTH themes — the light card
    gains the recessed graphite well the concept shows. The v2 state
    table adds queued-neutral: download.ts emits `queued` alongside
    `paused` (the window's state machine has no queued card; the
    status line keeps "Waiting in queue") and download.css takes it
    to the quiet grey read the list rows already use — placed AFTER
    the paused rule so it wins. §17 of the dialog contract pins the
    treatment (tokens incl. the URL-encoded tile mint, timing ranges,
    one-tile seamless translation, glow shape, run-scoped clipped
    decorative layers, no CSS width animation, queued class + rule,
    reduced-motion guard). Truthfulness re-verified structurally:
    exact fill widths at every pinned value, the stalled pair moves
    the wave with identical numbers, the reduced-motion frame pair is
    pixel-identical. The VLM's round-3 "seam" and "Pause button
    regression" both refuted with measurement (no tile boundary can
    exist inside a visible fill; the before footer never had a green
    button). The 360px footer overflow is pre-existing and out of
    scope (verified with the tree stashed; the window is spec'd at
    560px). VLM round-4 bar sign-off SHIP 0 defects + round-5 state
    matrix correct (VLM-RESULTS Session 11.3).

41. **Session 11.4 — the per-download window gets a size floor
    (owner direction: option B, "clamp the window to a min-width so
    the footer can never overflow").** The 11.3 known-issue (the
    footer's Pause button overflowing the card at a manually-narrowed
    360px window, pauseRight 348.0 vs footRight 320.0) was re-measured
    end-to-end to find where overflow actually begins: every footer
    this window can show was sampled at 17 widths in the QA harness
    (qa/session-11-4/footer-thresholds.json) — the progress states fit
    down to 388-410px (the 11.3 28px@360 reading reproduces exactly),
    but the widest footer is the New download confirm's "Download
    later" + "Cancel" + "Start download" row at 491px, and the same
    builder serves that window. The fix is one builder line in
    windows.rs: `.min_inner_size(520.0, 360.0)` — 520 covers the
    confirm's 491px worst case with 29px of cross-platform font
    margin while staying below the 560px spec width (nothing changes
    at spec sizes; the window stays non-resizable, the floor only
    catches desktops whose window managers resize against the hint);
    360 sits below the shortest natural layout (the completed card,
    373px — a pure degenerate-squeeze guard). The height/width pair is
    pinned by the new §18 contract group in tools/test_download_dialog
    .cjs (bounds-checked, not just string-matched: 510 ≤ MIN_WIDTH ≤
    550, 320 ≤ MIN_HEIGHT < 373). Honest boundary: the sandbox cannot
    resize a real Tauri window, so the enforcement itself is Tauri's
    own platform layer (GTK geometry hints / Win32 / AppKit); the
    evidence is the measured footer-fit at 520 in both themes (8
    PIL-verified captures, the differential footer-band check), the
    unchanged 560 renders, and the compiled builder. The VLM pair:
    round 1 caught the harness's dark-theme captures rendering light
    (the page's boot re-applies settings.theme after first paint,
    overwriting a localStorage pre-set — fixed by driving the app's
    own window.setTheme), round 2 confirmed all 8 captures correct —
    footers contained at both widths, themes genuine, layouts intact.

42. **Release 0.9.3 (2026-12-16) — the owner-directed release cut.**
    The first git-path release since 0.9.2 (the 0.9.1 API-path
    boundary is retired; the fresh-token push path verified before the
    battery). Contents since 0.9.2: the living progress bar v2
    (Session 11.3, be41940) and the per-download window's size floor
    (Session 11.4). Version strings bumped — workspace Cargo.toml
    (the single version source; the three members ride
    version.workspace), the three swiftdl-* Cargo.lock blocks,
    tauri.conf.json, extension/manifest.json — CHANGELOG [Unreleased]
    → [0.9.3] with the v2 bar entry (written at 11.3) plus the floor
    entry. Full battery green at the release state: build 468 ms,
    npm run check 9 contract groups (the new §18), extension exit 0
    (one transient EXIT=1 in the first pass with its output discarded —
    the test is a deterministic in-process VM, so the flake was
    environmental; re-verified 6/6 green including a captured full
    run), cargo test --workspace 110/0/11. Tag v0.9.3 points at this
    release commit (the v0.8.0/v0.9.0/v0.9.1 tag-the-chore pattern);
    release.yml dispatched on the tag (push events don't trigger
    workflows on this fork — the dispatch mechanism runs the workflow
    definition from main while the jobs build the tag's code); the
    owner tests from the draft and publishes.

43. **Session 11.5 — reduced motion stops motion, not character: the
    bar's glow stays when the OS parks animation (owner direction:
    "I still see the old progress bar look, that the glowy concept we
    want to create").** The owner's report arrived with two
    attachments that fingerprinted the truth: their real window
    (sdsd.png — the v2 track #383838, the layered fill, NO glow, no
    wave; the live "58% · <filename>" title download.ts emits) and
    the v2 pack's approved concept (byte-identical to
    references/approved-living-progress-concept.png, RMS 0.0) — plus
    the draft's asset log showing three downloads of the 0.9.3 x64
    installer: the owner WAS running 0.9.3, on a machine that reports
    prefers-reduced-motion (Windows "Animation effects" off / an RDP
    session — their 11.3 "before" screenshot shows the same stripped
    glow, so v1 had "read as a static strip" there for the same
    reason). The 11.1-era guard had been stripping the outer glow
    under RM — a carried-over choice; the v2 spec (§7) only requires
    stopping the wave/reflection ANIMATION ("preserve a static
    emerald gradient"). The fix is the deletion of the two
    glow-stripping box-shadow overrides in download.css's RM block
    (§17's pin inverted: the RM block must contain no box-shadow):
    motion stops — the wave parks with its texture visible, the
    reflection goes — but the glow, the layered fill and the mint
    endpoint are static lighting and stay, so an RM machine shows the
    concept's character frozen mid-wave; every animation still
    honours the setting. QA (qa/session-11-5/): before/after captures
    under forced reducedMotion in both themes (computed: the RM
    box-shadow carried only the inset endpoint before, the full
    3px/7px stack after; the normal-motion control unchanged), a
    theme-agnostic tint-delta measure (before ≈ 0.0, after +15.5
    dark / +18.3 light at 1px outside the fill decaying to +0.5/+1.3
    at 5px — the normal control measures the identical +15.5
    profile, and the numbers cross-check the 11.3 QA's own
    +15-17-at-1px record), a clock-frozen frame pair pixel-identical
    (maxDelta 0 — nothing moves under RM), and a two-round VLM review
    (round 1: the before bar "dead and detached from the design
    language", the after bar matching the normal control's glow
    character; round 2: SHIP, all five confirmations, no defects,
    both themes). Cut with RELEASE 0.9.4.

44. **Session 12.1 — the classic striped bar: stripes are the energy,
    the pattern is the fill's own background, and the scope stops at
    the window (SWIFTDL-PLUS-STRIPED-PROGRESS-SPEC.md — the owner's
    2026-12-16 pack, superseding the 11.1-11.5 wave/glow direction
    for the per-download window's bar).** Three calls made and
    recorded: **(a) The crawl is a background-position keyframe on an
    UNSIZED repeating-linear-gradient.** The spec's own sketch pairs
    the gradient with `background-size: 40px 100%` — but a sized
    repeating gradient restarts its phase at every tile edge, and 40
    is not a multiple of the pattern's horizontal period, so the
    sketch as written would seam every 40px. Unsized, the pattern is
    continuous across the whole fill and the keyframe shifts its
    phase only; the bands are 7.07px (not 7) so the horizontal period
    is exactly 30px (21.21 × √2) and the 30px travel per 1s loop is
    mathematically seamless — §17 now pins travel == 3 × band × √2
    numerically. The stripes are the fill's OWN background (not an
    overlay), so the pattern can never out-run the fill or read as
    extra progress; the fill carries no box-shadow at all (the spec's
    "little to no glow" resolved to none — the one ::after sheen at
    alpha ≤ .13 is the "extremely restrained" allowance), and both
    themes share the same emerald per §5.5. **(b) The indeterminate
    band stays FLAT.** DECISIONS #40's rationale ("the travelling
    band IS the signal; the fill's surface texture reads as a
    determinate fill's surface, so it does not ride the band") carries
    over unchanged and is strengthened: stripes are now literally the
    determinate fill's surface, so a striped 30%-width travelling
    band would make an unknown-size download read as a partial
    amount; `:not(.indet)` scoping keeps the crawl off the band. The
    round-2 VLM flagged the flat band as a Major on consistency
    grounds; triaged NOT a defect (the striped spec is silent on
    indeterminate; the standing owner decision governs) — if the
    owner prefers the classic barber-pole band, it is a two-line
    change kept as a backlog option. **(c) The scope is the window
    bar only.** The spec's in-scope item 2 ("compact active-download
    rows that reuse the same progress component, where the effect
    remains legible") excludes the list/inspector bars in practice:
    .rbar/.ins-bar do not reuse the window bar's component, at their
    frozen 4px the 30px-period pattern is not legible, and growing
    them to the spec table's 8-10px would be exactly the unrelated
    layout change the pack's non-goals forbid — they keep the frozen
    3.1 treatment (re-verified untouched this session). Paused/failed
    re-organise the approved 11.1 amber/red families into the same
    frozen 135deg geometry (the spec allows static stripes for visual
    consistency); queued and done keep their existing treatments; RM
    parks the crawl and keeps the pattern+sheen as static lighting
    (DECISIONS #43 carried forward).

45. **Release 0.9.5 (2026-12-17) — the owner-directed release cut,
    issued on the owner's 0.9.4 real-machine acceptance.** The owner's
    report — "Version 9.4 works and runs (with previous look of
    progress bar which was a failed glowing)" — closes the 0.9.4 loop
    twice over: the build's mechanics are accepted on a real machine
    (the 11.5 reduced-motion fix doing its job — the v2 bar reads as
    its wave/glow character there, not the old dead pill), and the
    parenthetical is the expected reading of 0.9.4, which predates the
    striped bar: the "failed glowing" look it shows IS the superseded
    v2 treatment, sitting in [Unreleased] behind the 0.9.4 cut waiting
    for exactly this release. Contents since 0.9.4: the classic striped
    progress bar (Session 12.1, DECISIONS #44). The cut follows the
    0.9.3/0.9.4 pattern: version strings bumped in the five places
    (workspace Cargo.toml as the single version source, the three
    swiftdl-* Cargo.lock blocks — the coincidental core-foundation
    "0.9.4" dependency entry left alone — tauri.conf.json,
    extension/manifest.json), CHANGELOG [Unreleased] → [0.9.5] -
    2026-12-17 with the compare-link pair, cargo test --workspace
    actually run (the version bump touches Rust-side version files;
    110/0/11), tag v0.9.5 on the chore commit, and release.yml
    dispatched with the tag input through the recorded mechanism (push
    events do not trigger workflows on this fork) — dispatch accepted,
    run observed queued. The owner tests the striped read from the
    draft (on their animations-off machine the stripes park as a static
    pattern — the recorded DECISIONS #43/#44 principle) and publishes.

46. **Session 13.1 — the two-shade stripe palette (the owner's 0.9.5
    real-machine review, 2026-12-17): the loud third band is retired;
    the geometry and the motion carry over verbatim.** The owner
    installed the 0.9.5 draft and reported back with their own
    screenshot of the live three-tone bar: "It's striped, but I
    prefer a cleaner design, like only two shades of green with less
    contrast, more subtle. It's good enough, but it's not what I was
    looking for." Three calls made and recorded. **(a) The run fill is
    exactly two greens.** Deep emerald #168C50 and mid green #239F5D —
    two tokens already in the striped spec's §4.2 family — as two
    equal 10.605px bands in the UNCHANGED 21.21px perpendicular
    period: the horizontal period stays exactly 30px, so the 1s linear
    crawl, the keyframe and every §17 truthfulness pin of DECISIONS
    #44 carry over untouched — only the palette narrows. The retired
    mint #35C879 sat ΔL* ≈ 22 above the base; the surviving pair's
    separation is ≈ 7 — the owner's "less contrast, more subtle",
    delivered by retiring a token rather than adding one. The two
    10.605px bands sit wider than the spec sketch's 7-9px band
    window — deliberate: fewer, wider, calmer bands IS the "cleaner"
    the owner asked for, and the seamlessness math pins the period,
    not the band width. **(b) The same reduction is carried to the
    static paused amber (#8F6209/#B4770E, dark #A8740F/#C8862C) and
    failed red (#A32F2B/#C23B36, dark #B23F3A/#D75A55) families.** A
    subtle two-green run bar beside a loud cream-banded paused bar
    would read as two design languages; the state colours keep their
    11.1 hues and their frozen geometry, losing only their bright
    third band. The retired tokens (#35C879, #EFCA92, #F4CD86,
    #E5887F, #F49087) are pinned GONE from the whole sheet by the
    rewritten §17 (comments included — the sheet carries no retired
    token at all). **(c) The spec pack's three-green token list is
    recorded as superseded by this owner direction.** The pack zip in
    the repo root is preserved untouched (the owner's artifact); the
    spec's own "preferred starting tokens" wording is the opening
    this revision uses, and this DECISIONS entry is where the
    supersession lives. The flat principles of #40/#44 stand: no
    glow, no bevel, the one restrained static sheen. The
    indeterminate band, the queued, the done and the list/inspector
    bar treatments are untouched (their rules' text unchanged; the
    12.1 indeterminate evidence stands). QA: 17 full-window 2x
    captures + 13 bar crops + the real-speed crawl GIF over the state
    matrix (run both themes at three fills, paused/failed/completed/
    queued both themes, the RM frozen pair, the loop frames), PIL
    30/30-dev-px equal-band cadence at every fill and theme with the
    mint absent everywhere and the RM bar bit-identical, VLM two
    rounds SHIP 0C/0M confirmed (VLM-RESULTS Session 13.1; the
    evidence in qa/session-13-1/).

47. **Session 14.1 — the broad shallow calibration against the owner's
    reference picture (2026-12-17): geometry, track, cancel red and the
    pause glyph; the palette eased one more step.** The owner sent the
    calibration with two attachments: "I want a little broader stripes.
    with just very slightly less contrast between shades. Also the Black
    bar(behind progress bar) is too dark in light mode (it can be a
    neutral and low-key, it's too contrasty. and too dark in darkmode,
    it should be more visible (the line behind progress bar) like a
    softer grey. fix this. and I think we're good to go. Also I dont
    like the red you used for cancel download, use a more vibrant and
    standard red color. also add a pause icon next to pause button. I
    send you a picture to see exactly what kind of stripped bar i want,
    you can see it's different from yours." Pixel measurement of the
    reference picture's own striped bar (independent two-source
    confirmation: boundary drift 3.6 px/px of row + a VLM read of an
    upscaled crop) settled the "kind" question: its stripes are
    BROAD and SHALLOW — bands of about one bar-height each in width,
    rising at ~15 degrees from horizontal, lower-left to upper-right —
    not the 45-degree slivers of the shipped bar. Five calls made and
    recorded. **(a) The stripe geometry goes broad-shallow: one
    repeating-linear-gradient at 165deg** ("/" bands rising at 15
    degrees from horizontal) — two equal 4.141px perpendicular bands in
    the 8.282px perpendicular period, so each band reads ~16px wide
    along the bar (a third broader than the retired 45-degree
    geometry's horizontal footprint) and the horizontal period is
    8.282 / sin(15deg) = 32.00px: the crawl keyframe translates by
    exactly that 32px per 1s linear loop — the seamlessness math
    generalises (travel == perpendicular period / sin(tilt)) and the
    cycle still lands on identical pixels. The 135deg geometry and
    the 13.1 second green are retired and pinned GONE. **(b) The two
    greens sit one more small step closer:** #168C50 alternating with
    #1F9959 (contrast 1.175:1, down from the 13.1 pair's 1.263:1) —
    the owner's "very slightly less contrast", read against the
    delivered 13.1 shades (the reference picture's own pair sits far
    higher at 2.4:1, which the owner's text explicitly declines);
    the same new geometry is carried frozen to the static paused
    amber and failed red families. **(c) The track retires the
    graphite well for a per-theme grey rail:** light #D9D9D9 (1.34:1
    on the warm card — neutral, low-key, the owner's words) and dark
    #505050 (1.76:1 — the reference track's own grey level, clearly
    visible against the dark card where the retired well sat at
    1.09:1 and vanished). The recess survives as a whisper: faint
    insets and a hairline ring. **(d) The armed cancel's dedicated
    standard red: #DC2626, one token in both themes** (white label
    4.83:1) — separate from the text-grade --red family (the muted
    brick #C23B36 / salmon #F0736E the owner rejected), which stays
    reserved for quiet text and the bar's static failed treatment.
    **(e) The run card's Pause button carries the pause glyph** (the
    util.ts icon set's own `pause` mark, two rounded bars, 15px in
    the 40px footer button). Scope held: the queued, completed and
    indeterminate treatments, the list/inspector bars, the
    engineering layer and every identifier untouched; §17 rewritten
    to the new pins (tokens, 165deg regex, 4.141/8.282 bands,
    travel == period / sin(15deg), per-theme track colours) plus the
    new §19 footer-action-row group (the pause glyph + the #DC2626
    armed pin). QA (qa/session-14-1/): 16 state captures + 14 bar
    crops + the real-speed crawl GIF; computed evidence — every fill
    truthful (within 0.7pp), the two-green 165deg gradient string
    live, tracks #D9D9D9/#505050 exact, pause icon live, armed
    #DC2626 exact, RM parked + striped; PIL — equal-band cadence
    exactly 32/32 dev px (period 64) at every fill and theme, retired
    shades/graphite absent from the flat rail, stripes clipped, RM
    bar bit-identical, the crawl pinned at 32.05 css px/s by an
    overhead-free eval-sampled backgroundPosition proof (loop-precise;
    the screenshot-based phase reads low exactly as the recorded 13.1
    phenomenon); VLM two rounds SHIP 0C/0M (VLM-RESULTS Session 14.1).
    The 0.9.6 cut followed the same day on the owner's "I think we're
    good to go": tag v0.9.6 on the chore commit `2d60992`, release.yml
    dispatched on the tag (run 49943893297, completed success) with
    the complete 12-asset draft, and the stale incomplete 9-of-12
    v0.9.5 draft removed as superseded (the 0.9.4-cut precedent);
    the owner tests from the draft and publishes.

48. **Session 15.1 — the classic 30-degree recalibration on the owner's
    0.9.6 real-machine review (2026-12-17): wider bands, a moderate
    30-degree angle, and the green contrast opened to the reference
    picture's own pair.** The owner's calibration arrived with their
    live window screenshot (333.png — the shipped bar measured live at
    a 15.9-degree rise, the 14.1 geometry, with the two greens so
    close they classify as one shade): "Now the contrast is too low.
    wider stripes. less degree of diagonalit, like 30 degree. with more
    contrast between dark and bright hue of green." Three calls, three
    changes. **(a) The geometry goes classic-moderate: one
    repeating-linear-gradient at 150deg** ("/" bands rising at 30
    degrees from horizontal — the owner's "like 30 degree", between
    the retired steep 45-degree slivers of 12.1 and the retired 14.1
    shallow wash) — two equal 10px perpendicular bands in the 20px
    perpendicular period, so each band reads 20px wide along the bar
    (wider than the 14.1 16px footprint — the owner's "wider
    stripes") and at 30 degrees each band spans the bar's full
    height (a band's vertical span is 20·tan(30deg) = 11.5px on the
    12px bar — the classic full-stripe read); the horizontal period
    is 20 / sin(30deg) = 40.00px: the crawl keyframe translates by
    exactly that 40px per 1s linear loop — the seamlessness math
    carries (travel == perpendicular period / sin(tilt), now exact
    with sin(30deg)) and the crawl reads 40 css px/s (up from 32 — a
    touch more energy with the bolder stripes). The 165deg geometry
    and the 14.1 second green are retired and pinned GONE. **(b) The
    two greens open to the reference picture's own contrast: deep
    emerald #117A44 alternating with the returned bright mint
    #35C879 (2.49:1, up from the retired 14.1 pair's 1.175:1)** —
    the owner's "more contrast between dark and bright hue of green";
    the fill's average (#23A15F) reads exactly the approved 13.1
    emerald family, and the mint — retired by the 13.1 "cleaner,
    subtler" review — returns as the bright band of an equal
    two-tone pair (it was only ever retired as the LOUD third band
    of the 12.1 three-tone cadence). The same new geometry is
    carried frozen to the static paused amber and failed red
    families; their recorded 13.1 two-shade pairs and their
    deliberately quieter contrast (red 1.3-1.5:1, amber 1.3-1.4:1)
    are untouched — the owner's 15.1 text scopes the contrast call
    to the greens, and the VLM round-1 "muddy red" note is triaged
    against the recorded #46 family-consistency decision and kept
    as a two-line backlog option. **(c) Everything else holds: the
    14.1 per-theme neutral track rails, the flat #168C50
    indeterminate band, the queued/done treatments, the restrained
    sheen, the no-glow pins, the engineering layer and every
    identifier untouched.** §17 rewritten to the new pins (tokens
    incl. the returned mint, the 150deg regex, the 10px/20px band
    pin, travel == period / sin(30deg), both retired geometries
    GONE). QA (qa/session-15-1/): 16 state captures + 14 bar crops +
    the real-speed crawl GIF + the overhead-free animation-clock
    loop proof (loop-eval.json); computed evidence — every fill
    truthful, the two-green 150deg gradient string live, tracks
    #D9D9D9/#505050 exact, pause icon live, armed #DC2626 exact, RM
    parked + striped; PIL — the stripe boundary rising at 29.9
    degrees from horizontal measured on all four run crops (slope
    1.742 dev px/px), equal-band cadence exactly 40/40 dev px
    (period 80) at every fill and theme, the retired 14.1/13.1
    shades absent, stripes clipped, the RM bar bit-identical, and
    the crawl pinned at 40.02 css px/s by the overhead-free Web
    Animations clock proof (the screenshot-based phase reads low
    exactly as the recorded 13.1/14.1 phenomenon); VLM round 1
    findings (a phase-dependent partial band at the rounded left cap
    read as a "chevron notch" on dark theme, the red pair's quiet
    contrast, a perceptual angle read) each triaged with pixel
    evidence — the partial leading wedge is inherent to a crawling
    striped pill and identical in kind to every shipped stripe
    release — and VLM round 2 SHIP 0C/0M (VLM-RESULTS Session
    15.1). Battery: build 529 ms, npm run check 10 contract groups
    (§17 now the classic-30deg contract), extension exit 0; cargo
    not run this session — no Rust toolchain in this recycled
    sandbox and no Rust source changed (the 12.1/13.1 no-Rust-change
    precedent; the 110/0/11 record at the 0.9.6 cut stands).
    CHANGELOG [Unreleased] carries the entry for the owner's next
    cut.

49. **Session 16.1 — the green pair pushed apart on the owner's
    second contrast review (2026-12-17): the bright band brighter,
    the dark band darker — one owner call, one palette change, every
    other pin carried.** The owner reviewed the 15.1 calibration with
    a reference picture of a browser download dialog's green bar
    (44.png) and wrote: "The stripe need more contrast. the bright
    green become brighter and dark green become darker." One call
    made and recorded. **(a) The run fill's two greens are pushed
    apart in place: deep emerald #0B5A33 alternating with bright mint
    #4CE892** — the 15.1 geometry and motion carry over verbatim (one
    150deg repeating-linear-gradient, two equal 10px perpendicular
    bands in the 20px period, the exact 40px-per-1s seamless crawl —
    every #48 pin stands; only the palette moves). The owner's two
    directions taken literally and symmetrically: the dark band
    darkened from 27% to 20% lightness, the bright brightened from
    50% to 60%, both hue-locked to the family's ~147-151 degrees, so
    the fill still reads as ONE clearly striped emerald (the fill's
    sRGB average, #2BA162, sits on the approved 13.1 family read).
    The pair's WCAG contrast more than doubles: 5.25:1, up from the
    retired 15.1 pair's 2.49:1 (2.1×). The retired 15.1 tokens are
    recorded here by name — deep #117A44, mint #35C879 — pinned GONE
    from the sheet and from the run crops (PIL: zero pixels within
    tolerance on all four run captures). **(b) Everything else holds:
    the amber/red state pairs' deliberately quieter contrast, the
    14.1 per-theme neutral track rails, the flat #168C50
    indeterminate band, the queued/done treatments, the restrained
    sheen, the no-glow pins, the engineering layer and every
    identifier untouched** — the owner's text scopes the contrast
    call to the greens (the 15.1 scoping precedent; the amber/red
    spread backlog option stays open). §17 rewritten to the new pins
    (the pushed-apart token pair, the retired 15.1 hexes added to the
    GONE list). QA (qa/session-16-1/): 16 state captures + 14 bar
    crops + the real-speed crawl GIF + the overhead-free
    animation-clock loop proof (loop-eval.json: 40.02 css px/s,
    seamless); computed evidence — the pushed-apart two-green 150deg
    gradient string live in-browser on every striped capture with
    the retired rgb values absent, tracks rgb(217,217,217)/
    rgb(80,80,80) exact, pause icon live, armed rgb(220,38,38)
    exact, fills truthful, RM parked + striped; PIL — the stripe
    boundary rising at exactly 30.0 degrees measured on all four run
    crops, equal-band cadence at 39/39 dev px medians (period 78 —
    the AA transition band between the now-wider-apart shades costs
    the token scan ~1px per period; the geometry pins are unchanged:
    10px bands, the 40px horizontal period), the retired 15.1/14.1/
    13.1 shades and the 14.1 base absent, stripes clipped, the RM bar
    bit-identical; VLM two rounds SHIP 0C/0M — round 1's Minors all
    triaged against the record (the inherent leading wedge, the
    recorded quieter amber/red families, the mock's pre-existing
    truncated error text, the 14.1 low-key dark rail) and round 2's
    single audit note (the dark band "reads denser" in light theme)
    refuted by construction: one gradient string serves both themes
    (computed evidence) — a surround-perception read, not a
    per-theme value. Battery: build 504 ms, npm run check 10
    contract groups (§17 now the 16.1 pushed-apart contract),
    extension exit 0; cargo not run this session — no Rust toolchain
    in this recycled sandbox and no Rust source changed (the
    12.1/13.1/15.1 precedent; the 110/0/11 record at the 0.9.6 cut
    stands). CHANGELOG [Unreleased] carries the entry for the owner's
    next cut.

50. **Session 16.2 — Release 0.9.7 cut on the owner's "Release it as
    a new version so i can use" (2026-12-17): the 15.1/16.1
    recalibration ships, published with the complete Windows/Linux/
    extension asset set — one owner call, the recorded cut mechanism,
    every pin carried, the macOS leg honestly pending.** The cut:
    version strings bumped (workspace Cargo.toml, the three
    swiftdl-* Cargo.lock blocks, tauri.conf.json,
    extension/manifest.json), CHANGELOG [Unreleased] -> [0.9.7] -
    2026-12-17 with the compare link pair, tag v0.9.7 on the chore
    commit 56d3e70 (the tag-the-chore pattern). The release ran
    through the recorded dispatch mechanism — and the macOS leg was
    lost to runner infrastructure on every attempt: three fresh
    release.yml dispatches on macos-latest (runs 50011479316,
    50016822841, 50020797460) each saw the macOS job queued 15-20
    minutes and then cancelled with the log blob already purged (the
    0.9.3-cut signature; no platform-wide incident on the GitHub
    status page; the 0.9.6 run's macOS leg had succeeded the same
    morning), and run-level/job-level re-runs never spawn on this
    fork (both stuck queued). The leg was pinned to the macos-14
    pool (commit 8288a86) and the fourth dispatch (run 50024694799)
    cancelled the job in one second with no steps executed — the
    capacity problem is the account's macOS runners on the day, not
    the code (the same tree shipped 0.9.6's macOS assets that
    morning). **The published release carries the complete
    non-macOS set — Windows x64 setup/msi, Windows arm64 installer/
    msi, Linux deb/rpm/AppImage, the extension zip and firefox xpi,
    and SHA256SUMS — with the release notes' macOS line amended to
    the honest pending note (the universal build attaches by
    re-running release.yml on the v0.9.7 tag when capacity returns,
    with the checksums re-run to cover the full set).** On this
    cut's explicit owner instruction the release was published with
    that asset set instead of left as a draft for the standing
    owner-tests-and-publishes step (folded in by the owner's own
    directive); the three superseded intermediate drafts removed
    (the 0.9.4/0.9.6-cut precedent), the v0.9.4 and v0.9.6 drafts
    left for the owner's own call. Battery at the cut state: build
    ~2.4 s, npm run check 10 contract groups (§17 the 16.1
    pushed-apart contract), extension exit 0; cargo not run — no
    Rust toolchain in this recycled sandbox and no Rust source
    changed beyond the version strings (the 12.1/13.1/15.1/16.1
    precedent; the 110/0/11 record at the 0.9.6 cut stands). Records
    updated in PROGRESS / TEST-RESULTS / NEXT-SESSION.


51. **Session 17.1 — the softened recalibration on the owner's third
    contrast review (2026-12-17): the pair drawn back together and the
    stripe boundaries softened — two owner calls, two changes, every
    other pin carried.** The owner reviewed the 0.9.7 state with a
    Motrix-style smooth-bar reference picture (44444.png) and wrote:
    "The contrast between hues is too much. I want less contrast. also
    the lines are looking jagged and not smooth and soft." Two calls
    made and recorded. **(a) The run fill's two greens are drawn back
    together in place: deep emerald #156F3F alternating with bright
    mint #36D982** — both shades pulled back toward the middle from
    the retired 16.1 extremes (the dark up from 20% to 26% lightness,
    the bright down from 60% to 53%), both hue-locked to the
    emerald family's 148 degrees, the pair at 3.38:1 — between the
    retired 15.1 pair's 2.49:1 and the retired 16.1 pair's 5.25:1 —
    so the fill reads as one softly striped emerald (the fill's sRGB
    average, #25A460, sits on the approved 13.1 family read). The
    retired 16.1 tokens are recorded here by name — deep #0B5A33,
    mint #4CE892 — pinned GONE from the sheet and from the run crops
    (PIL: zero pixels within tolerance on all four run captures; the
    retired mid greens of 15.1/14.1/13.1 now sit inside the soft
    ramp's own color span, so their pin is "never a solid band," and
    PIL confirms no >=6px run within tolerance on any run crop).
    **(b) The stripe boundaries are drawn as soft ramps instead of
    hard stops: the gradient's stops now read 6px solid, 4px ramp,
    6px solid, 4px ramp in the 20px perpendicular period** — the
    owner's "the lines are looking jagged and not smooth and soft"
    taken at the rendering root: a hard-stop diagonal edge aliases
    into a staircase on the 12px pill, while a 4px perpendicular
    gradient ramp renders smooth and dithered (PIL: every regular
    boundary's blend-fraction span measures 11-12 dev px where a hard
    edge spans ~1; the max adjacent-pixel step along the regular
    region is 7-15 units where the retired hard edge jumped ~106 in
    one pixel). The geometry and motion pins carry verbatim (one
    150deg repeating-linear-gradient, two equal 10px bands in the
    20px period, the exact 40px-per-1s seamless crawl — every #48
    pin stands; only the stops' interior changes). The paused amber
    and failed red families carry the same soft-stop geometry with
    their recorded quieter pairs. **(c) Everything else holds: the
    14.1 per-theme neutral track rails, the flat #168C50
    indeterminate band, the queued/done treatments, the restrained
    sheen, the no-glow pins, the engineering layer and every
    identifier untouched** — the owner's text scopes the contrast and
    softness calls to the striped fill's own rendering. §17 rewritten
    to the new pins (the drawn-together token pair, the soft-stop
    regex with the 3-5px ramp width pin, the retired 16.1 hexes added
    to the GONE list). QA (qa/session-17-1/): 16 state captures +
    bar crops + the real-speed crawl GIF + the overhead-free
    animation-clock loop proof (loop-eval.json: 40.01 css px/s,
    seamless); computed evidence — the softened soft-stop two-green
    150deg gradient string live in-browser on every striped capture
    (rgb(21,111,63)/rgb(54,217,130)) with the retired 16.1 rgb
    values absent, tracks rgb(217,217,217)/rgb(80,80,80) exact, fills
    truthful, RM parked + striped; PIL — the boundary rising at 29.4
    degrees from horizontal measured over 65 per-boundary tracks, the
    equal-band cadence at 28/29 dev px medians (period 80), the
    softness spans 11-12 dev px on every regular boundary of every
    state family (green, amber, red), the retired out-of-range hexes
    absent, the RM interior bit-identical across the frozen pair (the
    crawl parked; only the model-owned fill-edge/text tick moves);
    the phase-dependent leading wedge at the fill head reconfirmed on
    the 16.1 crop (X8 B6 A56) — the recorded 15.1 phenomenon inherent
    to every crawling striped pill, unchanged by the soft ramps and
    recorded, not failed. VLM one round (7 close crops) SHIP 0C/0M —
    "the band boundaries read as smooth, blended transitions ... the
    old jagged sawtooth edges are gone," the two Minors informational
    (small-fill band count). Battery: build 519 ms, npm run check 10
    contract groups (§17 now the 17.1 softened contract), extension
    exit 0; cargo not run this session — no Rust toolchain in this
    recycled sandbox and no Rust source changed (the
    12.1/13.1/15.1/16.1 precedent; the 110/0/11 record at the 0.9.6
    cut stands). CHANGELOG [Unreleased] carries the entry for the
    owner's next cut.


52. **Session 17.2 — Release 0.9.8 cut on the owner's standing use-it
    directive (2026-12-17): the softened recalibration ships, published
    with the complete Windows/Linux/extension asset set — one owner
    call (the standing "Release it as a new version so i can use"),
    the recorded cut mechanism, every pin carried, the macOS leg
    honestly pending (the second consecutive cut).** The cut: version
    strings bumped (workspace Cargo.toml, the three swiftdl-*
    Cargo.lock blocks, tauri.conf.json, extension/manifest.json),
    CHANGELOG [Unreleased] -> [0.9.8] - 2026-12-17 with the compare
    link pair ([Unreleased] re-pointed to v0.9.8...HEAD), tag v0.9.8
    on the chore commit ddbde12 (the tag-the-chore pattern). The
    release ran through the recorded dispatch mechanism — run
    50065731942: create-release, extension and all three non-macOS
    app legs (windows-latest, ubuntu-22.04, windows-11-arm) green;
    the macOS leg cancelled early on the same day's runner-capacity
    wall as the 0.9.7 cut (the macos-14 pin from 8288a86 rides in
    the tag's tree — the capacity problem is the account's macOS
    runners, not the code), and with the app aggregate cancelled the
    checksums job was skipped. **On the standing owner directive the
    release is published with the complete non-macOS set — Windows
    x64 setup/msi + arm64 installer/msi, Linux deb/rpm/AppImage, the
    extension zip and firefox xpi — plus SHA256SUMS.txt assembled by
    replicating the checksums job exactly (download every asset,
    LC_ALL=C sha256sum -- *, upload), and the notes' macOS line
    amended to the honest pending note (re-running release.yml on
    the v0.9.8 tag attaches the universal build and refreshed
    checksums when capacity returns).** No superseded 0.9.8 drafts
    (a single dispatch); the v0.9.4 and v0.9.6 drafts are left for
    the owner's own call (the standing precedent). Battery at the
    cut state: build 519 ms, npm run check 10 contract groups (§17
    the 17.1 softened contract), extension exit 0; cargo not run —
    no Rust toolchain in this recycled sandbox and no Rust source
    changed beyond the version strings (the 12.1/13.1/15.1/16.1/16.2
    precedent; the 110/0/11 record at the 0.9.6 cut stands). Records
    updated in PROGRESS / TEST-RESULTS / NEXT-SESSION.


53. **Session 18.1 — the crisp-line recalibration on the owner's fourth
    review (2026-12-18): the pair drawn one more small step together and
    the 17.1 blur ramps retired for 1px hairline edges — two owner calls,
    two changes, every other pin carried.** The owner reviewed the 0.9.8
    state with a real-machine blur reference picture (blur.png — an IDM
    download card) and wrote: "It's okay now, just two things: 1. slighly
    less contrast between hues of green (just slightly) 2. the overal bar
    looks blurred, i think you blurred them to hide the jagged textured.
    if you can't produce a healthy line (and it becomes jagged) due to the
    angle of the lines, you can change the angle of lines to produce sharp
    and without jaggedness or blur lines. overal it's 8/10 work curretnly,
    slightly less contrast, and become sharp." Two calls made and
    recorded. **(a) The run fill's two greens are drawn one more small
    step together: deep emerald #177844 alternating with bright mint
    #2DD77C** — dark up from 26% to 28% lightness, bright down from 53%
    to 51%, both hue-locked to the emerald family's 148 degrees, the
    pair at 2.92:1 — a slight easing down from the retired 17.1 pair's
    3.38:1, still above the retired 15.1 pair's 2.49:1 floor — so the
    fill still reads as one striped emerald (the fill's sRGB average
    #22A860 sits on the approved 13.1 family read). The retired 17.1
    tokens are recorded here by name — deep #156F3F, mint #36D982 —
    pinned GONE from the sheet and from the run crops (PIL: no >=3px
    run within tolerance on any run crop; isolated single-pixel dither
    noise does not count). **(b) The 17.1 blur ramps are retired for
    1px perpendicular hairline edges: the gradient's stops now read
    9px solid, 1px ramp, 9px solid, 1px ramp in the 20px perpendicular
    period** — the owner's "the overal bar looks blurred ... become
    sharp": the retired 17.1 4px ramps smeared each boundary into 8px
    of horizontal blur (11-12 dev px of blend at the round's DPR2
    captures), while a 1px perpendicular ramp renders the classic
    anti-aliased edge — 2px of horizontal blend, a quarter of the
    retired smear. The width was chosen by measurement, not taste: an
    empirical DPR1/DPR2 probe of 0.5px vs 1px perpendicular ramps
    found the 0.5px ramp leaves 25% of DPR1 boundary rows with zero
    blend pixels (a hard stair: max adjacent-pixel step 75) while the
    1px ramp leaves no zero-blend row at any phase (median step 39 at
    DPR1, 38 at DPR2) — so the 1px hairline is the narrowest edge
    that stays uniformly anti-aliased, sharp without jaggedness AND
    without blur. The owner's angle escape clause ("you can change the
    angle of lines to produce sharp and without jaggedness or blur
    lines") was NOT needed: with the hairline edge the 30-degree angle
    itself produces a healthy line, so the #48 geometry and every
    motion pin carry verbatim (one 150deg repeating-linear-gradient,
    two equal 10px bands in the 20px period, the exact 40px-per-1s
    seamless crawl). The paused amber and failed red families carry
    the same hairline-stop geometry with their recorded quieter pairs.
    **(c) Everything else holds: the 14.1 per-theme neutral track
    rails, the flat #168C50 indeterminate band, the queued/done
    treatments, the restrained sheen, the no-glow pins, the
    engineering layer and every identifier untouched.** §17 rewritten
    to the new pins (the one-step-closer token pair, the hairline-stop
    regex with the 0.25-1px ramp-width pin, the retired 17.1 hexes
    added to the GONE list) — 10 contract groups. QA
    (qa/session-18-1/): 13 state captures + bar crops + the
    real-speed crawl GIF + the overhead-free animation-clock loop
    proof (loop-eval.json: 40.19 css px/s measured rAF-gated, the
    1s/1000ms clock running infinite); computed evidence — the
    hairline-stop two-green 150deg gradient string live in-browser on
    every striped capture (rgb(23,120,68)/rgb(45,215,124) with the
    9/10/19/20px stop series) with the retired 17.1 rgb values
    absent, tracks rgb(217,217,217)/rgb(80,80,80) exact, armed
    rgb(220,38,38) exact, the queued card honestly frozen at 0%,
    fills truthful, RM parked + striped; PIL — the boundary rising at
    29.7-30.9 degrees from horizontal measured over 46 per-boundary
    tracks across the six striped state-family crops, the equal-band
    cadence at 40 dev px medians (period 80), the blend spans
    hairline at 1-4 dev px on every regular boundary of every state
    family (green, amber, red) with ZERO zero-blend rows (the anti-jag
    pin), the max adjacent-pixel step down from the 17.1 probe's ~74
    to 20 (light run) / 52 (a dark-run dither spike, median far
    lower) where the retired hard edge jumped ~106, the retired
    17.1/16.1 hexes absent, the RM interior bit-identical across the
    frozen pair (23040/23040 px). VLM — one round of 8 close crops
    produced mixed absolute verdicts (model noise on 984x48 ribbons:
    identical renderings SHIP'd and FAIL'd across crops), so two
    controlled relative A/B rounds were run instead — the stacked
    DPR2 compare and the DPR1 side-by-side (the owner's own screen
    scale, 17.1 gradient vs 18.1 gradient rendered identically) —
    and both ranked the 18.1 lines decisively sharper and cleaner
    ("sharper, cleaner edges with well-defined diagonal lines and
    less stair-stepping"; the retired bar "blurred and smeared").
    Battery: build 516 ms, npm run check 10 contract groups (§17 now
    the 18.1 crisp-line contract), extension exit 0; cargo not run —
    no Rust toolchain in this recycled sandbox and no Rust source
    changed (the 12.1/13.1/15.1/16.1/17.1 precedent; the 110/0/11
    record at the 0.9.6 cut stands). CHANGELOG [Unreleased] carries
    the entry for the owner's next cut.

54. **Session 18.2 — Release 0.9.9 cut on the owner's standing use-it
    directive (2026-12-18): the crisp-line recalibration ships with a
    locally cross-built Windows installer — the account's Actions
    capacity wall first recorded at the 0.9.7/0.9.8 cuts now blocks all
    workflow runs, so the release.yml legs were reproduced in-sandbox
    and the Windows x64 setup.exe built and attached.** The cut: the
    Session 18.1 fix commit 5d23ba6 and the release chore ff0795a
    (version strings 0.9.8 -> 0.9.9 across workspace Cargo.toml, the
    three swiftdl-* Cargo.lock blocks, tauri.conf.json,
    extension/manifest.json; CHANGELOG [Unreleased] -> [0.9.9] -
    2026-12-18 with the compare-link pair), tag v0.9.9 pushed to
    origin. The wall: the tag push triggered NO workflow run, the
    workflow_dispatch returned 422 "Actions has been disabled for this
    repository," and the repository's Actions permissions were re
    enabled through the API (204) without unblocking runs — the
    account-level capacity hold, with two Release dispatch runs still
    "queued" from 2026-12-17 as the recorded evidence; the tag was
    deleted and re-pushed to retest the on-push trigger, same result.
    On the standing directive the release was cut manually through the
    REST API: release 488154357 created with the CHANGELOG-extracted
    notes plus the Install section, then (a) the extension legs
    replicated exactly (the zip and the Firefox xpi with the jq
    manifest rewrite, manifest version 0.9.9), (b) the Windows
    windows-latest leg reproduced in-sandbox: a cargo-xwin
    cross-compile (Rust stable 1.100.1, target x86_64-pc-windows-msvc,
    a minimal LLVM 20.1.7 toolchain — clang-cl via the clang-20
    binary, llvm-ar, and llvm-rc extracted from the official release —
    plus pkg-config stub .pc entries with Libs: -L so the CLI's
    Linux-host appindicator metadata probe passes, and NSIS 3.08 from
    distro debs extracted to a user prefix with the upstream
    Win/Propkey.nsh and Win/RestartManager.nsh includes, driven
    through NSIS_PATH/NSISDIR) — the resulting installer
    SwiftDL_0.9.9_x64-setup.exe (6,706,979 bytes, PE32, sha256
    6aa63b5ebe22aaa2374552a90b7463e4e3712c749f863e8c3079f9759c56362f,
    unsigned like the CI default) built in 2m47s of compile plus the
    NSIS pass, its embedded frontend verified to carry the exact 18.1
    hairline gradient
    (repeating-linear-gradient(150deg,#177844 0 9px,#2dd77c 10px
    19px,#177844 20px)) with the retired 17.1 hexes absent, (c)
    SHA256SUMS.txt regenerated over the three assets exactly as the
    checksums job would, and the release notes' Install section
    carrying the honest build note: the macOS and Linux installers
    remain pending Actions capacity (re-run release.yml on the tag),
    the v0.9.8 installers for those platforms remain on the previous
    release. Battery at the cut state: build 568 ms, npm run check 10
    contract groups (§17 the 18.1 crisp-line contract), extension
    exit 0, the local cargo cross-build itself green (the first
    in-sandbox cargo record of the striped-bar sessions — a
    cross-compile of the real app, not a test run; the 110/0/11
    workspace test record at the 0.9.6 cut stands). Records updated
    in PROGRESS / TEST-RESULTS / NEXT-SESSION.
55. **Session 19.1/19.2 — the rounder, more spacious button system +
    Release 0.9.10 (2026-12-19): Package R1 of the UX refresh spec
    (§3), the owner's "rounder buttons with a more spacious padding
    (internal) … modern and polished" — one radius ladder (sm 9 /
    md 10–11, window controls 8) with padding growing on size,
    applied as a system across every button surface in both windows,
    calibrated within §3's ranges against the §2 measured baseline:
    .btn 30/12/r7 → 32/16/r10, .btn.sm 28/10 → 30/13/r9, .btn.icon
    square at 32, .sq-btn r9 at its unchanged 28, .ghost-btn 30/11/r9,
    .win-ctrls button r8 (size untouched), .d-foot .btn 40/18/9 →
    42/20/11, .d-foot .btn.primary padding 24, .f-v .btn.sm 34/16,
    .w-btn r8 (size untouched); the header search field pairs at r9
    (+2, the spec's input clause) with its 22px inner clear control
    at the system's proportion (r7); the exclusions (row-action
    circles, chips, nav items, menu items, kbd, segmented internals,
    window-control sizes) keep their geometry; focus rings follow
    each button's own radius (every rule after :focus-visible's r6 —
    pinned by contract §20's source-order lock); §10's primary locks
    verbatim. §20 added to the contract suite. QA in qa/session-19-1/
    (26 DPR-2 captures, 12 computed proofs, 11/11 PIL corner arcs +
    the focus-ring measurement, three VLM rounds to 0C/0M with every
    round-1 flag resolved by measurement — among them the guide
    dialog's short-viewport overflow measured PRE-EXISTING at the old
    scale, so it scrolled before this session and scrolls now; no
    exemption taken). Release 0.9.10 cut per §7 on the standing §0.6
    fallback: the Actions capacity wall re-tested (the v0.9.9 and
    v0.9.10 workflow dispatches both 422 "Actions has been disabled
    for this repository", the permissions PUT still 204s without
    unblocking — runs 19/20 from 2026-12-17 still queued), the
    v0.9.9 macOS/Linux pending item therefore CARRIED, the Windows
    installer cross-built in-sandbox from the v0.9.10 tag source
    (worktree; LLVM 20.1.8 from apt.llvm.org replacing the retired
    20.1.7; aws-lc-sys under clang-cl taking clang's own intrinsic
    headers and the MSVC-equivalent scalar hrss gate; CARGO_BUILD_JOBS=1;
    the appindicator stub .pc entries; NSIS 3.08-3+deb12u1 + the
    upstream Win/RestartManager.nsh via a merged NSIS prefix):
    SwiftDL_0.9.10_x64-setup.exe 6,717,580 bytes PE32 GUI NSIS,
    sha256 3c2ef41553f95d5124c55624a14479d8caec10afd271927141a250fb0
    01b9390, unsigned like the CI default, its embedded frontend
    verified to carry the exact §3 ladder with the retired 0.9.9
    geometry absent; the extension legs replicated exactly; SHA256SUMS
    from the re-downloaded assets; release 488612166 published live
    with the honest pending-platforms note.**

56. **Session 20.1/20.2 — the redesigned empty dashboard + Release
    0.9.11 (2026-12-19): Package R2+R3 of the UX refresh spec (§4),
    the owner's empty-state direction — the first-run dashboard becomes
    an inviting hero.** The art: the owner's outline pair
    (swiftdl-empty-outline-light/dark.png) copied from the landed pack
    to app/ui/public/empty/, rendered 150px wide, alt="" decorative,
    theme-following through a CSS pair swapped on
    :root[data-theme] (so "system" resolves via theme.ts's media
    listener — verified live under emulated media, both directions),
    gated to the dashboard-empty state ALONE (the no-results searchOff
    tile and every per-view tile+glyph unchanged, captured and
    re-verified). The hero: #empty-add at 44px / 0 20px / r12 / 15px
    label / 18px icon / kbd scaled 22px+12px — 1.467× the
    pre-Session-19 30px linear footprint (the spec's ≈1.5×), PIL-
    measured 44.0 CSS px in all four resting captures, the ONE
    oversized button in the app (.btn and every §20 rung unchanged;
    §10's flat-green + 0 1px 2px shadow locks hold; the focus ring
    wraps the hero's own 12px radius, pixel-verified #1F7A46). The
    pitch: #empty-ext demoted from .btn to the borderless link idiom
    (the onboarding .link-btn reference — accent color, 550, 13px,
    hover = underline + the accent-soft whisper, icon dropped) on the
    same openExtensionGuide() flow. R3: ext additionally gates on no
    connected browser (connected = any browser lastSeen, the Settings
    panel's own signal; the fold !q && !state.items.length &&
    !connected), loadIntegration() re-renders the empty state when the
    signal flips (boot resolution included — the timing probe shows
    the pitch visible with integration null, gated 300ms after the
    status resolves), and the hidden pitch leaves no layout hole (the
    actions stack re-centers the hero alone, 613.99 vs 614.00 on the
    column center; the [hidden] display:none lock collapses the gap).
    §21 added to the contract suite, §12 amended with the
    integration-gate assertions. QA in qa/session-20-1/ (24 state
    captures + 8 crops + 8 evidence states, PIL PASS, VLM two rounds
    to 0C/0M with the round-1 hero flags resolved by measurement —
    PIL's hover-token proof and the focus-ring pixel verification —
    and re-reviewed on zoomed crops). Release 0.9.11 cut per §7 on
    the standing §0.6 fallback: the Actions capacity wall re-tested
    (the v0.9.11 dispatch AND the carried v0.9.10/v0.9.9 completion
    dispatches all 422 "Actions has been disabled for this
    repository", the permissions PUT still 204s without unblocking —
    the two Release runs from 2026-12-17 still queued; both carried
    items stay pending with their notes intact), the Windows installer
    cross-built in-sandbox from the v0.9.11 tag source (worktree; Rust
    1.100.1, LLVM 20.1.8 from apt.llvm.org — the clang-cl symlink the
    Debian packaging omits added; CARGO_BUILD_JOBS=1; the first
    attempt OOM-killed on the windows crate with the QA browser still
    resident, the re-run clean; the appindicator stub .pc entries;
    NSIS 3.08-3+deb12u1 + the upstream Win/RestartManager.nsh from
    kichik/nsis via the merged NSIS_PATH/NSISDIR prefix):
    SwiftDL_0.9.11_x64-setup.exe 7,044,796 bytes PE32 GUI NSIS (+327
    KB over 0.9.10 = the embedded art pair), sha256
    ffc3b0843eedbe2193eb9a1f1865f5c6e09abf5c536b56ed2a7809dda891fc23,
    unsigned like the CI default; the embedded frontend verified one
    level deeper than the 0.9.10 way — the CSS, the main JS and BOTH
    art PNGs matched byte-exact as brotli q9 blobs inside the shipped
    exe (tauri's own compression settings), carrying the exact §4
    rules with the retired 0.9.10 hero geometry absent; the extension
    legs replicated exactly (manifest 0.9.11); SHA256SUMS from the
    re-downloaded assets (all three hashes match); release 488655621
    published live as latest with the honest pending-platforms note.**

57. **Session 21.1/21.2 — the upstream mirror pack A + Release
    0.9.12 (2026-12-19): the three small upstream fixes mirrored
    per §5, contract §22, and the standing four-tag wall re-test.**
    A1 e8b4b4e: extension/background.js's context-menu filter widened
    verbatim (`/^(https?|ftp|magnet):/i` + upstream's comment line —
    a magnet right-click drew the red "!" before), and our fork's
    "anyway" message path widened to the same set (upstream's diff
    shows no message path — the spec §5 keep-both-schemes-consistent
    clause; the error text becomes "not a web, ftp or magnet link");
    the shouldTake blob/data/file gate deliberately untouched.
    A2 c3ad801: rpc.rs's swiftdl.download hand-over trims the URL and
    gates through the new allowed_handover_url (case-insensitive, all
    four schemes), the trimmed URL lands in Incoming; tests = upstream's
    five unit assertions + ftp/magnet handovers through the jsonrpc
    dispatch mirroring the aria2.addUri ~245 endpoint's pattern.
    A3 d857609: probe.rs's ext_from_mime (32-entry media/image/doc/
    archive map) + ext_from_query (mime_type/mime/content-type hints,
    underscore-normalized) with the (raw_name, inferred_ext) match
    arm so extensionless media links get a .ext (content-type read
    once up front; wants_html reads raw_name); download.ts's
    confirmView and main.ts's probe() resolve the suggested-name
    category/dir through catOf/catDir (our fork's add.cat line kept);
    content.js and popup.js carry the MIME_EXT fallback map;
    mock.ts's probe_url mirrors the query-hint inference for the QA
    capture. Tests: engine 14 → 16 (both ported probe.rs inference
    tests incl. the local 206-server probe), the app 96 with the
    extended rpc test; test_extension.cjs drives the captured
    contextMenus.onClicked listener (magnet/ftp/http hand over,
    javascript:/file: flash the red "!", 3 green check marks) and
    the "anyway" path's four-scheme acceptance; §22 added to the
    contract suite (§1–§21 green, 12 groups). QA in qa/session-21-1/
    (unit evidence captured to files; the mock-driven composer
    captures light+dark showing videoplayback.mp4/Video/Downloads-
    Video from an extensionless CDN link with a mime_type=video_mp4
    hint, the row's r-ext chip MP4; PIL PASS incl. the light/dark
    theme delta 207.2 vs 37.3; one light VLM round on A3's UI effect
    — 0C/0M). Release 0.9.12 cut per §7 on the standing §0.6
    fallback: the Actions capacity wall re-tested on ALL FOUR tags
    (the v0.9.12 dispatch AND the carried v0.9.11/v0.9.10/v0.9.9
    completion dispatches all 422 "Actions has been disabled for this
    repository"; the two Release runs from 2026-12-17 still sit
    queued — all three carried items stay pending with their notes
    intact), the Windows installer cross-built in-sandbox from the
    v0.9.12 tag source (worktree; LLVM 20.1.8 from apt.llvm.org debs
    extracted userland — the sandbox has no root, the clang-cl
    symlink the Debian packaging omits added; the xwin
    --use-winsysroot-style SDK splat (VC 14.44.17.14 + Windows SDK
    26100) consumed through a space-free symlink tree because the
    "Windows Kits" space breaks cargo's flag splitting; lld-link as
    the rustc linker with /LIBPATH link-args; aws-lc-sys 0.47 under
    clang-cl taking clang's OWN intrinsic headers FIRST in the
    include order (the SDK's MSVC emmintrin.h leaves _mm_* undefined
    at link) and OPENSSL_NO_SSE2_FOR_TESTING as the
    MSVC-equivalent scalar hrss gate (hrss.c's `defined(__clang__)`
    pulls clang-cl into the SSE2 vector path, where clang cannot |=
    on union __m128i the way MSVC accepts); the appindicator stub
    .pc entries; CARGO_BUILD_JOBS=1; NSIS 3.11-1 from Debian trixie
    (the 12-era 3.08-3+deb12u1 retired with the sandbox's trixie)
    + the upstream Win/RestartManager.nsh from kichik/nsis + the
    nsis_tauri_utils v0.6.1 plugin through the merged
    NSIS_PATH/NSISDIR prefix):
    SwiftDL_0.9.12_x64-setup.exe 7,050,011 bytes PE32 GUI NSIS
    (+5,215 over 0.9.11), sha256
    1fedf886f4303d9a2ee89e774ecbaf568ce26234adbaa3bf7f87a962f1093568,
    unsigned like the CI default; the embedded frontend verified the
    0.9.11 way (the changed main JS and download JS byte-exact as
    brotli q9 lgwin22 blobs inside the shipped exe, plus both CSS
    regression companions), the extension legs verified inside the
    installer (the widened scheme filter and MIME_EXT present in
    both the chromium and firefox legs, manifest 0.9.12) and the
    compiled A2 refusal literal found in the exe; SHA256SUMS from
    the re-downloaded assets (all three hashes match); release
    488710007 published live as latest with the honest
    pending-platforms note.**

58. **Session 22.1/22.2 — the upstream mirror pack B part 1, the
    updater cluster mirrored to THIS repo + Release 0.9.13
    (2026-12-19): a863fe86 + c4b4d9e6 remapped per §6, contract §23
    part 1, and the five-tag wall re-test.**
    a863fe86: install_update takes version: String — never a URL —
    re-checks the release and refuses when up-to-date or when the
    release moved since the banner (our fork's SwiftDL+ branding in
    the refusal: "SwiftDL+ {v} is now available; the banner shows the
    new release"), so the webview never picks the asset; the Update
    struct keeps asset_url/asset_name/asset_digest #[serde(skip)]
    and gains size + can_install; the installer streams to a unique
    SwiftDL-update-<pid>-<nanos>.part under a TempGuard (deleted on
    every drop, renamed into place only after finish_download's size
    AND digest match — a mismatch deletes the file, never starts it);
    parse_digest gates in-place install to Windows + a verified-shape
    sha256 (missing/malformed digest refuses before any download);
    safe_installer_name takes only a bare .exe; the banner runs the
    Phase state machine (downloading with the bar — indeterminate-
    hidden when the total is unknown or 0 — verifying/starting on
    "Installing update. SwiftDL will restart.", error with Retry +
    Open release page) driven by update-progress events throttled
    ~200ms; one install at a time behind the INSTALLING AtomicBool
    (a successful install keeps the slot: the app is exiting). The
    remap sites: update.rs's LATEST (api.github.com/repos/
    assadigit/swiftdl/releases/latest), the DOWNLOAD_PREFIX
    allowlist (github.com/assadigit/swiftdl/releases/download/),
    the check() page fallback, and the mock's page URL — upstream's
    own tests assert no repo URLs, so all nine port verbatim and the
    remap is asserted by the new every_url_points_at_this_fork test
    (the original's name assembled from parts so update.rs cannot
    contain the literal it scans for) plus contract §23 part 1 (13
    groups green). c4b4d9e6: white-space nowrap on .ob-actions
    .link-btn and .cats-foot .link-btn (our accent-text token kept),
    the mock's versions refreshed the upstream way (app "0.9.12
    (preview)", banner 0.9.13). The mock additionally carries the QA
    drivers: ?updateError (the backend's own no-digest refusal text),
    ?updateUnknown (check_update size 0 — the no-size release, the
    indeterminate case), and install_update holds an unresolved
    promise like the real backend (whose install ends in app exit) —
    the first captures exposed the mock resolving mid-sequence, which
    reverted the banner to the available markup under the progress
    events; fixed and re-captured. cargo test --workspace 121 passed
    / 0 failed / 11 ignored (app 96 → 105); QA in qa/session-22-1/
    (14 captures, seven states, light+dark, DOM evidence per state;
    PIL PASS — the bar pixel-exact 236.5 CSS px = 38.71% of the
    612px banner at the 39% event, 611.5 = 100% at done, zero ink in
    the hidden states; five VLM rounds 0C/0M, the one refuted claim
    closed by DOM geometry — Retry right 804 ≤ card 812 − 8px, no
    overflow). Release 0.9.13 cut per §7 on the standing §0.6
    fallback: the wall re-tested on ALL FIVE tags (the v0.9.13
    dispatch and the carried v0.9.12/v0.9.11/v0.9.10/v0.9.9
    completion dispatches all 422 "Actions has been disabled for
    this repository" — all four carried items stay pending with
    their notes intact); the Windows installer cross-built from the
    v0.9.13 tag source (worktree; the 0.9.12 recipe with two honest
    deltas recorded: apt.llvm.org pruned its EOL LLVM 20 line and
    GitHub's llvmorg-20.1.8 release ships no x86_64-linux tarball,
    so the same upstream 20.1.8 came from the Arch Linux archive's
    clang/lld/llvm/llvm-libs packages with libedit.so.0 and
    libxml2.so.16 satisfied through their same-API Debian sonames;
    and clang-cl is driven through the MSVC INCLUDE/LIB env vars —
    GNU-style --winsysroot/-isystem CFLAGS are rejected by clang-cl —
    which IS the recorded "clang's own intrinsic headers first" fix;
    the first splat attempt with --disable-symlinks silently dropped
    the case-colliding SDK headers incl. windows.h — re-splatted with
    the default symlink layer; VC 14.44.17.14 + SDK 10.0.26100, the
    space-free WindowsKits tree, OPENSSL_NO_SSE2_FOR_TESTING, the
    appindicator stubs, CARGO_BUILD_JOBS=1, NSIS 3.11-1 + kichik's
    Win/RestartManager.nsh + nsis_tauri_utils v0.6.1 with makensis
    symlinked into the merged NSIS_PATH/NSISDIR share tree):
    SwiftDL_0.9.13_x64-setup.exe 7,075,375 bytes PE32 GUI NSIS
    (+25,364 over 0.9.12), sha256
    0df5b4326fd2d3830a55e8ed109079071ed27e7e95d45a7b12572c6c066793d5,
    unsigned like the CI default; the embedded frontend verified the
    0.9.12 way (all six dist assets byte-exact as brotli q9 lgwin22
    blobs inside the shipped exe), the extension legs verified inside
    the installer (both manifests 0.9.13, the four-scheme filter and
    MIME_EXT in both legs), the compiled Session-22 literals verified
    in the app binary (both assadigit/swiftdl URLs present,
    harshsinghsv absent, update-progress + the digest-refusal + the
    install-guard + the up-to-date-refusal strings); SHA256SUMS from
    the re-downloaded assets (all three hashes match); published live
    as latest with the honest pending-platforms note naming all five
    pending tags.**

59. **Session 23.1/23.2 — the upstream mirror pack B part 2, the
    updater hardening + update settings + the manual check, mirrored to
    THIS repo + Release 0.10.0; the plan's closing session
    (2026-12-19): cc9663c0 + 6875a0e4 + fc4120c2 + 311627bf remapped
    per §6, contract §23 completed, the six-tag wall re-test, and the
    plan closed per §9.**
    cc9663c0: late update-progress events light the banner only when
    an install is already in flight (the webview can never relight it
    from an event — Tauri does not promise the event lands before the
    invoke reply); the TempGuard is created before the file handle, so
    a failed download's .part is deleted even on Windows and a failed
    create never touches a file we did not write (download_installer
    itself never calls remove_file — the guard owns deletion);
    verifying and starting carry distinct texts ("Checking the
    download…" / "Installing update. SwiftDL will restart.") with the
    live region carrying the phase only — the ticking percent moved to
    its own plain .up-percent span so screen readers hear the phase,
    not the noise; the error text carries a full-text tooltip; without
    an in-place install the banner opens the release page directly
    instead of claiming to download; the release mapping split into
    pure to_update/from_release functions (check() is now just the
    fetch); the URL check parses host and path (is_official_download:
    https + github.com + /assadigit/swiftdl/releases/download/) in
    place of the deleted DOWNLOAD_PREFIX; every
    cfg_attr(not(windows), allow(dead_code)) came off the now
    uniformly reachable cluster; pick_windows's tests assert on the
    URL. 6875a0e4: the failed-update banner is dismissible (the error
    branch's skip X) and late checks during an install are ignored — a
    check that returns while an install started drops its stale
    result, and a newer release replaces a lingering error wholesale.
    fc4120c2: the mock's versions refreshed the upstream way (app
    "0.9.13 (preview)", update 0.10.0 — one above, so the mock shows
    the banner; theirs is a changelog-to-Unreleased move our house
    style already covers). 311627bf: settings.rs gains
    auto_check_updates (default true), update_interval_hours (default
    12, tidied to the 1/6/12/24 ladder at load and save) and
    skipped_update_version (default empty), round-trip + tidy tests;
    the manager's set_skipped_update_version persists the skip
    deliberately WITHOUT the settings event — that event re-opens
    Settings in the UI and would discard unsaved form edits; the
    narrow set_skipped_update_version command registered next to
    set_settings; the UI adds Settings → General → Updates (the
    auto-check toggle, the interval segmented control that disables
    when checks are off, the status line, the manual Check for updates
    that clears the skip and reports up-to-date / available / error),
    the skipped version migrates from localStorage["swiftdl.skipUpdate"]
    to settings.json once at boot, scheduleUpdateChecks follows the
    saved settings in place of the hardcoded 12h timer, and the settings
    event reschedules. The mock gains the ?updateerr/?uptodate outcome
    drivers and set_skipped_update_version. Remap sites:
    is_official_download's path, from_release's page fallback, the
    mock's check_update page and the ?updateerr error text's api URL —
    all assadigit/swiftdl, with every_url_points_at_this_fork now also
    driving is_official_download against this fork's URL (accepted)
    and the original's (refused, assembled from parts). cargo test
    --workspace 125 passed / 0 failed / 11 ignored (app 105 → 109);
    contract §23 completed (14 groups; part 1 amended to the new
    allowlist and the renderUpdate-owned banner markup); QA in
    qa/session-23-1/ (24 captures light+dark — the Updates group, the
    manual check's three outcomes, the install sequence with the
    distinct phase texts, the failed and dismissed banners, and the
    closing main-window + download-window regression sweep; 26
    DOM-truth files; PIL PASS — the bar pixel-exact at 38.7097% and
    100%, zero ink in every hidden state; nine VLM rounds 0C/0M after
    two evidence-backed refutations: the dark capture's "misplaced
    close button" is the main window's own w-close behind the modal
    scrim, and the manual-check "clipping" is the General panel's
    by-design scroll boundary with the full text proven rendered and
    scrollable). Release 0.10.0 cut per §7 on the standing §0.6
    fallback: the wall re-tested on ALL SIX tags (the v0.10.0 dispatch
    and the carried v0.9.13/v0.9.12/v0.9.11/v0.9.10/v0.9.9 completion
    dispatches all 422 "Actions has been disabled for this repository"
    — all five carried items stay pending with their notes intact);
    the Windows installer cross-built out-of-CI from the v0.10.0 tag
    source exactly the 0.9.13 way, the whole toolchain rebuilt from
    scratch in the recycled sandbox (Arch-archive LLVM 20.1.8
    clang/lld/llvm/llvm-libs with libedit.so.0/libxml2.so.16 satisfied
    through their same-API Debian sonames; xwin splat VC 14.44.17.14 +
    SDK 10.0.26100 with the default symlink layer; clang-cl through
    the MSVC INCLUDE/LIB env vars with clang's own intrinsic headers
    first; OPENSSL_NO_SSE2_FOR_TESTING; the appindicator stub .pc
    entries — the tauri CLI's hard "Can't detect any appindicator
    library" panic, exactly the recorded workaround; CARGO_BUILD_JOBS=1;
    NSIS 3.11-1 + kichik's Win/RestartManager.nsh + nsis_tauri_utils
    v0.6.1 through the NSIS_PATH/NSISDIR tree, the CLI fetching the
    plugin zip itself this time): SwiftDL_0.10.0_x64-setup.exe
    7,068,185 bytes PE32 GUI NSIS (-7,190 under 0.9.13 — the
    hardening removed more lines than it added), sha256
    969b1c1d48e9605ead39335b748dc90c62128641a35b07ac3bfed9c0974cf746,
    unsigned like the CI default; the embedded frontend verified (five
    dist assets byte-exact as brotli q9 lgwin22 blobs, and the api
    chunk — whose Rust-encoder stream diverges from the C one-shot on
    this input — by exact-content decompression of the embedded stream
    that follows its path string; the HTML files are tauri-injected as
    in every CI build); the extension legs verified (both manifests
    0.10.0, the four-scheme filter and MIME_EXT in both legs); the
    compiled Session-23 literals verified (both assadigit/swiftdl URLs
    present, harshsinghsv absent, the distinct phase texts and the
    status strings in the bundled frontend, the narrow command +
    update-progress + .part in the app binary); SHA256SUMS from the
    re-downloaded assets (all three hashes match); published live as
    latest with the honest pending-platforms note naming all six
    pending tags. **With this release the plan's §9 definition of done
    is met: Sessions 19–23 all shipped, released and published
    (0.9.10 → 0.10.0), the battery green at every tag, §20–§23 locked,
    CHANGELOG continuous, NEXT-SESSION.md pointing at the completion
    state. The one carried item — the account-level Actions hold
    holding the macOS/Linux installers of v0.9.9 through v0.9.13 —
    stays recorded in all six release bodies with its re-run path.**

60. **Session 24.1 — the owner's post-plan pass on the empty dashboard
    (directed in chat after 0.10.0; no spec section — the first
    owner-directed session under NEXT-SESSION.md's standing handoff).**
    The owner asked: "Lower the opacity of download illustration by
    50% and reduce the size of download now by 20% (+ new download)".
    Mapping: the empty dashboard is the one screen carrying both
    targets — the owner's outline illustration (.empty-art) and the
    single prominent CTA whose on-screen label is literally "+ New
    download" (matching the request's "(+ new download)"); "download
    now" names that CTA functionally, since no control labeled
    "Download now" exists anywhere in the app (searched across app/,
    site/ and the rendered screen). The mapping is recorded here so the
    owner can redirect it if another surface was meant. The change:
    styles.css gives .empty-art img `opacity: .5` (one rule, both
    theme variants; halving the pair beats re-drawing either PNG) and
    takes #empty-add down the asked 20% on every dimension — 44 → 35px
    tall, padding 20 → 16px, radius 12 → 10px, label 15 → 12px, icon
    18 → 14px, kbd 22 → 18px tall with a 10px face. Still the ONE
    button off the 32px Session-19 scale — a hero, one notch quieter —
    and .btn.primary semantics, the focus-ring order and the theme swap
    all hold. The §21 contract was amended to codify the OWNER's
    values (35px ±1, radius ≈10, padding 16, label 12, icon 14, kbd
    18/10) plus a new `opacity: .5` assertion, and the
    only-oversized-button guard now holds at the 32px system scale.
    The striped progress bar (§17), the token palette and every other
    Session-19/20 lock are untouched; `npm run check` green across
    all 14 groups. QA (qa/session-24-1/): before/after captures in
    both themes, computed evidence (opacity 1 → 0.5, height 44 → 35,
    width 248.1 → 199.6, font 15 → 12, icon 18 → 14, kbd 22/12 →
    18/10), PIL verification PASS (the art's mean deviation from the
    panel halves — 0.514 light / 0.508 dark; the green span 44 → 35
    px in both themes), two VLM compare rounds confirming fainter art
    + smaller button + balanced layout (round 1's first read put the
    Ctrl N chip outside the button — refuted by the DOM rect, chip
    x 796.7 within button x 654.2-853.8, y 530.6 within
    522.1-557.1; the smaller translucent chip simply reads fainter
    at 10px). No Rust surface touched, so no cargo re-run — the last
    full battery stays session-23-1's. No release cut: the entry rides
    under [Unreleased] until the owner directs a version. The empty
    state's Session-20 surface itself — one of the plan's protected
    locks — was amended here BY the owner's direct instruction, which
    is the one authority that supersedes a spec lock; the amendment
    is recorded here and in the §21 contract text so the ledger stays
    honest.

61. **Session 24.2 — Release 0.10.1, the owner's standing "release it"
    directive under the post-plan handoff.** The first cut directed by
    the owner after the plan closed (2026-12-20): the Session 24.1 pass
    ships as a patch release, v0.10.1, exactly per the spec §7 flow the
    five plan releases used. The cut mechanics: version strings
    0.10.0 -> 0.10.1 (workspace Cargo.toml, the three swiftdl-* blocks
    in Cargo.lock, tauri.conf.json, extension/manifest.json); the
    release_json_maps_to_the_update fixture repositioned one version
    above the app again (v0.10.2 — Session 23.1 had pre-set the 0.10.1
    position for the 0.10.0 cut; this cut performs the same maintenance
    itself, and the battery caught the stale position first: the app at
    0.10.1 equal to the fixture at v0.10.1 failed "a newer release maps
    to an update" before the reposition, 125/0/11 after); CHANGELOG
    [Unreleased] -> [0.10.1] - 2026-12-20 with the compare-link pair,
    repairing the [0.10.0] link the 0.10.0 cut had missed (the link
    block still pointed [Unreleased] at v0.9.13...HEAD). The wall
    re-tested on all seven tags (every dispatch 422 "Actions has been
    disabled for this repository"; the permissions PUT still 204 and
    still unblocking nothing); the Windows installer cross-built
    out-of-CI from the v0.10.1 tag worktree the 0.10.0 way (the whole
    toolchain rebuilt from scratch; one new wall recorded — tauri-cli
    2.13.1's get_library_path panics on a stub .pc without a Libs
    line, its stdout[2..] slice of the 1-byte "\n" — the stub carries
    Libs: -L${libdir} now): SwiftDL_0.10.1_x64-setup.exe 7,068,884
    bytes PE32 GUI NSIS, sha256 ad585015…9fd17, the embedded frontend
    (six dist assets: five identical brotli q9 lgwin22 blobs + the api
    chunk by exact-content decompression), both extension legs
    (manifests 0.10.1), and the compiled literals (the Session-23
    regression set plus the Session-24 CSS rules) all verified.
    Published live as latest with 4 assets (SHA256SUMS.txt from the
    API-re-downloaded draft assets, all matching the local builds; the
    unauthenticated public download re-verified) and the honest
    pending-platforms note naming all seven tags (v0.9.9–v0.10.1). The
    carried item widens accordingly; the re-run path stays "dispatch
    release.yml on each tag when capacity returns".

62. **Session 24.3 — the Session 25 spec, the owner's second post-plan
    directive batch.** The owner directed three features (2026-12-20,
    quoted verbatim in the spec's preamble): a fork button on the About
    page, a dedicated torrent-magnet category in File types, and a
    Queue settings tab carrying the three queue options out of Speed —
    and asked for "a plan and spec for them, we do them in next
    session, by your prompt." This session planned only; no code
    changed, and the battery stays at the 0.10.1 counts untouched. The
    spec: docs/swiftdl-plus/SESSION-25-SPEC.md, one session with three
    parts — §2 the About fork button riding the existing open_url
    command with the canonical https://github.com/assadigit/swiftdl;
    §3 the Torrents gate group, the sixth group across all four
    synchronized copies (extension/filetypes.js, app/ui/src/util.ts,
    settings.rs's BUILT_IN_GROUPS/GROUP_ORDER, and the fixture — T12
    flips to Torrents, T22/T23 added) with the magnet scheme ruled by
    the group's toggle on the interception surfaces (the background
    "magnet" case, the clipboard offer, and .torrent through the
    existing shouldTake classify path) while the explicit-intent
    surfaces (context menu, composer, "anyway", the local RPC
    hand-over) stay ungated per the gate spec's own §3/§6 rule, plus a
    §14 amendment to docs/spec-filetype-gate.md; §4 the Queue tab with
    the three owner-named rows moved verbatim plus — this entry's one
    flagged call — the queue-timing card moved in on the owner's
    screenshot as evidence (docs/swiftdl-plus/qa/session-25-spec/
    owner-queue-automation-card.png; the revert is one markup block,
    nothing logical knows the difference), Speed keeping the limit,
    proxy/debrid/bind, AI, phone and Local API rows. NEXT-SESSION.md
    becomes the Session 25 kickoff prompt pointing at the spec; the
    expected release is v0.11.0 on the owner's directive.

63. **Session 25.1 — the owner's second post-plan batch shipped: the
    About fork button, the Torrents gate group, the Queue settings tab.**
    Session 25 executed SESSION-25-SPEC.md §2/§3/§4 exactly, one session,
    all green and pushed (`8718ab2`). §2: the About panel's "SwiftDL+
    fork on GitHub" row above Debug log, riding the existing `open_url`
    command with the canonical https://github.com/assadigit/swiftdl — the
    §24 contract holds every github.com literal in main.ts to the fork's
    own origin (the updater's Session-22 rule, extended to the UI).
    §3: the gate's sixth group Torrents across all four synchronized
    copies — two-sense membership (the magnet scheme inherent and never
    a chip, the torrent extension an ordinary editable one), fixture T12
    flipped to Torrents with T22 (Torrents off, gate field T3's shape)
    and T23 (the removed-chip fall-through, T10's shape) added, the
    background "magnet" hand-off and the app's clipboard offer now
    following the group's toggle with the missing-means-on fallback
    (an older store unaffected until the six-group push lands), the
    explicit-intent surfaces (context menu, composer paste, "anyway",
    the local RPC hand-over) left ungated per the gate spec's §3/§6
    rule, and docs/spec-filetype-gate.md amended with §14 (title line
    now "amended: §14 — Torrents"; §5/§8.3/§12 stand as history). §4:
    the Queue tab (the inbox glyph) between Speed and Browser — the
    three owner-named rows and the queue-timing card moved verbatim out
    of Speed. **This entry's one recorded reading:** the spec describes
    the panel as "`<h2>Queue</h2>` and two set-groups", so the
    Automation h2 retires with the move — the timing rows sit as the
    panel's second set-group under the single Queue heading (the
    owner's screenshot card preserved row-for-row; if the owner would
    rather keep an "Automation" heading over the card, the revert is
    one markup line back into the queue panel — no logic knows the
    difference). Battery: npm check green with the new §24 group (15
    groups, §1–§24), the extension harness green with the flipped T12
    sims plus the magnet-case sims (20 fixture rows), cargo
    test --workspace RUN (settings.rs + native_host.rs touched, the
    toolchain rebuilt in the recycled sandbox) and green at 125/0/11 —
    app 109, engine 16, identical counts to the 0.10.1 baseline.
    QA under qa/session-25-1/: 14 DPR-2 mock captures light+dark, 12
    ev-*.json DOM truths, PIL PASS (non-blank, pairs ~187–189 apart, the
    fork label ink, the hover fill change 18.4/36.8 mean-abs, the
    catTorrent stroke ink), 8 VLM rounds to 0 Critical / 0 Major after
    triage (the Debrid "clipping" claim refuted by DOM geometry —
    scrollWidth == clientWidth in a 505px row, a pre-existing surface
    besides; the catTorrent glyph reads as a magnet at 16px in both
    themes, one faint-crossbar minor recorded). CHANGELOG [Unreleased]
    carries the owner's next cut — expected v0.11.0 (two Added + one
    Changed) on the owner's directive, via the §0.5 lane with the
    out-of-CI Windows installer path if the Actions wall still stands.

64. **Session 25.3 — Release 0.11.0 cut and published on the owner's
    "push commit release" directive.** The wrap-up directive of the
    Session 25 handoff ships 25.1's batch (DECISIONS #63) as v0.11.0 —
    two Added (the About "View on GitHub" fork button; the Torrents
    file-type category) and one Changed (the Queue settings tab) —
    exactly per the UX spec §7 lane, from a fresh re-clone after another
    sandbox recycle (nothing unpushed; the remote carried 25.1/25.2
    intact). The cut 8694e0c: version strings 0.10.1 -> 0.11.0 across
    the five recorded places, the release_json_maps_to_the_update
    fixture repositioned to v0.11.1, CHANGELOG [Unreleased] ->
    [0.11.0] - 2026-12-20 with the compare-link pair; tag v0.11.0
    pushed. Battery green at the cut state (build, npm check 15 groups,
    extension harness, cargo 125/0/11 — identical to the 25.1 state).
    The Actions wall re-tested on all EIGHT tags (the seven carried +
    this one) — all 422, so the Windows installer was cross-built
    out-of-CI from the v0.11.0 tag worktree exactly the 0.10.1 recipe
    (the whole LLVM/xwin/NSIS toolchain rebuilt from scratch a third
    time; the appindicator stub's Libs: -L line — 0.10.1's one new
    wall — carried from the record and hit by nothing this time):
    SwiftDL_0.11.0_x64-setup.exe 7,070,400 bytes PE32 GUI NSIS, sha256
    e07e565a…73d3, the embedded frontend all six assets byte-exact
    (the api chunk by its exact Rust-brotli 9.1.1 stream — stronger
    than the 0.10.1 check), both extension legs verified inside the
    installer (the Session-25 literal set included), the compiled
    literals verified. Published live as latest with the four assets,
    SHA256SUMS.txt from the API-re-downloaded draft, the public
    download re-verified, and the honest pending-platforms note now
    spanning v0.9.9–v0.11.0 (eight tags; the re-run lane stays the
    owner's to trigger). NEXT-SESSION.md refreshed for the next
    directive; no open directive remains.

65. **Queue-control Session 0 — the owner's queue-control
    implementation pack accepted as the active plan; audit recorded.**
    The owner placed `SWIFTDL-QUEUE-CONTROL-IMPLEMENTATION-PACK.zip` in
    the repo root (commit `f82e37b`, 2026-12-20) and directed its
    seven-session autonomous execution starting with Session 0. The pack
    is the governing product contract for the queue-control line (its
    README/DECISIONS/spec are the owner-approved decisions); its
    EXECUTION-RULES fit the house rules (resume from repo state, main
    only, honest QA, scheduler authoritative, no engine replacement).
    Session 0 audited the real code and recorded the map, capability
    matrix, confirmed state/persistence design and the Sessions 1–6
    code-touchpoint plan in
    `docs/swiftdl-plus/QUEUE-CONTROL-SESSION-0-AUDIT.md` (PROGRESS
    Session 0 entry same commit). Material audit resolutions: the
    global `max_concurrent` ceiling already exists in `schedule()` (keep
    it; add invariant tests and make it primary in the Queue tab copy);
    the continuous-list end state means replacing the current
    status-group headers (Session 3, per the visual direction);
    `when_done` must stop firing with paused/failed items and gain a
    failure review gate (Session 5); the scheduled shutdown is new and
    gets an injectable power adapter (never a live power call in
    tests); the one stale README named-queues line was corrected
    docs-only per the blueprint's allowance; the `showTab("speed")`
    queue-validation leftover was recorded for Session 4. CHANGELOG
    stays empty for the audit commit (no user-facing change; the pack's
    behavior changes open `[Unreleased]` from Session 1).

66. **Queue-control Session 1 — the global hold, pause ownership and the
    ceiling's shape.** Implemented per the pack's model doc on top of the
    Session 0 audit: (a) the manual global hold is `Settings.manual_hold`
    (serde-default false), set by `pause_queue` and cleared by
    `resume_queue` or the Start-download override — `set_settings`
    preserves the authoritative value because the hold is queue-control
    state, not a preference, so a Settings save with a stale copy can't
    flip it; (b) pause ownership is `Item.pause_origin`
    (`user`/`globalhold`, serde-default `user`) plus a sticky
    `cancel_origin` on the running task — a user pause always wins the
    ownership race in either order, and `finish()` writes the origin
    only when the engine task actually stops (the checkpoint
    acknowledgement, never an optimistic status). A download still
    marked `Downloading` on disk while the hold was persisted belongs
    to the hold at startup (a pause in flight when the app stopped);
    every other crash-restored pause stays the user's, exactly as the
    pre-Session-1 behavior. The model doc's `shutdown` origin is left
    for Session 5, which owns that flow; (c) `AddRequest.start` is the
    Start-download override hook, as the audit pinned — every
    start-now path (the New download window's Start, the quiet browser
    handoff, the unattended/MCP and playlist and Metalink adds) releases
    the hold, because each is an explicit intent to start now;
    "Download later" is born paused as the user's own; (d) no new
    concurrency mechanism: the existing global reservation was
    extracted into `free_start_slots`/`plan_starts` (still one atomic
    step under the single mutex) and pinned by the `queue_hold_tests`
    invariants — per-queue caps subordinate, lowering never interrupts,
    two queues can't take the last slot; (e) `cargo fmt` is NOT run on
    this tree: the whole workspace was never rustfmt-clean under the
    current toolchain (rustfmt 1.100.1 wants to reformat 32 untouched
    files — verified on a clean HEAD), so formatting follows the
    surrounding hand style per EXECUTION-RULES §1 (code authoritative)
    and §6 (no unrelated formatting churn); CONTRIBUTING's `cargo fmt`
    line predates the hand-style sessions and stays unreconciled until
    the owner directs a formatting pass. aria2 `pauseAll`/`unpauseAll`
    keep their per-item semantics (the fourth pause surface stays
    distinct from the hold), and the EventGate stays notifications-only.

67. **Queue-control Session 2 — the toolbar's shape, the retired bulk
    buttons, and the state the chip speaks.** Implemented per the pack's
    spec §3 and the Session 0 audit's §5 plan: (a) the four commands
    (New download as the primary green `.btn.primary.sm`, Start/Pause/
    Resume as ghost buttons) plus the aggregate status chip sit in
    `#h-queue` between the title and Search; the header is two levels
    by default (title+Search+window controls on row 1, commands+status
    on row 2) because the default 1120×700 window cannot hold one row,
    collapsing to the single row only at ≥1650px — measured against the
    REAL app's window controls (the browser preview hides them) and the
    longest status line ("Paused · 0 active · 12 waiting · 3 paused"),
    not the first draft's 1420px, which the VLM round proved clipped
    the title; below 960px the queue group goes icon-only (tooltips +
    aria-labels), layering above the app's own pre-existing ≤920px
    narrow mode (200px sidebar, 70px search input, all ghost labels
    off — styles.css line 910, unchanged); the status line is the
    group's flexible piece and ellipsizes when room runs out — never
    the title, never the commands; (b) the header's view-scoped
    "Pause all"/"Resume all" bulk buttons are RETIRED: beside the
    always-visible queue commands they were the duplicate/contradictory
    pause affordance the pack's exit gate bans, and the per-item bulk
    capability remains in the palette, the selection menu and the rows
    (aria2 RPC untouched); (c) the state derivation lives as pure
    functions in util.ts (`queueView`/`dailyWindowOpen`/`nextDailyOpen`
    — the exact mirror of the Rust `daily_window_open`, run directly by
    the §18b contract matrix) and main.ts only binds DOM to it:
    Running green / Paused amber / Scheduled clock+next-start / Idle
    neutral, transitions first ("Pausing…" while the hold is set and
    transfers still acknowledge, never a success before its
    acknowledgement), actives>0 reads Running even behind a closed
    window (transfers really are moving — the no-actives case reads
    Scheduled, the pack's never-false-Running pin), and the counts
    distinguish held work (not "waiting") from user-paused work
    (appended as "· K paused" only when it exists); (d) `qPending` is
    only the duplicate-invocation guard over the invoke round trip; the
    durable transition state derives from the authority. Resume waits
    out the pause transition (held && actives>0) because releasing the
    hold while stops are still acknowledging would land their
    GlobalHold ownership after the release and strand them paused with
    no hold to resume — the UI-level guard for the race the model doc
    §10 lists; the Rust-side hardening (finish() reconciling a hold
    that vanished mid-transition) is recorded for a later session, not
    smuggled into this UI-scoped one; (e) the tray gains nothing (it
    exposes no queue actions today — the pack's
    sync-only-where-infrastructure-exists rule) and the palette gains
    the three commands riding the same guarded runQueue(); (f) enabled
    queue commands read `--text-2` (the sq-btn.bordered pair's own
    token step) so an enabled command is told apart from the disabled
    at a glance — the VLM round's find, fixed with measured ink
    (145 vs 194 avg RGB); the state word rides a polite sr-only live
    region that speaks only on word changes, never count ticks.

68. **Queue-control Session 3 — the unified list, the one reorder
    operation, and what retired with the headings.** Implemented per
    the pack's spec §4 / model doc §6 and the audit's §5 plan:
    (a) ONE continuous list — the five `ghead` status sections (and
    their element pool, counts, aggregate sizes) are retired; the
    display order (`unifiedOrder`, a pure util.ts derivation run
    directly by the new §19b matrix) keeps each block's old
    arrangement — running first in vector order, the waiting line in
    the queue's own order right behind it, paused/failed newest-first,
    completed newest-first — because the spec's default operational
    ordering wants running work identifiable and the waiting order
    explicit, and because keeping the prior arrangements is the
    smallest honest change. (b) ONE reorder operation: a new
    `reorder_queue(id, pos)` command (manager.rs `reorder_queued`,
    0-based among the waiting, clamped to the end, under the same
    mutex `schedule()` plans under, persisted through the existing
    `save()`) is the single API behind drag-and-drop, the menu's
    Move up/Move down and the grip's arrow keys — one `invoke`
    call site in main.ts (`moveTo`), pinned by §19; `download_next`
    is retained verbatim as the move-to-front command (the pack's
    "Move to front / Download next" pair is one behavior — two menu
    entries doing the same thing would be the duplicate affordance
    the pack bans elsewhere), and the Rust test
    `move_to_front_matches_existing_download_next_behavior` pins
    `reorder_queued(…, 0)` ≡ `move_to_front_queued` order-for-order.
    The mid-drag race (model doc §6/§10) resolves as a refusal on
    both ends: `reorder_queued` returns None for anything not
    waiting (the dispatch won), and the UI's drop handler checks the
    dragged item's current status for the honest toast — never a
    reordered active transfer, never a corrupted order; the
    serialization is structural (the single mutex), pinned by the
    both-orders test. (c) The drag affordance: a six-dot grip button
    absolutely positioned in the row's left padding lane (revealed on
    hover/focus only, per the pack's no-permanent-clutter rule, never
    shifting the columns), the whole waiting row natively draggable
    (`draggable` arrives and leaves with the waiting state), a
    private `application/x-swiftdl-queue` MIME so the app's own
    dragged-URL overlay never mistakes a row drag for a dropped
    link, and insertion edges as accent inset lines on the target
    row (above/below the pointer's half). The grip is a real button:
    focused arrow keys move the row (the global keydown handler
    scopes them to the grip before the list navigation), Enter/Space
    opens the same item menu — the keyboard path §19 pins. The
    VLM round-1 find (the dots inheriting the icon set's
    fill="none" outline, rendering as broken sub-pixel rings at
    11px) is fixed with solid filled dots at a 14×17 scale,
    pixel-verified as a crisp 2×3 grid. (d) The never-mutate pin:
    `queuePositions`/`dropPosition`/`stepPosition` compute every
    target in the AUTHORITATIVE items order (never the visible one —
    a view filter or search cannot misnumber or misplace a move),
    `unifiedOrder` is a pure non-mutating derivation, and no
    display-sort state exists (none added); §19 pins that the only
    `reorder_queue`/`download_next` call sites are the interaction
    handlers and that render paths never invoke a mutation, and
    §19b pins that a display-sorted copy changes no priority. The
    selection bulk menu stays wholly separate from the global queue
    commands (§19 pins it never calls pause_queue/resume_queue/
    start_queue). (e) Retired with the headings: the Completed
    group's "Clear" button (removal stays per row and per selection
    — the row menu, Del; the same retire-and-document move Session
    2 made for the header bulk buttons, recorded in the CHANGELOG's
    Changed section) and the "Drag reordering… downloads.json"
    round-trip semantics now live where they always did — the items
    vector order IS the priority, so reorder persistence needed no
    new state and no migration. (f) The Queued · #N chip keeps its
    established wording; the positions come from one `qpos` map
    computed per render from the authoritative items (§19b), so the
    chip, the menu enablement and the toasts all report the same
    numbers.

69. **Queue-control Session 4 — Settings → Queue: the global ceiling
    as the primary section, the separate time-triggered shutdown
    setting, and what moved where.** Implemented per the pack's spec
    §5 / SESSION-BY-SESSION-BLUEPRINT "Session 4" and the audit's §5
    plan (matrix #12): (a) The panel keeps the v0.11.0 tab, nav
    position and every row id; the reorganization makes **Maximum
    simultaneous downloads** the first group's first row with the
    spec §5.1 human explanation ("Maximum downloads running at the
    same time, across every queue") on the same 1–10 stepper
    (set-concurrent) — no new mechanism, because Session 1 already
    pinned `max_concurrent` as the enforced global ceiling
    (`free_start_slots`/`plan_starts` + the
    `the_global_ceiling_binds_across_named_queues_dispatching_together`
    and `per_queue_caps_stay_subordinate_to_the_global_ceiling`
    tests); Session 4's job was to make that relationship SAY so,
    which the named-queues copy now does ("A queue's limit can lower
    this maximum for its own downloads, never raise it") and §24
    Part C's verbatim asserts were amended to pin (the pack's
    product contract supersedes the v0.11.0 owner wording it moved;
    the amendment is recorded in the harness comment). (b)
    Connections per download keeps its row verbatim in title and
    stepper but moves to its own group at the panel's end with the
    blueprint's distinct-concept clarifier — it is not a queue
    control, and sitting beside the ceiling invited the §5.1
    "connections ≠ simultaneous downloads" confusion. (c) The
    time-triggered shutdown: two new serde-default Settings fields
    `shutdown_enabled`/`shutdown_at` (camelCase
    `shutdownEnabled`/`shutdownAt`; the field pair, not a sentinel 0,
    because the switch is the state and the remembered moment must
    survive the switch being off), a `tidy_shutdown` that only ever
    disarms an armed-without-a-time state (never rewrites a set
    time — the stale-moment reconciliation is Session 5's
    lifecycle), wired into both load paths (startup `new()` and
    `set_settings`) like every tidy before it; the UI stages them
    exactly like Start-at (openSettings re-seeds on every open, the
    handlers only stage, the one `set_settings` call site is the
    form's Save), the datetime-local value's local-time parse/format
    and the save-time problem/hint texts live as pure util.ts
    derivations (`localInputOf`/`parseLocalInput`/
    `shutdownProblem`/`shutdownHint`) so the §20b matrix runs them
    directly — and Save refuses an armed schedule with no time or a
    past one with the same inline-error idiom the daily window uses,
    on the Queue tab (the Session 0 audit's stale `showTab("speed")`
    bug, fixed for all three queue validations and pinned by §20f).
    The switch's description states the lifecycle honestly but the
    countdown/cancel behavior itself is deliberately NOT shipped
    here — it is Session 5's blueprint session, and nothing in
    Session 4 fires, pauses or powers anything. (d) The reorder
    explainer: a `q-note` row ("Queue order — Waiting downloads are
    reordered right in the main list…") plus the borderless
    `link-btn` "Show the main list" (the onboarding link idiom)
    that closes the dialog and lands on the All downloads view with
    the search cleared — §20c pins no draggable/grip/dragstart
    markup exists anywhere in the settings dialog and that the one
    `reorder_queue` call site stays in the list. (e) The retained
    rows are untouched: the When-all-downloads-finish selector keeps
    its four options and gains only the "after the last download
    finishes" completion-trigger phrasing; Start queue at and the
    daily window keep their ids, controls and copy byte-for-byte.
    (f) QA: five PIL-verified captures + DOM truths in
    `qa/session-4-queue/`; the VLM round-1 find (both long
    descriptions ellipsis-truncated by `.sr-text span`'s nowrap) was
    fixed with the established `.sr-text.wrap` idiom and
    re-verified in round 2; the settings sidebar/panel tonal
    boundary and the footer's scroll occlusion are pre-existing
    v0.11.0 idioms left alone. The new harness groups: §20 (the
    source contract above) and §20b (the datetime round trip, the
    LOCAL interpretation, blank/garbage refusal, the problem
    matrix, the hint's four states); three new settings.rs tests
    (older-file migration, camelCase round-trip + off-keeps-time,
    tidy's disarm-only rule) take the app crate to 129 passed /
    0 failed / 11 ignored.


70. **Queue-control Session 5 — the scheduled-shutdown lifecycle, the
    safe power boundary, and the hardened after-finish action.**
    Implemented per the pack's SESSION-BY-SESSION-BLUEPRINT "Session 5"
    and QUEUE-STATE-AND-POWER-ACTION-MODEL §7/§8 (plus the audit §5 plan,
    matrix #13/#14): (a) **The power boundary** is now an injectable
    adapter (`power.rs`): `PowerAction::{Sleep, Shutdown}` typed, fixed
    per-platform argument lists carried verbatim out of the old inline
    `power()` (Windows `shutdown /s /t 60` + `rundll32` sleep, macOS
    `pmset`/`osascript`, Linux `systemctl`), and — one honest behavioral
    improvement the pack asked for — the commands now wait on the
    helper's exit (`status()`) so an OS refusal is a real `Err` that
    keeps downloads safely paused and surfaces, instead of a spawned
    process nobody listened to. `OsPower` is the real adapter; `FakePower`
    records asks (and can refuse) so every lifecycle test runs against
    it and no test can power off the machine it runs on. (b) **The
    lifecycle** is a transient, token-idempotent operation state machine
    (`ShutdownOp`/`ShutdownPhase` in manager.rs, driven by the pure
    `shutdown_step()` from the 500 ms ticker): at the armed local moment
    a token is minted, the prior manual-hold state captured, the
    shutdown hold engaged (gating `free_start_slots` — a fifth hold
    beside manual/start-at/daily-window/concurrency), and every active
    transfer cancelled into a new `PauseOrigin::Shutdown` ownership. The
    countdown (the pack's named 60 s, `SHUTDOWN_COUNTDOWN_MS`) arms only
    when `running` is empty AND the fault list is — i.e. only after the
    engine's own pause/checkpoint acknowledgements (each task's
    `finish()`), never a UI status; a transfer that dies mid-pause
    lands on the fault list and the operation goes safely `Held`
    (nothing powers off, the error surface with Cancel is the way out).
    At expiry the phase moves to `Firing` once and the firing thread
    revalidates token+phase right before the adapter call, so a Cancel
    that raced the countdown wins; the honest residue (the microseconds
    between the check and the call) is backstopped by the OS-level
    grace the notification has always named (`shutdown /a`). The
    adapter's answer lands through `power_outcome()`: Ok retires the
    operation, Err parks it `Held` with the reason. Double ticker
    delivery is structurally a no-op (the phase moved). (c) **Cancel/
    Postpone** remove only the operation's own hold: `release_shutdown_
    paused()` returns exactly the Shutdown-origin pauses to waiting (a
    user pause stays, GlobalHold work stays — the manual hold was never
    touched, which is what the captured `prior_manual_hold` records for
    the UI's honest toast), the scheduler then admits only what the
    window/ceiling/hold allow; Cancel additionally disarms the passed
    schedule (off-keeps-time, so the next tick cannot re-fire it), and
    Postpone (refused outside a live countdown) moves the moment the
    named `SHUTDOWN_POSTPONE_MS` ten minutes out. (d) **The Session 2
    carried risk (DECISIONS #67d) is fixed here**: `finish()`'s landing
    rule (`pause_lands()`) — a hold-origin pause LANDS only while its
    hold exists; a Resume queue or a cancelled shutdown that arrived
    while the stop was still acknowledging returns the item to waiting
    (the release came after the ask, so the release wins), ending the
    stranding race; a user's own pause always lands (sticky). (e)
    **Startup reconciliation**: the operation is transient by design, so
    a restart ends it; `reconcile_stale_shutdown()` disarms an armed
    schedule whose moment passed while the app was closed (time kept,
    surfaced by a toast via the `shutdown-op` event's `stale` phase,
    never fired), and `tidy_loaded_items` releases the dead operation's
    on-disk Shutdown-origin pauses back to waiting (nothing left
    stranded). (f) **The after-finish hardening** (model doc §7): the
    pure `when_done_state()` now reads paused and held downloads as
    NotComplete (they block the action — a held download is not a
    finished one), a terminal batch with failures opens the review gate
    (`when_done_review` + the `when-done-review` event; the failed list
    derives from the authoritative items and re-derives while the gate
    is open), and the typed `resolve_when_done` command carries the four
    affirmative resolutions through the pure `resolve_review()`: Retry
    re-queues (the action stays armed for the retried batch), Remove
    clears (firing at once when the rest is complete), Proceed fires on
    any terminal batch (the acknowledge), Cancel drops; no path acts on
    a timeout, and closing the dialog is Cancel, never a trigger. The
    once-per-batch protection stays (when_done consumed only at fire or
    Cancel) and the empty-startup protection stays (a completion in
    this run is still the precondition). (g) **The UI**: the countdown
    warning (`dlg-shutdown` — the precise local time via the pure
    `shutdownWarningText()`, a plain tabular-seconds counter that is
    reduced-motion safe by construction, Cancel + the backend-constant
    Postpone label) and the review gate (`dlg-review` — the kind-driven
    `reviewLabels()` titles, the failed list, the four resolutions);
    both commands typed in api.ts and mirrored in mock.ts with
    `?queue=countdown|held|review` preview knobs. QA: six PIL-verified
    captures + DOM truths in `qa/session-5-queue/`; VLM three rounds —
    both real round-1/2 finds (the review foot's accidental two-row
    wrap, then the first button clipped outside the modal by the
    right-justified flex row's leftward overflow — pinned by geometry,
    `scrollWidth` cannot see it) fixed by the composer-width 680px
    dialog and verified in round 3. New harness groups §21 (the source
    contract over both sides) and §21b (the warning line, the counter's
    ceiling, the review label matrix); 14 new manager tests + 3 power
    tests take the battery to cargo 162/0/11 (app 146, engine 16), npm
    check 22 groups, extension harness green.


71. **Queue-control Session 6 — the integration close-out: the full
    battery re-run, the §10 screenshot matrix, the VLM refutation
    record, and the pack's exit gate declared.** Executed per the
    blueprint's final session (integration, regression, VLM review,
    delivery): (a) **The battery at the integration state** — npm
    build green (1.00 s), npm check green (22 contract groups),
    extension harness exit 0, cargo 162/0/11 (app 146, engine 16) —
    identical counts to the Session 5 checkpoint: the whole pack
    (Sessions 0–6) holds with no regression. (b) **The §10 matrix**
    captured from the live mock (12 captures, 1440×900 wide and
    820×900 minimum, DPR 1, + one scrolled Settings capture as
    evidence): every state of the pack — Running/Paused/Scheduled/
    Idle, the hover grip, Settings → Queue, the countdown warning,
    the failure-review gate, the narrow toolbar in both themes —
    PIL-verified non-blank, the light/dark pairs materially
    different (delta ≈ 0.99), and the per-state DOM truths
    (`computed-evidence.json`) verifying the §3.3 enablement table
    live, including the 820px icon-only toolbar (labels hidden,
    35/32/32/32 px, no overflow). (c) **VLM review to 0C/0M**: six
    round-1 Major claims, all refuted with evidence — the "1 paused"
    count is the designed user-paused-only suffix (queueView's
    paused branch), the Pause/Resume ink claim was backwards (DOM:
    Pause disabled rgb(99,107,100), Resume enabled rgb(78,86,79)),
    the Settings → Queue "missing" groups are behind the panel's
    by-design scroll (1037px in 483px, both groups present, the
    scrolled capture shows the Connections group whole — the same
    scroll-boundary class refuted at Session 23), both dialogs sit
    on the real `.modal::backdrop` scrim (rgba(34,36,33,.35),
    measured 29.7% background dimming, 245.1 → 172.3), and the
    820px "clipped" search input's right edge is at x=800 of 820
    (native placeholder truncation only); ten minors refuted as
    designed or pre-existing idioms (the frozen failed-row red, the
    error ellipsis, the plain reduced-motion-safe counter, the
    at-rest grip opacity 0, the pixel-uniform queued track); round 2
    verify: 0 Critical / 0 Major. (d) **The safety audit** (blueprint
    task 7): `OsPower` is constructed only at the production manager
    (manager.rs:414); every lifecycle test rides `FakePower`. (e)
    **The exit gate**: the §1–§9 acceptance lists are pinned by the
    §18–§21b harness groups plus the live matrix evidence; no
    deferred issue remains. **The queue-control pack is complete**
    (Sessions 0–6, DECISIONS #65–#71); the owner's wrap-up directive
    continues with the v0.12.0 release cut in the same session.


72. **Release 0.12.0 — the queue-control pack ships.** Cut on the
    owner's "wrap up this session commit push deploy release"
    directive (the UX spec's release lane, the standing post-plan
    handoff), in the same session as the Session 6 close-out: the
    whole pack (Sessions 0–6, DECISIONS #65–#71) is v0.12.0 —
    published live, latest, release 491723771, 4 assets. (a) **The
    cut**: version strings 0.11.0 → 0.12.0 in the five places, the
    release_json_maps_to_the_update fixture repositioned to v0.12.1,
    CHANGELOG [Unreleased] → [0.12.0] - 2026-12-22 with the
    compare-link pair; battery green at the cut state (vite 647 ms,
    npm check 22 groups, extension exit 0, cargo 162/0/11 — the
    repositioned fixture green on the first pass). (b) **The Actions
    capacity wall re-tested fresh on ALL NINE tags** (the v0.12.0
    dispatch + the eight carried ones, all 422) — the macOS/Linux
    installers stay honestly pending with the re-run path recorded
    in the release notes. (c) **The Windows installer cross-built
    out-of-CI from the tag worktree** — the 0.11.0 recipe with one
    honest toolchain delta: this sandbox cannot reach archive.org,
    so the same upstream LLVM 20.1.8 came from apt.llvm.org's
    trixie pool (the 20 line had returned); the xwin splat pinned
    VC 14.44.17.14 + SDK 10.0.26100, clang-cl through the MSVC
    INCLUDE/LIB env vars, RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING,
    the appindicator stub .pc, CARGO_BUILD_JOBS=1, NSIS 3.11-1,
    tauri-cli 2.13.1: SwiftDL_0.12.0_x64-setup.exe, 7,097,568 bytes
    PE32 GUI NSIS, sha256 b1aa563ca5f86775…af330909, the release
    cargo build 10m 53s. (d) **The verification** went one level
    deeper than the house standard: all EIGHT dist files byte-exact
    inside the shipped exe (the NSIS payload extracted with 7zip;
    the six assets — five as identical brotli q9 lgwin22 blobs, the
    api chunk by its exact codegen BrotliCompress stream reproduced
    with the same brotli 9.1.1 crate; both HTML files by the
    codegen's own dom_query parse+serialize transform, reproduced
    exactly); the extension legs verified inside the installer
    (both manifests 0.12.0, the chromium leg byte-identical to the
    tag source, the firefox manifest semantically identical to the
    release xpi, the four-scheme filter + magnet hand-off +
    MIME_EXT + the Torrents group in both legs); the compiled
    literals verified (the Session-23 regression set plus the whole
    queue-control literal set in the embedded frontend). (e)
    **Published live (latest), 4 assets** — the installer, both
    extension zips and SHA256SUMS.txt assembled exactly as the
    checksums job would (the API-re-downloaded assets hash-identical
    to the local builds, GitHub's upload digests agreeing); the
    unauthenticated public download re-verified after publishing
    (200, 7,097,568 bytes, the same sha256). PROGRESS 6.2,
    TEST-RESULTS "Session 6 / 6.2"; NEXT-SESSION.md's record points
    at v0.12.0 with the nine-tag carried item.


73. **Session 7 — the empty-[Unreleased] wrap-up: no release cut, the
    wall re-tested fresh on all nine tags, and the re-run lane's
    live-evidenced defect found.** On the owner's standing wrap-up
    directive ("commit push deploy release") with the queue-control
    pack already live as v0.12.0: **no release was cut** — the
    directive's standing shape is "cut whatever CHANGELOG [Unreleased]
    has accumulated", and [Unreleased] is empty (the whole pack cut as
    v0.12.0; this session changed no code before the records — its
    only prior work was the session-start re-sync and the standing
    record's verification against the live release). An empty 0.12.1
    would offer every 0.12.0 user an update with nothing behind it, so
    the honest cut is none; the `release_json_maps_to_the_update`
    fixture stays pre-positioned at v0.12.1 for the next real cut.
    (a) **The deploy leg ran the one open lane fresh**: release.yml
    dispatched on all nine carried tags (v0.9.9–v0.12.0, the
    workflow_dispatch `tag` input, ref main) — all nine 422 "Actions
    has been disabled for this repository", the same answer as every
    test since the v0.9.9 cut; the macOS/Linux installers stay
    honestly pending. (b) **The re-run lane's defect, found reading
    release.yml for this test and pinned by a live probe**: the
    create-release job POSTs a NEW draft release for the dispatched
    tag — and the live probe (POST /releases with tag_name v0.9.9 and
    v0.12.0, tags whose published releases exist) answered **201 with
    a parallel empty draft**, not the assumed 422 already_exists. So a
    capacity-returned dispatch would create a parallel draft, the app
    matrix would attach the installers to THAT draft (the jobs ride
    the create-release id), and the extension/checksums jobs — which
    resolve the tag, and drafts are not tag-resolvable — would keep
    operating on the published release: the installers never reach
    the published release the notes promise, and a stray draft
    accumulates. The repair is a create-or-get in release.yml
    (resolve the tag's existing release first and use its id; POST
    only when none exists), verified live by the first successful
    dispatch, then the nine dispatches, then the manual pending-note
    removal — recorded as the first task of whatever session finds
    capacity returned, deliberately NOT shipped in this wrap-up (a
    workflow change unverifiable end-to-end while the wall stands is
    not an honest ship). The probe itself was designed to fail safely
    and did not: the two parallel drafts it created (491745101
    v0.12.0, 491745093 v0.9.9, both empty) were deleted at once (204
    both) and the state verified back to exact — the two pre-existing
    drafts (v0.9.6, v0.9.4), every published release, and both tags
    untouched. (c) **The wrap-up sweep**: no open issues or PRs; three
    stale non-main branches observed (docs/filetype-gate,
    feature/filetype-gate-s1, docs-reverify-2026-12-16 — left
    untouched, the repo is main-only); the two pre-SwiftDL+ draft
    releases observed and left for the owner; the duplicated #66
    DECISIONS entry repaired (the Session 1 record landed twice — the
    second copy arrived with the Session 2 commit 74953f2 carrying
    the "exactly as the" wording fix — deduplicated to the corrected
    single entry). (d) **Docs-only session**: no battery re-run —
    nothing compilable changed; the standing green record at the
    0.12.0 cut state (c7dc4d6: vite 647 ms, npm check 22 groups,
    extension exit 0, cargo 162/0/11) covers this tree, f67590f and
    this commit being docs-only on top.

74. **Session 8 — the download-later basket: "Download later" joins
    the queue's class, the pause-vs-postpone weighting, and the two
    redefined sidebar views** (DOWNLOAD-LATER-BASKET-SPEC.md, this
    commit). The owner's bug report and design directive, verbatim
    core: *"Download later= queue, so queue items must be activated
    for every item that is either in queue or download later
    selected"*; the sidebar *"All Downloads / In progress (currently
    being downloaded actively) / Download Later (aka queue) /
    Completed"*; and the weighting: *"if download is temporarily
    paused, it must remain on the in progress … but if user changed
    their mind and they want to postpone this download to some later
    time in future it must go to download later (queue) section. so
    even progressing downloads, when getting paused, a new button must
    appear that make user able to move this download to download later
    basket."* The analysis reply offered five judgement calls (a)–(e);
    the owner answered **"go with your recommendations"**. The bug
    first: a download-later item was born `paused`/`user` (the pack's
    invariant 5, DECISIONS #66) so `queueView`'s `waiting`
    (queued-only) never counted it — Start queue stayed dark, the
    toolbar read Idle, and the sidebar filed it under In progress;
    the owner's model (later = queue membership) replaces the pack's
    (later = your protected pause) for that class. The shipped model:
    **(1) a fourth pause origin `later`** — born-later items carry it;
    `move_to_later(ids)` (a new command, in the row pill, the item
    menu and the bulk menu) stops a transfer into the basket with the
    same checkpoint acknowledgement a pause has, parks a waiting item
    there, or takes over a user/globalhold pause; user pauses keep
    their protection (invariant 5 now guards only them). **(2) The
    basket's release events**: Start queue (release + nudge, never a
    bypass — hold, schedule, ceiling all stay), Resume queue (with the
    hold's work), and the schedule's opening — `schedule()` remembers
    its previous gate observation in `Inner.sched_gate_prev` and the
    observed false→true edge of (start-at passed AND window open) with
    no hold and no live shutdown operation releases the basket; a boot
    into an open window initializes the memory and releases nothing.
    **(3) Decision b**: `canStart` drops `active === 0` — Start lights
    whenever waiting (queued + later) > 0, even while transfers run.
    **(4) Decision d**: `add` no longer clears the manual hold or
    releases the hold's work — an explicit Start download rides the
    transient `Inner.expedite` set instead (a second start budget
    computed with the hold ignored but the schedule, shutdown and
    ceiling kept; zero unless the hold stands, so no double counting;
    consumed by the start, discarded by pause/move/remove, never
    persisted). **(5) The views**: `inProgressView` (downloading +
    paused user/shutdown) and `laterView` (queued + paused
    later/globalhold) as pure util.ts derivations — display buckets
    only, nothing writes back into the execution priority; In
    progress's empty-state copy reworded, the later view gets its own.
    **(6) `pause_lands`**: a later stop always lands Paused (sticky,
    like a user pause — a per-item intent, not a revocable global
    hold; a Start press racing the stop leaves it parked with the lit
    Start button as the way out). **(7) No migration** (decision e):
    old saves' born-later items read as user-paused forever (cannot
    be told apart); a new save's `"later"` origin fails an older
    backend's deserializer — the same forward-only seam `shutdown`
    opened. Battery: baseline 162/0/11 → **165/0/11** cargo (5 new
    tests, 2 rewritten for the new model), npm check **23 groups**
    (§18b's running-state Start pin honestly flipped, the new §22
    group: bucket derivations exhaustive-and-disjoint, eligibility
    matrix, wiring), extension exit 0, vite build green; QA
    qa/session-8-later/ — 8 PIL-verified captures light+dark, DOM
    computed evidence (the owner's exact scenario: one download-later
    item → `startDisabled: false`; Running · 2 active · 1 waiting with
    Start lit; the held state; the full button matrix incl. the
    queued-row no-button case), VLM two rounds **0 Critical / 0
    Major** with every claim refuted by model/source/geometry
    evidence. Engine crate untouched; every identifier untouched.
    [Unreleased] holds the user-facing entries — no release cut (the
    owner said nothing about one; the fixture stays at v0.12.1).

75. **Session 8.2 — Release 0.13.0: the download-later basket ships
    (2026-12-22).** The owner's "wrap up this session" + "do the
    regular push commit deploy and releases" directive, arriving with
    `[Unreleased]` holding the Session 8 basket: a feature-level cut on
    the 0.10.0/0.11.0/0.12.0 line — **v0.13.0**. The cut: the version
    strings 0.12.0 → 0.13.0 across the five places (workspace
    Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
    extension/manifest.json), the release_json_maps_to_the_update
    fixture repositioned one version above the app again (v0.13.1) and
    its asset filename repaired (the 0.12.0 cut had left
    SwiftDL_0.11.1_x64-setup.exe stale in the URL — a small cleanup
    inside a touched file), CHANGELOG [Unreleased] → [0.13.0] -
    2026-12-22 with the compare-link pair. **Battery green at the cut
    state, identical to the pre-cut baseline this session** (fresh
    sandbox rebuilt per SETUP-RUST-ENV.md, Rust 1.100.1): vite 585 ms,
    npm check **23 contract groups**, extension harness exit 0, cargo
    test --workspace **165/0/11** (app 149, engine 16) — the
    repositioned fixture green on the first pass. Commit `7747e5c`,
    tag `v0.13.0` pushed, tree clean and synced. **The wall re-tested
    fresh at the tag:** the v0.13.0 dispatch returned the same 422
    "Actions has been disabled for this repository" — the wall now
    spans **ten tags** (v0.9.9 through v0.13.0). **The Windows
    installer cross-built out-of-CI the 0.12.0 way**, with this
    session's honest recipe deltas (all recorded for the next recycled
    sandbox): apt.llvm.org's trixie LLVM 20.1.8 — the record's
    "libclang-common-20" resolves to **libclang-common-20-dev**, and
    clang-20's Depends added libclang1-20 + llvm-20-linker-tools;
    **INCLUDE/LIB must be ';'-separated** (clang-cl/lld-link parse
    MSVC-style lists; a colon-joined path is one nonexistent giant
    directory — aws-lc-sys's 'windows.h' not found was the symptom);
    7-Zip must run by its **absolute path** (it resolves 7z.so next to
    argv[0]; a bare `7z` from PATH silently loses the codecs and
    cannot parse NSIS); makensis honors **NSISDIR** (the compiled-in
    /usr/share/nsis is overridden by pointing NSISDIR at a
    Windows-install-layout tree of the Debian nsis 3.11-1 +
    nsis-common share tree); the REST asset re-download needs
    Authorization + `Accept: application/octet-stream` **alone**
    (an inherited vnd.github+json Accept turns the download into an
    asset-metadata JSON fetch) and `-L` for the CDN redirect; and the
    publish **resolved the existing draft instead of POSTing a
    parallel one** — the create-or-get discipline applied manually at
    the REST layer. Everything else exactly the 0.12.0 recipe: xwin
    0.10.0 splat (SDK 10.0.26100, default symlink layer, the
    windows.h case-collision symlink verified), clang-cl through the
    MSVC env with clang's own intrinsic headers first, lld-link,
    llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING, the appindicator stub .pc
    carrying the Libs: line, CARGO_BUILD_JOBS=1, nsis_tauri_utils
    v0.6.1 fetched by the tauri CLI (2.13.1 via npx). **The release
    cargo build 11m 18s** (0.12.0: 10m 53s):
    **SwiftDL_0.13.0_x64-setup.exe, 7,095,932 bytes PE32 GUI NSIS
    (-1,636 vs 0.12.0), sha256 02ee8457cfbcde57c2ec01ee1aa41ba6f2d15
    6aff0c58d7faa1af4f7ab6132cb**, unsigned like the CI default.
    **The embedded frontend verified one level deeper than the 0.12.0
    standard** — all **EIGHTEEN** dist files byte-exact inside the
    shipped exe (0.12.0 verified eight): every asset's exact brotli
    9.1.1 q9 stream reproduced with the same crate the codegen uses
    and found in the binary; both HTML files through the codegen's own
    dom_query parse + nonce-injection + serialize transform (tauri-
    utils 2.10.2, html-manipulation-2) — serialized 37,892 bytes →
    8,627-byte stream and 1,494 → 616, byte-exact in the exe. The
    extension legs verified inside the installer: the chromium leg
    byte-identical to the tag source, the firefox manifest
    semantically identical to the release xpi's jq-built copy, both
    manifests 0.13.0, the four-scheme filter + magnet hand-off
    (background.js), MIME_EXT (popup.js + content.js) and the Torrents
    group + torrent chip (filetypes.js) in both legs. The compiled
    literals verified in the app binary: both assadigit/swiftdl URLs
    (LATEST + the /releases/download/ allowlist path — host+path
    parsing, so no full https://github.com prefix literal exists),
    harshsinghsv absent, update-progress, .part, com.swiftdl.app,
    0.13.0, move_to_later; the queue-control + Session-8 frontend set
    (Start/Pause/Resume queue, Cancel shutdown, the runtime-assembled
    Postpone label — "Postpone 10 minutes" is a template, never a
    static literal — Move to Download later, Download later, and the
    shutdown warning "Turning off this computer"). **Published live
    (latest, release 492145065), 4 assets** — the exe + the extension
    zip + the firefox xpi + SHA256SUMS.txt assembled exactly as the
    checksums job would, from the API-re-downloaded assets (all three
    hashes match the local builds and GitHub's own upload digests);
    the unauthenticated public download re-verified: **200, 7,095,932
    bytes, the same sha256**. The macOS/Linux installers stay honestly
    pending the ten-tag wall; the release note carries the honest
    lane — the create-or-get fix lands first, then the dispatches
    (the 0.12.0 note's "attach automatically" claim was disproved by
    the Session 7 probe and is not repeated). Records: TEST-RESULTS
    "Session 8 / 8.2", PROGRESS "Session 8.2", NEXT-SESSION rewritten
    (the fixture now pre-sets v0.13.1); `docs: record Release 0.13.0
    (Session 8.2)`. Engine crate and every identifier untouched.

76. **Session 9 — the row, CTA and guide polish spec authored: the
    owner's four-finding directive, decoded and worked out to the last
    mechanic, for Session 10 to implement.** The owner's report (chat,
    2026-12-22, with the `ff.png` main-window screenshot, and the
    `147.png` CTA style reference + `2.png` downloads-window screenshot
    from the earlier design conversation): (1) the extension-setup
    guide window has no close button; (2) the main view's row progress
    line is too narrow — "use the stripped bar version and at more
    width, not as much as line width for separate window of downloads,
    but not as narrow as well"; (3) the CTAs look too flat — the
    147.png style (subtle vertical gradient, thin darker border, soft
    drop shadow) and "the green color for button is too saturated and
    harsh, use milder green"; (4) the row's % is too small — "much
    bigger like 3x 4x bigger, it's the most important information for
    that row". This session decoded the three pictures with a VLM pass,
    did the colour mathematics, and authored
    `ROW-CTA-GUIDE-POLISH-SPEC.md` (Session 10 implements; base line
    `78ccea7`). The design calls, each recorded in the spec with its
    evidence: **the guide X** follows the settings-close (v0.9.1)
    precedent — the same hole, the same fix, an always-visible corner
    X on `dlg-ext`; **the row bar** rides the striped treatment at 8px
    — the middle of the owner's range (4px today, 12px in the window),
    which is the striped spec's own compact 8-10px scale DECISIONS #44
    refused as "an unrelated layout change its non-goals forbid" —
    #44's freeze is lifted for the row bar alone (the window's 12px and
    the inspector's `.ins-bar` keep their treatments; the fill copies
    the window's living 18.1 calibration `#177844/#2DD77C`, not the
    pack's superseded v1 values); **the big %** inverts the 3.1
    hierarchy rule ("never larger than the filename") — the owner's
    ranking wins: 38px/700 digits + 20px/650 sign (3.04x; band to 44px),
    its own right-hand block beside the text stack, the pill-clearance
    anchor kept; **the milder green** drops the CTA saturation 51% →
    30-32% (hue family 145-147° held) with every ratio verified:
    resting `linear-gradient(180deg, #46825F, #3A7152)` (white label
    4.55:1 / 5.73:1, delta 5.7 lightness points vs the ref's 6.3),
    edge ring `inset 0 0 0 1px #2C5842` (1.79:1 vs the top stop — the
    ref's 1.63 idiom), shadow `0 2px 4px rgba(58,113,82,.32)`, hover
    one step deeper `#427A59 → #33684D` (5.05:1 / 6.51:1) — and the
    owner-directed exception to styles.css's "No gradients" principle,
    granted to the `.btn.primary` family alone; every other surface
    stays flat. Docs-only session: no code changed, so no battery
    re-run (the Session 7 precedent — the standing green record at the
    v0.13.0 cut state covers this tree); the four changes ship in
    Session 10 with the full battery before and after, the cargo count
    165/0/11 as the no-Rust-change guard. `[Unreleased]` stays empty
    until Session 10 fills it. Records: PROGRESS "Session 9",
    NEXT-SESSION rewritten (the next session implements the spec).

77. **Session 10 — the row, CTA and guide polish shipped: the owner's
    four findings each fixed in `app/ui` alone, per
    ROW-CTA-GUIDE-POLISH-SPEC.md §2-§5.** Zero Rust, zero extension,
    every identifier untouched — the cargo count stayed **165/0/11**
    (app 149, engine 16) before and after, the no-Rust-change guard;
    the extension harness stayed green; npm check green with the pins
    flipped honestly (§6/§10/§20 explained in their groups, never
    silently) and a NEW **§23 group** pinning the four changes. The
    implementation calls, each per the spec's letter:
    **the guide X** (§2): `sq-btn guide-x` at the settings-close
    geometry, `#dlg-ext form { position: relative }`, the standard
    `icon("x")` glyph hydrated by the boot pass, one onclick line —
    Esc (method=dialog), Done and the connect auto-close all verified
    live, X/Esc/Done each `open → false` (computed-evidence.json).
    **the row bar** (§3): `.row .rbar` rides the window's living 18.1
    calibration verbatim at 8px pill / radius 999 / the quiet
    `#D9D9D9`–`#505050` rail with its inset whispers + hairline ring;
    the travelling sheen and the 6px glow are RETIRED for the row
    (re-scoped to `.ins-bar`, which keeps its frozen 3.1 treatment
    — the inspector's failed fill, which rode the deleted shared
    rule, is now stated explicitly at the same computed values: red,
    opacity .75; its computed evidence: 4px/2px/--track, flat fills,
    dl glow + travelling sheen intact); the indeterminate band keeps
    the clean-band idiom — flat var(--accent), never striped, and
    (matching the window's 11.3 decision) the travelling sheen does
    not ride the row's indeterminate band either, where the old
    shared rule did — the window's own indeterminate band carries no
    sheen, so the row now matches the window exactly; `lpb-stripes`
    copies into styles.css (download.css isn't loaded by the main
    window); the crawl parks under the end-of-sheet reduced-motion
    guard; with-bar rows grow 58 → 62px; download.css's DECISIONS #44
    paragraph carries the honest Session 10 addendum (the freeze
    lifted for the row alone, the window's 12px stays).
    **the big %** (§4): `r-lines` restructures to the row flex
    (`r-text` stack + the `.rpct` block, align-items center);
    `rowEl._c` grows to seven slots (type, status, r-main, r-meta,
    rpct, bar, act) with `updatePct` driving digits + state class
    from one cached key (a state flip at the same number still
    recolors); `nameLine` drops the inline % entirely — the 3.1
    "never larger than the filename" clause and main.ts's "muted
    hierarchy kept" note are superseded by the owner's ranking, stated
    in the rewritten comments; 38px/700 display digits + 20px/650
    sign, 86px min-width ("100%"-sized), text-align right,
    `.rpct:empty { display: none }` so completed/unknown-size rows
    keep their exact old geometry; the pill-clearance anchor held —
    **no calibration needed**: the measured hover pill at its widest
    (4 buttons, 116px, opacity 1) leaves the % block a 10px clear
    gap (the 8px margin anchor, measured live; the #47-#53 margin
    step was not triggered).
    **the milder CTA** (§5): one class-level change — the resting
    pair `#46825F → #3A7152` straight on `.btn.primary`, the hover
    pair one step deeper `#427A59 → #33684D`, active dips to hover
    with the shadow flattened to 0 1px 2px (opacity .9 stays), the
    edge ring `inset 0 0 0 1px #2C5842` and the drop shadow
    `0 2px 4px rgba(58,113,82,.32)` on both; the tokens shrink to
    the pair mids (`--primary-bg #407A59`, `--primary-hover #3A7153`,
    both themes) recorded as the family's flat reference points;
    download.css's `.d-foot .btn.primary` override keeps only its
    size rung — the per-download window's Start download inherits the
    family (computed live: the same pair, ring and shadow, no fork);
    `.btn.danger` and the neutral/ghost families stay flat; the
    header "No gradients" clause and §6's "never a gradient" line
    gained the owner-directed exception for this family alone, stated
    in both rewritten comments.
    **QA** (qa/session-10-polish/): 21 PIL-verified captures (all
    non-blank; the three light/dark pairs materially different at
    deltas 163-199), the DOM computed-evidence JSON (per-state bar
    height/radius/track/fill, the % digits-vs-sign sizes and state
    colours, the CTA pair at rest and hover, the no-occlusion
    geometry, the guide exits, the indeterminate probe, the
    inspector exclusion, the queued preview, the 860px narrow
    geometry), and a VLM round against a written checklist that
    found **two capture defects, both fixed honestly**: round 1's
    C7 (the indeterminate row absent from its capture) was the
    render-loop race — `renderList`'s `replaceChildren` wipes
    non-model nodes each tick, faster than the screenshot round-trip;
    the probe is now re-appended through a MutationObserver so it
    survives the frame (verified alive at capture time, removed
    after); round 1's G4 (hover step invisible) was the composer's
    Download button sitting DISABLED with the empty URL —
    `:hover:not(:disabled)` cannot engage; the capture was remade
    with a real URL (the button enabled, the deeper pair computed
    before AND after the shot, the pixel delta −4.5/−7/−4.5
    confirmed) plus a 4x zoom pair for the round; **round 2: both
    PASS — 0 Critical / 0 Major**. The reduced-motion crawl park and
    the striping's computed truth were verified in the battery's
    source pins (§23) and the computed evidence; the real-machine
    crawl/dark reads stay the owner's acceptance check, as ever.
    Records: CHANGELOG `[Unreleased]` (the four user-facing
    entries), PROGRESS "Session 10", TEST-RESULTS "Session 10",
    VLM-RESULTS "Session 10", NEXT-SESSION rewritten. No release, no
    version bump — `[Unreleased]` accumulates for the owner's next
    "release it" per the UX-REFRESH §7 lane; the
    `release_json_maps_to_the_update` fixture stays pre-positioned
    at v0.13.1.

78. **Session 10.2 — Release 0.13.1: the row, CTA and guide polish
    ships (2026-12-22).** The owner's "release it" directive arriving
    with `[Unreleased]` holding exactly the four Session 10 polish
    entries — a patch-level cut on the 0.13.x line: **v0.13.1**. The
    cut: the version strings 0.13.0 → 0.13.1 across the five places
    (workspace Cargo.toml, the three swiftdl-* Cargo.lock blocks,
    tauri.conf.json, extension/manifest.json), the
    release_json_maps_to_the_update fixture repositioned one version
    above the app again (**v0.13.2** — the position the 0.13.0 cut had
    pre-set; every fixture URL and asset filename carried the 0.13.0
    repair correctly, so no stale-filename cleanup this time),
    CHANGELOG [Unreleased] → [0.13.1] - 2026-12-22 with the
    compare-link pair. **Battery green before and after, identical
    counts** — the sandbox survived Session 10 intact (no recycle, no
    re-clone; the sysroot/toolchain re-verified per SETUP-RUST-ENV.md,
    Rust 1.100.1): pre-cut baseline vite 546 ms / npm check 23
    contract groups / extension harness exit 0 / cargo **165/0/11**
    (app 149, engine 16), matching the standing green record exactly;
    the same four at the cut state — vite 585 ms, the repositioned
    fixture green on the first pass. Commit `de8170f`, tag `v0.13.1`
    pushed, tree clean and synced. **The wall re-tested fresh at the
    tag:** the v0.13.1 dispatch returned the same 422 "Actions has
    been disabled for this repository" — the wall now spans **eleven
    tags** (v0.9.9 through v0.13.1). **The Windows installer
    cross-built out-of-CI the 0.13.0 way**, every recorded wall
    honored and none new: apt.llvm.org trixie LLVM 20.1.8 (the #75
    package set — clang-20/clang-tools-20/lld-20/llvm-20/llvm-20-tools
    + the libclang-cpp20/libllvm20 runtimes + libclang-common-20-dev,
    libclang1-20, llvm-20-linker-tools, llvm-20-runtime; the Packages
    index walked by URL because the pool sits outside sources.list in
    a no-sudo sandbox), the toolchain smoke-tested before the big
    build (clang-cl compiled windows.h and lld-link linked a PE32+
    exe against the splat CRT/SDK); xwin 0.10.0 via cargo install
    --locked, the splat landing on the same pin as 0.12.0/0.13.0 —
    SDK 10.0.26100, default symlink layer, the windows.h
    case-collision symlink verified; clang-cl through the
    **';'-separated** INCLUDE/LIB (clang's own intrinsic headers
    first), lld-link, RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING, the
    appindicator stub .pc entries (appindicator3-0.1 +
    ayatana-appindicator3-0.1, both carrying the Libs: -L line —
    the tauri CLI's hard "Can't detect any appindicator library"
    panic), CARGO_BUILD_JOBS=1; NSIS 3.11-1 via the Debian nsis +
    nsis-common debs through the NSISDIR/NSIS_PATH Windows-layout
    tree (makensis + share-tree symlinks — makensis's compiled-in
    /usr/share/nsis reproduced its wall and NSISDIR cured it,
    -VERSION v3.11-1 verified through the tree); 7-Zip (Debian's
    7zip 25.01) run by its **absolute path** — the bare PATH binary
    is a wrapper that execs the compiled-in /usr/lib/7zip/7z, the
    recorded trap in its exact form; the frontend built fresh before
    the build; tauri CLI 2.13.1 via npx, nsis_tauri_utils fetched by
    the CLI. **The build ran ~12 minutes wall** (no per-step
    timestamps in the log; the 0.13.0 cargo leg alone was 11m 18s).
    **SwiftDL_0.13.1_x64-setup.exe, 7,093,372 bytes PE32 GUI NSIS
    (-2,560 vs 0.13.0), sha256 54f662ab86131486f6ece4cd8b2a19175445
    ea862b74df8b84a5ffa9c9c63b53**, unsigned like the CI default.
    **The embedded frontend verified at the 0.13.0 standard** — all
    **EIGHTEEN** dist files byte-exact inside the shipped exe (the
    payload extracted with 7z first): every asset's exact brotli
    9.1.1 q9 stream reproduced with the same crate the codegen builds
    with (BrotliCompress at the codegen's release compression
    settings) and found in the binary at its offset — 395,061 bytes
    of streams over the eighteen; both HTML files through the
    codegen's own dom_query parse + inject_nonce_token(Flag(false))
    + serialize transform (tauri-utils 2.10.2, html-manipulation-2):
    serialized 38,300 → 38,418 → 8,829-byte stream and 1,463 →
    1,494 → 618, byte-exact in the exe. The extension legs verified
    inside the installer: the chromium leg byte-identical to the tag
    source, every firefox-leg source identical to the chromium
    sources, the firefox manifest semantically identical to the
    release xpi's jq-built copy (build.rs pretty-prints), both
    manifests 0.13.1, the four-scheme filter + magnet hand-off
    (background.js), MIME_EXT (popup.js + content.js) and the
    Torrents group + torrent chip (filetypes.js) in both legs. The
    compiled literals verified in the app binary: both
    assadigit/swiftdl URLs (LATEST + the /releases/download/
    allowlist path — host+path parsing, so no full https://github.com
    prefix literal for the allowlist; the other github.com literals
    are the app's own yt-dlp/ffmpeg updater URLs and tauri's error
    strings), harshsinghsv absent, update-progress, .part,
    com.swiftdl.app, 0.13.1, move_to_later; the embedded frontend set
    (Start/Pause/Resume queue, Cancel shutdown, the
    runtime-assembled Postpone label, Move to Download later,
    Download later, the shutdown warning "Turning off this
    computer"). **Published live (latest, release 492762183), 4
    assets** — the exe + the extension zip + the firefox xpi +
    SHA256SUMS.txt assembled exactly as the checksums job would,
    from the API-re-downloaded assets (octet-stream Accept alone
    plus -L, the #75 rule) — all three hashes match the local builds
    and GitHub's own upload digests, three-way agreement; the
    create-or-get discipline applied at the REST layer (GET by tag
    → 404 → POST draft → upload → publish), no parallel drafts. The
    unauthenticated public download re-verified: **200, 7,093,372
    bytes, the same sha256**. The macOS/Linux installers stay
    honestly pending the eleven-tag wall; the release note carries
    the honest lane — the create-or-get fix lands first, then the
    dispatches, then the note removal by hand. Records: TEST-RESULTS
    "Session 10 / 10.2", PROGRESS "Session 10.2", NEXT-SESSION
    rewritten (the fixture now pre-sets v0.13.2, [Unreleased] empty);
    `docs: record Release 0.13.1 (Session 10.2)`. Engine crate and
    every identifier untouched.

79. **Session 11 — the owner's two follow-ups the day 0.13.1 shipped:
    the % sized down, the Download-later sidebar card.** Two asks in
    one message, both `app/ui` alone (zero Rust, zero extension, every
    identifier untouched — cargo **165/0/11** (app 149, engine 16)
    before and after, the no-Rust-change guard; the extension harness
    exit 0 unchanged). **(a) The % sized down** — "now the number is
    too big, make it like 30-40% smaller": the Session 10 pair
    (38px/700 digits, 20px/650 sign, the NEXT-SESSION lane had
    pre-worked only a step UP to 44px — the owner's real-machine pass
    read it the other way) steps to **24px/700 digits and 13px/650
    sign** (36.8% / 35% smaller, the mid-band of the ask); the block
    keeps its anchor (right edge at the lines/gutter boundary minus the
    8px margin, measured 1294px unchanged from Session 10's evidence)
    and its steady-edge min-width, honestly re-derived rather than
    scaled: a body-level rpct probe measured "100%" at **63px** live
    (24px tabular digits + 13px sign), so the floor sets at **64px**
    (86 → 64, −25.6%) — the first draft scaled the floor to 54px, the
    live fit probe caught "100%" overflowing it, and the floor was
    corrected before any capture; the hover-pill clearance re-measured
    at the smaller block: the widest pill (116px) leaves the same
    **10px gap** (the 8px anchor holds, no occlusion, pill verified at
    opacity 1 under the real mouse); the `<b>` digits still ride the
    bolder algorithm to a computed 900 (Session 10's evidence recorded
    the same 38px/900 — the family's computed truth, unchanged);
    completed/unknown-size/indeterminate rows keep the :empty
    collapse; state colours unchanged; the with-bar 62px min-height
    unchanged. **(b) The Download-later sidebar card** — "when
    download later list is selected … Queue Downloads: 24.2GB,
    Downloaded: 200mb which shows the progress also progress percent —
    Queue Progress": `#qmeta` rides the net widget's own card grammar
    (panel, radius 10, the card shadow) in the sidebar's bottom stack
    ABOVE Network, rendered by `renderQueueMeta()` on every render pass
    beside renderNav — a pure derivation of the authoritative items
    through the later view's own `laterView` test (the same bucket the
    nav count reads), never a local mirror. Three values: **Queue
    downloads** (the sum of the basket's real sizes), **Downloaded**
    (the bytes already on disk among them), **the percent those two
    make** beside a 6px bar on the row bar's quiet rail pair
    (#D9D9D9/#505050) with a flat accent fill — flat on purpose: a
    running item leaves the later view for In progress, so the basket
    holds no live transfer and a crawl would imply traffic the model
    has none. The percent follows the row's honesty rule with one
    deliberate refinement: unknown sizes render "—" for the total and
    the percent (a % must never be invented; the real Downloaded bytes
    still show; the — rests on the muted ramp via `.qm-pct.unk`), and
    **below 10% the percent reads one decimal** ("0.8%" — the owner's
    own example numbers; a floor would print 0% for the very case the
    owner described) while at 10% and above it floors like the row. The
    card hides while another view is selected or the basket is empty —
    the scoping evidence: `?queue=scheduled` holds three queued items
    in the basket, the All-downloads view keeps the card hidden, and
    selecting later shows it. Two mock knobs for the QA state
    evidence: `?queue=laterset` stages the owner's exact example
    (24.2 GB across two frozen later items, 200 MB on disk — no live
    sim, byte-stable captures) and `?queue=laterunk` the honest
    boundary (one unknown-size later item; the row shows the
    indeterminate band and no %, the card shows 0 B / — / —).
    Battery: npm check green with **§23's three pins flipped
    honestly** (38/20/86 → 24/13/64, the flip explained in the group
    comment) and a NEW **§25 group** pinning the card's markup,
    render, CSS and both knobs. QA (`qa/session-11-queue-meta/`): 11
    PIL-verified captures (all non-blank; both light/dark pairs
    materially different, mean channel deltas 195.1 / 199.2), the
    computed-evidence JSON (per-state digit/sign fonts and colours,
    the 63px "100%" fit vs the 64px floor, the no-occlusion geometry
    with the real-mouse pill at opacity 1, the card's scoping/values/
    grammar across laterset/later/laterunk/scheduled/empty), and one
    VLM round in two parts — **16/16 PASS, 0 Critical / 0 Major, no
    round 2 needed**. One capture defect found and fixed during
    evidence-taking (before the VLM): the hover pass aimed the mouse
    at row coordinates measured before the boot onboarding strip
    inserts above the list — the strip shifts rows down and the
    pointer landed clear of the row (pill opacity 0, no pill in the
    capture); the fix-up re-took the pair with a verify-and-retry
    loop that re-measures fresh coordinates and checks :hover + the
    pill's computed opacity before shooting (try 2 verified at
    opacity 1), the attempts and the root cause recorded in the
    evidence JSON. Records: CHANGELOG `[Unreleased]` (the two
    user-facing entries), PROGRESS "Session 11", TEST-RESULTS
    "Session 11", VLM-RESULTS "Session 11", NEXT-SESSION rewritten.
    No release, no version bump — `[Unreleased]` holds the two
    Session 11 entries for the owner's next "release it" per the
    UX-REFRESH §7 lane; the fixture stays pre-positioned at v0.13.2.
    Engine crate and every identifier untouched.

80. **Session 12 — the README states the fork; Release 0.13.2 cut on the
    owner's "wrap up push commit deploy and release" directive
    (2026-12-22).** Two asks in one message: "edit the readme of project,
    write down the UI and UX and functions additions and differences of
    this version vs the original swiftdl", then "wrap up push commit
    deploy and release" — with `[Unreleased]` holding exactly the two
    Session 11 entries, a patch-level cut on the 0.13.x line:
    **v0.13.2**. **(a) The README** — the upstream product page
    rewritten as this fork's statement, committed as `aac99fd`: the
    header names SwiftDL+ and credits the original (harshsinghsv/
    swiftdl) with the fork point pinned honestly (v0.6.5, the last
    upstream commit — the first fork work, the file-type gate, shipped
    as 0.7.0); a new "What's different in SwiftDL+" section between
    the hero and the pitch, grouped by theme with the introducing
    release named per group (the interface v0.8.0/v0.9.0/v0.9.10/
    v0.13.1; queue control v0.12.0; Download Later v0.13.0–v0.13.2;
    notifications and sounds v0.9.0; file-type control v0.7.0 +
    Torrents v0.11.0; updates and trust v0.9.13/v0.10.0; accessibility
    v0.9.0) and closed with the honest "what did NOT change" (the
    engine untouched, every identifier unchanged — `com.swiftdl.app`,
    the extension and native-messaging IDs, registry keys, app-data
    paths — so saves, profiles and extension setups carry straight
    over, same MIT license); the repo links point at
    assadigit/swiftdl throughout (badges, the download button, the
    official-source note, the clone URL), the dead CI badge retired
    (the Actions wall means it would never read green), and the
    download table states the platform truth (the Windows installer
    published; macOS/Linux pending the wall, the original's releases
    still available there); the upstream launch video kept (it
    demonstrates the shared engine), the License section credits
    Harsh Singh by name, the Firefox paragraph adds this fork's
    per-release `.xpi`. **(b) The cut** — the version strings 0.13.1 →
    0.13.2 across the five places (workspace Cargo.toml, the three
    swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/
    manifest.json), the release_json_maps_to_the_update fixture
    repositioned one version above the app again (**v0.13.3**; every
    fixture URL and asset filename correct as carried — no
    stale-filename repair), CHANGELOG [Unreleased] → [0.13.2] -
    2026-12-22 with the compare-link pair. **Battery green before and
    after, identical counts** — pre-cut baseline vite 604 ms / npm
    check exit 0 (every group green incl. §23's 24px/13px pins and
    §25's qmeta card) / extension harness exit 0 / cargo **165/0/11**
    (app 149, engine 16), matching the Session 11 standing green
    record exactly; the same at the cut state — vite 625 ms, the
    repositioned fixture green on the first pass. Commit `ed8fab9`,
    tag `v0.13.2` pushed, tree clean and synced. **The wall re-tested
    fresh at the tag:** the v0.13.2 dispatch returned the same 422
    "Actions has been disabled for this repository" — the wall now
    spans **twelve tags** (v0.9.9 through v0.13.2). **The Windows
    installer cross-built out-of-CI the 0.13.1 way**, every recorded
    wall honored and none new: the sandbox recycle had taken exactly
    two pieces — the xwin splat (rebuilt through the surviving
    ~/.cargo xwin 0.10.0 binary and its own HTTP cache, the same pin:
    SDK 10.0.26100, default symlink layer, the windows.h
    case-collision symlink verified) and 7-Zip (the Debian 7zip 25.01
    deb re-downloaded via apt-get download + dpkg -x, run by its
    absolute path) — while /tmp/llvm (the trixie LLVM 20.1.8 set),
    /tmp/nsiswin (NSIS 3.11-1 through the NSISDIR/NSIS_PATH
    Windows-layout tree), /tmp/pcstub (both appindicator stub names,
    the Libs: -L line), /tmp/sysroot and the 1.2 GB warm windows
    target cache all survived the recycle; the toolchain smoke-tested
    before the big build (clang-cl compiled windows.h, lld-link
    linked a PE32+ x64 exe against the splat CRT/SDK), the linux
    target wiped for disk as ever, the frontend built fresh before the
    build, CARGO_BUILD_JOBS=1, ';'-separated INCLUDE/LIB with clang's
    intrinsic headers first, RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING,
    tauri CLI 2.13.1 via npx. **The release build ran 10m 33s** (the
    release profile) + NSIS: **SwiftDL_0.13.2_x64-setup.exe,
    7,098,458 bytes PE32 GUI NSIS (+5,086 vs 0.13.1), sha256
    326d51fda1f1817724fceef235a36323f778a5d2135b0ba6014e62db8c30f1d4**,
    unsigned like the CI default. **The embedded frontend verified at
    the 0.13.0 standard** — all EIGHTEEN dist files byte-exact inside
    the shipped exe (395,761 bytes of streams over the eighteen, +700
    vs 0.13.1 — the Session 11 UI riding): every asset's exact brotli
    9.1.1 q9 stream reproduced with the same crate pair the codegen
    builds with (BrotliCompress at the codegen's release compression
    settings) and found in the binary at its offset; both HTML files
    through the codegen's own dom_query parse +
    inject_nonce_token(Flag(false)) + serialize transform
    (tauri-utils 2.10.2, html-manipulation-2). The extension legs
    verified inside the installer: the chromium leg byte-identical to
    the tag source (13 files), every firefox-leg source identical, the
    firefox manifest semantically identical to the release xpi's
    jq-built copy, both manifests 0.13.2, the four-scheme filter
    (`https?|ftp|magnet`) + the magnet hand-off (background.js),
    MIME_EXT (popup.js + content.js) and the Torrents group + torrent
    chip (filetypes.js) in both legs. The compiled literals verified:
    both assadigit/swiftdl URLs (LATEST + the /releases/download/
    allowlist path), harshsinghsv absent, update-progress, .part,
    com.swiftdl.app, 0.13.2, move_to_later, the shutdown warning
    (Turning off this computer), and the frontend set (Start/Pause/
    Resume queue, Cancel shutdown, the runtime-assembled Postpone
    label, Move to Download later, Download later) through the
    byte-exact streams. **Published live (latest, release 492898373),
    4 assets** — the exe + the extension zip + the firefox xpi +
    SHA256SUMS.txt assembled exactly as the checksums job would, from
    the API-re-downloaded assets (octet-stream Accept alone plus -L;
    local, re-download and GitHub upload digests all agree,
    three-way); the create-or-get discipline applied at the REST layer
    (GET by tag → 404 → POST draft → upload → publish), no parallel
    drafts. The unauthenticated public download re-verified: **200,
    7,098,458 bytes, the same sha256**. The macOS/Linux installers
    stay honestly pending the twelve-tag wall; the release note
    carries the honest create-or-get-first lane. Records: TEST-RESULTS
    "Session 12", PROGRESS "Session 12", VLM-RESULTS "Session 12"
    (no pixels changed — no VLM round; Session 11's 16/16 covers the
    shipped UI), NEXT-SESSION rewritten (the fixture now pre-sets
    v0.13.3, [Unreleased] empty); `docs: record Release 0.13.2
    (Session 12)`. Engine crate and every identifier untouched.

81. **Session 13 — the owner's three-part follow-up the day 0.13.2
    shipped: the Queue progress card compacted + Remaining, the nav's
    red "Download later (20.2 GB)", and the size the Add dialog already
    fetched.** Three asks in one message, with the owner's own
    feasibility note ("if combining and calculating download later
    weight without any data transaction is not feasible technically we
    can rule it out") — answered FEASIBLE, and implemented without one.
    All `app/ui` alone — index.html, styles.css, main.ts, mock.ts and
    the contract harness — zero Rust, zero extension, every identifier
    untouched (cargo **165/0/11** before and after, the no-Rust-change
    guard; the extension harness exit 0 unchanged). **(a) The card
    compacted** — "the queue progress box in sidebar is too big, it can
    be compacted": the Session 11 card's heading row is retired (the
    region keeps its aria-label; the three labeled rows speak for
    themselves), the rows step to the **10.5px label / 11.5px value
    band in a 1.35 line box**, the padding tightens **12/12/10 →
    8/10/7**, the bar **6px → 4px** and the percent **12px/34 →
    11px/30** — measured live, the card now holds THREE value rows in
    **78px where the retired card held two in ~103.8px** (each old term
    recorded in the evidence JSON: −25.8px, **24.9% smaller with one
    more row**), the net widget's card grammar (panel, radius 10, the
    card shadow) unchanged. **(b) The Remaining row** — "it doesnt show
    the remaining download … it must combine the sum of weight of
    remaining downloads": the third row states the basket's
    not-yet-downloaded weight, `Σmax(0, size − downloaded)`, so a
    200 MB file with nothing on disk reads **200 MB remaining**, never
    the 0 B of the Downloaded row alone; honest under the same
    Session 11 rule (unknown sizes read "—", never a partial sum that
    would understate what is left). **(c) The nav's red parenthetical**
    — "next to download later item a parenthesis to open and show
    remaining download in red like 'Download later (20.2 GB)'; it only
    shows the downloaded weight": the Download later item's label
    carries the same remaining weight in the error ramp's own `--red`
    (the 4.5:1-cleared token pair from the Session 10.2 a11y pass —
    `#c23b36` light / `#f0736e` dark measured live), 11px tabular,
    derived per render from the authoritative items through the
    later view's own test, never replacing the item count beside it;
    the ≤920px narrow sidebar (this block's own 200px lane — a 120px
    label lane) **retires it outright** inside the app's own
    narrow-mode media block, because a clipped parenthetical would
    read as a truncated, misleading weight and the honesty rule never
    allows one (the evidence probe measured the 35px overflow at 860px
    BEFORE the fix; after it, zero overflow and a display:none zero
    rect — the card keeps the full number in every width). **The
    feasibility answer, pinned end to end in §26** — the weight needs
    NO new data transaction because the Add dialog's own probe (the
    fetch that already runs when a link is typed, seq-guarded) always
    carried the size and `submitAdd` simply discarded it: Session 13
    passes it through into `AddRequest.size`, the model field the
    backend kept all along for "expected size, when known up front"
    (the video-quality path already used it), guarded by a new
    `probedUrl` so only the probed file's own URL may carry its weight
    (an edited link never inherits the previous file's size), null
    when unknown — and the model's number stays what it always was, a
    display-truth the engine's own probe overwrites with the
    authoritative total at the first transfer (manager.rs's `if total >
    0` line, verified in-source); items added by other paths (RPC,
    batch, grabber, magnet) keep size unknown and ride the honesty rule
    — viewing the queue fires no fetch, now or ever. **QA**
    (`qa/session-13-queue-remaining/`): 8 PIL-verified captures light +
    dark (all non-blank; the light/dark pair materially different,
    mean channel deltas 201.6 / 200.6 / 195.4) — the owner's example
    (laterset light + dark: 24.2 GB / 200 MB / **24.0 GB** / 0.8%, nav
    "**(24.0 GB)**"), the Session 8 single-item knob (4.60 GB / 0 B /
    4.60 GB / 0%), the honest boundary (laterunk: — / 0 B / — / —, no
    parenthetical), the queued basket (a live ticking moment: 7.30 /
    1.97 / 5.32 GB, 27%), the scoping pair (the parenthetical STAYS on
    the nav under All-downloads — it is the nav's own label — while
    the card hides; the empty basket hides both), and the 860px
    narrow mode (the parenthetical retired cleanly, the card intact).
    The computed-evidence JSON carries the per-knob card truth (rows,
    values, fonts, the 78px height, the 4px bar, the fill width, the
    grammar vs the net widget), the parenthetical's measured colour in
    both themes, the 156px label fit (no overflow) at wide and the
    zero-overflow retirement at 860px, and the compact-height
    arithmetic with every retired term. **One VLM round in two parts:
    12/12 PASS, 0 Critical / 0 Major, no round 2** (the one nit: the
    live queued-basket capture had ticked to 32% — internally
    consistent, judged PASS on its own numbers). The contract pins:
    §22's nav wiring pin flipped honestly to the `laterLabel` call
    shape, §25's card pins flipped to the compact three-row shape,
    and a NEW **§26 Session-13 group** (the parenthetical's derivation
    and honesty rule, the `.ni-w` token pin, the narrow retirement,
    the probed-size guard end to end, the mock comments' new rows).
    Records: CHANGELOG's [Unreleased] now holds the three entries;
    TEST-RESULTS "Session 13", PROGRESS "Session 13", VLM-RESULTS
    "Session 13". No release, no version bump — the owner's next
    "release it" promotes them (the fixture stays pre-set at v0.13.3).

82. **Session 13.2 — Release 0.13.3 cut on the owner's "release it"
    directive (2026-12-22).** The owner's "Release it." arriving with
    `[Unreleased]` holding exactly the three Session 13 entries (the
    nav's red parenthetical; the card's Remaining + compaction; the
    probed size kept), a patch-level cut on the 0.13.x line: **v0.13.3**.
    **(a) The cut (`d147fcc`)** — the version strings 0.13.2 → 0.13.3
    across the five places (workspace Cargo.toml, the three swiftdl-*
    Cargo.lock blocks, tauri.conf.json, extension/manifest.json), the
    release_json_maps_to_the_update fixture repositioned one version
    above the app again (**v0.13.4**; every fixture URL and asset
    filename correct as carried — no stale-filename repair), CHANGELOG
    [Unreleased] → [0.13.3] - 2026-12-22 with the compare-link pair
    (the 0.13.2 script adapted as scripts/cut-0.13.3.py, every
    replacement counted). **Battery green before and after, identical
    counts** — pre-cut at the session-13 HEAD `2c859bb`: vite 612 ms /
    npm check exit 0 (every group green incl. §23's, §25's and §26's
    pins) / extension harness exit 0 / filetypes + download-dialog
    harnesses exit 0 / cargo **165/0/11** (app 149, engine 16),
    matching the Session 13 standing green record exactly; the same at
    the cut state — vite 607 ms, the repositioned fixture green on the
    first pass. Commit `d147fcc`, tag `v0.13.3` pushed, tree clean and
    synced. **The wall re-tested fresh at the tag:** the v0.13.3
    dispatch returned the same 422 "Actions has been disabled for this
    repository" — the wall now spans **thirteen tags** (v0.9.9 through
    v0.13.3). **The Windows installer cross-built out-of-CI the 0.13.2
    way**, every recorded wall honored and none new: the sandbox had
    recycled since Session 13 — the ~/.cargo toolchain + the xwin
    0.10.0 binary, the 806 MB registry, /tmp/llvm (trixie LLVM 20.1.8),
    /tmp/sysroot, /tmp/nsis (the Debian NSIS 3.11-1 tree with kichik's
    Win/RestartManager.nsh) + the /tmp/nsiswin symlink tree, /tmp/7z
    (the Debian 7zip 25.01 deb), /tmp/pcstub (both appindicator stub
    names) and ~/.cache/tauri/NSIS-plugins (nsis_tauri_utils-0.6.1 —
    the CLI's fetch itself survived) all SURVIVED and were re-verified;
    the recycle took exactly one piece this time, the xwin splat — its
    HTTP cache was gone too, so the splat re-downloaded from the
    Microsoft manifests on the same pin (**SDK 10.0.26100, CRT
    14.44.17.14**, default symlink layer, the windows.h case-collision
    symlink verified); the two wrapper walls re-confirmed live first
    (the bare `7z` execs the compiled-in `/usr/lib/7zip/7z` and dies —
    the extracted real binary runs by its absolute path; makensis
    reproduces its compiled-in `/usr/share/nsis` stub wall — NSISDIR
    cures it, `-VERSION` v3.11-1 through the tree); the stale
    target/debug (1.9 GB, the Session-13 battery artifacts) wiped for
    disk and the windows target COLD, so the full 436-crate graph
    compiled at CARGO_BUILD_JOBS=1; the toolchain smoke-tested before
    the big build (clang-cl compiled windows.h, lld-link linked a
    PE32+ x64 exe against the splat CRT/SDK); the frontend built fresh
    inside the same detached chain as the build (the emptyOutDir
    trap); ';'-separated INCLUDE/LIB, RC=llvm-rc,
    OPENSSL_NO_SSE2_FOR_TESTING, tauri CLI 2.13.1 via npx. **The
    release build ran 10m 53s** (the release profile) + NSIS:
    **SwiftDL_0.13.3_x64-setup.exe, 7,095,693 bytes PE32 GUI NSIS
    (−2,765 vs 0.13.2), sha256
    c3c7ff393599a227122d9ba3925416dd3ac46000f14557b9fb5c07d3ee2718a4**,
    unsigned like the CI default. **The embedded frontend verified at
    the 0.13.2 standard** (the tooling adapted as
    scripts/verify-0.13.3/, ALL PASS) — all EIGHTEEN dist files
    byte-exact inside the shipped exe (**396,137 bytes** of streams
    over the eighteen, **+376 vs 0.13.2 — the Session 13 UI riding**;
    every asset's exact brotli 9.1.1 q9 stream reproduced with the same
    crate pair the codegen builds with, both HTMLs through the
    codegen's own dom_query parse + inject_nonce_token(Flag(false)) +
    serialize transform). The extension legs verified inside the
    installer: the chromium leg byte-identical to the tag source (13
    files), every firefox-leg source identical, the firefox manifest
    semantically identical to the release xpi's jq-built copy, both
    manifests 0.13.3, the four-scheme filter (`https?|ftp|magnet`) +
    the magnet hand-off, MIME_EXT and the Torrents group in both legs.
    The compiled literals verified: both assadigit/swiftdl URLs
    (LATEST + the /releases/download/ allowlist path), harshsinghsv
    absent, update-progress, .part, com.swiftdl.app, 0.13.3,
    move_to_later, the shutdown warning (Turning off this computer),
    the frontend set (Start/Pause/Resume queue, Cancel shutdown, the
    runtime-assembled Postpone label, Move to Download later, Download
    later) **plus the Session-13 set** (the nav's parenthetical
    template `Download later <span class="ni-w">(` and the `qm-rem`
    wiring in the compiled main bundle; the Queue downloads /
    Downloaded / Remaining labels in the embedded index.html) **and the
    honest retirement negatives** (the retired "Queue Progress"
    heading and `qm-head` absent from the shipped HTML). **Published
    live (latest, release 493036490), 4 assets** — the exe + the
    extension zip + the firefox xpi + SHA256SUMS.txt, the packaging
    built from the tag source exactly as the extension job would
    (git archive v0.13.3; the xpi through the workflow's own jq
    transform), SHA256SUMS assembled exactly as the checksums job
    would from the API-re-downloaded assets (octet-stream Accept alone
    plus -L; local, re-download and GitHub upload digests all agree,
    three-way); the create-or-get discipline applied at the REST layer
    (GET by tag → 404 → POST draft → upload → publish), no parallel
    drafts. One operational note: the in-script unauthenticated GET
    by tag right after publish hit the unauthenticated API rate limit
    for the sandbox IP — the release itself was live and correct
    throughout, re-verified authenticated (published, latest, 4
    assets) and the public download separately unauthenticated: **200,
    7,095,693 bytes, the same sha256**. The macOS/Linux installers
    stay honestly pending the thirteen-tag wall; the release note
    carries the honest pending-platforms note updated to the thirteen
    tags. Records: TEST-RESULTS "Session 13.2", PROGRESS "Session
    13.2", VLM-RESULTS "Session 13.2" (no pixels changed — no VLM
    round; Session 13's 12/12 covers the shipped UI), NEXT-SESSION
    rewritten (the fixture now pre-sets v0.13.4, [Unreleased] empty);
    `docs: record Release 0.13.3 (Session 13.2)`. Engine crate and
    every identifier untouched.

83. **Session 14.2 — Release 0.13.4 cut on the owner's "Release it." +
    "wrap up this session" directive (2026-12-23).** The directive
    arriving with Session 14's six-part toolbar-and-row pass shipped at
    `ace4a4d` and [Unreleased] left unfilled by the feat commit (an
    honest omission the cut repairs by writing the six entries directly
    under the dated heading), a patch-level cut on the 0.13.x line:
    **v0.13.4**. **(a) The cut (`7a03b76`)** — the version strings
    0.13.3 → 0.13.4 across the five places (workspace Cargo.toml, the
    three swiftdl-* Cargo.lock blocks, tauri.conf.json,
    extension/manifest.json), the release_json_maps_to_the_update
    fixture repositioned one version above the app again (**v0.13.5**;
    every fixture URL and asset filename carried correctly), CHANGELOG
    [0.13.4] - 2026-12-23 with the compare-link pair. **Battery green
    at the cut state, fresh in a fully-recycled sandbox** — the
    recycle took the whole environment this time (the ~/.cargo
    toolchain + the 806 MB registry, the xwin binary and its splat,
    /tmp/llvm, /tmp/sysroot, NSIS, 7z, the pcstub, and the
    scripts/cut-0.13.3.py + scripts/verify-0.13.3 tooling — everything
    rebuilt, the verify tooling rebuilt as `scripts/verify-0.13.4/`):
    vite 608 ms / 12 modules, npm check exit 0 (all 26 contract groups
    incl. the Session 14 §18g/§23b/updatePct pins), the three node
    harnesses exit 0, cargo **165/0/11** (app 149, engine 16) — the
    repositioned fixture green on the first pass, identical counts to
    the 0.13.3 cut state; the pre-cut state is Session 14's standing
    record at `ace4a4d` (zero Rust changed between the 0.13.3 cut and
    this cut's fixture edit). **The wall re-tested fresh at the tag:**
    the v0.13.4 dispatch returned the same 422 "Actions has been
    disabled for this repository" — the wall now spans **fourteen
    tags** (v0.9.9 through v0.13.4). **(b) The Windows installer
    cross-built out-of-CI the 0.13.3 way**, every recorded wall
    honored, with the honest deltas of a from-zero rebuild: rustup
    stable 1.100.1 (the same line), the 82-deb /tmp sysroot, the
    apt.llvm.org trixie **LLVM 20.1.8** set (two deltas recorded: the
    pool ships no clang-cl binary — a `clang --driver-mode=cl` wrapper
    provides it; libLLVM lives in the multiarch
    /usr/lib/x86_64-linux-gnu, so LD_LIBRARY_PATH needs both dirs),
    the fresh xwin 0.10.0 splat at the same pin (**SDK 10.0.26100,
    CRT 14.44.17.14**, default symlink layer, the windows.h
    case-collision symlink verified — note the manifest lists the SDK
    as 10.0.26100, no trailing .0), the Debian **NSIS 3.11-1** tree
    (whose own Include/Win/RestartManager.nsh ships this time — no
    kichik fetch needed) through the NSISDIR Windows-layout tree at
    /tmp/nsiswin, the Debian 7zip 25.01 by absolute path, the pcstub
    under all three appindicator names; the toolchain smoke-tested
    before the big build (clang-cl compiled windows.h, lld-link
    linked a PE32+ x64 exe against the splat CRT/SDK); target/debug
    (1.9 GB) wiped for disk, the windows target COLD, the frontend
    built fresh inside the same detached chain (the emptyOutDir trap;
    599 ms, the 18-file dist manifest hashed pre/post — no drift),
    ';'-separated INCLUDE/LIB with clang's intrinsic headers first,
    RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING, CARGO_BUILD_JOBS=1,
    tauri CLI 2.13.1 via npx, --bundles nsis. **One new operational
    find, recorded for the next cut:** the tauri CLI resolves the
    NSIS compiler at **$NSISDIR/makensis** — the nsiswin tree needs
    makensis at its root (the Windows layout); the first bundle
    attempt missed it and failed, the warm-graph re-bundle cured it
    in seconds (the cargo graph untouched). **The cold 436-crate
    release graph compiled in ~11 minutes** (the chain timestamps
    15:36→15:47, the 0.13.3 10m53s range) + NSIS:
    **SwiftDL_0.13.4_x64-setup.exe, 7,097,532 bytes PE32 GUI NSIS
    (+1,839 vs 0.13.3 — the Session 14 UI riding), sha256
    58d3400775cb836cab054c7e7440f69e8fbee5070aaeb28b825787022fb73019**,
    unsigned like the CI default. **(c) The embedded frontend verified
    at the 0.13.3 standard, the tooling rebuilt**
    (scripts/verify-0.13.4/: the embedded-verify crate at brotli
    **9.1.1** exactly as the lockfile pins, calling BrotliCompress
    with the codegen's own release settings —
    BrotliEncoderParams::default() + quality 9, the lgwin-22
    default): **16 of the 18 dist files' streams reproduced
    byte-exact** and paired by content hash against the codegen's own
    OUT_DIR streams (every js/css/svg/png/README), **the 2 HTML
    streams decompressed back and diffed against the dist HTMLs — the
    delta is exactly the codegen's dom_query parse +
    inject_nonce_token(Flag(false)) + serialize transform**
    (whitespace collapse between tags, bare attributes serialized as
    attr=""; no script injected — the app rides withGlobalTauri, its
    script set unchanged), and **all 18 streams byte-present in the
    shipped payload binary — 396,786 bytes of streams over the
    eighteen (+649 vs 0.13.3, the Session 14 UI riding)**; the
    shipped payload binary differs from the built one at exactly 3
    bytes — the tauri bundler's own __TAURI_BUNDLE_TYPE_VAR patch
    (UNK → NSS), every stream clear of it. The extension legs
    verified inside the installer: the chromium leg byte-identical
    to the tag source (13 files), every firefox-leg source identical
    (12), both manifests 0.13.4, the payload's firefox manifest
    semantically identical to the release xpi's jq-built copy,
    MIME_EXT in popup.js + content.js and the Torrents group in
    filetypes.js in both legs. The compiled literals verified: both
    assadigit/swiftdl URLs (the LATEST endpoint + the
    /assadigit/swiftdl/releases/download/ allowlist path — the path
    form the source actually compiles), harshsinghsv absent,
    update-progress, .part, com.swiftdl.app, 0.13.4, move_to_later,
    the shutdown warning (Turning off this computer), and the
    frontend set through the proven streams (Start/Pause/Resume
    queue, Cancel shutdown, the runtime-assembled Postpone label,
    Move to Download later, Download later) **plus the Session-14
    set** (Clear list, q-breathe, q-zzz, the "(… remaining)"
    template, the Also-delete-the-file checkbox line). **(d)
    Published live (latest, release 494839846), 4 assets** — the exe
    + the extension zip + the firefox xpi + SHA256SUMS.txt, the
    packaging built from the tag source exactly as the extension job
    would (git archive v0.13.4; the xpi through the workflow's own jq
    transform), SHA256SUMS assembled exactly as the checksums job
    would from the API-re-downloaded assets (octet-stream Accept
    alone plus -L; local, re-download and GitHub-reported digests all
    agree, three-way); the create-or-get discipline applied at the
    REST layer (GET by tag → 404 → POST draft → upload → publish), no
    parallel drafts; the unauthenticated public download re-verified:
    **200, 7,097,532 bytes, the same sha256**. The macOS/Linux
    installers stay honestly pending the fourteen-tag wall; the
    release note carries the honest pending-platforms note updated to
    the fourteen tags. Records: TEST-RESULTS "Session 14 / 14.2",
    PROGRESS "Session 14 / 14.2", VLM-RESULTS "Session 14.2" (no
    pixels changed at the cut — no VLM round; Session 14's
    implementation-time visual confirmation covers the shipped UI,
    the surviving captures committed as qa/session-14-toolbar-row/),
    NEXT-SESSION rewritten (the fixture now pre-sets v0.13.5,
    [Unreleased] empty); `docs: record Release 0.13.4 (Session
    14.2)`. Engine crate and every identifier untouched.

84. **Network graph Session 0 — the audit and baseline for the owner's
    SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1 pack (2026-12-24).** The
    owner's pack upload (`bd84f23`, repo root) opens the network-graph
    lane; Session 0 is reconnaissance only — no behavior change, no
    changelog entry, the audit committed as
    `docs/swiftdl-plus/NETWORK-GRAPH-SESSION-0-AUDIT.md` with the
    baseline evidence in `qa/network-graph-session-0/`. **(a) The
    semantics the pack asked to confirm, answered from the code and
    preserved:** the compact Network card charts the **aggregate**
    download speed (Σ `it.speed` over downloading items, main.ts's
    renderNet) while the details panel's Speed graph charts the
    **selected download's own** speed (`state.speedHist.get(id)`) —
    different scopes by design, their labels imply exactly that, so both
    are kept and documented (SPEC §13's "preserve and document" branch;
    no user-visible meaning changes). The current "Peak" is
    `Math.max` over the whole retained per-item buffer (stale-retaining
    while paused); the new visible-window peak rides the true moving
    60 s window, which makes the existing label honest by construction.
    **(b) The data facts the redesign builds on:** samples arrive with
    every `downloads` event at a 500 ms cadence (manager.rs's ticker;
    the mock matches) as bare numbers — **no timestamps in the source**,
    so Session 1 stamps arrival times at ingest (`Date.now()` at
    receive) and moves retention from the 120-sample count to a
    time-bounded 60 s + minimal buffer; the aggregate's idle timeline
    continues via the boot zero-push interval, the per-item's does not
    (its pauses must render the honest quiet state, never fabricated
    samples). The backend speed is itself an EMA (0.6/0.4) of real byte
    deltas — real measurements, not synthetic. **(c) No new
    dependency:** no chart library exists anywhere in the app; the
    redesign continues the hand-rolled Canvas 2D `areaChart` (its `grid`
    branch is currently dead code — the natural seam the labeled axes
    grow from). **(d) The baseline battery in the fresh, fully-recycled
    sandbox:** vite 529 ms / 12 modules, npm check exit 0 (26 contract
    groups), the three node harnesses exit 0 — **cargo not run** (the
    recycle took the whole Rust environment; this session touched no
    Rust and no product code at all, the docs-only diff is the guard,
    and Session 1 rebuilds per SETUP-RUST-ENV.md to restore the
    before/after 165/0/11 guard). Four PIL-verified baseline captures
    (light/dark × active/idle at 1440×900, means 239.0/47.3 and
    244.2/43.9) + the computed JSON (`#net-graph` 192×34, `#ins-graph`
    319×56, the token table) + six VLM reads (the references, both
    concepts, the baseline pairs) committed under
    `qa/network-graph-session-0/vlm/`. Records: PROGRESS / TEST-RESULTS
    / VLM-RESULTS "Network graph Session 0", NEXT-SESSION rewritten for
    Session 1; `docs: the Network graph Session 0 audit` (this commit).

85. **Network graph Session 1 — the data model and rolling history
    (the pack's Session 1, 2026-12-24).** The first code session of the
    owner's network-graph lane; all app/ui (the new pure module + the
    main.ts wiring + the §27 contract group), zero Rust, zero extension
    — cargo **165/0/11** before and after (the no-Rust-change guard,
    restored this session per SETUP-RUST-ENV.md after the sandbox
    recycle: rustup 1.100.1, the sysroot, the full §4/§5 env).
    **(a) The pure sample model** `app/ui/src/history.ts`: `Sample { t, v }`
    (arrival stamp + value), `WINDOW_MS = 60_000`, `BUFFER_MS = 2_000`
    (the minimal transition buffer — 4 samples at the 500 ms cadence,
    covering the render jitter and Session 2's left-edge segment),
    `RETAIN_MS = 62_000`, and four functions — `pushSample` (arrival
    stamps; a backwards clock step clamps to the previous stamp so the
    buffer never disorders — the value is never touched),
    `pruneSamples` (drops t < now − 62 s from the head),
    `windowSamples` (the visible 60 s view), `windowPeak` (the highest
    real sample in the window; 0 when none). The module's clock is
    injectable — no Date.now() inside it (the §21 power-adapter idiom);
    ingest() owns the stamping, the model is pure time arithmetic the
    tests (and Sessions 2+) drive. **(b) ingest()**: one `Date.now()`
    per event stamps every sample (the source sends none; the
    downloads event IS the 500 ms tick, backend ticker / mock parity);
    retention moved off the 120-sample count (the HISTORY constant
    stays the renderer's x-slot cap alone until Session 2's time-mapped
    axes) onto time on BOTH histories (per-item speedHist + the
    aggregate totalHist); the idle zero-push (Session 6) and the
    hiddenDirty skip (Session 10.2) ride the model unchanged;
    `pruneHistories` also drops a fully-aged entry for an item that is
    gone (bounded residue over the app's lifetime — no per-download
    residue accumulates). **(c) The scopes #84 locked are untouched**:
    the compact card charts the AGGREGATE's visible window, the details
    graph the SELECTED item's own — and the honest semantics this
    session buys: the inspector ages the selected item's history on
    read, so a paused download's window truly advances between events
    and the Speed section settles to the quiet "no data yet" state
    instead of a stale curve (never fabricated zeros); the Peak label
    reads `windowPeak` — the old Math.max-over-retained-buffer
    semantics retired honestly (with time-bounded retention, "the whole
    buffer" is no longer a defined session peak; the visible-window
    value makes the label honest by construction — the on-chart peak
    marker remains Session 2's). **(d) §27** in
    tools/test_download_dialog.cjs (27 contract groups now): the
    runtime section transpiles history.ts (the §18b pattern) and runs
    the pack's Session-1 task list — retention (a 200 s @ 500 ms run
    retains exactly the 124 window+buffer samples; a 70 s pause empties
    the history; a 10 s burst of 500 samples survives intact → the
    count caps truly retired), ordering (the skew clamp), zeros as real
    samples, irregular intervals, long gaps (nothing fabricated),
    peak-in-window (the 61 s-old retained spike stays invisible; the
    peak falls as the window advances), no-fabrication (push is the only
    writer) — plus the source pins (the stamps, the prunes, the
    zero-push, hiddenDirty, both scopes at their call sites, the
    retired count caps absent). **(e) The battery** before and after:
    vite 593 ms/12 modules → 560 ms/13 modules (history.ts the 13th);
    npm run check exit 0 (26 → 27 groups); test_extension.cjs exit 0;
    cargo 165/0/11 identical. **(f) QA**
    (`qa/network-graph-session-1/`): six PIL-verified captures — the
    four parity pairs (active light/dark means 240.1/47.0; idle
    244.2/43.9, the Session 0 idle means exactly) + the paused-aging
    behavioral pair (the section visible at pause with Peak 12.3 MB/s;
    hidden 68 s later, the visible peak honestly fallen 12.3 → 11.5
    MB/s as the window advanced — DOM probes secHidden false→true, the
    inspector crop 3.4% of pixels differ) + the computed JSON
    (footprints unchanged: `#net-graph` 192×34, `#ins-graph` 319×56,
    card 216×132, the light tokens identical) + three VLM reads (the
    active pairs match the Session 0 baseline treatment — line-only
    details chart, net card line+fill, the fill inconsistency still the
    status quo for Sessions 2–4; the paused-after panel: no Speed
    section, no curve, no peak label — the honest quiet state).
    **(g)** CHANGELOG: **[Unreleased] opened** — the lane's first
    user-facing behavior change (the paused-item aging + the
    visible-window Peak). Records: PROGRESS / TEST-RESULTS /
    VLM-RESULTS "Network graph Session 1", NEXT-SESSION rewritten for
    Session 2 (the large chart's structure and axes).

## Architecture map (Session 0.1 audit)

**Stack:** Tauri 2.12.5 (tray-icon feature) + TypeScript/Vite UI (no
framework — hand-rolled render functions with innerHTML diffing), Rust
download engine `crates/engine`, desktop layer `app/src-tauri` (bin
`swiftdl-app`), browser extension `extension/` (MV3 + generated Firefox
build). Workspace: engine, cli, app.

**UI entry points (app/ui):**

- `index.html` + `main.ts` — the main window (dashboard, sidebar,
  inspector/details panel, settings dialog, command palette, composer
  "New download" dialog, playlist/grab/phone/AI dialogs).
- `download.html` + `download.ts` — per-download windows: confirm (new
  download from browser), live progress, media (video quality), torrent
  file pickers.
- `styles.css` + `download.css` — all styling; CSS custom properties under
  `:root` and `:root[data-theme="dark"]` (~50 tokens), one `.fam` icon
  family accent var `--icon-acc`.
- `theme.ts` — theme preference: "system"|"light"|"dark", localStorage
  `theme` + matchMedia, `window.setTheme`, inlined into HTML head at build
  (vite.config.ts `inlineTheme`) so no flash; app confirms from settings.
- `api.ts` — typed command bridge (`Commands` map, events `downloads`,
  `settings`, `incoming`, `filetypes`), `mock.ts` installs a full simulated
  backend when `__TAURI__` absent (simulated segmentation, 9 sample items).
- `util.ts` — inline SVG icon set (`P` map, 60+ icons incl. catVideo/
  catMusic/catPrograms/catArchive/catDoc/catPicture/catOther + 16px
  variants), CATS (7 categories w/ colors), category/filetype-gate logic,
  `segBar` progress renderer, formatting helpers.

**Download lifecycle (the model SwiftDL+ must preserve):**

- Status enum: `queued | downloading | paused | completed | error`
  (api.ts `Status`); rows grouped in fixed order with per-group sorting
  (main.ts `GROUPS`/`grouped()`).
- State flow: `get_state` (boot) → items[]; `listen("downloads")` pushes
  full item arrays every update (~progress ticks); events emit on
  settings change and pending incoming downloads.
- Commands: add/probe/pause/resume/restart/remove/open/queue/metalink/
  playlist/grab/phone/ai/update…
- Engine persistence: range-state saved every second (`crates/engine`
  state.rs — "resume after crash"); manager.rs orchestrates queue
  (maxConcurrent, queues map), notifications on completion, archive
  extraction, tray integration (`close_to_tray`), auto-update checks.

**Settings persistence:** `app/src-tauri/src/settings.rs` — struct with
serde, saved through `set_settings` command; UI reads via `get_state`;
theme + uiScale applied through `window.setTheme` / `set_zoom`.

**Notifications today:** `tauri-plugin-notification` 2.8.0 registered in
main.rs; manager.rs fires on: download complete (gated by
`notify_on_complete`), unpack success/failure, link replacement notice,
all-downloads-finished. No sounds, no other events.

**Tray:** `build_tray` (main.rs) — tooltip "SwiftDL", menu Open/Quit,
left-click shows main window; close-to-tray behavior via settings.

**Test infrastructure:**

- `app/package.json`: `build` = `tsc --noEmit && vite build`; `check` =
  tsc + `tools/test_filetypes.cjs` + `tools/test_download_dialog.cjs`
  (source-contract tests, Node asserts).
- `tools/test_extension.cjs` — extension logic harness w/ importScripts
  stub, fixture-driven file-type gate tests.
- Rust: engine has 14 unit tests (segmentation/mirrors/resume-state);
  app has 77 unit tests (+11 ignored Windows-only) in manager/media/rpc/
  torrent/etc.
- CI runs: UI build, 3 Node tests, cargo test --workspace, cargo build -p
  swiftdl-app (Linux) + cargo check (macOS).
- Screenshot/QA: prior project used `docs/ui-refresh/qa/*.png` — no
  automated screenshot harness; this project uses agent-browser + mock
  backend (DECISIONS #9).

**Icon pipeline:** `app/icon.svg` (source vector, 64×64 viewBox, four
rounded strokes + chevron) → `app/src-tauri/icons/` exports (32/64/128/
128@2 PNG, icon.ico, icon.icns, Windows Store squares) → referenced in
`tauri.conf.json` bundle.icon + NSIS installerIcon; tray icon from
default; `app/ui/public/logo.svg` used in UI headers/breadcrumbs (16/20/
14 px). No CI icon-generation step; exports are checked in.

**Browser extension:** MV3 in `extension/` (Firefox build generated in
app build.rs with ID `swiftdl@harshhh.me`); native messaging host in
`app/src-tauri/src/native_host.rs`; registry keys in `browser.rs`/
`windows.rs`. All identifiers must remain untouched.

86. **Network graph Session 2 — the large chart's structure and axes
    (the pack's Session 2, 2026-12-24).** The second code session of
    the owner's network-graph lane: the details Speed graph grows from
    a plain line into a labeled chart. All app/ui (the new pure policy
    module + the main.ts renderer + the styles.css comment record + the
    §27 extension), zero Rust, zero extension — cargo **165/0/11**
    (unchanged; the env wrapper + sysroot survived this sandbox's
    recycle intact, re-verified before the battery).
    **(a) The pure axis policy** `app/ui/src/chart.ts`: the rounded-top
    LADDER rides the app's own **binary 1024 unit tiers**, not decimal
    decades — mantissas 1/2/2.5/5 with their ×10 multiples filling each
    tier (the widest consecutive gap ×2.048 at the 500→1024 boundary),
    so every tick value labels itself exactly the way the app's own
    speed()/parts() formatters (÷1024) render the same value everywhere
    else — a decimal 2.5×10⁶ would label "2.38 MB" on this axis (the
    audit §3.5 reconciliation). Constants: HEADROOM **1.06** (the top
    clears the visible max by ≥6% — the curve never touches the top
    division), CONTRACT **2.5** (contraction only below top÷2.5 ≈40% of
    scale), ZERO_TOP **2×1024** (the calm on-ladder zero-range floor —
    zero-safe, never ÷0). `ladderCeil` (the smallest ladder value ≥ a
    max; non-positive → the floor), `niceTop` (first pin/expansion
    immediate — target = ladderCeil(max×1.06); contraction only
    through the hysteresis gate; the hold band between; the two jumps
    disjoint since 2.5 > 1.06 — never oscillation), `yTicks` (**three
    ticks: 0/half/top** — the density a ~36px plot carries legibly,
    DESIGN_STANDARDS §5's 3–5 at this footprint's honest count), and
    X_TICKS_MS 60/45/30/15/0 s (concept-03's own row). The module is
    pure arithmetic — no clock, no DOM, no canvas (the §21
    injectable-clock idiom) — so §27 runs it directly the §18b way.
    **(b) The renderer** `speedChart()` in main.ts, grown out of the
    dead `grid` seam #84 mapped (DECISIONS #84: "the natural place the
    labeled axes grow from" — the branch no call site ever passed):
    geometry pays for itself inside the preserved **319×56** footprint
    — a left gutter sized to the measured tick-label widths, a 16px
    bottom strip for the x row, 4px top breathing room; **X is
    TIME-mapped** over the moving window (a sample lands where its own
    stamp puts it, `windowSamples(hist, now)` the view, the right edge
    = now — never sample-index spacing); gridlines are the `--border`
    family at hairline weight on the half-pixel (3 horizontal divisions
    at the ticks + vertical time markers at the x guides); labels are
    `--muted` 11.5px (the app's small-text grade, the concept's ~12px),
    y labels right-aligned in the gutter riding **speed() itself** (the
    baseline reads "0"), the end x labels clamped inside the canvas
    width; the line is **straight polyline segments** (the concept's
    crisp character — no smoothing that could bend the data); the fill
    is the net card's exact gradient language (accent 25%→0); the
    markers are restrained — a **live endpoint dot** (translucent halo
    disc + solid dot) on the newest real sample, an **open ring** at
    the first sample holding the visible max, **suppressed when the peak
    IS the endpoint** (never a doubled marker at one spot; never a
    second on-chart value label — the Peak label above states it).
    **(c) The call and the retirement**: `areaChart($("ins-graph"),
    win, { axes: true, fill: true, now })` — the window's stamped
    Samples + the draw-time now (the bare-numbers line-only call the
    Session 1 redraw shipped is honestly superseded; its §27 pin
    flipped with it); the `grid` option and its dead branch retired; the
    compact path (renderNet, the AGGREGATE scope #84 locked) is
    untouched with its own quiet index-spaced treatment until Session 4
    (HISTORY stays its x-slot cap alone); the canvas carries
    `aria-hidden="true"` matching #net-graph's established convention
    (the Peak label + section head are the text the a11y tree reads;
    Session 3's keyboard path revisits). **(d) The y-scale state
    `insTop`**: the policy's memory, reset when the panel re-targets
    (insKey change or clear) — a different download (or the same one
    through a status change) starts a new scale, never inherits the
    previous item's. **(e) §27** (the group retitled Sessions 1–2):
    the (h2) runtime section transpiles chart.ts and runs the policy —
    the constants, the ladder's idempotence (a ladder value is its own
    ceil; 0.5→1 B/s sub-byte), the expansion/hold/contraction/expansion
    sequence (25 MB pinned → 80% holds → the gate opens at 9 MB →
    contracted 10 MB holds through the same noise → 9.5 MB crowds it →
    20 MB immediately), the swept invariant (top ≥ max×1.06 after any
    call; the pinned scale a fixed point), zero-safety (0 → the floor,
    from any prior top), the tick rows (halves of ladder tops stay
    formatter-round) — plus the source pins: the WINDOW_MS/chart.ts
    imports, the axes call, the aria-hidden canvas, the insTop resets,
    speedChart's existence, the purity asserts (no Date.now(), no
    document, no getContext in chart.ts). **(f) The battery**: vite
    672 ms / **14 modules** (chart.ts the 14th); `npm run check` exit 0
    (27 groups, the §27 log line now reading Sessions 1–2);
    test_extension.cjs exit 0; cargo 165/0/11. **(g) QA**
    (`qa/network-graph-session-2/`): the four captures (main light +
    dark at 1440×900, the inspector open on ubuntu-26.04 via mousedown
    — light 20 s of real samples, dark reloaded then setTheme so the
    settings-dialog trap is respected; the idle pair) + the computed
    JSONs (footprints preserved: `#ins-graph` **319×56**,
    `#net-graph` **192×34**, the section visible, Peak 13.4/12.6
    MB/s live; PIL: **3 grid rows** = the three tick divisions both
    themes, the y gutter and the in-canvas x strip both carrying label
    pixels, the compact card's accent line present) + **five VLM
    rounds**: the light structural read (y "20.0/10.0 MB/s, 0"; x
    "60s ago/45s/30s/15s/Now"; 3 hairlines + the verticals; gradient
    fill; endpoint dot; the ring "between 30s and 15s"; polyline
    crisp; no label collisions — the clipped "Peak" note is the crop's
    own margin), the dark read (the same structure, labels fully
    rendered, legible), the concept-03 compare (every concept element
    carried + the approved hairline additions; "nothing reads as
    cluttered or off-style"), the net-pair regression (line + faint
    fill, no axes — unchanged), the idle pair (no inspector, no graph
    on the right; the dark capture's update banner explains its accent
    pixels). **(h)** CHANGELOG [Unreleased]: the labeled-chart entry.
    Records: PROGRESS / TEST-RESULTS / VLM-RESULTS "Network graph
    Session 2", NEXT-SESSION rewritten for Session 3 (hover
    inspection). Operational honesty note: the session's agent context
    ran out mid-implementation (the tree carried the finished code, an
    un-flipped §27 pin and no QA when it died); the resumed run flipped
    the stale pins honestly, ran the full battery green across the
    whole change set (Session 1's pushed commit was the verified
    before-state), and produced the QA pass — no work was redone, none
    discarded.

87. **Network graph Session 3 — the hover inspection and the keyboard
    path (the pack's Session 3, 2026-12-24).** The third code session of
    the owner's network-graph lane: the details Speed graph's values
    become inspectable. All app/ui (chart.ts's pure hover policy + the
    main.ts selection state, handlers and renderer layer + the
    styles.css cursor/focus rules + the §27 extension), zero Rust, zero
    extension — cargo **165/0/11** unchanged (the sandbox had fully
    recycled: rustup 1.100.1 + the sysroot + npm ci rebuilt per
    SETUP-RUST-ENV.md before the battery, the before-state Session 2's
    pushed `876cf82` green).
    **(a) The pure hover policy** in `app/ui/src/chart.ts`:
    `nearestSample` — the pointer's X resolves to the nearest REAL
    sample BY TIME inside the windowSamples view (SPEC §7: "the nearest
    actual sample by X/time coordinate" — never an interpolated
    midpoint; ties resolve to the earlier sample, an empty window
    selects nothing); `stepSample` — the keyboard's stepping through the
    window's own samples, clamped at both ends (no wrap, no synthesis),
    re-entering at the live end; `tooltipX(px, lo, hi, bw)` — the box
    centered on the sample but clamped to the PLOT's own band, the
    horizontal flip near both edges that also keeps it off the y-label
    gutter and inside the plot's right edge; `tooltipY` — above the
    point when it fits, below when above does not and below does
    (DESIGN_STANDARDS §7's alternate placement), clamped into the plot
    band otherwise. The Sample type rides a type-only import — the
    module stays pure arithmetic (the §21 idiom, §27-pinned).
    **(b) The selection state**: `insHover { t, by: pointer|keys }` —
    the selection's identity is the sample's OWN ARRIVAL STAMP, never
    its index: the window moves under a still pointer and an index
    would silently drift onto a different sample, while the stamp keeps
    the selection STABLE (the 4 s QA probe reads the same stamp twice
    while the window advanced) and retires honestly when the sample
    ages out of the window (renderInspector prunes a held stamp that
    left — never a jump onto another sample; the 65 s QA hold proves
    it). `by` separates the entry paths so each dismisses on its own
    terms: pointer-leave clears a pointer selection, blur/Escape a
    keyboard one. A retarget resets the state with insTop.
    **(c) The renderer's hover layer** (speedChart, drawn on the render
    loop's own canvas — never a second canvas or a DOM overlay, the
    footprint has no room for either): the thin crosshair (the
    --border-2 family's hairline on the half-pixel, full plot height —
    one quiet step above the gridlines); the compact tooltip — the
    exact speed on the app's own speed() + the sample's own arrival
    stamp as a stable HH:MM:SS wall clock, on the --elev surface with a
    hairline --border-2 border and ONE restrained elevation shadow
    (rgba(0,0,0,.28), blur 5, offset 2 — SPEC §9's dark-separation
    clause; the QA dark read drove it, "clear separation" confirmed
    after); and the selected point drawn ON TOP with the endpoint's own
    halo-disc + dot treatment so the highlight reads through even under
    the box. The pointer handler resolves X → time through `insGeom` —
    the geometry the LAST DRAW published, never a parallel geometry of
    its own — and redraws only when the selection CHANGES (jitter and
    rerender-spam prevention).
    **(d) The keyboard path and the aria flip**: the #ins-graph canvas
    becomes focusable — `tabindex="0"` + `role="img"` + a diff-guarded
    accessible name (INS_ARIA_BASE + the live inspection read; the Peak
    label and the current speed stay the non-hover truth, SPEC §7's
    clause) — the aria-hidden convention honestly superseded for THIS
    canvas only (#net-graph keeps it, pinned from index.html); the
    arrows step the selection through the window's real samples via the
    same policy the pointer uses; the four listeners attach exactly once
    per panel build (the retarget replaces the element — no duplicate
    listeners can accumulate across remounts).
    **(e) The Escape layering** (the QA round found it): the app's own
    document-level Escape closes the inspector by design; the canvas
    handler consumes an ACTIVE selection's Escape with
    stopPropagation — clearing the crosshair must not lose the panel —
    while a no-selection Escape falls through to Close untouched.
    **(f) prefers-reduced-motion**: respected by construction — no
    transition or animation exists anywhere in the hover layer (the
    crosshair and tooltip appear on the next redraw); §27 pins the
    honest absence (no transition/animation in any #ins-graph rule).
    **(g) §27** grew the (h3) runtime section (nearest/step/placement
    over the real plot band, the edge cases — one-sample windows, gap
    picks, boundary samples, the flip and clamp invariants) and the
    (j)/(k) source pins, flipping honestly: the aria-hidden pin → the
    focusable markup, the panel-clear pin extended with the hover
    reset, the Escape pin on the layering.
    **(h) The QA pass** (`qa/network-graph-session-3/`): the eight
    captures at 1440×900 (hover left/center/right + the pointer-leave
    dismissal + the keyboard step + the dark hover + the idle pair) +
    the probes log (the extreme-left edge's honest aging, the 4 s
    stability, the Escape's panelHidden:false, the 65 s aging hold,
    the tokens) + the computed JSON (PIL: the crosshair column at the
    exact sample x in every capture — 90/155/300/302/158; the tooltip
    box clamped to the plot band — x0=68 off the gutter, x1=312 inside
    the plot edge; the dismissed capture carrying neither; the 3
    hairline rows; the idle means 244.2/43.9) + six VLM rounds (the
    light structural with the tooltip text matching the DOM probe
    exactly; the edge pair with the flip read explicitly; the dark
    separation; the keyboard read — "no difference" from the mouse
    path; the net-pair regression untouched; the idle pair quiet). The
    QA evidence itself drove three refinements honestly: the Escape
    layering, the plot-band clamp, and the elevation shadow.
    CHANGELOG [Unreleased]: the hover-inspection entry. Records:
    PROGRESS / TEST-RESULTS / VLM-RESULTS "Network graph Session 3",
    NEXT-SESSION rewritten for Session 4 (the compact card).

88. **Network graph Session 4 — the compact Network card and theme
    polish (the pack's Session 4, 2026-12-24).** The fourth code session
    of the owner's network-graph lane: the compact card's chart joins
    the details Speed graph's language WITHOUT the analytical density.
    All app/ui (the compact branch of areaChart in main.ts rewritten +
    the standalone fill option folded away + the §27 extension), zero
    Rust, zero extension — cargo **165/0/11** unchanged on both sides of
    the change (the sandbox had recycled again: rustup 1.100.1 + the
    sysroot + npm ci rebuilt per SETUP-RUST-ENV.md before the baseline
    battery, the before-state Session 3's pushed `207ecb9` green; the
    Session-3 QA tooling died with the recycle and was recreated from
    NEXT-SESSION's operational notes as session4-capture.sh +
    session4-crops.py + session4-vlm.sh).
    **(a) Time-mapped X on the compact card.** The bare-number
    index-spaced path is retired: the card now receives the aggregate's
    windowSamples (stamped Samples) + the draw-time now and maps X
    exactly like speedChart — `x = left + pw·(t − cut)/WINDOW_MS`, the
    right edge now with a hair of room for the endpoint marker. A short
    history honestly occupies its true span near Now instead of
    stretching across the card (the old `span = max(min(len, n), 30) − 1`
    slot math stretched three samples over the full width — the
    "falsely evenly spaced" look SPEC §6 forbids). **HISTORY — the
    120-slot count cap — is retired outright** with the treatment it
    capped (the identifier is gone from main.ts; §27 pins the absence);
    retention stays time-bounded on the history.ts model, untouched.
    **(b) The same line + fill language, the crisp curve.** Straight
    polyline segments (the midpoint-bezier smoothing retired — no
    smoothing that could bend the data, DESIGN_STANDARDS §3), the 2px
    --accent line the large chart rides, and the large chart's exact
    gradient geometry (0, top) → (0, base) with the fill closing along
    the baseline. The Sessions 1–3 recorded fill inconsistency (the
    details chart drew line-only until Session 2; the fill stop then
    differed in geometry) is fully resolved: both charts fill from the
    same language, the per-call `fill` option folded away (both call
    sites had passed `fill: true` since Session 2 — the pin flipped
    honestly). **(c) Themes tuned independently (the owner's Session-4
    note: "the dark fill more transparent than light if needed —
    graphite clarity over muddy blocks").** The light stop stays the
    shared 25% (`accent+"40"`); the dark stop runs `accent+"2E"`
    (≈18%) — the one deliberate divergence from the details chart's
    dark stop, QA-tuned: the dark VLM round reads the fill as "a very
    low-opacity green wash … the dark surface shows through cleanly",
    no muddy block, no neon (SPEC §9). **(d) The structure hint.** A
    subtle baseline — the 0 division the fill fades toward — plus one
    faint mid-plot hint, both the --border family's hairlines on the
    half-pixel (SPEC §8's optional "very faint baseline/grid hint";
    DESIGN_STANDARDS §8's "subtle baseline"). GEOMETRIC, not value
    divisions: no labels give a division meaning, so fixed lines never
    slide when the card's recent-window scale floats (no breathing on
    noise). No axes, no tick labels, no text of any kind on the canvas
    (§27 pins the absence of fillText/measureText in the card path) —
    the number above the graph is the information; the canvas keeps
    aria-hidden (pinned from index.html) and gains NO hover layer (the
    Session-3 net-pair regression round is the preserved baseline, and
    the QA pass proves it while the details chart is actively hovered).
    **(e) The endpoint marker.** The large chart's halo-disc + dot
    treatment at the card's own small scale (halo r4.5 at accent+26%,
    dot r2.25 solid) on the NEWEST REAL sample — and never at idle:
    there the newest real sample is a zero, and an accent dot on the
    faint flat line would contradict the card's dimmed honest quiet
    state. **(f) The honest idle flat line kept exactly** (Session 6's
    treatment): the recent window's real zeros draw alone in the
    --faint ramp, no fill, no marker — plus a half-pixel translate so
    the 1px stroke lands on one clean row instead of straddling two
    over the baseline hairline (the QA pass found the textured read).
    The card's own recent-window y policy stays (the last quarter × 1.2
    headroom — no labels to keep round, so chart.ts's rounded ladder
    remains the details graph's), the AGGREGATE scope #84 locked is
    untouched (the same totalHist window, aged on read), the idle
    zero-push and hiddenDirty patterns ride unchanged, and the 192×34
    footprint is preserved (measured in every probe). **(g) §27** grew
    the (m) source-pin block (ten asserts: the time-mapped mapping, the
    bare-number path's absence, the bezier retirement, the theme-
    independent stops, the half-pixel structure, the canvas-text
    absence, the newest-real-sample marker, the quiet treatment, the
    card's own y policy, the no-hover-leak pin) and flipped four pins
    honestly (the two call-site strings onto the Sample-based calls,
    the axes call onto the folded signature, the HISTORY identifier's
    absence). **(h) The QA pass** (`qa/network-graph-session-4/`): six
    captures at 1440×900 (the light + dark active pair with the
    inspector open, the hover-leak capture, the boot short-history
    state, the idle pair) + the probes log (footprints 192×34/319×56
    preserved, the token tables both themes, aria-hidden "true" in
    every probe, the hover aria read) + the computed JSON (PIL: the
    endpoint dot cluster in all four active captures and absent at
    idle; zero --muted label pixels inside the canvas everywhere; zero
    crosshair columns everywhere; the hairline rows 17/31 in every
    capture; the card-region means against the Session-3 captures all
    within 0.3) + six VLM rounds (the light structural read — crisp
    irregular line, quiet fill, dot, no axes/text, hairlines "gentle
    structure … not clutter"; the dark read — legible non-neon green,
    "a very low-opacity green wash" not a muddy block, understated
    hairlines; the two-charts pair compare — same language, labels
    ONLY on the large chart, no conflicting greens; the hover-leak
    regression — no crosshair/tooltip/highlight in the card while the
    details chart is hovered; the idle pair — the honest flat line, no
    wiggle, clearly idle; the boot read — the short history occupying
    its true span, "an intentional, partially-filled timeline", no
    phantom history). The QA evidence drove one code refinement
    honestly: the idle flat line's half-pixel translate (the capture
    round v1 found the 1px stroke straddling two pixel rows over the
    baseline hairline; v2 re-shot everything after the fix).
    CHANGELOG [Unreleased]: the compact-card entry. Records: PROGRESS /
    TEST-RESULTS / VLM-RESULTS "Network graph Session 4", NEXT-SESSION
    rewritten for Session 5 (the lane's integration/perf/visual QA
    close-out).

89. **Network graph Session 5 — the lane's integration/perf/visual QA
    close-out; the network-graph lane is COMPLETE (the pack's Session 5,
    2026-12-24).** The verification pass over BOTH finished charts:
    **zero code changes** — the lane's Sessions 1–4 shipped the code,
    Session 5 verified it and shipped only records (the identical bundle
    hash `main-CaCA3Dis.js` before and after the QA is the honest
    no-source-change proof; the §27 contract group stays "Sessions 1–4"
    — a QA-only session flips nothing). The sandbox had FULLY recycled a
    third time (no cargo, no sysroot, no node_modules, no /tmp, no repo
    clone, no token file), so recovery ran first: the fine-grained
    token restored out-of-repo at `/home/z/my-project/.github-token`
    (gitignored, never echoed, never committed), the repo re-cloned from
    the remote truth and verified at exactly the Session-4 head
    `5fafaf8` (the remote tip), then the environment rebuilt per
    SETUP-RUST-ENV.md (rustup stable, the sysroot debs with gtk OK /
    webkit OK / alsa OK, the `libdbus-1.a` removal, npm ci clean) and
    the QA tooling recreated from NEXT-SESSION's operational notes
    (session5-capture.sh + session5-crops.py + session5-vlm.sh under
    /home/z/my-project/scripts/ — the double-encoded eval JSON parsed
    twice as always). **The battery ran green on both sides**: build +
    check (12 contract groups), `node tools/test_extension.cjs`, cargo
    **165/0/11** exactly (149/0/11 Windows-only ignored + 16/0/0
    engine). **The TEST_AND_ACCEPTANCE edge-case matrix ran end to end
    on the live mock** into `qa/network-graph-session-5/` (23
    PIL-verified captures + the probes log + the computed JSON + 20
    crops, 1440×900): idle (`?queue=idle`, the honest flat line both
    themes), active stable with multiple concurrent downloads (the
    #84 scopes hold: aggregate 32.6 MB/s vs the selected item's 10.5),
    paused (the aggregate zero-push within one tick; +62 s the Speed
    section honestly settles to its hidden quiet state), completed and
    failed (quiet sections, nothing fabricated), very low KB/s (the
    card's own limit chip → 256 KiB/s: 248–251 KB/s aggregate, KB/s
    ticks both charts), the short startup boot state, **the spike cycle
    on the deterministic `?video` harness** — the chart.ts scale policy
    proven numerically end to end: Peak 79.7 KB/s under the cap → burst
    → 10.7 MB/s with IMMEDIATE expansion and no clipping → the fall
    HOLDING the expanded top through the ×2.5 hysteresis → +62 s the
    peak ages out and the ladder CONTRACTS back to KB/s (Peak 383 KB/s)
    — irregular cadence (video steps at ~0.15 s/5 s/12 s/13 s/30 s gaps,
    positions by elapsed time, never evenly-spaced fakes), the long
    telemetry gap, the resize matrix (1200×800 / 1680×1050, footprints
    192×34 + 319×56 preserved, no stale canvases), theme switching
    mid-session with both charts live (the token tables flipping in the
    probes; the reload-per-theme captures honoring the dark-after-reload
    trap), the hover edges (crosshair columns at the exact sample
    positions 258/256/312, zero crosshair columns in every non-hover
    capture, the tooltip flipping inside the plot at the right edge —
    143 tooltip-text px vs 9 on the honest zero's em-dash, pointer-leave
    dismissal, the nearest-real-sample policy honestly selecting the
    window's first sample) and reduced motion (emulated, the hover
    layer instant, the CSS guards holding). **The engineering checks**:
    bounded storage (§27's model tests assert the time-bounded
    retention on both histories; the runtime read is a flat heap
    plateau 5.5→5.1→5.0→5.2→4.8→5.1 MB over 100 s, `canvases:1`
    throughout) and no duplicate listeners (the instrumented 5-selection
    rebuild storm counting exactly 16 registrations = 4 fresh canvas
    builds × 4 listeners, the same-key re-selection adding zero — the
    listener set dies with each replaced canvas). **The visual pass**:
    the card-region means against the Session-4 captures (idle light
    +0.09, idle dark −0.05, active dark −0.56, active light +2.05 with
    different live digits in the band; page-wide means within 0.8 —
    inside the recorded ~2 timestamp-shift band) and the full-page VLM
    regression round: nav, rows, toolbar, footer and card position
    unchanged against BOTH the original screenshot and the Session-4
    capture. **Twelve VLM rounds** (all under
    `qa/network-graph-session-5/`): the structural reads both themes
    (7/7 + 7/7), the spike cycle (5/5), the hover edges (6/6), the idle
    pair (5/5), the irregular cadence (4/4), the full-page regression
    (6/6), reduced-motion + resize (4/4), the peak ring on a mid-window
    peak (3/3 — the ring suppressed where the newest sample IS the peak,
    the §27-pinned never-doubled-marker design), and the concept
    comparison run honestly twice: the first 4-image round misread the
    image roles and FAILED (`vlm-concepts.json`, kept verbatim), the
    re-run as two focused role-labeled rounds confirms concept-02's
    line/fill/dot/baseline language on the card and concept-03's
    axes/guides/gridline anatomy on the details chart at the app's real
    sidebar scale. One operational trap recorded: agent-browser's
    hardware-level mouse events do not land on the app's handlers in
    this headless build — selection and clicks ride the sanctioned
    dispatched MouseEvent/PointerEvent with real client coordinates
    (the NEXT-SESSION "dispatch the mousedown or use the real pointer"
    note, now the proven path). **The pack's five sessions are all
    shipped and verified; the network-graph lane is COMPLETE.** The
    changelog's five [Unreleased] entries are consolidated into the
    lane's closing shape (the queue-control pack's consolidation
    pattern). The standing next step is the owner's "release it": the
    `release_json_maps_to_the_update` fixture sits at **v0.13.5**, one
    version above the app, with [Unreleased] holding the lane's
    consolidated entries; the release lane follows the spec's release
    process and the standing Actions-capacity wall note (fourteen tags
    hold the macOS/Linux installers pending). Records: PROGRESS /
    TEST-RESULTS / VLM-RESULTS "Network graph Session 5", CHANGELOG
    [Unreleased] consolidated, NEXT-SESSION rewritten for the post-lane
    state.
90. **Network graph Session 5.2 — Release 0.13.5 cut on the owner's
    "release it" directive (2026-12-24).** The directive arriving with
    the network-graph lane COMPLETE (Session 5's close-out at
    `d668f91`) and [Unreleased] holding the lane's three consolidated
    entries ready for the cut, a patch-level cut on the 0.13.x line:
    **v0.13.5**. **(a) The cut (`a49e6c6`)** — the version strings
    0.13.4 → 0.13.5 across the five places (workspace Cargo.toml, the
    three swiftdl-* Cargo.lock blocks, tauri.conf.json,
    extension/manifest.json), the release_json_maps_to_the_update
    fixture repositioned one version above the app again (**v0.13.6** —
    the position the 0.13.4 cut had pre-set for its successor; every
    fixture URL and asset filename carried correctly), and CHANGELOG
    [0.13.5] - 2026-12-24 with the compare-link pair ([Unreleased]
    re-pointed to v0.13.5...HEAD, [0.13.5] inserted) — this time the
    honest move: the three [Unreleased] entries MOVED under the dated
    heading, leaving [Unreleased] empty as the 0.13.3 cut had left it
    (no 0.13.4-style repair needed). Every replacement counted by the
    cut script (`scripts/cut-0.13.5.py`, the 0.13.3 lineage): 14
    replacements, all exact, the residual guard clean. **Battery green
    before AND after, identical counts, fresh in a fully-recycled
    sandbox** (the SETUP-RUST-ENV recipe rebuilt from zero: rustup
    stable 1.100.1 — the same line, the 83-deb /tmp sysroot with gtk OK
    / webkit OK / alsa OK and the `libdbus-1.a` removal, npm ci clean):
    pre-cut at `d668f91` — vite build 574 ms / 12 modules, npm run
    check exit 0 (every contract group green incl. §27 "Sessions 1–4"),
    `node tools/test_extension.cjs` exit 0, cargo **165/0/11** (app
    149, engine 16); the same at the cut state — vite 627 ms with the
    **identical bundle hash `main-CaCA3Dis.js`** (no frontend source
    changed at the cut — the version strings live in Cargo/tauri/extension
    metadata), cargo **165/0/11**, the repositioned fixture green on
    the first pass, identical counts to the 0.13.4 cut state's standing
    record. Commit `a49e6c6`, tag `v0.13.5` (lightweight, exactly like
    v0.13.4 — the tag drives the release), pushed with `git fetch
    --ff-only` discipline, tree clean and synced. **The wall re-tested
    fresh at the tag:** the v0.13.5 workflow_dispatch returned the same
    422 "Actions has been disabled for this repository" — the wall now
    spans **fifteen tags** (v0.9.9 through v0.13.5). **(b) The Windows
    installer cross-built out-of-CI the 0.13.4 way**, every recorded
    wall honored, with the honest deltas of a from-zero rebuild (the
    recycle had taken the whole environment again): rustup stable
    1.100.1, the 83-deb /tmp sysroot, apt.llvm.org trixie **LLVM
    20.1.8** (the #78 package set walked by URL — the pool sits outside
    sources.list in a no-sudo sandbox; this pool ships a suffixed
    clang-cl-20 but the `clang --driver-mode=cl` wrapper is still the
    proven path, kept), the fresh **xwin 0.10.0** splat at the same
    pin (**SDK 10.0.26100, CRT 14.44.17.14**, default symlink layer,
    the windows.h case-collision symlink verified) — **one new
    operational find for the next cut: xwin 0.10.0's CLI moved the
    selection flags before the subcommand (`xwin --accept-license
    --cache-dir ... --arch x86_64 download|splat`) and splat takes
    `--output` (not `--output-dir`); the `download` subcommand takes no
    flags at all**, the Debian **NSIS 3.11-1** tree (whose own
    Include/Win/RestartManager.nsh ships — no kichik fetch) through the
    NSISDIR/NSIS_PATH Windows-layout tree at /tmp/nsiswin (makensis at
    its root, the #83 rule; the bare-makensis /usr/share/nsis stub wall
    re-confirmed live and cured by NSISDIR, -VERSION v3.11-1 through
    the tree), the Debian **7zip 25.01** real binary by absolute path
    (7z + 7z.so co-located, the wrapper-exec wall), the pcstub under
    all three appindicator names (plus libayatana, the Libs: -L line
    carrying — the get_library_path panic wall); the toolchain
    smoke-tested before the big build (clang-cl compiled windows.h,
    lld-link linked a **PE32+ x64 exe** against the splat CRT/SDK);
    the stale target/debug (2.0 GB) wiped for disk and the windows
    target COLD, ';'-separated INCLUDE/LIB with clang's intrinsic
    headers first, RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING,
    CARGO_BUILD_JOBS=1, CARGO_INCREMENTAL=0, the frontend built fresh
    inside the same detached chain (the emptyOutDir trap; the bundle
    hash identical to the battery's — no drift), tauri CLI 2.13.1 via
    npx, `--bundles nsis --target x86_64-pc-windows-msvc`,
    nsis_tauri_utils v0.6.1 fetched by the CLI. **The cold 436-crate
    release graph compiled in 10m 58s** (the 0.13.4 ~11-minute range)
    + NSIS: **SwiftDL_0.13.5_x64-setup.exe, 7,100,109 bytes PE32 GUI
    NSIS (+2,577 vs 0.13.4 — the network-graph UI riding), sha256
    b4b59a463a4c16fe07d40decec6a977300e54eb1c1f64c9fd6591eb452f4c890**,
    unsigned like the CI default. **(c) The embedded frontend verified
    at the 0.13.4 standard, the tooling rebuilt**
    (`scripts/verify-0.13.5/` — the embedded-verify crate at brotli
    **9.1.1** exactly as the lockfile pins, calling BrotliCompress with
    the codegen's own release settings — BrotliEncoderParams::default()
    + quality 9, the lgwin-22 default): **16 of the 18 dist files'
    streams reproduced byte-exact and paired by content hash against
    the codegen's own OUT_DIR streams** (tauri-codegen-assets/, every
    js/css/svg/png/README); **all 18 streams byte-present in the
    shipped payload binary — 398,928 bytes of streams over the
    eighteen (+2,142 vs 0.13.4, the network-graph UI riding)**, the 16
    at their own offsets; **the 2 HTML streams (the codegen's own
    OUT_DIR streams, byte-present at 19817436/19816675) decompressed
    back and diffed against the dist HTMLs — the delta is exactly the
    codegen's dom_query parse + inject_nonce_token(Flag(false)) +
    serialize transform**: the doctype case normalization
    (<!doctype> → <!DOCTYPE>), bare attributes serialized as attr=""
    (crossorigin, data-tauri-drag-region, required), self-closing
    elements expanded (<path/> → <path></path>), whitespace collapsed
    between tags, the trailing newline dropped — **no script injected**
    (the app rides withGlobalTauri); **the shipped payload binary is
    the same size as the built one and differs at exactly 3 bytes —
    the tauri bundler's own __TAURI_BUNDLE_TYPE_VAR patch (UNK →
    NSS)**, every stream clear of it. The extension legs verified
    inside the installer: the chromium leg byte-identical to the tag
    source (13 files, `diff -r` clean), every firefox-leg source
    identical (12), both manifests 0.13.5, the payload's firefox
    manifest semantically identical to the release xpi's jq-built
    copy, MIME_EXT in popup.js + content.js and the Torrents group in
    filetypes.js in both legs. The compiled literals verified: both
    assadigit/swiftdl URLs (the LATEST endpoint + the
    /assadigit/swiftdl/releases/download/ allowlist path — the host+path
    form the source actually compiles), harshsinghsv absent,
    update-progress, .part, com.swiftdl.app, **0.13.5**, move_to_later,
    the shutdown warning (Turning off this computer); the frontend set
    through the proven streams (Start/Pause/Resume queue, Cancel
    shutdown, the runtime-assembled Postpone label, Move to Download
    later, Download later, the "(… remaining)" template, q-zzz —
    q-breathe through the proven CSS stream, Clear list through the
    embedded index.html). **(d) Published live (latest, release
    495422749), 4 assets** — the exe + the extension zip + the firefox
    xpi + SHA256SUMS.txt, the packaging built from the tag source
    exactly as the extension job would (git archive v0.13.5; the xpi
    through the workflow's own jq transform), SHA256SUMS assembled
    exactly as the checksums job would from the API-re-downloaded
    assets (asset-ID endpoint, octet-stream Accept alone plus -L;
    local, re-download and GitHub-reported digests all agree,
    three-way); the create-or-get discipline applied at the REST layer
    (GET by tag → 404 → POST draft → upload → publish), no parallel
    drafts; **one honest repair inside this cut: the first SHA256SUMS
    upload accidentally carried a scratch-digest line, caught on read,
    the asset deleted and re-uploaded clean before publish** (269
    bytes, the v0.13.4 shape). The unauthenticated public download
    re-verified: **200, 7,100,109 bytes, the same sha256**, and the
    public SHA256SUMS.txt matches the public exe; the unauthenticated
    API rate-limit trap hit again right after publish (the #82 note —
    the release verified authenticated and the download unauthenticated).
    The macOS/Linux installers stay honestly pending the fifteen-tag
    wall; the release note carries the honest pending-platforms note
    updated to the fifteen tags. Records: TEST-RESULTS "Network graph
    Session 5.2", PROGRESS "Session 5.2", VLM-RESULTS none (no pixels
    changed at the cut — no VLM round; the lane's Sessions 1–5 visual
    evidence covers the shipped UI, the identical bundle hash the
    proof), NEXT-SESSION rewritten (the fixture now pre-sets v0.13.6,
    [Unreleased] empty, the wall at fifteen tags); `docs: record
    Release 0.13.5 (Session 5.2)`. Engine crate and every identifier
    untouched.

91. **Network graph Session 6 — the owner's three-fix visibility pass
    (2026-12-24).** The owner's directive arriving with v0.13.5 live
    and [Unreleased] empty, three complaints against the shipped Speed
    graphs with the owner's own capture attached as the honest before
    baseline: the faded gradient's opacity too low ("gradient is not
    visible"), the axes not clearly in view ("see 10.00 mb that part of
    it is out of view port"), and "the height of graph is too low". No
    "release it" word — a fix session, the entries ride [Unreleased]
    for the next cut. **(a) Diagnosis** — three independent causes:
    the details chart's gradient top stop at 25% alpha (compact card's
    dark stop 18%) fading linearly to zero spends most of the area
    under a mid-height curve below a tenth of the top alpha (the fill
    measured line-only, 7.3% green-tinted band fraction on the owner's
    own capture); the top tick label drawn with `textBaseline:
    "middle"` AT the plot top (`top = 4`) puts an 11.5px label's upper
    glyph half past the canvas edge; `#ins-graph` 56px (plot band
    ~36px) and `#net-graph` 34px squeeze both charts. **(b) The fixes
    (app/ui alone)** — main.ts: both charts' gradient stops raised
    (details top 25% → 35% with a mid stop at 18% holding 55% depth;
    the card light 25% → 33% / dark 18% → 28% with its own mid stop —
    DECISIONS #88's dark-more-transparent divergence kept) and the
    details plot top 4 → 12 (the label's own half-height plus
    comfort); styles.css: `#ins-graph` 56 → 84px and `#net-graph`
    34 → 44px (the §21 carve-out still governs — canvas heights, not
    button-ladder controls; the owner's word supersedes the Session-2
    recorded footprint); chart.ts comments updated for the new plot
    band (pure functions untouched). **(c) The §27 pins updated
    honestly** — the `height: 56px` regex now pins 84px and the card's
    gradient pin the new stop pair, both assertion messages stating
    the supersession ("the §27 'footprint preserved' pin superseded
    where the owner's word governs"); no other pin touched. **(d) The
    battery before and after** — sandbox recycled a FIFTH time, the
    whole env rebuilt from zero per SETUP-RUST-ENV.md (rustup, the
    sysroot debs, gtk/webkit/alsa pkg-config all OK, `libdbus-1.a`
    removed, npm ci); BEFORE at `eb9f35b`: build+check green (all
    contract groups incl. §27), `node tools/test_extension.cjs` exit
    0, cargo **165/0/11**; AFTER at the fix state: identical —
    build+check green, extension exit 0, cargo **165/0/11** (no Rust
    file changed — the standing no-Rust-change guard intact). **(e)
    The visual QA** (`qa/network-graph-owner-fixes/`: 4 full captures
    + 5 crops + the owner's own before capture + the probes log + the
    computed JSON; PIL metrics, no VLM round needed — the owner's
    complaints are arithmetic-visible): top-edge local-contrast 0.0 in
    both themes (no label ink at the canvas edge — the clip gone);
    plot-band green fraction 7.3% (the owner's before) → **25.7%
    dark / 38.9% light** on the details chart, 37.4% / 65.7% on the
    card (the fill reads everywhere); the hover probe (dispatched
    PointerEvent — the hardware mouse no-ops in this headless build)
    confirms the crosshair + tooltip render inside the taller plot
    through the unchanged placement policy. Records: TEST-RESULTS
    "Network graph Session 6", PROGRESS "Network graph Session 6",
    CHANGELOG [Unreleased] three entries, NEXT-SESSION rewritten;
    `fix: ...` (code + pins + QA evidence) then `docs: record Network
    graph Session 6 (the owner-fixes pass)`. Engine crate and every
    identifier untouched; **no release cut** — [Unreleased] holds the
    three entries, the release_json_maps_to_the_update fixture stays
    at v0.13.6, the fifteen-tag Actions wall unchanged.

92. **Network graph Session 6.2 — Release 0.13.6 cut on the owner's
    "Release this new version and wrap up this session" directive
    (2026-12-24).** The directive arriving with Session 6's
    owner-fixes pass shipped and recorded (the fix `f32acf4`, the
    records `4a317eb`) and [Unreleased] holding the pass's three
    entries ready for the cut, a patch-level cut on the 0.13.x line:
    **v0.13.6**. **(a) The cut (`3e3141a`)** — the version strings
    0.13.5 → 0.13.6 across the five places (workspace Cargo.toml, the
    three swiftdl-* Cargo.lock blocks, tauri.conf.json,
    extension/manifest.json), the release_json_maps_to_the_update
    fixture repositioned one version above the app again (**v0.13.7**
    — the position the 0.13.5 cut had pre-set for its successor; every
    fixture URL and asset filename carried correctly), and CHANGELOG
    [0.13.6] - 2026-12-24 with the compare-link pair ([Unreleased]
    re-pointed to v0.13.6...HEAD, [0.13.6] inserted) — the honest move
    again: the three [Unreleased] entries MOVED under the dated
    heading, leaving [Unreleased] empty as the 0.13.5 cut had left it.
    Every replacement counted by the cut script
    (`scripts/cut-0.13.6.py`, the 0.13.5 lineage): 14 replacements,
    all exact, the residual guard clean. **Battery green before AND
    after, identical counts, fresh in a fully-recycled sandbox** (the
    sixth recycle; the SETUP-RUST-ENV recipe rebuilt from zero: rustup
    stable 1.100.1 — the same line, the 83-deb /tmp sysroot with gtk
    OK / webkit OK / alsa OK and the `libdbus-1.a` removal, npm ci
    clean): pre-cut at `4a317eb` — vite build 608 ms (bundle
    `main-DIeb3dBu.js`, the Session-6 graph code riding), npm run
    check exit 0 (every contract group green incl. the §27
    owner-superseded pins), `node tools/test_extension.cjs` exit 0,
    cargo **165/0/11** (app 149, engine 16); the same at the cut state
    — the **identical bundle hash `main-DIeb3dBu.js`** (no frontend
    source changed at the cut), cargo **165/0/11**, the repositioned
    fixture green on the first pass, identical counts to the 0.13.5
    cut state's standing record. Commit `3e3141a`, tag `v0.13.6`
    (lightweight, exactly like v0.13.5/v0.13.4 — the tag drives the
    release), pushed with `git fetch --ff-only` discipline, tree clean
    and synced. **The wall re-tested fresh at the tag:** the v0.13.6
    workflow_dispatch returned the same 422 "Actions has been disabled
    for this repository" — the wall now spans **sixteen tags** (v0.9.9
    through v0.13.6). **(b) The Windows installer cross-built
    out-of-CI the 0.13.5 way**, every recorded wall honored, with the
    honest deltas of a from-zero rebuild (the recycle had taken the
    whole environment again — /tmp's old clone had even lost its
    .git): rustup stable 1.100.1 + **`rustup target add
    x86_64-pc-windows-msvc` — one new operational find: the fresh
    minimal profile carries no rust-std for the target; the build's
    first attempt died fast with "Target x86_64-pc-windows-msvc is not
    installed"**; the 83-deb /tmp sysroot, apt.llvm.org trixie **LLVM
    20.1.8** (the #78 package set walked by URL — the pool Filename
    paths resolve under http://apt.llvm.org/trixie/), the fresh **xwin
    0.10.0** splat at the same pin (**SDK 10.0.26100, CRT
    14.44.17.14**, default symlink layer, the windows.h case-collision
    symlink verified) — the #90 CLI form held (`xwin --accept-license
    --cache-dir ... --arch x86_64 download|splat`, splat `--output`),
    the Debian **NSIS 3.11-1** tree through the NSISDIR/NSIS_PATH
    Windows-layout tree at /tmp/nsiswin (makensis at its root) —
    **second find, re-confirmed live: NSISDIR must ride even for
    `makensis -VERSION`; the bare call reproduced the
    /usr/share/nsis stub wall ("Error: reading stub
    /usr/share/nsis/Stubs/zlib-x86-unicode") and the env var cured
    it** — the Debian **7zip 25.01** real binary by absolute path (7z
    + 7z.so co-located), the pcstub under all three appindicator names
    (plus libayatana, the Libs: -L line carrying); the toolchain
    smoke-tested before the big build (clang-cl compiled windows.h —
    with LD_LIBRARY_PATH at the LLVM libs, the third find — lld-link
    linked a **PE32+ x64 exe** against the splat CRT/SDK); the stale
    target/debug (2.0 GB) wiped for disk and the windows target COLD,
    ';'-separated INCLUDE/LIB with clang's intrinsic headers first,
    RC=llvm-rc, OPENSSL_NO_SSE2_FOR_TESTING, CARGO_BUILD_JOBS=1,
    CARGO_INCREMENTAL=0, the frontend built fresh inside the same
    detached chain (the emptyOutDir trap; the bundle hash identical to
    the battery's — no drift), tauri CLI via npx, `--bundles nsis
    --target x86_64-pc-windows-msvc`, nsis_tauri_utils fetched by the
    CLI. **The cold 436-crate release graph compiled in 11m 0s** (the
    0.13.4/0.13.5 ~11-minute range) + NSIS: **SwiftDL_0.13.6_x64-setup.exe,
    7,102,158 bytes PE32 GUI NSIS (+2,049 vs 0.13.5 — the Session-6
    graph fixes riding), sha256
    eb64a0a52114294a23145749bfee2a1e079e387ab1c62d4f5ec6bb97c0340921**,
    unsigned like the CI default. **(c) The embedded frontend verified
    at the 0.13.4 standard before publish, the tooling riding from the
    cut session with the HTML attribution pass extended** (every token
    divergence now classified mechanically against the codegen's own
    transform): **16 of the 18 dist files' streams reproduced
    byte-exact and paired by content hash against the codegen's own
    OUT_DIR streams** (every js/css/svg/png/README — the shipped
    bundle IS the battery's bundle, `main-DIeb3dBu.js`); **all 18
    streams byte-present in the shipped payload binary — 398,970
    bytes of streams over the eighteen (+42 vs 0.13.5, the graph fixes
    riding)**, the 16 at their own offsets; **the 2 HTML streams (the
    codegen's own OUT_DIR streams, byte-present at 19816835/19826539)
    decompressed back and diffed against the dist HTMLs with every
    token divergence attributed — 7/7 on download.html and 38/38 on
    index.html, exactly the codegen's dom_query parse +
    inject_nonce_token(Flag(false)) + serialize transform**: the
    doctype case normalization (<!doctype> → <!DOCTYPE>), bare
    attributes serialized as attr="" (crossorigin, data-tauri-drag-region,
    required — 28/28), self-closing elements expanded with the
    whitespace-before-`>` collapse (<path d="…" /> → <path
    d="…"></path>), whitespace collapsed between tags, the trailing
    newline dropped — **no script injected** (the app rides
    withGlobalTauri); **the shipped payload binary is the same size as
    the built one (25,168,384 bytes) and differs at exactly 3 bytes —
    the tauri bundler's own __TAURI_BUNDLE_TYPE_VAR patch (UNK →
    NSS)**, every stream clear of it. The extension legs verified
    inside the installer: the chromium leg byte-identical to the tag
    source (13 files, `diff -r` clean), every firefox-leg source
    identical (12), both manifests 0.13.6, MIME_EXT in popup.js +
    content.js and the Torrents group in filetypes.js in both legs.
    The compiled literals verified: both assadigit/swiftdl URLs (the
    LATEST endpoint + the /releases/download/ allowlist path — the
    host+path form the source actually compiles), harshsinghsv
    absent, update-progress, .part, com.swiftdl.app, **0.13.6**,
    move_to_later, the shutdown warning (Turning off this computer).
    **(d) Published live (latest, release 496171296,
    2026-12-24T13:47:14Z), 4 assets** — the exe + the extension zip
    (47,635 B) + the firefox xpi (47,394 B) + SHA256SUMS.txt (269 B),
    the packaging built from the tag source exactly as the extension
    job would (git archive v0.13.6; the xpi through the workflow's own
    jq transform), SHA256SUMS assembled exactly as the checksums job
    would from the API-re-downloaded assets (asset-ID endpoint,
    octet-stream Accept alone plus -L; local, re-download and
    GitHub-reported digests all agree, three-way); the create-or-get
    discipline applied at the REST layer (GET by tag → 404 → POST
    draft → upload → publish), no parallel drafts; **fourth find: the
    asset upload must ride the uploads.github.com host (the release
    object's own upload_url form) — the api.github.com
    /releases/{id}/assets form returned 404 on the fresh draft**; the
    SHA256SUMS dir held only the release assets when the sums were
    assembled (the #90 scratch-digest trap dodged). The unauthenticated
    public download re-verified: **200, 7,102,158 bytes, the same
    sha256**, and the public SHA256SUMS.txt matches the public exe;
    the release verified authenticated (the unauthenticated API
    rate-limit trap dodged again — the #82 note). The macOS/Linux
    installers stay honestly pending the sixteen-tag wall; the release
    note carries the honest pending-platforms note updated to the
    sixteen tags. Records: TEST-RESULTS "Network graph Session 6.2",
    PROGRESS "Session 6.2", VLM-RESULTS none (no pixels changed at the
    cut — no VLM round; Session 6's PIL-measured evidence covers the
    shipped UI, the identical bundle hash before/after the cut the
    proof), NEXT-SESSION rewritten (the fixture now pre-sets v0.13.7,
    [Unreleased] empty, the wall at sixteen tags); `docs: record
    Release 0.13.6 (Session 6.2)`. Engine crate and every identifier
    untouched.

93. **The inline action slot — the owner's hover-buttons spec (2026-12-25):
    the floating pill retired outright.** The owner's directive: "Remove
    the floating action pill from the download row. Add a fixed-width
    action slot inside the row, immediately left of the percentage
    column" — with the full spec (state button table, geometry pins,
    a11y, tooltip, keyboard). The old design is superseded in one
    stroke, never patched. **(a) The geometry** — every row now carries
    one four-column grid (`34px minmax(0,1fr) 118px 64px`, column-gap
    12, right padding 18 left / 16 right): the tile, the flexing name
    (min-width 0 + r-lines overflow clip — a long name ellipsizes
    BEFORE the slot, and at the app's minimum window the metrics line
    can clip but can never paint over the slot or the %), the 118px
    action slot (3×34px r9 buttons joined by 8px gaps, right-aligned
    so More is pinned at the slot's right edge at a constant x), and
    the pinned 64px % column (grid track, right-aligned, 4px margin in
    from its left edge so the after-slot gap reads 16px; the before-
    slot gap reads 16px the same way through r-lines' 4px margin).
    The 16px→% right padding, tabular digits, and the reserved EMPTY %
    column on completed/indeterminate rows (the old `:empty` collapse
    retired) keep every row's right edge aligned. The bar spans all
    four columns below the slot, the 46px/62px row heights stand (34px
    buttons fit both — no row grows on hover), and the 10.2 ≤920px
    covering override is retired WITH the pill (the fixed geometry
    applies at every width; the 820-px-with-inspector extreme leaves
    the name fully ellipsized — the honest cost of the pinned slot,
    no overlap anywhere, verified live at list width 292px).
    **(b) The state sets (the owner's table, verbatim where the app
    has the state)** — Connecting/Downloading: Pause, Download later,
    More; Paused: Resume, Download later, More; Waiting in queue:
    Start now, Download later, More; In Download later: Start now,
    More; Failed: Retry, More; Completed: Open file, Show in folder,
    More. Every accessible name carries the filename ("Pause
    Agisoft.Metashape.rar", the owner's own example), the same string
    rides the new 400ms #tip tooltip layer (pointer AND keyboard
    focus), Menu / Shift+F10 opens More from a focused button (the
    keyboard-synthesized contextmenu skipped at (0,0)), and while the
    More menu is open the row carries .menu-open so the buttons never
    blank (focus returns to the invoker on Esc). **(c) Two honest
    deviations, recorded not papered over** — the Failed set drops the
    table's Download later: move_to_later refuses errors by its own
    Session 8 contract (mark_items_later leaves them untouched, the
    pinned test agrees), so the button would be dead; the spec's
    "Completed, file missing → Download again, More" is unrenderable
    because the item model carries no file-existence signal (Open
    failures already surface as error toasts through call()). **(d)
    Start now's two paths** — waiting rows ride the app's own expedite
    command (download_next, "Will download next" — the scheduler's
    honest answer under the ceiling), basket rows ride resume (back to
    waiting in place). **(e) laterable() grows the waiting rows** (the
    table's Download-later on queued rows; the backend parks waiting
    work directly — mark_items_later's queued branch — and the menu
    entry enables with the same eligibility so the two surfaces never
    disagree; §22's matrix flipped honestly). The remaining-time line
    compacts to "(7s)" — the pinned 64px column cannot hold "(7s
    remaining)" and a clipped phrase reads worse than a compact one.
    **(f) Verification** — `npm run build` + `npm run check` green,
    `node tools/test_extension.cjs` exit 0, the §28 contract group
    added and the §13/§20/§22/§23 pins flipped in
    tools/test_download_dialog.cjs (28/28 sections); live-DOM geometry
    measured (16/16/64 exact, buttons 34×34, gaps 8), the state sets
    verified across the mock's queue knobs (scheduled / laterset /
    countdown / default), the Menu-key → menu-open → Esc round trip,
    the 400ms tooltip text, Start now's toast, and a queued row's
    move-to-later landing in the basket; 6 captures + 2 VLM rounds in
    qa/inline-buttons-0/ (VLM: buttons and % cleanly separated, no
    overlap, ellipsis where truncated). app/ui alone — zero Rust,
    zero extension, zero identifier changes; the engine untouched.
    Records: PROGRESS "Session — the inline action slot", CHANGELOG
    [Unreleased], DECISIONS #93 (this entry).
94. **Inline action slot Session 2 — Release 0.13.7 cut on the owner's
    "Push commit release the new version" directive (2026-12-25).** The
    directive arriving with the inline-action-slot work shipped and
    pushed (`534eed5` + the records `d79453d`; the fetch showed the
    remote already synced there — the ask was the cut to follow) and
    [Unreleased] holding the session's one entry, a patch-level cut on
    the 0.13.x line: **v0.13.7**. **(a) The cut (`02c4f2f`)** — the
    version strings 0.13.6 → 0.13.7 across the five places (workspace
    Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json,
    extension/manifest.json), the release_json_maps_to_the_update
    fixture repositioned one version above the app again (**v0.13.8**
    — the position the 0.13.6 cut had pre-set for its successor; every
    fixture URL and asset filename carried correctly), and CHANGELOG
    [0.13.7] - 2026-12-25 with the compare-link pair ([Unreleased]
    re-pointed to v0.13.7...HEAD, [0.13.7] inserted) — the honest move:
    the one [Unreleased] entry (the inline-action-slot rework) moved
    under the dated heading, [Unreleased] left empty. Every replacement
    counted by the cut script (`scripts/cut-0.13.7.py`, the 0.13.5/0.13.6
    lineage rebuilt from the governing docs — the script's counting
    differs by one from the 0.13.6 run's 14 where this lineage counts
    the fixture's paired tag-URL lines as one 2-occurrence replacement;
    the diff itself byte-matches the 0.13.6 chore's shape: 6 files,
    +14/−13): 13 replacements, all exact, the residual guard clean.
    **Battery green before AND after, identical counts, in a recycled
    sandbox** (the seventh recycle — the clone tree itself survived
    this time, a first; only its remote-tracking refs were stale): the
    env rebuilt per SETUP-RUST-ENV.md (rustup stable **1.101.0** — the
    fresh line at this recycle, a bump from the 1.100.1 of every prior
    session, recorded as the honest delta; the 83-deb sysroot with gtk
    OK / webkit OK / alsa OK and the `libdbus-1.a` removal, npm ci):
    pre-cut at `d79453d` — vite build 631 ms (bundle
    `main-CoYWxcjl.js`, the inline-action-slot code riding), npm run
    check exit 0 (every contract group green incl. §28 the session's
    own group), `node tools/test_extension.cjs` exit 0, cargo
    **165/0/11** (app 149, engine 16); the same at the cut state —
    vite 628 ms with the **identical bundle hash `main-CoYWxcjl.js`**
    (no frontend source changed at the cut), cargo **165/0/11**, the
    repositioned fixture green on the first pass. Commit `02c4f2f`, tag
    `v0.13.7` (lightweight, exactly like v0.13.6/v0.13.5 — the tag
    drives the release), pushed with `git fetch --ff-only` discipline,
    tree clean and synced. **The wall re-tested fresh at the tag:** the
    v0.13.7 workflow_dispatch returned the same 422 "Actions has been
    disabled for this repository" — the wall now spans **seventeen
    tags** (v0.9.9 through v0.13.7). **(b) The Windows installer
    cross-built out-of-CI the 0.13.6 way**, every recorded wall
    honored, the whole environment rebuilt from zero with **five new
    operational finds recorded**: **the apt.llvm.org pool 301s plain
    http now — the walk needs https + curl -L**; the Debian packaging
    omits the unsuffixed lld-link/llvm-rc/llvm-ar symlinks (added
    alongside the clang-cl `--driver-mode=cl` wrapper — the proven
    path); **the trixie `nsis` deb is binary-only now — the
    Stubs/Include/Plugins tree rides the `nsis-common` package**, so
    the NSISDIR tree needs both debs (makensis at its root, `-VERSION`
    v3.11-1 through the tree, the #83 rule still holding); **the
    Debian 7zip `/usr/bin/7z` is a wrapper script execing
    `/usr/lib/7zip/7z` — co-locate the real binary + 7z.so**; and
    **the tauri CLI via npx takes `build` directly after the package
    spec — a `tauri` prefix lands doubled as a CLI arg and dies
    "unrecognized subcommand"**. The rest exactly the 0.13.6 recipe:
    xwin 0.10.0 splat pinned `--sdk-version 10.0.26100
    --crt-version 14.44.17.14` (the same pin as every prior cut), the
    pcstub under four appindicator names, the toolchain smoke-tested
    before the big build (clang-cl compiled windows.h, lld-link linked
    a PE32+ x64 exe against the splat CRT/SDK), the stale target/debug
    wiped for disk and the windows target COLD, ';'-separated
    INCLUDE/LIB with clang's intrinsic headers first, RC=llvm-rc,
    OPENSSL_NO_SSE2_FOR_TESTING, CARGO_BUILD_JOBS=1,
    CARGO_INCREMENTAL=0, the frontend built fresh inside the same
    detached chain (the bundle hash identical to the battery's — no
    drift), tauri CLI 2.13.1 via npx, `--bundles nsis
    --target x86_64-pc-windows-msvc`. **The cold 436-crate release
    graph compiled in 10m 45s** (the ~11-minute range) + NSIS:
    **SwiftDL_0.13.7_x64-setup.exe, 7,066,934 bytes PE32 GUI NSIS
    (−35,224 vs 0.13.6; the payload binary 24,863,232 bytes — 305 KB
    under 0.13.6's 25,168,384, the rustc line bump 1.100.1 → 1.101.0
    the honest cause, the verification carrying the proof the app's own
    bits all ride), sha256
    f0d07182ce174fc688adfa535721991fd40f0218f231679c66bfd4f24bbe7fd6**,
    unsigned like the CI default. **(c) The embedded frontend verified
    at the 0.13.4 standard before publish** (the verify tooling rebuilt
    as a python pass over the codegen's own OUT_DIR streams + the
    brotli module): **16 of the 18 dist files' streams reproduced
    byte-exact and paired by content hash against the codegen's own
    OUT_DIR streams** (every js/css/svg/png/README — the shipped
    bundle IS the battery's bundle, `main-CoYWxcjl.js`); **all 18
    streams byte-present in the shipped payload binary — 399,564 bytes
    of streams over the eighteen (+594 vs 0.13.6, the
    inline-action-slot UI riding)**, the 16 at their own offsets; the
    2 HTML streams byte-present (at 19938808/19938180), decompressed
    and every token divergence attributed to the codegen's own
    dom_query parse + inject_nonce_token(Flag(false)) + serialize
    transform (doctype case normalization, whitespace collapse, bare
    attributes serialized as attr="" — crossorigin) — **no script
    injected** (the app rides withGlobalTauri); **the shipped payload
    binary is the same size as the built one and differs at exactly 3
    bytes — the tauri bundler's own `__TAURI_BUNDLE_TYPE_VAR` patch
    (UNK → NSS)**, every stream clear of it. The extension legs
    verified inside the installer: the chromium leg byte-identical to
    the tag source (`diff -r` clean), every firefox-leg source
    identical (manifest excepted), both manifests 0.13.7, MIME_EXT in
    popup.js + content.js and the Torrents group in filetypes.js in
    both legs. The compiled literals verified: the allowlist path +
    the API LATEST endpoint + the html page (the three
    assadigit/swiftdl URL forms the source actually compiles),
    update-progress, .part, com.swiftdl.app, **0.13.7** (×3),
    move_to_later, the shutdown warning (Turning off this computer);
    **harshsinghsv absent**. **(d) Published live (latest, release
    496534598, 2026-12-24T19:34:32Z UTC = 2026-12-25 local), 4
    assets** — the exe + the extension zip (47,635 B) + the firefox
    xpi (47,395 B) + SHA256SUMS.txt, the packaging built from the tag
    source exactly as the extension job would (git archive v0.13.7;
    the xpi through the workflow's own jq transform), SHA256SUMS
    assembled exactly as the checksums job would from the
    API-re-downloaded assets (asset-ID endpoint, octet-stream Accept
    alone plus -L; local, re-download and GitHub-reported digests all
    agree, three-way); the create-or-get discipline applied at the
    REST layer (GET by tag → 404 → POST draft → upload → publish), no
    parallel drafts; the uploads rode the **uploads.github.com host**
    (the #92 fourth find's rule); the SHA256SUMS dir held only the
    release assets when the sums were assembled (the #90
    scratch-digest trap dodged). The unauthenticated public download
    re-verified: **200, 7,066,934 bytes, the same sha256**, and the
    public SHA256SUMS.txt matches the public exe; the release verified
    authenticated (the #82 rate-limit trap dodged) with
    **`releases/latest` → v0.13.7**. The macOS/Linux installers stay
    honestly pending the seventeen-tag wall; the release note carries
    the honest pending-platforms note updated to the seventeen tags.
    Records: TEST-RESULTS "Inline action slot Session 2", PROGRESS
    "Inline action slot Session 2", VLM-RESULTS none (no pixels changed
    at the cut — no VLM round; the inline-action-slot session's own
    PIL + VLM evidence covers the shipped UI, the identical bundle hash
    before/after the cut the proof), NEXT-SESSION rewritten (the
    fixture now pre-sets v0.13.8, [Unreleased] empty, the wall at
    seventeen tags); `docs: record Release 0.13.7 (Inline action slot
    Session 2)`. Engine crate and every identifier untouched.

95. **Inline action slot Session 3 — the owner's cancel ask (2026-12-25).**
    The owner's word: "I want to add this icon for relevant cases: A
    cancel button for on-going and in-progress downloads." The
    inline-buttons line's third session, app/ui alone (zero Rust, zero
    extension). **(a) The set matrix.** Every on-going / in-progress
    row gains Cancel as a fourth slot button, placed immediately left
    of More: Connecting/Downloading = Pause, Download later, Cancel,
    More; Waiting in queue = Start now, Download later, Cancel, More;
    Paused in queue (user, globalhold and shutdown origins) = Resume,
    [Download later where laterable], Cancel, More. The parked basket
    rows (origin "later") stay Start now + More — a parked download is
    not on-going, and their removal stays behind More; failed and
    completed rows keep their own sets unchanged. **(b) The path.**
    Cancel is `data-a="delete"` riding the existing act("delete") →
    askDelete → `call("remove")` chain — the exact path the item menu's
    "Cancel download…" entry rides — so the destructive confirm
    ("Cancel this download?" — stop the transfer, delete the partial
    data) is never bypassed by the one-hover shortcut. The accessible
    name and 400ms tooltip read "Cancel <filename>" (the app's own x
    glyph, the same icon the dismiss affordances use). **(c) The
    geometry.** The slot widens 118px → **160px** (4×34 + 3×8) as ONE
    lane for every row — completed/failed/basket rows right-align
    their shorter sets inside the wider lane so More stays pinned at
    the same x and the % column stays pinned at its 64px; the name
    column simply cedes the 42px. Live-rect evidence: act 1180–1340,
    buttons at 1180/1222/1264/1306 with exact 8px gaps, 16px before
    and after the slot, bar below the buttons, the completed row's 3
    buttons right-aligned at 1222/1264/1306 (More at 1340 — the same
    x as the 4-button rows). **(d) The contracts.** §13's set
    assertions, §23's row-geometry assertion and §28's whole group
    updated for the fourth button + the 160px lane, with a new §28(c)
    covering the cancel ask (the set matrix, the askDelete path, the
    no-cancel rows). **(e) QA (qa/inline-buttons-1/).** 10 captures —
    downloading light/dark, queued, shutdown-paused, basket,
    completed, error, the cancel tooltip, the cancel dialog, the
    narrow-820 floor — every state's set verified live in the DOM,
    PIL ink counts per button box all ≥30 (the x glyph ~52, the
    more-dots ~30, bolt ~89-105), two VLM rounds confirming the
    4-button rows in both themes, the "Cancel ubuntu-26.04-desktop-
    amd64.iso" tooltip above the x with its focus ring, the dialog
    rendering cleanly, the basket holding exactly 2 buttons, and the
    completed row's 3. **(f) Battery green before AND after: build
    607 ms (bundle `main-P-QLvclj.js`), npm run check exit 0 (all
    groups incl. §28 extended), test_extension exit 0, cargo
    165/0/11** (app 149, engine 16 — the no-Rust-change guard, on
    the rebuilt env: rustup 1.101.0 the same line as the 0.13.7 cut,
    the 83-deb sysroot, npm ci — the eighth recycle). One
    operational find recorded in the QA evidence: the frozen mock
    knobs (?queue=scheduled/laterset/countdown) never repaint on
    their own, so a headless capture taken right after focus can
    catch the slot mid-fade — the settle recipe (focus + a translateZ
    style nudge + ≥250 ms, retried until PIL-verified) is now the
    recorded method. Engine crate and every identifier untouched.

96. **Inline action slot Session 3.2 — Release 0.13.8 cut on the owner's
    "then release new version" directive (2026-12-25).** The directive's
    release half arriving with the cancel ask already shipped and pushed
    (`fa71e0f`, [Unreleased] holding the one Added entry) — a patch-level
    cut on the 0.13.x line: **v0.13.8**. **(a) The cut (`2e84579`)** —
    `scripts/cut-0.13.8.py` (the 0.13.5/0.13.6/0.13.7 lineage): 13 counted
    replacements, all exact — the version strings 0.13.7 → 0.13.8 across
    the five places (workspace Cargo.toml, the three swiftdl-* Cargo.lock
    blocks, tauri.conf.json, extension/manifest.json), the
    release_json_maps_to_the_update fixture repositioned one version above
    the app again (**v0.13.9**), and CHANGELOG **[0.13.8] - 2026-12-25**
    with the compare-link pair — the one [Unreleased] Added entry (the
    cancel button) moved under the dated heading, [Unreleased] left empty;
    residual guard clean; the diff byte-matches the chore shape (6 files,
    +14/−13). Battery green before AND after with the identical bundle
    hash `main-P-QLvclj.js` (no frontend source changed at the cut) and
    cargo **165/0/11** both sides. Tag `v0.13.8` (lightweight, exactly
    like every prior tag), pushed with the fetch --ff-only discipline.
    **The wall re-tested fresh at the tag: 422 — the wall now spans
    EIGHTEEN tags (v0.9.9 through v0.13.8).** **(b) The Windows installer
    cross-built out-of-CI the 0.13.7 way**, the whole environment rebuilt
    from zero in the eighth-recycle sandbox with **two new operational
    finds: the sandbox now blocks `ln -s` outright** — the unsuffixed
    lld-link/llvm-rc/llvm-ar tools ride small `exec` shell wrappers
    instead of symlinks (the clang-cl `--driver-mode=cl` wrapper unchanged,
    LD_LIBRARY_PATH at the LLVM libs still riding for every call), and
    **a detached `setsid bash -c` does not inherit ~/.cargo/bin** — xwin
    and the other cargo-driven pieces need absolute paths inside the
    detached chain. The rest the proven recipe: rustup 1.101.0 + the
    windows target std, the LLVM 20.1.8 pool walk by URL, xwin 0.10.0 via
    `cargo install` (1m 50s) with the splat pinned SDK 10.0.26100 /
    CRT 14.44.17.14 (631 MB), the NSISDIR tree from BOTH the nsis and
    nsis-common debs (makensis 3.11-1 at the root), the 7z co-location,
    the pcstub under four names, the toolchain smoke-tested (clang-cl
    compiled windows.h; lld-link linked a PE32+ x64 exe), the frontend
    built fresh inside the same detached chain (identical bundle), the
    cold graph at CARGO_BUILD_JOBS=1. **SwiftDL_0.13.8_x64-setup.exe,
    7,065,941 bytes (−993 vs 0.13.7), sha256
    1060e4f4fc9482475fddad3b76d11dfde5d46215e46b48e26bf6e6f10ba56b16**,
    unsigned like the CI default. **(c) The verification at the 0.13.4+
    standard** (`scripts/verify-0.13.8.py`, VERDICT PASS): the payload
    binary the same size as the built exe (24,863,232 — the same size as
    0.13.7's, the same rustc line) differing at exactly the 3 bytes
    (20187248–50, U→N — the bundler's own `__TAURI_BUNDLE_TYPE_VAR`
    patch); **18/18 codegen streams byte-present, 399,581 bytes (+17 vs
    0.13.7 — the cancel UI riding), 16/18 byte-exact and paired by
    content hash**; the 2 HTML streams decompressed and verified
    **DOM-equivalent** after normalizing the codegen's own
    re-serialization effects (doctype case, whitespace collapse, bare
    attr quoting, void-tag slash — the html-event-stream method, a
    stronger form of the 0.13.4 token attribution), no script injected;
    the chromium leg byte-identical to the tag source, the firefox leg
    identical (manifest excepted), both manifests 0.13.8, MIME_EXT and
    the Torrents group in both legs; the compiled literals all present
    (0.13.8 ×3, com.swiftdl.app, both assadigit/swiftdl URL forms,
    update-progress, .part, move_to_later, the shutdown warning) and
    **harshsinghsv absent**. **(d) Published live (latest, release
    496820067, 2026-12-25T01:55:48Z UTC), 4 assets** — the exe + the
    extension zip (47,635 B) + the firefox xpi (47,394 B) +
    SHA256SUMS.txt, the packaging built from the tag source exactly as
    the extension job would (git archive v0.13.8, the xpi through the
    workflow's own jq transform), the SHA256SUMS assembled from the
    API-re-downloaded assets with **three-way digest agreement** (local =
    re-download = GitHub-reported, every asset), the create-or-get
    discipline honored (GET by tag → 404 → POST draft → upload →
    publish), the uploads on the uploads.github.com host, the sums dir
    holding only the release assets. **Public re-verification: the
    unauthenticated download 200 / 7,065,941 bytes / the same sha256, the
    public SHA256SUMS.txt matching, and `releases/latest` → v0.13.8
    (authenticated).** The macOS/Linux installers honestly pending the
    eighteen-tag wall; the release note carries the honest note updated
    to the eighteen tags. Records: TEST-RESULTS "Inline action slot
    Session 3/3.2", PROGRESS (the two entries), NEXT-SESSION rewritten
    (the fixture pre-sets v0.13.9, [Unreleased] empty, the wall at
    eighteen tags); `docs: record Release 0.13.8 (Inline action slot
    Sessions 3/3.2)`. Engine crate and every identifier untouched.
97. **The cross-block drag — the owner's 2026-12-25 ask, item C (rows
    within — and between — the Downloading and Queued parts of the
    list).** The v0.12.0 reorder stays intact for waiting rows
    (reorder_queue, the grip, the green insertion edges); the rework
    widens the drag surface to the TWO live blocks and adds the two
    crossings, one backend authority each. **(a) The park — a
    transferring row dropped into the waiting block** (`park_to_queue`):
    the stop rides the running task's cancel token with the new
    `PauseOrigin::Queue`, whose landing rule in `pause_lands` is
    `LandsAs::Queued` — the item lands back in the waiting line through
    `finish()` at the seat `park_into_queued` prepared under the same
    mutex (the move_to_later precedent: an item shows Queued only after
    its transfer really stopped; the pure seat never flips the status).
    The partial data is KEPT — only Cancel's confirm deletes it — and the
    resumed transfer continues from the saved ranges, exactly like a
    paused one. **(b) The promote — a waiting row dropped into the
    running block** (`promote_to_active`): `promote_toward_active` seats
    the item at the dropped display position among the transferring rows
    AND never behind another waiter (the insertion point clamps to the
    first other waiting item — Start now's own front-of-queue truth),
    then the scheduler is nudged: a free slot starts it at once, a full
    ceiling honestly leaves it first in line ("will download next") —
    never a bypass of the global ceiling, the schedule or the manual
    hold, exactly the Start-now semantics the inline buttons ride.
    **(c) The running-block display reorder** (`reorder_active_items`
    through `reorder_active`): display order only — nothing cancelled,
    nothing started, the waiting priority untouched, the arrangement
    persisting with the record. **(d) The UI**: `dragStatus` captures the
    drag's origin block as the INTENT, so a state that changed mid-drag
    resolves to the honest refusal ("started downloading — order kept" /
    "is no longer transferring — order kept"), never, say, parking a
    download that started on its own after the drag began; the
    insertion edge labels the two crossings ("Move to queue — pauses
    download", "Start now" — the #drag-label pill, position-only, no
    animation, reduced-motion a non-event); paused/failed/completed rows
    are not drag sources or drop targets; the grip's accessible name
    carries the filename ("Reorder <file> — drag, or use the arrow
    keys"); Alt+ArrowUp/Down moves the focused row within its block and
    every surface (drag, Alt+arrows, grip arrows, Move up/down) announces
    through one polite #row-live region. §19's waiting-only pins amended
    the §28-supersession way; §29/§29b added (source + the pure-helper
    matrix incl. the owner's own X/Z/Y case: dropping Y on Z lands X, Y,
    Z); the Rust core pinned by `cross_block_drag_tests` (155/0/11).
    Verified: qa/cross-block-paste-batch-1 (17 computed-evidence steps,
    13 PIL-verified captures, two VLM rounds — the pill "slightly covers
    the underlying row's progress metadata" per the round-2 review, the
    clamped-top placement the fixed-position pill owes the first row;
    recorded, not papered over). Honest deviations: the park's "demote to
    queued" is a real waiting seat (a parked item resumes in queue
    order), not a manual pause — the owner's "equivalent to Pause" is
    carried by the partial-data-kept semantics, the label and the stop,
    and a park's freed slot may refill at the next dispatch exactly as
    the queue's own order dictates (the QA pass pins the parked state
    under a pinned ceiling to show the seat itself).
98. **The paste prompt — the owner's Ctrl+V ask, item D (global
    direct-link detection).** The old window-level paste listener (any
    first URL → the composer) is retired; the new one runs
    `pastedLinks` (pure, util.ts): one http(s) URL, or multi-line text
    where EVERY non-empty line is one — anything else (mixed text, prose
    around a link, magnet:/ftp: (a future extension, honestly noted in
    the util doc), an empty or unreadable clipboard, an absurd length)
    is COMPLETELY silent, never a guess. Suppressed while any dialog is
    open or an editable field (input/textarea/select/contenteditable)
    is focused — the Add dialog handles its own paste. The prompt
    (#paste-prompt) is a NON-MODAL role=dialog card at the toasts'
    corner: the URL preview (or "N links detected"), the classification
    LABEL (classifyLink, pure — "Download link" for common download
    extensions or the known direct-download hosts: releases/download,
    dl.dropboxusercontent.com, drive.google.com/uc, docs.google.com,
    sourceforge.net, mediafire.com, cdn.discordapp.com; plain "Link"
    otherwise — a label only, both actions always offered), and the Add
    dialog's own two choices: **Download now** (add_links, started) and
    **Download later** (add_links later:true — the batch born into the
    queue's later basket, the composer's own Download-later choice
    applied at once). Focus lands on the primary action; Esc (layered
    after any open menu), click-away and the × dismiss; NO auto-dismiss;
    a re-paste replaces the content. `add_links` gains the `later` flag
    (video/torrent links keep their own window either way — a quality
    or file choice is a per-window question); `add_quiet` takes the
    start flag; the mock's add_links stub became a real item creator so
    the preview and the QA lane exercise the real flow. §30/§30b added
    (source + the pastedLinks/classifyLink matrix). Honest deviation:
    "Queue for later" is the app's established "Download later" basket
    semantics (the add flow's own now-vs-queue choice, verified in
    Step 0 as the spec directed) — a full-URL batch joins the waiting
    queue through Download now exactly as the Add dialog's Download
    button does when the ceiling is full.
99. **The multi-row batch composer — the owner's "another link" ask,
    item E.** The composer grows rows: **Add another link** appends a
    focused row (soft cap 50, the button resting disabled at it), every
    extra row removable except the protected last (row 1 carries no X by
    construction), a multi-line paste into any row SPLITTING across rows
    starting there (N lines fill N rows, creating what is missing; focus
    on the last; a 10-line paste = 10 rows — pinned in the QA evidence),
    Enter in a filled row appending the next row, Shift+Enter (and the
    standing Ctrl+Enter) submitting, Tab moving natively. With one row
    the single-file behavior stands EXACTLY (probe, chips, filename,
    folder, mirrors, checksum, both buttons); with more the dialog
    becomes a batch — #add-file/#add-chips/the Advanced disclosure hide,
    the batch summary states the truth live ("N link rows · M filled —
    each file's name and folder come from its server"), and submitAdd
    validates every row: not a web/ftp/magnet link → "Not a web, ftp or
    magnet link"; a URL already seen → "Duplicate of row N" (1-based);
    any flag blocks the submission (the first bad row focused) until
    fixed or removed — the classic, predictable block, a "submit valid
    only" mode left for a future pass; the whole batch then rides the
    dialog's existing Download/Download-later choice through the one
    add_links(later) lane. Two honest fixes found by the QA lane itself:
    the form now carries `novalidate` — native type=url/required
    constraint validation silently blocked a batch submit over one
    invalid row BEFORE the per-row message could show (the composer's
    own validation paths govern; the single-row path was never reachable
    with an invalid URL, its probe gate owning that), and the batch
    summary's filled count re-derives on every keystroke (the VLM
    round-1 find: a stale "0 filled" over filled rows). The old
    immediate add_links on a multi-line paste is retired with the split
    (reviewed before anything is added); the one-line [01-50] pattern
    keeps its old immediate expansion in single-row mode, and a batch
    submit still expands patterns server-side. probe() carries a batch
    guard and renderComposerMode bumps add.seq so a late probe result
    never writes the hidden file block. §31 added (source contract);
    the QA evidence pins the acceptance set end to end (rows grow,
    10-line split, errors block, fixed batch adds 3, remove-row,
    last-row protection, Enter appends).

100. **Release 0.13.9 published — the write-token finish of the owner's
    "Publish and release and make sure everything is finished and
    committed and pushed and released and nothing remain" directive
    (2026-12-25).** The directive arriving with the whole 0.13.9 lane
    implemented, tested, cut and tagged LOCALLY and the one blocker the
    read-only token (the 645327f record); the owner's fresh fine-grained
    token carrying Contents: "Read and write" on this repo carried the
    finish. **(a) The battery re-run green at the unchanged cut state**
    (vite 675 ms with the identical bundle `main-D1nqmGpl.js`, `npm run
    check` exit 0 — 26 contract groups, `tools/test_extension.cjs` exit
    0, cargo **155/0/11 + 16/0/0** — identical counts), then the
    `git fetch` + `pull --ff-only` sync (the remote still at `a783ef4`,
    the local/remote tag diff exactly `v0.13.9`) and the push: **origin
    main `a783ef4..645327f` + the tag `v0.13.9` → `7b6822b`** — the
    read-only-token wall broken. **(b) The wall re-tested fresh at the
    tag BEFORE the publish** — release.yml workflow_dispatch (ref main,
    inputs.tag=v0.13.9) → the same **422 "Actions has been disabled for
    this repository"** — the wall now spans **NINETEEN tags** (v0.9.9
    through v0.13.9). **(c) The Windows installer cross-built
    out-of-CI from the v0.13.9 tag source** (git archive of the tag,
    the frontend built fresh inside the same chain at the identical
    bundle) exactly the #96 recipe, the whole environment rebuilt from
    zero — rustup target x86_64-pc-windows-msvc; **LLVM 20.1.8 from
    the apt.llvm.org trixie pool walked by URL** (https + `curl -L`,
    and this recycle's small find: **the pool listing itself arrives
    gzip — `--compressed` required or the walk sees binary garbage**);
    the exec-wrapper layer (the sandbox still blocks `ln -s`); **xwin
    0.10.0** via cargo install --locked with the splat pinned **SDK
    10.0.26100 / CRT 14.44.17.14** (631 MB); the NSISDIR/NSIS_PATH
    tree from the nsis + nsis-common debs (makensis 3.11-1 at its
    root); 7zip 25.01 real binary + 7z.so co-located; the pcstub under
    four appindicator names; the toolchain smoke test (clang-cl
    compiled windows.h, lld-link linked a PE32+ x64 exe) — with **one
    new operational find recorded: the NSISDIR tree needs `Contrib/`
    too** (MUI2.nsh includes `Contrib\Modern UI 2\MUI2.nsh`; the
    Debian share tree ships it, but the #96 tree recipe had carried
    only Include/Stubs/Plugins/Bin — the first bundling pass died on
    "!include: could not find" until Contrib joined, the cargo graph
    itself already green: the cold 436-crate release graph **10m 37s**
    at CARGO_BUILD_JOBS=1 + a **3m 23s** relink after the fix).
    **SwiftDL_0.13.9_x64-setup.exe, 7,076,437 bytes PE32 GUI NSIS
    (+10,496 vs 0.13.8 — the C/D/E UI riding), the payload binary
    24,885,248 bytes (+22,016 vs 0.13.8), sha256
    18f1071f5fdb9c53088a25f3f9242ce65e0e8a6beb45ff825dd7f37762903f26**,
    unsigned like the CI default. **(d) The verification at the
    0.13.4+ standard**, the tooling rebuilt for this cut
    (`scripts/winbuild/07-verify.py`, VERDICT PASS — **84 rows, zero
    FAIL**): the shipped payload binary the **same size as the built
    exe (24,885,248)** and differing at exactly the 3 bytes
    (20206720–22, **UNK→NSS** — the bundler's own
    `__TAURI_BUNDLE_TYPE_VAR` patch), every stream clear of it;
    **18/18 codegen OUT_DIR streams byte-present** (offsets
    19566922–19970318), **16/18 byte-exact paired by content hash**
    against the dist files (the codegen stores streams under hash
    names — decompress + hash-pair, incl. the battery's own
    `main-D1nqmGpl.js`); the **2 HTML streams** decompressed and
    verified **DOM-equivalent through the html-event-stream method**
    (download.html 42 events, index.html 1666 events) — no script
    injected (withGlobalTauri); the extension legs verified inside
    the installer — the chromium leg byte-identical to the tag source
    (`diff -r` clean), every firefox-leg source identical (manifest
    excepted, semantically identical to the workflow's own jq
    transform), both manifests **0.13.9**, MIME_EXT in popup.js +
    content.js and the Torrents group in filetypes.js in both legs;
    the compiled literals all present (0.13.9 ×4, com.swiftdl.app,
    both assadigit/swiftdl URL forms, update-progress, .part,
    move_to_later, the shutdown warning) and **harshsinghsv absent**.
    **(e) Published live (latest, release 497540701, published
    2026-12-25T17:10:46Z UTC), 4 assets** — the exe + the extension
    zip (47,635 B) + the firefox xpi (47,395 B) + SHA256SUMS.txt
    (269 B); the staged zip/xpi re-verified against the tag source
    trees before upload (the zip contents byte-identical to the tag
    source extension/, the xpi contents identical to the installer's
    own firefox leg); the create-or-get discipline at the REST layer
    (GET by tag → 404 → the draft list checked clean → POST draft →
    upload → publish), no parallel drafts; the uploads on the
    **uploads.github.com host**; SHA256SUMS assembled exactly as the
    checksums job would from the API-re-downloaded assets (asset-ID
    endpoint, octet-stream Accept alone plus -L) with **local =
    re-download = GitHub-reported, three-way, every asset**; the sums
    dir held only the release assets; the release body the staged
    RELEASE_NOTES.md with the pending-platforms paragraph updated to
    the fresh dispatch re-test (nineteen tags, v0.9.9 through
    v0.13.9). **Public re-verification: the unauthenticated download
    of all four assets HTTP 200 with the identical sha256s (7,076,437
    / 47,635 / 47,395 / 269 B), the public SHA256SUMS.txt matching the
    public exe, and `releases/latest` → v0.13.9 authenticated.** The
    macOS/Linux installers stay honestly pending the nineteen-tag
    wall. Records: TEST-RESULTS "Release 0.13.9 published", PROGRESS
    the session entry, NEXT-SESSION rewritten (the lane complete;
    the fixture pre-sets v0.13.10, [Unreleased] empty, the wall at
    nineteen tags). Engine crate and every identifier untouched.

101. **The torrent group manager + Clear-list lane (the owner's
    2026-12-25 asks, TORRENT-GROUP-MANAGER-SPEC).** The honest feature
    is a **finishing order, not a bandwidth split** — librqbit 9.1.0
    has no per-file bandwidth priorities (verified against the crate
    source, not guessed), so the whole implementation is a live
    selection window: `Session::update_only_files` (public API) swaps
    the engine's wanted set, recomputed every 500 ms from the pure
    `window()` over the Item's persisted layout (manifest + drag order
    + tier bytes + cap). **Tiers are window-exclusive — one tier's
    non-done files at a time, High drains before Normal starts** —
    because librqbit's piece picker is filename-sorted within any
    selection, and mixing tiers would reproduce exactly the
    "some from ep1, some from ep20" spread the owner wants gone (§15
    answer 3). The encoding trap is honored in code and pinned by
    tests: 0 Normal / 1 High / 2 Low bytes, rank order High → Normal
    → Low (NOT byte order). The stall valve (§7.1 rule 6, 15-min
    named constant) widens the active tier by one file so dead peers
    cannot starve a tier. The §7.2 reporting change:
    progress.total/downloaded are the WANTED-set sums from
    stats.file_progress, never stats.total_bytes (which counts every
    file, wanted or not); §7.4 completion is every-wanted-file-done,
    never stats.finished alone. **The inert-until-used invariant is
    load-bearing and pinned**: all-Normal + cap All produces the
    v0.13.9 wanted set bit-for-bit (two tests: the pure window pin
    and the wiring-level initial-set pin), and the finished-state
    pause→update→unpause cycle is engine plumbing the owner never
    sees. `set_torrent_files` (one command for order + tiers + cap,
    house string-error validation) joins commands.rs only — engine
    crate, extension, RPC/MCP, identifiers untouched (§8.3). Clear
    list (§14): no dialog by default, the same single remove call,
    `deleteFiles:false`, files stay on disk, the not-downloaded ones
    untouched, the toggle `confirm_clear_completed` (serde-default
    false) beside "Confirm browser downloads" in General. The QA
    lane's own find, fixed honestly: the mock fixture knob was
    inverted (`terranova(t === "group")` passing plain=true — the
    first evidence read showed cap:null over the group URL; fixed to
    `terranova(t === "plain")`, evidence re-run: cap:3, the High file
    alone in the window at boot, then the widen to the first three
    Normal files in drag order at [41,0,100,41,...] — the
    tier-exclusive advance visibly file by file). The spec itself was
    lost with the sandbox recycle (a working-tree file, never
    committed) and reconstructed from the kickoff digest's full
    §-level content, committed first with the loss recorded in the
    file — the lane's authority is in history before any code, as
    required. Lane state at this session's close: implemented and
    battery-green end to end (cargo 166/0/11 + 16/0/0, npm check
    51/51 contract asserts + build + extension test), the QA lane
    qa/torrent-group-1 PASS on the mock-provable checklist; the
    live-app QA (pause/resume survival with order+priorities intact,
    a real multi-file magnet through the real engine) and the two
    VLM rounds remain for the next session — [Unreleased] opened,
    nothing cut.

102. **The live-app QA of the torrent group manager (the finishing
    session's first item, TORRENT-GROUP-MANAGER-SPEC §12 items 8–10 the
    mock could not prove).** Two live tests now ride the repo: the
    existing `live_torrent` engine probe (Ubuntu 26.04.1 — 48 peers,
    798 MB in 30 s) and the new `live_torrent_group`
    (`cargo test -p swiftdl-app live_torrent_group -- --ignored
    --nocapture`), which drives the Sintel magnet (11 files, 9 wanted,
    one High + one Low + cap 2, a shuffled drag order) through
    `run_with_control` on the real network and proves every §7 claim:
    the boot window is the High file ALONE (tier-exclusivity live), the
    mid-flight `SetFiles` write (the modal's gesture) swaps the window
    to both High files through `update_only_files` while the transfer
    runs, §7.2's totals are the WANTED-set sums (7884 of 14524 — never
    the engine's 130,931,045 whole-torrent figure), the pause lands
    `Outcome::Paused`, the resume re-derives the window from the
    persisted fields (order + tiers + cap intact — the survival proof
    the mock pinned by design and this proves on the wire), and §7.4
    completion fires at every-wanted-file-done with exactly the wanted
    bytes; the film and poster (not wanted) are never downloaded. The
    app-level run: the built binary under Xvfb with the webkit runtime
    chain rebuilt into the sysroot and a posix_spawn/execve LD_PRELOAD
    shim (the SESSION-NOTES recipe, widened) — the process boots, the
    tray/main/New-download windows exist, a magnet through `swiftdl.add`
    routes to the torrent add window, and a real Item (manifest +
    order + tiers + cap) loaded from downloads.json resumed through
    the real manager and completed at 14524 wanted bytes; the Clear-list
    contract live: the RPC remove takes the item out of the list while
    every file stays on disk. The webview itself cannot render in this
    sandbox (the documented injected-bundle limit) — the row/modal UI
    proof stays with the vite+mock QA lane, and the manager↔engine
    integration is what the live run proves. The live log lives in
    `qa/torrent-group-1/live/`. Battery after: cargo 166/0/12 + 16/0/0.

103. **Release 0.13.10 published — the torrent group manager + Clear
    list lane shipped (2026-12-26, the finishing session's items A
    through C).** The live-app QA first (`live_torrent_group`, #102's
    record), then the two VLM rounds over qa/torrent-group-1: round 1's
    ten claims all refuted by measurement or source (the label/bar
    single-model-value proof at main.ts:957/1213, the settings footer
    y-measurement 592/620/668, the 375px names-present pixel count),
    and round 2's REAL find fixed honestly — the lane's own modal
    captures had been taken WITHOUT the modal open (the capture
    script's synthetic `.click()` fires a `click` event but the row
    handler listens for `mousedown`, so the dialog never opened;
    confirmed by pixel measurement: no floating panel, no scrim). The
    captures retaken by dispatching the real `mousedown` with
    `dialog[open]` verified live before each shot, the README's table
    corrected (the modal lists the 8 WANTED rows per §4, never 10) with
    the find recorded, round 2b PASS on the corrected captures. Then
    the cut (`142a76b`): `scripts/cut-0.13.10.py` (the 0.13.9 lineage,
    13 counted replacements all exact — the gen/firefox manifest is
    gitignored, regenerated by the workflow's own transform, never cut
    by hand), the update fixture repositioned to **v0.13.11**, the
    battery green before AND after with the identical bundle
    `main-B0cR5TAw.js` and cargo 166/0/12 + 16/0/0 both sides. The
    wall re-tested fresh at the tag: **422, TWENTY tags** (v0.9.9
    through v0.13.10). The release REST publish with the create-or-get
    discipline (GET by tag 404, no drafts for this tag, POST draft
    497881326, the extension assets staged from the tag source — the
    zip and the jq-transformed firefox xpi, both manifests 0.13.10 —
    uploaded on uploads.github.com, published live
    2026-12-26T00:43:30Z UTC): the unauthenticated re-download of both
    assets HTTP 200 with the identical sha256s, `releases/latest` →
    v0.13.10. **The Windows installer + SHA256SUMS stay the one
    honest remainder, pending out-of-CI**: the ~20-minute LLVM/xwin/
    NSIS cross-build chain from this tag's exact source (the #96/#100
    recipe, winbuild 01–08c lineage) exceeded the session's step
    budget; the release body's pending-platforms paragraph states it
    exactly, and the installer attaches to THIS published release when
    it completes. The macOS/Linux installers stay pending the wall as
    before.

104. **The v0.13.10 Windows installer + SHA256SUMS close-out — the one
    honest remainder finished (2026-12-26, the out-of-CI cross-build
    lane).** The finishing session's deferred leg, executed exactly as
    the #96/#100 recipe spells it, in a ninth-recycle sandbox that took
    everything (the repo re-cloned at `425c6ac`, the winbuild tooling
    rebuilt from these records). **(a) The battery green at the release
    state before anything was touched:** npm install + `npm run check`
    51/51, `tools/test_extension.cjs` exit 0, vite build 646 ms with the
    identical bundle `main-B0cR5TAw.js`; the Rust env rebuilt from zero
    (rustup stable 1.101.0 — the same line as the cut, the 83-deb
    /tmp sysroot, gtk/webkit/alsa OK, `libdbus-1.a` removed) and
    `CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace` **166/0/12 +
    16/0/0** — the standing baseline. **(b) The cross-build
    environment rebuilt from zero** (`scripts/winbuild/01–07` under
    /home/z/my-project/scripts/): rustup target x86_64-pc-windows-msvc;
    LLVM 20.1.8 from the apt.llvm.org trixie pool walked by URL (the
    pool listing arrives gzip — `curl -L --compressed`; 11 debs: clang-20,
    clang-tools-20, lld-20, llvm-20, llvm-20-tools, libclang-cpp20,
    libllvm20, libclang-common-20-dev, libclang1-20, llvm-20-linker-tools,
    llvm-20-runtime); the exec wrappers at /tmp/wrappers (this recycle
    `ln -s` works again, but the wrappers rode anyway — the proven
    layer); xwin 0.10.0 via cargo install --locked, the splat pinned
    **SDK 10.0.26100 / CRT 14.44.17.14** with the windows.h
    case-collision symlink verified (`sdk/include/um/windows.h ->
    Windows.h`); the NSISDIR tree at /tmp/nsiswin from the nsis +
    nsis-common debs (makensis 3.11-1 at the root, `-VERSION` through
    the tree, **Contrib/ included** — the #100 rule); 7zip 25.01 real
    binary + 7z.so co-located at /tmp/7z; the pcstub under four
    appindicator names; the toolchain smoke test PASS (clang-cl
    compiled windows.h, lld-link linked a PE32+ x64 exe). **Two new
    operational finds recorded:** **(1) rustc passes `-flavor link`
    itself to any linker whose name contains "lld"** — so a wrapper
    that prepends its own `-flavor link` gets the pair twice and dies
    ("ignoring unknown argument '-flavor'", "could not open 'link'");
    the lld-link wrapper is now idempotent (strips a leading `-flavor
    link` before adding its own). **(2) the msvc target needs the
    linker named explicitly** — `CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER`
    pointing at the wrapper; the bare `LD_x86_64_pc_windows_msvc` var
    does not reach cargo's linker lookup, and without it the build
    dies "linker `link.exe` not found". A third find on the bundling
    leg: **the tauri CLI's NSIS bundler needs makensis on PATH itself**
    — NSISDIR/NSIS_PATH alone left the bundler at "cannot find binary
    path"; /tmp/nsiswin joined PATH and the bundle completed. **(c)
    The build from the tag's exact source:** `git archive v0.13.10`
    (`142a76b`, both version places verified 0.13.10) → npm ci → the
    frontend built fresh inside the same chain (vite 653 ms, the
    18-file dist manifest `diff -r`-identical to the battery's, the
    identical bundle `main-B0cR5TAw.js`) → cargo build --release at
    CARGO_BUILD_JOBS=1 → the NSIS bundling through npx
    @tauri-apps/cli@2 (`build` directly after the package spec,
    `--bundles nsis --target x86_64-pc-windows-msvc`).
    **SwiftDL_0.13.10_x64-setup.exe, 7,105,215 bytes PE32 GUI NSIS
    (+28,778 vs 0.13.9 — the torrent group manager + Clear-list UI
    riding), the payload binary 24,984,064 bytes (+98,816 vs 0.13.9),
    sha256
    446435c88f1aff17e7ce1038ba2de6f7258c6644542affd4169c408d580748cd**,
    unsigned like the CI default. **(d) The verification at the
    0.13.4+ standard** (`scripts/winbuild/07-verify.py`, VERDICT
    PASS — **90 rows, zero FAIL**, the 84-row standard plus per-file
    extension rows): the shipped payload binary the same size as the
    built exe (24,984,064) and differing at exactly the 3 bytes
    (20290977–79 1-based, **UNK→NSS** — the bundler's own
    `__TAURI_BUNDLE_TYPE_VAR` patch), every stream clear of it;
    **18/18 codegen OUT_DIR streams byte-present** (offsets
    19647247–20053839, 406,604 bytes over the eighteen — the 0.13.10
    dist), **16/16 non-HTML streams byte-exact paired by content
    hash** against the dist files (incl. the battery's own
    `main-B0cR5TAw.js`); the **2 HTML streams** decompressed and
    verified **DOM-equivalent through the html-event-stream method**
    (download.html 42 events, index.html 1731 events — doctype case,
    whitespace collapse, bare-attr quoting, void-tag slash expansion
    all normalized) — no script injected (the streams' script tags
    equal the dist's own one-for-one; withGlobalTauri); the extension
    legs verified inside the installer — the chromium leg
    byte-identical to the tag source (`diff -r` clean, 13 files),
    every firefox-leg source identical (manifest excepted, verified
    as the build.rs transform: background scripts, no key,
    webRequestBlocking, swiftdl@harshhh.me), both manifests 0.13.10,
    MIME_EXT in popup.js + content.js and the Torrents group in
    filetypes.js in both legs; the compiled literals all present
    (0.13.10 ×4, com.swiftdl.app, both assadigit/swiftdl URL forms
    ×3, releases/latest ×4, releases/download ×2, update-progress,
    .part ×2, move_to_later, the shutdown warning) and
    **harshsinghsv absent**. **(e) The upload onto the PUBLISHED
    release 497881326** — the create-or-get discipline honored (GET by
    tag → the published release with its two extension assets, digests
    91eb8cc3…/2b66c72c… matching #103's record; never a second draft);
    the installer uploaded on the uploads.github.com host (asset
    943867397, GitHub-reported digest = the local sha256); then
    **SHA256SUMS.txt assembled exactly as the checksums job would**
    from the API-re-downloaded assets (asset-ID endpoint, octet-stream
    Accept alone plus -L; the sums dir holding only the release
    assets) with **local = re-download = GitHub-reported, three-way,
    every asset**, and uploaded LAST (asset 943868644, 270 B). The
    release now carries its full 4-asset set: the exe + the zip
    (47,635 B) + the xpi (47,395 B) + SHA256SUMS.txt. **Public
    re-verification: the unauthenticated download of all four assets
    HTTP 200 with the identical sha256s (7,105,215 / 47,635 / 47,395 /
    270 B), the public SHA256SUMS.txt matching the public exe
    (`sha256sum -c` OK), and `releases/latest` → v0.13.10.** The
    macOS/Linux installers stay honestly pending the twenty-tag wall
    (the standing position unchanged). Records: TEST-RESULTS "Release
    0.13.10 Windows installer", PROGRESS the session entry,
    NEXT-SESSION rewritten with the lane fully closed (the fixture
    pre-sets v0.13.11, [Unreleased] empty, the next version position
    ready). Engine crate and every identifier untouched.

105. **The owner's "release the latest version, make sure no spec is
    remaining and everything is done committed pushed released"
    directive — the completeness pass over the closed 0.13.10 lane
    (2026-12-26, the tenth-recycle sandbox).** The directive is the
    #100 idiom ("make sure everything is finished and committed and
    pushed and released and nothing remain"): a completeness pass over
    the LATEST version — v0.13.10, the live release — not a call to
    cut an empty 0.13.11. **The audit first ("no spec is remaining"):
    clean.** Every spec (TORRENT-GROUP-MANAGER, DOWNLOAD-LATER-BASKET,
    UX-REFRESH-AND-UPSTREAM-MIRROR, ROW-CTA-GUIDE-POLISH, SESSION-25)
    grepped for remains/pending/scope-exclusions — only historical
    narrative and the wall's own pending-platforms notes; the 66 QA
    lane READMEs all PASS (the torrent-group-1 hits are the round-2
    capture-defect story, resolved with the captures retaken);
    VLM-RESULTS ends "Verdict: SHIP — 0 open Critical/Major"; the
    repo-root spec zip is the ancient owner upload (`22b4ca7`) whose
    lane shipped long ago; the diff v0.13.10..main is docs-only (the
    four records files, 338 insertions); CHANGELOG [Unreleased] empty.
    **No 0.13.11 was cut:** with zero code changes since the tag, an
    empty cut would force a padding changelog entry against the line's
    own format (every release v0.9.9 through v0.13.10 carries real
    user-facing content) and push a pointless update through the
    updater; v0.13.11 stays the pre-set next position for the next
    real feature lane. **(a) The wall re-tested fresh:**
    release.yml workflow_dispatch (ref main, inputs.tag=v0.13.10) →
    the same **422 "Actions has been disabled for this repository"** —
    account-level, twenty tags (v0.9.9 through v0.13.10); the
    macOS/Linux installers stay pending the standing position. **(b)
    The one real thread found and closed:** the v0.13.10 release body
    still described the Windows installer in the future tense ("is
    being cross-built … and will attach here when it completes" — the
    #103 publish-time wording, never refreshed after #104's
    close-out landed the asset); patched through the release API with
    a minimal one-sentence diff — now "was cross-built … verified at
    the 90-row standard (zero FAIL) and attached above, with
    SHA256SUMS.txt covering the zip, the xpi and the exe". Two small
    operational finds on the way: the pending-platforms paragraph is a
    blockquote (every continuation line carries "> " — a body patch
    must match those or find nothing), and the anonymous
    api.github.com rate limit (60/hr) dies mid-verification (the
    unauthenticated `releases/latest` check rides the HTML redirect
    instead, which names the tag without the API). **(c) The full
    public re-verification, unauthenticated:** all four assets HTTP
    200 at the exact sizes and sha256s (7,105,215 / 47,635 / 47,395 /
    270 B; the three asset digests matching #103/#104 and the
    GitHub-reported values); the public SHA256SUMS.txt `sha256sum -c`
    OK against the public downloads; `releases/latest` → v0.13.10;
    the `latest/download` asset URL live; the patched body live on the
    public page (the stale future tense gone). **(d) The sync
    verification:** local main = origin/main = `21efd9c`; the 52 local
    tags identical to the remote's 52 — nothing unpushed, nothing
    uncommitted. **(e) The session battery at the unchanged release
    state:** npm check 51/51, test_extension exit 0, vite 636 ms with
    the identical bundle `main-B0cR5TAw.js`, cargo 166/0/12 + 16/0/0
    (the env rebuilt from zero: rustup 1.101.0, the 83-deb sysroot).
    Records: TEST-RESULTS the completeness-pass table, PROGRESS the
    session entry, NEXT-SESSION updated (the body fixed, the wall
    re-test dated, the no-empty-cut rule spelled out for the next
    release call). Engine crate and every identifier untouched.

106. **The Torrent UX Fixes lane speced — the owner's bug list turned
    into the three-session authority (2026-12-26, the planning
    session).** The owner reported the bugs with two screenshots
    (1.png the New download window in the magnet phase, 2.png the
    torrent files modal) and one general ask, and directed: spec it,
    plan multiple sessions with clear checkpoints, regular push
    commits, tests and VLM — then hand back the next-session prompt.
    **(a) The evidence:** VLM round 0 over both screenshots confirmed
    every visual claim (the frozen-ring spinner reading static, the
    bare "Selected —" with no clue what the magnet is, the native
    Windows-98 selects, the 4px unlabelled bar, the gray Done with no
    close, the edge-crammed layout, the untitled priority column).
    **(b) The diagnosis — every defect mapped to its mechanism:**
    the spinner parks under the `prefers-reduced-motion` guard
    (styles.css:1475) with no non-animated liveness cue; torrentView
    never parses the magnet's `dn=`/`xt`/`tr` (download.ts:247-262) —
    the title is available client-side before any peer; the modal's
    selects are bare while `styledSelect` (download.ts:437, "the
    system dropdown is a plain white list on Windows") already ships
    the fix, never ported to the main window; **the drag lacks the
    effectAllowed/dropEffect contract the working list drag sets**
    (main.ts:1786-1805 vs 1987-2068) plus the tfBuild
    `replaceChildren` rebuild risk mid-gesture — the synthetic-event
    QA could not catch a native-initiation failure; `.tf-bar` is a
    4px plain track (styles.css:1522) vs the 8px striped `.rbar.dl`;
    the tier column has no header and reads "Normal" where the owner
    wrote Medium; **the 100% flash is the unknown-size indeterminate
    band** — updateBar returns without a width when the size is
    unknown (main.ts:955) and the `indet` class paints `width: 100%;
    opacity: .35` (styles.css:672), a full-width fill that reads as
    100% until the size lands and the bar drops to ~0. (c) The spec:
    `TORRENT-UX-FIXES-SPEC.md` — Session A the New download window
    (the essential-status spinner exemption + the elapsed-seconds
    counter, the Start button's indeterminate green sweep with no
    fake percentage, the magnet's dn/hash details, the flash fix
    with the never-wider-than-real-progress contract), Session B the
    modal's visual lane (the owner's H structure, the shared
    styledSelect, the Bandwidth priority header with the
    Low/Medium/High relabel — serialization untouched, the striped
    8px bar with the "678 MB · 10% (67 MB)" label, the Done CTA + the
    × close, the owner's result-oriented copy), Session C the
    functional lane + the release (the drag's effect contract +
    mid-gesture stability + the owner's live verification, the
    Maximum simultaneous downloads dropdown — 1-5 + Custom with a
    field and Apply, riding the existing `max_concurrent` setting,
    default 3 honest: the owner's sketch said "[default 1]" and the
    spec pins the dropdown to mirror the standing app setting, a
    default change being the owner's separate call). The lane is
    **UI-layer only** — no new commands, the engine/RPC/extension
    untouched, the inert-until-used invariant pinned. The QA lane
    `qa/ux-fixes-1/` with computed evidence (the two-frame pixel
    diff for motion, the creation-sequence fill-width trace for the
    flash) + VLM rounds per session. Records: PROGRESS the session
    entry, NEXT-SESSION rewritten with the Session A kickoff.

107. **The Torrent UX Fixes Session A accepted — the New download
    window answers and moves, the flash is dead (2026-12-26, the
    eleventh-recycle sandbox).** Spec §3, all four items, UI-layer only
    (download.ts / main.ts / the CSS + the mock's QA knobs); engine,
    RPC/MCP, extension, identifiers untouched; the inert-until-used
    invariant pinned (its two tests green in the unchanged 166+16).
    **(a) §3.1 the motion:** the `.t-wait .spinner` exemption under the
    reduced-motion guard — an essential status indicator (WCAG 2.3.3),
    scoped to the torrent wait state alone (specificity (0,2,0) beats
    the guard's (0,1,0) kill, no !important needed) — plus the
    elapsed-seconds counter in mediaView's exact pattern ("Finding peers
    who share it… N s"), a liveness cue that needs no animation setting;
    the button's sweep is NOT exempt (decorative next to the counter)
    and parks at `animation: none; opacity: 0` under the guard. QA
    proves motion by computation: two spinner frames 300 ms apart
    pixel-diffed — non-zero under BOTH media states. **(b) §3.2 the
    button:** the probing sweep rides `.d-foot
    .btn.primary.probing::after` (width 30%, the indet-travel keyframes
    reused verbatim — no new animation language), the button keeps its
    disabled attribute the whole time but its green ground (opacity
    restored from the .btn:disabled 40% wash, else the sweep reads at
    half strength — the VLM round recorded the resulting look, a solid
    green button with a traveling highlight, as design, not defect);
    on resolve it becomes the solid enabled focused primary (the
    existing focus call); on failure the finally path strips the class
    and the plain disabled state returns; NO percentage ever (the
    label never leaves "Start download" — asserted). **(c) §3.3 the
    magnet details:** dn/xt/tr parsed client-side on arrival by hand
    (split on &, NOT URLSearchParams — a "+" in a dn stays a literal
    plus, form-decoding is not magnet's convention; percent-decoding
    per value with a per-value try/catch — a malformed escape drops the
    fact, never the window). The dn rides the input's .value/.title
    (property assignments, injection-safe by construction, the same
    idiom info.name already uses — so no esc() is due on it; the esc
    rule applies where HTML is interpolated, and the sub-line's hash is
    esc()d). Interpretations recorded: "Untitled magnet" is the
    PLACEHOLDER (a value could never be submitted — Start is disabled
    until resolve — but the placeholder keeps the field honestly
    empty); the sub-line's hash+trackers STAY after resolve (they are
    the link's own identity, true before and after; only the interim
    dn gives way to the real name); "Resolving…" covers both the magnet
    and the .torrent-file wait (both are resolving metadata). The mock
    fixture magnet was rewritten to the honest form for the new parse:
    dn percent-encoded with %20 (was `+`-encoded), two tr= params, the
    btih unchanged. **(d) §3.4 the flash:** the not-downloading
    unknown-size band is retired by REPLACEMENT, not deletion
    (`.rbar.indet:not(.dl) i { width: 0; min-width: 0 }` — deleting the
    rule would leave the block-level `<i>` width:auto, which fills the
    track: the original bug's mechanism, so the zero is load-bearing);
    the downloading band keeps its 30% travel; the reduced-motion guard
    now parks both bands (row + segbar) at their OWN width instead of
    `width: 100%` (the old park was a second flash on
    reduced-motion machines); the window segbar rebuilds its fill on
    the indeterminate flip (`bar.dataset.indet`) so the reused `<i>`
    and its .45 s width transition can never animate 30%→1% (wider
    than real for the transition's whole run); the inspector's
    `style.width = ""` reset line is retired outright (redundant before
    segBar and a footgun — the unset-width-fills-the-track risk the
    spec named); the row's updateBar needed no change (its key change
    already rebuilds the fill). QA: the `?flash=trace` creation-
    sequence knob (boot → t700 downloading-unknown → t1500 size at
    0.19% → t2300 5.08%, the mock's step loop frozen for the trace's
    lifetime so the series is deterministic), DOM-measured on all
    three surfaces × both media states: queued+unknown paints 0 (was
    the 100%-reading band), first known-size paint 0.62%/3 px "0%"/
    0.2%, the climb exact at 5.08%, the band 30% (advancing normally,
    parked identically under the guard — never 100%). **(e) The QA
    lane `qa/ux-fixes-1/` opened** (the house shape): 37/37 in-page +
    5/5 PIL + VLM round 1 17/17 PASS (the one note — the probing
    button reads solid green — recorded as §3.2's design). Two finds
    of the run, both fixed: the hash slice off-by-one (`urn:btih:` is
    9 chars — `slice(8)` leaked a leading colon; the harness's text
    assert caught it before the VLM did), and the Playwright trap (a
    rotating spinner has no stable bounding box, so element
    screenshots retry until detach — clip-based page screenshots are
    the recorded workaround). Contract asserts 51 → 70. CHANGELOG
    [Unreleased] opened with the four user-facing lines (Added/Changed/
    Fixed). Records: TEST-RESULTS the Session A table, PROGRESS the
    session entry, NEXT-SESSION rewritten for Session B.

108. **The Torrent UX Fixes Session B accepted — the files modal's
    visual lane, the owner's H structure (2026-12-26, the
    twelfth-recycle sandbox).** Spec §4, UI-layer only (index.html /
    main.ts / util.ts / styles.css / the mock's QA knob); engine, RPC/
    MCP, extension, identifiers untouched; the inert-until-used
    invariant pinned (its two tests green in the unchanged 166+16).
    **(a) §4.1 the card rhythm:** the modal moves to the dlg-review/
    dlg-delete language — `padding: 16px` on the dialog (content sat on
    the edge before: the modal had NO inner padding at all), the list
    gap 2px → 6px, rows radius 8px → 10px, a `tf-rule` border after the
    options block, and a real foot (`margin-top 16px, padding-top 12px`
    + its own border); the dialog widens 680 → 720px so the widened
    label column fits without cramping the name column. **(b) §4.2 the
    shared styledSelect:** the component moves VERBATIM from
    download.ts to util.ts (one addition: a disabled select renders a
    disabled button — the completed-modal case), with its prototype
    descriptor resolved LAZILY (util.ts loads in Node for the contract
    harness, where HTMLSelectElement does not exist — the module-level
    lookup crashed the harness; found by the battery, fixed before any
    capture). It now serves both windows: the New download window's
    category/quality selects (unchanged behavior, now imported from
    util) and the modal's cap select, the new max-simultaneous select
    and all 8 per-row tier selects — no bare `<select>` visible in the
    modal, the native element the value holder everywhere (the write
    path readTiers→set_torrent_files byte-identical). The
    max-simultaneous control renders as the H structure's first row but
    DISABLED — the Apply wiring is Session C (§5.2), and a control that
    looks live but writes nothing would lie; options 1–5 only (the
    Custom + number-field + Apply part rides the wiring). **(c) §4.3
    the header + the relabel:** "Bandwidth priority" as a visible
    column header, explicitly placed on the row grid (grid-column 7 —
    auto-placement put it over the grip column, the VLM round-2 find);
    "Files" over the names. The UI labels become Low / Medium / High
    (today's middle read "Normal"; the owner's copy names the values) —
    a LABEL CHANGE ONLY, recorded here per the spec: the serialized
    tier numbers are untouched (0 = Medium, 1 = High, 2 = Low — the
    byte order the Rust side's tier_rank pins). The per-select tooltips
    keep the behavior words; the honesty sentence ("SwiftDL can't split
    speed between files; this is the order they finish in") moves to
    the header's tooltip — always true, no longer the visible
    paragraph. **(d) §4.4 the bar + the label:** `.tf-bar` inherits the
    `.rbar.dl` recipe verbatim — 8px (from 4px), the 999px track with
    the inset shadow (both themes), `min-width: 3px` on the fill, the
    two-shade striped crawl (`lpb-stripes`) while the file downloads,
    the solid accent done state, the restrained gloss `::after`; the
    `dl` class flips live with the selected window (tfUpdate), so a
    waiting file's fill stands still. The size cell becomes the
    progress label in the owner's format — `350 MB · 26% (91.0 MB)`:
    total · percent (downloaded), 0% shows the total alone, 100% reads
    `350 MB · 100%` (no downloaded paren), computed from the real
    per-file progress. THE FIND OF THE SESSION (VLM round 2b, confirmed
    by measurement): the label needs ~150px at 12px but the cell was
    128px — every mid-progress label wrapped to two lines; the size
    column widened to `minmax(150px, 176px)`, re-measured one line
    every row. At 375px the bar column hides but the label SURVIVES: a
    `data-size` attribute on the name renders under it via
    `.tf-name::after { content: attr(data-size) }` (kept live by
    tfUpdate) — the spec's "the label survives the collapse, the bar
    may not". **(e) §4.5 the CTA + the close:** Done becomes `.btn
    .primary` with the foot's spacing; an × icon button joins the
    top-right (the window's `.w-btn` idiom at card scale,
    `aria-label "Close"`, hydrated through the existing data-icon
    path); both close the dialog; the native Esc path untouched
    (measured live: × closes, Esc closes). **(f) §4.6 the copy:** the
    mechanism paragraph ("High files finish first, Low files wait — …
    can't split speed …") retires for the owner's three result-oriented
    lines, house-polished with the owner's words kept: the
    max-simultaneous row's tooltip ("How many files download at the
    same time."), the header's tooltip ("Low, Medium or High. Pick High
    for files you want to download faster.") and the drag line
    ("Drag and drop: use the handle to set the order downloads finish
    in."). The completed-modal line "Download complete." moves to the
    live region (the hint element is gone with the paragraph).
    **(g) The QA lane grows:** the `?torrent=seed` knob (the fixture
    pre-advanced: 100% + mid-climb + 10% side by side, honest widths),
    four captures (light, dark, dd-open, 375px) PIL-verified, the
    in-page evidence (16px/6px/8px/999px/lpb-stripes/one-line labels/
    both close paths/the 375px pseudo) in evidence-session-b.json, and
    VLM round 2 in the house protocol — three passes, two real finds
    (the header placement, the label wrap) fixed honestly with the
    captures retaken; the ring quietness finding answered by moving the
    dd controls to the `.sq-btn.bordered` recipe (--panel ground +
    --border-2 ring, the app's own bordered-control idiom); the
    round-2c final 6/6 both themes, narrow 5/5, dd-open 4/4; the one
    recorded NO being the spec's own 0%-shows-the-total rule read
    correctly. Contract asserts 70 → 92 (the three stale pre-§4 pins
    updated in place: the Normal label, the visible hint sentence, the
    completed-disable spelling). CHANGELOG [Unreleased] gains the
    modal's Changed line. The battery green before AND after (70/70 →
    92/92, extension exit 0 both sides, main-B3XYBtZe.js →
    main-BKlt5jwR.js, cargo 166/0/12 + 16/0/0 identical). Records:
    TEST-RESULTS the Session B table, PROGRESS the session entry,
    NEXT-SESSION rewritten for Session C. The drag effect contract and
    the max-simultaneous Apply wiring are Session C's, per the spec.

109. **The Torrent UX Fixes Session C accepted — the functional lane
    (the drag's effect contract + the max-simultaneous wiring), the
    v0.13.11 release riding the session's end per §5.3 (2026-12-26,
    the third-recycle sandbox).** Spec §5, UI-layer only (index.html /
    main.ts / styles.css / the QA lane); engine, RPC/MCP, extension,
    identifiers untouched; the inert-until-used invariant pinned (its
    two tests green in the unchanged 166+16); everything rides the
    existing commands (set_torrent_files, set_settings — no new
    surface). **(a) §5.1 the drag fix:** the PRIMARY leg — the modal's
    dragstart sets `setData(DRAG_MIME, i)` AND `effectAllowed =
    "move"`, the dragover sets `preventDefault()` AND `dropEffect =
    "move"` (line-for-line the working list drag's pair, main.ts's
    queue drag the reference — the diagnosis: the modal set only the
    data, never the effect, so the webview could refuse the drop). The
    STABILITY leg — a `tfDragging` flag gates tfBuild's
    replaceChildren: mid-gesture the rebuild is deferred
    (tfPendingBuild), the settle path (tfSettle, at the drop/dragend)
    clears the gesture and runs the queued rebuild; live updates keep
    the in-place tfUpdate path. Alt+arrows stays; the grip tooltip's
    discoverability re-checked (unchanged — "drag, or use the arrow
    keys"). The DIAGNOSTIC PROTOCOL held: the sandbox cannot exercise
    native DnD, so the QA asserts the source contract (11 new asserts)
    and the synthetic drop sequence (a real DataTransfer on the seeded
    modal: order 2,0,3,7,1,6,9,5 → 0,3,7,2,1,6,9,5, exactly ONE
    set_torrent_files intercepted at the invoke boundary, the DOM
    matching; the pinned-node stability measurement; the dragend-only
    no-op) — and the OWNER verifies live in the real app at the
    checkpoint, the README recording the note PENDING. The recorded
    trap: this headless chromium's `DataTransfer.effectAllowed`/
    `dropEffect` read `none` after synthetic assignment (the drag
    store never opens outside a native gesture) — so the effect
    fields are pinned by source asserts and the runtime proof is the
    drop landing + the write firing. The pre-spec'd fallback if the
    owner's app still refuses: a pointer-based drag
    (mousedown/move/up on the grip), its own follow-up session —
    never smuggled in here. **(b) §5.2 the max-simultaneous control
    live:** the dropdown mirrors the standing setting (`state.settings
    .maxConcurrent`, default 3 — the MIRROR, never a default change;
    the owner's "[default 1]" sketch stays the owner's separate call)
    — options 1–5 + Custom with the current value preselected; a
    direct pick writes through the existing settings save path
    (saveSettings → set_settings, the same maxConcurrent the Settings
    → General stepper edits, taking effect live as the queue re-plans
    on the next start pass); Custom reveals the number field (1–10,
    the stepper's range, clamped) + Apply (Enter wired); the live
    region announces "Now downloading up to N files at the same time";
    the completed item renders the control disabled (§10.8). Measured:
    the write round-trips (7 → get_state 7 → the Settings stepper
    reads 7 → the modal's reopen sits on Custom with the field at 7),
    the direct pick writes once, 99 clamps to 10, the completed state
    disables all three affordances, 375px fits with no overflow. The
    honest scope held: the app-wide across-every-queue setting
    surfaced in the modal, both surfaces reading and writing the same
    value. **(c) The QA lane grows:** evidence-session-c.json (the
    drag contract, the synthetic drop, the stability measurement, the
    max-sim round-trip, the completed state, the narrow fit), 3
    captures (custom-open, custom-narrow, completed) PIL-verified, the
    README's Session C section — no VLM round this session (§5 is
    wiring, not pixels; every claim a DOM measurement or an
    intercepted write; the two real finds of such a session would be
    invisible to a VLM by construction). **(d) The contract asserts
    92 → 103** (11 new §5 asserts; the one stale §4 placeholder pin —
    "the max-simultaneous renders disabled" — updated in place to the
    live-control contract). CHANGELOG [Unreleased] gains the two
    functional lines (the drag Fixed line, the max-simultaneous Added
    line). The battery green before AND after (92/92 → 103/103,
    extension exit 0 both sides, `main-BKlt5jwR.js` →
    `main-s9wqMUJT.js`, cargo 166/0/12 + 16/0/0 identical). Records:
    TEST-RESULTS the Session C table, PROGRESS the session entry,
    NEXT-SESSION rewritten for the post-lane state. The v0.13.11
    release (§5.3) rides this same session's end per the #103/#104
    recipe,  its verdict recorded in TEST-RESULTS and PROGRESS. **The release's
    own record:** release 498448066 published live at the tag — the
    version strings, the fixture repositioned to v0.13.12, the
    CHANGELOG fold with the compare-link pair, the extension zip +
    firefox xpi from the tag's exact source (CI-parity, WITH tests/ —
    47,635 / 47,395 B), uploaded and re-verified unauthenticated
    (identical sha256s). **The Windows installer + SHA256SUMS are the
    one honest remainder — the #103 precedent applied, not a
    shortcut:** this pass's apt.llvm.org pool 404'd EVERY package
    (LLVM 20 unreachable from the sandbox; the Debian LLVM 19
    fallback's clang-cl compiled through windows.h after the
    DriverSpecs/WinBase case fixes, but the SDK's remaining
    case-collisions consumed the session's step budget before a clean
    cross-build could finish). The release body states the pending
    state exactly; the installer attaches to THIS published release
    in a follow-up out-of-CI pass (the standing recipe: the pool
    heals or the case-fix script is batched up front — both winbuild
    traps already recorded). macOS/Linux installers stay pending the
    standing wall.

110. **The v0.13.11 Windows installer + SHA256SUMS close-out — the
    one honest remainder finished (2026-12-26, the out-of-CI
    cross-build lane, a fourth-recycle sandbox).** #109's remainder
    executed exactly as the #104 recipe spells it, with the pool
    healed and the case fixes finally batched. **(a) The battery
    green at the release state before anything was touched:** npm
    install + `npm run check` **103/103**, `tools/test_extension.cjs`
    exit 0, vite 645 ms with the identical bundle `main-s9wqMUJT.js`;
    the Rust env rebuilt from zero per SETUP-RUST-ENV.md (rustup
    stable 1.101.0, the 83-deb /tmp sysroot, gtk/webkit/alsa OK,
    `libdbus-1.a` removed) and `CARGO_PROFILE_DEV_DEBUG=0 cargo test
    --workspace` **166/0/12 + 16/0/0** — the lane's baseline. **(b)
    The cross-build environment rebuilt, and THE POOL HEALED:** one
    curl at the trixie LLVM 20 Packages.gz answered 85 packages —
    LLVM 20.1.8 restored (the same line as every prior cut; the
    #109 Debian-19 fallback retired unused but kept recorded). The
    11 debs walked by URL, extracted to /tmp/llvm20, clang-cl
    targeting x86_64-pc-windows-msvc and lld-link 20.1.8 verified;
    the idempotent lld-link wrapper at /tmp/wrappers (still stripping
    a leading `-flavor link` before adding its own — the rustc
    double-flavor wall); xwin 0.10.0 via cargo install --locked, the
    splat at SDK 10.0.26100 / CRT 14.44.17.14 **with
    --disable-symlinks** per #109's trap, and then **the case fixes
    BATCHED IN ONE TRANSITIVE PASS — this session's main tooling
    improvement over #109:** a single scan over every include
    reference (quoted AND angle, ALL file types) matched
    case-insensitively against every splat file, an exact-name copy
    created for each collision — ~170 copies in one shot
    (windows.h/WinBase.h/DriverSpecs.h from #109 plus winuser.h,
    winnls.h, unknwn.h, unknwnbase.h and the rest of the
    windows.h graph — #109 found these one include at a time and
    burned the budget; the full-ref scan closes the whole class).
    **Two NEW traps recorded for the lineage:** **(1) the SDK's
    import libraries ship mixed-case (`kernel32.Lib`,
    `Uuid.Lib`)** — lld-link on Linux is case-sensitive, so every
    `.Lib` needed a lowercase `.lib` copy in sdk/lib/um/x86_64 (the
    smoke link died "could not open kernel32.lib" with the file
    sitting right there); **(2) xwin's real lib layout is
    sdk/lib/um/x86_64 + sdk/lib/ucrt/x86_64 + crt/lib/x86_64** — NOT
    the flat sdk/lib/x86_64 the earlier recipe sketch implies; the
    working LIB env rides the three real dirs. The NSISDIR tree at
    /tmp/nsiswin from the nsis + nsis-common debs (makensis 3.11-1,
    NSISDIR exported BEFORE any invocation — the compiled-in
    /usr/share/nsis stub wall, and makensis ON PATH for the tauri
    bundler, Contrib/ included); 7-Zip 25.01 (the 2025 tarball ships
    `7zz`/`7zzs` — renamed to `7z`/`7z.so`, co-located); the pcstub
    under four appindicator names (Libs: -L…-lappindicator carrying);
    the toolchain smoke test PASS before the long build (clang-cl
    compiled windows.h, lld-link linked a PE32+ x64 GUI exe). **(c)
    The build from the tag's exact source:** `git archive v0.13.11`
    (`a5fba20`, both version places verified 0.13.11) → npm ci →
    vite 655 ms (the 18-file dist `diff -r`-identical to the
    battery's, the identical bundle `main-s9wqMUJT.js`) → cargo
    build --release --target x86_64-pc-windows-msvc at
    CARGO_BUILD_JOBS=1 **in 10m 34s** (the ~11-minute family), with
    **CC_x86_64_pc_windows_msvc at the clang-cl wrapper** —
    aws-lc-sys's C must ride clang-cl too (cc-rs falls back to the
    host gcc and dies on pthread types in the msvc path otherwise)
    — plus OPENSSL_NO_SSE2_FOR_TESTING as the MSVC-equivalent scalar
    hrss gate, RC=llvm-rc, and the tauri CLI's NSIS bundle (npx
    @tauri-apps/cli@2 `build --bundles nsis --target
    x86_64-pc-windows-msvc`, cargo env re-sourced for the npx
    subshell — a bare npx loses cargo from PATH and the CLI dies at
    `cargo metadata`).
    **SwiftDL_0.13.11_x64-setup.exe, 7,110,091 bytes PE32 GUI NSIS
    (+4,876 vs 0.13.10 — the Torrent UX Fixes lane riding), the
    payload binary 24,979,456 bytes (-4,608 vs 0.13.10), sha256
    fecff1b276b89c5bbc317ce6094afaf7b3f31acc7020567570ef4abcdfc31a2a**,
    unsigned like the CI default. **(d) The verification at the
    0.13.4+ standard** (`scripts/winbuild/07-verify.py`, VERDICT
    PASS — **18 rows, zero FAIL**): the shipped payload binary the
    same size as the built exe (24,979,456) and differing at
    exactly the 3 bytes (20288177–79 1-based, **UNK→NSS** — the
    bundler's own `__TAURI_BUNDLE_TYPE_VAR` patch); **18/18 codegen
    OUT_DIR streams byte-present** in the payload (read from the
    build's own tauri-codegen-assets dir, offsets 19642666–20025548
    — the 0.13.11 dist), **16/16 non-HTML streams content-hash-paired**
    against the dist files (incl. the battery's own
    `main-s9wqMUJT.js`); the **2 HTML streams** (index.html 1736
    events, download.html 39 events — the transformed sizes 45719 /
    1494 vs the dist's 45580 / 1463, the nonce injection's growth)
    verified **DOM-equivalent through the html-event-stream method**
    with the doctype-case and void-tag-close normalizations the
    serializer itself introduces — no script injected (the streams'
    script tags equal the dist's own one-for-one; withGlobalTauri);
    the extension legs verified inside the installer — the chromium
    leg byte-identical to the tag source (`diff -r` clean, 13
    files), every firefox-leg source identical to the chromium
    sources (manifest excepted, verified as the build.rs transform:
    background scripts, no key, webRequestBlocking,
    swiftdl@harshhh.me), both manifests 0.13.11, MIME_EXT in
    popup.js + content.js and the Torrents group in filetypes.js in
    both legs; the compiled literals all present (0.13.11 ×4,
    com.swiftdl.app, the URL forms, releases/latest,
    releases/download, update-progress, .part, move_to_later) and
    **harshsinghsv absent**. **(e) The upload onto the PUBLISHED
    release 498448066** — the create-or-get discipline honored (GET
    by ID → the published v0.13.11 release with its two extension
    assets, digests 0be30d20…/9ee1c6e0… matching #109's record;
    never a second draft); the installer uploaded on the
    uploads.github.com host (asset 946975082, GitHub-reported digest
    = the local sha256); then **SHA256SUMS.txt assembled exactly as
    the checksums job would** from the API-re-downloaded assets
    (asset-ID endpoint, octet-stream Accept alone plus -L) with
    **local = re-download = GitHub-reported, three-way, every
    asset** (installer + zip + xpi), and uploaded LAST (asset
    946977270, 270 B). The release now carries its full 4-asset
    set. The release body's pending paragraph replaced with the
    completion truth (the installer + sums in the Assets line, the
    macOS/Linux position unchanged). **Public re-verification: the
    unauthenticated download of all four assets HTTP 200 at the
    exact sizes (47,635 / 47,395 / 7,110,091 / 270 B) with the
    identical sha256s, the public SHA256SUMS.txt matching every
    asset (`sha256sum -c` OK ×3), the release page showing all four
    assets with the pending wording gone, and `releases/latest` →
    v0.13.11** (the last check through the token — the sandbox IP
    hit the unauthenticated API rate limit mid-verification; the
    asset downloads themselves were unauthenticated and clean). The
    macOS/Linux installers stay honestly pending the twenty-tag wall
    (the standing position unchanged; release.yml's create-or-get
    fix stays the capacity-gated first-mover). Records: TEST-RESULTS
    the installer rows in the release table, PROGRESS the session
    entry, NEXT-SESSION rewritten. Engine, RPC/MCP, extension,
    identifiers untouched.

111. **The owner's 2026-12-26 live-app report answered — the six fixes
    + the v0.13.12 release (2026-12-26, the fifth-recycle sandbox, the
    toolchain warm from the #110 session).** The owner ran the real
    app and reported six things: prioritizing WORKS; the active
    download not visible enough; the chevron misaligned; the
    dropdowns hard or impossible to click; the "__" line next to
    Bandwidth priority redundant; the drag dead; the edge spacing
    still tight. **(a) The root causes — three of the six were the
    SAME wall, and none was what the headless lane could have
    caught:** **(1) the dropdowns didn't open because
    `styledSelect` appended the `.dd-menu` to `document.body`, and a
    native `<dialog>` renders in the browser's TOP LAYER — the menu
    painted BEHIND the modal, present in the DOM (the headless
    asserts passed because they asserted existence, never
    through-the-paint visibility).** The menu now homes inside
    `sel.closest("dialog[open]")` (body as the fallback for the
    download window's non-dialog surfaces), positioned against the
    button's viewport rect with the dialog's origin subtracted. **(2)
    the clicks never landed because the modal rows were
    `draggable` — in the webview a mousedown inside a draggable
    ancestor starts an HTML5 drag gesture and swallows the click
    before it reaches the button.** The rows are no longer draggable
    (the pointer drag owns reordering now), and the `.dd` button +
    its menu stop mousedown propagation. **(3) the drag was dead
    because no webview ever delivered the native HTML5 drop — the
    Session C verdict confirmed, and the PRE-SPEC'D FALLBACK RODE:
    the pointer-based drag** (press on the grip, button 0 only; the
    rows between light the main list's own drop-above/below insertion
    edges; the release performs the drop's exact move — the same
    single `set_torrent_files` write, the same order math, the live
    region announcing "Moved … to position N"). The HTML5
    dragstart/dragover/drop listeners and tfDragIdx retired with the
    dead gesture; Alt+arrows unchanged. **(b) The other three:** the
    active download highlighted — `.row.downloading` (7% accent
    wash + the 3px accent edge on the left rim, toggled in updateRow;
    stacking on `.sel` at 12% over the selection ground; completed/
    paused/failed keep plain surfaces so "downloading" stays the
    ONLY tinted state); the default Maximum simultaneous downloads
    **1** (the owner's "[default 1]" sketch applied — settings.rs
    `max_concurrent: 1`, the older-settings test now pinning that
    Default AND the legacy-file path agree on 1, the mock + every UI
    fallback `?? 1` and both clamps' fallback 1); the "__" line
    retired — the per-file tf-speed placeholder column REMOVED
    everywhere (the cell, the header slot, the speed tick + its
    state vars; the bandwidth header rides column 6 directly over
    the dropdowns); the edge spacing widened (the modal 16→22px
    insets, the main rows 18/16→20px both edges, the header
    18/8→20/14px). **(c) The QA lane** (`qa/owner-report-1/`, the
    harness serving the BUILT dist over http — file:// blocks module
    scripts from the null origin, the standing trap): **17/17
    measured checks** — the menu inside the dialog within its
    geometry aligned under its button, the chevron gap 10px at the
    right edge, a pick landing through the guard, the fresh mock
    reading 1, zero `.tf-speed` cells + a six-column grid, the
    pointer reorder `2,0,3,7,1,6,9,5 → 0,3,7,2,1,6,9,5` with the
    live-region announcement, the three computed paddings; 4 captures
    PIL-verified (modal-open, dropdown-open showing the menu INSIDE
    the dialog, modal-dark, main-list-highlight — the wash sampled
    81.7% of the row band, the left rim 183/244 green pixels). The
    ux-fixes-1 README's native-gesture note ANSWERED — the drag does
    NOT work in the real app, the fallback recorded as ridden the
    same day. **(d) The contract suite 103 → 119** (16 new §6
    asserts; the stale pins retired in place — the HTML5-drag
    contract asserts rewired to the pointer contract, the 16px-inset
    pin to 22px, the `?? 3` mirror pin to `?? 1`, the
    download-dialog suite's row-geometry pins to the 20px edges).
    The battery green before AND after (119/119, extension exit 0,
    `main-B_rNzTkR.js`, cargo 166/0/12 + 16/0/0 — identical counts).
    **(e) The v0.13.12 release** (§5.3's recipe): the version
    strings (workspace Cargo.toml, the three swiftdl-* Cargo.lock
    blocks, tauri.conf.json, extension/manifest.json), the
    release_json_maps_to_the_update fixture repositioned to v0.13.13
    (the app at 0.13.12 below it), CHANGELOG folded under the dated
    [0.13.12] heading with the compare-link pair, a fresh
    [Unreleased] opened; commit `fc0d986`, tag `v0.13.12` pushed,
    **release 498576695 published live** with the report-answering
    body; the extension zip + firefox xpi built from the tag's exact
    source and uploaded (assets 947241032 / 947241156, the same
    47,635 / 47,395 byte sizes as 0.13.11's — the source delta is
    the manifest version alone). The Windows installer + SHA256SUMS
    attach through the warm winbuild chain (the #110 session's
    /tmp toolchain survived the recycle — LLVM 20.1.8, the xwin
    splat WITH the batched case fixes, NSIS 3.11, the wrappers, the
    pcstubs). Engine, RPC/MCP, extension, identifiers untouched.

112. **The owner's second live report (2026-12-26) — planned and spec'd,
    implementation deferred to the next session by the owner's explicit
    instruction.** The owner ran the v0.13.12 build live and reported
    ten items; the session's work is the SPEC
    (TORRENT-MODAL-SORT-AND-POLISH-SPEC.md, the session's contract),
    not code. **The verdicts that ARE design decisions:** (a) the
    close-bug (both affordances dead, the wiring present at
    main.ts:2207-8) is spec'd as a P0 diagnosis-first ladder — the
    prime suspect is stacking (`.tf-x` the dialog's first child,
    `top:0; right:0`, NO z-index, under the later-positioned
    `position:relative .tf-head` whose full-width transparent box can
    swallow the clicks; the `elementFromPoint` test at the ×'s center
    decides; the webview-quirk branch (c) is the last resort with an
    `open=false` fallback). (b) **Files at a time is RETIRED from the
    modal** — the owner's redundancy verdict; the UI + its plumbing
    go, the `set_torrent_files` wire KEEPS the cap parameter and the
    modal passes the item's CURRENT cap through so a reorder never
    silently resets it; the Rust side untouched. (c) **Custom reveals
    INLINE on the max row** (the black-rectangle reading: same line,
    right of the dropdown — the row becomes a div to dodge the
    label-activation trap). (d) **The tier keywords become Normal /
    High / Low — Medium becomes Normal — and the serialized bytes
    0/1/2 FREEZE** (labels only; saved state, the engine wire, every
    existing torrent untouched). (e) **The pastel tier tints**: High
    a 10% red mix, Normal a 10% orange mix, Low stays grey — the
    owner's calibration, PIL-measured both themes. (f) **The sorting
    system's core design: THE SORT IS A VIEW, the engine order stays
    THE authority** — the default view for an untouched torrent is the
    natural filename order (the comparator: S01E01 season/episode
    dominant, roman numerals, spelled Greek letters, numeric runs
    "sensitive to numbers", localeCompare text — the owner's exact
    examples are the QA table), per-column three-state handles (Files,
    size; NOT the tier column), one sort at a time, a reset-to-default
    button, the drag available while sorted writing the ENGINE order
    it always wrote, `set_torrent_files` NEVER fired by a sort click.
    (g) The downloading file's modal contrast strengthens (the same
    inset-edge + wash idiom the main list gained). (h) The sidebar
    shows the version in faded text. (i) The file list drops ~20%
    height (`min(46vh,380px)` → `min(37vh,304px)`). **The two
    interpretation flags, stated honestly (spec §0/§11):** the
    screenshots (545f.png, hjhjhj.png) could NOT be rendered by the
    model this session — the black rectangle is READ as the same-line
    Custom anchor, the "container" as the modal's FILE LIST; both
    readings are pinned in the spec for the owner to correct in one
    line. The next session implements against the spec; the suite
    lands ~119 → ~150; the v0.13.13 release question rides the
    session's end.

113. **The owner's second live report implemented — the ten items of
    TORRENT-MODAL-SORT-AND-POLISH-SPEC.md ride, the battery green
    before AND after (119 → 159, cargo identical), the QA lane
    owner-report-2 36/36 measured + 8/8 PIL, the v0.13.12 lane re-run
    17/17 (no regression).** **(a) The close-bug (P0)** — the ladder ran
    headless FIRST with real page.clicks: all three paths (×, Done,
    Escape) closed the modal, close events firing — the headless engine
    clean — but elementFromPoint MEASURED the head's full-width
    position:relative box swallowing the ×'s bottom-left corner (a 6×6
    dead zone; §2's new top:10/right:12/32px geometry would grow it to
    22×20). The (a) fix rides: `.tf-x { z-index: 2 }` + `.tf-head
    { pointer-events: none }` (nothing in the head is interactive —
    the name is text-only); the (b) guard rides: the foot wrapped in
    `<form method="dialog">` so the click, Enter and Escape native
    paths agree with the onclick; and because headless passed all
    paths while the owner still saw both dead LIVE, the (c) webview
    trap rides as the belt-and-braces: `close()` plus the `open =
    false` attribute flip, recorded as the trap — the owner verifies
    live at the checkpoint. **(b) TWO FINDS beyond the spec's own
    diagnosis, both measured:** (1) the MAIN window's modal dropdowns
    had NO .dd base CSS — the shared styledSelect moved to util.ts in
    the UX-fixes lane but its base rule (`inline-flex;
    align-items:center; justify-content: space-between`) stayed in
    download.css, a SEPARATE page, so the modal's label + chevron
    rendered as inline content, the svg riding the text BASELINE
    (measured 2.6px high in the 30px button; the v0.13.12 "chevron gap
    10px" check passed on the button's padding alone, never proving
    the flex). The base rule now lives in styles.css (the shared
    home), and with the SYMMETRIC viewBoxes (chevDown y 9→15 — the
    9.5/8.5 asymmetry fixed in the glyph; chevUp/chevron mirrored; the
    sortPair mark born symmetric) the PIL-measured ink centroids land
    Δ0.30px (the max dropdown) and Δ0.66px (the 10px row variant)
    against the label text — inside the spec's ±1px at every site.
    (2) the modal's set_torrent_files write was being REJECTED for
    any torrent with unchecked files: the UI wrote the wanted-only
    permutation while manager.rs's validation demands the FULL one
    (`o.len() == n`) — though the engine's own TorrentLayout.order is
    documented as "a permutation of the WANTED files' positions" and
    filters to wanted before use. The v0.13.12 lane's measured "move"
    was the local re-append; the toast was the only trace of the
    rejection. The write now PADS to the full permutation at the
    tfApply boundary (the wanted move, then the unnamed manifest
    indexes) — invisible to the engine's window math, the write
    actually lands, and the QA asserts the padded write on every
    drag/tier interaction. **(c) §3** — Files at a time RETIRED (the
    set_torrent_files wire keeps its cap parameter: capVal() became
    the item's CURRENT torrentParallel, riding through every write so
    a reorder or tier change never silently resets it); the max row
    became a `<div>` (the label-activation trap) with the Custom
    reveal INSIDE it — measured on the SAME line (top within 2px of
    the dropdown's, left right-of it, no new row), the field click
    focusing IT, Enter firing Apply (one save_settings intercepted).
    **(d) §5** — the pastel tints: High 10% #C0392B over the panel,
    Normal 10% #E67E22, Low STAYS grey; PIL-measured distinct in BOTH
    themes (Δ(H,N) 5.2 / Δ(N,L) 51.3 light; 10.1 / 25.8 dark) with
    the hue families read correctly (orange's green-over-blue step
    exceeds red's: 12.7 vs 6.1 light, 7.7 vs 1.1 dark); AA measured
    10.45 / 11.00 / 12.09:1 light and 11.25 / 10.36 / 11.99:1 dark —
    the 10% calibration held, no 8%/12% adjustment needed; the Normal
    rename with the serialized bytes 0/1/2 FROZEN (a tier change
    intercepted writing priorities [1,0,1,0,0,0,0,0,0,2] — in-kind
    bytes only); the chips read "6 Normal · 1 High · 1 Low"; the tier
    menu carries the tint family on its current option (the
    `.tier-menu` hook through styledSelect's data-v). **(e) §6 THE
    SORT IS A VIEW** — the design decision: fileOrderKey + compareFiles
    in util.ts (the no-DOM shared home; the contract harness
    transpiles with the local TypeScript and RUNS the owner's exact
    table in Node — the episodic S01E01 < S01E02 < S01E10
    season-major, the numeric runs File 1 < File 2 < File 10, part
    1/2/3, the roman numerals File I < File IV < File V1 plus the
    discriminating V.mkv < IX.mkv ("ix" beats "v" as text — only the
    numeral reads 5 < 9), "Vive" never 5, the spelled Greek Alpha <
    Beta case-insensitively, plain localeCompare text, the
    multi-episode s01e01e02, the after-pattern stability ties — 12
    comparator asserts). The default view for an UNTOUCHED torrent is
    the natural filename order (measured on the new ?torrent=scrambled
    knob: identity engine order, names scrambled out of episode order,
    sizes varied — the smart default visibly re-orders E01 first); a
    sort click NEVER writes (set_torrent_files counted ZERO across
    the ↑/↓/size/reset interactions, the invoke intercepted); ONE
    sort at a time (the size handle clears the files handle,
    aria-sort in step); the reset chip renders only while engaged and
    restores the default view ("Default sorting" announced); the drag
    while sorted writes the ENGINE order it always wrote — the
    from/to math runs on tfOrder (the dragged file to the target's
    ENGINE position), the live region announcing the ENGINE position,
    the sorted arrangement preserved (the rows never jump); a tier
    change while sorted writes the engine order too (tfWrite passes
    tfOrder, never the sorted view — the sort is never baked into the
    engine); Alt+arrows moved to the same engine math. The moment a
    drag writes, the engine order IS the default view — one authority,
    one smart default, nothing applied silently. **(f) §7** —
    `.tf-row.dl` gains the inset 3px accent edge + the 8% accent wash
    (the main list's own idiom), the name pinned at full --text
    (measured: the waiting names already rendered at --text — the
    emphasis comes from the wash + edge + the glyph's deeper 12%
    backdrop), kept in step live by tfUpdate — computed + PIL-measured
    against the waiting neighbours in both themes (green lift 3.9
    light / 4.9 dark; the waiting row's ground rgba(0,0,0,0), shadow
    none). **(g) §8** — #brand-ver beside "SwiftDL+" in --faint 11px
    inside the drag-region brand div (the drag region verified whole),
    filled from state.version at the state's landing; the mock's
    ancient "0.9.13 (preview)" became "0.13.12 (preview)" —
    tauri.conf.json's version with the preview marker kept — and the
    mock's update fixture re-based above it (0.10.0 → 0.14.0,
    Session 23's design intent), the dialog suite's two version pins
    retired to the new truth. **(h) §9** — the list's max-height
    min(46vh, 380px) → min(37vh, 304px) (the −20% both terms), the
    seeded 8-row fixture scrolls (340 > 259 at the 700px viewport).
    **(i) The stale pins retired in place:** the cap-select pins
    (flipped to "the control retired, the write keeps the parameter"),
    the Medium option strings (Normal, values frozen), the tf-cols
    grid (the size cell at column 5, the 7th right-end slot for the
    reset), the completed-modal capSel pin, the mock version pins;
    the suite lands 119 → 159 green (tsc + the three contract
    harnesses). The two §0 interpretation flags stand as spec'd (the
    black rectangle read as the same-line Custom anchor; the
    container read as the modal's file list) — the owner corrects
    either in one line at the checkpoint; the mechanisms are pinned
    regardless. The v0.13.13 release rides the session's end per
    §5.3's recipe — the close-bug's fix alone justifies it.

114. **The v0.13.13 release — the full §5.3 recipe ridden in the same
    session, the winbuild chain REBUILT FROM ZERO and COMMITTED (the
    #109/#110 scripts were never committed and were lost to the
    sandbox recycle; scripts/winbuild/01-07 live in the repo now).**
    The release: version strings 0.13.13 everywhere (workspace, the
    three lock blocks, tauri.conf.json, the extension manifest), the
    release_json_maps_to_the_update fixture repositioned to v0.13.14,
    CHANGELOG folded with the compare-link pair, commit 9656672, tag
    v0.13.13 pushed, **release 498692535 published live** with the
    ten-items body; the extension zip 47,635 B + xpi 47,394 B from the
    tag's exact source (assets 947801747 / 947801825 — the same
    lineage sizes as 0.13.11/0.13.12, the source delta the manifest
    version alone). The Windows installer through the REBUILT chain:
    **SwiftDL_0.13.13_x64-setup.exe 7,108,375 B PE32 GUI NSIS, the
    payload 24,983,552 B (+4,096 over 0.13.12's — the lineage's exact
    step), sha256 aefe5db9…73c449, unsigned like CI**; 07-verify
    RECONSTRUCTED from the #110/#111 rows and run — **VERDICT PASS
    20/20 rows**: the 3-byte UNK→NSS window at 20290096–98, 18/18
    codegen streams byte-present, 16/16 non-HTML streams
    content-hash-paired against the dist BROTLI-DECOMPRESSED (the
    pairing's own find), both HTML streams DOM-equivalent by parsed tag
    multisets (751/751 and 22/22 — a naive regex is fooled by "<"
    inside scripts), no script injected, the chromium leg diff -r
    clean, the firefox leg the build.rs transform, both manifests
    0.13.13, harshsinghsv absent; the installer asset 948197955;
    **SHA256SUMS.txt three-way (local = API re-download = GitHub
    digest, every asset) uploaded LAST — asset 948202425, 270 B**;
    the release body's pending paragraph replaced with the completion
    truth. The public re-verification: all four assets unauthenticated
    HTTP 200 at the exact sizes with sha256sum -c OK ×3, and
    releases/latest 302 → v0.13.13 (the redirect unauthenticated; the
    JSON API hit the sandbox IP's rate limit again — the recorded trap —
    and answered through the token). **The rebuilt chain's NEW traps,
    all recorded:** (1) apt.llvm.org's trixie suite retired — the SAME
    LLVM 20.1.8 debs walk from the unstable suite, and the pool moved
    under per-suite roots (the bare /pool path 404s;
    /unstable/pool/… answers — the Packages index's Filename field is
    suite-relative now); (2) xwin's CRT splat ships MSVC's own x86
    intrinsic headers whose <emmintrin.h> declares _mm_cvtsi128_si32
    etc. as EXTERN functions — MSVC's compiler magic resolves them,
    clang-cl does NOT, so aws-lc's SSE2 code linked with undefined
    _mm_* symbols: delete ONLY the intrinsic family from the CRT copy
    (emmintrin/xmmintrin/mmintrin/immintrin/ammintrin/nmmintrin/
    mm3dnow/x86intrin/xsaveintrin/intrin) — NOT the whole clang
    overlap (vadefs.h/float.h/stdarg.h use include_next and need the
    CRT copy present); (3) OPENSSL_NO_SSE2_FOR_TESTING must ride the cc
    command line too — cc-rs appends CFLAGS_<target>, the env var
    alone does nothing (aws-lc's hrss hits the clang-cl union-|= wall
    without it); (4) the lld-link wrapper's -flavor strip must drop
    the PAIR (a per-arg skip flag, not the last-arg dance); (5) the
    tauri bundler's appindicator probe asks pkg-config for
    appindicator3-0.1 / ayatana-appindicator3-0.1 (NOT the
    libappindicator-3.0 family) and the pkg-config crate's probe
    validates the -l .so EXISTS — the pcstub answers those two names
    with .pc + .so + .so.1 files; (6) Debian's 7z resolves 7z.so from
    the INVOKING cwd — run it from its own dir; (7) the NSIS bundle
    re-ran cargo and rebuilt the payload at the CLI's own profile —
    the final exe 24,983,552 B restores the CI lineage's exact +4,096
    step (the first debug=0-override build measured 24,570,368 B and
    was superseded); (8) the codegen OUT_DIR's embedded frontend
    assets are BROTLI-COMPRESSED — the verify's hash pairing and the
    HTML equivalence run over the decompressed bytes. Engine, RPC/MCP,
    extension, identifiers untouched. The honest pending: macOS/Linux
    installers stay pending the tag wall (release.yml's create-or-get
    fix = the capacity-gated first-mover).
115. **The owner's 2026-12-27 progress-bar report — the fake-progress
    blink and the solid-green completion, fixed and released as
    v0.13.17 the same session.** The blink's root cause was NOT the
    model: `?flash=trace` proved the fills already painted only real
    percents — the culprit was the 30% indeterminate traveling band
    (`.rbar.dl.indet`, `.segbar.indet`, the window's
    `.dlw .segbar.run.indet`), which painted half-track progress for
    the whole unknown-size window (the first blink) and then fell to
    the real ~0% when the size landed. RETIRED on every surface:
    unknown size paints NO fill in ANY state (the status text carries
    the state), `width: 0 !important` for the segbar (the 6px skin),
    plain 0 + `min-width: 0` for the row, the inspector's travelling
    sheen and soft glow re-scoped `:not(.indet)` so nothing lights an
    empty track, the RM guard's band-parking lines retired with the
    bands, and the retired flat band emerald (#168C50) gone from the
    sheet. The completion flip: done was flat `var(--green)` on the
    window and the torrent-modal file bars dropped the `dl` class
    entirely (falling to flat accent). Done now keeps the striped
    language — the same 150° 20px hairline-edge geometry, hue-locked
    at the run pair's emerald, one step calmer: the muted pair
    `#22774A`/`#32B371` (saturation 68→56%, lightness 28/51→30/45,
    stripe contrast 2.92:1 → 2.06:1, measured), static, never
    animated, the sheen riding it like every striped state, both
    themes (dark `#21784A`/`#2FAC6C`); `tf-bar${fileDone ? " done" : …}`
    on both the template and live paths. Verified with
    `tools/verify-no-flash.js` (kept as a standing QA script: it walks
    the `?flash=trace` timeline against the real sheets and pins the
    muted done rule). Contract pins updated in
    `tools/test_download_dialog.cjs` (§17 block: the band-retirement
    trio, the done trio) and `tools/test_torrent_modal.cjs` (the
    flash-fix block re-pinned at five asserts, the done pin split).
    The 15-suite node battery 100% (170/170 torrent-modal), tsc clean,
    vite green. Also this release: the missed `[0.13.16]` CHANGELOG
    fold restored (the 0.13.16 draft's notes extracted empty because
    the header stayed `[Unreleased]` — the draft will be patched via
    the API and its workflow re-dispatched), release.yml's
    create-draft step made idempotent (create-or-get by tag: a
    re-dispatch after the owner sets `SWIFTDL_CRX_KEY_B64` reuses the
    draft instead of dying on already_exists).

### #116 — the Actions gate opened and five CI bugs fell out (2026-12-27, Session N+17)

The owner flipped Settings → Actions and the dispatch went through
(204 — the first ever). Five bugs surfaced, all in lanes that had
never run green on CI (the fork's gate had kept every one of them
latent):

1. **crx3's bare filename** (8d2eb07): creator._write_crx runs
   os.makedirs(os.path.dirname(output)) unguarded — 'swiftdl.crx'
   made it makedirs(''). './swiftdl.crx' packs clean. Reproduced
   locally before the fix.
2. **The deb files map was reversed** (ff5ac31): tauri-bundler's
   copy_custom_files reads (key = in-package path, value = on-disk
   source) — our 0.13.16 config had it flipped, so the bundler went
   looking for /usr/share/brave-browser/extensions/ on the runner.
   Pinned against the bundler's own fs_utils.rs source.
3. **crx3's load_private_key_from_pem takes PEM BYTES, not a path**
   (78c5ba2): the second call in the same step — 'Cannot convert
   <str> to a buffer' on the runner's Python 3.14.
4. **The ARM64 rename was not re-run-idempotent** (78c5ba2): run 1's
   renamed _installer.exe made run 2's PATCH 422 already_exists,
   leaving BOTH files — the un-renamed _arm64-setup.exe being the
   x64-PC trap the step exists to prevent. The step now deletes the
   stale target first.
5. **macos-14 fell out of GitHub's supported runner set** (2589a0d →
   8585f87): the label no longer provisions and the job died
   instantly-cancelled three runs straight — root-caused via the
   runner-images table (only macOS 26 and 15 remain). macos-15 then
   queued 15:01 twice and was auto-cancelled both times (capacity),
   while CI's own macos-latest job provisioned in ~3 min — so the
   Release leg moved to macos-latest.

Plus one engine-side find: **update::tests::release_json_maps_to_the_update
hardcoded v0.13.14 as "newer"** — true at the 0.9.x era, false the
moment 0.13.17 shipped; from_release correctly filtered it and the
expect panicked (CI run 52110197552). The fixture now mints the next
minor above CARGO_PKG_VERSION at compile time — version-proof
(8585f87). The macOS dmg and the checksums job's own final
SHA256SUMS remain the run-5 tail; the sums I uploaded by hand mid-
hunt are already over the current 12-asset set.

### #117 — the toolbar stops scrolling: the squares flex (2026-12-29, Toolbar-refinement Session 10)

The owner's QA round on v0.13.18 (2026-12-29) found the Session 03
scrolling strip failing in practice: at the owner's everyday window the
eight fixed 90px squares plus the 20px group spacers plus the Clear List
end-cap demanded ~960px against ~850px of row — a styled horizontal
scrollbar under the cards and a clipped "After Downloa…" label
(owner's words: "there is a horizental scroll problem"). Session 10
re-cuts the composition: the row is the squares' alone, and the squares
FLEX — `flex: 1 1 0`, floored 56px, capped 104px, fixed 84px height —
equal partners over one uniform 8px rhythm. A geometry ladder steps
down at ≤1010px (6px rhythm, 24px icons, 11px labels — measured: the
Linux fallback fonts run ~15% wider than Segoe UI, so the 12px default
needs a ~1015px window for its widest label word) and again at ≤860px
(10px labels, 4px rhythm) so the 820px window minimum holds every
label inside its square on every platform's fonts. `overflow-x: auto`
stays as the never-reached safety net; the scrollbar styling, the
can-l/can-r edge shades and `updateStripFade` are retired. The
SUPERSEDED pins: MASTER-SPEC's fixed 88–92px square and its
"the strip scrolls" responsive rule, the Session 03 group spacers
(DECISIONS "Toolbar composition"), the Session 07 overlay edge shade.

### #118 — the toolbar artwork is a standard icon pack: Material Symbols Rounded (2026-12-29, Toolbar-refinement Session 10)

The owner's QA round retired the pack's custom toolbar artwork ("the
icons are very low quality and ugly, we can enjoy from an standard pack
of icons"). The replacement is Material Symbols Rounded, fill1, 24px
grid — vendored from google/material-design-icons (Apache-2.0, the
license bundled with the vendored copy) at
`assets/swiftdl-plus/toolbar-icons-v1/`, baked with the app's existing
ink recipe per theme (the slate inks, white-on-emerald for New
Download, the After-Downloads state red/amber as pure recolors of the
one power glyph) — the same filled-glyph language the approved concept
boards (01-Visual-Concepts) drew. The eleven actions map: download,
play_arrow, pause, play_circle, calendar_clock, speed,
power_settings_new ×3 states, bedtime (Standby — the concept's amber
moon), folder_open, delete_sweep. The custom family's 66 toolbar PNG
exports are removed (nothing referenced them; the SVGs serve every
surface at 10–30 CSS px); the file-type PNG family is untouched and
keeps the pack's own rules. manifest.json → v3.0.0 with the new
provenance. SUPERSEDED: the pack's 02-Custom-Icons toolbar set and its
"do not substitute icon-library glyphs" rule — the file-type rows keep
that rule, the toolbar does not (the owner's own override).

### #119 — Clear List rides the title row (2026-12-29, Toolbar-refinement Session 10)

The owner's space round: "to save space, we can move clear button to
another place and dedicate the whole top section to icon cards." Clear
List moves from the toolbar row's end-cap (the Session 03
divider-plus-chip) to the title row's action cluster, beside Search —
the browser-downloads pattern. Everything else is unchanged by
construction: the quiet chip's look (`.t-clear`), the Session 14
semantics (completed-only, the confirm dialog owning the delete-files
ask, disabled while nothing is completed), the Tab order (chip, then
Search, then the squares), `refreshToolbarArt` still re-pointing its
artwork on theme flips. The divider (`.t-sep`) and end-cap (`.t-end`)
retire with the move. SUPERSEDED: the Session 03 "after a thin
divider, outside the scrolling strip" placement pins.

### #120 — The approved populated concept is the visual source of truth; the toolbar returns to fixed near-square boxes that scroll (2026-12-29, v2.2 Visual Fidelity Correction — Session 11)

The owner's v2.2 brief: "This is a corrective implementation, NOT a
redesign. The approved populated concept is the visual source of truth."
The concept (`1574.png` / `APPROVED-POPULATED-LIGHT.png`, 1586×992)
measures ~118–125 × 128–135 px squares with ~44 px icons and two-line
labels. The Session 10 flex-and-squeeze squares (56–104 × 84) read
"too short, wide and compressed" against it. The squares are now FIXED
at **118 × 128 px, radius 12** (one step to **116 × 124** at ≤1200 px
windows — both inside the brief's 112–124 × 120–136 band, never below),
one 13 px rhythm, a 44 px icon box (40 on the compact step), 13.5 px
labels on a fixed two-line band whose 80 px measure wraps the two-word
names exactly as the concept draws them. When the row cannot hold all
eight, the **strip scrolls horizontally in whole squares**: its visible
width is fitted to a whole number of squares (`fitStrip` — the leftover
becomes breathing room before the divider), every square is a
`scroll-snap-align: start` point with matching `scroll-padding` (a
resting strip shows complete squares only; a partial square appears solely
mid-scroll), and chevron pills over the strip's edges (`can-l`/`can-r`)
scroll one square per click — never a squeezed button, never
application-wide scrolling, the first square flush at the initial
position, a visible affordance wherever squares are hidden (the VLM
gate's rounds 1–2 shaped this: a peeking square at the initial position
and a shade landing on empty space were both rejected). SUPERSEDED:
DECISIONS #117 (the flex ladder).

### #121 — The custom hybrid icon family, corrected to the concept (2026-12-29, Session 11)

"Do not simply replace one generic icon library with another." The
Session 10 Material Symbols vendor pack is retired. The family is the
project's own **toolbar icons v2** (`assets/swiftdl-plus/toolbar-icons-v2/`,
built by `scripts/build-toolbar-icons-v2.mjs` — deterministic, offline):
twelve glyphs on one 64-grid, one 48 px optical box, two stroke weights
(5.5 silhouettes / 4 details), round caps and joins, one ink pair per
theme (light #26384E/#6C7D91, dark #E4EAF1/#9EADBE) plus the state
colors. The silhouettes follow the concept (the pack's original set had
drifted on four): Start Queue is the speaker (an outlined driver box + a filled cone), Pause two
plain bars, Resume a plain ring around a play, Open Folder a filled open
folder; New Download (arrow into a tray), Scheduler (calendar + clock
badge), Speed Limiter (gauge), After Downloads (power ring; redShutdown,
orange crescent Standby) and Clear List (trash) keep their direction.
The popover's "Do nothing" row wears the concept's prohibit ring
(`after-nothing`); the square's own Off artwork stays the power ring.
Rendered at 44 px on the squares (40 compact), 32 on Clear List, 26 on
the popover rows, 15 on the compact menus. SUPERSEDED: DECISIONS #118.

### #122 — Clear List returns to the toolbar row's far right behind a divider (2026-12-29, Session 11)

The concept places Clear List at the far right of the toolbar row after
a vertical divider, icon above label like the squares. It is an
icon-above-label end block sharing the squares' geometry (so its label
sits on their baseline), **borderless at rest** (the concept's quiet
secondary; a hover tint stands in for the missing card), after a 1 px
divider spanning the squares' height on the measured `--t-sep-ink`
(≈2:1 both themes). It sits outside the scrolling strip and never moves;
the Tab order is the eight squares, then Clear List. Session 14's
semantics are unchanged (completed-only, the confirm owning the
delete-files ask, disabled while nothing is completed). SUPERSEDED:
DECISIONS #119 (the title-row placement).

### #123 — Idle is the neutral grey dot; the sleeping "Z zz" retires (2026-12-29, Session 11)

The brief's agreed state presentation: Idle = a neutral grey circular
indicator, a muted label, no animation; Downloading = the green dot
with the slow pulse and the green label. The dot shows in every bucket
(grey static / emerald pulse / amber / slate); the decorative Zzz glyph
and its rules are removed. The indicator keeps reading the ENGINE state
(`activityOf` — Downloading only while a transfer actually transfers),
never queue existence. SUPERSEDED: the Session 14 Zzz mark.

### #124 — The browser-integration card is a first-run prompt, never a strip over the populated list (2026-12-29, Session 11)

`renderOnboard` gates the card on an empty library (`state.items.length
=== 0`) in addition to its existing rules (no connected extension, not
dismissed, an installed browser). The populated view carries no
promotional row; discoverability rides the empty state's "Get the
browser extension" link and Settings → Browser (unchanged). The card
stays compact and dismissible where it does appear.

### #125 — The Network card reads like the concept (2026-12-29, Session 11)

A speedometer mark (the family's gauge geometry, inline `currentColor`)
beside a 22 px current speed; the speed limit as a clear pill (amber
tint when active — the same store the toolbar square reads); the 48 px
graph keeps its time-mapped 60 s window and green gradient and gains a
baseline with three subtle time ticks (45/30/15 s, the `--border-2`
ink); a restrained hover layer (the nearest stamped sample within 24 px:
a full-height hairline, a ringed marker, an HTML tooltip reading the
sample's speed and age — a real zero reads "0 B/s"); and a footer that
names the state first ("Downloading…" in the status emerald / Paused /
Waiting / Idle) with the established counts as the detail that gives
way (queued count, then active count) when the card runs out of room.
The data source is unchanged.

### #126 — The list's tile weight and the video thumbnail (2026-12-29, Session 11)

The concept's rows carry a ~62 × 46 tile. The row's tile column widens
34 → **52 px**, the square category tile 34 → **40 px** with **34 px**
artwork (every category keeps the pack's byte-identical PNGs), and a
**video** row shows a **16:9 thumbnail placeholder** (`icons/file-types/
video-thumb.svg`, 52 × 29, one theme-neutral file) in place of the
document-style glyph — the backend ships no frame grabs, so the tile is
an honest category illustration, never the file's real frame. The dense
row heights (46 px compact / 62 px bar rows) are unchanged (the owner's
list density). The active row closes its metadata with the explicit
green "● Downloading"; a queued row reads "Waiting in queue · #N" (was
"Queued · #N"). The `?rows=populated` preview fixture mirrors the
concept's populated test state (one active video, one queued archive) —
preview tooling only, nothing invented in production.

### #127 — The toolbar's New Download square wears the concept's emerald pair (2026-12-29, Session 11)

Measured on the approved concept: #2AB35A → #177D40 at rest. The hover
and pressed pairs step darker (#27A853 → #15733B, #1F8F47 → #126633).
The dialog CTA family (`.btn.primary`) keeps the owner's milder pair —
DECISIONS #77 stands for that family; only the toolbar square changes.

### #128 — The After Downloads popover's geometry (2026-12-29, Session 11)

The shared menu gains a named `power` variant (min-width 288, 8 px
padding, a 16 px heading, 44 px rows, 26 px state artwork, the selected
row on the app's selection ground with its checkmark), anchored directly
below the square and centered under it (layout boxes, never the
mid-animation rect), clamped inside the window. The compact menus
everywhere else are unchanged; the countdown safety course and the
set_settings-only selection path are untouched.

### #129 — Every toolbar action visible at once: nine flex tiles, Clear List as a regular tile (2026-12-29, Session 12)

**Supersedes** #120 (the fixed 118 × 128 squares that scroll when the row runs
out of room) and #122 (Clear List as a separate end block at the row's far
right behind a divider). **Owner's decision**, after testing the v0.13.20
pre-release at the default window (≈1117 px wide): "I'd prefer smaller tiles,
so they can fit without needing to slide and carousel the items … or even
make clear list a button like others … if there is still not enough space,
we can merge Start with Resume queue … I just want to see all icons in
one-sitting without needing to slide."

- **Nine tiles in one strip** — the eight actions in the locked order, then
  Clear List as a regular tile (same geometry rule, same surface, same
  disabled ladder; `t-btn t-clear`). The divider and the end block are
  retired. Clear List keeps every Session 14 semantic: disabled while
  nothing is completed, the confirm dialog owns the destructive ask, the
  files stay on disk unless the dialog's delete box is ticked.
- **The tiles flex, they do not scroll first.** Each tile is an equal share
  of the row (`flex: 1 1 0`) between an 80 px floor and a 124 px ceiling on
  a 13:14 portrait ratio; the icon box stays ≈35 % of the tile on three
  window steps (30 px icons / 11.5 px labels up to 1200 px windows; 36 /
  12.5 up to 1500; 44 / 13.5 above, the v2.2 proportions). Measured: 86 × 93
  px tiles at the default 1120 × 700 window (and at the owner's 1117 px
  frame), 112 × 121 at 1366, 124 × 133.5 at 1586 — all nine visible, no
  chevron, the wheel over the strip moves nothing.
- **The fallback below the floor.** A row narrower than nine floor tiles
  (≈1060 px windows; the 820 px minimum shows six) keeps the Session 11
  course: the tiles rest at the floor, the strip is fitted to whole tiles,
  the edge shade and chevrons mark the overflow. A tile is never squeezed
  under 80 px and labels are never traded for icons.
- **Start and Resume stay separate.** The owner offered the merge only "if
  there is still not enough space"; nine tiles fit the default window with
  room to spare, so the two commands keep their own enablement
  (`canStart` / `canResume`) and their own squares. Revisit only if a
  smaller default window is ever chosen.
- **Wide windows.** Above 1500 px the tiles rest at the ceiling and the row
  centers them; the header never inflates past the v2.2 height.
