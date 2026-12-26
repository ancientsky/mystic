// Wording overrides for the national HUD parts when the game is not about Taiwan (the abroad campaign, SIM_API §17.1:
// "the UI must apply view.keyMap in its own t() for static keys"). One session at a time, so one table.
import { hasKey } from '../../i18n/index.js';

let map = null;
/** map: { key: replacementKey } or null to clear. */
export function setWords(m) { map = m && typeof m === 'object' ? { ...m } : null; }
/** The key to show for `key` right now. */
export function word(key) { const k = map && typeof key === 'string' ? map[key] : null; return k && hasKey(k) ? k : key; }
