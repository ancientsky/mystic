// Case File module entry point (docs/DESIGN.md §7).
export { validateCaseFile, createRun, choose, answer, proceed, resultOf, maxScoreOf, restoreRun, compactRun } from './engine.js';
export { loadLibrary } from './library.js';
import { createProgress } from './progress.js';

/**
 * Play one case file. Resolves when the player leaves it.
 * opts: vars       numeric variables injected by a campaign (they override the case's own)
 *       embedded   launched from inside a campaign: no archive chrome, nothing is resumed or stored as a run,
 *                  camera pose and pointer control are handed back afterwards
 *       resume     a state from onProgress() (embedded campaigns keep it in their own save)
 *       onProgress (compactState) => void, after every step
 * → { caseId, endingId, tone, score, maxScore, grade, effects, vars, seconds, timedOut, aborted }
 *   aborted: true (endingId null, effects []) when the player walked away before an ending.
 */
export async function playCaseFile(app, caseFile, opts = {}) {
  const { runCase } = await import('../ui/casefile/player.js');
  return runCase(app, caseFile, opts);
}

/** Browsable library. Resolves when the player leaves it. `focus` = case id to open on. */
export async function openArchive(app, opts = {}) {
  const { showArchive } = await import('../ui/casefile/archive.js');
  return showArchive(app, opts);
}

/** Campaign progress: make mystery chapters (or any case) available in the archive. */
export function unlockCases(app, ids) { createProgress(app.profile).unlock(ids); }
/** { [caseId]: { plays, endings, best } } for achievements and career screens. */
export function caseProgress(app) { return createProgress(app.profile).read().cases; }
