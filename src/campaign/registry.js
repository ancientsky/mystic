// Campaign registry (docs/CAMPAIGN_API.md §1). Pure: no DOM, no imports of content packs.
const ID = /^[a-z0-9-]{2,24}$/;
const ACCENTS = new Set(['cyan', 'amber', 'red', 'green', 'violet']);
const defs = new Map();
const listeners = new Set();

/**
 * Register (or replace) a campaign definition. Returns the stored, frozen definition.
 * { id, order, status: 'ready'|'coming', titleKey, taglineKey, descKey, metaKey?, accent?, glyph?, options?, create? }
 */
export function registerCampaign(def) {
  if (!def || typeof def !== 'object' || !ID.test(String(def.id))) throw new Error('campaign.bad_id');
  const status = def.status === 'ready' && typeof def.create === 'function' ? 'ready' : 'coming';
  const clean = Object.freeze({
    id: def.id, order: Number.isFinite(def.order) ? def.order : 100, status,
    titleKey: String(def.titleKey || `campaign.${def.id}.title`), taglineKey: String(def.taglineKey || `campaign.${def.id}.tagline`),
    descKey: String(def.descKey || `campaign.${def.id}.desc`), metaKey: def.metaKey ? String(def.metaKey) : null,
    accent: ACCENTS.has(def.accent) ? def.accent : 'cyan', glyph: typeof def.glyph === 'string' ? def.glyph : 'globe',
    options: Array.isArray(def.options) ? def.options.slice(0, 6) : [],
    plain: def.plain === true,                       // the ordinary game: opens the standard new-game wizard
    create: status === 'ready' ? def.create : null,
  });
  defs.set(clean.id, clean);
  for (const fn of [...listeners]) { try { fn(clean); } catch (e) { console.error(e); } }
  return clean;
}
export function getCampaign(id) { return defs.get(id) || null; }
export function listCampaigns() { return [...defs.values()].sort((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1)); }
export function onCampaignRegistered(fn) { listeners.add(fn); return () => listeners.delete(fn); }
/** Tests only. */
export function clearCampaigns() { defs.clear(); }
