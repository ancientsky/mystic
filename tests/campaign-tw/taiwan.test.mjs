// 「指揮中心」 Taiwan Command, headless: every registered scenario against the real engine with a scripted player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { worlds, sim, createSession, nationalBot, checkTables } from './harness.mjs';
import { SCENARIOS, POSTINGS, buildTaiwanContent, FLAG_PREFIX } from '../../src/campaign/taiwan/scenarios.js';
import { createTaiwanPlugin, SPAN, cleanSetup } from '../../src/campaign/taiwan/plugin.js';
import { NATIONAL_STRINGS, TAIWAN_STRINGS } from '../../src/campaign/taiwan/strings.js';
import { TAIWAN_CARD } from '../../src/campaign/taiwan/strings-card.js';

const LOCALES = ['zh-TW', 'en', 'ja'];
const TONES = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'];
const isTri = (v) => v && typeof v === 'object' && LOCALES.every((l) => typeof v[l === 'zh-TW' ? 'zh' : l] === 'string' && v[l === 'zh-TW' ? 'zh' : l].trim());
const src = (dir) => readdirSync(new URL(dir, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => readFileSync(new URL(dir + f, import.meta.url), 'utf8')).join('\n');
const SOURCES = src('../../src/campaign/taiwan/') + src('../../src/campaign/history/') + src('../../src/ui/national/');

test('taiwan: interface strings are complete in three locales and every referenced key exists', async () => {
  const all = new Set([...checkTables(NATIONAL_STRINGS, 'national'), ...checkTables(TAIWAN_STRINGS, 'taiwan'), ...checkTables(TAIWAN_CARD, 'card')]);
  for (const m of SOURCES.matchAll(/['`]((?:taiwan|national)\.[A-Za-z0-9_.-]+)['`]/g)) {
    const k = m[1];
    if (k === 'taiwan.posting' || /^taiwan\.(act|end)\.$/.test(k)) continue;              // an effect source tag, and prefixes of pack keys
    assert.ok(all.has(k), `key used in source but not defined: ${k}`);
  }
  // dynamic families
  const { PHASES } = await import('../../src/campaign/taiwan/scenarios.js');
  for (const p of PHASES) for (const s of ['sub', 'line']) assert.ok(all.has(`taiwan.phase.${p.id}.${s}`), `phase text ${p.id}.${s}`);
  const { DESK_DEFS } = await import('../../src/ui/national/desks.js').catch(() => ({ DESK_DEFS: null }));   // imports the HUD kit: fine in node
  if (DESK_DEFS) for (const d of DESK_DEFS) { assert.ok(all.has(`national.desk.${d.id}`)); for (const t of d.tabs) assert.ok(all.has(`national.tab.${t.id}`), `tab ${t.id}`); }
  for (const s of ['done', 'open', 'holding', 'slipping', 'failed', 'note']) assert.ok(all.has(`national.obj.${s}`));
  for (const k of ['taiwan', 'history']) for (const s of ['orders.kicker', 'orders.title', 'orders.begin', 'debrief.next.kicker', 'debrief.next.title', 'debrief.next.text', 'debrief.again', 'debrief.other']) {
    if (k === 'taiwan') assert.ok(all.has(`taiwan.${s}`), `taiwan.${s}`);
  }
  // shipped locale files must not already define these keys (addStrings would refuse them), and 台 is written 台
  const shipped = new Set();
  for (const d of ['ui', 'hud', 'sim', 'events', 'cine', 'meta', 'codex']) for (const k of Object.keys((await import(`../../src/i18n/locales/en/${d}.js`)).default)) shipped.add(k);
  for (const k of all) assert.ok(!shipped.has(k), `collides with a shipped key: ${k}`);
  for (const t of [NATIONAL_STRINGS, TAIWAN_STRINGS, TAIWAN_CARD]) for (const [k, v] of Object.entries(t['zh-TW'])) assert.ok(!v.includes('臺'), `zh-TW uses 臺 in ${k}`);
});

test('taiwan: every national action type the engine can list has a parameter label', async () => {
  const { world } = await worlds();
  const built = await buildTaiwanContent({ scenarioId: SCENARIOS[0].id, posting: 'central' });
  const plugin = createTaiwanPlugin({ built, seed: 'p', world });
  const s = createSession(plugin, world, { seed: 'p' });
  const types = new Set();
  for (const d of sim.listActions(s.state, world, { kind: 'home' })) {
    for (const p of d.params) types.add(p.type);
    if (!d.nameKey) { assert.ok(isTri(d.name), `pack action ${d.id} has a trilingual name`); for (const l of LOCALES) assert.ok(built.strings[l][plugin.model.actionName(d.id)], `registered name of ${d.id} in ${l}`); }
  }
  for (const t of types) if (!['scope', 'country'].includes(t)) assert.ok(NATIONAL_STRINGS.en[`national.desk.param.${t}`], `national.desk.param.${t}`);
});

test('taiwan: cleanSetup accepts only known scenarios and postings', () => {
  assert.deepEqual(cleanSetup({ scenario: 'nope', posting: 'x' }), { scenario: null, posting: 'central' });
  assert.deepEqual(cleanSetup({ scenario: SCENARIOS[2].id, posting: POSTINGS[3] }), { scenario: SCENARIOS[2].id, posting: POSTINGS[3] });
  assert.equal(POSTINGS.length, 7);
  assert.ok(SCENARIOS.length >= 11 && SCENARIOS.some((s) => s.family === 'ecommerce'));
});

SCENARIOS.forEach((sc, i) => {
  const posting = POSTINGS[i % POSTINGS.length];
  test(`taiwan: ${sc.id} as ${posting} starts, runs, saves, restores and ends`, async () => {
    const { world } = await worlds();
    const built = await buildTaiwanContent({ scenarioId: sc.id, posting });
    // pack integration fixed on this side
    assert.equal(built.config.mode, 'national'); assert.equal(built.config.home, 'TWN'); assert.equal(built.config.flagPrefix, FLAG_PREFIX);
    assert.equal(built.config.coreEvents, false); assert.deepEqual(built.config.pacing.gap, [4, 7]);
    assert.ok(built.config.start.pc >= 30 && built.config.start.pc <= 100, `start.pc on the 0–100 scale (${built.config.start.pc})`);
    if (sc.id === 'tw.sc.summer_classroom') assert.equal(built.config.scenarioId, 'ev71');
    assert.ok(built.content.extraEvents.length >= 384, `events: ${built.content.extraEvents.length}`);
    checkTables(built.strings, `pack strings ${sc.id}`);
    for (const ev of built.content.extraEvents) for (const k of [ev.titleKey, ev.bodyKey, ...(ev.choices || []).map((c) => c.labelKey)]) if (typeof k === 'string') assert.ok(built.strings.en[k] !== undefined, `event text ${k}`);

    const plugin = createTaiwanPlugin({ built, seed: `s${i}`, world });
    assert.equal(plugin.config.start.maxDays <= (SPAN[sc.id] || 365), true);
    const a = createSession(plugin, world, { seed: `s${i}` });
    assert.equal((a.state.xevSkipped || []).length, 0, 'no pack event was rejected by the engine');
    assert.equal(sim.getView(a.state, world).national.counties.length, 22);
    await a.start();
    assert.equal(a.log.error, undefined);
    assert.ok(a.log.titleCards.length >= 1 && a.log.beats.length >= 1, 'cold open presented');
    assert.equal(plugin.state.opened, true);
    for (let d = 0; d < 60; d++) { await a.step(nationalBot()); if (d % 10 === 0) for (const o of plugin.model.objectives(sim.getView(a.state, world))) assert.ok(NATIONAL_STRINGS.en[`national.obj.${o.status}`], `label for objective status ${o.status}`); }
    const snap = a.save();
    assert.doesNotThrow(() => JSON.stringify(snap.campaign));
    assert.equal(snap.campaign.setup.scenario, sc.id); assert.equal(snap.campaign.setup.posting, posting);

    // restore into a fresh plugin and compare both continuations day for day
    const plugin2 = createTaiwanPlugin({ built: await buildTaiwanContent({ scenarioId: sc.id, posting }), seed: 'another-seed', state: snap.campaign, world });
    const b = createSession(plugin2, world, { seed: `s${i}`, simText: snap.simText });
    await b.start(true);
    assert.deepEqual(plugin2.serialize(), snap.campaign, 'campaign state restored exactly');
    assert.equal(sim.serialize(b.state), snap.simText, 'simulation restored exactly');
    await a.run(60, nationalBot()); await b.run(60, nationalBot());
    assert.equal(b.state.day, a.state.day);
    assert.deepEqual(plugin2.serialize(), plugin.serialize(), 'campaign state identical after the continuation');
    assert.equal(sim.serialize(b.state), sim.serialize(a.state), 'simulation identical after the continuation');
    assert.ok(a.state.day >= Math.min(120, plugin.config.start.maxDays) || a.finished, 'ran 120 days (or ended)');

    await a.toEnd(nationalBot());
    assert.ok(a.finished, 'the campaign finishes');
    assert.ok(a.state.day <= (SPAN[sc.id] || 365) + 1, `ends within its span (day ${a.state.day})`);
    const { out } = await a.end();
    assert.equal(out.handled, true);
    const m = out.model;
    assert.match(m.endingId, /^[a-z0-9_.-]+$/); assert.ok(TONES.includes(m.tone));
    const simKeys = (await import('../../src/i18n/locales/en/sim.js')).default;
    assert.ok(isTri(m.title) || built.strings.en[m.title] || TAIWAN_STRINGS.en[m.title] || simKeys[m.title], `ending title: ${JSON.stringify(m.title)}`);
    assert.ok(isTri(m.text) || built.strings.en[m.text] || TAIWAN_STRINGS.en[m.text] || simKeys[m.text], `ending text: ${JSON.stringify(m.text).slice(0, 80)}`);
    assert.equal(m.objectives.length, sc.objectives.length);
    for (const o of m.objectives) assert.ok(['done', 'failed', 'note'].includes(o.status), `final objective status ${o.status}`);
    assert.ok(m.cases.length >= 1, 'at least one case file was offered in-story');
    for (const c of m.cases) assert.ok(isTri(c.title), `case title ${c.id}`);
    assert.ok(Number.isFinite(m.stats.deaths) && m.series && m.series.infections.length > 0);
    if (posting !== 'central') { assert.ok(m.cast.length >= 1, 'regional cast epilogues'); for (const c of m.cast) assert.ok(isTri(c.name) && isTri(c.text)); }
    assert.doesNotThrow(() => JSON.stringify(plugin.serialize()));
  });
});

test('taiwan: delegating every case file is recorded and still ends', async () => {
  const { world } = await worlds();
  const built = await buildTaiwanContent({ scenarioId: 'tw.sc.white_coat', posting: 'tw_east' });
  const plugin = createTaiwanPlugin({ built, seed: 'd', world });
  const s = createSession(plugin, world, { seed: 'd', takeCases: false });
  await s.start(); await s.toEnd(nationalBot());
  const { out } = await s.end();
  assert.ok(out.model.cases.length >= 1 && out.model.cases.every((c) => c.delegated));
});

test('taiwan: Meme Mode is an opt-in that raises the flag, attaches its events and restores with the same content', async () => {
  const LT = await import('../../src/data/taiwan/events-light/index.js');
  const { world } = await worlds();
  const built = await buildTaiwanContent({ scenarioId: SCENARIOS[0].id, posting: 'central' });
  const pack = LT.twMemePack();
  assert.ok(pack.defs.length >= 10); for (const l of LOCALES) assert.ok(Object.keys(pack.locales[l]).length > 0);
  const cfg = LT.withTaiwanMemeMode(built.config, pack);
  const content = { ...built.content, extraEvents: [...built.content.extraEvents, ...pack.defs] };
  const plain = sim.createGame(world, { ...built.config, seed: 'm0' });
  assert.ok(!plain.flags.meme, 'an ordinary run never carries the flag');
  const state = sim.createGame(world, { ...cfg, seed: 'm1' });
  assert.equal(state.flags.meme, 1);
  assert.equal((state.xevSkipped || []).length, 0, 'no meme event was rejected by the engine');
  const back = sim.deserialize(sim.serialize(state), content);
  assert.equal(sim.attachContent(back, content).hashMatch, true, 'a restored meme run has the same definitions');
});
