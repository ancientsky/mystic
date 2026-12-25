import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyLive, noteEvent, notePanel, noteStare, closeLive } from '../../src/meta/live.js';
import { awardsFor, lightEnough } from '../../src/meta/awards.js';
import { createTips, TRUE_TIPS, ROOM_TIPS, MEME_TIPS } from '../../src/meta/tips.js';
import { isMemeDay, isMemeSeed, memeConfig, readMutator, mergeConfig, headlineFor, wrapText, HEADLINES } from '../../src/meta/meme.js';
import { createSequence, createClicker, KONAMI, ACRONYMS } from '../../src/meta/eggs.js';
import { codeFor, CODE_WORDS, challengeFor } from '../../src/meta/daily.js';
import { applyRun } from '../../src/meta/record.js';
import { normalize } from '../../src/meta/schema.js';
import { ACHIEVEMENTS } from '../../src/meta/achievements.js';
import { createTutorial } from '../../src/meta/tutorial.js';
import { setLang, hasKey, t } from '../../src/i18n/index.js';

const S = (o = {}) => ({ endingId: 'hard_won', tone: 'bittersweet', won: true, days: 200, score: 60, grade: 'B', deaths: { actual: 900, shadow: 9e5 }, livesSaved: 8e5, stats: { actions: 45, decisions: 12, deployments: 9, briefings: 3, coercion: 1 }, timeline: [], sevenOneSeven: { detectDays: 9 }, config: { seed: 'MEME-ABC', scenarioId: 'sarsx', difficulty: 'standard', doctrine: 'geneva', mode: 'global' }, ...o });

