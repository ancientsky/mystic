// R&D tech tree: diagnostics, therapeutics, vaccine platforms (staged trials with stochastic outcomes),
// manufacturing, cold chain, operations. Pure data + the daily research step.
import { rnd } from './rng.js';

const T = (id, branch, cost, days, o = {}) => Object.freeze({
  id, branch, nameKey: `sim.tech.${id}.name`, descKey: `sim.tech.${id}.desc`, cost, days,
  requires: Object.freeze(o.requires || []), needs: Object.freeze(o.needs || {}), risk: o.risk ?? 1,
  effects: Object.freeze(o.effects || {}), stages: o.stages ? Object.freeze(o.stages) : null, platform: o.platform || null,
  repeatable: !!o.repeatable,
});
// Vaccine stage tuple: [stageId, days, cost US$ M, success probability]
const VX = (id, stages, platform) => T(id, 'vx', stages.reduce((a, s) => a + s[2], 0), stages.reduce((a, s) => a + s[1], 0), {
  requires: ['gen.seq'], needs: { noLicensedVax: true }, platform,
  stages: stages.map(([sid, days, cost, p]) => Object.freeze({ id: sid, nameKey: `sim.stage.${sid}`, days, cost, p })),
});

/**
 * needs keys (all optional): detected, identified, tag (scenario must have tag), notTag, novel, spill (scenario has spillover),
 * noLicensedVax, licensedVax, vaxReady, vaxCandidate (any candidate at phase II+ or a ready vaccine), variant (a detected variant),
 * txNone (no existing therapeutic).
 * effects keys: see applyTechEffects().
 */
