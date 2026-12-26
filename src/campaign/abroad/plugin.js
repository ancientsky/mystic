// 「境外起源」 Origin Abroad as a campaign plugin (docs/CAMPAIGN_API.md, docs/ABROAD_INTEGRATION.md).
//   Phase 1  createAbroadPlugin   the outbreak inside the other country: acts, decisions, embedded Case Files, light
//                                 scenes at low weight, then the ending abroad and the HANDOFF beat
//   Phase 2  createArrivalPlugin  Taiwan Command started from the handoff; the same campaign id, one save line
// Pure logic: everything visible goes through ctx.queue / ctx.hud or through the injected `ui` (browser only).
import { T } from '../../ui/kit/dom.js';
import { createTaiwanPlugin } from '../taiwan/plugin.js';
import { clone, clamp, paragraphsOf } from '../taiwan/common.js';
import { AB_COUNTRY, REGION_NOUN, storyDate, seasonOf } from '../../data/abroad/index.js';
import { ACT_FLAG, KEY_MAP, actOn, makeCarry, metersOf, openOnKnownCases } from './engine.js';

const TONES = new Set(['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic']);
const LIGHT_MAX = 3;                               // light scenes in one phase abroad: a breath, not a genre
const LIGHT_REST = 'ab.lt.rest';
const num = (x, d) => (Number.isFinite(x) ? x : d);

/** Wording overrides of the command table for a country that is not Taiwan (src/ui/national/words.js). */
export const WORDS = Object.freeze({
  ...KEY_MAP,
  'national.meter.ly': 'abroad.k.meter.ly', 'national.meter.local': 'abroad.k.meter.local',
  'national.ctx.county': 'abroad.w.region', 'national.desk.county': 'abroad.w.region', 'national.desk.county.pick': 'abroad.w.region.pick',
  'national.desk.needCounty': 'abroad.w.region.need', 'national.ctx.counties': 'abroad.w.regions', 'national.hot.title': 'abroad.w.hot',
  'national.hot.none': 'abroad.w.hot.none', 'national.ctx.pickHint': 'abroad.w.pickHint', 'national.ctx.trust': 'abroad.w.trust',
  'national.status.label': 'abroad.w.status', 'national.tab.legal': 'abroad.w.tab.legal',
});

function freshState(sc, desk, seed) {
  return { v: 1, phase: 1, scenarioId: sc.id, desk, seed: String(seed ?? ''), opened: false, act: 0, acts: [], cf: { next: 0, lastDay: -99, done: [], open: null },
    light: { n: 0, day: -99 }, decisions: 0, carry: null, handed: false };
}
function restoreState(s, sc, desk, seed) {
  const base = freshState(sc, desk, seed);
  if (!s || typeof s !== 'object' || s.phase !== 1) return base;
  return {
    ...base, seed: typeof s.seed === 'string' ? s.seed.slice(0, 64) : base.seed, opened: !!s.opened, act: clamp(num(s.act, 0), 0, 9),
    acts: Array.isArray(s.acts) ? s.acts.filter((a) => a && Number.isFinite(a.n) && Number.isFinite(a.day)).slice(0, 9).map((a) => ({ n: a.n, day: a.day })) : [],
    cf: { next: clamp(num(s.cf?.next, 0), 0, 9), lastDay: num(s.cf?.lastDay, -99), open: typeof s.cf?.open === 'string' ? s.cf.open.slice(0, 80) : null,
      done: Array.isArray(s.cf?.done) ? s.cf.done.filter((d) => d && typeof d.id === 'string').slice(0, 6).map((d) => ({ id: d.id.slice(0, 80), day: num(d.day, 0), delegated: !!d.delegated, endingId: typeof d.endingId === 'string' ? d.endingId.slice(0, 80) : null, tone: TONES.has(d.tone) ? d.tone : null, grade: typeof d.grade === 'string' ? d.grade.slice(0, 3) : null })) : [] },
    light: { n: clamp(num(s.light?.n, 0), 0, 99), day: num(s.light?.day, -99) }, decisions: clamp(num(s.decisions, 0), 0, 999),
    carry: s.carry && typeof s.carry === 'object' ? s.carry : null, handed: !!s.handed,
  };
}

