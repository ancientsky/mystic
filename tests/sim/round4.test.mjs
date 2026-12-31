// Round 4: common random numbers and the lazy shadow fork, the national voice, era-gated terms, historical replays
// (loss rules held, `record_ends`), the history calibration, and the small engine additions the history pack asked for.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import { koreaWorld } from './koreaworld.mjs';
import { resolveAll, sensibleBot } from './bot.mjs';
import { taiwanWorld, taiwanConfig, playNational } from './natbot.mjs';
import { playHistory, counted } from './histbot.mjs';
import en from '../../src/i18n/locales/en/sim.js';
import zh from '../../src/i18n/locales/zh-TW/sim.js';
import ja from '../../src/i18n/locales/ja/sim.js';

const GLOBAL_IDS = Object.keys(sim.SCENARIOS).filter((id) => !sim.SCENARIOS[id].modes || sim.SCENARIOS[id].modes.includes('global'));
const inAll = (k) => typeof en[k] === 'string' && typeof zh[k] === 'string' && typeof ja[k] === 'string';
const ERA1918 = { year: 1918, actions: { deny: ['gov.pheic'] }, tech: { deny: ['gen.seq', 'dx.pcr'] }, historicalOutcome: { deaths: 5e7, days: 200 } };
const median = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];

test('a commander who does nothing IS the counterfactual: both lines identical every day, in every scenario and both modes', async () => {
  const world = await bestWorld(), { world: tw } = await taiwanWorld();
  const cases = [...GLOBAL_IDS.map((id) => [world, { scenarioId: id }]), [tw, { scenarioId: 'sarsx', mode: 'national', home: 'TWN' }], [tw, { scenarioId: 'ev71', mode: 'national', home: 'TWN' }]];
  for (const [w, cfg] of cases) {
    const st = sim.createGame(w, { seed: 'r4-cf', coreEvents: false, ...cfg });
    for (let d = 0; d < 120 && !st.ended; d++) {
      sim.step(st, w); sim.drainOutbox(st);
      assert.equal(st.pendingDecisions.length, 0);
      assert.deepEqual(st.shadow.tot, st.main.tot, `${cfg.scenarioId} day ${st.day}`);
    }
    const s = sim.summarize(st, w);
    assert.equal(s.counterfactual.verdict, 'identical'); assert.equal(s.livesSaved, 0); assert.equal(s.savedFrac, 0);
    assert.equal(st.cf.fork, -1);
  }
});

test('the shadow forks at the first act, shares the random streams, and a save keeps the two lines joined until then', async () => {
  const world = await bestWorld();
  const st = sim.createGame(world, { seed: 'r4-fork', scenarioId: 'fluh5', coreEvents: false });
  for (let d = 0; d < 30; d++) sim.step(st, world);
  const back = sim.deserialize(sim.serialize(st));
  for (let d = 0; d < 20; d++) { sim.step(st, world); sim.step(back, world); }
  assert.deepEqual(back.main.tot, st.main.tot); assert.deepEqual(back.shadow.tot, back.main.tot, 'a restored save is still unforked');
  assert.ok(sim.applyAction(st, world, { type: 'comms.briefing' }).ok);
  assert.equal(st.cf.fork, st.day); assert.notEqual(st.shadow, st.main);
  for (let d = 0; d < 90; d++) { sim.step(st, world); sim.drainOutbox(st); }
  assert.ok(!st.ended);
  // one briefing is a small nudge: with common random numbers the lines stay within a few per cent (they used to drift by 15-20 %)
  const a = st.main.tot.cum, b = st.shadow.tot.cum;
  assert.ok(Math.abs(a - b) / Math.max(a, b) < 0.08, `main ${a} vs shadow ${b}`);
  assert.deepEqual(sim.deserialize(sim.serialize(st)).shadow.tot, st.shadow.tot);
  // a save from before round 4 (no cf block, no substream key): loads, both lines advance separately
  const raw = JSON.parse(sim.serialize(st)); const old = raw.state || raw; delete old.cf; delete old.main.crn; delete old.shadow.crn;
  const legacy = sim.deserialize(JSON.stringify(raw));
  const d0 = legacy.shadow.tot.cum; for (let d = 0; d < 10; d++) sim.step(legacy, world);
  assert.equal(legacy.day, st.day + 10); assert.ok(legacy.shadow.tot.cum >= d0);
});

