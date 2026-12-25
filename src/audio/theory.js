// Harmony, motif and rhythm material. Pure data and pure functions (unit-tested).

/** Chord qualities as semitones above the root. */
export const QUALITY = {
  m: [0, 3, 7], M: [0, 4, 7], 5: [0, 7, 12], d: [0, 3, 6], d7: [0, 3, 6, 9],
  s2: [0, 2, 7], s4: [0, 5, 7], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11], 7: [0, 4, 7, 10],
  ma9: [0, 3, 7, 14], a9: [0, 4, 7, 14], m9: [0, 3, 7, 10, 14], M9: [0, 4, 7, 11, 14],
  mM: [0, 3, 7, 11], b9: [0, 1, 7], m6: [0, 3, 7, 9],
};

/** 'root-quality:bars', e.g. '8M7:2' = major 7th on the flat sixth, two bars. */
export function parseChord(str) {
  const m = /^(\d+)-([\w]+):(\d+)$/.exec(str);
  if (!m || !QUALITY[m[2]]) throw new Error(`bad chord ${str}`);
  return { root: Number(m[1]), quality: m[2], bars: Number(m[3]) };
}

export const SCALES = { minor: [0, 2, 3, 5, 7, 8, 10], major: [0, 2, 4, 5, 7, 9, 11] };

/** Scale degree (1 = tonic, 8 = octave) to semitones above the tonic. */
export function degree(mode, deg) {
  const s = SCALES[mode];
  const i = deg - 1;
  return s[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7);
}

// The MYSTIC theme: a rising fifth that reaches, falls back and hangs on the
// second degree. The answer climbs higher and falls the same way.
// [degree, start beat, length in beats]
export const MOTIF = {
  call: [[1, 0, 3], [5, 3, 5], [6, 8, 1.5], [5, 9.5, 0.5], [3, 10, 2], [4, 12, 2], [2, 14, 2]],
  answer: [[1, 0, 3], [5, 3, 5], [7, 8, 1.5], [6, 9.5, 0.5], [5, 10, 2], [4, 12, 1.5], [3, 13.5, 0.5], [2, 14, 2]],
  head: [[1, 0, 3], [5, 3, 5]],
  close: [[1, 0, 3], [5, 3, 3], [4, 6, 1], [2, 7, 1], [1, 8, 6]],
};

const C = (...list) => list.map(parseChord);

export const THEME = {
  minor: C('0-m:2', '8-M7:1', '10-M:1', '0-m:2', '3-M:1', '7-M:1'),
  major: C('0-a9:2', '9-m7:1', '2-m7:1', '0-a9:2', '5-M7:1', '7-s4:1'),
};

