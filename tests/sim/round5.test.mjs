// Round 5: focus-country mode and governance models, animal reservoirs with long incubation and look-back, the campaign
// handoff into the Taiwan national game, and the two follow-ups (narration text from saves, the significance flag).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import { resolveAll } from './bot.mjs';
import { taiwanWorld, taiwanConfig, playNational } from './natbot.mjs';
import en from '../../src/i18n/locales/en/sim.js';
import zh from '../../src/i18n/locales/zh-TW/sim.js';
import ja from '../../src/i18n/locales/ja/sim.js';

const inAll = (k) => typeof en[k] === 'string' && typeof zh[k] === 'string' && typeof ja[k] === 'string';
const JP = { id: 'JPN', governance: 'request', labels: { centre: { en: 'Government HQ', zh: '政府對策本部', ja: '政府対策本部' }, regionNoun: 'prefecture' }, keyMap: { 'sim.nat.news.alert_set': 'abroad.jp.news.request' },
  regions: [{ id: 'JP-KANTO', name: { en: 'Kanto', zh: '關東', ja: '関東' }, pop: 43e6, hubs: ['airport', 'seaport'], adj: ['JP-CHUBU', 'JP-TOHOKU'] }, { id: 'JP-KANSAI', name: 'Kansai', pop: 22e6, hubs: ['airport', 'seaport'], adj: ['JP-CHUBU'] },
    { id: 'JP-CHUBU', name: 'Chubu', pop: 21e6, hubs: { airport: 0.3 }, adj: ['JP-KANTO', 'JP-KANSAI'] }, { id: 'JP-TOHOKU', name: 'Tohoku', pop: 14e6, hubs: ['fishing'], adj: ['JP-KANTO'], align: 0.9 },
    { id: 'JP-WEST', name: 'West', pop: 25e6, hubs: ['airport', 'fishing'], adj: ['JP-KANSAI'], mix: { 'JP-KANTO': 0.2 } }] };
const SG = { id: 'SGP', governance: 'citystate', country: { like: 'MYS', name: { en: 'Singapore', zh: '新加坡', ja: 'シンガポール' }, pop: 5.9e6, gdp: 400000, income: 1, lat: 1.35, lon: 103.8, urban: 1, ghs: 75, gov: 0.92, trust: 0.75,
  airPax: 60, region: 'southeast_asia', air: { MYS: 0.4, IDN: 0.3, THA: 0.25, CHN: 0.3, JPN: 0.15, TWN: 0.12 }, land: { MYS: 0.1 } } };
const US = { id: 'USA', governance: 'federal', regions: [{ id: 'US-MW', name: 'Midwest', pop: 69e6, hubs: ['airport', 'coldchain'], adj: ['US-NE', 'US-S', 'US-W'], align: 0.6 }, { id: 'US-NE', name: 'Northeast', pop: 57e6, hubs: ['airport', 'seaport'], adj: ['US-MW', 'US-S'], align: 0.2 },
  { id: 'US-S', name: 'South', pop: 127e6, hubs: ['airport', 'seaport'], adj: ['US-MW', 'US-NE', 'US-W'], align: 0.85 }, { id: 'US-W', name: 'West', pop: 79e6, hubs: ['airport', 'seaport', 'fishing'], adj: ['US-MW', 'US-S'], align: 0.3 }] };
// A fictional prion-like agent in cervids: no person-to-person spread, incubation over a year, a small iatrogenic route.
const CWD = { id: 'r5.cwd', r0: 0.02, latent: 420, incub: 500, infectious: 150, serial: 600, hosp: 0.9, hospDays: 60, ifr: 0.97, ifrPoor: 0.97, asymp: 0.02, origins: [['US-MW', null]], seedInf: 0, preDays: 400, catDeaths: 5e5,
  processes: [{ kind: 'reservoir', host: 'cervid', nodes: [{ id: 'US-MW', w: 3 }, { id: 'US-W', w: 2 }, { id: 'US-S', w: 1 }, { id: 'CAN', w: 1 }], prev0: 0.04, growth: 0.004, cap: 0.5, spread: 0.0006, rate: 1.2, iatrogenic: 0.0005, harvest: 0.3,
    exposure: { hunt: 0.5, food: 0.4, occ: 0.1 } }] };
