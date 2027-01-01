// Procedural illustration in the manner of a false-colour electron micrograph. It is not a micrograph and shows no measured
// structure: screens that feature it say so ("ui.art.note"). Scenes are height fields built from spheres, shaded like an SEM
// image (bright edges), then mapped to a colour ramp. No image assets, deterministic per kind.
const W = 480; const H = 300;   // scene units
const K = 1.5; const PW = W * K; const PH = H * K; // output pixels

const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// [shadow, body, highlight] for material 0 (body) and 1 (surface proteins / detail), plus the substrate tint.
const PALETTES = {
  corona: { mats: [[10, 24, 44], [38, 132, 176], [196, 240, 255]], alt: [[60, 14, 20], [226, 74, 66], [255, 214, 186]], bg: [8, 22, 38] },
  influenza: { mats: [[26, 14, 48], [122, 82, 200], [232, 214, 255]], alt: [[52, 26, 8], [240, 160, 62], [255, 236, 190]], bg: [16, 12, 36] },
  filo: { mats: [[44, 10, 16], [206, 58, 62], [255, 210, 190]], alt: [[44, 10, 16], [206, 58, 62], [255, 210, 190]], bg: [30, 10, 20] },
  henipa: { mats: [[8, 34, 34], [30, 150, 132], [200, 255, 236]], alt: [[52, 40, 6], [226, 190, 70], [255, 246, 196]], bg: [6, 26, 30] },
  pox: { mats: [[44, 24, 8], [208, 128, 48], [255, 232, 190]], alt: [[44, 24, 8], [228, 150, 64], [255, 236, 200]], bg: [28, 18, 16] },
  vibrio: { mats: [[6, 34, 30], [40, 168, 140], [206, 255, 238]], alt: [[10, 40, 40], [96, 190, 170], [220, 255, 244]], bg: [6, 24, 36] },
  measles: { mats: [[44, 10, 34], [196, 62, 128], [255, 208, 232]], alt: [[44, 14, 40], [238, 120, 160], [255, 228, 238]], bg: [28, 10, 32] },
  rod: { mats: [[40, 34, 8], [188, 166, 56], [255, 248, 200]], alt: [[40, 34, 8], [188, 166, 56], [255, 248, 200]], bg: [22, 24, 18] },
  flavi: { mats: [[10, 22, 52], [58, 104, 210], [206, 224, 255]], alt: [[8, 40, 52], [70, 196, 214], [214, 252, 255]], bg: [8, 14, 36] },
  unknown: { mats: [[14, 18, 24], [112, 126, 144], [236, 244, 255]], alt: [[52, 10, 14], [236, 62, 76], [255, 206, 200]], bg: [12, 16, 24] },
};

/**
 * Which drawing belongs to which pathogen: an explicit list, by id or by family name. A broad class (arbovirus, bacterial,
 * respiratory) is not a family, and what is not listed gets the neutral drawing instead of a likeness it may not have.
 */
const KIND_OF = Object.freeze({
  sarsx: 'corona', sars: 'corona', mers: 'corona', covid: 'corona', coronavirus: 'corona', fluh5: 'influenza', influenza: 'influenza', flu: 'influenza', ebola: 'filo', marburg: 'filo', filovirus: 'filo',
  nipah: 'henipa', hendra: 'henipa', henipavirus: 'henipa', mpox: 'pox', smallpox: 'pox', orthopox: 'pox', cholera: 'vibrio', vibrio: 'vibrio', measles: 'measles', plague: 'rod', dengue: 'flavi', zika: 'flavi', yfever: 'flavi', yellowfever: 'flavi', flavivirus: 'flavi',
});
/** Art kind of a pathogen id, or of a string of words (id and tags): the first word on the list decides. */
export function artKindFor(s) {
  for (const w of String(s ?? '').toLowerCase().split(/[^a-z0-9]+/)) if (Object.hasOwn(KIND_OF, w)) return KIND_OF[w];
  return 'unknown';
}

