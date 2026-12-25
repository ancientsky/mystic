// Epilogue openers for the story campaigns: 20 to 30 seconds between the last decision and the campaign's own debrief.
// One image, the title, one closing line. The debrief tells what happened; the scene only says how it felt, so nothing
// here states the answer to the mystery. Cue ids: `epilogue:<endingId>`; see docs/CINE_API.md.
// ctx = { title: {zh,en,ja}, tone?, days?, year?, lat?, lon?, summary? }
import { L, push, cue, countryOf, isNum } from '../lib.js';
import { bars } from '../score.js';
import { ending, HOME, TONE } from './endings.js';
import { t, tl, fmtNum, hasKey } from '../../i18n/index.js';

const V = (lat, lon, from, to, tilt, heading, more) => ({ lat, lon, from, to, tilt, heading, ...more });
const U = (form, i = 0.35) => ['unknown', form, i, 'mystery']; const P = (form, i = 0.4) => ['phantom', form, i, 'phantom']; const M = (form, i = 0.6) => ['main', form, i, 'hope']; const R = (form, i = 0.5) => ['responders', form, i, 'hope']; const X = (form, i = 0.3) => ['loss', form, i, 'elegy'];
const HQ = [46.4, 7]; /* = "at the desk": replaced by seat() below */ const SEA = [24, -42]; const ICE = [66, 98]; const STEPPE = [47, 84]; const GULF = [25.5, 53];
// Points for the handset glow: a deterministic scatter around a place.
const crowd = (lat, lon, n, r, v = 1) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996; const d = r * Math.sqrt((i + 0.5) / n); return { lat: lat + d * Math.sin(a), lon: lon + (d * Math.cos(a)) / Math.cos((lat * Math.PI) / 180), intensity: v * (0.45 + 0.55 * ((i * 37) % 10) / 10) }; });
const everyone = (v) => ({ fog: v });

/**
 * id → [tone, view, { sun, grade, place, score (null = silence), sfx: [at, name, gain], motif, channels, handsets, glitch: [seconds] }]
 * Tones are the packs' own; ctx.tone wins.
 */
