// Campaign beats as simulation decision events.
//
// Each beat in src/data/history/campaigns/*.js carries trilingual text and 2–3 choices whose `effects` are advisory
// hints ("nosocomial: -0.3", "trust: +2"). This module turns every beat into
//   * an EventDef with weight 0 (src/sim/events.js §8), passed to the engine as config.extraEvents, and
//   * a scripted-beat entry that fires it with { op: 'trigger', id, delay: 1 },
// and it translates each advisory hint into real engine effects through one explicit table, HINT_OPS.
//
// The translation is deliberately conservative: hints map to the engine's named simulation hooks and to the four
// meters, at small magnitudes. It is a faithful reading of the designer's intent, NOT a balanced one — the balance of
// any campaign not marked `status: 'playable'` has not been audited. Hints with no entry in HINT_OPS are ignored and
// listed by `unmappedHints()` so that nothing silently disappears.
//
// Text: the engine takes i18n keys, not inline text, for events. Every key this module generates is defined in
// HISTORY_TEXT (key -> {zh,en,ja}); the UI/i18n owner has to merge that dictionary into the locale files.

/** How one advisory hint becomes engine effects. `k` scales the hint value; `sign` -1 flips it (a negative hint is good). */
const HINT_OPS = {
  // --- transmission control: fewer chains is a positive control effect
  transmission: { hook: 'trace', k: 2, sign: -1 },
  communitySpread: { hook: 'trace', k: 2, sign: -1 },
  chains: { hook: 'trace', k: 2, sign: -1 },
  seedChains: { hook: 'trace', k: 0.4, sign: -1 },
  chainRisk: { hook: 'trace', k: 0.4, sign: -1 },
  clusterRisk: { hook: 'trace', k: 0.4, sign: -1 },
  tailChains: { hook: 'trace', k: 0.4, sign: -1 },
  leakChains: { hook: 'trace', k: 0.4, sign: -1 },
  flareups: { hook: 'trace', k: 2, sign: -1 },
  rebound: { hook: 'trace', k: 1.5, sign: -1 },
  recurrence: { hook: 'trace', k: 1.5, sign: -1 },
  secondWave: { hook: 'trace', k: 1.5, sign: -1 },
  secondWaveSurge: { hook: 'trace', k: 1.5, sign: -1 },
  lateSurge: { hook: 'trace', k: 1.5, sign: -1 },
  ignition: { hook: 'trace', k: 1.5, sign: -1 },
  importation: { hook: 'trace', k: 0.5, sign: -1 },
  seedNodes: { hook: 'trace', k: 0.4, sign: -1 },
  seedEvent: { hook: 'trace', k: 0.4, sign: -1 },
  r0Effective: { hook: 'trace', k: 2, sign: -1 },
  peak: { hook: 'trace', k: 1.5, sign: -1 },
  peakHeight: { hook: 'trace', k: 1.5, sign: -1 },
  nextYearRisk: { hook: 'trace', k: 0.4, sign: -1 },
  zeroRisk: { hook: 'trace', k: 0.4, sign: -1 },
  residualRisk: { hook: 'trace', k: 0.4, sign: -1 },
  residualReservoir: { hook: 'source', k: 0.4, sign: -1 },
  variantRisk: { hook: 'trace', k: 0.4, sign: -1 },
  resistanceRisk: { hook: 'trace', k: 0.4, sign: -1 },
  resistance: { hook: 'trace', k: 0.4, sign: -1 },
  containerIndex: { hook: 'source', k: 2, sign: -1 },
  zeroAchieved: { hook: 'trace', k: 1, sign: +1 },
  chainStopped: { hook: 'trace', k: 1, sign: +1 },
  ringReady: { hook: 'trace', k: 0.5, sign: +1 },
  lastMile: { hook: 'trace', k: 0.5, sign: +1 },
  // --- infection prevention inside institutions
  nosocomial: { hook: 'ipc', k: 2, sign: -1 },
  internalAttackRate: { hook: 'ipc', k: 2, sign: -1 },
  hospitalAmplification: { hook: 'ipc', k: 2, sign: -1 },
  carerInfections: { hook: 'ipc', k: 0.4, sign: -1 },
  hcwDeaths: { hook: 'ipc', k: 0.5, sign: -1 },
  hcwBurnout: { hook: 'ipc', k: 0.3, sign: -1 },
  breachRisk: { hook: 'ipc', k: 2, sign: -1 },
  patientHarm: { hook: 'ipc', k: 0.4, sign: -1 },
  hospitalCollapse: { hook: 'ipc', k: 0.5, sign: -1 },
  // --- detection and ascertainment
  detection: { hook: 'ascertain', k: 0.15, sign: +1 },
  trueDetection: { hook: 'ascertain', k: 0.15, sign: +1 },
  globalDetection: { hook: 'ascertain', k: 0.1, sign: +1 },
  visibility: { hook: 'ascertain', k: 0.15, sign: +1 },
  detectionNeed: { hook: 'ascertain', k: 0.1, sign: +1 },
  clustersFound: { hook: 'ascertain', k: 0.1, sign: +1 },
  intel: { hook: 'ascertain', k: 0.1, sign: +1 },
  evidence: { hook: 'ascertain', k: 0.08, sign: +1 },
  certainty: { hook: 'ascertain', k: 0.08, sign: +1 },
  hiddenCases: { hook: 'ascertain', k: 0.1, sign: -1 },
  hiddenSpread: { hook: 'ascertain', k: 0.1, sign: -1 },
  hiding: { hook: 'ascertain', k: 0.1, sign: -1 },
  lateAwareness: { hook: 'ascertain', k: 0.1, sign: -1 },
  detectionDelay: { hook: 'ascertain', k: 0.02, sign: -1 },
  earlyWarningDays: { hook: 'ascertain', k: 0.02, sign: +1 },
  warningDays: { hook: 'ascertain', k: 0.02, sign: +1 },
  globalDxDays: { hook: 'ascertain', k: 0.01, sign: -1 },
  dxReadyDays: { hook: 'ascertain', k: 0.02, sign: -1 },
  delayDays: { hook: 'ascertain', k: 0.02, sign: -1 },
  delay: { hook: 'ascertain', k: 0.01, sign: -1 },
  timeNeeded: { hook: 'ascertain', k: 0.01, sign: -1 },
  speed: { hook: 'ascertain', k: 0.08, sign: +1 },
  domesticSpeed: { hook: 'ascertain', k: 0.08, sign: +1 },
  // --- care and mortality
  deaths: { hook: 'care', k: 2, sign: -1 },
  deathsEarly: { hook: 'care', k: 2, sign: -1 },
  secondWaveDeaths: { hook: 'care', k: 2, sign: -1 },
  secondYearDeaths: { hook: 'care', k: 2, sign: -1 },
  elderlyDeaths: { hook: 'care', k: 2, sign: -1 },
  globalDeaths: { hook: 'care', k: 2, sign: -1 },
  globalBurden: { hook: 'care', k: 2, sign: -1 },
  cfr: { hook: 'care', k: 3, sign: -1 },
  severeCfr: { hook: 'care', k: 3, sign: -1 },
  careDelayHours: { hook: 'care', k: 0.08, sign: -1 },
  capacity: { hook: 'care', k: 0.3, sign: +1 },
  regionalCapacity: { hook: 'care', k: 0.3, sign: +1 },
  continuity: { hook: 'care', k: 0.3, sign: +1 },
  effectiveness: { hook: 'care', k: 0.2, sign: +1 },
  efficiency: { hook: 'care', k: 0.2, sign: +1 },
  // --- public behaviour and the information environment
  compliance: { hook: 'solidarity', k: 0.3, sign: +1 },
  laterCompliance: { hook: 'solidarity', k: 0.3, sign: +1 },
  adherence: { hook: 'solidarity', k: 0.3, sign: +1 },
  participation: { hook: 'solidarity', k: 0.3, sign: +1 },
  uptake: { hook: 'solidarity', k: 0.3, sign: +1 },
  earlyUptake: { hook: 'solidarity', k: 0.3, sign: +1 },
  coverage: { hook: 'solidarity', k: 0.3, sign: +1 },
  coherence: { hook: 'solidarity', k: 0.2, sign: +1 },
  coordination: { hook: 'solidarity', k: 0.2, sign: +1 },
  access: { hook: 'solidarity', k: 0.2, sign: +1 },
  equity: { hook: 'solidarity', k: 0.2, sign: +1 },
  fairnessPerception: { hook: 'solidarity', k: 0.2, sign: +1 },
  sustainability: { hook: 'solidarity', k: 0.2, sign: +1 },
  systemSurvival: { hook: 'solidarity', k: 0.2, sign: +1 },
  rumor: { hook: 'panic', k: 0.3, sign: +1 },
  panic: { hook: 'panic', k: 0.3, sign: +1 },
  confusion: { hook: 'panic', k: 0.3, sign: +1 },
  confusionShortTerm: { hook: 'panic', k: 0.3, sign: +1 },
  stigma: { hook: 'panic', k: 0.3, sign: +1 },
  violence: { hook: 'panic', k: 0.4, sign: +1 },
  backlash: { hook: 'panic', k: 0.3, sign: +1 },
  criticism: { hook: 'panic', k: 0.2, sign: +1 },
  industryPressure: { hook: 'panic', k: 0.2, sign: +1 },
  domesticPolitics: { hook: 'panic', k: 0.2, sign: -1 },
  privacyConcern: { hook: 'panic', k: 0.2, sign: +1 },
  publicPerception: { hook: 'panic', k: 0.2, sign: -1 },
  optics: { hook: 'panic', k: 0.2, sign: -1 },
  shortTermRelief: { hook: 'panic', k: 0.2, sign: -1 },
  // --- effort that buys nothing, and effort that is wasted
  isolationHarm: { hook: 'theatre', k: 0.3, sign: +1 },
  socialCost: { hook: 'theatre', k: 0.3, sign: +1 },
  attrition: { hook: 'theatre', k: 0.3, sign: +1 },
  workload: { hook: 'theatre', k: 0.3, sign: +1 },
  supplyStress: { hook: 'theatre', k: 0.3, sign: +1 },
  violations: { hook: 'theatre', k: 0.3, sign: +1 },
  falsePositives: { hook: 'theatre', k: 0.2, sign: +1 },
  duplication: { hook: 'misalloc', k: 0.2, sign: +1 },
  wastedStock: { hook: 'misalloc', k: 0.3, sign: +1 },
  misallocation: { hook: 'misalloc', k: 0.3, sign: +1 },
  // --- the four meters
  trust: { meter: 'trust', k: 0.03 },
  longTermTrust: { meter: 'trust', k: 0.03 },
  dataTrust: { meter: 'credibility', k: 0.03 },
  disclosure: { meter: 'credibility', k: 0.03 },
  credibility: { meter: 'credibility', k: 0.03 },
  perceivedConsistency: { meter: 'credibility', k: 0.03 },
  confidence: { meter: 'confidence', k: 0.03 },
  confidenceBuffer: { meter: 'confidence', k: 0.03 },
  vaccineConfidence: { meter: 'confidence', k: 0.03 },
  prestige: { meter: 'credibility', k: 0.02 },
  diplomacy: { meter: 'solidarity', k: 0.03 },
  sovereignty: { meter: 'solidarity', k: 0.02 },
  politicalCapital: { pc: 3 },
  // --- money and the economy
  economy: { income: true, k: 1 },
  hospitalEconomy: { income: true, k: 1 },
  // --- preparedness left behind after the campaign
  preparedness: { flag: 'hist.preparedness' },
  futureReadiness: { flag: 'hist.preparedness' },
  nextPandemicReadiness: { flag: 'hist.preparedness' },
  seasonalReadiness: { flag: 'hist.preparedness' },
  timeline: { flag: 'hist.preparedness' },
  stockpileLife: { flag: 'hist.stockpile' },
  vaccineSupply: { flag: 'hist.stockpile' },
  vaccineSpeed: { flag: 'hist.stockpile' },
  vaccineLeadDays: { flag: 'hist.stockpile' },
};

