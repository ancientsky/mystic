// Pure mappers from the fog-of-war view to renderer inputs. Nothing here touches the DOM or the renderer,
// and nothing reads ground truth: the map can only ever show what surveillance reports.
export const LAYER_IDS = Object.freeze(['infection', 'reported', 'deaths', 'immunity', 'policy', 'trust', 'alert']);
const EPI_LAYERS = new Set(['infection', 'reported', 'deaths', 'alert']);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

/**
 * Country values for one map layer. Countries with nothing reported are omitted on epidemiological layers
 * ("no data", not "zero"), and poorly observed countries are drawn fainter: intel modulates certainty.
 */
export function layerValues(view, layer) {
  const out = {};
  if (!view || !LAYER_IDS.includes(layer)) return out;
  const epi = EPI_LAYERS.has(layer);
  for (const c of view.countries) {
    const v = c.layers?.[layer];
    if (!(v >= 0)) continue;
    if (epi) {
      if (v < 0.004) continue;
      const certainty = layer === 'alert' ? 1 : 0.72 + 0.0934 * Math.min(3, c.intel || 0);
      out[c.id] = clamp01(Math.pow(v, 0.85) * certainty);
    } else out[c.id] = clamp01(v);
  }
  return out;
}

/** The busiest air links of the world, computed once: [{ id, a, b, w }] with w normalised to 0..1. */
export function baseRoutes(world, max = 44) {
  const air = world?.links?.air || [];
  const top = air.slice().sort((x, y) => y[2] - x[2]).slice(0, max);
  const wMax = top.length ? top[0][2] || 1 : 1;
  return top.map(([a, b, w]) => ({ id: `${world.countries[a].id}-${world.countries[b].id}`, a, b, w: Math.sqrt(clamp01(w / wMax)) }));
}

/**
 * Flight arcs: the standing network (thinned by border measures and travel advice) plus the routes on which the
 * view suspects importation, tinted by `infected`.
 */
export function flightList(view, world, routes) {
  const out = []; const seen = new Map();
  const adv = 1 - 0.14 * (view.global?.travelAdvisory || 0);
  for (const r of routes) {
    const ca = view.countries[r.a]; const cb = view.countries[r.b];
    const closed = Math.max(ca?.npi?.border || 0, cb?.npi?.border || 0) / 3;
    const load = (0.22 + 0.6 * r.w) * (1 - 0.94 * closed) * adv;
    if (load < 0.05) continue;
    const A = world.countries[r.a]; const B = world.countries[r.b];
    const f = { id: r.id, from: [A.lat, A.lon], to: [B.lat, B.lon], load, infected: 0 };
    seen.set(r.id, f); out.push(f);
  }
  for (const f of view.flights || []) {
    const hit = seen.get(f.id) || seen.get(`${f.toId}-${f.fromId}`);
    if (hit) { hit.infected = Math.max(hit.infected, f.infected); hit.load = Math.max(hit.load, f.load * 0.8); }
    else out.push({ id: f.id, from: f.from, to: f.to, load: Math.max(0.12, f.load), infected: f.infected });
  }
  return out;
}

/** One reference-laboratory site per region (the best prepared member), in a stable order. */
export function labSites(world) {
  const out = [];
  for (const rid of Object.keys(world?.regions || {})) {
    let best = -1;
    for (const ci of world.regions[rid].members) if (best < 0 || (world.countries[ci].ghs || 0) > (world.countries[best].ghs || 0)) best = ci;
    if (best >= 0) out.push(best);
  }
  return out.sort((a, b) => (world.countries[b].ghs || 0) - (world.countries[a].ghs || 0));
}

/** Map markers: headquarters, teams on site, reference labs unlocked by the lab network, and the index country. */
export function markerList(view, world, { labs = [], originCi = -1 } = {}) {
  const out = [{ id: 'hq', lat: view.hq.lat, lon: view.hq.lon, kind: 'hq' }];
  const seenAt = new Map();
  for (const t of view.teams) {
    if (t.status !== 'active') continue;
    const n = seenAt.get(t.ci) || 0; seenAt.set(t.ci, n + 1);
    const ang = n * 2.4; const rad = n ? 0.9 + 0.35 * n : 0;
    out.push({ id: `team-${t.id}`, lat: t.lat + Math.cos(ang) * rad, lon: t.lon + Math.sin(ang) * rad, kind: 'team' });
  }
  const labCount = Math.min(labs.length, 4 * (view.surveillance?.labnet?.level || 0));
  for (let i = 0; i < labCount; i++) { const c = world.countries[labs[i]]; out.push({ id: `lab-${c.id}`, lat: c.lat + 0.8, lon: c.lon - 1.1, kind: 'lab' }); }
  if (originCi >= 0 && world.countries[originCi]) { const c = world.countries[originCi]; out.push({ id: 'origin', lat: c.lat, lon: c.lon, kind: 'origin' }); }
  return out;
}

/** Outbreak foci from the view, plus a rotating ring where a variant was recently detected. */
export function hotspotList(view, world) {
  const out = (view.hotspots || []).map((s) => ({ id: s.id, lat: s.lat, lon: s.lon, intensity: clamp01(s.intensity), kind: s.kind }));
  for (const s of view.strains || []) {
    if (!s.id || !(view.day - s.detectedDay < 45)) continue;
    const c = world.countries[world.byId[s.country]]; if (!c) continue;
    out.push({ id: `variant-${s.id}`, lat: c.lat + 1.2, lon: c.lon + 1.2, intensity: 0.75, kind: 'variant' });
  }
  return out;
}

