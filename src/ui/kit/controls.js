// Buttons and form controls. Every factory returns { el, destroy, ... }; labels accept a string or T().
import { h, setText, arrowNav, T, text } from './dom.js';
import { icon as makeIcon } from './icons.js';
import { uiSound } from './sound.js';

let uid = 0;
export const nextId = (p = 'k') => `${p}-${++uid}`;
const noop = () => {};
const hover = () => uiSound('ui.hover');

/** Button({ label, icon?, iconEnd?, variant?: 'primary'|'secondary'|'ghost'|'danger', size?: 'sm'|'md'|'lg', onClick, disabled?, sound?, block?, title? }) */
export function Button({ label, icon, iconEnd, variant = 'secondary', size = 'md', onClick, disabled = false, sound = 'ui.click', block = false, title, class: cls, attrs = {} }) {
  const labelEl = h('span', { class: 'btn-label' }, label);
  const el = h('button', {
    type: 'button', class: ['btn', `btn-${variant}`, `btn-${size}`, block && 'btn-block', cls], disabled, title, ...attrs,
    on: { click: (ev) => { uiSound(sound); onClick?.(ev); }, pointerenter: hover },
  }, icon && makeIcon(icon), labelEl, iconEnd && makeIcon(iconEnd, { class: 'icon-end' }));
  return { el, setLabel: (v) => setText(labelEl, v), setDisabled: (v) => { el.disabled = v; }, focus: () => el.focus(), destroy: noop };
}

/** IconButton({ icon, label (required, accessible name), onClick, pressed?, variant?, size? }) */
export function IconButton({ icon, label, onClick, pressed, variant = 'ghost', size = 'md', disabled = false, sound = 'ui.click', class: cls, attrs = {} }) {
  const el = h('button', {
    type: 'button', class: ['icon-btn', `btn-${variant}`, `icon-btn-${size}`, cls], 'aria-label': label, title: label, disabled,
    'aria-pressed': pressed === undefined ? undefined : String(!!pressed), ...attrs,
    on: { click: (ev) => { uiSound(sound); onClick?.(ev); }, pointerenter: hover },
  }, makeIcon(icon));
  return {
    el, destroy: noop,
    setIcon: (n) => el.replaceChildren(makeIcon(n)),
    setPressed: (v) => el.setAttribute('aria-pressed', String(!!v)),
    setDisabled: (v) => { el.disabled = v; },
  };
}

/** Slider({ label, value, min, max, step, format?, onInput?, onChange? }) */
export function Slider({ label, value = 0, min = 0, max = 1, step = 0.05, format = (v) => `${Math.round(v * 100)}%`, onInput, onChange, disabled = false }) {
  const id = nextId('sl');
  const out = h('output', { class: 'slider-value', for: id });
  const input = h('input', { type: 'range', id, class: 'slider-input', min, max, step, disabled, 'aria-label': label });
  const paint = () => {
    const v = Number(input.value);
    input.style.setProperty('--fill', `${((v - min) / (max - min)) * 100}%`);
    const s = text(format(v)); out.textContent = s; input.setAttribute('aria-valuetext', s);
  };
  input.value = String(value); paint();
  input.addEventListener('input', () => { paint(); onInput?.(Number(input.value)); });
  input.addEventListener('change', () => { uiSound('tick'); onChange?.(Number(input.value)); });
  return { el: h('div', { class: 'slider' }, input, out), input, get: () => Number(input.value), set: (v) => { input.value = String(v); paint(); }, setDisabled: (v) => { input.disabled = v; }, destroy: noop };
}

/** Toggle({ label, value, onChange, showLabel? }) — an accessible switch. */
export function Toggle({ label, value = false, onChange, showLabel = false, disabled = false }) {
  let v = !!value;
  const el = h('button', {
    type: 'button', role: 'switch', class: 'toggle', 'aria-checked': String(v), 'aria-label': label, disabled,
    on: { click: () => { set(!v); uiSound('ui.click'); onChange?.(v); }, pointerenter: hover },
  }, h('span', { class: 'toggle-track' }, h('span', { class: 'toggle-thumb' })), showLabel && h('span', { class: 'toggle-label' }, label));
  function set(next) { v = !!next; el.setAttribute('aria-checked', String(v)); }
  return { el, get: () => v, set, setDisabled: (d) => { el.disabled = d; }, destroy: noop };
}

