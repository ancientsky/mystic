// Exogenous modifiers of the epidemic core (since round 2). Every day the modifiers of both world lines are rebuilt from
// the game state — era rules, the national layer, mystery tools, `sim` hooks and mimic signals — and handed to
// stepCore through env.xm (main line) / env.xs (counterfactual). Nothing here is stored: X is a pure function of state.
import { rndBinom } from './rng.js';
import { NPI_COUNT, NPI_INDEX } from './catalogs.js';
import { mimicReports, resolveNode } from './process.js';
import { clamp, clamp01, emit } from './util.js';
import { HOOKS, applyEffects, evalCondition } from './events.js';
import { nationalX, nationalXShadow } from './national.js';
import { infoX } from './infosec.js';

const fillTo = (X, k, n, v) => { if (!X[k]) X[k] = new Array(n).fill(v); return X[k]; };

/** Era part of X (identical for both lines; also used during the silent pre-history). */
export function eraX(era, wc, X) {
  if (!era) return X;
  const n = wc.n;
  if (era.travel.air !== 1) X.air = era.travel.air;
  if (era.travel.land !== 1) X.landK = era.travel.land;
  if (era.info.delay) X.delay = era.info.delay;
  if (era.info.asc !== 1) X.ascMul = era.info.asc;
  if (era.info.censor > 0) { const c = fillTo(X, 'censor', n, 1); for (let i = 0; i < n; i++) c[i] *= 1 - era.info.censor; }
  const h = era.health;
  if (h.care !== 1) X.careMul = h.care;
  if (h.beds !== 1) X.bedsAll = h.beds;
  if (h.ipc !== 1) { const a = fillTo(X, 'ipc', n, 0); for (let i = 0; i < n; i++) a[i] += wc.ipc[i] * (h.ipc - 1); }
  if (h.trace !== 1) { const a = fillTo(X, 'capTrace', n, 1), t = fillTo(X, 'tti', n, 1); for (let i = 0; i < n; i++) { a[i] *= h.trace; t[i] *= Math.min(1.5, Math.sqrt(h.trace)); } }
  return X;
}

/** Persistent scalar nudges set by tools and `sim` hooks (saved with the state). */
export function sxOf(state) {
  if (!state.sx) state.sx = { proc: 1, ipc: 0, trace: 0, asc: 0, red: 1, ifr: 1, air: 1, mimic: 1 };
  return state.sx;
}

/** Build both modifier objects for today. Returns { xm, xs } (either may be null when nothing applies). */
import { reservoirX } from './reservoir.js';
export function buildX(state, world, env) {
  const wc = env.wc, n = wc.n, era = state.era || null, sc = state.path;
  const any = era || state.nat || state.info || state.sx || state.procCtl || state.rsv || (sc.processes && sc.processes.some((p) => p.kind === 'mimic')) || (state.cal && state.cal.length);
  if (!any) return { xm: null, xs: null };
  const xm = eraX(era, wc, {}), xs = eraX(era, wc, {});
  if (state.nat) { nationalX(state, world, env, xm); nationalXShadow(state, world, env, xs); }
  if (state.info) infoX(state, world, env, xm);
  const sx = state.sx;
  if (sx) {
    if (sx.red !== 1) xm.redAll = (xm.redAll ?? 1) * sx.red;
    if (sx.ifr !== 1) xm.ifrAll = (xm.ifrAll ?? 1) * sx.ifr;
    if (sx.air !== 1) xm.air = (xm.air ?? 1) * sx.air;
    if (sx.ipc) { const a = fillTo(xm, 'ipc', n, 0); for (let i = 0; i < n; i++) a[i] += sx.ipc; }
    if (sx.asc) { const a = fillTo(xm, 'asc', n, 0); for (let i = 0; i < n; i++) a[i] += sx.asc; }
    if (sx.trace) { const a = fillTo(xm, 'tti', n, 1); const f = clamp(1 + sx.trace, 0.3, 2); for (let i = 0; i < n; i++) a[i] *= f; }
  }
  if (sc.processes) {
    const ctl = state.procCtl || null, k = sx ? sx.proc : 1;
    if (ctl || k !== 1) xm.procMul = sc.processes.map((_, i) => clamp((ctl && ctl[i] !== undefined ? ctl[i] : 1) * k, 0, 4));
    if (state.rsv) { xm.rsv = reservoirX(state); if (state.rsv.abroad) xs.rsv = reservoirX(state, true); }
    if (sc.processes.some((p) => p.kind === 'mimic')) {
      xm.fake = new Array(n).fill(0); mimicReports(state.main, world, env, sx ? sx.mimic : 1, xm.fake);
      if (state.shadow !== state.main) { xs.fake = new Array(n).fill(0); mimicReports(state.shadow, world, env, 1, xs.fake); }
    }
  }
  return { xm, xs };
}