const EPI = {
  // ---- UNKNOWN
  'e.mandate-lost': ['grim', V(...HQ, 1.2, 1.36, 60, 40), { sun: 'dusk', place: 'empty-room', score: null, sfx: [3, 'door', 0.5] }],
  'e.long-night': ['catastrophic', V(22, 40, 1.34, 1.34, 46, 60, { orbit: 0.6 }), { place: 'empty-room', score: null, channels: { lights: 0.9, fog: 0.4 } }],
  'e.wrong-war': ['catastrophic', V(30, 142, 1.3, 1.22, 58, -70), { place: 'wind-coast', score: null, grade: ['grief', 0.9], sfx: [4, 'thunder', 0.45] }],
  'e.long-shadow': ['catastrophic', V(12, 60, 1.6, 1.68, 40, 80, { orbit: 2.4 }), { place: 'empty-room', score: null, motif: ['pair', { a: 14, b: 24 }] }],
  'e.second-outbreak': ['grim', V(...HQ, 1.26, 1.2, 58, -20), { place: 'hospital-night', score: null, motif: ['beds'] }],
  'e.quiet-protocol': ['pyrrhic', V(...HQ, 1.22, 1.2, 62, 80), { sun: 'dusk', place: 'archive', score: U('solo', 0.3), sfx: [3.4, 'paper', 0.7], grade: ['mystery', 0.7] }],
  'e.silent-host': ['grim', V(...STEPPE, 1.26, 1.2, 58, 30), { place: 'field-rain', score: null, sfx: [5, 'gust', 0.5], channels: everyone(0.5) }],
  'e.theatre': ['grim', V(...HQ, 1.24, 1.22, 6, 0), { place: 'street', score: null, motif: ['lock'], channels: { lights: 0.9 }, grade: ['cold', 1] }],
  'e.laurels': ['pyrrhic', V(...HQ, 1.3, 1.38, 52, 30), { sun: 'dusk', place: 'press-room', score: ['main', 'broken', 0.35, 'elegy'], sfx: [2, 'camera', 0.6] }],
  'e.cassandra': ['grim', V(...HQ, 1.2, 1.24, 62, 70), { sun: 'dusk', place: 'archive', score: null, sfx: [4, 'paper', 0.6] }],
  'e.hold-the-line': ['bittersweet', V(...HQ, 1.22, 1.32, 60, 100), { place: 'press-room', score: U('chamber', 0.45), sfx: [2, 'camera', 0.5] }],
  'e.thaw': ['bittersweet', V(...ICE, 1.28, 1.2, 56, 10), { sun: 'dawn', place: 'wind-coast', score: U('chamber', 0.4), grade: ['cold', 0.8], sfx: [3, 'gust', 0.6] }],
  'e.first-light': ['triumphant', V(...HQ, 1.2, 1.4, 62, 92), { place: 'empty-room', score: M('triumphant', 0.7), grade: ['hope', 0.9] }],
  'e.late-dawn': ['bittersweet', V(...HQ, 1.28, 1.34, 56, 88), { place: 'archive', score: M('elegiac', 0.4) }],
  'e.reckoning': ['bittersweet', V(...HQ, 1.22, 1.26, 60, 60), { place: 'archive', score: M('chamber', 0.45), motif: ['threads', { off: true }] }],
  'e.unproven': ['bittersweet', V(8, 30, 1.4, 1.46, 50, 40), { sun: 'night', place: 'server-room', score: U('solo', 0.3), grade: ['mystery', 0.8], channels: everyone(0.7) }],
  'e.open-file': ['grim', V(...SEA, 1.34, 1.42, 54, -60), { place: 'empty-room', score: U('air', 0.25), grade: ['mystery', 0.9], motif: ['threads'], channels: everyone(0.8) }],
  // ---- PHANTOM OUTBREAK
  'e.relieved': ['grim', V(...HQ, 1.22, 1.34, 58, 0), { sun: 'dusk', place: 'empty-room', score: null, sfx: [2.6, 'phone.answered', 0.5] }],
  'e.wrong-name': ['catastrophic', V(...GULF, 1.36, 1.26, 54, -40), { place: 'press-room', score: null, sfx: [1.6, 'camera', 0.6], channels: { belief: 0.8 } }],
  'e.flawless-debunk': ['catastrophic', V(...HQ, 1.24, 1.2, 60, 20), { place: 'hospital-night', score: null, motif: ['zeros', { odd: true }] }],
  'e.poisoned-well': ['catastrophic', V(...HQ, 1.22, 1.2, 30, 0), { place: 'server-room', score: null, motif: ['zeros'], glitch: [4.2] }],
  'e.signed-the-trap': ['catastrophic', V(...HQ, 1.2, 1.24, 60, -30), { place: 'press-room', score: null, grade: ['videotape', 0.8], sfx: [2.4, 'stamp', 0.7], glitch: [6] }],
  'e.empty-streets': ['pyrrhic', V(...HQ, 1.21, 1.2, 60, 50), { sun: 'dusk', place: 'street', score: P('solo', 0.25), channels: { lights: 0.8 }, sfx: [3.6, 'scooter', 0.5] }],
  'e.stones': ['catastrophic', V(24, 58, 1.24, 1.2, 58, 40), { place: 'harbour', score: null, grade: ['grief', 1] }],
  'e.smokescreen': ['grim', V(...HQ, 1.26, 1.2, 54, 10), { place: 'hospital-night', score: null, channels: { belief: 0.6 }, grade: ['phantom', 0.8], sfx: [5, 'monitor', 0.5] }],
  'e.paper-held': ['bittersweet', V(...HQ, 1.21, 1.3, 60, 70), { place: 'hospital-night', score: R('chamber', 0.45), sfx: [2.6, 'paper', 0.7] }],
  'e.right-unheard': ['grim', V(...HQ, 1.2, 1.3, 58, -60), { place: 'server-room', score: null, grade: ['phantom', 0.7], channels: { belief: 0.7 } }],
  'e.needle-found': ['triumphant', V(...HQ, 1.34, 1.2, 56, 40), { place: 'field-rain', score: M('triumphant', 0.65), motif: ['zeros', { odd: true, find: true }] }],
  'e.inversion-broken': ['bittersweet', V(...HQ, 1.24, 1.32, 58, 90), { place: 'press-room', score: P('chamber', 0.4), motif: ['zeros', { fall: true }], sfx: [2, 'phone.answered', 0.5] }],
  'e.needle-lost': ['grim', V(...HQ, 1.2, 1.2, 60, 14), { place: 'archive', score: null, motif: ['zeros', { odd: true }] }],
  'e.wolf-answered': ['bittersweet', V(...HQ, 1.22, 1.34, 60, 84), { place: 'press-room', score: R('solo', 0.4) }],
  'e.wolf': ['grim', V(...HQ, 1.22, 1.2, 58, -84), { place: 'street', score: null, handsets: 260, channels: { lights: 0.8 }, grade: ['phantom', 0.8], sfx: [2, 'notify.swarm', 0.4] }],
  'e.short-exposed': ['triumphant', V(...GULF, 1.3, 1.4, 56, 60), { place: 'server-room', score: P('triumphant', 0.55), sfx: [3, 'stamp', 0.6] }],
  'e.paid-twice': ['grim', V(...GULF, 1.26, 1.22, 56, -20), { place: 'server-room', score: null, grade: ['phantom', 0.8] }],
  'e.inside-door': ['bittersweet', V(...HQ, 1.2, 1.26, 60, 20), { sun: 'dusk', place: 'server-room', score: ['investigator', 'solo', 0.4, 'investigation'], sfx: [3, 'door', 0.6] }],
  'e.nobodys-hand': ['bittersweet', V(...HQ, 1.24, 1.36, 58, 60), { place: 'street', score: P('elegiac', 0.35), handsets: 200 }],
  'e.feeding': ['grim', V(...HQ, 1.28, 1.2, 56, -30), { place: 'none', score: null, handsets: 420, grade: ['phantom', 0.9], channels: { belief: 0.7 }, sfx: [1.8, 'notify.swarm', 0.5] }],
  'e.the-cure': ['pyrrhic', V(...HQ, 1.22, 1.2, 58, 0), { sun: 'night', place: 'hospital-night', score: X('solo', 0.3) }],
  'e.quiet-win': ['triumphant', V(...HQ, 1.2, 1.34, 62, 96), { place: 'street', score: M('chamber', 0.5), sfx: [3, 'doorbell', 0.5] }],
  'e.fog': ['bittersweet', V(...SEA, 1.36, 1.44, 54, 40), { place: 'wind-coast', score: P('air', 0.3), channels: everyone(0.9), grade: ['mystery', 0.7] }],
};
/** Endings whose first line describes a thing on a desk or behind a window open on that thing instead of the map (src/cine/pictures.js). */
const OLD = { tone: '204,190,160', lift: -20 };
const PIC = {
  // unknown
  'e.mandate-lost': ['corridor', { off: 3.2 }], 'e.cassandra': ['paper', { form: 'graph', shift: 0.05, tone: '206,204,190' }], 'e.long-night': ['paper', { rows: 7, open: [0, 1, 2, 3, 4, 5, 6] }], 'e.quiet-protocol': ['paper', { rows: 13, open: [3, 7] }], 'e.second-outbreak': ['corridor', { call: 3 }], 'e.theatre': ['street', { tape: true }], 'e.laurels': ['flashes', {}],
  'e.hold-the-line': ['mics', { live: 0 }], 'e.first-light': ['blinds', {}], 'e.late-dawn': ['paper', { form: 'letter', tone: '214,208,192' }], 'e.reckoning': ['pinboard', {}], 'e.unproven': ['desk', { cold: 1, ring: 99 }],
  // phantom
  'e.relieved': ['desk', { cold: 2, ring: 4 }], 'e.wrong-name': ['mics', { live: 0 }], 'e.signed-the-trap': ['loop', {}], 'e.empty-streets': ['street', { green: 4.6 }], 'e.stones': ['windows', { off: 99, house: 'dorm' }], 'e.smokescreen': ['district', { fail: 4.2, seed: 5 }], 'e.paper-held': ['paper', { rows: 6, lift: -20, scale: 0.8, note: 3 }], 'e.right-unheard': ['feed', {}], 'e.inversion-broken': ['calls', { dark: 6.4 }],
  'e.needle-lost': ['paper', { form: 'fax', tone: '208,206,200' }], 'e.wolf-answered': ['mics', { live: 0 }], 'e.inside-door': ['door', { slide: 3 }], 'e.nobodys-hand': ['mics', { live: 3 }], 'e.feeding': ['feed', {}], 'e.the-cure': ['windows', { off: 99, house: 'tower' }], 'e.quiet-win': ['door', { slide: 99 }],
  'hist.within': ['paper', { ...OLD, form: 'ledger' }], 'hist.higher': ['paper', { ...OLD, form: 'ledger', note: 5 }], 'hist.lost': ['paper', { ...OLD, form: 'letter' }],
};
/** Where a scene set "at the desk" looks: the place this run hurt most, else where the campaign sent us, else Taiwan, where both story campaigns begin. */
const ADDRESS = [24.7, 121.1];
function seat(ctx, app) {
  const hit = (ctx.summary?.countries ?? []).filter((c) => c && ((c.deaths ?? 0) > 0 || (c.infections ?? 0) > 0)).sort((a, b) => (b.deaths ?? 0) - (a.deaths ?? 0))[0]; const c = countryOf(app, hit?.id); if (c) return [c.lat, c.lon];
  if (isNum(ctx.lat) && isNum(ctx.lon)) return [ctx.lat, ctx.lon]; return ADDRESS;
}
/** History: the picture belongs to the year. The people of the time are never the punch line of the comparison. */
const HIST = { 'hist.lower': 'bittersweet', 'hist.within': 'bittersweet', 'hist.higher': 'grim', 'hist.nofigure': 'bittersweet', 'hist.lost': 'grim' };
const eraLook = (y) => (y < 1900 ? ['paper', 0.8] : y < 1950 ? ['archive', 0.85] : y < 1980 ? ['kodachrome', 0.75] : y < 2008 ? ['videotape', 0.6] : ['elegy', 0.5]);