// Progressions per mood. Each is one 8-bar section; the planner strings them
// together, transposes and re-colours them.
export const PROGRESSIONS = {
  menu: [
    C('0-ma9:2', '8-M7:2', '3-a9:2', '10-s2:2'), C('8-M9:2', '10-s2:2', '0-ma9:4'),
    C('5-m9:2', '0-m:2', '8-M7:2', '7-s4:1', '7-M:1'), C('0-ma9:2', '10-M:2', '5-ma9:2', '8-M7:2'),
  ],
  calm: [
    C('0-ma9:2', '8-M7:2', '5-m9:2', '7-s4:2'), C('0-m9:2', '3-M7:2', '10-a9:2', '8-M9:2'),
    C('0-ma9:4', '5-ma9:2', '8-M7:2'), C('8-M9:2', '10-s2:2', '0-ma9:4'),
    C('5-m9:2', '0-ma9:2', '8-M7:2', '10-s4:2'), C('0-ma9:2', '10-s2:2', '8-M7:2', '3-a9:2'),
  ],
  briefing: [
    C('0-ma9:2', '10-s2:2', '8-M7:2', '10-s4:2'), C('0-m7:4', '5-m7:4'),
    C('0-m7:2', '3-a9:2', '5-m9:2', '7-s4:2'), C('0-m:4', '8-M7:2', '10-s2:2'),
  ],
  tension: [
    C('0-m:2', '8-M7:2', '5-m:2', '7-s4:1', '7-M:1'), C('0-m:4', '1-M:2', '0-m:2'),
    C('0-m:4', '4-m:4'), C('0-m:2', '3-m:2', '0-m:2', '6-m:2'),
    C('0-m:2', '0-mM:2', '8-M:2', '7-M:2'), C('0-m:2', '10-M:2', '6-d:2', '7-7:2'),
  ],
  crisis: [
    C('0-m:2', '1-M:2', '0-m:2', '6-d7:2'), C('0-m:2', '3-m:2', '6-m:2', '7-M:2'),
    C('0-m:1', '8-m:1', '0-m:1', '1-M:1', '5-m:1', '6-d7:1', '7-7:2'),
    C('0-m:2', '4-m:2', '8-m:2', '7-M:2'), C('0-b9:2', '0-m:2', '1-M7:2', '11-d7:2'),
  ],
  hope: [
    C('0-a9:2', '7-s4:1', '7-M:1', '9-m7:2', '5-a9:2'), C('5-a9:2', '7-s2:2', '0-a9:2', '9-m7:2'),
    C('8-M:2', '10-M:2', '0-a9:4'), C('0-a9:2', '4-m7:2', '5-M9:2', '7-s4:2'),
    C('9-m7:2', '5-a9:2', '0-a9:2', '7-s4:2'),
  ],
  victory: [
    C('0-a9:2', '5-a9:2', '9-m7:2', '7-s4:1', '7-M:1'), C('8-M:2', '10-M:2', '0-a9:4'),
    C('5-a9:2', '7-M:2', '9-m7:2', '5-M9:2'), C('0-a9:2', '7-M:2', '5-a9:2', '0-a9:2'),
  ],
  defeat: [
    C('0-m:4', '8-M7:4'), C('0-ma9:4', '5-m:2', '7-m:2'),
    C('0-m:2', '7-m:2', '8-M7:2', '5-m:2'), C('5-m9:4', '0-m:4'),
  ],
};

/** Occasional re-colouring that keeps a chord's function. */
const RECOLOR = { m: ['ma9', 'm7'], ma9: ['m9', 'm'], m9: ['ma9'], M7: ['M9', 'a9'], a9: ['M', 's2'], M: ['a9'], M9: ['M7'], m7: ['m9'] };
export function recolor(chord, rnd, p) {
  const alt = RECOLOR[chord.quality];
  return alt && rnd() < p ? { ...chord, quality: alt[Math.floor(rnd() * alt.length)] } : chord;
}

/** Pitch classes of a chord as absolute semitones above the key's tonic. */
export const chordPcs = (chord) => QUALITY[chord.quality].map((q) => (chord.root + q) % 12);

/**
 * Smooth voice leading: put every chord tone in the octave closest to the
 * previous voicing's centre, inside [lo, hi], and avoid muddy low seconds.
 */
export function voiceChord(chord, tonicPc, prev, lo, hi) {
  const centre = prev?.length ? prev.reduce((a, b) => a + b, 0) / prev.length : (lo + hi) / 2;
  const target = centre * 0.7 + ((lo + hi) / 2) * 0.3; // pull back so register never drifts away
  const pcs = [...new Set(chordPcs(chord).map((p) => (p + tonicPc) % 12))];
  const out = pcs.map((pc) => {
    let best = null;
    for (let n = Math.ceil((lo - pc) / 12) * 12 + pc; n <= hi; n += 12) {
      const cost = prev?.length ? Math.min(...prev.map((q) => Math.abs(q - n))) + Math.abs(n - target) * 0.35 : Math.abs(n - target);
      if (best === null || cost < best.cost) best = { n, cost };
    }
    return best ? best.n : lo + ((pc - lo) % 12 + 12) % 12;
  }).sort((a, b) => a - b);
  // Close seconds low in the register turn to mud: lift the upper note.
  for (let i = 1; i < out.length; i++) if (out[i] - out[i - 1] < 3 && out[i] < 57) out[i] += 12;
  return out.sort((a, b) => a - b);
}

