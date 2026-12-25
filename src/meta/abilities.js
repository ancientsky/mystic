// Commander abilities: eight competencies of outbreak response, each scored 0–100 for a run. Pure and deterministic.
// The formulas are written out in docs/META_API.md. In one line:
//     score = 100 · quality · (floor + (1 − floor) · effort)
// quality = weighted mean of the parts the run has data for; effort = how many separate weeks the player worked on it.
// An outcome nobody worked for is worth at most `floor`. An ability a run could not test is null, never zero.
export const ABILITIES = ['detect', 'reason', 'comms', 'care', 'science', 'govern', 'equity', 'crisis'];
export const ABILITY_ICON = { detect: 'radar', reason: 'search', comms: 'mic', care: 'hospital', science: 'microscope', govern: 'handshake', equity: 'scales', crisis: 'clock' };
/** What a result is worth without any work behind it. Lowest where the work is the ability. */
export const FLOOR = { detect: 0.35, reason: 0.35, comms: 0.3, care: 0.35, science: 0.25, govern: 0.15, equity: 0.4, crisis: 0.12 };
/** Separate weeks with an order in this field that count as full effort (fewer in a short run). */
export const TARGET = { detect: 6, reason: 5, comms: 8, care: 7, science: 6, govern: 6, equity: 4, crisis: 8 };

const fin = Number.isFinite; const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
/** 1 at `good` or better, 0 at `bad` or worse, straight line between; null without a number. */
export const ramp = (v, good, bad) => (fin(v) ? clamp((v - bad) / (good - bad)) : null);
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const ratio = (a, b) => (fin(a) && fin(b) && a + b > 0 ? a / (a + b) : null);

/** Which orders are work in which field. A prefix ending in '.' matches the family. */
const FIELD = {
  detect: ['surv.', 'intel.', 'team.deploy', 'info.verify', 'rsv.test', 'rsv.lookback', 'nat.supply.tests', 'nat.border.testing', 'nat.trace.'],
  reason: ['intel.', 'team.deploy', 'board.', 'info.verify', 'rsv.test', 'rsv.lookback', 'nat.trace.'],
  comms: ['comms.', 'nat.brief', 'rsv.advise', 'info.statement', 'info.rebut', 'info.prebunk', 'info.counter', 'info.takedown'],
  care: ['hs.', 'nat.iso.', 'nat.beds.', 'nat.supply.', 'vax.campaign', 'info.restore', 'info.downtime'],
  science: ['rd.', 'vax.', 'nat.vax.', 'rsv.vax'],
  govern: ['gov.', 'nat.local.', 'nat.ly.', 'nat.budget.', 'nat.strategy', 'npi.coordinate', 'rsv.', 'surv.support'],
  equity: ['vax.policy', 'vax.campaign', 'gov.donor', 'npi.fund', 'comms.community', 'surv.support', 'nat.relief', 'nat.iso.compensate', 'nat.vax.priority', 'nat.border.crew', 'nat.supply.ration'],
  crisis: ['npi.', 'travel.', 'team.deploy', 'hs.surge', 'nat.alert', 'nat.border.', 'nat.strategy', 'gov.pheic', 'rsv.ban', 'rsv.cull', 'info.contain', 'info.quarantine'],
};
const inField = (type, id) => typeof type === 'string' && FIELD[id].some((p) => (p.endsWith('.') ? type.startsWith(p) : type === p));
/** Campaign packs use their own order names (tw.*, us.* …): they count towards the field their category or name suggests. */
const GUESS = [[/^cyber\.(lv\.(counter|prebunk|takedown|deny)|say)/, 'comms'], [/^cyber\.(lv\.(callback|records|coc|poison)|ch\.)/, 'reason'], [/^cyber\.lv\.(sentinel|field|auth|cert)/, 'detect'], [/^cyber\.lv\.(platform|regulator|phone)/, 'govern'], [/^cyber\.lv\.(protect|hold)/, 'equity'], [/^cyber\.inc\.hosp/, 'care'], [/brief|rumou?r|press|statement|hotline|comm/, 'comms'], [/test|surv|screen|sentinel|sewage|lab/, 'detect'], [/trace|investig|interview/, 'reason'], [/bed|ward|oxygen|nurse|hosp|iso/, 'care'], [/vax|vaccin|trial|drug|antivir/, 'science'], [/local|county|minist|council|summit|liaison|animal|farm|one_?health|wild/, 'govern'], [/relief|migrant|elder|remote|compens|tribe|ration/, 'equity']];
const KNOWN = new RegExp('^(' + ['surv', 'intel', 'team', 'npi', 'travel', 'hs', 'rd', 'vax', 'comms', 'gov', 'nat', 'board', 'info', 'rsv'].join('|') + ')\\.');
const FIELDS = new Map();
export const fieldsOf = (type) => { if (!FIELDS.has(type)) { if (FIELDS.size > 500) FIELDS.clear(); FIELDS.set(type, readFields(type)); } return FIELDS.get(type); };
const readFields = (type) => { const out = ABILITIES.filter((id) => inField(type, id)); if (!out.length && typeof type === 'string' && !KNOWN.test(type)) { const g = GUESS.find(([re]) => re.test(type)); out.push(g ? g[1] : 'crisis'); } return out; };

