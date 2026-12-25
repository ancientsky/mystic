/**
 * One value per day from a run's history. Old days are stored in 7-day buckets (their value is the mean of a day, the width is in `w`),
 * so a chart drawn by index would squeeze the first year of a long run into its left edge.
 */
export function perDay(h, key) {
  const a = h?.[key]; if (!Array.isArray(a)) return []; const w = h.w ?? h.width; if (!Array.isArray(w) || !w.some((x) => x > 1)) return a.slice();
  const out = []; for (let i = 0; i < a.length && out.length < 20000; i++) for (let k = Math.max(1, Math.min(60, w[i] | 0)); k > 0; k--) out.push(a[i]); return out;
}
