// Play a story campaign through the real UI with Playwright: campaign select → every chapter, checkpoint, decision,
// incident and statement → epilogue and debrief. Not a node:test file (it needs a browser and a running dev server):
//   node scripts/serve.mjs 8111 &
//   node tests/campaign/e2e-campaign.mjs --campaign unknown --lang en --truth b --style sound --reload --tag u-b
// Options: --campaign unknown|phantom   --lang zh-TW|en|ja   --truth <id> (forced through the profile's "seen" list)
//          --style sound|blind (blind delegates the optional chapters)   --mode global|national (phantom)
//          --reload (save, reload the page and Continue mid-campaign)   --shots <dir>   --port 8111
// Exit code 0 = reached the debrief with no console error, no CSP violation and no leak of the hidden truth.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? def : (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true); };
const CAMPAIGN = arg('campaign', 'unknown'); const LANG = arg('lang', 'en'); const TRUTH = arg('truth', null); const STYLE = arg('style', 'sound');
const MODE = arg('mode', 'global'); const RELOAD = !!arg('reload', false); const TAG = arg('tag', `${CAMPAIGN}-${LANG}`); const PORT = arg('port', '8111');
const SHOTS = arg('shots', '/tmp/mystic-campaign-shots'); mkdirSync(SHOTS, { recursive: true });
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || '/opt/node-tools/')('playwright');
const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
const errors = []; const notes = []; const note = (s) => { notes.push(s); console.log(s); };
const counters = { beats: 0, titles: 0, chapters: 0, delegated: 0, decisions: 0, cards: 0, checkpoints: 0, incidents: 0, levers: 0, statements: 0, commits: 0, leaksChecked: 0 };
const shotsTaken = new Set();

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
let page = await context.newPage();
function wire(p) {
  p.on('console', (m) => { if (m.type() === 'error') { errors.push(m.text().slice(0, 300)); console.log('[console]', m.text().slice(0, 300)); } });
  p.on('pageerror', (e) => { errors.push(String(e.stack || e).slice(0, 600)); console.log('[pageerror]', String(e.stack || e).slice(0, 600)); });
}
wire(page);
const shot = async (name, once = true) => { if (once && shotsTaken.has(name)) return; shotsTaken.add(name); await page.screenshot({ path: `${SHOTS}/${TAG}-${name}.png` }).catch(() => {}); };

async function boot() {
  await page.goto(`http://localhost:${PORT}/`); await page.waitForSelector('.boot-begin', { timeout: 120000 });
  await page.evaluate((l) => { mystic.settings.set('calibrated', true); mystic.settings.set('lang', l); mystic.settings.set('muted', true); mystic.settings.set('voiceEnabled', false); mystic.settings.set('quality', 'low'); }, LANG);
  await page.click('.boot-begin'); await sleep(2500);
  // which cutscenes the campaign asks for (ids only; kept across the reload in sessionStorage)
  await page.evaluate(() => { const c = mystic.cine; if (!c?.play) return; const p = c.play; c.play = function (id, ctx) { try { const l = JSON.parse(sessionStorage.getItem('e2e.cines') || '[]'); l.push(String(id)); sessionStorage.setItem('e2e.cines', JSON.stringify(l)); } catch { /* optional */ } return p.apply(this, arguments); }; }).catch(() => {});
  for (let i = 0; i < 14; i++) { const playing = await page.evaluate(() => { const p = mystic.cine?.isPlaying?.(); mystic.cine?.skip?.(); return p; }); if (!playing && i > 2) break; await sleep(400); }
}