test('live counters', () => {
  const l = emptyLive(); for (let i = 0; i < 4; i++) noteEvent(l, { type: 'advisor', who: 'epi', day: i }); for (let i = 0; i < 30; i++) noteEvent(l, { sev: 'warn', day: 5 }); notePanel(l, { id: 'log', open: true }); assert.equal(l.unread, 0); assert.equal(l.unreadMax, 30);
  noteEvent(l, { day: 50 }); notePanel(l, { id: 'sitrep', open: true }); closeLive(l, { day: 60, pc: 0 }); assert.equal(l.sitrepGap, 50); assert.equal(l.pc, 0);
  let n = 0; for (let i = 0; i < 200; i++) n += noteStare(l, 5, true); assert.equal(n, 1); noteStare(l, 5, false); assert.equal(l.stare, 0);
});
test('awards: at most three, translated, and none after a grim or deadly run', async () => {
  const l = closeLive(emptyLive(), { day: 200 }); l.advisors.epi = 5; const list = awardsFor(S(), l); assert.equal(list.length, 3); assert.ok(list.some((a) => a.id === 'advisor'));
  assert.deepEqual(awardsFor(S({ tone: 'grim' }), l), []); assert.equal(lightEnough(S({ deaths: { actual: 2e6 } })), false); assert.equal(awardsFor(S({ stats: undefined })).length, 3);
  for (const lang of ['zh-TW', 'en', 'ja']) { await setLang(lang); for (const a of list) assert.ok(hasKey(`${a.key}.n`) && !/\{(?!who)/.test(t(`${a.key}.d`, a.params)), a.key); }
});
test('tips alternate fact and wit without early repeats, and all exist', async () => {
  const next = createTips({ meme: () => true }); const seen = Array.from({ length: 32 }, next); assert.ok(seen.every((x, i) => (i % 2 ? x.kind !== 'fact' : x.kind === 'fact'))); const facts = seen.filter((x) => x.kind === 'fact').map((x) => x.key); assert.equal(new Set(facts).size, facts.length);
  for (const lang of ['zh-TW', 'en', 'ja']) { await setLang(lang); for (const k of [...TRUE_TIPS, ...ROOM_TIPS, ...MEME_TIPS]) assert.ok(hasKey(k), k); for (let i = 1; i <= ACRONYMS; i++) assert.ok(hasKey(`meta.egg.w${i}`)); for (let i = 1; i <= CODE_WORDS; i++) assert.ok(hasKey(`meta.code.a${i}`) && hasKey(`meta.code.b${i}`)); }
});
test('eggs: the key sequence and the seven clicks', () => {
  const f = createSequence(); assert.equal(['ArrowUp', ...KONAMI].map(f).filter(Boolean).length, 1); assert.equal(KONAMI.slice(0, 9).map(createSequence()).some(Boolean), false);
  const c = createClicker(); assert.equal([0, 1, 2, 3, 4, 5, 6].map((i) => c(i * 300)).at(-1), true); assert.equal([0, 1, 2, 3, 4, 5, 6].map((i) => c(1e5 + i * 3000)).some(Boolean), false);
});
test('meme mode changes only what it should', async () => {
  assert.equal(readMutator({}), null); assert.equal(readMutator({ MEME_MUTATOR: { id: 'x' } }), null); const pack = await import('../../src/data/events/index.js'); const m = readMutator(pack); assert.ok(m); const c = { seed: 'ABC', mode: 'global', scenarioId: 'sarsx' }; const o = { on: true, mutator: m };
  const x = memeConfig(c, o); assert.match(x.seed, /^MEME-ABC$/); assert.equal(x.start.flags.meme, 1); assert.ok(x.extraEvents.length > pack.MEME_EVENTS.length, 'keeps the normal events too'); assert.equal(memeConfig(c, { on: false, mutator: m }), c); assert.equal(memeConfig(c, { on: true, mutator: null }), c);
  assert.equal(memeConfig({ ...c, seed: 'DAILY-20270102' }, o).seed, 'DAILY-20270102'); assert.equal(memeConfig({ ...c, seed: 'DAILY-20270102' }, o).start, undefined); assert.equal(memeConfig({ ...c, seed: 'DAILY-20270401' }, { on: false, mutator: m }).start.flags.meme, 1); assert.equal(memeConfig({ campaign: 'taiwan', seed: 'q' }, o).start, undefined);
  assert.ok(isMemeDay('2027-04-01') && isMemeDay('2027-06-15') && !isMemeDay('2027-06-16')); assert.ok(isMemeSeed('DAILY-20270615') && !isMemeSeed('X'));
  assert.equal(mergeConfig({ a: 1 }, JSON.parse('{"__proto__":{"z":1},"b":{"constructor":2,"q":3}}')).z, undefined);
});
test('a meme run is marked and leaves the serious record alone', () => {
  const base = normalize({}); const { m, result } = applyRun(base, S(), { now: Date.UTC(2027, 0, 2), memeOn: true, catalogs: {} });
  assert.equal(m.runs[0].meme, 1); assert.deepEqual(m.endings, base.endings); assert.equal(m.totals.wins, base.totals.wins); assert.ok(result.achievements.includes('meme_first') && result.achievements.includes('meme_win')); assert.ok(result.achievements.every((id) => ACHIEVEMENTS.find((a) => a.id === id).meme)); assert.equal(normalize(JSON.parse(JSON.stringify(m))).runs[0].meme, 1);
  const serious = applyRun(m, S({ config: { ...S().config, seed: 'Q' } }), { now: Date.UTC(2027, 0, 3), catalogs: {} }); assert.ok(!serious.result.achievements.some((id) => id.startsWith('meme_')));
});
test('headlines are absurd, complete and never about the dead', async () => {
  for (const lang of ['zh-TW', 'en', 'ja']) { await setLang(lang); for (let i = 0; i < HEADLINES; i++) { const { key, params } = headlineFor(S(), i); const s = t(key, params); assert.ok(!/[{}]|meta\./.test(s), s); assert.ok(!/死|dead|death/i.test(s), s); const lines = wrapText((x) => x.length, s, lang === 'en' ? 30 : 14); assert.equal(lines.join('').replace(/\s/g, ''), s.replace(/\s/g, '')); } }
});
test('operation names are deterministic', () => { assert.deepEqual(codeFor('2027-01-02'), codeFor('2027-01-02')); const ch = challengeFor('2027-01-02', { scenarios: [{ id: 'sarsx' }], doctrines: [{ id: 'geneva' }], difficulties: [{ id: 'standard' }] }); assert.ok(ch.code.a >= 1 && ch.code.b <= CODE_WORDS); });
test('the tutorial never starts for a game the player has already left', () => {
  const tut = createTutorial({ game: undefined, ui: {} }, { career: () => ({ flags: {}, totals: { runs: 0 } }), setFlag() { throw new Error('must not be marked as seen'); } }); const left = {};
  tut.start(left); assert.equal(tut.isRunning(), false); tut.start(); assert.equal(tut.isRunning(), false); tut.stop();
  const other = createTutorial({ game: { other: true }, ui: {} }, { career: () => ({}), setFlag() {} }); other.start(left); assert.equal(other.isRunning(), false);
});
test('meme runs add nothing to run counts, and heavy losses hide the jokes', () => {
  const base = normalize({}); const { m } = applyRun(base, S(), { now: Date.UTC(2027, 0, 1), memeOn: true, catalogs: {} }); assert.equal(m.totals.runs, base.totals.runs); assert.equal(m.totals.days, base.totals.days); assert.equal(m.totals.memeRuns, 1);
  const ok = { tone: 'bittersweet', deaths: { actual: 500, counterfactual: 9e5 } }; assert.equal(lightEnough(ok), true);
  for (const bad of [{ tone: 'grim' }, { tone: 'catastrophic' }, { deaths: { actual: 100000 } }, { national: { home: 'TWN', deathsPerMillion: 40 } }]) assert.equal(lightEnough({ ...ok, ...bad }), false);
  assert.equal(lightEnough({ ...ok, national: { home: 'TWN', deathsPerMillion: 5 } }), true);
});

// The same guard as tests/taiwan/light.test.mjs, for every string the film and the meta screens can show.
const BRANDS = /乖乖|全家(?!人)|統一超商|萊爾富|小七|7-?eleven|family ?mart|hi-?life|facebook|臉書|threads|instagram|\bPTT\b|批踢踢|dcard|狄卡|youtube|任天堂|nintendo|スイッチ|健身環|リングフィット|ring ?fit|舒潔|五月花|鼎泰豐|微熱山丘|佳德|五十嵐|清心|春水堂|迷客夏|珍煮丹|鬍鬚張|豪大|uber|foodpanda|熊貓|蝦皮|淘寶|momo|google|costco|好市多|全聯|家樂福|台啤|星巴克|starbucks|任天堂スイッチ|kuai ?kuai|クアイ ?クアイ|クァイ ?クァイ|グアイグアイ|konami|コナミ|whatsapp|tiktok|抖音|twitter|netflix|ikea|post-?it|powerpoint|excel\b|大同電鍋|綠油精|張君雅|維力|統一麵/i;
const CASED = /\bLINE\b/;
const PERSONS = /陳時中|王必勝|薛瑞元|莊人祥|羅一鈞|周志浩|邱泰源|石崇良|蔡英文|賴清德|蘇貞昌|馬英九|柯文哲|侯友宜|韓國瑜|唐鳳|盧秀燕|張上淳|李秉穎|譚德塞|泛舟哥|張吉吟|葉元之|馬斯克|\bMusk\b|Tedros|Fauci|Audrey Tang|Chen Shih-chung/i;
test('tone guard: no real brands and no real people in the film or on the meta screens', async () => {
  assert.ok(BRANDS.test('一包綠色乖乖') && BRANDS.test('a green bag of Kuai Kuai') && BRANDS.test('緑のクァイクァイ')); let n = 0;
  for (const lang of ['zh-TW', 'en', 'ja']) for (const d of ['cine', 'meta']) for (const [k, v] of Object.entries((await import(`../../src/i18n/locales/${lang}/${d}.js`)).default)) { n++; for (const re of [BRANDS, CASED, PERSONS]) assert.ok(!re.test(v), `${lang} ${k}: ${v}`); }
  assert.ok(n > 3000);
});
