// In-game overlays owned by the shell: pause menu, shortcut help, missing-module notice and the error boundary.
import { h, T, arrowNav, trapFocus } from '../kit/dom.js';
import { Button } from '../kit/controls.js';
import { Modal, confirmDialog } from '../kit/overlay.js';
import { icon } from '../kit/icons.js';
import { SavesPanel } from './saves.js';
import { SettingsPanel } from './settings.js';

/** Opens a shared panel in a modal; also used by HUD buttons. */
export function openPanel(app, name, params = {}) {
  const make = { save: () => SavesPanel(app, { mode: 'save', ...params }), load: () => SavesPanel(app, { mode: 'load', ...params }), settings: () => SettingsPanel(app) }[name];
  const panel = make();
  const m = Modal({ title: T(name === 'save' ? 'ui.pause.save' : `ui.menu.${name}`), body: panel, size: 'lg', onClose: () => panel.destroy() });
  return m;
}
/** showPauseMenu(app) → modal; resolves `closed` when play should resume. */
export function PauseMenu(app) {
  let modal; let leaving = false;
  const item = (key, ic, run, variant = 'secondary') => Button({ label: T(`ui.pause.${key}`), icon: ic, variant, block: true, size: 'lg', onClick: run });
  const canSave = typeof app.session?.getSaveData === 'function';
  const save = item('save', 'save', () => { const m = openPanel(app, 'save', { onDone: () => m.close() }); }); save.setDisabled(!canSave);
  const help = item('help', 'keyboard', () => HelpOverlay(app)); help.el.classList.add('only-keys'); // a touch-only device has no keyboard (styles/hud-compact.css)
  const fs = app.fullscreen; const full = Button({ label: '', icon: 'monitor', block: true, size: 'lg', onClick: () => fs.toggle() });
  const paintFull = () => { full.setLabel(T(fs?.active() ? 'ui.fs.exit' : 'ui.fs.enter')); full.el.hidden = !fs?.offered(); }; paintFull(); const offFull = fs?.onChange(paintFull);
  const body = h('div', { class: 'pause-menu' }, item('resume', 'play', () => modal.close(), 'primary'), save,
    item('load', 'folder', () => { const m = openPanel(app, 'load', { onDone: () => { leaving = true; m.close(); modal.close(); } }); }),
    item('settings', 'settings', () => openPanel(app, 'settings')), full, help,
    item('quit', 'exit', async () => { if (await confirmDialog({ title: T('ui.pause.quitTitle'), message: T('ui.pause.quitMsg'), confirmLabel: T('ui.pause.quit'), danger: true })) { leaving = true; modal.close(); app.quitToTitle(); } }, 'ghost'));
  app.session?.pause?.();
  modal = Modal({ title: T('ui.pause.title'), body, size: 'sm', class: 'modal-pause', initialFocus: body.querySelector('.btn-primary'), onClose: () => { off(); offFull?.(); if (!leaving) app.session?.resume?.(); } });
  const off = arrowNav(body, '.btn');
  return modal;
}

const KEY_LABEL = { Space: 'ui.key.space', Escape: 'ui.key.esc' };
export function HelpOverlay(app) {
  const groups = new Map(); const seen = new Set();
  for (const e of [...app.shortcuts.list()].reverse()) { const id = e.combos[0]; if (seen.has(id)) continue; seen.add(id); groups.set(e.group, [e, ...(groups.get(e.group) ?? [])]); }
  const combo = (c) => h('span', { class: 'keys' }, c.split('+').filter(Boolean).map((k) => h('kbd', { class: 'key' }, KEY_LABEL[k] ? T(KEY_LABEL[k]) : k)), c === '+' && h('kbd', { class: 'key' }, '+'));
  return Modal({ title: T('ui.help.title'), size: 'md', body: h('div', { class: 'help' }, [...groups].map(([g, list]) => h('section', null, h('h3', { class: 'section-title' }, T(g.includes('.') ? g : `ui.help.group.${g}`)), h('dl', { class: 'help-list' }, list.map((e) => h('div', null, h('dt', null, T(e.descKey)), h('dd', null, e.combos.map(combo)))))))) });
}

/** Shown when src/game is not deployed yet. */
export function MissingModuleScreen(app) {
  const back = Button({ label: T('ui.missing.back'), variant: 'primary', icon: 'arrowLeft', onClick: () => app.quitToTitle(), attrs: { 'data-autofocus': '' } });
  return { el: h('main', { class: 'center-screen' }, h('div', { class: 'panel center-card' }, icon('box', { class: 'center-icon' }), h('h1', { tabIndex: -1 }, T('ui.missing.title')), h('p', null, T('ui.missing.body')), back)), onBack: () => { app.quitToTitle(); return false; }, destroy() {} };
}

let fatalOpen = false;
/** Friendly error overlay. `app` may be half-built, so this depends on nothing but the DOM and i18n. */
export function showFatal(err, { app, recoverable = false } = {}) {
  console.error('[mystic]', err);
  if (fatalOpen) return; fatalOpen = true;
  document.getElementById('preboot')?.remove();
  const detail = `${err?.name ?? 'Error'}: ${err?.message ?? err}\n${String(err?.stack ?? '').split('\n').slice(0, 6).join('\n')}`.slice(0, 1500);
  let release; const close = () => { release?.(); el.remove(); fatalOpen = false; };
  const el = h('div', { class: 'fatal', role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': 'fatal-title' }, h('div', { class: 'panel center-card' }, icon('critical', { class: 'center-icon is-red' }), h('h1', { id: 'fatal-title' }, T('ui.fatal.title')), h('p', null, T(recoverable ? 'ui.fatal.bodySoft' : 'ui.fatal.body')),
    h('details', null, h('summary', null, T('ui.fatal.details')), h('pre', { class: 'mono' }, detail)),
    h('div', { class: 'center-actions' }, recoverable && Button({ label: T('ui.fatal.continue'), onClick: close }), recoverable && app?.session && Button({ label: T('ui.pause.quit'), onClick: () => { close(); app.quitToTitle(); } }), Button({ label: T('ui.fatal.reload'), variant: 'primary', icon: 'refresh', onClick: () => location.reload() }))));
  document.body.append(el); release = trapFocus(el);
}
