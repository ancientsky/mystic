// Pure campaign logic for 「未明」 (UNKNOWN). No DOM, no randomness, no clock: everything is a function of its
// arguments, so the same seed and the same choices always give the same run. See docs/MYSTERY_BIBLE.md §5-§9.
//
// The campaign state is plain JSON (safe to put in a save file):
//   { v, seed, pkg, act, mandate, meters{cred,trust,believed,proof,heat,funds,pc,days,morale}, flags{name:number},
//     evidence[id], board{axis:{option:chips}}, commits{axis:{option,act}}, wrongCommits, checkpoints[{act,points,perAxis}],
//     chapters{id:{endingId,score}}, cast{id:state}, simQueue[{hook,x}] }
import { PKG_IDS } from './helpers.js';
import { TRUTH_PACKAGES, PACKAGE_BY_ID } from './packages.js';
import { HYPOTHESIS_AXES, BOARD_RULES, TARGETED_ACTIONS } from './board.js';
import { EVIDENCE, EVIDENCE_BY_ID } from './evidence.js';
import { ENDINGS } from './endings.js';
import { CAST } from './cast.js';

export const STATE_VERSION = 1;
export const ACT_IDS = ['prologue', 'act1', 'act2', 'act3', 'act4', 'act5', 'epilogue'];
export const AXIS_IDS = HYPOTHESIS_AXES.map((a) => a.id);
const BAD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const actNo = (act) => (typeof act === 'number' ? act : Math.max(0, ACT_IDS.indexOf(act)));
const actKey = (act) => `act${clamp(actNo(act), 1, 5)}`;

// ---- seed → hidden truth ----------------------------------------------------------------------------------------

/** FNV-1a (32-bit) over the string form of the seed, with a final avalanche. */
export function hashSeed(seed) {
  const s = String(seed ?? '0');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return h >>> 0;
}

/**
 * The hidden truth of a run. Deterministic in the seed. `exclude` (e.g. the packages a profile has already solved)
 * is skipped while any other package remains, so a returning player meets a new truth.
 */
export function pickTruthPackage(seed, { exclude = [] } = {}) {
  const pool = PKG_IDS.filter((p) => !exclude.includes(p));
  const from = pool.length ? pool : PKG_IDS;
  return from[hashSeed(seed) % from.length];
}

/** Numeric chapter variables for a package: pass as `vars` to playCaseFile(app, chapter, { vars }). */
export function packageVars(pkgId) {
  return Object.fromEntries(PKG_IDS.map((p) => [`pkg.${p}`, p === pkgId ? 1 : 0]));
}

// ---- conditions -------------------------------------------------------------------------------------------------

/** Cond = { var, op, value }. ops: == != > >= < <= in. Unknown variables read as 0. Never throws. */
export function evalCond(cond, ctx) {
  if (!cond || typeof cond !== 'object') return false;
  const raw = has(ctx ?? {}, cond.var) ? ctx[cond.var] : 0;
  const { op, value } = cond;
  if (op === 'in') return Array.isArray(value) && value.includes(raw);
  const strings = typeof raw === 'string' || typeof value === 'string';
  const a = strings ? String(raw) : Number(raw);
  const b = strings ? String(value) : Number(value);
  switch (op) {
    case '==': return a === b;
    case '!=': return a !== b;
    case '>': return !strings && a > b;
    case '>=': return !strings && a >= b;
    case '<': return !strings && a < b;
    case '<=': return !strings && a <= b;
    default: return false;
  }
}
export const condsMet = (conds, ctx) => (conds ?? []).every((c) => evalCond(c, ctx));

// ---- the Evidence Board -----------------------------------------------------------------------------------------

/** A fresh board: chips spread as evenly as whole chips allow (the "I do not know" prior). */
export function emptyBoard() {
  const board = {};
  for (const axis of HYPOTHESIS_AXES) {
    const n = axis.options.length; const base = Math.floor(BOARD_RULES.chips / n); let extra = BOARD_RULES.chips - base * n;
    board[axis.id] = Object.fromEntries(axis.options.map((o) => [o.id, base + (extra-- > 0 ? 1 : 0)]));
  }
  return board;
}

