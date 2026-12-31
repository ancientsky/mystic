// The Korean focus world of the 2015 MERS replay (src/data/history/campaigns/korea-mers.js).
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import { focusWorld } from '../../src/campaign/abroad/engine.js';
let world = null;
export async function koreaWorld() { return (world ??= focusWorld(sim, await bestWorld(), 'kr')); }
/** The national world a campaign of the history pack is played on. */
export async function worldForCampaign(c, taiwan) { return c.sim.home === 'KOR' ? koreaWorld() : c.sim.home === 'TWN' ? taiwan : bestWorld(); }
