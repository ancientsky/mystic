import test from 'node:test';
import assert from 'node:assert/strict';
import { compile, createPlayer, splitProse, readingSeconds, MAX_HOLD } from '../../src/cine/timeline.js';
import { createDirector } from '../../src/cine/director.js';
import { ending, pickDecisions, verdict, ENDING_LOOKS } from '../../src/cine/scripts/endings.js';
import { intro } from '../../src/cine/scripts/intro.js';
import { milestone, MILESTONE_IDS } from '../../src/cine/scripts/milestones.js';
import { t, hasKey, setLang } from '../../src/i18n/index.js';
import { ENDINGS } from '../../src/sim/index.js';

const app = { world: { countries: [{ id: 'UGA', name: { zh: '烏干達', en: 'Uganda', ja: 'ウガンダ' }, lat: 1, lon: 32, pop: 5e7 }, { id: 'TPE', parent: 'TWN', name: { zh: '臺北市', en: 'Taipei', ja: '台北' }, lat: 25, lon: 121.5, pop: 2.5e6 }], byId: { UGA: 0, TPE: 1 } }, sim: { ENDINGS }, catalogs: { scenarios: [], doctrines: [], difficulties: [] } };
const drain = (timeline, step = 0.1, opts = {}) => { const fired = []; let clock = 0; const p = createPlayer(timeline, { fire: (c) => fired.push([+clock.toFixed(2), c.do]), ...opts }); while (p.state !== 'ended' && clock < 900) { p.tick ? p.tick(step) : p.advance(step); clock += step; } return { fired, clock, p }; };

test('cues fire once, in time order, and the scene ends', () => {
  const tl = compile({ id: 'x', beats: [{ min: 3, cues: [{ at: 2, do: 'b' }, { at: 0.5, do: 'a' }, { at: -0.5, do: 'c' }] }, { min: 2, cues: [{ at: 0, do: 'd' }] }] });
  const { fired, clock, p } = drain(tl); const names = fired.map((f) => f[1]).filter((n) => 'abcd'.includes(n));
  assert.deepEqual(names, ['a', 'b', 'c', 'd']); assert.equal(p.state, 'ended'); assert.ok(clock >= 4.9 && clock < 7, String(clock)); assert.ok(Math.abs(tl.duration - 5) < 1.01);
});
test('a voice that never ends cannot block a scene', () => {
  const tl = compile({ id: 'x', beats: [{ lines: [{ text: 'Hello there.' }] }] }); const { clock, p } = drain(tl, 0.1, { say: () => new Promise(() => {}) });
  assert.equal(p.state, 'ended'); assert.ok(clock < tl.duration + MAX_HOLD + 1);
});
test('prose is split at sentence ends without losing text', () => {
  for (const s of ['One. Two is longer than one! Three?', '第一句。第二句很長很長。「第三句。」']) assert.equal(splitProse(s).join('').replace(/\s/g, ''), s.replace(/\s/g, ''));
  assert.deepEqual(splitProse(''), []); assert.ok(readingSeconds('') >= 1.8 && readingSeconds('x'.repeat(9999)) <= 14);
});
test('the director plays big moments once and spaces out small ones', () => {
  const d = createDirector(app); const cue = (ev) => d.cueForEvent(ev, { startISO: '2027-01-01' })?.id ?? null;
  assert.equal(cue({ cine: 'detection', ci: 0, day: 5 }), 'first-case'); assert.equal(cue({ cine: 'detection', ci: 0, day: 6 }), null);
  assert.equal(cue({ cine: 'identified', day: 9 }), null); assert.equal(cue({ cine: 'identified', day: 34 }), 'milestone:identified');
  assert.equal(cue({ cine: 'pheic', day: 35 }), 'pheic'); assert.equal(cue({ type: 'end', endingId: 'zzz', day: 40 }), 'ending:zzz'); assert.equal(cue(null), null);
  assert.equal(d.cueForDay(365, {}).id, 'milestone:anniversary'); assert.equal(d.cueForDay(365, {}), null); d.resetDirector(); assert.equal(cue({ cine: 'pheic', day: 2 }), 'pheic');
});
const lines = (script) => script.beats.flatMap((b) => b.lines ?? []);
test('every built-in and national ending has its own sequence with texts in all languages', () => {
  assert.deepEqual(Object.keys(ENDINGS).filter((id) => !ENDING_LOOKS.includes(id)), []); const seen = new Set();
  for (const lang of ['zh-TW', 'en', 'ja']) { setLang(lang);
    for (const id of [...Object.keys(ENDINGS), 'nat_zero', 'tw.end.left_behind', 'unknown_ending']) { const s = ending({}, app, id); const l = lines(s); assert.ok(l.length >= 2, id); for (const x of l) if (x.key) assert.ok(hasKey(x.key), x.key); if (lang === 'en') seen.add(l[0].key); assert.ok(compile(s).duration > 10); } }
  assert.equal(seen.size, 18);
});
test('campaign titles and epilogues given as text objects are used as they are', () => {
  setLang('en'); const s = ending({ summary: { tone: 'grim', title: { zh: '甲', en: 'Custom title', ja: '乙' }, epilogue: { zh: '甲。', en: 'Custom epilogue.', ja: '乙。' }, national: { home: 'TWN' }, days: 90, deaths: { actual: 12, counterfactual: 40 }, livesSaved: 28, countries: [{ id: 'UGA', deaths: 9 }] } }, app, 'custom');
  const text = JSON.stringify(s); assert.match(text, /Custom title/); assert.match(text, /Custom epilogue/); assert.ok(!text.includes('Uganda'), 'the hardest-hit foreign country is not part of a national record');
});
test('milestones, unknown milestones and the intro compile', () => { for (const id of [...MILESTONE_IDS, 'nobody-wrote-this']) { const s = milestone(`milestone:${id}`, { day: 10, startISO: '2027-01-01', ci: 0 }, app); assert.ok(compile(s).duration > 2, id); } const d = compile(intro()).duration; assert.ok(d > 60 && d < 130, String(d)); assert.ok(t('cine.end.hard_won.z')); });
test('verdict and decision picking', () => {
  assert.equal(verdict({ livesSaved: 5, deaths: { counterfactual: 100 } }), 'same'); assert.equal(verdict({ livesSaved: 500, deaths: { counterfactual: 1000 } }), 'saved'); assert.equal(verdict({ livesSaved: -500, deaths: { actual: 1000 } }), 'lost');
  assert.ok(pickDecisions(Array.from({ length: 12 }, (_, i) => ({ day: i, titleKey: 'sim.action.gov.pheic.name' }))).length <= 4); assert.deepEqual(pickDecisions(undefined), []);
});
