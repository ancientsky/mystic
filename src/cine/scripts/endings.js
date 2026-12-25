// Endings. Every ending has its own cold open, imagery, grade, music and pace; the record montage and all numbers come
// from the run's Summary; the epilogue prose is the sim's own (or the campaign's), narrated over the closing shots.
import { L, push, cue, countryOf, nameOf, spokenNum, namesSpan, isNum, clamp } from '../lib.js';
import { splitProse } from '../timeline.js';
import { t, tl, fmtNum, hasKey } from '../../i18n/index.js';

const TONE = {
  triumphant: { grade: ['hope', 0.85], music: ['victory', 0.55], tint: 'green', sun: 'dawn' },
  bittersweet: { grade: ['hope', 0.45], music: ['hope', 0.45], tint: 'cyan', sun: 'dawn' },
  pyrrhic: { grade: ['cold', 0.85], music: ['calm', 0.25], tint: 'amber', sun: 'dusk' },
  grim: { grade: ['elegy', 0.7], music: ['defeat', 0.35], tint: 'amber', sun: 'dusk' },
  catastrophic: { grade: ['elegy', 1], music: ['defeat', 0.55], tint: 'red', sun: 'night' },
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
  const a = h?.[key]; if (!Array.isArray(a) || a.length < 2) return null;
  if (a.length <= n) return a.slice();
  const out = []; for (let i = 0; i < n; i++) { const from = Math.floor((i * a.length) / n); const to = Math.max(from + 1, Math.floor(((i + 1) * a.length) / n)); let s = 0; for (let k = from; k < to; k++) s += a[k]; out.push(s / (to - from)); }
  return out;
}

