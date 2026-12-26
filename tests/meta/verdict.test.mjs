// Medals and the result page must agree with the ending the player saw: every ending of every mode, on a run that would otherwise earn everything.
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, victory, succeeded, nearMisses, ACHIEVEMENTS } from '../../src/meta/achievements.js';
import { applyRun, spanOf } from '../../src/meta/record.js';
import { buildResult, testedComponents, endingTitleOf, phasesOf, nextOf } from '../../src/meta/result.js';
import { emptyMeta } from '../../src/meta/schema.js';
import { loadModes, registerMode, endingCount, titleOfEnding } from '../../src/meta/modes.js';
import { TAIWAN_ENDINGS } from '../../src/data/taiwan/endings-draft.js';
import { ENDINGS as MYSTERY } from '../../src/data/mystery/endings.js';
import { ENDINGS as CYBER } from '../../src/data/cyber/endings.js';
import { ABROAD_ENDINGS } from '../../src/campaign/abroad/manifest.js';
import STR from '../../src/i18n/locales/zh-TW/meta.js';

const GLOBAL = [['eradicated', 'triumphant'], ['hard_won', 'bittersweet'], ['pyrrhic', 'pyrrhic'], ['dismissed', 'grim'], ['fractured', 'grim'], ['catastrophe', 'catastrophic'], ['overwhelmed', 'grim']].map(([id, tone]) => ({ id, tone }));
const HISTORY = [['hist.lower', 'bittersweet'], ['hist.within', 'bittersweet'], ['hist.nofigure', 'bittersweet'], ['hist.higher', 'grim'], ['hist.lost', 'grim']].map(([id, tone]) => ({ id, tone }));
const MODES = { global: GLOBAL, taiwan: TAIWAN_ENDINGS, unknown: MYSTERY, phantom: CYBER, history: HISTORY, abroad: ABROAD_ENDINGS };
/** The most flattering run there can be: contained, nobody noticed, the engine calls it won. Only the ending decides. */
const best = (mode, e, grade = 'S') => ({
  ended: true, won: true, endingId: e.id, tone: e.tone, outcome: 'contained', trigger: 'contained', grade, score: { S: 95, A: 80, B: 66, C: 52, D: 40, F: 12 }[grade], scoreMult: 1, days: 300, components: { lives: 1, speed: 1, equity: 0.6, objectives: 0.5 },
  config: { seed: 'x', scenarioId: 'diseasex', difficulty: 'legend', doctrine: 'who', mode: 'global', ...(mode === 'global' ? {} : { campaign: { id: mode } }) }, override: mode === 'global' ? undefined : { endingId: e.id, tone: e.tone, handled: true, next: 'title' },
  deaths: { actual: 10, counterfactual: 3e8, reported: 10 }, infections: { actual: 90, counterfactual: 3e9, reported: 80 }, livesSaved: 3e8, meters: { trust: 0.9 }, medals: [1, 2, 3, 4, 5, 6], timeline: [],
  stats: { countriesAffectedTrue: 1, maxAffected: 12, coercion: 0, pheicDay: null, peakOverload: 12, variants: 5, vaxDay: null, trialsFailed: 6, minEcon: 1, spent: 100, deployments: 0, objectivesDone: 9, objectivesFailed: 0, vaccineCoverage: 0, coverageLowIncome: 0, coverageHighIncome: 0 },
});
/** Medals whose own description claims a win, plus those that praise the result as a whole. */
const CLAIMS = ACHIEVEMENTS.filter((a) => !a.meme && /勝/.test(STR[`meta.ach.d.${a.id}`])).map((a) => a.id); const PRAISE = ['contained', 'before1000', 'before100', 'one_country', 'no_pheic', 'grade_a', 'grade_s', 'grade_a_cmd', 'trust80', 'objectives', 'medals6'];
const CAREER = new Set(['scen3', 'scen6', 'scen12', 'doctrines', 'legend3']);

