#!/usr/bin/env node
// Toolbar-refinement Session 07 — the VLM gate runner, round 2. Round 1
// returned PASS on light-end (9.2), dark-end (8.5) and full (9.2), and
// NEEDS-REVISION on narrow (7.3 — the fade affordance unreadable, a
// dropped-image artifact on the full frames) and states (8.3 — one Major:
// the divider reading as whitespace). The round-1 findings were measured
// and fixed: the divider ink now renders ≈2:1 on its backdrop in both
// themes (was ≈1.35:1 light / ≈1.65:1 dark), the end block shares the
// squares' optical center (was 2.5px low), and the scroll affordance is an
// overlay edge shade that reads over background AND clipped squares (the
// old mask dissolved near-white into near-white; an inset shadow measured
// painting beneath the content). This round re-judges the two
// NEEDS-REVISION categories on the fixed build, with the affordance proof
// pair and the padded crops (round 1's flush-edge reading was the crop's
// own cut — the chip has 22px of real breathing room).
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

const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 07 ROUND 2 (Open Folder and Clear List placement) of a staged implementation; Sessions 02-06 landed and passed their gates (the eight-square toolbar, geometry, artwork, the four-state indicator, the limiter/scheduler states, the After Downloads popover). Round 1 of this session approved the light end (9.2), the dark end (8.5) and the full toolbar (9.2), and returned NEEDS-REVISION on two runs, whose findings were measured and fixed before this round: (1) the Clear List divider read as whitespace — its 1px rule rendered at ~1.35:1 light / ~1.65:1 dark on its backdrop; it now renders ≈2:1 in BOTH themes (a hairline, never a bar); (2) the end block (divider + Clear List chip) sat 2.5px below the squares' optical center; it now shares the squares' center exactly; (3) the strip's scroll affordance was invisible at the initial narrow state (the old mask dissolved the clipped square's near-white surface into the near-white backdrop — a measured ~5/255 delta; a tested inset shadow painted beneath the scrolled content); it is now a soft overlay shade at the strip's edge that reads over background AND over a clipped square, in both themes; (4) round 1's "chip flush against the capture's right edge" was the crop's own cut — the crops now include the real 22px right-edge breathing room. Judge THIS round: whether the divider now reads as a deliberate thin divider, whether the toolbar end alignment (square → divider → chip) is clean, whether the scroll-edge shade reads as a scroll affordance without heaviness, and whether the states/dialog/toast surfaces pass. Expected, NOT deviations: the concept image's sample filenames/sizes/speeds are illustrative (the captures show the app's mock QA fixtures with the "Preview · simulated downloads" watermark); the OS file manager cannot appear in a browser preview; the group spacers (wider gaps at New Download and around the queue group) are the locked grouping rhythm; the After Downloads three-line label wrap is a documented Session 06 residual for Session 08's pass; Sessions 08-09 own the full contrast/accessibility refinement pass.`;

const TEMPLATE = `The primary reference is the first attached concept image (APPROVED-POPULATED-LIGHT.png) unless a run says otherwise. Decisions summary: the toolbar = exactly eight equal square actions in the locked order — New Download; Start Queue; Pause Queue; Resume Queue; Scheduler; Speed Limiter; After Downloads; Open Folder — 90 CSS px square, a 30 px icon above a 12-13 px label, New Download the only filled emerald, others neutral subtle surfaces; Clear List separate and quieter at the far end behind a thin divider; the strip scrolls horizontally at constrained widths with labels intact. Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Review: (1) the eight squares in the locked order, icon-above-label, readable labels; (2) New Download the sole filled emerald; (3) Open Folder an enabled normal square completing the set; (4) Clear List separation — the thin divider NOW VISIBLE as a quiet 1px rule, the low chip outside the square set at the far end, the end alignment clean; (5) both themes independently tuned; (6) the narrow width: the strip scrolls with labels intact, the scroll-edge shade reads as an affordance (soft, not heavy), Open Folder reachable, Clear List pinned visible; (7) the toolbar end reads intentional, no awkward dead space, real right-edge breathing room; (8) the error toast / guarded state / focus ring / confirm dialog surfaces (when shown); (9) no regressions to sidebar, list, rows, Network card.

Return: a 0-10 fidelity score per numbered category and overall; a table of Critical/Major/Minor deviations with screenshot coordinates/regions; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible. Ask of every category: does this faithfully follow the approved concept, or has it drifted?`;

const RUNS = [
  ["vlm-s07-r2-narrow", "The narrow width (1100 px) on the fixed build — the full light (03) and dark (04) frames, the scrolled toolbar-end crop (07), the initial-state edge-shade crop (12) and the mid-scroll edge-shade crop (13): the strip scrolls with labels intact, the soft edge shade reads as a scroll affordance over the clipped square in both scroll states, Open Folder scrolls fully into view, Clear List stays pinned visible outside the strip", [img("03-light-1100x850-populated.png"), img("04-dark-1100x850-populated.png"), img("07-toolbar-end-crop-light-1100-scrolled.png"), img("12-narrow-initial-edge-shade-light-1100.png"), img("13-narrow-midscroll-edge-shade-light-1100.png")]],
  ["vlm-s07-r2-states", "The fallback/error and keyboard surfaces on the fixed build — the honest uncreatable-folder error toast (09), the guarded no-folder-set state (10; deliberately identical to the neutral toolbar — the only difference is the tooltip text, which does not paint), the keyboard focus ring on Open Folder (08) and the Clear List confirm dialog (11): the app's own toast/dialog/focus patterns carrying honest copy; ALSO judge the divider's new visibility in the full frames", [img("09-error-toast-gone-light-1600.png"), img("10-unset-neutral-light-1600.png"), img("08-focus-ring-open-folder-light-1600.png"), img("11-clear-confirm-dialog-light-1600.png")]],
  ["vlm-s07-r2-end", "The fixed toolbar end in both themes — light crop (05) and dark crop (06), now including the real right-edge breathing room, plus the full light frame (01) for context: the eighth Open Folder square, the NOW-VISIBLE thin divider at ≈2:1, the quiet Clear List chip sharing the squares' optical center, clean end alignment, no awkward dead space", [ref("APPROVED-POPULATED-LIGHT.png"), img("01-light-1600x1000-populated.png"), img("05-toolbar-end-crop-light-1600.png"), img("06-toolbar-end-crop-dark-1600.png")]],
];

for (const [name, question, images] of RUNS) {
  const prompt = `${SCOPE}\n\nRUN: ${question}\n\n${TEMPLATE}`;
  const out = join(QA, "vlm", `${name}.json`);
  const args = ["vision", "-p", prompt, ...images.flatMap((i) => ["-i", i]), "-o", out];
  console.log(`running ${name} (${images.length} image(s))…`);
  execFileSync("z-ai", args, { stdio: ["ignore", "inherit", "inherit"] });
  const raw = JSON.parse(readFileSync(out, "utf8"));
  const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? JSON.stringify(raw).slice(0, 400);
  console.log(`--- ${name} verdict (first 2600 chars) ---\n${String(text).slice(0, 2600)}\n`);
}
console.log("round 2 complete; raw JSON under docs/toolbar-refinement/qa/vlm/");