/** Which competence a decision exercises, read from its id and the option taken. Crisis decisions get every decision on top of this. */
const DECISION_WORDS = [
  ['comms', /press|rumou?r|leak|media|statement|brief|publish|candid|transparen|apolog|debunk|disinfo|pundit|report(er|age)|correction|dashboard|cross-post|sentence|debunk|deepfake|censor|first-message|panic|\.lt_|\.cb_|radio|name_system|miracle|cure/],
  ['equity', /migrant|elder|remote|tribe|tribal|indigen|stigma|relief|equity|poor|worker|prison|home_?less|care_?home|ltc|privacy|doxxed|vip|priority|compens|amnesty|dormitory|interpret|language|hakka|leprosy|interloper|\.f2_pe|\.f2_st|\.r_ea|voucher|donat/],
  ['care', /ward|bed|hosp|nurse|nursing|oxygen|triage|icu|ambul|hcw|picu|er$|dialysis|surge|steroid|medevac|backlog|capacity|mask|supply|clinic|psych|\.f2_ca|blackout/],
  ['science', /vax|vaccin|vaccine|trial|drug|sequence|sero|antivir|tamiflu|eua|aefi|autopsy|research/],
  ['govern', /county|mayor|minist|summit|council|farm|animal|cull|legis|budget|joint|hearing|\.co_|command|mandate|declare|who_|wha_|vet-|pets|dockers|turf|ally|neighbour|international|two_bureaus|h5_/],
  ['reason', /trace|source|origin|cluster|interview|chain|casefile|casedef|case_def|define|attribution|claim|verify|registry|\.f_|\.fd_|\.f2_|\.ec_|specimens|day-?\d/],
  ['detect', /test|screen|sentinel|sewage|wastewater|surveill|report|pcr|border|crew|cruise|port|airline|flight|checkin/],
];
const DECIDED = new Map();
const decisionField = (e) => { const k = `${e.event} ${e.choice}`; if (!DECIDED.has(k)) { if (DECIDED.size > 2000) DECIDED.clear(); const on = (x) => DECISION_WORDS.find(([, re]) => re.test(x))?.[0]; DECIDED.set(k, on(`${e.event}`) ?? on(`${e.choice}`) ?? 'crisis'); } return DECIDED.get(k); };

