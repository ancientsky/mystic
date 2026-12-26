// Authoring helpers and adapters for the "abroad" pack, part B (Singapore, United States, United Kingdom).
// Pure JS: no DOM, fs, Date or randomness. Everything exported by sg/, us/ and uk/ is plain JSON-able data; the helpers
// here only expand a compact notation at module load, exactly as src/data/taiwan/dsl.js does for the Taiwan pack.
//
// An abroad scenario is fought INSIDE one foreign country (`focus`, an id of assets/geo/countries.json) by a local desk,
// and ends with a HANDOFF: a declared route carries the pathogen to Taiwan and the Taiwan national mode takes over.
//
// State lives in namespaced story flags, so nothing in the engine has to change:
//   ab.act            1..4   current act
//   ab.m.<meter>      0..100 the five abroad meters (AB_METERS)
//   ab.f.<name>       story flags set by choices (`sets`)
//   ab.h.lead|export|know    what the handoff reads: warning given to Taipei, exported pressure, knowledge shared
//   ab.lt.rest        spacing of the light scenes
// Events target the focus country (`t.id == focus`), so they already run in global mode; with a subnational node set
// for the focus country pass { national: true } to toAbroadEventDefs and they address `home` instead.

export const L = ([zh, en, ja]) => ({ zh, en, ja });
export const T = (zh, en, ja) => ({ zh, en, ja });
const LANG = { zh: 'zh-TW', en: 'en', ja: 'ja' };

/** Abroad meters, kept as numeric flags `ab.m.<id>` (0..100). */
export const AB_METERS = [
  { id: 'coord', init: 50, good: 'high', name: T('跨機關協調', 'Interagency coordination', '機関間の連携') },
  { id: 'local', init: 55, good: 'high', name: T('中央與地方步調', 'National–local alignment', '中央と地方の足並み') },
  { id: 'data', init: 50, good: 'high', name: T('資料共享', 'Data sharing', 'データ共有') },
  { id: 'sector', init: 55, good: 'high', name: T('當事社群合作', 'Cooperation of the people affected', '当事者コミュニティの協力') },
  { id: 'burn', init: 25, good: 'low', name: T('第一線耗竭', 'Frontline burnout', '現場の疲弊') },
];
/** Handoff levers, numeric flags `ab.h.<id>` starting at 0. */
export const AB_LEVERS = [
  { id: 'lead', name: T('給台北的預警', 'Warning given to Taipei', '台北への予告'), note: 'each step moves the arrival in Taiwan later (or earlier when negative)' },
  { id: 'export', name: T('輸出壓力', 'Exported pressure', '輸出圧力'), note: 'each step multiplies the seed that reaches Taiwan' },
  { id: 'know', name: T('可交接的知識', 'Knowledge handed over', '引き継げる知見'), note: 'case definition, assay, sequence, route: what Taiwan starts with' },
];
export const TONES = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'];
export const ROUTE_KINDS = ['product', 'flight', 'transit', 'ship', 'medevac', 'cargo', 'returnees', 'delegation', 'rotation'];
export const REST = 24;

const METERS = new Set(AB_METERS.map((m) => m.id));
const LEVERS = new Set(AB_LEVERS.map((m) => m.id));
const TV = { trust: 't.trust', fat: 't.fatigue', econ: 't.econ', info: 't.infodemic', alert: 't.alert', hcw: 't.hcw' };
const GV = { conf: 'confidence', cred: 'credibility', funds: 'funds', pc: 'pc' };
const GRANT = new Set(['asc', 'ppe', 'oxy', 'surge', 'tx', 'uptake', 'comms']);
const HOOKS = new Set(['source', 'exposure', 'env', 'ipc', 'trace', 'ascertain', 'quarantine_fix', 'panic', 'alert', 'care', 'theatre', 'solidarity']);

