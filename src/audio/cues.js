// The spotting sheet: which themes, forms and drives each mood may draw on.
// Every entry: [theme, form, weight, minimum intensity, maximum intensity].

export const MOODS = {
  // Overture order is fixed the first time through, then drawn from the pool.
  menu: { drive: 'none', tempo: [1, 1.04], rest: [1.5, 4], opening: [['main', 'solo'], ['main', 'full'], ['unknown', 'air'], ['responders', 'full']],
    pool: [['main', 'chamber', 3], ['main', 'full', 3], ['responders', 'chamber', 2], ['taiwan', 'chamber', 1], ['unknown', 'solo', 1], ['investigator', 'chamber', 1], ['main', 'air', 1], ['loss', 'elegiac', 1]] },
  briefing: { drive: 'pulse', bpm: [76, 86], rest: [0, 1], pool: [['main', 'solo', 3], ['responders', 'chamber', 3], ['investigator', 'chamber', 2], ['unknown', 'air', 2], ['main', 'chamber', 2, 0.3]] },
  calm: { drive: 'none', tempo: [0.94, 1.06], rest: [3, 11],
    pool: [['main', 'solo', 3], ['main', 'air', 2], ['responders', 'solo', 2], ['responders', 'chamber', 3, 0.2], ['investigator', 'solo', 2], ['investigator', 'chamber', 2, 0.25], ['taiwan', 'solo', 1], ['unknown', 'solo', 1], ['main', 'chamber', 3, 0.2], ['responders', 'air', 2], ['loss', 'air', 1, 0, 0.3]] },
  tension: { drive: 'pursuit', bpm: [84, 104], rest: [0, 0], pool: [['outbreak', 'broken', 4], ['main', 'broken', 3], ['responders', 'air', 2], ['unknown', 'air', 2], ['outbreak', 'air', 2], ['responders', 'broken', 2], ['unknown', 'broken', 1.5]] },
  crisis: { drive: 'siege', bpm: [104, 124], rest: [0, 0], pool: [['outbreak', 'broken', 4], ['main', 'broken', 4], ['outbreak', 'full', 3, 0.5], ['responders', 'elegiac', 2], ['responders', 'broken', 2], ['unknown', 'broken', 1.5], ['loss', 'broken', 1, 0.6]] },
  hope: { drive: 'none', tempo: [1, 1.12], rest: [0.5, 3], pool: [['responders', 'full', 4, 0.3], ['responders', 'chamber', 3], ['main', 'triumphant', 3, 0.5], ['main', 'chamber', 2], ['taiwan', 'full', 2, 0.35], ['investigator', 'full', 1, 0.4], ['responders', 'air', 1]] },
  victory: { drive: 'none', tempo: [1.06, 1.12], rest: [0.5, 2], stinger: 'victory', opening: [['main', 'triumphant'], ['responders', 'full'], ['taiwan', 'chamber']],
    pool: [['main', 'triumphant', 3], ['responders', 'triumphant', 3], ['taiwan', 'full', 2], ['responders', 'chamber', 2], ['main', 'chamber', 1]] },
  defeat: { drive: 'none', tempo: [0.96, 1], rest: [3, 8], stinger: 'defeat', opening: [['loss', 'elegiac'], ['main', 'broken']],
    pool: [['loss', 'solo', 3], ['loss', 'elegiac', 3], ['main', 'broken', 2], ['responders', 'elegiac', 2], ['loss', 'air', 1]] },
  // Story moods beyond the original contract
  elegy: { drive: 'none', tempo: [0.96, 1.04], rest: [4, 10], opening: [['loss', 'solo']], pool: [['loss', 'solo', 3], ['loss', 'elegiac', 4, 0.15], ['loss', 'air', 2], ['responders', 'elegiac', 2, 0.15], ['main', 'broken', 1]] },
  mystery: { drive: 'none', tempo: [0.95, 1.1], rest: [4, 12], opening: [['unknown', 'solo']], pool: [['unknown', 'solo', 3], ['unknown', 'chamber', 3, 0.2], ['unknown', 'broken', 2], ['unknown', 'air', 2], ['investigator', 'broken', 2], ['main', 'broken', 1]] },
  investigation: { drive: 'none', tempo: [0.96, 1.12], rest: [2, 7], opening: [['investigator', 'solo']], pool: [['investigator', 'solo', 3], ['investigator', 'chamber', 4, 0.15], ['investigator', 'air', 1], ['unknown', 'solo', 1], ['investigator', 'full', 1, 0.6]] },
  phantom: { drive: 'pulse', bpm: [88, 104], rest: [0, 3], opening: [['phantom', 'solo']], pool: [['phantom', 'solo', 3], ['phantom', 'broken', 3], ['phantom', 'chamber', 3, 0.3], ['phantom', 'air', 2], ['unknown', 'broken', 1]] },
  taiwan: { drive: 'none', tempo: [0.96, 1.1], rest: [2, 8], opening: [['taiwan', 'solo']], pool: [['taiwan', 'solo', 3], ['taiwan', 'chamber', 4, 0.15], ['taiwan', 'full', 2, 0.45], ['taiwan', 'air', 2], ['responders', 'chamber', 1]] },
};
export const MOOD_NAMES = Object.keys(MOODS);

