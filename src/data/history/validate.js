// Structural validator for Case Files (docs/CASEFILE_SCHEMA.md) and shared trilingual-text checks.
// Pure JS, no DOM. Reusable by every content pack:
//   import { validateCaseFile, validateCaseFiles, analyzeCaseFile } from '../history/validate.js'
// All validate* functions return an array of human-readable problems; an empty array means valid.

const KINDS = ['historical', 'frontline', 'mystery'];
/** How a case decides where it ends. Shelf neighbours should not repeat one (see tests/history/pack.test.mjs). */
export const STRUCTURES = ['gate', 'deduction', 'threshold', 'reversal', 'clock', 'branching', 'nonlinear', 'retrospective'];
const MOODS = ['calm', 'tension', 'crisis', 'hope', 'elegy'];
const TONES = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'];
const MODES = ['single', 'multi', 'order'];
const OPS = ['>=', '<=', '==', '!=', '>', '<'];
const POINT_KINDS = ['case', 'death', 'source', 'site', 'control'];
const LINK_KINDS = ['case', 'contact', 'place', 'event'];
/** Where a night camera can see a bat: the shaved trunk, the running sap, the pot, or flying past. */
export const CAM_PLACES = ['cut', 'stream', 'pot', 'near'];
/** What a transparent sheet can carry. */
export const SHEET_KINDS = ['person', 'bird', 'mosquito'];
const IMPLICIT_VARS = ['score', 'time'];
const KANA = /[\u3040-\u309f\u30a0-\u30fa\u30fd-\u30ff]/, CJK = /[\u3040-\u30ff\u4e00-\u9fff]/;
const MARKUP = /<\/?[a-z][^>]*>|&[a-z]+;|\]\(http/i;
// Characters that exist only in Simplified Chinese; a cheap guard against non-Taiwan text slipping in.
const SIMPLIFIED = /[们这个时为国产发对会后说开关进门问间见贝车长风飞马鱼鸟龙边过还远连运达选闻闭阅队阳阴际陈险隐难顾预频题颜验骤]/;
const SIMPLIFIED_OK = /[后]/g;   // 皇后, 后冠: legitimate in Traditional text

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);

