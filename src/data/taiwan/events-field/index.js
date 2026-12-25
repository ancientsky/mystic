// Field investigation pack: the craft of 疫調, organised by investigation type.
import { FIELD_CLOSED } from './closed-settings.js';
import { FIELD_FOOD } from './foodborne.js';
import { FIELD_VECTOR } from './vector-vpd.js';
import { FIELD_STIGMA } from './stigma-zoonoses.js';
import { FIELD_HAI } from './healthcare-border.js';
import { FIELD_MOBILE } from './mobile-settings.js';

export { FIELD_CLOSED, FIELD_FOOD, FIELD_VECTOR, FIELD_STIGMA, FIELD_HAI, FIELD_MOBILE };

/** Events grouped by the kind of investigation they teach, for codex and test coverage. */
export const FIELD_BY_TYPE = {
  'closed-setting': FIELD_CLOSED,
  'food-and-water': FIELD_FOOD,
  'vector-and-vpd': FIELD_VECTOR,
  'stigma-and-zoonoses': FIELD_STIGMA,
  'healthcare-and-border': FIELD_HAI,
  'mobile-settings': FIELD_MOBILE,
};

export const FIELD_EVENTS = Object.values(FIELD_BY_TYPE).flat();
