// Short in-game scenes (8–16 s). ctx: { country, ci, day, from, to, n, agent, tech, titleKey, text, params … }, all optional.
import { L, push, cue, countryOf, nameOf, coords } from '../lib.js';
import { bars } from '../score.js';
import { t, tl, fmtNum, fmtDate } from '../../i18n/index.js';

const place = (app, ctx) => countryOf(app, ctx.ci ?? ctx.country?.id ?? (typeof ctx.country === 'string' ? ctx.country : null))
  ?? app.world?.countries?.find((c) => c.name?.en === ctx.country?.en) ?? null;
const iso = (app, ctx) => ctx.startISO ?? app.game?.state?.config?.startISO ?? '2027-01-01';
const dayRow = (app, ctx) => (ctx.day == null ? null : `${t('cine.ms.day', { day: fmtNum(ctx.day) })}  ·  ${fmtDate(ctx.day, iso(app, ctx))}`);
const locate = (c) => (c ? [c.lat, c.lon] : [12, 40]);
/** Distance that fills the frame with a country: 1.2 for a small one, about 1.65 for a continent-sized one. */
const near = (c, k = 1) => 1.2 + Math.min(0.45, Math.sqrt((c?.pop ?? 3e7) / Math.max(20, c?.density ?? 80)) / 5200) * k;

