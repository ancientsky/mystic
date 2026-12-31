// The mission result as data: one model for every mode, built from the finished run and the career before and after it. Pure.
// The page (resultview.js) only draws it. Shape: docs/META_API.md.
import { ABILITIES, ALPHA, momentsOf, levelOf } from './abilities.js';
import { nearMisses, succeeded } from './achievements.js';
import { RANK_XP, MAX_RANK } from './progression.js';
import { ladder } from './unlocks.js';
import { streaks, isoOf } from './daily.js';
import { endingCount } from './modes.js';
import { spanOf } from './record.js';

const fin = Number.isFinite;
/** Codex entries a run brought to life: entry id → did this run meet it? Entries that were already met are not announced twice. */
const MET = {
  r0: (s) => s.sevenOneSeven?.detectDays != null, epicurve: (s) => s.infections?.reported >= 100, incubation: (s) => saw(s, 'identified'), serial: (s) => saw(s, 'action', /trace/), cfr: (s) => s.deaths?.reported >= 10, herd: (s) => s.stats?.vaccineCoverage >= 0.2, npi: (s) => saw(s, 'action', /^npi\.|alert/), tracing: (s) => saw(s, 'action', /trace/),
  phi717: (s) => s.sevenOneSeven?.respondDays != null, infodemic: (s) => s.meters?.infodemic >= 0.2, pheic: (s) => s.stats?.pheicDay != null, mission100: (s) => s.stats?.vaxDay > 0,
  'gloss.rt': (s) => s.sevenOneSeven?.detectDays != null, 'gloss.doubling': (s) => s.infections?.reported >= 500, 'gloss.presym': (s) => s.truth?.scenario?.presym >= 0.15, 'gloss.ifr': (s) => s.deaths?.actual >= 100, 'gloss.ascertainment': (s) => s.infections?.actual > 2 * (s.infections?.reported ?? 0), 'gloss.counterfactual': () => true,
};
const saw = (s, kind, re) => (s.timeline ?? []).some((e) => e.kind === kind && (!re || re.test(`${e.type} ${e.task ?? ''}`)));
export function knowledgeMet(s) { return Object.keys(MET).filter((id) => { try { return !!MET[id](s); } catch { return false; } }); }

/** Personal records. Only against runs that can be compared: the same scenario and mode at the same difficulty. A first run sets marks, it does not break them. */
export function recordsOf(prev, run) {
  const same = prev.filter((r) => !r.meme && r.sc === run.sc && r.diff === run.diff && (r.camp || 'global') === (run.camp || 'global')); if (!same.length) return [];
  const out = []; const add = (id, value, old, better) => { if (fin(value) && fin(old) && better) out.push({ id, value, old }); };
  const hi = (k) => Math.max(...same.map((r) => r[k])); const lo = (k) => { const a = same.map((r) => r[k]).filter(fin); return a.length ? Math.min(...a) : null; };
  add('score', run.score, hi('score'), run.score > hi('score')); add('saved', run.saved, hi('saved'), run.saved > Math.max(0, hi('saved'))); add('det', run.det, lo('det'), run.det < lo('det')); add('dead', run.dead, lo('dead'), run.won && run.dead < lo('dead')); return out;
}
/** This run beside the player's last one with the same scenario: [{ id, now, was, better: true|false|null }] */
export function compareLast(prev, run) {
  const last = prev.filter((r) => !!r.meme === !!run.meme && r.sc === run.sc && (r.camp || 'global') === (run.camp || 'global')).at(-1); if (!last) return null;
  const row = (id, up) => (fin(run[id]) && fin(last[id]) ? { id, now: run[id], was: last[id], better: run[id] === last[id] ? null : (run[id] > last[id]) === up } : null);
  return { t: last.t, diff: last.diff, sameDiff: last.diff === run.diff, grade: last.grade, end: last.end, rows: [row('score', true), row('dead', false), row('saved', true), row('det', false)].filter(Boolean) };
}
/** Won runs in a row, counting back from this one. */
const winStreak = (runs) => { let n = 0; for (const r of [...runs].reverse()) { if (r.meme) continue; if (!r.won) break; n++; } return n; };
/** The next thing a career opens: { rank, item, need, frac }, or null at the top. */
export function nextUnlock(xp) { for (const { rank, items } of ladder()) { if (rank > MAX_RANK || RANK_XP[rank - 1] <= xp || !items.length) continue; const from = RANK_XP[rank - 2] ?? 0; return { rank, item: items[0], need: Math.ceil(RANK_XP[rank - 1] - xp), frac: Math.min(1, Math.max(0, (xp - from) / (RANK_XP[rank - 1] - from))) }; } return null; }