/** Validate one {zh,en,ja} object. */
export function checkText(t, where, errors, { maxLen = 4000 } = {}) {
  if (!isObj(t)) { errors.push(`${where}: missing trilingual text`); return; }
  for (const l of ['zh', 'en', 'ja']) {
    const s = t[l];
    if (typeof s !== 'string' || !s.trim()) { errors.push(`${where}.${l}: empty`); continue; }
    if (s !== s.trim()) errors.push(`${where}.${l}: leading/trailing whitespace`);
    if (s.length > maxLen) errors.push(`${where}.${l}: too long (${s.length})`);
    if (MARKUP.test(s)) errors.push(`${where}.${l}: contains markup`);
    if (/undefined|\[object|TODO|FIXME/.test(s)) errors.push(`${where}.${l}: placeholder text`);
  }
  const extra = Object.keys(t).filter((k) => !['zh', 'en', 'ja'].includes(k));
  if (extra.length) errors.push(`${where}: unexpected keys ${extra.join(',')}`);
  if (typeof t.zh === 'string') {
    if (KANA.test(t.zh)) errors.push(`${where}.zh: contains kana`);
    const m = t.zh.replace(SIMPLIFIED_OK, '').match(SIMPLIFIED);
    if (m) errors.push(`${where}.zh: simplified character ${m[0]}`);
  }
  if (typeof t.en === 'string' && CJK.test(t.en)) errors.push(`${where}.en: contains CJK`);
  if (typeof t.ja === 'string' && t.ja.length > 24 && !KANA.test(t.ja)) errors.push(`${where}.ja: long text without kana (untranslated?)`);
}

function checkExhibit(x, w, errors) {
  if (!isObj(x)) { errors.push(`${w}: not an object`); return; }
  checkText(x.title, `${w}.title`, errors);
  const text = (t, p) => checkText(t, `${w}.${p}`, errors);
  const latlon = (a, b, p) => { if (!(Math.abs(a) <= 90 && Math.abs(b) <= 180)) errors.push(`${w}.${p}: bad coordinates`); };
  switch (x.type) {
    case 'document': text(x.text, 'text'); break;
    case 'table':
      if (!Array.isArray(x.columns) || !x.columns.length || !Array.isArray(x.rows) || !x.rows.length) { errors.push(`${w}: empty table`); break; }
      x.columns.forEach((c, i) => text(c, `columns[${i}]`));
      x.rows.forEach((r, i) => {
        if (!Array.isArray(r) || r.length !== x.columns.length) errors.push(`${w}.rows[${i}]: ${r && r.length} cells for ${x.columns.length} columns`);
        else r.forEach((c, j) => { if (typeof c !== 'number' && typeof c !== 'string') text(c, `rows[${i}][${j}]`); else if (typeof c === 'string' && CJK.test(c)) errors.push(`${w}.rows[${i}][${j}]: untranslated string`); });
      });
      if (x.note) text(x.note, 'note');
      break;
    case 'epicurve':
      if (!['day', 'week'].includes(x.unit)) errors.push(`${w}.unit`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x.start || '')) errors.push(`${w}.start: not an ISO date`);
      if (!Array.isArray(x.counts) || x.counts.length < 3 || x.counts.some((n) => !(Number.isFinite(n) && n >= 0))) errors.push(`${w}.counts`);
      for (const [i, a] of (x.annotations || []).entries()) {
        if (!(Number.isInteger(a.at) && a.at >= 0 && a.at < x.counts.length)) errors.push(`${w}.annotations[${i}].at out of range`);
        text(a.label, `annotations[${i}]`);
      }
      break;
    case 'map':
      if (!Array.isArray(x.center)) { errors.push(`${w}.center`); break; }
      latlon(x.center[0], x.center[1], 'center');
      if (!(x.radiusKm > 0)) errors.push(`${w}.radiusKm`);
      if (!Array.isArray(x.points) || !x.points.length) { errors.push(`${w}.points: empty`); break; }
      x.points.forEach((p, i) => {
        latlon(p.lat, p.lon, `points[${i}]`);
        if (!POINT_KINDS.includes(p.kind)) errors.push(`${w}.points[${i}].kind ${p.kind}`);
        if (p.label) text(p.label, `points[${i}].label`);
      });
      break;
    case 'links': {
      const ids = new Set();
      for (const n of x.nodes || []) {
        if (ids.has(n.id)) errors.push(`${w}: duplicate link node ${n.id}`);
        ids.add(n.id); text(n.label, `nodes.${n.id}`);
        if (!LINK_KINDS.includes(n.kind)) errors.push(`${w}.nodes.${n.id}.kind ${n.kind}`);
      }
      if (!ids.size || !(x.edges || []).length) errors.push(`${w}: empty link chart`);
      (x.edges || []).forEach((e, i) => {
        if (!ids.has(e.from) || !ids.has(e.to)) errors.push(`${w}.edges[${i}]: unresolved ${e.from}->${e.to}`);
        if (e.label) text(e.label, `edges[${i}]`);
      });
      break;
    }
    case 'timeline':
      if (!Array.isArray(x.items) || !x.items.length) errors.push(`${w}.items: empty`);
      (x.items || []).forEach((it, i) => { text(it.when, `items[${i}].when`); text(it.text, `items[${i}].text`); });
      break;
    case 'chromatogram': {
      const ids = (x.peaks || []).map((p) => p.id);
      if (!ids.length || new Set(ids).size !== ids.length || x.peaks.some((p) => !(p.at > 0 && p.at < 1)) || !(x.main > 0 && x.main < 1)) errors.push(`${w}.peaks`);
      if (!(x.zoom > 1)) errors.push(`${w}.zoom`);
      if (!(x.runs || []).length) errors.push(`${w}.runs: empty`);
      (x.runs || []).forEach((r, i) => { text(r.label, `runs[${i}].label`); if (Object.entries(r.pct || {}).some(([k, v]) => !ids.includes(k) || !(v >= 0 && v <= 100))) errors.push(`${w}.runs[${i}].pct`); });
      if (x.note) text(x.note, 'note');
      break;
    }
    case 'nightcam':
      if (!(Array.isArray(x.hours) && x.hours.length === 2 && x.hours[1] > x.hours[0] && x.hours[1] - x.hours[0] <= 24)) errors.push(`${w}.hours`);
      if (!(x.runs || []).length) errors.push(`${w}.runs: empty`);
      (x.runs || []).forEach((r, i) => { text(r.label, `runs[${i}].label`); const v = Object.entries(r.visits || {}); if (!v.length || v.some(([k, n]) => !CAM_PLACES.includes(k) || !(Number.isInteger(n) && n >= 0))) errors.push(`${w}.runs[${i}].visits`); });
      if (x.note) text(x.note, 'note');
      break;
    case 'trend':
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x.start || '')) errors.push(`${w}.start: not an ISO date`);
      if (typeof x.unit !== 'string' || !x.unit || !(x.max > 0)) errors.push(`${w}.unit/max`);
      if (!((x.points || []).length >= 3) || x.points.some((p, i) => !Number.isInteger(p.day) || (i && p.day <= x.points[i - 1].day) || !(p.value >= 0 && p.value <= x.max))) errors.push(`${w}.points`);
      if (!(x.rulers || []).length) errors.push(`${w}.rulers: empty`);
      (x.rulers || []).forEach((r, i) => { text(r.label, `rulers[${i}].label`); if (r.stamp) text(r.stamp, `rulers[${i}].stamp`); else { text(r.line, `rulers[${i}].line`); if (!(r.value > 0 && r.value <= x.max)) errors.push(`${w}.rulers[${i}].value`); } });
      if (x.note) text(x.note, 'note');
      break;
    case 'survey':
      if (['homes', 'people', 'ill', 'population', 'usual'].some((k) => !(Number.isInteger(x[k]) && x[k] >= 0)) || !(x.homes > 0 && x.homes <= x.people && x.ill <= x.people && x.people < x.population)) errors.push(`${w}: totals`);
      if (x.note) text(x.note, 'note');
      break;
    case 'panel':
      if (!(x.cutoff > 0 && x.cutoff < 100)) errors.push(`${w}.cutoff`);
      if (!(x.wells || []).some((v) => v.listed) || x.wells.every((v) => v.listed)) errors.push(`${w}.wells: need some on the list and some off it`);
      (x.wells || []).forEach((v, i) => text(v.label, `wells[${i}].label`));
      if (!(x.runs || []).length) errors.push(`${w}.runs: empty`);
      (x.runs || []).forEach((r, i) => { text(r.label, `runs[${i}].label`); if ((r.signal || []).length !== (x.wells || []).length || r.signal.some((n) => !(n >= 0 && n <= 100))) errors.push(`${w}.runs[${i}].signal`); });
      if (x.note) text(x.note, 'note');
      break;
    case 'lightbox':
      if (!((x.sheets || []).length >= 2)) errors.push(`${w}.sheets: need at least two`);
      (x.sheets || []).forEach((s, i) => {
        text(s.label, `sheets[${i}].label`); text(s.holder, `sheets[${i}].holder`); if (!SHEET_KINDS.includes(s.kind)) errors.push(`${w}.sheets[${i}].kind ${s.kind}`);
        if (!(s.points || []).length) errors.push(`${w}.sheets[${i}].points: empty`);
        (s.points || []).forEach((p, j) => { latlon(p.lat, p.lon, `sheets[${i}].points[${j}]`); text(p.label, `sheets[${i}].points[${j}].label`); });
      });
      if (x.note) text(x.note, 'note');
      break;
    case 'kin': {
      const ids = new Set((x.people || []).map((p) => p.id));
      if (ids.size < 3 || ids.size !== x.people.length) errors.push(`${w}.people: too few or repeated ids`);
      (x.people || []).forEach((p, i) => { text(p.label, `people[${i}].label`); if (![0, 1, 2].includes(p.gen) || !(p.x >= 0) || !['f', 'm'].includes(p.sex) || (p.kin && !['vow', 'adopted'].includes(p.kin))) errors.push(`${w}.people[${i}]`); });
      if ((x.people || []).filter((p) => p.source).length !== 1) errors.push(`${w}.people: need exactly one source`);
      for (const k of ['couples', 'children']) if ((x[k] || []).some((e) => e.length !== 2 || e[0] === e[1] || !e.every((id) => ids.has(id)))) errors.push(`${w}.${k}: unresolved`);
      if (!(x.children || []).length) errors.push(`${w}.children: empty`);
      if (x.note) text(x.note, 'note');
      break;
    }
    case 'lexis':
      if (!(x.from < x.stop && x.stop < x.to && x.maxAge > x.to - x.stop && Number.isInteger(x.dots) && x.dots > 0 && x.dots <= 600)) errors.push(`${w}: span`);
      if (!((x.known || []).length >= 2) || x.known.some((k, i) => (i && k.year <= x.known[i - 1].year) || !(k.age >= k.year - x.stop && k.age >= 0 && k.age < x.maxAge))) errors.push(`${w}.known`);
      if (x.note) text(x.note, 'note'); else errors.push(`${w}.note: must say that the dots are illustrative`);
      break;
    case 'outfall': {
      const end = x.outlets?.[1]?.off; const inside = (q) => q.x >= 0 && q.x <= 1 && q.y >= 0 && q.y <= 1; const sum = (a, i) => a.reduce((s, v) => s + v[i], 0);
      if (!(x.from > 1800) || !(end > 0) || (x.outlets || []).length !== 2 || !(x.land || []).length || !(x.river || []).length) { errors.push(`${w}: span, outlets or coast`); break; }
      text(x.plant.label, 'plant'); x.outlets.forEach((o, i) => { text(o.label, `outlets[${i}]`); if (!inside(o)) errors.push(`${w}.outlets[${i}]`); });
      if (x.outlets[0].on !== 0 || x.outlets[1].on !== x.outlets[0].off + 1 || end <= x.outlets[1].on) errors.push(`${w}.outlets: one must be open in every month`);
      x.places.forEach((q, i) => { text(q.label, `places[${i}]`); if (!inside(q) || ![0, 1].includes(q.outlet)) errors.push(`${w}.places[${i}]`); });
      x.waves.forEach((v, i) => { if (sum(v.pace, 2) !== sum(v.at, 1) || v.at.some(([q]) => !x.places[q]) || v.pace.some(([a, b]) => !(a >= 0 && a <= b && b <= end))) errors.push(`${w}.waves[${i}]`); });
      if (x.note) text(x.note, 'note'); else errors.push(`${w}.note: must say what is schematic`);
      break;
    }
    case 'piles':
      if (!((x.views || []).length >= 2)) { errors.push(`${w}.views: need at least two questions`); break; }
      x.views.forEach((v, i) => { text(v.label, `views[${i}].label`); text(v.say, `views[${i}].say`); if (!['people', 'things'].includes(v.unit) || !((v.piles || []).length >= 2)) errors.push(`${w}.views[${i}]`); (v.piles || []).forEach((q, j) => { text(q.label, `views[${i}].piles[${j}]`); if (!(Number.isInteger(q.n) && q.n > 0)) errors.push(`${w}.views[${i}].piles[${j}].n`); }); });
      if (new Set(x.views.filter((v) => v.unit === 'people').map((v) => v.piles.reduce((s, q) => s + q.n, 0))).size > 1) errors.push(`${w}.views: the same people must add up to the same number`);
      if (x.note) text(x.note, 'note');
      break;
    case 'assay':
      if (!((x.groups || []).length >= 2) || !(x.tests || []).length) { errors.push(`${w}: groups or tests`); break; }
      x.groups.forEach((g, i) => { text(g.label, `groups[${i}]`); if (!(Number.isInteger(g.n) && g.n > 0)) errors.push(`${w}.groups[${i}].n`); });
      x.tests.forEach((t, i) => { text(t.label, `tests[${i}]`); if (t.found.length !== x.groups.length || t.found.some(([a, b], j) => !(a >= 0 && a <= b && b > 0 && b <= x.groups[j].n))) errors.push(`${w}.tests[${i}].found`); });
      if (x.note) text(x.note, 'note'); else errors.push(`${w}.note: must say that not everybody was tested for everything`);
      break;
    case 'hair':
      if (!(x.line > 0 && x.half > 0 && x.length >= 3 && x.unit) || !(x.strands || []).length) { errors.push(`${w}: scale or strands`); break; }
      x.strands.forEach((s, i) => { text(s.label, `strands[${i}]`); if (!(s.level > 0) || (s.stopped !== undefined && !(s.stopped > 0 && s.stopped < x.length))) errors.push(`${w}.strands[${i}]`); });
      if (x.note) text(x.note, 'note'); else errors.push(`${w}.note: must say that the locks are illustrative`);
      break;
    default: errors.push(`${w}: unknown exhibit type ${x.type}`);
  }
}

