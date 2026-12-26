// End-to-end: a merged world (TWN replaced by its 22 nodes) runs in the real engine with all Taiwan events.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { buildTaiwan } from '../../src/data/taiwan/index.js';
import { ALL_TAIWAN_EVENTS } from '../../src/data/taiwan/events-all.js';
import { COORDINATION_EVENTS, COORDINATION_BY_REGION } from '../../src/data/taiwan/events-coordination/index.js';
import { TW_METERS } from '../../src/data/taiwan/dsl.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';

/** Reference merge for the integrator: drop TWN, append 22 nodes, route its foreign links to the port counties. */
export function mergeWorld(world, tw) {
  const cut = world.byId.TWN, keep = world.countries.filter((c) => c.id !== 'TWN'), base = keep.length;
  const at = (i) => (i > cut ? i - 1 : i);
  const countries = [...keep.map((c) => ({ ...c, neighbors: c.neighbors.filter((n) => n !== 'TWN') })), ...tw.nodes];
  const byId = Object.fromEntries(countries.map((c, i) => [c.id, i]));
  const total = tw.ports.reduce((a, p) => a + p.arrivals, 0);
  const link = (list) => list.flatMap(([a, b, w]) => {
    if (a !== cut && b !== cut) return [[at(a), at(b), w]];
    const o = at(a === cut ? b : a);
    return tw.ports.filter((p) => p.arrivals / total > 0.01).map((p) => [o, base + p.ci, (w * p.arrivals) / total]);
  });
  const own = (list) => list.map(([a, b, w]) => [a + base, b + base, w]);
  const regions = {};
  for (const [k, r] of Object.entries(world.regions)) regions[k] = { ...r, members: r.members.filter((i) => i !== cut).map(at) };
  for (const [k, r] of Object.entries(tw.regions)) regions[k] = { ...r, members: r.members.map((i) => i + base) };
  return { countries, byId, cities: [], airports: [], regions, links: {
    air: [...link(world.links.air), ...own(tw.links.air)], land: [...link(world.links.land), ...own(tw.links.commute), ...own(tw.links.rail), ...own(tw.links.sea)] } };
}

test('all events load, fire and resolve in the engine', async () => {
  const geo = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url), 'utf8'));
  const world = mergeWorld(await bestWorld(), buildTaiwan(geo));
  const { defs, locales } = toEventDefs(ALL_TAIWAN_EVENTS, { posting: 'tw_east' });
  const fired = new Set();
  for (const [scenarioId, phase] of [['sarsx', 0], ['sarsx', 3], ['sarsx', 5], ['dengue', 3], ['measles', 2]]) {
    const st = sim.createGame(world, { seed: `tw-${scenarioId}-${phase}`, scenarioId, difficulty: 'officer', mode: 'national', home: 'TWN', extraEvents: defs });
    assert.deepEqual(st.xevSkipped ?? [], []);
    for (const m of TW_METERS) st.flags[`tw.m.${m.id}`] = m.init;
    st.flags['tw.phase'] = phase; st.flags['tw.month'] = 6;
    for (let d = 0; d < 300 && !st.ended; d++) {
      sim.step(st, world);
      for (const p of [...st.pendingDecisions]) {
        const id = p.eventId ?? p.event ?? p.def ?? p.id; const def = defs.find((x) => x.id === id);
        if (def) { fired.add(def.id); assert.ok(locales.ja[def.titleKey]); }
        const choices = def ? def.choices : [...sim.CORE_EVENTS, ...sim.NATIONAL_EVENTS].find((x) => x.id === id).choices;
        assert.ok(choices.some((c) => sim.resolveDecision(st, world, p.id, c.id).ok), `${id}: no choice can be taken`);
      }
      for (const m of TW_METERS) assert.ok(Number.isFinite(st.flags[`tw.m.${m.id}`]), m.id);
    }
    sim.deserialize(sim.serialize(st));
  }
  console.log(`engine smoke: ${fired.size} distinct Taiwan events fired`);
  assert.ok(fired.size >= 15, `only ${fired.size} fired`);
});

test('relationship and agreement flags open the gated coordination events in the engine', async () => {
  const world = mergeWorld(await bestWorld(), buildTaiwan(JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url), 'utf8'))));
  const { defs } = toEventDefs(COORDINATION_EVENTS), regions = Object.keys(COORDINATION_BY_REGION).map((r) => r.slice(3));
  const gate = (d) => JSON.stringify(d.when), agreed = COORDINATION_EVENTS.flatMap((e) => e.choices.flatMap((c) => c.sets));
  const play = (rel, flags) => {
    const st = sim.createGame(world, { seed: `rel${rel}`, scenarioId: 'sarsx', difficulty: 'officer', mode: 'national', home: 'TWN', extraEvents: defs }), fired = new Set();
    for (let d = 0; d < 400 && !st.ended; d++) {
      for (const r of regions) st.flags[`tw.rel.${r}`] = rel;
      for (const f of flags) st.flags[`tw.f.${f}`] = 1;
      st.flags['tw.phase'] = 4; st.flags['tw.month'] = 8;
      sim.step(st, world);
      for (const p of [...st.pendingDecisions]) {
        const def = defs.find((x) => x.id === p.eventId), choices = (def ?? sim.CORE_EVENTS.find((x) => x.id === p.eventId)).choices;
        if (def) fired.add(def);
        assert.ok(choices.some((c) => sim.resolveDecision(st, world, p.id, c.id).ok));
      }
    }
    return [...fired];
  };
  const warm = play(3, agreed), cold = play(-3, []);
  assert.ok(warm.length && cold.length, 'coordination events fire');
  assert.ok(warm.some((d) => /tw\.rel\.\w+","op":">="|tw\.f\.co_/.test(gate(d))), 'a payoff or callback fires');
  assert.ok(cold.some((d) => /tw\.rel\.\w+","op":"<="/.test(gate(d))), 'a cold event fires');
  // agreements reached during the cold run may legitimately open callbacks, so only the relationship gates are checked
  assert.ok(!cold.some((d) => /tw\.rel\.\w+","op":">="/.test(gate(d))) && !warm.some((d) => /tw\.rel\.\w+","op":"<="/.test(gate(d))), 'gates hold');
});
