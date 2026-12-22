# SwiftDL+ — The Row, CTA and Guide Polish Spec (Session 9)

| | |
|---|---|
| Authored | 2026-12-22 (the session after the v0.13.0 cut records) |
| Status | Authored — implemented by its own working session (Session 10) |
| Base line | `main` @ `78ccea7` (the Session 8.2 records on the v0.13.0 cut `7747e5c`, tag `v0.13.0`) |
| Plan | 1 working session (Session 10); release only on the owner's directive |
| Companion docs | `NEXT-SESSION.md`, `DECISIONS.md` (#76), `PROGRESS.md`, `qa/session-10-polish/` (created by Session 10) |

The owner's directive, quoted verbatim (chat, 2026-12-22, with the
`ff.png` main-window screenshot attached):

> 1. the window which instructs user to set extension for browser doesnt
>    have close button add it.
> 2. the line in the main app view (when you see download from the main
>    ui) is too narrow, use the stripped bar version and at more width,
>    not as much as line width for separate window of downloads, but not
>    as narrow as well.
> 3. the buttons (Cta) look too flat. use this style which i've sent.
>    the green color for button is too saturated and harsh, use milder
>    green.
> 4. the percent which is shown for downloads , see the picture 5%, is
>    too small, actually the percent number must be much bigger like 3x
>    4x bigger, it's the most important information for that row.

Three pictures carry the directive (all in the chat; decoded this
session with a VLM pass, the values below are that pass's read):

- **`ff.png`** — the current main window, light theme: the paused
  `Elixir-Setup-0.7.8.exe` row at 5%. The row's progress bar is a flat
  ~3-4px hairline at the row's bottom edge (a short amber filled segment
  on a light-grey track, no stripes); the `5%` rides line 1's right edge
  at ~13px — *smaller than the 15px filename*; the CTAs ("New download"
  in the toolbar, "Resume" in the inspector footer) are flat solid green
  with no border and no shadow.
- **`147.png`** — the CTA style reference the owner sent earlier (the
  "Sign in" button): a subtle vertical gradient, lighter top → deeper
  bottom (top `#2F7CF0` ≈ 56% lightness, bottom `#2465DB` ≈ 50% — a
  ~6-point lightness delta), a thin darker border of the same hue
  (`#1E56C8`, ~1.6:1 against the top stop — a crisp edge, not a frame),
  a soft drop shadow in the family colour (`0 2px 4px`, ~30% alpha),
  radius ~8-10px, white semibold label.
- **`2.png`** — the separate downloads window (`download.html`): its
  12px striped bar — the SWIFTDL-PLUS-STRIPED-PROGRESS-BAR-PACK
  treatment as calibrated through DECISIONS #46-#53 — is the "stripped
  bar version" the owner wants the main row to borrow.

---

## 0. The working contract for Session 10

1. One session = this package: §2 (guide close), §3 (row bar), §4 (row
   %), §5 (CTA), §6 (tests), §7 (QA), §8 (records). Nothing else; small
   cleanups inside touched files are fine.
2. Engine crate untouched (`crates/engine`); every identifier
   (com.swiftdl.app, extension/native-messaging IDs, app-data paths,
   registry keys, updater identifiers, tauri.conf productName/bundle
   identifiers) untouched. **All four changes live in `app/ui` alone**
   (index.html markup, styles.css, main.ts, download.css's one
   override) — zero Rust, zero extension changes.
3. Full battery before and after (`app: npm run build && npm run
   check`; `node tools/test_extension.cjs`; `cargo test --workspace` —
   the cargo count must stay **165/0/11**, the no-Rust-change
   regression guard), the sandbox rebuilt per `SETUP-RUST-ENV.md` when
   compiling. Direct commits to `main` with honest prefixes; fetch
   before push; never force-push.
4. No release: `[Unreleased]` accumulates in `CHANGELOG.md`; the
   `release_json_maps_to_the_update` fixture stays pre-positioned at
   v0.13.1 for the next real cut.

## 1. What the owner found, mapped to the code

| Finding | Today's code |
|---|---|
| Guide window has no close button | `dlg-ext` (index.html) — a `modal guide` dialog whose only ways out are the footer "Done" button and Esc. The composer dialogs have corner X buttons (`add-x`, `grab-x`, `pl-x`); Settings got its X in the v0.9.1 settings-close pass. `dlg-ext` never did. |
| Row progress line too narrow | `.rbar` in styles.css — height **4px**, radius 2px, `--track` translucent track, flat `--accent` fill + travelling sheen + 6px glow. DECISIONS #44 froze it: *"at their 4px the stripe effect is not legible, and the striped spec's compact 8-10px scale would be an unrelated layout change its non-goals forbid"* — the window's 12px `.dlw .segbar` carries the striped treatment instead. |
| CTAs too flat; green too saturated | `.btn.primary` — flat `--primary-bg #287C4D` (hsl 146, **51%** sat, 32% light; white label 5.15:1), hover `#237347`, one `0 1px 2px` same-colour shadow, "never a gradient, texture or glow" (styles.css §6). |
| % too small | `.rpct` — 12.5px / weight 550, inline at line 1's right edge, with the 3.1 rule *"never larger than the filename, so the name keeps the hierarchy"* (main.ts's own comment). 12.5px is smaller than the 15px filename — the exact inversion of the owner's ranking. |

