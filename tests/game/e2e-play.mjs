// End-to-end play-through in headless Chromium (run by hand: `node scripts/serve.mjs 8111 &` then
// `node tests/game/e2e-play.mjs [scenarioIndex,…] [--shots dir] [--days n] [--langs zh-TW,en,ja]`).
// Not part of `npm test`: it needs Playwright and a GPU-less WebGL build of Chromium.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch { ({ chromium } = createRequire('/opt/node-tools/')('playwright')); }

const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : def; };
const BASE = flag('base', 'http://localhost:8111/');
const SHOTS = flag('shots', '/tmp/mystic-e2e');
const TAGX = flag('tag', '');
const REAL_DAYS = Number(flag('days', 150));
const LANGS = flag('langs', 'zh-TW,en,ja').split(',');
const SCENARIOS = (args[0] && !args[0].startsWith('--') ? args[0] : '0,1,2').split(',').map(Number);
const SIZES = [[1440, 900], [1280, 720]];
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((ok) => { setTimeout(ok, ms); });
const problems = []; const notes = [];
const note = (...a) => { console.log('·', ...a); notes.push(a.join(' ')); };

const BARE = args.includes('--bare');
const OPTIONAL = /\/src\/(cine|meta)\/index\.js/;
async function newPage(browser, lang, size = SIZES[0]) {
  const ctx = await browser.newContext({ viewport: { width: size[0], height: size[1] }, locale: lang });
  const page = await ctx.newPage();
  if (BARE) await page.route(OPTIONAL, (r) => r.fulfill({ status: 404, body: 'not found' }));
  await page.addInitScript(() => { document.addEventListener('securitypolicyviolation', (e) => console.error(`CSP violation: ${e.violatedDirective} ${e.blockedURI} ${e.sourceFile}:${e.lineNumber}`)); });
  page.on('console', (m) => { if (m.type() === 'error' && !(BARE && OPTIONAL.test(m.location().url))) problems.push(`[console] ${m.text()} @ ${m.location().url}`); });
  page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}\n${(e.stack || '').split('\n').slice(0, 4).join('\n')}`));
  page.on('requestfailed', (r) => problems.push(`[requestfailed] ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => { if (r.status() >= 400 && !(BARE && OPTIONAL.test(r.url()))) problems.push(`[http ${r.status()}] ${r.url()}`); });
  return { ctx, page };
}
const shot = async (page, name) => { const p = path.join(SHOTS, `${name}.png`); await page.screenshot({ path: p }); return p; };

async function boot(page, lang) {
  await page.goto(BASE);
  await page.evaluate((l) => { try { localStorage.clear(); } catch { /* fresh context */ } void l; });
  await page.goto(BASE);
  await page.waitForFunction(() => globalThis.mystic?.ui?.router, null, { timeout: 90000 });
  await page.evaluate((l) => { mystic.settings.set('calibrated', true); mystic.settings.set('lang', l); mystic.settings.set('muted', true); mystic.settings.set('quality', 'low'); }, lang);
  await page.waitForSelector('.boot-begin', { timeout: 120000 });
  await page.click('.boot-begin');
  await settleCine(page);
  await page.waitForSelector('[data-menu="new"]', { timeout: 30000 });
}
async function settleCine(page) {
  let quiet = 0;
  for (let i = 0; i < 80 && quiet < 6; i++) {
    await sleep(400);
    const c = await page.evaluate(() => document.documentElement.dataset.cine === 'on' || !!document.querySelector('.cine-stage') || !!globalThis.mystic?.cine?.isPlaying?.());
    if (c) { quiet = 0; await page.evaluate(() => globalThis.mystic?.cine?.skip?.()); } else quiet++;
  }
}
async function reboot(page) {
  await page.goto(BASE);
  await page.waitForSelector('.boot-begin', { timeout: 120000 });
  await page.click('.boot-begin');
  await settleCine(page);
  await page.waitForSelector('[data-menu="continue"]', { timeout: 30000 });
}