// Rhythm: sixteen weights per bar. A step sounds when its weight exceeds
// 1 - density, so raising density adds hits without ever moving the accents.
export const DRUMS = {
  low: [
    [1, 0, 0, 0.25, 0, 0, 0.55, 0, 0.85, 0, 0, 0.35, 0, 0.45, 0.2, 0],
    [1, 0, 0, 0.6, 0, 0, 0.75, 0, 0, 0.5, 0, 0, 0.8, 0, 0.4, 0],
    [1, 0, 0.3, 0, 0, 0, 0, 0.5, 0.8, 0, 0.55, 0, 0, 0, 0.45, 0.2],
    [1, 0.2, 0, 0.7, 0, 0, 0.8, 0, 0, 0.6, 0, 0, 0.75, 0, 0.5, 0.3],
  ],
  mid: [
    [0, 0, 0.3, 0, 0.75, 0, 0, 0.35, 0, 0.3, 0.5, 0, 0.8, 0, 0.3, 0.45],
    [0, 0.2, 0.4, 0, 0, 0.55, 0, 0.3, 0.7, 0, 0, 0.5, 0, 0.35, 0.6, 0.4],
    [0, 0, 0, 0.5, 0.65, 0, 0.35, 0, 0, 0.45, 0, 0.6, 0.7, 0.25, 0, 0.5],
  ],
  hat: [
    [0.7, 0.25, 0.55, 0.3, 0.8, 0.25, 0.55, 0.3, 0.7, 0.25, 0.55, 0.3, 0.8, 0.3, 0.6, 0.45],
    [0.8, 0.2, 0.4, 0.7, 0.3, 0.4, 0.75, 0.2, 0.4, 0.7, 0.3, 0.4, 0.75, 0.3, 0.6, 0.35],
  ],
};

// Ostinato shapes: indices into the current chord's tone list (null = rest).
export const OSTINATI = [
  [0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 1, 2, 0, 2, 3, 2],
  [0, 0, 2, 0, 0, 1, 0, 0, 2, 0, 0, 1, 0, 0, 3, 1],
  [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 1],
  [3, 2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 2, 1, 0, 1],
  [0, null, 0, 2, null, 0, 1, null, 0, null, 0, 3, null, 2, 1, null],
  [0, 3, 0, 2, 0, 3, 0, 1, 0, 3, 0, 2, 0, 1, 2, 1],
];

// 3+3+3+3+2+2, the classic pursuit accent, versus straight quarters.
export const ACCENTS = {
  straight: [1, 0.45, 0.6, 0.45, 0.85, 0.45, 0.6, 0.45, 0.95, 0.45, 0.6, 0.45, 0.85, 0.45, 0.65, 0.5],
  pursuit: [1, 0.4, 0.5, 0.9, 0.4, 0.5, 0.95, 0.4, 0.5, 0.9, 0.4, 0.5, 1, 0.5, 0.9, 0.5],
};

