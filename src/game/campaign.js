// Campaign host: the controller side of docs/CAMPAIGN_API.md. Resolves the plugin, builds `ctx`, runs the hooks,
// owns the hour clock and the presentation helpers a story needs (beats, title cards, embedded case files, cards).
import { T } from '../ui/kit/dom.js';
import { cleanCampaign, plainJson } from './save.js';

const sleep = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
const CONTROLLER_KEYS = ['campaign', 'commander', 'daily'];

/** Config keys that belong to the controller, never to the sim. */
export function simConfigOf(config) { const c = { ...(config || {}) }; for (const k of CONTROLLER_KEYS) delete c[k]; return c; }

/**
 * Find or build the plugin for this session.
 *   given     a ready plugin object passed to startGame (tests, tools) — wins over everything else
 *   desc      { id, options, state? } from config.campaign (new game) or from the save
 * → { plugin, desc, def } or { plugin: null } for an ordinary game. Throws Error('hud.error.campaign') when a named
 * campaign cannot be built (a campaign save is never loaded as a plain game).
 */
export async function resolveCampaign(app, { given, desc, seed }) {
  if (given && typeof given === 'object') return { plugin: given, desc: { id: String(given.id || 'custom'), options: desc?.options || {}, state: desc?.state ?? null, marks: desc?.marks || {}, hourOffset: desc?.hourOffset || 0 }, def: null };
  if (!desc || typeof desc.id !== 'string') return { plugin: null, desc: null, def: null };
  let def = null;
  try {
    const reg = await import('../campaign/index.js');
    await reg.loadCampaigns();
    def = reg.getCampaign(desc.id);
  } catch (e) { console.error('[game] campaign registry', e); }
  if (!def || def.status !== 'ready' || !def.create) throw Object.assign(new Error('hud.error.campaign'), { code: 'hud.error.campaign' });
  const plugin = await def.create(app, { seed, options: desc.options || {}, state: desc.state ?? undefined });
  if (!plugin || typeof plugin !== 'object') throw Object.assign(new Error('hud.error.campaign'), { code: 'hud.error.campaign' });
  return { plugin, desc: { id: def.id, options: desc.options || {}, state: desc.state ?? null, marks: desc.marks || {}, hourOffset: desc.hourOffset || 0 }, def };
}

/**
 * deps: { app, plugin, desc, sim, world, state(), view(), config, enqueue, busy, clock, hud, render, audio, log,
 *         flush(), playCine(id, ctx), hasCine(id), runDecisions(), fastForward(toDay, opts), finish(result), autosave(),
 *         present, casefile? }   present() → { beat, titleCard, card, takeOrDelegate } (src/ui/campaign/present.js, lazy);
 *         casefile() → { playCaseFile } replaces the Case File player (headless tests)
 */
