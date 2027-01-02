// One sheet on the desk: heading, exhibit number, and the renderer for its type.
import { h } from '../../kit/dom.js';
import { icon } from '../../kit/icons.js';
import { L, C, EXHIBIT_ICON } from '../text.js';
import { DataTable } from './table.js';
import { EpiCurve } from './epicurve.js';
import { SpotMap } from './map.js';
import { LinkChart } from './links.js';
import { Trace } from './trace.js';
import { NightCam } from './nightcam.js';
import { Trend } from './trend.js';
import { Survey } from './survey.js';
import { Panel } from './panel.js';
import { Lightbox } from './lightbox.js';
import { Kin } from './kin.js';
import { Lexis } from './lexis.js';
import { Outfall } from './outfall.js';
import { Hair } from './hair.js';
import { Piles } from './piles.js';
import { Assay } from './assay.js';
import { tl } from '../../../i18n/index.js';
import { T } from '../../kit/dom.js';

const paras = (obj, el) => { const n = tl(obj).split(/\n\s*\n/).length; el.append(...Array.from({ length: n }, (_, i) => h('p', null, T(() => tl(obj).split(/\n\s*\n/)[i] ?? '')))); return el; };
/** Paper stock follows what the document says it is. */
export function docStyle(x) {
  const s = `${x.title.en} `.toLowerCase();
  if (/telegram|cable|wire\b/.test(s)) return 'telegram';
  if (/\blab|specimen|isolate|assay|pcr|culture|autopsy|patholog|serolog|sequenc|microscop/.test(s)) return 'lab';
  if (/interview|note|diary|letter|voicemail|transcript|testimony|call\b/.test(s)) return 'note';
  return 'memo';
}
const RENDER = {
  document: (x) => ({ el: paras(x.text, h('div', { class: ['x-doc', `x-doc-${docStyle(x)}`] })), destroy() {} }),
  table: DataTable, epicurve: EpiCurve, map: SpotMap, links: LinkChart, chromatogram: Trace, nightcam: NightCam, trend: Trend, survey: Survey, panel: Panel, lightbox: Lightbox, kin: Kin, lexis: Lexis, outfall: Outfall, hair: Hair, piles: Piles, assay: Assay,
  timeline: (x) => ({ el: h('ol', { class: 'x-time' }, x.items.map((it) => h('li', null, h('time', null, L(it.when)), h('p', null, L(it.text))))), destroy() {} }),
};
const PAPER = new Set(['document', 'table', 'timeline', 'kin', 'lexis', 'hair']);

/** Sheet({ exhibit, number, actions }) → { el, destroy } */
export function Sheet({ exhibit, number, actions }) {
  const inner = (RENDER[exhibit.type] ?? RENDER.document)(exhibit);
  const el = h('article', { class: ['x-sheet', PAPER.has(exhibit.type) ? 'x-paper' : 'x-screen', `x-${exhibit.type}-sheet`], 'aria-label': L(exhibit.title), tabIndex: -1 },
    h('header', { class: 'x-head' }, h('div', { class: 'x-head-text' }, h('div', { class: 'x-stamp' }, icon(EXHIBIT_ICON[exhibit.type] ?? 'info'), h('span', null, C('x.no', { n: number })), h('span', { class: 'x-type' }, C(`x.${exhibit.type}`))), h('h3', { class: 'x-title' }, L(exhibit.title))), actions && h('div', { class: 'x-actions' }, actions)),
    h('div', { class: 'x-body' }, inner));
  return { el, destroy: () => inner.destroy() };
}
