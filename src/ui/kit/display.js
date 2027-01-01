// Read-only display components: Panel, Tabs, progress, animated numbers, typewriter.
import { h, T, isT, text, setText, arrowNav } from './dom.js';
import { onLangChange, fmtNum } from '../../i18n/index.js';
import { icon as makeIcon } from './icons.js';
import { nextId } from './controls.js';
import { uiSound } from './sound.js';

const reduced = () => document.documentElement.dataset.motion === 'reduced';

/** Glass panel with corner brackets: Panel({ title?, kicker?, actions?, class? }, ...children) → { el, body } */
export function Panel({ title, kicker, actions, class: cls, tag = 'section' } = {}, ...children) {
  const body = h('div', { class: 'panel-body' }, children);
  const el = h(tag, { class: ['panel', cls] },
    (title || actions) && h('header', { class: 'panel-head' }, h('div', null, kicker && h('div', { class: 'kicker' }, kicker), title && h('h2', { class: 'panel-title' }, title)), actions && h('div', { class: 'panel-actions' }, actions)),
    body);
  return { el, body, destroy() {} };
}

/** Tabs({ tabs: [{ id, label, icon?, render: () => Node|component }], active?, onChange?, label? }) — panels render lazily. */
export function Tabs({ tabs, active, onChange, label, class: cls }) {
  const base = nextId('tab');
  let cur = null; let child = null;
  const panel = h('div', { class: 'tab-panel', role: 'tabpanel', id: `${base}-panel`, tabIndex: 0 });
  const buttons = tabs.map((tb) => h('button', {
    type: 'button', role: 'tab', class: 'tab', id: `${base}-${tb.id}`, 'aria-controls': `${base}-panel`,
    on: { click: () => { uiSound('ui.click'); select(tb.id); }, focus: () => { if (cur !== tb.id) select(tb.id); } },
  }, tb.icon && makeIcon(tb.icon), h('span', null, tb.label)));
  const list = h('div', { class: 'tab-list', role: 'tablist', 'aria-label': label }, buttons);
  const off = arrowNav(list, '.tab', { keys: 'both' });
  // a row wider than its room fades out on the side where more tabs wait (#30)
  const edges = () => { const room = list.scrollWidth - list.clientWidth; const x = Math.abs(list.scrollLeft); list.classList.toggle('more-before', x > 4); list.classList.toggle('more-after', room - x > 4); };
  list.addEventListener('scroll', edges, { passive: true });
  const seen = typeof ResizeObserver === 'function' ? new ResizeObserver(edges) : null; seen?.observe(list); buttons.forEach((b) => seen?.observe(b));
  function select(id) {
    if (id === cur) return;
    const i = tabs.findIndex((x) => x.id === id);
    if (i < 0) return;
    const had = cur !== null;
    cur = id;
    buttons.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', buttons[i].id);
    child?.destroy?.();
    child = tabs[i].render();
    panel.replaceChildren(child?.el ?? child);
    if (had) onChange?.(id);
  }
  select(active ?? tabs[0].id);
  return { el: h('div', { class: ['tabs', cls] }, list, panel), select, get: () => cur, destroy() { off(); seen?.disconnect(); child?.destroy?.(); } };
}