function scene(kind, r) {
  const S = []; // [x, y, z, radius, material]
  const ball = (x, y, z, rad, m = 0) => S.push([x, y, z, rad, m]);
  const studs = (x, y, z, R, count, reach, tip, stalk = true) => {
    const spin = r() * 6.28;
    for (let i = 0; i < count; i++) {
      const v = 1 - (2 * (i + 0.5)) / count; if (v < -0.35) break;
      const q = Math.sqrt(1 - v * v); const a = i * 2.39996 + spin;
      const dx = Math.cos(a) * q; const dy = Math.sin(a) * q; const jit = 0.92 + r() * 0.16;
      if (stalk) for (let k = 0.98; k < reach * jit; k += tip / R / 1.6) ball(x + dx * R * k, y + dy * R * k, z + v * R * k, tip * 0.5, 1);
      ball(x + dx * R * reach * jit, y + dy * R * reach * jit, z + v * R * reach * jit, tip, 1);
    }
  };
  const chain = (x, y, z, ang, len, rad, bend, m = 0, taper = false) => {
    let a = ang; const step = Math.max(0.8, rad * 0.14); const n = Math.round(len / step);
    for (let i = 0; i < n; i++) { const tp = taper ? 1 - (i / n) * 0.6 : 1; ball(x, y, z, rad * tp, m); a += bend(i / n) * step; x += Math.cos(a) * step; y += Math.sin(a) * step; }
  };
  const scatter = (list, fn) => list.forEach(([x, y, z, k]) => fn(W * x, H * y, z, k));
  const cluster = [[0.6, 0.52, 30, 1], [0.2, 0.3, -20, 0.62], [0.88, 0.2, -40, 0.5], [0.3, 0.86, 0, 0.7], [0.92, 0.88, -30, 0.55], [0.45, 0.06, -70, 0.42], [0.04, 0.72, -80, 0.45]];
  switch (kind) {
    case 'corona': scatter(cluster, (x, y, z, k) => { const R = 78 * k; ball(x, y, z, R); studs(x, y, z, R, 90, 1.2, 6 * k); }); break;
    case 'influenza': scatter(cluster, (x, y, z, k) => { const R = 66 * k; const a = r() * 3; for (let i = -3; i <= 3; i++) ball(x + Math.cos(a) * i * 9 * k, y + Math.sin(a) * i * 9 * k, z, R); for (const s of [-1, 1]) studs(x + Math.cos(a) * s * 16 * k, y + Math.sin(a) * s * 16 * k, z, R, 230, 1.11, 3.6 * k, false); }); break;
    case 'filo': for (let i = 0; i < 15; i++) { const s = r() < 0.5 ? -1 : 1; const curl = 0.004 + r() * 0.012; const hook = 0.6 + r() * 0.3; chain(-20 + r() * W * 0.9, r() * H, -70 + i * 7.5, r() * 6.28, 260 + r() * 330, 5 + (i / 11) * 5, (t) => s * (t > hook ? 0.05 : curl) * Math.cos(t * 5 + i)); } break;
    case 'henipa': scatter(cluster, (x, y, z, k) => { for (let i = 0; i < 7; i++) ball(x + (r() - 0.5) * 20 * k, y + (r() - 0.5) * 20 * k, z - r() * 14, (60 + r() * 14) * k); studs(x, y, z, 74 * k, 190, 1.05, 3 * k, false); }); break;
    case 'pox': scatter(cluster, (x, y, z, k) => { const a = r() * 3.14; for (let i = -8; i <= 8; i++) for (let j = -3; j <= 3; j++) ball(x + (Math.cos(a) * i * 6.4 - Math.sin(a) * j * 9) * k, y + (Math.sin(a) * i * 6.4 + Math.cos(a) * j * 9) * k, z, 30 * k); for (let i = 0; i < 110; i++) { const u = (r() * 2 - 1) * 66; const v = (r() * 2 - 1) * 42; const rr = 1 - (u / 80) ** 2 - (v / 57) ** 2; if (rr > 0) { const an = a + (r() < 0.5 ? 0.7 : -0.7); for (let q = -4; q <= 4; q++) ball(x + (Math.cos(a) * u - Math.sin(a) * v + Math.cos(an) * q * 2.6) * k, y + (Math.sin(a) * u + Math.cos(a) * v + Math.sin(an) * q * 2.6) * k, z + 27 * k * Math.min(1, rr * 2.4), 4 * k, 1); } } }); break;
    case 'vibrio': for (let i = 0; i < 10; i++) { const x = r() * W; const y = r() * H; const a = r() * 6.28; const z = -60 + i * 11; const R = 15 + i * 0.8; const s = r() < 0.5 ? -1 : 1; chain(x, y, z, a, 92, R, () => s * 0.011); chain(x, y, z - 4, a + 3.14, 150, 1.9, (t) => Math.sin(t * 16) * 0.07, 1); } break;
    case 'measles': scatter(cluster, (x, y, z, k) => { for (let i = 0; i < 10; i++) ball(x + (r() - 0.5) * 26 * k, y + (r() - 0.5) * 26 * k, z - r() * 10, (56 + r() * 12) * k); studs(x, y, z, 72 * k, 130, 1.12, 4.6 * k); }); break;
    case 'rod': for (let i = 0; i < 17; i++) { const R = 15 + (i / 17) * 7; chain(r() * W, r() * H, -70 + i * 8, r() * 6.28, 44 + r() * 28, R, () => 0); } break;
    case 'flavi': scatter([...cluster, [0.72, 0.9, -90, 0.4], [0.13, 0.06, -90, 0.4]], (x, y, z, k) => { ball(x, y, z, 62 * k); studs(x, y, z, 62 * k, 128, 1.0, 9.5 * k, false); }); break;
    default: scatter(cluster, (x, y, z, k) => { const R = 70 * k; for (let i = 0; i < 9; i++) ball(x + (r() - 0.5) * 66 * k, y + (r() - 0.5) * 60 * k, z - r() * 20, R * (0.5 + r() * 0.4)); for (let i = 0; i < 9; i++) { const a = r() * 6.28; chain(x + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8, z, a, 60 * k, 5.5 * k, () => (r() - 0.5) * 0.12, 1, true); } }); break;
  }
  return S;
}

