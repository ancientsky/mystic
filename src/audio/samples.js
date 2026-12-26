// Recorded instruments (CC0, see docs/AUDIO_API.md). Files are same-origin
// sprites fetched on demand, decoded at 32 kHz and shared by every engine.

import { MANIFEST, TICK } from './manifest.js';

export const CORE = ['piano', 'vn_p', 'va', 'vc_p', 'cb', 'harp', 'horn_p', 'vn_f', 'vc_f', 'perc', 'clarinet', 'flute', 'violin', 'vn_spic', 'va_spic', 'vc_spic', 'cb_spic', 'timp', 'timp_roll', 'trombone', 'horn_f', 'vn_trem', 'vc_trem', 'glock', 'chime'];
/** Smallest set that still sounds like an orchestra, for the low tier. */
export const LIGHT = ['piano', 'vn_p', 'va', 'vc_p', 'cb', 'harp', 'horn_p', 'perc', 'vn_spic', 'vc_spic', 'timp'];

export function createSampleBank({ base = new URL('../../assets/audio/', import.meta.url).href, Offline = globalThis.OfflineAudioContext, fetcher = globalThis.fetch, rate = 32000, parallel = 3 } = {}) {
  const ready = new Map();
  const pending = new Map();
  const failed = new Set();
  const queue = [];
  let active = 0;
  let decoder = null;
  let light = false;

  async function fetchOne(name) {
    const res = await fetcher.call(globalThis, `${base}${name}.mp3`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const bytes = await res.arrayBuffer();
    if (!decoder) {
      try { decoder = new Offline(1, 1, rate); } catch { decoder = new Offline(1, 1, 44100); }
    }
    const buffer = await decoder.decodeAudioData(bytes);
    // Decoders disagree about encoder delay. The sync tick at the head tells us by how much.
    const d = buffer.getChannelData(0);
    const end = Math.min(d.length, Math.floor(0.22 * buffer.sampleRate));
    let at = 0;
    for (let i = 1; i < end; i++) if (Math.abs(d[i]) > Math.abs(d[at])) at = i;
    const shift = Math.abs(d[at]) > 0.1 ? at / buffer.sampleRate - TICK : 0;
    const spec = MANIFEST[name];
    const zones = spec.zones.map(([m, start, len, ls, le]) => ({ m, start: start + shift, len, ls: start + shift + ls, le: start + shift + le, loop: le > 0 }));
    return { name, buffer, zones, keys: spec.keys };
  }

  function pump() {
    while (active < parallel && queue.length) {
      const job = queue.shift();
      active++;
      fetchOne(job.name)
        .then((inst) => { ready.set(job.name, inst); })
        .catch((err) => { failed.add(job.name); console.warn(`[audio] instrument "${job.name}" unavailable, using a synthesised stand-in`, err?.message ?? err); })
        .finally(() => { active--; pending.delete(job.name); job.done(); pump(); });
    }
  }

  const bank = {
    get: (name) => ready.get(name),
    put(name, inst) { ready.set(name, inst); },
    /** Ask for an instrument; resolves when it is usable or has failed for good. */
    want(name, urgent = false) {
      if (!Object.hasOwn(MANIFEST, name) || ready.has(name) || failed.has(name) || !Offline || !fetcher) return Promise.resolve();
      if (light && !LIGHT.includes(name) && !urgent) return Promise.resolve();
      if (!pending.has(name)) {
        pending.set(name, new Promise((done) => { queue[urgent ? 'unshift' : 'push']({ name, done }); }));
        pump();
      }
      return pending.get(name);
    },
    load(names = light ? LIGHT : CORE) { return Promise.all(names.map((n) => bank.want(n))).then(() => undefined); },
    setLight(v) { light = v; },
    info: () => ({
      ready: ready.size, pending: pending.size, failed: [...failed],
      megabytes: Math.round([...ready.values()].reduce((n, i) => n + i.buffer.length * 4, 0) / 1e5) / 10,
    }),
  };
  return bank;
}
