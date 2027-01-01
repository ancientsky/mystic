import test from 'node:test';
import assert from 'node:assert/strict';
import { RANK_XP, MAX_RANK, rankOf, rankProgress, xpForRun, perkSlots } from '../../src/meta/progression.js';
import { isOpen, newlyOpen, ladder, UNLOCK_RANK } from '../../src/meta/unlocks.js';
import { emptyMeta, normalize, cleanRun, MAX_RUNS } from '../../src/meta/schema.js';
import { ACHIEVEMENTS, evaluate, GLOBAL_ENDINGS } from '../../src/meta/achievements.js';
import { challengeFor, dailyDateOf, isoOf, streaks, mergeDaily, oathKept, bordersUsed, OATHS } from '../../src/meta/daily.js';
import { coachNotes } from '../../src/meta/coach.js';
import { applyRun } from '../../src/meta/record.js';
import { STEPS, advance } from '../../src/meta/tutorial.js';
import { thin, weekMean } from '../../src/meta/aar.js';
import { dailyChallenge } from '../../src/ui/screens/newgame.js';
import { hasKey, setLang } from '../../src/i18n/index.js';
import { SCENARIOS, DOCTRINES, DIFFICULTIES, PERKS, ENDINGS } from '../../src/sim/index.js';

const list = (o) => (Array.isArray(o) ? o : Object.entries(o).map(([id, v]) => ({ id, ...v })));
const catalogs = { scenarios: list(SCENARIOS), doctrines: list(DOCTRINES), difficulties: list(DIFFICULTIES) };
const NOW = Date.UTC(2027, 2, 4, 12);
export const summary = (o = {}) => ({ ended: true, won: true, endingId: 'hard_won', tone: 'bittersweet', outcome: 'contained', trigger: 'contained', grade: 'B', score: 70, scoreMult: 1, components: {}, days: 200, config: { seed: 'abc', scenarioId: catalogs.scenarios[0].id, difficulty: 'commander', doctrine: catalogs.doctrines[0].id, mode: 'global' },
  deaths: { actual: 1200, counterfactual: 90000, reported: 900 }, infections: { actual: 50000, counterfactual: 3e6, reported: 20000 }, livesSaved: 88800, savedFrac: 0.98, sevenOneSeven: { detectDays: 6, notifyDays: 1, respondDays: 5, met: { detect: true, notify: true, respond: true } }, meters: { trust: 0.6, economy: 0.9, confidence: 0.7, credibility: 0.8, solidarity: 0.6, infodemic: 0.2 },
  stats: { waves: 1, minTrust: 0.5, minEcon: 0.9, maxAffected: 12, peakOverload: 0, overloadDays: 0, strDays: 10, daysDetected: 190, coercion: 0, vaccineCoverage: 0, coverageHighIncome: 0, coverageLowIncome: 0, actions: 40, objectivesDone: 5, objectivesFailed: 1, policyDays: {} }, medals: ['seven17'], keyDecisions: [], roadsNotTaken: [], flags: {}, strains: [], countries: [], timeline: [], history: {}, truth: {}, coda: null, ...o });

