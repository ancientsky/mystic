// The stage of a national campaign: the Taiwan holographic theatre table bound to the fog-of-war view.
// The game's own render binding addresses the globe (and, while the theatre is up, pushes world-scale hotspots and
// flights at it once a day); `sync` runs right after it, from a HUD part's update, and replaces those lists with
// county-scale ones. Global replays only get a camera move.
const LAYERS = ['infection', 'reported', 'deaths', 'immunity', 'policy', 'trust', 'alert'];
const EPI = new Set(['infection', 'reported', 'deaths', 'alert']);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

export function createStage(app, { national = true, aliases = null } = {}) {
  const R = () => app.renderer;
  const has = (name) => typeof R()?.[name] === 'function';
  let ctx = null; let world = null; let offs = []; let destroyed = false; let entered = false; let lastLayer = ''; let lastLinksDay = -99; let frames = 0;
  let homeIdx = []; let links = [];
  const values = {}; const hot = []; const flights = [];

  function prepare(w) {
    world = w;
    homeIdx = [];
    w.countries.forEach((c, i) => { if (c.parent === 'TWN') homeIdx.push(i); });
    // the busiest domestic links, once: commuting along the west coast, rail, air and sea to the islands
    const dom = (w.links?.dom || []).slice().sort((a, b) => b[2] - a[2]).slice(0, 26);
    const max = dom.length ? dom[0][2] || 1 : 1;
    links = dom.map(([a, b, wt]) => ({ id: `${w.countries[a].id}-${w.countries[b].id}`, a, b, w: Math.sqrt(clamp01(wt / max)) }));
  }

  /** Enter the theatre (idempotent). Resolves when the table is on screen, or false when it is not available. */
  async function enter({ seconds } = {}) {
    if (!national || !has('enterTheater')) return false;
    try {
      if (aliases && has('setTheaterKeyAliases')) R().setTheaterKeyAliases(aliases);
      if (R().isTheater?.()) { entered = true; return true; }
      const reduced = !!app.settings.isReducedMotion?.();
      const ok = await R().enterTheater('TWN', { seconds: seconds ?? (reduced ? 0 : 3.2) });
      entered = !!ok || !!R().isTheater?.();
      return entered;
    } catch (e) { console.warn('[national] theatre unavailable', e); return false; }
  }

  function sync(view) {
    const r = R(); if (!r || destroyed || !national || !world || !view) return;
    const layer = app.game?.layer?.() || 'infection';
    lastLayer = layer;
    if (has('setTheaterValues')) {
      for (const k of Object.keys(values)) delete values[k];
      const epi = EPI.has(layer);
      for (const ci of homeIdx) {
        const c = view.countries[ci]; const v = c?.layers?.[layer];
        if (!(v >= 0)) continue;
        if (epi) { if (v < 0.004) continue; values[c.id] = clamp01(0.08 + 0.92 * Math.pow(v, 0.8)); } else values[c.id] = clamp01(v);
      }
      r.setTheaterValues(layer, values);
    }
    if (!r.isTheater?.()) return;
    // county hotspots: where the last week's cases are
    hot.length = 0;
    const counties = view.national?.counties || [];
    let top = 1;
    for (const c of counties) if (c.newCases7 > top) top = c.newCases7;
    for (const c of counties) {
      if (!(c.newCases7 > 0)) continue;
      const n = world.countries[c.ci];
      hot.push({ id: `tw-${c.id}`, lat: n.lat, lon: n.lon, intensity: clamp01(0.25 + 0.75 * Math.sqrt(c.newCases7 / top)), kind: c.newCases7 < 10 ? 'cluster' : 'outbreak' });
    }
    r.setHotspots?.(hot);
    if (view.day - lastLinksDay >= 2 || view.day < lastLinksDay) {
      lastLinksDay = view.day;
      flights.length = 0;
      const mob = clamp01(1 - (view.national?.alert?.level || 0) * 0.2);
      for (const l of links) {
        const A = world.countries[l.a]; const B = world.countries[l.b];
        const ia = view.countries[l.a]?.layers?.infection || 0; const ib = view.countries[l.b]?.layers?.infection || 0;
        flights.push({ id: l.id, from: [A.lat, A.lon], to: [B.lat, B.lon], load: (0.2 + 0.6 * l.w) * (0.35 + 0.65 * mob), infected: clamp01(Math.max(ia, ib) * 1.4) });
      }
      if (has('setTheaterLinks')) r.setTheaterLinks(flights); else r.setFlights?.(flights);
      r.setMarkers?.([{ id: 'hq', lat: 25.04, lon: 121.52, kind: 'hq' }]);
      if (has('setCityGlows')) r.setCityGlows([]);
    }
  }

  function start(c, { focus, restored } = {}) {
    ctx = c; prepare(c.sim.world);
    const r = R(); if (!r) return;
    if (!national) {
      if (!restored && focus && Number.isFinite(focus.lat)) { try { r.flyTo?.({ lat: focus.lat, lon: focus.lon, distance: 2.5, seconds: app.settings.isReducedMotion?.() ? 0.01 : 2.4 }); } catch { /* cosmetic */ } }
      return;
    }
    enter(restored ? { seconds: 0 } : undefined).then((ok) => {
      if (destroyed) return;
      if (ok && restored) { try { r.flyTo?.({ lat: 23.7, lon: 120.95, distance: 2.35, heading: 0, seconds: 0 }); } catch { /* cosmetic */ } }
      if (ok) { try { r.setInteractive?.(true); } catch { /* ignore */ } lastLinksDay = -99; sync(c.sim.view()); const sel = app.game?.selected?.(); if (sel && has('setTheaterSelected')) r.setTheaterSelected(sel); }
    });
    if (r.on) {
      // a click on a county selects the node (the game's own handler only knows countries); mine runs after it
      offs.push(r.on('pick', (p) => {
        if (destroyed || !r.isTheater?.()) return;
        const id = p?.alias || null;
        if (app.game?.inFlow ? app.game.inFlow() : app.game?.busy?.()) return;
        if (id && world.byId[id] !== undefined) app.game?.select?.(id); else if (!p?.countyId) app.game?.select?.(null);
      }));
    }
    offs.push(app.bus.on('game:select', ({ id } = {}) => { if (has('setTheaterSelected')) { try { R().setTheaterSelected(id && world.byId[id] !== undefined && world.countries[world.byId[id]].parent === 'TWN' ? id : null); } catch { /* ignore */ } } }));
    // the layer can change between day ticks: keep the table on the active one
    offs.push(app.onFrame(() => { if (++frames % 20 === 0 && !destroyed && (app.game?.layer?.() || 'infection') !== lastLayer) { lastLinksDay = -99; sync(ctx.sim.view()); } }));
    offs.push(app.bus.on('renderer:changed', () => { entered = false; }));
  }

  /** Frame a county (theatre) or fall back to a plain camera move. */
  function focusNode(id) {
    const r = R(); const n = world?.countries[world.byId[id]]; if (!r || !n) return;
    const secs = app.settings.isReducedMotion?.() ? 0.01 : 1.4;
    try {
      if (r.isTheater?.() && has('flyToCounty')) { Promise.resolve(r.flyToCounty(id, { seconds: secs })).then((ok) => { if (!ok) r.flyTo?.({ lat: n.lat, lon: n.lon, distance: 1.3, seconds: secs }); }).catch(() => {}); } else r.flyTo?.({ lat: n.lat, lon: n.lon, distance: r.isTheater?.() ? 1.3 : 2.6, seconds: secs });
    } catch { /* cosmetic */ }
  }
  function highlight(ids) { try { if (has('setTheaterHighlighted')) R().setTheaterHighlighted(ids || []); } catch { /* ignore */ } }
  /** The pose behind the setup screens: the island on the right half. */
  function setupPose() { try { R().flyTo?.({ lat: 23.6, lon: 118.6, distance: 3.0, seconds: 0 }); } catch { /* ignore */ } }
  /**
   * For a restored session: has the table built and showing before the curtain lifts (the renderer loads the
   * theatre lazily, so without this the globe shows for a few seconds after a reload). Never blocks for long.
   */
  function preload(ms = 8000) {
    if (!national || !has('enterTheater')) return Promise.resolve(false);
    let timer;
    return Promise.race([enter({ seconds: 0 }), new Promise((r) => { timer = setTimeout(() => r(false), ms); })]).finally(() => clearTimeout(timer));
  }
  function overview() { if (!national || destroyed) return; try { R().flyTo?.({ lat: 23.7, lon: 120.95, distance: 2.35, seconds: app.settings.isReducedMotion?.() ? 0.01 : 1.6 }); } catch { /* ignore */ } }

  function destroy() {
    if (destroyed) return; destroyed = true;
    for (const off of offs.splice(0)) { try { off?.(); } catch { /* ignore */ } }
    const r = R(); if (!r || !national) return;
    try {
      if (has('setTheaterSelected')) r.setTheaterSelected(null);
      highlight([]);
      if (has('setTheaterLinks')) r.setTheaterLinks([]);
      r.setHotspots?.([]);
      if (has('setTheaterValues')) for (const l of LAYERS) r.setTheaterValues(l, {});
      if (r.isTheater?.() && has('exitTheater')) Promise.resolve(r.exitTheater({ seconds: 0 })).catch(() => {});
    } catch (e) { console.warn('[national] stage reset', e); }
  }
  return { start, sync, enter, preload, focusNode, highlight, overview, setupPose, destroy, isNational: national };
}
