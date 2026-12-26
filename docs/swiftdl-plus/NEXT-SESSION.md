# NEXT SESSION — the checkpoint after the owner's second report rides

The ten items of TORRENT-MODAL-SORT-AND-POLISH-SPEC.md are
IMPLEMENTED (Session N+13, DECISIONS #113, TEST-RESULTS the table,
qa/owner-report-2 36/36 + 8/8 PIL, the suite 159/159, the v0.13.12
lane re-run 17/17). The next session is the CHECKPOINT AFTER: the
owner runs the v0.13.13 build live and verifies the ten items
themselves — the standing split (the headless QA measures what it
can; the owner verifies live).

## First five minutes

1. Re-clone https://github.com/assadigit/swiftdl.git at main's tip,
   set the remote with the owner's token (in the kickoff prompt; never
   committed). `cd app && npm install && npm run check` (**159/159**
   today), `node ../tools/test_extension.cjs` from the repo root,
   `npm run build`; Rust per SETUP-RUST-ENV.md then
   CARGO_PROFILE_DEV_DEBUG=0 cargo test --workspace (**166/0/12 +
   16/0/0**). The QA harness pattern: scripts/qa-owner-report-2.mjs
   (serve the BUILT dist over http — file:// blocks module scripts)
   + scripts/qa-owner-report-2-pil.py (the PIL lane).
2. Read DECISIONS #113 + the Session N+13 entries (PROGRESS,
   TEST-RESULTS) — the two measured finds beyond the spec (the .dd
   base CSS missing from the main window; the wanted-only write the
   manager's validation rejected) are recorded there with their
   evidence.

## The riding order

1. **The owner's live verdict on the ten** — the close-bug first
   (the P0: ×, Done and Escape live; if still dead, the recorded
   webview trap is the prime suspect and the next step is the
   webview-side reproduction, e.g. an injected console marker at
   close()). Then the × placement/size, Custom inline, the chevron's
   alignment, the tints + the Normal wording, the sort handles (try
   ↑/↓/size/reset on a real torrent — and drag while sorted: the
   live region says the ENGINE position), the downloading-file
   contrast, the sidebar version, the shorter scrolling list.
2. **The two §0 interpretation flags** — state them in the reply:
   the black rectangle (hjhjhj.png) was read as the SAME-LINE Custom
   anchor next to the max dropdown; the "container" (545f.png) as the
   modal's FILE LIST. The owner corrects either in one line; the
   mechanisms are pinned regardless (spec §0/§11).
3. Whatever the owner reports next rides the same discipline:
   diagnose headless first (elementFromPoint over assumption), the
   QA lane measuring before the records, the battery green before
   AND after, the pins retired in place.

## The standing traps (all hold)

The top-layer trap (menus home inside dialog[open]); draggable
ancestors swallow clicks; the label-activation trap (the max row is
a div now); the mousedown-stopPropagation guards; the pointer drag
stays THE drag; **the full-permutation write** (tfApply pads the
wanted-only order — never send the partial view order to
set_torrent_files); **the .dd base rule lives in styles.css now**
(keep it in step with download.css's if either changes); serve the
dist over http; elementFromPoint over assumption; SETUP-RUST-ENV.md;
CARGO_PROFILE_DEV_DEBUG=0 (the disk wall — watch df); uploads ride
uploads.github.com; resolve the existing release by tag, never POST
a parallel draft; the serialized tier bytes 0/1/2 UNTOUCHED; a
magnet's dn= is untrusted; the winbuild chain is COMMITTED now
(scripts/winbuild/01-07 — the #109/#110 scripts were never committed
and were lost to the recycle; this session reconstructed + committed
them, the 8 new traps in DECISIONS #114) — the /tmp toolchain itself
still recycles per session: re-run 01/02/03 then 06/06b/06c/07,
retarget the verify at the new version, and verify before any
upload; SHA256SUMS
three-way, uploaded last; the unauthenticated re-verification closes
every release; macOS/Linux installers stay pending the tag wall
(release.yml's create-or-get fix = the capacity-gated first-mover).
