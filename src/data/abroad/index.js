// Abroad pack: one catalogue over the two halves (docs/ABROAD_INTEGRATION.md).
//   Pack A (jp, kr, ph; shared-a.js) and pack B (sg, us, uk; shared-b.js) were written in parallel with different
//   field names. This module loads one country at a time and returns every scenario in ONE adapter shape, so that the
//   campaign plugin (src/campaign/abroad/**) never looks at a pack directly. Ids are the packs' own and stay stable.
// Pure data and pure functions: no DOM, no engine import (the engine module is passed in where it is needed).
import { SIZE, TUNE, POLICY_BAND, sizeBand, endingFits } from './scale.js';
import { DATES, storyDate, inWindow, seasonOf } from './dates.js';

const L = (zh, en, ja) => ({ zh, en, ja });
const LOCALES = { zh: 'zh-TW', en: 'en', ja: 'ja' };
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// ---- the six countries (static: shown before any pack text is loaded) ----------------------------------------------
/**
 * governance: the engine's governance model for the focus game (SIM_API §17.1).
 *   jp request   — the special measures act works by request
 *   kr central   — one national agency directs the response
 *   ph devolved  — health services are devolved to local government units
 *   sg citystate — one tier, orders in force the same day (single unit)
 *   us federal   — the centre recommends, the states decide
 *   uk devolved  — four nations with their own health departments
 */
export const AB_COUNTRIES = Object.freeze([
  { cc: 'jp', iso3: 'JPN', pack: 'a', governance: 'request', scenarios: 4, lat: 36.2, lon: 138.2, name: L('日本', 'Japan', '日本') },
  { cc: 'kr', iso3: 'KOR', pack: 'a', governance: 'central', scenarios: 3, lat: 36.4, lon: 127.9, name: L('韓國', 'South Korea', '韓国') },
  { cc: 'ph', iso3: 'PHL', pack: 'a', governance: 'devolved', scenarios: 3, lat: 12.8, lon: 122.6, name: L('菲律賓', 'Philippines', 'フィリピン') },
  { cc: 'sg', iso3: 'SGP', pack: 'b', governance: 'citystate', scenarios: 3, lat: 1.35, lon: 103.82, name: L('新加坡', 'Singapore', 'シンガポール') },
  { cc: 'us', iso3: 'USA', pack: 'b', governance: 'federal', scenarios: 3, lat: 41.5, lon: -93.5, name: L('美國', 'United States', '米国') },
  { cc: 'uk', iso3: 'GBR', pack: 'b', governance: 'devolved', scenarios: 3, lat: 53.5, lon: -2.2, name: L('英國', 'United Kingdom', '英国') },
]);
export const AB_COUNTRY = Object.freeze(Object.fromEntries(AB_COUNTRIES.map((c) => [c.cc, c])));
export const AB_SCENARIO_COUNT = AB_COUNTRIES.reduce((n, c) => n + c.scenarios, 0);

/** Scenario id → country code. Pack A ids are `ab.<cc>.<key>`, pack B ids `ab.sc.<cc>_<key>`. */
export function countryOfScenario(id) {
  const m = /^ab\.(jp|kr|ph)\.[a-z0-9_]+$/.exec(String(id)) || /^ab\.sc\.(sg|us|uk)_[a-z0-9_]+$/.exec(String(id));
  return m ? m[1] : null;
}

