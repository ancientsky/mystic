// Authoring helpers for Taiwan content. Everything exported by the *-draft.js files is plain JSON-able data; these helpers
// only expand a compact notation at module load. Effects/conditions use the sim engine's event DSL (src/sim/events.js)
// plus scope 'home' (= all 22 own nodes) and numeric flags `tw.m.*` (meters), `tw.f.*` (story flags), `tw.phase`, `tw.month`.
import { COUNTY_META, TW_REGIONS } from './counties.js';
import { FESTIVALS } from './calendar.js';

export const PHASES = [
  { id: 'pre-arrival', name: { zh: '境外整備期', en: 'Pre-arrival', ja: '国内侵入前' } },
  { id: 'first-imported', name: { zh: '首例境外移入', en: 'First imported case', ja: '初の輸入例' } },
  { id: 'first-cluster', name: { zh: '首起本土群聚', en: 'First local cluster', ja: '初の国内クラスター' } },
  { id: 'community', name: { zh: '社區傳播', en: 'Community spread', ja: '市中感染拡大' } },
  { id: 'peak', name: { zh: '疫情高峰', en: 'Peak', ja: '流行ピーク' } },
  { id: 'vaccine-era', name: { zh: '疫苗接種期', en: 'Vaccine era', ja: 'ワクチン接種期' } },
  { id: 'recovery', name: { zh: '復原期', en: 'Recovery', ja: '回復期' } },
  { id: 'aftermath', name: { zh: '疫後檢討', en: 'Aftermath', ja: '収束後の検証' } },
];
export const PHASE_INDEX = Object.fromEntries(PHASES.map((p, i) => [p.id, i]));
export const PATHOGEN_TYPES = ['respiratory', 'enteric', 'vector', 'contact', 'zoonotic', 'any'];

/** National-mode meters kept as numeric flags `tw.m.<id>` (0..100, start value `init`). good: 'high' | 'low'. */
export const TW_METERS = [
  { id: 'ly', init: 55, good: 'high', name: { zh: '立法院支持', en: 'Legislative confidence', ja: '立法院の信任' } },
  { id: 'local', init: 60, good: 'high', name: { zh: '中央地方協力', en: 'Central–local cooperation', ja: '中央・地方の連携' } },
  { id: 'intl', init: 35, good: 'high', name: { zh: '國際連結', en: 'International linkage', ja: '国際的なつながり' } },
  { id: 'supply', init: 50, good: 'high', name: { zh: '防疫物資', en: 'Medical supplies', ja: '防疫物資' } },
  { id: 'data', init: 55, good: 'high', name: { zh: '資料品質', en: 'Data quality', ja: 'データ品質' } },
  { id: 'burn', init: 20, good: 'low', name: { zh: '第一線耗竭', en: 'Frontline burnout', ja: '現場の疲弊' } },
  { id: 'priv', init: 15, good: 'low', name: { zh: '隱私爭議', en: 'Privacy backlash', ja: 'プライバシーへの反発' } },
];
/** Working relationship centre <-> local bureaus, one signed counter per region: flag `tw.rel.<region>`, start 0. */
export const REL_FLAG = (region) => `tw.rel.${region.replace(/^tw_/, '')}`;
const REL = 'tw.rel.@';                                  // placeholder in fx/cond ("rel+1", "rel>=2"); E() fills in the event's region
const bindRel = (n, region, id) => {
  if (Array.isArray(n)) n.forEach((x) => bindRel(x, region, id));
  else if (n && typeof n === 'object') {
    for (const k of ['name', 'flag']) if (n[k] === REL) { if (!region) throw new Error(`${id}: rel needs a region`); n[k] = REL_FLAG(region); }
    Object.values(n).forEach((x) => bindRel(x, region, id));
  }
};
const METERS = new Set(TW_METERS.map((m) => m.id));
const TV = { trust: 't.trust', fat: 't.fatigue', econ: 't.econ', info: 't.infodemic', alert: 't.alert', hcw: 't.hcw' };
const GV = { conf: 'confidence', cred: 'credibility', funds: 'funds', pc: 'pc' };
const GRANT = new Set(['asc', 'ppe', 'oxy', 'surge', 'tx', 'uptake', 'comms']);
const SCOPE = { t: 'target', r: 'region', h: 'home' };

