// CYBER_TEXT: every campaign string as flat i18n tables, one per locale, ready to merge into src/i18n/locales/*.
//   CYBER_TEXT['zh-TW' | 'en' | 'ja'][key] = string
// Key shapes:
//   cyber.title | .subtitle | .logline | .disclaimer
//   cyber.ev.<eventId>.title | .body | .c.<choiceId>.label | .c.<choiceId>.hint     (the keys toSimEventDef emits)
//   cyber.lv.<id>.name | .desc                         levers (the keys toSimActionDef emits; id without "lv.")
//   cyber.dir.name | .desc                             director actions (never shown; present so no key is missing)
//   cyber.cat.<leverCategory>                          verify | operate | platform | speak | heavy
//   cyber.inc.<id>.name | .sitrep | .dilemma           incidents (id without "inc."); cyber.inc.outcome.<resolved|unresolved>
//   cyber.beat.<beatId>.n<i>                           narration lines, in order (beatId without "beat.")
//   cyber.act.<actId>.name | .premise
//   cyber.rev.<id>.name                                reversals
//   cyber.end.<endingId>.title | .text                 (endingId without "e.")
//   cyber.sting.<id>                                   (id without "sting.")
//   cyber.axis.<axis>.name | .question      cyber.opt.<axis>.<option>.name | .tell
//   cyber.evi.<id>.title | .text | .debunk             evidence (id without "ev.")
//   cyber.prov.<hand|voice|system|open>     cyber.proof.<0-4>     cyber.grade.rel.<A-E>     cyber.grade.cred.<1-5>
//   cyber.sys.<id>.name | .carries | .paper | .taiwan  systems of the Integrity Board
//   cyber.chan.<id>.name | .desc                       out-of-band verification channels
//   cyber.cast.<id>.name | .role | .bio | .line        cyber.fate.<castId>.<fateId>        cyber.npc.<id>.role
//   cyber.var.<id>.name | .logline | .reveal<i> | .fp.<curve|linelist|cyber|platform>      (epilogue only)
//   cyber.des.<id>.name                                threat-actor designations (fictional)
//   cyber.phantom.name | .claim                        the rumoured disease
//   cyber.skip.<chapterId>                             note shown when an optional chapter is delegated
//   cyber.meter.<id>                                   campaign meters
//   cyber.stance.<confirm|deny|verifying|silent>       cyber.worth.<decisive|helped|theatre|backfired>
// Chapter text is not included: Case Files carry their own trilingual text and are rendered by the Case File player.
import { T } from './helpers.js';
import { TRUTH_VARIANTS, DESIGNATIONS, PHANTOM } from './variants.js';
import { CAST, MINOR_NPCS } from './cast.js';
import { HYPOTHESIS_AXES, BOARD_RULES } from './board.js';
import { EVIDENCE } from './evidence.js';
import { ENDINGS, STINGS } from './endings.js';
import { ACTS, BEATS, REVERSALS } from './beats.js';
import { INCIDENTS } from './incidents.js';
import { LEVERS } from './levers.js';
import { SYSTEMS, CHANNELS } from './integrity.js';
import { CHAPTER_PLAN, RUNNER_EVENTS } from './runner.js';

export const LOCALES = { 'zh-TW': 'zh', en: 'en', ja: 'ja' };

