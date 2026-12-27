# BACKLOG — the deferred queue (opened Session N+18, 2026-12-27)

The one place every not-yet-shipped item lives, ordered by priority.
Nothing here blocks anything shipped; v0.13.17 is published and
verified complete over its 12 public assets. When an item closes,
move its line to PROGRESS.md under the session that closed it —
this file stays a live queue, not an archive.

## B1 — the v0.13.17 macOS universal `.dmg` (CAPACITY-BLOCKED)

**The only code-free, release-blocking remainder.** The Release
workflow's macOS leg (run 52114893876, `macos-latest`,
`--target universal-apple-darwin`) has cancelled EIGHT consecutive
times across five runs, every one the same signature: queued exactly
15:00–15:01, then auto-cancelled, zero runners ever provisioned
(attempt 1: 13:22:27→13:37:27; attempt 2: 13:57:14→14:12:14; the
N+18 re-run 14:14:36→14:29:37; CI's own macOS legs on 8330038 and on
the docs pushes cancelled identically). Account-level macOS pool
starvation — not code: the workflow carries no timeout/concurrency
rules, and the same account ran CI's macOS job green in 3m14s earlier
the same morning.

**The retry recipe (one per quiet window, never spam):**
1. Fire at a quiet hour — early UTC morning is the proven-green
   window. Re-run failed jobs ONCE on run 52114893876 (and, if
   desired, CI 52118940296 for the roman-fix leg): POST
   `.../actions/runs/<id>/rerun-failed-jobs` with the token.
2. Watch the macOS job: it must move `queued → in_progress` within
   15 minutes. In progress = building (expect ~15–25 min for the
   universal dmg; the leg then uploads it to the release itself).
   Cancelled at exactly 15:00 queued = pool still starved → STOP,
   close the session, try another day. Never chain retries.
3. When green, the Release checksums job fires automatically (needs
   create-release + app + extension), downloads the assets, and
   writes the FINAL SHA256SUMS.txt itself — clobbering the current
   interim one (13:58:16, correct over the 12 public assets — by
   design). Verify: releases/latest → v0.13.17, 14 assets, fresh
   download of every asset + `sha256sum -c` over the checksums-job
   sums, unauthenticated.
4. Close B1 in PROGRESS under the closing session; the CI macOS leg
   on 8330038 (test job already green) closes the same way, at the
   same hour, in the same re-run.

**Fallback if the pool never frees:** drop the macOS leg from the
Release matrix (one-line change, re-dispatch) or build the dmg
out-of-CI the winbuild way on a real Mac. Owner's call; do not decide
unilaterally.

## B2 — owner call: the two v0.9.x draft releases (publish or delete)

Release ids **485661951** (v0.9.6) and **484748934** (v0.9.4), both
drafts, both carrying 12 assets. They predate the 0.13.x lineage and
sit in the releases list. Publishing them would put old versions in
`releases/` history; deleting them is clean. **Ask the owner once,
act on the answer** — not the agent's call to make alone.

## B3 — owner call: the Edge listing's real store ID (constants swap)

`app/src-tauri/src/browser.rs:69`:
`pub const EDGE_STORE_PUBLISHED: bool = false;` → flip to `true`
(wire the real store ID alongside if the listing defines one) when
the owner publishes the Edge Add-ons listing — one commit, no logic
changes (BROWSER-CONNECT-SPEC.md §"the Edge liveness flag";
`tools/test_browser_offer.cjs` pins the flag's existence). Ships with
the next tag; no standalone release needed.

## B4 — ride-alongs (next tag, whenever it cuts)

- The post-tag fixes ride the next tag by design: **b73f714** (the
  HOME-race Mutex — test-only) and **8330038** (the roman pure-tens
  sort fix, `app/ui/src/util.ts`; its behavior is verified green by
  CI's test job and the spec sweep). Nothing to do until the tag
  cuts; the N+17 record already states the lineage.
- `scripts/winbuild/07-verify.py`: the exact-size row is per-release
  (7,112,622 B at 0.13.17) — lift it at the next tag, or derive it
  from the built artifact instead of hardcoding (the better fix).
- Optional hygiene, owner-approved deletes only: the stale remote
  branch `docs-reverify-2026-12-16` (its content is on main —
  TEST-RESULTS "Session 11.3 checkpoint re-verification" both runs;
  issue #1 closed it) and the two merged branches
  `docs/filetype-gate`, `feature/filetype-gate-s1`.

## Explicitly NOT backlog (verified done, do not reopen)

The 12 spec docs zeroed (N+17 sweep); the four owner progress-bar
reports (fake-progress blink, done-stripes, both verified live +
`tools/verify-no-flash.js` PASS at HEAD); the tag pointer (v0.13.17 →
8585f87 = the built sha; delta CI-config/test-proofing only); the
update feed (`swiftdl-updates.xml` → v0.13.17, the crx URL correct);
the 12/12 fresh `sha256sum -c` over the public assets (N+18); the
issue tracker (1 closed, 0 open) and PRs (0 open); the release body
(N+18: the macOS Install line now states the dmg as pending, per the
project's honest-body precedent). Pages was never enabled — no
deploy task ever existed.
