// THE INFORMATION INTEGRITY LAYER — systems, their hidden state, and the out-of-band channels that test them.
// Pure data plus pure functions (no DOM, no randomness, no clock). Design: docs/CYBER_BIBLE.md §5.
//
// Every system has TWO states:
//   truth     what is actually the case        'intact' | 'degraded' | 'compromised'        (never shown before the AAR)
//   assessed  what the commander believes      'unknown' | 'trusted' | 'degraded' | 'compromised'
// The player only ever sees `assessed`, and it only changes through verification, a CERT notice, or the player's own
// decision to assume. Descriptions are at situation-report level: what is down, what cannot be relied on.
import { T, SYSTEM_IDS } from './helpers.js';

export const TRUE_STATES = ['intact', 'degraded', 'compromised'];
export const ASSESSED_STATES = ['unknown', 'trusted', 'degraded', 'compromised'];

/**
 * weight:  how much the commander's picture depends on the system (drives the fog meter)
 * ttl:     days a "trusted" assessment stays valid before it ages back to "unknown"
 * carries: what the feed tells you when it works
 * paper:   the downtime fallback (null = none exists)
 * taiwan:  the generic Taiwan-mode counterpart (function, not product name)
 */
export const SYSTEMS = [
  { id: 'nndss', weight: 3, ttl: 3, name: T('法定傳染病通報系統', 'Notifiable-disease reporting system', '感染症届出システム'),
    carries: T('醫師通報的個案與通報時間。', 'Clinician-notified cases and when they were notified.', '医師が届け出た症例と届出時刻。'),
    paper: T('紙本通報單、傳真與電話通報，由衛生局彙整。', 'Paper notification forms, fax and telephone, collated by the health bureau.', '紙の届出票、ファクス、電話届出。保健当局が取りまとめる。'),
    taiwan: T('法定傳染病通報系統', 'National notifiable disease reporting system', '法定感染症届出システム') },
  { id: 'lis', weight: 3, ttl: 2, name: T('檢驗資訊系統', 'Laboratory information system', '検査情報システム'),
    carries: T('檢體收件、檢驗結果與核發時間。', 'Specimen receipt, results and issue times.', '検体の受領、検査結果、発行時刻。'),
    paper: T('儀器原始輸出、紙本工作單與檢體監管鏈簽收表。', 'Raw instrument output, paper worksheets and chain-of-custody forms.', '機器の生データ、紙の作業票、検体の管理連鎖（CoC）受領書。'),
    taiwan: T('實驗室資訊管理系統與合約實驗室通報', 'Laboratory information management and contract-laboratory reporting', '検査情報管理・契約検査機関報告') },
  { id: 'syndromic', weight: 2, ttl: 3, name: T('急診症候群監測', 'Emergency-department syndromic surveillance', '救急外来の症候群サーベイランス'),
    carries: T('急診就診主訴的即時統計。', 'Near-real-time counts of emergency chief complaints.', '救急受診の主訴の準リアルタイム集計。'),
    paper: T('急診檢傷紙本登記與每日電話回報。', 'Paper triage registers and a daily telephone return.', '紙のトリアージ台帳と、1日1回の電話報告。'),
    taiwan: T('即時疫情監視及預警系統', 'Real-time outbreak and disease surveillance', '即時流行監視・早期警戒システム') },
  { id: 'claims', weight: 2, ttl: 5, name: T('健保申報與就醫資料', 'Health-insurance claims and encounter data', '医療保険の請求・受診データ'),
    carries: T('誰在哪裡看了什麼病、開了什麼藥。慢，但很難造假。', 'Who was seen where for what, and what was prescribed. Slow, but hard to fake.', '誰がどこで何の診療を受け、何を処方されたか。遅いが、偽造は難しい。'),
    paper: T('院所自存的紙本處方與批價紀錄。', 'Prescriptions and billing records kept on paper by each facility.', '各医療機関が紙で保管する処方・会計記録。'),
    taiwan: T('健保醫療資訊雲端查詢與申報資料', 'NHI cloud query and claims data', '健保医療情報クラウド・請求データ') },
  { id: 'web', weight: 2, ttl: 1, name: T('官方網站', 'Official website', '公式ウェブサイト'),
    carries: T('以機關名義對外發布的公告。', 'What is published to the world in the authority\'s name.', '当局の名で外部に公表される告知。'),
    paper: T('記者會、傳真新聞稿、廣播與電視插播。', 'Press conference, faxed releases, radio and television inserts.', '記者会見、ファクスでの報道発表、ラジオ・テレビの臨時放送。'),
    taiwan: T('疾管署與衛福部全球資訊網', 'Taiwan CDC and ministry websites', '疾病管制署・衛生福利部ウェブサイト') },
  { id: 'social', weight: 1, ttl: 1, name: T('官方社群帳號', 'Official social accounts', '公式SNSアカウント'),
    carries: T('最快觸及民眾的官方聲音。', 'The official voice that reaches people fastest.', '住民に最も早く届く公式の声。'),
    paper: T('由各縣市與合作夥伴帳號代為轉發的共同聲明。', 'A joint statement carried by county and partner accounts.', '自治体や連携先のアカウントが代わりに流す共同声明。'),
    taiwan: T('疾管署官方社群與即時通訊帳號', 'Taiwan CDC social and messaging accounts', '疾病管制署の公式SNS・メッセージアカウント') },
  { id: 'alerting', weight: 2, ttl: 2, name: T('緊急警報與簡訊', 'Emergency alerts and SMS', '緊急警報・SMS'),
    carries: T('直接送到每一支手機的官方警訊。', 'Official warnings delivered straight to every handset.', 'すべての携帯端末に直接届く公式警報。'),
    paper: T('村里廣播、警廣、電視跑馬燈。', 'Village loudspeakers, police radio, television tickers.', '集落の拡声放送、警察ラジオ、テレビのテロップ。'),
    taiwan: T('災防告警細胞廣播與疫情簡訊', 'Public warning cell broadcast and epidemic SMS', '災害警報セルブロードキャスト・流行SMS') },
  { id: 'hotline', weight: 1, ttl: 1, name: T('防疫專線', 'Public health hotline', '感染症ホットライン'),
    carries: T('民眾在問什麼、怕什麼。', 'What people are asking and what frightens them.', '人々が何を尋ね、何を恐れているか。'),
    paper: T('縣市衛生局與民政系統的備援電話。', 'Fallback lines at county health bureaus and civil-affairs offices.', '自治体の保健局・民政部門の予備回線。'),
    taiwan: T('1922防疫達人專線', '1922 hotline', '1922防疫ホットライン') },
  { id: 'his', weight: 3, ttl: 2, name: T('醫院資訊系統', 'Hospital information systems', '病院情報システム'),
    carries: T('床位、醫囑、檢查、給藥。醫院本身的運作。', 'Beds, orders, imaging, medication: the hospital itself.', '病床、指示、検査、与薬。病院の運営そのもの。'),
    paper: T('紙本醫囑、手寫給藥單、白板床位表、跑單人員。', 'Paper orders, handwritten drug charts, a whiteboard bed state, runners.', '紙の指示書、手書きの与薬票、ホワイトボードの病床表、伝令係。'),
    taiwan: T('醫院資訊系統與電子病歷', 'Hospital information systems and electronic records', '病院情報システム・電子カルテ') },
  { id: 'ebs', weight: 1, ttl: 1, name: T('事件監測（媒體與網路輿情）', 'Event-based surveillance (media and online)', 'イベントベース・サーベイランス（報道・ネット）'),
    carries: T('公開來源的早期訊號。', 'Early signals from open sources.', '公開情報からの早期シグナル。'),
    paper: null,
    taiwan: T('疫情輿情監測', 'Epidemic rumour monitoring', '流行関連の世論モニタリング') },
  { id: 'intl', weight: 2, ttl: 3, name: T('國際通報管道', 'International notification channels', '国際通報チャネル'),
    carries: T('夥伴機構與IHR窗口的正式訊息。', 'Formal messages from partner agencies and IHR focal points.', '提携機関とIHR窓口からの正式な連絡。'),
    paper: T('以事先交換的電話號碼回撥確認。', 'Call-back on telephone numbers exchanged in advance.', '事前に交換した電話番号への折り返し確認。'),
    taiwan: T('IHR聯繫窗口與雙邊管道', 'IHR focal point and bilateral channels', 'IHR連絡窓口・二国間チャネル') },
  { id: 'human', weight: 3, ttl: 2, name: T('人的網絡', 'The human network', '人のネットワーク'),
    carries: T('區管中心、衛生局、定點醫師、感管師：互相認得聲音的人。', 'Regional centres, health bureaus, sentinel doctors, infection-control nurses: people who know each other\'s voices.', '区管制センター、保健局、定点医、感染管理看護師。互いの声を知っている人々。'),
    paper: null,
    taiwan: T('六區管制中心 × 二十二縣市衛生局電話樹', 'Six regional centres × twenty-two county health bureaus telephone tree', '6つの区管制センター×22県市保健局の電話連絡網') },
];
export const SYSTEM_BY_ID = Object.fromEntries(SYSTEMS.map((s) => [s.id, s]));

