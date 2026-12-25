// Epidemic core: one "world line" (used twice — the real game and the counterfactual shadow).
// Metapopulation, stochastic, multi-strain S-E-I-H-R-D-V with importation, hospital capacity, vaccination,
// waning, seasonality, variants and the reporting (fog-of-war) pipeline. Integer compartments: population is conserved.
import { rnd, rndBinom, rndPoisson, rndNorm, rndRound, rndWeighted, rndRange } from './rng.js';
import { NPI_COUNT } from './catalogs.js';
import { stepProcesses, newProcState, resolveNode } from './process.js';

export const MAX_STRAINS = 4;
const TWO_PI = 6.283185307179586;
const TRAVEL_K = 1.6;       // trips are round trips of several days: infections moved per infectious traveller-day
let scratchA = [], scratchB = [];

const zeros = (n, v = 0) => new Array(n).fill(v);

// Common random numbers (since round 4): both world lines draw each node's daily randomness from a substream keyed by
// (game key, day, node, stage), so the lines stay coupled wherever their states are similar and a difference between
// them reflects policy rather than a desynchronised generator. Cores without `crn` (older saves) keep one stream.
const SUB = [0, 0, 0, 0];
function subSeed(crn, day, i, stage) {
  let h = Math.imul(crn[0] ^ Math.imul(day + 7919, 0x9E3779B1), 0x85EBCA6B) ^ Math.imul(i * 3 + stage + 1, 0xC2B2AE35);
  h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 13;
  SUB[0] = h | 0; SUB[1] = Math.imul(h ^ crn[1], 0x9E3779B1) | 0; SUB[2] = (crn[1] + Math.imul(i + 1, 40503) + day) | 0; SUB[3] = 1;
  for (let k = 0; k < 6; k++) rnd(SUB);
}
export function createCore(world, wc, sc, rng, originCi) {
  const n = wc.n, z = () => zeros(n);
  const core = {
    day: 0, rng: rng.slice(), crn: [rng[1] ^ 0x165667b1, rng[2] | 0], origin: originCi, mute: 0,
    S: wc.pop.slice(), NS: z(), V: z(), R: z(), H: z(), Hd: z(), D: z(), cum: z(),
    E: [z()], I: [z()], C: [z()],
    strains: [{ id: 0, parent: -1, tr: 1, esc: 0, sev: 1, born: 0, ci: originCi, det: 1, detDay: 0, tot: 0 }], nextStrain: 1,
    nI: z(), nD: z(), on: z(), asc: z(), occ: z(),
    rc: z(), rd: z(), nr: z(), nrd: z(), pq: z(), dq: z(), r7: z(), r21: z(), d7: z(), t7: z(), det: zeros(n, -1),
    npi: zeros(n * NPI_COUNT), pinLv: zeros(n * NPI_COUNT), pinUntil: zeros(n * NPI_COUNT),
    rung: z(), rungDay: z(), floor: z(), floorUntil: z(), ease: z(), sub: z(),
    comp: z(), fat: z(), tru: z(), eco: zeros(n, 1), fear: z(), info: zeros(n, 0.03), alert: z(), str: z(), con: z(), conX: zeros(n, -1), hcw: zeros(n, 1),
    xAsc: z(), xTrace: z(), xIpc: z(), xBur: z(), xVec: z(), xRing: z(), xCare: z(), xBeds: z(), xTx: z(), xUptake: z(), xComms: z(),
    g: { asc: 0, delay: 0, seq: 0, ww: 0, border: 0, ebs: 0, rumor: 0, travelAdv: 0, pheic: 0, traceMul: 1, capMul: 1, labMul: 1, borderEff: 1, coop: 1, infoMul: 1, care: 0, vec: 0 },
    dx: sc.counter.dx ? 1 : 0, known: 0, srcCtl: 0, detDay: -1, econ: 1, trust: 0.5, infodemic: 0.03,
    vax: { ready: 0, ve: 0, stock: 0, rate: 0, policy: 'donor', cold: 0.45, waning: 0, doses: z(), base: z(), given: 0 },
    tx: { ready: 0, eff: 1, pep: 0 },
    tot: { act: 0, newInf: 0, newD: 0, dead: 0, cum: 0, rep: 0, repD: 0, newRep: 0, newRepD: 0, hosp: 0, r7: 0, d7: 0, t7: 0, affected: 0, overload: 0, vaxed: 0, immune: 0, str: 0 },
  };
  const cs = world.countries, mode = sc.susc?.mode || 'all';
  for (let i = 0; i < n; i++) {
    const c = cs[i], pop = wc.pop[i];
    core.tru[i] = Math.min(0.95, Math.max(0.05, c.trust ?? 0.5));
    core.comp[i] = 0.3 + 0.45 * core.tru[i] + 0.15 * (c.gov ?? 0.5);
    let frac = 1;
    if (mode === 'network') frac = (sc.susc.frac || 0.05) * (0.6 + 0.8 * (c.urban ?? 0.55));
    else if (mode === 'wash') frac = Math.pow(1 - Math.min(0.995, c.wash ?? 0.7), 1.4) * 0.9 + 0.004;
    else if (mode === 'climate') {
      frac = (({ tropical: 0.5, arid: 0.16, temperate: 0.05, continental: 0.01, polar: 0 })[c.climate] ?? 0.05) * (0.55 + 0.75 * (c.urban ?? 0.55)) * (sc.susc.scale ?? 1);
      if (sc.susc.preImm && c.climate === 'tropical' && (c.continent === 'Africa' || c.continent === 'South America')) {   // routine immunisation in endemic zones
        const v = Math.round(pop * frac * sc.susc.preImm * (0.4 + 0.6 * (c.vaxInfra ?? 0.6)));
        core.V[i] = v; core.S[i] -= v; core.vax.doses[i] = v; core.vax.base[i] = v;
      }
    }
    else if (mode === 'immune') {
      const imm = (Math.min(0.955, 0.47 + 0.49 * (c.vaxInfra ?? 0.6)) - 0.05 * (1 - core.tru[i])) * (sc.susc.scale ?? 1);   // scale < 1: an era with weaker routine immunisation (round 4)
      core.V[i] = Math.round(pop * Math.max(0, imm)); core.S[i] -= core.V[i]; core.vax.doses[i] = core.V[i]; core.vax.base[i] = core.V[i];
    }
    core.NS[i] = Math.min(core.S[i], Math.round(pop * (1 - Math.min(1, frac))));
  }
  const seed = Math.min(sc.seedInf, Math.max(0, core.S[originCi] - core.NS[originCi]));
  core.E[0][originCi] = seed; core.S[originCi] -= seed; core.cum[originCi] = seed; core.C[0][originCi] = seed;
  const cv = sc.counter.vax;
  if (cv) Object.assign(core.vax, { ve: cv.ve, stock: cv.stock, rate: cv.rate, waning: cv.waning || 0 });
  if (sc.counter.tx) Object.assign(core.tx, { eff: sc.counter.tx.eff, pep: sc.counter.tx.pep || 0 });
  // --- since round 2: unrelated concurrent agents (extra strain slots that never recombine) and scripted processes
  for (const a of sc.agents || []) {
    if (core.strains.length >= MAX_STRAINS) break;
    const at = resolveNode(world, a.node, a.city);
    core.strains.push({ id: core.nextStrain++, parent: -1, tr: a.tr, esc: 1, sev: a.sev, born: 0, ci: at >= 0 ? at : originCi, det: 0, detDay: -1, tot: 0, agent: 1 });
    core.E.push(z()); core.I.push(z()); core.C.push(z());
  }
  if (sc.processes && sc.processes.length) core.proc = newProcState(sc);
  return core;
}

