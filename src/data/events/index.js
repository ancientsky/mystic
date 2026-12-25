// Global-campaign decision events, passed to the simulation as config.extraEvents. Text: locales/*/events.js.
import { SIGNAL_EVENTS } from './signals.js';
import { GOVERNANCE_EVENTS } from './governance.js';
import { MOVEMENT_EVENTS } from './movement.js';
import { CONFLICT_EVENTS } from './conflict.js';
import { HEALTH_EVENTS } from './health.js';
import { SCIENCE_EVENTS } from './science.js';
import { VACCINE_EVENTS } from './vaccines.js';
import { INFODEMIC_EVENTS } from './infodemic.js';
import { POLITICS_EVENTS } from './politics.js';
import { NATURE_EVENTS } from './nature.js';
import { RESPIRATORY_EVENTS } from './respiratory.js';
import { HAEMORRHAGIC_EVENTS } from './haemorrhagic.js';
import { WATERBORNE_EVENTS } from './waterborne.js';
import { VECTORBORNE_EVENTS } from './vectorborne.js';
import { MEASLES_EVENTS } from './measles.js';
import { ZOONOTIC_EVENTS } from './zoonotic.js';
import { AFTERMATH_EVENTS } from './aftermath.js';
import { QUIET_EVENTS } from './quiet.js';

export const EVENT_THEMES = Object.freeze({
  signals: SIGNAL_EVENTS,
  governance: GOVERNANCE_EVENTS,
  movement: MOVEMENT_EVENTS,
  conflict: CONFLICT_EVENTS,
  health: HEALTH_EVENTS,
  science: SCIENCE_EVENTS,
  vaccines: VACCINE_EVENTS,
  infodemic: INFODEMIC_EVENTS,
  politics: POLITICS_EVENTS,
  nature: NATURE_EVENTS,
  respiratory: RESPIRATORY_EVENTS,
  haemorrhagic: HAEMORRHAGIC_EVENTS,
  waterborne: WATERBORNE_EVENTS,
  vectorborne: VECTORBORNE_EVENTS,
  measles: MEASLES_EVENTS,
  zoonotic: ZOONOTIC_EVENTS,
  aftermath: AFTERMATH_EVENTS,
  quiet: QUIET_EVENTS,
});

export const GLOBAL_EVENTS = Object.freeze(Object.values(EVENT_THEMES).flat());
