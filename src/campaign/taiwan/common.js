// Shared, pure helpers of the Taiwan Command and History campaigns (no DOM).
export const clone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const isTri = (v) => !!v && typeof v === 'object' && ('zh' in v || 'en' in v || 'ja' in v);

/** Split pack prose into narration lines (one per paragraph; long paragraphs are kept whole: the narrator paces them). */
export function paragraphsOf(tri) {
  if (!isTri(tri)) return [];
  const split = (s) => String(s || '').split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const zh = split(tri.zh); const en = split(tri.en); const ja = split(tri.ja);
  const n = Math.max(zh.length, en.length, ja.length);
  const out = [];
  for (let i = 0; i < n; i++) out.push({ zh: zh[i] ?? zh.at(-1) ?? '', en: en[i] ?? en.at(-1) ?? '', ja: ja[i] ?? ja.at(-1) ?? '' });
  return out;
}

/**
 * Weekly curves for the debrief from summary.homeSeries (national) or summary.history (global).
 * → { x0, step, reported[], infections[], counterfactual[], deaths[], counterfactualDeaths[] } (per-step sums) or null
 */
export function seriesOf(summary, step = 7) {
  const hs = summary?.homeSeries;
  if (hs && Array.isArray(hs.d) && hs.d.length) {
    const lastDay = hs.d.at(-1) + (hs.w?.at(-1) || 1) - 1;
    const n = Math.max(1, Math.ceil(lastDay / step));
    const mk = () => new Array(n).fill(0);
    const out = { x0: 0, step, reported: mk(), infections: mk(), counterfactual: mk(), deaths: mk(), counterfactualDeaths: mk() };
    const add = (dst, src) => { if (!Array.isArray(src)) return; for (let i = 0; i < hs.d.length; i++) { const w = hs.w?.[i] || 1; const b = Math.min(n - 1, Math.floor((hs.d[i] - 1) / step)); dst[b] += (Number(src[i]) || 0) * w; } };
    add(out.reported, hs.reported); add(out.infections, hs.infections); add(out.counterfactual, hs.counterfactualInfections);
    add(out.deaths, hs.deaths); add(out.counterfactualDeaths, hs.counterfactualDeaths);
    return out;
  }
  const th = summary?.trueHistory;
  if (th && Array.isArray(th.nodes) && th.nodes.length) {
    const len = Math.max(...th.nodes.map((x) => (x.true || []).length), (th.rest?.true || []).length);
    if (!len) return null;
    const mk = () => new Array(len).fill(0);
    const out = { x0: 0, step: th.stepDays || 7, reported: mk(), infections: mk(), counterfactual: null, deaths: null, counterfactualDeaths: null };
    for (const nd of [...th.nodes, th.rest || {}]) { (nd.true || []).forEach((v, i) => { out.infections[i] += Number(v) || 0; }); (nd.reported || []).forEach((v, i) => { out.reported[i] += Number(v) || 0; }); }
    return out;
  }
  return null;
}

/** A serial id for a session-unique seed when the controller did not give one. */
export const freshSeed = () => `${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;

/** { key: [zh, en, ja] } → the { 'zh-TW', en, ja } tables registerStrings() takes. */
export function tables(map) {
  const out = { 'zh-TW': {}, en: {}, ja: {} };
  for (const [k, v] of Object.entries(map)) { out['zh-TW'][k] = v[0]; out.en[k] = v[1]; out.ja[k] = v[2]; }
  return out;
}
