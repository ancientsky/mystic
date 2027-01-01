// Brings an installed copy up to date by hand: finds the new version, waits for it, puts it to use, opens the game.
// Never cached by any service worker (scripts/build-sw.mjs), so a device that is stuck on an old version still gets this page.
// It fetches the files itself, one by one with retries, so that the worker finds everything in place when it installs: the worker's own
// installation is all or nothing. If the new version still cannot be installed, it offers the game straight from the network.
// It reads the language setting and touches no save.
const S = {
  check: ['正在檢查新版本', 'Looking for a new version', '新しいバージョンを確認中'],
  load: ['正在下載新版本', 'Downloading the new version', '新しいバージョンをダウンロード中'],
  load_: ['通常不到一分鐘，請先不要離開這一頁。存檔不受影響。', 'Usually under a minute. Please stay on this page. Your saves are not affected.', '通常は一分もかかりません。このページを開いたままお待ちください。セーブデータはそのままです。'],
  tabs: ['請關掉其他開著的遊戲', 'Please close the other game windows', 'ほかに開いているゲームを閉じてください'],
  tabs_: ['新版本已經下載好了。請關掉 MYSTIC 的 App 視窗與其他分頁，只留下這一頁，就會自動繼續。', 'The new version is ready. Close the MYSTIC app window and any other tabs, leaving only this page, and it goes on by itself.', '新しいバージョンの準備ができました。MYSTIC のアプリ画面とほかのタブを閉じて、このページだけを残すと、自動で続きます。'],
  done: ['已經是最新版本', 'You have the latest version', '最新バージョンです'],
  done_: ['版本 {v}。存檔都還在。', 'Version {v}. Your saves are still there.', 'バージョン {v}。セーブデータはそのまま残っています。'],
  fail: ['這支裝置還不能離線安裝新版', 'The new version could not be installed for offline play', '新しいバージョンをオフライン用に保存できませんでした'],
  fail_: ['你可以直接開啟新版，只是要連著網路玩。遊戲之後會再試著存到裝置裡。存檔都還在。', 'You can open the new version now, but it needs a connection. The game will try again later to store itself. Your saves are still there.', '新しいバージョンをすぐに開けますが、プレイには接続が必要です。端末への保存は、あとでゲームがもう一度試みます。セーブデータはそのままです。'],
  net: ['連不上遊戲網站', 'The game site cannot be reached', 'ゲームのサイトにつながりません'],
  net_: ['請確認網路連線，再試一次。原本的版本和存檔都還在。', 'Check the connection and try again. The version you had and your saves are untouched.', '接続を確認して、もう一度お試しください。今までのバージョンとセーブデータはそのままです。'],
  code: ['原因', 'Reason', '原因'],
  direct: ['直接開啟新版', 'Open the new version', '新しいバージョンを開く'],
  again: ['再試一次', 'Try again', 'もう一度'], play: ['開始遊戲', 'Play', 'ゲームを始める'], back: ['回到遊戲', 'Back to the game', 'ゲームに戻る'],
};
const LANGS = ['zh-TW', 'en', 'ja'];
function language() {
  try { const l = JSON.parse(localStorage.getItem('mystic.settings.v1'))?.lang; if (LANGS.includes(l)) return l; } catch { /* no settings yet */ }
  const n = navigator.language ?? ''; return n.startsWith('ja') ? 'ja' : n.startsWith('zh') ? 'zh-TW' : 'en';
}
const lang = language(); document.documentElement.lang = lang; const t = (k) => S[k][LANGS.indexOf(lang)];
const $ = (id) => document.getElementById(id); const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
function show(key, body = S[`${key}_`] ? t(`${key}_`) : '') { if ($('title').textContent !== t(key)) $('title').textContent = t(key); $('body').textContent = body; }

/** 'installed' or 'activated' is good news, 'redundant' is not. */
const settled = (w) => new Promise((ok) => { const see = () => { if (w.state !== 'installing') { w.removeEventListener('statechange', see); ok(w.state); } }; w.addEventListener('statechange', see); see(); });
const ask = (w) => Promise.race([wait(5000), new Promise((ok) => { const ch = new MessageChannel(); ch.port1.onmessage = (e) => { ch.port1.close(); ok(e.data); }; w.postMessage({ type: 'update' }, [ch.port2]); })]);

