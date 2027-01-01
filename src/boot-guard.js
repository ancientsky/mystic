// Gets a game that never starts going again. A plain script, not a module: it must work when a module of the game cannot be loaded.
// One damaged, missing or blocked file among the ninety that src/main.js needs stops all of them, and the page would wait forever.
// Repair, one step per page load: 1. let go of the installed copy (service worker), 2. fetch the start files again past the
// browser's cache, 3. say which file failed and offer the way out. Saves are never touched. See docs/OFFLINE.md, "When the game does not start".
(() => {
  const KEY = 'mystic.repair'; const STALL = 20_000; const base = new URL('./', location.href).href;
  const box = () => document.getElementById('preboot'); // src/main.js removes it as soon as the game runs
  const step = { get: () => { try { return Number(sessionStorage.getItem(KEY)) || 0; } catch { return 9; } }, set: (n) => { try { sessionStorage.setItem(KEY, String(n)); return true; } catch { return false; } } };
  let reason = ''; let busy = false; let over = false; let timer = 0;
  const show = (state) => { const b = box(); if (!b) return; for (const el of b.querySelectorAll('[data-state]')) el.hidden = el.dataset.state !== state; b.classList.toggle('is-told', state !== 'slow'); const why = document.getElementById('preboot-why'); if (why) { why.textContent = reason; why.hidden = state !== 'failed' || !reason; } };
  const get = (url, cache) => fetch(url, { cache, credentials: 'same-origin', signal: AbortSignal.timeout?.(20_000) });
  const name = (url) => String(url).replace(base, '').split('?')[0];

  /** The start files: the styles, src/main.js and all it imports before it runs. Each is fetched from the server, which also replaces the browser's own copy. */
  async function refresh() {
    const seen = new Set(); const queue = []; const lost = []; const add = (u) => { if (u.startsWith(base) && !seen.has(u)) { seen.add(u); queue.push(u); } };
    for (const l of document.querySelectorAll('link[rel=stylesheet]')) add(l.href); add(new URL('src/main.js', base).href);
    const one = async (u) => {
      for (let i = 0; ; i++) {
        try {
          const res = await get(u, 'reload'); if (!res.ok) throw new Error(`HTTP ${res.status}`); const code = await res.text();
          if (u.endsWith('.js')) for (const m of code.matchAll(/^\s*(?:(?:import|export)\s[^'"]*?from\s*|import\s*)['"](\.{1,2}\/[^'"\n]+)['"]/gm)) add(new URL(m[1], u).href);
          return;
        } catch (e) { if (i >= 2) { lost.push(`${name(u)}: ${e.message}`); return; } await new Promise((ok) => { setTimeout(ok, 800 * 3 ** i); }); }
      }
    };
    while (queue.length) await Promise.all(queue.splice(0, 8).map(one));
    if (lost.length) { reason = lost.slice(0, 6).join(', '); throw new Error(reason); } // all of them: a content filter may block more than one
  }
  async function repair(why) {
    if (busy || over || !box()) return; busy = true; reason ||= why; console.warn('[boot-guard]', why);
    const at = step.get(); if (at >= 2) { fail(); return; }
    show('repair');
    try {
      await get(`${base}index.html`, 'no-store').then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); }); // without a connection the installed copy is all there is: keep it
      const sw = navigator.serviceWorker; const reg = sw?.controller ? await sw.getRegistration(base) : null;
      if (at === 0 && reg) { if (!box() || !step.set(1)) throw new Error('no session storage'); await reg.unregister(); } else { await refresh(); if (box() && !step.set(2)) throw new Error('no session storage'); }
      if (box()) location.reload(); else done(); // it may have started after all
    } catch (e) { reason ||= e.message; if (box()) fail(); else done(); }
  }
  function fail() { busy = false; over = true; clearInterval(timer); show('failed'); }
  function done() { clearInterval(timer); busy = false; over = true; try { sessionStorage.removeItem(KEY); } catch { /* nothing was kept */ } }

  addEventListener('error', (ev) => {
    if (!box()) return; const el = ev.target;
    if (el instanceof HTMLScriptElement && el.type === 'module') repair('src/main.js: not loaded'); // a file of the game did not arrive
    else if (ev instanceof ErrorEvent && ev.filename?.startsWith(`${base}src/`)) { const why = `${name(ev.filename)}: ${ev.message}`; setTimeout(() => repair(why), 300); } // two versions mixed, or a damaged file
  }, true);
  let files = -1; let since = performance.now(); let last = since;
  timer = setInterval(() => {
    if (!box() && document.readyState !== 'loading') { done(); return; }
    const now = performance.now(); if (now - last > 5000) since = now; last = now; // the computer slept, or the tab did
    const n = performance.getEntriesByType('resource').length; if (n !== files) { files = n; since = now; } // slow, but still arriving
    if (now - since > STALL) repair('no progress');
  }, 1000);
  document.addEventListener('click', (ev) => { if (ev.target?.id === 'preboot-again') { step.set(0); over = false; busy = false; reason = ''; repair('asked'); } });
})();