/**
 * The average to compare with: earlier runs of the same kind of mission. A quiet Taiwan winter and a global pandemic do not test the same
 * things, so a first mission of a kind is compared with nothing. → { [ability]: { a, b } }
 */
export function baselineOf(rows) { const out = {}; for (const r of rows) (r.ab ?? []).forEach((x, i) => { if (!fin(x)) return; const id = ABILITIES[i]; const p = out[id]; out[id] = p ? { a: p.a + ALPHA * (x - p.a), b: Math.max(p.b, x) } : { a: x, b: x }; }); return out; }
/**
 * One line when grade and abilities tell different stories. The grade measures the outcome; abilities measure what the player did and how.
 * → { kind: 'held', by: [ability, ability], low, idle } | { kind: 'lost', by } | null
 */
export function gapOf(grade, rows) {
  const t = rows.filter((r) => r.score != null).sort((a, b) => b.score - a.score); if (t.length < 3) return null; const mean = t.reduce((a, r) => a + r.score, 0) / t.length; const low = t.at(-1); const by = t.slice(0, 2).map((r) => r.id);
  if ('SA'.includes(grade) && (mean < 60 || low.score < 45)) return { kind: 'held', by, low: low.id, idle: low.effort < 0.3 };
  return 'DF'.includes(grade) && mean >= 60 ? { kind: 'lost', by } : null;
}
/** Abilities with what they were, what they became, and why. `scores` comes from scoreAbilities / scoreCase. */
export function abilityRows(before, after, scores, moments, base = before) {
  return ABILITIES.map((id) => {
    const x = scores?.[id] ?? { score: null, parts: [], loss: null }; const b = before?.[id]; const a = after?.[id]; const la = a ? levelOf(a.a, a.n) : 1; const lb = b ? levelOf(b.a, b.n) : 0;
    return { id, score: x.score, was: base?.[id] ? Math.round(base[id].a) : null, delta: x.score != null && base?.[id] ? x.score - Math.round(base[id].a) : null, avg: a ? Math.round(a.a) : null, best: a?.b ?? null, isBest: x.score != null && !!b && x.score > b.b, level: la, levelUp: !!b && x.score != null && la > lb, effort: x.effort ?? null, parts: x.parts, loss: x.loss, moments: x.score != null ? moments(id) : [] };
  });
}
/** The ability to work on next: the lowest tested score, unless everything is above 80. → { id, tip } */
export function weakest(rows) { const t = rows.filter((r) => r.score != null && r.loss).sort((a, b) => a.score - b.score)[0]; return t && t.score < 85 ? { id: t.id, tip: t.loss } : null; }

/**
 * The parts of the grade this mission could test. A 1957 campaign has no vaccine to hand out and a story campaign may set no objectives; the engine
 * books a neutral value there, which is not a result. Says the summary itself what was tested (`gradeParts: [{ id, tested }]`, SIM_API; or `componentsTested`), that wins.
 */
