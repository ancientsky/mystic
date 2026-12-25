// Every scenario: robustness over 400 days, bot beats passivity, events validate, endings are reachable.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { makeSyntheticWorld } from './fixture.mjs';
import { sensibleBot, passiveBot, ironBot, donorBot, resolveAll, runGame } from './bot.mjs';

const world = makeSyntheticWorld();
const IDS = Object.keys(sim.SCENARIOS).filter((id) => !sim.SCENARIOS[id].modes || sim.SCENARIOS[id].modes.includes('global'));   // ev71 / evd68 are national-mode scenarios

function assertSane(state, label) {
  const walk = (x, path) => {
    if (typeof x === 'number') { if (!Number.isFinite(x)) assert.fail(`${label}: non-finite at ${path}`); return; }
    if (x && typeof x === 'object') for (const k of Object.keys(x)) walk(x[k], path + '.' + k);
  };
  walk(state, 'state');
  for (const core of [state.main, state.shadow]) {
    for (const k of ['S', 'R', 'V', 'D', 'NS', 'H', 'Hd', 'rc', 'rd']) for (let i = 0; i < core[k].length; i++) if (core[k][i] < 0) assert.fail(`${label}: negative ${k}[${i}]`);
    for (const k of ['E', 'I']) for (const arr of core[k]) for (let i = 0; i < arr.length; i++) if (arr[i] < 0) assert.fail(`${label}: negative ${k}[${i}]`);
  }
  assert.ok(state.res.funds >= 0 && state.res.pc >= 0, label + ' resources');
  for (const k of ['conf', 'cred', 'sol']) assert.ok(state.meters[k] >= 0 && state.meters[k] <= 1, label + ' meter ' + k);
}

for (const id of IDS) {
  test(`scenario ${id}: 400 days without NaN / negatives (unmanaged and managed)`, () => {
    for (const managed of [false, true]) {
      const st = sim.createGame(world, { seed: 'robust-' + id, scenarioId: id, difficulty: 'commander', doctrine: 'tokyo', perks: ['seq_grant', 'hotline'] });
      const bot = managed ? sensibleBot() : null;
      for (let d = 0; d < 400; d++) {
        if (bot) bot(st, world); else resolveAll(st, world);
        if (!managed) { st.meters.conf = Math.max(st.meters.conf, 0.5); st.endc = { quiet: 0, collapse: 0, ruin: 0, frac: 0, endemic: 0 }; }   // keep the unmanaged run alive
        if (st.ended) break;
        sim.step(st, world);
        if (d % 50 === 49) assertSane(st, `${id} day ${d}`);
      }
      assertSane(st, id + ' final');
      const v = sim.getView(st, world); assert.equal(v.countries.length, world.countries.length);
      JSON.stringify(sim.summarize(st, world));
    }
  });
}

test('scripted bot does meaningfully better than passivity on every scenario', () => {
  const rows = [];
  for (const id of IDS) {
    let botScore = 0, passScore = 0, botWins = 0, passWins = 0, botDeaths = 0, cf = 0;
    for (const seed of ['p', 'q']) {
      const cfg = { seed, scenarioId: id, difficulty: 'officer', doctrine: 'geneva' };
      const b = runGame(world, cfg, sensibleBot()).summary, p = runGame(world, cfg, passiveBot()).summary;
      botScore += b.score; passScore += p.score; botDeaths += b.deaths.actual; cf += b.deaths.counterfactual;
      if (b.won) botWins++; if (p.won) passWins++;
    }
    rows.push(`${id}: bot ${botScore / 2} (${botWins}/2 won, deaths ${botDeaths} vs cf ${cf}) · passive ${passScore / 2} (${passWins}/2 won)`);
    // seasonal enteroviruses are national-mode scenarios: a world agency has little leverage over them
    const margin = sim.SCENARIOS[id].tags.includes('enterovirus') ? 16 : 40;
    assert.ok(botScore >= passScore + margin, `${id}: bot ${botScore / 2} vs passive ${passScore / 2}`);
    assert.ok(botWins >= passWins, id + ' wins');
    assert.equal(passWins, 0, id + ': passivity must not win');
    assert.ok(botDeaths < cf, `${id}: bot deaths ${botDeaths} < counterfactual ${cf}`);
  }
  console.log(rows.join('\n'));
});

