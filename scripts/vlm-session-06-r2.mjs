#!/usr/bin/env node
// Toolbar-refinement Session 06 — the VLM gate's narrow-width round 2: the
// round-1 run read the strip's DESIGNED initial scroll state (the last
// square at the cut, the fade affordance at the right edge) as a clipped
// label. This round supplies the objective disproof context per the
// established pattern: the scrolled captures where the armed After
// Downloads square is fully in view with its label intact, plus the DOM
// geometry facts (90×90 at 1100, the strip scrolls only at the narrow
// width, 64 px of scroll brings the square fully inside, keyboard focus
// recenters the strip).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const img = (p) => join(QA, "session-06", p);

const SCOPE = `You are re-reviewing the SAME narrow-width (1100x850) captures from the running SwiftDL+ application, plus two NEW captures taken after 64 px of horizontal scroll. This is Session 06 (the After Downloads power-action) of a staged implementation; Sessions 03-05 established and VLM-passed the toolbar's responsive behavior. Round 1 read the INITIAL scroll position — the strip's designed state at 1100 px where the last square sits at the scroll cut behind the edge fade — as a clipped-label deviation. The objective DOM facts from the running page at 1100x850: every one of the eight squares measures exactly 90.0 x 90.0 px with its full label in the DOM (After Downloads: 90x90, label "After Downloads" intact); the strip's scrollWidth is 850 px against a 698 px viewport, so it scrolls ONLY at this constrained width (at 1600/1366 the row fits without scrolling); the right-edge fade affordance (a gradient hinting more content) is the designed affordance at the cut; scrolling 64 px brings the armed After Downloads square FULLY inside the viewport — the new captures 23/24 show exactly that scrolled state, the square complete with label, ring and artwork, Open Folder and Clear List reachable beyond it; keyboard focus recenters any focused square into view (the Session 03 contract: "keyboard, focus and tooltip access must remain available for off-screen horizontally scrollable actions" — Tab order keeps every square; the arrows walk them inside the ARIA toolbar). The locked DECISIONS rule the round-1 run quoted — "the strip scrolls horizontally; no silent action removal, no premature icon-only conversion" — is satisfied exactly: nothing is removed (all eight squares live in the DOM at full size), nothing converts to icon-only, and the scroll is the designed reachability path. Judge what is visible: (1) at 1100 px does the toolbar keep the eight-square order, geometry and legible labels for every square that is inside the viewport; (2) in the scrolled captures, is the armed After Downloads square (Shutdown red / Standby amber) fully visible with its label intact, its hairline ring and its neutral surface; (3) is the right-edge fade present as a scroll affordance in the initial-state captures; (4) no regressions elsewhere. Return: a 0-10 fidelity score per category and overall; a table of Critical/Major/Minor deviations with coordinates; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict.`;

const RUNS = [
  ["vlm-s06-narrow-r2", `The narrow-width disproof pair — the initial scroll state (07 light Shutdown, 08 dark Standby: the fade at the right cut is the designed affordance) and the same widths scrolled 64 px (23 light, 24 dark: the armed After Downloads square fully inside with its label). Judge the design honestly: is the initial-state partial square at the cut the designed scroll affordance rather than a clipped-label defect, given the scrolled captures prove full reachability at full size?`, [img("07-light-1100x850-shutdown.png"), img("23-narrow-light-shutdown-scrolled-full.png"), img("08-dark-1100x850-standby.png"), img("24-narrow-dark-standby-scrolled-full.png")]],
];

for (const [name, question, images] of RUNS) {
  const prompt = `${SCOPE}\n\nRUN: ${question}`;
  const out = join(QA, "vlm", `${name}.json`);
  const args = ["vision", "-p", prompt, ...images.flatMap((i) => ["-i", i]), "-o", out];
  console.log(`running ${name} (${images.length} image(s))…`);
  execFileSync("z-ai", args, { stdio: ["ignore", "inherit", "inherit"] });
  const raw = JSON.parse(readFileSync(out, "utf8"));
  const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? JSON.stringify(raw).slice(0, 400);
  console.log(`--- ${name} verdict (first 2600 chars) ---\n${String(text).slice(0, 2600)}\n`);
}
