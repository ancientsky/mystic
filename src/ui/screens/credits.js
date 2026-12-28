// Credits, licences and the not-affiliated / not-medical-advice disclaimer.
import { h, T, richText, createScope } from '../kit/dom.js';
import { onLangChange, t } from '../../i18n/index.js';
import '../soundtrack/strings.js';
import { Page, Wordmark } from './chrome.js';

// [name, what it is used for, licence]. Full inventory: docs/ASSETS.md
const ROWS = [['NASA Blue Marble', 'day', 'pd'], ['NASA Black Marble', 'night', 'pd'], ['GEBCO_08 Grid', 'relief', 'free'], ['NASA SVS Deep Star Maps · ESA/Gaia/DPAC', 'stars', 'pd'], ['Natural Earth', 'geo', 'pd'], ['taiwan-atlas', 'taiwan', 'mit'],
  ['Mapzen Terrain Tiles · USGS', 'terrain', 'free'], ['VSCO 2 CE · VCSL (Versilian Studios)', 'instruments', 'cc0'], ['Salamander Grand Piano V3 (Alexander Holm)', 'ost.use.piano', 'CC BY 3.0'], ['Versilian Studios · Karoryfer Samples · Virtuosity Drums · FreePats', 'ost.use', 'cc0'], ['MuseScore General (S. Christian Collins, Frank Wen, Michael Cowgill)', 'ost.use', 'mit'], ['BreezyVoice (MediaTek Research)', 'voice', 'apache'], ['Qwen3-TTS (Alibaba Cloud)', 'voice', 'apache'], ['Noto Serif TC', 'font', 'ofl'], ['Shippori Mincho', 'font', 'ofl'], ['Rajdhani', 'font', 'ofl'], ['Orbitron', 'font', 'ofl'], ['JetBrains Mono', 'font', 'ofl'], ['three.js', 'engine', 'mit']];

export function CreditsScreen(app) {
  const scope = createScope();
  const prose = (key) => { const el = h('div', { class: 'prose' }); const draw = () => el.replaceChildren(richText(t(key))); draw(); scope.add(onLangChange(draw)); return el; };
  const page = Page({ app, title: T('ui.menu.credits'), class: 'page-narrow page-credits' },
    h('div', { class: 'panel panel-pad credits' }, Wordmark({ size: 'md' }),
      h('section', { class: 'notice' }, h('h2', { class: 'section-title' }, T('ui.credits.disclaimerHead')), prose('ui.credits.disclaimer')),
      h('section', null, h('h2', { class: 'section-title' }, T('ui.credits.assets')), h('ul', { class: 'credit-list' }, ROWS.map(([name, use, lic]) => h('li', null, h('b', null, name), h('span', null, T(use.startsWith('ost.') ? use : `ui.credits.use.${use}`)), h('span', { class: 'credit-lic' }, lic.includes(' ') ? lic : T(`ui.credits.lic.${lic}`)))))),
      h('section', null, h('h2', { class: 'section-title' }, T('ui.credits.knowledge')), prose('ui.credits.knowledgeBody')),
      h('section', null, h('h2', { class: 'section-title' }, T('ui.credits.privacyHead')), prose('ui.credits.privacy'))));
  return { el: page.el, destroy: () => scope.destroy() };
}
