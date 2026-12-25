// The run as a trailer (30–45 s), cut to the outbreak theme in five. Four held shots, one drop, a montage that gets shorter, a hole, a title.
// ctx: { reel } (see ../reel.js) or { summary }.
import { L, cue, countryOf, nameOf, spokenNum } from '../lib.js';
import { held, whip, topdown, route, crane } from '../moves.js';
import { bars } from '../score.js';
import { reelOf, cleanReel } from '../reel.js';
import { decisionText } from './acts.js';
import { TONE } from './endings.js';
import { t, tl, fmtNum, hasKey } from '../../i18n/index.js';

export function recap(ctx, app) {
  const r = cleanReel(ctx.reel) ?? (ctx.summary ? reelOf(ctx.summary, { app }) : null); if (!r) return { id: 'recap', beats: [{ black: true, min: 4, cues: [cue(0.4, 'inter', { text: t('cine.recap.none') })] }] };
  const by = (id) => countryOf(app, id); const at = r.route.map(by).filter(Boolean); const a = at[0] ?? by('TWN') ?? { lat: 23.7, lon: 121, name: { zh: '台灣', en: 'Taiwan', ja: '台湾' } }; const b = at[1] ?? a; const hot = r.worst.map(by).filter(Boolean); const hits = [...new Set([...hot, ...at])]; if (!hits.length) hits.push(a);
  const bar = bars('outbreak'); const title = r.title && hasKey(r.title) ? t(r.title) : hasKey(`sim.ending.${r.end}.title`) ? t(`sim.ending.${r.end}.title`) : hasKey(`cine.end.${r.end}.title`) ? t(`cine.end.${r.end}.title`) : ctx.title ? tl(ctx.title) : t(`sim.tone.${r.tone}`); const tone = TONE[r.tone]; const grave = r.tone === 'grim' || r.tone === 'catastrophic' || r.dead >= 1e5; const day = (d) => t('cine.recap.first', { day: fmtNum(d) });
  const beats = []; const slow = (p, text, x = {}) => beats.push({ sync: beats.length ? undefined : false, layer: 'none', shots: held(p, bar * 1.2, { at: 1.27 + (beats.length % 3) * 0.06, tilt: 60, heading: beats.length * 40 }), min: bar, sun: { lon: p.lon, phase: 'dusk' }, ...x, cues: [cue(0.25, 'inter', { text, sub: x.sub }), ...(x.cues ?? [])] });
  // I · quiet
  beats.push({ sync: false, black: true, aspect: 'scope', layer: 'none', flights: [], channels: {}, music: ['none', 0], ambience: ['space', 0.4], fx: { grid: 0 }, grade: ['cold', 0.8, 0], handheld: 0.3, sun: { lon: a.lon, phase: 'dawn' }, shots: crane(a, 5, { from: 1.2, to: 1.34 }), min: 3.4, cues: [cue(0.2, 'black', { value: 0.25, seconds: 1.4 }), cue(0.7, 'inter', { text: t('cine.recap.day0') })] });
  slow(a, tl(nameOf(a)), { sub: r.first != null ? day(r.first) : null, black: 0.3, music: ['tension', 0.45, 'outbreak'], ambience: ['none', 0], cues: [cue(0, 'sfx', { name: 'phone.ring', gain: 0.5 }), cue(1.2, 'pulse', { lat: a.lat, lon: a.lon, kind: 'spillover', scale: 0.3 })] });
  if (b !== a) beats.push({ black: 0.2, sun: { lon: b.lon, phase: 'night' }, flights: [{ id: 'rc', from: [a.lat, a.lon], to: [b.lat, b.lon], load: 1, infected: 1 }], shots: route(a, b, bar * 1.3), min: bar * 1.15, cues: [cue(0.3, 'inter', { text: t('cine.recap.route', { a: tl(nameOf(a)), b: tl(nameOf(b)) }) })] });
  if (r.pheic != null) beats.push({ sync: false, black: 0.4, flights: [], grade: ['crisis', 0.9, 0.2], shots: topdown(hits[0], bar, { from: 1.9, to: 1.6 }), min: bar * 0.85, cues: [cue(0, 'sfx', { name: 'braam', gain: 0.6 }), cue(0, 'flash', { color: '#ff4d5e', strength: 0.22 }), cue(0.05, 'inter', { text: t('cine.recap.pheic'), sub: day(r.pheic), size: 'lg', tone: 'red' })] });
  beats.push({ black: 0.7, flights: [], min: bar * 0.8, cues: [cue(0.1, 'inter', { text: t('cine.recap.you') })] });
  // II · the montage: each cut a little shorter than the last
  const dec = r.dec.map((d) => ({ d, x: decisionText({ day: d.d, titleKey: d.k, labelKey: d.l, country: d.c }, app) })).filter((o) => o.x).slice(0, 5); let len = 2.4;
  dec.forEach(({ d, x }, i) => { const p = hits[i % hits.length]; const q = hits[(i + 1) % hits.length]; beats.push({ sync: i ? false : undefined, black: 0.28, handheld: 1, grade: [['tension', 'crisis', 'cold'][i % 3], 0.8, 0.1], music: i ? undefined : ['crisis', 0.7, 'outbreak'], sun: { lon: q.lon, phase: i % 2 ? 'night' : 'dusk' }, shots: hits.length > 1 ? whip([p, q], { hold: 0.3, pan: 0.34, heading: 20 + i * 8 }).slice(0, 3) : topdown(p, len, { from: 1.6, to: 1.3 }), min: len, cues: [cue(0, 'sfx', { name: i % 2 ? 'whoosh' : 'impact', gain: 0.45 }), cue(0.12, 'inter', { text: x.choice || x.title, sub: x.choice ? x.title : day(d.d), size: 'lg' })] }); len = Math.max(1.3, len * 0.86); });
  if (r.curve.length > 6) beats.push({ sync: false, black: 0.35, handheld: 0.6, grade: ['crisis', 0.8, 0.2], shots: held(hits[0], 6, { at: 1.6, tilt: 44 }), min: 5, cues: [cue(0, 'insert', { kind: 'limb', size: 'full', data: { data: r.curve, seconds: 4.2 } }), cue(1.7, 'sfx', { name: 'riser', gain: 0.7 }), r.peak != null && cue(0.4, 'inter', { text: t('cine.recap.peak', { day: fmtNum(r.peak) }) })] });
  // III · a hole, the numbers, the title
  beats.push({ sync: false, black: true, music: ['none', 0], ambience: ['none', 0], min: 1.5 });
  beats.push({ sync: false, black: 0.86, handheld: 0, grade: [tone.grade[0], tone.grade[1], 0], shots: held(a, 8, { at: 1.3 }), sun: { lon: a.lon, phase: tone.sun }, min: 3, cues: [cue(0, 'sfx', { name: 'sub.drop', gain: 0.6 }), cue(0.1, 'inter', { text: r.dead > 0 ? t('cine.recap.dead', { n: spokenNum(r.dead) }) : t('cine.recap.dead0'), sub: t('cine.recap.days', { n: fmtNum(r.days) }) })] });
  if (r.saved > 1000 && r.saved > r.dead * 0.1) beats.push({ sync: false, black: 0.8, min: 2.8, cues: [cue(0.1, 'inter', { text: t('cine.recap.saved', { n: spokenNum(r.saved) }), tone: 'green' })] });
  beats.push({ sync: false, black: grave ? 0.7 : 0.35, score: grave ? ['loss', 'solo', 0.35, 'elegy'] : ['main', r.tone === 'triumphant' ? 'triumphant' : 'chamber', 0.7, 'hope'], aspect: r.tone === 'triumphant' ? 'open' : undefined, shots: [...crane(a, 9, { from: 1.24, to: 1.6 })], min: 6.4, cues: [cue(0.2, 'title', { style: grave ? 'elegy' : 'epic', tone: tone.tint, text: title, sub: t(grave ? 'cine.recap.end.grave' : 'cine.recap.end.light') }), cue(-1.5, 'black', { value: true, seconds: 1.3 })] });
  return { id: 'recap', beats };
}
