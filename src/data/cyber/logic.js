// Pure campaign logic for 「幽靈疫情」 / PHANTOM OUTBREAK. No DOM, no Math.random, no Date: everything is a function of
// (seed, state, input) and returns a new state. Node-testable (tests/cyber/logic.test.mjs). Design: docs/CYBER_BIBLE.md.
//
// What lives here:
//   seed → hidden truth           pickVariant, variantVars
//   conditions                    evalCond, condsMet
//   Evidence Board                emptyBoard, validAllocation, brier, axisPoints, scoreBoard, setAllocation, commit, revoke,
//                                 checkpoint, settleCommits, boardSupport
//   state                         createCampaignState, applyEffects, applyChoice, useLever, applyChapterResult, stepDay
//   statements (calibration)      statementPoints, recordStatement, statementSummary
//   endings                       buildEndingContext, resolveEnding, endingsInScope, resolveFates, conclude
//   converters to the sim DSL     toSimEventDef, eventStrings, toSimActionDef, simMeters, simConfigFor
import { VARIANT_IDS, VARIANT_GROUPS, METERS } from './helpers.js';
import { TRUTH_VARIANTS, VARIANT_BY_ID } from './variants.js';
import {
  hashSeed, uniform, initialIntegrity, advanceIntegrity, integrityTransition, verifySystem, verifyClaim, integrityFog, integrityView,
  CHANNELS, CHANNEL_BY_ID, INTEGRITY_RULES, SYSTEM_BY_ID,
} from './integrity.js';
import { narrativeParams, createNarrative, narrativeStep, prebunk, requestTakedown, harmIndex, narrativeView } from './narrative.js';
import { HYPOTHESIS_AXES, BOARD_RULES, COMMIT_UNLOCKS } from './board.js';
import { EVIDENCE, EVIDENCE_BY_ID } from './evidence.js';
import { ENDINGS, STINGS } from './endings.js';
import { CAST } from './cast.js';
import { ACTS } from './beats.js';
import { LEVERS, LEVER_BY_ID, PRESS_RULES } from './levers.js';

export { hashSeed, uniform, verifySystem, verifyClaim, integrityFog, integrityView, narrativeView };

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const clone = (x) => structuredClone(x);
const AXIS_BY_ID = Object.fromEntries(HYPOTHESIS_AXES.map((a) => [a.id, a]));
const REAL = ['natural', 'suppressed', 'engineered'];

// ---------------------------------------------------------------------------------------------- seed → hidden truth

/** Deterministic choice of the hidden truth. `exclude` lets a replay avoid truths the player has already seen. */
export function pickVariant(seed, { exclude = [] } = {}) {
  const pool = VARIANT_IDS.filter((v) => !exclude.includes(v));
  const ids = pool.length ? pool : VARIANT_IDS;
  return VARIANT_BY_ID[ids[hashSeed(`phantom|${seed}`) % ids.length]];
}

/** Case File vars for a variant: tv.<id> and tg.<group> as 1/0. The runner overwrites a chapter's defaults with these. */
export function variantVars(variant) {
  const id = typeof variant === 'string' ? variant : variant.id;
  const out = {};
  for (const v of VARIANT_IDS) out[`tv.${v}`] = v === id ? 1 : 0;
  for (const [g, members] of Object.entries(VARIANT_GROUPS)) out[`tg.${g}`] = members.includes(id) ? 1 : 0;
  return out;
}

/** Does `variants` ('all' | 'abc' | ['a','b']) include the variant id? */
export const inVariants = (variants, id) => variants === 'all' || variants === undefined || (typeof variants === 'string' ? variants.includes(id) : variants.includes(id));

/** 1 when a pathogen is truly circulating during the campaign window. */
export const isReal = (variant) => (REAL.includes(variant.truth.pathogen) ? 1 : 0);

// ------------------------------------------------------------------------------------------------------ conditions

/** One condition { var, op, value } over a flat context. Missing variables read as 0; booleans as 1/0. */
export function evalCond(cond, ctx) {
  const num = (x) => (x === true ? 1 : x === false || x === undefined || x === null ? 0 : x);
  const a = num(ctx[cond.var]); const b = num(cond.value);
  switch (cond.op) {
    case '==': return a === b;
    case '!=': return a !== b;
    case '>=': return a >= b;
    case '<=': return a <= b;
    case '>': return a > b;
    case '<': return a < b;
    default: return false;
  }
}
export const condsMet = (conds, ctx) => (conds ?? []).every((c) => evalCond(c, ctx));

// -------------------------------------------------------------------------------------------------- Evidence Board

export function emptyBoard() {
  return { alloc: Object.fromEntries(HYPOTHESIS_AXES.map((a) => [a.id, {}])), commits: {}, history: [], revoked: 0 };
}

/** Chips are non-negative integers on known options, at most BOARD_RULES.chips per axis. */
export function validAllocation(axisId, alloc) {
  const axis = AXIS_BY_ID[axisId];
  if (!axis || !alloc || typeof alloc !== 'object') return false;
  const ids = axis.options.map((o) => o.id);
  let sum = 0;
  for (const [k, n] of Object.entries(alloc)) { if (!ids.includes(k) || !Number.isInteger(n) || n < 0) return false; sum += n; }
  return sum <= BOARD_RULES.chips;
}

/** Probabilities implied by an allocation: placed chips count as stated; unplaced chips are spread evenly (ignorance). */
export function probabilities(axisId, alloc = {}) {
  const ids = AXIS_BY_ID[axisId].options.map((o) => o.id);
  const placed = ids.reduce((s, id) => s + (alloc[id] ?? 0), 0);
  const spare = (BOARD_RULES.chips - placed) / ids.length;
  return Object.fromEntries(ids.map((id) => [id, ((alloc[id] ?? 0) + spare) / BOARD_RULES.chips]));
}

