// MYSTERY_TEXT: every campaign string as flat i18n tables, one per locale, ready to merge into src/i18n/locales/*.
//   MYSTERY_TEXT['zh-TW' | 'en' | 'ja'][key] = string
// Key shapes:
//   mystery.title | .subtitle | .logline
//   mystery.ev.<eventId>.title | .body | .c.<choiceId>.label | .c.<choiceId>.hint     (the keys toSimEventDef emits)
//   mystery.beat.<beatId>.n<i>                       narration lines, in order (beatId without the "beat." prefix)
//   mystery.act.<actId>.name | .premise
//   mystery.end.<endingId>.title | .text             (endingId without the "e." prefix)
//   mystery.sting.<pkg | universal>
//   mystery.axis.<axis>.name      mystery.opt.<axis>.<option>.name | .tell
//   mystery.ta.<id>.name | .desc                     targeted actions (id without "ta.")
//   mystery.evi.<id>.title | .text | .debunk         evidence (id without "ev.")
//   mystery.cast.<id>.name | .role | .bio | .line    mystery.fate.<castId>.<fateId>
//   mystery.pkg.<id>.name | .logline | .reveal<i> | .fp.<curve|space|people|lab>      (epilogue only)
//   mystery.proof.<0-4>    mystery.grade.rel.<A-E>    mystery.grade.cred.<1-5>
//   mystery.rev.<id>.name                            reversals
//   mystery.skip.<chapterId>                         note shown when an optional chapter is delegated
//   mystery.meter.<id>                               campaign meters
// Chapter text is not included: Case Files carry their own trilingual text and are rendered by the Case File player.
import { T } from './helpers.js';
import { TRUTH_PACKAGES } from './packages.js';
import { CAST } from './cast.js';
import { HYPOTHESIS_AXES, BOARD_RULES, TARGETED_ACTIONS } from './board.js';
import { EVIDENCE } from './evidence.js';
import { ENDINGS, STINGS } from './endings.js';
import { ACTS, BEATS, REVERSALS } from './beats.js';
import { EVENTS_EARLY } from './events-early.js';
import { EVENTS_LATE } from './events-late.js';
import { EVENTS_FILL } from './events-fill.js';
import { CHAPTER_PLAN } from './runner.js';

export const LOCALES = { 'zh-TW': 'zh', en: 'en', ja: 'ja' };

const HEAD = {
  title: T('未明', 'UNKNOWN', '未明'),
  subtitle: T('病原未明，天色未明', 'The Hour Before Light', '病原、いまだ明らかならず'),
  logline: T('七個病人。四個問題。八種可能的真相——這一次是哪一種，沒有人會告訴你。',
    'Seven patients. Four questions. Eight possible truths, and nobody will tell you which one this is.',
    '患者は七人。問いは四つ。あり得る真相は八つ。今回がどれなのか、誰も教えてはくれない。'),
};
const METER_NAMES = {
  cred: T('可信度', 'Credibility', '信頼性'), trust: T('公眾信任', 'Public trust', '市民の信頼'), believed: T('被採信程度', 'Being believed', '受け入れられ度'),
  proof: T('證明程度', 'Proof', '立証の程度'), heat: T('政治壓力', 'Political heat', '政治的圧力'), funds: T('經費', 'Funds', '資金'),
  pc: T('政治資本', 'Political capital', '政治資本'), days: T('延誤天數', 'Days lost', '失った日数'), morale: T('團隊士氣', 'Team morale', 'チームの士気'),
};

const strip = (id, prefix) => (id.startsWith(prefix) ? id.slice(prefix.length) : id);

/** Every campaign string as [key, T] pairs. */
export function mysteryEntries() {
  const out = [];
  const put = (key, t) => { if (t && typeof t === 'object' && 'zh' in t) out.push([`mystery.${key}`, t]); };
  for (const [k, t] of Object.entries(HEAD)) put(k, t);
  for (const ev of [...EVENTS_EARLY, ...EVENTS_LATE, ...EVENTS_FILL]) {
    put(`ev.${ev.id}.title`, ev.title); put(`ev.${ev.id}.body`, ev.body);
    for (const c of ev.choices) { put(`ev.${ev.id}.c.${c.id}.label`, c.label); put(`ev.${ev.id}.c.${c.id}.hint`, c.hint); }
  }
  for (const b of BEATS) b.narration.forEach((t, i) => put(`beat.${strip(b.id, 'beat.')}.n${i}`, t));
  for (const a of ACTS) { put(`act.${a.id}.name`, a.name); put(`act.${a.id}.premise`, a.premise); }
  for (const e of ENDINGS) { put(`end.${strip(e.id, 'e.')}.title`, e.title); put(`end.${strip(e.id, 'e.')}.text`, e.text); }
  for (const [k, t] of Object.entries(STINGS)) put(`sting.${k}`, t);
  for (const a of HYPOTHESIS_AXES) {
    put(`axis.${a.id}.name`, a.name);
    for (const o of a.options) { put(`opt.${a.id}.${o.id}.name`, o.name); put(`opt.${a.id}.${o.id}.tell`, o.tell); }
  }
  for (const a of TARGETED_ACTIONS) { put(`ta.${strip(a.id, 'ta.')}.name`, a.name); put(`ta.${strip(a.id, 'ta.')}.desc`, a.desc); }
  for (const e of EVIDENCE) { const k = `evi.${strip(e.id, 'ev.')}`; put(`${k}.title`, e.title); put(`${k}.text`, e.text); put(`${k}.debunk`, e.debunk); }
  for (const c of CAST) {
    for (const k of ['name', 'role', 'bio', 'line']) put(`cast.${c.id}.${k}`, c[k]);
    for (const f of c.fates ?? []) put(`fate.${c.id}.${f.id}`, f.text);
  }
  for (const p of TRUTH_PACKAGES) {
    put(`pkg.${p.id}.name`, p.name); put(`pkg.${p.id}.logline`, p.logline);
    p.reveal.forEach((t, i) => put(`pkg.${p.id}.reveal${i}`, t));
    for (const [k, t] of Object.entries(p.fingerprint)) put(`pkg.${p.id}.fp.${k}`, t);
  }
  BOARD_RULES.proofLevels.forEach((t, i) => put(`proof.${i}`, t));
  for (const [k, t] of Object.entries(BOARD_RULES.reliability)) put(`grade.rel.${k}`, t);
  for (const [k, t] of Object.entries(BOARD_RULES.credibility)) put(`grade.cred.${k}`, t);
  for (const r of REVERSALS) put(`rev.${r.id}.name`, r.name);
  for (const c of CHAPTER_PLAN) put(`skip.${c.id}`, c.skipNote);
  for (const [k, t] of Object.entries(METER_NAMES)) put(`meter.${k}`, t);
  return out;
}

/** Flat { key: string } table for one locale ('zh-TW' | 'en' | 'ja'; 'zh' is accepted for 'zh-TW'). */
export function mysteryStrings(locale) {
  const lang = LOCALES[locale] ?? (locale === 'zh' ? 'zh' : null);
  if (!lang) return {};
  return Object.fromEntries(mysteryEntries().map(([k, t]) => [k, t[lang]]));
}

export const MYSTERY_TEXT = Object.freeze({ 'zh-TW': mysteryStrings('zh-TW'), en: mysteryStrings('en'), ja: mysteryStrings('ja') });
