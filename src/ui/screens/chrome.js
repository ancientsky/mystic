// Shared screen furniture: page frame with title and back button, language switcher, wordmark.
import { h, T, setText } from '../kit/dom.js';
import { IconButton, Segmented } from '../kit/controls.js';
import { emblem } from '../kit/icons.js';
import { LANGS, getLang, onLangChange } from '../../i18n/index.js';

/** Page({ app, title, kicker?, wide?, extra?, footer? }, ...body) → { el, body, setTitle } — standard sub-screen frame. */
export function Page({ app, title, kicker, class: cls, extra, footer, onBack }, ...body) {
  const heading = h('h1', { class: 'page-title', tabIndex: -1 }, title);
  const main = h('div', { class: 'page-body' }, body);
  const el = h('main', { class: ['page', cls] },
    h('header', { class: 'page-head' },
      IconButton({ icon: 'arrowLeft', label: T('ui.back'), onClick: onBack ?? (() => app.ui.router.back()), sound: 'ui.close', class: 'page-back' }),
      h('div', { class: 'page-heading' }, kicker && h('div', { class: 'kicker' }, kicker), heading), extra && h('div', { class: 'page-extra' }, extra)),
    main, footer && h('footer', { class: 'page-foot' }, footer));
  return { el, body: main, setTitle: (v) => setText(heading, v) };
}

/** Full-screen switch, or null where it can do nothing. Hides itself while the window fills the screen by other means (F11). */
export function FullscreenButton(app, opts = {}) {
  const fs = app.fullscreen; if (!fs?.supported) return null;
  const btn = IconButton({ icon: 'expand', label: T('ui.help.fullscreen'), pressed: false, onClick: () => fs.toggle(), ...opts });
  const paint = () => { const on = fs.active(); btn.setIcon(on ? 'shrink' : 'expand'); btn.setPressed(on); btn.el.hidden = !fs.offered(); };
  paint(); const off = fs.onChange(paint);
  return { el: btn.el, destroy: off };
}

export function LanguageSwitcher(app) {
  const seg = Segmented({ label: T('ui.settings.lang'), class: 'lang-switch', value: getLang(), onChange: (v) => app.settings.set('lang', v), options: LANGS.map((l) => ({ value: l.code, label: l.label, lang: l.bcp47 })) });
  const off = onLangChange((l) => seg.set(l));
  return { el: seg.el, destroy() { off(); seg.destroy(); } };
}

/** Original wordmark: emblem + letterspaced name + localized subtitle. */
export function Wordmark({ heading = 'div', size = 'lg', mark = true } = {}) {
  return h(heading, { class: ['wordmark', `wordmark-${size}`], 'aria-label': T('ui.gameTitle'), ...(heading === 'h1' ? { tabIndex: -1 } : { role: 'img' }) },
    mark && emblem({ class: 'wordmark-emblem' }),
    h('span', { class: 'wordmark-text', 'aria-hidden': 'true' },
      h('span', { class: 'wordmark-name' }, [...'MYSTIC'].map((c) => h('span', null, c))),
      h('span', { class: 'wordmark-sub' }, T('ui.gameSubtitle'))));
}
