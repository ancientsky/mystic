// The command map without WebGL: a flat map on a 2D canvas, fed by the same calls as the 3D globe (docs/RENDER_API.md,
// "Flat map"). It carries the data the play depends on: layer values, selection, hot spots, infected routes, teams, and
// Taiwan's counties. Drawn only when something changed. Outlines: assets/geo (Natural Earth; Taiwan's county borders).
import { h, T, clear } from '../kit/dom.js';
import { tl } from '../../i18n/index.js';
import { layerLegend } from '../../render/ramps.js';

const FILES = { world: 'assets/geo/countries.json', taiwan: 'assets/geo/taiwan.json' };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const wrap = (lon) => ((((lon + 180) % 360) + 360) % 360) - 180;
const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
/** Colour of a value 0..1 on a layer's ramp, the same ramps as the globe. */
export function rampColor(layer, v, palette) {
  const s = layerLegend(layer, palette); if (!s.length || !(v >= 0)) return null;
  let k = 0; while (k < s.length - 2 && v > s[k + 1].at) k++;
  const a = s[k]; const b = s[k + 1]; const f = clamp((v - a.at) / Math.max(1e-6, b.at - a.at), 0, 1); const A = rgb(a.color); const B = rgb(b.color);
  return `rgba(${A.map((c, i) => Math.round(c + (B[i] - c) * f)).join(',')},${(a.alpha + (b.alpha - a.alpha) * f).toFixed(3)})`;
}
export function insidePolys(polys, lon, lat) {
  for (const rings of polys) {
    let hit = false;
    for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, yi] = ring[i]; const [xj, yj] = ring[j]; if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit; }
    if (hit) return true;
  }
  return false;
}

