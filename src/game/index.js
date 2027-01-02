// Game controller: owns one run. Creates or restores the sim, drives the day clock, binds the sim to the globe,
// the score and the HUD, autosaves, and hands the finished run to the ending / after-action flow.
// Contract: docs/SHELL_API.md §2 and docs/DESIGN.md §7.
import { T } from '../ui/kit/dom.js';
import { Modal } from '../ui/kit/overlay.js';
import { Button } from '../ui/kit/controls.js';
import { h, icon } from '../ui/hud/util.js';
import { getLang, t, tl, fmtDate, fmtNum, hasKey, setKeyMap } from '../i18n/index.js';
import { createDirector, beatOfEvent, paceProfile, paceModeOf } from './director.js';
import { pickMicroTask, tailOf, microTarget } from './microtasks.js';
import { registerPacingStrings } from './pacing-strings.js';
import { createClock, SPEEDS } from './clock.js';
import { recentFor, noteRecent } from './recent.js';
import { createFlow, createHoldGuard } from './flow.js';
import { tensionOf, threatLevel, isReceding } from './threat.js';
import { createLog } from './log.js';
import { restoreSim, buildSaveMeta, packSave, unpackSave, createAutosaver, cleanCommander } from './save.js';
import { sitrepDue, sitrepData, snapshot, nextStep, nextSteps } from './pacing.js';
import { createRenderBinding } from './bindings/render.js';
import { setSkin, watchGrain } from '../ui/hud/film.js';
import { createAudioBinding } from './bindings/audio.js';
import { createHud, DESKS } from '../ui/hud/index.js';
import { toneGrade } from '../ui/hud/ending.js';
import { deployTeam } from '../ui/hud/teams.js';
import { resolveCampaign, createCampaignHost, simConfigOf } from './campaign.js';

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

