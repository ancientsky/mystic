// End conditions, the ending classifier (many endings, not all happy) and summarize() for the After-Action Review.
import { infoSummary } from './infosec.js';
import { revealBoard } from './board.js';
import { DIFFICULTIES, SURV_IDS } from './catalogs.js';
import { clamp, clamp01, emit, logT } from './util.js';
import { counterfactual, unforked } from './cf.js';
// --- since round 2
import { evalCondition } from './events.js';
import { contentOf } from './registry.js';
import { NATIONAL_ENDINGS } from './national-core.js';
import { settleFixedObjectives } from './objectives.js';
import { boardSummary } from './board.js';
import { meter } from './national.js';
import { reservoirSummary } from './reservoir.js';
import { genomicsSummary } from './genomics.js';
import { handoffSummary } from './handoff.js';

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

// ------------------------------------------------------------------------------------------------ magnitude rules (round 6)
/** Deaths per million of the commander's population → band 0..4 (minimal | limited | serious | severe | catastrophic). */
export const DEATH_BANDS = Object.freeze([10, 100, 1000, 10000]);
export const deathBand = (dpm) => (dpm >= DEATH_BANDS[3] ? 4 : dpm >= DEATH_BANDS[2] ? 3 : dpm >= DEATH_BANDS[1] ? 2 : dpm >= DEATH_BANDS[0] ? 1 : 0);
/**
 * May an ending with this tone / id close a run of this magnitude? ctx = { deathsPerMillion, trust (0..1), trigger }.
 *   triumphant   never at >= 1,000 deaths per million, nor with trust below 0.25
 *   bittersweet  never at >= 10,000 per million
 *   catastrophic needs >= 100 per million, unless the health system itself collapsed (trigger `collapse`)
 *   id `catastrophe` ("every family lost someone") needs >= 10,000 per million
 * Information endings and `record_ends` are outside these rules.
 */
export function endingAllowed(def, ctx) {
  if (!def || def.outcome === 'record' || (def.id && def.id.startsWith('phantom_'))) return true;
  const band = deathBand(ctx.deathsPerMillion || 0);
  if (def.tone === 'triumphant' && (band >= 3 || (ctx.trust ?? 1) < 0.25)) return false;
  if (def.tone === 'bittersweet' && band >= 4) return false;
  if (def.tone === 'catastrophic' && band < 2 && ctx.trigger !== 'collapse') return false;
  if (def.id === 'catastrophe' && band < 4) return false;
  return true;
}
/** Magnitude of the run as the ending rules see it (home territory in a national game). */
export function magnitude(state, world) {
  const nat = state.nat, m = state.main;
  let pop = 0; if (nat) pop = nat.pop; else for (const c of world.countries) pop += c.pop;
  const deaths = nat ? nat.agg.dead : m.tot.dead, dpm = deaths * 1e6 / Math.max(1, pop);
  return { deaths, population: pop, deathsPerMillion: Math.round(dpm * 10) / 10, band: deathBand(dpm), trust: nat ? nat.agg.trust : m.trust };
}
/** Replace a built-in ending the magnitude does not support by its nearest permitted neighbour. */
function guardEnding(id, ctx) {
  const e = ENDINGS[id];
  if (!e || endingAllowed(e, ctx)) return id;
  if (id === 'catastrophe') return 'overwhelmed';
  if (e.tone === 'catastrophic') return 'overwhelmed';
  if (e.tone === 'triumphant') return deathBand(ctx.deathsPerMillion) >= 4 ? 'pyrrhic' : e.outcome === 'endemic' ? 'coexistence' : 'hard_won';
  return e.outcome === 'endemic' ? 'stalemate' : 'pyrrhic';   // a bittersweet close at catastrophic scale
}
/** Every built-in ending id the rules permit for a run of this magnitude (for tests and tools). */
export function allowedEndings(ctx, national) {
  const loss = LOSS_TRIGGERS.has(ctx.trigger), fits = (d) => endingAllowed(d, ctx) && (!loss || DARK_TONES.has(d.tone) || d.outcome === 'mandate_lost');
  const ids = Object.keys(ENDINGS).filter((id) => fits(ENDINGS[id])).concat(loss && ctx.trigger !== 'catastrophe' ? [] : fits(INFO_ENDINGS.overwhelmed) && loss ? ['overwhelmed'] : []);
  return national ? ids.concat(NATIONAL_ENDINGS.filter(fits).map((d) => d.id)) : ids;
}
/** The death toll that ends the game as lost, for this game (difficulty included). */
export function deathLimit(state) {
  const k = DIFFICULTIES[state.config.difficulty].catMult;
  return Math.round((state.nat ? state.nat.catDeaths : state.path.catDeaths) * k);
}
/** Outcomes of an information emergency (since round 2): a phantom outbreak, kept apart from ENDINGS so that catalogs keyed on it are unchanged. */
export const INFO_ENDINGS = Object.freeze({
  phantom_dispelled: E('phantom_dispelled', 'triumphant', 'contained', ['phantom_scars', 'phantom_panic']),
  phantom_scars: E('phantom_scars', 'bittersweet', 'contained', ['phantom_dispelled', 'phantom_panic']),
  phantom_panic: E('phantom_panic', 'grim', 'catastrophe', ['phantom_scars', 'phantom_dispelled']),
  // historical replays (round 4): the run stops where the record stops — nobody is judged for living through history
  record_ends: E('record_ends', 'bittersweet', 'record', []),
  // since round 6: the death limit was passed, but the toll is not on the scale the `catastrophe` text describes
  overwhelmed: E('overwhelmed', 'grim', 'catastrophe', ['hard_won', 'coexistence', 'dismissed']),
});
export const CODAS = Object.freeze({
  second_pathogen: { id: 'second_pathogen', key: 'sim.coda.second_pathogen' },
  // since round 2: driven by the gl_* ledger and hooks of an events pack
  verdict_accepted: { id: 'verdict_accepted', key: 'sim.coda.verdict_accepted' }, scapegoat: { id: 'scapegoat', key: 'sim.coda.scapegoat' },
  memorial: { id: 'memorial', key: 'sim.coda.memorial' }, looked_again: { id: 'looked_again', key: 'sim.coda.looked_again' },
  quiet_files: { id: 'quiet_files', key: 'sim.coda.quiet_files' }, debts: { id: 'debts', key: 'sim.coda.debts' },
  legacy: { id: 'legacy', key: 'sim.coda.legacy' },
  reckoning: { id: 'reckoning', key: 'sim.coda.reckoning' },
});
export const MEDAL_IDS = ['seven17', 'zero_overload', 'equity_champion', 'truth_teller', 'hundred_days', 'light_touch', 'trusted', 'flawless', 'first_responder', 'multilateralist'];

