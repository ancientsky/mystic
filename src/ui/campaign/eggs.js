// Easter-egg runner for the Taiwan campaign (contract: top of src/data/taiwan/events-light/eggs.js).
// Everything here is optional and never blocks: a toast or a ticker line, a cursor, at most an engine effect for eggs
// on the campaign's own calendar. Player text is compared, never shown back and never spoken. The refuse truck's tune
// is synthesised by the audio engine from notes (only Für Elise ships; the other truck stays silent), far off and
// faded out at the first input. The cell broadcast (cell-alert.js) is the one egg sound that is not quiet, and the
// audio engine rations it; haunted eggs have no sound at all.
// Honours the settings toggle `eggs` (彩蛋與梗) when the shell has one, and reduced motion (text only either way).
import { eggSvg, artKeyOf, EGG_CAPTIONS, ROOM_VISUALS } from './egg-props.js';
import { cellAlert, trembleSoft, alertEventId, clearCellAlert } from './cell-alert.js';

const pickLang = (app) => { const l = app.settings?.get?.('lang') || document.documentElement.lang || 'en'; return l.startsWith('zh') ? 'zh' : l.startsWith('ja') ? 'ja' : 'en'; };
const SMALL = '(max-height: 520px) and (orientation: landscape), (max-width: 640px)';   // as COMPACT in ../kit/overlay.js
const ID = /^tw\.egg\.[a-z0-9_]{1,40}$/;

/**
 * createEggRunner(app, ctx, { state, evalCond, eggs, scope, cues }) → { onDay(view), onEvents(events), destroy() }
 * cues: the pack's ALERT_CUES (event id → { sfx: 'alert.cbs', opts }), for the cell broadcast.
 * scope 'campaign' (default; ctx is the campaign context) or 'front' (title, campaign list and setup; ctx is null).
 * state.eggs: ids already shown in this run (kept in the campaign save); career-wide ones live in the profile.
 */
