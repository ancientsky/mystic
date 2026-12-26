// Boredom meter, browser half (docs/PACING.md): plays the real game in real time with a simple active player and
// prints the pacing director's own statistics. Not a node:test file (it needs a browser and a running dev server):
//   node scripts/serve.mjs 8111 &
//   node tests/pacing/boredom-browser.mjs --entry global --minutes 10 [--baseline] [--lang zh-TW] [--shots dir]
// --baseline switches the director to measuring only, for a before/after comparison.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? def : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const ENTRY = arg('entry', 'global'); const MINUTES = Number(arg('minutes', 10)); const BASELINE = !!arg('baseline', false); const LANG = arg('lang', 'zh-TW'); const PORT = arg('port', '8111');
const SHOTS = arg('shots', null); if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || '/opt/node-tools/')('playwright');
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const CONFIG = {
  global: { scenarioId: 'sarsx', seed: 'boredom' },
  unknown: { campaign: { id: 'unknown', options: {} }, seed: 'boredom' },
  phantom: { campaign: { id: 'phantom', options: {} }, seed: 'boredom' },
  taiwan: { campaign: { id: 'taiwan', options: { scenario: 'tw.sc.first_flight', posting: 'central' } }, seed: 'boredom' },
  history: { campaign: { id: 'history', options: { campaign: arg('case', 'camp.flu1918') } }, seed: 'boredom' },
}[ENTRY];
const ORDERS = { global: [{ type: 'surv.upgrade', program: 'ebs' }, { type: 'surv.upgrade', program: 'labnet' }, { type: 'surv.upgrade', program: 'sentinel' }, { type: 'surv.upgrade', program: 'genomics' }, { type: 'surv.upgrade', program: 'wastewater' }], taiwan: [{ type: 'surv.upgrade', program: 'labnet' }, { type: 'nat.supply.production' }, { type: 'nat.trace.hire' }] }[ENTRY] || [];

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errors = []; page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
await page.goto(`http://localhost:${PORT}/`); await page.waitForSelector('.boot-begin', { timeout: 120000 });
await page.evaluate((l) => { mystic.settings.set('calibrated', true); mystic.settings.set('lang', l); mystic.settings.set('muted', true); mystic.settings.set('voiceEnabled', false); mystic.settings.set('quality', 'low'); }, LANG);
await page.click('.boot-begin'); await sleep(2500);
for (let i = 0; i < 14; i++) { const p = await page.evaluate(() => { const p = mystic.cine?.isPlaying?.(); mystic.cine?.skip?.(); return p; }); if (!p && i > 2) break; await sleep(400); }
await page.evaluate((c) => { mystic.startGame({ config: c }); }, CONFIG);
await page.waitForFunction(() => !!globalThis.mystic?.game?.pacing, null, { timeout: 120000 });
if (BASELINE) await page.evaluate(() => mystic.game.pacing.setEnabled(false));