/** Compact effects: "trust+.02 coord+4 lead+1 seed+20 npi:masks:2:21 hook:ipc:1 surv.labnet+1 p(.3){conf-.05}{}". */
export function fx(src) {
  const out = [];
  let i = 0;
  const s = src || '';
  const block = () => {
    let d = 0; const st = i + 1;
    for (; i < s.length; i++) { if (s[i] === '{') d++; else if (s[i] === '}' && --d === 0) { i++; return s.slice(st, i - 1); } }
    throw new Error(`fx: unbalanced braces in "${s}"`);
  };
  while (i < s.length) {
    if (s[i] === ' ') { i++; continue; }
    if (s.startsWith('p(', i)) {
      const e = s.indexOf(')', i); const p = +s.slice(i + 2, e); i = e + 1;
      const then = fx(block()); const els = s[i] === '{' ? fx(block()) : [];
      out.push({ op: 'chance', p, then, else: els }); continue;
    }
    let e = s.indexOf(' ', i); if (e < 0) e = s.length;
    out.push(token(s.slice(i, e))); i = e;
  }
  return out;
}
function token(raw) {
  if (raw.includes(':')) {
    const [k, a, b, c] = raw.split(':');
    if (k === 'npi') return { op: 'npi', npi: a, level: +b, days: +c, scope: 'target' };
    if (k === 'post') return { op: 'posture', floor: +a, days: +b, scope: 'target' };
    if (k === 'income') return { op: 'income', mode: a, days: +b };
    if (k === 'hook') { if (!HOOKS.has(a)) throw new Error(`fx: unknown hook "${raw}"`); return { op: 'sim', hook: a, x: +b }; }
    if (GRANT.has(k)) return { op: 'grant', k, days: +a, scope: 'target' };
    throw new Error(`fx: unknown "${raw}"`);
  }
  const m = /^([a-z.]+)([+-][\d.]+)$/.exec(raw);
  if (!m) throw new Error(`fx: cannot parse "${raw}"`);
  const k = m[1], x = +m[2];
  if (TV[k]) return { op: 'add', v: TV[k], x, scope: 'target' };
  if (GV[k]) return { op: 'add', v: GV[k], x };
  if (METERS.has(k)) return { op: 'flag', name: `ab.m.${k}`, x, add: true };
  if (LEVERS.has(k)) return { op: 'flag', name: `ab.h.${k}`, x, add: true };
  if (k === 'seed') return { op: 'seed', x, scope: 'target' };
  if (k === 'team') return { op: 'team', x };
  if (k.startsWith('surv.')) return { op: 'surv', id: k.slice(5), x };
  throw new Error(`fx: unknown token "${raw}"`);
}

/** Conditions: "act>=2 m.coord<40 h.know>=2 f.x !f.y day>=30 t.cases7>50", implicitly ANDed. */
export function cond(src) {
  return (src || '').split(' ').filter(Boolean).map((tk) => {
    const neg = tk[0] === '!', b = neg ? tk.slice(1) : tk;
    let n;
    if (b.startsWith('f.') && !/[<>=]/.test(b)) n = { flag: `ab.${b}` };
    else {
      const m = /^([\w.]+)(>=|<=|==|!=|>|<)([\w.-]+)$/.exec(b);
      if (!m) throw new Error(`cond: cannot parse "${tk}"`);
      const x = Number.isNaN(+m[3]) ? m[3] : +m[3];
      n = m[1] === 'act' ? { flag: 'ab.act', op: m[2], x } : /^[mhf]\./.test(m[1]) ? { flag: `ab.${m[1]}`, op: m[2], x } : { v: GV[m[1]] || m[1], op: m[2], x };
    }
    return neg ? { not: n } : n;
  });
}

/** A choice. o: { cost: [funds, pc], sets: 'a b', req: 'cond', next: 'id@delay' } */
export function C(id, label, hint, effects = '', o = {}) {
  const [nid, delay] = (o.next || '').split('@');
  return {
    id, label: L(label), hint: L(hint),
    cost: { funds: o.cost?.[0] || 0, pc: o.cost?.[1] || 0 },
    effects: fx(effects),
    sets: o.sets ? o.sets.split(' ') : [],
    ...(o.req ? { requires: cond(o.req) } : {}),
    ...(nid ? { followUp: { id: nid, delay: +delay || 10 } } : {}),
  };
}

/**
 * Bind the event builders to one scenario (or to a country's light pack).
 * key: 'us_long_season' → event ids 'ab.us_long_season.<id>'.
 */
