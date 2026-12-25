// Helpers for the lighter Taiwan packs. Same three layers as src/data/events: things that really happen and are funny
// (normal mode), rumours handled kindly (tag 'rumour'), and the openly absurd (meme.js, opt-in, locked twice).
//
// House rules, enforced as far as a test can by tests/taiwan/light.test.mjs:
//  - the joke is on paperwork, technology, meetings, the office and daily life. Never on patients, the dead, communities,
//    peoples, faiths, real persons or parties. Nobody's region is the punch line. No real brands.
//  - growers, vendors, aunties, temple volunteers and borough wardens are the clever ones in their scenes;
//  - every scene asks for a small, real decision, and one way out is free;
//  - spacing is data: firing raises `tw.lt.rest` and queues a ticker line that lowers it REST days later.
import { E, C, fx, L } from '../dsl.js';

/** Days between two light scenes (minimum). */
export const REST = 24;
/** The opt-in flag; only the meme mutator sets it. Shared with the global pack. */
export const MEME_FLAG = 'meme';
const V = (v, op, x) => ({ v, op, x });
// "Milestone N was passed within the last week" is repDeaths - deaths7 < N. The DSL compares a variable with a constant
// only, so repDeaths is cut into bands [N·a, N·b) and each band gets its own threshold (rounded towards silence:
// deaths7 is a decaying average that reads about half of a sudden jump five days later).
const D = (p, name) => (p ? `${p}.${name}` : name);
const BANDS = [1, 1.3, 1.7, 2.2, 3, 4.5, 10];
const recent = (N, p = '') => BANDS.slice(0, -1).map((a, k) => ({ not: { all: [V(D(p, 'repDeaths'), '>', N === 1 && a === 1 ? 0 : N * a - 0.5), V(D(p, 'repDeaths'), '<', N * BANDS[k + 1]), V(D(p, 'deaths7'), '>', Math.max(N * a - N, N * 0.04) * 0.5)] } }));
/** Nothing collapsing, not the peak, and not in the days after a death-toll milestone. */
export const STEADY = [
  V('detected', '==', 1), V('daysSinceDetection', '>=', 6), V('overloaded', '==', 0), { flag: 'tw.phase', op: '!=', x: 4 },
  ...[1, 10, 100, 1e3, 1e4].flatMap((N) => recent(N)), ...recent(1, 'world'),   // the first death anywhere counts too
  { any: [V('deaths7', '<', 20), { all: [V('rt', '<', 1), V('deaths7', '<', 150)] }] },
];
export const CALM = [{ not: { flag: 'tw.lt.rest' } }, ...STEADY];

const plain = (x) => JSON.parse(JSON.stringify(x));
const queue = (id, delay) => ({ op: 'trigger', id: `tw.${id}`, delay });
export const TICK_IDS = ['kettle', 'stapler', 'pigeon', 'chair', 'lift', 'pen', 'fern', 'clock'].map((k) => `lt_tick_${k}`);
let n = 0;

/** A light scene. `o` as in E(), plus p (phases) and q (pathogens). */
export function light(id, o, title, body, choices) {
  const { p = '0-7', q = 'any', w = 1, tags = '', ...rest } = o;
  const ev = E(`lt_${id}`, p, q, { pick: 'random', ...rest, w: w * 1.45, tags: `light ${tags}`.trim() }, title, body, choices);
  ev.trigger.conditions.push(...plain(CALM));
  ev.effects = [{ op: 'flag', name: 'tw.lt.rest', x: 1 }, queue(TICK_IDS[n++ % TICK_IDS.length], REST), { op: 'flag', name: 'tw.lt.seen', x: 1, add: true }];
  return ev;
}
/** A later page of a light story: reached only through a choice (`next: 'lt_<id>@days'`), and dropped if the days turn grim. */
export function part(id, o, title, body, choices) {
  const { tags = '', ...rest } = o;
  const ev = E(`lt_${id}`, '0-7', 'any', { pick: 'random', chain: true, ...rest, tags: `light ${tags}`.trim() }, title, body, choices);
  ev.trigger.conditions.push(...plain(STEADY));
  return ev;
}
/** A line on the ticker: no choices, reached only through a queued trigger, never blocked (it may carry a flag to lower). */
export function tick(id, effects, title, body, sev = 'info') {
  const ev = E(id, '0-7', 'any', { chain: true, once: false, pick: 'random', tags: 'light', speaker: 'comms' }, title, body, []);
  ev.effects = typeof effects === 'string' ? fx(effects) : effects; ev.sev = sev;
  return ev;
}
/** A meme scene: conditions of STEADY plus the flag. o.fx = effects when it opens, o.ticks = { id: delay }. */
export function meme(id, o, title, body, choices) {
  const { p = '0-7', q = 'any', fx: open = '', ticks = {}, w = 8, tags = '', ...rest } = o;
  const ev = E(`mm_${id}`, p, q, { pick: 'random', once: false, ...rest, w, tags: `light meme ${tags}`.trim() }, title, body, choices);
  ev.trigger.conditions.push({ flag: MEME_FLAG }, ...plain(STEADY));
  ev.effects = [{ op: 'flag', name: 'tw.mm.seen', x: 1, add: true }, ...fx(open), ...Object.entries(ticks).map(([t, d]) => queue(`mm_${t}`, d))];
  return ev;
}
/** A roll whose result is announced later: chance p of one ticker line, otherwise the other. */
export const roll = (choice, p, yes, no, delay = 1) => { choice.effects.push({ op: 'chance', p, then: [queue(`mm_${yes}`, delay)], else: [queue(`mm_${no}`, delay)] }); return choice; };
export { C, L };
