# Session 14 QA — the six-part toolbar-and-row pass (2026-12-23)

The surviving evidence of Session 14's implementation-time visual
verification (the session predates this records commit; the full
capture set was not preserved across the sandbox recycle — recorded
honestly):

- `swiftdl_running_state.png` (1107x689, PIL-verified non-blank) — the
  mock preview in the running state: the breathing green dot
  (`q-breathe`), the bordered queue commands + the Clear list command
  at the row's right edge, the % + "(5m 25s remaining)" unit at the
  row's right edge, the weight under the name, the counts with no
  zero-waiting segment.
- `swiftdl_idle_state.png` (1107x689, PIL-verified non-blank) — the
  same preview idle: the grey "Z zz" sleeping glyph, the disabled
  Clear list button.

Both captures were VLM-confirmed at implementation time against the
owner's six annotations (c.png + dd.png), together with the live
Clear-list flow test (dialog copy → confirm → 4 items removed → toast
→ the button re-disabled) and the green battery: tsc + the contract
harnesses (the Session 14 §18g / §23b / updatePct pins), 22 suites
holding at the feat commit `ace4a4d`. The 0.13.4 release cut re-ran
the battery fresh at the cut state (npm check exit 0 with all 26
contract groups, the three node harnesses exit 0, cargo 165/0/11 with
the repositioned fixture green) and proved the shipped installer
carries exactly this UI: 18/18 embedded dist streams byte-present in
the payload binary, the Session-14 literals (Clear list, q-breathe,
q-zzz, the remaining-time template, the also-delete-the-file line)
verified in the streams the codegen embedded — see DECISIONS #83 and
TEST-RESULTS "Session 14 / 14.2".