/** Multi-category Brier score, 0 (certain and right) … 2 (certain and wrong). */
export function brier(axisId, alloc, truthOption) {
  const p = probabilities(axisId, alloc);
  return Object.entries(p).reduce((s, [id, x]) => s + (x - (id === truthOption ? 1 : 0)) ** 2, 0);
}

/** Calibration points for one axis: +25 certain and right … −25 certain and wrong. */
export const axisPoints = (axisId, alloc, truthOption) => Math.round(BOARD_RULES.calibrationScale * (1 - brier(axisId, alloc, truthOption)));

/** The single option holding strictly the most chips, or null. */
export function topPick(axisId, alloc = {}) {
  let best = null; let n = 0; let tie = false;
  for (const o of AXIS_BY_ID[axisId].options) {
    const c = alloc[o.id] ?? 0;
    if (c > n) { best = o.id; n = c; tie = false; } else if (c === n && c > 0) tie = true;
  }
  return tie ? null : best;
}

/** Score a board against a variant's truth. calibration is 0..100 (100 = certain and right on every axis). */
export function scoreBoard(board, variant) {
  const axes = {}; let total = 0; let axesCorrect = 0; let sumBrier = 0;
  for (const a of HYPOTHESIS_AXES) {
    const truth = variant.truth[a.id]; const alloc = board.alloc[a.id] ?? {};
    const b = brier(a.id, alloc, truth); const points = Math.round(BOARD_RULES.calibrationScale * (1 - b));
    const correct = topPick(a.id, alloc) === truth ? 1 : 0;
    axes[a.id] = { points, correct, truth, pick: topPick(a.id, alloc), brier: b };
    total += points; axesCorrect += correct; sumBrier += b;
  }
  return { axes, total, axesCorrect, calibration: Math.round(100 * (1 - sumBrier / (2 * HYPOTHESIS_AXES.length))) };
}

/** What the held evidence, taken at face value, points to on each axis (a HUD hint; herrings count like clues). */
export function boardSupport(state) {
  const out = Object.fromEntries(HYPOTHESIS_AXES.map((a) => [a.id, {}]));
  for (const id of state.evidence) {
    const ev = EVIDENCE_BY_ID[id]; if (!ev || state.debunked?.includes(id)) continue;
    for (const [axis, opts] of Object.entries(ev.supports ?? {})) for (const [o, w] of Object.entries(opts)) out[axis][o] = (out[axis][o] ?? 0) + w;
  }
  return out;
}

export const evidenceFor = (variantId) => EVIDENCE.filter((e) => e.roles[variantId]);
export const cluesFor = (variantId) => EVIDENCE.filter((e) => e.roles[variantId] === 'clue');
export const herringsFor = (variantId) => EVIDENCE.filter((e) => e.roles[variantId] === 'herring');

// ------------------------------------------------------------------------------------------------------------ state

export const INITIAL_METERS = Object.freeze({ cred: 60, trust: 55, panic: 0, harm: 0, fog: 70, staff: 100, hours: 0, proof: 0, funds: 100, pc: 50, morale: 60 });
const METER_RANGE = { hours: [0, 1e6], proof: [0, 4], funds: [0, 1000] };

export function actForDay(day) {
  let cur = ACTS.find((a) => a.id === 'act1');
  for (const a of ACTS) if (a.id !== 'prologue' && day >= a.days[0]) cur = a;
  return cur;
}

/** Fresh campaign state. `variant` forces a truth (tests, archive replays); otherwise the seed decides. */
export function createCampaignState(seed, { variant, mode = 'global', exclude = [] } = {}) {
  const v = variant ? (typeof variant === 'string' ? VARIANT_BY_ID[variant] : variant) : pickVariant(seed, { exclude });
  if (!v) throw new Error(`cyber: unknown variant ${variant}`);
  const params = narrativeParams(v);
  return {
    seed: String(seed), mode, variant: v.id, day: 0, act: 'act1',
    meters: { ...INITIAL_METERS }, flags: {}, evidence: [], debunked: [], cast: {}, sim: {}, done: {}, chapters: {},
    tools: [], cooldowns: {},
    integrity: initialIntegrity(v, 0),
    narrative: createNarrative(params),
    nar: { counter: 0, protect: 0, poison: 0, lagBonus: 0, siteFalseLive: true, deepfakeLive: false, spoofedAlert: false, authMsgs: false },
    statements: [], stance: 'silent', stanceDay: -1, holdingRun: 0, evidenceAtLastStatement: 0, confirmedEver: false,
    board: emptyBoard(), mandate: 1, log: [],
  };
}

const variantOf = (state) => VARIANT_BY_ID[state.variant];
const flagKey = (name) => String(name).replace(/^cyb\./, '');

function addMeter(s, meter, x) {
  if (!METERS.includes(meter)) return;
  const [lo, hi] = METER_RANGE[meter] ?? [0, 100];
  s.meters[meter] = clamp(Math.round((s.meters[meter] + x) * 100) / 100, lo, hi);
}

function grantEvidence(s, id) {
  const ev = EVIDENCE_BY_ID[id];
  if (!ev || !ev.roles[s.variant] || s.evidence.includes(id)) return false;
  s.evidence.push(id);
  return true;
}

/** The out-of-band channel an effect-level `sys:<id>:verify` goes through: the cheapest one able to test that system. */
function channelFor(sysId) {
  return CHANNELS.filter((c) => c.systems.includes(sysId)).sort((a, b) => a.hours - b.hours)[0]?.id ?? null;
}

