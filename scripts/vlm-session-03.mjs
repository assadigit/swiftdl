#!/usr/bin/env node
// Toolbar-refinement Session 03 — the mandatory VLM gate runner.
// Executes the pack's VLM-PROMPT-TEMPLATE against the session's real-app
// captures (wide+narrow × light+dark + toolbar crops + focus evidence),
// saving each raw model run under docs/toolbar-refinement/qa/vlm/.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-03", p);
const ref = (p) => join(PACK, "Reference", p);
const dark = (p) => join(PACK, "Dark", p);

// The pack's VLM-PROMPT-TEMPLATE (verbatim) + the session-scope preamble
// (what is expected vs deviant at Session 03, so the model does not invent
// deviations for work the plan schedules later).
const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 03 (eight-button toolbar foundation) of a staged implementation: the toolbar GEOMETRY and LAYOUT are in scope now. Expected at this stage, NOT deviations: (a) the activity chip beside the title still renders the app's existing aggregate status words/counts — the locked four-state selector (Idle/Downloading/Paused/Waiting) lands in the next session inside this same slot; (b) the After Downloads button shows only its neutral Off artwork — its popover, shutdown-red and standby-amber variants are Session 06; (c) Open Folder is present but visually disabled — its native command arrives in Session 07; (d) Scheduler and Speed Limiter open the app's existing controls rather than dedicated popovers. Judge what is visible against the references.`;

const TEMPLATE = `The primary reference is the first attached concept image (APPROVED-POPULATED-LIGHT.png). Supporting theme/component references are attached as further images where noted. Decisions and master spec summary: exactly eight equal square toolbar actions in this order — New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder — 88-92 CSS px square, radius 9-11, icon 28-34 px above a 12-13 px label, grouped by spacing (New Download | queue controls | utilities); New Download is the only filled emerald button, all others neutral subtle surfaces; Clear List separate, quieter, at the far end; header row = page title + compact activity status + search + window controls; the toolbar scrolls horizontally at constrained widths with labels intact; tooltips/keyboard focus/disabled states exist. Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) exactly eight equal square actions in the correct order; (2) icon-above-label hierarchy, optical icon weight and custom artwork; (3) New Download as the sole filled emerald toolbar button; (4) subtle neutral button surfaces, restrained borders/shadows and consistent dimensions; (5) Clear List separate and quieter; (6) title + compact activity indicator placement beside the title; (7) After Downloads Off neutral/no colored dot; (8) grouping/spacing between New Download, the queue controls and the utilities; (9) squareness, icon-label alignment, surface and shadow treatment (this session's VLM focus); (10) both themes independently tuned; (11) toolbar horizontal scrolling without clipped labels at the narrow width; (12) no unintended regressions to sidebar, Network card, download list or empty state.

Return: a 0-10 fidelity score per numbered category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible. Ask of every category: does this faithfully follow the approved concept, or has it drifted into a generic interpretation?`;

const RUNS = [
  ["vlm-s03-light-full", "Populated light, wide (1600x1000) vs the approved populated light concept", [ref("APPROVED-POPULATED-LIGHT.png"), img("01-light-1600x1000-populated.png")]],
  ["vlm-s03-dark-full", "Populated dark, wide (1600x1000) vs the dark component board (structure vs the approved concept)", [dark("02-dark-theme-component-board.png"), img("02-dark-1600x1000-populated.png")]],
  ["vlm-s03-crop-light", "Toolbar region crop, light (real UI size) vs the approved concept's toolbar", [ref("APPROVED-POPULATED-LIGHT.png"), img("09-toolbar-crop-light-1600.png")]],
  ["vlm-s03-crop-dark", "Toolbar region crop, dark (real UI size) vs the dark board", [dark("02-dark-theme-component-board.png"), img("10-toolbar-crop-dark-1600.png")]],
  ["vlm-s03-narrow-light", "Populated light, narrow (1100x850) — horizontal scroll, labels intact, Clear List reachable", [img("05-light-1100x850-populated.png")]],
  ["vlm-s03-focus", "Toolbar crop with keyboard focus on Scheduler — focus-ring visibility and state ladder", [img("11-focus-ring-light-1600.png")]],
];

for (const [name, question, images] of RUNS) {
  const prompt = `${SCOPE}\n\nRUN: ${question}\n\n${TEMPLATE}`;
  const out = join(QA, "vlm", `${name}.json`);
  const args = ["vision", "-p", prompt, ...images.flatMap((i) => ["-i", i]), "-o", out];
  console.log(`running ${name} (${images.length} image(s))…`);
  execFileSync("z-ai", args, { stdio: ["ignore", "inherit", "inherit"] });
  const raw = JSON.parse(readFileSync(out, "utf8"));
  const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? JSON.stringify(raw).slice(0, 400);
  console.log(`--- ${name} verdict (first 1600 chars) ---\n${String(text).slice(0, 1600)}\n`);
}
console.log("all VLM runs complete; raw JSON under docs/toolbar-refinement/qa/vlm/");
