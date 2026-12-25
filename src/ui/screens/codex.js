// Codex: two-pane reader over a registry. Phase-2 modules add entries with registerCodexEntries().
import { h, T, arrowNav, clear, createScope, richText, animate } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { hasKey, onLangChange, t } from '../../i18n/index.js';
import { Page } from './chrome.js';

const registry = new Map();
const watchers = new Set();
/** entries: [{ id, category, titleKey, bodyKey, sources?: string[], isLocked?: () => boolean }]; same id replaces. */
export function registerCodexEntries(entries) {
  for (const e of entries) {
    if (!e || typeof e.id !== 'string' || typeof e.titleKey !== 'string' || typeof e.bodyKey !== 'string') { console.warn('[codex] ignored invalid entry', e?.id); continue; }
    registry.set(e.id, { category: 'general', sources: [], ...e });
  }
  for (const fn of [...watchers]) fn();
}
export const codexEntries = () => [...registry.values()];

const E = (id, category, ...sources) => ({ id, category, titleKey: `ui.codex.${id}.t`, bodyKey: `ui.codex.${id}.b`, sources });
registerCodexEntries([
  E('r0', 'dynamics', 'US CDC — Principles of Epidemiology in Public Health Practice', 'WHO — Managing epidemics (2nd ed., 2023)'),
  E('incubation', 'dynamics', 'US CDC — Principles of Epidemiology in Public Health Practice', 'ECDC — Communicable disease factsheets'),
  E('serial', 'dynamics', 'WHO — Early epidemiological investigations protocols', 'JIHS (Japan Institute for Health Security)'),
  E('cfr', 'dynamics', 'WHO — Estimating mortality from COVID-19 (scientific brief, 2020)'),
  E('epicurve', 'dynamics', 'US CDC — Field Epidemiology Manual'),
  E('herd', 'dynamics', 'WHO — Immunization, vaccines and biologicals', 'Guerra et al., Lancet Infect Dis 2017'),
  E('npi', 'response', 'WHO — Non-pharmaceutical public health measures for pandemic influenza (2019)', 'ECDC — Guidelines for the use of NPIs'),
  E('tracing', 'response', 'WHO — Contact tracing guidance', '衛生福利部疾病管制署 (Taiwan CDC)', 'JIHS (Japan Institute for Health Security)'),
  E('phi717', 'response', 'Frieden et al., Lancet 2021', 'Resolve to Save Lives — 7-1-7 Alliance', 'WHO — Early action reviews'),
  E('infodemic', 'response', 'WHO — Infodemic management', 'US CDC — Crisis and Emergency Risk Communication (CERC)'),
  E('pheic', 'governance', 'WHO — International Health Regulations (2005)', 'WHO — IHR amendments, WHA77 (2024)'),
  E('mission100', 'governance', 'CEPI — 100 Days Mission', 'International Pandemic Preparedness Secretariat'),
]);
const categoryKey = (c) => [`ui.codexCat.${c}`, `codex.cat.${c}`].find(hasKey);

export function CodexScreen(app, { entry } = {}) {
  const scope = createScope();
  const listEl = h('nav', { class: 'codex-list', 'aria-label': T('ui.menu.codex') });
  const article = h('article', { class: 'codex-article panel', tabIndex: 0 });
  const search = h('input', { type: 'search', class: 'text-input codex-search', placeholder: T('ui.codexSearch'), 'aria-label': T('ui.codexSearch') });
  let cur = registry.has(entry) ? entry : registry.keys().next().value;
  const matches = (e) => { const q = search.value.trim().toLowerCase(); return !q || `${t(e.titleKey)} ${t(e.bodyKey)}`.toLowerCase().includes(q); };
  function drawList() {
    const groups = new Map();
    for (const e of registry.values()) if (matches(e)) groups.set(e.category, [...(groups.get(e.category) ?? []), e]);
    clear(listEl).append(...[...groups].map(([cat, items]) => h('section', null, h('h2', { class: 'codex-cat' }, categoryKey(cat) ? T(categoryKey(cat)) : cat),
      items.map((e) => { const locked = !!e.isLocked?.(); return h('button', { type: 'button', class: 'codex-item', 'aria-current': e.id === cur ? 'true' : undefined, 'aria-disabled': locked ? 'true' : undefined, on: { click: () => { if (locked) { uiSound('ui.error'); return; } uiSound('ui.click'); open(e.id); } } }, h('span', null, locked ? T('ui.codexLocked') : T(e.titleKey)), locked && icon('lock')); }))));
    if (!groups.size) listEl.append(h('p', { class: 'codex-none' }, T('ui.codexNone')));
  }
  function drawArticle() {
    const e = registry.get(cur); if (!e) return; const cat = categoryKey(e.category);
    clear(article).append(...[h('div', { class: 'kicker' }, cat ? T(cat) : e.category), h('h2', { class: 'codex-title' }, T(e.titleKey)), h('div', { class: 'prose' }, richText(t(e.bodyKey))),
      e.sources?.length ? h('footer', { class: 'codex-sources' }, h('h3', null, T('ui.codexSources')), h('ul', null, e.sources.map((s) => h('li', null, String(s))))) : null].filter(Boolean));
    article.scrollTop = 0;
  }
  function open(id) { cur = id; for (const b of listEl.querySelectorAll('.codex-item')) b.removeAttribute('aria-current'); drawArticle(); drawList(); listEl.querySelector('[aria-current]')?.focus({ preventScroll: true }); animate(article, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 220 }); }
  search.addEventListener('input', drawList);
  scope.add(arrowNav(listEl, '.codex-item'));
  const redraw = () => { drawList(); drawArticle(); };
  scope.add(onLangChange(redraw)); watchers.add(redraw); scope.add(() => watchers.delete(redraw)); redraw();
  return { el: Page({ app, title: T('ui.menu.codex'), class: 'page-codex' }, h('div', { class: 'codex-side' }, search, listEl), article).el, destroy: () => scope.destroy() };
}
