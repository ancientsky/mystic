// Issue #33: the breather after a blocking screen (director defer → sim.pace.hold) kept the story decisions of UNKNOWN
// and Phantom in the engine's queue for weeks. Their texts speak of their own day, so they must come on it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStoryMeter } from './story-meter.mjs';
import { playHeadless, loadWorld } from '../campaign/headless.mjs';
import { EVENT_BY_ID } from '../../src/data/mystery/index.js';
import { EVENTS as CYBER } from '../../src/data/cyber/index.js';

const DAYS = { unknown: (id) => EVENT_BY_ID[id]?.trigger?.day, phantom: (id) => CYBER.find((e) => e.id === id)?.trigger?.day };

const LEAST = { unknown: 50, phantom: 25 };
for (const id of ['unknown', 'phantom']) for (const reader of ['steady', 'quick']) test(`${id}, ${reader} reader: every story decision is put to the player the day after it is sent, and none is lost`, async () => {
  const meter = createStoryMeter({ kind: id, reader, seed: 1 }); const sent = new Map(); const asked = new Set(); const screen = meter.screen; let n = 0; let dated = 0;
  meter.screen = (what, d) => {
    if (what === 'decision') {
      n++; asked.add(d.eventId); assert.ok(d.day - sent.get(d.eventId) <= 1, `${d.eventId}: sent on day ${sent.get(d.eventId)}, asked on day ${d.day}`);
      const span = DAYS[id](d.eventId); if (span) { dated++; assert.ok(d.day >= span[0] && d.day <= span[1] + 1, `${d.eventId} belongs to days ${span}, asked on day ${d.day}`); }
    }
    return screen(what, d);
  };
  const r = await playHeadless({ id, seed: `on-time-${id}`, world: await loadWorld(), meter, during: ({ state }) => { for (const e of state.events.queue) if (!sent.has(e.id)) sent.set(e.id, e.day); } });
  assert.ok(r.finished); assert.ok(n >= LEAST[id], `${n} decisions`); assert.ok(dated >= 10, `${dated} with days of their own`);
  assert.deepEqual([...sent.keys()].filter((x) => !asked.has(x)), [], 'sent, never asked');
  const s = meter.stats(); assert.ok(s.modalsWorst30s <= 2, 'the gate still keeps two sittings in thirty seconds'); assert.ok(s.gateSeconds <= 0.05 * s.seconds, 'little time at the door');
});

test('an older save with decisions held back for weeks: stale ones leave the queue, those still in their days are asked again', async () => {
  const world = await loadWorld(); const first = await playHeadless({ id: 'unknown', seed: 'late-save', world, stopDay: 30 });
  const save = first.save(); const sim = JSON.parse(save.simText); const c = JSON.parse(save.campaign); const fired = c.state.runner.fired; const day = first.days;
  const gone = fired.find((id) => EVENT_BY_ID[id].trigger.day?.[1] < day - 5); const open = Object.values(EVENT_BY_ID).find((e) => e.id === 'mev.autopsy'); assert.ok(gone && open.trigger.day[1] > day);
  if (!fired.includes(open.id)) fired.push(open.id);
  const s = sim.state ?? sim; assert.ok(Array.isArray(s.events.queue), 'the engine save has its queue'); s.events.queue.push({ id: gone, day: 5, ci: -1 }, { id: open.id, day: day - 4, ci: -1 });
  const asked = []; const rest = await playHeadless({ id: 'unknown', seed: 'late-save', world, stopDay: 45, save: { simText: JSON.stringify(sim), campaign: JSON.stringify(c) }, meter: { bind() {}, day() {}, scene() {}, screen: (w, d) => { if (w === 'decision') asked.push([d.eventId, d.day]); } } });
  assert.deepEqual(rest.record.warnings, []); assert.ok(!asked.some(([id]) => id === gone), 'a day long gone is not asked about');
  const hit = asked.find(([id]) => id === open.id); assert.ok(hit && hit[1] <= open.trigger.day[1] + 1, `asked again in its days: ${JSON.stringify(asked)}`);
});
