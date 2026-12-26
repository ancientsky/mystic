// Abroad pack, part A (Japan, South Korea, the Philippines): authoring helpers, adapters and the handoff resolver.
// Everything exported by the scenario files is plain JSON-able data; the helpers below only expand a compact notation at
// module load. Conditions and effects are the sim engine's event DSL (docs/SIM_API.md §8, §14.4). Pure: no DOM, Date, I/O.
//
// Namespaces
//   events     ab.<cc>.<scenario>.eNN            light events  ab.<cc>.lt.<name>
//   flags      ab.f.<scenario>.<name>            (story flags set by choices)
//   act        ab.act                            (1..4, written by the campaign runner; events are gated on it)
//   meters     ids in ABROAD_METERS, read as meter.<id> (config.meters with flagPrefix 'ab' → flags ab.m.<id>)
//   handoff    ab.ho.delay | ab.ho.seed | ab.ho.intel | ab.ho.var   (signed counters accumulated by choices)
import { T, scene, pick, go, deduce, ending as cfEnding, fx as cfx, doc, table, epi, timeline, links } from '../history/dsl.js';

export { T, scene, pick, go, deduce, cfEnding, cfx, doc, table, epi, timeline, links };
export const NS = 'ab';
export const LANGS = ['zh', 'en', 'ja'];
export const L = (a) => ({ zh: a[0], en: a[1], ja: a[2] });
export const HANDOFF_COUNTERS = ['delay', 'seed', 'intel', 'var'];
export const HO_FLAG = (k) => `${NS}.ho.${k}`;
export const ACT_FLAG = `${NS}.act`;

/**
 * Meters shared by the three countries (same ids, local names in each country's index.js) plus one local meter each.
 * coord  central–local alignment            high is good
 * front  frontline load (health centres)    low is good
 * share  outward data sharing (IHR, neighbours, Taiwan). Drives how much Taiwan knows at the handoff.   high is good
 */
export const COMMON_METERS = [
  { id: 'coord', init: 55, good: 'high' },
  { id: 'front', init: 30, good: 'low' },
  { id: 'share', init: 45, good: 'high' },
];
const LOCAL_METERS = ['request', 'priv', 'reach'];           // JP voluntary compliance, KR privacy backlash, PH last-mile reach
const METER_IDS = new Set([...COMMON_METERS.map((m) => m.id), ...LOCAL_METERS]);
const TV = { econ: 't.econ', alert: 't.alert', hcw: 't.hcw' };
const GV = { trust: 'trust', conf: 'confidence', cred: 'credibility', funds: 'funds', pc: 'pc', info: 'infodemic', fat: 'fatigue', sol: 'solidarity' };
const GRANT = new Set(['asc', 'ppe', 'oxy', 'surge', 'tx', 'uptake', 'comms']);
const HOOKS = new Set(['source', 'exposure', 'env', 'ipc', 'trace', 'ascertain', 'lockdown', 'quarantine_fix', 'panic', 'alert', 'misalloc', 'solidarity', 'care', 'theatre']);
const flagName = (key, name) => `${NS}.f.${key}.${name}`;

/**
 * Compact effects, e.g. "trust+.03 m.front+6 ho.delay+2 sim.trace+1 seed+30 npi:masks:2:21 f.onsen_shut p(.4){conf-.03}{cred+.02}".
 * `key` is the scenario key used to namespace story flags.
 */
