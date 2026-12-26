// Endings. Every ending has its own cold open, imagery, grade, music and pace; the record montage and all numbers come
// from the run's Summary; the epilogue prose is the sim's own (or the campaign's), narrated over the closing shots.
import { perDay } from '../days.js';
import { L, push, cue, countryOf, nameOf, spokenNum, namesSpan, isNum, clamp } from '../lib.js';
import { splitProse } from '../timeline.js';
import { bars } from '../score.js';
import { t, tl, fmtNum, hasKey } from '../../i18n/index.js';

// How each tone is scored. open: under the cold open; title: the card (a theme in one form, from its first bar); epi: under
// the epilogue. Grim endings open and close in silence; the main theme in triumph is heard after a triumphant ending only.
export const TONE = {
  triumphant: { grade: ['hope', 0.85], tint: 'green', sun: 'dawn', open: ['none', 0], title: ['main', 'triumphant', 0.75, 'victory'], place: ['wind-coast', 0.3] },
  bittersweet: { grade: ['hope', 0.45], tint: 'cyan', sun: 'dawn', open: ['none', 0], title: ['responders', 'chamber', 0.55, 'hope'], place: ['street', 0.35] },
  pyrrhic: { grade: ['cold', 0.85], tint: 'amber', sun: 'dusk', open: ['none', 0], title: ['responders', 'elegiac', 0.4, 'elegy'], place: ['street', 0.3] },
  grim: { grade: ['elegy', 0.7], tint: 'amber', sun: 'dusk', open: ['none', 0], title: null, epi: ['loss', 'solo', 0.3, 'elegy'], place: ['empty-room', 0.4] },
  catastrophic: { grade: ['grief', 0.9], tint: 'red', sun: 'night', open: ['none', 0], title: null, epi: ['loss', 'elegiac', 0.35, 'elegy'], place: ['empty-room', 0.3] },
};

// ---- facts from the Summary ---------------------------------------------------------------------------------------
const logScale = (v, max) => (v > 0 ? clamp(0.15 + 0.85 * (Math.log10(v + 1) / Math.log10(max + 1)), 0, 1) : 0);
export function mapLayer(summary, field = 'deaths') {
  const list = summary?.countries ?? []; const max = Math.max(1, ...list.map((c) => c[field] ?? 0)); const out = {};
  for (const c of list) if (c[field] > 0) out[c.id] = logScale(c[field], max); return out;
}
/** Vaccine coverage painted by income group (only the two group values the Summary reports are used). */
function coverageLayer(app, s) {
  const out = {}; const hi = s?.stats?.coverageHighIncome ?? 0; const lo = s?.stats?.coverageLowIncome ?? 0;
  for (const c of app.world?.countries ?? []) { if (c.income <= 2) out[c.id] = clamp(hi, 0, 1); else if (c.income >= 4) out[c.id] = clamp(lo, 0, 1); }
  return out;
}
const everyone = (app, v) => Object.fromEntries((app.world?.countries ?? []).map((c) => [c.id, v]));
/** Daily series as true daily values, downsampled to at most `n` points. */
export function series(h, key, n = 160) {
  const a = perDay(h, key); if (a.length < 2) return null;
  if (a.length <= n) return a.slice();
  const out = []; for (let i = 0; i < n; i++) { const from = Math.floor((i * a.length) / n); const to = Math.max(from + 1, Math.floor(((i + 1) * a.length) / n)); let s = 0; for (let k = from; k < to; k++) s += a[k]; out.push(s / (to - from)); }
  return out;
}

const curveInsert = (s, tint) => {
  const actual = series(s?.history, 'dth'); const shadow = series(s?.history, 'sDth'); if (!actual || !shadow || !(Math.max(...actual, ...shadow) > 0)) return null;
  return { kind: 'curve', size: 'wide', data: { actual, shadow, color: tint }, caption: t('cine.rec.curve'), legend: [{ color: tint, label: t('cine.rec.actual') }, { color: 'ink3', dash: true, label: t('cine.rec.shadow') }] };
};
const hold = (kind, extra) => () => ({ kind, size: 'wide', ...extra });
/** A room instead of the map. */
const room = (kind, data) => () => ({ kind, size: 'full', solid: true, data });
const lose = (s, n = 1, v = 1) => Object.fromEntries((s?.countries ?? []).slice(0, n).map((c) => [c.id, v]));
/**
 * Shot, light, place, map and motif of each ending. `lights` = countries whose city lights go out during the cold open
 * (a list of steps [seconds, values]); `sfx` = the one sound the scene is built around ([seconds, name, gain]).
 */
