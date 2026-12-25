// Static catalogs: NPIs, surveillance programmes, doctrines, difficulties, perks, team tasks, vaccine policies.
// Everything user-facing is an i18n key (`sim.*`); numbers are consumed by the engine.

/** Route order used by every `eff` vector below: resp, air, contact, fecal, vector, fluid. */
export const NPI_IDS = ['hygiene', 'masks', 'wash', 'vector', 'schools', 'gatherings', 'work', 'stayhome', 'screening', 'border'];
export const NPI_COUNT = NPI_IDS.length;
export const NPI_MAX_LEVEL = 3;
export const NPI_INDEX = Object.freeze(Object.fromEntries(NPI_IDS.map((id, i) => [id, i])));

// eff: transmission reduction per route at level 3 with full compliance. econ: daily activity loss at level 3.
// fat: fatigue weight. imp: reduction of imported/exported infections at level 3 (border measures only).
const N = (id, eff, econ, fat, extra = {}) => Object.freeze({
  id, nameKey: `sim.npi.${id}.name`, descKey: `sim.npi.${id}.desc`, eff: Object.freeze(eff), econ, fat, imp: 0, ...extra,
});
export const NPIS = Object.freeze([
  N('hygiene', [0.10, 0.02, 0.25, 0.30, 0, 0.12], 0.001, 0.02),
  N('masks', [0.30, 0.25, 0.03, 0, 0, 0], 0.003, 0.10),
  N('wash', [0, 0, 0.10, 0.60, 0.08, 0], 0.004, 0),
  N('vector', [0, 0, 0, 0, 0.55, 0], 0.003, 0.02),
  N('schools', [0.18, 0.18, 0.12, 0.06, 0, 0.02], 0.02, 0.25),
  N('gatherings', [0.20, 0.22, 0.15, 0.05, 0, 0.10], 0.02, 0.20),
  N('work', [0.22, 0.22, 0.12, 0.03, 0, 0.03], 0.06, 0.30),
  N('stayhome', [0.45, 0.45, 0.35, 0.10, 0.05, 0.20], 0.15, 1.0),
  N('screening', [0, 0, 0, 0, 0, 0], 0.004, 0.03, { imp: 0.35 }),
  N('border', [0, 0, 0, 0, 0, 0], 0.035, 0.12, { imp: 0.92 }),
]);

/** Recommended national response postures (stringency floors the player can recommend). */
export const POSTURES = Object.freeze([
  { id: 'none', floor: 0, nameKey: 'sim.posture.none' },
  { id: 'vigilance', floor: 0.2, nameKey: 'sim.posture.vigilance' },
  { id: 'targeted', floor: 0.42, nameKey: 'sim.posture.targeted' },
  { id: 'strict', floor: 0.68, nameKey: 'sim.posture.strict' },
  { id: 'lockdown', floor: 0.95, nameKey: 'sim.posture.lockdown' },
]);

/** Global surveillance programmes (levels 0..3). cost[l-1] in US$ M, days to build each level. */
const P = (id, cost, days) => Object.freeze({ id, nameKey: `sim.surv.${id}.name`, descKey: `sim.surv.${id}.desc`, cost, days, max: 3 });
export const SURV_PROGRAMS = Object.freeze([
  P('ebs', [30, 70, 140], [10, 20, 30]),        // event-based surveillance / epidemic intelligence
  P('sentinel', [35, 80, 160], [14, 24, 36]),   // sentinel & syndromic surveillance
  P('labnet', [45, 100, 200], [14, 26, 40]),    // laboratory network & PCR capacity
  P('genomics', [40, 90, 180], [14, 24, 36]),   // genomic sequencing
  P('wastewater', [30, 70, 140], [14, 24, 34]), // wastewater / environmental surveillance
  P('border', [25, 60, 120], [10, 18, 28]),     // border health measures & traveller screening protocols
]);
export const SURV_IDS = SURV_PROGRAMS.map((p) => p.id);

/** Field team tasks. needs: scenario requirement checked by listActions. */
const T = (id, extra = {}) => Object.freeze({ id, nameKey: `sim.task.${id}.name`, descKey: `sim.task.${id}.desc`, ...extra });
export const TEAM_TASKS = Object.freeze([
  T('investigate'), T('trace'), T('ipc'), T('burial', { route: 'fluid' }), T('vector', { route: 'env' }),
  T('ring', { needsVaccine: true }), T('comms'),
]);
export const TASK_IDS = TEAM_TASKS.map((t) => t.id);

export const VAX_POLICIES = Object.freeze([
  { id: 'equity', nameKey: 'sim.vaxpol.equity.name', descKey: 'sim.vaxpol.equity.desc' },
  { id: 'hotspot', nameKey: 'sim.vaxpol.hotspot.name', descKey: 'sim.vaxpol.hotspot.desc' },
  { id: 'donor', nameKey: 'sim.vaxpol.donor.name', descKey: 'sim.vaxpol.donor.desc' },
  { id: 'frontline', nameKey: 'sim.vaxpol.frontline.name', descKey: 'sim.vaxpol.frontline.desc' },
]);

