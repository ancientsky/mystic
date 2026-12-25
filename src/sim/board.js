// Evidence Board (since round 2): competing hypotheses on several axes, evidence with likelihood weights (some of it
// misleading under the hidden truth), confidence chips, commitments that unlock targeted actions, and calibration scoring
// with a proper (Brier) scoring rule. The truth lives in state.path.truth and is never exposed through getView.
import { rnd } from './rng.js';
import { clamp, clamp01, emit, logT } from './util.js';
import { HOOKS } from './events.js';
import { contentOf } from './registry.js';
import { sxOf } from './xmods.js';

const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const ID = /^[a-z0-9][a-z0-9_.:-]{0,63}$/i;
const idOk = (s) => typeof s === 'string' && ID.test(s) && !BAD.has(s);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const R = (k) => 'sim.reason.' + k;

/** What a tool class does in the model. The sign and size come from the scenario's `tools` table (−2…+2 under the truth). */
export const TOOL_MECHANISMS = {
  animal_source: 'source', env_control: 'source', product_recall: 'source', cull_nocomp: 'source', pep_antibiotic: 'care',
  ipc: 'ipc', contact_tracing: 'trace', ext_tracing: 'trace', quarantine: 'trace', masks: 'p2p', lockdown: 'lockdown', port_closure: 'port',
  wastewater: 'asc', serosurvey: 'asc', split_casedef: 'casedef', risk_comms: 'comms', antifungal: 'care', antiviral_rd: 'care', steroids: 'care',
  vaccine_rd: 'none', attribution_public: 'politics',
};
export const BOARD_DEFAULT_RULES = { chips: 10, minChips: 6, calibrationScale: 25, actDays: [0, 21, 50, 90, 140], actFlag: null,
  credRight: [0.14, 0.12, 0.09, 0.06, 0.03], credWrong: [-0.08, -0.12, -0.16, -0.2, -0.24], revoke: { cred: -0.06, pc: 4, days: 5 }, drift: [0, -0.02, -0.05, -0.08, -0.1], discover: [3, 6] };
const GRADE_W = { A: 1, B: 0.8, C: 0.6, D: 0.35, E: 0.2 };
const SURV_SRC = { syndromic: 'sentinel', indicator: 'labnet', environment: 'wastewater', wastewater: 'wastewater', ebs: 'ebs', genomic: 'genomics', border: 'border' };

/**
 * Validate config.board. Shape:
 *   { axes: [{ id, options: [id | {id}] }], rules?: {...BOARD_DEFAULT_RULES overrides, or the BOARD_RULES shape of a content pack},
 *     evidence?: [{ id, supports: {axis: {option: weight}}, grade?, src?, act?, surface?, roles?: {role: 'clue'|'herring'} }],
 *     targeted?: [{ id, axis, option, tool, cost?: {funds, pc}, cooldown? }], role?: string, toolMap?: {toolClass: mechanism} }
 * Returns { ok, errors, board: {axes, rules, role, toolMap}, evidence, targeted }.
 */