/** Is `chips` a legal allocation for the axis (known options, whole non-negative chips, summing to BOARD_RULES.chips)? */
export function validAllocation(axisId, chips) {
  const axis = HYPOTHESIS_AXES.find((a) => a.id === axisId);
  if (!axis || !chips || typeof chips !== 'object') return false;
  const ids = new Set(axis.options.map((o) => o.id)); let sum = 0;
  for (const [k, v] of Object.entries(chips)) { if (!ids.has(k) || !Number.isInteger(v) || v < 0) return false; sum += v; }
  return sum === BOARD_RULES.chips;
}

/** Multi-category Brier score: 0 = certain and right, 2 = certain and wrong. */
export function brier(chips, trueId) {
  const total = Object.values(chips ?? {}).reduce((s, v) => s + Math.max(0, Number(v) || 0), 0);
  if (!total) return 1;
  let b = 0; let sawTruth = false;
  for (const [k, v] of Object.entries(chips)) {
    const p = Math.max(0, Number(v) || 0) / total; const o = k === trueId ? 1 : 0;
    if (o) sawTruth = true; b += (p - o) ** 2;
  }
  return sawTruth ? b : b + 1;
}

/** Calibration points for one axis at one checkpoint: +25 certain and right … −25 certain and wrong. */
export const axisPoints = (chips, trueId) => Math.round(BOARD_RULES.calibrationScale * (1 - brier(chips, trueId)));

/** Score a whole board against a package's truth. */
export function scoreBoard(board, pkgId) {
  const truth = PACKAGE_BY_ID[pkgId]?.truth ?? {};
  const perAxis = {}; let points = 0;
  for (const axis of AXIS_IDS) { perAxis[axis] = axisPoints(board?.[axis], truth[axis]); points += perAxis[axis]; }
  return { perAxis, points, max: BOARD_RULES.calibrationScale * AXIS_IDS.length };
}

/**
 * Weight of evidence: sums the `supports` weights of the given evidence ids per axis and option.
 * The HUD may show it as a hint ("what the cards on the table lean towards"); it is NOT the truth, because red
 * herrings carry weight too.
 */
export function weighEvidence(ids) {
  const out = Object.fromEntries(HYPOTHESIS_AXES.map((a) => [a.id, Object.fromEntries(a.options.map((o) => [o.id, 0]))]));
  for (const id of ids ?? []) {
    const ev = EVIDENCE_BY_ID[id]; if (!ev) continue;
    for (const [axis, m] of Object.entries(ev.supports ?? {})) for (const [opt, w] of Object.entries(m)) if (out[axis] && has(out[axis], opt)) out[axis][opt] += w;
  }
  return out;
}

/** Evidence obtainable in a package: every surface item plus that package's own clues, each tagged clue/herring. */
export function evidenceFor(pkgId, { act } = {}) {
  return EVIDENCE.filter((e) => (e.surface || e.roles?.[pkgId]) && (act == null || e.act <= actNo(act)))
    .map((e) => ({ ...e, role: e.roles?.[pkgId] ?? 'herring' }));
}
export const cluesFor = (pkgId) => evidenceFor(pkgId).filter((e) => e.role === 'clue');
export const herringsFor = (pkgId) => evidenceFor(pkgId).filter((e) => e.role === 'herring');

/** Targeted actions unlocked by the current commitments, each flagged with whether it actually helps in this truth. */
export function unlockedActions(state) {
  const pkg = PACKAGE_BY_ID[state.pkg];
  return TARGETED_ACTIONS.filter((a) => state.commits?.[a.axis]?.option === a.option)
    .map((a) => ({ ...a, effect: pkg?.tools?.[a.tool] ?? 0 }));
}

// ---- campaign state ---------------------------------------------------------------------------------------------

export const METER_START = Object.freeze({ cred: 50, trust: 55, believed: 50, proof: 0, heat: 10, funds: 100, pc: 50, days: 0, morale: 60 });
const BOUNDED = new Set(['cred', 'trust', 'believed', 'heat', 'pc', 'morale']);

export function createCampaignState(seed, opts = {}) {
  return {
    v: STATE_VERSION, seed: String(seed ?? '0'), pkg: opts.pkg && PACKAGE_BY_ID[opts.pkg] ? opts.pkg : pickTruthPackage(seed, opts),
    act: 'prologue', mandate: 1, meters: { ...METER_START }, flags: {}, evidence: [], board: emptyBoard(), commits: {},
    wrongCommits: 0, checkpoints: [], chapters: {}, cast: {}, simQueue: [],
  };
}

