// The network-graph sample model (Network graph Session 1, the owner's
// SWIFTDL-PLUS-NETWORK-GRAPH-REDESIGN-v1 pack — the data model and rolling
// history; the audit at docs/swiftdl-plus/NETWORK-GRAPH-SESSION-0-AUDIT.md
// §8 is the file-level contract). The source sends bare speed numbers with
// every "downloads" event (the 500 ms tick; the backend ships no sample
// timestamps — only addedAt/completedAt exist on items), so every sample is
// stamped with its ARRIVAL time by ingest() at receive — the only real
// timestamp the source offers, per SPEC §6 ("use real timestamps … not
// assumed evenly spaced sample indices, if the data source exposes
// timestamps" — here it does not, so arrival time is the honest stamp).
//
// Retention moved from the old 120-sample count (HISTORY in main.ts) to
// TIME-BOUNDED on both histories (per-item speedHist and the aggregate
// totalHist): a sample survives while it is newer than now − RETAIN_MS.
// Time is the bound, not the count, so the windows truly ADVANCE — an
// item paused mid-transfer has no new samples pushed, and its old ones
// age out on their stamps; the graph then renders the honest quiet state
// (real zeros or nothing at all), never fabricated samples (SPEC §6: "do
// not fabricate repeated positive values" while idle/paused) and never a
// stale curve implying traffic the backend stopped reporting.

/** One measured speed sample: arrival time (ms epoch) + the value (B/s). */
export interface Sample { t: number; v: number; }

/** The visible rolling window (SPEC §3: 60 seconds, continuously moving). */
export const WINDOW_MS = 60_000;
// The minimal buffer beyond the window: the retention floor sits 2 s past
// the window's left edge so the window slice is always complete as the
// edge slides between ticks (the 500 ms cadence renders, irregular
// intervals, Session 2's left-edge segment) — 4 samples at production
// cadence, the least that covers the transitions (SPEC §6: "older than
// the visible window plus only the minimal buffer required").
export const BUFFER_MS = 2_000;
/** Retention floor: a sample is dropped once it is older than this. */
export const RETAIN_MS = WINDOW_MS + BUFFER_MS;

/** Append a real sample stamped at its arrival time. */
export function pushSample(hist: Sample[], v: number, t: number): void {
  const last = hist[hist.length - 1];
  // Arrival stamps must never go backwards (an NTP clock step would
  // otherwise disorder the buffer): the stamp floors at the previous
  // sample's time. The value is never touched — a real measurement, only
  // its stamp is clamped so ordering (and the head-drops below) hold.
  if (last && t < last.t) t = last.t;
  hist.push({ t, v });
}

/** Drop samples older than RETAIN_MS; the buffer stays chronological. */
export function pruneSamples(hist: Sample[], now: number): Sample[] {
  const cutoff = now - RETAIN_MS;
  while (hist.length && hist[0].t < cutoff) hist.shift();
  return hist;
}

/**
 * The samples inside the visible WINDOW (t >= now − WINDOW_MS), in order.
 * Input must be chronological (pushSample guarantees it); the retained
 * buffer may hold up to BUFFER_MS of pre-window samples for transitions —
 * this is the view that renders, so only true window content draws.
 */
export function windowSamples(hist: Sample[], now: number): Sample[] {
  const cutoff = now - WINDOW_MS;
  let i = 0;
  while (i < hist.length && hist[i].t < cutoff) i++;
  return hist.slice(i);
}

/**
 * The highest real sample inside the visible window (0 when none): the
 * honest "Peak" — never an all-time or stale-retaining one. The window
 * itself evicts old samples, so the value updates as the window advances.
 */
export function windowPeak(hist: Sample[], now: number): number {
  const cutoff = now - WINDOW_MS;
  let peak = 0;
  for (const s of hist) if (s.t >= cutoff && s.v > peak) peak = s.v;
  return peak;
}