export function validateBoardDef(def) {
  const e = [];
  if (!isObj(def)) return { ok: false, errors: ['board must be an object'] };
  if (!Array.isArray(def.axes) || !def.axes.length || def.axes.length > 12) return { ok: false, errors: ['board.axes must be a non-empty array (max 12)'] };
  const axes = [];
  def.axes.forEach((a, i) => {
    if (!isObj(a) || !idOk(a.id) || !Array.isArray(a.options) || a.options.length < 2 || a.options.length > 16) { e.push(`axes[${i}] must be {id, options[2..16]}`); return; }
    const opts = a.options.map((o) => (typeof o === 'string' ? o : o && o.id));
    if (!opts.every(idOk) || new Set(opts).size !== opts.length) { e.push(`axes[${i}].options need unique ids`); return; }
    axes.push({ id: a.id, options: opts });
  });
  const axisOf = (id) => axes.find((a) => a.id === id);
  const r = { ...BOARD_DEFAULT_RULES, credRight: BOARD_DEFAULT_RULES.credRight.slice(), credWrong: BOARD_DEFAULT_RULES.credWrong.slice(), drift: BOARD_DEFAULT_RULES.drift.slice(), actDays: BOARD_DEFAULT_RULES.actDays.slice(),
    revoke: { ...BOARD_DEFAULT_RULES.revoke }, discover: BOARD_DEFAULT_RULES.discover.slice() };
  const src = def.rules;
  if (src !== undefined) {
    if (!isObj(src)) e.push('rules must be an object');
    else {
      const pct = (x) => (Math.abs(x) > 1 ? x / 100 : x);                    // content packs write credibility in points (0–100)
      const byAct = (o, into) => { if (Array.isArray(o)) o.slice(0, 5).forEach((x, i) => { if (isNum(x)) into[i] = pct(x); }); else if (isObj(o)) for (let i = 0; i < 5; i++) { const v = o['act' + (i + 1)]; if (isNum(v)) into[i] = pct(v); else if (isObj(v) && isNum(v.cred)) into[i] = pct(v.cred); } };
      if (isNum(src.chips) && src.chips >= 2 && src.chips <= 100) r.chips = Math.round(src.chips);
      if (isNum(src.calibrationScale) && src.calibrationScale > 0 && src.calibrationScale <= 1000) r.calibrationScale = src.calibrationScale;
      const c = isObj(src.commit) ? src.commit : src;
      if (isNum(c.minChips) && c.minChips >= 1 && c.minChips <= r.chips) r.minChips = Math.round(c.minChips);
      byAct(c.credRight, r.credRight); byAct(c.credWrong, r.credWrong); byAct(src.drift, r.drift);
      const rv = c.revokeCost || src.revoke;
      if (isObj(rv)) { if (isNum(rv.cred)) r.revoke.cred = -Math.abs(pct(rv.cred)); if (isNum(rv.pc)) r.revoke.pc = Math.abs(rv.pc); if (isNum(rv.days)) r.revoke.days = clamp(Math.round(rv.days), 0, 365); }
      if (src.actDays !== undefined) { if (!Array.isArray(src.actDays) || src.actDays.length < 1 || src.actDays.length > 12 || !src.actDays.every((x, i, a) => Number.isInteger(x) && (i === 0 || x > a[i - 1]))) e.push('rules.actDays must be ascending integer days'); else r.actDays = src.actDays.slice(); }
      if (src.actFlag !== undefined) { if (typeof src.actFlag !== 'string' || BAD.has(src.actFlag) || src.actFlag.length > 80) e.push('rules.actFlag must be a flag name'); else r.actFlag = src.actFlag; }
      if (Array.isArray(src.discover) && src.discover.length === 2 && src.discover.every((x) => Number.isInteger(x) && x >= 1 && x <= 120) && src.discover[1] >= src.discover[0]) r.discover = src.discover.slice();
    }
  }
  const evidence = [], targeted = [], seen = new Set();
  if (def.evidence !== undefined) {
    if (!Array.isArray(def.evidence) || def.evidence.length > 2000) e.push('evidence must be an array (max 2000)');
    else def.evidence.forEach((x, i) => {
      const w = `evidence[${i}]`;
      if (!isObj(x) || !idOk(x.id) || seen.has(x.id)) { e.push(`${w}: unique id required`); return; }
      seen.add(x.id);
      if (!isObj(x.supports)) { e.push(`${w}.supports must be {axis: {option: weight}}`); return; }
      const sup = {};
      for (const ax of Object.keys(x.supports)) {
        const A = axisOf(ax);
        if (!A || !isObj(x.supports[ax])) { e.push(`${w}.supports: unknown axis "${ax}"`); continue; }
        sup[ax] = {};
        for (const o of Object.keys(x.supports[ax])) { if (!A.options.includes(o) || !isNum(x.supports[ax][o]) || Math.abs(x.supports[ax][o]) > 5) e.push(`${w}.supports.${ax}: bad option "${o}"`); else sup[ax][o] = x.supports[ax][o]; }
      }
      if (x.grade !== undefined && !(typeof x.grade === 'string' && /^[A-E][1-5]?$/.test(x.grade))) e.push(`${w}.grade must look like "B2"`);
      if (x.src !== undefined && (typeof x.src !== 'string' || x.src.length > 80)) e.push(`${w}.src must be a string`);
      if (x.act !== undefined && !(Number.isInteger(x.act) && x.act >= 1 && x.act <= 12)) e.push(`${w}.act must be 1..12`);
      if (x.roles !== undefined && (!isObj(x.roles) || Object.keys(x.roles).some((k) => BAD.has(k) || typeof x.roles[k] !== 'string'))) e.push(`${w}.roles must be {role: string}`);
      evidence.push({ id: x.id, supports: sup, grade: x.grade || 'C3', src: x.src || 'field', act: x.act || 1, surface: x.surface !== false, roles: x.roles ? { ...x.roles } : null });
    });
  }
  if (def.targeted !== undefined) {
    if (!Array.isArray(def.targeted) || def.targeted.length > 200) e.push('targeted must be an array (max 200)');
    else def.targeted.forEach((x, i) => {
      const w = `targeted[${i}]`, A = isObj(x) ? axisOf(x.axis) : null;
      if (!isObj(x) || !idOk(x.id) || seen.has(x.id)) { e.push(`${w}: unique id required`); return; }
      seen.add(x.id);
      if (!A || !A.options.includes(x.option)) e.push(`${w}: axis/option unknown`);
      if (!idOk(x.tool)) e.push(`${w}.tool must be a tool class id`);
      const c = x.cost || {};
      if (!isObj(c) || [c.funds, c.pc, c.teams, c.lab].some((v) => v !== undefined && !(isNum(v) && v >= 0 && v <= 1e6))) e.push(`${w}.cost invalid`);
      targeted.push({ id: x.id, axis: x.axis, option: x.option, tool: x.tool, cost: { funds: c.funds || 0, pc: c.pc || 0, teams: c.teams || 0 }, cooldown: isNum(x.cooldown) ? clamp(Math.round(x.cooldown), 0, 3650) : 30 });
    });
  }
  let toolMap = null;
  if (def.toolMap !== undefined) {
    const mech = new Set(Object.values(TOOL_MECHANISMS));
    if (!isObj(def.toolMap) || Object.keys(def.toolMap).some((k) => !idOk(k) || !mech.has(def.toolMap[k]))) e.push('toolMap must be {toolClass: mechanism}'); else toolMap = { ...def.toolMap };
  }
  if (def.role !== undefined && !idOk(def.role)) e.push('role must be an id');
  if (def.deferVerdicts !== undefined && typeof def.deferVerdicts !== 'boolean') e.push('deferVerdicts must be boolean');
  if (def.deferVerdicts) r.defer = 1;
  if (e.length) return { ok: false, errors: e };
  return { ok: true, errors: e, board: { axes, rules: r, role: def.role || null, toolMap }, evidence, targeted };
}

