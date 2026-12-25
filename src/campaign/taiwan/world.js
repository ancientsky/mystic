// The national world: the shell's world with TWN replaced by its 22 counties. Built once per base world.
// Pure except for `loadTaiwanGeo`, which fetches the same-origin geometry file in the browser.
import { buildTaiwan } from '../../data/taiwan/index.js';

const cache = new WeakMap();
let geoPromise = null;

/** Browser only: assets/geo/taiwan.json (same origin). Tests pass the parsed file to composeTaiwan instead. */
export function loadTaiwanGeo(base = './') {
  if (!geoPromise) {
    geoPromise = fetch(new URL('assets/geo/taiwan.json', new URL(base, document.baseURI)).href, { cache: 'force-cache' })
      .then((r) => { if (!r.ok) throw new Error(`taiwan.json ${r.status}`); return r.json(); })
      .catch((e) => { geoPromise = null; throw e; });
  }
  return geoPromise;
}

/** → { world, tw } for a base world and the parsed geometry (or null: nodes are then built without the geometry check). */
export function composeTaiwan(sim, baseWorld, geo = null) {
  let hit = cache.get(baseWorld);
  if (!hit) {
    const tw = buildTaiwan(geo);
    hit = { tw, world: sim.composeNationalWorld(baseWorld, tw) };
    cache.set(baseWorld, hit);
  }
  return hit;
}

/** The national world for the running app (geometry verified when it can be fetched). */
export async function taiwanWorldFor(app) {
  const hit = cache.get(app.world);
  if (hit) return hit;
  let geo = null;
  try { geo = await loadTaiwanGeo(); } catch (e) { console.warn('[national] taiwan.json unavailable; nodes built without the geometry check', e); }
  return composeTaiwan(app.sim, app.world, geo);
}

/** Renderer aliases: sim node id → county code of taiwan.json. */
export function countyAliases(tw) { const out = {}; for (const n of tw.nodes) out[n.id] = n.code; return out; }