/** Everything the hidden truth is called, in all three languages (read from the pack inside the page). */
async function truthWords() {
  return page.evaluate(async () => {
    const plugin = mystic.game.campaign().campaign; const st = plugin.serialize().runner.campaign;
    const kind = plugin.kind; const id = kind === 'mystery' ? st.pkg : st.variant;
    const P = await import(kind === 'mystery' ? '/src/data/mystery/index.js' : '/src/data/cyber/index.js');
    const def = kind === 'mystery' ? P.PACKAGE_BY_ID[id] : P.VARIANT_BY_ID[id];
    const words = [def.code, def.name.zh, def.name.en, def.name.ja, def.logline.zh, def.logline.en, def.logline.ja].filter((w) => typeof w === 'string' && w.length >= 3);
    return { id, kind, truth: def.truth, words };
  });
}
async function leakCheck(truth, where) {
  const text = await page.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[title],[aria-label]')].map((n) => `${n.getAttribute('title') || ''} ${n.getAttribute('aria-label') || ''}`).join(' '));
  counters.leaksChecked++;
  for (const w of truth.words) if (text.includes(w)) { errors.push(`LEAK of the hidden truth ("${w.slice(0, 40)}") in rendered text at ${where}`); note(`LEAK ${w} at ${where}`); }
}

/** One step of the in-page bot. Returns a tag describing what was on top and what it did. */
function botStep({ style, look }) {
  const q = (s) => document.querySelector(s); const qa = (s) => [...document.querySelectorAll(s)];
  let kind = null; // set before a click that the harness wants to look at first (screenshot, leak check)
  const click = (n) => { if (kind && look.includes(kind)) return false; if (!n || n.disabled) return false; n.click(); return true; };
  const held = (tag) => (look.includes(tag) ? `look:${tag}` : tag);
  if (q('.debrief')) return 'debrief';
  const top = q('.modal-backdrop:not(.is-closing):last-of-type') || qa('.modal-backdrop:not(.is-closing)').pop();
  if (top) {
    if (top.querySelector('[data-hud="decision-continue"]')) { click(top.querySelector('[data-hud="decision-continue"]')); return 'decision-continue'; }
    if (top.querySelector('[data-hud="decision"]')) {
      const cs = [...top.querySelectorAll('.dec-choice:not(.is-off)')]; if (!cs.length) return 'decision-stuck';
      kind = 'decision'; click(style === 'blind' ? cs[cs.length - 1] : cs[0]); return held('decision');
    }
    const acts = [...top.querySelectorAll('[data-campaign-action]')].map((n) => n.dataset.campaignAction);
    if (top.querySelector('.ccard-take')) { const want = style === 'blind' ? 'delegate' : 'take'; kind = 'take'; click(top.querySelector(`[data-campaign-action="${want}"]`)); return look.includes('take') ? 'look:take' : `take:${want}`; }
    if (top.querySelector('.ccard-incident, .ccard-incident *') || top.classList.contains('ccard-incident') || top.querySelector('.modal.ccard-incident')) { kind = 'incident-alert'; click(top.querySelector('[data-campaign-action="later"]')); return held('incident-alert'); }
    if (top.querySelector('.ccard-report') || top.querySelector('.modal.ccard-report')) { kind = 'checkpoint'; click(top.querySelector('[data-campaign-action="ok"]')); return held('checkpoint'); }
    if (acts.includes('resume')) { click(top.querySelector('[data-campaign-action="resume"]')); return 'cf-paused'; }
    if (acts.includes('ok')) { kind = 'card'; click(top.querySelector('[data-campaign-action="ok"]')); return held('card'); }
    if (acts.includes('yes')) { click(top.querySelector('[data-campaign-action="yes"]')); return 'confirm-yes'; }
    const sit = top.querySelector('[data-hud="sitrep"]'); if (sit) { click(top.querySelector('.modal-foot .btn-primary')); return 'sitrep'; }
    return `modal:${top.querySelector('.modal')?.className.slice(0, 80)}`;
  }
  if (q('.cbeat')) { click(q('[data-campaign="beat-skip"]')); return 'beat'; }
  if (q('.ctitle')) { q('.ctitle').click(); return 'title'; }
  const cf = q('.cf');
  if (cf) {
    const v = cf.dataset.view; const shown = (n) => n && n.offsetParent !== null;
    if (v === 'debrief') { click(cf.querySelector('.cf-deb-acts .btn-primary')); return 'cf-done'; }
    if (v === 'card') { kind = 'cf-start'; click([...cf.querySelectorAll('.cf-card-acts .btn-primary')].find(shown)); return held('cf-start'); }
    if (v !== 'play') { click([...cf.querySelectorAll('.btn-primary')].find(shown)); return 'cf-ending'; }
    const next = cf.querySelector('.cf-next'); if (next) { click(next); return 'cf-next'; }
    const commit = cf.querySelector('.cf-commit');
    if (commit) {
      if (commit.disabled) { const o = cf.querySelector('button.cf-option:not([aria-checked="true"])'); click(o); return 'cf-option'; }
      click(commit); return 'cf-commit';
    }
    const choices = [...cf.querySelectorAll('.cf-choice')];
    if (choices.length) { const usable = choices.filter((c) => !c.classList.contains('is-over')); const list = usable.length ? usable : choices; click(style === 'blind' ? list[list.length - 1] : list[0]); return 'cf-choice'; }
    cf.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); return 'cf-wait';
  }
  if (document.documentElement.dataset.cine === 'on') { mystic.cine?.skip?.(); return 'cine'; }
  return mystic.game?.busy?.() ? 'busy' : 'idle';
}