const LABELS = { shelf: ['桌上的小東西', 'Things on the desk', '机の上の小物'], led: ['資料品質燈號', 'Data-quality light', 'データ品質ランプ'] };
export function createEggRunner(app, ctx, { state = {}, evalCond = () => false, eggs, scope = 'campaign', cues = null } = {}) {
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
    const art = artKeyOf(e); if (!art || onShelf.has(e.id)) return; onShelf.add(e.id);
    const it = document.createElement('span'); it.className = 'egg-item'; it.dataset.egg = e.id.slice(7); it.append(eggSvg(art, 30)); shelf.append(it);
    while (shelf.querySelectorAll('.egg-item').length > 7) shelf.querySelector('.egg-item').remove();
  }
  // a whole-room visual: a very slow wash of light or shade over the screen, silent, gone by itself or at the first input
  const SLOW_ONLY = new Set(['call_light_once', 'door_line_of_light']);
  let roomEl = null; let roomTimer = 0;
  function unroom() { clearTimeout(roomTimer); const r0 = roomEl; roomEl = null; if (!r0) return; try { r0.style.opacity = getComputedStyle(r0).opacity; r0.classList.add('is-leaving'); void r0.offsetWidth; r0.style.opacity = '0'; } catch { /* gone */ } setTimeout(() => r0.remove(), 2600); }
  function room(vis) {
    unroom(); roomEl = document.createElement('i'); roomEl.className = 'egg-room'; roomEl.dataset.vis = vis; roomEl.setAttribute('aria-hidden', 'true'); root().append(roomEl);
    if (ROOM_VISUALS[vis] > 0) roomTimer = setTimeout(unroom, ROOM_VISUALS[vis]);
  }
  let card = null; let cardTimer = 0; let cardEgg = null;
  // front of house: only the title has a free corner. On every other screen the card would lie over a heading or a button.
  const onTitle = () => { try { return !app.ui?.router?.current || (app.ui.router.current() === 'title' && !document.querySelector?.('.modal')); } catch { return true; } };
  // on a phone not even the title has one: there the card stands in the page, under the menu, and covers nothing
  const inPage = () => { try { return front && matchMedia(SMALL).matches ? document.querySelector('.title-menu') : null; } catch { return null; } };
  function vignette(e, caption) {
    try { if (card?.isConnected && cardEgg) place(cardEgg); card?.remove(); clearTimeout(cardTimer); } catch { /* gone */ }
    cardEgg = e;
    card = document.createElement('div'); card.className = front ? 'egg-card is-front' : 'egg-card'; card.dataset.egg = e.id.slice(7); card.setAttribute('role', 'status');
    const txt = document.createElement('p'); txt.textContent = caption || '';
    card.append(eggSvg(artKeyOf(e) || e.id, 72), txt);
    const vis = typeof e.payload?.visual === 'string' && /^[a-z_]{1,40}$/.test(e.payload.visual) ? e.payload.visual : null;
    if (vis && !still()) {
      card.dataset.vis = vis;                              // the drawing's own light: one slow rise and fall, no flash
      if (Object.prototype.hasOwnProperty.call(ROOM_VISUALS, vis)) room(vis);
      else if (SLOW_ONLY.has(vis)) { /* nothing falls for these */ }
      else { const fx = document.createElement('i'); fx.className = 'egg-vis'; fx.dataset.vis = vis; fx.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 9; i++) fx.append(document.createElement('b')); card.append(fx); }
    }
    const page = inPage(); if (page) { card.classList.add('in-page'); page.append(card); if (e.kind === 'input') card.scrollIntoView?.({ block: 'nearest' }); return; }   // stays until the player leaves the title
    root().append(card);
    cardTimer = setTimeout(() => { try { card?.classList.add('is-leaving'); const c0 = card; setTimeout(() => c0?.remove(), 600); } catch { /* gone */ } place(e); }, 9000);
  }
  for (const e of list) if (state.eggs.includes(e.id)) place(e);          // a restored run finds its desk as it left it
  const session = new Set(); const offs = []; let gone = false; let lastShown = 0; let lastInput = Date.now(); let typed = ''; let tune = false;
  const enabled = () => { try { return app.settings?.get?.('eggs') !== false; } catch { return true; } };
  // switched off, on the way in or in the middle of a run: the desk is cleared at once; switched on again, it comes back
  function apply() {
    const on = enabled(); shelf.hidden = !on; if (on) return;
    unroom(); clearTimeout(cardTimer); card?.remove(); card = null; if (tune) { tune = false; try { app.audio?.stopMelody?.(); } catch { /* gone */ } }
    document.documentElement.classList.remove('egg-cursor-megaphone'); if (!front) clearCellAlert(app);
  }
  // leaving the title takes the card and the shelf along; the shelf is back with the title
  if (front) { const offRoute = app.ui?.router?.onChange?.((name) => { if (gone) return; shelf.classList.toggle('is-away', name !== 'title'); if (name !== 'title' || card?.classList.contains('in-page')) { clearTimeout(cardTimer); card?.remove(); card = null; if (cardEgg) place(cardEgg); cardEgg = null; } }); if (typeof offRoute === 'function') offs.push(offRoute); }
  const offSetting = app.settings?.onChange?.((k) => { if (k === 'eggs' && !gone) apply(); }); if (typeof offSetting === 'function') offs.push(offSetting);
  const today = () => new Date().toISOString().slice(0, 10);
  const career = () => { try { const c = app.profile?.get?.('eggs', {}); return c && typeof c === 'object' ? c : {}; } catch { return {}; } };
  const remember = (e) => {
    session.add(e.id);
    if (e.limit === 'run') { if (!state.eggs.includes(e.id)) state.eggs.push(e.id); if (state.eggs.length > 60) state.eggs.shift(); }
    if (e.limit === 'once' || e.limit === 'day') { try { app.profile?.update?.((d) => { const m = d.eggs && typeof d.eggs === 'object' && !Array.isArray(d.eggs) ? d.eggs : {}; m[e.id] = today(); d.eggs = m; }); } catch { /* optional */ } }
  };
  const spent = (e) => session.has(e.id) || (e.limit === 'run' && state.eggs.includes(e.id)) || (e.limit === 'once' && !!career()[e.id]) || (e.limit === 'day' && career()[e.id] === today());
  // quiet while the room is grieving or busy: no jokes over a death report, a cutscene or a decision
  const quiet = (e) => { if (front) return gone || !enabled() || !!app.session || (e?.kind !== 'input' && !onTitle()) || document.documentElement.dataset.cine === 'on'; try { const v = ctx.sim.view(); return gone || !enabled() || ctx.queue.busy() || !!v.ended || (v.national?.threat?.level ?? 0) >= 4 || (v.pendingDecisions?.length || 0) > 0; } catch { return true; } };
  const textOf = (e, key) => { const t = e.text?.[key]; const l = pickLang(app); return t && typeof t === 'object' ? String(t[l] ?? t.en ?? '') : ''; };

  function show(e) {
    // spontaneous eggs keep their distance from each other; one the player asked for with their own hands answers at once
    if (spent(e) || quiet(e) || (e.kind !== 'input' && Date.now() - lastShown < 20000)) return false;
    const p = e.payload || {}; let any = false;
    const toast = typeof p.toast === 'string' ? textOf(e, p.toast) : ''; const tick = typeof p.ticker === 'string' ? textOf(e, p.ticker) : '';
    const art = !!artKeyOf(e) && (p.prop || p.visual) && !(front && !onTitle());   // asked for by hand on another screen: a plain line in the usual place
    const caption = toast || tick || (() => { const c = EGG_CAPTIONS[e.id.slice(7)]; return c ? c[{ zh: 0, en: 1, ja: 2 }[pickLang(app)]] : ''; })();
    if (art) { try { vignette(e, caption); any = true; } catch { /* optional */ } }
    else if (toast || (front && caption)) { try { (ctx?.hud?.toast || app.ui.toasts.show)({ tone: 'info', message: toast || caption, icon: 'star' }); any = true; } catch { /* optional */ } }
    if (tick && tick !== toast && !art) { try { app.ui?.toasts?.show?.({ tone: 'info', message: tick }); any = true; } catch { /* optional */ } }
    // the phones: a banner of our own, a soft tremble, and the engine's own (rationed) sound
    if (p.sfx === 'alert.cbs') { try { cellAlert(app, p.sfxOpts, { points: points() }); any = true; } catch { /* optional */ } }
    else if (p.visual === 'ui_tremble_soft') trembleSoft(app);
    // the refuse truck, two lanes away
    if (p.music && typeof p.music === 'object' && /^Für Elise/.test(String(p.music.piece || ''))) { try { if (app.audio?.playMelody?.('furElise', { voice: 'chime', distance: 0.8, gain: 0.5 }) > 0) tune = true; } catch { /* silent */ } }
    if (p.cursor === 'megaphone') { document.documentElement.classList.add('egg-cursor-megaphone'); any = true; }
    // only eggs on the campaign's own calendar may touch the engine, and only through it
    if (!front && e.clock === 'game' && Array.isArray(p.effects) && p.effects.length) { try { ctx.sim.applyEffects(p.effects, { source: e.id }); any = true; } catch { /* optional */ } }
    if (any || p.prop || p.visual) { remember(e); lastShown = Date.now(); }
    return any;
  }

  apply();
  const points = () => { try { const w = ctx?.sim?.world; return (w?.countries || []).filter((c) => /^TW-/.test(String(c.id))).map((c) => ({ lat: c.lat, lon: c.lon })); } catch { return []; } };
  /** The day's SimEvents: a card or a ticker line listed in the pack's ALERT_CUES sets the phones off. */
  function onEvents(events) {
    if (gone || front || !enabled() || !cues || !Array.isArray(events)) return;
    for (const ev of events) { const id = alertEventId(ev); if (id && Object.prototype.hasOwnProperty.call(cues, id) && cues[id]?.sfx === 'alert.cbs') { try { cellAlert(app, cues[id].opts, { points: points() }); } catch { /* optional */ } break; } }
  }
  const gameHit = (e) => { const t = e.trigger || {}; try { if (t.festival) return evalCond({ flag: `tw.fest.${t.festival}` }); if (t.when) return evalCond(t.when); } catch { /* unreadable */ } return false; };
  function onDay() { if (gone || !enabled() || front) return; for (const e of list) if (e.clock === 'game' && !spent(e) && gameHit(e) && show(e)) break; }

  // ---- the player's own clock and hands
  function realTick() {
    if (gone || !enabled()) return;
    const d = new Date(); const md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; const idle = (Date.now() - lastInput) / 1000; const ymd = `${d.getFullYear()}-${md}`;   // the player's own calendar day
    for (const e of list) {
      if (e.clock !== 'real' || spent(e)) continue; const t = e.trigger || {};
      const hit = (e.kind === 'time' && d.getHours() === t.hour && d.getMinutes() === t.minute) || (e.kind === 'date' && Array.isArray(t.monthDay) && t.monthDay.includes(md)) || (e.kind === 'idle' && idle >= t.idleSeconds)
        || (e.kind === 'night' && d.getHours() === t.hour && Array.isArray(t.ranges) && t.ranges.some((x) => Array.isArray(x) && ymd >= String(x[0]) && ymd <= String(x[1])));
      if (hit && show(e)) break;
    }
  }
  const timer = setInterval(realTick, 20000);
  if (front) offs.push(((id) => () => clearTimeout(id))(setTimeout(realTick, 2500)));   // the title checks the date as it opens
  const key = (ev) => {
    lastInput = Date.now(); if (roomEl?.dataset.vis === 'edge_dim_slow') unroom(); if (tune) { tune = false; try { app.audio?.stopMelody?.(); } catch { /* gone */ } }
    if (gone || !enabled() || ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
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
  let nameTimer = 0; const nameCheck = () => {
    if (!gone && front && !onTitle()) { nameTimer = setTimeout(nameCheck, 20000); return; }   // asked again once the title is back
    if (gone || !enabled()) return; let name = ''; try { name = String(app.profile?.get?.('commander', '') || '').trim(); } catch { /* none */ }
    if (name) for (const e of list) if (e.kind === 'name' && e.trigger?.nameIs?.includes(name) && show(e)) break;
  }; nameTimer = setTimeout(nameCheck, 45000);
  offs.push(() => clearTimeout(nameTimer));

  offs.push(() => { clearTimeout(cardTimer); clearTimeout(roomTimer); roomEl?.remove(); card?.remove(); shelf.remove(); });
  return { onDay, onEvents, destroy() { gone = true; if (tune) { try { app.audio?.stopMelody?.(); } catch { /* gone */ } } if (!front) clearCellAlert(app); for (const off of offs.splice(0)) { try { off(); } catch { /* ignore */ } } document.documentElement.classList.remove('egg-cursor-megaphone'); } };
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
