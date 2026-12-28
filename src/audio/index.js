// Public audio facade. Contract: docs/DESIGN.md §5.4 · reference: docs/AUDIO_API.md

import { createCbsGuard } from './cbs.js';
import { MELODIES } from './melodies.js';
import { createSampleBank } from './samples.js';
import { createEngine } from './engine.js';
import { AMBIENCES } from './ambience.js';
import { MOOD_NAMES } from './cues.js';
import { bake } from './prerender.js';
import { createWatchdog, latencyFor, pickProfile, underrunsOf } from './profile.js';
import { DEFAULT_VOLUMES, OUTPUT_MODES, taper } from './mixer.js';
import { SFX_NAMES } from './sfx.js';
import { THEME_NAMES } from './themes.js';
import { createRecorded } from './recorded.js';
import { createRecords, RECORD_MODES } from './records.js';
import { createSpeech, estimateSeconds, normLang } from './speech.js';
import { unit } from './util.js';

const STINGERS = ['badnews', 'loss', 'discovery', 'reveal', 'question', 'resolve'];

const FLOOR = ['badnews', 'loss', 'reveal']; // stingers that stop a record; the others are left to the sound effects while one is on

/** recordMemory: { load() → ids, save(ids) } keeps which album pieces were heard. recordsAllowed(): false = do not download any now. */
export function createAudio({ seed, quality = 'auto', recordMemory = null, recordsAllowed } = {}) {
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  const doc = globalThis.document;
  let ctx = null;
  let engine = null;
  let bank = null;
  let timer = 0;
  let suspendTimer = 0;
  let lastTick = 0;
  let muted = false;
  let manual = false;                    // suspend() called by the owner
  let disposed = false;
  const cbs = createCbsGuard(() => performance.now() / 1000);
  const vols = { ...DEFAULT_VOLUMES };
  let musicState = null;                 // remembered so calls made before unlock() take effect
  let ambienceState = null;
  let unlocking = false;
  let mode = 'cinema';
  let calm = false;
  let choice = quality;
  let struggling = false;                // this machine has dropped out in the high profile
  let strained = 0;
  let { profile, why } = pickProfile(choice);
  let horizon = profile.horizon;
  const dog = createWatchdog();
  let firstSfx = null;                   // effect requested while unlock() is still resuming

  let taken = false;                     // a record is on and the orchestra is silent
  const pushMusic = () => { if (musicState) engine?.music.setState(taken ? { ...musicState, mood: 'none' } : musicState); };
  const records = createRecords({
    makeElement: () => { try { return globalThis.Audio ? new globalThis.Audio() : null; } catch { return null; } },
    onTake: (on) => { if (taken === on) return; taken = on; pushMusic(); }, memory: recordMemory, allowed: recordsAllowed,
  });
  const hearable = () => !muted && vols.master > 0 && vols.music > 0;

  const recorded = createRecorded({ output: () => (engine && wanted() ? { ctx, node: engine.mixer.inputs.voice } : null) });
  const speech = createSpeech({
    volume: () => (muted ? 0 : taper(vols.master) * taper(vols.voice)),
    onActive: (on) => engine?.mixer.duckForSpeech(on),
    onChannel: (kind, open) => { if (running()) engine.sfx.channel(kind, open); },
  }, { recorded });

  // Read live, never remembered: the page may load in a background tab, long before unlock() starts listening.
  const wanted = () => !manual && !doc?.hidden && !disposed;
  const running = () => !!engine && ctx.state === 'running' && wanted();

  function tick() {
    if (!engine || ctx.state !== 'running') return;
    // If the page stalled for longer than the look-ahead, schedule further out
    // for a while; decay back when things are smooth again.
    const now = performance.now();
    const gap = lastTick ? (now - lastTick) / 1000 : 0;
    lastTick = now;
    horizon = Math.min(profile.maxHorizon, Math.max(profile.horizon, horizon * 0.995, gap * 1.6));
    if (dog.sample(now / 1000, ctx.currentTime, underrunsOf(ctx))) relieve();
    try { records.tick(now / 1000); } catch (err) { console.warn('[audio] record player', err); }
    try { engine.tick(horizon); } catch (err) {
      console.error('[audio] scheduler stopped', err);
      clearInterval(timer);
      timer = 0;
    }
  }

  const announce = () => console.info(`[audio] profile: ${profile.name} (${why}) · buffer ${Math.round((ctx?.baseLatency ?? 0) * 1000)} ms · look-ahead ${Math.round(profile.horizon * 1000)} ms · voices ${profile.voices.join('/')}`);

  /** The sound is breaking up: ask less of the machine. An explicit 'high' is the player's decision and stays. */
  function relieve() {
    if (profile.light) {
      if (strained >= 2) return;
      strained++;
      engine.strain();
      console.info('[audio] still dropping out: fewer voices');
    } else if (choice === 'high') {
      if (!strained++) console.info('[audio] dropouts detected; "auto" or "low" would suit this machine better');
    } else {
      struggling = true;
      applyProfile();
    }
  }

  function applyProfile() {
    const next = pickProfile(choice, globalThis, struggling);
    why = next.why;
    if (next.profile === profile) return;
    profile = next.profile;
    horizon = profile.horizon;
    strained = 0;
    if (bank) { bank.setLight(profile.light); loadBank(); }
    if (!engine) return;
    const old = engine;
    old.mixer.setMuted(true);
    setTimeout(() => { old.dispose(); old.mixer.disconnect(); }, 250);
    build();
    engine.mixer.setMuted(muted || !wanted());
    dog.reset();
    announce();
  }

  const loadBank = () => bank.load().then(() => (profile.light ? bake(bank) : undefined)).catch((err) => console.warn('[audio] could not freeze the synths', err));

  /** Bring context, scheduler and speech in line with visibility and suspend(). */
  function sync() {
    if (!ctx) return Promise.resolve();
    clearTimeout(suspendTimer);
    records.setActive(wanted());
    if (wanted()) {
      if (!timer) { lastTick = 0; dog.reset(); timer = setInterval(tick, profile.tick); }
      const p = ctx.state === 'running' ? Promise.resolve() : ctx.resume();
      engine.mixer.setMuted(muted);
      speech.resume();
      return p.catch(() => {});
    }
    speech.pause();
    clearInterval(timer);
    timer = 0;
    engine.mixer.setMuted(true); // fade first: freezing mid-waveform clicks
    suspendTimer = setTimeout(() => { if (!wanted() && ctx.state === 'running') ctx.suspend().catch(() => {}); }, 160);
    return Promise.resolve();
  }

  function build() {
    engine = createEngine(ctx, { seed: seed ?? (Date.now() >>> 0), bank, light: profile.light });
    engine.mixer.setVolumes(vols);
    engine.mixer.setMode(mode);
    engine.setCalm(calm);
    records.connect(ctx, engine.mixer.inputs.disc);
    pushMusic();
    if (ambienceState) engine.ambience.set(ambienceState.kind, ambienceState.level);
  }

  const hold = (on) => { records.hold(on); engine?.music.hold(on); };
  const onVisibility = () => { sync(); };
  // iOS interrupts contexts (calls, Siri); browsers may also refuse the first resume.
  const onGesture = () => { records.gesture(); if (ctx && wanted() && (ctx.state !== 'running' || !timer)) sync(); };

  const audio = {
    /** Fetch and decode the core orchestra ahead of time. Optional; needs no user gesture. */
    prepare() {
      bank ??= createSampleBank();
      bank.setLight(profile.light);
      return loadBank();
    },

    async unlock() {
      if (disposed) return false;
      if (!ctx) {
        if (!Ctx) return false;
        try {
          audio.prepare();
          ctx = new Ctx({ latencyHint: latencyFor(profile) });
          build();
          announce();
        } catch (err) {
          console.warn('[audio] Web Audio unavailable', err);
          ctx?.close?.().catch(() => {});
          ctx = engine = null;
          return false;
        }
        speech.prime();
        doc?.addEventListener('visibilitychange', onVisibility);
        doc?.addEventListener('pointerdown', onGesture, { passive: true, capture: true });
        doc?.addEventListener('keydown', onGesture, { passive: true, capture: true });
      }
      // Without a real gesture resume() can stay pending for ever: do not hang the caller.
      unlocking = true;
      await Promise.race([sync(), new Promise((r) => { setTimeout(r, 800); })]);
      unlocking = false;
      const queued = firstSfx;
      firstSfx = null;
      if (queued && running()) engine.sfx.trigger(...queued);
      return ctx?.state === 'running';
    },

    setVolumes(v = {}) {
      for (const k of Object.keys(vols)) vols[k] = unit(v?.[k], vols[k]);
      engine?.mixer.setVolumes(vols);
      records.setAudible(hearable());
      if (vols.voice === 0 || vols.master === 0) speech.stop();
    },

    setMuted(on) {
      muted = !!on;
      records.setAudible(hearable());
      if (muted) speech.stop();
      if (wanted()) engine?.mixer.setMuted(muted);
    },

    /**
     * mood, intensity: as before. theme: lead with this theme (null = free choice).
     * era: a year or 'now' | 'parlour' | 'gramophone' | 'radio' | 'digital'.
     * records: true = pieces of the album may take turns with the live score here (never remembered: each call decides).
     */
    setMusicState({ mood, intensity, theme, era, records: discs = false } = {}) {
      const next = { ...musicState };
      if (mood !== undefined) next.mood = mood;
      if (intensity !== undefined) next.intensity = unit(intensity, next.intensity);
      if (theme !== undefined) next.theme = theme;
      if (era !== undefined) next.era = era;
      musicState = next;
      records.setState({ mood: next.mood, records: discs && (era ?? next.era ?? 'now') === 'now' });
      pushMusic();
    },

    /** One scored event, in key and on the next beat: see STINGERS. */
    stinger(kind) {
      if (!running() || !STINGERS.includes(kind)) return false;
      if (taken) { if (!FLOOR.includes(kind)) return false; records.yield(); }
      engine.music.stinger(kind);
      return true;
    },

    /**
     * One theme in one form from its first bar, replacing whatever plays: { theme, form, drive, key, bpm, intensity, once }.
     * Returns its length in seconds (0 = not started). Then silence, until the next setMusicState with a mood.
     */
    playCue(cue = {}) {
      if (!running()) return 0;
      records.setState({ records: false });
      return engine.music.playCue({ ...cue, intensity: unit(cue.intensity, 0.7), key: Number.isFinite(cue.key) ? cue.key : 0, bpm: Number.isFinite(cue.bpm) && cue.bpm > 0 ? Math.min(200, Math.max(30, cue.bpm)) : undefined });
    },

    /** A tune on one small voice, far away by default. notes = [[midi|null, beats], …] or a MELODIES name. Returns seconds, 0 = not started. */
    playMelody(notes, opts) { if (!running()) return 0; records.yield(); return engine.melody.play(notes, opts ?? {}); },
    stopMelody() { engine?.melody.stop(); },

    /** Let the score hold its breath (true) and go on (false). decision.open / decision.choose do this too. */
    holdMusic(on) { hold(!!on); },

    /** The album: play(id), pause(on), stop(), seek(s), setMode('mix' | 'more' | 'off'), info(), on(fn), yield() before a scripted cue. */
    records,

    sfx(name, opts) {
      if (name === 'alert.cbs') { // a joke only works once, and never as a greeting
        if (!running() || !cbs.ready()) return false;
        const played = engine.sfx.trigger(name, opts ?? {});
        if (played) cbs.mark();
        return played;
      }
      if (running()) {
        if (name === 'decision.open') hold(true);
        else if (name === 'decision.choose') hold(false);
        return engine.sfx.trigger(name, opts ?? {});
      }
      if (unlocking) firstSfx = [name, opts ?? {}];
      return false;
    },

    setAmbience({ kind, level } = {}) {
      const k = kind ?? ambienceState?.kind ?? 'none';
      ambienceState = { kind: AMBIENCES.includes(k) ? k : 'none', level: unit(level, ambienceState?.level ?? 0.6) };
      engine?.ambience.set(ambienceState.kind, ambienceState.level);
    },

    /** 'cinema' full range · 'headphones' crossfeed · 'night' quiet, narrow dynamics · 'small' phone or laptop speakers */
    setOutputMode(m) {
      if (!OUTPUT_MODES.includes(m)) return false;
      mode = m;
      engine?.mixer.setMode(m);
      return true;
    },
    /** Fewer shocks: no hits, sirens, heartbeats or risers; gentler score. */
    setCalm(on) { calm = !!on; engine?.setCalm(calm); },
    /** 'auto' | 'high' | 'low' (also called 'light'). Rebuilds the graph with a short gap in the sound if it changes. */
    setQuality(q) {
      choice = ['high', 'low', 'light'].includes(q) ? q : 'auto';
      applyProfile();
    },

    speak: (text, opts) => speech.speak(text, opts),
    stopSpeech: () => speech.stop(),
    getVoices: (lang) => speech.getVoices(lang),
    setVoice: (lang, voiceURI) => speech.setVoice(lang, voiceURI),
    /** Can this line be heard on this device: recorded, or by one of the browser's voices? */
    canSpeak: (text, lang) => recorded.seconds(normLang(lang), text) > 0 || speech.getVoices(lang).length > 0,
    /** Fetch the recorded ones of these lines ahead of time, in this order. Replaces the previous list. */
    prepareSpeech: (texts, lang) => recorded.prepare(normLang(lang), texts),
    /** Length of the recording, else the expected reading time, in seconds. */
    estimateSpeech: (text, lang) => recorded.seconds(normLang(lang), text) || estimateSeconds(text, normLang(lang)),
    on: speech.on,

    suspend() { manual = true; return sync(); },
    resume() { manual = false; return sync(); },

    dispose() {
      if (disposed) return;
      disposed = true;
      clearInterval(timer);
      clearTimeout(suspendTimer);
      speech.dispose();
      records.dispose();
      doc?.removeEventListener('visibilitychange', onVisibility);
      doc?.removeEventListener('pointerdown', onGesture, { capture: true });
      doc?.removeEventListener('keydown', onGesture, { capture: true });
      engine?.dispose();
      ctx?.close().catch(() => {});
      ctx = engine = null;
    },

    MELODIES, SFX_NAMES, AMBIENCES, MOOD_NAMES, THEME_NAMES, STINGERS, OUTPUT_MODES, RECORD_MODES,

    _debug: {
      get context() { return ctx; },
      get analyser() { return engine?.mixer.analyser ?? null; },
      get engine() { return engine; },
      stats: () => ({ state: ctx?.state ?? 'locked', horizon, quality: profile.light ? 'low' : 'high', profile: profile.name, why, dropouts: dog.info(), mode, calm, samples: bank?.info(), ...engine?.stats(), speech: speech.info(), record: records.info(), volumes: { ...vols } }),
    },
  };
  return audio;
}
