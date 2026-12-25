// The Evidence Board: hypothesis axes with ten confidence chips each, commitments, the evidence on file with its
// grading and provenance, checkpoint reports. Shared by every runner campaign through `story.board` (see
// src/campaign/mystery.js / cyber.js). Shows only what the runner's view() gives: never a weight, never the truth.
import { h, T, t, icon, setKids, getLang } from '../hud/util.js';
import { Button, Segmented } from '../kit/controls.js';
import { uiSound } from '../kit/sound.js';
import { loc, locNow } from '../../campaign/loc.js';
import { card, paragraphs } from './present.js';

/** Rebuild helper that keeps keyboard focus on the same logical control (data-fk) across a redraw. */
export function redraw(root, build) {
  const fk = root.contains(document.activeElement) ? document.activeElement.dataset.fk : null;
  const scroll = [...root.querySelectorAll('[data-keep-scroll]')].map((n) => [n.dataset.keepScroll, n.scrollTop]);
  build();
  for (const [k, top] of scroll) { const n = root.querySelector(`[data-keep-scroll="${k}"]`); if (n) n.scrollTop = top; }
  if (fk) { const n = root.querySelector(`[data-fk="${CSS.escape(fk)}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); else root.querySelector('[data-fk]')?.focus({ preventScroll: true }); }
}

export const gradeChip = (grade) => h('span', { class: 'ev-grade num', dataset: { g: String(grade || '').charAt(0) }, title: t('campaign.board.gradeTip') }, String(grade || '—'));

/** One evidence card. `e`: { id, grade, title, text, srcLabel, prov?, provLabel?, viaLabel?, weight?, act } */
export function EvidenceCard(e, { open = false, onToggle } = {}) {
  const dim = e.weight !== undefined && e.weight < 1;
  const body = h('div', { class: 'ev-text', hidden: !open }, paragraphs(e.text, 'ev-prose'));
  const head = h('button', { type: 'button', class: 'ev-head', 'aria-expanded': String(open), dataset: { fk: `ev:${e.id}` }, on: { click: () => { uiSound('ui.click'); onToggle?.(e.id); } } },
    gradeChip(e.grade), h('span', { class: 'ev-title' }, loc(e.title)), icon(open ? 'chevronUp' : 'chevronDown'));
  return h('article', { class: ['ev-card', dim && 'is-dim', open && 'is-open'], dataset: { campaign: 'evidence', prov: e.prov || '', ev: e.id } }, head,
    h('div', { class: 'ev-meta' },
      e.provLabel ? h('span', { class: 'ev-prov', dataset: { prov: e.prov || '' } }, icon(e.prov === 'hand' ? 'handshake' : e.prov === 'voice' ? 'mic' : e.prov === 'system' ? 'monitor' : e.prov === 'open' ? 'globe' : 'help'), h('span', null, e.provLabel)) : null,
      e.srcLabel ? h('span', { class: 'ev-src' }, e.srcLabel) : null,
      e.viaLabel ? h('span', { class: ['ev-via', dim && 'untrusted'], title: e.viaTip || '' }, e.viaLabel) : null,
      e.actLabel ? h('span', { class: 'ev-act' }, e.actLabel) : null),
    body);
}

/**
 * EvidenceBoard(story) → { el, update(), destroy() }.
 * story.board: { axes, chips, minChips, state(), setAllocation, commit, revoke, commitTerms(axis, option), revokeTerms(),
 *                buy?(actionId), reasonKey(reason), reports() }
 */
export function EvidenceBoard(story, ctx) {
  const B = story.board; const app = ctx?.app;
  const el = h('div', { class: 'eboard', dataset: { campaign: 'board', kind: story.kind } });
  const draft = {};                    // axisId → { optionId: chips } while the player is moving chips
  const openCards = new Set(); let filter = 'all'; let tab = 'board'; let lastSig = ''; let busy = false; let destroyed = false;
  story.markRead?.();

  const sumOf = (o) => Object.values(o || {}).reduce((a, b) => a + (b || 0), 0);
  const allocOf = (st, axis) => draft[axis.id] || Object.fromEntries(axis.options.map((o) => [o.id, st.alloc[axis.id]?.[o.id] ?? 0]));
  const fail = (r) => { if (r && !r.ok) app?.ui.toasts.show({ tone: 'warn', title: T(B.reasonKey(r.reason)), timeout: 4200 }); };

  function move(axis, optId, d) {
    const st = B.state(); if (st.commits[axis.id] || st.locked) return;
    const cur = { ...allocOf(st, axis) }; const spare = B.chips - sumOf(cur);
    if (d > 0 && spare <= 0) {
      // no loose chip: take one from the fullest other option, so that one press is always one clear move
      const donor = axis.options.map((o) => o.id).filter((id) => id !== optId && cur[id] > 0).sort((a, b) => cur[b] - cur[a])[0];
      if (!donor) return; cur[donor] -= 1;
    }
    if (d < 0 && !(cur[optId] > 0)) return;
    cur[optId] = (cur[optId] || 0) + d;
    uiSound('ui.click');
    if (sumOf(cur) === B.chips) { delete draft[axis.id]; fail(B.setAllocation(axis.id, cur)); } else draft[axis.id] = cur;
    update(true);
  }

  async function commit(axis, opt) {
    if (busy) return; busy = true;
    try {
      const terms = B.commitTerms(axis.id, opt.id);
      const pick = await card(app, {
        kicker: T('campaign.board.commit.kicker'), title: T('campaign.board.commit.title', { option: locNow(opt.name) }), size: 'md', skin: 'commit', dismissible: true,
        body: [h('p', { class: 'cc-q' }, loc(axis.question)), h('p', null, T('campaign.board.commit.body')),
          h('ul', { class: 'cc-terms' }, terms.lines.map((l) => h('li', { dataset: { tone: l.tone || '' } }, l.text))),
          terms.unlocks.length ? h('div', { class: 'cc-unlocks' }, h('div', { class: 'kicker' }, T('campaign.board.commit.unlocks')), h('ul', null, terms.unlocks.map((u) => h('li', null, loc(u))))) : null,
          h('p', { class: 'cc-warn' }, icon('warning'), h('span', null, T('campaign.board.commit.warn')))],
        actions: [{ id: 'no', labelKey: 'ui.cancel' }, { id: 'yes', labelKey: 'campaign.board.commit.go', primary: true, icon: 'lock' }],
      });
      if (pick === 'yes' && !destroyed) { fail(B.commit(axis.id, opt.id)); delete draft[axis.id]; }
    } finally { busy = false; update(true); }
  }
  async function revoke(axis) {
    if (busy) return; busy = true;
    try {
      const pick = await card(app, { kicker: T('campaign.board.revoke.kicker'), title: T('campaign.board.revoke.title'), size: 'sm', tone: 'bad', dismissible: true, body: [h('p', null, T('campaign.board.revoke.body')), h('p', { class: 'cc-warn' }, icon('warning'), h('span', null, B.revokeTerms()))],
        actions: [{ id: 'no', labelKey: 'ui.cancel', primary: true }, { id: 'yes', labelKey: 'campaign.board.revoke.go', danger: true }] });
      if (pick === 'yes' && !destroyed) fail(B.revoke(axis.id));
    } finally { busy = false; update(true); }
  }

  function axisColumn(axis, st) {
    const committed = st.commits[axis.id];
    const alloc = allocOf(st, axis); const spare = B.chips - sumOf(alloc);
    const head = h('header', { class: 'ax-head' }, h('h3', null, loc(axis.name)), h('p', null, loc(axis.question)));
    if (committed) {
      const opt = axis.options.find((o) => o.id === committed.option);
      const unlocked = (st.unlocked || []).filter((a) => a.axis === axis.id);
      return h('section', { class: 'ax is-committed', dataset: { axis: axis.id } }, head,
        h('div', { class: 'ax-commit' }, icon('lock'), h('div', null, h('b', null, loc(opt?.name)), h('span', null, committed.since))),
        opt?.tell ? h('p', { class: 'ax-tell' }, loc(opt.tell)) : null,
        unlocked.length ? h('div', { class: 'ax-unlocked' }, h('div', { class: 'kicker' }, T('campaign.board.unlocked')), unlocked.map((a) => h('div', { class: ['ax-action', a.done && 'is-done'] },
          h('div', null, h('b', null, loc(a.name)), a.desc ? h('p', null, loc(a.desc)) : null, a.costLabel ? h('span', { class: 'ax-cost num' }, a.costLabel) : null),
          a.buyable ? Button({ label: a.done ? T('campaign.board.action.again') : T('campaign.board.action.order'), size: 'sm', variant: 'secondary', disabled: !!st.locked, onClick: () => { fail(B.buy(a.id)); update(true); }, attrs: { 'data-fk': `buy:${a.id}`, 'data-campaign-action': `buy-${a.id}` } }) : h('span', { class: 'ax-where' }, a.where || '')))) : null,
        st.locked ? null : Button({ label: T('campaign.board.revoke.btn'), size: 'sm', variant: 'ghost', icon: 'unlock', onClick: () => revoke(axis), attrs: { 'data-fk': `revoke:${axis.id}`, 'data-campaign-action': `revoke-${axis.id}` } }));
    }
    const rows = axis.options.map((opt) => {
      const n = alloc[opt.id] || 0; const can = n >= B.minChips && spare === 0 && !st.locked;
      const sup = st.support?.[axis.id]?.[opt.id];
      return h('div', { class: ['ax-opt', n > 0 && 'has-chips', can && 'can-commit'], dataset: { option: opt.id } },
        h('div', { class: 'ax-opt-top' },
          h('span', { class: 'ax-name', title: locNow(opt.tell) }, loc(opt.name)),
          h('div', { class: 'ax-step', role: 'group', 'aria-label': T('campaign.board.chipsOn', { option: locNow(opt.name), n }) },
            h('button', { type: 'button', class: 'chip-btn', 'aria-label': T('campaign.board.less', { option: locNow(opt.name) }), disabled: n <= 0 || !!st.locked, dataset: { fk: `m:${axis.id}:${opt.id}`, chip: 'minus' }, on: { click: () => move(axis, opt.id, -1) } }, icon('minus')),
            h('span', { class: 'ax-n num', 'aria-hidden': 'true' }, String(n)),
            h('button', { type: 'button', class: 'chip-btn', 'aria-label': T('campaign.board.more', { option: locNow(opt.name) }), disabled: n >= B.chips || !!st.locked, dataset: { fk: `p:${axis.id}:${opt.id}`, chip: 'plus' }, on: { click: () => move(axis, opt.id, 1) } }, icon('plus')))),
        h('div', { class: 'ax-pips', 'aria-hidden': 'true' }, Array.from({ length: B.chips }, (_, i) => h('i', { class: i < n ? 'is-on' : '' }))),
        sup > 0 ? h('div', { class: 'ax-sup' }, T('campaign.board.onFile', { n: Math.round(sup) })) : null,
        can ? Button({ label: T('campaign.board.commit.btn'), size: 'sm', variant: 'primary', icon: 'lock', onClick: () => commit(axis, opt), attrs: { 'data-fk': `c:${axis.id}:${opt.id}`, 'data-campaign-action': `commit-${axis.id}` } }) : null);
    });
    return h('section', { class: 'ax', dataset: { axis: axis.id } }, head, h('div', { class: 'ax-opts' }, rows),
      h('p', { class: ['ax-foot', spare > 0 && 'is-spare'] }, spare > 0 ? T('campaign.board.spare', { n: spare }) : T('campaign.board.commitNeeds', { n: B.minChips })));
  }

  function evidenceTray(st) {
    const list = st.evidence.filter((e) => filter === 'all' || (filter === 'hand' ? e.prov === 'hand' || e.prov === 'voice' : filter === 'system' ? e.prov === 'system' || e.prov === 'open' : String(e.act) === filter));
    const acts = [...new Set(st.evidence.map((e) => String(e.act)))].filter((a) => a && a !== 'undefined').sort();
    const options = [{ value: 'all', label: T('campaign.board.filter.all', { n: st.evidence.length }) },
      ...(st.hasProvenance ? [{ value: 'hand', label: T('campaign.board.filter.hand') }, { value: 'system', label: T('campaign.board.filter.system') }] : acts.slice(-5).map((a) => ({ value: a, label: T('campaign.board.filter.act', { n: a }) })))];
    return h('section', { class: 'ev-tray' },
      h('header', { class: 'ev-tray-head' }, h('h3', null, T('campaign.board.evidence')), options.length > 2 ? Segmented({ label: T('campaign.board.filter.label'), options, value: filter, onChange: (v) => { filter = v; update(true); } }) : null),
      list.length ? h('div', { class: 'ev-list', dataset: { keepScroll: 'ev' } }, [...list].reverse().map((e) => EvidenceCard(e, { open: openCards.has(e.id), onToggle: (id) => { if (openCards.has(id)) openCards.delete(id); else openCards.add(id); update(true); } })))
        : h('p', { class: 'ev-empty' }, T('campaign.board.noEvidence')));
  }

  function reportsTab() {
    const reps = B.reports();
    if (!reps.length) return h('p', { class: 'ev-empty' }, T('campaign.board.noReports'));
    return h('div', { class: 'rep-list', dataset: { keepScroll: 'rep' } }, [...reps].reverse().map((r) => h('article', { class: 'rep' }, h('header', null, h('h3', null, r.title), r.sub ? h('span', null, r.sub) : null),
      h('ul', null, r.lines.map((l) => h('li', { dataset: { tone: l.tone || '' } }, l.text))))));
  }

  function build() {
    const st = B.state();
    const cred = Math.round(st.cred);
    const head = h('header', { class: 'eb-head' },
      h('div', { class: 'eb-cred', dataset: { tone: cred < 25 ? 'red' : cred < 45 ? 'amber' : 'cyan' } }, h('span', { class: 'eb-k' }, T('campaign.meter.cred')), h('b', { class: 'num' }, String(cred)), h('span', { class: 'eb-bar', 'aria-hidden': 'true' }, Array.from({ length: 10 }, (_, i) => h('i', { class: i < Math.round(cred / 10) ? 'is-on' : '' })))),
      st.proofLevels?.length ? h('ol', { class: 'eb-proof', 'aria-label': T('campaign.board.proof') }, st.proofLevels.map((p, i) => h('li', { class: i === st.proof ? 'is-on' : i < st.proof ? 'is-past' : '', 'aria-current': i === st.proof ? 'step' : undefined }, loc(p)))) : null,
      h('p', { class: 'eb-next' }, icon('calendar'), h('span', null, st.next || '')),
      (st.ledger || []).length ? h('dl', { class: 'eb-ledger' }, st.ledger.map((l) => h('div', null, h('dt', null, String(l.label)), h('dd', { class: 'num' }, String(l.value))))) : null,
      Segmented({ label: T('campaign.board.view'), options: [{ value: 'board', label: T('campaign.board.tab.board') }, { value: 'reports', label: T('campaign.board.tab.reports', { n: B.reports().length }) }], value: tab, onChange: (v) => { tab = v; update(true); } }));
    if (tab === 'reports') { setKids(el, head, reportsTab()); return; }
    setKids(el, head, st.locked ? h('p', { class: 'eb-locked' }, icon('lock'), h('span', null, T('campaign.board.locked'))) : null,
      h('div', { class: 'eb-axes', dataset: { n: String(B.axes.length) } }, B.axes.map((a) => axisColumn(a, st))), evidenceTray(st));
  }

  function update(force) {
    if (destroyed) return;
    const st = B.state();
    const s = `${getLang()}|${tab}|${filter}|${JSON.stringify([st.alloc, st.commits, st.cred, st.proof, st.locked, st.next, (st.unlocked || []).map((a) => [a.id, a.done])])}|${st.evidence.length}|${JSON.stringify(draft)}|${[...openCards].join(',')}|${B.reports().length}`;
    if (!force && s === lastSig) return;
    lastSig = s;
    redraw(el, build);
  }
  const off = story.onChange?.(() => update(false));
  update(true);
  return { el, update: () => update(false), destroy() { destroyed = true; off?.(); } };
}