for (const [mode, endings] of Object.entries(MODES)) test(`${mode}: no medal contradicts its ending (${endings.length} endings, six grades)`, () => {
  assert.ok(new Set(endings.map((e) => e.tone)).size >= 2); assert.ok(CLAIMS.length >= 14);
  for (const e of endings) for (const grade of 'SABCDF') {
    const s = best(mode, e, grade); const { m, result } = applyRun(emptyMeta(), s, { now: 1, hour: 9, today: '2027-01-01' }); const got = result.achievements; const grim = e.tone === 'grim' || e.tone === 'catastrophic'; const at = `${e.id} ${grade}`;
    if (grim) { assert.deepEqual(got.filter((id) => [...CLAIMS, ...PRAISE].includes(id)), [], at); assert.equal(m.totals.wins, 0, at); assert.equal(m.runs.at(-1).won, 0, at); }
    if (!'SABC'.includes(grade)) { assert.deepEqual(got.filter((id) => CLAIMS.includes(id)), [], at); assert.deepEqual([m.wins, m.docWins, m.legendWins], [{}, {}, {}], at); }
    if (!grim && 'SABC'.includes(grade)) { assert.ok(victory(s) && got.includes('no_teams') && got.includes('win_x') && got.includes('contained'), at); assert.equal(m.wins.diseasex, 1); }
    if (e.tone === 'catastrophic') assert.ok(!got.some((id) => /^save_/.test(id)), at);
    const near = nearMisses(s, m, { n: 99 }).map((x) => x.id); if (grim) assert.deepEqual(near.filter((id) => PRAISE.includes(id)), [], at);
    assert.equal(buildResult(emptyMeta(), m, s, result, {}).won, !grim, at);
  }
});
test('a mourning campaign ending overrules the engine, a losing engine is never overruled', () => {
  assert.equal(succeeded({ won: true, tone: 'bittersweet', override: { tone: 'grim' } }), false); assert.equal(succeeded({ won: false, tone: 'triumphant' }), false); assert.equal(victory({ won: true, tone: 'bittersweet', grade: '' }), false); assert.equal(victory(null), false);
  for (const id of CAREER) assert.ok(ACHIEVEMENTS.some((a) => a.id === id)); assert.deepEqual(evaluate({ s: null, m: emptyMeta() }), []);
});
test('ending counts: every mode knows its list, abroad has 86, and an engine ending inside a campaign is counted', async () => {
  await loadModes(); const run = (mode, id) => applyRun(emptyMeta(), best(mode, { id, tone: 'grim' }), { now: 1, hour: 9 }).m;
  for (const [mode, list] of [['taiwan', TAIWAN_ENDINGS], ['unknown', MYSTERY], ['phantom', CYBER], ['abroad', ABROAD_ENDINGS]]) for (const e of list) { assert.deepEqual(endingCount(mode, run(mode, e.id)), { have: 1, total: list.length }, e.id); assert.ok(titleOfEnding(e.id)?.zh || mode === 'taiwan', e.id); }
  assert.equal(ABROAD_ENDINGS.length, 86); assert.deepEqual(endingCount('taiwan', run('taiwan', 'catastrophe')), { have: 1, total: 12 }); assert.deepEqual(endingCount('taiwan', run('global', 'catastrophe')), { have: 0, total: 11 }); assert.deepEqual(endingCount('history', run('history', 'hist.within')), { have: null, total: null });
  registerMode({ id: 'abroad', endings: ABROAD_ENDINGS }); assert.equal(endingCount('abroad', emptyMeta()).total, 86);
});
test('only what the mission tested is shown', () => {
  const ids = (s) => testedComponents(s).map((c) => c.id); const s = { components: { lives: 0.5, equity: 0.6, objectives: 0.5, trust: null }, stats: { objectivesDone: 0, objectivesFailed: 0, vaccineCoverage: 0 }, national: { vaxCoverage: 0 } };
  assert.deepEqual(ids(s), ['lives']); assert.deepEqual(ids({ ...s, national: { vaxCoverage: 0.3 } }), ['lives', 'equity']); assert.deepEqual(ids({ ...s, stats: { ...s.stats, vaxDay: 200, objectivesDone: 1 } }), ['lives', 'equity', 'objectives']);
  assert.deepEqual(ids({ ...s, national: null, ledger: { equity: 3, favours: 0 } }), ['lives', 'equity']); assert.deepEqual(ids({ ...s, componentsTested: { lives: false, equity: true } }), ['equity']); assert.deepEqual(testedComponents({}), []); assert.deepEqual(ids({ ...s, gradeParts: [{ id: "lives", tested: true }, { id: "equity", tested: false }] }).includes("equity"), false);
});
test('the name of the ending is the one on the debriefing, and the button says where it leads', () => {
  const o = (x) => ({ endingId: 'e', titleKey: 'sim.ending.record_ends.title', override: x });
  for (const v of ['lost', 'within', 'lower', 'higher', 'nofigure']) assert.deepEqual(endingTitleOf(o({ endingId: `hist.${v}`, model: { kind: 'history', title: { zh: '戰役', en: 'c', ja: 'c' } } })), { title: null, titleKey: `history.end.${v}.title` });
  assert.deepEqual(endingTitleOf(o({ endingId: 'e.fog' })), { title: null, titleKey: null }); assert.equal(endingTitleOf(o(undefined)).titleKey, 'sim.ending.record_ends.title'); assert.equal(endingTitleOf(o({ model: { title: 'taiwan.end.x' } })).titleKey, 'taiwan.end.x');
  const n = (next) => nextOf({ override: { next } }); assert.deepEqual([n('title'), n(undefined), n('retry'), n({ campaign: { id: 'taiwan', options: { scenario: 'a' } } }), n({ campaign: { id: 'taiwan', options: {} } })], ['title', 'title', 'again', 'again', 'other']); assert.equal(nextOf({}), 'title');
});
test('a mission in two places: days and deaths of both, also in the career', () => {
  const T3 = (x) => ({ zh: x, en: x, ja: x }); const e = ABROAD_ENDINGS[0]; const s = best('abroad', e); s.override = { ...s.override, phases: [{ days: 40, ab: {} }], model: { campaignId: 'abroad', title: 'taiwan.end.tw.end.zero_kept.title', twEndingId: 'tw.end.zero_kept', tone: 'triumphant', abroad: { scenarioTitle: T3('雪燈之咳'), country: T3('日本'), ending: { id: e.id, title: T3('甲'), tone: 'triumphant' }, record: { days: 40, deaths: 7 } } } };
  const p = phasesOf(s); assert.deepEqual([p.days, p.dead, p.rows.map((r) => [r.days, r.dead])], [340, 17, [[40, 7], [300, 10]]]); const { m } = applyRun(emptyMeta(), s, { now: 1, hour: 9 }); assert.deepEqual([m.runs[0].days, m.runs[0].dead, m.totals.days, m.totals.deaths, m.totals.runs], [340, 17, 340, 17, 1]);
  s.override.model.abroad.weekly = true; assert.equal(phasesOf(s).days, 580); assert.deepEqual(spanOf({ days: 5, deaths: { actual: 2 } }), { before: { days: 0, dead: 0 }, days: 5, dead: 2 }); assert.equal(phasesOf(best('taiwan', TAIWAN_ENDINGS[0])), null);
  s.override.phases = [{ days: NaN }, null, 'x']; assert.ok(Number.isFinite(spanOf(s).days));
});
test('achievements about the world are not handed out for what the rest of the world did during a national campaign', () => {
  const s = best('taiwan', TAIWAN_ENDINGS[0]); s.stats = { ...s.stats, maxAffected: 197, pheicDay: 5, peakOverload: 12 }; s.national = { ...(s.national ?? {}), reportedCases: 3, hospOverloadDays: 0 }; const got = () => evaluate({ s, m: emptyMeta(), live: null }).map((x) => x.id ?? x);
  for (const id of ['call300', 'early_pheic', 'comeback', 'no_borders', 'no_overload']) assert.ok(!got().includes(id), id); s.national.reportedCases = 900; assert.ok(!got().includes('no_overload'), 'its text counts countries');
});
