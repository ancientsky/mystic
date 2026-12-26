// 「境外起源」 Origin Abroad, headless: all 19 scenarios through Phase 1 (focus engine), the handoff, and Phase 2
// (Taiwan Command from the handoff), with the real engine and a scripted player. docs/ABROAD_INTEGRATION.md.
//   ABROAD_FULL=1   runs every scenario with all three choice policies (slow); the default rotates them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { worlds, sim, createSession, nationalBot, checkTables } from '../campaign-tw/harness.mjs';
import { composeTaiwan } from '../../src/campaign/taiwan/world.js';
import { AB_COUNTRIES, AB_SCENARIO_COUNT, loadAll, loadScenario, focusDef, countryOfScenario, SIZE, POLICY_BAND, DATES, sizeBand, endingFits, inWindow, storyDate } from '../../src/data/abroad/index.js';
import { POLICY } from './policies.mjs';
import * as E from '../../src/campaign/abroad/engine.js';
import { createAbroadPlugin, createArrivalPlugin, handoffView, WORDS } from '../../src/campaign/abroad/plugin.js';
import { ABROAD_STRINGS } from '../../src/campaign/abroad/strings.js';
import { ABROAD_CARD } from '../../src/campaign/abroad/strings-card.js';
import { ABROAD_ENDINGS } from '../../src/campaign/abroad/manifest.js';
import { NATIONAL_STRINGS, TAIWAN_STRINGS } from '../../src/campaign/taiwan/strings.js';

const FULL = process.env.ABROAD_FULL === '1';
const TONES = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'];
const isTri = (v) => v && typeof v === 'object' && ['zh', 'en', 'ja'].every((l) => typeof v[l] === 'string' && v[l].trim());
const POLICIES = {
  first: { pick: (open) => open[0] },
  last: { pick: (open) => open.at(-1) },
  mixed: (() => { let i = 0; return { pick: (open) => open[(i++) % open.length] }; })(),
};
const geo = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url), 'utf8'));
const all = (await loadAll()).flatMap((c) => c.scenarios);
const unread = new Map();                          // flag → scenarios that hand it over although no Taiwan event reads it
const reached = new Map();                         // scenario → Set of endings a policy reached on its own

async function taiwanWorld(base, cc) { return composeTaiwan(sim, cc === 'sg' ? E.baseWithExtras(sim, base) : base, geo).world; }

/** Phase 1 through the plugin with one policy; saves and restores in the middle. → { carry, session } */
async function phase1(sc, base, policy, seed) {
  const world = E.focusWorld(sim, base, sc.cc);
  const desk = sc.desks[seed.length % sc.desks.length].id;
  let carry = null;
  const scoreAbilities = () => ({ detect: { score: 61.2 }, comms: { score: null } });
  const mk = (state) => createAbroadPlugin({ sc, desk, p1: E.buildPhase1(sc, { desk }), seed, state, world, scoreAbilities, cleanCarry: (c) => E.cleanCarry(sim, c), onHandoff: (c) => { carry = c; } });
  let plugin = mk(null);
  let s = createSession(plugin, world, { seed });
  await s.start();
  assert.equal(s.log.error, undefined, `${sc.id}: cold open ${s.log.error?.stack}`);
  const half = Math.floor(sc.span / 2);
  for (let i = 0; i < half && !carry; i++) await s.step(POLICIES[policy]);
  if (!carry) {
    // save → restore → the same state and the same campaign state
    const saved = s.save(); const before = JSON.stringify(saved.campaign);
    plugin = mk(JSON.parse(JSON.stringify(saved.campaign)));
    const s2 = createSession(plugin, world, { seed, simText: saved.simText });
    await s2.start(true);
    assert.deepEqual(JSON.parse(JSON.stringify(plugin.serialize())), JSON.parse(before), `${sc.id}: Phase-1 campaign state survives a save`);
    assert.equal(sim.serialize(s2.state), saved.simText, `${sc.id}: Phase-1 sim state survives a save`);
    s = s2;
    for (let i = 0; i < sc.span + 60 && !carry; i++) await s.step(POLICIES[policy]);
  }
  assert.equal(s.log.error, undefined, `${sc.id}: ${s.log.error?.stack}`);
  assert.ok(carry, `${sc.id}: Phase 1 reaches the handoff (day ${s.state.day} of ${sc.span})`);
  assert.equal(s.finished, true, `${sc.id}: Phase 1 hands the run to the end flow`);
  const { out } = await s.end();
  assert.equal(out.handled, true); assert.equal(out.endingId, carry.endingId);
  assert.equal(out.next.campaign.id, 'abroad'); assert.equal(out.next.campaign.options.phase, 2);
  // one mission: the phase abroad is not recorded on its own, and its ability scores travel with the carry
  assert.equal(out.record, false, `${sc.id}: Phase 1 is not a career entry`);
  const { p1: phaseOne, ...rest } = out.next.campaign.options.carry;
  assert.deepEqual(rest, JSON.parse(JSON.stringify(carry)), `${sc.id}: the carry travels in the next session's options`);
  assert.equal(phaseOne.days, carry.record.days); assert.deepEqual(phaseOne.ab, { detect: 61, comms: null }, `${sc.id}: Phase-1 scores are packed as numbers`);
  carry = out.next.campaign.options.carry;
  return { carry, session: s, plugin, world };
}

