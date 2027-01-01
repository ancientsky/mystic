import test from 'node:test';
import assert from 'node:assert/strict';
import { worlds } from '../campaign-tw/harness.mjs';
import { DECISIONS, END_DAY, playDrill, compare } from '../../src/ui/drill/drill.js';
import { DRILL_STRINGS } from '../../src/ui/drill/strings.js';
import { STEPS, createTutorial } from '../../src/meta/tutorial.js';

test('the exercise: two sensible ways of playing it lead to different, repeatable results', async () => {
  const { base } = await worlds(); const a = playDrill(base, ['surv', 'team', 'open']); const b = playDrill(base, ['save', 'measures', 'hold']);
  assert.deepEqual(a.refused, []); assert.deepEqual(b.refused, []); assert.equal(a.marks.length, 4);
  for (const r of [a, b]) assert.equal(r.marks.at(-1).day, END_DAY, 'both are read on the same day');
  assert.notEqual(a.marks[1].detectDay, b.marks[1].detectDay); assert.ok(a.marks.at(-1).infected !== b.marks.at(-1).infected);
  assert.deepEqual(playDrill(base, ['surv', 'team', 'open']), a, 'the same choices give the same result');
});
test('every option can be ordered at its moment, and the review shows each of them once', async () => {
  const { base } = await worlds(); const r = compare(base, ['border', 'travel', 'lock']);
  r.rows.forEach((row, i) => { assert.deepEqual(row.map((o) => o.id), DECISIONS[i].options.map((o) => o.id)); assert.equal(row.filter((o) => o.chosen).length, 1); for (const o of row) assert.ok(o.end.infected >= o.end.reported && o.end.day === END_DAY); });
  for (const first of DECISIONS[0].options) for (const second of DECISIONS[1].options) for (const third of DECISIONS[2].options) assert.deepEqual(playDrill(base, [first.id, second.id, third.id]).refused, []);
  // what the texts claim: the surveillance choice finds it sooner here, and a team raises the reported figure
  assert.ok(r.rows[0][0].end.detectDay < r.rows[0][2].end.detectDay); assert.ok(r.rows[1][0].next.reported > r.rows[1][1].next.reported);
});
test('the words of the exercise exist for every decision and option, in three languages', () => {
  for (const l of ['zh-TW', 'en', 'ja']) for (const d of DECISIONS) { for (const k of ['t', 'b', 'g']) assert.ok(DRILL_STRINGS[l][`drill.${d.id}.${k}`]); assert.ok(DRILL_STRINGS[l][`drill.r.${d.id}`]); for (const o of d.options) for (const k of ['t', 'x', 'e']) assert.ok(DRILL_STRINGS[l][`drill.${o.id}.${k}`], `${l} ${o.id}.${k}`); }
});
test('the guide: "next time" brings it back, "never again" does not', () => {
  assert.ok(STEPS.length); const flags = { tutorial: 0, guide: 0 }; const totals = { runs: 9 }; const T = createTutorial({}, { career: () => ({ flags, totals }), setFlag: (k, v) => { flags[k] = v; } });
  assert.equal(T.shouldRun({}), false, 'not by itself after the first operations'); T.later(); assert.equal(T.shouldRun({}), true); T.end(); assert.equal(T.shouldRun({}), false); T.request(); assert.equal(T.shouldRun({}), true); assert.equal(T.shouldRun({ seed: 'DAILY-1' }), false);
});