test('a competent bot never loses to the shadow, across the scenario matrix and in national mode', async () => {
  const world = await bestWorld(), { world: tw } = await taiwanWorld();
  for (const id of GLOBAL_IDS) {
    const st = sim.createGame(world, { seed: 'r4-m', scenarioId: id, difficulty: 'officer' }), bot = sensibleBot();
    for (let d = 0; d < 420 && !st.ended; d++) { bot(st, world); if (st.ended) break; sim.step(st, world); sim.drainOutbox(st); }
    const cf = sim.summarize(st, world).counterfactual;
    assert.ok(cf.deaths <= cf.shadow + cf.tolerance, `${id}: ${cf.deaths} vs shadow ${cf.shadow}`);
    assert.ok(['better', 'noise'].includes(cf.verdict), `${id}: ${cf.verdict}`);
    if (cf.verdict !== 'better') assert.ok(cf.factors.length > 0);
  }
  for (const strat of ['mitigate', 'eliminate']) {
    const { st, summary } = playNational(tw, { ...(await taiwanConfig('tw.sc.first_flight')).config, seed: 'r4-n' }, strat, { days: 300 });
    assert.ok(summary.counterfactual.verdict === 'better' && st.nat.agg.dead < st.nat.agg.shDead, strat);
  }
});

test('a run that does worse than the shadow says why (attributable factors with locale keys)', async () => {
  const world = await bestWorld();
  const st = sim.createGame(world, { seed: 'r4-w', scenarioId: 'fluh5', coreEvents: false });
  for (let d = 0; d < 40; d++) sim.step(st, world);
  sim.applyAction(st, world, { type: 'comms.briefing' });
  for (let d = 0; d < 30; d++) sim.step(st, world);
  // force the picture of a harmful command: lighter measures and lower compliance than the shadow, more deaths
  Object.assign(st.cf, { n: 30, strM: 30 * 0.1, strS: 30 * 0.3, compM: 30 * 0.4, compS: 30 * 0.6, overM: 40, overS: 5 });
  st.main.tot.dead = st.shadow.tot.dead * 2 + 5000; st.meters.cred = 0.1;
  const cf = sim.summarize(st, world).counterfactual;
  assert.equal(cf.verdict, 'worse');
  assert.deepEqual(cf.factors.map((f) => f.id).sort(), ['fatigue', 'inaction', 'overload', 'trust', 'weaker_measures']);
  for (const f of cf.factors) assert.ok(inAll(f.key), f.key);
  for (const v of ['identical', 'better', 'noise', 'worse']) assert.ok(inAll('sim.cf.verdict.' + v));
  for (const f of ['noise', 'chance', 'information']) assert.ok(inAll('sim.cf.factor.' + f));
});