## 2. The extension guide's close affordance

The precedent is the settings-close pass (v0.9.1): Settings hid its
whole footer on some tabs "which left Escape as the only way out" — the
fix was an always-visible X. `dlg-ext` has the same hole: a step-by-step
modal whose footer "Done" is at the very bottom of a four-step guide,
and Esc is invisible.

**The change** — one corner X, the house idiom, no new patterns:

- Markup (index.html, inside `dlg-ext`'s form): a
  `<button type="button" class="sq-btn" id="ext-x" title="Close (Esc)" aria-label="Close the extension guide">` with the standard X icon (`icon("x")` — the same glyph `add-x` uses), positioned **absolutely top-right of the form** — the settings-close geometry: `position: absolute; top: 10px; right: 12px` (the `.set-x` values), the form gets `position: relative`. It must not shift the guide's layout — the h3 "Add the browser extension" is short and the 480px dialog's top-right corner is free.
- Wiring (main.ts, beside the other ext handlers ~line 756-760):
  `$("ext-x").onclick = () => $("dlg-ext").close();` — the same
  one-liner every composer X uses. Esc keeps working natively; "Done"
  stays; the connect auto-close (main.ts ~693-696) stays.
- CSS: scope it in styles.css next to the `.guide` block (a
  `#dlg-ext form { position: relative }` + the `.guide-x` rule), or
  reuse the `.set-x` class name pattern — implementer's choice, one
  rule, no new sheet.

**Acceptance:** the X is visible on open in both themes; X, Esc, "Done"
and the connect auto-close all close it; the guide's steps/path
buttons are untouched.

## 3. The row bar — the striped treatment at the middle scale

The owner's scale directive is exact: *more than the 4px hairline, less
than the window's 12px*. The striped spec's own compact scale — the
8-10px that DECISIONS #44 refused as "an unrelated layout change" — is
the middle, and the owner now directs exactly that change. **#44's
freeze is lifted for the row bar alone** (recorded in DECISIONS #76).

**Geometry** (styles.css, the `.row`-scoped bar):

- height **8px** (was 4), `border-radius: 999px` (the window's pill
  idiom; was 2px), `grid-area: 2 / 1 / 3 / 4` unchanged — still
  edge-to-edge under both text lines.
- `.row.with-bar` min-height **58 → 62px** (the bar's four extra px);
  the geometry comment block rewrites honestly.
- **Scope guard:** the striped rules scope to the list rows —
  `.row .rbar` (or a dedicated class added in `updateBar`) — because
  `.ins-bar` shares the `rbar` state classes and **keeps its frozen 3.1
  treatment** (4px, flat states). The inspector bar is a deliberate
  non-goal: the owner's report names the row line; the owner is free to
  direct the inspector later.

**The fill — the window's calibrated treatment verbatim, not the
pack's original v1 values** (the pack's `#168C50/#35C879/#239F5D` was
superseded by DECISIONS #46-#53; the living authority is download.css):

- downloading (`.dl`): `repeating-linear-gradient(150deg, #177844 0 9px, #2DD77C 10px, #2DD77C 19px, #177844 20px)` on `background-color: #177844`, plus the crawl
  `lpb-stripes 1s linear infinite` (one 40px horizontal period per
  cycle — `20 / sin(30°)`), plus the static sheen `::after` (the
  segbar's restrained vertical gloss). At 8px height each 10px
  perpendicular band still spans the full bar (vertical extent 20px ≥
  8px) — the full-stripe read holds; no pattern rescale is needed.
- paused: the amber pair `#8F6209 / #B4770E` (dark `#A8740F / #C8862C`),
  static. failed: the red pair `#A32F2B / #C23B36` (dark `#B23F3A /
  #D75A55`), static. queued: the neutral grey pair (the segbar.queued
  gradients), static. Same band geometry (150deg, 20px period, hairline
  edges) for every state — only the two shades change.
- **Retired for the row bar:** the travelling sheen (`.rbar.dl i::after`)
  and the 6px state-coloured glow — the stripes are the surface now;
  the segbar has neither. The old rules delete under the row scope, and
  the `@keyframes lpb-stripes` **copies into styles.css** (download.css
  is not loaded by the main window; same-name keyframes in a different
  sheet are fine).
- **Track:** the window's quiet rail transfers 1:1 (the same
  `var(--panel)` card behind it): light `#D9D9D9`, dark `#505050`, with
  the segbar's inset whispers + hairline ring. The `--track` token
  retires for the row bar (the inspector keeps it).
- Indeterminate stays the clean-band idiom (never striped, never a %);
  reduced-motion parks the crawl — the end-of-sheet guard block gains
  the row-scope rule (the block lives at the END of styles.css so its
  overrides win).
- Truthfulness unchanged: the fill's width stays the model's imperative
  width (`updateBar`); the stripes are the fill's own background clipped
  by the pill's overflow; a stall is not a pause (the crawl runs while
  `dl`, stops dead on every other state).
- download.css's DECISIONS #44 paragraph gains its honest addendum: the
  row bar now rides the compact scale the owner directed; the window's
  12px stays.

## 4. The row's % — the most important number on the row

The owner's ranking inverts 3.1's: the % becomes the row's dominant
element. "3x 4x bigger" off 12.5px puts the digits at **38-50px**;
**38px** (3.04x) is the spec's value — the largest that keeps the
62px row calm and dense, with a calibration band up to 44px (3.5x) for
the owner's real-machine pass.

**Layout — the % leaves line 1 and becomes the row's right-hand
block:**

- `r-lines` restructures from a column to a row flex:
  `<div class="r-lines"><div class="r-text"><div class="r-main"></div><div class="r-meta"></div></div><span class="rpct …"></span></div>` — the % sits beside the text stack, `align-items: center`, vertically centered across both lines.
- The %'s right edge keeps today's pill-clearance anchor: parked at the
  lines/gutter boundary minus the 8px margin — the revealed hover pill
  (up to ~116px wide at `right: 12px`) must never occlude it. QA pins
  this with a hover capture; if the capture shows even a sliver covered,
  one margin step (8 → 12px) is the honest calibration (the #47-#53
  precedent), recorded in DECISIONS.
- `rowEl`'s `_c` mapping grows to seven slots (type, status, r-main,
  r-meta, **rpct**, bar, act) and `set()` gains the % update — its text
  and state class change per tick exactly like the bar's width does.
- `nameLine()` drops the inline % (name + ext chip + error only); the %
  never renders for completed rows, unknown sizes, or indeterminate
  rows — a % must never be invented (the standing rule, unchanged).

**Type** (the `.rpct` rule, rewritten):

- digits: **38px / weight 700 / display font** (`--font-display`),
  `tabular-nums`, `line-height: 1`;
- the `%` sign: **20px / weight 650**, baseline-aligned beside the
  digits (the classic big-number split — a full-size sign at 38px reads
  shouty); markup shape is the implementer's choice
  (e.g. `<b>5</b><span class="pct-sign">%</span>`);
- state colours unchanged (downloading `--accent-text` green, paused
  `--amber`, queued `--muted`, failed `--red` — the same per-status
  classes today's `.rpct` carries);
- min-width sized for "100%" (~86px at 38px tabular digits) so the text
  stack never jitters as the number grows; `text-align: right`.

**The comments rewrite honestly:** the 3.1 clause "never larger than
the filename, so the name keeps the hierarchy" and main.ts's "muted
hierarchy kept" note are superseded by the owner's ranking (the % is
the row's primary cue; the filename keeps line 1's left) — recorded in
DECISIONS #76, stated in the new comments.

## 5. The CTA restyle — the 147.png style, in a milder green

Two directives in one: the *shape* comes from 147.png (not flat), the
*colour* is a milder green than today's `#287C4D` (hsl 146, **51%**
sat — the "saturated and harsh" read).