// ---- focus definitions (SIM_API §17.1 FocusDef) --------------------------------------------------------------------
// Regions are the integrator's: broad blocs sized so that the national game has somewhere to spread to. `codes` are
// the ISO 3166-2 style codes pack A uses in `setting.focus` / `setting.spread`; pack B names its units itself.
const R = (id, zh, en, ja, pop, hubs, adj, extra = {}) => ({ id, name: L(zh, en, ja), pop, hubs, adj, ...extra });
const FOCUS = {
  jp: { id: 'JPN', governance: 'request', regions: [
    R('JP-HKT', '北海道・東北', 'Hokkaido and Tohoku', '北海道・東北', 13.6e6, ['airport', 'fishing'], ['JP-KAN', 'JP-CHB'], { lat: 39.7, lon: 141.0, codes: ['JP-01', 'JP-02', 'JP-03', 'JP-04', 'JP-05', 'JP-06', 'JP-07'] }),
    R('JP-KAN', '關東', 'Kanto', '関東', 43.5e6, ['airport', 'seaport'], ['JP-HKT', 'JP-CHB'], { lat: 35.8, lon: 139.7, codes: ['JP-08', 'JP-09', 'JP-10', 'JP-11', 'JP-12', 'JP-13', 'JP-14'] }),
    R('JP-CHB', '中部・甲信越', 'Chubu and Koshinetsu', '中部・甲信越', 21.0e6, { airport: 0.4, seaport: 0.5 }, ['JP-KAN', 'JP-HKT', 'JP-KNS'], { lat: 36.3, lon: 137.9, codes: ['JP-15', 'JP-16', 'JP-17', 'JP-18', 'JP-19', 'JP-20', 'JP-21', 'JP-22', 'JP-23'] }),
    R('JP-KNS', '近畿', 'Kansai', '近畿', 22.2e6, ['airport', 'seaport'], ['JP-CHB', 'JP-CGS'], { lat: 34.8, lon: 135.6, codes: ['JP-24', 'JP-25', 'JP-26', 'JP-27', 'JP-28', 'JP-29', 'JP-30'] }),
    R('JP-CGS', '中國・四國', 'Chugoku and Shikoku', '中国・四国', 10.8e6, { airport: 0.2, seaport: 0.4, fishing: 0.5 }, ['JP-KNS', 'JP-KYU'], { lat: 34.4, lon: 133.2, codes: ['JP-31', 'JP-32', 'JP-33', 'JP-34', 'JP-35', 'JP-36', 'JP-37', 'JP-38', 'JP-39'] }),
    R('JP-KYU', '九州・沖繩', 'Kyushu and Okinawa', '九州・沖縄', 14.2e6, ['airport', 'seaport', 'fishing'], ['JP-CGS'], { lat: 32.6, lon: 130.9, codes: ['JP-40', 'JP-41', 'JP-42', 'JP-43', 'JP-44', 'JP-45', 'JP-46', 'JP-47'], mix: { 'JP-KAN': 0.15 } }),
  ] },
  kr: { id: 'KOR', governance: 'central', regions: [
    R('KR-CAP', '首都圈', 'Seoul capital area', '首都圏', 26.0e6, ['airport', 'seaport'], ['KR-GW', 'KR-CC'], { lat: 37.5, lon: 127.0, codes: ['KR-11', 'KR-28', 'KR-41'] }),
    R('KR-GW', '江原', 'Gangwon', '江原', 1.5e6, { fishing: 0.5 }, ['KR-CAP', 'KR-CC', 'KR-YN'], { lat: 37.8, lon: 128.3, codes: ['KR-42'] }),
    R('KR-CC', '忠清', 'Chungcheong', '忠清', 5.6e6, { airport: 0.1 }, ['KR-CAP', 'KR-GW', 'KR-HN', 'KR-YN'], { lat: 36.5, lon: 127.2, codes: ['KR-30', 'KR-43', 'KR-44', 'KR-50'] }),
    R('KR-HN', '湖南', 'Honam', '湖南', 5.0e6, { seaport: 0.3, fishing: 0.5 }, ['KR-CC', 'KR-YN'], { lat: 35.3, lon: 126.9, codes: ['KR-29', 'KR-45', 'KR-46'] }),
    R('KR-YN', '嶺南', 'Yeongnam', '嶺南', 12.7e6, ['airport', 'seaport', 'fishing'], ['KR-GW', 'KR-CC', 'KR-HN'], { lat: 35.6, lon: 128.8, codes: ['KR-26', 'KR-27', 'KR-31', 'KR-47', 'KR-48'], mix: { 'KR-CAP': 0.3 } }),
    R('KR-JJ', '濟州', 'Jeju', '済州', 0.7e6, { airport: 0.3, fishing: 0.3 }, [], { lat: 33.4, lon: 126.5, codes: ['KR-49'], mix: { 'KR-CAP': 0.12, 'KR-YN': 0.05 } }),
  ] },
  ph: { id: 'PHL', governance: 'devolved', regions: [
    R('PH-NCR', '馬尼拉大都會', 'Metro Manila', 'マニラ首都圏', 13.5e6, ['airport', 'seaport'], ['PH-NL', 'PH-SL'], { lat: 14.6, lon: 121.0, codes: ['PH-00'], align: 0.25 }),
    R('PH-NL', '呂宋北部與中部', 'Northern and Central Luzon', 'ルソン北部・中部', 24.5e6, { airport: 0.2, fishing: 0.4 }, ['PH-NCR'], { lat: 16.2, lon: 120.9, codes: ['PH-01', 'PH-02', 'PH-03', 'PH-15'], align: 0.5 }),
    R('PH-SL', '呂宋南部與比科爾', 'Southern Luzon and Bicol', 'ルソン南部・ビコール', 26.0e6, { seaport: 0.3, fishing: 0.5 }, ['PH-NCR', 'PH-VIS'], { lat: 13.6, lon: 122.6, codes: ['PH-40', 'PH-41', 'PH-05'], align: 0.55 }),
    R('PH-VIS', '維薩亞斯', 'Visayas', 'ビサヤ', 21.0e6, ['airport', 'seaport', 'fishing'], ['PH-SL', 'PH-MIN'], { lat: 10.7, lon: 123.7, codes: ['PH-06', 'PH-07', 'PH-08'], align: 0.6, mix: { 'PH-NCR': 0.25 } }),
    R('PH-MIN', '民答那峨', 'Mindanao', 'ミンダナオ', 26.5e6, { airport: 0.3, seaport: 0.4, fishing: 0.6 }, ['PH-VIS'], { lat: 7.8, lon: 125.0, codes: ['PH-09', 'PH-10', 'PH-11', 'PH-12', 'PH-13', 'PH-14'], align: 0.7, mix: { 'PH-NCR': 0.2 } }),
  ] },
  // Singapore is not one of the base world's countries: the engine adds it from `country` (withCountry / FocusDef).
  sg: { id: 'SGP', governance: 'citystate',
    country: { like: 'MYS', name: L('新加坡', 'Singapore', 'シンガポール'), pop: 5.9e6, gdp: 400000, income: 1, lat: 1.35, lon: 103.82, urban: 1, ghs: 75, gov: 0.92, trust: 0.75, airPax: 60,
      region: 'southeast_asia', air: { MYS: 0.4, IDN: 0.3, THA: 0.25, CHN: 0.3, JPN: 0.15, TWN: 0.12, PHL: 0.12, AUS: 0.12, GBR: 0.1, USA: 0.1 }, land: { MYS: 0.1 } } },
  us: { id: 'USA', governance: 'federal', regions: [
    R('US-UMW', '上中西部', 'Upper Midwest', '中西部北部', 22e6, { airport: 0.4, coldchain: 0.6 }, ['US-GRL', 'US-PLN'], { lat: 44.5, lon: -90, align: 0.5 }),
    R('US-GRL', '五大湖區', 'Great Lakes', '五大湖', 34e6, ['airport', 'coldchain'], ['US-UMW', 'US-NEA', 'US-SOU', 'US-PLN'], { lat: 41.5, lon: -84.5, align: 0.45 }),
    R('US-PLN', '大平原', 'Great Plains', 'グレートプレーンズ', 14e6, { airport: 0.2, coldchain: 0.4 }, ['US-UMW', 'US-GRL', 'US-MTN', 'US-SOU'], { lat: 41, lon: -99.5, align: 0.85 }),
    R('US-MTN', '洛磯山區', 'Mountain West', '山岳部', 25e6, { airport: 0.4 }, ['US-PLN', 'US-PAC', 'US-SOU'], { lat: 40, lon: -108, align: 0.7 }),
    R('US-SOU', '南部', 'South', '南部', 126e6, ['airport', 'seaport'], ['US-GRL', 'US-PLN', 'US-MTN', 'US-NEA'], { lat: 33, lon: -88, align: 0.85 }),
    R('US-NEA', '東北部', 'Northeast', '北東部', 57e6, ['airport', 'seaport'], ['US-GRL', 'US-SOU'], { lat: 42, lon: -74.5, align: 0.2 }),
    R('US-PAC', '太平洋岸', 'Pacific', '太平洋岸', 53e6, ['airport', 'seaport', 'fishing'], ['US-MTN'], { lat: 38, lon: -121, align: 0.25, mix: { 'US-NEA': 0.3, 'US-SOU': 0.2 } }),
  ] },
  uk: { id: 'GBR', governance: 'devolved', regions: [
    R('UK-ENN', '英格蘭北部', 'North of England', 'イングランド北部', 15.6e6, { airport: 0.5, seaport: 0.4 }, ['UK-ENM', 'UK-SCT'], { lat: 53.9, lon: -1.9, align: 0.4 }),
    R('UK-ENM', '英格蘭中部與東部', 'Midlands and East of England', 'イングランド中部・東部', 17.2e6, { airport: 0.4, seaport: 0.3 }, ['UK-ENN', 'UK-ENS', 'UK-WLS'], { lat: 52.6, lon: -0.9, align: 0.3 }),
    R('UK-ENS', '倫敦與英格蘭南部', 'London and the South of England', 'ロンドン・イングランド南部', 24.2e6, ['airport', 'seaport'], ['UK-ENM', 'UK-WLS'], { lat: 51.4, lon: -0.6, align: 0.2 }),
    R('UK-SCT', '蘇格蘭', 'Scotland', 'スコットランド', 5.5e6, { airport: 0.3, seaport: 0.2, fishing: 0.5 }, ['UK-ENN'], { lat: 56.5, lon: -4, align: 0.8, mix: { 'UK-ENS': 0.2 } }),
    R('UK-WLS', '威爾斯', 'Wales', 'ウェールズ', 3.1e6, { seaport: 0.2 }, ['UK-ENM', 'UK-ENS'], { lat: 52.3, lon: -3.7, align: 0.65 }),
    R('UK-NIR', '北愛爾蘭', 'Northern Ireland', '北アイルランド', 1.9e6, { airport: 0.15, seaport: 0.2 }, [], { lat: 54.7, lon: -6.7, align: 0.7, mix: { 'UK-ENN': 0.08, 'UK-SCT': 0.08, 'UK-ENS': 0.06 } }),
  ] },
};
/** Where a country-wide animal reservoir sits in the focus world (relative size of the human–animal interface). */
const RESERVOIR_NODES = { USA: [{ id: 'US-UMW', w: 3 }, { id: 'US-GRL', w: 1.2 }, { id: 'US-PLN', w: 1.2 }, { id: 'US-MTN', w: 0.8 }, { id: 'US-SOU', w: 0.5 }, { id: 'US-NEA', w: 0.3 }] };
const NO_ENGINE_CATASTROPHE = 1e7;        // Phase 1 is judged by the pack's endings, not by the engine's death ceiling
/** Fit a pack scenario def to the focus world: origin region, reservoir nodes, wording keys. */
/**
 * The ending of the phase abroad: the highest-priority ending whose condition holds **and** whose text fits the size
 * of the outbreak (scale.js). When none does, the pack's fallback if it fits, else the mildest-priority ending that fits.
 */
