// Opening titles, one per campaign (40–70 s): cold open → title → name cards over establishing shots → the last quiet line.
// Each has its own visual grammar, colour script and theme. ctx: { year, lat, lon, title } matter for History only.
import { L, S, push, cue, isNum } from '../lib.js';
import { orbital, crane, dolly, topdown, held, whip, table, tableWide } from '../moves.js';
import { bars } from '../score.js';
import { t, tl, fmtNum, hasKey } from '../../i18n/index.js';
import { eraOf } from './epilogues.js';
import { abroadOpening } from './abroad.js';

export const OPENINGS = ['global', 'unknown', 'phantom', 'taiwan', 'history', 'abroad'];
const ROUTES = [[25.1, 121.2, 35.6, 139.8], [25.1, 121.2, 22.3, 113.9], [22.3, 113.9, 1.35, 104], [35.6, 139.8, 37.5, 126.5], [1.35, 104, -33.9, 151.2], [13.7, 100.7, 25.2, 55.4], [28.6, 77.1, 25.2, 55.4], [1.35, 104, 28.6, 77.1], [25.2, 55.4, 51.5, -0.4], [25.2, 55.4, -1.3, 36.9], [30.1, 31.4, 48.9, 2.5], [51.5, -0.4, 40.6, -73.8], [48.9, 2.5, 6.6, 3.3], [50, 8.6, 41, 28.8], [41, 28.8, 28.6, 77.1], [-1.3, 36.9, -26.1, 28.2], [6.6, 3.3, 51.5, -0.4], [40.6, -73.8, 33.9, -118.4], [40.6, -73.8, -23.4, -46.5], [33.9, -118.4, 35.6, 139.8], [19.4, -99.1, 33.9, -118.4], [-23.4, -46.5, -26.1, 28.2], [37.6, -122.4, 25.1, 121.2], [55.9, 37.4, 41, 28.8]];
const arcs = (n) => ROUTES.slice(0, n).map(([a, b, c, d], i) => ({ id: `op-${i}`, from: [a, b], to: [c, d], load: 0.75, infected: 0 }));
const K = (c, part) => t(`cine.open.${c}.${part}`);
const card = (at, c, n, place, style, params) => cue(at, 'card', { role: K(c, `c${n}.r`), name: t(`cine.open.${c}.c${n}.n`, params), place, style });

