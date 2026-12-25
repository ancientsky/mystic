// Easter-egg runner for the Taiwan campaign (contract: top of src/data/taiwan/events-light/eggs.js).
// Everything here is optional and never blocks: a toast or a ticker line, a cursor, at most an engine effect for eggs
// on the campaign's own calendar. Player text is compared, never shown back and never spoken. Melodies would have to
// be synthesised by the audio engine from notes; it offers no such cue yet, so the truck eggs stay silent.
// Honours the settings toggle `eggs` (彩蛋與梗) when the shell has one, and reduced motion (text only either way).
import { eggSvg, hasEggArt, EGG_CAPTIONS } from './egg-props.js';

const pickLang = (app) => { const l = app.settings?.get?.('lang') || document.documentElement.lang || 'en'; return l.startsWith('zh') ? 'zh' : l.startsWith('ja') ? 'ja' : 'en'; };
const ID = /^tw\.egg\.[a-z0-9_]{1,40}$/;

/**
 * createEggRunner(app, ctx, { state, evalCond, eggs, scope }) → { onDay(view), destroy() }
 * scope 'campaign' (default; ctx is the campaign context) or 'front' (title, campaign list and setup; ctx is null).
 * state.eggs: ids already shown in this run (kept in the campaign save); career-wide ones live in the profile.
 */
