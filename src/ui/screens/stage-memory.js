// What the 3D stage was last told, kept so that the flat map can take over in the middle of an operation with the same
// layer, values, selection, hot spots, routes, camera and table. Wraps the renderer's own methods in place. Pure of DOM.
const KEYED = new Set(['setCountryValues', 'setCountryChannel', 'setTheaterValues', 'setTheaterChannel']);   // one memory per first argument
const LISTS = ['setHotspots', 'setFlights', 'setMarkers'];   // these go to whichever space is showing
const SKIP = new Set(['setQuality', 'setAutoQuality', 'setSunTime', 'setCameraPose']);

/** rememberStage(renderer) → { take() → (next) => Promise }: `take` before the old stage is disposed, call the result with the new one. */
export function rememberStage(r) {
  const last = new Map(); let table = null;
  const wrap = (name, note) => { const f = r[name]; if (typeof f === 'function') r[name] = (...a) => { note(a); return f.apply(r, a); }; };
  for (const name of Object.keys(r)) if (/^set[A-Z]/.test(name) && !SKIP.has(name)) wrap(name, (a) => { last.set(KEYED.has(name) ? `${name}:${a[0]}` : name, [name, a]); });
  const enter = r.enterTheater; if (enter) r.enterTheater = (id, ...a) => { const way = Promise.resolve(enter.call(r, id, ...a)); table = id; way.then((ok) => { if (!ok && !r.isTheater?.()) table = null; }, () => { table = null; }); return way; };
  wrap('exitTheater', () => { table = null; });
  return {
    take() {
      let pose = null; try { pose = r.isTheater?.() ? null : r.getCameraPose?.() ?? null; } catch { /* lost with the context */ }
      const calls = [...last.values()]; const at = table;
      return async (next) => {
        const tell = ([name, a]) => { try { next[name]?.(...a); } catch (e) { console.warn('[stage] replay', name, e); } };
        calls.forEach(tell);
        if (pose && Number.isFinite(pose.lat)) tell(['flyTo', [{ lat: pose.lat, lon: pose.lon, distance: pose.distance, seconds: 0 }]]);
        if (at && await next.enterTheater?.(at, { seconds: 0 })) calls.filter(([name]) => LISTS.includes(name)).forEach(tell);
      };
    },
  };
}
