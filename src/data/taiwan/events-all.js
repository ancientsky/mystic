// Every Taiwan event in one list, ready for toEventDefs().
import { TAIWAN_EVENTS } from './events-draft.js';
import { FRONTLINE_EVENTS } from './events-frontline.js';
import { REGIONAL_EVENTS } from './events-regional/index.js';
import { COORDINATION_EVENTS } from './events-coordination/index.js';
import { FIELD_EVENTS, FIELD_BY_TYPE } from './events-field/index.js';
import { ECOMMERCE_EVENTS, ECOMMERCE_BY_FAMILY } from './events-ecommerce/index.js';
import { FIELD2_EVENTS, FIELD2_BY_THEME } from './events-field2/index.js';
import { TW_LIGHT_EVENTS, LIGHT_TICKS } from './events-light/index.js';
import { ALERT_CORE } from './events-alert/core.js';   // the light alert scenes come with TW_LIGHT_EVENTS
import { ABROAD_EVENTS } from './events-abroad/index.js';   // only in games that start from a handoff

export { TAIWAN_EVENTS, FRONTLINE_EVENTS, REGIONAL_EVENTS, COORDINATION_EVENTS, FIELD_EVENTS, FIELD_BY_TYPE, ECOMMERCE_EVENTS, ECOMMERCE_BY_FAMILY, FIELD2_EVENTS, FIELD2_BY_THEME, TW_LIGHT_EVENTS, LIGHT_TICKS, ALERT_CORE, ABROAD_EVENTS };
export const ALL_TAIWAN_EVENTS = [...TAIWAN_EVENTS, ...FRONTLINE_EVENTS, ...REGIONAL_EVENTS, ...COORDINATION_EVENTS, ...FIELD_EVENTS, ...ECOMMERCE_EVENTS, ...FIELD2_EVENTS, ...TW_LIGHT_EVENTS, ...LIGHT_TICKS, ...ALERT_CORE, ...ABROAD_EVENTS];
