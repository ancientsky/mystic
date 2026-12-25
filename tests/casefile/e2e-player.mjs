// Case File player in a real browser, hosted by a campaign and from the archive: every way of picking a choice by keyboard.
// Not a node:test file (it needs a browser and a running dev server):
//   node scripts/serve.mjs 8111 &
//   node tests/casefile/e2e-player.mjs --port 8111 --lang zh-TW --shots /tmp/mystic-casefile-shots
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? def : process.argv[i + 1]; };
const LANG = arg('lang', 'zh-TW'); const PORT = arg('port', '8111'); const SHOTS = arg('shots', '/tmp/mystic-casefile-shots'); mkdirSync(SHOTS, { recursive: true });
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || '/opt/node-tools/')('playwright');
const failures = []; const check = (ok, name, extra = '') => { console.log(ok ? 'ok  ' : 'FAIL', name, extra); if (!ok) failures.push(name); };
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on('console', (m) => { if (m.type() === 'error') failures.push(m.text().slice(0, 300)); }); page.on('pageerror', (e) => failures.push(String(e.stack || e).slice(0, 500)));
const sleep = (ms) => page.waitForTimeout(ms); const shot = (n) => page.screenshot({ path: `${SHOTS}/${n}.png` });

await page.goto(`http://localhost:${PORT}/`); await page.waitForSelector('.boot-begin', { timeout: 120000 });
await page.evaluate((l) => { const s = mystic.settings; s.set('calibrated', true); s.set('lang', l); s.set('muted', true); s.set('voiceEnabled', false); s.set('quality', 'low'); }, LANG);
await page.click('.boot-begin');
const quietCine = async (n = 12) => { for (let i = 0; i < n; i++) { await page.evaluate(() => mystic.cine?.skip?.()); await sleep(300); } };
await quietCine();

const where = () => page.evaluate(() => ({ focus: `${document.activeElement?.tagName}.${document.activeElement?.className}`, story: document.querySelector('.cf-story')?.innerText.slice(0, 40), choices: document.querySelectorAll('.cf-choice').length, ready: !!document.querySelector('.cf-choices.is-ready'), modal: mystic.ui.isModalOpen() }));
let relaunch = null;
/** Wait for a scene with its choices on the table; the story is skipped with the Space bar, as a player would. */
async function scene() {
  for (let i = 0; i < 60; i++) {
    const s = await page.evaluate(() => { const cf = document.querySelector('.cf'); if (!cf) return 'gone'; if (cf.dataset.view !== 'play') return 'wait'; if (cf.querySelector('.cf-choices.is-ready')) return 'ready'; if (cf.querySelector('.cf-next')) return 'next'; if (cf.querySelector('.cf-options')) return 'deduce'; return 'typing'; });
    if (s === 'ready') { await sleep(350); return; }
    if (s === 'gone') await relaunch?.();
    if (s === 'wait') await page.evaluate(() => { const c = document.querySelector('.cf'); if (c?.dataset.view === 'ending') c.querySelector('.cf-end .btn-primary')?.click(); else if (c?.dataset.view === 'debrief') (c.querySelector('.cf-deb-acts .btn:not(.btn-primary)') ?? c.querySelector('.cf-deb-acts .btn-primary'))?.click(); });
    if (s === 'typing') await page.keyboard.press('Space');
    if (s === 'next') { await sleep(400); await page.keyboard.press('Enter'); }
    if (s === 'deduce') { await sleep(300); await page.keyboard.press('1'); await page.keyboard.press('Enter'); }
    await sleep(350);
  }
  await shot('stuck'); throw new Error(`no scene: ${JSON.stringify(await where())}`);
}
/** Launch a case through the campaign's queue: the take / delegate card first, then the title card. */
async function hostCase(id) {
  await page.evaluate(async (x) => { const { TAIWAN_CASEFILES } = await import('/src/data/taiwan/casefiles/index.js'); mystic.game.campaign().queue.caseFile(TAIWAN_CASEFILES.find((c) => c.id === x), { optional: true }); }, id);
  await page.waitForSelector('.ccard-take', { timeout: 20000 }); await sleep(500); await key('Enter'); await page.waitForSelector('.cf-title .btn-primary', { timeout: 20000 }); await sleep(300);
}
async function picks(name, press) {
  await scene(); const before = await page.evaluate(() => { const n = document.querySelector('.cf-choices'); n.dataset.probe = '1'; return n.children.length; });
  await press(); await sleep(900);
  const gone = await page.evaluate(() => !document.querySelector('.cf-choices[data-probe]')); check(gone, name, gone ? `(${before} choices)` : JSON.stringify(await where()));
  if (!gone) await page.locator('.cf-choice').first().click({ timeout: 3000 }).catch((e) => check(false, `${name}: mouse too`, e.message.slice(0, 200))).then(() => sleep(900));
}
const key = (k) => page.keyboard.press(k);
async function keyboardTour(tag) {
  await picks(`${tag}: digit`, () => key('1'));
  await picks(`${tag}: arrow + Enter`, async () => { await key('ArrowDown'); await key('Enter'); });
  await picks(`${tag}: Tab + Enter`, async () => { for (let i = 0; i < 40; i++) { if (await page.evaluate(() => document.activeElement?.matches('.cf-choice'))) break; await key('Tab'); } await key('Enter'); });
  await picks(`${tag}: digit with focus lost to the page`, async () => { await page.evaluate(() => document.activeElement?.blur()); await key('1'); });
  await picks(`${tag}: digit with focus on something behind`, async () => { await page.evaluate(() => { const b = document.createElement('button'); b.id = 'probe-behind'; document.getElementById('ui-root').append(b); b.focus(); }); await key('1'); await page.evaluate(() => document.getElementById('probe-behind').remove()); });
  // events that do not come from a focused element: a text field behind, an input method, remote controls and scripts
  await picks(`${tag}: digit with a text field focused behind`, async () => { await page.evaluate(() => { const b = document.createElement('input'); b.id = 'probe-behind'; document.getElementById('ui-root').append(b); b.focus(); }); await key('1'); await page.evaluate(() => document.getElementById('probe-behind').remove()); });
  await picks(`${tag}: digit under an input method`, () => page.evaluate(() => document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Process', code: 'Digit1', bubbles: true, cancelable: true }))));
  for (const t of ['window', 'document']) await picks(`${tag}: digit sent to ${t}`, () => page.evaluate((x) => globalThis[x].dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true, cancelable: true })), t));
}