// Per-mood orchestration. Layer entries are [threshold, level at threshold,
// level at intensity 1]; a layer is silent below its threshold.
export const MOODS = {
  menu: {
    bpm: [62, 68], mode: 'minor', keys: [0, 0, 0, -4], cut: [1120, 2880], dens: [0.15, 0.4], ost: 8, themeEvery: 2, lead: 'brass',
    layers: { pad: [0, 0.9, 1], choir: [0, 0.45, 0.9], sub: [0, 0.6, 0.8], piano: [0, 0.9, 0.8], bell: [0, 0.4, 0.5], strings: [0.35, 0.35, 0.7], drums: [0.45, 0.4, 0.8], lead: [0.3, 0.4, 0.95], braam: [0.6, 0.3, 0.6] },
  },
  briefing: {
    bpm: [74, 82], mode: 'minor', keys: [0, 0, -2, 3], cut: [960, 2400], dens: [0.12, 0.45], ost: 8, themeEvery: 4, lead: 'low',
    layers: { pad: [0, 0.75, 0.8], sub: [0, 0.6, 0.7], pulse: [0.1, 0.45, 0.8], arp: [0.15, 0.3, 0.65], piano: [0, 0.45, 0.4], tick: [0.2, 0.3, 0.6], drums: [0.5, 0.3, 0.7], lead: [0.4, 0.3, 0.6], strings: [0.6, 0.3, 0.6] },
  },
  calm: {
    bpm: [66, 74], mode: 'minor', keys: [0, 0, -2, 3, -4, 5], cut: [830, 2080], dens: [0.1, 0.35], ost: 8, themeEvery: 4, lead: 'none',
    layers: { pad: [0, 1, 0.95], sub: [0, 0.5, 0.7], piano: [0, 0.6, 0.55], bell: [0.1, 0.25, 0.4], choir: [0.35, 0.15, 0.4], arp: [0.4, 0.2, 0.5], pulse: [0.55, 0.3, 0.6], tick: [0.65, 0.2, 0.4] },
  },
  tension: {
    bpm: [88, 102], mode: 'minor', keys: [0, 0, -2, 1, 3, -4], cut: [960, 3200], dens: [0.2, 0.62], ost: 16, themeEvery: 4, lead: 'low',
    layers: { pad: [0, 0.65, 0.6], sub: [0, 0.6, 0.7], pulse: [0, 0.65, 0.95], strings: [0.12, 0.4, 0.95], arp: [0.3, 0.3, 0.65], tick: [0, 0.45, 0.8], drums: [0.25, 0.4, 0.95], cluster: [0.5, 0.25, 0.6], lead: [0.35, 0.35, 0.8], braam: [0.3, 0.4, 0.8], riser: [0.25, 0.4, 0.8] },
  },
  crisis: {
    bpm: [108, 126], mode: 'minor', keys: [0, 0, 1, -2, 3, 6], cut: [1440, 4480], dens: [0.5, 0.95], ost: 16, themeEvery: 3, lead: 'brass',
    layers: { pad: [0, 0.5, 0.45], sub: [0, 0.6, 0.65], pulse: [0, 0.8, 1], strings: [0, 0.75, 1], arp: [0.25, 0.3, 0.6], tick: [0, 0.6, 0.85], drums: [0, 0.75, 1], cluster: [0.15, 0.35, 0.85], lead: [0.1, 0.55, 0.9], braam: [0, 0.6, 1], riser: [0, 0.5, 0.9], choir: [0.6, 0.3, 0.6] },
  },
  hope: {
    bpm: [76, 88], mode: 'major', keys: [0, 0, 3, -2, 5], cut: [1280, 3840], dens: [0.12, 0.45], ost: 8, themeEvery: 3, lead: 'brass',
    layers: { pad: [0, 0.85, 0.9], sub: [0, 0.5, 0.7], piano: [0, 0.95, 0.85], bell: [0, 0.4, 0.55], choir: [0.25, 0.3, 0.8], strings: [0.3, 0.3, 0.8], pulse: [0.4, 0.3, 0.6], drums: [0.55, 0.35, 0.8], lead: [0.45, 0.35, 0.8] },
  },
  victory: {
    bpm: [80, 90], mode: 'major', keys: [0, 0, 0, 3], cut: [1760, 4480], dens: [0.2, 0.5], ost: 8, themeEvery: 2, lead: 'brass',
    layers: { pad: [0, 0.9, 0.9], choir: [0, 0.65, 0.95], sub: [0, 0.6, 0.7], piano: [0, 0.75, 0.7], bell: [0, 0.5, 0.6], strings: [0.15, 0.4, 0.85], drums: [0.2, 0.5, 0.9], lead: [0, 0.6, 1] },
  },
  defeat: {
    bpm: [54, 60], mode: 'minor', keys: [0, 0, -2, -4], cut: [610, 1440], dens: [0.05, 0.2], ost: 8, themeEvery: 3, lead: 'none',
    layers: { pad: [0, 0.9, 0.9], sub: [0, 0.75, 0.85], piano: [0, 0.7, 0.7], choir: [0.2, 0.25, 0.55], cluster: [0.4, 0.15, 0.35], drums: [0.3, 0.3, 0.6], braam: [0.5, 0.25, 0.5] },
  },
};

export const MOOD_NAMES = Object.keys(MOODS);

/** Continuous layer level at intensity x, with a soft edge around the threshold. */
export function layerLevel(spec, x) {
  if (!spec) return 0;
  const [th, lo, hi] = spec;
  const gate = th === 0 ? 1 : Math.min(1, Math.max(0, (x - th + 0.06) / 0.12));
  return gate * (lo + (hi - lo) * Math.min(1, Math.max(0, (x - th) / (1 - th))));
}
