// Set-pieces (`set:<name>`, 8–25 s): one turning point, one idea, one sound. ctx: { ci | country, from, to, day, startISO, view, centre },
// all optional; every scene falls back to a place that makes sense. A set plays at most once per run (see index.js).
import { perDay } from '../days.js';
import { L, S, push, cue, countryOf, nameOf, coords, isNum } from '../lib.js';
import { crane, dolly, held, topdown, table, tableWide, orbital } from '../moves.js';
import { bars } from '../score.js';
import { t, tl, fmtNum, fmtDate } from '../../i18n/index.js';
import { milestone } from './milestones.js';
import { phones } from './openings.js';

const TW = { lat: 23.7, lon: 121 };
const where = (app, ctx) => countryOf(app, ctx.ci ?? ctx.country?.id ?? (typeof ctx.country === 'string' ? ctx.country : null)) ?? app.world?.countries?.find((c) => c.name?.en && c.name.en === ctx.country?.en) ?? null;
const home = (app, ctx) => where(app, ctx) ?? (isNum(ctx.lat) && isNum(ctx.lon) ? { lat: ctx.lat, lon: ctx.lon, name: ctx.name } : null);
const dayRow = (app, ctx) => (ctx.day == null ? null : `${t('cine.ms.day', { day: fmtNum(ctx.day) })}  ·  ${fmtDate(ctx.day, ctx.startISO ?? app.game?.state?.config?.startISO ?? '2027-01-01')}`);
const out = (s = 1.4) => cue(-s, 'black', { value: true, seconds: s - 0.15 });
const base = { sync: false, aspect: 'scope', layer: 'none', fx: { grid: 0, borders: 0.4 } };
/** Weekly reported cases for the curve, from the view the player is allowed to see. */
const known = (ctx) => { const v = perDay(ctx.view?.history, 'repCases'); if (v.length < 8) return null; return v.map((_, i) => { const q = v.slice(Math.max(0, i - 6), i + 1); return q.reduce((m, x) => m + x, 0) / q.length; }); };

