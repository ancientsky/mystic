// 「歷史重演」 History: which campaigns of the history pack can be started, which are still in the archive workshop,
// which Case File belongs to which replay, and the pack → engine recipe. Pure; the pack itself is imported lazily.
import { clone } from '../taiwan/common.js';

/** In-story Case Files: `at` = the beat (by index in day order) after whose decision the chapter is offered. */
export const CASE_LINKS = {
  'camp.flu1918': [{ id: 'cf.influenza-parade-1918', file: 'influenza-parade-1918', at: 1 }],
  'camp.flu1957': [],
  'camp.h1n12009': [{ id: 'cf.tw-h1n1-2009', file: 'tw-h1n1-2009', at: 2 }],
  'camp.merskorea2015': [{ id: 'cf.mers-korea-2015', file: 'mers-korea-2015', at: 16 }],
  'camp.tw.sars2003': [{ id: 'cf.sars-metropole-2003', file: 'sars-metropole-2003', at: 0 }, { id: 'cf.tw-sars-heping-2003', file: 'tw-sars-heping-2003', at: 2 }],
  'camp.tw.dengue.2015': [{ id: 'cf.tw-dengue-kaohsiung-2014', file: 'tw-dengue-kaohsiung-2014', at: 0 }, { id: 'cf.tw-dengue-tainan-2015', file: 'tw-dengue-tainan-2015', at: 3 }],
  'camp.tw.covid.2021': [{ id: 'cf.tw-hospital-2021', file: 'tw-hospital-2021', at: 0 }, { id: 'cf.tw-wave-2021', file: 'tw-wave-2021', at: 3 }],
};
/** Why each draft is still locked (HISTORY_BIBLE "Calibration warning"). */
export const DRAFT_REASON = {
  'camp.flu1968': 'early', 'camp.smallpox1967': 'early', 'camp.ebola2014': 'early', 'camp.tw.h1n1.2009': 'early',
  'camp.sars2003': 'worse', 'camp.tw.ev71.1998': 'worse', 'camp.covid2019': 'long',
};
/** The focus-country definition (src/data/abroad) of a national replay outside Taiwan. */
const FOCUS = { KOR: 'kr' };
export const focusOf = (c) => FOCUS[c.sim.home] || null;
const SLUG = (id) => id.replace(/^camp\./, '').replace(/\./g, '_');

let packPromise = null;
/** The campaign definitions (≈ 230 KB of trilingual text): loaded when the History card is opened or a save restored. */
export function loadHistoryPack() {
  if (!packPromise) {
    packPromise = Promise.all([import('../../data/history/campaigns.js'), import('../../data/history/events.js'), import('../../data/history/factcheck.js')])
      .then(([C, E, F]) => ({ campaigns: C.HISTORY_CAMPAIGNS, buildHistoryText: E.buildHistoryText, factcheck: F.FACTCHECK }))
      .catch((e) => { packPromise = null; throw e; });
  }
  return packPromise;
}
export async function loadCaseFile(link) { const m = await import(`../../data/history/casefiles/${link.file}.js`); return m.default; }

/** Cards for the select screen: playable ones first by year, then the locked drafts by year. */
export function catalogOf(campaigns) {
  const row = (c) => ({ id: c.id, year: c.era.year, eraLabel: c.era.label, title: c.title, subtitle: c.subtitle, briefing: c.briefing, mode: c.sim.mode, home: c.sim.home || null, playable: c.status === 'playable',
    reason: DRAFT_REASON[c.id] || 'draft', beats: c.beats.filter((b) => b.trigger.day >= 0).length, span: spanOf(c), origin: originOf(c), cases: (CASE_LINKS[c.id] || []).length, numeric: c.historicalOutcome?.numeric || null });
  const list = campaigns.map(row);
  return [...list.filter((x) => x.playable).sort((a, b) => a.year - b.year), ...list.filter((x) => !x.playable).sort((a, b) => a.year - b.year)];
}
/** Where the camera goes for a campaign: its origin node / country. */
export function originOf(c) {
  const o = c.origin || {};
  return { node: o.node || null, country: o.country || o.candidates?.[0]?.[0] || c.sim?.scenario?.origins?.[0]?.[0] || null };
}
/** The replay ends at the recorded span, or a fortnight after its last chapter, whichever is later. */
export function spanOf(c) {
  const last = Math.max(0, ...c.beats.map((b) => b.trigger.day));
  const days = Number(c.historicalOutcome?.numeric?.days) || 0;
  return Math.max(days, last + 14);
}

/**
 * → { campaign, config, content, strings, span, links, factcheck } for one playable campaign.
 * `config` goes to createGame (it contains `content`), `content` again to deserialize.
 */
export async function buildHistoryContent(campaignId) {
  const pack = await loadHistoryPack();
  const c = pack.campaigns.find((x) => x.id === campaignId);
  if (!c || c.status !== 'playable') throw Object.assign(new Error('history.error.locked'), { code: 'history.error.locked' });
  const span = spanOf(c);
  const sim = clone(c.sim);
  // the light events carry their own era conditions, so a replay only ever sees the variants that fit its year
  let light = [];
  try { light = (await import('../../data/events/index.js')).EVENT_THEMES?.light || []; } catch { /* the pack is optional */ }
  const own = new Set((sim.extraEvents || []).map((e) => e.id));
  const content = { extraEvents: [...(sim.extraEvents || []), ...light.filter((e) => !own.has(e.id))] };
  delete sim.extraEvents;
  // the pack's own decision events only: the engine's built-in dilemmas are written for the present day
  // the record's band as the pack defines it (SIM_API §18.5): the engine's result-page verdict then uses the same
  // limits and the same kind of count as the debrief (plugin.js conclude), so the two always agree
  const tb = c.targetBand?.deaths;
  if (sim.era?.historicalOutcome && tb && Number.isFinite(tb.low) && Number.isFinite(tb.high)) sim.era.historicalOutcome = { ...sim.era.historicalOutcome, band: { low: tb.low, high: tb.high, count: tb.count === 'reported' ? 'reported' : 'actual' } };
  const config = { ...sim, coreEvents: false, maxDays: Math.max(60, span + 45), ...content };
  if (focusOf(c)) config.keyMap = { ...(await import('../abroad/engine.js')).KEY_MAP };
  const text = pack.buildHistoryText([c]);
  const strings = { 'zh-TW': {}, en: {}, ja: {} };
  for (const [k, v] of Object.entries(text)) { strings['zh-TW'][k] = String(v.zh ?? v.en ?? ''); strings.en[k] = String(v.en ?? v.zh ?? ''); strings.ja[k] = String(v.ja ?? v.en ?? ''); }
  const links = CASE_LINKS[c.id] || [];
  const ids = new Set([c.id, ...links.map((l) => l.id)]);
  return { campaign: c, slug: SLUG(c.id), config, content, strings, span, links, factcheck: pack.factcheck.filter((f) => ids.has(f.caseId)) };
}
