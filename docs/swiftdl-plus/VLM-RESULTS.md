# SwiftDL+ — VLM Results

Vision-model review record per the kit's `VLM-VERIFICATION-PROTOCOL.md`.
VLM tool: `z-ai vision` CLI. Captures: headless Chromium via
agent-browser against the Vite dev server with the mock backend, viewport
1120×700. Findings table uses the required format (ID / Severity /
Screen-region / Observed mismatch / Required correction / Rechecked).

## Session 0.1 — Baseline & reference review (2026-12-11)

### References reviewed (kit `references/`)

| Reference | Method | Key facts extracted |
|---|---|---|
| `swiftdl-plus-icon-selected-concept.png` | VLM description | Dark squircle tile; four white rounded vertical strokes (middle two longest); white downward chevron; emerald/mint horizontal speed trails entering from the LEFT flowing toward the symbol; green rim glow on the left edge. Consistent with the kit's written icon rules (chevron down, trails left→right, no play arrow, no vertical trails). |
| `dashboard-light-dark-approved-direction.png` | VLM description | Two windows (light + dark): sidebar with All/In-progress/Completed + category list + network sparkline widget; rows = icon tile, bold filename, metadata line ("768 MB of 1.5 GB • 2.4 MB/s • 01:48 remaining"), large green % for active, check for completed, circular action buttons; green progress bar spanning full card width; group headers bold with lighter counts; active rows in cards, completed as quiet divided rows. (Visual direction only — written spec overrides incidental mockup text.) |
| `full-ui-concept-board.png` | VLM description | Same dashboard layout; New Download dialog shows file identity + Category + Save to with "Show address" disclosure + collapsed Advanced (Mirrors, SHA-256); detail page masks address behind eye-toggle; state cards: downloading green / paused orange / failed red / completed static green. Confirms the kit's detail-page address-disclosure requirement direction. |
| `swiftdl-original-icon-reference.webp` | Read (not VLM — file inspection) | Original dark tile + four white strokes + downward chevron, matching the live `app/icon.svg` in the repo. |

### Baseline screenshots reviewed

Reviewed with the protocol's review prompt (hierarchy/spacing/progress
width/state colors focus). All eight baseline captures
(`qa/baseline/main-light.png`, `main-dark.png`, `composer-light.png`,
`composer-dark.png`, `settings-general-light.png`,
`settings-general-dark.png`, `palette-light.png`,
`context-menu-dark.png`) inspected.

| ID | Severity | Screen/region | Observed mismatch vs approved direction | Required correction | Rechecked |
|---|---|---|---|---|---|
| B-1 | Major | Main dashboard rows (both themes) | Progress bars are narrow (~100 px) inside the right metadata column, not a wide dominant element spanning the row; no animated sheen; mini-bar only | Phase 3.1: wide progress bar spanning content width with restrained continuous animation (this is the expected pre-change state — baseline gap, not a regression) | Pending Phase 3 |
| B-2 | Minor | Main dashboard rows | Category shown as color-dot pill (right side) on completed rows; icon tile smaller than the reference's large format tile | Phase 2.2/5.1: larger file-identity icon tile; category icon family across rows | Pending Phase 2/5 |
| B-3 | Minor | Row actions | Actions only via selection/inspector/context menu — no hover-revealed inline row actions | Phase 2.2: hover/focus-revealed actions with keyboard access | Pending Phase 2 |
| B-4 | Minor | Composer dialog (main window) | Chips layout shows size/category/folder; mirrors/SHA-256 inputs absent from this surface (they exist only in the per-download confirm window) | Phase 4.1: verify parity needs; add Mirrors/SHA-256 inputs here under an Advanced disclosure if the contract applies to this surface too | Pending Phase 4 |
| B-5 | Polish | Settings → General | "Notify when a download finishes" is a single toggle; kit requires two independent toggles (Desktop notifications / Notification sounds) | Phase 8.1: replace with the two-toggle Notifications section | Pending Phase 8 |
| B-6 | Info | Dark theme palette | Current graphite #242424/#282828/#303030/#383838 vs kit target #212121/#262626/#2B2B2B/#303030 — one step brighter, text #EEEEEA vs #ECECEC | Phase 1.1: align dark tokens to kit values (light theme already matches kit exactly) | Pending Phase 1 |

No Critical findings in the baseline (it is the pre-change state; the
gaps above are precisely the approved-direction deltas the plan addresses).

### Notes

- VLM cannot prove behavior — all B-items are paired with the functional
  plan; screenshots are evidence of current state only.
- Icon-asset-specific validation (B-2 final form, tray/taskbar sizes)
  waits for `SWIFTDL-PLUS-BRANDING-ASSETS-v1.zip` (asset pending).
