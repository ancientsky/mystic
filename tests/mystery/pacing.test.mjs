// 「未明」 pacing: decisions are spread over the 240 days, no long silences, few clusters, nothing authored lost to the
// calendar, and the beats of the long middle and the run-out read what the commander did earlier.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMysteryRunner, EVENTS, EVENT_BY_ID, PKG_IDS, LAST_DAY, logic as L } from '../../src/data/mystery/index.js';
import { EVENTS_FILL } from '../../src/data/mystery/events-fill.js';
import { EVENT_GAP, EVENT_GAP_MIN, LIGHT_EVENTS } from '../../src/data/mystery/runner.js';

function rng(seed) { let x = L.hashSeed(seed) || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1000) / 1000; }; }
/** A dry run of the runner (no engine): `mode` picks the first, the last or a seeded-random choice everywhere. */
function run(pkg, seed, mode) {
  const rnd = rng(`${seed}${pkg}${mode}`); const r = createMysteryRunner({ seed, pkg }); const days = []; const ids = [];
  const pick = (n) => (mode === 'first' ? 0 : mode === 'last' ? n - 1 : Math.floor(rnd() * n));
  const chapter = (id) => ({ endingId: 'x', score: 0, effects: mode === 'first' ? [] : [{ key: 'flag.banked_broad', value: 1 }, ...(id === 'cf.wm-07-one-shot' ? [{ key: 'flag.decisive_hit', value: 1 }] : [])] });
  const perform = (cmds, day) => { for (const c of cmds) {
    if (c.type === 'chapter') { days.push(day); ids.push(c.id); perform(c.optional && mode === 'last' ? r.skipChapter(c.id) : r.onChapterResult(c.id, chapter(c.id)), day); }
    if (c.type === 'triggerEvent') {
      days.push(day); ids.push(c.id); const ch = EVENT_BY_ID[c.id].choices; r.onDecision(c.id, ch[pick(ch.length)].id);
      if (mode !== 'first' && rnd() < 0.2) { const axis = ['route', 'source', 'incubation', 'origin'][Math.floor(rnd() * 4)]; const opts = Object.keys(r.view().board[axis] ?? {}); if (!r.view().commits[axis]) { r.setAllocation(axis, Object.fromEntries(opts.map((o, i) => [o, i ? 0 : 10]))); assert.equal(r.commit(axis, opts[0]).ok, true); } }
    } } };
  perform(r.begin(), 0);
  for (let d = 1; d <= LAST_DAY + 5 && r.phase === 'running'; d++) perform(r.tick({ day: d, ended: false, trigger: null, pending: 0 }), d);
  return { days, ids, r };
}
const SEEDS = ['a', 'b', 'c', 'e2e', 'x9', '7', 'weiming'];
const MODES = ['first', 'last', 'rand'];

test('pacing: on every package, seed and play style no silence is longer than 12 days and decisions are rarely closer than 3', () => {
  let close = 0; let total = 0; let worst = 0;
  for (const pkg of PKG_IDS) for (const seed of SEEDS) for (const mode of MODES) {
    const { days, ids } = run(pkg, seed, mode); const all = [...days, LAST_DAY]; let closeHere = 0;
    for (let i = 1; i < all.length; i++) {
      const gap = all[i] - all[i - 1]; worst = Math.max(worst, gap);
      assert.ok(gap <= 12, `${pkg}/${seed}/${mode}: nothing to decide from day ${all[i - 1]} to day ${all[i]}`);
      if (i < all.length - 1) { total++; assert.ok(gap >= EVENT_GAP_MIN, `${pkg}/${seed}/${mode}: two decisions ${gap} day(s) apart at day ${all[i]}`); if (gap < EVENT_GAP) { close++; closeHere++; if (all[i] > 21) assert.ok(all[i] <= 110, `a close pair after Act III at day ${all[i]}`); } }
    }
    assert.ok(closeHere <= 8, `${pkg}/${seed}/${mode}: ${closeHere} close pairs in one run`);
    assert.ok(ids.length >= 55 && ids.length <= 70, `${pkg}/${seed}/${mode}: ${ids.length} decisions`);
  }
  assert.ok(close / total <= 0.08, `close pairs ${(100 * close / total).toFixed(1)}% of ${total}; longest silence ${worst}`);
});

test('pacing: the two stretches a playtester found empty (days 124-171 and 186-240) each hold at least five decisions', () => {
  for (const pkg of PKG_IDS) for (const mode of MODES) {
    const { days } = run(pkg, 'boredom', mode);
    assert.ok(days.filter((d) => d >= 124 && d <= 170).length >= 5, `${pkg}/${mode} act IV`);
    assert.ok(days.filter((d) => d >= 186 && d <= 239).length >= 5, `${pkg}/${mode} act V`);
  }
});

