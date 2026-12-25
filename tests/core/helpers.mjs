// Tiny in-memory localStorage shim with an optional quota (UTF-16 units).
export function shim(quota = Infinity) {
  const map = new Map();
  return {
    map,
    get length() { return map.size; },
    key: (i) => [...map.keys()][i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem(k, v) {
      let used = 0;
      for (const [kk, vv] of map) if (kk !== k) used += kk.length + vv.length;
      if (used + k.length + v.length > quota) { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; }
      map.set(k, String(v));
    },
    removeItem: (k) => { map.delete(k); },
  };
}