/** The numbers the formulas read, taken from a Summary (or a mid-run one) once. */
export function factsOf(s, { cases = [] } = {}) {
  const st = s?.stats ?? {}; const n = s?.national ?? null; const tl = Array.isArray(s?.timeline) ? s.timeline : []; const days = Math.max(0, s?.days ?? 0); const det = s?.sevenOneSeven?.detectDays;
  const orders = tl.filter((e) => e?.kind === 'action' && !/^cyber\.adj\./.test(e.type ?? '')); const decisions = tl.filter((e) => e?.kind === 'decision');
  const found = tl.find((e) => e?.kind === 'detected')?.day ?? (fin(det) ? Math.min(det, days) : null); const spread = (n?.infections ?? s?.infections?.actual ?? 0) > 0;
  const weeks = {}; for (const id of ABILITIES) weeks[id] = new Set();
  for (const e of orders) for (const id of fieldsOf(e.type)) weeks[id].add(Math.floor(e.day / 7));
  // a country's command centre and the story campaigns are led through decisions: each one is work in its field
  const led = !!(n || s?.campaign || s?.config?.campaign); const asked = {}; for (const id of ABILITIES) asked[id] = new Set(); if (led) for (const e of decisions) { asked[decisionField(e)].add(Math.floor(e.day / 7)); asked.crisis.add(Math.floor(e.day / 7)); }
  // answering what lands on the desk is work, but half as much as acting unasked
  const work = {}; for (const id of ABILITIES) work[id] = weeks[id].size + 0.5 * [...asked[id]].filter((w) => !weeks[id].has(w)).length;
  const acted = [...orders, ...decisions].map((e) => e.day); const respDays = found == null ? 0 : Math.max(0, days - found);
  return { s, st, n, tl, days, det, found, spread, orders, decisions, weeks, work, acted, led, respDays, cases: cases.filter((c) => fin(c?.pct)) };
}
/** Share of the two-week windows after detection in which the player did anything at all. */
function cadence(f) {
  if (f.found == null || f.respDays < 14) return null; const N = Math.min(26, Math.floor(f.respDays / 14)); const win = (l) => new Set(l.filter((e) => e.day >= f.found).map((e) => Math.floor((e.day - f.found) / 14)));
  const own = win(f.orders); const asked = win(f.decisions); let k = 0; for (let i = 0; i < N; i++) k += own.has(i) ? 1 : asked.has(i) ? (f.led ? 0.4 : 1) : 0; return k / N;
}
/** Reversals: measures turned up and then down again (or back) inside three weeks, in the same place. */
export function reversals(orders) {
  const RANK = { none: 0, vigilance: 1, targeted: 2, strict: 3, lockdown: 4 }; const last = {}; let n = 0; let seen = 0;
  for (const e of orders) {
    let k = null; let v = null;
    if (e.type === 'npi.posture' || e.type === 'npi.coordinate') { k = `p:${JSON.stringify(e.scope ?? e.country ?? '')}`; v = RANK[e.posture]; } else if (e.type === 'nat.alert' || e.type === 'nat.border.tier') { k = e.type; v = Number(e.level ?? e.tier); } else if (e.type === 'travel.advisory') { k = e.type; v = Number(e.level); }
    if (k === null || !fin(v)) continue; seen++; const p = last[k]; const dir = p ? Math.sign(v - p.v) : 0;
    if (p && dir && p.dir && dir !== p.dir && e.day - p.day <= 21) n++; last[k] = { v, day: e.day, dir: dir || p?.dir || 1 };
  }
  return { n, seen };
}