export function createBoard(def) {
  const chips = {}; for (const a of def.axes) chips[a.id] = {};
  return { axes: def.axes, rules: def.rules, role: def.role, toolMap: def.toolMap, chips, committed: {}, lock: {}, ev: {}, order: [], used: {}, tools: {}, act: 1, nextFind: 2, checks: [], verdicts: 0, wrong: 0, right: 0, revoked: 0, points: 0 };
}

const truthOf = (state) => state.path.truth || {};
const actOf = (state) => {
  const b = state.board, r = b.rules;
  if (r.actFlag && state.flags[r.actFlag] > 0) return Math.round(state.flags[r.actFlag]);
  let a = 0; for (const d of r.actDays) if (state.day >= d) a++;
  return Math.max(1, a);
};
function exists(state, item) { const b = state.board; return !item.roles || !b.role || has(item.roles, b.role); }

/** Chips → probability vector over the options of an axis (unplaced chips are spread evenly). */
function probs(b, axis) {
  const A = b.axes.find((a) => a.id === axis), ch = b.chips[axis] || {}, n = A.options.length;
  let placed = 0; for (const o of A.options) placed += ch[o] || 0;
  const rest = Math.max(0, b.rules.chips - placed) / n;
  return A.options.map((o) => ((ch[o] || 0) + rest) / b.rules.chips);
}
/** Multi-class Brier score (0 = perfect, 2 = certain and wrong). */
function brier(b, axis, truth) {
  const A = b.axes.find((a) => a.id === axis), p = probs(b, axis);
  let s = 0; for (let i = 0; i < p.length; i++) { const o = A.options[i] === truth ? 1 : 0; s += (p[i] - o) * (p[i] - o); }
  return s;
}

