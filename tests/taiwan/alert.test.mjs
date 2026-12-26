// Cell broadcast pack: the mechanic, the scenes, the sound cues and the eggs (src/data/taiwan/events-alert).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { TW_ALERT_EVENTS, ALERT_CORE, ALERT_SCENES, ALERT_CUES, CBS_FLAGS } from '../../src/data/taiwan/events-alert/index.js';
import { ALERT_MEMES } from '../../src/data/taiwan/events-alert/memes.js';
import { ALERT_EGGS } from '../../src/data/taiwan/events-alert/eggs.js';
import { TW_MEME_EVENTS, TW_EASTER_EGGS } from '../../src/data/taiwan/events-light/index.js';
import { ALL_TAIWAN_EVENTS } from '../../src/data/taiwan/events-all.js';
import { TAIWAN_ACTIONS } from '../../src/data/taiwan/actions-draft.js';
import { toEventDefs } from '../../src/data/taiwan/adapter.js';
import { checkText } from '../../src/data/history/validate.js';
import { taiwanWorld, taiwanConfig } from '../sim/natbot.mjs';

const ACTION = 'tw.act.cell_broadcast';

test('counts and wiring', () => {
  assert.ok(ALERT_SCENES.length >= 12 && ALERT_MEMES.filter((e) => e.choices.length).length >= 6 && ALERT_EGGS.length >= 5);
  const all = new Set(ALL_TAIWAN_EVENTS.map((e) => e.id)), known = new Set([...all, ...TW_MEME_EVENTS.map((e) => e.id)]);
  for (const e of TW_ALERT_EVENTS) assert.ok(all.has(e.id), e.id);
  for (const e of ALERT_MEMES) assert.ok(!all.has(e.id) && TW_MEME_EVENTS.includes(e), e.id);
  for (const g of ALERT_EGGS) assert.ok(TW_EASTER_EGGS.includes(g), g.id);
  for (const id of Object.keys(ALERT_CUES)) assert.ok(known.has(id), id);
  assert.ok(!ALERT_CUES['tw.lt_cb_family_room'], 'the family room stays quiet');
  for (const m of JSON.stringify([ALERT_CORE, TAIWAN_ACTIONS]).matchAll(/"(tw\.cb_[a-z_]+)"/g)) assert.ok(all.has(m[1]), m[1]);
});

test('schema and text of the mechanic', () => {
  const err = [];
  for (const d of toEventDefs(ALERT_CORE, { homeScope: 'home' }).defs) { const r = sim.validateEventDef(d); if (!r.ok) err.push(`${d.id}: ${r.errors.join('; ')}`); }
  for (const e of ALERT_CORE) for (const t of [e.title, e.body, ...e.choices.flatMap((c) => [c.label, c.hint])]) {
    checkText(t, e.id, err);
    if (/[0-9０-９]/.test(t.zh + t.en + t.ja) || /臺/.test(t.zh)) err.push(`${e.id}: digits or 臺`);
  }
  assert.deepEqual(err, []);
});

/** Send `times` broadcasts, `gap` days apart, always with the same choices. Returns the state and the events seen. */
async function send(times, gap, picks, tail = 6) {
  const { world } = await taiwanWorld(), { config } = await taiwanConfig('tw.sc.first_flight');
  const st = sim.createGame(world, { difficulty: 'officer', mode: 'national', home: 'TWN', ...config, seed: 'cbs-1' }), seen = [];
  const day = () => {
    sim.step(st, world);
    for (const p of [...st.pendingDecisions]) {
      const v = sim.getView(st, world).pendingDecisions.find((x) => x.id === p.id), open = v.choices.filter((c) => c.available);
      const want = picks[v.eventId] ?? picks[p.eventId];
      sim.resolveDecision(st, world, p.id, (open.find((c) => c.id === want) || open.at(-1)).id);
    }
    for (const e of sim.drainOutbox(st)) if (e.event && /^tw\.cb_/.test(e.event)) seen.push(e.event);
  };
  // wait for a phase in which the action is open: the day depends on how the outbreak runs, not on the calendar
  const open = () => { const p = st.flags['tw.phase']; return p >= 1 && p <= 5; };
  for (let i = 0; i < 20 || (!open() && i < 120); i++) day();
  for (let k = 0; k < times; k++) { const r = sim.applyAction(st, world, { type: ACTION }); assert.ok(r.ok, JSON.stringify(r)); for (let i = 0; i < gap; i++) day(); }
  for (let i = 0; i < tail; i++) day();
  return { st, seen };
}
const MORNING = { 'tw.cb_draft': 'action', 'tw.cb_send': 'morning', 'tw.cb_proposal': 'criteria', 'tw.cb_footprint': 'trace', 'tw.cb_night_well': 'doors' };

test('the action opens the drafts, then the button, then the phones ring', async () => {
  const { st, seen } = await send(1, 6, MORNING);
  assert.equal(st.flags[CBS_FLAGS.sent], 1);
  for (const id of ['tw.cb_draft', 'tw.cb_send', 'tw.cb_fresh']) assert.ok(seen.includes(id), `${id} in ${seen}`);
  assert.ok(!seen.includes('tw.cb_tired') && !seen.includes('tw.cb_ignored'));
});

test('fatigue: the third in a row is ignored, and it fades', async () => {
  const { st, seen } = await send(3, 6, MORNING);
  const order = seen.filter((id) => ['tw.cb_fresh', 'tw.cb_tired', 'tw.cb_ignored'].includes(id));
  assert.deepEqual([...new Set(order)], ['tw.cb_fresh', 'tw.cb_tired', 'tw.cb_ignored']);
  assert.equal(st.flags[CBS_FLAGS.off], 1);
  const later = await send(1, 6, MORNING, 40);
  assert.equal(later.st.flags[CBS_FLAGS.recent], 0);
});

test('a nationwide send uses up twice the patience', async () => {
  const { st, seen } = await send(1, 6, { ...MORNING, 'tw.cb_send': 'nation' });
  assert.equal(st.flags[CBS_FLAGS.recent], 2);
  assert.ok(seen.includes('tw.cb_tired') && !seen.includes('tw.cb_fresh'));
});

test('eggs: the original sound, named options, no player text', () => {
  for (const g of ALERT_EGGS) if (g.payload.sfx) { assert.equal(g.payload.sfx, 'alert.cbs'); assert.equal(typeof g.payload.sfxOpts.phones, 'number'); assert.equal(typeof g.payload.sfxOpts.straggler, 'boolean'); }
});