// Each scene is one idea, one effect and one change in the music. `sync: false` marks the cuts that must not wait for a bar.
function firstCase(ctx, app) { // focus: from the horizon down to one place. The orchestra has been waiting for this.
  const c = place(app, ctx); const [lat, lon] = locate(c); const name = c ? nameOf(c) : ctx.country ?? '';
  return [{ sync: false, sun: { lon, phase: 'dusk' }, handheld: 0.7, shots: [push(lat, lon, near(c) + 0.32, near(c), 12, { fromLat: lat - 5, fromLon: lon - 9, tilt: 54, fromTilt: 44, heading: 14, fromHeading: -4, dof: 0.6, fromFocus: 0.76, focus: 0.5, ease: 'inOutCubic' })], grade: ['crisis', 0.6], music: ['tension', 0.6, 'outbreak'], lead: 2.2, gap: 1, tail: 1.8,
    lines: [L('cine.ms.first.1'), L('cine.ms.first.2', { country: name })],
    cues: [cue(0, 'sfx', { name: 'alert.critical', gain: 0.8 }), cue(0.6, 'dateline', { rows: [tl(name), dayRow(app, ctx), c && coords(lat, lon)] }), cue(1.6, 'pulse', { lat, lon, kind: 'spillover', scale: 0.45 }), cue(1.6, 'shake', { amount: 0.3 }), cue(-3.6, 'lower', { tone: 'red', text: t('cine.ms.first.title') })] }];
}
function identified(ctx, app) { // the investigator's waltz; the one stinger that sounds like an answer
  const c = place(app, ctx); const [lat, lon] = locate(c); const agent = typeof ctx.agent === 'string' && ctx.agent.startsWith('@') ? t(ctx.agent.slice(1)) : tl(ctx.agent) || (ctx.agentKey ? t(ctx.agentKey) : '');
  return [{ black: 0.5, shots: [push(lat, lon, near(c) + 0.12, near(c) + 0.02, 12, { tilt: 50, heading: -12, fromHeading: -26, dof: 1, fromFocus: 0.2, focus: 0.5 })], grade: ['cold', 0.8], music: ['investigation', 0.4, 'investigator'], ambience: ['ops-room', 0.3], lead: 2, tail: 1.6, gap: 0.9, lines: [L('cine.ms.identified.1'), L('cine.ms.identified.2')],
    cues: [cue(0.1, 'sfx', { name: 'centrifuge', gain: 0.5 }), cue(0.2, 'insert', { kind: 'mutate', size: 'band', data: {} }), cue(1.2, 'stinger', { kind: 'discovery' }), cue(1.2, 'title', { style: 'plain', kicker: [t('cine.ms.identified.title'), ctx.day != null && t('cine.ms.day', { day: fmtNum(ctx.day) })].filter(Boolean).join('  ·  '), text: agent || t('cine.ms.identified.title'), tone: 'cyan' })] }];
}
function spread(ctx, app) { // we fly the route behind the passenger, low, and arrive when they do
  const to = countryOf(app, ctx.to?.id ?? ctx.to ?? ctx.ci); const from = countryOf(app, ctx.from?.id ?? ctx.from); const b = locate(to); const a = from ? locate(from) : [b[0] - 12, b[1] - 40];
  const name = to ? nameOf(to) : ctx.country ?? ''; let dl = b[1] - a[1]; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; const mid = [(a[0] + b[0]) / 2, a[1] + dl / 2]; const reach = Math.hypot(b[0] - a[0], dl); const span = Math.min(2.1, 1.4 + reach / 130);
  const head = Math.max(-70, Math.min(70, (Math.atan2(dl, b[0] - a[0]) * 180) / Math.PI));
  return [
    { sync: false, sun: { lon: a[1], phase: 'night' }, shots: [push(a[0], a[1], 1.42, 1.3, 1.6, { tilt: 56, heading: head, dof: 0.4 }), { lat: mid[0], lon: mid[1], distance: span, tilt: 38, heading: head * 0.6, seconds: 5.2 }, { lat: b[0], lon: b[1], distance: near(to) + 0.08, tilt: 52, heading: head * 0.3, dof: 0.5, seconds: 5.4 }], grade: ['cold', 0.6], music: ['tension', 0.55, 'outbreak'], lead: 1.6, gap: 1.5, tail: 1.8,
      flights: from ? [{ id: 'cine-exp', from: a, to: b, load: 1, infected: 1 }] : undefined,
      lines: [L('cine.ms.spread.1'), L('cine.ms.spread.2', { to: name })],
      cues: [from && cue(0.4, 'dateline', { rows: [`${tl(nameOf(from))}  →  ${tl(name)}`, dayRow(app, ctx)] }), cue(6.8, 'stinger', { kind: 'badnews' }), cue(6.8, 'pulse', { lat: b[0], lon: b[1], kind: 'alert', scale: 1 }), cue(7, 'lower', { tone: 'amber', kicker: t('cine.ms.spread.title'), text: tl(name) })] }];
}
function pheic(ctx, app) { // the loudest word: a drop, a hole in the music, then the main theme broken in two
  const hq = app.world?.countries?.[app.game?.state?.hqCi]; const lon = hq?.lon ?? 6;
  return [
    { sync: false, black: 0.45, sun: { lon, phase: 'dusk' }, shots: [push(22, lon, 1.52, 1.78, 15, { tilt: 46, heading: -8, orbit: 0.9, fov: 40, ease: 'outSine' })], handheld: 0.6, grade: ['crisis', 0.85, 0.3], music: ['crisis', 0.6, 'main'], ambience: ['press-room', 0.35], lead: 3.2, gap: 1, tail: 2, lines: [L('cine.ms.pheic.1'), L('cine.ms.pheic.2')],
      cues: [cue(0.05, 'sfx', { name: 'pheic' }), cue(0.1, 'shake', { amount: 0.5 }), cue(0.3, 'flash', { color: '#ff4d5e', strength: 0.26 }), cue(0.3, 'title', { tone: 'red', style: 'plain', kicker: t('cine.ms.pheic.kicker'), text: t('cine.ms.pheic.title'), sub: [ctx.day != null && t('cine.ms.day', { day: fmtNum(ctx.day) }), (ctx.n ?? ctx.countries) != null && t('cine.ms.pheic.sub', { n: fmtNum(ctx.n ?? ctx.countries) })].filter(Boolean).join('  ·  ') }), cue(-1.8, 'sfx', { name: 'camera', gain: 0.5 })] }];
}
function variant(ctx, app) {
  const c = place(app, ctx); const [lat, lon] = locate(c); const name = c ? nameOf(c) : ctx.country;
  return [{ sync: false, black: 0.3, sun: { lon, phase: 'night' }, handheld: 0.8, shots: [push(lat, lon, near(c) + 0.3, near(c), 13, { tilt: 54, fromTilt: 44, heading: 24, fromHeading: -6, roll: 2, dof: 0.7, fromFocus: 0.7, focus: 0.46 })], grade: ['mystery', 0.8], music: ['crisis', 0.5, 'outbreak'], lead: 2, gap: 0.9, tail: 1.6, lines: [L('cine.ms.variant.1'), L('cine.ms.variant.2')],
    cues: [cue(0, 'sfx', { name: 'variant' }), cue(0.2, 'insert', { kind: 'mutate', size: 'band' }), cue(1, 'title', { tone: 'magenta', style: 'plain', kicker: dayRow(app, ctx), text: t('cine.ms.variant.title') + (ctx.n != null ? ` ${ctx.n}` : ''), sub: name ? t('cine.ms.variant.sub', { country: name }) : null }), cue(1.2, 'pulse', { lat, lon, kind: 'alert', scale: 1.1 })] }];
}
function vaccine(ctx, app) { // the responders' theme in full, and the first daylight in months
  const tech = typeof ctx.tech === 'string' && ctx.tech.startsWith('@') ? t(ctx.tech.slice(1)) : '';
  return [{ sync: false, sun: { lon: 26, phase: 'dawn' }, black: 0.2, shots: [push(24, 26, 1.36, 1.72, 16, { fromLat: 12, fromLon: 8, tilt: 36, fromTilt: 58, heading: 40, fromHeading: 66, orbit: 0.5, fov: 40, ease: 'outSine' })], grade: ['hope', 0.9], score: ['responders', 'full', 0.75, 'hope'], ambience: ['none', 0], lead: 2.6, gap: 1, tail: 2, min: bars('responders', 4), lines: [L('cine.ms.vaccine.1'), L('cine.ms.vaccine.2')],
    cues: [cue(0.4, 'title', { tone: 'green', style: 'plain', kicker: dayRow(app, ctx), text: t('cine.ms.vaccine.title'), sub: tech }), cue(0.3, 'sfx', { name: 'glass', gain: 0.5 })] }];
}
function million(ctx, app) { // no score, no effect, no camera move worth the name. The lights are the only thing that changes.
  const c = place(app, ctx); const lon = c?.lon ?? 30;
  return [
    { sync: false, sun: { lon, phase: 'night' }, handheld: 0, shots: [push(c?.lat ?? 18, lon, 1.62, 1.55, 26, { tilt: 34, ease: 'linear' })], black: 0.3, grade: ['elegy', 1], music: ['none', 0], ambience: ['empty-room', 0.25], channels: { lights: 0.55 }, lead: 3.6, gap: 2.2, tail: 1.6, lines: [L('cine.ms.million.1'), L('cine.ms.million.2')],
      cues: [cue(0.4, 'insert', { kind: 'lights', size: 'full', data: { dark: 0.55, delay: 3, seconds: 12 } }), cue(1.4, 'counter', { value: ctx.n ?? 1e6, from: ctx.n ?? 1e6, format: (v) => fmtNum(v), seconds: 0.1, sub: t('cine.ms.million.sub') })] },
    { sync: false, keep: true, lead: 1.4, tail: 2, min: 5, lines: [L('cine.ms.million.3')], cues: [cue(0, 'clear', { slot: 'counter-center' }), cue(-1.4, 'black', { value: true, seconds: 1.2 })] }];
}
function collapse(ctx, app) { // the district from across the water: ward by ward the mains go. Then inside, a corridor, and nobody says anything for a while.
  const c = place(app, ctx); const [lat, lon] = locate(c); const FAIL = 6;
  return [
    { sync: false, black: 0.96, sun: { lon, phase: 'night' }, handheld: 0, shots: [push(lat, lon, near(c) + 0.1, near(c), 30, { tilt: 60, heading: -8 })], grade: ['crisis', 0.45], music: ['none', 0], ambience: ['hospital-night', 0.7], lead: 1.4, tail: 1.6, min: 15, lines: [L('cine.ms.collapse.1', { country: c ? nameOf(c) : ctx.country })],
      cues: [cue(0, 'insert', { kind: 'district', size: 'full', data: { fail: FAIL, seed: (Math.abs(lon * 7) | 0) % 9 } }), cue(0.5, 'dateline', { rows: [tl(c ? nameOf(c) : ctx.country), dayRow(app, ctx)] }), cue(FAIL, 'sfx', { name: 'static', gain: 0.35 }), cue(FAIL + 0.8, 'sfx', { name: 'static', gain: 0.3 }), cue(FAIL + 2.2, 'ambience', { value: ['none', 0] }), cue(FAIL + 2.3, 'sfx', { name: 'sub.drop', gain: 0.7 }), cue(FAIL + 6.4, 'ambience', { value: ['server-room', 0.4] })] },
    { sync: false, black: 0.96, music: ['none', 0], ambience: ['empty-room', 0.25], lead: 3.6, tail: 2.6, min: 11, lines: [L('cine.ms.collapse.2')],
      cues: [cue(0, 'insert', { kind: 'corridor', size: 'full', data: { amber: 1.4 } }), ...[1.4, 2.8, 4.3, 5.7].map((s) => cue(s, 'sfx', { name: 'tick', gain: 0.35 })), cue(-3.4, 'lower', { tone: 'red', text: t('cine.ms.collapse.title') }), cue(-1, 'black', { value: true, seconds: 0.9 })] }];
}
function contained(ctx, app) { // small, on purpose. A bell, because the line says someone should.
  const c = place(app, ctx); const [lat, lon] = locate(c);
  return [{ sun: { lon, phase: 'dawn' }, shots: [push(lat, lon, near(c), near(c) + 0.3, 13, { fromLat: lat - 2, tilt: 40, fromTilt: 60, heading: 4, fromHeading: 26, dof: 0.4, ease: 'outSine' })], grade: ['hope', 0.8], music: ['hope', 0.35, 'responders'], ambience: ['street', 0.35], lead: 1.8, gap: 1.1, tail: 2.6, lines: [L('cine.ms.contained.1', { country: c ? nameOf(c) : ctx.country }), L('cine.ms.contained.2')],
    cues: [cue(0.8, 'pulse', { lat, lon, kind: 'success', scale: 1.1 }), cue(1, 'lower', { tone: 'green', kicker: t('cine.ms.contained.title'), text: tl(c ? nameOf(c) : ctx.country), sub: dayRow(app, ctx) }), cue(-2.2, 'sfx', { name: 'bell', gain: 0.5 })] }];
}
function anniversary(ctx, app) { // a year in one orbit: low, sideways, with the responders' tune in mourning
  const n = Math.max(1, Math.round((ctx.day ?? 365) / 365));
  return [{ sun: { lon: 60, phase: 'dusk' }, black: 0.35, shots: [push(14, 96, 1.42, 1.55, 17, { tilt: 52, heading: 82, orbit: 5, fov: 40, ease: 'linear' })], grade: ['elegy', 0.55], music: ['elegy', 0.25, 'responders'], ambience: ['wind-coast', 0.25], lead: 2.8, gap: 1.2, tail: 2, lines: [L('cine.ms.year.1'), L('cine.ms.year.2')],
    cues: [cue(0.6, 'title', { style: 'plain', kicker: fmtDate(ctx.day ?? 365, iso(app, ctx)), text: t('cine.ms.year.title', { n: n + 1 }), sub: t('cine.ms.year.sub', { days: fmtNum(ctx.day ?? 365) }) })] }];
}
function pheicEnd(ctx, app) {
  return [{ sun: { lon: 34, phase: 'dawn' }, shots: [push(26, 18, 1.45, 1.8, 11, { tilt: 30, fromTilt: 48, heading: 20, orbit: 1, ease: 'outSine' })], black: 0.25, grade: ['hope', 0.5], music: ['calm', 0.35, 'main'], ambience: ['press-room', 0.25], lead: 2.2, tail: 2.2, lines: [L('cine.ms.pheicend.1')], cues: [cue(0.4, 'title', { style: 'plain', tone: 'green', kicker: dayRow(app, ctx), text: t('cine.ms.pheicend.title') }), cue(0.4, 'stinger', { kind: 'resolve' })] }];
}
/** Any other milestone: a camera move and a title built from the event itself. */
function generic(ctx, app) {
  const c = place(app, ctx); const [lat, lon] = locate(c); const text = ctx.titleKey ? t(ctx.titleKey, ctx.params) : ctx.title ? tl(ctx.title) : ctx.key ? t(ctx.key, ctx.params) : t('cine.ms.generic.title');
  return [{ shots: [push(lat, lon, c ? near(c) + 0.25 : 1.6, c ? near(c) + 0.08 : 1.75, 8, { tilt: c ? 48 : 40, heading: 12, dof: 0.3, orbit: c ? 0 : 1.5 })], grade: [ctx.tone === 'bad' ? 'crisis' : ctx.tone === 'good' ? 'hope' : 'cold', 0.5], min: 5.5, black: 0.2, lines: ctx.line ? [{ text: tl(ctx.line) }] : undefined, lead: 1.2,
    cues: [cue(0.1, 'stinger', { kind: ctx.tone === 'bad' ? 'badnews' : ctx.tone === 'good' ? 'resolve' : 'question' }), cue(0.3, 'title', { style: 'plain', kicker: dayRow(app, ctx) ?? t('cine.ms.generic.title'), text })] }];
}

const TABLE = {
  'first-case': firstCase, detection: firstCase, identified, 'spread-intl': spread, pheic, variant, 'vaccine-approved': vaccine, 'million-deaths': million, 'health-collapse': collapse,
  contained, anniversary, 'pheic-ended': pheicEnd,
};
export const MILESTONE_IDS = Object.keys(TABLE);
export function milestone(id, ctx, app) { const key = id.replace(/^milestone:/, ''); const make = Object.hasOwn(TABLE, key) ? TABLE[key] : generic; return { id, beats: make(ctx ?? {}, app) }; }
