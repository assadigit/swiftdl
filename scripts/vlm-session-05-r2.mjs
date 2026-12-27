#!/usr/bin/env node
// Toolbar-refinement Session 05 — the VLM gate, round 2: re-runs the four
// runs whose round-1 verdicts were affected — (a) the two real fixes (the
// strengthened slate ring at 60% mix; the preview's honest aggregate cap, so
// the Network number can no longer read above its own "≤" chip), and (b) two
// run-scope clarifications (the dialogs run never contained the popover or
// armed captures by design — those live in the menu/armed runs; the netcard
// run's first image is the CONCEPT, whose own After Downloads popover
// artwork belongs to the concept, not the implementation).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-05", p);
const ref = (p) => join(PACK, "Reference", p);
const dark = (p) => join(PACK, "Dark", p);

const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 05 (Speed Limiter and Scheduler entry points), round 2 of the visual gate. Round 1 drove two real fixes: the Scheduler's armed ring now runs the waiting slate at a 60% mix (round 1's 45% ring was indistinguishable from the neutral ring — the label alone read), and the preview engine's speed model now caps the aggregate honestly (round 1's captures read 5.03–5.26 MB/s against the card's own "≤ 5.00 MB/s" chip; it now reads at or under the cap). The locked context: the eight-square toolbar, geometry, icon artwork and the four-state indicator passed their gates in Sessions 02–04. Session 05's compact selected-state is the pack-sanctioned treatment ("Display the active limit in tooltip or compact selected-state treatment without making the square button wider"): the neutral hairline ring tints to the app's active-constraint AMBER on the Speed Limiter (the same amber family the Network card's "≤ …/s" chip uses) and to the muted waiting SLATE (the locked --q-waiting token, rgb light #64748B / dark #94A3B8 — the family a closed schedule paints the queue's Waiting state) on the Scheduler, with the labels following — same ring geometry, same surface, same artwork, same 90×90 box, NEVER a background fill, never wider. The resting (unlimited/unscheduled) state is exactly the concept's plain neutral square. Expected at this stage, NOT deviations: (a) After Downloads shows only its neutral Off artwork — popover and colored variants are Session 06; (b) Open Folder is present but disabled until Session 07; (c) the concept image itself (when attached) paints its own After Downloads popover, sample filenames and speeds — that artwork belongs to the reference, never to the implementation captures; (d) the two settings dialogs are the app's OWN existing panels the entry points reuse, not new designs. IMPORTANT per-run scope: judge ONLY what the run's captures actually show; other runs of this gate cover the popover, the armed states, the dialogs and the narrow width separately.`;

const TEMPLATE = `The primary reference is the first attached concept image (APPROVED-POPULATED-LIGHT.png) unless a run says otherwise. Supporting theme/component references are attached as further images where noted. Decisions and master spec summary: the header row = page title + the compact four-state activity indicator + search + window controls; the toolbar = exactly eight equal square actions in the locked order — New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder — 88-92 CSS px square, radius 9-11, icon 28-34 px above a 12-13 px label, New Download the only filled emerald, others neutral subtle surfaces; Clear List separate and quieter at the far end; the strip scrolls horizontally at constrained widths with labels intact. Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) the eight square actions in the locked order with icon-above-label hierarchy and readable labels — especially the SCHEDULER and SPEED LIMITER labels; (2) New Download as the sole filled emerald toolbar button; (3) the compact selected-state treatment (when shown): a subtly tinted hairline ring + label tint on the Speed Limiter / Scheduler squares only — neutral surface kept, no width change, no background fill; (4) the shared speed-limit popover (when shown): anchored to the toolbar square's left edge just below it, the preset entries + Custom… readable, the active preset checkmarked; (5) the settings dialog (when shown): the existing Speed / Queue panels the entry points reuse; (6) the Network card (when shown): its appearance unchanged from the approved concept — speed number, graph, footer, and the limit chip top-right whose stated cap the visible number must never exceed; (7) both themes independently tuned (dark is not a simple inversion); (8) toolbar horizontal scrolling without clipped labels at the narrow width; (9) no unintended regressions to sidebar, download list, rows or empty state.

Return: a 0-10 fidelity score per numbered category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible. Ask of every category: does this faithfully follow the approved concept, or has it drifted into a generic interpretation?`;

const RUNS = [
  ["vlm-s05-light-armed-r2", "Populated light, wide (1600x1000), speed limit active (5.00 MB/s) + daily schedule armed — vs the approved populated light concept: the toolbar's two tinted-on squares (Speed Limiter amber ring, Scheduler slate ring at the round-2 60% mix). THIS RUN'S CAPTURES: the armed implementation capture only (plus the concept). The popover, dialogs and narrow width are covered by other runs.", [ref("APPROVED-POPULATED-LIGHT.png"), img("01-light-1600x1000-limit-on-sched-armed.png")]],
  ["vlm-s05-narrow-r2", "Populated light, narrow (1100x850), the same armed state — horizontal scroll intact, labels unclipped, the two tinted squares and Clear List reachable. THIS RUN'S CAPTURE: the narrow armed capture only.", [img("05-light-1100x850-limit-on-sched-armed.png")]],
  ["vlm-s05-netcard-r2", "The Network card crops, light + dark, with the synchronized '≤ 5.00 MB/s' chip — the card's appearance must be unchanged from the approved concept (number, graph, footer) with only the chip stating the active cap, and the visible number must not exceed the stated cap. NOTE: the first attached image is the CONCEPT reference — its After Downloads popover, sample filenames and illustrative numbers belong to the concept artwork itself, not to the implementation; the implementation captures are the two card crops.", [ref("APPROVED-POPULATED-LIGHT.png"), img("15-net-card-light.png"), img("16-net-card-dark.png")]],
  ["vlm-s05-dialogs-r2", "The two reused settings alignments: the Queue tab opened from the Scheduler square, and the Speed tab opened from the menu's Custom… entry — the existing panels reused, not new designs. THIS RUN'S CAPTURES: the two dialog captures only; the speed-limit popover and the armed toolbar states are covered by other runs of this gate and must NOT be scored here. The toolbar in these captures rests neutral because these fixtures carry no limit/no schedule — that is the honest resting state.", [img("11-settings-queue-via-scheduler-light-1600.png"), img("12-settings-speed-via-custom-light-1600.png")]],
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
console.log("round 2 complete; raw JSON under docs/toolbar-refinement/qa/vlm/");
