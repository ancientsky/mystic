// A line at the edge of the picture when a piece of the album begins: what is this music? It never takes a press.
import { h, T, setText } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { albumOf, trackById } from '../../audio/soundtrack.js';
import './strings.js';

const SHOWN = 6500;
export function createNowPlaying(app, root = document.getElementById('ui-root') ?? document.body) {
  const name = h('span', { class: 'np-name' }); const album = h('span', { class: 'np-album' }); const el = h('div', { class: 'np', 'aria-hidden': 'true' }, icon('music'), name, album); // not announced: it would talk over the game
  let timer = 0; let last = null; root.append(el);
  const off = app.audio.records?.on((s) => {
    if (s.phase === 'on' && s.id !== last) {
      last = s.id; if (app.ui.router.current?.() === 'soundtrack') return;
      setText(name, T(`ost.${s.id}`)); setText(album, T(`ost.album.${albumOf(trackById(s.id)).id}`)); el.classList.add('is-on'); clearTimeout(timer); timer = setTimeout(() => el.classList.remove('is-on'), SHOWN);
    } else if (s.phase === 'idle' || s.phase === 'out') { last = null; clearTimeout(timer); el.classList.remove('is-on'); }
  });
  return { el, destroy() { off?.(); clearTimeout(timer); el.remove(); } };
}