/**
 * Phase 1.
 *   sc         AbScenario (src/data/abroad/index.js)        p1     buildPhase1(sc, { desk })
 *   ui         browser presenters or null                    world  the focus world
 *   cleanCarry (carry) → validated carry | null (restore)    onHandoff(carry)  optional observer (tests)
 */
export function createAbroadPlugin({ sc, desk = null, p1, seed, scoreAbilities = null, cineFits = null, state: saved, ui = null, world = null, cleanCarry = (c) => c, onHandoff = null }) {
  const deskDef = sc.desks.find((d) => d.id === desk) || sc.desks[0];
  const st = restoreState(saved, sc, deskDef.id, seed);
  if (st.carry) st.carry = cleanCarry(st.carry);
  const country = AB_COUNTRY[sc.cc];
  const caseById = new Map(sc.cases.map((c) => [c.def.id, c]));
  const plan = sc.cases.map((c) => c.def.id);
  let ctx = null; let destroyed = false; let offering = false; let leaving = false;

  const evalCond = (cond) => { try { return !!ctx.sim.api.evalCondition(ctx.sim.state, ctx.sim.world, cond); } catch { return false; } };
  const flag = (name) => Number(ctx?.sim.state.flags?.[name]) || 0;
  const setFlag = (name, x) => ctx.sim.applyEffects([{ op: 'flag', name, x }], { source: 'abroad' });
  const unitDays = (n) => (sc.weekly ? T('abroad.orders.weeks', { n }) : T('abroad.orders.days', { n }));
  const objectiveList = () => sc.objectives.map((o) => ({ id: o.id, text: o.text, status: evalCond({ all: o.rule }) ? 'done' : 'open' }));

  // ------------------------------------------------------------------ acts
  /** Pack A leaves the act flag to the runner; pack B raises it itself with its curtain events. */
  function actNow(view) {
    if (sc.pack === 'a') { const a = actOn(sc, view.day); if (flag(ACT_FLAG) !== a.n) setFlag(ACT_FLAG, a.n); return a; }
    const n = flag(ACT_FLAG) || 1; return sc.acts.find((a) => a.n === n) || actOn(sc, view.day);
  }
  function enterAct(a, view, announce) {
    st.act = a.n; st.acts.push({ n: a.n, day: view.day });
    if (!announce) return;
    ctx.queue.titleCard({ kicker: T('abroad.hud.act', { n: a.n }), title: a.title, sub: a.brief || sc.place.name, seconds: 4.2, cine: a.n > 1 ? { id: `act:abroad-${a.n}`, ctx: { n: Math.min(4, a.n), title: a.title, cc: sc.cc, lat: sc.place.lat, lon: sc.place.lon } } : null });
    ctx.hud.log({ key: 'abroad.log.act', params: { n: a.n, name: a.title }, sev: 'info', type: 'milestone' });
    ctx.save.autosave();
  }

  // ------------------------------------------------------------------ light scenes (low weight, spaced, capped)
  function paceLight(view) {
    if (!ctx.sim.applyEffects) return;
    const resting = flag(LIGHT_REST) > 0;
    if (st.light.n >= LIGHT_MAX) { if (!resting) setFlag(LIGHT_REST, 1); return; }
    // pack B lowers the flag itself after its own rest; pack A leaves the spacing to the campaign
    if (sc.pack === 'a' && resting && view.day - st.light.day >= Math.max(8, Math.round(sc.span / 5))) setFlag(LIGHT_REST, 0);
  }

  // ------------------------------------------------------------------ embedded Case Files (one per act that has one)
  function caseDue(view) {
    if (offering || st.cf.open || st.cf.next >= plan.length || view.ended || leaving) return false;
    const c = sc.cases[st.cf.next]; const a = sc.acts.find((x) => x.n === (c.act || 1)) || sc.acts[0];
    if (st.act < a.n) return false;
    const at = a.from + Math.max(2, Math.round((a.to - a.from) * 0.35));
    return view.day >= at && view.day - st.cf.lastDay >= 4 && view.day < sc.span - 2;
  }
  function offerCase(id, resume = false) {
    const c = caseById.get(id); if (!c) { st.cf.next++; return; }
    offering = true; st.cf.open = id;
    ctx.queue.caseFile(c.def, { optional: !resume, kicker: T('abroad.cf.kicker'), skipNote: 'abroad.cf.delegated' }).then((result) => {
      offering = false;
      if (destroyed || !result || result.left) return;
      const day = ctx.clock.day();
      st.cf.open = null; st.cf.next = Math.max(st.cf.next, plan.indexOf(id) + 1); st.cf.lastDay = day;
      if (result.delegated || result.unavailable || result.failed || result.aborted) {
        st.cf.done.push({ id, day, delegated: true, endingId: null, tone: null, grade: null });
        ctx.hud.log({ key: 'abroad.log.cfDelegated', params: { title: c.def.title }, sev: 'info', type: 'news' });
      }
      ctx.hud.refresh(); ctx.save.autosave();
    });
  }

  // ------------------------------------------------------------------ the end abroad and the handoff
  /** What the handoff beat and the debrief show. Pure, from a carry. */
  function handoffModel(carry) {
    const ending = sc.endings.find((e) => e.id === carry.endingId) || sc.endings.at(-1);
    return handoffView(sc, carry, ending);
  }
  function leave(view) {
    if (leaving) return; leaving = true;
    if (!st.carry) {
      try { st.carry = makeCarry(ctx.sim.api, ctx.sim.state, ctx.sim.world, sc, { desk: st.desk, cases: st.cf.done, choices: st.decisions }); } catch (e) { console.error('[abroad] handoff', e); leaving = false; return; }
      ctx.save.autosave();
    }
    const carry = st.carry; const model = handoffModel(carry);
    const grim = model.ending.tone === 'grim' || model.ending.tone === 'catastrophic';
    ctx.queue.titleCard({ kicker: T(sc.weekly ? 'abroad.end.kickerW' : 'abroad.end.kicker', { day: carry.record.days }), title: model.ending.title, sub: carry.record.endedEarly ? T('abroad.end.early') : sc.place.name, seconds: 4.6 });
    if (ui?.ending) ctx.queue.enqueue(() => ui.ending(ctx, model));
    // "it is on its way": the cutscene when cine has one, else the title card, then the route in the packs' own words
    ctx.queue.titleCard({ kicker: T('abroad.handoff.kicker'), title: sc.route.title, sub: T('abroad.handoff.sub'), seconds: 5, cine: { id: 'act:abroad-handoff', ctx: {
      n: 4, title: sc.route.title, country: country.name, cc: sc.cc, from: { lat: sc.place.lat, lon: sc.place.lon, name: sc.place.name },
      kind: sc.route.kind, engineKind: sc.route.engineKind, port: sc.route.port || null, dateISO: carry.record.dateISO || null, season: sc.dates?.season || null } } });
    const lines = [...paragraphsOf(sc.cine.handoff), ...paragraphsOf(sc.route.text)].slice(0, 4);
    if (lines.length) ctx.queue.beat({ id: 'abroad-handoff', lines, shots: [{ lat: sc.place.lat, lon: sc.place.lon, distance: 2.2, seconds: 6 }, { lat: 24.2, lon: 121.2, distance: 2.0, seconds: 7 }], music: { mood: grim ? 'crisis' : 'tension', intensity: 0.45 } });
    if (ui?.handoff) ctx.queue.enqueue(() => ui.handoff(ctx, model));
    // the controller's end flow takes it from here: autosave, then Phase 2 (onEnd → record: false, next). No result page yet.
    ctx.queue.enqueue(() => { if (destroyed) return; st.handed = true; onHandoff?.(clone(carry), ctx); ctx.finish({ kind: 'abroad', phase: 1, scenario: sc.id, endingId: carry.endingId }); });
  }

  const plugin = {
    id: 'abroad', ownsEnding: true, briefing: false,
    config: p1.config, content: p1.content,
    world: world ? () => world : undefined,
    opening: () => ({ id: 'opening:abroad', ctx: { year: sc.year, lat: sc.place.lat, lon: sc.place.lon, title: sc.title, country: country.name } }),
    // stock scenes only where cine says they claim nothing this campaign hides or lacks (CINE_API: first death, peak, turn)
    cineFilter: (cue) => { try { return !!cineFits?.(cue); } catch { return false; } },
    model: null,

    onStart(c, { restored }) {
      ctx = c;
      ui?.stage?.start(c, { restored, focus: { lat: sc.place.lat, lon: sc.place.lon } });
      const view = c.sim.view();
      if (st.carry || view.ended) { if (restored && !st.acts.length) enterAct(actNow(view), view, false); leave(view); return; }
      if (restored) {
        if (!st.acts.length) enterAct(actNow(view), view, false);
        if (st.cf.open && caseById.has(st.cf.open)) offerCase(st.cf.open, true);
        return;
      }
      try { openOnKnownCases(c.sim.state, c.sim.world, sc); } catch (e) { console.warn('[abroad] opening cases', e); }
      c.queue.titleCard({ kicker: T('abroad.open.kicker', { country: country.name, year: sc.year }), title: sc.title, sub: sc.tagline, seconds: 5 });
      const lines = [...paragraphsOf(sc.cine.opening), ...paragraphsOf(sc.synopsis)].slice(0, 4);
      if (lines.length) c.queue.beat({ id: 'abroad-open', lines, shots: [{ lat: sc.place.lat, lon: sc.place.lon, distance: 1.7, seconds: 7 }, { lat: country.lat, lon: country.lon, distance: 2.6, seconds: 6 }], music: { mood: 'briefing', intensity: 0.4 } });
      // the country's own light and room tone (8–10 s), on a fresh start. A beat with no lines: when cine has no such
      // scene, or the player's cutscene frequency leaves it out, nothing is shown in its place.
      c.queue.beat({ id: `set:abroad-${sc.cc}`, ctx: { lat: sc.place.lat, lon: sc.place.lon, title: sc.place.name, sub: country.name } });
      if (ui?.orders) c.queue.enqueue(() => ui.orders(c, plugin.model));
      c.queue.enqueue(() => { st.opened = true; enterAct(actNow(c.sim.view()), c.sim.view(), false); c.hud.refresh(); c.save.autosave(); });
    },

    onDay(c) {
      ctx = c;
      if (leaving || st.handed) return;
      const view = c.sim.view();
      if (view.ended || view.day >= sc.span) { if (!view.pendingDecisions.length && !offering) leave(view); return; }
      if (!st.opened) return;
      const a = actNow(view);
      if (a.n > st.act) enterAct(a, view, true);
      paceLight(view);
      if (caseDue(view) && !c.queue.busy() && !view.pendingDecisions.length) offerCase(plan[st.cf.next]);
    },

    onDecision(c, eventId) {
      st.decisions++;
      if (p1.light.has(eventId)) { st.light.n++; st.light.day = c.clock.day(); if (sc.pack === 'a') setFlag(LIGHT_REST, 1); }
    },

    onCaseResult(c, caseId, result) {
      const cf = caseById.get(caseId); if (!cf || !result || result.aborted) return;
      let applied = false;
      const effects = sc.caseEffects(result.effects || []);
      if (effects.length) { try { applied = !!c.sim.applyEffects(effects, { source: `casefile:${caseId}` })?.ok; } catch (e) { console.warn('[abroad] case effects', e); } }
      st.cf.done.push({ id: caseId, day: c.clock.day(), delegated: false, endingId: result.endingId || null, tone: TONES.has(result.tone) ? result.tone : null, grade: typeof result.grade === 'string' ? result.grade.slice(0, 3) : null });
      c.hud.log({ key: 'abroad.log.cfDone', params: { title: cf.def.title }, sev: result.tone === 'grim' || result.tone === 'catastrophic' ? 'warn' : 'good', type: 'news' });
      if (applied) c.hud.toast({ tone: 'info', icon: 'target', title: T('abroad.cf.applied'), timeout: 5200 });
    },

    /** End of Phase 1: the ending abroad is this session's result; `next` starts Phase 2 with the carry. */
    async onEnd(c, summary) {
      const carry = st.carry;
      if (!carry) return { handled: true, next: 'title' };
      // One mission, two sessions: this one is not recorded (`record: false`). Its ability scores travel in the carry
      // and are folded into the single result at the end of the Taiwan phase. The controller carries the commander.
      let ab = null;
      try { const sc0 = scoreAbilities?.(summary, { cases: st.cf.done.filter((x) => !x.delegated).map((x) => ({ id: x.id })) }); if (sc0) ab = Object.fromEntries(Object.entries(sc0).map(([k, v]) => [k, Number.isFinite(v?.score) ? Math.round(v.score) : null])); } catch (e) { console.warn('[abroad] phase scores', e); }
      const out = clone(carry); out.p1 = { days: carry.record.days, ab };
      return { handled: true, record: false, endingId: carry.endingId, tone: carry.endingTone, phase: 1, next: { campaign: { id: 'abroad', options: { phase: 2, scenario: sc.id, desk: st.desk, carry: out } } } };
    },

    serialize() { return clone(st); },
    destroy() { destroyed = true; try { ui?.stage?.destroy(); } catch (e) { console.warn(e); } try { ui?.destroy?.(); } catch { /* optional */ } },

    state: st, scenario: sc, plan, handoffModel, objectiveList,
  };
  plugin.model = {
    kind: 'abroad', scenario: sc, desk: deskDef, country, state: st, span: sc.span, words: WORDS, plan, caseById: new Map(sc.cases.map((c) => [c.def.id, c.def])),
    head: () => ({ kickerKey: 'abroad.hud.kicker', params: { country: country.name, year: sc.year }, title: sc.title, sub: deskDef.name }),
    phaseName: () => { const a = sc.acts.find((x) => x.n === st.act) || sc.acts[0]; return { key: 'abroad.hud.act', n: a.n, title: a.title }; },
    objectives: () => objectiveList(),
    topbar: sc.meters.map((m) => ({ id: m.id, labelKey: `abroad.meter.${sc.key}.${m.id}`, good: m.good })),
    unitDays, actionName: () => 'hud.act.order', actionDesc: () => undefined,
    /** A weekly scenario shows the season and the week, not a day calendar: one step is seven days of story time. */
    weekClock: sc.weekly ? (day) => ({ week: day, dateISO: storyDate(sc.startISO, day, true), season: seasonOf(storyDate(sc.startISO, day, true)) }) : null,
  };
  if (ui?.hud) plugin.hud = ui.hud(plugin.model);
  return plugin;
}

