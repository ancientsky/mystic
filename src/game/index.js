// Game controller: owns one run. Creates or restores the sim, drives the day clock, binds the sim to the globe,
// the score and the HUD, autosaves, and hands the finished run to the ending / after-action flow.
// Contract: docs/SHELL_API.md §2 and docs/DESIGN.md §7.
import { T } from '../ui/kit/dom.js';
import { Modal } from '../ui/kit/overlay.js';
import { Button } from '../ui/kit/controls.js';
import { h, icon } from '../ui/hud/util.js';
import { getLang, t, fmtDate, hasKey } from '../i18n/index.js';
import { createClock, SPEEDS } from './clock.js';
import { tensionOf, threatLevel, isReceding } from './threat.js';
import { createLog } from './log.js';
import { buildSaveMeta, packSave, unpackSave, createAutosaver, cleanCommander } from './save.js';
import { sitrepDue, sitrepData, snapshot, nextStep } from './pacing.js';
import { createRenderBinding } from './bindings/render.js';
import { createAudioBinding } from './bindings/audio.js';
import { createHud, DESKS } from '../ui/hud/index.js';
import { toneGrade } from '../ui/hud/ending.js';
import { deployTeam } from '../ui/hud/teams.js';

const IRREVERSIBLE = new Set(['gov.pheic', 'gov.endpheic', 'rd.cancel', 'gov.resign']);
const COACH_TARGET = { intel: 'btn-intel', tech: 'btn-tech', teams: 'btn-teams', log: 'btn-log' };
const sleep = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
const timeout = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), sleep(ms)]);

/** Optional sibling modules: each is imported once per page and may be missing or half-built. */
let optional = null;
function loadOptional() {
  if (!optional) {
    const get = (p) => p.then((m) => m, () => null);
    optional = Promise.all([get(import('../cine/index.js')), get(import('../meta/index.js')), get(import('../data/events/index.js'))])
      .then(([cine, meta, events]) => ({ cine, meta, events }));
  }
  return optional;
}

