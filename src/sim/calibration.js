// Historical calibration (round 4). The history pack (src/data/history) owns the campaign definitions; this table holds
// the engine-side corrections that make a "what was actually done" policy land in the recorded range under THIS model.
// Each entry: { over?: partial ScenarioDef, era?: partial EraDef rules, basis }. The target bands and the dated
// "what was done" scripts are the pack's own (targetBand, historicalPolicy); tests/sim/round4.test.mjs replays them.
// createGame applies `over`/`era` when config.scenario.id matches and config.calibrate !== false.
export const HISTORY_CALIBRATION = {
  'camp.sars2003': { over: { r0: 1.8, noso: 0.7, disp: 1.2 },
    era: { pulses: [{ day: 97, to: 'CHN', x: 1200, days: 50 }, { day: 105, to: 'VNM', x: 30, days: 14 }, { day: 105, to: 'CAN', x: 60, days: 30 }, { day: 120, to: 'TWN', x: 80, days: 30 }] },
    basis: 'Community R below the hospital-amplified 2.7 (Riley 2003, Lipsitch 2003); most transmission nosocomial. The Metropole-hotel seeding of Hong Kong/Beijing, Hanoi, Toronto and Taipei is scripted so one unlucky seed cannot end the run in Guangdong.' },
  'camp.h1n12009': { over: { r0: 1.6, ifr: 0.0003 }, basis: 'Dawood et al. 2012 (284,000; 151,700-575,400 in the first year): the model world over-suppresses a mild influenza at R0 1.45.' },
  'camp.ebola2014': { over: { r0: 2.1, seedInf: 10, susc: { mode: 'network', frac: 0.08 } }, basis: 'WHO 11,310 deaths / 28,616 cases. A single spillover with R0 1.8 dies out in most seeds; the West African epidemic was three countries deep before it was recognised.' },
  'camp.covid2019': { over: { r0: 2.6, ifr: 0.003, ifrPoor: 0.005 }, basis: 'Global infection fatality ratio about 0.3 % under the world age structure (COVID-19 Forecasting Team, Lancet 2022); the pack value 0.7 % is a high-income figure.' },
  'camp.merskorea2015': { era: { detectDay: 9, pulses: [{ day: 4, to: 'KOR', x: 36, days: 10 }, { day: 16, to: 'KOR', x: 85, days: 6 }, { day: 24, to: 'KOR', x: 25, days: 12 }] },
    basis: 'KCDC / WHO: 186 cases, 38 deaths, 83 % of transmission from five super-spreaders in hospitals (Pyeongtaek St Mary\'s, Samsung Medical Center). With R0 0.8 and one seed the chain dies in the first generation; the three hospital clusters are scripted exposures.' },
  'camp.tw.sars2003': { over: { r0: 1.5, noso: 0.7, disp: 1.2, seedInf: 4 }, era: { pulses: [{ day: 36, to: 'TW-TPE', x: 70, days: 8 }, { day: 48, to: 'TW-KHH', x: 30, days: 8 }] },
    basis: 'Taiwan CDC: 346 cases / 73 deaths after reclassification. The Hoping Hospital (Taipei, from 21 April) and Kaohsiung Chang Gung clusters are scripted exposures; without them two seeds give 1-500 deaths by chance alone.' },
  'camp.tw.ev71.1998': { over: { susc: { mode: 'network', frac: 0.09 }, ifr: 0.0001, ifrPoor: 0.0002 }, basis: 'Ho et al. 1999: 78 deaths, 405 severe cases, 129,106 sentinel reports; susceptibility is confined to young children (about 9 % of the population).' },
  'camp.tw.h1n1.2009': { over: { ifr: 0.00001, ifrPoor: 0.00003 }, era: { pulses: [{ day: 3, to: 'TW-TPE', x: 400, days: 80 }, { day: 30, to: 'TW-KHH', x: 300, days: 90 }, { day: 45, to: 'TW-TXG', x: 300, days: 90 }] },
    basis: 'Taiwan CDC: 44-50 deaths among laboratory-confirmed cases against several million infections (seroprevalence about 20-30 %), i.e. roughly 1 per 100,000 infections. A pandemic keeps arriving: importation pulses replace the single Taipei seed.' },
  'camp.tw.dengue.2015': { over: { ifr: 0.0005, ifrPoor: 0.0015, susc: { mode: 'climate', scale: 0.07 } }, basis: 'Taiwan CDC: 43,419-43,784 cases, 204-228 deaths, almost all in Tainan and Kaohsiung; the vector range, not the island, is the population at risk.' },
  // No engine-side change: camp.flu1918, camp.flu1957, camp.flu1968, camp.tw.covid.2021 (already inside their bands).
  // Not calibrated: camp.smallpox1967 — a ten-year endemic disease needs births (new susceptibles); see SIM_API §16.5.
};
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** Returns the calibrated { scenario, era } for a custom ScenarioDef (unchanged objects when there is no entry). */
export function calibrate(scenario, era) {
  const id = scenario && typeof scenario === 'object' ? scenario.id : null;
  if (typeof id !== 'string' || !has(HISTORY_CALIBRATION, id)) return { scenario, era, applied: false };
  const c = HISTORY_CALIBRATION[id];
  const sc = c.over ? { ...scenario, ...c.over } : scenario;
  let er = era;
  if (c.era && era && typeof era === 'object') er = era.rules && typeof era.rules === 'object' ? { ...era, rules: { ...era.rules, ...c.era } } : { ...era, ...c.era };
  return { scenario: sc, era: er, applied: !!(c.over || c.era) };
}
