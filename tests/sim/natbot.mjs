// Scripted national-mode players used by tests and balance runs (not a test file itself).
import { readFileSync } from 'node:fs';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import { buildTaiwan } from '../../src/data/taiwan/index.js';

let cached = null;
/** The real world with TWN replaced by its 22 counties (built once). */
export async function taiwanWorld() {
  if (!cached) {
    const geo = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url), 'utf8'));
    const base = await bestWorld(), tw = buildTaiwan(geo);
    cached = { base, tw, world: sim.composeNationalWorld(base, tw) };
  }
  return cached;
}
/**
 * Reference recipe: the Taiwan content pack → engine config (what a campaign runner passes to createGame and, for the
 * `content` part, again to deserialize). `objectives` are optional hand-converted ObjectiveDefs.
 */
export async function taiwanConfig(scenarioId, extra = {}) {
  const [{ toEventDefs }, EA, SD, CAL, AD, ED, DSL] = await Promise.all(['adapter', 'events-all', 'scenarios-draft', 'calendar', 'actions-draft', 'endings-draft', 'dsl']
    .map((f) => import(`../../src/data/taiwan/${f}.js`)));
  const sc = SD.TAIWAN_SCENARIOS.find((x) => x.id === scenarioId);
  const pfx = 'tw';
  const content = {
    extraEvents: toEventDefs(EA.ALL_TAIWAN_EVENTS, { homeScope: 'home' }).defs,
    extraActions: AD.TAIWAN_ACTIONS,                     // draft shape is accepted as is
    extraEndings: ED.TAIWAN_ENDINGS,
    extraObjectives: extra.objectives || [],
  };
  const calendar = CAL.FESTIVALS.map((f) => ({ id: f.id, before: f.before, after: f.after, mobility: f.mobility,
    ...(f.solar ? { solar: f.solar } : { dates: Object.fromEntries(Object.entries(CAL.LUNAR_DATES).filter(([, v]) => v[f.lunar]).map(([y, v]) => [y, v[f.lunar]])) }) }));
  const { iso, flags, ...start } = sc.start;
  return {
    config: { scenarioId: sc.simScenario === 'cholera' && scenarioId === 'tw.sc.summer_classroom' ? 'ev71' : sc.simScenario, mode: 'national', home: 'TWN', startISO: iso, flagPrefix: pfx,
      meters: DSL.TW_METERS.map((m) => ({ id: m.id, init: m.init, good: m.good, name: m.name })), calendar,
      start: { ...start, flags: Object.fromEntries((flags || []).map((f) => [`${pfx}.f.${f}`, 1])), ...(['measles', 'nipah'].includes(sc.simScenario) ? { maxDays: 120 } : {}) },
      pacing: { gap: [4, 7] }, ...content },
    content, draft: sc,
  };
}
const act = (st, w, a) => sim.applyAction(st, w, a).ok;
function decide(st, w, pick) {
  for (const p of [...st.pendingDecisions]) {
    const v = sim.getView(st, w).pendingDecisions.find((x) => x.id === p.id);
    const open = v.choices.filter((c) => c.available);
    if (!open.length) { sim.resolveDecision(st, w, p.id, v.choices[0]?.id); continue; }
    sim.resolveDecision(st, w, p.id, (pick ? pick(open, v) : open[0]).id);
  }
}
const HOME = { kind: 'home' };
/** Strategies: 'passive' | 'eliminate' | 'mitigate' | 'open' (no border, alert follows criteria late). */
export function playNational(world, cfg, strategy, opts = {}) {
  const st = sim.createGame(world, { difficulty: 'officer', mode: 'national', home: 'TWN', ...cfg });
  const maxDays = opts.days || 900, log = [];
  for (let d = 0; d < maxDays && !st.ended; d++) {
    natTick(st, world, strategy, d);
    sim.step(st, world);
    decide(st, world, opts.pick);
    if (opts.onDay) opts.onDay(st, d);
    const out = sim.drainOutbox(st);
    if (opts.events) for (const e of out) log.push(e);
  }
  return { st, log, summary: sim.summarize(st, world) };
}
/** A per-day national bot (strategy passive | open | mitigate | eliminate): `const tick = natBot('mitigate'); tick(state, world)`. */
export function natBot(strategy) { return (st, world) => natTick(st, world, strategy, st.day); }
function natTick(st, world, strategy, d) {
  {
    if (strategy !== 'passive') {
      const n = st.nat, v = d % 7 === 0 ? sim.getView(st, world).national : null, det = st.detect.detectDay >= 0;
      if (d === 1) { act(st, world, { type: 'surv.upgrade', program: 'border' }); act(st, world, { type: 'surv.upgrade', program: 'labnet' }); act(st, world, { type: 'nat.supply.production' }); }
      const exit = n.agg.vax >= 0.45 && n.vx.given > 0;
      if (det && strategy === 'eliminate' && exit) {                                  // the way out: vaccinated, reopen in steps
        if (n.strategy !== 'coexist') act(st, world, { type: 'nat.strategy', strategy: 'coexist' });
        if (d % 21 === 0 && Object.values(n.border.tiers).some((t) => t > 0)) act(st, world, { type: 'nat.border.tier', region: 'all', tier: Math.max(0, Math.max(...Object.values(n.border.tiers)) - 1) });
        if (v) { const cur = v.alert.level, want = Math.max(0, Math.min(3, v.alert.suggested)); if (want !== cur) act(st, world, { type: 'nat.alert', scope: HOME, level: want > cur ? want : cur - 1 }); }
      }
      if (det && strategy === 'eliminate' && !exit) {
        if (n.strategy === 'none') act(st, world, { type: 'nat.strategy', strategy: 'zero' });
        const tier = st.main.tot.r7 > 3000 && n.agg.vax < 0.5 ? 3 : 2;
        if (Object.values(n.border.tiers).some((t) => t !== tier)) act(st, world, { type: 'nat.border.tier', region: 'all', tier });
        if (n.border.test < 2) act(st, world, { type: 'nat.border.testing', level: 2 });
        if (n.border.crew < 1) act(st, world, { type: 'nat.border.crew', level: 1 });
        if (v) {
          if (v.border.load > 0.8) act(st, world, { type: 'nat.border.hotels' });
          if (v.tracing.load > 0.5 || d < 60) act(st, world, { type: 'nat.trace.hire' });
          if (v.tracing.load > 1) act(st, world, { type: 'nat.trace.mobilise' });
          const want = Math.min(4, v.alert.suggested + (v.totals.newCases7 > 400 && v.alert.suggested >= 3 ? 1 : 0)), cur = v.alert.level;
          if (want > cur || (want < cur && (v.totals.zeroDays > 10 || want <= cur - 2))) { act(st, world, { type: 'nat.local.summit' }); act(st, world, { type: 'nat.alert', scope: HOME, level: want > cur ? want : cur - 1 }); }
          if (v.isolation.facilityShare < 0.9) act(st, world, { type: 'nat.iso.expand' });
          if (!n.iso.pay) act(st, world, { type: 'nat.iso.compensate', on: 1 });
        }
      }
      if (det && strategy === 'mitigate') {
        if (Object.values(n.border.tiers).some((t) => t < 1) && n.strategy !== 'coexist') act(st, world, { type: 'nat.border.tier', region: 'all', tier: 1 });
        if (n.border.test < 1) act(st, world, { type: 'nat.border.testing', level: 1 });
        if (v) {
          const want = Math.max(0, v.alert.suggested - (v.totals.vaxCoverage > 0.6 ? 1 : 0)), cur = v.alert.level;
          if (want !== cur) act(st, world, { type: 'nat.alert', scope: HOME, level: want > cur ? want : cur - 1 });
          if (v.totals.hospLoad > 0.6) { for (const r of v.isolation.wards) act(st, world, { type: 'nat.beds.wards', region: r.region }); act(st, world, { type: 'nat.beds.transfer' }); }
          if (v.tracing.load > 0.7 && d < 200) act(st, world, { type: 'nat.trace.hire' });
          if (n.strategy !== 'coexist' && v.totals.vaxCoverage >= 0.65) { act(st, world, { type: 'nat.strategy', strategy: 'coexist' }); act(st, world, { type: 'nat.border.tier', region: 'all', tier: 0 }); }
          if (v.supplies.gauge < 40) act(st, world, { type: 'nat.supply.ration', on: 1 });
          if (v.totals.economy < 0.9) act(st, world, { type: 'nat.relief' });
        }
      }
      if (det && strategy === 'open' && v) { const cur = v.alert.level; if (v.alert.suggested > cur + 1) act(st, world, { type: 'nat.alert', scope: HOME, level: cur + 1 }); }
      if (det && strategy !== 'open' && d % 10 === 3) {
        act(st, world, { type: 'nat.vax.order', source: 'a' }); act(st, world, { type: 'nat.vax.order', source: 'b' });
        if (n.sup.antiv === 0) act(st, world, { type: 'nat.supply.antivirals' });
        if (st.res.funds < 60) act(st, world, { type: 'nat.budget.special' });
        if (d % 30 === 3) act(st, world, { type: 'nat.ly.report' });
      }
      if (det && sim.getView(st, world).national.briefing.dueIn <= 0) act(st, world, { type: 'nat.brief', stance: 'candid' });
    }
  }
}