const LOOKS = {
  // a village road at first light; the camera is already leaving
  forgotten: { at: 'origin', open: { from: 1.19, to: 1.34, tilt: 62, heading: 40, rack: [0.3, 0.7] }, layer: 'none', motif: null, place: ['street', 0.45], sun: 'dawn', lead: 3.4, title: ['main', 'solo', 0.4, 'calm'], last: 'silence' },
  eradicated: { at: 'hardest', open: { from: 1.36, to: 1.24, tilt: 56, heading: -30, rack: [0.7, 0.45] }, layer: 'none', motif: hold('chain'), place: ['field-rain', 0.35], sun: 'dawn', sfx: [1.2, 'doorbell', 0.5] },
  hard_won: { at: 'hardest', open: { from: 1.22, to: 1.3, tilt: 60, heading: 12, rack: [0.36, 0.62] }, layer: 'deaths', motif: null, place: ['hospital-night', 0.4], grade: ['neutral', 0], sun: 'dawn', title: ['main', 'chamber', 0.6, 'hope'] },
  pyrrhic: { at: 'hardest', open: { from: 1.28, to: 1.2, tilt: 60, heading: -40 }, layer: 'deaths', place: ['street', 0.3], sfx: [6.4, 'footsteps', 0.6], lights: (s) => [[2, lose(s, 3, 0.7)]], motif: (s) => { const a = series(s?.history, 'inf'); const b = series(s?.history, 'eco'); return a && b ? { kind: 'ledger', size: 'wide', data: { a, b }, legend: [{ color: 'ink3', label: t('cine.rec.cases') }, { color: 'amber', label: t('cine.rec.economy') }] } : null; } },
  coexistence: { at: 'hq', open: { from: 1.42, to: 1.3, tilt: 52, heading: 20 }, layer: 'infection', motif: hold('season'), place: ['street', 0.4], sun: 'dawn' },
  vaccine_apartheid: { at: 'africa', open: { from: 1.7, to: 1.85, tilt: 26, heading: 0 }, layer: 'coverage', place: ['wind-coast', 0.35], motif: (s) => ({ kind: 'split', size: 'wide', data: { hi: s?.stats?.coverageHighIncome ?? 0, lo: s?.stats?.coverageLowIncome ?? 0 }, caption: t('cine.rec.coverage'), legend: [{ color: 'cyan', label: t('cine.rec.hi') }, { color: 'amber', label: t('cine.rec.lo') }] }), sun: 'day' },
  // straight down, geometric, no horizon to look at; every window dark
  iron_fist: { at: 'hardest', open: { from: 1.24, to: 1.24, tilt: 2, heading: 0, orbit: 0.4 }, layer: 'lock', motif: hold('lock'), grade: ['cold', 1], place: ['street', 0.2], sun: 'night', title: ['main', 'broken', 0.4, 'elegy'], lights: () => [[0, 0.6], [5, 1]], sfx: [5.5, 'camera', 0.6] },
  fractured: { at: 'atlantic', open: { from: 1.55, to: 1.78, tilt: 38, heading: -20 }, layer: 'none', motif: hold('squares'), grade: ['cold', 0.9], place: ['server-room', 0.3], sun: 'night', lights: (s, app) => { const all = app.world?.countries ?? []; return [2, 4, 6, 8].map((at, k) => [at, Object.fromEntries(all.filter((_, i) => i % 5 <= k).map((c) => [c.id, 0.9]))]); } },
  vindicated: { at: 'hq', open: { from: 1.2, to: 1.36, tilt: 62, heading: 70, rack: [0.28, 0.66] }, layer: 'none', motif: (s, tint) => curveInsert(s, tint), place: ['archive', 0.4], sun: 'dusk', title: ['main', 'solo', 0.4, 'calm'], sfx: [2, 'door', 0.4] },
  dismissed: { at: 'hq', open: { from: 1.26, to: 1.55, tilt: 54, heading: 0, fov: 40 }, layer: 'deaths', motif: hold('vote', { data: { against: 0.84 } }), place: ['empty-room', 0.45], sun: 'night', sfx: [1.6, 'stamp', 0.6] },
  treadmill: { at: 'pacific', open: { from: 1.5, to: 1.5, tilt: 40, heading: 88, orbit: 6 }, layer: 'infection', place: ['press-room', 0.3], motif: (s) => ({ kind: 'waves', size: 'wide', data: { count: clamp(Math.max(s?.stats?.waves ?? 0, (s?.stats?.variants ?? 0) + 1), 3, 7) } }), title: null, epi: ['outbreak', 'solo', 0.3, 'tension'], sun: 'dusk' },
  stalemate: { at: 'hardest', open: { from: 1.34, to: 1.33, tilt: 50, heading: 0 }, layer: 'deaths', motif: hold('tally'), place: ['ops-room', 0.5], sun: 'dusk' },
  economic_ruin: { at: 'hardest', open: { from: 1.22, to: 1.24, tilt: 64, heading: 88 }, layer: 'none', motif: (s) => LOOKS.pyrrhic.motif(s), grade: ['cold', 1], place: ['wind-coast', 0.4], sun: 'dusk', lights: (s) => [[1, lose(s, 6, 0.6)], [6, lose(s, 12, 0.9)]], sfx: [5, 'footsteps', 0.5] },
  // the generator: monitors, then the monitors stop
  system_collapse: { at: 'hardest', open: { from: 1.3, to: 1.2, tilt: 60, heading: -20, rack: [0.6, 0.4] }, layer: 'deaths', motif: room('district', { fail: 6.2, seed: 3 }), grade: ['crisis', 0.45], place: ['hospital-night', 0.8], sun: 'night', lead: 3, lights: (s) => [[1, lose(s, 1, 0.5)], [7, lose(s, 4, 1)]], cut: 7 },
  catastrophe: { at: 'hardest', open: { from: 1.72, to: 1.6, tilt: 36, heading: 0 }, layer: 'deaths', motif: hold('lights', { size: 'full', data: { dark: 0.8, delay: 2, seconds: 11 } }), sun: 'night', lead: 4, lights: (s) => [[2, lose(s, 4)], [5, lose(s, 14)], [8, lose(s, 40)], [11, lose(s, 200)]] },
};
/** National campaigns: built-in and Taiwan endings that tell the same kind of story share imagery and lines (cine.end.home_*). */
export const HOME = { 'tw.end.zero_kept': 'home_zero', nat_zero: 'home_zero', 'tw.end.orderly_open': 'home_open', nat_soft_landing: 'home_open', 'tw.end.model_pupil': 'home_fort', nat_fortress: 'home_fort', 'tw.end.surge_break': 'home_break', nat_overrun: 'home_break', 'tw.end.commander_out': 'home_out', nat_no_confidence: 'home_out', 'tw.end.split_nation': 'home_split', nat_split: 'home_split', 'tw.end.vaccine_chaos': 'home_vax', nat_vaccine_scramble: 'home_vax', 'tw.end.watched_island': 'home_watched', 'tw.end.shared_light': 'home_light', 'tw.end.quiet_endemic': 'home_quiet', nat_endured: 'home_quiet', 'tw.end.left_behind': 'home_left', nat_hollow: 'home_hollow', nat_long_grind: 'home_grind', nat_burnout: 'home_burnout' };
const island = (from, to, tilt, heading, more = {}) => ({ at: 'home', open: { from, to, tilt, heading, rack: tilt > 40 ? [0.34, 0.58] : undefined }, layer: 'none', motif: null, sun: 'night', ...more });
const dark = (v) => (s) => [[2.5, { ...(s?.national?.home ? { [s.national.home]: v } : {}), TWN: v }]];
const TW = (form, i, mood) => ['taiwan', form, i, mood];
Object.assign(LOOKS, {
  home_zero: island(1.2, 1.3, 58, 20, { motif: hold('chain'), sun: 'dawn', place: ['ops-room', 0.4], title: TW('chamber', 0.5, 'hope') }), home_open: island(1.19, 1.32, 60, -40, { sun: 'dawn', place: ['press-room', 0.3], title: TW('full', 0.6, 'hope') }), home_fort: island(1.32, 1.28, 6, 0, { motif: hold('lock'), grade: ['cold', 0.8], place: ['wind-coast', 0.45], title: TW('elegiac', 0.35, 'elegy') }),
  home_break: island(1.28, 1.19, 56, 30, { motif: room('corridor', { amber: 3.4 }), grade: ['crisis', 0.6], place: ['hospital-night', 0.8], cut: 7 }), home_out: island(1.26, 1.42, 50, 10, { motif: hold('vote', { data: { against: 0.71 } }), sun: 'dusk', place: ['press-room', 0.4], sfx: [1.4, 'camera', 0.6] }), home_split: island(1.22, 1.26, 24, -10, { motif: hold('squares'), grade: ['cold', 0.8], sun: 'dusk', place: ['street', 0.35] }),
  home_vax: island(1.24, 1.2, 56, 60, { motif: hold('tally'), sun: 'dawn', place: ['street', 0.4] }), home_watched: island(1.22, 1.2, 3, 0, { motif: hold('lights', { size: 'full', data: { dark: 0, delay: 2, seconds: 11 } }), grade: ['cold', 1], place: ['night-market', 0.3], sfx: [2.2, 'phone.buzz', 0.7] }), home_light: island(1.2, 1.7, 56, 20, { sun: 'dawn', place: ['harbour', 0.5], title: TW('full', 0.7, 'hope') }),
  home_quiet: island(1.19, 1.28, 62, 60, { sun: 'dusk', place: ['night-market', 0.6], title: TW('chamber', 0.5, 'taiwan') }), home_left: island(1.26, 1.2, 58, -20, { motif: room('windows', { off: 99, house: 'dorm' }), grade: ['cold', 0.6], place: ['press-room', 0.35] }), home_hollow: island(1.21, 1.22, 63, 88, { motif: (s) => LOOKS.pyrrhic.motif(s), grade: ['cold', 1], sun: 'dusk', place: ['street', 0.3], lights: dark(0.7), title: TW('elegiac', 0.3, 'elegy') }),
  home_grind: island(1.26, 1.25, 50, 0, { motif: hold('tally'), sun: 'dusk', place: ['press-room', 0.3] }), home_burnout: island(1.19, 1.3, 60, 30, { motif: room('corridor', { off: 4 }), sun: 'dawn', place: ['ops-room', 0.4], title: TW('elegiac', 0.35, 'elegy') }),
});
/** Middle of the player's own territory in a national campaign, or null. */
function homeOf(app, s) {
  const id = s?.national?.home ?? s?.config?.home ?? null; if (!id) return null; const own = (app.world?.countries ?? []).filter((c) => c.id === id || c.parent === id); if (!own.length) return id === 'TWN' ? { lat: 23.7, lon: 121 } : null;
  const w = own.reduce((a, c) => a + (c.pop || 1), 0); return { lat: own.reduce((a, c) => a + c.lat * (c.pop || 1), 0) / w, lon: own.reduce((a, c) => a + c.lon * (c.pop || 1), 0) / w };
}
const PLACES = { africa: { lat: 18, lon: 14 }, atlantic: { lat: 42, lon: -22 }, pacific: { lat: 22, lon: 150 } };

