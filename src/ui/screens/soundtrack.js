// The soundtrack page: two albums, each with cover, liner notes, a player and a download for every piece.
import { h, T, setText, richText, createScope } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { Button, IconButton, Slider } from '../kit/controls.js';
import { fmtNum, onLangChange, t } from '../../i18n/index.js';
import { ALBUMS, TRACKS, albumOf } from '../../audio/soundtrack.js';
import '../soundtrack/strings.js';
import { Page } from './chrome.js';

export const clock = (s) => { const n = Math.max(0, Math.floor(Number(s) || 0)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; };
const title = (x) => T(`ost.${x.id}`);
/** A same-origin file that is saved, not opened. */
const download = (href, name, cls, label, ...kids) => h('a', { class: cls, href: `./${href}`, download: name, 'aria-label': label, title: label }, icon('download'), kids);

export function SoundtrackScreen(app) {
  const scope = createScope(); const R = app.audio.records; const S = app.settings;
  const songs = (a) => TRACKS.filter((x) => albumOf(x) === a); let album = ALBUMS[0]; let shown = songs(album)[0]; let dragging = false; let failed = false; let asked = null;
  const state = () => R?.info() ?? { id: null, phase: 'idle', paused: false, position: 0 };
  const live = (s = state()) => s.id && s.phase !== 'out';

  async function toggle(x) {
    if (!R) return; const s = state(); failed = false;
    if (s.id === x.id && s.phase === 'on') { R.pause(!s.paused); return; }
    await app.audio.unlock?.(); asked = x.id; if (!R.play(x.id)) { asked = null; failed = true; } paint();
  }
  const kicker = h('span', { class: 'kicker ost-now' }); const name = h('h2', { class: 'ost-title', 'aria-live': 'polite' }); const style = h('p', { class: 'ost-style' }); const note = h('p', { class: 'ost-note' });
  const main = IconButton({ icon: 'play', label: '', class: 'ost-main', variant: 'primary', sound: null, onClick: () => toggle(shown) });
  const step = (d) => { const next = TRACKS[TRACKS.indexOf(shown) + d]; if (!next) return; shown = next; album = albumOf(next); if (live()) toggle(next); else paint(); };
  const prev = IconButton({ icon: 'chevronLeft', label: T('ost.prev'), sound: null, onClick: () => step(-1) }); const next = IconButton({ icon: 'chevronRight', label: T('ost.next'), sound: null, onClick: () => step(1) });
  const bar = Slider({ label: T('ost.seek'), min: 0, max: 100, step: 1, value: 0, format: (v) => `${clock(v)} / ${clock(shown.seconds)}`, onInput: () => { dragging = true; }, onChange: (v) => { dragging = false; R?.seek(v); } });
  const warn = h('p', { class: 'ost-warn', role: 'status', hidden: true });
  const rows = TRACKS.map((x) => {
    const mark = h('span', { class: 'ost-n mono', 'aria-hidden': 'true' });
    const btn = h('button', { type: 'button', class: 'ost-play', on: { click: () => { shown = x; album = albumOf(x); toggle(x); } } }, mark, h('span', { class: 'ost-name' }, title(x)), h('span', { class: 'ost-sub' }, T(`ost.${x.id}.s`)), h('span', { class: 'ost-len mono' }, clock(x.seconds)));
    const el = h('li', { class: 'ost-row' }, btn, download(x.file, x.file.split('/').pop(), 'icon-btn btn-ghost icon-btn-md ost-get', T(() => t('ost.get', { title: t(`ost.${x.id}`) }))));
    return { x, el, btn, mark };
  });
  const cover = h('img', { class: 'ost-cover', src: `./${album.cover}`, alt: '', width: 1000, height: 1000 });
  const heading = h('h2', { class: 'ost-album' }); const facts = h('span'); const lead = h('p', { class: 'ost-lead' }); const list = h('ol', { class: 'ost-list', 'aria-label': T('ost.list') });
  const zip = download(album.zip, '', 'btn btn-secondary btn-md', T('ost.zip'), h('span', { class: 'btn-label' }, T('ost.zip')));
  /** Leafing to the other album does not touch what is playing; without music it lays that album's first piece ready. */
  const choose = (a) => { album = a; if (!live()) shown = songs(a)[0]; paint(); };
  const tabs = ALBUMS.map((a) => ({ a, el: h('button', { type: 'button', class: 'ost-tab', on: { click: () => choose(a) } }, h('img', { src: `./${a.cover}`, alt: '', width: 1000, height: 1000 }), h('span', { class: 'ost-name' }, T(`ost.album.${a.id}`))) }));
  let drawn = ''; let leaf = null; let on_ = null;
  function open() {
    leaf = album; const mine = songs(album); const m = Math.round(mine.reduce((n, x) => n + x.seconds, 0) / 60);
    setText(heading, T(`ost.album.${album.id}`)); setText(facts, T(() => t('ost.facts', { n: fmtNum(mine.length), m: fmtNum(m) }))); setText(lead, T(`ost.lead.${album.id}`));
    list.replaceChildren(...rows.filter((r) => albumOf(r.x) === album).map((r) => r.el)); zip.href = `./${album.zip}`; zip.download = album.zip.split('/').pop();
    for (const b of tabs) b.el.setAttribute('aria-pressed', String(b.a === album));
  }
  function paint() {
    const s = state(); if (s.id && s.id !== on_) { shown = TRACKS.find((x) => x.id === s.id) ?? shown; album = albumOf(shown); } on_ = s.id;
    if (leaf !== album) open();
    if (asked && s.phase === 'on') asked = null;
    if (asked && s.phase === 'idle') { asked = null; failed = true; }
    const on = live(s) && !s.paused; const quiet = S.get('muted') || !S.get('volMusic') || !S.get('volMaster');
    const key = [shown.id, s.id, on, quiet, failed].join('|');
    if (key !== drawn) {
      drawn = key;
      setText(kicker, on ? T('ost.now') : T(`ost.album.${albumOf(shown).id}`)); const src = `./${albumOf(shown).cover}`; if (cover.getAttribute('src') !== src) cover.setAttribute('src', src); setText(name, title(shown)); setText(style, T(`ost.${shown.id}.s`)); setText(note, T(`ost.${shown.id}.n`));
      const label = () => t(on ? 'ost.pause' : 'ost.play', { title: t(`ost.${shown.id}`) }); main.setIcon(on ? 'pause' : 'play'); main.el.setAttribute('aria-label', label()); main.el.title = label();
      prev.setDisabled(shown === TRACKS[0]); next.setDisabled(shown === TRACKS.at(-1));
      bar.input.max = String(shown.seconds); bar.setDisabled(!s.id);
      for (const r of rows) { const mine = r.x.id === s.id && live(s); r.el.classList.toggle('is-on', mine); r.mark.replaceChildren(mine && on ? icon('volume') : String(r.x.n).padStart(2, '0')); if (mine) r.btn.setAttribute('aria-current', 'true'); else r.btn.removeAttribute('aria-current'); }
      warn.hidden = !(failed || quiet); if (!warn.hidden) setText(warn, T(failed ? 'ost.failed' : 'ost.muted'));
    }
    if (!dragging) bar.set(Math.min(shown.seconds, s.id === shown.id ? s.position : 0));
  }
  const about = h('div', { class: 'prose' }); const words = () => { about.replaceChildren(richText(t('ost.about.body'))); drawn = ''; paint(); };
  const page = Page({ app, title: T('ost.menu'), class: 'page-soundtrack' },
    h('div', { class: 'ost' },
      h('section', { class: 'ost-side' },
        cover,
        h('div', { class: 'ost-deck' }, kicker, name, style, note, h('div', { class: 'ost-controls' }, prev, main, next, bar), warn)),
      h('section', { class: 'ost-body' },
        h('div', { class: 'ost-tabs', role: 'group', 'aria-label': T('ost.albums') }, tabs.map((b) => b.el)),
        h('div', { class: 'ost-head' }, heading, h('p', { class: 'ost-sub' }, T('ost.sub'), ' · ', facts), lead,
          h('div', { class: 'ost-actions' }, Button({ label: T('ost.playAll'), icon: 'play', variant: 'primary', sound: null, onClick: () => { shown = songs(album)[0]; const s = state(); if (s.id === shown.id && s.phase === 'on') { R.seek(0); if (s.paused) R.pause(false); } else toggle(shown); } }), zip)),
        list,
        h('section', { class: 'ost-about' }, h('h2', { class: 'section-title' }, T('ost.about')), about))));
  words(); scope.add(onLangChange(words)); scope.add(R?.on(paint) ?? (() => {})); scope.add(S.onChange((k) => { if (k === 'muted' || k.startsWith('vol')) paint(); }));
  const timer = setInterval(paint, 500); scope.add(() => clearInterval(timer));
  return { el: page.el, destroy: () => scope.destroy() };
}
