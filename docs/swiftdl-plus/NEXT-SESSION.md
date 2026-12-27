# NEXT SESSION — the queue lives in BACKLOG.md now

**v0.13.17 is PUBLISHED, verified, and honestly described. Nothing
is open except the deferred queue.** The N+18 verdict session closed
the dmg question — CAPACITY-BLOCKED, eight consecutive
15:00-queued-then-cancelled macOS legs across five runs, zero
runners provisioned — and the wrap-up sweep (the owner's "anything
remaining?" pass) audited everything else: tag pointer, spec sweep,
fix lineage, update feed, tracker, QA history, the honest release
body. Answer: NO, nothing else remains. The one gap the sweep found
(the release body promised a macOS dmg it doesn't carry) was fixed
in-session: the Install line now states the dmg as pending.

**Read `docs/swiftdl-plus/BACKLOG.md` first — it is the queue.**
Priority order: B1 the dmg retry recipe (one re-run per quiet-hour
window, early UTC morning the proven-green hour, never spam — the
recipe with its 15-minute watch is spelled out there), B2 the two
v0.9.x draft releases (owner's publish-or-delete call), B3 the Edge
store-ID constants swap (owner's publish call, ships with the next
tag), B4 the next-tag ride-alongs (b73f714 + 8330038 lineage, the
07-verify size row, optional stale-branch hygiene). When an item
closes, move its line into the PROGRESS session record and strike
it from BACKLOG — that file is the live queue, not an archive.

Session-0 checklist for whoever picks this up:

1. The sandbox recycles trees — re-clone from the remote (the token
   survives; verified again in N+18), `cd swiftdl`, confirm
   `git log -1` matches origin/main.
2. If a quiet-hour window is available, run B1's recipe. The single
   decisive signal: the macOS job must leave `queued` within 15
   minutes of the re-run. Otherwise close the session — do not
   chain retries.
3. If the owner has answered B2/B3, execute their call exactly.
4. The 12/12 fresh-asset verification (N+18) is the last known-good
   release state; any asset change means re-verify the same way
   before calling anything shipped.

If the owner reports live-verify findings on the progress-bar fixes,
the QA lane is unchanged from the N+18 record: serve the BUILT dist
over http with `?flash=trace`, the creation-sequence fixture's fill
widths 0 → 0 → 0.20% → 5.08%, the done-state's muted
repeating-linear-gradient pair with `animation: none`; the
inspector's flat `.ins-bar.done` is the frozen 3.1 non-goal — do not
"fix" it unless asked. The standing traps all hold; the last of
them is the recycles lesson — re-clone, re-verify, never trust a
stale tree.

## The standing traps (all hold)

The top-layer trap (menus home inside dialog[open]); draggable
ancestors swallow clicks; the label-activation trap; the
mousedown-stopPropagation guards; the pointer drag stays THE drag; the
full-permutation write (tfApply pads the wanted-only order — never
send the partial view order to set_torrent_files); the .dd base rule
lives in styles.css (keep it in step with download.css's); serve the
dist over http; elementFromPoint over assumption; SETUP-RUST-ENV.md;
CARGO_PROFILE_DEV_DEBUG=0 (the disk wall — watch df); uploads ride
uploads.github.com; resolve the existing release by tag, never POST a
parallel draft; a magnet's dn= is untrusted; the winbuild chain is
committed (scripts/winbuild/01-07) but the /tmp toolchain recycles
per session — re-run 01/02/03 then 06/06c, retarget the verify at the
new version, and verify before any upload; SHA256SUMS written from
the downloaded-back assets, uploaded last; the unauthenticated
re-verification closes every release; the anonymous GitHub API from
this sandbox is often IP-rate-limited — authenticate the checks.
