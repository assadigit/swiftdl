# Mandatory VLM Visual Review Prompt

You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. The primary reference is `01-Visual-Concepts/Reference/APPROVED-POPULATED-LIGHT.png`. Supporting theme/component references are in `01-Visual-Concepts/Reference/` and `01-Visual-Concepts/Dark/`. Read `03-Specification/DECISIONS.md` and `MASTER-SPEC.md` before scoring.

Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) exactly eight equal square actions in the correct order; (2) icon-above-label hierarchy, optical icon weight and custom artwork; (3) New Download as the sole filled emerald toolbar button; (4) subtle neutral button surfaces, restrained borders/shadows and consistent dimensions; (5) Clear List separate and quieter; (6) title + four-state activity indicator; (7) After Downloads Off neutral/no colored dot, Shutdown red, Standby orange; (8) popover placement, selected checkmark and legibility; (9) file-type icon distinction, especially MP3/music, video, archive, document and image; (10) both themes independently tuned; (11) toolbar horizontal scrolling without clipped labels; (12) no unintended regressions to sidebar, Network card, download list or empty state.

Return: a 0–10 fidelity score per category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible.
