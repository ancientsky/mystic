// All built-in decision events: the world events plus the generic national ones (the latter carry modes: ['national']).
import { CORE_EVENTS } from './events-core.js';
import { NATIONAL_EVENTS } from './national-core.js';
export const CORE_ALL = Object.freeze([...CORE_EVENTS, ...NATIONAL_EVENTS]);
