// Pacing helpers: periodic situation reports, a memorable statistic for each, and the "what now?" hint. Pure.
export const SITREP_INTERVAL = 30;

/** Numbers frozen at the previous report so the next one can show what changed. */
export function snapshot(view) {
  const g = view.global;
  return { day: view.day, cases: g.repCases || 0, deaths: g.repDeaths || 0, countries: g.countriesAffected || 0, saved: g.livesSaved?.est || 0,
    done: view.objectivesDone || 0, failed: view.objectivesFailed || 0, trust: view.meters.trust, conf: view.meters.confidence };
}

/** A report is due every SITREP_INTERVAL days once an outbreak has been detected, never while a decision is pending. */
export function sitrepDue(view, lastSitrep, interval = SITREP_INTERVAL) {
  if (!view?.global?.detected || view.ended || view.blocked) return false;
  const since = view.day - Math.max(lastSitrep ?? -1, view.sevenOneSeven?.detected ?? 0);
  return since >= interval;
}

const SAVED_TIERS = [[100, null], [1000, 't0'], [20000, 't1'], [100000, 't2'], [1000000, 't3'], [Infinity, 't4']];
/** One line worth remembering: { key, params }. */
export function memorableStat(view) {
  const g = view.global; const saved = g.livesSaved?.est || 0;
  if (saved >= 100) { const tier = SAVED_TIERS.find(([max]) => saved < max)[1]; return { key: `hud.sitrep.stat.saved.${tier}`, params: { n: saved } }; }
  if (g.doubling && g.doubling.est < 0) return { key: 'hud.sitrep.stat.halving', params: { days: Math.round(-g.doubling.est) } };
  if (g.doubling && g.doubling.est > 0 && g.doubling.est < 60) return { key: 'hud.sitrep.stat.doubling', params: { days: Math.round(g.doubling.est) } };
  if (g.countriesAffected <= 1 && g.detected) return { key: 'hud.sitrep.stat.contained', params: { days: view.day - (view.sevenOneSeven.detected ?? 0) } };
  return { key: 'hud.sitrep.stat.day', params: { days: view.day - (view.sevenOneSeven.detected ?? 0), countries: g.countriesAffected || 0 } };
}

/** Period summary for the situation-report modal. */
export function sitrepData(view, base) {
  const now = snapshot(view); const b = base || { ...now, day: view.sevenOneSeven?.detected ?? 0, cases: 0, deaths: 0, countries: 0, saved: 0, done: 0, failed: 0 };
  return {
    from: b.day, to: now.day, now,
    delta: { cases: now.cases - b.cases, deaths: now.deaths - b.deaths, countries: now.countries - b.countries, saved: now.saved - b.saved,
      done: now.done - b.done, failed: now.failed - b.failed, trust: now.trust - b.trust, conf: now.conf - b.conf },
    stat: memorableStat(view),
  };
}

/** Standing guidance when the sim offers no objective: { key, params?, panel } (panel = HUD panel id that helps). */
export function nextStep(view) {
  const g = view.global;
  if (!g.detected) {
    if (view.signals.some((s) => s.status === 'new')) return { key: 'hud.next.verify', panel: 'intel' };
    let lv = 0; for (const k of Object.keys(view.surveillance)) lv += view.surveillance[k].level + (view.surveillance[k].building ? 1 : 0);
    return lv < 4 ? { key: 'hud.next.surveil', panel: 'surveillance' } : { key: 'hud.next.watch', panel: 'intel' };
  }
  if (!view.pathogen.identified) return { key: 'hud.next.identify', panel: 'tech' };
  if (view.resources.teamsIdle > 0 && g.newCases7 > 0) return { key: 'hud.next.deploy', params: { n: view.resources.teamsIdle }, panel: 'teams' };
  if (view.resources.researchActive < view.resources.researchSlots) return { key: 'hud.next.research', panel: 'tech' };
  return { key: 'hud.next.hold', panel: 'log' };
}

