// Act breaks (10–20 s): an act title, the route it really took, two or three decisions the player really made, one last line.
// ctx: { n, title?, sub?, route?: [ids in order], decisions?, view }. Everything shown comes from the public view of the run.
import { L, S, push, cue, countryOf, nameOf, wrapLon } from '../lib.js';
import { whip, held } from '../moves.js';
import { bars } from '../score.js';
import { runFacts } from './sets.js';
import { abroadScene } from './abroad.js';
import { t, tl, fmtNum, hasKey } from '../../i18n/index.js';

const LOOK = { 1: ['cold', 0.6, 'dusk', ['tension', 0.35, 'investigator']], 2: ['tension', 0.75, 'night', ['tension', 0.6, 'outbreak']], 3: ['crisis', 0.7, 'night', ['crisis', 0.45, 'main']], 4: ['elegy', 0.6, 'dawn', ['calm', 0.4, 'responders']] };
/** One decision as words: { title, choice }, or null when its text is not ours to show. */
export function decisionText(d, app) {
  const country = nameOf(countryOf(app, d.ci ?? d.country)); const name = (k) => (typeof k === 'string' && hasKey(k) ? t(k, { country }) : k && typeof k === 'object' ? tl(k) : ''); const isAct = d.kind === 'action' || (d.action && !d.titleKey);
  const type = d.type ?? d.action; const title = isAct ? name(`sim.action.${type}.name`) : name(d.titleKey ?? d.title); const choice = name(d.labelKey ?? d.label) || (d.policy ? name(`sim.vaxpol.${d.policy}.name`) : '');
  return title ? { title, choice } : null;
}
export function act(ctx, app, key) {
  const own = abroadScene(ctx, app, key); if (own) return { id: `act:${key}`, beats: own };
  const n = /^\d+$/.test(key) ? Number(key) : (ctx.n ?? null); const look = LOOK[n] ?? LOOK[2]; const f = runFacts(ctx, app); const b = bars(look[3][2] ?? 'main'); const title = ctx.title ? tl(ctx.title) : n != null && hasKey(`cine.act.${n}`) ? t(`cine.act.${n}`) : t('cine.act.end.x');
  const places = (f.route.length ? f.route : [countryOf(app, 'TWN') ?? { lat: 23.7, lon: 121, name: { zh: '', en: '', ja: '' } }]).slice(0, 6); const top = (f.hot.length ? f.hot : places).slice(0, 3); const [a] = places; const beats = [];
  const legs = places.slice(1, 6).map((c, i) => ({ id: `act-${i}`, from: [places[i].lat, places[i].lon], to: [c.lat, c.lon], load: 0.9 })); const mid = { lat: places.reduce((s, c) => s + c.lat, 0) / places.length, lon: midLon(places) };
  // 1 · title over the place where it began
  beats.push({ sync: false, black: 0.58, aspect: 'scope', layer: 'none', flights: [], channels: {}, handheld: 0.4, sun: { lon: a.lon, phase: look[2] }, grade: [look[0], look[1], 0.5], music: look[3], ambience: ['none', 0], fx: { grid: 0 }, shots: held(a, 6, { at: 1.3 }), min: Math.min(5, b * 1.4), cues: [cue(0.1, 'sfx', { name: 'sub.drop', gain: 0.5 }), cue(0.25, 'title', { style: 'plain', kicker: n != null ? t('cine.act.kicker', { n: fmtNum(n) }) : null, text: title, sub: ctx.sub ? tl(ctx.sub) : null })] });
  // 2 · the route, leg by leg
  if (places.length > 1) { const leg = Math.max(1.15, 2.1 - places.length * 0.15); const project = (lat, lon) => app.renderer?.getScreenPosition?.(lat, lon); const font = typeof document === 'undefined' ? undefined : getComputedStyle(document.body).getPropertyValue('--cjk-title').trim() || undefined; const stops = places.map((c) => ({ lat: c.lat, lon: c.lon, name: tl(nameOf(c)) }));
    beats.push({ black: 0.3, flights: [], sun: { lon: mid.lon, phase: look[2] }, shots: [push(a.lat - 6, a.lon, 1.95, 1.95, 0.7, { tilt: 14 }), ...places.slice(1).map((c, i) => S((c.lat + places[i].lat) / 2 + (c.lat - places[i].lat) * 0.25, midLon([places[i], c, c]), 2.05, leg, { tilt: 12, ease: 'inOutSine' })), S(mid.lat, mid.lon, 2.35, 3, { tilt: 10, ease: 'inOutCubic' })], lead: 0.7, tail: 1, min: leg * legs.length + 3.4, lines: [L('cine.act.route')],
      cues: [cue(0, 'insert', { kind: 'route', size: 'full', data: { stops, project, leg, font } }), ...legs.map((_, i) => cue(0.8 + (i + 1) * leg, 'sfx', { name: 'tick', gain: 0.5 })), cue(0.8 + legs.length * leg, 'lower', { tone: 'amber', kicker: t('cine.act.route'), text: `${t('cine.act.places', { n: fmtNum(f.countries) })}${f.cases ? `  ·  ${t('cine.act.cases', { n: fmtNum(f.cases) })}` : ''}` })] }); }
  // 3 · what the player did: intertitles on the bar, a different hot spot behind each
  const said = f.decisions.slice(-8).map((d) => ({ d, x: decisionText(d, app) })).filter((o) => o.x).slice(-3);
  said.forEach(({ d, x }, i) => { const p = top[i % top.length]; beats.push({ sync: i ? false : undefined, black: 0.62, flights: [], sun: { lon: p.lon, phase: 'night' }, shots: whip([top[(i + top.length - 1) % top.length], p], { hold: i ? 0.25 : 0.4, pan: 0.5 }).concat(S(p.lat, p.lon, 1.31, 3, { tilt: 50, heading: 10 })), min: 2.7, cues: [cue(0, 'sfx', { name: i ? 'whoosh' : 'stamp', gain: 0.35 }), cue(0.5, 'inter', { text: x.choice || x.title, sub: `${t('cine.ms.day', { day: fmtNum(d.day) })}${x.choice ? `  ·  ${x.title}` : ''}`, tone: 'cyan' })] }); });
  // 4 · one line
  const last = ctx.line ? { text: tl(ctx.line) } : L(n >= 2 && n <= 4 ? `cine.act.end.${n}` : said.length ? 'cine.act.end.x' : 'cine.act.didnt'); const p = top[0];
  beats.push({ black: 0.3, music: ['none', 0], ambience: ['wind-coast', 0.25], flights: [], sun: { lon: p.lon, phase: n === 4 ? 'dawn' : 'dusk' }, shots: held(p, 9, { at: 1.4, tilt: 58 }), lead: 0.9, tail: 1.8, min: 4.6, lines: [last], cues: [cue(-1.2, 'black', { value: true, seconds: 1 })] });
  return { id: `act:${key}`, beats };
}
function midLon(list) { let x = 0; let y = 0; for (const c of list) { x += Math.cos((c.lon * Math.PI) / 180); y += Math.sin((c.lon * Math.PI) / 180); } return wrapLon((Math.atan2(y, x) * 180) / Math.PI); }