const AVIAN = { id: 'r5.avian', r0: 0.3, latent: 3, incub: 4, infectious: 7, serial: 6, hosp: 0.5, ifr: 0.3, ifrPoor: 0.4, origins: [['PHL', null]], seedInf: 0, preDays: 30,
  processes: [{ kind: 'reservoir', host: 'avian', nodes: ['PHL', 'VNM'], prev0: 0.02, growth: 0.06, cap: 0.4, spread: 0.01, rate: 3, vaccine: true, exposure: { occ: 0.6, food: 0.3, env: 0.1 } }] };
const act = (st, w, a) => { const r = sim.applyAction(st, w, a); return r.ok ? 'ok' : r.reason; };
function playCwd(uw, orders, days = 420, seed = 'cwd', lookAt = 200) {
  const st = sim.createGame(uw, { focus: 'USA', scenario: CWD, seed, maxDays: 3000, coreEvents: false });
  const res = [];
  for (let d = 0; d < days && !st.ended; d++) {
    if (d === 5) for (const a of orders) res.push(act(st, uw, a));
    if (d === lookAt && orders.length) res.push(act(st, uw, { type: 'rsv.lookback' }));
    sim.step(st, uw); resolveAll(st, uw);
  }
  return { st, res, sum: sim.summarize(st, uw), view: sim.getView(st, uw) };
}

test('focus-country mode: any country plays the national game as one unit, with home voice, per-capita figures and labels', async () => {
  const base = await bestWorld();
  // without any pack data: `focus` alone is the national game on the base world
  const st = sim.createGame(base, { focus: 'KOR', scenarioId: 'sarsx', seed: 'r5-kor' });
  assert.equal(st.config.mode, 'national'); assert.equal(st.config.home, 'KOR'); assert.equal(st.nat.n, 1);
  for (let d = 0; d < 40; d++) { sim.step(st, base); resolveAll(st, base); }
  const v = sim.getView(st, base);
  assert.match(v.phaseKey, /^sim\.nat\.stage\./);
  assert.ok(v.national.threat !== undefined && v.national.focus.id === 'KOR' && v.national.focus.units === 1 && v.national.focus.pack === false);
  assert.deepEqual(Object.keys(v.national.per100k).sort(), ['cases', 'deaths', 'hospitalised', 'newCases7', 'newDeaths7']);
  assert.equal(v.national.governance.id, 'central');
  assert.throws(() => sim.createGame(base, { focus: 'XXX', scenarioId: 'sarsx' }), /bad_config/);
  // a country the base world lacks is added by its pack (city-state, strong mandate)
  assert.ok(!('SGP' in base.byId));
  const sw = sim.composeFocusWorld(base, SG);
  assert.equal(sw.countries.length, base.countries.length + 1);
  assert.ok(sw.regions.southeast_asia.members.includes(sw.byId.SGP) && sw.countries[sw.byId.MYS].neighbors.includes('SGP'));
  const sg = sim.createGame(sw, { focus: 'SGP', scenarioId: 'sarsx', seed: 'r5-sg' });
  assert.equal(sg.nat.gov, 'citystate');
  for (let d = 0; d < 20; d++) { sim.step(sg, sw); resolveAll(sg, sw); }
  const vs = sim.getView(sg, sw);
  assert.equal(vs.national.focus.name.zh, '新加坡'); assert.equal(vs.national.governance.binding, true);
  assert.equal(sim.deserialize(sim.serialize(sg)).nat.gov, 'citystate');
  // the same country can be given to the receiving world before a handoff
  const { tw } = await taiwanWorld();
  assert.ok('SGP' in sim.composeNationalWorld(sim.withCountry(base, 'SGP', SG.country), tw).byId);
});