test('pacing: nothing is lost to the calendar; what an overfull act leaves out is light, seeded and never the whole pool', () => {
  const left = new Set();
  for (const pkg of PKG_IDS) for (const seed of SEEDS) {
    const { ids, r } = run(pkg, seed, 'rand'); const thinned = Object.values(r.state.thinned).flat();
    const slots = ids.map((id) => EVENT_BY_ID[id]?.trigger.slot).filter(Boolean);
    for (const id of thinned) { assert.ok(LIGHT_EVENTS.includes(id)); left.add(id); }
    for (const ev of EVENTS) {
      if (ids.includes(ev.id) || thinned.includes(ev.id) || ev.trigger.flags) continue;
      if (ev.packages !== 'all' && !ev.packages.includes(pkg)) continue;
      if (ev.trigger.slot && slots.includes(ev.trigger.slot)) continue;
      assert.fail(`${pkg}/${seed}: ${ev.id} never came up`);
    }
    assert.deepEqual(run(pkg, seed, 'rand').ids, ids, 'the same seed and choices give the same run');
  }
  assert.ok(left.size >= 5, `different seeds leave out different decisions (${[...left].join(', ')})`);
  for (const id of LIGHT_EVENTS) { assert.ok(EVENT_BY_ID[id], id); assert.ok(!EVENT_BY_ID[id].choices.some((c) => c.effects.some((e) => e.op === 'evidence' || e.op === 'cast')), `${id} carries evidence or a fate`); }
});

test('the new beats: twelve slots in Acts IV and V, each written for both histories, exactly one of which applies', () => {
  const slots = {};
  for (const ev of EVENTS_FILL) { (slots[ev.trigger.slot] ??= []).push(ev); assert.ok(ev.act === 4 || ev.act === 5); assert.equal(ev.choices.length, 3); assert.ok(ev.trigger.when.length >= 1); }
  assert.equal(Object.keys(slots).length, 12);
  const set = new Set(); for (const ev of EVENTS) for (const c of ev.choices) for (const e of c.effects) if (e.op === 'flag') set.add(e.name.replace(/^mys\./, ''));
  for (const f of ['banked_broad', 'decisive_hit']) set.add(f);                                  // set by chapters 1 and 7
  const states = [];
  for (let m = 0; m < 64; m++) {
    const s = L.createCampaignState('t', { pkg: 'a' });
    for (const [i, f] of ['banked_broad', 'honest_brief', 'team_stayed', 'lockdown_major', 'decisive_hit', 'notebook_trusted'].entries()) if (m >> i & 1) s.flags[f] = 1;
    if (m & 1) { s.flags.gbac_access = 1; s.flags.revised_publicly = 1; s.flags.laughed = 2; }
    for (const [i, a] of ['route', 'source', 'incubation', 'origin'].entries()) if (m % 5 > i) s.commits[a] = { option: 'x', act: 2 };
    states.push(s);
  }
  for (const [slot, evs] of Object.entries(slots)) {
    assert.equal(evs.length, 2, slot); assert.equal(evs[0].act, evs[1].act); assert.deepEqual(evs[0].trigger.day, evs[1].trigger.day);
    for (const ev of evs) for (const c of ev.trigger.when) { const m = /^flag\.(.+)$/.exec(c.var); if (m) assert.ok(set.has(m[1]), `${ev.id} reads ${m[1]}, which nothing sets`); else assert.ok(c.var === 'commits' || /^commit\.(route|source|incubation|origin)$/.test(c.var), c.var); }
    for (const s of states) { s.act = `act${evs[0].act}`; assert.equal(evs.filter((ev) => L.eventEligible(ev, s, { day: ev.trigger.day[0] })).length, 1, `${slot}: exactly one version for a given history`); }
    assert.equal(L.eventEligible(evs[1], states[0], { day: evs[1].trigger.day[0], slots: [slot] }), false, 'a slot is used once');
  }
  // both versions of every slot are actually reached by some play style
  const seen = new Set(); for (const pkg of ['a', 'e']) for (const seed of [...SEEDS, '1', '2', '3', '4', '5', '6', '8', '9']) for (const mode of MODES) for (const id of run(pkg, seed, mode).ids) seen.add(id);
  for (const ev of EVENTS_FILL) assert.ok(seen.has(ev.id), `${ev.id} never appears`);
});