const get = (path) => fetch(new URL(`../${path}`, location.href), { cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout?.(45000) }); // 'no-store' also passes by every worker of the game
const HASH = 'x-mystic-hash'; const hex = async (buf) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
/** One file, up to five times: a busy server or a weak connection usually recovers. `use` checks the answer and may refuse it. */
async function fetched(path, use) {
  for (let i = 0; ; i++) {
    try { const res = await get(path); if (!res.ok) throw new Error(`HTTP ${res.status}`); return await use(res); } catch (e) { if (i >= 4) throw new Error(`${path}: ${e.name} ${e.message}`); }
    await wait(600 * 2 ** i + Math.random() * 400);
  }
}
const part = (path, re) => fetched(path, async (res) => { const m = re.exec(await res.text()); if (!m) throw new Error('content differs'); return m[1]; });
const download = (path, hash) => fetched(path, async (res) => {
  const body = await res.arrayBuffer(); if (await hex(body) !== hash) throw new Error('content differs');
  return new Response(body, { headers: { 'Content-Type': res.headers.get('Content-Type') ?? 'application/octet-stream', 'Content-Length': String(body.byteLength), [HASH]: hash } });
});
/** Puts every file of the new version where its worker looks first (sw.js install()). */
async function fill(files) {
  const names = await caches.keys(); const mine = `mystic-shell-${files.build}`; const cache = await caches.open(mine);
  const old = await Promise.all(names.filter((k) => k.startsWith('mystic-shell-') && k !== mine).map((k) => caches.open(k)));
  const list = Object.entries(files.shell); let done = 0; let stop = null; const it = list[Symbol.iterator]();
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (const [path, hash] of it) {
      if (stop) return; const url = new URL(`../${path}`, location.href).href;
      try {
        let hit = null; for (const c of [cache, ...old]) { const r = await c.match(url).catch(() => null); if (r?.headers.get(HASH) === hash && await hex(await r.clone().arrayBuffer()) === hash) { // a damaged copy is fetched again
          hit = c === cache ? cache : r; break; } }
        if (hit !== cache) await cache.put(url, hit ?? await download(path, hash));
      } catch (e) { stop ??= e; return; }
      if (++done % 10 === 0 || done === list.length) show('load', `${t('load_')}\n${done} / ${list.length}`);
    }
  }));
  if (stop) throw stop;
}
async function bringUpToDate(files) {
  const reg = await navigator.serviceWorker?.getRegistration(new URL('../', location.href).href); if (!reg) return; // nothing installed: the game comes from the network
  await fill(files); await reg.update();
  for (let tries = 0; reg.installing || reg.waiting;) {
    if (reg.installing) { show('load'); if (await Promise.race([settled(reg.installing), wait(120000)]) === 'redundant' && ++tries > 1) throw new Error('worker install failed'); else if (tries && !reg.installing && !reg.waiting) await reg.update(); continue; }
    const w = reg.waiting; const answer = await ask(w);
    if (answer && !answer.ok) show('tabs');
    for (let i = 0; i < 6 && reg.waiting === w; i++) await wait(250);
  }
  const w = reg.active; for (let i = 0; i < 80 && w && w.state !== 'activated'; i++) await wait(250);
}
/** Lets go of the installed copy: the next visit comes from the network. The caches are copies of the game's files; saves live elsewhere. */
async function openDirect() {
  try { await (await navigator.serviceWorker.getRegistration(new URL('../', location.href).href))?.unregister(); for (const k of await caches.keys()) if (k.startsWith('mystic-shell-')) await caches.delete(k); } catch (e) { console.warn('[update]', e?.message ?? e); }
  location.replace('../');
}
const button = (id, key, fn) => { $(id).textContent = t(key); $(id).onclick = fn; $(id).hidden = false; };
async function run() {
  for (const id of ['go', 'again', 'code']) $(id).hidden = true; $('play').textContent = t('back'); $('play').hidden = false; show('check');
  let files; let version;
  try {
    files = JSON.parse(await part('sw.js', /const FILES = (\{.*\});/)); version = await part('src/main.js', /VERSION = '([\d.]+)'/);
  } catch (e) { return failed('net', e, () => button('go', 'again', run)); }
  try { await bringUpToDate(files); } catch (e) { return failed('fail', e, () => { button('go', 'direct', openDirect); button('again', 'again', run); }); }
  show('done', t('done_').replace('{v}', version)); button('go', 'play', () => location.replace('../')); $('play').hidden = true; $('go').focus();
}
function failed(key, e, buttons) {
  console.warn('[update]', e); show(key); buttons(); $('code').textContent = `${t('code')}: ${[e?.name, e?.message].filter(Boolean).join(' ').slice(0, 160)}`; $('code').hidden = false; $('go').focus();
}
run();
