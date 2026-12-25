// Derives one "how bad is it" signal from the fog-of-war view. Pure; drives the threat badge, grading and score.
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

/** 0..1 tension from what the commander can see: spread, growth, reach, hospital overload and a slipping mandate. */
export function tensionOf(view) {
  if (!view) return 0;
  // a national game is judged on the home territory (SIM_API §16.1), not on the world
  const nt = view.national?.threat; if (nt && Number.isFinite(nt.tension)) return clamp01(nt.tension);
  const g = view.global || {}; const m = view.meters || {};
  const mandate = clamp01((0.45 - (m.confidence ?? 1)) / 0.35);
  if (!g.detected) {
    const sig = (view.signals || []).reduce((a, s) => (s.status === 'new' || s.status === 'verifying' ? Math.max(a, s.strength || 0) : a), 0);
    return clamp01(0.12 * sig + 0.5 * mandate);
  }
  const spread = clamp01(Math.log10(1 + (g.newCases7 || 0)) / 6.3);
  const rt = g.rt?.est ?? 1;
  const growth = clamp01((rt - 0.95) / 1.1);
  const decline = clamp01((0.98 - rt) / 0.4);
  const reach = clamp01((g.countriesAffected || 0) / 70);
  const overload = clamp01((g.hospitalsOverloaded || 0) / 10);
  const deaths = clamp01(Math.log10(1 + (g.newDeaths7 || 0)) / 5.2);
  const base = 0.1 + 0.3 * spread * (0.55 + 0.45 * growth) + 0.14 * growth + 0.14 * reach + 0.2 * overload + 0.16 * deaths;
  return clamp01(Math.max(base * (1 - 0.3 * decline), 0.85 * mandate) + 0.15 * mandate);
}

/** Threat level 0..5 (labels hud.threat.N). Before detection it never exceeds 1. */
export function threatLevel(view, tension = tensionOf(view)) {
  const nt = view?.national?.threat; if (nt && Number.isFinite(nt.level)) return Math.max(0, Math.min(5, Math.round(nt.level)));
  if (!view?.global?.detected) return view?.phase === 'signals' || tension > 0.05 ? 1 : 0;
  if (view.ended) return Math.min(5, 2 + Math.floor(tension * 3.999));
  return Math.min(5, 2 + Math.floor(clamp01(tension) * 3.999));
}

/** True when the visible epidemic is clearly receding (used for the "hope" palette and score). */
export function isReceding(view) {
  const nat = view?.national?.totals;
  if (nat && view.national.threat) { const r = nat.rt && typeof nat.rt === 'object' ? nat.rt.est : nat.rt; return Number.isFinite(r) && r < 0.95 && (nat.repCases || 0) > 50; }
  const g = view?.global;
  if (!g?.detected || !g.rt) return false;
  return g.rt.est < 0.95 && (g.doubling ? g.doubling.est < 0 : true) && g.repCases > 50;
}
