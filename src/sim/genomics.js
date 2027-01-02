// Pathogen genomics: sequencing samples, pairwise SNP distances, a molecular clock with its interval, the public
// sequence database and its sampling bias, and the interpretation the commander signs their name to.
//
// The point of this layer is not to simulate biology in detail. It is that a single similarity figure ("99.87% to a
// camel sequence") is not an answer: how many differences that is, how long they take to accumulate, and which
// sequences happened to be in the database at all decide what it means. The truth lives here; the player sees only
// what they have sequenced and what the database holds. Rates and their sources: docs/GENOMICS.md.
import { rnd, rndInt, rndPoisson, rngSeed } from './rng.js';
import { clamp, clamp01, emit, logT, countryParam } from './util.js';

const R = (k) => 'sim.reason.' + k;
/** A region as an i18n parameter: the world's own {zh,en,ja} name, or its id where there is none. */
const regionParam = (world, id) => (world.regions && world.regions[id] ? world.regions[id].name : String(id || ''));

/**
 * Molecular clocks, as substitutions per site per year and genome length; `yr` is the derived
 * substitutions per genome per year, which is what the player works in. See docs/GENOMICS.md for the sources
 * and for how approximate each one is.
 */
export const CLOCKS = Object.freeze({
  merslike: Object.freeze({ site: 4.3e-4, len: 30100 }),      // ~13 / genome / yr
  sarslike: Object.freeze({ site: 8.0e-4, len: 29900 }),      // ~24
  influenza: Object.freeze({ site: 2.3e-3, len: 13500 }),     // ~31
  filovirus: Object.freeze({ site: 1.2e-3, len: 18900 }),     // ~23
  paramyxo: Object.freeze({ site: 5.0e-4, len: 15900 }),      // ~8
  flavivirus: Object.freeze({ site: 7.5e-4, len: 10700 }),    // ~8
  poxvirus: Object.freeze({ site: 3.0e-5, len: 197000 }),     // ~6 (APOBEC3-driven in the human-adapted clade)
  bacterium: Object.freeze({ site: 8.0e-7, len: 4100000 }),   // ~3 core-genome SNPs / yr
});
/** Substitutions per genome per year. */
export const clockYear = (c) => c.site * c.len;

/** Which clock a scenario runs on, from its tags (everything else is treated as an RNA virus of middling speed). */
export function clockFor(sc) {
  const tag = (x) => sc.tags.includes(x);
  if (sc.id === 'sarsx' || (tag('coronavirus') && sc.novel)) return 'sarslike';
  if (tag('coronavirus')) return 'merslike';
  if (tag('influenza')) return 'influenza';
  if (tag('filovirus') || sc.id === 'ebola') return 'filovirus';
  if (tag('poxvirus') || sc.id === 'mpox') return 'poxvirus';
  if (tag('bacterial')) return 'bacterium';
  if (tag('arbovirus') || tag('vector')) return 'flavivirus';
  return 'paramyxo';
}

export const GEN_CALLS = Object.freeze(['chain', 'spill', 'import', 'hold']);
export const GEN_SOURCES = Object.freeze(['case', 'animal', 'env']);
/** How many genomes one run yields, by the genomics programme level. */
const RUN_N = [2, 3, 4, 6];
/** How many days a run takes, by programme level. */
const RUN_DAYS = [12, 8, 5, 3];

export const hasGenomics = (sc) => !!sc;

