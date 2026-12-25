// Campaign select: one card per registered campaign (src/campaign/registry.js). 'coming' cards are shown but cannot be
// started; cards redraw when another module registers a campaign. Opened from the title menu.
import { h, T, createScope } from '../kit/dom.js';
import { Button, Segmented } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { hasKey, onLangChange } from '../../i18n/index.js';
import { Page } from '../screens/chrome.js';
import { listCampaigns, loadCampaigns, onCampaignRegistered } from '../../campaign/index.js';
import { seenList, completedCount } from '../../campaign/shared.js';

const TOTALS = { unknown: 8, phantom: 8 };

export function CampaignSelectScreen(app) {
  const scope = createScope();
  const grid = h('div', { class: 'csel-grid', role: 'list' });
  const chosen = {};                                // campaignId → { optionId: value }
  let starting = false;

  function start(def) {
    if (starting) return;
    if (def.plain) { app.ui.router.go('newgame'); return; }
    starting = true;
    const c = app.profile.get('commander', ''); const commander = typeof c === 'string' ? c : '';
    Promise.resolve(app.startGame({ config: { campaign: { id: def.id, options: { ...(chosen[def.id] || {}) } }, seed: Date.now().toString(36), commander } }))
      .catch((e) => console.error('[campaign] start', e)).finally(() => { starting = false; });
  }

  function cardOf(def) {
    const ready = def.status === 'ready';
    const seen = seenList(app, def.id).length; const total = TOTALS[def.id]; const runs = completedCount(app, def.id);
    const opts = ready ? def.options.filter((o) => o.kind === 'choice' && Array.isArray(o.values) && o.values.length > 1).map((o) => {
      chosen[def.id] ||= {}; chosen[def.id][o.id] ??= o.values[0].id;
      return h('div', { class: 'csel-opt' }, h('span', { class: 'kicker' }, T(o.labelKey)), Segmented({ label: T(o.labelKey), options: o.values.map((v) => ({ value: v.id, label: T(v.labelKey) })), value: chosen[def.id][o.id], onChange: (v) => { chosen[def.id][o.id] = v; } }));
    }) : [];
    return h('article', { class: ['csel-card', 'panel', !ready && 'is-coming'], role: 'listitem', dataset: { campaign: def.id, accent: def.accent, status: def.status } },
      h('div', { class: 'csel-art', 'aria-hidden': 'true' }, icon(def.glyph), h('i'), h('i'), h('i')),
      h('div', { class: 'csel-text' },
        h('div', { class: 'csel-tag' }, T(def.taglineKey)),
        h('h2', { class: 'csel-title' }, T(def.titleKey)),
        h('p', { class: 'csel-desc' }, T(def.descKey)),
        def.metaKey && hasKey(def.metaKey) ? h('p', { class: 'csel-meta' }, icon('clock'), h('span', null, T(def.metaKey))) : null,
        total && runs ? h('p', { class: 'csel-progress' }, icon('eye'), h('span', null, T('campaign.select.progress', { n: seen, total }))) : null),
      h('div', { class: 'csel-foot' }, opts,
        ready ? Button({ label: T(def.plain ? 'campaign.select.standard' : 'campaign.select.begin'), variant: 'primary', icon: 'play', block: true, onClick: () => start(def), attrs: { 'data-campaign-start': def.id } })
          : h('div', { class: 'csel-coming' }, icon('lock'), h('span', null, T('campaign.select.coming')))));
  }
  function draw() {
    const keep = document.activeElement?.closest?.('[data-campaign]')?.dataset.campaign;
    grid.replaceChildren(...listCampaigns().map(cardOf));
    if (keep) grid.querySelector(`[data-campaign="${keep}"] button`)?.focus({ preventScroll: true });
  }
  draw();
  scope.add(onCampaignRegistered(() => draw()));
  scope.add(onLangChange(() => draw()));
  loadCampaigns().then(() => draw());
  const page = Page({ app, title: T('campaign.select.title'), kicker: T('campaign.select.kicker'), class: 'page-wide page-campaigns' }, h('p', { class: 'csel-lead' }, T('campaign.select.sub')), grid);
  queueMicrotask(() => { uiSound('ui.open'); grid.querySelector('[data-campaign-start]')?.focus({ preventScroll: true }); });
  return { el: page.el, destroy: () => scope.destroy() };
}

/** Register the screen with the router (once) and open it. */
export function openCampaignSelect(app) {
  const r = app.ui.router;
  if (!openCampaignSelect.done) { r.register('campaigns', CampaignSelectScreen); openCampaignSelect.done = true; }
  return r.go('campaigns');
}
