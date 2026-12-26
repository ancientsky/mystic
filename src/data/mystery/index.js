// 「未明」 / UNKNOWN: the mystery campaign of MYSTIC: Outbreak Command.
// One surface story, eight hidden truths. The truth of a run is chosen from the seed (logic.pickTruthPackage) and is
// never shown until the reveal. Design: docs/MYSTERY_BIBLE.md. Everything here is plain data plus pure functions.
import { T, PKG_IDS, PKG_VARS, METERS, fx } from './helpers.js';
import { TRUTH_PACKAGES, PACKAGE_BY_ID, TOOL_CLASSES } from './packages.js';
import { CAST, CAST_BY_ID, MINOR_NPCS } from './cast.js';
import { HYPOTHESIS_AXES, BOARD_RULES, TARGETED_ACTIONS } from './board.js';
import { EVIDENCE, EVIDENCE_BY_ID } from './evidence.js';
import { ENDINGS, ENDING_BY_ID, STINGS } from './endings.js';
import { START_ISO, ACTS, BEATS, REVERSALS } from './beats.js';
import { EVENTS_EARLY } from './events-early.js';
import { EVENTS_LATE } from './events-late.js';
import { EVENTS_FILL } from './events-fill.js';
import { buildMysteryConfig, createMysteryRunner, CHAPTER_PLAN, OPTIONAL_CHAPTER_IDS, scenarioFor, boardDefFor, ACT_DAYS, LAST_DAY, LOSS_TRIGGERS } from './runner.js';
import { MYSTERY_TEXT, mysteryStrings } from './text.js';
import ch1 from './chapters/ch1-bed-seven.js';
import ch2 from './chapters/ch2-seven-histories.js';
import ch3 from './chapters/ch3-second-point.js';
import ch4 from './chapters/ch4-manifest.js';
import ch5 from './chapters/ch5-notebook.js';
import ch6 from './chapters/ch6-quiet-protocol.js';
import ch7, { DECISIVE } from './chapters/ch7-one-shot.js';
import ch8 from './chapters/ch8-hearing.js';

/** The eight Case File chapters, in play order. Standalone (archive) play uses the default vars = package A. */
export const CHAPTERS = [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8];
export const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
/** Chapters whose content depends on the hidden truth (they declare the pkg.* variables). */
export const VARIANT_CHAPTER_IDS = CHAPTERS.filter((c) => Object.keys(c.vars ?? {}).some((k) => k.startsWith('pkg.'))).map((c) => c.id);

export const EVENTS = [...EVENTS_EARLY, ...EVENTS_LATE, ...EVENTS_FILL];
export const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

export const MYSTERY_CAMPAIGN = {
  id: 'mystery.weiming',
  eventCode: '31-117',
  title: T('未明', 'UNKNOWN', '未明'),
  subtitle: T('病原未明，天色未明', 'The Hour Before Light', '病原、いまだ明らかならず'),
  logline: T(
    '七個病人。四個問題。八種可能的真相——這一次是哪一種，沒有人會告訴你。',
    'Seven patients. Four questions. Eight possible truths, and nobody will tell you which one this is.',
    '患者は七人。問いは四つ。あり得る真相は八つ。今回がどれなのか、誰も教えてはくれない。'),
  minutes: [60, 90],
  startISO: START_ISO,
  /** Sim configuration the campaign asks for (docs/SIM_API.md §3). Package overrides: TRUTH_PACKAGES[i].sim. */
  sim: { scenarioId: 'diseasex', mode: 'global', doctrine: 'geneva', origin: 'TWN', second: ['JPN', 'Tomakomai'] },
  acts: ACTS,
  beats: BEATS,
  reversals: REVERSALS,
  cast: CAST,
  minorNpcs: MINOR_NPCS,
  packages: TRUTH_PACKAGES,
  toolClasses: TOOL_CLASSES,
  hypotheses: HYPOTHESIS_AXES,
  boardRules: BOARD_RULES,
  targetedActions: TARGETED_ACTIONS,
  evidence: EVIDENCE,
  events: EVENTS,
  chapters: CHAPTERS,
  variantChapters: VARIANT_CHAPTER_IDS,
  /** When each chapter is offered; `optional: true` marks the side-chapters (4 and 6) the commander may delegate. */
  chapterPlan: CHAPTER_PLAN,
  optionalChapters: OPTIONAL_CHAPTER_IDS,
  decisiveStudy: DECISIVE,
  endings: ENDINGS,
  stings: STINGS,
  meters: METERS,
};

export default MYSTERY_CAMPAIGN;

export {
  T, PKG_IDS, PKG_VARS, METERS, fx,
  TRUTH_PACKAGES, PACKAGE_BY_ID, TOOL_CLASSES, CAST, CAST_BY_ID, MINOR_NPCS,
  HYPOTHESIS_AXES, BOARD_RULES, TARGETED_ACTIONS, EVIDENCE, EVIDENCE_BY_ID,
  ENDINGS, ENDING_BY_ID, STINGS, START_ISO, ACTS, BEATS, REVERSALS, DECISIVE,
};
export * as logic from './logic.js';
export { buildMysteryConfig, createMysteryRunner, CHAPTER_PLAN, OPTIONAL_CHAPTER_IDS, scenarioFor, boardDefFor, ACT_DAYS, LAST_DAY, LOSS_TRIGGERS, MYSTERY_TEXT, mysteryStrings };