async function wizard(page, scenarioIndex) {
  await page.click('[data-menu="new"]');
  await page.waitForSelector('.scenario-grid .card');
  const cards = page.locator('.scenario-grid .card:not(.is-locked)');
  const n = await cards.count();
  await cards.nth(scenarioIndex % n).click();
  await page.click('.wiz-actions .btn-primary');
  await page.waitForSelector('.doctrine-list .card');
  await page.click('.wiz-actions .btn-primary');
  await page.waitForSelector('.command-step');
  await page.locator('.command-fields input').first().fill('測試員 E2E');
  await page.locator('.command-fields input').nth(1).fill(`e2e-${scenarioIndex}`);
  await page.click('.wiz-actions .btn-primary');
  await page.waitForSelector('[data-hud="root"]', { timeout: 60000 });
}

/** Deal with whatever is on top: cutscene, decision, report, briefing. Returns what it handled. */
async function clearInterruptions(page, counters, prefer = 0) {
  for (let guard = 0; guard < 40; guard++) {
    const state = await page.evaluate(() => ({ cine: document.documentElement.dataset.cine === 'on', dec: !!document.querySelector('.modal-backdrop:not(.is-closing) [data-hud="decision"]'), cont: !!document.querySelector('.modal-backdrop:not(.is-closing) [data-hud="decision-continue"]'),
      sitrep: !!document.querySelector('.modal-backdrop:not(.is-closing) [data-hud="sitrep"]'), brief: !!document.querySelector('[data-hud="briefing-begin"]'), busy: !!mystic.game?.busy?.(), aar: !!document.querySelector('[data-hud="aar"]'), ending: !!document.querySelector('[data-hud="ending-continue"]'),
      confirm: !!document.querySelector('.modal-sm .btn-primary, .modal[role="alertdialog"] .btn-primary') }));
    if (state.aar || state.ending) return 'end';
    if (state.cine) { counters.cine++; await page.evaluate(() => mystic.cine?.skip?.()); await sleep(900); continue; }
    if (state.cont) { await page.click('.modal-backdrop:not(.is-closing) [data-hud="decision-continue"]', { noWaitAfter: true, timeout: 4000 }).catch(() => page.evaluate(() => document.querySelector('.modal-backdrop:not(.is-closing) [data-hud="decision-continue"]')?.click())); await sleep(350); continue; }
    if (state.dec) {
      counters.decisions++;
      if (counters.decisions === 1 || counters.shotDecision) { counters.shotDecision = false; await sleep(2600); await shot(page, `${counters.tag}-decision`); }
      const choices = page.locator('.modal-backdrop:not(.is-closing) .dec-choice:not(.is-off)'); const n = await choices.count();
      if (!n) { problems.push('decision without an available choice'); return 'stuck'; }
      const idx = Math.min(n - 1, prefer);
      // A real pointer click first; under SwiftShader the page can drop to <1 fps, where Playwright's actionability
      // check (which needs animation frames) times out — then fall back to a DOM click and record the frame rate.
      const okClick = await choices.nth(idx).click({ noWaitAfter: true, timeout: 4000 }).then(() => true, () => false);
      if (!okClick) { counters.slowClicks = (counters.slowClicks || 0) + 1; const fps = await page.evaluate(() => new Promise((res) => { let nf = 0; const t0 = performance.now(); const tick = () => { nf++; if (performance.now() - t0 < 1500) requestAnimationFrame(tick); }; requestAnimationFrame(tick); setTimeout(() => res(Math.round(nf / 1.5 * 10) / 10), 1600); })); if (counters.slowClicks <= 2) note(`${counters.tag}: pointer click timed out, ${fps} fps — using DOM click`); await page.evaluate((i) => document.querySelectorAll('.modal-backdrop:not(.is-closing) .dec-choice:not(.is-off)')[i]?.click(), idx); }
      await sleep(500);
      if (counters.decisions === 1) await shot(page, `${counters.tag}-decision-outcome`);
      continue;
    }
    if (state.sitrep) { counters.sitreps++; if (counters.sitreps === 1) { await sleep(500); await shot(page, `${counters.tag}-sitrep`); } await page.click('.modal-backdrop:not(.is-closing) .modal-sitrep .modal-foot .btn-primary', { noWaitAfter: true, timeout: 4000 }).catch(() => page.evaluate(() => document.querySelector('.modal-backdrop:not(.is-closing) .modal-sitrep .modal-foot .btn-primary')?.click())); await sleep(300); continue; }
    if (state.brief) { await page.click('[data-hud="briefing-begin"]'); await sleep(300); continue; }
    if (state.busy) { await sleep(500); continue; }
    return 'clear';
  }
  return 'busy';
}