/** Stable, index-aligned city list for setCityGlows: the largest cities, never reordered. */
export function glowCities(world, max = 320) {
  const list = (world?.cities || []).filter((c) => Number.isInteger(c.ci) && c.ci >= 0 && c.ci < world.countries.length).slice().sort((a, b) => b.pop - a.pop).slice(0, max);
  const top = Math.log10(Math.max(10, list[0]?.pop || 1e7));
  return list.map((c) => ({ ci: c.ci, lat: c.lat, lon: c.lon, weight: clamp01(Math.log10(Math.max(10, c.pop)) / top), radiusKm: Math.round(Math.min(150, 35 + 95 * Math.sqrt(c.pop / 3e7))) }));
}
/** Fill `out` (same length and order as `cities`) with ember intensities from reported incidence. */
export function cityGlowList(view, cities, out = []) {
  for (let i = 0; i < cities.length; i++) {
    const city = cities[i]; const c = view.countries[city.ci];
    const hot = c && (c.status === 'outbreak' || c.status === 'epidemic' || c.status === 'cases' || c.status === 'declining') ? c.layers.infection : 0;
    const intensity = hot > 0.02 ? clamp01(Math.pow(hot, 1.15) * (0.3 + 0.7 * city.weight) * (0.75 + 0.0834 * (c.intel || 0))) : 0;
    const o = out[i] || (out[i] = { lat: city.lat, lon: city.lon, intensity: 0, radiusKm: city.radiusKm });
    o.intensity = intensity;
  }
  out.length = cities.length;
  return out;
}

const DAY_MS = 86400000;
/** Day of year (0-based) of an ISO date. */
export function dayOfYear(iso) { const t = Date.parse(`${iso}T00:00:00Z`); const y = Date.UTC(new Date(t).getUTCFullYear(), 0, 1); return Number.isFinite(t) ? Math.floor((t - y) / DAY_MS) : 0; }
/**
 * Sun position for the renderer: the integer part follows the calendar (seasons), the fraction drifts slowly so the
 * terminator crosses the globe about once every `period` simulated days instead of strobing once per day.
 */
export function sunTime(doy0, day, frac = 0, period = 120) { return Math.floor(doy0 + day) + (((day + frac) / period + 0.35) % 1); }

/** Seconds a transit animation should take for a journey of `days` at the current game speed. */
export function transitSeconds(days, speed = 1, secondsPerDay = 1.5) { return Math.min(9, Math.max(2.4, ((days || 1) * secondsPerDay) / Math.max(1, speed))); }

const NEWS_PULSE = {
  'sim.news.first_case': ['alert', 1], 'sim.news.hospital_overload': ['alert', 1.4], 'sim.news.country_cleared': ['success', 1.2],
  'sim.news.country_resurgence': ['alert', 1.1], 'sim.news.coverup_exposed': ['alert', 1.2], 'sim.news.coverup_found': ['alert', 1], 'sim.news.lockdown_on': ['alert', 0.8],
};
/** Map pulse for a SimEvent: { kind, scale } or null. Only events tied to a place produce one. */
export function pulseFor(ev) {
  if (!ev || !Number.isInteger(ev.ci) || ev.ci < 0) return null;
  if (ev.type === 'alert') return ev.sev === 'critical' ? { kind: 'spillover', scale: 1.5 } : { kind: 'alert', scale: 1.1 };
  if (ev.type === 'variant') return { kind: 'spillover', scale: 1.2 };
  if (ev.type === 'signal') return { kind: 'alert', scale: 0.6 };
  if (ev.type === 'team') return ev.key === 'sim.news.team_arrived' ? { kind: 'success', scale: 0.7 } : null;
  if (ev.pulse === 'success') return { kind: 'success', scale: 1 };
  if (ev.pulse === 'alert') return { kind: 'alert', scale: 1 };
  const m = NEWS_PULSE[ev.key];
  if (m) return { kind: m[0], scale: m[1] };
  if (ev.type === 'decision') return { kind: 'alert', scale: 0.9 };
  return null;
}

/**
 * Colour-grading mood with hysteresis. prev = { grade }. Returns { grade, amount }.
 * crisis is entered above 0.72 and left below 0.58 so that the picture does not flicker between looks.
 */
export function moodGrade(prev, { tension = 0, receding = false, detected = false, ended = null } = {}) {
  if (ended) {
    const tone = ended.tone;
    return { grade: tone === 'triumphant' ? 'hope' : tone === 'bittersweet' ? 'neutral' : 'elegy', amount: 1 };
  }
  const was = prev?.grade || 'cold';
  if (tension > 0.72 || (was === 'crisis' && tension > 0.58)) return { grade: 'crisis', amount: Math.min(1, 0.45 + 0.6 * tension) };
  if (detected && receding && (tension < 0.45 || (was === 'hope' && tension < 0.55))) return { grade: 'hope', amount: 0.7 };
  if (!detected) return { grade: 'cold', amount: 0.8 };
  return { grade: 'neutral', amount: 1 };
}