function addMeter(state, name, x) {
  if (!has(METER_START, name) || !Number.isFinite(x)) return;
  let v = (state.meters[name] ?? 0) + x;
  if (BOUNDED.has(name)) v = clamp(v, 0, 100);
  if (name === 'proof') v = clamp(v, 0, BOARD_RULES.proofLevels.length - 1);
  if (name === 'days') v = Math.max(0, v);
  state.meters[name] = v;
  if (name === 'cred' && v <= 0) state.mandate = 0;
}
const flagName = (n) => String(n).replace(/^(mys|flag)\./, '');
function addFlag(state, name, x = 1, set = false) {
  const k = flagName(name); if (!k || BAD_KEYS.has(k)) return;
  state.flags[k] = set ? Number(x) : (state.flags[k] ?? 0) + Number(x);   // flags are counters
}
function grantEvidence(state, id) {
  const ev = EVIDENCE_BY_ID[id];
  if (!ev || state.evidence.includes(id)) return false;
  if (!ev.surface && !ev.roles?.[state.pkg]) return false;       // another world's clue does not exist in this one
  state.evidence.push(id); return true;
}

/**
 * Apply the effect list of an event choice (the op objects produced by helpers.fx).
 * Returns what happened so the HUD can announce it: { evidence[], sim[], cast[] }.
 */
export function applyEffects(state, effects) {
  const out = { evidence: [], sim: [], cast: [] };
  for (const e of effects ?? []) {
    if (!e || typeof e !== 'object') continue;
    if (e.op === 'add') addMeter(state, flagName(e.v), Number(e.x));
    else if (e.op === 'flag') addFlag(state, e.name, e.x ?? 1);
    else if (e.op === 'evidence') { if (grantEvidence(state, e.id)) out.evidence.push(e.id); }
    else if (e.op === 'cast') { if (!BAD_KEYS.has(e.who)) { state.cast[e.who] = e.to; out.cast.push({ who: e.who, to: e.to }); } }
    else if (e.op === 'sim') { const s = { hook: String(e.hook), x: Number(e.x) || 0 }; state.simQueue.push(s); out.sim.push(s); }
  }
  return out;
}

/**
 * Feed a finished Case File chapter back into the campaign. `result` is what playCaseFile resolves to:
 * { endingId, score, effects: [{ key, value }] }. Keys: 'mys.<meter>' add · 'flag.<name>' set · 'sim.<hook>' queue ·
 * 'mandate' set. Evidence whose src is 'chapter:<id>' is granted (the chapter is where the player found it).
 */
export function applyChapterResult(state, chapterId, result) {
  const out = { evidence: [], sim: [] };
  state.chapters[chapterId] = { endingId: result?.endingId ?? null, score: Number(result?.score) || 0 };
  for (const { key, value } of result?.effects ?? []) {
    if (typeof key !== 'string') continue;
    if (key === 'mandate') state.mandate = value ? 1 : 0;
    else if (key.startsWith('mys.')) addMeter(state, key.slice(4), Number(value));
    else if (key.startsWith('flag.')) addFlag(state, key, value, true);
    else if (key.startsWith('sim.')) { const s = { hook: key.slice(4), x: Number(value) || 0 }; state.simQueue.push(s); out.sim.push(s); }
    else addFlag(state, key, value, true);
  }
  for (const ev of EVIDENCE) if (ev.src === `chapter:${chapterId}` && grantEvidence(state, ev.id)) out.evidence.push(ev.id);
  return out;
}

/** Take (and clear) the queued sim hooks: the game controller translates them into engine calls (see the bible, §9). */
export function drainSimQueue(state) { const q = state.simQueue; state.simQueue = []; return q; }

/** Move chips on one axis. Refused once the axis is committed. */
export function setAllocation(state, axisId, chips) {
  if (state.commits[axisId]) return { ok: false, reason: 'committed' };
  if (!validAllocation(axisId, chips)) return { ok: false, reason: 'invalid' };
  state.board[axisId] = { ...chips }; return { ok: true };
}

/**
 * Commit to one option. Needs BOARD_RULES.commit.minChips on it. The truth is NOT revealed here: the commitment
 * unlocks targeted actions now, and is settled (credibility gained or lost) by settleCommits at the reveal.
 */
