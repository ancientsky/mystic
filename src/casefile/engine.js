// Case File interpreter (docs/CASEFILE_SCHEMA.md). Pure and deterministic: no DOM, no clock, no randomness.
//
//   let s = createRun(cf);                      // plain JSON state
//   s = choose(cf, s, 'widow');                 // scene → next node
//   s = answer(cf, s, ['separ']);               // deduce → feedback (s.feedback)
//   s = proceed(cf, s);                         // feedback / timeout notice → next node
//   if (s.phase === 'ended') resultOf(cf, s);
//
// Every transition returns a NEW state and throws CaseError on an illegal move, so a caller can never corrupt a run.
//
// Rules the schema leaves open:
//  * Clock. Choices spend `cost.time`. Spending exactly the whole budget is allowed (you made it with nothing to spare);
//    spending more means time ran out. The run then enters phase 'timeout' and proceed() moves to
//      1. the choice's own target when that is already an ending, otherwise
//      2. an authored node called `timeout`, `n.timeout` or `e.timeout`, otherwise
//      3. the grimmest ending reachable from where the player was heading (catastrophic > grim > pyrrhic > bittersweet >
//         triumphant; the later-authored one wins a tie).
//  * Points are paid once per deduction and once per choice, so looping through a hub scene cannot farm score.
//  * Deduction credit: single = all or nothing; multi = (hits − false picks) / answers, never below 0;
//    order = share of correctly ordered pairs above chance. Only an exact answer follows `to`; anything else follows
//    `wrongTo` when the author supplied one.
//  * If conditions hide every choice of a scene (an authoring error), all choices are offered instead of a dead end.

export const STATE_VERSION = 1;
export const TONES = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'];
export const GRADES = ['S', 'A', 'B', 'C', 'D'];
const TIMEOUT_NODES = ['timeout', 'n.timeout', 'e.timeout'];
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const has = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const uniq = (a) => [...new Set(a)];

export class CaseError extends Error { constructor(code, message) { super(message ?? code); this.name = 'CaseError'; this.code = code; } }

