// Case File progress inside the player profile: `casefile` = { v, cases, runs, unlocked, prefs }. Everything read is re-validated.
import { STATE_VERSION, GRADES, TONES, compactRun } from './engine.js';

export const PROGRESS_VERSION = 1;
const MAX_RUNS = 16;
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
const safe = (id) => !['__proto__', 'constructor', 'prototype'].includes(id);
const strs = (a, n) => (Array.isArray(a) ? [...new Set(a.filter((x) => typeof x === 'string' && x.length < 80))].slice(0, n) : []);

/** Migration hook: bring older shapes up to PROGRESS_VERSION, drop anything malformed. */
export function normalizeProgress(raw) {
  const out = { v: PROGRESS_VERSION, cases: {}, runs: {}, unlocked: [], prefs: {} };
  if (!isObj(raw) || num(raw.v) > PROGRESS_VERSION) return out;
  for (const [id, c] of Object.entries(isObj(raw.cases) ? raw.cases : {})) {
    if (!isObj(c) || !safe(id)) continue;
    const b = c.best;
    out.cases[id] = {
      plays: Math.max(0, Math.floor(num(c.plays))), endings: strs(c.endings, 40), last: num(c.last),
      best: isObj(b) && GRADES.includes(b.grade) ? { grade: b.grade, score: num(b.score), max: num(b.max), tone: TONES.includes(b.tone) ? b.tone : 'bittersweet' } : null,
    };
  }
  for (const [id, r] of Object.entries(isObj(raw.runs) ? raw.runs : {})) if (safe(id) && isObj(r) && r.v === STATE_VERSION && Array.isArray(r.history)) out.runs[id] = r;
  out.unlocked = strs(raw.unlocked, 200);
  if (typeof raw.prefs?.narration === 'boolean') out.prefs.narration = raw.prefs.narration;
  return out;
}

export function createProgress(profile) {
  const read = () => normalizeProgress(profile.get('casefile', null));
  const write = (fn) => { try { return profile.update((d) => { const p = normalizeProgress(d.casefile); fn(p); d.casefile = p; }); } catch (e) { console.warn('[casefile] progress not saved', e); return false; } };
  return {
    read,
    caseOf: (id) => read().cases[id] ?? { plays: 0, endings: [], best: null, last: 0 },
    runOf: (id) => read().runs[id] ?? null,
    /** Keep a resumable copy; only the most recent runs are kept. */
    saveRun(state, { seconds = 0, now = Date.now() } = {}) {
      write((p) => {
        p.runs[state.caseId] = { ...compactRun(state), seconds: Math.round(seconds), savedAt: now };
        const ids = Object.keys(p.runs).sort((a, b) => num(p.runs[b].savedAt) - num(p.runs[a].savedAt));
        for (const id of ids.slice(MAX_RUNS)) delete p.runs[id];
      });
    },
    clearRun(id) { if (read().runs[id]) write((p) => { delete p.runs[id]; }); },
    /** Record a finished play. `keepRun`: it was played inside a campaign, so a half-finished run of the archive stays. → { newEnding, newBest } */
    record(result, { now = Date.now(), keepRun = false } = {}) {
      const before = read().cases[result.caseId]; const rank = (g) => GRADES.length - GRADES.indexOf(g);
      const newEnding = !before?.endings.includes(result.endingId);
      const newBest = !before?.best || rank(result.grade) > rank(before.best.grade) || (result.grade === before.best.grade && result.score > before.best.score);
      write((p) => {
        const c = p.cases[result.caseId] ?? { plays: 0, endings: [], best: null, last: 0 };
        c.plays += 1; c.last = now; if (newEnding) c.endings.push(result.endingId);
        if (newBest) c.best = { grade: result.grade, score: result.score, max: result.maxScore, tone: result.tone };
        p.cases[result.caseId] = c; if (!keepRun) delete p.runs[result.caseId];
        if (!p.unlocked.includes(result.caseId)) p.unlocked.push(result.caseId);
      });
      return { newEnding, newBest };
    },
    unlock(ids) { const add = [].concat(ids); if (add.some((i) => !read().unlocked.includes(i))) write((p) => { p.unlocked = [...new Set([...p.unlocked, ...add])]; }); },
    isUnlocked: (id) => read().unlocked.includes(id),
    pref: (k, d) => read().prefs[k] ?? d,
    setPref(k, v) { write((p) => { p.prefs[k] = v; }); },
  };
}
