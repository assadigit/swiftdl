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
`[0.9.1]: …/compare/v0.9.0...v0.9.1` (this repository). In the shipped
workflow the draft's notes come from CHANGELOG.md only — until the
[0.9.1] section reaches it, the draft carries just the Install section;
paste the section above into the draft before publishing if you want it
on the release page.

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
never publish it). v0.9.1 builds the standard way: push tag v0.9.1
pointing at this commit, which the workflow's existing tag trigger
picks up — from a machine with git:
`git clone https://github.com/assadigit/swiftdl && cd swiftdl &&
git tag v0.9.1 origin/main && git push origin v0.9.1`.
A prepared release.yml variant that would also let a version-named
branch push cut the release (plus a notes fallback to this file)
could NOT land in this cut: the connected GitHub integration's token
cannot modify `.github/workflows/**` (403 Resource not accessible by
integration — the Workflows permission), which is also why its pushes
don't trigger workflow runs on this fork. The variant is archived
with the handoff for a future git-side commit if the owner wants it.
Known repo debts from this cut, for the next git-side commit: fold the
changelog section above into CHANGELOG.md; Cargo.lock's three
swiftdl-* blocks still read 0.9.0 in-repo (the API file-write path
will not byte-risk the 180 KB lockfile; cargo re-syncs it on its next
invocation and no workflow builds with --locked).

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
`extension/manifest.json` (version strings 0.9.0 → 0.9.1), and this
record. Prepared but held back by the integration's Workflows
permission (see Release mechanics): the `.github/workflows/release.yml`
variant.

## Post-script — the git-side completion (same day)

The owner then supplied a credential and directed the cut finished
git-side and the release published; the repository turned out to be
public already (verified by an unauthenticated probe), so the
visibility ask needed no change. One commit on top of 2a58f7b pays this
file's recorded debts — the changelog section above folded into
CHANGELOG.md (with its compare link and [Unreleased] re-pointed),
Cargo.lock's three swiftdl-* blocks synced to 0.9.1 — and adds this
post-script. Tag v0.9.1 points at that commit (the v0.8.0/v0.9.0
pattern of tagging the release chore commit, not 2a58f7b as the
mechanics section above anticipated), which also lets the workflow's
notes extraction read the [0.9.1] section from the tagged CHANGELOG.md
so the draft carries the real notes without a manual paste. The
superseded v0.9.0 draft gets deleted, and the release is published as
Latest once the four-platform build goes green.