/** Coverage at home. What can be expected grows with the time vaccines have existed; before that there is nothing to judge. */
const vaxNat = (f) => { const h = f.s?.history; const i = h?.vax && h.d ? h.vax.findIndex((x) => x > 0.001) : -1; const day = i >= 0 ? h.d[i] : fin(f.st.vaxDay) && f.st.vaxDay > 0 ? f.st.vaxDay : null; if (day == null && !(f.n.vaxCoverage > 0.005)) return null; return f.days - (day ?? 0) < 45 && !(f.n.vaxCoverage > 0.05) ? null : clamp(f.n.vaxCoverage / (0.55 * clamp((f.days - (day ?? 0)) / 300, 0.4, 1))); };
/** part: [id, weight, value(f) → 0..1 or null, hidden?]. `hidden` parts read what only the epilogue may show, so a mid-run reading leaves them out. */
const M = (f) => f.s?.meters ?? {}; const sum717 = (f) => f.s?.sevenOneSeven ?? {};
const PARTS = {
  detect: [
    ['detectDays', 3, (f) => (f.led ? null : fin(f.det) ? ramp(f.det, 7, 50) : f.spread && f.days > 20 ? 0 : null), true],
    ['notify', 1, (f) => (f.n ? null : fin(f.det) ? ramp(sum717(f).notifyDays, 1, 15) ?? (f.respDays > 14 ? 0 : null) : null)], ['respond', 1, (f) => (fin(f.det) ? ramp(sum717(f).respondDays, 7, 35) ?? (f.respDays > 35 && !f.led ? 0 : null) : null)],
    ['visible', 1.5, (f) => { const a = f.n?.infections ?? f.s?.infections?.actual; const r = f.n?.reportedCases ?? f.s?.infections?.reported; return fin(a) && fin(r) && a >= 50 ? clamp(r / a / 0.4) : null; }, true], ['data', 2, (f) => ramp(f.n?.meters?.data, 90, 40)], ['signals', 1, (f) => (f.led && !(f.st.signalsVerified > 0) ? null : ratio(f.st.signalsVerified, f.st.signalsMissed)), true]],
  reason: [
    ['cases', 3, (f) => mean(f.cases.map((c) => clamp(c.pct)))], ['board', 3, (f) => (fin(f.s?.board?.calibration) ? ramp(f.s.board.calibration, 80, 0) : null), true],
    ['ident', 2, (f) => { const e = f.tl.find((x) => x.kind === 'identified'); return e ? ramp(e.day - (f.found ?? e.day), 7, 75) : f.found != null && f.respDays > 75 ? 0 : null; }],
    ['feeds', 2, (f) => { const a = (f.s?.info?.feeds ?? []).filter((x) => x.assessed !== 'unverified'); return a.length ? a.filter((x) => x.assessedCorrectly).length / Math.max(3, a.length) : null; }, true], ['animal', 1.5, (f) => (f.s?.reservoir ? (fin(f.s.reservoir.foundDay) && f.s.reservoir.foundDay >= 0 ? ramp(f.s.reservoir.foundDay, 45, 240) : 0) : null), true],
    ['source', 1, (f) => { const x = f.s?.flags ?? {}; return x.origin_probe || x.published_origin || x.sero || f.tl.some((e) => e.kind === 'tech_done' && e.tech === 'oh.source') ? 1 : null; }]],
  comms: [
    ['trust', 2.5, (f) => ramp(f.n?.trust ?? M(f).trust, 0.72, 0.25)], ['cred', 1.5, (f) => (f.n ? ramp(f.s?.components?.credibility, 0.95, 0.35) : ramp(M(f).credibility, 0.9, 0.3))], ['infodemic', 1, (f) => (f.n ? null : ramp(M(f).infodemic, 0.08, 0.7))],
    ['statement', 2, (f) => (fin(f.s?.info?.calibration) ? clamp(f.s.info.calibration / 100) : null), true], ['briefs', 1, (f) => { const n = f.n?.briefing; return n?.total > 0 ? clamp(n.inPerson / n.total) : null; }]],
  care: [
    ['overload', 3, (f) => (f.n ? ramp(f.n.hospOverloadDays, 0, 45) : fin(f.st.overloadDays) && f.found != null ? 0.5 * ramp(f.st.overloadDays, 0, 120) + 0.5 * ramp(f.st.peakOverPop ?? f.st.peakOverload / 60, 0, 0.12) : null)],
    ['lives', 2, (f) => livesOf(f), true], ['burnout', 1, (f) => ramp(f.n?.peakBurnout, 20, 90)]],
  science: [
    ['tech', 2, (f) => (fin(f.st.techDone) && !(f.led && !f.st.techDone && !f.orders.some((e) => /^rd\./.test(e.type))) ? clamp(f.st.techDone / clamp(f.days / 25, 2, 10)) : null)], ['vaxday', 2, (f) => (fin(f.st.vaxDay) && f.st.vaxDay > 0 && f.found != null ? ramp(f.st.vaxDay - f.found, 120, 560) : !f.led && f.respDays > 420 ? 0 : null)],
    ['vaxcov', 1.5, (f) => { if (f.n) return vaxNat(f); const v = f.st.vaccineCoverage; return fin(v) && (v > 0.005 || fin(f.st.vaxDay)) ? clamp(v / 0.55) : null; }], ['trials', 0.5, (f) => (f.st.trialsFailed > 0 || f.st.techDone > 0 ? ratio(f.st.techDone, f.st.trialsFailed) : null)]],
  govern: [
    ['goals', 1.5, (f) => (f.s?.board ? null : ratio(f.st.objectivesDone, f.st.objectivesFailed))], ['conf', 1, (f) => ramp(M(f).confidence, 0.7, 0.05)], ['sol', 1, (f) => (f.n ? null : ramp(M(f).solidarity, 0.85, 0.25))],
    ['local', 1.5, (f) => ramp(f.n?.meters?.local, 75, 20)], ['ly', 0.75, (f) => ramp(f.n?.meters?.ly, 70, 20)], ['intl', 0.75, (f) => ramp(f.n?.meters?.intl, 60, 10)],
    ['onehealth', 2, (f) => { const r = f.s?.reservoir; return r && r.counterfactual?.final > 0 ? ramp(r.actual?.final / r.counterfactual.final, 0.3, 1.05) : null; }, true], ['handoff', 1, (f) => (f.s?.handoff ? ratio(f.s.handoff.caught, f.s.handoff.missed) : null), true]],
  equity: [
    ['coverage', 2, (f) => (f.st.vaccineCoverage > 0.01 && f.st.coverageHighIncome > 0 && !f.n ? clamp(f.st.coverageLowIncome / f.st.coverageHighIncome) : null)], ['fair', 1.5, (f) => (!f.n && (!f.led || f.st.vaccineCoverage > 0.01) && fin(f.s?.components?.equity) ? clamp(f.s.components.equity) : null)],
    ['coercion', 1.5, (f) => (f.n ? ramp(f.n.closedDays / Math.max(30, f.days), 0.2, 1.4) : ramp(f.st.coercion ?? null, 0, 0.35))], ['privacy', 1, (f) => ramp(f.n?.meters?.priv, 15, 70)], ['ledger', 1.5, (f) => { const l = f.s?.ledger; return l ? ratio((l.equity ?? 0) + (l.candour ?? 0), (l.shortcuts ?? 0) + (l.silence ?? 0) + (l.favours ?? 0)) : null; }],
    ['censure', 2, (f) => { const c = f.s?.replay?.censures; return c ? 1 / (1 + Object.values(c).reduce((a, b) => a + (Number(b) || 0), 0)) : null; }]],
  crisis: [
    ['first', 2, (f) => { if (f.found == null) return null; const d = (f.led ? f.orders.map((e) => e.day) : f.acted).filter((x) => x >= f.found); return d.length ? ramp(Math.min(...d) - f.found, 2, 28) : f.respDays > 5 ? 0 : null; }], ['cadence', 2.5, cadence],
    ['flips', 1, (f) => { const r = reversals(f.orders); return r.seen >= 2 ? ramp(r.n, 0, 6) : null; }], ['lives', 2, (f) => livesOf(f), true], ['deadline', 1.5, (f) => { const c = f.cases.filter((x) => x.clock); return c.length ? mean(c.map((x) => (x.timedOut ? 0 : 1))) : null; }]],
};
/** Lives saved against the world without you. "On a par with doing nothing" is worth little; worse is worth nothing. */
function livesOf(f) { const v = f.s?.counterfactual?.verdict; if (v === 'worse') return 0; if (v === 'noise' || v === 'identical') return 0.2; const x = f.s?.components?.lives ?? f.s?.savedFrac; return fin(x) ? clamp(x) : null; }
export const PART_IDS = [...new Set(Object.values(PARTS).flatMap((l) => l.map((p) => p[0])))];
export const partsOf = (id) => PARTS[id].map(([pid, w, , hidden]) => ({ id: pid, w, hidden: !!hidden }));