/** Segmented({ label, options: [{ value, label, icon?, disabled? }], value, onChange }) — radio group for 2–5 choices. */
export function Segmented({ label, options, value, onChange, class: cls }) {
  let cur = value;
  const buttons = options.map((o) => h('button', {
    type: 'button', role: 'radio', class: 'seg', disabled: !!o.disabled, lang: o.lang,
    on: { click: () => { if (cur !== o.value) { set(o.value); uiSound('ui.click'); onChange?.(o.value); } }, pointerenter: hover },
  }, o.icon && makeIcon(o.icon), h('span', null, o.label)));
  const el = h('div', { class: ['segmented', cls], role: 'radiogroup', 'aria-label': label }, buttons);
  function set(v) {
    cur = v;
    const i = options.findIndex((o) => o.value === v);
    buttons.forEach((b, k) => { b.setAttribute('aria-checked', String(k === i)); b.tabIndex = k === Math.max(0, i) ? 0 : -1; });
  }
  set(value);
  const off = arrowNav(el, '.seg', { keys: 'both' });
  el.addEventListener('keydown', (ev) => { if (ev.key.startsWith('Arrow') && document.activeElement?.classList.contains('seg')) document.activeElement.click(); });
  return { el, get: () => cur, set, destroy: off };
}

/** Select({ label, options: [{ value, label }], value, onChange }) — styled native select. */
export function Select({ label, options, value, onChange, disabled = false }) {
  const sel = h('select', { class: 'select-input', 'aria-label': label, disabled });
  const setOptions = (list, v) => {
    sel.replaceChildren(...list.map((o) => h('option', { value: o.value }, o.label)));
    sel.value = v ?? list[0]?.value ?? '';
  };
  setOptions(options, value);
  sel.addEventListener('change', () => { uiSound('ui.click'); onChange?.(sel.value); });
  return { el: h('div', { class: 'select' }, sel, makeIcon('chevronDown')), get: () => sel.value, set: (v) => { sel.value = v; }, setOptions, setDisabled: (d) => { sel.disabled = d; }, destroy: noop };
}

/** TextField({ label, value, maxLength, placeholder?, hint?, onInput, sanitize? }) */
export function TextField({ label, value = '', maxLength = 64, placeholder, hint, onInput, sanitize = (s) => s, attrs = {} }) {
  const id = nextId('tf');
  const input = h('input', { type: 'text', id, class: 'text-input', maxlength: maxLength, placeholder, autocomplete: 'off', spellcheck: 'false', 'aria-describedby': hint ? `${id}-h` : undefined, ...attrs });
  input.value = value;
  const read = () => sanitize(input.value).slice(0, maxLength);
  input.addEventListener('input', () => onInput?.(read()));
  input.addEventListener('blur', () => { input.value = read(); });
  return {
    el: h('div', { class: 'field' }, h('label', { class: 'field-label', for: id }, label), input, hint && h('p', { class: 'field-hint', id: `${id}-h` }, hint)),
    input, get: read, set: (v) => { input.value = v; }, destroy: noop,
  };
}

/** One labelled row of a settings-like form. */
export function FieldRow({ label, hint, control }) {
  return h('div', { class: 'row' }, h('div', { class: 'row-text' }, h('div', { class: 'row-label' }, label), hint && h('div', { class: 'row-hint' }, hint)), h('div', { class: 'row-control' }, control));
}

/** StarRating — read-only 1..max difficulty display. */
export function Stars(n, max = 5) {
  return h('span', { class: 'stars', role: 'img', 'aria-label': T('ui.a11y.stars', { n, max }) },
    Array.from({ length: max }, (_, i) => h('i', { class: i < n ? 'pip pip-on' : 'pip' })));
}