// ------------------------------------------------------------------------------------------------ `sim` hooks
HOOKS.sim = (state, world, e, ci) => {
  const sx = sxOf(state), x = e.x, m = state.main, n = m.tru.length;
  const nodes = state.nat ? HOOKS.homeList(state, world) : (ci >= 0 ? [ci] : [m.origin]);
  switch (e.hook) {
    case 'source': case 'env': sx.proc = clamp(sx.proc * (x >= 0 ? Math.pow(0.75, x) : 1 + 0.25 * -x), 0.02, 4); if (x > 0 && state.path.spill > 0 && x >= 2) m.srcCtl = 1; break;
    case 'exposure': {                                     // one-off exposure of a small named group (a field team, a ward)
      const i = ci >= 0 ? ci : m.origin, k = Math.min(Math.round(6 * Math.abs(x)), Math.max(0, m.S[i] - m.NS[i]));
      if (x > 0 && k > 0) { m.S[i] -= k; m.E[0][i] += k; m.C[0][i] += k; m.cum[i] += k; m.strains[0].tot += k; }
      break;
    }
    case 'theatre': for (const i of nodes) { m.eco[i] = clamp(m.eco[i] - 0.02 * x, 0.2, 1); m.tru[i] = clamp(m.tru[i] - 0.015 * x, 0.05, 0.95); m.fat[i] = clamp01(m.fat[i] + 0.02 * x); } break;
    case 'ipc': sx.ipc = clamp(sx.ipc + 0.2 * x, -0.4, 0.6); break;
    case 'trace': case 'quarantine_fix': sx.trace = clamp(sx.trace + 0.2 * x, -0.5, 0.8); break;
    case 'ascertain': sx.asc = clamp(sx.asc + x, -0.4, 0.5); break;
    case 'care': sx.ifr = clamp(sx.ifr * (1 - 0.1 * x), 0.3, 2); break;
    case 'steroids': sx.ifr = clamp(sx.ifr * (1 - 0.1 * x * (state.path.tools?.steroids ?? 0)), 0.3, 2); break;
    case 'lockdown': for (const i of nodes) { const idx = i * NPI_COUNT + NPI_INDEX.stayhome; m.pinLv[idx] = x >= 1 ? 3 : 2; m.pinUntil[idx] = state.day + Math.round(30 * Math.max(0.3, x)); m.fat[i] = clamp01(m.fat[i] + 0.04 * x); } break;
    case 'panic': for (const i of nodes) { m.info[i] = clamp(m.info[i] + 0.06 * x, 0.01, 0.98); m.fear[i] = clamp01(m.fear[i] + 0.05 * x); } break;
    case 'alert': for (const i of nodes) m.alert[i] = clamp01(m.alert[i] + 0.15 * x); break;
    case 'misalloc': state.res.funds = Math.max(-50, state.res.funds - 15 * x); sx.asc = clamp(sx.asc - 0.03 * x, -0.4, 0.5); break;
    case 'solidarity': state.meters.sol = clamp01(state.meters.sol + 0.06 * x); break;
    default: break;
  }
};

// ------------------------------------------------------------------------------------------------ era: scripted pulses & beats
/** Scripted importation pulses (troop ships, pilgrimages…): infections placed directly, in both world lines. */
function pulse(core, world, wc, p, day, mul = 1) {
  const ci = resolveNode(world, p.to, p.city);
  if (ci < 0) return 0;
  const span = p.days || 1;
  if (day < p.day || day >= p.day + span) return 0;
  let k = 0; for (let q = 1; q < core.strains.length; q++) if (!core.strains[q].agent && core.strains[q].tot > core.strains[k].tot) k = q;
  const x = Math.min(Math.max(0, core.S[ci] - core.NS[ci]), Math.floor((p.x * mul) / span) + (rndBinom(core.rng, 1, ((p.x * mul) / span) % 1)));
  if (x > 0) { core.S[ci] -= x; core.E[k][ci] += x; core.C[k][ci] += x; core.cum[ci] += x; }
  return x;
}
/** A pulse with `by` is a cluster the player can prevent: the flag it names (0 = as recorded, 100 = prevented, negative = worse) scales it in the player's own line only. */
const pulseScale = (state, p) => (p.by ? clamp(1 - (Number(state.flags[p.by]) || 0) / 100, 0.08, 2.5) : 1);
export function stepEra(state, world, env) {
  const era = state.era; if (!era) return;
  const day = state.day;
  for (const p of era.pulses) { pulse(state.main, world, env.wc, p, day, pulseScale(state, p)); if (state.shadow !== state.main) pulse(state.shadow, world, env.wc, p, day); }
  if (!era.scriptedBeats.length) return;
  const done = state.eraBeats || (state.eraBeats = {});
  for (const b of era.scriptedBeats) {
    if (done[b.id] !== undefined) continue;
    if (b.day !== undefined && day < b.day) continue;
    if (b.when !== undefined && !evalCondition(state, world, b.when, -1)) continue;
    done[b.id] = day;
    const ci = typeof b.at === 'string' ? resolveNode(world, b.at, b.city) : -1;
    if (b.effects) applyEffects(state, world, b.effects, ci);
    emit(state, { type: 'beat', key: b.titleKey || 'sim.era.beat', title: b.title, bodyKey: b.bodyKey, body: b.body, beat: b.id, sev: b.sev || 'info', cine: b.cine, ci: ci >= 0 ? ci : undefined });
  }
}

/** Pre-history pulses (day < 0) for one core. */
export function prePulses(core, world, wc, era, day) { if (era) for (const p of era.pulses) pulse(core, world, wc, p, day); }
