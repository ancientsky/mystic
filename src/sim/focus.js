// Focus-country mode (since round 5): play the national command game from any country of the base world. A country pack
// supplies a light `FocusDef` — governance model, labels and (optionally) a short list of sub-national regions; without
// regions the country is a single unit. `composeFocusWorld` turns it into a world `createGame` understands.
import { composeNationalWorld } from './national.js';
import { GOVERNANCE_IDS } from './governance.js';

const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const HUB_KINDS = Object.freeze(['airport', 'seaport', 'fishing', 'coldchain']);
const HUB_ARRIVALS = { airport: 1, seaport: 0.12, fishing: 0.02, coldchain: 0.02 };
const COUNTRY_NUM = ['income', 'lat', 'lon', 'beds', 'icu', 'docs', 'medAge', 'urban', 'ghs', 'gov', 'transp', 'wash', 'trust', 'vaxInfra'];
const KEY_RE = /^[a-z][A-Za-z0-9_.:-]{0,95}$/, ID_RE = /^[A-Za-z][A-Za-z0-9_-]{1,15}$/;
/** Plain display text: bounded, no markup. */
const TEXT_RE = /^[^<>\u0000-\u001f]{0,160}$/;
const textOk = (v) => (typeof v === 'string' ? TEXT_RE.test(v) : isObj(v) && Object.keys(v).length <= 6 && Object.keys(v).every((k) => ['zh', 'en', 'ja', 'key'].includes(k) && typeof v[k] === 'string' && TEXT_RE.test(v[k])));

/** Validate a key remap table { 'sim.…': 'pack.…' } (shared with createGame's `config.keyMap`). */
export function validateKeyMap(map) {
  if (!isObj(map) || Object.keys(map).length > 300) return { ok: false, errors: ['keyMap must be an object of at most 300 entries'] };
  const out = {};
  for (const k of Object.keys(map)) { if (BAD.has(k) || !KEY_RE.test(k) || !k.startsWith('sim.') || typeof map[k] !== 'string' || !KEY_RE.test(map[k])) return { ok: false, errors: [`keyMap["${String(k).slice(0, 40)}"] invalid`] }; out[k] = map[k]; }
  return { ok: true, keyMap: out };
}

/**
 * FocusDef = { id: iso3, governance?: 'central'|'request'|'devolved'|'federal'|'citystate',
 *   regions?: [{ id, name, pop, hubs?: ['airport'|'seaport'|'fishing'|'coldchain'] | {kind: weight}, adj?: [ids], mix?: {id: weight},
 *                lat?, lon?, align?: 0..1, …per-capita overrides (beds, icu, docs, urban, trust, ghs, gov, medAge, wash, vaxInfra, climate) }],
 *   labels?: { anyId: text | {zh, en, ja} | {key} }, keyMap?: { engineKey: packKey } }
 */