export const L = ([zh, en, ja]) => ({ zh, en, ja });

/** Parse the compact effect notation, e.g. "trust-.04 burn+5 seed+20 npi:masks:2:21 p(.3){conf-.05}{}". */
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
  const [body, sc] = raw.split('@');
  if (sc && !SCOPE[sc]) throw new Error(`fx: bad scope "${raw}"`);
  if (body.includes(':')) {
    const [k, a, b, c] = body.split(':');
    if (k === 'npi') return { op: 'npi', npi: a, level: +b, days: +c, scope: SCOPE[sc || 'h'] };
    if (k === 'post') return { op: 'posture', floor: +a, days: +b, scope: SCOPE[sc || 'h'] };
    if (k === 'income') return { op: 'income', mode: a, days: +b };
    if (k === 'vrate') return { op: 'vax', rateMul: +a };
    if (GRANT.has(k)) return { op: 'grant', k, days: +a, scope: SCOPE[sc || 't'] };
    throw new Error(`fx: unknown "${raw}"`);
  }
  const m = /^([a-z.]+)([+-][\d.]+)$/.exec(body);
  if (!m) throw new Error(`fx: cannot parse "${raw}"`);
  const k = m[1], x = +m[2];
  if (TV[k]) return { op: 'add', v: TV[k], x, scope: SCOPE[sc || 'h'] };
  if (GV[k]) return { op: 'add', v: GV[k], x };
  if (METERS.has(k)) return { op: 'flag', name: `tw.m.${k}`, x, add: true };
  if (k === 'rel') return { op: 'flag', name: REL, x, add: true };
  if (k === 'seed') return { op: 'seed', x, scope: SCOPE[sc || 't'] };
  if (k === 'team') return { op: 'team', x };
  if (k === 'vstock') return { op: 'vax', stock: x };
  if (k.startsWith('surv.')) return { op: 'surv', id: k.slice(5), x };
  throw new Error(`fx: unknown token "${raw}"`);
}

/** Parse "t.cases7>50 m.local<40 f.x !f.y vaxReady==1" into condition nodes (implicitly ANDed). */
export function cond(src) {
  return (src || '').split(' ').filter(Boolean).map((tk) => {
    const neg = tk[0] === '!', b = neg ? tk.slice(1) : tk;
    let n;
    if (b.startsWith('f.') && !/[<>=]/.test(b)) n = { flag: `tw.${b}` };
    else {
      const m = /^([\w.]+)(>=|<=|==|!=|>|<)([\w.-]+)$/.exec(b);
      if (!m) throw new Error(`cond: cannot parse "${tk}"`);
      const x = Number.isNaN(+m[3]) ? m[3] : +m[3];
      n = m[1] === 'rel' ? { flag: REL, op: m[2], x } : m[1].startsWith('m.') ? { flag: `tw.${m[1]}`, op: m[2], x } : { v: GV[m[1]] || m[1], op: m[2], x };
    }
    return neg ? { not: n } : n;
  });
}

export function C(id, label, hint, effects = '', o = {}) {
  const [nid, delay] = (o.next || '').split('@');
  return {
    id, label: L(label), hint: L(hint),
    cost: { funds: o.cost?.[0] || 0, pc: o.cost?.[1] || 0 },       // funds in sim units (US$ M); UI shows NT$ (x32)
    effects: fx(effects),
    sets: o.sets ? o.sets.split(' ') : [],
    ...(o.req ? { requires: cond(o.req) } : {}),
    ...(nid ? { followUp: { id: nid, delay: +delay || 10 } } : {}),
  };
}

