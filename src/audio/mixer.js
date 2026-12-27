// Static signal graph.
//
//  music ─┬─ stage / hall / ping-pong ─┐
//         └────────────────────────────┴─ era band ─ 3-band glue ─ vol ─ speech duck ─ hit duck ─┐
//  disc (recorded pieces, records.js) ─ straight to the music vol
//  sfx ──── room / plate ──────────────── comp ─ vol ────────────────────────────────────────────┤
//  ambience ───────────────────────────── vol ─ speech duck ─────────────────────────────────────┤
//  voice (radio beds, chimes) ─────────── vol ───────────────────────────────────────────────────┤
//                                                                                              master
//   destination ← analyser ← ceiling ← limiter ← output mode (cinema, headphones, night, small) ─┘

import { ceilingCurve, db, glide, impulseResponse, soon, tanhCurve } from './util.js';

/** Sliders: half way still feels like half as loud. */
export const taper = (v) => (v <= 0 ? 0 : v ** 0.75);

export const DEFAULT_VOLUMES = { master: 0.8, music: 0.6, sfx: 0.8, voice: 1, ambience: 1 };
export const OUTPUT_MODES = ['cinema', 'headphones', 'night', 'small'];
/** Trim that puts the score at -16 LUFS integrated with both sliders fully up. Measured, see docs. */
const MUSIC_REF = db(5);