/** Effort 0..1: separate weeks of work, a little for decisions taken, and case-file investigations for reasoning. */
export function effortOf(f, id) {
  // led runs have fewer orders to give and many decisions to take; the target shrinks, and holding the chair counts a little everywhere
  const want = clamp(TARGET[id] * (f.led ? 0.6 : 1), 2, Math.max(2, Math.ceil(f.days / 21))); let e = f.work[id] / want;
  const taken = clamp(f.decisions.length / clamp(f.days / 20, 4, 14));
  if (id === 'crisis') e = 0.65 * clamp(e) + 0.45 * taken; else e += (f.led ? 0.2 : 0.15) * taken;
  if (id === 'reason') e += f.cases.length * 0.45;
  return clamp(e);
}

/** → { [ability]: { score|null, quality, effort, parts: [{ id, v, w }], loss } } · loss = where most points went: a part id or 'effort' */
export function scoreAbilities(s, { cases = [], fog = false } = {}) {
  const f = factsOf(s, { cases }); const out = {};
  for (const id of ABILITIES) {
    const parts = []; for (const [pid, w, fn, hidden] of PARTS[id]) { if (fog && hidden) continue; let v = null; try { v = fn(f); } catch { v = null; } if (fin(v)) parts.push({ id: pid, v: clamp(v), w }); }
    const W = parts.reduce((a, p) => a + p.w, 0); const effort = effortOf(f, id); if (!W || (f.days < 1 && !f.cases.length)) { out[id] = { score: null, quality: null, effort, parts, loss: null }; continue; }
    // reasoning that was never tested on a case, a hypothesis board or a suspect data feed tops out at 85
    const cap = id === 'reason' && !fog && !parts.some((p) => ['cases', 'board', 'feeds', 'animal'].includes(p.id)) ? 0.85 : id === 'equity' && f.led && !parts.some((p) => ['coverage', 'fair', 'ledger', 'censure'].includes(p.id)) ? 0.85 : 1;
    const quality = cap * parts.reduce((a, p) => a + p.w * p.v, 0) / W; const k = FLOOR[id] + (1 - FLOOR[id]) * effort;
    let loss = 'effort'; let most = quality * (1 - k); for (const p of parts) { const x = (p.w / W) * (1 - p.v) * k; if (x > most + 1e-9) { most = x; loss = p.id; } }
    out[id] = { score: Math.round(100 * clamp(quality * k)), quality, effort, parts, loss: most < 0.03 ? null : loss };
  }
  return out;
}
/** A case file played on its own tests reasoning, decisions against the clock and, where the case keeps a trust score, communication. */
export function scoreCase(c) {
  const out = Object.fromEntries(ABILITIES.map((id) => [id, { score: null, quality: null, effort: 0, parts: [], loss: null }])); if (!c) return out;
  const put = (id, parts) => { const p = parts.filter((x) => fin(x.v)).map((x) => ({ ...x, v: clamp(x.v) })); if (!p.length) return; const W = p.reduce((a, x) => a + x.w, 0); const q = p.reduce((a, x) => a + x.w * x.v, 0) / W; const worst = [...p].sort((a, b) => b.w * (1 - b.v) - a.w * (1 - a.v))[0]; out[id] = { score: Math.round(100 * q), quality: q, effort: 1, parts: p, loss: worst.v < 0.97 ? worst.id : null }; };
  const TONE = { triumphant: 1, bittersweet: 0.8, pyrrhic: 0.6, grim: 0.35, catastrophic: 0.1 }; const tone = TONE[c.tone] ?? null;
  put('reason', [{ id: 'cases', v: c.maxScore > 0 ? c.score / c.maxScore : c.pct, w: 4 }, { id: 'outcome', v: tone, w: 1 }]);
  put('crisis', [{ id: 'outcome', v: tone, w: 2 }, { id: 'deadline', v: c.clock || c.timedOut ? (c.timedOut ? 0 : 1) : null, w: 1.5 }]);
  if (fin(c.trust)) put('comms', [{ id: 'trust', v: c.trust / 80, w: 1 }]);
  return out;
}

