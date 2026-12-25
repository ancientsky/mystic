// What the Summary does not know about a run: how long the commander stared at the globe, which desk was visited, which
// advisor kept trying. Fed by bus events; only used for flavour, never for score or XP.
export const emptyLive = () => ({ identifiedDay: null, detectedDay: null, cleared: 0, stare: 0, stareMax: 0, unread: 0, unreadMax: 0, sitrepGap: 0, lastSitrep: 0, advisors: {}, panels: {}, decisions: 0, pc: null, day: 0 });

export function noteEvent(live, ev) {
  if (!ev) return live;
  if (ev.cine === 'detection') live.detectedDay ??= ev.day;
  if (ev.cine === 'identified') live.identifiedDay ??= ev.day;
  if (ev.key === 'sim.news.country_cleared') live.cleared++;
  if (ev.type === 'decision') live.decisions++;
  if (ev.type === 'advisor' && typeof ev.who === 'string') live.advisors[ev.who] = (live.advisors[ev.who] ?? 0) + 1;
  else if (['warn', 'bad', 'critical'].includes(ev.sev)) { live.unread++; live.unreadMax = Math.max(live.unreadMax, live.unread); }
  if (Number.isFinite(ev.day)) live.day = Math.max(live.day, ev.day);
  return live;
}
export function notePanel(live, { id, open } = {}) {
  if (!open || typeof id !== 'string') return live;
  live.panels[id] = (live.panels[id] ?? 0) + 1;
  if (id === 'log') live.unread = 0;
  if (id === 'sitrep') { live.sitrepGap = Math.max(live.sitrepGap, live.day - live.lastSitrep); live.lastSitrep = live.day; }
  return live;
}
/** Seconds of looking at a paused map. Returns true once, when ten minutes are reached. */
export function noteStare(live, dt, staring) {
  if (!staring) { live.stare = 0; return false; }
  const before = live.stare; live.stare += dt; live.stareMax = Math.max(live.stareMax, live.stare);
  return before < 600 && live.stare >= 600;
}
/** Close the books at the end of a run. */
export function closeLive(live, { day, pc } = {}) { live.day = day ?? live.day; live.sitrepGap = Math.max(live.sitrepGap, live.day - live.lastSitrep); live.pc = Number.isFinite(pc) ? pc : null; return live; }
