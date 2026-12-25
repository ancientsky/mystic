// Music theory as code: note and chord parsing, four-part voice leading by
// dynamic programming, and a species-style countermelody writer.

const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11, Cb: 11 };
const QUALITY = {
  '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9],
  sus4: [0, 5, 7], sus2: [0, 2, 7], '7sus4': [0, 5, 7, 10], m9: [0, 3, 7, 10, 2], add9: [0, 4, 7, 2], madd9: [0, 3, 7, 2],
  '7b9': [0, 4, 7, 10, 1], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9], 5: [0, 7],
};
export const SCALE = { minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10] };
const mod = (n, m = 12) => ((n % m) + m) % m;

export const pitchClass = (name) => PC[name];

export function noteToMidi(s) {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(s);
  if (!m) throw new Error(`bad note ${s}`);
  return PC[m[1]] + 12 * (Number(m[2]) + 1);
}

/** Melody string → [{ t, m, d }] in beats, plus the length of every bar for validation. */
export function parseMelody(src) {
  const notes = [];
  const bars = [];
  let t = 0;
  for (const bar of src.split('|')) {
    const start = t;
    for (const tok of bar.trim().split(/\s+/).filter(Boolean)) {
      const [n, d] = tok.split(':');
      const len = Number(d);
      if (!(len > 0)) throw new Error(`bad length ${tok}`);
      if (n !== 'r') notes.push({ t, m: noteToMidi(n), d: len });
      t += len;
    }
    bars.push(t - start);
  }
  return { notes, bars };
}

export function parseChordSymbol(s) {
  const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(s);
  if (!m || !QUALITY[m[2]]) throw new Error(`bad chord ${s}`);
  const root = PC[m[1]];
  const pcs = QUALITY[m[2]].map((q) => mod(root + q));
  return { name: s, root, pcs, bass: m[3] ? PC[m[3]] : root, quality: m[2] };
}

/** Harmony string → [{ t, d, …chord }] in beats. */
export function parseHarmony(src, meter) {
  return src.split('|').flatMap((bar, b) => {
    const list = bar.trim().split(/\s+/);
    return list.map((c, i) => ({ t: b * meter + (i * meter) / list.length, d: meter / list.length, ...parseChordSymbol(c) }));
  });
}

const near = (pc, target, lo, hi) => {
  let best = null;
  for (let n = lo + mod(pc - lo); n <= hi; n += 12) if (best === null || Math.abs(n - target) < Math.abs(best - target)) best = n;
  return best;
};

const melodyAt = (mel, t) => {
  let m = null;
  for (const n of mel) { if (n.t > t + 1e-6) break; if (n.t + n.d > t + 1e-6) m = n.m; }
  return m;
};

/** True when two voices move in the same direction into (or between) perfect intervals of one kind. */
export function parallelPerfect(a0, b0, a1, b1) {
  if (a0 === a1 || b0 === b1) return false;
  const i0 = mod(a0 - b0);
  const i1 = mod(a1 - b1);
  return i0 === i1 && (i1 === 0 || i1 === 7) && Math.sign(a1 - a0) === Math.sign(b1 - b0);
}

const RANGE = { s2: [60, 78], alto: [53, 71], tenor: [47, 65] };

/**
 * Inner voices (second violin, viola, tenor) for a melody and chord list.
 * Viterbi search over voicings: smooth motion, complete chords, no crossing,
 * no parallel fifths or octaves against the outer voices or each other.
 */
export function voiceParts(chords, melody) {
  const bass = [];
  let prevBass = 43;
  for (const c of chords) {
    const n = near(c.bass, prevBass * 0.6 + 43 * 0.4, 36, 51);
    bass.push(n);
    prevBass = n;
  }
  const states = chords.map((c, i) => {
    const top = melodyAt(melody, c.t) ?? 74;
    const lid = Math.max(64, Math.min(top - 1, RANGE.s2[1]));
    const tones = (lo, hi) => {
      const out = [];
      for (let n = lo; n <= hi; n++) if (c.pcs.includes(mod(n))) out.push(n);
      return out;
    };
    const third = c.pcs[1];
    const list = [];
    for (const s of tones(RANGE.s2[0], lid)) for (const a of tones(RANGE.alto[0], Math.min(s, RANGE.alto[1]))) for (const t of tones(RANGE.tenor[0], Math.min(a, RANGE.tenor[1]))) {
      if (t <= bass[i]) continue;
      const have = new Set([s, a, t, top, bass[i]].map((n) => mod(n)));
      let cost = 0;
      if (!have.has(third)) cost += 9;
      if (c.pcs.length > 3 && !have.has(c.pcs[3])) cost += 5;
      if (!have.has(c.pcs[0])) cost += 4;
      if (!have.has(c.pcs[2])) cost += 1;
      if (s === a || a === t) cost += 4;
      if (s - a > 12 || a - t > 12) cost += 5;
      if (a - t < 3 && t < 55) cost += 3;
      const thirds = [s, a, t].filter((n) => mod(n) === third).length;
      if (thirds > 1) cost += 3;
      cost += Math.abs(s - 68) * 0.06 + Math.abs(a - 62) * 0.06 + Math.abs(t - 55) * 0.06;
      list.push({ v: [s, a, t], cost, top });
    }
    list.sort((p, q) => p.cost - q.cost);
    return list.slice(0, 90);
  });
  // A melody dipping under the inner voices leaves nothing to choose from: thin to what fits.
  states.forEach((l, i) => { if (!l.length) l.push({ v: [64, 60, 55].map((x) => near(chords[i].pcs[0], x, 47, 78)), cost: 50, top: melodyAt(melody, chords[i].t) ?? 74 }); });
  let score = states[0].map((s) => s.cost);
  const back = [];
  for (let i = 1; i < states.length; i++) {
    const next = [];
    const from = [];
    for (const q of states[i]) {
      let best = Infinity;
      let arg = 0;
      states[i - 1].forEach((p, k) => {
        let c = score[k] + q.cost;
        if (c >= best) return;
        for (let v = 0; v < 3; v++) {
          const leap = Math.abs(q.v[v] - p.v[v]);
          c += leap * 0.55 + (leap > 5 ? 3 : 0) + (leap > 9 ? 6 : 0);
          if (parallelPerfect(p.v[v], bass[i - 1], q.v[v], bass[i])) c += 24;
          if (parallelPerfect(p.v[v], p.top, q.v[v], q.top)) c += 24;
          for (let w = v + 1; w < 3; w++) if (parallelPerfect(p.v[v], p.v[w], q.v[v], q.v[w])) c += 24;
        }
        if (c < best) { best = c; arg = k; }
      });
      next.push(best);
      from.push(arg);
    }
    score = next;
    back.push(from);
  }
  let k = score.indexOf(Math.min(...score));
  const path = [k];
  for (let i = back.length - 1; i >= 0; i--) { k = back[i][k]; path.unshift(k); }
  return chords.map((c, i) => ({ t: c.t, d: c.d, bass: bass[i], s2: states[i][path[i]].v[0], alto: states[i][path[i]].v[1], tenor: states[i][path[i]].v[2], top: states[i][path[i]].top }));
}

