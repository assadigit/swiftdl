# qa/ux-fixes-1 — the Torrent UX Fixes lane, Session A QA (the New download window + the flash fix)

The lane's authority: `TORRENT-UX-FIXES-SPEC.md` §3 (Session A). This
README opens the lane; Sessions B and C append their sections.

## Computed evidence

URLs (vite dev, the mock): `download.html?confirm=1&torrent&slow` (the
5.2 s probe — the counter's elapsed form), `download.html?confirm=1&torrent`
(the 1.2 s probe — the resolve), `/?flash=trace` and
`download.html?id=<n>&flash=trace` (the creation-sequence knob).

### §3.1 The finding-peers motion — proven by computation

Two frames of the spinner's bounding box, 300 ms apart, PIL-diffed
(`spinner-*-1.png` / `spinner-*-2.png`, 54×54 each):

- Normal motion: **pixel-diff 13353** (non-zero — the ring advanced).
- Emulated `prefers-reduced-motion: reduce`: **pixel-diff 13353**
  (non-zero — the exemption holds: the torrent-wait spinner keeps
  spinning, an essential status indicator per WCAG 2.3.3, scoped to
  `.t-wait` alone).

The equal values are deterministic, not suspicious: 300 ms at the .7 s
spin is the same 154° rotation both times, and the scripted sleeps align
the phases. In-page: the computed `animation-name` of the exempted
spinner reads `spin` under the guard, while the button's sweep parks at
`none`/`opacity 0` (its liveness is the counter, which needs no
animation — "Finding peers who share it… 3 s" measured live in both
media states).

### §3.2 The Start button as a loading container

Measured in-page: while probing the button is `disabled`, carries
`.probing`, and its `::after` animation is `indet-travel` (the
indeterminate green sweep — no percentage; the text never leaves "Start
download"). On resolve: `disabled` false, `.probing` gone, the button
focused, solid green. Under the guard: the sweep parks at
`animation: none; opacity: 0`, the button stays disabled.

### §3.3 The magnet details — "what was I trying to download?"

Before any peer is found (measured at ~2.7 s into the probe):
the name input reads **"Blender Open Movies Collection"** (the link's
`dn=`, percent-decoded), the sub-line reads **"Magnet link · dd8255ec ·
2 trackers"** (the `xt=` hash's first 8 chars, the `tr=` count), and the
Selected row reads **"Resolving…"** (muted). After the metadata lands:
the real name replaces the dn, the Selected row reads
**"5 of 5 files · 9.40 GB"**, and the sub-line keeps the link's own
identity (still true after resolve). No dn in a link → the placeholder
"Untitled magnet". One bug found and fixed during the harness run: the
hash slice was off by one (`urn:btih:` is 9 chars — `slice(8)` leaked a
leading colon, `:dd8255e`); fixed to `slice(9)` and re-verified.

### §3.4 The flash fix — the creation-sequence fill-width trace

The `?flash=trace` knob scripts a download's birth: queued with no size
(the response still on the way) → downloading still unknown → the size
lands at 0.19% → climbing to 5.08%. Every step DOM-measured on all
three surfaces, normal motion and reduced:

| Step | Row bar (482 px) | Inspector (279 px) | Window segbar (1000 px) |
|---|---|---|---|
| s0 queued + unknown | **0% — no fill** | **0% — no fill** | **0% — no fill** |
| s1 downloading + unknown | 30.0% (the traveling band, transform advancing) | 30.0% (band) | 30.0% (band) |
| s2 size lands (1 MB/512 MB) | **0.62%** (the 3 px 0% sliver; % column "0%") | **3 px sliver, "0%"** | **0.2%** (the true 0.195%, inline) |
| s3 climbing (26 MB/512 MB) | 5.08% | 5.07% | 5.08% |

Under `prefers-reduced-motion: reduce`: the same four steps with the
s1 band **parked at 30%** (transform identical across samples — motion
stops, the band's own width stays; never the retired 100% park), and
s0/s2/s3 identical to normal motion.

The contract: **the fill never paints wider than real progress.** The
old full-width 35% band (styles.css:672, `width: 100%; opacity: .35`)
painted a 100%-reading fill at s0 — the owner's flash; it is retired
(unknown + not downloading paints nothing; the status text carries the
state). The first known-size paint reads 0% on every surface — the
segbar's 0.2% is the inline true fraction (the flip rebuilds the fill,
so the 30% band never transitions into the first real percent), the
row and inspector show their designed 3 px 0% sliver. The kept
traveling band (downloading + unknown, styles.css:671) is activity, not
progress — and the guard parks it at its own 30%, never the full track.

## Captures (PIL-verified non-blank, 1376 px wide @2×)

| File | Content |
|---|---|
| `magnet-phase.png` | The New download window mid-probe: the dn title, the hash+trackers sub-line, the spinner card with the elapsed counter, "Resolving…", the disabled Start button with the sweep caught mid-travel |
| `magnet-phase-reduced.png` | The same under emulated reduced motion: the sweep parked (a clean solid button), the spinner still exempted and spinning |
| `magnet-resolved.png` | The resolved window: the real name, the All-files + 5-file list, "5 of 5 files · 9.40 GB", the solid green enabled focused Start button |
| `spinner-normal-1/2.png`, `spinner-reduced-1/2.png` | The two-frame pixel-diff pairs (§3.1) |

## VLM round 1 (2026-12-26)

All 17 claims verified PASS across the three captures: the dn title,
the hash+trackers sub-line, the spinner + elapsed counter, "Resolving…",
the sweep visible mid-probe and absent under reduced motion, no
percentage on the button, the resolved list + real Selected text + the
enabled focused green CTA, nothing clipped/crammed, no stray characters.
One observation recorded (not a defect): the probing button reads as
solid green rather than greyed — that is §3.2's design (the button keeps
its green ground so the sweep is visible at full color; it is disabled
in the DOM, verified in-page). The VLM found no defects; the one
implementation bug of the session (the off-by-one hash slice) was found
by the harness's own text assert before the VLM pass and fixed with the
captures retaken.

## Verdict

**PASS** on every Session A contract the mock can prove: the motion
(§3.1, by pixel-diff under both media states), the button (§3.2, by
computed animation + state), the magnet details (§3.3, by text asserts
before and after the resolve), the flash (§3.4, by the DOM-measured
creation-sequence trace on all three surfaces under both media states).
The tools/test_torrent_modal.cjs contract asserts grew 51 → 70 (19 new
Session A asserts). The live-app leg (the real probe over real peers)
rides the owner's next verification, as the lane's standing split
allows.
