// Cold open, about 95 s. The camera never leaves low orbit until the title. Spotting: silence, one unanswered telephone,
// a pulse when the week turns bad, a held breath in the empty room; the main theme is heard in full only on the title card,
// and is cut dead before the last line. Shot lengths are written in bars of the main theme.
import { L, S, push, cue } from '../lib.js';
import { bars } from '../score.js';
import { t } from '../../i18n/index.js';

const ROUTES = [[18.6, 98.9, 13.7, 100.7], [13.7, 100.7, 25.1, 55.4], [13.7, 100.7, 1.35, 104], [13.7, 100.7, 25.08, 121.2], [25.1, 55.4, 51.5, -0.4], [1.35, 104, -33.9, 151.2], [25.08, 121.2, 35.6, 139.8], [51.5, -0.4, 40.6, -73.8], [35.6, 139.8, 33.9, -118.4], [25.1, 55.4, -1.3, 36.9], [51.5, -0.4, 6.6, 3.3], [40.6, -73.8, -23.4, -46.5]];
const flights = ROUTES.map(([a, b, c, d], i) => ({ id: `ci-${i}`, from: [a, b], to: [c, d], load: 0.8, infected: Math.min(1, 0.35 + i * 0.06) }));

export function intro() {
  const bar = bars('main');
  return { id: 'intro', beats: [
    // 1 · the night side, from close enough to see the towns. Nobody is speaking. Focus: the horizon, then the lights below it.
    { black: true, sync: false, sun: { lon: 78, phase: 'night' }, layer: 'none', flights: [], channels: {}, handheld: 0.35, grade: ['cold', 0.8, 0], music: ['none', 0], ambience: ['space', 0.55], fx: { grid: 0 },
      shots: [push(13, 82, 1.3, 1.25, 16, { fromLat: 8, fromLon: 66, tilt: 64, heading: 62, fromHeading: 50, dof: 0.5, fromFocus: 0.78, focus: 0.4, fov: 40 })], min: 11.5, lead: 4, lines: [L('cine.intro.1', null, { gap: 1.1 }), L('cine.intro.2')], tail: 1.6,
      cues: [cue(0.4, 'black', { value: false, seconds: 5 })] },
    // 2 · one valley, one clinic. Focus: a single point of light. The phone is allowed to ring out.
    { shots: [push(18.4, 99, 1.22, 1.185, 14, { fromLon: 97, fromLat: 16.6, tilt: 60, heading: 28, fromHeading: 16, dof: 0.75, fromFocus: 0.3, focus: 0.5, fov: 32 })], sun: { lon: 99, phase: 'night' }, ambience: ['field-rain', 0.4], lines: [L('cine.intro.3')], lead: 3, min: 11.5, tail: 2.4, sync: false,
      cues: [cue(-1.4, 'black', { value: 0.86, seconds: 1.3 }), cue(0.1, 'black', { value: false, seconds: 1.4 }), cue(0.9, 'dateline', { rows: [t('cine.intro.where'), t('cine.intro.time'), '18.80°N  98.95°E'] }), cue(4.6, 'sfx', { name: 'phone.unanswered', gain: 0.55 })] },
    // 3 · the empty square. A single line for solo strings: a question, not yet a threat.
    { black: 0.88, shots: [push(18.4, 99, 1.185, 1.17, 24, { tilt: 60, heading: 28, dof: 1, fov: 32 })], music: ['mystery', 0.2, 'unknown'], ambience: ['archive', 0.3], lines: [L('cine.intro.4', null, { gap: 1.2 }), L('cine.intro.5')], lead: 2.4, tail: 1.8,
      cues: [cue(0.2, 'insert', { kind: 'silence', size: 'wide', caption: t('cine.intro.grid'), legend: null }), cue(1.6, 'lower', { place: 'under', text: t('cine.intro.gridSub') }), cue(3.2, 'sfx', { name: 'tick' }), cue(-3.4, 'sfx', { name: 'paper', gain: 0.6 })] },
    // 4 · the other kind of week. One effect, one flash, the outbreak theme in five.
    { sync: false, black: false, shots: [push(18.8, 98.95, 1.55, 1.24, 9, { tilt: 48, heading: -24, fromHeading: -40, shake: 0.55, dof: 0.4, ease: 'outCubic' })], handheld: 1, grade: ['crisis', 0.8, 0.4], music: ['tension', 0.6, 'outbreak'], ambience: ['none', 0], lines: [L('cine.intro.6')], lead: 1.8, min: bars('outbreak', 2), tail: 1.2,
      cues: [cue(0, 'sfx', { name: 'braam', gain: 0.8 }), cue(0, 'flash', { color: '#ff4d5e', strength: 0.2 }), cue(0.25, 'pulse', { lat: 18.8, lon: 98.95, kind: 'spillover', scale: 0.9 })] },
    // 5 · thirty-six hours: run along the route instead of looking at it from outside.
    { shots: [{ ...push(17, 92, 1.42, 1.5, 6, { fromLon: 103, tilt: 46, heading: -72, dof: 0.25, ease: 'inSine' }) }, S(33, 48, 1.62, 6, { tilt: 42, heading: -58, orbit: -0.8 }), S(44, 12, 1.7, 5, { tilt: 30, heading: -30 })], sun: { lon: 52, phase: 'night' }, flights, music: ['tension', 0.75, 'outbreak'], lines: [L('cine.intro.7')], lead: 1.4, min: bars('outbreak', 4), tail: 2.2,
      cues: [cue(1.2, 'counter', { value: 36, from: 0, seconds: 5, place: 'right', sub: t('cine.intro.hours') }), cue(4.2, 'pulse', { lat: 25.1, lon: 55.4, kind: 'alert', scale: 0.7 }), cue(8.2, 'pulse', { lat: 51.5, lon: -0.4, kind: 'alert', scale: 0.7 }), cue(-2.85, 'sfx', { name: 'riser', gain: 0.7 })] },
    // 6 · the room. The drop, then nothing but ventilation. Focus racks from the lake to the horizon.
    { sync: false, shots: [push(46.4, 6.6, 1.3, 1.22, 26, { fromLon: 2, fromLat: 44, tilt: 62, heading: 70, fromHeading: 54, dof: 0.6, fromFocus: 0.34, focus: 0.72 })], flights: [], handheld: 0.25, sun: { lon: 6, phase: 'dusk' }, grade: ['cold', 0.5, 0.6], music: ['none', 0], ambience: ['ops-room', 0.6], lead: 3.2, lines: [L('cine.intro.8', null, { gap: 1 }), L('cine.intro.9')], tail: 1.8,
      cues: [cue(0, 'sfx', { name: 'sub.drop', gain: 0.8 }), cue(1.6, 'marker', { lat: 46.2, lon: 6.14, kind: 'hq' }), cue(-1.5, 'black', { value: true, seconds: 1.3 })] },
    // 7 · title: sunrise along the limb, the main theme from its first bar, two bars and a breath.
    { sync: false, black: true, shots: [push(6, 112, 1.46, 1.62, 13, { fromLon: 100, tilt: 50, heading: 78, fromHeading: 84, fov: 40, ease: 'outSine' })], sun: { lon: 122, phase: 'dawn' }, handheld: 0, grade: ['hope', 0.55, 0], score: ['main', 'full', 0.8, 'menu'], ambience: ['none', 0], min: bar * 2.5,
      cues: [cue(0.05, 'black', { value: 0.22, seconds: 2.6 }), cue(bar / 2, 'title', { logo: true, text: 'MYSTIC', sub: t('cine.intro.org') })] },
    // 8 · what the job is. The theme carries on underneath; the picture sinks back into the night.
    { black: false, shots: [push(20, 116, 1.4, 1.27, 26, { fromLon: 98, fromLat: 12, tilt: 58, heading: 40, fromHeading: 62, dof: 0.35 })], sun: { lon: 100, phase: 'night' }, grade: ['cold', 0.55, 5], lead: 1.4, lines: [L('cine.intro.10', null, { gap: 1.4 }), L('cine.intro.11', null, { gap: 1.8 })], tail: 1.4 },
    // 9 · cut the orchestra. One chair, one line. The phone rings once, on black.
    { sync: false, shots: [S(24, 121, 1.2, 9, { tilt: 60, heading: 30, ease: 'outCubic', dof: 0.8 })], music: ['none', 0], ambience: ['empty-room', 0.35], black: 0.62, lead: 1.6, min: 9, tail: 3.4, lines: [L('cine.intro.12')], cues: [cue(-3, 'black', { value: true, seconds: 1.6 }), cue(-1.3, 'sfx', { name: 'phone.ring', gain: 0.7 })] },
  ] };
}