test('abroad: catalogue — six countries, nineteen scenarios, one shape, stable ids', async () => {
  const { base } = await worlds();
  assert.equal(AB_COUNTRIES.length, 6); assert.equal(all.length, 19); assert.equal(AB_SCENARIO_COUNT, 19);
  const ids = new Set();
  for (const sc of all) {
    assert.ok(!ids.has(sc.id)); ids.add(sc.id);
    assert.equal(countryOfScenario(sc.id), sc.cc);
    for (const k of ['title', 'tagline', 'synopsis']) assert.ok(isTri(sc[k]), `${sc.id}.${k}`);
    assert.ok(isTri(sc.place.name) && isTri(sc.pathogen.name) && isTri(sc.route.title) && isTri(sc.route.text), `${sc.id}: place / agent / route text`);
    assert.ok(sc.desks.length >= 2 && sc.desks.every((d) => isTri(d.name) && ['local', 'regional', 'national'].includes(d.level)), `${sc.id}: desks`);
    assert.ok(sc.acts.length >= 3 && sc.acts.every((a, i) => a.n === i + 1 && isTri(a.title) && a.to > a.from), `${sc.id}: acts`);
    assert.ok(sc.endings.length >= 3 && sc.endings.every((e) => TONES.includes(e.tone) && isTri(e.title) && isTri(e.text)), `${sc.id}: endings`);
    assert.ok(sc.meters.length >= 3 && sc.meters.every((m) => isTri(m.name)), `${sc.id}: gauges`);
    assert.ok(sc.span >= 30 && sc.span <= 400);
    assert.ok(/^tw\.sc\.[a-z0-9_]+$/.test(sc.taiwan.scenario), `${sc.id}: names a Taiwan ruleset`);
  }
  // governance: single-unit countries never use the models that need regions
  for (const c of AB_COUNTRIES) {
    const def = focusDef(c.cc); assert.equal(def.governance, c.governance);
    if (!def.regions) assert.ok(!['devolved', 'federal'].includes(def.governance), `${c.cc}: a single unit cannot be ${def.governance}`);
    const w = E.focusWorld(sim, base, c.cc);
    assert.equal(w.national?.home, c.iso3, `${c.cc}: focus world composes`);
  }
  // the manifest the career page uses is the packs' endings, no more and no less
  assert.deepEqual(ABROAD_ENDINGS.map((e) => e.id).sort(), all.flatMap((s) => s.endings.map((e) => e.id)).sort());
});

