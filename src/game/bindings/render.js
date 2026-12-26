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
  // story look (campaigns): { grade, amount, belief: bool, handsets: bool, fog: 0..1 } or null; see setLook()
  let look = null; let framed = false; let channelsOn = false; const handsets = []; let lastGlitchDay = -99;

  function subscribe() {
    for (const off of offs) { try { off?.(); } catch { /* renderer already gone */ } }
    offs = [];
    const r = R(); if (!r?.on) return;
    offs.push(r.on('pick', (p) => { for (const fn of [...pickFns]) fn(p || {}); }));
    offs.push(r.on('hover', (p) => { for (const fn of [...hoverFns]) fn(p || {}); }));
  }
  const offRenderer = app.bus.on('renderer:changed', () => { subscribe(); markerSig = ''; mood = { grade: '', amount: 0 }; });
  subscribe();

  let eraYear = 0;
  function start(view, { camera } = {}) {
    const r = R();
    doy0 = dayOfYear(view.startISO); day = view.day;
    eraYear = Number.isFinite(view.era?.year) ? view.era.year : 0;
    r.stopShots?.(); r.setInteractive?.(true); r.setAutoRotate?.(false);
    // regions of a focus country (abroad campaign); Taiwan's counties have the table map instead
    r.setRegions?.((world?.countries || []).filter((c) => c.parent && c.parent !== 'TWN').map(({ id, lat, lon }) => ({ id, lat, lon })));
    if (has('setViewOffset')) r.setViewOffset(0, 0.02);
    r.setActiveLayer?.(layer);
    if (reducedMotion()) r.setFx?.({ pattern: 0 });
    if (camera && !r.isTheater?.()) r.flyTo?.({ lat: camera.lat, lon: camera.lon, distance: camera.distance, seconds: 0 });
    for (const c of view.countries) prevVax[c.ci] = c.vaxCoverage || 0;
    syncDay(view, 0, true);
  }

  /** Push one day of data to the globe. `tension` comes from game/threat.js. */
  function syncDay(view, tension = 0, force = false) {
    const r = R(); if (!r || disposed) return;
    day = view.day; pulsesToday = 0;
    r.setCountryValues?.(layer, layerValues(view, layer));
    r.setHotspots?.(hotspotList(view, world));
    if (force || day - lastFlightDay >= 2) { lastFlightDay = day; r.setFlights?.(eraYear && eraYear < 1930 ? [] : flightList(view, world, routes)); }   // no air routes before airlines
    if (has('setCityGlows') && (force || day - lastGlowDay >= 3)) { lastGlowDay = day; r.setCityGlows(cityGlowList(view, cities, glows)); }
    let sig = `${originCi}|${view.surveillance?.labnet?.level || 0}`;
    for (const t of view.teams) sig += `|${t.id}${t.status[0]}${t.ci}`;
    if (sig !== markerSig) { markerSig = sig; r.setMarkers?.(markerList(view, world, { labs, originCi })); }
    const next = moodGrade(mood, { tension, receding: view.global.rt ? view.global.rt.est < 0.95 && view.global.repCases > 50 : false, detected: view.global.detected, ended: view.ended });
    // a campaign's own grade holds until the engine's reading turns extreme (crisis) or the run ends
    const want = look?.grade && !view.ended && next.grade !== 'crisis' ? { grade: look.grade, amount: look.amount ?? 0.85 } : next;
    if (want.grade !== mood.grade || Math.abs(want.amount - mood.amount) > 0.08) { mood = want; if (has('setMood')) r.setMood({ grade: want.grade, amount: want.amount, seconds: force ? 0.6 : 4 }); }
    syncChannels(view);
    if (!quiet) shipVaccines(view);
  }

  /**
   * Story channels of the globe (RENDER_API r3): lockdown puts a country's lights out, thin surveillance drains its
   * colour, a spreading narrative lies over it as amber haze with handsets lighting up in its cities.
   */
  function syncChannels(view) {
    if (!has('setCountryChannel')) return;
    const r = R(); const lights = {}; const fog = {}; const belief = {}; let any = false;
    const baseFog = Math.max(0, Math.min(1, look?.fog ?? 0));
    for (const c of view.countries) {
      const st = c.stringency > 1 ? c.stringency / 100 : (c.stringency || 0);
      if (eraYear && eraYear < 1930) { lights[c.id] = eraYear < 1900 ? 1 : 0.8; any = true; }      // before electric cities: the night side stays dark
      else if (st > 0.25) { lights[c.id] = Math.min(1, (st - 0.25) / 0.6); any = true; }
      const known = c.repCases > 0 || c.status === 'signal';
      const f = Math.max(known && (c.intel || 0) < 1 ? 0.45 - 0.3 * (c.intel || 0) : 0, known ? baseFog * 0.8 : 0);
      if (f > 0.05) { fog[c.id] = f; any = true; }
      if (look?.belief && c.infodemic > 0.08) { belief[c.id] = Math.min(1, c.infodemic * 1.15); any = true; }
    }
    if (!any && !channelsOn) return;
    channelsOn = any;
    r.setCountryChannel('lights', lights); r.setCountryChannel('fog', fog); r.setCountryChannel('belief', belief);
    if (has('setHandsets')) {
      let k = 0;
      if (look?.handsets) for (let i = 0; i < cities.length && k < 600; i++) {
        const city = cities[i]; const b = belief[view.countries[city.ci]?.id] || 0; if (b < 0.12) continue;
        const o = handsets[k] || (handsets[k] = { lat: 0, lon: 0, intensity: 0 }); o.lat = city.lat; o.lon = city.lon; o.intensity = Math.min(1, b * (0.35 + 0.65 * city.weight)); k++;
      }
      if (k || handsets.length) { handsets.length = k; r.setHandsets(handsets); }
    }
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
  /** Fly to a place. `dof` (0..1) pulls focus onto it: the rest of the frame softens (medium quality and up). */
  function focus(target, { distance, seconds = 1.6, dof } = {}) {
    const r = R(); if (!r) return Promise.resolve(false);
    const c = typeof target === 'string' ? world.countries[world.byId[target]] : Number.isInteger(target) ? world.countries[target] : target;
    if (!c) return Promise.resolve(false);
    const secs = reducedMotion() ? 0.01 : seconds;
    if (c.id && has('flyToCountry') && distance === undefined) return Promise.resolve(r.flyToCountry(c.id, { seconds: secs })).then((ok) => ok || r.flyTo?.({ lat: c.lat, lon: c.lon, distance: 2.5, seconds: secs }));
    racked = dof > 0;
    return Promise.resolve(r.flyTo?.({ lat: c.lat, lon: c.lon, distance: distance ?? 2.5, seconds: secs, ...(dof !== undefined && !reducedMotion() ? { dof, focus: 0.5 } : {}) }));
  }
  let racked = false;
  /** Let the focus go again after a decision (a short move in place back to a sharp frame). */
  function releaseFocus() { if (!racked) return; racked = false; const r = R(); try { const p = r?.getCameraPose?.(); if (p) r.flyTo?.({ lat: p.lat, lon: p.lon, distance: p.distance, tilt: p.tilt, seconds: reducedMotion() ? 0.01 : 1.2, dof: 0 })?.catch?.(() => {}); } catch { /* optional */ } }
  /** Shift the globe sideways to make room for a card (decision modal, ending). */
  function setOffset(x, y) { if ((offset[0] !== x || offset[1] !== y) && has('setViewOffset')) { offset = [x, y]; R().setViewOffset(x, y); } }

  /**
   * Frame the globe around a card. margins = { left, right, top, bottom } as viewport fractions, or null to restore.
   * Uses the renderer's safe area (subject on a third of the free rectangle, night side lit from the limb) where it
   * exists, else the old sideways offset.
   */
  function frameFor(margins) {
    const r = R(); if (!r) return;
    if (has('setSafeArea')) {
      if (margins) { r.setSafeArea({ anchor: [0.5, 0.47], ...margins }); framed = true; if (has('setFraming')) r.setFraming({ sunAssist: 0.6 }); }
      else if (framed) { framed = false; r.setSafeArea(null); if (has('setFraming')) r.setFraming({ sunAssist: 0 }); if (has('setViewOffset')) { offset = [0, 0.02]; r.setViewOffset(0, 0.02); } }
      return;
    }
    if (margins) setOffset(-((margins.right || 0) - (margins.left || 0)) * 0.38, 0.02); else setOffset(0, 0.02);
  }
  /** New-game hero shot on what the player knows (never a hidden origin). Resolves false where unsupported. */
  function establishing(at, o = {}) {
    if (!has('playEstablishing') || reducedMotion() || !at) return Promise.resolve(false);
    try { return Promise.resolve(R().playEstablishing({ lat: at.lat, lon: at.lon, distance: o.distance ?? 2.2, seconds: o.seconds ?? 9 })).catch(() => false); } catch { return Promise.resolve(false); }
  }
  /** Integrity glitch: rare (at most one a day), short, never with reduced motion. */
  function glitch(amount = 0.8) { if (!has('glitch') || reducedMotion() || day === lastGlitchDay) return; lastGlitchDay = day; try { R().glitch(Math.min(1, amount), 0.14); } catch { /* optional */ } }

  return {
    LAYERS: LAYER_IDS, start, syncDay, onEvent, setLayer, getLayer: () => layer, select, getSelected: () => selected, focus, setOffset,
    frameFor, establishing, glitch, releaseFocus,
    /** Campaign look: { grade, amount, belief, handsets, fog } | null. Applied on the next syncDay. */
    setLook(l) { look = l && typeof l === 'object' ? { ...l } : null; },
    skipShots() { try { R()?.stopShots?.(); } catch { /* optional */ } },
    pulse, transit,
    highlight(ids) { R().setHighlighted?.(ids || []); },
    setQuiet(v) { quiet = !!v; },
    setOrigin(ci) { originCi = Number.isInteger(ci) ? ci : -1; markerSig = ''; }, getOrigin: () => originCi,
    setInteractive(v) { R().setInteractive?.(!!v); },
    legend(id) { try { return R().getLayerLegend?.(id) || null; } catch { return null; } },
    camera() { try { if (R().isTheater?.()) return null; /* a theatre pose is not a globe pose: the campaign's stage owns it */ const p = R().getCameraPose?.(); return p ? { lat: p.lat, lon: p.lon, distance: p.distance } : null; } catch { return null; } },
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
      try { r.setRegions?.([]); } catch { /* ignore */ }
      try {
        r.setSelected?.(null); r.setHighlighted?.([]); r.setHotspots?.([]); r.setFlights?.([]); r.setMarkers?.([]);
        if (has('setCityGlows')) r.setCityGlows([]);
        if (has('setCountryChannel')) for (const ch of ['lights', 'fog', 'belief']) r.setCountryChannel(ch, {});
        if (has('setHandsets')) r.setHandsets([]);
        if (has('setSafeArea')) r.setSafeArea(null); if (has('setFraming')) r.setFraming({ sunAssist: 0 });
        for (const id of LAYER_IDS) r.setCountryValues?.(id, {});
        r.setActiveLayer?.(null); if (has('setMood')) r.setMood({ grade: 'neutral', amount: 1 });
        if (has('setViewOffset')) r.setViewOffset(0, 0);
        r.setInteractive?.(false);
      } catch (e) { console.warn('[game] renderer reset', e); }
    },
  };
}