export function newGenomics(state, world) {
  // its own stream: adding this layer must not shift any draw the rest of the engine makes
  const sc = state.path, rng = rngSeed(state.config.seed, 'genomics'), key = clockFor(sc), clock = CLOCKS[key];
  const g = {
    clock: key, rate: Math.round(clockYear(clock) * 100) / 100, len: clock.len,
    lins: [{ id: 0, par: -1, birth: Math.min(0, state.detect ? state.detect.emergeDay : 0), mut: 0, kind: 0 }],
    node: {}, first: {}, runs: [], s: [], pub: [],
    nextS: 1, nextL: 1, nextR: 1,
    db: { tot: 0, share: [], clean: 0 },
    rng, recomb: rnd(rng) < 0.35 ? 1 : 0, shared: 0, matched: null, call: null, calls: 0, wrong: 0, spBase: 0, spDay: 0, seen: 0,
  };
  // --- the public database: sequencing capacity, not epidemiology, decides what is in it. Two or three
  // well-resourced regions hold most of the records; whole corridors have a handful or none.
  const cap = new Map();
  for (const c of world.countries) {
    if (!c.region) continue;
    const r = cap.get(c.region) || { w: 0, n: 0 };
    r.w += Math.max(0.05, (5 - (c.income ?? 3)) / 4) ** 2 * Math.log10(1 + Math.max(1, c.gdp)); r.n++;
    cap.set(c.region, r);
  }
  const ordered = [...cap.entries()].sort((a, b) => (b[1].w + 3 * hash(b[0] + key)) - (a[1].w + 3 * hash(a[0] + key))).map((x) => x[0]);
  const total = 300 + rndInt(rng, 700);
  let left = total;
  ordered.forEach((r, i) => {
    const share = i === 0 ? 0.52 : i === 1 ? 0.23 : 0.25 / Math.max(1, ordered.length - 2);
    const n = i === ordered.length - 1 ? left : clamp(Math.round(total * share * (0.8 + 0.4 * rnd(rng))), 0, left);
    left -= n;
    g.db.share.push([r, Math.max(0, n)]);
  });
  g.db.tot = g.db.share.reduce((a, x) => a + x[1], 0);
  return g;
}

const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; };

// ------------------------------------------------------------------------------------------------ the true tree
const linOf = (g, id) => {
  const at = g.lins[id];
  if (at && at.id === id) return at;
  return g.lins.find((l) => l.id === id) || g.lins[0];
};
/** Path from the root down to `id`. */
function pathOf(g, id) {
  const out = []; let cur = id, guard = 0;
  while (cur >= 0 && guard++ < 64) { out.push(cur); cur = linOf(g, cur).par; }
  return out.reverse();
}
/** Substitutions between two lineages, through their most recent common ancestor. */
export function linDist(g, a, b) {
  if (a === b) return 0;
  const pa = pathOf(g, a), pb = pathOf(g, b);
  let i = 0; while (i < pa.length && i < pb.length && pa[i] === pb[i]) i++;
  let d = 0;
  for (let k = i; k < pa.length; k++) d += linOf(g, pa[k]).mut;
  for (let k = i; k < pb.length; k++) d += linOf(g, pb[k]).mut;
  return d;
}
/** Day of the most recent common ancestor of two lineages. */
function mrcaDay(g, a, b) {
  const pa = pathOf(g, a), pb = pathOf(g, b);
  let i = 0; while (i < pa.length && i < pb.length && pa[i] === pb[i]) i++;
  return linOf(g, pa[Math.max(0, i - 1)]).birth;
}
/**
 * A new lineage that split from `par` on `birth`; the branch carries Poisson(rate × years) substitutions.
 * `span` overrides the branch length in years — a lineage that has been circulating unseen since before the
 * outbreak was noticed is separated from it by both branches back to their common ancestor, not by one.
 */
function branch(state, par, birth, kind, span) {
  const g = state.gen, p = linOf(g, par);
  const years = span !== undefined ? Math.max(0, span) : Math.max(0, (birth - p.birth) / 365);
  const mut = rndPoisson(g.rng, Math.max(0.02, g.rate * years));
  const lin = { id: g.nextL++, par, birth: Math.round(birth), mut, kind };
  g.lins.push(lin);
  if (g.lins.length > 120) g.lins.splice(1, g.lins.length - 120);   // never in a normal game; a hard bound for the save format
  return lin.id;
}
/** The unsampled animal (or otherwise unobserved) diversity the human cases keep coming out of. */
function animalLin(state) {
  const g = state.gen, rng = g.rng;
  const pool = g.lins.filter((l) => l.kind === 1);
  if (pool.length >= 2 && rnd(rng) < 0.45) return pool[rndInt(rng, pool.length)].id;
  // a branch that has been circulating unseen for months to a few years: the separation is both branches back
  // to the common ancestor, which is what turns "99.87% similar" into a few dozen differences
  const years = 0.3 + 2.2 * rnd(rng);
  return branch(state, 0, linOf(g, 0).birth - Math.round(years * 365), 1, years * 2);
}