/** Orbital dawn; the first flights of the day wake up one after another. Main theme, all of it. */
function global(ctx, app) {
  const n = fmtNum(app.world?.countries?.length || 176); const b = bars('main');
  return [
    { black: true, sync: false, aspect: 'scope', sun: { lon: 112, phase: 'night' }, layer: 'none', channels: {}, flights: [], handheld: 0.2, grade: ['cold', 0.75, 0], music: ['none', 0], ambience: ['space', 0.5], fx: { grid: 0, borders: 0.35, atmosphere: 1.25 }, shots: orbital({ lat: 14, lon: 112 }, 21, { from: 1.42, to: 1.34, span: 34 }),
      lead: 5, gap: 1.6, tail: 2, min: 16, lines: [L('cine.open.global.1'), L('cine.open.global.2')], cues: [cue(0.4, 'black', { value: false, seconds: 4.5 }), cue(1.4, 'dateline', { rows: [K('global', 'time')] }), cue(1.5, 'sweep', { lon: 118, from: 'night', to: 'dawn', seconds: 15 }), ...[2, 5, 8, 12, 16].map((k, i) => cue(4 + i * 2.3, 'flights', { value: arcs(k) }))] },
    { sync: false, black: false, sun: { lon: 124, phase: 'dawn' }, flights: arcs(16), grade: ['hope', 0.5, 0.4], leak: ['warm', 0.4], score: ['main', 'full', 0.8, 'menu'], ambience: ['none', 0], shots: [push(8, 116, 1.44, 1.62, b * 2.6, { fromLon: 104, tilt: 50, heading: 78, fromHeading: 84, fov: 40, ease: 'outSine' })], min: b * 2.5, cues: [cue(b / 2, 'title', { logo: true, text: 'MYSTIC', sub: hasKey('campaign.global.title') ? t('campaign.global.title') : t('cine.intro.org') })] },
    { leak: false, sun: { lon: 20, phase: 'dusk' }, flights: arcs(20), black: 0.1, grade: ['cold', 0.4], shots: dolly({ lat: 40, lon: 14 }, b * 2.2), min: b * 2, cues: [card(0.8, 'global', 1, 'bl')] },
    { sync: false, sun: { lon: 34, phase: 'day' }, grade: ['kodachrome', 0.35], shots: crane({ lat: 0.5, lon: 34 }, b * 2.1, { heading: -30 }), min: b * 2, cues: [card(0.6, 'global', 2, 'tr', undefined, { n })] },
    { sync: false, black: 0.22, sun: { lon: 6, phase: 'night' }, grade: ['cold', 0.7], shots: topdown({ lat: 46.2, lon: 6.4 }, b * 2.1, { from: 1.75, to: 1.23 }), min: b * 2, cues: [card(0.6, 'global', 3, 'bl'), cue(b * 1.2, 'sfx', { name: 'projector', gain: 0.35 })] },
    { sync: false, black: 0.3, sun: { lon: 100, phase: 'night' }, grade: ['mystery', 0.7], music: ['mystery', 0.25, 'unknown'], shots: held({ lat: 19, lon: 100 }, 8, { at: 1.24, tilt: 62, dof: 0.8 }), min: 7, cues: [card(0.8, 'global', 4, 'center'), cue(4.2, 'pulse', { lat: 18.8, lon: 98.95, kind: 'spillover', scale: 0.16 })] },
    { sync: false, black: 0.55, flights: [], music: ['none', 0], ambience: ['ops-room', 0.45], shots: held({ lat: 46.2, lon: 6.1 }, 11, { at: 1.22, tilt: 60 }), lead: 1.4, tail: 2.6, lines: [L('cine.open.global.3')], cues: [cue(-2.4, 'black', { value: true, seconds: 0.9 }), cue(-1.6, 'sfx', { name: 'phone.ring', gain: 0.7 })] },
  ];
}
/** Macro darkness, one bedside light, paper. The planet is seen once, far away and without explanation. */
function unknown() {
  const b = bars('unknown');
  return [
    { black: 0.96, sync: false, aspect: 'scope', sun: { lon: 100, phase: 'night' }, layer: 'none', channels: {}, flights: [], handheld: 0, grade: ['mystery', 0.9, 0], music: ['none', 0], ambience: ['hospital-night', 0.45], fx: { grid: 0, borders: 0.3 }, leak: ['cold', 0.18], shots: held({ lat: 24, lon: 96 }, 40, { at: 1.2, tilt: 66, dof: 1 }), lead: 4.5, gap: 1.7, tail: 2, lines: [L('cine.open.unknown.1'), L('cine.open.unknown.2')], cues: [cue(0.4, 'insert', { kind: 'bedside', size: 'full', data: {} })] },
    { sync: false, black: 0.94, leak: ['amber', 0.24], ambience: ['archive', 0.35], music: ['mystery', 0.3, 'unknown'], shots: held({ lat: 24, lon: 96 }, 30, { at: 1.2, tilt: 66, dof: 1 }), lead: 2.4, tail: 1.8, min: 9, lines: [L('cine.open.unknown.3')], cues: [cue(0, 'insert', { kind: 'paper', size: 'full', data: { rows: 9, scale: 2, open: [4], drop: 0.12, shift: 0.1 } }), cue(0.1, 'sfx', { name: 'paper', gain: 0.8 }), cue(1.2, 'sfx', { name: 'stamp', gain: 0.35 })] },
    { sync: false, black: true, leak: false, score: ['unknown', 'solo', 0.45, 'mystery'], ambience: ['none', 0], min: b * 2, cues: [cue(0.9, 'title', { style: 'elegy', text: K('unknown', 'title'), sub: K('unknown', 'sub') })] },
    { black: 0.9, keep: false, min: b * 1.5, sync: false, cues: [cue(0, 'insert', { kind: 'paper', size: 'full', data: { rows: 9, shift: 0.2, open: [4] } }), card(0.7, 'unknown', 1, 'tl')], leak: ['amber', 0.2] },
    { black: 0.36, leak: false, min: b * 1.6, sun: { lon: 60, phase: 'night' }, grade: ['mystery', 1], fx: { nightFill: 0.4 }, shots: orbital({ lat: 30, lon: 70 }, b * 1.7, { from: 1.24, to: 1.2, tilt: 68 }), cues: [card(0.7, 'unknown', 2, 'tl')] },
    { sync: false, black: 0.94, min: b * 1.5, cues: [cue(0, 'insert', { kind: 'desk', size: 'full', data: { cold: 1 } }), card(0.7, 'unknown', 3, 'bl')], ambience: ['archive', 0.3] },
    { sync: false, black: 0.96, music: ['none', 0], ambience: ['hospital-night', 0.4], lead: 1.6, gap: 0.6, tail: 3.4, lines: [L('cine.open.unknown.4')], cues: [cue(0, 'insert', { kind: 'bedside', size: 'full', data: { stop: 10 } }), cue(-2.2, 'black', { value: true, seconds: 1.4 })] },
  ];
}
/** The handset layer: one phone, a family, a city, the night side of the world. Then the picture itself turns out to be a feed. */
function phantom(ctx, app) {
  const b = bars('phantom'); const list = phones(app); const at = { lat: 25.03, lon: 121.52 }; const project = (lat, lon) => app.renderer?.getScreenPosition?.(lat, lon); const lit = (t0, more) => cue(0, 'insert', { kind: 'phones', size: 'full', data: { list, project, t0, ...more } });
  const night = { layer: 'none', flights: [], channels: { lights: 0.8 }, handheld: 0.4, sun: { lon: 118, phase: 'night' } };
  return [
    { ...night, black: true, sync: false, aspect: 'scope', grade: ['phantom', 0.8, 0], music: ['none', 0], ambience: ['empty-room', 0.3], fx: { grid: 0, borders: 0.12, nightFill: 0.6 }, shots: [push(24.4, 121.1, 1.17, 1.27, 15, { tilt: 56, heading: -14, fromHeading: -4, dof: 0.35, fov: 32 })], lead: 2.6, gap: 1.8, tail: 1.2, min: 13, lines: [L('cine.open.phantom.1'), L('cine.open.phantom.2')],
      cues: [cue(0.2, 'black', { value: false, seconds: 2 }), lit(0, { still: 3 }), cue(1.6, 'sfx', { name: 'phone.buzz', gain: 0.9 }), cue(7, 'sfx', { name: 'phone.buzz', gain: 0.5 }), cue(8.1, 'sfx', { name: 'phone.buzz', gain: 0.35 })] },
    { ...night, sync: false, ambience: ['server-room', 0.3], shots: [push(24, 108, 1.3, 1.8, 11, { fromLat: 25, fromLon: 120, tilt: 32, fromTilt: 54, heading: 20, orbit: 0.6, ease: 'inCubic' })], lead: 1.2, tail: 1.4, min: 9.5, lines: [L('cine.open.phantom.3')], cues: [lit(13), cue(0.3, 'sfx', { name: 'notify.swarm', gain: 0.7 }), cue(-2.85, 'sfx', { name: 'riser', gain: 0.5 })] },
    { ...night, sync: false, black: 0.3, score: ['phantom', 'full', 0.75, 'phantom'], ambience: ['none', 0], shots: [push(20, 108, 1.7, 1.78, b * 3.4, { tilt: 40, heading: 26, orbit: 1.4, fov: 40 })], min: b * 3, cues: [lit(60), cue(0, 'glitch', { amount: 1 }), cue(0.05, 'title', { style: 'plain', tone: 'magenta', text: K('phantom', 'title'), sub: K('phantom', 'sub') }), cue(b * 1.5, 'glitch', { amount: 0.7 }), cue(b * 2.6, 'glitch', { amount: 1 })] },
    ...[[1, 'bl', { lat: 36.2, lon: 138.6 }], [2, 'tr', { lat: 13.2, lon: 121.6 }], [3, 'bl', { lat: 24, lon: 79 }]].map(([n, place, p]) => ({ black: 0.05, sync: n === 1 ? undefined : false, shots: n === 2 ? topdown(p, b * 2.3, { from: 1.46, to: 1.26 }) : held(p, b * 2.3, { at: 1.27, tilt: 56, heading: n * 20 }), min: b * 2.1, sun: { lon: p.lon, phase: 'night' }, cues: [lit(60), cue(0, 'glitch', { amount: 0.5 }), card(0.25, 'phantom', n, place, 'feed')] })),
    { sync: false, black: 0.6, min: b * 2, cues: [cue(0, 'insert', { kind: 'feed', size: 'full', data: { glitch: 2.4 } }), card(0.4, 'phantom', 4, 'center', 'feed'), cue(2.4, 'sfx', { name: 'static', gain: 0.6 })] },
    { ...night, sync: false, black: 0, music: ['none', 0], ambience: ['empty-room', 0.35], shots: held(at, 8, { at: 1.2, tilt: 58, dof: 0.6 }), min: 6.4, cues: [cue(0, 'insert', { kind: 'phones', size: 'full', data: { list, project, t0: 60, off: 0.8, fade: 2.6 } }), cue(3.8, 'sfx', { name: 'phone.buzz', gain: 0.8 }), cue(3.8, 'insert', { kind: 'phones', size: 'full', data: { list: list.slice(0, 1), project, t0: 60, off: 1.2, fade: 0 } }), cue(-1.2, 'black', { value: true, seconds: 0.9 })] },
  ];
}
/** Phones in the order they wake: one flat in Taipei, a family, other families, everybody. Each knows who told it. */
export function phones(app) {
  const h = (i) => { const x = Math.sin(i * 91.7 + 13.1) * 9631.7; return x - Math.floor(x); }; const homes = (app.world?.cities?.length ? app.world.cities : app.world?.countries ?? []).map((c) => ({ lat: c.lat, lon: c.lon, pop: c.pop || 1e6 })); const all = [];
  const isle = [[25.03, 121.52], [24.99, 121.45], [24.95, 121.23], [24.15, 120.67], [23.0, 120.2], [22.63, 120.32], [24.8, 120.97], [23.48, 120.45], [23.98, 121.6]];
  isle.forEach(([lat, lon], c) => { for (let i = 0; i < 9; i++) all.push({ lat: lat + (h(i + c * 9) - 0.5) * 0.24, lon: lon + (h(i + c * 9 + 500) - 0.5) * 0.18 }); });
  homes.forEach((c, k) => { const n = Math.min(24, 3 + Math.round(Math.sqrt(c.pop / 2e5))); for (let i = 0; i < n; i++) { const r = Math.sqrt(h(k * 31 + i)) * Math.min(1.5, 0.3 + n * 0.05); const a = i * 2.4; all.push({ lat: c.lat + Math.sin(a) * r, lon: c.lon + Math.cos(a) * r }); } });
  const far = (p) => { let dl = Math.abs(p.lon - 121.5); if (dl > 180) dl = 360 - dl; return Math.hypot(p.lat - 25, dl); }; all.sort((x, y) => far(x) - far(y)); const list = all.slice(0, 900); const wake = [1.6, 6.8, 7.4, 8, 8.3, 8.7]; // then faster and faster
  return list.map((p, i) => ({ ...p, big: i === 0, at: wake[i] ?? 9 + 8.8 * Math.pow(i / list.length, 0.34) + h(i) * 0.8, from: i ? Math.floor(h(i + 77) * Math.min(i, 40 + i * 0.4)) : null }));
}
/** From the sea at blue hour, over the range, down to the table; the counties light up from north to south. Recorder and strings. */
function taiwan() {
  const b = bars('taiwan'); const c = (n, place, shot, x) => ({ sync: false, black: 0.34, ambience: ['ops-room', 0.4], shots: shot, min: b * 1.2, cues: [card(0.4, 'taiwan', n, place), ...(x ?? [])] });
  return [
    { black: true, sync: false, aspect: 'scope', theater: false, sun: { lon: 121, phase: 'night' }, layer: 'none', flights: [], channels: {}, handheld: 0.45, grade: ['cold', 0.6, 0], music: ['none', 0], ambience: ['harbour', 0.6], fx: { grid: 0, borders: 0.2, nightFill: 1.7 }, shots: [push(23.9, 122.1, 1.17, 1.19, 16, { fromLat: 22.6, fromLon: 126.6, tilt: 70, heading: -72, fromHeading: -62, dof: 0.4, fromFocus: 0.74, focus: 0.62, fov: 34, ease: 'inOutSine' })], lead: 3.2, tail: 1.4, min: 11, lines: [L('cine.open.taiwan.1')], cues: [cue(0.4, 'black', { value: false, seconds: 4 }), cue(1.2, 'dateline', { rows: [K('taiwan', 'time'), '23.90°N  125.40°E'] }), cue(1, 'sweep', { lon: 121, from: 'night', to: 'dawn', seconds: 20 })] },
    { sync: false, sun: { lon: 127, phase: 'dawn' }, grade: ['kodachrome', 0.3, 0], fx: { grid: 0, borders: 0.05, nightFill: 1 }, score: ['taiwan', 'chamber', 0.6, 'taiwan'], ambience: ['wind-coast', 0.3], leak: ['warm', 0.3], shots: [push(24.6, 121.3, 1.145, 1.17, 16, { fromLat: 22.4, fromLon: 120.75, tilt: 66, heading: 18, fromHeading: 26, dof: 0.35, fov: 36, ease: 'linear' })], lead: 1.4, tail: 1.4, min: 10, lines: [L('cine.open.taiwan.2')] },
    { sync: false, leak: false, theater: true, black: true, grade: ['theatre', 0.7, 0], ambience: ['ops-room', 0.4], shots: tableWide(15, { from: 1.55, to: 2.2 }), lead: 2.6, tail: 1.4, min: 11, lines: [L('cine.open.taiwan.3')], cues: [cue(0.3, 'black', { value: false, seconds: 1.4 }), cue(1, 'ignite', { seconds: 7.5 })] },
    { black: 0.38, score: ['taiwan', 'full', 0.75, 'taiwan'], min: b * 2, shots: tableWide(b * 2.2, { from: 2.2, to: 2.7, tilt: 40, heading: -4 }), cues: [cue(0.4, 'title', { text: K('taiwan', 'title'), sub: K('taiwan', 'sub') })] },
    // the people it is about, before the counties they work for
    { sync: false, black: 0.96, min: 7.2, ambience: ['field-rain', 0.55], cues: [cue(0, 'insert', { kind: 'queue', size: 'full', data: { step: 3.4, still: 12 } })] },
    c(1, 'tr', table({ lat: 25.02, lon: 121.4 }, b * 2)), { sync: false, black: 0.96, min: b * 1.35, ambience: ['field-rain', 0.4], cues: [cue(0, 'insert', { kind: 'scooter', size: 'full', data: { still: 6 } }), card(0.5, 'taiwan', 2, 'tr'), cue(0.3, 'sfx', { name: 'scooter', gain: 0.4 })] }, c(3, 'tr', table({ lat: 24.1, lon: 120.7 }, b * 2, { heading: -50, rack: [0.6, 0.42] })), c(4, 'bl', table({ lat: 23.9, lon: 121.5 }, b * 2, { heading: 60 })),
    { sync: false, black: 0.96, music: ['none', 0], ambience: ['press-room', 0.5], min: 8, cues: [cue(0.1, 'insert', { kind: 'mics', size: 'full', data: { live: 5, hour: 14 } }), ...[1, 2, 3, 4].map((s) => cue(s, 'sfx', { name: 'tick', gain: 0.5 })), cue(5, 'sfx', { name: 'camera', gain: 0.7 }), cue(-1.3, 'black', { value: true, seconds: 0.9 })] },
  ];
}
/** The clock runs backwards to the year; then ink, paper and the light of the time. No jokes here: these people were real. */
function history(ctx) {
  const now = new Date().getFullYear(); const y = isNum(ctx.year) ? ctx.year : null; const p = isNum(ctx.lat) && isNum(ctx.lon) ? { lat: ctx.lat, lon: ctx.lon } : { lat: 23.7, lon: 120.95 }; const e = eraOf(y); const old = y != null && y < 1950; const title = ctx.title ? tl(ctx.title) : K('history', 'title');
  const ink = { size: 'full', data: { land: false, ink: '66,46,26', paper: old ? '204,190,160' : '196,200,196', alpha: old ? 0.26 : 0.2 } }; const plain = (n) => new Intl.NumberFormat('en', { useGrouping: false }).format(Math.round(n));
  return [
    { black: 0.8, sync: false, sun: { lon: p.lon, phase: 'dusk' }, layer: 'none', flights: [], channels: e.dark ? { lights: old ? 1 : e.dark } : {}, handheld: 0.2, grade: ['neutral', 0, 0], music: ['none', 0], ambience: ['archive', 0.55], fx: { grid: 0, borders: 0.3 }, shots: [push(p.lat, p.lon, 1.9, 1.5, 13, { tilt: 30, heading: 0, fromHeading: 26, orbit: -1.2, ease: 'inOutSine' })], lead: 1.2, gap: 2.4, tail: 2, min: 12, lines: [L('cine.open.history.1'), L('cine.open.history.2')],
      cues: [y != null && cue(2.2, 'counter', { from: now, value: y, format: plain, seconds: 6.5 }), ...[2.4, 3.1, 3.7, 4.3, 5, 5.8, 6.9, 8.2].map((s) => cue(s, 'sfx', { name: 'tick', gain: 0.35 })), cue(2.2, 'grade', { value: [e.grade, 0.95, 7] }), cue(2.1, 'sfx', { name: 'projector', gain: 0.4 })] },
    { sync: false, black: 0.04, sun: { lon: p.lon, phase: 'day' }, grade: ['paper', 1, 0], fx: { grid: 0.6, borders: 3 }, shots: topdown(p, 13, { from: 1.75, to: 1.42 }), music: ['mystery', 0.35, 'main', e.era], ambience: ['archive', 0.25], leak: ['amber', 0.2], min: 10, cues: [cue(0, 'insert', { kind: 'engraving', ...ink }), cue(0.1, 'sfx', { name: 'paper', gain: 0.8 }), cue(3.2, 'dateline', { rows: [y != null ? t('cine.open.history.year', { year: String(y) }) : null, title].filter(Boolean) })] },
    { sync: false, leak: false, black: old ? 0.4 : 0.25, sun: { lon: p.lon, phase: old ? 'day' : 'dawn' }, grade: [e.grade, 0.95, 0], fx: { grid: 0, borders: 0.3 }, shots: crane(p, 12, { from: 1.18, to: 1.42 }), min: 9.5, cues: [cue(0.8, 'title', { style: 'elegy', kicker: y != null && !title.includes(String(y)) ? t('cine.open.history.year', { year: String(y) }) : null, text: title })] },
    { sync: false, black: 0.1, sun: { lon: p.lon, phase: 'day' }, shots: dolly(p, 9, { from: 1.3, to: 1.26 }), min: 7.5, cues: [card(0.7, 'history', 1, 'bl')] },
    { sync: false, black: 0.95, min: 8, cues: [cue(0, 'insert', { kind: 'names', size: 'full', data: { rate: 13 } }), card(1.2, 'history', 2, 'center'), cue(0.6, 'sfx', { name: 'typewriter', gain: 0.4 })] },
    { sync: false, black: old ? 0.7 : 0.55, music: ['none', 0], ambience: ['archive', 0.5], sun: { lon: p.lon, phase: old ? 'day' : 'dusk' }, shots: held(p, 14, { at: 1.26 }), lead: 1.4, tail: 2.6, lines: [L('cine.open.history.3')], cues: [cue(-2, 'black', { value: true, seconds: 1.6 })] },
  ];
}
const FILMS = { global, unknown, phantom, taiwan, history, abroad: abroadOpening };
export function opening(ctx, app, id) { const f = Object.hasOwn(FILMS, id) ? FILMS[id] : null; return f ? { id: `opening:${id}`, beats: f(ctx, app) } : null; }