const compare = { '>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b, '>': (a, b) => a > b, '<': (a, b) => a < b };
/** Evaluate a choice's `requires` against { vars, seen:Set, visited:Set }. The player may reuse this. */
export function condsMet(conds, st) {
  return (conds || []).every((c) => (c.seen !== undefined ? st.seen.has(c.seen) : c.visited !== undefined ? st.visited.has(c.visited)
    : compare[c.op](Number(st.vars[c.var] ?? 0), Number(c.value))));
}

function outgoing(n) {
  if (n.type === 'scene') return (n.choices || []).map((c) => c.to);
  if (n.type === 'deduce') return n.wrongTo ? [n.to, n.wrongTo] : [n.to];
  return [];
}


const TIMEOUT_NODES = ['timeout', 'n.timeout', 'e.timeout'];
/** Where a run goes when the clock runs out while heading for `towards` (same rule as src/casefile/engine.js). */
export function timeoutTarget(cf, towards) {
  const nodes = cf.nodes;
  if (nodes[towards] && nodes[towards].type === 'ending') return towards;
  const authored = TIMEOUT_NODES.find((id) => has(nodes, id));
  if (authored) return authored;
  const ids = Object.keys(nodes);
  const near = new Set(); const stack = [towards];
  while (stack.length) { const id = stack.pop(); if (near.has(id) || !has(nodes, id)) continue; near.add(id); for (const t of outgoing(nodes[id])) stack.push(t); }
  const pick = (list) => list.filter((id) => nodes[id].type === 'ending')
    .reduce((best, id) => (best === null || TONES.indexOf(nodes[id].tone) >= TONES.indexOf(nodes[best].tone) ? id : best), null);
  return pick(ids.filter((id) => near.has(id))) ?? pick(ids);
}

/**
 * Walk every distinguishable play-through (breadth-first over node + the story state that conditions can observe).
 * Returns reachable endings, soft-locks (a scene with no available choice) and the depth range, up to `cap` states.
 */
export function explore(cf, cap = 60000) {
  const used = new Set(), usedSeen = new Set(), usedVisited = new Set();
  for (const n of Object.values(cf.nodes)) for (const c of n.choices || []) for (const r of c.requires || []) {
    if (r.var) used.add(r.var); if (r.seen) usedSeen.add(r.seen); if (r.visited) usedVisited.add(r.visited);
  }
  const endings = new Set(), nodes = new Set(), softlocks = new Set(), takenChoices = new Set(), timeouts = new Set();
  const budget = cf.clock && cf.clock.budget > 0 ? cf.clock.budget : null;
  const start = { id: cf.start, vars: { score: 0, time: 0, ...(cf.vars || {}) }, t: 0, seen: [], visited: [], depth: 0 };
  const queue = [start], done = new Set();
  let truncated = false, minDepth = Infinity, maxDepth = 0, maxTime = 0;
  for (let qi = 0; qi < queue.length; qi++) {
    const s = queue[qi], n = cf.nodes[s.id];
    if (!n) continue;
    const vars = Object.fromEntries([...used].map((k) => [k, s.vars[k] ?? 0]));
    const visited = usedVisited.has(s.id) && !s.visited.includes(s.id) ? [...s.visited, s.id].sort() : s.visited;
    const seen = [...new Set([...s.seen, ...(n.show || []).filter((e) => usedSeen.has(e))])].sort();
    const key = JSON.stringify([s.id, vars, seen, visited, budget === null ? 0 : s.t]);
    if (done.has(key)) continue;
    if (done.size >= cap) { truncated = true; break; }
    done.add(key); nodes.add(s.id); if (s.t > maxTime) maxTime = s.t;
    const push = (id, v, t = s.t) => queue.push({ id, vars: v, t, seen, visited, depth: s.depth + 1 });
    if (n.type === 'ending') { endings.add(s.id); minDepth = Math.min(minDepth, s.depth); maxDepth = Math.max(maxDepth, s.depth); } else if (n.type === 'deduce') {
      push(n.to, { ...vars, score: (vars.score ?? 0) + (n.points || 0) });
      push(n.wrongTo || n.to, vars);
    } else {
      const open = (n.choices || []).filter((c) => condsMet(c.requires, { vars, seen: new Set(seen), visited: new Set(visited) }));
      if (!open.length) softlocks.add(s.id);
      for (const c of open) {
        takenChoices.add(`${s.id}/${c.id}`);
        const v = { ...vars };
        for (const [k, x] of Object.entries(c.set || {})) if (used.has(k)) v[k] = x;
        for (const [k, x] of Object.entries(c.add || {})) if (used.has(k)) v[k] = Number(v[k] ?? 0) + x;
        if (used.has('score')) v.score = (v.score ?? 0) + (c.points || 0);
        const t = s.t + (c.cost?.time || 0);
        if (used.has('time')) v.time = t;
        if (budget !== null && t > budget) { const to = timeoutTarget(cf, c.to); timeouts.add(to); push(to, v, budget); } else push(c.to, v, t);
      }
    }
  }
  return { endings, nodes, softlocks, takenChoices, timeouts, truncated, minDepth, maxDepth, states: done.size, maxTime };
}

/**
 * @param {object} cf Case File
 * @param {{minNodes?: number, minEndings?: number, maxNodes?: number}} [opt]
 * @returns {string[]} problems (empty = valid)
 */
export function validateCaseFile(cf, { minNodes = 1, maxNodes = Infinity, minEndings = 3, requireStructure = false } = {}) {
  const errors = [], id = cf?.id || '(no id)';
  if (!isObj(cf)) return ['not an object'];
  if (!/^cf\.[a-z0-9]+(-[a-z0-9]+)*$/.test(cf.id || '')) errors.push('id: must be kebab-case with prefix "cf."');
  if (!KINDS.includes(cf.kind)) errors.push(`kind: ${cf.kind}`);
  // `structure` is optional: only this pack declares it (opt in with requireStructure), but a declared one must be known.
  if ((requireStructure || cf.structure !== undefined) && !STRUCTURES.includes(cf.structure)) errors.push(`structure: ${cf.structure}`);
  for (const k of ['title', 'teaser', 'pov']) checkText(cf[k], k, errors);
  if (cf.subtitle) checkText(cf.subtitle, 'subtitle', errors);
  if (!isObj(cf.era) || !Number.isInteger(cf.era.year)) errors.push('era.year');
  else { checkText(cf.era.place, 'era.place', errors); if (!(Math.abs(cf.era.lat) <= 90 && Math.abs(cf.era.lon) <= 180)) errors.push('era: lat/lon'); }
  if (!(Number.isInteger(cf.difficulty) && cf.difficulty >= 1 && cf.difficulty <= 5)) errors.push('difficulty: 1..5');
  if (!(cf.minutes > 0)) errors.push('minutes');
  if (!Array.isArray(cf.tags) || !cf.tags.length) errors.push('tags: empty');
  if (cf.clock) { if (!['hour', 'day'].includes(cf.clock.unit) || !(cf.clock.budget > 0)) errors.push('clock'); checkText(cf.clock.label, 'clock.label', errors); }
  const vars = new Set([...IMPLICIT_VARS, ...Object.keys(cf.vars || {})]);
  for (const [k, v] of Object.entries(cf.vars || {})) if (typeof v !== 'number' || IMPLICIT_VARS.includes(k)) errors.push(`vars.${k}: must be a number and not implicit`);

  if (cf.gauge) {
    checkText(cf.gauge.label, 'gauge.label', errors); if (!has(cf.vars || {}, cf.gauge.var)) errors.push(`gauge: undeclared variable ${cf.gauge.var}`);
    for (const k of ['from', 'done']) if (!has(cf.nodes || {}, cf.gauge[k])) errors.push(`gauge.${k}: unresolved node ${cf.gauge[k]}`);
  }
  const nodes = cf.nodes || {}, exhibits = cf.exhibits || {}, ids = Object.keys(nodes);
  if (ids.length < minNodes || ids.length > maxNodes) errors.push(`nodes: ${ids.length} (expected ${minNodes}..${maxNodes})`);
  if (!has(nodes, cf.start)) errors.push(`start: unresolved ${cf.start}`);
  const ref = (to, w) => { if (typeof to !== 'string' || !has(nodes, to)) errors.push(`${w}: unresolved node ${to}`); };
  const shown = new Set(), endingIds = new Set();
  let endings = 0;
  for (const [nid, n] of Object.entries(nodes)) {
    const w = `nodes.${nid}`;
    for (const e of n.show || []) { shown.add(e); if (!has(exhibits, e)) errors.push(`${w}.show: unresolved exhibit ${e}`); }
    if (n.type === 'scene') {
      checkText(n.text, `${w}.text`, errors);
      if (n.speaker) checkText(n.speaker, `${w}.speaker`, errors);
      if (n.mood && !MOODS.includes(n.mood)) errors.push(`${w}.mood ${n.mood}`);
      if (n.at) { checkText(n.at.place, `${w}.at.place`, errors); if (!(Math.abs(n.at.lat) <= 90 && Math.abs(n.at.lon) <= 180)) errors.push(`${w}.at: lat/lon`); }
      if (!Array.isArray(n.choices) || !n.choices.length) errors.push(`${w}: no choices`);
      const cids = new Set();
      for (const c of n.choices || []) {
        const cw = `${w}.${c.id}`;
        if (!c.id || cids.has(c.id)) errors.push(`${cw}: missing or duplicate choice id`);
        cids.add(c.id); checkText(c.label, `${cw}.label`, errors); ref(c.to, cw);
        if (c.hint) checkText(c.hint, `${cw}.hint`, errors);
        for (const k of [...Object.keys(c.set || {}), ...Object.keys(c.add || {})]) if (!vars.has(k)) errors.push(`${cw}: undeclared variable ${k}`);
        for (const r of c.requires || []) {
          if (r.var !== undefined) { if (!vars.has(r.var)) errors.push(`${cw}.requires: undeclared variable ${r.var}`); if (!OPS.includes(r.op)) errors.push(`${cw}.requires.op ${r.op}`); } else if (r.seen !== undefined) { if (!has(exhibits, r.seen)) errors.push(`${cw}.requires: unresolved exhibit ${r.seen}`); } else ref(r.visited, `${cw}.requires`);
        }
        if (c.cost?.time !== undefined && !(c.cost.time >= 0)) errors.push(`${cw}.cost.time`);
        if (c.cost?.time && !cf.clock) errors.push(`${cw}: time cost without a clock`);
      }
    } else if (n.type === 'deduce') {
      checkText(n.prompt, `${w}.prompt`, errors); checkText(n.explain, `${w}.explain`, errors); ref(n.to, w);
      if (n.wrongTo !== undefined) ref(n.wrongTo, `${w}.wrongTo`);
      if (!MODES.includes(n.mode)) errors.push(`${w}.mode ${n.mode}`);
      if (!(n.points > 0)) errors.push(`${w}.points`);
      const oids = (n.options || []).map((o) => o.id);
      if (oids.length < 2 || new Set(oids).size !== oids.length) errors.push(`${w}.options: need >= 2 unique ids`);
      (n.options || []).forEach((o) => checkText(o.label, `${w}.options.${o.id}`, errors));
      const ans = n.answer || [];
      if (!Array.isArray(ans) || !ans.length || new Set(ans).size !== ans.length || ans.some((a) => !oids.includes(a))) errors.push(`${w}.answer: invalid`);
      if (n.mode === 'single' && ans.length !== 1) errors.push(`${w}.answer: single needs exactly 1`);
      if (n.mode === 'order' && ans.length !== oids.length) errors.push(`${w}.answer: order must list every option`);
      if (n.mode === 'order' && ans.every((a, i) => a === oids[i])) errors.push(`${w}: order options are already in the correct order`);
      if (n.mode === 'multi' && ans.length === oids.length) errors.push(`${w}.answer: every option is correct (no distractor)`);
    } else if (n.type === 'ending') {
      endings++;
      if (!/^e\./.test(n.id || '') || endingIds.has(n.id)) errors.push(`${w}.id: missing, malformed or duplicate ending id`);
      endingIds.add(n.id);
      if (!TONES.includes(n.tone)) errors.push(`${w}.tone ${n.tone}`);
      checkText(n.title, `${w}.title`, errors); checkText(n.text, `${w}.text`, errors);
      for (const e of n.effects || []) if (typeof e.key !== 'string' || typeof e.value !== 'number') errors.push(`${w}.effects`);
    } else errors.push(`${w}: unknown type ${n.type}`);
  }
  if (endings < minEndings) errors.push(`endings: ${endings} (< ${minEndings})`);
  for (const [eid, x] of Object.entries(exhibits)) { checkExhibit(x, `exhibits.${eid}`, errors); if (!shown.has(eid)) errors.push(`exhibits.${eid}: never shown`); }

  if (has(nodes, cf.start) && ids.every((n) => outgoing(nodes[n]).every((t) => has(nodes, t)))) {
    // Every node must be able to reach an ending (no closed loops) and be reachable in actual play, conditions included.
    const good = new Set(ids.filter((n) => nodes[n].type === 'ending'));
    for (let grew = true; grew;) { grew = false; for (const n of ids) if (!good.has(n) && outgoing(nodes[n]).some((t) => good.has(t))) { good.add(n); grew = true; } }
    ids.filter((n) => !good.has(n)).forEach((n) => errors.push(`nodes.${n}: cannot reach an ending`));
    const x = explore(cf);
    if (x.truncated) errors.push('explore: state space too large, simplify variables');
    else {
      ids.filter((n) => !x.nodes.has(n)).forEach((n) => errors.push(`nodes.${n}: unreachable in play`));
      x.softlocks.forEach((n) => errors.push(`nodes.${n}: a play-through arrives with no available choice`));
      for (const n of ids) for (const c of nodes[n].choices || []) if (!x.takenChoices.has(`${n}/${c.id}`) && x.nodes.has(n)) errors.push(`nodes.${n}.${c.id}: choice can never be available`);
    }
  }
  const d = cf.debrief;
  if (!isObj(d)) errors.push('debrief: missing');
  else {
    checkText(d.history, 'debrief.history', errors);
    if (!Array.isArray(d.lessons) || d.lessons.length < 2 || d.lessons.length > 5) errors.push('debrief.lessons: 2..5');
    (d.lessons || []).forEach((l, i) => checkText(l, `debrief.lessons[${i}]`, errors));
    if (!Array.isArray(d.sources) || !d.sources.length || d.sources.some((s) => typeof s !== 'string' || !s)) errors.push('debrief.sources');
    if (d.dramatized) checkText(d.dramatized, 'debrief.dramatized', errors);
    else if (cf.kind === 'historical') errors.push('debrief.dramatized: historical cases must declare what was invented');
  }
  return errors.map((e) => `${id} ${e}`);
}

/** Validate a pack: each case plus id uniqueness across the pack. */
export function validateCaseFiles(list, opt) {
  const errors = [], ids = new Set();
  for (const cf of list) { if (ids.has(cf?.id)) errors.push(`duplicate case id ${cf.id}`); ids.add(cf?.id); errors.push(...validateCaseFile(cf, opt)); }
  return errors;
}

/** Quick numbers for catalogues and reports. */
export function analyzeCaseFile(cf) {
  const all = Object.values(cf.nodes), by = (t) => all.filter((n) => n.type === t).length, x = explore(cf);
  return {
    id: cf.id, nodes: all.length, scenes: by('scene'), deduces: by('deduce'), endings: by('ending'),
    exhibits: Object.keys(cf.exhibits || {}).length, tones: [...new Set(all.filter((n) => n.type === 'ending').map((n) => n.tone))],
    maxScore: all.reduce((s, n) => s + (n.type === 'deduce' ? n.points : 0), 0), minSteps: x.minDepth, maxSteps: x.maxDepth,
    chars: ['zh', 'en', 'ja'].map((l) => (JSON.stringify(cf).match(new RegExp(`"${l}":"(?:[^"\\\\]|\\\\.)*"`, 'g')) || []).reduce((s, m) => s + m.length - 7, 0)),
  };
}

/** Structural check of one HISTORY_CAMPAIGNS entry (engine definitions are checked separately with the sim's validators). */
export function validateCampaign(c, { minBeats = 6, maxBeats = c?.longForm ? 20 : 12 } = {}) {
  const e = [], at = (c && c.id) || 'campaign';
  if (!c || typeof c !== 'object') return ['campaign must be an object'];
  if (!/^camp\.[a-z0-9.]+$/.test(c.id || '')) e.push(`${at}: bad id`);
  if (!['global', 'national', 'regional'].includes(c.mode)) e.push(`${at}: bad mode`);
  if (!Number.isInteger(c.era?.year)) e.push(`${at}: era.year required`);
  for (const k of ['title', 'briefing']) checkText(c[k], `${at}.${k}`, e);
  checkText(c.victory?.primary, `${at}.victory.primary`, e);
  checkText(c.victory?.fail, `${at}.victory.fail`, e);
  const p = c.pathogen || {};
  if (!(Array.isArray(p.r0Range) && p.r0Range[0] <= p.r0 && p.r0 <= p.r0Range[1])) e.push(`${at}: r0 outside r0Range`);
  if (Math.abs(Object.values(p.routes || {}).reduce((a, b) => a + b, 0) - 1) > 1e-6) e.push(`${at}: routes must sum to 1`);
  if (!p.sources?.length) e.push(`${at}: pathogen.sources required`);
  if (!c.historicalOutcome?.sources?.length) e.push(`${at}: historicalOutcome.sources required`);
  checkText(c.historicalOutcome?.uncertainty, `${at}.historicalOutcome.uncertainty`, e);
  const beats = Array.isArray(c.beats) ? c.beats : [];
  if (beats.length < minBeats || beats.length > maxBeats) e.push(`${at}: ${beats.length} beats, expected ${minBeats}-${maxBeats}`);
  if (new Set(beats.map((b) => b.id)).size !== beats.length) e.push(`${at}: duplicate beat id`);
  for (const b of beats) {
    const w = `${at}.${b.id}`;
    if (!Number.isInteger(b.trigger?.day)) e.push(`${w}: trigger.day must be an integer`);
    checkText(b.title, `${w}.title`, e); checkText(b.body, `${w}.body`, e);
    if (!Array.isArray(b.choices) || b.choices.length < 2) e.push(`${w}: a dilemma needs at least two choices`);
    for (const o of b.choices || []) checkText(o.label, `${w}.${o.id}`, e);
  }
  for (const x of c.endings || []) { checkText(x.title, `${at}.endings.${x.id}.title`, e); checkText(x.text, `${at}.endings.${x.id}.text`, e); if (!TONES.includes(x.tone) || typeof x.when !== 'function') e.push(`${at}.endings.${x.id}: tone and when required`); }
  if (c.coda) checkText(c.coda.text, `${at}.coda`, e);
  return e;
}