test('rank curve rises and progress is consistent at its edges', () => {
  assert.ok(MAX_RANK >= 12); for (let i = 1; i < MAX_RANK; i++) { assert.ok(RANK_XP[i] > RANK_XP[i - 1]); assert.equal(rankOf(RANK_XP[i]), i + 1); assert.equal(rankOf(RANK_XP[i] - 1), i); }
  assert.equal(rankProgress(0).frac, 0); assert.equal(rankProgress(1e9).rank, MAX_RANK); assert.equal(perkSlots(1), 0); assert.equal(perkSlots(MAX_RANK), 3);
});
test('XP rewards score and difficulty and is never negative', () => { const base = xpForRun(summary()).total; assert.ok(xpForRun(summary({ score: 95 })).total > base); assert.ok(xpForRun(summary({ scoreMult: 1.5 })).total > base); assert.ok(xpForRun(summary({ score: 0, livesSaved: -5e6, medals: [], won: false })).total >= 0); });
test('unlocks: only known catalogue ids, opened by rank, and unknown content is never locked', () => {
  const ids = { scenario: catalogs.scenarios, doctrine: catalogs.doctrines, perk: list(PERKS) };
  for (const [kind, all] of Object.entries(ids)) for (const id of Object.keys(UNLOCK_RANK[kind])) assert.ok(all.some((x) => x.id === id), `${kind} ${id}`);
  const m = emptyMeta(); assert.ok(catalogs.scenarios.filter((s) => isOpen('scenario', s.id, m)).length >= 3); assert.ok(catalogs.doctrines.some((d) => isOpen('doctrine', d.id, m))); assert.equal(isOpen('scenario', 'tw.new_campaign', m), true);
  const top = { ...m, xp: 1e9 }; for (const [kind, all] of Object.entries(ids)) for (const x of all) assert.ok(isOpen(kind, x.id, top), x.id); assert.ok(newlyOpen(m, top).length > 10); assert.equal(newlyOpen(m, m).length, 0); assert.equal(ladder().length, MAX_RANK);
});
test('achievements: unique, translated, false for an empty career, and robust to a bare summary', () => {
  assert.ok(ACHIEVEMENTS.length >= 60); assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, ACHIEVEMENTS.length); assert.deepEqual(GLOBAL_ENDINGS.slice().sort(), Object.keys(ENDINGS).sort());
  for (const lang of ['zh-TW', 'en', 'ja']) { setLang(lang); for (const a of ACHIEVEMENTS) { assert.ok(hasKey(`meta.ach.n.${a.id}`), a.id); assert.ok(hasKey(`meta.ach.d.${a.id}`), a.id); } }
  assert.deepEqual(evaluate({ m: emptyMeta() }), []); assert.doesNotThrow(() => evaluate({ s: { config: {} }, m: emptyMeta() }));
});
test('a run is recorded once with XP, ending, achievements and rank', () => {
  const m0 = emptyMeta(); const { m, result } = applyRun(m0, summary(), { now: NOW, hour: 12, catalogs }); assert.equal(m0.runs.length, 0, 'input is not changed'); assert.equal(m.runs.length, 1); assert.equal(m.endings.hard_won.n, 1);
  assert.ok(result.achievements.length > 0); assert.equal(m.xp, result.xpAfter); assert.equal(result.xpAfter - result.xpBefore, result.xp); assert.equal(result.items.reduce((a, x) => a + x.xp, 0), result.xp); assert.equal(rankOf(m.xp), result.rank);
  const again = applyRun(m, summary(), { now: NOW, hour: 12, catalogs }); assert.ok(!again.result.achievements.some((a) => result.achievements.includes(a))); assert.ok(again.result.xp < result.xp, 'a first ending is worth more');
});
test('daily challenge is deterministic, equals the New Operation screen, and is recognised', () => {
  const iso = '2027-03-04'; const c = challengeFor(iso, catalogs); assert.deepEqual(c, challengeFor(iso, catalogs)); const n = dailyChallenge(catalogs, new Date(`${iso}T23:59:00Z`)); assert.equal(c.seed, n.seed); assert.equal(c.scenarioId, n.scenarioId); assert.ok(OATHS.includes(c.oath));
  const config = { seed: c.seed, scenarioId: c.scenarioId, difficulty: c.difficulty }; assert.equal(dailyDateOf(config, catalogs), iso); assert.equal(dailyDateOf({ ...config, difficulty: 'cadet' }, catalogs), null); assert.equal(isoOf(Date.UTC(2027, 2, 4, 23, 59)), iso);
  assert.ok(new Set(Array.from({ length: 30 }, (_, i) => challengeFor(isoOf(NOW + i * 864e5), catalogs).scenarioId)).size > 4);
  const { m } = applyRun(emptyMeta(), summary({ config: { ...summary().config, ...config } }), { now: NOW, hour: 1, catalogs }); assert.equal(m.daily[iso].score, 70);
});
test('daily results keep the best score; streaks survive an unplayed today', () => {
  let d = mergeDaily({}, '2027-03-02', { score: 50, grade: 'C' }); d = mergeDaily(d, '2027-03-02', { score: 40, grade: 'D' }); assert.equal(d['2027-03-02'].score, 50); d = mergeDaily(d, '2027-03-03', { score: 60, grade: 'B' });
  assert.equal(streaks(d, '2027-03-04').now, 2); assert.equal(streaks(d, '2027-03-05').now, 0); assert.equal(streaks(d, '2027-03-05').best, 2); assert.equal(streaks({}, '2027-03-05').now, 0); for (const o of OATHS) assert.equal(typeof oathKept(o, summary()), 'boolean');
});
test('coach notes are fair: praise and criticism follow the numbers', () => {
  const good = coachNotes(summary()); assert.ok(good.some((n) => n.tone === 'good')); assert.ok(good.length <= 6);
  const bad = coachNotes(summary({ won: false, livesSaved: -9000, deaths: { actual: 99000, counterfactual: 90000, reported: 100 }, sevenOneSeven: { detectDays: 60, notifyDays: 9, respondDays: 30, met: {} }, infections: { actual: 1e6, counterfactual: 1e6, reported: 100 } })); assert.ok(bad.some((n) => n.id === 'harm') && bad.some((n) => n.tone === 'bad')); assert.ok(!bad.some((n) => n.id === 'saved'));
  for (const lang of ['zh-TW', 'en', 'ja']) { setLang(lang); for (const n of [...good, ...bad]) assert.ok(hasKey(n.key), n.key); }
});
test('stored careers are validated: wrong types, oversize lists and prototype keys do no harm', () => {
  assert.deepEqual(normalize(null), emptyMeta()); assert.deepEqual(normalize('x'), emptyMeta());
  const evil = JSON.parse('{"v":1,"xp":"9e99","runs":[{"sc":"a"},5,null],"endings":{"__proto__":{"n":9},"hard_won":{"n":2,"t":5},"constructor":{"n":1}},"ach":{"__proto__":{"polluted":1}},"perks":["x",3],"theme":"<img>","flags":{"intro":"yes"}}'); const m = normalize(evil);
  assert.equal(m.xp, 0); assert.equal({}.polluted, undefined); assert.equal({}.n, undefined); assert.deepEqual(Object.keys(m.endings), ['hard_won']); assert.equal(m.theme, 'aurora'); assert.equal(cleanRun('no'), null);
  let c = emptyMeta(); for (let i = 0; i < MAX_RUNS + 5; i++) c = applyRun(c, summary(), { now: NOW + i, hour: 3, catalogs }).m; assert.equal(c.runs.length, MAX_RUNS); assert.equal(c.totals.runs, MAX_RUNS + 5); assert.deepEqual(normalize(JSON.parse(JSON.stringify(c))), c);
});
test('tutorial steps wait for their moment and complete by doing', () => {
  const done = new Set(); const acts = new Set(); const c = { detected: false, day: 1, detectedDay: Infinity, decisions: 0, finished: 0, did: (k) => acts.has(k), view: {} }; const step = () => { c.finished = done.size; return advance(STEPS, done, c)?.id ?? null; };
  assert.equal(step(), 'welcome'); for (const id of ['welcome', 'time', 'fog']) done.add(id); assert.equal(step(), 'surveillance'); acts.add('surv.upgrade'); assert.equal(step(), 'wait_signal'); done.add('wait_signal'); assert.equal(step(), null);
  c.detected = true; c.detectedDay = 12; c.day = 12; assert.equal(step(), 'team'); acts.add('team.deploy'); assert.equal(step(), 'research'); acts.add('rd.start'); assert.equal(step(), null); c.day = 17; assert.equal(step(), 'rt');
  for (const lang of ['zh-TW', 'en', 'ja']) { setLang(lang); for (const s of STEPS) for (const k of ['t', 'b']) assert.ok(hasKey(`meta.tut.${s.id}.${k}`), s.id); }
});
test('series helpers', () => { assert.equal(thin([1, 2, 3]).step, 1); const r = thin(Array.from({ length: 1000 }, () => 2)); assert.ok(r.data.length <= 260 && r.data.every((v) => v === 2)); assert.equal(weekMean({ d: [1, 2, 3], x: [3, 3, 3] }, 'x', 2), 3); assert.equal(weekMean({}, 'x', 2), null); });

