// Core engine guarantees: determinism, conservation, save/load, robustness, fog of war, API contracts.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import * as sim from '../../src/sim/index.js';
import { makeSyntheticWorld } from './fixture.mjs';
import { sensibleBot, passiveBot, resolveAll, runGame } from './bot.mjs';

const world = makeSyntheticWorld();
const hash = (state) => crypto.createHash('sha1').update(JSON.stringify(state)).digest('hex');
const cfg = (o = {}) => ({ seed: 'unit', scenarioId: 'sarsx', difficulty: 'officer', doctrine: 'geneva', ...o });
function play(state, days, bot) { for (let d = 0; d < days && !state.ended; d++) { if (bot) bot(state, world); else resolveAll(state, world); sim.step(state, world); } }

test('exports the contract surface', () => {
  for (const fn of ['createGame', 'step', 'applyAction', 'listActions', 'getView', 'getTruth', 'drainOutbox', 'resolveDecision', 'summarize', 'serialize', 'deserialize', 'validateEventDef'])
    assert.equal(typeof sim[fn], 'function', fn);
  for (const k of ['SCENARIOS', 'DOCTRINES', 'DIFFICULTIES', 'ACTION_CATALOG', 'TECH_TREE', 'ENDINGS', 'PERKS']) assert.ok(sim[k], k);
  assert.ok(Object.keys(sim.SCENARIOS).length >= 11);
  assert.ok(sim.SCENARIOS.diseasex.randomized);
  for (const s of Object.values(sim.SCENARIOS)) assert.ok(Array.isArray(s.sources) && s.sources.length >= 3, s.id + ' sources');
  assert.equal(Object.keys(sim.DOCTRINES).length, 5);
  assert.ok(Object.keys(sim.ENDINGS).length >= 12);
});

test('state is plain JSON', () => {
  const st = sim.createGame(world, cfg()); play(st, 40, sensibleBot());
  assert.deepEqual(JSON.parse(JSON.stringify(st)), st);
});

test('determinism: same seed + same actions → identical state hash', () => {
  const run = () => { const st = sim.createGame(world, cfg({ seed: 'det-1' })); play(st, 150, sensibleBot()); return hash(st); };
  assert.equal(run(), run());
  const other = sim.createGame(world, cfg({ seed: 'det-2' })); play(other, 150, sensibleBot());
  assert.notEqual(hash(other), run());
});

test('no player actions → main and shadow world lines stay identical until an event diverges them', () => {
  const st = sim.createGame(world, cfg({ seed: 'twin' }));
  st.events.nextAt = 1e9; st.objectives.nextAt = 1e9;
  for (let d = 0; d < 120; d++) sim.step(st, world);
  assert.equal(st.main.tot.dead, st.shadow.tot.dead);
  assert.deepEqual(st.main.S, st.shadow.S);
});

test('population is conserved in every node on both world lines', () => {
  for (const scenarioId of ['sarsx', 'measles', 'cholera', 'ebola']) {
    const st = sim.createGame(world, cfg({ scenarioId, seed: 'cons' }));
    const bot = sensibleBot();
    for (let d = 0; d < 260 && !st.ended; d++) {
      bot(st, world); sim.step(st, world);
      if (d % 20 === 0 || d === 259) for (const core of [st.main, st.shadow]) for (let i = 0; i < world.countries.length; i++) assert.equal(sim.corePopulation(core, i), world.countries[i].pop, `${scenarioId} day ${d} node ${i}`);
    }
  }
});

test('save / load round-trip mid-game continues identically', () => {
  const a = sim.createGame(world, cfg({ seed: 'save' })); const botA = sensibleBot();
  play(a, 90, botA);
  const str = sim.serialize(a);
  const b = sim.deserialize(str);
  assert.equal(hash(a), hash(b));
  // continue both with fresh, memoryless decision handling
  for (let d = 0; d < 80; d++) { for (const s of [a, b]) { resolveAll(s, world); sim.step(s, world); } }
  assert.equal(hash(a), hash(b));
  assert.ok(str.length < 3e6, 'save size ' + str.length);
});