/** Related keys a returning theme may visit, and how strongly each pulls away from home. */
export const KEYS = [[0, 5], [-2, 2], [3, 2], [-4, 1], [5, 1], [-5, 1]];

/** Weighted choice that avoids what was heard recently. history: newest last, items 'theme/form'. */
export function chooseCue(mood, intensity, history, rnd, forced = {}) {
  let pool = MOODS[mood].pool.filter(([, , , lo = 0, hi = 1]) => intensity >= lo - 0.02 && intensity <= hi + 0.02);
  if (forced.theme) {
    const own = pool.filter(([t]) => t === forced.theme);
    pool = own.length ? own : pool.map(([, form, w]) => [forced.theme, form, w]);
  }
  const seen = (tag) => { const i = history.lastIndexOf(tag); return i < 0 ? Infinity : history.length - i; };
  const weigh = ([theme, form, w]) => {
    const again = seen(`${theme}/${form}`);
    const same = history.length && history.at(-1).startsWith(`${theme}/`) ? 0.45 : 1;
    return w * same * (again === 1 ? 0.02 : again === 2 ? 0.15 : again === 3 ? 0.5 : 1);
  };
  const weights = pool.map(weigh);
  let r = rnd() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) return pool[i]; }
  return pool[pool.length - 1];
}

/** Period palettes. `swap` replaces instruments; `band` is the playback chain of the era. */
export const ERAS = {
  now: { swap: {}, band: null },
  parlour: { // 1850s: one upright, one reed instrument, a cramped room
    swap: { piano: 'parlour', harp: 'parlour', celesta: 'parlour', horn: 'reed', vn2: 'reed', va: 'reed', trombone: null, trumpet: null, tuba: null, choir: null, spic: 'pizz', arp: null, pulse: null, glass: null, vibes: null, sub: null, timp: null, roll: null, giant: null, anvil: null, riser: null, tick: 'wood' },
    band: { lo: 90, hi: 6500, drive: 0.1, crackle: 0 } },
  gramophone: { // 1910s: muted brass, field drum, acoustic horn recording
    swap: { piano: 'parlour', trumpet: 'mute', horn: 'mute', harp: 'parlour', celesta: 'parlour', frame: 'field', giant: 'field', bass: 'field', choir: null, arp: null, pulse: null, glass: null, vibes: null, sub: null, riser: null, tick: 'field' },
    band: { lo: 190, hi: 3800, drive: 0.55, crackle: 0.5 } },
  radio: { // 1940s to 1960s: studio orchestra through a valve set
    swap: { arp: null, pulse: 'pizzlow', sub: null, riser: null, choir: null, glass: 'vibes' }, band: { lo: 110, hi: 5600, drive: 0.35, crackle: 0.12 } },
  digital: { // around 2003: early digital pianos, cool pulses
    swap: { piano: 'fm', harp: 'fm', celesta: 'fm', choir: 'glass' }, band: { lo: 30, hi: 13000, drive: 0, crackle: 0 } },
};
export function eraFor(e) {
  if (typeof e === 'string' && Object.hasOwn(ERAS, e)) return e;
  const y = Number(e);
  if (!Number.isFinite(y) || y <= 0) return 'now';
  return y < 1900 ? 'parlour' : y < 1935 ? 'gramophone' : y < 1975 ? 'radio' : y < 2008 ? 'digital' : 'now';
}
