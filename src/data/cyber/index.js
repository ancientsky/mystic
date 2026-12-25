// 「幽靈疫情」 / PHANTOM OUTBREAK / 「幻影のアウトブレイク」 — the hybrid-threat campaign pack. Design: docs/CYBER_BIBLE.md.
// A defender-side crisis-management narrative: a fictional exercise in which a false outbreak, spread through
// social media and compromised official channels, arrives together with a wave of cyber incidents. Nothing here
// describes how to attack anything; attacks appear only as a public-health commander would see them in a sitrep.
//
// Pure data + pure logic (no DOM, no Math.random, no Date). Consumers:
//   CYBER_CAMPAIGN        the whole campaign definition (acts, beats, cast, truths, models, incidents, levers, endings)
//   CHAPTERS              the seven Case File chapters (docs/CASEFILE_SCHEMA.md); VARIANT_CHAPTER_IDS need logic.variantVars
//   EVENTS                every decision event; toSimEventDef / eventStrings convert them for the sim and i18n layers
//   logic                 seed → truth, integrity state machine, narrative model, scoring, endings, converters
//   buildCyberConfig      a complete createGame config bound to the engine's information layer (runner.js)
//   createCyberRunner     the campaign state machine: commands for the controller, JSON state, conclude()
//   CYBER_TEXT            flat trilingual key map (text.js)
import ch1 from './chapters/ch1-four-twelve.js';
import ch2 from './chapters/ch2-no-memory.js';
import ch3 from './chapters/ch3-twelve-doors.js';
import ch4 from './chapters/ch4-paper-night.js';
import ch5 from './chapters/ch5-chain-of-custody.js';
import ch6 from './chapters/ch6-chorus.js';
import ch7 from './chapters/ch7-two-oclock.js';
import { T, VARIANT_IDS, VARIANT_GROUPS, VARIANT_VARS, METERS, SYSTEM_IDS, INTEGRITY_EVENTS, STANCES } from './helpers.js';
import { DESIGNATIONS, PHANTOM, TRUTH_VARIANTS, VARIANT_BY_ID, TOOL_CLASSES } from './variants.js';
import { SYSTEMS, CHANNELS, INTEGRITY_RULES, TRUTH_TABLE, TRUE_STATES, ASSESSED_STATES } from './integrity.js';
import { NARRATIVE_DEFAULTS, FUEL, HARM, HARM_KINDS } from './narrative.js';
import { INCIDENTS, INCIDENT_BY_ID, NATURES } from './incidents.js';
import { LEVERS, LEVER_BY_ID, LEVER_CATS, PRESS_RULES } from './levers.js';
import { CAST, CAST_BY_ID, MINOR_NPCS } from './cast.js';
import { HYPOTHESIS_AXES, BOARD_RULES, COMMIT_UNLOCKS } from './board.js';
import { EVIDENCE, EVIDENCE_BY_ID } from './evidence.js';
import { ENDINGS, ENDING_BY_ID, STINGS } from './endings.js';
import { START_ISO, ACTS, BEATS, REVERSALS } from './beats.js';
import { EVENTS_EARLY } from './events-early.js';
import { EVENTS_LATE } from './events-late.js';
import { EVENTS_TAIWAN } from './events-taiwan.js';
import * as logic from './logic.js';
import {
  buildCyberConfig, createCyberRunner, scenarioFor, infoFor, boardDefFor, directorActions, replayOptions, CHAPTER_PLAN, OPTIONAL_CHAPTER_IDS, ARCHIVE,
  LAST_DAY, RESPONSE_END, EPILOGUE_DAY, ACT_DAYS, LOSS_TRIGGERS, DEFAULT_POP_M, RUNNER_VERSION, MAX_DECISIONS_PER_DAY, decisionsForDay, directorEffects, FIRST_SLOT_EVENT,
} from './runner.js';
import { CYBER_TEXT, LOCALES, cyberEntries } from './text.js';

export const CHAPTERS = [ch1, ch2, ch3, ch4, ch5, ch6, ch7];
export const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
/** Chapters whose play depends on the hidden truth: set logic.variantVars(variant) into their vars before starting. */
export const VARIANT_CHAPTER_IDS = CHAPTERS.filter((c) => Object.keys(c.vars ?? {}).some((k) => k.startsWith('tv.') || k.startsWith('tg.'))).map((c) => c.id);

export const EVENTS = [...EVENTS_EARLY, ...EVENTS_LATE, ...EVENTS_TAIWAN];
export const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
export const TAIWAN_EVENTS = EVENTS.filter((e) => e.tw);

/** A chapter prepared for one truth: the same Case File with its variant vars set. Safe to hand to the Case File engine. */
export function chapterFor(chapterId, variant) {
  const c = CHAPTER_BY_ID[chapterId];
  if (!c) return null;
  if (!VARIANT_CHAPTER_IDS.includes(chapterId)) return c;
  return { ...c, vars: { ...c.vars, ...logic.variantVars(variant) } };
}