export function fx(src, key = 'x') {
  const out = [];
  const s = src || '';
  let i = 0;
  const block = () => {
    let d = 0; const st = i + 1;
    for (; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}' && --d === 0) { i++; return s.slice(st, i - 1); } }
    throw new Error(`fx: unbalanced braces in "${s}"`);
  };
  while (i < s.length) {
    if (s[i] === ' ') { i++; continue; }
    if (s.startsWith('p(', i)) {
      const e = s.indexOf(')', i); const p = +s.slice(i + 2, e); i = e + 1;
      const then = fx(block(), key); const els = s[i] === '{' ? fx(block(), key) : [];
      out.push({ op: 'chance', p, then, else: els }); continue;
    }
    let e = s.indexOf(' ', i); if (e < 0) e = s.length;
    out.push(token(s.slice(i, e), key)); i = e;
  }
  return out;
}
function token(raw, key) {
  if (raw.startsWith('f.')) return { op: 'flag', name: flagName(key, raw.slice(2)), x: 1 };
  if (raw.includes(':')) {
    const [k, a, b, c] = raw.split(':');
    if (k === 'npi') return { op: 'npi', npi: a, level: +b, days: +c, scope: 'home' };
    if (k === 'post') return { op: 'posture', floor: +a, days: +b, scope: 'home' };
    if (k === 'grant' && GRANT.has(a)) return { op: 'grant', k: a, days: +b, scope: 'home' };
    if (k === 'income') return { op: 'income', mode: a, days: +b };
    throw new Error(`fx: unknown "${raw}"`);
  }
  const m = /^([a-z_.]+)([+-][\d.]+)$/.exec(raw);
  if (!m) throw new Error(`fx: cannot parse "${raw}"`);
  const k = m[1], x = +m[2];
  if (GV[k]) return { op: 'add', v: GV[k], x };
  if (TV[k]) return { op: 'add', v: TV[k], x, scope: 'home' };
  if (k.startsWith('m.')) { if (!METER_IDS.has(k.slice(2))) throw new Error(`fx: meter "${raw}"`); return { op: 'meter', id: k.slice(2), x }; }
  if (k.startsWith('ho.')) { if (!HANDOFF_COUNTERS.includes(k.slice(3))) throw new Error(`fx: handoff "${raw}"`); return { op: 'flag', name: HO_FLAG(k.slice(3)), x, add: true }; }
  if (k.startsWith('sim.')) { if (!HOOKS.has(k.slice(4))) throw new Error(`fx: hook "${raw}"`); return { op: 'sim', hook: k.slice(4), x }; }
  if (k.startsWith('surv.')) return { op: 'surv', id: k.slice(5), x };
  if (k === 'seed') return { op: 'seed', x, scope: 'home' };
  if (k === 'team') return { op: 'team', x };
  throw new Error(`fx: unknown token "${raw}"`);
}

/** "m.front>60 f.shut !f.told trust<.4 ho.intel>=2 day>20 pick:e03=a" → condition nodes (implicitly ANDed). */
export function cond(src, key = 'x') {
  return (src || '').split(' ').filter(Boolean).map((tk) => {
    const neg = tk[0] === '!', b = neg ? tk.slice(1) : tk;
    let n;
    if (b.startsWith('pick:')) { const [ev, ch] = b.slice(5).split('='); n = { choice: ev, is: ch }; }
    else if (b.startsWith('f.') && !/[<>=]/.test(b)) n = { flag: flagName(key, b.slice(2)) };
    else {
      const m = /^([\w.]+)(>=|<=|==|!=|>|<)([\w.-]+)$/.exec(b);
      if (!m) throw new Error(`cond: cannot parse "${tk}"`);
      const x = Number.isNaN(+m[3]) ? m[3] : +m[3];
      if (m[1].startsWith('ho.')) n = { flag: HO_FLAG(m[1].slice(3)), op: m[2], x };
      else if (m[1].startsWith('m.')) n = { v: `meter.${m[1].slice(2)}`, op: m[2], x };
      else n = { v: m[1] === 'econ' ? 'economy' : (GV[m[1]] || m[1]), op: m[2], x };
    }
    return neg ? { not: n } : n;
  });
}

/** Choice. o: { cost: [funds, pc], req: 'cond', next: 'e07@6', major } */
export const C = (id, label, hint, effects = '', o = {}) => ({ id, label: L(label), hint: L(hint), _fx: effects, _o: o });

/**
 * Bind the event and scene builders to one scenario. `cc` is 'jp' | 'kr' | 'ph'; `key` the scenario key.
 * E(n, act, desk, opts, title, body, choices): opts { tags, urgent, major, when, chain, w, fest }.
 */