export function validateFocusDef(world, def) {
  const e = [];
  if (!isObj(def) || typeof def.id !== 'string' || !world || !world.byId || !(has(world.byId, def.id) || (isObj(def.country) && /^[A-Z]{3}$/.test(def.id)))) return { ok: false, errors: ['focus.id must be a country of the world (or supply focus.country to add it)'] };
  const out = { id: def.id, governance: 'central', regions: [], labels: {}, keyMap: {} };
  if (def.governance !== undefined) { if (!GOVERNANCE_IDS.includes(def.governance)) e.push('focus.governance must be one of ' + GOVERNANCE_IDS.join('|')); else out.governance = def.governance; }
  if (def.labels !== undefined) {
    if (!isObj(def.labels) || Object.keys(def.labels).length > 80) e.push('focus.labels must be an object (max 80 entries)');
    else for (const k of Object.keys(def.labels)) { if (BAD.has(k) || !/^[A-Za-z][A-Za-z0-9_.-]{0,39}$/.test(k) || !textOk(def.labels[k])) e.push(`focus.labels.${String(k).slice(0, 40)} invalid`); else out.labels[k] = typeof def.labels[k] === 'string' ? def.labels[k] : { ...def.labels[k] }; }
  }
  if (def.keyMap !== undefined) { const r = validateKeyMap(def.keyMap); if (!r.ok) e.push(...r.errors.map((m) => 'focus.' + m)); else out.keyMap = r.keyMap; }
  if (def.country !== undefined && !has(world.byId, def.id)) {
    const c = def.country, w = 'focus.country';
    if (!isObj(c) || !isNum(c.pop) || c.pop < 1000 || c.pop > 2e9) e.push(w + '.pop must be 1e3..2e9');
    else {
      if (c.like !== undefined && !(typeof c.like === 'string' && has(world.byId, c.like))) e.push(w + '.like must be a country of the world');
      if (c.like === undefined && COUNTRY_NUM.some((k) => !isNum(c[k]))) e.push(w + ' needs `like` or all of ' + COUNTRY_NUM.join(', '));
      if (c.name !== undefined && !textOk(c.name)) e.push(w + '.name invalid');
      for (const k of [...COUNTRY_NUM, 'gdp', 'airPax', 'density', 'tourism']) if (c[k] !== undefined && !isNum(c[k])) e.push(`${w}.${k} must be a number`);
      for (const k of ['continent', 'subregion', 'region', 'climate', 'hemi']) if (c[k] !== undefined && !(typeof c[k] === 'string' && TEXT_RE.test(c[k]))) e.push(`${w}.${k} must be a string`);
      if (c.region !== undefined && !has(world.regions || {}, c.region)) e.push(w + '.region must be a region of the world');
      for (const k of ['air', 'land']) if (c[k] !== undefined && !(isObj(c[k]) && Object.keys(c[k]).length <= 60 && Object.keys(c[k]).every((x) => has(world.byId, x) && isNum(c[k][x]) && c[k][x] > 0 && c[k][x] <= 1e6))) e.push(`${w}.${k} must be {countryId: weight}`);
      if (!e.length) out.country = JSON.parse(JSON.stringify(c));
    }
  }
  if (def.regions !== undefined) {
    if (!Array.isArray(def.regions) || def.regions.length > 60 || def.regions.length === 1) e.push('focus.regions must list 2–60 regions (omit it for a single unit)');
    else {
      const ids = new Set();
      def.regions.forEach((r, i) => {
        const w = `focus.regions[${i}]`;
        if (!isObj(r) || typeof r.id !== 'string' || !ID_RE.test(r.id) || BAD.has(r.id) || ids.has(r.id) || has(world.byId, r.id) || r.id === def.id) { e.push(`${w}.id must be a unique id that is not a country id`); return; }
        ids.add(r.id);
        if (!isNum(r.pop) || r.pop < 1000 || r.pop > 2e9) e.push(`${w}.pop must be 1e3..2e9`);
        if (r.name !== undefined && !textOk(r.name)) e.push(`${w}.name invalid`);
        if (r.hubs !== undefined && !(Array.isArray(r.hubs) ? r.hubs.every((h) => HUB_KINDS.includes(h)) : isObj(r.hubs) && Object.keys(r.hubs).every((h) => HUB_KINDS.includes(h) && isNum(r.hubs[h]) && r.hubs[h] >= 0 && r.hubs[h] <= 1000))) e.push(`${w}.hubs must list ${HUB_KINDS.join('|')}`);
        if (r.align !== undefined && !(isNum(r.align) && r.align >= 0 && r.align <= 1)) e.push(`${w}.align must be 0..1`);
        for (const k of ['lat', 'lon', 'beds', 'icu', 'docs', 'urban', 'trust', 'ghs', 'gov', 'medAge', 'wash', 'vaxInfra', 'gdp']) if (r[k] !== undefined && !isNum(r[k])) e.push(`${w}.${k} must be a number`);
        if (r.climate !== undefined && typeof r.climate !== 'string') e.push(`${w}.climate must be a string`);
      });
      def.regions.forEach((r, i) => {
        if (!isObj(r)) return;
        if (r.adj !== undefined && !(Array.isArray(r.adj) && r.adj.every((x) => ids.has(x) && x !== r.id))) e.push(`focus.regions[${i}].adj must list other region ids`);
        if (r.mix !== undefined && !(isObj(r.mix) && Object.keys(r.mix).every((x) => ids.has(x) && x !== r.id && isNum(r.mix[x]) && r.mix[x] >= 0 && r.mix[x] <= 100))) e.push(`focus.regions[${i}].mix must be {regionId: weight}`);
      });
      if (!e.length) out.regions = def.regions.map((r) => ({ ...r, name: r.name === undefined ? r.id : typeof r.name === 'string' ? r.name : { ...r.name }, hubs: Array.isArray(r.hubs) ? Object.fromEntries(r.hubs.map((h) => [h, HUB_ARRIVALS[h]])) : { ...(r.hubs || {}) },
        adj: [...(r.adj || [])], mix: { ...(r.mix || {}) } }));
    }
  }
  return e.length ? { ok: false, errors: e } : { ok: true, focus: out };
}

/**
 * Build the world for a focus-country game. Pure. Throws Error('sim.error.bad_focus') with `.errors` on an invalid def.
 * Regions inherit the country's per-capita profile; `adj` gives commuting links (gravity-weighted), `mix` explicit weights
 * (1 ≈ 100,000 effective travellers a day), and every region keeps a thin link to the most populous one.
 */
