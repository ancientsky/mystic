// Night camera: an infrared picture of a tapped date palm. Run the night forward and every visit leaves its mark where the bat was.
import { h, T, announce } from '../../kit/dom.js';
import { Segmented, Slider } from '../../kit/controls.js';
import { icon } from '../../kit/icons.js';
import { fmtNum, tl, onLangChange } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, fade } from './canvas.js';

const PLACES = ['cut', 'stream', 'pot', 'near'];
const noise = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
/** Spread the recorded visits over the night. The totals are the record; the moments are not, and the exhibit says so. */
export function visitsOf(run, hours) {
  const r = noise(20040119); const [a, b] = hours; const from = a + (b - a) * 0.12; const to = b - (b - a) * 0.05; const out = [];
  for (const place of PLACES) for (let i = 0; i < (run.visits[place] ?? 0); i++) out.push({ place, t: from + (to - from) * (r() * 0.55 + r() * 0.45), x: r() * 2 - 1, y: r() * 2 - 1 });
  return out.sort((p, q) => p.t - q.t);
}
export const tallyAt = (list, t) => { const n = Object.fromEntries(PLACES.map((p) => [p, 0])); for (const v of list) if (v.t <= t) n[v.place]++; return n; };
const clock = (t) => { const m = Math.round((t % 24) * 60); return `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

export function NightCam(x) {
  const [from, to] = x.hours; const lists = x.runs.map((r) => visitsOf(r, x.hours)); let k = 0; let t = from; let raf = 0;
  const plot = Plot({ class: 'x-night-plot', label: T(() => tc('x.nightLabel')), paint(ctx, w, H, p) { picture(ctx, w, H, p, x.runs[k], lists[k], t, to); } });
  plot.canvas.tabIndex = -1; // the slider is the control
  const cells = {}; const tally = h('dl', { class: 'x-night-tally' }, PLACES.map((q) => h('div', { class: `is-${q}` }, h('dt', null, C(`x.cam.${q}`)), (cells[q] = h('dd', { class: 'num' })))));
  const fill = () => { const n = tallyAt(lists[k], t); for (const q of PLACES) cells[q].textContent = x.runs[k].visits[q] === undefined ? '–' : fmtNum(n[q]); };
  const show = () => { fill(); plot.redraw(); };
  const say = () => { const n = tallyAt(lists[k], t); announce(PLACES.filter((q) => x.runs[k].visits[q] !== undefined).map((q) => `${tc(`x.cam.${q}`)}: ${fmtNum(n[q])}`).join(', ')); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; face(); };
  const slider = Slider({ label: C('x.nightTime'), value: from, min: from, max: to, step: 1 / 12, format: clock, onInput: (v) => { stop(); t = v; show(); }, onChange: say });
  const word = h('span'); const mark = h('span', { 'aria-hidden': 'true', class: 'x-night-mark' });
  const btn = h('button', { type: 'button', class: 'x-tool-btn', on: { click: () => (raf ? stop() : play()) } }, mark, word);
  function face() { mark.replaceChildren(icon(raf ? 'pause' : 'play')); word.textContent = tc(raf ? 'x.nightPause' : 'x.nightPlay'); }
  function play() {
    if (t >= to - 0.01) t = from;
    if (document.documentElement.dataset.motion === 'reduced') { t = to; slider.set(t); show(); say(); return; }
    let last = performance.now(); const pace = (to - from) / 9000; // the whole night in nine seconds
    const frame = (now) => { t = Math.min(to, t + Math.min(100, now - last) * pace); last = now; slider.set(t); show(); if (t >= to) { stop(); say(); } else raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame); face();
  }
  const seg = Segmented({ label: C('x.nightTree'), class: 'segmented-sm', value: '0', onChange: (v) => { k = Number(v); show(); say(); }, options: x.runs.map((r, i) => ({ value: String(i), label: L(r.label) })) });
  const off = onLangChange(() => { face(); fill(); }); face(); fill();
  const el = h('div', { class: 'x-night' }, h('div', { class: 'x-tools' }, seg, h('div', { class: 'x-night-time' }, btn, slider)), h('div', { class: 'x-night-view' }, plot, tally), x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { cancelAnimationFrame(raf); raf = 0; off(); plot.destroy(); seg.destroy?.(); } };
}

/** The tree, the marks left so far, and whichever bats are there at this moment. */
function picture(ctx, w, H, p, run, list, t, end) {
  const u = Math.min(H / 300, w / 330); const cx = w * 0.42; const X = (v) => cx + v * u; const Y = (v) => H / 2 + (v - 150) * u;
  const dawn = Math.max(0, (t - (end - 1.2)) / 1.2);
  const sky = ctx.createRadialGradient(cx, H * 0.45, 10, cx, H * 0.45, Math.max(w, H) * 0.75); sky.addColorStop(0, fade(p.ink, 0.13 + dawn * 0.1)); sky.addColorStop(1, fade(p.ink, 0.02 + dawn * 0.08)); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, H);
  ctx.lineCap = 'round';
  // crown
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (1.02 + (i / 14) * 0.96); const len = (118 + (i % 3) * 16) * u; const ex = X(0) + Math.cos(a) * len; const ey = Y(52) + Math.sin(a) * len * 0.62 + Math.abs(Math.cos(a)) * 34 * u; const mx = X(0) + Math.cos(a) * len * 0.5; const my = Y(52) + Math.sin(a) * len * 0.72;
    ctx.strokeStyle = fade(p.ink2, 0.34); ctx.lineWidth = 1.6 * u; ctx.beginPath(); ctx.moveTo(X(0), Y(56)); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
    ctx.lineWidth = 0.9 * u; ctx.strokeStyle = fade(p.ink2, 0.22); ctx.beginPath();
    for (let j = 2; j < 11; j++) { const s = j / 11; const bx = (1 - s) ** 2 * X(0) + 2 * (1 - s) * s * mx + s * s * ex; const by = (1 - s) ** 2 * Y(56) + 2 * (1 - s) * s * my + s * s * ey; const d = 15 * u * (1 - s * 0.5); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * d * 0.5 - 2 * u, by + d); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * d, by - d * 0.35); }
    ctx.stroke();
  }
  // trunk, with the scars of earlier years
  const g = ctx.createLinearGradient(X(-27), 0, X(27), 0); g.addColorStop(0, fade(p.ink2, 0.16)); g.addColorStop(0.45, fade(p.ink2, 0.52)); g.addColorStop(1, fade(p.ink2, 0.14)); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(X(-22), Y(50)); ctx.lineTo(X(22), Y(50)); ctx.lineTo(X(27), H); ctx.lineTo(X(-27), H); ctx.fill();
  ctx.strokeStyle = fade(p.paper, 0.55); ctx.lineWidth = 1.2 * u; for (let y = 62; Y(y) < H; y += 11) { ctx.beginPath(); ctx.moveTo(X(-25), Y(y)); ctx.quadraticCurveTo(X(0), Y(y + 7), X(25), Y(y)); ctx.stroke(); }
  // shaved face, tap, running sap, pot
  ctx.fillStyle = fade(p.ink, 0.86); ctx.beginPath(); ctx.moveTo(X(-18), Y(84)); ctx.lineTo(X(20), Y(84)); ctx.lineTo(X(8), Y(128)); ctx.lineTo(X(0), Y(140)); ctx.lineTo(X(-9), Y(128)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = p.ink; ctx.lineWidth = 2.4 * u; ctx.beginPath(); ctx.moveTo(X(0), Y(138)); ctx.lineTo(X(1), Y(158)); ctx.stroke();
  ctx.strokeStyle = fade(p.ink2, 0.95); ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.moveTo(X(0), Y(160)); ctx.lineTo(X(24), Y(172)); ctx.stroke();
  const drip = (t * 7) % 1; ctx.fillStyle = p.ink; ctx.beginPath(); ctx.arc(X(25), Y(175 + drip * 15), 1.8 * u, 0, 7); ctx.fill();
  ctx.strokeStyle = fade(p.ink2, 0.8); ctx.lineWidth = 1.4 * u; ctx.beginPath(); ctx.moveTo(X(-20), Y(178)); ctx.lineTo(X(13), Y(197)); ctx.stroke();
  ctx.fillStyle = fade(p.ink2, 0.78); ctx.beginPath(); ctx.moveTo(X(14), Y(194)); ctx.lineTo(X(40), Y(194)); ctx.bezierCurveTo(X(38), Y(203), X(58), Y(212), X(54), Y(236)); ctx.bezierCurveTo(X(50), Y(254), X(4), Y(254), X(0), Y(236)); ctx.bezierCurveTo(X(-3), Y(212), X(16), Y(203), X(14), Y(194)); ctx.fill();
  ctx.fillStyle = fade(p.paper, 0.8); ctx.beginPath(); ctx.ellipse(X(27), Y(194), 13 * u, 3.4 * u, 0, 0, 7); ctx.fill();
  if (run.skirt) skirt(ctx, X, Y, u, p);
  const spot = (v) => ({ cut: [X(v.x * 15), Y(104 + v.y * 15)], stream: [X(v.x * 3), Y(149 + v.y * 7)], pot: [X(27 + v.x * 10), Y(194)], near: [X((v.x < 0 ? -1 : 1) * (62 + Math.abs(v.x) * 76)), Y(118 + v.y * 74)] })[v.place];
  const past = list.filter((v) => v.t <= t);
  for (const v of past) { const [a, b] = spot(v); ctx.fillStyle = fade(v.place === 'near' ? p.ink2 : p.accent, v.place === 'near' ? 0.4 : 0.5); ctx.beginPath(); ctx.arc(a, b, (v.place === 'near' ? 1.6 : 2.7) * u, 0, 7); ctx.fill(); }
  // no more than three bats at a time, or nothing can be read
  for (const v of past.filter((q) => t - q.t < 0.2).slice(-3)) { const [a, b] = spot(v); if (v.place === 'near') flying(ctx, a, b, u, p, t * 9 + v.x * 5); else hanging(ctx, a, b, u, p, v.x < 0 ? -1 : 1); }
  // names (the tally repeats them, so a narrow picture goes without) and the camera's own stamp
  ctx.font = p.type(12.5, 600); ctx.textAlign = 'left'; const lx = Math.min(X(78), w - p.px(92));
  const name = (key, fx, fy, ty) => { ctx.strokeStyle = fade(p.ink, 0.4); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(lx - p.px(5), ty); ctx.stroke(); ctx.fillStyle = p.ink; ctx.fillText(tc(`x.cam.${key}`), lx, ty); };
  if (lx >= X(66)) { name('cut', X(17), Y(100), Y(88)); name('stream', X(3), Y(150), Y(142)); name('pot', X(50), Y(218), Y(212)); }
  ctx.font = p.type(12.5, 700); ctx.fillStyle = fade(p.ink, 0.85); ctx.fillText(`IR  ${clock(t)}`, p.px(10), p.px(14));
}
function skirt(ctx, X, Y, u, p) {
  const top = 74; const foot = 216; const half = (y) => 27 + ((y - top) / (foot - top)) * 27; const mid = (y) => ((y - top) / (foot - top)) * 17;
  ctx.fillStyle = fade(p.good, 0.34); ctx.beginPath(); ctx.moveTo(X(-half(top)), Y(top)); ctx.lineTo(X(half(top)), Y(top)); ctx.lineTo(X(mid(foot) + half(foot)), Y(foot)); ctx.lineTo(X(mid(foot) - half(foot)), Y(foot)); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = fade(p.good, 0.85); ctx.lineWidth = 1.5 * u;
  for (let i = 0; i <= 12; i++) { const s = (i / 12) * 2 - 1; ctx.beginPath(); ctx.moveTo(X(s * half(top)), Y(top)); ctx.lineTo(X(mid(foot) + s * half(foot)), Y(foot)); ctx.stroke(); }
  for (let y = top; y <= foot; y += 20) { ctx.beginPath(); ctx.moveTo(X(mid(y) - half(y)), Y(y)); ctx.quadraticCurveTo(X(mid(y)), Y(y + 6), X(mid(y) + half(y)), Y(y)); ctx.stroke(); }
}
function eyes(ctx, a, b, u, p, gap) { ctx.fillStyle = p.ink; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(a + s * gap * u, b, 1.5 * u, 0, 7); ctx.fill(); } }
/** Clinging to the trunk, head down towards the sap. */
function hanging(ctx, a, b, u, p, side) {
  const X = (v) => a + v * u * side; const Y = (v) => b + v * u; ctx.fillStyle = p.paper; ctx.strokeStyle = fade(p.ink, 0.75); ctx.lineWidth = 1.2 * u;
  ctx.beginPath(); ctx.moveTo(X(4), Y(-3)); ctx.bezierCurveTo(X(-4), Y(-12), X(2), Y(-34), X(14), Y(-40)); ctx.bezierCurveTo(X(34), Y(-36), X(40), Y(-14), X(27), Y(4)); ctx.bezierCurveTo(X(22), Y(-3), X(16), Y(0), X(13), Y(3)); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(X(6), Y(-1), 6.5 * u, 5.5 * u, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(9), Y(-5)); ctx.lineTo(X(13), Y(-11)); ctx.lineTo(X(13), Y(-3)); ctx.fill(); ctx.stroke(); eyes(ctx, X(5), Y(-2), u, p, 2.2);
}
function flying(ctx, a, b, u, p, beat) {
  const X = (v) => a + v * u; const Y = (v) => b + v * u; const f = Math.sin(beat) * 11; ctx.fillStyle = p.paper; ctx.strokeStyle = fade(p.ink, 0.7); ctx.lineWidth = 1.2 * u;
  ctx.beginPath(); ctx.moveTo(X(0), Y(-4)); ctx.quadraticCurveTo(X(16), Y(-16 - f), X(38), Y(-6 - f)); ctx.quadraticCurveTo(X(30), Y(-1 - f * 0.5), X(27), Y(6 - f * 0.4)); ctx.quadraticCurveTo(X(17), Y(0), X(12), Y(8)); ctx.quadraticCurveTo(X(5), Y(5), X(0), Y(10));
  ctx.quadraticCurveTo(X(-5), Y(5), X(-12), Y(8)); ctx.quadraticCurveTo(X(-17), Y(0), X(-27), Y(6 - f * 0.4)); ctx.quadraticCurveTo(X(-30), Y(-1 - f * 0.5), X(-38), Y(-6 - f)); ctx.quadraticCurveTo(X(-16), Y(-16 - f), X(0), Y(-4)); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(X(0), Y(-5), 4.6 * u, 4.4 * u, 0, 0, 7); ctx.fill(); ctx.stroke(); eyes(ctx, X(0), Y(-5), u, p, 1.9);
}