export function pack(key) {
  const pid = (id) => `ab.${key}.${id}`;
  /** E(id, acts '1-2', o, title, body, choices). o: { when, w, once, chain, urgent, major, speaker, tags } */
  const E = (id, acts, o, title, body, choices) => {
    const [a, b] = String(acts).split('-').map(Number);
    const ev = {
      id: pid(id), scenario: key, acts: [a, b ?? a], tags: (o.tags || '').split(' ').filter(Boolean),
      when: cond(o.when), weight: o.chain ? 0 : (o.w ?? 1), once: o.once !== false, chainOnly: !!o.chain,
      urgent: !!o.urgent, major: !!o.major, speaker: o.speaker || 'desk',
      title: L(title), body: L(body), choices, effects: [],
    };
    for (const c of ev.choices) if (c.followUp) c.followUp.id = pid(c.followUp.id);
    return ev;
  };
  /** The curtain between two acts: an automatic event (no choices) that raises `ab.act` once its day has come. */
  const curtain = (n, day, title, body) => ({
    id: pid(`act${n}`), scenario: key, acts: [n - 1, n - 1], tags: ['act'], when: cond(`day>=${day}`), weight: 60, once: true, chainOnly: false,
    urgent: false, major: false, speaker: 'narrator', auto: true, sev: 'info',
    title: L(title), body: L(body), choices: [], effects: [{ op: 'flag', name: 'ab.act', x: n }],
  });
  /** A light scene: calm days only, spaced by REST days, one free way out. */
  const light = (id, o, title, body, choices) => {
    const ev = E(`lt_${id}`, '1-4', { ...o, w: (o.w ?? 1) * 3, tags: `light ${o.tags || ''}`.trim() }, title, body, choices);
    ev.when.push({ not: { flag: 'ab.lt.rest' } }, { v: 'detected', op: '==', x: 1 }, { v: 'overloaded', op: '==', x: 0 }, { v: 'deaths7', op: '<', x: 20 });
    ev.effects = [{ op: 'flag', name: 'ab.lt.rest', x: 1 }, { op: 'trigger', id: pid('lt_tick'), delay: REST }];
    return ev;
  };
  /** The ticker line that re-opens the door for the next light scene. */
  const tick = (title, body) => ({
    id: pid('lt_tick'), scenario: key, acts: [1, 4], tags: ['light'], when: [], weight: 0, once: false, chainOnly: true, urgent: false, major: false,
    speaker: 'comms', auto: true, sev: 'info', title: L(title), body: L(body), choices: [], effects: [{ op: 'flag', name: 'ab.lt.rest', x: 0 }],
  });
  return { E, curtain, light, tick, pid };
}

/** An ending of the abroad phase. `when` uses flags only (ab.m.*, ab.h.*, ab.f.*), so any runner can evaluate it. */
export const ending = (key) => (id, tone, priority, title, text, when = '') => ({
  id: `ab.end.${key}.${id}`, tone, priority, title: L(title), text: L(text), when: cond(when),
});

/** Evaluate a flag-only condition list (ANDed) against a flag bag. Missing flags read as 0. */
export function holds(conds, flags) {
  const one = (c) => {
    if (c.all) return c.all.every(one);
    if (c.any) return c.any.some(one);
    if (c.not) return !one(c.not);
    if (c.flag === undefined) throw new Error('holds: only flag conditions are supported');
    const v = Number(flags[c.flag] || 0);
    if (c.op === undefined) return !!v;
    return { '==': v === c.x, '!=': v !== c.x, '>': v > c.x, '>=': v >= c.x, '<': v < c.x, '<=': v <= c.x }[c.op];
  };
  return (conds || []).every(one);
}

/** Flags a run of this scenario starts with. */
export function startFlags(sc) {
  const f = { 'ab.act': 1 };
  for (const m of AB_METERS) f[`ab.m.${m.id}`] = m.init + (sc.start.meters?.[m.id] || 0);
  for (const l of AB_LEVERS) f[`ab.h.${l.id}`] = 0;
  for (const x of sc.start.flags || []) f[`ab.f.${x}`] = 1;
  return f;
}

/** The ending a flag bag earns: highest priority whose conditions hold (the last entry has none). */
export function pickEnding(sc, flags) {
  return [...sc.endings].sort((a, b) => b.priority - a.priority).find((e) => holds(e.when, flags)) || sc.endings.at(-1);
}

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
/**
 * Turn the state at the end of the abroad phase into the start of the Taiwan phase.
 * @returns {{ scenario, ruleset, pathogen, arrivalDay, seeds: {county, n}[], knowledge, meters, surv, flags: string[], variant, notes: object[] }}
 *   arrivalDay  day of the Taiwan phase on which the seeds land (larger = more time to prepare)
 *   knowledge   0..5; the Taiwan side starts with `handoff.knowledge[k]` for every k <= knowledge
 *   meters      deltas on TW_METERS; surv: surveillance levels to grant; flags: names to set as tw.f.<name>
 */