test('every difficulty is both winnable and losable', () => {
  for (const difficulty of Object.keys(sim.DIFFICULTIES)) {
    let won = 0, lost = 0;
    for (const scenarioId of ['plague', 'cholera', 'mers']) {
      const cfg = { seed: 'wl', scenarioId, difficulty, doctrine: 'atlanta' };
      if (runGame(world, cfg, sensibleBot()).summary.won) won++;
      if (!runGame(world, cfg, passiveBot()).summary.won) lost++;
    }
    assert.ok(won >= 1, difficulty + ' winnable (' + won + '/3)');
    assert.ok(lost >= 2, difficulty + ' losable (' + lost + '/3)');
  }
});

test('different strategies reach distinct endings with distinct tones', () => {
  const endings = new Set(), tones = new Set(), byBot = {};
  const bots = { sensible: sensibleBot, passive: passiveBot, iron: ironBot, donor: donorBot };
  for (const [name, mk] of Object.entries(bots)) for (const scenarioId of ['fluh5', 'ebola', 'cholera']) {
    const { summary: s } = runGame(world, { seed: 'end', scenarioId, difficulty: 'officer', doctrine: 'geneva' }, mk());
    endings.add(s.endingId); tones.add(s.tone); (byBot[name] ||= new Set()).add(s.endingId);
    assert.equal(s.tone, sim.ENDINGS[s.endingId].tone);
    assert.ok(s.roadsNotTaken.every((r) => sim.ENDINGS[r.endingId] && r.hintKey.startsWith('sim.ending.')));
    assert.ok(s.keyDecisions.length <= 18);
  }
  console.log(Object.entries(byBot).map(([k, v]) => k + ': ' + [...v].join(', ')).join('\n'));
  assert.ok(endings.size >= 5, 'distinct endings: ' + [...endings].join(','));
  assert.ok(tones.size >= 3, 'distinct tones: ' + [...tones].join(','));
  assert.ok([...byBot.passive].every((e) => !['forgotten', 'eradicated', 'hard_won'].includes(e)));
  assert.ok(byBot.iron.has('iron_fist') || byBot.donor.has('vaccine_apartheid') || byBot.donor.has('fractured'), 'policy-driven endings reachable');
});

test('ending classifier covers every ending id from trajectory state', () => {
  const st = sim.createGame(world, { seed: 'cls', scenarioId: 'sarsx' });
  for (let d = 0; d < 30; d++) { resolveAll(st, world); sim.step(st, world); }
  const got = new Set();
  const tryIt = (trigger, mut) => { const c = sim.deserialize(sim.serialize(st)); c.stats.actions = 20; mut(c); got.add(sim.classifyEnding(c, world, trigger)); };
  const none = () => {};
  tryIt('catastrophe', none); tryIt('collapse', none); tryIt('ruin', none); tryIt('fractured', none);
  tryIt('mandate', none);
  tryIt('mandate', (c) => { c.savedFrac = 0.6; c.stats.actions = 40; c.stats.spent = 900; c.rtTrue = 0.8; });
  tryIt('timeout', (c) => { c.stats.variants = 3; });
  tryIt('timeout', (c) => { c.main.tot.d7 = 1e6; });
  tryIt('endemic', none);
  tryIt('extinct', (c) => { c.stats.coercion = 0.6; });
  tryIt('extinct', (c) => { c.stats.minEcon = 0.5; c.stats.minEconShadow = 0.9; });
  tryIt('extinct', (c) => { c.stats.maxAffected = 1; });
  tryIt('extinct', (c) => { c.stats.maxAffected = 30; c.detect.detectDay = 0; });
  tryIt('extinct', (c) => { c.stats.maxAffected = 5; c.detect.detectDay = 0; c.day = 400; });
  tryIt('extinct', (c) => { c.main.vax.given = 5e8; c.stats.policyDays = { donor: 300 }; world.countries.forEach((k, i) => { c.main.vax.doses[i] = (k.income <= 2 ? 0.8 : 0.02) * k.pop; }); });
  for (const id of Object.keys(sim.ENDINGS)) assert.ok(got.has(id), 'classifier can produce ' + id + ' (got ' + [...got].join(',') + ')');
});