// ---- hosted by the Taiwan campaign
await page.evaluate(() => mystic.startGame({ config: { campaign: { id: 'taiwan', options: { scenario: 'tw.sc.first_flight', posting: 'central' } }, seed: 'cf-e2e' } }));
await page.waitForFunction(() => mystic.game?.campaign?.(), null, { timeout: 60000 });
for (let i = 0; i < 120; i++) {
  const busy = await page.evaluate(() => {
    mystic.cine?.skip?.(); document.querySelector('[data-campaign="beat-skip"]')?.click(); document.querySelector('.ctitle')?.click();
    const m = [...document.querySelectorAll('.modal-backdrop:not(.is-closing)')].pop(); (m?.querySelector('.modal-foot .btn-primary') ?? m?.querySelector('.dec-choice:not(.is-off)') ?? m?.querySelector('.btn-primary'))?.click();
    return mystic.game.busy() || !!m;
  }); if (!busy && i > 8) break; await sleep(400);
}
await page.evaluate(() => { mystic.game.pause('e2e'); });
relaunch = async () => { await hostCase('cf.missing-tuesdays'); await key('Enter'); }; await hostCase('cf.ward-seven');
check(await page.locator('.cf-title-bridge').count() === 1, 'the title card explains the change of eyes'); await sleep(1500); await shot(`campaign-title-${LANG}`);
await key('Enter'); await scene(); await shot(`campaign-scene-${LANG}`); const head = await page.evaluate(() => [document.querySelector('.cf-year').textContent, String(new Date(Date.parse(mystic.game.view().startISO) + mystic.game.view().day * 864e5).getUTCFullYear())]); check(head[0] === head[1], 'the header shows the campaign year', head.join(' / '));
await keyboardTour('campaign');

// ---- from the archive
await page.goto(`http://localhost:${PORT}/`); await page.waitForSelector('.boot-begin', { timeout: 120000 }); await page.click('.boot-begin'); await quietCine();
await page.evaluate(() => { import('/src/casefile/index.js').then((m) => m.openArchive(mystic, { focus: 'cf.ward-seven' })); });
await page.waitForSelector('.arc-card', { timeout: 30000 }); await sleep(1500);
const cards = await page.evaluate(() => [...document.querySelectorAll('.arc-card')].map((c) => c.dataset.id)); check(cards.filter((c) => c.startsWith('cf.ph-')).length === 7, 'archive lists the seven Phantom chapters', `(${cards.length} cards)`);
await page.evaluate(() => document.querySelector('.arc-card[data-id^="cf.ph-"]')?.scrollIntoView({ block: 'center' })); await sleep(500); await shot(`archive-phantom-${LANG}`);
await page.evaluate(async () => { const { TAIWAN_CASEFILES } = await import('/src/data/taiwan/casefiles/index.js'); (await import('/src/casefile/index.js')).playCaseFile(mystic, TAIWAN_CASEFILES.find((c) => c.id === 'cf.ward-seven')); });
await page.waitForSelector('.cf-title .btn-primary'); check(await page.locator('.cf-title-bridge').count() === 0, 'no bridge outside a campaign'); await sleep(1200); await shot(`archive-title-${LANG}`); await key('Enter'); await scene(); await keyboardTour('archive');

await browser.close(); console.log(failures.length ? `FAILED\n${failures.join('\n')}` : 'all passed'); process.exit(failures.length ? 1 : 0);