/** ProgressBar({ value 0..1, label?, tone?: 'cyan'|'amber'|'red'|'green' }) */
export function ProgressBar({ value = 0, label, tone = 'cyan' } = {}) {
  const fill = h('span', { class: 'progress-fill' });
  const el = h('div', { class: ['progress', `tone-${tone}`], role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': label }, fill);
  const set = (v) => { const p = Math.min(1, Math.max(0, v || 0)); fill.style.transform = `scaleX(${p})`; el.setAttribute('aria-valuenow', Math.round(p * 100)); };
  set(value);
  return { el, set, setTone: (tn) => { el.className = `progress tone-${tn}`; }, destroy() {} };
}

/** ProgressRing({ value 0..1, size (rem), label?, text?: (v) => string, tone? }) */
export function ProgressRing({ value = 0, size = 4, label, text: fmt = (v) => `${Math.round(v * 100)}`, tone = 'cyan' } = {}) {
  const C = 2 * Math.PI * 21;
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (cls) => { const c = document.createElementNS(NS, 'circle'); for (const [k, v] of Object.entries({ cx: 25, cy: 25, r: 21, class: cls })) c.setAttribute(k, v); return c; };
  const track = mk('ring-track'); const arc = mk('ring-arc');
  arc.setAttribute('stroke-dasharray', String(C));
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 50 50'); s.append(track, arc);
  const num = h('span', { class: 'ring-text' });
  const el = h('div', { class: ['ring', `tone-${tone}`], role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': label, style: { width: `${size}rem`, height: `${size}rem` } }, s, num);
  const set = (v) => { const p = Math.min(1, Math.max(0, v || 0)); arc.setAttribute('stroke-dashoffset', String(C * (1 - p))); num.textContent = text(fmt(p)); el.setAttribute('aria-valuenow', Math.round(p * 100)); };
  set(value);
  return { el, set, setTone: (tn) => { el.className = `ring tone-${tn}`; }, destroy() {} };
}

/** AnimatedNumber({ value, format?, duration? }) → { el, set(v), jump(v) }. Counts towards the new value. */
export function AnimatedNumber({ value = 0, format = (v) => fmtNum(v), duration = 700, class: cls } = {}) {
  const el = h('span', { class: ['num', cls] });
  let shown = value; let target = value; let raf = 0;
  const paint = () => { el.textContent = format(shown); };
  const jump = (v) => { cancelAnimationFrame(raf); shown = target = v; paint(); };
  const set = (v) => {
    if (v === target) return;
    if (reduced() || document.hidden) { jump(v); return; }
    cancelAnimationFrame(raf);
    const from = shown; const t0 = performance.now(); target = v;
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / duration)); const e = 1 - (1 - k) ** 3;
      shown = k === 1 ? v : from + (v - from) * e; paint();
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  paint();
  const off = onLangChange(paint);
  return { el, set, jump, get: () => target, destroy() { cancelAnimationFrame(raf); off(); } };
}

/** Typewriter({ text, cps?, sound? }) → { el, play() → Promise, skip(), setText(v), destroy() }. Screen readers get the full text at once. */
export function Typewriter({ text: content = '', cps = 42, sound = true, class: cls } = {}) {
  const vis = h('span', { 'aria-hidden': 'true' });
  const sr = h('span', { class: 'sr-only' });
  const el = h('span', { class: ['typewriter', cls] }, sr, vis);
  let raf = 0; let resolve = null; let source = content; let done = true;
  const finish = () => { cancelAnimationFrame(raf); vis.textContent = text(source); done = true; el.classList.remove('is-typing'); const r = resolve; resolve = null; r?.(); };
  const play = () => {
    finish(); done = false;
    const full = text(source); sr.textContent = full;
    if (reduced() || !full) { finish(); return Promise.resolve(); }
    const chars = [...full]; const t0 = performance.now(); let last = 0;
    // CJK glyphs carry more meaning each, so they appear at a slower rate.
    const rate = /[\u3040-\u30ff\u4e00-\u9fff]/.test(full) ? cps * 0.55 : cps;
    vis.textContent = ''; el.classList.add('is-typing');
    const step = (now) => {
      const n = Math.min(chars.length, Math.floor(((now - t0) / 1000) * rate));
      if (n !== last) { if (sound && Math.floor(n / 3) !== Math.floor(last / 3)) uiSound('typewriter'); last = n; vis.textContent = chars.slice(0, n).join(''); }
      if (n < chars.length) raf = requestAnimationFrame(step); else finish();
    };
    raf = requestAnimationFrame(step);
    return new Promise((r) => { resolve = r; });
  };
  const off = onLangChange(() => { if (isT(source)) { sr.textContent = text(source); finish(); } });
  return { el, play, skip: finish, isDone: () => done, setText(v) { source = v; }, destroy() { finish(); off(); } };
}

/** Compact label/value tile. */
export function Stat({ label, value, icon, tone }) {
  const v = h('span', { class: 'stat-value' }, value);
  return { el: h('div', { class: ['stat', tone && `tone-${tone}`] }, h('span', { class: 'stat-label' }, icon && makeIcon(icon), h('span', null, label)), v), set: (x) => setText(v, x), destroy() {} };
}

