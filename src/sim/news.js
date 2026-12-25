// News ticker, advisor hints and history series (main world line). Emits keys + params only.
import { HOOKS } from './events.js';
import { rnd, rndPick } from './rng.js';
import { NPI_COUNT } from './catalogs.js';
import { researchSlots, activeResearch } from './tech.js';
import { clamp, emit, throttle, countryParam, logT } from './util.js';

const CASE_STEPS = [100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
const DEATH_STEPS = [10, 100, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8];
const VAX_STEPS = [0.01, 0.1, 0.25, 0.5, 0.7];

/** Growth-rate based R_t from the two reported-case EMAs (τ = 7 and 21 days). */
export function rtFromEmas(r7, r21, serial) {
  if (!(r21 > 0.05) || !(r7 > 0)) return null;
  const ratio = Math.min(2.6, r7 / r21);
  const r = (ratio - 1) / (21 - 7 * ratio);
  return clamp(1 + r * serial, 0, 9);
}

export function stepNews(state, world, env) {
  const m = state.main, n = env.wc.n, wc = env.wc, cn = state.cn, day = state.day;
  const hm = state.nat ? state.nat.hm : null;
  let r21 = 0;
  for (let i = 0; i < n; i++) {
    r21 += m.r21[i];
    const far = hm !== null && !hm[i];                     // national mode: the world is background, only its giants make the news
    const big = far ? wc.pop[i] > 8e7 : hm !== null ? wc.pop[i] > 4e5 : wc.pop[i] > 1.5e7; let bits = cn[i];
    const P = () => ({ country: countryParam(world, i) });
    if (!(bits & 1) && m.rc[i] > 0) { bits |= 1; if (!far || big) emit(state, { type: 'news', key: 'sim.news.first_case', params: P(), ci: i, sev: 'warn', pulse: 'alert' }); }
    if (!(bits & 2) && m.rc[i] >= 1000) { bits |= 2; if (big) emit(state, { type: 'news', key: 'sim.news.country_cases', params: { ...P(), n: 1000 }, ci: i, sev: 'info' }); }
    if (!(bits & 4) && m.rc[i] >= 1e5) { bits |= 4; if (!far || big) emit(state, { type: 'news', key: 'sim.news.country_cases', params: { ...P(), n: 100000 }, ci: i, sev: 'warn' }); }
    if (!(bits & 8) && m.occ[i] > 1) { bits |= 8; if (far ? big : wc.pop[i] > (hm ? 2e5 : 4e6)) emit(state, { type: 'news', key: 'sim.news.hospital_overload', params: P(), ci: i, sev: 'critical', pulse: 'alert' }); }
    else if ((bits & 8) && m.occ[i] < 0.7) bits &= ~8;
    const sh = m.npi[i * NPI_COUNT + 7], bd = m.npi[i * NPI_COUNT + 9];
    if (!(bits & 16) && sh >= 2) { bits |= 16; if (big && (far || hm === null)) emit(state, { type: 'news', key: 'sim.news.lockdown_on', params: P(), ci: i, sev: 'warn' }); }
    else if ((bits & 16) && sh === 0) { bits &= ~16; if (big && (far || hm === null)) emit(state, { type: 'news', key: 'sim.news.lockdown_off', params: P(), ci: i, sev: 'info' }); }
    if (!(bits & 32) && bd >= 2) { bits |= 32; if (wc.pop[i] > 4e7 && (!far || big)) emit(state, { type: 'news', key: 'sim.news.border_closed', params: P(), ci: i, sev: 'info' }); }
    else if ((bits & 32) && bd === 0) bits &= ~32;
    if ((bits & 1) && !(bits & 64) && m.rc[i] > 50 && m.r7[i] === 0 && m.r21[i] < 0.02) { bits |= 64; if (!far || big) emit(state, { type: 'news', key: 'sim.news.country_cleared', params: P(), ci: i, sev: 'good', pulse: 'success' }); }
    else if ((bits & 64) && m.r7[i] > 1) { bits &= ~64; if (!far || big) emit(state, { type: 'news', key: 'sim.news.country_resurgence', params: P(), ci: i, sev: 'warn', pulse: 'alert' }); }
    if (m.conX[i] === day - 1 && !(bits & 128)) { bits |= 128; if (!far || big) emit(state, { type: 'news', key: 'sim.news.coverup_exposed', params: P(), ci: i, sev: 'warn' }); }
    cn[i] = bits;
  }
  state.r21 = r21;
  const rt = rtFromEmas(m.tot.r7, r21, state.path.serial);
  state.rtEst = rt == null ? null : Math.round(rt * 100) / 100;
  const gm = state.gm;
  while (gm.c < CASE_STEPS.length && m.tot.rep >= CASE_STEPS[gm.c]) emit(state, { type: 'news', key: 'sim.news.global_cases', params: { n: CASE_STEPS[gm.c++] }, sev: gm.c > 3 ? 'warn' : 'info' });
  while (gm.d < DEATH_STEPS.length && m.tot.repD >= DEATH_STEPS[gm.d]) emit(state, { type: 'news', key: 'sim.news.global_deaths', params: { n: DEATH_STEPS[gm.d++] }, sev: gm.d > 2 ? 'critical' : 'warn' });
  while (gm.v < VAX_STEPS.length && m.tot.vaxed >= VAX_STEPS[gm.v] && !state.path.counter.vax) emit(state, { type: 'news', key: 'sim.news.vax_coverage', params: { pct: Math.round(VAX_STEPS[gm.v++] * 100) }, sev: 'good' });
  for (const st of m.strains) {
    if (st.id === 0 || !st.det || st.agent || state.annStrains.includes(st.id)) continue;   // unrelated agents are announced by milestones.js
    state.annStrains.push(st.id); state.stats.variants++;
    emit(state, { type: 'variant', key: 'sim.news.variant_detected', params: { n: st.id, country: countryParam(world, st.ci) }, ci: st.ci, strain: st.id, sev: 'critical', cine: 'variant' });
    logT(state, 'variant', { strain: st.id, ci: st.ci });
    if (!state.events.queue.some((q) => q.id === 'voc')) state.events.queue.push({ id: 'voc', day: day + 2, ci: -1 });
  }
  if (state.detect.detectDay >= 0 && day % 5 === 0 && rnd(state.rng) < 0.45) ticker(state, world);
  advisors(state, world, env);
}

const TICKERS = [
  ['markets', (s) => s.main.econ < 0.9], ['supply', (s) => s.main.econ < 0.82], ['schools', (s) => s.main.tot.str > 0.25], ['fatigue', (s) => s.main.tot.str > 0.3 && s.stats.daysDetected > 150],
  ['rumors', (s) => s.main.infodemic > 0.2], ['heroes', (s) => s.main.tot.hosp > 2000], ['science', (s) => activeResearch(s).length > 0], ['travel', (s) => s.main.tot.affected > 5],
  ['calm', (s) => s.main.tot.r7 < s.stats.peakR7 * 0.3 && s.stats.peakR7 > 100], ['panic', (s) => s.main.tot.d7 > s.path.deathRef * 0.3], ['solidarity', (s) => s.meters.sol > 0.7],
  ['blame', (s) => s.meters.sol < 0.35], ['vaccine_queue', (s) => s.main.vax.ready && s.main.tot.vaxed < 0.3], ['memorial', (s) => s.main.tot.repD > 1e4],
];
function ticker(state) {
  const ok = TICKERS.filter(([, f]) => f(state));
  if (!ok.length) return;
  const [id] = rndPick(state.rng, ok);
  if (throttle(state, 'tk:' + id, 45)) emit(state, { type: 'news', key: 'sim.ticker.' + id, sev: 'flavor' });
}

const since = (s) => (s.detect.detectDay >= 0 ? s.day - s.detect.detectDay : -1);
const survSum = (s) => s.surv.ebs + s.surv.sentinel + s.surv.labnet + s.surv.genomics + s.surv.wastewater + s.surv.border;
const hot = (s) => { const m = s.main; let b = -1; for (let i = 0; i < m.r7.length; i++) if (m.r7[i] > 5 && (b < 0 || m.r7[i] > m.r7[b])) b = i; return b; };
const C = (w, i) => ({ country: countryParam(w, i) });
// [id, who, cooldown days, cond(state, world) → params | true | falsy]
const ADVICE = [
  ['invest_surveillance', 'epi', 40, (s) => since(s) < 0 && s.day > 8 && survSum(s) + s.builds.length < 2],
  ['verify_signal', 'epi', 12, (s, w) => { const g = s.signals.find((x) => x.st === 'new' && s.day - x.day >= 2); return g && C(w, g.ci); }],
  ['deploy_now', 'epi', 15, (s, w) => since(s) >= 2 && !s.teams.some((t) => t.st !== 'idle') && s.main.tot.act > 0 && C(w, s.detect.originSeen >= 0 ? s.detect.originSeen : s.main.origin)],
  ['sequence_now', 'epi', 25, (s) => since(s) >= 3 && s.know.seq < 0 && !s.tech['gen.seq']],
  ['rt_rising', 'epi', 30, (s) => s.rtEst > 1.3 && s.main.tot.r7 > 80 && { rt: s.rtEst }],
  ['beyond_tracing', 'epi', 60, (s, w) => { const i = hot(s); return i >= 0 && s.main.r7[i] > env0(w).capTrace[i] * s.main.g.capMul * 3 && C(w, i); }],
  ['variant_update', 'epi', 60, (s) => s.main.vax.ready && s.vaxEscape > 0.15 && !s.tech['vx.update']?.st?.startsWith('act')],
  ['endgame', 'epi', 60, (s) => since(s) > 30 && s.main.tot.r7 * 7 < 40 && s.main.tot.r7 > 0 && s.stats.peakR7 > 20],
  ['ring', 'epi', 60, (s) => s.main.vax.ready && s.path.counter.vax && s.main.tot.r7 * 7 < 3000 && s.main.tot.r7 > 1 && !s.teams.some((t) => t.task === 'ring')],
  ['route', 'epi', 9999, (s) => s.main.known && s.know.identified && { route: '@sim.route.' + mainRoute(s.path) }],
  ['funds_low', 'logistics', 40, (s) => s.res.funds < 35],
  ['idle_teams', 'logistics', 25, (s) => since(s) > 5 && s.main.tot.act > 20 && s.teams.filter((t) => t.st === 'idle').length >= 2 && { n: s.teams.filter((t) => t.st === 'idle').length }],
  ['overload', 'logistics', 30, (s, w) => { const m = s.main; for (let i = 0; i < m.occ.length; i++) if (m.occ[i] > 1 && m.xBeds[i] === 0 && w.countries[i].pop > 5e6) return C(w, i); return null; }],
  ['cold_chain', 'logistics', 90, (s) => s.main.vax.ready && s.main.vax.cold < 0.6 && s.main.vax.given > 1e6],
  ['scale_mfg', 'logistics', 60, (s) => s.main.vax.ready && !s.tech['mfg.scale1'] && !s.path.counter.vax],
  ['research_idle', 'logistics', 45, (s) => since(s) > 10 && activeResearch(s).length < researchSlots(s) && s.res.funds > 80],
  ['infodemic', 'comms', 45, (s) => s.main.infodemic > 0.25 && s.surv.rumor < 2 && { pct: Math.round(s.main.infodemic * 100) }],
  ['trust_falling', 'comms', 60, (s) => since(s) > 20 && s.main.trust < 0.4],
  ['brief_overdue', 'comms', 35, (s) => since(s) > 3 && (s.cd['a:comms.briefing'] === undefined || s.day - s.cd['a:comms.briefing'] > 30)],
  ['fatigue', 'comms', 60, (s, w) => { const m = s.main; let b = -1; for (let i = 0; i < m.fat.length; i++) if (m.fat[i] > 0.5 && w.countries[i].pop > 1e7 && (b < 0 || m.fat[i] > m.fat[b])) b = i; return b >= 0 && C(w, b); }],
  ['pheic', 'diplomat', 30, (s) => since(s) > 5 && s.main.tot.affected >= 5 && s.pheic.declared < 0 && { n: s.main.tot.affected }],
  ['under_reporting', 'diplomat', 50, (s, w) => { if (s.surv.ebs < 1) return null; const m = s.main; for (let i = 0; i < m.con.length; i++) if (m.con[i] && m.cum[i] > 200) return C(w, i); return null; }],
  ['solidarity_low', 'diplomat', 80, (s) => s.meters.sol < 0.3],
  ['donor_conference', 'diplomat', 60, (s) => since(s) > 10 && s.res.funds < 90 && (s.cd['a:gov.donor'] === undefined || s.day - s.cd['a:gov.donor'] >= 120)],
  ['mandate_risk', 'diplomat', 40, (s) => s.meters.conf < 0.3 && { pct: Math.round(s.meters.conf * 100) }],
  ['lockdown_cost', 'diplomat', 70, (s) => s.main.econ < 0.86 && s.main.tot.str > 0.35],
];
let envRef = null;
const env0 = () => envRef;
export function mainRoute(sc) { let b = 'resp', v = -1; for (const k of Object.keys(sc.routes)) if (sc.routes[k] > v) { v = sc.routes[k]; b = k; } return b; }

const NAT_SKIP_ADVICE = new Set(['deploy_now', 'idle_teams', 'research_idle', 'pheic', 'donor_conference', 'under_reporting', 'brief_overdue', 'solidarity_low', 'cold_chain', 'scale_mfg']);
function advisors(state, world, env) {
  if (state.day - (state.cd.adv ?? -99) < 2) return;
  envRef = env.wc;
  const n = ADVICE.length, start = state.day % n;
  for (let q = 0; q < n; q++) {
    const [id, who, cdDays, cond] = ADVICE[(start + q) % n];
    if (state.nat && NAT_SKIP_ADVICE.has(id)) continue;
    const last = state.cd['adv:' + id];
    if (last !== undefined && state.day - last < cdDays) continue;
    const res = cond(state, world);
    if (!res) continue;
    state.cd['adv:' + id] = state.day; state.cd.adv = state.day;
    emit(state, { type: 'advisor', who, key: 'sim.adv.' + id, params: res === true ? {} : res, sev: 'info' });
    return;
  }
}

// ------------------------------------------------------------------------------------------------ history
const H_KEYS = ['rep', 'repD', 'inf', 'dth', 'sInf', 'sDth', 'rt', 'str', 'tru', 'eco', 'conf', 'info', 'act', 'vax'];
export function newHistory() { const h = { d: [], w: [] }; for (const k of H_KEYS) h[k] = []; return h; }

export function recordHistory(state, world, env) {
  const h = state.hist, m = state.main, sh = state.shadow, r3 = (x) => Math.round(x * 1000) / 1000;
  h.d.push(state.day); h.w.push(1);
  h.rep.push(m.tot.newRep); h.repD.push(m.tot.newRepD); h.inf.push(m.tot.newInf); h.dth.push(m.tot.newD);
  h.sInf.push(sh.tot.newInf); h.sDth.push(sh.tot.newD); h.rt.push(r3(state.rtTrue)); h.str.push(r3(m.tot.str));
  h.tru.push(r3(m.trust)); h.eco.push(r3(m.econ)); h.conf.push(r3(state.meters.conf)); h.info.push(r3(m.infodemic));
  h.act.push(m.tot.act); h.vax.push(r3(m.tot.vaxed));
  // since round 2 — national mode: the same series for the home country alone (h* = home, hs* = home in the shadow world)
  if (state.nat) {
    const l = HOOKS.homeList(state, world), z = () => new Array(h.d.length - 1).fill(0);
    if (!h.hInf) { h.hRep = z(); h.hRepD = z(); h.hInf = z(); h.hDth = z(); h.hsInf = z(); h.hsDth = z(); state.hlast = [0, 0, 0, 0, 0, 0]; for (const i of l) { const q = state.hlast; q[0] += m.rc[i]; q[1] += m.rd[i]; q[2] += m.cum[i]; q[3] += m.D[i]; q[4] += sh.cum[i]; q[5] += sh.D[i]; } }
    const cur = [0, 0, 0, 0, 0, 0], q = state.hlast;
    for (const i of l) { cur[0] += m.rc[i]; cur[1] += m.rd[i]; cur[2] += m.cum[i]; cur[3] += m.D[i]; cur[4] += sh.cum[i]; cur[5] += sh.D[i]; }
    h.hRep.push(cur[0] - q[0]); h.hRepD.push(cur[1] - q[1]); h.hInf.push(cur[2] - q[2]); h.hDth.push(cur[3] - q[3]); h.hsInf.push(cur[4] - q[4]); h.hsDth.push(cur[5] - q[5]);
    state.hlast = cur;
  }
  if (h.d.length > 460) compactHistory(h, 240);
  // per-country weekly reported cases (for country panels)
  if (state.day % state.chist.step === 0) {
    const ch = state.chist, n = env.wc.n;
    for (let i = 0; i < n; i++) { ch.c[i].push(m.rc[i] - ch.last[i]); ch.last[i] = m.rc[i]; }
    ch.len++;
    // since round 2: the TRUE weekly new infections per node, for the after-action replay (never shown in getView)
    const th = state.thist || (state.thist = { step: ch.step, len: 0, c: Array.from({ length: n }, () => []), last: m.cum.slice() });
    if (state.day % th.step === 0) {
      for (let i = 0; i < n; i++) { th.c[i].push(m.cum[i] - th.last[i]); th.last[i] = m.cum[i]; }
      th.len++;
      if (th.len > 64) { for (let i = 0; i < n; i++) { const a = th.c[i], b = []; for (let k = 0; k + 1 < a.length; k += 2) b.push(a[k] + a[k + 1]); th.c[i] = b; } th.len = th.c[0].length; th.step *= 2; }
    }
    if (ch.len > 96) { for (let i = 0; i < n; i++) { const a = ch.c[i], b = []; for (let k = 0; k + 1 < a.length; k += 2) b.push(a[k] + a[k + 1]); ch.c[i] = b; } ch.len = ch.c[0].length; ch.step *= 2; }
  }
}

/** Merge the oldest `count` daily entries into 7-day buckets (values become per-day means; `w` holds bucket width). */
export function compactHistory(h, count) {
  let first = 0; while (first < h.w.length && h.w[first] > 1) first++;
  const end = Math.min(h.d.length, first + count);
  if (end - first < 14) return;
  const KEYS = Object.keys(h).filter((k) => k !== 'd' && k !== 'w');
  const out = { d: [], w: [] }; for (const k of KEYS) out[k] = [];
  for (let i = first; i < end; i += 7) {
    const j = Math.min(end, i + 7), len = j - i;
    out.d.push(h.d[i]); out.w.push(len);
    for (const k of KEYS) { let s = 0; for (let q = i; q < j; q++) s += h[k][q]; out[k].push(Math.round(s / len * 1000) / 1000); }
  }
  for (const k of ['d', 'w', ...KEYS]) h[k].splice(first, end - first, ...out[k]);
}
export { H_KEYS };
