// The decisions the player met in recent runs, newest last, kept in the profile and handed to the engine as
// `config.recentEvents` (docs/SIM_API.md §18.2): those come up a quarter as often while there are fresh ones.
export const RECENT_MAX = 400;
const PATH = 'recentEvents';
const ID = /^[A-Za-z][A-Za-z0-9_.:-]{0,79}$/;     // the engine's own rule: one bad id would refuse the whole game

/** Anything → a list the engine accepts: valid ids, once each (the last meeting counts), the newest RECENT_MAX. */
export function cleanRecent(v) {
  if (!Array.isArray(v)) return [];
  const out = new Set(); for (const x of v.slice(-4 * RECENT_MAX)) if (typeof x === 'string' && ID.test(x)) { out.delete(x); out.add(x); }
  return [...out].slice(-RECENT_MAX);
}
export function readRecent(profile) { try { return cleanRecent(profile?.get?.(PATH, [])); } catch { return []; } }
/** A decision was put to the player. */
export function noteRecent(profile, id) {
  if (typeof id !== 'string' || !ID.test(id)) return false;
  try { profile.update((d) => { d[PATH] = cleanRecent([...(Array.isArray(d[PATH]) ? d[PATH] : []), id]); }); return true; } catch { return false; }
}
/**
 * The list for a new game. A daily challenge and a seed the player typed in promise the same game to everyone who
 * plays them, so they get none; a list already in the config (the same operation again) is kept.
 */
export function recentFor(config, profile) {
  if (Array.isArray(config?.recentEvents)) return cleanRecent(config.recentEvents);
  return config?.daily || config?.seedTyped || /^DAILY-/.test(String(config?.seed ?? '')) ? [] : readRecent(profile);
}
