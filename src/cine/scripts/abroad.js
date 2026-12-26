// The sixth campaign, Origin Abroad: an opening, an establishing shot for each country, the act cards, and the handoff — the road to Taiwan.
//   opening:abroad      ctx: { cc?, lat, lon, year?, title?, country? }
//   set:abroad-<cc>     ctx: { lat?, lon?, title?, sub? }                         jp kr ph sg us uk
//   act:abroad-<n>      ctx: { n, title, cc?, lat?, lon? }
//   act:abroad-handoff  ctx: { title, cc?, country?, from?: { lat, lon, name }, kind?, engineKind?, port?, dateISO?, season? }
import { L, S, push, cue, isNum, textOf, wrapLon } from '../lib.js';
import { crane, held, topdown, orbital, table } from '../moves.js';
import { bars } from '../score.js';
import { trace, spanDeg } from '../ways.js';
import { t, tl, fmtDate } from '../../i18n/index.js';

/**
 * Six cities at one and the same moment: just after six in the morning in Tokyo. `hour` is the local time of that moment (winter time).
 * Each country keeps one shot, one light and one room tone, so that it is recognised before it is named.
 */
export const CITIES = {
  jp: { lat: 35.68, lon: 139.76, hub: [36.2, 138.2], hour: '06:07', en: 'Japan', amb: ['street', 0.35], grade: ['cold', 0.55], sun: 'dawn', shot: (p, s) => crane(p, s, { from: 1.16, to: 1.34, heading: -24 }) },
  kr: { lat: 37.55, lon: 126.98, hub: [36.4, 127.9], hour: '06:07', en: 'South Korea', amb: ['ops-room', 0.2], grade: ['phantom', 0.35], sun: 'night', shot: (p, s) => topdown(p, s, { from: 1.42, to: 1.2 }) },
  ph: { lat: 14.6, lon: 120.98, hub: [12.8, 122.6], hour: '05:07', en: 'Philippines', amb: ['harbour', 0.5], grade: ['hope', 0.35], sun: 'dawn', shot: (p, s) => held({ lat: p.lat - 0.5, lon: p.lon }, s, { at: 1.24, tilt: 42, heading: -18 }) },
  sg: { lat: 1.35, lon: 103.82, hub: [1.35, 103.82], hour: '05:07', en: 'Singapore', amb: ['night-market', 0.45], grade: ['kodachrome', 0.35], sun: 'night', shot: (p, s) => topdown(p, s, { from: 1.6, to: 1.19, heading: 20 }) },
  us: { lat: 41.88, lon: -87.63, hub: [41.5, -93.5], hour: '15:07', en: 'United States', amb: ['wind-coast', 0.35], grade: ['kodachrome', 0.5], sun: 'day', shot: (p, s) => crane(p, s, { from: 1.24, to: 1.4, heading: -10 }) },
  uk: { lat: 51.51, lon: -0.13, hub: [53.5, -2.2], hour: '21:07', en: 'United Kingdom', amb: ['field-rain', 0.4], grade: ['elegy', 0.45], sun: 'night', shot: (p, s) => held(p, s, { at: 1.22, tilt: 62, heading: -20 }) },
};
const ORDER = ['jp', 'kr', 'ph', 'sg', 'us', 'uk']; export const ABROAD_SETS = ORDER.map((k) => `abroad-${k}`); const NOW = { lon: 137, phase: 'dawn' };
const TWN = { lat: 23.7, lon: 121 }; const wide = { sync: false, aspect: 'scope', theater: false, layer: 'none', channels: {}, flights: [], fx: { grid: 0, borders: 0.3, nightFill: 1.3 } };
const dist = (a, b) => Math.hypot(a.lat - b[0], wrapLon(a.lon - b[1]) * Math.cos((a.lat * Math.PI) / 180));
const KYUSHU = [32.6, 131]; const off = (p, k) => Math.min(dist(p, CITIES[k].hub), k === 'jp' ? dist(p, KYUSHU) : Infinity);   // Miyazaki is nearer to Seoul than to Nagano
/** The country of a scene: said by the caller, or the nearest of the six. */
export function countryCode(ctx) {
  if (Object.hasOwn(CITIES, String(ctx.cc))) return ctx.cc; const en = ctx.country?.en ?? (typeof ctx.country === 'string' ? ctx.country : null); const named = ORDER.find((k) => CITIES[k].en === en); if (named) return named;
  return isNum(ctx.lat) && isNum(ctx.lon) ? ORDER.slice().sort((a, b) => off(ctx, a) - off(ctx, b))[0] : null;
}
const spot = (ctx, cc) => (isNum(ctx.lat) && isNum(ctx.lon) ? { lat: ctx.lat, lon: ctx.lon } : cc ? { lat: CITIES[cc].hub[0], lon: CITIES[cc].hub[1] } : TWN);
const font = () => (typeof document === 'undefined' ? undefined : getComputedStyle(document.body).getPropertyValue('--cjk-title').trim() || undefined);

