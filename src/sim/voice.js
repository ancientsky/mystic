// National-mode voice (round 4): in a national game every line the commander hears is about the home country and its
// sub-national nodes. Anything about another country is an OVERSEAS item: re-keyed to a clearly marked wording,
// tagged, and rationed. Also: the home epidemic stage (HUD phase label), the home threat reading, era-gated terms.
// No imports from the rest of the sim: util.js (emit) depends on this file.

/** Minimum days between two routine overseas items (news, signals, advice). Milestones and alerts always pass. */
export const OVERSEAS_GAP = 6;
const ABROAD = {
  'sim.news.first_case': 'first_case', 'sim.news.country_cases': 'country_cases', 'sim.news.hospital_overload': 'hospital_overload',
  'sim.news.lockdown_on': 'lockdown_on', 'sim.news.lockdown_off': 'lockdown_off', 'sim.news.border_closed': 'border_closed',
  'sim.news.country_cleared': 'country_cleared', 'sim.news.country_resurgence': 'country_resurgence', 'sim.news.coverup_exposed': 'coverup_exposed',
  'sim.news.coverup_found': 'coverup_exposed', 'sim.news.variant_detected': 'variant_detected', 'sim.news.outbreak_detected': 'outbreak_detected',
  'sim.news.ihr_notified': 'ihr_notified', 'sim.news.signal_confirmed': 'signal_confirmed', 'sim.news.signal_false': 'signal_false',
  'sim.ms.first_case': 'ms_first_case', 'sim.ms.first_death': 'ms_first_death', 'sim.ms.first_international': 'ms_first_international',
  'sim.ms.health_collapse': 'ms_health_collapse', 'sim.ms.country_contained': 'ms_country_contained', 'sim.ms.second_agent': 'ms_second_agent',
  'sim.nat.adv.verify_signal': 'adv_verify_signal',
};
const WORLD = {
  'sim.news.global_cases': 'global_cases', 'sim.news.global_deaths': 'global_deaths', 'sim.news.vax_coverage': 'vax_coverage',
  'sim.news.vaccine_world': 'vaccine_world', 'sim.news.pheic_declared': 'pheic_declared', 'sim.news.pheic_ended': 'pheic_ended',
};
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** Source keys that are re-worded when they concern another country / the world (documentation + tests). */
export const OVERSEAS_KEYS = { ...ABROAD, ...WORLD };
const ROUTINE = { news: 1, signal: 1, advisor: 1, team: 1 };

/**
 * Tag one outgoing SimEvent of a national game: ev.scope = 'home' | 'abroad' | 'world'; overseas items get
 * ev.overseas = true, ev.tagKey, ev.srcKey (the original key) and a marked key `sim.nat.abroad.*`.
 * Returns false when a routine overseas item must be dropped (rationing).
 */
export function natScope(state, ev) {
  const nat = state.nat;
  if (ev.scope === undefined || (ev.scope !== 'home' && ev.scope !== 'abroad' && ev.scope !== 'world')) {
    if (typeof ev.ci === 'number' && ev.ci >= 0) ev.scope = nat.hm[ev.ci] ? 'home' : 'abroad';
    else ev.scope = typeof ev.key === 'string' && has(WORLD, ev.key) ? 'world' : 'home';
  }
  if (ev.scope === 'home') return true;
  ev.overseas = true; ev.tagKey = 'sim.nat.tag.overseas';
  const k = typeof ev.key === 'string' ? ev.key : '';
  const to = has(ABROAD, k) ? ABROAD[k] : has(WORLD, k) ? WORLD[k] : k.startsWith('sim.signal.') ? 'signal' : null;
  if (to) { ev.srcKey = k; ev.key = 'sim.nat.abroad.' + to; }
  if (!ROUTINE[ev.type] || ev.sev === 'critical') return true;
  const o = nat.ovs || (nat.ovs = { day: -99, n: 0, cut: 0 });
  if (state.day - o.day < OVERSEAS_GAP) { o.cut++; return false; }
  o.day = state.day; o.n++;
  return true;
}

// ------------------------------------------------------------------------------------------------ home epidemic stage
export const NAT_STAGES = ['watch', 'imported', 'sporadic', 'community', 'widespread', 'receding', 'cleared'];
/**
 * The epidemiological stage of the home territory (what the HUD phase label shows in a national game):
 * watch (nothing at home yet) → imported (imported cases only) → sporadic (local chains, < 1 case per 100,000 a week)
 * → community (≥ 1) → widespread (≥ 50, or ≥ 10 with most counties affected) → receding (past the peak and falling)
 * → cleared (14 days without a local case).
 */
