// Frontline Case Files of the Taiwan campaign (schema: docs/CASEFILE_SCHEMA.md). All fictional.
import banquet from './banquet-leftovers.js';
import ward from './ward-seven.js';
import dragonBoat from './dragon-boat-shed.js';
import measles from './hour-forty-one.js';
import dormitory from './two-shifts-one-bed.js';
import island from './nine-hours-of-sky.js';
import tuesdays from './missing-tuesdays.js';
import breathe from './breathe-first.js';
import pass from './twelve-hour-pass.js';
import airShower from './air-shower.js';
import waterMeter from './silent-water-meter.js';
import greenJuice from './green-juice.js';
import seventhDay from './seventh-day-wind.js';
import valley from './cut-off-valley.js';
import fourNumbers from './four-small-numbers.js';
import noCall from './the-call-no-one-made.js';
import cough from './quietest-cough.js';

/** In suggested play order (difficulty rises, then eases into the reflective ones). */
export const TAIWAN_CASEFILES = [banquet, breathe, ward, dragonBoat, measles, tuesdays, dormitory, island,
  // one per regional centre (tag `region-<id>`)
  greenJuice, valley, airShower, pass, waterMeter, seventhDay,
  // joint investigations across counties (tag `joint-investigation`)
  fourNumbers, cough, noCall];
