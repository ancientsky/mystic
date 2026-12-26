// 「指揮中心」 Taiwan Command as a campaign plugin (docs/CAMPAIGN_API.md). The director: cold open, one act per
// epidemic phase, frontline Case Files offered at the right moments, scenario objectives, the ending and the cast.
// Pure logic: everything visible goes through ctx.queue / ctx.hud or through the injected `ui` (browser only).
import { counterfactualOf, homePopM } from '../counterfactual.js';
import { fieldEffects } from '../../data/taiwan/field.js';
import { REGION_CAST, castEpilogues } from '../../data/taiwan/events-regional/cast.js';
import { counterpartEpilogues } from '../../data/taiwan/events-coordination/cast.js';
import { SCENARIOS, POSTINGS, PHASES, REGION_PROFILES, FLAG_PREFIX, DEFAULT_SCENARIO, caseFileIds, scenarioById } from './scenarios.js';
import { clone, clamp, paragraphsOf, seriesOf } from './common.js';
import { T } from '../../ui/kit/dom.js';

/** Hard time-outs per scenario (days): a run is a story with an end, not an endless grind. */
/** Scenario id → last day, from the pack's rules. */
export const SPAN = Object.freeze(Object.fromEntries(SCENARIOS.map((x) => [x.id, x.start.maxDays])));
const TONES = new Set(['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic']);

export function cleanSetup(o = {}) {
  const scenario = scenarioById(o.scenario) ? o.scenario : null;
  const posting = POSTINGS.includes(o.posting) ? o.posting : 'central';
  return { scenario, posting };
}

function freshState(setup, seed) {
  return { v: 1, setup: { scenario: setup.scenario || DEFAULT_SCENARIO, posting: setup.posting }, seed: String(seed ?? ''), opened: false, act: -1, acts: [],
    cf: { next: 0, lastDay: -999, done: [], open: null }, obj: { settled: {} }, eggs: [], alertLevel: 0, alertDay: -999, chainFired: false, finished: false, result: null };
}
function restoreState(s, setup, seed) {
  const base = freshState(setup, seed);
  if (!s || typeof s !== 'object') return base;
  const num = (x, d) => (Number.isFinite(x) ? x : d);
  return {
    ...base, seed: typeof s.seed === 'string' ? s.seed.slice(0, 64) : base.seed, opened: !!s.opened, act: num(s.act, -1), acts: Array.isArray(s.acts) ? s.acts.filter((a) => a && Number.isFinite(a.phase) && Number.isFinite(a.day)).slice(0, 16) : [],
    cf: { next: clamp(num(s.cf?.next, 0), 0, 9), lastDay: num(s.cf?.lastDay, -999), open: typeof s.cf?.open === 'string' ? s.cf.open : null,
      done: Array.isArray(s.cf?.done) ? s.cf.done.filter((d) => d && typeof d.id === 'string').slice(0, 9).map((d) => ({ id: d.id, day: num(d.day, 0), delegated: !!d.delegated, endingId: typeof d.endingId === 'string' ? d.endingId : null, tone: TONES.has(d.tone) ? d.tone : null, score: num(d.score, 0), maxScore: num(d.maxScore, 0), grade: typeof d.grade === 'string' ? d.grade.slice(0, 3) : null })) : [] },
    eggs: Array.isArray(s.eggs) ? s.eggs.filter((x) => typeof x === 'string' && /^tw\.egg\.[a-z0-9_]{1,40}$/.test(x)).slice(0, 60) : [],
    obj: { settled: Object.fromEntries(Object.entries(s.obj?.settled && typeof s.obj.settled === 'object' ? s.obj.settled : {}).filter(([k, v]) => /^[a-z0-9_]{1,40}$/.test(k) && (v === 'done' || v === 'failed')).slice(0, 12)) },
    alertLevel: num(s.alertLevel, 0), alertDay: num(s.alertDay, -999), chainFired: !!s.chainFired, finished: !!s.finished, result: s.result && typeof s.result === 'object' ? s.result : null,
  };
}

/**
 * built    result of buildTaiwanContent()
 * ui       browser presenters or null (tests): { hud(model), stage, debrief(ctx, model) → next }
 */
