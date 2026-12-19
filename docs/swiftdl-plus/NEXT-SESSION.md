# SwiftDL+ — Next Session Prompt

> **Active directive (2026-12-20): Session 25 — execute
> `docs/swiftdl-plus/SESSION-25-SPEC.md`.** The owner's second
> post-plan directive batch (quoted verbatim in the spec's preamble):
> a fork button on the About page, a dedicated Torrent magnet category
> in File types, and a Queue tab in Settings carrying the three
> queue options the owner enumerated (Connections per download,
> Simultaneous downloads, Named queues) plus the queue-timing card —
> the spec's §4 carries the one flagged judgement call on that card,
> with the owner's screenshot as its evidence. The plan and spec were
> written in Session 24.3 (DECISIONS #62); **Session 25 implements it.**
>
> **How to run Session 25:** re-sync the clone (`git pull --ff-only
> origin main`), read the spec top to bottom — its §0 is the working
> contract (one session, the house rhythm, no regressions of §1–§23,
> token hygiene, the release waits for the owner's directive) — then
> read the tail of `DECISIONS.md`, the latest `qa/session-*` dir
> (`qa/session-24-1/` is the most recent shape) and this file's
> standing rules below. Do the spec's §2, §3, §4. End green and
> pushed: `cd app && npm run check` + `node tools/test_extension.cjs`
> + `cargo test --workspace` (this session touches `settings.rs`, so
> the Rust battery MUST run — see `SETUP-RUST-ENV.md` if the sandbox
> was recycled), QA evidence under `qa/session-25-1/`, the CHANGELOG
> `[Unreleased]` entry (the spec §3/§4 carry the drafted text),
> `feat(app): … (Session 25.1)` commit + push, DECISIONS #63, and
> this file refreshed. Release only on the owner's directive —
> expected **v0.11.0** (two Added + one Changed) via the §0.5 lane,
> the 0.9.9 out-of-CI Windows installer path included if the Actions
> wall still stands (it has at every cut since v0.9.9, spanning seven
> tags: v0.9.9–v0.10.1).

---

## The standing record (what came before Session 25)

**The SwiftDL+ implementation plan is COMPLETE** (Sessions 0.1 through
10.3 done, green and published), and the five-session UX refresh &
upstream mirror plan (Sessions 19–23,
`docs/swiftdl-plus/UX-REFRESH-AND-UPSTREAM-MIRROR-SPEC.md`) closed with
**v0.10.0** as its ending release (DECISIONS #55–#59): the button
system (v0.9.10), the redesigned empty dashboard (v0.9.11), the
upstream mirror pack A — the magnet/ftp context-menu filter, the RPC
scheme-widening, the extensionless-media inference (v0.9.12), the
upstream mirror pack B part 1 — the digest-verified updater cluster
remapped to assadigit/swiftdl (v0.9.13), and pack B part 2 — the
hardened install flow, the dismissible failed banner, the update
settings and the manual check (v0.10.0). Post-plan owner passes: 24.1
(the empty dashboard at half-strength illustration, the reined-in
hero button — DECISIONS #60) shipped as **v0.10.1** (DECISIONS #61:
published live, latest, 4 assets, the Windows installer cross-built
out-of-CI from the tag source with its content verified). 24.3 (this
record's author) wrote the Session 25 spec (DECISIONS #62). The
battery's last recorded green counts at the 0.10.1 cut: npm check (14
contract groups §1–§23), extension harness, cargo 125/0/11.

**The one carried item:** the account-level Actions capacity wall —
every dispatch 422 since v0.9.9, re-tested on all seven tags at every
cut — holds the macOS/Linux installers of v0.9.9 through v0.10.1
pending. Each of those release bodies carries its honest
pending-platforms note; the re-run path is dispatching `release.yml`
on each tag when capacity returns (the installers then attach
automatically and the notes come off). This remains the one open
re-run lane and stays the owner's to trigger.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). HEAD at
  `4116b99` (docs: record Release 0.10.1). The tree was clean and
  synced at the Session 24.3 planning commit.
- The engine, browser integration, native messaging, persistence,
  queueing and resume are never touched; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The user-facing changelog is `CHANGELOG.md` ([Unreleased] carries
  the entry for the owner's next cut). The full session history lives
  in `PROGRESS.md` (newest-first section list) and `DECISIONS.md`
  (numbered, #62 the latest at this writing).

## The standing rules (every future session)

1. Read the governing spec (Session 25's, or whatever the owner's next
   directive produced), the tail of `DECISIONS.md` and the latest
   `qa/session-*` dir first; re-sync before any work.
2. Rebuild the sandbox environment per
   `docs/swiftdl-plus/SETUP-RUST-ENV.md` when compiling, and run the
   full battery before and after touching anything: `cd app && npm
   run build && npm run check`; `node tools/test_extension.cjs`;
   `cargo test --workspace`. Operational traps are recorded in the
   prior session prompts, `TEST-RESULTS.md` and the specs (the mock
   keeps downloading in real time; node_modules eviction; /tmp is
   ephemeral; the settings dialog re-applies the app theme on save;
   vite logs 127.0.0.1:5179).
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   §0 of the governing spec lays out. When the owner says "release it",
   cut the release per the spec's release lane and record it in
   DECISIONS and PROGRESS.