/** Put chips on the board through its buttons and commit, for the axes the style decides on. */
async function playBoard(truth) {
  const opened = await page.evaluate(() => { const b = document.querySelector('[data-hud="btn-board"]'); if (!b) return false; b.click(); return true; });
  if (!opened) return false;
  await page.waitForSelector('[data-campaign="board"]', { timeout: 8000 }).catch(() => {});
  await sleep(700);
  if (!(await page.evaluate(() => !!document.querySelector('[data-campaign="board"]') && !mystic.game.busy()))) return false; // something more urgent took the screen
  await shot('board-open');
  const locked = await page.evaluate(() => !!document.querySelector('.eb-locked'));
  if (locked) { await page.keyboard.press('Escape'); return false; }
  const axes = await page.evaluate(() => [...document.querySelectorAll('.ax:not(.is-committed)')].map((a) => ({ id: a.dataset.axis, options: [...a.querySelectorAll('.ax-opt')].map((o) => o.dataset.option) })));
  const ax = axes[0];
  if (ax && (STYLE !== 'blind' || counters.commits < 1)) {
    const target = STYLE === 'blind' ? ax.options.find((o) => o !== truth.truth[ax.id]) : truth.truth[ax.id];
    if (!ax.options.includes(target)) { errors.push(`board has no option ${target} on axis ${ax.id}`); }
    for (let i = 0; i < 14; i++) {
      const n = await page.evaluate(({ a, o }) => { const row = document.querySelector(`.ax[data-axis="${a}"] .ax-opt[data-option="${o}"]`); if (!row) return 99; const n0 = Number(row.querySelector('.ax-n').textContent); if (n0 < 8) row.querySelector('[data-chip="plus"]').click(); return n0; }, { a: ax.id, o: target });
      if (n >= 8) break; await sleep(120);
    }
    // chips left in hand go on another option: a view counts only when all ten are placed
    const other = ax.options.find((o) => o !== target);
    for (let i = 0; i < 12; i++) { const spare = await page.evaluate(({ a, o }) => { const f = document.querySelector(`.ax[data-axis="${a}"] .ax-foot.is-spare`); if (!f) return false; document.querySelector(`.ax[data-axis="${a}"] .ax-opt[data-option="${o}"] [data-chip="plus"]`).click(); return true; }, { a: ax.id, o: other }); if (!spare) break; await sleep(120); }
    const sel = `.ax[data-axis="${ax.id}"] [data-campaign-action="commit-${ax.id}"]`;
    await page.waitForSelector(sel, { timeout: 8000 }).catch(() => {});
    await shot('board-chips');
    // keyboard path: focus the Commit button and press Enter
    const can = await page.evaluate((q) => { const b = document.querySelector(q); if (!b) return false; b.focus(); return document.activeElement === b; }, sel);
    if (!can) { note(`${TAG}: could not commit ${ax.id}`); errors.push(`no commit button for ${ax.id}`); }
    else {
      await page.keyboard.press('Enter');
      await page.waitForSelector('.ccard-commit', { timeout: 8000 }).catch(() => {});
      await sleep(400); await shot('board-commit-dialog'); await leakCheck(truth, 'commit dialog');
      await page.evaluate(() => document.querySelector('.ccard-commit [data-campaign-action="yes"]')?.click());
      await sleep(900); counters.commits++;
      const st = await page.evaluate((a) => mystic.game.campaign().campaign.story.view().commits[a] || null, ax.id);
      if (!st) errors.push(`commit on ${ax.id} did not register`);
      await shot('after-commit');
      return true; // a commitment is answered by the story (a beat): the board is reopened for the next axis afterwards
    }
  }
  await sleep(300); await shot('board-committed');
  // targeted actions the commitments unlocked (mystery)
  const bought = await page.evaluate(() => { const b = document.querySelector('[data-campaign-action^="buy-"]'); if (!b || b.disabled) return false; b.click(); return true; });
  if (bought) await sleep(400);
  await page.evaluate(() => document.querySelector('.ev-head')?.click()); await sleep(300); await shot('board-evidence-open');
  await leakCheck(truth, 'board');
  await page.keyboard.press('Escape'); await sleep(400);
  return true;
}

