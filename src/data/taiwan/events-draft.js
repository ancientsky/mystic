// Command-level decision events of the Taiwan campaign (all persons and institutions fictional). Plain data once loaded.
import { BORDER_EVENTS } from './events/border.js';
import { COMMUNITY_EVENTS } from './events/community.js';
import { MEDICAL_EVENTS } from './events/medical.js';
import { POLITICS_EVENTS } from './events/politics.js';
import { COMMUNICATION_EVENTS } from './events/communication.js';
import { VACCINE_EVENTS } from './events/vaccines.js';
import { PATHOGEN_EVENTS } from './events/pathogens.js';
import { SOCIETY_EVENTS } from './events/society.js';

export { PHASES, PATHOGEN_TYPES, TW_METERS } from './dsl.js';
export { TAIWAN_ENDINGS } from './endings-draft.js';
export const TAIWAN_EVENTS = [
  ...BORDER_EVENTS, ...COMMUNITY_EVENTS, ...MEDICAL_EVENTS, ...POLITICS_EVENTS, ...COMMUNICATION_EVENTS,
  ...VACCINE_EVENTS, ...PATHOGEN_EVENTS, ...SOCIETY_EVENTS,
];
