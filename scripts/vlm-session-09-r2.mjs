#!/usr/bin/env node
// Toolbar-refinement Session 09 — the VLM gate, round 2: the evidence runs
// re-split after the dropped-image runner artifact (the first power run
// attached 6 images and the model received only 2 — the Session 03
// precedent). Every run now carries at most 3 images, the proven s08
// pattern. Raw JSON under qa/vlm/ as vlm-s09-*-r2*.json.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-09", p);
const ref = (p) => join(PACK, "Reference", p);

const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the final implementation branch. This is Session 09 — the FINAL ACCEPTANCE review of the whole staged implementation (Sessions 02-08 each passed their own gates). No UI change happened since the last accepted gate; this review confirms the assembled whole faithfully follows the approved concept and nothing regressed. The toolbar: exactly eight equal square actions in the locked order — New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder — 90 CSS px square, radius 10, a 32 px icon above a 12-13 px label, New Download the only filled emerald, the others subtle neutral surfaces. Expected, NOT deviations: (a) the captures show the app's established mock QA fixtures with the "Preview · simulated downloads" watermark; (b) the armed compact selected-states are hairline ring tints + label color ONLY — the surface stays neutral, never a fill; (c) the pack's own canonical artwork is locked (never redrawn); (d) Off/Do nothing renders the After Downloads square neutral/monochrome with no colored dot; Shutdown renders its icon red (the app's destructive token, reference #DC4949), Standby amber (reference #D99032). This is the final gate: flag as Critical/Major anything that betrays the approved concept or the locked power-state rules.`;

const TEMPLATE = `Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) the eight square actions in the locked order with icon-above-label hierarchy and readable labels; (2) New Download as the sole filled emerald toolbar button; (3) subtle neutral button surfaces, restrained borders/shadows, consistent dimensions and spacing; (4) Clear List separate and quieter; (5) the title + four-state activity indicator reading; (6) both themes INDEPENDENTLY tuned; (7) the armed compact selected-state treatment — hairline ring tint + label color only, surface neutral, never a fill; (8) the state ladder — hover restrained, disabled clearly-inert-but-present with readable labels; (9) no unintended regressions to sidebar, download list, rows, Network card or empty state; (10) no layout overflow or misalignment anywhere in the frame.

Return: a 0-10 fidelity score per numbered category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible. Ask of every category: does this faithfully follow the approved concept, or has it drifted into a generic interpretation?`;

const RUNS = [
  ["vlm-s09-power-r2", "The After Downloads power states, LIGHT theme — after-shutdown-light-1600.png and after-standby-light-1600.png vs the power board: judge the locked power rules — Shutdown renders the square's icon RED (the destructive token, reference #DC4949), Standby renders it AMBER (reference #D99032), the button SURFACE stays neutral in both states (never a tinted fill), the ring a hairline only. These states were implemented and gated in Session 06; this is the final confirmation", [ref("LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png"), img("after-shutdown-light-1600.png"), img("after-standby-light-1600.png")]],
  ["vlm-s09-power-r2b", "The After Downloads power states, DARK theme — after-shutdown-dark-1600.png and after-standby-dark-1600.png vs the power board: the same locked power rules judged independently on the graphite surface — red Shutdown icon, amber Standby icon, neutral surface, hairline rings, dark's own tuning", [ref("LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png"), img("after-shutdown-dark-1600.png"), img("after-standby-dark-1600.png")]],
  ["vlm-s09-power-r2c", "The After Downloads popover, both themes — popover-shutdown-light-1600.png and popover-shutdown-dark-1600.png vs the power board: judge the popover's placement (anchored under the square), its three options in the locked order (Do nothing; Shut down computer; Standby), the pack's own artwork rows, and the selected CHECKMARK on Shut down computer; legibility in both themes", [ref("LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png"), img("popover-shutdown-light-1600.png"), img("popover-shutdown-dark-1600.png")]],
  ["vlm-s09-states-r2", "The state ladder, both themes — state-ladder-light-1600.png and state-ladder-dark-1600.png (each: the hovered Scheduler square + the greyed-out disabled queue squares): judge MASTER-SPEC's ladder — 'hover: one small surface/value step brighter; pressed: slightly lower/darker; disabled: neutral with readable contrast and a clear disabled affordance'. Is the disabled reading clearly-inert-but-present (present card, dimmed content, readable labels) in both themes? Is the hover restrained?", [ref("LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png"), img("state-ladder-light-1600.png"), img("state-ladder-dark-1600.png")]],
  ["vlm-s09-states-rings", "The armed compact selected-states, both themes — armed-rings-light-1600.png and armed-rings-dark-1600.png (the limiter armed amber, the scheduler armed slate, the After Downloads shutdown red): judge the locked treatment — a hairline ring tint + label color ONLY, the surface neutral, never a fill, never wider; dark's raised ring margin must read as a state cue without becoming heavy", [ref("LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png"), img("armed-rings-light-1600.png"), img("armed-rings-dark-1600.png")]],
  ["vlm-s09-states-tail", "The focus ring and the wrapped toast — focus-ring-light-820.png (the visible keyboard focus ring on the New Download square at the 820 window minimum) and toast-wrap-light-1600.png / toast-wrap-dark-1600.png (the honest uncreatable-folder error copy rendered in full on the app's toast surface, wrapped over natural lines): judge the high-contrast focus ring's visibility and the full-copy wrap's cleanliness (pill keeps its shape, icon anchored, nothing clipped)", [img("focus-ring-light-820.png"), img("toast-wrap-light-1600.png"), img("toast-wrap-dark-1600.png")]],
];

const only = process.argv[2];
for (const [name, question, images] of RUNS) {
  if (only && !name.includes(only)) continue;
  const prompt = `${SCOPE}\n\nRUN: ${question}\n\n${TEMPLATE}`;
  const out = join(QA, "vlm", `${name}.json`);
  const args = ["vision", "-p", prompt, ...images.flatMap((i) => ["-i", i]), "-o", out];
  console.log(`running ${name} (${images.length} image(s))…`);
  execFileSync("z-ai", args, { stdio: ["ignore", "inherit", "inherit"] });
  const raw = JSON.parse(readFileSync(out, "utf8"));
  const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? JSON.stringify(raw).slice(0, 400);
  console.log(`--- ${name} verdict (first 2000 chars) ---\n${String(text).slice(0, 2000)}\n`);
}
