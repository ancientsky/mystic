// How much sound this machine can afford, and a watchdog that notices when we guessed wrong.

export const PROFILES = {
  // hint: size of the output buffer · horizon: seconds scheduled ahead · voices: hard caps for score, effects, places
  high: { name: 'high', light: false, horizon: 0.3, maxHorizon: 1, tick: 25, voices: [120, 40, 24] },
  light: { name: 'light', light: true, horizon: 0.6, maxHorizon: 1.5, tick: 40, voices: [28, 10, 6] },
};

/** Touch screen as the main pointer: a phone or tablet, whatever its core count says. */
export function isTouch(env = globalThis) {
  return !!env.navigator?.userAgentData?.mobile || !!env.matchMedia?.('(pointer: coarse)').matches;
}

/** → { profile, why }. choice: 'auto' | 'high' | 'light' ('low' is the settings screen's name for light). */
export function pickProfile(choice, env = globalThis, struggling = false) {
  if (choice === 'high') return { profile: PROFILES.high, why: 'chosen' };
  if (choice === 'light' || choice === 'low') return { profile: PROFILES.light, why: 'chosen' };
  const n = env.navigator ?? {};
  if (struggling) return { profile: PROFILES.light, why: 'auto, after dropouts' };
  if (isTouch(env)) return { profile: PROFILES.light, why: 'auto, touch device' };
  if ((n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 3) return { profile: PROFILES.light, why: 'auto, small machine' };
  return { profile: PROFILES.high, why: 'auto' };
}

/** Larger output buffers survive a busy phone; the extra delay is inaudible in a score. */
export const latencyFor = (profile, env = globalThis) => (profile.light || isTouch(env) ? 'playback' : 'interactive');

const WINDOW = 4;        // seconds judged at a time
const LOST = 0.15;       // seconds of audio missing in a window
const UNDERRUNS = 3;     // … or this many reported dropouts
const MEMORY = 5;        // two bad windows out of this many = in trouble

/**
 * Dropouts make the audio clock fall behind the wall clock; newer browsers also count them.
 * sample(wall s, audio s, underruns so far) → true when the sound is in trouble. Then it starts counting afresh.
 */
export function createWatchdog() {
  let from = null;
  let recent = [];
  let lost = 0;
  let drops = 0;
  return {
    sample(wall, audio, underruns = 0) {
      if (!from) { from = { wall, audio, underruns }; return false; }
      const w = wall - from.wall;
      if (w < WINDOW) return false;
      const gone = Math.max(0, w - (audio - from.audio));
      const events = Math.max(0, underruns - from.underruns);
      from = { wall, audio, underruns };
      if (gone > 0.05) lost += gone;
      drops += events;
      recent = [...recent, gone > LOST || events >= UNDERRUNS].slice(-MEMORY);
      if (recent.filter(Boolean).length < 2) return false;
      recent = [];
      return true;
    },
    /** After a pause or a hidden tab the clocks have nothing to say about each other. */
    reset() { from = null; },
    info: () => ({ lost: Math.round(lost * 1000) / 1000, underruns: drops }),
  };
}

/** Dropouts reported by the browser, or 0 where it does not report them. */
export function underrunsOf(ctx) {
  try { return ctx.playbackStats?.underrunEvents ?? ctx.playoutStats?.fallbackFramesEvents ?? 0; } catch { return 0; }
}
