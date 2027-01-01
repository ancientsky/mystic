// The reward layer during a run: three goals within reach, field experience for what an order led to (not for giving it), a bonus for wide work that holds, and the
// half-time reading. No DOM and no clock of its own: the caller passes the view, the orders so far and the seconds of play. See docs/META_API.md.
import { ABILITIES, fieldsOf } from './abilities.js';

const fin = Number.isFinite; const near = (v, d = 0) => (fin(v) ? v : d);
/** What a goal can see. orders / decisions: the run's own timeline entries. */
export function readRun(view, { timeline = [], panels = {}, openedAt = 0 } = {}) {
  const v = view ?? {}; const orders = timeline.filter((e) => e.kind === 'action'); const fields = {}; for (const id of ABILITIES) fields[id] = 0; for (const e of orders) for (const id of fieldsOf(e.type)) fields[id]++;
  const told = timeline.filter((e) => e.kind === 'decision' && e.why); const hit = (e) => { const c = v.countries?.find?.((x) => x.id === (e.country ?? e.ci)); return !c || (c.repCases ?? c.cases ?? 1) > 0; };
  return { conf: near(v.meters?.confidence, null), by: { lives: near(v.global?.newCases7, null), trust: near(v.meters?.trust, null), economy: near(v.meters?.economy, null), partners: near(v.meters?.confidence, null) }, reasoned: told.length, lastWhy: told.at(-1)?.why ?? null,
    finished: timeline.filter((e) => e.kind === 'tech_done').length, researching: near(v.resources?.researchActive), teamsNear: orders.filter((e) => e.type === 'team.deploy' && hit(e)).length,
    day: near(v.day), detected: !!v.global?.detected, affected: near(v.global?.countriesAffected), rt: v.global?.rt ?? null, trust: near(v.meters?.trust, null), info: near(v.meters?.infodemic, null), overload: near(v.global?.hospitalsOverloaded), coverage: near(v.global?.vaccine?.coverage), vaccine: !!v.global?.vaccine?.ready, idle: near(v.resources?.teamsIdle), slots: near(v.resources?.researchSlots) - near(v.resources?.researchActive), signals: (v.signals ?? []).filter((x) => x.status === 'new').length,
    orders, fields, verified: orders.filter((e) => e.type === 'intel.verify').length, teams: orders.filter((e) => e.type === 'team.deploy').length, briefs: orders.filter((e) => e.type === 'comms.briefing' || e.type === 'nat.brief').length, desks: Object.keys(panels).length, decisions: timeline.filter((e) => e.kind === 'decision').length, national: v.mode === 'national', openedAt };
}
/** id: { ability, xp, when(r), base(r), value(r, g) → progress, max(r) } */
const more = (key) => ({ base: (r) => r[key], value: (r, g) => r[key] - g.base });
/** A meter that moves by a point or two in a fortnight has held. */
const SLACK = 0.02;
const kept = (key) => (r, was) => was == null || r[key] == null || r[key] >= was - SLACK;
/** Two steps: give the order, then see whether the thing it is for has held `hold` days later. If not, the goal waits for the next order. */
const follow = ({ did, hold, read, ok }) => { const n = typeof did === 'function' ? did : (r) => r[did];
  return { max: () => 2, base: n, value: (r, g) => {
    if (!g.mark) { if (!(n(r) > g.base)) return 0; g.mark = { day: r.day, was: read(r) }; return 1; }
    if (r.day - g.mark.day < hold) return 1; if (ok(r, g.mark.was)) return 2; g.base = n(r); g.mark = null; return 0; } }; };
