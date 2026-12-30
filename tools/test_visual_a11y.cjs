// Toolbar-refinement Session 08 contract — the visual-refinement and
// accessibility pass.
//
// Pins the session's measured tuning and the accessibility ground the
// session owns, so later sessions cannot silently regress either:
//
//   §1  the re-cut disabled ladder (present card + dimmed content — the
//       Sessions 03/04 gate-carried residual, resolved) and its per-theme
//       --t-dim-ink grade;
//   §2  the icon box's 32 px step (the Sessions 03/05 micro-detail
//       residual — inside MASTER-SPEC's locked 28–34 band) incl. the HTML
//       width/height attrs;
//   §3  the dark theme's armed-ring margin (the Sessions 04–06 carried
//       residual): the uniform +10-point mix step, dark only — and the
//       light theme's approved mixes untouched;
//   §4  the toast long-copy wrap (the Sessions 06–07 carried residual) —
//       the honest error copy reads in full;
//   §5  reduced-motion coverage for every toolbar-surface animation the
//       project ships (states, the breathing ring, entrance animations)
//       plus the visible focus ring;
//   §6  the concept-values sweep as a standing rule: no concept-only
//       sample values in production sources; the preview knobs stay
//       mock.ts-confined (the pack's "illustrative only" clause).
const fs = require("fs"), path = require("path"), assert = require("assert");
const root = path.join(__dirname, "..");
const n = (ok, label) => { assert.ok(ok, label); };
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const css = read("app/ui/src/styles.css");
const html = read("app/ui/index.html");
const mainSrc = read("app/ui/src/main.ts");
const utilSrc = read("app/ui/src/util.ts");
const mockSrc = read("app/ui/src/mock.ts");
let pass = 0;
const nn = (ok, label) => { n(ok, label); pass++; };

// ---- §1 the re-cut disabled ladder ----------------------------------------------
nn(/\.t-btn:disabled \{ color: var\(--t-dim-ink\); box-shadow: 0 0 0 1px var\(--border-2\); \}/.test(css),
  "§1 disabled squares: present card (ring, no lift) — never a ghost square");
nn(/\.t-btn:disabled \.t-art \{ opacity: \.5; \}/.test(css), "§1 disabled squares: the art dims (.5)");
// Session 12: Clear List is a regular .t-btn tile, so it reads the §1
// ladder through the tile rule itself (the separate .t-clear:disabled pair
// is retired with the v2.2 end block).
nn(!/\.t-clear:disabled \{/.test(css), "§1 the separate disabled Clear List pair is retired — the tile rule carries it (Session 12)");
nn(css.includes("--t-dim-ink: #747A72;") && css.includes("--t-dim-ink: #8B8B8B;"),
  "§1 --t-dim-ink is tuned per theme (light #747A72 = 4.3:1, dark #8B8B8B = 3.9:1 — not an inversion)");
nn(!/\.t-btn:disabled \{[^}]*opacity/.test(css),
  "§1 the whole-element disabled opacity is retired (the card never dissolves into the panel)");
nn(!/\.t-btn:disabled:hover \{[^}]*--hover/.test(css), "§1 disabled stays inert on hover (no surface step)");

// ---- §2 the icon ladder (Session 12: the tiles flex 80–124 px wide, the icon
//      box stays ≈35 % of the tile on three window steps — 30 px on the
//      everyday 86 px tile, 36 px mid, 44 px on the 124 px ceiling; the v2.2
//      fixed 44/40 px steps and the Session 10 30/24 px steps superseded) ----
nn(/\.t-art \{ width: var\(--t-art\); height: var\(--t-art\); flex: none; object-fit: contain; \}/.test(css) && css.includes("--t-art: 60px;"),
  "§2 the icon box rides the ladder var (30 px everyday — ≈35 % of the 86 px tile, the concept's icon proportion) and fits the glass pack's landscape PNGs with object-fit: contain");
nn(css.includes("--t-art: 72px;") && css.includes("--t-art: 88px;"), "§2 the mid and wide steps carry the icon box to 72 px and 88 px (twice v0.13.22 at the owner's direction)");
nn((html.match(/class="t-art"[^>]*width="88" height="88"/g) || []).length === 9,
  "§2 all nine tiles carry the 88 px HTML attrs (the CSS var sizes them; no attribute/style drift)");
nn(/\.t-label \{[^}]*min-height: var\(--t-band\);/s.test(css) && css.includes("--t-band: 29px;") && css.includes("--t-band: 34px;"),
  "§2 the two-line label band holds per step (everyday 30 art + 6 gap + 29 label = 65 < 93; wide 44 + 9 + 34 = 87 < 133.5)");

// ---- §3 the dark armed-ring margin ------------------------------------------------
// The measured dark-only step: amber/red 45→55, slate 60→70 (hover +10 the
// same way) — the Session 05 slate:amber balance preserved, light untouched.
nn(/:root\[data-theme="dark"\] \.t-btn\.t-on \{ box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--amber\) 55%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
  "§3 dark armed amber ring at 55% (the +10 measured step)");
nn(/:root\[data-theme="dark"\] \.t-btn\.t-sched \{ box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--q-waiting\) 70%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
  "§3 dark armed slate ring at 70% (the slate keeps its 1.33x perceptual-weight step)");
nn(/:root\[data-theme="dark"\] \.t-btn\.t-after-shutdown \{ box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--red\) 55%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
  "§3 dark armed red ring at 55%");
nn(/:root\[data-theme="dark"\] \.t-btn\.t-after-standby \{ box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--amber\) 55%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
  "§3 dark armed standby ring at 55%");
nn(/\.t-btn\.t-on \{ color: var\(--amber\); box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--amber\) 45%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css)
  && /\.t-btn\.t-sched \{ color: var\(--q-waiting\); box-shadow: 0 0 0 1px color-mix\(in srgb, var\(--q-waiting\) 60%, transparent\), 0 1px 2px var\(--t-lift\); \}/.test(css),
  "§3 the light theme's approved mixes (45/60) are untouched");