test('focus-country mode: a light region list becomes a sub-national map with hubs, mixing and the pack\'s labels and wording', async () => {
  const base = await bestWorld(), jw = sim.composeFocusWorld(base, JP);
  assert.equal(jw.national.nodes.length, 5); assert.equal(jw.national.home, 'JPN'); assert.ok(!('JPN' in jw.byId));
  assert.equal(jw.countries.length, base.countries.length + 4);
  let pop = 0; for (const i of jw.national.nodes) pop += jw.countries[i].pop;
  assert.equal(pop, 125e6);
  assert.deepEqual([...new Set(jw.national.ports.map((p) => p.kind))].sort(), ['airport', 'fishing', 'seaport']);
  assert.ok(Math.abs(jw.national.gateways.reduce((a, b) => a + b, 0) - 1) < 0.01 && jw.national.gateways[0] > jw.national.gateways[3]);
  assert.ok(jw.links.dom.length >= 5, 'adjacency, explicit mixing and a link to the largest region');
  assert.equal(jw.countries[jw.byId['JP-KANTO']].beds, base.countries[base.byId.JPN].beds, 'regions inherit the national per-capita profile');
  const st = sim.createGame(jw, { focus: 'JPN', scenarioId: 'sarsx', seed: 'r5-jp', start: { seeds: [{ node: 'JP-KANTO', n: 40 }] } });
  assert.equal(st.nat.n, 5); assert.equal(st.nat.gov, 'request'); assert.equal(st.nat.pop, 125e6);
  for (let d = 0; d < 30; d++) { sim.step(st, jw); resolveAll(st, jw); }
  sim.drainOutbox(st);
  assert.equal(act(st, jw, { type: 'nat.alert', scope: { kind: 'home' }, level: 2 }), 'ok');
  const keys = sim.drainOutbox(st).map((e) => e.key);
  assert.ok(keys.includes('abroad.jp.news.request') && !keys.includes('sim.nat.news.alert_set'), 'the pack\'s wording replaces the engine key');
  const v = sim.getView(st, jw);
  assert.equal(v.national.counties.length, 5); assert.equal(v.national.focus.labels.centre.ja, '政府対策本部'); assert.equal(v.keyMap['sim.nat.news.alert_set'], 'abroad.jp.news.request');
  assert.equal(v.national.counties.find((c) => c.id === 'JP-TOHOKU').alignment, 0.9);
  const back = sim.deserialize(sim.serialize(st));
  assert.deepEqual(back.keyMap, st.keyMap);
  // invalid packs are refused with reasons
  for (const bad of [{ id: 'JPN', governance: 'junta' }, { id: 'JPN', regions: [{ id: 'A1', pop: 5 }, { id: 'A1', pop: 1e6 }] }, { id: 'JPN', regions: [{ id: 'USA', pop: 1e6 }, { id: 'B2', pop: 1e6 }] },
    { id: 'JPN', keyMap: { 'pack.key': 'sim.x' } }, { id: 'JPN', labels: { centre: '<b>HQ</b>' } }, { id: 'JPN', regions: [{ id: 'A1', pop: 1e6, adj: ['ZZ'] }, { id: 'B2', pop: 1e6 }] }, { id: 'ZZZ' }]) {
    assert.throws(() => sim.composeFocusWorld(base, bad), (e) => e.message === 'sim.error.bad_focus' && e.errors.length > 0, JSON.stringify(bad).slice(0, 60));
  }
});

test('governance models: requests bind less, devolved regions answer for themselves, federal states go their own way, a city-state obeys at once', async () => {
  const base = await bestWorld(), jw = sim.composeFocusWorld(base, JP);
  const dead = {}, flags = {};
  for (const gov of sim.GOVERNANCE_IDS) {
    dead[gov] = 0;
    for (const seed of ['f5', 'g6', 'h7']) {
      const { st, summary } = playNational(jw, { focus: 'JPN', governance: gov, scenarioId: 'sarsx', seed }, 'mitigate', { days: 240 });
      dead[gov] += summary.national.deaths; flags[gov] = st.flags; assert.equal(summary.governance, gov);
    }
  }
  assert.ok(dead.request > dead.central, `requests cost lives against orders (${dead.request} vs ${dead.central})`);
  assert.ok(dead.federal > dead.central && dead.federal > dead.devolved, `a patchwork is the leakiest (${JSON.stringify(dead)})`);
  assert.ok(dead.citystate <= dead.central * 1.25, `a strong mandate is at least as tight (${dead.citystate} vs ${dead.central})`);
  assert.ok(!flags.central['gov.declined'] && !flags.request['gov.declined'] && !flags.citystate['gov.declined']);
  assert.ok(flags.federal['gov.declined'] > 0 && (flags.federal['gov.ease'] > 0 || flags.federal['gov.own'] > 0), 'states decline, then move on their own');
  // devolved: cooperation decides how many follow; pending requests are reconsidered weekly
  const ask = (local, seed = 'r5-dev') => {
    const st = sim.createGame(jw, { focus: 'JPN', governance: 'devolved', scenarioId: 'sarsx', seed, start: { meters: { local } } });
    for (let d = 0; d < 3; d++) sim.step(st, jw);
    const r = sim.applyAction(st, jw, { type: 'nat.alert', scope: { kind: 'home' }, level: 3 });
    assert.ok(r.ok);
    return { st, declined: r.result.declined.length, adopted: r.result.adopted };
  };
  let lo = 0, hi = 0;
  const a = ask(-55), b = ask(40); lo += a.declined; hi += b.declined;
  for (const seed of ['d1', 'd2', 'd3', 'd4', 'd5']) { lo += ask(-55, seed).declined; hi += ask(40, seed).declined; }
  assert.ok(lo > hi, `poor cooperation, more refusals (${lo} vs ${hi})`);
  assert.equal(a.adopted + a.declined, 5);
  const va = sim.getView(a.st, jw).national;
  assert.equal(va.counties.filter((c) => c.asked === 3).length, a.declined);
  assert.ok(va.counties.filter((c) => c.asked === 3).every((c) => c.alert < 3));
  assert.deepEqual(sim.deserialize(sim.serialize(a.st)).nat.alert.ask, a.st.nat.alert.ask);
  // a city-state order is in force the same day; a centrally commanded country with poor cooperation waits
  const now = (gov) => { const st = sim.createGame(jw, { focus: 'JPN', governance: gov, scenarioId: 'sarsx', seed: 'r5-cs', start: { meters: { local: -35 } } }); return sim.applyAction(st, jw, { type: 'nat.alert', scope: { kind: 'home' }, level: 2 }).result.ackDays; };
  assert.equal(now('citystate'), 0); assert.ok(now('central') > 0);
  for (const id of sim.GOVERNANCE_IDS) assert.ok(inAll(`sim.gov.model.${id}.name`) && inAll(`sim.gov.model.${id}.desc`), id);
});