/** truth transitions: TRUTH_TABLE[event][from] → to (missing = unchanged). */
export const TRUTH_TABLE = Object.freeze({
  attack: { intact: 'compromised', degraded: 'compromised' },
  outage: { intact: 'degraded' },
  downtime: { compromised: 'degraded', intact: 'degraded' },   // taken offline deliberately: no longer lying, no longer serving
  contain: { compromised: 'degraded' },
  restore: { degraded: 'intact' },                             // a compromised system cannot be restored before it is contained
});

/** What a verification reports for a given truth when it reads correctly. */
const READS = { intact: 'trusted', degraded: 'degraded', compromised: 'compromised' };

/**
 * Out-of-band verification channels. hours/staff are the price; sens = P(finds a real problem or a real case),
 * spec = P(clears something sound), inconclusive = P(no answer this time). `systems` lists what the channel can test;
 * `claims` whether it can test a case claim. None of them crosses the network that is in doubt.
 */
export const CHANNELS = [
  { id: 'phone', hours: 3, staff: 2, sens: 0.8, spec: 0.9, inconclusive: 0.15, claims: true, systems: ['nndss', 'syndromic', 'hotline', 'human', 'his', 'ebs'],
    name: T('電話樹：區管中心→衛生局→院所', 'Telephone tree: regional centre → health bureau → facility', '電話連絡網：区管制センター→保健局→医療機関'),
    desc: T('打給認得聲音的人，請對方看著紙本唸給你聽。', 'Call someone whose voice you know and have them read it to you off paper.', '声を知っている相手に電話し、紙を見ながら読み上げてもらう。') },
  { id: 'sentinel', hours: 6, staff: 3, sens: 0.85, spec: 0.92, inconclusive: 0.1, claims: true, systems: ['syndromic', 'nndss', 'claims'],
    name: T('定點醫師點名', 'Sentinel clinician roll-call', '定点医への一斉確認'),
    desc: T('逐一詢問定點診所：這一週，你親眼看到了什麼？', 'Ask every sentinel clinic in turn: this week, what have you seen with your own eyes?', '定点診療所に順に尋ねる。今週、あなた自身の目で何を見たか。') },
  { id: 'lab', hours: 18, staff: 4, sens: 0.97, spec: 0.99, inconclusive: 0.03, claims: true, systems: ['lis'],
    name: T('監管鏈重驗', 'Chain-of-custody retest', '管理連鎖（CoC）付き再検査'),
    desc: T('重新採檢，專人護送，在第二個實驗室以紙本簽收重驗。', 'Fresh specimens, carried by hand, retested at a second laboratory against paper signatures.', '検体を採り直し、人の手で運び、第二の検査室で紙の署名を付けて再検査する。') },
  { id: 'field', hours: 12, staff: 5, sens: 0.92, spec: 0.97, inconclusive: 0.06, claims: true, systems: ['his', 'nndss', 'human'],
    name: T('實地查證', 'Field verification on foot', '現地での足による確認'),
    desc: T('派人到那個地址，敲門，看病人，看病歷。', 'Send someone to the address to knock, see the patient and read the chart.', 'その住所へ人を送り、戸を叩き、患者を診て、カルテを読む。') },
  { id: 'records', hours: 8, staff: 3, sens: 0.9, spec: 0.95, inconclusive: 0.08, claims: false, systems: ['nndss', 'lis', 'claims', 'his', 'web', 'alerting'],
    name: T('紙本與稽核紀錄比對', 'Paper and audit-record reconciliation', '紙記録・監査記録との突合'),
    desc: T('把系統裡的數字，跟不在系統裡的紀錄對一遍。', 'Reconcile what the system says against records that do not live in the system.', 'システム上の数字を、システムの外にある記録と突き合わせる。') },
  { id: 'callback', hours: 1, staff: 1, sens: 0.95, spec: 0.98, inconclusive: 0.05, claims: false, systems: ['intl', 'social', 'web', 'alerting', 'human', 'ebs'],
    name: T('回撥確認', 'Call-back authentication', '折り返し確認'),
    desc: T('掛掉，用事先留存的號碼打回去。', 'Hang up, and ring back on the number you already had.', '一度切り、以前から控えてある番号にかけ直す。') },
  { id: 'ally', hours: 36, staff: 2, sens: 0.95, spec: 0.98, inconclusive: 0.1, claims: true, systems: ['lis', 'intl'],
    name: T('盟友獨立確認', 'Independent confirmation by an ally', '友好機関による独立確認'),
    desc: T('請境外夥伴實驗室或機構，用他們自己的系統再看一次。', 'Ask a partner laboratory or agency abroad to look again, on systems of their own.', '海外の提携検査室・機関に、彼ら自身のシステムでもう一度見てもらう。') },
];
export const CHANNEL_BY_ID = Object.fromEntries(CHANNELS.map((c) => [c.id, c]));

