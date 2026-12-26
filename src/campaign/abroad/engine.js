// 「境外起源」 Origin Abroad: the engine recipe of both phases (docs/ABROAD_INTEGRATION.md). Pure: no DOM, no controller.
//   Phase 1  the outbreak inside the other country, on the focus-country engine (SIM_API §17.1)
//   handoff  resolve (pack) → exportHandoff (engine) → a plain JSON "carry" that travels in the campaign options
//   Phase 2  Taiwan Command started from that handoff (SIM_API §17.3), with the ruleset the pack names
import { focusDef, regionsOf, engineRoute, EXTRA_COUNTRIES, AB_COUNTRY, countryOfScenario, sizeBand, storyDate, SIZE } from '../../data/abroad/index.js';

export const FLAG_PREFIX = 'ab';
export const ACT_FLAG = 'ab.act';
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const clone = (x) => (x == null ? x : JSON.parse(JSON.stringify(x)));
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const TONES = new Set(['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic']);

// ---- wording: engine text that names Taiwanese institutions is swapped for neutral lines (view.keyMap, §17.1) --------
export const KEY_MAP = Object.freeze({
  'sim.action.nat.alert.desc': 'abroad.k.alert.desc',
  'sim.action.nat.local.summit.name': 'abroad.k.summit.name',
  'sim.action.nat.local.summit.desc': 'abroad.k.summit.desc',
  'sim.action.nat.ly.report.name': 'abroad.k.report.name',
  'sim.action.nat.ly.report.desc': 'abroad.k.report.desc',
  'sim.action.nat.budget.special.desc': 'abroad.k.budget.desc',
  'sim.action.nat.supply.ration.desc': 'abroad.k.ration.desc',
  'sim.action.nat.supply.requisition.desc': 'abroad.k.requisition.desc',
  'sim.reason.need_legislature': 'abroad.k.need_legislature',
  'sim.nat.meter.ly': 'abroad.k.meter.ly',
  'sim.nat.meter.local': 'abroad.k.meter.local',
  'sim.nat.news.operation_start': 'abroad.k.news.operation_start',
  'sim.nat.news.session': 'abroad.k.news.session',
  'sim.nat.news.special_budget': 'abroad.k.news.special_budget',
  'sim.nat.news.county_preempt': 'abroad.k.news.preempt',
  'sim.nat.adv.county_surge': 'abroad.k.adv.surge',
  'sim.nat.adv.confidence_low': 'abroad.k.adv.confidence_low',
  'sim.censure.no_confidence': 'abroad.k.censure',
});

// ---- worlds ----------------------------------------------------------------------------------------------------------
/** The focus world of a country, from the shell's base world. */
export function focusWorld(sim, base, cc) {
  const def = focusDef(cc); if (!def) throw new Error(`abroad: no focus definition for ${cc}`);
  return sim.composeFocusWorld(base, def);
}
/** The base world plus the countries the abroad pack adds (Singapore), for the receiving Taiwan world. */
export function baseWithExtras(sim, base) {
  let w = base;
  for (const [id, country] of Object.entries(EXTRA_COUNTRIES)) if (!(id in (w.byId || {}))) { try { w = sim.withCountry(w, id, clone(country)); } catch (e) { console.warn('[abroad] extra country', id, e?.message); } }
  return w;
}

// ---- Phase 1 ---------------------------------------------------------------------------------------------------------
/** Days between decisions so that the scenario's own events fit its span with room to spare. */
export function pacingFor(sc, storyEvents) {
  const g = sc.span / Math.max(8, storyEvents + 5);
  return { gap: [Math.max(1, Math.floor(g * 0.7)), Math.max(2, Math.ceil(g * 1.15))], first: true };
}
/** A seat is a point of view with a small head start (integrator's rule; the packs give desks no mechanics). */
export function seatBonus(sc, deskId) {
  const d = sc.desks.find((x) => x.id === deskId); if (!d) return {};
  const has = (id) => sc.meters.some((m) => m.id === id);
  if (d.level === 'local') return has('front') ? { front: -5 } : { burn: -5 };          // you know the floor
  if (d.level === 'regional') return has('coord') ? { coord: 5 } : {};                   // you know both ends of the phone line
  return has('share') ? { share: 5 } : has('data') ? { data: 5 } : {};                    // you sign the notices that leave the country
}
/**
 * → { config, content, strings, built, story: Set<eventId>, light: Set<eventId> }
 * `config` goes to createGame, `content` to deserialize. Strings are flat locale maps for registerStrings.
 */
