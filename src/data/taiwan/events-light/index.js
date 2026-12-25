// The lighter Taiwan packs. TW_LIGHT_EVENTS + LIGHT_TICKS belong to the ordinary campaign (events-all.js includes them);
// TW_MEME_EVENTS never do. See dsl.js for the rules and docs/TAIWAN_BIBLE.md §5.7 for integration.
import { LIGHT_OFFICE } from './office.js';
import { LIGHT_FOOD } from './food.js';
import { LIGHT_SEASONS } from './seasons.js';
import { LIGHT_NEIGHBOURHOOD, LIGHT_TICKS } from './neighbourhood.js';
import { TW_MEME_EVENTS, TW_MEME_MUTATOR } from './meme.js';
import { TW_EASTER_EGGS } from './eggs.js';
import { REST, MEME_FLAG } from './dsl.js';
import { toEventDefs } from '../adapter.js';

export { LIGHT_TICKS, TW_MEME_EVENTS, TW_MEME_MUTATOR, TW_EASTER_EGGS, REST, MEME_FLAG };
export const LIGHT_BY_THEME = { office: LIGHT_OFFICE, food: LIGHT_FOOD, seasons: LIGHT_SEASONS, neighbourhood: LIGHT_NEIGHBOURHOOD };
export const TW_LIGHT_EVENTS = Object.values(LIGHT_BY_THEME).flat();

/** The meme pack in engine form: { defs, locales }. Load the locales into i18n before the game starts. */
export const twMemePack = () => toEventDefs(TW_MEME_EVENTS, { homeScope: 'home' });
/** A new config with the flag raised and the events attached; the input is left alone. Attach the same `defs` on load. */
export function withTaiwanMemeMode(config, { defs } = twMemePack()) {
  const start = config.start || {};
  return { ...config, start: { ...start, flags: { ...start.flags, ...TW_MEME_MUTATOR.config.start.flags } }, extraEvents: [...(config.extraEvents || []), ...defs] };
}