export const TECH_TREE = Object.freeze([
  T('gen.seq', 'dx', 6, 8, { needs: { detected: true }, effects: { seq: 1, know: 0.25 } }),
  T('dx.pcr', 'dx', 15, 10, { requires: ['gen.seq'], effects: { dx: 1, asc: 0.05, delay: 0.5 } }),
  T('dx.rapid', 'dx', 40, 45, { requires: ['dx.pcr'], effects: { asc: 0.1, labMul: 2, delay: 1 } }),
  T('dx.poc', 'dx', 70, 60, { requires: ['dx.rapid'], effects: { asc: 0.06, capMul: 1.3, labMul: 1.5 } }),
  T('dig.tracing', 'ops', 30, 30, { effects: { capMul: 2, traceMul: 1.15 } }),
  T('ops.forecast', 'ops', 25, 25, { needs: { detected: true }, effects: { ciWidth: 0.7 } }),
  T('ops.sero', 'ops', 20, 30, { requires: ['dx.pcr'], effects: { sero: 1, know: 0.2 } }),
  T('ops.protocol', 'tx', 15, 20, { needs: { identified: true }, effects: { care: 0.08 } }),
  T('oh.source', 'ops', 20, 30, { needs: { identified: true, spill: true }, effects: { srcCtl: 1 } }),
  T('vec.novel', 'ops', 80, 90, { needs: { identified: true, tag: 'vector' }, effects: { vec: 0.3 } }),
  T('tx.repurposed', 'tx', 25, 40, { needs: { identified: true, tag: 'viral' }, risk: 0.55, effects: { txEff: 0.85 } }),
  T('tx.antiviral', 'tx', 120, 150, { requires: ['gen.seq'], needs: { tag: 'viral' }, risk: 0.55, effects: { txEff: 0.65, pep: 0.15 } }),
  T('tx.mab', 'tx', 160, 130, { requires: ['gen.seq'], needs: { tag: 'viral' }, risk: 0.6, effects: { txEff: 0.55 } }),
  T('tx.amr', 'tx', 60, 60, { needs: { identified: true, tag: 'bacterial' }, effects: { txEff: 0.9, txMulExisting: true, pep: 0.1 } }),
  VX('vx.mrna', [['pre', 20, 30, 0.9], ['p1', 35, 40, 0.8], ['p2', 45, 90, 0.75], ['p3', 75, 280, 0.8], ['reg', 20, 15, 0.97]], { ve: 0.9, rate: 1.5e6, cold: 0.25 }),
  VX('vx.vector', [['pre', 30, 25, 0.9], ['p1', 45, 35, 0.78], ['p2', 55, 80, 0.7], ['p3', 90, 240, 0.75], ['reg', 25, 15, 0.95]], { ve: 0.72, rate: 2e6, cold: 0.6 }),
  VX('vx.inact', [['pre', 40, 20, 0.92], ['p1', 50, 30, 0.85], ['p2', 60, 70, 0.75], ['p3', 100, 220, 0.7], ['reg', 25, 15, 0.95]], { ve: 0.6, rate: 3e6, cold: 0.85 }),
  VX('vx.protein', [['pre', 45, 25, 0.9], ['p1', 55, 35, 0.85], ['p2', 65, 80, 0.8], ['p3', 100, 240, 0.82], ['reg', 25, 15, 0.97]], { ve: 0.85, rate: 1.2e6, cold: 0.8 }),
  T('vx.surge', 'mfg', 60, 40, { needs: { licensedVax: true, identified: true }, effects: { rateMul: 3, stock: 0.5 } }),
  T('vx.fractional', 'mfg', 12, 25, { needs: { licensedVax: true, identified: true, tag: 'vaccine-preventable' }, effects: { rateMul: 3, stockMul: 4, veMul: 0.96 } }),
  T('vx.update', 'vx', 80, 80, { needs: { vaxReady: true, variant: true }, effects: { vaxUpdate: 1 }, repeatable: true }),
  T('mfg.scale1', 'mfg', 150, 60, { needs: { vaxCandidate: true }, effects: { rateMul: 2.5 } }),
  T('mfg.scale2', 'mfg', 300, 90, { requires: ['mfg.scale1'], effects: { rateMul: 2.5 } }),
  T('mfg.transfer', 'mfg', 200, 120, { requires: ['mfg.scale1'], effects: { rateMul: 1.5, equity: 1 } }),
  T('log.coldchain', 'log', 60, 45, { effects: { cold: 0.75 } }),
  T('log.ultracold', 'log', 90, 60, { requires: ['log.coldchain'], effects: { cold: 0.95 } }),
]);
/** First calendar year each technology can be researched at all (round 6). Anything not listed has no lower bound. */
export const TECH_ERA = Object.freeze({
  'gen.seq': 1995, 'dx.pcr': 1990, 'dx.rapid': 2005, 'dx.poc': 2012, 'dig.tracing': 2015, 'ops.forecast': 1995, 'ops.sero': 1940, 'vec.novel': 2010,
  'tx.repurposed': 1945, 'tx.antiviral': 1990, 'tx.mab': 1998, 'tx.amr': 1945, 'vx.mrna': 2018, 'vx.vector': 2010, 'vx.inact': 1936, 'vx.protein': 1986,
  'vx.fractional': 2016, 'vx.update': 1970, 'mfg.transfer': 1980, 'log.coldchain': 1975, 'log.ultracold': 2015,
});
/** The calendar year the game is played in (the era's year in a history replay). */
export const gameYear = (state) => (state.era ? state.era.year : Number(String(state.config.startISO || '').slice(0, 4)) || 2027);
/** Is `era` = {from?, to?} open in the game's year? */
export const inEra = (state, era) => { if (!era) return true; const y = gameYear(state); return !(era.from !== undefined && y < era.from) && !(era.to !== undefined && y > era.to); };
export const techInEra = (state, id) => !(TECH_ERA[id] > gameYear(state));
export const TECH_BY_ID = Object.freeze(Object.fromEntries(TECH_TREE.map((t) => [t.id, t])));

