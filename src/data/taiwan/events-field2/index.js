// Second field-investigation pack: written to fill the gaps listed in docs/TAIWAN_BIBLE.md (gap analysis).
import { FIELD2_YEAR } from './year.js';
import { FIELD2_GUT } from './gut-liver.js';
import { FIELD2_RARE } from './rare.js';
import { FIELD2_TRAVEL } from './travel.js';
import { FIELD2_STIGMA } from './stigma.js';
import { FIELD2_CARE } from './institutions.js';
import { FIELD2_PEOPLE } from './people.js';
import { FIELD2_SKILLS } from './skills.js';
import { FIELD2_LIFE } from './life.js';
import { FIELD2_CALLBACKS } from './callbacks.js';

export { FIELD2_YEAR, FIELD2_GUT, FIELD2_RARE, FIELD2_TRAVEL, FIELD2_STIGMA, FIELD2_CARE, FIELD2_PEOPLE, FIELD2_SKILLS, FIELD2_LIFE, FIELD2_CALLBACKS };

/** Events grouped by the gap they fill, for codex and test coverage. */
export const FIELD2_BY_THEME = {
  'year-round': FIELD2_YEAR,
  'gut-and-liver': FIELD2_GUT,
  'rare-notifications': FIELD2_RARE,
  'travel-and-animals': FIELD2_TRAVEL,
  'stigma-and-silence': FIELD2_STIGMA,
  'wards-and-homes': FIELD2_CARE,
  'people-and-places': FIELD2_PEOPLE,
  'craft-skills': FIELD2_SKILLS,
  'investigator-life': FIELD2_LIFE,
  'long-returns': FIELD2_CALLBACKS,
};

export const FIELD2_EVENTS = Object.values(FIELD2_BY_THEME).flat();
