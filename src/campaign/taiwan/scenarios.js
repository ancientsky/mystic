// Taiwan Command: the scenario catalogue and the pack → engine recipe. Pure (no DOM); the heavy event pack is
// imported only by buildTaiwanContent(), i.e. when a campaign actually starts.
// Integration fixes applied here rather than in the pack (see docs/NATIONAL_CAMPAIGN.md §4):
//   start.pc 8–12 (draft scale) → engine 0–100 · flagPrefix 'tw' · TW_METERS · calendar conversion ·
//   homeScope 'home' · summer_classroom runs on the ev71 profile · short profiles are capped at 120 days ·
//   no built-in engine events (the pack supplies all 400+) at one decision per 4–7 days.
import { objectiveDefs, caseFileOffers } from '../../data/taiwan/scenario-rules.js';
import { TAIWAN_SCENARIOS } from '../../data/taiwan/scenarios-draft.js';
import { ECOMMERCE_SCENARIOS } from '../../data/taiwan/scenarios-ecommerce.js';
import { TW_METERS, PHASES } from '../../data/taiwan/dsl.js';
import { FESTIVALS, LUNAR_DATES } from '../../data/taiwan/calendar.js';
import { REGION_PROFILES } from '../../data/taiwan/events-regional/profiles.js';

export const FLAG_PREFIX = 'tw';
export const POSTINGS = ['central', ...REGION_PROFILES.map((r) => r.id)];
export { REGION_PROFILES, PHASES, TW_METERS };

const ELECTION_YEARS = { 2026: '11-28', 2030: '11-28' };       // local elections only

/** Every scenario of both packs in play order, with the integration fixes applied. */
export const SCENARIOS = [...TAIWAN_SCENARIOS, ...ECOMMERCE_SCENARIOS].map((s) => Object.freeze({
  ...s,
  family: s.chain ? 'ecommerce' : 'core',
  difficulty: Number.isFinite(s.difficulty) ? s.difficulty : 3,
}));
export const scenarioById = (id) => SCENARIOS.find((s) => s.id === id) || null;
export const DEFAULT_SCENARIO = SCENARIOS[0].id;

/** Engine calendar entries from the pack's festival table (lunar dates are tabulated per year). */
export function engineCalendar() {
  return FESTIVALS.map((f) => {
    const base = { id: f.id, before: f.before, after: f.after, mobility: f.mobility };
    if (f.id === 'election') return { ...base, dates: { ...ELECTION_YEARS } };
    if (f.solar) return { ...base, solar: f.solar };
    const dates = {};
    for (const [y, v] of Object.entries(LUNAR_DATES)) if (v[f.lunar]) dates[y] = v[f.lunar];
    return { ...base, dates };
  });
}

// ---- objectives and Case File offers come machine-readable from the pack (src/data/taiwan/scenario-rules.js) ---------
export { objectiveDefs, caseFileOffers };
/** The ids a posting is offered, in story order, limited to files that exist (three per run keeps the pacing). */
export function caseFileIds(scenario, posting, casefiles) {
  const have = new Set(casefiles.map((c) => c.id)); const out = [];
  for (const o of caseFileOffers(scenario, posting && posting !== 'central' ? posting : 'central')) if (have.has(o.id) && !out.some((x) => x.id === o.id)) out.push(o);
  return out.slice(0, 3);
}

/**
 * Build everything the engine needs for one Taiwan campaign.
 * → { config, content, strings: { 'zh-TW', en, ja }, scenario, actions, endings, casefiles, counts }
 * `config` goes to createGame (it already contains `content`), `content` again to deserialize.
 */
export async function buildTaiwanContent({ scenarioId, posting = 'central' } = {}) {
  const scenario = scenarioById(scenarioId) || scenarioById(DEFAULT_SCENARIO);
  const post = POSTINGS.includes(posting) && posting !== 'central' ? posting : null;
  const [{ toEventDefs }, EA, AD, ED, CF] = await Promise.all([
    import('../../data/taiwan/adapter.js'), import('../../data/taiwan/events-all.js'), import('../../data/taiwan/actions-draft.js'),
    import('../../data/taiwan/endings-draft.js'), import('../../data/taiwan/casefiles/index.js'),
  ]);
  const { defs, locales } = toEventDefs(EA.ALL_TAIWAN_EVENTS, { homeScope: 'home', posting: post });
  const content = { extraEvents: defs, extraActions: AD.TAIWAN_ACTIONS, extraEndings: ED.TAIWAN_ENDINGS, extraObjectives: objectiveDefs(scenario) };
  // pack actions and endings carry trilingual objects; the HUD's receipts and the log want keys
  const strings = { 'zh-TW': { ...locales['zh-TW'] }, en: { ...locales.en }, ja: { ...locales.ja } };
  const put = (key, tri) => { if (!tri) return; strings['zh-TW'][key] = String(tri.zh ?? tri.en ?? ''); strings.en[key] = String(tri.en ?? tri.zh ?? ''); strings.ja[key] = String(tri.ja ?? tri.en ?? ''); };
  for (const a of AD.TAIWAN_ACTIONS) { put(`taiwan.act.${a.id}.name`, a.name); put(`taiwan.act.${a.id}.desc`, a.desc); }
  for (const e of ED.TAIWAN_ENDINGS) { put(`taiwan.end.${e.id}.title`, e.title); put(`taiwan.end.${e.id}.text`, e.text); }

  const { iso, flags, pc, ...start } = scenario.start;
  const startFlags = {};
  for (const f of flags || []) startFlags[`${FLAG_PREFIX}.f.${f}`] = 1;
  const config = {
    scenarioId: scenario.simScenario, mode: 'national', home: 'TWN', startISO: iso, flagPrefix: FLAG_PREFIX,
    meters: TW_METERS.map((m) => ({ id: m.id, init: m.init, good: m.good, name: m.name })),
    calendar: engineCalendar(),
    start: { ...start, pc: Math.min(100, Math.max(0, Math.round(Number(pc) || 50))), flags: startFlags },
    pacing: { gap: [4, 7], first: true }, coreEvents: false,
    ...content,
  };
  const chainHead = scenario.chain ? (defs.find((d) => d.id === scenario.chain) || defs.find((d) => d.id.endsWith(`.${scenario.chain}`) || d.id.endsWith(scenario.chain)))?.id || null : null;
  return {
    config, content, strings, scenario, posting: post || 'central', chainHead,
    actions: AD.TAIWAN_ACTIONS, endings: ED.TAIWAN_ENDINGS, casefiles: CF.TAIWAN_CASEFILES,
    counts: { events: defs.length, actions: AD.TAIWAN_ACTIONS.length, endings: ED.TAIWAN_ENDINGS.length, casefiles: CF.TAIWAN_CASEFILES.length },
  };
}