export function author(cc, key) {
  const base = `${NS}.${cc}.${key}`;
  const full = (n) => `${base}.${n}`;
  const events = [];
  const E = (n, act, desk, o, title, body, choices) => {
    const ev = {
      id: full(n), scenario: base, country: cc, act, desk: `${cc}.${desk}`, order: events.length,
      tags: (o.tags || '').split(' ').filter(Boolean), urgent: !!o.urgent, major: !!o.major,
      weight: o.chain ? 0 : (o.w ?? 1), chainOnly: !!o.chain, once: true, festival: o.fest || null,
      when: cond(o.when, key).map((c) => (c.choice ? { ...c, choice: full(c.choice) } : c)),
      title: L(title), body: L(body),
      choices: choices.map((c) => {
        const [nid, delay] = (c._o.next || '').split('@');
        return {
          id: c.id, label: c.label, hint: c.hint,
          cost: { funds: c._o.cost?.[0] || 0, pc: c._o.cost?.[1] || 0 },
          effects: fx(c._fx, key),
          ...(c._o.req ? { requires: cond(c._o.req, key) } : {}),
          ...(nid ? { followUp: { id: full(nid), delay: +delay || 5 } } : {}),
        };
      }),
    };
    events.push(ev);
    return ev;
  };
  /** Ending abroad. o: { priority, when, ho: { delay, seed, intel, var }, twFlags } */
  const END = (n, tone, o, title, epilogue, taiwan) => ({
    id: full(`end.${n}`), tone, outcome: o.outcome || (tone === 'catastrophic' ? 'catastrophe' : tone === 'triumphant' || tone === 'bittersweet' ? 'contained' : 'endemic'),
    priority: o.priority ?? 0, when: { all: cond(o.when, key) },
    title: L(title), epilogue: L(epilogue), taiwan: L(taiwan),
    handoff: { delay: 0, seed: 0, intel: 0, var: 0, ...(o.ho || {}) }, twFlags: o.twFlags || [],
  });
  /** Handoff modifier: when the condition holds at the handoff, shift the Taiwan seed. */
  const MOD = (id, when, shift, note) => ({ id, when: { all: cond(when, key) }, delay: 0, seedMul: 1, intel: 0, ...shift, note: L(note) });
  return { E, END, MOD, events, id: base, flag: (n) => flagName(key, n), full };
}

/** Light event: no act gate, small stakes. */
export function lightAuthor(cc) {
  const list = [];
  const LT = (n, desk, o, title, body, choices) => {
    const ev = {
      id: `${NS}.${cc}.lt.${n}`, scenario: null, country: cc, act: 0, desk: `${cc}.${desk}`, order: list.length, light: true,
      tags: ['light', ...(o.tags || '').split(' ').filter(Boolean)], urgent: false, major: false, weight: o.w ?? 0.6, chainOnly: false, once: true,
      festival: o.fest || null, when: [{ v: 'overloaded', op: '==', x: 0 }, ...cond(o.when, `lt_${cc}`)],
      title: L(title), body: L(body),
      choices: choices.map((c) => ({ id: c.id, label: c.label, hint: c.hint, cost: { funds: c._o.cost?.[0] || 0, pc: c._o.cost?.[1] || 0 }, effects: fx(c._fx, `lt_${cc}`) })),
    };
    list.push(ev);
    return ev;
  };
  return { LT, list };
}

// ---- adapters ------------------------------------------------------------------------------------------------------
const LOCALE = { zh: 'zh-TW', en: 'en', ja: 'ja' };

/**
 * Events → engine EventDefs + flat locale maps ({ 'zh-TW': {key: text}, en, ja }), like the Taiwan adapter.
 * Story events are gated on the flag ab.act (the runner sets it at each act boundary); chain-only events have weight 0.
 */
export function toEventDefs(events) {
  const locales = { 'zh-TW': {}, en: {}, ja: {} };
  const put = (k, t) => { for (const l of LANGS) locales[LOCALE[l]][k] = t[l]; return k; };
  const defs = events.map((ev) => {
    const b = `events.${ev.id}`;
    const when = [...ev.when];
    if (ev.act && !ev.chainOnly) when.push({ flag: ACT_FLAG, op: '==', x: ev.act });
    if (ev.festival) when.push({ flag: `${NS}.fest.${ev.festival}` });
    return {
      id: ev.id, modes: ['national'], category: ev.light ? 'light' : (ev.tags[0] || 'abroad'), speaker: ev.desk, urgent: ev.urgent, major: ev.major,
      titleKey: put(`${b}.title`, ev.title), bodyKey: put(`${b}.body`, ev.body), weight: ev.weight, once: true,
      when: { all: when },
      target: { kind: 'country', where: { all: [{ v: 't.own', op: '==', x: 1 }] }, pick: 'max', by: 't.cases7' },
      choices: ev.choices.map((c) => ({
        id: c.id, labelKey: put(`${b}.${c.id}.label`, c.label), hintKey: put(`${b}.${c.id}.hint`, c.hint),
        ...(c.cost.funds || c.cost.pc ? { cost: { ...c.cost } } : {}),
        ...(c.requires ? { requires: { all: c.requires } } : {}),
        effects: c.effects.map((e) => JSON.parse(JSON.stringify(e))),
        ...(c.followUp ? { followUp: { ...c.followUp } } : {}),
      })),
    };
  });
  return { defs, locales };
}

/** Endings → engine EndingDefs (the Taiwan colouring and handoff shifts stay in the pack data). */
export const toEndingDefs = (endings) => endings.map((e) => ({
  id: e.id, tone: e.tone, outcome: e.outcome, priority: e.priority, when: e.when, title: e.title, epilogue: e.epilogue, modes: ['national'],
}));