export function natStage(nat) {
  const a = nat.agg, inc7 = a.r7 * 7e5 / Math.max(1, nat.pop);
  if (a.rep === 0 && nat.impRep === 0) return 'watch';
  if (nat.phase < 2) return 'imported';
  if (nat.zeroDays >= 14) return 'cleared';
  if (nat.peakR7 > 3 && a.r7 < 0.5 * nat.peakR7 && a.r7 <= a.r21 * 1.02 && inc7 < 50) return 'receding';
  if (inc7 >= 50 || (inc7 >= 10 && a.affected >= 0.6 * nat.n)) return 'widespread';
  if (inc7 >= 1 || nat.phase >= 3) return 'community';
  return 'sporadic';
}

const c01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
/** Home threat reading: { scope: 'home', tension 0..1, level 0..5 } (same scale as the global threat badge). */
export function natThreat(state, rt) {
  const nat = state.nat, a = nat.agg, detected = state.detect.detectDay >= 0;
  const mandate = c01((0.45 - state.meters.conf) / 0.35);
  if (a.rep === 0 && nat.impRep === 0) {
    const t = c01((detected ? 0.12 : 0.04) + 0.5 * mandate);
    return { scope: 'home', tension: Math.round(t * 1000) / 1000, level: detected ? 1 : 0 };
  }
  const spread = c01(Math.log10(1 + a.r7 * 7) / 5), growth = c01(((rt ?? 1) - 0.95) / 1.1), decline = c01((0.98 - (rt ?? 1)) / 0.4);
  const reach = c01(a.affected / Math.max(1, nat.n)), overload = c01(a.overPop / 0.35), deaths = c01(Math.log10(1 + a.d7 * 7) / 4);
  const base = 0.1 + 0.3 * spread * (0.55 + 0.45 * growth) + 0.14 * growth + 0.14 * reach * spread + 0.2 * overload + 0.16 * deaths;
  const t = c01(Math.max(base * (1 - 0.3 * decline), 0.85 * mandate) + 0.15 * mandate);
  return { scope: 'home', tension: Math.round(t * 1000) / 1000, level: Math.min(5, 2 + Math.floor(t * 3.999)) };
}

// ------------------------------------------------------------------------------------------------ era-gated terms
/**
 * Institutions and terms that did not exist before a given year. `alt` lists what stood in their place (from, key);
 * with no alt the HUD should hide the element. All keys exist in the three sim locales.
 */
export const ERA_TERMS = [
  { id: 'who', since: 1948, key: 'sim.term.who', alt: [{ from: 1923, key: 'sim.term.who.lnho' }, { from: 1907, key: 'sim.term.who.oihp' }, { from: 0, key: 'sim.term.who.none' }] },
  { id: 'ihr', since: 1969, key: 'sim.term.ihr', alt: [{ from: 1951, key: 'sim.term.ihr.isr' }, { from: 1892, key: 'sim.term.ihr.conventions' }] },
  { id: 'pheic', since: 2007, key: 'sim.term.pheic', alt: [] },
  { id: 'emergencyCommittee', since: 2007, key: 'sim.term.emergency_committee', alt: [] },
  { id: 'goarn', since: 2000, key: 'sim.term.goarn', alt: [] },
  { id: 'sevenOneSeven', since: 2021, key: 'sim.term.717', alt: [] },
  { id: 'infodemic', since: 2003, key: 'sim.term.infodemic', alt: [{ from: 0, key: 'sim.term.infodemic.rumour' }] },
  { id: 'genomics', since: 1995, key: 'sim.term.genomics', alt: [] },
  { id: 'pcr', since: 1986, key: 'sim.term.pcr', alt: [{ from: 1933, key: 'sim.term.pcr.culture' }] },
  { id: 'antivirals', since: 1966, key: 'sim.term.antivirals', alt: [] },
  { id: 'icu', since: 1953, key: 'sim.term.icu', alt: [] },
  { id: 'fluVaccine', since: 1945, key: 'sim.term.flu_vaccine', alt: [] },
];
/** { [id]: { available, since, key (the wording to show, or null = hide), modernKey } } for a calendar year. */
export function eraTerms(year) {
  const out = {};
  for (const t of ERA_TERMS) {
    const ok = !(year > 0) || year >= t.since;
    let key = t.key;
    if (!ok) { key = null; for (const a of t.alt) if (year >= a.from) { key = a.key; break; } }
    out[t.id] = { available: ok, since: t.since, key, modernKey: t.key };
  }
  return out;
}