export const CYBER_CAMPAIGN = {
  id: 'campaign.phantom-outbreak',
  title: T('幽靈疫情', 'PHANTOM OUTBREAK', '幻影のアウトブレイク'),
  subtitle: T('一場沒有病人的疫情，和一場沒有人看見的疫情', 'An outbreak with no patients, and one that nobody can see', '患者のいない流行と、誰にも見えない流行'),
  logline: T(
    '凌晨四點十二分，一則沒有人發布的警報出現在兩個真的網站上。接下來的二十一天，你不知道哪一個系統說的是真話。你只知道：有人在害怕，有人在受傷，而你說出口的每一句話，之後都會被拿來和事實對照。',
    'At 04:12 an alert that nobody issued appears on two genuine websites. For the next twenty-one days you do not know which system is telling the truth. You know only that people are frightened, that people are being hurt, and that every sentence you speak will afterwards be set against the facts.',
    '午前4時12分、誰も出していない警報が、二つの本物のサイトに現れる。それからの21日間、どのシステムが真実を語っているのか、あなたには分からない。分かっているのは、人々が怯え、人々が傷つき、あなたの発する一言一句が、後に事実と照らし合わされるということだけだ。'),
  disclaimer: T(
    '本戰役為虛構的演習情境。人物、事件、疾病與威脅行為者代號均非真實；真實機關僅作為演習中的受害者與夥伴出現。本戰役不描述任何攻擊方法。',
    'This campaign is a fictional exercise scenario. Its people, events, disease and threat-actor designations are invented; real institutions appear only as targets and partners within the exercise. The campaign describes no method of attack.',
    '本キャンペーンは架空の演習シナリオである。人物、出来事、疾患、脅威アクターの呼称は実在せず、実在の機関は演習における被害者およびパートナーとしてのみ登場する。攻撃の方法は一切描かない。'),
  minutes: [50, 80], modes: ['global', 'national'], startIso: START_ISO,
  phantom: PHANTOM, designations: DESIGNATIONS,
  acts: ACTS, beats: BEATS, reversals: REVERSALS,
  cast: CAST, minorNpcs: MINOR_NPCS,
  variants: TRUTH_VARIANTS, variantIds: VARIANT_IDS, variantGroups: VARIANT_GROUPS, toolClasses: TOOL_CLASSES,
  meters: METERS,
  integrity: { systems: SYSTEMS, channels: CHANNELS, rules: INTEGRITY_RULES, truthTable: TRUTH_TABLE, trueStates: TRUE_STATES, assessedStates: ASSESSED_STATES, events: INTEGRITY_EVENTS, systemIds: SYSTEM_IDS },
  narrative: { defaults: NARRATIVE_DEFAULTS, fuel: FUEL, harm: HARM, harmKinds: HARM_KINDS },
  incidents: INCIDENTS, incidentNatures: NATURES,
  levers: LEVERS, leverCats: LEVER_CATS, press: { rules: PRESS_RULES, stances: STANCES },
  board: { axes: HYPOTHESIS_AXES, rules: BOARD_RULES, commitUnlocks: COMMIT_UNLOCKS },
  evidence: EVIDENCE,
  endings: ENDINGS, stings: STINGS,
  chapters: CHAPTERS.map((c) => c.id), variantChapters: VARIANT_CHAPTER_IDS,
  events: EVENTS.map((e) => e.id),
};

export {
  logic, T, VARIANT_IDS, VARIANT_GROUPS, VARIANT_VARS, METERS, SYSTEM_IDS,
  DESIGNATIONS, PHANTOM, TRUTH_VARIANTS, VARIANT_BY_ID, TOOL_CLASSES,
  SYSTEMS, CHANNELS, INTEGRITY_RULES, NARRATIVE_DEFAULTS, HARM_KINDS,
  INCIDENTS, INCIDENT_BY_ID, LEVERS, LEVER_BY_ID, PRESS_RULES,
  CAST, CAST_BY_ID, MINOR_NPCS, HYPOTHESIS_AXES, BOARD_RULES, COMMIT_UNLOCKS,
  EVIDENCE, EVIDENCE_BY_ID, ENDINGS, ENDING_BY_ID, STINGS, START_ISO, ACTS, BEATS, REVERSALS,
  EVENTS_EARLY, EVENTS_LATE, EVENTS_TAIWAN,
};
export {
  buildCyberConfig, createCyberRunner, scenarioFor, infoFor, boardDefFor, directorActions, replayOptions, CHAPTER_PLAN, OPTIONAL_CHAPTER_IDS, ARCHIVE,
  LAST_DAY, RESPONSE_END, EPILOGUE_DAY, ACT_DAYS, LOSS_TRIGGERS, DEFAULT_POP_M, RUNNER_VERSION, MAX_DECISIONS_PER_DAY, decisionsForDay, directorEffects, FIRST_SLOT_EVENT, CYBER_TEXT, LOCALES, cyberEntries,
};
export default CYBER_CAMPAIGN;