export function testedComponents(s) {
  const parts = Array.isArray(s?.gradeParts) ? Object.fromEntries(s.gradeParts.filter((p) => p && typeof p.id === 'string').map((p) => [p.id, !!p.tested])) : null; const say = parts ?? s?.componentsTested; const st = s?.stats ?? {}; const listed = (id) => (Array.isArray(say) ? say.includes(id) : say && typeof say === 'object' && Object.hasOwn(say, id) ? !!say[id] : null);
  const shots = Math.max(st.vaccineCoverage || 0, s?.national?.vaxCoverage || 0) > 0.005 || (fin(st.vaxDay) && st.vaxDay >= 0); const led = !!(s?.ledger && (s.ledger.equity || s.ledger.favours)) && !s?.national;
  const RULE = { equity: () => shots || led, objectives: () => !(fin(st.objectivesDone) && fin(st.objectivesFailed)) || st.objectivesDone + st.objectivesFailed > 0 };
  return Object.entries(s?.components ?? {}).filter(([id, v]) => fin(v) && (listed(id) ?? RULE[id]?.() ?? true)).map(([id, v]) => ({ id, v }));
}
const obj3 = (v) => (v && typeof v === 'object' && v.zh ? v : null);
/**
 * What the player should read as the name of the ending. A campaign's own ending comes first; the history replays are judged against the record
 * (`hist.<verdict>`), not by the engine's bookkeeping. → { title: {zh,en,ja} | null, titleKey: string | null }
 */
export function endingTitleOf(s) {
  const o = s?.override; const m = o?.model; const h = /^hist\.(lost|within|lower|higher|nofigure)$/.exec(String(o?.endingId ?? s?.endingId ?? '')); if (h && obj3(m?.named?.title)) return { title: obj3(m.named.title), titleKey: null }; if (h) return { title: null, titleKey: `history.end.${h[1]}.title` };
  if (m?.kind === 'history' || m?.campaignId === 'abroad') return { title: null, titleKey: null };
  if (o && !m) return { title: null, titleKey: null };   // named by the campaign's own list (modes.js)
  const own = m?.endingTitle ?? m?.title ?? s?.title; return { title: obj3(own), titleKey: typeof own === 'string' ? own : typeof s?.titleKey === 'string' ? s.titleKey : null };
}
/** A mission in two places (docs/ABROAD_INTEGRATION.md): what happened where. → { title, rows: [{ place, days, dead, ending }], days, dead } | null */
export function phasesOf(s) {
  const a = s?.override?.model?.abroad; if (!a || !obj3(a.scenarioTitle)) return null; const sp = spanOf(s); const tw = s.override.model;
  return { title: obj3(a.scenarioTitle), days: sp.days, dead: sp.dead, rows: [
    { place: obj3(a.country), days: sp.before.days, dead: sp.before.dead, ending: { title: obj3(a.ending?.title), titleKey: null, id: a.ending?.id ?? null, tone: a.ending?.tone ?? null } },
    { place: null, days: s.days ?? 0, dead: s.national?.deaths ?? s.deaths?.actual ?? 0, ending: { title: obj3(tw.title), titleKey: typeof tw.title === 'string' ? tw.title : null, id: tw.twEndingId ?? null, tone: tw.tone ?? null } },
  ] };
}
/** Where 「繼續」 leads, from the choice made on the campaign's debriefing: 'title' | 'again' | 'other'. */
export function nextOf(s) { const n = s?.override?.next; return n === 'retry' ? 'again' : n && typeof n === 'object' && n.campaign?.id ? (Object.keys(n.campaign.options ?? {}).length ? 'again' : 'other') : 'title'; }

