// Festival and civic calendar. Solar dates [month, day]; lunar festivals are tabulated (no Date/Intl in sim code).
const F = (id, zh, en, ja, x) => ({ id, name: { zh, en, ja }, ...x });

/** Gregorian date 'MM-DD' of lunar festivals. */
export const LUNAR_DATES = {
  2025: { lny: '01-29', lantern: '02-12', mazu: '04-20', dragonboat: '05-31', ghost: '09-06', midautumn: '10-06' },
  2026: { lny: '02-17', lantern: '03-03', mazu: '05-09', dragonboat: '06-19', ghost: '08-27', midautumn: '09-25' },
  2027: { lny: '02-06', lantern: '02-20', mazu: '04-29', dragonboat: '06-09', ghost: '08-16', midautumn: '09-15' },
  2028: { lny: '01-26', lantern: '02-09', mazu: '04-17', dragonboat: '05-28', ghost: '09-03', midautumn: '10-03' },
  2029: { lny: '02-13', lantern: '02-27', mazu: '05-06', dragonboat: '06-16', ghost: '08-24', midautumn: '09-22' },
  2030: { lny: '02-03', lantern: '02-17', mazu: '04-25', dragonboat: '06-05', ghost: '08-13', midautumn: '09-12' },
};

/** before/after = days around the anchor date in which festival events may fire. mobility = inter-county travel multiplier. */
export const FESTIVALS = [
  F('lny', '農曆春節', 'Lunar New Year', '春節（旧正月）', { lunar: 'lny', before: 10, after: 7, mobility: 2.2 }),
  F('lantern', '元宵節與燈會', 'Lantern Festival', '元宵節・ランタンフェスティバル', { lunar: 'lantern', before: 5, after: 5, mobility: 1.2 }),
  F('qingming', '清明連假', 'Tomb-Sweeping holiday', '清明節連休', { solar: [4, 4], before: 7, after: 4, mobility: 1.8 }),
  F('mazu', '媽祖遶境', 'Mazu pilgrimage season', '媽祖巡礼', { lunar: 'mazu', before: 35, after: 5, mobility: 1.25 }),
  F('dragonboat', '端午節', 'Dragon Boat Festival', '端午節', { lunar: 'dragonboat', before: 5, after: 3, mobility: 1.4 }),
  F('exams', '國中會考與分科測驗', 'Entrance examinations', '高校・大学入試', { solar: [5, 17], before: 21, after: 60, mobility: 1 }),
  F('ghost', '中元普渡', 'Ghost Festival', '中元節', { lunar: 'ghost', before: 10, after: 10, mobility: 1.05 }),
  F('school', '開學', 'Start of the school year', '新学期', { solar: [9, 1], before: 10, after: 21, mobility: 1.05 }),
  F('midautumn', '中秋節', 'Mid-Autumn Festival', '中秋節', { lunar: 'midautumn', before: 5, after: 3, mobility: 1.5 }),
  F('nationalday', '國慶連假', 'National Day holiday', '国慶節連休', { solar: [10, 10], before: 4, after: 3, mobility: 1.4 }),
  F('fluvax', '公費流感疫苗開打', 'Publicly funded influenza vaccination launch', '公費インフルエンザワクチン接種開始', { solar: [10, 1], before: 7, after: 45, mobility: 1 }),
  F('election', '選舉投票日', 'Election day', '選挙投票日', { solar: [11, 28], before: 45, after: 1, mobility: 1.15 }),
  F('nye', '跨年晚會', "New Year's Eve concerts", '年越しカウントダウン', { solar: [12, 31], before: 14, after: 1, mobility: 1.3 }),
];