/** Model constants. */
export const INTEGRITY_RULES = {
  fogPerUnknown: 1,        // × system weight
  fogPerBlindSpot: 3,      // assessed trusted while truly compromised: the dangerous kind of wrong
  fogPerFalseAlarm: 1,     // assessed compromised while truly intact: costs capacity, not safety
  assumePenalty: 4,        // credibility lost per blind spot that was "assumed" rather than verified, at the reveal
  fatigueInconclusive: 0.2, // added P(inconclusive) when verification capacity (staff meter) is exhausted
};

// ---- pure functions ---------------------------------------------------------------------------------------------

/** FNV-1a (32-bit) with a final avalanche; the same hash the mystery pack uses, so seeds behave alike. */
export function hashSeed(seed) {
  const s = String(seed ?? '0');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return h >>> 0;
}
/** Deterministic uniform in [0,1) from a seed and any number of salts. */
export const uniform = (seed, ...salt) => hashSeed(`${seed}|${salt.join('|')}`) / 4294967296;

/** Hidden truth of one system on a given day, from a variant's `integrity` table. */
export function truthOn(variant, sysId, day) {
  const e = variant?.integrity?.[sysId];
  return e && day >= e[1] ? e[0] : 'intact';
}

/** Fresh integrity map for a variant on day 0. Everything is assessed 'unknown': the player starts by not knowing. */
export function initialIntegrity(variant, day = 0) {
  return Object.fromEntries(SYSTEM_IDS.map((id) => [id, { truth: truthOn(variant, id, day), assessed: 'unknown', assessedDay: -1, assumed: false, offline: false }]));
}