/** What can be known about an agent, in the order the cards list it. */
const KNOWLEDGE = ['agent', 'routes', 'incubation', 'r0', 'cfr', 'diagnostic', 'treatment', 'vaccine', 'reservoir', 'iatrogenic'];
/** The numbers and texts of a handoff, for the beat, the arrival card and the combined debrief. */
export function handoffView(sc, carry, ending = null) {
  const e = ending || sc.endings.find((x) => x.id === carry.endingId) || sc.endings.at(-1);
  const r = carry.resolved; const seeds = r.seeds.reduce((a, s) => a + s.n, 0);
  const unknown = Array.isArray(carry.handoff?.pathogen?.unknown) ? carry.handoff.pathogen.unknown.filter((u) => KNOWLEDGE.includes(u)).slice(0, 10) : [];
  const hasReservoir = (carry.handoff?.pathogen?.def?.processes || []).some((p) => p.kind === 'reservoir');
  return {
    scenarioId: sc.id, scenarioTitle: sc.title, cc: sc.cc, country: AB_COUNTRY[sc.cc].name, weekly: !!sc.weekly,
    ending: { id: e.id, tone: TONES.has(e.tone) ? e.tone : 'bittersweet', title: e.title, text: e.text, taiwan: e.taiwan || r.endingText || null },
    route: { kind: sc.route.kind, engineKind: sc.route.engineKind, title: sc.route.title, text: sc.route.text, why: sc.route.why || null, port: sc.route.port || null },
    arrivalDay: r.arrivalDay, seeds, entries: r.seeds.map((s) => ({ county: s.county, n: s.n })), intel: Math.round(r.intel), base: { ...r.base },
    delta: { arrivalDay: r.arrivalDay - r.base.arrivalDay, seeds: seeds - r.base.seed, intel: Math.round(r.intel - r.base.intel) },
    notes: r.notes || [], variantName: r.variantName || null, twScenario: r.twScenario, twNote: sc.pack === 'a' ? null : sc.taiwan.note || null,       // pack A's note is its author's design note (rulesets, parameters), not player text
   
    unknown, known: KNOWLEDGE.filter((k) => !unknown.includes(k) && (!['reservoir', 'iatrogenic'].includes(k) || hasReservoir)),
    size: { ...(carry.size || { band: 'S', reported: carry.record.reportedCases, regions: 0, of: 0 }) }, regionNoun: REGION_NOUN[sc.cc] || null,
    dateISO: carry.record.dateISO || null, season: sc.dates?.season || null, startISO: sc.startISO, span: sc.span,
    flags: r.flags.slice(), record: { ...carry.record }, meters: carry.record.meters.map((m) => ({ ...m, name: sc.meters.find((x) => x.id === m.id)?.name || null })),
    objectives: carry.record.objectives.map((o) => ({ ...o, text: sc.objectives.find((x) => x.id === o.id)?.text || null })),
    desk: sc.desks.find((d) => d.id === carry.desk)?.name || null,
  };
}