/** Scenario pathogen → engine ScenarioDef for createGame({ scenario }). */
export const toScenarioDef = (sc) => ({ id: sc.pathogen.id, base: sc.pathogen.base, over: { ...sc.pathogen.over, name: sc.pathogen.name, agentName: sc.pathogen.agentName, syndrome: sc.pathogen.syndrome, desc: sc.pathogen.desc } });

// ---- handoff -------------------------------------------------------------------------------------------------------
const cmp = (a, op, x) => (op === '==' ? a === x : op === '!=' ? a !== x : op === '>' ? a > x : op === '>=' ? a >= x : op === '<' ? a < x : op === '<=' ? a <= x : false);
/** Evaluate the subset of the DSL a handoff uses: all / any / not, flags, meter.<id>. Unknown variables are false. */
export function evalLite(c, ctx) {
  if (!c) return true;
  if (c.all) return c.all.every((x) => evalLite(x, ctx));
  if (c.any) return c.any.some((x) => evalLite(x, ctx));
  if (c.not) return !evalLite(c.not, ctx);
  if (c.flag !== undefined) { const v = Number(ctx.flags?.[c.flag] ?? 0); return c.op ? cmp(v, c.op, c.x) : !!v; }
  if (typeof c.v === 'string' && c.v.startsWith('meter.')) { const v = ctx.meters?.[c.v.slice(6)]; return typeof v === 'number' && cmp(v, c.op, c.x); }
  if (c.choice !== undefined) return ctx.choices?.[c.choice] === c.is;
  return false;
}
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** One step of ab.ho.seed multiplies the seed by this; one step of ab.ho.delay is this many days; one of intel this many points. */
export const HANDOFF_SCALE = { seedStep: 1.35, delayDays: 2, intelPoints: 6 };

/**
 * What Taiwan inherits. Pure and deterministic.
 * @param {object} sc scenario (see docs/ABROAD_BIBLE_A.md)
 * @param {{ flags?: object, meters?: object, choices?: object, endingId?: string }} run the state of the abroad phase
 * @returns {{ scenario, simScenario, overrides, arrivalDay, seeds, intel, twMeters, variant, flags, applied, ending }}
 *   arrivalDay: day of the Taiwan phase on which the seeds land (day 0 = Taiwan Command takes over);
 *   intel 0–100: how much Taiwan knows (feeds the Taiwan `data` and `intl` meters and the opening surveillance level).
 */
export function resolveHandoff(sc, run = {}) {
  const h = sc.handoff, flags = run.flags || {}, meters = run.meters || {};
  const ctx = { flags, meters, choices: run.choices || {} };
  const end = sc.endings.find((e) => e.id === run.endingId) || null;
  let delay = Number(flags[HO_FLAG('delay')] || 0) + (end ? end.handoff.delay : 0);
  let seedSteps = Number(flags[HO_FLAG('seed')] || 0) + (end ? end.handoff.seed : 0);
  let intelSteps = Number(flags[HO_FLAG('intel')] || 0) + (end ? end.handoff.intel : 0);
  const varSteps = Number(flags[HO_FLAG('var')] || 0) + (end ? end.handoff.var : 0);
  let seedMul = 1, county = h.entry.county; const applied = [], twFlags = [...(end ? end.twFlags : [])];
  for (const m of h.modifiers) {
    if (!evalLite(m.when, ctx)) continue;
    applied.push(m.id); delay += m.delay / HANDOFF_SCALE.delayDays; seedMul *= m.seedMul; intelSteps += m.intel / HANDOFF_SCALE.intelPoints;
    if (m.county) county = m.county;
    if (m.twFlag) twFlags.push(m.twFlag);
  }
  const share = typeof meters.share === 'number' ? meters.share : 45;
  const intel = Math.round(clamp(h.base.intel + (share - 45) * 0.5 + intelSteps * HANDOFF_SCALE.intelPoints, 0, 100));
  const arrivalDay = Math.round(clamp(h.base.arrivalDay + delay * HANDOFF_SCALE.delayDays, 1, 120));
  const n = Math.round(clamp(h.base.seed * seedMul * HANDOFF_SCALE.seedStep ** seedSteps, 1, 400));
  const variant = (h.variants || []).find((v) => varSteps >= v.minVar) || null;
  const second = h.entry.second && n >= h.entry.second.minSeed ? h.entry.second : null;
  const seeds = second ? [{ county, n: n - Math.round(n * second.share) }, { county: second.county, n: Math.round(n * second.share) }] : [{ county, n }];
  return {
    scenario: h.taiwan.scenario, simScenario: h.taiwan.simScenario,
    overrides: { ...h.taiwan.overrides, ...(variant ? variant.over : {}) },
    arrivalDay, seeds, intel,
    twMeters: { data: Math.round((intel - 50) * 0.3), intl: Math.round((intel - 50) * 0.24) },
    surv: intel >= 65 ? { ebs: 2, border: 1 } : intel >= 40 ? { ebs: 1 } : {},
    variant: variant ? variant.id : null, flags: [...new Set(twFlags)], applied, ending: end ? end.id : null,
  };
}