/** Weights of the score components (before the ending's tone multiplier). Untested components drop out and the rest are renormalised. */
export const GRADE_WEIGHTS = Object.freeze({ lives: 0.35, speed: 0.13, economy: 0.14, trust: 0.1, equity: 0.1, credibility: 0.08, objectives: 0.1 });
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
  if (state.era && state.era.replay && (trigger === 'timeout' || trigger === 'record' || (LOSS_TRIGGERS.has(trigger) && trigger !== 'resigned'))) return 'record_ends';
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

const LOSS_TRIGGERS = new Set(['catastrophe', 'collapse', 'mandate', 'split', 'no_confidence', 'ruin', 'resigned']);
const DARK_TONES = new Set(['grim', 'catastrophic', 'pyrrhic']);
/** Declarative endings in play: content pack first (its own priority order), then the built-in national set. */
function scriptedEndings(state) {
  const mode = state.config.mode || 'global', x = contentOf(state).xend;
  const list = state.nat && state.natCore ? x.concat(NATIONAL_ENDINGS) : x;
  return list.filter((d) => !d.modes || d.modes.includes(mode));
}
function pickScripted(state, world, trigger, immediateOnly) {
  state.endTrigger = trigger;
  const idle = state.stats.actions < 5;
  let hit = null;
  const ctx = { ...magnitude(state, world), trigger };
  for (const d of scriptedEndings(state)) {
    if (immediateOnly && !d.immediate) continue;
    if (!endingAllowed(d, ctx)) continue;                 // since round 6: the tone must fit the toll
    if (idle && d.tone === 'triumphant') continue;        // since round 3: nobody earns a triumph by watching (cf. `dismissed` in global mode)
    if (d.triggers ? !d.triggers.includes(trigger) : trigger.startsWith('info_') || (LOSS_TRIGGERS.has(trigger) && !DARK_TONES.has(d.tone))) continue;   // a lost run never earns a bright ending by default; information-emergency triggers must be asked for by name   // a lost run never earns a bright ending by default
    if (evalCondition(state, world, d.when, -1)) { hit = d; break; }
  }
  delete state.endTrigger;
  return hit;
}
/** Definition of any ending id (built-in, national or attached content); null when unknown. */
export function endingDef(state, id) {
  if (Object.prototype.hasOwnProperty.call(ENDINGS, id)) return ENDINGS[id];
  if (Object.prototype.hasOwnProperty.call(INFO_ENDINGS, id)) return INFO_ENDINGS[id];
  return NATIONAL_ENDINGS.find((d) => d.id === id) || contentOf(state).xend.find((d) => d.id === id) || null;
}

/** Triggers after which the story is not over: the aftermath (inquiry, memorial, funding cliff) may still change how it reads. */
const AFTERMATH_TRIGGERS = new Set(['contained', 'eliminated', 'extinct', 'endemic', 'info_cleared']);
/**
 * Historical replays (an era with `historicalOutcome.days`, unless `replay: false`): command cannot be lost — history
 * itself would trip every loss rule; a replay that runs out (timeout / maxDays) ends as `record_ends`. The would-be loss is recorded once per trigger in
 * `state.stats.censure` (summary.replay) and announced as a `censure` event.
 */
