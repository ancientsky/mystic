// Epidemic core: one "world line" (used twice — the real game and the counterfactual shadow).
// Metapopulation, stochastic, multi-strain S-E-I-H-R-D-V with importation, hospital capacity, vaccination,
// waning, seasonality, variants and the reporting (fog-of-war) pipeline. Integer compartments: population is conserved.
import { rnd, rndBinom, rndPoisson, rndNorm, rndRound, rndWeighted, rndRange } from './rng.js';
import { NPI_COUNT } from './catalogs.js';

export const MAX_STRAINS = 4;
const TWO_PI = 6.283185307179586;
const TRAVEL_K = 1.6;       // trips are round trips of several days: infections moved per infectious traveller-day
let scratchA = [], scratchB = [];

const zeros = (n, v = 0) => new Array(n).fill(v);

export function createCore(world, wc, sc, rng, originCi) {
  const n = wc.n, z = () => zeros(n);
  const core = {
    day: 0, rng: rng.slice(), origin: originCi, mute: 0,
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
      const imm = Math.min(0.955, 0.47 + 0.49 * (c.vaxInfra ?? 0.6)) - 0.05 * (1 - core.tru[i]);
      core.V[i] = Math.round(pop * Math.max(0, imm)); core.S[i] -= core.V[i]; core.vax.doses[i] = core.V[i]; core.vax.base[i] = core.V[i];
    }
    core.NS[i] = Math.min(core.S[i], Math.round(pop * (1 - Math.min(1, frac))));
  }
  const seed = Math.min(sc.seedInf, Math.max(0, core.S[originCi] - core.NS[originCi]));
  core.E[0][originCi] = seed; core.S[originCi] -= seed; core.cum[originCi] = seed; core.C[0][originCi] = seed;
  const cv = sc.counter.vax;
  if (cv) Object.assign(core.vax, { ve: cv.ve, stock: cv.stock, rate: cv.rate, waning: cv.waning || 0 });
  if (sc.counter.tx) Object.assign(core.tx, { eff: sc.counter.tx.eff, pep: sc.counter.tx.pep || 0 });
  return core;
}

function seasonFactor(sc, wc, world, i, doy) {
  const s = sc.season;
  if (!s || !s.amp) return 1;
  if (s.mode === 'winter') return 1 + s.amp * wc.seasAmp[i] * Math.cos(TWO_PI * (doy - wc.seasPhase[i]) / 365);
  const cl = world.countries[i].climate;
  const amp = cl === 'temperate' || cl === 'continental' ? Math.min(0.95, s.amp * 2) : cl === 'tropical' ? s.amp * 0.6 : s.amp;
  return 1 + amp * Math.cos(TWO_PI * (doy - wc.rainPhase[i]) / 365);
}