/** Is this node a place where the agent keeps crossing over from its animal host? */
function isSourceNode(state, ci) {
  if (state.rsv && Array.isArray(state.rsv.nodes)) return state.rsv.nodes.includes(ci);
  return ci === state.main.origin && (state.path.spill || 0) > 0;
}
/** How many separate introductions this node has had from the animal side, from the truth. */
function spillAt(state, ci) {
  const m = state.main, sc = state.path;
  if (!isSourceNode(state, ci)) return 0;
  if (state.rsv && m.proc) {
    let sp = 0;
    m.proc.forEach((st, k) => { if (st && sc.processes && sc.processes[k] && sc.processes[k].kind === 'reservoir') sp += st.sp || 0; });
    return sp;
  }
  // no modelled reservoir: the scenario's own spillover rate, thinned once source control is in place
  const days = Math.max(0, state.day - Math.min(0, state.detect.emergeDay));
  return clamp(Math.round((sc.spill || 0) * days * (m.srcCtl ? 0.08 : 1) / 5), 0, 10);
}
/** Separate introductions in the last 60 days, which is what an interpretation is judged against. */
function spillRecent(state) {
  const sc = state.path, m = state.main;
  if (state.rsv && m.proc) return Math.max(0, totalSpill(state) - (state.gen.spBase || 0));
  return (sc.spill || 0) * 60 * (m.srcCtl ? 0.08 : 1);
}

/** The lineage(s) circulating in node `ci`, created the first time anybody sequences there. */
function linesAt(state, world, ci, src) {
  const g = state.gen, rng = g.rng;
  const key = String(ci);
  if (src === 'animal') {
    const have = (g.node['a' + key] || []);
    if (have.length) return have;
    const k = 1 + rndInt(rng, 3);
    const list = []; for (let i = 0; i < k; i++) list.push(animalLin(state));
    g.node['a' + key] = list;
    return list;
  }
  const have = g.node[key];
  const sp = spillAt(state, ci);
  const want = clamp(1 + Math.floor(sp / 4), 1, 4);
  if (have && have.length >= want) return have;
  const list = have ? have.slice() : [];
  const first = g.first[key] !== undefined ? g.first[key] : state.day;
  while (list.length < want) {
    if (sp > 0 && (list.length > 0 || rnd(rng) < 0.85)) {
      // an introduction of its own, out of the unsampled animal pool
      list.push(branch(state, animalLin(state), first + rndInt(rng, Math.max(1, state.day - first + 1)), 2));
    } else {
      const par = sourceLin(state, world, ci);
      list.push(branch(state, par, first, 0));
    }
  }
  g.node[key] = list;
  return list;
}

/** Where a node most plausibly got it from: the lineage of the largest outbreak that was already running. */
function sourceLin(state, world, ci) {
  const g = state.gen, m = state.main;
  let best = -1, bestN = 0;
  for (const k of Object.keys(g.node)) {
    if (k.startsWith('a')) continue;
    const j = Number(k);
    if (j === ci || !Number.isInteger(j)) continue;
    const n = m.rc[j] || 0;
    if (n > bestN && (g.first[k] ?? 0) <= (g.first[String(ci)] ?? state.day)) { bestN = n; best = g.node[k][0]; }
  }
  return best >= 0 ? best : 0;
}

