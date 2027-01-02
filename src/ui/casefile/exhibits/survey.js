// Telephone survey: the player dials homes, each person answered for becomes a dot, and the estimate settles as the sample grows.
import { h, T, announce } from '../../kit/dom.js';
import { fmtNum, onLangChange } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';
import { Plot, fade } from './canvas.js';

const noise = (seed) => { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
/** The homes in the order they pick up, each a list of 1 (ill) and 0. Totals are the record; who lives where is not, and the exhibit says so. */
export function homesOf(x) {
  const r = noise(19930428); const size = Array(x.homes).fill(1); for (let left = x.people - x.homes; left > 0;) { const i = Math.floor(r() * x.homes); if (size[i] < Math.max(7, Math.ceil(x.people / x.homes))) { size[i]++; left--; } }
  const people = Array.from({ length: x.people }, (_, i) => (i < x.ill ? 1 : 0)); for (let i = people.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [people[i], people[j]] = [people[j], people[i]]; }
  let at = 0; return size.map((n) => people.slice(at, (at += n)));
}
/** Share rounded to a whole per cent before it is multiplied; 95% range with no allowance for people sharing a home. */
export function estimate(x, n, ill) {
  if (!n) return null; const q = ill / n; const e = 1.96 * Math.sqrt((q * (1 - q)) / n); const pct = (v) => Math.round(Math.min(1, Math.max(0, v)) * 100); const all = (v) => Math.round((pct(v) * x.population) / 1e5) * 1000;
  return { pct: pct(q), total: all(q), lo: all(q - e), hi: all(q + e), net: Math.max(0, all(q) - x.usual) };
}

export function Survey(x) {
  const homes = homesOf(x); const flat = homes.flat(); let done = 0; let goal = 0; let raf = 0; const upTo = [0]; for (const o of homes) upTo.push(upTo.at(-1) + o.length);
  const plot = Plot({ class: 'x-survey-plot', label: C('x.svLabel'), paint(ctx, w, H, p) {
    let cell = Math.sqrt((w * H) / x.people); while (cell > 1 && Math.ceil(x.people / Math.floor(w / cell)) * cell > H) cell -= 0.1;
    const cols = Math.floor(w / cell); const n = upTo[done];
    for (let i = 0; i < x.people; i++) { const on = i < n; ctx.fillStyle = !on ? p.faint : flat[i] ? p.accent : fade(p.ink2, 0.55); ctx.beginPath(); ctx.arc(((i % cols) + 0.5) * cell, (Math.floor(i / cols) + 0.5) * cell, cell * (on && flat[i] ? 0.42 : 0.28), 0, 7); ctx.fill(); }
  } });
  plot.canvas.tabIndex = -1; // the buttons are the control
  const cells = {}; const KEYS = ['homes', 'people', 'ill', 'rate', 'est', 'net']; const range = h('small');
  const tally = h('dl', { class: 'x-survey-tally' }, KEYS.map((q) => h('div', { class: `is-${q}` }, h('dt', null, C(`x.sv.${q}`)), h('dd', null, (cells[q] = h('span')), q === 'est' && range))));
  const fill = () => {
    const n = upTo[done]; const ill = flat.slice(0, n).reduce((a, b) => a + b, 0); const e = estimate(x, n, ill); const v = { homes: fmtNum(done), people: fmtNum(n), ill: fmtNum(ill), rate: e ? `${fmtNum(e.pct)}%` : '–', est: e ? fmtNum(e.total) : '–', net: e ? fmtNum(e.net) : '–' };
    for (const q of KEYS) cells[q].textContent = v[q]; range.textContent = e ? tc('x.svRange', { lo: fmtNum(e.lo), hi: fmtNum(e.hi) }) : ''; for (const b of more) b.disabled = goal >= x.homes; again.disabled = !done; plot.redraw();
  };
  const say = () => announce(KEYS.map((q) => `${tc(`x.sv.${q}`)}: ${cells[q].textContent}`).join(', '));
  const run = () => { raf = 0; done = Math.min(goal, done + Math.max(1, Math.ceil((goal - done) / 14))); fill(); if (done < goal) raf = requestAnimationFrame(run); else say(); };
  const dial = (n) => { goal = Math.min(x.homes, goal + n); if (document.documentElement.dataset.motion === 'reduced') { cancelAnimationFrame(raf); raf = 0; done = goal; fill(); say(); } else if (!raf) raf = requestAnimationFrame(run); };
  const btn = (label, fn) => h('button', { type: 'button', class: 'x-tool-btn', on: { click: fn } }, h('span', null, label));
  const more = [...[1, 20].map((n) => btn(T(() => tc('x.dial', { n: fmtNum(n) })), () => dial(n))), btn(C('x.dialAll'), () => dial(x.homes))];
  const again = btn(C('x.dialAgain'), () => { cancelAnimationFrame(raf); raf = 0; done = goal = 0; fill(); });
  const off = onLangChange(fill); fill();
  const el = h('div', { class: 'x-survey' }, h('div', { class: 'x-tools' }, more, again), h('div', { class: 'x-survey-view' }, plot, tally), x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { cancelAnimationFrame(raf); raf = 0; off(); plot.destroy(); } };
}