/** Advance one world line by one day. env = { sc, wc, tb, doy0, r0Mult, mutMult }. */
export function stepCore(core, world, env) {
  const { sc, wc, tb } = env;
  const n = wc.n, rng = core.rng, g = core.g, effW = tb.effW;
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
    for (let k = 0; k < 8; k++) { const lv = npi[b + k]; if (lv) red *= 1 - (lv / 3) * cp * effW[k]; }
    red *= 1 - fear[i];
    const detSym = Math.min(1, asc[i] / tb.visible);
    const cap = wc.capTrace[i] * g.capMul * (1 + 4 * xTrace[i]);
    const sat = Math.min(1, cap / (core.r7[i] + 1));
    const ttiCap = Math.min(0.95, wc.ttiBase[i] * g.traceMul + xTrace[i]);
    red *= 1 - Math.min(0.9, tb.traceability * 0.7 * detSym * ttiCap * sat * (1 + pep));
    if (xBur[i]) red *= 1 - xBur[i] * burW;
    if (xVec[i] || g.vec) red *= 1 - Math.min(0.9, xVec[i] + g.vec) * vecW;
    if (xRing[i]) red *= 1 - xRing[i];
    const ipc = Math.min(1, wc.ipc[i] + xIpc[i]);
    red *= 1 - sc.noso * ipc;
    const season = seasonFactor(sc, wc, world, i, doy);
    const atRisk = pop - NS[i] > 1 ? pop - NS[i] : 1;
    const beta0 = sc.r0 * env.r0Mult * pInf * red * season * wc.contact[i];
    // --- severity / care
    const ageF = sc.ageSkew ? Math.exp(sc.ageSkew * wc.ageDev[i] * 0.045) : 1;
    const careQ = Math.min(0.98, wc.careQ[i] + xCare[i] + g.care) * (0.6 + 0.4 * core.hcw[i]);
    const ifrCare = sc.ifr + (sc.ifrPoor - sc.ifr) * (1 - careQ);
    const txMul = txOn ? 1 - Math.min(1, wc.txAcc[i] * 0.6 + xTx[i]) * (1 - core.tx.eff) : 1;
    const bedCap = wc.bedCap[i] * (1 + xBeds[i]) * core.hcw[i];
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
        const dU = un > 0 ? rndBinom(rng, un, Math.min(1, sc.ifrPoor * 1.15 * st.sev * ageF / pH)) : 0;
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

  // --- spillover at the source (and a pre-detection guard so an undetected outbreak never silently dies out)
  {
    const o = core.origin; let add = 0;
    const lam = sc.spill * (core.srcCtl ? 0.08 : 1) * seasonFactor(sc, wc, world, o, doy);
    if (lam > 0) add = rndPoisson(rng, lam);
    if (core.detDay < 0 && !anyActive && add === 0) add = 3;
    add = Math.min(add, Math.max(0, S[o] - NS[o]));
    if (add > 0) { S[o] -= add; E[0][o] += add; C[0][o] += add; core.cum[o] += add; core.nI[o] += add; tot.newInf += add; strains[0].tot += add; anyActive = true; }
  }

  // --- importation along air & land links
  if (anyActive) {
    if (scratchA.length < n) { scratchA = zeros(n); scratchB = zeros(n); }
    const entA = scratchA, entL = scratchB;
    for (let j = 0; j < n; j++) {
      const scr = (npi[j * NPI_COUNT + 8] / 3) * Math.min(0.85, 0.35 * (1 + 0.25 * g.border) * g.borderEff) * (0.5 + 0.5 * tb.visible);
      const brd = (npi[j * NPI_COUNT + 9] / 3) * 0.92;
      entA[j] = (1 - scr) * (1 - brd); entL[j] = (1 - scr * 0.6) * (1 - brd * 0.7);
    }
    for (let i = 0; i < n; i++) {
      const air = wc.air[i], land = wc.land[i];
      const brd = (npi[i * NPI_COUNT + 9] / 3) * 0.92;
      const exA = (1 - brd) * (1 - g.travelAdv), exL = 1 - brd * 0.7;
      let lamAir = -1, lamLand = 0;                       // link sums do not depend on the strain: computed lazily, once per node
      for (let k = 0; k < K; k++) {
        const mob = E[k][i] + I[k][i] * mobF;
        if (mob <= 0) continue;
        if (lamAir < 0) {
          lamAir = 0;
          for (let a = 0; a < air.length; a += 2) lamAir += air[a + 1] * entA[air[a]];
          lamAir *= exA;
          for (let a = 0; a < land.length; a += 2) lamLand += land[a + 1] * entL[land[a]];
          lamLand *= exL;
        }
        const lamSum = lamAir + lamLand, lamTot = lamSum * (mob / wc.pop[i]) * TRAVEL_K;
        if (lamTot < 1e-7) continue;
        let m = lamTot < 0.03 ? (rnd(rng) < lamTot ? 1 : 0) : rndPoisson(rng, lamTot);
        if (m > 16) {                                      // many travellers: spread proportionally over the links in one pass
          const perA = m * exA / lamSum, perL = m * exL / lamSum, Ek = E[k], Ck = C[k];
          for (let pass = 0; pass < 2; pass++) {
            const lk = pass ? land : air, ent = pass ? entL : entA, per = pass ? perL : perA;
            for (let a = 0; a < lk.length; a += 2) {
              const j = lk[a], x = per * lk[a + 1] * ent[j];
              let q = Math.floor(x); if (rnd(rng) < x - q) q++;
              const room = S[j] - NS[j]; if (q > room) q = room;
              if (q <= 0) continue;
              S[j] -= q; Ek[j] += q; Ck[j] += q; core.cum[j] += q; core.nI[j] += q; tot.newInf += q; strains[k].tot += q;
            }
          }
          continue;
        }
        while (m-- > 0) {
          let r = rnd(rng) * lamSum, j = -1;
          if (r < lamAir) { r /= exA; for (let a = 0; a < air.length; a += 2) { r -= air[a + 1] * entA[air[a]]; if (r <= 0) { j = air[a]; break; } } }
          else { r = (r - lamAir) / exL; for (let a = 0; a < land.length; a += 2) { r -= land[a + 1] * entL[land[a]]; if (r <= 0) { j = land[a]; break; } } }
          if (j < 0 || S[j] - NS[j] <= 0) continue;
          S[j]--; E[k][j]++; C[k][j]++; core.cum[j]++; core.nI[j]++; tot.newInf++; strains[k].tot++;
        }
      }
    }
  }

  stepVaccination(core, wc);
  stepVariants(core, wc, env);
  stepReporting(core, world, env);
  core.day++;
}