/** A sensible commander, acting through app.game.act (the same path the HUD buttons use). */
const botStep = () => {
  const g = mystic.game; const v = g.view(); const out = []; const act = (a) => g.act(a).then((r) => { if (r?.ok) out.push(a.type); return r; });
  const jobs = [];
  if (v.day < 3) jobs.push(act({ type: 'surv.upgrade', program: 'ebs' }), act({ type: 'surv.upgrade', program: 'labnet' }));
  for (const s of v.signals) if (s.status === 'new' && s.strength >= 0.2) jobs.push(act({ type: 'intel.verify', signal: s.id }));
  if (v.global.detected) {
    const since = v.day - v.sevenOneSeven.detected;
    if (v.day % 10 === 0 || since <= 1) jobs.push(act({ type: 'comms.briefing' }));
    if (since === 1) jobs.push(act({ type: 'gov.committee' }));
    for (const id of ['gen.seq', 'dx.pcr', 'ops.protocol', 'vx.mrna', 'tx.repurposed', 'dx.rapid', 'mfg.scale1', 'log.coldchain', 'tx.antiviral']) { const t = v.tech[id]; if (t && ['available', 'failed', 'stalled'].includes(t.status) && v.resources.funds > t.cost + 60 && v.resources.researchActive < v.resources.researchSlots) { jobs.push(act({ type: 'rd.start', tech: id })); break; } }
    const hot = v.countries.filter((c) => c.newCases7 > 0).sort((a, b) => b.newCases7 - a.newCases7);
    const idle = v.teams.filter((t) => t.status === 'idle');
    idle.slice(0, 2).forEach((t, i) => { if (hot[i]) jobs.push(act({ type: 'team.deploy', team: t.id, country: hot[i].id, task: v.pathogen.identified ? 'trace' : 'investigate' })); });
    if (v.day % 14 === 0 && hot[0]) jobs.push(act({ type: 'npi.recommend', scope: { kind: 'country', id: hot[0].id }, npi: 'masks', level: 2 }));
    if (v.resources.funds < 150 && v.day % 20 === 0) jobs.push(act({ type: 'gov.donor' }));
  }
  return Promise.all(jobs).then(() => ({ day: v.day, did: out }));
};

async function playRealtime(page, days, counters) {
  await page.click('[data-hud="speed-4"]');
  const start = await page.evaluate(() => mystic.game.view().day); let last = start; let stall = 0;
  for (;;) {
    const r = await clearInterruptions(page, counters, counters.decisions % 3 === 2 ? 1 : 0);
    if (r === 'end') return 'end';
    // confirmation dialogs raised by the bot's expensive orders
    const confirmBtn = page.locator('.modal-sm .modal-foot .btn-primary'); if (await confirmBtn.count()) { await confirmBtn.first().click({ timeout: 3000, noWaitAfter: true }).catch(() => {}); }
    const s = await bot(page).catch((e) => ({ day: last, did: [], err: String(e) }));
    if (s.did?.length) counters.actions += s.did.length;
    const paused = await page.evaluate(() => mystic.game.isPaused());
    if (paused && r === 'clear' && !(await page.locator('.modal').count())) { await page.keyboard.press('Space'); }
    await sleep(1400);
    const day = await page.evaluate(() => mystic.game.view().day);
    if (day === last) { if (++stall > 25) { problems.push(`clock stalled at day ${day}: ${JSON.stringify(await page.evaluate(() => ({ p: mystic.game.isPaused(), busy: mystic.game.busy(), modal: document.querySelector('.modal-title')?.textContent })))}`); return 'stall'; } } else stall = 0;
    last = day;
    if (day - start >= days) return 'ok';
    if (await page.evaluate(() => mystic.game.ended())) return 'end';
  }
}

