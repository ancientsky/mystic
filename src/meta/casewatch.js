// Case files keep their own progress in the profile. This reads a finished play back out of it, so the career can count case files without the
// player module having to know about careers. Every number comes from replaying the saved moves in the case engine, never from the page.
const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o);
const plays = (d) => Object.fromEntries(Object.entries(isObj(d?.casefile?.cases) ? d.casefile.cases : {}).map(([id, c]) => [id, { n: Number(c?.plays) || 0, endings: Array.isArray(c?.endings) ? c.endings.slice() : [], best: c?.best ?? null }]));

/** feed(profileData) → [{ caseId, snap, before, after }] for plays that ended since the last call. */
export function createCaseWatch(first) {
  let last = plays(first); const snaps = new Map(Object.entries(isObj(first?.casefile?.runs) ? first.casefile.runs : {}));
  return {
    feed(d) {
      const now = plays(d); const done = [];
      for (const [id, c] of Object.entries(now)) if (c.n > (last[id]?.n ?? 0)) { done.push({ caseId: id, snap: snaps.get(id) ?? null, before: last[id] ?? { n: 0, endings: [], best: null }, after: c }); snaps.delete(id); }
      for (const [id, r] of Object.entries(isObj(d?.casefile?.runs) ? d.casefile.runs : {})) snaps.set(id, r);
      last = now; return done;
    },
  };
}
/** The saved position is one move before the end. Try each move from it and keep the ending the case itself recorded. → result | null */
export function readBack(E, cf, { snap, before, after }) {
  let s = snap ? E.restoreRun(cf, snap) : null; s ??= E.createRun(cf); const ends = [];
  const walk = (x, depth) => { if (x.phase === 'ended') { ends.push(x); return; } if (depth > 2) return; if (x.phase === 'scene') for (const { choice } of E.choicesOf(cf, x)) walk(E.choose(cf, x, choice.id), depth + 1); else if (x.phase !== 'deduce') walk(E.proceed(cf, x), depth + 1); };
  walk(s, 0); let list = ends.map((x) => ({ state: x, r: E.resultOf(cf, x) })); const fresh = after.endings.filter((e) => !before.endings.includes(e));
  list = list.filter(({ r }) => (fresh.length ? fresh.includes(r.endingId) : after.endings.includes(r.endingId)));
  if (JSON.stringify(after.best) !== JSON.stringify(before.best) && after.best) list = list.filter(({ r }) => r.grade === after.best.grade && r.score === after.best.score);
  if (!list.length) return null; const { state, r } = list[0]; const sure = new Set(list.map((x) => x.r.endingId)).size === 1; const all = E.endingsOf(cf);
  const steps = state.history.filter((x) => x.kind === 'deduce').map((x) => ({ day: null, kind: 'step', ok: !!x.correct, title: cf.nodes[x.node].prompt, effect: null }));
  const missed = steps.filter((x) => !x.ok); const trust = Number(cf.vars?.trust) >= 20 ? Number(r.vars?.trust) : null;
  return { ...r, endingId: sure ? r.endingId : null, tone: sure ? r.tone : list.every((x) => x.r.tone === r.tone) ? r.tone : null, title: cf.title, endingTitle: sure ? all.find((e) => e.id === r.endingId)?.title ?? null : null, newEnding: fresh.length > 0, clock: !!cf.clock?.budget, trust: Number.isFinite(trust) ? trust : null, seconds: Number(snap?.seconds) || 0, endings: { have: all.filter((e) => after.endings.includes(e.id)).length, total: new Set(all.map((e) => e.id)).size }, moments: [...missed.slice(0, 1), ...steps.filter((x) => x.ok).slice(0, 2)] };
}