export async function startGame(app, { config, save, campaign } = {}) {
  const sim = app.sim; let world = app.world;
  if (!sim || !world) throw new Error('sim.error.bad_world');
  const mods = await loadOptional();

  // ------------------------------------------------------------------ campaign plugin (docs/CAMPAIGN_API.md)
  let restored = null;
  if (save) restored = unpackSave(save.payload);
  const wanted = restored ? restored.campaign : (config?.campaign && typeof config.campaign === 'object' ? { id: config.campaign.id, options: config.campaign.options || {} } : null);
  const { plugin, desc: campDesc, def: campDef } = await resolveCampaign(app, { given: campaign, desc: wanted, seed: config?.seed });
  if (plugin && typeof plugin.world === 'function') world = (await plugin.world(app)) || world;

  // ------------------------------------------------------------------ state
  let state; let cfg;
  if (save) {
    // event definitions are not stored in a save: the same content is attached again (restoreSim)
    state = restoreSim(sim, restored.simText, plugin ? plugin.content || null : null, plugin ? null : mods.events);
    cfg = { ...state.config, commander: restored.config.commander || cleanCommander(save.meta?.commander), daily: restored.config.daily };
  } else {
    const c = simConfigOf(config);
    const extra = Array.isArray(c.extraEvents) ? c.extraEvents : !plugin && Array.isArray(mods.events?.GLOBAL_EVENTS) ? mods.events.GLOBAL_EVENTS : undefined;
    let made = { ...c, ...(extra ? { extraEvents: extra } : {}) };
    // Meme Mode (非正史): an explicit opt-in for the ordinary game only — config.meme: true
    const memeAsked = config?.meme === true || /^MEME-/.test(String(config?.seed ?? '')) || (() => { try { return !!app.meta?.meme?.isMemeRun?.(config); } catch { return false; } })();
    if (!plugin && memeAsked && typeof mods.events?.withMemeMode === 'function') made = mods.events.withMemeMode(made);
    state = sim.createGame(world, { ...made, ...(plugin?.config || {}), recentEvents: recentFor(config, app.profile) });
    cfg = { ...state.config, commander: cleanCommander(config?.commander), daily: !!config?.daily };
  }
  if (campDesc) cfg.campaign = { id: campDesc.id, options: campDesc.options };
  let view = sim.getView(state, world);
  const ui = restored?.ui || { speed: 1, layer: 'infection', selected: null, originCi: -1, lastSitrep: -1, seenCine: [], beats: [], sitrepBase: null, camera: null };
  const seen = new Set(ui.beats);
  const log = createLog(restored?.log);
  let playSeconds = restored?.playSeconds || 0;

  let destroyed = false; let ended = !!view.ended && !plugin?.ownsEnding; let endStarted = false; let failed = false; let ff = false;
  const carry = []; let host = null;
  let tension = tensionOf(view); let selected = null; let scope = { kind: 'global' };
  let targeting = null; let decisionsQueued = false;
  let collect = null; let hudErrors = 0; let lastHudMs = 0; let maxHudMs = 0; let hudTicks = 0; let hudMsSum = 0; let bindMsSum = 0;
  const offs = [];

  let cine = null; let meta = null;
  try { cine = mods.cine?.createCine?.(app) || null; cine?.resetDirector?.(); } catch (e) { console.warn('[game] cinematics unavailable', e); }
  try { meta = mods.meta?.createMeta?.(app) || null; } catch (e) { console.warn('[game] meta unavailable', e); }
  const metaCall = (name, ...args) => { try { return typeof meta?.[name] === 'function' ? meta[name](...args) : undefined; } catch (e) { console.warn(`[game] meta.${name}`, e); return undefined; } };

  // ------------------------------------------------------------------ services
  const reduced = () => !!app.settings.isReducedMotion?.();
  // 'radio' and 'advisors' live in the settings (schema in src/core/settings.js), so the settings panel and the log share them
  const pref = (k) => app.settings.get(k) !== false;
  const setPref = (k, v) => { app.settings.set(k, !!v); };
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
    togglePause, chooseSpeed,
    setSpeed: (n) => clock.setSpeed(n), resume: (r) => clock.resume(r), pause: (r) => clock.pause(r),
    layer: () => render.getLayer(), layers: () => render.LAYERS, layerLegend: (id) => render.legend(id),
    setLayer: (id) => { if (render.setLayer(id, view)) { ui.layer = id; hud.dock.drawLayers(); audio.sfx('ui.click'); } },
    highlight: (ids) => render.highlight(ids),
    log, dateOf: (day) => fmtDate(day, view.startISO),
    pref, setPref,
    onPanel: (id, open) => {
      // a campaign's own panels are reading and thinking surfaces: the clock waits while one is open (pause: false opts out)
      // every panel is a reading and thinking surface: the clock waits while one is open (a campaign panel may opt out with pause: false)
      if (!plugin?.hud?.panels?.some?.((p) => p.id === id && p.pause === false)) { if (open) clock.pause('panel'); else clock.resume('panel'); }
      if (open) safe(() => director.beat('action', { cat: `panel:${id}` }));
      app.bus.emit('game:panel', { id, open });
    },
    hud: null,
  };
  const hud = createHud({ app, sim, world, game, ext: plugin?.hud || null, campaignCtx: () => host?.ctx || null });
  // Meme Mode is never passed off as the record: the plate stays on screen for the whole run
  if (state.flags?.meme) { try { hud.setNonCanon(T('events.meme.label'), plugin?.nonCanon?.desc ? T(() => tl(plugin.nonCanon.desc)) : T('events.meme.desc')); } catch (e) { console.warn('[game] non-canon plate', e); } }
  game.hud = { highlight: hud.highlight, openPanel: hud.openPanel, closePanel: hud.closePanel, clearHighlight: hud.clearHighlight };
  hud.advisor.setMuted(!pref('advisors'));
  offs.push(app.settings.onChange?.((k, v) => { if (k === 'advisors') hud.advisor.setMuted(!v); }) || (() => {}));

  const autosaver = createAutosaver({ interval: () => (ended && endStarted ? 0 : app.settings.get('autosave')), startDay: view.day, save: (reason) => { writeSave(app.storage.AUTOSAVE_SLOT, { fresh: reason === 'quit' || reason === 'sitrep' }); return true; }, report: saveReport });   // a new picture only where time stands still anyway

  // ------------------------------------------------------------------ saving
  let saveNotice = null;
  /** Autosave has begun to fail, has given up, or works again. The notice stays until it is answered or saving works. */
  function saveReport({ ok, failures, lastDay, lastAt }) {
    saveNotice?.(); saveNotice = null; if (destroyed) return;
    if (ok) { app.ui.toasts.show({ tone: 'success', icon: 'save', title: T('hud.save.back') }); return; }
    const last = () => (lastAt == null ? t('hud.save.lastNone') : t('hud.save.last', { day: fmtNum(lastDay ?? 0), time: new Intl.DateTimeFormat(getLang(), { hour: '2-digit', minute: '2-digit' }).format(lastAt) }));
    saveNotice = app.ui.toasts.show({ tone: 'warning', icon: 'save', timeout: 0, title: T(failures >= 3 ? 'hud.save.stopped' : 'hud.save.failed'), message: T(() => `${last()} ${t('hud.save.advice')}`),
      action: { label: T('hud.save.retry'), onClick: () => { if (!destroyed && !autosaver.retry(view.day)) saveReport({ ok: false, failures: 3, lastDay, lastAt }); } } });
  }
  function getSaveData({ fresh = true } = {}) {
    ui.speed = clock.getSpeed(); ui.layer = render.getLayer(); ui.selected = selected; ui.originCi = render.getOrigin(); ui.camera = render.camera(); ui.beats = [...seen].slice(-64);
    const summary = view.ended ? safe(() => sim.summarize(state, world)) : null;
    const label = campDef && hasKey(campDef.titleKey) ? t(campDef.titleKey) : hasKey(view.scenario.nameKey) ? t(view.scenario.nameKey) : '';
    let block = null;
    if (host) { block = host.saveBlock(); if (!block) throw Object.assign(new Error('hud.error.campaignSave'), { code: 'hud.error.campaignSave' }); }
    const meta = buildSaveMeta({ view, config: cfg, summary: plugin?.ownsEnding ? null : summary, playSeconds, lang: getLang(), version: app.version, label });
    if (campDesc) meta.campaign = campDesc.id;
    const thumb = app.captureThumb?.({ fresh }); if (thumb) meta.thumbnail = thumb;                // shown on the title's Continue card
    if (plugin?.ownsEnding) delete meta.outcome;       // the engine's own ending is never shown in a story campaign
    return { meta, payload: packSave({ simText: sim.serialize(state), config: cfg, ui, log: log.toJSON(), playSeconds, campaign: block }) };
  }
  function writeSave(slot, opts) { const d = getSaveData(opts); app.storage.writeSave(slot, d); return d; }
  const safe = (fn) => { try { return fn(); } catch (e) { console.warn('[game]', e); return null; } };

  setKeyMap(view.keyMap || null);   // a focus-country pack's wording for the engine's static keys (SIM_API §17.1)
  // ------------------------------------------------------------------ pacing director (docs/PACING.md)
  registerPacingStrings();
  if (!ui.pace || typeof ui.pace !== 'object') ui.pace = { done: [], noAccel: false };
  const pace = { lastRegister: null, lastSuggest: '', n: 0, accelFrom: 1, stops: 0, closing: false, closeShown: false, skipped: new Map(), microBusy: false };
  const paceKind = () => (plugin ? String(plugin.id || plugin.kind || 'story') : 'global');
  // scripted stories keep their own rhythm: no micro-tasks or pulled events there; history has no modern office either
  // (the table of who gets what is paceProfile in ./director.js, shared with the headless meter)
  const paceProf = () => paceProfile(paceKind(), { hourPaced: clock.secondsPerDay() > 6 });
  const paceFree = () => paceProf().pull;
  const paceRand = () => (((view.day + 1) * 2654435761 + (++pace.n) * 40503) >>> 0) / 4294967296;
  const stepsNow = () => {
    let own = []; try { own = plugin?.nextSteps?.(view) || []; } catch { own = []; }
    // in the two investigations the research tree and the field teams are not where the story is decided: its own steps lead
    const side = /unknown|phantom/.test(paceKind()) ? (x) => x.panel !== 'tech' && x.panel !== 'teams' && x.panel !== 'research' && x.panel !== 'field' : () => true;
    return [...own, ...nextSteps(view, { name: (c) => tl(world.countries[world.byId[c.id]]?.name) || c.id }).filter(side)].slice(0, 3);
  };
  const stepText = (s) => T(s.key, Object.fromEntries(Object.entries(s.params || {}).map(([k, v]) => [k, v && typeof v === 'object' ? tl(v) : v])));
  function jumpTo(step) {
    if (!step || destroyed || flow.depth()) return;
    const p = step.panel; const desk = hud.dock.desks().some((d) => (d.desk?.id || d.def?.id || d.id) === p);
    if (desk) { if (hud.dock.isOpen() !== p) hud.dock.toggle(p); } else if (p) hud.openPanel(p);
    director.beat('action', { cat: `jump:${p}` });
  }
  const MICRO_ABILITY = { lab: 'detect', epi: 'reason', communication: 'comms', infodemic: 'comms', logistics: 'care', human: 'care', governance: 'govern', diplomacy: 'govern', closing: 'govern', economy: 'equity', office: 'crisis' };
  const tutOn = () => tutorialRunning && (safe(() => meta?.tutorial?.isRunning?.()) ?? true);
  const paceTools = {
    suggest() {
      if (hud.pacing.busy() || hud.openPanelId() || hud.dock.isOpen()) return false;
      const step = stepsNow().find((x) => x.key !== pace.lastSuggest && !/\.(hold|watch|brief)$/.test(x.key));
      if (!step) return false;
      pace.lastSuggest = step.key; director.beat('prompt', { cat: `suggest:${step.panel}` });
      hud.pacing.prompt({ text: stepText(step) }).then((r) => { if (r === 'go') jumpTo(step); });
      return true;
    },
    micro() {
      const scope = paceProf().micro;
      if (!scope || hud.pacing.busy() || pace.microBusy) return false;
      const avoid = [...ui.pace.done, ...[...pace.skipped].filter(([, day]) => view.day - day < 60).map(([id]) => id)];
      const task = pickMicroTask(view, { done: avoid, lastCat: director.lastCategory(), lastRegister: pace.lastRegister, rand: paceRand(), scope });
      if (!task) return false;
      pace.lastRegister = task.register; pace.microBusy = true; director.beat('micro', { cat: task.cat });
      audio.sfx('notify'); metaCall('onMicroTask', { id: task.id, offered: true });
      hud.pacing.micro(task).then((choice) => {
        pace.microBusy = false; if (destroyed) return;
        if (!choice) { pace.skipped.set(task.id, view.day); return; }
        const opt = task.options.find((o) => o.id === choice); if (!opt || ended) return;
        ui.pace.done = [...ui.pace.done, task.id].slice(-64);
        if (opt.effects.length) { const r = safe(() => sim.applyEffects(state, world, opt.effects, { source: `pace.${task.id}`, target: microTarget(view, world) ?? undefined })); if (r?.ok) afterChange(false); }
        director.beat('action', { cat: `micro:${task.cat}` }); audio.sfx('decision.choose');
        metaCall('onMicroTask', { id: task.id, choice }); app.bus.emit('game:micro', { id: task.id, choice });
        safe(() => app.meta?.xp?.award?.({ id: `pace.${task.id}`, ability: MICRO_ABILITY[task.cat] || 'crisis', amount: 4 }));
        hud.pacing.result(task, choice);
      });
      return true;
    },
    /** Bring the engine's next optional event forward. The engine still draws and filters it by the pack's own rules. */
    pull() {
      const ev = state.events; if (!paceFree() || !ev || !Number.isFinite(ev.nextAt) || view.pendingDecisions.length) return false;
      if (ev.nextAt - view.day < 3 || !director.canInterrupt()) return false;
      sim.pace.hasten(state, ev.nextAt - view.day - 1); return true;
    },
    /** The budget is spent: push the next optional event back a little (never a queued or story event). */
    defer(c) {
      // every mode: this only ever delays an optional draw by seconds, it never brings one forward or touches a scripted event
      const ev = state.events; if (!ev || !Number.isFinite(ev.nextAt)) return false;
      const days = Math.ceil(((c?.seconds ?? 14) * clock.getSpeed()) / clock.secondsPerDay());
      sim.pace.hold(state, Math.min(days, 14));             // chained and engine-queued beats wait too (sim round 6): the breather is real
      if (ev.nextAt - view.day >= days) return false;
      sim.pace.defer(state, Math.min(days, 40) - Math.max(0, ev.nextAt - view.day)); return true;
    },
    accelerate() {
      if (ui.pace.noAccel || clock.getSpeed() >= 4 || !paceProf().accelerate || tutOn()) return false;
      pace.accelFrom = clock.getSpeed(); clock.setSpeed(4);
      hud.pacing.accel(true, { speed: 4, back: pace.accelFrom, onStop: () => { director.released(); settleSpeed(false); if (++pace.stops >= 2) ui.pace.noAccel = true; } });
      return true;
    },
    settle() { settleSpeed(true); },
  };
  function settleSpeed(say) {
    hud.pacing.accel(false);
    if (clock.getSpeed() === 4 && pace.accelFrom < 4) { clock.setSpeed(pace.accelFrom); if (say) app.ui.toasts.show({ tone: 'info', icon: 'info', message: T('pace.ui.accelDone', { n: pace.accelFrom }), timeout: 3200 }); }
  }
  const paceMode = () => (cfg.pacing === 'off' ? 'off' : paceModeOf(app.settings.get('pacing')));
  const director = createDirector({ now: () => performance.now() / 1000, tools: paceTools, enabled: paceMode() !== 'off', mode: paceMode() });
  // the setting may change mid-mission (標準 / 放鬆 / 關閉)
  offs.push(app.settings.onChange?.((k) => { if (k !== 'pacing' || destroyed) return; const m = paceMode(); director.setMode(m); director.setEnabled(m !== 'off'); if (m !== 'standard') { director.released(); settleSpeed(false); } if (m === 'off') { hud.pacing.dismiss(); hud.pacing.closing(false); pace.closeShown = false; } }) || (() => {}));
  /**
   * The one gate every blocking screen passes (docs/PACING.md): no more than two sittings open in any thirty seconds.
   * → true (open it) | 'asked' (the player called it in early) | false (an optional screen: not now, it stays due)
   * A screen that must be seen waits at the door with the clock held; nothing is dropped and the order is kept.
   * Exempt: the tutorial's scripted lesson, a mission being closed by the staff, and anything once the run has ended.
   */
  async function slot({ optional = false } = {}) {
    const g = director.gate();
    if (!g.wait || destroyed || ended || pace.closing || tutOn()) return true;
    if (optional) return false;
    const t0 = performance.now();
    const door = hud.pacing.incoming({ seconds: g.wait }); showClock();
    const r = await door; if (!destroyed) showClock();
    director.waited((performance.now() - t0) / 1000);
    return r === 'now' ? 'asked' : true;
  }
  /** Run a blocking screen of a campaign (a card, an embedded case file with its offer) through the gate. */
  async function screen(kind, fn) {
    const pass = await slot(); if (destroyed) return undefined;
    director.beat(kind === 'case' ? 'scene' : 'report', { cat: `story:${kind}` }); director.modal(true, { asked: pass === 'asked' });
    try { return await fn(); } finally { director.modal(false); }
  }
  let pacePhase = 'calm'; let paceTicks = 0;
  // the meta layer's rewards are beats too: a weekly goal met, field experience credited
  offs.push(app.bus.on('meta:goal', () => director.beat('goal', { cat: 'weekly' })), app.bus.on('meta:xp', () => director.beat('callout', { cat: 'xp' })));
  const paceTimer = setInterval(() => {
    if (destroyed) return;
    safe(guardTick);
    const held = clock.isPaused() || ended || failed || ff || document.hidden;
    const detected = !!view.global?.detected;
    // before the first case the wait is the dull part: the director moves sooner there
    safe(() => director.tick({ speed: clock.getSpeed(), held, tension, detected, ended: !!view.ended, scale: detected ? 1 : 0.5 }));
    const ph = director.phase(); if (ph !== pacePhase) { pacePhase = ph; document.documentElement.dataset.phase = ph; app.bus.emit('game:phase', { phase: ph }); if (ph === 'release') safe(() => app.audio.stinger?.('resolve')); }   // the curve turns down: the score is allowed a breath
    // a screen opened beside the game (the meta layer's half-time card) is a blocking screen and a beat like any other
    // (panels and menus the player opens are their own doing and are not counted)
    const out = flow.depth() === 0 && !!safe(() => document.querySelector('.m-half'));
    if (out !== pace.outside) { pace.outside = out; director.modal(out); if (out) director.beat('report', { cat: 'halftime' }); }
    if (++paceTicks % 4 === 0 && !held) safe(offerClosing);
    // the first minutes: a real choice before the first case, not a wait (preparedness that pays off later)
    if (!pace.opened && paceFree() && !held && !detected && view.day >= 2 && director.enabled() && !tutOn()) { if (safe(() => paceTools.micro())) pace.opened = true; }
    // overloaded: advisors hold their remarks (they stay in the log) until the player has had room to breathe
    const crowded = !director.canInterrupt(); if (crowded !== pace.crowded) { pace.crowded = crowded; safe(() => hud.advisor.setMuted(crowded || !pref('advisors'))); }
  }, 1000);
  /** The long tail: once the outcome is settled the player may close the mission (not in scripted stories). */
  function offerClosing() {
    if (pace.closing || !paceProf().closing || !director.enabled()) return;
    const tl0 = tailOf(view);
    if (tl0.decided === pace.closeShown) return;
    pace.closeShown = tl0.decided;
    hud.pacing.closing(tl0.decided, { reason: tl0.reason, onAsk: requestClose });
    if (tl0.decided) director.beat('prompt', { cat: 'closing' });
  }
  async function requestClose() {
    if (pace.closing || destroyed || ended || flow.depth()) return;
    const ok = await app.ui.confirm({ title: T('pace.ui.close'), message: T('pace.ui.closeConfirm'), confirmLabel: T('pace.ui.close') });
    if (!ok || destroyed || ended) return;
    pace.closing = true; hud.pacing.closing(false); hud.pacing.dismiss(); director.beat('action', { cat: 'close' });
    closePass(0, 0);
  }
  /** One stretch of the closing fast-forward. Anything the days queue (a cutscene, a card) plays before the next stretch. */
  function closePass(stalls, passes) {
    if (destroyed || ended || failed || view.ended || passes > 600) return;
    enqueue(async () => {
      const last = (view.limits?.maxDays ?? 3000) + 5; const before = view.day; let settled = 0;
      await fastForward(Math.min(last, view.day + 60));
      // decisions on the way are settled by staff under the standing policy: the first course that is open
      while (!destroyed && !view.ended && view.pendingDecisions.length && settled < 8) {
        const d = view.pendingDecisions[0]; const c = d.choices.find((x) => x.available !== false) || d.choices[0];
        let r = null; try { r = sim.resolveDecision(state, world, d.id, c.id); } catch (e) { simFailure(e); return; }
        if (!r?.ok) break;
        settled++; afterChange(false); host?.decision(d.eventId, c.id, d);
      }
      const moved = view.day !== before || settled > 0;
      if (!moved && stalls >= 3) { pace.closing = false; pace.closeShown = false; return; }   // something else holds the clock: hand the desk back
      closePass(moved ? 0 : stalls + 1, passes + 1);
    });
  }

  // ------------------------------------------------------------------ flow queue (cutscenes, decisions, reports)
  /** Run `fn` after everything already queued; the clock holds while anything is in the queue. */
  const flow = createFlow({
    onHold: () => clock.pause('flow'),
    onIdle: () => { if (!destroyed) { clock.resume('flow'); refresh(); } },
    onError: (e) => { console.error('[game] flow', e); app.ui.letterbox(false); hud.setCine(false); },
    run: (fn) => {
      if (destroyed) return undefined;
      const t0 = performance.now(); const n0 = director.stats().beats;
      return Promise.resolve(fn()).finally(() => { if (performance.now() - t0 > 1500 && director.stats().beats === n0) director.beat('scene', { cat: 'scene' }); });
    },
  });
  const enqueue = flow.enqueue;
  // ---- the guard: a held clock always has something on screen to show for it (docs/PACING.md)
  const SURFACES = '.modal-backdrop, [role="dialog"]:not(.pace-card), [data-hud="decision"], .cf, .ctitle, .cbeat, .cine, .natdebrief, .natsetup, [data-hud="result"], .pace-wait';
  let loads = 0;
  /** Mark work that is on its way (a module, a scene's files): the guard is patient with it. */
  function loading(p) { loads++; return Promise.resolve(p).finally(() => { loads--; }); }
  const surfaceUp = () => !!cine?.isPlaying?.() || hud.pacing.waiting() || !!hud.openPanelId() || [...document.querySelectorAll(SURFACES)].some((n) => !n.hidden && n.getClientRects().length > 0);
  const presenting = () => { const root = document.documentElement; return loads > 0 || root.classList.contains('hud-quiet') || !!document.querySelector('.hud.is-cine, .letterbox.is-on'); };
  const guard = createHoldGuard({ release({ reasons }) {
    if (flow.depth() && flow.release()) {
      decisionsQueued = false; app.ui.letterbox(false); hud.setQuiet(false); hud.setCine(false);
      safe(() => audio.lock(false)); safe(() => audio.release()); safe(() => render.setQuiet(false)); safe(() => render.frameFor(null)); safe(() => render.setInteractive(true));
    }
    for (const r of reasons) clock.resume(r);
  } });
  let guardAt = performance.now();
  function guardTick() {
    const now = performance.now(); const dt = (now - guardAt) / 1000; guardAt = now;
    const up = surfaceUp();
    // a job given up on (a very slow connection) puts its screen up after all: the clock waits for it again
    if (flow.late() && up) clock.pause('late'); else if (clock.has('late')) clock.resume('late');
    guard.tick({ dt, flow: flow.depth(), reasons: clock.reasons(), surface: up, loading: presenting(), skip: ff || ended || failed || document.hidden });
  }

  // ------------------------------------------------------------------ per-day pipeline
  function dayStep() {
    if (destroyed || ended || failed || flow.depth()) return false;
    return stepOnce();
  }
  function stepOnce() {
    // a story campaign outlives the engine's ending: it is ticked (no sim step) until it calls ctx.finish()
    if (view.ended && plugin?.ownsEnding) { host.hours(); if (host.day(carry.splice(0))) afterChange(false); return flow.depth() === (ff ? 1 : 0) && !ended; }
    let ok;
    try { ok = sim.step(state, world); } catch (e) { simFailure(e); return false; }
    if (!ok) { afterChange(false); return false; }
    afterChange(true);
    return flow.depth() === (ff ? 1 : 0) && !ended;
  }
  /** Step days without presentation pacing (campaign interludes). Called from inside a queue job. */
  async function fastForward(toDay, { until } = {}) {
    if (ff || destroyed) return view.day;
    ff = true; hud.setState?.('ff');
    try {
      let n = 0;
      while (!destroyed && !ended && !failed && view.day < toDay && flow.depth() === 1 && !view.pendingDecisions.length && !(view.ended && !plugin?.ownsEnding)) {
        const before = view.day;
        stepOnce();
        if (view.day === before && !view.ended) break;
        if (view.ended && plugin?.ownsEnding) break;
        if (until && safe(() => until(view))) break;
        if (++n % 3 === 0) await new Promise((ok) => requestAnimationFrame(ok));
      }
    } finally { ff = false; hud.setState?.(null); }
    return view.day;
  }

  /** Drain the outbox and bring every consumer up to date. `dayPassed` is false after a player action. */
  function afterChange(dayPassed) {
    let events = sim.drainOutbox(state);
    view = sim.getView(state, world);
    tension = tensionOf(view);
    if (dayPassed && !ff) director.play();   // game time passed in play: the next blocking screen is a new sitting
    for (let i = 0; i < events.length; i++) handleEvent(events[i]);
    if (host) {
      for (let i = 0; i < events.length; i++) carry.push(events[i]);
      if (dayPassed) {
        host.hours();
        // the plugin may act on the sim inside onDay: bring the view up to date before anything is shown
        if (host.day(carry.splice(0))) { events = sim.drainOutbox(state); view = sim.getView(state, world); for (let i = 0; i < events.length; i++) { handleEvent(events[i]); carry.push(events[i]); } }
      }
    }
    let t0 = performance.now(); const tb = t0;
    try {
      if (plugin?.look) render.setLook(safe(() => plugin.look(view)));
      render.syncDay(view, tension, !dayPassed);
      audio.flushDay(); audio.syncDay(view, tension, { ticking: dayPassed && !view.blocked, speed: clock.getSpeed(), base: scoreBase() });
      t0 = performance.now(); if (dayPassed) bindMsSum += t0 - tb;
      hud.update(view, { threat: threatLevel(view, tension), receding: isReceding(view), acted: state.stats?.actions ?? 0 });
      hudErrors = 0;
    } catch (e) { console.error('[game] presentation', e); if (++hudErrors >= 3) simFailure(e); }
    lastHudMs = performance.now() - t0; if (dayPassed) { hudTicks++; hudMsSum += lastHudMs; if (lastHudMs > maxHudMs) maxHudMs = lastHudMs; }
    app.bus.emit('game:day', { view });
    if (view.pendingDecisions.length && !decisionsQueued) { decisionsQueued = true; enqueue(runDecisions); }
    if (view.ended && !endStarted && !plugin?.ownsEnding) { ended = true; endStarted = true; clock.pause('ended'); enqueue(() => endFlow(false)); return; }
    if (dayPassed) {
      const cue = storyCue(safe(() => cine?.cueForDay?.(view.day, view))); if (cue) enqueue(() => playCine(cue.id, cue.ctx));
      if (!story && !ff && !pace.closing && sitrepDue(view, ui.lastSitrep) && director.canInterrupt()) enqueue(runSitrep);   // the report waits when the player has just been interrupted twice
      if (!story) coach();
      autosaver.onDay(view.day);
    } else autosaver.touch();
  }

  function handleEvent(ev) {
    if (host && !host.filter(ev)) { app.bus.emit('game:sim', { ev, hidden: true }); return; }
    if (story && ev.type === 'end') return;
    // in a national game the engine's units are counties: one of them does not notify under the IHR (sim: reported)
    if (ev.key === 'sim.news.ihr_notified' && view.mode === 'national' && /-/.test(String(world.countries[ev.ci]?.id || ''))) return;
    const entry = log.add(ev);
    if (collect && entry) collect.push(entry);
    app.bus.emit('game:sim', { ev });
    metaCall('onSimEvent', ev, view);
    { const b = beatOfEvent(ev); if (b && b.kind !== 'decision' && !ff) director.beat(b.kind, { cat: b.cat }); }
    render.onEvent(ev, view); audio.onEvent(ev, view.day);
    if (entry) hud.feed(entry);
    if (ev.type === 'decision' || ev.type === 'end') return;
    if (ev.type === 'objective' && (ev.status === 'done' || ev.status === 'failed')) {
      app.ui.toasts.show({ tone: ev.status === 'done' ? 'success' : 'warning', icon: 'target', title: T(ev.key, ev.params), timeout: 6000 });
    }
    // a story campaign directs its own beats and acts; the director still gives it the set pieces (docs/CINE_API.md)
    const cue = storyCue(safe(() => cine?.cueForEvent?.(ev, view)));
    if (cue) { enqueue(() => playCine(cue.id, cue.ctx)); return; }
    if (story) return;
    if (!cine) beatFor(ev);
  }

  /** Re-publish the current view (after a cutscene, a language change or a restored tab). */
  function refresh() {
    if (destroyed) return;
    view = sim.getView(state, world);
    safe(() => { render.syncDay(view, tension, true); audio.syncDay(view, tension, { base: scoreBase() }); hud.update(view, { threat: threatLevel(view, tension), receding: isReceding(view), acted: state.stats?.actions ?? 0 }); });
  }
  /**
   * The director's cue as a story campaign may show it: never an ending or an act break (the campaign owns those),
   * and never the scene that names the pathogen in a campaign that hides it.
   */
  function storyCue(cue) {
    if (!cue || !story) return cue || null;
    const id = String(cue.id || '');
    if (/^(ending|act|opening|postcredits):/.test(id) || id === 'briefing' || id === 'recap') return null;
    const kind = `${plugin.id || ''} ${plugin.kind || ''}`;
    // The stock scenes speak of a confirmed test, a named pathogen and named countries. A mystery has none of these
    // yet; a replay of the record may only show what cannot contradict it; and in a national game the "countries"
    // of the engine are counties, which no scene about borders should name.
    if (/unknown|mystery|phantom|cyber/.test(kind) && !/^(set:(first-death|peak|turn|lockdown-night)|milestone:(health-collapse|million-deaths))$/.test(id)) return null;
    if (/history/.test(kind) && !/^set:(first-death|peak|turn)$/.test(id)) return null;
    if (view.mode === 'national' && /^(spread-intl|milestone:contained|milestone:pheic-ended)$/.test(id)) return null;
    return typeof plugin.cineFilter === 'function' ? (safe(() => plugin.cineFilter(cue)) === false ? null : cue) : cue;
  }
  /** A campaign's own musical colour and place for the day (plugin.score), or null. */
  function scoreBase() { return plugin?.score ? safe(() => plugin.score(view)) || null : null; }

  // ------------------------------------------------------------------ cutscenes and built-in beats
  let briefModal = null; let introPending = false;
  async function playCine(id, ctx) {
    if (!cine?.has?.(id) || destroyed) return;
    hud.closePanel(); cancelTarget(); hud.setCine(true); audio.lock(true); render.setQuiet(true); director.beat('cine', { cat: String(id).split(':')[0] });
    try { const p = cine.play(id, { ...ctx, view }); if (destroyed) safe(() => cine.skip()); await p; } finally { render.setQuiet(false); audio.lock(false); hud.setCine(false); if (!destroyed && !ended) render.setInteractive(true); }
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
      if (Number.isInteger(ci)) render.focus(ci, { seconds: 2.2 }); else render.focus({ lat: 25, lon: view.hq?.lon ?? 10 }, { distance: 3.0, seconds: 2.4 });
      await timeout(app.say(T(key, params), { role: 'narrator', priority: 3 }), 9000);
      await sleep(500);
      app.ui.letterbox(false); hud.setCine(false);
    });
  }

  // ------------------------------------------------------------------ decisions
  async function runDecisions() {
    try {
      let n = 0;
      // once the run is over nothing can be decided any more: an open question must not stand between the player and the ending
      while (!destroyed && !view.ended && view.pendingDecisions.length) {
        const pass = await slot(); if (destroyed || view.ended || !view.pendingDecisions.length) break;
        const d = view.pendingDecisions[0]; const total = view.pendingDecisions.length + n; n++;
        hud.closePanel(); cancelTarget(); app.ui.letterbox(true); hud.setQuiet(true);
        render.frameFor({ right: 0.46, top: 0.11, bottom: 0.11 });   // the decision card and the letterbox bars
        if (Number.isInteger(d.ci) && world.countries[d.ci]) render.focus(d.ci, { distance: 2.7, seconds: 1.8, dof: 0.55 });   // pull focus onto the place
        const hush = d.category === 'light';   // light and haunted scenes arrive quietly: never an alarm, never a held chord
        audio.sfx(d.urgent && !hush ? 'alert.critical' : 'decision.open'); if (d.urgent && !hush) safe(() => app.audio.holdMusic?.(true));   // the score holds its breath either way
        app.bus.emit('game:decision', { decision: d }); noteRecent(app.profile, d.eventId);
        director.beat('decision', { cat: String(d.category || d.cat || d.speaker || 'event') }); director.modal(true, { asked: pass === 'asked' }); hud.pacing.dismiss();
        await hud.decision(d, { index: n, total, reason: (why) => sim.noteReason?.(state, d.eventId, why), resolve: (choiceId) => {
          collect = [];
          let r;
          try { r = sim.resolveDecision(state, world, d.id, choiceId); } catch (e) { collect = null; simFailure(e); return { ok: false, reason: 'hud.error.generic' }; }
          if (r.ok) { afterChange(false); host?.decision(d.eventId, choiceId, d); }
          const events = collect; collect = null;
          for (const e of events) if (e.t === 'decisionResult' && typeof d.titleKey === 'string') { e.tk = d.titleKey; if (d.params) e.tp = d.params; }
          return { ...r, events };
        } });
        director.modal(false);
        // decisions are arriving faster than they can be read at this speed: time goes back to 1x (the player may raise it again)
        if (clock.getSpeed() > 1 && !director.canInterrupt() && director.enabled()) { hud.pacing.accel(false); const was = clock.getSpeed(); clock.setSpeed(1); app.ui.toasts.show({ tone: 'info', icon: 'info', message: T('pace.ui.slowed'), timeout: 6000, action: { label: T('pace.ui.slowedBack', { n: was }), onClick: () => { if (!destroyed && !ended) chooseSpeed(was); } } }); }
        if (failed) break;
      }
    } finally {
      decisionsQueued = false;
      audio.release();   // a decision holds the score on one chord: let it go on every way out
      render.releaseFocus();
      app.ui.letterbox(false); hud.setQuiet(false); render.frameFor(null);
      autosaver.touch();
    }
  }

  async function runSitrep() {
    if (destroyed || ended || view.blocked) return;
    if (!(await slot({ optional: true })) || destroyed || ended || view.blocked) return;   // not now: the report stays due and is asked for again tomorrow
    const data = sitrepData(view, ui.sitrepBase);
    ui.lastSitrep = view.day; ui.sitrepBase = snapshot(view);
    hud.closePanel(); audio.sfx('radio'); director.beat('report', { cat: 'sitrep' }); director.modal(true);
    try { await hud.sitrep(data, safe(() => sim.summarize(state, world))); } finally { director.modal(false); }
    autosaver.flush('sitrep', view.day);
  }

  // ------------------------------------------------------------------ onboarding
  let coachKey = '';
  function coach() {
    if (meta?.tutorial && tutorialRunning) return;
    if (view.day > 240 || app.profile.get('hud.coachRuns', 0) > 2) return;
    const step = nextStep(view);
    if (step.key === coachKey || seen.has(`coach:${step.key}`) || hud.openPanelId() || hud.pacing.busy()) return;
    coachKey = step.key; seen.add(`coach:${step.key}`);
    const targetId = COACH_TARGET[step.panel] || (DESKS.some((d) => d.id === step.panel) ? `dock-${step.panel}` : null);
    if (targetId) hud.highlight(targetId, { text: T(step.key, step.params), seconds: 12 });
  }
  let tutorialRunning = false;

  // ------------------------------------------------------------------ time controls
  /**
   * What the time controls say and do (docs/PACING.md):
   *   run · paused (by the player) · held (a desk, a panel or target mode the player opened) · wait (a matter at the door)
   *   · busy (a scene or a question is on: nothing to press) · ended
   */
  function timeMode() {
    if (ended || failed) return 'ended';
    if (hud.pacing.waiting()) return 'wait';
    if (flow.depth()) return 'busy';
    if (clock.has('user')) return 'paused';
    if (clock.has('panel') || clock.has('target')) return 'held';
    return clock.isPaused() ? 'busy' : 'run';
  }
  function showClock() { hud.setClock({ ...clock.snapshot(), mode: timeMode() }); }
  /** "Go on" always means that time runs again: whatever the player had opened that holds it is put away. */
  function goOn() {
    clock.resume('user');
    if (hud.pacing.waiting()) hud.pacing.bringIn();
    if (clock.has('panel')) hud.closePanel();
    cancelTarget();
  }
  function togglePause() {
    const mode = timeMode(); if (destroyed || mode === 'busy' || mode === 'ended') return;
    if (mode === 'run') { clock.pause('user'); autosaver.flush('pause', view.day); } else goOn();
  }
  /** The player picks a speed: it is theirs (the director lets go of it), and time runs unless `go` is false. */
  function chooseSpeed(n, { go = true } = {}) {
    if (destroyed) return;
    director.released(); hud.pacing.accel(false); clock.setSpeed(n);
    const mode = timeMode(); if (go && (mode === 'paused' || mode === 'held')) goOn();
  }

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
    director.beat('action', { cat: String(descriptor.cat || action.type) }); metaCall('onBeat', { kind: 'action', type: action.type });
    const ci = action.country != null ? world.byId[action.country] : undefined;
    if (ci !== undefined) render.pulse(ci, 'response', 0.9);
    afterChange(false);
    host?.action(action, r);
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
    // in a national theatre the renderer names the picked county in `alias` (a node id of the campaign's world)
    const id = (typeof p.alias === 'string' && world.byId[p.alias] !== undefined ? p.alias : null) ?? p.countryId ?? null;
    if (targeting) { if (id && world.byId[id] !== undefined) { audio.sfx('ui.click'); cancelTarget(id); } return; }
    if (flow.depth()) return;
    if (id) audio.sfx('ui.click');
    render.highlight([]);
    select(id);
  }));
  offs.push(render.onHover((p) => { if (!flow.depth() || targeting) hud.hover.set(p.countryId ?? null, view); }));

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
  /** ctx.finish(result): a campaign that owns its ending closes the run. */
  function finishCampaign(result) {
    if (endStarted || destroyed) return;
    ended = true; endStarted = true; clock.pause('ended');
    enqueue(() => endFlow(false, result ?? null));
  }
  const leave = (next) => {
    if (next === 'retry') setTimeout(() => app.startGame({ config: plugin ? { campaign: cfg.campaign, difficulty: cfg.difficulty, commander: cfg.commander, seed: `${Date.now().toString(36)}` } : { ...state.config, commander: cfg.commander, daily: cfg.daily, extraEvents: undefined, recentEvents: state.events?.recent || [], meme: !!state.flags?.meme } }), 0);
    else if (next && typeof next === 'object' && next.campaign?.id) setTimeout(() => app.startGame({ config: { difficulty: cfg.difficulty, commander: cfg.commander, seed: `${Date.now().toString(36)}`, ...next } }), 0);
    else if (next !== 'stay') setTimeout(() => app.quitToTitle(), 0);
  };
  /** After a campaign's debrief: keep its trailer for the theatre, then the post-credits scene (once per career). */
  async function campaignCoda(summary) {
    const camp = plugin?.id; if (!camp) return;
    try {
      if ((summary.config?.mode ?? 'global') !== 'global') {   // meta keeps the trailer of a global-mode run itself
        const { reelOf } = await import('../cine/reel.js');
        app.meta?.addReel?.(reelOf(summary, { camp, route: app.cine?.routeSoFar?.() ?? [], app }));
      }
    } catch (e) { console.warn('[game] reel', e); }
    const id = `postcredits:${camp}`;
    if (cine?.has?.(id) && !destroyed) { try { hud.setCine(true); await cine.play(id, { once: true, view }); } catch (e) { console.warn('[game] postcredits', e); } }
  }
  async function endFlow(replay, campaignResult) {
    let summary = sim.summarize(state, world);
    // a Meme Mode run is not ranked: the career reads that from the seed, so the summary carries the mark there too
    if (state.flags?.meme) summary = { ...summary, meme: true, ranked: false, config: { ...summary.config, seed: /^MEME-/.test(String(summary.config?.seed ?? '')) ? summary.config.seed : `MEME-${summary.config?.seed ?? ''}` } };
    hud.closePanel(); cancelTarget(); hud.clearHighlight(); hud.advisor.dismiss();
    render.setInteractive(false); render.select(null); audio.lock(true);
    if (host) {
      if (!replay) safe(() => writeSave(app.storage.AUTOSAVE_SLOT));
      summary = { ...summary, campaign: campaignResult ?? null, config: { ...summary.config, campaign: summary.config?.campaign ?? (cfg.campaign ? { id: cfg.campaign.id } : undefined) } };
      hud.setCine(true);
      const over = await Promise.resolve(host.end(summary)).catch((e) => { console.error('[game] campaign end', e); return null; });
      if (destroyed) return;
      if (over && typeof over === 'object') {
        if (over.endingId) summary = { ...summary, endingId: String(over.endingId), tone: over.tone || summary.tone, override: over };
        if (over.handled) {
          if (!replay && over.record !== false) {   // record: false = a phase of a longer mission: no career entry, no result page; `next` continues it
            app.bus.emit('game:end', { summary }); await Promise.resolve(metaCall('onRunEnd', summary)).catch(() => {});
            await campaignCoda(summary);
          }
          if (destroyed) return;
          leave(over.next || 'title');
          return;
        }
      } else if (plugin.ownsEnding) { leave('title'); return; }
    }
    if (!replay) {
      safe(() => writeSave(app.storage.AUTOSAVE_SLOT));
      app.bus.emit('game:end', { summary });
      const id = `ending:${summary.endingId}`;
      if (cine?.has?.(id)) { hud.setCine(true); await cine.play(id, { summary, view }); hud.setCine(false); }
      else {
        app.ui.letterbox(true); hud.setCine(true);
        safe(() => app.renderer.setMood?.({ grade: toneGrade(summary.tone), amount: 0.9 }));
        // triumph only when it was earned; a costly win gets the responders alone; a mixed ending mourns
        app.audio.setMusicState?.(summary.won ? (summary.tone === 'triumphant' ? { mood: 'victory', intensity: 0.6, theme: null } : summary.tone === 'pyrrhic' ? { mood: 'elegy', intensity: 0.2, theme: null } : { mood: 'hope', intensity: 0.3, theme: 'responders' }) : { mood: 'defeat', intensity: summary.tone === 'catastrophic' ? 0.6 : 0.35, theme: null });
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
    leave(next);
  }

  // ------------------------------------------------------------------ wiring
  offs.push(clock.onChange((snap) => { if (director.accelerated() && snap.speed !== 4) { director.released(); hud.pacing.accel(false); } showClock(); app.bus.emit('game:speed', { speed: snap.speed, paused: snap.paused }); }));
  offs.push(app.onFrame((dt, real = dt) => {
    if (destroyed) return;
    playSeconds += dt;
    try { clock.update(real); hud.setDayProgress(clock.fraction()); if (host && !clock.isPaused()) host.hours(); render.frame(); } catch (e) { simFailure(e); }
  }));
  const onHide = () => { if (document.hidden && !destroyed) safe(() => autosaver.flush('hidden', view.day)); };
  const onLeave = () => { if (!destroyed) safe(() => autosaver.flush('unload', view.day)); };
  document.addEventListener('visibilitychange', onHide); window.addEventListener('pagehide', onLeave); window.addEventListener('beforeunload', onLeave);
  offs.push(() => { document.removeEventListener('visibilitychange', onHide); window.removeEventListener('pagehide', onLeave); window.removeEventListener('beforeunload', onLeave); });
  offs.push(app.storage.onChange?.(() => {}) || (() => {}));

  const live = () => !destroyed && !flow.depth() && !ended && !failed;
  const sc = (combo, descKey, handler, extra = {}) => offs.push(app.shortcuts.register({ combo, descKey, group: 'hud.keys', handler, enabled: live, ...extra }));
  sc('Space', 'hud.keys.pause', (ev) => { if (!ev?.repeat) togglePause(); }, { enabled: () => live() || (!destroyed && hud.pacing.waiting()) });
  sc(['+', '=', ']'], 'hud.keys.faster', () => chooseSpeed(clock.nudge(1)));
  sc(['-', '_', '['], 'hud.keys.slower', () => chooseSpeed(clock.nudge(-1), { go: false }));
  hud.dock.desks().slice(0, 9).forEach((d, i) => sc(String(i + 1), d.labelKey || `hud.dock.${d.id}`, () => {
    if (hud.dock.layersOpen()) { const id = render.LAYERS[i]; if (id) game.setLayer(id); return; }
    hud.dock.toggle(d.id);
  }));
  for (const p of plugin?.hud?.panels || []) if (typeof p.key === 'string' && /^[A-Z]$/.test(p.key) && !'LTFIGHCN'.includes(p.key)) sc(p.key, p.labelKey, () => hud.openPanel(p.id));
  sc('L', 'hud.panel.layers', () => hud.dock.toggleLayers());
  sc('T', 'hud.panel.tech', () => hud.openPanel('tech'));
  sc('N', 'hud.panel.genomics', () => hud.openPanel('genomics'));
  sc('F', 'hud.panel.teams', () => hud.openPanel('teams'));
  sc('I', 'hud.panel.intel', () => hud.openPanel('intel'));
  sc('G', 'hud.panel.log', () => hud.openPanel('log'));
  sc('Home', 'hud.keys.home', () => { if (view.hq) render.focus({ lat: view.hq.lat, lon: view.hq.lon }, { distance: 2.4 }); });
  // H: "what can I do now?" — one to three steps for this exact situation, each with a jump
  sc('H', 'pace.keys.now', whatNow);
  function whatNow() {
    if (destroyed || flow.depth()) return;
    // the meta layer's current goals sit under the steps when it offers them (what is being earned, and for which ability)
    const goals = safe(() => (app.meta?.goals?.current?.(view)?.length ? app.meta.goals.widget?.() : null));
    director.beat('prompt', { cat: 'whatnow' });
    hud.pacing.whatNow(stepsNow(), stepText, { extra: goals?.el || null }).then((st) => { safe(() => goals?.destroy?.()); if (st) jumpTo(st); });
  }
  sc('C', 'hud.keys.center', () => { if (selected) render.focus(selected); }, { enabled: () => live() && !!selected });
  sc('Escape', 'hud.keys.close', () => { if (targeting) cancelTarget(); else if (hud.pacing.busy()) hud.pacing.dismiss(); else if (hud.openPanelId()) hud.closePanel(); else if (hud.clearHighlight() || selected) select(null); },
    { enabled: () => !destroyed && (!!targeting || hud.pacing.busy() || !!hud.openPanelId() || (!!selected && live())) });

  // ------------------------------------------------------------------ public surface
  const session = {
    getSaveData: () => getSaveData(),
    /** The shell has written that data to a slot: only now does it count as a checkpoint. */
    saved(day) { autosaver.markSaved(day); },
    pause() { clock.pause('menu'); safe(() => autosaver.flush('pause', view.day)); },
    resume() { clock.resume('menu'); },
    destroy,
  };
  const api = {
    get state() { return state; }, world, view: () => view, session, hud: game.hud,
    act: (action, descriptor) => perform(action, descriptor),
    setSpeed: (n) => clock.setSpeed(n), getSpeed: () => clock.getSpeed(), speeds: SPEEDS,
    /** The pacing director (docs/PACING.md): stats() for the boredom meter, setEnabled(false) for a baseline run. */
    pacing: { stats: () => director.stats(), setEnabled: (v) => { director.setEnabled(v); if (!v) { settleSpeed(false); hud.pacing.dismiss(); hud.pacing.closing(false); } }, reset: () => director.reset(), phase: () => director.phase(), steps: () => stepsNow(), requestClose, whatNow, tail: () => tailOf(view), ui: hud.pacing },
    pause: (reason = 'api') => clock.pause(reason), resume: (reason = 'api') => clock.resume(reason), isPaused: () => clock.isPaused(),
    select, selected: () => selected, focus: (id, o) => render.focus(id, o), setLayer: game.setLayer, layer: game.layer,
    pickTarget, deployTeam: (teamId, country) => deployTeam({ app, sim, world, game }, teamId, country),
    /** Fast-forward `n` days synchronously (tests, tutorial). Stops at a decision, an interruption or the end. */
    advance(n = 1) { let k = 0; while (k < n && !flow.depth() && !ended && !failed) { const d0 = view.day; stepOnce(); if (view.day === d0) break; k++; } return k; },
    /** A cutscene, a decision or a report is running (the flow queue is not empty). Nothing else: a poller may wait on it. */
    busy: () => flow.depth() > 0, inFlow: () => flow.depth() > 0,
    /** The budget is spent: an optional screen (the half-time card of the career module) should wait. */
    crowded: () => director.enabled() && !ended && !director.canInterrupt(),
    /** What holds the clock right now (diagnostics). */
    holds: () => clock.reasons(),
    ended: () => ended, config: () => ({ ...cfg }), campaign: () => host?.ctx || null,
    stats: () => ({ hudMs: lastHudMs, hudMsMax: maxHudMs, hudMsAvg: hudTicks ? hudMsSum / hudTicks : 0, bindMsAvg: hudTicks ? bindMsSum / hudTicks : 0, ticks: hudTicks, playSeconds, logSize: log.size() }),
  };
  app.game = api;

  function destroy() {
    clearInterval(paceTimer); delete document.documentElement.dataset.phase; setKeyMap(null);
    if (destroyed) return;
    safe(() => { if (!ended) autosaver.flush('quit', view.day); });
    destroyed = true; saveNotice?.(); saveNotice = null;
    if (targeting) { const tg = targeting; targeting = null; tg.resolve(null); }
    safe(() => meta?.tutorial?.stop?.()); safe(() => cine?.skip?.()); safe(() => host?.destroy());
    safe(() => briefModal?.close?.());
    // a cutscene asked for a moment ago may not have started yet (its script is still loading): stop it when it does,
    // unless another mission has begun in the meantime
    if (introPending) for (const ms of [0, 150, 500, 1200, 2500]) setTimeout(() => { if (app.game == null) safe(() => { if (cine?.isPlaying?.()) cine.skip(); }); }, ms);
    for (const off of offs.splice(0)) safe(() => off?.());
    safe(() => unskin?.());
    safe(() => hud.destroy()); safe(() => audio.destroy()); safe(() => render.destroy()); log.destroy?.();
    safe(() => app.audio.setAmbience?.({ kind: 'none', level: 0 }));
    document.documentElement.classList.remove('in-game');
    if (app.game === api) app.game = undefined;
  }

  // ------------------------------------------------------------------ campaign host
  const story = !!plugin?.ownsEnding;
  let present = null;
  if (plugin) {
    host = createCampaignHost({
      app, plugin, desc: campDesc, sim, world, clock, hud, render, audio, log, enqueue, config: cfg,
      state: () => state, view: () => view, busy: () => flow.depth() > 0, screen, loading,
      flush: () => afterChange(false), refresh, touch: () => autosaver.touch(),
      playCine, hasCine: (id) => !!cine?.has?.(id), runDecisions, fastForward, finish: finishCampaign,
      autosave: () => safe(() => { writeSave(app.storage.AUTOSAVE_SLOT); autosaver.markSaved(view.day); }),
      present: () => (present ||= import('../ui/campaign/present.js')),
    });
  }

  // ------------------------------------------------------------------ first frame
  // the story's skin: paper warmth for UNKNOWN, an unstable picture for Phantom… (styles/campaign-tokens.css)
  const unskin = campDesc ? setSkin(campDef?.skin || campDesc.id) : null;
  safe(() => watchGrain(app));
  try {
    render.start(view, { camera: ui.camera });
    audio.start(view);
    hud.update(view, { threat: threatLevel(view, tension), receding: isReceding(view), acted: state.stats?.actions ?? 0 });
    showClock();
    for (const e of log.list('all', 4).reverse()) hud.ticker.push(e);
    hud.ticker.idle('hud.ticker.idle');
    if (ui.selected) select(ui.selected);
    if (!ui.camera && view.hq) render.focus({ lat: view.hq.lat, lon: view.hq.lon }, { distance: 2.4, seconds: 0.01 });
  } catch (e) { destroy(); throw e; }
  document.documentElement.classList.add('in-game');
  if (!save) metaCall('onRunStart', cfg);
  app.bus.emit('game:start', { config: { ...cfg } });

  // The curtain lifts when this function returns; the opening runs right after.
  setTimeout(() => { if (!destroyed) opening(); }, 0);
  async function opening() {
    if (view.ended && !story) { endStarted = true; clock.pause('ended'); enqueue(() => endFlow(true)); clock.resume('intro'); return; }
    if (!save && plugin?.briefing !== false) {
      introPending = true;
      enqueue(async () => {
        try {
          if (cine?.has?.('briefing')) await playCine('briefing', { scenarioId: cfg.scenarioId, doctrine: cfg.doctrine, config: { ...cfg } });
          else await briefingCard();
        } finally { introPending = false; }
        if (destroyed) return;
        // the briefing leaves the camera wherever its last shot ended: come home before play begins
        // hero shot on what the player knows at this point (headquarters; the origin is still hidden), skippable
        if (view.hq && !destroyed) {
          const skip = () => render.skipShots(); addEventListener('keydown', skip, true); addEventListener('pointerdown', skip, true);
          try { app.ui.letterbox(true); await render.establishing({ lat: view.hq.lat, lon: view.hq.lon }, { seconds: 7 }); }
          finally { safe(() => app.captureThumb?.()); removeEventListener('keydown', skip, true); removeEventListener('pointerdown', skip, true); app.ui.letterbox(false); }
        }
        if (view.hq) render.focus({ lat: view.hq.lat, lon: view.hq.lon }, { distance: 2.4, seconds: 1.6 });
        const tut = meta?.tutorial;
        if (!plugin && tut && safe(() => tut.shouldRun?.(cfg))) { tutorialRunning = true; safe(() => tut.start(api)); }
      });
    } else if (view.pendingDecisions.length && !decisionsQueued) { decisionsQueued = true; enqueue(runDecisions); }
    if (host) { hud.mountWidgets(); hud.update(view, { threat: threatLevel(view, tension) }); enqueue(() => host.start(!!save)); }
    if (save) safe(() => app.captureThumb?.());   // the first picture is taken behind the curtain, not in the middle of play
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
    briefModal = m;
    audio.sfx('radio');
    return m.closed;
  }

  return session;
}