const HEAD = {
  title: T('幽靈疫情', 'PHANTOM OUTBREAK', '幻影のアウトブレイク'),
  subtitle: T('一場沒有病人的疫情，和一場沒有人看見的疫情', 'An outbreak with no patients, and one that nobody can see', '患者のいない流行と、誰にも見えない流行'),
  logline: T('凌晨四點十二分，一則沒有人發布的警報出現在兩個真的網站上。接下來的二十一天，你不知道哪一個系統說的是真話。',
    'At 04:12 an alert that nobody issued appears on two genuine websites. For the next twenty-one days you do not know which system is telling the truth.',
    '午前4時12分、誰も出していない警報が、二つの本物のサイトに現れる。それからの21日間、どのシステムが真実を語っているのか、あなたには分からない。'),
  disclaimer: T('本戰役為虛構的演習情境。人物、事件、疾病與威脅行為者代號均非真實；本戰役不描述任何攻擊方法。',
    'This campaign is a fictional exercise scenario. Its people, events, disease and threat-actor designations are invented. It describes no method of attack.',
    '本キャンペーンは架空の演習シナリオである。人物、出来事、疾患、脅威アクターの呼称は実在しない。攻撃の方法は一切描かない。'),
  'dir.name': T('（系統同步）', '(system sync)', '（システム同期）'),
  'dir.desc': T('戰役內部用，不顯示。', 'Internal to the campaign; never shown.', 'キャンペーン内部用。表示しない。'),
  'dir.slot.title': T('晨間情勢報告', 'Morning situation report', '朝の状況報告'),
  'dir.slot.body': T('通報系統裡的數字還在增加。到今天早上為止，由人親自確認過的病例數，寫在另一欄。兩欄還沒有對上。',
    'The figures in the reporting system are still rising. The number of cases confirmed by a person, in person, is written in another column. As of this morning the two columns do not agree.',
    '届出システムの数字は増え続けている。人が自分の目で確認した症例数は、別の欄に書いてある。今朝の時点で、二つの欄は一致していない。'),
  'inc.outcome.resolved': T('在時限內穩住了。', 'Held within the time allowed.', '制限時間内に持ちこたえた。'),
  'inc.outcome.unresolved': T('時間到了。沒有人做決定，事情自己做了決定。', 'Time ran out. Nobody decided, so events decided.', '時間切れ。誰も決めなかったので、事態が自ら決めた。'),
};
const METER_NAMES = {
  cred: T('公信力', 'Credibility', '信頼性'), trust: T('民眾信任', 'Public trust', '住民の信頼'), panic: T('恐慌壓力', 'Panic pressure', 'パニック圧力'),
  harm: T('實際傷害', 'Real harm', '実害'), fog: T('資訊迷霧', 'Information fog', '情報の霧'), staff: T('查證人力', 'Verification capacity', '確認要員'),
  hours: T('已用時數', 'Hours spent', '費やした時間'), proof: T('獨立證明', 'Independent proofs', '独立した証明'), funds: T('經費', 'Funds', '資金'),
  pc: T('政治資本', 'Political capital', '政治資本'), morale: T('團隊士氣', 'Team morale', 'チームの士気'),
};
const CAT_NAMES = {
  verify: T('查證', 'Verify', '確認する'), operate: T('維持運作', 'Keep it running', '運用を保つ'), platform: T('平台與法規', 'Platforms and law', 'プラットフォームと法'),
  speak: T('對外說明', 'Speak', '発信する'), heavy: T('重大處置', 'Heavy measures', '重い措置'),
};
const STANCE_NAMES = {
  confirm: T('我們確認', 'We confirm', '確認する'), deny: T('這是假的', 'This is false', 'これは誤りである'),
  verifying: T('我們正在查證', 'We are verifying', '確認中である'), silent: T('不發言', 'No statement', '発言しない'),
};
const WORTH_NAMES = {
  decisive: T('關鍵', 'Decisive', '決定的'), helped: T('有幫助', 'Helped', '役に立った'), theatre: T('做了，沒有用', 'Done, to no effect', '実施したが効果なし'), backfired: T('適得其反', 'Backfired', '裏目に出た'),
};

const strip = (id, prefix) => (id.startsWith(prefix) ? id.slice(prefix.length) : id);
const isT = (t) => t && typeof t === 'object' && typeof t.zh === 'string';

