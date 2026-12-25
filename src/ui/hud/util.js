// Small shared helpers for HUD components: cached text writes, formatting, chips.
import { h, T, text } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { t, tl, fmtNum, fmtCompact, fmtPct, fmtMoney, fmtDate, getLang } from '../../i18n/index.js';

export { h, T, text, icon, t, tl, fmtNum, fmtCompact, fmtPct, fmtMoney, fmtDate, getLang };

/** Write text only when it changed (keeps day ticks free of redundant DOM work). */
export function txt(el, s) { if (el.__s !== s) { el.__s = s; el.textContent = s; } return el; }
/** Toggle a class only when it changed. */
export function cls(el, name, on) { const k = `__c_${name}`; on = !!on; if (el[k] !== on) { el[k] = on; el.classList.toggle(name, on); } }
/** Set a data attribute only when it changed. */
export function data(el, name, v) { const k = `__d_${name}`; if (el[k] !== v) { el[k] = v; if (v == null) delete el.dataset[name]; else el.dataset[name] = v; } }
/** Set a CSS custom property only when it changed. */
export function cssVar(el, name, v) { const k = `__v_${name}`; if (el[k] !== v) { el[k] = v; el.style.setProperty(name, v); } }

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const SEV_TONE = { flavor: 'mute', info: 'cyan', good: 'green', warn: 'amber', bad: 'red', critical: 'red' };
export const SEV_ICON = { flavor: 'newspaper', info: 'info', good: 'success', warn: 'warning', bad: 'critical', critical: 'critical' };

export const countryName = (world, id) => tl(world.countries[world.byId[id]]?.name) || String(id ?? '');
export const countryNameCi = (world, ci) => tl(world.countries[ci]?.name) || '';
export const regionName = (world, id) => tl(world.regions?.[id]?.name) || String(id ?? '');

/** "1,234" below 100k, compact above (12.3萬 / 123K). */
export const big = (n) => (Math.abs(n) < 100000 ? fmtNum(n) : fmtCompact(n, 1));
export const signed = (n, f = fmtNum) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${f(Math.abs(n))}`;
export const pct0 = (x) => fmtPct(x, 0);
/** Whole-number funds with a US$ M unit, e.g. "$120M". */
export const funds = (m) => fmtMoney(m);

/** Cost chips for an action or a decision choice. Free actions get a quiet "no cost" chip. */
export function costChips(cost, { showFree = true } = {}) {
  const out = [];
  if (cost?.funds > 0) out.push(h('span', { class: 'chip chip-funds' }, icon('coins'), h('span', { class: 'num' }, T(() => funds(cost.funds)))));
  if (cost?.pc > 0) out.push(h('span', { class: 'chip chip-pc' }, icon('scales'), h('span', { class: 'num' }, T(() => t('hud.cost.pc', { n: fmtNum(cost.pc) })))));
  if (!out.length && showFree) out.push(h('span', { class: 'chip chip-free' }, T('hud.cost.free')));
  return out;
}

/** Keycap hint. */
export const key = (k) => h('kbd', { class: 'key hud-key', 'aria-hidden': 'true' }, k);

/** Level pips (0..max). Returns { el, set(n) }. */
export function Pips(max = 3, cls0 = '') {
  const pips = Array.from({ length: max }, () => h('i', { class: 'pip2' }));
  const el = h('span', { class: ['pips', cls0], 'aria-hidden': 'true' }, pips);
  let cur = -1;
  return { el, set(n) { if (n === cur) return; cur = n; pips.forEach((p, i) => p.classList.toggle('is-on', i < n)); } };
}

/** Horizontal meter bar. Returns { el, set(v 0..1, tone?) }. */
export function Bar({ label, tone = 'cyan', cls: c } = {}) {
  const fill = h('span', { class: 'bar-fill' });
  const el = h('span', { class: ['bar', `tone-${tone}`, c], role: 'img', 'aria-label': label }, fill);
  let last = -1; let lastTone = tone;
  return { el, set(v, tn) {
    const p = Math.round(clamp01(v || 0) * 1000) / 1000;
    if (p !== last) { last = p; fill.style.transform = `scaleX(${p})`; }
    if (tn && tn !== lastTone) { el.classList.replace(`tone-${lastTone}`, `tone-${tn}`); lastTone = tn; }
  } };
}

/** Translate a sim "reason" key into a live text descriptor (falls back to a generic line). */
export const reasonText = (reason, cooldown) => (reason === 'sim.reason.cooldown' && cooldown ? T('hud.reason.cooldown', { n: cooldown }) : T(reason || 'hud.reason.unavailable'));

/** Signature helper for lists that must be rebuilt when their identity (or the language) changes. */
export const sig = (...parts) => `${getLang()}|${parts.join('|')}`;

/** Date line for a day index. */
export const dateOf = (view, day = view.day) => fmtDate(day, view.startISO);

/** Children that are null / undefined / false are skipped (native append would print them as text). */
const real = (k) => k !== null && k !== undefined && k !== false;
export function setKids(el, ...kids) { el.replaceChildren(...kids.flat().filter(real)); return el; }
export function addKids(el, ...kids) { el.append(...kids.flat().filter(real)); return el; }
