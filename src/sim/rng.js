// Seeded PRNG (sfc32) with state kept in a plain 4-int array so it serializes with the game state.
// All stochastic draws in the sim go through these helpers. Math.random is never used.

/** Hash any seed (string | number) into an sfc32 state array. `salt` derives independent streams. */
export function rngSeed(seed, salt = '') {
  const str = String(seed) + '|' + salt;
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const next = () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) | 0;
  };
  const s = [next(), next(), next(), next()];
  for (let i = 0; i < 12; i++) rnd(s);
  return s;
}

/** Uniform float in [0, 1). Mutates the state array. */
export function rnd(s) {
  const t = (((s[0] + s[1]) | 0) + s[3]) | 0;
  s[3] = (s[3] + 1) | 0;
  s[0] = s[1] ^ (s[1] >>> 9);
  s[1] = (s[2] + (s[2] << 3)) | 0;
  s[2] = ((s[2] << 21) | (s[2] >>> 11)) + t | 0;
  return (t >>> 0) / 4294967296;
}

export function rndInt(s, n) { return Math.floor(rnd(s) * n); }
export function rndRange(s, lo, hi) { return lo + (hi - lo) * rnd(s); }
export function rndPick(s, arr) { return arr[Math.floor(rnd(s) * arr.length)]; }
export function rndChance(s, p) { return rnd(s) < p; }

/** Standard normal (Box–Muller, one value per call). */
export function rndNorm(s) {
  let u = rnd(s);
  if (u < 1e-12) u = 1e-12;
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283185307179586 * rnd(s));
}

/** Poisson draw. Inversion for small means, rounded normal approximation for large ones. */
export function rndPoisson(s, lam) {
  if (!(lam > 0)) return 0;
  if (lam < 30) {
    const L = Math.exp(-lam);
    let k = 0, p = rnd(s);
    while (p > L) { k++; p *= rnd(s); }
    return k;
  }
  const v = Math.round(lam + Math.sqrt(lam) * rndNorm(s));
  return v < 0 ? 0 : v;
}

/** Binomial(n, p) draw; exact for small n, Poisson / normal approximations otherwise. Always in [0, n]. */
export function rndBinom(s, n, p) {
  if (!(n > 0) || !(p > 0)) return 0;
  if (p >= 1) return n;
  if (n < 20) {
    let k = 0;
    for (let i = 0; i < n; i++) if (rnd(s) < p) k++;
    return k;
  }
  const mean = n * p;
  let v;
  if (mean < 15) v = rndPoisson(s, mean);
  else if (n - mean < 15) v = n - rndPoisson(s, n - mean);
  else v = Math.round(mean + Math.sqrt(mean * (1 - p)) * rndNorm(s));
  return v < 0 ? 0 : v > n ? n : v;
}

/** Stochastic rounding: 2.3 → 2 (70 %) or 3 (30 %). */
export function rndRound(s, x) {
  const f = Math.floor(x);
  return f + (rnd(s) < x - f ? 1 : 0);
}

/** Weighted index pick; weights need not be normalised. Returns -1 if all weights are zero. */
export function rndWeighted(s, weights) {
  let tot = 0;
  for (let i = 0; i < weights.length; i++) tot += weights[i] > 0 ? weights[i] : 0;
  if (!(tot > 0)) return -1;
  let r = rnd(s) * tot;
  for (let i = 0; i < weights.length; i++) {
    const w = weights[i] > 0 ? weights[i] : 0;
    if (r < w) return i;
    r -= w;
  }
  return weights.length - 1;
}

/** Stable 0..1 hash of a string (not a stream; for per-country fixed traits). */
export function hash01(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
