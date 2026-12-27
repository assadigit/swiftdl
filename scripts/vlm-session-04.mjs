#!/usr/bin/env node
// Toolbar-refinement Session 04 — the mandatory VLM gate runner.
// Executes the pack's VLM-PROMPT-TEMPLATE against the session's real-app
// captures (the four-state variants contact sheet, active/idle × light/dark
// at wide and narrow widths, the header-crop zoom), saving each raw model
// run under docs/toolbar-refinement/qa/vlm/.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-04", p);
const ref = (p) => join(PACK, "Reference", p);
const dark = (p) => join(PACK, "Dark", p);

// The pack's VLM-PROMPT-TEMPLATE (verbatim core) + the session-scope
// preamble: what is expected vs deviant at Session 04, so the model does
// not invent deviations for work the plan schedules later or for
// reconciliations the pack itself locks.
const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 04 (queue controls and the four-state activity indicator) of a staged implementation. The toolbar geometry landed and passed its gate in Session 03; this session's scope is the header's activity indicator beside the page title and the wiring of Start/Pause/Resume behind the existing squares. The locked four-state model (pack DECISIONS.md "Activity indicator"): EXACTLY four aggregate display states — Downloading: emerald dot with a gentle expanding outer ring, ~2-second cycle, low amplitude, no flashing; Paused: orange/amber static dot; Waiting: muted blue-grey/neutral static dot; Idle: muted grey, static. The indicator must reflect actual transfer activity, never merely an unpaused queue; scheduled work paints Waiting, with its "starts at ..." detail carried in the text (no clock glyph, no fifth mark). Expected at this stage, NOT deviations: (a) the indicator's Idle mark is the app's established sleeping grey "Z zz" glyph (the owner's own earlier decision — muted grey and static, which satisfies the pack's Idle reading); (b) the Waiting dot is a muted desaturated slate (the locked "muted blue-grey"), not a bright blue; (c) richer status text beside the four-state word (e.g. "Downloading · 2 active · 1 waiting") is explicitly sanctioned by the pack's technical behavior spec; (d) the After Downloads button shows only its neutral Off artwork — its popover and colored variants are Session 06; (e) Open Folder is present but disabled — its command arrives in Session 07; (f) the concept image paints some selection states in pale blue — the implementation maps those to the app's own warm-mineral tokens by locked decision; (g) mock sample filenames and the mock's sample data are the established QA fixture, not hardcoded product values. Judge what is visible against the references.`;

const TEMPLATE = `The primary reference is the first attached concept image (APPROVED-POPULATED-LIGHT.png) unless a run says otherwise. Supporting theme/component references are attached as further images where noted. Decisions and master spec summary: the header row = page title + the compact four-state activity indicator (Idle / Downloading / Paused / Waiting) + search + window controls; the toolbar = exactly eight equal square actions in the locked order — New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder — 88-92 CSS px square, radius 9-11, icon 28-34 px above a 12-13 px label, New Download the only filled emerald, others neutral subtle surfaces; Clear List separate and quieter at the far end; the strip scrolls horizontally at constrained widths with labels intact. Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) the four-state activity indicator beside the title: correct state vocabulary, dot marks and colors per state (emerald pulse / amber / muted blue-grey / grey), never a fifth mark; (2) the indicator never claims Downloading when nothing is transferring; (3) the status text beside the dot: the four-state word with richer counts, readable and not clipped; (4) the eight equal square actions in the correct order with icon-above-label hierarchy; (5) New Download as the sole filled emerald toolbar button; (6) subtle neutral button surfaces and consistent dimensions; (7) Clear List separate and quieter; (8) both themes independently tuned (dark is not a simple inversion); (9) toolbar horizontal scrolling without clipped labels at the narrow width; (10) no unintended regressions to sidebar, Network card, download list or empty state.

Return: a 0-10 fidelity score per numbered category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible. Ask of every category: does this faithfully follow the approved concept, or has it drifted into a generic interpretation?`;

const RUNS = [
  ["vlm-s04-light-full", "Populated light, wide (1600x1000), Downloading state vs the approved populated light concept", [ref("APPROVED-POPULATED-LIGHT.png"), img("01-light-1600x1000-downloading.png")]],
  ["vlm-s04-dark-full", "Populated dark, wide (1600x1000), Downloading state vs the dark component board (structure vs the approved concept)", [dark("02-dark-theme-component-board.png"), img("02-dark-1600x1000-downloading.png")]],
  ["vlm-s04-variants", "The four-state variants contact sheet (8 labeled header rows: Downloading/Paused/Waiting/Idle × light/dark, captured from the running app) vs the design-system board — verify each state's dot mark and color against the locked four-state model", [ref("LIGHT-DARK-DESIGN-SYSTEM-BOARD.png"), img("18-four-state-contact-sheet.png")]],
  ["vlm-s04-narrow", "Populated light, narrow (1100x850), Downloading — horizontal scroll, labels intact, the indicator beside the title, Clear List reachable", [img("09-light-1100x850-downloading.png")]],
  ["vlm-s04-header-crop", "Header-region crop, light, Downloading (real UI size, 1x) vs the approved concept's header — the title, the pulsing indicator and its text, search and window controls", [ref("APPROVED-POPULATED-LIGHT.png"), img("16-header-crop-light-downloading.png")]],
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
