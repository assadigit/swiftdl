#!/usr/bin/env node
// Toolbar-refinement Session 04 — the VLM gate's round 3. Round 2 cleared
// the re-tokened palette ("Round 1 finding fully resolved") and confirmed
// the motion pair, but both remaining NEEDS-REVISION verdicts rested on
// image-attribution artifacts: regions cited at y≈125/935 inside a
// 48-px-tall header crop (the After-Downloads popover, its red icon and
// the illustrative footer strip are the CONCEPT image's own artwork, not
// the implementation's), and a "list showing the empty state" inside a
// contact sheet whose rows are 46-px header crops containing no list at
// all (pixel-verified: every row carries exactly its labeled state dot).
// This round re-asks the two comparisons with the image geometry stated
// explicitly, and an apples-to-apples concept header band so the model
// compares the indicator against the indicator.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-04", p);
const ref = (p) => join(PACK, "Reference", p);

const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 04 (queue controls and the four-state activity indicator), review round 3. IMPORTANT image geometry for these runs: (1) In the header run, image 1 is a 470x62 crop OF THE CONCEPT showing only the concept's header band (title, its emerald Downloading dot and word) — the concept's popover, toolbar, footer strip and list are NOT part of that crop; image 2 is the implementation's header region, a 1322x48 band containing ONLY the page title, the activity chip, Search and the window controls — no toolbar, no popover, no footer and no download list exist inside it, so no finding may cite regions outside those bounds; image 3 is the objective motion pair (two frames of the implementation's 2 s ring at 6x zoom). (2) In the variants run, image 1 is the REFERENCE design-system board — its asset-preview panels legitimately show all three After-Downloads artwork variants (off/shutdown/standby) and empty-state mockups; those panels are asset previews, NOT the application; image 2 is the implementation contact sheet: eight labeled rows, each a 560x46 crop of the running app's HEADER ONLY (title + status chip) — it contains no list, no Network card, no toolbar; each row's left label names the state its chip shows. The locked four-state model: EXACTLY four aggregate display states — Downloading: emerald dot with a gentle expanding outer ring, ~2 s cycle, low amplitude, no flashing; Paused: orange/amber static dot; Waiting: muted blue-grey static dot; Idle: muted grey, static (the app's established sleeping "Z zz" glyph). The indicator reflects actual transfer activity, never merely an unpaused queue. Richer text beside the four-state word (e.g. "Downloading · 2 active · 1 waiting") is sanctioned. The indicator's status palette is the pack's own design-tokens pair (success #168C50 light / #39B978 dark; warning #D99032 / #E0A14B; the muted slate for Waiting). Locked, NOT deviations: Resume Queue rests disabled beside an individually user-paused item (manual-pause immunity — Resume releases only the global hold); After Downloads neutral-Off only (popover + colored variants are Session 06); Open Folder present-but-disabled (Session 07); pale-blue concept accents map to the app's warm-mineral tokens; mock filenames are the QA fixture; the concept's own sample numbers are illustrative and never product values.`;

const TEMPLATE = `Review the attached images per the run's question. Do not redesign the product, simplify the target, or approve a screenshot merely because it looks polished. The question is whether the implementation faithfully follows the agreed reference and locked behavior.

Return: a 0-10 fidelity score per category below and overall; a table of Critical/Major/Minor deviations with coordinates INSIDE the implementation image only; concrete implementation corrections; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible, and only inside the implementation image's actual bounds. Ask of every category: does this faithfully follow the approved concept, or has it drifted into a generic interpretation?`;

const RUNS = [
  ["vlm-s04-header-crop-r3", "The implementation's header band (image 2) vs the concept's header band (image 1): the title, the emerald Downloading dot and its color family, the state word and richer counts, Search and window controls; image 3 proves the ~2 s gentle expanding ring (low amplitude, no flashing). Categories: (1) the dot's emerald color family vs the concept's dot; (2) the four-state word + sanctioned richer counts, readable; (3) the header composition (title, chip, search, controls); (4) the motion pair: gentle ring, low amplitude, no flashing; (5) no fifth mark.", [img("20-concept-header-band.png"), img("16-header-crop-light-downloading.png"), img("19-ring-motion-pair.png")]],
  ["vlm-s04-variants-r3", "The implementation's four-state contact sheet (image 2: eight labeled header rows, Downloading/Paused/Waiting/Idle × light/dark) vs the design-system board (image 1: the reference for status styling — its asset panels preview all After-Downloads variants and are not the app). Verify per row: the state vocabulary, the dot mark and color (emerald ring dot / amber static / muted blue-grey static / grey Z zz), the richer text beside the word, per-theme tuning (dark not an inversion), and that exactly four states exist with no fifth mark.", [ref("LIGHT-DARK-DESIGN-SYSTEM-BOARD.png"), img("18-four-state-contact-sheet.png")]],
];

for (const [name, question, images] of RUNS) {
  const prompt = `${SCOPE}\n\nRUN: ${question}\n\n${TEMPLATE}`;
  const out = join(QA, "vlm", `${name}.json`);
  const args = ["vision", "-p", prompt, ...images.flatMap((i) => ["-i", i]), "-o", out];
  console.log(`running ${name} (${images.length} image(s))…`);
  execFileSync("z-ai", args, { stdio: ["ignore", "inherit", "inherit"] });
  const raw = JSON.parse(readFileSync(out, "utf8"));
  const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? JSON.stringify(raw).slice(0, 400);
  console.log(`--- ${name} verdict ---\n${String(text).slice(0, 2200)}\n`);
}
console.log("round 3 complete; raw JSON under docs/toolbar-refinement/qa/vlm/");
