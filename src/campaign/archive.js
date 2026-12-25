// Case File archive hand-off for story campaigns: which chapters stand alone on the shelf, and when.
// Phantom Outbreak: chapters 2 and 3 from the start, all seven once a run is finished (CYBER_BIBLE open question 5).
// The archive lists a case only if src/casefile/library.js loads its pack; unlocking here is harmless until it does.
let done = false;
export async function openStartingCases(app) {
  if (done) return; done = true;
  try {
    const [P, cf] = await Promise.all([import('../data/cyber/index.js'), import('../casefile/index.js')]);
    const ids = P.ARCHIVE?.fromStart; if (Array.isArray(ids) && ids.length) cf.unlockCases?.(app, ids);
  } catch (e) { done = false; console.warn('[campaign] archive', e); }
}
