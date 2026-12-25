// Societies & autonomous governments for one world line: risk perception, NPI ladders, compliance, fatigue,
// fear-driven behaviour change, economy, public trust and the infodemic (a contagion of its own).
import { NPIS, NPI_COUNT } from './catalogs.js';

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const ECON = NPIS.map((x) => x.econ), FAT = NPIS.map((x) => x.fat);
const ECON_SUM = ECON.reduce((a, b) => a + b, 0), FAT_SUM = FAT.reduce((a, b) => a + b, 0);

/** env = { sc, wc, tb, coop } ; called once per day after stepCore. */
export function stepSociety(core, world, env) {
  const { wc, tb } = env, n = wc.n, cs = world.countries, day = core.day, g = core.g;
  const detected = core.detDay >= 0;
  const lv = tb.lethality;
  const gThreat = detected ? clamp(Math.log10(1 + core.tot.r7 * 7) / 5.5 * (0.5 + lv) + 0.18 * g.pheic, 0, 1) : 0;
  const ladder = core.known ? tb.specific : tb.generic, L = ladder.length;
  let ecoW = 0, truW = 0, infW = 0;
  const worldEco = core.econ;

  for (let i = 0; i < n; i++) {
    const pop = wc.pop[i], b = i * NPI_COUNT;
    // --- perceived threat (from *reported* data)
    const c7 = core.r7[i] * 7e5 / pop, d7 = core.d7[i] * 7e6 / pop;
    const m = c7 * (0.3 + lv * 14) + d7 * 2;
    const own = detected ? clamp(Math.log10(1 + m) / 1.7, 0, 1) : 0;
    let nb = 0; const nbr = wc.nbr[i];
    for (let k = 0; k < nbr.length; k++) if (core.alert[nbr[k]] > nb) nb = core.alert[nbr[k]];
    const T = Math.max(own, 0.5 * nb, 0.5 * gThreat);
    core.alert[i] += (T - core.alert[i]) * 0.2;

    // --- stringency of measures in force
    let eLoss = 0, fW = 0;
    for (let k = 0; k < NPI_COUNT; k++) { const l = core.npi[b + k]; if (l) { eLoss += (l / 3) * ECON[k]; fW += (l / 3) * FAT[k]; } }
    const strF = fW / FAT_SUM, sub = core.sub[i] > day;
    core.str[i] = eLoss / ECON_SUM;

    // --- fear-driven voluntary behaviour change
    const fT = tb.fearMax * Math.min(1, Math.log10(1 + d7 * (1 + 5 * lv)) / 1.5) * (1 - 0.5 * core.fat[i]);
    core.fear[i] += (fT - core.fear[i]) * 0.08;

    // --- fatigue, compliance
    let f = core.fat[i] + 0.0045 * Math.pow(strF, 1.5) * (sub ? 0.55 : 1) * (1.3 - 0.6 * core.tru[i]) - 0.007 * (1 - strF) * core.fat[i];
    core.fat[i] = f = clamp(f, 0, 1);
    // people follow measures in proportion to the threat they perceive (the prevention paradox)
    core.comp[i] = clamp((0.5 + 0.38 * core.tru[i] + 0.12 * (cs[i].gov ?? 0.5) + core.xComms[i] * 0.1) * (0.45 + 0.55 * Math.min(1, core.alert[i] * 2.2)) * (1 - 0.55 * f) * (1 - 0.38 * core.info[i]), 0.1, 0.97);

    // --- economy
    let inf = 0; for (let k = 0; k < core.I.length; k++) inf += core.I[k][i];
    const eT = 1 - eLoss * (sub ? 0.6 : 1) - 0.3 * core.fear[i] - Math.min(0.15, 3 * inf / pop) - 0.04 * f - 0.3 * (1 - worldEco);
    core.eco[i] += (clamp(eT, 0.2, 1) - core.eco[i]) * 0.06;

    // --- trust
    const tru0 = cs[i].trust ?? 0.5, over = Math.max(0, core.occ[i] - 0.9);
    let dT = 0.004 * (tru0 - core.tru[i]) - 0.003 * f * strF - 0.002 * Math.min(1, over) - 0.003 * core.info[i] * core.tru[i]
      - 0.004 * Math.max(0, 0.75 - core.eco[i]) + core.xComms[i] * 0.0025;
    if (core.conX[i] === day - 1) dT -= 0.08;                    // cover-up exposed
    core.tru[i] = clamp(core.tru[i] + dT, 0.05, 0.95);

    // --- infodemic
    const x = core.info[i];
    const grow = x * (1 - x) * (0.012 + 0.07 * core.fear[i] / (tb.fearMax + 0.01) * 0.6 + 0.05 * (1 - core.tru[i]) + 0.05 * strF) * g.infoMul;
    const seed = detected ? (0.0012 * core.alert[i] + 0.002 * core.infodemic) * (1 - x) * g.infoMul : 0;
    core.info[i] = clamp(x + grow + seed - x * (0.014 + 0.02 * g.rumor + 0.03 * core.xComms[i]), 0.01, 0.98);

    // --- weekly government decision (staggered)
    const ruled = env.own && env.own[i];    // national mode: the commander, not an autonomous government, sets measures here (in both world lines: the shadow is a home country that never responds)
    if (ruled) { ecoW += core.eco[i] * wc.gdp[i]; truW += core.tru[i] * pop; infW += core.info[i] * pop; continue; }
    if (detected && (day + i) % 7 === 0) {
      const poor = (cs[i].income ?? 3) >= 4;
      let s = Math.pow(T, 0.8) * (0.3 + 0.7 * wc.resp[i]) * wc.stance[i] * (1 - 0.35 * f) - 0.3 * Math.max(0, 0.8 - core.eco[i]);
      if (core.ease[i] > day) s *= 0.6;
      if (poor && s > 0.72) s = 0.72;
      if (core.floorUntil[i] > day && core.floor[i] > s) { if (f > 0.62 && T < 0.5 && !(env.direct && env.direct[i] && core === env.mainCore)) core.floorUntil[i] = day; else s = core.floor[i]; } // exhausted societies walk away from advice
      const target = Math.round(clamp(s, 0, 1) * L);
      let cur = core.rung[i];
      if (target > cur) { cur += Math.min(T > 0.6 ? 4 : 2, target - cur); core.rungDay[i] = day; }
      else if (target < cur && day - core.rungDay[i] >= 14) { cur -= Math.min(2, cur - target); core.rungDay[i] = day - 7; }
      core.rung[i] = cur;
      for (let k = 0; k < NPI_COUNT; k++) core.npi[b + k] = 0;
      for (let r = 0; r < cur && r < L; r++) { const q = ladder[r]; if (core.npi[b + q[0]] < q[1]) core.npi[b + q[0]] = q[1]; }
    }
    for (let k = 0; k < NPI_COUNT; k++) {                          // pinned measures (adopted recommendations / coordination)
      if (core.pinUntil[b + k] > day) { if (core.npi[b + k] < core.pinLv[b + k]) core.npi[b + k] = core.pinLv[b + k]; }
      else if (core.pinLv[b + k]) core.pinLv[b + k] = 0;
    }
    ecoW += core.eco[i] * wc.gdp[i]; truW += core.tru[i] * pop; infW += core.info[i] * pop;
  }
  core.econ = ecoW / wc.totalGdp; core.trust = truW / wc.totalPop; core.infodemic = infW / wc.totalPop;
}

/** Stringency (0..1, econ-weighted) that a ladder position implies — used for UI previews. */
export function stringencyOf(levels) {
  let e = 0;
  for (let k = 0; k < NPI_COUNT; k++) e += (levels[k] / 3) * ECON[k];
  return e / ECON_SUM;
}