test('abroad: interface strings are complete in three locales; every key the code names exists', () => {
  const keys = new Set([...checkTables(ABROAD_STRINGS, 'abroad'), ...checkTables(ABROAD_CARD, 'abroad-card'), ...checkTables(NATIONAL_STRINGS, 'national'), ...checkTables(TAIWAN_STRINGS, 'taiwan')]);
  const read = (dir, only) => readdirSync(new URL(dir, import.meta.url)).filter((f) => f.endsWith('.js') && (!only || only.test(f))).map((f) => readFileSync(new URL(dir + f, import.meta.url), 'utf8')).join('\n');
  const source = read('../../src/campaign/abroad/', /^(plugin|register|engine)\.js$/) + read('../../src/ui/national/', /^abroad/);
  for (const m of source.matchAll(/['`](abroad\.[A-Za-z0-9_.-]+)['`]/g)) {
    const k = m[1];
    if (/\.$/.test(k) || /^abroad\.(sc|meter)\./.test(k)) continue;        // prefixes of dynamic families and pack-made keys
    assert.ok(keys.has(k), `key used in source but not defined: ${k}`);
  }
  for (const v of Object.values(E.KEY_MAP)) assert.ok(keys.has(v), `keyMap target ${v}`);
  for (const [k, v] of Object.entries(WORDS)) { assert.ok(keys.has(v), `word ${v}`); assert.ok(k.startsWith('sim.') || keys.has(k), `word source ${k}`); }
  assert.equal(sim.validateKeyMap ? sim.validateKeyMap(E.KEY_MAP).ok !== false : true, true);
  for (const g of sim.GOVERNANCE_IDS) assert.ok(keys.has(`abroad.gov.${g}`), `governance line ${g}`);
  for (const u of sim.UNKNOWNS) assert.ok(keys.has(`abroad.unknown.${u}`), `unknown ${u}`);
  for (const l of ['local', 'regional', 'national']) for (const f of ['level', 'bonus']) assert.ok(keys.has(`abroad.setup.${f}.${l}`));
  for (const s of ['debrief.next.kicker', 'debrief.next.title', 'debrief.next.text', 'debrief.again', 'debrief.other']) assert.ok(keys.has(`abroad.${s}`));
});

test('abroad: the US cervid scenario runs on a real reservoir with real day counts', async () => {
  const sc = await loadScenario('ab.sc.us_long_season');
  const def = sc.build().scenarioDef;
  const rsv = (def.processes || []).filter((p) => p.kind === 'reservoir');
  assert.equal(rsv.length, 1); assert.equal(rsv[0].host, 'cervid');
  assert.ok(!(def.processes || []).some((p) => p.kind === 'spillover' || p.kind === 'vehicle'), 'no stand-in processes in the phase abroad');
  assert.ok(def.incub >= 365 && def.latent >= 365 && def.r0 === 0, 'incubation in years, no person-to-person spread');
  assert.ok(rsv[0].nodes.every((n) => /^US-/.test(n.id) || n.id === 'CAN'), 'the animals are in the focus world\'s regions');
  // "zombie" appears only inside quotation marks, and the text corrects it
  for (const l of ['zh', 'en', 'ja']) { const s = sc.synopsis[l]; for (const m of s.matchAll(/zombie|殭屍|ゾンビ/gi)) assert.ok(/["「『“]/.test(s.slice(Math.max(0, m.index - 2), m.index)), `${l}: the nickname is quoted`); }
  const world = E.focusWorld(sim, (await worlds()).base, 'us');
  const st = sim.createGame(world, { ...E.buildPhase1(sc, {}).config, seed: 'rsv' });
  const v = sim.getView(st, world);
  assert.ok(v.reservoir && v.reservoir.items[0].host === 'cervid');
  assert.ok(sim.listActions(st, world, { kind: 'home' }).some((a) => a.cat === 'reservoir'), 'the animal-side levers are offered');
});

const order = Object.keys(POLICIES);
for (const [i, sc0] of all.entries()) {
  test(`abroad: ${sc0.id} — Phase 1, every ending's handoff, Phase 2 for 60 days, saves in both phases`, async () => {
    const sc = await loadScenario(sc0.id);
    const { base } = await worlds();
    const p1 = E.buildPhase1(sc, {});
    for (const d of p1.config.extraEvents) { const r = sim.validateEventDef(d); assert.ok(!r || r.ok !== false, `${d.id}: ${JSON.stringify(r?.errors)}`); }
    const policies = FULL ? order : [order[i % order.length]];
    let last = null;
    for (const policy of policies) {
      const r = await phase1(sc, base, policy, `ab-${i}-${policy}`);
      const c = E.cleanCarry(sim, JSON.parse(JSON.stringify(r.carry)));
      assert.ok(c, `${sc.id}/${policy}: the carry validates`);
      assert.ok(sc.endings.some((e) => e.id === c.endingId), `${sc.id}/${policy}: ends on one of its own endings (${c.endingId})`);
      if (!reached.has(sc.id)) reached.set(sc.id, new Set()); reached.get(sc.id).add(c.endingId);
      assert.equal(c.handoff.origin, sc.iso3, `${sc.id}: the outbreak started in ${sc.iso3}`);
      // story and numbers: the ending fits the size the player saw; the calendar is the story's; knowledge is consistent
      assert.equal(c.size.band, sizeBand(sc.id, c.record.reportedCases)); assert.equal(c.size.reported, c.record.reportedCases);
      assert.ok(endingFits(sc.id, sc.endings.find((e) => e.id === c.endingId), c.size.band, c.size.reported), `${sc.id}/${policy}: ${c.endingId} fits band ${c.size.band} (${c.size.reported} cases)`);
      assert.ok(inWindow(c.record.dateISO, DATES[sc.id].handoff), `${sc.id}: leaves on ${c.record.dateISO}, inside ${DATES[sc.id].handoff}`);
      assert.equal(c.handoff.dateISO, c.record.dateISO, `${sc.id}: Taiwan's calendar starts on the day it left`);
      const hv0 = handoffView(sc, c);
      assert.equal(hv0.known.filter((k) => hv0.unknown.includes(k)).length, 0, `${sc.id}: nothing is both known and unknown`);
      assert.ok(!hv0.unknown.includes('agent'), `${sc.id}: a recognised outbreak has a named agent`);
      if (c.resolved.flags.includes('tw.f.ab_test_ready')) assert.ok(hv0.known.includes('diagnostic') && c.handoff.pathogen.known.dx === true, `${sc.id}: a published sequence is a working test`);
      assert.ok(isTri(hv0.season) && hv0.dateISO === c.record.dateISO);
      assert.ok(r.session.log.titleCards.some((t) => t.cine?.id === 'act:abroad-handoff'), `${sc.id}: the handoff beat was presented`);
      assert.ok(r.plugin.state.acts.length >= 2, `${sc.id}: acts advanced (${r.plugin.state.acts.map((a) => a.n)})`);
      assert.ok(r.plugin.state.decisions >= 6, `${sc.id}: decisions were asked (${r.plugin.state.decisions})`);
      assert.ok(r.plugin.state.light.n <= 3, `${sc.id}: light scenes stay rare (${r.plugin.state.light.n})`);
      if (sc.cases.length) assert.ok(r.plugin.state.cf.done.length >= 1, `${sc.id}: an embedded case file was played`);
      last = { ...r, carry: c };
    }
    // every ending of the scenario resolves a valid handoff from the final state and starts Phase 2
    const tw = await taiwanWorld(base, sc.cc);
    for (const e of sc.endings) {
      const forced = E.cleanCarry(sim, JSON.parse(JSON.stringify(E.makeCarry(sim, last.session.state, last.world, sc, { desk: last.carry.desk, endingId: e.id }))));
      assert.ok(forced && forced.endingId === e.id, `${e.id}: handoff resolves`);
      assert.ok(forced.resolved.seeds.length >= 1 && forced.resolved.arrivalDay >= 0, `${e.id}: seeds and an arrival day`);
      const hv = handoffView(sc, forced);
      assert.ok(isTri(hv.route.title) && Number.isFinite(hv.delta.arrivalDay) && Number.isFinite(hv.delta.seeds) && Number.isFinite(hv.delta.intel));
      const b = await E.buildPhase2(forced, sc);
      const g = sim.createGame(tw, { ...b.config, seed: 'e' });
      for (let d = 0; d < 3; d++) { for (const p of sim.getView(g, tw).pendingDecisions) sim.resolveDecision(g, tw, p.id, (p.choices.find((x) => x.available !== false) || p.choices[0]).id); sim.step(g, tw); sim.drainOutbox(g); }
      for (const f of forced.resolved.flags) assert.ok(g.flags[f], `${e.id}: flag ${f} is set in Taiwan`);
      for (const f of b.abroad.unread) { if (!unread.has(f)) unread.set(f, new Set()); unread.get(f).add(sc.id); }
    }
    // Phase 2 through the plugin: 60 days, a save in the middle, the combined debrief model
    const carry = last.carry;
    const built = await E.buildPhase2(carry, sc);
    const mk = async (state) => createArrivalPlugin({ sc, carry, built: state ? await E.buildPhase2(carry, sc) : built, seed: 'tw', state, world: tw });
    let plugin = await mk(null);
    assert.equal(plugin.id, 'abroad');
    let s = createSession(plugin, tw, { seed: 'tw' });
    await s.start();
    assert.ok(s.log.titleCards.length >= 2, 'arrival card, then the Taiwan cold open');
    const pathogen = carry.handoff.pathogen.def?.id || carry.handoff.pathogen.scenarioId;
    assert.equal(s.state.config.scenarioId, pathogen, `${sc.id}: Taiwan faces the pathogen that left ${sc.iso3}`);
    const bot = nationalBot();
    await s.run(30, bot);
    const saved = s.save();
    assert.equal(saved.campaign.phase, 2);
    plugin = await mk(JSON.parse(JSON.stringify(saved.campaign)));
    const s2 = createSession(plugin, tw, { seed: 'tw', simText: saved.simText });
    await s2.start(true);
    assert.deepEqual(JSON.parse(JSON.stringify(plugin.serialize())), saved.campaign, `${sc.id}: Phase-2 campaign state survives a save`);
    assert.equal(sim.serialize(s2.state), saved.simText, `${sc.id}: Phase-2 sim state survives a save`);
    await s2.run(30, bot);
    assert.equal(s2.log.error, undefined, `${sc.id}: ${s2.log.error?.stack}`);
    assert.ok(s2.state.day >= 60 || s2.finished, `${sc.id}: Phase 2 ran 60 days or reached a Taiwan ending (${s2.state.day} days)`);
    const model = plugin.conclude({ ...sim.summarize(s2.state, tw), campaign: null });
    assert.equal(model.campaignId, 'abroad'); assert.equal(model.abroad.ending.id, carry.endingId);
    assert.ok(Number.isFinite(model.abroad.arrivalDay) && Number.isFinite(model.abroad.base.arrivalDay) && model.abroad.record.days > 0);
    const out = await plugin.onEnd(s2.ctx, { ...sim.summarize(s2.state, tw), campaign: null });
    assert.equal(out.handled, true); assert.equal(out.endingId, carry.endingId); assert.ok(out.model.twEndingId);
    assert.notEqual(out.record, false, `${sc.id}: the Taiwan phase closes the mission with the one record`);
    assert.deepEqual(out.phases, [{ days: carry.record.days, ab: { detect: 61, comms: null } }], `${sc.id}: the single result covers both phases`);
  });
}

// ---- story and numbers (round 2) ---------------------------------------------------------------------------------
test('abroad: scale table — scenario × policy lands in the band its story describes, and the ending follows the numbers', async () => {
  const { base } = await worlds(); const rows = [];
  for (const sc0 of all) {
    const sc = await loadScenario(sc0.id); const z = SIZE[sc.id]; assert.ok(z && z.s < z.m && z.m < z.l && z.d > 0, `${sc.id}: bands are defined`);
    const world = E.focusWorld(sim, base, sc.cc); const cells = [];
    for (const [name, mk] of Object.entries(POLICY)) {
      let carry = null;
      const plugin = createAbroadPlugin({ sc, desk: sc.desks[0].id, p1: E.buildPhase1(sc, {}), seed: 'a', world, onHandoff: (c) => { carry = c; } });
      const s = createSession(plugin, world, { seed: `a-${name}` }); await s.start(); const bot = mk();
      for (let i = 0; i < sc.span + 60 && !carry; i++) await s.step(bot);
      assert.equal(s.log.error, undefined, `${sc.id}/${name}: ${s.log.error?.stack}`); assert.ok(carry, `${sc.id}/${name}: reaches the handoff`);
      const r = carry.record; const cap = z[POLICY_BAND[name]]; const e = sc.endings.find((x) => x.id === carry.endingId);
      assert.ok(r.reportedCases <= cap, `${sc.id}/${name}: ${r.reportedCases} reported cases, at most ${cap}`);
      assert.ok(r.reportedDeaths <= z.d, `${sc.id}/${name}: ${r.reportedDeaths} reported deaths, at most ${z.d}`);
      assert.ok(endingFits(sc.id, e, carry.size.band, r.reportedCases), `${sc.id}/${name}: ${e.id} (${e.tone}) for band ${carry.size.band}`);
      if (e.tone === 'triumphant') assert.equal(carry.size.band, 'S', `${sc.id}/${name}: a triumph is a contained outbreak`);
      if (carry.size.band === 'L') assert.ok(e.tone === 'grim' || e.tone === 'catastrophic', `${sc.id}/${name}: a wide outbreak ends grimly`);
      cells.push(`${name} ${r.reportedCases}/${r.reportedDeaths} ${carry.size.band} ${e.id.split('.').pop()}`);
    }
    rows.push(`  ${sc.id.padEnd(26)} S≤${z.s} M≤${z.m} L≤${z.l} | ${cells.join(' | ')}`);
  }
  console.log(`[abroad] scale table (reported cases/deaths, band, ending):\n${rows.join('\n')}`);
});

test('abroad: uk_hedgerow opens on its four known patients, with about a dozen infections behind them', async () => {
  const { base } = await worlds(); const sc = await loadScenario('ab.sc.uk_hedgerow'); const world = E.focusWorld(sim, base, sc.cc);
  assert.equal(SIZE[sc.id].open, 4);
  const plugin = createAbroadPlugin({ sc, desk: sc.desks[0].id, p1: E.buildPhase1(sc, {}), seed: 'a', world });
  const s = createSession(plugin, world, { seed: 'a' }); await s.start();
  assert.equal(s.state.main.tot.rep, 4, 'four cases on the official count on day 0');
  const behind = s.state.main.tot.cum - 4; assert.ok(behind >= 8 && behind <= 22, `infections behind them: ${behind}`);
  await s.step(POLICY.passive());
  assert.equal(s.log.error, undefined, s.log.error?.stack);
  const v = sim.getView(s.state, world); assert.ok(v.national.totals.repCases >= 4, `the HUD counts them from the first week (${v.national.totals.repCases})`);
  assert.equal(E.openOnKnownCases(s.state, world, sc), 0, 'only once, only on day 0');
  const text = sim.serialize(s.state); assert.ok(text.length > 100);
});

test('abroad: calendar — start dates, festival windows by date, handoff windows, weekly clocks', async () => {
  const { base } = await worlds();
  for (const sc0 of all) {
    const sc = await loadScenario(sc0.id); const D = DATES[sc.id]; assert.ok(D && isTri(D.season), `${sc.id}: a handoff season`);
    assert.ok(inWindow(storyDate(sc.startISO, sc.span, sc.weekly), D.handoff), `${sc.id}: the phase abroad ends inside its window`);
    assert.equal(!!sc.weekly, !!D.weeks, `${sc.id}: weekly scenarios are marked`);
    for (const t of [sc.route.title, sc.route.text]) assert.ok(isTri(t));
    // every festival an event waits for is in the calendar, and its flag fires on the day the story names
    const p1 = E.buildPhase1(sc, {}); const cal = p1.config.calendar || [];
    const wanted = new Set(JSON.stringify(p1.config.extraEvents).match(/ab\.fest\.[a-z_]+/g) || []);
    for (const f of wanted) assert.ok(cal.some((c) => `ab.fest.${c.id}` === f), `${sc.id}: ${f} has a calendar entry`);
    if (!cal.length) continue;
    const world = E.focusWorld(sim, base, sc.cc); const g = sim.createGame(world, { ...p1.config, seed: 'cal' }); const on = new Map();
    for (let d = 0; d < sc.span; d++) { for (const c of cal) if (g.flags[`ab.fest.${c.id}`]) on.set(c.id, [...(on.get(c.id) || []), d]); for (const p of sim.getView(g, world).pendingDecisions) sim.resolveDecision(g, world, p.id, (p.choices.find((x) => x.available !== false) || p.choices[0]).id); sim.step(g, world); sim.drainOutbox(g); }
    for (const c of cal) {
      const days = on.get(c.id) || []; assert.ok(days.length, `${sc.id}: festival ${c.id} happens during the phase`);
      const mid = `${String(c.solar[0]).padStart(2, '0')}-${String(c.solar[1]).padStart(2, '0')}`;
      assert.ok(days.some((d) => storyDate(sc.startISO, d).slice(5) === mid), `${sc.id}: ${c.id} is on ${mid}`);
    }
  }
  // the onsen charter no longer claims a date the clock cannot reach
  const onsen = await loadScenario('ab.jp.onsen');
  assert.ok(!/New Year's Eve|除夕/.test(`${onsen.route.text.en}${onsen.route.text.zh}`) && storyDate(onsen.startISO, onsen.span).startsWith('2028-04'));
});

test('abroad: a damaged carry is refused; flags the Taiwan pack does not read yet are listed', () => {
  assert.equal(E.cleanCarry(sim, null), null);
  assert.equal(E.cleanCarry(sim, { v: 1, scenarioId: 'ab.jp.onsen', handoff: { format: 'x' }, resolved: {} }), null);
  assert.equal(E.cleanCarry(sim, { v: 1, scenarioId: 'nope', handoff: {}, resolved: {} }), null);
  const lines = [...unread].sort(([a], [b]) => (a < b ? -1 : 1)).map(([f, set]) => `  ${f}  ← ${[...set].map((x) => x.replace(/^ab\.(sc\.)?/, '')).join(', ')}`);
  const organic = [...reached].map(([id, set]) => `  ${id}: ${[...set].map((x) => x.split('.').pop()).join(', ')}`);
  console.log(`[abroad] handed-over flags no Taiwan event reads yet (${lines.length}):\n${lines.join('\n')}`);
  console.log(`[abroad] endings the scripted policies reached on their own (the others were resolved by naming the ending):\n${organic.join('\n')}`);
});
