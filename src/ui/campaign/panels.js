// Shared HUD pieces of the runner campaigns: the Evidence Board panel, the act widget, report lines.
import { h, T, t, icon, txt, data, setKids, getLang } from '../hud/util.js';
import { Button } from '../kit/controls.js';
import { loc, locNow } from '../../campaign/loc.js';
import { EvidenceBoard } from './board.js';

export function BoardPanel(story, ctx) { return EvidenceBoard(story, ctx); }

export const ReportLines = (lines) => h('ul', { class: 'rep-lines' }, (lines || []).map((l) => h('li', { dataset: { tone: l.tone || '' } }, l.text)));

/**
 * Top of the left column: campaign name, the act and how far it has run, the campaign clock where there is one, and
 * the way into the Evidence Board (with the count of unread evidence).
 */
export function ActWidget(story, ctx) {
  const name = h('b', { class: 'cact-name' }); const sub = h('span', { class: 'cact-sub num' }); const fill = h('i');
  const badge = h('span', { class: 'cact-badge num', hidden: true });
  const open = Button({ label: T('campaign.board.title'), icon: 'search', size: 'sm', variant: 'secondary', onClick: () => ctx.hud.openPanel('board'), attrs: { 'data-campaign-action': 'open-board', 'data-hud': 'btn-board-widget' } });
  open.el.append(badge);
  const el = h('section', { class: 'cact panel', dataset: { campaign: 'act', kind: story.kind }, 'aria-label': T(story.titleKey) },
    h('div', { class: 'cact-top' }, h('span', { class: 'kicker' }, T(story.titleKey)), sub), name, h('span', { class: 'cact-bar', 'aria-hidden': 'true' }, fill), h('div', { class: 'cact-foot' }, open));
  let sig = '';
  function update() {
    const a = story.act(); const n = story.unread();
    const s = `${getLang()}|${locNow(a.name)}|${a.day}|${a.clock}|${n}`;
    if (s === sig) return; sig = s;
    txt(name, locNow(a.name));
    txt(sub, a.clock ? `${t('campaign.dayN', { n: a.day })} · ${a.clock}` : t('campaign.dayN', { n: a.day }));
    const p = a.to > a.from ? Math.min(1, Math.max(0, (a.day - a.from) / (a.to - a.from + 1))) : 0;
    fill.style.transform = `scaleX(${p.toFixed(3)})`;
    badge.hidden = !n; txt(badge, n ? String(n) : '');
    data(el, 'mandate', a.mandate ? '1' : '0');
  }
  const off = story.onChange(update);
  let timer = 0;
  if (story.kind === 'cyber') timer = setInterval(update, 1000);
  update();
  return { el, update, destroy() { off?.(); clearInterval(timer); } };
}
export { icon, setKids, loc };