test('deserialize rejects malformed input safely', () => {
  const st = sim.createGame(world, cfg()); play(st, 10);
  const good = sim.serialize(st);
  const bad = [null, 42, '', 'not json', '{}', '[]', '{"format":"mystic-sim","version":999,"state":{}}', good.slice(0, good.length / 2),
    good.replace('"format":"mystic-sim"', '"format":"other"'),
    good.replace('"state":{', '"state":{"__proto__":{"polluted":1},'),
    JSON.stringify({ format: 'mystic-sim', version: 1, state: { ...JSON.parse(good).state, main: { S: [1] } } }),
    JSON.stringify({ format: 'mystic-sim', version: 1, state: { ...JSON.parse(good).state, hqCi: 99999 } }),
    JSON.stringify({ format: 'mystic-sim', version: 1, state: { ...JSON.parse(good).state, config: { ...st.config, scenarioId: 'constructor' } } }),
    'x'.repeat(9 * 1024 * 1024)];
  for (const b of bad) assert.throws(() => sim.deserialize(b), /sim\.save\.invalid/);
  const tampered = JSON.parse(good); tampered.state.main.S[3] = -5;
  assert.throws(() => sim.deserialize(JSON.stringify(tampered)), /sim\.save\.invalid/);
  const t2 = JSON.parse(good); t2.state.teams[0].ci = 1e6;
  assert.throws(() => sim.deserialize(JSON.stringify(t2)), /sim\.save\.invalid/);
  assert.equal(({}).polluted, undefined);
  assert.doesNotThrow(() => sim.deserialize(good));
});

test('history is downsampled for long games', () => {
  const st = sim.createGame(world, cfg({ scenarioId: 'mers', seed: 'hist' }));
  for (let d = 0; d < 700 && !st.ended; d++) { resolveAll(st, world); st.meters.conf = 0.7; sim.step(st, world); }
  assert.ok(st.hist.d.length < 520, 'history length ' + st.hist.d.length);
  assert.equal(st.hist.w.reduce((a, b) => a + b, 0), st.day);
  for (const k of Object.keys(st.hist)) assert.equal(st.hist[k].length, st.hist.d.length);
});

test('createGame validates config; applyAction never throws on garbage', () => {
  assert.throws(() => sim.createGame(world, { scenarioId: 'nope' }), /bad_config/);
  assert.throws(() => sim.createGame(world, { scenarioId: '__proto__' }), /bad_config/);
  assert.throws(() => sim.createGame(world, cfg({ difficulty: 'toString' })), /bad_config/);
  const st = sim.createGame(world, cfg());
  for (const a of [null, undefined, 5, 'x', {}, { type: 'nope' }, { type: 'team.deploy' }, { type: 'team.deploy', team: 1, country: '__proto__', task: 'trace' }, { type: 'npi.posture', scope: { kind: 'region', id: 'constructor' }, posture: 'strict' },
    { type: 'rd.start', tech: 'toString' }, { type: 'surv.upgrade', program: 'constructor' }, { type: 'npi.recommend', scope: null, npi: 'masks', level: 9 }, { type: 'intel.verify', signal: {} }]) {
    const r = sim.applyAction(st, world, a);
    assert.equal(r.ok, false); assert.match(r.reason, /^sim\.reason\./);
  }
  assert.equal(sim.resolveDecision(st, world, 999, 'x').ok, false);
});

test('actions: costs, cooldowns, prerequisites, availability listing', () => {
  const st = sim.createGame(world, cfg());
  const f0 = st.res.funds;
  assert.ok(sim.applyAction(st, world, { type: 'surv.upgrade', program: 'ebs' }).ok);
  assert.ok(st.res.funds < f0);
  assert.equal(sim.applyAction(st, world, { type: 'surv.upgrade', program: 'ebs' }).reason, 'sim.reason.in_progress');
  assert.equal(sim.applyAction(st, world, { type: 'gov.pheic' }).reason, 'sim.reason.need_committee');
  assert.equal(sim.applyAction(st, world, { type: 'npi.posture', scope: { kind: 'global' }, posture: 'strict' }).reason, 'sim.reason.need_detection');
  assert.ok(sim.applyAction(st, world, { type: 'comms.briefing' }).ok);
  assert.equal(sim.applyAction(st, world, { type: 'comms.briefing' }).reason, 'sim.reason.cooldown');
  const list = sim.listActions(st, world, { kind: 'country', id: world.countries[5].id });
  assert.equal(list.length, sim.ACTION_CATALOG.length + sim.GENOMICS_ACTIONS.length);   // the genomic bench is listed in every game (genomics.js)
  for (const d of list) { assert.equal(typeof d.available, 'boolean'); if (!d.available && !d.needsTarget) assert.match(d.reason, /^sim\.reason\./, d.id); assert.ok(d.cost && Number.isFinite(d.cost.funds)); }
  const rd = list.find((d) => d.id === 'rd.start'); assert.ok(rd.options.length > 5);
  st.res.funds = 0;
  assert.equal(sim.applyAction(st, world, { type: 'surv.upgrade', program: 'labnet' }).reason, 'sim.reason.no_funds');
  const pv = sim.previewAction(st, world, { type: 'team.hire' }); assert.equal(pv.ok, false);
});

