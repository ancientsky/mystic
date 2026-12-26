// Decides which moments of a run become cutscenes. Pure bookkeeping, no DOM. The rule is restraint: turning points always
// play, everything else needs an empty stretch behind it (about four game weeks), and nothing plays twice in a run.
const MILLION = 1e6;
/** Days of quiet a scene needs: [turning point, big moment, everything else] by the player's "cinematic frequency". */
export const SPACING = { full: [0, 0, 28], reduced: [0, 28, 70], essential: [0, Infinity, Infinity] };

/**
 * Which of the director's stock scenes a story campaign may show. They speak of confirmed tests, named pathogens and national borders; a campaign
 * that hides the agent, replays the record or plays inside one country allows only the scenes that claim none of that. A campaign may use this as its
 * plugin's `cineFilter`: (cue) => app.cine.fits('abroad', cue).
 */
const FITS = { unknown: /^(set:(first-death|peak|turn|lockdown-night)|milestone:(health-collapse|million-deaths))$/, history: /^set:(first-death|peak|turn)$/, abroad: /^set:(first-death|peak|turn)$/ }; FITS.phantom = FITS.unknown;
export const fits = (campaign, cue) => { const id = String((typeof cue === 'string' ? cue : cue?.id) ?? ''); return !!id && (Object.hasOwn(FITS, String(campaign)) ? FITS[campaign].test(id) : true); };

export function createDirector(app, { frequency = () => 'full' } = {}) {
  let s;
  const reset = () => { s = { played: new Set(), lastDay: -99, origin: null, top: 0, topDay: 0, act: 1, actDay: 0, turnDay: null, vaxDay: null, route: [] }; };
  reset();
  const done = (k) => s.played.has(k);
  /** weight: 0 turning point, 1 big moment, 2 the rest. Marks the scene only when it really plays. */
  function take(weight, day, id, ctx, k = id) {
    if (done(k) || (weight && day - s.lastDay < SPACING[frequency()][weight])) return null;
    s.played.add(k); s.lastDay = day; return { id, ctx };
  }
  /** cueForEvent(ev, view) → { id, ctx } | null. Feed it every SimEvent, in order. */
  function cueForEvent(ev, view) {
    if (!ev || typeof ev !== 'object') return null;
    const day = ev.day ?? view?.day ?? 0; const base = { ci: ev.ci, country: ev.params?.country, day, startISO: view?.startISO }; const key = String(ev.key ?? '');
    if (ev.ci != null && (ev.cine === 'detection' || key === 'sim.news.first_case' || /first_(case|international)$/.test(ev.milestone ?? ''))) { const id = app?.world?.countries?.[ev.ci]?.id; if (id && !s.route.includes(id) && s.route.length < 24) s.route.push(id); }
    const go = (w, id, ctx, k) => take(w, day, id, { ...base, ...ctx }, k);
    if (ev.type === 'end') return { id: `ending:${ev.endingId}`, ctx: {} };
    if (ev.cine === 'detection') { s.origin = ev.ci; return go(0, 'first-case'); }
    if (ev.cine === 'identified') return go(2, 'milestone:identified', { agent: ev.params?.agent, ci: undefined });
    if (ev.cine === 'pheic') return go(0, 'pheic', { n: ev.params?.countries });
    if (ev.cine === 'variant' || ev.type === 'variant') return done('variant') ? go(2, 'variant', { n: ev.params?.n }, `variant${ev.strain}`) : go(1, 'variant', { n: ev.params?.n });
    if (ev.milestone === 'first_death') return go(0, 'set:first-death');
    if (ev.milestone === 'first_local_case') return go(0, 'set:local-case');
    if (key === 'sim.news.vaccine_approved') { const c = go(1, 'vaccine-approved', { tech: ev.params?.tech }); s.vaxDay = day; return c; }
    if (/^sim\.nat\.news\.doses_arrived$/.test(key)) return go(1, 'set:first-shipment');
    if (key === 'sim.news.first_case' && s.origin != null && ev.ci !== s.origin) return go(1, 'spread-intl', { from: app?.world?.countries?.[s.origin]?.id, to: app?.world?.countries?.[ev.ci]?.id });
    if (key === 'sim.news.global_deaths' && ev.params?.n === MILLION) return go(0, 'milestone:million-deaths', { n: MILLION });
    if (key === 'sim.news.lockdown_on') return go(2, 'set:lockdown-night');
    if (/^sim\.news\.coverup_(found|exposed)$/.test(key)) return go(2, 'set:whistleblower');
    if (key === 'sim.news.hospital_overload' || ev.milestone === 'health_collapse') return go(2, 'milestone:health-collapse');
    if (key === 'sim.news.country_cleared') return go(2, 'milestone:contained');
    if (key === 'sim.news.pheic_ended') return go(2, 'milestone:pheic-ended');
    return null;
  }
  /** Call once per day. Reads the crest, the turn, the first doses and the act breaks out of the public view. */
  function cueForDay(day, view) {
    if (!(day > 0)) return null;
    const base = { day, startISO: view?.startISO }; const g = view?.global;
    if (day % 365 === 0) { const c = take(1, day, 'milestone:anniversary', base, `year${day / 365}`); if (c) return c; }
    if (!g || view.ended) return null;
    const w = g.newCases7 ?? 0; const R = g.rt?.est; if (w >= s.top) { s.top = w; s.topDay = day; }
    if (g.vaccine?.ready && g.vaccine.coverage > 0.002 && (s.vaxDay == null || day - s.vaxDay >= 10)) { const c = take(1, day, 'set:first-shipment', base); if (c) return c; }
    if (s.top >= 2000 && R != null) {
      // the crest: growth has stopped, the line has not bent yet; the turn: a week clearly below the best (that is, worst) one
      if (R < 1.06 && R > 0.94 && w > s.top * 0.88) { const c = take(2, day, 'set:peak', base); if (c) return c; }
      if (R < 0.93 && w < s.top * 0.86 && day - s.topDay >= 7) { const c = take(1, day, 'set:turn', base); if (c) { s.turnDay = day; s.actDay = Math.max(s.actDay, day); return c; } }
    }
    const n = s.act; const next = n < 2 && (g.countriesAffected ?? 0) >= 10 ? 2 : n < 3 && n >= 2 && day - s.actDay >= 60 && (g.repDeaths ?? 0) >= 1e4 ? 3 : n < 4 && s.turnDay != null && day - s.turnDay >= 45 ? 4 : 0;
    if (next) { const c = take(2, day, `act:${next}`, { ...base, route: s.route.slice() }); if (c) { s.act = next; s.actDay = day; return c; } }
    return null;
  }
  return { fits, cueForEvent, cueForDay, resetDirector: reset, /** Countries in the order their first cases were reported. */ routeSoFar: () => s.route.slice() };
}
