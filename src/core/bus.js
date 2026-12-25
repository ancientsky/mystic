// Tiny synchronous event bus shared by all subsystems.
export function createBus() {
  const map = new Map();
  const on = (type, fn) => {
    if (!map.has(type)) map.set(type, new Set());
    map.get(type).add(fn);
    return () => map.get(type)?.delete(fn);
  };
  const once = (type, fn) => {
    const off = on(type, (p) => { off(); fn(p); });
    return off;
  };
  const emit = (type, payload) => {
    const set = map.get(type);
    if (!set) return;
    for (const fn of [...set]) {
      try { fn(payload); } catch (err) { console.error(`[bus] handler for "${type}" failed`, err); }
    }
  };
  return { on, once, emit };
}
export const bus = createBus();