test('fog of war: the view never exposes ground truth', () => {
  const st = sim.createGame(world, cfg({ scenarioId: 'diseasex', seed: 'fog' }));
  const v0 = sim.getView(st, world);
  assert.equal(v0.global.detected, false); assert.equal(v0.pathogen.identified, false); assert.equal(v0.global.repCases, 0);
  assert.ok(st.main.tot.cum > 0, 'infections exist before detection');
  const json = JSON.stringify(v0);
  for (const key of ['"S":', '"cum"', 'catDeaths', '"ifrPoor"', '"real"', '"con"']) assert.ok(!json.includes(key), 'view leaks ' + key);
  play(st, 120, sensibleBot());
  const v = sim.getView(st, world), truth = sim.getTruth(st, world);
  assert.ok(v.global.repCases <= truth.totals.cum);
  assert.ok(v.global.repCases < truth.totals.cum, 'under-ascertainment');
  if (v.pathogen.r0) { assert.ok(v.pathogen.r0.lo <= v.pathogen.r0.est && v.pathogen.r0.est <= v.pathogen.r0.hi); }
  for (const c of v.countries) { assert.ok(c.layers.infection >= 0 && c.layers.infection <= 1); assert.ok(c.intel >= 0 && c.intel <= 3); }
  assert.ok(!JSON.stringify(v).includes('"real"'));
});

test('surveillance investment narrows confidence intervals', () => {
  const mk = (invest) => {
    const st = sim.createGame(world, cfg({ seed: 'ci', doctrine: 'atlanta' }));
    if (invest) { st.surv.sentinel = 3; st.surv.wastewater = 3; st.surv.labnet = 3; }
    for (let d = 0; d < 110; d++) { resolveAll(st, world); sim.step(st, world); }
    return sim.getView(st, world).global.rt;
  };
  const a = mk(false), b = mk(true);
  assert.ok(a && b, 'rt estimates exist');
  assert.ok((b.hi - b.lo) / b.est < (a.hi - a.lo) / a.est, 'CI narrower with investment');
});

test('7-1-7 metrics are tracked', () => {
  const st = sim.createGame(world, cfg({ scenarioId: 'ebola', seed: '717' })); play(st, 80, sensibleBot());
  const s = sim.summarize(st, world).sevenOneSeven;
  assert.ok(s.detectDays != null && s.detectDays >= 0);
  assert.ok(s.respondDays != null && s.respondDays <= 14);
  assert.equal(typeof s.met.detect, 'boolean');
});

test('outbox emits keys + params only, decisions block time', () => {
  const st = sim.createGame(world, cfg({ seed: 'outbox' }));
  let sawDecision = false, blocked = false;
  for (let d = 0; d < 200 && !st.ended; d++) {
    if (st.pendingDecisions.length) { sawDecision = true; const day = st.day; assert.equal(sim.step(st, world), false); assert.equal(st.day, day); blocked = true;
      const dec = sim.getView(st, world).pendingDecisions[0]; assert.ok(dec.choices.length >= 2); assert.ok(dec.choices.some((c) => c.available));
      assert.ok(sim.resolveDecision(st, world, dec.id, dec.choices.find((c) => c.available).id).ok); }
    sim.step(st, world);
    for (const ev of sim.drainOutbox(st)) { assert.equal(typeof ev.type, 'string'); assert.match(ev.key, /^(sim|events)\./); assert.equal(typeof ev.day, 'number'); }
  }
  assert.ok(sawDecision && blocked);
  assert.equal(st.outbox.length, 0);
});

