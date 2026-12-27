#!/usr/bin/env node
// Toolbar-refinement Session 05 — the mandatory VLM gate runner. Executes
// the pack's VLM-PROMPT-TEMPLATE against the session's real-app captures:
// the armed and neutral resting toolbar (both themes, wide and narrow), the
// shared limiter popover open under the toolbar square, the two reused
// settings alignments, and the unchanged Network card crops. Raw model runs
// saved under docs/toolbar-refinement/qa/vlm/.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-05", p);
const ref = (p) => join(PACK, "Reference", p);
const dark = (p) => join(PACK, "Dark", p);

// The session-scope preamble (the pack's VLM-PROMPT-TEMPLATE core + what is
// expected vs deviant at Session 05), so the model does not invent deviations
// for work the plan schedules later or for reconciliations the pack locks.
const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 05 (Speed Limiter and Scheduler entry points) of a staged implementation; the eight-square toolbar, its geometry, the icon artwork and the four-state activity indicator landed and passed their gates in Sessions 02-04. This session's scope: the Speed Limiter and Scheduler squares now (a) keep opening the EXISTING surfaces — the same speed-limit menu the Network card chip opens, and the existing Settings→Queue schedule controls; (b) carry the live state in their tooltip/accessible name ("Speed limiter — ≤ 5.00 MB/s" / "no limit"; "Scheduler — daily window 22:00–06:00" / "starts at 22:00" / "no schedule set"); and (c) show a COMPACT selected-state when active — the pack's own sanctioned treatment ("Display the active limit in tooltip or compact selected-state treatment without making the square button wider"): the neutral hairline ring tints to the app's active-constraint AMBER on the Speed Limiter (the same amber the Network card's own "≤ 5.00 MB/s" chip treatment uses) and to the muted waiting SLATE on the Scheduler (the same family a closed schedule paints the queue's Waiting state), with the label following — same ring geometry, same surface, same artwork, same 90×90 box; the square never widens. Expected at this stage, NOT deviations: (a) the After Downloads button shows only its neutral Off artwork — its popover and colored variants are Session 06; (b) Open Folder is present but disabled — its command arrives in Session 07; (c) the concept image paints Speed Limiter and Scheduler as plain neutral squares — that is the UNLIMITED/UNSCHEDULED resting state, which the implementation preserves exactly (verify against the neutral captures); the tinted ring appears only in the armed captures; (d) the concept's sample filenames, sizes and speeds are illustrative; the captures show the app's established mock QA fixtures; (e) the toolbar's Speed Limiter menu (popover) and the Settings dialog are the app's OWN existing surfaces reused, not new designs. Judge what is visible against the references.`;

const TEMPLATE = `The primary reference is the first attached concept image (APPROVED-POPULATED-LIGHT.png) unless a run says otherwise. Supporting theme/component references are attached as further images where noted. Decisions and master spec summary: the header row = page title + the compact four-state activity indicator (Idle / Downloading / Paused / Waiting) + search + window controls; the toolbar = exactly eight equal square actions in the locked order — New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder — 88-92 CSS px square, radius 9-11, icon 28-34 px above a 12-13 px label, New Download the only filled emerald, others neutral subtle surfaces; Clear List separate and quieter at the far end; the strip scrolls horizontally at constrained widths with labels intact. Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) the eight square actions in the locked order with icon-above-label hierarchy and readable labels — especially the SCHEDULER and SPEED LIMITER labels; (2) New Download as the sole filled emerald toolbar button; (3) the compact selected-state treatment (when shown): a subtly tinted hairline ring + label tint on the Speed Limiter / Scheduler squares only — neutral surface kept, no width change, no background fill; (4) the shared speed-limit popover (when shown): anchored to the toolbar square's left edge just below it, the preset entries + Custom… readable, the active preset checkmarked; (5) the settings dialog (when shown): the existing Speed / Queue panels the entry points reuse; (6) the Network card (when shown): its appearance unchanged from the approved concept — speed number, graph, footer, and the "≤ …/s" limit chip top-right; (7) both themes independently tuned (dark is not a simple inversion); (8) toolbar horizontal scrolling without clipped labels at the narrow width; (9) no unintended regressions to sidebar, download list, rows or empty state.

Return: a 0-10 fidelity score per numbered category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible. Ask of every category: does this faithfully follow the approved concept, or has it drifted into a generic interpretation?`;

const RUNS = [
  ["vlm-s05-light-armed", "Populated light, wide (1600x1000), speed limit active (5.00 MB/s) + daily schedule armed — vs the approved populated light concept: the toolbar's two tinted-on squares (Speed Limiter amber ring, Scheduler slate ring) against the locked neutral composition", [ref("APPROVED-POPULATED-LIGHT.png"), img("01-light-1600x1000-limit-on-sched-armed.png")]],
  ["vlm-s05-dark-armed", "Populated dark, wide (1600x1000), the same armed state — vs the dark component board (structure vs the approved concept): dark's own tuning of the two on-state rings", [dark("02-dark-theme-component-board.png"), img("02-dark-1600x1000-limit-on-sched-armed.png")]],
  ["vlm-s05-neutral-resting", "The UNLIMITED/UNSCHEDULED resting state — light + dark (1600x1000) vs the approved concept: Scheduler and Speed Limiter must read as the concept's plain neutral squares (this is the state the concept actually shows)", [ref("APPROVED-POPULATED-LIGHT.png"), img("03-light-1600x1000-neutral.png"), img("04-dark-1600x1000-neutral.png")]],
  ["vlm-s05-menu", "The shared speed-limit popover open under the toolbar square, light + dark — alignment (anchored at the square's left edge, just below), entry legibility, the active preset's checkmark, neutral surface elsewhere", [img("09-limiter-menu-light-1600.png"), img("10-limiter-menu-dark-1600.png")]],
  ["vlm-s05-dialogs", "The two reused settings alignments: the Queue tab opened from the Scheduler square, and the Speed tab opened from the menu's Custom… — the existing panels, not new designs", [img("11-settings-queue-via-scheduler-light-1600.png"), img("12-settings-speed-via-custom-light-1600.png")]],
  ["vlm-s05-netcard", "The Network card crops, light + dark, with the synchronized '≤ 5.00 MB/s' chip — the card's appearance must be unchanged from the approved concept (number, graph, footer) with only the chip stating the active cap", [ref("APPROVED-POPULATED-LIGHT.png"), img("15-net-card-light.png"), img("16-net-card-dark.png")]],
  ["vlm-s05-narrow", "Populated light, narrow (1100x850), the armed state — horizontal scroll intact, labels unclipped, the two tinted squares and Clear List reachable", [img("05-light-1100x850-limit-on-sched-armed.png")]],
];

for (const [name, question, images] of RUNS) {
  const prompt = `${SCOPE}\n\nRUN: ${question}\n\n${TEMPLATE}`;
  const out = join(QA, "vlm", `${name}.json`);
  const args = ["vision", "-p", prompt, ...images.flatMap((i) => ["-i", i]), "-o", out];
  console.log(`running ${name} (${images.length} image(s))…`);
  execFileSync("z-ai", args, { stdio: ["ignore", "inherit", "inherit"] });
  const raw = JSON.parse(readFileSync(out, "utf8"));
  const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? JSON.stringify(raw).slice(0, 400);
  console.log(`--- ${name} verdict (first 1800 chars) ---\n${String(text).slice(0, 1800)}\n`);
}
console.log("all VLM runs complete; raw JSON under docs/toolbar-refinement/qa/vlm/");
