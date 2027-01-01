// The entries the headless meter plays without a browser (docs/PACING.md). All six modes, the campaign abroad in both
// phases: each one is the real plugin on the real engine, with the controller's gate, tools and mode table.
//   global                       the engine with its event pack (meter.mjs)
//   unknown, phantom             the real campaign host, start to finish
//   taiwan, history, abroad1/2   the real plugin on the session harness
// A seed also picks the scenario where a mode has several, so a matrix over seeds covers them.
import * as sim from '../../src/sim/index.js';
import { readFileSync } from 'node:fs';
import { sensibleBot } from '../sim/bot.mjs';
import { worlds, nationalBot, globalBot } from '../campaign-tw/harness.mjs';
import { koreaWorld } from '../sim/koreaworld.mjs';
import { runMeter } from './meter.mjs';
import { meterHosted, meterSession } from './story-meter.mjs';
import { GLOBAL_EVENTS } from '../../src/data/events/index.js';

export const MODES = ['global', 'taiwan', 'unknown', 'phantom', 'history', 'abroad1', 'abroad2'];
export const HISTORY = ['camp.flu1918', 'camp.flu1957', 'camp.h1n12009', 'camp.tw.sars2003', 'camp.tw.dengue.2015', 'camp.tw.covid.2021', 'camp.merskorea2015'];
const geo = JSON.parse(readFileSync(new URL('../../assets/geo/taiwan.json', import.meta.url), 'utf8'));
const still = { pick: (open) => open.at(-1) };          // gives no orders, answers what is put to it with the last option
const handed = new Map();                               // seed → the hand-over of its phase 1, for phase 2

/** play(id, { seed, mode, reader, director, idle, minutes }) → director.stats() + { finished, days } */
export async function play(id, { seed = 1, mode = 'standard', reader = 'steady', director = true, idle = false, minutes = 30 } = {}) {
  const o = { kind: id, seed, mode, reader, director, minutes }; const { base, world: tw } = await worlds();
  if (id === 'global') return runMeter({ ...o, world: base, makeConfig: (s) => ({ scenarioId: 'sarsx', seed: s, extraEvents: GLOBAL_EVENTS }), bot: idle ? null : () => sensibleBot() });
  if (id === 'unknown' || id === 'phantom') return meterHosted(id, o);
  if (id === 'taiwan') {
    const { buildTaiwanContent, SCENARIOS } = await import('../../src/campaign/taiwan/scenarios.js'); const { createTaiwanPlugin } = await import('../../src/campaign/taiwan/plugin.js');
    const built = await buildTaiwanContent({ scenarioId: SCENARIOS[seed % SCENARIOS.length].id, posting: 'central' });
    return meterSession(createTaiwanPlugin({ built, seed: `p${seed}`, world: tw }), tw, { ...o, bot: idle ? still : nationalBot() });
  }
  if (id === 'history') {
    const { buildHistoryContent, loadCaseFile } = await import('../../src/campaign/history/catalog.js'); const { createHistoryPlugin } = await import('../../src/campaign/history/plugin.js');
    const which = HISTORY[seed % HISTORY.length]; const kr = which === 'camp.merskorea2015'; const nat = kr || /^camp\.tw\./.test(which); const nw = kr ? await koreaWorld() : tw; const built = await buildHistoryContent(which);
    return meterSession(createHistoryPlugin({ built, seed: `h${seed}`, world: nat ? nw : null, loadCase: loadCaseFile }), nat ? nw : base, { ...o, bot: idle ? still : nat ? nationalBot() : globalBot() });
  }
  const E = await import('../../src/campaign/abroad/engine.js'); const P = await import('../../src/campaign/abroad/plugin.js'); const { composeTaiwan } = await import('../../src/campaign/taiwan/world.js');
  const { loadAll } = await import('../../src/data/abroad/index.js'); const { POLICY } = await import('../campaign-abroad/policies.mjs');
  const all = (await loadAll()).flatMap((c) => c.scenarios); const sc = all[seed % all.length];
  if (id === 'abroad1' || !handed.has(seed)) {
    const world = E.focusWorld(sim, base, sc.cc); const desk = sc.desks[seed % sc.desks.length].id; let carry = null;
    const plugin = P.createAbroadPlugin({ sc, desk, p1: E.buildPhase1(sc, { desk }), seed: `a${seed}`, state: null, world, scoreAbilities: () => ({}), cleanCarry: (c) => E.cleanCarry(sim, c), onHandoff: (c) => { carry = c; } });
    const s = await meterSession(plugin, world, { ...o, kind: 'abroad', minutes: Infinity, bot: idle ? POLICY.passive() : POLICY.typical() });
    if (!carry) throw new Error(`${sc.id}: phase 1 never handed over`);
    handed.set(seed, E.cleanCarry(sim, JSON.parse(JSON.stringify(carry)))); if (id === 'abroad1') return s;
  }
  const carry = handed.get(seed); const world = composeTaiwan(sim, sc.cc === 'sg' ? E.baseWithExtras(sim, base) : base, geo).world;
  const plugin = P.createArrivalPlugin({ sc, carry, built: await E.buildPhase2(carry, sc), seed: `b${seed}`, state: null, world });
  return meterSession(plugin, world, { ...o, kind: 'abroad', bot: idle ? still : nationalBot() });
}
export { sim };
