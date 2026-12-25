// Deduction interactions: single, multi, drag-to-order. Locks after commitment and shows what held and what did not.
import { h, announce, text, animate } from '../kit/dom.js';
import { Button, IconButton } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { L, C, tc } from './text.js';

/** Deduce({ node, feedback?, onCommit(picks) }) → { el, digit(n), commit(), destroy } */
export function Deduce({ node, feedback, onCommit }) {
  const { mode, options } = node; let picks = mode === 'order' ? options.map((o) => o.id) : []; const byId = new Map(options.map((o) => [o.id, o]));
  const list = h(mode === 'order' ? 'ol' : 'div', { class: ['cf-options', `cf-options-${mode}`], role: mode === 'single' ? 'radiogroup' : mode === 'multi' ? 'group' : 'list', 'aria-label': L(node.prompt) });
  const el = h('div', { class: ['cf-deduce', feedback && 'is-answered'] }, list);
  if (feedback) { answered(); return { el, digit() {}, commit() {}, ready: () => false, destroy() {} }; }

  const go = Button({ label: C('ded.commit'), variant: 'primary', icon: 'check', disabled: mode !== 'order', sound: null, class: 'cf-commit', onClick: commit });
  el.append(h('div', { class: 'cf-commit-row' }, h('p', { class: 'cf-hint' }, C(`ded.${mode}`)), go));
  if (mode === 'order') order(); else {
    options.forEach((o, i) => list.append(h('button', { type: 'button', class: 'cf-option', role: mode === 'single' ? 'radio' : 'checkbox', 'aria-checked': 'false', dataset: { id: o.id }, on: { click: () => pick(o.id), pointerenter: () => uiSound('ui.hover') } }, h('span', { class: 'cf-tick' }, icon('check')), h('span', { class: 'cf-key', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'cf-option-t' }, L(o.label)))));
    list.addEventListener('keydown', (ev) => {
      const d = { ArrowDown: 1, ArrowUp: -1 }[ev.key]; if (!d) return; const all = [...list.children]; const i = all.indexOf(ev.target.closest('.cf-option')); if (i < 0) return;
      ev.preventDefault(); ev.stopPropagation(); const next = all[(i + d + all.length) % all.length]; next.focus();
    });
  }
  function pick(id) {
    uiSound('tick'); picks = mode === 'single' ? [id] : picks.includes(id) ? picks.filter((p) => p !== id) : [...picks, id];
    for (const b of list.children) b.setAttribute('aria-checked', String(picks.includes(b.dataset.id))); go.setDisabled(!picks.length);
  }
  function commit() { if (picks.length) onCommit(mode === 'multi' ? options.map((o) => o.id).filter((id) => picks.includes(id)) : picks); }

  function order() {
    const rows = new Map(options.map((o) => [o.id, h('li', { class: 'cf-option cf-order-item', dataset: { id: o.id } },
      h('span', { class: 'cf-grip', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')), h('span', { class: 'cf-pos' }), h('span', { class: 'cf-option-t' }, L(o.label)),
      h('span', { class: 'cf-order-btns' }, IconButton({ icon: 'chevronUp', label: C('ded.up'), size: 'sm', sound: 'tick', onClick: () => move(o.id, -1) }), IconButton({ icon: 'chevronDown', label: C('ded.down'), size: 'sm', sound: 'tick', onClick: () => move(o.id, 1) })))]));
    const paint = () => { const old = new Map([...rows].map(([id, r]) => [id, r.isConnected ? r.offsetTop : null])); picks.forEach((id, i) => { const r = rows.get(id); if (list.children[i] !== r) list.insertBefore(r, list.children[i] ?? null); r.querySelector('.cf-pos').textContent = String(i + 1); const [up, dn] = r.querySelectorAll('button'); up.disabled = i === 0; dn.disabled = i === picks.length - 1; }); return old; };
    const slide = (old, skip) => { for (const [id, r] of rows) { const d = (old.get(id) ?? r.offsetTop) - r.offsetTop; if (d && id !== skip) animate(r, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 180 }); } };
    function move(id, d) {
      const i = picks.indexOf(id); const j = i + d; if (j < 0 || j >= picks.length) return; [picks[i], picks[j]] = [picks[j], picks[i]]; const focus = document.activeElement; slide(paint());
      const btns = rows.get(id).querySelectorAll('button'); (focus?.disabled ? btns[d < 0 ? 1 : 0] : focus)?.focus?.({ preventScroll: true }); announce(tc('ded.moved', { label: text(L(byId.get(id).label)), n: j + 1 }));
    }
    paint();
    for (const [id, r] of rows) {
      r.addEventListener('pointerdown', (ev) => {
        if (ev.button || ev.target.closest('button')) return; ev.preventDefault(); r.setPointerCapture(ev.pointerId); r.classList.add('is-dragging'); uiSound('ui.hover'); let base = ev.clientY;
        const moveTo = (e) => {
          let dy = e.clientY - base; const i = picks.indexOf(id); const next = rows.get(picks[i + 1]); const prev = rows.get(picks[i - 1]);
          const swap = dy > 0 && next && dy > next.offsetHeight / 2 + 4 ? 1 : dy < 0 && prev && -dy > prev.offsetHeight / 2 + 4 ? -1 : 0;
          if (swap) { const was = r.offsetTop; [picks[i], picks[i + swap]] = [picks[i + swap], picks[i]]; r.style.transform = ''; const old = paint(); slide(old, id); base += r.offsetTop - was; dy = e.clientY - base; uiSound('tick'); if (!r.hasPointerCapture(e.pointerId)) r.setPointerCapture(e.pointerId); }
          r.style.transform = `translateY(${dy}px)`;
        };
        const end = () => { r.classList.remove('is-dragging'); r.style.transform = ''; r.removeEventListener('pointermove', moveTo); r.removeEventListener('pointerup', end); r.removeEventListener('pointercancel', end); };
        r.addEventListener('pointermove', moveTo); r.addEventListener('pointerup', end); r.addEventListener('pointercancel', end);
      });
    }
  }
  function answered() {
    const seq = mode === 'order' ? feedback.picks : options.map((o) => o.id);
    seq.forEach((id, i) => {
      const o = byId.get(id); const mine = feedback.picks.includes(id); const right = mode === 'order' ? node.answer[i] === id : node.answer.includes(id);
      const state = mode === 'order' ? (right ? 'right' : 'wrong') : right ? (mine ? 'right' : 'missed') : mine ? 'wrong' : 'idle';
      const mark = state === 'idle' ? null : mode === 'order' ? (right ? C('ded.correctMark') : C('ded.position', { n: node.answer.indexOf(id) + 1 })) : state === 'right' ? C('ded.correctMark') : state === 'missed' ? C(mode === 'multi' ? 'ded.missedMark' : 'ded.correctMark') : C('ded.pickedMark');
      list.append(h(mode === 'order' ? 'li' : 'div', { class: ['cf-option', `is-${state}`], role: 'listitem' }, h('span', { class: 'cf-tick' }, state === 'wrong' ? icon('close') : state === 'idle' ? null : icon('check')), mode === 'order' && h('span', { class: 'cf-pos' }, String(i + 1)), h('span', { class: 'cf-option-t' }, L(o.label)), mark && h('span', { class: 'cf-mark' }, mark)));
    });
    list.setAttribute('role', 'list');
  }
  return {
    el, commit, ready: () => picks.length > 0, destroy() {},
    digit(n) { if (mode === 'order' || !options[n - 1]) return false; pick(options[n - 1].id); list.children[n - 1].focus({ preventScroll: true }); return true; },
  };
}
