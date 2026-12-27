# Mandatory VLM Visual Acceptance Checklist

Use the actual running application, not a static concept mockup. Compare against `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png` for the canonical populated layout and the supporting light/dark boards for theme styling and assets.

For every UI/asset-changing session:

- [ ] Capture actual app screenshots in both Light and Dark themes.
- [ ] Capture applicable Idle, Downloading and After Downloads states.
- [ ] Capture at wide (1600×1000) and narrow (1100×850 or nearest supported) viewport.
- [ ] Run a VLM comparison using the provided prompt template.
- [ ] Ask explicitly: “Does this implementation faithfully follow the approved concept, or has it drifted into a simplified/generic interpretation?”
- [ ] Score geometry, button size, icon silhouette, label placement, spacing, color, surface treatment, popover, status, file-type icons, theme parity, clipping and regressions.
- [ ] Fix all Critical and Major deviations and rerun the comparison.
- [ ] Save screenshots and `VLM-REVIEW-SESSION-NN.md` with tool/model, verdict, score, findings and residual issues.
- [ ] If no VLM is available, mark BLOCKED; never fabricate a pass. Save manual review and carry the gate forward.

## Visual fail conditions

- Toolbar buttons are not square or are inconsistently sized.
- The eight actions are reordered, omitted or supplemented with unapproved actions.
- Icons are generic placeholders, emojis or visually unrelated glyphs.
- New Download is not the sole prominent emerald-filled action.
- Clear List is presented as a ninth square action or loses its separation.
- After Downloads Off has any red/orange tint or colored dot; Shutdown is not red; Standby is not orange.
- The Music category or MP3 downloads use a generic document icon.
- The toolbar wraps, clips labels or silently hides actions instead of scrolling.
- Dark mode is a simple inversion with poor contrast or blue/purple cast.
- The download rows, sidebar or Network card are unintentionally redesigned.
