// Integration against the real world dataset (src/data/world) + the performance budget. Skips gracefully when
// the data module is not present yet.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { loadRealWorld, makeSyntheticWorld } from './fixture.mjs';
import { sensibleBot, passiveBot, resolveAll, runGame } from './bot.mjs';

const real = await loadRealWorld();
const skip = real ? false : 'src/data/world/index.js not available';

function perf(world, scenarioId, days) {
  const st = sim.createGame(world, { seed: 'perf', scenarioId, difficulty: 'officer', doctrine: 'geneva' });
  const bot = sensibleBot();
  for (let d = 0; d < 60; d++) { bot(st, world); sim.step(st, world); }                         // warm-up + get the epidemic going
  let stepMs = 0, n = 0;                                                                           // CPU time, so parallel test files do not skew it
  for (let d = 0; d < days && !st.ended; d++) {
    bot(st, world);
    const t0 = process.cpuUsage(); const ok = sim.step(st, world); const u = process.cpuUsage(t0); stepMs += (u.user + u.system) / 1000;
    if (ok) n++;
    sim.drainOutbox(st);
  }
  return { avg: stepMs / Math.max(1, n), n };
}

// 共用的 CI 機器比開發機慢且吵：在 CI 只擋數量級的退化，4 ms 的預算留給本機。
const BUDGET_MS = process.env.CI ? 16 : 4;
test('performance: step() averages < 4 ms incl. shadow simulation (synthetic 176-node world)', () => {
  const world = makeSyntheticWorld();
  const a = perf(world, 'sarsx', 400), b = perf(world, 'cholera', 300);
  console.log(`synthetic: sarsx ${a.avg.toFixed(2)} ms/step over ${a.n} days · cholera ${b.avg.toFixed(2)} ms/step over ${b.n} days`);
  assert.ok(a.avg < BUDGET_MS, 'sarsx ' + a.avg); assert.ok(b.avg < BUDGET_MS, 'cholera ' + b.avg);
});

test('real world: schema is what the engine expects', { skip }, () => {
  assert.ok(real.countries.length >= 150);
  for (const c of real.countries) { assert.equal(typeof c.id, 'string'); assert.ok(c.pop > 0, c.id); assert.equal(real.byId[c.id] >= 0, true); }
  for (const s of Object.values(sim.SCENARIOS)) for (const [cid] of s.origins || []) assert.ok(cid in real.byId, `${s.id} origin ${cid} exists in the world`);
  for (const d of Object.values(sim.DOCTRINES)) assert.ok(d.hq in real.byId, `doctrine HQ ${d.hq}`);
});

test('real world: performance budget on the pandemic scenario', { skip }, () => {
  const a = perf(real, 'sarsx', 500), b = perf(real, 'fluh5', 400);
  console.log(`real world (${real.countries.length} nodes): sarsx ${a.avg.toFixed(2)} ms/step · fluh5 ${b.avg.toFixed(2)} ms/step`);
  assert.ok(a.avg < BUDGET_MS, 'sarsx ' + a.avg); assert.ok(b.avg < BUDGET_MS, 'fluh5 ' + b.avg);
});

test('real world: determinism, conservation and view integrity', { skip }, () => {
  const run = () => { const st = sim.createGame(real, { seed: 'rw', scenarioId: 'diseasex', difficulty: 'officer', doctrine: 'taipei' }); const bot = sensibleBot(); for (let d = 0; d < 200 && !st.ended; d++) { bot(st, real); sim.step(st, real); } return st; };
  const a = run(), b = run();
  assert.equal(JSON.stringify(a), JSON.stringify(b));
  for (const core of [a.main, a.shadow]) for (let i = 0; i < real.countries.length; i++) assert.equal(sim.corePopulation(core, i), Math.max(1000, Math.round(real.countries[i].pop)));   // the engine floors node size at 1,000
  const v = sim.getView(a, real);
  assert.equal(v.countries.length, real.countries.length);
  assert.ok(v.history.days.length > 0);
  const again = sim.deserialize(sim.serialize(a));
  for (let d = 0; d < 30; d++) { for (const s of [a, again]) { resolveAll(s, real); sim.step(s, real); } }
  assert.equal(JSON.stringify(a), JSON.stringify(again));
});

test('real world balance: a thoughtful bot wins most scenarios on officer, passivity never does', { skip }, () => {
  let wins = 0, total = 0; const rows = [];
  for (const scenarioId of Object.keys(sim.SCENARIOS)) {
    const cfg = { seed: 'bal', scenarioId, difficulty: 'officer', doctrine: 'geneva' };
    const b = runGame(real, cfg, sensibleBot()), p = runGame(real, cfg, passiveBot());
    total++; if (b.summary.won) wins++;
    rows.push(`${scenarioId.padEnd(9)} bot: day ${String(b.state.day).padStart(4)} ${b.summary.endingId.padEnd(13)} ${b.summary.grade} ${String(b.summary.score).padStart(3)} deaths ${b.summary.deaths.actual} / cf ${b.summary.deaths.counterfactual} · passive: day ${p.state.day} ${p.summary.endingId} ${p.summary.grade} ${p.summary.score}`);
    assert.equal(p.summary.won, false, scenarioId + ': passivity must lose');
    assert.ok(b.summary.score > p.summary.score, scenarioId + ': bot outscores passivity');
    assert.ok(b.summary.deaths.actual < b.summary.deaths.counterfactual, scenarioId + ': bot saves lives against the counterfactual');
  }
  console.log(rows.join('\n'));
  assert.ok(wins >= total * 0.65, `bot wins ${wins}/${total}`);
});