export function buildPhase1(sc, { desk = null } = {}) {
  const built = sc.build();
  const bonus = seatBonus(sc, desk);
  const good = (g) => (g === 'low' ? 'low' : 'high');
  const meters = sc.meters.map((m) => ({ id: m.id, init: clamp(m.init + (bonus[m.id] || 0), 0, 100), good: good(m.good), name: m.name }));
  const light = new Set(built.lightIds); const story = new Set(built.events.map((d) => d.id).filter((id) => !light.has(id)));
  const content = { extraEvents: built.events };
  const strings = clone(built.locales);
  const put = (key, tri) => { if (!tri) return; strings['zh-TW'][key] = String(tri.zh ?? tri.en ?? ''); strings.en[key] = String(tri.en ?? tri.zh ?? ''); strings.ja[key] = String(tri.ja ?? tri.en ?? ''); };
  for (const d of sc.desks) put(`hud.speaker.${d.id}`, d.name);
  for (const m of sc.meters) put(`abroad.meter.${sc.key}.${m.id}`, m.name);
  for (const [k, tri] of Object.entries(pathogenStrings(sc))) put(k, tri);
  const config = {
    focus: sc.iso3, scenario: built.scenarioDef, startISO: sc.startISO, flagPrefix: FLAG_PREFIX, keyMap: { ...KEY_MAP },
    meters, calendar: built.calendar, nationalCore: false, coreEvents: false,
    ...(SIZE[sc.id]?.era ? { era: { year: sc.year, ...clone(SIZE[sc.id].era) } } : {}),   // the story opens on recognised patients (scale.js)
    maxDays: sc.span + 40,                                   // the campaign ends the phase at `span`; this is only a guard
    start: { funds: sc.start.funds, pc: clamp(Math.round(Number(sc.start.pc) || 50), 0, 100), flags: { ...sc.start.flags }, ...(Object.keys(sc.start.surv || {}).length ? { surv: { ...sc.start.surv } } : {}) },
    pacing: pacingFor(sc, story.size),
    ...content,
  };
  return { config, content, strings, built, story, light };
}
/**
 * The story opens on patients who are already known (scale.js `open`): put them on the official count of the origin
 * region on day 0. Called once, on a fresh start, before the first step. Returns the number added.
 */
export function openOnKnownCases(state, world, sc) {
  const n = SIZE[sc.id]?.open | 0; const m = state?.main; if (!n || !m || state.day > 0 || !Array.isArray(world?.countries)) return 0;
  const i = world.countries.findIndex((c) => c.id === sc.originRegion); if (i < 0 || !m.rc || m.rc[i] === undefined) return 0;
  const add = Math.max(0, n - m.rc[i]); if (!add) return 0;
  m.rc[i] += add; m.tot.rep += add; if (m.cum[i] < m.rc[i]) { m.tot.cum += m.rc[i] - m.cum[i]; m.cum[i] = m.rc[i]; }
  if (m.det && m.det[i] < 0) m.det[i] = 0;
  if (state.nat?.agg && Number.isFinite(state.nat.agg.rep)) state.nat.agg.rep += add;       // the national aggregate is rebuilt every step; this is for day 0
  return add;
}
/** The fictional pathogen's wording keys (set on the scenario def by the catalogue; needed in both phases). */
export function pathogenStrings(sc) {
  const p = sc.pathogen;
  return { [`abroad.sc.${sc.key}.name`]: p.name, [`abroad.sc.${sc.key}.agent`]: p.agentName || p.name, [`abroad.sc.${sc.key}.syndrome`]: p.syndrome || p.name, [`abroad.sc.${sc.key}.desc`]: p.desc || p.note || p.name };
}
/** The act a day belongs to (1-based `n`). */
export function actOn(sc, day) {
  let cur = sc.acts[0];
  for (const a of sc.acts) if (day >= a.from) cur = a;
  return cur;
}

// ---- handoff ---------------------------------------------------------------------------------------------------------
/** Gauge values by id from a view (pack A's resolver reads meters by id). */
export const metersOf = (view) => Object.fromEntries((view?.national?.meters || []).map((m) => [m.id, m.value]));

/**
 * End of Phase 1 → the carry object (plain JSON, a few kB) that starts Phase 2.
 *   { v, scenarioId, desk, endingId, endingTone, resolved, handoff, record }
 */
