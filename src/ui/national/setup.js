// The pre-start screens of the two national campaign families, shown over the live stage:
//   Taiwan Command   posting (central command or one of six regional control centres) → scenario
//   History          the archive shelf: six playable replays, eight still in the workshop
// Each resolves with the choice, or null when the player backs out. Safe DOM only; fully keyboard operable.
import { h, T, on, createScope, trapFocus, arrowNav, animate, setText } from '../kit/dom.js';
import { Button } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { tl, t, fmtNum, onLangChange } from '../../i18n/index.js';
import { paragraphs } from '../campaign/present.js';

const host = () => document.getElementById('ui-root') || document.body;
const stars = (n) => h('span', { class: 'ns-stars', 'aria-label': t('national.setup.difficulty', { n }) }, Array.from({ length: 5 }, (_, i) => h('i', { class: i < n ? 'is-on' : null, 'aria-hidden': 'true' })));

/** A full-screen setup layer with a header, a body that redraws, and Escape = back. */
export function Layer({ kind, onBack }) {
  const scope = createScope();
  const kicker = h('div', { class: 'kicker ns-kicker' }); const title = h('h1', { class: 'ns-title' }); const lead = h('p', { class: 'ns-lead' });
  const back = Button({ label: T('ui.back'), icon: 'chevronLeft', variant: 'ghost', onClick: () => onBack(), attrs: { 'data-setup': 'back' } });
  const body = h('div', { class: 'ns-body' });
  const el = h('div', { class: ['natsetup', `natsetup-${kind}`], role: 'dialog', 'aria-modal': 'true', dataset: { setup: kind } },
    h('header', { class: 'ns-head' }, back, h('div', { class: 'ns-heading' }, kicker, title, lead),
      // the seal of the posting order (three quick clicks: an easter egg of the front runner, nothing else)
      kind === 'taiwan' ? h('button', { type: 'button', class: 'ns-seal', dataset: { eggTarget: 'announcement_seal' }, 'aria-label': T('taiwan.setup.seal') }, h('span', { 'aria-hidden': 'true' }, '令')) : null), body);
  host().append(el);
  let release = trapFocus(el);
  scope.add(on(el, 'keydown', (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); uiSound('ui.close'); onBack(); } }));
  animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 380, fill: 'both' });
  return {
    el, body, scope,
    head(k, tt, l) { setText(kicker, k); setText(title, tt); setText(lead, l || ''); lead.hidden = !l; },
    async close() { try { release?.(); } catch { /* ignore */ } release = null; scope.destroy(); await animate(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'both' }); el.remove(); },
  };
}

/**
 * Taiwan Command. data: { scenarios, postings: ['central', …region ids], profiles (REGION_PROFILES), regionName(id), spans, casePlan(scenario, posting) → n }
 * stage: createStage() (highlights the posting's counties on the table). Resolves { scenario, posting } | null.
 */