export function commit(state, axisId, optionId, act = state.act) {
  if (state.commits[axisId]) return { ok: false, reason: 'committed' };
  const chips = state.board[axisId]?.[optionId];
  if (chips == null) return { ok: false, reason: 'invalid' };
  if (chips < BOARD_RULES.commit.minChips) return { ok: false, reason: 'confidence' };
  const full = Object.fromEntries(Object.keys(state.board[axisId]).map((k) => [k, k === optionId ? BOARD_RULES.chips : 0]));
  state.board[axisId] = full;
  state.commits[axisId] = { option: optionId, act: actNo(act), had: state.evidence.length };   // evidence is kept in the order it came: the first `had` were on the table
  return { ok: true, unlocked: TARGETED_ACTIONS.filter((a) => a.axis === axisId && a.option === optionId).map((a) => a.id) };
}

/** Walk a commitment back. Always costs (BOARD_RULES.commit.revokeCost); a wrong one is counted. */
export function revoke(state, axisId) {
  const c = state.commits[axisId]; if (!c) return { ok: false, reason: 'none' };
  const wrong = PACKAGE_BY_ID[state.pkg].truth[axisId] !== c.option;
  if (wrong) state.wrongCommits += 1;
  for (const [k, x] of Object.entries(BOARD_RULES.commit.revokeCost)) addMeter(state, k, x);
  delete state.commits[axisId];
  state.board[axisId] = emptyBoard()[axisId];
  return { ok: true, wasWrong: wrong };
}

/**
 * An act ends: score calibration on every axis, and charge the price of not having committed on `route`
 * (BOARD_RULES.drift). Honest uncertainty scores a little; confident error scores badly.
 */
export function checkpoint(state, act = state.act) {
  const s = scoreBoard(state.board, state.pkg);
  // `points` and `perAxis` know the truth: they are kept for the review and must never be shown before the reveal
  const entry = { act: actNo(act), points: s.points, perAxis: s.perAxis, drift: null, evidence: state.evidence.length, committed: Object.keys(state.commits).length, axes: AXIS_IDS.length };
  const drift = !state.commits.route ? BOARD_RULES.drift[actKey(act)] : null;
  if (drift) { entry.drift = { ...drift }; for (const [k, x] of Object.entries(drift)) addMeter(state, k, x); }
  state.checkpoints.push(entry);
  return entry;
}

/** The reveal: every standing commitment is paid or charged according to the act in which it was made. */
export function settleCommits(state) {
  const truth = PACKAGE_BY_ID[state.pkg].truth; const out = [];
  for (const [axis, c] of Object.entries(state.commits)) {
    if (c.settled) continue;
    const right = truth[axis] === c.option; const k = actKey(c.act);
    const cred = right ? BOARD_RULES.commit.credRight[k] : BOARD_RULES.commit.credWrong[k];
    addMeter(state, 'cred', cred); addMeter(state, 'believed', right ? BOARD_RULES.commit.believedRight : BOARD_RULES.commit.believedWrong);
    if (!right) state.wrongCommits += 1;
    c.settled = true; out.push({ axis, option: c.option, right, cred });
  }
  return out;
}

/** 0..100: the mean checkpoint score rescaled, 50 = no better than not knowing… and not worse. */
export function calibrationIndex(state) {
  if (!state.checkpoints.length) return 50;
  const max = BOARD_RULES.calibrationScale * AXIS_IDS.length;
  const mean = state.checkpoints.reduce((s, c) => s + c.points, 0) / state.checkpoints.length;
  return Math.round(clamp((mean + max) / (2 * max), 0, 1) * 100);
}

// ---- events -----------------------------------------------------------------------------------------------------

/** Is an event draft eligible? (package scope, act, trigger flags and day window; `fired` = ids already used). */
export function eventEligible(ev, state, { day, fired = [], slots = [] } = {}) {
  if (fired.includes(ev.id)) return false;
  if (ev.packages !== 'all' && !(ev.packages ?? []).includes(state.pkg)) return false;
  if (ev.act !== actNo(state.act)) return false;
  const t = ev.trigger ?? {};
  if (t.flags && !t.flags.every((f) => (state.flags[flagName(f)] ?? 0) > 0)) return false;
  if (t.day && day != null && (day < t.day[0] || day > t.day[1])) return false;
  if (t.slot && slots.includes(t.slot)) return false;
  if (t.when && !t.when.every((c) => evalCond(c, eventContext(state)))) return false;
  return true;
}
/**
 * What an event's `trigger.when` may read: the campaign so far, never the hidden truth.
 * `flag.<name>` (counter), `commits` (axes committed), `commit.<axis>` (0 | 1), `meter.<name>`, `evidence` (items held).
 */
