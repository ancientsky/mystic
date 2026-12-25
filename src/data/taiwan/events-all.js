// Every Taiwan event in one list, ready for toEventDefs().
import { TAIWAN_EVENTS } from './events-draft.js';
import { FRONTLINE_EVENTS } from './events-frontline.js';
import { REGIONAL_EVENTS } from './events-regional/index.js';
import { COORDINATION_EVENTS } from './events-coordination/index.js';
import { FIELD_EVENTS, FIELD_BY_TYPE } from './events-field/index.js';

export { TAIWAN_EVENTS, FRONTLINE_EVENTS, REGIONAL_EVENTS, COORDINATION_EVENTS, FIELD_EVENTS, FIELD_BY_TYPE };
export const ALL_TAIWAN_EVENTS = [...TAIWAN_EVENTS, ...FRONTLINE_EVENTS, ...REGIONAL_EVENTS, ...COORDINATION_EVENTS, ...FIELD_EVENTS];