**The milder pair** (computed this session; every ratio verified, the
same math the house runs in DECISIONS):

| Token | Value | Verified |
|---|---|---|
| resting gradient | `linear-gradient(180deg, #46825F, #3A7152)` | white label **4.55:1** (top) / **5.73:1** (bottom) — both ≥ 4.5:1; the lightness delta **5.7 points** (the ref's 6.3) |
| edge ring | `inset 0 0 0 1px #2C5842` | **1.79:1** vs the top stop (the ref's 1.63 idiom — a crisp edge, not a frame) |
| drop shadow | `0 2px 4px rgba(58, 113, 82, .32)` | the bottom stop's family (the ref: `rgba(30,90,200,.3)`) |
| hover pair | `linear-gradient(180deg, #427A59, #33684D)` — one step **deeper**, the house precedent ("a distinct step, not just opacity") | **5.05:1** / **6.51:1** |
| active | the pair dips to hover, the shadow flattens to `0 1px 2px`, `opacity .9` stays | — |

Saturation drops 51% → **30-32%** (both stops hold the house emerald
hue family, 145-147°) — the mild read the owner asked for; the current
flat `#287C4D`'s 5.15:1 becomes 4.55-5.73:1 across the pair, still
clear of 4.5:1 at both stops.

**Scope — every `.btn.primary` surface, both windows, one class-level
change:** toolbar "New download", the empty-state hero, the composer's
"Download", the inspector footer's Resume/Retry/Open, Settings "Save",
`ext-open`, `sd-postpone`, and the per-download window's "Start
download" (download.css's `.d-foot .btn.primary` override rewritten to
inherit — its old `box-shadow: 0 1px 2px …` line goes). `.btn.danger`
and the neutral/ghost families stay flat (not in the directive); the
`kbd` inside `add-start` keeps its translucent treatment on the new
surface.

**Tokens:** `--primary-bg` becomes the pair's mid (~`#407A59`), or the
gradient goes straight on `.btn.primary` and the tokens shrink to the
hover pair — implementer's choice, recorded either way; the pair serves
**both themes** (the current `--primary-bg` is already theme-identical;
on the dark card #303030 the component boundary rides the edge ring +
shadow, ~2.9:1 against the mid).

**The retired principles, recorded honestly:** styles.css's header
clause "No gradients" and §6's "never a gradient, texture or glow" gain
the owner-directed exception for the primary CTA family alone; the
`#empty-add` comment block's "the flat kit green, the one soft 0 1px 2px
shadow, no texture" clause rewrites. DECISIONS #76 records the
supersession; nothing else in the app gains a gradient.

## 6. Tests (Session 10)

- **cargo:** unchanged count **165/0/11** — the no-Rust-change
  regression guard (nothing outside `app/ui` may differ).
- **npm build** green; **npm check**: every source-contract pin that
  touches the row markup, `.rpct`, `.btn.primary` or `dlg-ext` updates
  honestly (the §18-family pattern — a flipped pin is explained in its
  group, never silently). New pins, each with its group:
  - the `ext-x` button exists in `dlg-ext`, is wired to `close()`, and
    the guide's other exits (Esc, Done, connect auto-close) are intact;
  - the `%` markup: `nameLine` no longer carries it; the row renders it
    as its own right-hand block with the digit/sign split and the
    per-status classes; never on completed/indeterminate/unknown-size
    rows;
  - the row bar: the striped `repeating-linear-gradient` values, the
    `lpb-stripes` crawl + its reduced-motion park, the 8px/pill
    geometry, and the `.ins-bar` exclusion (the inspector's bar must
    still carry the 3.1 flat treatment);
  - `.btn.primary`: the gradient stops, the edge ring, the shadow, and
    the hover pair present in styles.css (and download.css's
    `.d-foot` override no longer carrying its own flat shadow).
- **Extension harness:** exit 0, untouched.

## 7. QA (qa/session-10-polish/)

Mock-backed captures, light + dark (the operational notes stand:
agent-browser wants absolute screenshot paths; the mock auto-starts its
work items — queued/striped-state evidence wants the `?queue=` knobs;
dark captures set `window.setTheme('dark')` AFTER the reload):

1. the four row states with the striped bar and the big % — downloading
   (crawl live), paused (amber, static), queued, failed — plus one
   indeterminate row (band, no % anywhere);
2. the hover capture: the action pill revealed over a bar row with the
   % fully readable — the no-occlusion pin;
3. the CTA surfaces at rest and hover — toolbar, empty-state hero,
   composer, inspector footer, Settings Save, `ext-open`, and the
   per-download window's Start download (its own window captured);
4. the extension guide open with the X visible, then closed by X, by
   Esc, and by Done;
5. one narrow-mode (≤920px) capture — the compact geometry holds.

PIL-verified non-blank; light/dark pairs materially different; a DOM
computed-evidence JSON (the §10 pattern): the gradient stops, ring and
shadow of `.btn.primary`; the % computed font size (digits vs sign) and
its state colour; the bar's computed height/radius/background-image; a
VLM round against a written checklist (two rounds if round 1 finds
majors) — every claim answered with model/source/geometry evidence,
the house rule.

## 8. Records + definition of done

`CHANGELOG.md` `[Unreleased]` filled with the four user-facing entries
(the guide's close button, the striped row bar, the big %, the softer
CTA); `DECISIONS.md` **#77** (the session's record — #76 is this spec's
authoring record); `PROGRESS.md` "Session 10"; `TEST-RESULTS.md`
(before/after battery with the cargo guard stated); `VLM-RESULTS.md`;
`NEXT-SESSION.md` rewritten. Committed to `main` and pushed. No
release, no version bump — the owner's next "release it" cuts it per
the UX-REFRESH §7 lane, and only whatever `[Unreleased]` holds then
(the Session 7 empty-cut precedent applies).

**Done means:** every change above shipped with its pins and captures;
the owner's four findings each demonstrably fixed in the live mock; the
battery green before and after with the counts stated; no identifier,
no engine file, no extension file touched.