export function resolveHandoff(sc, flags, endingId) {
  const h = sc.handoff, b = h.taiwan.base, lv = h.levers;
  const lead = Number(flags['ab.h.lead'] || 0), exp = Number(flags['ab.h.export'] || 0), know = Number(flags['ab.h.know'] || 0);
  let arrival = b.arrivalDay + lv.leadDays * lead, mul = lv.exportMul ** exp, variant = null;
  const meters = { ...(b.meters || {}) }, surv = { ...(b.surv || {}) }, fl = new Set([`ab_${sc.key}`, ...(b.flags || [])]), notes = [];
  const extra = [];
  const apply = (t, note) => {
    if (!t) return;
    arrival += t.arrival || 0; mul *= t.seedMul ?? 1;
    for (const [k, v] of Object.entries(t.meters || {})) meters[k] = (meters[k] || 0) + v;
    for (const [k, v] of Object.entries(t.surv || {})) surv[k] = Math.max(surv[k] || 0, v);
    for (const x of t.flags || []) fl.add(x);
    for (const s of t.addSeeds || []) extra.push({ ...s });
    if (t.variant) variant = t.variant;
    if (note) notes.push(note);
  };
  for (const r of h.rules) if (holds(r.when, flags)) apply(r.then, r.note);
  const e = h.endings[endingId]; if (e) apply(e.then, e.text);
  const knowledge = clamp(Math.round(know), 0, 5);
  h.knowledge.forEach((k, i) => { if (i < knowledge) apply(k.then, k.text); });
  mul = clamp(mul, lv.minMul, lv.maxMul);
  const seeds = [...b.seeds, ...extra].map((s) => ({ county: s.county, n: Math.max(s.min ?? 0, Math.round(s.n * mul)) }));
  return {
    scenario: sc.id, ruleset: h.taiwan.ruleset, pathogen: h.taiwan.pathogen, arrivalDay: clamp(Math.round(arrival), lv.minArrival, lv.maxArrival),
    seeds, knowledge, meters, surv, flags: [...fl], variant, notes,
  };
}

/**
 * Convert abroad events into engine EventDefs + flat locale strings.
 * @param {object[]} events
 * @param {{ focus: string, national?: boolean }} opt focus: country id the events target. national: the focus country is
 *   the home of a national-mode game (subnational nodes), so effects address `home` and targets are own nodes.
 */
export function toAbroadEventDefs(events, { focus, national = false } = {}) {
  if (!focus) throw new Error('toAbroadEventDefs: focus country id required');
  const locales = { 'zh-TW': {}, en: {}, ja: {} };
  const put = (key, txt) => { for (const k of Object.keys(LANG)) locales[LANG[k]][key] = txt[k]; return key; };
  const scope = (list) => list.map((e) => {
    if (e.op === 'chance') return { ...e, then: scope(e.then), else: scope(e.else) };
    if (!national || e.scope !== 'target' || e.op === 'seed' || e.op === 'grant') return { ...e };
    return { ...e, scope: 'home' };
  });
  const isT = (c) => JSON.stringify(c).includes('"v":"t.');
  const defs = events.map((ev) => {
    const base = `events.${ev.id}`;
    const where = [national ? { v: 't.own', op: '==', x: 1 } : { v: 't.id', op: '==', x: focus }, ...ev.when.filter(isT)];
    const when = ev.when.filter((c) => !isT(c));
    if (!ev.chainOnly) when.push({ flag: 'ab.act', op: '>=', x: ev.acts[0] }, { flag: 'ab.act', op: '<=', x: ev.acts[1] });
    return {
      id: ev.id, modes: ['global', 'national'], category: ev.tags[0] || 'abroad', speaker: ev.speaker, urgent: ev.urgent, ...(ev.major ? { major: true } : {}),
      titleKey: put(`${base}.title`, ev.title), bodyKey: put(`${base}.body`, ev.body),
      weight: ev.weight, once: ev.once, ...(ev.once ? {} : { cooldown: 60 }),
      when: { all: when }, target: { kind: 'country', where: { all: where }, pick: 'random' },
      ...(ev.effects.length ? { effects: scope(ev.effects) } : {}), ...(ev.sev ? { sev: ev.sev } : {}),
      choices: ev.choices.map((c) => ({
        id: c.id, labelKey: put(`${base}.${c.id}.label`, c.label), hintKey: put(`${base}.${c.id}.hint`, c.hint),
        ...(c.cost.funds || c.cost.pc ? { cost: { ...c.cost } } : {}),
        ...(c.requires ? { requires: { all: c.requires } } : {}),
        effects: [...scope(c.effects), ...c.sets.map((f) => ({ op: 'flag', name: `ab.f.${f}`, x: 1 }))],
        ...(c.followUp ? { followUp: { ...c.followUp } } : {}),
      })),
    };
  });
  return { defs, locales };
}