function applyIntegrity(s, sysId, event, channelId) {
  const entry = s.integrity[sysId]; if (!entry) return;
  if (event === 'verify') {
    const ch = channelId ?? channelFor(sysId);
    const res = verifySystem({ truth: entry.truth, sysId, channelId: ch, seed: s.seed, day: s.day, staffLeft: s.meters.staff });
    s.log.push({ day: s.day, kind: 'verify', sys: sysId, channel: ch, result: res.result });
    if (res.reading) s.integrity[sysId] = integrityTransition(entry, { event: 'verify', day: s.day, reading: res.reading }, sysId);
    return;
  }
  s.integrity[sysId] = integrityTransition(entry, { event, day: s.day }, sysId);
}

function applyNarrative(s, k, x) {
  const params = narrativeParams(variantOf(s));
  switch (k) {
    case 'counter': s.nar.counter = clamp(s.nar.counter + x, 0, 1); break;
    case 'protect': s.nar.protect = Math.max(s.nar.protect, clamp(x, 0, 1)); break;
    case 'poison': s.nar.poison = Math.max(s.nar.poison, clamp(x, 0, 1)); break;
    case 'lag': s.nar.lagBonus = Math.max(s.nar.lagBonus, x); break;
    case 'takedown': s.narrative = requestTakedown(s.narrative, x, Math.max(0, params.platformLag - s.nar.lagBonus)); break;
    case 'prebunk': s.narrative = prebunk(s.narrative, x, params); break;
    case 'site': s.nar.siteFalseLive = x > 0; break;
    case 'deepfake': s.nar.deepfakeLive = x > 0; break;
    case 'spoof': s.nar.spoofedAlert = x > 0; break;
    case 'auth': s.nar.authMsgs = x > 0; break;
    default: break;
  }
}

/**
 * Points for one public statement, settled against the truth (PRESS_RULES.scale = 25).
 * The statement is read as a probability p that "something real is circulating": confirm → conf, deny → 1 − conf,
 * verifying → 0.5, silent → no forecast (0 points). points = round(25 × (1 − 2 (p − o)²)):
 *   certain and right +25 · honest uncertainty +13 · certain and wrong −25.
 */
export function statementPoints(stmt, real) {
  if (stmt.stance === 'silent') return 0;
  const conf = clamp(stmt.conf ?? 0.5, 0.5, 1);
  const p = stmt.stance === 'confirm' ? conf : stmt.stance === 'deny' ? 1 - conf : 0.5;
  const o = real ? 1 : 0;
  return Math.round(PRESS_RULES.scale * (1 - 2 * (p - o) ** 2));
}

function doStatement(s, stance, conf = 0.5, extra = {}) {
  const stmt = { day: s.day, act: s.act, stance, conf: stance === 'verifying' || stance === 'silent' ? 0.5 : clamp(conf, 0.5, 1), ...extra };
  s.statements.push(stmt);
  s.stance = stance; s.stanceDay = s.day;
  if (stance === 'confirm') s.confirmedEver = true;
  if (stance === 'verifying') {
    const fresh = s.evidence.length > s.evidenceAtLastStatement || extra.ledger;
    s.holdingRun = fresh ? 1 : s.holdingRun + 1;
    if (s.holdingRun > PRESS_RULES.holdingFree) addMeter(s, 'cred', -PRESS_RULES.holdingDecay);
  } else s.holdingRun = 0;
  s.evidenceAtLastStatement = s.evidence.length;
}

function applyOne(s, e) {
  switch (e.op) {
    case 'add': addMeter(s, flagKey(e.v), e.x); break;
    case 'flag': s.flags[flagKey(e.name)] = e.x ?? 1; break;
    case 'evidence': grantEvidence(s, e.id); break;
    case 'cast': s.cast[e.who] = e.to; break;
    case 'sim': s.sim[e.hook] = (s.sim[e.hook] ?? 0) + (e.x ?? 1); break;
    case 'integrity': applyIntegrity(s, e.sys, e.event, e.channel); break;
    case 'narrative': applyNarrative(s, e.k, e.x); break;
    case 'statement': doStatement(s, e.stance, e.conf); break;
    default: break;
  }
}

/** Apply a list of effect objects (helpers.fx output). Pure. */
export function applyEffects(state, effects) {
  const s = clone(state);
  for (const e of effects ?? []) applyOne(s, e);
  if (s.flags.auth_msgs) s.nar.authMsgs = true;
  return s;
}

/** Is a decision event eligible in this state (variant, mode, day window, not yet decided, required flags)? */
export function eventEligible(state, ev) {
  if (state.done[ev.id]) return false;
  if (!inVariants(ev.variants, state.variant)) return false;
  if (ev.mode !== 'both' && ev.mode !== state.mode) return false;
  const d = ev.trigger?.day;
  if (d && (state.day < d[0] || state.day > d[1])) return false;
  return (ev.trigger?.flags ?? []).every((f) => state.flags[f]);
}

/** Take a choice in a decision event. Records the response class for the act-end settlement. */
export function applyChoice(state, ev, choiceId) {
  const c = ev.choices.find((x) => x.id === choiceId);
  if (!c) throw new Error(`cyber: no choice ${choiceId} in ${ev.id}`);
  const s = applyEffects(state, c.effects);
  s.done[ev.id] = choiceId;
  if (c.tool) s.tools.push({ tool: c.tool, act: s.act, day: s.day, src: ev.id, settled: false });
  return s;
}

