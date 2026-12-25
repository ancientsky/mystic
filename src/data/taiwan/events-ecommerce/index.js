// Outbreaks seeded by goods of unknown origin bought across borders. Three chains, each starting
// from a head event that can fire on its own and continuing through `next`.
import { EC_PETS } from './pets.js';
import { EC_INJECT } from './injectables.js';
import { EC_MEAT } from './meat.js';

export { EC_PETS, EC_INJECT, EC_MEAT };

/** Chains by family, for the scenario drafts and for test coverage. */
export const ECOMMERCE_BY_FAMILY = { pets: EC_PETS, injectables: EC_INJECT, meat: EC_MEAT };
export const ECOMMERCE_EVENTS = [...EC_PETS, ...EC_INJECT, ...EC_MEAT];
