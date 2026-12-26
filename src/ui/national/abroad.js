// Browser-side screens of 「境外起源」 Origin Abroad: the three-step picker (country → scenario → desk), the orders
// card, the ending abroad, the HANDOFF card ("it is on its way") and the arrival card in Taipei.
// Safe DOM only (kit h()); fully keyboard operable; every string through i18n or the packs' trilingual text.
import { h, T, arrowNav } from '../kit/dom.js';
import { Button } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { tl, t, hasKey, onLangChange } from '../../i18n/index.js';
import { card, paragraphs } from '../campaign/present.js';
import { Layer } from './setup.js';
import { HandoffNumbers, HandoffNotes } from './abroad-page.js';

const stars = (n) => h('span', { class: 'ns-stars', 'aria-label': t('abroad.setup.difficulty', { n }) }, Array.from({ length: 5 }, (_, i) => h('i', { class: i < n ? 'is-on' : null, 'aria-hidden': 'true' })));
const fact = (ic, node) => h('span', null, icon(ic), h('span', null, node));
const govName = (id) => (hasKey(`sim.gov.model.${id}.name`) ? t(`sim.gov.model.${id}.name`) : id);

/**
 * Country → scenario → desk. data: the catalogue module (AB_COUNTRIES, loadCountry). Resolves { scenario, desk } | null.
 */
