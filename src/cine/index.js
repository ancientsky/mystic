// Cinematics: createCine(app) → { play(id, ctx) → Promise, skip(), isPlaying(), has(id), cueForEvent(ev, view) }.
import { T } from '../ui/kit/dom.js';
import { t, fmtNum, getLang, onLangChange } from '../i18n/index.js';
import { compile, createPlayer, readingSeconds } from './timeline.js';
import { createStage } from './stage.js';
import { sunFor } from './lib.js';
import { intro } from './scripts/intro.js';
import { briefing } from './scripts/briefing.js';
import { milestone, MILESTONE_IDS } from './scripts/milestones.js';
import { ending } from './scripts/endings.js';
import { credits } from './scripts/credits.js';
import { createDirector } from './director.js';

const BARE = new Set(['first-case', 'spread-intl', 'pheic', 'variant', 'vaccine-approved', 'detection', 'identified']);

export function scriptFor(id, ctx, app) {
  if (id === 'intro') return intro(ctx, app);
  if (id === 'briefing') return briefing(ctx, app);
  if (id === 'credits') return credits(ctx, app);
  if (id.startsWith('ending:')) return ending(ctx, app, id.slice(7));
  if (id.startsWith('milestone:') || BARE.has(id)) return milestone(id, ctx, app);
  return null;
}