/** Runs the bot; an expensive order raises a confirmation dialog that the bot's promise waits on, so confirm it here. */
async function bot(page) {
  const run = page.evaluate(botStep); let done = false; run.then(() => { done = true; }, () => { done = true; });
  for (let i = 0; i < 40 && !done; i++) {
    await sleep(150);
    if (!done && i > 2) await page.evaluate(() => document.querySelector('.modal-backdrop:not(.is-closing) .modal-sm .modal-foot .btn-primary, .modal-backdrop:not(.is-closing) .modal[role="alertdialog"] .modal-foot .btn-primary')?.click());
  }
  return Promise.race([run, sleep(1500).then(() => ({ day: -1, did: [], err: 'bot timeout' }))]);
}
async function fastForward(page, counters, maxDays = 2500) {
  for (let i = 0; i < maxDays; i += 10) {
    const r = await clearInterruptions(page, counters, counters.decisions % 4 === 3 ? 1 : 0);
    if (r === 'end') return true;
    await bot(page).catch(() => {});
    const confirmBtn = page.locator('.modal-sm .modal-foot .btn-primary'); if (await confirmBtn.count()) await confirmBtn.first().click({ timeout: 3000, noWaitAfter: true }).catch(() => {});
    const ended = await page.evaluate(() => { mystic.game.advance(10); return mystic.game.ended(); });
    if (i % 200 === 0) note(`${counters.tag}: ff day ${await page.evaluate(() => mystic.game.view().day)} r=${r} dec=${counters.decisions} cine=${counters.cine} ${JSON.stringify(await page.evaluate(() => ({ busy: mystic.game.busy(), p: mystic.game.isPaused(), modal: document.querySelector('.modal-title')?.textContent?.slice(0, 30), nm: document.querySelectorAll('.modal').length })))}`);
    if (ended) { await sleep(600); return true; }
  }
  return false;
}

async function tourPanels(page, tag) {
  const out = {};
  const open = async (key, sel, name) => { await page.keyboard.press(key); await page.waitForSelector(sel, { timeout: 20000 }); await sleep(700); out[name] = await shot(page, `${tag}-${name}`); await page.keyboard.press('Escape'); await sleep(350); if (await page.locator(sel).count() && await page.locator(sel).first().isVisible()) problems.push(`${name} did not close on Escape`); };
  await page.evaluate(() => mystic.game.pause('tour'));
  await open('t', '[data-hud="tech"]', 'tech');
  await open('f', '[data-hud="teams"]', 'teams');
  await open('i', '[data-hud="intel"]', 'intel');
  await open('g', '[data-hud="log"]', 'log');
  await page.keyboard.press('l'); await page.waitForSelector('.layer-pop:not([hidden])'); await sleep(300); out.layers = await shot(page, `${tag}-layers`);
  await page.keyboard.press('3'); await sleep(400);
  if (await page.evaluate(() => mystic.game.layer()) !== 'deaths') problems.push('layer hotkey did not switch layer');
  await page.keyboard.press('1'); await page.keyboard.press('Escape'); await sleep(200);
  for (let i = 1; i <= 7; i++) {
    await page.keyboard.press(String(i)); await page.waitForSelector('[data-hud="sheet"]:not([hidden])', { timeout: 20000 }); await sleep(350);
    const cards = await page.locator('[data-hud="sheet"] .act-card').count();
    if (!cards && i !== 7) note(`${tag}: desk ${i} has no actions`);
    if (i === 1 || i === 3) out[`desk${i}`] = await shot(page, `${tag}-desk${i}`);
  }
  await page.keyboard.press('Escape'); await sleep(250);
  if (await page.locator('[data-hud="sheet"]:not([hidden])').count()) problems.push('sheet did not close on Escape');
  // select the worst-hit country through the situation list, then walk the context tabs
  const row = page.locator('.cl-row:not([hidden])').first();
  if (await row.count()) {
    await row.click(); await sleep(900);
    for (const tab of ['measures', 'actions', 'overview']) { await page.click(`.hud-ctx .mini-tab[data-tab="${tab}"]`); await sleep(250); if (tab !== 'overview') out[`ctx-${tab}`] = await shot(page, `${tag}-ctx-${tab}`); }
  }
  await page.evaluate(() => mystic.game.resume('tour'));
  return out;
}