const compare = { '>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '==': (a, b) => a === b, '!=': (a, b) => a !== b, '>': (a, b) => a > b, '<': (a, b) => a < b };
/** Value of a story variable; `score` and `time` are implicit. */
export function varOf(state, name) {
  if (name === 'score') return state.score;
  if (name === 'time') return state.time;
  return Number(has(state.vars, name) ? state.vars[name] : 0);
}
export function meets(conds, state) {
  return (conds ?? []).every((c) => {
    if (c.seen !== undefined) return state.seen.includes(c.seen);
    if (c.visited !== undefined) return state.visited.includes(c.visited);
    return has(compare, c.op) && compare[c.op](varOf(state, c.var), Number(c.value));
  });
}

/* ---------- Clock ---------- */
export const budgetOf = (cf) => (cf.clock?.budget > 0 ? cf.clock.budget : null);
export const timeLeft = (cf, state) => (budgetOf(cf) === null ? null : Math.max(0, budgetOf(cf) - state.time));
const outgoing = (n) => (n?.type === 'scene' ? (n.choices ?? []).map((c) => c.to) : n?.type === 'deduce' ? uniq([n.to, n.wrongTo ?? n.to]) : []);

/** Node ids reachable from `from` (inclusive), ignoring conditions. */
export function reachable(cf, from) {
  const seen = new Set(); const stack = [from];
  while (stack.length) { const id = stack.pop(); if (seen.has(id) || !has(cf.nodes, id)) continue; seen.add(id); stack.push(...outgoing(cf.nodes[id])); }
  return seen;
}
/** Where a run goes when time runs out while heading for `towards`. */
export function timeoutTarget(cf, towards) {
  if (cf.nodes[towards]?.type === 'ending') return towards;
  const authored = TIMEOUT_NODES.find((id) => has(cf.nodes, id));
  if (authored) return authored;
  const pick = (ids) => ids.filter((id) => cf.nodes[id]?.type === 'ending')
    .reduce((best, id) => (best === null || TONES.indexOf(cf.nodes[id].tone) >= TONES.indexOf(cf.nodes[best].tone) ? id : best), null);
  const order = Object.keys(cf.nodes); const near = reachable(cf, towards);
  return pick(order.filter((id) => near.has(id))) ?? pick(order);
}

/* ---------- State ---------- */
function enter(cf, s, id) {
  if (!has(cf.nodes, id)) throw new CaseError('node', `unknown node ${id}`);
  const n = cf.nodes[id];
  s.node = id; s.feedback = null; s.pending = null;
  if (!s.visited.includes(id)) s.visited.push(id);
  s.fresh = [];
  for (const x of n.show ?? []) if (has(cf.exhibits, x) && !s.seen.includes(x)) { s.seen.push(x); s.fresh.push(x); }
  s.phase = n.type === 'ending' ? 'ended' : n.type;
  return s;
}
const copy = (s) => JSON.parse(JSON.stringify(s));
const expect = (s, phase) => { if (s.phase !== phase) throw new CaseError('phase', `expected ${phase}, got ${s.phase}`); };

const cleanVars = (o) => Object.fromEntries(Object.entries(isObj(o) ? o : {})
  .filter(([k, v]) => !BAD_KEYS.has(k) && k !== 'score' && k !== 'time' && ['number', 'boolean'].includes(typeof v) && Number.isFinite(Number(v)))
  .map(([k, v]) => [k, Number(v)]));

/** Fresh run. `vars` (e.g. from a campaign) override or extend the case's own numeric variables. */
export function createRun(cf, { vars } = {}) {
  const merged = { ...cleanVars(cf.vars), ...cleanVars(vars) };
  return enter(cf, {
    v: STATE_VERSION, caseId: cf.id, init: isObj(vars) ? cleanVars(vars) : null, phase: '', node: '', vars: merged, score: 0, time: 0,
    seen: [], fresh: [], visited: [], paid: [], history: [], feedback: null, pending: null, timedOut: false,
  }, cf.start);
}

export const nodeOf = (cf, s) => cf.nodes[s.node];
/** Choices the player can see now: [{ choice, cost, over }]; `over` = takes longer than the time left. */
export function choicesOf(cf, s) {
  const n = nodeOf(cf, s);
  if (n?.type !== 'scene') return [];
  const open = (n.choices ?? []).filter((c) => meets(c.requires, s));
  const left = timeLeft(cf, s);
  return (open.length ? open : n.choices ?? []).map((choice) => {
    const cost = Math.max(0, Number(choice.cost?.time) || 0);
    return { choice, cost, over: left !== null && cost > left };
  });
}

export function choose(cf, state, choiceId) {
  expect(state, 'scene');
  const hit = choicesOf(cf, state).find((c) => c.choice.id === choiceId);
  if (!hit) throw new CaseError('choice', `choice ${choiceId} is not available at ${state.node}`);
  const { choice, cost } = hit; const s = copy(state); const key = `${s.node}/${choice.id}`;
  for (const [k, v] of Object.entries(choice.set ?? {})) if (!BAD_KEYS.has(k)) s.vars[k] = Number(v);
  for (const [k, v] of Object.entries(choice.add ?? {})) if (!BAD_KEYS.has(k)) s.vars[k] = varOf(s, k) + Number(v);
  let points = 0;
  if (choice.points && !s.paid.includes(key)) { points = choice.points; s.score += points; s.paid.push(key); }
  s.time += cost;
  s.history.push({ node: s.node, kind: 'choice', pick: choice.id, only: choicesOf(cf, state).length === 1, cost, points, at: s.time });
  if (budgetOf(cf) !== null && s.time > budgetOf(cf)) {
    s.time = budgetOf(cf); s.timedOut = true; s.phase = 'timeout'; s.pending = timeoutTarget(cf, choice.to); s.fresh = [];
    return s;
  }
  return enter(cf, s, choice.to);
}

/** Pure scoring of an answer: { correct, credit 0..1, points }. */
export function scoreAnswer(node, picks) {
  const ans = node.answer ?? []; const max = Math.max(0, node.points ?? 0);
  let credit = 0; let correct;
  if (node.mode === 'order') {
    correct = picks.length === ans.length && ans.every((a, i) => a === picks[i]);
    let good = 0; let total = 0;
    for (let i = 0; i < ans.length; i++) for (let j = i + 1; j < ans.length; j++) {
      const a = picks.indexOf(ans[i]); const b = picks.indexOf(ans[j]); total++;
      if (a >= 0 && b >= 0 && a < b) good++;
    }
    credit = correct ? 1 : Math.max(0, 2 * (total ? good / total : 0) - 1);
  } else {
    const hits = picks.filter((p) => ans.includes(p)).length; const wrong = picks.length - hits;
    correct = hits === ans.length && wrong === 0;
    credit = correct ? 1 : node.mode === 'multi' ? Math.max(0, (hits - wrong) / ans.length) : 0;
  }
  return { correct, credit, points: Math.round(max * credit) };
}

/** Answer the current deduction. `picks` = option ids (in sequence for 'order'). Moves to phase 'feedback'. */
export function answer(cf, state, picks) {
  expect(state, 'deduce');
  const n = nodeOf(cf, state); const ids = (n.options ?? []).map((o) => o.id);
  const list = Array.isArray(picks) ? picks.slice() : [picks];
  if (!list.length || uniq(list).length !== list.length || list.some((p) => !ids.includes(p))
    || (n.mode === 'single' && list.length !== 1) || (n.mode === 'order' && list.length !== ids.length)) throw new CaseError('answer', `invalid answer at ${state.node}`);
  const r = scoreAnswer(n, list); const s = copy(state); const again = s.paid.includes(s.node);
  const points = again ? 0 : r.points;
  s.score += points; if (!again) s.paid.push(s.node);
  s.feedback = { picks: list, correct: r.correct, credit: r.credit, points, max: n.points ?? 0, repeat: again };
  s.pending = r.correct ? n.to : n.wrongTo ?? n.to; s.phase = 'feedback';
  s.history.push({ node: s.node, kind: 'deduce', pick: list, correct: r.correct, credit: r.credit, points, max: n.points ?? 0, at: s.time });
  return s;
}

/** Leave the feedback or timeout notice. */
export function proceed(cf, state) {
  if (state.phase !== 'feedback' && state.phase !== 'timeout') throw new CaseError('phase', `nothing to proceed from (${state.phase})`);
  return enter(cf, copy(state), state.pending);
}

/** Names the decision a control was drawn for, so a control left over from an earlier moment can be told apart. */
export const turnOf = (s) => `${s.phase}:${s.node}:${s.history.length}`;
/**
 * Input-safe transition for UI controls: the next state, or null when the move no longer applies (double click, stale button,
 * finished run). kind: 'choose' (arg = choice id) | 'answer' (arg = picks) | 'proceed'.
 */
export function tryMove(cf, state, kind, arg, turn) {
  if (!state || turn !== turnOf(state)) return null;
  if (kind === 'choose') return state.phase === 'scene' && choicesOf(cf, state).some((c) => c.choice.id === arg) ? choose(cf, state, arg) : null;
  if (kind === 'answer') return state.phase === 'deduce' ? answer(cf, state, arg) : null;
  return state.phase === 'feedback' || state.phase === 'timeout' ? proceed(cf, state) : null;
}

/* ---------- Results ---------- */
export const endingsOf = (cf) => Object.entries(cf.nodes).filter(([, n]) => n.type === 'ending').map(([nodeId, n]) => ({ nodeId, id: n.id, tone: n.tone, title: n.title }));

const scoreCache = new WeakMap();
/** Best score any single play-through can reach (clock, conditions and parent variables respected). */
export function maxScoreOf(cf, vars) {
  const key = JSON.stringify(vars ?? null); let cache = scoreCache.get(cf);
  if (!cache) scoreCache.set(cf, cache = new Map());
  if (cache.has(key)) return cache.get(key);
  const nodes = Object.values(cf.nodes); const ceiling = nodes.reduce((a, n) => a + (n.type === 'deduce' ? n.points ?? 0 : 0), 0);
  const x = explore(cf, { vars });
  const best = x.truncated || x.best < 0 ? ceiling : x.best;
  cache.set(key, best);
  return best;
}

/**
 * Visit every distinguishable play-through (perfect and imperfect answers).
 * → { endings:Set, nodes:Set, timeouts:Set<ending node>, maxTime, best, truncated, states }
 */
export function explore(cf, { cap = 40000, vars } = {}) {
  const used = { vars: new Set(), seen: new Set(), visited: new Set() };
  for (const n of Object.values(cf.nodes)) for (const c of n.choices ?? []) for (const r of c.requires ?? []) {
    if (r.seen !== undefined) used.seen.add(r.seen); else if (r.visited !== undefined) used.visited.add(r.visited); else used.vars.add(r.var);
  }
  const keyOf = (s) => JSON.stringify([s.node, s.phase, s.pending, budgetOf(cf) === null ? 0 : s.time, [...used.vars].map((v) => varOf(s, v)),
    s.seen.filter((x) => used.seen.has(x)).sort(), s.visited.filter((x) => used.visited.has(x)).sort(), s.paid.slice().sort()]);
  const out = { endings: new Set(), nodes: new Set(), timeouts: new Set(), maxTime: 0, best: -1, truncated: false, states: 0 };
  const best = new Map(); const queue = [createRun(cf, { vars })];
  while (queue.length) {
    const s = queue.pop(); s.history = [];
    const key = keyOf(s); const prev = best.get(key);
    if (prev !== undefined && prev >= s.score) continue;
    if (best.size >= cap) { out.truncated = true; break; }
    best.set(key, s.score); out.nodes.add(s.node); out.maxTime = Math.max(out.maxTime, s.time);
    if (s.phase === 'ended') { out.endings.add(s.node); out.best = Math.max(out.best, s.score); if (s.timedOut) out.timeouts.add(s.node); } else if (s.phase === 'scene') {
      for (const { choice } of choicesOf(cf, s)) queue.push(choose(cf, s, choice.id));
    } else if (s.phase === 'deduce') {
      const n = nodeOf(cf, s);
      const ids = n.options.map((o) => o.id);
      const bad = n.mode === 'order' ? n.answer.slice().reverse() : [ids.find((i) => !n.answer.includes(i)) ?? ids[0]];
      queue.push(answer(cf, s, bad), answer(cf, s, n.answer));   // the right answer is walked first: a later, poorer visit is then pruned
    } else queue.push(proceed(cf, s));
  }
  out.states = best.size;
  return out;
}

/** Letter grade from analytic score, tempered by how the story ended. */
export function gradeOf(score, maxScore, tone) {
  const pct = maxScore > 0 ? Math.min(1, Math.max(0, score / maxScore)) : 1;
  let i = pct >= 0.95 ? 0 : pct >= 0.8 ? 1 : pct >= 0.6 ? 2 : pct >= 0.4 ? 3 : 4;
  if (tone === 'catastrophic') i = Math.max(i, 2); else if (tone === 'grim') i = Math.max(i, 1);
  return GRADES[i];
}

export function resultOf(cf, s) {
  const n = nodeOf(cf, s); const ended = s.phase === 'ended'; const maxScore = maxScoreOf(cf, s.init);
  return {
    caseId: cf.id, endingId: ended ? n.id : null, tone: ended ? n.tone : null, score: s.score, maxScore,
    grade: ended ? gradeOf(s.score, maxScore, n.tone) : null, effects: ended ? copy(n.effects ?? []) : [], vars: { ...s.vars }, timedOut: s.timedOut, aborted: !ended,
  };
}

/**
 * Why another ending was missed, judged from this run:
 * { kind: 'choice', node, pick } = that decision closed the road · { kind: 'deduce', node } = that conclusion did ·
 * { kind: 'earned' } = still reachable at the end, decided by trust, evidence or time gathered on the way.
 */
export function divergence(cf, s, endingNodeId) {
  const path = [...s.history.map((x) => x.node), s.node];
  for (let i = path.length - 2; i >= 0; i--) {
    if (!reachable(cf, path[i]).has(endingNodeId)) continue;
    const step = s.history[i]; const n = cf.nodes[path[i]];
    if (step.kind === 'deduce') return { kind: 'deduce', node: path[i] };
    const others = n.choices.filter((c) => c.id !== step.pick && reachable(cf, c.to).has(endingNodeId));
    const mine = n.choices.find((c) => c.id === step.pick);
    if (others.length && others.every((c) => !meets(c.requires, s)) && (mine?.requires || step.only)) return { kind: 'earned' };
    return { kind: 'choice', node: path[i], pick: step.pick };
  }
  return { kind: 'earned' };
}

/* ---------- Save / resume ---------- */
export const serializeRun = (s) => JSON.stringify(s);
/** Validate and rebuild a saved run by REPLAYING its history, so a stale or tampered save can never yield an illegal state. Null if it no longer fits. */
export function restoreRun(cf, saved) {
  try {
    const raw = typeof saved === 'string' ? JSON.parse(saved) : saved;
    if (!isObj(raw) || raw.v !== STATE_VERSION || raw.caseId !== cf.id || !Array.isArray(raw.history) || raw.history.length > 500) return null;
    let s = createRun(cf, { vars: isObj(raw.init) ? raw.init : undefined });
    raw.history.forEach((x) => {
      if (s.phase === 'feedback' || s.phase === 'timeout') s = proceed(cf, s);
      if (x.node !== s.node) throw new CaseError('stale');
      s = x.kind === 'deduce' ? answer(cf, s, x.pick) : choose(cf, s, x.pick);
    });
    if (raw.node !== s.node && (s.phase === 'feedback' || s.phase === 'timeout')) s = proceed(cf, s);
    return raw.node === s.node ? s : null;
  } catch { return null; }
}
/** Compact save: the decisions only (plus parent variables); restoreRun() replays them. */
export const compactRun = (s) => ({
  v: s.v, caseId: s.caseId, node: s.node, init: s.init,
  history: s.history.map((x) => ({ node: x.node, kind: x.kind, pick: x.pick })),
});

/* ---------- Validation ---------- */
/** Structural essentials the player relies on. Self-contained; validateCaseFile() adds the content team's full check. */
export function validateBasics(cf) {
  if (!isObj(cf)) return ['not an object'];
  const e = []; const id = cf.id ?? '(no id)'; const nodes = isObj(cf.nodes) ? cf.nodes : {}; const xs = isObj(cf.exhibits) ? cf.exhibits : {};
  const tri = (t, w) => { for (const l of ['zh', 'en', 'ja']) if (typeof t?.[l] !== 'string' || !t[l].trim()) e.push(`${w}.${l}: empty`); };
  const ref = (to, w) => { if (!has(nodes, to)) e.push(`${w}: unresolved node ${to}`); };
  if (!/^cf\.[a-z0-9-]+$/.test(cf.id ?? '')) e.push('id');
  for (const k of ['title', 'teaser', 'pov']) tri(cf[k], k);
  if (!Number.isFinite(cf.era?.year) || !Number.isFinite(cf.era?.lat) || !Number.isFinite(cf.era?.lon)) e.push('era');
  if (cf.clock && !(cf.clock.budget > 0)) e.push('clock.budget');
  ref(cf.start, 'start');
  let endings = 0;
  for (const [nid, n] of Object.entries(nodes)) {
    if (n.type === 'scene') {
      tri(n.text, `${nid}.text`);
      if (!n.choices?.length) e.push(`${nid}: no choices`);
      if (new Set(n.choices?.map((c) => c.id)).size !== (n.choices?.length ?? 0)) e.push(`${nid}: duplicate choice ids`);
      for (const c of n.choices ?? []) { tri(c.label, `${nid}.${c.id}`); ref(c.to, `${nid}.${c.id}`); }
      for (const x of n.show ?? []) if (!has(xs, x)) e.push(`${nid}.show: unresolved exhibit ${x}`);
    } else if (n.type === 'deduce') {
      tri(n.prompt, `${nid}.prompt`); tri(n.explain, `${nid}.explain`); ref(n.to, nid); if (n.wrongTo) ref(n.wrongTo, `${nid}.wrongTo`);
      const ids = (n.options ?? []).map((o) => o.id);
      if (ids.length < 2 || !n.answer?.length || n.answer.some((a) => !ids.includes(a))) e.push(`${nid}.answer`);
    } else if (n.type === 'ending') { endings++; tri(n.title, `${nid}.title`); tri(n.text, `${nid}.text`); if (!TONES.includes(n.tone)) e.push(`${nid}.tone`); } else e.push(`${nid}: unknown type ${n.type}`);
  }
  if (!endings) e.push('no endings');
  if (!cf.debrief?.history) e.push('debrief');
  return e.map((m) => `${id} ${m}`);
}

/** Parent-variable packages worth testing: the mystery campaign's exclusive `pkg.*` flags, otherwise just the defaults. */
function variantsOf(cf) {
  const flags = Object.keys(cf?.vars ?? {}).filter((k) => k.startsWith('pkg.'));
  return flags.length > 1 ? flags.map((on) => Object.fromEntries(flags.map((k) => [k, k === on ? 1 : 0]))) : [undefined];
}

/**
 * Full validation: basics, then the content validator (when that module exists), then play-tests with this engine.
 * → { errors: string[], warnings: string[] }
 */
export async function validateCaseFile(cf, opt) {
  const errors = validateBasics(cf); const warnings = [];
  try {
    const m = await import('../data/history/validate.js');
    // Campaign chapters are played under several parent-variable packages, so one-package reachability complaints do not apply.
    const packed = variantsOf(cf).length > 1;
    for (const m2 of m.validateCaseFile(cf, opt)) if (!errors.includes(m2) && !TIMEOUT_NODES.some((t) => m2.includes(`nodes.${t}: unreachable`)) && !(packed && /unreachable in play|never be available|no available choice|state space/.test(m2))) errors.push(m2);
  } catch (err) { warnings.push(`${cf?.id} content validator unavailable: ${err.message}`); }
  if (!validateBasics(cf).length) {
    const runs = variantsOf(cf).map((vars) => explore(cf, { vars })); const budget = budgetOf(cf);
    const all = (k) => new Set(runs.flatMap((x) => [...x[k]])); const maxTime = Math.max(...runs.map((x) => x.maxTime)); const timeouts = all('timeouts');
    if (runs.some((x) => x.truncated)) warnings.push(`${cf.id} play-test truncated`);
    else {
      const met = all('nodes');
      for (const id of Object.keys(cf.nodes)) if (!met.has(id) && !TIMEOUT_NODES.includes(id)) errors.push(`${cf.id} ${id}: never reached once conditions and the clock are enforced`);
      if (timeouts.size && !TIMEOUT_NODES.some((id) => has(cf.nodes, id))) warnings.push(`${cf.id} clock can run out without an authored timeout node; falls back to ${[...timeouts].join(', ')}`);
      if (cf.clock && !timeouts.size) warnings.push(`${cf.id} clock can never run out: at most ${maxTime}/${budget} ${cf.clock.unit} spent`);
    }
  }
  return { errors, warnings };
}
