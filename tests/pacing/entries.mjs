// The entries the headless meter can play without a browser: the global game with its event pack, the Taiwan
// national engine (a mid-difficulty scenario, central posting) and a history replay. UNKNOWN and Phantom are scripted,
// hour-paced stories driven by their own runners: they are measured in the browser (boredom-browser.mjs).
import * as sim from '../../src/sim/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { sensibleBot } from '../sim/bot.mjs';
import { natBot } from '../sim/natbot.mjs';
import { worlds } from '../campaign-tw/harness.mjs';
import { GLOBAL_EVENTS } from '../../src/data/events/index.js';
import { buildTaiwanContent, SCENARIOS } from '../../src/campaign/taiwan/scenarios.js';

export async function entries() {
  const base = await bestWorld(); const tw = await worlds();
  const built = await buildTaiwanContent({ scenarioId: SCENARIOS[0].id, posting: 'central' });
  return [
    { id: 'global', world: base, makeConfig: (seed) => ({ scenarioId: 'sarsx', seed, extraEvents: GLOBAL_EVENTS }), bot: () => sensibleBot(), micro: true },
    { id: 'taiwan', world: tw.world, makeConfig: (seed) => ({ ...built.config, seed }), bot: () => natBot('mitigate'), micro: true },
  ];
}
export { sim };
