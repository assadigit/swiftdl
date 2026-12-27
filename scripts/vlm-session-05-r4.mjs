#!/usr/bin/env node
// Toolbar-refinement Session 05 — the VLM gate, round 4: discharges round
// 1's dark-armed conditional (its D1 asked whether the Scheduler's missing
// slate tint was a fixture error; the fixture was armed — the 45% ring was
// simply too weak, now the round-2 60% fix). One run, the strengthened
// dark armed capture vs the dark component board.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-05", p);
const dark = (p) => join(PACK, "Dark", p);

const SCOPE = `You are reviewing a screenshot captured from the actual running SwiftDL+ application. Session 05 (Speed Limiter and Scheduler entry points), the dark armed state: a 5.00 MB/s speed limit is ACTIVE (the Speed Limiter square carries the amber hairline ring + amber label — the app's active-constraint family, matching the Network chip's amber "≤ 5.00 MB/s") and a daily schedule is ARMED (the Scheduler square carries the muted waiting slate ring + slate label — the locked --q-waiting token family, the color a closed schedule paints the queue's Waiting state). Both squares keep the neutral dark surface, no background fill, the same 90×90 box as their neighbors. The compact selected-state is the pack-sanctioned treatment; the resting (no limit / no schedule) state is the plain neutral square the approved concept shows. Expected, NOT deviations: After Downloads shows only its neutral Off artwork (Session 06 brings its popover); Open Folder is present but disabled (Session 07); the dark board's own sample rows/labels are its artwork; the four-state indicator's richer text ("Downloading · N active · N waiting") is locked behavior from Session 04.`;

const TEMPLATE = `The dark component board is attached as the structural reference; judge the implementation capture against the approved concept's structure and the app's dark tuning. Review: (1) the eight squares in the locked order with readable labels; (2) New Download the sole filled emerald; (3) the two armed squares' compact selected-state — amber ring + label on Speed Limiter, slate ring + label on Scheduler — distinguishable from the neighboring neutral squares, no fill, no width change; (4) the Network card unchanged with its "≤ 5.00 MB/s" chip and the number never exceeding it; (5) dark tuned independently. Return: 0-10 scores per category + overall; a table of Critical/Major/Minor deviations with regions; what is correct; confidence; a clear PASS / NEEDS-REVISION / BLOCKED verdict.`;

const out = join(QA, "vlm", "vlm-s05-dark-armed-r2.json");
const prompt = `${SCOPE}\n\nRUN: Populated dark, wide (1600x1000), 5.00 MB/s limit active + daily schedule armed.\n\n${TEMPLATE}`;
console.log("running vlm-s05-dark-armed-r2 …");
execFileSync("z-ai", ["vision", "-p", prompt, "-i", dark("02-dark-theme-component-board.png"), "-i", img("02-dark-1600x1000-limit-on-sched-armed.png"), "-o", out], { stdio: ["ignore", "inherit", "inherit"] });
const raw = JSON.parse(readFileSync(out, "utf8"));
const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? "";
console.log(`--- verdict ---\n${String(text).slice(0, 2400)}`);
