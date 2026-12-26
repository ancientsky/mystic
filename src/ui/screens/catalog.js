// Adapter between the sim's static catalogs and the menus. Falls back to a minimal built-in list so menus always work.
import { T, text } from '../kit/dom.js';
import { hasKey, t } from '../../i18n/index.js';
import { getCampaign } from '../../campaign/registry.js';

const fb = (kind, id, extra = {}) => ({ id, nameKey: `ui.fb.${kind}.${id}`, descKey: `ui.fb.${kind}.${id}.d`, ...extra });
const FALLBACK = {
  SCENARIOS: [fb('sc', 'sarsx', { difficulty: 3, r0Range: [2.2, 3.5], incub: 5.2, ifr: 0.007 }), fb('sc', 'fluh5', { difficulty: 3, r0Range: [1.4, 2.4], incub: 2, ifr: 0.009 }), fb('sc', 'ebola', { difficulty: 3, r0Range: [1.5, 2.5], incub: 9, ifr: 0.35 })],
  DOCTRINES: ['geneva', 'atlanta', 'stockholm', 'tokyo', 'taipei'].map((id) => fb('doc', id)),
  DIFFICULTIES: ['cadet', 'officer', 'commander', 'legend'].map((id) => fb('diff', id)),
};
/** Accept arrays or id-keyed maps. */
const toList = (c) => (Array.isArray(c) ? c : c && typeof c === 'object' ? Object.entries(c).map(([id, v]) => ({ id, ...v })) : []);

export function buildCatalogs(sim) {
  const pick = (name) => { const l = toList(sim?.[name]); return l.length ? l : FALLBACK[name]; };
  return { scenarios: pick('SCENARIOS'), doctrines: pick('DOCTRINES'), difficulties: pick('DIFFICULTIES'), fallback: !sim };
}

const first = (keys) => keys.find((k) => k && hasKey(k));
const PREFIX = { sc: 'sim.sc', doc: 'sim.doctrine', diff: 'sim.difficulty' };
/** T() for a catalog entry's name, preferring its own key, then conventional ones, then the id. */
export function nameOf(kind, item) { const k = first([item.nameKey, `${PREFIX[kind]}.${item.id}.name`, `ui.fb.${kind}.${item.id}`]); return k ? T(k) : item.id; }
export function descOf(kind, item) { const k = first([item.descKey, `${PREFIX[kind]}.${item.id}.desc`, `ui.fb.${kind}.${item.id}.d`]); return k ? T(k) : ''; }
/** Localized name for ids found in save metadata; unknown ids are shown as plain text. */
export function nameById(catalogs, kind, id) {
  const list = { sc: catalogs.scenarios, doc: catalogs.doctrines, diff: catalogs.difficulties }[kind];
  const item = list.find((x) => x.id === id);
  return item ? nameOf(kind, item) : String(id ?? '—');
}
/** Title of a saved operation: the campaign's own name when it belongs to one, else its scenario. Player-typed text is never used. */
export function saveTitle(catalogs, meta) {
  return T(() => {
    const key = meta.campaign && getCampaign(meta.campaign)?.titleKey;
    if (key && hasKey(key)) return t(key);
    const id = meta.scenarioId ?? meta.scenario;
    if (meta.label && (meta.campaign || !catalogs.scenarios.some((s) => s.id === id))) return meta.label;
    return text(nameById(catalogs, 'sc', id));
  });
}

/** The commander's name as shown. No name, or a default that an older save stored in some language, reads in the current one. */
const DEFAULT_NAMES = new Set(['Incident Commander', '指揮官']);
export const commanderLabel = (name) => (name && !DEFAULT_NAMES.has(name) ? name : T('ui.new.commanderPh'));
