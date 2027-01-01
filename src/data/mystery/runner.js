// Binding of 「未明」 to the simulation engine (docs/SIM_API.md §14), and the campaign runner.
//
//   const { config, content } = buildMysteryConfig(seed);          // complete createGame config for the hidden package
//   const game   = sim.createGame(world, config);
//   const runner = createMysteryRunner({ seed });                   // same seed → same hidden package
//   for (const c of runner.begin()) perform(c);                     // beats, the first chapter
//   each day:  sim.step(game, world);
//              runner.onSimEvents(sim.drainOutbox(game));           // evidence found by surveillance reaches the Board
//              for (const c of runner.tick({ day, ended, trigger, pending })) perform(c);
//   decisions: sim.resolveDecision(...); runner.onDecision(eventId, choiceId)
//   chapters:  playCaseFile(app, CHAPTER_BY_ID[c.id], { vars: c.vars, embedded: true }) → runner.onChapterResult(c.id, result)
//   the end:   runner.conclude(sim.summarize(game, world)) → everything the epilogue shows
//
// The runner is a pure state machine: no DOM, no clock, no randomness, no import of the engine. It never calls the
// engine; it returns COMMANDS (plain objects) and the game controller performs them:
//   { type: 'beat', id }                              play a cinematic beat (BEATS)
//   { type: 'act', id, index }                        an act begins (HUD title card)
//   { type: 'chapter', id, vars, optional, skipNote } launch a Case File chapter; the runner blocks until its result
//   { type: 'triggerEvent', id, delay }               sim.triggerEvent(game, world, id, { delay })
//   { type: 'applyHook', hook, strength }             sim.applyHook(game, world, { hook, strength })
//   { type: 'action', action }                        sim.applyAction(game, world, action)     (board.* mirror)
//   { type: 'checkpoint', act, entry }                an act closed: calibration entry for the HUD
//   { type: 'revealBoard' }                           sim.revealBoard(game, world): the engine judges the commitments (sent once, just before the epilogue)
//   { type: 'epilogue' }                              stop stepping; call runner.conclude(summary)
// Its state (`runner.state`) is plain JSON and can be saved and passed back as `opts.state`.
import { T } from './helpers.js';
import { TRUTH_PACKAGES, PACKAGE_BY_ID } from './packages.js';
import { HYPOTHESIS_AXES, BOARD_RULES, TARGETED_ACTIONS } from './board.js';
import { EVIDENCE, EVIDENCE_BY_ID } from './evidence.js';
import { STINGS } from './endings.js';
import { START_ISO, ACTS, BEATS } from './beats.js';
import { EVENTS_EARLY } from './events-early.js';
import { EVENTS_LATE } from './events-late.js';
import { EVENTS_FILL } from './events-fill.js';
import * as L from './logic.js';

const EVENTS = [...EVENTS_EARLY, ...EVENTS_LATE, ...EVENTS_FILL];
const EVENT_BY_ID = Object.fromEntries(EVENTS.map((e) => [e.id, e]));
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/** Last day of the campaign: the engine times out here and the after-action review opens. */
export const LAST_DAY = ACTS[ACTS.length - 1].days[1];
/** First day of acts I..V, in the shape the engine's board wants (`rules.actDays`). */
export const ACT_DAYS = ACTS.filter((a) => a.index >= 1 && a.index <= 5).map((a) => a.days[0]);

/**
 * When each Case File chapter is offered. Chapters 4 and 6 are optional side-chapters: the commander may send the
 * deputy instead (runner.skipChapter). `skip` is what then happens: the evidence still reaches the Board (it is granted
 * with the chapter's id as source), a middling outcome is recorded, and nothing that depends on the commander's own
 * hands (proof, a protected source) is gained.
 */
