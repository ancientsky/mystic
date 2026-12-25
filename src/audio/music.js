// Adaptive score: a look-ahead sequencer over the orchestra. Sections of eight
// bars are planned one at a time (progression, key, patterns, form), so the
// piece keeps developing; mood and intensity steer it continuously.

import { clamp, lerp } from './util.js';
import {
  ACCENTS, DRUMS, MOODS, MOTIF, OSTINATI, PROGRESSIONS, THEME,
  chordPcs, degree, layerLevel, recolor, voiceChord,
} from './theory.js';

const TONIC = 2; // D
const RANK = { defeat: 0, menu: 0, calm: 1, briefing: 1, hope: 1, victory: 1, tension: 2, crisis: 3 };

export function createMusic(ctx, orch, mixer, rnd) {
  let mood = null;          // sounding mood
  let pending = null;       // requested mood, applied on a musical boundary
  let target = 0.3;
  let x = 0.3;              // smoothed intensity
  let bpm = 70;
  let delayBpm = 0;
  let nextT = 0;
  let step = 0;             // sixteenth within the bar
  let bar = 0;              // bar within the section
  let totalBars = 0;
  let sections = 0;
  let sinceTheme = 0;
  let key = 0;
  let section = null;
  let chord = null;
  let tones = [];           // current voicing
  let held = [];            // sustained voices that a mood change must release
  let melody = [];          // queued theme notes: { at (absolute step), m, dur }
  let absStep = 0;
  let walk = 74;            // melodic random-walk position
  const wavePhase = rnd() * 6.28;

  const stepDur = () => 60 / bpm / 4;
  const spec = () => MOODS[mood];
  const root = () => (TONIC + key + chord.root) % 12;
  const bassNote = () => 26 + ((root() - 2 + 12) % 12);   // D1..C#2
  // Minutes-long swell so a constant game state still breathes.
  const live = () => clamp(x + 0.09 * Math.sin((totalBars * 6.28) / 44 + wavePhase) * (x > 0.04 ? 1 : 0));
  const dens = () => lerp(spec().dens[0], spec().dens[1], live());

  function hold(v) {
    if (!v) return;
    held = held.filter((h) => !h.freed);
    held.push(v);
  }
  function releaseHeld(t, tc) {
    for (const v of held) v.release(t, tc);
    held = [];
  }

  function planSection() {
    const m = spec();
    const pool = PROGRESSIONS[mood];
    const theme = sinceTheme >= m.themeEvery - 1;
    sinceTheme = theme ? 0 : sinceTheme + 1;
    // The theme always returns home; other sections may wander to a related key.
    if (theme) key = 0;
    else if (rnd.chance(0.4)) key = rnd.pick(m.keys);
    let prog = theme ? THEME[m.mode] : rnd.pick(pool);
    if (!theme && section?.source === prog) prog = pool[(pool.indexOf(prog) + 1) % pool.length];
    const starts = new Map();
    let at = 0;
    for (const c of prog) {
      starts.set(at, theme ? c : recolor(c, rnd, 0.25));
      at += c.bars;
    }
    section = {
      source: prog, starts, bars: at, theme,
      thin: !theme && sections > 0 && rnd.chance(0.22), // a breath: rhythm drops away
      ost: rnd.pick(OSTINATI),
      arp: rnd.pick(OSTINATI),
      accent: rnd.chance(mood === 'crisis' ? 0.6 : 0.3) ? ACCENTS.pursuit : ACCENTS.straight,
      low: rnd.pick(DRUMS.low), mid: rnd.pick(DRUMS.mid), hat: rnd.pick(DRUMS.hat),
      cut: 0.8 + rnd() * 0.45,
      ostUp: rnd.pick([0, 0, 12]),
      braam: rnd.chance(mood === 'crisis' ? 0.8 : 0.6),
      riser: rnd.chance(mood === 'crisis' ? 0.75 : 0.5),
    };
    sections++;
    melody = [];
    if (theme) {
      queueMotif(MOTIF.call, 0);
      queueMotif(MOTIF.answer, 16);
    } else if (rnd.chance(0.45)) {
      queueMotif(MOTIF.head, 0, true); // a glimpse of the theme
    }
  }

  function queueMotif(notes, beatOffset, glimpse = false) {
    for (const [deg, at, len] of notes) {
      // A glimpse is re-rooted on the chord so it never fights the harmony.
      const base = glimpse ? (section.starts.get(0).root + key) % 12 : key;
      const semi = glimpse ? (deg === 5 ? 7 : 0) : degree(spec().mode, deg);
      melody.push({ at: absStep + (beatOffset + at) * 4, m: 62 + base + semi - (base > 6 ? 12 : 0), beats: len, glimpse });
    }
  }

  function onBar(t) {
    if (!section || bar >= section.bars) { planSection(); bar = 0; }
    const sd = stepDur();
    const barDur = sd * 16;
    const next = section.starts.get(bar);
    const lv = live();
    if (next) {
      chord = next;
      const dur = barDur * next.bars;
      const slow = mood === 'crisis' || mood === 'tension' ? 0.5 : 1;
      tones = voiceChord(chord, (TONIC + key) % 12, tones, 50, 72);
      const cutoff = lerp(...spec().cut, lv) * section.cut;
      hold(orch.pad(tones, t, dur, cutoff, Math.min(2.4, dur * 0.4) * slow));
      hold(orch.sub(bassNote(), t, dur));
      if (orch.audible('choir')) {
        hold(orch.choir(tones.slice(-3).map((n) => (n < 57 ? n + 12 : n)), t, dur, Math.min(2.2, dur * 0.45) * slow));
      }
      if (orch.audible('cluster') && rnd.chance(0.35 + lv * 0.4)) hold(orch.cluster(68 + ((root() + 4) % 12), t, dur));
    }
    if (bar === 0 && section.braam && orch.audible('braam')) hold(orch.braam(bassNote(), t, 0.7 + lv * 0.3));
    else if (mood === 'crisis' && bar === 4 && lv > 0.6 && rnd.chance(0.5)) hold(orch.braam(bassNote(), t, 0.6 + lv * 0.25));
    const rb = lv > 0.5 && section.bars > 4 ? 2 : 1;
    if (section.riser && orch.audible('riser') && bar === section.bars - rb) hold(orch.riser(bassNote() + 24, t, barDur * rb));
    bar++;
    totalBars++;
  }

  function mix(t, tc) {
    const m = spec();
    const lv = live();
    for (const name of Object.keys(orch.stems)) {
      let v = layerLevel(m.layers[name], lv);
      if (section?.thin && (name === 'drums' || name === 'strings' || name === 'tick')) v *= 0.25;
      if (section?.theme && (name === 'arp' || name === 'bell')) v *= 0.7;
      orch.setLevel(name, v, t, tc);
    }
    orch.setTone('strings', lerp(1400, 6000, lv), t);
    orch.setTone('arp', lerp(1200, 4200, lv), t);
  }

  function applyMood(t) {
    const from = mood;
    mood = pending;
    pending = null;
    const tense = mood === 'crisis' || mood === 'tension';
    if (from) {
      releaseHeld(t, tense ? 0.35 : 0.7);
      if (mood === 'menu' || from === 'menu') key = 0;
    } else {
      bpm = lerp(...MOODS[mood].bpm, target);
      x = target;
    }
    step = 0; bar = 0; section = null; melody = []; tones = [];
    // Menu, victory and defeat open with the theme; the others earn it.
    sinceTheme = mood === 'menu' || mood === 'victory' ? 99 : 0;
    mix(t, from ? stepDur() * 10 : 0.8);
    stinger(from, t);
  }

  function stinger(from, t) {
    const beat = 60 / MOODS[mood].bpm[0];
    if (mood === 'victory') {
      bpm = MOODS.victory.bpm[0];
      key = 0;
      [50, 57, 62, 66, 69].forEach((m, i) => orch.lead(m, t + i * 0.09, beat * 3 - i * 0.09, 0.75, i === 0));
      [74, 78, 81, 86].forEach((m, i) => orch.bell(m, t + 0.35 + i * 0.12, 0.7, i * 0.3 - 0.45));
      orch.drum('low', t, 0.9);
      orch.drum('metal', t, 0.3, 0.2);
    } else if (mood === 'defeat') {
      bpm = MOODS.defeat.bpm[0];
      key = 0;
      hold(orch.braam(26, t, 0.8));
      [[62, 0], [60, 1], [58, 2], [57, 3.5], [50, 5]].forEach(([m, b]) => {
        orch.piano(m, t + b * beat, 0.5, -0.1);
        orch.piano(m - 12, t + b * beat + 0.015, 0.45, 0.1);
      });
    } else if (from && RANK[mood] > RANK[from]) {
      orch.drum('low', t, mood === 'crisis' ? 1 : 0.7);
      if (mood === 'crisis') hold(orch.braam(26, t, 0.95));
    }
  }

  function playMelody(t) {
    const m = spec();
    const lv = live();
    while (melody.length && melody[0].at < absStep) melody.shift();
    while (melody.length && melody[0].at === absStep) {
      const n = melody.shift();
      const dur = n.beats * stepDur() * 4;
      const vel = n.glimpse ? 0.42 : 0.62 + lv * 0.2;
      if (orch.audible('piano')) {
        const up = mood === 'defeat' ? -12 : 0;
        orch.piano(n.m + up, t, vel, -0.08);
        if (!n.glimpse) orch.piano(n.m + up + 12, t + 0.012, vel * 0.5, 0.12);
      }
      if (m.lead !== 'none' && orch.audible('lead') && !(n.glimpse && m.lead === 'brass')) {
        orch.lead(m.lead === 'low' ? n.m - 12 : n.m, t, dur, 0.55 + lv * 0.4, m.lead === 'low' || lv > 0.6);
      }
      if (mood === 'victory' || mood === 'menu') orch.bell(n.m + 24, t, 0.35, 0.3);
    }
  }

  // Free piano and bell figures: chord tones on a random walk, mostly on strong steps.
  function noodle(t, s) {
    if (section.theme && mood !== 'defeat') {
      if (s % 4 === 2 && orch.audible('piano') && rnd.chance(0.55)) {
        orch.piano(tones[(s >> 2) % tones.length], t, 0.24, -0.25);
      }
      return;
    }
    const w = s === 0 ? 1.6 : s % 8 === 0 ? 1.1 : s % 4 === 0 ? 0.8 : s % 2 === 0 ? 0.35 : 0;
    const d = 0.18 + dens() * 0.7;
    if (orch.audible('piano') && !melody.length && rnd.chance(w * d)) {
      const c = [];
      for (const pc of chordPcs(chord)) for (let o = 60; o <= 84; o += 12) c.push(o + ((pc + TONIC + key) % 12));
      walk = clamp(walk + rnd.range(-6, 6), 64, 86);
      c.sort((a, b) => Math.abs(a - walk) - Math.abs(b - walk));
      walk = c[0];
      orch.piano(walk, t + rnd() * 0.012, rnd.range(0.32, 0.6), rnd.range(-0.3, 0.3));
      if (s === 0) orch.piano(bassNote() + 24, t, 0.4, -0.2);
    }
    if (orch.audible('bell') && s % 2 === 0 && rnd.chance(w * 0.13)) {
      orch.bell(rnd.pick(tones) + 24, t, rnd.range(0.3, 0.7), rnd.range(-0.7, 0.7));
    }
  }

  function play(t) {
    const m = spec();
    const s = step;
    const lv = live();
    const sd = stepDur();
    const human = () => t + rnd() * 0.006;
    const acc = section.accent[s];
    const fill = bar >= section.bars && s >= 8; // `bar` already points at the next bar
    playMelody(t);
    noodle(t, s);

    if (orch.audible('pulse') && s % 2 === 0) {
      orch.pulse(bassNote() + (s === 14 && lv > 0.5 ? 12 : 0), t, 0.55 + 0.45 * acc, lerp(260, 900, lv));
    }
    const pick = (pat, i) => (pat[i] === null ? null : tones[pat[i] % tones.length] + (pat[i] >= tones.length ? 12 : 0));
    const sixteenths = m.ost === 16 && lv > 0.3;
    if (orch.audible('strings') && (sixteenths || s % 2 === 0)) {
      const n = pick(section.ost, sixteenths ? s : s / 2);
      if (n !== null) {
        orch.strings(n + section.ostUp, human(), 0.35 + 0.6 * acc);
        if (lv > 0.7 && s % 4 === 0) orch.strings(n - 12, human(), 0.6);
      }
    }
    if (orch.audible('arp') && (m.ost === 16 || s % 2 === 0) && rnd() < 0.45 + dens()) {
      const n = pick(section.arp, s);
      if (n !== null) orch.arp(n + 12, human(), 0.3 + 0.5 * acc, Math.sin(absStep * 0.39) * 0.6);
    }
    const gate = 1 - (0.12 + dens() * 0.88);
    if (orch.audible('drums') && !section.thin) {
      const low = section.low[s];
      const mid = section.mid[s];
      if (low > gate) orch.drum('low', human(), 0.4 + 0.55 * low);
      if (mid > gate) orch.drum('mid', human(), 0.25 + 0.5 * mid, s % 4 < 2 ? -0.35 : 0.3);
      if (fill && lv > 0.45 && rnd.chance(0.75)) orch.drum(s % 2 ? 'mid' : 'high', human(), 0.25 + (s - 8) * 0.06, 0.2);
      if (mood === 'crisis' && s === 8 && lv > 0.5 && totalBars % 2 === 0) orch.drum('metal', t, 0.22 * lv, 0.4);
    }
    if (orch.audible('tick')) {
      if (s % 4 === 0) orch.drum('tick', t, s === 0 ? 0.75 : 0.5, s % 8 ? 0.25 : -0.25); // the clock never stops
      if (section.hat[s] > gate + 0.08) orch.drum(rnd.chance(0.7) ? 'hat' : 'shaker', human(), 0.2 + 0.4 * section.hat[s], 0.35);
    }

    const want = lerp(...m.bpm, lv);
    bpm += (want - bpm) * 0.06;
    x += (target - x) * 0.07;
    if (s % 4 === 0) mix(t, sd * 4);
    // Delay follows a dotted eighth, but only once the tempo has really moved.
    if (s === 0 && Math.abs(want - delayBpm) > 3) {
      delayBpm = want;
      mixer.setDelayTime(45 / want, t);
    }
  }

  return {
    setState(next) {
      if (MOODS[next.mood]) pending = next.mood === mood ? null : next.mood;
      if (next.mood === null || next.mood === 'none') {
        const t = ctx.currentTime + 0.02;
        pending = null;
        if (mood) {
          releaseHeld(t, 0.6);
          for (const name of Object.keys(orch.stems)) orch.setLevel(name, 0, t, 0.6);
        }
        mood = null;
      }
      if (next.intensity !== undefined) target = next.intensity;
    },
    /** Schedule everything that starts before now + horizon. */
    tick(now, horizon) {
      if (!mood && !pending) return;
      // First start, or the main thread stalled: rejoin the clock, never burst.
      if (nextT < now) nextT = now + 0.04;
      while (nextT < now + horizon) {
        // Escalations and endings cut in on the next beat; the rest wait for the bar.
        const urgent = pending === 'crisis' || pending === 'victory' || pending === 'defeat';
        if (pending && (!mood || step === 0 || (urgent && step % 4 === 0))) applyMood(nextT);
        if (step === 0) onBar(nextT);
        play(nextT);
        nextT += stepDur();
        absStep++;
        step = (step + 1) % 16;
      }
    },
    info: () => ({ mood, pending, intensity: x, bpm, key, bar, sections, theme: !!section?.theme }),
  };
}
