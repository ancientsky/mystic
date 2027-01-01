// Full screen: entered on the player's first press (browsers refuse it without one), and never forced back on after the player leaves it.
// Never call this file fullscreen.js: uBlock Origin blocks that name on github.io (a rule against scam pages), and then the whole game does not start.

/**
 * createFullscreen({ doc, win }) → { supported, installed(), active(), offered(), enter() → Promise<boolean>, exit(), toggle(), auto(wanted) → Promise<boolean|null>, onChange(fn) → off, needsHomeScreen() }
 * `offered()` says whether a button makes sense: false where the browser has no such feature, or the window already fills the screen by itself (installed app, F11).
 */
export function createFullscreen({ doc = globalThis.document, win = globalThis } = {}) {
  const root = doc.documentElement; const listeners = new Set(); let left = false; let was = false;
  const request = root.requestFullscreen ?? root.webkitRequestFullscreen; // the prefix: Safari before 16.4
  const supported = !!request && (doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? false);
  const mode = (m) => !!win.matchMedia?.(`(display-mode: ${m})`).matches;
  const active = () => !!(doc.fullscreenElement ?? doc.webkitFullscreenElement);
  const installed = () => mode('standalone') || (mode('fullscreen') && !active()) || win.navigator?.standalone === true;
  const offered = () => supported && (active() || !mode('fullscreen'));
  const changed = () => { const on = active(); if (was && !on) left = true; was = on; for (const fn of [...listeners]) fn(on); };
  for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) doc.addEventListener(ev, changed);
  win.matchMedia?.('(display-mode: fullscreen)').addEventListener?.('change', () => { for (const fn of [...listeners]) fn(active()); });

  /** Must be called inside a press or key handler. Resolves to false when the browser refuses. */
  async function enter() {
    if (active()) return true;
    if (!offered()) return false;
    try { await request.call(root, { navigationUI: 'hide' }); left = false; return true; } catch { return false; }
  }
  async function exit() { try { await (doc.exitFullscreen ?? doc.webkitExitFullscreen)?.call(doc); } catch { /* already out */ } }
  return {
    supported, installed, active, offered, enter, exit,
    toggle: () => (active() ? exit() : enter()),
    /** The automatic entry. null = nothing to do: switched off, not possible here, already on, left by the player, or no press to act on. */
    async auto(wanted) { return !wanted || left || active() || !offered() || win.navigator?.userActivation?.isActive === false ? null : enter(); },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    /** An iPhone browser without the feature: the home-screen icon is the only way to a full screen. */
    needsHomeScreen: () => !supported && !installed() && /iPhone|iPod/.test(win.navigator?.userAgent ?? ''),
  };
}