/** Institutions: I(id, level, [zh, en, ja], [role zh, en, ja], status). status is the factcheck grade of the description. */
export const inst = (id, level, name, role, status = 'secondary') => ({ id, level, name: L(name), role: L(role), status });
/** A playable desk. D(id, institutionId, [name], [mandate]) */
export const desk = (id, institution, name, mandate) => ({ id, institution, name: L(name), mandate: L(mandate) });

/** Assemble a scenario and check its internal references at module load. */
export function scenario(o) {
  const sc = {
    ...o, id: `ab.sc.${o.key}`, title: L(o.title), tagline: L(o.tagline), synopsis: L(o.synopsis), pov: L(o.pov),
    origin: { ...o.origin, place: L(o.origin.place) },
    acts: o.acts.map(([n, id, day, zh, en, ja]) => ({ n, id, day, title: { zh, en, ja }, opens: n === 1 ? [] : cond(`act>=${n - 1} day>=${day}`) })),
    objectives: o.objectives.map(([id, zh, en, ja, rule]) => ({ id, text: { zh, en, ja }, rule: cond(rule) })),
  };
  const desks = new Set(sc.desks.map((d) => d.id));
  for (const ev of sc.events) if (!['desk', 'narrator', 'comms'].includes(ev.speaker) && !desks.has(ev.speaker)) throw new Error(`${ev.id}: unknown speaker ${ev.speaker}`);
  return sc;
}

/** Structural check used by the tests and by an integrator before registering a scenario. Returns error strings. */
export function validateAbroadScenario(sc) {
  const e = [], w = (m) => e.push(`${sc.id}: ${m}`);
  const text = (t, k) => { if (!t || ['zh', 'en', 'ja'].some((l) => typeof t[l] !== 'string' || !t[l].trim())) w(`text ${k}`); };
  for (const k of ['title', 'tagline', 'synopsis', 'pov']) text(sc[k], k);
  if (!/^ab\.sc\.[a-z0-9_]+$/.test(sc.id)) w('id');
  if (!['SGP', 'USA', 'GBR'].includes(sc.focus)) w('focus');
  if (!(sc.acts.length >= 3 && sc.acts.length <= 4)) w('acts: 3..4');
  sc.acts.forEach((a, i) => { text(a.title, `act ${a.n}`); if (a.n !== i + 1) w('act numbering'); });
  if (sc.desks.length < 3) w('desks: at least 3');
  sc.desks.forEach((d) => { text(d.name, d.id); text(d.mandate, d.id); });
  if (sc.endings.length < 4) w('endings: at least 4');
  if (sc.endings.at(-1).when.length) w('last ending must be unconditional');
  if (new Set(sc.endings.map((x) => x.tone)).size < 3) w('endings: at least 3 tones');
  if (!sc.endings.some((x) => ['grim', 'catastrophic', 'pyrrhic'].includes(x.tone))) w('endings: not all may be happy');
  const h = sc.handoff;
  if (!h) { w('handoff missing'); return e; }
  if (!ROUTE_KINDS.includes(h.route.kind)) w(`route kind ${h.route.kind}`);
  for (const k of ['title', 'text', 'why']) text(h.route[k], `route.${k}`);
  text(h.taiwan.briefing, 'taiwan.briefing');
  if (!/^tw\.sc\.[a-z_]+$/.test(h.taiwan.ruleset)) w('taiwan.ruleset');
  if (!h.taiwan.base.seeds.length || h.taiwan.base.seeds.some((s) => !/^TW-[A-Z]{3}$/.test(s.county) || !(s.n > 0))) w('taiwan.base.seeds');
  if (!(h.taiwan.base.arrivalDay >= 0)) w('taiwan.base.arrivalDay');
  for (const k of ['leadDays', 'exportMul', 'minMul', 'maxMul', 'minArrival', 'maxArrival']) if (typeof h.levers[k] !== 'number') w(`levers.${k}`);
  if (h.knowledge.length < 3) w('handoff.knowledge: at least 3 steps');
  h.knowledge.forEach((k, i) => text(k.text, `knowledge ${i}`));
  if (h.rules.length < 3) w('handoff.rules: at least 3');
  h.rules.forEach((r) => { text(r.note, `rule ${r.id}`); if (!r.when.length) w(`rule ${r.id}: no condition`); });
  for (const end of sc.endings) { if (!h.endings[end.id]) w(`handoff.endings: ${end.id} missing`); else text(h.endings[end.id].text, `handoff ending ${end.id}`); }
  if (!h.taiwan.events?.length) w('taiwan.events');
  return e;
}