function pickFitting(endings, fits, holds, fallback) {
  const byPriority = [...endings].sort((a, b) => b.priority - a.priority);
  return byPriority.find((e) => fits(e) && holds(e)) || (fallback && fits(fallback) ? fallback : null) || byPriority.reverse().find(fits) || fallback || endings.at(-1);
}
function fitDef(def, { iso3, originRegion, key, partial, tune = null }) {
  const out = JSON.parse(JSON.stringify(def));
  const body = partial ? (out.over ||= {}) : out;
  body.origins = [[originRegion, null]];
  if (tune) Object.assign(body, tune);                    // story-scale calibration (scale.js)
  body.catDeaths = NO_ENGINE_CATASTROPHE; if (!partial || body.deathRef === undefined) body.deathRef = body.deathRef ?? 50;
  if (Array.isArray(body.processes)) body.processes = body.processes.map((p) => (p.kind === 'reservoir' && Array.isArray(p.nodes) ? { ...p, nodes: p.nodes.flatMap((n) => { const id = typeof n === 'string' ? n : n.id; const w = typeof n === 'string' ? 1 : n.w ?? 1; return id === iso3 && RESERVOIR_NODES[iso3] ? RESERVOIR_NODES[iso3].map((r) => ({ id: r.id, w: r.w * w / 3 })) : [n]; }) } : p));
  Object.assign(body, { nameKey: `abroad.sc.${key}.name`, agentKey: `abroad.sc.${key}.agent`, syndromeKey: `abroad.sc.${key}.syndrome`, descKey: `abroad.sc.${key}.desc` });
  for (const k of ['name', 'agentName', 'syndrome', 'desc']) delete body[k];           // trilingual objects: the keys above carry them
  return out;
}
export const REGION_NOUN = {
  jp: L('都道府縣', 'prefectures', '都道府県'), kr: L('市道', 'cities and provinces', '市道'), ph: L('地方政府', 'local government units', '地方自治体'),
  sg: L('全島', 'the island', '全島'), us: L('各州', 'states', '各州'), uk: L('四個構成國', 'the four nations', '四つの構成国'),
};
const CENTRE = {
  jp: L('政府對策本部', 'Government Headquarters', '政府対策本部'), kr: L('中央防疫對策本部', 'Central Disease Control Headquarters', '中央防疫対策本部'),
  ph: L('衛生部與跨部會工作小組', 'Department of Health and the inter-agency task force', '保健省と省庁間タスクフォース'),
  sg: L('跨部會工作小組', 'Multi-ministry taskforce', '省庁横断タスクフォース'), us: L('州衛生部門', 'State health department', '州保健当局'),
  uk: L('英國衛生安全局', 'UK Health Security Agency', '英国保健安全保障庁'),
};
/** The engine FocusDef of a country (a fresh copy; `codes` is stripped: the engine validates region fields). */
export function focusDef(cc) {
  const f = FOCUS[cc]; if (!f) return null;
  const out = { id: f.id, governance: f.governance, labels: { centre: CENTRE[cc], regionNoun: REGION_NOUN[cc] } };
  if (f.country) out.country = JSON.parse(JSON.stringify(f.country));
  if (f.regions) out.regions = f.regions.map(({ codes: _c, ...r }) => JSON.parse(JSON.stringify(r)));
  return out;
}
/** Region of the focus world for a pack place code (`JP-20`), a pack unit id (`US-UMW`) or nothing (largest region / the country). */
export function regionFor(cc, code) {
  const f = FOCUS[cc]; if (!f) return null;
  if (!f.regions) return f.id;
  const hit = f.regions.find((r) => r.id === code) || f.regions.find((r) => (r.codes || []).includes(code));
  return (hit || [...f.regions].sort((a, b) => b.pop - a.pop)[0]).id;
}
/** Region rows for the HUD and the stage: [{ id, name, lat, lon }]. */
export const regionsOf = (cc) => (FOCUS[cc]?.regions || []).map((r) => ({ id: r.id, name: r.name, lat: r.lat, lon: r.lon }));
/** Singapore for a world that lacks it (the receiving Taiwan world too, so that its row is not dropped at the handoff). */
export const EXTRA_COUNTRIES = Object.freeze({ SGP: FOCUS.sg.country });

