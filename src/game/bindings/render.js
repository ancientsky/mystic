// Sim → renderer binding. Owns no loop: `syncDay` runs once per simulated day, `frame` once per render frame
// (numbers only, no allocations). Every optional renderer API is feature-detected.
import { LAYER_IDS, layerValues, baseRoutes, flightList, labSites, markerList, hotspotList, glowCities, cityGlowList,
  dayOfYear, sunTime, transitSeconds, pulseFor, moodGrade } from './mappers.js';

export function createRenderBinding({ app, world, clock, reducedMotion = () => false }) {
  const R = () => app.renderer;
  const has = (name) => typeof R()?.[name] === 'function';
  const routes = baseRoutes(world);
  const labs = labSites(world);
  const cities = glowCities(world);
  const glows = [];
  const n = world.countries.length;
  const prevVax = new Float32Array(n);
  const pickFns = new Set(); const hoverFns = new Set();
  let layer = 'infection'; let selected = null; let originCi = -1; let doy0 = 0; let day = 0;
  let mood = { grade: '', amount: 0 }; let markerSig = ''; let lastGlowDay = -99; let lastFlightDay = -99; let lastShipDay = -99;
  let quiet = false; let pulsesToday = 0; let offs = []; let disposed = false; let offset = [0, 0];

  function subscribe() {
    for (const off of offs) { try { off?.(); } catch { /* renderer already gone */ } }
    offs = [];
    const r = R(); if (!r?.on) return;
    offs.push(r.on('pick', (p) => { for (const fn of [...pickFns]) fn(p || {}); }));
    offs.push(r.on('hover', (p) => { for (const fn of [...hoverFns]) fn(p || {}); }));
  }
  const offRenderer = app.bus.on('renderer:changed', () => { subscribe(); markerSig = ''; mood = { grade: '', amount: 0 }; });
  subscribe();

  function start(view, { camera } = {}) {
    const r = R();
    doy0 = dayOfYear(view.startISO); day = view.day;
    r.stopShots?.(); r.setInteractive?.(true); r.setAutoRotate?.(false);
    if (has('setViewOffset')) r.setViewOffset(0, 0.02);
    r.setActiveLayer?.(layer);
    if (reducedMotion()) r.setFx?.({ pattern: 0 });
    if (camera) r.flyTo?.({ lat: camera.lat, lon: camera.lon, distance: camera.distance, seconds: 0 });
    for (const c of view.countries) prevVax[c.ci] = c.vaxCoverage || 0;
    syncDay(view, 0, true);
  }

  /** Push one day of data to the globe. `tension` comes from game/threat.js. */
  function syncDay(view, tension = 0, force = false) {
    const r = R(); if (!r || disposed) return;
    day = view.day; pulsesToday = 0;
    r.setCountryValues?.(layer, layerValues(view, layer));
    r.setHotspots?.(hotspotList(view, world));
    if (force || day - lastFlightDay >= 2) { lastFlightDay = day; r.setFlights?.(flightList(view, world, routes)); }
    if (has('setCityGlows') && (force || day - lastGlowDay >= 3)) { lastGlowDay = day; r.setCityGlows(cityGlowList(view, cities, glows)); }
    let sig = `${originCi}|${view.surveillance?.labnet?.level || 0}`;
    for (const t of view.teams) sig += `|${t.id}${t.status[0]}${t.ci}`;
    if (sig !== markerSig) { markerSig = sig; r.setMarkers?.(markerList(view, world, { labs, originCi })); }
    const next = moodGrade(mood, { tension, receding: view.global.rt ? view.global.rt.est < 0.95 && view.global.repCases > 50 : false, detected: view.global.detected, ended: view.ended });
    if (next.grade !== mood.grade || Math.abs(next.amount - mood.amount) > 0.08) { mood = next; if (has('setMood')) r.setMood({ grade: next.grade, amount: next.amount }); }
    if (!quiet) shipVaccines(view);
  }

  // Vaccine consignments: every few days, a shipment arcs from headquarters to the countries whose coverage grew most.
  function shipVaccines(view) {
    if (!view.global.vaccine?.ready || day - lastShipDay < 5) return;
    lastShipDay = day;
    let a = -1; let b = -1; let ga = 0; let gb = 0;
    for (const c of view.countries) {
      const gain = ((c.vaxCoverage || 0) - prevVax[c.ci]) * Math.sqrt(world.countries[c.ci].pop);
      prevVax[c.ci] = c.vaxCoverage || 0;
      if (gain > ga) { b = a; gb = ga; a = c.ci; ga = gain; } else if (gain > gb) { b = c.ci; gb = gain; }
    }
    for (const ci of [a, b]) if (ci >= 0) transit('vaccine', view.hq, world.countries[ci], 5, `vax-${ci}`);
  }

  function transit(kind, from, to, seconds, id) {
    if (quiet || disposed || !from || !to) return;
    try { R().spawnTransit?.({ id: id || `${kind}-${day}-${to.lat.toFixed(1)}`, kind, from: [from.lat, from.lon], to: [to.lat, to.lon], seconds })?.catch?.(() => {}); } catch { /* cosmetic */ }
  }
  function pulse(ci, kind, scale = 1) {
    const c = world.countries[ci]; if (!c || quiet || disposed || pulsesToday >= 6) return;
    pulsesToday++;
    try { R().spawnPulse?.({ lat: c.lat, lon: c.lon, kind, scale }); } catch { /* cosmetic */ }
  }

  /** React to one SimEvent: pulses, team transits, sample couriers. */
  function onEvent(ev, view) {
    if (ev.type === 'alert' && ev.key === 'sim.news.outbreak_detected' && originCi < 0 && Number.isInteger(ev.ci)) { originCi = ev.ci; markerSig = ''; }
    if (quiet) return;
    const p = pulseFor(ev); if (p) pulse(ev.ci, p.kind, p.scale);
    if (ev.type === 'team' && ev.key === 'sim.news.team_dispatched' && Number.isInteger(ev.from)) {
      transit('team', world.countries[ev.from], world.countries[ev.ci], transitSeconds((ev.eta ?? view.day + 1) - view.day, clock.getSpeed(), clock.secondsPerDay()), `team-${ev.team}`);
    } else if (ev.type === 'alert' && ev.key === 'sim.news.signal_confirmed') transit('sample', world.countries[ev.ci], view.hq, 4, `sample-${ev.ci}`);
  }

  function setLayer(id, view) {
    if (!LAYER_IDS.includes(id)) return false;
    layer = id;
    if (view) R().setCountryValues?.(layer, layerValues(view, layer));
    R().setActiveLayer?.(layer);
    return true;
  }
  function select(id) { selected = id || null; R().setSelected?.(selected); }
  function focus(target, { distance, seconds = 1.6 } = {}) {
    const r = R(); if (!r) return Promise.resolve(false);
    const c = typeof target === 'string' ? world.countries[world.byId[target]] : Number.isInteger(target) ? world.countries[target] : target;
    if (!c) return Promise.resolve(false);
    const secs = reducedMotion() ? 0.01 : seconds;
    if (c.id && has('flyToCountry') && distance === undefined) return Promise.resolve(r.flyToCountry(c.id, { seconds: secs })).then((ok) => ok || r.flyTo?.({ lat: c.lat, lon: c.lon, distance: 2.5, seconds: secs }));
    return Promise.resolve(r.flyTo?.({ lat: c.lat, lon: c.lon, distance: distance ?? 2.5, seconds: secs }));
  }
  /** Shift the globe sideways to make room for a card (decision modal, ending). */
  function setOffset(x, y) { if ((offset[0] !== x || offset[1] !== y) && has('setViewOffset')) { offset = [x, y]; R().setViewOffset(x, y); } }

  return {
    LAYERS: LAYER_IDS, start, syncDay, onEvent, setLayer, getLayer: () => layer, select, getSelected: () => selected, focus, setOffset,
    pulse, transit,
    highlight(ids) { R().setHighlighted?.(ids || []); },
    setQuiet(v) { quiet = !!v; },
    setOrigin(ci) { originCi = Number.isInteger(ci) ? ci : -1; markerSig = ''; }, getOrigin: () => originCi,
    setInteractive(v) { R().setInteractive?.(!!v); },
    legend(id) { try { return R().getLayerLegend?.(id) || null; } catch { return null; } },
    camera() { try { const p = R().getCameraPose?.(); return p ? { lat: p.lat, lon: p.lon, distance: p.distance } : null; } catch { return null; } },
    screen(lat, lon, out) { return R().getScreenPosition?.(lat, lon, out) || out; },
    onPick(fn) { pickFns.add(fn); return () => pickFns.delete(fn); },
    onHover(fn) { hoverFns.add(fn); return () => hoverFns.delete(fn); },
    /** Per-frame: advance the sun gently. Numbers only. */
    frame() { if (!disposed) R()?.setSunTime?.(sunTime(doy0, day, clock.fraction())); },
    destroy() {
      disposed = true; offRenderer();
      for (const off of offs) { try { off?.(); } catch { /* ignore */ } }
      pickFns.clear(); hoverFns.clear();
      const r = R(); if (!r) return;
      try {
        r.setSelected?.(null); r.setHighlighted?.([]); r.setHotspots?.([]); r.setFlights?.([]); r.setMarkers?.([]);
        if (has('setCityGlows')) r.setCityGlows([]);
        for (const id of LAYER_IDS) r.setCountryValues?.(id, {});
        r.setActiveLayer?.(null); if (has('setMood')) r.setMood({ grade: 'neutral', amount: 1 });
        if (has('setViewOffset')) r.setViewOffset(0, 0);
        r.setInteractive?.(false);
      } catch (e) { console.warn('[game] renderer reset', e); }
    },
  };
}
