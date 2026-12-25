// Mission briefing. Data-driven from the sim scenario catalog. The run's real origin is hidden knowledge, so the camera
// sweeps the catalog's list of *possible* origins, in catalog order, and never asks the sim which one was rolled.
import { L, push, cue, countryOf, coords, isNum, spokenNum } from '../lib.js';
import { t, tl, hasKey, fmtDate, fmtPct, fmtNum } from '../../i18n/index.js';

const HQ = { geneva: [46.2, 6.14], atlanta: [33.75, -84.39], stockholm: [59.33, 18.07], tokyo: [35.68, 139.76], taipei: [25.04, 121.56] };
const HQ_CITY = { geneva: { zh: '日內瓦', en: 'Geneva', ja: 'ジュネーブ' }, atlanta: { zh: '亞特蘭大', en: 'Atlanta', ja: 'アトランタ' }, stockholm: { zh: '斯德哥爾摩', en: 'Stockholm', ja: 'ストックホルム' }, tokyo: { zh: '東京', en: 'Tokyo', ja: '東京' }, taipei: { zh: '台北', en: 'Taipei', ja: '台北' } };
/** When nothing at all is known, the camera looks at the whole world in turn. */
const ANYWHERE = [[8, 22], [-6, -62], [22, 104]];
const LOOK = { cholera: ['cold', 0.7], dengue: ['hope', 0.35], ebola: ['crisis', 0.45], plague: ['crisis', 0.4], nipah: ['elegy', 0.45], mers: ['hope', 0.3], diseasex: ['elegy', 0.6] };
const PHASE = { fluh5: 'dawn', cholera: 'day', dengue: 'dawn', measles: 'day', nipah: 'dusk', mers: 'night', yfever: 'dawn', plague: 'dusk', ebola: 'dusk', mpox: 'dawn', diseasex: 'night', sarsx: 'night' };
const CLOCK = { night: '03:10', dawn: '05:40', day: '08:25', dusk: '18:20' };

export function scenarioOf(app, id) { return app.catalogs?.scenarios?.find((s) => s.id === id) ?? null; }
/** Candidate origins that may be shown without giving anything away. */
export function candidates(app, sc) {
  if (!sc || sc.randomized) return [];
  const seen = new Set(); const out = [];
  for (const [id, city] of sc.origins ?? []) {
    if (seen.has(id)) continue; seen.add(id); const c = countryOf(app, id); if (!c) continue;
    const town = app.world?.cities?.find((x) => x.name === city && app.world.countries[x.ci]?.id === id);
    out.push({ name: c.name, lat: town?.lat ?? c.lat, lon: town?.lon ?? c.lon });
  }
  return out;
}
const mainRoutes = (r) => Object.entries(r ?? {}).filter(([, v]) => v >= 0.2).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k]) => t(`sim.route.${k}`)).join(' · ');

/** Dossier rows: published reference values for known pathogens, redacted for novel ones. */
export function dossierRows(sc) {
  if (!sc) return [];
  const novel = !!sc.novel || !!sc.randomized; const c = sc.counter ?? {};
  const v = (x) => (novel ? null : x);
  return [
    { label: t('cine.brief.r0'), value: v(sc.r0Range ? `${fmtNum(sc.r0Range[0], 1)} – ${fmtNum(sc.r0Range[1], 1)}` : null) },
    { label: t('cine.brief.incub'), value: v(isNum(sc.incub) ? t('cine.brief.days', { n: fmtNum(sc.incub, 0) }) : null) },
    { label: t('cine.brief.ifr'), value: v(isNum(sc.ifr) ? `${fmtPct(sc.ifr, sc.ifr < 0.01 ? 2 : 0)} – ${fmtPct(sc.ifrPoor ?? sc.ifr, (sc.ifrPoor ?? sc.ifr) < 0.01 ? 2 : 0)}` : null) },
    { label: t('cine.brief.route'), value: v(sc.routes && hasKey('sim.route.resp') ? mainRoutes(sc.routes) : null) },
    { label: t('cine.brief.vaccine'), value: c.vax ? t('cine.brief.stock', { n: spokenNum(c.vax.stock) }) : sc.randomized ? null : t('cine.brief.none') },
    { label: t('cine.brief.treatment'), value: c.tx ? t('cine.brief.exists') : sc.randomized ? null : t('cine.brief.none') },
  ];
}