/** Handoff rule: R(id, 'cond', then, [zh, en, ja]) */
export const rule = (id, when, then, note) => ({ id, when: cond(when), then, note: L(note) });
/** Knowledge step: K(then, [zh, en, ja]) */
export const know = (then, text) => ({ then, text: L(text) });
/** Colour of an ending in the Taiwan phase: H(then, [zh, en, ja]) */
export const colour = (then, text) => ({ then, text: L(text) });

// ---- investigation scenes (Case File schema, docs/CASEFILE_SCHEMA.md) ----------------------------------------------------
const FICTION = T('本案的人物、地點、病原株與數字皆為虛構，為這個劇情而寫。', 'The people, places, strain and figures in this case are invented for the scenario.', 'この事例の人物、場所、株、数字はすべて架空で、このシナリオのために作られたものです。');
const NEXT = T('繼續', 'Continue', '続ける');
/**
 * A short investigation scene: read one exhibit, make one deduction, take one decision, reach one of three endings.
 * o: { id, scenario, act, year, place, lat, lon, title, teaser, pov, tags, difficulty?, minutes?, intro, exhibit,
 *      deduce: { mode, prompt, options: [id, zh, en, ja][], answer, explain }, decide, picks: [id, [label], endingKey][],
 *      endings: { key: [tone, [title], [text], { effectKey: value }] }, background, lessons: [zh, en, ja][], sources }
 * Ending effects are opaque keys for the parent campaign: 'ab.m.<meter>', 'ab.h.<lever>' (add) and 'ab.f.<flag>' (set).
 */
export function caseFile(o) {
  const nodes = {
    'n.intro': { type: 'scene', mood: 'tension', text: L(o.intro), show: ['x.main'], choices: [{ id: 'go', label: NEXT, to: 'n.deduce' }] },
    'n.deduce': {
      type: 'deduce', mode: o.deduce.mode, prompt: L(o.deduce.prompt), options: o.deduce.options.map(([id, zh, en, ja]) => ({ id, label: { zh, en, ja } })),
      answer: [].concat(o.deduce.answer), explain: L(o.deduce.explain), points: 10, to: 'n.decide',
    },
    'n.decide': { type: 'scene', mood: 'crisis', text: L(o.decide), choices: o.picks.map(([id, label, end, points]) => ({ id, label: L(label), to: `e.${end}`, ...(points ? { points } : {}) })) },
  };
  for (const [k, [tone, title, text, eff]] of Object.entries(o.endings)) {
    nodes[`e.${k}`] = { type: 'ending', id: `e.${k}`, tone, title: L(title), text: L(text), effects: Object.entries(eff || {}).map(([key, value]) => ({ key, value })) };
  }
  return {
    id: o.id, kind: 'frontline', scenario: `ab.sc.${o.scenario}`, act: o.act,
    era: { year: o.year, place: L(o.place), lat: o.lat, lon: o.lon },
    title: L(o.title), teaser: L(o.teaser), pov: L(o.pov), difficulty: o.difficulty || 2, minutes: o.minutes || 6, tags: ['abroad', ...o.tags],
    start: 'n.intro', nodes, exhibits: { 'x.main': o.exhibit },
    debrief: { history: L(o.background), lessons: o.lessons.map(L), sources: o.sources, dramatized: FICTION },
  };
}
/** Table exhibit: tbl([title], [[col zh, en, ja], …], rows, [note]?) */
export const tbl = (title, columns, rows, note) => ({ type: 'table', title: L(title), columns: columns.map(L), rows, ...(note ? { note: L(note) } : {}) });
