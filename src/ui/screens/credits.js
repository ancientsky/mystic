// Credits, licences and the not-affiliated / not-medical-advice disclaimer.
import { h, T, richText, createScope } from '../kit/dom.js';
import { onLangChange, t } from '../../i18n/index.js';
import { Page, Wordmark } from './chrome.js';

const ROWS = [['NASA Blue Marble', 'pd'], ['NASA Black Marble', 'pd'], ['Natural Earth', 'pd'], ['three.js', 'mit'], ['Rajdhani', 'ofl'], ['Orbitron', 'ofl'], ['JetBrains Mono', 'ofl']];
const USE = { 'NASA Blue Marble': 'day', 'NASA Black Marble': 'night', 'Natural Earth': 'geo', 'three.js': 'engine', Rajdhani: 'font', Orbitron: 'font', 'JetBrains Mono': 'font' };

export function CreditsScreen(app) {
  const scope = createScope();
  const prose = (key) => { const el = h('div', { class: 'prose' }); const draw = () => el.replaceChildren(richText(t(key))); draw(); scope.add(onLangChange(draw)); return el; };
  const page = Page({ app, title: T('ui.menu.credits'), class: 'page-narrow page-credits' },
    h('div', { class: 'panel panel-pad credits' }, Wordmark({ size: 'md' }),
      h('section', { class: 'notice' }, h('h2', { class: 'section-title' }, T('ui.credits.disclaimerHead')), prose('ui.credits.disclaimer')),
      h('section', null, h('h2', { class: 'section-title' }, T('ui.credits.assets')), h('ul', { class: 'credit-list' }, ROWS.map(([name, lic]) => h('li', null, h('b', null, name), h('span', null, T(`ui.credits.use.${USE[name]}`)), h('span', { class: 'credit-lic' }, T(`ui.credits.lic.${lic}`)))))),
      h('section', null, h('h2', { class: 'section-title' }, T('ui.credits.knowledge')), prose('ui.credits.knowledgeBody')),
      h('section', null, h('h2', { class: 'section-title' }, T('ui.credits.privacyHead')), prose('ui.credits.privacy'))));
  return { el: page.el, destroy: () => scope.destroy() };
}