// ---- concrete moments ------------------------------------------------------------------------------------------------
/** Which curve tells whether things went the right way in each field: [history key, better = +1/-1, effect key]. */
const CURVE = { comms: ['tru', 1, 'trust'], govern: ['conf', 1, 'conf'], care: ['dth', -1, 'deaths'], science: ['inf', -1, 'cases'], crisis: ['rt', -1, 'rt'], detect: ['rep', 0, 'reported'], reason: ['rt', -1, 'rt'], equity: ['tru', 1, 'trust'] };
const HIDDEN_CURVE = new Set(['dth', 'inf', 'rt']);
function around(h, key, day, span = 14) {
  const d = h?.d; const a = h?.[key]; const w = h?.w; if (!d?.length || !a) return null; const get = (lo, hi) => { let x = 0; let n = 0; for (let i = 0; i < d.length; i++) if (d[i] > lo && d[i] <= hi && fin(a[i])) { x += a[i] / (['inf', 'dth', 'rep'].includes(key) ? w?.[i] || 1 : 1); n++; } return n ? x / n : null; };
  const b = get(day - 7, day); const e = get(day + span - 7, day + span); return b == null || e == null ? null : { from: b, to: e };
}
/** One case more or less is chance, not an effect. */
const tiny = (k, a) => ['cases', 'deaths', 'reported'].includes(k) && Math.max(a.from, a.to) < 10;
/**
 * Two or three moments of this run behind an ability: [{ day, kind, entry?, type?, id?, params?, effect: { k, from, to, good } | null }].
 * The effect is what the curve did in the following 14 days. That is a sequence, not a proof of cause, and the text says so.
 */