/**
 * "What should I do now?": one to three concrete next steps for this exact situation, most urgent first.
 * → [{ key, params?, panel, why }] — `panel` is a HUD panel or desk id the step jumps to. Works for the global game
 * and for national campaigns (view.national); a campaign may put its own steps in front (plugin.nextSteps(view)).
 */
export function nextSteps(view, { name = (c) => c?.id || '' } = {}) {
  const out = []; const g = view.global || {}; const r = view.resources || {}; const n = view.national;
  const add = (key, panel, params) => { if (out.length < 3 && !out.some((x) => x.key === key)) out.push({ key, panel, params: params || {} }); };
  if (n) {
    const a = n.alert || {}; const t = n.totals || {};
    if ((a.suggested ?? 0) > (a.level ?? 0)) add('pace.next.alert', 'nat-command', { n: a.suggested });
    if ((n.tracing?.load ?? 0) > 0.8) add('pace.next.tracing', 'nat-border', { pct: Math.round(n.tracing.load * 100) });
    const ward = (n.isolation?.wards || []).slice().sort((x, y) => (y.load || 0) - (x.load || 0))[0];
    if (ward && ward.load > 0.75) add('pace.next.ward', 'nat-care', { region: ward.name, pct: Math.round(ward.load * 100) });
    if ((n.supplies?.gauge ?? 100) < 35) add('pace.next.supplies', 'nat-care', { n: Math.round(n.supplies.gauge) });
    if ((t.trust ?? 1) < 0.45) add('pace.next.trust', 'nat-command', { pct: Math.round(t.trust * 100) });
    if ((a.level ?? 0) > (a.suggested ?? 0) && (t.zeroDays ?? 0) > 10) add('pace.next.ease', 'nat-command', { n: t.zeroDays });
    if (!g.detected) add('pace.next.border', 'nat-border');
    if (r.researchActive < r.researchSlots) add('hud.next.research', 'tech');
    if (!out.length) add('pace.next.brief', 'nat-command');
    return out;
  }
  if (!g.detected) {
    if ((view.signals || []).some((s) => s.status === 'new')) add('hud.next.verify', 'intel');
    let lv = 0; for (const k of Object.keys(view.surveillance || {})) lv += view.surveillance[k].level + (view.surveillance[k].building ? 1 : 0);
    if (lv < 4) add('hud.next.surveil', 'surveillance');
    if (r.researchActive < r.researchSlots) add('hud.next.research', 'tech');
    if (!out.length) add('hud.next.watch', 'intel');
    return out;
  }
  if (!view.pathogen?.identified) add('hud.next.identify', 'tech');
  const hot = (view.countries || []).filter((c) => c.newCases7 > 0).sort((x, y) => y.newCases7 - x.newCases7)[0];
  if (r.teamsIdle > 0 && hot) add('pace.next.deploy', 'teams', { n: r.teamsIdle, country: name(hot), cases: hot.newCases7 });
  if ((g.hospitalsOverloaded || 0) > 0) add('pace.next.hospitals', 'health', { n: g.hospitalsOverloaded });
  if ((view.meters?.trust ?? 1) < 0.45) add('pace.next.trustGlobal', 'comms', { pct: Math.round(view.meters.trust * 100) });
  if ((view.meters?.infodemic ?? 0) > 0.5) add('pace.next.infodemic', 'comms', { pct: Math.round(view.meters.infodemic * 100) });
  if (g.vaccine?.ready && (g.vaccine.coverage ?? 0) < 0.4) add('pace.next.vaccine', 'research', { pct: Math.round((g.vaccine.coverage || 0) * 100) });
  if (r.researchActive < r.researchSlots) add('hud.next.research', 'tech');
  if (g.pheic && g.pheic.declaredDay < 0 && (g.countriesAffected || 0) >= 3) add('pace.next.pheic', 'governance', { n: g.countriesAffected });
  if (!out.length) add('hud.next.hold', 'log');
  return out;
}
