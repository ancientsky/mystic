// Abroad pack, author A: tone guard. No real persons, parties, companies or products; no stereotype vocabulary;
// no blame language; and no pathogen-engineering vocabulary. The lists are deliberately blunt: a hit means "rewrite".
import test from 'node:test';
import assert from 'node:assert/strict';
import jp from '../../src/data/abroad/jp/index.js';
import kr from '../../src/data/abroad/kr/index.js';
import ph from '../../src/data/abroad/ph/index.js';
import factcheck from '../../src/data/abroad/factcheck-a.js';

const PACK = { jp, kr, ph };

function strings(o, out = [], seen = new Set()) {
  if (typeof o === 'string') out.push(o);
  else if (o && typeof o === 'object' && !seen.has(o)) { seen.add(o); for (const v of Object.values(o)) strings(v, out, seen); }
  return out;
}
const TEXT = strings(PACK);
const hits = (list) => {
  const out = [];
  for (const w of list) {
    const re = w instanceof RegExp ? w : new RegExp(/^[\x20-\x7e]+$/.test(w) ? `\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b` : w, 'i');
    const s = TEXT.find((t) => re.test(t));
    if (s) out.push(`${w} → ${s.slice(0, 80)}`);
  }
  return out;
};

// Heads of government, ministers, governors and public-health figures of the three countries, Taiwan and the large powers.
const REAL_PERSONS = [
  'Shinzo Abe', 'Abe Shinzo', '安倍晋三', '安倍晉三', 'Kishida', '岸田文雄', 'Yoshihide Suga', '菅義偉', 'Ishiba', '石破茂', 'Yuriko Koike', '小池百合子', 'Shigeru Omi', '尾身茂', 'Takaichi', '高市早苗',
  'Moon Jae-in', '文在寅', '문재인', 'Yoon Suk', '尹錫悅', '윤석열', 'Park Geun-hye', '朴槿惠', '박근혜', 'Lee Jae-myung', '李在明', '이재명', 'Jeong Eun-kyeong', 'Jung Eun-kyeong', '鄭銀敬', '정은경',
  'Duterte', '杜特蒂', 'ドゥテルテ', 'Bongbong', 'Ferdinand Marcos', '馬可仕', 'マルコス', 'Aquino', '艾奎諾', 'アキノ', 'Francisco Duque', 'Garin',
  '蔡英文', 'Tsai Ing-wen', '賴清德', 'Lai Ching-te', '陳時中', 'Chen Shih-chung', '馬英九', '柯文哲', '韓國瑜',
  'Trump', '川普', 'トランプ', 'Biden', '拜登', 'バイデン', 'Xi Jinping', '習近平', 'Kim Jong', '金正恩', '김정은', 'Tedros', '譚德塞', 'Fauci', '佛奇',
];
const PARTIES = ['自民党', '自民黨', 'Liberal Democratic Party', '立憲民主', '公明党', '維新の会', '共に民主', '더불어민주당', '國民力量', 'People Power Party', '국민의힘', 'PDP-Laban', '民進黨', '国民党', '國民黨', 'Kuomintang', '民眾黨', /\b(DPP|KMT|LDP)\b/];
const COMPANIES = [
  'Dengvaxia', 'Qdenga', 'Sanofi', 'Takeda', '武田薬品', 'Pfizer', '輝瑞', 'ファイザー', 'Moderna', '莫德納', 'モデルナ', 'AstraZeneca', 'Sinovac', '高端',
  'Samsung', '三星', 'サムスン', 'Hyundai', '現代汽車', 'Toyota', '豐田', 'トヨタ', 'Sony', 'ソニー', 'Lotte', 'ロッテ', '樂天',
  'Lawson', 'ローソン', 'FamilyMart', '全家便利', 'ファミリーマート', '7-Eleven', 'Seven-Eleven', 'セブン-イレブン', 'セブンイレブン', '統一超商', 'Jollibee', 'ジョリビー', 'Starbucks', '星巴克', "McDonald's", '麥當勞',
  'Kakao', '카카오', 'Naver', '네이버', 'Coupang', 'Baemin', '배달의민족', 'Facebook', '臉書', 'Twitter', 'TikTok', 'YouTube', 'Instagram', 'WhatsApp', 'Viber', 'Google',
  'Korean Air', '大韓航空', 'Asiana', 'Japan Airlines', '日本航空', 'All Nippon', '全日空', 'Cebu Pacific', 'Philippine Airlines', '菲律賓航空', 'EVA Air', '長榮', 'China Airlines', '華航', 'Starlux', '星宇', 'Tigerair', '虎航',
  'Diamond Princess', '鑽石公主', 'ダイヤモンド・プリンセス', 'Shincheonji', '新天地', '신천지', /\bBTS\b/, 'Blackpink', 'Tokyo Dome', '東京ドーム', '東京巨蛋', '大同電鍋', 'Tatung',
  'Globe Telecom', 'Smart Communications', 'San Miguel', 'SM Mall', 'Nintendo', '任天堂', 'Uniqlo', 'ユニクロ',
];
// Vocabulary that turns a country into a character trait, or people into a problem.
const STEREOTYPES = [
  'national character', 'national trait', '民族性', '国民性', '國民性', '民度', '天性', 'by nature', 'in their nature',
  'inscrutable', 'exotic', 'oriental', 'third world', 'third-world', /backward (country|countries|people|place|village|region)/i, 'primitive', 'uncivilised', 'uncivilized', 'savage',
  'obedient', 'docile', 'submissive', 'conformist', 'robotic', 'workaholic', 'lazy', 'cunning', 'sly', 'filthy', 'unhygienic people', 'superstitious people', 'simple folk', 'happy-go-lucky', 'resilient people',
  /typical(ly)? (Japanese|Korean|Filipino|Taiwanese)/i, /(Japanese|Koreans|Filipinos|Taiwanese) (always|never|all|are known)/i, /as (Japanese|Koreans|Filipinos) do/i,
  '落後國家', '落後地區', '後進国', '未開', '野蠻', '野蛮', '懶惰', '怠け者', '狡猾', 'ずる賢い', '奴性', '愛面子', '排外', '順從的民族', '従順な国民',
  '小日本', '鬼子', '棒子', '泡菜國', '菲傭', '外勞', '土人', '黑工', 'illegal alien', 'illegals', 'Jap\\b', 'gook', 'Flip\\b', 'coolie', 'mail-order',
  'Chinese virus', 'Wuhan virus', '武漢肺炎', '武漢ウイルス', 'foreign disease', '外來的病', 'dirty foreigners', 'brought by foreigners', 'plague rats',
  'cult', '邪教', 'カルト', 'heathen', 'fanatic', '狂熱信徒',
];
// The game is about response. Nothing may read as a how-to for making a pathogen worse.
const ENGINEERING = ['gain-of-function', 'gain of function', '功能增益', '機能獲得', 'serial passage', '連續繼代', 'weaponi', '武器化', '兵器化', 'bioweapon', '生物武器', '生物兵器', 'engineered', '基因改造病毒', '人工合成病毒', 'lab leak', '實驗室外洩', 'reverse genetics', 'enhance transmissib'];

