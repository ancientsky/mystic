// Bottom console: command dock (categories built from the sim's action categories), the action sheet that opens
// above it, utility buttons, and the map-layer switcher with its legend.
import { h, T, t, icon, txt, cls, data, key, sig, regionName, countryName } from './util.js';
import { ActionList, CAT_ICON, scopeLabel } from './actions.js';
import { createScope, trapFocus } from '../kit/dom.js';
import { uiSound } from '../kit/sound.js';
import { tooltip } from '../kit/overlay.js';

/** Presentation grouping of sim action categories into seven desks. Unknown categories land on the last desk. */
export const DESKS = Object.freeze([
  { id: 'surveillance', cats: ['surveillance'] }, { id: 'field', cats: ['field'] }, { id: 'npi', cats: ['npi'] }, { id: 'health', cats: ['health'] },
  { id: 'research', cats: ['research', 'vaccine'] }, { id: 'comms', cats: ['comms'] }, { id: 'governance', cats: ['governance'], rest: true },
]);
const KNOWN = new Set(DESKS.flatMap((d) => d.cats));
const deskFilter = (desk) => (d) => desk.cats.includes(d.cat) || (desk.rest && !KNOWN.has(d.cat));

export function Dock(ctx) {
  const { game, world, sim } = ctx; const scope = createScope();
  let open = null; let view = null; let release = null; let layersOpen = false;

  // ---- desks
  const deskBtns = DESKS.map((desk, i) => {
    const badge = h('span', { class: 'dock-badge num', hidden: true });
    const el = h('button', { type: 'button', class: 'dock-btn', dataset: { hud: `dock-${desk.id}`, desk: desk.id }, 'aria-expanded': 'false', 'aria-haspopup': 'dialog',
      on: { click: () => { uiSound('ui.click'); toggle(desk.id); } } },
    h('span', { class: 'dock-ico' }, icon(CAT_ICON[desk.cats[0]] || 'target'), badge), h('span', { class: 'dock-label' }, T(`hud.dock.${desk.id}`)), key(String(i + 1)));
    return { desk, el, badge };
  });

  // ---- utilities
  const util = (id, ic, k) => {
    const badge = h('span', { class: 'dock-badge num', hidden: true });
    const el = h('button', { type: 'button', class: 'dock-util', dataset: { hud: `btn-${id}` }, 'aria-label': T(`hud.panel.${id}`), on: { click: () => { uiSound('ui.click'); if (id === 'layers') toggleLayers(); else game.hud.openPanel(id); } } }, h('span', { class: 'dock-ico' }, icon(ic), badge), h('span', { class: 'dock-util-label' }, T(`hud.panel.${id}`)), key(k));
    return { el, badge };
  };
  const utils = { tech: util('tech', 'flask', 'T'), teams: util('teams', 'users', 'F'), intel: util('intel', 'eye', 'I'), log: util('log', 'newspaper', 'G'), layers: util('layers', 'layers', 'L') };

  // ---- layer legend + popover
  const legendName = h('span', { class: 'legend-name' }); const legendBar = h('span', { class: 'legend-bar' });
  const legend = h('button', { type: 'button', class: 'dock-legend', dataset: { hud: 'legend' }, 'aria-label': T('hud.panel.layers'), on: { click: () => { uiSound('ui.click'); toggleLayers(); } } },
    icon('layers'), h('span', { class: 'legend-text' }, h('span', { class: 'legend-k' }, T('hud.layer.label')), legendName), h('span', { class: 'legend-scale' }, h('i', null, T('hud.layer.low')), legendBar, h('i', null, T('hud.layer.high'))));
  const layerPop = h('div', { class: 'layer-pop panel', hidden: true, role: 'menu', 'aria-label': T('hud.panel.layers') });
  const gradient = (id) => {
    const stops = game.layerLegend(id);
    if (!Array.isArray(stops) || stops.length < 2) return '';
    return `linear-gradient(90deg, ${stops.map((s) => `${String(s.color).replace(/[^#(),.%\w\s-]/g, '')} ${Math.round(Math.min(1, Math.max(0, s.at)) * 100)}%`).join(', ')})`;
  };
  function drawLayers() {
    const cur = game.layer();
    txt(legendName, t(`hud.layer.${cur}`)); data(legendBar, 'layer', cur);
    const g = gradient(cur); if (g) legendBar.style.backgroundImage = g;
    if (!layersOpen) return;
    layerPop.replaceChildren(h('div', { class: 'kicker' }, T('hud.panel.layers')), ...game.layers().map((id, i) => {
      const sw = h('span', { class: 'legend-bar', dataset: { layer: id } }); const gg = gradient(id); if (gg) sw.style.backgroundImage = gg;
      return h('button', { type: 'button', role: 'menuitemradio', class: 'layer-item', 'aria-checked': String(id === cur), dataset: { layer: id }, on: { click: () => { uiSound('ui.click'); game.setLayer(id); } } },
        h('span', { class: 'layer-name' }, T(`hud.layer.${id}`)), h('span', { class: 'layer-desc' }, T(`hud.layer.${id}.desc`)), sw, key(String(i + 1)));
    }), h('p', { class: 'layer-note' }, T('hud.layer.note')));
  }
  function toggleLayers(force) {
    layersOpen = force ?? !layersOpen; layerPop.hidden = !layersOpen; utils.layers.el.setAttribute('aria-pressed', String(layersOpen));
    if (layersOpen) { closeSheet(); drawLayers(); layerPop.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true }); }
  }

  // ---- sheet
  const sheetTitle = h('h3', { class: 'sheet-title' }); const sheetIcon = h('span', { class: 'sheet-icon' }); const sheetScope = h('div', { class: 'sheet-scope' }); const sheetExtra = h('div', { class: 'sheet-extra' });
  const list = scope.use(ActionList(ctx, { scope: () => game.scope(), filter: (d) => (open ? deskFilter(DESKS.find((x) => x.id === open))(d) : false) }));
  const sheet = h('section', { class: 'hud-sheet panel', hidden: true, role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'hud-sheet-title', dataset: { hud: 'sheet' } },
    h('header', { class: 'sheet-head' }, sheetIcon, h('div', { class: 'sheet-heading' }, h('div', { class: 'kicker' }, T('hud.dock.kicker')), sheetTitle), sheetScope,
      h('button', { type: 'button', class: 'icon-btn icon-btn-sm btn-ghost', 'aria-label': T('ui.close'), on: { click: () => { uiSound('ui.close'); closeSheet(); } } }, icon('close'))),
    sheetExtra, h('div', { class: 'sheet-body' }, list));
  sheetTitle.id = 'hud-sheet-title';
  let scopeSig = '';
  function drawScope() {
    const sc = game.scope(); const sel = game.selected();
    const s = sig(sc.kind, sc.id, sel);
    if (s === scopeSig) return; scopeSig = s;
    const btn = (label, target, on) => h('button', { type: 'button', class: ['scope-btn', on && 'is-on'], 'aria-pressed': String(on), on: { click: () => { uiSound('ui.click'); game.setScope(target); } } }, label);
    const regions = Object.keys(world.regions || {});
    const regionSel = h('select', { class: ['scope-select', sc.kind === 'region' && 'is-on'], 'aria-label': T('hud.scope.region'), on: { change: (ev) => { if (ev.target.value) game.setScope({ kind: 'region', id: ev.target.value }); } } },
      h('option', { value: '' }, t('hud.scope.region')), regions.map((r) => h('option', { value: r }, regionName(world, r))));
    regionSel.value = sc.kind === 'region' ? sc.id : '';
    sheetScope.replaceChildren(h('span', { class: 'sheet-scope-k' }, T('hud.scope.label')), btn(T('hud.scope.global'), { kind: 'global' }, sc.kind === 'global'), regions.length ? regionSel : null,
      sel ? btn(T(() => countryName(world, sel)), { kind: 'country', id: sel }, sc.kind === 'country') : h('span', { class: 'scope-hint' }, T('hud.scope.hint')));
  }
  function drawSheet() {
    if (!open) return;
    const desk = DESKS.find((x) => x.id === open);
    sheetIcon.replaceChildren(icon(CAT_ICON[desk.cats[0]] || 'target')); sheetTitle.replaceChildren(document.createTextNode(t(`hud.dock.${desk.id}`)));
    sheetExtra.replaceChildren(...(desk.id === 'research' ? [h('button', { type: 'button', class: 'sheet-link', on: { click: () => { uiSound('ui.click'); game.hud.openPanel('tech'); } } }, icon('flask'), h('span', null, T('hud.tech.openHint')), key('T'))]
      : desk.id === 'field' ? [h('button', { type: 'button', class: 'sheet-link', on: { click: () => { uiSound('ui.click'); game.hud.openPanel('teams'); } } }, icon('users'), h('span', null, T('hud.teams.openHint')), key('F'))] : []));
    drawScope(); list.update();
  }
  function openSheet(id) {
    if (!DESKS.some((x) => x.id === id)) return false;
    toggleLayers(false);
    const was = open; open = id; scopeSig = ''; list.reset(); sheet.hidden = false;
    for (const b of deskBtns) { const on = b.desk.id === id; b.el.setAttribute('aria-expanded', String(on)); cls(b.el, 'is-open', on); }
    drawSheet();
    if (!was) { release?.(); release = null; }
    sheet.querySelector('.act-opt:not(.is-off), .act-go')?.focus({ preventScroll: true });
    game.onPanel?.(`dock:${id}`, true);
    return true;
  }
  function closeSheet() {
    if (!open) return;
    const id = open; open = null; sheet.hidden = true;
    for (const b of deskBtns) { b.el.setAttribute('aria-expanded', 'false'); cls(b.el, 'is-open', false); if (b.desk.id === id && sheet.contains(document.activeElement)) b.el.focus({ preventScroll: true }); }
    game.onPanel?.(`dock:${id}`, false);
  }
  function toggle(id) { if (open === id) closeSheet(); else openSheet(id); }

  const el = h('footer', { class: 'hud-dock', dataset: { hud: 'dock' } }, legend,
    h('nav', { class: 'dock-desks', 'aria-label': T('hud.dock.kicker') }, deskBtns.map((b) => b.el)),
    h('div', { class: 'dock-utils' }, Object.values(utils).map((u) => u.el)));
  scope.add(tooltip(legend, T('hud.layer.tip'), { placement: 'top' }));

  const setBadge = (b, n, tone) => { const s = n > 0 ? String(n) : ''; if (b.badge.__s !== s) { b.badge.__s = s; b.badge.hidden = !s; b.badge.textContent = s; } data(b.badge, 'tone', tone || null); };
  function update(v) {
    view = v;
    const byDesk = { surveillance: v.signals.filter((s) => s.status === 'new').length, field: v.global.detected ? v.resources.teamsIdle : 0, research: v.global.detected ? Math.max(0, v.resources.researchSlots - v.resources.researchActive) : 0 };
    for (const b of deskBtns) setBadge(b, byDesk[b.desk.id] || 0, b.desk.id === 'surveillance' ? 'amber' : 'cyan');
    setBadge(utils.teams, v.global.detected ? v.resources.teamsIdle : 0, 'cyan');
    setBadge(utils.intel, byDesk.surveillance, 'amber');
    let stalled = 0; for (const k of Object.keys(v.tech)) if (v.tech[k].status === 'stalled') stalled++;
    setBadge(utils.tech, stalled || byDesk.research, stalled ? 'amber' : 'cyan');
    if (open) drawSheet();
    drawLayers();
  }

  return {
    el, sheet, layerPop, update, openSheet, closeSheet, toggle, toggleLayers, drawLayers,
    isOpen: () => open, layersOpen: () => layersOpen,
    setLogBadge(n) { setBadge(utils.log, n, 'amber'); },
    refreshScope() { scopeSig = ''; if (open) drawSheet(); },
    destroy() { release?.(); scope.destroy(); },
  };
}
export { scopeLabel, trapFocus };
