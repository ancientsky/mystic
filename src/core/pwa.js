// Registers the service worker, offers updates at a safe moment and fills the offline cache in the background.
const SW_URL = './sw.js';
/** Trusted Types: the only script URL this app ever builds. */
function trustedUrl() {
  const tt = globalThis.trustedTypes; if (!tt) return SW_URL;
  return tt.createPolicy('mystic-sw', { createScriptURL: (s) => { if (s !== SW_URL) throw new TypeError('blocked script URL'); return s; } }).createScriptURL(SW_URL);
}
export const isSlowConnection = (nav = globalThis.navigator) => { const c = nav?.connection; return !!c && (c.saveData === true || ['slow-2g', '2g', '3g'].includes(c.effectiveType)); };

/**
 * createPwa({ canUpdate() → boolean, onUpdate(apply), onOfflineReady(), warmOptions() }) → { start(), check(), canInstall(), install(), onInstallable(fn) }
 * `onUpdate` fires only while canUpdate() is true; call check() whenever that may have changed. A new version is used
 * only after apply(): until then this window keeps running on the files it was started with.
 */
export function createPwa({ canUpdate, onUpdate, onOfflineReady, warmOptions, nav = globalThis.navigator, win = globalThis, build = globalThis.document?.querySelector('meta[name="build"]')?.content } = {}) {
  let reg = null; let offered = null; let applying = false; let prompt = null; let lastCheck = 0; const listeners = new Set();
  win.addEventListener?.('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; listeners.forEach((f) => f(true)); });
  win.addEventListener?.('appinstalled', () => { prompt = null; listeners.forEach((f) => f(false)); });
  const ask = (worker, msg) => new Promise((ok) => { const ch = new MessageChannel(); ch.port1.onmessage = (e) => ok(e.data); worker.postMessage(msg, [ch.port2]); });
  async function apply() {
    if (applying || !reg?.waiting) return { ok: false };
    applying = true; const answer = await ask(reg.waiting, { type: 'update' });
    if (!answer?.ok) { applying = false; offered = null; }
    return answer ?? { ok: false };
  }
  function check() {
    const w = reg?.waiting;
    if (w && nav.serviceWorker.controller && offered !== w && canUpdate()) { offered = w; onUpdate(apply); }
    if (reg && Date.now() - lastCheck > 30 * 60_000) { lastCheck = Date.now(); reg.update().catch(() => {}); }
  }
  async function start() {
    if (!nav?.serviceWorker || !build || build === 'dev') return;
    const first = !nav.serviceWorker.controller;
    nav.serviceWorker.addEventListener('controllerchange', () => { if (applying) win.location.reload(); });
    try { reg = await nav.serviceWorker.register(trustedUrl(), { scope: './', updateViaCache: 'none' }); } catch (e) { console.warn('[pwa] no offline support:', e?.message ?? e); return; }
    lastCheck = Date.now();
    const watch = () => { const w = reg.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') check(); }); };
    reg.addEventListener('updatefound', watch); watch(); check();
    setInterval(check, 4000); // cutscenes and closing curtains end at their own pace
    const active = (await nav.serviceWorker.ready).active; const done = await ask(active, { type: 'warm', ...warmOptions() });
    if (first && done?.failed === 0) onOfflineReady();
  }
  return {
    start, check, canInstall: () => !!prompt,
    async install() { const p = prompt; prompt = null; listeners.forEach((f) => f(false)); await p?.prompt(); },
    onInstallable: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  };
}
