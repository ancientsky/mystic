// Regional pack: events with the local character of Taiwan CDC's six regional control centres. All persons are fictional.
import { REGIONAL_TAIPEI } from './taipei.js';
import { REGIONAL_NORTH } from './north.js';
import { REGIONAL_CENTRAL } from './central.js';
import { REGIONAL_SOUTH } from './south.js';
import { REGIONAL_KAOPING } from './kaoping.js';
import { REGIONAL_EAST } from './east.js';

export { REGION_CAST, castEpilogues } from './cast.js';
export { REGION_PROFILES, POSTING, postingWeight } from './profiles.js';

export const REGIONAL_BY_REGION = {
  tw_taipei: REGIONAL_TAIPEI, tw_north: REGIONAL_NORTH, tw_central: REGIONAL_CENTRAL,
  tw_south: REGIONAL_SOUTH, tw_kaoping: REGIONAL_KAOPING, tw_east: REGIONAL_EAST,
};
export const REGIONAL_EVENTS = Object.values(REGIONAL_BY_REGION).flat();