/** `'flag:mers.er': 30` adds 30 to the story flag `mers.er` (cluster scaling, conditional choices, named endings). */
export const FLAG_HINT = 'flag:';

const COST = { high: { funds: 30, pc: 6 }, medium: { funds: 15, pc: 3 }, low: { funds: 5, pc: 1 } };
const clampX = (x) => Math.max(-3, Math.min(3, Math.round(x * 100) / 100));

/** Advisory hint keys used by the campaigns that HINT_OPS does not translate. */
export function unmappedHints(campaigns) {
  const out = new Set();
  for (const c of campaigns) for (const b of c.beats || []) for (const o of b.choices || []) {
    for (const k of Object.keys(o.effects || {})) if (k !== 'cost' && !k.startsWith(FLAG_HINT) && !HINT_OPS[k]) out.add(k);
  }
  return [...out].sort();
}

/** Engine effects for one choice's advisory hints (cost is handled separately, as the choice's `cost`). */
export function effectsOf(hints) {
  const out = [];
  for (const [k, raw] of Object.entries(hints || {})) {
    if (k === 'cost') continue;
    const flag = k.startsWith(FLAG_HINT); const m = HINT_OPS[k]; if (!m && !flag) continue;
    const v = raw === true ? 1 : raw === false ? 0 : Number(raw);
    if (!Number.isFinite(v) || v === 0) continue;
    if (flag) out.push({ op: 'flag', name: k.slice(FLAG_HINT.length), x: Math.round(v), add: true });
    else if (m.hook) { const x = clampX(v * m.k * (m.sign ?? 1)); if (x) out.push({ op: 'sim', hook: m.hook, x }); }
    else if (m.meter) { const x = clampX(v * m.k); if (x) out.push({ op: 'add', v: m.meter, x }); }
    else if (m.pc) { const x = clampX(v * m.pc); if (x) out.push({ op: 'add', v: 'pc', x }); }
    else if (m.income) out.push({ op: 'income', mode: v > 0 ? 'boost' : 'cut', days: Math.min(180, Math.round(Math.abs(v) * 30)) });
    else if (m.flag) out.push({ op: 'flag', name: m.flag, x: Math.round(v), add: true });
  }
  return out;
}