export const CHAPTER_PLAN = [
  { id: 'cf.wm-01-bed-seven', act: 'prologue', day: 0, optional: false },
  { id: 'cf.wm-02-seven-histories', act: 'act1', day: 9, optional: false },
  { id: 'cf.wm-03-second-point', act: 'act2', day: 24, optional: false },
  { id: 'cf.wm-04-manifest', act: 'act2', day: 33, optional: true,
    skip: { endingId: 'skipped', effects: [{ key: 'flag.ship_held_conditional', value: 1 }, { key: 'flag.ch4_delegated', value: 1 }] },
    skipNote: T('恩沃蘇代你登船。她的報告在隔天早上放上證據板：採了什麼、沒採到什麼，一行一行寫清楚。',
      'Nwosu boards in your place. Her report is on the Evidence Board the next morning: what was sampled and what was not, line by line.',
      'ンウォスがあなたの代わりに乗船する。翌朝、彼女の報告がエビデンス・ボードに載る。採れたものと採れなかったものが、一行ずつ書かれている。') },
  { id: 'cf.wm-05-notebook', act: 'act3', day: 66, optional: false },
  { id: 'cf.wm-06-quiet-protocol', act: 'act3', day: 82, optional: true,
    skip: { endingId: 'skipped', effects: [{ key: 'flag.brandao_protected', value: 1 }, { key: 'flag.ch6_delegated', value: 1 }] },
    skipNote: T('恩沃蘇替你去了渡輪。她帶回一份文件，沒有帶回名字。「他很害怕，」她說，「我答應他，名字只到我為止。」',
      'Nwosu takes the ferry for you. She brings back a document and no name. "He is frightened," she says. "I promised him the name stops with me."',
      'ンウォスが代わりにフェリーに乗った。持ち帰ったのは文書が一つ。名前はない。「彼は怯えています」と彼女は言う。「名前は私のところで止める、と約束しました」') },
  { id: 'cf.wm-07-one-shot', act: 'act4', day: 118, optional: false },
  { id: 'cf.wm-08-hearing', act: 'act5', day: 171, optional: false },
];
const PLAN_BY_ID = Object.fromEntries(CHAPTER_PLAN.map((c) => [c.id, c]));
export const OPTIONAL_CHAPTER_IDS = CHAPTER_PLAN.filter((c) => c.optional).map((c) => c.id);

/** Engine end triggers that mean the commander was removed (the campaign's mandate is lost). */
export const LOSS_TRIGGERS = ['catastrophe', 'mandate', 'collapse', 'ruin', 'no_confidence', 'split', 'resigned'];

// ---- engine configuration ---------------------------------------------------------------------------------------

/** The hidden ScenarioDef of a package (SIM_API §14.6). `getView` shows `diseasex` and no parameters. */
export function scenarioFor(pkgId) {
  const p = PACKAGE_BY_ID[pkgId];
  return { id: `mys-${p.id}`, ...p.sim, hidden: true, publicId: 'diseasex', truth: { ...p.truth }, tools: { ...p.tools } };
}

/** The Evidence Board in the engine's BoardDef shape (§14.8). `role` selects which evidence exists in this world. */
export function boardDefFor(pkgId) {
  // deferVerdicts (§15.1): the engine judges no commitment at the act boundaries. Everything is settled once, at the
  // epilogue (the `revealBoard` command), which is when the campaign settles its own side.
  return { axes: HYPOTHESIS_AXES, rules: { ...BOARD_RULES, actDays: ACT_DAYS }, evidence: EVIDENCE, targeted: TARGETED_ACTIONS, role: pkgId, deferVerdicts: true };
}

/**
 * A complete `createGame(world, config)` configuration for one run.
 *   opts: { pkg?, exclude?, difficulty?, doctrine?, events? (default true), aftermath?, coreEvents? (default false) }
 * Returns { pkg, config, content }:
 *   pkg     the hidden package id. For the controller and the save file only: never render it before the epilogue.
 *   config  pass to createGame as is.
 *   content the definition blocks alone, for sim.deserialize(str, content) / attachContent.
 */
