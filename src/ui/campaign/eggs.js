// Easter-egg runner for the Taiwan campaign (contract: top of src/data/taiwan/events-light/eggs.js).
// Everything here is optional and never blocks: a toast or a ticker line, a cursor, at most an engine effect for eggs
// on the campaign's own calendar. Player text is compared, never shown back and never spoken. Melodies would have to
// be synthesised by the audio engine from notes; it offers no such cue yet, so the truck eggs stay silent.
// Honours the settings toggle `eggs` (彩蛋與梗) when the shell has one, and reduced motion (text only either way).
const pickLang = (app) => { const l = app.settings?.get?.('lang') || document.documentElement.lang || 'en'; return l.startsWith('zh') ? 'zh' : l.startsWith('ja') ? 'ja' : 'en'; };
const ID = /^tw\.egg\.[a-z0-9_]{1,40}$/;

/**
 * createEggRunner(app, ctx, { state, evalCond, eggs }) → { onDay(view), destroy() }
 * state.eggs: ids already shown in this run (kept in the campaign save); career-wide ones live in the profile.
 */
export function createEggRunner(app, ctx, { state, evalCond, eggs }) {
  const list = (Array.isArray(eggs) ? eggs : []).filter((e) => e && ID.test(e.id) && e.where?.some((w) => w === 'campaign' || w === 'any'));
  if (!Array.isArray(state.eggs)) state.eggs = [];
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
  const quiet = () => { try { const v = ctx.sim.view(); return gone || !enabled() || ctx.queue.busy() || !!v.ended || (v.national?.threat?.level ?? 0) >= 4 || (v.pendingDecisions?.length || 0) > 0; } catch { return true; } };
  const textOf = (e, key) => { const t = e.text?.[key]; const l = pickLang(app); return t && typeof t === 'object' ? String(t[l] ?? t.en ?? '') : ''; };

  function show(e) {
    if (spent(e) || quiet() || Date.now() - lastShown < 20000) return false;
    const p = e.payload || {}; let any = false;
    const toast = typeof p.toast === 'string' ? textOf(e, p.toast) : ''; const tick = typeof p.ticker === 'string' ? textOf(e, p.ticker) : '';
    if (toast) { try { ctx.hud.toast({ tone: 'info', message: toast, icon: 'star' }); any = true; } catch { /* optional */ } }
    if (tick && tick !== toast) { try { app.ui?.toasts?.show?.({ tone: 'info', message: tick }); any = true; } catch { /* optional */ } }
    if (p.cursor === 'megaphone') { document.documentElement.classList.add('egg-cursor-megaphone'); any = true; }
    // only eggs on the campaign's own calendar may touch the engine, and only through it
    if (e.clock === 'game' && Array.isArray(p.effects) && p.effects.length) { try { ctx.sim.applyEffects(p.effects, { source: e.id }); any = true; } catch { /* optional */ } }
    if (any || p.prop || p.visual) { remember(e); lastShown = Date.now(); }
    return any;
  }

  const gameHit = (e) => { const t = e.trigger || {}; try { if (t.festival) return evalCond({ flag: `tw.fest.${t.festival}` }); if (t.when) return evalCond(t.when); } catch { /* unreadable */ } return false; };
  function onDay() { if (gone || !enabled()) return; for (const e of list) if (e.clock === 'game' && !spent(e) && gameHit(e) && show(e)) break; }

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
  const key = (ev) => {
    lastInput = Date.now(); if (gone || !enabled() || ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
    if (ev.target?.closest?.('input, textarea, [contenteditable]')) return;
    typed = (typed + ev.key.toLowerCase()).slice(-12);
    for (const e of list) if (e.kind === 'input' && Array.isArray(e.trigger?.typed) && e.trigger.typed.some((w) => typed.endsWith(String(w).toLowerCase())) && show(e)) { typed = ''; break; }
  };
  const move = () => { lastInput = Date.now(); };
  document.addEventListener('keydown', key); document.addEventListener('pointerdown', move);
  offs.push(() => document.removeEventListener('keydown', key), () => document.removeEventListener('pointerdown', move), () => clearInterval(timer));
  // the commander's name is compared, nothing more: it is never echoed or voiced
  const nameTimer = setTimeout(() => {
    if (gone || !enabled()) return; let name = ''; try { name = String(app.profile?.get?.('commander', '') || '').trim(); } catch { /* none */ }
    if (name) for (const e of list) if (e.kind === 'name' && e.trigger?.nameIs?.includes(name) && show(e)) break;
  }, 45000);
  offs.push(() => clearTimeout(nameTimer));

  return { onDay, destroy() { gone = true; for (const off of offs.splice(0)) { try { off(); } catch { /* ignore */ } } document.documentElement.classList.remove('egg-cursor-megaphone'); } };
}