// ---- routes: pack kinds → the engine's handoff route kinds (SIM_API §17.3) -------------------------------------------
const ROUTE_KIND = {
  // pack A
  'charter-flight': 'air', 'returning-students': 'air', 'sports-tournament': 'air', 'medical-tourism': 'air', 'concert-tour': 'air', 'holiday-returnees': 'air',
  'migratory-birds': 'mixed', 'eco-tour-and-flyway': 'mixed', 'migrant-fishers': 'fishing', 'cruise-ship': 'sea',
  // pack B
  product: 'product', flight: 'air', transit: 'air', ship: 'sea', medevac: 'air', cargo: 'coldchain', returnees: 'air', delegation: 'air', rotation: 'air',
};
export const engineRoute = (kind) => ROUTE_KIND[kind] || 'mixed';

// ---- small helpers ---------------------------------------------------------------------------------------------------
const NON_SIM_OVERRIDES = new Set(['setting', 'archetype']);
const simOverrides = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !NON_SIM_OVERRIDES.has(k)));
const mergeLocales = (...list) => { const out = { 'zh-TW': {}, en: {}, ja: {} }; for (const l of list) for (const k of Object.keys(out)) Object.assign(out[k], l?.[k] || {}); return out; };
const putTri = (locales, key, tri) => { if (!tri) return key; for (const [s, loc] of Object.entries(LOCALES)) locales[loc][key] = String(tri[s] ?? tri.en ?? ''); return key; };
const dayPlus = (iso, n) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// =====================================================================================================================
// Pack A (Japan, Korea, the Philippines)
// =====================================================================================================================
function adaptA(sc, mod, SA) {
  const cc = sc.cc; const country = AB_COUNTRY[cc];
  const deskRow = (id) => { const d = mod.DESKS.find((x) => x.id === id); return d ? { id: d.id, raw: d.id, level: d.level, name: d.name, institution: d.institution, role: d.role } : { id, raw: id, level: 'national', name: L(id, id, id), institution: null, role: null }; };
  const span = sc.acts.at(-1).days[1];
  const when = DATES[sc.id] || {};
  const originRegion = regionFor(cc, sc.setting.focus?.[0]);
  const meters = mod.METERS.map((m) => ({ id: m.id, init: clamp(m.init + (sc.start.meters?.[m.id] || 0), 0, 100), good: m.good, name: m.name, note: m.note || null }));
  const endings = sc.endings.map((e) => ({ id: e.id, tone: e.tone, outcome: e.outcome, priority: e.priority, when: e.when, title: e.title, text: e.epilogue, taiwan: e.taiwan || null }));
  const fallback = [...endings].sort((a, b) => a.priority - b.priority)[0];
  const festivals = [...new Set(sc.events.map((e) => e.festival).filter(Boolean))];
  return {
    id: sc.id, key: `${cc}_${sc.key}`, cc, iso3: country.iso3, pack: 'a', difficulty: sc.difficulty, mandatory: false, weekly: false,
    title: sc.title, tagline: sc.tagline, synopsis: sc.synopsis, pov: null, year: sc.era.year, startISO: when.start || sc.era.startISO, weekly: false, dates: when,
    place: { name: sc.setting.place, lat: sc.setting.lat, lon: sc.setting.lon }, originRegion,
    desks: sc.desks.map(deskRow), acts: sc.acts.map((a) => ({ n: a.id, from: a.days[0], to: a.days[1], title: a.title, brief: a.brief || null })), span,
    meters, objectives: [], endings, cine: { opening: sc.cine?.opening || null, handoff: when.cine || sc.cine?.handoff || null },
    pathogen: { id: sc.pathogen.id, name: sc.pathogen.name, agentName: sc.pathogen.agentName, syndrome: sc.pathogen.syndrome, desc: sc.pathogen.desc, note: null },
    route: { kind: sc.handoff.route.kind, engineKind: engineRoute(sc.handoff.route.kind), title: when.route?.title || sc.handoff.route.title, text: when.route?.text || sc.handoff.route.text, why: null, port: sc.handoff.entry.port || null },
    taiwan: { scenario: sc.handoff.taiwan.scenario, note: sc.handoff.taiwan.note || null, events: [] },
    start: { funds: sc.start.funds, pc: sc.start.pc, surv: {}, flags: { [SA.ACT_FLAG]: 1, ...Object.fromEntries((sc.start.flags || []).map((f) => [f, 1])) } },
    /** Engine blocks. Built on demand (25 events of trilingual text each). */
    build() {
      const story = SA.toEventDefs(sc.events); const light = SA.toEventDefs(mod.LIGHT || []);
      // light scenes are spaced by the campaign (flag ab.lt.rest) and drawn at low weight
      for (const d of light.defs) { d.weight = (d.weight ?? 0.6) * 0.5; d.when = { all: [{ not: { flag: 'ab.lt.rest' } }, { v: 'detected', op: '==', x: 1 }, ...(d.when?.all || (Array.isArray(d.when) ? d.when : d.when ? [d.when] : []))] }; }
      const scenarioDef = fitDef(SA.toScenarioDef(sc), { iso3: country.iso3, originRegion, key: `${cc}_${sc.key}`, partial: true, tune: TUNE[sc.id] });
      // festival windows by date (dates.js); a festival the table does not know keeps the pack's month
      const calendar = [...(when.fest || []).map((f) => ({ ...f })), ...(mod.CALENDAR || []).filter((f) => festivals.includes(f.id) && !(when.fest || []).some((x) => x.id === f.id)).map((f) => ({ id: f.id, solar: [f.month, 15], before: 14, after: 15, name: f.name }))];
      return { scenarioDef, events: [...story.defs, ...light.defs], locales: mergeLocales(story.locales, light.locales), calendar, extraEndings: [], lightIds: light.defs.map((d) => d.id) };
    },
    cases: sc.scenes.map((s) => ({ def: s, act: s.act || 1 })),
    /** Case File ending effects ({ key, value }) → engine effects. Keys: 'ab.ho.<counter>', 'meter.<id>'. */
    caseEffects(effects) {
      const out = [];
      for (const e of effects || []) {
        if (!e || typeof e.key !== 'string' || !Number.isFinite(e.value)) continue;
        if (e.key.startsWith('meter.')) out.push({ op: 'meter', id: e.key.slice(6), x: e.value });
        else if (/^ab\.[a-z0-9_.]+$/.test(e.key)) out.push({ op: 'flag', name: e.key, x: e.value, add: true });
      }
      return out;
    },
    /** The ending the run earned. `evalCond` evaluates an engine condition against the live game. */
    pickEnding({ evalCond, engineEndingId, band = null, reported = null }) {
      const fits = (e) => !band || endingFits(sc.id, e, band, reported);
      const own = endings.find((e) => e.id === engineEndingId); if (own && fits(own)) return own;
      return pickFitting(endings, fits, (e) => { try { return evalCond(e.when); } catch { return false; } }, fallback);
    },
    /** What Taiwan inherits, in the unified shape. */
    resolve({ flags, meters: m, endingId }) {
      const r = SA.resolveHandoff(sc, { flags, meters: m, endingId });
      const variant = (sc.handoff.variants || []).find((v) => v.id === r.variant) || null;
      const notes = sc.handoff.modifiers.filter((x) => r.applied.includes(x.id) && x.note).map((x) => x.note);
      const ending = sc.endings.find((e) => e.id === endingId);
      return {
        twScenario: r.scenario, arrivalDay: r.arrivalDay, seeds: r.seeds.map((s) => ({ county: s.county, n: s.n })), intel: r.intel,
        meters: { ...r.twMeters }, surv: { ...r.surv }, flags: [...r.flags, `tw.f.ab_${cc}_${sc.key}`], variant: r.variant, variantName: variant?.name || null,
        overrides: simOverrides(r.overrides), notes, applied: r.applied, endingText: ending?.taiwan || null,
        base: { arrivalDay: sc.handoff.base.arrivalDay, seed: sc.handoff.base.seed, intel: sc.handoff.base.intel },
      };
    },
  };
}