/** Without data: a rise that has just stopped rising. */
const CREST = Array.from({ length: 30 }, (_, i) => 100 / (1 + Math.exp(-(i - 15) / 3.4)));
const SETS = {
  'first-case': (ctx, app) => milestone('first-case', ctx, app)?.beats,
  'first-spread': (ctx, app) => milestone('spread-intl', ctx, app)?.beats,
  collapse: (ctx, app) => milestone('milestone:health-collapse', ctx, app)?.beats,

  /** Silence. A block of flats, one window. We do not cut away and we do not say a number. */
  'first-death': (ctx, app) => { const c = where(app, ctx); const p = c ?? TW; return [
    { ...base, black: 0.92, sun: { lon: p.lon, phase: 'night' }, handheld: 0, grade: ['elegy', 1, 0.4], music: ['none', 0], ambience: ['empty-room', 0.3], shots: held(p, 30, { at: 1.3 }), lead: 2.6, gap: 3.4, tail: 2.4, min: 16, lines: [L('cine.set.death.1'), c ? L('cine.set.death.2', { country: nameOf(c) }) : null, L('cine.set.death.3')].filter(Boolean),
      cues: [cue(0, 'insert', { kind: 'windows', size: 'full', data: { off: 7.4, house: ['block', 'walkup', 'tower'][Math.abs(Math.round(p.lon)) % 3] } }), out(1.5)] },
    // the staff room of the same night. She is not told to stand there; nobody tells her not to.
    { sync: false, black: 0.96, ambience: ['hospital-night', 0.28], lead: 4.8, tail: 1.8, min: 11, lines: [L('cine.set.death.4')], cues: [cue(0, 'insert', { kind: 'vigil', size: 'full', data: { bow: 2.2, join: 4.6, dawn: -1, still: 18 } }), cue(6, 'sfx', { name: 'footsteps', gain: 0.3 }), out(1.8)] }]; },

  /** City lights going down in sequence, west to east with the evening, across the continent that decided it. */
  'lockdown-night': (ctx, app) => { const c = where(app, ctx) ?? countryOf(app, 'ITA') ?? TW; const near = (app.world?.countries ?? []).filter((x) => Math.abs(x.lat - c.lat) < 24 && Math.abs(x.lon - c.lon) < 42).sort((a, b) => b.lon - a.lon); const locked = new Set((ctx.view?.countries ?? []).filter((x) => (x.npi?.stayhome ?? 0) >= 2).map((x) => x.id)); const list = locked.size > 2 ? near.filter((x) => locked.has(x.id) || x.id === c.id) : [c, ...near.filter((x) => x.id !== c.id).slice(0, 0)];
    const steps = 6; const waves = Array.from({ length: steps }, (_, i) => Object.fromEntries((list.length ? list : [c]).slice(0, Math.ceil(((list.length || 1) * (i + 1)) / steps)).map((x) => [x.id, 1])));
    return [{ ...base, black: false, sun: { lon: c.lon, phase: 'night' }, channels: { lights: {} }, handheld: 0.15, grade: ['cold', 0.85, 0.6], music: ['none', 0], ambience: ['street', 0.4], fx: { grid: 0, borders: 0.3, nightFill: 1.3 }, shots: [push(c.lat, c.lon, 1.34, 1.52, 21, { tilt: 48, fromTilt: 58, heading: 14, fromHeading: -10, dof: 0.35, fov: 38, ease: 'inOutSine' })], lead: 2.4, gap: 2.6, tail: 3, min: 17, lines: [L('cine.set.lock.1', { country: nameOf(c) ?? '' }), L('cine.set.lock.2')],
      cues: [cue(0.8, 'dateline', { rows: [tl(nameOf(c)), t('cine.set.lock.sub'), dayRow(app, ctx)] }), ...waves.map((w, i) => cue(3.2 + i * 1.5, 'channels', { value: { lights: w } })), cue(9.5, 'music', { value: ['elegy', 0.25, 'loss'] }), cue(7, 'ambience', { value: ['none', 0] }), out()] }]; },

  /** Cargo arcs fan out along the routes the infection took. Responders, in full, as a hope. */
  'first-shipment': (ctx, app) => { const from = countryOf(app, ctx.from?.id ?? ctx.from) ?? app.world?.countries?.[app.game?.state?.hqCi] ?? { lat: 50.8, lon: 4.4 }; const all = (app.world?.countries ?? []).filter((c) => c.id !== from.id && (c.pop ?? 0) > 2.5e7).sort((a, b) => (b.pop ?? 0) - (a.pop ?? 0)).slice(0, 14); const lone = where(app, ctx); const list = lone ? [lone, ...all.filter((c) => c.id !== lone.id)] : all; const to = list[0] ?? TW;
    return [{ ...base, sun: { lon: from.lon + 18, phase: 'dawn' }, channels: {}, grade: ['hope', 0.85, 1], score: ['responders', 'full', 0.7, 'hope'], leak: ['warm', 0.35], ambience: ['none', 0], shots: [push(from.lat, from.lon, 1.24, 1.34, 6, { tilt: 60, heading: 40, dof: 0.6, fov: 32 }), S((from.lat + 14) / 2, from.lon + 22, 1.95, 10, { tilt: 30, heading: 10, fov: 42, ease: 'inOutCubic' })], lead: 1.6, gap: 1.6, tail: 3, min: bars('responders', 5), lines: [L('cine.set.ship.1'), L('cine.set.ship.2')],
      cues: [cue(0.4, 'lower', { tone: 'green', kicker: dayRow(app, ctx), text: t('cine.set.ship.t') }), cue(1.5, 'transits', { list: [{ from: [from.lat, from.lon], to: [to.lat, to.lon], seconds: 9 }] }), cue(5, 'transits', { list: list.slice(1).map((c, i) => ({ from: [from.lat, from.lon], to: [c.lat, c.lon], seconds: 6 + (i % 4), delay: i * 0.34 })) }), cue(9, 'aspect', { frame: 'flat' }), out()] }]; },

  /** The curve draws itself along the limb of the planet, and the camera leans in. A riser that never arrives. */
  peak: (ctx) => { const v = known(ctx); const lon = ctx.view?.hq?.lon ?? 60; return [
    { ...base, black: 0.24, sun: { lon, phase: 'dusk' }, channels: {}, handheld: 0.5, grade: ['tension', 0.9, 0.6], music: ['tension', 0.65, 'outbreak'], ambience: ['none', 0], shots: [push(18, lon, 1.86, 1.56, 18, { tilt: 44, fromTilt: 40, heading: -18, dof: 0.2, fov: 34, fromFov: 42, ease: 'inOutSine' })], lead: 2.8, gap: 2.8, tail: 2.6, min: 14, lines: [L('cine.set.peak.1'), L('cine.set.peak.2')],
      cues: [cue(0.4, 'insert', { kind: 'limb', size: 'full', data: { data: v ?? CREST, seconds: 10.5 } }), cue(5, 'sfx', { name: 'heartbeat', gain: 0.5 }), cue(-4, 'music', { value: ['none', 0] }), out(1.1)] }]; },

  /** Dawn crosses the picture. The first full breath in the score for months. */
  turn: (ctx) => { const lon = ctx.view?.hq?.lon ?? 100; return [
    { ...base, black: false, channels: {}, handheld: 0, sun: { lon, phase: 'night' }, sweep: { lon, from: 'night', to: 'dawn', seconds: 11 }, grade: ['cold', 0.6, 0.3], ambience: ['none', 0], music: ['none', 0], shots: dolly({ lat: 26, lon }, 18, { from: 1.42, to: 1.52 }), lead: 3.4, gap: 2.4, tail: 3, min: 15, lines: [L('cine.set.turn.1'), L('cine.set.turn.2')],
      cues: [cue(3, 'score', { value: ['main', 'solo', 0.5, 'hope'] }), cue(3.4, 'grade', { value: ['hope', 0.8, 6] }), cue(6, 'leak', { value: ['warm', 0.45] }), cue(7, 'aspect', { frame: 'open' }), cue(8.8, 'ambience', { value: ['street', 0.35] }), out()] }]; },

  /** Light under a door, an envelope. Nobody is shown, because nobody must be. */
  whistleblower: () => [
    { ...base, black: 0.96, grade: ['mystery', 0.9, 0], music: ['none', 0], ambience: ['empty-room', 0.35], lead: 1.8, tail: 1.8, min: 9.5, gap: 1.4, cues: [cue(0, 'insert', { kind: 'door', size: 'full', data: { slide: 3.8 } }), cue(1.2, 'sfx', { name: 'footsteps', gain: 0.5 }), cue(3.8, 'sfx', { name: 'paper', gain: 0.9 }), cue(6.6, 'sfx', { name: 'footsteps', gain: 0.4 })], lines: [L('cine.set.whistle.1', null, { gap: 1 })] },
    { sync: false, black: 0.95, music: ['mystery', 0.4, 'investigator'], leak: ['amber', 0.2], lead: 1.4, gap: 1.6, tail: 2.6, min: 9, lines: [L('cine.set.whistle.2'), L('cine.set.whistle.3')], cues: [cue(0, 'insert', { kind: 'paper', size: 'full', data: { rows: 9, open: [3], lift: null } }), out()] }],

  /** Our own page, saying something else. Room noise of the server hall, one tear in the picture, no music at all. */
  'hijacked-site': (ctx, app) => { const p = home(app, ctx) ?? { lat: 24.6, lon: 121 }; const list = phones(app); const project = (lat, lon) => app.renderer?.getScreenPosition?.(lat, lon); return [
    { ...base, black: 0.96, sun: { lon: p.lon, phase: 'night' }, grade: ['phantom', 0.6, 0], music: ['none', 0], ambience: ['server-room', 0.5], lead: 1.4, gap: 1.8, tail: 2.4, min: 15, lines: [L('cine.set.hijack.1'), L('cine.set.hijack.2')], cues: [cue(0, 'insert', { kind: 'deface', size: 'full', data: { from: 3.6 } }), cue(3.6, 'glitch', { amount: 0.9 }), cue(3.6, 'sfx', { name: 'static', gain: 0.6 }), cue(3.8, 'sfx', { name: 'sub.drop', gain: 0.6 }), cue(4, 'music', { value: ['phantom', 0.45, 'phantom'] }), ...[6.2, 6.8, 7.4, 8, 8.6, 9.2].map((s) => cue(s, 'sfx', { name: 'tick', gain: 0.4 })), cue(7.6, 'sfx', { name: 'notify.swarm', gain: 0.35 })] },
    { sync: false, black: 0.25, channels: { lights: 0.8 }, handheld: 0.3, music: ['phantom', 0.6, 'phantom'], shots: [push(p.lat - 1.5, p.lon, 1.26, 1.62, 13, { tilt: 44, fromTilt: 58, heading: 12, dof: 0.2, fov: 38 })], lead: 3.2, tail: 3, min: 9.5, lines: [L('cine.set.hijack.3')], cues: [cue(0, 'insert', { kind: 'phones', size: 'full', data: { list, project, t0: 9.5, still: 20, hue: '255,96,156' } }), cue(1.6, 'sfx', { name: 'phone.ring', gain: 0.4 }), cue(-3, 'music', { value: ['none', 0] }), out()] }]; },

  /** Everyone has learned to stop believing; and now it is true. The phones around the clinic go dark one after another. */
  'real-cases': (ctx, app) => { const p = home(app, ctx) ?? { lat: 24.8, lon: 121 }; const isle = Math.abs(p.lat - 23.7) < 2.2 && Math.abs(p.lon - 121) < 1.6; const list = isle ? phones(app).slice(0, 81).map((q, i) => ({ lat: q.lat, lon: q.lon, at: 0, big: i === 0 })) : Array.from({ length: 110 }, (_, i) => ({ lat: p.lat + Math.sin(i * 2.4) * Math.sqrt(i) * 0.15, lon: p.lon + Math.cos(i * 2.4) * Math.sqrt(i) * 0.17, at: 0, big: i === 0 })); const project = (lat, lon) => app.renderer?.getScreenPosition?.(lat, lon); return [
    { ...base, black: 0.2, sun: { lon: p.lon, phase: 'night' }, handheld: 0.6, channels: { lights: 0.85 }, grade: ['phantom', 0.8, 0.4], music: ['none', 0], ambience: ['hospital-night', 0.45], shots: [push(p.lat, p.lon, 1.34, 1.2, 20, { tilt: 58, heading: 20, fromHeading: 4, dof: 0.8, fromFocus: 0.7, focus: 0.48 })], lead: 2.2, gap: 1.7, tail: 3, min: 17, lines: [L('cine.set.real.1'), L('cine.set.real.2', null, { gap: 2.6 }), L('cine.set.real.3')],
      cues: [cue(1.2, 'sfx', { name: 'monitor', gain: 0.6 }), cue(0, 'insert', { kind: 'phones', size: 'full', data: { list, project, t0: 60, off: 7.5, fade: 7, still: 2 } }), cue(5.4, 'pulse', { lat: p.lat, lon: p.lon, kind: 'spillover', scale: 0.22 }), cue(5.4, 'sfx', { name: 'heartbeat', gain: 0.7 }), out()] }]; },

  /** All the paper at once; the bars slide off. It names nothing: the debrief does that. */
  reveal: () => [
    { ...base, black: 0.96, grade: ['mystery', 0.6, 0], music: ['none', 0], ambience: ['archive', 0.35], lead: 1.8, gap: 1.6, tail: 2.6, min: 15, lines: [L('cine.set.reveal.1'), L('cine.set.reveal.2')], cues: [cue(0, 'insert', { kind: 'paper', size: 'full', data: { rows: 11, lift: 4.2 } }), cue(0.2, 'sfx', { name: 'paper', gain: 0.9 }), ...[4.3, 5.8, 7.3, 8.8].map((s) => cue(s, 'sfx', { name: 'tick', gain: 0.5 })), cue(4, 'music', { value: ['investigation', 0.45, 'unknown'] }), cue(9.4, 'stinger', { kind: 'reveal' }), cue(9.4, 'leak', { value: ['warm', 0.3] }), out()] }],

  /** The minute before two o'clock. */
  'press-1400': () => [
    { ...base, black: 0.95, sun: { lon: 121, phase: 'day' }, grade: ['theatre', 0.5, 0], music: ['none', 0], ambience: ['press-room', 0.6], lead: 1.2, tail: 1.4, min: 9, lines: [L('cine.set.press.1')], cues: [cue(0, 'insert', { kind: 'mics', size: 'full', data: { live: 8.2, hour: 14 } }), ...[5.2, 6.2, 7.2].map((s) => cue(s, 'sfx', { name: 'tick', gain: 0.6 })), cue(8.2, 'sfx', { name: 'camera', gain: 0.8 }), cue(8.3, 'ambience', { value: ['none', 0] })] },
    // the backs of the people who ask, and the hands that say it a second time
    { sync: false, black: 0.96, music: ['none', 0], ambience: ['press-room', 0.4], min: 7, cues: [cue(0, 'insert', { kind: 'podium', size: 'full', data: { live: 0.6, still: 9 } }), ...[0.8, 1.5, 2.3].map((s) => cue(s, 'sfx', { name: 'camera', gain: 0.5 }))] },
    { sync: false, black: 0.1, theater: true, shots: tableWide(12, { from: 2.7, to: 2.1 }), score: ['taiwan', 'chamber', 0.45, 'taiwan'], lead: 1.8, tail: 1.8, min: 9, lines: [L('cine.set.press.2')], cues: [cue(0.2, 'title', { style: 'plain', text: t('cine.set.press.t'), sub: t('cine.set.press.sub') }), cue(1.7, 'clear', { slot: 'title' }), cue(1.6, 'ignite', { seconds: 3 }), out()] }],

  /** Bands turning over the island; the table underneath, then the wind takes the sound. */
  typhoon: () => [
    { ...base, black: 0.16, sun: { lon: 118, phase: 'dusk' }, handheld: 1, grade: ['cold', 0.9, 0.4], music: ['none', 0], ambience: ['wind-coast', 0.9], shots: topdown({ lat: 23.2, lon: 122.6 }, 15, { from: 1.5, to: 1.27, heading: 12 }), lead: 2.6, tail: 1.8, min: 11, lines: [L('cine.set.typhoon.1')], cues: [cue(0.1, 'insert', { kind: 'typhoon', size: 'full', data: {} }), cue(0.6, 'lower', { tone: 'cyan', text: t('cine.set.typhoon.t') }), cue(2, 'sfx', { name: 'gust', gain: 0.9 }), cue(7.5, 'sfx', { name: 'thunder', gain: 0.7 })] },
    { sync: false, black: 0.94, handheld: 0, ambience: ['field-rain', 0.8], music: ['tension', 0.35, 'taiwan'], lead: 1.4, tail: 2.6, min: 8, lines: [L('cine.set.typhoon.2')], cues: [cue(0, 'insert', { kind: 'windows', size: 'full', data: { all: 2.2, house: 'walkup' } }), cue(2.2, 'sfx', { name: 'thunder', gain: 0.5 }), out()] }],

  /** A regional centre at twenty to three. ctx.centre: a localised name. The mug goes cold; the forty-seventh contact is asleep. */
  'night-shift': (ctx) => { const centre = ctx.centre ?? { zh: t('cine.set.night.where'), en: t('cine.set.night.where'), ja: t('cine.set.night.where') }; return [
    { ...base, black: 0.95, grade: ['cold', 0.5, 0], music: ['none', 0], ambience: ['street', 0.25], lead: 2, gap: 2, tail: 1.4, min: 12, lines: [L('cine.set.night.1', { centre }), L('cine.set.night.2')], cues: [cue(0, 'insert', { kind: 'desk', size: 'full', data: { cold: 5, dawn: 17, ring: 14.5 } }), cue(0.8, 'dateline', { rows: [tl(centre), t('cine.set.night.time')] }), cue(3, 'sfx', { name: 'keyboard', gain: 0.4 })] },
    { sync: false, keep: true, score: ['taiwan', 'solo', 0.4, 'taiwan'], ambience: ['none', 0], lead: 3.4, tail: 3, min: 9, lines: [L('cine.set.night.3')], cues: [cue(0, 'clear', { slot: 'dateline' }), cue(1, 'sfx', { name: 'phone.answered', gain: 0.6 }), cue(5, 'leak', { value: ['warm', 0.4] }), out()] }]; },

  /** First local case on the island: the table, one county, everything else out of focus. */
  'local-case': (ctx, app) => { const p = home(app, ctx) ?? { lat: 25.04, lon: 121.5 }; return [
    { ...base, theater: true, black: true, grade: ['theatre', 0.6, 0], music: ['tension', 0.45, 'taiwan'], ambience: ['ops-room', 0.5], shots: table({ lat: p.lat, lon: p.lon }, 16, { from: 1.9, to: 0.7 }), lead: 2.4, gap: 1.6, tail: 2.6, min: 14, lines: [L('cine.set.island.1'), L('cine.set.island.2')], cues: [cue(0.2, 'black', { value: false, seconds: 1 }), cue(0.6, 'dateline', { rows: [p.name ? tl(p.name) : null, dayRow(app, ctx), coords(p.lat, p.lon)].filter(Boolean) }), cue(3, 'pulse', { lat: p.lat, lon: p.lon, kind: 'alert', scale: 0.6 }), cue(3.1, 'countyFocus', { lat: p.lat, lon: p.lon }), cue(3, 'sfx', { name: 'alert.major', gain: 0.6 }), cue(8, 'sfx', { name: 'scooter', gain: 0.5 }), out()] }]; },
};
export const SET_IDS = Object.keys(SETS);
/** Scenes that carry the story: they ignore the spacing rule and survive the "essential only" setting. */
export const ESSENTIAL = new Set(['set:first-case', 'set:first-death', 'set:reveal', 'set:real-cases', 'set:local-case']);
export function setPiece(ctx, app, name) { const f = Object.hasOwn(SETS, name) ? SETS[name] : null; const beats = f?.(ctx, app); return beats ? { id: `set:${name}`, beats: beats.map((b, i) => (i || b.aspect ? b : { aspect: 'scope', ...b })) } : null; }

// ---- act breaks ------------------------------------------------------------------------------------------------------
/** What the player's run looks like from the outside: route, places and decisions, all from the public view. */
export function runFacts(ctx, app) {
  const v = ctx.view; const by = (id) => countryOf(app, id); const st = app.game?.state; const seen = ctx.route?.length ? ctx.route : (v?.countries ?? []).filter((c) => c.repCases > 0).sort((a, b) => b.repCases - a.repCases).map((c) => c.id);
  const hot = (v?.countries ?? []).filter((c) => c.repCases > 0).sort((a, b) => b.newCases7 - a.newCases7 || b.repCases - a.repCases).map((c) => by(c.id)).filter(Boolean);
  const tl0 = ctx.decisions ?? st?.timeline ?? []; const dec = tl0.filter((x) => (x.kind === 'decision' && x.major !== false && x.titleKey) || (x.kind === 'action' && /^(gov\.pheic|vax\.policy|npi\.coordinate|travel\.advisory|comms\.transparency)$/.test(x.type)));
  return { route: seen.map(by).filter(Boolean), hot, decisions: dec, countries: v?.global?.countriesAffected ?? seen.length, cases: v?.global?.repCases ?? 0 };
}
