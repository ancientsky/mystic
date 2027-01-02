// 「歷史重演」 History as a campaign plugin (docs/CAMPAIGN_API.md): one recorded epidemic, replayed under the rules of
// its year. The pack's beats are the chapters; the debrief sets the run beside the record, with the pack's caveats.
// Pure logic: everything visible goes through ctx.queue / ctx.hud or the injected `ui` (browser only).
import { counterfactualOf, homePopM } from '../counterfactual.js';
import { clone, clamp, paragraphsOf, seriesOf } from '../taiwan/common.js';
import { T } from '../../ui/kit/dom.js';

const TONES = new Set(['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic']);
const LOSS = new Set(['catastrophe', 'mandate', 'collapse', 'ruin', 'fractured', 'no_confidence', 'split', 'resigned']);
const CF_EFFECT = { trust: (v) => ({ op: 'add', v: 'trust', x: clamp(v / 400, -0.03, 0.03) }), infodemic: (v) => ({ op: 'add', v: 'infodemic', x: clamp(v / 400, -0.03, 0.03) }) };

function restoreState(s, id, seed) {
  const base = { v: 1, campaign: id, seed: String(seed ?? ''), opened: false, beats: [], choices: [], cf: { done: [], open: null, offered: [] }, finished: false, result: null };
  if (!s || typeof s !== 'object') return base;
  const num = (x, d) => (Number.isFinite(x) ? x : d);
  return {
    ...base, seed: typeof s.seed === 'string' ? s.seed.slice(0, 64) : base.seed, opened: !!s.opened,
    beats: Array.isArray(s.beats) ? s.beats.filter((b) => b && typeof b.id === 'string').slice(0, 40).map((b) => ({ id: b.id.slice(0, 60), day: num(b.day, 0) })) : [],
    choices: Array.isArray(s.choices) ? s.choices.filter((c) => c && typeof c.event === 'string' && typeof c.choice === 'string').slice(0, 40).map((c) => ({ event: c.event.slice(0, 80), choice: c.choice.slice(0, 40), day: num(c.day, 0) })) : [],
    cf: {
      done: Array.isArray(s.cf?.done) ? s.cf.done.filter((d) => d && typeof d.id === 'string').slice(0, 8).map((d) => ({ id: d.id, day: num(d.day, 0), delegated: !!d.delegated, endingId: typeof d.endingId === 'string' ? d.endingId : null, tone: TONES.has(d.tone) ? d.tone : null, score: num(d.score, 0), maxScore: num(d.maxScore, 0), grade: typeof d.grade === 'string' ? d.grade.slice(0, 3) : null })) : [],
      open: typeof s.cf?.open === 'string' ? s.cf.open : null, offered: Array.isArray(s.cf?.offered) ? s.cf.offered.filter((x) => typeof x === 'string').slice(0, 8) : [] },
    finished: !!s.finished, result: s.result && typeof s.result === 'object' ? s.result : null,
  };
}

/** Issue #36: the longest a stretch without a chapter may last at ×1, in seconds; its last days run at the usual pace. */
const LEG = 75; const ARRIVE = 5; const JUMP_MIN = 10; const USUAL = 1.5;
/**
 * The pace of a day between two chapters. → { seconds, usual, next: day of the next chapter or null, from }
 * Real epidemics leave months between two decisions. Those months pass faster, so that the wait stays under LEG.
 */
export function legPace(c, span, day) {
  const usual = c.pace?.secondsPerDay || USUAL; let from = 0; let next = null;
  for (const b of c.beats) { const d = b.trigger.day; if (!(d >= 0)) continue; if (d < day) from = Math.max(from, d + 1); else if (next === null || d < next) next = d; }
  const end = next ?? span; const long = (end - from) * usual > LEG && end - day > ARRIVE;
  return { seconds: long ? Math.min(usual, LEG / (end - from)) : usual, usual, next, from };
}

