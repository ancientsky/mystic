// Save / load panel, used as a full screen from the title and inside a modal while playing.
import { h, T, createScope, clear, text } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { Button, IconButton } from '../kit/controls.js';
import { confirmDialog } from '../kit/overlay.js';
import { fmtCompact, fmtNum, getLangInfo, hasKey, t } from '../../i18n/index.js';
import { Page } from './chrome.js';
import { commanderLabel, nameById, saveTitle } from './catalog.js';
import { artCanvas, artKindFor } from './pathogen-art.js';

export function saveErrorKey(err) { const k = `ui.saveErr.${err?.code}`; return hasKey(k) ? k : 'ui.saveErr.unknown'; }
export function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export const when = (ms) => new Intl.DateTimeFormat(getLangInfo().bcp47, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(ms);

/** SavesPanel(app, { mode: 'load'|'save', onDone? }) */
export function SavesPanel(app, { mode = 'load', onDone } = {}) {
  const scope = createScope();
  const list = h('ul', { class: 'save-list' });
  const fail = (err) => { app.audio.sfx('ui.error'); app.ui.toasts.show({ tone: 'critical', title: T(saveErrorKey(err)) }); };
  const slotName = (id) => (id === app.storage.AUTOSAVE_SLOT ? T('ui.save.auto') : T('ui.save.slot', { n: id.replace('slot', '') }));

  async function saveTo(slotId, exists) {
    if (exists && !(await confirmDialog({ title: T('ui.save.overwriteTitle'), message: T('ui.save.overwriteMsg'), confirmLabel: T('ui.save.overwrite') }))) return;
    try { await app.saveGame(slotId); app.ui.toasts.show({ tone: 'success', title: T('ui.save.saved') }); onDone?.(slotId); } catch (e) { fail(e); }
  }
  async function loadFrom(slotId) {
    if (app.session && !(await confirmDialog({ title: T('ui.save.loadTitle'), message: T('ui.save.loadMsg'), confirmLabel: T('ui.load') }))) return;
    onDone?.(slotId); app.startGame(slotId);
  }
  async function remove(slotId) {
    if (!(await confirmDialog({ title: T('ui.save.deleteTitle'), message: T('ui.save.deleteMsg'), confirmLabel: T('ui.delete'), danger: true }))) return;
    app.storage.deleteSave(slotId); list.querySelector('button')?.focus();
  }
  const row = (id, s) => {
    const m = s?.meta ?? {}; const sc = m.scenarioId ?? m.scenario;
    const info = !s ? h('div', { class: 'save-empty' }, T('ui.save.empty'))
      : s.corrupt ? h('div', { class: 'save-corrupt' }, icon('warning'), h('span', null, T('ui.save.corrupt')))
        : h('div', { class: 'save-info' }, h('div', { class: 'save-title' }, saveTitle(app.catalogs, m)),
          h('div', { class: 'save-meta' }, [T('ui.dayN', { n: m.day ?? 0 }), m.doctrine && nameById(app.catalogs, 'doc', m.doctrine), m.difficulty && nameById(app.catalogs, 'diff', m.difficulty), commanderLabel(m.commander)].filter(Boolean).map((x) => h('span', null, x))),
          h('div', { class: 'save-meta save-date' }, h('span', null, T(() => when(s.savedAt)))));
    let thumb = h('div', { class: 'save-thumb' });
    if (s && !s.corrupt) thumb = m.thumbnail ? h('img', { class: 'save-thumb', src: m.thumbnail, alt: '' }) : artCanvas(artKindFor(sc), 'save-thumb');
    const ok = s && !s.corrupt;
    return h('li', { class: ['save-row', !s && 'is-empty'], dataset: { slot: id } }, thumb,
      h('div', { class: 'save-main' }, h('div', { class: 'save-slot' }, slotName(id)), info),
      ok && Number.isFinite(m.deathsAverted) ? h('div', { class: 'save-averted' }, h('b', { class: 'num' }, T(() => fmtCompact(m.deathsAverted))), h('span', null, T('ui.save.averted'))) : h('div'),
      h('div', { class: 'save-actions' },
        mode === 'save' && id !== app.storage.AUTOSAVE_SLOT && Button({ label: T('ui.save.here'), size: 'sm', variant: s ? 'secondary' : 'primary', onClick: () => saveTo(id, !!s) }),
        mode === 'load' && ok && Button({ label: T('ui.load'), size: 'sm', variant: 'primary', icon: 'play', onClick: () => loadFrom(id) }),
        ok && IconButton({ icon: 'download', label: T('ui.save.export'), onClick: () => { try { download(app.storage.exportSave(id), app.storage.exportName(id)); } catch (e) { fail(e); } } }),
        s && IconButton({ icon: 'trash', label: T('ui.delete'), variant: 'danger', onClick: () => remove(id) })));
  };
  function draw() {
    const saves = new Map(app.storage.listSaves().map((s) => [s.slotId, s]));
    const ids = [app.storage.AUTOSAVE_SLOT, ...app.storage.MANUAL_SLOTS].filter((id) => mode === 'save' ? id !== app.storage.AUTOSAVE_SLOT : saves.has(id));
    if (mode === 'load') ids.sort((a, b) => saves.get(b).savedAt - saves.get(a).savedAt);
    clear(list).append(...ids.map((id) => row(id, saves.get(id))));
    if (!ids.length) list.append(h('li', { class: 'save-none' }, icon('folder'), h('p', { class: 'save-none-title' }, T('ui.save.noneTitle')), h('p', null, T('ui.save.noneMsg'))));
  }
  const file = h('input', { type: 'file', accept: '.json,application/json', class: 'sr-only', tabIndex: -1, 'aria-hidden': 'true' });
  file.addEventListener('change', async () => {
    const f = file.files[0]; file.value = ''; if (!f) return;
    try { const slot = await app.storage.importSave(f); app.ui.toasts.show({ tone: 'success', title: T('ui.save.imported', { slot: text(slotName(slot)) }) }); } catch (e) { fail(e); }
  });
  const importBtn = Button({ label: T('ui.save.import'), icon: 'upload', onClick: () => file.click() });
  scope.add(app.storage.onChange(draw)); draw();
  import('../../campaign/index.js').then((m) => m.loadCampaigns()).then(draw).catch(() => {}); // campaign names
  const note = app.storage.volatile ? T('ui.save.volatile') : T('ui.save.note', { n: fmtNum(app.storage.MANUAL_SLOTS.length) });
  return { el: h('div', { class: 'saves' }, list, h('div', { class: 'saves-foot' }, h('p', null, note), importBtn, file)), destroy: () => scope.destroy() };
}
export function SavesScreen(app, params) {
  const panel = SavesPanel(app, params);
  return { el: Page({ app, title: T('ui.menu.load'), class: 'page-narrow' }, panel).el, destroy: () => panel.destroy() };
}
