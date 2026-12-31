// 「歷史重演」 History: registration (docs/CAMPAIGN_API.md §1, docs/NATIONAL_CAMPAIGN.md).
// The history pack loads when the card is started; a campaign's own text (HISTORY_TEXT) is merged on start.
import { registerCampaign } from '../registry.js';
import { registerStrings } from '../loc.js';
import { HISTORY_CARD } from './strings-card.js';

registerStrings(HISTORY_CARD);

async function create(app, { seed, options = {}, state }) {
  const [C, P, STR, UI, TS] = await Promise.all([import('./catalog.js'), import('./plugin.js'), import('./strings.js'), import('../../ui/national/index.js'), import('../taiwan/strings.js')]);
  registerStrings(TS.NATIONAL_STRINGS); registerStrings(STR.HISTORY_STRINGS);
  const pack = await C.loadHistoryPack();
  const playable = (id) => pack.campaigns.some((c) => c.id === id && c.status === 'playable');
  let id = playable(state?.campaign) ? state.campaign : playable(options.campaign) ? options.campaign : null;
  if (!id) {
    const rows = C.catalogOf(pack.campaigns);
    const w = app.world;
    const focus = (r) => { const n = w && r.origin.country != null ? w.countries[w.byId[r.origin.country]] : null; if (n) app.renderer?.flyTo?.({ lat: n.lat, lon: n.lon, distance: 2.5, seconds: app.settings.isReducedMotion?.() ? 0.01 : 1.8 }); };
    await app.ui.curtain(false);
    const pick = await UI.runHistorySetup(app, { rows, initial: options.campaign, focus });
    await app.ui.curtain(true);
    if (!pick) return UI.abortPlugin(app, 'history');
    id = pick.campaign; options.campaign = id;
  }
  const built = await C.buildHistoryContent(id);
  registerStrings(built.strings);
  const national = built.campaign.sim.mode === 'national';
  const taiwan = national && built.campaign.sim.home === 'TWN';
  let world = null; let stage; let words = null;
  if (national && !taiwan) {
    // a country other than Taiwan: its regions on the globe, and wording that names no Taiwanese institution (SIM_API §17.1)
    const [E, A, AP] = await Promise.all([import('../abroad/engine.js'), import('../abroad/strings.js'), import('../abroad/plugin.js')]);
    registerStrings(A.ABROAD_STRINGS); words = AP.WORDS;
    world = E.focusWorld(app.sim, app.world, C.focusOf(built.campaign));
    stage = UI.createStage(app, { national: false });
  } else if (national) {
    const W = await import('../taiwan/world.js');
    const hit = await W.taiwanWorldFor(app); world = hit.world;
    stage = UI.createStage(app, { national: true, aliases: W.countyAliases(hit.tw) });
  } else stage = UI.createStage(app, { national: false });
  if (state && taiwan) await stage.preload();
  const ui = UI.presenters(app, { kind: 'history', stage, national, replay: { id: 'history', options: { campaign: id } } });
  if (words) ui.destroy = () => UI.clearWords();
  return P.createHistoryPlugin({ built, seed, state, ui, world, words, loadCase: C.loadCaseFile });
}

/** Pre-start step (CAMPAIGN_API §1 `setup`): choose the campaign over the select screen. null = backed out. */
async function setup(app, { options = {} } = {}) {
  const [C, STR, UI, TS] = await Promise.all([import('./catalog.js'), import('./strings.js'), import('../../ui/national/index.js'), import('../taiwan/strings.js')]);
  registerStrings(TS.NATIONAL_STRINGS); registerStrings(STR.HISTORY_STRINGS);
  const pack = await C.loadHistoryPack();
  if (pack.campaigns.some((c) => c.id === options.campaign && c.status === 'playable')) return {};
  const w = app.world;
  const focus = (r) => { const n = w && r.origin.country != null ? w.countries[w.byId[r.origin.country]] : null; if (n) app.renderer?.flyTo?.({ lat: n.lat, lon: n.lon, distance: 2.5, seconds: app.settings.isReducedMotion?.() ? 0.01 : 1.8 }); };
  const pick = await UI.runHistorySetup(app, { rows: C.catalogOf(pack.campaigns), initial: options.campaign, focus });
  return pick ? { campaign: pick.campaign } : null;
}

registerCampaign({ id: 'history', order: 50, status: 'ready', accent: 'red', glyph: 'book', titleKey: 'history.card.title', taglineKey: 'history.card.tagline', descKey: 'history.card.desc', metaKey: 'history.card.meta', setup, create });
