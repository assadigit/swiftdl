# SwiftDL+ — Next Session Prompt

> **The one blocker: the pasted token is READ-ONLY.** The 2026-12-25
> session (the owner's items C/D/E) implemented, tested, cut and tagged
> everything LOCALLY — the battery green at the cut state — but the
> pasted fine-grained token carries Contents: READ-ONLY, so `git push`,
> the tag push and the GitHub Release were refused:
> `remote: Permission to assadigit/swiftdl.git denied to assadigit.`
> (git push 403 on main, 403 on a scratch branch), and the contents API
> answers `403 Resource not accessible by personal access token`
> (a `PUT /repos/assadigit/swiftdl/contents/...` probe). Two red
> herrings to not trust: the `GET /repos/assadigit/swiftdl` "permissions"
> block shows admin/push true — that reflects the OWNER, not the token's
> grants — and a bare `POST .../releases` returns 422 (validation runs
> before the gate), not 403. **The next session needs a fine-grained
> token with Contents: "Read and write" on this repo to finish — then
> the whole finish is minutes (everything is staged).**

---

## What is done and waiting (local, this sandbox)

- **The implementation** (`4e09bc2`): items C/D/E — the cross-block drag
  (park_to_queue / promote_to_active / reorder_active, the labeled
  insertion edges, dragStatus intent, Alt+arrows + the live region), the
  paste prompt (pastedLinks/classifyLink + the non-modal card, both
  actions through add_links(later)), the multi-row batch composer (the
  split, per-row validation, the novalidate fix). Items A/B were verified
  already shipped in v0.13.7/v0.13.8 and left untouched. DECISIONS
  #97/#98/#99 carry the full records incl. the honest deviations.
- **The records** (`1c26a4f`): DECISIONS #97/#98/#99, PROGRESS, TEST-RESULTS,
  and [Unreleased]'s three CHANGELOG entries (riding with the feat).
- **The cut** (`7b6822b`): **v0.13.9** — the patch step the 0.13.8 fixture
  pre-set; the counted replacements verified exact (5 version strings
  incl. the three Cargo.lock blocks, the fixture repositioned to
  **v0.13.10**, CHANGELOG `[0.13.9] - 2026-12-25` with the compare-link
  pair, [Unreleased] left empty); the diff byte-matches the chore shape
  (6 files, +14/−13). Tag `v0.13.9` created locally (lightweight).
- **Battery at the cut state: green** — vite build 598 ms, npm run check
  exit 0 (26 contract groups), test_extension exit 0, cargo 155/0/11 +
  16/0/0 with the repositioned v0.13.10 fixture green on the first pass.
- **The staged release assets** at `/home/z/my-project/download/release-0.13.9/`:
  `swiftdl-extension.zip` (47,635 B) and `swiftdl-firefox.xpi` (47,395 B)
  — built from the v0.13.9 tag source exactly as the workflow's extension
  job does (git archive → zip; the xpi through the same jq transform),
  plus `RELEASE_NOTES.md` (the v0.13.8 body's house shape, every shipped
  feature listed).
- **QA**: `qa/cross-block-paste-batch-1/` (17 computed-evidence steps, 13
  PIL-verified captures, two VLM rounds PASS) — committed with the feat.

## The finishing steps, in order (with a write-scoped token)

1. `git fetch origin && git pull --ff-only origin main` (the repo moved
   past `a783ef4` only by these commits; no force, ever).
2. `git push origin main --tags` (the four commits + `v0.13.9`).
3. **The Windows installer** — cross-build out-of-CI per the DECISIONS
   #96 recipe from the v0.13.9 tag source (the sandbox was recycled
   before this build; the whole environment needs the usual rebuild:
   rustup + the windows target, the LLVM debs, xwin 0.10.0, the NSISDIR
   tree, the exec-wrapper rule for the unsuffixed LLVM tools — no `ln -s`
   — absolute paths inside any detached chain, the `CARGO_BUILD_JOBS=1`
   cold graph, `--bundles nsis --target x86_64-pc-windows-msvc`). Verify
   per the 0.13.4+ standard, then add the exe to the staged dir. If the
   build cannot run, publish with the zips and swap the release note's
   Windows bullet for an honest pending line (the macOS/Linux wall note
   already covers the pattern).
4. Assemble `SHA256SUMS.txt` from exactly the assets being attached
   (the three-way digest discipline: local = API re-download =
   GitHub-reported).
