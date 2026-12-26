// Openings, set-pieces, act breaks, recap trailer, post-credits scenes and the reel they are cut from.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compile, createPlayer } from '../../src/cine/timeline.js';
import { createDirector } from '../../src/cine/director.js';
import { OPENINGS, opening, POST, postCredits } from '../../src/cine/scripts/openings.js';
import { SET_IDS, setPiece } from '../../src/cine/scripts/sets.js';
import { act } from '../../src/cine/scripts/acts.js';
import { recap } from '../../src/cine/scripts/recap.js';
import { perDay } from '../../src/cine/days.js';
import { cleanReel, reelOf } from '../../src/cine/reel.js';
import { t, setLang, hasKey } from '../../src/i18n/index.js';
import { normalize, emptyMeta, MAX_REELS } from '../../src/meta/schema.js';
import { SCENES } from '../../src/meta/theatre.js';

const C = [['ITA', 42, 12], ['FRA', 46, 2], ['USA', 39, -98], ['TWN', 23.7, 121], ['IND', 21, 78]].map(([id, lat, lon]) => ({ id, lat, lon, pop: 5e7, name: { zh: id, en: id, ja: id } }));
const app = { world: { countries: C, byId: Object.fromEntries(C.map((c, i) => [c.id, i])) } }; const LANGS = ['zh-TW', 'en', 'ja'];
const RAW = /"(?:[^"]*\s)?(?:cine|meta|sim)\.[\w.-]+\.[\w.-]+"/; const dec = [{ kind: 'action', type: 'gov.pheic', day: 41 }, { kind: 'action', type: 'comms.briefing', day: 60 }];
/** Text the viewer would see: lines and the words in cues. */
const words = (s) => JSON.stringify(s.beats.map((b) => [(b.lines ?? []).map((l) => t(l.key, l.params)), (b.cues ?? []).filter(Boolean).map((c) => [c.text, c.kicker, c.sub, c.role, c.name && c.do !== 'sfx' ? c.name : null, c.rows].map((v) => (typeof v === 'function' ? v() : v)))]));
const check = (s, lo, hi) => { const d = compile(s).duration; assert.ok(d >= lo && d <= hi, `${s.id}: ${d.toFixed(1)} s`); const w = words(s); assert.ok(!RAW.test(w) && !/\{\w+\}|undefined|NaN/.test(w), `${s.id}: ${w.slice(0, 400)}`); };

test('openings, post-credits, set-pieces and act breaks compile in every language within their length', async () => {
  for (const lang of LANGS) { await setLang(lang);
    for (const k of OPENINGS) check(opening({ year: 1918, lat: 25, lon: 121 }, app, k), 38, 75);
    for (const k of Object.keys(POST)) check(postCredits({}, app, k), 10, 30);
    for (const k of SET_IDS) check(setPiece({ ci: 'ITA', from: 'ITA', to: 'USA', day: 30, startISO: '2027-01-01' }, app, k), 8, k === 'first-death' || k === 'press-1400' ? 31 : 27);
    for (const n of ['1', '2', '3', '4']) check(act({ route: ['ITA', 'FRA', 'USA'], decisions: dec, day: 80 }, app, n), 9, 34);
  }
  assert.equal(setPiece({}, app, '__proto__'), null); assert.equal(setPiece({}, app, 'nope'), null);
});
test('set-pieces survive without any context', () => { for (const k of SET_IDS) { const s = setPiece({}, app, k); if (s) assert.ok(compile(s).duration > 6, k); } });
test('every scene of the theatre has a name in the locale files', () => { for (const id of [...SCENES, ...OPENINGS.map((k) => `opening:${k}`)]) assert.ok(hasKey(`meta.scene.${id}`), id); });

const S = { endingId: 'hard_won', tone: 'bittersweet', titleKey: 'sim.ending.hard_won.title', days: 700, deaths: { actual: 2e6 }, livesSaved: 9e6, config: { scenarioId: 'sarsx', commanderName: 'SECRET NAME' }, stats: { maxAffected: 90, pheicDay: 41 }, timeline: [{ kind: 'detected', day: 12, ci: 'ITA' }], countries: C, history: { d: [0, 7, 14, 21, 28, 35, 42, 49], inf: [1, 5, 30, 90, 60, 30, 9, 2], dth: [] }, keyDecisions: [{ day: 41, titleKey: 'sim.action.gov.pheic.name' }] };
test('a reel holds ids and numbers only, never a typed name, and survives storage', () => {
  const r = reelOf(S, { route: ['FRA'], now: 5 }); assert.ok(r); assert.ok(!JSON.stringify(r).includes('SECRET')); assert.deepEqual(cleanReel(JSON.parse(JSON.stringify(r))), r); assert.ok(r.route.includes('FRA'));
  for (const bad of [null, 5, [], {}, { end: '<img>' }, { end: '__proto__' }, { end: 'a b' }]) assert.equal(cleanReel(bad), null);
  const e = cleanReel({ end: 'x', tone: '<b>', route: ['constructor', 'ITA', 5, 'a b'], curve: Array(999).fill('9'), dec: [{ k: 'ok.key', d: -4 }, 'x'], days: 1e99 }); assert.deepEqual(e.route, ['ITA']); assert.equal(e.tone, 'grim'); assert.ok(e.curve.length <= 48 && e.days <= 1e5);
  const m = normalize({ ...emptyMeta(), reels: [...Array(40).fill(r), 'junk'], seen: { intro: 3, bad: 'x' }, flags: { cineFreq: 9 } }); assert.ok(m.reels.length <= MAX_REELS && m.reels.length > 0); assert.equal(m.seen.intro, 3); assert.ok(!('bad' in m.seen)); assert.equal(m.flags.cineFreq, 2);
});
test('the recap is a 25–50 s trailer in every language, and says so when there is nothing to cut', async () => { for (const lang of LANGS) { await setLang(lang); check(recap({ reel: reelOf(S, { route: ['ITA', 'FRA'] }) }, app), 25, 50); } assert.ok(compile(recap({}, app)).duration > 2); });
test('all new scenes end by themselves even when nobody speaks', () => { for (const s of [opening({}, app, 'taiwan'), setPiece({}, app, 'press-1400'), act({}, app, '2')]) { const p = createPlayer(compile(s), { fire() {} }); let n = 0; while (p.state !== 'ended' && n++ < 2000) p.tick(0.1); assert.equal(p.state, 'ended', s.id); } });

