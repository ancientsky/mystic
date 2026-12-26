// What kind of mission was that? Every campaign, present or future, is a mode of its own: its registry id is enough.
import { getCampaign } from '../campaign/registry.js';
import { T } from '../ui/kit/dom.js';
import { hasKey } from '../i18n/index.js';
import { GLOBAL_ENDINGS } from './achievements.js';

const ID = /^[a-z0-9-]{2,24}$/;
/** 'global' | 'taiwan' | 'history' | 'unknown' | 'phantom' | any other registered campaign id. */
export function modeOf(s) {
  const id = s?.config?.campaign?.id ?? s?.campaign?.campaignId ?? null; if (typeof id === 'string' && ID.test(id)) return id;
  if (s?.campaign?.kind === 'taiwan' || /^tw\./.test(String(s?.endingId))) return 'taiwan';
  return s?.config?.mode === 'national' ? 'national' : 'global';
}
export const MODE_ICON = { global: 'globe', taiwan: 'shield', history: 'book', unknown: 'search', phantom: 'eye', casefile: 'folder', daily: 'calendar', story: 'film', national: 'home', abroad: 'plane' };
export const modeName = (id) => { if (hasKey(`meta.mode.${id}`)) return T(`meta.mode.${id}`); const c = getCampaign(id); return c && hasKey(c.titleKey) ? T(c.titleKey) : T('meta.mode.other'); };

/**
 * Ending catalogue: how many endings a mode has, and what a stored ending id is called in the player's language, without loading a whole
 * campaign. Packs shipped later call app.meta.registerMode({ id, endings: [{ id, title?: { zh, en, ja } }] }).
 */
const lists = new Map([['global', GLOBAL_ENDINGS.map((id) => ({ id }))]]); const titles = new Map(); const pending = new Map();
const LOAD = { taiwan: () => import('../data/taiwan/endings-draft.js').then((m) => m.TAIWAN_ENDINGS), unknown: () => import('../data/mystery/endings.js').then((m) => m.ENDINGS), phantom: () => import('../data/cyber/endings.js').then((m) => m.ENDINGS), abroad: () => import('../campaign/abroad/manifest.js').then((m) => m.ABROAD_ENDINGS) };
export function registerMode({ id, endings } = {}) {
  if (!ID.test(String(id)) || !Array.isArray(endings)) return false; const list = endings.filter((e) => typeof e?.id === 'string' && e.id.length < 64).slice(0, 200).map((e) => ({ id: e.id })); if (!list.length) return false;
  lists.set(id, list); for (const e of endings) if (e?.title && typeof e.title === 'object') titles.set(e.id, e.title); return true;
}
/** Resolves when the mode's list is known; never rejects. A mode without a list simply shows no total. */
export function loadMode(id) { if (lists.has(id) || !Object.hasOwn(LOAD, id)) return Promise.resolve(); if (!pending.has(id)) pending.set(id, LOAD[id]().then((e) => { registerMode({ id, endings: e }); }, () => {})); return pending.get(id); }
export const loadModes = (ids = Object.keys(LOAD)) => Promise.all([...new Set(ids)].map(loadMode));
export const titleOfEnding = (id) => titles.get(id) ?? null;
/**
 * A campaign with its own list can still close with one of the engine's endings (a lost command, a collapse). Such an ending counts too: it joins
 * both numbers once this career has reached it, so an ending that was just seen is never "0 of 11".
 */
const strays = (mode, m, known) => new Set((m.runs ?? []).filter((r) => !r.meme && (r.camp || 'global') === mode && m.endings[r.end] && !known.has(r.end)).map((r) => r.end)).size;
/** { have, total } · total null when a mode has no fixed list (a historical replay ends where the record ends). */
export function endingCount(mode, m) { const l = lists.get(mode); if (!l) return { have: null, total: null }; const extra = strays(mode, m, new Set(l.map((e) => e.id))); return { have: l.filter((e) => m.endings[e.id]).length + extra, total: l.length + extra }; }
