#!/usr/bin/env node
// Toolbar-refinement Session 07 — the round-2 closing study: the states
// run's single conditional ask (zoomed divider crops, both themes) plus
// the re-captured confirm dialog without the stray toast.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const img = (p) => join(QA, "session-07", p);

const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application. This is Session 07 ROUND 2's closing study. The round-2 states run returned PASS conditional on ONE item: zoomed divider evidence — "A zoomed crop (2–3×, both themes) is required evidence before this category can close. If the zoomed crops fail to show the ≈2:1 rule, that single item reopens the round as NEEDS-REVISION — nothing else does." The attached crops are captured at 2× device pixel ratio: image 1 is the light toolbar end (Open Folder square → the divider → the Clear List chip), image 2 the same in dark. Image 3 is the re-captured Clear List confirm dialog (the previous capture's stray "Settings saved" toast was a capture-flow artifact — the save happens before the dialog opens; this capture waits it out). Expected: the divider is a 1px hairline rendering ≈2:1 against its backdrop — light (177,179,173) on (250,249,244), dark (89,89,89) on (43,43,43) — pixel-verified at native resolution; the question is whether it READS as a deliberate thin divider at this zoom, and whether the dialog capture is now clean and coherent.`;

const TEMPLATE = `Return: a 0-10 fidelity score for (a) the divider's visibility and deliberateness as a thin rule in light, (b) in dark, (c) the end-block alignment (square → divider → chip) at this zoom, (d) the confirm dialog capture's cleanliness/coherence; any Critical/Major/Minor deviations with regions; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict for the single conditional item.`;

const RUNS = [
  ["vlm-s07-r2-divider-zoom", "The 2× divider zoom crops (light 14, dark 14) and the clean confirm dialog (11): does the divider now read as a deliberate thin rule in both themes, and is the dialog capture coherent?", [img("14-divider-zoom-light-2x.png"), img("14-divider-zoom-dark-2x.png"), img("11-clear-confirm-dialog-light-1600.png")]],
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