const view = (o) => ({ startISO: '2027-01-01', global: { newCases7: 0, rt: { est: 1.4 }, countriesAffected: 1, repDeaths: 0, ...o } });
test('director: peak, then the turn, then the act of the long tail; each once', () => {
  const d = createDirector(app); const at = (day, o) => d.cueForDay(day, view(o))?.id ?? null;
  assert.equal(at(100, { newCases7: 9000 }), null); assert.equal(at(101, { newCases7: 9100, rt: { est: 1 } }), 'set:peak'); assert.equal(at(102, { newCases7: 9000, rt: { est: 1 } }), null);
  assert.equal(at(112, { newCases7: 7000, rt: { est: 0.8 } }), 'set:turn'); assert.equal(at(113, { newCases7: 6900, rt: { est: 0.8 } }), null);
  assert.equal(at(170, { newCases7: 100, rt: { est: 0.8 } }), 'act:4'); assert.equal(at(260, { newCases7: 100, rt: { est: 0.8 } }), null);
});
test('director: "essential" leaves only the turning points, "reduced" waits longer', () => {
  let f = 'essential'; const d = createDirector(app, { frequency: () => f }); const ev = (milestone, day) => d.cueForEvent({ milestone, day }, {})?.id ?? null; const lock = (day) => d.cueForEvent({ key: 'sim.news.lockdown_on', ci: 0, day }, {})?.id ?? null;
  assert.equal(lock(200), null); assert.equal(ev('first_death', 201), 'set:first-death'); f = 'reduced'; assert.equal(lock(240), null); assert.equal(lock(272), 'set:lockdown-night'); assert.equal(lock(900), null);
});
test('bucketed history is laid out by day, so the peak of a long run lands on its real day', () => {
  const h = { d: [0, 7, 14, 15, 16], w: [7, 7, 1, 1, 1], inf: [1, 2, 9, 4, 3], dth: [] }; const v = perDay(h, 'inf'); assert.equal(v.length, 17); assert.equal(v.indexOf(9), 14); assert.deepEqual(perDay({ inf: [1, 2] }, 'inf'), [1, 2]); assert.deepEqual(perDay(null, 'inf'), []);
  assert.equal(reelOf({ ...S, history: h }).peak, 14);
});

test('a run on one island is cut on the table, a run in one country indoors, and both stay inside the trailer length', async () => {
  const nat = { ...S, countries: [{ id: 'ZAF', deaths: 2e5, infections: 9e6 }, { id: 'IND', deaths: 5e4 }], infections: { actual: 7e7 }, deaths: { actual: 31, world: 7e5 }, national: { home: 'TWN', infections: 2761 }, truth: { origin: 'TW-CYI' }, endingId: 'tw.end.zero_kept', titleKey: null };
  const r = reelOf(nat, { route: ['TW-NWT', 'JPN', 'TW-KHH'] }); assert.deepEqual(r.route, ['TW-CYI', 'TW-NWT', 'TW-KHH']); assert.deepEqual(r.worst, []); assert.equal(r.inf, 2761);
  const lone = { ...S, countries: [{ id: 'ITA', deaths: 18, infections: 672 }], infections: { actual: 672 }, deaths: { actual: 18 }, truth: { origin: 'ITA' }, stats: { maxAffected: 1 } };
  for (const lang of LANGS) { await setLang(lang);
    const a = recap({ reel: r }, app); check(a, 25, 50); assert.ok(a.beats.some((b) => b.theater === true)); assert.equal(a.beats.filter((b) => 'theater' in b && b.theater !== undefined).at(-1).theater, false);
    const b = recap({ reel: reelOf(lone) }, app); check(b, 25, 50); assert.ok(!b.beats.some((x) => x.theater)); const kinds = b.beats.flatMap((x) => x.cues ?? []).filter((c) => c?.do === 'insert').map((c) => c.kind); assert.ok(kinds.includes('caseload') && !kinds.includes('beds'), kinds.join()); }
});
