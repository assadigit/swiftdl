#!/usr/bin/env node
// Toolbar-refinement Session 07 — the mandatory VLM gate runner. Executes
// the pack's VLM-PROMPT-TEMPLATE against the session's real-app captures:
// the toolbar's end alignment (the eighth Open Folder square + divider +
// the quiet Clear List chip), Clear List separation, horizontal scroll
// reachability at the narrow width, no awkward dead space, and the
// fallback/error surfaces (the honest error toast, the guarded unset
// state, the focus ring, the confirm dialog). Raw model runs saved under
// docs/toolbar-refinement/qa/vlm/.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-07", p);
const ref = (p) => join(PACK, "Reference", p);
const dark = (p) => join(PACK, "Dark", p);

// The session-scope preamble (the pack's VLM-PROMPT-TEMPLATE core + what is
// expected vs deviant at Session 07), so the model does not invent
// deviations for work the plan schedules later or for locked reconciliations.
const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 07 (Open Folder and Clear List placement) of a staged implementation; the eight-square toolbar, its geometry, the icon artwork, the four-state indicator, the limiter/scheduler entry states and the After Downloads popover landed and passed their gates in Sessions 02-06. This session's scope: the EIGHTH square (Open Folder) is now wired and ENABLED — its own safe backend command opens the CONFIGURED default download directory (the project's single backend addition) — and the secondary Clear List placement is finalized. What to judge THIS session: (a) the toolbar's END alignment — the Open Folder square completes the eight-square set in the locked order (New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder), same 90px square geometry, same neutral surface, the pack's open-folder artwork above its label; (b) Clear List SEPARATION — a thin divider, then the small quiet Clear List chip OUTSIDE the scrolling strip at the toolbar's far end (a low muted chip on the elevated surface, never a ninth square, per the locked DECISIONS "Clear List stays separate as a quieter, secondary action at the far end of the toolbar"); (c) horizontal scroll reachability at the narrow width — the strip scrolls with labels intact and the Open Folder square fully reachable, Clear List stays pinned visible; (d) no awkward dead space — the row's right end should read intentional (Clear List hugging the right edge), the stretch between the last square and the divider being the concept's own Clear-List-at-the-far-end reading; (e) the fallback/error surfaces are the app's own honest patterns: the uncreatable-folder error rides the app's standard error toast, the guarded no-folder-set state keeps the neutral tooltip, keyboard focus shows the app's high-contrast focus ring, and the Clear List confirm dialog is the app's own pre-existing dialog surface. Expected at this stage, NOT deviations: (a) the concept image's sample filenames, sizes and speeds are illustrative — the captures show the app's established mock QA fixtures with the "Preview · simulated downloads" watermark; (b) the approved concept shows a populated toolbar where Open Folder reads as an active square — an honestly DISABLED Open Folder (the previous sessions' interim state) would now be a deviation; (c) the OS file manager itself cannot appear in a browser preview capture — judge the button, tooltip and toast surfaces, not a file-manager window; (d) the strip's edge fade (can-l/can-r) is the established scroll affordance; (e) Sessions 08-09 will do the full visual-refinement and accessibility pass — do not fault minor contrast or spacing residuals already documented in earlier sessions' VLM reports. Judge what is visible against the references.`;

const TEMPLATE = `The primary reference is the first attached concept image (APPROVED-POPULATED-LIGHT.png) unless a run says otherwise. Supporting theme/component references are attached as further images where noted. Decisions and master spec summary: the header row = page title + the compact four-state activity indicator + search + window controls; the toolbar = exactly eight equal square actions in the locked order — New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder — 90 CSS px square, radius 10, a 30 px icon above a 12-13 px label, New Download the only filled emerald, others neutral subtle surfaces; Clear List separate and quieter at the far end; the strip scrolls horizontally at constrained widths with labels intact. Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) the eight square actions in the locked order with icon-above-label hierarchy and readable labels — especially the OPEN FOLDER label and artwork; (2) New Download as the sole filled emerald toolbar button; (3) Open Folder as a normal enabled square completing the set — same dimensions, same surface, no state marks; (4) Clear List separation: the thin divider, the quiet low chip outside the square set, hugging the toolbar's right end; (5) both themes independently tuned (dark is not a simple inversion); (6) toolbar horizontal scrolling without clipped labels at the narrow width, the Open Folder square reachable, Clear List visible at every width; (7) the toolbar end reads intentional — no awkward dead space, no misalignment between the last square, the divider and Clear List; (8) the error/fallback surfaces (when shown): the app's own toast/dialog/focus patterns; (9) no unintended regressions to sidebar, download list, rows, Network card or empty state.

