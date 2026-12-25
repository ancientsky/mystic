// Credits roll: the shell's attribution strings plus the fictional-simulation disclaimer.
import { h } from '../../ui/kit/dom.js';
import { emblem } from '../../ui/kit/icons.js';
import { S, cue } from '../lib.js';
import { t } from '../../i18n/index.js';

const ROWS = [['NASA Blue Marble', 'day', 'pd'], ['NASA Black Marble', 'night', 'pd'], ['Natural Earth', 'geo', 'pd'], ['three.js', 'engine', 'mit'], ['Rajdhani', 'font', 'ofl'], ['Orbitron', 'font', 'ofl'], ['JetBrains Mono', 'font', 'ofl']];
const paras = (key) => t(key).replace(/\*\*/g, '').split(/\n\s*\n/).map((p) => h('p', null, p));

export function credits(ctx) {
  const seconds = ctx?.seconds ?? 46;
  const content = [
    h('div', { class: 'cine-roll-mark' }, emblem({ class: 'cine-emblem' }), h('b', null, 'MYSTIC'), h('span', null, t('ui.gameSubtitle'))),
    h('p', { class: 'cine-roll-note' }, t('cine.cred.sim')),
    h('section', null, h('h3', null, t('ui.credits.assets')), h('dl', null, ROWS.map(([name, use, lic]) => h('div', null, h('dt', null, t(`ui.credits.use.${use}`)), h('dd', null, name, h('small', null, t(`ui.credits.lic.${lic}`))))))),
    h('section', null, h('h3', null, t('ui.credits.knowledge')), paras('ui.credits.knowledgeBody')),
    h('section', null, h('p', null, t('cine.cred.score'))),
    h('section', null, h('h3', null, t('ui.credits.disclaimerHead')), paras('ui.credits.disclaimer')),
    h('p', { class: 'cine-roll-dedication' }, t('cine.cred.dedication')),
  ];
  return { id: 'credits', beats: [
    { black: true, flights: [], layer: 'none', sun: { lon: 20, phase: 'dusk' }, grade: ['cold', 0.4], music: ['menu', 0.55], ambience: ['space', 0.4], min: seconds,
      shots: [{ from: { lat: 10, lon: 10, distance: 3.6 }, lat: 10, lon: 10, distance: 3.6, seconds, orbit: 5, ease: 'linear' }], cues: [cue(0.2, 'black', { value: 0.5, seconds: 2.5 }), cue(0, 'roll', { content, seconds })] },
    { black: 0.8, shots: [S(6, 250, 5.2, 5)], min: 4.6, cues: [cue(0.4, 'quote', { text: t('cine.cred.last') }), cue(-1.3, 'black', { value: true, seconds: 1.2 })] },
  ] };
}