function seasonFactor(sc, wc, world, i, doy) {
  const s = sc.season;
  if (!s || !s.amp) return 1;
  if (s.mode === 'winter') return 1 + s.amp * wc.seasAmp[i] * Math.cos(TWO_PI * (doy - wc.seasPhase[i]) / 365);
  if (s.mode === 'summer') return 1 + s.amp * Math.cos(TWO_PI * (doy - wc.seasPhase[i] - 150) / 365);   // early-summer peak (enteroviruses); since round 2
  const cl = world.countries[i].climate;
  const amp = cl === 'temperate' || cl === 'continental' ? Math.min(0.95, s.amp * 2) : cl === 'tropical' ? s.amp * 0.6 : s.amp;
  return 1 + amp * Math.cos(TWO_PI * (doy - wc.rainPhase[i]) / 365);
}

/** Advance one world line by one day. env = { sc, wc, tb, doy0, r0Mult, mutMult }. */
/** A carrier leaves node i (long-incubation agents: the traveller is the same infected person, not a new infection). */
function moveOut(core, k, i, q) {
  const E = core.E[k], I = core.I[k], e = Math.min(q, E[i]);
  E[i] -= e; I[i] -= q - e; core.S[i] += q;
  core.C[k][i] = Math.max(0, core.C[k][i] - q); core.cum[i] = Math.max(0, core.cum[i] - q);
}
export function stepCore(core, world, env) {
  const { sc, wc, tb } = env;
  // X: optional exogenous modifiers of this world line (national mode, era rules, mystery tools); null in a plain game
  const X = (core === env.mainCore ? env.xm : env.xs) || null;
  const n = wc.n, g = core.g, effW = tb.effW, crn = core.crn || null;
  let rng = crn ? SUB : core.rng;                          // common random numbers: one substream per (day, node, stage)
  const hospSetting = sc.setting === 'hospital';
  const { S, NS, V, R, H, Hd, D, E, I, C, npi, comp, fear, asc, xTrace, xBur, xVec, xRing, xIpc, xCare, xBeds, xTx } = core;
  const strains = core.strains, K = strains.length;
  const doy = (env.doy0 + core.day + 3650) % 365;
  const pLat = 1 / sc.latent, pInf = 1 / sc.infectious, pHos = 1 / sc.hospDays, pDie = 1 / (sc.hospDays * 0.8);
  const pWane = sc.waning > 0 ? 1 / sc.waning : 0, pVW = core.vax.waning > 0 ? 1 / core.vax.waning : 0;
  const rw = sc.routes, burW = rw.fluid * 0.5 + rw.contact * 0.3, vecW = rw.vector * 0.5 + rw.fecal * 0.45;
  const txOn = core.tx.ready ? 1 : 0, pep = txOn ? core.tx.pep : 0;
  const mobF = sc.asymp + (1 - sc.asymp) * (0.25 + 0.5 * sc.presym);
  const tot = core.tot;
  tot.act = 0; tot.newInf = 0; tot.newD = 0; tot.hosp = 0; tot.overload = 0;
  for (let k = 0; k < K; k++) strains[k].tot = 0;
  let anyActive = false;

  for (let i = 0; i < n; i++) {
    const pop = wc.pop[i];
    if (crn) subSeed(crn, core.day, i, 0);
    let act = 0;
    for (let k = 0; k < K; k++) act += E[k][i] + I[k][i];
    const hospN = H[i] + Hd[i];
    core.nI[i] = 0; core.nD[i] = 0; core.on[i] = 0;
    if (pWane && R[i] > 0) { const w = rndBinom(rng, R[i], pWane); R[i] -= w; S[i] += w; }
    if (pVW && V[i] > 0) { const w = rndBinom(rng, V[i], pVW); V[i] -= w; S[i] += w; core.vax.doses[i] = Math.max(0, core.vax.doses[i] - w); }
    if (act === 0 && hospN === 0) { core.occ[i] = 0; continue; }
    anyActive = true;
    // --- transmission modifiers
    let red = 1; const b = i * NPI_COUNT, cp = comp[i];
    if (!hospSetting) {                                    // community measures do nothing against spread confined to wards
      for (let k = 0; k < 8; k++) { const lv = npi[b + k]; if (lv) red *= 1 - (lv / 3) * cp * effW[k]; }
      red *= 1 - fear[i];
    }
    const detSym = Math.min(1, asc[i] / tb.visible);
    let cap = wc.capTrace[i] * g.capMul * (1 + 4 * xTrace[i]);
    if (X && X.capTrace) cap *= X.capTrace[i];
    const sat = Math.min(1, cap / (core.r7[i] + 1));
    const ttiCap = Math.min(0.95, wc.ttiBase[i] * g.traceMul + xTrace[i]);
    let tti = tb.traceability * 0.7 * detSym * ttiCap * sat * (1 + pep);
    if (X) {
      if (X.tti) tti *= X.tti[i];
      if (X.iso && X.iso[i]) red *= 1 - X.iso[i];
      if (X.red) red *= X.red[i];
      if (X.redAll !== undefined) red *= X.redAll;
    }
    red *= 1 - Math.min(0.9, tti);
    if (xBur[i]) red *= 1 - xBur[i] * burW;
    if (xVec[i] || g.vec) red *= 1 - Math.min(0.9, xVec[i] + g.vec) * vecW;
    if (xRing[i]) red *= 1 - xRing[i];
    let ipc = wc.ipc[i] + xIpc[i];
    if (X && X.ipc) ipc += X.ipc[i];
    ipc = ipc > 1 ? 1 : ipc < 0 ? 0 : ipc;
    red *= hospSetting ? 1 - 0.92 * ipc : 1 - sc.noso * ipc;
    const season = seasonFactor(sc, wc, world, i, doy);
    const atRisk = pop - NS[i] > 1 ? pop - NS[i] : 1;
    const beta0 = sc.r0 * env.r0Mult * pInf * red * season * wc.contact[i];
    // --- severity / care
    const ageF = sc.ageSkew ? Math.exp(sc.ageSkew * wc.ageDev[i] * 0.045) : 1;
    let careQ = Math.min(0.98, wc.careQ[i] + xCare[i] + g.care) * (0.6 + 0.4 * core.hcw[i]);
    let sevMul = 1, bedMul = 1;
    if (X) {
      if (X.careMul !== undefined) careQ *= X.careMul;
      if (X.ifr) sevMul = X.ifr[i];
      if (X.ifrAll !== undefined) sevMul *= X.ifrAll;
      if (X.beds) bedMul = X.beds[i];
      if (X.bedsAll !== undefined) bedMul *= X.bedsAll;
    }
    const ifrCare = (sc.ifr + (sc.ifrPoor - sc.ifr) * (1 - careQ)) * sevMul;
    const ifrNone = sc.ifrPoor * 1.15 * sevMul;
    const txMul = txOn ? 1 - Math.min(1, wc.txAcc[i] * 0.6 + xTx[i]) * (1 - core.tx.eff) : 1;
    const bedCap = wc.bedCap[i] * (1 + xBeds[i]) * core.hcw[i] * bedMul;
    let free = bedCap - hospN; if (free < 0) free = 0;
    let newInf = 0, deaths = 0, onsets = 0;
    for (let k = 0; k < K; k++) {
      const st = strains[k], Ek = E[k], Ik = I[k];
      const e = Ek[i], inf = Ik[i];
      if (e === 0 && inf === 0) continue;
      let nE = 0;
      if (inf > 0) {
        let lam = beta0 * st.tr * inf / atRisk;
        if (inf < 400) { const sg = sc.disp * Math.min(1, 3 / Math.sqrt(inf + 1)); lam *= Math.exp(sg * rndNorm(rng) - sg * sg / 2); }
        const p = lam < 1e-4 ? lam : 1 - Math.exp(-lam);
        const sx = S[i] - NS[i];
        if (sx > 0) { const x = rndBinom(rng, sx, p); S[i] -= x; nE += x; }
        if (st.esc > 0) {
          if (R[i] > 0) {
            const share = 1 - C[k][i] / (R[i] + 1);
            if (share > 0) { const x = rndBinom(rng, R[i], p * st.esc * share); R[i] -= x; nE += x; }
          }
          if (V[i] > 0) { const x = rndBinom(rng, V[i], p * st.esc); V[i] -= x; nE += x; }
        }
      }
      const toI = e > 0 ? rndBinom(rng, e, pLat) : 0;
      const out = inf > 0 ? rndBinom(rng, inf, pInf) : 0;
      Ek[i] = e - toI + nE; Ik[i] = inf + toI - out;
      C[k][i] += nE; newInf += nE; onsets += toI;
      if (out > 0) {
        const pH = Math.min(0.98, sc.hosp * st.sev * ageF);
        const need = rndBinom(rng, out, pH);
        const adm = need < free ? need : Math.floor(free);
        const un = need - adm; free -= adm;
        const dA = adm > 0 ? rndBinom(rng, adm, Math.min(1, ifrCare * st.sev * ageF / pH) * txMul) : 0;
        const dU = un > 0 ? rndBinom(rng, un, Math.min(1, ifrNone * st.sev * ageF / pH)) : 0;
        Hd[i] += dA; H[i] += adm - dA; D[i] += dU; deaths += dU;
        R[i] += out - need + un - dU;
      }
      st.tot += Ek[i] + Ik[i];
    }
    if (H[i] > 0) { const x = rndBinom(rng, H[i], pHos); H[i] -= x; R[i] += x; }
    if (Hd[i] > 0) { const x = rndBinom(rng, Hd[i], pDie); Hd[i] -= x; D[i] += x; deaths += x; }
    core.cum[i] += newInf; core.nI[i] = newInf; core.nD[i] = deaths; core.on[i] = onsets;
    const occ = (H[i] + Hd[i]) / bedCap; core.occ[i] = occ;
    if (occ > 0.95) tot.overload++;
    const hT = 1 - 0.45 * Math.min(1, Math.max(0, occ - 0.7) * 2) * (1 - ipc) - 0.25 * sc.noso * (1 - ipc) * Math.min(1, (H[i] + Hd[i]) / (bedCap * 0.3));
    core.hcw[i] += (hT - core.hcw[i]) * 0.04;
    tot.newInf += newInf; tot.newD += deaths; tot.hosp += H[i] + Hd[i];
  }

  rng = core.rng;
  // --- spillover at the source (and a pre-detection guard so an undetected outbreak never silently dies out)
  {
    const o = core.origin; let add = 0;
    const lam = sc.spill * (core.srcCtl ? 0.08 : 1) * seasonFactor(sc, wc, world, o, doy);
    if (lam > 0) add = rndPoisson(rng, lam);
    if (core.detDay < 0 && !anyActive && add === 0 && !sc.processes && !sc.absent) add = 3;
    add = Math.min(add, Math.max(0, S[o] - NS[o]));
    if (add > 0) { S[o] -= add; E[0][o] += add; C[0][o] += add; core.cum[o] += add; core.nI[o] += add; tot.newInf += add; strains[0].tot += add; anyActive = true; }
    if (sc.processes && stepProcesses(core, world, env, X) > 0) anyActive = true;
    if (sc.agents) {                                       // unrelated second agent(s): seeded once, then on their own
      for (let q = 0, k = 0; k < K; k++) {
        const st = strains[k]; if (!st.agent) continue;
        const ag = sc.agents[q++]; if (!ag || st.seeded) continue;
        if (core.day < (ag.day ?? 1 - sc.preDays)) continue;
        st.seeded = 1;
        const x = Math.min(Math.round(ag.seed), Math.max(0, S[st.ci] - NS[st.ci]));
        if (x > 0) { S[st.ci] -= x; E[k][st.ci] += x; C[k][st.ci] += x; core.cum[st.ci] += x; core.nI[st.ci] += x; tot.newInf += x; anyActive = true; }
      }
    }
  }

  // --- importation along air & land links
  if (anyActive) {
    if (scratchA.length < n) { scratchA = zeros(n); scratchB = zeros(n); }
    const entA = scratchA, entL = scratchB;
    for (let j = 0; j < n; j++) {
      const scr = (npi[j * NPI_COUNT + 8] / 3) * Math.min(0.85, 0.35 * (1 + 0.25 * g.border) * g.borderEff) * (0.5 + 0.5 * tb.visible);
      const brd = (npi[j * NPI_COUNT + 9] / 3) * 0.92;
      entA[j] = (1 - scr) * (1 - brd); entL[j] = (1 - scr * 0.6) * (1 - brd * 0.7);
      if (X && X.ent) { entA[j] *= X.ent[j]; entL[j] *= X.ent[j]; }     // national border system at the destination
    }
    const airK = X && X.air !== undefined ? X.air : 1, landK = X && X.landK !== undefined ? X.landK : 1;
    const hm = X && X.src ? X.home : null, sm = hm ? X.src : null, domAll = wc.dom || null, domMul = X && X.dom ? X.dom : null;
    // An agent that is carried for months does not "seed" a new infection wherever a carrier travels: the carrier relocates.
    const relocate = sc.latent + sc.infectious > 120;
    if (crn) rng = SUB;
    for (let i = 0; i < n; i++) {
      if (crn) subSeed(crn, core.day, i, 1);
      const air = wc.air[i], land = wc.land[i], dom = domAll ? domAll[i] : null;
      const brd = (npi[i * NPI_COUNT + 9] / 3) * 0.92;
      const exA = (1 - brd) * (1 - g.travelAdv) * airK, exL = (1 - brd * 0.7) * landK;
      const exD = dom && dom.length ? (domMul ? domMul[i] : 1) : 0, sI = sm ? sm[i] : 1;
      let lamAir = -1, lamLand = 0, lamDom = 0;           // link sums do not depend on the strain: computed lazily, once per node
      for (let k = 0; k < K; k++) {
        const mob = E[k][i] + I[k][i] * mobF;
        if (mob <= 0) continue;
        if (lamAir < 0) {
          lamAir = 0;
          if (hm) {                                          // origin-tiered entry rules apply to links that end in the home territory
            for (let a = 0; a < air.length; a += 2) { const j = air[a]; lamAir += air[a + 1] * entA[j] * (hm[j] ? sI : 1); }
            for (let a = 0; a < land.length; a += 2) { const j = land[a]; lamLand += land[a + 1] * entL[j] * (hm[j] ? sI : 1); }
          } else {
            for (let a = 0; a < air.length; a += 2) lamAir += air[a + 1] * entA[air[a]];
            for (let a = 0; a < land.length; a += 2) lamLand += land[a + 1] * entL[land[a]];
          }
          lamAir *= exA; lamLand *= exL;
          if (exD > 0) { for (let a = 0; a < dom.length; a += 2) lamDom += dom[a + 1]; lamDom *= exD; }
        }
        const lamSum = lamAir + lamLand + lamDom, lamTot = lamSum * (mob / wc.pop[i]) * TRAVEL_K;
        if (lamTot < 1e-7) continue;
        let m = lamTot < 0.03 ? (rnd(rng) < lamTot ? 1 : 0) : rndPoisson(rng, lamTot);
        if (m > 16) {                                      // many travellers: spread proportionally over the links in one pass
          const perA = m * exA / lamSum, perL = m * exL / lamSum, perD = m * exD / lamSum, Ek = E[k], Ck = C[k];
          for (let pass = 0; pass < 3; pass++) {
            const lk = pass === 2 ? dom : pass ? land : air, ent = pass ? entL : entA, per = pass === 2 ? perD : pass ? perL : perA;
            if (!lk || per <= 0) continue;
            for (let a = 0; a < lk.length; a += 2) {
              const j = lk[a], x = pass === 2 ? per * lk[a + 1] : per * lk[a + 1] * ent[j] * (hm && hm[j] ? sI : 1);
              let q = Math.floor(x); if (rnd(rng) < x - q) q++;
              const room = S[j] - NS[j]; if (q > room) q = room;
              if (relocate) { const left = Ek[i] + I[k][i]; if (q > left) q = left; }
              if (q <= 0) continue;
              if (relocate) { moveOut(core, k, i, q); S[j] -= q; Ek[j] += q; Ck[j] += q; core.cum[j] += q; continue; }
              S[j] -= q; Ek[j] += q; Ck[j] += q; core.cum[j] += q; core.nI[j] += q; tot.newInf += q; strains[k].tot += q;
            }
          }
          continue;
        }
        while (m-- > 0) {
          let r = rnd(rng) * lamSum, j = -1;
          if (r < lamAir) { r /= exA; for (let a = 0; a < air.length; a += 2) { const q = air[a]; r -= air[a + 1] * entA[q] * (hm && hm[q] ? sI : 1); if (r <= 0) { j = q; break; } } }
          else if (r < lamAir + lamLand) { r = (r - lamAir) / exL; for (let a = 0; a < land.length; a += 2) { const q = land[a]; r -= land[a + 1] * entL[q] * (hm && hm[q] ? sI : 1); if (r <= 0) { j = q; break; } } }
          else { r = (r - lamAir - lamLand) / exD; for (let a = 0; a < dom.length; a += 2) { r -= dom[a + 1]; if (r <= 0) { j = dom[a]; break; } } }
          if (j < 0 || S[j] - NS[j] <= 0) continue;
          if (relocate) { if (E[k][i] + I[k][i] < 1) break; moveOut(core, k, i, 1); S[j]--; E[k][j]++; C[k][j]++; core.cum[j]++; continue; }
          S[j]--; E[k][j]++; C[k][j]++; core.cum[j]++; core.nI[j]++; tot.newInf++; strains[k].tot++;
        }
      }
    }
  }

  stepVaccination(core, wc, X);
  stepVariants(core, wc, env);
  stepReporting(core, world, env);
  core.day++;
}

