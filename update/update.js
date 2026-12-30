// Brings an installed copy up to date by hand: finds the new version, waits for it, puts it to use, opens the game.
// Never cached by any service worker (scripts/build-sw.mjs), so a device that is stuck on an old version still gets this page.
// It reads the language setting and touches no save.
const S = {
  check: ['正在檢查新版本', 'Looking for a new version', '新しいバージョンを確認中'],
  load: ['正在下載新版本', 'Downloading the new version', '新しいバージョンをダウンロード中'],
  load_: ['通常不到一分鐘，請先不要離開這一頁。存檔不受影響。', 'Usually under a minute. Please stay on this page. Your saves are not affected.', '通常は一分もかかりません。このページを開いたままお待ちください。セーブデータはそのままです。'],
  tabs: ['請關掉其他開著的遊戲', 'Please close the other game windows', 'ほかに開いているゲームを閉じてください'],
  tabs_: ['新版本已經下載好了。請關掉 MYSTIC 的 App 視窗與其他分頁，只留下這一頁，就會自動繼續。', 'The new version is ready. Close the MYSTIC app window and any other tabs, leaving only this page, and it goes on by itself.', '新しいバージョンの準備ができました。MYSTIC のアプリ画面とほかのタブを閉じて、このページだけを残すと、自動で続きます。'],
  done: ['已經是最新版本', 'You have the latest version', '最新バージョンです'],
  done_: ['版本 {v}。存檔都還在。', 'Version {v}. Your saves are still there.', 'バージョン {v}。セーブデータはそのまま残っています。'],
  fail: ['更新沒有完成', 'The update did not finish', '更新が完了しませんでした'],
  fail_: ['請確認網路連線，再試一次。原本的版本和存檔都還在。', 'Check the connection and try again. The version you had and your saves are untouched.', '接続を確認して、もう一度お試しください。今までのバージョンとセーブデータはそのままです。'],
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

async function bringUpToDate() {
  const reg = await navigator.serviceWorker?.getRegistration(new URL('../', location.href).href); if (!reg) return; // nothing installed: the game comes from the network
  await reg.update();
  for (let tries = 0; reg.installing || reg.waiting;) {
    if (reg.installing) { show('load'); if (await settled(reg.installing) === 'redundant') { if (++tries > 2) throw new Error('install'); await wait(1500); await reg.update(); } continue; }
    const w = reg.waiting; const answer = await ask(w);
    if (answer && !answer.ok) show('tabs');
    for (let i = 0; i < 6 && reg.waiting === w; i++) await wait(250);
  }
  const w = reg.active; for (let i = 0; i < 80 && w && w.state !== 'activated'; i++) await wait(250);
}
const version = async () => { const r = await fetch('../src/main.js', { cache: 'no-cache' }); const v = /VERSION = '([\d.]+)'/.exec(await r.text())?.[1]; if (!v) throw new Error('version'); return v; };
async function run() {
  $('go').hidden = true; $('play').textContent = t('back'); $('play').hidden = false; show('check');
  try { await bringUpToDate(); show('done', t('done_').replace('{v}', await version())); $('go').textContent = t('play'); $('go').onclick = () => location.replace('../'); $('play').hidden = true; } catch (e) { console.warn('[update]', e?.message ?? e); show('fail'); $('go').textContent = t('again'); $('go').onclick = run; }
  $('go').hidden = false; $('go').focus();
}
run();