/** May this lever be pulled now? Returns { ok, reason? }. */
export function leverAvailable(state, leverId) {
  const lv = LEVER_BY_ID[leverId];
  if (!lv) return { ok: false, reason: 'unknown' };
  if ((state.cooldowns[leverId] ?? -1) > state.day) return { ok: false, reason: 'cooldown' };
  if (state.meters.staff < (lv.cost.staff ?? 0)) return { ok: false, reason: 'staff' };
  if (state.meters.funds < (lv.cost.funds ?? 0)) return { ok: false, reason: 'funds' };
  if (state.meters.pc < (lv.cost.pc ?? 0)) return { ok: false, reason: 'pc' };
  const need = COMMIT_UNLOCKS[leverId];
  if (need && !need.some(([axis, opt]) => state.board.commits[axis]?.option === opt)) return { ok: false, reason: 'commit' };
  return { ok: true };
}

/**
 * Pull a lever. `target` is a system id for verify levers (lever.channel decides how it is tested) or a claim
 * { real, salt } for case claims. Returns { state, result } where result describes a verification outcome, if any.
 */
export function useLever(state, leverId, target) {
  const lv = LEVER_BY_ID[leverId];
  const av = leverAvailable(state, leverId);
  if (!av.ok) return { state, result: { ok: false, reason: av.reason } };
  let s = clone(state);
  addMeter(s, 'hours', lv.cost.hours ?? 0); addMeter(s, 'staff', -(lv.cost.staff ?? 0));
  addMeter(s, 'funds', -(lv.cost.funds ?? 0)); addMeter(s, 'pc', -(lv.cost.pc ?? 0));
  s.cooldowns[leverId] = s.day + (lv.cooldown ?? 0);
  s.tools.push({ tool: lv.tool, act: s.act, day: s.day, src: leverId, settled: false });
  let result = { ok: true };
  if (lv.channel && typeof target === 'string' && s.integrity[target]) {
    const entry = s.integrity[target];
    const res = verifySystem({ truth: entry.truth, sysId: target, channelId: lv.channel, seed: s.seed, day: s.day, staffLeft: s.meters.staff });
    if (res.reading) s.integrity[target] = integrityTransition(entry, { event: 'verify', day: s.day, reading: res.reading }, target);
    result = { ok: true, kind: 'system', sys: target, result: res.result, reading: res.reading };
  } else if (lv.channel && target && typeof target === 'object') {
    const res = verifyClaim({ real: target.real, channelId: lv.channel, seed: s.seed, salt: `${target.salt ?? ''}|${s.day}`, staffLeft: s.meters.staff });
    result = { ok: true, kind: 'claim', result: res.result };
  }
  for (const e of lv.effects ?? []) applyOne(s, e);
  // evidence that only this lever can surface
  for (const ev of EVIDENCE) if (ev.src === `lever:${leverId}` && (!ev.act || ev.act <= actIndex(s.act))) grantEvidence(s, ev.id);
  if (s.flags.auth_msgs) s.nar.authMsgs = true;
  s = { ...s };
  return { state: s, result };
}

const actIndex = (actId) => ACTS.find((a) => a.id === actId)?.index ?? 0;

/**
 * Apply a finished Case File chapter. `effects` is the ending's effects[] ({ key, value }). Keys:
 *   cyb.<meter>  add        flag.<name>  set          ev.<id>  grant (no-op if absent in this truth)
 *   say.<stance> statement with confidence = value    stmt.ledger  the statement showed its provenance ledger
 *   nar.<k>      narrative input                      sys.<id>.<event>  integrity transition
 *   sim.<hook>   hook for the sim                     mandate  set
 */
export function applyChapterResult(state, chapterId, endingId, effects = []) {
  const s = clone(state);
  s.chapters[chapterId] = endingId;
  const ledger = effects.some((e) => e.key === 'stmt.ledger' && e.value);
  for (const { key, value } of effects) {
    if (key.startsWith('cyb.')) addMeter(s, key.slice(4), value);
    else if (key.startsWith('flag.')) s.flags[key.slice(5)] = value;
    else if (key.startsWith('ev.')) grantEvidence(s, key);
  }
  for (const { key, value } of effects) {
    if (key.startsWith('say.')) doStatement(s, key.slice(4), value, ledger ? { ledger: true } : {});
    else if (key.startsWith('nar.')) applyNarrative(s, key.slice(4), value);
    else if (key.startsWith('sys.')) { const [, sys, event] = key.split('.'); applyIntegrity(s, sys, event); }
    else if (key.startsWith('sim.')) s.sim[key.slice(4)] = (s.sim[key.slice(4)] ?? 0) + value;
    else if (key === 'mandate') s.mandate = value ? 1 : 0;
  }
  if (ledger) s.flags.two_columns = 1;
  if (s.flags.auth_msgs) s.nar.authMsgs = true;
  return s;
}

// ---- board actions ------------------------------------------------------------------------------------------------

export function setAllocation(state, axisId, alloc) {
  if (!validAllocation(axisId, alloc)) throw new Error(`cyber: invalid allocation on ${axisId}`);
  if (state.board.commits[axisId]) throw new Error(`cyber: ${axisId} is committed; revoke first`);
  const s = clone(state); s.board.alloc[axisId] = { ...alloc }; return s;
}

/** Commit publicly to one option. Needs at least commit.minChips on it. Unlocks the levers in COMMIT_UNLOCKS. */
export function commit(state, axisId, optionId) {
  if ((state.board.alloc[axisId]?.[optionId] ?? 0) < BOARD_RULES.commit.minChips) throw new Error('cyber: not enough chips to commit');
  const s = clone(state); s.board.commits[axisId] = { option: optionId, act: s.act, day: s.day, had: s.evidence.length }; return s;   // evidence is kept in the order it came: the first `had` were on the table
}

export function revoke(state, axisId) {
  if (!state.board.commits[axisId]) return state;
  const s = clone(state); delete s.board.commits[axisId]; s.board.revoked += 1;
  const c = BOARD_RULES.commit.revokeCost;
  addMeter(s, 'cred', c.cred); addMeter(s, 'pc', c.pc); addMeter(s, 'hours', c.hours);
  return s;
}