// =====================================================================================================================
// Pack B (Singapore, the United States, the United Kingdom)
// =====================================================================================================================
function adaptB(sc, mod, SB, cc) {
  const country = AB_COUNTRY[cc];
  const up = cc.toUpperCase();
  const institutions = mod[`${up}_INSTITUTIONS`] || []; const casefiles = mod[`${up}_CASEFILES`] || []; const lightEvents = mod[`${up}_LIGHT_EVENTS`] || [];
  const LEVEL = { local: 'local', county: 'local', municipal: 'local', state: 'regional', regional: 'regional', devolved: 'regional', tribal: 'regional' };
  const deskId = (raw) => `${sc.key}.${raw}`;
  const desks = sc.desks.map((d) => { const i = institutions.find((x) => x.id === d.institution); return { id: deskId(d.id), raw: d.id, level: LEVEL[i?.level] || 'national', name: d.name, institution: i?.name || null, role: d.mandate }; });
  const deskIds = new Set(sc.desks.map((d) => d.id));
  const speakerOf = (s) => (deskIds.has(s) ? deskId(s) : s === 'desk' ? desks[0].id : s === 'narrator' ? 'command' : s);
  const when = DATES[sc.id] || {};
  const span = when.span || sc.start.maxDays;
  const acts = sc.acts.map((a, i) => ({ n: a.n, from: a.day, to: sc.acts[i + 1]?.day ?? span, title: a.title, brief: null }));
  const originRegion = regionFor(cc, sc.origin.unit);
  const meters = SB.AB_METERS.map((m) => ({ id: m.id, init: clamp(m.init + (sc.start.meters?.[m.id] || 0), 0, 100), good: m.good, name: m.name, note: null }));
  const endings = sc.endings.map((e) => ({ id: e.id, tone: e.tone, outcome: null, priority: e.priority, when: e.when, title: e.title, text: e.text, taiwan: sc.handoff.endings?.[e.id]?.text || null }));
  const sf = SB.startFlags(sc);
  const startFlags = Object.fromEntries(Object.entries(sf).filter(([k]) => !k.startsWith('ab.m.')));
  const d0 = sc.pathogen.def;
  return {
    id: sc.id, key: sc.key, cc, iso3: country.iso3, pack: 'b', difficulty: sc.difficulty, mandatory: !!sc.mandatory, weekly: sc.timescale?.unit === 'week',
    title: sc.title, tagline: sc.tagline, synopsis: sc.synopsis, pov: sc.pov, year: Number(String(when.start || sc.start.iso).slice(0, 4)), startISO: when.start || sc.start.iso, dates: when,
    place: { name: sc.origin.place, lat: sc.origin.lat, lon: sc.origin.lon }, originRegion,
    desks, acts, span, meters,
    objectives: sc.objectives.map((o) => ({ id: o.id, text: o.text, rule: o.rule })),
    endings, cine: { opening: null, handoff: null },
    pathogen: { id: d0.id, name: sc.pathogen.name, agentName: d0.agentName || null, syndrome: d0.syndrome || null, desc: d0.desc || null, note: sc.pathogen.note || null },
    route: { kind: sc.handoff.route.kind, engineKind: engineRoute(sc.handoff.route.kind), title: sc.handoff.route.title, text: sc.handoff.route.text, why: sc.handoff.route.why || null, port: null },
    taiwan: { scenario: sc.handoff.taiwan.ruleset, note: sc.handoff.taiwan.briefing || null, events: sc.handoff.taiwan.events || [] },
    start: { funds: sc.start.funds, pc: sc.start.pc, surv: { ...(sc.start.surv || {}) }, flags: startFlags },
    build() {
      const national = true;
      const remap = (list) => list.map((ev) => ({ ...ev, speaker: speakerOf(ev.speaker) }));
      const story = SB.toAbroadEventDefs(remap(sc.events), { focus: country.iso3, national });
      const light = SB.toAbroadEventDefs(remap(lightEvents), { focus: country.iso3, national });
      // the pack names the country as the origin; in the focus world the country is its regions
      const scenarioDef = fitDef(d0, { iso3: country.iso3, originRegion, key: sc.key, partial: !!d0.base && !!d0.over, tune: TUNE[sc.id] });
      return { scenarioDef, events: [...story.defs, ...light.defs], locales: mergeLocales(story.locales, light.locales), calendar: (when.fest || []).map((f) => ({ ...f })), extraEndings: [], lightIds: light.defs.map((d) => d.id) };
    },
    cases: (sc.casefiles || []).map((id) => casefiles.find((c) => c.id === id)).filter(Boolean).map((def) => ({ def, act: def.act || 1 })),
    /** Keys: 'ab.m.<meter>', 'ab.h.<lever>', 'ab.f.<flag>' (flag arithmetic; story flags are set to the value). */
    caseEffects(effects) {
      const out = [];
      for (const e of effects || []) {
        if (!e || typeof e.key !== 'string' || !Number.isFinite(e.value) || !/^ab\.[mhf]\.[a-z0-9_]+$/.test(e.key)) continue;
        out.push(e.key.startsWith('ab.f.') ? { op: 'flag', name: e.key, x: e.value } : { op: 'flag', name: e.key, x: e.value, add: true });
      }
      return out;
    },
    pickEnding({ flags, band = null, reported = null }) {
      const fits = (e) => !band || endingFits(sc.id, e, band, reported);
      return pickFitting(endings, fits, (e) => SB.holds(e.when, flags || {}), endings.at(-1));
    },
    resolve({ flags, endingId }) {
      const r = SB.resolveHandoff(sc, flags || {}, endingId);
      const over = { ...(r.pathogen?.over || {}) };
      return {
        twScenario: r.ruleset, arrivalDay: r.arrivalDay, seeds: r.seeds.filter((s) => s.n > 0).map((s) => ({ county: s.county, n: s.n })),
        intel: clamp(28 + 13 * r.knowledge + Math.round(((flags?.['ab.m.data'] ?? 50) - 50) * 0.3), 0, 100),     // knowledge 0–5 and the data-sharing gauge → 0–100
        meters: { ...r.meters }, surv: { ...r.surv }, flags: r.flags.map((f) => (f.startsWith('tw.f.') ? f : `tw.f.${f}`)), variant: r.variant || null, variantName: null,
        overrides: simOverrides(over), notes: r.notes, applied: sc.handoff.rules.filter((x) => SB.holds(x.when, flags || {})).map((x) => x.id), endingText: sc.handoff.endings?.[endingId]?.text || null,
        knowledge: r.knowledge,
        base: { arrivalDay: sc.handoff.taiwan.base.arrivalDay, seed: sc.handoff.taiwan.base.seeds.reduce((n, s) => n + s.n, 0), intel: 28 },
      };
    },
  };
}