test('animal reservoir: prevalence grows unless managed, spillover follows exposure, and every lever has its One Health price', async () => {
  const base = await bestWorld(), uw = sim.composeFocusWorld(base, US);
  const none = playCwd(uw, []);
  const r0 = none.sum.reservoir.actual;
  assert.ok(r0.finalPrevalence > 0.08 && r0.spillover > 20, JSON.stringify(r0));
  assert.deepEqual(none.sum.reservoir.actual, none.sum.reservoir.counterfactual, 'nobody acted: one world line');
  assert.equal(none.st.detect.detectDay, -1, 'with a 14-month incubation and no look-back, nothing is recognised');
  assert.equal(none.view.reservoir.items[0].host, 'cervid'); assert.equal(none.view.reservoir.items[0].iatrogenicRoute, true);
  assert.ok(!JSON.stringify(none.view.reservoir).includes(String(r0.finalPrevalence)), 'the view never carries the true prevalence');
  // surveillance + removal + movement control: prevalence falls, and so does spillover
  const cull = playCwd(uw, [{ type: 'rsv.test', level: 2 }, { type: 'rsv.cull', level: 2 }, { type: 'rsv.move', on: 1 }]);
  assert.deepEqual(cull.res, ['ok', 'ok', 'ok', 'ok']);
  const rc = cull.sum.reservoir;
  assert.ok(rc.actual.finalPrevalence < 0.3 * rc.counterfactual.finalPrevalence && rc.actual.spillover < rc.counterfactual.spillover, JSON.stringify(rc));
  const est = cull.view.reservoir.items[0].estimate;
  assert.ok(est && est.low <= est.prevalence && est.prevalence <= est.high && Math.abs(Math.log(est.prevalence / rc.actual.finalPrevalence)) < 1, JSON.stringify(est));
  assert.ok(cull.st.flags['rsv.found'] === 1 && cull.view.reservoir.foundDay !== null);
  assert.ok(cull.st.meters.conf < none.st.meters.conf, 'culling costs consent');
  // closing the season cuts exposure at once but lets the herd's prevalence run where harvest was the control
  const ban = playCwd(uw, [{ type: 'rsv.test', level: 1 }, { type: 'rsv.ban', on: 1 }]);
  const rb = ban.sum.reservoir;
  assert.ok(rb.actual.spillover < 0.75 * rb.counterfactual.spillover && rb.actual.finalPrevalence > rb.counterfactual.finalPrevalence, JSON.stringify(rb));
  // instrument reprocessing and donor deferral close the iatrogenic route (summed over seeds: the numbers are small)
  let iatA = 0, iatS = 0;
  for (const seed of ['i1', 'i2', 'i3']) { const r = playCwd(uw, [{ type: 'rsv.iatro', level: 2 }], 420, seed, -1).sum.reservoir; iatA += r.actual.iatrogenic; iatS += r.counterfactual.iatrogenic; }
  assert.ok(iatS > 0 && iatA < 0.6 * iatS, `iatrogenic ${iatA} vs ${iatS}`);
  // cervids have no vaccine; poultry do, and vaccinated flocks read low
  assert.equal(act(none.st, uw, { type: 'rsv.vax', on: 1 }), 'sim.reason.not_applicable');
  const av = sim.createGame(base, { scenario: AVIAN, seed: 'r5-av', coreEvents: false });
  assert.equal(act(av, base, { type: 'rsv.vax', on: 1 }), 'ok'); assert.equal(act(av, base, { type: 'rsv.test', level: 3 }), 'ok');
  for (let d = 0; d < 120 && !av.ended; d++) { sim.step(av, base); resolveAll(av, base); }
  const sa = sim.summarize(av, base).reservoir;
  assert.ok(sa.actual.peakPrevalence < sa.counterfactual.peakPrevalence, JSON.stringify(sa));
  // the levers are ordinary actions: listed, costed, translated; absent without a reservoir
  const ids = sim.listActions(none.st, uw).filter((a) => a.cat === 'reservoir').map((a) => a.id).sort();
  assert.deepEqual(ids, sim.RESERVOIR_ACTIONS.map((a) => a.id).sort());
  for (const id of ids) assert.ok(inAll(`sim.action.${id}.name`) && inAll(`sim.action.${id}.desc`), id);
  for (const h of [...sim.RSV_HOSTS, 'animal']) assert.ok(inAll('sim.rsv.host.' + h), h);
  const plain = sim.createGame(base, { scenarioId: 'sarsx', seed: 'p' });
  assert.equal(sim.listActions(plain, base).filter((a) => a.cat === 'reservoir').length, 0);
  assert.equal(act(plain, base, { type: 'rsv.cull', level: 1 }), 'sim.reason.wrong_mode');
  assert.equal(sim.getView(plain, base).reservoir, null);
});

