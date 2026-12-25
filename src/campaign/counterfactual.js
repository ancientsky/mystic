// The counterfactual of a finished run (SIM_API §16.4), reduced to what a debrief shows. Pure.
const VERDICTS = new Set(['identical', 'better', 'noise', 'worse']);
const KEY = /^[a-z0-9_.-]{3,80}$/i;

/**
 * summary: sim.summarize(); popM: home population in millions (national games) — when given, the figures are also
 * expressed per million, since the "share saved" saturates in a small territory.
 * → { verdict, deaths, shadow, diff, perM: { deaths, shadow } | null, factors: [key], replay: { censures: [{ trigger, day }] } | null } | null
 */
export function counterfactualOf(summary, popM = null) {
  const cf = summary?.counterfactual;
  if (!cf || !VERDICTS.has(cf.verdict)) return null;
  const n = (x) => (Number.isFinite(x) ? Math.round(x) : null);
  const nat = summary.national || null;
  const deaths = n(nat ? nat.deaths : cf.deaths); const shadow = n(nat ? nat.counterfactualDeaths ?? cf.shadow : cf.shadow);
  const pm = popM > 0 && deaths != null && shadow != null ? { deaths: Math.round((deaths / popM) * 10) / 10, shadow: Math.round((shadow / popM) * 10) / 10 } : null;
  const factors = (Array.isArray(cf.factors) ? cf.factors : []).map((f) => (f && typeof f.key === 'string' && KEY.test(f.key) ? f.key : f && typeof f.id === 'string' && KEY.test(f.id) ? `sim.cf.factor.${f.id}` : null)).filter(Boolean).slice(0, 6);
  const cens = summary.replay?.censures;
  const censures = cens && typeof cens === 'object' ? Object.entries(cens).filter(([k, d]) => KEY.test(k) && Number.isFinite(d)).map(([trigger, day]) => ({ trigger, day })).sort((a, b) => a.day - b.day).slice(0, 8) : [];
  return { verdict: cf.verdict, deaths, shadow, diff: deaths != null && shadow != null ? shadow - deaths : n(cf.diff), perM: pm, factors, censures };
}
/** Home population in millions from a national world (nodes whose parent is the home country). */
export function homePopM(world, home) {
  let p = 0; for (const c of world?.countries || []) if (c.parent === home || c.id === home) p += Number(c.pop) || 0;
  return p > 0 ? p / 1e6 : null;
}