export function runAbroadSetup(app, { data, initial = {} }) {
  return new Promise((resolve) => {
    let step = 0; let cc = data.AB_COUNTRY[initial.cc] ? initial.cc : data.AB_COUNTRIES[0].cc; let pack = null; let scenarioId = null; let deskId = null; let done = false; let busy = false;
    const finish = async (value) => { if (done) return; done = true; offLang(); await layer.close(); resolve(value); };
    const back = () => { if (busy) return; if (step === 0) finish(null); else { step--; draw(); } };
    const layer = Layer({ kind: 'abroad', onBack: back });
    const offLang = onLangChange(() => draw());
    const fly = (lat, lon, distance = 2.4) => { try { app.renderer?.flyTo?.({ lat, lon, distance, seconds: app.settings.isReducedMotion?.() ? 0.01 : 1.6 }); } catch { /* cosmetic */ } };
    const steps = () => h('ol', { class: 'ab-steps', 'aria-hidden': 'true' }, ['country', 'scenario', 'desk'].map((id, i) => h('li', { class: [i === step && 'is-on', i < step && 'is-done'] }, T(`abroad.setup.step.${id}`))));

    /** One step: a radio list on the left, the detail of the chosen row on the right. */
    function pane({ rows, chosen, label, row, detail, onPick, go }) {
      const aside = h('aside', { class: 'ns-detail panel', 'aria-live': 'polite' });
      const fill = (id) => { aside.replaceChildren(...detail(rows.find((r) => r.id === id)).filter(Boolean), h('div', { class: 'ns-go' }, go())); aside.scrollTop = 0; };
      const list = h('div', { class: 'ns-list-col', role: 'radiogroup', 'aria-label': label }, rows.map((r) => {
        const b = h('button', { type: 'button', role: 'radio', class: ['ns-card', r.id === chosen && 'is-on'], 'aria-checked': String(r.id === chosen), dataset: { abroad: r.id },
          on: { click: () => { uiSound('ui.click'); onPick(r.id); for (const x of list.querySelectorAll('.ns-card')) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', String(x === b)); } fill(r.id); } } }, ...row(r));
        return b;
      }));
      layer.scope.add(arrowNav(list, '.ns-card', { keys: 'vertical' }));
      layer.body.replaceChildren(h('div', { class: 'ab-setup' }, steps(), h('div', { class: 'ns-grid' }, list, aside)));
      fill(chosen);
      queueMicrotask(() => list.querySelector('.is-on')?.focus({ preventScroll: true }));
    }

    async function toScenarios() {
      if (busy) return; busy = true;
      try { pack = await data.loadCountry(cc); } catch (e) { console.error('[abroad] country pack', e); busy = false; return; }
      busy = false; if (done) return;
      scenarioId = pack.scenarios.find((s) => s.id === scenarioId)?.id || pack.scenarios[0].id; step = 1; draw();
    }
    function draw() {
      if (done) return;
      if (step === 0) {
        layer.head(T('abroad.setup.kicker'), T('abroad.setup.country.title'), T('abroad.setup.fiction'));
        const rows = data.AB_COUNTRIES.map((c) => ({ ...c, id: c.cc }));
        const c0 = data.AB_COUNTRY[cc]; fly(c0.lat, c0.lon, 2.7);
        pane({ rows, chosen: cc, label: t('abroad.setup.country.title'),
          row: (c) => [h('span', { class: 'ns-card-icon' }, icon('globe')), h('span', { class: 'ns-card-text' }, h('b', null, tl(c.name)), h('span', null, `${govName(c.governance)} · ${t('abroad.setup.count', { n: c.scenarios })}`))],
          onPick: (id) => { cc = id; pack = null; scenarioId = null; deskId = null; const c = data.AB_COUNTRY[id]; fly(c.lat, c.lon, 2.7); },
          detail: (c) => [h('div', { class: 'kicker' }, T('abroad.setup.governance')), h('h2', { class: 'ns-detail-title' }, tl(c.name)), h('p', { class: 'ns-detail-tag' }, govName(c.governance)),
            h('p', { class: 'ab-gov' }, T(`abroad.gov.${c.governance}`)), h('div', { class: 'ns-facts' }, fact('book', T('abroad.setup.count', { n: c.scenarios })))],
          go: () => Button({ label: T('campaign.continue'), iconEnd: 'chevronRight', variant: 'primary', size: 'lg', onClick: () => { uiSound('ui.click'); toScenarios(); }, attrs: { 'data-setup': 'next' } }) });
        return;
      }
      const c = data.AB_COUNTRY[cc];
      if (step === 1) {
        layer.head(T('abroad.setup.kicker'), T('abroad.setup.scenario.title', { country: c.name }), pack.command ? tl(pack.command) : '');
        const showPlace = (id) => { const s = pack.scenarios.find((x) => x.id === id); if (s) fly(s.place.lat, s.place.lon, 2.0); };
        showPlace(scenarioId);
        pane({ rows: pack.scenarios, chosen: scenarioId, label: t('abroad.setup.step.scenario'),
          row: (s) => [h('span', { class: 'ns-year num' }, String(s.year)), h('span', { class: 'ns-card-text' }, h('b', null, tl(s.title)), h('span', null, tl(s.tagline)))],
          onPick: (id) => { scenarioId = id; deskId = null; showPlace(id); },
          detail: (s) => [h('div', { class: 'kicker' }, tl(s.place.name)), h('h2', { class: 'ns-detail-title' }, tl(s.title)), h('p', { class: 'ns-detail-tag' }, tl(s.tagline)),
            h('div', { class: 'ns-facts' }, fact('clock', T(s.weekly ? 'abroad.setup.weeks' : 'abroad.setup.days', { n: s.span })), h('span', null, stars(s.difficulty || 3)), s.cases.length ? fact('book', `${t('abroad.cf.kicker')} × ${s.cases.length}`) : null),
            paragraphs(s.synopsis),
            h('dl', { class: 'ab-facts' },
              h('dt', null, T('abroad.setup.agent')), h('dd', null, tl(s.pathogen.name)),
              h('dt', null, T('abroad.setup.route')), h('dd', null, tl(s.route.title)),
              s.taiwan.note ? h('dt', null, T('abroad.setup.then')) : null, s.taiwan.note ? h('dd', null, tl(s.taiwan.note)) : null),
            s.pathogen.note ? h('p', { class: 'ns-note' }, icon('info'), h('span', null, tl(s.pathogen.note))) : null],
          go: () => Button({ label: T('campaign.continue'), iconEnd: 'chevronRight', variant: 'primary', size: 'lg', onClick: () => { uiSound('ui.click'); const s = pack.scenarios.find((x) => x.id === scenarioId); deskId = s.desks.find((d) => d.id === deskId)?.id || s.desks[0].id; step = 2; draw(); }, attrs: { 'data-setup': 'next' } }) });
        return;
      }
      const s = pack.scenarios.find((x) => x.id === scenarioId);
      layer.head(T('abroad.setup.kicker'), T('abroad.setup.desk.title'), T('abroad.setup.deskNote'));
      pane({ rows: s.desks, chosen: deskId, label: t('abroad.setup.step.desk'),
        row: (d) => [h('span', { class: 'ns-card-icon' }, icon(d.level === 'local' ? 'users' : d.level === 'regional' ? 'flag' : 'shield')), h('span', { class: 'ns-card-text' }, h('b', null, tl(d.name)), h('span', null, T(`abroad.setup.level.${d.level || 'national'}`)))],
        onPick: (id) => { deskId = id; },
        detail: (d) => [h('div', { class: 'kicker' }, T(`abroad.setup.level.${d.level || 'national'}`)), h('h2', { class: 'ns-detail-title' }, tl(d.name)), d.institution ? h('p', { class: 'ns-detail-tag' }, tl(d.institution)) : null,
          d.role ? paragraphs(d.role) : null, h('p', { class: 'ns-note' }, icon('target'), h('span', null, T(`abroad.setup.bonus.${d.level || 'national'}`))),
          h('p', { class: 'ns-note' }, icon('plane'), h('span', null, T('abroad.orders.taiwan')))],
        go: () => Button({ label: T('abroad.setup.start'), icon: 'play', variant: 'primary', size: 'lg', onClick: () => finish({ scenario: scenarioId, desk: deskId }), attrs: { 'data-setup': 'begin' } }) });
    }
    draw();
  });
}

/** The card that closes the cold open: who you are here, what you watch, and that Taiwan comes next. */
export function showOrders(app, model) {
  const s = model.scenario;
  return card(app, { kicker: T('abroad.orders.kicker'), title: T('abroad.orders.title'), size: 'lg', class: 'nd-orders', actions: [{ id: 'ok', labelKey: 'abroad.orders.begin', primary: true, icon: 'play' }], body: [
    h('p', { class: 'nd-orders-lead' }, T('abroad.orders.lead', { desk: model.desk.name, days: s.weekly ? t('abroad.orders.weeks', { n: s.span }) : t('abroad.orders.days', { n: s.span }) })),
    model.desk.role ? paragraphs(model.desk.role) : null,
    s.objectives.length ? h('ul', { class: 'ns-list is-obj' }, s.objectives.map((o) => h('li', null, tl(o.text)))) : null,
    h('h3', { class: 'kicker' }, T('abroad.orders.gauges')),
    h('div', { class: 'nd-meters' }, s.meters.map((m) => h('span', { class: 'chip' }, h('i', null, tl(m.name)), h('b', { class: 'num' }, String(Math.round(m.init)))))),
    h('p', { class: 'ns-note' }, icon('flag'), h('span', null, `${t('abroad.setup.governance')}: ${govName(model.country.governance)}. ${t(`abroad.gov.${model.country.governance}`)}`)),
    h('p', { class: 'ns-note' }, icon('plane'), h('span', null, T('abroad.orders.taiwan'))),
  ] });
}

/** How it ended in the other country. */
export function showEndingAbroad(app, hv) {
  const r = hv.record;
  return card(app, { kicker: T('abroad.debrief.abroadEnding'), title: hv.ending.title, size: 'lg', class: 'ab-card', tone: hv.ending.tone === 'grim' || hv.ending.tone === 'catastrophic' ? 'bad' : undefined,
    actions: [{ id: 'ok', labelKey: 'abroad.end.continue', primary: true, icon: 'chevronRight' }], body: [
      paragraphs(hv.ending.text),
      h('p', { class: 'ns-note' }, icon('clock'), h('span', null, T('abroad.debrief.record', { days: r.days, cases: r.reportedCases, deaths: r.deaths, decisions: r.decisions }))),
      hv.meters.length ? h('div', { class: 'nd-meters' }, hv.meters.map((x) => h('span', { class: 'chip' }, h('i', null, x.name ? tl(x.name) : x.id), h('b', { class: 'num' }, String(x.value))))) : null,
    ] });
}

/** Taiwan county names without waiting for the Taiwan world: loads the table in the background. */
export function countyNamer(app) {
  let names = null;
  import('../../campaign/taiwan/world.js').then((W) => W.taiwanWorldFor(app)).then((hit) => { names = Object.fromEntries(hit.tw.nodes.map((n) => [n.id, n.name])); }).catch(() => {});
  return (id) => (names?.[id] ? tl(names[id]) : String(id).replace(/^TW-/, ''));
}

/** "It is on its way": the route, why Taiwan, what Taiwan knows and why — the player's own decisions, with numbers. */
export function showHandoff(app, hv, { countyName = (id) => id } = {}) {
  const unknown = hv.unknown.filter((u) => hasKey(`abroad.unknown.${u}`)).map((u) => t(`abroad.unknown.${u}`));
  return card(app, { kicker: T('abroad.handoff.kicker'), title: hv.route.title, size: 'lg', class: 'ab-card ab-handoff', actions: [{ id: 'go', labelKey: 'abroad.handoff.go', primary: true, icon: 'plane' }], body: [
    h('div', { dataset: { abroad: 'handoff' } },
      h('h3', { class: 'kicker' }, T('abroad.handoff.route')), paragraphs(hv.route.text),
      hv.route.why ? h('div', null, h('h3', { class: 'kicker' }, T('abroad.handoff.why')), paragraphs(hv.route.why)) : null,
      h('h3', { class: 'kicker' }, T('abroad.handoff.knows')),
      hv.ending.taiwan ? paragraphs(hv.ending.taiwan) : null,
      HandoffNumbers(hv),
      h('dl', { class: 'ab-facts' },
        h('dt', null, T('abroad.handoff.entry')), h('dd', null, [hv.route.port ? tl(hv.route.port) : null, ...hv.entries.map((e) => `${countyName(e.county)} × ${e.n}`)].filter(Boolean).join(' · ')),
        hv.variantName ? h('dt', null, T('abroad.handoff.variant')) : null, hv.variantName ? h('dd', null, tl(hv.variantName)) : null),
      unknown.length ? h('p', { class: 'ns-note' }, icon('search'), h('span', null, T('abroad.handoff.unknown', { list: unknown.join(t('ui.listSep')) }))) : null,
      h('h3', { class: 'kicker' }, T('abroad.handoff.because')), HandoffNotes(hv)),
  ] });
}

/** Taipei: the first card of Phase 2. */
export function showArrival(app, hv) {
  return card(app, { kicker: T('abroad.handoff.ruleset'), title: T('abroad.arrive.title'), size: 'lg', class: 'ab-card', actions: [{ id: 'ok', labelKey: 'abroad.arrive.begin', primary: true, icon: 'play' }], body: [
    h('p', { class: 'nd-orders-lead' }, T('abroad.arrive.lead', { country: hv.country })),
    hv.twNote ? paragraphs(hv.twNote) : null,
    HandoffNumbers(hv),
    hv.ending.taiwan ? paragraphs(hv.ending.taiwan) : null,
  ] });
}
