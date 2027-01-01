// 「歷史重演」 History, headless: the seven playable campaigns against the real engine with a scripted player.
import test from 'node:test';
import assert from 'node:assert/strict';
import { worlds, sim, createSession, nationalBot, globalBot, checkTables } from '../campaign-tw/harness.mjs';
import { loadHistoryPack, catalogOf, buildHistoryContent, loadCaseFile, CASE_LINKS, DRAFT_REASON, spanOf } from '../../src/campaign/history/catalog.js';
import { createHistoryPlugin } from '../../src/campaign/history/plugin.js';
import { HISTORY_STRINGS } from '../../src/campaign/history/strings.js';
import { HISTORY_CARD } from '../../src/campaign/history/strings-card.js';
import { readFileSync, readdirSync } from 'node:fs';
import * as SHIPPED_EVENTS_EN from '../../src/i18n/locales/en/events.js';
const SHIPPED_EVENT_TEXT = SHIPPED_EVENTS_EN.default || Object.values(SHIPPED_EVENTS_EN)[0] || {};

import { koreaWorld } from '../sim/koreaworld.mjs';
const PLAYABLE = ['camp.flu1918', 'camp.flu1957', 'camp.h1n12009', 'camp.merskorea2015', 'camp.tw.sars2003', 'camp.tw.dengue.2015', 'camp.tw.covid.2021'];
const src = (dir) => readdirSync(new URL(dir, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => readFileSync(new URL(dir + f, import.meta.url), 'utf8')).join('\n');

test('history: catalogue has seven playable replays and seven locked drafts', async () => {
  const pack = await loadHistoryPack();
  const rows = catalogOf(pack.campaigns);
  assert.deepEqual(rows.filter((r) => r.playable).map((r) => r.id).sort(), [...PLAYABLE].sort());
  const locked = rows.filter((r) => !r.playable);
  assert.equal(locked.length, 7);
  for (const r of locked) { assert.ok(DRAFT_REASON[r.id], `reason for ${r.id}`); assert.ok(HISTORY_STRINGS.en[`history.locked.${r.reason}`]); await assert.rejects(() => buildHistoryContent(r.id), /history\.error\.locked/); }
  for (const r of rows) { assert.ok(r.title.zh && r.title.en && r.title.ja); assert.ok(r.span >= 60); }
});

test('history: interface strings are complete in three locales and every referenced key exists', async () => {
  const all = new Set([...checkTables(HISTORY_STRINGS, 'history'), ...checkTables(HISTORY_CARD, 'history card')]);
  const SOURCES = src('../../src/campaign/history/') + src('../../src/ui/national/');
  for (const m of SOURCES.matchAll(/['`](history\.[A-Za-z0-9_.-]+)['`]/g)) if (!/\.$/.test(m[1])) assert.ok(all.has(m[1]), `key used in source but not defined: ${m[1]}`);
  for (const v of ['lower', 'within', 'higher', 'nofigure', 'lost']) { assert.ok(all.has(`history.end.${v}.title`) && all.has(`history.end.${v}.text`)); if (v !== 'lost') assert.ok(all.has(`history.versus.verdict.${v}`)); }
  for (const c of ['verified', 'secondary', 'memory']) assert.ok(all.has(`history.fc.${c}`));
  for (const s of ['orders.kicker', 'orders.title', 'orders.begin', 'debrief.next.kicker', 'debrief.next.title', 'debrief.next.text', 'debrief.again', 'debrief.other']) assert.ok(all.has(`history.${s}`), `history.${s}`);
  const shipped = new Set();
  for (const d of ['ui', 'hud', 'sim', 'events', 'cine', 'meta', 'codex']) for (const k of Object.keys((await import(`../../src/i18n/locales/en/${d}.js`)).default)) shipped.add(k);
  for (const k of all) assert.ok(!shipped.has(k), `collides with a shipped key: ${k}`);
  for (const t of [HISTORY_STRINGS, HISTORY_CARD]) for (const [k, v] of Object.entries(t['zh-TW'])) assert.ok(!v.includes('臺'), `zh-TW uses 臺 in ${k}`);
  // the debrief never claims lives saved against the historical toll
  for (const [k, v] of Object.entries(HISTORY_STRINGS.en)) assert.ok(!/saved \{?\w*\}? ?lives|lives saved/i.test(v), `"lives saved" wording in ${k}`);
});

test('history: linked case files load and carry the linked id', async () => {
  for (const [camp, links] of Object.entries(CASE_LINKS)) for (const l of links) { const def = await loadCaseFile(l); assert.equal(def.id, l.id, `${camp} → ${l.file}`); assert.ok(def.nodes && def.title); }
});

for (const id of PLAYABLE) {
  test(`history: ${id} starts, runs, saves, restores and ends beside the record`, async () => {
    const { base, world: natWorld } = await worlds();
    const built = await buildHistoryContent(id);
    const national = built.campaign.sim.mode === 'national';
    const world = built.campaign.sim.home === 'KOR' ? await koreaWorld() : national ? natWorld : base; const bot = national ? nationalBot : globalBot;
    assert.equal(built.config.coreEvents, false);
    assert.equal(built.span, spanOf(built.campaign));
    checkTables(built.strings, `HISTORY_TEXT ${id}`);
    for (const ev of built.content.extraEvents) for (const k of [ev.titleKey, ev.bodyKey, ...(ev.choices || []).map((c) => c.labelKey)]) if (typeof k === 'string') assert.ok(built.strings.en[k] !== undefined || SHIPPED_EVENT_TEXT[k] !== undefined, `event text ${k}`);   // light events use the shipped locale
    const mk = (state) => createHistoryPlugin({ built, seed: state ? 'another-seed' : 'h', state, world: national ? world : null, loadCase: loadCaseFile });

    const plugin = mk();
    const a = createSession(plugin, world, { seed: 'h' });
    assert.equal((a.state.xevSkipped || []).length, 0);
    await a.start();
    assert.equal(a.log.error, undefined);
    assert.ok(a.log.titleCards.length >= 1 && a.log.beats.length >= 1);
    await a.run(40, bot());
    const snap = a.save();
    assert.equal(snap.campaign.campaign, id);
    const plugin2 = mk(snap.campaign);
    const b = createSession(plugin2, world, { seed: 'h', simText: snap.simText });
    await b.start(true);
    assert.deepEqual(plugin2.serialize(), snap.campaign, 'campaign state restored exactly');
    assert.equal(sim.serialize(b.state), snap.simText);
    await a.run(80, bot()); await b.run(80, bot());
    assert.deepEqual(plugin2.serialize(), plugin.serialize(), 'campaign state identical after the continuation');
    assert.equal(sim.serialize(b.state), sim.serialize(a.state), 'simulation identical after the continuation');
    assert.ok(a.state.day >= Math.min(120, built.span) || a.finished);

    await a.toEnd(bot());
    assert.ok(a.finished);
    assert.ok(a.state.day <= built.span + 1, `ends by its span (${a.state.day} / ${built.span})`);
    const { out } = await a.end();
    const m = out.model;
    assert.equal(out.handled, true);
    assert.match(m.endingId, /^hist\.(lower|within|higher|nofigure|lost)$/);
    assert.ok(HISTORY_STRINGS.en[`history.end.${m.lost ? 'lost' : m.verdict}.title`]);
    // history versus you: three columns, the record's range and basis, the fact-check status
    const { history, you, shadow } = m.compare;
    assert.ok(Number.isFinite(you.deaths) && Number.isFinite(you.cases) && you.days === a.state.day);
    assert.ok(shadow.deaths === null || Number.isFinite(shadow.deaths));
    const num = built.campaign.historicalOutcome.numeric;
    assert.equal(history.deaths, num.deaths ?? null); assert.equal(history.low, num.low ?? null); assert.equal(history.high, num.high ?? null);
    assert.ok(history.basis || m.record.deaths, 'the counting basis (or the record\'s own wording) is carried');
    if (num.basis) assert.equal(history.basis, num.basis);
    assert.ok(m.record.uncertainty && m.record.sources.length >= 1);
    assert.equal(m.factcheck.counts.verified + m.factcheck.counts.secondary + m.factcheck.counts.memory, m.factcheck.total);
    assert.ok(m.factcheck.total >= 1);
    assert.ok(m.choices.length >= 1, 'chapter decisions recorded');
    for (const c of m.choices) assert.ok(c.title.en && c.label.en);
    if (!m.lost) assert.equal(m.cases.length, CASE_LINKS[id].length, 'every linked case file was offered in-story');
    assert.ok(plugin.state.beats.length >= 1, 'chapters presented as title cards');
    assert.doesNotThrow(() => JSON.stringify(plugin.serialize()));
  });
}

for (const id of PLAYABLE) {
  test(`history: ${id} puts every chapter's decision on its date, however long the pacing breather holds the rest back`, async () => {
    const { base, world: natWorld } = await worlds(); const built = await buildHistoryContent(id); const C = built.campaign;
    const world = C.sim.home === 'KOR' ? await koreaWorld() : C.sim.mode === 'national' ? natWorld : base;
    const st = sim.createGame(world, { seed: 'dates', ...built.config }); const bot = C.sim.mode === 'national' ? nationalBot() : globalBot(); const asked = {};
    while (!st.ended && st.day < built.span) {
      sim.pace.hold(st, 14); bot.act(st, world); sim.step(st, world); sim.drainOutbox(st);
      for (const p of [...st.pendingDecisions]) { asked[p.eventId] ??= st.day; sim.resolveDecision(st, world, p.id, sim.getView(st, world).pendingDecisions.find((x) => x.id === p.id).choices.find((c) => c.available).id); }
    }
    let n = 0;
    for (const b of C.beats.filter((x) => x.trigger.day >= 0 && x.choices && x.trigger.day + 2 <= st.day)) { const d = asked[`${built.slug}.${b.id.replace(/^b\./, '')}`]; assert.ok(d >= b.trigger.day && d <= b.trigger.day + 2, `${b.id}: due day ${b.trigger.day}, asked day ${d}`); n++; }
    assert.ok(n >= 4, `${n} chapters checked`);
  });
}
