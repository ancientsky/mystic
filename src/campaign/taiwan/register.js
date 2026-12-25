// 「指揮中心」 Taiwan Command: registration (docs/CAMPAIGN_API.md §1, docs/NATIONAL_CAMPAIGN.md).
// Evaluated when the campaign list is opened; the Taiwan packs (≈ 1 MB of trilingual text) load only in create().
import { registerCampaign } from '../registry.js';
import { registerStrings } from '../loc.js';
import { TAIWAN_CARD } from './strings-card.js';

registerStrings(TAIWAN_CARD);

async function create(app, { seed, options = {}, state }) {
  const [S, P, W, STR, UI, PROFILES] = await Promise.all([import('./scenarios.js'), import('./plugin.js'), import('./world.js'), import('./strings.js'), import('../../ui/national/index.js'), import('../../data/taiwan/events-regional/profiles.js')]);
  registerStrings(STR.NATIONAL_STRINGS); registerStrings(STR.TAIWAN_STRINGS);
  const { tw, world } = await W.taiwanWorldFor(app);
  const stage = UI.createStage(app, { national: true, aliases: W.countyAliases(tw) });
  let setup = state?.setup && S.scenarioById(state.setup.scenario) ? P.cleanSetup(state.setup) : P.cleanSetup(options);
  if (!setup.scenario) {
    // no pre-start hook in the registry: the posting and scenario screens run here, over the theatre table
    await stage.enter({ seconds: 0 }); stage.setupPose();
    await app.ui.curtain(false);
    const pick = await UI.runTaiwanSetup(app, { stage, initial: { posting: options.posting },
      data: { scenarios: S.SCENARIOS, postings: S.POSTINGS, profiles: PROFILES.REGION_PROFILES, spans: P.SPAN, casePlan: (s) => Math.min(3, (s.caseFiles || []).length + 1) } });
    await app.ui.curtain(true);
    if (!pick) { stage.destroy(); return UI.abortPlugin(app, 'taiwan'); }
    setup = P.cleanSetup(pick);
    options.scenario = setup.scenario; options.posting = setup.posting;        // kept in the save's campaign block
  }
  const built = await S.buildTaiwanContent({ scenarioId: setup.scenario, posting: setup.posting });
  registerStrings(built.strings);
  // Meme Mode (非正史, TAIWAN_BIBLE §5.7): an explicit opt-in, remembered in the campaign options so that a restored
  // run attaches the same definitions again. Never ranked.
  const meme = options.meme === 'on' || options.meme === true;
  if (meme) {
    try {
      const LT = await import('../../data/taiwan/events-light/index.js');
      const pack = LT.twMemePack(); registerStrings(pack.locales);
      built.config = LT.withTaiwanMemeMode(built.config, pack);
      built.content = { ...built.content, extraEvents: [...(built.content.extraEvents || []), ...pack.defs] };
      built.meme = true; built.memeDesc = LT.TW_MEME_MUTATOR?.desc || null;
    } catch (e) { console.warn('[taiwan] meme pack unavailable', e); }
  }
  if (state) await stage.preload();
  const ui = UI.presenters(app, { kind: 'taiwan', stage, national: true, replay: { id: 'taiwan', options: { scenario: setup.scenario, posting: setup.posting, ...(meme ? { meme: 'on' } : {}) } } });
  return P.createTaiwanPlugin({ built, seed, state, ui, world });
}

/** Pre-start step (CAMPAIGN_API §1 `setup`): posting and scenario, over the theatre table. null = backed out. */
async function setup(app, { options = {} } = {}) {
  const [S, P, W, STR, UI, PROFILES] = await Promise.all([import('./scenarios.js'), import('./plugin.js'), import('./world.js'), import('./strings.js'), import('../../ui/national/index.js'), import('../../data/taiwan/events-regional/profiles.js')]);
  registerStrings(STR.NATIONAL_STRINGS); registerStrings(STR.TAIWAN_STRINGS);
  if (P.cleanSetup(options).scenario) return {};
  const { tw } = await W.taiwanWorldFor(app);
  const stage = UI.createStage(app, { national: true, aliases: W.countyAliases(tw) });
  await stage.enter({ seconds: 0 }); stage.setupPose();
  const pick = await UI.runTaiwanSetup(app, { stage, initial: { posting: options.posting },
    data: { scenarios: S.SCENARIOS, postings: S.POSTINGS, profiles: PROFILES.REGION_PROFILES, spans: P.SPAN, casePlan: (s) => Math.min(3, (s.caseFiles || []).length + 1) } });
  if (!pick) { stage.destroy(); return null; }       // leaves the theatre: the select screen gets its globe back
  const clean = P.cleanSetup(pick);
  return { scenario: clean.scenario, posting: clean.posting };
}

registerCampaign({ id: 'taiwan', order: 40, status: 'ready', accent: 'green', glyph: 'shield', titleKey: 'taiwan.card.title', taglineKey: 'taiwan.card.tagline', descKey: 'taiwan.card.desc', metaKey: 'taiwan.card.meta', setup, create,
  options: [{ id: 'meme', kind: 'choice', labelKey: 'taiwan.opt.meme', when: (app) => !!app.meta?.meme?.unlocked?.(), values: [{ id: 'off', labelKey: 'taiwan.opt.meme.off' }, { id: 'on', labelKey: 'taiwan.opt.meme.on' }] }] });
