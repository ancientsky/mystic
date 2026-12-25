// Validation and attachment of content packs (since round 2). createGame and attachContent turn config.extra* arrays
// into validated, frozen-by-copy definition lists held in the runtime registry — never in the state / save.
import { CORE_EVENTS } from './events-core.js';
import { validateEventDef, withVars } from './events.js';
import { validateActionDef, validateEndingDef, validateObjectiveDef } from './defs.js';
import { validateBoardDef } from './board.js';
import { hashStr } from './util.js';
import { setContent, contentOf } from './registry.js';

const clone = (x) => JSON.parse(JSON.stringify(x));

/**
 * Validate the content arrays of a config. `vars` = flag names of declared meters (valid as DSL variables).
 * Returns { content, skipped: {events, actions, endings, objectives}, info: {hash, n} }. Invalid or duplicate definitions
 * are skipped, never executed.
 */
export function buildContent(cfg, reservedActionIds, vars) {
  const content = { xev: [], xact: [], xend: [], xobj: [], evidence: [], targeted: [] };
  const skipped = { events: [], actions: [], endings: [], objectives: [] };
  const note = (list, d) => { if (list.length < 50) list.push(String(d && d.id).slice(0, 64)); };
  withVars(vars, () => {
    const seen = new Set(CORE_EVENTS.map((e) => e.id));
    for (const def of Array.isArray(cfg.extraEvents) ? cfg.extraEvents.slice(0, 2000) : []) {
      if (!validateEventDef(def).ok || seen.has(def.id)) { note(skipped.events, def); continue; }
      seen.add(def.id); content.xev.push(clone(def));
    }
    const seenA = new Set(reservedActionIds);
    for (const def of Array.isArray(cfg.extraActions) ? cfg.extraActions.slice(0, 500) : []) {
      const r = validateActionDef(def);
      if (!r.ok || seenA.has(def.id)) { note(skipped.actions, def); continue; }
      seenA.add(def.id); content.xact.push(r.action);
    }
    const seenE = new Set();
    for (const def of Array.isArray(cfg.extraEndings) ? cfg.extraEndings.slice(0, 200) : []) {
      const r = validateEndingDef(def);
      if (!r.ok || seenE.has(def.id)) { note(skipped.endings, def); continue; }
      seenE.add(def.id); content.xend.push(r.ending);
    }
    const seenO = new Set();
    for (const def of Array.isArray(cfg.extraObjectives) ? cfg.extraObjectives.slice(0, 300) : []) {
      const r = validateObjectiveDef(def);
      if (!r.ok || seenO.has(def.id)) { note(skipped.objectives, def); continue; }
      seenO.add(def.id); content.xobj.push(r.objective);
    }
  });
  let boardDef = null, boardErrors = null;
  if (cfg.board !== undefined && cfg.board !== null) {
    const r = validateBoardDef(cfg.board);
    if (r.ok) { boardDef = r.board; content.evidence = r.evidence; content.targeted = r.targeted; } else boardErrors = r.errors;
  }
  content.xend.sort((a, b) => b.priority - a.priority);
  const n = { ev: content.xev.length, act: content.xact.length, end: content.xend.length, obj: content.xobj.length, evi: content.evidence.length, tg: content.targeted.length };
  const total = n.ev + n.act + n.end + n.obj + n.evi + n.tg;
  const hash = total ? hashStr(JSON.stringify([content.xev, content.xact, content.xend, content.xobj, content.evidence, content.targeted])) : null;
  return { content, skipped, info: { hash, n }, boardDef, boardErrors };
}

/**
 * Re-attach content definitions to a loaded state (definitions are not part of a save). `cfg` carries the same
 * extraEvents / extraActions / extraEndings / extraObjectives / board that were given to createGame.
 * Returns { ok, hashMatch, expected, actual, skipped }.
 */
export function attachContent(state, cfg, reservedActionIds = []) {
  const vars = (state.mdefs || []).map((d) => d.flag);
  const b = buildContent(cfg || {}, reservedActionIds, vars);
  setContent(state, b.content);
  const expected = state.content ? state.content.hash : null;
  return { ok: expected === null || expected === b.info.hash, hashMatch: expected === b.info.hash, expected, actual: b.info.hash, skipped: b.skipped };
}

/** { needed, attached, hash } — does this state expect content definitions, and are they attached? */
export function contentStatus(state) {
  const c = contentOf(state), need = !!(state.content && state.content.hash);
  return { needed: need, attached: need ? !c.empty : true, hash: state.content ? state.content.hash : null, counts: state.content ? { ...state.content.n } : null };
}
