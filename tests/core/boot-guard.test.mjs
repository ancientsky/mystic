// A game that cannot start must repair itself: src/boot-guard.js, and sw.js when the browser's storage fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname; const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const BASE = 'https://example.test/mystic/'; const settle = () => new Promise((ok) => { setTimeout(ok, 30); });
class El { constructor(o) { Object.assign(this, o); } } class Script extends El {} class Err { constructor(o) { Object.assign(this, o); } }

/** One page load of the guard. `store` is the session storage, which outlives the page. */
function page({ store, controller = true, online = true, blocked = null }) {
  const seen = { reloads: 0, unregistered: 0, fetched: [], state: 'slow' }; const on = {};
  const states = ['slow', 'repair', 'failed'].map((s) => new El({ dataset: { state: s }, hidden: s !== 'slow' })); const why = new El({ textContent: '', hidden: true });
  const box = { querySelectorAll: () => states, classList: { toggle() {} } };
  const ctx = {
    URL, Number, String, Error, Promise, Set, AbortSignal, console: { warn() {} }, performance: { now: () => 0, getEntriesByType: () => [] }, setInterval: () => 1, clearInterval() {}, setTimeout: (f) => setTimeout(f, 0),
    HTMLScriptElement: Script, ErrorEvent: Err, addEventListener: (k, f) => { on[k] = f; }, location: { href: BASE, reload: () => { seen.reloads++; } },
    sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) },
    navigator: { serviceWorker: { controller: controller ? {} : null, getRegistration: async () => ({ unregister: async () => { seen.unregistered++; } }) } },
    document: { readyState: 'complete', getElementById: (id) => ({ preboot: box, 'preboot-why': why })[id] ?? null, querySelectorAll: () => [{ href: `${BASE}styles/base.css` }], addEventListener() {} },
    fetch: async (u, o) => { if (!online) throw new TypeError('offline'); const p = u.slice(BASE.length); seen.fetched.push([p, o.cache]); return p === blocked ? { ok: false, status: 404 } : { ok: true, text: async () => read(p) }; },
  };
  vm.runInNewContext(read('src/boot-guard.js'), ctx);
  return { seen, why, state: () => states.find((s) => !s.hidden)?.dataset.state, moduleFails: async () => { on.error({ target: new Script({ type: 'module' }) }); for (let i = 0; i < 20; i++) await settle(); } };
}
/** What src/main.js needs before it runs, found independently of the guard. */
function startFiles(f = 'src/main.js', all = new Set()) {
  if (all.has(f)) return all; all.add(f);
  for (const m of read(f).matchAll(/^(?:import|export)\b[^;'"]*?(?:from\s*)?'(\.[^'\n]+\.js)'/gm)) startFiles(join(dirname(f), m[1]), all); return all;
}

test('a game file that does not load: first the installed copy goes, then the start files are fetched again, then the player is told', async () => {
  const store = new Map();
  const one = page({ store }); await one.moduleFails(); assert.deepEqual([one.seen.unregistered, one.seen.reloads], [1, 1]);
  const two = page({ store, controller: false }); await two.moduleFails(); assert.equal(two.seen.reloads, 1);
  const again = new Set(two.seen.fetched.filter(([, c]) => c === 'reload').map(([p]) => p)); const need = startFiles(); assert.ok(need.size > 50);
  assert.deepEqual([...need].filter((p) => !again.has(p)), [], 'every start file is fetched past the cache'); assert.ok(again.has('styles/base.css')); for (const p of again) assert.ok(existsSync(join(ROOT, p)), p);
  const three = page({ store, controller: false }); await three.moduleFails(); assert.equal(three.seen.reloads, 0, 'never an endless loop of reloads'); assert.equal(three.state(), 'failed');
});
test('without a connection the installed copy stays', async () => {
  const p = page({ store: new Map(), online: false }); await p.moduleFails(); assert.deepEqual([p.seen.unregistered, p.seen.reloads, p.state()], [0, 0, 'failed']);
});
test('a file that stays blocked is named', async () => {
  const p = page({ store: new Map(), controller: false, blocked: 'src/sim/core.js' }); await p.moduleFails(); assert.equal(p.seen.reloads, 0); assert.equal(p.state(), 'failed'); assert.equal(p.why.hidden, false); assert.equal(p.why.textContent, 'src/sim/core.js: HTTP 404');
});
test('the page loads the guard before the game and as a plain script, with every state in three languages', () => {
  const html = read('index.html'); assert.ok(html.indexOf('<script src="./src/boot-guard.js"></script>') > 0 && html.indexOf('boot-guard.js') < html.indexOf('src="./src/main.js"'));
  for (const s of ['slow', 'repair', 'failed']) { const part = html.split(`data-state="${s}"`)[1].split('</div>')[0]; for (const l of ['zh-TW', 'en', 'ja']) assert.ok(part.includes(`lang="${l}"`), `${s} ${l}`); }
});
test('the service worker goes to the network when the browser cannot read its storage', async () => {
  const on = {}; const code = read('sw.js').replace('/*__FILES__*/ null', JSON.stringify({ build: 'x', shell: { 'src/main.js': 'h' }, media: {} }));
  for (const match of [async () => { throw new Error('UnknownError'); }, async () => undefined, () => new Promise(() => {})]) {
    vm.runInNewContext(code, { URL, Object, Promise, decodeURIComponent, setTimeout: (f) => setTimeout(f, 5), fetch: async () => 'network', caches: { open: async () => ({ match }) }, self: { location: { href: `${BASE}sw.js` }, addEventListener: (k, f) => { on[k] = f; } } });
    let answer; on.fetch({ request: { url: `${BASE}src/main.js`, method: 'GET', headers: new Headers(), cache: 'default' }, respondWith: (p) => { answer = p; } }); assert.equal(await answer, 'network');
  }
});