/** UI-only action: open the surveillance desk and click through an action card. */
async function uiAction(page) {
  await page.keyboard.press('1');
  await page.waitForSelector('[data-hud="sheet"]:not([hidden])', { timeout: 8000 }).catch(async (e) => { note('sheet dbg', JSON.stringify(await page.evaluate(() => ({ busy: mystic.game.busy(), paused: mystic.game.isPaused(), modal: mystic.ui.isModalOpen?.(), cine: document.documentElement.dataset.cine, act: document.activeElement?.outerHTML.slice(0, 120), modals: document.querySelectorAll('.modal-backdrop').length, layer: !!document.querySelector('.layer-pop:not([hidden])') })))); throw e; });
  const opt = page.locator('[data-hud="sheet"] .act-card:not(.is-off) .act-opt:not(.is-off)').first();
  if (!(await opt.count())) { await page.keyboard.press('Escape'); return false; }
  const before = await page.evaluate(() => mystic.game.state.stats.actions);
  const seen = page.waitForSelector('.hud-receipt:not([hidden])', { state: 'attached', timeout: 6000 }).then(() => 1, () => 0);
  await opt.click(); await sleep(300);
  const go = page.locator('[data-hud="sheet"] .act-go:not([aria-disabled="true"])').first();
  if (await go.count()) { await go.click(); await sleep(300); }
  const confirmBtn = page.locator('.modal-sm .modal-foot .btn-primary'); if (await confirmBtn.count()) await confirmBtn.first().click();
  await sleep(400);
  const after = await page.evaluate(() => mystic.game.state.stats.actions);
  const receipt = await seen; if (!receipt) note('receipt dbg', await page.evaluate(() => document.querySelector('.hud-receipt')?.outerHTML.slice(0, 200)));
  await page.keyboard.press('Escape');
  if (after <= before) problems.push('UI action through the dock did not register'); else if (!receipt) problems.push('no receipt after a UI action');
  return after > before;
}

async function measure(page) {
  return page.evaluate(() => ({ nodes: document.getElementsByTagName('*').length, hud: document.querySelectorAll('#hud-root *').length, heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null, stats: mystic.game?.stats?.() }));
}

