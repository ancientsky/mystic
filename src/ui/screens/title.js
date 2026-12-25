// Title screen over the live globe.
import '../../campaign/strings.js';
import { h, T, text, arrowNav, createScope } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { tooltip } from '../kit/overlay.js';
import { IconButton } from '../kit/controls.js';
import { fmtNum, t } from '../../i18n/index.js';
import { LanguageSwitcher, Wordmark } from './chrome.js';
import { nameById } from './catalog.js';

/** Load career and cinematics once, after the first title is on screen; then redraw the menu and play the first-launch intro. */
let attached = false;
async function attachPhase2(app) {
  if (attached) return; attached = true;
  try {
    const [cine, meta] = await Promise.all([import('../../cine/index.js'), import('../../meta/index.js')]);
    cine.createCine(app); const career = meta.createMeta(app);
    if (app.ui.router.current() === 'title') { app.ui.router.reset('title'); await career.firstLaunch(); }
  } catch (e) { console.error('[title] career or cinematics unavailable', e); }
}

export function TitleScreen(app) {
  const scope = createScope();
  const latest = app.storage.latest();
  const go = (name, params) => () => app.ui.router.go(name, params);
  const items = [
    { key: 'new', icon: 'globe', run: go('newgame'), primary: true },
    { key: 'continue', icon: 'play', run: () => app.startGame(latest.slotId), hidden: !latest,
      note: latest && T(() => `${text(nameById(app.catalogs, 'sc', latest.meta.scenarioId ?? latest.meta.scenario))} · ${t('ui.dayN', { n: fmtNum(latest.meta.day ?? 0) })}`) },
    { key: 'load', icon: 'folder', run: go('saves', { mode: 'load' }) },
    app.meta && { key: 'daily', label: 'meta.title.daily', icon: 'calendar', run: go('daily'), note: app.meta.dailyNote() },
    app.meta && { key: 'career', label: 'meta.title.career', icon: 'award', run: go('career'), note: app.meta.careerNote() },
    { key: 'campaigns', label: 'campaign.menu', icon: 'film', run: () => import('../campaign/select.js').then((m) => m.openCampaignSelect(app)) },
    { key: 'archive', label: 'codex.menu', icon: 'search', run: () => import('../../casefile/index.js').then((m) => m.openArchive(app)) },
    { key: 'codex', icon: 'book', run: go('codex') },
    { key: 'settings', icon: 'settings', run: go('settings') },
    { key: 'credits', icon: 'film', run: async () => { if (app.cine && app.meta && !app.meta.career().ach.credits) await app.cine.play('credits'); go('credits')(); } }, // the reel plays until it has been seen through once
  ].filter((x) => x && !x.hidden);
  if (latest) items.unshift(...items.splice(1, 1));
  const menu = h('nav', { class: 'title-menu', 'aria-label': T('ui.menu.main') }, items.map((it, i) => h('button', {
    type: 'button', class: ['menu-item', i === 0 && 'menu-item-lead'], dataset: { menu: it.key, ...(i === 0 ? { autofocus: '' } : {}) },
    on: { click: () => { uiSound('ui.click'); it.run(); }, pointerenter: () => uiSound('ui.hover') },
  }, icon(it.icon), h('span', { class: 'menu-label' }, T(it.label ?? `ui.menu.${it.key}`)), it.note && h('span', { class: 'menu-note' }, it.note))));
  scope.add(arrowNav(menu, '.menu-item'));

  const lang = scope.use(LanguageSwitcher(app));
  const mute = IconButton({ icon: app.settings.get('muted') ? 'mute' : 'volume', label: T('ui.mute'), pressed: app.settings.get('muted'), onClick: () => app.settings.set('muted', !app.settings.get('muted')) });
  const help = IconButton({ icon: 'keyboard', label: T('ui.help.title'), onClick: () => app.ui.showHelp() });
  scope.add(app.settings.onChange((k, v) => { if (k === 'muted') { mute.setIcon(v ? 'mute' : 'volume'); mute.setPressed(v); } }));
  scope.add(tooltip(mute.el, T('ui.mute'), { placement: 'bottom' })); mute.el.removeAttribute('title');
  scope.add(tooltip(help.el, T('ui.help.title'), { placement: 'bottom' })); help.el.removeAttribute('title');

  const el = h('main', { class: 'title' },
    h('div', { class: 'title-top' }, lang, mute, help),
    h('div', { class: 'title-column' }, Wordmark({ heading: 'h1' }), h('p', { class: 'title-tagline' }, T('ui.tagline')), menu),
    h('footer', { class: 'title-foot' }, h('span', null, T('ui.disclaimerShort')), h('span', { class: 'mono' }, `v${app.version}`)));
  return {
    el,
    onEnter() {
      app.audio.setMusicState({ mood: 'menu', intensity: 0.4 });
      app.audio.setAmbience({ kind: 'space', level: 0.4 });
      attachPhase2(app);
    },
    destroy() { scope.destroy(); },
  };
}
