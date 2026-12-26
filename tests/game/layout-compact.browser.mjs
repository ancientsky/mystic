// Compact-screen layout check (styles/hud-compact.css). Not a node:test file: it needs a browser and a dev server.
//   node scripts/serve.mjs 8111 &
//   node tests/game/layout-compact.browser.mjs [--sizes 915x380,800x360,412x915] [--entries global,taiwan] [--shots dir] [--lang zh-TW]
// For every size and entry it walks the HUD through its states (nothing open, each drawer, a place selected, an action
// sheet, every pacing card at once, the four panels) and asserts, from the real geometry:
//   - nothing enters the dock or the top bar, nothing leaves the screen, no two of {drawer, sheet, card, tab} overlap
//   - on a touch screen every visible control of the HUD is at least 44 x 44 px
//   - a modal panel fits the screen (its own body scrolls)
//   - an advisor line without words never makes a card
// Exit code 1 when any assertion fails.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? def : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const SIZES = String(arg('sizes', '915x380,800x360,412x915')).split(',').map((s) => s.split('x').map(Number));
const ENTRIES = String(arg('entries', 'global,taiwan')).split(','); const LANG = arg('lang', 'zh-TW'); const PORT = arg('port', '8111');
const SHOTS = arg('shots', null); if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || '/opt/node-tools/')('playwright');
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const CONFIG = {
  global: { scenarioId: 'sarsx', seed: 'layout' },
  taiwan: { campaign: { id: 'taiwan', options: { scenario: 'tw.sc.white_coat', posting: 'central' } }, seed: 'layout' },
  unknown: { campaign: { id: 'unknown', options: {} }, seed: 'layout' },
  phantom: { campaign: { id: 'phantom', options: {} }, seed: 'layout' },
};

/** Runs in the page: the geometry of everything that must not collide. */
function measure() {
  const vis = (n) => { if (!n || n.hidden) return null; const cs = getComputedStyle(n); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return null; const r = n.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? r : null; };
  const hit = (a, b) => a && b && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  // what a scrolling container hides is not on the screen
  const clip = (n, r) => { const p = n.parentElement?.closest('.hud-pace, .hud > .hud-right, .hud > .hud-left, .hud > .hud-leftcol, .hud-sheet'); if (!p) return r; const c = p.getBoundingClientRect(); const o = { left: Math.max(r.left, c.left), right: Math.min(r.right, c.right), top: Math.max(r.top, c.top), bottom: Math.min(r.bottom, c.bottom) }; return o.bottom - o.top > 1 && o.right - o.left > 1 ? o : null; };
  const q = (s) => [...document.querySelectorAll(s)].map((n) => { const r = vis(n); return [s, r && clip(n, r)]; }).filter((x) => x[1]);
  const dock = vis(document.querySelector('.hud-bottom')); const top = vis(document.querySelector('.hud-top'));
  const things = [...q('.toast'), ...q('.coach-card'), ...q('.hud > .hud-left'), ...q('.hud > .hud-leftcol'), ...q('.hud > .hud-right'), ...q('.hud-sheet'), ...q('.counsel-card'), ...q('.pace-card'), ...q('.pace-wait'), ...q('.pace-close'), ...q('.pace-plate'), ...q('.hud-receipt'), ...q('.hud-coach'), ...q('.hud-drawer-tab'), ...q('.layer-pop'), ...q('.hud-saved')];
  const bad = [];
  for (const [s, r] of things) { if (hit(r, dock)) bad.push(`${s} enters the dock`); if (hit(r, top)) bad.push(`${s} enters the top bar`); if (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1) bad.push(`${s} leaves the screen`); }
  for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++) { const [a, ra] = things[i]; const [b, rb] = things[j]; if (a === b && a !== '.hud-drawer-tab') continue; if (/^\.pace-/.test(a) && /^\.pace-/.test(b)) continue; if (/receipt/.test(a + b) && /sheet/.test(a + b)) continue; /* the two-second receipt of an order lies over the sheet's heading; it takes no taps */ if (hit(ra, rb)) bad.push(`${a} overlaps ${b}`); }
  if (dock && top && hit(dock, top)) bad.push('dock overlaps top bar');
  if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('the page scrolls sideways');
  const touch = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const small = !touch ? [] : [...document.querySelectorAll('.hud button, .hud select')].filter((n) => { const r0 = vis(n); const r = r0 && clip(n, r0); return r && r0.bottom <= innerHeight && (r0.width < 43.5 || r0.height < 43.5) && !n.classList.contains('hud-ticker'); }).map((n) => `${String(n.className).split(' ')[0] || n.tagName}:${Math.round(n.getBoundingClientRect().width)}x${Math.round(n.getBoundingClientRect().height)}`);
  const keys = !touch ? [] : [...document.querySelectorAll('.hud kbd, .hud .hud-key')].filter((n) => vis(n)).length;
  for (const s of [...new Set(small)]) bad.push(`touch target under 44 px: ${s}`);
  if (keys) bad.push(`${keys} keyboard hint(s) shown on a touch screen`);
  return [...new Set(bad)];
}

