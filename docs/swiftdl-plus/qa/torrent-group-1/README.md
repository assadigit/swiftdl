# qa/torrent-group-1 — the torrent group manager + Clear list QA lane

## Computed evidence (the mock's tier-exclusive semantics, live in-page)

URL `http://127.0.0.1:5179/?torrent=group` (after the fixture-knob
inversion fix — see the session record):

- `get_state` on boot: `{"files":10,"wanted":8,"cap":3,"prio":[0,0,1,0,0,0,0,0,0,2],"order":[2,0,3,7,1,6,9,5],"selected":[2],"progMoving":1}` — the High file (E01, index 2) is the WHOLE window (tier-exclusivity), and it is the only file advancing.
- ~2.5 min later (E01 drained at the stepper's ~2.4 MB/s over 350 MB):
  `{"sel":[2,0,3,7],"pct":[41,0,100,41,0,0,0,41,0,0]}` — the High file pinned done at 100%, the window widened to the first three Normal files in drag order (indexes 0, 3, 7), all three advancing at 41% together, the rest standing still. **The tier-exclusive advance, visibly file by file.**
- The `?torrent=plain` knob boots the inert all-Normal shape (`cap:null`, all 8 wanted selected at once) — the v0.13.9 behavior proof the mock carries.
- Clear list: the no-confirm branch calls `remove` with the completed ids, `deleteFiles:false`, no dialog (the contract test pins the branch); with the toggle on, `dlg-delete` shows and Cancel keeps everything (pinned by `tools/test_torrent_modal.cjs` §14 asserts).

## Captures (PIL-verified non-blank, 1120×700 + one 375×700)

| File | Content |
|---|---|
| `light-row.png` | The group row: the stack badge on the tile corner, "8 of 10 files" in the meta line (light theme) |
| `light-modal.png` | The dlg-torrent files modal open from the row click: header + chips + cap select + the 8 wanted file rows with tiers (light — the 2 not chosen at add never appear, §4) |
| `dark-modal.png` | The same modal in dark |
| `light-settings.png` | Settings → General with the "Confirm clearing completed" toggle beside "Confirm browser downloads" |
| `narrow-modal.png` | The modal at 375px — the responsive collapse (size/bar/speed columns hide) |

## The round-2 capture find, fixed honestly

The original modal captures (light/dark/narrow) were taken WITHOUT the
modal open — the capture script's synthetic `.click()` fires a `click`
event, but the row handler listens for `mousedown` (a plain click's
first half), so the dialog never opened and the captures showed the
bare page. The round-2 VLM pass caught it ("no modal is present"),
the pixel measurement confirmed it (no floating panel, no scrim), and
the captures were retaken by dispatching the real `mousedown` event
with `dialog[open]` verified live (`open:true`, `tf-row`s rendered)
before each shot. The row capture was retaken the same way for
uniformity; light-settings.png was verified correct as-is.

## Verdict

PASS on the §12 checklist items the mock can prove (1 badge, 2 open
paths, 3 the 10-file list with 2 not-chosen hidden, 4 drag + Alt+arrow
writes through set_torrent_files, 5 tier selects, 6 cap 3 narrowing the
window, 7 the visible tier-by-tier advance, 10 real numbers only — the
per-file progress from the stepper, the speed an estimate with its
title; 11 the Clear-list no-confirm path). The pause/resume survival
(item 8) is a Rust-side reality the mock cannot render — pinned by the
persistence design (the Item fields under the lock + serde round-trip
test) and left to the live-app QA the lane's owner session would run.