// ------------------------------------------------------------------------------------------------ daily step
export function stepGenomics(state, world) {
  const g = state.gen; if (!g) return;
  const m = state.main, day = state.day;
  // note, weekly, when each node first had cases: the branch points of the tree are read off this
  if (day % 7 === 3) {
    for (let i = 0; i < m.rc.length; i++) {
      const k = String(i);
      if (g.first[k] === undefined && (m.rc[i] > 0 || m.cum[i] > 4)) g.first[k] = day;
    }
    if (Object.keys(g.first).length > 200) { const keys = Object.keys(g.first).slice(0, 40); for (const k of keys) if (!g.node[k]) delete g.first[k]; }
  }
  // sequencing runs come back
  for (let i = g.runs.length - 1; i >= 0; i--) {
    const run = g.runs[i];
    if (day < run.due) continue;
    g.runs.splice(i, 1);
    finishRun(state, world, run);
  }
  // 60-day window on separate introductions, used to judge an interpretation
  if (day - g.spDay >= 60) { g.spBase = totalSpill(state); g.spDay = day; }
  // an interpretation expires: the benefit of having been right runs out and has to be re-earned
  if (g.call && day >= g.call.until) { logT(state, 'gen_call_end', { call: g.call.call }); g.call = null; }
}

function totalSpill(state) {
  const sc = state.path, m = state.main;
  let sp = 0;
  (m.proc || []).forEach((st, k) => { if (st && sc.processes && sc.processes[k] && sc.processes[k].kind === 'reservoir') sp += st.sp || 0; });
  return sp;
}

function finishRun(state, world, run) {
  const g = state.gen, rng = g.rng;
  const lins = linesAt(state, world, run.ci, run.src);
  const made = [];
  for (let i = 0; i < run.n; i++) {
    const lin = lins[rndInt(rng, lins.length)], l = linOf(g, lin);
    const years = Math.max(0, (state.day - l.birth) / 365);
    const pv = rndPoisson(rng, Math.max(0, g.rate * years * rnd(rng)));
    const s = { id: g.nextS++, ci: run.ci, src: run.src, day: state.day, lin, pv, ok: 1 };
    // a poor sample gives a partial genome: it still places the case, but fewer sites can be compared
    if (rnd(rng) < 0.12) { s.ok = 0; s.pv = Math.round(pv * 0.6); }
    g.s.push(s); made.push(s);
  }
  if (g.s.length > 80) g.s.splice(0, g.s.length - 80);
  if (state.know.seq < 0) { state.know.seq = state.day; state.flags['gen.first'] = state.day; }
  g.seen = 1;
  const pairs = pairList(state);
  const near = pairs.length ? Math.min(...pairs.map((p) => p.snp)) : 0;
  const far = pairs.length ? Math.max(...pairs.map((p) => p.snp)) : 0;
  emit(state, {
    type: 'news', key: 'sim.gen.news.run_done', sev: 'info', ci: run.ci,
    params: { n: made.length, country: countryParam(world, run.ci), src: '@sim.gen.src.' + run.src },
  });
  if (pairs.length >= 2) {
    emit(state, {
      type: 'news', key: far >= 5 ? 'sim.gen.news.spread_out' : 'sim.gen.news.tight', sev: far >= 5 ? 'warn' : 'info',
      params: { near, far },
    });
  }
  logT(state, 'sequenced', { ci: run.ci, n: made.length, src: run.src });
}

// ------------------------------------------------------------------------------------------------ analysis
/** Every pair of sequenced samples, with the number of differences the player can see. */
export function pairList(state) {
  const g = state.gen, out = [];
  const s = g.s.slice(-16);
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j < s.length; j++) {
      const a = s[i], b = s[j];
      const snp = linDist(g, a.lin, b.lin) + a.pv + b.pv;
      out.push({ a: a.id, b: b.id, ai: a.ci, bi: b.ci, asrc: a.src, bsrc: b.src, snp, partial: a.ok === 0 || b.ok === 0 });
    }
  }
  return out;
}

/** The rate the player's own analysis gives them: biased while the reference set still holds junk. */
function rateEstimate(state) {
  const g = state.gen, clean = g.db.clean;
  const rate = g.rate * (clean ? 1 : 0.42);       // patent entries and blank-host outliers flatten the regression
  const err = clean ? 0.12 : 0.55;
  return { rate: Math.round(rate * 100) / 100, lo: Math.round(rate * (1 - err) * 100) / 100, hi: Math.round(rate * (1 + err) * 100) / 100, r2: clean ? 0.96 : 0.08, clean };
}

