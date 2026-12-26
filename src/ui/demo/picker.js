// Before a demo: which mission, at what pace, and whether to go on to the next one. Opened from the title menu.
import { h, T } from '../kit/dom.js';
import { Modal } from '../kit/overlay.js';
import { Button, Segmented, Toggle } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { PROGRAMS } from '../../demo/programs.js';
import { registerDemoStrings } from '../../demo/strings.js';
import { startDemo } from '../../demo/index.js';

const last = { program: 'taiwan', pace: 'full', loop: false };       // remembered for this visit only

export function openDemoPicker(app) {
  registerDemoStrings();
  const list = h('div', { class: 'demo-list', role: 'radiogroup', 'aria-label': T('demo.pick') }, PROGRAMS.map((p) => h('button', { type: 'button', role: 'radio', class: 'demo-item', dataset: { program: p.id }, 'aria-checked': String(p.id === last.program), on: { click: () => { uiSound('ui.click'); last.program = p.id; for (const b of list.children) b.setAttribute('aria-checked', String(b.dataset.program === p.id)); } } },
    icon(p.icon), h('span', null, h('b', null, T(p.labelKey)), h('span', null, T(p.noteKey))))));
  const note = h('p', { class: 'demo-pace-note' }, T(`demo.pace.${last.pace}.note`));
  const pace = Segmented({ label: T('demo.pace'), value: last.pace, options: ['full', 'brisk'].map((v) => ({ value: v, label: T(`demo.pace.${v}`) })), onChange: (v) => { last.pace = v; const fresh = h('p', { class: 'demo-pace-note' }, T(`demo.pace.${v}.note`)); m.card.querySelector('.demo-pace-note').replaceWith(fresh); } });
  const loop = Toggle({ label: T('demo.loop'), value: last.loop, showLabel: true, onChange: (v) => { last.loop = v; } });
  const go = Button({ label: T('demo.start'), icon: 'play', variant: 'primary', onClick: () => { m.close(); startDemo(app, { ...last }); }, attrs: { 'data-demo': 'start' } });
  const m = Modal({ title: T('demo.title'), kicker: T('demo.kicker'), size: 'lg', class: 'modal-demo', actions: [go], body: [
    h('p', { class: 'demo-lead' }, T('demo.lead')), h('h3', { class: 'kicker' }, T('demo.pick')), list,
    h('div', { class: 'demo-opts' }, h('div', null, h('span', { class: 'kicker' }, T('demo.pace')), pace, note), loop), h('p', { class: 'demo-note' }, icon('info'), h('span', null, T('demo.note')))] });
  return m;
}