export function createTaiwanPlugin({ built, seed, state: saved, ui = null, world = null }) {
  const scenario = built.scenario;
  const st = restoreState(saved, { scenario: scenario.id, posting: built.posting }, seed);
  st.setup = { scenario: scenario.id, posting: built.posting };
  const profile = REGION_PROFILES.find((r) => r.id === built.posting) || null;
  const offers = caseFileIds(scenario, built.posting, built.casefiles);     // [{ id, slot, when, gap }] from the pack
  const plan = offers.map((o) => o.id);
  const caseById = new Map(built.casefiles.map((c) => [c.id, c]));
  const endingById = new Map(built.endings.map((e) => [e.id, e]));
  const obShort = scenario.id.replace(/^tw\.sc\./, '');
  const objectives = scenario.objectives.map((o) => ({ id: o.id, tpl: `tw.ob.${obShort}.${o.id}`, text: o.text, rule: o.rule || {} }));
  let ctx = null; let destroyed = false; let offering = false;

  // ------------------------------------------------------------------ objectives
  const evalCond = (cond) => { try { return !!ctx.sim.api.evalCondition(ctx.sim.state, ctx.sim.world, cond); } catch { return false; } };
  /** status: 'done' | 'open' | 'failed' | 'note' (narrative only). `final` settles the levels on the last day. */
  function objectiveStatus(o, view, final) {
    const settled = st.obj.settled[o.id]; if (settled) return settled;          // the engine's own verdict (onDay)
    const r = o.rule;
    if (r.fail && evalCond(r.fail)) return 'failed';
    const ok = r.done ? evalCond(r.done) : false;
    if (r.hold) return final ? 'failed' : 'open';                                // n days in a row: the engine counts them
    if (r.days) return ok || final ? 'done' : 'holding';                         // survive until a given day
    return final ? (ok ? 'done' : 'failed') : ok ? 'holding' : 'slipping';       // judged on the last day
  }
  // ---- light scenes: at most six in a run, and room for at least two in a long one. The pack spaces them with the
  // `tw.lt.rest` flag (raised by each scene, lowered 24 days later); the campaign only holds or releases that flag.
  const LIGHT_MAX = 6;
  function paceLight(view) {
    if (view.ended || !ctx?.sim.applyEffects) return;
    const seen = (n) => evalCond({ flag: 'tw.lt.seen', op: '>=', x: n }); const resting = evalCond({ flag: 'tw.lt.rest' });
    if (seen(LIGHT_MAX)) { if (!resting) ctx.sim.applyEffects([{ op: 'flag', name: 'tw.lt.rest', x: 1 }], { source: 'pacing-light' }); return; }
    const span = plugin.config.start.maxDays || 365;
    const behind = span > 90 && ((view.day >= 45 && !seen(1)) || (view.day >= Math.min(120, span - 30) && !seen(2)));
    if (behind && resting) ctx.sim.applyEffects([{ op: 'flag', name: 'tw.lt.rest', x: 0 }], { source: 'pacing-light' });
  }
  let eggs = null;                                  // set in onStart (browser only)

  /** The engine settles the objectives it was given (extraObjectives); remember each verdict. */
  function trackObjectives(view, events) {
    for (const e of events || []) {
      if (e?.type !== 'objective' || (e.status !== 'done' && e.status !== 'failed')) continue;
      const o = objectives.find((x) => x.tpl === e.tpl); if (o) st.obj.settled[o.id] = e.status;
    }
  }
  const objectiveList = (view, final = false) => objectives.map((o) => ({ id: o.id, text: o.text, status: objectiveStatus(o, view, final) }));

  // ------------------------------------------------------------------ acts (one per epidemic phase)
  function enterAct(phase, view, announce) {
    st.act = phase; st.acts.push({ phase, day: view.day });
    if (!announce) return;
    const p = PHASES[phase]; if (!p) return;
    ctx.queue.titleCard({ kicker: T('taiwan.act.kicker', { n: st.acts.length }), title: p.name, sub: T(`taiwan.phase.${p.id}.sub`), seconds: 4.4,
      cine: st.acts.length > 1 ? { id: `act:taiwan-${p.id}`, ctx: { n: Math.min(4, st.acts.length), title: p.name } } : null });
    // the night the surge arrives, the posting's regional centre keeps its lights on
    { const nm = (profile || REGION_PROFILES[0])?.name; if (phase === 3 && nm) ctx.queue.beat({ id: 'set:night-shift', ctx: { centre: { zh: nm.zh, en: nm.en, ja: nm.ja } } }); }
    ctx.queue.beat({ id: `tw-act-${p.id}`, lines: [`taiwan.phase.${p.id}.line`], shots: actShots(phase), music: { mood: phase >= 4 && phase < 6 ? 'crisis' : phase >= 2 && phase < 6 ? 'tension' : phase >= 6 ? 'hope' : 'briefing', intensity: 0.45 } });
    ctx.queue.enqueue(() => { ui?.stage?.overview?.(); });
    ctx.hud.log({ key: 'taiwan.log.act', params: { name: p.name }, sev: phase >= 3 && phase <= 4 ? 'warn' : 'info', type: 'milestone' });
    ctx.save.autosave();
  }
  const seat = () => { const r = profile ? world?.regions?.[profile.id] : null; const c = r?.centre; return c && Number.isFinite(c.lat) ? c : { lat: 23.7, lon: 120.95 }; };
  function actShots(phase) {
    const s = seat();
    if (phase <= 1) return [{ lat: 25.08, lon: 121.23, distance: 1.5, seconds: 5 }, { lat: 23.7, lon: 120.95, distance: 2.35, seconds: 5 }];
    return [{ lat: s.lat, lon: s.lon, distance: 1.6, seconds: 5 }, { lat: 23.7, lon: 120.95, distance: 2.35, seconds: 5 }];
  }

  // ------------------------------------------------------------------ frontline Case Files
  function caseDue(view) {
    if (offering || st.cf.open || st.cf.next >= plan.length || view.ended) return false;
    const n = view.national; if (!n) return false;
    const i = st.cf.next;
    if (view.day - st.cf.lastDay < (offers[i].gap || 0)) return false;
    if (view.day - st.alertDay < 3) return false;                                   // not in the days after an alert change
    return evalCond(offers[i].when);
  }
  function offerCase(id, resume = false) {
    const def = caseById.get(id); if (!def) { st.cf.next++; return; }
    offering = true; st.cf.open = id;
    const region = profile && (def.tags || []).includes(`region-${profile.id.replace(/^tw_/, '')}`);
    ctx.queue.caseFile(def, { optional: !resume, kicker: T(region ? 'taiwan.cf.kickerHome' : 'taiwan.cf.kicker'), skipNote: 'taiwan.cf.delegated' }).then((result) => {
      offering = false;
      if (destroyed || !result) return;
      if (result.left) return;                                                      // the player quit mid-chapter: it resumes from the save
      const day = ctx.clock.day();
      st.cf.open = null; st.cf.next = Math.max(st.cf.next, plan.indexOf(id) + 1); st.cf.lastDay = day;
      if (result.delegated || result.unavailable || result.failed || result.aborted) {
        st.cf.done.push({ id, day, delegated: true, endingId: null, tone: null, score: 0, maxScore: 0, grade: null });
        ctx.hud.log({ key: 'taiwan.log.cfDelegated', params: { title: def.title }, sev: 'info', type: 'news' });
      }
      ctx.hud.refresh(); ctx.save.autosave();
    });
  }
  /** County a Case File happened in: nearest home node to its era coordinates. */
  function countyOf(def) {
    const nat = world?.national; const nodes = world?.countries || [];
    let best = null; let bd = Infinity;
    for (const c of nodes) {
      if (c.parent !== 'TWN') continue;
      const d = (c.lat - (def.era?.lat ?? 23.7)) ** 2 + (c.lon - (def.era?.lon ?? 121)) ** 2;
      if (d < bd) { bd = d; best = c.id; }
    }
    return best || nat?.nodes?.[0] || null;
  }

  // ------------------------------------------------------------------ the ending
  function conclude(summary) {
    const view = ctx.sim.view();
    const pack = endingById.get(summary.endingId);
    const flags = ctx.sim.state.flags || {};
    const nat = summary.national || {};
    const region = profile ? profile.id : null;
    const cast = castEpilogues(flags, region).map((c) => ({ ...c, role: REGION_CAST.find((x) => x.id === c.id)?.role || null }));
    const counterparts = counterpartEpilogues(flags, region);
    return {
      kind: 'taiwan', campaignId: 'taiwan', scenarioId: scenario.id, scenarioTitle: scenario.title, posting: built.posting, postingName: profile?.name || null,
      endingId: String(summary.endingId || 'tw.end.quiet_endemic'), tone: TONES.has(summary.tone) ? summary.tone : 'bittersweet', trigger: summary.trigger || null,
      title: pack?.title || summary.title || summary.titleKey || 'taiwan.end.fallback.title', text: pack?.text || summary.epilogue || summary.epilogueKey || 'taiwan.end.fallback.text',
      days: view.day, span: plugin.config.start.maxDays || null, grade: summary.grade || null, score: Number.isFinite(summary.score) ? Math.round(summary.score) : null,
      stats: {
        deaths: nat.deaths ?? summary.deaths?.actual ?? 0, reportedDeaths: nat.reportedDeaths ?? 0, infections: nat.infections ?? 0, reportedCases: nat.reportedCases ?? 0,
        counterfactualDeaths: nat.counterfactualDeaths ?? summary.deaths?.counterfactual ?? null, deathsPerMillion: nat.deathsPerMillion ?? 0, hospOverloadDays: nat.hospOverloadDays ?? 0,
        vaxCoverage: nat.vaxCoverage ?? 0, trust: nat.trust ?? 0, economy: nat.minEconomy ?? nat.economy ?? 1, closedDays: nat.closedDays ?? 0, briefing: nat.briefing && typeof nat.briefing === 'object' ? { total: nat.briefing.total | 0, inPerson: nat.briefing.inPerson | 0, delegated: nat.briefing.delegated | 0 } : null, briefings: nat.briefings ?? 0, briefingsMissed: nat.briefingsMissed ?? 0,
        peakBurnout: nat.peakBurnout ?? 0, decisions: summary.stats?.decisions ?? 0, actions: summary.stats?.actions ?? 0,
      },
      meters: Object.entries(nat.meters || {}).map(([id, value]) => ({ id, value: Math.round(value) })),
      objectives: objectiveList(view, true),
      acts: st.acts.map((a) => ({ phase: a.phase, day: a.day, name: PHASES[a.phase]?.name || null })),
      cases: st.cf.done.map((d) => ({ ...d, title: caseById.get(d.id)?.title || null })),
      cast, counterparts, series: seriesOf(summary), history: scenario.history || null,
      cf: counterfactualOf(summary, homePopM(ctx.sim.world, 'TWN')),
      meme: !!built.meme, ranked: !built.meme, memeDesc: built.meme ? built.memeDesc || null : null, eggs: Array.isArray(st.eggs) ? st.eggs.slice(-24) : [],
    };
  }

  const plugin = {
    id: 'taiwan', ownsEnding: true, briefing: false,
    nonCanon: built.meme ? { desc: built.memeDesc || null } : null,
    config: built.config,
    content: built.content,
    world: world ? () => world : undefined,
    model: null,                                    // set below: what the HUD parts read

    onStart(c, { restored }) {
      ctx = c;
      ui?.stage?.start(c, { restored, focus: seat() });
      if (ui?.eggs) { try { eggs = ui.eggs(c, { state: st, evalCond }); } catch (e) { console.warn('[taiwan] eggs', e); } }
      const view = c.sim.view();
      st.alertLevel = view.national?.alert?.level ?? 0;
      if (view.ended || st.finished) { finishNow(view); return; }
      if (restored) {
        if (st.act < 0) enterAct(view.national?.phase ?? 0, view, false);
        if (st.cf.open && caseById.has(st.cf.open)) offerCase(st.cf.open, true);      // a chapter left open resumes from its saved progress
        return;
      }
      // posting: a point of view, not a power — a small head start at home (docs/TAIWAN_BIBLE.md §5.2)
      if (profile) { try { c.sim.api.applyEffects?.(c.sim.state, c.sim.world, [{ op: 'add', v: 't.trust', x: 0.03, scope: 'region' }], { target: world?.regions?.[profile.id]?.seat || profile.counties[0], source: 'taiwan.posting' }); } catch { /* optional */ } }
      if (built.chainHead && !st.chainFired) { st.chainFired = true; c.sim.triggerEvent(built.chainHead, { delay: 2 }); }
      // cold open: title, the scenario's own briefing over the table, then the orders of the day
      c.queue.titleCard({ kicker: T('taiwan.open.kicker'), title: scenario.title, sub: scenario.tagline, seconds: 5 });
      c.queue.beat({ id: 'tw-open', lines: paragraphsOf(scenario.briefing), shots: [{ lat: 25.04, lon: 121.52, distance: 1.25, seconds: 7 }, { lat: seat().lat, lon: seat().lon, distance: 1.9, seconds: 7 }, { lat: 23.7, lon: 120.95, distance: 2.35, seconds: 6 }], music: { mood: 'briefing', intensity: 0.4 } });
      if (ui?.orders) c.queue.enqueue(() => ui.orders(c, plugin.model));
      c.queue.enqueue(() => { st.opened = true; enterAct(view.national?.phase ?? 0, c.sim.view(), false); c.hud.refresh(); c.save.autosave(); });
    },

    onDay(c, events) {
      ctx = c;
      const view = c.sim.view(); const n = view.national;
      if (st.finished) return;
      if (view.ended) { finishNow(view); return; }
      if (!n) return;
      const lv = n.alert?.level ?? 0;
      if (lv !== st.alertLevel) { if (lv > st.alertLevel && st.opened) c.queue.beat({ id: 'set:press-1400' }); st.alertLevel = lv; st.alertDay = view.day; }   // a raised alert is announced at 14:00
      for (const ev of events || []) if (ev?.type === 'decision' && /typhoon/.test(`${ev.eventId ?? ''} ${ev.id ?? ''} ${ev.key ?? ''}`)) { c.queue.beat({ id: 'set:typhoon' }); break; }
      trackObjectives(view, events);
      paceLight(view);
      eggs?.onDay(view); eggs?.onEvents?.(events);   // the cell broadcast: phones go off as the card or the line arrives
      if (n.phase !== st.act && st.opened) {
        // phases only move forward in the story, except that a second peak is its own act
        if (n.phase > st.act || (n.phase === 4 && st.act === 3)) enterAct(n.phase, view, true); else st.act = n.phase;
      }
      for (const ev of events || []) if (ev && ev.type === 'cast' && ev.who) c.hud.log({ key: 'taiwan.log.cast', params: {}, sev: 'info', type: 'news' });
      if (caseDue(view) && !c.queue.busy() && !view.pendingDecisions.length) offerCase(plan[st.cf.next]);
    },

    onCaseResult(c, caseId, result) {
      const def = caseById.get(caseId); if (!def || !result || result.aborted) return;
      const target = countyOf(def);
      const effects = fieldEffects(result.effects || []);
      let applied = false;
      if (effects.length && target) { try { applied = !!c.sim.api.applyEffects(c.sim.state, c.sim.world, effects, { target, source: `casefile:${caseId}` })?.ok; } catch (e) { console.warn('[taiwan] case effects', e); } }
      st.cf.done.push({ id: caseId, day: c.clock.day(), delegated: false, endingId: result.endingId || null, tone: TONES.has(result.tone) ? result.tone : null, score: Number(result.score) || 0, maxScore: Number(result.maxScore) || 0, grade: typeof result.grade === 'string' ? result.grade : null });
      c.hud.log({ key: 'taiwan.log.cfDone', params: { title: def.title }, sev: result.tone === 'grim' || result.tone === 'catastrophic' ? 'warn' : 'good', type: 'news' });
      if (applied) c.hud.toast({ tone: 'info', icon: 'target', title: T('taiwan.cf.applied'), timeout: 5200 });
    },

    async onEnd(c, summary) {
      ctx = c;
      let model = null;
      try { model = conclude(summary); } catch (e) { console.error('[taiwan] conclude', e); }
      st.result = model ? { endingId: model.endingId, tone: model.tone } : null;
      if (!model) return { handled: true, next: 'title' };
      let next = 'title';
      if (ui?.debrief) { try { next = (await ui.debrief(c, model)) || 'title'; } catch (e) { console.error('[taiwan] debrief', e); } }
      return { handled: true, endingId: model.endingId, tone: model.tone, next, model };
    },

    serialize() { return clone(st); },
    destroy() { destroyed = true; try { eggs?.destroy(); } catch { /* optional */ } try { ui?.stage?.destroy(); } catch (e) { console.warn(e); } },

    // ---- for the HUD parts, the debrief and the tests
    state: st, scenario, plan, conclude, objectiveList,
  };
  function finishNow(view) {
    if (st.finished && st.result && !view.ended) return;
    st.finished = true;
    ctx.finish({ kind: 'taiwan', scenario: scenario.id, posting: built.posting });
  }
  plugin.model = {
    kind: 'taiwan', scenario, posting: built.posting, profile, phases: PHASES, flagPrefix: FLAG_PREFIX, plan, caseById,
    state: st, objectives: (view) => objectiveList(view, false), actionName: (id) => `taiwan.act.${id}.name`, actionDesc: (id) => `taiwan.act.${id}.desc`,
    span: plugin.config.start.maxDays,
  };
  if (ui?.hud) plugin.hud = ui.hud(plugin.model);
  return plugin;
}
export { SCENARIOS };