const TYPE_NAMES = {
  respiratory: { zh: '呼吸道', en: 'respiratory', ja: '呼吸器' }, enteric: { zh: '腸道', en: 'enteric', ja: '腸管' },
  vector: { zh: '病媒', en: 'vector-borne', ja: '蚊媒介' }, contact: { zh: '接觸', en: 'contact', ja: '接触' },
  zoonotic: { zh: '人畜共通', en: 'zoonotic', ja: '人獣共通' }, any: { zh: '任何病原', en: 'any pathogen', ja: '全病原体' },
};
function describeTrigger(ev) {
  const t = ev.trigger, join = (k, sep) => ev.phases.map((p) => PHASES[PHASE_INDEX[p]].name[k]).join(sep);
  const ty = (k, sep) => ev.pathogens.map((p) => TYPE_NAMES[p][k]).join(sep);
  const co = (k, sep) => t.counties.map((c) => COUNTY_META[c.slice(3)].name[k]).join(sep);
  const fe = t.festival ? FESTIVALS.find((f) => f.id === t.festival) : null;
  if (t.festival && !fe) throw new Error(`unknown festival ${t.festival}`);
  const mo = t.months, chain = ev.chainOnly;
  return {
    zh: `${join('zh', '／')}；${ty('zh', '、')}${t.counties.length ? `；${co('zh', '、')}` : ''}${fe ? `；${fe.name.zh}前後` : ''}${mo ? `；${mo[0]}至${mo[1]}月` : ''}${chain ? '；由前一事件觸發' : ''}`,
    en: `${join('en', ' / ')}; ${ty('en', ', ')}${t.counties.length ? `; ${co('en', ', ')}` : ''}${fe ? `; around ${fe.name.en}` : ''}${mo ? `; months ${mo[0]}–${mo[1]}` : ''}${chain ? '; follow-up only' : ''}`,
    ja: `${join('ja', '／')}；${ty('ja', '、')}${t.counties.length ? `；${co('ja', '、')}` : ''}${fe ? `；${fe.name.ja}の前後` : ''}${mo ? `；${mo[0]}～${mo[1]}月` : ''}${chain ? '；前の出来事からの連鎖' : ''}`,
  };
}

/**
 * Event. phases "1-3" or "2"; types "respiratory contact". o: { c: 'TPE NWT', r: 'south', fest, months, when, tags, w, once,
 * chain, pick, by, urgent, speaker, pov, cast, note }.
 */
export function E(id, phases, types, o, title, body, choices) {
  const [a, b] = phases.split('-').map(Number);
  const counties = (o.c || '').split(' ').filter(Boolean).map((k) => { if (!COUNTY_META[k]) throw new Error(`${id}: county ${k}`); return `TW-${k}`; });
  if (o.r && !TW_REGIONS[o.r]) throw new Error(`${id}: region ${o.r}`);
  const ev = {
    id: `tw.${id}`, tags: (o.tags || '').split(' ').filter(Boolean),
    phases: PHASES.slice(a, (b ?? a) + 1).map((p) => p.id), pathogens: types.split(' '),
    trigger: {
      description: null, counties, region: o.r ? `tw_${o.r}` : null, festival: o.fest || null, months: o.months || null,
      conditions: cond(o.when), pick: o.pick || 'max', by: o.by || 't.cases7',
    },
    weight: o.chain ? 0 : (o.w ?? 1), once: o.once !== false, chainOnly: !!o.chain, urgent: !!o.urgent,
    speaker: o.speaker || 'advisor',
    ...(o.pov ? { pov: o.pov } : {}), ...(o.r ? { region: `tw_${o.r}` } : {}), ...(o.cast ? { cast: o.cast.split(' ') } : {}), ...(o.note ? { note: o.note } : {}),
    title: L(title), body: L(body), choices,
  };
  for (const c of ev.choices) if (c.followUp) c.followUp.id = `tw.${c.followUp.id}`;
  bindRel([ev.trigger.conditions, ev.choices.map((c) => [c.effects, c.requires])], o.r, id);
  ev.trigger.description = describeTrigger(ev);
  return ev;
}