function held(state, trigger) {
  const era = state.era;
  if (!era || !era.replay) return false;
  const cs = state.stats.censure || (state.stats.censure = {});
  if (cs[trigger] === undefined) {
    cs[trigger] = state.day;
    emit(state, { type: 'censure', key: 'sim.censure.' + trigger, trigger, sev: 'warn' });
    logT(state, 'censure', { trigger });
  }
  return true;
}
function finish(state, world, trigger, forced) {
  if (state.afterDays > 0 && !forced && AFTERMATH_TRIGGERS.has(trigger)) {
    if (!state.after) {
      state.after = { trigger, day: state.day, until: state.day + state.afterDays };
      state.flags.aftermath = 1;
      if (state.nat) state.nat.phase = 7;
      logT(state, 'aftermath', { trigger });
      emit(state, { type: 'milestone', key: 'sim.news.aftermath_begins', params: { days: state.afterDays }, milestone: 'aftermath', trigger, sev: 'good', cine: 'aftermath' });
      return;
    }
    if (state.day < state.after.until) return;
    trigger = state.after.trigger;                         // the epilogue is over: judge the run as it stands now
  }
  const sd = forced || pickScripted(state, world, trigger, false);
  if (sd) {
    if (state.board && state.board.rules.defer) revealBoard(state, world);
    state.ended = { trigger, day: state.day, endingId: sd.id, tone: sd.tone, outcome: sd.outcome, custom: 1 };
    settleFixedObjectives(state, world, lostRun(trigger, sd));
    logT(state, 'end', { ending: sd.id, trigger });
    emit(state, { type: 'end', key: sd.titleKey || 'sim.ending.custom.title', title: sd.title, endingId: sd.id, tone: sd.tone, outcome: sd.outcome, trigger, sev: sd.tone === 'triumphant' || sd.tone === 'bittersweet' ? 'good' : 'critical', cine: 'ending' });
    return;
  }
  if (state.board && state.board.rules.defer) revealBoard(state, world);
  const id = trigger.startsWith('info_') ? infoEnding(state, trigger === 'info_timeout' ? 'timeout' : trigger) : guardEnding(classifyEnding(state, world, trigger), { ...magnitude(state, world), trigger }), e = ENDINGS[id] || INFO_ENDINGS[id];
  settleFixedObjectives(state, world, lostRun(trigger, e));
  state.ended = { trigger, day: state.day, endingId: id, tone: e.tone, outcome: e.outcome };
  logT(state, 'end', { ending: id, trigger });
  emit(state, { type: 'end', key: e.titleKey, endingId: id, tone: e.tone, outcome: e.outcome, trigger, sev: e.tone === 'triumphant' || e.tone === 'bittersweet' ? 'good' : 'critical', cine: 'ending' });
}

/** A run that ended in failure: nothing left open may be booked as achieved by default (round 6). */
const lostRun = (trigger, e) => LOSS_TRIGGERS.has(trigger) || e.outcome === 'catastrophe' || e.outcome === 'mandate_lost';
/** Why the game ended, in words the UI can show: { id, key, params, loss, early }. */
export function endTrigger(state, world) {
  if (!state.ended) return null;
  const id = state.ended.trigger, nat = state.nat, mg = magnitude(state, world), max = state.maxDays || DIFFICULTIES[state.config.difficulty].maxDays;
  const params = { day: state.ended.day };
  if (id === 'catastrophe') Object.assign(params, { deaths: Math.round(mg.deaths), limit: deathLimit(state), perMillion: Math.round(mg.deathsPerMillion) });
  else if (id === 'collapse') Object.assign(params, { days: nat ? 40 : 50, share: 35 });   // the rule: hospitals serving at least 35% of the population over capacity
  else if (id === 'ruin') params.days = 60;
  else if (id === 'fractured') params.days = 30;
  else if (id === 'no_confidence') params.days = 30;
  else if (id === 'split') params.days = 21;
  else if (id === 'timeout') params.days = max;
  return { id, key: 'sim.trigger.' + (TRIGGER_KEYS.includes(id) ? id : 'scripted'), params, loss: LOSS_TRIGGERS.has(id), early: state.ended.day < max && id !== 'timeout' };
}
export const TRIGGER_KEYS = ['catastrophe', 'collapse', 'mandate', 'no_confidence', 'split', 'ruin', 'fractured', 'resigned', 'timeout', 'extinct', 'eliminated', 'endemic', 'contained', 'scripted', 'record', 'info_cleared', 'info_harm', 'info_timeout'];

