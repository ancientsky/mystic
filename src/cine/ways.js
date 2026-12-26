// The way it came: one line drawn over the turning planet, by whatever carried it. d: { pts: [[lat, lon]…], project, kind: 'flight'|'sea'|'bird'|'cargo',
// secs, wait, from, to, font }. The marker is a sign, never a real carrier. Same signature as pictures.js.
import { TAU, c01, smooth, glow } from './pictures.js';

const V = ([lat, lon]) => { const a = (lat * Math.PI) / 180; const b = (lon * Math.PI) / 180; return [Math.cos(a) * Math.cos(b), Math.cos(a) * Math.sin(b), Math.sin(a)]; };
const LL = ([x, y, z]) => [(Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI, (Math.atan2(y, x) * 180) / Math.PI];
const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
const slerp = (a, b, u) => { const o = angle(a, b) || 1e-4; const s = Math.sin(o) || 1e-4; return a.map((v, i) => (Math.sin((1 - u) * o) * v + Math.sin(u * o) * b[i]) / s); };
/** `n` + 1 points along a chain of great circles, evenly spaced, with the corners rounded off. */
export function trace(pts, n = 90) {
  const p = pts.map(V); if (p.length < 2) return pts.slice(); const len = p.slice(1).map((q, i) => angle(p[i], q)); const total = len.reduce((a, x) => a + x, 0) || 1;
  const at = (u) => { let d = c01(u) * total; for (let i = 0; i < len.length; i++) { if (d <= len[i] || i === len.length - 1) return slerp(p[i], p[i + 1], len[i] ? Math.min(1, d / len[i]) : 0); d -= len[i]; } return p.at(-1); };
  return Array.from({ length: n + 1 }, (_, i) => { const u = i / n; const e = p.length > 2 ? 0.05 * Math.min(1, u * 8, (1 - u) * 8) : 0; const a = at(u - e); const b = at(u); const c = at(u + e); const m = a.map((x, k) => x + b[k] * 2 + c[k]); const l = Math.hypot(...m) || 1; return LL(m.map((x) => x / l)); });
}
/** Length of the way as an angle in degrees: how far the camera has to stand back. */
export const spanDeg = (pts) => (angle(V(pts[0]), V(pts.at(-1))) * 180) / Math.PI;
const HUE = { flight: '255,206,150', sea: '130,206,255', bird: '226,234,240', cargo: '170,236,206' };
const MARK = {
  flight(g, s) { g.beginPath(); g.moveTo(13 * s, 0); g.quadraticCurveTo(9 * s, -2.4 * s, 3 * s, -2.1 * s); g.lineTo(-4 * s, -12 * s); g.lineTo(-7 * s, -12 * s); g.lineTo(-3.5 * s, -2 * s); g.lineTo(-9 * s, -1.5 * s); g.lineTo(-12 * s, -5.4 * s); g.lineTo(-14 * s, -5.4 * s); g.lineTo(-12 * s, 0); g.lineTo(-14 * s, 5.4 * s); g.lineTo(-12 * s, 5.4 * s); g.lineTo(-9 * s, 1.5 * s); g.lineTo(-3.5 * s, 2 * s); g.lineTo(-7 * s, 12 * s); g.lineTo(-4 * s, 12 * s); g.lineTo(3 * s, 2.1 * s); g.quadraticCurveTo(9 * s, 2.4 * s, 13 * s, 0); g.fill(); },
  sea(g, s) { g.beginPath(); g.moveTo(14 * s, 0); g.quadraticCurveTo(8 * s, -4.4 * s, -11 * s, -4 * s); g.lineTo(-11 * s, 4 * s); g.quadraticCurveTo(8 * s, 4.4 * s, 14 * s, 0); g.fill(); g.fillStyle = 'rgba(10,22,34,.8)'; g.fillRect(-9 * s, -2.4 * s, 5 * s, 4.8 * s); for (let i = 0; i < 3; i++) g.fillRect((-2 + i * 3.6) * s, -2.4 * s, 2.6 * s, 4.8 * s); },
  cargo(g, s) { g.beginPath(); g.rect(-7 * s, -7 * s, 14 * s, 14 * s); g.fill(); g.fillStyle = 'rgba(8,28,24,.75)'; g.fillRect(-7 * s, -0.7 * s, 14 * s, 1.4 * s); g.fillRect(-0.7 * s, -7 * s, 1.4 * s, 14 * s); },
  // a skein: each bird rides beside the one before it, and none of them keeps time with the others
  bird(g, s, t) { g.lineWidth = 1.5 * s; g.lineCap = 'round'; for (let i = 0; i < 13; i++) { const k = Math.ceil(i / 2); const side = i % 2 ? 1 : -1; const x = -k * 6.4 * s + Math.sin(t * 1.3 + i) * s; const y = side * k * 5 * s + Math.cos(t * 1.1 + i * 2) * s; const f = Math.sin(t * 9 + i * 1.7) * 2; g.beginPath(); g.moveTo(x - 2.6 * s, y - 4.4 * s - f * s * 0.4); g.quadraticCurveTo(x + 0.6 * s, y - 2 * s, x + 1.4 * s, y); g.quadraticCurveTo(x + 0.6 * s, y + 2 * s, x - 2.6 * s, y + 4.4 * s + f * s * 0.4); g.stroke(); } },
};
export const WAYS = {
  way(g, w, h, t, d) {
    if (!d.project || !(d.pts?.length > 1)) return; const kind = MARK[d.kind] ? d.kind : 'flight'; const hue = HUE[kind]; const s = Math.min(w, h) / 560; const top = ((typeof innerHeight === 'number' ? innerHeight : h) - h) / 2; const line = (d.line ??= trace(d.pts)); const n = line.length - 1; const u = c01((t - (d.wait ?? 1)) / (d.secs ?? 9)); const k = smooth(u);
    const P = line.map(([lat, lon]) => { const p = d.project(lat, lon); return p?.visible ? [p.x, p.y - top] : null; }); const upto = k * n; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    // the night goes down a stop, so that one thread can be seen in it
    g.fillStyle = `rgba(3,7,16,${0.42 * smooth(t / 1.4)})`; g.fillRect(0, 0, w, h);
    const draw = (off = 0) => { g.beginPath(); let pen = false; const end = Math.floor(upto); for (let i = 0; i <= end + 1 && i <= n; i++) { let p = P[i]; if (i > upto) { const q = P[i - 1]; const f = upto - Math.floor(upto); p = p && q ? [q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f] : null; } if (!p) { pen = false; continue; } const wob = off ? Math.sin(i * 0.19 + off * 2.2) * off * 5 * s * Math.sin((i / n) * Math.PI) : 0; if (pen) g.lineTo(p[0] + wob, p[1] - wob * 0.6); else g.moveTo(p[0] + wob, p[1] - wob * 0.6); pen = true; } g.stroke(); };
    if (kind === 'bird') for (const off of [-2, -1, 1, 2]) { g.strokeStyle = `rgba(${hue},.2)`; g.lineWidth = 1.2 * s; draw(off); } if (kind === 'sea') g.setLineDash?.([7 * s, 6 * s]);
    g.strokeStyle = `rgba(${hue},.15)`; g.lineWidth = 10 * s; draw(); g.strokeStyle = `rgba(${hue},.9)`; g.lineWidth = 2.5 * s; draw(); g.setLineDash?.([]);
    const i0 = Math.min(n - 1, Math.floor(upto)); const a = P[i0]; const b = P[i0 + 1]; if (a && b && u > 0 && u < 1) { const f = upto - i0; const x = a[0] + (b[0] - a[0]) * f; const y = a[1] + (b[1] - a[1]) * f; glow(g, x, y, 34 * s, hue, 0.5); g.save(); g.translate(x, y); if (kind !== 'cargo') g.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); g.fillStyle = 'rgba(255,250,240,.98)'; g.strokeStyle = 'rgba(255,250,240,.98)'; MARK[kind](g, (kind === 'bird' ? 0.95 : 1.45) * s, t); g.restore(); }
    // where it began, where it lands
    const dot = (p, name, age, right) => { if (!p || age < 0) return; const al = c01(age * 2); glow(g, p[0], p[1], (14 + 34 * Math.exp(-age * 1.4)) * s, hue, 0.75 * al); g.fillStyle = `rgba(255,248,238,${al})`; g.beginPath(); g.arc(p[0], p[1], 3.2 * s, 0, TAU); g.fill(); if (age < 3) { g.strokeStyle = `rgba(${hue},${0.7 * (1 - age / 3)})`; g.lineWidth = 1.4 * s; g.beginPath(); g.arc(p[0], p[1], (6 + age * 22) * s, 0, TAU); g.stroke(); } if (!name) return; g.font = `600 ${Math.round(19 * s)}px ${d.font ?? 'serif'}`; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.95)'; g.shadowBlur = 9 * s; const nw = g.measureText?.(name)?.width ?? 0; const flip = right ? p[0] - 14 * s - nw > 8 : p[0] + 14 * s + nw > w - 8; g.fillText(name, flip ? p[0] - 14 * s - nw : p[0] + 14 * s, p[1] - 14 * s); g.shadowBlur = 0; };
    dot(P[0], d.from, t - 0.3, false); dot(P[n], d.to, t - (d.wait ?? 1) - (d.secs ?? 9), false); g.restore();
  },
};
export const WAY_KINDS = Object.keys(MARK);