/** Check static + dynamic requirements. Returns null if startable, otherwise an i18n reason key. */
export function techBlocked(state, t) {
  const sc = state.path, nd = t.needs, done = (id) => state.tech[id]?.st === 'done';
  const cur = state.tech[t.id];
  if (state.era) { for (const d of state.era.tech.deny) if (d === t.id || d === 'branch:' + t.branch || (d.endsWith('*') && t.id.startsWith(d.slice(0, -1)))) return 'sim.reason.era_unavailable'; }   // since round 2
  if (!techInEra(state, t.id)) return 'sim.reason.era_unavailable';   // since round 6
  if (cur && cur.st === 'active') return 'sim.reason.tech_active';
  if (cur && cur.st === 'done' && !t.repeatable) return 'sim.reason.tech_done';
  if (nd.tag && !sc.tags.includes(nd.tag)) return 'sim.reason.not_applicable';
  if (nd.notTag && sc.tags.includes(nd.notTag)) return 'sim.reason.not_applicable';
  if (nd.spill && !(sc.spill > 0)) return 'sim.reason.not_applicable';
  if (nd.noLicensedVax && sc.counter.vax) return 'sim.reason.not_applicable';
  if (nd.licensedVax && !sc.counter.vax) return 'sim.reason.not_applicable';
  if (nd.detected && state.detect.detectDay < 0) return 'sim.reason.need_detection';
  if (nd.identified && !state.know.identified) return 'sim.reason.need_identified';
  if ((nd.tag || nd.notTag) && !state.know.identified && sc.novel) return 'sim.reason.need_identified';
  const gone = (id) => !techInEra(state, id) || (!!state.era && state.era.tech.deny.some((d) => d === id || (d.endsWith('*') && id.startsWith(d.slice(0, -1)))));
  for (const r of t.requires) if (!done(r) && !gone(r)) return 'sim.reason.need_prereq';   // since round 4: a prerequisite the era does not have is not required (a 1957 vaccine needs no sequencing)
  if (nd.vaxReady && !state.main.vax.ready) return 'sim.reason.need_vaccine';
  if (nd.vaxCandidate && !state.main.vax.ready && !sc.counter.vax
    && !Object.keys(state.tech).some((id) => TECH_BY_ID[id]?.stages && (state.tech[id].stage >= 2 || state.tech[id].st === 'done'))) return 'sim.reason.need_candidate';
  if (nd.variant && !(state.vaxEscape > 0.05)) return 'sim.reason.need_variant';
  return null;
}

export function researchSlots(state) { return 2 + (state.mods.rdSlots || 0) + (state.flags.extraSlot ? 1 : 0); }
export function activeResearch(state) { return Object.keys(state.tech).filter((id) => state.tech[id].st === 'active'); }

/** Cost to start (first stage for staged techs; retries are 30 % cheaper). */
export function techStartCost(state, t) {
  const base = t.stages ? t.stages[0].cost : t.cost;
  return Math.round(base * (state.tech[t.id]?.st === 'failed' ? 0.7 : 1));
}

function applyTechEffects(state, t, emit) {
  const m = state.main, g = m.g, e = t.effects, vx = m.vax;
  if (e.seq) state.know.seq = state.day;
  if (e.know) for (const k of ['r0', 'inc', 'cfr', 'routes']) state.know[k] = Math.min(1, state.know[k] + e.know);
  if (e.dx) m.dx = 1;
  if (e.asc) state.gAscTech += e.asc;
  if (e.delay) state.gDelayTech += e.delay;
  if (e.labMul) g.labMul *= e.labMul;
  if (e.capMul) g.capMul *= e.capMul;
  if (e.traceMul) g.traceMul *= e.traceMul;
  if (e.ciWidth) state.mods.ciWidth *= e.ciWidth;
  if (e.sero) state.flags.sero = 1;
  if (e.care) g.care = (g.care || 0) + e.care;
  if (e.vec) g.vec = (g.vec || 0) + e.vec;
  if (e.srcCtl) { m.srcCtl = 1; emit({ type: 'milestone', key: 'sim.news.source_controlled', sev: 'good' }); }
  if (e.txEff) {
    const tx = m.tx;
    if (e.txMulExisting && tx.ready) tx.eff *= e.txEff; else tx.eff = tx.ready ? Math.min(tx.eff, e.txEff) * (tx.eff < 1 ? 0.95 : 1) : e.txEff;
    tx.ready = 1; if (e.pep) tx.pep = Math.max(tx.pep, e.pep);
  }
  if (e.rateMul) { state.vaxRateMul *= e.rateMul; vx.rate *= e.rateMul; }
  if (e.stockMul) vx.stock *= e.stockMul;
  if (e.stock) vx.stock += vx.rate * 30 * e.stock;
  if (e.veMul) vx.ve *= e.veMul;
  if (e.cold) vx.cold = Math.max(vx.cold, e.cold);
  if (e.equity) state.flags.techTransfer = 1;
  if (e.vaxUpdate) { for (const st of m.strains) st.esc = +(st.esc * 0.45).toFixed(3); state.vaxEscape = 0; vx.ve = state.vaxBaseVe; state.flags.vaxUpdated = (state.flags.vaxUpdated || 0) + 1; }
}