async function playCyberDesk(truth, { withStatement }) {
  // integrity board: one verification on the first system that offers one
  if (await page.evaluate(() => { const b = document.querySelector('[data-hud="btn-integrity"]'); if (!b) return false; b.click(); return true; })) {
    await page.waitForSelector('[data-campaign="integrity"]', { timeout: 8000 }).catch(() => {}); await sleep(400); await shot('integrity');
    const did = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-campaign-action^="verify-"]')].find((x) => !x.disabled); if (!b) return false; b.click(); return true; });
    if (did) counters.levers++;
    await sleep(500); await leakCheck(truth, 'integrity'); await shot('integrity-after');
    await page.keyboard.press('Escape'); await sleep(400);
  }
  // lever desk: what the open incidents ask for
  if (await page.evaluate(() => { const b = document.querySelector('[data-hud="dock-levers"]'); if (!b) return false; b.click(); return true; })) {
    await page.waitForSelector('[data-campaign="levers"]', { timeout: 8000 }).catch(() => {}); await sleep(350); await shot('levers');
    for (let i = 0; i < 4; i++) {
      const did = await page.evaluate(() => { const b = [...document.querySelectorAll('.lv.is-wanted [data-campaign-action^="lever-"]')].find((x) => !x.disabled); if (!b) return false; b.click(); return true; });
      if (!did) break; counters.levers++; await sleep(450);
      await page.evaluate(() => { const y = document.querySelector('.modal-backdrop:not(.is-closing) .modal-foot .btn-primary, .modal-backdrop:not(.is-closing) .modal-foot .btn-danger'); if (y && !document.querySelector('.modal-campaign')) y.click(); });
      await sleep(300);
    }
    await shot('levers-after'); await leakCheck(truth, 'levers');
    await page.evaluate(() => document.querySelector('[data-hud="dock-levers"]')?.click()); await sleep(300);
  }
  if (withStatement && await page.evaluate(() => { const b = document.querySelector('[data-hud="btn-statement"]'); if (!b) return false; b.click(); return true; })) {
    await page.waitForSelector('[data-campaign="statement"]', { timeout: 8000 }).catch(() => {}); await sleep(400);
    await page.evaluate(() => { const t = document.querySelector('.stmt .toggle input, .stmt [role="switch"]'); t?.click(); }); await sleep(250);
    await shot('statement');
    await page.evaluate(() => document.querySelector('[data-campaign-action="statement-issue"]')?.click()); await sleep(600); counters.statements++;
  }
}

