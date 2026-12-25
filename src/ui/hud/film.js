// Film-grade helpers shared by the HUD and the campaign screens: one grain tile for every overlay (tied to the
// renderer's own grain), number roll-ups, and the document-level "skin" a campaign is told in.
// CSP: the tile is a blob: image set through the CSSOM (img-src allows blob:); nothing inline.
import { h } from '../kit/dom.js';

let grainUrl = null;
/** Make the grain tile once and publish it as --film-grain-url. Safe without canvas (tests, old browsers). */
function ensureGrain() {
  if (grainUrl !== null || typeof document === 'undefined') return;
  grainUrl = '';
  try {
    const c = document.createElement('canvas'); c.width = c.height = 180; const g = c.getContext('2d'); if (!g) return;
    const img = g.createImageData(180, 180); const d = img.data; let s = 0x9e3779b9;
    for (let i = 0; i < d.length; i += 4) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; const v = 96 + ((s >>> 0) % 128); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    g.putImageData(img, 0, 0);
    c.toBlob((b) => { if (!b) return; grainUrl = URL.createObjectURL(b); document.documentElement.style.setProperty('--film-grain-url', `url("${grainUrl}")`); }, 'image/png');
  } catch { /* decoration only */ }
}
let watching = false;
/** Follow the player's "film grain" setting (and reduced motion): html[data-film-grain='off'] hides every overlay. */
export function watchGrain(app) {
  const apply = () => { try { document.documentElement.dataset.filmGrain = app.settings.get('grain') === false ? 'off' : 'on'; } catch { /* optional */ } };
  apply(); if (watching) return; watching = true;
  try { app.settings.onChange?.(() => apply()); } catch { /* optional */ }
}
/** A grain overlay element for a full-screen layer. */
export function FilmGrain() { ensureGrain(); return h('div', { class: 'film-grain', 'aria-hidden': 'true' }); }

/** Tell the page which story it is in (html[data-skin]); returns a function that restores the previous skin. */
export function setSkin(id) {
  const root = document.documentElement; const before = root.dataset.skin;
  if (id) root.dataset.skin = String(id); else delete root.dataset.skin;
  return () => { if (before) root.dataset.skin = before; else delete root.dataset.skin; };
}

const reduced = () => document.documentElement.dataset.motion === 'reduced';
/**
 * Roll a figure from one value to another (ease-out, `ms`), writing fmt(value) as text. Returns a cancel function.
 * One rAF loop per call; meant for a handful of headline figures, never for a table.
 */
export function rollNumber(el, from, to, { ms = 700, fmt = (v) => String(Math.round(v)) } = {}) {
  if (!el) return () => {};
  if (reduced() || document.hidden || !Number.isFinite(from) || !Number.isFinite(to) || from === to) { el.textContent = fmt(to); return () => {}; }
  let raf = 0; let t0 = 0; let off = false; el.classList.remove('is-rolled');
  const step = (now) => {
    if (off) return; if (!t0) t0 = now;
    const k = Math.min(1, (now - t0) / ms); const e = 1 - (1 - k) ** 3;
    const s = fmt(from + (to - from) * e); if (el.textContent !== s) el.textContent = s;
    if (k < 1) raf = requestAnimationFrame(step); else el.classList.add('is-rolled');
  };
  raf = requestAnimationFrame(step);
  return () => { off = true; cancelAnimationFrame(raf); el.textContent = fmt(to); };
}
