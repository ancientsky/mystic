// Binding of 「幽靈疫情」 to the simulation engine (docs/SIM_API.md §14, especially §14.10), and the campaign runner.
//
//   const { config, content } = buildCyberConfig(seed, { mode });   // complete createGame config for the hidden truth
//   const game   = sim.createGame(world, config);                    // national: world = composeNationalWorld(base, buildTaiwan(geo))
//   const runner = createCyberRunner({ seed, mode });                // same seed → same hidden truth
//   for (const c of runner.begin()) perform(c);                      // the cold open and chapter 1
//   each day:  resolve pending decisions (sim.resolveDecision, then runner.onDecision(eventId, choiceId))
//              sim.step(game, world);
//              runner.onSimEvents(sim.drainOutbox(game));
//              for (const c of runner.tick({ day, hour?, ended, trigger, pending, info: view.info })) perform(c);
//   between:   runner.useLever(id, target) · runner.statement(stance, conf, { ledger }) · runner.setAllocation / commit /
//              revoke · runner.onClock(hour)            each returns { ok, commands } (or commands)
//   chapters:  playCaseFile(app, CHAPTER_BY_ID[c.id], { vars: c.vars, embedded: true }) → runner.onChapterResult(c.id, result)
//              optional ones (4, 5, 6) may be delegated: runner.delegateChapter(c.id)
//   the end:   runner.conclude(sim.summarize(game, world)) → everything the after-action review shows
//
// The runner is a pure state machine: no DOM, no clock, no randomness, no import of the engine. It returns COMMANDS
// (plain objects) and the game controller performs them:
//   { type: 'beat', id }                               play a cinematic beat (BEATS)
//   { type: 'act', id, index }                         an act begins (HUD title card)
//   { type: 'chapter', id, vars, optional, skipNote }  launch a Case File chapter; the runner blocks until its result
//   { type: 'triggerEvent', id, delay }                sim.triggerEvent(game, world, id, { delay })   (one story decision a day)
//   { type: 'applyHook', hook, strength }              sim.applyHook(game, world, { hook, strength })
//   { type: 'action', action, soft? }                  sim.applyAction(game, world, action); `soft` ones may be refused
//                                                      by the engine (already verifying, nothing to contain): not an error
//   { type: 'incident', id, hours, startHour, deadlineHour, systems, levers, need }
//                                                      a time-boxed crisis opens. The CONTROLLER owns the hour clock
//                                                      (24 per simulated day): it reports the hour in tick() / onClock()
//   { type: 'incidentClosed', id, outcome }            'resolved' | 'unresolved'
//   { type: 'statement', stance, conf, ledger }        a public statement was recorded (HUD: the podium card)
//   { type: 'checkpoint', act, report, board }         an act closed: what each response was worth (never why)
//   { type: 'interlude', fromDay, toDay }              nothing is scheduled until toDay: the controller may fast-forward
//   { type: 'epilogue' }                               stop stepping; call runner.conclude(summary)
// Its state (`runner.state`) is plain JSON and can be saved and passed back as `opts.state`. The hidden truth is in that
// state (it must be, to resume) and in buildCyberConfig's return value: never render either before the epilogue.
// runner.view() is what the HUD may show; it never contains the variant, a system's true state or a tool's worth.
import { T, VARIANT_IDS, SYSTEM_IDS } from './helpers.js';
import { TRUTH_VARIANTS, VARIANT_BY_ID } from './variants.js';
import { HYPOTHESIS_AXES, BOARD_RULES, COMMIT_UNLOCKS } from './board.js';
import { EVIDENCE, EVIDENCE_BY_ID } from './evidence.js';
import { STINGS } from './endings.js';
import { START_ISO, ACTS, BEATS, REVERSALS } from './beats.js';
import { INCIDENTS, INCIDENT_BY_ID } from './incidents.js';
import { LEVERS, LEVER_BY_ID } from './levers.js';
import { integrityTransition, integrityView, feedWeight, truthOn } from './integrity.js';
import { EVENTS_EARLY } from './events-early.js';
import { EVENTS_LATE } from './events-late.js';
import { EVENTS_TAIWAN } from './events-taiwan.js';
import ch1 from './chapters/ch1-four-twelve.js';
import ch2 from './chapters/ch2-no-memory.js';
import ch3 from './chapters/ch3-twelve-doors.js';
import ch4 from './chapters/ch4-paper-night.js';
import ch5 from './chapters/ch5-chain-of-custody.js';
import ch6 from './chapters/ch6-chorus.js';
import ch7 from './chapters/ch7-two-oclock.js';
import * as L from './logic.js';

const EVENTS = [...EVENTS_EARLY, ...EVENTS_LATE, ...EVENTS_TAIWAN];
const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
const CHAPTER_BY_ID = Object.fromEntries([ch1, ch2, ch3, ch4, ch5, ch6, ch7].map((c) => [c.id, c]));
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const clone = (x) => JSON.parse(JSON.stringify(x));

/** Last day of the response itself (end of Act IV). After it the world goes quiet until the call on day 56. */
export const RESPONSE_END = ACTS.find((a) => a.id === 'act4').days[1];
/** The day of the epilogue's telephone call. */
export const EPILOGUE_DAY = ACTS.find((a) => a.id === 'epilogue').days[0];
/** Last simulated day: four weeks after the call, so that whatever arrived on day 56 has time to show what it is. */
export const LAST_DAY = 84;
/** First day of acts I..IV (the engine board's `rules.actDays`). */
export const ACT_DAYS = ACTS.filter((a) => a.index >= 1 && a.index <= 4).map((a) => a.days[0]);
/** Engine end triggers that mean the commander was removed. */
export const LOSS_TRIGGERS = ['catastrophe', 'mandate', 'collapse', 'ruin', 'no_confidence', 'split', 'resigned', 'info_harm'];
/** People living under the rumour, in millions, when the controller does not say (harm is scored per million). */
export const DEFAULT_POP_M = { global: 8000, national: 23.4 };
/** Story decisions the runner may put on the commander's desk in one day (also the engine's `pacing.maxEventsPerDay`). */
export const MAX_DECISIONS_PER_DAY = 2;
/** Story decisions offered on a given day: two on most days, one every third day, so that a run shows 30–40 of them. */
export const decisionsForDay = (day) => (day % 3 === 0 ? 1 : MAX_DECISIONS_PER_DAY);

// ---- chapters -------------------------------------------------------------------------------------------------------