/** A vaccine candidate cleared regulatory review: switch the vaccine on (or improve it). */
function approveVaccine(state, t, emit) {
  const vx = state.main.vax, pf = t.platform;
  const rate = pf.rate * state.vaxRateMul;
  if (!vx.ready) {
    vx.ready = 1; vx.ve = pf.ve; vx.rate = rate; vx.stock += rate * 20;
    if (state.tech['log.coldchain']?.st !== 'done') vx.cold = Math.max(0.2, pf.cold); else vx.cold = Math.max(vx.cold, pf.cold);
    if (vx.policy === 'donor' && state.vaxPolicySet) vx.policy = state.vaxPolicySet;
  } else { vx.ve = Math.max(vx.ve, pf.ve); vx.rate += rate; }
  state.vaxBaseVe = vx.ve; state.vaxEscape = 0;
  state.stats.vaxDay = state.stats.vaxDay ?? state.day;
  state.flags.ownVaccine = 1;
  emit({ type: 'milestone', key: 'sim.news.vaccine_approved', params: { tech: '@' + t.nameKey }, sev: 'good', tech: t.id });
}

/** Daily research progress. `emit` pushes SimEvents; `log` records timeline entries. */
export function stepResearch(state, emit, log) {
  const ids = activeResearch(state);
  if (!ids.length) return;
  const m = state.main;
  for (const id of ids) {
    const t = TECH_BY_ID[id], rs = state.tech[id];
    let speed = state.mods.rdSpeed * (rs.boost ? 1.5 : 1) * (state.flags.rdSurge > state.day ? 1.25 : 1);
    let need = t.days, stage = null;
    if (t.stages) {
      stage = t.stages[rs.stage]; need = stage.days;
      if (state.path.tags.includes('influenza')) need *= 0.6;       // established strain-change pathway
      if (stage.id === 'p3') speed *= 0.55 + 0.45 * Math.min(1, m.tot.r7 / 300); // endpoints accrue with incidence
    } else if (id === 'gen.seq') need = Math.max(3, need - 2 * state.surv.genomics);
    rs.p += speed; rs.need = need;
    if (rs.p < need) continue;
    const bonus = state.mods.trialSuccess + (state.flags.trialBoost || 0);
    const pOk = Math.min(0.99, (stage ? stage.p + (state.path.tags.includes('influenza') ? 0.1 : 0) : t.risk) + (stage || t.risk < 1 ? bonus : 0));
    const ok = pOk >= 1 || rnd(state.rng) < pOk;
    if (!ok) {
      rs.st = 'failed'; rs.p = 0; rs.failDay = state.day; if (t.stages) rs.stage = 0;
      emit({ type: 'tech', key: 'sim.news.tech_failed', params: { tech: '@' + t.nameKey, stage: stage ? '@' + stage.nameKey : '' }, sev: 'bad', tech: id, ok: false });
      log('tech_failed', { tech: id, stage: stage?.id });
      state.stats.trialsFailed++;
      continue;
    }
    if (t.stages && rs.stage < t.stages.length - 1) {
      rs.stage++; rs.p = 0;
      const next = t.stages[rs.stage];
      emit({ type: 'tech', key: 'sim.news.stage_passed', params: { tech: '@' + t.nameKey, stage: '@' + stage.nameKey }, sev: 'good', tech: id, ok: true });
      log('stage_passed', { tech: id, stage: stage.id });
      if (state.res.funds >= next.cost) state.res.funds -= next.cost;
      else { rs.st = 'stalled'; emit({ type: 'advisor', who: 'logistics', key: 'sim.adv.trial_stalled', params: { tech: '@' + t.nameKey, cost: next.cost } }); }
      continue;
    }
    rs.st = 'done'; rs.doneDay = state.day; rs.p = 0; rs.n = (rs.n || 0) + 1;
    if (t.stages) approveVaccine(state, t, emit); else applyTechEffects(state, t, emit);
    emit({ type: 'tech', key: 'sim.news.tech_done', params: { tech: '@' + t.nameKey }, sev: 'good', tech: id, ok: true });
    log('tech_done', { tech: id });
    state.stats.techDone++;
  }
}

/** Instantly grant a finished tech (doctrine kits, perks, events). */
export function grantTech(state, id, emit = () => {}) {
  const t = TECH_BY_ID[id];
  if (!t || state.tech[id]?.st === 'done') return false;
  state.tech[id] = { st: 'done', p: 0, stage: t.stages ? t.stages.length - 1 : 0, boost: 0, startDay: state.day, doneDay: state.day, n: 1 };
  if (t.stages) approveVaccine(state, t, emit); else applyTechEffects(state, t, emit);
  return true;
}