export function buildMysteryConfig(seed, opts = {}) {
  const pkg = opts.pkg && PACKAGE_BY_ID[opts.pkg] ? opts.pkg : L.pickTruthPackage(seed, opts);
  const content = { board: boardDefFor(pkg), extraEvents: opts.events === false ? [] : EVENTS.map(L.toSimEventDef) };
  const config = {
    seed: String(seed ?? '0'), mode: 'global', startISO: START_ISO, maxDays: LAST_DAY,
    scenario: scenarioFor(pkg),
    flagPrefix: 'mys',
    meters: [
      { id: 'heat', init: L.METER_START.heat, good: 'low', nameKey: 'mystery.meter.heat' },
      { id: 'morale', init: L.METER_START.morale, good: 'high', nameKey: 'mystery.meter.morale' },
    ],
    // the story supplies every decision (40 to 48 a run, in its own voice): the engine's built-in events stay off
    coreEvents: opts.coreEvents ?? false,
    pacing: { maxEventsPerDay: 1 },
    // if the outbreak burns out early the world keeps turning until the hearing: the questions outlast the curve
    aftermath: opts.aftermath ?? { days: 180 },
    ...content,
  };
  if (opts.difficulty) config.difficulty = opts.difficulty;
  if (opts.doctrine) config.doctrine = opts.doctrine;
  return { pkg, config, content };
}

// ---- the runner -------------------------------------------------------------------------------------------------

const actForDay = (day) => {
  let id = 'act1';
  for (const a of ACTS) if (a.index >= 1 && a.index <= 5 && day >= a.days[0]) id = a.id;
  return id;
};
const actDef = (id) => ACTS.find((a) => a.id === id);
/** Beats tied to the calendar: [beat, act, first day]. Others are tied to chapters and commitments (see below). */
const DAY_BEATS = [['beat.second-point', 'act2', 22], ['beat.reversal-1', 'act2', 57], ['beat.fracture', 'act3', 61], ['beat.reversal-2', 'act3', 107]];
const BEAT_IDS = new Set(BEATS.map((b) => b.id));

export const RUNNER_VERSION = 1;
/** Minimum days between two story decisions. */
export const EVENT_GAP = 3;          // the usual least wait between two decisions, in days
export const EVENT_GAP_MIN = 2;      // only when a decision's window is about to close
export const EVENT_GAP_MAX = 8;      // never wait longer than this while a decision is open
/**
 * Decisions an overfull act may leave out, by seed (at least a quarter of an act's are always kept). None of them carries
 * evidence, and every flag they set has a reading for "never came up" elsewhere in the story.
 */
export const LIGHT_EVENTS = ['mev.naming', 'mev.hcw-fear', 'mev.qureshi-first', 'mev.whitlock-offer', 'mev.commit-pressure', 'mev.quarantine-length', 'mev.dockers-strike',
  'mev.ship-crew', 'mev.whitlock-brief', 'mev.miracle'];

/**
 * Create a runner. opts: { seed, pkg?, exclude?, state? }.
 * With `state` (a value previously read from runner.state) the run resumes exactly where it stopped.
 */