/** Totals of a campaign's own story flags ("flag:<x>.<name>" hints) over the choices the player took, by <name>. */
export function storyFlags(c, choices, beatOf) {
  const out = {};
  for (const x of choices) {
    const o = beatOf(x.event)?.choices?.find((k) => k.id === x.choice);
    for (const [k, v] of Object.entries(o?.effects || {})) if (k.startsWith('flag:')) { const n = k.slice(k.lastIndexOf('.') + 1); out[n] = (out[n] || 0) + (Number(v) || 0); }
  }
  return out;
}
/** The campaign's named ending for this run, or null (none defined, none fits, or command was withdrawn). */
export function namedEnding(c, { verdict, share, flags }) {
  const x = { open: 0, care: 0, city: 0, reform: 0, called: 0, camel: 0, ...flags, verdict, share };
  const e = (c.endings || []).find((k) => k.when(x));
  return e ? { id: e.id, tone: e.tone, title: e.title, text: e.text, coda: c.coda?.when(x) ? c.coda.text : null } : null;
}

/**
 * built   result of buildHistoryContent()
 * ui      browser presenters or null (tests): { hud(model), stage, orders(ctx, model), debrief(ctx, model) → next, loadCase(link) }
 * world   the national world for Taiwan replays (else undefined: the shell's world)
 */