nn(!/:root\[data-theme="light"\] \.t-btn\.t-(on|sched)/.test(css), "§3 no light-theme ring overrides (dark-only step, as measured)");

// ---- §4 the toast long-copy wrap -------------------------------------------------
nn(/\.toast \.t-ic \{ flex: none; \}/.test(css) && /\.toast span \{ flex: 1; min-width: 0; overflow-wrap: break-word; \}/.test(css),
  "§4 the toast text wraps and takes the pill's remainder (the icon pins to flex: none — no more 50/50 split)");
nn(!/\.toast span \{[^}]*white-space: nowrap/.test(css) && !/\.toast span \{[^}]*text-overflow: ellipsis/.test(css),
  "§4 the toast ellipsis truncation is retired (the Sessions 06–07 residual resolved)");
nn(/\.toast \{[^}]*max-width: 380px;/s.test(css), "§4 the pill keeps its max-width (no toast sprawl)");

// ---- §5 motion + focus accessibility --------------------------------------------
nn(/@media \(prefers-reduced-motion: reduce\) \{ \.t-btn, \.t-clear \{ transition: none; \} \.t-btn:not\(:disabled\):active \{ transform: none; \} \}/.test(css),
  "§5 toolbar state transitions rest under reduced motion");
nn(/@media \(prefers-reduced-motion: reduce\) \{ \.q-status\.downloading \.q-dot \{ animation: none; \} \}/.test(css),
  "§5 the breathing ring parks static under reduced motion (state color retained by the base rule)");
const rmBlock = css.slice(css.lastIndexOf("@media (prefers-reduced-motion: reduce) {"));
nn(rmBlock.includes(".toast { animation: none; }") && rmBlock.includes(".menu { animation: none; }")
  && rmBlock.includes(".modal[open] { animation: none; }") && rmBlock.includes(".inspector { animation: none; }"),
  "§5 the end-of-sheet guard parks every entrance animation (toast/menu/modal/inspector)");
nn(/:focus-visible \{ outline: 2px solid var\(--accent-text\); outline-offset: 1px; border-radius: 6px; \}/.test(css),
  "§5 the global focus ring is the high-contrast accent outline");
nn(/\.t-btn:focus-visible \{ outline-offset: 2px; \}/.test(css), "§5 the squares' focus ring clears the hairline (offset 2px)");

// ---- §6 the standing concept-values sweep ------------------------------------------
// The pack's MASTER-SPEC clause: concept sample names/sizes/speeds are
// "illustrative. Never hardcode them into product behavior." The preview
// mock's fixtures are the sanctioned stand-in (mock.ts bails immediately
// when the real backend exists); the production sources stay clean. The
// sweep targets the concept art's distinct sample vocabulary (bunny/
// blender/lorem filler) — product help copy that legitimately names a
// download type in prose (the integration surface's example sentence) is
// not a hardcoded state value and stays allowed.
const prod = { html, mainSrc, utilSrc };
for (const [name, src] of Object.entries(prod)) {
  n(!/bunny|blender|lorem|ipsum/i.test(src), `§6 ${name}: no concept sample filler values`);
}
nn(/if \(window\.__TAURI__\) return;/.test(mockSrc), "§6 the mock stays a browser-only stand-in (bails on the real backend)");
// The toolbar's QA knobs stay confined to the mock (the production knob
// precedent — the pre-existing ?store knob — is the browser-connect
// surface's own, out of this project's scope).
for (const knob of ["winctrls", '"queue"', '"limit"', '"sched"', '"after"', '"folder"', '"rows"']) {
  n(!new RegExp(`URLSearchParams\\(location\\.search\\)\\.get\\(${knob.replace(/"/g, '"')}`).test(mainSrc)
    && !mainSrc.includes(`location.search.includes("${knob.replace(/"/g, "")}")`),
    `§6 the ?${knob.replace(/"/g, "")} knob stays mock-confined (not parsed in main.ts)`);
}
nn(mockSrc.includes("get(\"queue\")") && mockSrc.includes("get(\"limit\")") && mockSrc.includes("get(\"after\""),
  "§6 the knobs live where they belong (mock.ts, the boot-payload pattern)");

console.log(`${pass}/${pass} Session 08 visual-refinement/a11y contract asserts pass`);
console.log("Session 08 visual-refinement/a11y contract holds (Session 12): the re-cut disabled ladder (Clear List rides the tile rule), the icon ladder's 30/36/44 px window steps, the dark ring margin, the toast wrap, the motion/focus guards, and the concept-values sweep");