export function createCampaignHost(deps) {
  const { app, plugin, desc, sim, world, clock, hud, enqueue } = deps;
  let hookDepth = 0; let dirty = false; let destroyed = false;
  const marks = { ...(desc.marks || {}) };
  let hourOffset = Number.isFinite(desc.hourOffset) ? desc.hourOffset : 0;
  let lastHour = -1; let maxHour = 0;
  const warned = new Set();
  const warn = (what, e) => { if (!warned.has(what)) { warned.add(what); console.warn(`[campaign:${plugin.id}] ${what}`, e ?? ''); } };

  const hook = (name, ...args) => {
    if (destroyed || typeof plugin[name] !== 'function') return undefined;
    hookDepth++;
    try { return plugin[name](...args); } catch (e) { console.error(`[campaign:${plugin.id}] ${name}`, e); return undefined; } finally { hookDepth--; }
  };
  const flush = () => { if (dirty && !hookDepth && !destroyed) { dirty = false; deps.flush(); } };

  // ---- hour clock
  const rawHour = () => deps.view().day * 24 + clock.fraction() * 24 + hourOffset;
  const hour = () => { const h = rawHour(); if (h > maxHour) maxHour = h; return maxHour; };
  function stamp(h = hour()) {
    const whole = Math.floor(h + 1e-9); const day = Math.floor(whole / 24);
    return { day, hh: ((whole % 24) + 24) % 24, mm: Math.floor((h - whole) * 60) };
  }
  /** Fire onHour for every whole hour crossed since the last call (a long jump reports only its last day). */
  function hours() {
    if (typeof plugin.onHour !== 'function' || destroyed) return;
    const now = Math.floor(hour());
    if (lastHour < 0) { lastHour = now; return; }
    if (now <= lastHour) return;
    let from = lastHour + 1; if (now - from > 48) from = now - 23;
    lastHour = now;
    for (let h = from; h <= now; h++) hook('onHour', ctx, h);
    flush();
  }

  // ---- presentation helpers (all run through the serial queue)
  const ui = () => deps.present();
  async function restoreAfterPresentation() {
    if (destroyed) return;
    app.ui.letterbox(false); hud.setCine(false); hud.setQuiet(false);
    try { if (deps.render.frameFor) deps.render.frameFor(null); else deps.render.setOffset(0, 0.02); deps.render.setInteractive(true); } catch { /* renderer optional */ }
    deps.refresh();
  }
  const queue = {
    enqueue,
    busy: () => deps.busy(),
    beat(beat) {
      return enqueue(async () => {
        const b = typeof beat === 'string' ? { id: beat } : (beat || {});
        hud.closePanel();
        if (b.id && deps.hasCine(b.id)) { await deps.playCine(b.id, { beat: b }); return; }
        if (!b.lines?.length && !b.title) return;
        hud.setCine(true); deps.audio.lock?.(true);
        try { await (await ui()).beat(app, b, { reduced: !!app.settings.isReducedMotion?.() }); } catch (e) { warn('beat', e); }
        finally { deps.audio.lock?.(false); await restoreAfterPresentation(); }
      });
    },
    titleCard(card) {
      return enqueue(async () => {
        hud.closePanel(); hud.setCine(true);
        try { await (await ui()).titleCard(app, card || {}); } catch (e) { warn('titleCard', e); }
        finally { await restoreAfterPresentation(); }
      });
    },
    card(card) {
      let chosen = null;
      return enqueue(async () => { hud.closePanel(); try { chosen = await (await ui()).card(app, card || {}); } catch (e) { warn('card', e); } }).then(() => chosen);
    },
    decisions() { return enqueue(() => deps.runDecisions()); },
    /**
     * Embedded Case File. Optional ones first show the take / delegate card. Progress is kept in the save
     * (mark `cf:<id>`) so a chapter resumes where the player stopped.
     */
    caseFile(caseDef, opts = {}) {
      let result = null;
      return enqueue(async () => {
        if (!caseDef?.id) { result = { aborted: true, endingId: null, effects: [] }; return; }
        const key = `cf:${caseDef.id}`;
        hud.closePanel();
        if (opts.optional && !marks[key]) {
          const pick = await (await ui()).takeOrDelegate(app, { caseDef, skipNote: opts.skipNote, delegateLabel: opts.delegateLabel, kicker: opts.kicker });
          if (pick === 'delegate') { result = { delegated: true }; return; }
        }
        let mod;
        try { mod = deps.casefile ? await deps.casefile() : await import('../casefile/index.js'); } catch (e) { warn('casefile module', e); result = { aborted: true, endingId: null, effects: [], unavailable: true }; return; }
        hud.setCine(true); deps.audio.lock?.(true);
        try {
          // a chapter the player walked away from is offered again until it has an ending: the story cannot skip it
          for (let attempt = 0; attempt < 50 && !destroyed; attempt++) {
            result = await mod.playCaseFile(app, caseDef, {
              vars: opts.vars, embedded: true, resume: marks[key] || opts.resume || undefined,
              onProgress: (s) => { try { marks[key] = plainJson(s); } catch { delete marks[key]; } opts.onProgress?.(s); deps.touch(); },
            });
            if (!result?.aborted || opts.allowAbort) break;
            deps.autosave();
            const again = await (await ui()).card(app, { kicker: T('campaign.cf.paused.kicker'), title: T('campaign.cf.paused.title'), body: T('campaign.cf.paused.body'), tone: 'info', size: 'sm', dismissible: false,
              actions: [{ id: 'quit', labelKey: 'campaign.cf.paused.quit' }, { id: 'resume', labelKey: 'campaign.cf.paused.resume', primary: true }] });
            if (again === 'quit') { result = { ...result, left: true }; break; }
          }
        } catch (e) { warn('casefile', e); result = { aborted: true, endingId: null, effects: [], failed: true }; }
        finally { deps.audio.lock?.(false); await restoreAfterPresentation(); }
        if (result && !result.aborted) delete marks[key];
        if (result?.left) { deps.autosave(); setTimeout(() => app.quitToTitle(), 0); return; }
        hook('onCaseResult', ctx, caseDef.id, result); flush();
        deps.autosave();
      }).then(() => result);
    },
  };

  const ctx = {
    app, campaign: plugin, get config() { return deps.config; },
    sim: {
      api: sim, world, get state() { return deps.state(); },
      view: () => deps.view(),
      summarize: () => sim.summarize(deps.state(), world), truth: () => sim.getTruth(deps.state(), world),
      apply(action, o = {}) {
        let r;
        try { r = sim.applyAction(deps.state(), world, action); } catch (e) { warn(`action ${action?.type}`, e); return { ok: false, reason: 'hud.error.generic' }; }
        if (!r.ok && !o.soft) warn(`action refused ${action?.type}: ${r.reason}`);
        dirty = true; flush();
        return r;
      },
      triggerEvent(id, o = {}) { try { const r = sim.triggerEvent ? sim.triggerEvent(deps.state(), world, id, o) : { ok: false }; dirty = true; flush(); return r; } catch (e) { warn(`triggerEvent ${id}`, e); return { ok: false }; } },
      applyHook(spec) { try { const r = sim.applyHook ? sim.applyHook(deps.state(), world, spec) : { ok: false }; dirty = true; flush(); return r ?? { ok: true }; } catch (e) { warn(`applyHook ${spec?.hook}`, e); return { ok: false }; } },
      applyEffects(effects) {
        if (typeof sim.applyEffects !== 'function') return { ok: false, reason: 'unsupported' };
        try { const r = sim.applyEffects(deps.state(), world, effects); dirty = true; flush(); return r ?? { ok: true }; } catch (e) { warn('applyEffects', e); return { ok: false }; }
      },
    },
    hud: {
      refresh: () => deps.refresh(),
      openPanel: (id) => hud.openPanel(id), closePanel: (id) => hud.closePanel(id),
      highlight: (sel, o) => hud.highlight(sel, o),
      /** Shown only while the map is in view: during a cutscene, chapter or decision the feed line is enough. `force` overrides. */
      toast: (o) => { if (deps.busy() && !o?.force) return null; return app.ui.toasts.show({ timeout: 5200, ...o }); },
      receipt: (r) => hud.receipt(r),
      log({ key, params, sev = 'info', type = 'news', ci } = {}) { if (typeof key !== 'string') return; const e = deps.log.add({ day: deps.view().day, type, key, params, sev, ci }); if (e) hud.feed(e); },
      setQuiet: (on) => hud.setQuiet(on), setCine: (on) => hud.setCine(on),
    },
    /** Renderer effects a story may ask for; all optional and feature-detected (docs/RENDER_API.md r3). */
    fx: { glitch: (amount) => { try { deps.render.glitch?.(amount); } catch { /* optional */ } } },
    queue,
    clock: {
      day: () => deps.view().day,
      pause: (reason = 'campaign') => clock.pause(reason), resume: (reason = 'campaign') => clock.resume(reason),
      setSpeed: (n) => clock.setSpeed(n), speed: () => clock.getSpeed(),
      /** Pace of the day; hour-paced stories (s > 6) keep the played part of a day across pauses. */
      setSecondsPerDay(s) { const v = clock.setSecondsPerDay(s); clock.keepFraction(v > 6); return v; }, secondsPerDay: () => clock.secondsPerDay(),
      fastForward: (toDay, o) => deps.fastForward(toDay, o),
      hour, stamp,
      setHourOffset(h) { if (Number.isFinite(h)) { hourOffset = Math.min(48, Math.max(-48, h)); } },
    },
    save: {
      autosave: () => deps.autosave(),
      mark(key, value) { if (typeof key !== 'string' || key.length > 64) return; if (value === undefined || value === null) delete marks[key]; else { try { marks[key] = plainJson(value); } catch { /* not JSON: ignored */ } } deps.touch(); },
      read: (key) => marks[key],
    },
    finish: (result) => deps.finish(result),
  };

  return {
    ctx, hook,
    start(restored) { lastHour = Math.floor(hour()); const r = hook('onStart', ctx, { restored: !!restored }); flush(); return r; },
    /** Sync part of the day: the plugin may apply sim calls; returns true when it changed the sim. */
    day(events) { hook('onDay', ctx, events); const d = dirty; dirty = false; return d; },
    hours,
    filter(ev) { if (typeof plugin.filterEvent !== 'function') return true; try { return plugin.filterEvent(ev) !== false; } catch { return true; } },
    decision(eventId, choiceId, d) { hook('onDecision', ctx, eventId, choiceId, d); flush(); },
    action(action, result) { hook('onAction', ctx, action, result); flush(); },
    end(summary) { return hook('onEnd', ctx, summary); },
    /** The campaign block of a save, or null when the plugin's state is not storable. */
    saveBlock() {
      let state = null;
      try { state = typeof plugin.serialize === 'function' ? plugin.serialize() : null; } catch (e) { warn('serialize', e); }
      const block = cleanCampaign({ id: desc.id, options: desc.options, state, marks, hourOffset });
      if (!block) warn('state is not plain JSON or too large: saved without campaign state');
      return block;
    },
    destroy() { if (destroyed) return; try { plugin.destroy?.(); } catch (e) { console.warn(e); } destroyed = true; },
  };
}
export { sleep };