/** Decisions worth showing: evenly spread over the run, at most `n`. */
export function pickDecisions(list, n = 4) {
  const a = (list ?? []).filter((d) => d && isNum(d.day) && d.titleKey && hasKey(d.titleKey)); if (a.length <= n) return a;
  return Array.from({ length: n }, (_, i) => a[Math.round((i * (a.length - 1)) / (n - 1))]);
}
export function verdict(s) {
  const d = s?.deaths ?? {}; const saved = s?.livesSaved ?? 0; const base = Math.max(1, d.counterfactual ?? 0, d.actual ?? 0);
  return Math.abs(saved) < 10 || Math.abs(saved) / base < 0.02 ? 'same' : saved > 0 ? 'saved' : 'lost';
}

export function ending(ctx, app, endingId) {
  const s = ctx.summary ?? null; const story = HOME[endingId] ?? endingId; const home = homeOf(app, s) ?? (story !== endingId ? { lat: 23.7, lon: 121 } : null); const known = Object.hasOwn(LOOKS, story); const tone = TONE[s?.tone ?? ctx.tone] ? (s?.tone ?? ctx.tone) : (app.sim?.ENDINGS?.[endingId]?.tone ?? 'grim');
  const base = TONE[tone]; const look = LOOKS[story] ?? { at: 'hardest', open: { from: 1.32, to: 1.22, tilt: 56, heading: 20 }, layer: 'deaths', motif: null }; const cat = app.sim?.ENDINGS?.[endingId];
  const grade = look.grade ?? base.grade; const tint = base.tint; const worst = s?.countries?.[0]; const hardest = countryOf(app, worst?.id); const origin = countryOf(app, s?.truth?.origin); const hq = countryOf(app, app.sim?.DOCTRINES?.[s?.config?.doctrine]?.hq ?? 'CHE');
  const pos = look.at === 'home' && home ? home : PLACES[look.at] ?? (look.at === 'hq' ? hq : look.at === 'origin' ? origin : hardest) ?? origin ?? hq ?? { lat: 20, lon: 30 }; const hp = home ?? hardest ?? origin ?? pos;
  const title = ctx.title ?? s?.title ? tl(ctx.title ?? s.title) : s?.titleKey ? t(s.titleKey) : cat ? t(cat.titleKey) : hasKey(`sim.ending.${endingId}.title`) ? t(`sim.ending.${endingId}.title`) : t(`sim.tone.${tone}`);
  const prose = ctx.epilogue ?? s?.epilogue ? tl(ctx.epilogue ?? s.epilogue) : s?.epilogueKey && hasKey(s.epilogueKey) ? t(s.epilogueKey) : hasKey(`sim.ending.${endingId}.epilogue`) ? t(`sim.ending.${endingId}.epilogue`) : '';
  const deaths = s?.deaths?.actual ?? 0; const days = fmtNum(s?.days ?? ctx.days ?? 0); const params = { days, span: namesSpan(Math.max(60, deaths)) };
  const K = (part) => (known ? `cine.end.${story}.${part}` : `cine.end.tone.${tone}.${part === 'z' ? 'z' : '1'}`);
  const setLayer = { none: 'none', deaths: ['deaths', mapLayer(s, 'deaths')], infection: ['infection', mapLayer(s, 'infections')], coverage: ['immunity', coverageLayer(app, s)], lock: ['policy', everyone(app, 0.75)] }[look.layer];
  const o = look.open; const motif = look.motif?.(s, tint); const beats = []; const catastrophic = tone === 'catastrophic';

  const titleScore = look.title !== undefined ? look.title : base.title; const epiScore = look.epi ?? base.epi; const somber = catastrophic || tone === 'grim'; const at = known; const low = Math.max(1.2, Math.min(o.from, o.to));

  // 1 · cold open: a place, before the verdict. No score; the room is the score.
  beats.push({ black: true, sync: false, aspect: 'scope', flights: [], layer: setLayer, channels: {}, handheld: somber ? 0.2 : 0.35, sun: { lon: pos.lon, phase: look.sun ?? base.sun }, grade: [grade[0], grade[1], 0], music: base.open, ambience: look.place ?? base.place, fx: { grid: 0 },
    shots: [push(pos.lat, pos.lon, o.from, o.to, 17, { tilt: o.tilt, heading: o.heading + 10, fromHeading: o.heading, orbit: o.orbit ?? 0, dof: o.tilt > 30 ? 0.55 : 0, fromFocus: o.rack?.[0], focus: o.rack?.[1], fov: o.fov, fromLat: o.tilt > 30 ? pos.lat - 2.5 : pos.lat })],
    lead: look.lead ?? 2.8, gap: 1.3, tail: somber ? 2.4 : 1.8, min: 9, lines: at ? [L(K('1'), params), L(K('2'), params)] : [L(K('1'))],
    cues: [cue(0.3, 'black', { value: motif?.solid ? 0.96 : motif ? 0.58 : false, seconds: 2.8 }), motif && cue(1, 'insert', motif), look.sfx && cue(look.sfx[0], 'sfx', { name: look.sfx[1], gain: look.sfx[2] }), ...(look.lights?.(s, app) ?? []).map(([sec, lights]) => cue(sec, 'channels', { value: { lights } })), look.cut && cue(look.cut, 'ambience', { value: ['empty-room', 0.3] })] });
  // 2 · title: on the first bar of its theme, or in silence. Three bars for a theme that has something to say.
  const len = titleScore ? bars(titleScore[0], titleScore[0] === 'main' ? 2.5 : 2) : 6.6;
  beats.push({ black: catastrophic ? 0.78 : somber ? 0.6 : 0.36, sync: false, aspect: tone === 'triumphant' ? 'open' : undefined, leak: tone === 'triumphant' ? ['warm', 0.45] : undefined, shots: [push(pos.lat * 0.9, pos.lon, catastrophic ? 1.55 : 1.42, catastrophic ? 1.55 : 1.62, 12, { tilt: 48, fromTilt: 52, heading: o.heading + 24, fromHeading: o.heading + 14, orbit: catastrophic ? 0 : 0.8, fov: 40, ease: 'outSine' })], grade: [grade[0], grade[1], 1.6], score: titleScore ?? undefined, music: titleScore ? undefined : ['none', 0], ambience: titleScore ? ['none', 0] : undefined, min: Math.max(6.4, len),
    cues: [cue(titleScore ? 0.25 : 0.9, 'title', { style: somber ? 'elegy' : 'epic', tone: tint, kicker: t('cine.end.kicker', { day: days }), text: title })] });
  if (ctx.short) { beats.push(lastLine()); return { id: `ending:${endingId}`, beats }; }
  const mark = (n) => cue(0.5, 'card', { style: 'mark', place: 'tl', name: t(`cine.fin.mv.${n}`) });
  // FIRST MOVEMENT, aftermath. The epilogue, over slow shots of the places it is about. The theme already playing goes on underneath.
  const chunks = splitProse(prose); const half = Math.ceil(chunks.length / 2);
  const wide = tone === 'triumphant' || tone === 'bittersweet';
  if (chunks.length) {
    beats.push({ black: tone === 'grim' || tone === 'catastrophic' ? 0.38 : 0.14, sun: { lon: hp.lon, phase: wide ? 'dawn' : base.sun }, score: epiScore, ambience: ['none', 0], shots: [push(hp.lat, hp.lon, 1.42, 1.24, 46, { tilt: 58, fromTilt: 46, heading: 26, fromHeading: -8, dof: 0.5, fromFocus: 0.68, focus: 0.46, ease: 'linear' })], lead: epiScore ? 2 : 1.2, gap: 0.4, tail: 0.8, lines: chunks.slice(0, half).map((text) => ({ text })), leak: false, aspect: 'scope', cues: [mark(1)] });
// (its second half belongs to the people, in the third movement)
  }
  // SECOND MOVEMENT, reckoning: the road it took with the player's decisions over it, then the count.
  if (s) {
    const dec = pickDecisions(s.keyDecisions);
    const road = home ? [] : [origin, ...(s.countries ?? []).slice(0, 7).map((c) => countryOf(app, c.id))].filter((c, i, a) => c && a.indexOf(c) === i); const legs = road.slice(1).map((c, i) => ({ id: `fin-${i}`, from: [road[0].lat, road[0].lon], to: [c.lat, c.lon], load: 0.8, infected: 1 })); const mid = road[1] ?? hp;
    if (dec.length >= 2) beats.push({ leak: false, aspect: 'scope', black: 0.5, layer: ['deaths', mapLayer(s, 'deaths')], shots: [push(mid.lat * 0.6, mid.lon, 1.62, 1.78, 14, { tilt: 34, orbit: 1.1 })], min: 4 + dec.length * 1.15, cues: [mark(2), ...legs.map((_, i) => cue(0.4 + i * 0.7, 'flights', { value: legs.slice(0, i + 1) })), cue(0.3, 'ledger', { kicker: t('cine.rec.title'), rows: dec.map((d) => ({ day: t('cine.rec.day', { day: fmtNum(d.day) }), title: t(d.titleKey, { country: nameOf(countryOf(app, d.country)) }), choice: d.labelKey && hasKey(d.labelKey) ? t(d.labelKey, { country: nameOf(countryOf(app, d.country)) }) : null })) }), ...dec.map((_, i) => cue(0.7 + i * 1.05, 'sfx', { name: 'stamp', gain: 0.35 }))] });
    const worstHere = home ? null : hardest; const v = verdict(s); const curve = curveInsert(s, tint);
    const lines = [deaths > 0 && worstHere ? L('cine.rec.say.dead', { n: spokenNum(deaths), country: nameOf(hardest) }) : deaths > 0 ? L('cine.rec.say.deadHome', { n: spokenNum(deaths) }) : L('cine.rec.say.dead0'), L(`cine.rec.say.${v}`, { n: spokenNum(s.livesSaved) })].filter(Boolean);
    beats.push({ black: 0.55, flights: [], layer: ['deaths', mapLayer(s, 'deaths')], shots: [push(hp.lat, hp.lon, 1.62, 1.46, 18, { tilt: 36 })], lead: 1.2, gap: 0.6, tail: 1.6, min: 8.5, lines, cues: [
      curve && cue(0.3, 'insert', { ...curve, place: 'upper' }), cue(0.8, 'counter', { place: 'left', label: t('cine.rec.deaths'), value: deaths, seconds: 4, tone: deaths > 0 ? 'red' : 'green', sub: worstHere && deaths > 0 ? `${t('cine.rec.hardest')} · ${tl(hardest.name)}` : null }),
      v !== 'same' && cue(3.2, 'counter', { place: 'right', label: t(v === 'saved' ? 'cine.rec.saved' : 'cine.rec.lost'), value: Math.abs(s.livesSaved), seconds: 4, tone: v === 'saved' ? 'green' : 'red' })] });
  }
  // THIRD MOVEMENT, the people. A match cut: a city light, a reading lamp, candles.
  if (known || s) beats.push(people());
  // the last line, in silence for the grim endings; the others let the phrase finish and then cut the sound first
  beats.push(lastLine());
  // 6 · coda, as a sting after the end
  const coda = s?.coda; const codaText = ctx.coda ? tl(ctx.coda) : coda?.key && hasKey(coda.key) ? t(coda.key) : '';
  if (codaText) beats.push(...codaBeats(coda?.id, codaText.replace(/^(CODA\.|尾聲。|終章。)\s*/, ''), app, pos));
  return { id: `ending:${endingId}`, beats };

  function people() {
    const rest = chunks.slice(half).map((text) => ({ text })); const own = [L(`cine.ppl.${tone}.1`), L(`cine.ppl.${tone}.2`)]; const lines = rest.length > 1 ? [...rest, own[1]] : [...rest, ...own];
    const pic = { triumphant: { kind: 'morning', data: { still: 9 } }, bittersweet: endingId === 'hard_won' || home ? { kind: 'morning', data: { still: 9 } } : { kind: 'windows', data: { house: 'walkup' } }, pyrrhic: { kind: 'windows', data: { all: 6, house: 'tower' } }, grim: { kind: 'lamp', data: { count: 80 } }, catastrophic: { kind: 'lamp', data: { count: 160, pace: 3 } } }[tone];
    return { black: pic ? 0.94 : 0.06, flights: [], layer: 'none', handheld: 0, channels: {}, sun: { lon: hp.lon, phase: wide ? 'dawn' : 'night' }, leak: wide ? ['warm', 0.4] : false, aspect: tone === 'triumphant' ? 'open' : 'scope', fx: { nightFill: 1.2 }, ambience: somber ? ['none', 0] : ['street', 0.3],
      shots: wide ? [push(hp.lat, hp.lon, 1.17, 1.6, 40, { tilt: 44, fromTilt: 68, heading: 40, fromHeading: 16, dof: 0.2, fromDof: 0.8, fromFocus: 0.3, focus: 0.6, fov: 40, ease: 'inOutSine' })] : [push(hp.lat, hp.lon, 1.3, 1.29, 40, { tilt: 56, ease: 'linear' })], lead: pic ? 2 : 1.4, gap: 0.8, tail: 1.4, lines, cues: [pic && cue(0, 'insert', { size: 'full', ...pic }), mark(3)] };
  }
  function lastLine() {
    const dawn = tone === 'triumphant' || tone === 'bittersweet'; const quiet = somber || look.last === 'silence';
    return { black: 0.42, flights: [], leak: false, aspect: tone === 'triumphant' ? 'open' : 'scope', channels: {}, handheld: 0, layer: look.layer === 'coverage' || look.layer === 'lock' ? setLayer : 'none', sun: { lon: pos.lon, phase: dawn ? 'dawn' : 'night' }, shots: [push(pos.lat, pos.lon, low + 0.06, low + 0.3, 13, { tilt: 60, heading: o.heading - 10, dof: 0.4, fov: 40, ease: 'inOutSine' })], music: quiet ? ['none', 0] : undefined, ambience: quiet ? look.place ?? base.place : ['none', 0], lead: 2.2, tail: 3.2, min: 9,
      lines: [L(K('z'), params, { quiet: true })], cues: [cue(1.8, 'quote', { text: t(K('z'), params), tone: tint }), !quiet && cue(-3.4, 'music', { value: ['none', 0] }), cue(-1.8, 'black', { value: true, seconds: 1.7 })] };
  }
}

