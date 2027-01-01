// Title screen over the live globe.
import '../../campaign/strings.js';
import { registerDemoStrings } from '../../demo/strings.js';
import '../soundtrack/strings.js';
import '../drill/strings.js';
import { h, T, setText, arrowNav, createScope } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { tooltip } from '../kit/overlay.js';
import { IconButton } from '../kit/controls.js';
import { fmtDate, fmtNum, t } from '../../i18n/index.js';
import { FullscreenButton, LanguageSwitcher, Wordmark } from './chrome.js';
import { commanderLabel, saveTitle } from './catalog.js';
import { when } from './saves.js';
import { artCanvas, artKindFor } from './pathogen-art.js';
import { hero } from './attract.js';
import { createIdle } from './idle.js';

/** Load career and cinematics once, during boot, so that the first title already has its full menu. */
let attached = false;
export async function attachPhase2(app) {
  if (attached) return; attached = true;
  try {
    const [cine, meta] = await Promise.all([import('../../cine/index.js'), import('../../meta/index.js')]);
    cine.createCine(app); meta.createMeta(app);
  } catch (e) { console.error('[title] career or cinematics unavailable', e); }
}

/** The latest operation: picture, name, day, commander. */
function ContinueCard(app, save) {
  const m = save.meta; const name = h('span', { class: 'continue-name' }, saveTitle(app.catalogs, m));
  if (m.campaign) import('../../campaign/index.js').then((c) => c.loadCampaigns()).then(() => setText(name, saveTitle(app.catalogs, m))).catch(() => {});
  const facts = [T(() => t('ui.dayN', { n: fmtNum(m.day ?? 0) })), /^\d{4}-\d{2}-\d{2}$/.test(m.dateISO ?? '') && T(() => fmtDate(0, m.dateISO)), commanderLabel(m.commander)];
  return [m.thumbnail ? h('img', { class: 'continue-pic', src: m.thumbnail, alt: '' }) : artCanvas(artKindFor(m.scenarioId ?? m.scenario), 'continue-pic'),
    h('span', { class: 'continue-text' }, h('span', { class: 'kicker' }, T(m.outcome ? 'hud.title.ended' : 'ui.menu.continue')), name,   // a finished run is reviewed, not continued
      h('span', { class: 'menu-note continue-facts' }, facts.filter(Boolean).map((x) => h('span', null, x))),
      h('span', { class: 'menu-note' }, T(() => t('ui.title.savedAt', { when: when(save.savedAt) })))), icon('play', { class: 'continue-go' })];
}

