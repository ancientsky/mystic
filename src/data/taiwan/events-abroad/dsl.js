// Helpers for the pack that lets the Taiwan phase remember what happened abroad (campaign 「境外起源」).
//
// Every event is gated on the marker of its scenario (`tw.f.ab_<cc>_<key>`) or, for the shared ones, on `ho.active`, which
// the engine sets when a game starts from a handoff. So nothing here can appear in an ordinary Taiwan game.
// `two()` is the point of the pack: one situation, told and resolved differently by what the player did in the other
// country. It becomes two events with the same title and the same choices, of which only one can appear in a run.
//   key: 'ab_air_unknown_backlog'       → flag tw.f.ab_air_unknown_backlog (docs/ABROAD_INTEGRATION.md §0)
//        'ho.ab.f.onsen.flew_blind'     → a story flag of the phase abroad, carried over by the engine
import { E, C, fx, L, cond } from '../dsl.js';

const flagOf = (key) => (key.startsWith('ho.') ? key : `tw.f.${key}`);
/** Weight: high enough that a run meets most of its own story among some 650 other events (measured in the bible, §5.9). */
export const STORY_WEIGHT = 1500;
export const SHARED_WEIGHT = 200;

/**
 * Effects, with one extra token: `hook:<name>:<x>` calls a sim hook (src/sim/xmods.js). x is written as the change one means:
 * trace +0.2 = clearly better tracing, ipc +0.1 = safer wards, source -0.2 = less pressure from the source, care +0.5 = better treatment.
 */
const HOOK_SCALE = { trace: 2.5, ipc: 2.5, source: -3, care: 1 };
export function afx(src) {
  const hooks = [], rest = (src || '').split(' ').filter((tk) => { const m = /^hook:([a-z_]+):(-?[\d.]+)$/.exec(tk); if (m) hooks.push({ op: 'sim', hook: m[1], x: Math.round(+m[2] * HOOK_SCALE[m[1]] * 1000) / 1000, scope: 'target' }); return !m; }).join(' ');
  return [...fx(rest), ...hooks];
}
const extra = (o) => [
  ...(o.day ? [{ v: 'day', op: '>=', x: o.day }] : []),
  ...(o.ho || []).map(([flag, op, x]) => ({ flag, op, x })),
];
function make(marker, weight, id, o, title, body, choices, { slow, cat }) {
  const { p = '0-5', day, ho, has, tags = '', ...rest } = o;
  // the first tag is the engine's category: it never repeats back to back, so the story alternates with everything else
  const ev = E(`ab_${id}`, slow ? `${p[0]}-7` : p, 'any', { w: weight, pick: 'random', ...rest, tags: `${cat} ${tags}`.trim() }, title, body, choices);
  ev.trigger.conditions.unshift({ flag: marker }, ...(has ? has.split(' ').map((k) => (k[0] === '!' ? { not: { flag: flagOf(k.slice(1)) } } : { flag: flagOf(k) })) : []), ...extra(o));
  return ev;
}
/** A choice of a plain event. */
export function c(id, label, hint, effects, o = {}) { const ch = C(id, label, hint, '', o); ch.effects = afx(effects); return ch; }
/** A choice of a two-sided event: effects when the flag is set, effects when it is not. o.other = the hint when it is not set. */
export function k(id, label, hint, yes, no, o = {}) { const { other, costNo, ...rest } = o; return { id, label, hint, yes, no, other, costNo, o: rest }; }
const side = (list, yes) => list.map((x) => c(x.id, x.label, yes ? x.hint : x.other || x.hint, yes ? x.yes : x.no, yes || !x.costNo ? x.o : { ...x.o, cost: x.costNo }));

/** slow: the disease works in months or years, so the scenes stay open in the quiet phases that the ruleset calls recovery. */
export function pack(marker, { weight = STORY_WEIGHT, slow = false, cat = 'abroad' } = {}) {
  const m = flagOf(marker), k7 = { slow, cat };
  return {
    one: (id, o, title, body, choices) => [make(m, weight, id, o, title, body, choices, k7)],
    two: (id, key, o, title, yes, no, choices) => [
      make(m, weight, id, { ...o, has: [o.has, key].filter(Boolean).join(' ') }, title, yes, side(choices, true), k7),
      make(m, weight, `${id}_alt`, { ...o, has: [o.has, `!${key}`].filter(Boolean).join(' ') }, title, no, side(choices, false), k7),
    ],
  };
}
export { L, cond };
