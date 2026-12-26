// The Taiwan phase remembers what happened abroad: 19 scenarios, the shared scenes, and light scenes about coming home.
// Rules of the pack: dsl.js. Flags and their meaning: docs/ABROAD_INTEGRATION.md §0. Design: docs/TAIWAN_BIBLE.md §5.9.
import { JP_ONSEN, JP_HAKUCHO, JP_OBON, JP_LOOP } from './japan.js';
import { KR_WARD, KR_SUNEUNG, KR_DMZ } from './korea.js';
import { PH_BAGYO, PH_BAKUNA, PH_BARKO } from './philippines.js';
import { SG_BLOCK_NINE, SG_AIRSIDE, SG_STALL_SEVENTEEN } from './singapore.js';
import { US_LONG_SEASON, US_BLUE_RIBBON, US_TRANSFER_ORDERS } from './states.js';
import { UK_WINTER, UK_HEDGEROW, UK_FRESHERS } from './britain.js';
import { SHARED } from './shared.js';
import { ABROAD_LIGHT } from './light.js';

/** Abroad scenario id → its Taiwan events. */
export const ABROAD_BY_SCENARIO = {
  'ab.jp.onsen': JP_ONSEN, 'ab.jp.hakucho': JP_HAKUCHO, 'ab.jp.obon': JP_OBON, 'ab.jp.loop': JP_LOOP,
  'ab.kr.ward': KR_WARD, 'ab.kr.suneung': KR_SUNEUNG, 'ab.kr.dmz': KR_DMZ,
  'ab.ph.bagyo': PH_BAGYO, 'ab.ph.bakuna': PH_BAKUNA, 'ab.ph.barko': PH_BARKO,
  'ab.sc.sg_block_nine': SG_BLOCK_NINE, 'ab.sc.sg_airside': SG_AIRSIDE, 'ab.sc.sg_stall_seventeen': SG_STALL_SEVENTEEN,
  'ab.sc.us_long_season': US_LONG_SEASON, 'ab.sc.us_blue_ribbon': US_BLUE_RIBBON, 'ab.sc.us_transfer_orders': US_TRANSFER_ORDERS,
  'ab.sc.uk_winter_pressures': UK_WINTER, 'ab.sc.uk_hedgerow': UK_HEDGEROW, 'ab.sc.uk_freshers': UK_FRESHERS,
};
export { SHARED as ABROAD_SHARED, ABROAD_LIGHT };
/** Everything but the light scenes, which reach the game with TW_LIGHT_EVENTS. */
export const ABROAD_EVENTS = [...Object.values(ABROAD_BY_SCENARIO).flat(), ...SHARED];