export function createCine(app) {
  if (app.cine) return app.cine;
  let current = null; let chain = Promise.resolve(); let destroyed = false;
  const has = (id) => typeof id === 'string' && (id === 'intro' || id === 'briefing' || id === 'credits' || /^(ending|milestone):.+/.test(id) || BARE.has(id));

  const voiced = () => !!app.settings?.get('voiceEnabled') && !app.settings?.get('muted') && !app.audio?.isFallback && (app.audio?.getVoices?.(getLang())?.length ?? 0) > 0;
  const lineText = (line) => (line.text != null ? String(line.text) : t(line.key, line.params));

  async function run(id, ctx) {
    const script = scriptFor(id, ctx, app); if (!script) return;
    const spoken = voiced(); const estimate = (l) => { const s = lineText(l); return spoken ? app.audio.estimateSpeech?.(s, getLang()) ?? readingSeconds(s) : readingSeconds(s); };
    const timeline = compile(script, { estimate });
    const r = () => app.renderer; const inGame = !!(app.session || app.game); const html = document.documentElement;
    const pose = r()?.getCameraPose?.(); const mood = app.audio?._debug?.stats?.()?.mood; const focus = document.activeElement;
    const markers = []; let clean = false; const touched = new Set();
    const player = createPlayer(timeline, { fire, say: speak });
    const stage = createStage(app, { onSkip: () => player.stop(), onNext: () => { hush(); player.next(); }, skippable: ctx.skippable !== false });
    const hush = () => { app.audio?.stopSpeech?.(); app.ui?.subtitles?.hide?.(); };
    current = { id, player, stage };
    html.dataset.cine = 'on'; app.game?.pause?.('cine'); app.ui?.letterbox?.(true); r()?.setInteractive?.(false); r()?.setAutoRotate?.(false); r()?.setViewOffset?.(0, 0);
    focus?.blur?.(); app.bus?.emit('cine:start', { id });

    function speak(line) {
      if (clean) return undefined;
      // A "quiet" line is already on screen as a quote, so it is voiced without a subtitle.
      if (line.quiet) return voiced() ? app.audio.speak(lineText(line), { lang: getLang(), role: 'narrator', priority: 4 }) : undefined;
      return app.say(line.text != null ? line.text : T(line.key, line.params), { role: line.role ?? 'narrator', priority: 4 });
    }
    function fire(ev) {
      if (clean) return; const R = r(); const v = ev.value; const reduced = stage.reduced();
      switch (ev.do) {
        case 'say': break;
        case 'clear': stage.clear(ev.slot); if (!ev.slot && markers.length) { markers.length = 0; R?.setMarkers?.([]); } break;
        case 'black': { const val = v !== undefined ? v : false; stage.black(val, ev.seconds ?? 1.1); break; }
        case 'sun': if (R?.setSunTime) { R.setSunTime(sunFor(v)); touched.add('sun'); } break;
        case 'grade': R?.setMood?.({ grade: v[0], amount: v[1] }); touched.add('mood'); break;
        case 'music': app.audio?.setMusicState?.({ mood: v[0], intensity: v[1] }); touched.add('music'); break;
        case 'ambience': app.audio?.setAmbience?.({ kind: v[0], level: v[1] }); touched.add('ambience'); break;
        case 'fx': if (v.grid !== undefined) { R?.setGrid?.(v.grid); touched.add('grid'); } break;
        case 'layer': if (Array.isArray(v)) { R?.setCountryValues?.(v[0], v[1]); R?.setActiveLayer?.(v[0]); } else R?.setActiveLayer?.(null); touched.add('layer'); break;
        case 'flights': R?.setFlights?.(v); touched.add('flights'); break;
        case 'shots': shoot(v, reduced); break;
        case 'marker': markers.push({ id: ev.id ?? `m${markers.length}`, lat: ev.lat, lon: ev.lon, kind: ev.kind }); R?.setMarkers?.(markers); touched.add('markers'); break;
        case 'markers': markers.length = 0; markers.push(...ev.list); R?.setMarkers?.(markers); touched.add('markers'); break;
        case 'pulse': R?.spawnPulse?.({ lat: ev.lat, lon: ev.lon, kind: ev.kind, scale: ev.scale }); break;
        case 'shake': if (!reduced) R?.shake?.(ev.amount ?? 0.5, ev.seconds ?? 0.6); break;
        case 'sfx': app.audio?.sfx?.(ev.name, { gain: ev.gain ?? 1 }); break;
        case 'flash': stage.flash(ev.color, ev.strength); break;
        case 'counter': stage.counter({ format: (n) => fmtNum(Math.round(n)), ...ev }); break;
        default: if (typeof stage[ev.do] === 'function') stage[ev.do](ev);
      }
    }
    function shoot(list, reduced) {
      const R = r(); if (!R) return;
      if (reduced) { // stills: hold the final framing of the beat under a short dip
        const z = list[list.length - 1]; const p = { lat: z.lat, lon: z.lon, distance: z.distance, tilt: z.tilt ?? 0, heading: z.heading ?? 0, roll: 0, dof: 0 };
        if (R.setCameraPose) R.setCameraPose(p); else R.flyTo?.({ ...p, seconds: 0 }); return;
      }
      Promise.resolve(R.playShots?.(list)).catch(() => {});
    }

    let last = performance.now();
    const step = () => { // wall clock: the picture may drop frames, the edit does not. Hidden tabs do not get here.
      const now = performance.now(); const dt = (now - last) / 1000; last = now; const d = dt > 1.5 ? 0.05 : dt;
      stage.tick(d); player.tick(d);
    };
    const offFrame = ctx.manual ? () => {} : app.onFrame(step); const offLang = onLangChange(() => hush());
    current.step = (dt) => { stage.tick(dt); player.tick(dt); };
    const offRender = app.bus?.on('renderer:changed', () => { r()?.setInteractive?.(false); });
    if (script.beats[0]?.black === undefined) stage.black(false, 0.9);
    player.tick(0);
    const how = await player.done;
    clean = true; offFrame(); offLang(); offRender?.(); hush();
    // Leave under black when the script ended on black or was cut short, then hand the world back.
    if (how === 'skipped') { app.audio?.sfx?.('whoosh', { gain: 0.4 }); stage.black(true, 0.28); await new Promise((ok) => { setTimeout(ok, 300); }); }
    r()?.stopShots?.();
    if (!id.startsWith('ending:') || ctx.restoreCamera) { if (pose && r()?.setCameraPose) r().setCameraPose(pose); }
    if (touched.has('markers')) r()?.setMarkers?.([]);
    if (touched.has('flights')) r()?.setFlights?.([]);
    if (touched.has('layer') && !inGame && !id.startsWith('ending:')) r()?.setActiveLayer?.(null);
    if (touched.has('grid')) r()?.setGrid?.(0.045);
    if (touched.has('mood')) r()?.setMood?.({ grade: 'neutral', amount: 0 });
    if (touched.has('sun') && !id.startsWith('ending:')) r()?.setSunMode?.('camera');
    if (touched.has('music') && !id.startsWith('ending:') && mood && mood !== 'none') app.audio?.setMusicState?.({ mood, intensity: 0.4 });
    if (inGame) { try { republish(app); } catch { /* the controller also refreshes on its own schedule */ } }
    if (ctx.keepLetterbox !== true) app.ui?.letterbox?.(false);
    delete html.dataset.cine; r()?.setInteractive?.(inGame && !id.startsWith('ending:')); app.game?.resume?.('cine');
    current = null; app.bus?.emit('cine:end', { id, skipped: how === 'skipped', touched: [...touched] });
    if (focus?.isConnected) focus.focus?.({ preventScroll: true });
    await stage.destroy({ fade: how === 'skipped' ? 350 : 650 });
  }

  const api = {
    has,
    /** Scenes queue: a second play() starts when the first is over. Unknown ids resolve at once. Never rejects. */
    play(id, ctx = {}) {
      if (!has(id) || destroyed) return Promise.resolve();
      const job = chain.then(() => (destroyed ? undefined : run(id, ctx ?? {}))).catch((e) => { console.error('[cine]', id, e); recover(); });
      chain = job; return job;
    },
    skip() { current?.player.stop(); },
    next() { current?.player.next(); },
    isPlaying: () => !!current,
    current: () => (current ? { id: current.id, beat: current.player.beat, time: current.player.elapsed } : null),
    ids: () => ['intro', 'briefing', 'credits', ...BARE, ...MILESTONE_IDS.map((k) => `milestone:${k}`), ...Object.keys(app.sim?.ENDINGS ?? {}).map((k) => `ending:${k}`)],
    /** Estimated length in seconds. */
    durationOf(id, ctx = {}) { const s = scriptFor(id, ctx, app); return s ? compile(s, { estimate: (l) => readingSeconds(lineText(l)) }).duration : 0; },
    /** Which cutscene, if any, a SimEvent deserves. Stateful per run: each scene plays once (see director.js). */
    ...createDirector(app),
    destroy() { destroyed = true; current?.player.stop(); app.cine = undefined; },
    _debug: { step: (dt) => current?.step(dt), get player() { return current?.player; }, get stage() { return current?.stage; } },
  };
  function recover() {
    current?.stage?.destroy?.({ fade: 0 }); current = null; delete document.documentElement.dataset.cine; app.ui?.letterbox?.(false); app.renderer?.setMood?.({ grade: 'neutral' });
    app.renderer?.setInteractive?.(!!app.session); app.game?.resume?.('cine'); app.bus?.emit('cine:end', { id: null, skipped: true, touched: [] });
  }
  app.cine = api;
  return api;
}

/** Push the current fog-of-war view back onto the globe after a scene that drew its own flights or layer. */
function republish(app) {
  const v = app.game?.view?.(); const R = app.renderer; if (!v || !R) return;
  R.setFlights?.(v.flights ?? []); R.setHotspots?.(v.hotspots ?? []);
}