/** Weekly TRUE new infections against reported cases for the hardest-hit nodes (+ the rest), for the replay. */
function trueHistory(state, world, top = 12) {
  const th = state.thist, ch = state.chist, m = state.main;
  if (!th || !th.len) return null;
  const n = th.c.length, order = []; for (let i = 0; i < n; i++) if (m.cum[i] > 0 || m.rc[i] > 0) order.push(i);
  order.sort((a, b) => m.cum[b] - m.cum[a] || m.rc[b] - m.rc[a]);
  const len = th.len, k = th.step / ch.step;                // the two histories may have been halved a different number of times
  const rep = (i) => { const a = ch.c[i], out = new Array(len).fill(0); if (k >= 1) for (let q = 0; q < a.length; q++) { const t = Math.floor(q / k); if (t < len) out[t] += a[q]; } else for (let t = 0; t < len; t++) out[t] = a[Math.floor(t * k)] || 0; return out; };
  const nodes = order.slice(0, top).map((i) => ({ id: world.countries[i].id, infections: m.cum[i], reportedCases: m.rc[i], true: th.c[i].slice(0, len), reported: rep(i) }));
  const rest = { true: new Array(len).fill(0), reported: new Array(len).fill(0), nodes: Math.max(0, order.length - top) };
  for (const i of order.slice(top)) { const r = rep(i); for (let t = 0; t < len; t++) { rest.true[t] += th.c[i][t] || 0; rest.reported[t] += r[t]; } }
  return { stepDays: th.step, weeks: len, nodes, rest };
}
/** Harm done by the narrative alone, per million people exposed to it (deaths weigh most). */
function infoHarm(state, env) {
  const h = state.info.harm, pm = Math.max(1, state.info.popM || env.wc.totalPop / 1e6);
  return (h.deaths + 0.5 * h.violence) / pm + 4 * h.attrition;
}
function infoEnding(state, trigger) {
  if (trigger === 'info_harm') return 'phantom_panic';
  const info = state.info, me = state.meters;
  const over = state.nat && state.nat.alert && state.nat.alert.level >= 3;   // locked down against something that was not there
  return info.endHarm > 0.4 || info.nar.peak > 0.45 || over || me.cred < 0.4 || trigger === 'timeout' ? 'phantom_scars' : 'phantom_dispelled';
}
/** End conditions of the information layer. Returns true if it decided (or deferred) the ending. */
function checkEndInfo(state, world, env) {
  const info = state.info;
  info.endHarm = +infoHarm(state, env).toFixed(3);
  if (state.path.absent && ((info.endHarm > 1.5 && state.day >= 60) || state.meters.conf <= 0.02)) { finish(state, world, 'info_harm'); return true; }
  if (state.path.absent) {
    if (info.quiet >= 14 && state.day >= 30) finish(state, world, 'info_cleared');
    else if (state.day >= (state.maxDays || DIFFICULTIES[state.config.difficulty].maxDays)) finish(state, world, 'info_timeout');
    return true;                                           // there is no pathogen to go extinct: only the phantom can end the game
  }
  return false;
}

/** Nothing is circulating, but the story is not over: an exposure is still scheduled, or an information emergency is live. */
function dormant(state) {
  if (state.info && state.info.quiet === 0) return true;
  const ps = state.path.processes;
  if (ps) for (let k = 0; k < ps.length; k++) {
    const p = ps[k];
    if (p.kind === 'point' && p.releases.some((r) => r.day + (r.days || 1) > state.day)) return true;
    if (p.kind === 'reservoir' && p.rate > 0 && state.main.proc && state.main.proc[k] && state.main.proc[k].a > 5e-4 && (p.until === undefined || state.day < p.until)) return true;   // the animals still carry it
  }
  return false;
}
/** The death limit never arrives unannounced: the commander is told at half and at four fifths of it (round 6). */
function warnLimit(state, deaths) {
  if (state.era && state.era.replay) return;
  const lim = deathLimit(state), step = deaths >= 0.8 * lim ? 2 : deaths >= 0.5 * lim ? 1 : 0, c = state.endc;
  if (step > (c.warn || 0) && state.detect.detectDay >= 0) { c.warn = step; emit(state, { type: 'alert', key: 'sim.warn.death_limit', params: { pct: step === 2 ? 80 : 50, limit: lim }, sev: 'critical', warn: 'death_limit' }); }
}
/** Daily end-condition check (after everything else has advanced). */
export function checkEnd(state, world, env) {
  if (state.ended) return;
  if (state.after && state.day >= state.after.until) return finish(state, world, state.after.trigger);   // the epilogue always closes on time
  if (contentOf(state).xend.length && state.detect.detectDay >= 0) { const d = pickScripted(state, world, 'scripted', true); if (d) return finish(state, world, 'scripted', d); }
  if (state.info && (state.meters.conf > 0 || state.path.absent) && checkEndInfo(state, world, env)) return;
  if (state.nat) return checkEndNational(state, world, env);
  const m = state.main, st = state.stats, diff = DIFFICULTIES[state.config.difficulty], sc = state.path, c = state.endc;
  const detected = state.detect.detectDay >= 0, since = detected ? state.day - state.detect.detectDay : -1;
  warnLimit(state, m.tot.dead);
  if (m.tot.dead >= sc.catDeaths * diff.catMult && !held(state, 'catastrophe')) return finish(state, world, 'catastrophe');
  if (state.meters.conf <= 0 && !held(state, 'mandate')) return finish(state, world, 'mandate');
  if (detected) {
    c.quiet = m.tot.act === 0 && m.tot.hosp === 0 && !dormant(state) ? c.quiet + 1 : 0;
    if (c.quiet >= 10) return finish(state, world, 'extinct');
    let over = 0; const n = env.wc.n;
    if (m.tot.overload > 0) for (let i = 0; i < n; i++) if (m.occ[i] > 0.95) over += env.wc.pop[i];
    over /= env.wc.totalPop; if (over > st.peakOverPop) st.peakOverPop = over;
    c.collapse = over >= 0.35 ? c.collapse + 1 : Math.max(0, c.collapse - 2);
    if (c.collapse >= 50 && !held(state, 'collapse')) return finish(state, world, 'collapse');
    c.ruin = m.econ < 0.62 ? c.ruin + 1 : Math.max(0, c.ruin - 1);
    if (c.ruin >= 60 && !held(state, 'ruin')) return finish(state, world, 'ruin');
    c.frac = state.meters.sol <= 0.04 ? c.frac + 1 : 0;
    if (c.frac >= 30 && !held(state, 'fractured')) return finish(state, world, 'fractured');
    const perceived = m.tot.d7 + 0.3 * Math.max(0, state.dTrue7 - m.tot.d7);
    const calm = since >= 300 && perceived < Math.max(sc.deathRef * 0.12, 1) && perceived < st.peakD7 * 0.25 + 1 && m.tot.overload <= 2 && m.tot.str < 0.25
      && (m.tot.immune >= 0.45 || m.vax.ready || state.rtTrue < 1.05) && m.tot.t7 < st.peakT7 * 0.35 + 5;
    c.endemic = calm ? c.endemic + 1 : Math.max(0, c.endemic - 3);
    if (c.endemic >= 45) return finish(state, world, 'endemic');
  }
  if (m.tot.t7 > st.peakT7) st.peakT7 = m.tot.t7;
  if (state.day >= (state.maxDays || diff.maxDays)) return finish(state, world, 'timeout');
  return undefined;
}