const cache = new Map();
/** Render (once) and return an offscreen canvas for `kind`. ~20–60 ms the first time. */
export function micrograph(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const pal = PALETTES[kind] ?? PALETTES.unknown;
  const r = rng([...kind].reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const z = new Float32Array(PW * PH); const mat = new Int8Array(PW * PH).fill(-1);
  // Substrate: a softly undulating filter membrane.
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let py = 0, i = 0; py < PH; py++) for (let px0 = 0; px0 < PW; px0++, i++) { const x = px0 / K; const y = py / K; z[i] = K * (-118 + 7 * Math.sin(x * 0.021 + ph[0]) * Math.cos(y * 0.027 + ph[1]) + 2 * Math.sin((x * 0.6 + y) * 0.031 + ph[2]) + 0.5 * Math.sin(x * 0.19 + y * 0.11) * Math.sin(y * 0.23)); }
  for (const [sx, sy, sz, sr, m] of scene(kind, r)) {
    const cx = sx * K; const cy = sy * K; const cz = sz * K; const R = sr * K;
    const x0 = Math.max(0, Math.floor(cx - R)); const x1 = Math.min(PW - 1, Math.ceil(cx + R)); const y0 = Math.max(0, Math.floor(cy - R)); const y1 = Math.min(PH - 1, Math.ceil(cy + R));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const d = R * R - (x - cx) ** 2 - (y - cy) ** 2; if (d <= 0) continue; const v = cz + Math.sqrt(d); const i = y * PW + x; if (v > z[i]) { z[i] = v; mat[i] = m; } }
  }
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const ctx = cv.getContext('2d'); const img = ctx.createImageData(PW, PH); const px = img.data;
  for (let y = 0, i = 0; y < PH; y++) for (let x = 0; x < PW; x++, i++) {
    const zx = z[y * PW + Math.min(PW - 1, x + 1)] - z[y * PW + Math.max(0, x - 1)]; const zy = z[Math.min(PH - 1, y + 1) * PW + x] - z[Math.max(0, y - 1) * PW + x];
    const inv = 1 / Math.sqrt(zx * zx + zy * zy + 4); const nz = 2 * inv; const lit = Math.max(0, (zx * 0.55 + zy * 0.62) * inv * 0.8 + nz * 0.55);
    // Cheap occlusion: compare with the neighbourhood height on a ring.
    let occ = 0; for (const [dx, dy] of [[10, 0], [-10, 0], [0, 10], [0, -10], [21, 15], [-21, -15]]) { const xx = x + dx; const yy = y + dy; if (xx >= 0 && yy >= 0 && xx < PW && yy < PH) occ += Math.max(0, Math.min(40 * K, z[yy * PW + xx] - z[i])); }
    const ao = 1 - Math.min(0.72, occ / (170 * K)); const rim = (1 - nz) ** 2.4; const grain = (r() - 0.5) * 0.05;
    const fog = Math.min(1, Math.max(0.16, (z[i] / K + 125) / 150)); const c = [0, 0, 0];
    if (mat[i] < 0) { const k = (0.55 + lit * 0.9) * ao + grain * 2; for (let q = 0; q < 3; q++) c[q] = pal.bg[q] * k; } else {
      const ramp = mat[i] === 1 ? pal.alt : pal.mats; const v = Math.min(1, Math.max(0, (lit * 0.72 + rim * 0.62) * ao + grain));
      for (let q = 0; q < 3; q++) { const col = v < 0.5 ? ramp[0][q] + (ramp[1][q] - ramp[0][q]) * v * 2 : ramp[1][q] + (ramp[2][q] - ramp[1][q]) * (v - 0.5) * 2; c[q] = pal.bg[q] * (1 - fog) + col * fog; }
    }
    const vig = 1 - 0.55 * (((x / PW - 0.55) ** 2) * 2 + ((y / PH - 0.5) ** 2) * 2.2); const j = i * 4; px[j] = c[0] * vig; px[j + 1] = c[1] * vig; px[j + 2] = c[2] * vig; px[j + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  cache.set(kind, cv);
  return cv;
}

/** A canvas element that paints itself lazily, one micrograph per idle slice, so screens open without a hitch. */
const waiting = new Map(); let busy = false;
function pump() {
  const next = waiting.entries().next();
  if (next.done) { busy = false; return; }
  const [kind, paints] = next.value;
  waiting.delete(kind); micrograph(kind); paints.forEach((fn) => fn());
  setTimeout(pump, 0);
}
export function artCanvas(kind, className = 'art') {
  const el = document.createElement('canvas'); el.width = PW; el.height = PH; el.className = className; el.setAttribute('aria-hidden', 'true');
  const paint = () => { el.getContext('2d').drawImage(micrograph(kind), 0, 0); el.classList.add('is-ready'); };
  if (cache.has(kind)) { paint(); return el; }
  waiting.set(kind, [...(waiting.get(kind) ?? []), paint]);
  if (!busy) { busy = true; setTimeout(pump, 30); }
  return el;
}