async function debrief(truth) {
  await page.waitForSelector('.debrief', { timeout: 20000 });
  const pages = [];
  for (let i = 0; i < 9; i++) {
    await sleep(900);
    const id = await page.evaluate(() => document.querySelector('.debrief')?.dataset.page);
    if (!id) break; pages.push(id); await shot(`debrief-${id}`);
    if (id === 'truth') { const ok = await page.evaluate((code) => document.querySelector('.db-code')?.textContent === code, truth.words[0]); if (!ok) errors.push('debrief does not name the truth'); }
    if (id === 'unlocks') break;
    await page.evaluate(() => document.querySelector('[data-campaign-action="debrief-next"]')?.click());
  }
  note(`${TAG}: debrief pages ${pages.join(' > ')}`);
  const info = await page.evaluate(() => ({ title: document.title, seen: mystic.profile.get('campaigns'), replay: [...document.querySelectorAll('.db-replay')].length }));
  note(`${TAG}: profile ${JSON.stringify(info.seen)} replay buttons ${info.replay}`);
  await page.evaluate(() => document.querySelector('[data-campaign-action="debrief-title"]')?.click());
  // the post-credits scene (once per career) plays between the debrief and the title
  for (let i = 0; i < 40; i++) { await sleep(500); const st = await page.evaluate(() => { const p = !!mystic.cine?.isPlaying?.(); if (p) mystic.cine.skip?.(); return { p, mode: document.documentElement.dataset.mode }; }); if (!st.p && st.mode === 'menu') break; }
  const back = await page.evaluate(() => ({ mode: document.documentElement.dataset.mode, session: !!mystic.session }));
  if (back.mode !== 'menu') errors.push(`after the debrief the game did not return to the title (${JSON.stringify(back)})`);
}

// ------------------------------------------------------------------ run
const t0 = Date.now();
await boot();
if (TRUTH) {
  // the select screen never names a truth: an unseen one is forced by marking every other as seen
  await page.evaluate(({ c, tr }) => { const all = 'abcdefgh'.split('').filter((x) => x !== tr); mystic.profile.update((d) => { d.campaigns = d.campaigns || {}; d.campaigns[c] = { seen: all, completed: 7 }; }); }, { c: CAMPAIGN, tr: TRUTH });
}
await page.evaluate(() => document.querySelector('[data-menu="campaigns"]')?.click());
await page.waitForSelector('[data-campaign-start]', { timeout: 20000 });
// the select screen shows one film at a time: bring this campaign's card to the stage first
await sleep(1500);   // the rail is redrawn once every campaign has registered
await page.evaluate((c) => document.querySelector(`#csel-tab-${c}`)?.click(), CAMPAIGN); await page.waitForSelector(`[data-campaign-start="${CAMPAIGN}"]`, { timeout: 10000 }); await sleep(1200); await shot('select');
if (CAMPAIGN === 'phantom' && MODE === 'national') { await page.evaluate(() => [...document.querySelectorAll('[data-campaign="phantom"] [role="radio"]')].pop()?.click()); await sleep(200); }
await page.evaluate((c) => document.querySelector(`[data-campaign-start="${c}"]`).click(), CAMPAIGN);
await page.waitForSelector('[data-hud="root"]', { timeout: 90000 }); await sleep(1500);
let truth = await truthWords();
if (TRUTH && truth.id !== TRUTH) errors.push(`wanted truth ${TRUTH}, got ${truth.id}`);
note(`${TAG}: started ${CAMPAIGN} (${LANG}, ${STYLE}); hidden truth id ${truth.id} (not shown to the player)`);
await shot('opening');
const meta = await page.evaluate(() => ({ sc: mystic.game.view().scenario.id, cats: [...new Set([...document.querySelectorAll('[data-hud^="dock-"]')].map((b) => b.dataset.desk))] })).catch(() => null);
note(`${TAG}: public scenario ${meta?.sc}; dock desks ${meta?.cats?.join(',')}`);

