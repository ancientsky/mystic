// "Awards nobody asked for": three small prizes on the lessons page of the review. The joke is always on the office,
// never on patients or places, and there is no strip at all after a grim run or a very deadly one.
import { fmtNum } from '../i18n/index.js';

const hash = (s) => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
const top = (o) => Object.entries(o ?? {}).sort((a, b) => b[1] - a[1])[0] ?? null;
const flips = (s) => { const by = {}; for (const e of s.timeline ?? []) if (e.kind === 'action' && /^npi\./.test(e.type)) { const k = JSON.stringify(e.scope ?? e.country ?? e.ci ?? ''); by[k] = (by[k] ?? 0) + 1; } return Math.max(0, ...Object.values(by)); };
export const cupsOf = (s) => Math.round((s.days ?? 0) * 2.4 + (s.stats?.decisions ?? 0) * 3);

/** [id, icon, weight(s, live) (0 = not awarded), params] */
const POOL = [
  ['advisor', 'user', (s, l) => (top(l?.advisors)?.[1] >= 3 ? 90 : 0), (s, l) => { const [who, n] = top(l.advisors); return { who: `sim.advisor.${who}`, n: fmtNum(n) }; }],
  ['sitrep', 'folder', (s, l) => (l && l.sitrepGap >= 30 ? 80 : 0), (s, l) => ({ n: fmtNum(Math.round(l.sitrepGap)) })],
  ['inbox', 'info', (s, l) => (l && l.unreadMax >= 25 ? 62 : 0), (s, l) => ({ n: fmtNum(l.unreadMax) })],
  ['stare', 'globe', (s, l) => (l && l.stareMax >= 120 ? 76 : 0), (s, l) => ({ n: fmtNum(Math.round(l.stareMax / 60)) })],
  ['flips', 'refresh', (s) => (flips(s) >= 4 ? 70 : 0), (s) => ({ n: fmtNum(flips(s)) })],
  ['stamp', 'check', (s) => (s.stats?.actions >= 40 ? 55 : 0), (s) => ({ n: fmtNum(s.stats.actions) })],
  ['miles', 'plane', (s) => (s.stats?.deployments >= 8 ? 52 : 0), (s) => ({ n: fmtNum(s.stats.deployments) })],
  ['podium', 'mic', (s) => (s.stats?.briefings >= 8 ? 50 : 0), (s) => ({ n: fmtNum(s.stats.briefings) })],
  ['trials', 'microscope', (s) => (s.stats?.trialsFailed >= 3 ? 48 : 0), (s) => ({ n: fmtNum(s.stats.trialsFailed) })],
  ['plant', 'heart', () => 20, () => ({})],
  ['coffee', 'clock', () => 22, (s) => ({ n: fmtNum(cupsOf(s)) })],
  ['mute', 'mute', () => 18, (s) => ({ n: fmtNum(2 + (hash(s.config?.seed) % 11)) })],
];
/** Heavy loss: 100,000 dead, or in a national run 40 per million at home (about 900 people in Taiwan). */
const heavy = (s) => { const n = s?.national; return s?.deaths?.actual >= 1e5 || (!!n && (n.deathsPerMillion >= 40 || n.deaths >= 1e5)); };
/** Is this a run one may joke about afterwards? One rule for the awards, the headline card and meme runs alike. */
export const lightEnough = (s) => !['grim', 'catastrophic'].includes(s?.tone) && !heavy(s) && !(s?.livesSaved < -100);
/** → [{ id, icon, key, params }], at most `n`, strongest first; [] when the run is no laughing matter. */
export function awardsFor(s, live = null, n = 3) {
  if (!s || !lightEnough(s)) return [];
  const out = [];
  for (const [id, icon, weight, params] of POOL) { try { const w = weight(s, live) || 0; if (w > 0) out.push({ id, icon, w: w + (hash(`${s.config?.seed}${id}`) % 9), key: `meta.award.${id}`, params: params(s, live) }); } catch { /* a foreign Summary without this field gets no prize */ } }
  return out.sort((a, b) => b.w - a.w).slice(0, n).map(({ w, ...x }) => x);
}
