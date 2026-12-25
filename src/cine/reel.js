// A reel is the compact, storable record of one run from which the recap trailer is cut: ids and numbers only, no text a player typed.
import { perDay } from './days.js';

const num = (v, lo = 0, hi = 1e11) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo);
const ID = /^[\w.:-]{1,80}$/; const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const id = (v) => (typeof v === 'string' && ID.test(v) && !BAD.has(v) ? v : null);
const TONES = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'];

/** Summary (and, when known, the order of first cases) → reel. */
export function reelOf(s, { route = [], now = Date.now(), app = null, camp = null } = {}) {
  const at = (kind, f) => (s.timeline ?? []).find((e) => e.kind === kind && (!f || f(e)))?.day ?? null; const nat = s.national ?? null; /* a national run keeps the world's totals too: its film is about the island */ const home = (k, h) => { const v = nat ? perDay(s.history, h) : []; return v.length ? v : perDay(s.history, k); }; const dth = home('dth', 'hDth'); const inf = home('inf', 'hInf'); const d0 = s.history?.d?.[0] ?? 0; const src = inf.length ? inf : dth;
  const curve = Array.from({ length: Math.min(48, src.length) }, (_, i, n = Math.min(48, src.length)) => { const a = Math.floor((i * src.length) / n); const b = Math.max(a + 1, Math.floor(((i + 1) * src.length) / n)); return src.slice(a, b).reduce((m, x) => m + x, 0) / (b - a); }); const top = Math.max(1e-9, ...curve); const pi = src.length ? src.indexOf(Math.max(...src)) : -1; const cname = (ci) => app?.world?.countries?.[ci]?.id;
  const origin = cname(s.timeline?.find((e) => e.kind === 'detected')?.ci) ?? s.truth?.origin; const near = (x) => !nat || /^TW/.test(x ?? ''); const decided = nat ? [...new Set((s.timeline ?? []).filter((e) => e.kind === 'decision').map((e) => cname(e.ci)).filter((x) => x && near(x)))] : [];
  const worst = nat ? [] : (s.countries ?? []).slice(0, 8).map((c) => c.id);
  return cleanReel({ t: now, camp: camp ?? s.config?.campaign?.id ?? null, sc: s.config?.scenarioId, end: s.endingId, tone: s.tone, title: s.titleKey, days: s.days, dead: s.deaths?.actual, saved: s.livesSaved, inf: nat?.infections ?? s.infections?.actual, n: s.stats?.maxAffected,
    route: [...new Set([origin, ...route, ...decided, ...worst].filter((x) => x && near(x)))].slice(0, 6), worst: worst.slice(0, 4), first: at('detected'), pheic: s.stats?.pheicDay ?? at('action', (e) => e.type === 'gov.pheic'), vax: s.stats?.vaxDay ?? null, peak: pi >= 0 ? d0 + pi : null,
    dec: (s.keyDecisions?.some((x) => x.titleKey) ? s.keyDecisions : (s.timeline ?? []).filter((e) => e.kind === 'decision').map((e) => ({ ...e, country: cname(e.ci) }))).filter((x) => x.titleKey).slice(-24).map((x) => ({ d: x.day, k: x.titleKey, l: x.labelKey, c: x.country })), curve: curve.map((v) => Math.round((v / top) * 100)) });
}
/** Whatever came out of storage → a bounded, plain reel, or null. */
export function cleanReel(r) {
  if (!r || typeof r !== 'object' || Array.isArray(r) || !id(r.end)) return null; const list = (a, n, f) => (Array.isArray(a) ? a : []).slice(0, n).map(f).filter((x) => x != null); const day = (v) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.min(99999, Math.round(v)) : null);
  return { t: num(r.t, 0, 1e15), camp: id(r.camp), sc: id(r.sc), end: r.end, tone: TONES.includes(r.tone) ? r.tone : 'grim', title: id(r.title), days: num(r.days, 0, 1e5), dead: num(r.dead), saved: num(r.saved, -1e11), inf: num(r.inf), n: num(r.n, 0, 300), route: list(r.route, 6, id), worst: list(r.worst, 4, id), first: day(r.first), pheic: day(r.pheic), vax: day(r.vax), peak: day(r.peak),
    dec: spread(list(r.dec, 24, (x) => (x && id(x.k) && day(x.d) != null ? { d: day(x.d), k: x.k, l: id(x.l), c: id(x.c) } : null)), 5), curve: list(r.curve, 48, (v) => Math.round(num(v, 0, 100))) };
}
const spread = (a, n) => (a.length <= n ? a : Array.from({ length: n }, (_, i) => a[Math.round((i * (a.length - 1)) / (n - 1))]));
