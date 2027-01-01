// The five-minute exercise: three decisions on the real engine, always from the same start, then what came of them.
// Pure logic (no DOM). Nothing here is saved, ranked or counted: the run lives and dies on this page.
import * as sim from '../../sim/index.js';

export const DRILL_SEED = 'TRAINING-H';
const CONFIG = { seed: DRILL_SEED, scenarioId: 'sarsx', difficulty: 'cadet', doctrine: 'geneva' };
/** Every run is read on the same day, so that an early detection is compared with a late one fairly. */
export const END_DAY = 80;
const WATCH = 60;
const scope = (s) => { const c = s.detect.originSeen; return c >= 0 ? c : 0; };
/** Each option: the orders it gives, as the player would give them in an operation. */
export const DECISIONS = [
  { id: 'prepare', days: null, options: [
    { id: 'surv', icon: 'radar', orders: () => [{ type: 'surv.upgrade', program: 'ebs' }, { type: 'surv.upgrade', program: 'labnet' }] },
    { id: 'border', icon: 'shield', orders: () => [{ type: 'surv.upgrade', program: 'border' }] },
    { id: 'save', icon: 'coins', orders: () => [] }] },
  { id: 'respond', days: 21, options: [
    { id: 'team', icon: 'users', orders: (s, w) => { const country = w.countries[scope(s)].id; return sim.getView(s, w).teams.filter((t) => t.status === 'idle').slice(0, 2).map((t, i) => ({ type: 'team.deploy', team: t.id, country, task: i ? 'trace' : 'investigate' })); } },
    { id: 'measures', icon: 'hospital', orders: (s, w) => [{ type: 'npi.posture', scope: { kind: 'country', id: w.countries[scope(s)].id }, posture: 'targeted' }] },
    { id: 'travel', icon: 'globe', orders: () => [{ type: 'travel.advisory', level: 2 }] }] },
  { id: 'public', until: END_DAY, options: [
    { id: 'open', icon: 'message', orders: () => [{ type: 'comms.briefing' }, { type: 'comms.transparency' }] },
    { id: 'lock', icon: 'lock', orders: () => [{ type: 'npi.posture', scope: { kind: 'global' }, posture: 'lockdown' }] },
    { id: 'hold', icon: 'clock', orders: () => [] }] },
];
const optionOf = (i, id) => DECISIONS[i].options.find((o) => o.id === id);

/** Play on. Anything else that lands on the desk is settled by the staff the same way every time: the last choice that can be made. */
function run(state, world, days, stop) {
  for (let i = 0; i < days && !state.ended; i++) {
    for (let guard = 0; state.pendingDecisions.length && guard < 20; guard++) {
      const d = sim.getView(state, world).pendingDecisions[0]; const ids = (d?.choices ?? d?.options ?? []).map((c) => c.id);
      if (!ids.reverse().some((c) => sim.resolveDecision(state, world, state.pendingDecisions[0].id ?? state.pendingDecisions[0].uid, c)?.ok)) return;
    }
    sim.step(state, world); if (stop?.(state)) return;
  }
}
function mark(state, world) {
  const v = sim.getView(state, world); const t = sim.getTruth(state, world).totals;
  return { day: v.day, detectDay: state.detect.detectDay, country: state.detect.originSeen, reported: v.global.repCases, deaths: v.global.repDeaths, countries: v.global.countriesAffected, trust: v.meters?.trust ?? null, funds: v.resources.funds, pc: v.resources.pc, infected: Math.round(t.cum), died: Math.round(t.dead) };
}
/** Play the exercise with the choices made so far. → { marks: [start, after 1, after 2, after 3], costs, refused } */
export function playDrill(world, choices) {
  const state = sim.createGame(world, { ...CONFIG }); const marks = [mark(state, world)]; const costs = []; const refused = [];
  choices.forEach((id, i) => {
    const cost = { funds: 0, pc: 0 }; costs.push(cost);
    for (const a of optionOf(i, id)?.orders(state, world) ?? []) { const p = sim.previewAction(state, world, a); const r = sim.applyAction(state, world, a); if (r.ok) { cost.funds += p.cost?.funds || 0; cost.pc += p.cost?.pc || 0; } else refused.push(a.type); }
    if (i === 0) run(state, world, WATCH, (s) => s.detect.detectDay >= 0); else run(state, world, DECISIONS[i].days ?? DECISIONS[i].until - state.day);
    marks.push(mark(state, world));
  });
  return { marks, costs, refused };
}
/** What an option would cost, asked of the engine at that point of the exercise. */
export const priceOf = (world, before, id) => playDrill(world, [...before, id]).costs.at(-1);
/** One decision changed at a time, the others as played: what each option led to by the end, and the same start with no orders at all. */
export function compare(world, choices) {
  return { rows: DECISIONS.map((d, i) => d.options.map((o) => { const c = [...choices]; c[i] = o.id; const r = playDrill(world, c); return { id: o.id, chosen: choices[i] === o.id, cost: r.costs[i], end: r.marks.at(-1), next: r.marks[i + 1] }; })), none: playDrill(world, ['save', '', 'hold']).marks.at(-1) };
}
