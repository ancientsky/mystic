// The five-minute exercise (src/ui/drill/drill.js): read, decide, see what happened, three times; then the review.
import { h, T, clear, arrowNav, createScope, announce } from '../kit/dom.js';
import { icon } from '../kit/icons.js';
import { Button } from '../kit/controls.js';
import { uiSound } from '../kit/sound.js';
import { fmtNum, fmtPct, t, tl, onLangChange } from '../../i18n/index.js';
import '../drill/strings.js';
import { DECISIONS, END_DAY, playDrill, priceOf, compare } from '../drill/drill.js';
import { Page } from './chrome.js';

export function DrillScreen(app) {
  const scope = createScope(); const world = app.world; const stage = h('div', { class: 'drill' }); let choices = []; let view = 'intro'; let nav = null;
  const page = Page({ app, title: T('drill.menu'), kicker: T('drill.kicker'), class: 'page-drill' }, stage);
  const place = (ci) => { const c = world.countries[ci]; return typeof c?.name === 'function' ? c.name() : tl(c?.name); };
  const params = (m) => ({ day: fmtNum(m.day), country: m.country >= 0 ? place(m.country) : '', n: fmtNum(m.reported), c: fmtNum(m.countries), trust: fmtPct(m.trust ?? 0, 0) });
  const price = (c) => [c.funds >= 1 && t('drill.funds', { n: fmtNum(c.funds) }), c.pc >= 1 && t('drill.pc', { n: fmtNum(c.pc) })].filter(Boolean).join(' · ') || t('drill.free');
  const meters = (m) => h('p', { class: 'drill-have' }, h('b', null, T('drill.have')), ' ', `${t('drill.funds', { n: fmtNum(m.funds) })} · ${t('drill.pc', { n: fmtNum(m.pc) })}`);
  const focusHead = () => { const el = stage.querySelector('h2'); if (!el) return; el.tabIndex = -1; el.focus({ preventScroll: true }); page.el.querySelector('.page-body')?.scrollTo?.(0, 0); announce(el.textContent); };

  function intro() { stage.append(h('section', { class: 'drill-card' }, h('h2', null, T('drill.intro.t')), h('p', null, T('drill.intro.b')), h('div', { class: 'drill-foot' }, Button({ label: T('drill.start'), variant: 'primary', size: 'lg', iconEnd: 'arrowRight', onClick: () => go('ask') }).el))); }
  function ask() {
    const i = choices.length; const d = DECISIONS[i]; const now = playDrill(world, choices).marks.at(-1); let pick = null; const act = Button({ label: T('drill.choose'), variant: 'primary', size: 'lg', disabled: true, onClick: () => { choices.push(pick); uiSound('ui.confirm'); go('told'); } });
    const cards = d.options.map((o, k) => h('button', { type: 'button', role: 'radio', class: 'drill-option', 'aria-checked': 'false', tabIndex: k ? -1 : 0, on: { click: (e) => { pick = o.id; for (const c of cards) { const on = c === e.currentTarget; c.setAttribute('aria-checked', String(on)); c.tabIndex = on ? 0 : -1; } act.setDisabled(false); uiSound('ui.click'); } } },
      icon(o.icon), h('b', null, T(`drill.${o.id}.t`)), h('dl', null, h('dt', null, T('drill.cost')), h('dd', null, price(priceOf(world, choices, o.id))), h('dt', null, T('drill.tension')), h('dd', null, T(`drill.${o.id}.x`)), h('dt', null, T('drill.expect')), h('dd', null, T(`drill.${o.id}.e`)))));
    const group = h('div', { class: 'drill-options', role: 'radiogroup', 'aria-label': t(`drill.${d.id}.t`, params(now)) }, cards); nav = arrowNav(group, '.drill-option', { keys: 'both', select: true });
    stage.append(h('section', { class: 'drill-card' }, h('p', { class: 'kicker' }, T('drill.step', { i: fmtNum(i + 1), n: fmtNum(DECISIONS.length) })), h('h2', null, t(`drill.${d.id}.t`, params(now))), h('p', null, t(`drill.${d.id}.b`, params(now))), h('p', { class: 'drill-goal' }, h('b', null, T('drill.goal')), ' ', T(`drill.${d.id}.g`)), meters(now), group, h('div', { class: 'drill-foot' }, act.el)));
  }
  function told() {
    const i = choices.length - 1; const m = playDrill(world, choices).marks.at(-1);
    stage.append(h('section', { class: 'drill-card' }, h('p', { class: 'kicker' }, T('drill.result')), h('h2', null, t(`drill.r.${DECISIONS[i].id}`, params(m))), h('p', null, h('b', null, T('drill.yours')), ' ', T(`drill.${choices[i]}.t`)), h('p', null, h('b', null, T('drill.expect')), ' ', T(`drill.${choices[i]}.e`)), meters(m),
      h('div', { class: 'drill-foot' }, Button({ label: T('drill.next'), variant: 'primary', size: 'lg', iconEnd: 'arrowRight', onClick: () => go(choices.length < DECISIONS.length ? 'ask' : 'review') }).el)));
  }
  function review() {
    const r = compare(world, choices); const line = (label, e, on) => h('tr', { class: on ? 'is-yours' : null }, h('th', { scope: 'row' }, label, on ? h('span', { class: 'drill-mark' }, icon('check'), T('drill.yours')) : null), ...[['detect', t('drill.day', { n: fmtNum(e.detectDay) })], ['rep', fmtNum(e.reported)], ['true', fmtNum(e.infected)], ['pc', fmtNum(e.pc)]].map(([k, v]) => h('td', { dataset: { label: t(`drill.col.${k}`) } }, v)));
    stage.append(h('section', { class: 'drill-card drill-review' }, h('h2', null, T('drill.review.t')), h('p', null, T('drill.review.b', { day: fmtNum(END_DAY) })),
      h('table', null, h('thead', null, h('tr', null, ...['choice', 'detect', 'rep', 'true', 'pc'].map((k) => h('th', { scope: 'col' }, T(`drill.col.${k}`))))), ...r.rows.map((row, i) => h('tbody', null, h('tr', { class: 'drill-group' }, h('th', { colSpan: 5, scope: 'colgroup' }, T('drill.step', { i: fmtNum(i + 1), n: fmtNum(r.rows.length) }))), ...row.map((o) => line(T(`drill.${o.id}.t`), o.end, o.chosen)))), h('tbody', null, line(T('drill.none'), r.none, false))),
      h('ul', { class: 'drill-lessons' }, h('li', null, T('drill.lesson1')), h('li', null, T('drill.lesson2'))), h('p', { class: 'drill-caveat' }, T('drill.caveat')),
      h('div', { class: 'drill-foot' }, Button({ label: T('drill.again'), icon: 'refresh', onClick: () => { choices = []; go('ask'); } }).el, Button({ label: T('drill.real'), variant: 'primary', iconEnd: 'arrowRight', onClick: () => { app.meta?.tutorial?.request?.(); app.ui.router.go('newgame'); } }).el)));
  }
  const VIEWS = { intro, ask, told, review };
  function go(v, quiet) { view = v; nav?.(); nav = null; clear(stage); try { if (!world) throw new Error('no world'); VIEWS[v](); } catch (e) { console.error('[drill]', e); clear(stage).append(h('p', null, T('drill.failed'))); } if (!quiet) focusHead(); }
  scope.add(onLangChange(() => go(view, true))); go('intro', true);
  return { el: page.el, destroy() { nav?.(); scope.destroy(); } };
}
