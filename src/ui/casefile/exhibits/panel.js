// Antibody panel: a test can only answer with a name that is on its list. The player adds the one that was not.
import { h, announce } from '../../kit/dom.js';
import { Segmented } from '../../kit/controls.js';
import { tl, onLangChange } from '../../../i18n/index.js';
import { L, C, tc } from '../text.js';

/** Which well the panel names: the strongest at or over the cutoff among those on the list, or -1 when none is. */
export function namedBy(x, run, added) {
  let best = -1; x.runs[run].signal.forEach((s, i) => { if ((x.wells[i].listed || added.has(i)) && s >= x.cutoff && (best < 0 || s > x.runs[run].signal[best])) best = i; }); return best;
}

export function Panel(x) {
  let run = 0; const added = new Set(); const verdict = h('p', { class: 'x-readout' });
  const rows = x.wells.map((v, i) => {
    const fill = h('span', { class: 'x-panel-fill' }); const mark = h('b', { class: 'x-panel-mark' });
    return { fill, mark, el: h('li', { class: ['x-panel-row', !v.listed && 'is-off'] }, h('span', { class: 'x-panel-name' }, L(v.label)), h('span', { class: 'x-panel-track', style: { '--cut': `${x.cutoff}%` }, 'aria-hidden': 'true' }, fill), mark) };
  });
  const draw = () => {
    const named = namedBy(x, run, added);
    rows.forEach((r, i) => {
      const on = x.wells[i].listed || added.has(i); const s = x.runs[run].signal[i]; r.el.hidden = !on; r.el.classList.toggle('is-over', on && s >= x.cutoff); r.el.classList.toggle('is-named', i === named);
      r.fill.style.width = `${on ? s : 0}%`; r.mark.textContent = tc(s >= x.cutoff ? 'x.panelPos' : 'x.panelNeg');
    });
    verdict.textContent = named < 0 ? tc('x.panelNone') : tc('x.panelNamed', { v: tl(x.wells[named].label) });
  };
  const change = () => { draw(); announce(verdict.textContent); };
  const seg = Segmented({ label: C('x.panelRun'), class: 'segmented-sm', value: '0', onChange: (v) => { run = Number(v); change(); }, options: x.runs.map((r, i) => ({ value: String(i), label: L(r.label) })) });
  const drawer = x.wells.map((v, i) => !v.listed && h('button', { type: 'button', class: 'x-tool-btn x-panel-add', 'aria-pressed': 'false', on: { click: (ev) => { if (!added.delete(i)) added.add(i); ev.currentTarget.setAttribute('aria-pressed', String(added.has(i))); change(); } } }, h('span', { 'aria-hidden': 'true' }, '+'), h('span', null, L(v.label)))).filter(Boolean);
  const off = onLangChange(draw); draw();
  const el = h('div', { class: 'x-panel' }, h('div', { class: 'x-tools' }, seg, h('span', { class: 'x-panel-drawer' }, h('span', { class: 'x-tool-label' }, C('x.panelDrawer')), drawer)),
    h('ul', { class: 'x-panel-rows' }, rows.map((r) => r.el)), verdict, x.note && h('p', { class: 'x-note' }, L(x.note)));
  return { el, destroy() { off(); seg.destroy?.(); } };
}