/** Years of separation implied by `snp` differences, with a Poisson interval on the count and the rate's own error. */
export function divergence(state, snp) {
  const r = rateEstimate(state);
  if (!(snp >= 0) || r.rate <= 0) return null;
  const se = Math.sqrt(Math.max(1, snp));
  const years = (x, rate) => Math.round((x / rate) * 100) / 100;
  return {
    years: years(snp, r.rate),
    lo: years(Math.max(0, snp - 1.96 * se), r.hi),
    hi: years(snp + 1.96 * se, r.lo),
    rate: r.rate, rateLo: r.lo, rateHi: r.hi, r2: r.r2, clean: r.clean,
  };
}

/** The closest sequence in the public database — which is to say, the closest sequence anybody bothered to deposit. */
function runMatch(state, world) {
  const g = state.gen, rng = g.rng;
  if (!g.s.length) return null;
  const mine = g.s[g.s.length - 1];
  // one representative per region that has records; how far it sits from our virus has nothing to do with geography
  if (!g.pub.length) {
    for (const [region, n] of g.db.share) {
      if (n <= 0) continue;
      const years = 0.8 + 4.5 * rnd(rng) - Math.min(2.5, Math.log10(1 + n) * 0.7);
      const lin = branch(state, 0, linOf(g, 0).birth - Math.round(Math.max(0.4, years) * 365), 1);
      g.pub.push({ region, n, lin, recomb: g.recomb && g.pub.length === 0 ? 1 : 0 });
    }
  }
  let best = null;
  for (const p of g.pub) {
    const snp = linDist(g, mine.lin, p.lin) + mine.pv;
    if (!best || snp < best.snp) best = { region: p.region, n: p.n, snp, recomb: p.recomb, lin: p.lin };
  }
  if (!best) return null;
  const home = world.countries[mine.ci] ? world.countries[mine.ci].region : null;
  const homeN = (g.db.share.find((x) => x[0] === home) || [null, 0])[1];
  g.matched = {
    day: state.day, region: best.region, records: best.n, snp: best.snp,
    pct: Math.round((1 - best.snp / g.len) * 1e4) / 1e4,
    homeRegion: home, homeRecords: homeN, thin: homeN < Math.max(4, g.db.tot * 0.02) ? 1 : 0, recomb: best.recomb,
  };
  return g.matched;
}

// ------------------------------------------------------------------------------------------------ the call
/** What is actually going on, for judging an interpretation. Never shown to the player. */
export function trueCall(state, world) {
  const g = state.gen, m = state.main, home = focusNode(state);
  if (home !== m.origin) {
    const first = g.first[String(home)];
    const young = first === undefined || state.day - first <= 90;
    if (young && (m.r7[home] || 0) < 50) return 'import';       // it is still arriving, not yet running on its own
  }
  if (spillRecent(state) >= 2 && isSourceNode(state, home)) return 'spill';
  return 'chain';
}
/** The node the commander is answering for: their own jurisdiction, or wherever the outbreak is worst. */
function focusNode(state) {
  if (state.nat) return state.hqCi;
  const m = state.main;
  let best = 0; for (let i = 0; i < m.r7.length; i++) if (m.r7[i] > m.r7[best]) best = i;
  return best;
}

/** Was there enough in hand to say it? Two genomes say nothing about repeated introductions. */
function evidenceFor(state, call) {
  const g = state.gen, n = g.s.length;
  if (call === 'hold') return true;
  if (n < 3) return false;
  if (call === 'spill') return g.s.some((s) => s.src === 'animal') || n >= 5;
  if (call === 'import') return !!g.matched && g.db.clean === 1;
  return true;
}