const POOL = {
  verify: { ability: 'reason', xp: 12, when: (r) => r.signals > 0, max: (r) => Math.min(2, r.signals), ...more('verified') },
  teams: { ability: 'detect', xp: 14, when: (r) => !r.national && r.detected && r.idle > 0, ...follow({ did: 'teamsNear', hold: 14, read: (r) => r.rt, ok: (r, was) => r.rt == null || r.rt <= Math.max(1, was ?? 1) }) },
  brief: { ability: 'comms', xp: 12, when: (r) => r.detected && r.trust != null && !r.orders.some((e) => (e.type === 'comms.briefing' || e.type === 'nat.brief') && e.day > r.day - 7), ...follow({ did: 'briefs', hold: 7, read: (r) => r.trust, ok: kept('trust') }) },
  rumour: { ability: 'comms', xp: 18, when: (r) => r.info > 0.25, max: () => 5, base: (r) => r.info, value: (r, g) => Math.floor((g.base - r.info) * 100) },
  trust: { ability: 'comms', xp: 18, when: (r) => r.trust != null && r.trust < 0.6 && r.day > 5, max: () => 3, base: (r) => r.trust, value: (r, g) => Math.floor((r.trust - g.base) * 100) },
  rt: { ability: 'crisis', xp: 25, when: (r) => r.rt > 1.05 && r.affected > 0, max: () => 100, base: (r) => r.rt, value: (r, g) => Math.round(100 * (g.base - r.rt) / (g.base - 1)) },
  beds: { ability: 'care', xp: 22, when: (r) => r.overload > 0, max: (r) => Math.max(1, Math.ceil(r.overload / 2)), base: (r) => r.overload, value: (r, g) => g.base - r.overload },
  support: { ability: 'care', xp: 14, when: (r) => r.detected && r.affected > 0, ...follow({ did: (r) => r.fields.care, hold: 14, read: (r) => r.overload, ok: (r, was) => r.overload <= was }) },
  lab: { ability: 'science', xp: 16, when: (r) => !r.national && r.day > 1 && (r.slots > 0 || r.researching > 0), max: () => 1, ...more('finished') },
  doses: { ability: 'science', xp: 20, when: (r) => r.vaccine && r.coverage < 0.7, max: () => 5, base: (r) => r.coverage, value: (r, g) => Math.floor((r.coverage - g.base) * 100) },
  partners: { ability: 'govern', xp: 14, when: (r) => r.day > 3 && r.conf != null, ...follow({ did: (r) => r.fields.govern, hold: 14, read: (r) => r.conf, ok: kept('conf') }) },
  fair: { ability: 'equity', xp: 14, when: (r) => r.detected && r.trust != null, ...follow({ did: (r) => r.fields.equity, hold: 14, read: (r) => r.trust, ok: kept('trust') }) },
  reason: { ability: 'crisis', xp: 16, when: (r) => r.day > 2, ...follow({ did: 'reasoned', hold: 14, read: (r) => ({ why: r.lastWhy, v: r.by[r.lastWhy] ?? null }), ok: (r, was) => was.v == null || r.by[was.why] == null || (was.why === 'lives' ? r.by.lives <= was.v : r.by[was.why] >= was.v - SLACK) }) },
};
export const GOAL_IDS = Object.keys(POOL);
/** Days before an unfinished goal steps aside. It costs nothing: goals are offers. */
export const GOAL_DAYS = 45;
export const VARIETY = { fields: 5, days: 21, every: 45, xp: 20 };
export const HALF_TIME = { from: 12 * 60, until: 15 * 60, last: 30 * 60 };
/** Most field experience a run can bank (record.js caps it again). */
export const FIELD_CAP = 400;
const rot = (s) => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };

export function createGoals({ seed = '' } = {}) {
  const st = { list: [], done: 0, recent: [], varietyDay: -999, variety: 0, bank: 0, queue: [], halftime: false, track: [], byAbility: {} };
  const award = ({ id = 'goal', ability = null, amount = 0, note = null } = {}) => { const n = Math.min(Math.max(0, Math.round(Number(amount) || 0)), 60, FIELD_CAP - st.bank); if (!n) return 0; st.bank += n; if (ABILITIES.includes(ability)) st.byAbility[ability] = (st.byAbility[ability] ?? 0) + n; st.queue.push({ id: String(id).slice(0, 40), ability: ABILITIES.includes(ability) ? ability : null, xp: n, note }); return n; };
  function pick(r) {
    const active = new Set(st.list.map((g) => g.id)); const used = new Set(st.list.map((g) => g.ability));
    const open = GOAL_IDS.filter((id) => !active.has(id) && !st.recent.includes(id) && POOL[id].when(r)); if (!open.length) return null;
    // urgent matters first, then fields nobody has touched yet, then a stable shuffle so two runs do not feel the same
    const rank = (id) => (['beds', 'rt', 'rumour', 'verify'].includes(id) ? 0 : 4) + (used.has(POOL[id].ability) ? 3 : 0) + Math.min(3, r.fields[POOL[id].ability] / 3) + (rot(`${seed}:${st.done}:${id}`) % 100) / 60;
    const id = open.sort((a, b) => rank(a) - rank(b))[0]; const d = POOL[id]; return { id, ability: d.ability, xp: d.xp, base: d.base(r), max: d.max(r), start: r.day, value: 0, done: false };
  }
  return {
    state: st, award,
    /** Bring goals up to date. → goals completed by this call */
    update(r) {
      const finished = [];
      for (const g of st.list) { if (g.done) continue; g.value = Math.max(0, Math.min(g.max, near(POOL[g.id].value(r, g)))); if (g.value >= g.max) { g.done = true; g.doneDay = r.day; st.done++; finished.push(g); award({ id: `goal.${g.id}`, ability: g.ability, amount: g.xp }); } }
      st.list = st.list.filter((g) => { const keep = g.done ? r.day - g.doneDay < 3 : r.day - g.start < GOAL_DAYS; if (!keep) st.recent = [...st.recent, g.id].slice(-4); return keep; });
      while (st.list.length < 3) { const g = pick(r); if (!g) break; st.list.push(g); }
      const span = r.orders.filter((e) => e.day > r.day - VARIETY.days && e.day > st.varietyDay); const kinds = new Set(span.map((e) => fieldsOf(e.type)[0]).filter(Boolean));
      // wide work pays only when things have held since: infections no longer growing faster, or people trusting no less
      st.track = [...st.track.filter((x) => x.day > r.day - VARIETY.days - 2 && x.day < r.day), { day: r.day, rt: r.rt, trust: r.trust }]; const then = st.track[0];
      const held = r.day - then.day >= VARIETY.days - 7 && (r.rt != null ? r.rt <= 1 || (then.rt != null && r.rt < then.rt) : kept('trust')(r, then.trust));
      if (held && kinds.size >= VARIETY.fields && r.day - st.varietyDay >= VARIETY.every) { st.varietyDay = r.day; st.variety++; award({ id: 'variety', ability: 'crisis', amount: VARIETY.xp }); finished.push({ id: 'variety', ability: 'crisis', xp: VARIETY.xp, max: VARIETY.fields, value: VARIETY.fields, done: true }); }
      return finished;
    },
    current: () => st.list.map(({ id, ability, xp, value, max, done, start }) => ({ id, ability, xp, value, max, done, frac: max ? Math.min(1, value / max) : 1, labelKey: `meta.goal.${id}`, params: { n: max }, since: start })),
    /** Everything earned since the last call, one line per ability. */
    drain() { const q = st.queue; st.queue = []; const by = {}; for (const x of q) { const k = x.ability ?? 'other'; by[k] = (by[k] ?? 0) + x.xp; } return { total: q.reduce((a, x) => a + x.xp, 0), by, items: q }; },
    /** Due once, between minute 12 and 15 of real play if the moment is calm, and no later than minute 30. */
    halfTimeDue: (seconds) => !st.halftime && seconds >= HALF_TIME.from && seconds < HALF_TIME.last,
    markHalfTime() { st.halftime = true; },
  };
}
/** Field experience for things that go well, from the event stream: event → { id, ability, amount } | null */
export function xpForEvent(ev) {
  if (!ev || typeof ev !== 'object') return null;
  if (ev.type === 'objective' && ev.status === 'done') return { id: 'objective', ability: 'govern', amount: 12 };
  if (ev.type === 'tech' && ev.ok) return { id: 'tech', ability: 'science', amount: 8 };
  if (ev.cine === 'identified') return { id: 'identified', ability: 'reason', amount: 15 };
  if (ev.key === 'sim.news.country_cleared') return { id: 'cleared', ability: 'crisis', amount: 10 };
  if (ev.key === 'sim.news.early_response_complete') return { id: 'seven17', ability: 'detect', amount: 20 };
  return null;
}
/** Not the time for a reward: somebody has just died in numbers, a hospital has failed, a team member is lost. */
export const isGrim = (ev) => !!ev && (ev.cine === 'ending' || /death|collapse|overload|overwhelm|lost|mass_|fallen|memorial|funeral/.test(`${ev.key ?? ''}`) || (ev.sev === 'critical' && ev.type !== 'decision' && ev.cine !== 'identified'));