let reloaded = !RELOAD; let lastDay = -1; let idleSince = Date.now(); let done = false; let lastTag = ''; let same = 0; let cyberDeskDay = -1; let stmtDays = new Set();
const BOARD_FROM = CAMPAIGN === 'unknown' ? 12 : 2; let boardVisits = 0; let boardSkipDay = -1;
const LIMIT = { decision: 2, card: 3, 'cf-start': 9 }; let look = ['decision', 'take', 'incident-alert', 'checkpoint', 'card', 'cf-start']; const looked = {}; let lookOnce = null;
for (let i = 0; i < 6000 && !done; i++) {
  let tag = await page.evaluate(botStep, { style: STYLE, look }).catch((e) => `err:${e.message.slice(0, 80)}`);
  if (tag.startsWith('look:')) { // first sight of this kind of screen: let it settle, photograph it, check it, then act on it next pass
    const k = tag.slice(5); await sleep(1400); looked[k] = (looked[k] || 0) + 1; await shot(`${k}-${looked[k]}`); await leakCheck(truth, k);
    look = look.filter((x) => x !== k); lookOnce = k; continue;
  }
  if (tag === lastTag && !['idle', 'busy', 'cf-wait', 'cf-choice', 'cf-next', 'cf-option', 'cf-commit', 'cf-ending', 'cf-done', 'beat', 'decision', 'decision-continue'].includes(tag)) { same++; if (same > 40) { errors.push(`stuck on ${tag}`); await shot('stuck', false); break; } } else same = 0;
  lastTag = tag;
  if (lookOnce && (tag === lookOnce || tag.startsWith(`${lookOnce}:`))) { const k = lookOnce; lookOnce = null; if (looked[k] < (LIMIT[k] || 6)) look.push(k); }
  if (tag === 'debrief') { await leakCheck({ words: [] }, 'pre-debrief'); await debrief(truth); done = true; break; }
  if (tag === 'beat') { counters.beats++; await shot('beat'); await sleep(250); continue; }
  if (tag === 'title') { counters.titles++; await sleep(300); continue; }
  if (tag === 'cf-start') { counters.chapters++; await sleep(900); continue; }
  if (tag.startsWith('take:')) { if (tag.endsWith('delegate')) counters.delegated++; await sleep(500); continue; }
  if (tag === 'decision') { counters.decisions++; await sleep(450); continue; }
  if (tag === 'checkpoint') { counters.checkpoints++; await sleep(400); continue; }
  if (tag === 'incident-alert') { counters.incidents++; await sleep(400); continue; }
  if (tag === 'card' || tag === 'confirm-yes' || tag === 'cf-paused' || tag === 'sitrep') { counters.cards++; await sleep(350); continue; }
  if (tag.startsWith('cf-') || tag === 'decision-continue' || tag === 'cine') { await sleep(300); continue; }
  if (tag.startsWith('modal:')) { await shot('unknown-modal', false); await page.keyboard.press('Escape'); await sleep(400); continue; }
  if (tag === 'busy') { await sleep(300); if (Date.now() - idleSince > 90000) { errors.push('busy for 90 s with nothing on screen'); await shot('stuck-busy', false); break; } continue; }
  if (tag.startsWith('err:')) { await sleep(500); continue; }
  // idle: the story is waiting for time to pass
  idleSince = Date.now();
  const st = await page.evaluate(() => ({ day: mystic.game.view().day, ended: mystic.game.ended(), blocked: mystic.game.campaign().campaign.story.view().blocked, phase: mystic.game.campaign().campaign.story.view().phase, inc: (mystic.game.campaign().campaign.story.cyber?.incidents() || []).filter((x) => x.open).length }));
  if (st.day !== lastDay) { lastDay = st.day; if (st.day % 20 === 0) note(`${TAG}: day ${st.day} ${JSON.stringify(counters)}`); }
  if (st.day >= 1) await shot('hud');
  if (st.phase === 'running' && st.day >= BOARD_FROM && boardVisits < (STYLE === 'blind' ? 2 : 6) && st.day !== boardSkipDay) {
    const before = counters.commits; const ok = await playBoard(truth);
    if (ok) boardVisits++; if (!ok || counters.commits === before) boardSkipDay = st.day; continue;
  }
  if (CAMPAIGN === 'phantom' && st.phase === 'running' && st.day <= 21 && st.day !== cyberDeskDay && (st.inc > 0 || st.day % 4 === 1)) {
    cyberDeskDay = st.day; const withStatement = [1, 5, 13].includes(st.day) && !stmtDays.has(st.day); stmtDays.add(st.day);
    await playCyberDesk(truth, { withStatement }); continue;
  }
  if (!reloaded && st.day >= (CAMPAIGN === 'unknown' ? 26 : 6) && st.phase === 'running' && !st.blocked) {
    reloaded = true;
    const before = await page.evaluate(async () => { mystic.game.pause('user'); await mystic.saveGame(mystic.storage.AUTOSAVE_SLOT); const s = mystic.game.campaign().campaign.story; return { day: mystic.game.view().day, ev: s.view().evidence.length, commits: Object.keys(s.view().commits).length, chapters: s.view().chapters.length }; });
    await shot('before-reload');
    await page.reload(); await boot();
    const label = await page.evaluate(() => document.querySelector('[data-menu="continue"] .menu-note')?.textContent || '');
    await shot('title-continue');
    await page.evaluate(() => document.querySelector('[data-menu="continue"]')?.click());
    await page.waitForSelector('[data-hud="root"]', { timeout: 90000 }); await sleep(2000);
    const after = await page.evaluate(() => { const s = mystic.game.campaign()?.campaign.story; return s ? { day: mystic.game.view().day, ev: s.view().evidence.length, commits: Object.keys(s.view().commits).length, chapters: s.view().chapters.length } : null; });
    note(`${TAG}: save → reload → continue: before ${JSON.stringify(before)} after ${JSON.stringify(after)} (title note "${label}")`);
    if (JSON.stringify(before) !== JSON.stringify(after)) errors.push('campaign state differs after save → reload → continue');
    truth = await truthWords(); await leakCheck(truth, 'after reload'); await shot('after-reload');
    await page.evaluate(() => { mystic.game.resume('user'); });
    continue;
  }
  // let the clock run for real for a moment (the HUD and hour clock are exercised), then jump ahead
  await page.evaluate(() => { mystic.game.setSpeed(4); mystic.game.resume('user'); });
  await sleep(CAMPAIGN === 'phantom' && st.day <= 21 ? 1500 : 500);
  await page.evaluate((n) => mystic.game.advance(n), CAMPAIGN === 'phantom' ? 1 : 2);
}
if (!done && !errors.length) errors.push('did not reach the debrief');
const csp = errors.filter((e) => /Content Security Policy|Refused to/i.test(e)).length;
const cines = await page.evaluate(() => { try { return JSON.parse(sessionStorage.getItem('e2e.cines') || '[]'); } catch { return []; } }).catch(() => []);
console.log(JSON.stringify({ tag: TAG, campaign: CAMPAIGN, lang: LANG, style: STYLE, truth: truth.id, reachedDebrief: done, minutes: +((Date.now() - t0) / 60000).toFixed(1), counters, cines, errors: errors.length, csp, firstErrors: errors.slice(0, 5) }, null, 1));
await browser.close();
process.exit(done && !errors.length ? 0 : 1);
