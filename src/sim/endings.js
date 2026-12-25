// End conditions, the ending classifier (many endings, not all happy) and summarize() for the After-Action Review.
import { DIFFICULTIES, SURV_IDS } from './catalogs.js';
import { clamp, clamp01, emit, logT } from './util.js';

const E = (id, tone, outcome, roads) => Object.freeze({ id, tone, outcome, titleKey: `sim.ending.${id}.title`, epilogueKey: `sim.ending.${id}.epilogue`, hintKey: `sim.ending.${id}.hint`, roads: Object.freeze(roads), modes: Object.freeze(['global', 'national']) });
/** Ending catalog. tone: triumphant | bittersweet | pyrrhic | grim | catastrophic. outcome: the four contract classes. */
export const ENDINGS = Object.freeze({
  forgotten: E('forgotten', 'triumphant', 'contained', ['hard_won', 'catastrophe']),
  eradicated: E('eradicated', 'triumphant', 'contained', ['coexistence', 'pyrrhic', 'treadmill']),
  hard_won: E('hard_won', 'bittersweet', 'contained', ['forgotten', 'pyrrhic', 'coexistence']),
  pyrrhic: E('pyrrhic', 'pyrrhic', 'contained', ['hard_won', 'coexistence', 'economic_ruin']),
  coexistence: E('coexistence', 'bittersweet', 'endemic', ['eradicated', 'treadmill', 'vaccine_apartheid']),
  vaccine_apartheid: E('vaccine_apartheid', 'grim', 'endemic', ['coexistence', 'eradicated', 'fractured']),
  iron_fist: E('iron_fist', 'pyrrhic', 'contained', ['hard_won', 'pyrrhic', 'dismissed']),
  fractured: E('fractured', 'grim', 'endemic', ['coexistence', 'vaccine_apartheid', 'hard_won']),
  vindicated: E('vindicated', 'bittersweet', 'mandate_lost', ['hard_won', 'coexistence', 'dismissed']),
  dismissed: E('dismissed', 'grim', 'mandate_lost', ['vindicated', 'hard_won', 'catastrophe']),
  treadmill: E('treadmill', 'grim', 'endemic', ['coexistence', 'eradicated', 'stalemate']),
  stalemate: E('stalemate', 'grim', 'endemic', ['coexistence', 'hard_won', 'treadmill']),
  economic_ruin: E('economic_ruin', 'pyrrhic', 'catastrophe', ['pyrrhic', 'coexistence', 'iron_fist']),
  system_collapse: E('system_collapse', 'catastrophic', 'catastrophe', ['dismissed', 'coexistence', 'hard_won']),
  catastrophe: E('catastrophe', 'catastrophic', 'catastrophe', ['dismissed', 'coexistence', 'hard_won']),
});
export const CODAS = Object.freeze({
  second_pathogen: { id: 'second_pathogen', key: 'sim.coda.second_pathogen' },
  legacy: { id: 'legacy', key: 'sim.coda.legacy' },
  reckoning: { id: 'reckoning', key: 'sim.coda.reckoning' },
});
export const MEDAL_IDS = ['seven17', 'zero_overload', 'equity_champion', 'truth_teller', 'hundred_days', 'light_touch', 'trusted', 'flawless', 'first_responder', 'multilateralist'];

const survSum = (s) => SURV_IDS.reduce((a, k) => a + s.surv[k], 0);

/** Vaccine coverage of at-risk population by income tier: [high (1–2), low (4–5)]. */
export function coverageByIncome(state, world) {
  const m = state.main; let dH = 0, pH = 0, dL = 0, pL = 0;
  for (let i = 0; i < world.countries.length; i++) {
    const c = world.countries[i], p = Math.max(1, c.pop - m.NS[i]);
    const d = m.vax.doses[i] - m.vax.base[i];          // campaign doses only; routine pre-outbreak coverage is not the player's doing
    if (c.income <= 2) { dH += d; pH += p; } else if (c.income >= 4) { dL += d; pL += p; }
  }
  return [pH ? dH / pH : 0, pL ? dL / pL : 0];
}