export function runTaiwanSetup(app, { data, stage, initial = {} }) {
  return new Promise((resolve) => {
    let step = 'posting'; let posting = data.postings.includes(initial.posting) ? initial.posting : 'central'; let scenario = data.scenarios.find((s) => s.id === initial.scenario)?.id || data.scenarios[0].id; let done = false;
    const finish = async (value) => { if (done) return; done = true; stage?.highlight([]); offLang(); await layer.close(); resolve(value); };
    const layer = Layer({ kind: 'taiwan', onBack: () => { if (step === 'scenario') { step = 'posting'; draw(); } else finish(null); } });
    const offLang = onLangChange(() => draw());
    const profileOf = (id) => data.profiles.find((p) => p.id === id) || null;
    const show = (id) => { const p = profileOf(id); stage?.highlight(p ? p.counties : []); };

    function drawPosting() {
      layer.head(T('taiwan.setup.kicker'), T('taiwan.setup.posting.title'), T('taiwan.setup.posting.lead'));
      const detail = h('aside', { class: 'ns-detail panel', 'aria-live': 'polite' });
      const fill = (id) => {
        const p = profileOf(id);
        detail.replaceChildren(
          h('div', { class: 'kicker' }, T(p ? 'taiwan.setup.posting.regional' : 'taiwan.setup.posting.national')),
          h('h2', { class: 'ns-detail-title' }, p ? tl(p.name) : T('taiwan.posting.central')),
          h('p', { class: 'ns-detail-tag' }, p ? tl(p.tagline) : T('taiwan.posting.central.tagline')),
          p ? paragraphs(p.text) : h('div', { class: 'cprose' }, h('p', null, T('taiwan.posting.central.text'))),
          p ? h('div', { class: 'ns-cols' },
            h('div', null, h('h3', { class: 'kicker' }, T('taiwan.setup.strengths')), h('ul', { class: 'ns-list is-good' }, p.strengths.map((x) => h('li', null, tl(x))))),
            h('div', null, h('h3', { class: 'kicker' }, T('taiwan.setup.risks')), h('ul', { class: 'ns-list is-risk' }, p.risks.map((x) => h('li', null, tl(x))))))
            : h('div', { class: 'ns-cols' }, h('div', null, h('h3', { class: 'kicker' }, T('taiwan.setup.strengths')), h('ul', { class: 'ns-list is-good' }, h('li', null, T('taiwan.posting.central.s1')), h('li', null, T('taiwan.posting.central.s2')))),
              h('div', null, h('h3', { class: 'kicker' }, T('taiwan.setup.risks')), h('ul', { class: 'ns-list is-risk' }, h('li', null, T('taiwan.posting.central.r1')), h('li', null, T('taiwan.posting.central.r2'))))),
          h('p', { class: 'ns-note' }, icon('info'), h('span', null, T(p ? 'taiwan.setup.posting.noteRegional' : 'taiwan.setup.posting.noteCentral'))),
          h('div', { class: 'ns-go' }, Button({ label: T('taiwan.setup.posting.next'), icon: 'chevronRight', variant: 'primary', size: 'lg', onClick: () => { step = 'scenario'; draw(); }, attrs: { 'data-setup': 'next' } })));
      };
      const list = h('div', { class: 'ns-list-col', role: 'radiogroup', 'aria-label': t('taiwan.setup.posting.title') }, data.postings.map((id) => {
        const p = profileOf(id);
        const b = h('button', { type: 'button', role: 'radio', class: ['ns-card', id === 'central' && 'ns-card-central', id === posting && 'is-on'], 'aria-checked': String(id === posting), dataset: { posting: id },
          on: { click: () => { uiSound('ui.click'); posting = id; for (const x of list.children) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', String(x === b)); } fill(id); show(id); }, focus: () => show(id), pointerenter: () => show(id), pointerleave: () => show(posting) } },
        h('span', { class: 'ns-card-icon' }, icon(p ? 'target' : 'shield')),
        h('span', { class: 'ns-card-text' }, h('b', null, p ? tl(p.name) : T('taiwan.posting.central')), h('span', null, p ? T('taiwan.setup.posting.counties', { n: p.counties.length }) : T('taiwan.setup.posting.all'))));
        return b;
      }));
      layer.scope.add(arrowNav(list, '.ns-card', { keys: 'vertical' }));
      layer.body.replaceChildren(h('div', { class: 'ns-grid' }, list, detail));
      fill(posting); show(posting);
      queueMicrotask(() => list.querySelector('.is-on')?.focus({ preventScroll: true }));
    }

    function drawScenario() {
      const p = profileOf(posting);
      layer.head(T('taiwan.setup.kicker'), T('taiwan.setup.scenario.title'), T('taiwan.setup.scenario.lead', { posting: p ? tl(p.name) : t('taiwan.posting.central') }));
      const detail = h('aside', { class: 'ns-detail panel', 'aria-live': 'polite' });
      const fill = (id) => {
        const s = data.scenarios.find((x) => x.id === id);
        detail.replaceChildren(
          h('div', { class: 'kicker' }, T(s.family === 'ecommerce' ? 'taiwan.setup.family.ecommerce' : 'taiwan.setup.family.core')),
          h('h2', { class: 'ns-detail-title' }, tl(s.title)),
          h('p', { class: 'ns-detail-tag' }, tl(s.tagline)),
          h('div', { class: 'ns-facts' },
            h('span', null, icon('calendar'), h('span', null, T('taiwan.setup.fact.start', { date: s.start.iso }))),
            h('span', null, icon('clock'), h('span', null, T('taiwan.setup.fact.span', { n: data.spans[s.id] || 365 }))),
            h('span', null, icon('book'), h('span', null, T('taiwan.setup.fact.cases', { n: data.casePlan(s, posting) }))),
            h('span', null, stars(s.difficulty))),
          paragraphs(s.briefing),
          h('h3', { class: 'kicker' }, T('taiwan.setup.objectives')),
          h('ul', { class: 'ns-list is-obj' }, s.objectives.map((o) => h('li', null, tl(o.text)))),
          h('div', { class: 'ns-go' }, Button({ label: T('taiwan.setup.begin'), icon: 'play', variant: 'primary', size: 'lg', onClick: () => finish({ scenario, posting }), attrs: { 'data-setup': 'begin' } })));
        detail.scrollTop = 0;
      };
      const card = (s) => {
        const b = h('button', { type: 'button', role: 'radio', class: ['ns-card', s.id === scenario && 'is-on'], 'aria-checked': String(s.id === scenario), dataset: { scenario: s.id },
          on: { click: () => { uiSound('ui.click'); scenario = s.id; for (const x of list.querySelectorAll('.ns-card')) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', String(x === b)); } fill(s.id); } } },
        h('span', { class: 'ns-card-icon' }, icon(s.family === 'ecommerce' ? 'layers' : 'radar')),
        h('span', { class: 'ns-card-text' }, h('b', null, tl(s.title)), h('span', null, tl(s.tagline))), stars(s.difficulty));
        return b;
      };
      const core = data.scenarios.filter((s) => s.family !== 'ecommerce'); const ec = data.scenarios.filter((s) => s.family === 'ecommerce');
      const list = h('div', { class: 'ns-list-col', role: 'radiogroup', 'aria-label': t('taiwan.setup.scenario.title') },
        h('div', { class: 'ns-group kicker' }, T('taiwan.setup.family.core')), core.map(card), ec.length ? h('div', { class: 'ns-group kicker' }, T('taiwan.setup.family.ecommerce')) : null, ec.map(card));
      layer.scope.add(arrowNav(list, '.ns-card', { keys: 'vertical' }));
      layer.body.replaceChildren(h('div', { class: 'ns-grid' }, list, detail));
      fill(scenario); show(posting);
      queueMicrotask(() => list.querySelector('.is-on')?.focus({ preventScroll: true }));
    }
    function draw() { if (done) return; if (step === 'posting') drawPosting(); else drawScenario(); }
    draw();
  });
}

/** History. rows: catalogOf(campaigns). Resolves { campaign: id } | null. */
export function runHistorySetup(app, { rows, initial, focus }) {
  return new Promise((resolve) => {
    let chosen = rows.find((r) => r.id === initial && r.playable)?.id || rows.find((r) => r.playable)?.id; let done = false;
    const finish = async (value) => { if (done) return; done = true; offLang(); await layer.close(); resolve(value); };
    const layer = Layer({ kind: 'history', onBack: () => finish(null) });
    const offLang = onLangChange(() => draw());
    const range = (n) => (n && Number.isFinite(n.deaths) ? (Number.isFinite(n.low) && Number.isFinite(n.high) && n.low !== n.high ? `${fmtNum(n.low)} – ${fmtNum(n.high)}` : fmtNum(n.deaths)) : null);
    function draw() {
      if (done) return;
      layer.head(T('history.setup.kicker'), T('history.setup.title'), T('history.setup.lead'));
      const detail = h('aside', { class: 'ns-detail panel', 'aria-live': 'polite' });
      const fill = (id) => {
        const r = rows.find((x) => x.id === id);
        try { focus?.(r); } catch { /* cosmetic */ }
        const rec = range(r.numeric);
        detail.replaceChildren(
          h('div', { class: 'kicker' }, tl(r.eraLabel)),
          h('h2', { class: 'ns-detail-title' }, tl(r.title)),
          r.subtitle ? h('p', { class: 'ns-detail-tag' }, tl(r.subtitle)) : null,
          h('div', { class: 'ns-facts' },
            h('span', null, icon(r.mode === 'national' ? 'shield' : 'globe'), h('span', null, T(r.mode === 'national' ? (r.home === 'KOR' ? 'history.setup.fact.korea' : 'history.setup.fact.national') : 'history.setup.fact.global'))),
            h('span', null, icon('clock'), h('span', null, T('history.setup.fact.span', { n: r.span }))),
            h('span', null, icon('flag'), h('span', null, T('history.setup.fact.beats', { n: r.beats }))),
            r.cases ? h('span', null, icon('book'), h('span', null, T('history.setup.fact.cases', { n: r.cases }))) : null),
          paragraphs(r.briefing),
          h('p', { class: 'ns-note' }, icon('info'), h('span', null, rec ? T('history.setup.record', { deaths: rec }) : T('history.setup.recordNone'))),
          h('p', { class: 'ns-note' }, icon('scales'), h('span', null, T('history.setup.caveat'))),
          h('div', { class: 'ns-go' }, r.playable
            ? Button({ label: T('history.setup.begin'), icon: 'play', variant: 'primary', size: 'lg', onClick: () => finish({ campaign: chosen }), attrs: { 'data-setup': 'begin' } })
            : h('div', { class: 'ns-locked' }, icon('lock'), h('span', null, T('history.setup.locked')), h('span', { class: 'ns-locked-why' }, T(`history.locked.${r.reason}`)))));
        detail.scrollTop = 0;
      };
      const card = (r) => {
        const b = h('button', { type: 'button', role: 'radio', class: ['ns-card', 'ns-card-era', !r.playable && 'is-locked', r.id === chosen && 'is-on'], 'aria-checked': String(r.id === chosen), dataset: { history: r.id, status: r.playable ? 'playable' : 'draft' },
          on: { click: () => { uiSound('ui.click'); chosen = r.id; for (const x of list.querySelectorAll('.ns-card')) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', String(x === b)); } fill(r.id); } } },
        h('span', { class: 'ns-year num' }, String(r.year)),
        h('span', { class: 'ns-card-text' }, h('b', null, tl(r.title)), h('span', null, r.playable ? tl(r.eraLabel) : T('history.setup.workshop'))),
        r.playable ? null : h('span', { class: 'ns-lock' }, icon('lock')));
        return b;
      };
      const open = rows.filter((r) => r.playable); const locked = rows.filter((r) => !r.playable);
      const list = h('div', { class: 'ns-list-col', role: 'radiogroup', 'aria-label': t('history.setup.title') },
        h('div', { class: 'ns-group kicker' }, T('history.setup.group.playable', { n: open.length })), open.map(card),
        h('div', { class: 'ns-group kicker' }, T('history.setup.group.workshop', { n: locked.length })), locked.map(card));
      layer.scope.add(arrowNav(list, '.ns-card', { keys: 'vertical' }));
      layer.body.replaceChildren(h('div', { class: 'ns-grid' }, list, detail));
      fill(chosen);
      queueMicrotask(() => list.querySelector('.is-on')?.focus({ preventScroll: true }));
    }
    draw();
  });
}
