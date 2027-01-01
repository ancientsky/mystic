// Service worker: offline play and updates that never touch a running game. See docs/OFFLINE.md.
// scripts/build-sw.mjs fills in the file list when the site is assembled. Without it (local development) the worker
// is never registered, and removes itself if a browser still has it.
const FILES = /*__FILES__*/ null; // { build, shell: { path: hash }, media: { path: hash } }
const MEDIA = 'mystic-media'; const VOICE = 'mystic-voice'; const SHELL = `mystic-shell-${FILES?.build}`;
const BASE = new URL('./', self.location.href);
const HASH = 'x-mystic-hash';
const url = (path) => new URL(path, BASE).href;

async function digest(buf) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join(''); }
/** Fetch one file, check it against the list and store it. A mismatch means the server is between two versions. */
async function store(cache, path, hash, mode) {
  let res; // a busy server or a weak connection must not spoil the whole installation: three tries
  for (let i = 0; ; i++) {
    try { res = await fetch(url(path), { cache: mode, credentials: 'same-origin' }); if (i > 1 || (res.status !== 429 && res.status < 500)) break; } catch (e) { if (i > 1) throw e; }
    await new Promise((ok) => { setTimeout(ok, 1000 * 3 ** i); });
  }
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  const body = await res.arrayBuffer();
  if (await digest(body) !== hash) { if (mode === 'reload') throw new Error(`${path}: unexpected content`); return store(cache, path, hash, 'reload'); }
  await cache.put(url(path), new Response(body, { headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/octet-stream', 'Content-Length': String(body.byteLength), [HASH]: hash } }));
}
async function pool(list, n, work) { const it = list[Symbol.iterator](); await Promise.all(Array.from({ length: n }, async () => { for (const x of it) await work(x); })); }
/** A stored file that is readable and undamaged. The browser's own storage can fail: then the file counts as missing. */
async function sound(cache, path, hash) { try { const hit = await cache.match(url(path)); return hit?.headers.get(HASH) === hash && await digest(await hit.clone().arrayBuffer()) === hash ? hit : null; } catch { return null; } }
/** From the shell, or from the network when the storage fails or does not answer: one unreadable file would keep the whole game from starting. */
async function fromShell(request, path) {
  const hit = await Promise.race([caches.open(SHELL).then((c) => c.match(url(path))).catch(() => null), new Promise((ok) => { setTimeout(ok, 5000); })]);
  return hit ?? fetch(request);
}
const shellCaches = async () => (await caches.keys()).filter((k) => k.startsWith('mystic-shell-') && k !== SHELL);

async function install() {
  const cache = await caches.open(SHELL); const old = await Promise.all((await shellCaches()).map((k) => caches.open(k)));
  await pool(Object.entries(FILES.shell), 6, async ([path, hash]) => {
    for (const c of [cache, ...old]) { const hit = await sound(c, path, hash); if (hit) { if (c !== cache) await cache.put(url(path), hit); return; } }
    await store(cache, path, hash, 'no-cache');
  });
}
async function activate() {
  for (const k of await shellCaches()) await caches.delete(k);
  const media = await caches.open(MEDIA); const good = new Map(Object.entries(FILES.media).map(([p, h]) => [url(p), h]));
  for (const req of await media.keys()) { const hit = await media.match(req); if (good.get(req.url) !== hit?.headers.get(HASH)) await media.delete(req); }
  await self.clients.claim();
}
self.addEventListener('install', (ev) => { if (FILES) ev.waitUntil(install()); else self.skipWaiting(); }); // with a file list a new version waits: open games keep the old one
self.addEventListener('activate', (ev) => { ev.waitUntil(FILES ? activate() : self.registration.unregister()); });

async function fromMedia(ev, path, hash) {
  const cache = await caches.open(MEDIA); const hit = await cache.match(url(path));
  if (hit?.headers.get(HASH) === hash) return hit;
  const res = await fetch(ev.request);
  if (res.ok) { const copy = res.clone(); ev.waitUntil((async () => { const body = await copy.arrayBuffer(); if (await digest(body) === hash) await cache.put(url(path), new Response(body, { headers: { 'Content-Type': copy.headers.get('Content-Type') ?? 'application/octet-stream', [HASH]: hash } })); })().catch(() => {})); }
  return res;
}
/** Recorded narration: 1,400 small files, kept once heard. They are not in the list; a new recording gets a new name. */
async function fromVoice(ev) {
  const cache = await caches.open(VOICE); const hit = await cache.match(ev.request); if (hit) return hit;
  const res = await fetch(ev.request); if (res.ok && res.type === 'basic') { const copy = res.clone(); ev.waitUntil(cache.put(ev.request, copy).catch(() => {})); }
  return res;
}
self.addEventListener('fetch', (ev) => {
  const { request } = ev; const u = new URL(request.url);
  if (!FILES || request.method !== 'GET' || u.origin !== BASE.origin || !u.pathname.startsWith(BASE.pathname) || request.headers.has('range') || request.cache === 'no-store') return;
  let path; try { path = decodeURIComponent(u.pathname.slice(BASE.pathname.length)) || 'index.html'; } catch { return; }
  if (Object.hasOwn(FILES.shell, path)) ev.respondWith(fromShell(request, path));
  else if (/^assets\/voice\/[\w-]+\/\w+\.mp3$/.test(path) && !u.search) ev.respondWith(fromVoice(ev));
  else if (Object.hasOwn(FILES.media, path)) ev.respondWith(fromMedia(ev, path, FILES.media[path]));
});

/** Download what the player has not needed yet, one file at a time, so that the whole game works offline. */
async function warm({ lang, light, hd }) {
  const cache = await caches.open(MEDIA); const face = { 'zh-TW': 'serif-tc', ja: 'serif-jp' }[lang];
  const rank = (p) => (/8k\./.test(p) ? (hd ? 3 : 0) : p.startsWith('assets/audio/') ? (light ? 0 : 2) : p.includes('/mystic-serif-') ? (face && p.includes(face) ? 1 : light ? 0 : 3) : 1);
  const list = Object.keys(FILES.media).filter(rank).sort((a, b) => rank(a) - rank(b)); let failed = 0;
  for (const path of list) {
    try { if ((await cache.match(url(path)))?.headers.get(HASH) !== FILES.media[path]) await store(cache, path, FILES.media[path], 'default'); } catch (e) { failed++; if (e?.name === 'QuotaExceededError' || failed > 3) break; }
  }
  return { failed };
}
self.addEventListener('message', (ev) => {
  if (!FILES || ev.origin !== BASE.origin) return;
  const reply = (m) => ev.ports[0]?.postMessage(m);
  if (ev.data?.type === 'warm') ev.waitUntil(warm(ev.data).then(reply, () => reply({ failed: -1 })));
  // Take over only when the asking window is the only one: another tab may be in the middle of a game.
  if (ev.data?.type === 'update') ev.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => { const alone = all.filter((c) => c.url.startsWith(BASE.href)).length <= 1; reply({ ok: alone }); return alone ? self.skipWaiting() : undefined; }));
});
