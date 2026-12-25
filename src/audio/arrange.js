// The orchestrator. Turns a theme and a form into a full score: notes for every
// desk, phrase by phrase, with dynamics that lean towards the theme's climax.
// Pure and deterministic for a given seed.

import { counterpoint, parseHarmony, parseMelody, pitchClass, voiceParts } from './harmony.js';
import { THEMES } from './themes.js';

export const FORMS = ['solo', 'chamber', 'full', 'broken', 'triumphant', 'elegiac', 'air'];
export const DRIVES = ['none', 'pulse', 'pursuit', 'siege'];

/** Accent groups in sixteenths. The uneven ones give pursuit its lean. */
const GROUPS = { even: { 3: [4, 4, 4], 4: [4, 4, 4, 4], 5: [4, 4, 4, 4, 4] }, lean: { 3: [3, 3, 3, 3], 4: [3, 3, 3, 3, 2, 2], 5: [3, 3, 4, 3, 3, 4] } };

const cache = new Map();
/** Melody, harmony, voicing and countermelody of a theme, computed once. */
export function material(id, altered = false) {
  const tag = `${id}:${altered}`;
  if (cache.has(tag)) return cache.get(tag);
  const base = THEMES[id];
  const src = altered && base.alt ? { ...base, ...base.alt } : base;
  const { notes, bars } = parseMelody(src.mel);
  const chords = parseHarmony(src.harm, base.meter);
  const beats = bars.length * base.meter;
  const voices = voiceParts(chords, notes);
  const counter = counterpoint(chords, notes, beats, { tonic: pitchClass(base.tonic), mode: src.mode });
  const out = { ...src, id, bars: bars.length, beats, melody: notes, chords, voices, counter };
  cache.set(tag, out);
  return out;
}

/**
 * opts: key (semitones), drive, rnd, twice (state an eight-bar tune twice)
 * → { bars, beats, meter, bpm, notes: [{ t, d, m, v, i, lo?, hi? }], chords, climax, open }
 * lo / hi: the live intensity range in which a note is played at all.
 */