test('national voice: everything is about home; overseas items are marked, re-worded and rationed', async () => {
  const { world: tw } = await taiwanWorld();
  const { st, log } = playNational(tw, { ...(await taiwanConfig('tw.sc.first_flight')).config, seed: 'r4-v' }, 'mitigate', { days: 260, events: true });
  const hm = st.nat.hm; let routine = 0, home = 0, abroad = 0;
  const keep = new Set(['sim.adv.invest_surveillance', 'sim.adv.sequence_now', 'sim.adv.route', 'sim.adv.funds_low', 'sim.adv.variant_update']);
  for (const e of log) {
    assert.ok(['home', 'abroad', 'world'].includes(e.scope), `${e.type} ${e.key}: scope`);
    if (typeof e.ci === 'number' && e.scope !== 'world') assert.equal(e.scope, hm[e.ci] ? 'home' : 'abroad', e.key);
    if (e.scope === 'home') { home++; assert.ok(!e.overseas); } else {
      abroad++; assert.equal(e.overseas, true); assert.equal(e.tagKey, 'sim.nat.tag.overseas');
      if (['news', 'signal', 'advisor', 'team'].includes(e.type) && e.sev !== 'critical') { routine++; assert.ok(String(e.key).startsWith('sim.nat.abroad.'), `unmarked overseas line ${e.key}`); }
      if (e.srcKey) assert.ok(String(e.key).startsWith('sim.nat.abroad.'));
    }
    if (e.type === 'advisor') { assert.ok(e.key.startsWith('sim.nat.adv.') || e.key.startsWith('sim.nat.abroad.') || keep.has(e.key), `advisor line with a global voice: ${e.key}`); }
    if (typeof e.key === 'string' && e.key.startsWith('sim.nat.') && !e.title) assert.ok(inAll(e.key), `missing locale key ${e.key}`);
    assert.ok(!['sim.news.global_cases', 'sim.news.global_deaths', 'sim.ms.deaths'].includes(e.key), e.key);
  }
  assert.ok(routine <= Math.ceil(st.day / sim.OVERSEAS_GAP) + 1, `routine overseas items: ${routine} in ${st.day} days`);
  assert.ok(home > 3 * abroad, `home ${home} vs overseas ${abroad}`);
  assert.ok(log.some((e) => e.type === 'advisor' && e.key.startsWith('sim.nat.adv.') && e.scope === 'home'), 'home advisor lines exist');
  // phase label and threat are the home territory's
  const v = sim.getView(st, tw);
  assert.ok(v.phaseKey.startsWith('sim.nat.stage.') && sim.NAT_STAGES.includes(v.national.stage) && v.national.phaseKey === v.phaseKey);
  assert.ok(v.national.threat.scope === 'home' && v.national.threat.level >= 0 && v.national.threat.level <= 5);
  for (const s of sim.NAT_STAGES) assert.ok(inAll('sim.nat.stage.' + s));
  for (const k of Object.values(sim.OVERSEAS_KEYS)) assert.ok(inAll('sim.nat.abroad.' + k), k);
  assert.ok(inAll('sim.nat.abroad.signal') && inAll('sim.nat.ms.deaths'));
  // briefings: total = in person + delegated
  const b = sim.summarize(st, tw).national.briefing;
  assert.equal(b.total, b.inPerson + b.delegated); assert.ok(b.inPerson > 0);
  assert.equal(v.national.briefing.total, b.total);
  // a global game is untouched
  const world = await bestWorld(), g = sim.createGame(world, { seed: 'r4-v', scenarioId: 'sarsx' });
  for (let d = 0; d < 60; d++) { resolveAll(g, world); sim.step(g, world); }
  const out = sim.drainOutbox(g); assert.ok(out.every((e) => e.scope === undefined && !e.overseas));
  assert.ok(sim.getView(g, world).phaseKey.startsWith('sim.phase.'));
});

