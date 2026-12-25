// Objectives tracker: the sim's rolling objectives with time bars and rewards; when there are none, a standing
// "what now?" hint so there is always a visible next step.
import { h, T, t, icon, txt, cls, fmtNum, fmtPct, funds, sig, clamp01, setKids, addKids } from './util.js';
import { uiSound } from '../kit/sound.js';
import { nextStep } from '../../game/pacing.js';

function rewardChips(r) {
  const out = [];
  if (r?.funds) out.push(h('span', { class: 'chip chip-reward' }, icon('coins'), T(() => `+${funds(r.funds)}`)));
  if (r?.pc) out.push(h('span', { class: 'chip chip-reward' }, icon('scales'), T(() => `+${fmtNum(r.pc)}`)));
  if (r?.conf) out.push(h('span', { class: 'chip chip-reward' }, icon('award'), T(() => `+${fmtPct(r.conf, 1)}`)));
  if (r?.cred) out.push(h('span', { class: 'chip chip-reward' }, icon('star'), T(() => `+${fmtPct(r.cred, 1)}`)));
  return out;
}

export function Objectives(ctx) {
  const { game } = ctx;
  const tally = h('span', { class: 'obj-tally num' }); const list = h('div', { class: 'obj-list' });
  const el = h('section', { class: 'hud-obj panel', dataset: { hud: 'objectives' }, 'aria-label': T('hud.obj.title') },
    h('header', { class: 'obj-head' }, h('span', { class: 'kicker' }, T('hud.obj.title')), tally), list);
  let lastSig = ''; let items = [];

  function build(view) {
    const objs = view.objectives.slice().sort((a, b) => a.daysLeft - b.daysLeft);
    items = objs.map((o, i) => {
      const days = h('span', { class: 'obj-days num' }); const fill = h('span', { class: 'obj-fill' });
      const total = Math.max(1, o.params?.days || o.daysLeft || 1);
      const el2 = h('article', { class: ['obj', i === 0 && 'is-lead'], dataset: { tpl: o.tpl } },
        h('header', null, icon('target'), h('h3', null, T(o.titleKey, o.params)), days),
        h('p', { class: 'obj-desc' }, T(o.descKey, o.params)),
        h('div', { class: 'obj-bar', 'aria-hidden': 'true' }, fill),
        h('footer', null, h('span', { class: 'obj-rewards' }, rewardChips(o.reward)),
          o.country && h('button', { type: 'button', class: 'link-btn', on: { click: () => { uiSound('ui.click'); game.select(o.country, { fly: true }); } } }, icon('target'), T('hud.jump'))));
      return { id: o.id, days, fill, total, el: el2 };
    });
    if (!items.length) {
      const n = nextStep(view);
      setKids(list, h('article', { class: 'obj is-lead obj-next' }, h('header', null, icon('arrowRight'), h('h3', null, T('hud.next.title'))), h('p', { class: 'obj-desc is-open' }, T(n.key, n.params)),
        h('footer', null, h('button', { type: 'button', class: 'link-btn', on: { click: () => { uiSound('ui.click'); game.hud.openPanel(n.panel); } } }, icon('arrowRight'), T('hud.next.go')))));
    } else setKids(list, ...items.map((x) => x.el));
  }

  function update(view) {
    const s = sig(view.objectives.map((o) => o.id).join(','), view.objectives.length ? '' : nextStep(view).key);
    if (s !== lastSig) { lastSig = s; build(view); }
    txt(tally, t('hud.obj.tally', { done: view.objectivesDone, failed: view.objectivesFailed }));
    for (const it of items) {
      const o = view.objectives.find((x) => x.id === it.id); if (!o) continue;
      txt(it.days, t('hud.obj.daysLeft', { n: Math.max(0, o.daysLeft) }));
      cls(it.el, 'is-urgent', o.daysLeft <= 5);
      const p = Math.round(clamp01(o.daysLeft / it.total) * 100); if (it.__p !== p) { it.__p = p; it.fill.style.transform = `scaleX(${p / 100})`; }
    }
  }
  return { el, update, destroy() { items = []; } };
}