export async function startGame(app, { config, save } = {}) {
  const sim = app.sim; const world = app.world;
  if (!sim || !world) throw new Error('sim.error.bad_world');
  const mods = await loadOptional();

  // ------------------------------------------------------------------ state
  let state; let cfg; let restored = null;
  if (save) {
    restored = unpackSave(save.payload);
    state = sim.deserialize(restored.simText, world);
    cfg = { ...state.config, commander: restored.config.commander || cleanCommander(save.meta?.commander), daily: restored.config.daily };
  } else {
    const c = config || {};
    const extra = Array.isArray(c.extraEvents) ? c.extraEvents : Array.isArray(mods.events?.GLOBAL_EVENTS) ? mods.events.GLOBAL_EVENTS : undefined;
    state = sim.createGame(world, { ...c, extraEvents: extra });
    cfg = { ...state.config, commander: cleanCommander(c.commander), daily: !!c.daily };
  }
  let view = sim.getView(state, world);
  const ui = restored?.ui || { speed: 1, layer: 'infection', selected: null, originCi: -1, lastSitrep: -1, seenCine: [], beats: [], sitrepBase: null, camera: null };
  const seen = new Set(ui.beats);
  const log = createLog(restored?.log);
  let playSeconds = restored?.playSeconds || 0;

  let destroyed = false; let ended = !!view.ended; let endStarted = false; let failed = false;
  let tension = tensionOf(view); let selected = null; let scope = { kind: 'global' };
  let targeting = null; let flowDepth = 0; let chain = Promise.resolve(); let decisionsQueued = false;
  let collect = null; let hudErrors = 0; let lastHudMs = 0; let maxHudMs = 0; let hudTicks = 0; let hudMsSum = 0; let bindMsSum = 0;
  const offs = [];

  let cine = null; let meta = null;
  try { cine = mods.cine?.createCine?.(app) || null; cine?.resetDirector?.(); } catch (e) { console.warn('[game] cinematics unavailable', e); }
  try { meta = mods.meta?.createMeta?.(app) || null; } catch (e) { console.warn('[game] meta unavailable', e); }
  const metaCall = (name, ...args) => { try { return typeof meta?.[name] === 'function' ? meta[name](...args) : undefined; } catch (e) { console.warn(`[game] meta.${name}`, e); return undefined; } };

  // ------------------------------------------------------------------ services
  const reduced = () => !!app.settings.isReducedMotion?.();
  const pref = (k) => app.profile.get(`hud.${k}`, true) !== false;
  const setPref = (k, v) => { app.profile.update({ hud: { [k]: !!v } }); if (k === 'advisors') hud.advisor.setMuted(!v); };
  const clock = createClock({ onDay: dayStep });
  clock.setSpeed(ui.speed); clock.pause('intro');
  const render = createRenderBinding({ app, world, clock, reducedMotion: reduced });
  const audio = createAudioBinding({ app, world, screen: (lat, lon, out) => render.screen(lat, lon, out), enabled: () => pref('radio') });
  if (ui.originCi >= 0) render.setOrigin(ui.originCi);
  if (render.LAYERS.includes(ui.layer)) render.setLayer(ui.layer);

  const game = {
    get state() { return state; }, world, sim,
    view: () => view,
    perform, pickTarget, cancelTarget, notify,
    select, selected: () => selected, focus: (id) => render.focus(id),
    scope: () => scope, setScope,
    togglePause: () => { if (!flowDepth && !ended) { const running = clock.toggle('user'); if (!running) autosaver.flush('pause', view.day); } },
    setSpeed: (n) => clock.setSpeed(n), resume: (r) => clock.resume(r), pause: (r) => clock.pause(r),
    layer: () => render.getLayer(), layers: () => render.LAYERS, layerLegend: (id) => render.legend(id),
    setLayer: (id) => { if (render.setLayer(id, view)) { ui.layer = id; hud.dock.drawLayers(); audio.sfx('ui.click'); } },
    highlight: (ids) => render.highlight(ids),
    log, dateOf: (day) => fmtDate(day, view.startISO),
    pref, setPref,
    onPanel: (id, open) => { app.bus.emit('game:panel', { id, open }); },
    hud: null,
  };
  const hud = createHud({ app, sim, world, game });
  game.hud = { highlight: hud.highlight, openPanel: hud.openPanel, closePanel: hud.closePanel, clearHighlight: hud.clearHighlight };
  hud.advisor.setMuted(!pref('advisors'));

  const autosaver = createAutosaver({ interval: () => (ended && endStarted ? 0 : app.settings.get('autosave')), startDay: view.day, save: () => { writeSave(app.storage.AUTOSAVE_SLOT); return true; } });

  // ------------------------------------------------------------------ saving
  function getSaveData() {
    ui.speed = clock.getSpeed(); ui.layer = render.getLayer(); ui.selected = selected; ui.originCi = render.getOrigin(); ui.camera = render.camera(); ui.beats = [...seen].slice(-64);
    const summary = view.ended ? safe(() => sim.summarize(state, world)) : null;
    const label = hasKey(view.scenario.nameKey) ? t(view.scenario.nameKey) : '';
    return {
      meta: buildSaveMeta({ view, config: cfg, summary, playSeconds, lang: getLang(), version: app.version, label }),
      payload: packSave({ simText: sim.serialize(state), config: cfg, ui, log: log.toJSON(), playSeconds }),
    };
  }
  function writeSave(slot) { const d = getSaveData(); app.storage.writeSave(slot, d); return d; }
  const safe = (fn) => { try { return fn(); } catch (e) { console.warn('[game]', e); return null; } };

  // ------------------------------------------------------------------ flow queue (cutscenes, decisions, reports)
  /** Run `fn` after everything already queued; the clock holds while anything is in the queue. */
  function enqueue(fn) {
    flowDepth++; clock.pause('flow');
    const job = chain.then(() => (destroyed ? undefined : fn())).catch((e) => { console.error('[game] flow', e); app.ui.letterbox(false); hud.setCine(false); })
      .then(() => { flowDepth--; if (flowDepth === 0 && !destroyed) { clock.resume('flow'); refresh(); } });
    chain = job; return job;
  }

  // ------------------------------------------------------------------ per-day pipeline
  function dayStep() {
    if (destroyed || ended || failed || flowDepth) return false;
    let ok;
    try { ok = sim.step(state, world); } catch (e) { simFailure(e); return false; }
    if (!ok) { afterChange(false); return false; }
    afterChange(true);
    return flowDepth === 0 && !ended;
  }

  /** Drain the outbox and bring every consumer up to date. `dayPassed` is false after a player action. */
  function afterChange(dayPassed) {
    const events = sim.drainOutbox(state);
    view = sim.getView(state, world);
    tension = tensionOf(view);
    for (let i = 0; i < events.length; i++) handleEvent(events[i]);
    let t0 = performance.now(); const tb = t0;
    try {
      render.syncDay(view, tension, !dayPassed);
      audio.flushDay(); audio.syncDay(view, tension, { ticking: dayPassed && !view.blocked, speed: clock.getSpeed() });
      t0 = performance.now(); if (dayPassed) bindMsSum += t0 - tb;
      hud.update(view, { threat: threatLevel(view, tension), receding: isReceding(view) });
      hudErrors = 0;
    } catch (e) { console.error('[game] presentation', e); if (++hudErrors >= 3) simFailure(e); }
    lastHudMs = performance.now() - t0; if (dayPassed) { hudTicks++; hudMsSum += lastHudMs; if (lastHudMs > maxHudMs) maxHudMs = lastHudMs; }
    app.bus.emit('game:day', { view });
    if (view.pendingDecisions.length && !decisionsQueued) { decisionsQueued = true; enqueue(runDecisions); }
    if (view.ended && !endStarted) { ended = true; endStarted = true; clock.pause('ended'); enqueue(() => endFlow(false)); return; }
    if (dayPassed) {
      const cue = safe(() => cine?.cueForDay?.(view.day, view)); if (cue) enqueue(() => playCine(cue.id, cue.ctx));
      if (sitrepDue(view, ui.lastSitrep)) enqueue(runSitrep);
      coach();
      autosaver.onDay(view.day);
    } else autosaver.touch();
  }

  function handleEvent(ev) {
    const entry = log.add(ev);
    if (collect && entry) collect.push(entry);
    app.bus.emit('game:sim', { ev });
    metaCall('onSimEvent', ev, view);
    render.onEvent(ev, view); audio.onEvent(ev, view.day);
    if (entry) hud.feed(entry);
    if (ev.type === 'decision' || ev.type === 'end') return;
    if (ev.type === 'objective' && (ev.status === 'done' || ev.status === 'failed')) {
      app.ui.toasts.show({ tone: ev.status === 'done' ? 'success' : 'warning', icon: 'target', title: T(ev.key, ev.params), timeout: 6000 });
    }
    const cue = safe(() => cine?.cueForEvent?.(ev, view));
    if (cue) { enqueue(() => playCine(cue.id, cue.ctx)); return; }
    if (!cine) beatFor(ev);
  }

  /** Re-publish the current view (after a cutscene, a language change or a restored tab). */
  function refresh() {
    if (destroyed) return;
    view = sim.getView(state, world);
    safe(() => { render.syncDay(view, tension, true); audio.syncDay(view, tension, {}); hud.update(view, { threat: threatLevel(view, tension), receding: isReceding(view) }); });
  }

  // ------------------------------------------------------------------ cutscenes and built-in beats
  async function playCine(id, ctx) {
    if (!cine?.has?.(id) || destroyed) return;
    hud.closePanel(); cancelTarget(); hud.setCine(true); audio.lock(true); render.setQuiet(true);
    try { await cine.play(id, { ...ctx, view }); } finally { render.setQuiet(false); audio.lock(false); hud.setCine(false); if (!destroyed && !ended) render.setInteractive(true); }
  }
  /** Without the cinematics module the big moments still get a beat: letterbox, camera move, one narrated line. */
  function beatFor(ev) {
    let id = null; let key = null; let params = ev.params; let ci = ev.ci;
    if (ev.cine === 'detection') { id = 'detection'; key = 'hud.beat.detected'; }
    else if (ev.cine === 'pheic') { id = 'pheic'; key = 'hud.beat.pheic'; ci = undefined; }
    else if (ev.type === 'variant' && !seen.has('beat:variant')) { id = 'variant'; key = 'hud.beat.variant'; }
    else if (ev.key === 'sim.news.vaccine_approved') { id = 'vaccine'; key = 'hud.beat.vaccine'; ci = undefined; }
    if (!id || seen.has(`beat:${id}`)) return;
    seen.add(`beat:${id}`);
    enqueue(async () => {
      hud.closePanel(); hud.setCine(true); app.ui.letterbox(true);
      if (Number.isInteger(ci)) render.focus(ci, { seconds: 2.2 }); else render.focus({ lat: 25, lon: view.hq?.lon ?? 10 }, { distance: 4.2, seconds: 2.4 });
      await timeout(app.say(T(key, params), { role: 'narrator', priority: 3 }), 9000);
      await sleep(500);
      app.ui.letterbox(false); hud.setCine(false);
    });
  }

  // ------------------------------------------------------------------ decisions
  async function runDecisions() {
    try {
      let n = 0;
      while (!destroyed && view.pendingDecisions.length) {
        const d = view.pendingDecisions[0]; const total = view.pendingDecisions.length + n; n++;
        hud.closePanel(); cancelTarget(); app.ui.letterbox(true); hud.setQuiet(true);
        render.setOffset(-0.16, 0.02);
        if (Number.isInteger(d.ci) && world.countries[d.ci]) render.focus(d.ci, { distance: 2.7, seconds: 1.8 });
        audio.sfx(d.urgent ? 'alert.critical' : 'decision.open');
        app.bus.emit('game:decision', { decision: d });
        await hud.decision(d, { index: n, total, resolve: (choiceId) => {
          collect = [];
          let r;
          try { r = sim.resolveDecision(state, world, d.id, choiceId); } catch (e) { collect = null; simFailure(e); return { ok: false, reason: 'hud.error.generic' }; }
          if (r.ok) afterChange(false);
          const events = collect; collect = null;
          for (const e of events) if (e.t === 'decisionResult' && typeof d.titleKey === 'string') { e.tk = d.titleKey; if (d.params) e.tp = d.params; }
          return { ...r, events };
        } });
        if (failed) break;
      }
    } finally {
      decisionsQueued = false;
      app.ui.letterbox(false); hud.setQuiet(false); render.setOffset(0, 0.02);
      autosaver.touch();
    }
  }

  async function runSitrep() {
    if (destroyed || ended || view.blocked) return;
    const data = sitrepData(view, ui.sitrepBase);
    ui.lastSitrep = view.day; ui.sitrepBase = snapshot(view);
    hud.closePanel(); audio.sfx('radio');
    await hud.sitrep(data, safe(() => sim.summarize(state, world)));
    autosaver.flush('sitrep', view.day);
  }

  // ------------------------------------------------------------------ onboarding
  let coachKey = '';
  function coach() {
    if (meta?.tutorial && tutorialRunning) return;
    if (view.day > 240 || app.profile.get('hud.coachRuns', 0) > 2) return;
    const step = nextStep(view);
    if (step.key === coachKey || seen.has(`coach:${step.key}`) || hud.openPanelId()) return;
    coachKey = step.key; seen.add(`coach:${step.key}`);
    const targetId = COACH_TARGET[step.panel] || (DESKS.some((d) => d.id === step.panel) ? `dock-${step.panel}` : null);
    if (targetId) hud.highlight(targetId, { text: T(step.key, step.params), seconds: 12 });
  }
  let tutorialRunning = false;

  // ------------------------------------------------------------------ player commands
  function notify({ tone = 'info', title, message }) { app.ui.toasts.show({ tone, title, message, timeout: 4200 }); }

  /** Validate, confirm when costly or irreversible, apply, and always answer with visible feedback. */
  async function perform(action, descriptor = {}) {
    if (destroyed || ended || failed) return { ok: false };
    let pv;
    try { pv = sim.previewAction(state, world, action); } catch (e) { simFailure(e); return { ok: false }; }
    if (!pv.ok) { audio.sfx('ui.error'); hud.actionReceipt({ ok: false, descriptor, reason: pv.reason }); return pv; }
    const cost = pv.cost || {}; const r0 = view.resources;
    const costly = (cost.funds || 0) >= Math.max(60, r0.funds * 0.4) || (cost.pc || 0) >= Math.max(15, r0.pc * 0.5);
    if (IRREVERSIBLE.has(action.type) || costly) {
      const ok = await app.ui.confirm({ title: T(descriptor.nameKey || 'hud.act.order'), danger: IRREVERSIBLE.has(action.type),
        message: T(IRREVERSIBLE.has(action.type) ? 'hud.confirm.irreversible' : 'hud.confirm.costly', { funds: Math.round(cost.funds || 0), pc: Math.round(cost.pc || 0) }), confirmLabel: T('hud.confirm.go') });
      if (!ok || destroyed) return { ok: false, cancelled: true };
    }
    let r;
    try { r = sim.applyAction(state, world, action); } catch (e) { simFailure(e); return { ok: false }; }
    if (!r.ok) { audio.sfx('ui.error'); hud.actionReceipt({ ok: false, descriptor, reason: r.reason }); return r; }
    audio.sfx(descriptor.cat === 'field' ? 'deploy' : 'decision.choose');
    hud.actionReceipt({ ok: true, descriptor, cost });
    const ci = action.country != null ? world.byId[action.country] : undefined;
    if (ci !== undefined) render.pulse(ci, 'response', 0.9);
    afterChange(false);
    return r;
  }

  /** Click-to-target on the globe. Resolves with a country id, or null when cancelled. */
  function pickTarget({ titleKey, label } = {}) {
    cancelTarget();
    return new Promise((resolve) => {
      targeting = { resolve };
      hud.setTargetMode(true, label || T(titleKey || 'hud.target.title'));
      clock.pause('target');
    });
  }
  function cancelTarget(id = null) {
    if (!targeting) return;
    const tg = targeting; targeting = null;
    hud.setTargetMode(false); clock.resume('target');
    tg.resolve(id);
  }

  function select(id, { fly = false } = {}) {
    const ci = id != null ? world.byId[id] : undefined;
    selected = ci === undefined ? null : id;
    scope = selected ? { kind: 'country', id: selected } : { kind: 'global' };
    render.select(selected); hud.setSelection();
    if (selected && fly) render.focus(selected);
    app.bus.emit('game:select', { id: selected });
  }
  function setScope(sc) {
    if (sc?.kind === 'country' && world.byId[sc.id] !== undefined) { select(sc.id); return; }
    if (sc?.kind === 'region' && world.regions?.[sc.id]) {
      scope = { kind: 'region', id: sc.id };
      render.highlight(world.regions[sc.id].members.map((ci) => world.countries[ci].id));
    } else { scope = { kind: 'global' }; render.highlight([]); }
    hud.setSelection();
  }

  offs.push(render.onPick((p) => {
    const id = p.countryId ?? null;
    if (targeting) { if (id && world.byId[id] !== undefined) { audio.sfx('ui.click'); cancelTarget(id); } return; }
    if (flowDepth) return;
    if (id) audio.sfx('ui.click');
    render.highlight([]);
    select(id);
  }));
  offs.push(render.onHover((p) => { if (!flowDepth || targeting) hud.hover.set(p.countryId ?? null, view); }));

  // ------------------------------------------------------------------ failure handling
  function simFailure(error) {
    if (failed || destroyed) return;
    failed = true; console.error('[game] simulation failure', error);
    clock.pause('error'); cancelTarget();
    let saved = false;
    const note = h('p', { class: 'fail-note', role: 'status' });
    const trySave = () => {
      try { writeSave('slot8'); saved = true; note.textContent = t('hud.fail.saved'); }
      catch (e) { note.textContent = t('hud.fail.saveFailed'); }
    };
    const body = h('div', { class: 'fail' }, icon('warning'), h('div', null, h('p', null, T('hud.fail.body')), h('p', { class: 'fail-detail' }, String(error?.message || error).slice(0, 160)), note));
    const m = Modal({ title: T('hud.fail.title'), kicker: T('hud.fail.kicker'), size: 'md', dismissible: false, role: 'alertdialog', tone: 'critical', class: 'modal-hud', body, actions: [
      Button({ label: T('hud.fail.save'), icon: 'save', variant: 'secondary', onClick: trySave }),
      Button({ label: T('hud.fail.continue'), icon: 'play', variant: 'secondary', onClick: () => { failed = false; hudErrors = 0; clock.resume('error'); clock.pause('user'); m.close(); } }),
      Button({ label: T('hud.fail.quit'), icon: 'home', variant: 'primary', onClick: () => { if (!saved) trySave(); m.close(); app.quitToTitle(); } }),
    ] });
  }

  // ------------------------------------------------------------------ end of run
  async function endFlow(replay) {
    const summary = sim.summarize(state, world);
    hud.closePanel(); cancelTarget(); hud.clearHighlight(); hud.advisor.dismiss();
    render.setInteractive(false); render.select(null); audio.lock(true);
    if (!replay) {
      safe(() => writeSave(app.storage.AUTOSAVE_SLOT));
      app.bus.emit('game:end', { summary });
      const id = `ending:${summary.endingId}`;
      if (cine?.has?.(id)) { hud.setCine(true); await cine.play(id, { summary, view }); hud.setCine(false); }
      else {
        app.ui.letterbox(true); hud.setCine(true);
        safe(() => app.renderer.setMood?.({ grade: toneGrade(summary.tone), amount: 0.9 }));
        app.audio.setMusicState?.({ mood: summary.won ? (summary.tone === 'triumphant' ? 'victory' : 'hope') : 'defeat', intensity: 0.6 });
        if (view.hq) render.focus({ lat: 18, lon: view.hq.lon }, { distance: 4.6, seconds: 4 });
        await hud.endingCard(summary);
        app.ui.letterbox(false);
      }
    } else app.audio.setMusicState?.({ mood: 'briefing', intensity: 0.3 });
    if (destroyed) return;
    hud.setCine(true);
    const result = replay ? null : await Promise.resolve(metaCall('onRunEnd', summary));
    if (!replay && !meta?.onRunEnd) app.profile.update((d) => { d.hud = d.hud || {}; d.hud.coachRuns = (d.hud.coachRuns || 0) + 1; });
    let next;
    if (typeof meta?.showAAR === 'function') { try { next = await meta.showAAR(summary, sim.getTruth(state, world), result); } catch (e) { console.error('[game] AAR', e); next = await hud.afterAction(summary); } }
    else next = await hud.afterAction(summary);
    if (destroyed) return;
    if (next === 'retry') setTimeout(() => app.startGame({ config: { ...state.config, commander: cfg.commander, daily: cfg.daily, extraEvents: undefined } }), 0);
    else if (next !== 'stay') setTimeout(() => app.quitToTitle(), 0);
  }

  // ------------------------------------------------------------------ wiring
  offs.push(clock.onChange((snap) => { hud.setClock(snap); app.bus.emit('game:speed', { speed: snap.speed, paused: snap.paused }); }));
  offs.push(app.onFrame((dt) => {
    if (destroyed) return;
    playSeconds += dt;
    try { clock.update(dt); render.frame(); } catch (e) { simFailure(e); }
  }));
  const onHide = () => { if (document.hidden && !destroyed) safe(() => autosaver.flush('hidden', view.day)); };
  const onLeave = () => { if (!destroyed) safe(() => autosaver.flush('unload', view.day)); };
  document.addEventListener('visibilitychange', onHide); window.addEventListener('pagehide', onLeave); window.addEventListener('beforeunload', onLeave);
  offs.push(() => { document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', onLeave); window.removeEventListener('beforeunload', onLeave); });
  offs.push(app.storage.onChange?.(() => {}) || (() => {}));

  const live = () => !destroyed && !flowDepth && !ended && !failed;
  const sc = (combo, descKey, handler, extra = {}) => offs.push(app.shortcuts.register({ combo, descKey, group: 'hud.keys', handler, enabled: live, ...extra }));
  sc('Space', 'hud.keys.pause', () => game.togglePause());
  sc(['+', '=', ']'], 'hud.keys.faster', () => { clock.nudge(1); clock.resume('user'); });
  sc(['-', '_', '['], 'hud.keys.slower', () => clock.nudge(-1));
  DESKS.forEach((d, i) => sc(String(i + 1), `hud.dock.${d.id}`, () => {
    if (hud.dock.layersOpen()) { const id = render.LAYERS[i]; if (id) game.setLayer(id); return; }
    hud.dock.toggle(d.id);
  }));
  sc('L', 'hud.panel.layers', () => hud.dock.toggleLayers());
  sc('T', 'hud.panel.tech', () => hud.openPanel('tech'));
  sc('F', 'hud.panel.teams', () => hud.openPanel('teams'));
  sc('I', 'hud.panel.intel', () => hud.openPanel('intel'));
  sc('G', 'hud.panel.log', () => hud.openPanel('log'));
  sc('H', 'hud.keys.home', () => { if (view.hq) render.focus({ lat: view.hq.lat, lon: view.hq.lon }, { distance: 3.4 }); });
  sc('C', 'hud.keys.center', () => { if (selected) render.focus(selected); }, { enabled: () => live() && !!selected });
  sc('Escape', 'hud.keys.close', () => { if (targeting) cancelTarget(); else if (hud.openPanelId()) hud.closePanel(); else if (hud.clearHighlight() || selected) select(null); },
    { enabled: () => !destroyed && (!!targeting || !!hud.openPanelId() || (!!selected && live())) });

  // ------------------------------------------------------------------ public surface
  const session = {
    getSaveData: () => { const d = getSaveData(); autosaver.markSaved(view.day); return d; },
    pause() { clock.pause('menu'); safe(() => autosaver.flush('pause', view.day)); },
    resume() { clock.resume('menu'); },
    destroy,
  };
  const api = {
    get state() { return state; }, world, view: () => view, session, hud: game.hud,
    act: (action, descriptor) => perform(action, descriptor),
    setSpeed: (n) => clock.setSpeed(n), getSpeed: () => clock.getSpeed(), speeds: SPEEDS,
    pause: (reason = 'api') => clock.pause(reason), resume: (reason = 'api') => clock.resume(reason), isPaused: () => clock.isPaused(),
    select, selected: () => selected, focus: (id, o) => render.focus(id, o), setLayer: game.setLayer, layer: game.layer,
    pickTarget, deployTeam: (teamId, country) => deployTeam({ app, sim, world, game }, teamId, country),
    /** Fast-forward `n` days synchronously (tests, tutorial). Stops at a decision, an interruption or the end. */
    advance(n = 1) { let k = 0; while (k < n && !flowDepth && !ended && !failed) { let ok; try { ok = sim.step(state, world); } catch (e) { simFailure(e); break; } if (!ok) { afterChange(false); break; } afterChange(true); k++; } return k; },
    busy: () => flowDepth > 0, ended: () => ended, config: () => ({ ...cfg }),
    stats: () => ({ hudMs: lastHudMs, hudMsMax: maxHudMs, hudMsAvg: hudTicks ? hudMsSum / hudTicks : 0, bindMsAvg: hudTicks ? bindMsSum / hudTicks : 0, ticks: hudTicks, playSeconds, logSize: log.size() }),
  };
  app.game = api;

  function destroy() {
    if (destroyed) return;
    safe(() => { if (!ended) autosaver.flush('quit', view.day); });
    destroyed = true;
    if (targeting) { const tg = targeting; targeting = null; tg.resolve(null); }
    safe(() => meta?.tutorial?.stop?.()); safe(() => cine?.skip?.());
    for (const off of offs.splice(0)) safe(() => off?.());
    safe(() => hud.destroy()); safe(() => audio.destroy()); safe(() => render.destroy()); log.destroy?.();
    safe(() => app.audio.setAmbience?.({ kind: 'none', level: 0 }));
    document.documentElement.classList.remove('in-game');
    if (app.game === api) app.game = undefined;
  }

  // ------------------------------------------------------------------ first frame
  try {
    render.start(view, { camera: ui.camera });
    audio.start();
    hud.update(view, { threat: threatLevel(view, tension), receding: isReceding(view) });
    hud.setClock(clock.snapshot());
    for (const e of log.list('all', 4).reverse()) hud.ticker.push(e);
    hud.ticker.idle('hud.ticker.idle');
    if (ui.selected) select(ui.selected);
    if (!ui.camera && view.hq) render.focus({ lat: view.hq.lat, lon: view.hq.lon }, { distance: 3.6, seconds: 0.01 });
  } catch (e) { destroy(); throw e; }
  document.documentElement.classList.add('in-game');
  if (!save) metaCall('onRunStart', cfg);
  app.bus.emit('game:start', { config: { ...cfg } });

  // The curtain lifts when this function returns; the opening runs right after.
  setTimeout(() => { if (!destroyed) opening(); }, 0);
  async function opening() {
    if (view.ended) { endStarted = true; clock.pause('ended'); enqueue(() => endFlow(true)); clock.resume('intro'); return; }
    if (!save) {
      enqueue(async () => {
        if (cine?.has?.('briefing')) await playCine('briefing', { scenarioId: cfg.scenarioId, doctrine: cfg.doctrine, config: { ...cfg } });
        else await briefingCard();
        const tut = meta?.tutorial;
        if (tut && safe(() => tut.shouldRun?.(cfg))) { tutorialRunning = true; safe(() => tut.start(api)); }
      });
    } else if (view.pendingDecisions.length && !decisionsQueued) { decisionsQueued = true; enqueue(runDecisions); }
    clock.resume('intro');
    if (save) clock.pause('user');
  }
  function briefingCard() {
    const sc0 = sim.SCENARIOS[cfg.scenarioId]; const doc = sim.DOCTRINES[cfg.doctrine];
    const body = h('div', { class: 'brief', dataset: { hud: 'briefing' } },
      h('p', { class: 'brief-lead' }, T(view.mode === 'national' ? 'hud.brief.leadNational' : 'hud.brief.lead')),
      h('div', { class: 'kvs' },
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.brief.scenario')), h('b', null, T(view.scenario.nameKey))),
        doc ? h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.brief.doctrine')), h('b', null, T(doc.nameKey || `sim.doctrine.${cfg.doctrine}.name`))) : null,
        h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.brief.date')), h('b', { class: 'num' }, T(() => fmtDate(view.day, view.startISO))))),
      h('ul', { class: 'brief-list' }, ['watch', 'verify', 'act', 'trust'].map((k) => h('li', null, icon('arrowRight'), T(`hud.brief.${k}`)))),
      sc0 ? null : null);
    const go = Button({ label: T('hud.brief.begin'), icon: 'play', variant: 'primary', onClick: () => m.close(), attrs: { 'data-hud': 'briefing-begin' } });
    const m = Modal({ title: T('hud.brief.title'), kicker: T('hud.brief.kicker'), size: 'md', class: 'modal-hud modal-brief', body, actions: [go] });
    audio.sfx('radio');
    return m.closed;
  }

  return session;
}