const endingNode = (chapterId, endingId) => Object.values(CHAPTER_BY_ID[chapterId].nodes).find((n) => n.type === 'ending' && n.id === endingId);
/** A delegated chapter: the deputy's middling outcome. Evidence still reaches the Board; proof needs your own hands. */
const delegated = (chapterId, endingId, flag) => ({
  endingId,
  effects: [...endingNode(chapterId, endingId).effects.filter((e) => e.key !== 'cyb.proof' && !(e.key === 'cyb.cred' && e.value > 0)), { key: `flag.${flag}`, value: 1 }],
});

/**
 * When each Case File chapter is offered. Chapters 4, 5 and 6 are optional: the commander may take the call or
 * delegate it (runner.delegateChapter), which keeps a first run inside 50–80 minutes.
 */
export const CHAPTER_PLAN = [
  { id: ch1.id, act: 'prologue', day: 0, optional: false },
  { id: ch2.id, act: 'act1', day: 1, optional: false },
  { id: ch4.id, act: 'act2', day: 5, optional: true, skip: delegated(ch4.id, 'e.ph4-near', 'ch4_delegated'),
    skipNote: T('你留在指揮中心。蘇芷寧那一夜自己做了決定；早上的報告只有三行，最後一行是：「紙撐住了。差一點。」',
      'You stay in the operations room. Su Chih-ning makes that night\'s decisions herself; the morning report is three lines long, and the last one reads: "The paper held. Only just."',
      'あなたは指揮センターに残る。その夜の判断は蘇芷寧が自分で下した。朝の報告は三行だけで、最後の一行はこうだ。「紙は持ちこたえた。ぎりぎりで」') },
  { id: ch3.id, act: 'act3', day: 9, optional: false },
  { id: ch5.id, act: 'act3', day: 11, optional: true, skip: delegated(ch5.id, 'e.ph5-line', 'ch5_delegated'),
    skipNote: T('顏主任自己走完了那條監管鏈。她交回一張表：誰收的、誰開的、誰簽的。有一格是空的，她在旁邊寫了「待查」。',
      'The laboratory head walks the chain of custody herself. She hands back one sheet: who received it, who opened it, who signed. One box is empty, and beside it she has written "to be established".',
      '検査室長が自ら検体の管理の連鎖をたどった。戻ってきたのは一枚の表だ。誰が受け取り、誰が開け、誰が署名したか。一つだけ空欄があり、その横に「要確認」と書いてある。') },
  { id: ch6.id, act: 'act4', day: 15, optional: true, skip: delegated(ch6.id, 'e.ph6-noise', 'ch6_delegated'),
    skipNote: T('朴智媛的團隊照自己的流程走完。你收到的是一份行為報告，沒有名字，也沒有人問你要不要名字。',
      'Park Ji-won\'s team follows its own process to the end. What reaches you is a report on behaviour, with no name in it, and nobody asks whether you wanted one.',
      '朴智媛のチームは自らの手順を最後まで進めた。届いたのは行動に関する報告書で、名前はない。名前が欲しいかと尋ねる者もいない。') },
  { id: ch7.id, act: 'act4', day: 20, optional: false },
];
const PLAN_BY_ID = Object.fromEntries(CHAPTER_PLAN.map((c) => [c.id, c]));
export const OPTIONAL_CHAPTER_IDS = CHAPTER_PLAN.filter((c) => c.optional).map((c) => c.id);
/** Case File archive: chapters 2 and 3 are on the shelf from the start, the rest after a first completed campaign. */
export const ARCHIVE = { fromStart: [ch2.id, ch3.id], afterCompletion: CHAPTER_PLAN.map((c) => c.id) };

/**
 * Replay menu. `seen` = variant ids of completed runs. A truth is named only once it has been seen; unseen ones are
 * offered as "a truth you have not met" (pass `exclude: seen` to buildCyberConfig / createCyberRunner).
 */
export function replayOptions(seen = []) {
  return {
    unlocked: seen.length > 0,
    fresh: VARIANT_IDS.some((v) => !seen.includes(v)) ? { exclude: [...seen] } : null,
    variants: TRUTH_VARIANTS.map((v) => (seen.includes(v.id) ? { id: v.id, code: v.code, name: v.name, logline: v.logline, seen: true } : { id: null, code: null, name: null, logline: null, seen: false })),
  };
}

// ---- engine configuration -------------------------------------------------------------------------------------------

/** The hidden ScenarioDef of a truth (SIM_API §14.6, §14.10). Every variant shows `diseasex` and no parameters. */
export function scenarioFor(variantId) {
  const v = VARIANT_BY_ID[variantId]; const head = { id: `cyb-${v.id}`, hidden: true, publicId: 'diseasex', truth: { ...v.truth } };
  if (v.sim.late) return { ...head, base: v.sim.late.scenario, over: { ...v.sim.late.over, seedInf: 0, preDays: 0, spill: 0 } };   // nothing real until the exposure
  if (v.sim.scenario === 'null') return { ...head, base: 'sarsx', absent: true };
  return { ...head, base: v.sim.scenario, over: { ...v.sim.over, ...(v.sim.process === 'spillover' ? { seedInf: 0, preDays: 0, spill: 0.6 } : {}) }, ...(v.sim.process === 'spillover' ? { process: 'spillover' } : {}) };
}

/** The engine's Evidence Board (§14.8): axes and rules only. Evidence cards and levers live in the campaign state. */
export function boardDefFor() {
  return { axes: HYPOTHESIS_AXES.map((a) => ({ id: a.id, options: a.options.map((o) => o.id) })), rules: { ...BOARD_RULES, actDays: ACT_DAYS } };
}

const NARRATIVE = {                                    // engine narrative parameters per truth (defaults r 2.2, sat 0.55, decay 0.035)
  a: { r: 2.2 }, b: { r: 2.2, sat: 0.5 }, c: { r: 2.2 }, d: { r: 2.0, decay: 0.06 }, e: { r: 1.9 }, f: { r: 2.4, amp: 1.5, half: 60 }, g: { r: 2.2 }, h: { r: 2.3 },
};
const BATCHES = {                                      // records written into the reporting system in bulk
  b: [[2, 43], [4, 120], [6, 200], [9, 150]],
  c: [[2, 600], [3, 500], [5, 700], [7, 500]],
};
const OUTAGE_DAYS = { hotline: 3, his: 4, lis: 3, alerting: 2 };

