// Short in-game scenes (8–16 s). ctx: { country, ci, day, from, to, n, agent, tech, titleKey, text, params … }, all optional.
import { L, push, cue, countryOf, nameOf, coords } from '../lib.js';
import { t, tl, fmtNum, fmtDate } from '../../i18n/index.js';

const place = (app, ctx) => countryOf(app, ctx.ci ?? ctx.country?.id ?? (typeof ctx.country === 'string' ? ctx.country : null))
  ?? app.world?.countries?.find((c) => c.name?.en === ctx.country?.en) ?? null;
const iso = (app, ctx) => ctx.startISO ?? app.game?.state?.config?.startISO ?? '2027-01-01';
const dayRow = (app, ctx) => (ctx.day == null ? null : `${t('cine.ms.day', { day: fmtNum(ctx.day) })}  ·  ${fmtDate(ctx.day, iso(app, ctx))}`);
const locate = (c) => (c ? [c.lat, c.lon] : [12, 40]);
/** Frame big countries from further away. */
const near = (c, k = 1) => 1 + (0.45 + Math.min(0.75, Math.sqrt((c?.pop ?? 3e7) / Math.max(20, c?.density ?? 80)) / 3600)) * k;

function firstCase(ctx, app) {
  const c = place(app, ctx); const [lat, lon] = locate(c); const name = c ? nameOf(c) : ctx.country ?? '';
  return [{ shots: [push(lat, lon, 3, near(c), 11, { fromLat: lat + 6, fromLon: lon - 14, tilt: 44, fromTilt: 6, heading: 14, dof: 0.35, ease: 'inOutCubic' })], grade: ['crisis', 0.6], music: ['tension', 0.6], lead: 2, gap: 0.9, tail: 1.6,
    lines: [L('cine.ms.first.1'), L('cine.ms.first.2', { country: name })],
    cues: [cue(0, 'sfx', { name: 'alert.critical' }), cue(0.6, 'dateline', { rows: [tl(name), dayRow(app, ctx), c && coords(lat, lon)] }), cue(1.6, 'pulse', { lat, lon, kind: 'spillover', scale: 1.2 }), cue(1.6, 'shake', { amount: 0.35 }), cue(-3.4, 'lower', { tone: 'red', text: t('cine.ms.first.title') })] }];
}
function identified(ctx, app) {
  const c = place(app, ctx); const [lat, lon] = locate(c); const agent = typeof ctx.agent === 'string' && ctx.agent.startsWith('@') ? t(ctx.agent.slice(1)) : tl(ctx.agent) || (ctx.agentKey ? t(ctx.agentKey) : '');
  return [{ black: 0.45, shots: [push(lat, lon, near(c) + 0.5, near(c) + 0.15, 11, { tilt: 26, heading: -12, fromHeading: -30, dof: 0.8 })], grade: ['cold', 0.8], music: ['tension', 0.45], lead: 1.8, tail: 1.4, gap: 0.8, lines: [L('cine.ms.identified.1'), L('cine.ms.identified.2')],
    cues: [cue(0, 'sfx', { name: 'research.done' }), cue(0.2, 'insert', { kind: 'mutate', size: 'band', data: {} }), cue(1.2, 'title', { style: 'plain', kicker: [t('cine.ms.identified.title'), ctx.day != null && t('cine.ms.day', { day: fmtNum(ctx.day) })].filter(Boolean).join('  ·  '), text: agent || t('cine.ms.identified.title'), tone: 'cyan' })] }];
}
function spread(ctx, app) {
  const to = countryOf(app, ctx.to?.id ?? ctx.to ?? ctx.ci); const from = countryOf(app, ctx.from?.id ?? ctx.from); const b = locate(to); const a = from ? locate(from) : [b[0] - 12, b[1] - 40];
  const name = to ? nameOf(to) : ctx.country ?? ''; let dl = b[1] - a[1]; if (dl > 180) dl -= 360; if (dl < -180) dl += 360; const mid = [(a[0] + b[0]) / 2, a[1] + dl / 2]; const span = Math.min(3.4, 1.7 + Math.hypot(b[0] - a[0], dl) / 60);
  return [
    { shots: [push(a[0], a[1], 1.9, 1.5, 1.2, { tilt: 48, heading: Math.max(-60, Math.min(60, dl)) }), { lat: mid[0], lon: mid[1], distance: span, tilt: 14, seconds: 5.5 }, { lat: b[0], lon: b[1], distance: near(to) + 0.25, tilt: 40, seconds: 5 }], grade: ['cold', 0.6], music: ['tension', 0.6], lead: 1.2, gap: 1.4, tail: 1.8,
      flights: from ? [{ id: 'cine-exp', from: a, to: b, load: 1, infected: 1 }] : undefined,
      lines: [L('cine.ms.spread.1'), L('cine.ms.spread.2', { to: name })],
      cues: [cue(0.1, 'sfx', { name: 'whoosh' }), from && cue(0.4, 'dateline', { rows: [`${tl(nameOf(from))}  →  ${tl(name)}`, dayRow(app, ctx)] }), cue(6.4, 'sfx', { name: 'alert.major' }), cue(6.4, 'pulse', { lat: b[0], lon: b[1], kind: 'alert', scale: 1.6 }), cue(6.6, 'lower', { tone: 'amber', kicker: t('cine.ms.spread.title'), text: tl(name) })] }];
}
function pheic(ctx, app) {
  const hq = app.world?.countries?.[app.game?.state?.hqCi]; const lon = hq?.lon ?? 6;
  return [
    { black: 0.5, shots: [push(20, lon, 3.1, 3.7, 14, { orbit: 1.5 })], grade: ['crisis', 0.85], music: ['crisis', 0.6], lead: 2.8, gap: 0.9, tail: 1.8, lines: [L('cine.ms.pheic.1'), L('cine.ms.pheic.2')],
      cues: [cue(0.1, 'sfx', { name: 'pheic' }), cue(0.1, 'shake', { amount: 0.6 }), cue(0.3, 'flash', { color: '#ff4d5e', strength: 0.3 }), cue(0.3, 'title', { tone: 'red', style: 'plain', kicker: t('cine.ms.pheic.kicker'), text: t('cine.ms.pheic.title'), sub: [ctx.day != null && t('cine.ms.day', { day: fmtNum(ctx.day) }), (ctx.n ?? ctx.countries) != null && t('cine.ms.pheic.sub', { n: fmtNum(ctx.n ?? ctx.countries) })].filter(Boolean).join('  ·  ') })] }];
}
function variant(ctx, app) {
  const c = place(app, ctx); const [lat, lon] = locate(c); const name = c ? nameOf(c) : ctx.country;
  return [{ black: 0.3, shots: [push(lat, lon, 2.6, near(c) + 0.1, 12, { tilt: 36, fromTilt: 8, heading: 20, fromHeading: -10, dof: 0.6 })], grade: ['elegy', 0.5], music: ['crisis', 0.5], lead: 1.8, gap: 0.8, tail: 1.5, lines: [L('cine.ms.variant.1'), L('cine.ms.variant.2')],
    cues: [cue(0, 'sfx', { name: 'variant' }), cue(0.2, 'insert', { kind: 'mutate', size: 'band' }), cue(1, 'title', { tone: 'magenta', style: 'plain', kicker: dayRow(app, ctx), text: t('cine.ms.variant.title') + (ctx.n != null ? ` ${ctx.n}` : ''), sub: name ? t('cine.ms.variant.sub', { country: name }) : null }), cue(1.2, 'pulse', { lat, lon, kind: 'alert', scale: 2 })] }];
}
function vaccine(ctx, app) {
  const tech = typeof ctx.tech === 'string' && ctx.tech.startsWith('@') ? t(ctx.tech.slice(1)) : '';
  return [{ sun: { lon: 20, phase: 'dawn' }, black: 0.25, shots: [push(30, 40, 2.4, 3.3, 14, { fromLon: 10, tilt: 0, fromTilt: 32, orbit: 1.6 })], grade: ['hope', 0.9], music: ['hope', 0.7], lead: 2.2, gap: 0.8, tail: 1.8, lines: [L('cine.ms.vaccine.1'), L('cine.ms.vaccine.2')],
    cues: [cue(0.1, 'sfx', { name: 'milestone' }), cue(0.4, 'title', { tone: 'green', style: 'plain', kicker: dayRow(app, ctx), text: t('cine.ms.vaccine.title'), sub: tech }), cue(1.6, 'pulse', { lat: 46.2, lon: 6.1, kind: 'success', scale: 2.4 })] }];
}
function million(ctx, app) {
  const c = place(app, ctx); const lon = c?.lon ?? 30;
  return [
    { sun: { lon, phase: 'night' }, shots: [push(c?.lat ?? 18, lon, 2.9, 2.6, 24, { ease: 'linear' })], black: 0.35, grade: ['elegy', 1], music: ['none', 0], ambience: ['none', 0], lead: 3.2, gap: 2, tail: 1.6, lines: [L('cine.ms.million.1'), L('cine.ms.million.2')],
      cues: [cue(0.4, 'insert', { kind: 'lights', size: 'full', data: { dark: 0.55, delay: 3, seconds: 12 } }), cue(1.4, 'counter', { value: ctx.n ?? 1e6, from: ctx.n ?? 1e6, format: (v) => fmtNum(v), seconds: 0.1, sub: t('cine.ms.million.sub') })] },
    { keep: true, lead: 1, tail: 1.6, min: 4.5, lines: [L('cine.ms.million.3')], cues: [cue(0, 'clear', { slot: 'counter-center' }), cue(-1.4, 'black', { value: true, seconds: 1.2 })] }];
}
function collapse(ctx, app) {
  const c = place(app, ctx); const [lat, lon] = locate(c);
  return [{ sun: { lon, phase: 'night' }, black: 0.5, shots: [push(lat, lon, near(c) + 0.5, near(c) + 0.1, 13, { tilt: 50, heading: -8, fromHeading: 8, dof: 0.7 })], grade: ['crisis', 0.8], music: ['crisis', 0.7], lead: 1.8, gap: 1, tail: 1.8,
    lines: [L('cine.ms.collapse.1', { country: c ? nameOf(c) : ctx.country }), L('cine.ms.collapse.2')],
    cues: [cue(0, 'sfx', { name: 'alert.critical' }), cue(0.5, 'dateline', { rows: [tl(c ? nameOf(c) : ctx.country), dayRow(app, ctx)] }), cue(0.8, 'insert', { kind: 'beds', size: 'wide' }), cue(3, 'sfx', { name: 'heartbeat' }), cue(5.2, 'sfx', { name: 'heartbeat' }), cue(-3, 'lower', { tone: 'red', text: t('cine.ms.collapse.title') })] }];
}
function contained(ctx, app) {
  const c = place(app, ctx); const [lat, lon] = locate(c);
  return [{ sun: { lon, phase: 'dawn' }, shots: [push(lat, lon, near(c), near(c) + 0.7, 11, { tilt: 12, fromTilt: 50, heading: 0, fromHeading: 26 })], grade: ['hope', 0.8], music: ['hope', 0.5], lead: 1.6, gap: 1, tail: 1.6, lines: [L('cine.ms.contained.1', { country: c ? nameOf(c) : ctx.country }), L('cine.ms.contained.2')],
    cues: [cue(0.3, 'sfx', { name: 'milestone', gain: 0.7 }), cue(0.8, 'pulse', { lat, lon, kind: 'success', scale: 1.8 }), cue(1, 'lower', { tone: 'green', kicker: t('cine.ms.contained.title'), text: tl(c ? nameOf(c) : ctx.country), sub: dayRow(app, ctx) })] }];
}
function anniversary(ctx, app) {
  const n = Math.max(1, Math.round((ctx.day ?? 365) / 365));
  return [{ sun: { lon: -40, phase: 'dusk' }, black: 0.4, shots: [push(10, 90, 3.3, 3.6, 16, { orbit: 9, ease: 'linear' })], grade: ['elegy', 0.55], music: ['calm', 0.3], lead: 2.4, gap: 1, tail: 1.8, lines: [L('cine.ms.year.1'), L('cine.ms.year.2')],
    cues: [cue(0.6, 'title', { style: 'plain', kicker: fmtDate(ctx.day ?? 365, iso(app, ctx)), text: t('cine.ms.year.title', { n: n + 1 }), sub: t('cine.ms.year.sub', { days: fmtNum(ctx.day ?? 365) }) })] }];
}
function pheicEnd(ctx, app) {
  return [{ sun: { lon: 30, phase: 'dawn' }, shots: [push(24, 20, 2.8, 3.6, 10, { orbit: 2 })], black: 0.3, grade: ['hope', 0.5], music: ['calm', 0.4], lead: 2, tail: 1.8, lines: [L('cine.ms.pheicend.1')], cues: [cue(0.4, 'title', { style: 'plain', tone: 'green', kicker: dayRow(app, ctx), text: t('cine.ms.pheicend.title') })] }];
}
/** Any other milestone: a camera move and a title built from the event itself. */
function generic(ctx, app) {
  const c = place(app, ctx); const [lat, lon] = locate(c); const text = ctx.titleKey ? t(ctx.titleKey, ctx.params) : ctx.title ? tl(ctx.title) : ctx.key ? t(ctx.key, ctx.params) : t('cine.ms.generic.title');
  return [{ shots: [push(lat, lon, c ? 2.4 : 3.1, c ? near(c) + 0.4 : 3.4, 7, { tilt: c ? 24 : 0, orbit: c ? 0 : 3 })], grade: [ctx.tone === 'bad' ? 'crisis' : ctx.tone === 'good' ? 'hope' : 'cold', 0.5], min: 5.5, black: 0.2, lines: ctx.line ? [{ text: tl(ctx.line) }] : undefined, lead: 1.2,
    cues: [cue(0.1, 'sfx', { name: 'milestone' }), cue(0.3, 'title', { style: 'plain', kicker: dayRow(app, ctx) ?? t('cine.ms.generic.title'), text })] }];
}

const TABLE = {
  'first-case': firstCase, detection: firstCase, identified, 'spread-intl': spread, pheic, variant, 'vaccine-approved': vaccine, 'million-deaths': million, 'health-collapse': collapse,
  contained, anniversary, 'pheic-ended': pheicEnd,
};
export const MILESTONE_IDS = Object.keys(TABLE);
export function milestone(id, ctx, app) { const key = id.replace(/^milestone:/, ''); const make = Object.hasOwn(TABLE, key) ? TABLE[key] : generic; return { id, beats: make(ctx ?? {}, app) }; }