function stepVaccination(core, wc, X) {
  const vx = core.vax;
  if (!vx.ready) return;
  vx.stock += vx.rate;
  if (vx.stock < 1) return;
  const n = wc.n, { S, NS, R, D, tru, info, xUptake } = core;
  if (scratchA.length < n) { scratchA = zeros(n); scratchB = zeros(n); }
  const w = scratchA, dem = scratchB; let wSum = 0;
  const pol = vx.policy;
  for (let i = 0; i < n; i++) {
    const atRisk = wc.pop[i] - NS[i] - D[i];
    const uptake = Math.min(0.97, (0.45 + 0.5 * tru[i]) * (1 - 0.5 * info[i]) + xUptake[i] * 0.2);
    const d = uptake * (atRisk - vx.base[i]) - (vx.doses[i] - vx.base[i]);   // pre-existing routine coverage is not a ceiling on campaigns
    dem[i] = d > 0 ? d : 0;
    if (d <= 0 || (X && X.vaxSkip && X.vaxSkip[i])) { w[i] = 0; continue; }   // vaxSkip: nodes supplied by their own national programme
    let x;
    if (pol === 'equity') x = atRisk;
    else if (pol === 'hotspot') x = atRisk * (0.02 + Math.min(1, (core.r7[i] * 7e5) / wc.pop[i] / 50) + core.alert[i] * 0.3);
    else if (pol === 'frontline') x = atRisk * (0.25 + core.alert[i] + core.occ[i]);
    else x = wc.gdp[i] * 4 + atRisk * 0.0005;                   // 'donor': wealth buys the queue
    w[i] = x; wSum += x;
  }
  if (!(wSum > 0)) return;
  const supply = vx.stock; let used = 0;
  for (let i = 0; i < n; i++) {
    if (!w[i]) continue;
    const capD = wc.vaxCap[i] * (0.35 + 0.65 * Math.max(vx.cold, wc.ghs[i])) * (1 + xUptake[i]);
    let give = supply * w[i] / wSum;
    if (give > capD) give = capD;
    if (give > dem[i]) give = dem[i];
    give = Math.floor(give);
    if (give <= 0) continue;
    const sx = S[i] - NS[i]; const pool = sx + R[i] + 1;
    let prot = Math.round(give * vx.ve * (sx > 0 ? sx / pool : 0));
    if (prot > sx) prot = sx > 0 ? sx : 0;
    S[i] -= prot; core.V[i] += prot; vx.doses[i] += give; used += give;
  }
  vx.stock -= used; vx.given += used;
  const ceil = vx.rate * 120 + 5e6;                              // shelf-life / storage ceiling
  if (vx.stock > ceil) vx.stock = ceil;
}

