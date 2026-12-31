// The 2015 MERS replay (src/data/history/campaigns/korea-mers.js): decisions move the scripted hospital clusters, each
// named ending can be reached, and the campaign is played on the Korean focus world.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildHistoryContent, loadCaseFile } from '../../src/campaign/history/catalog.js';
import { createHistoryPlugin, namedEnding, storyFlags } from '../../src/campaign/history/plugin.js';
import { endingTitleOf } from '../../src/meta/result.js';
import { createSession, sim } from '../campaign-tw/harness.mjs';
import { koreaWorld } from '../sim/koreaworld.mjs';

const ID = 'camp.merskorea2015';
const built = await buildHistoryContent(ID); const world = await koreaWorld(); const C = built.campaign;
const beatOf = (id) => C.beats.find((b) => `${built.slug}.${b.id.slice(2)}` === id);
const score = (o) => Object.entries(o.effects).reduce((a, [k, v]) => (/^flag:mers\.(er|dj|late|dialysis)$/.test(k) ? a + v : a), 0);
const pickBy = (cmp) => ({ pick: (open, v) => { const b = beatOf(v.eventId); if (!b) return open[0]; const list = b.choices.filter((o) => open.some((x) => x.id === o.id)); list.sort(cmp); return open.find((x) => x.id === list[0].id); } });
const best = pickBy((a, b) => score(b) - score(a)); const worst = pickBy((a, b) => score(a) - score(b));
const HISTORY = { pick: (open, v) => { const b = beatOf(v.eventId); return open.find((x) => x.id === C.historicalPolicy.choices[b?.id]) || open[0]; } };
async function play(bot, seed) {
  const plugin = createHistoryPlugin({ built, seed, world, words: {}, loadCase: loadCaseFile }); const s = createSession(plugin, world, { seed });
  await s.start(); await s.toEnd(bot, 120); assert.ok(s.finished); assert.equal(s.log.error, undefined); const { summary, out } = await s.end(); return { s, summary, m: out.model };
}

test('korea: the campaign is played from Korea, in neutral wording, with every chapter reached', async () => {
  assert.equal(built.config.focus, 'KOR'); assert.ok(built.config.keyMap['sim.nat.meter.ly']); assert.equal(C.beats.length, 19);
  const { s, m, summary } = await play(HISTORY, 'k1');
  assert.equal(s.state.nat ? world.national.home : null, 'KOR'); assert.equal(s.plugin.state.beats.length, 19); assert.equal(s.plugin.state.choices.filter((c) => beatOf(c.event)).length, 19);
  assert.ok(m.named && m.named.title.zh && m.named.text.ja, 'a named ending'); assert.equal(m.lost, false); assert.ok(m.origin.lat > 33 && m.origin.lat < 39);
  assert.deepEqual(endingTitleOf({ ...summary, override: { endingId: m.endingId, model: m } }).title, m.named.title, 'the result page shows the named ending');
  sim.deserialize(sim.serialize(s.state), built.content);
});

test('korea: what the player decides changes how large the outbreak becomes', async () => {
  const mean = async (bot) => { let n = 0; for (const seed of ['a', 'b', 'c']) { const { m } = await play(bot, seed); n += m.compare.you.deaths / m.compare.shadow.deaths; } return n / 3; };
  const [good, hist, bad] = [await mean(best), await mean(HISTORY), await mean(worst)];
  assert.ok(good < hist * 0.6, `best ${good} against history ${hist}`); assert.ok(bad > hist * 1.15, `worst ${bad} against history ${hist}`); assert.ok(bad < 1.1, `worst ${bad} against no action`);
});

test('korea: the phone call needs the wide contact list; each beat keeps a free, unconditional choice', () => {
  const er = built.content.extraEvents.find((e) => e.id.endsWith('.er')); assert.deepEqual(er.choices.find((c) => c.id === 'call').requires, { flag: 'mers.wide' });
  for (const e of built.content.extraEvents) if (e.id.startsWith(`${built.slug}.`)) assert.ok(e.choices.some((c) => !c.requires && !c.cost), e.id);
});

test('korea: a chapter keeps its date while the pacing breather holds everything else back', () => {
  const st = sim.createGame(world, { seed: 'hold', ...built.config }); const day = {};
  for (let i = 0; i < 12; i++) { sim.pace.hold(st, 10); sim.step(st, world); for (const p of [...st.pendingDecisions]) { day[p.eventId] = st.day; sim.resolveDecision(st, world, p.id, sim.getView(st, world).pendingDecisions.find((x) => x.id === p.id).choices.find((c) => c.available).id); } }
  for (const b of C.beats.filter((x) => x.trigger.day < 10)) { const d = day[`${built.slug}.${b.id.slice(2)}`]; assert.ok(d >= b.trigger.day && d <= b.trigger.day + 2, `${b.id}: day ${d}`); }
});

test('korea: every named ending can be reached by real choices, and any run gets one or the plain verdict', () => {
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; const seen = {}; let none = 0; const N = 6000;
  for (let i = 0; i < N; i++) {
    const lean = Math.floor(rnd() * 4); let wide = false; let map = false;        // players are not coin flips: some runs lean to one kind of answer
    const choices = C.beats.map((b) => { const o = b.choices.filter((x) => !x.requires || (x.requires.flag === 'mers.wide' ? wide : map)); const c = lean < 3 && rnd() < 0.7 ? o[Math.min(lean, o.length - 1)] : o[Math.floor(rnd() * o.length)]; if (c.effects['flag:mers.wide']) wide = true; if (c.effects['flag:mers.map']) map = true; return { event: `${built.slug}.${b.id.slice(2)}`, choice: c.id }; });
    const flags = storyFlags(C, choices, beatOf); const share = 0.18 + 0.5 * Math.max(0, 1 - ((flags.er || 0) + (flags.late || 0) / 2) / 150) + rnd() * 0.08; const verdict = share < 0.35 ? 'lower' : share > 0.72 ? 'higher' : 'within';
    const e = namedEnding(C, { verdict, share, flags }); if (e) seen[e.id] = (seen[e.id] || 0) + 1; else none++;
  }
  for (const e of C.endings) assert.ok(seen[e.id] >= N * 0.005, `${e.id}: ${seen[e.id] || 0} of ${N}`);
  console.log(`# korea endings: ${JSON.stringify(seen)}, plain ${none}`); assert.ok(none < N * 0.5);
});
