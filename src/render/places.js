// Places the 176-country world map is too coarse for but which a campaign can play in. They become ordinary map
// regions of the renderer (borders, data tint, picking, framing) plus a screen-space ring, because at the usual
// distance the whole country is smaller than a pixel or two.
// Outline: Natural Earth 1:50m, as in assets/geo/countries-hi.json. `within`: what a click means while the place is
// not part of the running game's world.
export const PLACES = Object.freeze([
  { id: 'SGP', lat: 1.35, lon: 103.82, within: 'MYS', polys: [[[[103.97, 1.331], [103.82, 1.265], [103.65, 1.326], [103.705, 1.423], [103.818, 1.447], [103.909, 1.416], [103.961, 1.392], [103.996, 1.365], [103.97, 1.331]]]] },
]);

/**
 * Which place rings and focus-region dots are on the globe right now. Pure state; index.js draws `list()`.
 * A place shows while it carries data (it is in the running game's world), is selected or highlighted, or is what the
 * camera was last sent to.
 */
export function createPlaceMarks(places = PLACES) {
  const st = new Map(places.map((p) => [p.id, { p, data: new Set(), selected: false, high: false, aimed: false }]));
  let regions = [], values = {}, version = 0;
  const flag = (s, k, v) => { if (s[k] !== v) { s[k] = v; version++; } };
  return {
    get version() { return version; },
    has: (id) => st.has(id),
    active(id) { const s = st.get(id); return !!s && (s.data.size > 0 || s.selected || s.high || s.aimed); },
    within: (id) => st.get(id)?.p.within ?? null,
    /** Values of a layer or channel arrived. */
    data(key, map) {
      for (const [id, s] of st) { const on = !!map && Object.hasOwn(map, id), was = s.data.has(key); if (on !== was) { if (on) s.data.add(key); else s.data.delete(key); version++; } }
      if (!regions.length || !map) return;
      const next = {}; for (const r of regions) if (Number.isFinite(map[r.id])) next[r.id] = map[r.id];
      if (regions.some((r) => (next[r.id] ?? -1) !== (values[r.id] ?? -1))) { values = next; version++; }
    },
    select(id) { for (const [k, s] of st) flag(s, 'selected', k === id); for (const r of regions) flag(r, 'selected', r.id === id); },
    highlight(ids) { for (const [k, s] of st) flag(s, 'high', Array.isArray(ids) && ids.includes(k)); },
    aim(lat, lon) { for (const s of st.values()) flag(s, 'aimed', Math.abs(lat - s.p.lat) < 0.6 && Math.abs(lon - s.p.lon) < 0.6); },
    setRegions(list) {
      regions = (Array.isArray(list) ? list : []).filter((r) => r && typeof r.id === 'string' && Number.isFinite(r.lat) && Number.isFinite(r.lon)).slice(0, 64).map((r) => ({ id: r.id, lat: r.lat, lon: r.lon, selected: false }));
      values = {}; version++;
    },
    /** Marker records for markers.js. */
    list() {
      const out = [];
      for (const [id, s] of st) if (this.active(id)) out.push({ id: `place:${id}`, lat: s.p.lat, lon: s.p.lon, kind: 'place', scale: s.selected || s.aimed ? 1.35 : 1 });
      for (const r of regions) { const v = values[r.id] ?? 0; out.push({ id: `region:${r.id}`, lat: r.lat, lon: r.lon, kind: v > 0.02 ? 'regionHot' : 'region', scale: (r.selected ? 1.5 : 1) * (1 + 0.7 * Math.sqrt(Math.max(0, Math.min(1, v)))) }); }
      return out;
    },
  };
}
