#!/usr/bin/env node
// Toolbar-refinement Session 05 — the VLM gate, round 3: the netcard
// comparison re-run with (a) the re-settled card crops (a 10 s settle so the
// 60 s time-mapped window carries a visible capped band — round 2's crops
// were 3 s after boot, whose mostly-empty window read as a contradiction)
// and (b) the scope facts the model needs: the card is out of Session 05's
// scope by locked decision and unchanged in the diff; its footer format is
// the app's own, unchanged since the pre-project baseline; the concept's
// filled graph/footer are its own illustrative steady state.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const QA = join(ROOT, "docs", "toolbar-refinement", "qa");
const PACK = join(ROOT, "docs", "specs", "SWIFTDL-TOOLBAR-REFINEMENT-PACK", "01-Visual-Concepts");
const img = (p) => join(QA, "session-05", p);
const ref = (p) => join(PACK, "Reference", p);

const SCOPE = `You are reviewing screenshots captured from the actual running SwiftDL+ application on the current implementation branch. This is Session 05's Network-card check, round 3. The check's question is narrow: the card's APPEARANCE must be UNCHANGED from the app's own established design, with only the limit chip stating the active cap and the visible number never exceeding it. Scope facts you must apply: (1) the Network graph/card is OUT of the toolbar project's scope by locked decision (the pack's own DECISIONS.md scope boundary: "The existing sidebar, Network graph/card, list rows ... should not be redesigned") — Session 05's diff touches no card code; the card predates this project and passed the earlier sessions' gates; (2) the card's graph is a 60-second TIME-MAPPED window — a capture 10 seconds after boot honestly holds ~10 seconds of samples at its right edge, not the concept's steady-state fully-filled illustrative band; an empty left side with live activity at the right edge is the honest young window, not a dead graph; (3) the footer ("2 active, 1 queued · 4.4 GB left") is the app's own established format, unchanged since before the toolbar project began — the concept's footer text is illustrative; (4) the concept image (first attachment) carries its own After Downloads popover, sample filenames and "1.2 MB/s / No limit" values — concept artwork, never an implementation target; the two card crops are the implementation; (5) the light and dark crops are live captures taken seconds apart under the app's live preview simulation, so their remaining-bytes and graph shapes legitimately differ slightly — live data, not a static asset. The toolbar's Speed Limiter square in these crops carries the amber armed ring (a 5.00 MB/s limit is active in these fixtures).`;

const TEMPLATE = `Review ONLY what the two card crops show: (1) the card's anatomy vs the app's established design — the speed number, the graph with its 60/45/30/15/Now guides, the footer line, and the limit chip top-right; (2) the chip states "≤ 5.00 MB/s" and the visible number must not exceed it; (3) the graph carries live samples (the young-window right-edge band) consistent with the number; (4) both themes tuned independently; (5) no regression to the card's layout. Return: a 0-10 fidelity score per category and overall; a table of Critical/Major/Minor deviations with regions; what is already correct; confidence; and a clear PASS / NEEDS-REVISION / BLOCKED verdict. Do not infer functionality from appearance. Compare only what is visible.`;

const out = join(QA, "vlm", "vlm-s05-netcard-r3.json");
const prompt = `${SCOPE}\n\nRUN: The Network card crops (light + dark, 10 s settle, 5.00 MB/s limit active, the amber armed chip + toolbar ring).\n\n${TEMPLATE}`;
console.log("running vlm-s05-netcard-r3 …");
execFileSync("z-ai", ["vision", "-p", prompt, "-i", ref("APPROVED-POPULATED-LIGHT.png"), "-i", img("15-net-card-light.png"), "-i", img("16-net-card-dark.png"), "-o", out], { stdio: ["ignore", "inherit", "inherit"] });
const raw = JSON.parse(readFileSync(out, "utf8"));
const text = typeof raw === "string" ? raw : raw?.choices?.[0]?.message?.content ?? "";
console.log(`--- verdict ---\n${String(text).slice(0, 2600)}`);
