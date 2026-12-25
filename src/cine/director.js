// Decides which SimEvents become cutscenes. Pure bookkeeping, no DOM.
const MILLION = 1e6;
export function createDirector(app) {
  let s;
  const reset = () => { s = { played: new Set(), lastDay: -99, origin: null, year: 0, cleared: 0 }; };
  reset();
  const once = (k) => { if (s.played.has(k)) return false; s.played.add(k); return true; };
  /**
   * cueForEvent(ev, view) → { id, ctx } | null. Feed it every SimEvent, in order. Big moments always play once; ordinary
   * milestones are dropped when another scene ran in the last 12 days, so a run never turns into a slideshow.
   */
  function cueForEvent(ev, view) {
    if (!ev || typeof ev !== 'object') return null;
    const base = { ci: ev.ci, country: ev.params?.country, day: ev.day ?? view?.day, startISO: view?.startISO };
    const key = String(ev.key ?? ''); const major = (id, ctx) => { s.lastDay = base.day; return { id, ctx: { ...base, ...ctx } }; };
    const minor = (id, ctx, k = id) => (base.day - s.lastDay < 12 || !once(k) ? null : major(id, ctx));
    if (ev.type === 'end') return { id: `ending:${ev.endingId}`, ctx: {} };
    if (ev.cine === 'detection') { s.origin = ev.ci; return once('first-case') ? major('first-case') : null; }
    if (ev.cine === 'identified') return minor('milestone:identified', { agent: ev.params?.agent, ci: undefined });
    if (ev.cine === 'pheic') return once('pheic') ? major('pheic', { n: ev.params?.countries }) : null;
    if (ev.cine === 'variant' || ev.type === 'variant') return s.played.has('variant') ? minor('variant', { n: ev.params?.n }, `variant${ev.strain}`) : (once('variant'), major('variant', { n: ev.params?.n }));
    if (key === 'sim.news.vaccine_approved') return once('vaccine-approved') ? major('vaccine-approved', { tech: ev.params?.tech }) : null;
    if (key === 'sim.news.first_case' && s.origin != null && ev.ci !== s.origin) return once('spread-intl') ? major('spread-intl', { from: app?.world?.countries?.[s.origin]?.id, to: app?.world?.countries?.[ev.ci]?.id }) : null;
    if (key === 'sim.news.global_deaths' && ev.params?.n === MILLION) return once('million-deaths') ? major('milestone:million-deaths', { n: MILLION }) : null;
    if (key === 'sim.news.hospital_overload') return minor('milestone:health-collapse', {});
    if (key === 'sim.news.country_cleared') return minor('milestone:contained', {});
    if (key === 'sim.news.pheic_ended') return minor('milestone:pheic-ended', {});
    return null;
  }
  /** Call once per day: returns the anniversary scene when a year has passed since day 0. */
  function cueForDay(day, view) {
    if (!(day > 0) || day % 365 !== 0 || !once(`year${day / 365}`)) return null;
    s.lastDay = day; return { id: 'milestone:anniversary', ctx: { day, startISO: view?.startISO } };
  }
  return { cueForEvent, cueForDay, resetDirector: reset };
}