/** How far to put the city lights out (channel 'lights', 1 = dark): electric light belongs to its century: before that the night side of the map is dark. */
const eraLights = (y) => (y < 1900 ? 1 : y < 1950 ? 0.8 : y < 1980 ? 0.45 : 0);
/** Grade, darkness and orchestra of a year (null = today). */
export const eraOf = (y) => (y == null ? { grade: 'elegy', dark: 0, era: 'now' } : { grade: eraLook(y)[0], dark: eraLights(y), era: y < 1900 ? 'parlour' : y < 1935 ? 'gramophone' : y < 1975 ? 'radio' : y < 2008 ? 'digital' : 'now' });

export const EPILOGUE_IDS = new Set([...Object.keys(EPI), ...Object.keys(HIST), ...Object.keys(HOME)]);
/** 'e.first-light' → 'first-light'; used in the string keys cine.epi.<slug>.1 / .z. */
export const slug = (id) => id.replace(/^e\./, '').replace('.', '_');

export function epilogue(ctx, app, id) {
  if (HOME[id]) return { ...ending({ ...ctx, short: true, summary: ctx.summary ?? null }, app, id), id: `epilogue:${id}` };
  const hist = HIST[id]; const [tone0, view0, o] = hist ? [hist, V(ctx.lat ?? 24, ctx.lon ?? 60, 1.24, 1.32, 58, 34), { sun: 'dusk', place: 'archive', grade: eraLook(ctx.year ?? 2010), score: id === 'hist.higher' || id === 'hist.lost' ? null : ['loss', 'air', 0.3, 'elegy'] }] : EPI[id]; const desk = !hist && view0.lat === HQ[0] && view0.lon === HQ[1] ? seat(ctx, app) : null; const view = desk ? { ...view0, lat: desk[0], lon: desk[1] } : view0;
  const tone = TONE[ctx.tone] ? ctx.tone : tone0; const base = TONE[tone]; const somber = tone === 'grim' || tone === 'catastrophic'; const k = `cine.epi.${slug(id)}`;
  const params = { days: fmtNum(ctx.days ?? ctx.summary?.days ?? 0), year: String(ctx.year ?? '') }; const pic = PIC[id]; const motif = pic ? { kind: pic[0], size: 'full', data: pic[1] } : o.motif && { kind: o.motif[0], size: 'wide', data: o.motif[1] ?? {} };
  const lit = hist && ctx.year ? eraLights(ctx.year) : 0; const channels = lit > 0 ? { lights: lit } : o.channels ?? {}; const grade = o.grade ?? base.grade; const sun = { lon: view.lon, phase: o.sun ?? base.sun };
  const title = ctx.title ? tl(ctx.title) : hasKey(`${k}.t`) ? t(`${k}.t`) : '';
  return { id: `epilogue:${id}`, beats: [
    { black: true, sync: false, flights: [], layer: 'none', channels, handsets: o.handsets ? crowd(view.lat, view.lon, o.handsets, 7) : [], handheld: somber ? 0.2 : 0.4, sun, grade: [grade[0], grade[1], 0], music: ['none', 0], ambience: [o.place, 0.45], fx: { grid: 0 },
      shots: [push(view.lat, view.lon, view.from, view.to, 17, { tilt: view.tilt, heading: view.heading + 10, fromHeading: view.heading, orbit: view.orbit ?? 0, dof: view.tilt > 20 ? 0.55 : 0, fromFocus: 0.32, focus: 0.62, fromLat: view.lat - (view.tilt > 20 ? 1.6 : 0) })],
      lead: motif ? 3.4 : 2.8, tail: somber ? 2.6 : 2, min: 9.5, lines: [L(`${k}.1`, params)],
      cues: [cue(0.3, 'black', { value: pic ? 0.95 : motif ? 0.6 : false, seconds: 2.8 }), motif && cue(pic ? 0.4 : 1.1, 'insert', motif), o.sfx && cue(o.sfx[0], 'sfx', { name: o.sfx[1], gain: o.sfx[2] }), ...(o.glitch ?? []).map((at) => cue(at, 'glitch', { amount: 0.8 }))] },
    { sync: false, black: somber ? 0.66 : 0.36, handsets: [], shots: [push(view.lat, view.lon, 1.4, 1.56, 13, { tilt: 48, heading: view.heading + 22, fromHeading: view.heading + 14, fov: 40, ease: 'outSine' })], score: o.score ?? undefined, music: o.score ? undefined : ['none', 0], ambience: o.score ? ['none', 0] : undefined, min: o.score ? bars(o.score[0], 2) : 6,
      cues: [cue(o.score ? 0.25 : 0.8, 'title', { style: somber ? 'elegy' : 'epic', tone: base.tint, kicker: ctx.year ? String(ctx.year) : t('cine.end.kicker', { day: params.days }), text: title })] },
    { black: 0.45, channels: lit > 0 ? channels : {}, shots: [push(view.lat, view.lon, 1.24, 1.46, 13, { tilt: 60, heading: view.heading - 8, dof: 0.4, fov: 40 })], lead: 2, tail: 3.2, min: 8.5, lines: [L(`${k}.z`, params, { quiet: true })],
      cues: [cue(1.6, 'quote', { text: t(`${k}.z`, params), tone: base.tint }), o.score && cue(-3.2, 'music', { value: ['none', 0] }), cue(-1.7, 'black', { value: true, seconds: 1.6 })] },
  ] };
}