function codaBeats(id, text, app, pos) {
  const dark = id !== 'legacy'; const far = { lat: 9, lon: pos.lon > 20 ? pos.lon - 135 : pos.lon + 135 }; const land = id === 'second_pathogen' ? nearestLand(app, far) : pos;
  return [
    { black: true, music: ['none', 0], ambience: ['none', 0], min: 2.6, sync: false, cues: [cue(0.7, 'title', { style: 'elegy', text: t('cine.coda') })] },
    { black: true, layer: 'none', sun: { lon: land.lon, phase: dark ? 'night' : 'dawn' }, grade: dark ? ['cold', 0.9] : ['hope', 0.6], music: dark ? ['mystery', 0.25, 'unknown'] : ['calm', 0.35, 'main'], shots: [push(land.lat, land.lon, 1.5, id === 'second_pathogen' ? 1.2 : 1.36, 30, { tilt: id === 'second_pathogen' ? 60 : 52, fromTilt: 44, heading: 30, dof: 0.5, fromFocus: 0.7, focus: 0.48 })], lead: 1.8, gap: 0.6, tail: 2.4,
      lines: splitProse(text).map((x) => ({ text: x })), cues: [cue(0.2, 'black', { value: 0.1, seconds: 2 }), id === 'second_pathogen' && cue(-2.2, 'pulse', { lat: land.lat, lon: land.lon, kind: 'spillover', scale: 0.9 }), id === 'second_pathogen' && cue(-3, 'music', { value: ['none', 0] }), id === 'second_pathogen' && cue(-2.2, 'sfx', { name: 'phone.ring', gain: 0.6 }), cue(-0.9, 'black', { value: true, seconds: 0.8 })] },
  ];
}
function nearestLand(app, p) {
  let best = null; let d = Infinity;
  for (const c of app.world?.countries ?? []) { if (Math.abs(c.lat) > 38 || c.pop < 3e6) continue; let dl = Math.abs(c.lon - p.lon); if (dl > 180) dl = 360 - dl; const q = Math.hypot(dl, c.lat - p.lat); if (q < d) { d = q; best = c; } }
  return best ?? p;
}
export const ENDING_LOOKS = Object.keys(LOOKS);