export function briefing(ctx, app) {
  const config = ctx.config ?? {}; const id = ctx.scenarioId ?? config.scenarioId; const doctrine = ctx.doctrine ?? config.doctrine;
  const sc = ctx.scenario ?? scenarioOf(app, id); const key = hasKey(`cine.brief.${id}.open`) ? id : 'generic';
  const say = (part) => { const own = ctx.text?.[part]; return own ? { text: tl(own) } : L(`cine.brief.${key}.${part}`); };
  const phase = PHASE[id] ?? 'night'; const [grade, amount] = LOOK[id] ?? ['cold', 0.55];
  const date = fmtDate(0, config.startISO ?? '2027-01-01');
  const spots = ctx.origin ? [{ ...ctx.origin }] : candidates(app, sc); const blank = !spots.length;
  const three = (blank ? ANYWHERE.map(([lat, lon]) => ({ lat, lon })) : spots.slice(0, 3)); const n = ctx.origin ? 1 : spots.length;
  const title = ctx.title ? tl(ctx.title) : sc?.nameKey ? t(sc.nameKey) : ''; const first = three[0]; const second = three[1] ?? first; const third = three[2] ?? second;
  const line = (s, i) => (s.name ? [tl(s.name), n > 1 ? t('cine.brief.watch', { i: i + 1, n }) : date, coords(s.lat, s.lon)] : ['? ? ?', t('cine.brief.unconfirmed'), '––.––°  –––.––°']);
  const mark = (s, i) => cue(1.1, 'marker', { id: `cand-${i}`, lat: s.lat, lon: s.lon, kind: 'origin' });
  const hq = HQ[doctrine] ?? HQ.geneva; const hqTilt = 62;
  return { id: 'briefing', beats: [
    { black: true, layer: 'none', flights: [], sun: { lon: first.lon, phase }, grade: [grade, amount], music: ['briefing', 0.25], ambience: ['ops-room', 0.35], fx: { grid: 0.02 },
      shots: [push(first.lat, first.lon, blank ? 2.4 : 1.62, blank ? 2.0 : 1.36, 14, { fromLat: first.lat - 5, fromLon: first.lon - 7, tilt: blank ? 30 : 57, heading: 18, fromHeading: 2, dof: 0.55 })],
      lead: 2.6, min: 9, tail: 1.3, lines: [say('open')],
      cues: [cue(0.2, 'black', { value: false, seconds: 2.2 }), cue(1, 'dateline', { rows: [line(first, 0)[0], `${date}  ·  ${t('cine.brief.localtime', { time: CLOCK[phase] })}`, ...line(first, 0).slice(blank ? 1 : 2)] }), !blank && mark(first, 0)] },
    { sun: { lon: second.lon, phase }, shots: [push(second.lat, second.lon, blank ? 2.4 : 1.95, blank ? 2.1 : 1.7, 13, { fromLon: second.lon + 6, tilt: 38, heading: -16, fromHeading: -30, dof: 0.4 })],
      lead: 1.5, tail: 1.2, min: 8, lines: [say('known')],
      cues: [cue(0, 'sfx', { name: 'whoosh', gain: 0.5 }), cue(0.5, 'dateline', { rows: line(second, 1).slice(0, 2) }), !blank && mark(second, 1), cue(1, 'dossier', { kicker: t('cine.brief.file'), title: sc?.agentKey ? t(sc.agentKey) : title, rows: dossierRows(sc) })] },
    { sun: { lon: third.lon, phase }, shots: [push(third.lat, third.lon, 2.0, blank ? 3.4 : 2.7, 13, { fromLon: third.lon - 4, tilt: 10, fromTilt: 30, orbit: 0.8 })], grade: ['cold', 0.7], music: ['tension', 0.3],
      lead: 1.4, tail: 1.3, min: 8, lines: [say('unknown')],
      cues: [cue(0, 'sfx', { name: 'whoosh', gain: 0.5 }), cue(0.5, 'dateline', { rows: blank ? line(third, 2).slice(0, 2) : [n > 1 && three[2] ? tl(third.name) : t('cine.brief.unconfirmed'), n > 1 && three[2] ? t('cine.brief.watch', { i: 3, n }) : date, n > 1 && t('cine.brief.unconfirmed')] }), !blank && three[2] && mark(third, 2), cue(2.4, 'sfx', { name: 'geiger', gain: 0.35 })] },
    { sun: { lon: hq[1], phase: 'dusk' }, shots: [push(hq[0], hq[1], 1.9, 1.36, 12, { fromLat: hq[0] - 6, tilt: hqTilt, fromTilt: 40, heading: 40, fromHeading: 20, dof: 0.45 })], grade: ['cold', 0.35], music: ['briefing', 0.45], ambience: ['ops-room', 0.6],
      lead: 1.8, tail: 1.2, min: 7.5, lines: [L(HQ[doctrine] ? `cine.hq.${doctrine}` : 'cine.hq.other')],
      cues: [cue(0, 'markers', { list: [{ id: 'hq', lat: hq[0], lon: hq[1], kind: 'hq' }] }), cue(0.7, 'dateline', { rows: [HQ[doctrine] ? tl(HQ_CITY[doctrine]) : 'MYSTIC', t('cine.brief.hq'), `${date}  ·  ${t('cine.brief.day0')}`] }), cue(1.2, 'sfx', { name: 'radio', gain: 0.5 })] },
    { black: 0.6, shots: [push(18, first.lon, 4.4, 3.7, 14, { fromLon: first.lon + 22 })], sun: { lon: first.lon, phase: 'dawn' }, grade: ['neutral', 0], music: ['briefing', 0.6], lead: 2.2, gap: 1.2, tail: 1.6, min: 8,
      lines: [say('mission'), L('cine.brief.handover')], cues: [cue(0.15, 'sfx', { name: 'impact' }), cue(0.35, 'title', { kicker: t('cine.brief.day0') + '  ·  ' + date, text: title, style: title.length > 26 ? 'plain' : 'epic' }), cue(-1.2, 'black', { value: true, seconds: 1 })] },
  ] };
}