/** One instant, six clocks. Then a gate, one line, and the line bends. */
export function abroadOpening(ctx, app) {
  const cc = countryCode(ctx) ?? 'jp'; const p = spot(ctx, cc); const b = bars('investigator'); const project = (lat, lon) => app.renderer?.getScreenPosition?.(lat, lon); const span = spanDeg([[p.lat, p.lon], [25.08, 121.23]]); const mid = trace([[p.lat, p.lon], [25.08, 121.23]], 2)[1]; const far = Math.min(3.1, 1.75 + span / 85);
  // the country of the story is always the last of the six, so that the cut to its gate is a cut to the same place
  const list = [...ORDER.filter((k) => k !== cc), cc];
  return [
    { ...wide, black: true, sun: NOW, handheld: 0.2, grade: ['cold', 0.7, 0], music: ['none', 0], ambience: ['space', 0.45], shots: orbital({ lat: 22, lon: 124 }, 9, { from: 1.5, to: 1.44, span: 22 }), lead: 2.2, tail: 0.8, min: 6, lines: [L('cine.open.abroad.1')], cues: [cue(0.3, 'black', { value: false, seconds: 2.4 })] },
    ...list.map((k, i) => { const c = CITIES[k]; return { ...wide, black: 0.04, sun: NOW, handheld: 0.35, grade: [...c.grade, 0], ...(i ? {} : { score: ['investigator', 'solo', 0.45, 'investigation'] }), ambience: c.amb, shots: c.shot({ lat: c.lat, lon: c.lon }, 5), min: Math.max(3.1, b), cues: [cue(0, 'sfx', { name: 'tick', gain: 0.55 }), cue(0.15, 'card', { role: `${t(`cine.open.abroad.city.${k}`)}  ${c.hour}`, name: t(`cine.open.abroad.c.${k}`), place: i % 2 ? 'tr' : 'bl' })] }; }),
    { sync: false, black: 0.95, grade: ['cold', 0.4, 0], music: ['tension', 0.25, 'investigator'], ambience: ['ops-room', 0.3], lead: 1.6, tail: 1.6, min: 8, lines: [L('cine.open.abroad.2')], cues: [cue(0, 'insert', { kind: 'gate', size: 'full', data: { snow: p.lat > 34, night: true, still: 9 } }), cue(3, 'sfx', { name: 'footsteps', gain: 0.35 })] },
    { ...wide, black: 0.12, sun: { lon: 121, phase: 'night' }, handheld: 0.2, grade: ['tension', 0.6, 0.5], ambience: ['none', 0], shots: [push(p.lat, p.lon, 1.5, 1.62, 1.6, { tilt: 26 }), S(mid[0], mid[1], far, 4.6, { tilt: 12, ease: 'inOutSine' }), S(23.7, 121, 1.7, 5, { tilt: 24, ease: 'inOutCubic' })], lead: 2.4, tail: 1.6, min: 10, lines: [L('cine.open.abroad.3')], cues: [cue(0, 'insert', { kind: 'way', size: 'full', data: { pts: [[p.lat, p.lon], [25.08, 121.23]], project, kind: 'flight', secs: 6.6, wait: 0.9, font: font() } })] },
    { ...wide, black: 0.5, sun: { lon: 121, phase: 'night' }, score: ['investigator', 'full', 0.7, 'investigation'], shots: topdown(TWN, 9, { from: 1.36, to: 1.22 }), min: b * 2, cues: [cue(0.2, 'title', { text: t('cine.open.abroad.title'), sub: ctx.title ? textOf(ctx.title) : t('cine.open.abroad.sub') })] },
    { sync: false, black: 0.5, music: ['none', 0], ambience: ['empty-room', 0.35], shots: held(p, 9, { at: 1.26 }), sun: NOW, lead: 1.2, tail: 2.2, lines: [L('cine.open.abroad.4')], cues: [cue(-2.2, 'sfx', { name: 'phone.ring', gain: 0.5 }), cue(-1.2, 'black', { value: true, seconds: 0.9 })] },
  ];
}
/** An establishing shot, five to nine seconds: the light of a country before its name. */
export function establish(ctx, app, cc) {
  if (!Object.hasOwn(CITIES, cc)) return null; const c = CITIES[cc]; const p = spot(ctx, cc);
  return [{ ...wide, black: true, sun: { lon: p.lon, phase: c.sun }, handheld: 0.35, grade: [...c.grade, 0.4], music: ['none', 0], ambience: c.amb, shots: c.shot(p, 11), lead: 2.6, tail: 2, min: 8.5, lines: [L(`cine.abroad.est.${cc}`)], cues: [cue(0.1, 'black', { value: false, seconds: 1.4 }), cue(0.7, 'dateline', { rows: [ctx.title ? textOf(ctx.title) : t(`cine.open.abroad.country.${cc}`), ctx.sub ? textOf(ctx.sub) : null] }), cue(-1.1, 'black', { value: true, seconds: 0.9 })] }];
}
/** Between two acts: the place, the title, one line that promises nothing. Nothing here claims how the epidemic is going. */
export function abroadAct(ctx, app, n) {
  const v = app.game?.view?.(); const cc = countryCode({ ...ctx, ...(isNum(ctx.lat) ? {} : { lat: v?.hq?.lat, lon: v?.hq?.lon }) }) ?? 'jp'; const c = CITIES[cc]; const p = isNum(ctx.lat) ? spot(ctx, cc) : spot({}, cc); const line = `cine.abroad.act.${Math.min(4, Math.max(2, n))}`; const look = { 2: ['tension', 0.4], 3: ['tension', 0.6], 4: ['mystery', 0.3] }[Math.min(4, Math.max(2, n))];
  return [
    { ...wide, black: 0.5, sun: { lon: p.lon, phase: n === 3 ? 'night' : n >= 4 ? 'dusk' : c.sun }, handheld: 0.4, grade: [...c.grade, 0.4], music: [...look, 'investigator'], ambience: c.amb, shots: held(p, 7, { at: 1.28, heading: n * 18 }), min: 4.6, cues: [cue(0.1, 'sfx', { name: 'sub.drop', gain: 0.4 }), cue(0.25, 'title', { style: 'plain', kicker: t('cine.act.kicker', { n: String(n) }), text: ctx.title ? textOf(ctx.title) : t(`cine.act.${Math.min(4, n)}`) })] },
    { sync: false, black: 0.2, shots: c.shot(p, 8), lead: 0.8, tail: 1.4, min: 4.4, lines: [L(line)], cues: [cue(-0.9, 'black', { value: true, seconds: 0.75 })] },
  ];
}

