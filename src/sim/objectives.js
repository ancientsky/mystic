// Rolling short-term objectives: constant near-term goals with rewards (up to 3 active at a time).
import { rnd, rndWeighted } from './rng.js';
import { TECH_BY_ID } from './tech.js';
import { clamp01, emit, logT, countryParam } from './util.js';
import { evalCondition, readVar } from './events.js';
import { contentOf } from './registry.js';
import { NATIONAL_OBJECTIVES, NATIONAL_KEEP_OBJECTIVES } from './national-core.js';

const survSum = (s) => s.surv.ebs + s.surv.sentinel + s.surv.labnet + s.surv.genomics + s.surv.wastewater + s.surv.border;
const detected = (s) => s.detect.detectDay >= 0;
const since = (s) => (detected(s) ? s.day - s.detect.detectDay : -1);
function hottest(state, min) { const m = state.main; let b = -1; for (let i = 0; i < m.r7.length; i++) if (m.r7[i] > min && (b < 0 || m.r7[i] > m.r7[b])) b = i; return b; }
function lowIncomeCoverage(state, world) {
  const m = state.main; let d = 0, p = 0;
  for (let i = 0; i < world.countries.length; i++) if (world.countries[i].income >= 4) { d += m.vax.doses[i]; p += Math.max(1, world.countries[i].pop - m.NS[i]); }
  return p > 0 ? d / p : 0;
}

