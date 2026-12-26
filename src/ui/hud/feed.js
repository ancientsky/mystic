// Ambient feedback: news ticker, advisor card, action receipts, the target-selection banner and the hover label.
import { h, T, t, icon, txt, cls, data, SEV_ICON, SEV_TONE, countryNameCi, key, setKids, addKids } from './util.js';
import { insignia } from './insignia.js';
import { uiSound } from '../kit/sound.js';

/** One-line news ticker: each headline holds for a few seconds, then the next one cross-fades in. */
export function Ticker(ctx) {
  const { game } = ctx;
  const line = h('span', { class: 'ticker-line' }); const day = h('span', { class: 'ticker-day num' }); const count = h('span', { class: 'ticker-count num' });
  const el = h('button', { type: 'button', class: 'hud-ticker', dataset: { hud: 'ticker', tone: 'mute' }, 'aria-label': T('hud.panel.log'), on: { click: () => { uiSound('ui.click'); game.hud.openPanel('log'); } } },
    h('span', { class: 'ticker-tag' }, h('i', { class: 'ticker-dot' }), T('hud.ticker.live')), day, line, count);
  const queue = []; let timer = 0; let current = null; let alive = true;
  function show(e) {
    current = e; data(el, 'tone', SEV_TONE[e.s] || 'mute'); cls(el, 'is-overseas', !!e.o);
    txt(day, game.dateOf(e.d)); setKids(line, h('span', { class: 'ticker-text' }, e.tk ? h('b', null, T(e.tk, e.tp), ' › ') : e.o ? h('span', { class: 'tag-overseas' }, T('sim.nat.tag.overseas')) : null, T(e.k, e.p)));
    txt(count, queue.length ? `+${queue.length}` : '');
  }
  function pump() {
    timer = 0; if (!alive) return;
    const next = queue.shift(); if (!next) return;
    show(next);
    timer = setTimeout(pump, next.s === 'flavor' ? 4200 : 3400);
  }
  return {
    el,
    push(e) {
      if (!alive || !e) return;
      if (e.t === 'advisor' || e.t === 'decisionResult') return;
      if (e.o && e.s !== 'crit' && e.s !== 'critical' && queue.length >= 2) return;      // overseas items stay sparse: never a backlog of them
      if (queue.length >= 6) { const i = queue.findIndex((x) => x.s === 'flavor' || x.s === 'info'); queue.splice(i >= 0 ? i : 0, 1); }
      queue.push(e); txt(count, current ? `+${queue.length}` : '');
      if (!timer) pump();
    },
    idle(textKey) { if (!current && !queue.length) { setKids(line, h('span', { class: 'ticker-text' }, T(textKey))); } },
    destroy() { alive = false; clearTimeout(timer); queue.length = 0; },
  };
}

/** The words of an advisor entry in the current language, or '' when there are none to show (the card is then not made). */
export function advisorLine(e) {
  if (!e || typeof e.k !== 'string' || !e.k) return '';
  let s = ''; try { s = t(e.k, e.p); } catch { return ''; }
  s = typeof s === 'string' ? s.trim() : '';
  return !s || s === e.k ? '' : s;
}