function applyCall(state, world, call, ci) {
  const g = state.gen, me = state.meters;
  const truth = trueCall(state, world);
  const enough = evidenceFor(state, call);
  const right = call !== 'hold' && call === truth && enough ? 1 : 0;
  g.calls++;
  if (call === 'hold') {
    // saying "we do not know yet, and here is what would tell us" costs a little standing and buys credibility
    me.cred = clamp01(me.cred + (g.s.length >= 2 ? 0.03 : 0.01));
    me.conf = clamp01(me.conf - 0.005);
    g.call = { day: state.day, call, ci: -1, right: 1, until: state.day + 30 };
    emit(state, { type: 'news', key: 'sim.gen.news.hold', sev: 'info' });
    logT(state, 'gen_call', { call, right: 1 });
    return { call, right: 1, truth: null };
  }
  g.call = { day: state.day, call, ci: ci ?? -1, right, until: state.day + 60 };
  if (right) {
    me.cred = clamp01(me.cred + 0.05);
    state.res.pc = clamp(state.res.pc + 3, 0, 100);
    state.know.routes = Math.min(1, state.know.routes + 0.08);
    state.flags['gen.' + call] = 1;
    // a right reading also puts the laboratory's weight behind the work it implies
    if (call === 'spill' && state.tech['oh.source'] && state.tech['oh.source'].st === 'active') state.tech['oh.source'].p += 8;
    if (call === 'spill' && state.rsv) state.flags['gen.oneHealth'] = 1;
    emit(state, { type: 'milestone', key: 'sim.gen.news.call_right', params: { call: '@sim.gen.call.' + call }, sev: 'good' });
  } else {
    g.wrong++;
    me.cred = clamp01(me.cred - (enough ? 0.04 : 0.07));
    state.main.infodemic = clamp01((state.main.infodemic ?? 0) + 0.02);
    emit(state, { type: 'news', key: enough ? 'sim.gen.news.call_wrong' : 'sim.gen.news.call_thin', params: { call: '@sim.gen.call.' + call }, sev: 'warn' });
  }
  if (call === 'import' && Number.isInteger(ci) && ci >= 0 && world.countries[ci]) {
    // naming somewhere costs something even when it is right, and costs a great deal when it is not
    state.rel[world.countries[ci].id] = clamp((state.rel[world.countries[ci].id] || 0) - (right ? 0.12 : 0.3), -0.6, 0.6);
    state.meters.sol = clamp01(state.meters.sol - (right ? 0.02 : 0.06));
    state.flags['gen.named'] = (state.flags['gen.named'] || 0) + 1;
    emit(state, { type: 'news', key: 'sim.gen.news.named', params: { country: countryParam(world, ci) }, ci, sev: right ? 'info' : 'bad' });
  }
  logT(state, 'gen_call', { call, right, enough: enough ? 1 : 0 });
  return { call, right, truth: null };
}

/** Multipliers the rest of the engine reads: being right about what is happening makes the response fit it. */
export function applyGenomicsX(state, m, g) {
  const gen = state.gen;
  if (!gen || !gen.call || !gen.call.right || gen.call.call === 'hold') return;
  switch (gen.call.call) {
    case 'chain':                                   // one chain: tracing and infection control have something to bite on
      for (let i = 0; i < m.xTrace.length; i++) if (m.rc[i] > 0) { m.xTrace[i] = 1 - (1 - m.xTrace[i]) * (1 - 0.12); m.xIpc[i] = 1 - (1 - m.xIpc[i]) * (1 - 0.15); }
      break;
    case 'spill':                                   // the source is not a person: the search moves to the animal side
      if (state.rsv && Array.isArray(state.rsv.nodes)) for (const i of state.rsv.nodes) if (m.xAsc[i] !== undefined) m.xAsc[i] = 1 - (1 - m.xAsc[i]) * (1 - 0.18);
      break;
    case 'import':                                  // it keeps arriving: entry screening is worth what it costs
      g.borderEff *= 1.18;
      for (let i = 0; i < m.xAsc.length; i++) if (m.rc[i] > 0) m.xAsc[i] = 1 - (1 - m.xAsc[i]) * (1 - 0.08);
      break;
    default: break;
  }
}

// ------------------------------------------------------------------------------------------------ actions
// Routine whole-genome sequencing of an outbreak pathogen is a late-1990s capability onwards (docs/GENOMICS.md).
const A = (id, params, cooldown) => ({ id, cat: 'genomics', params, cooldown, era: { from: 1995 } });
export const GENOMICS_ACTIONS = Object.freeze([
  A('gen.run', [{ name: 'country', type: 'country' }, { name: 'src', type: 'gensrc' }], 3),
  A('gen.match', [], 10),
  A('gen.clean', [], 0),
  A('gen.share', [], 21),
  A('gen.call', [{ name: 'call', type: 'gencall' }], 21),
]);