test('long incubation: travel relocates carriers instead of multiplying them, and look-back finds the cases nobody recognised', async () => {
  const base = await bestWorld(), uw = sim.composeFocusWorld(base, US);
  const { st, sum } = playCwd(uw, [], 420);
  const r = sum.reservoir.actual;
  assert.ok(st.main.tot.cum <= (r.spillover + r.iatrogenic) * 1.25 + 5, `no phantom infections from travel: ${st.main.tot.cum} vs ${r.spillover}+${r.iatrogenic}`);
  const a = playCwd(uw, [{ type: 'rsv.test', level: 1 }], 420);
  assert.equal(a.res[1], 'ok');
  const lb = a.view.reservoir.lookback;
  assert.ok(lb && lb.runs === 1 && lb.cases > 0 && lb.earliestInfectionDay < 0, JSON.stringify(lb));
  assert.ok(a.st.detect.detectDay >= 200 && a.st.detect.detectDay <= 203, 'recognised because somebody went back through the records');
  assert.ok(a.st.main.tot.rep >= lb.cases && a.sum.reservoir.lookback.cases === lb.cases);
  // determinism and save/load in the middle of a reservoir game
  const b = playCwd(uw, [{ type: 'rsv.test', level: 1 }], 420);
  assert.equal(sim.serialize(a.st), sim.serialize(b.st));
  const mid = playCwd(uw, [{ type: 'rsv.test', level: 2 }, { type: 'rsv.cull', level: 1 }], 150);
  const copy = sim.deserialize(sim.serialize(mid.st));
  for (let d = 0; d < 60; d++) { sim.step(mid.st, uw); resolveAll(mid.st, uw); sim.step(copy, uw); resolveAll(copy, uw); }
  assert.equal(sim.serialize(copy), sim.serialize(mid.st));
  const bad = JSON.parse(sim.serialize(mid.st)); bad.state.rsv.cull = 9;
  assert.throws(() => sim.deserialize(JSON.stringify(bad)), /sim\.save\.invalid/);
  const bad2 = JSON.parse(sim.serialize(mid.st)); bad2.state.main.proc[0].p = ['x'];
  assert.throws(() => sim.deserialize(JSON.stringify(bad2)), /sim\.save\.invalid/);
});

