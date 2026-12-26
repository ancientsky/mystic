// Browser-side presenters of the national campaigns (docs/NATIONAL_CAMPAIGN.md). Loaded lazily with a campaign.
import { playEpilogue } from '../../campaign/epilogue.js';
import { T } from '../kit/dom.js';
import { card } from '../campaign/present.js';
import { createStage } from './stage.js';
import { nationalHud, globalHistoryHud } from './hud.js';
import { runTaiwanSetup, runHistorySetup } from './setup.js';
import { showNationalDebrief, ordersBody } from './debrief.js';

import { setWords } from './words.js';
/** Drop the wording overrides of a non-Taiwan game (the abroad campaign's Phase 1). */
export const clearWords = () => setWords(null);
export { createStage, nationalHud, globalHistoryHud, runTaiwanSetup, runHistorySetup, showNationalDebrief };

/** The `ui` object the plugins take: stage, HUD parts, the orders card and the debrief. */
export function presenters(app, { kind, stage, national = true, replay }) {
  return {
    stage,
    hud: (model) => (national ? nationalHud({ model, stage }) : globalHistoryHud({ model, stage })),
    orders: (ctx, model) => card(app, { kicker: T(`${kind}.orders.kicker`), title: T(`${kind}.orders.title`), body: ordersBody(model), size: 'lg', class: 'nd-orders', actions: [{ id: 'ok', labelKey: `${kind}.orders.begin`, primary: true, icon: 'play' }] }),
    // easter eggs (Taiwan only; optional): the data loads on demand, the runner never blocks
    eggs: kind === 'taiwan' ? (ctx, o) => {
      let runner = null; let dead = false;
      Promise.all([import('../campaign/eggs.js'), import('../../data/taiwan/events-light/eggs.js'), import('../../data/taiwan/events-alert/index.js').catch(() => null)]).then(([R, D, A]) => { if (!dead) runner = R.createEggRunner(app, ctx, { ...o, eggs: D.TW_EASTER_EGGS, cues: A?.ALERT_CUES || null }); }).catch((e) => console.warn('[taiwan] eggs', e));
      return { onDay: (v) => runner?.onDay(v), onEvents: (evs) => runner?.onEvents?.(evs), destroy: () => { dead = true; runner?.destroy(); } };
    } : null,
    debrief: async (ctx, model) => { await playEpilogue(app, model, { year: model.year, lat: model.origin?.lat, lon: model.origin?.lon }); return showNationalDebrief(app, model, { replay }); },
  };
}

/**
 * A plugin that only takes the player back to the campaign list: returned when the setup screen is cancelled
 * (the registry has no pre-start hook, so the setup runs inside create()). Nothing is saved.
 */
export function abortPlugin(app, id) {
  let off = null;
  const leave = () => { off?.(); off = null; Promise.resolve(app.quitToTitle()).then(async () => { try { (await import('../campaign/select.js')).openCampaignSelect(app); } catch { /* the title is fine */ } }); };
  off = app.bus.on('session:start', () => setTimeout(leave, 0));
  return {
    id, ownsEnding: true, briefing: false, config: { scenarioId: Object.keys(app.sim?.SCENARIOS || { sarsx: 1 })[0] },
    hud: { situation: false, objectives: false, context: false, saved: false },
    onStart(ctx) { try { ctx.clock.pause('setup'); } catch { /* ignore */ } },
    serialize: () => ({ skip: () => {} }),             // not storable: no autosave of an aborted start
    destroy() { off?.(); },
  };
}