/** The analyst's naive reading of the evidence found so far (it weighs misleading items like any other). */
function suggested(state) {
  const b = state.board, items = contentOf(state).evidence, out = {};
  for (const A of b.axes) {
    const score = A.options.map(() => 0);
    for (const it of items) {
      if (b.ev[it.id] === undefined || !it.supports[A.id]) continue;
      const g = GRADE_W[it.grade[0]] ?? 0.5;
      A.options.forEach((o, i) => { score[i] += (it.supports[A.id][o] || 0) * g * 0.6; });
    }
    const mx = Math.max(...score); let z = 0; const ex = score.map((s) => { const v = Math.exp(s - mx); z += v; return v; });
    out[A.id] = Object.fromEntries(A.options.map((o, i) => [o, Math.round(ex[i] / z * 100) / 100]));
  }
  return out;
}

function discover(state, world, id, via) {
  const b = state.board, it = contentOf(state).evidence.find((x) => x.id === id);
  if (!it || b.ev[id] !== undefined || !exists(state, it)) return false;
  b.ev[id] = state.day; b.order.push(id);
  emit(state, { type: 'evidence', key: 'sim.board.news.evidence', evidence: id, grade: it.grade, src: it.src, via, sev: 'info' });
  return true;
}
HOOKS.evidence = (state, world, id, via) => discover(state, world, id, via);

function srcReady(state, src) {
  const [kind, arg] = src.split(':');
  switch (kind) {
    case 'surv': return (state.surv[SURV_SRC[arg] || arg] || 0) >= 1;
    case 'field': return state.teams.some((t) => t.st === 'active' && t.task === 'investigate');
    case 'lab': return state.surv.labnet >= 1 || state.know.idProg > 0.3 || !!state.know.identified;
    case 'seq': return state.know.seq >= 0 || state.surv.genomics >= 1;
    case 'vet': return state.tech['oh.source'] !== undefined || (state.board.tools.animal_source || 0) > 0 || state.teams.some((t) => t.st === 'active' && t.task === 'investigate');
    case 'model': return state.know.r0 > 0.4 || state.day > 30;
    case 'media': return true;
    default: return false;                        // chapter:, informant:, event: — granted explicitly ({op:'evidence'})
  }
}

/** Apply a tool class once. Its effect depends on the hidden truth: useful, useless (cost only) or backfiring. */
export function applyTool(state, world, tool, x = 1) {
  const b = state.board, sc = state.path, v = clamp((sc.tools && has(sc.tools, tool) ? sc.tools[tool] : 0) * x, -3, 3), sx = sxOf(state), m = state.main;
  const mech = (b && b.toolMap && b.toolMap[tool]) || TOOL_MECHANISMS[tool] || 'none';
  const nodes = state.nat ? HOOKS.homeList(state, world) : [m.origin];
  if (b) b.tools[tool] = (b.tools[tool] || 0) + 1;
  switch (mech) {
    case 'source': sx.proc = clamp(sx.proc * (v > 0 ? Math.pow(0.62, v) : v < 0 ? 1 + 0.3 * -v : 1), 0.02, 4); if (v >= 2 && sc.spill > 0) m.srcCtl = 1; if (v < 0) for (const i of nodes) m.tru[i] = clamp(m.tru[i] - 0.02 * -v, 0.05, 0.95); break;
    case 'ipc': sx.ipc = clamp(sx.ipc + 0.12 * v, -0.4, 0.6); break;
    case 'trace': sx.trace = clamp(sx.trace + 0.15 * v, -0.5, 0.8); if (v <= 0) for (const i of nodes) { m.tru[i] = clamp(m.tru[i] - 0.012 * (1 - v), 0.05, 0.95); m.fat[i] = clamp01(m.fat[i] + 0.01); } break;
    case 'p2p': if (v > 0) sx.red = clamp(sx.red * (1 - 0.07 * v), 0.4, 1.5); else for (const i of nodes) m.fat[i] = clamp01(m.fat[i] + 0.02); break;
    case 'lockdown': if (v > 0) sx.red = clamp(sx.red * (1 - 0.12 * v), 0.4, 1.5);
      for (const i of nodes) { m.eco[i] = clamp(m.eco[i] - 0.04, 0.2, 1); m.fat[i] = clamp01(m.fat[i] + 0.05); if (v <= 0) m.tru[i] = clamp(m.tru[i] - 0.03 * (1 - v), 0.05, 0.95); } break;
    case 'port': if (v > 0) sx.air = clamp(sx.air * (1 - 0.2 * v), 0.1, 1); for (const i of nodes) m.eco[i] = clamp(m.eco[i] - 0.03, 0.2, 1); if (v < 0) state.meters.sol = clamp01(state.meters.sol - 0.04 * -v); break;
    case 'asc': sx.asc = clamp(sx.asc + 0.06 * v, -0.4, 0.5); break;
    case 'casedef': sx.mimic = clamp(sx.mimic * (v > 0 ? Math.pow(0.5, v) : 1), 0.02, 3); sx.asc = clamp(sx.asc + 0.02 * v, -0.4, 0.5); break;
    case 'comms': for (const i of nodes) { m.info[i] = clamp(m.info[i] - 0.03 * v, 0.01, 0.98); m.tru[i] = clamp(m.tru[i] + 0.01 * v, 0.05, 0.95); } if (v > 0) sx.mimic = clamp(sx.mimic * 0.85, 0.02, 3); break;
    case 'care': sx.ifr = clamp(sx.ifr * (1 - 0.14 * v), 0.3, 2); break;
    case 'politics': state.meters.cred = clamp01(state.meters.cred + 0.02 * v); state.meters.sol = clamp01(state.meters.sol + 0.04 * v); break;
    default: break;
  }
  const outcome = v > 0 ? 'worked' : v < 0 ? 'backfired' : 'wasted';
  state.stats['tools_' + outcome] = (state.stats['tools_' + outcome] || 0) + 1;
  return { tool, mechanism: mech, outcome: null };          // the outcome is not reported back: the player reads it off the curve
}
HOOKS.tool = (state, world, tool, x) => applyTool(state, world, tool, x);