/**
 * The information layer of a truth (§14.10): feeds with their hidden state, the phantom-report mode, the narrative
 * and the dated incidents. The first day looks the same in every truth: a false alert on the real website.
 */
export function infoFor(variantId, mode = 'global') {
  const v = VARIANT_BY_ID[variantId]; const np = v.narrative ?? {}; const scale = mode === 'national' ? 1 : 40;
  const feeds = SYSTEM_IDS.map((id) => ({ id }));
  const feed = (id) => feeds.find((f) => f.id === id);
  const incidents = [
    { day: 0, kind: 'site_hijack', days: 2, sev: 1, feed: 'web' },
    { day: 4, kind: 'deepfake', days: 3, sev: 0.5 },                    // the "official confirmation" post
    { day: 6, kind: 'deepfake', days: 5, sev: 1 },                      // the minister's video
  ];
  for (const [sys, [state, from]] of Object.entries(v.integrity ?? {})) {
    if (sys === 'web') continue;
    if (state === 'degraded') { if (OUTAGE_DAYS[sys]) incidents.push({ day: from, kind: sys === 'hotline' ? 'hotline_ddos' : 'outage', days: OUTAGE_DAYS[sys], sev: 1, feed: sys }); continue; }
    if (sys === 'his') { incidents.push({ day: from + 1, kind: 'ransomware', days: 10, sev: 1.2, feed: 'his' }); continue; }
    if (v.sim.phantomReports === 'suppress-true' && (sys === 'nndss' || sys === 'lis')) { Object.assign(feed(sys), { status: 'compromised', sup: sys === 'nndss' ? 0.8 : 0.5 }); continue; }
    if (sys === 'nndss' && BATCHES[v.id]) { feed(sys).fab = v.id === 'c' ? 40 * scale : 8 * scale; continue; }   // the batches flip it on their day
    incidents.push({ day: from, kind: 'lab_tamper', days: 60, sev: 0, feed: sys });                               // silent until somebody checks
  }
  if (!v.integrity?.his) incidents.push({ day: 5, kind: 'outage', days: OUTAGE_DAYS.his, sev: 1, feed: 'his' });
  // an account cluster somebody steers is an amplifier that removal requests can reach; one nobody steers is not
  if (v.truth.steer !== 'nobody') incidents.push({ day: 1, kind: 'botnet', days: Math.min(30, (np.stopDay ?? 31) - 1), sev: Math.round(((np.swarm ?? 0.7) * 1.4) * 10) / 10 });
  const batches = (BATCHES[v.id] ?? []).map(([day, n]) => ({ day, n: n * scale, feed: 'nndss' }));
  return {
    phantom: v.sim.phantomReports ?? 'follow-narrative', feeds,
    narrative: { seed: 0.01, gen: 3, ...NARRATIVE[v.id], ...((np.blame ?? 0.5) >= 0.45 ? { blame: 1 } : {}) },
    incidents, ...(batches.length ? { batches } : {}),
  };
}

// director actions: how the runner writes campaign-side outcomes into the engine (applyAction is immediate; the event
// queue fires one event a day and is kept for the story decisions). The HUD must hide category `cyber-director`.
const dirAction = (id, effects) => ({ id, hidden: true, cat: 'cyber-director', nameKey: 'cyber.dir.name', descKey: 'cyber.dir.desc', cost: { funds: 0, pc: 0 }, target: 'none', tags: ['cyber', 'hidden'], effects });
const CONF_STEPS = [50, 60, 70, 80, 90, 95, 100];
const CRED_STEPS = [16, 8, 4, 2, 1];
const short = (id, prefix) => (id.startsWith(prefix) ? id.slice(prefix.length) : id);
const chapterActionId = (endingId, del) => `cyber.ch.${short(endingId, 'e.')}${del ? '.delegated' : ''}`;
const incidentActionId = (incId, ok) => `cyber.inc.${short(incId, 'inc.')}.${ok ? 'ok' : 'late'}`;
const sayActionId = (stance, conf) => `cyber.say.${stance}.${stance === 'confirm' || stance === 'deny' ? CONF_STEPS.reduce((b, s) => (Math.abs(s - conf * 100) < Math.abs(b - conf * 100) ? s : b), 50) : 50}`;

/** Chapter-ending effects ({ key, value }) as helpers.fx effect objects, for the engine twin of a chapter result. */
function chapterFx(effects) {
  const out = [];
  for (const { key, value } of effects ?? []) {
    const [head, a, b] = key.split('.');
    if (head === 'cyb') out.push({ op: 'add', v: `cyb.${a}`, x: value });
    else if (head === 'flag') out.push({ op: 'flag', name: `cyb.${key.slice(5)}`, x: value });
    else if (head === 'ev') out.push({ op: 'evidence', id: key });
    else if (head === 'say') out.push({ op: 'statement', stance: a, conf: value });
    else if (head === 'nar') out.push({ op: 'narrative', k: a, x: value });
    else if (head === 'sys') out.push({ op: 'integrity', sys: a, event: b });
    else if (head === 'sim') out.push({ op: 'sim', hook: a, x: value });
  }
  return out;
}
const nonEmpty = (effects, id) => (effects.length ? effects : [{ op: 'flag', name: `cyb.dir.${id}`, x: 1 }]);

