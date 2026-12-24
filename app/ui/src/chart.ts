// The details Speed graph's pure axis policy (Network graph Session 2, the
// owner's SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1 pack — the large chart's
// structure and axes; the Session 0 audit §8's file-level row is the
// contract) + the pure hover-inspection policy (Session 3 — SPEC §7). Pure
// arithmetic only — no clock (the §21 injectable-clock idiom), no canvas,
// no DOM — so the §27 contract group runs it directly the way it runs
// history.ts (the §18b transpile pattern).
//
// The Y-scale policy (SPEC §5, "dynamic Y-axis scaling"):
// - the top of the scale is always a ROUNDED ladder value;
// - the scale expands IMMEDIATELY when the data would crowd the top;
// - it contracts only through a HYSTERESIS gate, so ordinary fluctuation
//   never makes the axis breathe;
// - it is zero-safe (a calm low-range floor, never a division by zero).
//
// The ladder rides the app's own binary unit step, not a decimal decade:
// the app's formatters (util.ts parts()/speed()) divide by 1024, so a
// decimal ladder value like 2.5×10⁶ would label itself "2.38 MB" on this
// app's axis. The pack's 1/2/2.5/5 mantissa ladder over 1024-tiers keeps
// every tick formatting exactly the way the app formats the same value
// everywhere else (one convention across the app — the audit §3.5).

/** The rounded-top ladder mantissas: 1, 2, 2.5, 5 (the pack's steps) and
 *  their ×10 multiples, spanning each 1024-tier densely (the widest gap
 *  between consecutive values is ×2.048, at the tier boundary 500→1024). */
const LADDER = [1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200, 250, 500];

/** The headroom invariant: the top clears the visible maximum by ≥6%, so
 *  the highest point never touches the top division (SPEC §5: "add visual
 *  headroom so the highest point does not touch the top border"). */
export const HEADROOM = 1.06;

/** The contraction hysteresis: the scale only shrinks once the visible max
 *  has fallen below top ÷ 2.5 (≈40% of the scale) — anything above that
 *  holds, so the axis never rescales on noise (SPEC §5: "avoid constant
 *  rescaling on every tiny fluctuation"). */
export const CONTRACT = 2.5;

/** The calm zero-range floor: 2 KB/s (2×1024, an on-ladder value), the
 *  quiet low-range scale an empty or all-zero window settles to — zero
 *  safe, never a division by zero (SPEC §5). */
export const ZERO_TOP = 2 * 1024;

/** The smallest ladder value ≥ v — the rounded top for a raw maximum. A
 *  non-positive v floors to the calm zero-range scale. */
export function ladderCeil(v: number): number {
  if (!(v > 0)) return ZERO_TOP;
  const tier = Math.floor(Math.log(v) / Math.log(1024));
  for (let t = tier - 1; t <= tier + 1; t++) {
    const base = Math.pow(1024, t);
    for (const m of LADDER) if (m * base >= v) return m * base;
  }
  return Math.pow(1024, tier + 2); // float-paranoia guard (unreachable)
}

/** The dynamic top policy. `top` is the chart's current top (0 = no scale
 *  yet); the return value is the new top:
 *  - first pin / expansion: the target always satisfies the headroom
 *    invariant (top ≥ max × 1.06), and the jump to it is IMMEDIATE the
 *    moment the data would crowd the current top (SPEC §5: "Do not delay
 *    scale expansion when real data would otherwise clip");
 *  - contraction: only through the hysteresis gate (max × 2.5 ≤ top),
 *    landing on the same rounded target;
 *  - the wide band between (max ∈ (top/2.5, top/1.06)) holds — the scale
 *    is stable through noise. Expansion and contraction can never
 *    oscillate: after either jump the invariant top ≥ max × 1.06 holds,
 *    and contraction needs max ≤ top/2.5 — 2.5 > 1.06 keeps them disjoint.
 */
export function niceTop(max: number, top: number): number {
  const target = ladderCeil(max * HEADROOM);
  if (top <= 0 || target > top) return target;
  if (max * CONTRACT <= top) return target;
  return top;
}

/** The Y tick values for a top: zero, half, top — the 3-tick density this
 *  chart's plot band carries legibly (DESIGN_STANDARDS §5 wants 3–5
 *  ticks; three is the honest count at this footprint — ~36px in the
 *  Session-2 56px canvas, ~56px since the owner's 2026-12-24 84px raise
 *  — and halving an on-ladder top keeps every tick a value the app's
 *  formatter renders round). */
export function yTicks(top: number): number[] {
  return [0, top / 2, top];
}

/** The X tick offsets (ms before now) for the 60 s window: the 60/45/30/15 s
 *  guides and Now at 0 — five labels across the window (DESIGN_STANDARDS §5,
 *  concept-03's own row: 60s ago / 45s / 30s / 15s / Now). */
export const X_TICKS_MS = [60_000, 45_000, 30_000, 15_000, 0];

// The hover-inspection policy (Network graph Session 3, SPEC §7): the
// pointer's X resolves to the NEAREST REAL SAMPLE BY TIME inside the
// visible window — never an invented interpolated point between samples
// (the windowSamples view is the search space), and the keyboard path
// steps the selection through the same window's own samples. The tooltip
// placement policy keeps the box inside the canvas (the horizontal flip
// near the edges — the 319 px canvas is tight) and off the selected point
// where an alternate placement exists (DESIGN_STANDARDS §7). The Sample
// type is imported type-only — the policy stays pure arithmetic.

import type { Sample } from "./history";

/** The index of the sample nearest in time to t (−1 when the window is
 *  empty). A tie resolves to the EARLIER sample — deterministic, and never
 *  a midpoint synthesized between two real samples. */
export function nearestSample(win: Sample[], t: number): number {
  if (!win.length) return -1;
  let best = 0, gap = Infinity;
  for (let i = 0; i < win.length; i++) {
    const d = Math.abs(win[i].t - t);
    if (d < gap) { gap = d; best = i; }
  }
  return best;
}

/** Step the selection one real sample older (−1) or newer (+1), clamped at
 *  the window's ends — the keyboard path rides the window's own samples,
 *  never a synthesized one between them. A missing/stale index re-enters
 *  at the live end (the newest sample at Now). */
export function stepSample(win: Sample[], i: number, dir: -1 | 1): number {
  if (!win.length) return -1;
  if (i < 0 || i >= win.length) return win.length - 1;
  return Math.max(0, Math.min(win.length - 1, i + dir));
}

/** The tooltip's left edge: centered on the sample's x, clamped inside the
 *  PLOT's own band [lo, hi] — the horizontal flip near the edges (SPEC §7:
 *  "intelligently flip or offset near edges"; the 319 px canvas is tight,
 *  and the plot band keeps the box off the y-label gutter at the left and
 *  inside the plot's own right edge — never over the labels, never out of
 *  the chart). */
export function tooltipX(px: number, lo: number, hi: number, bw: number): number {
  return Math.max(lo, Math.min(hi - bw, px - bw / 2));
}

/** The tooltip's top edge: ABOVE the point when that fits, BELOW it when
 *  above does not and below does, clamped into the plot's vertical band
 *  otherwise (DESIGN_STANDARDS §7: the tooltip should not cover the
 *  selected point if an alternate placement is possible). */
export function tooltipY(py: number, top: number, base: number, bh: number, gap = 6): number {
  const above = py - gap - bh;
  if (above >= top) return above;
  const below = py + gap;
  if (below + bh <= base) return below;
  return Math.max(top, Math.min(base - bh, above));
}