const short = (id) => id.replace(/^camp\./, '').replace(/[^a-z0-9]+/gi, '_');
const beatKey = (camp, beat) => `hist.${short(camp.id)}.${beat.id.replace(/^b\./, '')}`;

/**
 * Build the decision events for one campaign, plus the text dictionary its keys need and the scripted beats that fire
 * them. `beats` keeps each beat's own trigger day; a beat whose trigger is a condition keeps the condition.
 * Returns { events, beats, text }.
 */
export function buildCampaignEvents(camp) {
  const events = [], beats = [], text = {};
  for (const b of camp.beats || []) {
    const key = beatKey(camp, b);
    const choices = (b.choices || []).slice(0, 4);
    if (choices.length < 2) continue;                                  // a beat without a decision stays a plain beat
    text[`${key}.title`] = b.title; text[`${key}.body`] = b.body;
    const free = choices.find((o) => !(o.effects || {}).cost && !o.requires) || choices[choices.length - 1];
    const def = {
      id: `${short(camp.id)}.${b.id.replace(/^b\./, '')}`.toLowerCase().slice(0, 64),
      titleKey: `${key}.title`, bodyKey: `${key}.body`, weight: 0, once: true, major: true, ...(camp.longForm ? { onTime: true } : {}),
      modes: [camp.mode === 'national' ? 'national' : 'global'],
      choices: choices.map((o) => {
        const labelKey = `${key}.${o.id}`;
        text[labelKey] = o.label;
        const c = { id: o.id, labelKey, effects: effectsOf(o.effects) };
        if (o.requires) c.requires = o.requires;
        const cost = (o.effects || {}).cost;
        if (cost && COST[cost] && o !== free) c.cost = { ...COST[cost] };
        return c;
      }),
    };
    events.push(def);
    const sb = { id: b.id.replace(/^b\./, 'beat.'), title: b.title, body: b.body, effects: [{ op: 'trigger', id: def.id, delay: 1 }] };
    if (b.trigger && Number.isInteger(b.trigger.day)) sb.day = b.trigger.day;
    else if (b.trigger && b.trigger.when) sb.when = b.trigger.when;
    if (camp.origin && camp.origin.node) sb.at = camp.origin.node;
    beats.push(sb);
  }
  return { events, beats, text };
}

/** Every campaign's text keys in one dictionary, for the locale files. */
export function buildHistoryText(campaigns) {
  const text = {};
  for (const c of campaigns) Object.assign(text, buildCampaignEvents(c).text);
  return text;
}
