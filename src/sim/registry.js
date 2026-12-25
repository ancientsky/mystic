// Runtime registry of bulky content definitions (extra events / actions / endings / objectives, evidence texts).
// Definitions are never copied into the game state (and therefore never into a save): the state keeps ids and a content
// hash, and the definitions are attached per state object here. Since round 2.
const REG = new WeakMap();
const EMPTY = Object.freeze({ xev: Object.freeze([]), xact: Object.freeze([]), xend: Object.freeze([]), xobj: Object.freeze([]), evidence: Object.freeze([]), targeted: Object.freeze([]), empty: true });
/** Content attached to this state ({ xev, xact, xend, xobj, evidence, targeted }); empty lists when none. */
export const contentOf = (state) => REG.get(state) || EMPTY;
export const setContent = (state, content) => { REG.set(state, content); };