/** Every campaign string as [key, T] pairs. */
export function cyberEntries() {
  const out = [];
  const put = (key, t) => { if (isT(t)) out.push([`cyber.${key}`, t]); };
  for (const [k, t] of Object.entries(HEAD)) put(k, t);
  for (const ev of RUNNER_EVENTS) {
    put(`ev.${ev.id}.title`, ev.title); put(`ev.${ev.id}.body`, ev.body);
    for (const c of ev.choices) { put(`ev.${ev.id}.c.${c.id}.label`, c.label); put(`ev.${ev.id}.c.${c.id}.hint`, c.hint); }
  }
  for (const l of LEVERS) { put(`${l.id}.name`, l.name); put(`${l.id}.desc`, l.desc); }
  for (const [k, t] of Object.entries(CAT_NAMES)) put(`cat.${k}`, t);
  for (const i of INCIDENTS) { const id = strip(i.id, 'inc.'); put(`inc.${id}.name`, i.name); put(`inc.${id}.sitrep`, i.sitrep); put(`inc.${id}.dilemma`, i.dilemma); }
  for (const b of BEATS) b.narration.forEach((t, i) => put(`beat.${strip(b.id, 'beat.')}.n${i}`, t));
  for (const a of ACTS) { put(`act.${a.id}.name`, a.name); put(`act.${a.id}.premise`, a.premise); }
  for (const r of REVERSALS) put(`rev.${r.id}.name`, r.name);
  for (const e of ENDINGS) { put(`end.${strip(e.id, 'e.')}.title`, e.title); put(`end.${strip(e.id, 'e.')}.text`, e.text); }
  for (const s of STINGS) put(`sting.${strip(s.id, 'sting.')}`, s.text);
  for (const a of HYPOTHESIS_AXES) {
    put(`axis.${a.id}.name`, a.name); put(`axis.${a.id}.question`, a.question);
    for (const o of a.options) { put(`opt.${a.id}.${o.id}.name`, o.name); put(`opt.${a.id}.${o.id}.tell`, o.tell); }
  }
  for (const e of EVIDENCE) { const id = strip(e.id, 'ev.'); put(`evi.${id}.title`, e.title); put(`evi.${id}.text`, e.text); put(`evi.${id}.debunk`, e.debunk); }
  for (const [k, t] of Object.entries(BOARD_RULES.provenance ?? {})) put(`prov.${k}`, t);
  (BOARD_RULES.proofLevels ?? []).forEach((t, i) => put(`proof.${i}`, t));
  for (const [k, t] of Object.entries(BOARD_RULES.reliability ?? {})) put(`grade.rel.${k}`, t);
  for (const [k, t] of Object.entries(BOARD_RULES.credibility ?? {})) put(`grade.cred.${k}`, t);
  for (const s of SYSTEMS) { put(`sys.${s.id}.name`, s.name); put(`sys.${s.id}.carries`, s.carries); put(`sys.${s.id}.paper`, s.paper); put(`sys.${s.id}.taiwan`, s.taiwan); }
  for (const c of CHANNELS) { put(`chan.${c.id}.name`, c.name); put(`chan.${c.id}.desc`, c.desc); }
  for (const p of CAST) {
    put(`cast.${p.id}.name`, p.name); put(`cast.${p.id}.role`, p.role); put(`cast.${p.id}.bio`, p.bio); put(`cast.${p.id}.line`, p.line);
    for (const f of p.fates ?? []) put(`fate.${p.id}.${f.id}`, f.text);
  }
  for (const n of MINOR_NPCS) put(`npc.${n.id}.role`, n.role);
  for (const v of TRUTH_VARIANTS) {
    put(`var.${v.id}.name`, v.name); put(`var.${v.id}.logline`, v.logline);
    v.reveal.forEach((t, i) => put(`var.${v.id}.reveal${i}`, t));
    for (const [k, t] of Object.entries(v.fingerprint)) put(`var.${v.id}.fp.${k}`, t);
  }
  for (const [k, d] of Object.entries(DESIGNATIONS)) put(`des.${k}.name`, d.name);
  put('phantom.name', PHANTOM.name); put('phantom.claim', PHANTOM.claim);
  for (const c of CHAPTER_PLAN) if (c.skipNote) put(`skip.${c.id}`, c.skipNote);
  for (const [k, t] of Object.entries(METER_NAMES)) put(`meter.${k}`, t);
  for (const [k, t] of Object.entries(STANCE_NAMES)) put(`stance.${k}`, t);
  for (const [k, t] of Object.entries(WORTH_NAMES)) put(`worth.${k}`, t);
  return out;
}

function build() {
  const tables = Object.fromEntries(Object.keys(LOCALES).map((l) => [l, {}]));
  for (const [key, t] of cyberEntries()) for (const [locale, lang] of Object.entries(LOCALES)) tables[locale][key] = t[lang];
  return tables;
}

export const CYBER_TEXT = build();