/** Worth of a response class in the active truth: 2 decisive · 1 helps · 0 theatre · −1 backfires. */
export const toolWorth = (variant, tool) => variant.tools?.[tool] ?? 0;
const TOOL_PAYOFF = { 2: { cred: 3, harm: -2 }, 1: { cred: 1, harm: 0 }, 0: { cred: 0, harm: 0 }, '-1': { cred: -4, harm: 3 } };
const TOOL_CAP = 12;

/**
 * Act checkpoint: snapshot the board (for the calibration timeline of the debrief), settle this act's response
 * classes against the hidden truth, charge the drift of not committing, and age stale "trusted" assessments.
 * Returns { state, report } where report lists what each response turned out to be worth, WITHOUT naming the truth.
 */
export function checkpoint(state, actId = state.act) {
  const s = clone(state); const v = variantOf(s);
  s.board.history.push({ act: actId, day: s.day, alloc: clone(s.board.alloc), commits: clone(s.board.commits) });
  const report = []; let cred = 0; let harm = 0;
  for (const t of s.tools) {
    if (t.settled || t.act !== actId) continue;
    const w = toolWorth(v, t.tool); const pay = TOOL_PAYOFF[w] ?? TOOL_PAYOFF[0];
    cred += pay.cred; harm += pay.harm; t.settled = true; t.worth = w;
    report.push({ tool: t.tool, src: t.src, worth: w });
  }
  addMeter(s, 'cred', clamp(cred, -TOOL_CAP, TOOL_CAP)); addMeter(s, 'harm', clamp(harm, -TOOL_CAP, TOOL_CAP));
  const drift = BOARD_RULES.drift[actId];
  if (drift && !s.board.commits.pathogen) for (const [m, x] of Object.entries(drift)) addMeter(s, m, x);
  for (const id of Object.keys(s.integrity)) s.integrity[id] = integrityTransition(s.integrity[id], { event: 'age', day: s.day }, id);
  if (s.meters.cred < 15) s.mandate = 0;
  return { state: s, report };
}

/** At the reveal: commitments are paid or charged according to the act in which they were made. */
export function settleCommits(state) {
  const s = clone(state); const v = variantOf(s); const R = BOARD_RULES.commit;
  let wrong = 0; const out = [];
  for (const [axis, c] of Object.entries(s.board.commits)) {
    const right = v.truth[axis] === c.option;
    addMeter(s, 'cred', right ? (R.credRight[c.act] ?? 5) : (R.credWrong[c.act] ?? -20));
    addMeter(s, 'trust', right ? R.trustRight : R.trustWrong);
    if (!right) wrong += 1;
    out.push({ axis, option: c.option, act: c.act, right });
  }
  s.wrongCommits = wrong; s.commitResults = out;
  return s;
}

// ---- statements ---------------------------------------------------------------------------------------------------

export function recordStatement(state, stance, conf = 0.5, extra = {}) {
  const s = clone(state); doStatement(s, stance, conf, extra); return s;
}

/** Summary of the statement ledger against the truth. */
export function statementSummary(state) {
  const real = isReal(variantOf(state));
  const scored = state.statements.filter((x) => x.stance !== 'silent').map((x) => ({ ...x, points: statementPoints(x, real) }));
  const mean = scored.length ? scored.reduce((a, x) => a + x.points, 0) / scored.length : 0;
  const confident = (st) => state.statements.some((x) => x.stance === st && x.conf >= 0.75);
  return {
    list: scored, points: Math.round(mean * 10) / 10, n: scored.length,
    denied: confident('deny') ? 1 : 0, confirmed: confident('confirm') ? 1 : 0,
    ledgers: state.statements.filter((x) => x.ledger).length,
  };
}

// ---- time ---------------------------------------------------------------------------------------------------------

/** Advance one day: hidden truths come due, the narrative epidemic takes a step, pressures decay. */
export function stepDay(state) {
  const s = clone(state); const v = variantOf(s); const params = narrativeParams(v);
  const stance = s.stanceDay === s.day ? s.stance : 'silent';
  s.narrative = narrativeStep(s.narrative, {
    cred: s.meters.cred, counter: s.nar.counter, stance, authMsgs: s.nar.authMsgs,
    siteFalseLive: s.nar.siteFalseLive, deepfakeLive: s.nar.deepfakeLive, spoofedAlert: s.nar.spoofedAlert,
    protect: s.nar.protect, poisonControl: s.nar.poison, officialConfirmed: s.confirmedEver, boost: (s.meters.panic / 100) * 0.5,
  }, params);
  if (stance === 'silent' && s.narrative.b > PRESS_RULES.silentAbove) addMeter(s, 'cred', -PRESS_RULES.silentCred);
  s.nar.counter = Math.round(s.nar.counter * 70) / 100; s.nar.spoofedAlert = false;
  s.meters.panic = Math.round(s.meters.panic * 0.7);
  addMeter(s, 'staff', 7);                                           // people sleep; capacity returns slowly
  s.day += 1;
  s.integrity = advanceIntegrity(s.integrity, v, s.day);
  s.act = actForDay(s.day).id;
  if (s.meters.cred < 15) s.mandate = 0;
  return s;
}

/** Composite fog for the HUD: what the commander has been told is unclear, and what the integrity map says is. */
export const fogView = (state) => Math.round((state.meters.fog + integrityFog(state.integrity).fog) / 2);
/** Total harm 0..100: event-driven harm plus what the narrative epidemic itself has cost. */
export const totalHarm = (state) => clamp(Math.round(state.meters.harm + (state.engine ? state.engine.harm : harmIndex(state.narrative))), 0, 100);

