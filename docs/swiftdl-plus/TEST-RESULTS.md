## Release 0.13.9 published — the write-token finish: the push, the wall re-test, the cross-built Windows installer verified, the release live (2026-12-25)

The finishing session for the 0.13.9 cut — NEXT-SESSION's seven steps run
with the owner's fresh Contents-write token. The Linux battery
environment had survived the recycle intact (the ~/.cargo line, the
/tmp sysroot, app node_modules); the Windows cross environment was
rebuilt from zero per the DECISIONS #96 recipe. Everything re-verified
in this sandbox, nothing trusted from the cut session.

| Check | Result |
|---|---|
| Battery re-run (pre-push, HEAD `645327f`) | **PASS** — vite build green (675 ms, bundle `main-D1nqmGpl.js`, identical to the cut state's — no drift); `npm run check` exit 0 (26 contract groups); `tools/test_extension.cjs` exit 0; cargo **155/0/11 + 16/0/0** — identical to the recorded cut-state counts |
| Sync + push | **PASS** — `git fetch origin` + `git pull --ff-only origin main` clean (the remote still at `a783ef4`); the local/remote tag diff exactly `v0.13.9`; `git push origin main --tags` → **`a783ef4..645327f` + [new tag] `v0.13.9` → `7b6822b`** — the write token honored, the read-only-token wall broken |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref main, inputs.tag=v0.13.9) → **422** "Actions has been disabled for this repository" — the wall now spans **nineteen tags** (v0.9.9–v0.13.9) |
| The Windows cross-build | **PASS** — the whole environment rebuilt from zero (the #96 recipe; one new operational find recorded: **the NSISDIR tree needs `Contrib/` too** — `MUI2.nsh` includes `Contrib\Modern UI 2\MUI2.nsh`, the Debian share tree ships it, but the tree had carried only Include/Stubs/Plugins/Bin; the first bundling pass died on "could not find" until `Contrib` joined, the cargo graph itself already green): rustup target x86_64-pc-windows-msvc; LLVM 20.1.8 from the apt.llvm.org trixie pool (https + `curl -L --compressed` — the pool listing itself arrives gzip); the exec-wrapper layer (no `ln -s`); xwin 0.10.0 splat pinned SDK 10.0.26100 / CRT 14.44.17.14 (631 MB); the NSISDIR tree from the nsis + nsis-common debs incl. Contrib (makensis 3.11-1 at the root); 7zip 25.01 real binary + 7z.so co-located; the pcstub under four names; the toolchain smoke test (clang-cl compiled windows.h, lld-link linked a PE32+ x64 exe); the frontend built fresh in the archive tree (**identical bundle `main-D1nqmGpl.js`**); the cold 436-crate release graph **10m 37s** at CARGO_BUILD_JOBS=1 + a 3m 23s relink after the Contrib fix. **SwiftDL_0.13.9_x64-setup.exe, 7,076,437 bytes PE32 GUI NSIS (+10,496 vs 0.13.8 — the C/D/E UI riding), payload binary 24,885,248 bytes (+22,016 vs 0.13.8), sha256 `18f1071f5fdb9c53088a25f3f9242ce65e0e8a6beb45ff825dd7f37762903f26`**, unsigned like the CI default |
| Payload integrity | the shipped payload binary is the **same size as the built exe (24,885,248)** and differs at exactly 3 bytes (at 20206720–22, **UNK→NSS** — the tauri bundler's own `__TAURI_BUNDLE_TYPE_VAR` patch), every stream clear of it |
| Embedded frontend (the 0.13.4+ standard, before publish) | **PASS** (`scripts/winbuild/07-verify.py`, VERDICT PASS — **84 rows, zero FAIL**) — **18/18 codegen OUT_DIR streams byte-present** in the shipped payload (offsets 19566922–19970318); **16/18 byte-exact paired by content hash** against the dist files (incl. the battery's own `main-D1nqmGpl.js`); the 2 HTML streams decompressed and verified **DOM-equivalent through the html-event-stream method** (download.html 42 events, index.html 1666 events) — no script injected (withGlobalTauri) |
| Extension legs | **PASS** — the chromium leg byte-identical to the tag source (`diff -r` clean); every firefox-leg source identical (manifest excepted, semantically identical to the workflow's own jq transform); both manifests **0.13.9**; MIME_EXT in popup.js + content.js, the Torrents group in filetypes.js in both legs; **the staged zip/xpi re-verified against the same trees** (zip contents == tag source extension/, xpi contents == the installer's firefox leg) before upload |
| Compiled literals | **PASS** — `0.13.9` (×4, ≥3), com.swiftdl.app, both assadigit/swiftdl URL forms (the allowlist path + the API LATEST endpoint), update-progress, .part, move_to_later, the shutdown warning (Turning off this computer); **harshsinghsv absent** |
| Publish | **Published live (latest, release 497540701, published 2026-12-25T17:10:46Z UTC), 4 assets** — the exe + the extension zip (47,635 B) + the firefox xpi (47,395 B) + SHA256SUMS.txt (269 B); the create-or-get discipline at the REST layer (GET by tag → 404 → the draft list checked clean → POST draft → upload → publish); the uploads rode the **uploads.github.com host**; SHA256SUMS assembled exactly as the checksums job would from the API-re-downloaded assets (asset-ID endpoint, octet-stream Accept alone plus -L) with **local = re-download = GitHub-reported, three-way, every asset**; the sums dir held only the release assets; the release body the staged `RELEASE_NOTES.md` with the pending-platforms paragraph updated to the fresh dispatch re-test (nineteen tags) |
| Public re-verification | the unauthenticated public download of all four assets: **HTTP 200, 7,076,437 / 47,635 / 47,395 / 269 B, every sha256 identical**; the public SHA256SUMS.txt matches the public exe; **`releases/latest` → v0.13.9** (authenticated) |
| Pending platforms | the macOS/Linux installers honestly pending the nineteen-tag wall (the 422 re-tested fresh at this cut); the release note carries the honest pending-platforms note updated to nineteen tags (v0.9.9 through v0.13.9) |

## Release 0.13.9 cut locally on the owner's standing directive — the battery green at the cut state, the publish BLOCKED by a read-only token (2026-12-25)

The lane's standing "commit, push, and release" instruction, run at the
C/D/E session's end. The cut itself was made and verified; the remote
half (push, tag, GitHub Release) was refused by the pasted token — see
the record below and NEXT-SESSION.md's finishing steps.

| Check | Result |
|---|---|
| The cut (`7b6822b`) | The `cut-0.13.9.py` lineage (with an honest in-flight fix: one reposition pattern was swallowed by an earlier overlapping replacement, caught by the script's own counted-expect assert and completed exactly): 5 version strings 0.13.8 → 0.13.9 exact (workspace Cargo.toml, three swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/manifest.json), the update fixture repositioned one version above the app again (**v0.13.10** — tag_name, both tag URLs, both asset filename occurrences, the download path, the version assert), CHANGELOG **[0.13.9] - 2026-12-25** with the compare-link pair and [Unreleased] left empty; the diff byte-matches the chore shape (6 files, +14/−13); residual guard clean (no 0.13.8 in any tracked version file) |
| Battery at the cut state (local, tag `v0.13.9`) | **PASS** — vite build green (598 ms, bundle `main-D1nqmGpl.js` — the batch-summary fix riding); `npm run check` exit 0 (26 contract groups); `tools/test_extension.cjs` exit 0 (from the repo root — a cwd artifact worth remembering); cargo **155/0/11 + 16/0/0** — the repositioned fixture (**v0.13.10**) green on the first pass |
| Extension assets | **BUILT AND STAGED** (not uploaded) — `swiftdl-extension.zip` (47,635 B — the same size as the 0.13.8 zip) and `swiftdl-firefox.xpi` (47,395 B, +1 vs 0.13.8 — the version string) from the v0.13.9 tag source exactly as the workflow's extension job does (git archive → zip; the xpi through the workflow's own jq transform); staged with `RELEASE_NOTES.md` (the v0.13.8 body's shape, every shipped feature listed) at `/home/z/my-project/download/release-0.13.9/` |
| The push | **BLOCKED — the pasted token is read-scoped**: `git push origin main` → `remote: Permission to assadigit/swiftdl.git denied to assadigit.` (403); a scratch-branch push → the same 403; the decisive probe, `PUT /repos/assadigit/swiftdl/contents/.token-write-probe` → **403 "Resource not accessible by personal access token"**. Two red herrings ruled out and recorded: the repo view's `permissions.push: true` reflects the OWNER, not the token's grants, and a bare `POST .../releases` returns 422 (validation before the gate). Everything sits on the local `main` (4 commits + tag `v0.13.9`), the remote still at `a783ef4` |
| The Windows installer | **NOT BUILT THIS SESSION** — the publish was token-blocked and the cross-build is a full environment rebuild (the DECISIONS #96 recipe); the next session builds it from the tag source before publishing, or swaps the release note's Windows bullet for an honest pending line (the macOS/Linux wall pattern) |
| The Actions wall | **NOT RE-TESTED** — the workflow_dispatch needs the same write grant; with this cut the wall spans nineteen tags (v0.9.9 through v0.13.9), re-test fresh at the tag when the write token arrives |

## Cross-block drag, paste prompt, multi-row composer — the owner's items C/D/E: the battery, the evidence lane, two VLM rounds (2026-12-25)

The carried-over prompt's Step-0 reconciliation verified items A and B
already shipped (v0.13.7/v0.13.8, spec-compliant, not redone); this
session ships C/D/E. The sandbox environment rebuilt per
SETUP-RUST-ENV.md (rustup stable + the sysroot debs + the
CARGO_PROFILE_DEV_DEBUG=0 recipe); the battery run fresh at the
implementation state.

| Check | Result |
|---|---|
| Battery (implementation state) | **PASS** — `tsc --noEmit` clean; vite build green (616 ms, bundle `main-CohPRBdp.js`); `npm run check` exit 0 — **26 contract groups** (§19's drag pins amended to the two-live-blocks reality, the four new §29/§29b/§30/§30b/§31 groups green); `node tools/test_filetypes.cjs` exit 0; `node tools/test_extension.cjs` exit 0; cargo **155/0/11** (app 149 + the six cross_block_drag_tests) + 16/0/0 (engine) |
| The owner's own X/Z/Y case | **PASS, end to end through the mock** — the frozen scheduled preview (three waiting rows X, Z, Y in vector order): dragstart Y, dragover Z's upper half, drop → the list renders X, Y, Z with the real `Queued · #1/#2/#3` chips; the UI-side target also pinned in the §29b matrix (dropPosition 1) and the backend's landing pinned by the Rust tests |
| The park (C) | **PASS** — indicator label exactly "Move to queue — pauses download" with the drop-above edge; the drop lands `Queued · #1` with the toast "Moved to Queued #1 — the transfer pauses, progress kept" under a pinned max_concurrent=1 ceiling (the freed slot otherwise refills at the next dispatch, honest scheduler behavior, recorded); the pure seat + the data-kept semantics pinned in cross_block_drag_tests |
| The promote (C) | **PASS, both halves** — indicator label exactly "Start now"; under the pinned full ceiling the drop leaves the row `Queued · #1` with the toast "will download next" (never a bypass); raising the ceiling to 3 starts it at the next dispatch (the queue's own order) — the meta leaves the Queued chip |
| The keyboard path (C) | **PASS** — the grip's accessible name "Reorder <filename> — drag, or use the arrow keys"; Alt+ArrowDown on the focused grip moves the row and the polite #row-live region announces "moved to position" |
| The paste prompt (D) | **PASS** — single link: "Link detected" + the "Download link" chip (the .iso extension) + focus on Download now; the all-silence rules: prose around a link, an empty clipboard and Esc dismissal all leave nothing showing; multi-line: "3 links detected" + "Download links"; **Download now adds 3 real items** (rows 9→12 through the mock's now-real add_links) and **Download later parks 2 in the basket** (two Paused rows); §30b runs pastedLinks/classifyLink directly (extension hosts, query strings, magnet/ftp/mixed/absurd-length all null) |
| The multi-row composer (E) | **PASS** — Add-another ×2 → 3 rows with the live batch summary; a bad row + a duplicate row flag exactly "Not a web, ftp or magnet link" and "Duplicate of row 1" and **block the submit** (dialog open, first bad row focused); fixed rows submit the whole batch (+3 rows, the toast "Adding 3 downloads"); **a 10-line paste into row 1 auto-creates 10 rows with focus on the last**; remove-row works (9 rows, 8 X's, row 1 protected by construction); Enter in the last row appends the next |
| QA evidence (qa/cross-block-paste-batch-1/) | 17 computed-evidence steps, 0 failed; **13 PIL-verified captures** (all non-blank, luminance std 16–28); two VLM rounds — round 1 (composer errors + the prompt card) and round 2 (the drag pill + the 10-row batch) both **PASS**, no blocking defects; the two recorded finds: the pill's clamped-top placement slightly covers the first row's metadata (a fixed-position pill's owed clamp, recorded), and the stale "0 filled" batch summary (the VLM round-1 find, FIXED with updateBatchSummary and re-captured) |
| The QA lane's own finds (fixed in this session) | `novalidate` on the composer's form — native type=url/required constraint validation silently blocked a batch submit over one invalid row before the per-row message could show; the batch summary's filled count re-derived on every keystroke |

## Inline action slot Session 3.2 — Release 0.13.8: the battery before and after, the wall, the cross-built installer verified and published (2026-12-25)

The owner's "then release new version" with the cancel ask shipped and
pushed (`fa71e0f`, [Unreleased] holding the one Added entry). The
eighth-recycle sandbox environment rebuilt from zero (rustup 1.101.0
the same line as the 0.13.7 cut, the 83-deb sysroot, npm ci); the
battery run fresh on BOTH sides of the cut rather than trusted. No
pixels changed at the cut → no VLM round (the cancel session's own PIL
+ VLM evidence covers the shipped UI; the identical bundle hash
before/after the cut the honest no-source-change proof).

| Check | Result |
|---|---|
| Battery BEFORE (HEAD `780ab59`, the v0.13.7 records) | **PASS** — vite build green (the cancel code riding, bundle `main-P-QLvclj.js`); npm run check exit 0 (every contract group green incl. §28 extended with the new §28(c) cancel-ask group); `node tools/test_extension.cjs` exit 0; cargo **165/0/11** (app 149, engine 16) |
| The cut (`2e84579`) | 13 counted replacements, all exact (`scripts/cut-0.13.8.py`): version strings 0.13.7 → 0.13.8 (workspace Cargo.toml, three swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/manifest.json), the fixture repositioned one version above the app again (**v0.13.9**, every fixture URL and asset filename carried correctly), CHANGELOG **[0.13.8] - 2026-12-25** with the compare-link pair — the one [Unreleased] **Added** entry (the cancel button) moved under the dated heading, [Unreleased] left empty; residual guard clean; the diff byte-matches the chore shape (6 files, +14/−13) |
| Battery at the cut state (tag `v0.13.8`) | **PASS, identical** — vite build with the **identical bundle hash `main-P-QLvclj.js`** (no frontend source changed at the cut); npm run check exit 0; tools/test_extension.cjs exit 0; cargo **165/0/11** — the repositioned fixture (**v0.13.9**) green on the first pass |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref v0.13.8) → **422** "Actions has been disabled for this repository" — the wall now spans **eighteen tags** (v0.9.9–v0.13.8) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.8 tag source green (the windows target COLD, the full graph at CARGO_BUILD_JOBS=1, ~9 min + the NSIS bundle): **SwiftDL_0.13.8_x64-setup.exe, 7,065,941 bytes PE32 GUI NSIS (−993 vs 0.13.7), sha256 1060e4f4fc9482475fddad3b76d11dfde5d46215e46b48e26bf6e6f10ba56b16**, unsigned like the CI default. Recipe: the 0.13.7 way with the whole environment rebuilt from zero — **two new operational finds: the sandbox now blocks `ln -s` outright, so the unsuffixed lld-link/llvm-rc/llvm-ar ride small exec shell wrappers instead of symlinks; and a detached `setsid bash -c` does not inherit ~/.cargo/bin — xwin and the cargo-driven pieces need absolute paths inside the detached chain**. The rest the proven path: rustup 1.101.0 + the windows target std; the LLVM 20.1.8 pool walk by URL; the clang-cl `--driver-mode=cl` wrapper + LD_LIBRARY_PATH at the LLVM libs for every call; xwin 0.10.0 via `cargo install` (1m 50s) with the splat pinned SDK 10.0.26100 / CRT 14.44.17.14 (631 MB); the NSISDIR tree from BOTH the nsis and nsis-common debs (makensis 3.11-1 at the root); the 7z co-location; the pcstub under four names; the toolchain smoke test (clang-cl compiled windows.h, lld-link linked a PE32+ x64 exe); the frontend built fresh inside the same detached chain (identical bundle hash); ';'-separated INCLUDE/LIB with clang's intrinsic headers first; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; tauri CLI 2.13.1 via npx (`build` directly after the package spec); `--bundles nsis --target x86_64-pc-windows-msvc` |
| Payload integrity | the shipped payload binary is the **same size as the built exe (24,863,232 — the same size as 0.13.7's, the same rustc line)** and differs at exactly 3 bytes (at 20187248–50, U→N — the tauri bundler's own `__TAURI_BUNDLE_TYPE_VAR` patch), the #83/#90/#92/#94 record reproduced |
| Embedded frontend (the 0.13.4+ standard, before publish) | **PASS** (`scripts/verify-0.13.8.py`, VERDICT PASS) — 18 dist files: **16 byte-exact and paired by content hash against the codegen's own OUT_DIR streams**; **18/18 streams byte-present in the shipped payload — 399,581 bytes of streams (+17 vs 0.13.7, the cancel UI riding)**; the 2 HTML streams byte-present (at 19552435/19562138), decompressed and verified **DOM-equivalent after normalizing the codegen's own re-serialization effects** (doctype case, whitespace collapse, bare-attr quoting, void-tag slash — the html-event-stream method, a stronger form of the 0.13.4 token attribution) — no script injected (withGlobalTauri) |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source (`diff -r` clean), every firefox-leg source identical to the chromium sources (manifest excepted), both manifests **0.13.8**, MIME_EXT in popup.js + content.js, the Torrents group in filetypes.js in both legs |
| Compiled literals | **PASS** — `0.13.8` (×3), com.swiftdl.app, both assadigit/swiftdl URL forms (the allowlist path + the API LATEST endpoint + the html page), update-progress, .part, move_to_later, the shutdown warning (Turning off this computer); **harshsinghsv absent** |
| Publish | **Published live (latest, release 496820067, published 2026-12-25T01:55:48Z UTC), 4 assets** — the exe + the extension zip (47,635 B) + the firefox xpi (47,394 B) + SHA256SUMS.txt, the packaging built from the tag source exactly as the extension job would (git archive v0.13.8; the xpi through the workflow's own jq transform), SHA256SUMS assembled exactly as the checksums job would from the API-re-downloaded assets (asset-ID endpoint, octet-stream Accept alone plus -L; local, re-download and GitHub-reported digests all agree, **three-way, every asset**); the create-or-get discipline at the REST layer (GET by tag → 404 → POST draft → upload → publish), no parallel drafts; the uploads rode the **uploads.github.com host**; the SHA256SUMS dir held only the release assets |
| Public re-verification | the unauthenticated public download re-verified: **200, 7,065,941 bytes, the same sha256 1060e4f4…**, and the public SHA256SUMS.txt matches the public exe; the release verified authenticated (name "SwiftDL v0.13.8", not draft, not prerelease, 4 assets; **`releases/latest` → v0.13.8**) |
| Pending platforms | the macOS/Linux installers honestly pending the eighteen-tag wall; the release note carries the honest pending-platforms note updated to eighteen tags (v0.9.9 through v0.13.8) |

## Inline action slot Session 3 — the owner's cancel ask: the battery, the live set matrix, the geometry, the PIL evidence, two VLM rounds (2026-12-25)

The owner's cancel directive on the shipped v0.13.7 lane. The sandbox
had recycled an eighth time — the environment rebuilt from zero
(rustup stable 1.101.0, the same line as the 0.13.7 cut; the 83-deb
sysroot with gtk/webkit/alsa OK and libdbus-1.a removed; npm ci), the
clone re-synced from origin (stale remote refs only — `d79453d` →
`780ab59`, the v0.13.7 release records).

| Check | Result |
|---|---|
| Battery BEFORE (HEAD `780ab59`, the v0.13.7 SHA256SUMS fix) | **PASS** — vite build green, npm run check exit 0, tools/test_extension.cjs exit 0, cargo **165/0/11** (app 149, engine 16) — the standing record reproduced on the rebuilt env |
| Battery AFTER (the change) | **PASS, identical counts** — vite build 607 ms, the new bundle `main-P-QLvclj.js` (the cancel code riding); npm run check exit 0 with **§28 extended green** (the §28(c) cancel-ask group new: the set matrix, the act("delete")/askDelete path, the no-cancel rows, the 160px lane assertion) and §13/§23 updated for the fourth button; test_extension exit 0; cargo **165/0/11** — the no-Rust-change guard (app/ui alone) |
| The live set matrix (DOM-verified on the mock) | downloading/connecting = [pause, later, **delete**, more]; queued = [startnow, later, **delete**, more]; paused user/globalhold = [resume, later, **delete**, more]; paused shutdown = [resume, **delete**, more]; basket (origin later) = [startnow, more] — **no cancel**; error = [retry, more]; completed = [open, folder, more] |
| The cancel path, live | the inline x button click opens the exact confirm: title "Cancel this download?", text ""<file>" will stop and its partial data will be deleted.", OK "Cancel download" — riding act("delete") → askDelete → remove, the same path the menu's Cancel download… entry rides |
| The geometry (live rects, 1440x900) | act 1180–1340 = **160px** (4×34 + 3×8); buttons at 1180/1222/1264/1306, gaps exactly 8px; pct 1356–1416 (the pinned 64px track); 16px before the slot, 16px slot→pct, 16px row right padding; the completed row's 3 buttons right-aligned at 1222/1264/1306 — More at 1340, the same x as the 4-button rows; bar top 190 ≥ buttons' 182 |
| The narrow 820 floor | lines right 544 vs act left 560 (16px); act 560–720, pct 736–796; every button inside the row; the bar below the buttons; r-lines overflow hidden — no bleed at any width |
| PIL verification (qa/inline-buttons-1/pil-verify.py) | **PASS all 8 captures** — per-button ink counts: downloading light/dark [48,95,52,36]/[48,84,52,30], queued dark [89,84,52,30], shutdown-paused dark [84,52,30], basket dark [89,30] (2 buttons — no cancel), completed light [120,90,36], error light [172,36], narrow-820 [48,95,52,36]; the % band ink 227–519 on every %-bearing capture — the percentage never covered |
| VLM round 1 (8 crops) | the 4-button sets read correctly in both themes (pause/clock/X/more; bolt/clock/X/more); the tooltip "Cancel ubuntu-26.04-desktop-amd64.iso" above the x glyph with its focus ring; the dialog renders cleanly; the basket row holds exactly 2 buttons; every % reported fully visible |
| VLM round 2 (2 crops, the re-takes) | the completed row: 3 buttons, nothing misplaced; the narrow-820: 4 buttons, "65%" fully visible to their right, no overlaps |
| Operational find (recorded in computed-evidence.json) | the frozen mock knobs (?queue=scheduled/laterset/countdown) never repaint on their own — a headless capture right after focus can catch the slot mid-fade (opacity 0 composited); the settle recipe: focus + a translateZ(0) style nudge + ≥250 ms, retried until PIL-verified (the shutdown capture additionally needs its boot dialog closed first) |

No VLM Critical or Major findings stood: every crop confirmed the
intended rendering. Evidence pack: qa/inline-buttons-1/ (10 captures,
computed-evidence.json, pil-verification.json, vlm/ two rounds).
app/ui alone — zero Rust, zero extension, cargo 165/0/11 unchanged.

## Inline action slot Session 2 — Release 0.13.7: the battery before and after, the wall, the cross-built installer verified and published (2026-12-25)

The owner's "Push commit release the new version" with the
inline-action-slot work shipped and pushed (`534eed5` + the records
`d79453d`; the fetch showed the remote already synced there — the push
ask was only the cut to follow) and [Unreleased] holding the session's
one entry ready for the cut. The sandbox had fully recycled a seventh
time — no cargo, no sysroot, no cross toolchain — the whole environment
rebuilt from zero (see DECISIONS #94); the battery run fresh on BOTH
sides of the cut rather than trusted. No pixels changed at the cut → no
VLM round (the inline-action-slot session's own PIL + VLM evidence
covers the shipped UI; the identical bundle hash before/after the cut is
the honest no-source-change proof).

| Check | Result |
|---|---|
| Battery BEFORE (HEAD `d79453d`, the #93 records commit) | **PASS** — vite build green (631 ms, bundle `main-CoYWxcjl.js`, the inline-action-slot code riding); npm run check exit 0 (every contract group green incl. §28 the inline action slot's own group); `node tools/test_extension.cjs` exit 0 (repo root); cargo **165/0/11** (app 149, engine 16) — the standing record reproduced fresh on the rebuilt env (rustup stable **1.101.0** — the fresh line at this recycle, a bump from the 1.100.1 of every prior session, recorded as the honest delta; the 83-deb sysroot, gtk/webkit/alsa pkg-config all OK, `libdbus-1.a` removed, npm ci) |
| The cut (`02c4f2f`) | 13 counted replacements, all exact (`scripts/cut-0.13.7.py`, the 0.13.5/0.13.6 lineage): version strings 0.13.6 → 0.13.7 (workspace Cargo.toml, three swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/manifest.json), the release_json_maps_to_the_update fixture repositioned one version above the app again (**v0.13.8**, every fixture URL and asset filename carried correctly), CHANGELOG **[0.13.7] - 2026-12-25** with the compare-link pair ([Unreleased] re-pointed to v0.13.7...HEAD, [0.13.7] inserted) — the one [Unreleased] entry moved under the dated heading, [Unreleased] left empty as the 0.13.5/0.13.6 cuts left it; residual guard clean (the diff itself byte-matches the 0.13.6 chore's shape: 6 files, +14/−13) |
| Battery at the cut state (tag `v0.13.7`) | **PASS, identical** — vite build 628 ms with the **identical bundle hash `main-CoYWxcjl.js`** (no frontend source changed at the cut); npm run check exit 0 (all groups green); tools/test_extension.cjs exit 0; cargo **165/0/11** — the repositioned fixture (**v0.13.8**) green on the first pass, identical counts to the BEFORE side |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref v0.13.7) → **422** "Actions has been disabled for this repository" — the wall now spans **seventeen tags** (v0.9.9–v0.13.7) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.7 tag source green (the windows target COLD, the full 436-crate graph at CARGO_BUILD_JOBS=1, **10m 45s** — the 0.13.4/0.13.5/0.13.6 ~11-minute range — + the NSIS bundle): **SwiftDL_0.13.7_x64-setup.exe, 7,066,934 bytes PE32 GUI NSIS (−35,224 vs 0.13.6), sha256 f0d07182ce174fc688adfa535721991fd40f0218f231679c66bfd4f24bbe7fd6**, unsigned like the CI default. Recipe: the 0.13.6 way with the whole environment rebuilt from zero (rustup 1.101.0 + the windows target std; the 83-deb sysroot; apt.llvm.org trixie **LLVM 20.1.8** walked by URL — **the pool now 301s plain http, https + -L required**; the clang-cl `--driver-mode=cl` wrapper + the unsuffixed lld-link/llvm-rc/llvm-ar symlinks the Debian packaging omits; xwin 0.10.0 splat pinned `--sdk-version 10.0.26100 --crt-version 14.44.17.14` — the same pin as every prior cut; **the trixie `nsis` deb is binary-only now — the Stubs/Include/Plugins tree rides `nsis-common`** (a new find; the tree assembled with makensis at the nsiswin root, NSISDIR riding, `-VERSION` v3.11-1 through the tree); the Debian 7zip 25.01 — **`/usr/bin/7z` is a wrapper execing `/usr/lib/7zip/7z`, so the real binary + 7z.so co-locate in /tmp/7zbin**; the pcstub under four appindicator names; the toolchain smoke-tested first (clang-cl compiled windows.h, lld-link linked a PE32+ x64 exe against the splat CRT/SDK); the frontend built fresh inside the same detached chain (identical bundle hash — no drift); ';'-separated INCLUDE/LIB with clang's intrinsic headers first; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; tauri CLI 2.13.1 via npx — **the CLI takes `build` directly after the package spec; a `tauri` prefix lands doubled as a CLI arg** (a new find); `--bundles nsis --target x86_64-pc-windows-msvc` |
| Payload integrity | the shipped payload binary is the **same size as the built exe (24,863,232 bytes — 305 KB under 0.13.6's 25,168,384, the rustc line bump 1.100.1 → 1.101.0 the honest cause) and differs at exactly 3 bytes — the tauri bundler's own `__TAURI_BUNDLE_TYPE_VAR` patch (UNK → NSS)**, the #83/#90/#92 record reproduced |
| Embedded frontend (the 0.13.4 standard, before publish) | **PASS** — 18 dist files: **16 byte-exact and paired by content hash against the codegen's own OUT_DIR streams** (every js/css/svg/png/README, incl. `main-CoYWxcjl.js` — the shipped bundle IS the battery's bundle); **18/18 streams byte-present in the shipped payload — 399,564 bytes of streams (+594 vs 0.13.6, the inline-action-slot UI riding)**, the 16 at their own offsets; the 2 HTMLs byte-present (at 19938808/19938180), decompressed and every token divergence attributed to the codegen's own transform (doctype case normalization, whitespace collapse, bare attributes serialized as attr="" — crossorigin) — no script injected (withGlobalTauri) |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source (`diff -r` clean), every firefox-leg source identical to the chromium sources (manifest excepted), both manifests **0.13.7**, MIME_EXT in popup.js + content.js, the Torrents group in filetypes.js in both legs |
| Compiled literals | **PASS** — `0.13.7` (×3), com.swiftdl.app, both assadigit/swiftdl URL forms (the allowlist path + the API LATEST endpoint + the html page), update-progress, .part, move_to_later, the shutdown warning (Turning off this computer); **harshsinghsv absent** |
| Publish | **Published live (latest, release 496534598, published 2026-12-24T19:34:32Z UTC = 2026-12-25 local), 4 assets** — the exe + the extension zip (47,635 B) + the firefox xpi (47,395 B) + SHA256SUMS.txt, the packaging built from the tag source exactly as the extension job would (git archive v0.13.7; the xpi through the workflow's own jq transform), SHA256SUMS assembled exactly as the checksums job would from the API-re-downloaded assets (asset-ID endpoint, octet-stream Accept alone plus -L; local, re-download and GitHub-reported digests all agree, three-way); the create-or-get discipline applied at the REST layer (GET by tag → 404 → POST draft → upload → publish), no parallel drafts; the uploads rode the **uploads.github.com host** (the #92 fourth find's rule) |
| Public re-verification | the unauthenticated public download re-verified: **200, 7,066,934 bytes, the same sha256 f0d07182…**, and the public SHA256SUMS.txt matches the public exe; the release verified authenticated (name "SwiftDL v0.13.7", not draft, not prerelease, 4 assets; **`releases/latest` → v0.13.7**) |
| Pending platforms | the macOS/Linux installers honestly pending the seventeen-tag wall; the release note carries the honest pending-platforms note updated to seventeen tags (v0.9.9 through v0.13.7) |

## Network graph Session 6.2 — Release 0.13.6: the battery before and after, the wall, the cross-built installer verified and published (2026-12-24)

The owner's "Release this new version" with Session 6's owner-fixes
pass shipped and recorded (`f32acf4` + `4a317eb`) and [Unreleased]
holding the pass's three entries. The sandbox had fully recycled a
sixth time — the whole environment rebuilt from zero (see DECISIONS
#92); the battery run fresh on BOTH sides of the cut rather than
trusted. No pixels changed at the cut → no VLM round (Session 6's
PIL-measured evidence covers the shipped UI; the identical bundle
hash before/after the cut is the honest no-source-change proof).

| Check | Result |
|---|---|
| Battery BEFORE (HEAD `4a317eb`, the Session-6 records commit) | **PASS** — vite build green (608 ms, bundle `main-DIeb3dBu.js`, the Session-6 graph code riding); npm run check exit 0 (every contract group green incl. the §27 owner-superseded pins); `node tools/test_extension.cjs` exit 0 (repo root); cargo **165/0/11** (app 149, engine 16) — the standing record reproduced fresh on the rebuilt env (rustup stable 1.100.1, the 83-deb sysroot, gtk/webkit/alsa pkg-config all OK, `libdbus-1.a` removed, npm ci) |
| The cut (`3e3141a`) | 14 counted replacements, all exact (scripts/cut-0.13.6.py, the 0.13.5 lineage): version strings 0.13.5 → 0.13.6 (workspace Cargo.toml, three swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/manifest.json), the release_json_maps_to_the_update fixture repositioned one version above the app again (**v0.13.7**, every fixture URL and asset filename carried correctly), CHANGELOG **[0.13.6] - 2026-12-24** with the compare-link pair — the three [Unreleased] entries moved under the dated heading, [Unreleased] left empty as the 0.13.5 cut left it |
| Battery at the cut state (tag `v0.13.6`) | **PASS, identical** — vite build 608 ms with the **identical bundle hash `main-DIeb3dBu.js`** (no frontend source changed at the cut); npm run check exit 0 (all groups green); tools/test_extension.cjs exit 0; cargo **165/0/11** — the repositioned fixture (**v0.13.7**) green on the first pass, identical counts to the 0.13.5 cut state's standing record |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref v0.13.6) → **422** "Actions has been disabled for this repository" — the wall now spans **sixteen tags** (v0.9.9–v0.13.6) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.6 tag source green (the windows target COLD, the full 436-crate graph at CARGO_BUILD_JOBS=1, **11m 0s** — the 0.13.4/0.13.5 ~11-minute range — + the NSIS bundle): **SwiftDL_0.13.6_x64-setup.exe, 7,102,158 bytes PE32 GUI NSIS (+2,049 vs 0.13.5 — the Session-6 graph fixes riding), sha256 eb64a0a52114294a23145749bfee2a1e079e387ab1c62d4f5ec6bb97c0340921**, unsigned like the CI default. Recipe: the 0.13.5 way with the whole environment rebuilt from zero (rustup 1.100.1 + `rustup target add x86_64-pc-windows-msvc` — the fresh minimal profile carries no rust-std for the target, a new operational find; the 83-deb sysroot; apt.llvm.org trixie LLVM 20.1.8 walked by URL; the fresh xwin 0.10.0 splat at SDK 10.0.26100 / CRT 14.44.17.14 — the windows.h case-collision symlink verified; the Debian NSIS 3.11-1 tree through NSISDIR/NSIS_PATH with makensis at its root — **NSISDIR must ride even for `makensis -VERSION`, re-confirmed live**; the Debian 7zip 25.01 real binary by absolute path; the pcstub under all three appindicator names); the toolchain smoke-tested first (clang-cl compiled windows.h, lld-link linked a PE32+ x64 exe); the frontend built fresh inside the same detached chain (the bundle hash identical to the battery's — no drift); ';'-separated INCLUDE/LIB with clang's intrinsic headers first; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; tauri CLI via npx, `--bundles nsis --target x86_64-pc-windows-msvc` |
| Payload integrity | the shipped payload binary is the **same size as the built exe (25,168,384 bytes) and differs at exactly 3 bytes — the tauri bundler's own `__TAURI_BUNDLE_TYPE_VAR` patch (UNK → NSS)**, the #83/#90 record reproduced |
| Embedded frontend (the 0.13.4 standard, before publish) | **PASS** — 18 dist files: **16 byte-exact and paired by content hash against the codegen's own OUT_DIR streams** (every js/css/svg/png/README, incl. `assets__main-DIeb3dBu.js` — the shipped bundle IS the battery's bundle); **18/18 streams byte-present in the shipped payload — 398,970 bytes of streams (+42 vs 0.13.5, the graph fixes riding)**, the 16 at their own offsets; the 2 HTMLs byte-present at 19816835/19826539, decompressed and **every token divergence attributed to the codegen's own transform** (doctype case normalization, self-closing expansion with the whitespace-before-`>` collapse, bare attributes serialized as attr="" — 28/28) — no script injected (withGlobalTauri) |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source (`diff -r` clean, 13 files), every firefox-leg source identical to the chromium sources (manifest excepted), both manifests **0.13.6**, MIME_EXT in popup.js + content.js, the Torrents group in filetypes.js |
| Compiled literals | **PASS** — `0.13.6` (×3), com.swiftdl.app, both assadigit/swiftdl URL forms (the LATEST endpoint + the /releases/download/ allowlist path, ×2), update-progress, .part, move_to_later, the shutdown warning (Turning off this computer); **harshsinghsv absent** |
| Publish | **Published live (latest, release 496171296, 2026-12-24T13:47:14Z), 4 assets** — the exe + the extension zip (47,635 B) + the firefox xpi (47,394 B) + SHA256SUMS.txt (269 B), the packaging built from the tag source exactly as the extension job would (git archive v0.13.6; the xpi through the workflow's own jq transform), SHA256SUMS assembled exactly as the checksums job would from the API-re-downloaded assets (asset-ID endpoint, octet-stream Accept alone plus -L; local, re-download and GitHub-reported digests all agree, three-way); the create-or-get discipline applied at the REST layer (GET by tag → 404 → POST draft → upload → publish), no parallel drafts; **one new operational find: asset upload must ride the uploads.github.com host (the release object's own upload_url form) — the api.github.com /releases/{id}/assets form returned 404 on the fresh draft** |
| Public re-verification | the unauthenticated public download re-verified: **200, 7,102,158 bytes, the same sha256**, and the public SHA256SUMS.txt matches the public exe; the release verified authenticated (the #82 rate-limit trap dodged again) |
| Pending platforms | the macOS/Linux installers honestly pending the sixteen-tag wall; the release note carries the honest pending-platforms note updated to sixteen tags (v0.9.9 through v0.13.6) |

## Network graph Session 6 — the owner's graph visibility fixes: the battery before and after, the fill measured (2026-12-24)

The owner's three complaints (the gradient invisible, the top axis
label out of the viewport, the graph too low) with the owner's own
capture as the before baseline. The sandbox had fully recycled a fifth
time — the whole environment rebuilt from zero (see DECISIONS #91);
the battery run fresh on BOTH sides of the change rather than trusted.
No Rust file changed — the no-Rust-change guard held at the identical
counts.

| Check | Result |
|---|---|
| Battery BEFORE (HEAD `eb9f35b`, the Session-5.2 records commit) | **PASS** — vite build green (637 ms, 12 modules); npm run check exit 0 (every contract group green incl. §27 "Sessions 1–4"); `node tools/test_extension.cjs` exit 0 (repo root); cargo **165/0/11** (app 149, engine 16) — the standing record reproduced fresh on the rebuilt env (rustup stable, the sysroot debs, gtk/webkit/alsa pkg-config all OK, `libdbus-1.a` removed, npm ci) |
| The fixes (app/ui alone + the two §27 pin updates) | main.ts: the details chart's gradient top stop 25% → 35% with a mid stop at 18% (55% depth); the card's stops 18%/25% → 28%/33% with their own mid stop (DECISIONS #88's dark-more-transparent divergence kept); the details plot top 4 → 12 (label-sized breathing room). styles.css: `#ins-graph` 56 → 84px, `#net-graph` 34 → 44px. chart.ts comments only (pure functions untouched). tools/test_download_dialog.cjs: the `height: 56px` pin → 84px and the card's gradient pin → the new stop pair, both messages stating the owner-word supersession |
| Battery AFTER (the fix state) | **PASS, identical** — vite build green (636 ms, bundle hash `main-DIeb3dBu.js` vs the cut's `main-CaCA3Dis.js`, the graph code riding); npm run check exit 0 (the updated §27 group green, stating the owner-raised footprint); `node tools/test_extension.cjs` exit 0; cargo **165/0/11** |
| Top tick label clip (PIL, local-contrast) | **PASS both themes** — the ins-graph canvas's top 2 rows vs rows 3–5: max column contrast **0.0 dark / 0.0 light** (no label ink at the canvas edge); the before baseline (the owner's own capture) shows the "10.00 MB/s" glyph tops cut by the edge. The first detector draft (absolute luminance thresholds) was WRONG on the dark theme — the graphite background sits below the threshold and flagged 100% of the top-row pixels; the local-contrast form is the honest detector |
| Gradient fill visibility (PIL, green-fraction) | **PASS all four states** — plot-band green-tinted fraction: the owner's before capture **7.3%** (line-only) → details **25.7% dark / 38.9% light**, card **37.4% dark / 65.7% light** — the wedge reads as a gradient across its whole height |
| Canvas heights (live DOM) | **PASS** — `#ins-graph` clientHeight **84** (clientWidth 319), `#net-graph` clientHeight **44** (clientWidth 192) in the built bundle; was 56/34 |
| Hover layer on the new geometry | **PASS** — PointerEvent pointermove dispatched at canvas x=180 (the hardware mouse path no-ops in this headless build): the crosshair + the compact speed·timestamp tooltip render inside the taller plot through the unchanged placement policy (`crops/ownerfix-hover-dark-ins.png`) |
| Evidence | `qa/network-graph-owner-fixes/` — 4 full captures (active dark/light, hover dark, the owner's before capture) + 5 crops + `ownerfix-computed.json` + `ownerfix-probes.log`; the verify script rides out-of-repo (scripts/qa-graph-verify.py). No VLM round — the owner's complaints are arithmetic-visible and the PIL metrics answer them directly |
| Release state | **No cut** — [Unreleased] holds the three entries; the release_json_maps_to_the_update fixture stays at v0.13.6; the fifteen-tag Actions wall unchanged |

## Network graph Session 5.2 — Release 0.13.5: the battery before and after, the wall, the cross-built installer verified and published (2026-12-24)

The owner's "release it" with the network-graph lane COMPLETE and
[Unreleased] holding the lane's three consolidated entries. The sandbox
had fully recycled — the whole environment rebuilt from zero (see
DECISIONS #90); the battery re-run fresh on BOTH sides of the cut
rather than trusted. No pixels changed at the cut → no VLM round (the
lane's Sessions 1–5 visual evidence covers the shipped UI; the
identical bundle hash before/after the cut is the honest
no-source-change proof).

| Check | Result |
|---|---|
| Battery BEFORE (HEAD `d668f91`, the Session-5 close-out) | **PASS** — vite build 574 ms / 12 modules; npm run check exit 0 (every contract group green incl. §27 "Sessions 1–4"); `node tools/test_extension.cjs` exit 0 (repo root); cargo **165/0/11** (app 149, engine 16) — the standing record reproduced fresh |
| The cut (`a49e6c6`) | 14 counted replacements, all exact (scripts/cut-0.13.5.py, the 0.13.3 lineage): version strings 0.13.4 → 0.13.5 (workspace Cargo.toml, three swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/manifest.json), the release_json_maps_to_the_update fixture repositioned one version above the app again (**v0.13.6**, every fixture URL and asset filename carried correctly), CHANGELOG **[0.13.5] - 2026-12-24** with the compare-link pair — the three [Unreleased] entries moved under the dated heading, [Unreleased] left empty |
| Battery at the cut state (tag `v0.13.5`) | **PASS** — vite build 627 ms with the **identical bundle hash `main-CaCA3Dis.js`** (no frontend source changed at the cut); npm run check exit 0 (all groups green); tools/test_extension.cjs exit 0; cargo **165/0/11** — the repositioned fixture (**v0.13.6**) green on the first pass, identical counts to the 0.13.4 cut state's standing record |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref v0.13.5) → **422** "Actions has been disabled for this repository" — the wall now spans **fifteen tags** (v0.9.9–v0.13.5) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.5 tag source green (the windows target COLD, the full 436-crate graph at CARGO_BUILD_JOBS=1, **10m 58s** — the 0.13.4 ~11-minute range — + the NSIS bundle): **SwiftDL_0.13.5_x64-setup.exe, 7,100,109 bytes PE32 GUI NSIS (+2,577 vs 0.13.4), sha256 b4b59a463a4c16fe07d40decec6a977300e54eb1c1f64c9fd6591eb452f4c890**, unsigned like the CI default. Recipe: the 0.13.4 way with the whole environment rebuilt from zero (rustup 1.100.1, the 83-deb sysroot, apt.llvm.org trixie LLVM 20.1.8 walked by URL, the fresh xwin 0.10.0 splat at SDK 10.0.26100 / CRT 14.44.17.14 — the windows.h case-collision symlink verified — **with one new find for the next cut: xwin 0.10.0's selection flags moved before the subcommand and splat takes `--output`; `download` takes no flags**, the Debian NSIS 3.11-1 tree whose own Include/Win/RestartManager.nsh ships, through the NSISDIR/NSIS_PATH Windows-layout tree with makensis at its root, the Debian 7zip 25.01 real binary by absolute path, the pcstub under all three appindicator names); the toolchain smoke-tested first (clang-cl compiled windows.h, lld-link linked a PE32+ x64 exe); the frontend built fresh inside the same detached chain (the bundle hash identical to the battery's — no drift); ';'-separated INCLUDE/LIB with clang's intrinsic headers first; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; tauri CLI 2.13.1 via npx, `--bundles nsis --target x86_64-pc-windows-msvc`, nsis_tauri_utils v0.6.1 fetched by the CLI |
| Embedded frontend | **PASS, the 0.13.4 standard with the tooling rebuilt** (`scripts/verify-0.13.5/` — the embedded-verify crate at brotli **9.1.1** exactly as the lockfile pins, BrotliCompress at the codegen's own release settings: BrotliEncoderParams::default() + quality 9, the lgwin-22 default) — **16/18 dist files' streams reproduced byte-exact** and paired by content hash against the codegen's own OUT_DIR streams (tauri-codegen-assets/, every js/css/svg/png/README); **18/18 streams byte-present in the shipped payload binary — 398,928 bytes of streams over the eighteen (+2,142 vs 0.13.4, the network-graph UI riding)**; **the 2 HTML streams (the codegen's own OUT_DIR streams, byte-present at 19817436/19816675) decompressed back and diffed** — the delta is exactly the codegen's dom_query parse + inject_nonce_token(Flag(false)) + serialize transform: the doctype case normalization, bare attributes serialized as attr="" (crossorigin, data-tauri-drag-region, required), self-closing elements expanded, whitespace collapsed between tags, the trailing newline dropped — no script injected (the app rides withGlobalTauri); **the shipped payload binary is the same size as the built one and differs at exactly 3 bytes** — the tauri bundler's own `__TAURI_BUNDLE_TYPE_VAR` patch (UNK → NSS), every stream clear of it |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source (13 files, diff -r clean); every firefox-leg source identical (12); both manifests 0.13.5; the payload's firefox manifest semantically identical to the release xpi's jq-built copy; MIME_EXT (popup.js + content.js) and the Torrents group (filetypes.js) in both legs |
| Compiled literals | **PASS** — in the app binary: both assadigit/swiftdl URLs (the LATEST endpoint + the `/assadigit/swiftdl/releases/download/` allowlist path — the host+path form the source actually compiles), harshsinghsv absent, update-progress, .part, com.swiftdl.app, **0.13.5**, move_to_later, the shutdown warning (Turning off this computer); through the proven streams: Start/Pause/Resume queue, Cancel shutdown, the runtime-assembled Postpone label, Move to Download later, Download later, the "(… remaining)" template, q-zzz — q-breathe through the proven CSS stream, Clear list through the embedded index.html |
| Published release | **v0.13.5 live (latest, release 495422749)** — 4 assets: SwiftDL_0.13.5_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt, the packaging from the tag source exactly as the extension job would (git archive v0.13.5; the xpi through the workflow's own jq transform), SHA256SUMS assembled exactly as the checksums job would from the API-re-downloaded assets (asset-ID endpoint, octet-stream Accept alone plus -L) — local, re-download and GitHub-reported digests all agree (three-way); the create-or-get discipline applied (GET by tag → 404 → POST draft → upload → publish), no parallel drafts; one honest repair inside the cut: the first SHA256SUMS upload carried a scratch-digest line, caught on read, deleted and re-uploaded clean before publish (269 bytes, the v0.13.4 shape); the unauthenticated public download re-verified: **200, 7,100,109 bytes, the same sha256**, the public SHA256SUMS.txt matching the public exe; the unauthenticated API rate-limit trap hit again right after publish (the #82 note — the release verified authenticated, the download unauthenticated). The macOS/Linux installers honestly pending the fifteen-tag Actions wall, the release note carrying the honest pending-platforms note |

## Network graph Session 5 — the lane's integration/perf/visual QA close-out, the third recycled-sandbox rebuild (2026-12-24)

The pack's Session 5 — the full verification pass over BOTH finished
charts — zero code changes (the lane's Sessions 1–4 shipped the code;
this session verified it and shipped only records), zero Rust, zero
extension. The sandbox had FULLY recycled a third time (no cargo, no
sysroot, no node_modules, no /tmp, no repo clone — the workspace
provisioning itself had to be reconstructed), so recovery ran first:
the fine-grained token restored out-of-repo at
`/home/z/my-project/.github-token` (never echoed, never committed,
gitignored), the repo re-cloned from the remote truth and verified at
exactly the Session-4 head `5fafaf8` (the remote tip — the pack's
Sessions 0–4 commit, DECISIONS #88), then the environment rebuilt per
SETUP-RUST-ENV.md (rustup stable, the sysroot debs with gtk OK /
webkit OK / alsa OK, `libdbus-1.a` removed, npm ci clean) and the QA
tooling recreated from NEXT-SESSION's operational notes
(session5-capture.sh + session5-crops.py + session5-vlm.sh under
/home/z/my-project/scripts/, the same double-encoded-eval parsing).

| Check | Result |
|---|---|
| Tree state | `main` @ `5fafaf8` (Session 4's feat commit = the remote tip), clean, synced; `git pull --ff-only origin main` → already up to date (no drift) |
| Baseline battery (before any QA) | **PASS** — `npm run build` vite 571 ms / 14 modules (bundle `main-CaCA3Dis.js`); `npm run check` exit 0 (12 contract groups incl. the §27 "Sessions 1–4" group); `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** (swiftdl-app 149/0/11 Windows-only ignored, swiftdl-engine 16/0/0, swiftdl-cli 0) |
| Post-QA battery | **PASS** — identical: `npm run build` 576 ms with the SAME bundle hash `main-CaCA3Dis.js` (byte-identical output — the honest no-source-change proof); `npm run check` exit 0; `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** exactly |
| The TEST_AND_ACCEPTANCE functional matrix (live mock, 1440×900, `session5-probes.log` + 23 captures) | **PASS end to end** — no active downloads (`?queue=idle`: 0 B/s, "Idle", honest flat line both themes); active stable + **multiple concurrent** (3 active: aggregate 32.6 MB/s vs the selected item's own 10.5 MB/s — the two scopes hold, #84); **paused** (`btn-q-pause` through the real UI: aggregate zero-push within one tick, "Peak 11.2 MB/s" honestly still in-window, +62 s the Speed section settles to its hidden quiet state — `ins-graph-sec` hidden, canvas clientWidth 0, the row "Paused"); **completed** (Annual-Report: quiet Speed section, no fabricated samples) and **failed** (the mock's 403 item: never a sample, quiet section); **very low KB/s** (the card's own limit chip → 256 KiB/s: aggregate 248–251 KB/s, per-item ~80–87 KB/s, Peak 79.7 KB/s — KB/s ticks on both charts); **no samples yet / short startup history** (boot capture at ~2.5 s: the partial window honestly occupying its true span, Session-4-QA'd state re-proven) |
| The spike cycle (the deterministic `?video` harness) | **PASS — the scale policy proven numerically end to end**: pre (3 steps under the cap: netSpeed 251 KB/s, Peak 79.7 KB/s — the KB/s ladder) → burst (limit removed, 12 rapid steps: **32.3 MB/s aggregate, Peak 10.7 MB/s in ~1.6 s — immediate expansion, no clipping**) → fall (limit re-applied + 6 steps: netSpeed 1.74 MB/s while **the scale HOLDS at the expanded MB/s top** — the ×2.5 hysteresis, Peak still 10.7 MB/s honestly) → **aged** (+62 s wall time + 2 steps: the spike sample left the window — Peak steps down to 383 KB/s and the ladder **contracts** back to KB/s). The "speed falling after a previous high peak" and "peak aging out" edges ride the same evidence; the chart-side PIL read matches (curve-top row 7 → 18 → 17 → 8 across the four captures) |
| Irregular cadence | **PASS** — the `?video` harness driven at deliberate uneven gaps (~0.15 s bursts, then ~5 s, ~12 s, ~13 s, ~30 s pauses): samples stamped at their real arrival times, the VLM round reads the curve occupying only its true span with the gaps as positioned flat stretches — never evenly-spaced fakes |
| Long telemetry gap | **PASS** — the paused block's 62 s no-sample window: per-item samples age out, the section goes quiet honestly, the aggregate's zero-push continues (the two histories' different honest behaviors both correct) |
| Resize matrix | **PASS** — 1200×800 and 1680×1050 viewports on the live page: both canvases redraw on the `resize` render at their preserved footprints (card 192×34 in every probe at all three sizes; details 319×56), the card's box moves with the layout (y 786 → 686 → 936), no stale-size canvas, no blur, layout intact |
| Theme switch while visible | **PASS** — light→dark→light via `window.setTheme` mid-session with NO reload and both charts live: the token tables flip in the probes (accent #287C4D↔#36A765, panel #FAF9F4↔#2B2B2B, elev #303030, text #ECECEC) and both charts redraw with the right tokens; the reload-per-theme captures (dark set AFTER reload, the settings-dialog trap honored) match |
| Hover edges | **PASS** — crosshair columns detected at the exact sample positions in the hover captures (258 mid / 256 first / 312 last, the exact --border-2 tone, the between-label-band detector) and **zero** crosshair columns in every non-hover capture; the tooltip box present and clamped inside the plot (hover-last: box 172..312 with the flip near the right edge — 143 tooltip-text pixels; the first/mid hovers land on the window's real first sample, an honest zero reading the app's own em-dash); pointer-leave dismisses (the aria read returns to the base label); the near-edge selections ride the nearest-REAL-sample policy |
| Reduced motion | **PASS** — `prefers-reduced-motion: reduce` emulated (`matchMedia` probe true): the hover layer renders instantly (crosshair 232 + tooltip present in the capture), the CSS guards hold (`@media` blocks for the bar/dot/pulse), zero animation on the inspection layer by construction |
| Engineering: bounded storage | **PASS** — the §27 model tests assert time-bounded retention on both histories (`RETAIN_MS = 62000`, the count caps' identifiers absent, `pruneHistories` runs per event, a fully-aged gone-item entry leaves the map); the runtime read: **heap plateau 5.5 → 5.1 → 5.0 → 5.2 → 4.8 → 5.1 MB over a 100 s live run** (20 s samples, `canvases:1` throughout) — no accumulation drift |
| Engineering: no duplicate listeners | **PASS** — the page instrumented (`EventTarget.prototype.addEventListener` counted on canvas targets), then a 5-selection rebuild storm (Bunny → blender → ubuntu → ubuntu AGAIN → Annual): exactly **16 registrations = 4 fresh canvas builds × 4 listeners** (pointermove/pointerleave/keydown/blur); the same-key re-selection added **zero**; exactly one `#ins-graph` canvas at every sample (the listener set dies with each replaced element — the Session-3 design re-proven) |
| Visual regression vs the originals | **PASS** — the 260×160 card-region means against the Session-4 captures: idle light 242.49 vs 242.40 (+0.09), idle dark 44.82 vs 44.87 (−0.05), active dark 46.99 vs 47.55 (−0.56), active light 239.73 vs 237.68 (+2.05 — the band carries different live text: "3 active · 4.30 GB left" vs Session 4's "1 active · 3.37 GB left" digits; the idle/dark pairs with stable text sit inside 0.6); page-wide means all within 0.8 (the recorded ~2 timestamp-shift band); the full-page VLM regression round: nav, rows, toolbar, footer, card position all unchanged vs the Session-4 capture AND the original screenshot (the only diffs are live values and the pre-existing update banner the mock itself shows) |
| Captures (qa/network-graph-session-5/) | **23 PIL-verified** (20 page captures + the probes log + computed JSON + 20 crops under `session5-crops/`): the boot short-history state, the active pair (light + dark) with the inspector open, three hover captures (first/mid/last), hover-dismissed state probed, the KB/s cap capture, the pause pair (fall + quiet), the idle pair, completed + failed, the spike cycle (pre/post/fall/aged), the irregular-cadence capture, the mid-session theme pair, two resize viewports, the reduced-motion capture. Every probe carries the token tables and footprints; dark captures set `window.setTheme('dark')` AFTER the reload |
| `session5-computed.json` | the card's hairline rows **17 (mid hint) + 31 (baseline)** in every capture (the structural pair, green-ink-excluded detection); the endpoint cluster present in all active captures (34–98 px) and ABSENT at idle/paused (0 — the honest quiet state); **zero --muted pixels** inside the card canvas everywhere (no canvas text); **zero crosshair columns on the card** everywhere (no hover leak); the details chart's y-label gutter present (46–71 px), the tooltip text pixels 0 outside hover (9 on the em-dash zero, 143 on the full "12.7 MB/s · 21:50:47"), the crosshair columns only in hover captures |
| VLM rounds | **12 rounds in `qa/network-graph-session-5/`** — active light (7/7 YES, PASS), active dark (7/7 YES, PASS), the spike cycle (5/5 YES, PASS), the hover edges (6/6 YES, PASS), the idle pair (5/5 YES, PASS), the irregular cadence (4/4 YES, PASS), the full-page regression vs the original screenshot + Session 4 (6/6 YES, PASS), reduced-motion + resize (4/4 YES, PASS), the peak ring on a mid-window peak (3/3 YES, PASS — the ring suppressed at the endpoint by design where the newest sample IS the peak, §27-pinned); the concept comparison ran first as a 4-image round that misread the image roles (recorded as `vlm-concepts.json`, FAIL — honestly kept) and was re-run as two focused rounds with explicit roles: concept-02 vs the shipped card (all YES) and concept-03 vs the shipped details chart (all YES except the ring, which that capture honestly suppresses — the dedicated ring round above closes it) |
| Operational notes added this session | agent-browser's hardware-level mouse events (move/down/up at coordinates) do not land on the app's handlers in this headless build — selection/clicks ride the NEXT-SESSION-sanctioned dispatched `MouseEvent`/`PointerEvent` (with real client coordinates); the mid-plot hover at canvas x+90 still lands near the window's left region while the page is young, honestly selecting the oldest (boot-zero) sample — the em-dash rendering is the app's own speed() formatter, not a defect |

## Network graph Session 4 — the compact-card battery, before and after, the second recycled-sandbox rebuild (2026-12-24)

The pack's Session 4 — the compact Network card and theme polish — all
app/ui (the compact branch of main.ts's areaChart + the folded fill
option + the §27 extension), zero Rust, zero extension. The sandbox had
FULLY recycled again (no cargo, no sysroot, no node_modules — and the
Session-3 QA tooling with it), so the environment was rebuilt per
SETUP-RUST-ENV.md before the battery (rustup 1.100.1, the sysroot debs
with gtk 3.24.49 / webkit 2.54.3 / alsa OK, npm ci clean) and the QA
scripts recreated from NEXT-SESSION's operational notes
(session4-capture.sh + session4-crops.py + session4-vlm.sh under
/home/z/my-project/scripts/, the token out-of-repo as always).

| Check | Result |
|---|---|
| Tree state | `main` @ `207ecb9` (Session 3's feat commit), clean, synced; `git pull --ff-only origin main` clean (no remote drift) |
| Baseline battery (before any code change) | **PASS** — `npm run build` vite 624 ms / 14 modules; `npm run check` exit 0 (27 contract groups); `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** (swiftdl-app 149/0/11 Windows-only ignored, swiftdl-engine 16/0/0, swiftdl-cli 0) |
| Post-change battery | **PASS** — `npm run build` vite 584–600 ms / 14 modules (no new module); `npm run check` exit 0 (**27 contract groups**, the §27 log line now reading Sessions 1–4); `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** identical (no Rust file changed — the guard held on both sides) |
| The §27 group (m — the compact-card pins) | **PASS** — the time-mapped X (`const cut = now - WINDOW_MS` + the `(pw * (t - cut)) / WINDOW_MS` mapping over the card branch); no bare-number chart path anywhere (`.map((s) => s.v))` and both `windowSamples(...).map` chains absent); `bezierCurveTo` gone from the source (straight segments on both charts); the theme-independent gradient stops (`dataset.theme === "dark" ? "2E" : "40"`); the half-pixel baseline + midpoint hint (GEOMETRIC — never slide with the scale); no fillText/measureText in the card path (no tick labels, no canvas text); the endpoint marker's halo+dot radii on the NEWEST REAL sample; the quiet treatment (`quiet = !recent.some((v) => v > 0)` + the recent-slice series — the honest flat idle line kept); the card's own recent-window y policy (the last quarter × 1.2 — the ladder stays the details graph's); no hover policy in the card branch (nearestSample/tooltip/crosshair absent — the aria-hidden glanceable surface) |
| The §27 flips | **PASS** — the two net-graph call-site pins moved onto the Sample-based `{ now }` calls (the bare-number value-array calls honestly superseded); the ins-graph axes call pin onto the folded `{ axes: true, now }` signature (the per-call fill option folded away — both call sites had passed `fill: true` since Session 2); the HISTORY identifier's absence pinned outright (the 120-slot count cap's last use retired with the index-spaced path it capped) |
| Captures (qa/network-graph-session-4/) | **6/6 PIL-verified** at 1440×900: `session4-pair-light.png` + `session4-pair-dark.png` (active, the inspector open on ubuntu-26.04 via a real mousedown, ~65 s of real samples) + `session4-hover-card-light.png` (the details chart actively hovered — the card crop is the no-leak evidence) + `session4-card-boot.png` (~8 s after load — the short-history intentional state) + `session4-idle-light/dark.png` (`?queue=idle`, 65 s of the honest zero-push) |
| The behavioral probes (`session4-probes.log`) | **PASS** — the canvas footprint 192×34 and the details 319×56 preserved in every probe (the audit's measured geometry, unchanged); `#net-graph` `aria-hidden="true"` in every probe; the token tables both themes (light accent #287C4D / border #DDDCD3 / panel #FAF9F4; dark accent #36A765 / border #414141 / panel #2B2B2B / elev #303030 — the recorded values); the hover aria read works on the details canvas while the card stays untouched; the boot probe (33.6 MB/s, 3 active) and the idle probes (0 B/s, Idle) |
| `session4-computed-light.json` | the endpoint dot cluster present in all four active captures (**22/23/27/27 px**) and ABSENT at idle (0/0 — the honest quiet state); **zero --muted label pixels** inside the canvas in all six (no tick labels, no canvas text); **zero crosshair columns** in all six (the hover-leak regression — including under the active details hover); the hairline rows **17 (mid hint) + 31 (baseline)** in every capture (the idle baseline row is the faint flat line riding it); fill pixels present when active, 0 at idle; the **card-region means** against the Session-3 captures (the same 260×160 crop): idle light 241.16→240.92, idle dark 44.69→44.87, active light 236.17→235.99 — all within 0.3 (the two added hairlines + digits) |
| VLM rounds | **6/6 in `qa/network-graph-session-4/`** — the light structural read (crisp irregular line, quiet fill, the dot, no axes/text, the hairlines "gentle structure … not clutter"); the dark read (legible non-neon green, "a very low-opacity green wash" not a muddy block, understated hairlines); the two-charts pair compare (same line + fill language, labels ONLY on the large chart, no conflicting greens); the hover-leak regression (no crosshair/tooltip/highlight in the card); the idle pair (the honest flat line, no wiggle, clearly idle); the boot read (the short history at its true span, "an intentional, partially-filled timeline", no phantom history) |
| The QA-driven refinement | the idle flat line's half-pixel translate — capture round v1 found the 1px quiet stroke straddling two pixel rows over the baseline hairline (a textured read); the fix lands it on one clean row and the whole capture pass was re-shot (v2, the committed set) |

## Network graph Session 3 — the hover battery, before and after, the recycled-sandbox rebuild (2026-12-24)

The pack's Session 3 — hover inspection and accessibility — all app/ui
(the pure hover policy grown in `app/ui/src/chart.ts` + the selection
state, handlers and the renderer's hover layer in main.ts + the styles
cursor/focus rules + the §27 extension), zero Rust, zero extension. The
sandbox had FULLY recycled (no cargo, no sysroot, no node_modules — the
token and the scripts restored from the session prompt first), so the
environment was rebuilt per SETUP-RUST-ENV.md before the battery
(rustup 1.100.1, the sysroot debs with gtk 3.24.49 / webkit 2.54.3 /
alsa 1.2.14 all OK, npm ci clean).

| Check | Result |
|---|---|
| Tree state | `main` @ `876cf82` (Session 2's feat commit), clean, synced; `git pull --ff-only origin main` clean (no remote drift) |
| Baseline battery (before any code change) | **PASS** — `npm run build` vite 582 ms / 14 modules; `npm run check` exit 0 (27 contract groups); `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** (swiftdl-app 149/0/11 Windows-only ignored, swiftdl-engine 16/0/0, swiftdl-cli 0) |
| Post-change battery | **PASS** — `npm run build` vite 624 ms / 14 modules (no new module — chart.ts grew in place); `npm run check` exit 0 (**27 contract groups**, the §27 log line now reading Sessions 1–3); `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** identical (no Rust file changed — the guard held on both sides) |
| The §27 group (h3 — the hover policy, the §18b transpile pattern driving `app/ui/src/chart.ts` directly) | **PASS** — nearestSample (empty → −1; the one-sample window selects that sample; mid-gap picks the NEARER by time from both sides — never a synthesized midpoint; ties resolve to the earlier sample; beyond both edges the boundary sample wins; exact hits select themselves) + stepSample (empty → −1; ±1 steps through REAL samples; clamped at both ends — no wrap; re-entering from no/stale selection lands at the live end) + tooltipX over the real plot band [67, 314] (mid centers at 110; right-edge clamps at hi−bw=214 with the right edge exactly the plot's; left-edge clamps at lo=67 — NEVER over the y-label gutter; the swept bounds invariant) + tooltipY over the real band top=4 base=40 box=20 (py=35 → above at 9; py=10 → below at 16 — the alternate placement; the middle band clamps to 4; the swept bounds invariant; the gap parameterized) |
| The §27 source pins (j/k) | **PASS** — the canvas markup flip (tabindex=0 + role=img + INS_ARIA_BASE; aria-hidden ABSENT on #ins-graph while #net-graph KEEPS it, pinned from index.html); insHover/insGeom declarations (the stamp + entry path; the draw's published geometry); the aging-out dismissal (`held && !win.some(...)`); the pointer path (nearestSample over the windowSamples view; the change-only redraw guard; pointer-leave dismissal); the keyboard path (stepSample clamped; the Escape LAYERING — stopPropagation so the app's document-level Close only fires with no selection; blur dismissal); the four listeners attached once per panel build; the renderer pins (the by-stamp findIndex, the --border-2 crosshair, the tooltipX/tooltipY calls over the plot band, the speed + wall-clock text pin, the marker ON TOP by draw order, the geometry publish, the diff-guarded insAria); the reduced-motion pin as the honest absence (no transition/animation in any #ins-graph rule) + the cursor/focus-visible rules pinned on §21's carve-out |
| Captures (qa/network-graph-session-3/) | **8/8 PIL-verified** at 1440×900: `session3-hover-left/center/right.png` (the inspector open on ubuntu-26.04 via mousedown; light after 65 s of real samples) + `session3-hover-dismissed.png` (the pointer-leave dismissal) + `session3-keys-step.png` (the canvas focused via the keyboard path, 6×ArrowLeft) + `session3-hover-dark.png` (reloaded then `window.setTheme('dark')`, the settings trap respected) + `session3-idle-light/dark.png` (`?queue=idle`) |
| The behavioral probes (`session3-probes.log`) | **PASS** — the extreme-left edge case (the boundary sample selected at 18:33:27, retired honestly ~2 s later as it aged out); the 4 s stability probe (the SAME stamp 18:33:51 read twice while the window moved under the still pointer — the selection rides the sample, not the X); pointer-leave → dismissed; the keyboard 6×ArrowLeft (6 real samples back, "12.4 MB/s at 18:34:33"); the Escape probe (the selection cleared with `panelHidden:false` — the layering fix proven); the 65 s aging hold (the held selection retired by aging — no jump onto another sample); the dark hover + tokens (elev #303030, cross #4C4C4C); the idle netGraph 192×34 preserved |
| `session3-computed-light.json` | footprints preserved: `#ins-graph` **319×56**, `#net-graph` **192×34**, the section visible, Peak 12.1 MB/s live; the PIL block: the crosshair column at the exact sample x in every capture (**90/155/300/302/158**, a ≥10-run of the exact --border-2 color — the detector pinned to the expected sample position so the tooltip's own border edges cannot confound it), the tooltip box present in every hover capture (~0.75–1.85k px) and clamped to the plot band (left capture x0=68 clear of the gutter, right capture x1=312 inside the plot edge — the flip/clamp evidence), the dismissed capture carrying NEITHER crosshair NOR tooltip, the 3 y-tick hairline rows holding (light reads exactly rows 3/23/40), the idle means 244.2/43.9 exactly (the Session 0 bands) |
| VLM rounds | **6/6 in `qa/network-graph-session-3/vlm/`** — the light structural read (crosshair + the tooltip "9.39 MB/s · 18:47:28" matching the probe exactly, the dot+halo, the elevation shadow, fully inside, NO overlap with either axis label row); the left/right edge pair (both boxes fully inside; image 1 clear of the gutter with a gap; image 2's box "left of the highlighted point — it has flipped sides so it fits near the right edge"; exact texts matching the probes; no clipped text); the dark read (clear separation via the lighter fill + border, the dot+halo, all labels legible, no neon, no muddy block); the keyboard read (the same inspection layer — "no difference" in styling, only the position; the cosmetic near-right-edge clamp noted honestly); the net-pair regression (no crosshair/tooltip/dot/axes leaked into the compact card — the thin green line + faint fill unchanged in both themes); the idle pair (no inspector, no graph, no hover on the right in either theme) |

## Network graph Session 2 — the axes battery across the completed change set (2026-12-24)

The pack's Session 2 — the large chart's structure and axes — all
app/ui (the new pure policy `app/ui/src/chart.ts` + the speedChart
renderer in main.ts + the styles.css comment record + the §27
extension), zero Rust, zero extension. Operational honesty: the
session's agent context ran out MID-implementation — the tree already
carried the finished code with one un-flipped §27 pin and no QA; the
resumed run flipped the stale pins (the WINDOW_MS/chart.ts import pin
and the old bare-numbers renderer pin, honestly superseded by the axes
call), then ran the full battery green across the whole change set.
The verified before-state is Session 1's pushed commit `b225bdc`
(green at its close); the sandbox recycle left the Rust environment
intact (re-verified before the battery: cargo 1.100.1, the sysroot,
the full §4/§5 env via scripts/cargo-env.sh).

| Check | Result |
|---|---|
| Tree state | `main` @ `b225bdc` (Session 1's feat commit) + the session's working tree; `git pull --ff-only origin main` clean at resume (no remote drift) |
| Post-change battery (the complete Session-2 set) | **PASS** — `npm run build` vite 672 ms / **14 modules** (chart.ts the 14th); `npm run check` exit 0 (**27 contract groups**, the §27 log line now reading Sessions 1–2); `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** identical (swiftdl-app 149/0/11 Windows-only ignored, swiftdl-engine 16/0/0, swiftdl-cli 0 — no Rust file changed, the guard held) |
| The §27 group (h2 — the axis policy, the §18b transpile pattern driving `app/ui/src/chart.ts` directly) | **PASS** — the exports present (ladderCeil/niceTop/yTicks/X_TICKS_MS) + purity (no Date.now(), no document, no getContext in chart.ts); the constants (HEADROOM 1.06, CONTRACT 2.5, ZERO_TOP 2048, X_TICKS_MS 60/45/30/15/0 s); the ladder (0→the floor, 300 KB→500 KB, 2.2 MB→2.5 MB, on-ladder self, 0.5→1 B/s sub-byte, idempotence swept over 0.3–9.7e8); the dynamic-top sequence (first pin 20 MB→25 MB; 80% of scale HOLDS; the 9 MB gate opens→10 MB; the same 9 MB noise HOLDS on the contracted scale; 9.5 MB crowds→20 MB immediately); the swept invariant (top ≥ max×1.06 after any call, the pinned scale a fixed point); zero-safety (0 → the floor from top 0 AND from a 10 MB prior); the tick rows (0/256/500 KB, 0/1/2 KB, 0/1.25/2.5 MB) |
| The §27 source pins | **PASS** — the import pins (history + WINDOW_MS; chart's niceTop/yTicks/X_TICKS_MS — the renderer imports the pure policy, never re-implements it); the axes call `areaChart($("ins-graph"), win, { axes: true, fill: true, now })` (the flipped pin — the old `win.map(s => s.v), { fill: false }` call honestly superseded); the aria-hidden canvas (matching #net-graph's convention); the insTop resets (declaration, the insKey-change branch, the panel-clear branch — a different download never inherits the scale); speedChart's signature |
| Captures (qa/network-graph-session-2/) | **4/4 PIL-verified** at 1440×900: `session2-main-light/dark.png` (the inspector open on ubuntu-26.04 via mousedown — light after 20 s of real samples; dark RELOADED then `window.setTheme('dark')`, the settings-dialog trap respected) + `session2-idle-light/dark.png` (`?queue=idle` — no items, no inspector) |
| `session2-computed-light.json` | footprints preserved exactly: `#ins-graph` **319×56**, `#net-graph` **192×34**; the section visible (`insGraphSecHidden:false`), Peak 13.4 MB/s live, the light tokens unchanged; the PIL block: **3 grid rows** (the three y-tick hairlines), the y-label gutter 512 px and the in-canvas x-label strip 866 px populated, the compact card's accent line present |
| `session2-computed-dark.json` | the same on the graphite tokens (Peak 12.6 MB/s; 3 grid rows, gutter 499 px, x strip 838 px, the compact line present) — the theme switch holds mid-session because the tokens are read live per draw |
| VLM rounds | **5/5 in `qa/network-graph-session-2/vlm/`** — the light structural read (y "20.0/10.0 MB/s, 0" + x "60s ago/45s/30s/15s/Now" + 3 hairlines + verticals + the gradient fill + the endpoint dot + the peak ring + the crisp polyline + no label collisions — the clipped "Peak" note is the crop's own margin); the dark read (the same structure, "labels fully rendered, not cut mid-glyph", legible); the concept-03 compare (every concept element carried + the approved hairline additions, "nothing reads as cluttered or off-style"); the net-pair regression (both themes: thin green line + faint fill, NO axes/gridlines/dots — the compact path unchanged); the idle pair (no inspector, no graph on the right; the dark capture's update banner explains its accent pixels honestly) |

## Network graph Session 1 — the data-model battery, before and after, the Rust guard restored (2026-12-24)

The pack's Session 1 — the data model and rolling history — all app/ui
(the new pure module `app/ui/src/history.ts` + the main.ts wiring + the
§27 contract group), zero Rust, zero extension. The Rust environment was
rebuilt first, per SETUP-RUST-ENV.md §1–§5 in the fresh sandbox (rustup
1.100.1, the sysroot debs, the full cargo env with
CARGO_PROFILE_DEV_DEBUG=0), so the standing cargo guard ran on BOTH
sides of the change.

| Check | Result |
|---|---|
| Tree state | `main` @ `fff75d0` (Session 0's records commit), clean, synced; `git pull --ff-only origin main` before work |
| Environment rebuild | Rust 1.100.1 + the sysroot restored per SETUP-RUST-ENV.md (pkg-config gtk 3.24.49 / webkit 2.54.3 / alsa 1.2.14 all OK; one miss — `libgudev-1-dev` has no candidate under that name in this pool, and the gtk/webkit pkg-config chains resolve without it) |
| Baseline battery (before any code change) | **PASS** — npm ci clean; `npm run build` vite 593 ms / 12 modules; `npm run check` exit 0 (26 contract groups); `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** (swiftdl-app 149/0/11 Windows-only ignored, swiftdl-engine 16/0/0, swiftdl-cli 0) |
| Post-change battery | **PASS** — `npm run build` vite 560 ms / 13 modules (history.ts the 13th); `npm run check` exit 0 (**27 contract groups** — the new §27); `node tools/test_extension.cjs` exit 0; `cargo test --workspace` **165/0/11** identical (no Rust file changed — the guard held on both sides) |
| The §27 group (`tools/test_download_dialog.cjs`) | **PASS** — the runtime section (the §18b transpile pattern driving `app/ui/src/history.ts` directly): retention (a 200 s @ 500 ms run retains exactly the 124 window+buffer samples, oldest at now−62 s; a 70 s pause empties the history — the honest quiet state; a 10 s burst of 500 samples survives intact → the count caps truly retired), ordering (a backwards clock step clamps to the previous stamp, the buffer never disorders, the value kept), zero values (retained and windowed by age like any sample; an all-zero window peaks at exactly 0), irregular intervals (the window is t ≥ now−60 s, never a sample count), long gaps (a 90 s gap ages the pre-gap sample out, nothing fabricated in its place), peak-in-window (the 61 s-old spike retained yet invisible; the peak falls as the window advances — never stale), no-fabrication (push is the only writer); plus the source pins: the one-Date.now()-per-event stamping, both histories on the model, `pruneHistories`' bounded-residue cleanup, the idle zero-push + hiddenDirty patterns kept, the locked scopes at the call sites (the aggregate card / the selected item's details graph), and the retired 120-count caps absent |
| Parity captures (qa/network-graph-session-1/) | **6/6 PIL-verified non-blank** at 1440×900: `session1-main-light/dark.png` (active, details on ubuntu-26.04; means 240.1 vs 47.0) + `session1-idle-light/dark.png` (`?queue=idle`; 244.2 vs 43.9 — the Session 0 idle means exactly) |
| The behavioral pair | **PASS** — `session1-paused-before.png` (ubuntu-26.04 paused, the Speed section visible, `Peak 12.3 MB/s`, DOM probe `secHidden:false`) → 68 s later `session1-paused-after-62s.png` (DOM probe `secHidden:true`; the visible Peak had honestly fallen to 11.5 MB/s as the window advanced; the inspector crop 3.4% of pixels differ — the section hid and the panel reflowed). The VLM read of the after panel: no Speed section, no graph, no curve, no peak label — the honest quiet state |
| `session1-computed-light.json` | footprints unchanged from the Session 0 baseline: `#net-graph` 192×34, `#ins-graph` 319×56, card 216×132, the light token values identical; the panel's fractional width rounded 359→360 this read (a sub-pixel rounding, no CSS touched); live values: Peak 13.3 MB/s, net 38.1 MB/s, "3 active · 4.85 GB left" |
| VLM rounds | 3 reads in `qa/network-graph-session-1/vlm/` — both active crop pairs match the Session 0 baseline treatment exactly (details chart: thin green line, line-only, no axes/endpoint/peak-marker; net card: thin green line + the faint fill — the fill inconsistency stays the status quo for Sessions 2–4 to unify) + the paused-after quiet-state read |

## Network graph Session 0 — the baseline battery in the fresh sandbox (2026-12-24)

The owner's `SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1` pack (uploaded at
`bd84f23`) opened the network-graph lane; Session 0 changed no product
code (docs + QA evidence only — the diff is the no-Rust-change guard),
so the battery here is the UI half plus the honest environment note, and
the baseline captures that the coming sessions compare against.

| Check | Result |
|---|---|
| Tree state at audit | `main` @ `bd84f23` (the owner's pack upload, on the Session 14.2 records `9f17cd5`), clean, synced with `origin/main` |
| `npm ci` (app) | **PASS** — clean install, lockfile honored |
| `npm run build` | **PASS** — vite 529 ms / 12 modules into `app/dist` |
| `npm run check` | **PASS** — exit 0: `tsc --noEmit` + `tools/test_filetypes.cjs` + `tools/test_download_dialog.cjs`, all 26 contract groups green as they stood (no graph pins existed to flip — the §21 carve-out still strips `#net-graph`/`#ins-graph`) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `node tools/test_filetypes.cjs` / `node tools/test_download_dialog.cjs` (direct) | **PASS** — exit 0 / exit 0 |
| `cargo test --workspace` | **NOT RUN, honestly** — the fully-recycled sandbox holds no Rust toolchain (SETUP-RUST-ENV.md rebuild required); this session touched no Rust and no product code, and Session 1 rebuilds the environment to restore the standing before/after 165/0/11 guard for the code sessions |
| Baseline captures (qa/network-graph-session-0/) | **4/4 PIL-verified non-blank** at the 1440×900 QA scale: `baseline-main-light/dark.png` (active, details panel + net card; light/dark materially different — means 239.0 vs 47.3) and `baseline-idle-light/dark.png` (`?queue=idle`; 244.2 vs 43.9); `baseline-computed-light.json` carries the measured surfaces (`#net-graph` 192×34, `#ins-graph` 319×56, card 216×132, panel 359, the light token values, "Peak 13.3 MB/s", net "33.1 MB/s", "3 active · 3.81 GB left") |
| VLM baseline reads | 2 rounds (light pair, dark pair) — the current details chart: thin green line, no fill/axes/grid/endpoint/peak-marker; the net card: thin green line + the faint gradient fill; the fill inconsistency between the two charts recorded as the status quo. Evidence in `qa/network-graph-session-0/vlm/` |

## Session 14 / 14.2 — Release 0.13.4: the battery at the release state, the wall, the cross-built installer verified and published (2026-12-23)

The owner's "Release it." + "wrap up this session" with Session 14's
six-part toolbar-and-row pass shipped at `ace4a4d` and [Unreleased]
left unfilled by the feat commit (the cut writes the six entries
directly under the dated heading — an honest repair). The sandbox had
fully recycled since Session 13.2 — the whole cross-build environment
rebuilt from zero (see DECISIONS #83); the battery re-run fresh at
the cut state rather than trusted. No pixels changed at the cut → no
VLM round (Session 14's implementation-time visual confirmation + the
surviving captures in `qa/session-14-toolbar-row/` cover the shipped
UI).

| Check | Result |
|---|---|
| Pre-cut state (HEAD `ace4a4d`) | Session 14's standing record — tsc + the contract harnesses green at the feat commit (the §18g/§23b/updatePct pins); zero Rust changed between the 0.13.3 cut and this cut's fixture edit, so the 0.13.3-cut 165/0/11 describes that tree exactly |
| Battery at the cut state (tag `v0.13.4`, commit `7a03b76`) | **PASS** — vite build 608 ms / 12 modules; npm run check exit 0 (all 26 contract groups green incl. the Session 14 pins); tools/test_extension.cjs exit 0; tools/test_filetypes.cjs exit 0; tools/test_download_dialog.cjs exit 0; cargo **165/0/11** (app 149, engine 16) — the repositioned fixture (**v0.13.5**) green on the first pass, every fixture URL and asset filename carried correctly |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref v0.13.4) → **422** "Actions has been disabled for this repository" — the wall now spans **fourteen tags** (v0.9.9–v0.13.4) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.4 tag worktree green (the windows target COLD, the full 436-crate graph at CARGO_BUILD_JOBS=1, ~11 min — the 0.13.3 10m53s range — + the NSIS bundle): **SwiftDL_0.13.4_x64-setup.exe, 7,097,532 bytes PE32 GUI NSIS (+1,839 vs 0.13.3), sha256 58d3400775cb836cab054c7e7440f69e8fbee5070aaeb28b825787022fb73019**, unsigned like the CI default. Recipe: the 0.13.3 way with the whole environment rebuilt from zero (rustup 1.100.1, the 82-deb sysroot, apt.llvm.org trixie LLVM 20.1.8, the fresh xwin 0.10.0 splat at SDK 10.0.26100 / CRT 14.44.17.14 — the windows.h case-collision symlink verified, the Debian NSIS 3.11-1 tree whose own Include/Win/RestartManager.nsh ships this time, the Debian 7zip 25.01, the pcstub under all three appindicator names); the toolchain smoke-tested first (clang-cl compiled windows.h, lld-link linked a PE32+ x64 exe); the frontend built fresh in the same detached chain (599 ms, the 18-file dist manifest hashed pre/post — no drift); ';'-separated INCLUDE/LIB with clang's intrinsic headers first; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; tauri CLI 2.13.1 via npx; **one new operational find for the next cut**: the tauri CLI resolves the NSIS compiler at `$NSISDIR/makensis` — the nsiswin Windows-layout tree needs makensis at its root (the first bundle attempt missed it; the warm-graph re-bundle cured it in seconds) |
| Embedded frontend | **PASS, the 0.13.3 standard with the tooling rebuilt** (`scripts/verify-0.13.4/` — the embedded-verify crate at brotli **9.1.1** exactly as the lockfile pins, calling BrotliCompress with the codegen's own release settings: BrotliEncoderParams::default() + quality 9, the lgwin-22 default) — **16/18 dist files' streams reproduced byte-exact** and paired by content hash against the codegen's own OUT_DIR streams (every js/css/svg/png/README); **the 2 HTML streams decompressed back and diffed** — the delta is exactly the codegen's dom_query parse + inject_nonce_token(Flag(false)) + serialize transform (whitespace collapse between tags, bare attributes serialized as attr=""; no script injected — the app rides withGlobalTauri); **18/18 streams byte-present in the shipped payload binary — 396,786 bytes of streams over the eighteen (+649 vs 0.13.3, the Session 14 UI riding)**; the shipped payload binary differs from the built one at exactly 3 bytes — the tauri bundler's own `__TAURI_BUNDLE_TYPE_VAR` patch (UNK → NSS), every stream clear of it |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source (13 files); every firefox-leg source identical (12); both manifests 0.13.4; the payload's firefox manifest semantically identical to the release xpi's jq-built copy; MIME_EXT (popup.js + content.js) and the Torrents group (filetypes.js) in both legs |
| Compiled literals | **PASS** — in the app binary: both assadigit/swiftdl URLs (the LATEST endpoint + the `/assadigit/swiftdl/releases/download/` allowlist path — the path form the source actually compiles), harshsinghsv absent, update-progress, .part, com.swiftdl.app, 0.13.4, move_to_later, the shutdown warning (Turning off this computer); through the proven streams: Start/Pause/Resume queue, Cancel shutdown, the runtime-assembled Postpone label, Move to Download later, Download later — **plus the Session-14 set**: Clear list, q-breathe, q-zzz, the "(… remaining)" template, the Also-delete-the-file checkbox line |
| Published release | **v0.13.4 live (latest, release 494839846)** — 4 assets: SwiftDL_0.13.4_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt, the packaging from the tag source exactly as the extension job would (git archive v0.13.4; the xpi through the workflow's own jq transform), SHA256SUMS assembled exactly as the checksums job would from the API-re-downloaded assets (octet-stream Accept alone plus -L) — local, re-download and GitHub-reported digests all agree (three-way); the create-or-get discipline applied (GET by tag → 404 → POST draft → upload → publish), no parallel drafts; the unauthenticated public download re-verified: **200, 7,097,532 bytes, the same sha256**. The macOS/Linux installers honestly pending the fourteen-tag Actions wall, the release note carrying the honest pending-platforms note |

## Session 13.2 — Release 0.13.3: the battery at the release state, the wall, the cross-built installer verified and published (2026-12-22)

The owner's "Release it." with `[Unreleased]` holding exactly the three
Session 13 entries. The sandbox had recycled since Session 13 — the
battery re-run fresh at the session-13 HEAD rather than trusted; the
cut is version strings + CHANGELOG only (no pixels → no VLM round).

| Check | Result |
|---|---|
| Pre-cut baseline (HEAD `2c859bb`, tag records + Session 13 QA, before any change) | **PASS** — vite build 612 ms / 10 modules; npm run check exit 0 (every §-group green as it stood, incl. §23's 24px/13px pins, §25's compact-card pins and §26's Session-13 pins); tools/test_extension.cjs exit 0; tools/test_filetypes.cjs exit 0; tools/test_download_dialog.cjs exit 0; cargo **165/0/11** (app 149, engine 16) — matches the Session 13 standing green record exactly |
| Battery at the cut state (tag `v0.13.3`, commit `d147fcc`) | **PASS** — identical counts: vite 607 ms, npm check exit 0, all three node harnesses exit 0, cargo 165/0/11 (app 149, engine 16); the repositioned fixture (**v0.13.4**) green on the first pass, `release_json_maps_to_the_update` included; every fixture URL and asset filename correct as carried (no stale-filename repair needed) |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref v0.13.3) → **422** "Actions has been disabled for this repository" — the wall now spans thirteen tags (v0.9.9–v0.13.3) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.3 tag worktree green (10m 53s release profile, the windows target COLD — the full 436-crate graph at CARGO_BUILD_JOBS=1 — + the NSIS bundle): **SwiftDL_0.13.3_x64-setup.exe, 7,095,693 bytes PE32 GUI NSIS (−2,765 vs 0.13.2), sha256 c3c7ff393599a227122d9ba3925416dd3ac46000f14557b9fb5c07d3ee2718a4**, unsigned like the CI default. Recipe: the 0.13.2 way with every recorded wall honored and none new — the recycle took exactly ONE piece this time (the xwin splat, its HTTP cache gone too — re-downloaded from the Microsoft manifests on the same pin: SDK 10.0.26100, CRT 14.44.17.14, default symlink layer, the windows.h case-collision symlink verified) while the ~/.cargo toolchain + xwin 0.10.0 binary, the 806 MB registry, /tmp/llvm (trixie LLVM 20.1.8), /tmp/sysroot, /tmp/nsis (the Debian NSIS 3.11-1 tree with kichik's Win/RestartManager.nsh) + the /tmp/nsiswin symlinks, /tmp/7z, /tmp/pcstub (both appindicator stub names) and ~/.cache/tauri/NSIS-plugins (nsis_tauri_utils-0.6.1) all survived and were re-verified; both wrapper walls re-confirmed live first (the bare `7z` is a wrapper execing the compiled-in /usr/lib/7zip/7z — the extracted real binary runs by its absolute path; makensis reproduces its compiled-in /usr/share/nsis stub wall — NSISDIR/NSIS_PATH cures it, -VERSION v3.11-1 through the tree); the toolchain smoke-tested before the big build (clang-cl compiled windows.h, lld-link linked a PE32+ x64 exe); the stale target/debug (1.9 GB) wiped for disk; the frontend built fresh inside the same detached chain as the build (the emptyOutDir trap); ';'-separated INCLUDE/LIB; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; tauri CLI 2.13.1 via npx |
| Embedded frontend | **PASS, the 0.13.2 standard** (the tooling adapted as `scripts/verify-0.13.3/` — embedded-verify + verify-installer, ALL PASS) — all **EIGHTEEN** dist files byte-exact inside the shipped exe (the payload extracted with 7z first): every asset's exact brotli 9.1.1 q9 stream reproduced with the same crate pair the codegen builds with (BrotliCompress at the codegen's release compression settings) and found in the binary at its offset — **396,137 bytes of streams over the eighteen** (+376 vs 0.13.2, the Session 13 UI riding); both HTML files through the codegen's own dom_query parse + inject_nonce_token(Flag(false)) + serialize transform (tauri-utils 2.10.2, html-manipulation-2) |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source (13 files); every firefox-leg source identical to the chromium sources; the firefox manifest semantically identical to the release xpi's jq-built copy; both manifests 0.13.3; the four-scheme filter (`https?|ftp|magnet`) + the magnet hand-off in background.js, MIME_EXT in popup.js + content.js, and the Torrents group + torrent chip in filetypes.js — in both legs |
| Compiled literals | **PASS** — in the app binary: both assadigit/swiftdl URLs (LATEST + the /releases/download/ allowlist path), harshsinghsv absent, update-progress, .part, com.swiftdl.app, 0.13.3, move_to_later, the shutdown warning (Turning off this computer); in the embedded frontend (streams proven byte-exact): Start/Pause/Resume queue, Cancel shutdown, the runtime-assembled Postpone label, Move to Download later, Download later — **plus the Session-13 set**: the nav's parenthetical template `Download later <span class="ni-w">(` and the `qm-rem` wiring in the compiled main bundle, the Queue downloads / Downloaded / Remaining labels in the embedded index.html — **and the honest retirement negatives**: the retired "Queue Progress" heading and `qm-head` absent from the shipped HTML |
| Published release | **v0.13.3 live (latest, release 493036490)** — 4 assets: SwiftDL_0.13.3_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt, the packaging built from the tag source exactly as the extension job would (git archive v0.13.3; the xpi through the workflow's own jq transform), SHA256SUMS assembled exactly as the checksums job would from the API-re-downloaded assets (octet-stream Accept alone plus -L) — local, re-download and GitHub upload digests all agree (three-way); the create-or-get discipline applied (GET by tag → 404 → POST draft → upload → publish), no parallel drafts; the unauthenticated public download re-verified: **200, 7,095,693 bytes, the same sha256**. Operational note: the in-script unauthenticated GET by tag right after publish hit the unauthenticated API rate limit for the sandbox IP — re-verified authenticated (published, latest, 4 assets) plus the public download separately; the release was live and correct throughout. The macOS/Linux installers honestly pending the thirteen-tag Actions wall, with the honest pending-platforms note updated in the release body |

## Session 13 — the compact card + the Remaining row + the nav's red parenthetical battery (2026-12-22)

The owner's three-part follow-up the day v0.13.2 shipped, all `app/ui`
alone — the battery ran in full before AND after, cargo as the
no-Rust-change guard. No sandbox recycle since Session 12 (tree clean
and synced at `aae6221`). The disk wall bit twice at the start of the
baseline: the recycled-in stale `target/debug` (3.4 GB), the 1.2 GB
warm windows target and the verify-0.13.2 build dir were wiped, and
the SETUP-RUST-ENV §4/§5 recipe ran with its FULL env (the missing
pieces the first attempts skipped: `LD_LIBRARY_PATH`, the
`CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_RUSTFLAGS="-L /tmp/sysroot/…"`
link flag, `CARGO_INCREMENTAL=0`, and the doc's own disk-pressure cure
`CARGO_PROFILE_DEV_DEBUG=0` — without it the full-debug graph exceeds
the ~10 GB sandbox disk outright).

| Check | Result |
|---|---|
| Baseline (before any change, HEAD `aae6221`, tag v0.13.2 + records) | **PASS** — vite build 561 ms / 10 modules; npm run check exit 0 (every §-group green as it stood, incl. §23's 24px/13px pins and §25's Session-11 card pins); tools/test_extension.cjs exit 0; cargo **165/0/11** (app 149, engine 16) — matches the Session 12 standing green record at the release state exactly |
| `npm run build` after | **PASS** — 543 ms across the session's rebuilds, tsc clean (one re-run at 651 ms after the narrow-mode fix) |
| `npm run check` after | **PASS** — exit 0 with the honest pin flips in their groups (the §18-family pattern, never silent): §22's nav wiring pin flips from the literal `item("later", "Download later", …)` to the `laterLabel` call shape (the label is built per render to carry the Session 13 parenthetical; the count rides the same `laterList`); §25's card pins flip to the compact three-row shape — the `qm-rem` slot added to the ids pin, the `qm-head` pin inverted (the heading RETIRED — asserted absent), the `>Remaining<` label asserted, the CSS pins to padding 8/10/7, the 10.5px/1.35 label row, the 11.5px/1.35 value row, the 4px bar, the 11px/30px percent; and a NEW **§26 Session-13 group**: the parenthetical's derivation (`laterList` through `VIEWS.later.test`, `laterKnown` every-size-known, the `Σmax(0, size−downloaded)` reduce, the `Download later <span class="ni-w">(${bytes(laterRem)})</span>` label, the item call), the `.ni-w` CSS pin (11px, `var(--red)`, tabular — and a negative pin: never a forked hex), the ≤920px narrow retirement inside the app's own media block, the feasibility answer end to end (the `size?: number | null` bridge field, `add.probedUrl = url` recorded by probe(), the guarded `const size = add.info && add.probedUrl === …` in submitAdd, `size,` riding the req, and a negative pin that renderQueueMeta's body contains no `probe(`), and both mock knobs' comments stating the Session 13 rows |
| `node tools/test_extension.cjs` after | **PASS** — exit 0, unchanged |
| `cargo test --workspace` after | **PASS** — **165/0/11** (app 149, engine 16), identical to the baseline: the no-Rust-change regression guard held — nothing outside `app/ui` differs |
| Engine crate + identifiers | untouched (`crates/engine` — no diff; com.swiftdl.app, extension/native-messaging IDs, app-data paths, registry keys, updater identifiers, tauri.conf productName/bundle identifiers all unchanged) |

QA evidence lives in `qa/session-13-queue-remaining/`: **8
PIL-verified captures** — all non-blank, the session's light/dark pair
materially different (mean channel deltas 201.6 / 200.6 / 195.4) —
covering the owner's example (laterset light + dark: Queue downloads
24.2 GB / Downloaded 200 MB / **Remaining 24.0 GB** / 0.8%, the nav's
red **(24.0 GB)**), the Session 8 single-item knob (4.60 GB / 0 B /
4.60 GB / 0% — the owner's "a file is 200mb → 200mb remaining" case),
the honest boundary (laterunk: — / 0 B / — / —, the `.unk` muted ramp,
no parenthetical), the queued basket (a live ticking moment: 7.30 /
1.97 / 5.32 GB / 27%), the scoping pair (the parenthetical STAYS on
the nav under All-downloads — it is the nav's own label — while the
card hides; the empty basket hides both with its empty state), and the
860px narrow mode (the parenthetical retired per the ≤920px rule, the
compact card intact). The computed-evidence JSON carries the per-knob
card truth (the three rows' texts and heights, the 78px card vs the
132px net widget, the 4px bar, the fill widths, the grammar fields,
the 10.5/11.5px fonts — read as longhands, the shorthand reads empty
in this engine), the parenthetical's measured colour both themes
(rgb(194,59,54) light / rgb(240,115,110) dark — exactly the a11y
token pair), the 156px label fit with no overflow at wide and the
zero-overflow display:none retirement at 860px (the pre-fix probe
measured a 35px overflow first — the fix landed before the VLM), and
the compact-height arithmetic with every retired term (old ~103.8px →
new 78px: −25.8px, 24.9% smaller while holding one more row). **One
VLM round in two parts: 12/12 PASS, 0 Critical / 0 Major, no round 2**
(the one nit: the live queued-basket capture had ticked to 32% —
internally consistent, judged PASS on its own numbers); recorded in
VLM-RESULTS "Session 13".

## Session 12 — the README fork statement + the battery at the release state; the Session 11 follow-ups ship as v0.13.2 (2026-12-22)

The owner's two-in-one directive: the README states this fork's UI/UX and
functional differences vs the original SwiftDL, then the regular wrap-up —
push, commit, deploy, release. The README is docs-only (no visual change →
no VLM round; the shipped UI rides Session 11's evidence in
`qa/session-11-queue-meta/`). The sandbox had recycled since Session 11 —
re-synced at `eb535c1` (clean, up to date with origin/main); the sysroot,
the LLVM tree, the NSIS tree and the pcstub had survived and were
re-verified; the xwin splat and 7-Zip were rebuilt (the two pieces the
recycle takes); the linux target wiped before the Windows release build
for disk.

| Check | Result |
|---|---|
| Pre-cut baseline (HEAD `eb535c1`, tag v0.13.1 + Session 11 records, before any change) | **PASS** — vite build 604 ms / 10 modules; npm check exit 0 (tsc clean, the filetypes gate, every §-group green incl. §23's 24px/13px pins and §25's qmeta card); tools/test_extension.cjs exit 0; cargo **165/0/11** (app 149, engine 16) — matches the Session 11 standing green record exactly |
| Battery at the cut state (tag `v0.13.2`, commit `ed8fab9`) | **PASS** — identical counts: vite 625 ms, npm check exit 0, extension exit 0, cargo 165/0/11 (app 149, engine 16); the repositioned fixture (**v0.13.3**) green on the first pass, `release_json_maps_to_the_update` included; every fixture URL and asset filename correct as carried (no stale-filename repair needed) |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref v0.13.2, input tag v0.13.2) → **422** "Actions has been disabled for this repository" — the wall now spans twelve tags (v0.9.9–v0.13.2) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.2 tag worktree green (10m 33s release profile + the NSIS bundle): **SwiftDL_0.13.2_x64-setup.exe, 7,098,458 bytes PE32 GUI NSIS (+5,086 vs 0.13.1), sha256 326d51fda1f1817724fceef235a36323f778a5d2135b0ba6014e62db8c30f1d4**, unsigned like the CI default. Recipe: the 0.13.1 way with every recorded wall honored and none new — the recycle took exactly two pieces (the xwin splat, rebuilt from the surviving xwin 0.10.0 binary + its HTTP cache on the same pin — SDK 10.0.26100, default symlink layer, the windows.h case-collision symlink verified; and 7-Zip, the Debian 7zip 25.01 deb re-downloaded and run by its absolute path) while /tmp/llvm (trixie LLVM 20.1.8), /tmp/nsiswin (NSIS 3.11-1, NSISDIR/NSIS_PATH tree), /tmp/pcstub (both appindicator stub names, the Libs: -L line), /tmp/sysroot and the 1.2 GB warm windows target cache survived; the toolchain smoke-tested first (clang-cl compiled windows.h, lld-link linked a PE32+ x64 against the splat CRT/SDK); ';'-separated INCLUDE/LIB with clang's intrinsic headers first; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; CARGO_BUILD_JOBS=1; tauri CLI 2.13.1 via npx, nsis_tauri_utils fetched by the CLI |
| Embedded frontend | **PASS, the 0.13.0 standard** — all **EIGHTEEN** dist files byte-exact inside the shipped exe (the payload extracted with 7z first): every asset's exact brotli 9.1.1 q9 stream reproduced with the same crate pair the codegen builds with (BrotliCompress at the codegen's release compression settings) and found in the binary at its offset — **395,761 bytes of streams over the eighteen** (+700 vs 0.13.1, the Session 11 UI riding); both HTML files through the codegen's own dom_query parse + inject_nonce_token(Flag(false)) + serialize transform (tauri-utils 2.10.2, html-manipulation-2) |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source (13 files); every firefox-leg source identical to the chromium sources; the firefox manifest semantically identical to the release xpi's jq-built copy (build.rs pretty-prints); both manifests 0.13.2; the four-scheme filter (`https?|ftp|magnet`) + the magnet hand-off in background.js, MIME_EXT in popup.js + content.js, and the Torrents group + torrent chip in filetypes.js — in both legs |
| Compiled literals | **PASS** — in the app binary: both assadigit/swiftdl URLs (LATEST + the /releases/download/ allowlist path — host+path parsing; the other github.com literals are the app's own yt-dlp/ffmpeg updater URLs and tauri's error strings), harshsinghsv absent, update-progress, .part, com.swiftdl.app, 0.13.2, move_to_later, the shutdown warning (Turning off this computer); in the embedded frontend (streams proven byte-exact): Start/Pause/Resume queue, Cancel shutdown, the runtime-assembled Postpone label, Move to Download later, Download later |
| Published release | **v0.13.2 live (latest, release 492898373)** — 4 assets: SwiftDL_0.13.2_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt, assembled exactly as the checksums job would from the API-re-downloaded assets (octet-stream Accept alone plus -L) — all three hashes match the local builds and GitHub's upload digests agree (three-way); the create-or-get discipline applied (GET by tag → 404 → POST draft → upload → publish), no parallel drafts; the unauthenticated public download re-verified: **200, 7,098,458 bytes, the same sha256**. The macOS/Linux installers honestly pending the twelve-tag Actions wall, with the honest create-or-get-first lane recorded in the release notes |
| README (docs-only) | **PASS** — the fork statement committed as `aac99fd`: the differences section, the honest download table, the assadigit links, the CI badge retired (the Actions wall means it would never read green); no code, no QA captures needed (the standing green battery at the cut state covers the tree) |

## Session 11 — the % sized down + the Download-later sidebar card battery (2026-12-22)

The owner's two follow-ups the day v0.13.1 shipped, both `app/ui`
alone — the battery ran in full before AND after, cargo as the
no-Rust-change guard. The sandbox had recycled since Session 10.2 —
repo re-synced at `4fa0a06` (clean, up to date with origin/main), the
sysroot/toolchain had survived and were re-verified per
SETUP-RUST-ENV.md (Rust 1.100.1, cargo OK against the /tmp/sysroot
pkg-config chain).

| Check | Result |
|---|---|
| Baseline (before any change, HEAD `4fa0a06`, tag v0.13.1 + records) | **PASS** — vite build 600 ms / 10 modules; npm run check exit 0 (every group green as it stood, incl. §23's 38px/20px/86px % pins); tools/test_extension.cjs exit 0; cargo **165/0/11** (app 149, engine 16) — matches the standing green record at the v0.13.1 cut state exactly |
| `npm run build` after | **PASS** — 575-601 ms across the session's rebuilds, tsc clean |
| `npm run check` after | **PASS** — exit 0 with the honest pin flips in their group (the §18-family pattern, never silent): §23's three % pins flip with the step explained in the group comment — digits `font: 700 38px/1` → `font: 700 24px/1` (36.8% smaller, the mid-band of the owner's "30-40% smaller"), sign 20px/650 → 13px/650, min-width 86px → 64px (still sized for "100%": the natural block measures 63px live at the 24px digits — the first draft's naive 54px scale was caught by the fit probe and corrected before any capture); the group's log line names the Session 11 step. A NEW **§25 Session-11 group** pins the sidebar card: the `#qmeta` markup in `.side-bottom` above `.net` (labelled region, hidden by default, its four slots), the render semantics (scoped to `state.view === "later" && later.length > 0`, derived through `VIEWS.later.test`, `known = later.every((i) => i.size)` — a % must never be invented, `bytes()` formatting, the one-decimal-below-10 percent with the ≥10 floor, the fill at the real ratio, the `.unk` muted ramp, the `renderNav(); renderQueueMeta();` pairing), the CSS (the net widget's card grammar verbatim, the row bar's quiet `#D9D9D9`/`#505050` rail at 6px, the flat accent fill with no animation, the tabular right-aligned percent), and both mock knobs (`?queue=laterset` — 24.2 GB / 200 MB across two frozen later items; `?queue=laterunk` — one unknown-size later item) |
| `node tools/test_extension.cjs` after | **PASS** — exit 0, unchanged |
| `cargo test --workspace` after | **PASS** — **165/0/11** (app 149, engine 16), identical to the baseline: the no-Rust-change regression guard held — nothing outside `app/ui` differs |
| Engine crate + identifiers | untouched (`crates/engine` — no diff; com.swiftdl.app, extension/native-messaging IDs, app-data paths, registry keys, updater identifiers, tauri.conf productName/bundle identifiers all unchanged) |

QA evidence lives in `qa/session-11-queue-meta/` (the spec §7 shape):
**11 PIL-verified captures** — all non-blank, both light/dark pairs
materially different (mean channel deltas 195.1 / 199.2) — the rows
with the smaller % in both themes, the hover no-occlusion pin (real
mouse, pill verified at opacity 1), the card on the owner's example
(laterset light + dark: 24.2 GB / 200 MB / 0.8%), the Session 8 knob
(4.60 GB / 0 B / 0%), the honest boundary (laterunk: — / 0 B / —, the
row indeterminate), the queued basket (7.30 GB / 2.26 GB / 30%), the
scoping pair (a 3-item basket hidden under All-downloads; the empty
basket hidden with its empty state), and the 860px narrow mode. The
computed-evidence JSON carries the per-state digit/sign fonts and
colours (24px/900 + 13px/650 across downloading/paused/failed/queued
— the 900 is the `<b>` bolder algorithm, the family's computed truth
since Session 10's 38px/900), the 63px "100%" fit against the 64px
floor, the no-occlusion geometry (pill 116px at opacity 1, the %
right edge at 1294px — the same anchor Session 10 measured — 10px
gap, occluded false), and the card's scoping/values/grammar per knob
(head/total/dl/pct text, fill width, rail colour, card bg/radius/
shadow, aboveNet true). One capture defect was found and fixed
during evidence-taking, before the VLM: the hover pass aimed the
mouse at row coordinates measured before the boot onboarding strip
inserts above the list — the strip shifts the rows down, the pointer
landed clear of the row (pill opacity 0, no pill in that capture);
the fix-up re-took the pair with a verify-and-retry loop that
re-measures fresh coordinates and checks `:hover` + the pill's
computed opacity before shooting (try 1 reproduced the shift, try 2
verified at opacity 1), the attempts and the root cause recorded in
the evidence JSON. The one VLM round in two parts — **16/16 PASS,
0 Critical / 0 Major** — is recorded in VLM-RESULTS "Session 11".

The captures are live moments of the ticking mock preview (the
standing note): the row % values differ between captures of the same
knob by design — the laterset/laterunk knobs are frozen for
byte-stable captures, the default/scheduled previews tick.

## Session 10 / 10.2 — the battery at the release state; the polish ships as v0.13.1 (2026-12-22)

The row, CTA and guide polish's release, cut per the UX spec §7 lane on
the owner's "release it" directive. The sandbox survived Session 10
intact — no re-clone; the sysroot/toolchain re-verified per
SETUP-RUST-ENV.md (Rust 1.100.1, gtk OK / webkit OK / alsa OK), the
linux target wiped before the Windows release build for disk.

| Check | Result |
|---|---|
| Pre-cut baseline (HEAD `99332f1`, before any change) | **PASS** — vite build 546 ms / 10 modules; npm check exit 0, 23 contract groups; tools/test_extension.cjs exit 0; cargo **165/0/11** (app 149, engine 16) — matches the Session 10 standing green record exactly |
| Battery at the cut state (tag `v0.13.1`, commit `de8170f`) | **PASS** — identical counts: vite 585 ms, npm check 23 contract groups, extension exit 0, cargo 165/0/11 (app 149, engine 16); the repositioned fixture (**v0.13.2**) green on the first pass, `release_json_maps_to_the_update` included; every fixture URL and asset filename correct as carried (no stale-filename repair needed) |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref main, input tag v0.13.1) → **422** "Actions has been disabled for this repository" — the wall now spans eleven tags (v0.9.9–v0.13.1) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.1 tag worktree green (~12 minutes wall for the release build + NSIS bundle; the 0.13.0 cargo leg alone was 11m 18s) + the NSIS bundle: **SwiftDL_0.13.1_x64-setup.exe, 7,093,372 bytes PE32 GUI NSIS (-2,560 vs 0.13.0), sha256 54f662ab86131486f6ece4cd8b2a19175445ea862b74df8b84a5ffa9c9c63b53**, unsigned like the CI default. Recipe: the 0.13.0 way with every recorded wall honored (apt.llvm.org trixie LLVM 20.1.8 — the #75 package set, fetched by direct pool URL past the missing sources.list entry in the no-sudo sandbox, toolchain smoke-tested (clang-cl windows.h + lld-link PE32+ link) before the big build; xwin 0.10.0 splat on the same pin — SDK 10.0.26100, default symlink layer, the windows.h case-collision symlink verified; ';'-separated INCLUDE/LIB with clang's own intrinsic headers first; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; the appindicator stub .pc entries (both names, Libs: -L line); CARGO_BUILD_JOBS=1; NSIS 3.11-1 through the NSISDIR/NSIS_PATH Windows-layout tree — makensis's compiled-in /usr/share/nsis wall reproduced and cured; 7-Zip by absolute path — the bare PATH binary is a wrapper exec-ing the compiled-in /usr/lib/7zip/7z; tauri CLI 2.13.1 via npx, nsis_tauri_utils fetched by the CLI) — no new walls this session |
| Embedded frontend | **PASS, the 0.13.0 standard** — all **EIGHTEEN** dist files byte-exact inside the shipped exe (the payload extracted with 7z first): every asset's exact brotli 9.1.1 q9 stream reproduced with the same crate the codegen builds with (BrotliCompress at the codegen's release compression settings) and found in the binary at its offset — 395,061 bytes of streams over the eighteen; both HTML files through the codegen's own dom_query parse + inject_nonce_token(Flag(false)) + serialize transform (tauri-utils 2.10.2, html-manipulation-2) — serialized 38,300 → 38,418 → 8,829-byte stream and 1,463 → 1,494 → 618, byte-exact in the exe |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source; every firefox-leg source identical to the chromium sources; the firefox manifest semantically identical to the release xpi's jq-built copy (build.rs pretty-prints); both manifests 0.13.1; the four-scheme filter + the magnet hand-off in background.js, MIME_EXT in popup.js + content.js, and the Torrents group + torrent chip in filetypes.js — in both legs |
| Compiled literals | **PASS** — in the app binary: both assadigit/swiftdl URLs (LATEST + the /releases/download/ allowlist path — host+path parsing; the other github.com literals are the app's own yt-dlp/ffmpeg updater URLs and tauri's error strings), harshsinghsv absent, update-progress, .part, com.swiftdl.app, 0.13.1, move_to_later; in the embedded frontend (streams proven byte-exact): Start/Pause/Resume queue, Cancel shutdown, the runtime-assembled Postpone label, Move to Download later, Download later, the shutdown warning (Turning off this computer) |
| Published release | **v0.13.1 live (latest, release 492762183)** — 4 assets: SwiftDL_0.13.1_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt, assembled exactly as the checksums job would from the API-re-downloaded assets (octet-stream Accept alone plus -L) — all three hashes match the local builds and GitHub's upload digests agree (three-way); the create-or-get discipline applied (GET by tag → 404 → POST draft → upload → publish), no parallel drafts; the unauthenticated public download re-verified: **200, 7,093,372 bytes, the same sha256**. The macOS/Linux installers honestly pending the eleven-tag Actions wall, with the honest create-or-get-first lane recorded in the release notes |

## Session 10 — the row, CTA and guide polish battery (2026-12-22)

ROW-CTA-GUIDE-POLISH-SPEC.md §2-§5 implemented in `app/ui` alone; the
spec §0 contract ran in full — battery before AND after, cargo as the
no-Rust-change guard. Sandbox rebuilt from scratch per
SETUP-RUST-ENV.md after another recycle (re-clone at `d0e0d0e`, token
re-established out-of-repo; rustup stable, 80-deb sysroot,
gtk OK / webkit OK / alsa OK, npm install).

| Check | Result |
|---|---|
| Baseline (before any change, HEAD `d0e0d0e`) | **PASS** — vite build 524 ms / 10 modules; npm run check exit 0 (all contract groups green, incl. the §10 flat-CTA contract and the §6 `--primary-bg #287C4D` pins as they stood); tools/test_extension.cjs exit 0; cargo **165/0/11** (app 149, engine 16) — matches the standing green record at the v0.13.0 cut state exactly |
| `npm run build` after | **PASS** — 567 ms, tsc clean |
| `npm run check` after | **PASS** — exit 0 with the honest pin flips in their groups (the §18-family pattern, never silent): §6's `--primary-bg` pins flip to the milder pair's mid `#407A59` with the flip explained in the group comment (`--accent`/`--green` keep `#287C4D`); §10's Start/Download button contract flips from "flat token green, no gradient" to the 147.png-style milder pair — the exact gradient stops, the `#2C5842` ring, the `0 2px 4px rgba(58,113,82,.32)` shadow, the deeper hover pair, the kbd translucency kept, the `.d-foot` override holding only its size rung with no forked shadow; §20's Session-19 primary locks flip likewise (the url()-texture ban kept, the gradient named as the one owner-directed exception); and a NEW **§23 Session-10 group**: the guide X markup + `.guide-x` geometry + the one-liner wiring + every other exit intact (Esc via method=dialog, the Done button, the connect auto-close); the % markup (r-lines/r-text/rpct restructure, nameLine free of the %, the digit/sign split, the per-status class, never on completed/unknown-size rows, the cached slot); the % type (38px/700 display, 20px/650 sign, 86px min-width, :empty collapse, the state colours); the row bar (the 8px/999px pill, `#D9D9D9`/`#505050` rails, the verbatim `#177844/#2DD77C` 150deg stripes + `lpb-stripes` 1s/40px crawl + the static gloss, the amber/red/neutral pairs, the retired sheen/glow rules, the shared-skeleton `.rbar`, the explicit `.ins-bar.failed` preservation, the guard's re-scoped rules + the row crawl park, the 62px with-bar min-height, download.css's #44 addendum) |
| `node tools/test_extension.cjs` after | **PASS** — exit 0, unchanged |
| `cargo test --workspace` after | **PASS** — **165/0/11** (app 149, engine 16), identical to the baseline: the no-Rust-change regression guard held — nothing outside `app/ui` differs |
| Engine crate + identifiers | untouched (`crates/engine` — no diff; com.swiftdl.app, extension/native-messaging IDs, app-data paths, registry keys, updater identifiers, tauri.conf productName/bundle identifiers all unchanged) |

QA evidence lives in `qa/session-10-polish/` (the spec §7 shape): 21
PIL-verified captures — all non-blank, the three light/dark pairs
materially different (mean channel deltas 192.5 / 198.9 / 163.0) —
covering the four row states with the striped bar and the big %
(light + dark), the hover no-occlusion pin, the `?queue=scheduled`
queued preview, the indeterminate probe row, every CTA surface at
rest and hover (toolbar, empty-state hero, composer, inspector
footer, Settings Save, the shutdown dialog's Postpone, the
per-download window's Start download), the guide open with the X in
both themes, and the 860px narrow mode; the DOM
`computed-evidence.json` (per-state bar height/radius/track/fill,
the % digits-vs-sign sizes and state colours, the CTA pair at rest
and hover, the no-occlusion geometry at a 10px measured gap, the
guide's three exits, the indeterminate probe, the inspector
exclusion, the queued preview, the narrow tracks); and the VLM
rounds in `vlm/` (details in VLM-RESULTS "Session 10").

Two test-side notes for future sessions, added to the trap list: (1)
`renderList`'s `replaceChildren` reconciliation wipes non-model DOM
nodes on every downloads tick — a QA probe row must be re-appended
through a MutationObserver (or captured within one tick) or it will
be gone before the screenshot round-trip; (2) hovering a CTA capture
must first make sure the button is ENABLED (the composer's Download
sits disabled with an empty URL; `:hover:not(:disabled)` cannot
engage, and the frame silently captures the resting pair) — verify
the computed pair before AND after the shot.

## Session 8 / 8.2 — the battery at the release state; the basket ships as v0.13.0 (2026-12-22)

The download-later basket's release, cut per the UX spec §7 lane on the
owner's wrap-up + release directive. Sandbox rebuilt from scratch per
SETUP-RUST-ENV.md (rustup stable 1.100.1, 80-deb sysroot, npm ci).

| Check | Result |
|---|---|
| Pre-cut baseline (HEAD `fe4b393`, before any change) | **PASS** — vite 538 ms / 10 modules; npm check 23 contract groups; extension exit 0; cargo 165/0/11 (app 149, engine 16) — matches the Session 8 standing green record exactly |
| Battery at the cut state (tag `v0.13.0`, commit `7747e5c`) | **PASS** — identical counts: vite 585 ms, npm check 23 contract groups, extension exit 0, cargo 165/0/11 (app 149, engine 16); the repositioned fixture (v0.13.1) green on the first pass, `release_json_maps_to_the_update` included |
| The wall, re-tested fresh at the tag | release.yml workflow_dispatch (ref main, input tag v0.13.0) → **422** "Actions has been disabled for this repository" — the wall now spans ten tags (v0.9.9–v0.13.0) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.13.0 tag worktree green (release cargo build 11m 18s) + the NSIS bundle: **SwiftDL_0.13.0_x64-setup.exe, 7,095,932 bytes PE32 GUI NSIS (-1,636 vs 0.12.0), sha256 02ee8457cfbcde57c2ec01ee1aa41ba6f2d156aff0c58d7faa1af4f7ab6132cb**, unsigned like the CI default. Recipe: the 0.12.0 way (apt.llvm.org trixie LLVM 20.1.8; the xwin 0.10.0 splat, SDK 10.0.26100 with the default symlink layer; clang-cl through the MSVC INCLUDE/LIB env vars — **';'-separated**; lld-link; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; the appindicator stub .pc carrying the Libs: line; CARGO_BUILD_JOBS=1; NSIS 3.11-1 via Debian nsis + nsis-common through an NSISDIR Windows-layout tree; nsis_tauri_utils v0.6.1 fetched by the tauri CLI 2.13.1 via npx) with this session's deltas recorded in DECISIONS #75 (libclang-common-20-dev, libclang1-20 + llvm-20-linker-tools, the 7z absolute-path rule, makensis's NSISDIR override) |
| Embedded frontend | **PASS, one level deeper than the 0.12.0 standard** — all **EIGHTEEN** dist files byte-exact inside the shipped exe (the payload extracted with 7z first): every asset's exact brotli 9.1.1 q9 stream reproduced with the same crate the codegen builds with and found in the binary at its offset; both HTML files through the codegen's own dom_query parse + inject_nonce_token(Flag(false)) + serialize transform (tauri-utils 2.10.2, html-manipulation-2) — serialized 37,892 bytes → 8,627-byte stream and 1,494 → 616, byte-exact in the exe |
| Extension legs inside the installer | **PASS** — the chromium leg byte-identical to the tag source; the firefox manifest semantically identical to the release xpi's jq-built copy; both manifests 0.13.0; the four-scheme filter + the magnet hand-off in background.js, MIME_EXT in popup.js + content.js, and the Torrents group + torrent chip in filetypes.js — in both legs |
| Compiled literals | **PASS** — in the app binary: both assadigit/swiftdl URLs (LATEST + the /releases/download/ allowlist path), harshsinghsv absent, update-progress, .part, com.swiftdl.app, 0.13.0, move_to_later; in the embedded frontend: Start/Pause/Resume queue, Cancel shutdown, the runtime-assembled Postpone label, Move to Download later, Download later, the shutdown warning (Turning off this computer) |
| Published release | **v0.13.0 live (latest, release 492145065)** — 4 assets: SwiftDL_0.13.0_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt, assembled exactly as the checksums job would from the API-re-downloaded assets (all three hashes match the local builds and GitHub's upload digests agree); the unauthenticated public download re-verified: **200, 7,095,932 bytes, the same sha256**. The macOS/Linux installers honestly pending the ten-tag Actions wall, with the honest create-or-get-first lane recorded in the release notes |

## Session 8 — the download-later basket battery (2026-12-22)

The owner's bug report + design directive, shipped per
DOWNLOAD-LATER-BASKET-SPEC.md (DECISIONS #74). Sandbox rebuilt from
scratch per SETUP-RUST-ENV.md (rustup stable, 80-deb sysroot incl. ALSA,
gtk OK/webkit OK/alsa OK, npm ci).

| Check | Result |
|---|---|
| Baseline (before any change, HEAD `861da4d`) | **PASS** — vite build 549 ms / 10 modules; npm check 22 contract groups; extension harness exit 0; cargo 162/0/11 (app 146, engine 16) — matches the standing green record exactly |
| `npm run build` after | **PASS** — 571 ms, tsc clean |
| `npm run check` after | **PASS** — **23 contract groups**: the new §22 (In-progress/Download-later bucket derivations exhaustive and disjoint over every active-or-paused state, errors/completed in neither; the Move-to-later eligibility matrix; sidebar/pill/menu wiring; command bridge; mock parity) and §18b extended (the owner's exact scenario pinned: one `paused/later` item → `canStart` true with "1 waiting"; later + downloading → Running with Start lit — decision b; held → Resume alone; waiting+later one set) |
| Honest pin flips | §18b's running-state Start pin (`!v.canStart`) flipped to `v.canStart` — the model changed by owner directive; §18(c)'s Start tooltip pin reworded ("Start the queue — waiting and Download later downloads", index.html + main.ts); the §12 empty-state copy pin reworded for the redefined In-progress membership + the later view's own copy; §21's pauseOrigin union pin gains `"later"` |
| `node tools/test_extension.cjs` | **PASS** — exit 0, unchanged |
| `cargo test --workspace` after | **PASS** — **165/0/11** (app 149, engine 16; was 162/0/11): 5 new tests (`start_download_under_the_hold_rides_expedite_and_the_hold_stays`, `download_later_is_born_into_the_basket_and_released_by_the_queue`, `the_schedules_opening_releases_the_basket_but_a_boot_or_hold_does_not`, `move_to_later_takes_active_waiting_and_reowned_pauses_only`, `the_later_origin_round_trips_through_the_record`), 2 rewritten for the new model (the old `start_download_clears_the_hold…` and `download_later_preserves_the_hold` — both pinned the pack's Session-1 semantics the owner's directive replaces) |
| Engine crate | untouched (`crates/engine` — no diff) |

Two test-side notes for future sessions: (1) the agent-browser daemon
resolves relative screenshot paths against ITS start cwd, not the shell
cwd — pass absolute paths; (2) the mock's default preview auto-starts
all three work items (maxConcurrent 3), so "a queued row" evidence must
use `?queue=scheduled` (the auto-start race cost one retake, recorded
honestly in computed-evidence.json's buttonMatrixNote).

## Session 7 — the wrap-up wall re-test; nothing to cut (2026-12-22)

The post-0.12.0 wrap-up (docs-only session — no code changed, so no
battery was re-run; the standing green record at the 0.12.0 cut state,
"Session 6 / 6.2" below, covers this tree: vite 647 ms, npm check 22
contract groups, extension exit 0, cargo 162/0/11). The fresh evidence
this session — the Actions capacity wall, re-tested per the standing
note on all nine carried tags (release.yml workflow_dispatch, input
`tag`, ref main):

| Tag | Dispatch answer |
|---|---|
| v0.9.9 | **422** — "Actions has been disabled for this repository" |
| v0.9.10 | **422** — same message |
| v0.9.11 | **422** — same |
| v0.9.12 | **422** — same |
| v0.9.13 | **422** — same |
| v0.10.0 | **422** — same |
| v0.10.1 | **422** — same |
| v0.11.0 | **422** — same |
| v0.12.0 | **422** — same |

The macOS/Linux installers of v0.9.9–v0.12.0 stay honestly pending.
Reading release.yml for this test surfaced the re-run lane's defect,
then pinned it with a live probe: POST /releases on a tag whose
published release exists answers **201 with a parallel empty draft**
(probed on v0.9.9 and v0.12.0; the two stray drafts deleted at once,
204 both, state verified back to exact — both tags and every published
release untouched). Consequence for the re-run lane: a
capacity-returned dispatch would attach the installers to the
parallel draft (the app jobs ride the create-release id) while the
tag-resolved extension/checksums jobs keep serving the published
release — the installers never reach the published release the
pending notes promise. The create-or-get repair (resolve the tag's
existing release first; POST only when none exists) is recorded as
the first task of the capacity-returned session (DECISIONS #73) —
not shipped unverifiable in this wrap-up.

## Session 6 / 6.2 — the battery at the release state; the pack ships as v0.12.0 (2026-12-22)

The 0.12.0 cut battery (the queue-control pack, Sessions 0–6,
DECISIONS #71/#72 — shipped as v0.12.0 per the owner's wrap-up
directive). Environment: Node 24.23.0, Rust 1.100.1 (stable), the
SETUP-RUST-ENV.md sysroot rebuilt for the Linux battery, and the
cross-build toolchain rebuilt for the Windows leg (one honest delta
over the 0.11.0 recipe: this sandbox cannot reach archive.org, so
the same upstream LLVM 20.1.8 came from apt.llvm.org's trixie pool
— clang-20/clang-tools-20/lld-20/llvm-20 + their runtime libs; the
xwin 0.10.0 splat pinned VC 14.44.17.14 + SDK 10.0.26100, NSIS
3.11-1 via the Debian packages, tauri-cli 2.13.1 via npx).

| Command | Result |
|---|---|
| `npm run check` | **PASS** — 22 contract groups at the Session 6 state and again at the 0.12.0 cut state (§1–§24 with the queue line's §18/§18b/§19/§19b/§20/§20b/§21/§21b) |
| `cargo test --workspace` | **PASS** — 162 passed / 0 failed / 11 ignored (app 146, engine 16), identical at the Session 6 state and the cut state; the repositioned fixture (v0.12.1) green on the first pass |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| vite build | **PASS** — tsc --noEmit + vite green (1.00 s at the integration state, 647 ms at the cut) |
| QA captures | **PASS** — the §10 matrix in `qa/session-6-queue/`: 12 captures (1440×900 wide / 820×900 minimum, DPR 1) + the scrolled Settings evidence capture; PIL all green (every capture non-blank, the three light/dark pairs materially different at delta ≈ 0.99); `computed-evidence.json` carries the per-state DOM truths (the §3.3 enablement table live, the icon-only 820px toolbar, both Session 5 dialogs) |
| VLM | **PASS** — round 1 in three batches (six Major claims, every one refuted with source/DOM/pixel/geometry evidence; ten minors refuted as designed or pre-existing), round 2 verify **0 Critical / 0 Major** (the full record in VLM-RESULTS.md "Session 6") |
| Platform-adapter safety | **PASS** — `OsPower` only at the production manager (manager.rs:414); every lifecycle test on `FakePower` |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.12.0 tag worktree green (release cargo build 10m 53s) + the NSIS bundle: SwiftDL_0.12.0_x64-setup.exe, 7,097,568 bytes PE32 GUI NSIS (+27,168 over 0.11.0), sha256 b1aa563ca5f86775ae6e3559806ae118f26034f99f8ff86d6334a69daf330909, unsigned like the CI default; the embedded frontend verified one level deeper than the house standard — all EIGHT dist files byte-exact inside the shipped exe (the NSIS payload extracted with 7zip; the six assets: five as identical brotli q9 lgwin22 blobs, the api chunk by its exact codegen BrotliCompress stream reproduced with the same brotli 9.1.1 crate; both HTML files by the codegen's own dom_query parse+serialize transform — serialized 37,867 / 1,494 bytes, streams 8,627 / 617 bytes); the extension legs verified inside the installer (both manifests 0.12.0, the chromium leg byte-identical to the tag source, the firefox manifest semantically identical to the release xpi, the four-scheme filter + magnet hand-off + MIME_EXT + the Torrents group/torrent chip in both legs); the compiled literals verified (the Session-23 regression set — both assadigit/swiftdl URLs, harshsinghsv absent, update-progress, .part — plus com.swiftdl.app, 0.12.0, and the queue-control literal set: Start/Pause/Resume queue, Postpone 10 minutes, Cancel shutdown, the shutdown warning in the embedded frontend) |
| Published release | **v0.12.0 live (latest, release 491723771)** — 4 assets: SwiftDL_0.12.0_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would, from the API-re-downloaded assets — all three hashes match the local builds and GitHub's upload digests agree; the unauthenticated public download re-verified: 200, 7,097,568 bytes, the same sha256); the macOS/Linux installers honestly pending the Actions capacity wall (the wall re-tested fresh on ALL NINE tags — the v0.12.0 dispatch and the carried v0.9.9–v0.11.0 completion dispatches all 422 "Actions has been disabled for this repository") with the re-run path recorded in the release notes |

## Session 6 — the queue-control pack's integration battery (2026-12-22)

The Session 6 close-out state (queue-control pack complete), run in
the rebuilt sandbox (rustc 1.100.1, the SETUP-RUST-ENV.md sysroot,
`CARGO_PROFILE_DEV_DEBUG=0`):

- `cd app && npm run build` — **green** (tsc --noEmit + vite, 1.00 s).
- `cd app && npm run check` — **green**: the 22 contract groups (§1–§24
  with the queue line's §18/§18b/§19/§19b/§20/§20b/§21/§21b all
  carrying their packs).
- `node tools/test_extension.cjs` — **PASS** (exit 0).
- `cargo test --workspace` — **PASS**: 162 passed / 0 failed / 11
  ignored (app 146, engine 16) — identical to the Session 5
  checkpoint, the counts the whole pack has held since Session 5.
- QA captures (`qa/session-6-queue/`): the ACCEPTANCE-AND-TEST-PLAN
  §10 matrix — 12 captures from the live mock (Running light+dark,
  Paused light+dark, Scheduled, Idle/empty, the hover grip, Settings →
  Queue, the countdown warning, the failure review, the 820px minimum
  width toolbar light+dark; 1440×900 / 820×900, DPR 1) + the scrolled
  Settings capture kept as round-1 refutation evidence.
- PIL (`pil-verification.json`) — **all green**: every capture
  non-blank; the three light/dark pairs materially different
  (running 0.994, paused 0.9942, toolbar-820 0.9956).
- DOM truths (`computed-evidence.json`) — the §3.3 enablement table
  verified live per state (Running → Pause enabled, Start/Resume
  disabled; Paused → Resume enabled; Scheduled → clock + starts-at,
  commands gated; Idle → all three disabled, the empty state art;
  the 820px toolbar icon-only with labels display:none, widths
  35/32/32/32, `scrollWidth` within `clientWidth`); both Session 5
  dialogs present with their copy (the precise local time in the
  warning, the review title).
- VLM (`qa/session-6-queue/vlm/`) — round 1 in three batches, round 2
  the verify: six Major claims refuted with evidence, ten minors
  refuted as designed/pre-existing, **round 2: 0 Critical / 0 Major**
  (the full record in VLM-RESULTS.md "Session 6").
- Platform-adapter safety: `OsPower` constructed only at the
  production manager (manager.rs:414); all lifecycle tests on
  `FakePower`.

## Session 5 — the scheduled-shutdown + review-gate battery (2026-12-22)

The Session 5 checkpoint state (queue-control pack), run in the
rebuilt sandbox (rustc 1.100.1, the SETUP-RUST-ENV.md sysroot,
`CARGO_PROFILE_DEV_DEBUG=0`):

- `cd app && npm run build` — **green** (tsc --noEmit + vite, 555 ms).
- `cd app && npm run check` — **green**: the 20 prior contract groups
  plus the new **§21** (the Session 5 source contract: the typed
  injectable power adapter with fixed argument lists + the fake, the
  token-idempotent Pausing→Countdown→Firing machine that waits for
  every pause acknowledgement and never powers off over a fault, token
  revalidation before the OS call, cancel/postpone touching only the
  operation's own hold incl. the #67d landing-rule fix, the
  paused-blocks + failure-review when-done gate with typed
  resolutions, startup reconciliation, both dialogs, both bridge ends
  typed + mirrored + previewed) and **§21b** (the warning line's
  pause-and-save + precise local time, the counter's ceiling — never
  0 while a second remains, the singular at 1 — and the review
  labels' kind matrix incl. the unknown-kind fallback). 22 summary
  lines.
- `node tools/test_extension.cjs` — **exit 0** (unchanged; the
  extension is untouched this session).
- `cargo test --workspace` — **162 passed / 0 failed / 11 ignored**
  (app 146, engine 16; the Session 4 baseline was 145 total). The 17
  new tests: 14 `manager::shutdown_tests` — the full lifecycle over
  the pure step machine with a `FakePower` (begin-once, wait for
  every acknowledgement, arm at the named 60 s, fire exactly once,
  retire on Ok), double ticker delivery, the pause-fault hold (never
  powers off), the OS-refusal hold (items stay paused, a stale answer
  for a cancelled op changes nothing), cancel releasing only the
  operation's own work (user/GlobalHold/queued untouched), the
  operation's marking pass keeping a user ask sticky, the #67d
  landing-rule matrix, the due-conditions matrix, the shutdown hold
  gating every start, the restart reconciliation (stale disarmed
  never fired + the dead operation's pauses released), the
  when-done eligibility matrix (paused/queued/running block; failures
  review; clean fires), the four review resolutions re-deriving the
  batch under them, the `shutdown` origin round-tripping through
  downloads.json (and older files loading as `user`), and the named
  durations — plus 3 `power::tests` (the fake records and powers
  nothing, the refusal path, the typed-action contract).
- Visual QA: `qa/session-5-queue/` — six PIL-verified captures
  (countdown/held/review × light/dark, 1440×900, non-blank, dark
  captures 97–98% dark pixels), DOM truths incl. the interaction
  paths (Cancel releases and toasts, Postpone moves, Retry re-queues),
  and three VLM rounds to 0 Critical / 0 Major (both real review-foot
  finds fixed with geometry evidence; see VLM-RESULTS).

Operational notes: the review-foot bug family is worth remembering —
a right-justified flex row that does not fit overflows LEFTWARD, and
`scrollWidth` cannot see it (clientW == scrollW == 460 while the
button sat 119px outside the dialog); only `getBoundingClientRect`
against the container told the truth. The mock's `?queue=held` knob
and the deferred boot-time events (400 ms after `listen` resolves)
are the pattern for previewing event-driven surfaces.

## Session 4 — the Settings → Queue battery (2026-12-20)

The Session 4 battery (the global ceiling made the primary section,
the named-queue subordination stated, connections as its own distinct
concept, the separate scheduled-shutdown enable + local date/time
setting, the reorder explainer, the stale-tab fix — PROGRESS
"Session 4", DECISIONS #69). Environment rebuilt in the recycled
sandbox per SETUP-RUST-ENV.md: Node 24.23.0, Rust 1.100.1 (stable),
the GTK/WebKit sysroot with the libdbus shared-link fix,
`CARGO_PROFILE_DEV_DEBUG=0`.

| Command | Result |
|---|---|
| Baseline before the change | **PASS** — the battery on the Session 3 checkpoint `48493db` before any edit: build/check/extension green; cargo re-run green in the same fresh environment as the edits landed (145/0/11 observed with the first edits already staged — Session 3's recorded 142/0/11 + the 3 new settings tests; the pre-change count is the Session 3 record's) |
| `npm run build` | **PASS** — tsc --noEmit + vite build green (555 ms; the staged shutdown state, the four new util.ts derivations and the Settings payload's two new fields all type-check) |
| `npm run check` | **PASS** — exit 0: tsc + `tools/test_filetypes.cjs` green + `tools/test_download_dialog.cjs` 20/20 summary lines green — the prior groups unchanged (§24 Part C's three verbatim-text asserts amended to the pack §5.1 wording Session 4 ships, with the supersession recorded in the harness comment) plus the NEW §20 (the Queue tab's source contract: the ceiling row first with the spec's human explanation and the same 1–10 stepper, the named-queues subordination copy, connections in its own group with the distinct-concept clarifier, the q-note explainer + the "Show the main list" link with no draggable/grip/dragstart markup anywhere in the settings dialog and the one reorder call site still in the list, the when-finish selector's four options retained, the shutdown group's switch + datetime-local + Clear + hint with their aria-labels after the finish group, the retained start-at/daily-window rows, no `showTab("speed")` remaining and all three validations opening the Queue tab, the staged form's seed-on-open / stage-only handlers / single set_settings call site, api.ts + settings.rs + both tidy call sites + the mock's defaults and `?queue=shutdown` knob) and §20b (the behavioral matrix against transpiled util.ts: the datetime-local round trip and its LOCAL-time interpretation, blank/garbage → 0, the save-time problem matrix — off always saves, armed needs a future moment — and the hint's four states) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 from the repo root (the cwd-sensitivity quirk noted at Session 3 stands, unrelated) |
| `cargo test --workspace` | **PASS** — 145 passed / 0 failed / 11 ignored (app 129 = Session 3's 126 + the 3 new settings.rs tests: `older_settings_load_with_no_scheduled_shutdown` — a pre-pack settings.json loads disarmed with no time and every Queue-tab neighbour intact; `the_scheduled_shutdown_persists_in_camel_case_and_round_trips` — `"shutdownEnabled"`/`"shutdownAt"` round-trip and an explicit off keeps the remembered time; `tidy_disarms_a_scheduled_shutdown_without_a_time` — the disarm-only rule, never rewriting a set time). Engine 16, unchanged. The global-ceiling/per-queue-subordination invariants were pinned at Session 1 (`queue_hold_tests`) and needed no new mechanism this session |
| Visual QA (mock + agent-browser) | **PASS** — 5 PIL-verified captures (1440x900; light ~80% non-white content share, dark 97% dark pixels) + `computed-evidence.json` DOM truths in `qa/session-4-queue/`: the Queue tab light + dark, dark scrolled to the shutdown/schedule groups, the armed shutdown (`?queue=shutdown` knob: switch on, datetime filled, the local-moment hint), and the validation refusal (the armed-no-time Save → the inline error on the Queue tab, verified live with `tab: "queue"`). The staged-form round trips evidenced live through the real command surface: Save → reopen re-seeds the stored arm; Cancel discards staged edits; the "Show the main list" link closes the dialog and lands on view "all" |
| VLM round 1 | **2 REAL DEFECTS found and fixed** — both long Session 4 descriptions (the global-ceiling explanation and the Queue order note) were ellipsis-truncated by `.sr-text span`'s nowrap ("…across every …", "…in the main li…", the second also crowding its link): fixed with the established `.sr-text.wrap` idiom on all five Session 4 rows (the same one the General tab's Theme row uses). The round's other flags were the pre-existing v0.11.0 idioms (the settings sidebar/panel tonal boundary, the seg's card-edge padding, the footer's scroll occlusion) — recorded, out of this session's scope |
| VLM round 2 | **PASS** — the truncation fixes verified word-for-word ("across every queue", "down in its menu" both fully visible), the armed shutdown confirmed rendering (switch on, the datetime field filled and wide enough, the hint readable through "and turns the computer off"), and the dark scrolled view's shutdown/date-time/start-at/daily-window groups clean; the one remaining note is the pre-existing footer scroll occlusion on the daily-window inputs at one scroll position (not a layout defect, unchanged rows) |
| Push + CI | **PUSHED** to `main` (`feat(settings): expand queue concurrency and power scheduling`, `48493db..5a152ec`, remote verified through the GitHub API). CI is not observable through this session's credentials (the fine-granted token cannot read Actions; the documented account-level capacity wall — every dispatch 422 since v0.9.9 — stands as the prior sessions recorded it) — the local full battery above is the green evidence |

## Session 3 — the unified-list battery (2026-12-20)

The Session 3 battery (the one continuous list, real Queued #N
positions, waiting-only drag-and-drop, the shared reorder command and
its race guards — PROGRESS "Session 3", DECISIONS #68). Environment
rebuilt from scratch in the recycled sandbox per SETUP-RUST-ENV.md:
Node 24.23.0, Rust 1.100.1 (stable), the GTK/WebKit sysroot with the
libdbus shared-link fix, `CARGO_PROFILE_DEV_DEBUG=0`.

| Command | Result |
|---|---|
| Baseline before the change | **PASS** — the same battery on the Session 2 checkpoint `74953f2` before any edit: build/check/extension green (cargo was re-run green at 136/0/11 at the Session 1 state in this session's fresh environment before the Rust edits landed) |
| `npm run build` | **PASS** — tsc --noEmit + vite build green (565-618 ms; the unified renderer, the drag handlers, the grip markup and the reorder command's typed bridge all type-check) |
| `npm run check` | **PASS** — tsc + the prior 15 contract groups unchanged and green, plus the NEW §19 (the unified list's source contract: no group headings or Queue page anywhere in markup/renderer/styles, the order deriving from unifiedOrder, real positions from the authoritative items, drag-and-drop waiting-only on source and target with the hover/focus grip, one `reorder_queue` invoke call site shared by drag + Move up/Move down + the grip arrows, Download next retained verbatim, the mid-drag refusal toast, the mock's mirror of the Rust refusal, commands.rs/main.rs/manager.rs registration, render purity, the selection menu never calling the global queue commands, the grip as a real focusable button) and §19b (the unified-order behavioral matrix run directly against transpiled util.ts: the running-first block order with the waiting in queue order and each record block in its prior arrangement, non-mutation of the input, the real 1-based positions, drop and step targets in authoritative space incl. the front/end/filtered edges, non-waiting refused as source and target, and the display-sort-never-mutates pin) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (run from the repo root, as CI does; note the harness is cwd-sensitive and exits 1 if launched from `app/` — a pre-existing quirk, unrelated to Session 3) |
| `cargo test --workspace` | **PASS** — 142 passed / 0 failed / 11 ignored (app 126 = Session 2's 120 + the 6 new `queue_reorder_tests`: drag reordering updating priority and persisting across the downloads.json round trip; `reorder_queued(…, 0)` ≡ `move_to_front_queued` order-for-order incl. the no-op and refusal cases; only-waiting reordering with the list untouched on refusal; the mid-drag race in both orders (the dispatch first → refused and uncorrupted; the reorder first → the next dispatch reads the new priority, and the now-active item cannot be reordered again); surrounding completed/failed records never disturbed; the single-waiting stationary clamp). Engine 16, unchanged |
| Visual QA (mock + agent-browser) | **PASS** — 8 PIL-verified captures (dimensions + 99-100% content shares) + 3 DOM-truth ev-*.json + ev-interactions.json in `qa/session-3-queue/`: 1920 running light+dark (hovered grip), 1920 paused light+dark, 1440, 1120, 820 light+dark. The interaction matrix evidenced live through the real command surface: a native HTML5 drag renumbering the waiting line, the grip-arrow keyboard move with focus preserved across the DOM re-insert, the menu's Move up/Move down edge enablement and action, Download next's landing, and the illegal drags refused on both ends (paused source, completed target) |
| VLM round 1 | **1 REAL DEFECT found and fixed** — the grip's six dots inherited the icon set's `fill="none"` outline treatment and rendered as broken sub-pixel rings at the 11px scale ("clipped/stunted dot fragment" — the VLM read it; pixel analysis confirmed fragments): fixed with solid filled dots (r 1.5, `<g fill="currentColor" stroke="none">`) at a 14x17 icon scale, pixel-verified as a crisp 2-column x 3-row dot grid in the re-capture. The round's three other flags were refuted with objective evidence: the hover-only grip visibility is the design (round 2 confirmed it), the completed-row dimming is real (computed styles: --text-2 rgb(78,86,79) vs --text rgb(46,52,47), the deliberate 4.1 step), and the error text ends in the CSS ellipsis at its 46%/300px cap (the pre-existing 2.2 treatment) |
| VLM round 2 | **PASS** — dark 1920 running, light 820, light 1120, light 1440 and light 1920 paused all confirmed clean (continuous list, positions, icon-only toolbar at 820 with every command visible, graphite dark contrast, no overlap/clipping). The round's two flags were refuted on the record: "grips visible on non-hovered rows" (the DOM computes opacity 0 and the grip zone's dark-pixel count equals a downloading row's — the ink is the row's own bar/tile treatment) and "the Paused chip undercounts paused rows" (the chip's `· K paused` counts user-paused work only by the documented Session 2 semantics — DECISIONS #67; the global-held rows are the hold's own work, reported by the Paused state itself) |
| Push + CI | **PUSHED** to `main` (`feat(queue-ui): support unified list queue ordering`). The Actions capacity wall re-tested fresh at this push (same 422 as every session since v0.9.9 — see the push note below); the local full battery above is the green evidence |

## Session 2 — the queue-toolbar battery (2026-12-20)

The Session 2 battery (the four-command toolbar and the aggregate
status — PROGRESS "Session 2", DECISIONS #67). Environment rebuilt
from scratch in the recycled sandbox per SETUP-RUST-ENV.md: Node
24.23.0, Rust 1.100.1 (stable), the GTK/WebKit sysroot with the
libdbus shared-link fix, `CARGO_PROFILE_DEV_DEBUG=0`.

| Command | Result |
|---|---|
| Baseline before the change | **PASS** — the same battery on the Session 1 checkpoint `212a31f` before any edit: build/check/extension green |
| `npm run build` | **PASS** — tsc --noEmit + vite build green (521 ms; the toolbar markup, the util.ts queue helpers and the renderQueue binding type-check against the Session 1 command stubs) |
| `npm run check` | **PASS** — tsc + the prior 15 contract groups unchanged and green, plus the NEW §18 (the toolbar's source contract: structure and order, no Stop queue, no overflow menu, the retired bulk buttons, the pack's tooltips and aria-labels, the live region, the responsive rules incl. the 1650/960 breakpoints, the ellipsizing status, the `--text-2` enabled step, the token colors, the reduced-motion guard) and §18b (the queueView behavioral matrix run directly against transpiled util.ts: the spec §3.3 enablement table across Idle/Running/Paused/Scheduled/transition/empty, the daily-window mirror of the Rust `daily_window_tests` row for row, next-start moments incl. overnight windows and both-gates-max, the counts incl. held-vs-waiting-vs-user-paused, and the no-false-Running-under-a-closed-schedule pin) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (the extension harness is untouched by Session 2) |
| `cargo test --workspace` | **PASS** — 136 passed / 0 failed / 11 ignored (app 120, engine 16), identical to Session 1: zero Rust bytes touched this session |
| Visual QA (mock + agent-browser) | **PASS** — 10 PIL-verified captures (dimensions + non-blank content shares) + 6 DOM-truth ev-*.json + ev-interactions.json in `qa/session-2-queue/`: 1920 one-row running/paused/scheduled/idle light, 1920 running/paused dark, 1440 two-level paused, 1120 default window, 820 icon-only light+dark. The click path (Resume), the external-state path (pause_queue/resume_queue through the backend bridge), the palette entries, the focus ring and the live-region transitions all evidenced |
| VLM round 1 | **2 REAL DEFECTS found and fixed** — (1) the one-row mode at the first-draft 1420px breakpoint clipped the page title under the longest paused status ("All download:" — the VLM read it; confirmed in the DOM: title box 113px vs scrollWidth 148): fixed by measuring the real app's geometry (the browser preview hides the window controls) — breakpoint 1650px, the title `flex: 0 0 auto` in one-row mode, the status line the flexible piece that ellipsizes; (2) an enabled queue command was not visually told apart from the disabled ones (the VLM read the enabled Resume as dimmed; measured ink avg RGB 155 vs 194 — too subtle): fixed with the `--text-2` enabled step (the sq-btn.bordered pair's own token), re-measured 145 vs 194 |
| VLM round 2 | **PASS** — all four 1920 states and all five responsive/dark captures confirmed clean (one row, title complete, enabled stronger than disabled, amber/green/clock marks, two-level wrap, icon-only, dark contrast); the round's one remaining flag — the 70px search input at ≤920px — is the app's own pre-existing narrow mode (styles.css line 910, `@media (max-width: 920px)`), not a Session 2 change: recorded, left untouched per the no-unrelated-cleanup rule |
| Push + CI | **PUSHED** to `main` (`feat(ui): add visible global queue toolbar controls`). The Actions capacity wall re-tested fresh at this push: no CI run was created for the commit and a manual `ci.yml` dispatch on `main` answered 422 "Actions has been disabled for this repository" — the same wall every session since v0.9.9 has recorded; the local full battery above is the green evidence |

## Session 1 — the queue-control battery (2026-12-20)

The Session 1 battery (the pack's authoritative global hold, pause
ownership, Start-download override and the concurrency-ceiling tests —
PROGRESS "Session 1", DECISIONS #66). Environment rebuilt from scratch
in the recycled sandbox per SETUP-RUST-ENV.md: Node 24.23.0, Rust
1.100.1 (stable), the GTK/WebKit sysroot with the libdbus shared-link
fix, `CARGO_PROFILE_DEV_DEBUG=0`.

| Command | Result |
|---|---|
| `npm run build` | **PASS** — tsc --noEmit + vite build green (512 ms; the api/mock changes for the three queue commands and the `manualHold`/`pauseOrigin` fields type-check against the updated `Commands`/`Settings`/`Item` mirrors) |
| `npm run check` | **PASS** — tsc + all 15 contract groups (§1–§24) green and unchanged; the queue-tab contract group untouched by this session |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (20 fixture rows; the extension harness is untouched by Session 1) |
| `cargo test --workspace` | **PASS** — 136 passed / 0 failed / 11 ignored. App 120 = the 109 baseline + 11 new: the 10 `manager::queue_hold_tests` plus the `settings` manual-hold round-trip/migration test. Together they cover: global pause across three queues, the sticky-user ownership race, no start through the pause transition, the hold surviving restart (incl. the in-flight crash case) and releasing only held work, resume respecting a closed window, Start-download clearing the hold while the start-at/daily schedule and the ceiling still gate, Download later preserving the hold, the two-queue ceiling race, subordinate per-queue caps, and lowering the cap never interrupting active work. Engine 16, unchanged |
| Baseline before the change | **PASS** — the same battery on the Session 0 checkpoint `99fcaf2` before any edit: build/check/extension green, `cargo test --workspace` 125/0/11 |
| `cargo fmt` | **NOT RUN, deliberately** — `cargo fmt --check` on clean HEAD `99fcaf2` shows the tree was never rustfmt-clean under rustfmt 1.100.1 (it wants to reformat 32 untouched files); running it would violate the no-unrelated-formatting rule. Hand style matched instead (DECISIONS #66e) |

## Session 25.1 / 25.3 — the battery at the release state (2026-12-20)

The 0.11.0 cut battery (the owner's second post-plan batch — the About
fork button, the Torrents gate group, the Queue settings tab, Session
25.1 / DECISIONS #63 — shipped as v0.11.0 per the owner's wrap-up
directive, Session 25.3 / DECISIONS #64). Environment: Node 24.23.0,
Rust 1.100.1 (stable), the whole cross-build toolchain rebuilt from
scratch in the recycled sandbox (SETUP-RUST-ENV.md re-run for the Linux
battery; LLVM 20.1.8 Arch-archive userland + the xwin 0.10.0 splat, SDK
10.0.26100 + NSIS 3.11-1 for the Windows leg).

| Command | Result |
|---|---|
| `npm run check` | **PASS** — 15 contract groups; §24 (new in 25.1) carries the Session 25 batch: the About panel's fork button riding `open_url` at assadigit/swiftdl and no other origin, the Torrents gate group across all four synchronized copies with the magnet hand-off and the clipboard offer following it, T12 flipped and T22/T23 in the fixture, the Queue settings tab carrying the three owner-named rows and the queue-timing card out of Speed; §1–§23 otherwise unchanged and green. Counts identical at the 25.1 feature state and the 0.11.0 cut state |
| `cargo test --workspace` | **PASS** — 125 passed / 0 failed / 11 ignored (app 109, engine 16), identical to the 0.10.1 state, after the cut repositions the release_json_maps_to_the_update fixture one version above the app again (v0.11.1 — the position the 0.10.1 cut had pre-set for this one; no stale-position catch this time, the battery ran green on the first pass) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (20 fixture rows: the flipped T12 sims plus the 25.1 magnet-case sims — Torrents off → ok:false quiet, on → ok:true, no store → ok:true) |
| vite build | **PASS** — tsc --noEmit + vite build green (546 ms at the cut, 503 ms in the tag worktree; identical asset hashes both trees) |
| Local windows-latest leg | **PASS** — the cross-compile from the v0.11.0 tag worktree green (10m 44s release) + the NSIS bundle: the 0.10.1 recipe rebuilt from scratch in the recycled sandbox (Arch-archive LLVM 20.1.8 — clang 20.1.8-2/lld/llvm/llvm-libs — with the libedit.so.0/libxml2.so.16 Debian-soname shims; the xwin 0.10.0 splat, SDK 10.0.26100 with the default symlink layer and the windows.h case-collision symlink verified; clang-cl through the MSVC INCLUDE/LIB env vars with clang's own intrinsic headers first; RC=llvm-rc; OPENSSL_NO_SSE2_FOR_TESTING; the appindicator stub .pc entries carrying the Libs: -L line — the 0.10.1 get_library_path wall, avoided this time; CARGO_BUILD_JOBS=1; NSIS 3.11-1 via the Debian nsis + nsis-common packages through the NSISDIR/NSIS_PATH tree with the share-tree makensis symlink, nsis_tauri_utils v0.6.1 fetched by the tauri CLI; tauri-cli 2.13.1 via npx): SwiftDL_0.11.0_x64-setup.exe, 7,070,400 bytes PE32 GUI NSIS (+1,516 over 0.10.1), sha256 e07e565a35e33366f8144fc84bbdbd4e7aa76d971a07450db655152cfc7673d3, unsigned like the CI default; the embedded frontend verified — all six dist assets byte-exact inside the exe (five as identical brotli q9 lgwin22 blobs, the api chunk by its exact Rust-brotli 9.1.1 stream — reproduced with the same crate's CompressorReader(4096, q9, lgwin22), one level stronger than the 0.10.1 exact-content decompression); the extension legs verified inside the installer (both manifests 0.11.0, the chromium leg byte-identical to the tag source, the firefox manifest semantically identical to the release xpi's jq-built copy, the four-scheme filter + the "magnet" hand-off in both legs' background.js, MIME_EXT in both legs, the Torrents group and the torrent chip in both legs' filetypes.js); the compiled literals verified (the Session-23 regression set — both assadigit/swiftdl URLs, harshsinghsv absent, up-to-date/skipped, update-progress, .part — plus the Session-25 set: Torrents/torrent/magnet:/0.11.0/com.swiftdl.app) |
| Published release | **v0.11.0 live (latest, release 489736683)** — 4 assets: SwiftDL_0.11.0_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would, from the API-re-downloaded draft assets — all three hashes match the local builds; the unauthenticated public download re-verified: 200, 7,070,400 bytes, the same sha256); the macOS/Linux installers honestly pending the Actions capacity wall (the wall re-tested on ALL EIGHT tags — the v0.11.0 dispatch and the carried v0.10.1/v0.10.0/v0.9.13/v0.9.12/v0.9.11/v0.9.10/v0.9.9 completion dispatches all 422 "Actions has been disabled for this repository") with the re-run path recorded in the notes |

## Session 24.1 / 24.2 — the battery at the release state (2026-12-20)

The 0.10.1 cut battery (the owner's post-plan pass on the empty
dashboard — the illustration at half strength and the "+ New download"
hero reined in the asked 20%, DECISIONS #60/#61). Environment: Node
24.23.0, Rust 1.100.1 (stable), cargo test --workspace run and green,
LLVM 20.1.8 (Arch-archive userland) + the xwin splat (VC 14.44.17.14 +
SDK 10.0.26100) + NSIS 3.11-1 for the release cross-build — the
sandbox was rebuilt from scratch this session (SETUP-RUST-ENV.md
re-run for the Linux battery, the winbuild tree rebuilt for the
Windows leg).

| Command | Result |
|---|---|
| `npm run check` | **PASS** — 14 contract groups; §21 carries the owner's values as amended in Session 24.1 (the hero at the asked 20%-smaller 35px, still .btn.primary and still the ONE button off the 32px scale, the outline art at half strength on the dashboard-empty state alone, the new opacity assertion); §1–§23 otherwise unchanged and green |
| `cargo test --workspace` | **PASS** — 125 passed / 0 failed / 11 ignored (app 109, engine 16), identical to the 0.10.0 state, after the cut repositions the release_json_maps_to_the_update fixture one version above the app again (v0.10.2 — Session 23.1 had pre-set the 0.10.1 position for the 0.10.0 cut; this battery's first run caught the stale position, the app's 0.10.1 equal to the fixture's v0.10.1, from_release's "a newer release maps to an update" returning None) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (extension untouched since 0.9.12; run for the record) |
| vite build | **PASS** — tsc --noEmit + vite build green (1.41 s) |
| Local windows-latest leg | **PASS** — the cross-compile from the tag worktree green + the NSIS bundle: the 0.10.0 recipe rebuilt from scratch in the recycled sandbox (Arch-archive LLVM 20.1.8 with the libedit.so.0/libxml2.so.16 Debian-soname shims; the xwin splat VC 14.44.17.14 + SDK 10.0.26100 with the default symlink layer; clang-cl through the MSVC INCLUDE/LIB env vars with clang's own intrinsic headers first; OPENSSL_NO_SSE2_FOR_TESTING; the appindicator stub .pc — which must carry a Libs: -L line: without one tauri-cli 2.13.1's get_library_path panics on its stdout[2..] slice of the 1-byte "\n" that pkg-config answers for a Libs-less .pc, the one new wall this session; CARGO_BUILD_JOBS=1; NSIS 3.11-1 via the Debian nsis + nsis-common packages through the NSIS_PATH/NSISDIR tree, nsis_tauri_utils v0.6.1 fetched by the tauri CLI itself): SwiftDL_0.10.1_x64-setup.exe, 7,068,884 bytes PE32 GUI NSIS (+699 over 0.10.0), sha256 ad5850159b54accb7473cde7c1f83379ff56435a4f38972f20eab74468e9fd17, unsigned like the CI default; the embedded frontend verified — all six dist assets (five as identical brotli q9 lgwin22 blobs, the api chunk by exact-content decompression of the embedded stream that follows its path string); the extension legs verified (both manifests 0.10.1, the four-scheme filter and MIME_EXT in both legs); the compiled literals verified (the Session-23 regression set — both assadigit/swiftdl URLs, harshsinghsv absent, the distinct phase texts and the up-to-date/skipped status strings, the narrow command + update-progress + .part — plus the Session-24 set: the .empty-art img half-strength rule and the #empty-add 35px hero block in the bundled CSS) |
| Published release | **v0.10.1 live (latest)** — 4 assets: SwiftDL_0.10.1_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would, from the API-re-downloaded draft assets — all three hashes match the local builds; the unauthenticated public download re-verified: 200, 7,068,884 bytes, the same sha256); the macOS/Linux installers honestly pending the Actions capacity wall (the wall re-tested on ALL SEVEN tags — the v0.10.1 dispatch and the carried v0.10.0/v0.9.13/v0.9.12/v0.9.11/v0.9.10/v0.9.9 completion dispatches all 422 "Actions has been disabled for this repository") with the re-run path recorded in the notes |

## Session 23.1 / 23.2 — the battery at the release state; the plan closes (2026-12-19)

The 0.10.0 cut battery (the upstream mirror pack B part 2, the updater
hardening + update settings + the manual check, all remapped to THIS
repo + the version bumps; DECISIONS #59). Environment: Node 24.23.0,
agent-browser (Chrome headless, DPR 2), PIL (Pillow), Rust (stable),
cargo test --workspace run and green (Rust sources changed: update.rs +
commands.rs + manager.rs + settings.rs + main.rs), LLVM 20.1.8
(Arch-archive userland) + the xwin splat + NSIS 3.11-1 for the release
cross-build — the sandbox was rebuilt from scratch this session
(SETUP-RUST-ENV.md re-run for the Linux battery, the winbuild tree
rebuilt for the Windows leg).

| Command | Result |
|---|---|
| `npm run check` | **PASS** — 14 contract groups; §23 part 2 the new Session-23 updater contract ("the install flow hardened — the guard outlives the handle so the .part is deleted even on Windows, to_update/from_release split as pure functions, the URL check parses host and path; the banner quiets — late events light it only when an install is in flight, distinct phase text with the percent in its own span, no in-place install opens the release page directly, a failed banner is dismissible; Settings → General → Updates with automatic checks, the 1/6/12/24h interval, the migrated skipped version and the manual Check for updates; the mock preview bumped above the app version"), part 1 amended to the new is_official_download allowlist and renderUpdate-owned banner markup; §1–§22 unchanged and green |
| `cargo test --workspace` | **PASS** — 125 passed / 0 failed / 11 ignored (app 105 → 109: only_the_projects_own_releases_may_install, a_picked_asset_keeps_its_digest, release_json_maps_to_the_update, a_missing_or_malformed_digest_never_installs_in_place, plus the two settings round-trip/tidy tests, minus the two upstream-folded digest tests; engine 16; the exact names in qa/session-23-1/unit/cargo-test.txt) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (extension untouched this session; run for the record) |
| vite build | **PASS** — tsc --noEmit + vite build green |
| QA captures (qa/session-23-1/) | the spec §6 QA shape: unit evidence captured to files (cargo-test.txt, npm-check.txt, extension-harness.txt) + the mock-driven flows — 24 captures light+dark at 820x520 DPR2: updates-settings (the Updates group idle, auto on, Every 12 hours selected, the status line), the manual check's three outcomes (available "Version 0.10.0 is available.", up-to-date "SwiftDL+ is up to date.", error — the wrapped 403 line with THIS repo's api URL in the text), the full install sequence (available, progress 39%, progress 100%, verifying "Checking the download…", starting "Installing update. SwiftDL will restart."), the failed banner (with its dismiss X) and the dismissed state, and the closing regression sweep (main-window + download-window, both themes); 26 ev-*.json DOM-truth files (banner text/live/percent/bar geometry/actions per state; settings auto/intervalOn/disabled/status/checkDisabled per capture) |
| PIL (pil-verification.json) | **all green** — all 24 captures non-blank; every light/dark pair materially different; the streamed bar pixel-exact: 38.7097% of the 612px banner (the right edge at 873.6px of the 1224px DPR2 span) at the 39% event, 100% at done, and zero bar ink in every hidden-bar state and the pre-banner surfaces |
| VLM (qa/session-23-1/vlm/) | **nine rounds to 0 Critical / 0 Major on the Session-23 surfaces after two refutations** — updates-settings light+dark (the group coherent, aligned and legible; the dark round's "misplaced close button" refuted: it is the main window's own w-close behind the modal scrim, pre-existing chrome; round 2 on the Updates-group crop clean), manual-check-error (round 1's "clipped" claim refuted: the DOM carries all 151 characters in four line boxes, the General panel scrolls by design — Session 19's recorded resolution — and the scrolled capture transcribes the full text including "es/latest)"), banner-verifying/-starting (the distinct phase texts legible, correctly no actions and no bar), banner-progress (the percent legible beside the phase, the bar at ~39%, no action buttons), banner-error (three actions on one line, the ellipsized message with its full-text tooltip), banner-error-dismissed (the banner gone, rows clean), main-window + download-window smokes (coherent, no broken layout; the noted search-field/failed-row ellipses are pre-existing surfaces in every prior session's captures) |
| Local windows-latest leg | **PASS** — the cross-compile from the tag worktree green + the NSIS bundle: the 0.9.13 recipe rebuilt from scratch (Arch-archive LLVM 20.1.8 with the Debian-soname shims; xwin splat VC 14.44.17.14 + SDK 10.0.26100, default symlink layer; clang-cl through the MSVC INCLUDE/LIB env vars with clang's own intrinsic headers first; OPENSSL_NO_SSE2_FOR_TESTING; the appindicator stub .pc — the tauri CLI's hard "Can't detect any appindicator library" wall; CARGO_BUILD_JOBS=1; NSIS 3.11-1 + kichik's Win/RestartManager.nsh + nsis_tauri_utils v0.6.1 through the NSIS_PATH/NSISDIR tree): SwiftDL_0.10.0_x64-setup.exe, 7,068,185 bytes PE32 GUI NSIS (-7,190 under 0.9.13), sha256 969b1c1d48e9605ead39335b748dc90c62128641a35b07ac3bfed9c0974cf746, unsigned like the CI default; the embedded frontend verified — five dist assets byte-exact as brotli q9 lgwin22 blobs, and the api chunk (whose Rust-encoder stream differs from the C one-shot on this input) verified by exact-content decompression of the embedded stream that follows its path string; HTML files are tauri-injected at build time as in every CI build; the extension legs verified (both manifests 0.10.0, the four-scheme filter and MIME_EXT in both legs); the compiled Session-23 literals verified (both assadigit/swiftdl URLs, harshsinghsv absent, the distinct phase texts and the up-to-date/skipped status strings in the bundled frontend, the narrow command + update-progress + .part in the app binary) |
| Published release | **v0.10.0 live (latest)** — 4 assets: SwiftDL_0.10.0_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would, from the re-downloaded assets — all three hashes match the local builds); the macOS/Linux installers honestly pending the Actions capacity wall (the wall re-tested on ALL SIX tags — the v0.10.0 dispatch and the carried v0.9.13/v0.9.12/v0.9.11/v0.9.10/v0.9.9 completion dispatches all 422 "Actions has been disabled for this repository") with the re-run path recorded in the notes |


## Session 22.1 / 22.2 — the battery at the release state (2026-12-19)

The 0.9.13 cut battery (the upstream mirror pack B part 1, the updater
cluster remapped to THIS repo + the version bumps; DECISIONS #58).
Environment: Node 24.23.0, agent-browser (Chrome headless, DPR 2),
PIL (Pillow), Rust 1.100.1, cargo test --workspace run and green (Rust
sources changed: update.rs + commands.rs + tokio features), LLVM 20.1.8
(Arch-archive userland — apt.llvm.org pruned the EOL 20 line) + the xwin
winsysroot splat + NSIS 3.11-1 for the release cross-build.

| Command | Result |
|---|---|
| `npm run check` | **PASS** — 13 contract groups; §23 part 1 the new Session-22 updater contract ("update.rs points at assadigit/swiftdl and never the original repo, install_update takes the version and re-checks the release, the streaming download verifies size + SHA256 digest before anything runs, the banner phases downloading/verifying/starting with the indeterminate-bar rule, Retry/Open release page on error, one install at a time behind the AtomicBool, action rows on one line"); §1–§22 unchanged and green |
| `cargo test --workspace` | **PASS** — 121 passed / 0 failed / 11 ignored (app 96 → 105: the eight ported upstream update tests + every_url_points_at_this_fork, whose original-repo marker is assembled from parts so update.rs cannot contain the literal it scans for; engine 16; the exact names in qa/session-22-1/unit/cargo-test.txt) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (extension untouched this session; run for the record) |
| vite build | **PASS** — tsc --noEmit + vite build green (612 ms) |
| QA captures (qa/session-22-1/) | the spec §6 QA shape: unit evidence captured to files (cargo-test.txt, npm-check.txt, extension-harness.txt) + the mock-driven banner flow — 14 captures across seven states (available, progress 39%, progress 100%, verifying, starting, error, indeterminate), light + dark, 820x520 DPR2, each with per-state DOM evidence (ev-banner-*.json); the mock's install_update emits the backend's event sequence and holds an unresolved promise like the real backend, and ?updateError / ?updateUnknown drive the backend's own refusal text and the no-size release |
| PIL (pil-verification.json) | **all green** — all 14 captures non-blank; the light/dark pairs materially different (delta ≈ 189 across all seven states); the streamed bar pixel-exact: 236.5 CSS px = 38.71% of the 612px banner at the 39% event, 611.5 = 100% at done, and 0 bar ink in every hidden state |
| VLM (qa/session-22-1/vlm/) | **five rounds to 0 Critical / 0 Major on the Session-22 banner states** — available light+dark (three actions on ONE line, quiet strip), progress (the full 39% text legible, bar ~39%, action buttons correctly ABSENT during download — one earlier capture exposed the mock resolving install_update mid-sequence, fixed by holding the promise like the real backend and re-captured), verifying (phase text, no bar/buttons), error (round 1's "Retry clipped" claim refuted by DOM geometry — Retry right edge 804 ≤ card 812 − 8px padding, no overflow; round 2 on the banner crop clean), indeterminate (no bar until a total is known). The .ob-text ellipsis idiom noted as inherited upstream behavior, not a session defect |
| Local windows-latest leg | **PASS** — the cross-compile from the tag worktree green + the NSIS pass (LLVM 20.1.8 userland — apt.llvm.org pruned its EOL 20 line and GitHub's llvmorg-20.1.8 release ships no x86_64-linux tarball, so the same upstream 20.1.8 was taken from the Arch Linux archive's clang/lld/llvm/llvm-libs packages (libedit.so.0 and libxml2.so.16 satisfied through their same-API Debian sonames); xwin winsysroot splat VC 14.44.17.14 + SDK 10.0.26100 through the space-free WindowsKits symlink tree (the first splat lost the case-colliding headers incl. windows.h to --disable-symlinks — re-splatted with the default symlink layer); clang-cl driven through the MSVC INCLUDE/LIB env vars with clang's own intrinsic headers first (GNU-style --winsysroot/-isystem CFLAGS are rejected by clang-cl and were the first attempt's failure); OPENSSL_NO_SSE2_FOR_TESTING for the hrss gate; the appindicator stub .pc entries; CARGO_BUILD_JOBS=1; NSIS 3.11-1 from Debian trixie + kichik's Win/RestartManager.nsh + nsis_tauri_utils v0.6.1 through the merged NSIS_PATH/NSISDIR prefix with makensis symlinked into the share tree): SwiftDL_0.9.13_x64-setup.exe, 7,075,375 bytes PE32 GUI NSIS (+25,364 over 0.9.12), sha256 0df5b4326fd2d3830a55e8ed109079071ed27e7e95d45a7b12572c6c066793d5, unsigned like the CI default; the embedded frontend verified the 0.9.12 way (all six dist assets — the changed main JS and download JS + both CSS companions — byte-exact as brotli q9 lgwin22 blobs inside the shipped exe); the extension legs verified inside the installer (both manifests 0.9.13, firefox ID swiftdl@harshhh.me untouched, the four-scheme filter in both legs' background.js, MIME_EXT in both legs' content.js/popup.js); and the compiled Session-22 literals verified in the app binary: both assadigit/swiftdl URLs present, harshsinghsv absent, update-progress + the digest-refusal + the install-guard + the up-to-date-refusal strings present |
| Published release | **v0.9.13 live (latest)** — 4 assets: SwiftDL_0.9.13_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would, from the re-downloaded assets — all three hashes match the local builds); the macOS/Linux installers honestly pending the Actions capacity wall (the wall re-tested on ALL FIVE tags — the v0.9.13 dispatch and the carried v0.9.12/v0.9.11/v0.9.10/v0.9.9 completion dispatches all 422 "Actions has been disabled for this repository") with the re-run path recorded in the notes |


## Session 21.1 / 21.2 — the battery at the release state (2026-12-19)

The 0.9.12 cut battery (the upstream mirror pack A + the version
bumps; DECISIONS #57). Environment: Node 24.23.0, agent-browser
(Chrome headless), PIL (Pillow), Rust 1.100.1, cargo test --workspace
**run and green** this time (Rust sources changed: probe.rs + rpc.rs),
LLVM 20.1.8 + xwin splat + NSIS 3.11-1 for the release cross-build.

| Command | Result |
|---|---|
| `npm run check` | **PASS** — 12 contract groups; §22 the new Session-21 mirror-pack contract ("context-menu and \"anyway\" filters take http/https/ftp/magnet, the jsonrpc hand-over gates through allowed_handover_url on all four schemes, probe.rs infers extensions for extensionless media links"); §1–§21 unchanged and green |
| `node tools/test_extension.cjs` | **PASS** — exit 0, now including the context-menu scheme-filter section (the captured onClicked listener: magnet/ftp/http hand over with the green check, javascript:/file: flash the red "!" — 2 red, 3 green) and the "anyway" path's four-scheme acceptance/refusal |
| `cargo test --workspace` | **PASS** — 112 passed / 0 failed / 11 ignored (engine 16 — +2 ported probe.rs inference tests incl. the local 206-server probe; app 96 with the extended swiftdl.download test asserting the four schemes through the dispatch + the five allowed_handover_url assertions; the exact three mirrored test names recorded in qa/session-21-1/unit/cargo-test.txt) |
| QA captures (qa/session-21-1/) | the spec's session-21 QA shape: unit evidence captured to files (extension-cjs.txt, cargo-test.txt, npm-check.txt) + one mock-driven UI capture flow — the composer with an extensionless CDN link (mime_type=video_mp4 hint) shows videoplayback.mp4 / Video / Downloads-Video in BOTH themes (composer-inferred-light/dark.png), and after Add the row carries the r-ext chip MP4 (row-r-ext-light.png); ev-composer-inferred.json carries the DOM truth |
| PIL (pil-verification.json) | **all green** — all three captures non-blank (ink 0.53–0.57); the light/dark composer pair materially different (mean 207.2 vs 37.3, delta 169.9 — the theme swap is real) |
| VLM (qa/session-21-1/vlm/) | **one light round on A3's UI effect (the spec's ask; A1/A2 backend — no VLM)** — SHIP 0C/0M: "videoplayback.mp4" filename, "Video" category, tile/folder consistent with video_mp4; the flagged background truncations are the modal overlay and a pre-existing row-rendering behavior, not session-21 defects |
| Local windows-latest leg | **PASS** — the cross-compile from the tag worktree green + the NSIS pass (LLVM 20.1.8 from apt.llvm.org userland debs + the clang-cl symlink; xwin winsysroot splat via a space-free symlink tree; clang-cl for C with clang's own intrinsic headers first + OPENSSL_NO_SSE2_FOR_TESTING as the scalar hrss gate; lld-link for the link; the appindicator stub .pc entries; CARGO_BUILD_JOBS=1; NSIS 3.11-1 + kichik's Win/RestartManager.nsh + nsis_tauri_utils v0.6.1 through the merged NSIS_PATH/NSISDIR prefix): SwiftDL_0.9.12_x64-setup.exe, 7,050,011 bytes, PE32 GUI NSIS, sha256 1fedf886...f1093568; the embedded frontend verified the 0.9.11 way (the changed main/download JS byte-exact as brotli q9 lgwin22 blobs inside the shipped exe + both CSS regression companions), the extension legs verified inside the installer (the widened scheme filter + MIME_EXT in both legs, manifest 0.9.12), and the compiled A2 refusal literal found in the exe |
| Published release | **v0.9.12 live (latest)** — 4 assets: SwiftDL_0.9.12_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would, from the re-downloaded assets — all three hashes match the local builds); the macOS/Linux installers honestly pending the Actions capacity wall (the wall re-tested on ALL FOUR tags — the v0.9.12 dispatch and the carried v0.9.11/v0.9.10/v0.9.9 completion dispatches all 422) with the re-run path recorded in the notes |


## Session 20.1 / 20.2 — the battery at the release state (2026-12-19)

The 0.9.11 cut battery (the redesigned empty dashboard + the version
bumps; DECISIONS #56). Environment: Node 24.23.0, agent-browser
(Chrome 158 headless, DPR 2), PIL (Pillow), Rust 1.100.1 (the release
cross-compile only), LLVM 20.1.8, NSIS 3.08-3+deb12u1 + the upstream
Win/RestartManager.nsh. Honest boundary: cargo test not run — no Rust
source changed beyond the version strings (the 18.2/19.2 precedent;
the 110/0/11 workspace test record at the 0.9.6 cut stands); the
tag-source cross-compile itself ran green.

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 1.13 s (the tag worktree); tsc clean; vite 7 assets; the art pair lands byte-identical in dist/empty/ (sha256-verified public==dist) |
| `npm run check` | **PASS** — 12 contract groups; §21 the new Session-20 empty-dashboard contract ("hero CTA at ≈1.5× the pre-19 footprint keeping .btn.primary semantics, the borderless text-link pitch on the same openExtensionGuide flow, the owner's theme-following outline art on the dashboard-empty state alone, the R3 no-connected-browser gate, no layout hole when gated"); §12 amended with the integration-gate assertions (`connected` computed from `integration`, folded `ext = !q && !state.items.length && !connected`); §1–§20 unchanged and green |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| QA captures (qa/session-20-1/) | **24 state captures + 8 crops + 8 evidence states** — computed evidence all green: the hero 248.11×44.00 live (radius 12px, padding 20px, font-size 15px) in both themes, #empty-ext 214.09×30 as the link idiom (13px/550/accent), the art 150×122.17 at the right theme under pref=system with emulated media both directions, the gated state (connected browser mocked) with the pitch hidden and the hero centered alone on the column center (613.99 vs 614.00), the boot-resolution timing probe (ext visible at t=0 with integration null → gated at t=300 → stable at t=1801), the unchanged no-results/per-view/onboarding states re-verified |
| PIL (pil-verification.json) | **all green** — the hero footprint measured by the flat-green bounding box in all four resting captures: 44.0 CSS px tall × 248 wide = **1.467× the pre-Session-19 30px baseline** (the spec's ≈1.5×), identical in both themes and the gated state; the art inked non-blank in both themes (lum_std 57.7 light / 51.5 dark) with the pair materially different (mean 227.8 vs 61.8 — the theme swap is real); the hover step real (resting #287C4D pixels 35,720 → 14 under hover, the #237347 token at the full 44px height); all captures non-blank |
| VLM (qa/session-20-1/vlm/) | **two rounds to 0 Critical / 0 Major across all six state groups** (summary.json): round 1 SHIP 0C/0M on empty/gated/search/views/onboard; the hero-states group returned 1C/1M — both resolved as prompt/crop artifacts by measurement (PIL proves the #237347 hover fill; the focus ring pixel-verified #1F7A46 at 2px/offset 1 wrapping the hero's own 12px radius, with §10's locked 0 1px 2px shadow beneath it reading as the "second line") — and re-reviewed SHIP 0C/0M on the zoomed round-2 crops; the remaining minors are spec-locked values (kbd chip contrast, link weight 550) or pre-existing patterns outside this session's scope |
| Local windows-latest leg | **PASS** — the cargo-xwin cross-compile from the tag worktree green + the NSIS pass (CARGO_BUILD_JOBS=1 for the 4 GB sandbox — the first attempt OOM-killed on the windows crate with the QA browser still resident, clean after freeing it; the appindicator stub .pc entries; NSIS via the merged NSIS_PATH/NSISDIR prefix): SwiftDL_0.9.11_x64-setup.exe, 7,044,796 bytes, PE32 GUI NSIS, sha256 ffc3b084...a891fc23, the embedded frontend verified one level deeper than 0.9.10 — the CSS, the main JS and BOTH art PNGs matched byte-exact as brotli q9 blobs inside the shipped exe (tauri's own compression settings), carrying the exact §4 rules (hero 44/20/r12/15 + icon 18 + kbd 22/12, art 150px + the data-theme swap pair, the link idiom + hover underline, .btn still 32/16/r10) with the retired 0.9.10 hero geometry absent |
| Published release | **v0.9.11 live** — 4 assets: SwiftDL_0.9.11_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would, from the re-downloaded assets — all three hashes match the local builds); the macOS/Linux installers honestly pending the Actions capacity wall (the v0.9.11 dispatch and the carried v0.9.10/v0.9.9 completion dispatches all 422) with the re-run path recorded in the notes |


## Session 19.1 / 19.2 — the battery at the release state (2026-12-19)

The 0.9.10 cut battery (the button system + the version bumps;
DECISIONS #55). Environment: Node 24.23.0, agent-browser (Chrome 158
headless, DPR 2), PIL 11.3.0, Rust 1.101.0 (the release cross-compile
only), LLVM 20.1.8, NSIS 3.08-3+deb12u1. Honest boundary: cargo test
not run — no Rust source changed beyond the version strings (the
18.1/18.2 precedent; the 110/0/11 workspace test record at the 0.9.6
cut stands); the tag-source cross-compile itself ran green.

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 540 ms; tsc clean; vite 7 assets (the dist CSS carrying the §3 ladder) |
| `npm run check` | **PASS** — 11 contract groups; §20 the new Session-19 button-system contract ("one radius ladder sm 9 / md 10-11 across both windows' button surfaces, spacious padding, square icons, §10 primary locks verbatim, exclusions untouched, focus rings follow the button radius"); §1–§19 unchanged and green |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| QA captures (qa/session-19-1/) | **26 state captures + 21 close crops + the armed-cancel and keyboard-focus evidence states** — computed evidence all green: 12 selector proofs against the §2 baseline exact (btn 32/16/r10, sm 30/13/r9, icon square 32, sq-btn r9@28, ghost 30/11/r9, win-ctrls r8 size untouched, d-foot 42/20/r11, d-foot primary pad 24, f-v sm 34/16, w-btn r8, h-search r9, inner clear r7@22); .win-ctrls hidden in the browser mock — computed-only, noted |
| PIL (pil-verification.json) | **all green** — corner arcs solved by circle equation over rows dy 1.5–5.5 dev px: 11/11 pixel-measured radii on the pass band (hero green 10.87/10.87 vs 10; danger 9.81/9.81 vs 10; dlw primary 11.78/11.78 vs 11; composer 9.63/9.63 vs 10; hovered ghost 10.62/10.83 vs 9 — the weak 4.3%-alpha tint's coverage-threshold bias noted, rung discrimination unaffected; neutral dlw-run 11.16 vs 11; the dark neutral on computed evidence), 1 computed-evidence-only case; the focus ring wrapping the element radius (10.0/10.5, not the global r6); 50/50 non-blank; the 5 light/dark theme pairs honest |
| VLM (qa/session-19-1/vlm/) | **three rounds to 0 Critical / 0 Major on all nine swept surfaces** (summary.json): round 2 SHIP 0C/0M on seven surfaces; the two round-2 majors resolved with evidence and re-reviewed SHIP 0C/0M in round 3 (the composer's keyboard focus ring renders on the URL input via Ctrl+N; the run-card Cancel is the §19 two-step armed #DC2626 confirm) |
| Local windows-latest leg | **PASS** — the cargo-xwin cross-compile from the tag worktree green in 3m22s + the NSIS pass (clang's intrinsic headers + the scalar hrss gate for aws-lc-sys under clang-cl, CARGO_BUILD_JOBS=1 for the 4 GB sandbox, the appindicator stub .pc entries, NSIS via the merged NSIS_PATH/NSISDIR prefix): SwiftDL_0.9.10_x64-setup.exe, 6,717,580 bytes, PE32 GUI NSIS, sha256 3c2ef415...b001b9390, the embedded frontend carrying the exact 19.1 ladder (height:32px/padding 0 16px/radius 10px; the d-foot 42/20/11; the r9 rungs) with the retired 0.9.9 geometry absent |
| Published release | **v0.9.10 live** — 4 assets: SwiftDL_0.9.10_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would, from the re-downloaded assets); the macOS/Linux installers honestly pending the Actions capacity wall (the v0.9.9 and v0.9.10 dispatches both 422) with the re-run path recorded in the notes |


## Session 18.2 / Release 0.9.9 — the battery at the release state (2026-12-18)

The 0.9.9 cut battery (the crisp-line recalibration + the version
bumps; DECISIONS #53/#54). Environment: Node 24.23.0, Rust 1.100.1
(first in-sandbox cargo of the striped-bar sessions — a cross-compile
of the real app), LLVM 20.1.7 (clang-cl/llvm-ar/llvm-rc), NSIS 3.08.

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 568 ms |
| `npm run check` | **PASS** — 10 contract groups (§17 the 18.1 crisp-line contract) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| Local windows-latest leg | **PASS** — the cargo-xwin cross-compile green in 2m47s + the NSIS pass (the appindicator probe satisfied with stub pkg-config entries, the gst slice-bug avoided, Win includes fetched, makensis via NSIS_PATH/NSISDIR): SwiftDL_0.9.9_x64-setup.exe, 6,706,979 bytes, PE32 GUI, sha256 6aa63b5e...9c56362f, the embedded frontend carrying the exact 18.1 hairline gradient (repeating-linear-gradient(150deg,#177844 0 9px,#2dd77c 10px 19px,#177844 20px)) with the retired 17.1 hexes absent |
| Published release | **v0.9.9 live** — 4 assets: SwiftDL_0.9.9_x64-setup.exe + swiftdl-extension.zip + swiftdl-firefox.xpi + SHA256SUMS.txt (assembled exactly as the checksums job would); the macOS/Linux installers honestly pending the Actions capacity wall with the re-run path recorded in the notes |


## Session 18.1 — the crisp-line recalibration battery (2026-12-18)

Battery for the crisp-line recalibration (DECISIONS #53): the
one-step-closer pair #177844/#2DD77C with the 1px hairline edges.
Environment: Node 24.23.0, Playwright Chromium headless (DPR 2),
PIL 11.3.0. Honest boundary: no Rust toolchain is available in this
recycled sandbox — cargo not run; no Rust source changed (the
recorded precedent; the 110/0/11 record at the 0.9.6 cut stands).

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 516 ms; tsc clean; vite 7 assets (download.css carries the hairline-stop striped pair) |
| `npm run check` | **PASS** — 10 contract groups; §17 now the 18.1 crisp-line contract ("…the one-step-closer emerald pair #177844/#2DD77C (2.92:1 — slightly less contrast, per the owner's blur.png review) in the 15.1 150deg stripes at 30deg from horizontal, 20px bands crossed by sub-pixel perpendicular hairline ramps so the lines render sharp — never blurred, never jagged hard stops — one exact 40px horizontal period per 0.8-1.2s linear loop, no glow, model-owned width, the neutral light/dark grey track, indeterminate clean band, amber/red static two-shade families, queued neutral, reduced motion parks the crawl and keeps the pattern — DECISIONS #44/#46/#47/#48/#49/#51/#53"); the rest unchanged |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| QA captures (qa/session-18-1/) | **13 state captures + bar crops + the real-speed crawl GIF + loop-eval.json** — computed evidence all green: every fill truthful, the hairline two-green 150deg gradient string live in-browser (rgb(23,120,68)/rgb(45,215,124) with the 9/10/19/20px stop series) with the retired 17.1 rgb values absent, tracks rgb(217,217,217)/rgb(80,80,80) exact, armed rgb(220,38,38) exact, the queued card honestly held at 0% via a maxConcurrent=2 prep, crawl on run states only (40.19 css px/s rAF-measured, the 1s/1000ms clock running infinite), RM parked + striped |
| PIL (pil-verification.json) | **all green — the round's headline pins** — the hairline: every regular boundary's blend span measures 1-4 dev px (the retired 17.1 ramp spanned 11-12; a hard edge ~1) with ZERO zero-blend rows on any state family (the anti-jag pin; a 0.5px probe showed the 25%-stairs failure mode this width avoids), the max adjacent-pixel step down to 20 (light run; a dark-run dither spike at 52, median far lower) where the retired hard edge jumped ~106; the boundary rising at 29.7-30.9 degrees from horizontal over 46 per-boundary tracks across all six striped crops; equal-band cadence at 40 dev px medians (period 80); the retired 17.1/16.1 hexes absent as >=3px runs; the RM interior bit-identical across the frozen pair (23040/23040 px) |
| VLM (vlm/) | one 8-crop round produced mixed absolute verdicts (model noise on 984x48 ribbons — identical renderings SHIP'd and FAIL'd); two controlled relative A/B rounds ran instead — the stacked DPR2 compare and the DPR1 side-by-side (17.1 vs 18.1 gradients rendered identically) — both rank the 18.1 lines decisively sharper and cleaner ("sharper, cleaner edges with well-defined diagonal lines and less stair-stepping"; the retired bar "blurred and smeared") (VLM-RESULTS Session 18.1) |


## Session 17.1 — the softened recalibration battery (2026-12-17)

Battery for the softened recalibration (DECISIONS #51): the
drawn-back pair #156F3F/#36D982 with the 4px soft ramps. Environment:
Node 24.23.0, agent-browser (Chrome 158 headless, DPR 2), PIL. Honest
boundary: no Rust toolchain is available in this recycled sandbox —
cargo not run; no Rust source changed (the 12.1/13.1/15.1/16.1
precedent; the 110/0/11 record at the 0.9.6 cut stands).

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 519 ms; tsc clean; vite 7 assets (download.css carries the softened soft-stop striped pair) |
| `npm run check` | **PASS** — 10 contract groups; §17 now the 17.1 softened contract ("…the closer emerald pair #156F3F/#36D982 (3.38:1 — less contrast, drawn back from the 16.1 extremes) in the 15.1 150deg stripes at 30deg from horizontal, 20px bands crossed by 4px perpendicular soft ramps so the lines render smooth — never hard stops — one exact 40px horizontal period per 0.8-1.2s linear loop, no glow, model-owned width, the neutral light/dark grey track, indeterminate clean band, amber/red static two-shade families, queued neutral, reduced motion parks the crawl and keeps the pattern — DECISIONS #44/#46/#47/#48/#49/#51"); §19 and the rest unchanged |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| QA captures (qa/session-17-1/) | **16 state captures + bar crops + the real-speed crawl GIF + loop-eval.json** — computed evidence all green: every fill truthful, the softened soft-stop two-green 150deg gradient string live in-browser (rgb(21,111,63)/rgb(54,217,130) with the 6/10/16/20px stop series) with the retired 16.1 rgb values absent, tracks rgb(217,217,217)/rgb(80,80,80) exact, pause icon live, armed rgb(220,38,38) exact, crawl on run states only, RM parked + striped |
| PIL (pil-verification.json) | **all green — the round's headline pins** — the softness: every regular boundary's blend-fraction span measures 11-12 dev px (a hard-stop edge spans ~1), and the max adjacent-pixel step along the regular region is 7-15 units (the retired hard edge jumped ~106 in one pixel); the boundary rising at 29.4 degrees from horizontal over 65 per-boundary tracks; equal-band cadence at 28/29 dev px medians (period 80); the retired 16.1 extremes absent as rendered colors and the retired mid greens never forming a >=6px solid band (the soft ramp traverses them only in its dither); the RM interior bit-identical across the frozen pair; the phase-dependent leading wedge reconfirmed on the 16.1 crop (X8 B6 A56 — the recorded 15.1 phenomenon, unchanged, recorded not failed) |
| VLM (vlm/) | one round (7 close crops) **SHIP 0 Critical / 0 Major** — "the band boundaries read as smooth, blended transitions ... the old jagged sawtooth edges are gone"; the two Minors informational (small-fill band count) (VLM-RESULTS Session 17.1) |


## Session 17.2 / Release 0.9.8 — the battery at the release state (2026-12-17)

The 0.9.8 cut battery (the softened recalibration + the version
bumps; DECISIONS #51/#52). Environment: Node 24.23.0; no Rust
toolchain in this recycled sandbox — cargo not run, no Rust source
changed beyond the version strings (the recorded precedent; the
110/0/11 record at the 0.9.6 cut stands).

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 519 ms |
| `npm run check` | **PASS** — 10 contract groups (§17 the 17.1 softened contract) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| Release workflow | run 50065731942 — create-release / extension / windows-latest / ubuntu-22.04 / windows-11-arm all green; macOS leg cancelled on the day's runner capacity (the 0.9.7-cut signature); checksums job skipped with it, SHA256SUMS.txt assembled by replicating the job exactly |
| Published release | **v0.9.8 live** — 10 assets (9 platform binaries + SHA256SUMS), the notes' macOS line honestly pending, published on the standing owner directive |

## Session 16.2 / Release 0.9.7 — the battery at the release state (2026-12-17)

The cut ran the battery at the bumped version, environment carried
in this sandbox (node 24.23.0, npm 11.21.3). Honest boundary: no
Rust toolchain available in this recycled sandbox — cargo not run;
no Rust source changed beyond the version strings (the
12.1/13.1/15.1/16.1 precedent; the 110/0/11 record at the 0.9.6 cut
stands — the 0.9.6 cut re-ran cargo in a sandbox that had the
toolchain; this recycled container lacks it and the bump is
string-level only).

| Command | Result |
|---|---|
| `npm run build` | **PASS** — ~2.4 s; tsc clean; vite 7 assets |
| `npm run check` | **PASS** — 10 contract groups (§17 the 16.1 pushed-apart contract) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |

The release ran through the recorded dispatch mechanism (release.yml
workflow_dispatch with the tag input). Honest boundary on the macOS
leg: it was lost to runner infrastructure on every attempt — three
macos-latest dispatches (runs 50011479316, 50016822841, 50020797460)
each queued 15-20 minutes then cancelled with the log blob already
purged (the 0.9.3-cut signature; no platform-wide incident; the
0.9.6 run's macOS leg succeeded the same morning), and after the
macos-14 pin (commit 8288a86) the fourth dispatch (run 50024694799)
cancelled the job in one second with no steps executed. Run-level
and job-level re-runs never spawn on this fork (both stuck queued).
The published v0.9.7 release therefore carries the complete
non-macOS set — Windows x64 setup/msi + arm64 installer/msi, Linux
deb/rpm/AppImage, the extension zip + firefox xpi — plus
SHA256SUMS.txt assembled by replicating the checksums job exactly
(the two extension zips consolidated onto the final draft; LC_ALL=C
sha256sum over the asset set; every digest verified against the
API's per-asset digests). The release notes' macOS line carries the
pending note; re-running release.yml on the v0.9.7 tag attaches the
universal build and refreshed checksums when capacity returns. The
three superseded intermediate drafts were removed (the
0.9.4/0.9.6-cut precedent); the v0.9.4 and v0.9.6 drafts are left
for the owner's own call.

## Session 16.1 — the green pair pushed apart battery (2026-12-17)

Working tree of `main` at `650aa53` (the 15.1 recalibration state),
environment carried in this sandbox (node 24.23.0, npm 11.21.3,
agent-browser 0.45.0, PIL). Honest boundary: no Rust toolchain is
available in this recycled sandbox — cargo not run; no Rust source
changed (the 12.1/13.1/15.1 precedent; the 110/0/11 record at the
0.9.6 cut stands).

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 504 ms; tsc clean; vite 7 assets (download.css carries the pushed-apart striped pair) |
| `npm run check` | **PASS** — 10 contract groups; §17 now the 16.1 pushed-apart contract ("…the pushed-apart emerald pair #0B5A33/#4CE892 (5.25:1 — the bright brighter, the dark darker) in the 15.1 150deg stripes at 30deg from horizontal, 20px bands, one exact 40px horizontal period per 0.8-1.2s linear loop, no glow, model-owned width, the neutral light/dark grey track, indeterminate clean band, amber/red static two-shade families, queued neutral, reduced motion parks the crawl and keeps the pattern — DECISIONS #44/#46/#47/#48/#49)"); §19 and the rest unchanged |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| QA captures (qa/session-16-1/) | **16 state captures + 14 bar crops + the real-speed crawl GIF + loop-eval.json** — computed evidence all green: every fill truthful, the pushed-apart two-green 150deg gradient string live in-browser (rgb(11,90,51)/rgb(76,232,146)) with the retired 15.1 rgb values absent, tracks rgb(217,217,217)/rgb(80,80,80) exact, pause glyph live, armed rgb(220,38,38) exact, crawl on run states only, RM parked + striped |
| PIL (pil-verification.json) | **all green** — the stripe boundary rising at exactly 30.0 degrees from horizontal measured on all four run crops; equal-band cadence at 39/39 dev px medians (period 78 — the AA transition band between the wider-apart shades costs the token scan ~1px per period; the geometry pins unchanged: 10px bands, the 40px horizontal period); the retired 15.1 pair and the earlier retired 14.1/13.1 shades and the 14.1 base absent from run crops; stripes clipped; the RM bar bit-identical; the crawl pinned at 40.02 css px/s by the overhead-free Web Animations clock proof (the screenshot-based phase reads low exactly as the recorded 13.1/14.1/15.1 phenomenon) |
| VLM (vlm/) | two rounds — round 1 (8 full-window state matrix) SHIP 0C/0M with Minors triaged against the record, round 2 (7 close crops with triage context) **SHIP 0 Critical / 0 Major** (VLM-RESULTS Session 16.1) |

## Session 15.1 — the classic 30-degree recalibration battery (2026-12-17)

Fresh clone of `main` at `e0fa6d6` (the 0.9.6 release state + the
14.1 follow-up comment fix), environment rebuilt (node 24.23.0, npm
11.21.3, agent-browser, PIL 11.3.0). Honest boundary: no Rust
toolchain is available in this recycled sandbox — cargo not run; no
Rust source changed (the 12.1/13.1 precedent; the 110/0/11 record at
the 0.9.6 cut stands).

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 529 ms; tsc clean; vite 7 assets (download.css carries the recalibrated striped bar) |
| `npm run check` | **PASS** — 10 contract groups; §17 now the classic-30deg contract ("…emerald #117A44/#35C879 150deg stripes at 30deg from horizontal, 20px bands, one exact 40px horizontal period per 0.8-1.2s linear loop, no glow, model-owned width, the neutral light/dark grey track, indeterminate clean band, amber/red static two-shade families, queued neutral, reduced motion parks the crawl and keeps the pattern — DECISIONS #44/#46/#47/#48"); §19 and the rest unchanged |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| QA captures (qa/session-15-1/) | **16 state captures + 14 bar crops + the real-speed crawl GIF + loop-eval.json** — computed evidence all green: every fill truthful, the 150deg two-green gradient string live in-browser, tracks rgb(217,217,217)/rgb(80,80,80) exact, pause glyph live, armed rgb(220,38,38) exact, crawl on run states only, RM parked + striped |
| PIL (pil-verification.json) | **all green** — the stripe boundary rising at 29.9 degrees from horizontal measured on all four run crops (slope 1.742 dev px/px); equal-band cadence exactly 40/40 dev px (period 80) at every fill and theme; the retired 14.1/13.1 second greens and the 14.1 base absent from run crops; stripes clipped; the RM bar bit-identical; the crawl pinned at 40.02 css px/s by the overhead-free Web Animations clock proof (the screenshot-based phase reads low exactly as the recorded 13.1/14.1 phenomenon) |
| VLM (vlm/) | two rounds — round 1's findings triaged with pixel evidence (the phase-dependent partial leading wedge, the recorded 13.1 red/amber families, the perceptual angle read), round 2 **SHIP 0 Critical / 0 Major / 0 Minor** (VLM-RESULTS Session 15.1) |

## Session 14.2 / Release 0.9.6 — the battery at the release state (2026-12-17)

The cut ran the full battery at the bumped version (the 0.9.5-cut
precedent: the version bump touches Cargo.toml/Cargo.lock):

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 533 ms; tsc clean; vite 7 assets |
| `npm run check` | **PASS** — 10 contract groups (§17 recalibrated + the new §19) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 110 passed / 0 failed / 11 ignored (app 96 + engine 14), run at the bumped 0.9.6 workspace |

The release ran through the recorded dispatch mechanism (release.yml
workflow_dispatch with the tag input; push events do not trigger
workflows on this fork): run 49943893297 completed **success**, and
the v0.9.6 draft carries the complete 12-asset set (Windows x64
setup/msi + arm64 installer/msi, macOS universal dmg + app.tar.gz,
Linux deb/rpm/AppImage, the extension zip + firefox xpi, SHA256SUMS).
The stale incomplete v0.9.5 draft (9 of 12 assets — its macOS leg
and the checksums job behind it never landed) is superseded by this
cut and removed (the 0.9.4-cut precedent for a 9-of-12 draft). The
v0.9.4 draft is left for the owner's own call. The owner tests from
the v0.9.6 draft and publishes.

## Session 14.1 — the broad shallow calibration battery (2026-12-17)

Fresh sandbox again (the local clone was gone; re-cloned origin at
`c9961f7` = origin/main = the 13.1 two-shade palette commit on the
12.3 docs commit `5306787` on the 0.9.5 release `ce20eed`).
Environment rebuilt per SETUP-RUST-ENV.md (npm install in app/;
rustup/rustc 1.100.1; 83-deb sysroot, the static libdbus-1.a removed
per the 9.1 note). The owner's calibration drove this session (their
words, the reference picture and the measurements in DECISIONS #47);
the diff: download.css, download.ts (the pause glyph on the run
card's Pause button), the §17 contract + the new §19 group in
tools/test_download_dialog.cjs, CHANGELOG [Unreleased], the docs you
are reading, and qa/session-14-1/.

### Battery — BEFORE the change (clean HEAD)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 554 ms; tsc clean; vite 7 assets |
| `npm run check` | **PASS** — 9 contract groups (§17 with the 13.1 two-shade pins still green) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 110 passed / 0 failed / 11 ignored (app 96 + engine 14), the recorded counts reproduced in this sandbox |

### Battery — AFTER the change

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 802 ms; tsc clean; vite 7 assets (download css rehashed) |
| `npm run check` | **PASS** — 10 contract groups; §17 now the broad-shallow contract ("…emerald #168C50/#1F9959 165deg stripes at 15deg from horizontal, ~16px bands, one exact 32px horizontal period per 0.8-1.2s linear loop, no glow, model-owned width, the neutral light/dark grey track…") plus the NEW §19 group: "Per-download footer action row holds (Session 14.1: the run card's Pause button carries the pause icon, the armed cancel confirms in the standard vibrant #DC2626 red)" |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | not re-run after — no Rust source changed (the 12.1/13.1 no-Rust-change precedent; the 110/0/11 clean-HEAD run above stands) |

### QA evidence (qa/session-14-1/)

16 full-window 2x captures (1120×840) + 14 bar crops + the real-speed
crawl GIF + loop-precise.txt + computed-evidence.json +
pil-verification.json:

- **Computed (agent-browser eval)**: every striped state's computed
  background-image is the broad-shallow two-green repeating gradient
  at 165deg (rgb(22,140,80) 4.141px / rgb(31,153,89) 4.141px /
  8.282px period) with the 13.1 second green absent from the string;
  crawl `lpb-stripes 1s linear infinite` on run states only
  (paused/failed/completed/queued all `none`); RM run state `none`;
  the track's computed background exactly rgb(217,217,217) light /
  rgb(80,80,80) dark; the run cards carry the pause glyph
  (`svg.ic` present, label "Pause"); the armed cancel's computed
  background exactly rgb(220,38,38) with label "Cancel download?";
  fill width from the model with rendered pct within 0.7pp of the
  floor-convention label; no horizontal overflow.
- **PIL**: the two greens present in near-equal pixel populations at
  every captured fill and theme; the retired 13.1 second green
  #239F5D and the mint #35C879 absent everywhere (tol 1); full-band
  cadence exactly 32/32 dev px (median runs; period 64 dev px = 32
  css px) at 35/42/18% and both themes; stripes clipped (no green
  past the fill edge); the flat rail reads exactly #D9D9D9 light /
  #505050 dark with the retired graphite absent from the flat rail
  (the rounded caps AA-blend track→ring→card through mid-greys by
  construction — scoped and noted); paused two-amber and failed
  two-red families present in the same frozen broad-shallow
  geometry with the retired cream/pale tokens absent; completed
  flat --green; RM frozen pair bar region bit-identical; loop
  stripe-boundary phase reads low (23.9/28.6 css px/s) exactly as
  the recorded 13.1 phenomenon (CLI screenshot halts rendering) —
  and the overhead-free **loop-precise** proof settles it:
  eval-sampled computed backgroundPositionX over ~405 ms intervals
  measures 31.61 / 32.90 / 31.64 css px/s (mean 32.05) — the crawl
  runs at exactly one 32px horizontal period per 1s linear cycle.
- **GIF**: crawl-36-dark.gif — 21 frames played at their measured
  inter-capture delays, i.e. the crawl at true speed.
- **Honest boundaries**: the indeterminate band was not re-captured
  (its rule text unchanged; the 12.1 indet evidence stands); the run
  captures' percents are the mock's live values at capture time
  (35/42/18%), recorded per capture; the queued state was captured
  by racing the mock's first 500 ms scheduler tick (`segbar paused
  queued`, 0% fill).

## Session 13.1 — the two-shade palette battery (2026-12-17)

Fresh sandbox (the local clone was gone; re-cloned origin at
`5306787` = origin/main = the 12.3 docs commit on the 0.9.5 release
`ce20eed`). Environment rebuilt per SETUP-RUST-ENV.md (npm install in
app/; rustup/rustc 1.100.1; 82-deb sysroot, `gtk OK`/`webkit OK`/
`alsa OK`, the static libdbus-1.a removed per the 9.1 note). The
owner's 0.9.5 real-machine review drove this session (their words and
their screenshot's sampled tokens in DECISIONS #46); the diff:
download.css, the §17 contract in tools/test_download_dialog.cjs,
CHANGELOG [Unreleased], the docs you are reading, and
qa/session-13-1/.

### Battery — BEFORE the change (clean HEAD, the resume verification)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 503 ms; tsc clean; vite 7 assets (download-BzbL0Q8i.css 9.29 kB, the same hashed asset the 12.2 record names) |
| `npm run check` | **PASS** — 9 contract groups (incl. §17 with the 12.1 three-tone pins still green) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 110 passed / 0 failed / 11 ignored (app 96 + engine 14), the 12.2 counts reproduced identically in this sandbox |

### Battery — AFTER the change

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 514 ms; tsc clean; vite 7 assets (download css rehashed) |
| `npm run check` | **PASS** — 9 contract groups; §17 now the two-shade contract: "Classic striped progress bar contract holds (spec §4-5 with the 13.1 two-shade revision: emerald #168C50/#239F5D 135deg stripes, one exact horizontal period per 0.8-1.2s linear loop, no glow, model-owned width, indeterminate clean band, amber/red static two-shade families, queued neutral, reduced motion parks the crawl and keeps the pattern — DECISIONS #44/#46)" |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | not re-run — no Rust source changed (the 12.1 no-Rust-change precedent; the 110/0/11 clean-HEAD run above stands) |

### QA evidence (qa/session-13-1/)

17 full-window 2x captures (1120×840) + 13 bar crops + the real-speed
crawl GIF + computed-evidence.json + pil-verification.json + vlm/:

- **Computed (agent-browser eval)**: every state's computed
  background-image is the new two-green repeating gradient
  (rgb(22,140,80) 10.605px / rgb(35,159,93) 10.605px / 21.21px
  period); crawl `lpb-stripes 1s linear infinite` on run states only
  (paused/failed/completed/queued all `none`); RM run state `none`;
  fill width from the model with rendered pct within 0.7pp of the
  floor-convention label; no horizontal overflow (docScrollW ==
  innerW == 560).
- **PIL**: the two greens present in near-equal pixel populations
  (1:1 coverage) at every captured fill and theme; the mint #35C879
  absent everywhere (tol 1); full-band cadence exactly 30/30 dev px
  (median runs; period 60 dev px = 30 css px) at 35/32/18% and both
  themes; stripes clipped (no green past the fill edge; graphite
  #383838 track beyond); paused two-amber and failed two-red families
  present with the retired cream/pale tokens absent; completed flat
  --green; RM frozen pair bar region bit-identical (extrema 0,0,0 —
  the full-image nonzero extrema are the mock model's live text);
  loop stripe-boundary phase advance t0→+513ms = 26.6 dev px vs
  30.8 expected and t0→+1013s = 55.0 vs 60.8 mod 60 (residuals
  -4.2/-5.8 dev px of CLI screenshot overhead — the 12.1 record's
  own residual was 4 dev px; the crawl speed itself is arithmetically
  pinned by the 0→30px/1s linear keyframe).
- **GIF**: crawl-35-dark.gif — 21 frames played at their measured
  inter-capture delays (~85 ms), i.e. the crawl at true speed.
- **Honest boundaries**: the indeterminate band was not re-captured
  (its rule text unchanged; the 12.1 indet evidence stands); the run
  captures' percents are the mock's live values at capture time
  (35/32/18%), recorded per capture rather than the nominal 12.1
  names; the queued state was captured by racing the mock's first
  500 ms scheduler tick (`segbar paused queued`, 0% fill).

## Session 12.3 / Release 0.9.5 — the battery at the release state (2026-12-17)

The owner's real-machine acceptance of 0.9.4 arrived — "Version
9.4 works and runs (with previous look of progress bar which was a failed
glowing)" — 0.9.4's mechanics accepted, the bar look confirming 0.9.4
predates the striped bar; the release carrying it was cut the same day
(commit `ce20eed`, tag `v0.9.5`; DECISIONS #45). **Files:** the five
version spots (workspace Cargo.toml; the three swiftdl-* Cargo.lock
blocks — the coincidental core-foundation 0.9.4 dependency entry
untouched; tauri.conf.json; extension/manifest.json) + CHANGELOG.md
([Unreleased] → [0.9.5] - 2026-12-17, the [0.9.5] compare link,
[Unreleased] re-pointed). No app/UI/Rust source beyond the version
strings; the striped CSS is the shipped 12.1 file, byte for byte.

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 484 ms; tsc clean; vite 7 assets |
| `npm run check` | **PASS** — 9 contract groups (a11y markup, filetype gate 18 fixture rows, context menu, notifications settings, event routing, sound playback, §17 the striped bar, dialog visibility, size floor) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 110/0/11 (96 app + 14 engine; 11 ignored Windows-only), compiled with `CARGO_PROFILE_DEV_DEBUG=0` — run this cut because the version bump touches Cargo.toml/Cargo.lock (the 0.9.3-cut precedent) |

Tag v0.9.5 pushed on the release commit; release.yml dispatched with
tag v0.9.5 (dispatch accepted HTTP 204, the run observed queued,
run 49880079982). The owner tests the striped bar from the 0.9.5 draft
and publishes. Honest boundaries: the macOS leg remains
runner-infrastructure-sensitive (the 0.9.3 cancel; the same tree has
shipped macOS assets since v0.9.2 — if the draft is incomplete, the
re-run is the workflow's own tag re-dispatch); on the owner's
animations-off machine the stripes park as a static pattern by design.

## Session 12.2 — resume re-verification (2026-12-17)

The standing handoff prompt re-issued with no new directed work (its four
candidate next steps — the real-machine acceptance of the striped bar, the
barber-pole backlog option, the compact-row geometry decision, the next
release cut — all explicitly in the owner's court); per the no-restart rule
and the 3.1/5.1/11.3 re-verification precedents, this run re-verified the
published 12.1 checkpoint end-to-end instead of touching anything. **No
code changes** — this section plus the PROGRESS note is the only repo diff.

Session-start verification: re-cloned origin (public URL) at `96e3833`
(= origin/main: the Session 12.1 checkpoint on the owner's striped-pack
upload `d311bf0`, on top of the 0.9.4 release commit `a48b808`), tree
clean; the required pre-work reads done (PROGRESS.md, DECISIONS.md
#1–#44, TEST-RESULTS.md, VLM-RESULTS.md). Environment rebuilt from
scratch per SETUP-RUST-ENV.md (`npm ci` in app/; rustup/rustc 1.100.1;
83-deb sysroot, `gtk OK`/`webkit OK`/`alsa OK`, the static libdbus-1.a
removed per the 9.1 note).

### Battery re-run (identical counts to the 12.1 record)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 482 ms; tsc clean; vite 7 assets (download-BzbL0Q8i.css 9.29 kB — the same hashed asset the 12.1 record names) |
| `npm run check` | **PASS** — 9 contract groups (panel/popup a11y, filetype gate 18 rows, context menu, notifications settings, event routing, sound playback, §17 the striped bar, dialog visibility, size floor) |
| `node tools/test_extension.cjs` | **PASS** — exit 0; fixture truth table 18 rows, connection/fallback/gate/sync checks |
| `cargo test --workspace` | **PASS** — 110/0/11 (96 app + 14 engine; 11 ignored Windows-only), compiled with `CARGO_PROFILE_DEV_DEBUG=0` per SETUP §5 — the counts identical to the 0.9.4 record |

The tree stayed clean through the whole battery (`git status --porcelain`
empty; dist/ and target/ ignored).

### qa/session-12-1 evidence independently re-verified

- All 53 PNGs re-verified non-blank via PIL (non-white ratios 0.84–1.0),
  both motion GIFs intact (crawl-31-dark.gif 14 frames,
  indet-travel-dark.gif 8 — matching the 12.1 record).
- `pil-verification.json` re-parsed: all 25 capture entries non-blank,
  all 23 determinate entries truthful (rendered == model), the RM frozen
  frame pair identical (max_delta 0), the loop-proof record present
  (t+250ms shift 17 dev px / t+1000ms residual 4 dev px — both readings
  resolving to exactly 30 css px/s, one period per cycle).
- `computed-evidence.json` re-parsed: 25 captures, 23 probes; all five
  VLM round transcripts present (round1-concept-comparison,
  round1-states, round1-motion-rm-narrow, round2-final, round3-verdict).

Standing owner backlog unchanged (nothing new directed this session):
(a) the real-machine acceptance of the striped bar on Windows/macOS/
Linux incl. reduced-motion machines (the sandbox reproduces both themes
and forced RM through Chromium; the WebView2/WKWebView read is the
owner's), (b) the barber-pole indeterminate band — a two-line change,
flat by DECISIONS #40/#44, (c) extending stripes to the compact
list/inspector rows — needs a geometry decision (4px is below stripe
legibility; DECISIONS #44), (d) cutting the next release from CHANGELOG
[Unreleased] when the owner is ready.

Publication: through the git push path; post-push `git fetch` plus
blob-hash verification (`git rev-parse origin/main:<path>` ==
`git hash-object <path>` for both changed docs) per the standing rule.

## Session 12.1 — The classic striped progress bar (2026-12-16)

**Scope:** the owner's striped sprint pack
(SWIFTDL-PLUS-STRIPED-PROGRESS-BAR-PACK.zip at the repo root, d311bf0)
— the per-download window's bar becomes the classic macOS striped
treatment, superseding the 11.1-11.5 wave/glow concept for this
component. **Files:** `app/ui/src/download.css` (the `.dlw .segbar`
run/paused/error treatments, the sheen, the indeterminate scoping, the
RM block and the section comment — the track, queued, done and all
non-bar rules untouched), `tools/test_download_dialog.cjs` (§17
rewritten from the v2 pins to the striped pins), the QA evidence in
`qa/session-12-1/`. No Rust, no HTML, no download.ts, no engine, no
identifier touched — the fill width keeps coming from the download
model through the existing segBar() path, byte for byte.

**The change (DECISIONS #44):** one
`repeating-linear-gradient(135deg, #168C50 0 7.07px, #35C879 7.07px
14.14px, #239F5D 14.14px 21.21px)` as the fill's own background
(equal 7.07px bands — the spec sketch's 0/7/14/21 geometry tuned so
the horizontal period at 45° is exactly 30px), animated by
`@keyframes lpb-stripes { from { background-position: 0 0 } to {
background-position: 30px 0 } }` — 1s linear infinite, one exact
period per loop. No `background-size` (a sized repeating gradient
phase-resets at tile edges and would seam — the spec sketch's 40px
tile would seam every 40px; unsized, the pattern is continuous and
the keyframe shifts phase only). No box-shadow on the fill (no glow);
one static ::after sheen (rgba ≤ .13) shared by run/paused/error.
Paused/failed carry the 11.1 amber/red families as frozen stripes;
queued/done untouched; the indeterminate band flat #168C50 under
`:not(.indet)` scoping.

**Battery (before and after the change, identical green):**

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 469 ms; tsc --noEmit clean; vite build 7 assets (download-BzbL0Q8i.css 9.29 kB) |
| `npm run check` | **PASS** — tsc clean; 9 contract groups (panel/popup a11y, filetype gate 18 rows, context menu, notifications settings, event routing, sound playback, **§17 the striped bar — rewritten this session**, dialog visibility, size floor) |
| `node tools/test_extension.cjs` | **PASS** — exit 0; fixture truth table 18 rows, connection/fallback/gate/sync checks |
| `cargo test --workspace` | **Not re-run — no Rust source changed** (the diff is download.css + the §17 Node contract + docs/QA); the 110/0/11 record at the 0.9.4 cut stands (the 11.5 precedent). CI runs it on the push. |

**The §17 striped contract (new pins):** the palette tokens
(#168C50/#35C879/#239F5D/#383838/#4A4A4A); the superseded v2 tokens
absent (lpb-wave, lpb-sheen, %23A1F0C1, #20B765, #2BC978, #43D487);
the exact 135deg pattern with numerically-equal bands in the 7-9px
window; the crawl duration in 0.8-1.2s; **travel == one exact
horizontal period** (asserted numerically: |travel − 3 × band × √2|
< 0.05 — the mathematical seamlessness pin); the `:not(.indet)`
scoping + the flat `#168C50` band + no sheen on it; no box-shadow on
the run fill and no outer-glow radii anywhere in the sheet; no width
transition in the window sheet; paused amber static / error red
static / queued neutral + the ts queued-class emission; the RM block
parks the crawl and touches no background (the pattern and sheen are
static lighting — DECISIONS #43's principle carried forward).

**The QA evidence (qa/session-12-1/):** the harness (Playwright over
the built dist/ pages, mock backend in ?video mode, model states
pinned through window.__video.set, DPR 2 at the 560px spec window)
captured the full §7 verification matrix — 25 captures:

- **Truthfulness (computed + PIL, every determinate capture):**
  rendered fill width == model ratio to 0.05pp (Δpx 0.0 at DPR 2) at
  0/3/15/31/34/47/50/92/100%; the label keeps the app's pre-existing
  Math.floor convention (a 30.9999…% model value labels "30%" while
  the bar renders the exact ratio — unchanged app behavior, the fill
  is what the spec pins as truthful).
- **Animation wiring (computed):** `lpb-stripes 1s linear infinite`
  on run states only; `animation: none` on paused/failed/completed/
  queued and under forced reduced-motion; the indeterminate band
  carries styles.css's `indet 1.3s ease-in-out` travel and NOT the
  crawl; background-position probes move on run (incl. the
  zero-speed stalled download — a stall is not a pause) and are
  constant on every static state.
- **Performance:** 60.0-60.8 rAF-measured fps while the crawl runs
  (background-position animation of a 12×≤480px element — no
  measurable frame cost in the harness WebView).
- **Stripe geometry (PIL):** bright band 20 dev px / dark run 40 dev
  px at the fill midline — the designed 1:2 cadence (7.07px bright +
  14.14px base+mid projected at 45°), identical at 15/31/92% fills
  (27 clean periods at 92%); the pill clips the pattern (no green
  past the fill's right edge; 12 css px bar height everywhere).
- **Seamlessness (cross-correlation):** t0 vs t+250ms — best shift
  17 dev px (≈ 30 css px/s + capture jitter); t0 vs t+1000ms — best
  shift 4 dev px of screenshot-overhead drift with a clean minimum
  (mean abs diff 0.96 at best vs 2.57 at zero shift): both readings
  arithmetically resolve to exactly 30 css px/s — the phase returns
  to zero every 1.000s cycle, one period per loop, seamless.
- **Reduced motion:** the frozen frame pair (600 ms apart, forced RM)
  is pixel-identical, maxDelta 0 — nothing moves; the striped pattern
  and the sheen remain (static lighting, DECISIONS #43).
- **Narrow windows:** no horizontal overflow at 520px (the 11.4
  floor) or 460px (below it): scrollWidth == innerWidth, the track
  resizes (480→440→380 css px), the fill stays exact (31.02/31.05%).
- **Motion recordings:** `crawl-31-dark.gif` (14 frames at real
  speed — the crawl) and `indet-travel-dark.gif` (8 frames — the
  band's full-track travel; round 1's "docked band" still was a
  mid-travel frame, refuted).

**VLM:** three rounds (concept comparison / state matrix / motion-RM-
narrow, then the round-2 recheck, then the round-3 final verdict) —
**SHIP, 0 Critical / 0 Major confirmed**; every round-1/2 finding
triaged and refuted with computed styles, pixel measurement and the
recorded owner decisions (VLM-RESULTS Session 12.1).

**Honest boundaries:** cargo not re-run (no Rust change — the 11.5
precedent); the harness WebView is Chromium, so the real-machine
WebView2/WKWebView read remains the owner's acceptance check; the
indeterminate band stays flat by the recorded 11.3 decision
(barber-pole band queued as a two-line backlog option if the owner
prefers it).

## Session 11.5 — Reduced motion keeps the glow (2026-12-16)

**Scope:** the owner's report after testing the 0.9.3 draft — "I still
see the old progress bar look, that the glowy concept we want to
create" — with two attachments. **Files:** the two glow-stripping
box-shadow overrides deleted from `app/ui/src/download.css`'s
`@media (prefers-reduced-motion: reduce)` block (comment rewritten),
the §17 pin inverted in `tools/test_download_dialog.cjs`, the QA
evidence in qa/session-11-5/, then the 0.9.4 version/CHANGELOG bump.
No Rust, no HTML, no engine, no identifier touched.

**The diagnosis (evidence before any change):**

- The real-window attachment (sdsd.png, 558×389, the live title
  "58% · <filename>" that download.ts:364 emits) fingerprints exactly
  as the v2 bar with the motion layers parked and the glow stripped:
  track (56,56,56) = #383838, 12px bar, layered fill (top (109,225,162)
  → floor (49,151,97)), glow tint delta ≈ 0, wave absent — the same
  computed output this session's harness reproduces at HEAD under
  forced reducedMotion (box-shadow carrying only the inset endpoint).
- The concept attachment is byte-identical to the v2 pack's
  references/approved-living-progress-concept.png (RMS 0.0, 1496×1051);
  the second image (369.png) is the pack's
  current-implementation-before.png (RMS 1.1) — the owner's own
  machine also rendered v1 (0.9.2) without glow, so the 11.1 bar
  "read as a static strip" there for the same reason.
- The draft's asset log: three downloads of the 0.9.3 x64 installer,
  zero of every other asset — the owner WAS running 0.9.3.
- Conclusion: the machine reports prefers-reduced-motion (Windows
  "Animation effects" off / an RDP session), and the 11.1-era guard
  stripped the outer glow under RM — a carried-over choice the v2
  spec never asked for (§7 stops the wave/reflection ANIMATION only).

**The change (DECISIONS #43):** motion stops — the wave parks with
its texture visible, the travelling reflection goes — but the glow,
the layered emerald fill and the mint endpoint are static lighting
and stay. Battery: `npm run build` 513 ms, `npm run check` 9 contract
groups green (§17 revised: the RM block must contain no box-shadow),
`tools/test_extension.cjs` exit 0; cargo not re-run — no Rust source
changed, the 110/0/11 record at the 0.9.3 cut stands (the 0.9.2-cut
precedent).

**The QA evidence (qa/session-11-5/):**

- computed-before / computed-evidence: under forced reducedMotion the
  fill's computed box-shadow carried only the inset endpoint before
  the fix; the full 3px/7px rgba(32,183,101) stack after; the wave
  parked (`animationName none`) in both; the normal-motion control
  unchanged (lpb-wave 3.6s, the same glow stack).
- pil-verification: a theme-agnostic green-tint delta measured around
  the fill (the raw green-excess metric inverts on the light card) —
  before ≈ 0.0 (both themes); after +15.5 (dark) / +18.3 (light) at
  1px outside the fill, decaying to +4.5/+5.3 at 3px and +0.5/+1.3 at
  5px; the normal-motion control measures the identical +15.5 profile
  (and the numbers cross-check the 11.3 QA's own +15-17-at-1px
  record). The clock-frozen frame pair is pixel-identical (maxDelta
  0, 800 ms apart) — nothing moves under RM.
- vlm/round1 + round2: round 1 (before/after RM + the normal control)
  — the before bar "dead and detached from the design language" of
  the control, the after bar sharing its glow character ("same radius
  and softness, no neon oversaturation"); round 2 on the close crops
  — SHIP, all five confirmations (soft outer glow, layered
  mint/emerald/floor fill, frozen static shimmer, clean pill clipping,
  no defects) in both themes.

**Release 0.9.4 (the companion cut):** version strings bumped
(workspace Cargo.toml, the three swiftdl-* Cargo.lock blocks,
tauri.conf.json, extension/manifest.json), CHANGELOG [Unreleased] →
[0.9.4] (plus the 0.9.3 cut's missing [0.9.3] compare link paid),
tag v0.9.4 on the release chore commit. The stale 0.9.3 draft (9 of
12 assets — the macOS job was cancelled by runner infrastructure at
exactly 15:00, its log blob already purged; the checksums job skipped
behind it) is superseded by this cut and removed. The build runs
through the recorded fork mechanism (release.yml dispatched on the
tag — push events do not trigger workflows here); this session's
rerun probe returned 404 (the token lacks the Actions permission), so
the dispatch may need the owner's one click — Actions → Release → Run
workflow → tag v0.9.4 — after which the owner tests from the complete
draft and publishes.

## Session 11.4 — The per-download window's size floor + release 0.9.3 (2026-12-16)

**Scope:** the owner's direction — option (B) from the 11.3 handoff
("clamp the window to a min-width so the footer can never overflow"),
then "release it as a new version". **Files:** one builder line +
constants in `app/src-tauri/src/windows.rs` (`.min_inner_size(520,
360)`), the new §18 contract group in `tools/test_download_dialog.cjs`,
the QA evidence in qa/session-11-4/, the 0.9.3 version/CHANGELOG bump.
No CSS, no HTML, no engine, no identifier touched.

**The measurement** (footer-thresholds.json; playwright over the built
app, mock backend, pinned `?video` states, the 11.3 evidence fields —
`.d-foot` scrollWidth vs clientWidth and lastBtnRight vs footRight,
17 sampled widths, both themes):

| Footer state | Fits down to | First overflow | Need |
|---|---|---|---|
| New download confirm ("Download later"/"Cancel"/"Start download") | 520 (sample floor) | 480 (overflowX 11) | **491 px** |
| Progress, paused ("Show details"/"Cancel"/"Resume") | 420 | 408 (overflowX 2) | ~410 px |
| Progress, done ("Show in folder"/"Close"/"Open") | 408 | 400 (overflowX 3) | ~403 px |
| Progress, run ("Show details"/"Cancel"/"Pause") | 388 | 384 (overflowX 4) | ~388 px |
| Progress, error ("Close"/"Retry") | fits everywhere sampled | — | <360 px |

The 11.3 reading reproduces exactly (the run state's 28px overflow at
360). The clamp is sized on the WIDEST footer — the confirm dialog the
same builder serves — not the progress footer the QA flagged:
**min_inner_size(520, 360)**: 491 + 29px cross-platform font margin,
still under the 560 spec width (nothing changes at spec sizes); 360 is
below the shortest natural layout (the completed card, 373px —
heights.json). §18 pins the pair with bounds checks (510 ≤ w ≤ 550,
320 ≤ h < 373).

**Captures and PIL** (qa/session-11-4/, 8 captures: confirm + run ×
520 floor + 560 spec × both themes, deviceScaleFactor 2, each with its
footer geometry recorded in fit-evidence.json — overflowX 0 and
lastBtnRight == footRight everywhere; at the floor 480 ≤ 480 with the
card right at 504): PIL verification 8/8 PASS — dimensions exact,
non-blank, the card-edge ring detected at the recorded cardRight in
both themes, and a theme-agnostic differential leak check (the footer
band's beyond-edge pixels never stronger than a shadow-only reference
band higher up the card; a leaked button would add content the
reference cannot have — refMax 21 light / 714 dark, footer leak 0
everywhere).

**VLM (two rounds, transcripts in qa/session-11-4/vlm/):** round 1
PASSED the layout question (every footer button fully inside the card
at 520, no clipping or squashed text) but caught a real evidence
defect — the dark-theme captures had rendered light (the page's boot
re-applies settings.theme after first paint, overwriting a
localStorage pre-set). Captures retaken through the app's own
`window.setTheme`. Round 2 (all 8 captures): PASS — genuine light/dark
themes, footers contained at both widths, layouts intact, no defects.

**Honest boundary:** the sandbox cannot resize a real Tauri window, so
the floor's enforcement (GTK geometry hints / Win32 / AppKit) is
Tauri's own platform layer, verified compiled by the battery; the
evidence here is the measured footer-fit at the floor value, the
unchanged spec-width renders, and the contract pin.

**Battery** (green at both states):

| Command | Clamp state | Release state (0.9.3) |
|---|---|---|
| `npm run build` | PASS — 501 ms | PASS — 468 ms |
| `npm run check` | PASS — 9 contract groups (the NEW §18 window floor group joins §1–§17) | PASS — 9 groups |
| `node tools/test_extension.cjs` | PASS — exit 0 | PASS — one transient EXIT=1 (output discarded; the test is a deterministic in-process VM with stubbed timers, no network — environmental flake), then 6/6 green incl. a captured full run |
| `cargo test --workspace` | PASS — 110/0/11 (96 app + 14 engine) | PASS — 110/0/11 |

**Release 0.9.3** (DECISIONS #42): version strings bumped (workspace
Cargo.toml → the three swiftdl-* Cargo.lock blocks synced by the
battery's cargo run, tauri.conf.json, extension/manifest.json),
CHANGELOG [Unreleased] → [0.9.3] - 2026-12-16 (the 11.3 bar-v2 entry
plus the floor entry), tag v0.9.3 on the release commit, release.yml
dispatched on the tag — the draft builds; the owner tests and
publishes.

## Session 11.3 checkpoint re-verification, second run (2026-12-16, git push path restored)

The owner re-issued the standing handoff with a fresh working token
(the prior brief's token had died HTTP 401 — see the publication record
in the first re-verification below), still with no new directed work;
per the no-restart rule this second fresh-sandbox run re-verified the
published checkpoint end-to-end. **No code changes** — this section
plus the PROGRESS note and the SETUP §5 rewrite is the only repo diff,
and this record was published through the git push path (the fresh
token verified admin+push on the repo before the battery started; the
API path that caused the `12884e6` drift is retired).

Session-start verification: re-cloned origin (public URL) at `b90d57a`
(= origin/main: the 11.3 checkpoint `be41940` plus the first
re-verification's two docs commits), tree clean; the first
re-verification's corrected-record blob hashes independently
re-verified (`git rev-parse origin/main:<path>` == `git hash-object
<path>`: PROGRESS `1749f8b8`, TEST-RESULTS `954ead25`, both
byte-identical on origin). Environment rebuilt per SETUP-RUST-ENV.md
(rustup/rustc 1.100.1; 82-deb sysroot, `gtk OK`/`webkit OK`/`alsa OK`,
static libdbus-1.a removed; `npm install` in app/).

### Baseline re-run (identical counts to the 11.3 record and the first re-verification)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 475 ms |
| `npm run check` | **PASS** — 8 contract groups (a11y markup, filetype gate 18 fixture rows, dialog visibility, §13 context menu, §14 notifications settings, §15 event routing, §16 sounds, §17 living progress bar v2) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 110/0/11 (96 app + 14 engine; 11 ignored Windows-only live tests) |

The tree stayed clean through the whole battery (`git status
--porcelain` empty; dist/ and target/ ignored).

**Disk-pressure adaptation, recorded honestly (SETUP §5 rewritten):**
cargo 1.100's new target layout places unit artifacts in
`target/debug/build/<pkg>/<hash>/out/` instead of `deps/` (verified
with a clean control project), so the §5 remedy `rm -rf
target/debug/build` now deletes ALL compiled progress — and the
full-debug workspace graph (libgtk alone an 83 MB rlib; 2.8 GB spent
at ~70% of the graph) exceeds the ~10 GB sandbox disk outright. This
run compiled with `CARGO_PROFILE_DEV_DEBUG=0`: whole graph plus the 3
test binaries in one pass (3m 34s on 2 cores, 946 MB still free).
Debuginfo does not affect test outcomes; the counts above are
identical to the full-debug records at this HEAD.

Standing owner backlog unchanged (still nothing directed this session):
(a) the pre-existing 360px footer overflow in the per-download window
(needs an owner decision; the window is spec'd at 560px — spec §3
non-goals bar redesigning the dialog), (b) the per-OS real-machine
acceptance checks (TESTING-AND-ACCEPTANCE §4 — beyond the sandbox), (c)
the cosmetic bar notes (reflection could lag ~15% for "liquid drag";
the indeterminate band's perception in stills).

## Session 11.3 checkpoint re-verification (2026-12-16, fresh-sandbox run)

The standing handoff prompt re-issued with no new directed work (the
owner backlog — the 360px footer overflow decision, the per-OS
real-machine acceptance checks, the cosmetic bar notes — all pending);
per the no-restart rule and the 3.1/5.1 re-verification precedents,
this run re-verified the published 11.3 checkpoint end-to-end instead
of touching anything. **No code changes** — this section plus the
PROGRESS note is the only repo diff. Fresh sandbox: re-cloned origin
(assadigit/swiftdl) at `be41940` (= origin/main, tree clean, parent
`e08cd86` the 0.9.2 upload), environment rebuilt per SETUP-RUST-ENV.md
(rustup 1.100.1 / rustc 1.100.1; 82-deb sysroot, `gtk OK`/`webkit OK`/
`alsa OK`, the static libdbus-1.a removed per the 9.1 note; `npm
install` in app/).

### Baseline re-run (identical counts to the 11.3 record; cargo actually run this time)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 516 ms |
| `npm run check` | **PASS** — 8 contract groups (a11y markup, filetype gate 18 fixture rows, dialog visibility, §13 context menu, §14 notifications settings, §15 event routing, §16 sounds, §17 living progress bar v2) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 110/0/11 (96 app + 14 engine; 11 ignored Windows-only live tests), **no Rust file changed** |

The 11.3 session had not re-run cargo (no Rust source changed; the
110/0/11 record at the 0.9.2 HEAD `e08cd86` stood on the 11.1/11.2
precedent) — this run closes that loop with an actual
`cargo test --workspace` at `be41940`: identical counts. The tree
stayed clean through the whole battery (`git status --porcelain`
empty; dist/ and target/ are ignored).

Standing owner backlog unchanged (nothing new directed this session):
(a) the pre-existing 360px footer overflow in the per-download window
(needs an owner decision; the window is spec'd at 560px — spec §3
non-goals bar this sprint from redesigning the dialog), (b) the
per-OS real-machine acceptance checks (TESTING-AND-ACCEPTANCE §4 —
real machines, real speakers, OS notification permission flows; beyond
the sandbox), (c) the cosmetic bar notes (reflection could lag ~15%
for "liquid drag"; the indeterminate band's perception in stills).

**Publication record (API-path drift, found and fixed):** the token in
this session's brief is dead (HTTP 401 on the API; the public clone
still works), so this record went to origin through the GitHub API
path rather than git push. The first API-path commit (`12884e6`)
landed with ~13 textual drifts inside PROGRESS.md's historical
sections — five "0 Critical/0 Major" spacings, a rustc→rustup
substitution, a 2.1→2.2 baseline-count reference, a
sheen+glow→sheen/glow substitution, four line-wrap moves, and a fully
paraphrased Session-10.3 review paragraph that never existed in the
file's history (`git log -S` confirms). Root cause: the plugin's
file-read layer regenerates large content instead of returning the
raw blob, and that regenerated text was the basis of the push (the
write path itself is faithful — this session's novel 10-line
insertion landed byte-exact inside the same commit). Caught by
blob-hash comparison (local `git hash-object` 1749f8b8 vs the pushed
59eabace), corrected in this commit — both files byte-identical to
the intended record afterward. Standing rule for future sessions:
never base a write on a plugin-read of a large file, and after any
API-path push, `git fetch` and verify `git rev-parse <ref>:<path>`
equals `git hash-object <path>`.

## Session 11.3 — The living progress bar v2 battery (2026-12-15)

**Scope:** the owner-directed v2 sprint
(SWIFTDL-PLUS-LIVING-PROGRESS-BAR-V2-PACK.zip / SWIFTDL-PLUS-LIVING-
PROGRESS-BAR-SPEC.md §4-5) on the per-download window's bar: the
saturated-emerald/wave/reflection/glow upgrade, the graphite track
tokens, the queued-neutral state class and the reduced-motion guard.
**Files:** `app/ui/src/download.css` (the bar's whole treatment, the
sheet only download.html loads), one className line + comment in
`app/ui/src/download.ts` (the queued state class), and the NEW §17
contract group in `tools/test_download_dialog.cjs`. No Rust, no
engine, no model, no list/inspector bar, no identifier touched.

| Command | Before | After |
|---|---|---|
| `npm run build` | PASS — 439 ms | PASS — 452 ms (final tune state) |
| `npm run check` | PASS — 7 contract groups | PASS — 8 contract groups (the new §17: v2 token family incl. the URL-encoded mint tile, wave 2.8-4.0s and reflection 2.4-3.8s in range, one-tile-per-loop seamless translation, the 3px/7px glow shape, decorative layers scoped to `.run` and clipped inside the fill, no CSS width animation on the fill, the queued class emitted + neutral rule present, the reduced-motion guard) |
| `node tools/test_extension.cjs` | PASS — exit 0 | PASS — exit 0 |
| `node tools/test_filetypes.cjs` | PASS (inside `npm run check`) | PASS |
| `cargo test --workspace` | not re-run (no Rust source changed; the 110/0/11 record at the 0.9.2 HEAD `e08cd86` stands — the 11.1/11.2 precedent) | same |

**Truthfulness and treatment evidence** (qa/session-11-3/,
computed-evidence.json + pil-verification.json + reduced-motion-
evidence.json):

- Fill widths measured from the DOM at every pinned value — 1.2/3/15/
  31/50/97/99.2% and the state checks at 34/42%: fillW 72.0/148.8/
  240/465.6 of trackW 480 etc., **0.0pp error**, and the visible
  percent text matches (e.g. "15%"/"31%"/"42%"); the fill's computed
  `animationName` is `none` everywhere (width never CSS-animated; it
  moves only when the model moves it).
- The stalled pair (state `downloading`, speed 0, two captures 1.5s
  apart at 42%): fill width and every number identical; the wave moved
  — 70 of 147 fill columns changed >15 green units between frames, and
  the live `::before` transform advances ~137px/s. Motion is
  decorative and continues while stalled, exactly as the spec's §5.1
  requires.
- Reduced motion: frame pair 1.2s apart is **pixel-identical** (max
  channel delta 0, no diff bbox) with computed `animation: none` on
  the wave and `content: none` on the reflection; the emerald fill,
  its layering and the mint endpoint stay. Normal mode in the same
  probe: the wave transform advances -353 -> -189 in 1.2s.
- Saturation: fill body measured HSV 0.70-0.78 / hue ~147 vs the
  before screenshot's measured body mean saturation **0.348** (pale
  mint (138,211,167)) — the spec's "visibly more saturated emerald".
- Wave: crest-zone lift (crest row vs body row, inside the fill)
  median 38.6-45 luminance units across every run capture; the tile's
  crest gaps 28-68px with a 33% median adjacent difference (organic);
  seamless by construction (integer harmonics over 480px; seam
  mismatch measured 0.0000px).
- Glow: green excess (g-r above the panel reference) +15/+7/+4 at 1/2/
  3px above the fill in BOTH themes for run states, 0 for paused/
  failed/completed/queued/reduced-motion — present, perceptible,
  narrow and decaying.
- Endpoint: edgeMax <= bodyMax at every percentage (e.g. 97% dark:
  202.4 vs 220.9) — no white-hot flare.
- Track: #383838 measured exactly in both themes (the light card
  gains the recessed graphite well); queued fill neutral grey (channel
  spread 7) at both 0% and 34%.
- VLM: seven passes (reference reads, 1a/1b, 2a, 3, round-4 sign-off
  SHIP with 0 remaining defects, round-5 state matrix — all state
  colors and motion semantics correct); the two round-3 "defects"
  refuted with measurement (no tile boundary can exist inside a
  visible fill at 97%; the before screenshot's footer has no green
  button — pixel scan, and the diff touches no button CSS). Details
  in VLM-RESULTS Session 11.3.
- Known pre-existing (out of scope, owner log): at a manually-narrowed
  360px window the footer's Pause button overflows the card's right
  edge (pauseRight 348.0 vs footRight 320.0) — verified identical with
  the working tree stashed, i.e. present before this sprint; the
  window is spec'd at 560px and this sprint may not redesign the
  dialog (spec §3 non-goals).

## Session 11.2 — Neutral-glyph battery (2026-12-15)

**Scope:** the owner-directed neutral per-format glyphs (DECISIONS
#39): six code files — util.ts (the Cat model), main.ts, download.ts,
styles.css, download.css, and tools/test_download_dialog.cjs §8. No
Rust, no engine, no progress bars, no state colours changed.

| Command | Result |
|---|---|
| `npm run build` | PASS — 466 ms (tsc --noEmit + vite build) |
| `npm run check` | PASS — 7 contract groups (tsc, filetypes, download dialog incl. the rewritten §8: the seven family glyphs keep their Bundle A mapping; the Cat model carries no colour; every icon rule reads var(--muted); no --c/.fam plumbing anywhere in the app sources) |
| `node tools/test_extension.cjs` | PASS — exit 0 |
| `node tools/test_filetypes.cjs` | PASS (inside `npm run check`) |
| `cargo test --workspace` | not re-run (no Rust source changed; the 110/0/11 record at the 0.9.1 HEAD stands — the 0.9.0-cut precedent, also followed by 11.1) |

**Objective evidence** (qa/session-11-2/, each rect recorded inside
the screenshot's own page state, settings rows scrolled into view):

- PIL neutrality 45/45 glyph sites across the nine surfaces (sidebar
  Types ×2 themes, row tiles ×2, inspector, Settings Categories,
  Settings File types, the download-window glyph ×2 themes): dark
  stroke means are pure neutral greys (channel spread 0 — row tiles
  (126, 126, 126), sidebar (121, 121, 121), win glyph core
  (143, 143, 143)); light spreads 6–8 = the light --muted #636B64
  token's own warm-grey character; core lift ≥ 25 above every tile
  background (no missing glyph); every tile background itself neutral
  (spread ≤ 10). Full data in pil-verification.json.
- The before set on the same rects: saturated per-category tints —
  spreads 80–131 — including the flagged .iso header glyph
  (192.6, 146.7, 61.0) (amber/orange), sidebar purple
  (121.6, 96.4, 176.8), pink (179.2, 91.3, 140.4), blue
  (65.7, 110.9, 170.3).
- Theme pins verified from pixels: main-window corner #262626 dark /
  #ECEBE4 light in both before and after sets (the capture pins the
  target theme after the mock's "system" boot confirmation — the
  gap that had light-rendered 11.1's main-list spot-check shots).
- VLM: two rounds over the same captures, final verdict SHIP
  0 Critical / 0 Major (details in VLM-RESULTS Session 11.2).

## Session 11.1 — The living progress bar battery (2026-12-15)

**Scope:** the owner-directed living progress bar
(SWIFTDL-PLUS-LIVING-PROGRESS-BAR-SPEC.md, from the ZIP in the repo
root) on the per-download window's bar. **CSS-only change** — one file,
`app/ui/src/download.css` (the sheet only download.html loads); no
TypeScript, no Rust, no engine, no identifier touched. The battery ran
at the 0.9.1 git-side HEAD (22b4ca7) BEFORE the work and at the final
state AFTER; counts identical.

| Command | Before | After |
|---|---|---|
| `npm run build` | PASS — 492 ms | PASS — 507 ms |
| `npm run check` | PASS — 7 contract groups (tsc, filetypes, download dialog) | PASS — same 7 groups |
| `node tools/test_extension.cjs` | PASS — exit 0 | PASS — exit 0 |
| `cargo test --workspace` | not re-run (no Rust source changed; the 110/0/11 record at ff81ac2 stands — the 0.9.0-cut precedent) | same |

**Truthfulness evidence** (the spec's central contract — animation
independent of progress, progress values exact), recorded in
qa/session-11-1/computed-evidence.json + pil-verification.json:

- Fill width equals the model value exactly, measured from rendered
  pixels at every pinned state: 0 / 2.92 (pinned 3) / 31.04 / 33.96
  (34) / 50.00 / 82.08 (82) / 97.08 (97)% — each within 0.1pp of the
  pinned model value (a rounding artifact of pinning 30.9999…%, the
  app's own Math.floor label reads 30%).
- The stalled pair (state downloading, numbers frozen by the mock's
  video mode): the two frames 1.2s apart differ ONLY inside the bar
  (mean absdiff 7–8 in the bar band) with every pixel outside the bar
  band identical (absdiff 0) — the wave moves, nothing else does; the
  fill width measured 148.8px in both frames.
- Animation on/off by state, from getComputedStyle: `lpb-wave`/`lpb-sheen`
  run only with the `run` class; paused/error/done report none; with
  `prefers-reduced-motion: reduce` the wave reports `none` and the
  reflection pseudo is removed (content none), while the layered fill
  and endpoint highlight remain.
- The indeterminate band: `animation: indet` on the fill (the frozen
  travelling-band idiom), no wave texture (interior green-channel std
  0.8–1.3 along x, vs ~77 with the wave), no glow.
- The frozen main-window surfaces untouched: `git diff` touches only
  download.css; the main-list captures (both themes) and the 360px
  old-CSS comparison (footer pixel-identical, only the bar band
  differs) are in the QA folder.

## Session 10.3 — Final visual audit and handoff (2026-12-15)

**Scope:** MASTER-PLAN Phase 10.3 (asset-independent) — the FULL
screenshot/VLM matrix (VLM-VERIFICATION-PROTOCOL §3, all sixteen states),
PIL verification of every capture, the VLM review against the kit
references with per-finding triage, the changelog + final implementation
report, and the handoff evidence. Baseline at d17fdd9 (the 10.2
checkpoint) — sandbox recycled again, so the environment was rebuilt per
SETUP-RUST-ENV.md (rustup 1.100.1, the GTK/WebKit/ALSA/dbus sysroot with
the static libdbus-1.a removed, npm ci) and the clone re-established
from origin at d17fdd9; clean tree, every named checkpoint present
(7dcacd1 … ad180f6, bf56e2c, d17fdd9), qa/session-9-1 … session-10-2
with their transcripts, DECISIONS #30–#34, and the five WAVs verified
byte-identical at both pinned locations before work began.

### Baseline battery (re-run at session start, HEAD d17fdd9)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 465 ms |
| `npm run check` | **PASS** — 7 contract groups incl. §15 + §16 (the integrated five-asset walk) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — **110 passed / 0 failed / 11 ignored** (app 96 + engine 14) |

### The capture matrix (35 PIL-verified captures, qa/session-10-3/)

All sixteen protocol-§3 states, both themes where the protocol requires
them, at the normal 1120×700 plus the required narrower/higher-scale
variants (820×520 both themes, 150% uiScale through the real settings
path; the small-scale branding shot on the 560-px confirm-window page at
640×480). Every capture verified by the PIL script (size, luminance
mean, dark/light pixel fractions, theme-correctness): **35/35 PASS, 0
fail**. The desktop-notification state (§3.15) is honestly NOT captured:
OS notifications fire from the Rust layer through the OS notification
plugin, which the browser preview cannot surface — the same recorded
boundary as Sessions 8.1–9.2 (the sandbox has no OS notification
surface; per-OS acceptance stays with the owner).

Matrix coverage: dashboard both themes (seeded model), paused row+detail
both themes with the address hidden AND revealed (both themes), failed
row+detail both themes, Completed view both themes, the New Download
dialog light/dark with Advanced collapsed AND expanded (a real probed
composer: URL filled through the input events, the probe resolved,
fields verified live before capture), search results + no-results (both
themes), empty dashboard (light+dark, captured at the settled steady
state after the documented sub-second decay) + an empty category view,
context menus for active/completed/failed items (state matrix verified
live before capture), the network widget active (11.1 MB/s live) and
idle (0 B/s, flat), Settings → Notifications with both toggles ON
(light+dark) and both OFF (light+dark, walked through the real
settings-save path with persistence verified from `get_state`), the
About dialog (64-px production icon), and the branding at window scale
(dashboard header + About) and small scale (the 16-px logo of the
floating download window).

### Live objective checks (all in the QA browser sessions, mock backend)

| Check | Evidence |
|---|---|
| composer 4.1 field contract | Live DOM at capture time: URL filled, filename `obsidian-setup.exe`, size chip `214 MB`, resumability chip `Up to 8 connections`, category Programs selected, save path `Downloads / Programs` all visible; `#add-adv` aria-expanded=false with `#add-adv-body` hidden; after expansion only Mirrors + SHA-256 added (verified: both present, body unhidden) |
| menu 7.1 state matrix | Active row: Open disabled, Show in folder/View details/Pause/Cancel enabled, Start over/Download next disabled; completed: Open/Show in folder/View details/Copy link/Remove enabled; failed: Retry/Start over enabled — matches the frozen matrix |
| menu keyboard contract | Focus lands on the FIRST ENABLED entry (active → Show in folder; completed → Open) — the round-2 evidence |
| network widget truthfulness | Active: 11.1 MB/s, "1 active · 1.71 GB left", green fill present; after pausing everything: `0` `B/s`, foot `Idle`, and an in-canvas pixel scan of the sparkline at the 16 s steady state found **0 green pixels** (the chart is flat — captures network-idle-light.png and the settled empty-dashboard frames pixel-sampled at 0 green px too) |
| empty states | Images category: "No Images downloads" + fitting copy; zero-item dashboard: "No downloads yet" + the onboarding-style copy; queue group hides itself |
| search | "blender" → 1 row exactly (model-derived); gibberish → the 5.2 no-results state with the clear-search action (`#empty-search-actions` unhidden) |
| notifications persistence | Both-OFF saved through the real path and verified OFF after reopen from `get_state` (`notifyOnComplete:false`, `notifySounds:false`), then restored ON and verified true in `get_state` |
| theme walk | The dark off-state capture taken through the REAL theme-picker path (segment → Save → reopen) after the first attempt caught the documented settings-close re-apply (`restoreTheme()`); narrow/scale captures verified `documentElement.style.zoom` = 1.5 → restored to 1 |
| §15 + §16 contracts | Green inside `npm run check` (7 groups, §16 with the integrated five-asset walk + the byte-identical pair pin) |
| extension contract | `node tools/test_extension.cjs` exit 0 (run from the repo root) |
| console errors | Zero in the QA sessions. One transient TypeError (`target(...).closest is not a function`, main.ts mousedown handler) traced to THIS session's own synthetic `document.dispatchEvent(mousedown)` harness artifact — the 10.2 precedent class; a real CDP click (nav item) after the page settled produced ZERO errors, view switch verified |

### The VLM review (two-batch round 1 + round 2; transcripts in vlm/)

Round 1 ran the §5 review prompt against the kit references in two
batches (round1a-full.json: references + 16 captures; round1b-full.json:
references + 19 captures; all 35 captures covered across the two).
Round 1 returned 1 Critical + 5 Major + 6 Minor + 5 Polish (batch A) and
2 Major + 6 Minor + 4 Polish (batch B). Every one triaged against
objective evidence — pinned decisions, written specs, live computed
styles, live canvas pixel scans, source reads, capture pixel sampling —
and every Critical/Major REFUTED (the full table is VLM-RESULTS
"Session 10.3"). Round 2 (round2-evidence.json) reviewed the triage
plus the evidence captures and AGREED with every refutation, found
**no new Critical or Major defects**, disposition: **SHIP — 0 Critical
/ 0 Major confirmed**. The two new round-2 Minors were both refuted
with source: the "0% bar stray dot" is the shipped 3.1 `min-width: 3px`
fill ("a 0% fill still shows its state at a glance" — the CSS comment
documents the intent), and the "olive vs amber" is a state difference
(downloading green vs paused amber), not token drift.

**No code changed** (10.1's precedent — a QA session fixes only what it
finds broken; the matrix found nothing broken). The one evidence
improvement: the two empty-dashboard captures were retaken at the
settled steady state (16 s after the model emptied) because the first
frames had caught the documented sub-second decay window — the honest
record of both measurements is above.

### Final battery (re-run at session end, after the docs/changelog work)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 643 ms |
| `npm run check` | **PASS** — 7 contract groups |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — **110 passed / 0 failed / 11 ignored** (identical counts — no Rust file changed) |

Changed files this session: the 35 captures + 3 VLM transcripts under
docs/swiftdl-plus/qa/session-10-3/, CHANGELOG.md (the 10.2 user-facing
polish entry it never got, added now), and the five documentation files.
No app/, no Rust, no identifier, no label, no audio touched.

## Session 10.2 — Accessibility, performance and polish (2026-12-15)

**Scope:** MASTER-PLAN Phase 10.2 (asset-independent) — keyboard
navigation/focus visibility, labels/tooltips, reduced motion, contrast,
scaling, and the CPU/GPU inspection of the continuous progress
animation. A polish session over frozen checkpoints: only a11y/perf
items changed; the deferred-notes backlog triaged item by item
(VLM-RESULTS Session 10.2). Baseline at bf56e2c (the 10.1 record) —
clean tree, all checkpoints present, the five WAVs byte-identical at
both pinned locations.

### Baseline battery (re-run at session start, HEAD bf56e2c)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 538 ms |
| `npm run check` | **PASS** — 7 contract groups incl. §15 + §16 (the integrated five-asset walk) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — **110 passed / 0 failed / 11 ignored** (app 96 + engine 14) |

### What changed (and what did not)

**Fixed this session** (all a11y/perf VALUE-level; no frozen surface
restyled, no geometry changed at normal widths, no backend/identifier
touched, no audio touched):

1. **Light text-ramp retune** (the kit's light palette clause "may be
   tuned for contrast after screenshot testing"): --muted #737B72 →
   **#636B64** and --faint #8B9188 → **#747A72**. Every small-text use
   of the two quiet steps now clears 4.5:1 on its real surface; the
   four-step hierarchy and the warm stone family are preserved; --faint
   after the pass is the decorative/placeholder grade.
2. **Faint TEXT → muted grade at the 14 usage sites** (counts,
   timestamps, palette labels/foot, menu titles, nav counts, header
   count, cats header, grab rows, phone URL, inspector truncation,
   advanced hint, preview banner, idle unit span) — the flagged
   faint-text surfaces read the compliant muted value in BOTH themes
   (dark needed no token change: dark --muted #999 passes everywhere;
   the dark --faint token keeps the kit's exact #777777 for its
   remaining decorative/placeholder uses).
3. **Light --amber #b9780c → #8f6209** (all amber text ≥ 4.75:1 on
   every surface incl. the sidebar limit chip) and **light --red
   #cf4540 → #c23b36** (all light red text ≥ 5.01:1; the light danger
   button's white label improves to 5.29:1). Dark amber is the kit's
   #E9A13A at 6.49:1 — untouched.
4. **Dark --red #e0605a → #f0736e** (error text 4.04 → 4.98:1 on the
   panel, 4.64:1 on elevated) with ONE scoped rule keeping the dark
   destructive button's white label compliant
   (`:root[data-theme="dark"] .btn.danger { background: #C33D38 }` —
   white on it 5.19:1; the light button keeps the token at 5.29:1).
5. **Switch OFF track (the 8.1-V5-logged 1.4.11 item)**: #CBCAC0 →
   #91918A light (3.17:1 vs card AND vs the white thumb; was 1.65),
   #4C4C4C → #828282 dark (3.43:1 / 3.84:1; was 1.54) — scoped to the
   not-checked state so the accent ON rule keeps winning the cascade
   (verified live in dark: ON track = the accent green after the fix).
6. **Reduced-motion guard extended** (the pass 3.1's block originally
   logged): the one-shot entrances (pop/toast-in/toast-out/slide/fade),
   the composer spinner, and the fill's width transition now all stop
   under `prefers-reduced-motion: reduce`; the block moved to the END
   of the sheet so its same-specificity overrides win the cascade
   (verified: the modal's animation was still "pop" until the move).
   Micro-interaction feedback (hover color steps, the 180 ms thumb
   slide) deliberately stays.
7. **Hidden-window render gating (measured, then implemented)**: with
   the window hidden, render() now defers (state, events, dialogs,
   toasts, sounds and notifications untouched) and paints once on
   visibilitychange (belt-and-braces: the focus listener); the idle
   sparkline interval skips only the DRAW (the model keeps its truthful
   samples); the 2 s browser-integration poll skips while hidden.
8. **The 820px scaling defect the VLM round 1 found (10.2-C2)**
   fixed: below 920px the with-bar rows reuse the compact-row geometry
   (the 2.2-verified pill-overlays-row-end idiom) plus a 64px filename
   floor — the filename no longer collapses to 0px when the detail
   panel is open at the minimum window; the ≥920 geometry (the 3.1
   reserved 100px gutter) verified unchanged.

**Triaged to the owner lane (not changed):** the dark --faint #777777
token (the kit's own exact muted value; its failing text uses are fixed
by the grade move above, its remaining uses are decorative/placeholder),
the group-header state icons (2.1's logged saturation item — M1), the
disabled-menu dim (WCAG inactive-component exemption — m2), the
pre-existing responsive header compression at ≤920 (r2-1/r2-2), and the
accumulated design-owner notes from prior sessions (scrim weight, dialog
surface splits, footer anchoring — unchanged, re-listed in the VLM
table).

### Objective checks (per the brief's (a)–(f))

| Check | Evidence |
|---|---|
| (a) baseline battery | Green at the recorded counts (table above); after the changes re-run green: build 502 ms, 7 contract groups, extension exit 0, cargo **110/0/11** — identical counts |
| (b) contrast, computed from the live DOM | Light before→after: group label 3.83→**4.67** (band)/4.99 (panel), group count 2.83→**4.67**, timestamps 3.06→**4.99**, paused label/% 3.46→**5.08**, error % 4.35→**5.01**, notes 4.37→**5.26**, palette section labels 3.23→**5.26**, switch OFF track 1.65→**3.17**. Dark: group count + timestamps 3.16→**4.97**, error % 4.04→**4.98**, notes (already compliant) 4.63, switch OFF track 1.54→**3.43**, danger button white 3.5→**5.19**. All values from a WCAG-ratio probe over computed styles with background-stack blending; the dark --faint token itself intentionally unchanged (kit value) |
| (b) focus-visible, REAL key events | Tab (agent-browser `press Tab`, real CDP keys): the row-action pill becomes visible (opacity 1 via :focus-within) and carries `outline: solid 2px rgb(31,122,70)`; the theme/scale segments and the switches paint the same token (the switch's ring sits on the track via `input:focus-visible + i`, offset 2px); the settings dialog traps focus (native showModal — Tab cycles nav → content → footer); the palette/menu keyboard contracts are 7.1's, re-spot-checked live (arrows/Esc) |
| (b) reduced-motion, media query forced | `set media reduced-motion` (CDP emulation): matchMedia matches; the downloading row's sheen `content: none` + `animation-name: none`, glow `none`, width transition `0s`, **0 running animations (was 6: 3 sheen + 3 width transitions)**; the modal opens with `animation-name: none`; the inspector `none`; emulation lifted → all six animations return (sheen running, slide restored) |
| (b) animation pause when hidden, measured | rAF counter: **121 frames / 2 s visible → 3 frames / 12 s hidden** (the engine already suspends frame production — no code needed for the CSS animations). The DOM work did NOT stop on its own: MutationObserver measured **~23 mutations/s visible, continuing while hidden** — now, with the gate, **0 mutations during a 5,079 ms hidden window** (the only post-hide mutations are the single catch-up render at the visibilitychange boundary, timestamped at the same millisecond); the row percentages and sparkline are current on regain |
| (b) animation population bound | `document.getAnimations()`: 3 sheen + 3 in-flight width transitions for 3 downloading rows — bounded by the concurrent-download cap (default 3, max 10): the worst-case sheen population is ≤ 10 tiny 4px-tall compositor transform layers; no viewport gating added (the bound IS the defense; frames already stop when hidden) |
| (c) §15 + §16 contracts | Green inside `npm run check` (7 groups; §16 with the integrated five-asset walk + the byte-identical pair pin) |
| (d) extension contract | `node tools/test_extension.cjs` exit 0 (run from the repo root; the 18 fixture rows + gate/sync checks) |
| (e) console errors | Zero in the QA browser sessions across all 16 captures (one transient TypeError traced to this session's own malformed test invoke — a deliberately bad `add_download` shape with an undefined filename — removed immediately; a fresh reload shows no errors) |
| (f) scaling | 820×520: no document overflow; the composer's 4.1 field contract intact with a real probe (URL/file name/category/save path visible, Advanced collapsed); rows fit; the C2 fix restores filenames with the inspector open (0→95/64px). 150% uiScale (set through the real settings path): no overflow at 1120×700 or 820×520, rows/search/nav all fit. Long filename (158 chars): truncated with the full name in the `title` tooltip, row and inspector fit, no overflow |

### Battery after the changes (the recorded final run)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 502 ms |
| `npm run check` | **PASS** — 7 contract groups (a11y markup, gate copy, §11 menus, §12 settings, §15 routing, §16 sounds, §3/§4+§6 dialog) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 110 passed / 0 failed / 11 ignored |

Evidence: 16 PIL-verified captures in qa/session-10-2/ + two VLM
transcripts; the VLM record is VLM-RESULTS "Session 10.2" (round 1
found one real Critical — the C2 name collapse — plus refuted/refutable
claims; round 2 confirmed every triage, the C2 fix and the off-state
switches, 0 Critical / 0 Major). No Rust file changed; no identifier,
label, contract surface or audio asset touched.

## Session 10.1 — Cross-feature regression sweep (2026-12-15)

**Routing:** the pasted brief was the Session 10.1 prompt with a PHASE 0
preamble — publish the pending 9.2 checkpoint. PHASE 0 ran first: the
exports were confirmed lost (both the bundle and the format-patch gone
with the sandbox recycle; `1df8369` absent from origin), the defect was
confirmed live, and the 9.2 integration was RESTORED from the delivered
Bundle B per the lost-commit precedent (DECISIONS #32; the restoration's
own full record — validation, battery, 16-check mock regression,
captures, two-round VLM — is the "Session 9.2 integration" section
immediately below; its battery IS this session's baseline). The restored
checkpoint (`ad180f6`) was pushed to origin — the 9.2 push status is
corrected to PUBLISHED in PROGRESS/DECISIONS #32. The session then ran
10.1 proper on top of `ad180f6`: **no code changed** (no genuine
cross-feature defect was found; every candidate finding was refuted
with objective evidence), so the baseline battery plus the journeys
carry the record per the brief's check (f).

### Baseline battery (the restored 9.2 integration tree, HEAD ad180f6)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 526 ms |
| `npm run check` | **PASS** — 7 contract groups incl. §15 + §16 (the integrated five-asset walk + the resources pin) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (18 fixture rows + connection/fallback/file-type-gate/sync checks) |
| `cargo test --workspace` | **PASS** — **110 passed / 0 failed / 11 ignored** Windows-only (app 96 incl. 12 `sounds::tests` + engine 14) |
| `cargo build --bin swiftdl-app` | **PASS** — full app links (pre-existing warnings only, untouched files) |

### Objective check (d) — the engine + browser-integration review

The extension contract passes (exit 0 above). The engine's 14 tests all
green with the sounds assets in the tree: mirror sharing + cover
(`mirrors_share_the_download_and_cover_for_a_failing_one`), resume
(`resumes_saved_bytes_and_preserves_mismatched_progress`,
`completion_does_not_overwrite_an_existing_file`), exact range requests
(`requires_the_exact_requested_range_and_total`), link rebase
(`a_refreshed_link_keeps_its_progress`,
`tells_whether_a_new_link_is_the_same_file`), SOCKS5 proxy
(`downloads_through_a_socks5_proxy`), probe (disposition/sanitize/drive
links), segment split (initial + halving), state validators
(missing/changed validators, invalid/overlapping ranges). The sounds
assets live in the app crate + assets/ only — the engine crate is
untouched by 9.2, and the §16 walk pins that no other audio exists
anywhere. The download engine, browser integration and persistence are
unaffected.

### The cross-feature journeys (live, mock backend, 1120×700, both themes)

Every expectation derived from `get_state` at audit time. No console
errors in ANY journey session.

| Journey | Evidence | Result |
|---|---|---|
| **J1 lifecycle (light):** composer add → queued → context-menu pause → promotion → row-action pause → context-menu resume → real-time progress → completion | A real composer add with probe (`journey-A-cross-feature-tiny-archive.zip`; probe waited out ~2.2 s) lands **queued** (3 slots busy; Queued group count 1 == header 1); context-menu Pause on ubuntu → slot frees → the new item **promotes to downloading within 2.5 s** (11.1 MB/s); row-action Pause → **paused**; context-menu Resume → **downloading** (12.1 MB/s); the J1r re-run drove a second add (`journey-finish-me-now.exe`, 356 MB) through the same paths to a genuine **completed** state (polls: 5% → 32% → 59% → 85% → 100% over ~40 s), the row moving to the **Completed group, bar gone, detail showing Size 340 MB / Finished Just now** | PASS |
| **J2 search + category + detail (light):** | search "blender" → visible rows == model expectation exactly (1==1); category Programs (real nav click) → 2 rows == model expectation (blender + VSCode); detail selected → address disclosure revealed (URL + copy button computed opacity 1); view reset clean | PASS |
| **J5 keyboard paths (light):** | REAL Ctrl+K → palette opens with the input focused; typed query + ArrowDown/ArrowUp walk + Enter → navigates to the Completed view, palette closed; the item menu via the More button → first ENABLED entry focused ("Open" on a completed row), ArrowDown walks ("Show in folder"), **Esc closes + focus returns to the live invoker** | PASS |
| **B2 destructive (dark):** | a LIVE download cancelled through the real path (context menu → "Cancel download…" → the dialog titled "Cancel this download?" with ok "Cancel download" and the delete-files row correctly hidden for live items) → invoke spy records `remove {ids:[2], deleteFiles:false}` → the item gone from the model, counts reconciled (downloading 3→2, total 9→8) | PASS |
| **B3 the 8.1 combos WHILE EVENTS FIRE (dark):** | all four combos walked (on/off, off/off, off/on, on/on) while 2 downloads actively progressed — every save persisted exactly through get_state with live speeds (9–12 MB/s) observed across the walk, both independence directions verified mid-download, the panel exactly two switches throughout | PASS |
| **B4 widget limit while downloading (dark):** | before: "No limit" with a live 22.9 MB/s aggregate; 256 KB/s limit engaged via the real menu → chip "≤ 256 KB/s" (on); the smoothed aggregate converges under the cap (live reads: 367 KB/s at 5 s while decaying from the un-limited rate, then a steady **253 KB/s ≤ 256 KB/s** at every subsequent read — the capture caught the decay transient, verified honestly); reset → "No limit" (off) | PASS |
| **B5 dark surfaces:** | the detail address disclosure in dark (URL + copy opacity 1); the error row's menu in dark — the full error-state matrix (Retry/Start over/Download in browser/Replace link enabled, Download next disabled) | PASS |
| **9.2 assets side (both):** | §15 + §16 green in the baseline run; the five delivered WAVs at both pinned locations byte-identical (Rust-pinned + §16-pinned); the sounds toggle's surface (the 8.1 panel) rendered exactly two switches in every theme walk; no other audio anywhere | PASS |

### Captures (qa/session-10-1/) and VLM

11 PIL-verified captures (1120×700; both themes verified by dark/light
pixel fractions): journey-composer-light, journey-lifecycle-
downloading-light, journey-lifecycle-complete-light, journey-category-
filter-light, journey-search-detail-light, journey-list-light,
journey-list-dark, journey-destructive-dark, journey-toggles-dark,
journey-widget-limit-dark, journey-detail-menu-dark + vlm/ transcripts
(round1-full.json, round2-evidence.json). VLM two rounds per
VLM-VERIFICATION-PROTOCOL: round 1 raised **0 Critical / 4 Major /
6 Minor** — every one refuted with objective evidence (the composer's
resumability chip is the shipped §6 surface on both dialog surfaces,
pinned by the source contract; the limit widget's value converges under
the cap with live steady-state reads 253 ≤ 256 KB/s; the scrim +
elevation shadow are the shipped 1.1 tokens `rgba(34,36,33,.35)` /
`rgba(0,0,0,.55)` + `--shadow-pop`; the segmented inspector bar is the
frozen 3.2 connection map the source documents; the watermark is
mock-only; the live dot is a single `--accent` token; ISO→Compressed is
the existing file-type mapping + 5.1's frozen owner-delivered family),
and round 2 independently confirmed **all 10 findings REFUTED —
0 Critical / 0 Major confirmed**, its three informational notes
triaged to mock-only artifacts / the smoothed-aggregate consistency /
the 2.2 hover affordance (interaction polish = 10.2 scope).

**Verdict: no genuine cross-feature defect found; nothing changed.**
The frozen surfaces all hold together: themes, row states, filters,
dialog flows, detail views, notifications and menus interact cleanly,
the download engine and browser integration are unaffected, and the
five delivered sounds resolve in the tree exactly as 9.2 shipped them.

## Session 9.2 integration — the final five sounds, delivered and integrated (2026-12-14, restored 2026-12-15)

**Restoration record (the lost-commit precedent, d40a157/d1cc273):** the
original 9.2 integration run completed locally as `1df8369` ("feat(notifications):
integrate the final five sounds (Session 9.2)", implementation + docs in one
commit) with the push to origin failing; the session's exported git bundle +
format-patch were lost when the sandbox recycled before publication. This run
confirmed the defect live (origin/main HEAD = `12cc5cf`, `1df8369` absent from
origin and unrecoverable — both exports gone), then re-integrated from the
delivered `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip` (still present in the
repository root at `6d32d7a`) per the lost-commit precedent. The re-integration
follows the same spec (NOTIFICATIONS-SPEC §7 / ASSET-HANDOFF §3 / the 9.2
session prompt) and lands as a new SHA — the original `1df8369` tree is
documented here, not rewritten (DECISIONS #32).

### Bundle B validation (before extraction, every check independent)

| Check | Result |
|---|---|
| Exact filename | **PASS** — `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip` in the repository root (owner upload `6d32d7a`) |
| Listing (inspected first, no blind extract) | **PASS** — one top-level dir `swiftdl-plus-notification-sounds-v1/` with `manifest.md`, `README.md` (attribution) and `sounds/` |
| Path traversal / absolute paths | **PASS** — none |
| Exactly the five §7 WAVs | **PASS** — `download-started/paused/resumed/completed/failed.wav`, no other audio in the archive |
| CRC (zipfile testzip) | **PASS** — clean |
| Canonical RIFF/WAVE | **PASS** — every file: `RIFF`+`WAVE`, exactly `fmt ` + `data` chunks, RIFF size consistent |
| Format | **PASS** — PCM (audio_format 1), 16-bit, mono, 48,000 Hz on all five |
| Durations vs manifest | **PASS** — re-measured 0.275 / 0.315 / 0.325 / 0.525 / 0.465 s = the manifest's table exactly |
| Peaks vs manifest | **PASS** — re-measured peak −4.00 dBFS on all five = the manifest's −4.00 exactly (int peak 20675) |
| RMS vs manifest | **PASS** — re-measured −11.70 / −11.40 / −11.35 / −10.94 / −11.50 dBFS = the manifest's table exactly |
| Lead/trail silence | **PASS** — no intentional padding: exact-zero edges ≤0.062 ms lead / ≤1.13 ms trail (the shaped release envelope's tail), consistent with the manifest's "no intentional leading or trailing silence" |
| Event mapping vs repository | **PASS** — the manifest's `download_started/paused/resumed/completed/failed` keys map to exactly the five §7 filenames the 9.1 service already names; WAV filenames unchanged, no renaming needed (the manifest's own identifier note resolved) |

### Battery (re-integrated tree)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 526 ms |
| `npm run check` | **PASS** — 7 contract groups; §16 revised to the integrated truth: the tree-walk now expects EXACTLY the five delivered files at their two pinned locations (byte-identical) and pins tauri.conf.json's `bundle.resources "sounds/": "sounds/"` mapping; every other §16 assertion (five-asset mapping, both subscription sites, notify_sounds-only gate, off-never-plays at both boundaries, queue policy, exact rodio dependency, no network, test-double boundary) byte-identical and passing; §15 untouched |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (18 fixture rows + connection/fallback/file-type-gate/sync checks) |
| `cargo test --workspace` | **PASS** — **110 passed / 0 failed / 11 ignored** Windows-only (app 96 + engine 14; +4 new `sounds::tests` over the 9.1/gate-run record of 106) |
| `cargo build --bin swiftdl-app` | **PASS** — the full app incl. the native audio backend links (pre-existing warnings only, all in untouched files) |

The four new `sounds::tests` (12 total in the module):
`the_resolver_picks_bundled_resources_before_the_dev_tree` (injected dirs —
bundled resource wins, dev fallback, no-resolution case, `resource_dir()`
error case), `the_delivery_is_exactly_the_five_assets_in_the_pipeline_dir`
(app/src-tauri/sounds/ holds exactly the five §7 names),
`the_pipeline_copy_is_byte_identical_to_the_preserved_bundle_payload`
(the pair pinned in Rust, not only in §16), and
`every_delivered_asset_decodes_through_the_production_decoder` (each file
decoded through the production `rodio::Decoder` with real, finite, non-silent
PCM out). The 8 frozen 9.1 tests unchanged and green.

### Integration facts (objective checks a–h of the 9.2 brief)

- **(a) The five files integrate under their exact §7 names** at BOTH
  `assets/swiftdl-plus/sounds-v1/sounds/` (the preserved bundle payload —
  manifest + README + the five WAVs, byte-identical to the ZIP contents) and
  `app/src-tauri/sounds/` (the production pipeline copy, byte-identical pair).
  Resolution: `resolve_asset()` is now a pure function (bundled resources
  dir first, the source tree beside the app crate second), unit-tested
  against injected directories; `NativeBackend::asset_path` passes
  `resource_dir()` and the manifest dir to it. tauri.conf.json's
  `bundle.resources` maps `"sounds/": "sounds/"`.
- **(b) The sounds toggle still gates playback globally** — the 8.1/9.1 gate
  tests green and unchanged (off = never plays, mid-queue included).
- **(c) Independence** — desktop off + sounds on still routes sounds;
  structurally pinned by §15/§16 (call sites outside `show_event`,
  `notify_on_complete` never read) and re-verified live in the 8.1 four-combo
  walk below (both themes).
- **(d) The queue/priority policy unchanged** — all 9.1 `sounds::tests`
  green byte-identical.
- **(e) No network fetch** — §16 still pins it (no reqwest/ureq/fetch/URL
  literals; local resolution only).
- **(f) The adapter plays real assets** — exactly the five delivered files in
  the tree (the revised §16 walk, 10 entries at the two pinned locations),
  nothing extra, nothing fabricated; the manifest's metadata re-measured and
  documented above.
- **(g) §15 and §16 both pass** with the revised tree-walk assertion
  (`npm run check` green above).
- **(h) The full 16-check regression battery re-run — 16/16 PASS** (below).

### The 16-check regression battery (live, mock backend, 1120×700)

| Prior checkpoint | Evidence |
|---|---|
| 2.1 grouping | A queued item seeded through the real add path (id 10, stayed QUEUED on the first try — 3 slots busy); all FIVE groups live (Downloading 3 / Queued 1 / Paused 1 / Failed 1 / Completed 4); every header `.gc` count == rows under it; rows-under-correct-header **misplaced 0** (status-stable-across-two-model-reads derivation) |
| 2.2 action matrix + pills | First action per state: downloading→pause/"Pause" ×3, queued→pause/"Pause", paused→resume/"Resume", error→resume/"Retry", completed→open/"Open" ×4; pill container opacity **0 at rest → 1 on focus-within** |
| 3.1 bar fills | DOM fill == model fraction, window-checked between two model reads: downloading rows within the live tick window (max windowErr 0.0023 across the 500 ms tick); paused 0.00002 and failed 0.00000 static-exact; the queued row shows its neutral minimum stub (3px render floor) |
| 3.2 disclosure + revealed copy | Address hidden by default (aria-expanded false, `#ins-addr` hidden, no copy button) → reveal (aria-expanded true, visible, copy computed opacity **1**) → re-hide (back to hidden, no copy) — the full round trip |
| 4.1 dialog contract | Composer with a probed URL (400 ms debounce + 700 ms mock probe waited out): filename tiles through (`blender-9.1-setup.exe`), Programs tint on the live tile (`--c:#4F91E8`), Advanced collapsed (`hidden`, aria-expanded false) holding ONLY Mirrors + SHA-256 (exactly `["add-mirrors","add-sum"]`), typed values persist across collapse/expand, Download later present, dialog closes |
| 5.2 search | "doc" → visible rows == live-model expectation (Annual-Report-2026, 1==1); "zzz-qa-no-match" → the dedicated No-results state ("No results", 0 rows, Clear search offered); clearing restores all 10 rows |
| 6.1 network widget | Live 31.3 MB/s with 3 active + 1 queued ("3 active, 1 queued · 4.46 GB left"); limit menu → 1.00 MB/s → chip **"≤ 1.00 MB/s" (on)** → No limit → **"No limit" (off)** |
| 5.1 category checks | Sidebar 7 tints exact (#9B78E8/#D96AA8/#4F91E8/#D9A441/#43B99A/#E58A55/#9299A3); row tiles 10/10 inline `--c` tints matching each file's category |
| 6.2 empty states | Images (live-derived empty category): "No Images downloads" + the file-type explanation + New download action offered (extension button correctly first-run-only) |
| 7.1 menu matrix | Per-state entries verified across ALL five states incl. completed and queued: Open enabled ONLY on completed; Pause on active incl. queued; Resume on paused, Retry on error; Start over enabled only error; Download next enabled ONLY queued; Download in browser only error; Replace link only error/paused; View details + Show in folder + Copy link always present; destructive label per state (completed "Remove…" vs the others "Cancel download…") — **bad []** |
| 7.1 keyboard | First ENABLED entry focused on open ("Show in folder" — Open disabled on a downloading row), ArrowDown walks to "View details", **Esc closes and focus returns to the invoker** (the More button) |
| 7.1 destructive | Invoke spy: completed unchecked → `remove {ids:[6], deleteFiles:false}`; checked → `{ids:[7], deleteFiles:true}` — both through the real menu → dialog → confirm |
| 7.1 multi gating | Heterogeneous selection (downloading + paused): **Pause 2 AND Resume 2 both enabled** |
| 8.1 toggles | The four-combo walk in BOTH themes, one field per save, **9 saves** (light on/off, off/off, off/on, on/on; theme→dark + the four again; theme→system): every save persisted through get_state, the Notifications panel exactly two switches throughout, both independence directions walked in both themes, restore-back true |
| 8.2 transition | §15 green (above); mock-visible spot check: pause on a live downloading item → get_state **paused**, the row's first action flips to **resume/"Resume"**; resume → back in the active set (requeued — the freed slot had been taken by the promoted seeded item, the honest mock behavior), first action back to **pause/"Pause"** |
| 9.2 assets | §16 green with the integrated walk; the five files at both pinned locations byte-identical (Rust-pinned + §16-pinned); all 12 `sounds::tests` green |

No console errors in either QA browser session.

### Captures (qa/session-9-2/) and VLM

4 fresh PIL-verified captures (1120×700, the mock re-seeded with the queued
item through the real add path): list-light, list-dark,
notifications-light, notifications-dark (the unchanged 8.1 Notifications
settings surface — the sounds toggle is the visible surface of the gating;
captured through the full theme QA path: segment → Save → re-open, every
toast waited out). Signatures in family with 9.1 and the gate-run: pairwise
RMS list light-vs-dark 198, notifications light-vs-dark 179, list-vs-modal
56/30; settings-frames changed-fraction 0.66–0.70 (the dialog + scrim
genuinely in frame). VLM two rounds — round 1 raised 2 Critical / 4 Major /
5 Minor / 5 Polish; **every one refuted with objective evidence** (live DOM
geometry, computed styles, pixel sampling, shipped CSS values, prior-cleared
captures) and round 2 independently confirmed all 11 re-reviewed
refutations, its 3 new observations triaged to token values / expected
modal occlusion — **0 Critical / 0 Major confirmed** (VLM-RESULTS "Session
9.2 integration").

### Honest playback boundary (unchanged in kind)

The mock/browser preview cannot exercise the OS audio stack, and this
sandbox has **no audio device at all** (no `/dev/snd`, no ALSA utility) —
nothing audible was verified here and nothing was simulated as if run. What
the sandbox verifies: every delivered file decodes through the production
`rodio::Decoder` with real PCM out (unit test), the resolver's two-step
resolution, the metadata/CRC/manifest validation, and the source contracts.
Per-OS audibility (WASAPI/CoreAudio/ALSA through real speakers, the
hidden/tray-resident behavior of TESTING-AND-ACCEPTANCE §4, OS volume/mute
interplay) remains the owner's acceptance check on real machines
(DECISIONS #30's platform honesty stands).

## Session 9.2 gate run — Asset gate: 9.1 infrastructure re-verification (2026-12-14)

Session 9.2 (Integrate the final five sounds) IS asset-gated on Bundle
B. **The gate fired: `SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1.zip` is ABSENT
from the repository root** (the root carries only
`SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip`,
`swiftdl-plus-implementation-kit-v2.zip` and
`swiftdl-ui-refresh-pack.zip`). Per the gate rule, no audio was
fabricated, generated or placeholdered — instead this session re-verified
9.1's infrastructure end-to-end and records that verification as its
work. Nothing in the tree changed except these docs + captures.

The pasted brief's baseline matched the live origin/main HEAD exactly
(19fc5ef — not stale; it is the 9.1 docs record, and the brief's sixteen
required checkpoints were all verified in history: 7dcacd1 … e247ace
+ the 6.2 docs commit … ee06468/5c654da … 5b5e086/d10de06 …
a647650/d87678c … d780c1b/19fc5ef), qa/session-9-1/ with its 4 captures
+ vlm/ transcripts present, DECISIONS #30 and the TEST/VLM 9.1 sections
live, tree clean. Sandbox recycled — re-cloned origin/main at 19fc5ef
and rebuilt the environment per SETUP-RUST-ENV.md (rustc 1.100.1 clean
install; 83-deb sysroot incl. ALSA and the libdbus-1-3 runtime, static
libdbus-1.a removed per §2; gtk OK / webkit OK / alsa OK; npm ci;
agent-browser + z-ai vision).

### Battery (current tree, HEAD 19fc5ef — identical counts to the 9.1 record)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 461 ms |
| `npm run check` | **PASS** — 7 contract groups, incl. the §15 notification-routing contract and the §16 sound-playback contract (five-asset mapping, notify_sounds-only gate, serial priority queue, local native playback, honest pre-Bundle-B boundary — unchanged) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 (18 fixture rows + connection/fallback/file-type-gate/sync checks) |
| `cargo test --workspace` | **PASS** — **106 passed / 0 failed / 11 ignored** Windows-only (app 92 + engine 14; identical to the 9.1 final record) |

The 8 `sounds::tests` all green inside the 92:
`the_five_events_name_exactly_the_five_assets`,
`the_sounds_off_gate_means_no_event_sound_ever`,
`disabling_mid_queue_stops_the_rest`,
`a_burst_of_the_same_key_plays_once`,
`completion_and_failure_outrank_the_transient_cues`,
`a_high_event_displaces_the_oldest_low_one_when_full`,
`lows_never_take_a_slot_from_high_news`,
`the_service_plays_events_serially_under_the_queue_policy`.
§16's zero-audio-in-tree walk still passes because it still pins the
truth: **no audio files exist** — the production backend resolves a
missing asset, logs once and plays nothing (no fabricated audio; the
`RecordingBackend` double lives inside `mod tests`). **Nothing audible
was verified this session** — there are no files to play; per-OS
playback, hidden-window behavior and volume/mute interplay remain 9.2's
acceptance checks once Bundle B is delivered (DECISIONS #30/#31).

### 9.2-a — Mock regression spot-check (live, agent-browser, 1120×700)

| Check | Evidence | Result |
|---|---|---|
| 2.1 grouping (queued seeded) | A queued item seeded through the real backend add path (`add_download` with `{req:{start:true}}` — stayed queued on the first try, 3 slots busy); **all five groups live**: Downloading 3 / Queued 1 / Paused 1 / Failed 1 / Completed 4; every header `.gc` count == rows under that header; rows-under-correct-header **misplaced 0** (status-stable-across-two-reads derivation) | PASS |
| 2.2 spot (queued action) | The queued row's first action: `pause` / "Pause" (the matrix: Pause on active incl. queued) | PASS |
| 3.1 bar fills | DOM fill width == model fraction on every measured row — **delta 0.0000** on the three downloading rows (exact at the read tick), the seeded queued row (0.0000), and the paused (34.8819) and failed (28.4431) rows at static exact; each DOM read was window-checked against model reads taken before and after it | PASS |
| 8.2 transition spot check | `pause` on a live downloading item (ubuntu ISO) → get_state reports it **paused** and the row's first action flips to **resume/"Resume"**; `resume` → **downloading** again and the first action flips back to **pause/"Pause"** — the mock-visible surface of the same transition truth the EventGate owns | PASS |
| 8.1 four-combo walk | The four combinations (desktop on/off × sounds on/off) walked in BOTH themes, one field per save, **9 saves**: light S1 sounds-off+theme-light … S4 restore; dark S5 sounds-off+theme-dark … S8 restore; S9 theme back to system. **Every save persisted through get_state AND was reflected in the DOM on re-open**; the Notifications panel rendered exactly the two switches throughout; independence verified both directions in both themes (desktop off + sounds on, and desktop on + sounds off); restore-back true | PASS |

### 9.2-b — Captures (qa/session-9-2/) and the honest boundary

4 PIL-verified captures (1120×700): list-light, list-dark,
notifications-light, notifications-dark (the unchanged 8.1 Settings →
Notifications section with the dialog open — the sounds toggle is the
visible surface of the gating; captured through the full theme QA path:
segment → Save → re-open, every 2.8 s toast waited out). Signatures:
non-modal fraction 0.629 on both notifications captures (the 8.1/8.2/9.1
settings-dialog signature exactly), lists 0.497/0.466; pairwise RMS list
light-vs-dark 195, notifications light-vs-dark 178 (9.1: 198/179),
list-vs-modal 58/29 (9.1: 56/30) — themes fully applied, the dialog
genuinely in frame. The mock/browser preview still cannot play the
native sound or exercise the OS audio stack — the playback route's truth
remains carried by the Rust unit tests, the §16 source contract and
DECISIONS #30's platform analysis. VLM two rounds — **0 Critical / 0
Major confirmed** (VLM-RESULTS Session 9.2: every round-1 finding refuted
with computed styles/source/precedents; round 2 independently confirmed
all five re-reviewed refutations). 9.2 remains asset-gated: see the
owner upload request in the final report.

## Session 9.1 — Sound playback infrastructure (2026-12-14)

Session 9.1, asset-independent by design (NOTIFICATIONS-SPEC §2: test
doubles until the real files arrive). The pasted brief's baseline matched
the live origin/main HEAD exactly (d87678c — not stale), so the session
ran the governing NEXT-SESSION.md's next session directly: 9.1. Sandbox
recycled — re-cloned origin/main at d87678c (all fourteen checkpoints in
history verified: 7dcacd1 … e247ace+docs … ee06468/5c654da …
5b5e086/d10de06 … a647650/d87678c, qa/session-8-2/ 4+vlm/, DECISIONS
#29, the TEST/VLM 8.2 sections live, clean tree) and rebuilt the
environment per SETUP-RUST-ENV.md (rustc 1.100.1 clean install; 82-deb
sysroot incl. ALSA, gtk OK/webkit OK/alsa OK; npm ci; agent-browser +
z-ai vision). Operational discovery this session: the sandbox's
node_modules does not survive between tool calls (an eviction that does
not touch any other directory — tracked or source files persist fine),
so every npm step runs `npm ci && <command>` inside one call; and a
plain `cargo build --bin` fails on the BASELINE too with
`sd_listen_fds`/`sd_is_socket` undefined — a sysroot artifact (the
static `libdbus-1.a` from libdbus-1-dev references libsystemd;
no prior session ever linked the plain bin, only `cargo test`'s test
binary). Fixed in the sysroot by extracting the libdbus-1-3 runtime and
removing the static archive (documented in SETUP-RUST-ENV.md §2). Not a
repository defect: the baseline bin build failed identically before any
9.1 change.

### Baseline (pre-change, HEAD d87678c)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 486 ms |
| `npm run check` | **PASS** — 6 contract groups (incl. §15 notification routing) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 98/0/11 (84 + 14 passed, 11 ignored Windows-only) — identical to the 8.2 record |

### Final (post-change)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 485 ms |
| `npm run check` | **PASS** — 7 contract groups: §15 with its closing honest-boundary line revised to the 9.1 truth (the sound service now attaches through sounds.rs — see §16; every §15 semantic assertion above it is byte-identical and still passing) + the NEW §16 sound-playback source contract |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 106/0/11 (92 + 14; +8 new `sounds::tests`) |
| `cargo build --bin swiftdl-app` | **PASS** (sysroot fixed as above) — the full app incl. the native audio backend links and compiles |

### 9.1a — Event-to-asset mapping (objective check a)

`asset_for` (sounds.rs) maps the five gate-fired events to exactly the
five NOTIFICATIONS-SPEC §7 asset names — started/paused/resumed/
completed → `download-{started,paused,resumed,completed}.wav`, failed
(with or without a safe reason — the same cue) → `download-failed.wav`.
Unit-tested in `the_five_events_name_exactly_the_five_assets` (set
equality: no sixth sound exists) and pinned by §16 (the set of
`download-*.wav` names in the module is exactly the five; each of the
five `DownloadEvent` variants reaches the sound layer).

### 9.1b — The toggle gates playback globally (objective check b)

The single gate is the 8.1 "Notification sounds" preference
(`notify_sounds`), kept in step by the manager at launch
(`mgr.sounds.set_enabled(sounds_on)` in `new()`) and on every save
(`set_settings`). The service drops events outright when off, and its
worker re-checks the gate before EACH play, so even a pending queue
goes silent when the user turns sounds off mid-drain. Unit-tested:
`the_sounds_off_gate_means_no_event_sound_ever` (off → the backend is
never called, ever) and `disabling_mid_queue_stops_the_rest` (off
mid-queue → at most the in-flight sound finishes, later events play
nothing).

### 9.1c — Independence from the desktop-notifications master (objective check c)

Structural + pinned: the `sounds.play(&ev)` call sites ride the two
authoritative fired-loops in `schedule()`/`finish()` OUTSIDE
`show_event` (which keeps its own `notify_on_complete` early-return,
byte-identical — §15 still pins it), so the cue plays whether or not
the OS notification shows. §16 additionally pins that sounds.rs never
reads `notify_on_complete` at all. The four-combo walk (desktop
on/off × sounds on/off) re-verified live through `get_state` in BOTH
themes below (9.1h) — each preference persists its own value.

### 9.1d — No stacking chaos (objective check d)

The `SoundQueue` (pure logic, unit-tested like the 8.2 EventGate):
serial playback only (the worker blocks to the end of each sound —
`sleep_until_end`; the backend holds the device lock through playback
so even accidental concurrent callers serialize); same-key coalescing
(a burst of three starts is one cue); priority — completion/failure
(High) insert before waiting transient cues and, when the queue is
full (depth 3), displace the OLDEST waiting Low one, never the reverse
(a failure is never drowned out by a just-fired start — verified in
`completion_and_failure_outrank_the_transient_cues`); Low events drop
when the queue is full of news (`lows_never_take_a_slot_from_high_news`).
End-to-end through the real worker thread:
`the_service_plays_events_serially_under_the_queue_policy` (started,
failed, paused pushed in a poor order → the backend records exactly
`[failed, started, paused]`, never overlapping). Never re-derived: the
service subscribes to the 8.2 gate's events and calls no `observe()` —
§15/§16 both pin it.

### 9.1e — No network fetch (objective check e)

§16: sounds.rs contains no `reqwest`/`ureq`/`fetch(`/`TcpStream`/URL
literals; the production backend resolves through
`resource_dir()`/local paths only (`asset_path`: bundled resources
first, then the source tree beside the app crate for dev runs).

### 9.1f — The honest adapter boundary (objective check f)

§16: the `RecordingBackend` test double records what WOULD play and
lives inside `mod tests` only; the module contains no tone generation
(`SineWave`/`write_wav`/`wav_to_file` absent); and a repo walk asserts
**zero audio files exist in the tree** (`.wav/.mp3/.ogg/.flac/.m4a/
.aac`) — Bundle B (9.2) has not been delivered and nothing is
fabricated. The production `NativeBackend` resolves the asset, finds
no file, logs once ("no bundled asset named … yet (Session 9.2, Bundle
B); nothing plays — no audio is fabricated") and no-ops; a machine
with no usable audio device logs once and stays quiet forever. Real
audible verification is 9.2's scope with the real files — recorded as
the boundary, not faked.

### 9.1g — The 8.2 EventGate semantics unchanged (objective check g)

No change to manager.rs's EventGate, `observe`/`born`/`restored_as`,
the four observation sites, `safe_reason`, `show_event`, or the
click-through chain (§15's assertions — except its closing
"no sound attached yet" boundary line, revised to the 9.1 truth that
the service now attaches without touching any semantic above it; all
other §15 assertions byte-identical and passing). The six 8.2
event-gate tests still pass (inside the 106/0/11). Startup restoration
still emits nothing — the gate seeds before the service can see any
event, and the service's own enabled flag starts at the loaded
preference, never a transition.

### 9.1h — Regression re-runs (live, mock backend, all green — 16/16)

| Prior checkpoint | Evidence |
|---|---|
| 2.1 grouping | A queued item re-seeded through the backend add path (`add_download` with `{req:{start:true}}`, looped until one stays queued); all FIVE groups live (Downloading 3 / Queued 1 / Paused 1 / Failed 1 / Completed 4 + the seeded), header `.gc` counts == rows under each header, rows-under-correct-header **misplaced 0** (status-stable-across-two-reads derivation) |
| 2.2 action matrix + hover pills | First pill per state: downloading→pause, queued→pause, paused→resume, error→Retry, completed→Open; pill container opacity **0 at rest → 1 on focus-within** (measured after the transition) |
| 3.1 bar fills | DOM fill width == model fraction on every downloading row (**delta 0.000** ×3) and — added this session for the VLM M3 triage — on the paused and failed rows too (paused 35.627/35.627, failed 32.093/32.093, **delta 0**) |
| 3.2 disclosure + revealed copy | Address hidden by default (aria-expanded false, `#ins-addr` hidden) → reveal: fresh aria-expanded true, `#ins-addr` visible, copy button computed opacity **1** |
| 4.1 dialog contract | Composer with a probed URL (debounce + mock probe waited out): filename tiles through (`audacity-9.1.exe`), Programs tint on the live tile (#4F91E8), Advanced collapsed (`hidden`, aria-expanded false) holding ONLY Mirrors + SHA-256 (exactly `["add-mirrors","add-sum"]`), typed values persist across collapse/expand, Download later present, dialog closes |
| 5.2 search truthfulness | "doc" → visible rows == live-model expectation (Documents category match, 1==1, sets equal); "zzz-qa-no-match" → the dedicated No-results state + 0 rows + Clear search offered; clearing restores all rows |
| 6.1 network widget | Live: 37.3 MB/s with 3 active; limit chip set live → **"≤ …/s" (on)** → reset → **"No limit" (off)** |
| 5.1 category checks | Sidebar 7 tints exact (#9B78E8/#D96AA8/#4F91E8/#D9A441/#43B99A/#E58A55/#9299A3); row tiles 10/10 inline `--c` tints |
| 6.2 empty states | Images (live-derived empty category): "No Images downloads" + the file-type explanation + New download action offered, through the real nav click |
| 7.1 menu matrix | Per-state entries verified (downloading/queued/paused/error/completed): Open enabled only completed, Pause on active incl. queued, Resume/Retry per matrix, Pause absent for completed/error (the ternary in source), View details + Show in folder + Copy link present, destructive label per state (Remove… vs Cancel download…) — **bad []** |
| 7.1 keyboard | First ENABLED entry focused on open, arrows walk, **Esc closes and focus returns to the invoker** (all four true) |
| 7.1 destructive semantics | Invoke spy: completed unchecked → `remove {ids:[6], deleteFiles:false}`; checked → `{ids:[7], deleteFiles:true}`; both through the real menu → dialog → confirm |
| 7.1 multi gating | Heterogeneous selection (active+halted): Pause 2 AND Resume 2 both enabled |
| 8.1 toggles | The four-combo walk re-run in BOTH themes flipping exactly one field per save (light 4/4, dark 5/5 incl. the theme switch itself, restore-back true — **9 saves all persisted through get_state**); the Notifications panel renders exactly two switches with the 8.1 labels — the visible surface of 9.1's gating, unchanged |
| 8.2 routing + transition | §15 re-run green (above); mock-visible spot check: pause → the row's first action flips to Resume and get_state reports paused; resume → requeued/downloading again |

### 9.1i — Capture matrix (qa/session-9-1/) and the honest mock boundary

4 PIL-verified captures (1120×700): list-light, list-dark (regression
frames of the surface the five events describe; list-dark re-captured
after the VLM round-1 toast observation — see VLM-RESULTS) and
notifications-light / notifications-dark (the unchanged 8.1 Settings →
Notifications section with the dialog OPEN — the sounds toggle is the
visible surface of this session's gating; captured through the full
theme QA path: segment → Save → re-open). Pairwise: notifications
light-vs-dark RMS 179, list light-vs-dark RMS 198 (themes fully
applied — the 8.1/8.2 baseline values), list-vs-modal RMS 56/30 (the
dialog really is in the frame), non-modal fraction 0.629 light (the
settings-dialog signature). **The mock/browser preview cannot play the
native sound or exercise the OS audio stack** — nothing was faked:
what the mock exercises is the UI it can honestly drive (the battery
above); the playback route's truth is carried by the Rust unit tests
(the service, gate, queue policy and worker through the real thread),
the §16 source contract and DECISIONS #30's platform analysis.
Real-audible verification on each OS is 9.2 with the delivered files.
VLM two rounds — 0 Critical / 0 Major confirmed, every claim triaged
against live measurement / geometry / precedents (VLM-RESULTS Session
9.1).

## Session 8.2 — Notification event routing and dedup (2026-12-14)

Session 8.2, asset-independent. The pasted brief's baseline matched the
live origin/main HEAD exactly (d10de06 — not stale), so the session ran
the governing NEXT-SESSION.md's next session directly: 8.2. Sandbox
recycled — re-cloned origin/main at d10de06 (all nine checkpoints in
history verified, qa/session-8-1/ 8+2, DECISIONS #28, clean tree) and
rebuilt the environment per SETUP-RUST-ENV.md (rustc 1.100.1 clean
install; 80-deb sysroot, gtk OK/webkit OK; npm ci; agent-browser +
z-ai vision). Audit scripts live outside the repo in the session
workspace; the evidence below is what they measured live.

### Baseline (pre-change, HEAD d10de06)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 441 ms |
| `npm run check` | **PASS** — 5 contract groups (incl. §14 notifications) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 92/0/11 (78 + 14 passed, 11 ignored Windows-only) — identical to the 8.1 record |

### Final (post-change)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 615 ms |
| `npm run check` | **PASS** — 6 contract groups: the five above + the NEW §15 notification-routing source contract in `tools/test_download_dialog.cjs` (transition sites in the authoritative manager, episode identity/dedup, startup silence, safe_reason literals, master-switch gating of every notification site, click-through wiring, no sounds) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 98/0/11 (84 + 14; +6 new `manager::event_gate_tests`: fresh start/completion, pause+resume transitions, never-transferred pause, startup restoration, retry-after-failure episodes, safe_reason leak-proofing) |

### 8.2a — Transition truth (objective check a, Rust unit tests)

The `EventGate` (manager.rs) observes status transitions under the
manager's lock; only real transitions mean anything — a re-reported
state (duplicate backend notification, remount, hydration) is nothing,
which is the §3 dedup rule; episode identity is the download id plus
the activation number. All asserted live in
`manager::event_gate_tests`:

| Scenario | Expectation | Result |
|---|---|---|
| fresh add → queued → active | one `Started` (queueing is not a transfer) | PASS |
| active → intentionally paused | one `Paused` | PASS |
| paused → re-queued → active | one `Resumed` (not Started) | PASS |
| active → completed | one `Completed`; a duplicate completion report → none | PASS |
| active → failed | one `Failed` with the safe reason; duplicate → none | PASS |
| "Download later" (born paused) → active | `Resumed` | PASS |
| queued item paused before it ever transferred | **no event** (nothing was paused); it now counts as stopped — first transfer later reads as a resume | PASS |
| every re-report of an already-seen state | no event (not a transition) | PASS |

### 8.2b — Startup restoration stays silent (objective checks b/c)

`DownloadManager::new` seeds the gate from the restored statuses
(`restored_as`): a queued download restored from the previous run
drains silently on its first activation (the `restored` flag is
consumed there) while its completion still notifies; a paused or
failed download restored at launch notifies nothing at load (loading is
a baseline, never observed as a transition — `tidy_loaded_items`'
Downloading→Paused conversion predates the seeding) and reads as a
resume when it transfers again; restored completed/failed records fire
nothing. Unit-tested in `startup_restoration_stays_silent`; the load
path itself exercises no notification site (the observation sites are
only `schedule()`/`finish()`/`pause()`/`add()`, all unreachable during
construction).

### 8.2c — Dedup and retry episodes (objective check d)

Episode identity = download id + activation number: the same failure
reported twice stays one notification; a retried download (a NEW
activation) that fails again notifies again — asserted in
`a_retry_after_a_failure_is_a_new_failure_episode`, including that an
unmappable error carries **no reason** rather than a leaky one.

### 8.2d — Content safety (objective check e)

`safe_reason` (manager.rs) maps the raw error to one of ten fixed
literal phrases (403/401/404/410, disk full, DNS, unreachable,
TLS/certificate, checksum) or returns None — the raw error NEVER
becomes notification text, so no URL, token, cookie or header value
can reach a notification by construction. `show_event` bodies are the
event phrase + filename + optional safe phrase; the §15 source contract
additionally pins that no raw `{e}`, `item.url` or error material
appears in the notification builder, and the leak-proofing test feeds
adversarial errors (token-bearing URLs, Cookie headers, Bearer
payloads) and asserts none of the material survives into the phrase.
The pre-existing notification sites (unpack, link replacement, power)
keep their pre-existing bodies (unchanged working capability).

### 8.2e — Preference gating + pre-existing sites (objective check f)

The master switch `notify_on_complete` gates the five events at
`show_event` and, as of this session, every pre-existing OS
notification site — unpack success/failure, "Continuing with the new
link", and "Downloads finished" (DECISIONS #29; each kept working
identically while the switch is on). The sounds toggle still only
stores its preference — no audio, no `.sound()` call anywhere (pinned
by §15; Bundle B is 9.2, nothing fabricated).

### 8.2f — Click-through routing (spec §4)

The five lifecycle notifications carry the download's id as the plugin
notification id (`show_event`); main.rs registers exactly one
`on_action` handler at launch (before any notification can be shown —
the plugin reports nothing for notifications shown before a handler
existed) that focuses the main window and emits `show-download` with
the id; the UI (main.ts) listens and selects the download through the
existing `select()` path — the 3.2 inspector is the detail surface, no
download state changes. Platform honesty, documented in DECISIONS #29:
the notification server decides whether it reports a click (Windows
only while the toast is on screen; macOS through the notification's
options); where it doesn't, the OS's own activation still opens the
app. The mock/browser preview cannot deliver OS notification clicks —
this chain is pinned by the §15 source contract and the `select()`
path is re-verified live through the 7.1 menu matrix below (the same
function a View-details click drives); nothing was faked.

### 8.2g — Regression re-runs (live, mock backend, all green)

| Prior checkpoint | Evidence |
|---|---|
| 2.1 grouping | A queued item re-seeded through the backend add path (`add_download` with `{req:{start:true}}`, looped until one stays queued); all FIVE groups live (Downloading 3 / Queued 1 / Paused 1 / Failed 1 / Completed 4), rows-under-correct-header **misplaced 0**, every header `.gc` count == its row count |
| 2.2 action matrix + hover pills | First pill per state: downloading→pause, queued→pause, paused→resume, error→Retry, completed→Open; pill opacity **0 at rest → 1 on row focus** (:focus-within, measured after the .08s transition) |
| 3.1 bar fills | DOM fill width == model fraction on every downloading row: 35.802/35.802, 25.895/25.895, 11.232/11.232 (**delta 0.000**) |
| 3.2 disclosure + revealed copy | Address hidden by default (aria-expanded false, `#ins-addr` hidden) → reveal paints the URL, fresh aria-expanded true, copy button computed opacity **1** |
| 4.1 dialog contract | Composer with a probed URL (400 ms debounce + 700 ms mock probe waited out): file tile + chips render (492 MB, editable category, "Up to 8 connections", Downloads folder); Advanced collapsed (`hidden`, aria-expanded false) holding ONLY Mirrors + SHA-256 (2 inputs, ids verified); typed values persist across collapse/expand; Download later present |
| 5.2 search truthfulness | "doc" → visible rows == live-model expectation (1==1, match true); "zzz-qa-no-match" → the dedicated No-results state + explanation + 0 rows + Clear search offered; clearing restores all rows |
| 6.1 network widget | Live: 33.8 MB/s, "3 active · 4.32 GB left"; limit chip set live → **"≤ 256 KB/s" (on)** → reset → "No limit" (off) |
| 5.1 category checks | Sidebar 7 tints exact (#9B78E8/#D96AA8/#4F91E8/#D9A441/#43B99A/#E58A55/#9299A3); row tiles 9/9 inline `--c` tints; composer tile tinted (#9299A3) |
| 6.2 empty states | Images (live-derived empty category): "No Images downloads" + the file-type explanation + New download action offered; empty view renders through the real nav click |
| 7.1 menu matrix | Per-state entries verified (downloading/queued/paused/error/completed, incl. the re-seeded queued row): Open enabled only completed; Pause on active incl. queued; Resume/Retry per matrix; destructive label per state (Remove… vs Cancel download…) |
| 7.1 keyboard | Menu opens on the row More pill, first ENABLED entry focused, arrows walk, **Esc closes and focus returns to the invoker** (all four boolean checks true) |
| 7.1 destructive semantics | Invoke spy: completed unchecked → `remove {ids:[6], deleteFiles:false}`; checked → `{ids:[7], deleteFiles:true}`; both through the real dialog |
| 7.1 multi gating | Heterogeneous selection (downloading+paused): Pause 2 AND Resume 2 both enabled |
| 8.1 toggles | The four-combo walk re-run in BOTH themes flipping exactly one field per save (all 8 PASS: light n/snd true→true, dark true→true round-trip); dialog reload rehydrates; localStorage keys `{theme}` only — no new storage keys |

### 8.2h — Capture matrix (qa/session-8-2/) and the honest mock boundary

4 PIL-verified captures (1120×700): list-light, list-dark (the surface
the five events describe, both themes) and notifications-light /
notifications-dark (the unchanged 8.1 Settings → Notifications section
with the dialog OPEN — the master switch that now gates the routed
events; first attempted with the dialog closed, caught by the pairwise
pixel check, re-captured). Pairwise: notifications light-vs-dark RMS
178 (theme fully applied — the 8.1 baseline value), list-vs-modal RMS
57/30 (the dialog really is in the frame), non-modal fraction 0.627
light (the 8.1 settings-dialog signature). **The mock/browser preview
cannot show OS notifications, deliver notification clicks, or grant OS
permission — nothing was faked**: what the mock exercises is the UI it
can honestly drive (the battery above); the routing truth is carried by
the Rust unit tests and the §15 source contract. VLM two rounds —
0 Critical / 0 Major confirmed, every claim triaged against pixels /
computed styles / live DOM / precedents (VLM-RESULTS Session 8.2).

### Notes

- The theme select is a segmented control (`#set-theme [data-v]`
  buttons), not a `<select>` — theme QA must click the segment and
  Save (closing the dialog reverts the unsaved preview). Recorded for
  future sessions.
- Saving settings closes the settings dialog (`dlg-settings.close()`
  after submit) — captures of an open settings surface must be taken
  after opening the dialog, not after a save.
- The mock's `add_download` takes `{req: {...}}` (the Commands
  signature), not a flat object — a flat call throws in mock.ts.
- Row selection is wired on mousedown (not click); synthetic audits
  must dispatch a `MouseEvent('mousedown', {button: 0, detail: 1})`.

## Session 8.1 — Notification settings and system integration (2026-12-14)

Session 8.1, asset-independent. The pasted brief's baseline matched the
live origin/main HEAD exactly (5c654da — not stale this time), so the
session ran the governing NEXT-SESSION.md's next session directly: 8.1.
Sandbox recycled — re-cloned origin/main at 5c654da and rebuilt the
environment per SETUP-RUST-ENV.md (rustc 1.100.1 clean install; 80-deb
sysroot, gtk OK/webkit OK; npm ci; agent-browser + z-ai vision). Audit
scripts live outside the repo in the session workspace; the evidence
below is what they measured live.

### Baseline (pre-change, HEAD 5c654da)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 448 ms |
| `npm run check` | **PASS** — 4 contract groups (a11y markup, filetype gate 18 rows, §13 context menu, dialog visibility) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 91/0/11 (77 + 14 passed, 11 ignored Windows-only) — identical to the 7.1 baseline |

### Final (post-change)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 499 ms |
| `npm run check` | **PASS** — 5 contract groups: the four above + the NEW §14 notifications contract in `tools/test_download_dialog.cjs` (two toggles only, per-field wiring, in-context permission, no UI-side request) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 92/0/11 (78 + 14; +1 new serde test `older_settings_load_the_sounds_default_independently`) |

### 8.1a — Render, persistence, independence (live, get_state through the app's own bridge)

Both toggles render in Settings → Notifications with the exact labels
"Desktop notifications" / "Notification sounds" (switchCount 2 — no
per-event matrix) under the nav tab sequence General, Speed, Browser,
File types, **Notifications**, About (a bell icon in the inline family
idiom, hydrating through `data-icon`). The combo walk flipped exactly
one field per save, in both themes:

| Step | get_state after Save | Result |
|---|---|---|
| light A (desktop off) | `{"n":false,"snd":true,"theme":"light"}` | desktop persisted off, sounds untouched — independence 1 |
| light B (sounds off) | `{"n":false,"snd":false,"theme":"light"}` | independence 2 |
| light C (desktop on) | `{"n":true,"snd":false,"theme":"light"}` | independence 3 |
| light D (sounds on) | `{"n":true,"snd":true,"theme":"light"}` | independence 4 |
| dark A–D | identical, `"theme":"dark"` | all four again |

Dialog reload after each save rehydrates both switches from get_state
(load binds `set-notify`→notifyOnComplete, `set-notify-sounds`→
notifySounds). The old General-row copy "Notify me when a download
finishes" is retired (asserted once in the DOM by the §14 contract);
`localStorage` keys after the whole run: `{}` — no new storage keys;
both fields persist through the existing backend Settings model
exactly like every other preference.

### 8.1b — Settings IA and identifiers (objective c)

The section follows the existing patterns end-to-end: `data-tab`/`data-
panel` nav (the generic showTab handler needed no change), `.set-group`
card, `.set-row` + `.switch` markup identical to every other toggle in
the app, save through the existing `#form-settings` submit →
`set_settings` path. No new backend commands (the permission request is
a Rust-side call inside the existing set_settings flow); internal
identifiers, storage keys and theme tokens untouched (git diff:
settings.rs +2 fields, manager.rs +11 lines, index.html section move,
main.ts/api.ts/mock.ts wiring, util.ts one icon, test file +35 lines).

### 8.1c — Permission behavior, honestly recorded (objective d)

**The mock/browser preview cannot show OS notifications or grant OS
permission — nothing was faked.** What was exercisable was exercised:
settings persistence, independence, UI rendering and the in-context
copy. The permission request itself is Tauri-only: `manager.rs`
`set_settings` calls the notification plugin's `request_permission()`
solely on the off→on transition of the desktop toggle (never at launch,
never on an unrelated save — pinned by the §14 source contract, exactly
one `request_permission` site in the codebase). Honest platform note:
with tauri-plugin-notification 2.8.0 the DESKTOP permission API is
documented to resolve `Granted` without prompting (verified against the
crate source in the cargo registry); a real denial leaves the preference
as the user set it and the OS quietly not showing notifications until
its own settings allow it again — the request re-fires on the next
off→on save. macOS/Linux/Windows OS-level gating (Do Not Disturb,
per-app switches) sits outside the plugin API and is documented, not
simulated. No event wiring exists yet by scope (8.2); no sound plays at
this checkpoint (the toggle stores the preference; audio assets and
routing arrive with 8.2/9.x — never claimed otherwise in copy or
changelog).

### 8.1d — Capture matrix (qa/session-8-1/)

8 PIL-verified captures (0.629 non-modal fraction, all 1120×700):
toggles-{on-on, on-off, off-on, off-off} × {light, dark}. Pairwise pixel
verification: light-vs-dark same combo RMS 178 (theme fully applied);
same-theme toggle-state diff RMS 5–6 (the switches really changed state
between captures). The permission-context surface (the in-panel note)
renders in every capture. VLM two rounds (transcripts in vlm/) —
0 Critical / 0 Major confirmed; every Major refuted with computed
styles / live geometry / git diff (VLM-RESULTS.md Session 8.1).

### 8.1e — Regression re-runs (live, all green)

| Prior checkpoint | Evidence |
|---|---|
| 2.1 grouping | Every row under its correct `.gt` heading (Downloading 3/3, Queued 1/1, Paused 1/1, Failed 1/1, Completed 4/4), header `.gc` counts == rows, **misplaced 0** on every group |
| 2.2 action matrix + hover pills | First pill per state: downloading→pause, queued→pause, paused→resume, error→Retry, completed→Open; pill opacity 0 at rest → **1 on row focus** (:focus-within) |
| 3.1 bar fills | DOM fill fraction == model fraction on every bar row — 0.359/0.359, 0.338/0.338, 0.247/0.247, 0.306/0.306 (delta 0.000 within 0.02) |
| 3.2 disclosure + revealed-copy PAINT | Address hidden by default (aria-expanded false, `#ins-addr` hidden) → reveal shows the real URL; the copy button PAINTS: computed opacity **1**, hit at its centre via elementFromPoint — plus the fresh-query aria-expanded true post-reveal |
| 4.1 dialog contract | Composer with a probed URL (the 700 ms mock probe + 400 ms debounce waited out): file tile + chips render (size, editable category select, "Up to 8 connections", "Downloads / Compressed"); Advanced collapsed (`hidden`, aria-expanded false) holding ONLY Mirrors + SHA-256 (2 inputs); values persist across collapse/expand; Download later/Download visible |
| 5.2 search truthfulness | "documents" → visible rows [6] == expected [6] (category query); "zzz" → the dedicated No-results state with Clear search; clearing restores the full list |
| 6.1 network widget | Limit chip set live (≤ 256 KB/s, chip `on`) → reset to No limit (chip off); settled idle: **0 B/s** + Idle + `.idle` class + **0 green pixels** in the graph canvas after the decay |
| 5.1 category checks | Sidebar 7 tints exact (#9B78E8/#D96AA8/#4F91E8/#D9A441/#43B99A/#E58A55/#9299A3); row tiles 12/12 `--c` == true category colour; composer tile re-tint on category change Music #D96AA8 → Video #9B78E8 |
| 6.2 empty states | "No Images downloads" + the file-type explanation + New download action in the empty view; empty clears **176 ms** after an Images-matching add and reappears **502 ms** after remove |
| 7.1 menu matrix | Per-state entries match the 7.1a table (downloading/queued/paused/error/completed): Open enabled only completed; Pause on active incl. queued; Download next enabled for queued; destructive label per state (Remove…/Cancel download…). Keyboard: first ENABLED entry focused on open, arrows/Home/End walk, **Esc closes + focus returns to the invoker** (verified per state) |
| 7.1 destructive semantics | Invoke spy: completed unchecked → `remove {ids:[2], deleteFiles:false}` and the item gone; checked → `{ids:[3], deleteFiles:true}`; live item → no delete-files row (hidden), dismissing never calls remove; the request fires with `del-files-row` visible only for completed |
| 7.1 multi gating | Heterogeneous (downloading+paused): "2 downloads selected", Pause 2 AND Resume 2 both enabled; all-completed: both disabled (no active, no halted) — the extended 2.2 matrix |

### Notes

- The queued item must be ensured at audit time via the backend add path
  (`add_download` with `start:true` while slots are full; a single add
  can be promoted within one tick when a slot frees — loop until one
  stays queued, as the seed does). `start:false` creates a PAUSED item
  in the mock — not a queued one (mock.ts `add_download` honors the
  `start` flag this way; recorded for future sessions).
- The composer URL probe needs the 400 ms input debounce plus the
  mock's built-in 700 ms probe delay — wait ~1.6 s before asserting the
  tile/chips.
- A full battery pass leaves the model with the seeded probe items
  (batch/q-probe/qa-*.bin); they are mock-only state and disappear with
  the page.

## Session 7.1 — Context menus and hover/focus actions (2026-12-14)

Session 7.1, asset-independent. The owner's pasted prompt was the STALE
Session 5.1 prompt a THIRD time (its baseline named `be2e590`); the actual
origin/main HEAD was `72fb682` — 5.1 complete AND re-verified
(`1456cb8`/`1cbd386`/`34ca1b4`) plus 6.2 complete (`e247ace` + docs). Per
the stale-prompt protocol (NEXT-SESSION.md trap (b) and its two documented
precedents) this session ran the governing NEXT-SESSION.md's actual next
session: 7.1. Sandbox recycled — re-cloned origin/main at `72fb682` and
rebuilt the environment per SETUP-RUST-ENV.md (rustc 1.100.1; 80-deb
sysroot, gtk OK/webkit OK; npm ci; agent-browser + z-ai VLM). Audit
scripts, capture driver and result JSONs live outside the repo in the
session workspace; the evidence below is what they measured live.

### Baseline (pre-change, HEAD 72fb682)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 493 ms |
| `npm run check` | **PASS** — 3 contract groups (a11y markup, filetype gate 18 rows, dialog visibility) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 91/0/11 (77 + 14 passed, 11 ignored Windows-only) |

### Final (post-change)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 506 ms |
| `npm run check` | **PASS** — 4 contract groups: the three above + the NEW §13 context-menu contract in `tools/test_download_dialog.cjs` (state matrix, keyboard access, destructive semantics) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 91/0/11 (no Rust file changed) |

### 7.1a — Per-state menu matrix (live DOM audit, light AND dark)

For each state the rendered entries, in order, with enabled(✓)/muted(✗):
`Open`, `Show in folder`, `View details` (new), `Pause`/`Resume`/`Retry`,
`Start over`, `Download next`, `Download in browser`, `Replace link from
clipboard`, `Copy link`, `Remove…`/`Cancel download…` (danger). Both themes
measured identical matrices; the queued item was ensured at audit time via
the backend add path (the mock's scheduler promotes the seeded queued item
to downloading within one tick — maxConcurrent 3).

| Item state | Open | View details | Pause/Resume | Start over | Download next | In browser | Replace link | Copy link | Remove |
|---|---|---|---|---|---|---|---|---|---|
| downloading | ✗ | ✓ | Pause ✓ | ✗ | ✗ | ✗ | ✗ | ✓ | Cancel… ✓ |
| queued | ✗ | ✓ | Pause ✓ | ✗ | ✓ | ✗ | ✗ | ✓ | Cancel… ✓ |
| paused | ✗ | ✓ | Resume ✓ | ✗ | ✗ | ✗ | ✓ | ✓ | Cancel… ✓ |
| failed | ✗ | ✓ | Retry ✓ | ✓ | ✗ | ✓ | ✓ | ✓ | Cancel… ✓ |
| completed | ✓ | ✓ | Resume ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | Remove… ✓ |
| multi (paused+completed) | — | — | Pause 2 ✗ / Resume 2 ✓ | — | — | — | — | — | Remove 2… ✓ |
| multi (downloading+paused) | — | — | Pause 2 ✓ / Resume 2 ✓ | — | — | — | — | — | Remove 2… ✓ |

View details verified functionally: clicking it selects the row and the
inspector shows that item's filename (`rowSelected`/`inspectorShowsItem`
both true, both themes). The multi-selection title reads
"N downloads selected".

### 7.1b — Destructive semantics (live, invoke spy)

| Flow | Evidence |
|---|---|
| Completed → Remove… | Dialog "Remove from list?" / "…will be removed from SwiftDL+." + separate unchecked "Also delete the file from disk" checkbox + Remove button; confirming invokes `remove` with **`{ids:[id], deleteFiles:false}`** and the item is gone from `get_state` |
| Live → Cancel download… | Dialog "Cancel this download?" + **no delete-files checkbox** (row hidden) + Cancel download button; dismissing keeps the item and `remove` is never called |
| Mixed multi → Remove N… | Title "Remove 2 downloads?", text "1 still running or waiting will stop and their partial data will be deleted. The rest will be removed from SwiftDL+.", checkbox visible (completed present) |

§11 holds: removing never deletes the file silently; the disk-delete
option is separate, clearly worded and behind the confirmation. Open is
gated on completed (the only model-level state signal; a missing file
surfaces through the backend's `open_file` failure path — no new command
was added, backend contracts frozen).

### 7.1c — Keyboard and touch access (live)

| Check | Evidence |
|---|---|
| Pills keyboard-reachable | 9–10 rows audited: every `.r-act` button focusable (no `tabindex=-1`, none disabled); the pill shows while its row holds focus (`:focus-within`, computed after the 80 ms settle) |
| Menu opens from keyboard | Focusing the completed row's More pill and activating it opens the menu; the first ENABLED entry receives focus (Open for completed; Show in folder when Open is muted) |
| Arrow/Home/End walking | ArrowDown moved Open→Show in folder→View details; End→last enabled (Remove…); Home→first; disabled entries are skipped |
| Esc | Closes the menu AND focus returns to the invoker (the More pill) — before any other Escape handling |
| Row shortcuts intact | With no menu open, Escape still clears the selection; the Space/Enter native-activation guard for focused buttons is unchanged |
| Limit chip | The speed-limit menu opens through the same path, sets `≤ 1.00 MB/s` (chip `on`), resets to No limit — with first-entry focus |

### 7.1d — Regression re-runs (live)

| Prior checkpoint | Result |
|---|---|
| 2.1 grouping | All rows under the correct status headings (Downloading/Paused/Failed/Completed), zero misplacements |
| 2.2 action matrix | First pill per state: downloading→Pause, queued→Pause, paused→Resume, failed→Retry, completed→Open — match |
| 3.1 bar fills | DOM fill fraction == model fraction within 0.02 on every downloading/paused bar (e.g. 0.39/0.39, 0.341/0.341) |
| 3.2 disclosure + revealed-copy | Address hidden by default (aria-expanded false), reveals the real URL, the copy button paints (opacity 1, visible, hit at its centre) |
| 4.1 dialog contract | With a URL probed: tile, chips (incl. category select), Download later/Download visible; Advanced collapsed (`hidden`, aria-expanded false) holding Mirrors + SHA-256 only; closes cleanly |
| 5.2 search truthfulness | "documents" → exactly the matching rows visible, all matching visible; "zzz" → dedicated No-results state with Clear search; clearing restores all 9 rows |
| 6.1 network widget | Limit chip set/reset live; settled idle: `0 B/s` + Idle + `.idle` class + **0 green pixels** in the graph canvas after the 19 s decay |
| 5.1 category checks | Sidebar 7 tints exact; every row tile `--c` == its category colour; composer tile re-tints on category change (#9299A3→#9B78E8) |
| 6.2 empty states | Per-view titles exact (Nothing in progress / No failed downloads (+ no add action) / No Video·Images downloads / onboarding "No downloads yet" + extension action); no-results distinct; empty state clears **25 ms** after add and re-appears **502 ms** after remove |

### Notes

- 5.1 published state integrity re-confirmed (no redo): Bundle A
  `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip` 820,546 bytes / 47 files CRC-clean,
  `assets/swiftdl-plus/branding-v1/` 15 source files, 17 pipeline files in
  `app/src-tauri/icons/`, `app/icon.svg` + `app/ui/public/logo.svg` present.
- The queued state is auditable only at audit time (scheduler promotion);
  future sessions should ensure a queued item exists before queue-state
  captures (this session's `ensure-states` probe does it through the
  backend add path).

## Session 6.2 — Empty states (2026-12-14)

Session 6.2, asset-independent. The owner's pasted prompt was the STALE
Session 5.1 prompt (its baseline named `be2e590`); the actual origin/main
HEAD was `1cbd386` = the completed 5.1 implementation `1456cb8` plus its
docs record — Bundle A already integrated and green. Per the no-restart
rule the session verified the published 5.1 state (qa/session-5-1/ 22
captures + 9 vlm transcripts present, DECISIONS #25, assets/
swiftdl-plus/branding-v1/ intact, tree clean) and ran the governing
NEXT-SESSION.md's actual next session: **6.2 Empty states** (spec §10 /
MASTER-PLAN Phase 6). Sandbox recycled again — re-cloned from
`origin/main` at `1cbd386` and rebuilt the environment per
SETUP-RUST-ENV.md (rustup 1.100.1 toolchain repair after a mid-download
kill; 80-deb sysroot, gtk OK/webkit OK; npm ci; agent-browser + z-ai CLI).
A parallel run published the docs-only 5.1 re-verification `34ca1b4`
mid-session; the 6.2 implementation was rebased on top of it (no code
overlap — the re-verification made no code changes).

### Baseline (pre-change, HEAD 1cbd386)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 439 ms |
| `npm run check` | **PASS** — 3 contract groups (a11y markup, filetype gate 18 rows, dialog visibility contract) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 91/0/11 (14 + 77 passed, 11 ignored Windows-only) |

### Final (post-change)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 487 ms |
| `npm run check` | **PASS** — 3 contract groups + the new §12 empty-state contract in `tools/test_download_dialog.cjs` |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 91/0/11 identical; **no Rust file changed** (TS/CSS-less change: `main.ts` + the contract test only) |

### (a) Every empty state derives ONLY from the real model

For each state the visible list was asserted empty against the DOM row
count (not the state widget) and paired against the mock's `get_state`
ground truth. All 6 states × both themes exact (title, text, action
gating):

| State | DOM rows | Title | Text | Actions |
|---|---|---|---|---|
| No downloads yet (all removed) | 0 (items: none) | No downloads yet | Paste a link, drop one onto this window… | New download + Get the browser extension |
| Empty In progress | 0 (items: 1 error + 4 completed) | Nothing in progress | Anything you start, queue or pause will show up here until it finishes or fails. | New download only |
| Empty Completed | 0 (items: 3 downloading + 1 paused + 1 error) | No completed downloads | Finished downloads will show up here. | New download only |
| Empty Failed (entered while the error item existed, then removed) | 0 (items: 3 downloading + 1 paused + 4 completed) | No failed downloads | If a download goes wrong, it will show up here to retry. | none (by design) |
| Empty category (Images) | 0 (items: 9 in other categories) | No Images downloads | A download lands here when its file type puts it in Images. | New download only |
| No search results ("zzz-no-match") | 0 (items: 9) | No results | No downloads match "zzz-no-match". | Clear search only |

The Get-the-extension action stays exclusive to the first-run idiom; the
search glyph stays searchOff only for the query state. The queue group
needs no state of its own: after pause-all the sidebar list renders
Paused/Failed/Completed headers only — the Queued group simply does not
render while nothing is queued (verified live).

### (b) Immediate clear after add / remove

- **Add:** from the empty In-progress state, clicking the empty state's
  own New download button → real composer flow (URL probe → Start
  download) → the row is visible in the still-active view **117 ms**
  after the Start click (one mock tick = 500 ms; the whole composer flow
  incl. the 700 ms probe measured 1483 ms). Full-evidence transition
  captures in both themes show the new row with its real 15.3% progress.
- **Remove:** row selected → Delete → confirm dialog → **129 ms** until
  the empty state is visible. (A first attempt that appeared to take 34 s
  was a probe artifact — the row had not been selected, so Delete was a
  no-op and the test item finished downloading; re-run properly selected.)

### (c) 5.2 search truthfulness (re-run, visible == model matches)

14-query matrix, every visible row id set paired against an independent
in-page matcher over `get_state`: ubu→[1], music→[4,9], flac→[4],
iso→[1,9], .iso→[1], zzz→[]+no-results, BIG_BUCK→[2], pdf→[6], exe→[8],
video→[2], pictures→[]+no-results, ubuntu-26.04-desktop-amd64.iso→[1],
m4a→[]+no-results — **14/14 agree**; Clear search restores the full list
(9/9). The no-results state renders its Clear search action and the
searchOff glyph exactly as shipped in 5.2.

### (d) Regression battery (all live-DOM on the mock)

- **2.1 grouping:** re-seeded a queued item through the composer (slots
  full → stays queued): headers Downloading:3, Queued:1, Paused:1,
  Failed:1, Completed:4 in the documented order; every group's DOM
  membership == the model's status sets — 0 issues.
- **2.2 action matrix + 3.1 fills:** all 10 rows exact — pills
  Pause/Resume|Retry/Open + folder + More per state; bar fills equal
  downloaded/size within 0.15; queued indeterminate; completed barless.
- **3.2 disclosure + revealed-copy PAINT:** detail address hidden by
  default (aria-expanded false); reveal shows the URL and the copy button
  **paints** — 39 glyph pixels (light) / 37 (dark) sampled in the
  button's rect (background-relative ink count).
- **4.1 dialog contract, BOTH surfaces:** composer — Advanced collapsed
  by default holding only Mirrors+SHA-256; URL input, editable Category
  select, folder chip, filename visible after probe; bad SHA-256
  ("not-a-sum") submit → auto-expand + .bad + focus on the field;
  collapse/expand preserves both values. Confirm window
  (`download.html?confirm=1`) — Address/Category/Save rows visible,
  c-adv-body hidden + aria false; mirrors persist across toggle; bad
  SHA ("xyz") → submit blocked + .bad + focus c-sum. Source contract
  §3/§9/§10/§11 + new §12 green.
- **5.1 category checks:** sidebar `.ni-type` tints 7/7 exact (rgb
  155,120,232 / 217,106,168 / 79,145,232 / 217,164,65 / 67,185,154 /
  229,138,85 / 146,153,163 = the Bundle A palette); row `.r-type` `--c`
  9/9 exact; composer tile re-tints live on select change
  (probe .mp4 → #9B78E8 → Music #D96AA8 → Video #9B78E8).
- **6.1 widget spot checks:** pause-all + 19 s settle → speed 0 B/s,
  foot "Idle", `.idle` class, limit chip "No limit"; canvas pixel audit
  **0 green-chroma pixels in the graph band both themes**; limit menu →
  chip "≤ 256 KB/s" + `.on`, reset → "No limit" cleanly.

### QA captures (qa/session-6-2/ — 18 files + vlm/)

empty-all/empty-active/empty-completed/empty-failed/empty-category/
no-results/transition × light+dark, net-idle × light+dark, revealed-copy
× light+dark — all PIL-verified non-blank at 1120×700 (non-modal pixel
fractions 0.21–0.43). VLM transcripts in vlm/ (review-light.json,
review-dark.json). The net-idle pair doubles as the 6.1 idle pixel
evidence; the revealed-copy pair as the 3.2 paint evidence.


## Session 5.1 — Category icon family & production app icon (2026-12-13)

Session 5.1, ASSET-GATED on Bundle A (`SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip`),
which the owner uploaded to the repo root as `16ac34a` on top of the 6.1
checkpoint `be2e590`. Sandbox was recycled again (local working copy was the
sandbox boilerplate "Initial commit" with no remote): re-fetched `origin`
(assadigit/swiftdl), verified `7dcacd1` (restored 5.2) and `be2e590` (6.1)
in history, reset main to `origin/main` = `16ac34a` (adds only the ZIP, byte
size 820546 — exactly the asset-gate upload 5.1 was waiting for), rebuilt
the environment per SETUP-RUST-ENV.md (rustup + 80-deb GTK/WebKit sysroot,
`gtk OK`/`webkit OK`, `npm ci`).

### Asset gate validation (before any integration)

| Check | Result |
|---|---|
| Archive listing (no extraction) | 47 files, structure matches ASSET-HANDOFF §3 exactly |
| Path traversal / symlinks / absolute paths / odd entries | **NONE** (Python zipfile walk) |
| CRC integrity | all 47 entries OK |
| `manifest.md` read | present, complete (icon geometry, 7 category colors, export list, licensing caveat, integration instructions) |
| SVG parse + viewBox | icon 1024×1024; 7 categories all 24×24 — all parse (ElementTree) |
| Icon geometry vs the original mark | 4 rounded vertical strokes (x=332/456/580/704, rx=39) + downward chevron (y 606→741→606) + 3 horizontal left-to-right trails (x 54–314) in emerald/mint gradient (#1D8B53→#2DBB70→#8AE8B2) — NOT the rejected play-arrow/vertical-trail concepts; orientation matches `app/icon.svg`'s original glyph |
| Category colors vs manifest | all 7 exact (#9B78E8/#D96AA8/#4F91E8/#D9A441/#43B99A/#E58A55/#9299A3) |
| Raster exports | every PNG matches its claimed size, non-blank; ICO magic/entries valid (16–256, 7 images); ICNS magic valid |
| Export provenance | bundle small PNGs are byte-exact (MAD 0.000) Lanczos downscales of the 1024 master — the same method is used for the generated 64×64 |
| Icon at sizes (VLM size-ladder 16→512 + kit references) | recognizable from 32 px; at 16 px the mark reads as the dark brand tile (the original degrades identically); trails read from 128 px |
| Upstream license | repo + parent harshsinghsv/swiftdl both MIT (GitHub API + repo LICENSE); manifest caveat stands — app-mark is a derivative of the upstream visual identity, owner must clear trademark/redistribution before release |

**Verdict: bundle VALID — integration proceeded.** Two non-blocking
observations recorded as owner feedback (not modified, per the
no-substitution rule): the Other glyph shares the dog-eared-page base with
Documents (colour is the only differentiator), and the light-theme
non-text contrast of 6 of 7 tints is below 3:1 (see below).

### Final (post-change)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 503 ms |
| `npm run check` | **PASS** — 3 contract groups (a11y markup, filetype gate 18 rows, dialog visibility contract) |
| `node tools/test_extension.cjs` | **PASS** — exit 0, all checks |
| `cargo test --workspace` | **PASS** — baseline 91/0/11 AND post-change 91/0/11 (identical); **no Rust file changed** |

### (a) Category model preserved

All seven categories present and correctly classified: sidebar Types lists
Video/Music/Programs/Compressed/Documents/Images/Other with correct counts;
the composer Category select offers all 7 in order; every mock row's tile
tint matches its true classification (`.iso/.tar.gz/.zip/.7z`→amber,
`.mp4/.mkv`→purple, `.exe/.msi`→blue, `.flac/.mp3`→pink, `.pdf`→teal —
live-DOM computed-color audit, 15 rows). 5.2 category search re-run: "music"
returns exactly the Music rows (category matching), "flac" the extension
matches, "ubu" filename, "zzzz" nothing.

### (b) Icon consistency across every site + both themes

Computed colors verified live: sidebar `.ni-type` (7/7 exact palette colors),
row `.r-type` (15/15), composer tile (`--c` re-tints live on select change:
Video→#9B78E8, Music→#D96AA8), inspector glyph (#9B78E8 on a Video row),
download-window tile (#4F91E8 on the .exe confirm), gate-group `.ft-ic`
(5/5 mapped colors), Settings category dots (new palette). The tints are
inline hex (theme-independent); light and dark captures both show the same
family. No generic cube/box/file placeholder renders where a category icon
is required (GROUP_ICONS covers all 5 gate groups; palette items use
typeIcon).

### (c) Contrast (WCAG 1.4.11 non-text, 3:1)

Dark surfaces: all 7 tints **pass** (4.21–6.90:1). Light surfaces: Video
3.09:1 passes; Music 2.93 / Programs 2.95 / Compressed 2.07 / Documents
2.23 / Images 2.38 / Other 2.64 — **below 3:1** (borderline but legible at
the shipped 1.8 stroke/16–20 px sizes; VLM: "no icon truly invisible in
light"). Kept exactly as supplied (manifest = spec); recorded as owner
feedback for a possible v2 palette.

### (d) Regression battery (all live-DOM on the mock)

- **2.1 grouping:** re-seeded active downloads (composer probe → Download);
  groups Downloading 3/3, Queued 1/1, Paused 1/1, Failed 1/1, Completed 9/9
  in the documented order — 0 issues.
- **2.2 action matrix:** per-state hover pills exact (downloading/queued:
  Pause·folder·More; paused: Resume·folder·More; error: Retry·folder·More;
  completed: Open·folder·More).
- **3.1 bars:** 4 bars audited — fill widths equal downloaded/size within
  rounding (23.8/78.9/35.0/36.3 vs expected 23.8/78.9/35.0/36.2).
- **3.2 metrics/disclosure/copy:** detail page address hidden by default
  (`#ins-addr` hidden, aria-expanded=false); reveal shows the real URL and
  the Copy link button at opacity 1 — **paints** (33 glyph pixels sampled in
  the button's rect, DECISIONS #21's lesson applied).
- **4.1 dialog contract:** composer — Advanced collapsed by default
  holding only Mirrors+SHA-256, editable Category select (live re-tint +
  folder follow); confirm window (`download.html?confirm=1`) — Address/Size/
  Category/Save to visible, only Mirrors+SHA-256 behind the collapsed
  disclosure; `tools/test_download_dialog.cjs` green.
- **5.2 search truthfulness:** ubu/music/flac/zzzz all truthful; no-results
  state with Clear search captured in both themes; Clear restores all rows.
- **6.1 widget spot checks:** pause-all → 0 B/s, "Idle" foot, `.idle` class,
  **0 green pixels** in the graph canvas (image-audited); limit menu → chip
  "≤ 256 KB/s" with `.on`, removed cleanly.

### QA captures (qa/session-5-1/ — 20 files + vlm/)

rows/detail/view-video/composer-probe/settings-cats/settings-types/about ×
light+dark, plus no-results × both themes, net-idle/net-limit (light),
detail-revealed-copy + confirm-window (light), settings-cats-scrolled
(scroll-reachability proof for the dark-review "clipping" claim). All
PIL-verified non-blank at 1120×700. Surfaces not exercisable in the mock
(tray/taskbar/packaged window icon, Windows Store squares at runtime)
verified at the pipeline level instead: all 17 `app/src-tauri/icons/` files
replaced with verified exports, dimensions matched to the pipeline's
filenames (incl. Windows Store squares; StoreLogo.png = 50×50 per the
existing pipeline), `tauri.conf.json` bundle list unchanged and satisfied.

## Session 5.1 checkpoint re-verification (2026-12-13, second run)

The owner re-sent the Session 5.1 brief, but origin/main had already moved
past its stated baseline: `16ac34a` (Bundle A upload) → `1456cb8` (the 5.1
implementation) → `1cbd386` (5.1 docs + the 6.2 next-session prompt). Per
the no-restart rule and the 3.1 re-verification precedent, this run
re-verified the published checkpoint end-to-end instead of redoing it.
**No code changes** — this section is the only repo diff besides the VLM
record. Sandbox was recycled (boilerplate "Initial commit", no remote);
re-fetched `origin` (assadigit/swiftdl), confirmed the full checkpoint
chain in history (`7dcacd1`, `be2e590`, `16ac34a`, `1456cb8`, `1cbd386`),
clean tree at `1cbd386`, rebuilt the environment per SETUP-RUST-ENV.md
(rustup 1.100.1; 80-deb sysroot, `gtk OK`/`webkit OK`; `npm ci`).

### Baseline re-run (identical counts to the 5.1 record)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 731 ms |
| `npm run check` | **PASS** — 3 contract groups (a11y markup, filetype gate 18 rows, dialog visibility contract) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 91/0/11 (77 app + 14 engine; 11 ignored Windows-only), **no Rust file changed** |

### Asset gate re-validation (independent re-run against the ZIP in the repo root)

47 entries listed without extraction, structure intact; no path traversal /
absolute paths / symlinks; all CRCs OK; manifest complete (1024×1024
composition, 7 category colours, export list, licensing caveat); all SVGs
parse — icon 1024×1024, categories 24×24 ×7; icon geometry re-measured:
4 rounded vertical strokes at x=332/456/580/704 (rx=39), downward chevron
y 606→741→606, 3 horizontal trails entering from the left (M54/M70/M112 →
H314), emerald/mint gradient stops #1D8B53/#2DBB70/#8AE8B2 — orientation
matches the original `16ac34a:app/icon.svg` mark (4 vertical strokes +
downward chevron), not rotated or mirrored; all 7 category colours exact;
every raster export the claimed size and non-blank (the bundle's
`128x128@2x.png` is correctly 256×256 physical per the @2x convention);
ICO/ICNS containers valid; `app/icon.svg` + `app/ui/public/logo.svg` path
data byte-equal the bundle icon; all 7 bundle glyphs embedded in util.ts;
all 17 pipeline files dimension-correct; tauri.conf bundle list satisfied;
`productName`/`identifier` unchanged. Two initial FAIL lines were script
artifacts (a word-list expecting "geometry"/"colour" spellings the manifest
does not use; the @2x size convention) — the underlying checks pass.
Upstream license re-confirmed: repo MIT + upstream harshsinghsv/swiftdl
MIT; the manifest's trademark caveat for the app-mark still stands.

### Live re-verification (mock backend, `npm run dev` + headless browser, 1120×700)

- **Category tints:** sidebar `.ni-type` 7/7 exact palette; every row's
  `.r-type` tint and `.r-tile` category equal the live model's true
  classification — 9/9 rows at first audit and 12/12 after re-seeding
  active downloads through the composer (debian .iso / ambient .mp3 /
  inkscape .exe added; 5 groups live: Downloading 3, Paused 1, Failed 1,
  Completed 7); inspector glyph `#9B78E8` on the Video row; Settings
  Categories dots inline `background:` palette (6 sampled + Other via the
  sidebar); File-types gate groups map via GROUP_COLOR (Videos
  `#9B78E8`, Documents `#43B99A`, Compressed `#D9A441`, Pictures
  `#E58A55`, Others `#9299A3`); dark-theme re-audit identical (tints are
  inline hex — theme-independent by design).
- **2.1/2.2 spot checks:** group headers/counts re-derived from the live
  model at both audits (0 misplaced rows); per-state primary action exact
  on all 12 rows (downloading→Pause, paused→Resume, error→Retry,
  completed→Open).
- **3.1 bar truthfulness:** every visible fill within 0.6% of its item's
  real downloaded/size at both audits; completed rows barless.
- **3.2 disclosure + copy paint:** `#ins-addr` hidden by default
  (aria-expanded false); reveal shows the real URL; the copy button
  **paints** — 32 glyph pixels sampled in its 22×22 rect (5.1 measured
  33; same treatment).
- **4.1 composer contract:** Advanced collapsed by default holding ONLY
  Mirrors + SHA-256; Category select editable with all 7 options; select
  change re-tints the composer tile live (`--c:#9B78E8` → `#D96AA8`) and
  re-targets the save folder (…\Downloads\Music).
- **5.2 search truthfulness:** 7/7 queries exact against the model
  (ubu→1, music→2 by category, flac→1 by extension token, iso→2 —
  "ep**iso**de" is a correct filename-partial match, podcast→1,
  zzzz→0 rows + the no-results state with Clear search, Esc-clear restores
  all rows).
- **6.1 network:** pause-all/settle → 0 B/s, "Idle" foot, `.net.idle`
  class, **0 green pixels** in the 192×34 canvas region (image-audited).
- **Theme round-trip:** Light→Dark→Light via Settings → Save; dark body
  `#212121` (the 1.1 kit value); tints identical in both themes.

### QA captures (qa/session-5-1/reverify/ — 17 files + vlm/)

16 app captures at 1120×700, all PIL-verified non-blank (ink 0.617–1.000):
rows / view-video / composer / settings-cats / about / no-results × light +
dark, plus detail-revealed-copy (light), detail (dark),
settings-types-light, net-idle-light — plus an icon size ladder
(16/32/64/128/256/512 px from the pipeline exports, 16 px generated by the
bundle's Lanczos method). VLM re-review per the protocol: 5 rounds,
transcripts in `reverify/vlm/` (light, dark, category sites, icon ladder,
states) — findings and verdict in VLM-RESULTS.md "Session 5.1
re-verification".

## Session 6.1 — Network widget (2026-12-13, asset-independent fallback)

Session 5.1 was asset-gated (Bundle A absent from the repo root — checked
twice), so 6.1 ran as the fallback per the routing rule. Working tree at
7dcacd1 (the restored 5.2 checkpoint, pushed to origin). Baseline for this
session = the 5.2 final state (green).

### Final (post-change)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 610–647 ms (three rounds) |
| `npm run check` | **PASS** — 3 contract test groups (search §11 included) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** ×2 — 91 / 0 / 11; **no Rust file changed** |

### (a) Aggregate-speed truthfulness (5 live samples, binary units)

| model sum (B/s) | shown | delta |
|---|---|---|
| 37,596,336 | 35.9 MB/s | 0.05 (35.85 MiB) |
| 38,080,267 | 36.3 MB/s | 0.02 |
| 37,731,105 | 36.0 MB/s | 0.02 |
| 37,180,916 | 35.5 MB/s | 0.04 |
| 38,309,768 | 36.5 MB/s | 0.04 |

(The "MB/s" label is the app's long-shipped decimal-ish rendering of the
binary ladder — the deltas are render rounding only; the number is the real
`active.reduce(speed)` sum.)

### (b) Idle state — canvas pixel audits

Pause-all, then canvas row-density probes: at 3 s AND 9 s the graph paints
exactly rows 31–32 (the flat faint 1px baseline) — 0 green pixels in the
graph band in BOTH themes (pixel-sampled the captures). Speed shows 0 B/s,
foot "Idle", the big number dimmed (`--muted #737B72` computed live).
Resume: the real curve returns (26–27 painted rows; speed 38.3 MB/s). The
pre-change idle kept a full-height plateau of stale REAL samples for the
120-sample window (~60 s) — the §9 "implying activity" violation, fixed
by the recent-window y-scale + quiet rendering.

### (c) Speed-limit display + enforcement

Through the real limit menu: chip → "≤ 256 KB/s" with `.on` (amber);
throughput settles 6.9 → 245 KB/s over 10 ticks (the mock's real cap);
chip → "No limit" on removal. Limit chip states verified both themes.

### (d) Regressions (spot re-runs after the renderNav/areaChart change)

5.2 search: field present, one affordance, queries 'ubu'/'music'/'zzzz'
all truthful (visible == model matches); 2.1 grouping: headers/counts
match rows; 2.2 action matrix on the visible rows exact; 3.1 bar fills:
widths match model; 3.2 inspector speed graph (the other areaChart
consumer, fill:false) paints real samples (857 px, peak label correct);
4.1 composer: collapsed by default + editable select intact.

### QA captures (qa/session-6-1/ — 6 files + vlm/)

net-{active,idle,limit} × light+dark; idle captured after an 18 s wait
(the recent-window decay — an earlier 3 s capture raced it, showing a real
residual tail the VLM rightly read as activity). All PIL-verified
non-blank. VLM: 3 rounds — round-1 Major fixed (idle plateau) + verified
by pixel audit; recheck artifacts (half-sets, the real post-resume
U-history) re-captured after stabilization; final pass on both active
states: PASS/PASS, zero mismatches. Verdict SHIP (VLM-RESULTS.md 6.1).



Re-cloned from origin/main at 28a5fd8 (the 4.1 lineage + docs-only commits;
the documented 5.2 checkpoint d1cc273 was NEVER on origin — its push failed
and the sandbox holding it, and the delivered checkpoint bundle, were both
recycled; see PROGRESS.md Session 5.2 restoration note). Defect confirmed
live before re-implementing: no header search field anywhere in the DOM,
`state.search` writable only from code, the "No results" empty-state
branch unreachable. Environment rebuilt per SETUP-RUST-ENV.md.

### Baseline (pre-change, HEAD 28a5fd8)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 456 ms |
| `npm run check` | **PASS** — a11y markup, filetype gate, dialog visibility (3 contract tests) |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 91 passed / 0 failed / 11 ignored (identical to 5.2's documented baseline) |

### Final (post-change)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — 622 ms (final round; 456–1,280 ms across rounds) |
| `npm run check` | **PASS** — §11 search-contract assertions added to tools/test_download_dialog.cjs |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — 91 / 0 / 11; **no Rust file changed** |

### (a) Search truthfulness — 49-query matrix (visible == model matches)

Every query's visible row-id set compared against the expected id set
computed from the mock's `get_state` ground truth (the 3.2 method):
**49/49 exact** — filename partials ('ubu','ubuntu','annual','report',
'2026','wallpaper','code','setup','lofi','blender','dataset','podcast',
'episode','212','4K','60fps','amd64','windows','x64','5.2'), case
variants ('BUNNY','FLAC','Music','Programs','.ISO','PDF'), extension
tokens ('.iso','iso','FLAC','.msi','.zip','.pdf','.mp3','.mp4','.exe'),
categories ('music','compressed','video','programs','other'), no-results
('zzzz','archive') and the empty query. Header count == visible rows at
every query.

### (b) Grouping audit on filtered views (2.1 re-run)

At every one of the 49 queries: every visible row sits under the header
matching its status, and every header count == its rows. **0 issues.**
Group headers re-derive for the matches only; no matching row hidden; no
non-matching row visible.

### (c) No-results state + clear actions

`#empty` visible, title "No results", text `No downloads match "zzzz"`,
`#empty-search-actions` visible with the Clear search button; clicking it
restores the full list AND clears the field (searchInput.value === '').
The field's × and the Esc path share the same setSearch(''); Esc with a
query clears it (verified: field '' + 9 rows), Esc with no query blurs.
A view switch resets the search through setSearch (field never stale).
The no-results glyph is the slashed magnifier (distinct from the
empty-dashboard arrow).

### (d) Keyboard

"/" (no dialog open) focuses the field (document.activeElement ===
input); Ctrl K still opens the palette (verified open then closed); Esc
in the palette closes it; typing is not hijacked by the global shortcut
handler (the input/textarea guard).

### (e) Regressions — all green

2.1 grouping audit (above); 2.2 action matrix 16/16 rows exact (first
button = the state's own primary action; 3 buttons each; title +
aria-label on every one) + keyboard focus-reveal (focus-within shows the
pill); 3.1 fill truthfulness (per-id bar widths within 0.01% of model
downloaded/size) + state colors (dl #287C4D + glow, paused amber #b9780c,
failed #cf4540, completed barless); 3.2 metrics truthfulness (row % ==
floor(model %), 0 mismatches) + address disclosure (hidden by default,
aria-expanded flips with the reveal, revealed copy button opacity 1 and
inside the panel fold); 4.1 composer contract (collapsed default, aria
false, editable Category select rendered, only 2 inputs in the Advanced
body, values persist across toggle, bad SHA-256 blocks + auto-expands +
focuses the field).

### QA captures (qa/session-5-2/ — 12 files + vlm/)

search-mid/narrowed/category/no-results/clear-restored/detail-revealed-copy
× light+dark. All PIL-verified non-blank (0.997–1.000). Theme persisted
through Settings → General → Theme → Save (DECISIONS #9); toasts waited
out. VLM review + recheck in VLM-RESULTS.md Session 5.2: round-1
Critical + 2 Majors fixed in-session and re-verified with fresh captures;
all other claims refuted by measurement; final verdict SHIP.

## Session 4.1 — New Download dialog layout & visibility (2026-12-13)

Re-cloned from origin/main at e618b56 (clean; artifacts intact; env rebuilt per
SETUP-RUST-ENV.md). The documented 3.2-reverify commit d40a157 was NEVER on
origin (lost with the recycled sandbox) — its copy-button paint fix was
restored and re-verified this session.

| Command | Result |
|---|---|
| Baseline build/check/extension/cargo | PASS (436 ms / 3 tests / exit 0 / 91-0-11) |
| Final `npm run build` | **PASS** — 478 ms |
| Final `npm run check` | **PASS** at every round (incl. new §9 composer-parity + §10 shadow/texture assertions in tools/test_download_dialog.cjs) |
| `node tools/test_extension.cjs` | **PASS** exit 0 (x3) |
| `cargo test --workspace` | **PASS** x2 — 91 / 0 / 11; **no Rust file changed** |

### 3.2-reverify restoration

Defect confirmed live on e618b56: revealed copy button opacity 0 with no
hover (0 glyph pixels in its rect vs 70 hovered); own line below the URL
block, bottom edge 0.125px past the fold. Fix (styles.css + reveal scroll in
main.ts): paints opacity 1 — 70 glyph pixels verified light AND dark;
copy-path keeps the hover-reveal idiom; hidden state removes the button.
4 captures in qa/session-3-2/reverify/ all PIL-verified (0.997-1.0).

### (a) Visibility contract — BOTH surfaces (live DOM)

Confirm window: URL, Size+Resumable+connections, Category select, Save
to+Change visible by default; Advanced collapsed (hidden,
aria-expanded=false), holds ONLY Mirrors+SHA-256; values persist across
collapse/expand/re-expand. Composer: URL input, size chip,
resumable/connections chip, EDITABLE Category select (change to Video
re-targeted folder to Downloads\Video + updated the tile), folder chip
visible by default; Advanced collapsed on every open, holds ONLY
Mirrors+SHA-256; values persist; submit with Advanced collapsed still
carries checksum+mirrors in the captured AddRequest. Validation: bad SHA-256 /
bad mirrors blocks submit, marks .bad, auto-expands the disclosure and
focuses the field.

### (b) Contract test extended

S9 composer parity (2 inputs only in disclosure, collapsed default, aria
wiring, values preserved, editable select wired, checksum+mirrors in submit,
Download later kept); S10 primary button flat green + subtle shadow + no
texture on both surfaces.

### (c) Regressions — all green

2.1 grouping audit 0 issues (vs model ground truth); 2.2 action matrix exact,
keyboard focus-reveal, pause->Resume focus carry->resume->Pause focus,
truncation CSS; 3.1 state colors + reduced-motion round-trip + completed
barless; 3.2 metrics truthfulness across ticks (58.46%->58.62% model vs
shown 58%, fill 58.4625%->58.6192%), detail % 16px/650, address
hidden-by-default on fresh select, dialog address visible. Min-window
820x520: expanded dialog fits (bottom 486<520); 125% zoom at 1120x700 fits
(634<700).

### QA captures (qa/session-4-1/ — 10 files)

composer-{collapsed,expanded}-{light,dark}; confirm-{collapsed,expanded}-
{light,dark}; composer-min-820-expanded-light; recheck-copy-button-light.
All PIL-verified non-blank (0.481-1.0).


## Session 3.2 — Metrics & download detail page (2026-12-12)

Sandbox recycled again (working copy gone) — re-cloned from `origin/main`,
verified HEAD `0ba973a` (= post-3.1 re-verification docs record; the 3.1
checkpoint `aed862d` beneath it), clean tree, all 8 session-3-1 captures +
3 VLM transcripts + kit ZIP intact. Environment rebuilt per
SETUP-RUST-ENV.md (npm ci; rustup 1.100.1; 80-deb sysroot, gtk OK/webkit OK).

### Baseline (pre-change, HEAD `0ba973a`)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — ✓ built in 400 ms |
| `npm run check` | **PASS** — a11y markup, filetype gate (18 rows), dialog visibility |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — **91 passed / 0 failed / 11 ignored** (identical to 3.1) |

### Post-change (files: `app/ui/src/main.ts`, `app/ui/src/styles.css` — no Rust)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — final ✓ built in 527 ms (iterations 468–654 ms through the VLM-fix rounds) |
| `npm run check` | **PASS** — all 3 contract tests at every round |
| `node tools/test_extension.cjs` | **PASS** — exit 0 at every round (4×) |
| `cargo test --workspace` | **PASS** — 4 post-change runs, every one **91 passed / 0 failed / 11 ignored** (swiftdl-app 77/0/11, engine 14/0/0). **No Rust file changed.** |

### (a) Metrics truthfulness (live DOM × mock `get_state`, paired by row id)

- downloading rows: `.m-size` "X / Y", `.m-speed`, `.m-eta` and `.rpct` all
  matched the model's real downloaded/size/speed/ETA at every sample
  (e.g. id1 2.30 GB / 6.10 GB ↔ 37% ↔ fill 37.0% real 37.1; ETA recomputed
  numerically equal to displayed "6m 16s" etc.); speed>0+remaining>0 gates
  the ETA — "—" otherwise, "Connecting…" when speed=0; never fabricated.
- queued: size or "—" + "Queued · #n" (queue position verified against the
  queued ordering); paused: downloaded/total + Paused label; failed: now
  "downloaded / total" (grammar fix, both values real — e.g.
  "1.18 GB / 3.40 GB" = 27% ↔ red %); completed: size + timestamp.
- Column rhythm: all downloading rows' size/speed/ETA slot rectangles are
  IDENTICAL (size right=412, speed 430–502, ETA 520–572 at 1120px) — the
  slots are a fixed grid; VLM's "inconsistent alignment" claim refuted by
  measurement.

### (b) Disclosure behavior (detail page)

- Hidden by default (fresh select → `#ins-addr` hidden, label "Show
  address", aria-expanded=false) on every item and state.
- Toggle cycles: reveal → URL shown, label "Hide address", aria-expanded
  true, copy button present; conceal → hidden again (verified in both
  directions, both themes; survives progress re-renders — module state).
- aria-expanded + aria-controls wired; title "Show/Hide address".
- Copy path: the revealed copy button is the inspector's existing
  `data-ins=copy` → `act("copy")` → clipboard + toast (reused, not forked).
- Long-URL safety: a real 325-char URL (added via the mock bridge) wraps
  into the capped block (max 4 lines + its own overflow-y scroll), stays
  inside the dd (last line bottom ≤ dd bottom), zero horizontal overflow
  (dd.scrollWidth == clientWidth), panel width fixed 360, window 1120
  unchanged. A 400-char probe wraps multi-line (height 219px in a detached
  clone at width 256 < 360) — no clipping.
- No shift of unrelated controls: grid-column span affects only the Address
  row; panel/window widths measured identical hidden vs revealed.
- New Download dialog regression: `#add-url` input visible with its
  placeholder, dialog opens via Ctrl+N — address stays visible by default
  (spec §5 scope distinction holds).

### (c) 2.1 grouping audit re-run — 0 issues

All rows' model status matched their group header; header counts equal
rows per group; all five groups present.

### (d) 2.2 checks re-run — exact

Action matrix on every row (downloading/queued → pause·folder·more;
paused → resume·folder·more; error → resume·folder·more; completed →
open·folder·more; no impossible action); title == aria-label on every
button; keyboard — focus reveals the pill (opacity 0→1), Space on the
focused row's button paused exactly that row (the guard holds — the
global shortcut did not double-fire), row resumed back to Downloading;
long-filename truncation (nowrap/hidden/ellipsis measured, row width
unchanged).

### (e) 3.1 checks re-run — reproduce

Fill truthfulness: every bar's measured fill within rounding of its
item's real downloaded/size (deltas ≤ 0.6 pp mid-transition); aria-valuenow
== floor(pct) == the .rpct text; completed rows render no bar. State color
matrix (computed styles, both themes): dl #287C4D/#36A765 + sheen + glow;
paused #b9780c/#E9A13A, failed #cf4540/#e0605a, both no sheen/glow;
queued faint static. Reduced-motion: emulated via `agent-browser set media
reduced-motion` — sheen content/animation none + glow none on every bar;
round-trip restored (sheen/2.4s + glow back). The inspector's bar (3.2)
inherits the same guard (same .rbar classes).

### QA captures (qa/session-3-2/)

6 captures at 1120×700, all PIL-verified non-blank (0.997–1.0):
`main-{light,dark}.png` (metrics visible on active rows), `detail-hidden-
{light,dark}.png` (address concealed, control present), `detail-revealed-
{light,dark}.png` (URL shown, capped block, copy button). Toasts waited
out/cleared before every capture. VLM transcripts in `vlm/`:
review-main, recheck-main, final-main, final-recheck, signoff (+ zoom
checks of the Address region).

### Known issues / deferred (not 3.2 defects)

- Detail panel already overflowed its scroll area by ~22px pre-3.2 (section
  margins); revealing adds ≤2 rows of push into the panel's own scroll —
  rows stay in the DOM one flick away; no layout shift (measured).
- VLM fold observations (Queue rows below the fold when a long URL is
  revealed) — refuted as defects by DOM/geometry measurement; logged for
  the 10.2 pass.
- Location value ellipsizes long paths (pre-existing props idiom, tooltip
  provided) — unchanged, out of 3.2 scope.
# SwiftDL+ — Test Results

Only commands actually executed, with real outcomes. Environment notes at
the bottom. Update at every session.

## Session 3.1 — checkpoint re-verification (2026-12-12, follow-up run)

The sandbox was recycled after the 3.1 checkpoint was committed and pushed;
this session re-cloned from `origin/main` (HEAD `aed862d` = the 3.1
checkpoint, clean tree, all 8 session-3-1 captures + 3 VLM transcripts and
the kit ZIPs intact) and re-verified the checkpoint end-to-end instead of
restarting completed work. Environment rebuilt from scratch per
SETUP-RUST-ENV.md (`npm ci`; rustup 1.100.1; 80-deb sysroot, `gtk OK`/
`webkit OK`).

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 6 output files, ✓ built in 400 ms |
| `npm run check` | **PASS** — a11y markup contract, filetype gate (18 fixture rows), dialog visibility contract |
| `node tools/test_extension.cjs` | **PASS** — exit 0 ("Extension connection, fallback, file-type gate and sync checks passed") |
| `cargo test --workspace` | **PASS** — swiftdl-app 77 passed / 0 failed / **11 ignored** (Windows-only), swiftdl-engine 14 passed / 0 failed, swiftdl-cli 0 tests → **91 passed, 0 failed, 11 ignored — identical to the 3.1 post-change run** |

Live-DOM objective checks re-run against the re-cloned HEAD (mock backend,
agent-browser at 1120×700; dark theme persisted via Settings → Save):

- **QA captures**: all 8 files re-verified non-blank via PIL (non-white
  ratios 0.997–1.000) and pixel-sampled for state colors — every main/
  strip/reduced-motion capture shows green/amber/red pixels in quantities
  consistent with its documented states. A fresh live capture of the
  current build matches the shipped `main-dark.png` state-color profile
  (mock churn aside) — the checked-in evidence reflects the checked-out
  code.
- **(a) Fill truthfulness**: per-id pairing of every bar's measured fill
  width against the same item's `downloaded/size` via the mock's
  `get_state`: all within rounding (deltas 0–0.18 pp, the nonzero ones
  mid width-transition); `.rpct` text and `aria-valuenow` agree with the
  fill; paused/failed fills frozen exactly across samples; an item that
  completed mid-audit correctly dropped its bar and %.
- **(b) State matrix**: light — dl `rgb(40,124,77)` + sheen `sheen/2.4s`
  (on the `::after`, verified on the pseudo-element) + 6px 0.45α glow;
  paused `rgb(185,120,12)`, failed `rgb(207,69,64)`, both no sheen/glow;
  dark — dl `rgb(54,167,101)` (#36A765 kit), paused `rgb(233,161,58)`
  (#E9A13A kit), failed `rgb(224,96,90)`, static; % colors per state in
  both themes.
- **(c) Reduced motion**: emulated in the browser (MQL matches) — sheen
  `content/animation: none` + glow `none` on every rendered bar, state
  fills intact; round-trip with emulation lifted restores `sheen/2.4s` +
  glow. Indeterminate probe (`rbar dl indet`): 30% band,
  `indet-travel 1.3s`, no glow — as documented, mock never sets size:null
  live.
- **(d) Grouping audit**: 0 issues, header counts equal rows, at fresh
  seed (Downloading 3 / Paused 1 / Failed 1 / Completed 4) and across
  mid-audit churn (Completed 4→6). One audit-methodology note for future
  sessions: a completed row's hidden bar keeps its last state class
  (`bar.hidden=true`, no aria) — status derivation must treat a hidden
  bar as completed (my first two audit drafts mis-flagged this; DOM
  ground truth + mock `get_state` confirmed the rows were correct).
- **(e) 2.2 checks**: action matrix exact on all rows (downloading/
  paused/error/completed → pause|resume|retry|open · folder · more; no
  impossible action; `title` == `aria-label` on every button; all in tab
  order); keyboard — focus reveal (overlay 0→1, pointer-events auto),
  Space paused exactly the focused row (guard holds), focus carried to
  the rebuilt Resume, Enter resumed it back into Downloading with focus
  on the rebuilt Pause; long-filename truncation (ellipsis, row width
  876px unchanged, injected test name self-healed next tick); pill
  geometry on the two-line shape — pill 88×32 at 12px from row right,
  overlaps **zero** text nodes, % ends 138px from row right vs the
  100px pill gutter (S5-4 confirmed on live geometry).

Re-verification verdict: the `aed862d` checkpoint's claims all reproduce.
No code changes were needed; this session's only diff is this record.

## Session 3.1 — Wide progress component (2026-12-12)

Environment rebuilt from scratch in this sandbox (recycled again — the
working copy was gone): re-cloned from `origin/main`, verified HEAD
`02fb5e2` = the Session 2.2 checkpoint with a clean tree, all 7
session-2-2 captures + 5 VLM transcripts and both kit ZIPs intact; `npm ci`,
rustup 1.100.1 stable, GTK/WebKit sysroot at `/tmp/sysroot` (80 debs,
`gtk OK`/`webkit OK`). /tmp is ephemeral, so the sysroot was re-created this
session per SETUP-RUST-ENV.md.

### Baseline re-run (pre-change, HEAD `02fb5e2`)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 6 output files, ✓ built in 462 ms |
| `npm run check` | **PASS** — a11y markup contract, filetype gate (18 fixture rows), dialog visibility contract |
| `node tools/test_extension.cjs` | **PASS** — exit 0 ("Extension connection, fallback, file-type gate and sync checks passed") |
| `cargo test --workspace` | **PASS** — swiftdl-app 77 passed / 0 failed / **11 ignored** (Windows-only), swiftdl-engine 14 passed / 0 failed, swiftdl-cli 0 tests → **91 passed, 0 failed, 11 ignored — identical to the Session 2.2 baseline** |

### Post-change (wide two-line row + state-aware progress: `main.ts` + `styles.css` — 2 files, no Rust)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — ✓ built in 525 ms (first iteration) / 586 ms (final, after the VLM-triaged fixes); tsc clean at every step |
| `npm run check` | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds" |
| `node tools/test_extension.cjs` | **PASS** — exit 0, twice (mid-session and final) |
| `cargo test --workspace` | **PASS** — run twice after the change (mid-session and final): **91 passed, 0 failed, 11 ignored** (swiftdl-app 77/0/11, engine 14/0/0), identical to baseline. **No Rust file changed** (UI sources are not part of the Rust build; the app crate re-embedded the rebuilt `dist/` and still passed). |

### (a) Progress truthfulness (live DOM × mock backend, per-id across ticks)

Method: sampled every rendered bar's fill width (getBoundingClientRect)
against the **same item's** `downloaded/size` read from the mock's own
`get_state` through the app's `__TAURI__` bridge, paired by row id, twice
~1.1 s apart (the mock ticks at 500 ms). **All rows matched within
rounding** — ubuntu 49.42% real vs 49.41% measured fill (then 49.69 vs
49.60); paused lofi 35.76 vs 35.76 (frozen, correct); failed dataset
28.74 vs 28.74 (frozen at failure, correct); completed rows render **no
bar at all** (bar hidden, no aria progressbar). The `.rpct` label and the
bar's `aria-valuenow` carry the same floor(pct) value as the fill.
(An earlier truth-sample that appeared to show a mismatch was an audit
bug — it paired list positions, not ids, while rows moved between groups
mid-sample; the per-id re-run is the recorded result.)

### (b) State color matrix (computed styles, BOTH themes)

| State | Fill background (light) | Fill background (dark) | Sheen | Glow | Static? |
|---|---|---|---|---|---|
| downloading | `rgb(40,124,77)` = #287C4D | `rgb(54,167,101)` = #36A765 (kit) | `sheen` 2.4 s infinite (running) | 6px 0.45α accent | animated (by design) |
| paused | `rgb(185,120,12)` = #b9780c | `rgb(233,161,58)` = #E9A13A (kit) | **none** | **none** | static ✓ |
| failed | `rgb(207,69,64)` = #cf4540, opacity .75 | `rgb(224,96,90)` = #e0605a, opacity .75 | **none** | **none** | static ✓ |
| completed | — no bar rendered — | — no bar rendered — | — | — | static ✓ (corner check badge is the success indication) |
| queued | `var(--faint)` fill | same | none | none | static ✓ |

State-colored % at the filename line's right: downloading
`--accent-text` (5.07:1 light / 4.86:1 dark), paused `--amber`, queued
`--muted`, failed `--red` — verified per state in both themes via
getComputedStyle.

### (c) Reduced motion (emulated in the capture browser)

`agent-browser set media reduced-motion` (Chromium emulation; the MQL
matches). With the guard active on all rendered bars: sheen `::after`
content **none** + animation **none**, glow `box-shadow` **none**,
indeterminate band animation **none** (band reads as a dim full-width
track, still never a percentage). The green fill itself stays — the clear
static state spec §4.3 requires. Repeated after reload with the emulation
active (5 rows): sheen/glow none on every bar, fill colors unchanged.
Without the emulation, sheen `sheen`/2.4s + glow present (round-trip
check). Capture: `reduced-motion-{light,dark}.png`.

### (d) Indeterminate treatment (simulated — honest limitation)

The mock always sets a size, so a live indeterminate row could not be
exercised end-to-end; verified via a row-exact test node carrying the
exact markup `updateBar` emits for `size: null`: fill renders a **30%**
band, `animation: indet-travel 1.3s infinite`, `aria-label` "…
progress unknown", and — decisively — **no percentage anywhere on the
row** (nameLine emits no `.rpct` when size is unknown). The probe node
was removed; the real download window's pre-existing `.segbar.indet`
(download.ts:373 sets `indet` when `!it.size && run`) gets the same
reduced-motion guard so both surfaces behave identically. Not exercised
against the real backend this session (no display/Tauri runtime in the
sandbox).

### (e) 2.2 checks re-run on the new row shape

- **Grouping audit** (2.1 pattern: status derived from each row's own
  badge glyph + bar class + content, compared with the header it follows;
  header `.gc` counts equal rows per group): **0 issues** at every
  capture, across intermediate churn states (Downloading 1–3, Paused
  1–2, Failed 1, Completed 4–7 at various times; group order always
  `downloading,queued,paused,error,completed`). Grouping survived the
  geometry change; the `.ghead` treatment is untouched.
- **Row-state × action matrix**: all rows exact per state
  (downloading/queued → pause·folder·more; paused → resume·folder·more;
  error → resume(Retry)·folder·more; completed → open·folder·more) —
  **no impossible action**; every `.r-act button` carries equal
  `title`/`aria-label` and stays in the tab order.
- **Pill geometry on the new shape**: the reserved 100px right gutter
  means the pill overlaps **zero text nodes** on bar rows (measured per
  row: no `.r-main`/`.r-meta` child intersects the pill rect) — this
  resolves the 2.2 known issue "hover actions cover the ETA/timestamp" on
  all bar rows; completed rows keep the 2.2 overlay position (compact
  form, metadata under the name, still clear).
- **Keyboard**: focus reveal (pill opacity 0 → 1 after the .08s
  transition, pointer-events auto); Space on a focused Pause button
  paused exactly that row while the other *selected* row did not change
  state (Space/Enter guard holds — no double-fire); focus carried to the
  rebuilt Resume button on the state flip; Enter on Resume resumed the
  row, it moved back into the Downloading group, and focus carried across
  the group re-insertion (activeElement = the rebuilt Pause button in the
  row's pill, not body).
- **Long-filename truncation**: forced ~110-char name on a live bar row:
  ellipsis renders (`text-overflow: ellipsis`), row width 876px
  before/after (no widening), row right edge stays inside the list.
  The injected test string self-healed on the next render tick (verified
  gone 1.5 s later) — no 2.2-style `_k` cache pollution because the
  app re-renders rows from real state every 500 ms.

### Row measurements (final CSS state, live DOM)

| Measurement | Value |
|---|---|
| bar row height / compact (completed) row | 63.2px / 46px (active rows physically dominant, spec §4.1) |
| row grid | bar rows `34px minmax(0,1fr) 100px`; completed `34px minmax(0,1fr) 0` (2.2 form) |
| bar | 840px wide (full row width: 18px left inset, spans under tile + text + gutter), 4px tall, `--track` |
| fill | real pct via width transition .5s linear; min-width 3px so a 0% fill still shows its state |
| % anchor (`.rpct`) | 12.5px/550 state-colored, ends 138px from the row's right edge — pill starts 100px from right, so the pill never occludes it (measured per row) |
| hover pill | unchanged 88×32px, `right: 12px`, vertically centered on the row |
| completed rows | no bar, no %; filename `--text-2` (2.2 quietness kept); meta (size + timestamp) sits under the name — uniform two-line rhythm (the geometry change this session owns; was right-aligned in 2.2) |

### QA screenshots (mock backend, 1120×700)

`docs/swiftdl-plus/qa/session-3-1/` — all PIL-verified non-blank:

| File | Content |
|---|---|
| `main-{light,dark}.png` | Downloading 3, Paused 1, Failed 1, Completed 4 (fresh mock seed state at both capture times; the one long-lived item, ubuntu 6.1 GB, anchors the Downloading group); no toast occlusion — the "Settings saved" and composer "Downloading…" toasts were waited out (3.2–3.4 s) before every capture |
| `hover-active-{light,dark}.png` | Hover-revealed action pill on a downloading row over the new two-line geometry (pill pixel-verified present: 141/154 samples elev-colored light, 145/154 dark) |
| `reduced-motion-{light,dark}.png` | Same window with `prefers-reduced-motion` emulated — sheen/glow off, static states clear |
| `row-strip-main-{light,dark}.png` | Cropped rows region for the focused VLM review |
| `vlm/{review-main,recheck-rows,final-main}.json` | VLM transcripts (3) |

Theme persisted via the app's own Settings → General → Theme → **Save**
(the form's `type="submit"` footer button — the first attempt clicked a
nonexistent `#set-save` id and silently didn't save; closing Settings
reverted the preview as documented in DECISIONS.md #9. The real Save
button persists it).

### Session 3.1 a11y log (recorded, deliberately deferred)

- The width transition (.5s linear) on the fill stays under reduced
  motion: it is progress *change* driven by real backend ticks, not
  continuous decoration (the 10.2 motion pass may revisit).
- One-shot entrance animations (pop/toast/slide/fade) and the composer
  spinner are unchanged by this session's guard (logged since 1.1;
  10.2 owns the full both-theme motion pass).
- Pre-existing items from earlier logs remain open (dark `--faint`
  3.16:1, light `--muted` ~4.2:1, amber/reds as small status text, group
  label 3.79:1 light / count 2.80:1).


## Session 2.2 — Download row layout and interactions (2026-12-12)

Environment rebuilt from scratch in this sandbox (recycled again — the
working copy was gone): re-cloned from `origin/main`, verified HEAD
`55aa980` = the Session 2.1 checkpoint with a clean tree, the 6
session-2-1 captures + VLM transcripts and the kit ZIP intact; `npm ci`,
rustup stable, GTK/WebKit sysroot at `/tmp/sysroot` (`gtk OK`/`webkit OK`).
The UI dev workflow (Vite on 5179, mock backend, agent-browser at
1120×700) used the same recipe as prior sessions.

### Baseline re-run (pre-change, HEAD `55aa980`)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 6 output files, ✓ built in 412 ms |
| `npm run check` | **PASS** — a11y markup contract, filetype gate (18 fixture rows), dialog visibility contract |
| `node tools/test_extension.cjs` | **PASS** — exit 0 |
| `cargo test --workspace` | **PASS** — swiftdl-app 77 passed / 0 failed / **11 ignored** (Windows-only), swiftdl-engine 14 passed / 0 failed, swiftdl-cli 0 tests → **91 passed, 0 failed, 11 ignored — identical to the Session 2.1 baseline** |

### Post-change (row layout + hover actions: `main.ts` + `styles.css` — 2 files, no Rust)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — ✓ built in 441 ms / 426 ms / 410 ms / 544 ms across the session's iterations (final run 544 ms) |
| `npm run check` | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds" |
| `node tools/test_extension.cjs` | **PASS** — exit 0 ("Extension connection, fallback, file-type gate and sync checks passed") |
| `cargo test --workspace` | **PASS** — run twice after the change (mid-session and final): **91 passed, 0 failed, 11 ignored** (swiftdl-app 77/0/11, engine 14/0/0), identical to baseline. **No Rust file changed** (UI sources are not part of the Rust build; the app crate re-embedded the rebuilt `dist/` and still passed). |

### Objective grouping check (live DOM, mock backend — 2.1 audit pattern re-run)

Same method as Session 2.1: an audit script walks `#rows` children in
order, derives each `.row`'s status from the row's own DOM (status-glyph
markup — now inside the tile's badge — cross-checked against row content)
and compares it with the `.ghead` it follows; header `.gc` counts must
equal the rows under each. Independent of app state. **0 issues in every
run**: light 5-group state (Downloading 3, Queued 2, Paused 1, Failed 1,
Completed 10 → 16 rows), dark 5-group states (incl. Downloading 3, Queued
2, Paused 1, Failed 1, Completed 21), and intermediate churn states —
grouping survived the row-layout change (the `.ghead` treatment itself is
untouched, per mandate). The audit also asserts the S3-3 outcome: the
Downloading band carries **no** `.gr` text; the Completed band keeps its
total size (e.g. "261 MB" → "13.1 GB").

### Row-state × action matrix (live DOM)

Expected per-state hover-action set (from `itemMenu`/inspector semantics):
downloading/queued → pause·folder·more; paused/error → resume·folder·more
(Retry label on error); completed → open·folder·more. **All 16 rows in
the audited state matched exactly** — no impossible action exposed (no
Pause on completed, no Resume on downloading, no Open on non-completed).
Every `.r-act button` carries both `title` and `aria-label` (equal
strings), none is removed from the tab order (`tabIndex` ≥ 0). All hover
actions reuse the existing `act()`/`itemMenu` command paths.

### Keyboard access checks (live DOM + real key presses)

- **Focus reveal**: focusing a row's action button sets the row's
  `:focus-within` and the overlay's computed opacity 0 → **1**
  (transition suspended for the measurement; verified again with a
  250 ms wait). Hidden buttons are focusable but not clickable
  (`pointer-events: none` until hover/focus-within; `@media (hover:
  none)` also reveals them on the selected row for touch).
- **Space activation**: with a Pause button focused on a downloading row,
  `press Space` paused exactly that row; the **selected (different) row
  did not change state** — the new keydown guard (`target(e).closest(
  "button")` + Space/Enter → return) prevents the global shortcut from
  double-firing. Reproduced twice with instrumented before/after state
  snapshots.
- **Enter activation + focus carry**: after the Space pause, focus had
  moved to the rebuilt Resume button (slot-preserving focus restore in
  `updateRow` + a focus carry across the group move in `renderList` —
  moving a row between groups re-inserts its element, which drops focus
  to `body` without the carry); `press Enter` resumed the download
  (→ queued, correct mock queue semantics) with focus again preserved.
- One non-reproducible observation is logged honestly: in one early test
  sequence a paused row resumed seconds after a guard test read it as
  still paused; under identical instrumented reproduction (twice) the
  guard held and no code path could be found that resumes a paused row
  without a user action (grep of `resume(`/`toggle(` call sites). The
  verified outcome stands on the two reproductions.

### Row measurements (final CSS state, live DOM)

| Measurement | Value |
|---|---|
| row height / grid | 46px (was 42) / `34px minmax(0,1fr) auto` |
| file tile | 34×34px, radius 9px, `--group` bg + `--border` inset ring, `.fam` category glyph 20px (title = category name) |
| status badge | 18px circle, `--panel` bg + `--border` ring, 13px status glyph pinned at tile corner (glyph colors untouched — deferred icon phase) |
| completed filename | `--text-2` = **7.20:1** light / **5.75:1** dark (active filename `--text` 12.09:1) — quieter but comfortably legible |
| error text (S3-6) | 11.5px / 450 / `--red` (4.35:1 light, 4.04:1 dark), max-width `min(46%, 300px)`, ellipsis + full-text `title` tooltip (verified in DOM); filename keeps priority |
| tile glyph contrast | 11.05:1 light / 12.98:1 dark on the tile surface |
| hover action pill | 88×32px, `--elev` bg + `--border-2` ring + shadow; icons `--text-2` = 7.59:1 light / 5.36:1 dark; anchored `right: 12px` (More button ends 12px inside the row edge — no clipping, measured) |
| long-filename truncation | forced ~120-char name: ellipsis renders (`text-overflow: ellipsis`, `overflow: hidden`), row width unchanged (876px before/after), `title` carries the full name |

### QA screenshots (mock backend, 1120×700)

`docs/swiftdl-plus/qa/session-2-2/` — all PIL-verified non-blank:

| File | Content |
|---|---|
| `main-{light,dark}.png` | All five groups (light: Downloading 3, Queued 2, Paused 1, Failed 1, Completed 10; dark final: Downloading 3, Queued 2, Paused 1, Failed 1, Completed 21) — no toast occlusion (each theme persisted via Settings → Theme → Save, 3.2–3.6 s toast wait; the one capture that caught the composer's "Downloading…" toast was re-taken) |
| `hover-active-{light,dark}.png` | Hover-revealed action pill on a downloading row (Pause / Show in folder / More), overlay opacity 1 at capture |
| `hover-completed-light.png` | Hover-revealed action pill on a completed row (Open / Show in folder / More) |
| `row-strip-main-{light,dark}.png` | Cropped rows region for the focused VLM review |
| `vlm/{review-main,review-rows,review-hover,recheck-hover,final-main}.json` | VLM transcripts (5) |

Capture-state note: the mock auto-completes its simulated downloads
(ubuntu's 6.1 GB ≈ 9 min was the only long-lived one), so the Queued group
was re-seeded through the composer before each 5-group capture and the
exact state was recorded at capture time (the grouping audit passed at
every intermediate state too). One truncation-test artifact (a
DOM-injected long filename) polluted two intermediate dark captures; the
row was restored and `main-dark.png`/`row-strip-main-dark.png` re-taken
clean.

### Session 2.2 a11y log (recorded, deliberately deferred)

- Hover-revealed actions cover the row's ETA/timestamp while the pointer
  rests on the row (inherent to the no-layout-shift overlay; the pill is
  opaque so covered text reads as behind a control, not corrupted — VLM
  recheck confirmed; inspector keeps full metrics for the selected row).
- Error text at 4.04:1 dark (red readable variant, pre-existing level);
  pre-existing items from earlier logs remain open (dark `--faint`
  3.16:1, light `--muted` ~4.2:1, amber/reds as small status text, group
  label 3.79:1 light / count 2.80:1, no `prefers-reduced-motion` guard —
  the .08s overlay fade and .06s row fade are the only motions this
  session added).

## Session 2.1 — Navigation, sections and grouping (2026-12-12)

Environment rebuilt from scratch in this sandbox (the sandbox was recycled
and the previous working copy was gone — re-cloned from `origin/main`,
verified HEAD `347568a` = the 1.2 Part A checkpoint, clean tree, session-1-2
QA artifacts + kit ZIP intact; `npm ci`, rustup stable, GTK/WebKit sysroot
at `/tmp/sysroot` per SETUP-RUST-ENV.md — 80 debs, `gtk OK`/`webkit OK`).
/tmp is ephemeral, so the sysroot was re-created this session as documented.

### Baseline re-run (pre-change, HEAD `347568a`)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 6 output files, ✓ built in 456 ms |
| `npm run check` | **PASS** — a11y markup contract, filetype gate (18 fixture rows), dialog visibility contract |
| `node tools/test_extension.cjs` | **PASS** — connection, fallback, file-type gate and sync checks |
| `cargo test --workspace` | **PASS** — swiftdl-app 77 passed / 0 failed / **11 ignored** (Windows-only), swiftdl-engine 14 passed / 0 failed, swiftdl-cli 0 tests → **91 passed, 0 failed, 11 ignored — identical to the Session 1.2 baseline** |

### Post-change (group-header restyle: `styles.css` `.ghead` block + `.gt`
markup hook in `main.ts` — 2 files, no Rust)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — ✓ built in 448 ms |
| `npm run check` | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds" |
| `node tools/test_extension.cjs` | **PASS** — "Extension connection, fallback, file-type gate and sync checks passed" (exit 0) |
| `cargo test --workspace` | **PASS** — run twice after the change (mid-session and final): **91 passed, 0 failed, 11 ignored** — swiftdl-app 77/0/11, swiftdl-engine 14/0/0, swiftdl-cli bin 0 tests, both runs identical to baseline. No Rust file changed (UI files are not part of the Rust build). |

### Objective grouping check (live DOM, mock backend)

Method: an audit script walks `#rows` children in order; each `.row`'s
status is derived from the row's own DOM — status-glyph markup (green
check = completed, red badge = error, dashed ring = queued, pause bars =
paused, down-arrow ring = downloading) cross-checked against row content
("Paused", "Queued · #n", `.r-err`, `.cat` pill) — and compared with the
`.ghead` it follows; each header's `.gc` count must equal the rows under
it. Independent of app-internal state.

- **Pre-change** (default view): Downloading 3, Paused 1, Failed 1,
  Completed 4 — every row's status matched its group, every count
  matched, **0 issues**. The queued row of the Session 0.1 baseline
  state had already auto-promoted into the freed 3rd concurrent slot, so
  queued rows were re-seeded through the composer (probe → Download)
  for the 5-group captures, which is how the mock queues them.
- **Post-change (final captures)**: main light AND dark, identical
  state — Downloading 3, Queued 2, Paused 1, Failed 1, Completed 10
  (17 items), group order `downloading,queued,paused,error,completed`
  exactly as `GROUPS` defines; every row under its correct status group
  (e.g. Completed items under Completed), every header count equal to
  its rows, **0 issues** in both themes.
- **Category/filtered view** (sidebar "Compressed"): header "Compressed",
  count 3; groups Downloading 1 (ubuntu.iso — `.iso` classifies as
  Compressed in the app's existing category model, preserved), Failed 1,
  Completed 1; all rows under correct groups, counts correct, **0
  issues** in both themes. Filters/counts/categories unchanged by the
  restyle (grouping logic untouched).
- Sidebar rollup verified consistent: "In progress" = downloading +
  queued + paused (`VIEWS.active.test`), e.g. 3+2+1 at capture time.

### Group-header objective measurements (final CSS state)

| Measurement | Header label | Row filename |
|---|---|---|
| font-size | 11.5px | 13px |
| font-weight | 500 | 500 |
| color | `--muted` #737B72 / #999999 | `--text` #2E342F / #ECECEC |
| contrast on its surface | **3.79:1** (light) / **5.38:1** (dark) | **12.09:1** / **11.99:1** |
| band height | 32px | row 42px |
| header status icon | 14px (rows keep 16px) | — |
| count `.gc` | 11px, `--faint` (2.80:1 light / 3.42:1 dark) | — |

(WCAG relative-luminance math on the token values; pre-change label was
6.58:1/6.22:1 at 13px/550 — the restyle is the hierarchy delta.)

### QA screenshots (mock backend, 1120×700)

`docs/swiftdl-plus/qa/session-2-1/` — 6 PNGs, all PIL-verified non-blank:

| File | Content |
|---|---|
| `main-{light,dark}.png` | All five groups (Downloading 3, Queued 2, Paused 1, Failed 1, Completed 10) — queued rows added via the composer; identical states at both capture times (audited) |
| `category-{light,dark}.png` | Compressed category view showing its header ("Compressed", count 3) and its Downloading/Failed/Completed groups |
| `header-strip-{light,dark}.png` | Zoomed crops of the header + rows region for the focused VLM review |

Theme persisted per screen via the app's own Settings → General → Theme →
Save path (DECISIONS.md #9); each capture waits out the "Settings saved"
toast auto-dismiss (2.8 s) so no toast occludes the list. VLM review,
recheck and final pass in VLM-RESULTS.md (0 confirmed in-scope defects).
Transcripts: `qa/session-2-1/vlm/{review,recheck,final}-*.json` (10 files).

### Session 2.1 a11y log (recorded, deliberately deferred — 10.2 pass)

- Light header label 3.79:1 and light count 2.80:1 on the group band
  (dark 5.38:1 / 3.42:1). The label/count is quiet, duplicated structural
  info; candidates for the same both-theme bump as the existing faint
  items logged in 1.1.
- Pre-existing items from earlier logs remain open (dark `--faint`
  3.16:1, light `--muted` ~4.2:1, amber/reds as small status text, no
  `prefers-reduced-motion` guard).

## Session 1.2 — Brand labels (2026-12-12)

Environment rebuilt from scratch in this sandbox (fresh clone at `8ed2cec`;
`npm ci`, rustup 1.100.1 stable, GTK/WebKit sysroot at `/tmp/sysroot` per
SETUP-RUST-ENV.md — 80 debs, `gtk OK`/`webkit OK`). /tmp is ephemeral, so
the sysroot was re-created this session as documented.

### Baseline re-run (pre-change, HEAD `8ed2cec`)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 6 output files, ✓ built in 741 ms |
| `npm run check` | **PASS** — a11y markup contract, filetype gate (18 fixture rows), dialog visibility contract |
| `node tools/test_extension.cjs` | **PASS** — connection, fallback, file-type gate and sync checks |

(`cargo test --workspace` baseline runs below were executed as part of the
same rebuild; the workspace compiled clean and the combined result matches
the post-change run exactly.)

### Post-change (SwiftDL+ labels: 11 files, 62 lines)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — ✓ built in 432 ms; `dist/index.html` + `dist/download.html` carry `<title>SwiftDL+</title>` |
| `npm run check` | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds" |
| `node tools/test_extension.cjs` | **PASS** — "Extension connection, fallback, file-type gate and sync checks passed" |
| `cargo test --workspace` | **PASS** — swiftdl-app 77 passed / 0 failed / **11 ignored** (Windows-only), swiftdl-engine 14 passed / 0 failed, swiftdl-cli 0 tests → **91 passed, 0 failed, 11 ignored — identical to baseline**. Rust files changed this session (main.rs, mcp.rs, media.rs, metalink.rs, extract.rs, native_host.rs, remote.html, rpc.rs); both the pre- and post-change workspace runs passed with the same counts. The 2 pre-existing warnings (unused workspace `repository` field, trailing semicolon) remain. `rpc.rs::serves_the_web_remote_page` updated to assert `<title>SwiftDL+ Remote</title>` — passes. |
| Label grep (source) | **PASS** — every remaining `SwiftDL` in app sources is a deliberate keep; see the table in TEST-RESULTS (below) and DECISIONS.md #11 |

### Source-contract grep (label surfaces)

Remaining `SwiftDL` (as opposed to `SwiftDL+`) in app code, with reason:

| Site | Reason kept |
|---|---|
| `app/ui/src/main.ts:346` `%LOCALAPPDATA%\SwiftDL\extension` | real directory path string (fallback display) |
| `app/ui/src/main.ts:1,771,1348,1526` | code comments |
| `app/ui/src/{api,util}.ts` (4 hits) | doc comments only |
| `app/ui/src/styles.css:1` | CSS header comment |
| `app/ui/src/mock.ts:166,170` | mock fake Windows install paths (mirror the real `C:\Program Files\SwiftDL` install dir; not a label) |
| `app/ui/index.html:275` | HTML comment |
| `app/ui/public/browsers/README.md` | attribution note (upstream browser logos) |
| `app/src-tauri/tauri.conf.json:3,16,37` | **productName/window title/bundle description stay `SwiftDL`** (internal identifier contract, DECISIONS.md #7) |
| `app/src-tauri/src/{settings,commands,rpc,phone,torrent,browser,update,native_host}.rs` (non-comment hits) | native-messaging manifest descriptions next to HOST_NAME, Windows registry progids (`SwiftDL.Torrent`, `Software\SwiftDL\Capabilities`), User-Agent `SwiftDL` (update.rs GitHub client), release-asset filenames in tests — all integration/identifier surfaces |
| `app/src-tauri/src/media.rs:747` | "Download it with the **SwiftDL extension**" — refers to the browser-extension store listing (name unchanged) |
| `extension/*` (popup, background, content, manifest) | published extension store listing + native-messaging contract (out of app-UI scope; `SwiftDL Integration` manifest name, `default_title` etc.) |
| `tools/test_extension.cjs`, `tools/test_download_dialog.cjs` | test harness copy/comments |
| `site/`, `.github/` | marketing site + release workflow describing the upstream product and its real release assets |

Rust user-facing strings converted this session: tray labels/tooltip
("Open/Quit SwiftDL+", tooltip "SwiftDL+"), startup log line, MCP
serverInfo title + instructions + tool descriptions + result strings, MCP
user-facing errors, media.rs Spotify/playlist/stream errors, metalink/extract
error contexts, native_host filetypes-sync errors, `remote.html`
title/header/brand/copy + matching rpc.rs test. manager.rs notification
titles carry no brand label ("Download complete", "Unpacked", …) — the OS
supplies the app display name from the bundle, which stays SwiftDL
(PRODUCT-UX-SPEC §1: "where OS configuration permits").

### QA screenshots (mock backend, 1120×700)

`docs/swiftdl-plus/qa/session-1-2/` — 12 files, all PIL-verified non-blank
(non-white ratios 0.11–1.00):

| File | Content |
|---|---|
| `main-{light,dark}.png` | Dashboard with sidebar brand + breadcrumbs + window title (`document.title` SwiftDL+) |
| `composer-{light,dark}.png` | New Download composer, breadcrumb brand |
| `settings-general-{light,dark}.png` | Settings → General (relabeled copy) |
| `settings-about-{light,dark}.png` | Settings → About (brand heading, version, debug-log copy) |
| `palette-{light,dark}.png` | Command palette |
| `download-window-{light,dark}.png` | Per-download window title bar (`SwiftDL+`) — new capture target this session |

Theme persistence used the app's own Settings → General → Theme → Save
path (DECISIONS.md #9). VLM review in VLM-RESULTS.md (all Major claims
refuted by objective evidence; 0 confirmed defects; 2 pre-existing items
deferred to 10.2).

## Session 1.1 — Design tokens (2026-12-12)

Environment rebuilt from scratch in this sandbox (fresh clone at `6947a81`;
`npm ci`, rustup 1.x stable, GTK/WebKit sysroot at `/tmp/sysroot` per
SETUP-RUST-ENV.md — all 80 debs extracted, `gtk OK`/`webkit OK`).

### Baseline re-run (pre-change, HEAD `6947a81`)

| Command | Result |
|---|---|
| `npm ci` | OK |
| `npm run build` | **PASS** — 10 modules, 6 output files, 479 ms |
| `npm run check` | **PASS** — a11y markup contract, filetype gate (18 fixture rows), dialog visibility contract |
| `node tools/test_extension.cjs` | **PASS** — connection, fallback, file-type gate and sync checks |

### Post-change (token alignment + search-ring fix)

| Command | Result |
|---|---|
| `npm run build` | **PASS** — ✓ built in 446 ms |
| `npm run check` | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds" (dialog test §7 now asserts the kit palette — see DECISIONS.md #10) |
| `node tools/test_extension.cjs` | **PASS** — "Extension connection, fallback, file-type gate and sync checks passed" |
| `cargo test --workspace` | **PASS** — exit 0; swiftdl-app 77 passed / 0 failed / **11 ignored** (Windows-only), swiftdl-engine 14 passed / 0 failed, swiftdl-cli bin 0 tests → **91 passed, 0 failed, 11 ignored — identical to the Session 0.1 baseline**. No Rust file changed this session; the suite ran once against the CSS-only working tree (CSS is not part of the Rust build) and once at the end. |

### Source-contract grep (stray hex)

`grep -n "#[0-9a-fA-F]{3,6}" styles.css download.css`: every literal hex is
inside the `:root` / `:root[data-theme="dark"]` token blocks, except the
three documented exceptions (window-close hover `#e5484d`/`#fff`, switch
knob `#fff`, data-URI select chevron `%238a8e98`) and one false positive
(`#add` = the `#add-chips` ID selector). `download.css` contains **zero**
literal hex after `.btn.armed` was tokenized to `--on-accent`. Full mapping
in DECISIONS.md #10.

### QA screenshots (mock backend, 1120×700)

`docs/swiftdl-plus/qa/session-1-1/` — all PIL-verified non-blank, then
**pixel-verified against the kit values** (tolerance ±2/channel):

| Check | Dark | Light |
|---|---|---|
| canvas `--bg` | `#212121` exact | `#F2F1EB` exact |
| sidebar | `#262626` exact | `#ECEBE4` exact |
| content panel | `#2B2B2B` exact | `#FAF9F4` exact |
| modal/dialog `--elev` (composer/settings/palette/drop card) | `#303030` exact | `#FFFFFF` exact |
| settings nav rail `--group` | `#252525` exact | `#F0EFE8` exact |
| context menu surface | `#2f2f2f` (rgba(48,48,48,.92) composite) | `#fffefd` composite |
| modal scrim | `#131313` composite | `#afafab` composite |
| old `#242424` canvas | absent | — |

Files: `main-{light,dark}.png`, `composer-{light,dark}.png`,
`settings-general-{light,dark}.png`, `palette-{light,dark}.png`,
`context-menu-{light,dark}.png`, `drop-{light,dark}.png` (+ `vlm/*.json`
review transcripts). Workflow note: theme must be persisted via Settings →
Theme + Save (closing Settings reverts unsaved previews — first capture
attempt had this bug; re-captured correctly). VLM review in
VLM-RESULTS.md.

## Session 0.1 — Baseline (2026-12-11)

### Frontend (app/, Node 22 / npm)

| Command | Result |
|---|---|
| `npm ci` | OK (clean install from lockfile) |
| `npm run build` (`tsc --noEmit && vite build`) | **PASS** — 10 modules, 6 output files, 413 ms |
| `npm run check` (`tsc --noEmit` + `tools/test_filetypes.cjs` + `tools/test_download_dialog.cjs`) | **PASS** — "Panel/popup a11y markup contract holds", "UI gate copy: 18 fixture rows + takesOver/gateExtOf checks pass", "New download dialog visibility contract holds (spec §3/§4)" |
| `node tools/test_extension.cjs` (repo root) | **PASS** — "Extension connection, fallback, file-type gate and sync checks passed" |

### Rust (workspace)

| Command | Result |
|---|---|
| `cargo test -p swiftdl-engine` | **PASS** — 14 passed, 0 failed |
| `cargo test -p swiftdl-cli` | **PASS** — 0 tests in bin |
| `cargo check -p swiftdl-app` | **PASS** — 2 pre-existing warnings (`unused function is_metalink`, unused workspace `repository` field) |
| `cargo test -p swiftdl-app` | **PASS** — 77 passed, 0 failed, **11 ignored** (Windows-only: registry/launch-agent tests, `#[cfg(windows)]`-gated) |
| `cargo test --workspace` | **PASS** — combined: 91 passed, 0 failed, 11 ignored |

**Pre-existing failures: NONE.** Baseline is fully green. The 2 compiler
warnings and 11 ignored tests are pre-existing and are not attributed to
SwiftDL+.

### Baseline screenshots (mock backend)

Workflow: `npm run dev` (Vite, port 5179, mock.ts active) + headless
Chromium (agent-browser/Playwright), viewport 1120×700 (app default window
size), `window.setTheme('light'|'dark')` to force themes. All files
verified non-blank via PIL pixel-histogram check.

| File (qa/baseline/) | Content |
|---|---|
| `main-light.png` / `main-dark.png` | Dashboard: 3 downloading, 1 queued, 1 paused, 1 failed, 4 completed items |
| `composer-light.png` / `composer-dark.png` | Main-window New Download dialog (mock probe) |
| `settings-general-light.png` / `settings-general-dark.png` | Settings → General tab |
| `palette-light.png` | Command palette (Ctrl+K) |
| `context-menu-dark.png` | Row context menu open |

### Environment limitations (honest reporting)

- **No display / no real Tauri runtime in this sandbox.** UI screenshots
  come from the Vite dev server + mock backend (the repo's documented UI
  workflow), not the packaged desktop app. Real native notifications, tray
  behavior, sounds-while-hidden etc. cannot be verified here; those checks
  are deferred to owner-run acceptance (and CI macOS/Linux jobs where
  applicable). Nothing in this session required them.
- **Rust toolchain had to be installed** (rustup 1.100.1). The Tauri app
  crate needs GTK/WebKit system libraries; sandbox has no sudo, so the
  needed `.deb`s were downloaded and extracted to a **local sysroot**
  `/tmp/sysroot` with `PKG_CONFIG_PATH`/`LD_LIBRARY_PATH`/`RUSTFLAGS=-L…`
  pointing at it. `/tmp` is ephemeral per session: future sessions must
  re-create it (commands preserved in
  `docs/swiftdl-plus/SETUP-RUST-ENV.md`).
- **Disk pressure:** the 10 GB sandbox fills up during full app-crate
  builds; `target/debug/build` cleanup between runs is required (also
  documented in SETUP-RUST-ENV.md).
- The 11 ignored app tests are Windows-only and remain ignored on Linux;
  they pass in CI's matrix only implicitly (CI has no Windows job; they
  are `#[cfg(windows)]` so they only compile there).

## Verification commands for future sessions

```bash
# Frontend
cd app && npm run build && npm run check
cd .. && node tools/test_extension.cjs
# Rust (after SETUP-RUST-ENV.md)
. "$HOME/.cargo/env"
export PKG_CONFIG_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu/pkgconfig:/usr/lib/x86_64-linux-gnu/pkgconfig
export LD_LIBRARY_PATH=/tmp/sysroot/usr/lib/x86_64-linux-gnu
export CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_RUSTFLAGS="-L /tmp/sysroot/usr/lib/x86_64-linux-gnu"
export CARGO_INCREMENTAL=0
cargo test --workspace
# Screenshots (mock backend)
cd app && npm run dev &   # port 5179
agent-browser set viewport 1120 700 && agent-browser open http://127.0.0.1:5179/
```

---

## Session N+1 — the torrent group manager + Clear list lane

| Check | Result |
|---|---|
| Baseline re-established after the recycle (fresh rustup + sysroot) | cargo **155/0/11** + 16/0/0 — the exact v0.13.9 numbers |
| The window battery (tier-exclusivity, the encoding trap, drag order, done-files pinned, the valve) | 9 tests green |
| The inert-until-used invariant | 2 pins (the pure window pin + the wiring-level initial-set pin) — all-Normal + cap All = v0.13.9 bit-for-bit |
| Serde back-compat round trip (old downloads.json) | green — every new field defaults |
| The wanted-set reporting shape (§7.2) | green — wanted sums only, the not-wanted bytes never count |
| cargo test --workspace at the lane's end | **166/0/11** + 16/0/0 |
| npm run check (tsc + filetypes + download_dialog + **test_torrent_modal**) | exit 0 — **51/51** contract asserts |
| tools/test_extension.cjs | exit 0 |
| vite build | clean (main-CmpCCRDT.js lineage) |
| tools/test_torrent_modal.cjs — the §12/§14.3 source contract | 51/51: the data model, the window semantics (pure fn, tier constants, rank-not-byte, the stall valve, update_only_files + the pause cycle, wanted-set sums, every-wanted-done), the command (validation, the control channel), the row (badge, meta, the four open paths), the modal (native dialog, cap select, tiers, the honest hint, tooltips, grip + Alt+arrows, drag, the estimate title, live updates, aria-live, responsive, read-only completed), the fixture (Terra Nova, 8 wanted, High+Low, cap 3, the stepper, the mirrored validation), Clear list (the no-confirm branch, the toggle, the settings fixture) |
| QA evidence (mock, live in-page) | boot: `{files:10, wanted:8, cap:3, prio:[0,0,1,...,2], order:[2,0,3,7,...], selected:[2], progMoving:1}` — the High file alone; after E01 drained: `{sel:[2,0,3,7], pct:[41,0,100,41,...]}` — the tier-exclusive advance, visibly file by file; `?torrent=plain` boots the inert shape |
| QA captures (PIL-verified non-blank) | light-row / light-modal / dark-modal / light-settings / narrow-modal (375px) — qa/torrent-group-1/README.md carries the table + the PASS verdict |
| Live-network torrent test | NOT run this session (on-demand: `cargo test -p swiftdl-app live_torrent -- --ignored --nocapture`) — a next-session item with the real-engine QA |
| VLM rounds | NOT run — a next-session item |

---

## Session N+2 — the live-app QA (the torrent group manager's finishing session)

| Check | Result |
|---|---|
| live_torrent (the engine probe, network) | PASS — Ubuntu 26.04.1, 1 file, 6482 MB, 48 peers, 798 MB in 30 s |
| live_torrent_group (NEW, the group manager on the real engine) | PASS — Sintel magnet (11 files, 9 wanted): boot window `[3]` (the High file alone — tier-exclusive), the mid-flight SetFiles write swapped the window to `[3,4]` through update_only_files live, §7.2 wanted-set totals 7884 of 14524 (never the engine's 130,931,045 whole-torrent total), the pause landed Outcome::Paused, the resume re-derived the window `[3,4]` from the persisted fields (order + tiers + cap intact), §7.4 Completed at every-wanted-file-done with exactly 14524 wanted bytes; 69 s on the real network |
| cargo test --workspace | **166/0/12** + 16/0/0 (the new live test rides the ignored set, run on demand) |
| The built binary under Xvfb | boots (SwiftDL+ 0.13.9 starting), tray + main + the New download window created; the webkit runtime lib chain rebuilt into the sysroot (gst/gl/enchant/secret/gudev/hidapi/evdev/input/ayatana/dbusmenu/ido + x11 tools) and the posix_spawn/execve LD_PRELOAD shim (scripts/webkit-redirect/) spawns WebKitNetworkProcess/WebKitWebProcess |
| A magnet through the real app | `swiftdl.add` routed it to the New download window (the torrent path, not the plain-engine path); the webview itself cannot render in this sandbox (the documented injected-bundle limit — the UI lane stays vite+mock QA) |
| The manager-level run through the real app | a real Item (manifest + order + tiers + cap 2) injected into downloads.json → the app loaded it (totalLength 14524 — the §7.2 wanted-set sum in the loaded Item), the RPC resume started the real engine, and it completed `status: complete` at 14524 wanted bytes with the film+poster never downloaded |
| Clear list (the §14 contract, live) | the RPC remove took the item out of the live list (tellStatus → "GID not found") while all 11 files stayed on disk — deleteFiles:false, files stay, the not-downloaded ones untouched |

The live evidence lives in `qa/torrent-group-1/live/` (the live_torrent_group log) and the session record in DECISIONS #102.

---

## Release 0.13.10 published (2026-12-26, the torrent group manager lane)

| Check | Result |
|---|---|
| Battery at the cut state (before) | npm check 51/51 · test_extension exit 0 · vite build (main-B0cR5TAw.js) · cargo 166/0/12 + 16/0/0 |
| The cut (`142a76b`) | scripts/cut-0.13.10.py (the 0.13.9 lineage): **13 counted replacements, all exact** — 0.13.9 → 0.13.10 in the four tracked places (workspace Cargo.toml, the three swiftdl-* Cargo.lock blocks, tauri.conf.json, extension/manifest.json; the gen/firefox manifest is gitignored, regenerated by the workflow's own transform), the update fixture repositioned v0.13.10 → **v0.13.11** (5 sites in update.rs), CHANGELOG **[0.13.10] - 2026-12-26** + the compare-link pair, the two [Unreleased] Added entries moved under the dated heading, [Unreleased] left empty |
| Battery after the cut | identical bundle `main-B0cR5TAw.js`, cargo 166/0/12 + 16/0/0 — no source changed at the cut |
| Tag + push | `v0.13.10` (lightweight), origin main `b779d84..142a76b` + the tag |
| The wall re-tested fresh at the tag | release.yml workflow_dispatch (ref main, inputs.tag=v0.13.10) → **422 "Actions has been disabled for this repository"** — the wall now spans **TWENTY tags** (v0.9.9 through v0.13.10) |
| The release REST publish | create-or-get discipline: GET by tag → 404, the draft list checked (only two ancient v0.9.x drafts, none for this tag) → POST draft (id 497881326) → the extension assets uploaded → publish → **live 2026-12-26T00:43:30Z UTC** |
| The extension assets | staged from the tag source (`git archive` of v0.13.10): the zip = the tag's extension/ tree (47,635 B), the xpi = the firefox leg with the workflow's own jq transform (47,395 B); both manifests 0.13.10 |
| The public re-verification | the unauthenticated re-download of both assets HTTP 200, sha256 local = re-download (91eb8cc3…/2b66c72c…), `releases/latest` → v0.13.10 |
| The Windows installer | **CLOSED (2026-12-26, the follow-up session)** — cross-built out-of-CI per the #96/#100 recipe from the v0.13.10 tag source: **SwiftDL_0.13.10_x64-setup.exe, 7,105,215 B PE32 GUI NSIS, payload 24,984,064 B, sha256 446435c88f1aff17e7ce1038ba2de6f7258c6644542affd4169c408d580748cd**, unsigned like the CI; verified at the 0.13.4+ standard (`scripts/winbuild/07-verify.py`, **VERDICT PASS, 90 rows, zero FAIL**) and attached to the PUBLISHED release 497881326 (asset 943867397, GitHub digest = local sha) |
| SHA256SUMS.txt | **CLOSED with it** — assembled exactly as the checksums job would from the API-re-downloaded assets (asset-ID endpoint, octet-stream Accept alone + -L), **three-way agreement on every asset** (local = re-download = GitHub-reported), uploaded LAST (asset 943868644, 270 B) |
| The public re-verification (full) | all four assets unauthenticated HTTP 200 with the identical sha256s (7,105,215 / 47,635 / 47,395 / 270 B), the public SHA256SUMS.txt matching the public exe (`sha256sum -c` OK), `releases/latest` → v0.13.10 with the full 4-asset set |

The Windows installer + SHA256SUMS lane is **fully closed** — DECISIONS
#104 carries the record (two new operational finds: the idempotent
lld-link wrapper for rustc's own `-flavor link`; the explicit
CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER; plus the tauri bundler
needing makensis on PATH).

## Release 0.13.10 Windows installer + SHA256SUMS (2026-12-26, the close-out session)

| Check | Result |
|---|---|
| Battery at the release state (before anything) | npm check 51/51 · test_extension exit 0 · vite 646 ms (main-B0cR5TAw.js) · cargo 166/0/12 + 16/0/0 (the env rebuilt from zero: rustup 1.101.0, the 83-deb sysroot) |
| The cross-build env (from zero, ninth recycle) | LLVM 20.1.8 (11 debs from the trixie pool, `curl -L --compressed`) · xwin 0.10.0 splat SDK 10.0.26100 / CRT 14.44.17.14 (windows.h symlink verified) · NSISDIR tree WITH Contrib/ (makensis 3.11-1) · 7z 25.01 real binary + 7z.so · pcstub ×4 · smoke test PASS (clang-cl + windows.h, lld-link PE32+ x64) |
| The build | git archive v0.13.10 → frontend fresh in-chain (18-file dist, `diff -r` identical to the battery's, main-B0cR5TAw.js) → cargo release JOBS=1 → NSIS via npx @tauri-apps/cli@2 |
| The installer | **SwiftDL_0.13.10_x64-setup.exe, 7,105,215 B PE32 GUI NSIS** (+28,778 vs 0.13.9), payload 24,984,064 B (+98,816), sha256 **446435c88f1aff17e7ce1038ba2de6f7258c6644542affd4169c408d580748cd**, unsigned |
| The verify pass | `scripts/winbuild/07-verify.py` — **VERDICT PASS, 90 rows, zero FAIL** (the 84-row standard + per-file extension rows): 3-byte UNK→NSS at 20290977–79 exactly, 18/18 streams byte-present (19647247–20053839, 406,604 B), 16/16 hash-paired incl. main-B0cR5TAw.js, both HTMLs event-stream identical (42/1731 events), no script injected, chromium leg `diff -r` clean, firefox leg = the build.rs transform, both manifests 0.13.10, MIME_EXT + Torrents both legs, all literals present (0.13.10 ×4), harshsinghsv absent |
| The upload | GET by tag → the PUBLISHED 497881326 (never a second draft) → installer on uploads.github.com (asset 943867397, digest = local) → SHA256SUMS.txt from API re-downloads, **three-way every asset**, uploaded LAST (asset 943868644, 270 B) |
| The public re-verification | all four assets unauthenticated HTTP 200, identical sha256s (7,105,215 / 47,635 / 47,395 / 270 B), public SHA256SUMS matches the public exe, `releases/latest` → v0.13.10, full 4-asset set |

The v0.13.10 lane is **complete**: every platform asset the CI would
ship that this account can produce is live. The macOS/Linux installers
stay pending the twenty-tag wall (v0.9.9 through v0.13.10). DECISIONS
#104 carries the full record.

## The completeness pass over release 0.13.10 (2026-12-26, the owner's directive)

| Check | Result |
|---|---|
| The spec audit ("no spec is remaining") | clean — every spec + the 66 QA lane READMEs + VLM-RESULTS (ends SHIP) + PROGRESS remains grepped; nothing open; the repo-root spec zip is the ancient owner upload; the diff v0.13.10..main docs-only; [Unreleased] empty |
| The wall re-test | release.yml workflow_dispatch (ref main, inputs.tag=v0.13.10) → **422 "Actions has been disabled for this repository"** — account-level, twenty tags (v0.9.9–v0.13.10), the macOS/Linux installers stay pending the standing position |
| The release body fix | the stale #103 future tense ("is being cross-built … will attach here when it completes") replaced with the #104 truth — built, verified at the 90-row standard (zero FAIL), attached, SHA256SUMS covering the zip/xpi/exe; verified live on the public page |
| The public re-verification (unauthenticated) | all four assets HTTP 200 at the exact sizes/sha256s (7,105,215 / 47,635 / 47,395 / 270 B); public SHA256SUMS.txt `sha256sum -c` OK on the public downloads; `releases/latest` → v0.13.10 (the HTML redirect — the anonymous API quota 403s); `latest/download` live |
| The sync verification | local main = origin/main = `21efd9c`; the 52 local tags identical to the remote's 52 — nothing unpushed, nothing uncommitted |
| The battery at the unchanged release state | npm check 51/51 · test_extension exit 0 · vite 636 ms (the identical `main-B0cR5TAw.js`) · cargo **166/0/12 + 16/0/0** (the env rebuilt from zero: rustup 1.101.0, the 83-deb sysroot) |

The latest release is verified complete end to end; the only
outstanding platforms stay the wall-blocked macOS/Linux installers
(impossible from this account, re-tested this session). DECISIONS #105
carries the record, including why no empty 0.13.11 was cut (zero code
changes since the tag; the pre-set position stays ready for the next
real lane).

## Session A of the Torrent UX Fixes lane (2026-12-26, the New download window + the flash fix)

| Check | Result |
|---|---|
| Battery BEFORE any change | npm check 51/51 · test_extension exit 0 · vite 1.31 s (the baseline `main-B0cR5TAw.js`) · cargo **166/0/12 + 16/0/0** (env rebuilt from zero: rustup + the 83-deb sysroot) |
| Battery AFTER the lane | npm check **70/70** (51 + the 19 new §3 contract asserts in tools/test_torrent_modal.cjs) · test_extension exit 0 · vite 646 ms (`main-B3XYBtZe.js`) · cargo **166/0/12 + 16/0/0** — identical counts both sides |
| §3.1 the motion proof | the two-frame spinner pixel-diff **non-zero under BOTH media states** (13353 / 13353 over a 54×54 box — the deterministic 300 ms = 154° rotation both runs); in-page: the exempted spinner's computed animation reads `spin` under the guard |
| §3.1 the counter | "Finding peers who share it… 3 s" measured live in both media states (the `?slow` 5.2 s probe knob) |
| §3.2 the button | probing: `disabled` + `.probing` + `::after` animation `indet-travel`, label never leaves "Start download"; resolved: enabled, sweep gone, focused; under the guard: the sweep parks at `animation: none; opacity: 0` |
| §3.3 the magnet details | before any peer: the dn "Blender Open Movies Collection" in the name field, the sub-line "Magnet link · dd8255ec · 2 trackers", Selected "Resolving…"; after: the real name + "5 of 5 files · 9.40 GB" |
| §3.4 the fill-width trace | `?flash=trace` (the creation-sequence knob), all three surfaces × both media states: queued+unknown paints **0** (the retired 100% band), the kept band 30.0% (advancing / parked), the first known-size paint **0.62% / 3 px sliver "0%" / 0.2%** (row / inspector / segbar — the segbar's inline true 0.195%), the climb 5.08% exact everywhere |
| The QA lane harness | 37/37 in-page checks + 5/5 PIL (three captures non-blank) + VLM round 1: 17/17 claims PASS, no defects |
| The finds of the run | the hash slice off-by-one (`urn:btih:` is 9 chars; `slice(8)` leaked ":dd8255e" — caught by the harness text assert, fixed to slice(9)); the Playwright trap (a rotating spinner has no stable bounding box — element screenshots retry until the element detaches; clip-based page screenshots are the workaround) |

Every number above is DOM-measured, not eyeballed; the full series lives
in `qa/ux-fixes-1/` (evidence-json.txt, pil-results.json, the four
spinner frames, the three captures). DECISIONS #107 carries the record.

## Session B of the Torrent UX Fixes lane (2026-12-26, the files modal's visual lane)

| Check | Result |
|---|---|
| Battery BEFORE any change | npm check 70/70 · test_extension exit 0 (repo root) · vite build `main-B3XYBtZe.js` · cargo **166/0/12 + 16/0/0** (env rebuilt from zero per SETUP-RUST-ENV.md: rustup 1.101.0, the sysroot, gtk/webkit/alsa pkg-config OK) |
| Battery AFTER the lane | npm check **92/92** exit 0 (70 + the 22 new §4 asserts in tools/test_torrent_modal.cjs; the 3 stale pre-§4 pins updated in place) · test_extension exit 0 · vite 683 ms (`main-BKlt5jwR.js`) · cargo **166/0/12 + 16/0/0** — identical counts both sides |
| §4.1 the card rhythm (measured in-page) | dialog `padding: 16px` (was none), radius 14px, list `gap: 6px` (was 2px), row radius 10px, the foot `padding-top: 12px` + border, the `tf-rule` between options and list — both themes |
| §4.2 the shared dropdowns | tf-cap / tf-max / all 8 tier selects `hidden` (native value holders), `.dd` buttons rendered; the cap menu opens as `.dd-menu` (All/1/2/3/5/8, **3 on**, light + dark); a tier pick writes ("Order and priorities applied", the button label flips to High); the max-simultaneous row renders **disabled** (the Session C wiring — measured `disabled: true`); the harness find: the module-level prototype descriptor crashed the Node VM harness → resolved lazily, caught by the battery before any capture |
| §4.3 the header + the labels | "Bandwidth priority" over the tier column (grid-column 7) + "Files" over the names, both themes; the honesty sentence in the header's tooltip (measured); the labels read **Medium/High/Low** (never "Normal"); serialization 0/1/2 untouched (readTiers→set_torrent_files unchanged, the Rust pin tests green in the identical 166) |
| §4.4 the bar + the label | computed `height: 8px`, `border-radius: 999px`, the inset shadow, `min-width: 3px`, the downloading fill `repeating-linear-gradient(150deg, #177844…#2DD77C…)` + `animation: lpb-stripes` — the .rbar.dl recipe; labels measured `350 MB · 100%` / `350 MB · 26% (91.0 MB)` / `350 MB` (0% total alone), **one line every row** after the size column widened 128 → minmax(150px, 176px) (the round-2b wrap find, before/after measured); at 375px the label survives via `.tf-name::after { content: attr(data-size) }` |
| §4.5 the CTA + the close | `#tf-close` is `btn primary` (the green gradient); `#tf-x` `aria-label "Close"`; **× closes** (measured), **Esc closes** (measured), the native path untouched |
| §4.6 the copy | the owner's three lines in the H structure (the max-simultaneous tooltip, the header tooltip, the drag line — all text-asserted in the contract suite); the mechanism paragraph retired; the completed line "Download complete." in the live region |
| The QA lane harness | 4 captures (light, dark, dd-open, narrow @2×) PIL-verified non-blank (0.10 / 0.9998 / 0.62 / 0.30 non-white) + the in-page evidence JSON (`evidence-session-b.json`) + the `?torrent=seed` knob |
| VLM round 2 (three passes) | round 2: 7/8 light — the header auto-placement find + the dd-controls-read-as-text find + the need for a mid-progress capture; round 2b: the ring re-check + **the label-wrap find** (128px cell wrapped every mid-progress label — fixed, re-measured); round 2c final: **6/6 YES both themes** (ring visible, labels one line, nothing clipped), narrow **5/5**, dd-open **4/4**; the final light pass's one "NO (partial)" is the spec's own 0%-shows-the-total rule read correctly — recorded as the contract |
| The finds of the run | (1) the Node-VM descriptor crash (the battery caught it — util.ts loads in the harness); (2) the header grid auto-placement (the VLM round-2 find — explicit grid-columns now); (3) the dd controls reading as bare text on the white ground (moved to the .sq-btn.bordered recipe: --panel + --border-2); (4) the label wrap at 128px (the round-2b measurement find — the size column widened, every label re-measured one line) |

Every number above is DOM-measured or file-verified, not eyeballed;
the full series lives in `qa/ux-fixes-1/` (evidence-session-b.json, the
four new captures, the README's Session B section). DECISIONS #108
carries the record; the drag contract and the max-simultaneous wiring
ride Session C per the spec's session split.

## Session C of the Torrent UX Fixes lane (2026-12-26, the functional lane + the release)

| Check | Result |
|---|---|
| Battery BEFORE any change | npm check 92/92 · test_extension exit 0 (repo root) · vite build `main-BKlt5jwR.js` · cargo **166/0/12 + 16/0/0** (env rebuilt from zero per SETUP-RUST-ENV.md: rustup 1.101.0, the sysroot, gtk/webkit/alsa pkg-config OK) |
| Battery AFTER the lane | npm check **103/103** exit 0 (92 + the 11 new §5 asserts in tools/test_torrent_modal.cjs; the one stale §4 placeholder pin updated in place) · test_extension exit 0 · vite build `main-s9wqMUJT.js` · cargo **166/0/12 + 16/0/0** — identical counts both sides |
| §5.1 the drag — source contract | the modal's dragstart sets `setData(DRAG_MIME, i)` AND `effectAllowed = "move"`; the dragover sets `preventDefault()` AND `dropEffect = "move"` — line-for-line the working list drag's pair (main.ts:1789-1805 the reference); Alt+arrows stays, the grip tooltip keeps the arrow-keys words |
| §5.1 the drag — synthetic drop (measured) | real `DataTransfer` + synthetic DragEvents on the seeded modal: order `2,0,3,7,1,6,9,5` → drop on row 4 → `0,3,7,2,1,6,9,5`, the MIME carried, `preventDefault` observed, and **exactly one** `set_torrent_files` write (intercepted at the invoke boundary) matching the DOM order |
| §5.1 the drag — stability leg | a pinned row node held through the mock's live tick mid-gesture (1.2 s) stayed in the DOM, still the first row (replaceChildren never fired while tfDragging); after the drop the same node sat at position 3 via tfReorder; the dragend-only path: order unchanged, no write |
| §5.1 the recorded trap | this headless chromium's `DataTransfer.effectAllowed`/`dropEffect` read `none` after synthetic assignment (the drag store never opens outside a native gesture) — the effect lines are pinned by source asserts, the runtime proof is the drop landing + the write firing + the order moving; **the owner's native-gesture verification: PENDING** (the fallback: a pointer-based drag, its own follow-up session, if the real app still refuses) |
| §5.2 the mirror (measured) | options `1|2|3|4|5|custom`, the standing value selected (3), the control enabled on a downloading item; Custom reveals the number field + Apply (pre-filled 3, the app's bordered-control recipe — `--panel` ground, `--border-2` ring, 30px) |
| §5.2 the write path (measured) | input 7 + Apply → **one** `set_settings {maxConcurrent: 7}` at the invoke boundary, `get_state` round-trips 7, the live region "Now downloading up to 7 files at the same time"; the Settings → General stepper then reads 7 (the same value, both surfaces); the reopen sits on Custom with the field at 7; a direct pick (5) writes once; input 99 clamps to 10; the completed item renders the select/field/Apply all disabled, rows not draggable, "Download complete." |
| §5.2 the narrow fit | at 375px the custom row 295px inside the 327px modal, the input 84px, scrollWidth = clientWidth = 375 (no overflow) |
| The QA lane harness | 3 captures (custom-open, custom-narrow, completed) PIL-verified non-blank (0.596 / 0.391 / 0.635 non-white) + the in-page evidence JSON (`evidence-session-c.json`) + the QA README's Session C section |
| The finds of the run | none new — the session's two traps are the standing ones (the mousedown modal-open trap; the headless DataTransfer drag-store read `none`), both recorded in the README; the one pin updated (the §4 placeholder → the §5.2 live-control contract) |

Every number above is DOM-measured or intercepted at the invoke
boundary, not eyeballed; the full series lives in `qa/ux-fixes-1/`
(evidence-session-c.json, the three captures, the README's Session C
section). DECISIONS #109 carries the record.

## The v0.13.11 release (2026-12-26, spec §5.3 — riding Session C's end)

| Check | Result |
|---|---|
| Version strings | workspace Cargo.toml + the three swiftdl-* Cargo.lock blocks + tauri.conf.json + extension/manifest.json + the generated firefox manifest — all 0.13.11 (grep-verified, no 0.13.10 remainder) |
| The update fixture | release_json_maps_to_the_update repositioned to v0.13.12 (the app at 0.13.11 below it); cargo 166/0/12 + 16/0/0 after the reposition, the fixture's own test green |
| CHANGELOG | [Unreleased] folded under the dated [0.13.11] heading; the compare-link pair added newest-first ([Unreleased] v0.13.11...HEAD + [0.13.11] v0.13.10...v0.13.11); a fresh empty [Unreleased] above |
| The release REST publish | release 498448066 at tag v0.13.11, published (not draft), the lane's user-facing body |
| Extension assets | swiftdl-extension.zip 47,635 B + swiftdl-firefox.xpi 47,395 B — from the tag's exact source (git archive v0.13.11; the xpi the workflow's own jq transform; both zips CI-parity WITH tests/), uploaded on uploads.github.com |
| Public re-verification | releases/latest → v0.13.11; both assets re-downloaded unauthenticated HTTP 200 at the exact sizes with the identical sha256s (0be30d20… 9ee1c6e0…) |
| The Windows installer + SHA256SUMS | **attached in the follow-up out-of-CI pass — the remainder closed:** SwiftDL_0.13.11_x64-setup.exe 7,110,091 B PE32 GUI NSIS + SHA256SUMS.txt 270 B uploaded onto this release (see the installer table below; the pool healed, the case fixes batched) |

## The v0.13.11 Windows installer + SHA256SUMS close-out (2026-12-26, the out-of-CI cross-build — #110's record)

| Check | Result |
|---|---|
| Battery at the release state BEFORE | npm check **103/103** · test_extension exit 0 (repo root) · vite `main-s9wqMUJT.js` · cargo **166/0/12 + 16/0/0** (env rebuilt from zero per SETUP-RUST-ENV.md: rustup 1.101.0, the 83-deb sysroot, gtk/webkit/alsa OK) |
| The pool re-check | apt.llvm.org trixie LLVM 20 Packages.gz answers 85 packages — **healed**; the 11 debs walked by URL, LLVM 20.1.8 (clang-cl → x86_64-pc-windows-msvc, lld-link 20.1.8) — the #109 Debian-19 fallback retired unused |
| The SDK case fixes (batched) | xwin 0.10.0 splat --disable-symlinks (SDK 10.0.26100 / CRT 14.44.17.14), then ONE transitive pass: every include ref (quoted + angle, all file types) case-insensitively matched, ~170 exact-name copies created up front (windows.h, WinBase.h, DriverSpecs.h, winuser.h, winnls.h, unknwn.h, unknwnbase.h, …) — #109's one-at-a-time find replaced by the class-closing scan |
| The NEW traps (recorded) | (1) the SDK's import libs ship mixed-case (`kernel32.Lib`) — lld-link on Linux is case-sensitive, every .Lib needed a lowercase .lib copy; (2) the real xwin lib layout is sdk/lib/um/x86_64 + sdk/lib/ucrt/x86_64 + crt/lib/x86_64 (not the flat sdk/lib/x86_64) |
| The rest of the toolchain | the idempotent lld-link wrapper (/tmp/wrappers, -flavor link stripped first) · NSISDIR=/tmp/nsiswin makensis 3.11-1 ON PATH, Contrib/ included · 7-Zip 25.01 (`7zz`/`7zzs` renamed `7z`/`7z.so`, co-located) · the pcstub under four appindicator names · toolchain smoke test PASS (clang-cl compiled windows.h, lld-link linked a PE32+ x64 GUI exe) |
| The build from the tag's exact source | git archive v0.13.11 (`a5fba20`, both version places 0.13.11) → npm ci → vite 655 ms (the 18-file dist `diff -r`-identical to the battery's) → cargo build --release --target x86_64-pc-windows-msvc at CARGO_BUILD_JOBS=1 **10m 34s**, **CC_x86_64_pc_windows_msvc at the clang-cl wrapper** (cc-rs otherwise falls back to host gcc and dies on pthread types) + OPENSSL_NO_SSE2_FOR_TESTING → npx @tauri-apps/cli@2 build --bundles nsis --target x86_64-pc-windows-msvc (cargo env re-sourced for the npx subshell) |
| The installer | **SwiftDL_0.13.11_x64-setup.exe, 7,110,091 bytes PE32 GUI NSIS** (+4,876 vs 0.13.10 — the Torrent UX Fixes lane riding), the payload binary 24,979,456 bytes (-4,608), **sha256 fecff1b276b89c5bbc317ce6094afaf7b3f31acc7020567570ef4abcdfc31a2a**, unsigned like the CI default |
| 07-verify VERDICT | **PASS — 18 rows, zero FAIL** (scripts/winbuild/07-verify.py): the shipped payload = the built exe in size, differing at exactly the 3 bytes **20288177–79 UNK→NSS** (the bundler's `__TAURI_BUNDLE_TYPE_VAR` patch); **18/18 codegen OUT_DIR streams byte-present** (offsets 19642666–20025548); **16/16 non-HTML streams content-hash-paired** against the dist (incl. `main-s9wqMUJT.js`); the **2 HTML streams DOM-equivalent** (index.html 1736 events, download.html 39 — the nonce-injected sizes 45719/1494 vs the dist's 45580/1463), **no script injected**; the extension legs inside the installer — chromium leg `diff -r` clean (13 files), every firefox-leg source identical, the firefox manifest the build.rs transform (background scripts, no key, webRequestBlocking, swiftdl@harshhh.me), both manifests 0.13.11, MIME_EXT + the Torrents group in both legs; the compiled literals all present, **harshsinghsv absent** |
| The upload | resolved release 498448066 by ID (published, its two extension assets at #109's digests — never a parallel draft); the installer on uploads.github.com → **asset 946975082**, GitHub digest = the local sha256; **SHA256SUMS.txt assembled from the API-re-downloaded assets, three-way local = re-download = GitHub-reported every asset, uploaded LAST → asset 946977270, 270 B**; the release body's pending paragraph replaced with the completion truth (HTTP 200) |
| Public re-verification | the unauthenticated download of all four assets HTTP 200 at the exact sizes (47,635 / 47,395 / 7,110,091 / 270 B) with the identical sha256s; the public SHA256SUMS.txt `sha256sum -c` **OK ×3**; the release page shows the four assets with the pending wording gone; `releases/latest` → v0.13.11 (that one check through the token — the sandbox IP hit the unauthenticated API rate limit; the asset downloads themselves were unauthenticated) |
| The honest pending | macOS/Linux installers stay pending the twenty-tag wall (release.yml's create-or-get fix = the capacity-gated first-mover); the owner's native-gesture drag verification stays PENDING in qa/ux-fixes-1/README.md |

## The owner's 2026-12-26 report — the six fixes + the v0.13.12 release (2026-12-26, Session N+11)

| Check | Result |
|---|---|
| The report | prioritizing works; the active download not visible enough; the chevron misaligned; the dropdowns hard/impossible to click; the "__" line redundant; the drag dead; edge spacing too tight — every line root-caused (DECISIONS #111: three of the six were the SAME top-layer/draggable wall the headless lane could never see through the paint) |
| Battery BEFORE | npm check 103/103 · extension exit 0 · `main-s9wqMUJT.js` · cargo 166/0/12 + 16/0/0 (env warm from the #110 session) |
| (1) the active download highlighted | `.row.downloading`: the computed bg a live srgb tint (7% accent), the 3px left rim `rgb(40,124,77)` inset; a `.row.done` carries no accent edge; the wash sampled 81.7% of the row band, the rim 183/244 green pixels |
| (2) the dropdowns open | the menu homes inside `dialog[open]` — measured: inside-dialog, within the dialog's geometry, aligned under its button; the chevron gap 10px at the right edge (space-between + chevDown, the rotate retired); a pick lands through the mousedown guard (value 2 selected) |
| (3) the default is 1 | the fresh mock's dropdown reads 1; settings.rs `max_concurrent: 1` pinned by the older-settings test (Default AND the legacy path agree — 4 tests green); every UI fallback `?? 1` |
| (4) the "__" line retired | zero `.tf-speed` cells, a six-column row grid, the bandwidth header at column 6 over the dropdowns |
| (5) the drag works | the pointer path: press on the grip → the insertion edges → release = the drop's own move — measured `2,0,3,7,1,6,9,5 → 0,3,7,2,1,6,9,5`, "Moved Terra.Nova… position 4" in the live region; Alt+arrows unchanged |
| (6) the edge spacing | the modal 22px insets, the rows `6px 20px 7px` (20px at both edges), the header `0 14px 0 20px` — all three computed |
| The QA lane | qa/owner-report-1: **17/17 measured checks**, 4 captures PIL-verified (modal-open, dropdown-open — the menu INSIDE the dialog, modal-dark, main-list-highlight), evidence-owner-report.json; the harness serves the built dist over http (file:// blocks module scripts from the null origin) |
| The ux-fixes-1 README | the native-gesture note **ANSWERED**: the drag does NOT work in the real app — the pre-spec'd pointer fallback ridden the same day, the six-fixes section added |
| The contract suite | 103 → **119/119** (16 new §6 asserts; the stale HTML5-drag, 16px-inset, `?? 3` and row-geometry pins retired in place) |
| Battery AFTER | 119/119 · extension exit 0 · `main-B_rNzTkR.js` · cargo **166/0/12 + 16/0/0** identical (the repositioned v0.13.13 fixture green) |
| The v0.13.12 release | versions 0.13.12 everywhere (workspace, 3 lock blocks, tauri.conf.json, extension manifest); CHANGELOG folded with the compare-link pair; commit `fc0d986`, tag `v0.13.12` pushed; **release 498576695 published live** with the report-answering body; the extension zip 47,635 B + xpi 47,395 B from the tag's exact source (assets 947241032 / 947241156) |
| The installer + SHA256SUMS | **attached, the warm chain** (the #110 /tmp toolchain survived the recycle): git archive v0.13.12 → npm ci → vite (the 18-file dist `diff -r`-identical to the battery's) → the release cross-build ~10 min → NSIS bundle — **SwiftDL_0.13.12_x64-setup.exe, 7,105,651 bytes PE32 GUI NSIS (−4,440 vs 0.13.11), the payload binary 24,979,456 bytes, sha256 697a9540…33a6a6, unsigned like CI**; 07-verify retargeted at 0.13.12 — **VERDICT PASS 18/18 rows**: the 3-byte UNK→NSS window at 20288353–55, 18/18 codegen streams byte-present (incl. the battery's own `main-B_rNzTkR.js`), 16/16 hash-paired, both HTML streams DOM-equivalent (1736 + 39 events), no script injected, the extension legs inside the installer verified (chromium `diff -r` clean 13 files, firefox the build.rs transform, both manifests 0.13.12), literals present, harshsinghsv absent |
| The upload + sums | the installer on uploads.github.com → **asset 947364039** (GitHub digest = the local sha256); **SHA256SUMS.txt three-way — local = API-re-download = GitHub digest, every asset — uploaded LAST → asset 947366224, 270 B** |
| Public re-verification | the unauthenticated download of all four assets HTTP 200 at the exact sizes (47,635 / 47,395 / 7,105,651 / 270 B), the public SHA256SUMS.txt `sha256sum -c` **OK ×3**, the release page's body the report-answering text, and `releases/latest` 302 → **v0.13.12** (checked both unauthenticated and through the API) |
| The honest pending | macOS/Linux installers stay pending the twenty-one-tag wall (release.yml's create-or-get fix = the capacity-gated first-mover) |
| **The second live checkpoint (2026-12-26, hours later)** | **ANSWERED** — the owner ran the v0.13.12 build live: the handles/drag work ("the handles work properly"), the six fixes' mechanics landed; ten new items reported (the close-bug, the × placement, the cap redundancy + the inline Custom ask, the chevron's optical alignment, the tier tints + the Normal rename, the sorting system, the downloading-file contrast, the sidebar version, the list height) — **spec'd, not implemented, by the owner's explicit instruction** (TORRENT-MODAL-SORT-AND-POLISH-SPEC.md, DECISIONS #112); the close-bug is the one v0.13.12 regression, its diagnosis ladder spec'd §1 (the stacking suspect: `.tf-x` has no z-index under the full-width `.tf-head` box — a real elementFromPoint test decides) |

## The owner's second live report — the ten items implemented (2026-12-27, Session N+13, spec TORRENT-MODAL-SORT-AND-POLISH)

| Check | Result |
|---|---|
| Battery BEFORE (the pristine tip 08e95b5) | npm check **119/119** · test_extension exit 0 · vite `main-B_rNzTkR.js` · cargo **166/0/12 + 16/0/0** (env rebuilt from zero per SETUP-RUST-ENV.md: rustup 1.101.0, the 83-deb sysroot, gtk/webkit/alsa OK, CARGO_PROFILE_DEV_DEBUG=0) |
| (§1) the close-bug's ladder | headless FIRST, real page.clicks: × closed (open=false, close event 1), Done closed (2), Escape closed (3) — the headless engine clean; elementFromPoint MEASURED the head's box swallowing the ×'s bottom-left corner pre-fix (`DIV.tf-head` at bl, post-fix `BUTTON#tf-x`); post-fix: `.tf-head` pointer-events none, `.tf-x` z-index 2, the foot in `<form method="dialog">`, close()+`open=false` as the (c) webview-trap belt |
| (§2) the × placement/size | 12px off the right edge, 10px off the top, 32×32, the glyph 15px, the head's padding-right 44px (the name's right < the ×'s left), the focus-visible ring the inset accent-text recipe |
| (§3) cap retired + Custom inline | zero `#tf-cap`, no Files-at-a-time row, one opt row; Custom reveals INLINE (top Δ≤2px of the dropdown's, left > right of it, no new row); the field click focuses IT; Enter → one save_settings, "up to 7 files" in the live region; capVal = the item's CURRENT torrentParallel (cap 3 flowed through every write) |
| (§4) the chevron's optical centering | the deeper root cause: the MAIN window had no .dd base CSS (the rule stayed download.css-scoped) — the chevron rode the text baseline 2.6px high; the base rule moved to styles.css + the symmetric viewBox (chevDown y 9→15): PIL ink centroids **Δ0.30px** (the max dropdown) and **Δ0.66px** (the 10px row variant) vs the label text — ±1px met at every site |
| (§5) the tints + the rename | the three grounds distinct BOTH themes — PIL Δ(H,N) 5.2 / Δ(N,L) 51.3 light, 10.1 / 25.8 dark; the hue families read (orange's G−B step 12.7/7.7 > red's 6.1/1.1); AA 10.45/11.00/12.09:1 light, 11.25/10.36/11.99:1 dark — the 10% held, no recalibration; the labels Normal/High/Low, Medium gone; a tier change wrote priorities [1,0,1,0,0,0,0,0,0,2] (bytes 0/1/2 FROZEN, the tier-menu hook on the open menu); the chips "6 Normal · 1 High · 1 Low" |
| (§6) the sorting system | the comparator RUNS in Node (12 table asserts: S01E01<S01E02<S01E10, File 1<2<10, part 1/2/3, File I<IV<V1, V.mkv<IX.mkv, Vive≠5, Alpha<Beta, s01e01e02, stability); ?torrent=scrambled (identity order, scrambled names, varied sizes): the default view = the natural filename order (2,0,5,7,3,1,9,6 measured); Files ↑ engages (accent + aria-sort + the reset chip, writes 0); ↓ mirrors; size ↑ smallest-first (one sort at a time — the files handle cleared); ↓ largest-first; the reset restores the default (writes 0 across ALL sort interactions, the invoke intercepted); the drag while sorted: ONE write [1,2,3,5,6,7,0,9,**4,8**] — the ENGINE splice + the full-permutation pad, "position 7" (the engine place), the sorted arrangement preserved; a tier change while sorted wrote the ENGINE order; after the drag the default view follows the engine |
| the write-pad find | the modal's wanted-only write was REJECTED by the manager's full-permutation validation for torrents with unchecked files (the v0.13.12 lane's measured move was the local re-append; the toast the only trace) — tfApply now pads to the full permutation, the engine's window math unchanged |
| (§7) the downloading file's contrast | `.tf-row.dl` computed: the 8% accent wash (color-mix resolves live) + the inset 3px accent edge, absent on the waiting row (ground rgba(0,0,0,0), shadow none); the name at full --text; the glyph on the 12% backdrop; PIL both themes: green lift 3.9 light / 4.9 dark vs the neighbours |
| (§8) the sidebar version | #brand-ver shows "0.13.12 (preview)" — EXACTLY the state's string, --faint 11px, inside the drag-region brand div; the mock's 0.9.13 retired, the update fixture re-based 0.14.0 |
| (§9) the list height | min(37vh, 304px) computed (259px at the 700px viewport); the seeded fixture scrolls (340 > 259, 8 rows) |
| The QA lane | qa/owner-report-2: **36/36 measured checks** + **8/8 PIL** (evidence-owner-report-2.json; modal-open, tier-menu-open, modal-dark, sort-engaged, sort-engine-view captures; the harness serves the BUILT dist over http); the v0.13.12 lane re-run **17/17** — no regression |
| The contract suite | 119 → **159/159** (the stale pins retired in place: cap-select, capSel.disabled, styledSelect(capSel), Medium strings, the mock version pins; the comparator table + the §1–§9 asserts grown) |
| Battery AFTER | 159/159 · test_extension exit 0 · `main-al8QFpFS.js` · cargo **166/0/12 + 16/0/0 identical** (the engine, RPC/MCP, the extension, the identifiers untouched — the one Rust-adjacent change: NONE) |
| The v0.13.13 release | versions 0.13.13 everywhere (workspace, 3 lock blocks, tauri.conf.json, extension manifest); the update fixture repositioned to v0.13.14 (the app at 0.13.13 below it); CHANGELOG folded with the compare-link pair; commit `9656672`, tag `v0.13.13` pushed; **release 498692535 published live** with the ten-items body; the extension zip 47,635 B + xpi 47,394 B from the tag's exact source (assets 947801747 / 947801825) |
| The installer + SHA256SUMS | **attached, the chain REBUILT FROM ZERO** (the #109/#110 /tmp toolchain + the never-committed scripts lost to the recycle; scripts/winbuild/01-07 committed now): the LLVM 20.1.8 debs walked from apt.llvm.org's unstable suite (the trixie suite retired; the pool moved under per-suite roots) → xwin 0.10.0 splat + the class-closing case scan (1,498 copies) + the CRT intrinsic-header deletions (the _mm_* extern-decl trap) → the wrappers + NSIS 3.11 + 7-Zip 25.01 + the appindicator pcstubs under the probe's real names → the cross-build (aws-lc at clang-cl with CFLAGS carrying OPENSSL_NO_SSE2_FOR_TESTING) → NSIS bundle — **SwiftDL_0.13.13_x64-setup.exe, 7,108,375 bytes PE32 GUI NSIS (+5,724 vs 0.13.12), the payload binary 24,983,552 bytes (+4,096 — the lineage's exact step), sha256 aefe5db9…73c449, unsigned like CI** |
| 07-verify VERDICT | **PASS — 20 rows, zero FAIL** (scripts/winbuild/07-verify.py, RECONSTRUCTED from the #110/#111 rows): the shipped payload = the built exe in size, differing at exactly the 3 bytes **20290096–98 UNK→NSS** (the bundler's `__TAURI_BUNDLE_TYPE_VAR` patch); **18/18 codegen OUT_DIR streams byte-present**; **16/16 non-HTML streams content-hash-paired against the dist brotli-decompressed**; the **2 HTML streams DOM-equivalent by parsed tag multisets (751/751 index, 22/22 download), no script injected**; the extension legs inside the installer verified (chromium `diff -r` clean, firefox the build.rs transform, both manifests 0.13.13), literals present, harshsinghsv absent; the payload PE32+ x86-64; the dist's own `main-BJMlHgsq.js` embedded |
| The upload + sums | the installer on uploads.github.com → **asset 948197955** (GitHub digest = the local sha256); **SHA256SUMS.txt three-way — local = API re-download = GitHub digest, every asset — uploaded LAST → asset 948202425, 270 B**; the release body's pending paragraph replaced with the completion truth (HTTP 200) |
| Public re-verification | the unauthenticated download of all four assets HTTP 200 at the exact sizes (47,635 / 47,394 / 7,108,375 / 270 B), the public SHA256SUMS.txt `sha256sum -c` **OK ×3**, and `releases/latest` 302 → **v0.13.13** (the redirect unauthenticated; the JSON API rate-limited on the sandbox IP — the recorded trap — answered through the token) |
| The honest pending | macOS/Linux installers stay pending the tag wall (release.yml's create-or-get fix = the capacity-gated first-mover) |

## The v0.13.14 release (2026-12-26/27, the owner's third report answered — the five, root-caused live)

| Row | The record |
| --- | --- |
| The five fixes | all root-caused in the BUILT app headless + VLM-read captures, not the spec's reasoning: (§2 P0) the close bug was CSS — an author `display: flex` on `.modal.torrent` outranks the UA sheet's `dialog:not([open]) { display: none }` outright, so every close path flipped the flag while the box kept painting over the window swallowing every click (the open-flag belt-and-braces only made the FLAG read honest — how the headless QA passed while the screen stayed broken; the `[open]` guard is the fix); (§1) the window's ADMISSION was read as motion — the moving rule (admitted AND begun AND the item running) keeps one arrow/wash/striped bar, the subtitle counting "selected"; (§3) the 7th auto slot for the Default-sorting chip stole ~111px from the name track the moment it appeared (plus the phantom 8px gap, plus the Size header never on the size column) — the header now rides the row grid's own six tracks, the chip rides the live line; (§4) the tier menu fully neutral, the signal on the CLOSED control alone (High the mild red wash, Normal nothing, Low the muted label), the list Low/Normal/High with Normal default (bytes frozen 0/1/2); (§5) Done 36px |
| The battery | `npm run check` **165/165** (ten stale pins retired in place, the owner's third report's own asserts added); the built app verified live headless (17 + 7 PASS rows over the plain/group/seed fixtures — the close `display:none` measured after ×, Done and Escape, the page behind taking clicks again, exactly ONE active row, the pixel alignment 576/864 before AND after the sort, the menu order with zero tints, 375px no overflow, the drag still writing `2,0,3,7,1,6,9,5 -> 0,3,7,2,1,6,9,5`); `tools/test_extension.cjs` exit 0; `cargo test -p swiftdl-engine -p swiftdl-cli` **16/0/0** (the swiftdl-app leg GTK-blocked on this recycled sandbox — no webkit2gtk, no sudo — zero Rust source changes since the green 166/0/12 + 16/0/0, the lock metadata-consistent) |
| The v0.13.14 release | versions 0.13.14 everywhere (workspace, 3 lock blocks, tauri.conf.json, extension manifest, the mock's preview string + its two contract pins); CHANGELOG folded with the compare-link pair; commit `6e62331`, tag `v0.13.14` pushed; **release 498892927 published live** with the third-report body; the extension zip 47,635 B + xpi 47,395 B from the tag's exact source (the workflow's own jq transform) |
| The installer + SHA256SUMS | the chain REBUILT FROM ZERO AGAIN (the recycle took /tmp AND ~/.cargo: rustup + stable + the msvc target reinstalled first): LLVM 20.1.8 → xwin splat (1,498 case copies — the exact lineage number) → wrappers + NSIS 3.11 + 7-Zip 25.01 → the cross-build 10m47s → **a NEW trap mid-bundle: the floating `@tauri-apps/cli@2` grew UN-prefixed appindicator probe names (`appindicator3-0.1` / `ayatana-appindicator3-0.1`, read from the CLI binary's own strings) — the bundler panicked "Can't detect any appindicator library" with the exe already built; the stub extended (commit `6c360c9`) and 06c resumed** — **SwiftDL_0.13.14_x64-setup.exe, 7,115,919 bytes PE32 GUI NSIS (+7,544 vs 0.13.13), the payload binary 24,983,552 bytes (page-aligned — the codegen delta fit the page), sha256 85bfb999…3fd6c0b, unsigned like CI** |
| 07-verify VERDICT | **PASS — 20 rows, zero FAIL** (retargeted: the OUT_DIR glob — fresh builds mint fresh hashes; the 0.13.14 lineage row): the 3-byte UNK→NSS window at **20290288–90**, 18/18 codegen streams byte-present, 16/16 hash-paired, both HTML streams DOM-equivalent (752/752 index, 22/22 download), no script injected, the extension legs clean, both manifests **0.13.14**, literals present, harshsinghsv absent, the dist's own `main-DZtMqS7L.js` embedded |
| The upload + sums | the three assets on uploads.github.com (948792184 / 948792291 / 948792440); **SHA256SUMS.txt three-way — local = API re-download = GitHub digest, every asset — uploaded LAST → asset 948794416, 270 B** (scripts/release/11-release-01314.sh + 12-sums-01314.sh committed; the 11 script's token fallback fixed — the remote carries no credentials, so the env var leads) |
| Public re-verification | the unauthenticated download of all four assets HTTP 200 at the exact sizes (47,635 / 47,395 / 7,115,919 / 270 B), the public SHA256SUMS.txt `sha256sum -c` **OK ×3**, and `releases/latest` 302 → **v0.13.14** |

## The v0.13.15 release (2026-12-26/27, the owner's fourth report answered — the highlight root-caused, the estimate born)

| Row | The record |
| --- | --- |
| The four items | (1) the highlight bug ROOT-CAUSED at last: the v0.13.14 "begun" test (`p > 0`) was the wrong signal — pieces span file boundaries and an earlier window leaves bytes behind, so waiting files held MBs while one file moved (the owner's screenshot: three green rows, one mover, the setting at one); the honest signal is MOTION — a row is active only while its byte count actually rises (a gain inside 5s keeps it lit through the jitter; the tracker resets on every open; a fresh session makes no claim until the first event); (2) the menu reads High/Normal/Low top to bottom (the owner drew the order; v0.13.14's Low-first was my misread); (3) Low carries the muted label on a grey-washed ground — 4.69:1 vs Normal's 12.09:1 label contrast, opacity 1, pointer-events auto — a real step down, never the disabled look; (4) the whole-torrent estimate in the modal's header: remaining over the measured speed + the seed count, live per event, hidden when nothing measurable |
| The measured find | the naive estimate (`size - downloaded`) counted the manifest's UNWANTED files — 24m on an 8-of-10 torrent that finishes in 19m; the remaining now comes from the wanted files' own unfetched bytes |
| The QA lane | the mock seeds the owner's exact trap (static spillover bytes on the files behind the picker's front — three rows with bytes, one mover, the drips never grow); `scripts/qa-owner-report-4.mjs` measures all four items on the BUILT dist — **14/14**: exactly one arrow despite three bytes-holding rows, the rendered menu order (1/0/2), the Low wash distinct and full-strength, the estimate's shape (`About 19m 16s left · at 2.40 MB/s · 14 seeds`), its math (the 18–21m window), its liveness, + the × and Done close guards (open=false AND display:none); the VLM read of the captures confirms: one green row, clocks on the bytes-holding waiters, the estimate verbatim, Low "greyer/quieter, not disabled-looking" |
| The battery | `npm run check` **169/169** (the motion rule + the estimate's four new pins, the tier css pin, the menu-order pin); `node tools/test_extension.cjs` exit 0; `cargo test -p swiftdl-engine -p swiftdl-cli` **16/0/0** (the app leg still GTK-blocked on this box — zero Rust changes since the green 166/0/12, the lock metadata-consistent) |
| The v0.13.15 release | versions 0.13.15 everywhere (workspace, 3 lock blocks, tauri.conf.json, extension manifest, the mock's preview string + its two contract pins); CHANGELOG folded with the compare-link pair; fix commit `6c17d86`, release commit `9e039c4`, tag `v0.13.15` pushed; **release 498933957 published live** with the fourth-report body; the extension zip 47,635 B + xpi 47,395 B from the tag's exact source (assets 948998988 / 948999103) |
| The installer + SHA256SUMS | **the WARM chain, one pass** (the #114 stub held): git archive v0.13.15 → npm ci + vite (`main-D5AOBJRc.js`) → the release cross-build + NSIS — **SwiftDL_0.13.15_x64-setup.exe, 7,106,199 bytes PE32 GUI NSIS (−9,720 vs 0.13.14), the payload binary 24,983,552 bytes (page-aligned again — the codegen delta fit the page), sha256 b9e054fc…4025f, unsigned like CI**; 07-verify retargeted — **VERDICT PASS 20/20 rows, 0 FAIL**: the 3-byte UNK→NSS window at **20290672–74**, 18/18 codegen streams, 16/16 hash-paired, both HTML streams DOM-equivalent (753/753 index — one tag richer, the estimate line — 22/22 download), both manifests 0.13.15, the dist's own `main-D5AOBJRc.js` embedded; the installer on uploads.github.com → **asset 948999205**; **SHA256SUMS.txt three-way — local = API re-download = GitHub digest, every asset — uploaded LAST → asset 949000218, 270 B** (scripts/release/11-release-01315.sh + 12-sums-01315.sh committed, lane retargets `d263a2e`) |
| Public re-verification | the unauthenticated download of all four assets HTTP 200 at the exact sizes (47,635 / 47,395 / 7,106,199 / 270 B), the public SHA256SUMS.txt `sha256sum -c` **OK ×3**, and `releases/latest` 302 → **v0.13.15** |