export function createHistoryPlugin({ built, seed, state: saved, ui = null, world = null, words = null, loadCase }) {
  const c = built.campaign;
  const st = restoreState(saved, c.id, seed);
  const national = c.sim.mode === 'national';
  const taiwan = national && c.sim.home === 'TWN';
  const home = { TWN: { lat: 23.7, lon: 120.95 }, KOR: { lat: 36.4, lon: 127.9 } }[c.sim.home] || null;
  const beats = c.beats.filter((b) => b.trigger.day >= 0);
  const prologue = c.beats.filter((b) => b.trigger.day < 0);
  const eventPrefix = `${built.slug}.`;
  const beatOfEvent = (eventId) => beats.find((b) => `${eventPrefix}${String(b.id).replace(/^b\./, '')}` === eventId) || null;
  const caseDefs = new Map();
  let ctx = null; let destroyed = false; let offering = false;

  const origin = () => {
    const w = ctx?.sim.world ?? world; const o = c.origin || {};
    const id = (national && o.node) || o.country || o.candidates?.[0]?.[0] || c.sim.scenario?.origins?.[0]?.[0];
    const n = w && id != null ? w.countries[w.byId[id]] : null;
    return n ? { lat: n.lat, lon: n.lon } : national && home ? home : { lat: 25, lon: 10 };
  };
  const shotsFor = () => { const o = origin(); return national ? [{ lat: o.lat, lon: o.lon, distance: 1.4, seconds: 6 }, { ...(home || o), distance: taiwan ? 3.4 : 1.7, seconds: 6 }] : [{ lat: o.lat, lon: o.lon, distance: 2.2, seconds: 7 }, { lat: clamp(o.lat * 0.5, -40, 50), lon: o.lon + 25, distance: 3.6, seconds: 7 }]; };

  // ------------------------------------------------------------------ chapters
  function presentBeat(ev, day) {
    if (st.beats.some((b) => b.id === ev.id && b.day === day)) return;
    st.beats.push({ id: String(ev.id || ev.title?.en || `beat-${day}`).slice(0, 60), day });
    const n = st.beats.length;
    ctx.queue.titleCard({ kicker: T('history.chapter.kicker', { n, year: c.era.year }), title: ev.title, seconds: 3.8 });
    ctx.queue.beat({ id: `hist-beat-${n}`, lines: paragraphsOf(ev.body), shots: shotsFor(), music: { mood: n >= beats.length ? 'hope' : n > 2 ? 'tension' : 'briefing', intensity: 0.4 } });
    if (taiwan) ctx.queue.enqueue(() => { ui?.stage?.overview?.(); });
  }

  // ------------------------------------------------------------------ the months between two chapters
  let told = -1;
  /** Set the day's length for where we are. The relaxed and the switched-off director leave it alone (docs/PACING.md). */
  function pace(day) {
    const mode = ctx.app?.settings?.get?.('pacing'); const p = legPace(c, built.span, day);
    const calm = mode === 'relaxed' || mode === 'off' || mode === false;
    ctx.clock.setSecondsPerDay?.(calm ? p.usual : p.seconds);
    if (!calm && p.seconds < p.usual * 0.8 && told !== p.from) { told = p.from; ctx.hud.log?.({ key: p.next === null ? 'history.log.quickEnd' : 'history.log.quick', params: { n: (p.next ?? built.span) - day }, sev: 'info', type: 'news' }); }
  }
  /** Days to the next chapter when it is worth offering to go there, else 0. */
  const jumpable = (day) => { const { next } = legPace(c, built.span, day); return !st.finished && next !== null && next - day >= JUMP_MIN ? next - day : 0; };
  /**
   * Step to day `to`. A film or a card on the way ends one stretch and plays first; the next stretch is queued behind it
   * (issue #37). Only something that is the player's to decide, or a stretch that gets nowhere, ends the journey.
   */
  function skip(to) {
    ctx.queue.enqueue(async () => {
      const from = ctx.clock.day(); await ctx.clock.fastForward(to, {});
      const day = ctx.clock.day(); const v = ctx.sim.view();
      if (day > from && day < to && !destroyed && !st.finished && !st.cf.open && !v.ended && !v.pendingDecisions.length) skip(to);
    });
  }
  /** The player's own way over a long wait: standing orders go on, anything that needs them stops the clock. */
  async function jump() {
    const free = () => !destroyed && !st.finished && !st.cf.open && !ctx.queue.busy() && !ctx.sim.view().pendingDecisions.length && jumpable(ctx.clock.day());
    if (!ctx) return false; const n = free(); if (!n) return false;
    const ok = await ctx.app.ui.confirm({ title: T('history.jump.title'), message: T('history.jump.text', { n }), confirmLabel: T('history.jump.go') });
    if (!ok || !free()) return false;
    skip(legPace(c, built.span, ctx.clock.day()).next); return true;
  }

  // ------------------------------------------------------------------ Case Files
  async function offerCase(link, resume = false) {
    if (offering || destroyed) return;
    offering = true; st.cf.open = link.id; if (!st.cf.offered.includes(link.id)) st.cf.offered.push(link.id);
    let def = caseDefs.get(link.id);
    if (!def) { try { def = await loadCase(link); caseDefs.set(link.id, def); } catch (e) { console.warn('[history] case file', link.id, e); } }
    if (!def || destroyed) { offering = false; st.cf.open = null; return; }
    ctx.queue.caseFile(def, { optional: !resume, kicker: T('history.cf.kicker', { year: def.era?.year ?? c.era.year }), skipNote: 'history.cf.delegated' }).then((result) => {
      offering = false;
      if (destroyed || !result || result.left) return;
      st.cf.open = null;
      if (result.delegated || result.unavailable || result.failed || result.aborted) st.cf.done.push({ id: link.id, day: ctx.clock.day(), delegated: true, endingId: null, tone: null, score: 0, maxScore: 0, grade: null });
      ctx.hud.refresh(); ctx.save.autosave();
    });
  }
  const pendingLink = () => built.links.find((l) => !st.cf.offered.includes(l.id) && st.choices.length > l.at) || null;

  // ------------------------------------------------------------------ history versus you
  function conclude(summary) {
    const view = ctx.sim.view();
    const num = c.historicalOutcome?.numeric || {};
    const nat = summary.national || null;
    const you = {
      deaths: nat ? nat.deaths : summary.deaths?.actual ?? null, reportedDeaths: nat ? nat.reportedDeaths : summary.deaths?.reported ?? null,
      cases: nat ? nat.infections : summary.infections?.actual ?? null, reportedCases: nat ? nat.reportedCases : summary.infections?.reported ?? null, days: view.day,
    };
    const shadow = { deaths: nat ? nat.counterfactualDeaths : summary.deaths?.counterfactual ?? null, cases: nat ? null : summary.infections?.counterfactual ?? null };
    // the pack's target band says what the record counts (deaths as they really were, or as they were reported)
    const tb = c.targetBand || {}; const band = tb.deaths || {}; const cband = tb.cases || {};
    const count = band.count === 'reported' ? 'reported' : 'actual';
    const hist = { deaths: num.deaths ?? null, low: num.low ?? null, high: num.high ?? null, count, band: Number.isFinite(band.low) && Number.isFinite(band.high) ? { low: band.low, high: band.high } : null,
      cases: num.cases ?? null, casesLow: num.casesLow ?? null, casesHigh: num.casesHigh ?? null, casesCount: cband.count || null, days: num.days ?? null,
      basis: num.basis || num.note || null, basisText: tb.basis || null };
    // the verdict is a position relative to the recorded range, never a score; like is compared with like
    const mine = count === 'reported' ? you.reportedDeaths : you.deaths;
    let verdict = 'nofigure';
    if (Number.isFinite(mine) && Number.isFinite(band.low) && Number.isFinite(band.high)) verdict = mine < band.low ? 'lower' : mine > band.high ? 'higher' : 'within';
    else if (Number.isFinite(hist.deaths) && Number.isFinite(mine)) {
      const lo = Number.isFinite(hist.low) ? hist.low : hist.deaths; const hi = Number.isFinite(hist.high) ? hist.high : hist.deaths;
      verdict = mine < lo * 0.8 ? 'lower' : mine > hi * 1.25 ? 'higher' : 'within';
    }
    const early = view.day < built.span - 1 && !!view.ended;
    // command withdrawn part-way: the figures stop early and are not set against the record. A script that ran to its
    // last recorded day is complete, whatever ending the engine names for it: that is not history's verdict.
    const lost = early && LOSS.has(summary.trigger);
    if (lost) verdict = 'nofigure';
    const named = lost ? null : namedEnding(c, { verdict, share: shadow.deaths > 0 && Number.isFinite(you.deaths) ? you.deaths / shadow.deaths : 1, flags: storyFlags(c, st.choices, beatOfEvent) });
    const tone = named ? named.tone : lost ? (TONES.has(summary.tone) ? summary.tone : 'grim') : verdict === 'higher' ? 'grim' : 'bittersweet';
    const fc = { verified: 0, secondary: 0, memory: 0 };
    for (const f of built.factcheck) if (fc[f.confidence] !== undefined) fc[f.confidence]++;
    return {
      kind: 'history', campaignId: 'history', id: c.id, year: c.era.year, origin: (() => { try { const n = origin(); return n && Number.isFinite(n.lat) ? { lat: n.lat, lon: n.lon } : null; } catch { return null; } })(), eraLabel: c.era.label, title: c.title, subtitle: c.subtitle, national,
      endingId: `hist.${lost ? 'lost' : verdict}`, tone, named, verdict, lost, early, engineEnding: lost ? summary.endingId || null : null, engineTitle: lost ? summary.title || summary.titleKey || null : null, trigger: summary.trigger || null,
      days: view.day, span: built.span,
      compare: { history: hist, you, shadow },
      cf: counterfactualOf(summary, national ? homePopM(ctx.sim.world, c.sim.home) : null), recordEnds: summary.endingId === 'record_ends',
      record: { cases: c.historicalOutcome?.cases || null, deaths: c.historicalOutcome?.deaths || null, duration: c.historicalOutcome?.duration || null, uncertainty: c.historicalOutcome?.uncertainty || null, sources: (c.historicalOutcome?.sources || []).slice(0, 8) },
      factcheck: { counts: fc, total: built.factcheck.length, entries: built.factcheck.map((f) => ({ field: f.field, claim: f.claim, claimText: f.claimText || null, urls: Array.isArray(f.urls) ? f.urls.filter((u) => typeof u === 'string').slice(0, 4) : [], confidence: f.confidence, note: f.note })) },
      unavailable: (c.eraRules?.unavailable || []).slice(0, 24), eraNote: c.eraRules?.note || null, victory: c.victory || null,
      choices: st.choices.map((x) => { const b = beatOfEvent(x.event); const ch = b?.choices?.find((k) => k.id === x.choice); return { day: x.day, title: b?.title || null, label: ch?.label || null }; }).filter((x) => x.title),
      cases: st.cf.done.map((d) => ({ ...d, title: caseDefs.get(d.id)?.title || null })),
      series: seriesOf(summary), stats: { decisions: summary.stats?.decisions ?? 0, actions: summary.stats?.actions ?? 0, trust: nat ? nat.trust : summary.meters?.trust ?? null },
    };
  }

  const plugin = {
    id: 'history', ownsEnding: true, briefing: false,
    // the opening film of a history scenario: the year and the place it began (docs/CINE_API.md)
    opening() { let o = null; try { o = origin(); } catch { o = null; } return { id: 'opening:history', ctx: { year: c.era.year, lat: o?.lat ?? 23.7, lon: o?.lon ?? 120.95, title: c.title } }; },
    config: built.config, content: built.content,
    world: world ? () => world : undefined,
    model: null,

    onStart(c0, { restored }) {
      ctx = c0;
      pace(c0.clock.day());
      ui?.stage?.start(c0, { restored, focus: origin(), national: taiwan });
      const view = c0.sim.view();
      if (view.ended || st.finished) { finishNow(); return; }
      if (restored) {
        const open = st.cf.open && built.links.find((l) => l.id === st.cf.open);
        if (open) offerCase(open, true);
        return;
      }
      c0.queue.titleCard({ kicker: T('history.open.kicker', { year: c.era.year }), title: c.title, sub: c.subtitle || c.era.label, seconds: 5 });
      c0.queue.beat({ id: 'hist-open', lines: [...prologue.flatMap((b) => paragraphsOf(b.body)).slice(0, 2), ...paragraphsOf(c.briefing)], shots: shotsFor(), music: { mood: 'briefing', intensity: 0.35 } });
      if (ui?.orders) c0.queue.enqueue(() => ui.orders(c0, plugin.model));
      c0.queue.enqueue(() => { st.opened = true; c0.hud.refresh(); c0.save.autosave(); });
    },

    onDay(c0, events) {
      ctx = c0;
      if (st.finished) return;
      const view = c0.sim.view(); pace(view.day);
      for (const ev of events || []) if (ev && ev.type === 'beat' && ev.title) presentBeat(ev, view.day);
      if (view.ended || view.day >= built.span) { if (!c0.queue.busy() && !view.pendingDecisions.length) finishNow(); return; }
      const link = pendingLink();
      if (link && !offering && !st.cf.open && !c0.queue.busy() && !view.pendingDecisions.length) offerCase(link);
    },
    filterEvent(ev) { return !(ev && ev.type === 'beat'); },           // chapters are shown as title cards, not as ticker lines

    onDecision(c0, eventId, choiceId) {
      if (typeof eventId === 'string' && eventId.startsWith(eventPrefix)) st.choices.push({ event: eventId, choice: String(choiceId), day: c0.clock.day() });
    },

    onCaseResult(c0, caseId, result) {
      if (!result || result.aborted) return;
      const effects = [];
      for (const e of result.effects || []) if (CF_EFFECT[e.key] && Number.isFinite(e.value)) effects.push(CF_EFFECT[e.key](e.value));
      if (effects.length) { try { c0.sim.api.applyEffects?.(c0.sim.state, c0.sim.world, effects, { source: `casefile:${caseId}` }); } catch (e) { console.warn('[history] case effects', e); } }
      st.cf.done.push({ id: caseId, day: c0.clock.day(), delegated: false, endingId: result.endingId || null, tone: TONES.has(result.tone) ? result.tone : null, score: Number(result.score) || 0, maxScore: Number(result.maxScore) || 0, grade: typeof result.grade === 'string' ? result.grade : null });
      c0.hud.log({ key: 'history.log.cfDone', params: { title: caseDefs.get(caseId)?.title || '' }, sev: 'info', type: 'news' });
    },

    async onEnd(c0, summary) {
      ctx = c0;
      let model = null;
      try { model = conclude(summary); } catch (e) { console.error('[history] conclude', e); }
      st.result = model ? { endingId: model.endingId, tone: model.tone } : null;
      if (!model) return { handled: true, next: 'title' };
      let next = 'title';
      if (ui?.debrief) { try { next = (await ui.debrief(c0, model)) || 'title'; } catch (e) { console.error('[history] debrief', e); } }
      return { handled: true, endingId: model.endingId, tone: model.tone, next, model };
    },

    serialize() { return clone(st); },
    destroy() { destroyed = true; try { ui?.destroy?.(); ui?.stage?.destroy(); } catch (e) { console.warn(e); } },

    state: st, campaign: c, conclude,
  };
  function finishNow() { st.finished = true; ctx.finish({ kind: 'history', campaign: c.id }); }
  plugin.model = { kind: 'history', campaign: c, national, span: built.span, beats, state: st, links: built.links, factcheck: built.factcheck, flagPrefix: 'nat', words: taiwan || !national ? null : words, jump, jumpable };
  if (ui?.hud) plugin.hud = ui.hud(plugin.model);
  return plugin;
}
