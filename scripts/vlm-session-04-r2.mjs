#!/usr/bin/env node
// Toolbar-refinement Session 04 — the VLM gate's round 2. Round 1 returned
// two NEEDS-REVISION verdicts: the light Downloading dot read "desaturated
// sage" against the approved concept (Major — fixed: the indicator now
// reads its own status palette drawn from the pack's design tokens:
// --q-downloading #168C50/#39B978, --q-paused #D99032/#E0A14B,
// --q-waiting #64748B/#94A3B8), and Resume Queue appeared wrong-disabled
// beside a user-paused item (disproven by the locked decision: Resume
// releases only the global hold and must never touch individually paused
// downloads — manual-pause immunity — so with no hold it rests disabled;
// the run-time QA drives pause → resume → start through the real buttons).
// This round re-runs the affected comparisons on the recaptured build,
// with the motion pair as the ring's objective evidence.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-04", p);
const ref = (p) => join(PACK, "Reference", p);

const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 04 (queue controls and the four-state activity indicator), review round 2. Round 1 findings were addressed: (1) the Downloading dot was re-tokened to the pack's own status palette — design-tokens.json success #168C50 (light) / #39B978 (dark), warning #D99032 (light) / #E0A14B (dark) for Paused, and the muted blue-grey slate for Waiting — because measurement of the approved concept's dot found rgb(2,192,93) and the design-system board's status emerald rgb(0,172,54), both far more saturated than the app's old deep green. (2) The "Resume Queue disabled beside a paused item" observation is NOT a deviation and must not be scored as one: the locked spec says Resume Queue releases ONLY the global queue pause and never resumes downloads the user paused individually (manual-pause immunity); the paused row visible in the fixture is an individual user pause with no global hold set, so Resume correctly rests disabled — its enablement is state-driven and covered by automated tests. Judge only what is visible; do not infer enablement logic from appearance against the locked rule. The locked four-state model: EXACTLY four aggregate display states — Downloading: emerald dot with a gentle expanding outer ring, ~2 s cycle, low amplitude, no flashing; Paused: orange/amber static dot; Waiting: muted blue-grey static dot; Idle: muted grey, static (the app's established sleeping "Z zz" glyph). Richer text beside the four-state word (e.g. "Downloading · 2 active · 1 waiting") is sanctioned. Expected, NOT deviations: After Downloads shows only its neutral Off artwork (popover + colored variants are Session 06); Open Folder present-but-disabled (Session 07); the concept's pale-blue selection accents map to the app's warm-mineral tokens by locked decision; mock filenames are the QA fixture.`;

const TEMPLATE = `The primary reference is the first attached concept image (APPROVED-POPULATED-LIGHT.png) unless a run says otherwise. Decisions and master spec summary: the header row = page title + the compact four-state activity indicator (Idle / Downloading / Paused / Waiting) + search + window controls; the toolbar = exactly eight equal square actions in the locked order — New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder — 88-92 CSS px square, radius 9-11, icon 28-34 px above a 12-13 px label, New Download the only filled emerald, others neutral subtle surfaces; Clear List separate and quieter; the strip scrolls horizontally at constrained widths with labels intact. Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) the four-state activity indicator beside the title: correct state vocabulary, dot marks and colors per state, never a fifth mark; (2) the indicator never claims Downloading when nothing is transferring; (3) the status text beside the dot: the four-state word with richer counts, readable and not clipped; (4) the eight equal square actions in the correct order with icon-above-label hierarchy; (5) New Download as the sole filled emerald toolbar button; (6) subtle neutral button surfaces and consistent dimensions; (7) Clear List separate and quieter; (8) both themes independently tuned (dark is not a simple inversion); (9) toolbar horizontal scrolling without clipped labels at the narrow width; (10) no unintended regressions to sidebar, Network card, download list or empty state.

Return: a 0-10 fidelity score per numbered category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible. Ask of every category: does this faithfully follow the approved concept, or has it drifted into a generic interpretation?`;

const RUNS = [
  ["vlm-s04-header-crop-r2", "Header-region crop, light, Downloading (re-tokened status emerald) vs the approved concept's header — judge the dot's color family against the concept's emerald dot; the second attached image is the objective motion pair (two frames of the 2 s ring at 6x zoom) proving the gentle expanding ring", [ref("APPROVED-POPULATED-LIGHT.png"), img("16-header-crop-light-downloading.png"), img("19-ring-motion-pair.png")]],
  ["vlm-s04-variants-r2", "The four-state variants contact sheet (8 labeled header rows, re-captured with the status palette) vs the design-system board — verify each state's dot mark and color against the locked four-state model and the board's status swatches", [ref("LIGHT-DARK-DESIGN-SYSTEM-BOARD.png"), img("18-four-state-contact-sheet.png")]],
  ["vlm-s04-light-full-r2", "Populated light, wide (1600x1000), Downloading state with the re-tokened indicator vs the approved populated light concept (full window)", [ref("APPROVED-POPULATED-LIGHT.png"), img("01-light-1600x1000-downloading.png")]],
];

for (const [name, question, images] of RUNS) {
  const prompt = `${SCOPE}\n\nRUN: ${question}\n\n${TEMPLATE}`;
  const out = join(QA, "vlm", `${name}.json`);
  const args = ["vision", "-p", prompt, ...images.flatMap((i) => ["-i", i]), "-o", out];
  console.log(`running ${name} (${images.length} image(s))…`);
  execFileSync("z-ai", args, { stdio: ["ignore", "inherit", "inherit"] });
  const raw = JSON.parse(readFileSync(out, "utf8"));
  const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? JSON.stringify(raw).slice(0, 400);
  console.log(`--- ${name} verdict (first 1400 chars) ---\n${String(text).slice(0, 1400)}\n`);
}
console.log("round 2 complete; raw JSON under docs/toolbar-refinement/qa/vlm/");