function stepVariants(core, wc, env) {
  const { sc } = env, tot = core.tot, rng = core.rng;
  if (!(sc.mut > 0) || tot.newInf < 200) return;
  const immShare = Math.min(1, tot.immune || 0);
  const hazard = sc.mut * env.mutMult * 3.5e-10 * tot.newInf * (1 + 1.5 * immShare);
  if (rnd(rng) >= hazard) return;
  const strains = core.strains;
  let slot = -1;
  if (strains.length < MAX_STRAINS) slot = strains.length;
  else for (let k = 1; k < strains.length; k++) if (strains[k].tot === 0 && !strains[k].agent) { slot = k; break; }
  if (slot < 0) return;
  const pk = rndWeighted(rng, strains.map((s) => s.tot));
  if (pk < 0) return;
  const ci = rndWeighted(rng, core.I[pk]);
  if (ci < 0 || core.I[pk][ci] < 20) return;
  const par = strains[pk];
  const st = {
    id: core.nextStrain++, parent: par.id, tr: +Math.min(2.4, par.tr * rndRange(rng, 1.1, 1.38)).toFixed(3),
    esc: +Math.min(0.75, par.esc + rndRange(rng, 0.02, 0.2) + 0.3 * immShare * rnd(rng)).toFixed(3),
    sev: +(par.sev * rndRange(rng, 0.65, 1.3)).toFixed(3), born: core.day, ci, det: 0, detDay: -1, tot: 0,
  };
  const n = wc.n, move = Math.min(core.I[pk][ci], 12);
  if (slot === strains.length) { strains.push(st); core.E.push(zeros(n)); core.I.push(zeros(n)); core.C.push(zeros(n)); }
  else { strains[slot] = st; core.E[slot].fill(0); core.I[slot].fill(0); core.C[slot].fill(0); }
  core.I[pk][ci] -= move; core.I[slot][ci] += move; st.tot = move;
}