/**
 * The engine's narrative harm (view.info.harm / summary.info.harm) as the same 0..100 index the campaign uses.
 * Rates are per million people under the rumour: deaths from toxic self-treatment, assaults on the blamed,
 * stock-out pressure, health-worker attrition. Saturating, like harmIndex.
 */
export function engineHarmIndex(harm, popM) {
  if (!harm) return 0;
  const pm = Math.max(0.5, popM || 1);
  const raw = 90 * ((harm.deaths ?? 0) / pm) + 60 * ((harm.violence ?? 0) / pm) + 3 * ((harm.stockout ?? harm.stock ?? 0) / pm) + 400 * (harm.attrition ?? 0);
  return Math.round(clamp(100 * (1 - Math.exp(-raw / 90)), 0, 100));
}

// ---- endings ------------------------------------------------------------------------------------------------------

/** Flat context for ending and fate conditions. `deathsRatio` comes from the sim (deaths ÷ no-intervention deaths). */
export function buildEndingContext(state, { deathsRatio = 1 } = {}) {
  const v = variantOf(state); const sb = scoreBoard(state.board, v); const st = statementSummary(state);
  const blind = integrityFog(state.integrity).blindSpots.length;
  const ctx = {
    variant: v.id, mandate: state.mandate && state.meters.cred >= 15 ? 1 : 0,
    cred: state.meters.cred, trust: state.meters.trust, harm: totalHarm(state), peak: state.engine ? Math.round(state.engine.peak * 100) : Math.round(state.narrative.peakB * 100),
    proof: state.meters.proof, calibration: sb.calibration, wrongCommits: state.wrongCommits ?? 0, real: isReal(v), blind,
    'stmt.denied': st.denied, 'stmt.confirmed': st.confirmed, 'stmt.points': st.points, deathsRatio,
    'board.axesCorrect': sb.axesCorrect,
  };
  for (const a of HYPOTHESIS_AXES) ctx[`board.${a.id}.correct`] = sb.axes[a.id].correct;
  for (const [k, x] of Object.entries(state.flags)) ctx[`flag.${k}`] = x;
  return ctx;
}

/** First ending whose variants include the truth and whose conditions all hold. Accepts a state or a ready context. */
export function resolveEnding(stateOrCtx, opts) {
  const ctx = stateOrCtx.meters ? buildEndingContext(stateOrCtx, opts) : stateOrCtx;
  return ENDINGS.find((e) => inVariants(e.variants, ctx.variant) && condsMet(e.when, ctx)) ?? ENDINGS[ENDINGS.length - 1];
}
export const endingsInScope = (variantId) => ENDINGS.filter((e) => inVariants(e.variants, variantId));

/** Where each of the cast ends up. */
export function resolveFates(stateOrCtx, opts) {
  const ctx = stateOrCtx.meters ? buildEndingContext(stateOrCtx, opts) : stateOrCtx;
  return CAST.map((p) => { const f = (p.fates ?? []).find((x) => condsMet(x.when, ctx)); return { who: p.id, fate: f?.id ?? null, text: f?.text ?? null }; });
}

/** Tool ledger summary for the debrief: how many decisive, helpful, theatrical and backfiring responses were used. */
export function toolSummary(state) {
  const v = variantOf(state); const out = { decisive: 0, helps: 0, theatre: 0, backfired: 0, list: [] };
  for (const t of state.tools) {
    const w = toolWorth(v, t.tool);
    out[w >= 2 ? 'decisive' : w === 1 ? 'helps' : w === 0 ? 'theatre' : 'backfired'] += 1;
    out.list.push({ ...t, worth: w });
  }
  return out;
}

/**
 * The reveal. Settles commitments, the statement ledger (credibility moves by revealCredScale × mean points) and
 * unverified assumptions (assumePenalty per blind spot that was assumed), then resolves ending and fates.
 */
export function conclude(state, opts = {}) {
  let s = settleCommits(state); const v = variantOf(s);
  const st = statementSummary(s);
  addMeter(s, 'cred', Math.round(PRESS_RULES.revealCredScale * st.points));
  const fog = integrityFog(s.integrity);
  const assumedBlind = fog.blindSpots.filter((id) => s.integrity[id].assumed).length;
  addMeter(s, 'cred', -INTEGRITY_RULES.assumePenalty * assumedBlind);
  if (s.meters.cred < 15) s.mandate = 0;
  s = { ...s };
  const ctx = buildEndingContext(s, opts); const board = scoreBoard(s.board, v); const tools = toolSummary(s);
  const ending = resolveEnding(ctx);
  const score = Math.round(board.total + st.points * 2 + s.meters.cred * 0.5 + s.meters.trust * 0.3 - ctx.harm * 0.5 + 6 * tools.decisive - 6 * tools.backfired);
  return {
    state: s, ctx, ending, fates: resolveFates(ctx), board, statements: st, tools,
    integrity: { ...fog, assumedBlind, truth: Object.fromEntries(Object.entries(s.integrity).map(([k, e]) => [k, e.truth])) },
    narrative: narrativeView(s.narrative), reveal: v.reveal, variant: v, score,
    sting: STINGS.find((x) => condsMet(x.when, ctx)) ?? STINGS[STINGS.length - 1],
    clues: { held: s.evidence.filter((id) => EVIDENCE_BY_ID[id].roles[v.id] === 'clue').length, of: cluesFor(v.id).length,
      herringsHeld: s.evidence.filter((id) => EVIDENCE_BY_ID[id].roles[v.id] === 'herring').length },
  };
}

// --------------------------------------------------------------------------------------- converters to the sim DSL