// ---- loading ---------------------------------------------------------------------------------------------------------
const cache = new Map();
/**
 * Load one country (its pack files only) → { country, scenarios: AbScenario[], desks, command, institutions, units }.
 * Cached; safe to call from tests and from the browser.
 */
export function loadCountry(cc) {
  if (!AB_COUNTRY[cc]) return Promise.reject(new Error(`abroad: unknown country ${cc}`));
  if (!cache.has(cc)) cache.set(cc, (async () => {
    const country = AB_COUNTRY[cc];
    if (country.pack === 'a') {
      const [mod, SA] = await Promise.all([cc === 'jp' ? import('./jp/index.js') : cc === 'kr' ? import('./kr/index.js') : import('./ph/index.js'), import('./shared-a.js')]);
      return { country, note: mod.COUNTRY.note || null, command: mod.COUNTRY.note || null, scenarios: mod.SCENARIOS.map((sc) => adaptA(sc, mod, SA)), institutions: mod.DESKS.map((d) => ({ id: d.id, level: d.level, name: d.institution, role: d.role })) };
    }
    const [mod, SB] = await Promise.all([cc === 'sg' ? import('./sg/index.js') : cc === 'us' ? import('./us/index.js') : import('./uk/index.js'), import('./shared-b.js')]);
    const up = cc.toUpperCase();
    return { country, note: mod[`${up}_COMMAND`] || null, command: mod[`${up}_COMMAND`] || null, scenarios: mod[`${up}_SCENARIOS`].map((sc) => adaptB(sc, mod, SB, cc)), institutions: mod[`${up}_INSTITUTIONS`] || [] };
  })());
  return cache.get(cc);
}
/** One scenario by id (loads its country). → AbScenario | null */
export async function loadScenario(id) {
  const cc = countryOfScenario(id); if (!cc) return null;
  const c = await loadCountry(cc);
  return c.scenarios.find((s) => s.id === id) || null;
}
/** Everything (tests, the manifest check). */
export async function loadAll() { return Promise.all(AB_COUNTRIES.map((c) => loadCountry(c.cc))); }

/** Fact-check tables of both halves, for the debrief's honesty note. */
export async function loadFactcheck() {
  const [a, b] = await Promise.all([import('./factcheck-a.js'), import('./factcheck-b.js')]);
  return { a, b };
}
export { putTri, mergeLocales, dayPlus, LOCALES };
export { SIZE, TUNE, POLICY_BAND, sizeBand, endingFits, DATES, storyDate, inWindow, seasonOf };
