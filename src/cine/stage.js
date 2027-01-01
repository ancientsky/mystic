// The cinematic overlay: black plate, title cards, datelines, captions, lower thirds, data inserts, skip control.
import { h, T, svg, setText, animate } from '../ui/kit/dom.js';
import { cssColor } from '../ui/kit/chart.js';
import { emblem } from '../ui/kit/icons.js';
import { uiSound } from '../ui/kit/sound.js';
import { INSERTS as CHARTS } from './inserts.js';
import { PICTURES } from './pictures.js';
import { ROOMS } from './rooms.js';
import { PEOPLE } from './people.js';
import { WAYS } from './ways.js';

const INSERTS = { ...CHARTS, ...PICTURES, ...ROOMS, ...PEOPLE, ...WAYS };

const palette = () => ({
  cyan: cssColor('--cyan'), amber: cssColor('--amber'), red: cssColor('--red'), green: cssColor('--green'), ink2: cssColor('--ink-2'), ink3: cssColor('--ink-3'),
  grid: 'rgba(160,200,235,.28)', panel: 'rgba(16,30,52,.85)', warm: '#ffdcae', magenta: '#ff6ad5',
});
const isCjk = (s) => /[\u3040-\u30ff\u3400-\u9fff]/.test(s);

export function createStage(app, { onSkip, onNext, skippable = true } = {}) {
  const reduced = () => !!app.settings?.isReducedMotion?.();
  const black = h('div', { class: 'cine-black is-on' });
  const flash = h('div', { class: 'cine-flash' });
  const leak = h('div', { class: 'cine-leak' }, h('i'), h('i'));
  const layer = h('div', { class: 'cine-layer' });
  const ring = svg('circle', { cx: 12, cy: 12, r: 9.5, class: 'cine-ring-arc', pathLength: 1 });
  const skip = h('button', { type: 'button', class: 'cine-skip', 'aria-label': T('cine.ui.skip') },
    h('span', { class: 'cine-skip-key' }, svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('circle', { cx: 12, cy: 12, r: 9.5, class: 'cine-ring-track' }), ring)),
    h('span', null, T('cine.ui.skipHint')));
  const el = h('div', { class: 'cine-stage', role: 'region', 'aria-label': T('cine.ui.region') }, leak, black, layer, flash, skippable && skip);
  (app.ui?.root ?? document.getElementById('ui-root') ?? document.body).append(el);
  const live = new Set(); // { el, slot, tick?, out? }
  let pal = palette();

  // --- skipping: Esc at once, or press and hold anywhere
  let holdT = -1; let hintT = 0; let holdKey = false;
  const HOLD = 0.75;
  const showHint = () => { hintT = 3.2; skip.classList.add('is-on'); };
  const startHold = () => { if (holdT < 0) holdT = 0; showHint(); };
  const endHold = () => { holdT = -1; ring.style.strokeDashoffset = '1'; };
  const onKey = (ev) => {
    if (!skippable) return;
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); onSkip?.(); return; }
    if (ev.key === 'ArrowRight') { ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) onNext?.(); return; }
    if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); ev.stopImmediatePropagation(); if (!ev.repeat) { holdKey = true; startHold(); } return; }
    if (ev.key.length === 1 || ev.key.startsWith('Arrow')) ev.stopImmediatePropagation(); // no game shortcuts under a cutscene
    showHint();
  };
  const onKeyUp = (ev) => { if (holdKey && (ev.key === ' ' || ev.key === 'Enter')) { holdKey = false; endHold(); } };
  window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKeyUp, true);
  el.addEventListener('pointerdown', (ev) => { if (skippable && !ev.button) startHold(); });
  el.addEventListener('pointermove', () => { if (skippable) showHint(); });
  for (const e of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(e, endHold);
  el.addEventListener('contextmenu', (ev) => ev.preventDefault());
  // A screen-reader or keyboard "click" arrives without a held pointer.
  skip.addEventListener('click', (ev) => { if (ev.detail === 0) onSkip?.(); });

  const add = (slot, node, extra = {}) => {
    for (const x of live) if (x.slot === slot) remove(x);
    layer.append(node); const item = { el: node, slot, ...extra }; live.add(item); return item;
  };
  function remove(item) {
    if (!live.delete(item)) return;
    item.el.classList.add('is-leaving'); const gone = () => item.el.remove();
    animate(item.el, [{ opacity: getComputedStyle(item.el).opacity }, { opacity: 0 }], { duration: 480, fill: 'forwards' }).then(gone, gone);
  }
  const lines = (s) => String(s).split('\n').map((p, i) => [i ? h('br') : null, p]);

  const api = {
    el, reduced,
    clear(slot) { for (const x of [...live]) if (!slot || x.slot === slot) remove(x); },
    /** Plate to black (true), clear (false), or a partial dim 0..1. */
    black(v, seconds = 1.1) { black.style.transitionDuration = `${reduced() ? Math.min(0.4, seconds) : seconds}s`; void black.offsetWidth; black.style.opacity = String(v === true ? 1 : v === false ? 0 : v); },
    flash(color = '#fff', strength = 0.5) { if (reduced()) return; flash.style.background = color; animate(flash, [{ opacity: strength }, { opacity: 0 }], { duration: 900, easing: 'ease-out' }); },
    /** A light leak drifting through the gate: warm | cold | amber; 0 or false ends it. CSS only, so it costs nothing on the GPU tiers. */
    leak(tone, amount = 0.5) { leak.className = `cine-leak${tone ? ` is-on is-${tone}` : ''}`; leak.style.setProperty('--leak', String(tone ? amount : 0)); },
    /** A name card in the manner of an opening credit: the role small, the name large. Places alternate around the frame. */
    card({ role, name, place = 'bl', style = 'film' }) {
      add('card', h('div', { class: ['cine-card', `at-${place}`, `cine-card-${style}`, isCjk(`${name}`) && 'is-cjk'] }, role && h('p', { class: 'cine-card-role' }, role), h('p', { class: 'cine-card-name' }, lines(name))));
    },
    /** A terse intertitle, set like a silent film: one thought in the middle of the frame. `size`: 'lg' for the hard cuts of a trailer. */
    inter({ text, sub, size = 'md', tone }) {
      if (!text) return;
      add('inter', h('div', { class: ['cine-inter', `cine-inter-${size}`, tone && `cine-tone-${tone}`, isCjk(`${text}`) && 'is-cjk', String(text).length > (isCjk(`${text}`) ? 16 : 40) && 'is-long'] }, h('p', null, lines(text)), sub && h('small', null, lines(sub))));
    },
    /** Main title card. tone colours the hairline; `style`: 'epic' | 'plain' | 'elegy'. */
    title({ kicker, text, sub, tone, style = 'epic', logo = false }) {
      const s = String(text ?? ''); const len = isCjk(s) ? s.length * 1.9 : s.length;
      const node = h('div', { class: ['cine-title', `cine-title-${style}`, tone && `cine-tone-${tone}`, len > 34 && 'is-long', len > 20 && len <= 34 && 'is-mid', isCjk(s) && 'is-cjk'] },
        logo && emblem({ class: 'cine-emblem', animated: !reduced() }),
        kicker && h('p', { class: 'cine-kicker' }, kicker), h('h2', { class: 'cine-title-text' }, h('span', null, lines(s))), h('i', { class: 'cine-rule' }), sub && h('p', { class: 'cine-sub' }, lines(sub)));
      add('title', node);
    },
    /** Location and time, typed. rows: string[] — first row is the place. */
    dateline({ rows, slot = 'dateline', place = 'tl' }) {
      const out = rows.filter(Boolean).map((r, i) => ({ full: String(r), el: h(i ? 'span' : 'b', { 'aria-hidden': 'true' }) }));
      const total = out.reduce((a, r) => a + r.full.length, 0); const rate = out.some((r) => isCjk(r.full)) ? 20 : 30; let shown = -1;
      const node = h('div', { class: ['cine-dateline', `at-${place}`] }, h('span', { class: 'sr-only' }, rows.filter(Boolean).join(', ')), out.map((r) => h('div', null, r.el)));
      add(slot, node, { tick(t) {
        const n = reduced() ? total : Math.min(total, Math.floor(t * rate)); if (n === shown) return; if (n < total && n % 2 === 0) uiSound('typewriter'); shown = n;
        let left = n; for (const r of out) { r.el.textContent = r.full.slice(0, Math.max(0, left)); r.el.classList.toggle('is-typing', left > 0 && left < r.full.length); left -= r.full.length; }
      } });
    },
    /** Lower third. */
    lower({ kicker, text, sub, tone, place = 'bl' }) { add(`lower-${place}`, h('div', { class: ['cine-lower', `at-${place}`, tone && `cine-tone-${tone}`] }, kicker && h('p', { class: 'cine-kicker' }, kicker), h('p', { class: 'cine-lower-text' }, text), sub && h('p', { class: 'cine-sub' }, sub))); },
    /** Large quiet prose in the middle of the frame. */
    quote({ text, tone, place = 'center' }) { add('quote', h('p', { class: ['cine-quote', `at-${place}`, tone && `cine-tone-${tone}`, isCjk(String(text)) && 'is-cjk'] }, lines(text))); },
    /** Big counting number. */
    counter({ value, from = 0, label, format, seconds = 3, tone, place = 'center', sub }) {
      const num = h('span', { class: 'cine-counter-num' }); num.textContent = format(from);
      const node = h('div', { class: ['cine-counter', `at-${place}`, tone && `cine-tone-${tone}`] }, label && h('p', { class: 'cine-kicker' }, label), num, sub && h('p', { class: 'cine-sub' }, sub));
      let last; add(`counter-${place}`, node, { tick(t) { const k = reduced() ? 1 : Math.min(1, t / seconds); const e = 1 - (1 - k) ** 4; const s = format(k === 1 ? value : from + (value - from) * e); if (s !== last) { num.textContent = s; last = s; } } });
    },
    /** Data insert: kind from inserts.js with an optional caption and legend. */
    insert({ kind, data = {}, place = 'center', caption, legend, size = 'md' }) {
      const draw = INSERTS[kind]; if (!draw) return;
      const canvas = h('canvas', { class: 'cine-insert-canvas', 'aria-hidden': 'true' });
      const node = h('figure', { class: ['cine-insert', `at-${place}`, `cine-insert-${size}`] }, caption && h('figcaption', { class: 'cine-kicker' }, caption), canvas,
        legend && h('div', { class: 'cine-legend' }, legend.map((x) => h('span', null, h('i', { class: ['cine-key', `cine-key-${x.color}`, x.dash && 'is-dash'] }), x.label))));
      let g; let w = 0; let hh = 0; let dpr = 0; let frozen = false;
      add(`insert-${place}`, node, { tick(t) {
        const d = Math.min(2, devicePixelRatio || 1); const fresh = !g || canvas.clientWidth !== w || canvas.clientHeight !== hh || d !== dpr;
        if (frozen && !fresh && reduced()) return;   // a still picture is drawn again only when its frame changes
        if (fresh) { w = canvas.clientWidth; hh = canvas.clientHeight; dpr = d; canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, hh * dpr); g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); }
        g.clearRect(0, 0, w, hh); draw(g, w, hh, reduced() ? data.still ?? 30 : t, data, pal); frozen = reduced() && !!w && !data.project;
      } });
    },
    /** Known / unknown dossier: rows of { label, value | null } — null renders as a redaction bar. */
    dossier({ kicker, title, rows, place = 'right' }) {
      add('dossier', h('div', { class: ['cine-dossier', `at-${place}`] }, kicker && h('p', { class: 'cine-kicker' }, kicker), title && h('h3', null, title),
        h('dl', null, rows.map((r, i) => h('div', { style: { '--i': String(i) } }, h('dt', null, r.label), h('dd', { class: r.value == null ? 'is-redacted' : undefined }, r.value ?? h('span', { class: 'sr-only' }, T('cine.ui.unknown'))))))));
    },
    /** Key-decision montage: rows of { day, title, choice }. */
    ledger({ rows, kicker, place = 'left' }) {
      add('ledger', h('div', { class: ['cine-ledger', `at-${place}`] }, kicker && h('p', { class: 'cine-kicker' }, kicker), h('ol', null, rows.map((r, i) => h('li', { style: { '--i': String(i) } }, h('span', { class: 'cine-ledger-day' }, r.day), h('span', { class: 'cine-ledger-title' }, r.title), r.choice && h('b', null, r.choice))))));
    },
    /** Dedication: a heading and lines that arrive one after another and stay. */
    dedication({ title, lines: rows }) { add('quote', h('div', { class: ['cine-dedication', isCjk(rows.join('')) && 'is-cjk'] }, h('h2', null, title), rows.map((r, i) => h('p', { style: { '--i': String(i) } }, r)))); },
    /** Rolling credits: nodes scroll up over `seconds`. */
    roll({ content, seconds }) {
      const node = h('div', { class: 'cine-roll' }, content);
      add('roll', node, { tick(t) { const H = layer.clientHeight; const total = node.scrollHeight + H * 0.5; if (reduced()) { node.style.transform = `translateY(${-Math.floor((t / seconds) * Math.ceil(total / (H * 0.7))) * H * 0.7 + H * 0.12}px)`; return; } node.style.transform = `translateY(${(H - (total * t) / seconds).toFixed(1)}px)`; } });
    },
    tick(dt) {
      for (const x of live) { x.t = (x.t ?? 0) + dt; x.tick?.(x.t); }
      if (holdT >= 0) { holdT += dt; ring.style.strokeDashoffset = String(Math.max(0, 1 - holdT / HOLD)); if (holdT >= HOLD) { endHold(); onSkip?.(); } }
      if (hintT > 0 && (hintT -= dt) <= 0) skip.classList.remove('is-on');
    },
    refreshPalette() { pal = palette(); },
    hint: showHint,
    async destroy({ fade = 500 } = {}) {
      window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKeyUp, true);
      el.classList.add('is-closing'); await animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: fade, fill: 'forwards' }); el.remove(); live.clear();
    },
    setSkipLabel(v) { setText(skip.lastChild, v); },
  };
  return api;
}