const curveInsert = (s, tint) => {
  const actual = series(s?.history, 'dth'); const shadow = series(s?.history, 'sDth'); if (!actual || !shadow || !(Math.max(...actual, ...shadow) > 0)) return null;
  return { kind: 'curve', size: 'wide', data: { actual, shadow, color: tint }, caption: t('cine.rec.curve'), legend: [{ color: tint, label: t('cine.rec.actual') }, { color: 'ink3', dash: true, label: t('cine.rec.shadow') }] };
};
const hold = (kind, extra) => () => ({ kind, size: 'wide', ...extra });
/** ids whose map shows something other than deaths, plus signature imagery. */
const LOOKS = {
  forgotten: { at: 'origin', open: { from: 1.34, to: 1.6, tilt: 60, heading: 40 }, layer: 'none', motif: null, music: ['calm', 0.2], sun: 'dawn', lead: 3, quote: true },
  eradicated: { at: 'hardest', open: { from: 1.7, to: 1.5, tilt: 46, heading: -30 }, layer: 'none', motif: hold('chain'), music: ['hope', 0.35], sun: 'dawn' },
  hard_won: { at: 'hardest', open: { from: 1.45, to: 1.55, tilt: 54, heading: 12 }, layer: 'deaths', motif: null, music: ['calm', 0.3], grade: ['neutral', 0], sun: 'dawn' },
  pyrrhic: { at: 'hardest', open: { from: 1.5, to: 1.36, tilt: 58, heading: -40 }, layer: 'deaths', motif: (s) => { const a = series(s?.history, 'inf'); const b = series(s?.history, 'eco'); return a && b ? { kind: 'ledger', size: 'wide', data: { a, b }, legend: [{ color: 'ink3', label: t('cine.rec.cases') }, { color: 'amber', label: t('cine.rec.economy') }] } : null; } },
  coexistence: { at: 'hq', open: { from: 1.9, to: 1.6, tilt: 40, heading: 20 }, layer: 'infection', motif: hold('season'), sun: 'dawn' },
  vaccine_apartheid: { at: 'africa', open: { from: 2.6, to: 2.9, tilt: 0, heading: 0 }, layer: 'coverage', motif: (s) => ({ kind: 'split', size: 'wide', data: { hi: s?.stats?.coverageHighIncome ?? 0, lo: s?.stats?.coverageLowIncome ?? 0 }, caption: t('cine.rec.coverage'), legend: [{ color: 'cyan', label: t('cine.rec.hi') }, { color: 'amber', label: t('cine.rec.lo') }] }), sun: 'day' },
  iron_fist: { at: 'hardest', open: { from: 1.3, to: 1.3, tilt: 4, heading: 0, orbit: 0.6 }, layer: 'lock', motif: hold('lock'), grade: ['cold', 1], music: ['tension', 0.25], sun: 'night' },
  fractured: { at: 'atlantic', open: { from: 2.7, to: 3.3, tilt: 0, heading: -8 }, layer: 'none', motif: hold('squares'), grade: ['cold', 0.9], sun: 'dusk' },
  vindicated: { at: 'hq', open: { from: 1.35, to: 1.7, tilt: 58, heading: 70 }, layer: 'none', motif: (s, tint) => curveInsert(s, tint), music: ['calm', 0.25], sun: 'dusk' },
  dismissed: { at: 'hq', open: { from: 1.6, to: 2.4, tilt: 30, heading: 0 }, layer: 'deaths', motif: hold('vote', { data: { against: 0.84 } }), sun: 'night' },
  treadmill: { at: 'pacific', open: { from: 2.6, to: 2.6, tilt: 0, heading: 0, orbit: 7 }, layer: 'infection', motif: (s) => ({ kind: 'waves', size: 'wide', data: { count: clamp(Math.max(s?.stats?.waves ?? 0, (s?.stats?.variants ?? 0) + 1), 3, 7) } }), music: ['tension', 0.3], sun: 'dusk' },
  stalemate: { at: 'hardest', open: { from: 1.75, to: 1.72, tilt: 34, heading: 0 }, layer: 'deaths', motif: hold('tally'), sun: 'dusk' },
  economic_ruin: { at: 'hardest', open: { from: 1.42, to: 1.42, tilt: 62, heading: 88 }, layer: 'none', motif: (s) => LOOKS.pyrrhic.motif(s), grade: ['cold', 1], music: ['defeat', 0.3], sun: 'dusk' },
  system_collapse: { at: 'hardest', open: { from: 1.7, to: 1.42, tilt: 52, heading: -20 }, layer: 'deaths', motif: hold('beds'), grade: ['crisis', 0.7], music: ['defeat', 0.45], sun: 'night' },
  catastrophe: { at: 'hardest', open: { from: 3.4, to: 2.8, tilt: 0, heading: 0 }, layer: 'deaths', motif: hold('lights', { size: 'full', data: { dark: 0.8, delay: 2, seconds: 11 } }), music: ['none', 0], sun: 'night', lead: 3.4 },
};
/** National campaigns: built-in and Taiwan endings that tell the same kind of story share imagery and lines (cine.end.home_*). */
const HOME = { 'tw.end.zero_kept': 'home_zero', nat_zero: 'home_zero', 'tw.end.orderly_open': 'home_open', nat_soft_landing: 'home_open', 'tw.end.model_pupil': 'home_fort', nat_fortress: 'home_fort', 'tw.end.surge_break': 'home_break', nat_overrun: 'home_break', 'tw.end.commander_out': 'home_out', nat_no_confidence: 'home_out', 'tw.end.split_nation': 'home_split', nat_split: 'home_split', 'tw.end.vaccine_chaos': 'home_vax', nat_vaccine_scramble: 'home_vax', 'tw.end.watched_island': 'home_watched', 'tw.end.shared_light': 'home_light', 'tw.end.quiet_endemic': 'home_quiet', nat_endured: 'home_quiet', 'tw.end.left_behind': 'home_left', nat_hollow: 'home_hollow', nat_long_grind: 'home_grind', nat_burnout: 'home_burnout' };
const island = (from, to, tilt, heading, more = {}) => ({ at: 'home', open: { from, to, tilt, heading }, layer: 'none', motif: null, sun: 'night', ...more });
Object.assign(LOOKS, {
  home_zero: island(1.32, 1.5, 58, 20, { motif: hold('chain'), music: ['hope', 0.35], sun: 'dawn' }), home_open: island(1.3, 1.62, 60, -40, { sun: 'dawn', music: ['hope', 0.4] }), home_fort: island(1.7, 1.62, 6, 0, { motif: hold('lock'), grade: ['cold', 0.8] }),
  home_break: island(1.5, 1.28, 50, 30, { motif: hold('beds'), grade: ['crisis', 0.7], music: ['defeat', 0.45] }), home_out: island(1.5, 1.9, 34, 10, { motif: hold('vote', { data: { against: 0.71 } }), sun: 'dusk' }), home_split: island(1.34, 1.42, 12, -10, { motif: hold('squares'), grade: ['cold', 0.8], sun: 'dusk' }),
  home_vax: island(1.4, 1.34, 48, 60, { motif: hold('tally'), sun: 'dawn' }), home_watched: island(1.34, 1.3, 3, 0, { motif: hold('lights', { size: 'full', data: { dark: 0, delay: 2, seconds: 11 } }), grade: ['cold', 1], music: ['tension', 0.25] }), home_light: island(1.36, 2.5, 40, 20, { sun: 'dawn', music: ['victory', 0.4] }),
  home_quiet: island(1.3, 1.5, 60, 60, { sun: 'dusk', music: ['calm', 0.35] }), home_left: island(1.45, 1.32, 54, -60, { motif: hold('tally'), grade: ['cold', 0.6] }), home_hollow: island(1.4, 1.4, 60, 88, { motif: (s) => LOOKS.pyrrhic.motif(s), grade: ['cold', 1], music: ['defeat', 0.3], sun: 'dusk' }),
  home_grind: island(1.5, 1.48, 34, 0, { motif: hold('tally'), sun: 'dusk' }), home_burnout: island(1.32, 1.6, 56, 30, { motif: hold('beds'), sun: 'dawn', music: ['calm', 0.25] }),
});
/** Middle of the player's own territory in a national campaign, or null. */
function homeOf(app, s) {
  const id = s?.national?.home ?? s?.config?.home ?? null; if (!id) return null; const own = (app.world?.countries ?? []).filter((c) => c.id === id || c.parent === id); if (!own.length) return id === 'TWN' ? { lat: 23.7, lon: 121 } : null;
  const w = own.reduce((a, c) => a + (c.pop || 1), 0); return { lat: own.reduce((a, c) => a + c.lat * (c.pop || 1), 0) / w, lon: own.reduce((a, c) => a + c.lon * (c.pop || 1), 0) / w };
}
const PLACES = { africa: { lat: 24, lon: 12 }, atlantic: { lat: 34, lon: -34 }, pacific: { lat: 16, lon: 160 } };