export function classifyEnding(state, world, trigger) {
  const st = state.stats, m = state.main, me = state.meters, f = state.flags;
  const saved = state.savedFrac || 0, sinceDet = state.detect.detectDay >= 0 ? state.day - state.detect.detectDay : state.day;
  if (trigger === 'catastrophe') return 'catastrophe';
  if (trigger === 'collapse') return 'system_collapse';
  if (trigger === 'ruin') return 'economic_ruin';
  if (trigger === 'fractured') return 'fractured';
  if (trigger === 'mandate') return saved >= 0.35 && st.actions >= 12 && st.spent >= 150 && (state.rtTrue < 1.05 || m.tot.r7 < st.peakR7 * 0.5) ? 'vindicated' : 'dismissed';
  if (st.actions < 5 && trigger !== 'timeout') return 'dismissed';   // the outbreak ended, but not because of anything headquarters did
  const [covH, covL] = coverageByIncome(state, world);
  const vaxDays = Object.values(st.policyDays).reduce((a, b) => a + b, 0);
  const apartheid = m.vax.given > 1e6 && covH > 0.3 && covL < covH * 0.35 && (st.policyDays.donor || 0) >= vaxDays * 0.5;
  const iron = st.coercion >= 0.25 || ((f.authoritarian || 0) >= 3 && st.coercion >= 0.15) || (f.authoritarian || 0) >= 5;
  const pyrrhic = (st.minEcon < 0.74 && st.minEcon < st.minEconShadow + 0.02) || m.trust < 0.33 || (state.shadow.tot.dead > 2000 && saved < 0.08);
  if (trigger === 'timeout') {
    if (st.variants >= 2 || st.waves >= 4) return 'treadmill';
    if (apartheid) return 'vaccine_apartheid';
    if (me.sol < 0.2) return 'fractured';
    return m.tot.d7 < state.path.deathRef * 0.05 ? 'coexistence' : 'stalemate';
  }
  if (apartheid) return 'vaccine_apartheid';
  if (iron) return 'iron_fist';
  if (me.sol < 0.2) return 'fractured';
  if (pyrrhic) return 'pyrrhic';
  if (trigger === 'endemic') return 'coexistence';
  if (st.maxAffected <= 2 && sinceDet <= 150) return 'forgotten';
  if (st.maxAffected >= 10) return 'eradicated';
  return 'hard_won';
}

function finish(state, world, trigger) {
  const id = classifyEnding(state, world, trigger), e = ENDINGS[id];
  state.ended = { trigger, day: state.day, endingId: id, tone: e.tone, outcome: e.outcome };
  logT(state, 'end', { ending: id, trigger });
  emit(state, { type: 'end', key: e.titleKey, endingId: id, tone: e.tone, outcome: e.outcome, trigger, sev: e.tone === 'triumphant' || e.tone === 'bittersweet' ? 'good' : 'critical', cine: 'ending' });
}

/** Daily end-condition check (after everything else has advanced). */
export function checkEnd(state, world, env) {
  if (state.ended) return;
  const m = state.main, st = state.stats, diff = DIFFICULTIES[state.config.difficulty], sc = state.path, c = state.endc;
  const detected = state.detect.detectDay >= 0, since = detected ? state.day - state.detect.detectDay : -1;
  if (m.tot.dead >= sc.catDeaths * diff.catMult) return finish(state, world, 'catastrophe');
  if (state.meters.conf <= 0) return finish(state, world, 'mandate');
  if (detected) {
    c.quiet = m.tot.act === 0 && m.tot.hosp === 0 ? c.quiet + 1 : 0;
    if (c.quiet >= 10) return finish(state, world, 'extinct');
    let over = 0; const n = env.wc.n;
    if (m.tot.overload > 0) for (let i = 0; i < n; i++) if (m.occ[i] > 0.95) over += env.wc.pop[i];
    over /= env.wc.totalPop; if (over > st.peakOverPop) st.peakOverPop = over;
    c.collapse = over >= 0.35 ? c.collapse + 1 : Math.max(0, c.collapse - 2);
    if (c.collapse >= 50) return finish(state, world, 'collapse');
    c.ruin = m.econ < 0.62 ? c.ruin + 1 : Math.max(0, c.ruin - 1);
    if (c.ruin >= 60) return finish(state, world, 'ruin');
    c.frac = state.meters.sol <= 0.04 ? c.frac + 1 : 0;
    if (c.frac >= 30) return finish(state, world, 'fractured');
    const perceived = m.tot.d7 + 0.3 * Math.max(0, state.dTrue7 - m.tot.d7);
    const calm = since >= 300 && perceived < Math.max(sc.deathRef * 0.12, 1) && perceived < st.peakD7 * 0.25 + 1 && m.tot.overload <= 2 && m.tot.str < 0.25
      && (m.tot.immune >= 0.45 || m.vax.ready || state.rtTrue < 1.05) && m.tot.t7 < st.peakT7 * 0.35 + 5;
    c.endemic = calm ? c.endemic + 1 : Math.max(0, c.endemic - 3);
    if (c.endemic >= 45) return finish(state, world, 'endemic');
  }
  if (m.tot.t7 > st.peakT7) st.peakT7 = m.tot.t7;
  if (state.day >= diff.maxDays) return finish(state, world, 'timeout');
  return undefined;
}

