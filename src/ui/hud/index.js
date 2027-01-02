// HUD root: builds the in-game interface inside app.ui.hudRoot and keeps it in step with the sim view.
// Components are plain { el, update(view) } objects; everything is written through cached setters so a day tick
// touches only what changed.
import { PacingLayer } from './pacing.js';
import { h, T, t, icon, cls, data, costChips, setKids, addKids } from './util.js';
import { TopBar } from './topbar.js';
import { Situation } from './situation.js';
import { FilmGrain } from './film.js';
import { Context } from './context.js';
import { Objectives } from './objectives.js';
import { Dock, DESKS } from './dock.js';
import { Ticker, AdvisorStrip, Receipt, TargetBanner, HoverLabel } from './feed.js';
import { LogPanel, IntelPanel, SitrepPanel } from './panels.js';
import { GenomicsPanel } from './genomics.js';
import { TechPanel } from './tech.js';
import { TeamsPanel } from './teams.js';
import { presentDecision } from './decision.js';
import { EndingCard, AfterAction } from './ending.js';
import { onLangChange } from '../../i18n/index.js';
import { Modal } from '../kit/overlay.js';
import { uiSound } from '../kit/sound.js';

export { DESKS };
export const PANEL_IDS = Object.freeze(['tech', 'teams', 'intel', 'log', 'layers', ...DESKS.map((d) => d.id)]);

/** The screens on which the HUD folds its side panels into drawers (styles/hud-compact.css uses the same two conditions). */
export const COMPACT_QUERY = '(max-height: 520px) and (orientation: landscape), (max-width: 640px)';

