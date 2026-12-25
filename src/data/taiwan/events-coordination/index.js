// Coordination pack: regional control centres and local health bureaus. All persons are fictional; no real party or politician is meant.
import { COORD_TAIPEI } from './taipei.js';
import { COORD_NORTH } from './north.js';
import { COORD_CENTRAL } from './central.js';
import { COORD_SOUTH } from './south.js';
import { COORD_KAOPING } from './kaoping.js';
import { COORD_EAST } from './east.js';
import { COORD_CALLBACKS } from './callbacks.js';

export { COUNTERPART_CAST, RELATION_TIERS, relationOf, relationTier, counterpartEpilogues } from './cast.js';

const own = { tw_taipei: COORD_TAIPEI, tw_north: COORD_NORTH, tw_central: COORD_CENTRAL, tw_south: COORD_SOUTH, tw_kaoping: COORD_KAOPING, tw_east: COORD_EAST };
export const COORDINATION_BY_REGION = Object.fromEntries(Object.entries(own).map(([k, v]) => [k, [...v, ...COORD_CALLBACKS.filter((e) => e.region === k)]]));
export const COORDINATION_EVENTS = Object.values(COORDINATION_BY_REGION).flat();