test('handoff: a game abroad condenses into a validated object and seeds the Taiwan game by route, information quality and seed', async () => {
  const base = await bestWorld(), uw = sim.composeFocusWorld(base, US), { world: tw } = await taiwanWorld();
  const { st } = playCwd(uw, [{ type: 'rsv.test', level: 2 }], 300);
  const h = sim.exportHandoff(st, uw, { target: 'TWN', seeds: { arrivals: 6, mean: 4 }, quality: 0.9 });
  assert.ok(JSON.stringify(h).length < 20000, 'compact');
  assert.equal(h.from, 'USA'); assert.equal(h.day, 300); assert.equal(h.route.kind, 'coldchain'); assert.equal(h.reservoir.levers.test, 2);
  assert.ok(h.world.countries.USA && !Object.keys(h.world.countries).some((id) => id.startsWith('US-')), 'sub-national units fold into their country');
  assert.deepEqual(h.pathogen.def.processes[0].nodes.map((x) => x.id), ['CAN', 'USA']);
  assert.ok(h.pathogen.def.processes[0].prev0.USA > 0.04, 'the herd carries on from today\'s prevalence');
  assert.ok(h.pathogen.unknown.includes('vaccine') && h.pathogen.unknown.every((u) => inAll('sim.ho.unknown.' + u)));
  const v = sim.validateHandoff(JSON.parse(JSON.stringify(h)));
  assert.ok(v.ok, v.errors.join('; ')); assert.deepEqual(v.handoff, JSON.parse(JSON.stringify(h)));
  // untrusted input is refused, never executed
  const mut = (f) => { const x = JSON.parse(JSON.stringify(h)); f(x); return sim.validateHandoff(x).ok; };
  assert.equal(mut((x) => { x.version = 2; }), false);
  assert.equal(mut((x) => { x.route.kind = 'teleport'; }), false);
  assert.equal(mut((x) => { x.seeds.arrivals = 500; }), false);
  assert.equal(mut((x) => { x.pathogen.def.r0 = 1e9; }), false);
  assert.equal(mut((x) => { x.world.countries.USA[0] = -5; }), false);
  assert.equal(mut((x) => { x.flags['<img>'] = 1; }), false);
  assert.equal(mut((x) => { x.info.quality = 7; }), false);
  assert.equal(sim.validateHandoff(JSON.parse('{"format":"mystic-handoff","version":1,"__proto__":{"x":1}}')).ok, false);
  assert.equal(sim.validateHandoff({ ...h, pad: 'x'.repeat(500000) }).ok, false);
  assert.throws(() => sim.createGame(tw, { mode: 'national', home: 'TWN', handoff: { format: 'nope' } }), /bad_config/);
  // the Taiwan side
  const cfg = (await taiwanConfig('tw.sc.first_flight')).config; delete cfg.scenarioId; delete cfg.startISO;
  const mk = (seed, opts) => sim.createGame(tw, { ...cfg, seed, handoff: sim.exportHandoff(st, uw, { target: 'TWN', seeds: { arrivals: 6, mean: 4 }, quality: 0.9, ...opts }) });
  const t = mk('a', {});
  assert.equal(t.config.startISO, h.dateISO); assert.equal(t.path.id, 'r5.cwd'); assert.equal(t.handoff.arrivals.length, 6);
  assert.equal(t.main.cum[tw.byId.USA], h.world.countries.USA[0], 'the rest of the world continues from the summary');
  assert.equal(t.main.D[tw.byId.USA], h.world.countries.USA[5]);
  assert.ok(t.handoff.arrivals.every((a) => t.nat.hm[a.ci] === 1 && a.day >= 2 && a.day <= 16 && a.n >= 1 && a.leak <= a.n));
  assert.deepEqual(mk('a', {}).handoff.arrivals, t.handoff.arrivals, 'deterministic by seed');
  assert.notDeepEqual(mk('b', {}).handoff.arrivals, t.handoff.arrivals, 'and different for another seed');
  assert.ok(t.rsv.abroad === 1 && t.rsv.test === 2, 'the animals are somebody else\'s: their measures stand');
  assert.equal(act(t, tw, { type: 'rsv.cull', level: 1 }), 'sim.reason.no_authority'); assert.equal(act(t, tw, { type: 'rsv.iatro', level: 1 }), 'ok');
  assert.ok(t.flags['ho.active'] === 1 && t.flags['ho.quality'] === 90 && t.flags['ho.route.coldchain'] === 1 && t.flags['ho.rsv.found'] === 1);
  // county by route
  const county = (route) => { const c = {}; for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) for (const a of mk(seed, { route }).handoff.arrivals) { const id = tw.countries[a.ci].id; c[id] = (c[id] || 0) + 1; } return c; };
  const air = county('air'), fish = county('fishing'), sea = county('sea');
  assert.ok((air['TW-TAO'] || 0) > 18, 'air: Taoyuan ' + JSON.stringify(air));
  assert.ok((fish['TW-PIF'] || 0) + (fish['TW-ILA'] || 0) > 24, 'fishing harbours ' + JSON.stringify(fish));
  assert.ok((sea['TW-KEE'] || 0) + (sea['TW-KHH'] || 0) > 12 && !(sea['TW-TAO'] > 6), 'seaports ' + JSON.stringify(sea));
  // detection at entry by information quality
  const caught = (quality) => { let n = 0; for (let i = 0; i < 12; i++) n += mk('q' + i, { quality }).handoff.arrivals.filter((a) => a.caught).length; return n; };
  const cLo = caught(0.05), cHi = caught(0.95);
  assert.ok(cHi > cLo + 15, `good information, more arrivals found at entry (${cHi} vs ${cLo} of 72)`);
  // the pack may name the places and sizes itself
  const fx = mk('a', { route: 'product', seeds: { fixed: [{ county: 'TW-TPE', n: 2, day: 10 }, { node: 'TW-TXG', n: 1, day: 10 }], jitter: 3 } });
  assert.deepEqual(fx.handoff.arrivals.map((a) => [tw.countries[a.ci].id, a.n]).sort(), [['TW-TPE', 2], ['TW-TXG', 1]]);
  assert.ok(fx.handoff.arrivals.every((a) => a.day >= 7 && a.day <= 13));
  // it plays: imports are announced when found, the save round-trips, the debrief shows the whole plan
  const log = [];
  for (let d = 0; d < 60 && !t.ended; d++) { sim.step(t, tw); resolveAll(t, tw); log.push(...sim.drainOutbox(t)); }
  const nCaught = t.handoff.arrivals.filter((a) => a.caught).length;
  assert.ok(nCaught > 0 && log.filter((e) => e.key === 'sim.ho.news.caught').length === nCaught);
  assert.ok(t.detect.detectDay >= 0 && t.nat.impRep > 0);
  const view = sim.getView(t, tw);
  assert.equal(view.handoff.interceptedCount, nCaught); assert.equal(view.handoff.information.band, 'high'); assert.equal(view.handoff.route.kind, 'coldchain');
  assert.ok(!JSON.stringify(view.handoff).includes('"caught":0') && view.handoff.intercepted.length === nCaught, 'silent arrivals stay silent');
  assert.equal(sim.summarize(t, tw).handoff.arrivals.length, 6);
  const copy = sim.deserialize(sim.serialize(t), (await taiwanConfig('tw.sc.first_flight')).content);
  for (let d = 0; d < 20; d++) { sim.step(t, tw); resolveAll(t, tw); sim.step(copy, tw); resolveAll(copy, tw); }
  assert.equal(sim.serialize(copy), sim.serialize(t));
  const bad = JSON.parse(sim.serialize(t)); bad.state.handoff.arrivals[0].ci = 99999;
  assert.throws(() => sim.deserialize(JSON.stringify(bad)), /sim\.save\.invalid/);
  for (const k of ['sim.ho.news.briefing', 'sim.ho.news.caught', ...sim.ROUTE_KINDS.map((r) => 'sim.ho.route.' + r), ...sim.ENTRY_KINDS.map((r) => 'sim.ho.entry.' + r), 'sim.ho.quality.low', 'sim.ho.quality.mid', 'sim.ho.quality.high']) assert.ok(inAll(k), k);
});