/** Assemble and freeze-check one scenario. Throws on authoring slips that tests would only report later. */
export function scenario(def) {
  const ids = new Set();
  for (const ev of def.events) {
    if (ids.has(ev.id)) throw new Error(`${def.id}: duplicate event ${ev.id}`);
    ids.add(ev.id);
  }
  for (const ev of def.events) for (const c of ev.choices) if (c.followUp && !ids.has(c.followUp.id)) throw new Error(`${ev.id}.${c.id}: follow-up ${c.followUp.id}`);
  return def;
}

// ---- investigation scenes -------------------------------------------------------------------------------------------
/**
 * A compact investigation scene in the Case File schema (docs/CASEFILE_SCHEMA.md): a scene with three approaches, one
 * exhibit, one deduction, a second scene, and three endings chosen by how much proof the player gathered. Text arguments
 * are [zh, en, ja] arrays. Ending effects use the keys 'ab.ho.<counter>' and 'meter.<id>' so a campaign can apply them.
 *   intro: [text, [[id, label, proof], …]]     turn: [text, [[id, label, proof], …]]
 *   deduce: [mode, prompt, [[id, zh, en, ja], …], answer, explain]
 *   close: [text, labelGood, labelMid, labelBad]
 *   endings: { good | mid | bad: [tone, title, text, [[key, value], …]] }
 */
export function caseFile(o) {
  const picks = (list, to) => list.map(([id, label, proof]) => pick(id, to, L(label), { add: { proof }, points: proof * 3 }));
  const end = (k) => { const [tone, title, text, eff = []] = o.endings[k]; return cfEnding(`e.${k}`, tone, L(title), L(text), eff.map(([key, value]) => cfx(key, value))); };
  const [dMode, dPrompt, dOptions, dAnswer, dExplain] = o.deduce;
  const hi = o.need ?? 3;
  return {
    id: `cf.${o.id}`, kind: 'frontline', structure: 'threshold', scenario: o.scenario, act: o.act,
    era: { year: o.year, place: L(o.place), lat: o.lat, lon: o.lon },
    title: L(o.title), teaser: L(o.teaser), pov: L(o.pov), difficulty: o.difficulty || 3, minutes: o.minutes || 8, tags: o.tags,
    vars: { proof: 0 }, start: 'n.intro',
    nodes: {
      'n.intro': scene(L(o.intro[0]), picks(o.intro[1], 'n.deduce'), { mood: 'tension', show: ['x.main'] }),
      'n.deduce': deduce(dMode, L(dPrompt), dOptions, dAnswer, L(dExplain), 'n.turn'),
      'n.turn': scene(L(o.turn[0]), picks(o.turn[1], 'n.close'), { mood: 'crisis' }),
      'n.close': scene(L(o.close[0]), [
        pick('good', 'e.good', L(o.close[1]), { requires: [{ var: 'proof', op: '>=', value: hi }] }),
        pick('mid', 'e.mid', L(o.close[2])),
        pick('bad', 'e.bad', L(o.close[3]), { requires: [{ var: 'proof', op: '<', value: hi - 1 }] }),
      ], { mood: 'calm' }),
      'e.good': end('good'), 'e.mid': end('mid'), 'e.bad': end('bad'),
    },
    exhibits: { 'x.main': o.exhibit },
    debrief: { history: L(o.debrief.history), lessons: o.debrief.lessons.map(L), sources: o.debrief.sources, dramatized: L(o.debrief.dramatized) },
  };
}
/** Table exhibit from arrays: title [zh,en,ja], columns [[zh,en,ja]…], rows of plain strings / numbers. */
export const xTable = (title, columns, rows, note) => table(L(title), columns.map(L), rows, note ? L(note) : undefined);
export const xDoc = (title, text) => doc(L(title), L(text));
export const xEpi = (title, unit, start, counts, ann = []) => epi(L(title), unit, start, counts, ann.map(([i, t]) => [i, L(t)]));
export const xTimeline = (title, items) => timeline(L(title), items.map(([w, t]) => [L(w), L(t)]));