// ------------------------------------------------------------------------------------------------ summary
const TONE_MULT = { triumphant: 1.06, bittersweet: 0.96, pyrrhic: 0.8, grim: 0.62, catastrophic: 0.42 };
const gradeOf = (x) => (x >= 88 ? 'S' : x >= 76 ? 'A' : x >= 64 ? 'B' : x >= 52 ? 'C' : x >= 40 ? 'D' : 'F');

export function summarize(state, world) {
  const m = state.main, sh = state.shadow, st = state.stats, me = state.meters, d = state.detect, f = state.flags;
  const endingId = state.ended ? state.ended.endingId : classifyEnding(state, world, 'timeout');
  const e = ENDINGS[endingId];
  const saved = sh.tot.dead > 200 ? clamp(1 - m.tot.dead / sh.tot.dead, -1, 1) : (m.tot.dead <= sh.tot.dead ? 0.7 : 0);
  const emerge = d.emergeDay;
  const t717 = {
    detectDays: d.detectDay >= 0 ? d.detectDay - emerge : null,
    notifyDays: d.notifyDay >= 0 && d.detectDay >= 0 ? d.notifyDay - d.detectDay : null,
    respondDays: d.respondDay >= 0 && d.detectDay >= 0 ? d.respondDay - d.detectDay : null,
  };
  t717.met = { detect: t717.detectDays != null && t717.detectDays <= 7, notify: t717.notifyDays != null && t717.notifyDays <= 1, respond: t717.respondDays != null && t717.respondDays <= 7 };
  const met = (t717.met.detect ? 1 : 0) + (t717.met.notify ? 1 : 0) + (t717.met.respond ? 1 : 0);
  const [covH, covL] = coverageByIncome(state, world);
  const equity = m.vax.given > 1e5 ? clamp01(covL / Math.max(0.02, covH)) : 0.6;
  const obTot = state.objectives.done + state.objectives.failed;
  const comp = {
    lives: clamp01(saved / 0.8),
    speed: clamp01(met / 3 * 0.6 + 0.4 * (t717.detectDays == null ? 0 : clamp01(1 - (t717.detectDays - 7) / 40))),
    economy: clamp01(((st.minEcon > 1 ? m.econ : st.minEcon) * 0.5 + m.econ * 0.5 - 0.7) / 0.28),
    trust: clamp01((m.trust - 0.25) / 0.4),
    equity,
    credibility: clamp01((me.cred + (1 - m.infodemic)) / 2),
    objectives: obTot ? state.objectives.done / obTot : 0.5,
  };
  for (const k of Object.keys(comp)) comp[k] = Math.round(comp[k] * 100) / 100;
  const raw = 100 * (0.35 * comp.lives + 0.13 * comp.speed + 0.14 * comp.economy + 0.1 * comp.trust + 0.1 * comp.equity + 0.08 * comp.credibility + 0.1 * comp.objectives);
  const score = Math.round(clamp(raw * TONE_MULT[e.tone], 0, 100));
  const win = (e.outcome === 'contained' || e.outcome === 'endemic') && e.tone !== 'grim' && e.tone !== 'catastrophic';
  const ss = survSum(state);
  const coda = win ? ((ss <= 4 || f.prep_cut) ? CODAS.second_pathogen : (ss >= 10 && m.trust >= 0.5 ? CODAS.legacy : null)) : (e.tone === 'catastrophic' || e.tone === 'grim' ? CODAS.reckoning : null);
  const medals = [];
  if (met === 3) medals.push('seven17');
  if (st.peakOverload === 0 && st.maxAffected > 0) medals.push('zero_overload');
  if (m.vax.given > 1e6 && equity >= 0.8) medals.push('equity_champion');
  if (f.openData && !f.suppressed_safety && !f.redacted_report) medals.push('truth_teller');
  if (st.vaxDay != null && d.detectDay >= 0 && st.vaxDay - d.detectDay <= 130 && f.ownVaccine) medals.push('hundred_days');
  if (win && st.daysDetected > 0 && st.strDays / st.daysDetected < 0.08 && st.coercion < 0.1) medals.push('light_touch');
  if (win && st.minTrust <= 1 && m.trust >= 0.55) medals.push('trusted');
  if (state.objectives.done >= 8 && state.objectives.failed === 0) medals.push('flawless');
  if (d.chk.team >= 0 && d.detectDay >= 0 && d.chk.team - d.detectDay <= 3) medals.push('first_responder');
  if (me.sol >= 0.8) medals.push('multilateralist');
  const keyDecisions = state.timeline.filter((x) => x.kind === 'decision' && x.major).slice(-12)
    .map((x) => ({ day: x.day, event: x.event, choice: x.choice, titleKey: x.titleKey, labelKey: x.labelKey, country: x.ci >= 0 ? world.countries[x.ci].id : null }));
  for (const x of state.timeline) if (x.kind === 'action' && ['gov.pheic', 'vax.policy', 'npi.coordinate', 'travel.advisory', 'comms.transparency'].includes(x.type) && keyDecisions.length < 18)
    keyDecisions.push({ day: x.day, action: x.type, titleKey: `sim.action.${x.type}.name`, labelKey: x.policy ? `sim.vaxpol.${x.policy}.name` : x.posture ? `sim.posture.${x.posture}` : null, country: null });
  keyDecisions.sort((a, b) => a.day - b.day);
  const roadsNotTaken = e.roads.map((id) => ({ endingId: id, tone: ENDINGS[id].tone, titleKey: ENDINGS[id].titleKey, hintKey: ENDINGS[id].hintKey }));
  const top = [];
  for (let i = 0; i < world.countries.length; i++) if (m.D[i] > 0) top.push({ id: world.countries[i].id, deaths: m.D[i], infections: m.cum[i], reportedCases: m.rc[i], reportedDeaths: m.rd[i], shadowDeaths: sh.D[i] });
  top.sort((a, b) => b.deaths - a.deaths);
  return {
    ended: !!state.ended, won: win, endingId, tone: e.tone, outcome: e.outcome, trigger: state.ended?.trigger || null, titleKey: e.titleKey, epilogueKey: e.epilogueKey,
    coda: coda ? { ...coda } : null,
    grade: gradeOf(score), score, scoreMult: DIFFICULTIES[state.config.difficulty].scoreMult, components: comp,
    days: state.day, config: (({ extraEvents, ...rest }) => rest)(state.config),
    deaths: { actual: m.tot.dead, counterfactual: sh.tot.dead, reported: m.tot.repD },
    infections: { actual: m.tot.cum, counterfactual: sh.tot.cum, reported: m.tot.rep },
    livesSaved: Math.round(sh.tot.dead - m.tot.dead), savedFrac: Math.round(saved * 1000) / 1000,
    sevenOneSeven: t717,
    meters: { trust: m.trust, economy: m.econ, confidence: me.conf, credibility: me.cred, solidarity: me.sol, infodemic: m.infodemic },
    stats: { ...st, policyDays: { ...st.policyDays }, vaccineCoverage: m.tot.vaxed, coverageHighIncome: covH, coverageLowIncome: covL, surveillanceLevels: ss,
      objectivesDone: state.objectives.done, objectivesFailed: state.objectives.failed, countriesAffectedTrue: m.cum.filter((x) => x > 0).length },
    medals, keyDecisions, roadsNotTaken,
    flags: { ...f },
    strains: m.strains.map((s) => ({ id: s.id, parent: s.parent, tr: s.tr, esc: s.esc, sev: s.sev, born: s.born, country: world.countries[s.ci]?.id, detDay: s.detDay })),
    countries: top.slice(0, 25),
    timeline: state.timeline.slice(),
    history: state.hist,
    truth: { r0: state.path.r0, ifr: state.path.ifr, origin: world.countries[m.origin].id, emergeDay: emerge, scenario: state.path },
  };
}