/**
 * Phase 2: Taiwan Command from the handoff, under the same campaign id. The Taiwan plugin does the work; this wrapper
 * adds the arrival card, keeps the Phase-1 record with the run and turns the debrief into the combined one.
 *   built  buildPhase2(carry, sc)      ui  Taiwan presenters whose debrief(ctx, model) shows `model.abroad`
 */
export function createArrivalPlugin({ sc, carry, built, seed, state: saved, ui = null, world = null }) {
  const tw = createTaiwanPlugin({ built, seed, state: saved && saved.phase === 2 ? saved.tw : null, ui, world });
  const hv = handoffView(sc, carry);
  const twConclude = tw.conclude; const twStart = tw.onStart; const twEnd = tw.onEnd; const twSerialize = tw.serialize;
  let arrived = !!(saved && saved.phase === 2 && saved.arrived);
  tw.id = 'abroad';
  tw.opening = () => null;                           // no second opening film: the handoff was the opening
  tw.abroad = { carry, handoff: hv, unread: built.abroad?.unread || [] };
  tw.onStart = (c, o) => {
    if (!o?.restored && !arrived) {
      c.queue.titleCard({ kicker: T('abroad.arrive.kicker', { date: carry.handoff.dateISO || carry.record.dateISO || '' }), title: T('abroad.arrive.title'), sub: hv.route.title, seconds: 4.4 });
      if (ui?.arrival) c.queue.enqueue(() => ui.arrival(c, hv));
      c.queue.enqueue(() => { arrived = true; });
    }
    return twStart.call(tw, c, o);
  };
  /** The combined result: the Taiwan model plus what happened abroad and what it changed. */
  function combine(model, c) {
    const view = c?.sim.view?.();
    return {
      ...model, campaignId: 'abroad', nextKind: 'abroad', twEndingId: model.endingId,
      abroad: { ...hv, intercepted: Number.isFinite(view?.handoff?.interceptedCount) ? view.handoff.interceptedCount : null, firstLocalDay: Number.isFinite(view?.handoff?.firstLocalDay) ? view.handoff.firstLocalDay : null },
    };
  }
  tw.conclude = (summary) => combine(twConclude(summary), null);
  tw.onEnd = async (c, summary) => {
    const realDebrief = ui?.debrief; let shown = null;
    // the Taiwan plugin calls ui.debrief(ctx, model): give it the combined model
    if (ui && realDebrief) ui.debrief = (cc, model) => { shown = combine(model, cc); return realDebrief(cc, shown); };
    let out;
    try { out = await twEnd.call(tw, c, summary); } finally { if (ui && realDebrief) ui.debrief = realDebrief; }
    if (!out || !out.model) return out;
    const model = shown || combine(out.model, c);
    // the career records the ending abroad (the collection of this mode); the Taiwan ending travels in the model
    // the single record of the mission: abilities over both phases (`phases`, read by the career with the Taiwan scores)
    return { ...out, endingId: carry.endingId || out.endingId, tone: out.tone, model, phases: carry.p1?.ab ? [{ days: carry.p1.days, ab: { ...carry.p1.ab } }] : [], abroad: { endingId: carry.endingId, twEndingId: out.model.endingId } };
  };
  tw.serialize = () => ({ v: 1, phase: 2, arrived, tw: twSerialize.call(tw) });
  return tw;
}