// one step of the simple active player; returns what it did
const act = () => page.evaluate(() => {
  const q = (s) => document.querySelector(s); const shown = (n) => n && n.offsetParent !== null; const now = performance.now();
  const W = (window.__bm ||= { cine: 0, seen: 0, order: 0, n: 0 });
  const click = (n) => { if (!n) return false; n.click(); setTimeout(() => n.isConnected && n.click(), 260); return true; };   // decisions arm on the first click
  if (!mystic.game) return 'no-game';
  if (document.documentElement.dataset.cine === 'on') { if (!W.cine) W.cine = now; if (now - W.cine > 6000) { mystic.cine?.skip?.(); W.cine = 0; return 'cine-skip'; } return 'cine'; } W.cine = 0;
  const cont = q('[data-hud="decision-continue"]'); if (cont) { cont.click(); return 'decision-continue'; }
  const dec = q('[data-hud="decision"]'); if (dec) { if (!W.seen) { W.seen = now; return 'decision-read'; } if (now - W.seen < 4000) return 'decision-read'; W.seen = 0; click(dec.querySelector('.dec-choice:not(.is-off)')); return 'decision'; } W.seen = 0;
  const cf = q('.cf'); if (cf) { const v = cf.dataset.view;
    if (v === 'debrief') { click(cf.querySelector('.cf-deb-acts .btn-primary')); return 'cf'; } if (v === 'card') { click([...cf.querySelectorAll('.cf-card-acts .btn-primary')].find(shown)); return 'cf'; } if (v !== 'play') { click([...cf.querySelectorAll('.btn-primary')].find(shown)); return 'cf'; }
    const nx = cf.querySelector('.cf-next'); if (nx) { nx.click(); return 'cf'; } const cm = cf.querySelector('.cf-commit'); if (cm) { if (cm.disabled) cf.querySelector('button.cf-option:not([aria-checked="true"])')?.click(); else cm.click(); return 'cf'; }
    const ch = [...cf.querySelectorAll('.cf-choice')]; if (ch.length) { (ch.find((c) => !c.classList.contains('is-over')) || ch[0]).click(); return 'cf'; } cf.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); return 'cf'; }
  const modal = [...document.querySelectorAll('.modal .btn-primary, .camp-card .btn-primary, .camp-card button, [data-campaign-action="debrief-next"], [data-campaign-action="debrief-title"]')].find(shown); if (modal) { modal.click(); return 'modal'; }
  // a first-run tutorial is followed for a few steps and then left (it waits for the player, which is not what is measured)
  const tut = q('.coach-card .coach-n')?.closest('.coach-card')?.querySelector('footer .btn-primary'); if (tut && shown(tut)) { W.tut = (W.tut || 0) + 1; if (W.tut % 6 === 0) { (W.tut > 30 ? tut.parentNode.querySelector('.btn-ghost') || tut : tut).click(); return 'tutorial'; } }
  // a panel the bot opened (or was led to) is read for a few seconds and closed again
  if (mystic.game.isPaused?.() && !mystic.game.busy?.() && document.querySelector('.modal')) { W.panel = (W.panel || 0) + 1; if (W.panel > 4) { W.panel = 0; document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return 'panel-close'; } return 'panel-read'; }
  const opt = q('[data-pace-option]'); if (opt) { opt.click(); return 'micro'; }
  const go = q('[data-pace="go"]'); if (go && (W.n++ % 2 === 0)) { go.click(); setTimeout(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })), 2500); return 'suggestion'; }
  return mystic.game.busy?.() ? 'busy' : 'idle';
});
const WATCH = arg('watch', null); let watched = null;   // --watch <text>: report the day on which this text was first on screen
const t0 = Date.now(); const did = {}; let orderAt = 0; let orderIx = 0; let shots = 0;
while (Date.now() - t0 < MINUTES * 60000) {
  if (WATCH && watched === null) watched = await page.evaluate((w) => (document.getElementById('ui-root')?.innerText || '').includes(w) ? (mystic.game?.view?.().day ?? -1) : null, WATCH).catch(() => null);
  const r = await act().catch(() => 'error'); did[r] = (did[r] || 0) + 1;
  if (r === 'no-game') { await sleep(3000); if (await page.evaluate(() => !mystic.session)) { await page.evaluate((c) => { mystic.startGame({ config: { ...c, seed: `boredom-${Date.now()}` } }); }, CONFIG); await sleep(6000); if (BASELINE) await page.evaluate(() => mystic.game?.pacing?.setEnabled(false)).catch(() => {}); } continue; }
  if (r === 'idle' && ORDERS.length && Date.now() - orderAt > 30000) { orderAt = Date.now(); const a = ORDERS[orderIx++ % ORDERS.length]; await page.evaluate((x) => { mystic.game.act?.(x, { cat: 'order' }); }, a).catch(() => {}); did.order = (did.order || 0) + 1; }
  if (SHOTS && Date.now() - t0 > (shots + 1) * 120000) { shots++; await page.screenshot({ path: `${SHOTS}/${ENTRY}${BASELINE ? '-base' : ''}-${shots}.png` }).catch(() => {}); }
  await sleep(1000);
}
const stats = await page.evaluate(() => ({ ...(mystic.game?.pacing?.stats() || {}), day: mystic.game?.view?.().day, speed: mystic.game?.getSpeed?.() })).catch(() => ({}));
const steps = await page.evaluate(() => mystic.game?.pacing?.steps().map((x) => x.key)).catch(() => null);
console.log(JSON.stringify({ entry: ENTRY, baseline: BASELINE, minutes: MINUTES, ...(WATCH ? { watch: WATCH, firstSeenDay: watched } : {}), steps, stats, player: did, errors: errors.length, firstErrors: errors.slice(0, 3) }));
await browser.close();
