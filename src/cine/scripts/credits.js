// Credits, about 100 s: the roll (sources, a straight-faced crew list and one repair ticket that keeps coming back),
// then the jokes stop. The dedication stands still on the screen over a single instrument, and is not a joke.
import { h } from '../../ui/kit/dom.js';
import { emblem } from '../../ui/kit/icons.js';
import { push, cue } from '../lib.js';
import { t } from '../../i18n/index.js';

const ROWS = [['NASA Blue Marble', 'day', 'pd'], ['NASA Black Marble', 'night', 'pd'], ['Natural Earth', 'geo', 'pd'], ['three.js', 'engine', 'mit'], ['Rajdhani', 'font', 'ofl'], ['Orbitron', 'font', 'ofl'], ['JetBrains Mono', 'font', 'ofl']];
const paras = (key) => t(key).replace(/\*\*/g, '').split(/\n\s*\n/).map((p) => h('p', null, p));
const list = (group, ids) => h('section', null, h('h3', null, t(`cine.cred.${group}`)), h('dl', null, ids.map((id) => h('div', null, h('dt', null, t(`cine.cred.${group}.${id}`)), h('dd', null, t(`cine.cred.${group}.${id}V`))))));
const ticket = (n) => h('p', { class: ['cine-roll-ticket', n === 4 && 'is-closed'] }, t(`cine.cred.t${n}`));

export function credits(ctx) {
  const seconds = ctx?.seconds ?? 74;
  const content = [
    h('div', { class: 'cine-roll-mark' }, emblem({ class: 'cine-emblem' }), h('b', null, 'MYSTIC'), h('span', null, t('ui.gameSubtitle'))),
    h('p', { class: 'cine-roll-note' }, t('cine.cred.sim')),
    list('cast', ['epi', 'log', 'mic', 'plant', 'printer']),
    ticket(1),
    h('section', null, h('h3', null, t('ui.credits.assets')), h('dl', null, ROWS.map(([name, use, lic]) => h('div', null, h('dt', null, t(`ui.credits.use.${use}`)), h('dd', null, name, h('small', null, t(`ui.credits.lic.${lic}`))))))),
    ticket(2),
    list('crew', ['sheet', 'pen', 'food', 'meet']),
    h('section', null, h('h3', null, t('ui.credits.knowledge')), paras('ui.credits.knowledgeBody')),
    ticket(3),
    h('section', null, h('p', null, t('cine.cred.score')), h('p', null, t('cine.cred.harm'))),
    h('section', null, h('h3', null, t('ui.credits.disclaimerHead')), paras('ui.credits.disclaimer')),
    ticket(4),
  ];
  return { id: 'credits', beats: [
    { black: true, sync: false, flights: [], layer: 'none', channels: {}, sun: { lon: 24, phase: 'dusk' }, grade: ['cold', 0.4, 0], score: ['main', 'full', 0.6, 'menu'], ambience: ['space', 0.35], min: seconds,
      shots: [push(14, 60, 1.46, 1.5, seconds, { tilt: 50, heading: 78, orbit: 1.6, fov: 40, ease: 'linear' })], cues: [cue(0.2, 'black', { value: 0.5, seconds: 2.5 }), cue(0, 'roll', { content, seconds }), cue(58, 'music', { value: ['calm', 0.35, 'responders'] }), cue(-1.4, 'black', { value: true, seconds: 1.3 })] },
    // the towns at night, close; one instrument
    { sync: false, shots: [push(23.4, 120.6, 1.19, 1.2, 30, { fromLat: 22.4, tilt: 62, heading: 24, fromHeading: 14, dof: 0.5, fromFocus: 0.34, focus: 0.5 })], sun: { lon: 121, phase: 'night' }, grade: ['elegy', 0.45, 0], score: ['responders', 'solo', 0.4, 'calm'], ambience: ['none', 0], min: 19,
      cues: [cue(0.2, 'black', { value: 0.52, seconds: 2.4 }), cue(1.6, 'dedication', { title: t('cine.cred.ded1'), lines: t('cine.cred.ded2').split('\n') }), cue(-1.2, 'black', { value: 0.8, seconds: 1.1 })] },
    { sync: false, black: 0.72, shots: [push(23.4, 120.6, 1.2, 1.26, 9, { tilt: 60, heading: 24, dof: 0.4 })], min: 6.5, cues: [cue(0.9, 'quote', { text: t('cine.cred.ded3') })] },
    { sync: false, music: ['none', 0], shots: [push(23.4, 120.6, 1.26, 1.4, 8, { tilt: 56, heading: 26, ease: 'inSine' })], black: 0.6, min: 5.6, cues: [cue(0.6, 'quote', { text: t('cine.cred.last') }), cue(-1.8, 'black', { value: true, seconds: 1.6 })] },
  ] };
}
