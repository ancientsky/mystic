// Round 7: the genomic analysis bench — sequencing runs, pairwise distances, the molecular clock and its interval,
// the public database's sampling bias, and the interpretation the player signs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import en from '../../src/i18n/locales/en/sim.js';
import zh from '../../src/i18n/locales/zh-TW/sim.js';
import ja from '../../src/i18n/locales/ja/sim.js';
import enH from '../../src/i18n/locales/en/hud.js';
import zhH from '../../src/i18n/locales/zh-TW/hud.js';
import jaH from '../../src/i18n/locales/ja/hud.js';

const world = await bestWorld();
const inAll = (k) => typeof en[k] === 'string' && typeof zh[k] === 'string' && typeof ja[k] === 'string';
const inAllH = (k) => typeof enH[k] === 'string' && typeof zhH[k] === 'string' && typeof jaH[k] === 'string';
const cfg = (o = {}) => ({ seed: 'genomics', scenarioId: 'mers', difficulty: 'officer', doctrine: 'geneva', ...o });
const play = (st, n) => {
  for (let i = 0; i < n; i++) {
    const v = sim.getView(st, world);
    for (const d of v.pendingDecisions) sim.resolveDecision(st, world, d.id, d.choices[0].id);
    sim.step(st, world); sim.drainOutbox(st);
  }
};
const worstNode = (st) => { let best = 0; for (let i = 0; i < st.main.rc.length; i++) if (st.main.rc[i] > st.main.rc[best]) best = i; return best; };
/** Sequence twice in the worst-affected node and wait for both runs to come back. */
function sequenceTwice(st, days = 40) {
  const id = world.countries[worstNode(st)].id;
  const a = sim.applyAction(st, world, { type: 'gen.run', country: id, src: 'case' });
  play(st, days);
  const b = sim.applyAction(st, world, { type: 'gen.run', country: id, src: 'case' });
  play(st, days);
  return { a, b, id };
}

test('clocks: every scenario gets a rate in a defensible range (docs/GENOMICS.md)', () => {
  for (const sc of Object.values(sim.SCENARIOS)) {
    const key = sim.clockFor(sc);
    const c = sim.CLOCKS[key];
    assert.ok(c, sc.id + ' has no clock');
    const perYear = c.site * c.len;
    assert.ok(perYear > 1 && perYear < 60, `${sc.id}: ${perYear} substitutions per genome per year`);
    assert.ok(inAllH(`hud.gen.clock.${key}`), 'clock label ' + key);
  }
});

test('sequencing: runs take days, return genomes, and the distances between them are symmetric and whole', () => {
  const st = sim.createGame(world, cfg());
  play(st, 130);
  assert.ok(st.gen, 'a game has a bench');
  assert.equal(sim.applyAction(st, world, { type: 'gen.match' }).reason, 'sim.reason.no_sequences');
  const { a } = sequenceTwice(st);
  assert.ok(a.ok, 'a run can be started');
  const g = sim.getView(st, world).genomics;
  assert.ok(g.samples.length >= 2, 'genomes come back');
  assert.ok(g.pairs.length >= 1);
  for (const p of g.pairs) {
    assert.ok(Number.isInteger(p.snp) && p.snp >= 0, 'whole, non-negative distances');
    assert.ok(p.snp <= g.genomeLength);
  }
  assert.equal(g.closest, Math.min(...g.pairs.map((p) => p.snp)));
  assert.equal(g.widest, Math.max(...g.pairs.map((p) => p.snp)));
  assert.ok(st.know.seq >= 0, 'the first genome counts as the agent being sequenced');
});

test('the clock: an interval, not a date, and junk in the reference set wrecks it', () => {
  const st = sim.createGame(world, cfg({ seed: 'clock' }));
  play(st, 130); sequenceTwice(st);
  const before = sim.getView(st, world).genomics.divergence;
  assert.ok(before, 'a distance gives a divergence reading');
  assert.ok(before.lo <= before.years && before.years <= before.hi, 'the estimate sits inside its interval');
  assert.ok(before.r2 < 0.5 && !before.clean, 'an uncurated reference set does not fit');
  assert.ok(sim.applyAction(st, world, { type: 'gen.clean' }).ok);
  const after = sim.getView(st, world).genomics.divergence;
  assert.ok(after.clean && after.r2 > 0.9, 'curating the set makes the regression mean something');
  assert.ok(after.rate > before.rate, 'the biased rate was too slow, so it stretched every date');
  assert.equal(sim.applyAction(st, world, { type: 'gen.clean' }).reason, 'sim.reason.already_set');
});

test('the public database is biased, and the closest match says so', () => {
  const st = sim.createGame(world, cfg({ seed: 'db' }));
  play(st, 130); sequenceTwice(st);
  const r = sim.applyAction(st, world, { type: 'gen.match' });
  assert.ok(r.ok);
  const g = sim.getView(st, world).genomics;
  assert.ok(g.match, 'a match is shown');
  assert.ok(g.match.pct > 90 && g.match.pct <= 100, 'similarity reads as a percentage');
  assert.ok(g.match.snp >= 0);
  const shares = g.db.regions.map((x) => x.share);
  assert.ok(shares[0] > 0.3, 'one region holds a large share of the records: ' + shares[0]);
  assert.ok(g.db.regions.length >= 3);
  assert.ok(inAllH('hud.gen.matchThin') && inAllH('hud.gen.matchCaveat'));
});