/** m0 / m: career before / after · result: what applyRun returned. */
export function buildResult(m0, m, s, result, { live = null, cases = [], meme = false, now = Date.now(), knowledge = [], goals = null } = {}) {
  const run = m.runs.at(-1); const mode = result.camp ?? 'global'; const st = streaks(m.daily, isoOf(now));
  const rows = meme ? [] : abilityRows(m0.abil, m.abil, result.abilities, (id) => momentsOf(s, id, { cases }), baselineOf(m0.runs.filter((r) => !r.meme && (r.camp || 'global') === mode))); const w = weakest(rows); const count = endingCount(mode, m);
  const streak = [!meme && winStreak(m.runs) >= 2 && { id: 'wins', n: winStreak(m.runs) }, result.daily && { id: 'daily', n: st.now }].filter(Boolean);
  return {
    kind: meme ? 'meme' : 'run', canon: !meme, mode, daily: result.daily, scenarioId: s.config?.scenarioId ?? null, difficulty: s.config?.difficulty ?? null, campaign: s.campaign ?? null, seed: s.config?.seed ?? null,
    endingId: s.endingId, tone: s.tone ?? 'grim', won: succeeded(s), grade: s.grade, score: s.score, days: s.days, dead: s.national?.deaths ?? s.deaths?.actual ?? 0, saved: s.livesSaved ?? 0, verdict: s.counterfactual?.verdict ?? null,
    components: testedComponents(s), ...endingTitleOf(s), phases: phasesOf(s), then: nextOf(s), abilities: rows, weakest: w, gap: gapOf(s.grade, rows),
    achievements: result.achievements, near: meme ? [] : nearMisses(s, m, { live, streak: st.best }), medals: meme ? [] : s.medals ?? [], codex: meme ? [] : knowledge.filter((id) => !m0.dex[id]),
    records: meme || !run ? [] : recordsOf(m0.runs, run), streaks: streak, ending: meme ? null : { isNew: !!result.firstEnding, ...count }, next: nextUnlock(m.xp), unlocks: result.unlocks, last: run ? compareLast(m0.runs, run) : null, xp: { gained: result.xp, items: result.items, before: result.xpBefore, after: result.xpAfter, rank: result.rank, promoted: result.rank > result.rankBefore }, goals,
  };
}
/** The same page for a case file played on its own. `c`: the case result plus { title, moments?, endings: { have, total } }. */
export function buildCaseResult(m0, m, c, result) {
  const rows = abilityRows(m0.abil, m.abil, result.abilities, (id) => (id === 'reason' || id === 'crisis' ? c.moments ?? [] : []), baselineOf(m0.cases)); const prev = m0.cases.filter((x) => x.id === c.caseId); const last = prev.at(-1); const pct = c.maxScore > 0 ? c.score / c.maxScore : 0; const best = Math.max(0, ...prev.map((x) => x.pct));
  return {
    kind: 'case', canon: true, mode: 'casefile', daily: null, scenarioId: null, caseId: c.caseId, title: c.title ?? null, difficulty: null, campaign: null, seed: null, endingId: c.endingId, endingTitle: c.endingTitle ?? null, tone: c.tone ?? 'grim', won: ['triumphant', 'bittersweet'].includes(c.tone), grade: c.grade, score: Math.round(pct * 100), days: null, dead: null, saved: null, verdict: null,
    seconds: c.seconds ?? 0, points: { got: c.score, max: c.maxScore }, components: [], abilities: rows, weakest: weakest(rows), gap: null, achievements: result.achievements, near: nearMisses(null, m, { n: 2 }), medals: [], codex: [], records: prev.length && pct > best ? [{ id: 'case', value: Math.round(pct * 100), old: Math.round(best * 100) }] : [], streaks: [], ending: c.endings ? { isNew: !!result.firstEnding, ...c.endings } : { isNew: !!result.firstEnding, have: null, total: null },
    next: nextUnlock(m.xp), unlocks: result.unlocks, last: last ? { t: last.t, diff: null, sameDiff: true, grade: last.grade, end: last.end, rows: [{ id: 'pct', now: Math.round(pct * 100), was: Math.round(last.pct * 100), better: pct === last.pct ? null : pct > last.pct }] } : null, xp: { gained: result.xp, items: result.items, before: result.xpBefore, after: result.xpAfter, rank: result.rank, promoted: result.rank > result.rankBefore }, goals: null,
  };
}
