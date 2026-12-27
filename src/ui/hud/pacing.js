// The pacing director's face in the HUD (docs/PACING.md): a concrete suggestion with a one-click jump, an optional
// micro-task that never stops time, the "what can I do now?" list (H), the accelerated-time plate, and the request to
// close a mission whose outcome is settled. One small column above the dock; nothing here is modal.
import { h, T, t, icon } from './util.js';
import { setText } from '../kit/dom.js';
import { uiSound } from '../kit/sound.js';

export function PacingLayer() {
  const slot = h('div', { class: 'pace-slot' }); const plate = h('div', { class: 'pace-plate', hidden: true, role: 'status', dataset: { hud: 'pace-accel' } });
  const closer = h('div', { class: 'pace-close', hidden: true, dataset: { hud: 'pace-close' } });
  const waiter = h('div', { class: 'pace-wait', hidden: true, role: 'status', dataset: { hud: 'pace-wait' } }); let waitTimer = 0; let waitDone = null;
  const el = h('div', { class: 'hud-pace', dataset: { hud: 'pace' } }, plate, closer, waiter, slot);
  const endWait = (value) => { clearInterval(waitTimer); waitTimer = 0; waiter.hidden = true; waiter.replaceChildren(); const d = waitDone; waitDone = null; if (d) d(value); };
  let card = null; let timer = 0; let settle = null;
  const clear = (value) => { clearTimeout(timer); timer = 0; const s = settle; settle = null; if (card) { card.remove(); card = null; } if (s) s(value ?? null); };
  const mount = (node, seconds) => new Promise((ok) => { clear(null); card = node; settle = ok; slot.append(node); if (seconds) timer = setTimeout(() => clear(null), seconds * 1000); });
  const btn = (label, onClick, cls = '', attrs = {}) => h('button', { type: 'button', class: ['pace-btn', cls], ...attrs, on: { click: () => { uiSound('ui.click'); onClick(); } } }, label);

  return {
    el,
    busy: () => !!card,
    dismiss: () => clear(null),
    /** A suggestion with a jump. Resolves 'go' | null. */
    prompt({ text, who, seconds = 16 }) {
      return mount(h('div', { class: 'pace-card pace-prompt', role: 'status', dataset: { hud: 'pace-prompt' } },
        h('div', { class: 'pace-kicker' }, icon('info'), who || T('hud.next.title')),
        h('p', null, text),
        h('div', { class: 'pace-acts' }, btn(T('pace.ui.later'), () => clear(null), 'is-ghost'), btn([T('pace.ui.go'), icon('chevronRight')], () => clear('go'), 'is-go', { 'data-pace': 'go' }))), seconds);
    },
    /** A micro-task. Resolves the option id | null (ignored or timed out). The clock keeps running. */
    micro(task, { seconds = 40 } = {}) {
      return mount(h('div', { class: ['pace-card', 'pace-micro', `is-${task.register}`], role: 'group', 'aria-label': t(`pace.mt.${task.id}.t`), dataset: { hud: 'pace-micro', task: task.id } },
        h('div', { class: 'pace-kicker' }, icon('folder'), T('pace.ui.micro')),
        h('h3', null, T(`pace.mt.${task.id}.t`)), h('p', null, T(`pace.mt.${task.id}.b`)),
        h('div', { class: 'pace-opts' }, task.options.map((o) => btn(T(`pace.mt.${task.id}.o.${o.id}`), () => clear(o.id), 'is-opt', { 'data-pace-option': o.id }))),
        h('div', { class: 'pace-foot' }, h('span', null, T('pace.ui.microNote')), task.options.length > 1 ? btn(T('pace.ui.later'), () => clear(null), 'is-ghost') : null)), seconds);
    },
    /** The outcome line of a micro-task (short, self-dismissing). */
    result(task, optionId, seconds = 7) {
      return mount(h('div', { class: 'pace-card pace-result', role: 'status', dataset: { hud: 'pace-result' } }, h('div', { class: 'pace-kicker' }, icon('check'), T('pace.ui.result')), h('p', null, T(`pace.mt.${task.id}.r.${optionId}`))), seconds);
    },
    /** "What can I do now?": up to three steps with jumps. Resolves the chosen step | null. */
    whatNow(steps, text, { seconds = 25, extra = null } = {}) {
      return mount(h('div', { class: 'pace-card pace-now', role: 'dialog', 'aria-label': t('pace.ui.now'), dataset: { hud: 'pace-now' } },
        h('div', { class: 'pace-kicker' }, icon('target'), T('pace.ui.now'), h('kbd', { class: 'key hud-key' }, 'H')),
        h('ol', { class: 'pace-steps' }, steps.map((s, i) => h('li', null, h('span', null, text(s)), btn([T('pace.ui.go'), icon('chevronRight')], () => clear(s), 'is-go', { 'data-pace-step': String(i) })))),
        extra ? h('div', { class: 'pace-extra' }, extra) : null,
        h('div', { class: 'pace-foot' }, btn(T('ui.close'), () => clear(null), 'is-ghost'))), seconds);
    },
    /** The accelerated-time plate. `onStop` returns to the player's own speed. */
    accel(on, { speed = 4, back = 1, onStop } = {}) {
      plate.hidden = !on; plate.replaceChildren();
      if (on) plate.append(icon('play'), h('b', null, T('pace.ui.accel', { n: speed })), h('span', null, T('pace.ui.accelWhy', { n: back })), btn(T('pace.ui.accelStop'), () => onStop?.(), 'is-ghost', { 'data-pace': 'accel-stop' }));
    },
    /** The request to close the mission (shown while the outcome is settled). */
    closing(on, { reason = 'faded', onAsk } = {}) {
      closer.hidden = !on; closer.replaceChildren();
      if (on) closer.append(h('span', null, T(`pace.ui.closeWhy.${reason === 'zero' ? 'zero' : 'faded'}`)), btn([icon('flag'), T('pace.ui.close')], () => onAsk?.(), 'is-go', { 'data-pace': 'close' }));
    },
    /**
     * The gate (docs/PACING.md): a matter that must be seen is held at the door for `seconds` because two have just
     * been dealt with. Time is held; the player may bring it in at once. Resolves 'time' | 'now'.
     */
    incoming({ seconds = 5 } = {}) {
      endWait('time');
      return new Promise((ok) => {
        waitDone = ok; let left = Math.max(1, Math.ceil(seconds)); const count = h('span', { class: 'num pace-wait-n', 'aria-hidden': 'true' }, T('pace.ui.incomingIn', { n: left }));
        waiter.replaceChildren(icon('mail'), h('div', null, h('b', null, T('pace.ui.incoming')), h('span', null, T('pace.ui.incomingWhy'))), count, btn(T('pace.ui.incomingNow'), () => endWait('now'), 'is-go', { 'data-pace': 'incoming-now' }));
        waiter.hidden = false;
        const until = performance.now() + seconds * 1000;
        waitTimer = setInterval(() => { const ms = until - performance.now(); if (ms <= 0) { endWait('time'); return; } const n = Math.ceil(ms / 1000); if (n !== left) { left = n; setText(count, T('pace.ui.incomingIn', { n })); } }, 200);
      });
    },
    waiting: () => !!waitDone,
    /** The player asked for time to go on: the matter at the door comes in now. */
    bringIn() { if (waitDone) endWait('now'); },
    destroy() { clear(null); endWait('time'); el.remove(); },
  };
}
