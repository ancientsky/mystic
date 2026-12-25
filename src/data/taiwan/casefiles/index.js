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
import twoClocks from './two-clocks.js';
import perfectLog from './perfect-log.js';
import trolley from './the-trolley.js';
import noFever from './no-fever.js';
import nights from './twenty-one-nights.js';
import crate from './the-crate.js';
import fur from './parcel-of-fur.js';
import blank from './blank-in-the-arm.js';
import sausage from './the-sausage-round.js';
import lunches from './forty-years-of-lunches.js';
import oneTube from './eleven-people-one-tube.js';
import singing from './nineteen-minutes-of-singing.js';
import coldDish from './the-cold-dish.js';
import river from './what-the-river-knew.js';
import fourthOp from './the-fourth-operation.js';
import seventh from './the-seventh-day-without-a-name.js';
import mist from './three-counties-one-mist.js';

/** In suggested play order (difficulty rises, then eases into the reflective ones). */
export const TAIWAN_CASEFILES = [banquet, breathe, ward, dragonBoat, measles, tuesdays, dormitory, island,
  // one per regional centre (tag `region-<id>`)
  greenJuice, valley, airShower, pass, waterMeter, seventhDay,
  // joint investigations across counties (tag `joint-investigation`)
  fourNumbers, cough, noCall,
  // field craft, by kind of investigation (tag `field-craft`)
  twoClocks, perfectLog, trolley, noFever, nights, crate,
  // goods of unknown origin bought across borders (tag `ecommerce`)
  fur, blank, sausage,
  // rarer notifications and harder evidence (tag `field-craft-2`)
  lunches, oneTube, singing, coldDish, river, fourthOp, seventh, mist];