// ---- the road --------------------------------------------------------------------------------------------------------
const ENTRY = [[/松山|Songshan/, 25.07, 121.55], [/桃園|Taoyuan/, 25.08, 121.23], [/小港|Xiaogang|高雄|Kaohsiung/, 22.58, 120.35], [/基隆|Keelung/, 25.13, 121.74], [/雲林|Yunlin/, 23.62, 120.15], [/蘭陽|Lanyang/, 24.72, 121.83]];
/** What carried it, in four words the map can draw. */
export function wayKind(kind, engineKind) {
  const k = `${kind ?? ''} ${engineKind ?? ''}`; if (/bird|flyway/.test(k)) return 'bird'; if (/cruise|\bship\b|\bsea\b|ferry/.test(k)) return 'sea'; if (/coldchain|cargo|product|parcel/.test(k)) return 'cargo'; return 'flight';
}
/** From the origin to the first piece of Taiwan it touches: ships go round the land, birds follow the coast, aircraft take the great circle. */
export function wayPoints(from, kind, port) {
  const name = port ? (typeof port === 'object' ? `${port.zh ?? ''} ${port.en ?? ''}` : String(port)) : ''; const hits = kind === 'bird' ? ENTRY.slice(4) : ENTRY; const e = hits.find(([re]) => re.test(name)); const to = e ? [e[1], e[2]] : { sea: [22.6, 120.25], bird: [23.62, 120.15], cargo: [25.08, 121.23], flight: [25.08, 121.23] }[kind]; const a = [from.lat, from.lon]; const near = (lat, lon, r) => dist(from, [lat, lon]) < r;
  if (kind === 'sea') return near(1.35, 103.8, 6) ? [a, [1.25, 104.6], [7.5, 109.6], [15.5, 115.4], [20.8, 118.6], to] : near(12, 123, 9) ? [a, [12.8, 125.2], [16.5, 124.2], [20.6, 122.9], ...(to[0] > 24 ? [[24.4, 122.8]] : [[21.4, 120.9]]), to] : near(36, 138, 14) ? [a, [32, 135], [27.6, 129.2], [25.6, 123.6], to] : [a, to];
  if (kind === 'bird') return from.lon > 129 ? [a, [28.4, 128.6], [25.6, 124.4], ...(to[0] < 24.2 ? [[25.4, 121.2]] : []), to] : [a, [34.6, 126.1], [30.6, 122.6], [27, 121.4], to];
  return [a, to];
}
/** "It is on its way": the road as it really runs, with its date and season; then an island that does not know yet. */
export function handoff(ctx, app) {
  const v = app.game?.view?.(); const cc = countryCode(ctx) ?? countryCode({ lat: v?.hq?.lat, lon: v?.hq?.lon }) ?? 'jp'; const from = isNum(ctx.from?.lat) && isNum(ctx.from?.lon) ? ctx.from : { ...spot(ctx, cc), name: ctx.country ?? null }; const kind = wayKind(ctx.kind, ctx.engineKind); const pts = wayPoints(from, kind, ctx.port); const [la, lo] = pts.at(-1); const c = CITIES[cc];
  const date = /^\d{4}-\d{2}-\d{2}$/.test(ctx.dateISO ?? '') ? fmtDate(0, ctx.dateISO) : v?.startISO && isNum(v.day) ? fmtDate(v.day, v.startISO) : null; const season = ctx.season && typeof ctx.season === 'object' ? tl(ctx.season) : null; const month = Number(String(ctx.dateISO ?? '').slice(5, 7)); const project = (lat, lon) => app.renderer?.getScreenPosition?.(lat, lon);
  const line = trace(pts, 6); const span = spanDeg(pts); const far = Math.min(3.2, 1.62 + span / 80); const secs = kind === 'sea' || kind === 'bird' ? 9.5 : 8; const m = line[3]; const near = [(line[1][0] + from.lat) / 2, line[1][1]]; const dark = kind === 'bird' ? 'dawn' : 'night'; const quiet = { flight: 'server-room', cargo: 'server-room', sea: 'harbour', bird: 'wind-coast' }[kind];
  return [
    { ...wide, black: 0.5, sun: { lon: from.lon, phase: 'dusk' }, handheld: 0.35, grade: [...c.grade, 0.5], music: ['none', 0], ambience: c.amb, shots: held(from, 8, { at: 1.3 }), min: 5.4, cues: [cue(0.1, 'sfx', { name: 'sub.drop', gain: 0.45 }), cue(0.3, 'title', { style: 'plain', kicker: t('cine.abroad.way.k'), text: ctx.title ? textOf(ctx.title) : t('cine.abroad.way.t'), sub: [date, season].filter(Boolean).join('  ·  ') || null })] },
    kind === 'flight' && { sync: false, black: 0.95, ambience: ['ops-room', 0.28], lead: 1.4, tail: 1.2, min: 6.5, lines: [L('cine.abroad.way.gate')], cues: [cue(0, 'insert', { kind: 'gate', size: 'full', data: { night: true, snow: from.lat > 34 && (month >= 12 || month <= 2) && month > 0, rain: Math.abs(from.lat) < 20, still: 9 } }), cue(2.4, 'sfx', { name: 'footsteps', gain: 0.35 })] },
    { ...wide, black: 0.1, sun: { lon: (from.lon + wrapLon(121 - from.lon) * 0.7), phase: dark }, handheld: 0.15, grade: ['tension', 0.55, 0.6], music: ['mystery', 0.35, 'investigator'], ambience: [quiet, 0.4], lead: 1.8, tail: 1.6, min: secs + 3.4, lines: [L(`cine.abroad.way.${kind}`)],
      shots: [push(near[0], from.lon, 1.55, 1.7, 1.8, { tilt: 22 }), S(m[0], m[1], far, secs * 0.5, { tilt: 14, ease: 'inOutSine' }), S(la, lo, 1.55, secs * 0.6, { tilt: 30, ease: 'inOutCubic' })],
      cues: [cue(0, 'insert', { kind: 'way', size: 'full', data: { pts, project, kind, secs, wait: 1, from: from.name ? textOf(from.name) : t(`cine.open.abroad.country.${cc}`), to: ctx.port ? textOf(ctx.port) : t('cine.abroad.way.taiwan'), font: font() } }), date && cue(0.6, 'dateline', { rows: [date, season] }), cue(1 + secs, 'sfx', { name: 'sub.drop', gain: 0.5 })] },
    { sync: false, theater: true, black: true, grade: ['theatre', 0.5, 0], music: ['none', 0], ambience: ['street', 0.3], shots: table({ lat: la, lon: lo }, 10, { from: 1.5, to: 0.95 }), lead: 1.8, tail: 2, min: 6, lines: [L('cine.abroad.way.end')], cues: [cue(0.1, 'black', { value: false, seconds: 1.2 }), cue(-1.1, 'black', { value: true, seconds: 0.9 })] },
  ].filter(Boolean);
}
/** `act:<key>` of this campaign, or null when the key is somebody else's. */
export function abroadScene(ctx, app, key) {
  if (key === 'abroad-handoff') return handoff(ctx, app); const m = /^abroad-(\d{1,2})$/.exec(key); return m ? abroadAct(ctx, app, Number(m[1])) : null;
}