let failures = 0;
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
try {
  for (const [w, h] of SIZES) for (const entry of ENTRIES) {
    const tag = `${entry}-${w}x${h}`; const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }); const page = await ctx.newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e).slice(0, 200))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
    const check = async (name) => { await sleep(500); if (SHOTS) await page.screenshot({ path: `${SHOTS}/${tag}-${name}.png` }); const bad = await page.evaluate(measure); if (bad.length) { failures += bad.length; console.log(`FAIL ${tag} ${name}: ${bad.join('; ')}`); } else console.log(`ok   ${tag} ${name}`); };
    try {
      await page.goto(`http://localhost:${PORT}/`); await page.waitForSelector('.boot-begin', { timeout: 120000 });
      await page.evaluate((l) => { for (const [k, v] of [['calibrated', true], ['lang', l], ['muted', true], ['voiceEnabled', false], ['quality', 'low']]) mystic.settings.set(k, v); document.querySelector('.boot-begin').click(); }, LANG);
      await sleep(2500); for (let i = 0; i < 8; i++) { await page.evaluate(() => mystic.cine?.skip?.()); await sleep(300); }
      await page.evaluate((c) => { mystic.startGame({ config: c }); }, CONFIG[entry]);
      await page.waitForFunction(() => !!globalThis.mystic?.game?.pacing, null, { timeout: 120000 });
      const settle = async (day) => { for (let i = 0; i < 480; i++) { const s = await page.evaluate((d) => { const g = mystic.game; mystic.meta?.tutorial?.end?.(); if (!g.busy()) { if (g.view().day >= d || g.ended()) return 'done'; g.advance(Math.min(10, d - g.view().day)); return 'adv'; } mystic.cine?.skip?.(); document.querySelector('.cine-skip, .cine-stage button')?.click(); document.querySelector('[data-campaign="beat-skip"]')?.click(); document.querySelector('.ctitle')?.click();
        const cf = document.querySelector('.cf'); if (cf) {   // an embedded case file: the first answer everywhere, to its end
          const n = cf.querySelector('.cf-narr:not([inert])'); const go = [...cf.querySelectorAll('.cf-deb-acts .btn-primary, .cf-end .btn-primary, .cf-title .btn-primary, .cf-narr:not([inert]) .cf-next')].find((x) => x.offsetParent); if (go) { go.click(); return 'x'; }
          n?.querySelector('.cf-story')?.click(); const commit = n?.querySelector('.cf-commit'); if (commit) { for (const o of n.querySelectorAll('.cf-option')) { if (!commit.disabled && commit.getAttribute('aria-disabled') !== 'true') break; if (o.getAttribute('aria-pressed') !== 'true' && o.getAttribute('aria-checked') !== 'true') o.click(); } commit.click(); } else n?.querySelector('.cf-choices.is-ready .cf-choice')?.click();
          return 'x'; } const c = document.querySelector('.dec-choice:not([disabled])'); if (c) { c.click(); return 'x'; } const b = document.querySelector('.modal .modal-foot .btn, .modal .btn-primary, [data-hud="briefing-begin"]'); if (b) b.click(); return 'x'; }, day); if (s === 'done') break; await sleep(s === 'adv' ? 30 : 350); } };
      if (entry === 'global') {   // the first-mission coach card, before the lesson is put away
        let seen = false; for (let i = 0; i < 50 && !seen; i++) { seen = await page.evaluate(() => { mystic.cine?.skip?.(); document.querySelector('[data-hud="briefing-begin"]')?.click(); const c = document.querySelector('.coach-card'); return !!c && !c.hidden && c.getBoundingClientRect().height > 10; }); if (!seen) await sleep(400); }
        if (!seen) { failures++; console.log(`FAIL ${tag} the coach card never came up`); } else { await check('coach'); await page.evaluate(() => document.querySelector('[data-hud="drawer-right"]')?.click()); await check('coach-right'); await page.evaluate(() => document.querySelector('[data-hud="drawer-left"]')?.click()); await check('coach-left'); await page.evaluate(() => document.querySelector('.hud-drawer-tab[aria-expanded="true"]')?.click()); }
      }
      await page.evaluate(() => mystic.game.pacing.setEnabled(false)); await settle(entry === 'global' ? 45 : 10); await page.evaluate(() => mystic.game.pause('layout'));
      if (await page.evaluate(() => mystic.game.busy() || document.querySelector('.hud').classList.contains('is-cine'))) throw new Error('the opening never gave way to play: nothing was measured');
      await check('base');
      await page.evaluate(() => document.querySelector('[data-hud="drawer-left"]:not([hidden])')?.click()); await check('left');
      await page.evaluate(() => document.querySelector('[data-hud="drawer-right"]')?.click()); await check('right');
      await page.evaluate(() => { const v = mystic.game.view(); const list = v.national?.counties || v.countries; mystic.game.select(list[3].id); }); await check('selected');
      await page.evaluate(() => document.querySelector('.dock-btn')?.click()); await check('sheet');
      await page.evaluate(() => { document.querySelector('.hud-sheet .icon-btn')?.click(); mystic.game.select(null); });
      await page.evaluate(async () => { const m = await import('/src/game/microtasks.js'); const ui = mystic.game.pacing.ui; ui.micro(m.MICRO_TASKS[0]); ui.incoming({ seconds: 30 }); ui.closing(true, { reason: 'zero' }); ui.accel(true, { speed: 4, back: 1 }); }); await check('cards');
      await page.evaluate(() => { const ui = mystic.game.pacing.ui; ui.dismiss(); ui.closing(false); ui.accel(false); document.querySelector('[data-pace="incoming-now"]')?.click(); });
      // an advisor line without words never makes a card
      const empty = await page.evaluate(async () => { const m = await import('/src/ui/hud/feed.js'); const a = m.AdvisorStrip({ game: mystic.game, world: mystic.game.world }); document.querySelector('.hud').append(a.el); const out = []; for (const e of [{ w: 'epi' }, { k: '', w: 'epi' }, { k: 'sim.advisor.no_such_line', w: 'epi' }, { k: 42 }, null]) { a.dismiss(); a.push(e); out.push(!a.el.hidden || !!a.el.querySelector('.counsel-card')); } a.destroy(); a.el.remove(); return out; });
      if (empty.some(Boolean)) { failures++; console.log(`FAIL ${tag} an advisor card was made without words: ${JSON.stringify(empty)}`); } else console.log(`ok   ${tag} no wordless advisor card`);
      for (const p of ['tech', 'teams', 'intel', 'log']) {
        await page.evaluate((id) => mystic.game.hud.openPanel(id), p); await sleep(500); if (SHOTS) await page.screenshot({ path: `${SHOTS}/${tag}-panel-${p}.png` });
        const m = await page.evaluate(() => { const n = document.querySelector('.modal'); if (!n) return null; const r = n.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, vw: innerWidth, vh: innerHeight }; });
        if (m && (m.top < -1 || m.bottom > m.vh + 1 || m.left < -1 || m.right > m.vw + 1)) { failures++; console.log(`FAIL ${tag} panel ${p} leaves the screen: ${JSON.stringify(m)}`); } else if (m) console.log(`ok   ${tag} panel ${p}`);
        await page.evaluate(() => mystic.game.hud.closePanel()); await sleep(250);
      }
      if (errors.length) { failures += errors.length; console.log(`FAIL ${tag} console: ${errors.slice(0, 3).join(' | ')}`); }
    } catch (e) { failures++; console.log(`FAIL ${tag} ${String(e?.message || e).slice(0, 300)}`); }
    await ctx.close();
  }
} finally { await browser.close(); }
console.log(failures ? `${failures} layout failure(s)` : 'layout: all clear');
process.exit(failures ? 1 : 0);
