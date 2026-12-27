# NEXT SESSION — after the N+18 dmg verdict: capacity-blocked, one quiet-hour retry left

**v0.13.17 is PUBLISHED and verified complete without the dmg.**
Session N+18 watched Release run 52114893876 attempt 2 live: the five
non-macOS legs green, the macOS leg queued 13:57:14 and auto-cancelled
14:12:14. The hand-off's "15:01" signature is now DECODED — it is not
a time of day, it is the QUEUE DURATION: GitHub abandons a queued
macOS job after exactly 15:00–15:01 (all three Release attempts fit:
13:22:27→13:37:27, 13:57:14→14:12:14, and the re-run
14:14:36→14:29:37 — 15m00–01s each). CI's macOS leg on 8330038 (run
52118940296) cancelled identically twice (13:56:27→14:11:27,
14:14:37→14:29:37). **Eight consecutive capacity cancels across five
runs, zero runners ever provisioned** — account-level macOS pool
starvation, not code (no timeout/concurrency rules in the workflow;
the same account's CI macOS job ran green in 3m14s earlier the same
morning).

The re-run-once budget from the N+17 hand-off was spent in N+18 and
BOTH re-runs cancelled again. **The dmg is CAPACITY-BLOCKED — do not
spam retries.** The release is fully valid as it stands: 13 assets,
SHA256SUMS.txt correct over exactly the 12 public ones (verified by
fresh download + sha256sum -c 12/12 OK in N+18).

## First five minutes (Session N+19 — the quiet-hour retry)

1. If fired at a quiet hour (early UTC morning is the proven-green
   window — the same account's macOS leg provisioned in ~3 min
   around 13:22), re-run failed jobs on Release run **52114893876**
   (attempt 4) and CI run **52118940296** (attempt 3) ONCE each. The
   watch: the macOS job must move queued → in_progress within 15
   minutes of the re-run; if it passes the 15:00 mark in progress,
   it's building (expect ~15–25 min for the universal dmg); if it
   cancels again at exactly 15:00 queued, the pool is still starved —
   STOP, close the session, try another day.

2. If the macOS leg goes green: the Release checksums job fires
   automatically (needs create-release + app + extension), downloads
   the release assets, and writes the FINAL SHA256SUMS.txt itself
   (clobbering the hand-uploaded interim one — by design). Then:
   releases/latest → v0.13.17 with **14 assets** (13 + the dmg), and
   re-verify fresh: download every public asset and `sha256sum -c`
   over the checksums-job-written SHA256SUMS.txt (the dmg line will
   now be in it). The checksums job lists every asset — a dmg
   missing from SHA256SUMS.txt means the upload raced; re-run just
   the checksums job.

3. CI on 8330038: only its macOS leg is red (capacity); the test job
   is green, so the roman sort fix (File X) is fully verified. Its
   macOS leg green closes the last red herring on main — the branch
   protection story is then all-green across test + macOS.

## The housekeeping that still waits on the owner (both re-confirmed in N+18)

- The two old v0.9.x drafts (release ids **485661951**, **484748934**,
  both 12 assets) sit in the releases list; publish or delete is the
  owner's call — ask once, act on the answer.
- The Edge listing's real store ID remains a constants swap
  (**EDGE_STORE_PUBLISHED**) until the owner publishes it.
- The 07-verify exact-size row is per-release now (7,112,622 B at
  0.13.17); lift it at the next tag — or derive it from the built
  artifact instead of hardcoding.

## If the owner reports live-verify findings on the two fixes

The QA lane is deterministic and headless-safe: serve the BUILT dist
over http (file:// blocks module scripts) with `?flash=trace` — the
creation-sequence fixture walks born-queued → downloading-unknown →
size-lands-at-~1% → 26MB/512MB, and the fill width at every step
must be 0 → 0 → 0.20% → 5.08% (DOM-measure the `.r-bar i` width;
`tools/verify-no-flash.js` pins the CSS side). The done-state:
`.dlw .segbar.done i` / `.tf-bar.done i` carry the muted pair,
computed style shows the repeating-linear-gradient and animation:
none. The inspector's 4px `.ins-bar.done` is deliberately flat — the
frozen 3.1 non-goal (see the styles.css comment) — do not "fix" it
unless the owner asks.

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
new version (the installer name, the payload size row, the dist's
main-*.js pin), and verify before any upload; SHA256SUMS written from
the downloaded-back assets, uploaded last; the unauthenticated
re-verification closes every release; the anonymous GitHub API from
this sandbox is often IP-rate-limited — authenticate the checks; the
sandbox recycles whole trees — re-clone from the remote, the token
survives (verified again in N+18).