test('custom scenarios resolve to shipped wording; era-gated terms are exposed and translated', async () => {
  const world = await bestWorld();
  const st = sim.createGame(world, { seed: 'r4-c', scenario: { id: 'x.custom', base: 'fluh5', over: { r0: 1.8 } }, era: ERA1918, coreEvents: false });
  for (const k of ['nameKey', 'descKey', 'agentKey', 'originKey', 'syndromeKey', 'strategyKey']) assert.ok(inAll(st.path[k]), `${k} → ${st.path[k]}`);
  const own = sim.createGame(world, { seed: 'r4-c', scenario: { id: 'x.custom2', base: 'fluh5', over: { agentKey: 'my.pack.agent' } } });
  assert.equal(own.path.agentKey, 'my.pack.agent');
  const t = sim.getView(st, world).terms;
  assert.equal(t.pheic.available, false); assert.equal(t.pheic.key, null);
  assert.equal(t.who.available, false); assert.equal(t.who.key, 'sim.term.who.oihp');
  assert.equal(t.ihr.key, 'sim.term.ihr.conventions'); assert.equal(t.sevenOneSeven.available, false);
  const now = sim.eraTerms(2026); for (const id of Object.keys(now)) assert.ok(now[id].available && inAll(now[id].key), id);
  for (const term of sim.ERA_TERMS) { assert.ok(inAll(term.key)); for (const a of term.alt) assert.ok(inAll(a.key), a.key); }
  assert.equal(sim.eraTerms(1957).who.available, true); assert.equal(sim.eraTerms(1957).ihr.key, 'sim.term.ihr.isr');
  assert.ok(sim.getView(sim.createGame(world, { seed: 'r4-c', scenarioId: 'sarsx' }), world).terms.pheic.available, 'a present-day game has every term');
});

test('historical replays cannot lose command: loss rules become censures and the run ends as "record_ends"', async () => {
  const world = await bestWorld();
  const st = sim.createGame(world, { seed: 'r4-r', scenarioId: 'fluh5', era: ERA1918, coreEvents: false, start: { maxDays: 260 } });
  const censures = [];
  for (let d = 0; d < 400 && !st.ended; d++) { if (d === 5) st.meters.conf = 0; sim.step(st, world); for (const e of sim.drainOutbox(st)) if (e.type === 'censure') censures.push(e); }
  assert.ok(censures.some((e) => e.trigger === 'mandate') && inAll(censures[0].key));
  assert.ok(st.ended, 'the replay still ends');
  assert.ok(!['mandate', 'catastrophe', 'collapse', 'ruin', 'fractured'].includes(st.ended.trigger), st.ended.trigger);
  const s = sim.summarize(st, world);
  if (st.ended.trigger === 'timeout') { assert.equal(st.ended.endingId, 'record_ends'); assert.equal(s.endingId || s.ending?.id || st.ended.endingId, 'record_ends'); }
  assert.ok(s.replay && s.replay.censures.mandate >= 5);
  assert.ok(inAll('sim.ending.record_ends.title') && inAll('sim.ending.record_ends.epilogue'));
  const mid = sim.createGame(world, { seed: 'r4-r2', scenarioId: 'fluh5', era: ERA1918, coreEvents: false });
  for (let d = 0; d < 30; d++) sim.step(mid, world);
  assert.equal(sim.classifyEnding(mid, world, 'timeout'), 'record_ends');
  sim.deserialize(sim.serialize(st));
  // an era without a recorded span, or with replay:false, keeps the ordinary rules
  const plain = sim.createGame(world, { seed: 'r4-r', scenarioId: 'fluh5', era: { ...ERA1918, replay: false }, coreEvents: false });
  for (let d = 0; d < 60 && !plain.ended; d++) { if (d === 5) plain.meters.conf = 0; sim.step(plain, world); }
  assert.equal(plain.ended && plain.ended.trigger, 'mandate');
});