/** Checkpoint at the end of an act: calibration snapshot, verdicts on commitments, drift for having committed to nothing. */
function checkpoint(state, world, act, final) {
  const b = state.board, r = b.rules, truth = truthOf(state), idx = Math.min(4, act - 1);
  const snap = { act, day: state.day, brier: {}, points: 0 };
  let n = 0, sum = 0;
  for (const A of b.axes) { if (!has(truth, A.id)) continue; const s = brier(b, A.id, truth[A.id]); snap.brier[A.id] = Math.round(s * 1000) / 1000; sum += s; n++; }
  snap.points = n ? Math.round(r.calibrationScale * (1 - sum / n) * 10) / 10 : 0;
  if (!final) { b.points += snap.points; b.checks.push(snap); }
  let any = false;
  for (const A of b.axes) {
    const c = b.committed[A.id]; if (!c) continue; any = true;
    if (r.defer && !final) continue;                       // verdicts wait for the reveal
    if (c.verdict || !has(truth, A.id)) continue;
    const ok = truth[A.id] === c.opt;
    c.verdict = ok ? 'right' : 'wrong'; c.judged = state.day; b.verdicts++;
    const d = ok ? r.credRight[Math.min(4, c.act - 1)] : r.credWrong[idx];
    state.meters.cred = clamp01(state.meters.cred + d);
    if (ok) { b.right++; state.meters.conf = clamp01(state.meters.conf + 0.03); } else { b.wrong++; state.meters.conf = clamp01(state.meters.conf - 0.05); }
    emit(state, { type: 'board', key: ok ? 'sim.board.news.vindicated' : 'sim.board.news.refuted', axis: A.id, option: c.opt, verdict: c.verdict, sev: ok ? 'good' : 'critical', cine: ok ? undefined : 'refuted' });
    logT(state, 'verdict', { axis: A.id, ok: ok ? 1 : 0 });
  }
  if (final) return;
  if (!any && r.drift[idx]) { state.meters.cred = clamp01(state.meters.cred + r.drift[idx]); emit(state, { type: 'board', key: 'sim.board.news.drift', act, sev: 'warn' }); }
  emit(state, { type: 'board', key: 'sim.board.news.checkpoint', params: { act }, act, sev: 'info' });
}

export function stepBoard(state, world) {
  const b = state.board; if (!b) return;
  const act = actOf(state);
  while (b.act < act) { checkpoint(state, world, b.act); b.act++; }
  if (state.day < b.nextFind || state.detect.detectDay < 0) return;
  const r = b.rules; b.nextFind = state.day + r.discover[0] + Math.floor(rnd(state.rng) * (r.discover[1] - r.discover[0] + 1));
  const pool = contentOf(state).evidence.filter((it) => b.ev[it.id] === undefined && it.surface && it.act <= b.act && exists(state, it) && srcReady(state, it.src));
  if (pool.length) discover(state, world, pool[Math.floor(rnd(state.rng) * pool.length)].id, 'auto');
}