// offer(state, world) → null | { ci?, days, base?, params? } ; check(state, world, o) → 'done' | 'fail' | null
// atDeadline: outcome when the deadline passes without an earlier verdict (default 'fail').
const TPL = [
  { id: 'prep', w: 3, reward: { funds: 25, conf: 0.01 }, offer: (s) => (!detected(s) && survSum(s) < 8 ? { days: 35, base: survSum(s) + s.builds.length } : null),
    check: (s, w, o) => (survSum(s) + s.builds.filter((b) => b.id !== 'rumor').length > o.base ? 'done' : null) },
  { id: 'verify', w: 5, reward: { pc: 4, cred: 0.02 }, offer: (s) => (!detected(s) && s.signals.some((x) => x.st === 'new') ? { days: 8, base: s.stats.signalsVerified } : null),
    check: (s, w, o) => (s.stats.signalsVerified > o.base ? 'done' : null) },
  { id: 'deploy', w: 6, reward: { funds: 30, conf: 0.02 }, offer: (s) => { const d = s.detect; return detected(s) && since(s) < 10 && d.chk.team < 0 ? { days: 8, ci: d.originSeen >= 0 ? d.originSeen : s.main.origin } : null; },
    check: (s, w, o) => (s.teams.some((t) => t.st === 'active' && t.ci === o.ci) ? 'done' : null) },
  { id: 'brief', w: 4, reward: { pc: 3, conf: 0.015 }, offer: (s) => (detected(s) && since(s) < 6 && s.detect.chk.comms < 0 ? { days: 4 } : null),
    check: (s) => (s.detect.chk.comms >= 0 ? 'done' : null) },
  { id: 'identify', w: 6, reward: { funds: 40, cred: 0.02 }, offer: (s) => (detected(s) && !s.know.identified && since(s) < 8 ? { days: s.path.novel ? 16 : 10 } : null),
    check: (s) => (s.know.identified ? 'done' : null) },
  { id: 'sequence', w: 6, reward: { funds: 40, pc: 4 }, offer: (s) => (detected(s) && s.know.seq < 0 && since(s) < 25 ? { days: 14 } : null),
    check: (s) => (s.know.seq >= 0 ? 'done' : null) },
  { id: 'seven17', w: 5, reward: { conf: 0.03, cred: 0.03 }, offer: (s) => (detected(s) && s.detect.respondDay < 0 && since(s) <= 2 ? { days: 7 - since(s) } : null),
    check: (s) => (s.detect.respondDay >= 0 ? 'done' : null) },
  { id: 'committee', w: 4, reward: { pc: 5, cred: 0.02 }, offer: (s) => (detected(s) && s.pheic.committee < 0 && s.main.tot.affected >= 3 ? { days: 12 } : null),
    check: (s) => (s.pheic.committee >= 0 ? 'done' : null) },
  { id: 'rt', w: 6, reward: { funds: 45, conf: 0.03 }, offer: (s) => { const ci = hottest(s, 15); return ci >= 0 && s.main.r7[ci] >= s.main.r21[ci] ? { days: 50, ci } : null; },
    check: (s, w, o) => (s.day - o.start > 14 && s.main.r7[o.ci] < s.main.r21[o.ci] * 0.8 ? 'done' : null) },
  { id: 'cap', w: 4, reward: { pc: 5, conf: 0.03 }, atDeadline: 'done', offer: (s) => { const a = s.main.tot.affected; return detected(s) && a >= 1 && a <= 6 ? { days: 30, base: a + 2, params: { n: a + 2 } } : null; },
    check: (s, w, o) => (s.main.tot.affected > o.base ? 'fail' : null) },
  { id: 'unconceal', w: 4, reward: { cred: 0.03, pc: 4 }, offer: (s, w) => { const m = s.main; for (let i = 0; i < m.con.length; i++) if (m.con[i] && m.cum[i] > 300 && w.countries[i].pop > 3e6) return { days: 30, ci: i }; return null; },
    check: (s, w, o) => (!s.main.con[o.ci] ? 'done' : null) },
  { id: 'phase1', w: 5, reward: { funds: 50, conf: 0.02 }, offer: (s) => (s.know.identified && !s.path.counter.vax && !s.main.vax.ready && since(s) < 120 && !Object.keys(s.tech).some((id) => TECH_BY_ID[id]?.stages && s.tech[id].stage >= 1) ? { days: 100 } : null),
    check: (s) => (Object.keys(s.tech).some((id) => TECH_BY_ID[id]?.stages && (s.tech[id].stage >= 1 || s.tech[id].st === 'done')) ? 'done' : null) },
  { id: 'equity', w: 5, reward: { pc: 8, cred: 0.03, conf: 0.02 }, offer: (s, w) => (s.main.vax.ready && s.main.vax.given > 1e5 && lowIncomeCoverage(s, w) < 0.12 ? { days: 180 } : null),
    check: (s, w) => (lowIncomeCoverage(s, w) >= 0.2 ? 'done' : null) },
  { id: 'relieve', w: 5, reward: { funds: 30, conf: 0.025 }, offer: (s, w) => { const m = s.main; let b = -1; for (let i = 0; i < m.occ.length; i++) if (m.occ[i] > 0.95 && w.countries[i].pop > 2e6 && (b < 0 || m.occ[i] > m.occ[b])) b = i; return b >= 0 ? { days: 40, ci: b } : null; },
    check: (s, w, o) => (s.day - o.start > 7 && s.main.occ[o.ci] < 0.85 ? 'done' : null) },
  { id: 'infodemic', w: 4, reward: { pc: 5, cred: 0.02 }, offer: (s) => (s.main.infodemic > 0.22 ? { days: 60, base: Math.round(s.main.infodemic * 80) / 100, params: { pct: Math.round(s.main.infodemic * 80) } } : null),
    check: (s, w, o) => (s.main.infodemic <= o.base ? 'done' : null) },
  { id: 'trust', w: 3, reward: { conf: 0.03, pc: 4 }, atDeadline: 'done', offer: (s) => (detected(s) && since(s) > 40 && s.main.trust > 0.42 ? { days: 60, base: Math.round((s.main.trust - 0.05) * 100) / 100, params: { pct: Math.round((s.main.trust - 0.05) * 100) } } : null),
    check: (s, w, o) => (s.main.trust < o.base ? 'fail' : null) },
  { id: 'clear', w: 5, reward: { funds: 30, conf: 0.02, cred: 0.01 }, offer: (s, w) => { const m = s.main; let b = -1; for (let i = 0; i < m.r7.length; i++) if (m.rc[i] > 20 && m.r7[i] > 0.3 && m.r7[i] < 12 && w.countries[i].pop > 1e6 && (b < 0 || m.r7[i] < m.r7[b])) b = i; return b >= 0 ? { days: 70, ci: b } : null; },
    check: (s, w, o) => (s.main.r7[o.ci] < 0.03 && s.main.r21[o.ci] < 0.15 ? 'done' : null) },
  { id: 'source', w: 4, reward: { funds: 25, cred: 0.02 }, offer: (s) => (s.know.identified && s.path.spill > 0 && !s.main.srcCtl && !s.tech['oh.source'] ? { days: 60 } : null),
    check: (s) => (s.tech['oh.source']?.st === 'done' ? 'done' : null) },
];
export const OBJECTIVE_IDS = TPL.map((t) => t.id);
const BY_ID = Object.fromEntries(TPL.map((t) => [t.id, t]));