export const GENOMICS_HANDLERS = {
  'gen.run': {
    check: (s, w, a) => {
      const ci = w.byId[a.country];
      if (!Number.isInteger(ci)) return R('bad_params');
      if (!GEN_SOURCES.includes(a.src)) return R('bad_params');
      if (s.gen.runs.length >= 4) return R('busy');
      if (a.src === 'case' && !(s.main.rc[ci] > 0)) return R('no_cases');
      if (a.src === 'animal' && !(s.rsv && Array.isArray(s.rsv.nodes) && s.rsv.nodes.includes(ci))) return R('not_applicable');
      if (a.src === 'env' && s.surv.wastewater < 1) return R('needs_programme');
      return null;
    },
    cost: (s, w, a) => ({ funds: a.src === 'animal' ? 14 : 10, pc: 0 }),
    run: (s, w, a) => {
      const ci = w.byId[a.country], lvl = clamp(s.surv.genomics + (s.surv.labnet >= 2 ? 1 : 0), 0, 3);
      const run = { id: s.gen.nextR++, ci, src: a.src, n: RUN_N[lvl], due: s.day + Math.max(2, RUN_DAYS[lvl] - (s.mods.rdSpeed > 1 ? 1 : 0)) };
      s.gen.runs.push(run);
      return { run: run.id, due: run.due, n: run.n };
    },
  },
  'gen.match': {
    check: (s) => (s.gen.s.length ? null : R('no_sequences')),
    cost: () => ({ funds: 2, pc: 0 }),
    run: (s, w) => {
      const r = runMatch(s, w);
      if (r) {
        emit(s, { type: 'news', key: 'sim.gen.news.match', sev: r.thin ? 'warn' : 'info',
          params: { pct: (r.pct * 100).toFixed(2), snp: r.snp, region: regionParam(w, r.region), n: r.records } });
        if (r.thin) emit(s, { type: 'advisor', who: 'epi', key: 'sim.gen.adv.thin', sev: 'warn', params: { region: regionParam(w, r.homeRegion || r.region), n: r.homeRecords } });
      }
      return r || {};
    },
  },
  'gen.clean': {
    check: (s) => (s.gen.db.clean ? R('already_set') : s.gen.s.length ? null : R('no_sequences')),
    cost: () => ({ funds: 4, pc: 0 }),
    run: (s) => {
      s.gen.db.clean = 1; s.flags['gen.clean'] = 1;
      emit(s, { type: 'news', key: 'sim.gen.news.cleaned', sev: 'good', params: { patents: 60 + (s.gen.db.tot % 80), odd: 4 } });
      return { clean: 1 };
    },
  },
  'gen.share': {
    check: (s) => (s.gen.s.length ? (s.gen.shared >= s.gen.s.length ? R('already_set') : null) : R('no_sequences')),
    cost: () => ({ funds: 3, pc: 2 }),
    run: (s, w) => {
      const n = s.gen.s.length - s.gen.shared;
      s.gen.shared = s.gen.s.length;
      s.meters.cred = clamp01(s.meters.cred + 0.04); s.meters.sol = clamp01(s.meters.sol + 0.03);
      s.flags.openData = 1; s.flags['gen.shared'] = s.gen.shared;
      const home = w.countries[s.hqCi] ? w.countries[s.hqCi].region : null;
      const row = s.gen.db.share.find((x) => x[0] === home);
      if (row) row[1] += n; else if (home) s.gen.db.share.push([home, n]);
      s.gen.db.tot += n;
      emit(s, { type: 'milestone', key: 'sim.gen.news.shared', sev: 'good', params: { n } });
      return { shared: n };
    },
  },
  'gen.call': {
    check: (s, w, a) => {
      if (!GEN_CALLS.includes(a.call)) return R('bad_params');
      if (a.call !== 'hold' && !s.gen.s.length) return R('no_sequences');
      if (s.gen.call && s.gen.call.call === a.call) return R('already_set');
      return null;
    },
    cost: (s, w, a) => ({ funds: 0, pc: a.call === 'hold' ? 1 : 3 }),
    run: (s, w, a) => applyCall(s, w, a.call, a.call === 'import' && s.gen.matched ? matchedCi(s, w) : -1),
  },
};