function stepReporting(core, world, env) {
  const { sc, wc, tb } = env, n = wc.n, g = core.g, tot = core.tot, crn = core.crn || null;
  let rng = crn ? SUB : core.rng;
  const dxF = core.dx ? 1 : 0.3, cs = world.countries;
  const X = (core === env.mainCore ? env.xm : env.xs) || null;
  const lagX = (sc.reportLag || 0) + (X && X.delay ? X.delay : 0), fake = X && X.fake ? X.fake : null;
  // until the outbreak is recognised anywhere, isolated cases are rarely reported as such (cluster recognition)
  const unseen = core.detDay < 0 ? Math.min(1, (sc.novel ? 0.05 : 0.12) * (1 + 0.6 * g.ebs)) : 0;
  let rep = 0, repD = 0, newRep = 0, newRepD = 0, r7 = 0, d7 = 0, t7 = 0, dead = 0, cum = 0, act = 0, aff = 0, vaxed = 0, immune = 0, strSum = 0;
  const K = core.strains.length;
  for (let i = 0; i < n; i++) {
    if (crn) subSeed(crn, core.day, i, 2);
    const on = core.on[i], nd = core.nD[i];
    let a = wc.ascBase[i] * dxF + g.asc + core.xAsc[i];
    if (X) { if (X.asc) a += X.asc[i]; if (X.ascMul !== undefined) a *= X.ascMul; }
    a = (a < 0.01 ? 0.01 : a > 0.95 ? 0.95 : a) * tb.visible;
    if (on > 0) { const st = wc.capTest[i] * g.labMul / (on * (1 - sc.asymp) + 1); if (st < 1) a *= st < 0.15 ? 0.15 : st; }
    core.asc[i] = a;
    if (unseen) a *= unseen;
    let det = on > 0 && !core.mute ? rndBinom(rng, on, X && X.censor ? a * X.censor[i] : a) : 0;
    if (fake && fake[i] > 0 && !core.mute) det += rndPoisson(rng, fake[i]);
    if (X && X.inject && X.inject[i] > 0) det += X.inject[i];              // records written into the official count (fabricated, or a released backlog)   // non-infectious mimic: reports without infections
    if (det > 0 && core.det[i] < 0 && core.pq[i] === 0 && core.rc[i] === 0 && !core.con[i] && core.conX[i] === -1) {
      const tr = cs[i].transp ?? 0.6;
      if (tr < 0.45 && rnd(rng) < 0.8 - 1.5 * tr) core.con[i] = 1; else core.conX[i] = -2; // -2: chose openness
    }
    if (core.con[i]) {
      if (det > 0) det = rndBinom(rng, det, 0.12);
      if (rnd(rng) < 0.012 + 0.02 * g.ebs || core.D[i] > wc.pop[i] * 2e-5 + 150) { core.con[i] = 0; core.conX[i] = core.day; }
    }
    let out = 0;
    if (det > 0 || core.pq[i] > 0) {
      core.pq[i] += det;
      let delay = wc.delay[i] - g.delay + (core.dx ? 0 : 3) + lagX; if (delay < 1) delay = 1;
      out = rndRound(rng, core.pq[i] / delay); if (out > core.pq[i]) out = core.pq[i];
      core.pq[i] -= out; core.rc[i] += out;
      if (out > 0 && core.det[i] < 0) core.det[i] = core.day;
    }
    let outD = 0;
    if (nd > 0 || core.dq[i] > 0) {
      let aD = (0.25 + 0.65 * wc.ghs[i] + core.xAsc[i] + g.asc) * (core.dx ? 1 : 0.5); if (aD > 0.97) aD = 0.97;
      if (core.con[i]) aD *= 0.2;
      if (X && X.censor) aD *= X.censor[i];
      core.dq[i] += nd > 0 && !core.mute ? rndBinom(rng, nd, aD) : 0;
      let delay = wc.delay[i] - g.delay + 3 + (X && X.delay ? X.delay : 0); if (delay < 1) delay = 1;
      outD = rndRound(rng, core.dq[i] / delay); if (outD > core.dq[i]) outD = core.dq[i];
      core.dq[i] -= outD; core.rd[i] += outD;
    }
    core.nr[i] = out; core.nrd[i] = outD;
    let v = core.r7[i] + (out - core.r7[i]) / 7; core.r7[i] = v < 1e-4 ? 0 : v;
    v = core.r21[i] + (out - core.r21[i]) / 21; core.r21[i] = v < 1e-4 ? 0 : v;
    v = core.d7[i] + (outD - core.d7[i]) / 7; core.d7[i] = v < 1e-4 ? 0 : v;
    v = core.t7[i] + (core.nI[i] - core.t7[i]) / 7; core.t7[i] = v < 1e-4 ? 0 : v;
    rep += core.rc[i]; repD += core.rd[i]; newRep += out; newRepD += outD; r7 += core.r7[i]; d7 += core.d7[i]; t7 += core.t7[i];
    dead += core.D[i]; cum += core.cum[i]; if (core.rc[i] > 0) aff++;
    for (let k = 0; k < K; k++) act += core.E[k][i] + core.I[k][i];
    vaxed += core.vax.doses[i]; immune += core.V[i] + core.R[i]; strSum += core.str[i] * wc.pop[i];
  }
  tot.rep = rep; tot.repD = repD; tot.newRep = newRep; tot.newRepD = newRepD; tot.r7 = r7; tot.d7 = d7; tot.t7 = t7;
  tot.dead = dead; tot.cum = cum; tot.act = act; tot.affected = aff; tot.vaxed = vaxed / wc.totalPop; tot.immune = immune / wc.totalPop;
  tot.str = strSum / wc.totalPop;
  if (core.detDay < 0 && rep > 0) core.detDay = core.day;
  rng = core.rng;
  for (let k = 1; k < K; k++) {                                   // variant detection by sequencing
    const st = core.strains[k];
    if (st.det || st.tot <= 0) continue;
    if (rnd(rng) < (0.004 + 0.02 * g.seq) * Math.log10(1 + st.tot)) { st.det = 1; st.detDay = core.day; }
  }
}

/** Population accounted for in country i (must always equal the initial population). */
export function corePopulation(core, i) {
  let x = core.S[i] + core.V[i] + core.R[i] + core.H[i] + core.Hd[i] + core.D[i];
  for (let k = 0; k < core.strains.length; k++) x += core.E[k][i] + core.I[k][i];
  return x;
}