// --- since round 2: declarative objectives (ObjectiveDef) from the national core and from config.extraObjectives
function defsOf(state) {
  const x = contentOf(state).xobj, mode = state.config.mode || 'global';
  const base = state.nat && state.natCore ? NATIONAL_OBJECTIVES : [];
  return (x.length ? base.concat(x) : base).filter((d) => !d.modes || d.modes.includes(mode));
}
const defOf = (state, id) => defsOf(state).find((d) => d.id === id) || null;
function pickNode(state, world, t) {
  const cand = []; for (let i = 0; i < world.countries.length; i++) if (evalCondition(state, world, t.where, i)) cand.push(i);
  if (!cand.length) return -2;
  if (t.pick === 'max' || t.pick === 'min') { const sg = t.pick === 'max' ? 1 : -1; let b = cand[0], bv = -Infinity; for (const i of cand) { const v = sg * (Number(readVar(state, world, i, t.by)) || 0); if (v > bv) { bv = v; b = i; } } return b; }
  return cand[Math.floor(rnd(state.rng) * cand.length)];
}
/** Verdict of a declarative objective today: 'done' | 'fail' | null. `hold` = days the done-condition must hold in a row. */
function checkDef(state, world, o, def) {
  if (def.fail && evalCondition(state, world, def.fail, o.ci)) return 'fail';
  if (evalCondition(state, world, def.done, o.ci)) { o.held = (o.held || 0) + 1; if (o.held >= (def.hold || 1) && !def.fixed) return 'done'; } else o.held = 0;
  return null;
}
function activate(state, world, def, ci) {
  const ob = state.objectives, days = def.days || 0;
  const o = { id: ob.nextId++, tpl: def.id, def: 1, ci, start: state.day, deadline: days ? state.day + Math.max(2, days) : 999999, base: 0, params: null,
    titleKey: def.titleKey || 'sim.obj.custom.title', descKey: def.descKey || 'sim.obj.custom.desc', reward: def.reward || {}, held: 0 };
  if (def.fixed) o.fixed = 1;
  if (def.title) o.title = def.title; if (def.desc) o.desc = def.desc;
  ob.active.push(o); ob.last[def.id] = state.day;
  emit(state, { type: 'objective', key: 'sim.news.objective_new', status: 'new', objective: o.id, tpl: o.tpl, titleKey: o.titleKey, title: o.title,
    params: { title: o.title || '@' + o.titleKey, days: days || 0, ...(ci >= 0 ? { country: countryParam(world, ci) } : {}) }, sev: 'info' });
  return o;
}
/** Resolve the scenario's standing goals when the run ends (called by endings.js). */
export function settleFixedObjectives(state, world, lost) {
  const ob = state.objectives;
  for (let i = ob.active.length - 1; i >= 0; i--) {
    const o = ob.active[i]; if (!o.fixed) continue;
    const def = defOf(state, o.tpl);
    const ok = def ? (!(def.fail && evalCondition(state, world, def.fail, o.ci)) && (evalCondition(state, world, def.done, o.ci) || (!lost && def.atDeadline === 'done' && !def.hold))) : false;   // a lost run earns nothing by default
    ob.active.splice(i, 1); finish(state, world, o, ok);
  }
}

function finish(state, world, o, ok) {
  const ob = state.objectives, tpl = BY_ID[o.tpl] || { reward: o.reward || {} }, r = tpl.reward;
  const params = { ...(o.params || {}), title: o.title || '@' + o.titleKey, ...(o.ci >= 0 ? { country: countryParam(world, o.ci) } : {}) };
  if (ok) {
    ob.done++;
    state.res.funds += r.funds || 0; state.res.pc = Math.min(100, state.res.pc + (r.pc || 0));
    state.meters.conf = clamp01(state.meters.conf + (r.conf || 0)); state.meters.cred = clamp01(state.meters.cred + (r.cred || 0));
    emit(state, { type: 'objective', key: 'sim.news.objective_done', status: 'done', objective: o.id, tpl: o.tpl, titleKey: o.titleKey, params, reward: r, sev: 'good' });
  } else {
    ob.failed++;
    const k = state.nat || o.fixed ? 0.5 : 1;             // national rolling goals are requests from the floor, not promises
    state.meters.conf = clamp01(state.meters.conf - 0.02 * k); state.meters.cred = clamp01(state.meters.cred - 0.01 * k);
    emit(state, { type: 'objective', key: 'sim.news.objective_failed', status: 'failed', objective: o.id, tpl: o.tpl, titleKey: o.titleKey, params, sev: 'warn' });
  }
  logT(state, 'objective', { tpl: o.tpl, ok: ok ? 1 : 0, ci: o.ci });
}