/** Every director action (ActionDefs). Deterministic, the same for every truth: nothing here depends on the variant. */
export function directorActions() {
  const out = [];
  for (const plan of CHAPTER_PLAN) {
    for (const n of Object.values(CHAPTER_BY_ID[plan.id].nodes)) if (n.type === 'ending') out.push(dirAction(chapterActionId(n.id), nonEmpty(L.fxToSim(chapterFx(n.effects)), n.id)));
    if (plan.skip) out.push(dirAction(chapterActionId(plan.skip.endingId, true), nonEmpty(L.fxToSim(chapterFx(plan.skip.effects)), plan.id)));
  }
  for (const inc of INCIDENTS) {
    out.push(dirAction(incidentActionId(inc.id, true), nonEmpty(L.fxToSim(inc.resolved), inc.id)));
    out.push(dirAction(incidentActionId(inc.id, false), nonEmpty(L.fxToSim(inc.unresolved), inc.id)));
  }
  for (const stance of ['confirm', 'deny']) for (const c of CONF_STEPS) out.push(dirAction(`cyber.say.${stance}.${c}`, [{ op: 'statement', stance, conf: c / 100 }]));
  for (const stance of ['verifying', 'silent']) out.push(dirAction(`cyber.say.${stance}.50`, [{ op: 'statement', stance, conf: 0.5 }]));
  for (const n of CRED_STEPS) { out.push(dirAction(`cyber.adj.cred.p${n}`, [{ op: 'add', v: 'credibility', x: n / 100 }])); out.push(dirAction(`cyber.adj.cred.m${n}`, [{ op: 'add', v: 'credibility', x: -n / 100 }])); }
  // the world moving by itself
  out.push(dirAction('cyber.dir.cluster-quiet', [{ op: 'narrative', k: 'amp', x: -4, scope: 'all' }, { op: 'narrative', k: 'calm', x: 1, scope: 'all' }]));
  out.push(dirAction('cyber.dir.flip', [{ op: 'narrative', k: 'seed', x: 3, scope: 'all' }, { op: 'narrative', k: 'amp', x: 2, scope: 'all' }]));
  out.push(dirAction('cyber.dir.flip-signed', [{ op: 'narrative', k: 'seed', x: 10, scope: 'all' }, { op: 'narrative', k: 'amp', x: 3, scope: 'all' }, { op: 'add', v: 'credibility', x: -0.1 }, { op: 'add', v: 'trust', x: -0.06 }]));
  out.push(dirAction('cyber.dir.denial-feeds', [{ op: 'narrative', k: 'seed', x: 2, scope: 'all' }, { op: 'narrative', k: 'amp', x: 1, scope: 'all' }]));
  return out;
}

/**
 * Round 2 used this automatic news item to occupy the engine's first random-event slot. Since `coreEvents: false`
 * (SIM_API §15.1) it is no longer part of the config; the definition stays exported for controllers that referenced it.
 */
export const FIRST_SLOT_EVENT = { id: 'cyber.dir.first-slot', titleKey: 'cyber.dir.slot.title', bodyKey: 'cyber.dir.slot.body', weight: 1e6, once: true, sev: 'info', category: 'cyber', effects: [], choices: [] };

/**
 * A complete `createGame(world, config)` configuration for one run.
 *   opts: { variant?, exclude?, mode?: 'global' | 'national', difficulty?, doctrine? }
 * For `mode: 'national'` the world must be composeNationalWorld(base, buildTaiwan(geo)) (see tests/sim/natbot.mjs).
 * Returns { variant, config, content }:
 *   variant  the hidden truth id. For the controller and the save file only: never render it before the epilogue.
 *   config   pass to createGame as is.
 *   content  the definition blocks alone, for sim.deserialize(str, content) / attachContent.
 */
export function buildCyberConfig(seed, opts = {}) {
  const variant = opts.variant && VARIANT_BY_ID[opts.variant] ? opts.variant : L.pickVariant(seed, opts).id;
  const v = VARIANT_BY_ID[variant]; const mode = opts.mode === 'national' ? 'national' : 'global';
  const content = {
    board: boardDefFor(),
    extraEvents: EVENTS.filter((e) => e.mode === 'both' || e.mode === mode).map(L.toSimEventDef),
    extraActions: [...LEVERS.map(L.toSimActionDef), ...directorActions()],
  };
  const config = {
    seed: String(seed ?? '0'), mode, startISO: START_ISO, maxDays: LAST_DAY + 6,
    scenario: scenarioFor(variant),
    info: infoFor(variant, mode),
    flagPrefix: 'cyb', meters: L.simMeters(),
    start: { cred: L.INITIAL_METERS.cred / 100 },
    coreEvents: false,                                 // no built-in outbreak event inside this story (SIM_API §15.1)
    pacing: { gap: [300, 365], maxEventsPerDay: MAX_DECISIONS_PER_DAY, overlap: true },   // the story supplies the decisions
    aftermath: { days: 120 },                          // a rumour that dies early does not end the campaign
    ...(mode === 'national' ? { home: 'TWN', nationalCore: false } : { origin: 'TWN' }),
    ...(v.sim.late ? { exposures: [{ day: v.sim.late.day, infections: 30 }] } : {}),
    ...content,
  };
  if (opts.difficulty) config.difficulty = opts.difficulty;
  if (opts.doctrine) config.doctrine = opts.doctrine;
  return { variant, config, content };
}

// ---- the runner -----------------------------------------------------------------------------------------------------

const actDef = (id) => ACTS.find((a) => a.id === id);
const BEAT_IDS = new Set(BEATS.map((b) => b.id));
/** Beats tied to the calendar: [beat, first day]. Reversal beats are played when their act closes. */
const DAY_BEATS = [['beat.two-curves', 1], ['beat.blind', 3], ['beat.on-foot', 8], ['beat.day-56', EPILOGUE_DAY]];
const REVERSAL_AFTER = Object.fromEntries(REVERSALS.filter((r) => actDef(r.act)?.index >= 1 && actDef(r.act)?.index <= 3).map((r) => [r.act, r.beat]));
/** Evidence that means "the real cases have been found": the engine then lets tracing and source control bite. */
const FOUND = {
  c: { any: ['ev.c.01', 'ev.c.02', 'ev.r.01'], need: 1, hooks: [['source', 2], ['trace', 2], ['ascertain', 0.1]] },
  d: { any: ['ev.d.01', 'ev.d.02', 'ev.d.03', 'ev.r.01', 'ev.r.02'], need: 2, hooks: [['ascertain', 0.3], ['trace', 3], ['alert', 2], ['ipc', 1]] },
};
const READING = { intact: 'trusted', degraded: 'degraded', compromised: 'compromised' };

export const RUNNER_VERSION = 1;
let DIRECTOR_FX = null;
/** Effect list of a director action id (for controllers that apply it with sim.applyEffects), or null. */
export function directorEffects(actionId) {
  DIRECTOR_FX ??= Object.fromEntries(directorActions().map((a) => [a.id, a.effects]));
  return DIRECTOR_FX[actionId] ?? null;
}

/**
 * Create a runner. opts: { seed, variant?, exclude?, mode?, popM?, state? }.
 * With `state` (a value previously read from runner.state) the run resumes exactly where it stopped.
 */
