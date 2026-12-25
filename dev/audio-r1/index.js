// Public audio facade. Contract: docs/DESIGN.md §5.4 · reference: docs/AUDIO_API.md

import { createBank } from './bank.js';
import { createEngine } from './engine.js';
import { DEFAULT_VOLUMES, taper } from './mixer.js';
import { SFX_NAMES } from './sfx.js';
import { createSpeech, estimateSeconds, normLang } from './speech.js';
import { unit } from './util.js';

const TICK_MS = 25;
const HORIZON = 0.12;      // look-ahead in seconds …
const MAX_HORIZON = 0.6;   // … stretched automatically when the main thread is janky

export function createAudio({ seed } = {}) {
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  const doc = globalThis.document;
  let ctx = null;
  let engine = null;
  let bank = null;
  let timer = 0;
  let suspendTimer = 0;
  let lastTick = 0;
  let horizon = HORIZON;
  let muted = false;
  let manual = false;                    // suspend() called by the owner
  let hidden = !!doc?.hidden;            // tab not visible
  let disposed = false;
  const vols = { ...DEFAULT_VOLUMES };
  let musicState = null;                 // remembered so calls made before unlock() take effect
  let ambienceState = null;
  let unlocking = false;
  let firstSfx = null;                   // effect requested while unlock() is still resuming

  const speech = createSpeech({
    volume: () => (muted ? 0 : taper(vols.master) * taper(vols.voice)),
    onActive: (on) => engine?.mixer.duckForSpeech(on),
    onSquelch: (open) => { if (running()) engine.sfx.squelch(open); },
  });

  const wanted = () => !manual && !hidden && !disposed;
  const running = () => !!engine && ctx.state === 'running' && wanted();

  function tick() {
    if (!engine || ctx.state !== 'running') return;
    // If the page stalled for longer than the look-ahead, schedule further out
    // for a while; decay back when things are smooth again.
    const now = performance.now();
    const gap = lastTick ? (now - lastTick) / 1000 : 0;
    lastTick = now;
    horizon = Math.min(MAX_HORIZON, Math.max(HORIZON, horizon * 0.995, gap * 1.6));
    try { engine.tick(horizon); } catch (err) {
      console.error('[audio] scheduler stopped', err);
      clearInterval(timer);
      timer = 0;
    }
  }

  /** Bring context, scheduler and speech in line with visibility and suspend(). */
  function sync() {
    if (!ctx) return Promise.resolve();
    clearTimeout(suspendTimer);
    if (wanted()) {
      if (!timer) { lastTick = 0; timer = setInterval(tick, TICK_MS); }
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

  const onVisibility = () => { hidden = !!doc.hidden; sync(); };
  // iOS interrupts contexts (calls, Siri); browsers may also refuse the first resume.
  const onGesture = () => { if (ctx && wanted() && ctx.state !== 'running') ctx.resume().catch(() => {}); };

  const audio = {
    /** Render instruments ahead of time. Optional; needs no user gesture. */
    prepare() {
      bank ??= createBank({ sampleRate: 44100 });
      return bank.ready.then(() => undefined);
    },

    async unlock() {
      if (disposed) return false;
      if (!ctx) {
        if (!Ctx) return false;
        try {
          audio.prepare();
          ctx = new Ctx({ latencyHint: 'interactive' });
          engine = createEngine(ctx, { seed: seed ?? (Date.now() >>> 0), bank });
        } catch (err) {
          console.warn('[audio] Web Audio unavailable', err);
          ctx?.close?.().catch(() => {});
          ctx = engine = null;
          return false;
        }
        engine.mixer.setVolumes(vols);
        if (musicState) engine.music.setState(musicState);
        if (ambienceState) engine.ambience.set(ambienceState.kind, ambienceState.level);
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
      if (vols.voice === 0 || vols.master === 0) speech.stop();
    },

    setMuted(on) {
      muted = !!on;
      if (muted) speech.stop();
      if (wanted()) engine?.mixer.setMuted(muted);
    },

    setMusicState({ mood, intensity } = {}) {
      const next = { ...musicState };
      if (mood !== undefined) next.mood = mood;
      if (intensity !== undefined) next.intensity = unit(intensity, next.intensity);
      musicState = next;
      engine?.music.setState(next);
    },

    sfx(name, opts) {
      if (running()) return engine.sfx.trigger(name, opts ?? {});
      if (unlocking) firstSfx = [name, opts ?? {}];
      return false;
    },

    setAmbience({ kind, level } = {}) {
      const k = kind ?? ambienceState?.kind ?? 'none';
      ambienceState = { kind: k === 'ops-room' || k === 'space' ? k : 'none', level: unit(level, ambienceState?.level ?? 0.6) };
      engine?.ambience.set(ambienceState.kind, ambienceState.level);
    },

    speak: (text, opts) => speech.speak(text, opts),
    stopSpeech: () => speech.stop(),
    getVoices: (lang) => speech.getVoices(lang),
    setVoice: (lang, voiceURI) => speech.setVoice(lang, voiceURI),
    /** Expected reading time in seconds, for pacing subtitles without a voice. */
    estimateSpeech: (text, lang) => estimateSeconds(text, normLang(lang)),
    on: speech.on,

    suspend() { manual = true; return sync(); },
    resume() { manual = false; return sync(); },

    dispose() {
      if (disposed) return;
      disposed = true;
      clearInterval(timer);
      clearTimeout(suspendTimer);
      speech.dispose();
      doc?.removeEventListener('visibilitychange', onVisibility);
      doc?.removeEventListener('pointerdown', onGesture, { capture: true });
      doc?.removeEventListener('keydown', onGesture, { capture: true });
      engine?.dispose();
      ctx?.close().catch(() => {});
      ctx = engine = null;
    },

    SFX_NAMES,

    _debug: {
      get context() { return ctx; },
      get analyser() { return engine?.mixer.analyser ?? null; },
      get engine() { return engine; },
      stats: () => ({ state: ctx?.state ?? 'locked', horizon, ...engine?.stats(), speech: speech.info(), volumes: { ...vols } }),
    },
  };
  return audio;
}
