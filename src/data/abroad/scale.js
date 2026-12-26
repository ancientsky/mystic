// Story scale of the 19 scenarios abroad (integrator's calibration, docs/ABROAD_INTEGRATION.md §10).
//   SIZE   reported cases at the end of the phase abroad: up to `s` the outbreak stayed where the story is set
//          (band S), up to `m` it spread beyond it (M), above that it is a wide outbreak (L). `l` is the ceiling the
//          calibration keeps a passive player under. `wave`: endings whose text describes spread, never shown in S.
//          `d`: ceiling for reported deaths under any policy.
//          `need`: endings whose text names a count: shown only when the reported cases are in that range.
//          `open`: the patients the story opens on: that many cases are already on the official count on day 0
//          (the calibration keeps a dozen or so infections behind them).
//          `era`: the story opens on patients somebody has already noticed, so the outbreak counts as recognised
//          from day 0 and case finding is as good as the story says (engine EraDef: detectDay, info.asc).
//   TUNE   pathogen overrides on top of the pack's def so that a passive, a typical and a strong player land in the
//          bands the pack's text describes. The packs' own files are not edited.
export const SIZE = Object.freeze({
  'ab.jp.onsen': { s: 400, m: 3000, l: 30000, d: 300, wave: ['festival_wave'] },           // one hot-spring town; a festival of 40,000 visitors
  'ab.jp.hakucho': { s: 25, m: 80, l: 300, d: 40, era: { detectDay: 0, info: { asc: 2 } } },                                        // human cases among cullers and farm staff
  'ab.jp.obon': { s: 60, m: 400, l: 3000, d: 40 },                                        // a valley of 3,100 people
  'ab.jp.loop': { s: 300, m: 2000, l: 20000, d: 200, wave: ['full_dome'] },                // nine wards, then a stadium
  'ab.kr.ward': { s: 80, m: 200, l: 1000, d: 250, need: { named_early: [20, 120] }, era: { detectDay: 0, info: { asc: 3 } } },                                        // "three hospitals and sixty-two people"
  'ab.kr.suneung': { s: 600, m: 5000, l: 50000, d: 20, wave: ['hidden_fever'], need: { every_seat: [100, 600] } },          // academies in one street; half a million candidates
  'ab.kr.dmz': { s: 120, m: 250, l: 1000, d: 500 },                                        // carcass-search crews on the border
  'ab.ph.bagyo': { s: 120, m: 400, l: 3000, d: 120 },                                      // 9,000 people in evacuation centres
  'ab.ph.bakuna': { s: 2500, m: 12000, l: 80000, d: 800 },                                 // one city's dengue season
  'ab.ph.barko': { s: 300, m: 2000, l: 15000, d: 500, wave: ['buffet'] },                  // a port town, then the ferry
  'ab.sc.sg_block_nine': { s: 80, m: 200, l: 800, d: 10 },                                // one dormitory block
  'ab.sc.sg_airside': { s: 80, m: 200, l: 800, d: 10 },                                   // night-shift workers airside
  'ab.sc.sg_stall_seventeen': { s: 300, m: 800, l: 3000, d: 10 },                         // one production line, three hundred stalls
  'ab.sc.us_long_season': { s: 10, m: 30, l: 100, d: 30, era: { detectDay: 0, info: { asc: 3 } } },                                // recognised human cases
  'ab.sc.us_blue_ribbon': { s: 150, m: 400, l: 1500, d: 10 },                             // county-fair exhibitors and households
  'ab.sc.us_transfer_orders': { s: 30, m: 100, l: 400, d: 15, era: { detectDay: 0, info: { asc: 3 } } },                           // patients in the transfer network
  'ab.sc.uk_winter_pressures': { s: 250, m: 1000, l: 5000, d: 40 },                       // recognised pneumonias in a winter of many
  'ab.sc.uk_hedgerow': { s: 15, m: 40, l: 150, d: 10, open: 4, era: { detectDay: 0, info: { asc: 3 } } },                                   // customers of one farm gate
  'ab.sc.uk_freshers': { s: 60, m: 150, l: 500, d: 10, era: { detectDay: 0, info: { asc: 3 } } },                                  // cases and carriers found in one university
});
export const TUNE = Object.freeze({
  // four known patients and about a dozen infections behind them on day 0 (the pack's 400-step vehicle gave 76)
  'ab.sc.uk_hedgerow': { seedInf: 2, preDays: 30, processes: [{ kind: 'spillover', rate: 0.01, amp: 1, growth: 0 }, { kind: 'vehicle', exposed: 3000, attack: 0.004, start: -30, end: 60 }] },
  'ab.jp.hakucho': { spill: 0.6 },
  'ab.kr.ward': { seedInf: 6 },
  'ab.jp.onsen': { r0: 1.4, seedInf: 5, preDays: 8 },
  'ab.jp.loop': { r0: 1.5, seedInf: 10, preDays: 14 },
  'ab.kr.suneung': { r0: 1.5, seedInf: 25, preDays: 14 },
  'ab.ph.bakuna': { r0: 1.4, seedInf: 60, preDays: 15 },
  'ab.ph.barko': { r0: 1.5, seedInf: 12, preDays: 6 },
});
/** 'S' | 'M' | 'L' for a number of reported cases. */
export function sizeBand(id, reported) { const z = SIZE[id]; if (!z) return 'S'; return reported <= z.s ? 'S' : reported <= z.m ? 'M' : 'L'; }
/**
 * May this ending be shown for an outbreak of this size? A triumph is a small outbreak; a mixed or costly ending is a
 * small or middling one; only a grim ending can close a wide one; an ending that tells of a wave needs one.
 */
export function endingFits(id, ending, band, reported = null) {
  const key = String(ending.id).split('.').pop(); const z = SIZE[id] || {};
  if ((z.wave || []).includes(key) && band === 'S') return false;
  const need = z.need?.[key]; if (need && Number.isFinite(reported) && (reported < need[0] || reported > need[1])) return false;
  if (band === 'L') return ending.tone === 'grim' || ending.tone === 'catastrophic';
  if (band === 'M') return ending.tone !== 'triumphant';
  return true;
}
/** What each scripted policy of the test table must stay under: a strong player keeps it where it began. */
export const POLICY_BAND = Object.freeze({ passive: 'l', typical: 'm', strong: 's' });