async function runScenario(browser, index, lang) {
  const tag = `s${index}-${lang}${TAGX}`; const counters = { tag, cine: 0, decisions: 0, sitreps: 0, actions: 0 };
  const { ctx, page } = await newPage(browser, lang);
  const t0 = Date.now();
  await boot(page, lang); await wizard(page, index);
  const scenario = await page.evaluate(() => mystic.game.view().scenario.id);
  note(`${tag}: started ${scenario}`);
  await sleep(1500); await clearInterruptions(page, counters);
  await sleep(600); await shot(page, `${tag}-start`);
  if (index % 2 === 0) await page.evaluate(() => globalThis.mystic?.meta?.tutorial?.stop?.());
  for (let i = 0; i < 20; i++) { const r = await clearInterruptions(page, counters); await sleep(700); if (r === 'clear' && !(await page.evaluate(() => mystic.game.busy() || document.documentElement.dataset.cine === 'on'))) break; }
  if (!(await uiAction(page))) note(`${tag}: no surveillance option available for the UI action`);
  const r1 = await playRealtime(page, REAL_DAYS, counters);
  note(`${tag}: realtime ${r1}, day ${await page.evaluate(() => mystic.game.view().day)}, ${counters.decisions} decisions, ${counters.actions} actions, ${counters.cine} cutscenes`);
  // make sure the epidemic is visible before the panel tour
  for (let i = 0; i < 40 && !(await page.evaluate(() => mystic.game.view().global.detected || mystic.game.ended())); i++) { await clearInterruptions(page, counters); await bot(page).catch(() => {}); await page.evaluate(() => mystic.game.advance(10)); }
  for (let i = 0; i < 6; i++) { await clearInterruptions(page, counters); await bot(page).catch(() => {}); await page.evaluate(() => mystic.game.advance(10)); }
  await clearInterruptions(page, counters);
  const before = await measure(page);
  if (!(await page.evaluate(() => mystic.game.ended()))) {
    for (let i = 0; i < 6 && (await clearInterruptions(page, counters)) !== 'clear'; i++) await sleep(500);
    await page.evaluate(() => mystic.game.pause('tour')); await sleep(1500);
    for (let i = 0; i < 6 && (await clearInterruptions(page, counters)) !== 'clear'; i++) await sleep(500);
    await shot(page, `${tag}-mid`);
    await tourPanels(page, tag);
    // ---- save, reload, continue
    const saved = await page.evaluate(async () => { await mystic.saveGame('slot1'); const v = mystic.game.view(); return { day: v.day, cases: v.global.repCases, funds: v.resources.funds }; });
    await reboot(page);
    await page.click('[data-menu="continue"]');
    await page.waitForSelector('[data-hud="root"]', { timeout: 60000 }); await sleep(1200);
    const loaded = await page.evaluate(() => { const v = mystic.game.view(); return { day: v.day, cases: v.global.repCases, funds: v.resources.funds }; });
    if (loaded.day !== saved.day || loaded.cases !== saved.cases || Math.abs(loaded.funds - saved.funds) > 1e-6) problems.push(`${tag}: reload mismatch ${JSON.stringify(saved)} vs ${JSON.stringify(loaded)}`);
    else note(`${tag}: save → reload → continue OK at day ${loaded.day}`);
    await shot(page, `${tag}-restored`);
    await page.keyboard.press('Space'); await sleep(2500);
    const moved = await page.evaluate(() => mystic.game.view().day);
    await clearInterruptions(page, counters);
    if (moved <= loaded.day && !(await page.evaluate(() => mystic.game.busy()))) note(`${tag}: clock did not advance within 2.5 s after resume (day ${moved})`);
  }
  const ended = await fastForward(page, counters);
  if (!ended) problems.push(`${tag}: no ending reached`);
  const after = await measure(page);
  // ---- ending → after-action review → title
  for (let i = 0; i < 200; i++) {
    const st = await page.evaluate(() => ({ cine: document.documentElement.dataset.cine === 'on', card: !!document.querySelector('[data-hud="ending-continue"]'), aar: !!document.querySelector('[data-hud="aar"]'), meta: !!document.querySelector('.meta-layer, .aar-screen, [data-meta]') }));
    if (st.aar) break;
    if (st.card) { await sleep(1200); await shot(page, `${tag}-ending`); await page.click('[data-hud="ending-continue"]'); await sleep(500); continue; }
    if (st.cine) { if (i === 3) await shot(page, `${tag}-ending-cine`); if (i > 5) await page.evaluate(() => mystic.cine?.skip?.()); await sleep(1000); continue; }
    await sleep(500);
  }
  const summary = await page.evaluate(() => { const s = mystic.sim.summarize(mystic.game.state, mystic.world); return { ending: s.endingId, tone: s.tone, grade: s.grade, days: s.days, saved: Math.round(s.livesSaved) }; }).catch(() => null);
  if (await page.locator('[data-hud="aar"]').count()) {
    await sleep(900); await shot(page, `${tag}-aar`);
    if (await page.locator('[data-hud="aar-title"]').count()) await page.click('[data-hud="aar-title"]', { noWaitAfter: true });
    else await page.locator('.rv-foot > div:last-child button, .aar-foot > div:last-child button').first().click({ noWaitAfter: true });
    await page.waitForSelector('[data-menu="new"]', { timeout: 30000 });
    const left = await page.evaluate(() => ({ hud: document.querySelectorAll('#hud-root *').length, game: !!mystic.game, session: !!mystic.session }));
    if (left.hud || left.game || left.session) problems.push(`${tag}: session not cleaned up ${JSON.stringify(left)}`);
  } else { await shot(page, `${tag}-noaar`); problems.push(`${tag}: after-action review did not appear ${JSON.stringify(await page.evaluate(() => ({ cine: document.documentElement.dataset.cine, playing: !!mystic.cine?.isPlaying?.(), game: !!mystic.game, ended: mystic.game?.ended?.(), busy: mystic.game?.busy?.(), layers: [...document.querySelectorAll('.meta-layer, .modal')].map((e) => e.className).join('|') })).catch(() => null))}`); }
  note(`${tag}: ${JSON.stringify(summary)} · ${counters.decisions} decisions · ${counters.sitreps} sitreps · ${Math.round((Date.now() - t0) / 1000)} s · DOM ${before.nodes}→${after.nodes} · heap ${before.heap}→${after.heap} MB · HUD ${JSON.stringify(after.stats)}`);
  await ctx.close();
  return { tag, scenario, summary, counters, before, after };
}

