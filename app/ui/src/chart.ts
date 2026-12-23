// The details Speed graph's pure axis policy (Network graph Session 2, the
// owner's SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1 pack — the large chart's
// structure and axes; the Session 0 audit §8's file-level row is the
// contract). Pure arithmetic only — no clock (the §21 injectable-clock
// idiom), no canvas, no DOM — so the §27 contract group runs it directly
// the way it runs history.ts (the §18b transpile pattern).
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
 *  chart's ~36px plot height carries legibly (DESIGN_STANDARDS §5 wants
 *  3–5 ticks; at this footprint's height three is the honest count, and
 *  halving an on-ladder top keeps every tick a value the app's formatter
 *  renders round). */
export function yTicks(top: number): number[] {
  return [0, top / 2, top];
}

/** The X tick offsets (ms before now) for the 60 s window: the 60/45/30/15 s
 *  guides and Now at 0 — five labels across the window (DESIGN_STANDARDS §5,
 *  concept-03's own row: 60s ago / 45s / 30s / 15s / Now). */
export const X_TICKS_MS = [60_000, 45_000, 30_000, 15_000, 0];