/** A country to name when the player says "imported": the one the public match points at, which is the trap. */
function matchedCi(state, world) {
  const r = state.gen.matched; if (!r) return -1;
  let best = -1, bestPop = 0;
  for (let i = 0; i < world.countries.length; i++) {
    const c = world.countries[i];
    if (c.region !== r.region || i === state.hqCi) continue;
    if (c.pop > bestPop) { bestPop = c.pop; best = i; }
  }
  return best;
}

export function genomicsOptions(type) {
  if (type === 'gensrc') return GEN_SOURCES.map((v) => ({ value: v, labelKey: 'sim.gen.src.' + v }));
  if (type === 'gencall') return GEN_CALLS.map((v) => ({ value: v, labelKey: 'sim.gen.call.' + v }));
  return null;
}

// ------------------------------------------------------------------------------------------------ view / summary
/** What the laboratory can show the commander. Never the truth: only sequences in hand and what the database holds. */
export function genomicsView(state, world) {
  const g = state.gen; if (!g) return null;
  const samples = g.s.slice(-16).map((s) => ({ id: s.id, ci: s.ci, country: world.countries[s.ci] ? world.countries[s.ci].name : null, src: s.src, day: s.day, partial: s.ok === 0 }));
  const pairs = pairList(state).map((p) => ({ a: p.a, b: p.b, snp: p.snp, partial: p.partial, sameNode: p.ai === p.bi, animal: p.asrc === 'animal' || p.bsrc === 'animal' }));
  const closest = pairs.length ? Math.min(...pairs.map((p) => p.snp)) : null;
  const widest = pairs.length ? Math.max(...pairs.map((p) => p.snp)) : null;
  const tree = g.s.slice(-16).map((s) => ({ id: s.id, lin: s.lin, depth: pathOf(g, s.lin).length, ci: s.ci, src: s.src }));
  const db = {
    total: g.db.tot, clean: !!g.db.clean, shared: g.shared,
    regions: g.db.share.slice().sort((a, b) => b[1] - a[1]).map(([region, n]) => ({ region, n, share: g.db.tot ? Math.round((n / g.db.tot) * 1000) / 1000 : 0 })),
  };
  const rate = rateEstimate(state);
  return {
    programme: state.surv.genomics, clock: g.clock, genomeLength: g.len, rate: rate.rate, rateFit: rate.r2, curated: !!rate.clean,
    running: g.runs.map((r) => ({ id: r.id, ci: r.ci, src: r.src, due: r.due, daysLeft: Math.max(0, r.due - state.day), n: r.n })),
    samples, pairs, closest, widest, db,
    spread: widest === null ? null : widest <= 1 ? 'tight' : widest < 5 ? 'near' : 'wide',
    divergence: widest === null ? null : divergence(state, widest),
    nearest: closest === null ? null : divergence(state, closest),
    match: g.matched ? { ...g.matched, pct: Math.round(g.matched.pct * 1e4) / 100 } : null,
    recombinationFlag: !!(g.matched && g.matched.recomb),
    call: g.call ? { call: g.call.call, day: g.call.day, daysLeft: Math.max(0, g.call.until - state.day) } : null,
    calls: g.calls, wrongCalls: g.wrong,
  };
}

/** The truth, for the after-action review. */
export function genomicsSummary(state, world) {
  const g = state.gen; if (!g) return null;
  return {
    clock: g.clock, trueRate: g.rate, sequenced: g.s.length, shared: g.shared, cleaned: !!g.db.clean,
    calls: g.calls, wrongCalls: g.wrong, lastCall: g.call ? g.call.call : null, truth: g.seen ? trueCall(state, world) : null,
    lineages: g.lins.length, introductions: Object.keys(g.node).filter((k) => !k.startsWith('a')).reduce((a, k) => a + (g.node[k] || []).length, 0),
  };
}

export { mrcaDay, rateEstimate };