export function composeFocusWorld(world, def) {
  const r = validateFocusDef(world, def);
  if (!r.ok) { const err = new Error('sim.error.bad_focus'); err.errors = r.errors; throw err; }
  const f = r.focus;
  if (f.country) world = addCountry(world, f.id, f.country);
  const ci = world.byId[f.id], parent = world.countries[ci];
  const meta = { id: f.id, governance: f.governance, labels: f.labels, keyMap: f.keyMap, units: f.regions.length || 1 };
  if (!f.regions.length) {
    return { ...world, national: { home: f.id, parent: { ...parent }, nodes: [ci], regions: [], gateways: [1], ports: [], venues: [], domestic: { commute: [], rail: [], air: [], sea: [] }, focus: meta } };
  }
  let tot = 0, big = 0; f.regions.forEach((x, i) => { tot += x.pop; if (x.pop > f.regions[big].pop) big = i; });
  const idx = Object.fromEntries(f.regions.map((x, i) => [x.id, i]));
  const { airPax, region, neighbors, pop, gdp, name, id, ...profile } = parent;
  const nodes = f.regions.map((x) => {
    const { hubs, adj, mix, ...own } = x;
    return { ...profile, ...own, parent: f.id, name: typeof x.name === 'string' ? { en: x.name, zh: x.name, ja: x.name } : x.name, gdp: x.gdp ?? (parent.gdp || 0) * x.pop / tot, neighbors: adj };
  });
  const w = new Map(), put = (a, b, v) => { if (a === b || !(v > 0)) return; const k = a < b ? a + ':' + b : b + ':' + a; w.set(k, Math.max(w.get(k) || 0, v)); };
  const grav = (a, b) => Math.min(3, Math.max(0.02, 0.5 * Math.sqrt(f.regions[a].pop * f.regions[b].pop) / 4e6));
  f.regions.forEach((x, i) => {
    for (const o of x.adj) put(i, idx[o], grav(i, idx[o]));
    for (const o of Object.keys(x.mix)) put(i, idx[o], x.mix[o]);
    if (i !== big && !w.has(i < big ? i + ':' + big : big + ':' + i)) put(i, big, 0.25 * grav(i, big));
  });
  const ports = [];
  f.regions.forEach((x) => { for (const h of HUB_KINDS) if (x.hubs[h] > 0) ports.push({ id: x.id + ':' + h, county: x.id, kind: h, arrivals: x.hubs[h], name: nodes[idx[x.id]].name, lat: x.lat, lon: x.lon }); });
  const out = composeNationalWorld(world, { parent: f.id, nodes, links: { commute: [...w.entries()].map(([k, v]) => { const [a, b] = k.split(':').map(Number); return [a, b, v]; }) }, ports }, { home: f.id });
  out.national.focus = meta;
  return out;
}

/** A country the base world lacks (e.g. a city-state): appended as a new node with its own air / land links. Pure. */
function addCountry(world, id, c) {
  const like = c.like ? world.countries[world.byId[c.like]] : {}, n = world.countries.length;
  const { like: _l, air, land, ...own } = c;
  const node = { ...like, ...own, id, name: typeof c.name === 'string' ? { en: c.name, zh: c.name, ja: c.name } : c.name || { en: id, zh: id, ja: id }, gdp: c.gdp ?? (like.gdp || 0) * c.pop / Math.max(1, like.pop || c.pop),
    airPax: c.airPax ?? (like.airPax || 1) * c.pop / Math.max(1, like.pop || c.pop), neighbors: Object.keys(land || {}) };
  delete node.parent;
  const countries = [...world.countries.map((x) => (land && has(land, x.id) ? { ...x, neighbors: [...(x.neighbors || []), id] } : x)), node];
  const byId = Object.create(null); countries.forEach((x, i) => { byId[x.id] = i; });
  const regions = {}; for (const [k, r] of Object.entries(world.regions || {})) regions[k] = k === node.region ? { ...r, members: [...r.members, n] } : r;
  const links = { ...world.links, air: [...(world.links?.air || []), ...Object.keys(air || {}).map((x) => [n, world.byId[x], air[x]])], land: [...(world.links?.land || []), ...Object.keys(land || {}).map((x) => [n, world.byId[x], land[x]])] };
  return { ...world, countries, byId, regions, links };
}

/** Public form of the above for integrators (e.g. to give the receiving world the same extra country before a handoff). */
export function withCountry(world, id, country) {
  if (world && world.byId && has(world.byId, id)) return world;
  const r = validateFocusDef(world, { id, country });
  if (!r.ok || !r.focus.country) { const err = new Error('sim.error.bad_focus'); err.errors = r.errors || ['country invalid']; throw err; }
  return addCountry(world, id, r.focus.country);
}