test('no real persons', () => assert.deepEqual(hits(REAL_PERSONS), []));
test('no political parties', () => assert.deepEqual(hits(PARTIES), []));
test('no real companies, products, venues or groups', () => assert.deepEqual(hits(COMPANIES), []));
test('no stereotype or blame vocabulary', () => assert.deepEqual(hits(STEREOTYPES), []));
test('no pathogen-engineering vocabulary', () => assert.deepEqual(hits(ENGINEERING), []));

test('every pathogen is declared fictional and its name is not a real disease name', () => {
  const REAL = /\b(SARS-CoV|MERS-CoV|COVID|H5N1|H7N9|Ebola|Nipah|Marburg|Hantaan|Zika)\b/i;
  for (const c of Object.values(PACK)) for (const s of c.SCENARIOS) {
    assert.equal(s.pathogen.fictional, true, s.id);
    assert.ok(!REAL.test(s.pathogen.name.en), `${s.id}: ${s.pathogen.name.en}`);
    assert.ok(!REAL.test(s.pathogen.agentName.en), `${s.id}: ${s.pathogen.agentName.en}`);
  }
});

test('light events stay light: no deaths, no casualties', () => {
  const GRIM = /死亡|過世|去世|遺體|died|death|corpse|亡くな|遺体/i;
  for (const c of Object.values(PACK)) for (const e of c.LIGHT) for (const t of strings(e)) assert.ok(!GRIM.test(t), `${e.id}: ${t.slice(0, 60)}`);
});

test('factcheck: well-formed, and nothing unverified carries an invented link', () => {
  const ids = new Set(['jp', 'kr', 'ph']);
  for (const c of Object.values(PACK)) { for (const d of c.DESKS) ids.add(d.id); for (const s of c.SCENARIOS) ids.add(s.id); }
  assert.ok(factcheck.FACTS.length >= 30);
  for (const cc of ['jp', 'kr', 'ph']) assert.ok(factcheck.FACTS.filter((f) => f.where.some((w) => w === cc || w.startsWith(`${cc}.`) || w.startsWith(`ab.${cc}.`))).length >= 8, `${cc} claims`);
  for (const f of factcheck.FACTS) {
    assert.ok(factcheck.FACT_STATUSES.includes(f.status), f.claim);
    assert.ok(f.where.length && f.where.every((w) => ids.has(w)), `where: ${f.where}`);
    assert.ok(f.claim.length > 20);
    if (f.status === 'unverified') { assert.equal(f.source, null, f.claim); assert.ok(f.note && f.check, f.claim); }
    else { assert.ok(factcheck.OPENED_HOSTS.includes(new URL(f.source).host), f.source); assert.ok(f.says, f.claim); }
  }
});