/** Decisions worth showing: evenly spread over the run, at most `n`. */
export function pickDecisions(list, n = 4) {
  const a = (list ?? []).filter((d) => d && isNum(d.day) && d.titleKey && hasKey(d.titleKey)); if (a.length <= n) return a;
  return Array.from({ length: n }, (_, i) => a[Math.round((i * (a.length - 1)) / (n - 1))]);
}
export function verdict(s) {
  const d = s?.deaths ?? {}; const saved = s?.livesSaved ?? 0; const base = Math.max(1, d.counterfactual ?? 0, d.actual ?? 0);
  return Math.abs(saved) < 10 || Math.abs(saved) / base < 0.02 ? 'same' : saved > 0 ? 'saved' : 'lost';
}

const HEART = new Set(['system_collapse', 'catastrophe', 'home_break']);
export function ending(ctx, app, endingId) {
  const s = ctx.summary ?? null; const story = HOME[endingId] ?? endingId; const home = homeOf(app, s) ?? (story !== endingId ? { lat: 23.7, lon: 121 } : null); const known = Object.hasOwn(LOOKS, story); const tone = TONE[s?.tone ?? ctx.tone] ? (s?.tone ?? ctx.tone) : (app.sim?.ENDINGS?.[endingId]?.tone ?? 'grim');
  const base = TONE[tone]; const look = LOOKS[story] ?? { at: 'hardest', open: { from: 1.7, to: 1.5, tilt: 46, heading: 20 }, layer: 'deaths', motif: null }; const cat = app.sim?.ENDINGS?.[endingId];
  const grade = look.grade ?? base.grade; const tint = base.tint; const worst = s?.countries?.[0]; const hardest = countryOf(app, worst?.id); const origin = countryOf(app, s?.truth?.origin); const hq = countryOf(app, app.sim?.DOCTRINES?.[s?.config?.doctrine]?.hq ?? 'CHE');
  const pos = look.at === 'home' && home ? home : PLACES[look.at] ?? (look.at === 'hq' ? hq : look.at === 'origin' ? origin : hardest) ?? origin ?? hq ?? { lat: 20, lon: 30 }; const hp = home ?? hardest ?? origin ?? pos;
  const title = ctx.title ?? s?.title ? tl(ctx.title ?? s.title) : s?.titleKey ? t(s.titleKey) : cat ? t(cat.titleKey) : hasKey(`sim.ending.${endingId}.title`) ? t(`sim.ending.${endingId}.title`) : t(`sim.tone.${tone}`);
  const prose = ctx.epilogue ?? s?.epilogue ? tl(ctx.epilogue ?? s.epilogue) : s?.epilogueKey && hasKey(s.epilogueKey) ? t(s.epilogueKey) : hasKey(`sim.ending.${endingId}.epilogue`) ? t(`sim.ending.${endingId}.epilogue`) : '';
  const deaths = s?.deaths?.actual ?? 0; const days = fmtNum(s?.days ?? 0); const params = { days, span: namesSpan(Math.max(60, deaths)) };
  const K = (part) => (known ? `cine.end.${story}.${part}` : `cine.end.tone.${tone}.${part === 'z' ? 'z' : '1'}`);
  const setLayer = { none: 'none', deaths: ['deaths', mapLayer(s, 'deaths')], infection: ['infection', mapLayer(s, 'infections')], coverage: ['immunity', coverageLayer(app, s)], lock: ['policy', everyone(app, 0.75)] }[look.layer];
  const o = look.open; const motif = look.motif?.(s, tint); const beats = []; const catastrophic = tone === 'catastrophic';

  // 1 · cold open
  beats.push({ black: true, flights: [], layer: setLayer, sun: { lon: pos.lon, phase: look.sun ?? base.sun }, grade, music: look.music ?? base.music, ambience: ['none', 0], fx: { grid: 0 },
    shots: [push(pos.lat, pos.lon, o.from, o.to, 16, { tilt: o.tilt, heading: o.heading + 10, fromHeading: o.heading, orbit: o.orbit ?? 0, dof: o.tilt > 30 ? 0.45 : 0, fromLat: o.tilt > 30 ? pos.lat - 3 : pos.lat })],
    lead: look.lead ?? 2.4, gap: 1.2, tail: 1.5, min: 8, lines: known ? [L(K('1'), params), L(K('2'), params)] : [L(K('1'))],
    cues: [cue(0.3, 'black', { value: motif ? 0.62 : false, seconds: 2.4 }), motif && cue(1, 'insert', motif), HEART.has(story) && cue(1.6, 'sfx', { name: 'heartbeat' }), HEART.has(story) && cue(4.6, 'sfx', { name: 'heartbeat', gain: 0.8 })] });
  // 2 · title
  beats.push({ black: catastrophic ? 0.72 : 0.42, shots: [push(pos.lat, pos.lon, 2.7, 3.2, 9, { orbit: catastrophic ? 0 : 1.2 })], grade, music: catastrophic || tone === 'grim' ? base.music : undefined, min: tone === 'triumphant' ? 5.6 : 6.4,
    cues: [cue(0.05, 'sfx', { name: tone === 'triumphant' ? 'milestone' : 'impact', gain: catastrophic ? 0.7 : 1 }), cue(0.25, 'title', { style: catastrophic || tone === 'grim' ? 'elegy' : 'epic', tone: tint, kicker: t('cine.end.kicker', { day: days }), text: title })] });
  // 3 · the epilogue, over slow shots of the places it is about
  const chunks = splitProse(prose); const half = Math.ceil(chunks.length / 2);
  const wide = tone === 'triumphant' || tone === 'bittersweet';
  if (chunks.length) {
    beats.push({ black: 0.18, sun: { lon: hp.lon, phase: wide ? 'dawn' : base.sun }, shots: [push(hp.lat, hp.lon, 1.9, 1.52, 46, { tilt: 50, fromTilt: 30, heading: 26, fromHeading: -14, dof: 0.4, ease: 'linear' })], lead: 1.4, gap: 0.55, tail: 0.8, lines: chunks.slice(0, half).map((text) => ({ text })) });
    if (chunks.length > half) beats.push({ keep: true, shots: [push(12, hp.lon + 40, wide ? 3 : 2.2, wide ? 3.5 : 3.4, 46, { orbit: wide ? 1.6 : -0.8, ease: 'linear' })], black: wide ? 0.1 : 0.35, lead: 0.7, gap: 0.55, tail: 1, lines: chunks.slice(half).map((text) => ({ text })) });
  }
  // 4 · the record
  if (s) {
    const dec = pickDecisions(s.keyDecisions);
    if (dec.length >= 2) beats.push({ black: 0.55, layer: ['deaths', mapLayer(s, 'deaths')], shots: [push(8, hp.lon + 26, 2.6, 2.3, 12, { orbit: 1.5 })], min: 4 + dec.length * 1.15, cues: [cue(0.3, 'ledger', { kicker: t('cine.rec.title'), rows: dec.map((d) => ({ day: t('cine.rec.day', { day: fmtNum(d.day) }), title: t(d.titleKey, { country: nameOf(countryOf(app, d.country)) }), choice: d.labelKey && hasKey(d.labelKey) ? t(d.labelKey, { country: nameOf(countryOf(app, d.country)) }) : null })) }), ...dec.map((_, i) => cue(0.7 + i * 1.05, 'sfx', { name: 'tick' }))] });
    const worstHere = home ? null : hardest; const v = verdict(s); const curve = curveInsert(s, tint);
    const lines = [deaths > 0 && worstHere ? L('cine.rec.say.dead', { n: spokenNum(deaths), country: nameOf(hardest) }) : deaths > 0 ? L('cine.rec.say.deadHome', { n: spokenNum(deaths) }) : L('cine.rec.say.dead0'), L(`cine.rec.say.${v}`, { n: spokenNum(s.livesSaved) })].filter(Boolean);
    beats.push({ black: 0.55, layer: ['deaths', mapLayer(s, 'deaths')], shots: [push(hp.lat, hp.lon, 2.5, 2.1, 18, { tilt: 20 })], lead: 1.6, gap: 0.9, tail: 2.2, min: 9, lines, cues: [
      curve && cue(0.3, 'insert', { ...curve, place: 'upper' }), cue(0.8, 'counter', { place: 'left', label: t('cine.rec.deaths'), value: deaths, seconds: 4, tone: deaths > 0 ? 'red' : 'green', sub: worstHere && deaths > 0 ? `${t('cine.rec.hardest')} · ${tl(hardest.name)}` : null }),
      v !== 'same' && cue(3.2, 'counter', { place: 'right', label: t(v === 'saved' ? 'cine.rec.saved' : 'cine.rec.lost'), value: Math.abs(s.livesSaved), seconds: 4, tone: v === 'saved' ? 'green' : 'red' })] });
  }
  // 5 · last line
  beats.push({ black: 0.5, layer: look.layer === 'coverage' || look.layer === 'lock' ? setLayer : 'none', sun: { lon: pos.lon, phase: wide ? 'dawn' : 'night' }, shots: [push(pos.lat * 0.6, pos.lon, 2.6, 5.4, 11, { ease: 'inOutSine' })], music: catastrophic ? ['none', 0] : undefined, lead: 2, tail: 2.6, min: 8,
    lines: [L(K('z'), params, { quiet: true })], cues: [cue(1.8, 'quote', { text: t(K('z'), params), tone: tint }), cue(-1.6, 'black', { value: true, seconds: 1.5 })] });
  // 6 · coda, as a sting after the end
  const coda = s?.coda; const codaText = ctx.coda ? tl(ctx.coda) : coda?.key && hasKey(coda.key) ? t(coda.key) : '';
  if (codaText) beats.push(...codaBeats(coda?.id, codaText.replace(/^(CODA\.|尾聲。|終章。)\s*/, ''), app, pos));
  return { id: `ending:${endingId}`, beats };
}

