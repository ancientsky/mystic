// Authoring helpers for the global-campaign decision events. Everything they return is plain JSON-able data
// (see docs/SIM_API.md §8), so events survive a save untouched. Locale keys follow
//   events.<id>.title · .body · .c.<choice> (label) · .h.<choice> (hint) · .n.<name> (news line)

/** Define an event. Content here belongs to the global campaign, and most dilemmas come once per game. */
export const ev = (id, o) => Object.freeze({
  id, titleKey: `events.${id}.title`, bodyKey: `events.${id}.body`, modes: ['global'], once: true, ...o,
  choices: (o.choices || []).map((c) => ({ labelKey: `events.${id}.c.${c.id}`, hintKey: `events.${id}.h.${c.id}`, ...c })),
});
/** A chained event: never drawn at random, only reached through followUp / trigger. */
export const link = (id, o) => ev(id, { weight: 0, major: true, ...o });
export const c = (id, effects = [], o = {}) => ({ id, effects, ...o });
export const cost = (funds = 0, pc = 0) => ({ cost: { ...(funds ? { funds } : {}), ...(pc ? { pc } : {}) } });
export const then = (id, delay) => ({ followUp: { id, delay } });

// --- conditions
export const V = (v, op, x) => ({ v, op, x });
export const and = (...all) => ({ all });
export const or = (...any) => ({ any });
export const not = (x) => ({ not: x });
export const flagged = (flag, x) => (x === undefined ? { flag } : { flag, op: '>=', x });
export const tag = (t) => ({ tag: t });
export const sc = (...ids) => or(...ids.map((id) => V('scenario', '==', id)));
export const picked = (event, ...ids) => or(...ids.map((is) => ({ choice: event, is })));
export const tech = (id, st = 'done') => ({ tech: id, st });

export const DET = V('detected', '==', 1);
export const KNOWN = V('identified', '==', 1);
export const since = (n) => V('daysSinceDetection', '>=', n);
export const until = (n) => V('daysSinceDetection', '<=', n);
export const spread = (n) => V('countriesAffected', '>=', n);
/** The curve is falling and the emergency is old enough for people to start looking back. */
export const EBBING = and(since(75), V('rt', '<', 1));
/** An event-specific vaccine developed during this game (not a pre-existing licensed one). */
export const NEW_VAX = and(V('vaxReady', '==', 1), flagged('ownVaccine'));
export const VX = ['vx.mrna', 'vx.vector', 'vx.inact', 'vx.protein'];
export const TRIALS = or(...VX.map((id) => tech(id, 'active')));
/** Pandemic-scale respiratory agents (including a respiratory Disease X once it has been characterised). */
export const RESP = and(KNOWN, tag('respiratory'), or(tag('pandemic'), tag('unknown')));
export const HEMO = and(KNOWN, tag('hemorrhagic'), not(tag('vector')));
export const WATER = and(KNOWN, tag('enteric'), or(tag('waterborne'), tag('unknown')));
export const VECTOR = and(KNOWN, tag('vector'));

/** Country target: conditions, then optionally how to choose among the matches. */
export const at = (where, pick = 'random', by) => ({ target: { kind: 'country', where, pick, ...(by ? { by } : {}) } });
export const SICK = V('t.repCases', '>', 0);
export const POOR = V('t.income', '>=', 4);
export const RICH = V('t.income', '<=', 2);
export const big = (n) => V('t.pop', '>', n);

// --- effects
export const add = (v, x, scope) => (scope ? { op: 'add', v, x, scope } : { op: 'add', v, x });
export const flag = (name, x = 1) => ({ op: 'flag', name, x });
export const tally = (name, x = 1) => ({ op: 'flag', name, x, add: true });
export const maybe = (p, yes, no = []) => ({ op: 'chance', p, then: yes, else: no });
export const news = (id, name, sev = 'info') => ({ op: 'news', key: `events.${id}.n.${name}`, sev });
export const seed = (x, scope) => (scope ? { op: 'seed', x, scope } : { op: 'seed', x });
export const npi = (id, level, days, scope) => ({ op: 'npi', npi: id, level, days, ...(scope ? { scope } : {}) });
export const grant = (k, days, scope) => ({ op: 'grant', k, days, ...(scope ? { scope } : {}) });
export const queue = (id, delay) => ({ op: 'trigger', id, delay });
export const income = (mode, days) => ({ op: 'income', mode, days });
export const vax = (o) => ({ op: 'vax', ...o });
export const surv = (id, x) => ({ op: 'surv', id, x });
export const team = (x) => ({ op: 'team', x });
export const progress = (id, x) => ({ op: 'tech', id, do: 'progress', x });
export const setback = (id, x) => ({ op: 'tech', id, do: 'setback', x });
export const trials = (dir, x) => VX.map((id) => ({ op: 'tech', id, do: dir, x }));
export const reveal = { op: 'reveal' };
export const conceal = { op: 'conceal' };

// --- the ledgers: running totals that the aftermath inquiry (and future endings) read
/** Told the truth when it was expensive. */
export const candour = (x = 1) => tally('gl_candour', x);
/** Stayed quiet, softened, delayed or looked away. */
export const silence = (x = 1) => tally('gl_silence', x);
/** Chose those at the back of the queue. */
export const equity = (x = 1) => tally('gl_equity', x);
/** Bought speed by skipping a safeguard. */
export const shortcut = (x = 1) => tally('gl_shortcuts', x);
/** Owes a powerful friend. */
export const favour = (x = 1) => tally('gl_favours', x);
/** Colleagues lost in the field. */
export const fallen = (x = 1) => tally('gl_fallen', x);