/**
 * Countermelody. It speaks in quarters while the tune holds and waits in halves
 * while the tune moves; strong beats are chord tones, weak beats may pass.
 */
export function counterpoint(chords, melody, beats, { lo = 50, hi = 69, tonic = 0, mode = 'minor' } = {}) {
  const slots = [];
  for (let t = 0; t < beats;) {
    const held = melody.find((n) => n.t <= t + 1e-6 && n.t + n.d > t + 1e-6);
    const busy = melody.some((n) => n.t > t + 1e-6 && n.t < t + 2 - 1e-6) || !held;
    const d = busy && t % 2 === 0 && t + 2 <= beats ? 2 : 1;
    slots.push({ t, d });
    t += d;
  }
  const scale = SCALE[mode].map((s) => mod(s + tonic));
  const chordAt = (t) => chords.findLast((c) => c.t <= t + 1e-6) ?? chords[0];
  const cands = slots.map((s) => {
    const c = chordAt(s.t);
    const strong = s.d >= 2 || Number.isInteger(s.t / 2) || chords.some((x) => Math.abs(x.t - s.t) < 1e-6);
    const out = [];
    for (let n = lo; n <= hi; n++) {
      const inChord = c.pcs.includes(mod(n));
      if (inChord || (!strong && scale.includes(mod(n)))) out.push({ n, inChord, strong });
    }
    return out;
  });
  const top = slots.map((s) => melodyAt(melody, s.t));
  const step = (p, q, i) => {
    const leap = Math.abs(q.n - p.n);
    let c = leap === 0 ? 2.6 : leap <= 2 ? 0 : leap <= 4 ? 1 : leap <= 7 ? 2.6 : leap === 12 ? 4 : 9;
    if ((!q.inChord || !p.inChord) && (leap > 2 || leap === 0)) c += 8; // non-chord tones only by step
    if (top[i] !== null && top[i - 1] !== null) {
      const dm = Math.sign(top[i] - top[i - 1]);
      const dc = Math.sign(q.n - p.n);
      if (dm && dc) c += dm === dc ? 0.9 : -0.9;
      if (parallelPerfect(top[i - 1], p.n, top[i], q.n)) c += 12;
    }
    return c;
  };
  const local = (q, i) => {
    let c = Math.abs(q.n - (lo + hi) / 2) * 0.07;
    if (top[i] !== null) {
      const iv = mod(top[i] - q.n);
      if (iv === 0) c += 1.4;
      if (iv === 1 || iv === 11) c += q.strong ? 4 : 1.5;
      if (top[i] - q.n < 3) c += 6;
    }
    return c;
  };
  // Beam search with memory of the whole line: a tune turns, it does not oscillate.
  let beam = cands[0].map((q) => ({ path: [q], cost: local(q, 0) }));
  for (let i = 1; i < slots.length; i++) {
    const next = [];
    for (const b of beam) {
      const p = b.path[i - 1];
      const pp = b.path[i - 2];
      const ppp = b.path[i - 3];
      for (const q of cands[i]) {
        let c = b.cost + step(p, q, i) + local(q, i);
        if (pp && pp.n === q.n && p.n !== q.n) c += 2.4;
        if (ppp && ppp.n === p.n && pp.n === q.n) c += 6;
        next.push({ b, q, cost: c });
      }
    }
    next.sort((x, y) => x.cost - y.cost);
    beam = next.slice(0, 48).map((x) => ({ path: [...x.b.path, x.q], cost: x.cost }));
  }
  const line = beam[0].path;
  const notes = [];
  slots.forEach((s, i) => {
    const m = line[i].n;
    const prev = notes[notes.length - 1];
    if (prev && prev.m === m) prev.d += s.d; // a repeated note is a held note
    else notes.push({ t: s.t, d: s.d, m });
  });
  return notes;
}
