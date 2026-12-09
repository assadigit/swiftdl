# SwiftDL file-type gate — session log

Appended at every checkpoint (format per docs/plan-filetype-gate.md).

## 2026-12-09 — Session 0 (spec/plan authoring) — docs committed
- Done: investigation confirmed no format gate exists on any interception path
  (extension `shouldTake`/`fileResponse`, native host `refused`, RPC
  `hand_over`, manager `incoming`, settings, popup). Wrote
  `docs/spec-filetype-gate.md` (approved for implementation),
  `docs/plan-filetype-gate.md` (4 sessions × checkpoints),
  `docs/session-prompt.md` (kickoff prompt).
- Tests: `npm run check` green at baseline `cf2d67d` (v0.6.5).
- Decisions: five groups (Videos, Documents, Compressed, Pictures, Others);
  Music folded into Videos; app = editor of record, extension store = cache,
  push piggybacks on ping/handoff replies; popup writes through; torrents and
  explicit-intent flows exempt; `main.ts:776` hardcoded clipboard regex to be
  replaced by classify().
- Next: Session 1, checkpoint 1.1 — `extension/filetypes.js` module +
  `extension/tests/filetypes-fixture.json` with classification rows T1–T12.
