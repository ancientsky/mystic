// What a campaign lends to a case it hosts: the campaign's own year, and one line that explains whose eyes the player borrows.
const REGIONS = [['taipei', '台北區管制中心'], ['north', '北區管制中心'], ['central', '中區管制中心'], ['south', '南區管制中心'], ['kaoping', '高屏區管制中心'], ['east', '東區管制中心']];
/** The regional centre named in the case's point of view, or null (health bureaus, airports without a centre, joint teams). */
export const regionOf = (cf) => REGIONS.find(([, name]) => cf.pov?.zh?.includes(name))?.[0] ?? null;

const yearOn = (startISO, day) => { const t = Date.parse(`${startISO}T00:00:00Z`); return Number.isFinite(t) && Number.isFinite(day) ? new Date(t + day * 86400000).getUTCFullYear() : null; };

/**
 * → { year, bridge } where bridge is null or { key, region } (codex.<key>, codex.cf.region.<region>).
 * Only invented present-day frontline cases follow the campaign's calendar: a historical case keeps its year, and the
 * mystery chapters are written for their campaign. The case's own look and sound stay with cf.era.
 */
export function hostView(app, cf, embedded) {
  const own = { year: cf.era.year, bridge: null };
  if (!embedded || cf.kind !== 'frontline' || cf.era.year < 2026) return own;
  try {
    const view = app.game?.view?.(); const year = view ? yearOn(view.startISO, view.day) : null; if (!year || year < 2026) return own;
    const posting = String(app.game.campaign?.()?.config?.campaign?.options?.posting ?? '');
    const region = regionOf(cf); const home = !!region && posting === `tw_${region}`;
    return { year, bridge: { key: home ? 'cf.bridge.home' : region ? 'cf.bridge.region' : 'cf.bridge.front', region } };
  } catch (e) { console.warn('[casefile] host', e); return own; }
}
