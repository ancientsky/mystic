// Epidemiology glossary: codex entries plus hover/focus definitions for terms inside any text.
import { h, T } from '../ui/kit/dom.js';
import { tooltip } from '../ui/kit/overlay.js';

const CATEGORY = { r0: 'dynamics', rt: 'dynamics', doubling: 'dynamics', incubation: 'dynamics', presym: 'dynamics', ifr: 'dynamics', ascertainment: 'dynamics', seven17: 'response', npi: 'response', tracing: 'response', pheic: 'governance', counterfactual: 'general' };
export const TERMS = Object.keys(CATEGORY);
export const glossaryEntries = () => TERMS.map((id) => ({ id: `gloss.${id}`, category: CATEGORY[id], titleKey: `meta.gl.${id}.t`, bodyKey: `meta.gl.${id}.b` }));
/** Term(id, label?) → an underlined, focusable term with its definition as a tooltip. */
export function Term(id, label) {
  const el = h('span', { class: 'term', tabIndex: 0 }, label ?? T(`meta.gl.${id}.t`));
  el.destroy = tooltip(el, h('div', { class: 'term-tip' }, h('b', null, T(`meta.gl.${id}.t`)), h('p', null, T(`meta.gl.${id}.b`))), { delay: 150 }); return el;
}
