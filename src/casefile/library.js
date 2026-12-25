// Collects case files from every content pack that is present. A missing or broken pack only removes its own shelf.
import { validateBasics } from './engine.js';

export const SHELVES = ['world', 'taiwan', 'frontline', 'mystery'];
const PACKS = [
  { id: 'history', load: () => import('../data/history/index.js') },
  { id: 'taiwan', load: () => import('../data/taiwan/casefiles/index.js') },
  { id: 'mystery', load: () => import('../data/mystery/index.js') },
  { id: 'cyber', load: () => import('../data/cyber/index.js') },
];
const inTaiwan = (e) => e.lat > 21.5 && e.lat < 26.5 && e.lon > 117.8 && e.lon < 122.5;
/** Which shelf a case belongs to. */
export function shelfOf(cf) {
  if (cf.kind === 'mystery' || cf.kind === 'frontline') return cf.kind;
  return cf.tags?.includes('taiwan') || inTaiwan(cf.era) ? 'taiwan' : 'world';
}
const isCase = (v) => !!v && typeof v === 'object' && typeof v.id === 'string' && v.nodes && v.exhibits;

/** Every case object exported by a pack module, at most two levels deep (arrays, id maps, { file | caseFile } wrappers). */
export function collectCases(mod) {
  const out = new Map();
  const visit = (v, depth) => {
    if (isCase(v)) { if (!out.has(v.id)) out.set(v.id, v); return; }
    if (!v || typeof v !== 'object' || depth > 2) return;
    for (const x of Array.isArray(v) ? v : Object.values(v)) visit(x, depth + 1);
  };
  for (const v of Object.values(mod)) visit(v, 0);
  return [...out.values()];
}

let cache = null;
/** → { cases: [{ cf, shelf, pack }], errors: [{ pack, message }] }. Cached once every pack has loaded. */
export async function loadLibrary() {
  if (cache) return cache;
  const cases = []; const errors = []; const ids = new Set();
  await Promise.all(PACKS.map(async (p) => {
    try {
      for (const cf of collectCases(await p.load())) {
        const bad = validateBasics(cf);
        if (bad.length) { errors.push({ pack: p.id, message: bad.slice(0, 3).join('; ') }); continue; }
        if (!ids.has(cf.id)) { ids.add(cf.id); cases.push({ cf, shelf: shelfOf(cf), pack: p.id }); }
      }
    } catch (e) { errors.push({ pack: p.id, message: e?.message ?? String(e) }); }
  }));
  const order = (c) => SHELVES.indexOf(c.shelf);
  const at = new Map(cases.map((c, i) => [c, i]));
  cases.sort((a, b) => order(a) - order(b) || (['world', 'taiwan'].includes(a.shelf) ? a.cf.era.year - b.cf.era.year : at.get(a) - at.get(b)));
  const lib = { cases, errors };
  if (!errors.length) cache = lib;
  return lib;
}