/** Advisor hints: one calm card at a time, dismissible, auto-expiring, never stacking up. */
export function AdvisorStrip(ctx) {
  const { game, world } = ctx;
  const el = h('aside', { class: 'hud-counsel', hidden: true, dataset: { hud: 'advisor' }, 'aria-live': 'polite' });
  const queue = []; let timer = 0; let alive = true; let muted = false; let shown = null;
  const flag = (on) => document.documentElement.classList.toggle('hud-counsel-on', on);
  function hide() { clearTimeout(timer); timer = 0; shown = null; el.hidden = true; setKids(el); flag(false); if (queue.length && alive) setTimeout(next, 600); }
  function next() {
    if (!alive || shown || !queue.length || muted) return;
    const e = queue.shift(); const who = typeof e.w === 'string' && e.w ? e.w : 'epi';
    // never a card without words: a line that cannot be resolved (no key, a missing string, a failed parameter) is
    // left to the log and the next one is tried
    if (!advisorLine(e)) { if (queue.length) setTimeout(next, 0); return; }
    shown = e; const body = h('p', null, T(e.k, e.p));
    setKids(el, h('div', { class: 'counsel-card', dataset: { who } }, insignia(who),
      h('div', { class: 'counsel-text' }, h('div', { class: 'counsel-who' }, T(`sim.advisor.${who}`)), body),
      h('div', { class: 'counsel-btns' },
        Number.isInteger(e.ci) && h('button', { type: 'button', class: 'icon-btn icon-btn-sm btn-ghost', 'aria-label': T('hud.jump'), title: T('hud.jump'), on: { click: () => { uiSound('ui.click'); game.select(world.countries[e.ci].id, { fly: true }); } } }, icon('target')),
        h('button', { type: 'button', class: 'icon-btn icon-btn-sm btn-ghost', 'aria-label': T('ui.dismiss'), title: T('ui.dismiss'), on: { click: () => { uiSound('ui.close'); hide(); } } }, icon('close')))));
    if (!body.textContent.trim()) { shown = null; setKids(el); return; }
    el.hidden = false; flag(true);
    timer = setTimeout(hide, 16000);
  }
  return {
    el,
    push(e) { if (!alive || muted || !e || !advisorLine(e)) return; if (queue.some((x) => x.k === e.k) || shown?.k === e.k) return; if (queue.length >= 2) queue.shift(); queue.push(e); next(); },
    setMuted(v) { muted = !!v; if (muted) { queue.length = 0; hide(); } },
    dismiss: hide,
    destroy() { alive = false; clearTimeout(timer); queue.length = 0; flag(false); },
  };
}

/** Short confirmation after every command: what was done and what it cost (or why it was refused). */
export function Receipt() {
  const el = h('div', { class: 'hud-receipt', hidden: true, role: 'status', 'aria-live': 'polite' });
  let timer = 0;
  return {
    el,
    show({ ok = true, title, detail, chips = [] }) {
      clearTimeout(timer);
      setKids(el, icon(ok ? 'success' : 'warning'), h('span', { class: 'receipt-title' }, title), detail ? h('span', { class: 'receipt-detail' }, detail) : null, ...chips);
      data(el, 'ok', ok ? '1' : '0'); el.hidden = false;
      el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in');
      timer = setTimeout(() => { el.hidden = true; }, ok ? 2800 : 4200);
    },
    destroy() { clearTimeout(timer); },
  };
}

/** Banner shown while the globe is in click-to-target mode. */
export function TargetBanner({ onCancel }) {
  const title = h('b');
  const el = h('div', { class: 'hud-target', hidden: true, role: 'status' }, icon('target'), h('div', null, title, h('span', null, T('hud.target.hint'))),
    h('button', { type: 'button', class: 'btn btn-sm btn-ghost', on: { click: () => { uiSound('ui.close'); onCancel(); } } }, h('span', { class: 'btn-label' }, T('ui.cancel')), key('Esc')));
  return { el, show(label) { setKids(title, h('span', null, label)); el.hidden = false; }, hide() { el.hidden = true; } };
}

/** Label that follows the pointer over the globe: country name and what is known about it. */
export function HoverLabel(ctx) {
  const { world } = ctx;
  const name = h('b'); const sub = h('span');
  const el = h('div', { class: 'hud-hover', hidden: true, 'aria-hidden': 'true' }, name, sub);
  let x = 0; let y = 0; let id = null;
  const move = (ev) => { x = ev.clientX; y = ev.clientY; if (id) el.style.transform = `translate(${x + 16}px, ${y + 18}px)`; };
  const leave = () => { id = null; el.hidden = true; };
  const canvas = document.getElementById('globe');
  canvas?.addEventListener('pointermove', move); canvas?.addEventListener('pointerleave', leave);
  return {
    el,
    set(countryId, view) {
      const ci = countryId ? world.byId[countryId] : undefined;
      if (ci === undefined || !view) { leave(); return; }
      id = countryId; const c = view.countries[ci];
      txt(name, countryNameCi(world, ci));
      txt(sub, c.repCases > 0 ? `${t(`sim.status.${c.status}`)} · ${t('hud.hover.week', { n: c.newCases7 })}` : c.status === 'rumour' ? t('sim.status.rumour') : t(`sim.intel.${c.intel}`));
      data(el, 'status', c.status); el.hidden = false; el.style.transform = `translate(${x + 16}px, ${y + 18}px)`;
    },
    destroy() { canvas?.removeEventListener('pointermove', move); canvas?.removeEventListener('pointerleave', leave); },
  };
}
export { SEV_ICON, cls };