Return: a 0-10 fidelity score per numbered category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible. Ask of every category: does this faithfully follow the approved concept, or has it drifted into a generic interpretation?`;

const RUNS = [
  ["vlm-s07-light-end", "The light-theme toolbar end — the full populated toolbar (01) plus the toolbar-row zoom crop (05) — vs the approved populated light concept and the toolbar/power board: the eighth Open Folder square completes the set (same geometry/surface, the pack artwork, its label), the divider + the quiet Clear List chip sit at the far end, the end alignment is clean with no awkward dead space", [ref("APPROVED-POPULATED-LIGHT.png"), ref("LIGHT-DARK-TOOLBAR-AND-POWER-BOARD.png"), img("01-light-1600x1000-populated.png"), img("05-toolbar-end-crop-light-1600.png")]],
  ["vlm-s07-dark-end", "The dark-theme toolbar end — the full populated toolbar (02) plus the toolbar-row zoom crop (06) — vs the dark component board (structure vs the approved concept): dark's own tuning of the same eighth-square + divider + quiet Clear List reading, no inversion feel", [dark("02-dark-theme-component-board.png"), img("02-dark-1600x1000-populated.png"), img("06-toolbar-end-crop-dark-1600.png")]],
  ["vlm-s07-narrow", "The narrow width (1100 px) — light (03) and dark (04) populated plus the scrolled toolbar-end crop (07): the strip scrolls horizontally with labels intact, the Open Folder square scrolls fully into view and is reachable, Clear List stays pinned visible outside the strip, the edge fade affordance reads", [img("03-light-1100x850-populated.png"), img("04-dark-1100x850-populated.png"), img("07-toolbar-end-crop-light-1100-scrolled.png")]],
  ["vlm-s07-states", "The fallback/error and keyboard surfaces — the honest uncreatable-folder error toast (09), the guarded no-folder-set state (10), the keyboard focus ring on Open Folder (08) and the Clear List confirm dialog (11): the app's own toast/dialog/focus patterns carrying honest copy, no fake OS file-manager window", [img("09-error-toast-gone-light-1600.png"), img("10-unset-neutral-light-1600.png"), img("08-focus-ring-open-folder-light-1600.png"), img("11-clear-confirm-dialog-light-1600.png")]],
  ["vlm-s07-full", "The full light populated capture (01) vs the approved populated light concept: the complete toolbar with all EIGHT squares in the locked order and Clear List at the far end, plus no regressions to the sidebar, download list, rows or Network card — the whole-surface regression sweep", [ref("APPROVED-POPULATED-LIGHT.png"), img("01-light-1600x1000-populated.png")]],
];

for (const [name, question, images] of RUNS) {
  const prompt = `${SCOPE}\n\nRUN: ${question}\n\n${TEMPLATE}`;
  const out = join(QA, "vlm", `${name}.json`);
  const args = ["vision", "-p", prompt, ...images.flatMap((i) => ["-i", i]), "-o", out];
  console.log(`running ${name} (${images.length} image(s))…`);
  execFileSync("z-ai", args, { stdio: ["ignore", "inherit", "inherit"] });
  const raw = JSON.parse(readFileSync(out, "utf8"));
  const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? JSON.stringify(raw).slice(0, 400);
  console.log(`--- ${name} verdict (first 2400 chars) ---\n${String(text).slice(0, 2400)}\n`);
}
console.log("all VLM runs complete; raw JSON under docs/toolbar-refinement/qa/vlm/");
