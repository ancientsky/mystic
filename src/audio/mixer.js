// Static signal graph.
//
//  music ─┬─ hall / ping-pong delay ─┐
//         └──────────────────────────┴─ comp ─ vol ─ speech duck ─ hit duck ─┐
//  sfx ──── room / plate ────────────── comp ─ vol ──────────────────────────┤
//  ambience ─────────────────────────── vol ─ speech duck ───────────────────┤
//  voice (radio squelch only) ───────── vol ─────────────────────────────────┤
//                                                                          master
//        destination ← analyser ← ceiling ← trim ← limiter ←───────────────────┘

import { ceilingCurve, db, glide, impulseResponse } from './util.js';

/** Sliders feel linear when mapped to a mild power curve. */
export const taper = (v) => v ** 1.2;

const DEFAULTS = { master: 0.8, music: 0.6, sfx: 0.8, voice: 1, ambience: 1 };

export function createMixer(ctx, rnd) {
  const gain = (v, dest) => {
    const g = ctx.createGain();
    g.gain.value = v;
    if (dest) g.connect(dest);
    return g;
  };
  const filter = (type, f, dest) => {
    const n = ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = 0.6;
    if (dest) n.connect(dest);
    return n;
  };
  const comp = (threshold, ratio, knee, attack, release, dest) => {
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = threshold;
    c.ratio.value = ratio;
    c.knee.value = knee;
    c.attack.value = attack;
    c.release.value = release;
    // The spec bakes in make-up gain of (1/fullRangeGain)^0.6: take it back out
    // so each stage's level is what the code says it is.
    const full = threshold + (knee / 2) * (1 - 1 / ratio) - (threshold + knee / 2) / ratio;
    const trim = gain(db(0.6 * Math.min(0, full)), dest);
    c.connect(trim);
    return c;
  };

  // --- master ---
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  analyser.connect(ctx.destination);
  const ceiling = ctx.createWaveShaper();
  ceiling.curve = ceilingCurve();
  ceiling.connect(analyser);
  const limiter = comp(-5, 20, 0, 0.002, 0.16, ceiling);
  const master = gain(0, limiter);

  // --- music ---
  const hitDuck = gain(1, master);
  const speechDuck = gain(1, hitDuck);
  const musicVol = gain(0, speechDuck);
  const musicComp = comp(-20, 2.2, 10, 0.03, 0.3, gain(db(5), musicVol)); // bed lands near -20 dBFS RMS at default sliders
  // Score EQ: less sub weight, more presence, so it also reads on laptop speakers.
  const air = filter('highshelf', 2200, musicComp);
  air.gain.value = 4;
  const weight = filter('lowshelf', 75, air);
  weight.gain.value = -2.5;
  const music = filter('highpass', 28, weight);

  const convolver = (ir, wet, dest) => {
    const c = ctx.createConvolver();
    c.buffer = impulseResponse(ctx, rnd, ir);
    c.connect(gain(wet, dest));
    return c;
  };
  // Low end stays out of the reverbs: keeps sub and taiko tight.
  const hall = filter('highpass', 170, convolver(
    { seconds: 4.2, t60: 3.9, predelay: 0.028, bloom: 0.06, bright: 0.55, dark: 0.05, early: 10 }, 1, music));

  // Ping-pong: the send enters left, crosses to right, returns through a low-pass.
  const delay = filter('highpass', 250);
  const dl = ctx.createDelay(2);
  const dr = ctx.createDelay(2);
  dl.delayTime.value = dr.delayTime.value = 0.45;
  const merge = ctx.createChannelMerger(2);
  const damp = filter('lowpass', 3200);
  const mono = gain(1, dl);
  mono.channelCount = 1;
  mono.channelCountMode = 'explicit';
  delay.connect(mono);
  dl.connect(dr);
  dr.connect(damp);
  damp.connect(gain(0.36, dl));
  dl.connect(merge, 0, 0);
  dr.connect(merge, 0, 1);
  merge.connect(gain(0.8, music));

  // --- sfx ---
  const sfxVol = gain(0, master);
  const sfx = comp(-12, 3, 6, 0.004, 0.14, sfxVol);
  const room = convolver({ seconds: 0.55, t60: 0.42, predelay: 0.004, bloom: 0.004, bright: 0.6, dark: 0.12, early: 12 }, 1, sfx);
  const plate = filter('highpass', 120, convolver(
    { seconds: 2.6, t60: 2.3, predelay: 0.015, bloom: 0.02, bright: 0.75, dark: 0.08, early: 6 }, 1, sfx));

  // --- ambience and radio ---
  const ambDuck = gain(1, master);
  const ambVol = gain(0, ambDuck);
  const ambience = gain(1, ambVol);
  const voiceVol = gain(0, master);
  const voice = gain(1, voiceVol);

  const vols = { ...DEFAULTS };
  let muted = false;
  const apply = () => {
    const t = ctx.currentTime;
    glide(master.gain, muted ? 0 : taper(vols.master), t);
    glide(musicVol.gain, taper(vols.music), t);
    glide(sfxVol.gain, taper(vols.sfx), t);
    glide(ambVol.gain, taper(vols.sfx) * taper(vols.ambience), t);
    glide(voiceVol.gain, taper(vols.voice), t);
  };
  apply();

  let hitUntil = 0;
  return {
    inputs: { music, hall, delay, sfx, room, plate, ambience, voice },
    analyser,
    setVolumes(v) { Object.assign(vols, v); apply(); },
    setMuted(m) { muted = m; apply(); },
    /** Dialogue ducking: quick down, slow return, as a dubbing mixer would ride it. */
    duckForSpeech(on) {
      const t = ctx.currentTime;
      glide(speechDuck.gain, on ? db(-9) : 1, t, on ? 0.09 : 0.45);
      glide(ambDuck.gain, on ? db(-8) : 1, t, on ? 0.09 : 0.45);
    },
    /** Momentary dip so large hits read clearly over the score. */
    duckForHit(depthDb, seconds) {
      const t = ctx.currentTime;
      hitUntil = Math.max(hitUntil, t + seconds);
      hitDuck.gain.cancelScheduledValues(t);
      hitDuck.gain.setTargetAtTime(db(-depthDb), t, 0.025);
      hitDuck.gain.setTargetAtTime(1, hitUntil, 0.35);
    },
    setDelayTime(seconds, t) {
      glide(dl.delayTime, seconds, t, 0.4);
      glide(dr.delayTime, seconds, t, 0.4);
    },
  };
}
export { DEFAULTS as DEFAULT_VOLUMES };