/** Campaign meters that have an engine global: [global, scale]. The rest are custom engine meters (config.meters). */
const SIM_GLOBAL = { cred: ['credibility', 0.01], trust: ['trust', 0.01], pc: ['pc', 1], funds: ['funds', 1], panic: ['infodemic', 0.01] };
/** Campaign meters declared to the engine through config.meters (0..100 gauges). `hours` is bookkeeping: a flag. */
export const ENGINE_METERS = ['fog', 'staff', 'morale', 'proof', 'harm'];
const simId = (id) => id.replace(/[^a-z0-9_.-]/gi, '-');
const r3 = (x) => Math.round(x * 1000) / 1000;

/**
 * Pack effects (helpers.fx objects) → engine effect ops (SIM_API §8, §14.4, §14.10). The engine applies its side of
 * a choice, the runner applies the campaign side from the ORIGINAL effects; nothing is applied twice.
 *   meters      cred/trust/pc/funds/panic → engine globals; fog/staff/morale/proof/harm → `meter`; hours → flag
 *   flags       cyb.<name>; `lockdown` also pins stay-at-home (sim hook), so a needless lockdown costs what it costs
 *   evidence    flag cyb.<evidence id> (the Evidence Board's cards live in the campaign state)
 *   integrity   the engine's own feed events (verify takes 3 days there and purges fabricated records)
 *   narrative   counter / prebunk / takedown in engine steps; protect → blame off; site/deepfake/spoof cleared → calm
 *   statement   the engine's statement (moves belief and credibility at once; scored in summary.info)
 *   sim hooks   targeted → trace + ascertainment; delay → ascertainment lost; ascertain → as is
 */
export function fxToSim(effects) {
  const out = [];
  for (const e of effects ?? []) {
    if (e.op === 'add') {
      const m = flagKey(e.v); const g = SIM_GLOBAL[m];
      if (g) out.push({ op: 'add', v: g[0], x: r3(e.x * g[1]) });
      else if (ENGINE_METERS.includes(m)) out.push({ op: 'meter', id: m, x: m === 'proof' ? e.x * 25 : e.x });
      else out.push({ op: 'flag', name: `cyb.m.${m}`, x: e.x, add: true });
    } else if (e.op === 'flag') {
      const k = flagKey(e.name);
      out.push({ op: 'flag', name: `cyb.${k}`, x: e.x ?? 1 });
      if (k === 'lockdown' && (e.x ?? 1) > 0) out.push({ op: 'sim', hook: 'lockdown', x: 2 });
      if (k === 'schools_closed' && (e.x ?? 1) > 0) out.push({ op: 'sim', hook: 'theatre', x: 1 });
    } else if (e.op === 'evidence') out.push({ op: 'flag', name: `cyb.${e.id}`, x: 1 });
    else if (e.op === 'cast') out.push({ op: 'cast', who: e.who, to: e.to });
    else if (e.op === 'sim') {
      if (e.hook === 'targeted') out.push({ op: 'sim', hook: 'trace', x: e.x }, { op: 'sim', hook: 'ascertain', x: r3(0.1 * e.x) });
      else if (e.hook === 'delay') out.push({ op: 'sim', hook: 'ascertain', x: r3(-0.05 * e.x) });
      else if (e.hook === 'ascertain') out.push({ op: 'sim', hook: 'ascertain', x: e.x });
      else out.push({ op: 'flag', name: `cyb.sim.${e.hook}`, x: e.x, add: true });
    } else if (e.op === 'integrity') out.push({ op: 'integrity', sys: e.sys, event: e.event });
    else if (e.op === 'narrative') {
      const x = e.x ?? 0;
      if (e.k === 'counter') out.push({ op: 'narrative', k: 'counter', x: r3(x / 0.15), scope: 'all' });
      else if (e.k === 'prebunk') out.push({ op: 'narrative', k: 'prebunk', x: r3(x / 0.15), scope: 'all' });
      else if (e.k === 'takedown') out.push({ op: 'narrative', k: 'takedown', x: r3(x / 0.2), scope: 'all' });
      else if (e.k === 'protect') out.push(x >= 0.5 ? { op: 'narrative', k: 'blame', x: 0, scope: 'all' } : { op: 'narrative', k: 'calm', x: 0.5, scope: 'all' });
      else if (e.k === 'poison') out.push({ op: 'narrative', k: 'counter', x: r3(x / 0.3), scope: 'all' });
      else if (e.k === 'site' && x <= 0) out.push({ op: 'integrity', sys: 'web', event: 'contain' }, { op: 'narrative', k: 'calm', x: 1, scope: 'all' });
      else if ((e.k === 'deepfake' || e.k === 'spoof') && x <= 0) out.push({ op: 'narrative', k: 'calm', x: 1, scope: 'all' });
      else if ((e.k === 'deepfake' || e.k === 'spoof' || e.k === 'site') && x > 0) out.push({ op: 'narrative', k: 'seed', x: 2, scope: 'all' });
      else out.push({ op: 'flag', name: `cyb.nar.${e.k}`, x, add: true });
    } else if (e.op === 'statement') out.push({ op: 'statement', stance: e.stance, conf: e.conf ?? 0.5 });
  }
  return out;
}

/**
 * Decision event → engine EventDef (declarative JSON; text as i18n keys under cyber.ev.<id>.*, see CYBER_TEXT).
 * weight 0: the runner fires these with triggerEvent, so no minDay / maxDay is set (the engine would drop a queued
 * event that lands a day after its window). onTime: the breather after a screen (sim.pace.hold) never moves it.
 */