export function makeCarry(sim, state, world, sc, { desk = null, cases = [], choices = 0, endingId = null } = {}) {
  const view = sim.getView(state, world);
  const evalCond = (c) => { try { return !!sim.evalCondition(state, world, c); } catch { return false; } };
  // the ending must fit the size of the outbreak the player saw (reported cases): scale.js
  const reported = Math.round(view.national?.totals?.repCases ?? 0);
  const band = sizeBand(sc.id, reported);
  const pick = () => sc.pickEnding({ flags: state.flags, evalCond, engineEndingId: state.ended?.endingId, band, reported });
  const ending = endingId ? sc.endings.find((e) => e.id === endingId) || pick() : pick();
  const resolved = sc.resolve({ flags: state.flags, meters: metersOf(view), endingId: ending.id });
  const last = resolved.arrivalDay + 6;
  const handoff = sim.exportHandoff(state, world, {
    target: 'TWN', route: sc.route.engineKind, quality: clamp(resolved.intel / 100, 0, 1),
    seeds: { fixed: resolved.seeds.map((s) => ({ county: s.county, n: s.n, day: resolved.arrivalDay })), jitter: 2, window: [Math.max(0, resolved.arrivalDay - 2), last] },
  });
  // the calendar the player saw: a weekly scenario moved seven days a step
  // an outbreak that died out early still leaves by the route of the story, at the time of the story
  const dateISO = storyDate(sc.startISO, Math.max(state.day, sc.span), !!sc.weekly);
  handoff.dateISO = dateISO;
  // what was established abroad. The story names its agent once the outbreak is recognised, and a published sequence
  // is a working test: the list of unknowns must not contradict the notes on the same card.
  const kn = handoff.pathogen.known, drop = new Set();
  if (handoff.info?.detected || state.detect?.detectDay >= 0) { kn.identified = true; drop.add('agent'); }
  if (resolved.flags.includes('tw.f.ab_test_ready')) { kn.identified = true; kn.dx = true; drop.add('agent'); drop.add('diagnostic'); }
  handoff.pathogen.unknown = handoff.pathogen.unknown.filter((u) => !drop.has(u));
  let summary = null; try { summary = sim.summarize(state, world); } catch { /* a summary is a nicety here */ }
  const n = view.national || {}; const nat = summary?.national || {};
  const record = {
    days: state.day, dateISO, endedEarly: !!state.ended && state.day < sc.span, trigger: state.ended?.trigger || null,
    reportedCases: Math.round(n.totals?.repCases ?? 0), reportedDeaths: Math.round(n.totals?.repDeaths ?? 0),
    infections: Math.round(nat.infections ?? 0), deaths: Math.round(nat.deaths ?? summary?.deaths?.actual ?? 0),
    counterfactualDeaths: Number.isFinite(nat.counterfactualDeaths ?? summary?.deaths?.counterfactual) ? Math.round(nat.counterfactualDeaths ?? summary.deaths.counterfactual) : null,
    trust: Math.round((n.totals?.trust ?? 0) * 100), meters: (n.meters || []).filter((m) => sc.meters.some((x) => x.id === m.id)).map((m) => ({ id: m.id, value: Math.round(m.value) })),
    decisions: choices | 0, cases: cases.slice(0, 6).map((c) => ({ id: String(c.id), delegated: !!c.delegated, tone: TONES.has(c.tone) ? c.tone : null, endingId: typeof c.endingId === 'string' ? c.endingId : null })),
    objectives: sc.objectives.map((o) => ({ id: o.id, done: evalCond({ all: o.rule }) })),
    governance: view.national?.governance?.id || null,
  };
  return { v: 1, scenarioId: sc.id, desk: desk || null, endingId: ending.id, endingTone: ending.tone, size: { band, reported, regions: Math.round(n.totals?.countiesAffected ?? 0), of: (n.counties || []).length }, resolved, handoff, record };
}