test('handoff from a stock scenario: a respiratory outbreak abroad arrives by air with the world already burning', async () => {
  const base = await bestWorld(), { world: tw } = await taiwanWorld(), jw = sim.composeFocusWorld(base, JP);
  const { st } = playNational(jw, { focus: 'JPN', scenarioId: 'sarsx', seed: 'r5-ho', start: { seeds: [{ node: 'JP-KANTO', n: 60 }] } }, 'open', { days: 120 });
  const h = sim.exportHandoff(st, jw);
  assert.equal(h.pathogen.def, null); assert.equal(h.pathogen.scenarioId, 'sarsx'); assert.equal(h.route.kind, 'air');
  assert.ok(h.world.countries.JPN[0] > 100 && h.info.importsPerDay > 0 && h.seeds.arrivals >= 1);
  const cfg = (await taiwanConfig('tw.sc.first_flight')).config; delete cfg.scenarioId; delete cfg.startISO;
  const t = sim.createGame(tw, { ...cfg, seed: 'r5-tw', handoff: h });
  assert.equal(t.config.scenarioId, 'sarsx');
  assert.equal(t.main.tot.cum, 0, 'nothing at home yet');
  assert.ok(Math.abs(t.main.cum[tw.byId.JPN] - h.world.countries.JPN[0]) <= 1);
  let act0 = 0; for (let i = 0; i < t.main.S.length; i++) act0 += t.main.E[0][i] + t.main.I[0][i];
  const twn = h.world.countries.TWN || [0, 0, 0];           // whatever the source game had in Taiwan is replaced by the planned arrivals
  assert.ok(Math.abs(act0 - (h.world.totals.active - twn[1] - twn[2])) <= h.world.affected, 'active infections carried over');
  for (let d = 0; d < 45 && !t.ended; d++) { sim.step(t, tw); resolveAll(t, tw); }
  assert.ok(t.nat.agg.cum > 0, 'it reached Taiwan');
  assert.ok(t.main.tot.cum > h.world.totals.cum, 'and the world kept going');
});

