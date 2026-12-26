// 「境外起源」 Origin Abroad: registration (docs/CAMPAIGN_API.md §1, docs/ABROAD_INTEGRATION.md).
// Evaluated when the campaign list is opened; the country packs load only for the country that is played.
// One campaign id, two sessions: options.phase 1 (abroad, focus engine) → options.phase 2 (Taiwan Command from the
// handoff, options.carry). The carry is validated every time it comes back from the options or from a save.
import { registerCampaign } from '../registry.js';
import { registerStrings } from '../loc.js';
import { ABROAD_CARD } from './strings-card.js';
import { ABROAD_ENDINGS } from './manifest.js';

registerStrings(ABROAD_CARD);

const extended = new WeakMap();                    // base world → base world + the countries the packs add (Singapore)
const load = () => Promise.all([import('../../data/abroad/index.js'), import('./engine.js'), import('./plugin.js'), import('./strings.js'), import('../taiwan/strings.js'), import('../../ui/national/index.js'), import('../../ui/national/abroad.js')]);
let modeRegistered = false;
function registerMode(app) {
  if (modeRegistered || typeof app.meta?.registerMode !== 'function') return;
  try { app.meta.registerMode({ id: 'abroad', endings: ABROAD_ENDINGS.map((e) => ({ id: e.id, title: e.title })) }); modeRegistered = true; } catch (e) { console.warn('[abroad] meta mode', e); }
}

async function create(app, { seed, options = {}, state }) {
  const [D, E, P, STR, TS, UI, AUI] = await load();
  registerStrings(TS.NATIONAL_STRINGS); registerStrings(TS.TAIWAN_STRINGS); registerStrings(STR.ABROAD_STRINGS);
  registerMode(app);
  const sim = app.sim;
  // ---- Phase 2: Taiwan Command from the handoff
  const carry = options.phase === 2 || state?.phase === 2 ? E.cleanCarry(sim, options.carry) : null;
  if (carry) {
    const sc = await D.loadScenario(carry.scenarioId);
    if (!sc) return UI.abortPlugin(app, 'abroad');
    const W = await import('../taiwan/world.js');
    let hit;
    if (sc.cc === 'sg') {                                // the receiving world needs the origin country too
      let base = extended.get(app.world); if (!base) { base = E.baseWithExtras(sim, app.world); extended.set(app.world, base); }
      let geo = null; try { geo = await W.loadTaiwanGeo(); } catch { /* nodes are then built without the geometry check */ }
      hit = W.composeTaiwan(sim, base, geo);
    } else hit = await W.taiwanWorldFor(app);
    const built = await E.buildPhase2(carry, sc);
    registerStrings(built.strings);
    { const s = E.buildPhase1(sc, { desk: carry.desk }).strings; registerStrings(s); }      // desk, gauge and agent names for the debrief
    const stage = UI.createStage(app, { national: true, aliases: W.countyAliases(hit.tw) });
    if (state) await stage.preload();
    const ui = UI.presenters(app, { kind: 'taiwan', stage, national: true, replay: { id: 'abroad', options: { scenario: sc.id, desk: carry.desk } } });
    ui.arrival = (ctx, hv) => AUI.showArrival(app, hv);
    options.phase = 2; options.carry = carry; options.scenario = sc.id;
    return P.createArrivalPlugin({ sc, carry, built, seed, state, ui, world: hit.world });
  }
  if (options.phase === 2 || state?.phase === 2) return UI.abortPlugin(app, 'abroad');     // a Phase-2 save whose handoff does not validate
  // ---- Phase 1: the other country
  let scenarioId = state?.scenarioId || options.scenario; let desk = state?.desk || options.desk || null;
  let sc = typeof scenarioId === 'string' ? await D.loadScenario(scenarioId) : null;
  if (!sc) {
    // no pre-start pick came with the options (direct start): run the picker here
    await app.ui.curtain(false);
    const pick = await AUI.runAbroadSetup(app, { data: D, initial: {} });
    await app.ui.curtain(true);
    if (!pick) return UI.abortPlugin(app, 'abroad');
    sc = await D.loadScenario(pick.scenario); desk = pick.desk;
  }
  if (!sc.desks.some((d) => d.id === desk)) desk = sc.desks[0].id;
  options.phase = 1; options.scenario = sc.id; options.desk = desk; delete options.carry;
  const world = E.focusWorld(sim, app.world, sc.cc);
  const p1 = E.buildPhase1(sc, { desk });
  registerStrings(p1.strings);
  const stage = UI.createStage(app, { national: false });
  const countyName = AUI.countyNamer(app);               // loads the Taiwan table in the background, long before the handoff
  const ui = {
    stage, hud: (model) => UI.nationalHud({ model, stage }),
    orders: (ctx, model) => AUI.showOrders(app, model),
    ending: (ctx, hv) => AUI.showEndingAbroad(app, hv),
    handoff: (ctx, hv) => AUI.showHandoff(app, hv, { countyName }),
    destroy: () => UI.clearWords?.(),
  };
  // the career's own scoring, handed in so that the single result at the end covers this phase too
  const scoreAbilities = (summary, o) => app.meta?.abilities?.score?.(summary, o) ?? null;
  return P.createAbroadPlugin({ sc, desk, p1, seed, state, ui, world, scoreAbilities, cineFits: (cue) => app.cine?.fits?.('abroad', cue) ?? false, cleanCarry: (c) => E.cleanCarry(sim, c) });
}

/** Pre-start step (CAMPAIGN_API §1 `setup`): country → scenario → desk. null = backed out. */
async function setup(app, { options = {} } = {}) {
  const [D, , , STR, TS, , AUI] = await load();
  registerStrings(TS.NATIONAL_STRINGS); registerStrings(STR.ABROAD_STRINGS);
  if (options.phase === 2 && options.carry) return {};
  if (typeof options.scenario === 'string' && D.countryOfScenario(options.scenario)) return {};
  const pick = await AUI.runAbroadSetup(app, { data: D, initial: {} });
  return pick ? { phase: 1, scenario: pick.scenario, desk: pick.desk } : null;
}

registerCampaign({ id: 'abroad', order: 60, status: 'ready', accent: 'amber', glyph: 'plane', titleKey: 'abroad.card.title', taglineKey: 'abroad.card.tagline', descKey: 'abroad.card.desc', metaKey: 'abroad.card.meta', setup, create });