export function createCyberRunner(opts = {}) {
  const st = opts.state ? clone(opts.state) : {
    v: RUNNER_VERSION, phase: 'new', day: 0, hour: 0, blocked: null, fired: [], awaiting: [], lastEventDay: -9, beats: [], reports: [],
    incidents: {}, flags: {}, early: null, popM: opts.popM ?? DEFAULT_POP_M[opts.mode === 'national' ? 'national' : 'global'],
    campaign: L.createCampaignState(opts.seed, { variant: opts.variant, mode: opts.mode === 'national' ? 'national' : 'global', exclude: opts.exclude }),
  };
  const C = () => st.campaign;
  const set = (next) => { st.campaign = next; };
  const variant = () => VARIANT_BY_ID[C().variant];
  const beat = (out, id) => { if (BEAT_IDS.has(id) && !st.beats.includes(id)) { st.beats.push(id); out.push({ type: 'beat', id }); } };
  // Director actions also carry their effect list: a controller whose engine has sim.applyEffects (SIM_API §15.2) may
  // call applyEffects(game, world, c.effects, { source: c.source }) instead of applyAction(c.action). Either, not both.
  const action = (type, extra = {}, soft = false) => {
    const fx = directorEffects(type);
    return { type: 'action', action: { type, ...extra }, ...(soft ? { soft: true } : {}), ...(fx ? { effects: fx, source: type } : {}) };
  };

  /** Bring the engine's credibility in line after a campaign-only change (checkpoint, commitment, empty briefing). */
  function credSync(out, before) {
    let d = Math.round(C().meters.cred - before); const sign = d < 0 ? 'm' : 'p'; d = Math.abs(d);
    for (const n of CRED_STEPS) while (d >= n) { out.push(action(`cyber.adj.cred.${sign}${n}`)); d -= n; }
  }

  /** Engine twins of what a chapter result or a lever did that only an engine action with a parameter can do. */
  function verifyCommands(out, sys) { if (SYSTEM_IDS.includes(sys)) out.push(action('info.verify', { feed: sys }, true)); }

  function foundCheck(out) {
    const rule = FOUND[C().variant];
    if (!rule || st.flags.found) return;
    if (rule.any.filter((id) => C().evidence.includes(id)).length < rule.need) return;
    st.flags.found = st.day + 1;
    for (const [hook, strength] of rule.hooks) out.push({ type: 'applyHook', hook, strength });
  }

  function offerChapter(out, id) {
    const plan = PLAN_BY_ID[id];
    if (id === ch7.id) beat(out, 'beat.statement');
    st.blocked = id;
    out.push({ type: 'chapter', id, vars: L.variantVars(C().variant), embedded: true, optional: plan.optional, ...(plan.optional ? { skipNote: plan.skipNote } : {}) });
  }

  function closeAct(out, actId) {
    if (st.reports.some((r) => r.act === actId)) return;
    const before = C().meters.cred;
    const r = L.checkpoint({ ...C(), act: actId }, actId);
    set({ ...r.state, act: C().act });
    const entry = { act: actId, day: st.day, report: r.report.map(({ tool, src, worth }) => ({ tool, src, worth })) };
    st.reports.push(entry);
    out.push({ type: 'checkpoint', act: actId, report: entry.report, board: clone(C().board.alloc) });
    credSync(out, before);
    if (REVERSAL_AFTER[actId]) beat(out, REVERSAL_AFTER[actId]);
  }

  function dueChapter() {
    for (const plan of CHAPTER_PLAN) {
      if (has(C().chapters, plan.id)) continue;
      if (st.early) { if (!plan.optional) return plan.id; continue; }
      return st.day >= plan.day ? plan.id : null;      // plan order is play order: never jump ahead
    }
    return null;
  }

  function nextEvent() {
    const epilogue = st.day >= EPILOGUE_DAY;
    const open = EVENTS.filter((ev) => !st.fired.includes(ev.id) && (ev.act === 5 ? epilogue && L.eventEligible({ ...C(), day: ev.trigger.day[0] }, ev) : !epilogue && L.eventEligible(C(), ev)));
    if (!open.length) return null;
    const rank = (ev) => (ev.variants === 'all' ? 1 : 0);
    open.sort((a, b) => rank(a) - rank(b) || a.trigger.day[1] - b.trigger.day[1] || (a.id < b.id ? -1 : 1));
    return open[0];
  }

  function closeIncident(out, id, ok) {
    const rec = st.incidents[id]; if (!rec || rec.outcome) return;
    const inc = INCIDENT_BY_ID[id];
    rec.outcome = ok ? 'resolved' : 'unresolved'; rec.closedHour = st.hour;
    set(L.applyEffects(C(), ok ? inc.resolved : inc.unresolved));
    out.push(action(incidentActionId(id, ok)));
    out.push({ type: 'incidentClosed', id, outcome: rec.outcome });
  }
  function expireIncidents(out) { for (const [id, rec] of Object.entries(st.incidents)) if (!rec.outcome && st.hour >= rec.deadline) closeIncident(out, id, false); }
  function openIncidents(out) {
    if (st.day > RESPONSE_END) return;
    for (const inc of INCIDENTS) {
      if (st.incidents[inc.id] || st.day < inc.day || inc.nature[C().variant] === 'absent') continue;
      const need = inc.timebox <= 6 ? 1 : 2;
      st.incidents[inc.id] = { start: st.hour, deadline: st.hour + inc.timebox, used: [], need, outcome: null };
      let s = C();
      for (const sys of inc.systems) if (sys !== 'human') s = { ...s, integrity: { ...s.integrity, [sys]: integrityTransition(s.integrity[sys], { event: 'alarm', day: st.day }, sys) } };
      set(s);
      out.push({ type: 'incident', id: inc.id, hours: inc.timebox, startHour: st.hour, deadlineHour: st.hour + inc.timebox, systems: [...inc.systems], levers: [...inc.levers], need });
    }
  }

  /** Things the world does by itself, on its own calendar. Nothing here names the truth; it only changes the curve. */
  function worldMoves(out) {
    const v = variant(); const np = v.narrative ?? {};
    if (np.stopDay && st.day >= np.stopDay && !st.flags.quiet) { st.flags.quiet = 1; out.push(action('cyber.dir.cluster-quiet')); }
    if (np.flipDay && st.day >= np.flipDay && !st.flags.flip) { st.flags.flip = 1; out.push(action(C().confirmedEver ? 'cyber.dir.flip-signed' : 'cyber.dir.flip')); }
    if (v.sim.late && st.day >= v.sim.late.day && !st.flags.late) {
      st.flags.late = 1;
      // the second time: whether anyone listens depends on what the first time cost
      if (C().meters.cred >= 60 && !C().confirmedEver) { st.flags.heeded = 1; out.push({ type: 'applyHook', hook: 'alert', strength: 3 }, { type: 'applyHook', hook: 'trace', strength: 3 }, { type: 'applyHook', hook: 'ascertain', strength: 0.3 }, { type: 'applyHook', hook: 'ipc', strength: 1 }); }
    }
    foundCheck(out);
  }

  function finish(out) {
    if (st.phase === 'epilogue' || st.phase === 'done') return out;
    closeAct(out, 'act4');
    st.phase = 'epilogue';
    beat(out, 'beat.reveal');
    out.push({ type: 'epilogue' });
    return out;
  }

  function say(out, stance, conf, extra) {
    const before = C().meters.cred;
    set(L.recordStatement(C(), stance, conf, extra));
    const s = C().statements[C().statements.length - 1];
    out.push(action(sayActionId(stance, s.conf)));
    out.push({ type: 'statement', stance, conf: s.conf, ledger: !!extra?.ledger });
    if (stance === 'deny' && C().variant === 'f') out.push(action('cyber.dir.denial-feeds'));   // every denial is material
    void before;                                       // the engine's own statement op moves its credibility
  }

  const api = {
    get state() { return st; },
    get phase() { return st.phase; },
    get act() { return C().act; },
    /** The chapter the runner is waiting for, or null. While set, the controller should not step the simulation. */
    get blocked() { return st.blocked; },

    /** Start the run: the cold open and chapter 1. */
    begin() {
      const out = [];
      if (st.phase !== 'new') return out;
      st.phase = 'running';
      beat(out, 'beat.cold-open');
      offerChapter(out, CHAPTER_PLAN[0].id);
      return out;
    },

    /**
     * Once per simulated day, after sim.step. obs: { day, hour?, ended?, trigger?, pending?, info? }:
     * `hour` is the controller's campaign clock in hours since 04:12 on day 0 (default day × 24), `pending` the number
     * of decisions waiting for the player, `info` the engine's view.info (belief, harm) for the HUD and the ending.
     */
    tick(obs = {}) {
      const out = [];
      if (st.phase !== 'running') return out;
      if (Number.isFinite(obs.day)) st.day = Math.max(st.day, Math.floor(obs.day));
      st.hour = Math.max(st.hour, Number.isFinite(obs.hour) ? obs.hour : st.day * 24);
      if (obs.info) api.observe(obs.info);
      if (obs.ended && !st.early) {
        st.early = { day: st.day, trigger: obs.trigger ?? null };
        if (LOSS_TRIGGERS.includes(obs.trigger)) { set({ ...C(), mandate: 0 }); return finish(out); }
      }
      // campaign days follow the engine's; acts close in order even if the controller skipped days
      while (C().day < st.day) {
        const cur = actDef(C().act); const next = L.actForDay(C().day + 1);
        if (next.id !== cur.id && cur.index >= 1 && cur.index <= 3) closeAct(out, cur.id);
        if (C().day === RESPONSE_END) { closeAct(out, 'act4'); beat(out, 'beat.reversal-4'); out.push({ type: 'interlude', fromDay: RESPONSE_END + 1, toDay: EPILOGUE_DAY }); }
        const before = C().meters.cred;
        set(L.stepDay(C()));
        credSync(out, before);
        if (C().act !== cur.id) out.push({ type: 'act', id: C().act, index: actDef(C().act).index });
      }
      if (!C().mandate) return finish(out);
      for (const [id, day] of DAY_BEATS) if (st.day >= day) beat(out, id);
      expireIncidents(out);
      if (st.blocked) return out;
      openIncidents(out);
      worldMoves(out);
      const ch = dueChapter();
      if (ch) offerChapter(out, ch);                     // the day's decisions are still queued behind the chapter
      else if (st.early || st.day >= LAST_DAY) return finish(out);
      if (st.early) return out;
      // story decisions: the runner paces them (decisionsForDay); the engine fires what is queued on the next step
      st.awaiting = st.awaiting.filter((a) => st.day - a.day <= 4);                 // the engine dropped it; move on
      if (st.lastEventDay < st.day) {
        // what is on the desk now is answered before the next step (the engine waits for it); what is queued and has
        // not fired yet counts against today's share, so a day never brings more than MAX_DECISIONS_PER_DAY
        const queued = Math.max(0, st.awaiting.length - (obs.pending ?? 0));
        const room = Math.min(decisionsForDay(st.day), MAX_DECISIONS_PER_DAY - queued);
        for (let k = 0; k < room; k++) {
          const ev = nextEvent(); if (!ev) break;
          st.fired.push(ev.id); st.awaiting.push({ id: ev.id, day: st.day }); st.lastEventDay = st.day; out.push({ type: 'triggerEvent', id: ev.id, delay: 0 });
        }
      }
      return out;
    },

    /** The controller's hour clock between ticks: closes incidents whose time has run out. Returns commands. */
    onClock(hour) {
      const out = [];
      if (st.phase !== 'running' || !Number.isFinite(hour)) return out;
      st.hour = Math.max(st.hour, hour);
      expireIncidents(out);
      return out;
    },

    /** What the engine shows of the narrative (view.info): kept for the HUD's Two Curves and for the ending. */
    observe(info) {
      if (!info?.narrative) return;
      const prev = C().engine ?? { peak: 0 };
      set({ ...C(), engine: { belief: info.narrative.mean ?? 0, peak: Math.max(prev.peak ?? 0, info.narrative.max ?? 0, info.narrative.peak ?? 0), harm: L.engineHarmIndex(info.harm, st.popM), raw: info.harm ? { ...info.harm } : null } });
    },

    /**
     * Feed the engine's outbox. When an out-of-band verification completes in the engine (three days after it was
     * ordered) the result is certain: the campaign's assessment of that system becomes what it really is.
     */
    onSimEvents(events) {
      const verified = [];
      for (const e of events ?? []) {
        if (!e || e.type !== 'infoVerified' || !SYSTEM_IDS.includes(e.feed)) continue;
        const s = C(); const entry = s.integrity[e.feed];
        set({ ...s, integrity: { ...s.integrity, [e.feed]: integrityTransition(entry, { event: 'verify', day: st.day, reading: READING[entry.truth] }, e.feed) } });
        // what the engine's certain answer was; a system it found compromised may be isolated and rebuilt whatever
        // the campaign's own (noisy, possibly older) assessment says
        st.flags[`bad.${e.feed}`] = e.status === 'compromised' ? 1 : 0;
        verified.push({ sys: e.feed, purged: e.purged ?? 0, status: e.status ?? null });
      }
      return { verified };
    },

    /**
     * The player answered a story decision. The engine has already applied its side of the choice (toSimEventDef);
     * this records the campaign side. Returns { ok, evidence, commands }.
     */
    onDecision(eventId, choiceId) {
      const ev = EVENT_BY_ID[eventId]; const c = ev?.choices.find((x) => x.id === choiceId);
      if (!c || C().done[eventId]) return { ok: false, evidence: [], commands: [] };
      if (!st.fired.includes(eventId)) st.fired.push(eventId);
      st.awaiting = st.awaiting.filter((a) => a.id !== eventId);
      const had = C().evidence.length; const out = [];
      set(L.applyChoice(C(), ev, choiceId));
      if (c.effects.some((e) => e.op === 'statement' && e.stance === 'deny') && C().variant === 'f') out.push(action('cyber.dir.denial-feeds'));
      foundCheck(out);
      return { ok: true, evidence: C().evidence.slice(had), commands: out };
    },

    /** Decisions that were sent but never put to the player (a save from before v0.5.4): those whose days are not over may be asked again. */
    withdraw(ids) { st.fired = st.fired.filter((id) => !ids.includes(id)); st.awaiting = st.awaiting.filter((a) => !ids.includes(a.id)); },

    /** A chapter was played. result = what playCaseFile resolved to ({ endingId, effects }). Returns commands. */
    onChapterResult(chapterId, result, isDelegated = false) {
      const out = [];
      if (!PLAN_BY_ID[chapterId] || has(C().chapters, chapterId)) return out;
      const effects = result?.effects ?? [];
      set(L.applyChapterResult(C(), chapterId, result?.endingId ?? 'unknown', effects));
      if (endingNode(chapterId, result?.endingId) || isDelegated) out.push(action(chapterActionId(result.endingId, isDelegated)));
      for (const { key } of effects) { const [head, sys, event] = key.split('.'); if (head === 'sys' && event === 'downtime') out.push(action('info.downtime', { feed: sys }, true)); }
      const said = effects.find((e) => e.key.startsWith('say.'));
      if (said) out.push({ type: 'statement', stance: said.key.slice(4), conf: said.value, ledger: effects.some((e) => e.key === 'stmt.ledger' && e.value) });
        if (st.blocked === chapterId) st.blocked = null;
      if (chapterId === ch1.id) { beat(out, 'beat.title'); out.push({ type: 'act', id: 'act1', index: 1 }); }
      foundCheck(out);
      if (!C().mandate) finish(out);
      return out;
    },

    /** Delegate an optional chapter (4, 5, 6): the deputy's outcome is applied. Returns commands, or [] if not optional. */
    delegateChapter(chapterId) {
      const plan = PLAN_BY_ID[chapterId];
      if (!plan?.optional || has(C().chapters, chapterId)) return [];
      return api.onChapterResult(chapterId, { endingId: plan.skip.endingId, score: 0, effects: plan.skip.effects }, true);
    },

    // ---- levers, incidents, statements ----

    /** Levers with their availability now (cooldown, people, funds, a commitment that unlocks them). */
    availableLevers() {
      return LEVERS.map((lv) => { const a = L.leverAvailable(C(), lv.id); return { id: lv.id, cat: lv.cat, cost: { ...lv.cost }, channel: lv.channel ?? null, ok: a.ok, reason: a.reason ?? null, unlockedBy: COMMIT_UNLOCKS[lv.id] ?? null }; });
    },

    /**
     * Pull a lever. `target` is a system id for a verify lever aimed at a system, or { real, salt } for one case claim.
     * Returns { ok, reason?, result?, evidence, commands }. A verification's reading comes at once and may be wrong
     * (the channel's sensitivity and specificity); the engine's own verification is ordered too and is certain when
     * it lands three days later.
     */
    useLever(leverId, target) {
      const lv = LEVER_BY_ID[leverId]; const had = C().evidence.length;
      if (!lv || st.phase !== 'running') return { ok: false, reason: 'unknown', evidence: [], commands: [] };
      const r = L.useLever(C(), leverId, target);
      if (!r.result.ok) return { ok: false, reason: r.result.reason, evidence: [], commands: [] };
      set(r.state);
      const out = [action(`cyber.${leverId}`)];
      if (lv.channel && typeof target === 'string') verifyCommands(out, target);
      if (lv.tool === 'downtime' && SYSTEM_IDS.includes(target)) {
        const s = C(); set({ ...s, integrity: { ...s.integrity, [target]: integrityTransition(s.integrity[target], { event: 'downtime', day: st.day }, target) }, flags: { ...s.flags, paper_mode: 1 } });
        out.push(action('info.downtime', { feed: target }, true));
      }
      const stmt = lv.effects.find((e) => e.op === 'statement');
      if (stmt) { out.push({ type: 'statement', stance: stmt.stance, conf: stmt.conf ?? 0.5, ledger: false }); if (stmt.stance === 'deny' && C().variant === 'f') out.push(action('cyber.dir.denial-feeds')); }
        for (const [id, rec] of Object.entries(st.incidents)) {
        if (rec.outcome || st.hour >= rec.deadline || !INCIDENT_BY_ID[id].levers.includes(leverId) || rec.used.includes(leverId)) continue;
        rec.used.push(leverId);
        if (rec.used.length >= rec.need) closeIncident(out, id, true);
      }
      foundCheck(out);
      return { ok: true, result: r.result, evidence: C().evidence.slice(had), commands: out };
    },

    /**
     * Isolate a system the commander believes compromised (or that an incident has put in doubt): it stops feeding the
     * picture and stops being a liability, at the price of its function. Engine twin: info.contain.
     */
    containSystem(sys) {
      const e = C().integrity[sys];
      if (!e || st.phase !== 'running' || (e.assessed !== 'compromised' && !st.flags[`bad.${sys}`])) return { ok: false, reason: 'not assessed compromised', commands: [] };
      const s = C(); set({ ...s, integrity: { ...s.integrity, [sys]: { ...integrityTransition(e, { event: 'contain', day: st.day }, sys), assessed: 'degraded', assessedDay: st.day } } });
      return { ok: true, commands: [action('info.contain', { feed: sys }, true)] };
    },
    /** Rebuild a contained, degraded or paper-mode system from a clean state. Engine twin: info.restore. */
    restoreSystem(sys) {
      const e = C().integrity[sys];
      if (!e || st.phase !== 'running' || !(e.assessed === 'degraded' || e.offline || st.flags[`bad.${sys}`])) return { ok: false, reason: 'nothing to restore', commands: [] };
      st.flags[`bad.${sys}`] = 0;
      const s = C(); const next = integrityTransition({ ...e, offline: false }, { event: 'restore', day: st.day }, sys);
      set({ ...s, integrity: { ...s.integrity, [sys]: { ...next, assessed: next.truth === 'intact' ? 'trusted' : e.assessed, assessedDay: st.day, assumed: false } } });
      return { ok: true, commands: [action('info.restore', { feed: sys }, true)] };
    },

    /** Speak. stance: confirm | deny | verifying | silent; conf 0.5..1; opts.ledger shows the provenance ledger. */
    statement(stance, conf = 0.5, o = {}) {
      if (st.phase !== 'running' || !['confirm', 'deny', 'verifying', 'silent'].includes(stance)) return { ok: false, commands: [] };
      const out = []; say(out, stance, conf, o.ledger ? { ledger: true } : {});
      return { ok: true, commands: out };
    },

    // ---- the Evidence Board (campaign side; mirrored to the engine's board by commands) ----

    setAllocation(axisId, chips) {
      try { set(L.setAllocation(C(), axisId, chips)); } catch (e) { return { ok: false, reason: String(e.message), commands: [] }; }
      return { ok: true, commands: [action('board.setConfidence', { axis: axisId, chips: positive(chips) })] };
    },
    commit(axisId, optionId) {
      try { set(L.commit(C(), axisId, optionId)); } catch (e) { return { ok: false, reason: String(e.message), commands: [] }; }
      return { ok: true, commands: [action('board.setConfidence', { axis: axisId, chips: positive(C().board.alloc[axisId]) }), action('board.commit', { axis: axisId, option: optionId })] };
    },
    revoke(axisId) {
      if (!C().board.commits[axisId]) return { ok: false, reason: 'not committed', commands: [] };
      set(L.revoke(C(), axisId));
      return { ok: true, commands: [action('board.revoke', { axis: axisId })] };
    },

    /** What the HUD may show of the campaign: never the variant, a true system state or what a response was worth. */
    view() {
      const s = C();
      return {
        phase: st.phase, act: s.act, day: st.day, hour: st.hour, blocked: st.blocked, mode: s.mode, meters: { ...s.meters }, mandate: s.mandate,
        board: clone(s.board.alloc), commits: clone(s.board.commits), support: L.boardSupport(s),
        integrity: integrityView(s.integrity, st.day),
        evidence: s.evidence.map((id) => { const e = EVIDENCE_BY_ID[id]; return { id, grade: e.grade, prov: e.prov, via: e.via ?? null, src: e.src, act: e.act, title: e.title, text: e.text, weight: e.via ? feedWeight(s.integrity[e.via]) : 1 }; }),
        incidents: Object.entries(st.incidents).map(([id, r]) => ({ id, startHour: r.start, deadlineHour: r.deadline, used: [...r.used], need: r.need, outcome: r.outcome })),
        statements: s.statements.map(({ day, act, stance, conf, ledger }) => ({ day, act, stance, conf, ledger: !!ledger })),
        narrative: s.engine ? { belief: s.engine.belief, peak: s.engine.peak, harm: s.engine.harm } : null,
        levers: api.availableLevers(), chapters: Object.keys(s.chapters), reports: clone(st.reports),
      };
    },

    /**
     * The epilogue. `summary` is sim.summarize(game, world) (summary.info and summary.deaths are read; both optional).
     * Returns everything the after-action review shows; this is the first place the truth is named.
     */
    conclude(summary = {}) {
      const info = summary?.info ?? null;
      if (info) set({ ...C(), engine: { belief: info.narrative?.final ?? 0, peak: Math.max(C().engine?.peak ?? 0, info.narrative?.peak ?? 0), harm: L.engineHarmIndex(info.harm, info.popM > 0 ? info.popM : st.popM), raw: { ...info.harm } } });
      const d = summary?.deaths; const deathsRatio = d && d.counterfactual > 0 ? d.actual / d.counterfactual : 1;
      const r = L.conclude(C(), { deathsRatio });
      st.phase = 'done';
      const v = r.variant; const s = r.state; const found = s.evidence.map((id) => EVIDENCE_BY_ID[id]);
      const card = (e) => ({ id: e.id, act: e.act, grade: e.grade, prov: e.prov, title: e.title });
      return {
        ending: r.ending, tone: r.ending.tone, score: r.score,
        truth: { id: v.id, code: v.code, name: v.name, logline: v.logline, answers: { ...v.truth }, actor: v.actor ?? null, reveal: v.reveal, fingerprint: v.fingerprint },
        board: { final: clone(s.board.alloc), commits: r.state.commitResults ?? [], score: r.board, history: clone(s.board.history), calibration: r.board.calibration, wrongCommits: s.wrongCommits ?? 0 },
        statements: r.statements, tools: r.tools, checkpoints: clone(st.reports),
        integrity: r.integrity,
        clues: found.filter((e) => e.roles[v.id] === 'clue').map(card),
        herrings: found.filter((e) => e.roles[v.id] === 'herring').map((e) => ({ ...card(e), debunk: e.debunk ?? null })),
        missed: L.cluesFor(v.id).filter((e) => !s.evidence.includes(e.id)).map(card),
        incidents: Object.entries(st.incidents).map(([id, rec]) => ({ id, outcome: rec.outcome ?? 'open', nature: INCIDENT_BY_ID[id].nature[v.id] })),
        fates: r.fates, meters: { ...s.meters }, ctx: r.ctx,
        engine: info ? { pathogenPresent: !!info.pathogenPresent, fabricated: info.fabricated ?? 0, purged: info.purged ?? 0, stillInCounts: info.stillInCounts ?? 0, harm: { ...info.harm }, narrative: { ...info.narrative }, deaths: d?.actual ?? null } : null,
        found: st.flags.found ?? null, heeded: !!st.flags.heeded,
        sting: r.sting, stings: STINGS, beats: ['beat.reveal'],
        unlocks: { variant: { id: v.id, code: v.code, name: v.name }, archive: ARCHIVE.afterCompletion, replay: true },
      };
    },
  };
  return api;
}

const positive = (chips) => Object.fromEntries(Object.entries(chips ?? {}).filter(([, n]) => n > 0));

export { EVENTS as RUNNER_EVENTS };
