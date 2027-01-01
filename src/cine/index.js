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
import { epilogue, EPILOGUE_IDS } from './scripts/epilogues.js';
import { opening, postCredits, OPENINGS, POST } from './scripts/openings.js';
import { setPiece, SET_IDS, ESSENTIAL } from './scripts/sets.js';
import { act } from './scripts/acts.js';
import { establish, ABROAD_SETS } from './scripts/abroad.js';
import { recap } from './scripts/recap.js';
import { createDirector } from './director.js';
import { createBarClock } from './score.js';

/** Where each look control rests (src/render/quality.js, earth.js): a scene that turned a knob puts it back here. */
const FX_REST = { nightFill: 1, atmosphere: 1, aurora: 1, haze: 1, exposure: 1, vignette: 0.6, grain: 0.035, halation: 0.5, streak: 0.5, rays: 0.5 };
const FX_TIER = { low: { vignette: 0.5, grain: 0, halation: 0, streak: 0, rays: 0 }, medium: { vignette: 0.55, grain: 0, halation: 0, streak: 0, rays: 0 }, ultra: { vignette: 0.62, grain: 0.04, halation: 0.6, streak: 0.6, rays: 0.6 } };
const KNOWN = new Set([...OPENINGS.map((k) => `opening:${k}`), ...Object.keys(POST).map((k) => `postcredits:${k}`), ...[...SET_IDS, ...ABROAD_SETS].map((k) => `set:${k}`)]);
const BARE = new Set(['first-case', 'spread-intl', 'pheic', 'variant', 'vaccine-approved', 'detection', 'identified']);

export function scriptFor(id, ctx, app) {
  if (id === 'intro') return intro(ctx, app);
  if (id === 'briefing') return briefing(ctx, app);
  if (id === 'credits') return credits(ctx, app);
  if (id === 'recap') return recap(ctx, app);
  if (id.startsWith('opening:')) return opening(ctx, app, id.slice(8));
  if (id.startsWith('postcredits:')) return postCredits(ctx, app, id.slice(12));
  if (id.startsWith('set:abroad-')) { const beats = establish(ctx, app, id.slice(11)); return beats && { id, beats }; }
  if (id.startsWith('set:')) return setPiece(ctx, app, id.slice(4));
  if (id.startsWith('act:')) return act(ctx, app, id.slice(4));
  if (id.startsWith('ending:')) return ending(ctx, app, id.slice(7));
  if (id.startsWith('epilogue:')) return epilogue(ctx, app, id.slice(9));
  if (id.startsWith('milestone:') || BARE.has(id)) return milestone(id, ctx, app);
  return null;
}