/** National mode: the run is judged on the home territory; the world only matters through what it sends. */
function checkEndNational(state, world, env) {
  const nat = state.nat, a = nat.agg, m = state.main, st = state.stats, diff = DIFFICULTIES[state.config.difficulty], c = state.endc;
  if (m.tot.t7 > st.peakT7) st.peakT7 = m.tot.t7;
  warnLimit(state, a.dead);
  if (a.dead >= nat.catDeaths * diff.catMult && !held(state, 'catastrophe')) return finish(state, world, 'catastrophe');
  if (state.meters.conf <= 0 && !held(state, 'mandate')) return finish(state, world, 'mandate');
  nat.lyLow = meter(state, 'ly') < 8 ? nat.lyLow + 1 : 0;
  if (nat.lyLow >= 30 && !held(state, 'no_confidence')) return finish(state, world, 'no_confidence');
  nat.localLow = meter(state, 'local') < 12 ? nat.localLow + 1 : 0;
  if (nat.localLow >= 21 && !held(state, 'split')) return finish(state, world, 'split');
  if (state.detect.detectDay >= 0) {
    nat.collapse = a.overPop >= 0.35 ? nat.collapse + 1 : Math.max(0, nat.collapse - 2);
    if (a.overPop > st.peakOverPop) st.peakOverPop = a.overPop;
    if (nat.collapse >= 40 && !held(state, 'collapse')) return finish(state, world, 'collapse');
    nat.ruin = a.econ < 0.62 ? nat.ruin + 1 : Math.max(0, nat.ruin - 1);
    if (nat.ruin >= 60 && !held(state, 'ruin')) return finish(state, world, 'ruin');
    c.quiet = m.tot.act === 0 && m.tot.hosp === 0 && !dormant(state) ? c.quiet + 1 : 0;
    if (c.quiet >= 10) return finish(state, world, 'extinct');
    // eliminated at home and no longer threatened from outside (or protected against it)
    const worldQuiet = m.tot.r7 * 7 < 50 || m.tot.affected <= 2;
    if (nat.seen && nat.zeroDays >= 60 && a.act < 5 && (worldQuiet || a.vax >= 0.6)) return finish(state, world, 'eliminated');
    const since = nat.comDay >= 0 ? state.day - nat.comDay : -1;
    const calm = since >= 240 && a.d7 < Math.max(nat.deathRef * 0.12, 0.5) && a.over === 0 && a.str < 0.25 && a.r7 < nat.peakR7 * 0.35 + 2 && (a.vax >= 0.5 || state.rtTrue < 1.05 || nat.strategy === 'coexist');
    nat.endemic = calm ? nat.endemic + 1 : Math.max(0, nat.endemic - 3);
    if (nat.endemic >= 45) return finish(state, world, 'endemic');
  }
  if (state.day >= (state.maxDays || diff.maxDays)) return finish(state, world, 'timeout');
  return undefined;
}

// ------------------------------------------------------------------------------------------------ summary
const TONE_MULT = { triumphant: 1.06, bittersweet: 0.96, pyrrhic: 0.8, grim: 0.62, catastrophic: 0.42 };
const gradeOf = (x) => (x >= 88 ? 'S' : x >= 76 ? 'A' : x >= 64 ? 'B' : x >= 52 ? 'C' : x >= 40 ? 'D' : 'F');