/** Quiet scenes after the end: each campaign hints at the next one. */
export const POST = { global: 'unknown', unknown: 'phantom', phantom: 'taiwan', taiwan: 'history', history: 'global' };
export function postCredits(ctx, app, id) {
  if (!Object.hasOwn(POST, id)) return null; const line = (n) => L(`cine.post.${id}.${n}`); const scene = {
    global: { amb: ['server-room', 0.3], ins: { kind: 'door', data: { slide: 5, box: 1 } }, snd: [5, 'doorbell', 0.4], end: 'paper' },
    unknown: { amb: ['empty-room', 0.35], ins: { kind: 'windows', data: { off: 9, house: 'tower' } }, snd: [1.5, 'phone.buzz', 0.8], end: 'phone.buzz' },
    phantom: { amb: ['ops-room', 0.35], ins: { kind: 'desk', data: { dawn: 2, cold: 30, ring: 6 } }, snd: [6, 'phone.ring', 0.6], end: 'door' },
    taiwan: { amb: ['archive', 0.5], ins: { kind: 'paper', data: { tone: '204,190,160', form: 'ledger', note: 7 } }, snd: [0.6, 'paper', 0.9], end: 'paper' },
    history: { amb: ['archive', 0.5], ins: { kind: 'desk', data: { cold: 1, ring: 8 } }, snd: [8, 'phone.ring', 0.7], end: 'phone.ring' } }[id];
  return { id: `postcredits:${id}`, beats: [
    { black: true, sync: false, aspect: 'scope', layer: 'none', flights: [], channels: {}, grade: ['cold', 0.6, 0], music: ['none', 0], ambience: scene.amb, min: 2.4 },
    { sync: false, black: 0.95, lead: 2.4, gap: 2.2, tail: 2.8, min: 12, lines: [line(1), line(2)], cues: [cue(0, 'insert', { size: 'full', ...scene.ins }), cue(scene.snd[0], 'sfx', { name: scene.snd[1], gain: scene.snd[2] }), cue(-2, 'black', { value: true, seconds: 1.1 })] },
    { sync: false, black: true, ambience: ['none', 0], min: 2.6, cues: [cue(0.3, 'sfx', { name: scene.end, gain: 0.7 })] },
  ] };
}