/** Advance hidden truths to `day` (scheduled compromises come due). Deliberate downtime and containment are kept. */
export function advanceIntegrity(integrity, variant, day) {
  const out = {};
  for (const id of SYSTEM_IDS) {
    const cur = integrity[id] ?? { truth: 'intact', assessed: 'unknown', assessedDay: -1, assumed: false, offline: false };
    const sched = truthOn(variant, id, day);
    const worse = TRUE_STATES.indexOf(sched) > TRUE_STATES.indexOf(cur.truth);
    out[id] = { ...cur, truth: worse && !cur.offline && !cur.contained ? sched : cur.truth };
  }
  return out;
}

/**
 * One transition of one system. Pure: returns a new entry.
 * ev: { event, day, reading?, channel? }
 *   attack | outage | downtime | contain | restore   change the TRUTH (TRUTH_TABLE)
 *   verify   sets `assessed` from ev.reading ('trusted' | 'degraded' | 'compromised'; see verifySystem) or leaves it if inconclusive
 *   alarm    a CERT notice: assessed becomes 'compromised' whatever the truth (it may be a false alarm)
 *   assume   the commander chooses to treat the system as trusted without testing it
 *   age      a 'trusted' assessment older than the system's ttl decays to 'unknown'
 */
export function integrityTransition(entry, ev, sysId) {
  const e = { truth: 'intact', assessed: 'unknown', assessedDay: -1, assumed: false, offline: false, ...entry };
  const day = ev.day ?? 0;
  switch (ev.event) {
    case 'attack': case 'outage': case 'restore': {
      const to = TRUTH_TABLE[ev.event][e.truth];
      if (!to) return e;
      return { ...e, truth: to, ...(ev.event === 'restore' ? { offline: false, contained: false } : {}) };
    }
    case 'downtime': {
      const to = TRUTH_TABLE.downtime[e.truth] ?? e.truth;
      return { ...e, truth: to, offline: true, assessed: 'degraded', assessedDay: day, assumed: false };
    }
    case 'contain': {
      const to = TRUTH_TABLE.contain[e.truth] ?? e.truth;
      return { ...e, truth: to, contained: true, assessed: to === 'intact' ? e.assessed : 'degraded', assessedDay: day, assumed: false };
    }
    case 'verify':
      if (!ASSESSED_STATES.includes(ev.reading) || ev.reading === 'unknown') return e;
      return { ...e, assessed: ev.reading, assessedDay: day, assumed: false };
    case 'alarm': return { ...e, assessed: 'compromised', assessedDay: day, assumed: false };
    case 'assume': return { ...e, assessed: 'trusted', assessedDay: day, assumed: true };
    case 'age': {
      const ttl = SYSTEM_BY_ID[sysId]?.ttl ?? 2;
      return e.assessed === 'trusted' && day - e.assessedDay > ttl ? { ...e, assessed: 'unknown', assumed: false } : e;
    }
    default: return e;
  }
}