export function summarize(state, world) {
  const m = state.main, sh = state.shadow, st = state.stats, me = state.meters, d = state.detect, f = state.flags;
  let endingId = state.ended ? state.ended.endingId : null, e = endingId ? endingDef(state, endingId) : null;
  if (!endingId) { const sd = pickScripted(state, world, 'timeout', false); if (sd) { endingId = sd.id; e = sd; } else { endingId = guardEnding(classifyEnding(state, world, 'timeout'), { ...magnitude(state, world), trigger: 'timeout' }); e = ENDINGS[endingId] || INFO_ENDINGS[endingId]; } }
  if (!e) e = { id: endingId, tone: state.ended.tone || 'bittersweet', outcome: state.ended.outcome || 'endemic', titleKey: 'sim.ending.custom.title', epilogueKey: 'sim.ending.custom.epilogue', roads: [] };   // content pack not attached
  const nat = state.nat || null;
  const saved = unforked(state) ? 0 : nat ? (nat.agg.shDead > 50 ? clamp(1 - nat.agg.dead / nat.agg.shDead, -1, 1) : 0.7 * clamp01(1 - (nat.agg.dead - nat.agg.shDead - 5) / 50))
    : sh.tot.dead > 200 ? clamp(1 - m.tot.dead / sh.tot.dead, -1, 1) : 0.7 * clamp01(1 - (m.tot.dead - sh.tot.dead - 20) / 200);   // round 6: a handful of deaths either way is noise, not a verdict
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
  if (nat) {                                              // judged at home: economy, trust and "equity" (coverage reached) of the own territory
    comp.economy = clamp01(((nat.minEcon > 1 ? nat.agg.econ : nat.minEcon) * 0.5 + nat.agg.econ * 0.5 - 0.7) / 0.28);
    comp.trust = clamp01((nat.agg.trust - 0.25) / 0.4);
    comp.equity = state.path.counter.vax || m.vax.ready ? clamp01(nat.agg.vax / 0.75) : 0.6;
    comp.credibility = clamp01((me.cred + (1 - nat.agg.info)) / 2);
    comp.speed = clamp01(1 - nat.alert.under / 30) * 0.5 + 0.5 * clamp01(1 - nat.overDays / 40);
  }
  const led = { candour: state.flags.gl_candour || 0, silence: state.flags.gl_silence || 0, equity: state.flags.gl_equity || 0, shortcuts: state.flags.gl_shortcuts || 0, favours: state.flags.gl_favours || 0, fallen: state.flags.gl_fallen || 0 };
  const hasLedger = Object.keys(state.flags).some((k) => k.startsWith('gl_'));
  if (hasLedger) {                                        // what was said and withheld, who was served first, what was cut
    const bal = (a, b) => (a - b) / (a + b + 4);           // ledger entries are running counters: use their balance
    comp.credibility = clamp01(comp.credibility + 0.15 * bal(led.candour, led.silence));
    comp.equity = clamp01(comp.equity + 0.15 * bal(led.equity, led.favours));
    comp.trust = clamp01(comp.trust - 0.1 * led.shortcuts / (led.shortcuts + 6));
  }
  const board = boardSummary(state);
  if (board) comp.calibration = clamp01(board.calibration / 100);
  for (const k of Object.keys(comp)) comp[k] = Math.round(comp[k] * 100) / 100;
  // since round 6: a component the run never tested is left out and the remaining weights are renormalised
  const sc = state.path, absent = !!sc.absent, hadVax = !!(sc.counter.vax || m.vax.ready);
  const scripted = !!state.board && !nat && state.objectives.core === 0;   // an investigation: the script sets the detection clock, the board scores the reading
  const tested = { lives: !absent, speed: !absent && !scripted, economy: true, trust: true, equity: hadVax, credibility: true, objectives: obTot > 0 };
  const weights = { ...GRADE_WEIGHTS };
  if (absent && state.info) {                              // no pathogen: the harm done by the story takes the place of lives saved
    comp.narrative = Math.round((0.5 * clamp01(1 - state.info.nar.peak / 0.6) + 0.5 * clamp01(1 - (state.info.endHarm || 0) / 1.5)) * 100) / 100;
    tested.narrative = true; weights.narrative = GRADE_WEIGHTS.lives;
  }
  let wSum = 0, acc = 0;
  for (const k of Object.keys(weights)) if (tested[k]) { wSum += weights[k]; acc += weights[k] * comp[k]; }
  const raw = 100 * acc / wSum;
  const gradeParts = Object.keys(weights).map((k) => ({ id: k, labelKey: 'sim.score.' + k, value: comp[k], tested: !!tested[k], weight: tested[k] ? Math.round(weights[k] / wSum * 1000) / 1000 : 0 }));
  if (board) gradeParts.push({ id: 'calibration', labelKey: 'sim.score.calibration', value: comp.calibration, tested: true, weight: 0.15 });
  const score = Math.round(clamp((board ? raw * 0.85 + 15 * comp.calibration : raw) * TONE_MULT[e.tone], 0, 100));
  const win = (e.outcome === 'contained' || e.outcome === 'endemic') && e.tone !== 'grim' && e.tone !== 'catastrophic';
  const ss = survSum(state);
  // the running ledger of an events pack (gl_* story flags) colours the coda and the credibility component
  let coda = win ? ((ss <= 4 || f.prep_cut || f.gl_missed_the_next) ? CODAS.second_pathogen : ((ss >= 10 && m.trust >= 0.5) || f.gl_next_generation ? CODAS.legacy : null)) : (e.tone === 'catastrophic' || e.tone === 'grim' ? CODAS.reckoning : null);
  if (hasLedger) {
    if (!win && (f.gl_accepted_verdict || f.gl_apologised)) coda = CODAS.verdict_accepted;
    else if (!win && f.gl_sacrificed_deputy) coda = CODAS.scapegoat;
    else if (f.gl_named_the_dead && (!coda || coda === CODAS.reckoning)) coda = CODAS.memorial;
    else if (win && f.gl_looked_again && coda !== CODAS.second_pathogen) coda = CODAS.looked_again;
    else if (win && !coda && led.silence >= 3 && led.silence > led.candour) coda = CODAS.quiet_files;
    else if (win && !coda && led.favours + led.shortcuts >= 6 && led.favours + led.shortcuts > led.equity) coda = CODAS.debts;
  }
  const medals = [];
  if (met === 3) medals.push('seven17');
  if (st.peakOverload === 0 && st.maxAffected > 0) medals.push('zero_overload');
  if (m.vax.given > 1e6 && equity >= 0.8 && led.favours <= Math.max(1, led.equity)) medals.push('equity_champion');
  if ((f.openData || led.candour >= 6) && !f.suppressed_safety && !f.redacted_report && led.silence * 4 <= led.candour) medals.push('truth_teller');
  if (st.vaxDay != null && d.detectDay >= 0 && st.vaxDay - d.detectDay <= 130 && f.ownVaccine) medals.push('hundred_days');
  if (win && st.daysDetected > 0 && st.strDays / st.daysDetected < 0.08 && st.coercion < 0.1) medals.push('light_touch');
  if (win && st.minTrust <= 1 && m.trust >= 0.55) medals.push('trusted');
  if (state.objectives.done >= 8 && state.objectives.failed === 0) medals.push('flawless');
  if (d.chk.team >= 0 && d.detectDay >= 0 && d.chk.team - d.detectDay <= 3) medals.push('first_responder');
  if (me.sol >= 0.8) medals.push('multilateralist');
  const keyDecisions = state.timeline.filter((x) => x.kind === 'decision' && x.major).slice(-12)
    .map((x) => ({ day: x.day, event: x.event, choice: x.choice, titleKey: x.titleKey, labelKey: x.labelKey, ...(x.hintKey ? { hintKey: x.hintKey } : {}), ...(x.why ? { why: x.why } : {}), country: x.ci >= 0 ? world.countries[x.ci].id : null }));
  for (const x of state.timeline) if (x.kind === 'action' && ['gov.pheic', 'vax.policy', 'npi.coordinate', 'travel.advisory', 'comms.transparency'].includes(x.type) && keyDecisions.length < 18)
    keyDecisions.push({ day: x.day, action: x.type, titleKey: `sim.action.${x.type}.name`, labelKey: x.policy ? `sim.vaxpol.${x.policy}.name` : x.posture ? `sim.posture.${x.posture}` : null, country: null });
  keyDecisions.sort((a, b) => a.day - b.day);
  const roadsNotTaken = (e.roads || []).map((id) => endingDef(state, id)).filter(Boolean).map((r) => ({ endingId: r.id, tone: r.tone, titleKey: r.titleKey || null, hintKey: r.hintKey || null, title: r.title, hint: r.hint }));
  const era = state.era || null, ho = era && era.historicalOutcome;
  // since round 6: what the result page should show. In a replay that is the position against the record, not an engine ending.
  let display = { endingId, titleKey: e.titleKey || null, title: e.title, tone: e.tone, source: 'ending' }, histVerdict = null;
  if (ho && era.replay) {
    const band = ho.band && Number.isFinite(ho.band.low) && Number.isFinite(ho.band.high) ? ho.band : null, reported = (band ? band.count : ho.count) === 'reported';
    const mine = reported ? (nat ? nat.agg.repD : m.tot.repD) : (nat ? nat.agg.dead : m.tot.dead);
    let v = 'nofigure';
    if (band) v = mine < band.low ? 'lower' : mine > band.high ? 'higher' : 'within';
    else if (Number.isFinite(ho.deaths)) { const lo = Number.isFinite(ho.low) ? ho.low : ho.deaths, hi = Number.isFinite(ho.high) ? ho.high : ho.deaths; v = mine < lo * 0.8 ? 'lower' : mine > hi * 1.25 ? 'higher' : 'within'; }
    const max = state.maxDays || DIFFICULTIES[state.config.difficulty].maxDays;
    const lost = !!state.ended && LOSS_TRIGGERS.has(state.ended.trigger) && endingId !== 'record_ends' && state.ended.day < max - 1;
    histVerdict = lost ? 'lost' : v;
    display = { endingId: 'hist.' + histVerdict, titleKey: 'sim.hist.end.' + histVerdict + '.title', tone: lost ? e.tone : v === 'higher' ? 'grim' : 'bittersweet', source: 'record', engineEndingId: endingId };
  }
  const top = [];
  for (let i = 0; i < world.countries.length; i++) if (m.D[i] > 0) top.push({ id: world.countries[i].id, deaths: m.D[i], infections: m.cum[i], reportedCases: m.rc[i], reportedDeaths: m.rd[i], shadowDeaths: sh.D[i] });
  top.sort((a, b) => b.deaths - a.deaths);
  return {
    ended: !!state.ended, won: win, endingId, tone: e.tone, outcome: e.outcome, endTrigger: endTrigger(state, world), magnitude: magnitude(state, world), trigger: state.ended?.trigger || null, titleKey: e.titleKey || null, epilogueKey: e.epilogueKey || null,
    ...(e.title ? { title: e.title } : {}), ...(e.epilogue ? { epilogue: e.epilogue } : {}),
    // since round 2
    ledger: hasLedger ? { ...led, hooks: Object.keys(f).filter((k) => k.startsWith('gl_') && !(k.slice(3) in led)).sort() } : null,
    aftermath: state.after ? { trigger: state.after.trigger, day: state.after.day, days: state.day - state.after.day } : null,
    info: infoSummary(state),
    reservoir: reservoirSummary(state), genomics: state.gen ? genomicsSummary(state, world) : null, handoff: handoffSummary(state, world),          // since round 5 (null when not in play)
    governance: nat ? nat.gov || 'central' : null,
    homeSeries: nat && state.hist.hInf ? { d: state.hist.d, w: state.hist.w, reported: state.hist.hRep, reportedDeaths: state.hist.hRepD, infections: state.hist.hInf, deaths: state.hist.hDth,
      counterfactualInfections: state.hist.hsInf, counterfactualDeaths: state.hist.hsDth } : null,
    trueHistory: trueHistory(state, world),
    historical: ho ? { year: era.year, verdict: histVerdict, outcome: ho, you: { deaths: m.tot.dead, reportedDeaths: m.tot.repD, cases: m.tot.cum, days: state.day },
      deathsRatio: ho.deaths > 0 ? Math.round(m.tot.dead / ho.deaths * 1000) / 1000 : null } : null,
    board,
    national: nat ? { home: nat.home, population: nat.pop, deaths: nat.agg.dead, reportedDeaths: nat.agg.repD, infections: nat.agg.cum, reportedCases: nat.agg.rep, counterfactualDeaths: nat.agg.shDead,
      deathsPerMillion: Math.round(nat.agg.dead * 1e7 / nat.pop) / 10, hospOverloadDays: nat.overDays, vaxCoverage: Math.round(nat.agg.vax * 1000) / 1000, trust: nat.agg.trust, economy: nat.agg.econ, minEconomy: nat.minEcon > 1 ? nat.agg.econ : nat.minEcon,
      strategy: nat.strategy, phase: nat.phase, closedDays: nat.closedDays, importedCaught: nat.impRep, briefings: nat.brief.held, briefingsMissed: nat.brief.missed,
      briefing: { total: nat.brief.held, inPerson: nat.brief.held - nat.brief.missed, delegated: nat.brief.missed }, peakBurnout: nat.peakBurn,
      meters: Object.fromEntries((state.mdefs || []).map((d) => [d.id, Math.round(state.flags[d.flag] ?? d.init)])) } : null,
    customMeters: state.mdefs && !nat ? Object.fromEntries(state.mdefs.map((d) => [d.id, Math.round(state.flags[d.flag] ?? d.init)])) : null,
    coda: coda ? { ...coda } : null,
    display, grade: gradeOf(score), score, gradeParts, scoreMult: DIFFICULTIES[state.config.difficulty].scoreMult, components: comp,
    days: state.day, config: { ...state.config },
    deaths: nat ? { actual: nat.agg.dead, counterfactual: nat.agg.shDead, reported: nat.agg.repD, world: m.tot.dead } : { actual: m.tot.dead, counterfactual: sh.tot.dead, reported: m.tot.repD },
    infections: { actual: m.tot.cum, counterfactual: sh.tot.cum, reported: m.tot.rep },
    livesSaved: nat ? Math.round(nat.agg.shDead - nat.agg.dead) : Math.round(sh.tot.dead - m.tot.dead), savedFrac: Math.round(saved * 1000) / 1000,
    sevenOneSeven: t717,
    counterfactual: counterfactual(state, nat ? nat.agg.dead : m.tot.dead, nat ? nat.agg.shDead : sh.tot.dead),
    replay: state.era && state.era.replay ? { until: state.era.replay, censures: { ...(st.censure || {}) } } : null,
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
