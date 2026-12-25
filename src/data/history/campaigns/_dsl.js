// Helpers for campaign drafts. Campaign entries are data for the simulation agent to wire;
// nothing here touches the DOM, Date or Math.random.
import { T } from '../dsl.js';
export { T };

/** A scripted beat: a historical turning point surfaced to the player as a dilemma. */
export function beat(id, trigger, title, body, opts = {}) {
  const b = { id, trigger, title, body };
  if (opts.choices) b.choices = opts.choices;
  if (opts.note) b.note = opts.note;
  return b;
}

/** A choice inside a beat. `effects` are advisory hints for the sim agent, not engine calls. */
export function opt(id, label, effects, note) {
  const o = { id, label, effects };
  if (note) o.note = note;
  return o;
}

/** Trigger shorthands. */
export const day = (n) => ({ day: n });
export const when = (expr, note) => (note ? { when: expr, note } : { when: expr });