/**
 * Outcome of testing a SYSTEM through a channel. Deterministic in (seed, sysId, channelId, day).
 * Returns { reading: 'trusted'|'degraded'|'compromised'|null, result: 'clean'|'problem'|'inconclusive', correct, hours, staff }.
 * A channel that cannot test the system returns inconclusive at full cost: the player chose the wrong tool.
 */
export function verifySystem({ truth, sysId, channelId, seed, day = 0, staffLeft = 100 }) {
  const c = CHANNEL_BY_ID[channelId];
  if (!c) return { reading: null, result: 'inconclusive', correct: false, hours: 0, staff: 0 };
  const cost = { hours: c.hours, staff: c.staff };
  if (!c.systems.includes(sysId)) return { reading: null, result: 'inconclusive', correct: false, ...cost };
  const pInc = Math.min(0.9, c.inconclusive + (staffLeft <= 0 ? INTEGRITY_RULES.fatigueInconclusive : 0));
  if (uniform(seed, 'vs-inc', sysId, channelId, day) < pInc) return { reading: null, result: 'inconclusive', correct: false, ...cost };
  const u = uniform(seed, 'vs', sysId, channelId, day);
  const bad = truth !== 'intact';
  const right = bad ? u < c.sens : u < c.spec;
  const reading = right ? READS[truth] : (bad ? 'trusted' : 'degraded');
  return { reading, result: reading === 'trusted' ? 'clean' : 'problem', correct: right, ...cost };
}

