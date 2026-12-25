// Cold open: from deep space to the night side, to one empty square, to one chair. ~95 s.
import { L, S, push, cue } from '../lib.js';
import { t } from '../../i18n/index.js';

const ROUTES = [[18.6, 98.9, 13.7, 100.7], [13.7, 100.7, 25.1, 55.4], [13.7, 100.7, 1.35, 104], [13.7, 100.7, 25.08, 121.2], [25.1, 55.4, 51.5, -0.4], [1.35, 104, -33.9, 151.2], [25.08, 121.2, 35.6, 139.8], [51.5, -0.4, 40.6, -73.8], [35.6, 139.8, 33.9, -118.4], [25.1, 55.4, -1.3, 36.9], [51.5, -0.4, 6.6, 3.3], [40.6, -73.8, -23.4, -46.5]];
const flights = ROUTES.map(([a, b, c, d], i) => ({ id: `ci-${i}`, from: [a, b], to: [c, d], load: 0.8, infected: Math.min(1, 0.35 + i * 0.06) }));

export function intro() {
  return { id: 'intro', beats: [
    { black: true, sun: { lon: 100, phase: 'night' }, layer: 'none', flights: [], grade: ['cold', 0.8], music: ['none', 0], ambience: ['space', 0.6], fx: { grid: 0 },
      shots: [push(12, 70, 7.4, 5.4, 15, { fromLon: 40 })], min: 11, lead: 3.4, lines: [L('cine.intro.1', null, { gap: 0.8 }), L('cine.intro.2')], tail: 1.2,
      cues: [cue(0.4, 'black', { value: false, seconds: 4.5 }), cue(6.6, 'sfx', { name: 'heartbeat', gain: 0.6 })] },
    { shots: [push(16, 100, 1.5, 1.42, 13, { fromLon: 92, tilt: 56, heading: 34, fromHeading: 22, dof: 0.6 })], music: ['briefing', 0.15], lines: [L('cine.intro.3')], lead: 2.2, min: 10.5, tail: 1.6,
      cues: [cue(-1, 'black', { value: 0.85, seconds: 0.9 }), cue(0.1, 'black', { value: false, seconds: 1.2 }), cue(0.9, 'dateline', { rows: [t('cine.intro.where'), t('cine.intro.time'), '18.80°N  98.95°E'] })] },
    { black: 0.86, shots: [push(16, 100, 1.42, 1.38, 22, { tilt: 56, heading: 34, dof: 1 })], lines: [L('cine.intro.4', null, { gap: 1.1 }), L('cine.intro.5')], lead: 2.4, tail: 1.6,
      cues: [cue(0.2, 'insert', { kind: 'silence', size: 'wide', caption: t('cine.intro.grid'), legend: null }), cue(1.6, 'lower', { place: 'under', text: t('cine.intro.gridSub') }), cue(3.2, 'sfx', { name: 'tick' })] },
    { black: false, shots: [push(14, 101, 2.4, 1.75, 9, { tilt: 40, heading: -20, fromHeading: -34, shake: 0.5 })], grade: ['crisis', 0.75], music: ['tension', 0.55], ambience: ['none', 0], lines: [L('cine.intro.6')], lead: 1.6, min: 6, tail: 1.2,
      cues: [cue(0, 'sfx', { name: 'impact' }), cue(0, 'flash', { color: '#ff4d5e', strength: 0.22 }), cue(0.25, 'pulse', { lat: 18.8, lon: 98.95, kind: 'spillover', scale: 1.4 })] },
    { shots: [push(20, 88, 2.1, 3.1, 14, { fromLon: 101, tilt: 12, fromTilt: 34, orbit: -1.2 })], flights, music: ['tension', 0.7], lines: [L('cine.intro.7')], lead: 1.4, min: 10.5, tail: 2,
      cues: [cue(1.2, 'counter', { value: 36, from: 0, seconds: 5, place: 'right', sub: t('cine.intro.hours') }), cue(1.2, 'sfx', { name: 'whoosh' }), cue(3.2, 'pulse', { lat: 25.1, lon: 55.4, kind: 'alert' }), cue(4.4, 'pulse', { lat: 51.5, lon: -0.4, kind: 'alert' }), cue(5, 'pulse', { lat: 25.08, lon: 121.2, kind: 'alert' })] },
    { shots: [push(47, 7, 1.7, 1.42, 24, { fromLon: -4, tilt: 60, heading: 70, fromHeading: 56, dof: 0.5 })], flights: [], sun: { lon: 7, phase: 'dusk' }, grade: ['cold', 0.55], music: ['briefing', 0.4], ambience: ['ops-room', 0.5], lead: 2, lines: [L('cine.intro.8', null, { gap: 0.8 }), L('cine.intro.9')], tail: 1.4,
      cues: [cue(0.2, 'sfx', { name: 'whoosh', gain: 0.6 }), cue(1.2, 'marker', { lat: 46.2, lon: 6.14, kind: 'hq' }), cue(1.4, 'pulse', { lat: 46.2, lon: 6.14, kind: 'success' })] },
    { shots: [push(28, 30, 4.6, 4.1, 9, { tilt: 0 })], sun: { lon: 118, phase: 'day' }, black: 0.35, grade: ['neutral', 0], music: ['menu', 0.75], min: 7.4,
      cues: [cue(0, 'sfx', { name: 'impact' }), cue(0.3, 'title', { logo: true, text: 'MYSTIC', sub: t('cine.intro.org') })] },
    { black: false, shots: [push(24, 60, 3.6, 3.1, 24, { fromLon: 30, orbit: 1 })], sun: { lon: 60, phase: 'night' }, grade: ['cold', 0.6], music: ['briefing', 0.3], lead: 1.2, lines: [L('cine.intro.10', null, { gap: 1.2 }), L('cine.intro.11', null, { gap: 1.6 })], tail: 0.8 },
    { shots: [S(20, 82, 3.4, 9, { ease: 'outCubic' })], music: ['none', 0], black: 0.55, lead: 0.9, min: 7.5, tail: 2.4, lines: [L('cine.intro.12')], cues: [cue(0.5, 'sfx', { name: 'heartbeat' }), cue(-2.2, 'black', { value: true, seconds: 1.8 })] },
  ] };
}