export function createMysteryRunner(opts = {}) {
  const st = opts.state ? JSON.parse(JSON.stringify(opts.state)) : {
    v: RUNNER_VERSION, phase: 'new', day: 0, blocked: null, queue: [], fired: [], beats: [], lastEventDay: -99,
    early: null, campaign: L.createCampaignState(opts.seed, opts),
  };
  const C = st.campaign;
  const beat = (out, id) => { if (BEAT_IDS.has(id) && !st.beats.includes(id)) { st.beats.push(id); out.push({ type: 'beat', id }); } };
  const hooksOf = (list) => list.map((h) => ({ type: 'applyHook', hook: h.hook, strength: h.x }));

  function offerChapter(out, id) {
    const plan = PLAN_BY_ID[id];
    if (id === 'cf.wm-07-one-shot') beat(out, 'beat.one-shot');
    if (id === 'cf.wm-08-hearing') beat(out, 'beat.hearing');
    st.blocked = id; st.lastEventDay = st.day;         // a chapter is a decision too: the next event keeps its distance
    out.push({ type: 'chapter', id, vars: L.packageVars(C.pkg), embedded: true, optional: plan.optional, ...(plan.optional ? { skipNote: plan.skipNote } : {}) });
  }

  function enterAct(out, id) {
    if (C.act === id) return;
    const prev = actDef(C.act);
    if (prev && prev.index >= 1 && prev.index <= 5) out.push({ type: 'checkpoint', act: prev.id, entry: L.checkpoint(C, prev.id) });
    C.act = id;
    out.push({ type: 'act', id, index: actDef(id).index });
    if (id === 'act1') beat(out, 'beat.board');
  }

  /** Chapters whose day has come (or, once the engine has stopped, every remaining spine chapter), in plan order. */
  function dueChapter() {
    for (const plan of CHAPTER_PLAN) {
      if (has(C.chapters, plan.id)) continue;
      if (st.early) { if (!plan.optional) return plan.id; continue; }
      if (st.day >= plan.day) return plan.id;
      return null;                                   // plan order is play order: never jump ahead
    }
    return null;
  }

  /**
   * Pacing. Decisions are spread over the act instead of fired as soon as their windows open: the wait before the
   * next one is the days left in the act divided by the decisions still to come (between EVENT_GAP and EVENT_GAP_MAX
   * days). A decision whose window is about to close goes first and may come after EVENT_GAP_MIN days, so that
   * nothing authored is lost to the calendar. Among the open ones the earliest deadline wins, then the id.
   */
  function nextEvent() {
    const slots = st.fired.map((id) => EVENT_BY_ID[id]?.trigger?.slot).filter(Boolean);
    const [start, end] = actDef(C.act).days;
    // An act with more decisions than it has room for (one every EVENT_GAP days, chapters included) leaves some of
    // its lighter ones out. Which ones depends on the seed, so two runs of the same act do not ask the same questions.
    st.thinned = st.thinned ?? {};
    if (!st.thinned[C.act]) {
      const cand = new Set(); const light = [];
      for (const ev of EVENTS) {
        if (!L.eventEligible(ev, C, { fired: st.fired, slots })) continue;
        cand.add(ev.trigger?.slot ?? ev.id); if (LIGHT_EVENTS.includes(ev.id)) light.push(ev.id);
      }
      const room = Math.floor((end - start + 1) / EVENT_GAP) - CHAPTER_PLAN.filter((c) => c.act === C.act).length;
      const n = Math.max(0, Math.min(cand.size - room, light.length - Math.ceil(light.length / 4)));
      const rank = (id) => L.hashSeed(`${C.seed}:${id}`);
      st.thinned[C.act] = light.sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : 1)).slice(0, n);
    }
    const out = st.thinned[C.act];
    const EVENTS_IN = EVENTS.filter((ev) => !out.includes(ev.id));
    const deadline = (ev) => (ev.trigger?.day ? Math.min(ev.trigger.day[1], end) : end);
    const order = (a, b) => deadline(a) - deadline(b) || (a.id < b.id ? -1 : 1);
    const open = EVENTS_IN.filter((ev) => L.eventEligible(ev, C, { day: st.day, fired: st.fired, slots })).sort(order);
    if (!open.length) return null;
    const since = st.day - st.lastEventDay;
    // still to come in this act: open now or later, one per slot
    const coming = new Set();
    for (const ev of EVENTS_IN) {
      if (deadline(ev) < st.day) continue;
      if (L.eventEligible(ev, C, { fired: st.fired, slots })) coming.add(ev.trigger?.slot ?? ev.id);
    }
    // would anything be lost if the open decisions came EVENT_GAP days apart from here on?
    const first = Math.max(st.day, st.lastEventDay + EVENT_GAP);
    const urgent = open.some((ev, i) => first + EVENT_GAP * i > deadline(ev));
    // leave room before a chapter that is about to open, and never ask anything the day before one
    const ch = CHAPTER_PLAN.find((c) => !has(C.chapters, c.id));
    if (ch && ch.day - st.day === 1) return null;
    if (urgent) return since >= EVENT_GAP_MIN ? open[0] : null;
    if (ch && ch.day > st.day && ch.day - st.day < EVENT_GAP) {
      const after = ch.day + EVENT_GAP;                // unless waiting until after it would lose something
      return since >= EVENT_GAP_MIN && ch.day - st.day >= EVENT_GAP_MIN && open.some((ev, i) => after + EVENT_GAP * i > deadline(ev)) ? open[0] : null;
    }
    const gap = Math.max(EVENT_GAP, Math.min(EVENT_GAP_MAX, Math.floor((end - st.day + 1) / (coming.size + 1))));
    return since >= gap ? open[0] : null;
  }

  function finish(out) {
    if (st.phase === 'epilogue' || st.phase === 'done') return out;
    const last = actDef(C.act);
    if (last && last.index >= 1 && last.index <= 5 && !C.checkpoints.some((c) => c.act === last.index)) out.push({ type: 'checkpoint', act: last.id, entry: L.checkpoint(C, last.id) });
    st.phase = 'epilogue';
    out.push({ type: 'revealBoard' }, { type: 'epilogue' });
    return out;
  }

  const api = {
    get state() { return st; },
    get phase() { return st.phase; },
    get act() { return C.act; },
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
     * Once per simulated day, after sim.step. obs: { day, ended?, trigger?, pending? } where `pending` is the number of
     * decisions waiting for the player (no story event is fired on top of one). Returns commands.
     */
    tick(obs = {}) {
      const out = [];
      if (st.phase !== 'running') return out;
      if (Number.isFinite(obs.day)) st.day = Math.max(st.day, Math.floor(obs.day));
      if (obs.ended && !st.early) {
        st.early = { day: st.day, trigger: obs.trigger ?? null };
        if (LOSS_TRIGGERS.includes(obs.trigger)) { C.mandate = 0; return finish(out); }
      }
      if (st.blocked) return out;
      if (!st.early) {
        const want = actForDay(st.day);
        // acts are entered in order, so every checkpoint is taken even if the controller skipped days
        while (C.act !== want) { const cur = actDef(C.act).index; enterAct(out, ACTS.find((a) => a.index === cur + 1).id); }
        for (const [id, act, day] of DAY_BEATS) if (st.day >= day && actDef(C.act).index >= actDef(act).index) beat(out, id);
      }
      const ch = dueChapter();
      if (ch) { offerChapter(out, ch); return out; }
      if (st.early || st.day >= LAST_DAY) return finish(out);
      if (!(obs.pending > 0)) {
        const ev = nextEvent();
        if (ev) { st.fired.push(ev.id); st.lastEventDay = st.day; out.push({ type: 'triggerEvent', id: ev.id, delay: 0 }); }
      }
      return out;
    },

    /** Feed the engine's outbox: evidence found by surveillance, teams and the laboratory is pinned to the campaign Board. */
    onSimEvents(events) {
      const got = [];
      for (const e of events ?? []) if (e && e.type === 'evidence' && typeof e.evidence === 'string') got.push(...L.applyEffects(C, [{ op: 'evidence', id: e.evidence }]).evidence);
      L.drainSimQueue(C);
      return got;
    },

    /**
     * The player answered a story decision. The engine has already applied the engine-side effects of the choice
     * (toSimEventDef); this records the campaign side: meters, flags, evidence, cast. Returns { ok, evidence, cast }.
     */
    onDecision(eventId, choiceId) {
      const ev = EVENT_BY_ID[eventId]; const c = ev?.choices.find((x) => x.id === choiceId);
      if (!c) return { ok: false, evidence: [], cast: [] };
      if (!st.fired.includes(eventId)) st.fired.push(eventId);
      const r = L.applyEffects(C, c.effects);
      L.drainSimQueue(C);                              // the engine ran these hooks itself (the `sim` effect op)
      return { ok: true, evidence: r.evidence, cast: r.cast };
    },

    /** Decisions that were sent but never put to the player (a save from before v0.5.4): those whose days are not over may be asked again. */
    withdraw(ids) { st.fired = st.fired.filter((id) => !ids.includes(id)); },

    /** A chapter was played. result = what playCaseFile resolved to. Returns commands (hooks, beats). */
    onChapterResult(chapterId, result) {
      const out = [];
      if (!PLAN_BY_ID[chapterId] || has(C.chapters, chapterId)) return out;
      const r = L.applyChapterResult(C, chapterId, result);
      L.drainSimQueue(C);
      out.push(...hooksOf(r.sim));
      if (st.blocked === chapterId) st.blocked = null;
      if (chapterId === 'cf.wm-01-bed-seven') { beat(out, 'beat.title'); enterAct(out, 'act1'); }
      if (chapterId === 'cf.wm-07-one-shot') beat(out, C.flags.decisive_hit > 0 ? 'beat.reveal' : 'beat.no-reveal');
      if (chapterId === 'cf.wm-08-hearing' && C.mandate) beat(out, 'beat.run-out');
      if (!C.mandate) finish(out);
      return out;
    },

    /** Decline an optional chapter: the deputy goes. Returns commands, or [] if the chapter is not optional. */
    skipChapter(chapterId) {
      const plan = PLAN_BY_ID[chapterId];
      if (!plan?.optional || has(C.chapters, chapterId)) return [];
      return api.onChapterResult(chapterId, { endingId: plan.skip.endingId, score: 0, effects: plan.skip.effects });
    },

    // ---- the Evidence Board (campaign side; every change is mirrored to the engine's board by a command) ----

    setAllocation(axisId, chips) {
      const r = L.setAllocation(C, axisId, chips);
      return { ...r, commands: r.ok ? [{ type: 'action', action: { type: 'board.setConfidence', axis: axisId, chips: positive(chips) } }] : [] };
    },
    commit(axisId, optionId) {
      const r = L.commit(C, axisId, optionId, C.act);
      if (!r.ok) return { ...r, commands: [] };
      const commands = [
        { type: 'action', action: { type: 'board.setConfidence', axis: axisId, chips: { [optionId]: BOARD_RULES.chips } } },
        { type: 'action', action: { type: 'board.commit', axis: axisId, option: optionId } },
      ];
      beat(commands, 'beat.conviction');
      return { ...r, commands };
    },
    revoke(axisId) {
      const r = L.revoke(C, axisId);
      return { ok: r.ok, reason: r.reason, commands: r.ok ? [{ type: 'action', action: { type: 'board.revoke', axis: axisId } }] : [] };
    },
    /** Targeted actions the standing commitments have unlocked (never says whether they will work). */
    availableActions() { return L.unlockedActions(C).map(({ effect, ...a }) => a); },
    /**
     * Buy a targeted action. The engine decides what it does from the hidden truth (`board.act`): the right tool
     * bends the curve, the wrong one is paid for and does nothing, or harms.
     */
    act(actionId, obs = {}) {
      const a = L.unlockedActions(C).find((x) => x.id === actionId);
      if (!a) return { ok: false, reason: 'locked', commands: [] };
      // The engine is the treasury: it charges the cost when `board.act` runs. Pass { funds, pc } (the engine's resources) to have
      // the purchase refused here when it cannot be paid; the campaign's own funds meter is a story gauge, not a gate.
      if (Number.isFinite(obs.funds) && (a.cost.funds ?? 0) > obs.funds) return { ok: false, reason: 'funds', commands: [] };
      if (Number.isFinite(obs.pc) && (a.cost.pc ?? 0) > obs.pc) return { ok: false, reason: 'pc', commands: [] };
      L.applyEffects(C, [{ op: 'add', v: 'funds', x: -(a.cost.funds ?? 0) }, { op: 'add', v: 'pc', x: -(a.cost.pc ?? 0) },
        { op: 'add', v: 'days', x: a.cost.days ?? 0 }, { op: 'flag', name: `act_${a.id.replace(/^ta\./, '').replace(/-/g, '_')}` }]);
      C.actions = [...(C.actions ?? []), { id: a.id, day: st.day }];
      // misguided measures are remembered by the story as well as by the curve
      if (a.tool === 'cull_nocomp') L.applyEffects(C, [{ op: 'flag', name: 'cull_nocomp' }]);
      if (a.tool === 'attribution_public') L.applyEffects(C, [{ op: 'flag', name: 'attributed_wrong' }]);
      if (a.id === 'ta.ivm') L.applyEffects(C, [{ op: 'flag', name: 'referred_ivm' }]);
      return { ok: true, commands: [{ type: 'action', action: { type: 'board.act', id: a.id } }] };
    },
    /** What the HUD may show of the campaign: never the package. */
    view() {
      return {
        phase: st.phase, act: C.act, day: st.day, blocked: st.blocked, meters: { ...C.meters }, mandate: C.mandate,
        board: JSON.parse(JSON.stringify(C.board)), commits: JSON.parse(JSON.stringify(C.commits)),
        evidence: C.evidence.map((id) => { const e = EVIDENCE_BY_ID[id]; return { id, grade: e.grade, src: e.src, act: e.act, title: e.title, text: e.text }; }),
        actions: api.availableActions(), chapters: Object.keys(C.chapters), checkpoints: C.checkpoints.length,
      };
    },

    /**
     * The epilogue. `summary` is sim.summarize(game, world) (deaths.actual / deaths.counterfactual are read), or
     * { deathsRatio } in a test. Returns everything the after-action review shows; this is the first place the
     * package is named.
     */
    conclude(summary) {
      const r = L.conclude(C, summary);
      st.phase = 'done';
      const pkg = PACKAGE_BY_ID[C.pkg];
      const found = C.evidence.map((id) => EVIDENCE_BY_ID[id]);
      return {
        ending: r.ending, tone: r.ending.tone,
        truth: { id: pkg.id, code: pkg.code, name: pkg.name, logline: pkg.logline, answers: { ...pkg.truth }, reveal: pkg.reveal, fingerprint: pkg.fingerprint },
        // the truth was established inside the story: by the decisive study, by its replication, or by proof built to
        // "Confirmed" some other way. False means the commander never knew, and the review is the first telling.
        revealed: (C.flags.decisive_hit ?? 0) > 0 || (C.flags.decisive_replicated ?? 0) > 0 || C.meters.proof >= BOARD_RULES.proofLevels.length - 1,
        board: { final: JSON.parse(JSON.stringify(C.board)), commits: JSON.parse(JSON.stringify(C.commits)), score: r.board, checkpoints: C.checkpoints, calibration: r.calibration, wrongCommits: C.wrongCommits },
        clues: found.filter((e) => e.roles[C.pkg] === 'clue').map((e) => ({ id: e.id, act: e.act, grade: e.grade, title: e.title })),
        herrings: found.filter((e) => e.roles[C.pkg] === 'herring').map((e) => ({ id: e.id, grade: e.grade, title: e.title, debunk: e.debunk ?? null })),
        missed: L.cluesFor(C.pkg).filter((e) => !C.evidence.includes(e.id)).map((e) => ({ id: e.id, act: e.act, grade: e.grade, title: e.title })),
        fates: r.fates, meters: { ...C.meters }, ctx: r.ctx,
        stings: [STINGS[C.pkg], STINGS.universal], beats: ['beat.aar', 'beat.sting'],
      };
    },
  };
  return api;
}

const positive = (chips) => Object.fromEntries(Object.entries(chips).filter(([, n]) => n > 0));

export { TRUTH_PACKAGES };
