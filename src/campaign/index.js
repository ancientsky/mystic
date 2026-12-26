// Built-in campaign registrations and the list of campaign modules (docs/CAMPAIGN_API.md §1).
// Imported lazily: by the title screen's campaign-select entry and by the controller when a campaign is started or a
// campaign save is restored. Content packs are imported only when a campaign is actually created.
import './strings.js';
import { registerCampaign, getCampaign, listCampaigns, onCampaignRegistered } from './registry.js';

/**
 * Modules that register further campaigns. Each entry is a thunk returning a dynamic import; the module calls
 * registerCampaign() itself when it is evaluated. A module that fails to load is logged and skipped: its card stays
 * in the "coming" state.                                   e.g.  () => import('./taiwan/index.js'),
 */
export const CAMPAIGN_MODULES = [
  () => import('./taiwan/register.js'),
  () => import('./history/register.js'),
  () => import('./abroad/register.js'),
];

registerCampaign({ id: 'global', order: 10, status: 'ready', plain: true, accent: 'cyan', glyph: 'globe', metaKey: 'campaign.global.meta', create: async () => null });
registerCampaign({
  id: 'unknown', order: 20, status: 'ready', accent: 'amber', glyph: 'search', metaKey: 'campaign.unknown.meta',
  create: async (app, o) => (await import('./mystery.js')).createMysteryCampaign(app, o),
});
registerCampaign({
  id: 'phantom', order: 30, status: 'ready', accent: 'violet', glyph: 'radar', metaKey: 'campaign.phantom.meta',
  options: [{ id: 'mode', kind: 'choice', labelKey: 'campaign.opt.mode', values: [{ id: 'global', labelKey: 'campaign.opt.mode.global' }, { id: 'national', labelKey: 'campaign.opt.mode.national' }] }],
  create: async (app, o) => (await import('./cyber.js')).createCyberCampaign(app, o),
});
// reserved slots: registering the same id again (from a module in CAMPAIGN_MODULES) replaces the placeholder
registerCampaign({ id: 'taiwan', order: 40, status: 'coming', accent: 'green', glyph: 'shield', metaKey: 'campaign.taiwan.meta' });
registerCampaign({ id: 'history', order: 50, status: 'coming', accent: 'red', glyph: 'book', metaKey: 'campaign.history.meta' });

let loading = null;
/** Load every module in CAMPAIGN_MODULES once. Never rejects. */
export function loadCampaigns() {
  loading ||= Promise.all(CAMPAIGN_MODULES.map((thunk) => Promise.resolve().then(thunk).catch((e) => { console.warn('[campaign] module failed to load', e); }))).then(() => listCampaigns());
  return loading;
}
export { registerCampaign, getCampaign, listCampaigns, onCampaignRegistered };