/** HQ doctrines (fictional, inspired by real agencies). `hq` is the country id of the headquarters. */
const D = (id, hq, hqCity, mods, kit) => Object.freeze({
  id, hq, hqCity, nameKey: `sim.doctrine.${id}.name`, descKey: `sim.doctrine.${id}.desc`, bonusKey: `sim.doctrine.${id}.bonus`,
  mods: Object.freeze(mods), kit: Object.freeze(kit),
});
export const DOCTRINES = Object.freeze({
  geneva: D('geneva', 'CHE', 'Geneva', { persuasion: 1.25, donor: 1.2, pcRegen: 1.3, pheicCost: 0.6 }, { pc: 15, funds: 60 }),
  atlanta: D('atlanta', 'USA', 'Atlanta', { teamPower: 1.25, teamSpeed: 1, investigate: 1.3 }, { teams: 2 }),
  stockholm: D('stockholm', 'SWE', 'Stockholm', { ciWidth: 0.7, signal: 1.5, knowledge: 1.25 }, { surv: { ebs: 1, sentinel: 1 } }),
  tokyo: D('tokyo', 'JPN', 'Tokyo', { rdSpeed: 1.2, trialSuccess: 0.06, rdSlots: 1 }, { surv: { genomics: 1, labnet: 1 } }),
  taipei: D('taipei', 'TWN', 'Taipei', { borderEff: 1.4, traceEff: 1.25 }, { surv: { border: 1 }, tech: ['dig.tracing'] }),
});

/** Difficulty modifiers. */
const F = (id, level, m) => Object.freeze({ id, level, nameKey: `sim.diff.${id}.name`, descKey: `sim.diff.${id}.desc`, ...m });
export const DIFFICULTIES = Object.freeze({
  cadet: F('cadet', 0, { funds: 650, income: 1.35, pc: 70, teams: 5, r0: 0.93, confLoss: 0.6, coop: 1.2, mut: 0.6, eventHarsh: 0.8, catMult: 1.5, scoreMult: 0.8, maxDays: 1100 }),
  officer: F('officer', 1, { funds: 500, income: 1.0, pc: 55, teams: 4, r0: 1.0, confLoss: 1.0, coop: 1.0, mut: 1.0, eventHarsh: 1.0, catMult: 1.0, scoreMult: 1.0, maxDays: 1000 }),
  commander: F('commander', 2, { funds: 400, income: 0.85, pc: 45, teams: 3, r0: 1.06, confLoss: 1.3, coop: 0.88, mut: 1.4, eventHarsh: 1.15, catMult: 0.85, scoreMult: 1.25, maxDays: 950 }),
  legend: F('legend', 3, { funds: 320, income: 0.72, pc: 38, teams: 3, r0: 1.12, confLoss: 1.6, coop: 0.78, mut: 1.9, eventHarsh: 1.3, catMult: 0.7, scoreMult: 1.6, maxDays: 900 }),
});

/** Optional career perks (config.perks). Effects are applied in createGame / read through `mods`. */
const K = (id, mods, kit = {}) => Object.freeze({ id, nameKey: `sim.perk.${id}.name`, descKey: `sim.perk.${id}.desc`, mods: Object.freeze(mods), kit: Object.freeze(kit) });
export const PERKS = Object.freeze({
  war_chest: K('war_chest', {}, { funds: 120 }),
  veteran_teams: K('veteran_teams', { teamPower: 1.15 }, { teams: 1 }),
  seq_grant: K('seq_grant', {}, { surv: { genomics: 1 } }),
  trusted_voice: K('trusted_voice', { persuasion: 1.1 }, { cred: 0.1 }),
  fast_track: K('fast_track', { rdSpeed: 1.1 }),
  cold_chain: K('cold_chain', {}, { tech: ['log.coldchain'] }),
  hotline: K('hotline', { signal: 1.3 }),
  stockpile: K('stockpile', { supportCost: 0.8 }, {}),
  diplomat: K('diplomat', { pcRegen: 1.2 }, { pc: 10 }),
  rumor_radar: K('rumor_radar', { infodemic: 0.85 }),
});

/** Merge doctrine + perk multipliers into a single plain `mods` object stored on the state. */
export function buildMods(doctrineId, perkIds) {
  const mods = { persuasion: 1, donor: 1, pcRegen: 1, pheicCost: 1, teamPower: 1, teamSpeed: 0, investigate: 1, ciWidth: 1,
    signal: 1, knowledge: 1, rdSpeed: 1, trialSuccess: 0, rdSlots: 0, borderEff: 1, traceEff: 1, supportCost: 1, infodemic: 1 };
  const add = new Set(['teamSpeed', 'trialSuccess', 'rdSlots']);
  const apply = (m) => { for (const k of Object.keys(m)) { if (!(k in mods)) continue; if (add.has(k)) mods[k] += m[k]; else mods[k] *= m[k]; } };
  if (DOCTRINES[doctrineId]) apply(DOCTRINES[doctrineId].mods);
  for (const p of perkIds || []) if (PERKS[p]) apply(PERKS[p].mods);
  return mods;
}