test('follow-ups: narration text from a save is restricted, and the counterfactual carries a significance flag', async () => {
  const base = await bestWorld();
  const st = sim.createGame(base, { scenarioId: 'sarsx', seed: 'r5-f' });
  const v0 = sim.getView(st, base).counterfactual;
  assert.deepEqual([v0.verdict, v0.significant, v0.forked], ['identical', false, false]);
  assert.ok(inAll(v0.readoutKey));
  for (let d = 0; d < 40; d++) { sim.step(st, base); resolveAll(st, base); }
  const v1 = sim.getView(st, base).counterfactual;
  assert.equal(v1.significant, v1.verdict === 'better' || v1.verdict === 'worse'); assert.ok(inAll(v1.readoutKey));
  assert.ok(sim.deserialize(sim.serialize(st)), 'a genuine save passes');
  const tamper = (f) => { const doc = JSON.parse(sim.serialize(st)); f(doc.state); return () => sim.deserialize(JSON.stringify(doc)); };
  assert.throws(tamper((s) => { s.outbox.push({ type: 'news', key: 'sim.news.x', params: { country: '<img src=x onerror=alert(1)>' }, day: 1, seq: 1 }); }), /sim\.save\.invalid/);
  assert.throws(tamper((s) => { s.outbox.push({ type: 'news', key: 'javascript:alert(1) //', params: {}, day: 1, seq: 1 }); }), /sim\.save\.invalid/);
  assert.throws(tamper((s) => { s.outbox.push({ type: 'news', key: 'sim.news.x', params: { tech: '@<script>' }, day: 1, seq: 1 }); }), /sim\.save\.invalid/);
  assert.throws(tamper((s) => { s.outbox.push({ type: 'news', key: 'sim.news.x', params: { 'on click': 1 }, day: 1, seq: 1 }); }), /sim\.save\.invalid/);
  assert.throws(tamper((s) => { s.outbox.push({ type: 'news', key: 'sim.news.x', params: { country: { en: 'A', html: '<b>' } }, day: 1, seq: 1 }); }), /sim\.save\.invalid/);
  assert.throws(tamper((s) => { s.timeline.push({ day: 1, kind: 'x', note: 'a<b>c' }); }), /sim\.save\.invalid/);
  assert.ok(tamper((s) => { s.outbox.push({ type: 'news', key: 'pack.news.x', params: { country: { zh: '臺灣', en: 'Taiwan', ja: '台湾' }, n: 3, tech: '@sim.tech.x.name', note: 'Plain text, 100%.' }, day: 1, seq: 1 }); })());
  // a played game: the summary says whether the gap to "no response" is more than chance
  const { summary } = playNational((await taiwanWorld()).world, { ...(await taiwanConfig('tw.sc.first_flight')).config, seed: 'r5-sig' }, 'mitigate', { days: 200 });
  const c = summary.counterfactual;
  assert.equal(c.significant, c.verdict !== 'noise' && c.verdict !== 'identical'); assert.equal(c.readoutKey, 'sim.cf.verdict.' + c.verdict);
});