export function arrange(id, form = 'chamber', { key = 0, drive = 'none', rnd = Math.random, twice } = {}) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme ${id}`);
  const altered = !!theme.alt && ((form === 'triumphant' && theme.mode !== 'major') || (form === 'elegiac' && theme.mode === 'major'));
  const M = material(id, altered);
  const rep = twice ?? (M.bars <= 8 && (form === 'full' || form === 'triumphant' || drive !== 'none')) ? 2 : 1;
  const meter = theme.meter;
  const bars = M.bars * rep;
  const beats = M.beats * rep;
  const climax = ((theme.climax - 1) + M.bars * (rep - 1)) * meter;
  const spread = (list) => Array.from({ length: rep }, (_, r) => list.map((n) => ({ ...n, t: n.t + r * M.beats }))).flat();
  const melody = spread(M.melody);
  const voices = spread(M.voices);
  const chords = spread(M.chords);
  const counter = spread(M.counter);
  const phrases = Math.max(1, Math.round(bars / 4));
  const phraseOf = (t) => Math.min(phrases - 1, Math.floor(t / (4 * meter)));
  const notes = [];

  // Each phrase breathes; the whole statement leans towards the climax bar.
  const curve = (t) => {
    const inPhrase = (t % (4 * meter)) / (4 * meter);
    const breath = 0.86 + 0.14 * Math.sin(Math.PI * Math.min(1, inPhrase * 1.25));
    const arc = t <= climax ? 0.72 + 0.28 * (t / Math.max(1, climax)) ** 1.4 : 1 - 0.3 * ((t - climax) / Math.max(1, beats - climax)) ** 0.9;
    return breath * arc;
  };
  const add = (i, t, d, m, v, o) => { if (t >= 0 && t < beats) notes.push({ i, t, d, m: m === null ? null : m + key, v: Math.min(1, v * curve(t)), ...o }); };
  const inPhrases = (n, ph) => !ph || ph.includes(phraseOf(n.t));

  const line = (i, src, v, { oct = 0, ph, legato = 0.12, ...o } = {}) => {
    for (const n of src) if (inPhrases(n, ph)) add(i, n.t, n.d + legato, n.m + oct * 12, v, o);
  };
  /** Sustained desk. Common tones are tied, up to two bars, so inner parts sing instead of pulsing. */
  const desk = (i, voice, v, { oct = 0, ph, max = meter * 2, ...o } = {}) => {
    let cur = null;
    const flush = () => { if (cur) add(i, cur.t, cur.d + 0.15, cur.m + oct * 12, v, o); };
    for (const c of voices) {
      if (!inPhrases(c, ph)) { flush(); cur = null; continue; }
      if (cur && cur.m === c[voice] && Math.abs(cur.t + cur.d - c.t) < 1e-6 && cur.d + c.d <= max) cur.d += c.d;
      else { flush(); cur = { t: c.t, d: c.d, m: c[voice] }; }
    }
    flush();
  };
  const strings = (v, o = {}) => { desk('vn2', 's2', v, o); desk('va', 'alto', v, o); desk('vc', 'tenor', v * 0.95, o); };
  const low = (v, o = {}) => { desk('cb', 'bass', v, { oct: -1, ...o }); if (o.vc !== false) desk('vc', 'bass', v * 0.85, o); };
  /** Broken chords. shape indexes the stacked chord; per = notes per beat. */
  const figure = (i, shape, per, v, { base = 'bass', oct = 0, ph, ring = 1.6, skip = 0, ...o } = {}) => {
    for (let k = 0; k < beats * per; k++) {
      const t = k / per;
      const c = voices.findLast((x) => x.t <= t + 1e-6);
      if (!inPhrases({ t }, ph) || (skip && t % meter !== 0 && rnd() < skip)) continue;
      const stack = base === 'bass' ? [c.bass, c.tenor, c.alto, c.s2, c.tenor + 12, c.alto + 12] : [c.tenor, c.alto, c.s2, c.tenor + 12, c.alto + 12, c.s2 + 12];
      const at = shape[k % shape.length];
      if (at !== null) add(i, t, ring, stack[at % stack.length] + oct * 12, v * (k % per === 0 ? 1 : 0.78) * (0.92 + rnd() * 0.12), o);
    }
  };
  const downbeat = (bar) => bar * meter;
  const swellInto = (t, v, o) => add('swell', t - 4, 4, null, v, o);

  const solo = theme.solo;
  const flowing = meter === 3 ? [0, 2, 3, 4, 3, 2] : meter === 5 ? [0, 2, 3, 2, 3, 0, 2, 3, 4, 3] : [0, 2, 3, 4, 3, 2, 3, 2];

  if (form === 'solo') {
    if (solo === 'piano') {
      line('piano', melody, 0.62);
      figure('piano', flowing, 2, 0.3, { skip: 0.25, ring: 2.2 });
      desk('vn2', 's2', 0.2, { ph: [2, 3], lo: 0.1 });
      desk('cb', 'bass', 0.25, { oct: -1, ph: [2, 3] });
    } else {
      line(solo, melody, 0.6);
      desk('cb', 'bass', 0.26, { max: meter * 4 });
      desk('vn2', 's2', 0.16, { ph: phrases > 2 ? [1, 2, 3] : [1] });
      figure('harp', [0, null, 3, null], 1, 0.3, { skip: 0.35, ring: 3 });
    }
  } else if (form === 'chamber') {
    const second = solo === 'violin' ? 'cello' : 'violin';
    const half = Math.ceil(phrases / 2);
    const first = Array.from({ length: half }, (_, k) => k);
    const rest = Array.from({ length: phrases - half }, (_, k) => k + half);
    line(solo, melody, 0.6, { ph: first });
    line(second, melody, 0.6, { ph: rest, oct: second === 'cello' ? -1 : 0 });
    if (solo === 'piano') figure('piano', flowing, 2, 0.26, { ph: first, skip: 0.2 });
    strings(0.3);
    low(0.32, { vc: false });
    line('cello', counter, 0.42, { ph: second === 'cello' ? first : rest, lo: 0.1 });
    line(solo === 'clarinet' || solo === 'flute' ? 'oboe' : 'clarinet', counter, 0.3, { ph: second === 'cello' ? rest : first, oct: 1, lo: 0.3 });
    figure('harp', flowing, meter === 3 ? 1 : 2, 0.26, { ph: rest, skip: 0.15 });
    add('swell', climax - 4, 4, null, 0.22, { lo: 0.3 });
  } else if (form === 'full' || form === 'triumphant') {
    const big = form === 'triumphant';
    const n = phrases;
    const head = n > 2 ? [0] : [];
    const mid = n > 2 ? Array.from({ length: n - 2 }, (_, k) => k + 1) : [0];
    const top = [n - 1];
    // Opening phrase: violas and horn, close and warm. Middle: violins take it. Climax: everyone.
    line('horn', melody, big ? 0.72 : 0.55, { ph: head });
    line('vn1', melody, 0.5, { ph: head, oct: melody[0].m < 64 ? 0 : -1 });
    const lift = Math.max(...melody.map((x) => x.m)) > 80 ? 0 : 1;
    line('vn1', melody, 0.72, { ph: mid });
    line('flute', melody, 0.42, { ph: mid, oct: lift, lo: 0.25 });
    line('vn1', melody, 0.95, { ph: top, oct: lift });
    line('vn2', melody, 0.85, { ph: top });
    line('horn', melody, 0.85, { ph: top, oct: melody.some((x) => x.m > 76) ? -1 : 0 });
    line('trumpet', melody, big ? 0.85 : 0.55, { ph: top, lo: big ? 0.2 : 0.45, oct: melody.some((x) => x.m > 82) ? -1 : 0 });
    desk('vn2', 's2', 0.5, { ph: [...head, ...mid] });
    desk('va', 'alto', 0.6);
    line('vc', counter, 0.66, { ph: [...head, ...mid] });
    line('horn', counter, 0.52, { ph: mid, lo: 0.3 });
    desk('vc', 'tenor', 0.8, { ph: top });
    desk('cb', 'bass', 0.65, { oct: -1 });
    desk('trombone', 'tenor', big ? 0.72 : 0.6, { ph: top });
    desk('trombone', 'bass', big ? 0.7 : 0.58, { ph: top });
    desk('tuba', 'bass', 0.6, { oct: -1, ph: top });
    for (const v of ['tenor', 'alto', 's2']) desk('choir', v, big ? 0.6 : 0.4, { ph: big ? [...mid, ...top] : top, lo: 0.3 });
    figure('harp', [0, 1, 2, 3, 4, 5, 4, 3], 2, 0.45, { ph: [...mid, ...top], ring: 2 });
    if (big) figure('spic', [0, 1, 2, 3, 2, 1, 2, 1], 4, 0.42, { base: 'upper', ph: top, ring: 0.3, lo: 0.25 });
    const land = (n - 1) * 4 * meter;
    const b = voices.find((c) => c.t >= land - 1e-6)?.bass ?? voices[0].bass;
    add('roll', land - meter, meter + 0.1, b, 0.55);
    add('timp', land, 2, b, 0.85);
    swellInto(land, 0.65);
    swellInto(climax, 0.8);
    add('cymbal', climax, 4, null, big ? 0.5 : 0.34);
    add('bass', climax, 3, null, 0.7);
    if (big) for (const c of voices) if (c.t >= land) add('timp', c.t, 1, c.bass, 0.7);
    if (big) for (let k = 0; k < 4; k++) add('glock', climax + k * 0.5, 2, voices.findLast((c) => c.t <= climax).s2 + 24 - (k % 2) * 5, 0.3);
    add('timp', beats - meter, 2, voices.at(-1).bass, big ? 0.9 : 0.5);
  } else if (form === 'broken') {
    // Fragments, gaps, a last note that does not arrive.
    const tail = parseMelody(`${theme.tail}:4`).notes[0].m;
    const keep = melody.filter((x) => { const b = Math.floor(x.t / meter) % 4; return x.t < beats - meter && (b === 0 || (b === 1 && x.t % meter < 2)); });
    line(solo === 'cello' ? 'bassoon' : solo, keep, 0.48);
    desk('trem', 's2', 0.3, { oct: 0, ph: [0, 2, 3] });
    desk('trem', 'alto', 0.26, { ph: [0, 2, 3] });
    desk('cb', 'bass', 0.36, { oct: -1, max: meter * 4 });
    for (let b = 2; b < bars; b += 4) add('vibes', downbeat(b), 5, voices.findLast((c) => c.t <= downbeat(b)).alto + 12, 0.32);
    add('glass', downbeat(1), 8, tail + 12, 0.24);
    add('violin', beats - meter, meter + 3, tail < 62 ? tail + 12 : tail, 0.34);
    add('gongsoft', downbeat(Math.max(1, bars - 4)), 6, null, 0.24, { lo: 0.2 });
  } else if (form === 'elegiac') {
    const v2 = theme.id === 'loss' ? 1 : 0;
    const late = Array.from({ length: phrases - 1 }, (_, k) => k + 1);
    const lift = Math.max(...melody.map((x) => x.m)) < 74 ? 1 : 0;
    line('violin', melody, 0.62, { ph: phrases > 1 ? [0] : undefined, oct: lift });
    line('vn1', melody, 0.62, { ph: late, oct: lift });
    line('cello', melody, 0.5, { ph: late, oct: lift - 1 });
    strings(0.34 + v2 * 0.04);
    low(0.36, { max: meter * 2 });
    line('oboe', counter, 0.3, { oct: 1, ph: late, lo: 0.25 });
    for (const v of ['alto', 's2']) desk('choir', v, 0.34, { ph: late, lo: 0.2 });
    figure('harp', [0, null, null, null], 1, 0.3, { ring: 4 });
    add('bell', 0, 4, voices[0].bass + 24, 0.2, { lo: 0.15 });
    add('roll', beats - meter * 2, meter * 1.6, voices.at(-1).bass, 0.18);
  } else { // air: harmony alone, each chord a slow swell with space around it
    const hush = { sw: 1 };
    for (const c of voices) {
      if (c.t % (meter * 2) !== 0) continue;
      const d = meter * 2 - 0.5;
      add('vn2', c.t, d, c.s2, 0.34, hush);
      add('va', c.t + 0.5, d - 1, c.alto, 0.32, hush);
      add('vc', c.t, d, c.tenor, 0.32, hush);
      add('cb', c.t, d, c.bass - 12, 0.34, hush);
      add('horn', c.t + 1, d - 2, c.tenor, 0.2, { ...hush, lo: 0.25 });
      add('vn1', c.t + meter, meter, c.s2 + 12, 0.16, { ...hush, lo: 0.1 });
      const spark = rnd() < 0.5 ? 'celesta' : solo === 'bamboo' ? 'pluck' : 'harp';
      add(spark, c.t + meter * (0.5 + Math.floor(rnd() * 3) * 0.5), 4, (rnd() < 0.5 ? c.alto : c.s2) + 12, 0.3);
      if (rnd() < 0.55) add('piano', c.t + meter + (rnd() < 0.5 ? 0 : 1), 4, c.s2 + (rnd() < 0.4 ? 12 : 0), 0.34);
    }
    const head = melody.filter((x) => x.t < meter * 2);
    for (const x of head) add(solo, x.t + beats - meter * 2, x.d, x.m, 0.42); // the next idea, half remembered
  }

  if (drive !== 'none' && drive) propel();

  function propel() {
    const level = DRIVES.indexOf(drive);
    const lean = level >= 2;
    const groups = GROUPS[lean ? 'lean' : 'even'][meter];
    const len = meter * 4;
    const accent = new Array(len).fill(0);
    let at = 0;
    groups.forEach((g, k) => { accent[at] = k === 0 ? 1 : 0.8; at += g; });
    // Ostinato shape: chord tones with a neighbour, redrawn each phrase so nothing loops.
    const shapes = Array.from({ length: phrases }, () => Array.from({ length: len }, (_, k) => (accent[k] ? 0 : [1, 2, 1, 3, 2][Math.floor(rnd() * 5)])));
    for (let k = 0; k < beats * 4; k++) {
      const t = k / 4;
      const s = k % len;
      const bar = Math.floor(k / len);
      const ph = phraseOf(t);
      const c = voices.findLast((x) => x.t <= t + 1e-6);
      const a = accent[s];
      const last = bar % 4 === 3;
      const stack = [c.tenor, c.alto, c.s2, c.tenor + 12];
      // First phrase stays bare: the machine starts before the orchestra does.
      const enter = ph === 0 ? 0.35 : 0;
      if (level === 1 ? k % 2 === 0 : true) {
        add('spic', t, 0.3, stack[shapes[ph][s]] + (ph % 4 === 3 ? 12 : 0), (a ? 0.72 : 0.4) * (level === 1 ? 0.75 : 1), { lo: level === 1 ? 0.35 : enter });
      }
      if (a || (level === 3 && k % 2 === 0)) add('spiclow', t, 0.4, c.bass, a ? 0.8 : 0.5, { lo: 0.15 });
      if (k % 2 === 0) add('pulse', t, 0.3, c.bass - 12, a ? 0.75 : 0.45, { hi: level === 3 ? 0.9 : undefined });
      if (k % 4 === 0) add('tick', t, 0.1, null, s === 0 ? 0.6 : 0.4);
      if (level >= 2 && k % 2 === 1) add('arp', t, 0.3, stack[(k * 3) % 4] + 12, 0.35, { lo: 0.3 });
      if (level >= 2) {
        if (s === 0) add('bass', t, 2, null, 0.62);
        if (a && s !== 0) add('frame', t, 1, null, 0.42 + rnd() * 0.12, { lo: 0.2 });
        if (!a && k % 2 === 0) add('frame', t, 0.5, null, 0.2 + rnd() * 0.08, { lo: 0.45 });
        if (last && s >= len - 4) add('giant', t, 1, null, 0.35 + (s - len + 4) * 0.12, { lo: 0.4 });
      }
      if (level === 3) {
        if (a) add('giant', t, 1, null, s === 0 ? 0.85 : 0.6, { lo: 0.25 });
        if (s === 0 && bar % 2 === 0) add('timp', t, 1, c.bass, 0.7, { lo: 0.35 });
        if (s === 0 && bar % 4 === 0) for (const m of [c.bass, c.tenor, c.alto]) add('trombone', t, 1.4, m, 0.85, { lo: 0.45 });
        if (s === 0 && bar % 8 === 7) add('anvil', t, 1, null, 0.4, { lo: 0.6 });
      }
    }
    const tremPh = level === 1 ? [phrases - 1] : undefined;
    desk('trem', 's2', 0.36, { ph: tremPh, oct: 0, lo: 0.45 });
    desk('trem', 'alto', 0.32, { ph: tremPh, lo: 0.55 });
    desk('cb', 'bass', 0.42, { oct: -1 });
    if (level >= 2) { add('riser', beats - meter * 2, meter * 2, voices.at(-1).bass + 12, 0.45, { lo: 0.4 }); swellInto(beats, 0.6, { lo: 0.3 }); }
  }

  if (theme.canon && (form === 'full' || drive === 'siege' || drive === 'pursuit')) {
    // The cell infects the orchestra: each copy enters a bar later, higher and quieter.
    line('trombone', melody, 0.6, { lo: 0.2 });
    const copy = (delay, up, part, v, lo) => { for (const n of melody) add(part, n.t + delay, n.d, n.m + up, v, { lo }); };
    copy(meter, 12, 'horn', 0.5, 0.35);
    copy(meter * 2, 24, 'vn1', 0.45, 0.55);
  } else if (drive !== 'none') {
    const top = rnd() < 0.5;
    line(drive === 'siege' ? 'horn' : 'cello', melody, drive === 'siege' ? 0.85 : 0.68, { oct: melody.some((x) => x.m > 72) ? -1 : 0, lo: 0.1 });
    if (drive === 'siege') line('trombone', melody, 0.7, { oct: -1, lo: 0.4 });
    if (top) line('vn1', melody, 0.6, { lo: 0.6, oct: melody.some((x) => x.m > 78) ? 0 : 1 });
  }

  notes.sort((a, b) => a.t - b.t);
  return { id, form, drive, key, bars, beats, meter, bpm: theme.bpm, notes, voices, chords, climax, open: !!theme.open, tonic: pitchClass(theme.tonic), mode: M.mode };
}