function stepVaccination(core, wc) {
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
    if (d <= 0) { w[i] = 0; continue; }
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
  else for (let k = 1; k < strains.length; k++) if (strains[k].tot === 0) { slot = k; break; }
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
  const { sc, wc, tb } = env, n = wc.n, rng = core.rng, g = core.g, tot = core.tot;
  const dxF = core.dx ? 1 : 0.3, cs = world.countries;
  // until the outbreak is recognised anywhere, isolated cases are rarely reported as such (cluster recognition)
  const unseen = core.detDay < 0 ? Math.min(1, (sc.novel ? 0.05 : 0.12) * (1 + 0.6 * g.ebs)) : 0;
  let rep = 0, repD = 0, newRep = 0, newRepD = 0, r7 = 0, d7 = 0, t7 = 0, dead = 0, cum = 0, act = 0, aff = 0, vaxed = 0, immune = 0, strSum = 0;
  const K = core.strains.length;
  for (let i = 0; i < n; i++) {
    const on = core.on[i], nd = core.nD[i];
    let a = wc.ascBase[i] * dxF + g.asc + core.xAsc[i];
    a = (a < 0.01 ? 0.01 : a > 0.95 ? 0.95 : a) * tb.visible;
    if (on > 0) { const st = wc.capTest[i] * g.labMul / (on * (1 - sc.asymp) + 1); if (st < 1) a *= st < 0.15 ? 0.15 : st; }
    core.asc[i] = a;
    if (unseen) a *= unseen;
    let det = on > 0 && !core.mute ? rndBinom(rng, on, a) : 0;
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
      let delay = wc.delay[i] - g.delay + (core.dx ? 0 : 3); if (delay < 1) delay = 1;
      out = rndRound(rng, core.pq[i] / delay); if (out > core.pq[i]) out = core.pq[i];
      core.pq[i] -= out; core.rc[i] += out;
      if (out > 0 && core.det[i] < 0) core.det[i] = core.day;
    }
    let outD = 0;
    if (nd > 0 || core.dq[i] > 0) {
      let aD = (0.25 + 0.65 * wc.ghs[i] + core.xAsc[i] + g.asc) * (core.dx ? 1 : 0.5); if (aD > 0.97) aD = 0.97;
      if (core.con[i]) aD *= 0.2;
      core.dq[i] += nd > 0 && !core.mute ? rndBinom(rng, nd, aD) : 0;
      let delay = wc.delay[i] - g.delay + 3; if (delay < 1) delay = 1;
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