export function toSimEventDef(ev) {
  const key = `cyber.ev.${ev.id}`;
  return {
    id: simId(ev.id), titleKey: `${key}.title`, bodyKey: `${key}.body`, weight: 0, major: true, onTime: true, category: 'cyber', speaker: ev.speaker,
    ...(ev.mode && ev.mode !== 'both' ? { modes: [ev.mode] } : {}),
    effects: [],
    choices: ev.choices.map((c) => ({
      id: c.id, labelKey: `${key}.c.${c.id}.label`, hintKey: `${key}.c.${c.id}.hint`, effects: fxToSim(c.effects),
    })),
  };
}

/** Flat { key: string } table of every event string in one language, for the i18n layer. */
export function eventStrings(events, lang) {
  const out = {};
  for (const ev of events) {
    const key = `cyber.ev.${ev.id}`;
    out[`${key}.title`] = ev.title[lang]; out[`${key}.body`] = ev.body[lang];
    for (const c of ev.choices) { out[`${key}.c.${c.id}.label`] = c.label[lang]; out[`${key}.c.${c.id}.hint`] = c.hint[lang]; }
  }
  return out;
}

/** What a lever also does in the engine, beyond its authored effects (response classes with a physical meaning). */
const LEVER_ENGINE = {
  'lv.npi': [{ op: 'sim', hook: 'lockdown', x: 1 }],                      // + the lockdown flag's own two steps
  'lv.confirm': [{ op: 'sim', hook: 'alert', x: 1 }],
  'lv.field': [{ op: 'sim', hook: 'trace', x: 1 }, { op: 'sim', hook: 'ascertain', x: 0.05 }],
  'lv.sentinel': [{ op: 'sim', hook: 'ascertain', x: 0.08 }],
  'lv.coc-retest': [{ op: 'sim', hook: 'ascertain', x: 0.03 }],
  'lv.diversion': [{ op: 'sim', hook: 'care', x: 0.5 }],
  'lv.hotline': [{ op: 'integrity', sys: 'hotline', event: 'restore' }],
  'lv.pause-alerts': [{ op: 'sim', hook: 'ascertain', x: -0.05 }],
  'lv.prebunk': [],
};

/**
 * Lever → engine ActionDef (sim.validateActionDef). Costs are written as effects; hours and staff are campaign
 * currencies the runner keeps. Commitment gating stays with the runner (COMMIT_UNLOCKS has alternatives the engine's
 * single `unlock` cannot express), so the controller must offer levers through runner.useLever, not listActions.
 */
export function toSimActionDef(lever) {
  const effects = [...fxToSim(lever.effects), ...(LEVER_ENGINE[lever.id] ?? [])];
  effects.push({ op: 'flag', name: `cyb.lever.${lever.id.replace(/^lv\./, '')}`, x: 1, add: true });
  if (lever.cost.hours) effects.push({ op: 'flag', name: 'cyb.m.hours', x: lever.cost.hours, add: true });
  if (lever.cost.staff) effects.push({ op: 'meter', id: 'staff', x: -lever.cost.staff });
  // the campaign keeps the books (runner.useLever refuses what cannot be afforded); the engine is charged, never asked
  if (lever.cost.funds) effects.push({ op: 'add', v: 'funds', x: -lever.cost.funds });
  if (lever.cost.pc) effects.push({ op: 'add', v: 'pc', x: -lever.cost.pc });
  return {
    id: simId(`cyber.${lever.id}`), cat: `cyber-${lever.cat}`, nameKey: `cyber.${lever.id}.name`, descKey: `cyber.${lever.id}.desc`,
    cost: { funds: 0, pc: 0 }, target: 'none',
    effects, tool: lever.tool, tags: ['cyber', lever.cat, ...(lever.channel ? [`channel:${lever.channel}`] : [])],
  };
}

/** Campaign meters as engine meter definitions (sim.validateMeters). */
export function simMeters() {
  const M = (id, init, good, zh, en, ja) => ({ id, init, good, name: { zh, en, ja }, nameKey: `cyber.meter.${id}` });
  return [
    M('fog', INITIAL_METERS.fog, 'low', '資訊迷霧', 'Information fog', '情報の霧'),
    M('staff', INITIAL_METERS.staff, 'high', '查證人力', 'Verification capacity', '確認要員'),
    M('morale', INITIAL_METERS.morale, 'high', '團隊士氣', 'Team morale', 'チームの士気'),
    M('proof', 0, 'high', '獨立證明', 'Independent proofs', '独立した証明'),
    M('harm', INITIAL_METERS.harm, 'low', '實際傷害', 'Real harm', '実害'),
  ];
}

/**
 * What the game layer hands to createSim for this truth and mode (additive config; see CYBER_BIBLE §9).
 * `scenario: 'null'` means NO pathogen is seeded: the sim must run with zero true infections while the HUD still
 * shows whatever the (possibly poisoned) reporting layer claims.
 */
export function simConfigFor(variant, mode = 'global') {
  const v = typeof variant === 'string' ? VARIANT_BY_ID[variant] : variant;
  return {
    mode, flagPrefix: 'cyb.', meters: simMeters(),
    scenario: v.sim.scenario, over: v.sim.over ?? null, process: v.sim.process ?? null,
    phantomReports: v.sim.phantomReports ?? null, late: v.sim.late ?? null,
    extraActions: LEVERS.map(toSimActionDef),
    integrity: Object.fromEntries(Object.entries(v.integrity ?? {}).map(([k, [state, from]]) => [k, { state, from }])),
    narrative: narrativeParams(v),
    board: { axes: HYPOTHESIS_AXES.map((a) => ({ id: a.id, options: a.options.map((o) => o.id) })), chips: BOARD_RULES.chips },
  };
}

export { TRUTH_VARIANTS, VARIANT_BY_ID, SYSTEM_BY_ID, CHANNEL_BY_ID };