export function createMap2D({ places = () => [], base = './', still = () => false } = {}) {
  const canvas = h('canvas', { class: 'map2d-canvas', 'aria-hidden': 'true' }); const pick = h('select', { class: 'map2d-pick' });
  const bar = h('div', { class: 'map2d-bar' }, h('span', { class: 'map2d-tag' }, T('ui.map2d.tag')), h('label', null, h('span', { class: 'sr-only' }, T('ui.map2d.pick')), pick));
  const el = h('div', { class: 'map2d', hidden: true }, canvas, bar);
  const shapes = { world: null, taiwan: null }; const views = { world: { lon: 20, lat: 18, zoom: 1 }, taiwan: { lon: 120.75, lat: 23.75, zoom: 1 } };
  const values = new Map(); const county = new Map(); const fns = { pick: new Set(), hover: new Set() };
  const lists = { world: { hot: [], flights: [], markers: [] }, taiwan: { hot: [], flights: [], markers: [] } }; let transits = []; let pulses = [];
  let space = 'world'; let layer = null; let palette = 'default'; let selected = null; let countySel = null; let marked = new Set(); let countyMarked = new Set(); let alias = {}; let back = {};
  let W = 1; let H = 1; let D = 1; let dirty = true; let interactive = false; let move = null; let hover = null; let listSig = ''; let clock = 0;
  const g = canvas.getContext('2d'); const draw = () => { dirty = true; };

  async function load(kind) {
    if (shapes[kind]) return true;
    try {
      const res = await fetch(base + FILES[kind]); if (!res.ok) return false; const data = await res.json();
      shapes[kind] = data.map((c) => { const path = new Path2D(); for (const poly of c.polys) for (const ring of poly) { ring.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath(); } return { id: c.id, name: { zh: c.zh, en: c.en, ja: c.ja || c.zh }, polys: c.polys, path }; });
      draw(); return true;
    } catch { return false; }
  }
  // --- projection: degrees to pixels; Taiwan is drawn with the east-west squeeze of its latitude
  const squeeze = () => (space === 'taiwan' ? 0.915 : 1);
  const unit = () => { const side = W > 900 ? 620 : 0; const free = W - side; const v = views[space]; return (space === 'taiwan' ? Math.min((free * 0.92) / 3.6, (H * (W > H ? 0.78 : 0.5)) / 3.9) : Math.max(free / 360, (H * 0.62) / 150)) * v.zoom; };
  const mid = () => [W / 2, H * (W <= 760 && H > W ? 0.4 : 0.47)];
  const toXY = (lat, lon) => { const k = unit(); const v = views[space]; const d = space === 'world' ? wrap(lon - v.lon) : lon - v.lon; const [cx, cy] = mid(); return [cx + d * k * squeeze(), cy - (lat - v.lat) * k]; };
  const toGeo = (x, y) => { const k = unit(); const v = views[space]; const [cx, cy] = mid(); const lon = v.lon + (x - cx) / (k * squeeze()); return { lat: v.lat - (y - cy) / k, lon: space === 'world' ? wrap(lon) : lon }; };
  const bound = () => { const v = views[space]; v.zoom = clamp(v.zoom, 1, space === 'world' ? 9 : 5); if (space === 'world') { v.lon = wrap(v.lon); v.lat = clamp(v.lat, -60, 78); } else { v.lon = clamp(v.lon, 118, 123); v.lat = clamp(v.lat, 21.5, 26.5); } };

  const valueOf = (id) => (space === 'taiwan' ? county.get(layer)?.[id] : values.get(layer)?.[id]);
  const dots = () => (space === 'world' && shapes.world ? places().filter((c) => c && Number.isFinite(c.lat) && c.parent !== 'TWN' && !shapes.world.known?.has(c.id)) : []);
  function paint() {
    if (!g) return; const k = unit() * D; const v = views[space]; const [cx, cy] = mid(); const set = shapes[space];
    g.setTransform(1, 0, 0, 1, 0, 0); const sea = g.createLinearGradient(0, 0, 0, canvas.height); sea.addColorStop(0, '#07111b'); sea.addColorStop(1, '#050b13'); g.fillStyle = sea; g.fillRect(0, 0, canvas.width, canvas.height);
    if (!set) return; if (space === 'world' && !set.known) set.known = new Set(set.map((c) => c.id));
    const sx = k * squeeze(); const half = W / 2 / (unit() * squeeze()); const turns = space === 'world' ? [-360, 0, 360].filter((o) => v.lon + half > -180 + o && v.lon - half < 180 + o) : [0];
    for (const o of turns) {
      g.setTransform(sx, 0, 0, -k, cx * D + (o - v.lon) * sx, cy * D + v.lat * k); g.lineJoin = 'round';
      if (space === 'world') { g.strokeStyle = 'rgba(130,170,200,.08)'; g.lineWidth = D / k; g.beginPath(); for (let x = -180; x < 180; x += 30) { g.moveTo(x, -60); g.lineTo(x, 84); } for (let y = -60; y <= 60; y += 30) { g.moveTo(-180, y); g.lineTo(180, y); } g.stroke(); }
      const edge = (c, color, w) => { g.strokeStyle = color; g.lineWidth = (w * D) / k; g.stroke(c.path); };
      for (const c of set) { g.fillStyle = '#1b2936'; g.fill(c.path, 'evenodd'); const fill = layer ? rampColor(layer, valueOf(c.id), palette) : null; if (fill) { g.fillStyle = fill; g.fill(c.path, 'evenodd'); } edge(c, 'rgba(160,190,214,.34)', 0.6); }
      for (const c of set) if ((space === 'taiwan' ? countyMarked : marked).has(c.id)) edge(c, 'rgba(255,214,120,.9)', 1.6);
      const on = set.find((c) => c.id === (space === 'taiwan' ? countySel : selected)); if (on) { edge(on, 'rgba(5,10,18,.9)', 5); edge(on, '#f4fbff', 2.4); }
    }
    g.setTransform(D, 0, 0, D, 0, 0); const at = (p) => toXY(p[0], p[1]);
    for (const c of dots()) { const fill = layer && rampColor(layer, values.get(layer)?.[c.id], palette); const on = c.id === selected; if (!fill && !on) continue; const [x, y] = toXY(c.lat, c.lon); g.fillStyle = fill || '#1b2936'; g.strokeStyle = on ? '#f4fbff' : 'rgba(160,190,214,.6)'; g.lineWidth = on ? 2.4 : 1; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.stroke(); }
    const L = lists[space];
    for (const f of L.flights) { if (!(f.infected > 0.12)) continue; const [x0, y0] = at(f.from); const [x1, y1] = at(f.to); if (Math.abs(x1 - x0) > W) continue; g.strokeStyle = `rgba(255,140,92,${(0.14 + 0.4 * f.infected).toFixed(2)})`; g.lineWidth = 1 + f.infected; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - Math.abs(x1 - x0) * 0.12, x1, y1); g.stroke(); }
    // hot spots differ by form as well as colour: full ring outbreak, dashed cluster, double ring contained
    for (const s of L.hot) { const [x, y] = toXY(s.lat, s.lon); const r = 5 + 11 * clamp(s.intensity ?? 0.5, 0, 1); const col = { cluster: '#ffc05a', variant: '#ff7ad9', contained: '#6fe3a5' }[s.kind] || '#ff5a4c'; g.strokeStyle = col; g.lineWidth = 2; g.setLineDash(s.kind === 'cluster' ? [4, 3] : []); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.setLineDash([]); if (s.kind === 'contained') { g.beginPath(); g.arc(x, y, r + 4, 0, 7); g.stroke(); } else { g.fillStyle = col; g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } }
    for (const m of L.markers) { const [x, y] = toXY(m.lat, m.lon); g.fillStyle = m.kind === 'origin' ? '#ff5a4c' : m.kind === 'team' ? '#7fe3ff' : m.kind === 'hq' ? '#f4fbff' : '#a9bccd'; g.strokeStyle = '#04080e'; g.lineWidth = 1.5; g.beginPath(); if (m.kind === 'team') { g.moveTo(x, y - 7); g.lineTo(x + 6, y + 4); g.lineTo(x - 6, y + 4); g.closePath(); } else if (m.kind === 'origin') { g.moveTo(x, y - 7); g.lineTo(x + 7, y); g.lineTo(x, y + 7); g.lineTo(x - 7, y); g.closePath(); } else { const q = m.kind === 'hq' ? 5 : 3; g.rect(x - q, y - q, q * 2, q * 2); } g.fill(); g.stroke(); }
    for (const p of transits) { const u = clamp((clock - p.t0) / p.seconds, 0, 1); const [x0, y0] = at(p.from); const [x1, y1] = at(p.to); if (Math.abs(x1 - x0) > W) continue; g.strokeStyle = 'rgba(127,227,255,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = '#dff7ff'; g.beginPath(); g.arc(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 3.4, 0, 7); g.fill(); }
    for (const p of pulses) { const u = clamp((clock - p.t0) / 1.4, 0, 1); const [x, y] = toXY(p.lat, p.lon); g.strokeStyle = `rgba(255,255,255,${(0.6 * (1 - u)).toFixed(2)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 6 + 20 * u, 0, 7); g.stroke(); }
  }
  // --- the list of places: the same choice without a pointer
  function fillList() {
    const set = space === 'taiwan' ? shapes.taiwan?.map((c) => ({ id: c.id, name: c.name })) : places().filter((c) => c && c.parent !== 'TWN').map((c) => ({ id: c.id, name: c.name })); if (!set?.length) return;
    const sig = `${space}|${set.length}|${document.documentElement.lang}`; if (sig !== listSig) { listSig = sig; clear(pick).append(h('option', { value: '' }, T('ui.map2d.none')), ...set.map((c) => ({ id: c.id, name: typeof c.name === 'function' ? c.name() : tl(c.name) })).sort((a, b) => a.name.localeCompare(b.name, document.documentElement.lang)).map((c) => h('option', { value: c.id }, c.name))); }
    pick.value = (space === 'taiwan' ? countySel : selected) ?? ''; if (pick.selectedIndex < 0) pick.value = '';
  }
  const say = (type, p) => { for (const fn of [...fns[type]]) { try { fn(p); } catch (e) { console.error(e); } } };
  const payload = (id, pos = {}) => (space === 'taiwan' ? { countyId: id, alias: id ? back[id] ?? null : null, countryId: id ? 'TWN' : null, lat: pos.lat ?? null, lon: pos.lon ?? null } : { countryId: id, lat: pos.lat ?? null, lon: pos.lon ?? null });
  function hit(x, y) {
    const pos = toGeo(x, y); const set = shapes[space] || [];
    for (const c of dots()) { const [a, b] = toXY(c.lat, c.lon); if (rampColor(layer, values.get(layer)?.[c.id], palette) && Math.hypot(a - x, b - y) < 12) return payload(c.id, pos); }
    for (const c of set) if (insidePolys(c.polys, pos.lon, pos.lat)) return payload(c.id, pos);
    for (const r of [7, 14]) for (let a = 0; a < 8; a++) { const q = toGeo(x + r * Math.cos(a * 0.785), y + r * Math.sin(a * 0.785)); for (const c of set) if (insidePolys(c.polys, q.lon, q.lat)) return payload(c.id, pos); }
    return payload(null);
  }
  pick.addEventListener('change', () => { if (interactive) say('pick', payload(pick.value || null)); });
  const down = new Map(); let travel = 0; let pinch = 0;
  canvas.addEventListener('pointerdown', (e) => { if (!interactive) return; down.set(e.pointerId, [e.clientX, e.clientY]); if (down.size === 1) travel = 0; pinch = 0; move = null; try { canvas.setPointerCapture(e.pointerId); } catch { /* gone */ } });
  canvas.addEventListener('pointermove', (e) => {
    if (!interactive) return; const was = down.get(e.pointerId);
    if (!was) { if (e.pointerType === 'mouse') { const p = hit(e.clientX, e.clientY); const id = p.countyId ?? p.countryId; if (id !== hover) { hover = id; canvas.style.cursor = id ? 'pointer' : 'grab'; say('hover', p); } } return; }
    const v = views[space]; const k = unit(); down.set(e.pointerId, [e.clientX, e.clientY]); travel += Math.hypot(e.clientX - was[0], e.clientY - was[1]);
    if (down.size === 1) { v.lon -= (e.clientX - was[0]) / (k * squeeze()); v.lat += (e.clientY - was[1]) / k; } else if (down.size === 2) { const [a, b] = [...down.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch > 0) v.zoom *= d / pinch; pinch = d; travel += 20; }
    bound(); draw();
  });
  const up = (e) => { const was = down.get(e.pointerId); down.delete(e.pointerId); pinch = 0; if (was && interactive && e.type === 'pointerup' && !down.size && travel < 8) say('pick', hit(e.clientX, e.clientY)); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('wheel', (e) => { if (!interactive) return; e.preventDefault(); const p = toGeo(e.clientX, e.clientY); const v = views[space]; v.zoom *= Math.exp(-e.deltaY * 0.0015); bound(); const q = toGeo(e.clientX, e.clientY); v.lon += wrap(p.lon - q.lon); v.lat += p.lat - q.lat; bound(); move = null; draw(); }, { passive: false });

  function go(to, seconds = 0) {
    const v = views[space]; if (!(seconds > 0.05) || still()) { Object.assign(v, to); bound(); move = null; draw(); return Promise.resolve(true); }
    return new Promise((done) => { move?.done(false); const from = { ...v }; const turn = space === 'world' ? wrap(to.lon - v.lon) : to.lon - v.lon; move = { from, to, turn, t0: clock, seconds, done }; setTimeout(() => done(true), seconds * 1000 + 300); });
  }
  const zoomFor = (d) => (space === 'world' ? clamp(1 + (3.1 - (d ?? 2.5)) * 2.2, 1, 6) : clamp(1 + (2.35 - (d ?? 2.35)) * 1.5, 1, 4));
  const list = (name) => (items) => { lists[space][name] = Array.isArray(items) ? items.slice() : []; draw(); };
  const set = (m, pairs) => { m.clear(); for (const x of pairs || []) m.add(x); draw(); };
  const key = (id) => (id == null ? null : alias[id] ?? id);
  const show = () => { const on = !!layer; if (on && el.hidden) load('world'); el.hidden = !on; draw(); };
  const api = {
    resize(w, hh, dpr = 1) { W = Math.max(1, w); H = Math.max(1, hh); D = Math.min(2, dpr || 1); canvas.width = Math.round(W * D); canvas.height = Math.round(H * D); canvas.style.width = `${W}px`; canvas.style.height = `${H}px`; draw(); },
    render(dt = 0) {
      if (el.hidden) return; clock += dt;
      if (move) { const u = clamp((clock - move.t0) / move.seconds, 0, 1); const s = u * u * (3 - 2 * u); const v = views[space]; v.lon = move.from.lon + move.turn * s; v.lat = move.from.lat + (move.to.lat - move.from.lat) * s; v.zoom = move.from.zoom + (move.to.zoom - move.from.zoom) * s; bound(); dirty = true; if (u >= 1) { const m = move; move = null; m.done(true); } }
      if (transits.length || pulses.length) { transits = transits.filter((p) => { const on = clock - p.t0 < p.seconds; if (!on) p.done(); return on; }); pulses = pulses.filter((p) => clock - p.t0 < 1.4); dirty = true; }
      if (dirty) { dirty = false; fillList(); paint(); }
    },
    setCountryValues(l, v) { values.set(l, { ...v }); draw(); }, setActiveLayer(l) { layer = l && l !== 'none' ? l : null; show(); }, setPalette(p) { palette = p === 'cvd' ? 'cvd' : 'default'; draw(); }, getLayerLegend: (l, p) => layerLegend(l, p ?? palette),
    setSelected(id) { selected = id || null; draw(); }, setHighlighted(ids) { set(marked, ids); }, setHotspots: list('hot'), setFlights: list('flights'), setMarkers: list('markers'),
    spawnPulse({ lat, lon } = {}) { if (!still() && Number.isFinite(lat)) pulses.push({ lat, lon, t0: clock }); },
    spawnTransit({ from, to, seconds = 0 } = {}) { return new Promise((done) => { if (!from || !to || !(seconds > 0) || still() || el.hidden) { setTimeout(done, seconds * 1000); return; } transits.push({ from, to, seconds, t0: clock, done }); setTimeout(done, seconds * 1000 + 500); }); },
    setInteractive(on) { interactive = !!on; canvas.style.pointerEvents = on ? 'auto' : 'none'; pick.disabled = !on; bar.hidden = !on; down.clear(); },
    flyTo({ lat, lon, distance, seconds = 0 } = {}) { return Number.isFinite(lat) && Number.isFinite(lon) ? go({ lat, lon, zoom: zoomFor(distance) }, seconds) : Promise.resolve(false); },
    flyToCountry(id, { seconds = 0 } = {}) { const c = places().find((x) => x?.id === id); return c && space === 'world' ? go({ lat: c.lat, lon: c.lon, zoom: Math.max(2.3, views.world.zoom) }, seconds) : Promise.resolve(false); },
    getCameraPose() { const v = views[space]; return { lat: v.lat, lon: v.lon, distance: space === 'world' ? clamp(3.1 - (v.zoom - 1) / 2.2, 1.2, 3.1) : 2.35 - (v.zoom - 1) / 1.5, tilt: 0 }; },
    getScreenPosition(lat, lon, out = {}) { const [x, y] = toXY(lat, lon); out.x = x; out.y = y; out.visible = !el.hidden && x > 0 && y > 0 && x < W && y < H; return out; },
    on(type, fn) { if (!fns[type]) return () => {}; fns[type].add(fn); return () => fns[type].delete(fn); },
    // Taiwan's counties: the flat counterpart of the theatre table
    async enterTheater(id) { if (id !== 'TWN' || !(await load('taiwan'))) return false; space = 'taiwan'; move = null; draw(); return true; }, exitTheater() { space = 'world'; move = null; draw(); return Promise.resolve(true); }, isTheater: () => space === 'taiwan',
    setTheaterKeyAliases(m) { alias = { ...m }; back = Object.fromEntries(Object.entries(alias).map(([a, b]) => [b, a])); },
    setTheaterValues(l, v) { county.set(l, Object.fromEntries(Object.entries(v || {}).map(([a, x]) => [key(a), x]))); draw(); }, setTheaterSelected(id) { countySel = key(id); draw(); }, setTheaterHighlighted(ids) { set(countyMarked, (ids || []).map(key)); }, setTheaterLinks(items) { lists.taiwan.flights = items || []; draw(); },
    flyToCounty(id, { seconds = 0 } = {}) { const c = places().find((x) => x?.id === id); return c ? go({ lat: c.lat, lon: c.lon, zoom: 2 }, seconds) : Promise.resolve(false); },
  };
  return { el, api };
}