export function momentsOf(s, id, { max = 3, cases = [], fog = false } = {}) {
  const f = factsOf(s, { cases }); const h = s?.history; const [curve, better, eff] = CURVE[id]; const useCurve = !(fog && HIDDEN_CURVE.has(curve)); const out = []; const add = (m) => { if (m && out.length < max && !out.some((x) => x.day === m.day && x.kind === m.kind && x.type === m.type)) out.push(m); };
  const fact = (day, kind, params) => (day == null ? null : { day, kind, params: params ?? {}, effect: null });
  if (id === 'detect') { add(fog || f.found == null ? null : fact(f.found, 'detected', { n: Math.round(f.det ?? f.found) })); const r = sum717(f).respondDays; if (fin(r) && f.found != null) add(fact(Math.round(f.found + r), 'responded', { n: Math.round(r) })); }
  if (id === 'reason') { for (const c of f.cases.slice(0, 2)) add({ day: c.day ?? null, kind: 'case', params: { p: Math.round(c.pct * 100) }, caseId: c.id, title: c.title ?? null, effect: null }); const e = f.tl.find((x) => x.kind === 'identified'); if (e) add(fact(e.day, 'identified')); }
  if (id === 'science') for (const e of f.tl.filter((x) => x.kind === 'tech_done' || x.kind === 'stage_passed').slice(-2)) add({ ...fact(e.day, 'tech'), tech: e.tech, ok: 1 });
  if (id === 'govern') { const ok = f.tl.filter((x) => x.kind === 'objective' && x.ok); if (ok.length) add({ ...fact(ok[0].day, 'objective'), tpl: ok[0].tpl }); }
  if (id === 'care' && f.found != null) add(fact(f.days, 'overload', { n: Math.round(f.n?.hospOverloadDays ?? f.st.overloadDays ?? 0) }));
  // orders and decisions in this field, the ones followed by the clearest movement first
  const pool = [...f.orders.filter((e) => fieldsOf(e.type)[0] === id || inField(e.type, id)), ...f.decisions.filter((e) => decisionField(e) === id || (e.major && id === 'crisis'))].map((e) => { let a = useCurve ? around(h, curve, e.day) : null; if (a && curve === 'rt' && !(a.from > 0.05)) a = null; const d = a ? (a.to - a.from) / Math.max(Math.abs(a.from), curve === 'tru' || curve === 'conf' ? 1 : 1e-6) : 0; const small = a && Math.max(a.from, a.to) < 0.5 && ['inf', 'dth', 'rep'].includes(curve); return { e, a: small ? null : a, d: small ? 0 : d * (better || 1) }; });
  const seen = new Set(); const take = (x) => { if (!x) return; const key = x.e.type ?? x.e.event; if (seen.has(key)) return; seen.add(key); add({ day: x.e.day, kind: x.e.kind === 'action' ? 'order' : 'decision', type: x.e.type ?? null, entry: x.e, params: {}, effect: x.a && !tiny(eff, x.a) ? { k: eff, from: x.a.from, to: x.a.to, good: better ? x.d > 0.005 : null, flat: Math.abs(x.d) <= 0.005 } : null }); };
  const byGood = [...pool].sort((a, b) => b.d - a.d || a.e.day - b.e.day); const byBad = [...byGood].reverse(); if (byBad[0]?.d < -0.02 && pool.length > 2) take(byBad[0]); for (const x of byGood) take(x);
  return out.sort((a, b) => (a.day ?? 0) - (b.day ?? 0));
}