/**
 * Outcome of testing a CLAIM ("this case is real") through a channel. `real` is the hidden truth of the claim.
 * Returns { result: 'confirmed'|'refuted'|'inconclusive', correct, hours, staff }.
 */
export function verifyClaim({ real, channelId, seed, salt = '', staffLeft = 100 }) {
  const c = CHANNEL_BY_ID[channelId];
  if (!c) return { result: 'inconclusive', correct: false, hours: 0, staff: 0 };
  const cost = { hours: c.hours, staff: c.staff };
  if (!c.claims) return { result: 'inconclusive', correct: false, ...cost };
  const pInc = Math.min(0.9, c.inconclusive + (staffLeft <= 0 ? INTEGRITY_RULES.fatigueInconclusive : 0));
  if (uniform(seed, 'vc-inc', channelId, salt) < pInc) return { result: 'inconclusive', correct: false, ...cost };
  const u = uniform(seed, 'vc', channelId, salt);
  const right = real ? u < c.sens : u < c.spec;
  const saysReal = right ? !!real : !real;
  return { result: saysReal ? 'confirmed' : 'refuted', correct: right, ...cost };
}

/** Fog (0..100) and the lists behind it. blindSpots = believed sound, actually compromised. */
export function integrityFog(integrity) {
  let fog = 0; let max = 0;
  const unknown = []; const blindSpots = []; const falseAlarms = [];
  for (const s of SYSTEMS) {
    const e = integrity?.[s.id]; if (!e) continue;
    max += s.weight * INTEGRITY_RULES.fogPerBlindSpot;
    if (e.assessed === 'unknown') { unknown.push(s.id); fog += s.weight * INTEGRITY_RULES.fogPerUnknown; }
    else if (e.assessed === 'trusted' && e.truth === 'compromised') { blindSpots.push(s.id); fog += s.weight * INTEGRITY_RULES.fogPerBlindSpot; }
    else if (e.assessed === 'compromised' && e.truth === 'intact') { falseAlarms.push(s.id); fog += s.weight * INTEGRITY_RULES.fogPerFalseAlarm; }
  }
  return { fog: max ? Math.round((100 * fog) / max) : 0, unknown, blindSpots, falseAlarms };
}

/** What the HUD may show: assessed states only. The truth never leaves logic before the AAR. */
export function integrityView(integrity, day = 0) {
  return SYSTEMS.map((s) => {
    const e = integrity?.[s.id] ?? {};
    return { id: s.id, assessed: e.assessed ?? 'unknown', age: e.assessedDay >= 0 ? day - e.assessedDay : null, assumed: !!e.assumed, offline: !!e.offline };
  });
}

/**
 * How far a number arriving on a feed may be believed, as the HUD should render it (0 = ignore, 1 = take at face value).
 * It depends ONLY on the assessment, never on the truth: an unverified feed is shown as uncertain even when it is sound.
 */
export function feedWeight(entry) {
  switch (entry?.assessed) {
    case 'trusted': return entry.assumed ? 0.7 : 1;
    case 'degraded': return 0.4;
    case 'compromised': return 0;
    default: return 0.5;
  }
}