export function stepObjectives(state, world) {
  const ob = state.objectives;
  for (let i = ob.active.length - 1; i >= 0; i--) {
    const o = ob.active[i], tpl = BY_ID[o.tpl], def = o.def ? defOf(state, o.tpl) : null;
    if (o.def && !def) continue;                           // content pack not attached: leave it pending rather than fail it
    let res = def ? checkDef(state, world, o, def) : tpl ? tpl.check(state, world, o) : 'fail';
    if (!res && state.day >= o.deadline) res = (def || tpl).atDeadline || 'fail';
    if (res) { ob.active.splice(i, 1); finish(state, world, o, res === 'done'); }
  }
  const defs = defsOf(state);
  // standing goals of the scenario (`fixed`): active from the moment their offer condition holds, outside the three rolling slots
  for (const def of defs) {
    if (!def.fixed || ob.last[def.id] !== undefined || (def.offer && !evalCondition(state, world, def.offer, -1))) continue;
    activate(state, world, def, -1);
  }
  let rolling = 0; for (const o of ob.active) if (!o.fixed) rolling++;
  if (rolling >= 3 || state.day < ob.nextAt) return;
  ob.nextAt = state.day + 3;
  const cand = [], w = [];
  for (const def of defs) {
    if (def.fixed || def.weight === 0 || ob.active.some((o) => o.tpl === def.id)) continue;
    if (ob.core === 0 && def.builtin) continue;            // since round 6
    const last = ob.last[def.id]; if (last !== undefined && state.day - last < (def.cooldown ?? 45)) continue;
    if (def.offer && !evalCondition(state, world, def.offer, -1)) continue;
    if (evalCondition(state, world, def.done, -1) && !def.target) continue;                     // already true: not a goal
    cand.push([def, null]); w.push(def.weight ?? 3);
  }
  for (const tpl of TPL) {
    if (ob.core === 0) break;
    if (state.nat && !NATIONAL_KEEP_OBJECTIVES.has(tpl.id)) continue;
    if (ob.active.some((o) => o.tpl === tpl.id)) continue;
    const last = ob.last[tpl.id]; if (last !== undefined && state.day - last < 45) continue;
    const off = tpl.offer(state, world); if (!off) continue;
    cand.push([tpl, off]); w.push(tpl.w);
  }
  if (!cand.length) return;
  const [tpl, off] = cand[rndWeighted(state.rng, w)];
  if (off === null) {
    const ci = tpl.target ? pickNode(state, world, tpl.target) : -1;
    if (ci === -2) return;
    activate(state, world, tpl, ci); ob.nextAt = state.day + 4 + Math.floor(rnd(state.rng) * 5);
    return;
  }
  const o = { id: ob.nextId++, tpl: tpl.id, ci: off.ci ?? -1, start: state.day, deadline: state.day + Math.max(2, off.days), base: off.base ?? 0, params: off.params || null,
    titleKey: `sim.obj.${tpl.id}.title`, descKey: `sim.obj.${tpl.id}.desc`, reward: tpl.reward };
  ob.active.push(o); ob.last[tpl.id] = state.day; ob.nextAt = state.day + 4 + Math.floor(rnd(state.rng) * 5);
  emit(state, { type: 'objective', key: 'sim.news.objective_new', status: 'new', objective: o.id, tpl: o.tpl, titleKey: o.titleKey,
    params: { ...(o.params || {}), title: '@' + o.titleKey, days: o.deadline - o.start, ...(o.ci >= 0 ? { country: countryParam(world, o.ci) } : {}) }, sev: 'info' });
}