// ---- career ----------------------------------------------------------------------------------------------------------
export const ALPHA = 0.3; export const ALPHA_CASE = 0.15; export const HISTORY = 24;
/** Fold one run into the career: exponentially weighted average, personal best, count and the last 24 scores. */
export function foldAbilities(career, scores, { alpha = ALPHA } = {}) {
  const out = { ...(career ?? {}) };
  for (const id of ABILITIES) { const x = scores?.[id]?.score; if (!fin(x)) continue; const p = out[id]; out[id] = p?.n ? { a: Math.round((p.a + alpha * (x - p.a)) * 100) / 100, b: Math.max(p.b, x), n: p.n + 1, h: [...p.h, x].slice(-HISTORY) } : { a: x, b: x, n: 1, h: [x] }; }
  return out;
}
/** Level 1–8 for an average. The top two need a record behind them, not one good afternoon. */
export const LEVELS = [0, 20, 34, 46, 58, 69, 79, 88];
export function levelOf(avg, n = 99) { let l = 1; for (let i = 1; i < LEVELS.length; i++) if ((avg ?? 0) >= LEVELS[i]) l = i + 1; if (n < 3) l = Math.min(l, 5); else if (n < 6) l = Math.min(l, 7); return l; }
/** The specialisation: the two strongest abilities, once each has two readings and an average of 40. → { id: 'comms+detect', pair } | null */
export function speciality(career) {
  const top = ABILITIES.filter((id) => career?.[id]?.n >= 2 && career[id].a >= 40).sort((a, b) => career[b].a - career[a].a || ABILITIES.indexOf(a) - ABILITIES.indexOf(b)).slice(0, 2); if (top.length < 2) return null;
  const pair = top.slice().sort((a, b) => ABILITIES.indexOf(a) - ABILITIES.indexOf(b)); return { id: pair.join('+'), pair: top };
}
export const ALL_PAIRS = ABILITIES.flatMap((a, i) => ABILITIES.slice(i + 1).map((b) => `${a}+${b}`));
/** Plain averages of the logged runs, grouped by any key: { [key]: { n, ab: { [ability]: mean|null } } } */
export function breakdown(runs, keyOf) {
  const g = {}; for (const r of runs) { if (r.meme || !Array.isArray(r.ab)) continue; const k = keyOf(r); if (typeof k !== 'string' || !k) continue; (g[k] ??= []).push(r.ab); }
  return Object.fromEntries(Object.entries(g).map(([k, l]) => [k, { n: l.length, ab: Object.fromEntries(ABILITIES.map((id, i) => [id, mean(l.map((a) => a[i]).filter(fin))])) }]));
}
export const packScores = (x) => ABILITIES.map((id) => (fin(x?.[id]?.score) ? x[id].score : null));