const ID = /^[A-Za-z0-9_.\-]{1,64}$/;
const num = (x, lo, hi, d) => (Number.isFinite(x) ? clamp(x, lo, hi) : d);
/** Validate a carry that comes back from a save or from the options of a start request. → clean carry | null */
export function cleanCarry(sim, c) {
  if (!isObj(c) || c.v !== 1 || typeof c.scenarioId !== 'string' || !countryOfScenario(c.scenarioId)) return null;
  const h = sim.validateHandoff(c.handoff); if (!h?.ok) return null;
  const r = c.resolved; if (!isObj(r) || typeof r.twScenario !== 'string' || !/^tw\.sc\.[a-z0-9_]{1,40}$/.test(r.twScenario)) return null;
  const tri = (t) => (isObj(t) ? { zh: String(t.zh ?? '').slice(0, 600), en: String(t.en ?? '').slice(0, 900), ja: String(t.ja ?? '').slice(0, 700) } : null);
  const seeds = (Array.isArray(r.seeds) ? r.seeds : []).filter((s) => isObj(s) && /^TW-[A-Z]{3}$/.test(s.county) && Number.isFinite(s.n)).slice(0, 8).map((s) => ({ county: s.county, n: clamp(Math.round(s.n), 0, 400) }));
  const kv = (o, lo, hi) => Object.fromEntries(Object.entries(isObj(o) ? o : {}).filter(([k, v]) => /^[a-z_]{1,16}$/.test(k) && Number.isFinite(v)).slice(0, 12).map(([k, v]) => [k, clamp(v, lo, hi)]));
  let overrides = {}; try { overrides = clone(isObj(r.overrides) ? r.overrides : {}); if (JSON.stringify(overrides).length > 4000) overrides = {}; } catch { overrides = {}; }
  const rec = isObj(c.record) ? c.record : {};
  return {
    v: 1, scenarioId: c.scenarioId, desk: typeof c.desk === 'string' && ID.test(c.desk) ? c.desk : null,
    endingId: typeof c.endingId === 'string' && ID.test(c.endingId) ? c.endingId : null, endingTone: TONES.has(c.endingTone) ? c.endingTone : 'bittersweet',
    size: { band: ['S', 'M', 'L'].includes(c.size?.band) ? c.size.band : 'S', reported: num(c.size?.reported, 0, 1e10, 0), regions: num(c.size?.regions, 0, 99, 0), of: num(c.size?.of, 0, 99, 0) },
    resolved: {
      twScenario: r.twScenario, arrivalDay: num(r.arrivalDay, 0, 120, 10), seeds, intel: num(r.intel, 0, 100, 50), meters: kv(r.meters, -40, 40), surv: kv(r.surv, 0, 3),
      flags: (Array.isArray(r.flags) ? r.flags : []).filter((f) => typeof f === 'string' && /^tw\.f\.[a-z0-9_]{1,48}$/.test(f)).slice(0, 24),
      variant: typeof r.variant === 'string' && ID.test(r.variant) ? r.variant : null, variantName: tri(r.variantName), overrides,
      notes: (Array.isArray(r.notes) ? r.notes : []).map(tri).filter(Boolean).slice(0, 12), applied: (Array.isArray(r.applied) ? r.applied : []).filter((x) => typeof x === 'string' && ID.test(x)).slice(0, 16),
      endingText: tri(r.endingText), knowledge: Number.isFinite(r.knowledge) ? clamp(r.knowledge, 0, 5) : null,
      base: { arrivalDay: num(r.base?.arrivalDay, 0, 120, 10), seed: num(r.base?.seed, 0, 400, 1), intel: num(r.base?.intel, 0, 100, 50) },
    },
    handoff: h.handoff,
    ...(isObj(c.p1) ? { p1: { days: num(c.p1.days, 0, 5000, 0), ab: isObj(c.p1.ab) ? Object.fromEntries(Object.entries(c.p1.ab).filter(([k]) => /^[a-z]{2,12}$/.test(k)).slice(0, 12).map(([k, v]) => [k, Number.isFinite(v) ? clamp(Math.round(v), 0, 100) : null])) : null } } : {}),
    record: {
      days: num(rec.days, 0, 5000, 0), dateISO: typeof rec.dateISO === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rec.dateISO) ? rec.dateISO : null, endedEarly: !!rec.endedEarly, trigger: typeof rec.trigger === 'string' && ID.test(rec.trigger) ? rec.trigger : null,
      reportedCases: num(rec.reportedCases, 0, 1e10, 0), reportedDeaths: num(rec.reportedDeaths, 0, 1e10, 0), infections: num(rec.infections, 0, 1e10, 0), deaths: num(rec.deaths, 0, 1e10, 0),
      counterfactualDeaths: Number.isFinite(rec.counterfactualDeaths) ? clamp(rec.counterfactualDeaths, 0, 1e10) : null, trust: num(rec.trust, 0, 100, 0),
      meters: (Array.isArray(rec.meters) ? rec.meters : []).filter((m) => isObj(m) && /^[a-z_]{1,16}$/.test(m.id) && Number.isFinite(m.value)).slice(0, 12).map((m) => ({ id: m.id, value: clamp(Math.round(m.value), 0, 100) })),
      decisions: num(rec.decisions, 0, 999, 0),
      cases: (Array.isArray(rec.cases) ? rec.cases : []).filter((x) => isObj(x) && typeof x.id === 'string' && ID.test(x.id)).slice(0, 6).map((x) => ({ id: x.id, delegated: !!x.delegated, tone: TONES.has(x.tone) ? x.tone : null, endingId: typeof x.endingId === 'string' && ID.test(x.endingId) ? x.endingId : null })),
      objectives: (Array.isArray(rec.objectives) ? rec.objectives : []).filter((o) => isObj(o) && typeof o.id === 'string' && ID.test(o.id)).slice(0, 8).map((o) => ({ id: o.id, done: !!o.done })),
      governance: typeof rec.governance === 'string' && ID.test(rec.governance) ? rec.governance : null,
    },
  };
}