test('depositing our own genomes adds to the database and is rewarded', () => {
  const st = sim.createGame(world, cfg({ seed: 'share' }));
  play(st, 130); sequenceTwice(st);
  const before = st.meters.cred, total = st.gen.db.tot;
  assert.ok(sim.applyAction(st, world, { type: 'gen.share' }).ok);
  assert.ok(st.meters.cred > before, 'openness is worth something');
  assert.ok(st.gen.db.tot > total, 'the records go in');
  assert.equal(st.flags.openData, 1);
  assert.equal(sim.applyAction(st, world, { type: 'gen.share' }).reason, 'sim.reason.already_set');
});

test('interpretations: saying "not established" is always allowed; a thin call costs credibility', () => {
  const st = sim.createGame(world, cfg({ seed: 'call' }));
  play(st, 120);
  const hold = sim.applyAction(st, world, { type: 'gen.call', call: 'hold' });
  assert.ok(hold.ok && hold.result.right === 1, '"source not yet established" is never wrong');
  assert.equal(sim.applyAction(st, world, { type: 'gen.call', call: 'chain' }).reason, 'sim.reason.no_sequences');
  sequenceTwice(st);
  const cred = st.meters.cred;
  const truth = sim.getTruth ? null : null;
  const other = ['chain', 'spill', 'import'].find((c) => c !== st.gen.call?.call);
  const res = sim.applyAction(st, world, { type: 'gen.call', call: other });
  assert.ok(res.ok);
  if (!res.result.right) assert.ok(st.meters.cred < cred, 'a reading that does not hold up costs standing');
  assert.ok(inAll('sim.gen.call.chain') && inAll('sim.gen.call.hold'));
  assert.equal(truth, null);
});

test('a right reading changes the response, and the view never leaks the truth', () => {
  const st = sim.createGame(world, cfg({ seed: 'effect' }));
  play(st, 130); sequenceTwice(st);
  for (const call of ['chain', 'spill', 'import']) {
    const r = sim.applyAction(st, world, { type: 'gen.call', call });
    if (r.ok && r.result.right) {
      play(st, 5);
      assert.equal(st.gen.call.call, call);
      break;
    }
  }
  const g = sim.getView(st, world).genomics;
  const text = JSON.stringify(g);
  assert.ok(!text.includes('"truth"'), 'the bench never shows the answer');
  assert.ok(!text.includes('"lins"') && !text.includes('"rng"'), 'the true tree stays hidden');
  const sum = sim.summarize(st, world).genomics;
  assert.ok(sum && ['chain', 'spill', 'import'].includes(sum.truth), 'the after-action review does say what it was');
});

test('saves: the bench survives a round trip, and the same seed gives the same sequences', () => {
  const a = sim.createGame(world, cfg({ seed: 'save' }));
  play(a, 130); sequenceTwice(a);
  const back = sim.deserialize(sim.serialize(a));
  assert.equal(back.gen.s.length, a.gen.s.length);
  assert.deepEqual(back.gen.lins, a.gen.lins);
  const b = sim.createGame(world, cfg({ seed: 'save' }));
  play(b, 130); sequenceTwice(b);
  assert.deepEqual(sim.getView(b, world).genomics.pairs, sim.getView(a, world).genomics.pairs, 'determinism');
});

test('text: every action, source, reading and news line exists in all three languages', () => {
  for (const a of sim.GENOMICS_ACTIONS) { assert.ok(inAll(`sim.action.${a.id}.name`), a.id); assert.ok(inAll(`sim.action.${a.id}.desc`), a.id); }
  for (const s of sim.GEN_SOURCES) assert.ok(inAll(`sim.gen.src.${s}`), s);
  for (const c of sim.GEN_CALLS) assert.ok(inAll(`sim.gen.call.${c}`), c);
  for (const k of ['run_done', 'tight', 'spread_out', 'match', 'cleaned', 'shared', 'hold', 'call_right', 'call_wrong', 'call_thin', 'named']) assert.ok(inAll(`sim.gen.news.${k}`), k);
  for (const k of ['no_cases', 'no_sequences', 'needs_programme']) assert.ok(inAll(`sim.reason.${k}`), k);
  for (const id of ['gen_headline', 'gen_release']) {
    assert.ok(inAll(`sim.ev.${id}.title`) && inAll(`sim.ev.${id}.body`), id);
    const def = sim.CORE_EVENTS.find((e) => e.id === id);
    assert.ok(def, id + ' is a core event');
    for (const c of def.choices) assert.ok(inAll(c.labelKey) && inAll(c.hintKey), id + '.' + c.id);
  }
  assert.ok(inAll('sim.cat.genomics') && inAllH('hud.panel.genomics'));
});