5. The release, the create-or-get discipline at the REST layer with the
   token (GET by tag → 404 → POST draft → upload the zips (+ exe) on the
   **uploads.github.com** host from the release object's own upload_url →
   publish) with `RELEASE_NOTES.md`'s body; the name "SwiftDL v0.13.9".
   Re-verify: the public download unauthenticated, `releases/latest` →
   v0.13.9 authenticated.
6. Re-test the Actions wall at the fresh tag (the dispatch needs the
   write token too; with this cut the wall spans nineteen tags, v0.9.9
   through v0.13.9) and update the release note's pending-platforms
   paragraph with what the dispatch actually says.
7. Records: TEST-RESULTS (the cut + publish section), DECISIONS #100 (the
   release record incl. the read-only-token finding and whatever the
   dispatch/build reported), PROGRESS, this file rewritten.

## Repository state

- Branch `main`, direct commits, no force-push (DECISIONS #1). LOCAL HEAD
  `7b6822b` (`chore(release): 0.13.9`) on `1c26a4f` (the records) on
  `4e09bc2` (the implementation) on top of the pushed `a783ef4`
  (v0.13.8's records). The tree is clean; tag `v0.13.9` points at
  `7b6822b`. NOTHING of this is on the remote yet — the remote still
  ends at `a783ef4`.
- The engine, browser integration, native messaging, persistence,
  queueing and resume were never replaced; every internal identifier
  (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
  registry keys, updater identifiers, tauri.conf productName/bundle
  identifiers) is unchanged; user-facing labels read SwiftDL+.
- The user-facing changelog: `[0.13.9] - 2026-12-25` (the three entries:
  the cross-block drag, the batch composer, the paste prompt); the
  [Unreleased] compare link reads v0.13.9...HEAD, [Unreleased] empty.
  DECISIONS numbered through **#99**; PROGRESS carries the session entry;
  TEST-RESULTS carries the implementation + evidence section (the
  cut/publish section is step 7 above).
- The v0.13.9 lane's new surfaces, for any future QA: `qa/cross-block-paste-batch-1/`
  (computed-evidence.json holds the 17 steps; pil-verification.json the
  13 captures; vlm-round1.json / vlm-round2.json the two PASS rounds).
  The mock's add_links is now a real creator (start/later), park lands
  at once in the preview (no engine ack in the mock — the divergence is
  noted in mock.ts), and the frozen knobs still hold (?queue=scheduled
  freezes the three work rows for queue-order captures; maxConcurrent is
  pinnable through set_settings for park/promote ceiling captures).
- The standing traps all hold (SETUP-RUST-ENV.md for cargo; CARGO_PROFILE_DEV_DEBUG=0
  or the disk wall; the tauri CLI takes `build` directly after the
  package spec; asset uploads ride uploads.github.com; resolve the
  existing draft, never POST a parallel one; the SHA256SUMS dir holds
  only the release assets; verify authenticated + public
  unauthenticated; **no `ln -s` — exec wrappers**; absolute paths inside
  any detached chain; the headless-build hardware-mouse no-op — synthetic
  DragEvent/ClipboardEvent with DataTransfer drive the drag/paste lanes).

## The standing rules (every future session)

1. Read the governing record first: for a release session, the release
   lane's own history (RELEASE-0.9.1.md, the v0.13.x release chores in
   DECISIONS #75/#78/#80/#82/#83/#90/#92/#94/#96) + the tail of
   `DECISIONS.md` and the latest `qa/session-*` dir; re-sync before any
   work (`git fetch` + `git pull --ff-only origin main`).
2. Rebuild the sandbox environment per `docs/swiftdl-plus/SETUP-RUST-ENV.md`
   when compiling, and run the full battery before and after touching
   anything: `cd app && npm run build && npm run check`; `node
   tools/test_extension.cjs` (from the repo root); `cargo test
   --workspace` with the full §4/§5 env (`CARGO_PROFILE_DEV_DEBUG=0`).
3. Preserve the engine and identifiers; keep the frozen checkpoints
   frozen unless the owner explicitly directs; honest, evidence-backed
   QA (PIL-verified captures + VLM rounds for visual work); direct
   commits to main with honestly-prefixed messages; git fetch before
   push, never force-push.
4. Work only on what the owner directs, and end every session the way
   the governing spec's end-of-session format lays out. When the owner
   says "release it", cut the release per the spec's release lane and
   record it in DECISIONS and PROGRESS.