/**
 * The reveal: judge every standing commitment now (since round 3). Called at the end of a game whose board has
 * `deferVerdicts`, or by the controller through `revealBoard`. Idempotent. Returns the number of verdicts given.
 */
export function revealBoard(state, world) {
  const b = state.board; if (!b || state.ended && b.revealed) return 0;
  const before = b.verdicts;
  checkpoint(state, world, b.act, true);
  b.revealed = 1;
  return b.verdicts - before;
}

/** Final calibration (called by summarize; never part of the view). */
export function boardSummary(state) {
  const b = state.board; if (!b) return null;
  const truth = truthOf(state), final = {}; let n = 0, sum = 0;
  for (const A of b.axes) { if (!has(truth, A.id)) continue; const s = brier(b, A.id, truth[A.id]); final[A.id] = { truth: truth[A.id], brier: Math.round(s * 1000) / 1000, probs: Object.fromEntries(A.options.map((o, i) => [o, Math.round(probs(b, A.id)[i] * 100) / 100])),
    committed: b.committed[A.id]?.opt || null, verdict: b.committed[A.id] ? (b.committed[A.id].opt === truth[A.id] ? 'right' : 'wrong') : null }; sum += s; n++; }
  const finalPts = n ? b.rules.calibrationScale * (1 - sum / n) : 0;
  const maxPts = b.rules.calibrationScale * (b.checks.length + 1);
  const items = contentOf(state).evidence; let clues = 0, herrings = 0;
  for (const it of items) if (b.ev[it.id] !== undefined && it.roles && b.role) { if (it.roles[b.role] === 'herring') herrings++; else if (has(it.roles, b.role)) clues++; }
  return { axes: final, checkpoints: b.checks.slice(), points: Math.round((b.points + finalPts) * 10) / 10, maxPoints: maxPts, calibration: Math.round(clamp((b.points + finalPts) / maxPts, -1, 1) * 100),
    meanBrier: n ? Math.round(sum / n * 1000) / 1000 : null, right: b.right, wrong: b.wrong, revoked: b.revoked, evidenceFound: b.order.length, clues, herrings,
    toolsWorked: state.stats.tools_worked || 0, toolsWasted: state.stats.tools_wasted || 0, toolsBackfired: state.stats.tools_backfired || 0 };
}