registerDemoStrings();
let opened = false; let introAsked = false;
export function TitleScreen(app) {
  const scope = createScope();
  const latest = app.storage.latest();
  const go = (name, params) => () => app.ui.router.go(name, params);
  // rank 1: the ways in; rank 2: everything else, in two columns
  const items = [
    { key: 'continue', rank: 1, card: () => ContinueCard(app, latest), run: () => app.startGame(latest.slotId), hidden: !latest },
    { key: 'new', rank: 1, icon: 'globe', run: go('newgame'), note: T('ui.title.newNote') },
    { key: 'campaigns', rank: 1, label: 'campaign.menu', icon: 'film', note: T('ui.title.campaignNote'), run: () => import('../campaign/select.js').then((m) => m.openCampaignSelect(app)) },
    { key: 'drill', label: 'drill.menu', icon: 'flag', note: T('drill.menu.note'), run: go('drill') },
    { key: 'demo', label: 'demo.menu', icon: 'play', note: T('demo.menu.note'), run: () => import('../demo/picker.js').then((m) => m.openDemoPicker(app)) },
    app.meta && { key: 'daily', label: 'meta.title.daily', icon: 'calendar', run: go('daily'), note: app.meta.dailyNote() },
    app.meta && { key: 'career', label: 'meta.title.career', icon: 'award', run: go('career'), note: app.meta.careerNote() },
    app.meta && app.cine && { key: 'theatre', label: 'hud.menu.theatre', icon: 'film', run: go('theatre') },
    { key: 'archive', label: 'codex.menu', icon: 'search', run: () => import('../../campaign/archive.js').then((m) => m.openStartingCases(app)).catch(() => {}).then(() => import('../../casefile/index.js')).then((m) => m.openArchive(app)) },
    app.audio.records && { key: 'soundtrack', label: 'ost.menu', icon: 'music', note: T('ost.menu.note'), run: go('soundtrack') },
    { key: 'codex', icon: 'book', run: go('codex') },
    { key: 'load', icon: 'folder', run: go('saves', { mode: 'load' }) },
    { key: 'settings', icon: 'settings', run: go('settings') },
    { key: 'credits', icon: 'info', run: async () => { if (app.cine && app.meta && !app.meta.career().ach.credits) await app.cine.play('credits'); go('credits')(); } }, // the reel plays until it has been seen through once
  ].filter((x) => x && !x.hidden);
  const button = (it) => h('button', {
    type: 'button', class: ['menu-item', it.rank === 1 && 'menu-item-lead', it.card && 'continue-card'], dataset: { menu: it.key, ...(it === items[0] ? { autofocus: '' } : {}) },
    on: { click: () => { uiSound('ui.click'); it.run(); }, pointerenter: () => uiSound('ui.hover') },
  }, it.card ? it.card() : [icon(it.icon), h('span', { class: 'menu-label' }, T(it.label ?? `ui.menu.${it.key}`)), it.note && h('span', { class: 'menu-note' }, it.note)]);
  const menu = h('nav', { class: 'title-menu', 'aria-label': T('ui.menu.main') },
    h('div', { class: 'menu-main' }, items.filter((x) => x.rank === 1).map(button)), h('div', { class: 'menu-more' }, items.filter((x) => x.rank !== 1).map(button)));
  scope.add(arrowNav(menu, '.menu-item', { keys: 'both' }));

  const lang = scope.use(LanguageSwitcher(app));
  const mute = IconButton({ icon: app.settings.get('muted') ? 'mute' : 'volume', label: T('ui.mute'), pressed: app.settings.get('muted'), onClick: () => app.settings.set('muted', !app.settings.get('muted')) });
  const help = IconButton({ icon: 'keyboard', label: T('ui.help.title'), onClick: () => app.ui.showHelp() });
  help.el.classList.add('only-keys');
  scope.add(app.settings.onChange((k, v) => { if (k === 'muted') { mute.setIcon(v ? 'mute' : 'volume'); mute.setPressed(v); } }));
  scope.add(tooltip(mute.el, T('ui.mute'), { placement: 'bottom' })); mute.el.removeAttribute('title');
  scope.add(tooltip(help.el, T('ui.help.title'), { placement: 'bottom' })); help.el.removeAttribute('title');

  const full = FullscreenButton(app);
  if (full) { scope.use(full); scope.add(tooltip(full.el, T('ui.help.fullscreen'), { placement: 'bottom' })); full.el.removeAttribute('title'); }

  const told = notes(); if (told) menu.append(told);   // last in the menu's own column, which scrolls
  const el = h('main', { class: ['title', !opened && 'is-opening'] },
    h('div', { class: 'title-top' }, lang, mute, full, help),
    h('div', { class: 'title-column' }, Wordmark({ heading: 'h1', size: 'title', mark: false }), h('i', { class: 'title-horizon', 'aria-hidden': 'true' }), h('p', { class: 'title-tagline' }, T('ui.tagline')), menu),
    h('footer', { class: 'title-foot' }, h('span', null, T('ui.disclaimerShort')), h('span', { class: 'mono' }, `v${app.version}`)));
  /** What a phone is told once at the start (flat map, turning the device): in the flow of the page, so that it covers nothing. */
  function notes() {
    const list = app.bootNotes ?? []; if (!list.length) return null;
    const box = h('div', { class: 'title-notes' }, list.map((n) => {
      const row = h('div', { class: 'title-note' }, icon(n.icon ?? 'warning'), h('div', null, h('b', null, n.title), n.message && h('p', null, n.message), n.action && h('button', { type: 'button', class: 'title-note-act', on: { click: n.action.onClick } }, n.action.label)),
        IconButton({ icon: 'close', label: T('ui.dismiss'), size: 'sm', onClick: () => { list.splice(list.indexOf(n), 1); row.remove(); menu.querySelector('.menu-item')?.focus(); } }));
      return row;
    }));
    return box;
  }
  const idle = createIdle(app, el); scope.add(() => idle.destroy());
  return {
    el, idle,
    onEnter() {
      app.audio.setMusicState({ mood: 'menu', intensity: 0.6, theme: null, era: 'now', records: true });
      app.audio.setAmbience({ kind: 'space', level: 0.4 });
      opened = true;
      // The first launch opens with the film; every later visit opens with the hero shot.
      const intro = !introAsked && app.meta && app.cine && !app.meta.career().flags.intro; introAsked = true;
      if (intro) app.meta.firstLaunch().catch((e) => console.error('[title] intro', e)); else hero(app);
      // small surprises of the front of house (optional; honours the 彩蛋 setting inside)
      setTimeout(() => { import('../campaign/eggs.js').then((m) => m.startFrontEggs(app)).catch(() => {}); }, 3000);
    },
    destroy() { scope.destroy(); },
  };
}
