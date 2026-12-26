// Author-B abroad content (Singapore, United States, United Kingdom): tone guard and source table.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as SG from '../../src/data/abroad/sg/index.js';
import * as US from '../../src/data/abroad/us/index.js';
import * as UK from '../../src/data/abroad/uk/index.js';
import { FACTCHECK, FACT_STATUSES, OPENED_HOSTS, PRACTITIONER_REVIEW, factcheckCounts, factsFor } from '../../src/data/abroad/factcheck-b.js';

const SCENARIOS = [...SG.SG_SCENARIOS, ...US.US_SCENARIOS, ...UK.UK_SCENARIOS];
const CASEFILES = [...SG.SG_CASEFILES, ...US.US_CASEFILES, ...UK.UK_CASEFILES];
const LIGHT = [...SG.SG_LIGHT_EVENTS, ...US.US_LIGHT_EVENTS, ...UK.UK_LIGHT_EVENTS];
const INSTITUTIONS = [...SG.SG_INSTITUTIONS, ...US.US_INSTITUTIONS, ...UK.UK_INSTITUTIONS];
const STRUCTURE = [SG.SG_COMMAND, US.US_COMMAND, UK.UK_COMMAND, INSTITUTIONS, SG.SG_UNITS, US.US_UNITS, UK.UK_UNITS];

/** Every trilingual leaf under a value, as [path, {zh,en,ja}]. */
function leaves(o, path = '', out = [], seen = new Set()) {
  if (!o || typeof o !== 'object' || seen.has(o)) return out;
  seen.add(o);
  if (typeof o.zh === 'string' && typeof o.en === 'string' && typeof o.ja === 'string') { out.push([path, o]); return out; }
  for (const [k, v] of Object.entries(o)) leaves(v, `${path}.${k}`, out, seen);
  return out;
}
const text = (o) => leaves(o).map(([, t]) => `${t.zh}\n${t.en}\n${t.ja}`).join('\n');
const ALL_TEXT = text([SCENARIOS, CASEFILES, LIGHT, STRUCTURE]);

test('no real persons, parties or brand names', () => {
  const banned = [
    // heads of government, ministers and well-known officials, past and present
    /\b(Trump|Biden|Obama|Harris|Fauci|Starmer|Sunak|Truss|Boris Johnson|Whitty|Vallance|Hancock|Lee Hsien Loong|Lawrence Wong|Ong Ye Kung)\b/,
    /川普|拜登|歐巴馬|佛奇|施凱爾|蘇納克|李顯龍|黃循財|賴清德|蔡英文|陳時中|トランプ|バイデン/,
    // parties
    /\b(Labour Party|Conservative Party|Tory|Tories|Democrats?|Republicans?|GOP|People's Action Party|Workers' Party|SNP|Plaid Cymru|Sinn F[eé]in|DUP)\b/,
    /民進黨|國民黨|民眾黨|工黨|保守黨|共和黨|民主黨|人民行動黨|自民党|労働党|保守党|共和党|民主党/,
    // companies and brands
    /\b(Walmart|Costco|Kroger|Tyson|Cargill|McDonald'?s|Starbucks|Tesco|Sainsbury'?s|Asda|Waitrose|Greggs|NTUC|FairPrice|Ya Kun|Toast Box|Grab|Singapore Airlines|Scoot|EVA Air|China Airlines|Starlux|British Airways|Delta|United Airlines|Pfizer|Moderna|AstraZeneca|GSK|Facebook|Instagram|TikTok|WhatsApp|Twitter|YouTube|Fox News|BBC|CNN)\b/,
    /長榮|華航|星宇|全聯|家樂福|好市多|麥當勞|星巴克|輝瑞|莫德納|臉書|抖音|亞坤|職總|ファイザー|モデルナ|マクドナルド/,
  ];
  for (const re of banned) { const m = ALL_TEXT.match(re); assert.equal(m, null, `real name in text: ${m && m[0]}`); }
});

test('no demeaning language about peoples, places, patients or the dead', () => {
  const banned = [
    /\b(third[- ]world|backward|primitive|uncivili[sz]ed|redneck|hillbilly|yokel|bumpkin|chav|coolie|savage|filthy|dirty foreigners?|plague[- ]?(rat|spreader)s?|superspreader|patient zero|disease[- ]ridden|typhoid mary)\b/i,
    /落後國家|野蠻|土包子|鄉巴佬|外勞|阿三|番仔|毒王|超級傳播者|零號病人|未開|土人|スーパースプレッダー/,
    /\b(walking dead|undead|living dead|ghoul|corpse[- ]?eater|freak)s?\b/i,
    /活屍|喪屍|行屍走肉|生ける屍/,
    /\b(victims? deserved|their own fault|had it coming)\b/i,
    /\b(Wuhan virus|China virus|Kung flu|Chinese virus)\b/i, /武漢肺炎|武漢ウイルス/,
  ];
  for (const re of banned) { const m = ALL_TEXT.match(re); assert.equal(m, null, `demeaning term: ${m && m[0]}`); }
});