function codaBeats(id, text, app, pos) {
  const dark = id !== 'legacy'; const far = { lat: 9, lon: pos.lon > 20 ? pos.lon - 135 : pos.lon + 135 }; const land = id === 'second_pathogen' ? nearestLand(app, far) : pos;
  return [
    { black: true, music: ['none', 0], ambience: ['none', 0], min: 2.6, cues: [cue(0.7, 'title', { style: 'elegy', text: t('cine.coda') })] },
    { black: true, layer: 'none', sun: { lon: land.lon, phase: dark ? 'night' : 'dawn' }, grade: dark ? ['cold', 0.9] : ['hope', 0.6], music: dark ? ['tension', 0.25] : ['calm', 0.3], shots: [push(land.lat, land.lon, id === 'second_pathogen' ? 2.3 : 3, id === 'second_pathogen' ? 1.4 : 2.6, 30, { tilt: id === 'second_pathogen' ? 48 : 10, fromTilt: 14, dof: 0.4 })], lead: 1.8, gap: 0.6, tail: 2.4,
      lines: splitProse(text).map((x) => ({ text: x })), cues: [cue(0.2, 'black', { value: 0.1, seconds: 2 }), id === 'second_pathogen' && cue(-2.2, 'pulse', { lat: land.lat, lon: land.lon, kind: 'spillover', scale: 0.9 }), id === 'second_pathogen' && cue(-2.2, 'sfx', { name: 'heartbeat' }), cue(-0.9, 'black', { value: true, seconds: 0.8 })] },
  ];
}
function nearestLand(app, p) {
  let best = null; let d = Infinity;
  for (const c of app.world?.countries ?? []) { if (Math.abs(c.lat) > 38 || c.pop < 3e6) continue; let dl = Math.abs(c.lon - p.lon); if (dl > 180) dl = 360 - dl; const q = Math.hypot(dl, c.lat - p.lat); if (q < d) { d = q; best = c; } }
  return best ?? p;
}
export const ENDING_LOOKS = Object.keys(LOOKS);