async function sizeShots(browser) {
  // the same mid-game moment in three languages and two sizes
  for (const lang of LANGS) for (const size of SIZES) {
    const { ctx, page } = await newPage(browser, lang, size); const counters = { tag: `size-${lang}-${size[0]}`, cine: 0, decisions: 0, sitreps: 0, actions: 0 };
    await boot(page, lang); await wizard(page, 0); await sleep(1200); await clearInterruptions(page, counters);
    for (let i = 0; i < 30; i++) { await clearInterruptions(page, counters); await bot(page).catch(() => {}); const confirmBtn = page.locator('.modal-sm .modal-foot .btn-primary'); if (await confirmBtn.count()) await confirmBtn.first().click().catch(() => {}); const v = await page.evaluate(() => { mystic.game.advance(10); const w = mystic.game.view(); return { d: w.global.detected, n: w.global.countriesAffected, day: w.day }; }); if (v.d && v.n >= 4) break; }
    await clearInterruptions(page, counters);
    await page.evaluate(() => { const v = mystic.game.view(); const hot = v.countries.slice().sort((a, b) => b.newCases7 - a.newCases7)[0]; mystic.game.pause('shot'); if (hot) mystic.game.select(hot.id, { fly: true }); });
    await sleep(3500);
    const p = await shot(page, `hud-${lang}-${size[0]}x${size[1]}`);
    const overflow = await page.evaluate(() => { const bad = []; const vw = innerWidth; const vh = innerHeight; for (const el of document.querySelectorAll('.hud-top, .hud-left, .hud-right, .hud-dock, .hud-ticker, .hud-saved')) { const r = el.getBoundingClientRect(); if (r.right > vw + 1 || r.bottom > vh + 1 || r.left < -1) bad.push(el.className); if (el.scrollWidth > el.clientWidth + 2 && !el.classList.contains('hud-ticker')) bad.push(`${el.className} overflows by ${el.scrollWidth - el.clientWidth}px`); } return bad; });
    if (overflow.length) problems.push(`layout ${lang} ${size.join('×')}: ${overflow.join('; ')}`);
    await page.keyboard.press('3'); await sleep(600); await shot(page, `sheet-${lang}-${size[0]}x${size[1]}`); await page.keyboard.press('Escape');
    await page.keyboard.press('t'); await sleep(900); await shot(page, `tech-${lang}-${size[0]}x${size[1]}`); await page.keyboard.press('Escape');
    note(`shot ${p}`);
    await ctx.close();
  }
}

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info'] });
const results = [];
try {
  if (!args.includes('--only-shots')) for (let k = 0; k < SCENARIOS.length; k++) { try { results.push(await runScenario(browser, SCENARIOS[k], LANGS[k % LANGS.length])); } catch (e) { problems.push(`[e2e s${SCENARIOS[k]}] ${String(e.stack || e).split('\n').filter((l) => !l.includes('[2m')).slice(0, 6).join(' | ')}`); } }
  if (!args.includes('--no-shots')) await sizeShots(browser);
} catch (e) { problems.push(`[e2e] ${e.stack || e}`); } finally { await browser.close(); }
console.log('\n==== RESULTS ====');
for (const r of results) console.log(r.tag, r.scenario, JSON.stringify(r.summary));
console.log(`problems: ${problems.length}`); for (const p of [...new Set(problems)]) console.log(' ✗', p);
fs.writeFileSync(path.join(SHOTS, 'report.json'), JSON.stringify({ results, problems, notes }, null, 1));
process.exit(problems.length ? 1 : 0);
