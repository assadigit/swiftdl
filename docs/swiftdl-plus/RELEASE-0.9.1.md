# Release 0.9.1 — post-0.9.0 acceptance fixes (2026-12-15)

The owner's first real-machine pass on the v0.9.0 draft build found two
UI gaps. Both are fixed on main and re-cut as **0.9.1** (a patch:
nothing 0.9.0 promised changed; two owner-found defects repaired).
This file is the 0.9.1 record — decision #37, the changelog section,
and the battery results in one place, because this cut is pushed
through the GitHub API file-write path, which writes whole files and so
cannot safely carry the large in-place doc edits (see "Push mechanics"
below). Fold the pieces into their usual homes at the next git-side
commit.

## The changelog section (fold into CHANGELOG.md above [0.9.0])

```markdown
## [0.9.1] - 2026-12-15

### Fixed
- The per-download progress window's bar is now a chunky, IDM-style bar
  (12px, up from the 6px hairline the shared bar style used) with the
  percent reading larger above it — the owner's real-machine pass on the
  v0.9.0 build found the thin bar undersized for the window whose whole
  job is showing one download's progress. The main list and inspector
  bars keep their own finer scale.
- Settings now always has a visible way to close it: an X on every tab,
  and the tabs with nothing to save (About; Browser before the store
  listing) swap Cancel/Save for a footer Close button instead of hiding
  the footer entirely — the v0.9.0 pass found those tabs left Escape as
  the only way out. The X and Close behave exactly like Cancel: unsaved
  edits and the unsaved theme preview are discarded.
```

With the link lines `[Unreleased]: …/compare/v0.9.1...HEAD` and
`[0.9.1]: …/compare/v0.9.0...v0.9.1` (this repository). release.yml
reads this file as the draft's notes until the section lands in
CHANGELOG.md (the awk falls back to `docs/swiftdl-plus/RELEASE-<version>.md`
when the changelog has no section for the version).

## Decision #37 — post-release acceptance fixes

The owner's real-machine pass on the v0.9.0 build found two UI gaps;
both fixed and re-cut as 0.9.1.

1. **The per-download progress window's bar** was the shared `.segbar`
   6px hairline — too slight for the surface whose whole job is one
   download's progress. `download.css` (the window's own sheet, loaded
   only by download.html — the main window's bars are `.rbar`/`.ins-bar`
   and untouched) doubles it to a 12px bar with a 6px radius, and the
   percent reads 15px instead of 13px.
2. **Settings had no visible close** on its footer-less tabs:
   main.ts's showTab hid the entire footer — the dialog's only buttons
   — on About (and Browser before the store listing), leaving Escape as
   the only way out. The fix deliberately does not edit main.ts or
   styles.css (see Push mechanics): a new `app/ui/src/settings-close.ts`
   module — loaded by a one-line script tag in index.html, bundled with
   the main page — builds the X (`set-x`, top-right, styled by its own
   `settings-close.css`) and the footer Close (`set-close`) at runtime
   and re-asserts them through a MutationObserver on the dialog's
   hidden attributes after every showTab, swapping Cancel/Save for the
   Close on the no-save tabs. Closing through any path fires the
   dialog's close event, which main.ts already wires to restoreTheme —
   Cancel semantics. One simplification: only About is treated as
   no-save here; the pre-store Browser tab keeps Cancel/Save (Save
   persists the current form values, harmless and coherent), because
   the store-available flag lives in main.ts's unexported state.

**Release mechanics.** The v0.9.0 tag stays where it was cut (immutable,
no force-push — its draft is superseded by 0.9.1; delete the draft,
never publish it). release.yml gains a version-branch trigger
(`branches: ["v[0-9]*.[0-9]*"]`) and pins the draft's target_commitish
to the pushed SHA: **pushing a branch named like the version (v0.9.1)
cuts the release** — creating the draft release makes GitHub set the
tag at the branch head, and the build jobs check out the same commit
through the branch. This replaces the manual workflow_dispatch that
needed a pre-pushed tag. Known repo debts from this cut, for the next
git-side commit: fold the changelog section above into CHANGELOG.md;
Cargo.lock's three swiftdl-* blocks still read 0.9.0 in-repo (the API
file-write path will not byte-risk the 180 KB lockfile; cargo re-syncs
it on its next invocation and no workflow builds with --locked).

## Battery at the release state

The 0.9.0-cut precedent applies — no Rust source changed, so the 10.3
cargo record stands (110 passed / 0 failed / 11 ignored), and the
release workflow itself compiles all four platforms as the shipping
gate.

- `npm run build`: green (tsc + vite), 458 ms at the fix state and
  539 ms at the release state.
- `npm run check`: green — the filetypes fixture (18 rows), the §3/§4
  dialog visibility + composer parity, §11 context menus, the §12
  notifications settings, §3/§4 event routing, §5/§6 sounds and §16
  asset pins — all 7 contract groups incl. §15+§16.
- `node tools/test_extension.cjs`: exit 0 (connection, fallback,
  file-type gate and sync checks).
- Live DOM verification (mock backend at 127.0.0.1:5179, headless
  Chromium): the download window on the seeded downloading item renders
  the bar at a computed 12px height / 6px radius with the 15px percent;
  Settings on General shows Cancel + Save + the X; switching to About
  swaps to the footer Close with the footer still visible (main.ts's
  hide overridden); the X and the Close both close the dialog; the
  page stays responsive. This live pass caught a real defect before
  shipping: the first version of the observer wrote hidden attributes
  unconditionally inside its own observed subtree — an infinite
  mutation loop that wedged the page the moment Settings opened (the
  Node battery cannot see it; no DOM execution). The shipped version
  writes only on actual changes, so a settled fix() queues no records.

Files changed on main for 0.9.1: `app/ui/src/download.css` (the bar),
`app/ui/index.html` (the one-line module loader only), the new
`app/ui/src/settings-close.ts` + `app/ui/src/settings-close.css` (the
settings close), `Cargo.toml`, `app/src-tauri/tauri.conf.json`,
`extension/manifest.json` (version strings 0.9.0 → 0.9.1),
`.github/workflows/release.yml` (the version-branch trigger, the
target_commitish pin, and the release-notes fallback to this file),
and this record.
