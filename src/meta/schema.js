// profile.meta: schema, validation and migration. Everything read from storage passes through normalize().
import { cleanReel } from '../cine/reel.js';
import { ABILITIES, HISTORY } from './abilities.js';

/** 1: first release. 2: abilities (career and per run), the case-file log, run mode ids, knowledge met, in-run goals. */
export const META_VERSION = 2;
export const MAX_RUNS = 200;
export const MAX_CASES = 120;
/** Trailers kept: the compact records of the latest runs (src/cine/reel.js). */
export const MAX_REELS = 12;
const num = (v, d = 0, lo = -1e15, hi = 1e15) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const str = (v, n = 40) => (typeof v === 'string' ? v.slice(0, n) : '');
const idOk = (k) => typeof k === 'string' && /^[\w.:-]{1,64}$/.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const map = (v, fn, max = 400) => { const out = {}; if (isObj(v)) for (const k of Object.keys(v).slice(0, max)) if (idOk(k)) { const x = fn(v[k]); if (x !== undefined) out[k] = x; } return out; };
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

export const emptyMeta = () => ({
  v: META_VERSION, xp: 0, runs: [], endings: {}, codas: {}, wins: {}, docWins: {}, legendWins: {}, ach: {}, medals: {}, daily: {}, perks: [], theme: 'aurora',
  totals: { runs: 0, wins: 0, saved: 0, deaths: 0, days: 0, actions: 0, detectSum: 0, detectN: 0, best: 0, memeRuns: 0 }, flags: { intro: 0, tutorial: 0, guide: 0, meme: 0, memeSeen: 0, nightOff: 0, cineFreq: 0 }, seen: {}, reels: [],
  abil: {}, cases: [], dex: {}, goals: { done: 0, variety: 0 },
});
/** Eight whole scores 0–100, or null where the run did not test the ability. Anything else is no reading at all. */
const cleanAb = (a) => (Array.isArray(a) && a.length === ABILITIES.length ? a.map((v) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(num(v, 0, 0, 100)) : null)) : null);
const score = (v) => num(v, 0, 0, 100);
function cleanAbil(v) {
  const out = {}; if (isObj(v)) for (const id of ABILITIES) { const x = Object.hasOwn(v, id) ? v[id] : null; if (!isObj(x) || !(num(x.n) >= 1)) continue; const h = (Array.isArray(x.h) ? x.h : []).filter((y) => typeof y === 'number' && Number.isFinite(y)).map(score).slice(-HISTORY); out[id] = { a: score(x.a), b: Math.max(score(x.b), score(x.a)), n: Math.floor(num(x.n, 1, 1, 1e6)), h: h.length ? h : [score(x.a)] }; }
  return out;
}
export function cleanCase(c) {
  if (!isObj(c) || !idOk(c.id)) return null; const ab = cleanAb(c.ab);
  return { t: num(c.t, 0, 0), id: c.id, end: idOk(c.end) ? c.end : '', tone: idOk(c.tone) ? c.tone : 'grim', grade: /^[SABCDF]$/.test(c.grade) ? c.grade : 'D', pct: num(c.pct, 0, 0, 1), secs: num(c.secs, 0, 0, 1e6), xp: num(c.xp, 0, 0, 1e4), ...(ab ? { ab } : {}) };
}
export function cleanRun(r) {
  if (!isObj(r) || !idOk(r.end) || !idOk(r.sc)) return null;
  return { t: num(r.t, 0, 0), seed: str(r.seed, 48), sc: r.sc, diff: idOk(r.diff) ? r.diff : 'officer', doc: idOk(r.doc) ? r.doc : '', mode: idOk(r.mode) ? r.mode : 'global', end: r.end, tone: idOk(r.tone) ? r.tone : 'grim', won: r.won ? 1 : 0, grade: /^[SABCDF]$/.test(r.grade) ? r.grade : 'F', score: num(r.score, 0, 0, 100), days: num(r.days, 0, 0, 1e5), dead: num(r.dead, 0, 0), saved: num(r.saved), det: r.det == null ? null : num(r.det, 0, 0, 1e4), xp: num(r.xp, 0, 0, 1e5), daily: r.daily ? 1 : 0, ...(r.meme ? { meme: 1 } : {}), ...(idOk(r.camp) ? { camp: r.camp } : {}), ...(cleanAb(r.ab) ? { ab: cleanAb(r.ab) } : {}) };
}
/** Accepts anything; returns a complete, bounded, plain meta object. Unknown newer versions keep the fields this version knows. */
export function normalize(raw) {
  const m = emptyMeta(); if (!isObj(raw)) return m;
  let src = raw;
  if ((num(src.v)) < 1) src = migrate0(src);
  if (src.v < 2) src = migrate1(src);
  m.xp = num(src.xp, 0, 0, 1e9);
  m.runs = (Array.isArray(src.runs) ? src.runs : []).map(cleanRun).filter(Boolean).slice(-MAX_RUNS);
  m.endings = map(src.endings, (e) => (isObj(e) ? { n: num(e.n, 1, 1, 1e6), t: num(e.t, 0, 0) } : undefined));
  for (const k of ['codas', 'wins', 'docWins', 'legendWins', 'medals', 'ach']) m[k] = map(src[k], (v) => num(v, 1, 0));
  m.daily = Object.fromEntries(Object.entries(isObj(src.daily) ? src.daily : {}).filter(([k, v]) => isDay(k) && isObj(v)).sort().slice(-400).map(([k, v]) => [k, { score: num(v.score, 0, 0, 100), grade: /^[SABCDF]$/.test(v.grade) ? v.grade : 'F', end: idOk(v.end) ? v.end : '', oath: v.oath ? 1 : 0, n: num(v.n, 1, 1, 1e4), ...(v.meme ? { meme: 1 } : {}) }]));
  m.seen = map(src.seen, (v) => (typeof v === 'number' ? num(v, 1, 0) : undefined)); m.reels = (Array.isArray(src.reels) ? src.reels : []).slice(-MAX_REELS * 2).map(cleanReel).filter(Boolean).slice(-MAX_REELS);
  m.abil = cleanAbil(src.abil); m.cases = (Array.isArray(src.cases) ? src.cases : []).slice(-MAX_CASES * 2).map(cleanCase).filter(Boolean).slice(-MAX_CASES); m.dex = map(src.dex, (v) => num(v, 1, 0)); for (const k of Object.keys(m.goals)) m.goals[k] = num(src.goals?.[k], 0, 0, 1e7);
  m.perks = [...new Set((Array.isArray(src.perks) ? src.perks : []).filter(idOk))].slice(0, 3); m.theme = idOk(src.theme) ? src.theme : 'aurora';
  for (const k of Object.keys(m.totals)) m.totals[k] = num(src.totals?.[k], 0, 0, 1e15);
  for (const k of Object.keys(m.flags)) m.flags[k] = num(src.flags?.[k], 0, 0, k === 'cineFreq' ? 2 : 1e15);
  return m;
}
/** Pre-release shape: { career: { xp }, achievements: [ids] } kept flat lists. */
function migrate0(o) {
  return { ...o, v: 1, xp: o.xp ?? o.career?.xp ?? 0, ach: Array.isArray(o.achievements) ? Object.fromEntries(o.achievements.filter(idOk).map((id) => [id, 1])) : o.ach, endings: Array.isArray(o.endings) ? Object.fromEntries(o.endings.filter(idOk).map((id) => [id, { n: 1, t: 0 }])) : o.endings };
}
/**
 * Version 1 had no abilities. Old runs keep everything they had; their mode becomes a campaign id where it can be known. Ability scores are not
 * invented for them: a career starts measuring with the next run, and the log says so.
 */
function migrate1(o) {
  const camp = (r) => (r.camp ? r.camp : r.mode === 'national' ? (/^tw/.test(String(r.end)) ? 'taiwan' : 'history') : /^e\./.test(String(r.end)) ? 'story' : undefined);
  return { ...o, v: 2, runs: (Array.isArray(o.runs) ? o.runs : []).map((r) => (isObj(r) && camp(r) ? { ...r, camp: camp(r) } : r)), abil: {}, cases: [], dex: {}, goals: {} };
}