export function createHud(ctx) {
  const { app, game } = ctx;
  const root = app.ui.hudRoot;
  const top = TopBar(ctx); const left = Situation(ctx); const right = Context(ctx); const objectives = Objectives(ctx); const dock = Dock(ctx);
  const ticker = Ticker(ctx); const advisor = AdvisorStrip(ctx); const receipt = Receipt(); const hover = HoverLabel(ctx);
  const target = TargetBanner({ onCancel: () => game.cancelTarget() });
  const stateChip = h('button', { type: 'button', class: 'hud-state', hidden: true, on: { click: () => { uiSound('ui.click'); game.togglePause(); } } });
  const hint = h('div', { class: 'hud-coach', hidden: true, role: 'status' });
  const pacing = PacingLayer();
  const rightCol = h('div', { class: 'hud-right' }, objectives, right);
  // ---- campaign contributions (docs/CAMPAIGN_API.md §3): widgets in fixed slots, panels as modals
  const ext = ctx.ext || {};
  const slots = { 'left-top': h('div', { class: 'hud-slot hud-slot-lt' }), 'left-bottom': h('div', { class: 'hud-slot hud-slot-lb' }), 'center-top': h('div', { class: 'hud-slot hud-slot-ct' }), 'right-top': h('div', { class: 'hud-slot hud-slot-rt' }) };
  const widgets = [];
  const extPanels = new Map((Array.isArray(ext.panels) ? ext.panels : []).filter((p) => p && typeof p.id === 'string' && typeof p.create === 'function').map((p) => [p.id, p]));
  // the ordinary game keeps its original structure; a campaign gets a left column that can hold widgets
  const leftCol = ctx.ext ? h('div', { class: 'hud-leftcol' }, slots['left-top'], left, slots['left-bottom']) : left;
  if (ext.situation === false) left.el.hidden = true;
  if (ext.objectives === false) objectives.el.hidden = true;
  if (ext.context === false) right.el.hidden = true;
  if (ctx.ext) rightCol.prepend(slots['right-top']);
  // ---- compact screens (a phone held sideways, or upright): the side panels are drawers, one at a time, opened from
  // two tabs under the top bar; nothing overlaps the dock (styles/hud-compact.css)
  const compact = typeof matchMedia === 'function' ? matchMedia(COMPACT_QUERY) : { matches: false };
  const drawerTab = (side, ic, labelKey) => h('button', { type: 'button', class: ['hud-drawer-tab', `is-${side}`], 'aria-expanded': 'false', dataset: { hud: `drawer-${side}` }, on: { click: () => { uiSound('ui.click'); setDrawer(el.dataset.drawer === side ? null : side); } } }, icon(ic), h('span', null, T(labelKey)));
  const tabL = drawerTab('left', 'chart', 'hud.sit.kicker'); const tabR = drawerTab('right', 'target', 'hud.obj.title');
  if (ext.situation === false && !ctx.ext) tabL.hidden = true;
  function setDrawer(side) {
    if (destroyed) return;
    data(el, 'drawer', side || null); tabL.setAttribute('aria-expanded', String(side === 'left')); tabR.setAttribute('aria-expanded', String(side === 'right'));
    if (side && compact.matches) { dock.closeSheet(); dock.toggleLayers(false); }
    if (side === 'left' && ext.situation !== false) requestAnimationFrame(() => { if (!destroyed) left.redraw(); });   // the chart was laid out while hidden
  }
  const el = h('div', { class: 'hud', dataset: { hud: 'root', campaign: ctx.ext ? '1' : null } }, top, top.saved, tabL, tabR, leftCol, ctx.ext ? slots['center-top'] : null, rightCol, dock.sheet, dock.layerPop, advisor, receipt, target, stateChip, hint, pacing.el, h('div', { class: 'hud-bottom' }, dock, ticker), hover, FilmGrain());
  // the sheets arrive one after another when the map first comes up (styles/hud-film.css)
  el.classList.add('is-entering'); const enterTimer = setTimeout(() => el.classList.remove('is-entering'), 1800);
  if (ext.saved === false) top.saved.hidden = true;
  setKids(root, el);
  function mountWidgets() {
    for (const w of Array.isArray(ext.widgets) ? ext.widgets : []) {
      if (!w || typeof w.create !== 'function' || !slots[w.slot]) continue;
      try { const part = w.create(ctx.campaignCtx?.()); if (part?.el) { part.el.dataset.widget = String(w.id || ''); slots[w.slot].append(part.el); widgets.push(part); } } catch (e) { console.error('[hud] widget', w.id, e); }
    }
  }

  let view = null; let meta = { threat: 0 }; let modalPanel = null; let modalId = null; let destroyed = false; let unread = 0;
  // an action sheet and a drawer never share a small screen: opening the sheet puts the drawer away
  const sheetWatch = typeof MutationObserver === 'function' ? new MutationObserver(() => { if (!dock.sheet.hidden && compact.matches && el.dataset.drawer) setDrawer(null); }) : null;
  sheetWatch?.observe(dock.sheet, { attributes: true, attributeFilter: ['hidden'] });
  let lastSel = null;
  let hinted = null; let hintTimer = 0;
  let wasCalm = null; let lastEra = '';

  // ---- modal panels (one at a time)
  const MODALS = { tech: TechPanel, teams: TeamsPanel, intel: IntelPanel, log: LogPanel, genomics: GenomicsPanel };
  function closeModalPanel() { const m = modalPanel; modalPanel = null; modalId = null; m?.modal.close(); }
  function openPanel(id, arg) {
    if (destroyed || !id) return false;
    if (id.startsWith('dock:')) id = id.slice(5);
    if (extPanels.has(id)) {
      if (modalId === id) return true;
      const def = extPanels.get(id);
      closeModalPanel(); dock.closeSheet(); dock.toggleLayers(false);
      let part = null;
      try { part = def.create(ctx.campaignCtx?.(), arg); } catch (e) { console.error('[hud] panel', id, e); }
      if (!part?.el) return false;
      const modal = Modal({ title: T(def.labelKey), kicker: def.kickerKey ? T(def.kickerKey) : undefined, size: ['sm', 'md', 'lg', 'xl'].includes(def.size) ? def.size : 'lg', class: `modal-hud modal-campaign modal-c-${id}`, body: part.el });
      const p = { modal, update: () => { try { part.update?.(view); } catch (e) { console.error('[hud] panel', id, e); } } };
      modalPanel = p; modalId = id; p.update();
      game.onPanel?.(id, true);
      modal.closed.then(() => { try { part.destroy?.(); } catch (e) { console.error(e); } if (modalPanel === p) { modalPanel = null; modalId = null; } game.onPanel?.(id, false); });
      return true;
    }
    if (MODALS[id]) {
      if (modalId === id) return true;
      closeModalPanel(); dock.closeSheet(); dock.toggleLayers(false);
      const p = MODALS[id](ctx, arg); modalPanel = p; modalId = id;
      if (id === 'log') { unread = 0; dock.setLogBadge(0); }
      game.onPanel?.(id, true);
      p.modal.closed.then(() => { if (modalPanel === p) { modalPanel = null; modalId = null; } game.onPanel?.(id, false); });
      return true;
    }
    if (id === 'layers') { dock.toggleLayers(true); return true; }
    if (id === 'situation' || id === 'context' || id === 'objectives') { highlight(id, { seconds: 2.4 }); return true; }
    if (id === 'seven' || id === 'variants' || id === 'countries') { left.showTab(id); highlight('situation', { seconds: 2 }); return true; }
    return dock.openSheet(id);
  }
  function closePanel(id) {
    if (!id) { closeModalPanel(); dock.closeSheet(); dock.toggleLayers(false); return true; }
    if (id.startsWith('dock:')) id = id.slice(5);
    if (modalId === id) { closeModalPanel(); return true; }
    if (id === 'layers') { dock.toggleLayers(false); return true; }
    if (dock.isOpen() === id) { dock.closeSheet(); return true; }
    return false;
  }
  const openPanelId = () => modalId || dock.isOpen() || (dock.layersOpen() ? 'layers' : null);

  // ---- onboarding highlight: accepts a data-hud name or a CSS selector
  function find(selector) {
    if (!selector) return null;
    if (selector instanceof Element) return selector;
    try { return document.querySelector(/^[\w:-]+$/.test(selector) ? `[data-hud="${selector}"]` : selector); } catch { return null; }
  }
  function clearHighlight() { clearTimeout(hintTimer); hintTimer = 0; if (hinted) { hinted.classList.remove('is-hinted'); hinted = null; } hint.hidden = true; }
  /** highlight(selector, { text?: T()|string, seconds? }) → clear(); highlight(null) clears. */
  function highlight(selector, { text: label, seconds = 0 } = {}) {
    clearHighlight();
    const node = find(selector); if (!node) return () => {};
    hinted = node; node.classList.add('is-hinted');
    if (label) { setKids(hint, icon('info'), h('span', null, label)); hint.hidden = false; }
    if (seconds > 0) hintTimer = setTimeout(clearHighlight, seconds * 1000);
    return clearHighlight;
  }

  // ---- clock / state chip
  let lastSnap = null;
  function setClock(snap) {
    lastSnap = snap;
    top.setClock(snap);
    const paused = snap.mode ? snap.mode === 'paused' : snap.paused && snap.user;
    if (paused && stateChip.hidden) setKids(stateChip, icon('play'), h('b', null, T('hud.state.paused')), h('span', null, T('hud.state.goOn')), h('kbd', { class: 'key hud-key' }, T('ui.key.space')));
    stateChip.hidden = !paused;
    data(el, 'clock', snap.paused ? 'paused' : 'run');
  }

  function update(v, m) {
    if (destroyed) return;
    view = v; meta = m || meta;
    top.update(v, meta); if (ext.situation !== false) left.update(v); if (ext.objectives !== false) objectives.update(v); if (ext.context !== false) right.update(v); dock.update(v);
    for (const w of widgets) { try { w.update?.(v); } catch (e) { console.error('[hud] widget', e); } }
    if (modalPanel?.update) modalPanel.update();
    data(el, 'threat', String(meta.threat)); data(el, 'phase', v.phase);
    // progressive disclosure: with nothing detected or pending and a low threat the side sheets recede
    const calm = !v.blocked && !(v.pendingDecisions?.length) && (meta.threat | 0) <= 2 && !v.ended;
    if (calm !== wasCalm) { wasCalm = calm; el.classList.toggle('is-calm', calm); }
    // era-gated terms and look (SIM_API §16.3): hide what the year does not have, dress the instruments for it
    const yr = Number.isFinite(v.era?.year) ? v.era.year : 0; const tm = v.terms || {};
    const eraSig = `${yr}|${tm.pheic?.key === null ? 1 : 0}${tm.sevenOneSeven?.key === null ? 1 : 0}${tm.genomics?.key === null ? 1 : 0}`;
    if (eraSig !== lastEra) {
      lastEra = eraSig;
      el.classList.toggle('no-pheic', tm.pheic?.key === null); el.classList.toggle('no-717', tm.sevenOneSeven?.key === null); el.classList.toggle('no-genomics', tm.genomics?.key === null);
      const look = !yr ? '' : yr < 1930 ? 'gaslight' : yr < 1990 ? 'typed' : '';
      if (look) document.documentElement.dataset.era = look; else delete document.documentElement.dataset.era;
    }
  }

  /** New log entry → ticker, advisor card, unread badge. */
  function feed(entry) {
    if (destroyed || !entry) return;
    if (entry.t === 'advisor') advisor.push(entry); else ticker.push(entry);
    if (modalId === 'log') modalPanel.update();
    else if (entry.s === 'warn' || entry.s === 'bad' || entry.s === 'critical') { unread = Math.min(99, unread + 1); dock.setLogBadge(unread); }
  }

  const offLang = onLangChange(() => { if (view && !destroyed) { if (lastSnap) top.setClock(lastSnap); update(view, meta); dock.refreshScope(); dock.drawLayers(); } });
  const offResize = app.bus.on('ui:resize', () => { if (ext.situation !== false) left.redraw(); });

  return {
    el, update, feed, setClock, setDayProgress: top.setDayProgress, openPanel, closePanel, openPanelId, highlight, clearHighlight,
    receipt: (r) => receipt.show(r), mountWidgets,
    /** Small status chip for controller states that are not a pause ('ff' = fast-forward). */
    setState(kind) { data(el, 'state', kind || null); },
    actionReceipt({ ok, descriptor, cost, reason, detail }) {
      receipt.show({ ok, title: T(descriptor?.nameKey || 'hud.act.order'), detail: ok ? detail || T('hud.act.done') : T(reason || 'hud.reason.unavailable'), chips: ok ? costChips(cost, { showFree: false }) : [] });
    },
    target, hover, advisor, ticker, dock, left, right,
    setSelection() {
      if (view) { right.update(view); left.update(view); dock.refreshScope(); }
      // on a small screen picking a place brings its panel in; putting the selection down puts it away again
      const sel = game.selected?.() ?? null; if (sel !== lastSel) { lastSel = sel; data(el, 'sel', sel ? '1' : null); if (compact.matches) { if (sel) setDrawer('right'); else if (el.dataset.drawer === 'right') setDrawer(null); } }
    },
    setDrawer, drawer: () => el.dataset.drawer || null, isCompact: () => !!compact.matches,
    setTargetMode(on, label) { cls(el, 'is-targeting', on); if (on) { closePanel(); target.show(label); } else target.hide(); },
    setCine(on) { cls(el, 'is-cine', on); cls(document.documentElement, 'hud-cine', on); if (on) hover.set(null); },
    setQuiet(on) { cls(el, 'is-quiet', on); cls(document.documentElement, 'hud-quiet', on); },
    decision: (d, opts) => presentDecision(ctx, d, opts),
    sitrep: (dataObj, summary) => SitrepPanel(ctx, dataObj, summary).modal.closed,
    endingCard: (summary) => EndingCard(ctx, summary),
    afterAction: (summary) => AfterAction(ctx, summary),
    /** Mark the run as outside the record (Meme Mode): a standing 非正史 plate, with the mode's own description under it. */
    setNonCanon(label, desc) {
      if (destroyed || el.querySelector('.hud-noncanon')) return;
      el.dataset.noncanon = '1';
      const plate = h('div', { class: 'hud-noncanon is-fresh', dataset: { hud: 'noncanon' }, role: 'note', tabindex: '0' }, h('b', null, label), desc ? h('span', { class: 'hud-noncanon-desc' }, desc) : null);
      el.append(plate); setTimeout(() => plate.classList.remove('is-fresh'), 20000);   // the description shows for the first seconds, then on hover or focus
    },
    /** The pacing director's cards and plates (docs/PACING.md). */
    pacing,
    /** A brief loss of signal across the instruments (Phantom skin; no effect elsewhere or in reduced motion). */
    flicker() { if (destroyed || el.classList.contains('is-signal-lost')) return; el.classList.add('is-signal-lost'); setTimeout(() => el.classList.remove('is-signal-lost'), 700); },
    destroy() {
      clearTimeout(enterTimer);
      delete document.documentElement.dataset.era;
      document.documentElement.classList.remove('hud-cine', 'hud-quiet');
      if (destroyed) return; destroyed = true;
      clearHighlight(); offLang(); offResize(); closeModalPanel(); sheetWatch?.disconnect();
      for (const w of widgets) { try { w.destroy?.(); } catch (e) { console.error(e); } }
      for (const c of [top, left, right, objectives, dock, ticker, advisor, receipt, hover]) c.destroy?.();
      setKids(root);
    },
  };
}
export { t };