export function eventContext(state) {
  const ctx = { commits: Object.keys(state.commits ?? {}).length, evidence: (state.evidence ?? []).length };
  for (const [k, v] of Object.entries(state.flags ?? {})) ctx[`flag.${k.replace(/^mys\./, '')}`] = v;
  for (const k of Object.keys(state.commits ?? {})) ctx[`commit.${k}`] = 1;
  for (const [k, v] of Object.entries(state.meters ?? {})) ctx[`meter.${k}`] = v;
  return ctx;
}

// ---- endings and fates ------------------------------------------------------------------------------------------

/**
 * Flatten the campaign into the variables that endings and cast fates read.
 * `sim` may carry the engine's Summary (deaths.actual / deaths.counterfactual) or a ready `deathsRatio`.
 */
export function buildEndingContext(state, sim = {}) {
  const truth = PACKAGE_BY_ID[state.pkg].truth;
  const ctx = {
    pkg: state.pkg, mandate: state.mandate ? 1 : 0, wrongCommits: state.wrongCommits, calibration: calibrationIndex(state),
    cred: state.meters.cred, believed: state.meters.believed, trust: state.meters.trust, proof: state.meters.proof,
  };
  const actual = sim?.deaths?.actual; const shadow = sim?.deaths?.counterfactual;
  ctx.deathsRatio = Number.isFinite(sim?.deathsRatio) ? sim.deathsRatio : (actual >= 0 && shadow > 0 ? actual / shadow : 0.6);
  // the toll itself: a catastrophe needs numbers, not only a ratio (a default keeps ratio-only callers meaningful)
  ctx.toll = actual >= 0 ? actual : 5000;
  let correct = 0;
  for (const axis of AXIS_IDS) {
    const ok = state.commits[axis]?.option === truth[axis] ? 1 : 0;
    ctx[`board.${axis}.correct`] = ok; correct += ok;
  }
  ctx['board.axesCorrect'] = correct;
  ctx['board.routeCommitAct'] = ctx['board.route.correct'] ? state.commits.route.act : 0;
  for (const [k, v] of Object.entries(state.flags)) ctx[`flag.${k}`] = v;
  return ctx;
}

/** First ending (in array order) whose package scope and conditions hold. The last entry always matches. */
export function resolveEnding(ctx) {
  return ENDINGS.find((e) => (e.packages === 'all' || e.packages.includes(ctx.pkg)) && condsMet(e.when, ctx)) ?? ENDINGS[ENDINGS.length - 1];
}

/** Endings that can occur at all in a package (scope only). */
export const endingsInScope = (pkgId) => ENDINGS.filter((e) => e.packages === 'all' || e.packages.includes(pkgId));

/** The epilogue card of every cast member: the first fate whose conditions hold. Pass the resolved ending id. */
export function resolveFates(ctx, endingId) {
  const c = { ...ctx, ending: endingId };
  return Object.fromEntries(CAST.map((p) => [p.id, (p.fates ?? []).find((f) => condsMet(f.when, c)) ?? null]));
}

/** Everything the epilogue needs, in one call. */
export function conclude(state, sim) {
  settleCommits(state);
  const ctx = buildEndingContext(state, sim);
  const ending = resolveEnding(ctx);
  const board = scoreBoard(state.board, state.pkg);
  return { ending, ctx, fates: resolveFates(ctx, ending.id), calibration: ctx.calibration, board, truth: PACKAGE_BY_ID[state.pkg] };
}

// ---- bridge to the simulation engine (docs/SIM_API.md §8) --------------------------------------------------------

/**
 * Hooks the campaign queues for the engine (drainSimQueue). `x` is a signed strength; the game controller maps each
 * to engine calls. What each must do is specified in docs/MYSTERY_BIBLE.md §9.2.
 */
