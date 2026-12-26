# NEXT SESSION — implement TORRENT-MODAL-SORT-AND-POLISH-SPEC.md

The owner's second live report (2026-12-26, hours after v0.13.12
shipped) is **spec'd, not implemented** — their explicit instruction:
"plan and spec now, then give me prompt to implement them in the next
session." This session IS that next session. The spec is the
contract:

**docs/swiftdl-plus/TORRENT-MODAL-SORT-AND-POLISH-SPEC.md** — read it
FIRST and completely, with DECISIONS #112 and PROGRESS's Session
N+12 entry. Every item carries its diagnosis/recipe/QA there; the
order below is the riding order (P0 first).

## First five minutes

1. Re-clone https://github.com/assadigit/swiftdl.git at the final
   commit, set the remote with the owner's token (in the kickoff
   prompt; never committed). `cd app && npm install && npm run check`
   (119/119 today), `node ../tools/test_extension.cjs` from the repo
   root, `npm run build`; Rust per SETUP-RUST-ENV.md then
   CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace (166/0/12 +
   16/0/0). The QA harness pattern lives in
   scripts/qa-owner-report-1.mjs (serve the BUILT dist over http —
   file:// blocks module scripts from the null origin).
2. **The owner's §0 interpretation flags** (the spec's, restated): the
   screenshots couldn't be rendered last session — the black
   rectangle was read as the SAME-LINE Custom anchor, the "container"
   as the modal's FILE LIST. State both readings in the final reply;
   the owner corrects either in one line. The MECHANISMS are pinned
   regardless.

## The riding order

1. **(P0, spec §1) The close-bug** — both affordances dead live while
   the wiring exists (main.ts:2207-8). Reproduce headless FIRST (real
   `page.click` at coordinates, both buttons + Escape, assert
   `#dlg-torrent.open === false` and the close event). The ladder:
   (a) `.tf-x` no z-index under `.tf-head`'s full-width box →
   elementFromPoint decides → `z-index: 2` + `.tf-head
   { pointer-events: none }` (nothing in the head is interactive);
   (b) the same test over the Done button (an overlay? the foot not
   in a form?); (c) only if headless passes all and the owner still
   sees it dead: the webview quirk + `open = false` fallback,
   recorded as a trap.
2. **§2** the × placement/size (`top:10px; right:12px`, 32px, glyph
   15px, the head's `padding-right` 28→44px, add the focus ring).
3. **§3** retire `#tf-cap` (the write KEEPS the cap parameter, the
   item's current cap flows through) + Custom inline on the max row
   (the row becomes a div — the label-activation trap).
4. **§4** the chevron's optical centering (the symmetric `y 9→15`
   viewBox; PIL-verify the glyph's ink center vs the text's, ±1px).
5. **§5** the pastel tints (High 10% red, Normal 10% orange, Low grey;
   PIL-verify the three grounds differ, both themes, AA measured) +
   the **Normal rename with the values FROZEN at 0/1/2** (labels
   only: options, buttons, tooltips, chips, aria, the contract
   pins).
6. **§6 the sorting system** (the big one): `fileOrderKey` +
   `compareFiles` in util.ts (Node-runnable, the contract harness
   runs the owner's exact example table — S01E01 < S01E02, File 1 <
   File 2 < File 10, part 1/2/3, File I < File IV < File V1, File
   Alpha < File Beta, season/episode dominant, roman numerals on word
   boundaries, spelled Greek, numeric runs, localeCompare text);
   **THE SORT IS A VIEW** — the engine order stays the authority, a
   sort click NEVER writes, the default view for an untouched
   torrent is the natural filename order, the drag while sorted
   writes the engine order it always wrote (one `set_torrent_files`,
   the splice math asserted); the three-state per-column handles
   (Files natural ↑↓/off, size ↑↓/off — the header grid grows the
   size cell; NO handle on the tier column), one sort at a time, the
   reset-to-default button (#tf-sort-reset, only while engaged). The
   mock grows `?torrent=scrambled` so a sort's effect is observable.
7. **§7** the downloading file's modal contrast (`.tf-row.dl`: the
   inset 3px accent edge + the 8% wash — the main list's own idiom;
   PIL-verify against the neighbours).
8. **§8** the sidebar version (`#brand-ver`, faded `--faint` 11px,
   filled from `state.version`; the mock's "0.9.13 (preview)" → the
   real one; the drag region intact).
9. **§9** the list height `min(46vh,380px)` → `min(37vh,304px)`
   (−20%), the seeded 10-file fixture must scroll
   (`scrollHeight > clientHeight`).

Then §10: retire the stale pins (the cap pins, the Medium option
strings, the tf-cols grid, the height), grow the suite ~119 → ~150,
the battery green before AND after, the records (DECISIONS #113,
TEST-RESULTS the table, PROGRESS, NEXT-SESSION), and the **v0.13.13
release question at the session's end** (§5.3's recipe if the battery
lands green — the close-bug's fix alone justifies a release; the
owner verifies the ten live either way).

## The standing traps (all hold)

The top-layer trap (menus home inside `dialog[open]`); draggable
ancestors swallow clicks; **the label-activation trap** (an
interactive child inside `<label>` can re-dispatch to the hidden
select — the max row becomes a div); the mousedown-stopPropagation
guards stay; the pointer drag (press-move-release, the insertion
edges) stays THE drag; the mock's knobs; serve the dist over http;
`elementFromPoint` over assumption when a click "doesn't work";
SETUP-RUST-ENV.md; CARGO_PROFILE_DEV_DEBUG=0 (the disk wall);
uploads.github.com; resolve the existing release, never a parallel
draft; the serialized tier bytes 0/1/2 UNTOUCHED; a magnet's dn=
untrusted; the winbuild traps of #109/#110/#111 unchanged.