export function createCine(app) {
  if (app.cine) return app.cine;
  let current = null; let chain = Promise.resolve(); let destroyed = false;
  const has = (id) => typeof id === 'string' && (id === 'intro' || id === 'briefing' || id === 'credits' || id === 'recap' || KNOWN.has(id) || /^act:[\w-]{1,40}$/.test(id) || /^(ending|milestone):.+/.test(id) || (id.startsWith('epilogue:') && EPILOGUE_IDS.has(id.slice(9))) || BARE.has(id));

  // One run, one showing: cleared when a game starts.
  const shown = new Set(); app.bus?.on?.('game:start', () => { shown.clear(); api.resetDirector(); });
  const frequency = () => { let v; try { v = app.settings?.get?.('cineFrequency'); } catch { /* an older settings module */ } return ['full', 'reduced', 'essential'].includes(v) ? v : ['full', 'reduced', 'essential'][app.meta?.career?.()?.flags?.cineFreq] ?? 'full'; };

  let prologue = false; app.bus?.on?.('cine:end', (e) => { if (e?.id === 'intro' && !e.skipped) prologue = true; });
  const seen = (id) => !!app.meta?.career?.()?.seen?.[id];

  const voiced = (s) => !!app.settings?.get('voiceEnabled') && !app.settings?.get('muted') && !app.audio?.isFallback && (!app.audio?.canSpeak || app.audio.canSpeak(s, getLang()));
  const lineText = (line) => (line.text != null ? String(line.text) : t(line.key, line.params));

  async function run(id, ctx) {
    const script = scriptFor(id, ctx, app); if (!script) return;
    const estimate = (l) => { const s = lineText(l); return voiced(s) ? app.audio.estimateSpeech?.(s, getLang()) ?? readingSeconds(s) : readingSeconds(s); };
    const timeline = compile(script, { estimate });
    if (app.settings?.get('voiceEnabled') && !app.settings.get('muted')) app.audio?.prepareSpeech?.(script.beats.flatMap((b) => b?.lines ?? []).map(lineText), getLang())?.catch?.(() => {});
    const r = () => app.renderer; const inGame = !!(app.session || app.game); const html = document.documentElement;
    const pose = r()?.getCameraPose?.(); const mood = app.audio?._debug?.stats?.()?.mood; const focus = document.activeElement;
    const markers = []; let clean = false; const touched = new Set();
    // Cuts wait for the next bar (or half bar) of the score, never longer than a breath. A quiet or silent scene cuts dry.
    const bars = ctx.manual ? null : createBarClock(() => app.audio?._debug?.stats?.());
    const player = createPlayer(timeline, { fire, say: speak, gate: bars && ((beat) => beat.sync === false || bars.onBar()) });
    const isEnd = /^(ending|epilogue):/.test(id) && !ctx.gallery;
    const stage = createStage(app, { onSkip: () => player.stop(), onNext: () => { hush(); player.next(); }, skippable: ctx.skippable !== false });
    const hush = () => { app.audio?.stopSpeech?.(); app.ui?.subtitles?.hide?.(); };
    current = { id, player, stage };
    html.dataset.cine = 'on'; app.game?.pause?.('cine'); app.ui?.letterbox?.(true); r()?.setInteractive?.(false); r()?.setAutoRotate?.(false); r()?.setViewOffset?.(0, 0);
    focus?.blur?.(); app.bus?.emit('cine:start', { id });

    function speak(line) {
      if (clean) return undefined;
      // A "quiet" line is already on screen as a quote, so it is voiced without a subtitle.
      if (line.quiet) return voiced(lineText(line)) ? app.audio.speak(lineText(line), { lang: getLang(), role: 'narrator', priority: 4 }) : undefined;
      return app.say(line.text != null ? line.text : T(line.key, line.params), { role: line.role ?? 'narrator', priority: 4 });
    }
    function fire(ev) {
      if (clean) return; const R = r(); const v = ev.value; const reduced = stage.reduced();
      switch (ev.do) {
        case 'say': break;
        case 'clear': stage.clear(ev.slot); if (!ev.slot && markers.length) { markers.length = 0; R?.setMarkers?.([]); } break;
        case 'black': { const val = v !== undefined ? v : false; stage.black(val, ev.seconds ?? 1.1); break; }
        case 'sun': if (R?.setSunTime) { sweep = null; R.setSunTime(sunFor(v)); touched.add('sun'); } break;
        // The terminator crosses the picture: { lon, from, to, seconds }.
        case 'sweep': { const w = v ?? ev; if (!R?.setSunTime) break; touched.add('sun'); let a = sunFor({ lon: w.lon, phase: w.from }); let b = sunFor({ lon: w.lon, phase: w.to }); if (b < a) b += 1; if (reduced) { sweep = null; R.setSunTime(b); } else sweep = { a, b, t: 0, s: w.seconds ?? 8 }; break; }
        case 'aspect': aspect(v ?? ev.frame); break;
        case 'leak': if (!low()) stage.leak(Array.isArray(v) ? v[0] : v, Array.isArray(v) ? v[1] : ev.amount); break;
        case 'theater': theater(v !== undefined ? v : ev.on !== false); break;
        case 'counties': if (v) R?.setTheaterValues?.(v[0], v[1]); else if (ev.values) R?.setTheaterValues?.(ev.layer ?? 'infection', ev.values); R?.setActiveLayer?.(v?.[0] ?? ev.layer ?? 'infection'); touched.add('counties').add('layer'); break;
        // The counties report in, north to south, one light after another.
        case 'ignite': { const ids = R?.getCountyIds?.() ?? []; if (!ids.length) break; const lat = (k) => R.getCountyInfo?.(k)?.lat ?? 0; const order = [...ids].sort((a, b) => lat(b) - lat(a)); const layer = ev.layer ?? 'trust'; touched.add('counties').add('layer'); R.setTheaterValues?.(layer, {}); R.setActiveLayer?.(layer);
          order.forEach((_, i) => later(reduced ? 0 : ((ev.seconds ?? 6) * i) / order.length, () => { R.setTheaterValues?.(layer, Object.fromEntries(order.slice(0, i + 1).map((k, j) => [k, 0.55 + ((j * 7) % 5) * 0.09]))); R.setTheaterHighlighted?.(reduced ? [] : [order[i]]); if (!reduced && i % 3 === 0) app.audio?.sfx?.('tick', { gain: 0.25 }); })); break; }
        case 'countyFocus': R?.setTheaterHighlighted?.(ev.keys ?? [ev.lat != null ? R?.countyAt?.(ev.lat, ev.lon) : null].filter(Boolean)); touched.add('counties'); break;
        // Moving lights: [{ from, to, kind, seconds, delay }]. Their promises are never awaited.
        case 'transits': for (const [k, x] of (v ?? ev.list ?? []).slice(0, low() ? 6 : 16).entries()) later(x.delay ?? 0, () => { try { Promise.resolve(R?.spawnTransit?.({ id: `cine-t${k}-${Math.round(performance.now())}`, kind: x.kind ?? 'vaccine', from: x.from, to: x.to, seconds: x.seconds ?? 5 })).catch(() => {}); } catch { /* the renderer may be gone */ } }); break;
        case 'grade': R?.setMood?.({ grade: v[0], amount: v[1], seconds: v[2] ?? 2.4 }); touched.add('mood'); break;
        case 'music': app.audio?.setMusicState?.({ mood: v[0], intensity: v[1], theme: v[2] ?? null, era: v[3] ?? 'now' }); touched.add('music'); break;
        case 'score': playForm(app, v); touched.add('music'); break;
        case 'stinger': app.audio?.stinger?.(typeof v === 'string' ? v : ev.kind); break;
        case 'hold': app.audio?.holdMusic?.(v !== undefined ? v : ev.on !== false); touched.add('hold'); break;
        case 'ambience': app.audio?.setAmbience?.({ kind: v[0], level: v[1] }); touched.add('ambience'); break;
        case 'fx': { const { grid, borders, ...rest } = v; if (grid !== undefined) { R?.setGrid?.(grid); touched.add('grid'); } if (borders !== undefined) { R?.setBorderOpacity?.(borders); touched.add('borders'); } const keys = Object.keys(rest).filter((k) => Object.hasOwn(FX_REST, k) && (app.settings?.get?.(k) !== false) && !(reduced && k === 'grain')); if (keys.length) { R?.setFx?.(Object.fromEntries(keys.map((k) => [k, rest[k]]))); for (const k of keys) touched.add(`fx-${k}`); } break; }
        // Story channels: { lights: { TWN: 1 }, fog: 0.4 } — a number means the whole world.
        case 'channels': for (const k of ['lights', 'belief', 'fog']) if (v[k] !== undefined || touched.has(`ch-${k}`)) { const x = v[k] ?? {}; R?.setCountryChannel?.(k, typeof x === 'number' ? Object.fromEntries((app.world?.countries ?? []).map((c) => [c.id, x])) : x); touched.add(`ch-${k}`); } break;
        case 'handsets': R?.setHandsets?.(v ?? ev.list ?? []); touched.add('handsets'); break;
        case 'handheld': R?.setHandheld?.(reduced ? 0 : v ?? ev.amount ?? 0); touched.add('handheld'); break;
        case 'safe': R?.setSafeArea?.(v ?? null); touched.add('safe'); break;
        case 'glitch': if (!reduced) R?.glitch?.(ev.amount ?? 0.8, Math.min(0.2, ev.seconds ?? 0.14)); break;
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
    const low = () => r()?.getQuality?.() === 'low';
    let sweep = null; const queue = []; const later = (s, fn) => (s > 0 ? queue.push({ s, fn }) : fn());
    function drive(dt) {
      if (sweep) { sweep.t += dt; const k = Math.min(1, sweep.t / sweep.s); r()?.setSunTime?.(sweep.a + (sweep.b - sweep.a) * k * k * (3 - 2 * k)); if (k === 1) sweep = null; }
      for (let i = queue.length - 1; i >= 0; i--) if ((queue[i].s -= dt) <= 0) queue.splice(i, 1)[0].fn();
    }
    function aspect(v) { if (v && v !== 'flat') html.dataset.aspect = v; else delete html.dataset.aspect; touched.add('aspect'); }
    /** Cut to the Taiwan table (true) or back to the planet (false). Shots asked for meanwhile wait for the table to be there. */
    let moving = null;
    function theater(on) {
      const R = r(); if (!R?.enterTheater || !!R.isTheater?.() === !!on) return; touched.add('theater'); let mine;
      const go = on ? Promise.resolve(R.preloadTheater?.()).then(() => { Promise.resolve(R.enterTheater('TWN', { seconds: 0 })).catch(() => {}); return new Promise((ok) => { setTimeout(ok, 0); }); }) : (Promise.resolve(R.exitTheater?.({ seconds: 0 })).catch(() => {}), new Promise((ok) => { setTimeout(ok, 0); }));
      mine = moving = { list: null, over: go.catch((e) => console.warn('[cine] theatre', e)).then(() => { if (moving !== mine) return; moving = null; if (mine.list && !clean) shoot(mine.list, stage.reduced()); }) };
    }
    function shoot(list, reduced) {
      const R = r(); if (!R) return; if (moving) { moving.list = list; return; }
      if (R.isTheater && !R.isTheater() && list.some((x) => x.distance < 1.05)) return; // a table shot without a table: keep the last globe framing
      if (reduced) { // stills: hold the final framing of the beat under a short dip
        const z = list[list.length - 1]; const p = { lat: z.lat, lon: z.lon, distance: z.distance, tilt: z.tilt ?? 0, heading: z.heading ?? 0, roll: 0, dof: 0, fov: z.fov ?? 36 };
        if (R.setCameraPose) R.setCameraPose(p); else R.flyTo?.({ ...p, seconds: 0 }); return;
      }
      Promise.resolve(R.playShots?.(list)).catch(() => {});
    }

    let last = performance.now();
    const step = () => { // wall clock: the picture may drop frames, the edit does not. Hidden tabs do not get here.
      const now = performance.now(); const dt = (now - last) / 1000; last = now; const d = dt > 1.5 ? 0.05 : dt; bars?.follow();
      stage.tick(d); drive(d); player.tick(d);
    };
    const offFrame = ctx.manual ? () => {} : app.onFrame(step); const offLang = onLangChange(() => hush());
    current.step = (dt) => { stage.tick(dt); drive(dt); player.tick(dt); };
    const offRender = app.bus?.on('renderer:changed', () => { r()?.setInteractive?.(false); });
    // The film is shot on the globe unless a beat asks for the table; a game played on the table gets it back afterwards.
    const onTable = !!r()?.isTheater?.(); if (onTable && script.beats[0]?.theater === undefined) { stage.black(true, 0); theater(false); }
    if (script.beats[0]?.black === undefined) stage.black(false, 0.9);
    player.tick(0);
    const how = await player.done;
    clean = true; offFrame(); offLang(); offRender?.(); hush(); app.audio?.prepareSpeech?.([], getLang())?.catch?.(() => {});
    // Leave under black when the script ended on black or was cut short, then hand the world back.
    if (how === 'skipped') { app.audio?.sfx?.('whoosh', { gain: 0.4 }); stage.black(true, 0.28); await new Promise((ok) => { setTimeout(ok, 300); }); }
    r()?.stopShots?.(); queue.length = 0; if (moving) await moving.over;
    if (touched.has('theater') && !!r()?.isTheater?.() !== onTable) { theater(onTable); if (moving) await moving.over; }
    if (!isEnd || ctx.restoreCamera) { if (pose && r()?.setCameraPose) r().setCameraPose(pose); }
    if (touched.has('markers')) r()?.setMarkers?.([]);
    if (touched.has('flights')) r()?.setFlights?.([]);
    if (touched.has('layer') && !isEnd) r()?.setActiveLayer?.(inGame ? app.game?.layer?.() ?? null : null);   // the map in play keeps the layer the player chose
    if (touched.has('grid')) r()?.setGrid?.(0.01);
    if (touched.has('borders')) r()?.setBorderOpacity?.(1);
    if (touched.has('counties')) { r()?.setTheaterHighlighted?.([]); if (!inGame) for (const k of ['infection', 'trust']) r()?.setTheaterValues?.(k, {}); }
    const fxBack = [...touched].filter((k) => k.startsWith('fx-')).map((k) => k.slice(3)); if (fxBack.length) { const base = { ...FX_REST, ...FX_TIER[r()?.getQuality?.()] }; r()?.setFx?.(Object.fromEntries(fxBack.map((k) => [k, base[k]]))); r()?.setFx?.(Object.fromEntries(fxBack.map((k) => [k, undefined]))); }
    for (const k of ['lights', 'belief', 'fog']) if (touched.has(`ch-${k}`)) r()?.setCountryChannel?.(k, {});
    if (touched.has('handsets')) r()?.setHandsets?.([]);
    if (touched.has('handheld')) r()?.setHandheld?.(0);
    if (touched.has('safe')) r()?.setSafeArea?.(null);
    if (touched.has('mood')) r()?.setMood?.({ grade: 'neutral', amount: 0, seconds: 1.2 });
    if (touched.has('sun') && !isEnd) r()?.setSunMode?.('camera');
    if (touched.has('hold')) app.audio?.holdMusic?.(false);
    if (touched.has('music')) app.audio?.setMusicState?.(!isEnd && mood && mood !== 'none' ? { mood, intensity: 0.4, theme: null, era: 'now' } : { theme: null, era: 'now' });
    if (inGame) { try { republish(app); } catch { /* the controller also refreshes on its own schedule */ } }
    if (ctx.keepLetterbox !== true) app.ui?.letterbox?.(false);
    delete html.dataset.cine; delete html.dataset.aspect; r()?.setInteractive?.(inGame && !isEnd); app.game?.resume?.('cine');
    current = null; app.bus?.emit('cine:end', { id, skipped: how === 'skipped', touched: [...touched] });
    if (focus?.isConnected) focus.focus?.({ preventScroll: true });
    await stage.destroy({ fade: how === 'skipped' ? 350 : 650 });
  }

  const api = {
    has,
    /** Scenes queue: a second play() starts when the first is over. Unknown ids resolve at once. Never rejects. */
    play(id, ctx = {}) {
      if (!has(id) || destroyed) return Promise.resolve();
      // A campaign's queue.beat({ id, ctx }) arrives as { beat }: its ctx is ours.
      const viaQueue = !!ctx?.beat; if (ctx?.beat?.ctx && typeof ctx.beat.ctx === 'object') ctx = { ...ctx.beat.ctx, view: ctx.view };
      if (/^(set|act):/.test(id) && !ctx?.gallery && !ctx?.manual) { if (shown.has(id) || (frequency() === 'essential' && !ESSENTIAL.has(id))) return Promise.resolve(); shown.add(id); }
      // Openings and post-credit scenes gate themselves when a campaign's queue asks for them: once per career.
      if (/^(opening|postcredits):/.test(id) && (viaQueue || ctx?.once) && (seen(id) || frequency() === 'essential')) return Promise.resolve();
      // The Global opening precedes the player's first briefing, unless the prologue has just been on.
      if (id === 'briefing' && !ctx?.gallery && !ctx?.manual && app.meta && !prologue && (ctx?.config?.mode ?? 'global') === 'global') api.play('opening:global', { once: true, view: ctx?.view });
      const job = chain.then(() => (destroyed ? undefined : run(id, ctx ?? {}))).catch((e) => { console.error('[cine]', id, e); recover(); });
      chain = job; return job;
    },
    /** The score, for listening: one theme in one form from its first bar. */
    theme: (name, form = 'full', intensity = 0.65) => playForm(app, [name, form, intensity, 'menu']),
    skip() { current?.player.stop(); },
    next() { current?.player.next(); },
    isPlaying: () => !!current,
    current: () => (current ? { id: current.id, beat: current.player.beat, time: current.player.elapsed } : null),
    ids: () => ['intro', 'briefing', 'credits', 'recap', ...KNOWN, 'act:1', 'act:2', 'act:3', 'act:4', ...BARE, ...MILESTONE_IDS.map((k) => `milestone:${k}`), ...Object.keys(app.sim?.ENDINGS ?? {}).map((k) => `ending:${k}`), ...[...EPILOGUE_IDS].map((k) => `epilogue:${k}`)],
    /** Estimated length in seconds. */
    durationOf(id, ctx = {}) { const s = scriptFor(id, ctx, app); return s ? compile(s, { estimate: (l) => readingSeconds(lineText(l)) }).duration : 0; },
    /** Which cutscene, if any, a SimEvent deserves. Stateful per run: each scene plays once (see director.js). */
    ...createDirector(app, { frequency }),
    /** 'full' | 'reduced' | 'essential': how many set-pieces and act breaks the player wants to see. */
    frequency, essential: (id) => ESSENTIAL.has(id),
    destroy() { destroyed = true; current?.player.stop(); app.cine = undefined; },
    _debug: { step: (dt) => current?.step(dt), get player() { return current?.player; }, get stage() { return current?.stage; } },
  };
  function recover() {
    current?.stage?.destroy?.({ fade: 0 }); current = null; delete document.documentElement.dataset.cine; delete document.documentElement.dataset.aspect; app.ui?.letterbox?.(false); app.renderer?.setMood?.({ grade: 'neutral' });
    app.renderer?.setInteractive?.(!!app.session); app.game?.resume?.('cine'); app.bus?.emit('cine:end', { id: null, skipped: true, touched: [] });
  }
  app.cine = api;
  return api;
}

/** One theme in one form from its first bar, for the moments that are scored to the frame; else the nearest mood. */
function playForm(app, [theme, form, intensity = 0.6, mood = 'hope']) {
  const a = app.audio; if (!a) return;
  a.setMusicState?.({}); // a record that is on makes way
  try { const music = a._debug?.engine?.music; if (music?.playCue?.({ theme, form, intensity })) return; } catch (e) { console.warn('[cine] score', e); }
  a.setMusicState?.({ mood, intensity, theme, era: 'now' });
}

/** Push the current fog-of-war view back onto the globe after a scene that drew its own flights or layer. */
function republish(app) {
  const v = app.game?.view?.(); const R = app.renderer; if (!v || !R) return;
  R.setFlights?.(v.flights ?? []); R.setHotspots?.(v.hotspots ?? []);
}