const LABELS = { shelf: ['桌上的小東西', 'Things on the desk', '机の上の小物'], led: ['資料品質燈號', 'Data-quality light', 'データ品質ランプ'] };
export function createEggRunner(app, ctx, { state = {}, evalCond = () => false, eggs, scope = 'campaign' } = {}) {
  const front = scope === 'front';
  const list = (Array.isArray(eggs) ? eggs : []).filter((e) => e && ID.test(e.id) && e.where?.some((w) => (front ? w === 'title' || w === 'briefing' || w === 'any' : w === 'campaign' || w === 'any')));
  if (!Array.isArray(state.eggs)) state.eggs = [];
  const lbl = (k) => LABELS[k][{ zh: 0, en: 1, ja: 2 }[pickLang(app)]];
  const still = () => { try { return !!app.settings?.isReducedMotion?.(); } catch { return true; } };
  const root = () => document.getElementById('ui-root') || document.body;
  // ---- what the player sees: a card for the moment, then a place on the shelf
  const shelf = document.createElement('div'); shelf.className = front ? 'egg-shelf is-front' : 'egg-shelf'; shelf.dataset.egg = 'shelf'; shelf.setAttribute('role', 'group'); shelf.setAttribute('aria-label', lbl('shelf'));
  let led = null;
  if (!front) {
    led = document.createElement('button'); led.type = 'button'; led.className = 'egg-led'; led.dataset.eggTarget = 'server_status_light'; led.setAttribute('aria-label', lbl('led')); led.title = lbl('led');
    shelf.append(led);
  }
  root().append(shelf);
  const onShelf = new Set();
  function place(e) {
    if (!hasEggArt(e.id) || onShelf.has(e.id)) return; onShelf.add(e.id);
    const it = document.createElement('span'); it.className = 'egg-item'; it.dataset.egg = e.id.slice(7); it.append(eggSvg(e.id, 30)); shelf.append(it);
    while (shelf.querySelectorAll('.egg-item').length > 7) shelf.querySelector('.egg-item').remove();
  }
  let card = null; let cardTimer = 0; let cardEgg = null;
  function vignette(e, caption) {
    try { if (card?.isConnected && cardEgg) place(cardEgg); card?.remove(); clearTimeout(cardTimer); } catch { /* gone */ }
    cardEgg = e;
    card = document.createElement('div'); card.className = front ? 'egg-card is-front' : 'egg-card'; card.dataset.egg = e.id.slice(7); card.setAttribute('role', 'status');
    const txt = document.createElement('p'); txt.textContent = caption || '';
    card.append(eggSvg(e.id, 72), txt);
    if (typeof e.payload?.visual === 'string' && !still()) { const fx = document.createElement('i'); fx.className = 'egg-vis'; fx.dataset.vis = e.payload.visual; fx.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 9; i++) fx.append(document.createElement('b')); card.append(fx); }
    root().append(card);
    cardTimer = setTimeout(() => { try { card?.classList.add('is-leaving'); const c0 = card; setTimeout(() => c0?.remove(), 600); } catch { /* gone */ } place(e); }, 9000);
  }
  for (const e of list) if (state.eggs.includes(e.id)) place(e);          // a restored run finds its desk as it left it
  const session = new Set(); const offs = []; let gone = false; let lastShown = 0; let lastInput = Date.now(); let typed = '';
  const enabled = () => { try { return app.settings?.get?.('eggs') !== false; } catch { return true; } };
  const today = () => new Date().toISOString().slice(0, 10);
  const career = () => { try { const c = app.profile?.get?.('eggs', {}); return c && typeof c === 'object' ? c : {}; } catch { return {}; } };
  const remember = (e) => {
    session.add(e.id);
    if (e.limit === 'run') { if (!state.eggs.includes(e.id)) state.eggs.push(e.id); if (state.eggs.length > 60) state.eggs.shift(); }
    if (e.limit === 'once' || e.limit === 'day') { try { app.profile?.update?.((d) => { const m = d.eggs && typeof d.eggs === 'object' && !Array.isArray(d.eggs) ? d.eggs : {}; m[e.id] = today(); d.eggs = m; }); } catch { /* optional */ } }
  };
  const spent = (e) => session.has(e.id) || (e.limit === 'run' && state.eggs.includes(e.id)) || (e.limit === 'once' && !!career()[e.id]) || (e.limit === 'day' && career()[e.id] === today());
  // quiet while the room is grieving or busy: no jokes over a death report, a cutscene or a decision
  const quiet = () => { if (front) return gone || !enabled() || !!app.session || document.documentElement.dataset.cine === 'on'; try { const v = ctx.sim.view(); return gone || !enabled() || ctx.queue.busy() || !!v.ended || (v.national?.threat?.level ?? 0) >= 4 || (v.pendingDecisions?.length || 0) > 0; } catch { return true; } };
  const textOf = (e, key) => { const t = e.text?.[key]; const l = pickLang(app); return t && typeof t === 'object' ? String(t[l] ?? t.en ?? '') : ''; };

  function show(e) {
    // spontaneous eggs keep their distance from each other; one the player asked for with their own hands answers at once
    if (spent(e) || quiet() || (e.kind !== 'input' && Date.now() - lastShown < 20000)) return false;
    const p = e.payload || {}; let any = false;
    const toast = typeof p.toast === 'string' ? textOf(e, p.toast) : ''; const tick = typeof p.ticker === 'string' ? textOf(e, p.ticker) : '';
    const art = hasEggArt(e.id) && (p.prop || p.visual);
    const caption = toast || tick || (() => { const c = EGG_CAPTIONS[e.id.slice(7)]; return c ? c[{ zh: 0, en: 1, ja: 2 }[pickLang(app)]] : ''; })();
    if (art) { try { vignette(e, caption); any = true; } catch { /* optional */ } }
    else if (toast) { try { (ctx?.hud?.toast || app.ui.toasts.show)({ tone: 'info', message: toast, icon: 'star' }); any = true; } catch { /* optional */ } }
    if (tick && tick !== toast && !art) { try { app.ui?.toasts?.show?.({ tone: 'info', message: tick }); any = true; } catch { /* optional */ } }
    if (p.cursor === 'megaphone') { document.documentElement.classList.add('egg-cursor-megaphone'); any = true; }
    // only eggs on the campaign's own calendar may touch the engine, and only through it
    if (!front && e.clock === 'game' && Array.isArray(p.effects) && p.effects.length) { try { ctx.sim.applyEffects(p.effects, { source: e.id }); any = true; } catch { /* optional */ } }
    if (any || p.prop || p.visual) { remember(e); lastShown = Date.now(); }
    return any;
  }

  const gameHit = (e) => { const t = e.trigger || {}; try { if (t.festival) return evalCond({ flag: `tw.fest.${t.festival}` }); if (t.when) return evalCond(t.when); } catch { /* unreadable */ } return false; };
  function onDay() { if (gone || !enabled() || front) return; for (const e of list) if (e.clock === 'game' && !spent(e) && gameHit(e) && show(e)) break; }

  // ---- the player's own clock and hands
  function realTick() {
    if (gone || !enabled()) return;
    const d = new Date(); const md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; const idle = (Date.now() - lastInput) / 1000;
    for (const e of list) {
      if (e.clock !== 'real' || spent(e)) continue; const t = e.trigger || {};
      const hit = (e.kind === 'time' && d.getHours() === t.hour && d.getMinutes() === t.minute) || (e.kind === 'date' && Array.isArray(t.monthDay) && t.monthDay.includes(md)) || (e.kind === 'idle' && idle >= t.idleSeconds);
      if (hit && show(e)) break;
    }
  }
  const timer = setInterval(realTick, 20000);
  if (front) offs.push(((id) => () => clearTimeout(id))(setTimeout(realTick, 2500)));   // the title checks the date as it opens
  const key = (ev) => {
    lastInput = Date.now(); if (gone || !enabled() || ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
    if (ev.target?.closest?.('input, textarea, [contenteditable]')) return;
    typed = (typed + ev.key.toLowerCase()).slice(-12);
    for (const e of list) if (e.kind === 'input' && Array.isArray(e.trigger?.typed) && e.trigger.typed.some((w) => typed.endsWith(String(w).toLowerCase())) && show(e)) { typed = ''; break; }
  };
  // a rhythm tapped on one key, and a number of quick clicks on a named thing ([data-egg-target])
  let tapKey = ''; let taps = [];
  const tap = (ev) => {
    if (gone || !enabled() || ev.repeat || ev.key.length !== 1 || ev.target?.closest?.('input, textarea, [contenteditable]')) return;
    const now = performance.now(); if (ev.key !== tapKey || now - (taps.at(-1) ?? 0) > 900) { tapKey = ev.key; taps = []; } taps.push(now); if (taps.length > 8) taps.shift();
    for (const e of list) { const g = e.trigger?.taps; if (e.kind !== 'input' || !Array.isArray(g) || taps.length < g.length + 1) continue; const got = taps.slice(-(g.length + 1)); const tol = e.trigger.tolerance ?? 90;
      if (g.every((ms, i) => Math.abs(got[i + 1] - got[i] - ms) <= tol) && show(e)) { taps = []; break; } }
  };
  let clickOn = ''; let clicks = 0; let clickAt = 0;
  const move = (ev) => {
    lastInput = Date.now(); const pg = shelf.querySelector('[data-egg="pigeon"]'); if (pg) { pg.remove(); onShelf.delete('tw.egg.pigeon'); }   // it leaves at the first click
  };
  const click = (ev) => {
    const on = ev?.target?.closest?.('[data-egg-target]')?.dataset.eggTarget; if (!on || gone || !enabled()) { clicks = 0; return; }
    const now = performance.now(); if (on !== clickOn || now - clickAt > 1500) clicks = 0; clickOn = on; clickAt = now; clicks++;
    for (const e of list) if (e.kind === 'input' && e.trigger?.on === on && clicks >= (e.trigger.clicks || 3) && show(e)) { clicks = 0; break; }
  };
  document.addEventListener('keydown', tap); offs.push(() => document.removeEventListener('keydown', tap));
  document.addEventListener('click', click); offs.push(() => document.removeEventListener('click', click));
  document.addEventListener('keydown', key); document.addEventListener('pointerdown', move);
  offs.push(() => document.removeEventListener('keydown', key), () => document.removeEventListener('pointerdown', move), () => clearInterval(timer));
  // the commander's name is compared, nothing more: it is never echoed or voiced
  const nameTimer = setTimeout(() => {
    if (gone || !enabled()) return; let name = ''; try { name = String(app.profile?.get?.('commander', '') || '').trim(); } catch { /* none */ }
    if (name) for (const e of list) if (e.kind === 'name' && e.trigger?.nameIs?.includes(name) && show(e)) break;
  }, 45000);
  offs.push(() => clearTimeout(nameTimer));

  offs.push(() => { clearTimeout(cardTimer); card?.remove(); shelf.remove(); });
  return { onDay, destroy() { gone = true; for (const off of offs.splice(0)) { try { off(); } catch { /* ignore */ } } document.documentElement.classList.remove('egg-cursor-megaphone'); } };
}

/**
 * The eggs of the title, the campaign list and the setup screens: one runner from the first title until a game starts.
 * Loads two small data files a moment after the title is up; any failure is silent.
 */
let frontRunner = null; let frontOff = null;
export function startFrontEggs(app) {
  if (frontRunner || app.session) return;
  frontRunner = { destroy() {} };                       // taken: the import below is under way
  import('../../data/taiwan/events-light/eggs.js').then((D) => {
    if (app.session) { frontRunner = null; return; }
    frontRunner = createEggRunner(app, null, { eggs: D.TW_EASTER_EGGS, scope: 'front' });
    frontOff = app.bus?.on?.('session:start', () => { try { frontRunner?.destroy(); } catch { /* gone */ } frontRunner = null; try { frontOff?.(); } catch { /* gone */ } frontOff = null; });
  }).catch(() => { frontRunner = null; });
}