export function createMixer(ctx, rnd, { light = false } = {}) {
  const gain = (v, dest) => {
    const g = ctx.createGain();
    g.gain.value = v;
    if (dest) g.connect(dest);
    return g;
  };
  const filter = (type, f, dest, q = 0.707, g = 0) => {
    const n = ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = type === 'highpass' || type === 'lowpass' ? 20 * Math.log10(q) : q; // these two take dB
    n.gain.value = g;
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
    c.connect(gain(db(0.6 * Math.min(0, full)), dest));
    return c;
  };
  const chain = (...nodes) => { for (let i = 1; i < nodes.length; i++) nodes[i - 1].connect(nodes[i]); return nodes[0]; };

  // --- output ---
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  analyser.connect(ctx.destination);
  const ceiling = ctx.createWaveShaper();
  ceiling.curve = ceilingCurve(0.72, 0.87); // -1.2 dBFS sample ceiling leaves room for inter-sample peaks
  ceiling.connect(analyser);
  const limiter = comp(-5, 20, 0, 0.002, 0.16, ceiling);
  // Output mode stage
  const nightComp = comp(-36, 3.2, 12, 0.012, 0.35, gain(db(7), limiter));
  const straight = gain(1, limiter);
  const night = gain(0, nightComp);
  const modeOut = gain(1);
  modeOut.connect(straight);
  let nightOn = false; // patched in on first use: a compressor costs the same when nobody hears it
  const presence = filter('peaking', 2600, modeOut, 0.7, 0);
  const shelf = filter('lowshelf', 110, presence, 1, 0);
  // Light: phone loudspeakers cannot play the bottom octave; asked to, they rattle.
  const floor = light ? 60 : 18;
  const cut = filter('highpass', floor, shelf);
  const modeIn = gain(1, cut);
  // Headphone crossfeed: each ear hears a little of the other side, late and dull, as in a room.
  let cross = null;
  const crossfeed = (on) => {
    if (on === !!cross) return;
    if (!on) { for (const n of cross) n.disconnect(); cross = null; return; }
    const split = ctx.createChannelSplitter(2);
    const merge = ctx.createChannelMerger(2);
    modeIn.connect(split);
    const side = (from, to) => {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 750;
      const d = ctx.createDelay(0.01);
      d.delayTime.value = 0.00031;
      const g = ctx.createGain();
      g.gain.value = 0.3;
      split.connect(lp, from); lp.connect(d); d.connect(g); g.connect(merge, 0, to);
      return [lp, d, g];
    };
    cross = [split, merge, ...side(0, 1), ...side(1, 0)];
    merge.connect(cut);
  };
  // Small speakers: replace bass they cannot play with its harmonics, which imply it.
  let exciter = null;
  const excite = (on) => {
    if (on === !!exciter) return;
    if (!on) { for (const n of exciter) n.disconnect(); exciter = null; return; }
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 120;
    const sh = ctx.createWaveShaper(); sh.curve = tanhCurve(5);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 230; bp.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = 0.3;
    modeIn.connect(lp); lp.connect(sh); sh.connect(bp); bp.connect(g); g.connect(presence);
    exciter = [lp, sh, bp, g];
  };
  // Light keeps more room under the limiter, so that it only ever catches accidents.
  const master = gain(0, light ? gain(db(-3), modeIn) : modeIn);

  // --- music ---
  const hitDuck = gain(1, master);
  const speechDuck = gain(1, hitDuck);
  const musicVol = gain(0, speechDuck);
  const ref = gain(MUSIC_REF, musicVol);
  const disc = gain(1, musicVol);      // recorded pieces (records.js) are mastered already: no glue, no reference trim
  let glueIn;
  if (light) glueIn = comp(-20, 2, 10, 0.03, 0.3, ref);
  else {
    // Linkwitz-Riley crossovers at 170 Hz and 3 kHz; the low band gets the all-pass
    // the other two bands pick up, so the three sum flat.
    glueIn = gain(1);
    const low = comp(-24, 2.2, 8, 0.03, 0.25, ref);
    const mid = comp(-22, 1.6, 12, 0.025, 0.28, ref);
    const high = comp(-30, 1.7, 10, 0.008, 0.16, gain(db(1), ref));
    chain(glueIn, filter('lowpass', 170), filter('lowpass', 170), filter('allpass', 3000), low);
    const rest = filter('highpass', 170);
    chain(glueIn, rest);
    const rest2 = filter('highpass', 170);
    rest.connect(rest2);
    chain(rest2, filter('lowpass', 3000), filter('lowpass', 3000), mid);
    chain(rest2, filter('highpass', 3000), filter('highpass', 3000), high);
  }
  // Era band: a dry path and a "playback medium" path, cross-faded.
  const dry = gain(1, glueIn);
  const band = { wet: gain(0, glueIn), drive: gain(1) };
  const valve = ctx.createWaveShaper();
  valve.curve = tanhCurve(2.2);
  band.lp = filter('lowpass', 20000, band.wet);
  band.hp = filter('highpass', 20, band.lp);
  valve.connect(band.hp);
  band.drive.connect(valve);
  const music = filter('highpass', 27);
  music.connect(dry);
  const tone = filter('highshelf', 5200, null, 1, 3); // the 32 kHz recordings welcome a little air
  tone.connect(music);
  let bandOn = false;
  let crackle = 0;
  let playing = false;
  let record = null;
  const surface = () => {
    const level = playing ? crackle : 0;
    if (level && !record) {
      const secs = 17; // long, and full of irregular ticks, so the groove is not recognisable
      const buf = ctx.createBuffer(1, secs * ctx.sampleRate, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (rnd() * 2 - 1) * 0.006;
      for (let n = 0; n < secs * 14; n++) {
        const at = Math.floor(rnd() * (d.length - 200));
        const a = 0.25 * rnd() ** 4 + 0.015;
        for (let i = 0; i < 90; i++) d[at + i] += a * (rnd() * 2 - 1) * Math.exp(-i / 14);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      record = gain(0, filter('bandpass', 2400, ref, 0.4));
      src.connect(record);
      src.start();
    }
    if (record) glide(record.gain, level * 0.5, soon(ctx), 0.4);
  };

  const convolver = (ir, wet, dest) => {
    const c = ctx.createConvolver();
    c.buffer = impulseResponse(ctx, rnd, ir);
    c.connect(gain(wet, dest));
    return c;
  };
  // Scoring stage: early reflections and wood, which is what makes separate recordings share a room.
  // Light: half a second. Long convolutions are the first thing a phone's audio thread cannot finish in time.
  const stage = filter('highpass', 110, convolver({ seconds: light ? 0.5 : 0.8, t60: light ? 0.7 : 0.75, predelay: 0.007, bloom: 0.012, bright: 0.5, dark: 0.1, early: 16 }, light ? 0.8 : 0.62, music));
  // Large hall, low end kept out so basses and drums stay defined.
  const hall = light ? stage : filter('highpass', 180, convolver({ seconds: 2.7, t60: 2.7, predelay: 0.03, bloom: 0.07, bright: 0.5, dark: 0.045, early: 10 }, 0.85, music));

  // Ping-pong: the send enters left, crosses to right, returns through a low-pass.
  let delay = null;
  let dl = null;
  let dr = null;
  if (!light) {
    delay = filter('highpass', 250);
    dl = ctx.createDelay(2);
    dr = ctx.createDelay(2);
    dl.delayTime.value = dr.delayTime.value = 0.45;
    const merge = ctx.createChannelMerger(2);
    const damp = filter('lowpass', 3200);
    const mono = gain(1, dl);
    mono.channelCount = 1;
    mono.channelCountMode = 'explicit';
    chain(delay, mono);
    dl.connect(dr);
    dr.connect(damp);
    damp.connect(gain(0.36, dl));
    dl.connect(merge, 0, 0);
    dr.connect(merge, 0, 1);
    merge.connect(gain(0.7, music));
  }

  // --- sfx ---
  const sfxVol = gain(0, master);
  const sfx = comp(-12, 3, 6, 0.004, 0.14, sfxVol);
  const room = convolver({ seconds: 0.55, t60: 0.42, predelay: 0.004, bloom: 0.004, bright: 0.6, dark: 0.12, early: 12 }, 1, sfx);
  const plate = light ? gain(1.2, room) : filter('highpass', 100, convolver({ seconds: 2.6, t60: 2.3, predelay: 0.015, bloom: 0.02, bright: 0.7, dark: 0.07, early: 6 }, 1, sfx));

  // --- ambience and voice ---
  const ambDuck = gain(1, master);
  const ambVol = gain(0, ambDuck);
  const ambience = gain(1, ambVol);
  const ambroom = light ? gain(0.25, ambience) : filter('highpass', 90, convolver({ seconds: 1.6, t60: 1.5, predelay: 0.018, bloom: 0.03, bright: 0.45, dark: 0.06, early: 12 }, 0.8, ambience));
  const voiceVol = gain(0, master);
  const voice = gain(1, voiceVol);

  const vols = { ...DEFAULT_VOLUMES };
  let muted = false;
  const apply = () => {
    const t = soon(ctx);
    glide(master.gain, muted ? 0 : taper(vols.master), t);
    glide(musicVol.gain, taper(vols.music), t);
    glide(sfxVol.gain, taper(vols.sfx), t);
    glide(ambVol.gain, taper(vols.sfx) * taper(vols.ambience), t);
    glide(voiceVol.gain, taper(vols.voice), t);
  };
  apply();

  let hitUntil = 0;
  return {
    disconnect() { analyser.disconnect(); },
    inputs: { music: tone, stage, hall, delay, sfx, room, plate, ambience, ambroom, voice, disc },
    analyser, master,
    setVolumes(v) { Object.assign(vols, v); apply(); },
    setMuted(m) { muted = m; apply(); },
    setMode(mode) {
      const t = soon(ctx);
      const set = (p, v) => glide(p, v, t, 0.15);
      set(cut.frequency, mode === 'small' ? 130 : mode === 'night' ? Math.max(45, floor) : floor);
      set(shelf.gain, mode === 'night' ? -7 : 0);
      set(presence.gain, mode === 'small' ? 2.5 : mode === 'night' ? 1 : 0);
      if (mode === 'night' && !nightOn) { modeOut.connect(night); nightOn = true; }
      set(straight.gain, mode === 'night' ? 0 : 1);
      set(night.gain, mode === 'night' ? 1 : 0);
      crossfeed(mode === 'headphones');
      excite(mode === 'small');
    },
    /** null = full range; { lo, hi, drive } = play the score through a period medium. */
    setBand(b) {
      const t = soon(ctx);
      if (b && !bandOn) { music.connect(band.drive); bandOn = true; }
      if (b) {
        glide(band.hp.frequency, b.lo, t, 0.2);
        glide(band.lp.frequency, b.hi, t, 0.2);
        glide(band.drive.gain, 0.5 + b.drive * 1.6, t, 0.2);
        glide(band.wet.gain, 0.95 / (1 + b.drive * 1.8), t, 0.3);
      } else glide(band.wet.gain, 0, t, 0.3);
      glide(dry.gain, b ? 0 : 1, t, 0.3);
      crackle = b?.crackle ?? 0;
      surface();
    },
    /** Record surface noise runs only while the score is on. */
    setSurface(on) { playing = on; surface(); },
    /** Dialogue ducking: quick down, slow return, as a dubbing mixer would ride it. */
    duckForSpeech(on) {
      const t = soon(ctx);
      glide(speechDuck.gain, on ? db(-9) : 1, t, on ? 0.12 : 0.6);
      glide(ambDuck.gain, on ? db(-6) : 1, t, on ? 0.12 : 0.6);
    },
    /** Momentary dip so large hits read clearly over the score. */
    duckForHit(depthDb, seconds) {
      const t = soon(ctx);
      hitUntil = Math.max(hitUntil, t + seconds);
      hitDuck.gain.cancelScheduledValues(t);
      hitDuck.gain.setTargetAtTime(db(-depthDb), t, 0.025);
      hitDuck.gain.setTargetAtTime(1, hitUntil, 0.35);
    },
    setDelayTime(seconds, t) {
      if (!dl) return;
      glide(dl.delayTime, seconds, t, 0.4);
      glide(dr.delayTime, seconds, t, 0.4);
    },
  };
}