test('generic nodes: a world with subnational units and national mode runs', () => {
  const w = makeSyntheticWorld();
  const tw = w.byId.TWN; const base = w.countries[tw];
  const extra = ['TWN-N', 'TWN-S'].map((id, k) => ({ ...base, id, parent: 'TWN', pop: Math.round(base.pop * (k ? 0.45 : 0.55)), gdp: base.gdp / 2, neighbors: [k ? 'TWN-N' : 'TWN-S'] }));
  w.countries.splice(tw, 1, ...extra);
  w.byId = Object.create(null); w.countries.forEach((c, i) => { w.byId[c.id] = i; });
  w.links = { air: [], land: [[tw, tw + 1, 0.9]] };
  for (let i = 0; i < w.countries.length; i++) if (i !== tw && i !== tw + 1) w.links.air.push([tw, i, 0.2], [0, i, 0.3]);
  w.regions = { all: { name: { zh: 'a', en: 'a', ja: 'a' }, members: w.countries.map((_, i) => i) } };
  const st = sim.createGame(w, { seed: 'nat', scenarioId: 'sarsx', difficulty: 'officer', doctrine: 'taipei', mode: 'national', home: 'TWN' });
  assert.equal(st.main.S.length, 177);
  assert.equal(sim.authority(st, w, w.byId['TWN-N']), 'direct');
  assert.equal(sim.authority(st, w, 0), 'foreign');
  for (let d = 0; d < 60; d++) { resolveAll(st, w); sim.step(st, w); }
  assert.equal(sim.getView(st, w).countries.length, 177);
});

test('summary shape', () => {
  const { summary: s } = runGame(world, cfg({ scenarioId: 'plague', seed: 'sum' }), passiveBot(), 500);
  assert.ok(sim.ENDINGS[s.endingId]); assert.equal(typeof s.won, 'boolean'); assert.match(s.grade, /^[SABCDF]$/);
  assert.ok(['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'].includes(s.tone));
  assert.ok(['contained', 'endemic', 'mandate_lost', 'catastrophe'].includes(s.outcome));
  for (const k of ['lives', 'speed', 'economy', 'trust', 'equity', 'credibility', 'objectives']) assert.ok(s.components[k] >= 0 && s.components[k] <= 1, k);
  assert.ok(Array.isArray(s.keyDecisions) && Array.isArray(s.roadsNotTaken) && s.roadsNotTaken.length >= 2);
  assert.ok(Array.isArray(s.timeline) && s.history.d.length > 0);
  assert.equal(typeof s.deaths.counterfactual, 'number');
});

test('7-1-7, the game measure: day 7 is in time and day 8 is late; what never happened is missing, not zero; any three of four complete it', () => {
  const st = sim.createGame(world, cfg({ scenarioId: 'ebola', seed: '717b' })); const at = (d) => { Object.assign(st.detect, { emergeDay: 0, detectDay: 7, notifyDay: 8, respondDay: 14 }, d); return sim.summarize(st, world).sevenOneSeven; };
  assert.deepEqual(at({}).met, { detect: true, notify: true, respond: true }); assert.deepEqual(at({ detectDay: 8, notifyDay: 10, respondDay: 16 }).met, { detect: false, notify: false, respond: false });
  const none = at({ detectDay: -1, notifyDay: -1, respondDay: -1 }); assert.deepEqual([none.detectDays, none.notifyDays, none.respondDays], [null, null, null]); assert.deepEqual(none.met, { detect: false, notify: false, respond: false }); assert.equal(at({ respondDay: -1 }).respondDays, null);
  const run = (done) => { const s = sim.createGame(world, cfg({ scenarioId: 'ebola', seed: '717c' })); for (let d = 0; d < 200 && s.detect.detectDay < 0; d++) { for (const p of sim.getView(s, world).pendingDecisions) sim.resolveDecision(s, world, p.id, (p.choices.find((c) => c.available) ?? p.choices[0]).id); sim.step(s, world); } assert.ok(s.detect.detectDay >= 0); s.detect.respondDay = -1; s.detect.chk = { team: -1, lab: -1, comms: -1, coord: -1 }; for (const k of done) s.detect.chk[k] = s.day; for (const p of sim.getView(s, world).pendingDecisions) sim.resolveDecision(s, world, p.id, (p.choices.find((c) => c.available) ?? p.choices[0]).id); sim.step(s, world); return s.detect.respondDay >= 0; };
  assert.equal(run(['team', 'comms']), false, 'two are not enough'); assert.equal(run(['team', 'comms', 'coord']), true, 'the fourth may be left out');
});