export const SIM_HOOKS = Object.freeze({
  ascertain: 'Change ascertainment in the affected nodes (better or worse case finding).',
  alert: 'Raise or lower government alert in the affected nodes.',
  ipc: 'Hospital infection control: scales nosocomial transmission.',
  env: 'Environmental control at the source site: scales the environmental exposure term.',
  panic: 'Infodemic and fatigue shock.',
  steroids: 'Clinical guidance on steroids: changes fatality (sign depends on the hidden truth).',
  quarantine_fix: 'Quarantine length matched (or not) to the true incubation period.',
  misalloc: 'Resources committed to measures that do nothing in this truth: cost without effect.',
  lockdown: 'Stringency floor in the affected nodes.',
  source: 'Source control: scales spillover / vehicle / environmental seeding (only if aimed at the true source).',
  exposure: 'One-off exposure of a named group (a team, a ward).',
  trace: 'Contact tracing efficacy.',
  solidarity: 'International solidarity.',
  theatre: 'Visible, costly measures with no epidemiological effect: economy and trust cost only.',
});

const SIM_GLOBAL = { cred: ['credibility', 0.01], trust: ['trust', 0.01], believed: ['confidence', 0.01], pc: ['pc', 1], funds: ['funds', 1] };

/** Campaign meters the engine has no global for; they become custom engine meters (config.meters, flag `mys.m.<id>`). */
export const ENGINE_METERS = ['heat', 'morale'];
/** Engine units per campaign unit for the meters that map onto engine globals. */
export const SIM_SCALE = SIM_GLOBAL;

/**
 * Convert an event draft into an engine EventDef (docs/SIM_API.md §8 and §14.4). Text becomes i18n keys under
 * `mystery.ev.<id>.*` (see MYSTERY_TEXT). Effects use the engine's own ops: `add` on the globals that exist there,
 * `meter` for heat and morale, `flag` for story flags, and the round-2 ops `evidence`, `cast` and `sim` (hooks).
 * `proof` and `days` have no engine equivalent and live only in the campaign state, which the runner updates from the
 * same choice (runner.onDecision). weight 0: the runner fires these events itself with triggerEvent.
 * onTime: the text speaks of its own day, so the breather after a screen (sim.pace.hold) never moves it; the gate holds the clock instead.
 */
export function toSimEventDef(ev) {
  const key = `mystery.ev.${ev.id}`;
  const fxOut = (effects) => {
    const out = [];
    for (const e of effects) {
      if (e.op === 'add') {
        const m = flagName(e.v); const g = SIM_GLOBAL[m];
        // a story cost is never allowed to push the treasury below zero (a negative treasury blocks every later decision)
        if (g) out.push({ op: 'add', v: g[0], x: e.x * g[1], ...(m === 'funds' && e.x < 0 ? { when: { v: 'funds', op: '>=', x: -e.x * g[1] } } : {}) });
        else if (ENGINE_METERS.includes(m)) out.push({ op: 'meter', id: m, x: e.x });
      } else if (e.op === 'flag') out.push({ op: 'flag', name: e.name, x: e.x ?? 1, add: true });
      else if (e.op === 'evidence') out.push({ op: 'evidence', id: e.id });
      else if (e.op === 'cast') out.push({ op: 'cast', who: e.who, to: e.to });
      else if (e.op === 'sim') out.push({ op: 'sim', hook: e.hook, x: e.x });
    }
    return out;
  };
  return {
    id: ev.id, titleKey: `${key}.title`, bodyKey: `${key}.body`, weight: 0, once: true, major: true, onTime: true, category: 'mystery', speaker: ev.speaker,
    effects: [],
    choices: ev.choices.map((c) => ({ id: c.id, labelKey: `${key}.c.${c.id}.label`, hintKey: `${key}.c.${c.id}.hint`, effects: fxOut(c.effects) })),
  };
}

/** Flat { key: string } table of the strings of some events in one language ('zh' | 'en' | 'ja'). See also MYSTERY_TEXT. */
export function eventStrings(events, lang) {
  const out = {};
  for (const ev of events) {
    const key = `mystery.ev.${ev.id}`;
    out[`${key}.title`] = ev.title[lang]; out[`${key}.body`] = ev.body[lang];
    for (const c of ev.choices) { out[`${key}.c.${c.id}.label`] = c.label[lang]; out[`${key}.c.${c.id}.hint`] = c.hint[lang]; }
  }
  return out;
}

export { TRUTH_PACKAGES, PACKAGE_BY_ID };
