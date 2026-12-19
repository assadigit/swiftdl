# SwiftDL+ — Session 25 Spec: the Queue tab, the About fork button, and the Torrent magnet category

| | |
|---|---|
| Authored | 2026-12-20 (Session 24.3 — the planning session after Release 0.10.1) |
| Status | Shipped — Session 25.1, commit `8718ab2` (2026-12-20) |
| Base line | `main` @ `4116b99` (Release 0.10.1 recorded) |
| Plan | 1 working session (25), three parts; release only on the owner's directive |
| Companion docs | `NEXT-SESSION.md` (the kickoff prompt), `DECISIONS.md` (#62), `PROGRESS.md`, `docs/spec-filetype-gate.md` (amended by §3 below), `qa/session-25-spec/` (the owner's directive evidence) |

The owner's directive, quoted verbatim (chat, 2026-12-20):

> In about page, show a button of this fork of swiftdl .
> -------
> in file types i want a dedicated category for torrent magnet links
> --------
> Make queue a separate tab in setting, (currently it's under speed)
> also this options must be placed in queue:
>
> Connections per download
> More connections are faster on servers that limit each one
> − 8 +
>
> Simultaneous downloads
> Others wait in the queue
> − 3 +
>
> Named queues
> One per line as name = limit, for example Large files = 1. The overall simultaneous-download limit still applies. Removed queues move their downloads to Default.
>
> create a plan and spec for them, we do them in next session , by your prompt.

The Automation card screenshot supplied with the same message (the "When
all downloads finish / Start the queue at / Daily download window" card as
it sits today under Speed) is preserved at
`docs/swiftdl-plus/qa/session-25-spec/owner-queue-automation-card.png` —
it is the evidence behind §4's one judgement call.

This spec turns the three requests into one self-contained work package.
Session 25 reads this file first and does exactly it.

---

## 0. The working contract for Session 25 (read first)

1. **One session = this package.** Do §2, §3 and §4 only; do not start
   anything else. Small cleanups inside touched files are fine.
2. **Start** by re-syncing (`git pull --ff-only origin main`), then read
   this spec top to bottom, the tail of `NEXT-SESSION.md`, `DECISIONS.md`
   (last entries — #62 is the planning entry; the next free number is
   #63), and the latest `qa/session-*` dir for the house QA style
   (`qa/session-24-1/` is the most recent shape).
3. **End the session with, in order:**
   a. Contract tests updated and green: `cd app && npm run check`
      (tsc + `tools/test_filetypes.cjs` + `tools/test_download_dialog.cjs`,
      with this spec's new §24 contract group), plus
      `node tools/test_extension.cjs` from the repo root, plus
      `cargo test --workspace` — §3 touches Rust (`settings.rs`), so the
      Rust battery MUST run this session (rebuild the toolchain per
      `docs/swiftdl-plus/SETUP-RUST-ENV.md` if the sandbox was recycled).
   b. QA evidence under `docs/swiftdl-plus/qa/session-25-1/` —
      `unit/npm-check.txt`, `unit/extension-cjs.txt`,
      `unit/cargo-test.txt`, DPR-2 mock-backend captures (§5's list),
      the house `computed-evidence.json`, PIL verification and the
      VLM round(s), same shape as sessions 15.1–24.1.
   c. A `CHANGELOG.md` entry under a fresh `## [Unreleased]` heading
      — §5 carries the drafted entry text.
   d. Commit + push to `origin/main`, message
      `feat(app): … (Session 25.1)` (or `feat(ui): …` if a part turns
      out UI-only; the honest prefix per part).
   e. Append `DECISIONS.md` #63.
   f. Refresh `NEXT-SESSION.md`.
4. **Do not regress** the striped progress bar, the token palette, the
   Session-20 empty-state surface (the 24.1 calibration of it included),
   or any earlier contract group (§1–§23; this session adds §24). The
   check suite is the gate; run it before every commit.
5. **GitHub auth.** The owner supplies a fine-grained token in chat.
   Use it transiently (a credential file under `/tmp/`, deleted
   afterwards) and never commit it, echo it into logs or write it into
   QA files.
6. **Release lane.** No release happens this session unless the owner
   directs it ("release it" or the like). If directed, the expected
   version is **v0.11.0** (two Added features + one Changed), cut per the
   UX spec §7 flow the 0.9.9–0.10.1 cuts used — including the honest
   out-of-CI Windows installer path if the Actions capacity wall still
   stands (it has at every cut since v0.9.9, now spanning seven tags).
7. House style: owner-facing QA claims truthful and evidence-backed;
   no capture is "verified" without its PIL/VLM JSON. No engine,
   persistence or identifier change anywhere (the standing rule): the
   engine, `com.swiftdl.app`, extension/native-messaging IDs, registry
   keys and updater identifiers stay untouched.

---

## 1. Scope

Three owner requests, three parts, one session:

| Part | Owner request | Where it lands |
|---|---|---|
| A (§2) | "In about page, show a button of this fork of swiftdl" | The Settings → About panel gains a button opening the fork's GitHub page |
| B (§3) | "in file types i want a dedicated category for torrent magnet links" | The file-type gate gains a sixth group, **Torrents**, that rules magnet links and .torrent downloads |
| C (§4) | "Make queue a separate tab in setting… also this options must be placed in queue" | Settings gains a **Queue** tab; the three queue rows (and §4's flagged call: the queue-timing card) move out of Speed |

Nothing else moves. The sorting categories (Videos/Music/Programs/…),
the New-download dialog, the per-download window and the engine are
untouched — the gate stays independent of sorting exactly as
`docs/spec-filetype-gate.md` §5 rules.

---

## 2. Part A — the About page's fork button

**What ships.** The Settings → About panel (app/ui/index.html,
`data-panel="about"`, lines 302–307) gains one row above the existing
Debug log row, in the panel's own set-group:

```html
<div class="set-row"><div class="sr-text"><b>SwiftDL+ fork on GitHub</b><span>Source code, issues and releases for this fork of SwiftDL</span></div><button type="button" class="btn sm" id="set-fork">View on GitHub</button></div>
```

The handler (app/ui/src/main.ts, beside the Debug log's `set-log`
handler): one click invokes the existing `open_url` command with the
fork's canonical URL — the same URL `update.rs` already points every
check at:

```ts
const FORK_URL = "https://github.com/assadigit/swiftdl";
$("set-fork").onclick = () => { invoke("open_url", { url: FORK_URL }).catch(() => {}); };
```

`open_url` (commands.rs:210, the opener plugin, already registered in
main.rs:214) is exactly what the update banner's "Open release page"
already uses, and `mock.ts` already stubs it (the mock preview runs the
same path). The opener opens the user's default browser — no new Rust
command, no new capability, nothing else in the About panel changes
(logo, version line, tagline, Debug log all stay as they are).

**Contract (§24 in tools/test_download_dialog.cjs):** string assertions
that (a) the about panel markup contains the `set-fork` button inside
`data-panel="about"`, (b) `main.ts` wires it to `open_url` with exactly
`https://github.com/assadigit/swiftdl`, and (c) the URL string never
mentions any other swiftdl origin (the updater's rule, held here too).

**QA:** `about-fork-light.png` / `about-fork-dark.png` (the About panel
with the new row, both themes, the button in hover and focus states in
the computed evidence).

---

## 3. Part B — the Torrent magnet category (the gate's sixth group)

**What ships.** The file-type gate gains a sixth group, **Torrents**,
first-class in every way the five existing groups are: rendered in the
Settings → File types panel, carried in the app↔extension sync, editable
through the same chip editor, and honoured by the takeover decisions.
Default **on**. Turned off, the browser keeps torrent traffic itself:
magnet link clicks pass through to the browser's default handling, the
clipboard stops offering magnet links, and .torrent file downloads are
left to the browser — exactly the "Turn a group off and the browser
keeps those downloads itself" promise the File types lead already makes.

Membership is two-sensed, and the split is the design:

1. **The magnet scheme — inherent, not editable.** Every `magnet:` link
   is a Torrents item by definition, the way `Videos` owns video MIME
   types. It is not an extension chip and cannot be removed from the
   group; the group's cover line states it.
2. **The `torrent` extension — an ordinary editable list item.** The
   group's default list is `["torrent"]`, so a `.torrent` file download
   classifies to Torrents (today it falls through to Others — fixture
   row T12). Removing the chip makes .torrent fall back to Others, the
   same fall-through T10 documents for zip.

**The four synchronized copies** (the gate's "one algorithm, three
copies, one fixture" rule — spec-filetype-gate.md §8.3) each gain the
sixth entry:

- `extension/filetypes.js` — `GROUPS.Torrents = ["torrent"]`; `ORDER`
  gains `"Torrents"` (placed before `"Others"` — the catch-all stays
  last; position is otherwise free because no other group lists
  `torrent`).
- `app/ui/src/util.ts` — `GATE_GROUPS` gains `["Torrents", "torrent"]`;
  `GROUP_ORDER` matches. The "five groups" header comments in both
  copies (filetypes.js's line 1, main.ts's settings section) update to
  six.
- `app/src-tauri/src/settings.rs` — `BUILT_IN_GROUPS` becomes
  `[(&str, &str); 6]` with `("Torrents", "torrent")`; `GROUP_ORDER`
  becomes `[&str; 6]`; the `FileTypeGroup` doc comment's group list
  names Torrents; `file_types_wire`/`file_types_from_wire` iterate the
  six-name order (a missing name still skips — an older extension
  store that never heard of Torrents reads as "on"); the
  `older_settings_get_the_default_file_type_groups` test asserts six.
  `tidy_file_types` needs no rule change (`torrent` is listed by one
  group only, so the disjoint rule holds).
- `extension/tests/filetypes-fixture.json` — the fixture is the spec:
  **T12 flips** (`file.torrent` → `"Torrents"`, note updated to say so)
  and two new rows land: **T22** — `.torrent` with Torrents off, the
  gate field `{ "keeps": true, "group": "Torrents", "log": "type gate:
  kept by the browser (Torrents)" }` (T3's shape); **T23** — `torrent`
  removed from the Torrents list falls through to `"Others"` (T10's
  shape). Both runners (`tools/test_filetypes.cjs`,
  `tools/test_extension.cjs`) assert the rows against their copies
  automatically, and the harness's existing T12 sims (its lines ~137–140)
  flip with them: ".torrent kept when **Torrents** off".

**The decision flow** — where the group's toggle now rules:

- `extension/background.js`, the `"magnet"` message case (lines 583–593):
  after the existing `enabled`/`siteDisabled` checks, one more —
  `settings.fileTypes?.groups?.Torrents?.on === false` returns
  `{ ok: false }`. The content script's existing fallback
  (`content.js:26` — `if (!res?.ok) location.href = a.href`) then hands
  the click to the browser, which routes magnet links to the OS default
  handler. A missing group is `undefined`, never `false` — an older
  store is unaffected until the app's next six-group push lands.
- `app/ui/src/main.ts`, the clipboard offer (lines 1172–1182): a copied
  **magnet** link is offered only when the Torrents group is on — the
  same rule the browser click now follows. The existing `media`/fileLink
  logic stays for everything else. (Implementation: a tiny helper by
  `takesOver` in util.ts, e.g. `torrentTakes(groups)`, reading the
  Torrents row with the same missing-means-on fallback.)
- The interception path for ordinary downloads
  (`shouldTake`, background.js:222–241) needs **no change**: `.torrent`
  classifies to Torrents through `classify` and the group check at 235
  already keeps it when off.

**What stays ungated — the explicit-intent boundary, restated** (the
gate spec §3/§6 rule, applied verbatim): the context menu's
"Download with SwiftDL" on a magnet link, the New-download composer's
paste of a magnet link, the popup's "anyway" path and the local
JSON-RPC hand-over all keep working when Torrents is off — the owner
asked SwiftDL, so SwiftDL takes it. The harness already pins exactly
this boundary for magnet right-clicks and `anyway` (its lines ~286–320);
those assertions must still pass, now documenting the boundary.

**Surfaces that render the sixth group, all already ORDER-driven:**
the app's File types panel (renderTypes — new entries in
`GROUP_COVERS` and `GROUP_ICONS` in main.ts, lines 1645–1652) and the
extension popup's type list (popup.js:164 maps `ORDER` directly).

- `GROUP_COVERS["Torrents"] = "magnet links and .torrent files"`.
- `GROUP_ICONS["Torrents"] = "catTorrent"` — a new glyph in util.ts's
  family block, a horseshoe magnet in the 1.8-stroke inner-`<g>` family
  style, neutral currentColor per DECISIONS #39. Draft path (QA/VLM
  verifies it reads as a magnet; refine if it doesn't):
  `'catTorrent': '<g stroke-width="1.8"><path d="M7 3.5v8.5a5 5 0 0 0 10 0V3.5"/><path d="M7 8h4M13 8h4"/></g>'`.
- The panel's type list comment ("five group rows", main.ts ~1642)
  becomes six; the master switch, `types-hint` summary ("Torrents off —
  the browser keeps those") and the Reset-to-defaults row all work
  unchanged over six groups.

**Sync note:** the wire shape (`file_types_wire`) carries Torrents like
any group; the app pushes the six-group store on ping/handoff and the
extension's merge iterates `ORDER`, so stores converge on the next
reply. `mock.ts` line 21 already uses `defaultFileTypeGroups()`, so the
mock previews six rows with no mock change.

**The gate spec amendment.** `docs/spec-filetype-gate.md` gains one
section, **"## 14. Amendment — the Torrents group (2026-12-20, Session
25)"**, stating: the sixth group and its two-sense membership; the
decision-flow additions above; the explicit-intent boundary restated;
and the fixture rows T12/T22/T23. The five-group wording in §5/§8.3/§12
stands as history; the amendment wins (the fixture remains the spec's
truth table). The gate spec's title line gains "(amended: §14 —
Torrents)".

**CHANGELOG (drafted, Added):**

> - File types gains a Torrents category. Magnet links and .torrent
>   downloads can now be turned off like every other group: the
>   extension stops taking magnet link clicks, the clipboard stops
>   offering them and the browser keeps .torrent downloads itself.

---

## 4. Part C — the Queue settings tab

**What ships.** Settings gains a **Queue** tab, and the queue's controls
move out of the Speed tab they squat in today.

**The nav** (index.html:171–176): one new button directly after Speed —

```html
<button type="button" data-tab="queue"><i data-icon="inbox"></i>Queue</button>
```

— using the existing `inbox` glyph (util.ts's P map, line 34). No new
icon, no CSS: `set-nav` is a vertical flex column (styles.css:724–729)
and the panels are independent sections; a seventh tab is one more row
like the sixth was.

**The panel** (a new `<section data-panel="queue" hidden>` beside the
speed panel) — `<h2>Queue</h2>` and two set-groups:

1. **The three owner-named rows, moved verbatim** from the speed
   panel's first set-group (index.html:228–230) — same markup, same ids
   (`set-conns`, `set-concurrent`, `set-queues`), same steppers, same
   aria-labels, same queue-editor textarea and placeholder. The words are
   the owner's own quoted text, character for character as they stand:
   *Connections per download* ("More connections are faster on servers
   that limit each one", − 8 +), *Simultaneous downloads* ("Others wait
   in the queue", − 3 +), *Named queues* ("One per line as name =
   limit…" with the full existing sentence).
2. **The queue-timing card, moved from Speed's Automation section**
   (index.html:260–268): *When all downloads finish* (Nothing / Quit
   SwiftDL+ / Sleep / Shut down), *Start the queue at* (+ Clear), and
   *Daily download window* — again verbatim markup and ids.

**The judgement call, flagged for the owner.** The owner enumerated
three rows to place in Queue, and attached the Automation card's
screenshot to the same message. The card's rows are queue behaviours
("Start the queue at", "Daily download window" — its own copy says
"Queued downloads start only between these times"), so this spec moves
the card into the Queue tab with the screenshot as its evidence
(`qa/session-25-spec/owner-queue-automation-card.png`). If the owner
would rather Automation stay in Speed, the revert is one markup block
back to the speed panel — no logic anywhere knows the difference.
Either way, **Speed keeps everything else it holds today**: the Speed
limit group, the Proxy / Debrid / Network address rows, AI assistants,
Your phone and Local API.

**Why nothing else breaks.** Tab switching is generic (`data-tab` ↔
`data-panel`, main.ts:1580–1585); every moved control is wired by id
(`$("set-conns")`, `$("set-queues")`, `$("set-whendone")`,
`$("set-startat")`, `$("set-daily-start")`… main.ts:1462–1564), so
relocation is markup-only. The Rust settings that back these controls
(`max_concurrent`, `queues`, `start_at`, `daily_start/daily_end` —
settings.rs:125–174) are untouched; nothing about behavior or storage
changes, only where the rows sit. tsc and the dialog/filetypes
contracts stay green because no type or selector semantics change.

**Contract (§24 in tools/test_download_dialog.cjs):** index.html
contains `data-tab="queue"` between the speed and browser buttons; the
`set-conns` / `set-concurrent` / `set-queues` rows and the
`set-whendone` / `set-startat` / `set-daily-start` / `set-daily-end` /
`set-startat-clear` rows appear inside `data-panel="queue"` and **no
longer** inside `data-panel="speed"`; the speed panel still contains the
`set-limits` / `set-proxy` / `set-debrid` / `set-api` rows it keeps.

**CHANGELOG (drafted, Changed):**

> - Settings gains a Queue tab. Connections per download, Simultaneous
>   downloads, Named queues and the queue-timing card (When all
>   downloads finish, Start the queue at, Daily download window) move
>   out of Speed, which now holds the speed limit and network rows.
>   Nothing about the values or behavior changes — the controls are the
>   same ones in a place of their own.

---

## 5. QA and acceptance (qa/session-25-1/)

- **Unit, green and recorded:** `unit/npm-check.txt` (tsc + filetypes +
  the dialog contracts incl. the new §24 group), `unit/extension-cjs.txt`
  (the fixture rows T12-flip/T22/T23 + the magnet-case sims:
  `ask({ type: "magnet" … })` with Torrents off → `ok: false`, on →
  `ok: true`, and the unchanged context-menu/anyway boundary pins),
  `unit/cargo-test.txt` (**must run this session** — settings.rs gains
  real model changes; baseline 125/0/11 plus the new assertions).
- **Captures, DPR-2 mock backend, light + dark:** `settings-queue-light/
  dark.png` (the new tab: the three rows + the timing card), 
  `settings-speed-after-light/dark.png` (the slimmed Speed panel),
  `filetypes-torrents-light/dark.png` (six group rows, the Torrents row
  with its switch, cover line and — via the Edit… toggle — the chip
  editor), `about-fork-light/dark.png` (the fork button row). The house
  `computed-evidence.json` (dimensions, DPR, non-blank PIL verification,
  focus/hover states), and the VLM round(s) with triage — sessions
  15.1–24.1's shape. One VLM point of attention: the new `catTorrent`
  glyph must read as a magnet at 16px in both themes.
- **What the sandbox cannot verify** (owner's real machine, recorded in
  the session report as the honest boundary): clicking a real magnet
  link in a real browser with Torrents on (SwiftDL takes it) and off
  (the browser's default handler); the About button opening the fork's
  page in the default browser; the extension popup's Torrents row.

---

## 6. Definition of done, and what comes after

Session 25 is done when: the three parts above are shipped exactly as
specified; the full battery is green (npm check + extension harness +
cargo); `qa/session-25-1/` carries the evidence tree; the CHANGELOG
carries the drafted entries under `[Unreleased]`; the work is committed
and pushed (`(Session 25.1)`); DECISIONS #63 records it; and
`NEXT-SESSION.md` is refreshed. The release (v0.11.0, expected) waits
for the owner's directive, cut per the §0.5 lane.

If the owner directs more work after Session 25, the next session
resumes from the pushed HEAD, reads this file's "Status" line flipped to
"shipped" plus `NEXT-SESSION.md`, and works only on what the owner next
directs — the standing rule since the plan closed.