// ------------------------------------------------------------------------------------------------ actions
export const BOARD_ACTIONS = [
  { id: 'board.setConfidence', cat: 'board', params: [{ name: 'axis', type: 'axis' }, { name: 'chips', type: 'chips' }] },
  { id: 'board.commit', cat: 'board', params: [{ name: 'axis', type: 'axis' }, { name: 'option', type: 'option' }] },
  { id: 'board.revoke', cat: 'board', params: [{ name: 'axis', type: 'axis' }] },
  { id: 'board.act', cat: 'board', params: [{ name: 'id', type: 'targeted' }] },
];
const axisOf = (b, id) => (typeof id === 'string' ? b.axes.find((a) => a.id === id) : null);
export const BOARD_HANDLERS = {
  'board.setConfidence': {
    check: (s, w, a) => {
      const b = s.board, A = b && axisOf(b, a.axis);
      if (!A || !isObj(a.chips)) return R('bad_params');
      let sum = 0; for (const k of Object.keys(a.chips)) { if (!A.options.includes(k) || !Number.isInteger(a.chips[k]) || a.chips[k] < 0) return R('bad_params'); sum += a.chips[k]; }
      if (sum > b.rules.chips) return R('too_many_chips');
      const c = b.committed[A.id]; if (c && !c.verdict && (a.chips[c.opt] || 0) < b.rules.minChips) return R('committed');
      return null;
    },
    cost: () => ({ funds: 0, pc: 0 }), quiet: true,
    run: (s, w, a) => { const ch = {}; for (const k of Object.keys(a.chips)) if (a.chips[k] > 0) ch[k] = a.chips[k]; s.board.chips[a.axis] = ch; },
  },
  'board.commit': {
    check: (s, w, a) => {
      const b = s.board, A = b && axisOf(b, a.axis);
      if (!A || !A.options.includes(a.option)) return R('bad_params');
      if (b.committed[A.id] && b.committed[A.id].verdict !== 'wrong') return R('already_set');
      if ((b.lock[A.id] || 0) > s.day) return R('cooldown');
      return ((b.chips[A.id] || {})[a.option] || 0) < b.rules.minChips ? R('need_confidence') : null;
    },
    cost: () => ({ funds: 0, pc: 2 }), key: (a) => a.axis,
    run: (s, w, a) => {
      const b = s.board; b.committed[a.axis] = { opt: a.option, day: s.day, act: b.act, chips: b.chips[a.axis][a.option], verdict: null };
      emit(s, { type: 'board', key: 'sim.board.news.committed', axis: a.axis, option: a.option, sev: 'info', cine: 'commit' });
      return { unlocked: contentOf(s).targeted.filter((t) => t.axis === a.axis && t.option === a.option).map((t) => t.id) };
    },
  },
  'board.revoke': {
    check: (s, w, a) => { const b = s.board, A = b && axisOf(b, a.axis); return !A ? R('bad_params') : !b.committed[A.id] ? R('not_committed') : null; },
    cost: (s, w, a) => ({ funds: 0, pc: s.board && s.board.committed[a.axis]?.verdict === 'wrong' ? 0 : s.board ? s.board.rules.revoke.pc : 0 }), key: (a) => a.axis,
    run: (s, w, a) => {
      const b = s.board, c = b.committed[a.axis];
      if (c.verdict !== 'wrong') s.meters.cred = clamp01(s.meters.cred + b.rules.revoke.cred);       // walking back a public position costs, even when it is the right call
      delete b.committed[a.axis]; b.lock[a.axis] = s.day + b.rules.revoke.days; b.revoked++;
      emit(s, { type: 'board', key: 'sim.board.news.revoked', axis: a.axis, sev: 'warn' });
    },
  },
  'board.act': {
    check: (s, w, a) => {
      const b = s.board, t = b && contentOf(s).targeted.find((x) => x.id === a.id);
      if (!t) return R('bad_params');
      const c = b.committed[t.axis];
      if (!c || c.opt !== t.option) return R('need_commitment');
      if (t.cost.teams && s.teams.filter((x) => x.st === 'idle').length < t.cost.teams) return R('team_busy');
      const last = b.used[t.id]; return last !== undefined && s.day - last < t.cooldown ? R('cooldown') : null;
    },
    cost: (s, w, a) => { const t = contentOf(s).targeted.find((x) => x.id === a.id); return t ? { funds: t.cost.funds, pc: t.cost.pc } : { funds: 0, pc: 0 }; },
    run: (s, w, a) => { const t = contentOf(s).targeted.find((x) => x.id === a.id); s.board.used[t.id] = s.day; const r = applyTool(s, w, t.tool, 1); return { tool: r.tool, mechanism: r.mechanism }; },
  },
};

/** Board block of getView. Contains nothing derived from the truth except verdicts already delivered. */
export function boardView(state, debug) {
  const b = state.board; if (!b) return null;
  const c = contentOf(state), r = b.rules;
  let next = null; if (!r.actFlag) for (const d of r.actDays) if (d > state.day) { next = d; break; }
  return {
    axes: b.axes.map((A) => ({ id: A.id, options: A.options.slice(), chips: { ...(b.chips[A.id] || {}) }, probs: Object.fromEntries(A.options.map((o, i) => [o, Math.round(probs(b, A.id)[i] * 100) / 100])),
      committed: b.committed[A.id] ? { option: b.committed[A.id].opt, day: b.committed[A.id].day, act: b.committed[A.id].act, verdict: b.committed[A.id].verdict } : null, lockedUntil: (b.lock[A.id] || 0) > state.day ? b.lock[A.id] : null })),
    rules: { chips: r.chips, minChips: r.minChips }, act: b.act, nextCheckpointDay: next,
    evidence: b.order.map((id) => { const it = c.evidence.find((x) => x.id === id); return { id, day: b.ev[id], grade: it ? it.grade : null, src: it ? it.src : null, ...(debug ? { supports: it ? it.supports : null } : {}) }; }),
    ...(debug ? { suggested: suggested(state) } : {}),   // weights and the engine's own reading are debug-only (since round 3)
    targeted: c.targeted.map((t) => { const cm = b.committed[t.axis]; const open = !!cm && cm.opt === t.option; return { id: t.id, axis: t.axis, option: t.option, tool: t.tool, cost: t.cost, unlocked: open, lastUsed: b.used[t.id] ?? null }; }),
    verdicts: { right: b.right, wrong: b.wrong }, checkpoints: b.checks.length, contentAttached: !c.empty,
  };
}