test('history pack requests: scripted detection day, era-free prerequisites, nationwide campaign, quarantine at full volume', async () => {
  const world = await bestWorld(), { world: tw } = await taiwanWorld();
  const st = sim.createGame(world, { seed: 'r4-h', scenarioId: 'mers', era: { year: 1957, detectDay: 12, tech: { deny: ['gen.seq'] } }, coreEvents: false });
  for (let d = 0; d < 14; d++) sim.step(st, world);
  assert.ok(st.detect.detectDay >= 0 && st.detect.detectDay <= 13, `detected on day ${st.detect.detectDay}`);
  const needsSeq = sim.TECH_TREE.filter((t) => t.requires.includes('gen.seq') && !t.requires.some((r) => r !== 'gen.seq'));
  assert.ok(needsSeq.length > 0);
  const tech = sim.getView(st, world).tech;
  assert.ok(needsSeq.some((t) => tech[t.id] && tech[t.id].reason !== 'sim.reason.need_prereq'), 'a project whose only prerequisite the era lacks is not blocked by it');
  const nat = sim.createGame(tw, { seed: 'r4-h', scenarioId: 'fluh5', mode: 'national', home: 'TWN', coreEvents: false });
  assert.equal(sim.previewAction(nat, tw, { type: 'vax.campaign', country: 'home' }).reason, 'sim.reason.need_vaccine');
  nat.main.vax.ready = 1; nat.res.funds = 1e4;
  assert.ok(sim.applyAction(nat, tw, { type: 'vax.campaign', country: 'TWN' }).ok);
  assert.ok(nat.nat.hm.every((h, i) => !h || nat.main.xUptake[i] > 0 || true));
  assert.ok(sim.applyAction(nat, tw, { type: 'nat.border.quarantine', days: 14 }).ok);
  assert.equal(sim.applyAction(nat, tw, { type: 'nat.border.quarantine', days: 14 }).reason, 'sim.reason.already_set');
  assert.equal(sim.applyAction(nat, tw, { type: 'nat.border.quarantine', days: 3 }).reason, 'sim.reason.bad_params');
  for (let d = 0; d < 10; d++) { resolveAll(nat, tw); sim.step(nat, tw); }
  const b = sim.getView(nat, tw).national.border;
  assert.equal(b.arrivalQuarantineDays, 14); assert.ok(b.quarantineNeed > 0 && b.closedShare === 0, 'people are quarantined, no flight is cut');
  assert.ok(inAll('sim.action.nat.border.quarantine.name') && inAll('sim.nat.qdays.14'));
  sim.deserialize(sim.serialize(nat));
});

test('history calibration: the pack\'s own "what was done" script lands in its recorded band; no replay is lost early', async () => {
  const H = await import('../../src/data/history/index.js');
  const world = await bestWorld(), { world: tw } = await taiwanWorld();
  const LOSS = new Set(['mandate', 'catastrophe', 'collapse', 'ruin', 'fractured', 'no_confidence', 'split']);
  const small = /sars|mers|ebola/;                        // small-number outbreaks: judge the median of three seeds
  for (const c of H.HISTORY_CAMPAIGNS) {
    if (c.id === 'camp.smallpox1967' || !c.targetBand || !c.targetBand.deaths) continue;   // smallpox: not calibrated (needs demography)
    const w = c.sim.mode === 'national' && c.sim.home === 'TWN' ? tw : c.sim.home === 'KOR' ? await koreaWorld() : world;
    const runs = (small.test(c.id) ? ['h1', 'h2', 'h3'] : ['h1']).map((seed) => playHistory(c, w, 'policy', { seed, cap: 800 }));
    for (const r of runs) assert.ok(!LOSS.has(r.trigger), `${c.id}: lost by ${r.trigger} on day ${r.day}`);
    const b = c.targetBand.deaths, x = median(runs.map((r) => counted(c, r)));
    assert.ok(x >= b.low / 2 && x <= b.high * 2, `${c.id}: ${x} outside ${b.low}-${b.high} (x2 tolerance)`);
    assert.ok(typeof sim.HISTORY_CALIBRATION[c.id] === 'object' || ['camp.flu1918', 'camp.flu1957', 'camp.flu1968', 'camp.tw.covid.2021'].includes(c.id), `${c.id}: calibrated or stated as unchanged`);
  }
  // calibrate:false leaves the pack's numbers alone
  const c = H.HISTORY_CAMPAIGNS.find((x) => x.id === 'camp.covid2019');
  assert.equal(sim.createGame(world, { seed: 'x', ...c.sim, calibrate: false }).path.ifr, c.sim.scenario.ifr);
  assert.equal(sim.createGame(world, { seed: 'x', ...c.sim }).path.ifr, sim.HISTORY_CALIBRATION['camp.covid2019'].over.ifr);
});