test('"zombie" appears only in the chronic wasting disease scenario, only in quotation marks, and is corrected there', () => {
  const Z = /zombie|殭屍|僵屍|ゾンビ/i;
  const cwd = US.US_LONG_SEASON;
  const cwdFiles = US.US_CASEFILES.filter((c) => c.scenario === cwd.id);
  const others = [SCENARIOS.filter((s) => s !== cwd), CASEFILES.filter((c) => !cwdFiles.includes(c)), LIGHT, STRUCTURE];
  assert.ok(!Z.test(text(others)), 'the word is used outside the CWD scenario');
  let n = 0;
  for (const [path, t] of leaves([cwd, cwdFiles])) {
    for (const [lang, s] of Object.entries(t)) {
      const bare = s.replace(/"[^"]*"|“[^”]*”|「[^」]*」|『[^』]*』/g, '');
      assert.ok(!Z.test(bare), `${path}.${lang}: the word appears outside quotation marks`);
      if (Z.test(s)) n += 1;
    }
  }
  assert.ok(n >= 3, 'the press framing is shown so that it can be corrected');
  const all = text(cwd);
  assert.match(all, /That is not its name|not its name/);
  assert.match(all, /這個詞不是病名/);
  assert.match(all, /病名ではありません/);
  assert.match(cwd.synopsis.en, /chronic wasting disease/i);
  // patients are never the horror: no choice lets the player adopt the nickname as official wording
  for (const e of cwd.events) for (const c of e.choices) assert.ok(!Z.test(c.label.en.replace(/"[^"]*"/g, '')), `${e.id}.${c.id}`);
});

test('pathogen biology stays at textbook level: no enhancement or species-barrier engineering detail', () => {
  const banned = [
    /gain[- ]of[- ]function|serial(ly)? passag|passag(ed|ing) (in|through)|reverse genetics|transgenic|humani[sz]ed (mice|mouse)|codon|amino[- ]acid (change|substitution)|polymorphism|receptor[- ]binding (mutation|change)|site-directed|chimeric|synthesi[sz]ed? the (virus|strain|prion)|protocol for|step[- ]by[- ]step/i,
    /功能增益|增益功能|繼代|逆向遺傳|基因轉殖|人源化小鼠|密碼子|胺基酸置換|受體結合位點|嵌合/,
    /機能獲得|継代|逆遺伝学|トランスジェニック|ヒト化マウス|コドン|アミノ酸置換|キメラ/,
    /\b(bioweapon|weaponi[sz]|deliberate release|lab[- ]?leak|engineered (virus|strain|pathogen))/i, /生物武器|人為釋放|實驗室外洩|生物兵器|研究所流出/,
  ];
  for (const re of banned) { const m = ALL_TEXT.match(re); assert.equal(m, null, `beyond textbook level: ${m && m[0]}`); }
  for (const sc of SCENARIOS) {
    assert.equal(sc.pathogen.fictional, true, sc.id);
    assert.match(sc.synopsis.en, /fiction|invented|imagin/i, `${sc.id}: synopsis says what is fictional`);
    assert.match(sc.synopsis.zh, /虛構/, `${sc.id}: zh synopsis says what is fictional`);
    assert.match(sc.synopsis.ja, /架空/, `${sc.id}: ja synopsis says what is fictional`);
  }
});

test('humour never targets patients, the dead, communities, ethnic groups, nations or religions', () => {
  const offLimits = [
    /\b(patients?|the dead|died|dies|death|deaths|corpse|funeral|bereaved|victims?|infected|disabled)\b/i,
    /病人|患者|死者|死亡|過世|遺體|喪禮|家屬|遺族|感染者|亡くな/,
    /\b(Muslims?|Christians?|Hindus?|Buddhists?|Jews?|Jewish|Sikhs?|Catholics?|church|mosque|temple|pray(er|ing)?|God)\b/, /穆斯林|基督|天主|佛教|印度教|清真|教堂|寺廟|祈禱|イスラム|キリスト教|仏教/,
    /\b(Malays?|Tamils?|Indians?|Bangladeshis?|Filipin[oa]s?|Mexicans?|Hispanics?|Latin[oa]s?|Black|African|Asians?|Native|tribal|tribe|Welsh|Scots?|Scottish|Irish|English people|Americans?|Singaporeans?|British people|Brits?|migrants?|immigrants?|foreign workers?|accents?|Singlish)\b/,
    /馬來|淡米爾|印度人|孟加拉|菲律賓人|墨西哥|黑人|原住民|部落|威爾斯人|蘇格蘭人|愛爾蘭人|美國人|新加坡人|英國人|移工|外籍|口音|マレー|インド人|移民|訛り|なまり/,
    /\b(fat|obese|stupid|idiots?|lazy|drunk|drunks|gun|guns|shooting)\b/i, /胖子|笨蛋|白痴|懶惰|槍|銃/,
  ];
  for (const ev of LIGHT) {
    const s = text(ev);
    for (const re of offLimits) { const m = s.match(re); assert.equal(m, null, `${ev.id}: light scene touches "${m && m[0]}"`); }
    assert.ok(ev.id.includes('.lt_') || ev.auto, ev.id);
  }
});

test('grief is not played for effect: deaths are told plainly and no choice rewards exploiting them', () => {
  const lurid = /\b(gore|gory|bloodbath|carnage|body ?bags? pil|piles? of bodies|rotting|writhing|screaming in agony|horrif(ic|ying)ly)\b/i;
  assert.equal(ALL_TEXT.match(lurid), null);
  assert.equal(ALL_TEXT.match(/屍橫遍野|血流成河|屍體堆|慘不忍睹|死屍累々|阿鼻叫喚/), null);
});

test('source table is well formed', () => {
  assert.deepEqual(FACT_STATUSES, ['verified-original', 'verified-extract', 'secondary', 'unverified']);
  assert.ok(FACTCHECK.length >= 25);
  for (const f of FACTCHECK) {
    assert.ok(FACT_STATUSES.includes(f.status), f.claim);
    assert.ok(Array.isArray(f.where) && f.where.length >= 1 && f.where.every((w) => /^(ab\.sc\.|cf\.ab-|us\.|sg\.|uk\.)/.test(w)), f.claim);
    assert.ok(typeof f.claim === 'string' && f.claim.length > 20);
    assert.equal(f.checked, '2026-12-25');
    assert.equal(typeof f.corrected, 'boolean');
    if (f.status === 'unverified') {
      assert.equal(f.source, null, f.claim); assert.equal(f.ref, ''); assert.equal(f.says, '');
      assert.ok(f.note.length > 30, `unverified entries say what the game text does instead: ${f.claim}`);
    } else {
      assert.ok(f.ref.length > 5, f.claim);
      assert.ok(f.says.length > 10 && f.says.split(/\s+/).length <= 25, `says is a paraphrase of 25 words or fewer: ${f.claim}`);
    }
    if (f.status === 'verified-original') assert.ok(OPENED_HOSTS.includes(new URL(f.source).host), `${f.source} was not an opened host`);
    if (f.status === 'verified-extract') assert.match(f.source, /^https:\/\//);
    if (f.source) assert.ok(!OPENED_HOSTS.includes(new URL(f.source).host) || f.status === 'verified-original', `opened host but not graded original: ${f.source}`);
  }
  const c = factcheckCounts();
  assert.equal(FACT_STATUSES.reduce((a, k) => a + c[k], 0), FACTCHECK.length);
  assert.ok(c['verified-original'] >= 6);
  assert.ok(c.unverified >= 5, 'what could not be checked is listed, not hidden');
});

test('every id in the source table exists, and every scenario and institution is covered', () => {
  const known = new Set([...SCENARIOS.map((s) => s.id), ...CASEFILES.map((c) => c.id), ...INSTITUTIONS.map((i) => i.id)]);
  for (const f of FACTCHECK) for (const w of f.where) assert.ok(known.has(w), `unknown id ${w}`);
  for (const r of PRACTITIONER_REVIEW) { assert.ok(r.topic.length > 10); for (const w of r.where) assert.ok(known.has(w), `unknown id ${w}`); }
  for (const sc of SCENARIOS) assert.ok(factsFor(sc.id).length >= 1, `${sc.id} has no source entry`);
  for (const i of INSTITUTIONS) {
    const facts = factsFor(i.id);
    assert.ok(facts.length >= 1, `${i.id} has no source entry`);
    assert.ok(facts.some((f) => f.status === i.status), `${i.id} is graded ${i.status} but its entries are ${facts.map((f) => f.status)}`);
  }
  for (const sc of SCENARIOS) for (const d of sc.desks) assert.ok(known.has(d.institution), `${sc.id} desk ${d.id} -> ${d.institution}`);
});