// ---- Phase 2 ---------------------------------------------------------------------------------------------------------
/**
 * Taiwan Command from a carry: the ruleset's actions, events, clocks and endings continue; the pathogen is the one that
 * left the other country (the handoff's def, with the pack's Taiwan-side overrides); seeds land on the resolved day.
 * @param {object} carry cleanCarry() result      @param {object} sc AbScenario (for the pack's Taiwan events)
 * → built (the shape buildTaiwanContent returns), with `abroad: { unread: string[] }`
 */
export async function buildPhase2(carry, sc) {
  const [S, AD] = await Promise.all([import('../taiwan/scenarios.js'), import('../../data/taiwan/adapter.js')]);
  const r = carry.resolved;
  const built = await S.buildTaiwanContent({ scenarioId: S.scenarioById(r.twScenario) ? r.twScenario : S.DEFAULT_SCENARIO, posting: 'central' });
  const cfg = built.config;
  // pack B ships Taiwan-phase events for its own scenarios (Taiwan DSL, gated on tw.f.ab_<key>)
  const twEvents = sc?.taiwan?.events || [];
  if (twEvents.length) {
    const { defs, locales } = AD.toEventDefs(twEvents, { homeScope: 'home' });
    const have = new Set(built.content.extraEvents.map((d) => d.id));
    const add = defs.filter((d) => !have.has(d.id));
    built.content = { ...built.content, extraEvents: [...built.content.extraEvents, ...add] };
    cfg.extraEvents = built.content.extraEvents;
    for (const loc of Object.keys(built.strings)) Object.assign(built.strings[loc], locales[loc] || {});
  }
  // the pathogen: the handoff's own def (re-based to the handoff day by the engine) with the pack's overrides on top
  delete cfg.scenarioId;
  const def = carry.handoff.pathogen?.def;
  if (def && Object.keys(r.overrides || {}).length) {
    const over = clone(r.overrides);
    // an animal reservoir stays where it is (abroad): the pack's Taiwan-side processes are added to it, not put in its place
    if (Array.isArray(over.processes)) over.processes = [...(def.processes || []).filter((p) => p.kind === 'reservoir'), ...over.processes];
    cfg.scenario = { ...clone(def), ...over, seedInf: 0, preDays: 0 };
  }
  else if (!def) cfg.scenarioId = carry.handoff.pathogen?.scenarioId;
  cfg.handoff = carry.handoff;
  delete cfg.startISO;                                        // the calendar continues from the day the outbreak left
  // what Taiwan was told: gauge deltas, surveillance levels, flags
  cfg.meters = cfg.meters.map((m) => (Number.isFinite(r.meters?.[m.id]) ? { ...m, init: clamp((m.init ?? 50) + r.meters[m.id], 0, 100) } : m));
  const surv = { ...(cfg.start.surv || {}) };
  for (const [k, v] of Object.entries(r.surv || {})) surv[k] = Math.max(surv[k] || 0, v);
  cfg.start = { ...cfg.start, ...(Object.keys(surv).length ? { surv } : {}), flags: { ...(cfg.start.flags || {}), ...Object.fromEntries(r.flags.map((f) => [f, 1])) } };
  // flags handed over that no Taiwan event reads yet (reported to the Taiwan author; see the tests)
  const text = JSON.stringify(built.content.extraEvents);
  built.abroad = { unread: r.flags.filter((f) => !text.includes(`"${f}"`)) };
  return built;
}

export { regionsOf, engineRoute, AB_COUNTRY, clone };