test('the best daily result keeps the mode it was played in', () => {
  const day = '2027-03-02'; const meme = { score: 80, grade: 'A', meme: 1 }; const plain = { score: 70, grade: 'B' };
  assert.equal(mergeDaily(mergeDaily({}, day, meme), day, plain)[day].meme, 1);
  assert.equal(mergeDaily(mergeDaily({}, day, { ...plain, score: 80 }), day, { ...meme, score: 70 })[day].meme, undefined);
  assert.equal(mergeDaily(mergeDaily({}, day, meme), day, { ...plain, score: 80 })[day].meme, 1, 'a tie keeps the first');
  assert.equal(mergeDaily(mergeDaily({}, day, meme), day, { ...plain, score: 90 })[day].meme, undefined);
});

test('the border oath: lifting is not closing, and a long mission does not forget', () => {
  const act = (x) => ({ stats: {}, timeline: [{ kind: 'action', ...x }] });
  assert.equal(bordersUsed(act({ type: 'npi.recommend', npi: 'border', level: 0 })), false);
  assert.equal(bordersUsed(act({ type: 'npi.recommend', npi: 'border', level: 2 })), true);
  assert.equal(bordersUsed(act({ type: 'npi.posture', posture: 'lockdown' })), true);
  assert.equal(bordersUsed({ stats: { borders: 1 }, timeline: [] }), true, 'the entry has left the timeline');
});
