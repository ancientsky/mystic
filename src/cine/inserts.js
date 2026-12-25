// Data inserts: small canvas "shots" cut into the film. Each draws one frame from (ctx, w, h, t, d, c):
// t = seconds since the insert appeared, d = data, c = palette. All series data comes from the caller; the purely
// symbolic motifs (chain, squares, beds …) carry no scale and no numbers.
const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => { const k = clamp01(x); return 1 - (1 - k) ** 3; };
const smooth = (x) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
/** Deterministic hash noise in 0..1. */
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function trace(g, w, h, data, k, { max, pad = 0, base = h } = {}) {
  const n = data.length; if (n < 2) return null;
  const top = Math.max(1e-9, max ?? Math.max(...data)); const last = clamp01(k) * (n - 1); let x = 0; let y = base;
  g.beginPath();
  for (let i = 0; i <= Math.ceil(last); i++) {
    const f = Math.min(i, last); const a = data[Math.floor(f)]; const b = data[Math.min(n - 1, Math.floor(f) + 1)]; const v = a + (b - a) * (f % 1);
    x = pad + (f / (n - 1)) * (w - pad * 2); y = base - (Math.max(0, v) / top) * (base - pad);
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  return { x, y };
}
function dot(g, p, color, r = 3.5) { if (!p) return; g.fillStyle = color; g.shadowColor = color; g.shadowBlur = 14; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill(); g.shadowBlur = 0; }
const hair = (g, x0, y0, x1, y1, color) => { g.strokeStyle = color; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };

export const INSERTS = {
  /** Weekly reporting grid with one missing square: the silence in the data. */
  silence(g, w, h, t, d, c) {
    const cols = 26; const rows = 7; const s = Math.min(w / cols, h / rows); const ox = (w - s * cols) / 2; const oy = (h - s * rows) / 2; const gx = 21; const gy = 3;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x; const on = clamp01(t * 13 - x * 0.62 - rnd(i) * 1.2); if (!on) continue;
      const px = ox + x * s + 2; const py = oy + y * s + 2; const q = s - 4;
      if (x === gx && y === gy) {
        const p = 0.5 + 0.5 * Math.sin(t * 2.2); g.strokeStyle = c.amber; g.globalAlpha = on * (0.35 + 0.65 * p) * smooth((t - 2.2) / 1.2 + 0.25); g.lineWidth = 1.5; g.strokeRect(px + 0.5, py + 0.5, q - 1, q - 1); g.globalAlpha = 1;
      } else { g.globalAlpha = on * (0.14 + rnd(i + 9) * 0.3); g.fillStyle = c.cyan; g.fillRect(px, py, q, q); g.globalAlpha = 1; }
    }
  },
  /** What happened vs. the world without a response (d.actual, d.shadow: daily deaths). */
  curve(g, w, h, t, d, c) {
    const max = Math.max(1e-9, ...d.actual, ...d.shadow) * 1.06; const base = h - 1; hair(g, 0, base, w, base, c.grid);
    const a = ease((t - 0.2) / 3.2); const b = ease((t - 1.6) / 3.2);
    const p1 = trace(g, w, h, d.shadow, a, { max, base }); g.setLineDash([5, 6]); g.strokeStyle = c.ink3; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]);
    const p2 = trace(g, w, h, d.actual, b, { max, base }); g.strokeStyle = d.color ? c[d.color] : c.cyan; g.lineWidth = 2.5; g.stroke();
    if (p2 && b > 0) { g.lineTo(p2.x, base); g.lineTo(0, base); g.closePath(); g.globalAlpha = 0.12; g.fillStyle = d.color ? c[d.color] : c.cyan; g.fill(); g.globalAlpha = 1; }
    if (a < 1) dot(g, p1, c.ink3, 2.5); if (b > 0) dot(g, p2, d.color ? c[d.color] : c.cyan);
  },
  /** A single series drawing itself (d.data). */
  line(g, w, h, t, d, c) { hair(g, 0, h - 1, w, h - 1, c.grid); const p = trace(g, w, h, d.data, smooth((t - 0.3) / (d.seconds ?? 4)), { base: h - 1, pad: 6 }); g.strokeStyle = c[d.color ?? 'cyan']; g.lineWidth = 2.5; g.stroke(); dot(g, p, c[d.color ?? 'cyan']); },
  /** Two indexed small multiples: the outbreak falls, the economy falls further (d.a, d.b). */
  ledger(g, w, h, t, d, c) {
    const hh = (h - 26) / 2; const k = smooth((t - 0.3) / 4.5);
    g.save(); hair(g, 0, hh, w, hh, c.grid); let p = trace(g, w, hh, d.a, k, { base: hh, pad: 4 }); g.strokeStyle = c.ink3; g.lineWidth = 2; g.stroke(); dot(g, p, c.ink3, 3); g.restore();
    g.save(); g.translate(0, hh + 26); hair(g, 0, 4, w, 4, c.grid); const inv = d.b.map((v) => Math.max(0, v - 0.4)); p = trace(g, w, hh, inv, k, { base: hh, pad: 4, max: 0.6 }); g.strokeStyle = c.amber; g.lineWidth = 2.5; g.stroke(); dot(g, p, c.amber); g.restore();
  },
  /** A field of lights, one of them going out at a time (d.dark: 0..1 share that ends dark). */
  lights(g, w, h, t, d, c) {
    const n = 420; const k = smooth((t - (d.delay ?? 1)) / (d.seconds ?? 8));
    for (let i = 0; i < n; i++) {
      const u = (i * 0.61803398) % 1; const v = (i + 0.5) / n; const x = u * w; const y = v * h; const order = rnd(i + 50); const out = order < (d.dark ?? 0.6) ? clamp01((k - order * 0.9) * 9) : 0;
      const tw = 0.75 + 0.25 * Math.sin(t * (0.6 + rnd(i) * 1.6) + i); const r = 1 + rnd(i + 3) * 1.5;
      g.globalAlpha = clamp01(t * 1.4 - rnd(i + 7)) * ((1 - out) * 0.85 * tw + out * 0.07); g.fillStyle = out > 0.5 ? c.ink3 : c.warm; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  },
  /** Transmission chains cut link by link. */
  chain(g, w, h, t, d, c) {
    const depth = 6; const nodes = []; const seedY = h / 2; nodes.push({ x: 12, y: seedY, p: -1, l: 0 });
    let prev = [0]; let id = 0;
    for (let l = 1; l < depth; l++) { const next = []; const cnt = [0, 2, 4, 6, 5, 3][l]; for (let i = 0; i < cnt; i++) { id++; nodes.push({ x: 12 + (l / (depth - 1)) * (w - 24), y: h * ((i + 0.5) / cnt) + (rnd(id) - 0.5) * h * 0.06, p: prev[Math.floor((i / cnt) * prev.length)], l }); next.push(nodes.length - 1); } prev = next; }
    nodes.forEach((n, i) => {
      const born = clamp01(t * 1.6 - n.l * 0.7); const cut = clamp01((t - 3.6 - (depth - n.l) * 0.45 - rnd(i) * 0.5) * 2);
      if (n.p >= 0) { const q = nodes[n.p]; g.globalAlpha = born * (1 - cut * 0.6); g.strokeStyle = cut > 0.2 ? c.ink3 : c.red; g.lineWidth = 2; g.beginPath(); g.moveTo(q.x, q.y); const mx = (q.x + n.x) / 2; const e = 1 - cut * 0.55; g.bezierCurveTo(mx, q.y, mx, n.y, q.x + (n.x - q.x) * (0.45 + 0.55 * e), n.y + (q.y - n.y) * (1 - e) * 0.4); g.stroke(); }
      g.globalAlpha = born; const col = cut > 0.5 ? c.green : c.red; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 1.5; g.beginPath(); g.arc(n.x, n.y, 4.5, 0, TAU); if (cut > 0.5) g.stroke(); else g.fill();
    });
    g.globalAlpha = 1;
  },
  /** Coverage in high- and low-income countries (d.hi, d.lo: 0..1 from the Summary). */
  split(g, w, h, t, d, c) {
    const mid = w / 2; hair(g, mid, 0, mid, h, c.grid); const cols = 10; const rows = 10; const s = Math.min((mid - 24) / cols, h / rows);
    [[0, d.hi, c.cyan], [1, d.lo, c.amber]].forEach(([side, v, col]) => {
      const ox = side ? mid + 24 : mid - 24 - s * cols; const fill = Math.round(clamp01(v) * 100);
      for (let i = 0; i < 100; i++) { const x = ox + (i % cols) * s; const y = h - s - Math.floor(i / cols) * s + (s * rows < h ? -(h - s * rows) / 2 : 0); const on = i < fill && t > 0.5 + i * 0.028; g.globalAlpha = clamp01(t * 2) * (on ? 0.95 : 0.13); g.fillStyle = on ? col : c.ink3; g.beginPath(); g.arc(x + s / 2, y + s / 2, s * 0.3, 0, TAU); g.fill(); }
    }); g.globalAlpha = 1;
  },
  /** Wave after wave, each a little different. */
  waves(g, w, h, t, d, c) {
    const n = d.count ?? 5; hair(g, 0, h - 1, w, h - 1, c.grid);
    for (let i = 0; i < n; i++) {
      const k = ease((t - 0.3 - i * 0.95) / 1.6); if (k <= 0) continue; const cx = w * ((i + 0.7) / (n + 0.4)); const sg = w / (n * 3.1); const amp = h * (0.62 + 0.3 * rnd(i + 2)) * k;
      g.beginPath(); for (let x = 0; x <= w; x += 4) { const y = h - 1 - amp * Math.exp(-((x - cx) ** 2) / (2 * sg * sg)); if (x) g.lineTo(x, y); else g.moveTo(x, y); }
      g.globalAlpha = 0.35 + 0.65 * (i === n - 1 ? 1 : 0.4); g.strokeStyle = i === n - 1 ? c.magenta : c.ink3; g.lineWidth = i === n - 1 ? 2.5 : 1.5; g.stroke(); g.lineTo(w, h - 1); g.lineTo(0, h - 1); g.closePath(); g.globalAlpha *= 0.1; g.fillStyle = g.strokeStyle; g.fill(); g.globalAlpha = 1;
    }
  },
  /** Cells of a city locking one after another. */
  lock(g, w, h, t, d, c) {
    const cols = 16; const rows = 8; const sx = w / cols; const sy = h / rows;
    for (let i = 0; i < cols * rows; i++) {
      const x = (i % cols) * sx; const y = Math.floor(i / cols) * sy; const dx = (x + sx / 2) / w - 0.5; const dy = (y + sy / 2) / h - 0.5; const k = clamp01((t - 0.6 - Math.hypot(dx, dy) * 6 - rnd(i) * 0.7) * 3); const m = 3;
      g.strokeStyle = k > 0 ? c.cyan : c.grid; g.globalAlpha = k > 0 ? 0.35 + 0.5 * k : 0.7; g.lineWidth = 1 + k; const l = k > 0 ? k : 0.12;
      const X0 = x + m; const Y0 = y + m; const X1 = x + sx - m; const Y1 = y + sy - m; const lx = (X1 - X0) * 0.5 * l; const ly = (Y1 - Y0) * 0.5 * l;
      g.beginPath(); for (const [px, py, ux, uy] of [[X0, Y0, 1, 1], [X1, Y0, -1, 1], [X0, Y1, 1, -1], [X1, Y1, -1, -1]]) { g.moveTo(px + ux * lx, py); g.lineTo(px, py); g.lineTo(px, py + uy * ly); } g.stroke();
      if (k >= 1) { g.fillStyle = c.cyan; g.globalAlpha = 0.07; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
    } g.globalAlpha = 1;
  },
  /** A conference wall switching off square by square. */
  squares(g, w, h, t, d, c) {
    const cols = 9; const rows = 5; const sx = w / cols; const sy = h / rows;
    for (let i = 0; i < cols * rows; i++) {
      const off = i === 22 ? 99 : 1 + rnd(i + 20) * 5.5; const k = clamp01((t - off) * 5); const x = (i % cols) * sx + 3; const y = Math.floor(i / cols) * sy + 3; const W = sx - 6; const H = sy - 6;
      g.globalAlpha = clamp01(t * 3 - rnd(i)) * (1 - k * 0.88); g.fillStyle = c.panel; g.fillRect(x, y, W, H); g.strokeStyle = k > 0.5 ? c.grid : c.cyan; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, W - 1, H - 1);
      if (k < 1) { g.fillStyle = c.ink3; g.beginPath(); g.arc(x + W / 2, y + H * 0.42, H * 0.15, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + W / 2, y + H * 0.86, H * 0.28, H * 0.22, 0, Math.PI, 0); g.fill(); }
    } g.globalAlpha = 1;
  },
  /** Ward lights failing. */
  beds(g, w, h, t, d, c) {
    const cols = 12; const rows = 5; const sx = w / cols; const sy = h / rows;
    for (let i = 0; i < cols * rows; i++) {
      const fail = 1.5 + rnd(i + 4) * 6; const fl = t > fail - 0.5 && t < fail ? (Math.sin(t * 60 + i) > 0 ? 1 : 0.2) : t < fail ? 1 : 0.1; const x = (i % cols) * sx + sx * 0.16; const y = Math.floor(i / cols) * sy + sy * 0.3; const W = sx * 0.68; const H = sy * 0.4;
      g.globalAlpha = clamp01(t * 2 - rnd(i) * 0.6) * (0.12 + 0.8 * fl); g.strokeStyle = fl > 0.5 ? c.warm : c.ink3; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + H); g.moveTo(x, y + H * 0.7); g.lineTo(x + W, y + H * 0.7); g.lineTo(x + W, y + H); g.stroke(); g.fillStyle = g.strokeStyle; g.fillRect(x + W * 0.1, y + H * 0.36, W * 0.2, H * 0.22);
    } g.globalAlpha = 1;
  },
  /** A vote: seats turning against you (d.against 0..1). */
  vote(g, w, h, t, d, c) {
    const rows = 6; let i = 0; const cx = w / 2; const cy = h * 1.02; const R = Math.min(w / 2 - 8, h * 0.98);
    for (let r = 0; r < rows; r++) { const rad = R * (0.45 + 0.55 * (r / (rows - 1))); const n = Math.round(rad / R * 30); for (let k = 0; k < n; k++) { const a = Math.PI * (1 - (k + 0.5) / n); const vote = clamp01((t - 1 - (k / n) * 3 - rnd(i) * 0.4) * 4); const no = rnd(i + 77) < (d.against ?? 0.8); g.globalAlpha = clamp01(t * 2 - r * 0.15) * (0.25 + 0.75 * vote); g.fillStyle = vote < 0.5 ? c.ink3 : no ? c.red : c.cyan; g.beginPath(); g.arc(cx + Math.cos(a) * rad, cy - Math.sin(a) * rad, Math.max(2, R * 0.022), 0, TAU); g.fill(); i++; } } g.globalAlpha = 1;
  },
  /** The seasonal line that never quite touches zero. */
  season(g, w, h, t, d, c) {
    hair(g, 0, h - 1, w, h - 1, c.grid); const end = w * smooth(t / 7); let y = 0; g.beginPath();
    for (let x = 0; x <= end; x += 3) { const u = x / w; y = h - 6 - h * (0.72 * Math.exp(-u * 2.6) + 0.1) * (0.5 + 0.5 * Math.cos(u * TAU * 5)) ** 2; if (x) g.lineTo(x, y); else g.moveTo(x, y); }
    g.strokeStyle = c.cyan; g.lineWidth = 2.2; g.stroke(); dot(g, { x: end, y }, c.cyan);
  },
  /** Tally marks, day after day. */
  tally(g, w, h, t, d, c) {
    const cols = 22; const rows = 5; const sx = w / cols; const sy = h / rows; const shown = Math.min(cols * rows, Math.floor(t * 20)); g.strokeStyle = c.ink2; g.lineWidth = 1.5;
    for (let i = 0; i < shown; i++) { const x = (i % cols) * sx; const y = Math.floor(i / cols) * sy; g.globalAlpha = 0.3 + 0.6 * (i / (cols * rows)); g.beginPath(); for (let k = 0; k < 4; k++) { const px = x + sx * (0.18 + k * 0.17); g.moveTo(px + rnd(i + k) * 1.5, y + sy * 0.2); g.lineTo(px, y + sy * 0.78); } g.moveTo(x + sx * 0.08, y + sy * 0.64); g.lineTo(x + sx * 0.82, y + sy * 0.32); g.stroke(); } g.globalAlpha = 1;
  },
  /** Copying errors: base letters flicker, a few stay changed. */
  mutate(g, w, h, t, d, c) {
    const cols = 34; const rows = 6; const sx = w / cols; const sy = h / rows; g.font = `${Math.round(Math.min(sy * 0.6, sx * 1.15))}px "JetBrains Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < cols * rows; i++) { const mut = rnd(i + 200) < 0.035; const k = mut ? clamp01((t - 1.5 - rnd(i) * 2.5) * 3) : 0; g.globalAlpha = clamp01(t * 2 - rnd(i + 1)) * (k ? 1 : 0.32); g.fillStyle = k > 0.4 ? c.magenta : c.ink3; g.fillText('ACGU'[Math.floor(rnd(i + (k > 0.4 ? 1 : 0) * 33) * 4)], (i % cols + 0.5) * sx, (Math.floor(i / cols) + 0.5) * sy); if (k > 0.4) { g.strokeStyle = c.magenta; g.lineWidth = 1; g.strokeRect((i % cols) * sx + 1, Math.floor(i / cols) * sy + 2, sx - 2, sy - 4); } } g.globalAlpha = 1;
  },
  /** Two numbers that should have been the same (d.a, d.b), written one after the other. */
  pair(g, w, h, t, d, c) {
    const size = Math.min(h * 0.62, w * 0.2); g.font = `700 ${Math.round(size)}px Rajdhani, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.globalAlpha = smooth((t - 0.4) / 1.4) * 0.8; g.fillStyle = c.ink2; g.fillText(String(d.a), w * 0.3, h / 2);
    g.globalAlpha = smooth((t - 4.2) / 1.6); g.fillStyle = c.amber; g.fillText(String(d.b), w * 0.7, h / 2);
    g.globalAlpha = smooth((t - 3) / 1.5) * 0.7; g.strokeStyle = c.ink3; g.lineWidth = 1.5; g.beginPath(); g.moveTo(w * 0.5, h * 0.2); g.lineTo(w * 0.5, h * 0.8); g.stroke(); g.globalAlpha = 1;
  },
  /** A wall of zeros. d.odd: one square is something else; d.find: it is found and lit; d.fall: the zeros give way. */
  zeros(g, w, h, t, d, c) {
    const cols = 30; const rows = 8; const sx = w / cols; const sy = h / rows; const odd = 5 * cols + 21; g.font = `${Math.round(Math.min(sy * 0.62, sx * 0.95))}px "JetBrains Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < cols * rows; i++) {
      const on = clamp01(t * 2.4 - (i % cols) * 0.06 - rnd(i) * 0.5); if (!on) continue; const it = !!d.odd && i === odd; const late = clamp01((t - 3.2 - rnd(i + 70) * 5) * 2.2); const turned = d.fall ? late : 0;
      const found = it && d.find ? smooth((t - 4) / 1.4) : 0; const rest = d.find ? 1 - 0.65 * smooth((t - 4) / 1.6) : 1;
      g.globalAlpha = on * (it ? 0.5 + 0.5 * found : (0.34 + 0.2 * rnd(i + 3)) * rest); g.fillStyle = turned > 0.5 ? c.red : it ? (d.find ? c.green : c.amber) : c.cyan;
      g.fillText(turned > 0.5 ? String(1 + Math.floor(rnd(i + 11) * 9)) : it ? '1' : '0', (i % cols) * sx + sx / 2, Math.floor(i / cols) * sy + sy / 2);
      if (found) { g.globalAlpha = found; g.strokeStyle = c.green; g.lineWidth = 1.5; g.strokeRect((i % cols) * sx + 1, Math.floor(i / cols) * sy + 1, sx - 2, sy - 2); }
    }
    g.globalAlpha = 1;
  },
  /** The evidence board: pins and threads. d.off: it is being cleared, square by square; otherwise one thread ends in nothing. */
  threads(g, w, h, t, d, c) {
    const n = 11; const at = (i) => [w * (0.08 + 0.84 * ((i * 0.618) % 1)), h * (0.12 + 0.76 * rnd(i + 41))]; const gone = (i) => (d.off ? smooth((t - 3.5 - i * 0.55) / 0.8) : 0);
    g.lineWidth = 1.3; g.strokeStyle = c.red;
    for (let i = 1; i < n; i++) { const [ax, ay] = at(i); const [bx, by] = at(Math.floor(rnd(i + 5) * i)); const k = ease((t - 0.8 - i * 0.28) / 1.2); if (k <= 0) continue; g.globalAlpha = 0.6 * (1 - gone(i)); g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + (bx - ax) * k, ay + (by - ay) * k); g.stroke(); }
    if (!d.off) { const [ax, ay] = at(n - 1); const k = ease((t - 4.4) / 3); g.globalAlpha = 0.7; g.setLineDash([3, 5]); g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + (w * 1.02 - ax) * k, ay + h * 0.12 * k); g.stroke(); g.setLineDash([]); }
    for (let i = 0; i < n; i++) { const [x, y] = at(i); const k = clamp01((t - i * 0.28) * 3) * (1 - gone(i)); if (!k) continue; const q = Math.min(w, h) * 0.1; g.globalAlpha = k * 0.9; g.fillStyle = c.panel; g.fillRect(x - q * 0.7, y - q / 2, q * 1.4, q); g.strokeStyle = c.grid; g.strokeRect(x - q * 0.7, y - q / 2, q * 1.4, q); g.fillStyle = c.amber; g.beginPath(); g.arc(x, y - q * 0.36, 2.6, 0, TAU); g.fill(); g.strokeStyle = c.red; }
    g.globalAlpha = 1;
  },
};
