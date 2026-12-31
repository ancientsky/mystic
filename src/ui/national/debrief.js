// After-action of the national campaigns. Taiwan Command: ending, record, objectives and chapters, the people, the
// real history behind the scenario. History: the verdict, "history and you" in three columns with the record's own
// range, counting basis and fact-check status, your chapter decisions, and what the people of that year lacked.
// Resolves 'title' | 'retry' | { campaign: { id, options } }.
import { eggSvg, hasEggArt } from '../campaign/egg-props.js';
import { CounterfactualBlock } from '../campaign/counterfactual.js';
import { h, T, on, trapFocus, animate } from '../kit/dom.js';
import { Button } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { LineChart } from '../kit/chart.js';
import { tl, t, fmtNum, fmtPct, fmtCompact, hasKey } from '../../i18n/index.js';
import { paragraphs } from '../campaign/present.js';
import { AbroadPage } from './abroad-page.js';

const host = () => document.getElementById('ui-root') || document.body;
const eggShelf = (m) => { const ids = (m.eggs || []).filter(hasEggArt); return ids.length ? h('div', { class: 'db-eggs', dataset: { debrief: 'eggs' } }, h('span', { class: 'db-eggs-label' }, T('taiwan.debrief.eggs')), ids.map((id) => h('span', { class: 'egg-item', dataset: { egg: id.slice(7) } }, eggSvg(id, 34)))) : null; };
const txt = (v) => (v && typeof v === 'object' ? tl(v) : typeof v === 'string' && hasKey(v) ? t(v) : String(v ?? ''));
const prose = (v, cls = 'db-prose') => (v && typeof v === 'object' ? paragraphs(v, cls) : h('div', { class: cls }, String(txt(v)).split(/\n{2,}/).filter(Boolean).map((p) => h('p', null, p))));
const big = (n) => (n == null || !Number.isFinite(n) ? '–' : Math.abs(n) < 1e6 ? fmtNum(Math.round(n)) : fmtCompact(n, 2));
const stat = (label, value, note) => h('div', { class: 'nd-stat' }, h('b', { class: 'num' }, value), h('span', null, label), note ? h('small', null, note) : null);
const toolName = (id) => { for (const k of [`sim.tech.${id}.name`, `sim.action.${id}.name`, `sim.nat.action.${id}.name`]) if (hasKey(k)) return t(k); return null; };

function chart(series, label) {
  if (!series || !Array.isArray(series.infections)) return null;
  const s = [];
  if (Array.isArray(series.counterfactual) && series.counterfactual.some((x) => x > 0)) s.push({ id: 'cf', label: t('national.debrief.curve.shadow'), data: series.counterfactual, color: '--chart-2', dash: true });
  s.push({ id: 'inf', label: t('national.debrief.curve.true'), data: series.infections, color: '--chart-1', area: true });
  if (Array.isArray(series.reported)) s.push({ id: 'rep', label: t('national.debrief.curve.reported'), data: series.reported, color: '--chart-3' });
  try {
    const c = LineChart({ series: s, label, height: 250, x0: 1, scale: 'log', scaleToggle: true, formatX: (x) => t('national.debrief.week', { n: x }) });
    return h('figure', { class: 'nd-chart' }, c.el, h('figcaption', null, T('national.debrief.curve.note')));
  } catch (e) { console.warn('[national] chart', e); return null; }
}
const caseRows = (cases) => (cases.length ? h('ul', { class: 'nd-rows' }, cases.map((c) => h('li', { dataset: { tone: c.tone || '' } }, icon('book'), h('span', null, txt(c.title) || c.id), h('span', { class: 'nd-rows-s' }, c.delegated ? t('national.debrief.case.delegated') : t('national.debrief.case.done', { grade: c.grade || '–', day: c.day }))))) : h('p', { class: 'hud-empty' }, T('national.debrief.case.none')));

// ------------------------------------------------------------------ Taiwan Command
/** Why the run stopped, in one plain line: the engine's trigger, and whether it came before the posting's term. */
const WHY = new Set(['timeout', 'catastrophe', 'collapse', 'ruin', 'fractured', 'split', 'mandate', 'eliminated', 'endemic', 'resigned', 'closed']);
function whyEnded(m) {
  if (!m.trigger) return null;
  const k = WHY.has(m.trigger) ? m.trigger : 'other'; const early = k !== 'timeout' && Number.isFinite(m.span) && m.days < m.span;
  return h('p', { class: 'nd-why', dataset: { debrief: 'why', trigger: k } }, icon('info'), h('span', null, early ? T('taiwan.why.early', { day: m.days, span: m.span }) : null, T(`taiwan.why.${k}`, { day: m.days, span: m.span })));
}
const TAIWAN = {
  abroad: (m) => AbroadPage(m.abroad, m),
  ending: (m) => h('div', { class: 'db-page db-ending' }, h('div', { class: 'db-kicker' }, T('taiwan.debrief.kicker', { day: m.days })), m.meme ? h('div', { class: 'db-noncanon', dataset: { debrief: 'noncanon' } }, h('b', null, T('taiwan.meme.badge')), m.memeDesc ? h('span', null, txt(m.memeDesc)) : null) : null, h('h1', { class: 'db-title' }, txt(m.title)), h('div', { class: 'db-rule', 'aria-hidden': 'true' }), whyEnded(m), prose(m.text), eggShelf(m),
    h('p', { class: 'nd-sub' }, `${txt(m.scenarioTitle)} · ${m.postingName ? txt(m.postingName) : t('taiwan.posting.central')}`)),
  record: (m) => {
    const s = m.stats;
    return h('div', { class: 'db-page nd-record' }, h('div', { class: 'db-kicker' }, T('taiwan.debrief.record.kicker')), h('h2', null, T('taiwan.debrief.record.title')),
      h('div', { class: 'nd-stats' },
        stat(t('national.debrief.deaths'), big(s.deaths), t('national.debrief.reported', { n: big(s.reportedDeaths) })),
        stat(t('national.debrief.infections'), big(s.infections), t('national.debrief.reported', { n: big(s.reportedCases) })),
        s.counterfactualDeaths != null ? stat(t('national.debrief.shadowDeaths'), big(s.counterfactualDeaths), t('national.debrief.shadowNote')) : null,
        stat(t('national.debrief.overload'), fmtNum(s.hospOverloadDays)), stat(t('national.debrief.trust'), fmtPct(s.trust, 0)), stat(t('national.debrief.economy'), fmtPct(s.economy, 0), t('national.debrief.economyNote')),
        ...(s.briefing ? [stat(t('sim.nat.sum.briefing.total'), fmtNum(s.briefing.total)), stat(t('sim.nat.sum.briefing.inPerson'), fmtNum(s.briefing.inPerson)), stat(t('sim.nat.sum.briefing.delegated'), fmtNum(s.briefing.delegated))] : [stat(t('national.debrief.briefings'), fmtNum(s.briefings), s.briefingsMissed ? t('national.debrief.briefingsMissed', { n: s.briefingsMissed }) : null)]), stat(t('national.debrief.vax'), fmtPct(s.vaxCoverage, 0)),
        m.grade ? stat(t('national.debrief.grade'), m.grade, m.score != null ? t('national.debrief.score', { n: m.score }) : null) : null),
      CounterfactualBlock(m.cf, { compact: true }),
      chart(m.series, t('taiwan.debrief.record.title')),
      h('div', { class: 'nd-meters' }, m.meters.map((x) => h('span', { class: 'chip' }, h('i', null, hasKey(`sim.nat.meter.${x.id}`) ? t(`sim.nat.meter.${x.id}`) : x.id), h('b', { class: 'num' }, String(x.value))))));
  },
  course: (m) => h('div', { class: 'db-page' }, h('div', { class: 'db-kicker' }, T('taiwan.debrief.course.kicker')), h('h2', null, T('taiwan.debrief.course.title')),
    h('div', { class: 'db-cols' },
      h('div', null, h('h3', null, T('national.status.objectives')),
        h('ul', { class: 'nd-rows' }, m.objectives.map((o) => h('li', { dataset: { status: o.status } }, icon(o.status === 'done' ? 'check' : 'close'), h('span', null, txt(o.text)), h('span', { class: 'nd-rows-s' }, t(`national.obj.${o.status}`))))),
        h('h3', { class: 'nd-gap' }, T('taiwan.debrief.course.acts')),
        h('ol', { class: 'nd-rows nd-acts' }, m.acts.map((a) => h('li', null, h('span', { class: 'num nd-rows-d' }, t('national.debrief.day', { n: a.day })), h('span', null, txt(a.name)))))),
      h('div', null, h('h3', null, T('national.debrief.cases')), caseRows(m.cases)))),
  people: (m) => h('div', { class: 'db-page' }, h('div', { class: 'db-kicker' }, T('taiwan.debrief.people.kicker')), h('h2', null, T('taiwan.debrief.people.title')),
    h('div', { class: 'db-fates' }, [...m.cast, ...m.counterparts].map((c) => h('article', { dataset: { outcome: c.outcome || '' } }, h('h3', null, txt(c.name)), c.role ? h('p', { class: 'nd-role' }, txt(c.role)) : null, h('p', null, txt(c.text))))),
    !m.cast.length && !m.counterparts.length ? h('p', { class: 'hud-empty' }, T('taiwan.debrief.people.none')) : null),
  real: (m) => h('div', { class: 'db-page' }, h('div', { class: 'db-kicker' }, T('taiwan.debrief.real.kicker')), h('h2', null, txt(m.history.title)), prose(m.history.text, 'db-prose nd-wide'), h('p', { class: 'db-real' }, T('taiwan.debrief.real.note'))),
};

// ------------------------------------------------------------------ History
function versus(m) {
  const c = m.compare; const H = c.history; const fc = m.factcheck.counts;
  const range = (lo, hi, v) => (Number.isFinite(lo) && Number.isFinite(hi) && lo !== hi ? `${big(lo)} – ${big(hi)}` : Number.isFinite(v) ? big(v) : null);
  const col = (id, head, deaths, deathsNote, cases, casesNote, days) => h('article', { class: 'nd-col', dataset: { col: id } }, h('h3', null, head),
    h('div', { class: 'nd-col-main' }, h('b', { class: 'num' }, deaths ?? t('history.versus.nofigure')), h('span', null, t('history.versus.deaths'))), deathsNote ? h('p', { class: 'nd-col-note' }, deathsNote) : null,
    h('div', { class: 'nd-col-row' }, h('span', null, t('history.versus.cases')), h('b', { class: 'num' }, cases ?? t('history.versus.nofigure'))), casesNote ? h('p', { class: 'nd-col-note' }, casesNote) : null,
    days != null ? h('div', { class: 'nd-col-row' }, h('span', null, t('history.versus.days')), h('b', { class: 'num' }, fmtNum(days))) : null);
  const hRange = range(H.low, H.high, H.deaths); const hCases = range(H.casesLow, H.casesHigh, H.cases);
  return h('div', { class: 'db-page nd-versus' }, h('div', { class: 'db-kicker' }, T('history.versus.kicker')), h('h2', null, T('history.versus.title')),
    h('div', { class: 'nd-cols' },
      col('history', t('history.versus.col.history', { year: m.year }), Number.isFinite(H.deaths) ? big(H.deaths) : null, hRange && hRange !== big(H.deaths) ? t('history.versus.range', { range: hRange }) : txt(m.record.deaths), Number.isFinite(H.cases) ? big(H.cases) : null, hCases && hCases !== big(H.cases) ? t('history.versus.range', { range: hCases }) : txt(m.record.cases), H.days),
      col('you', t('history.versus.col.you'), big(c.you.deaths), t('history.versus.youReported', { n: big(c.you.reportedDeaths) }), big(c.you.cases), t('history.versus.youReported', { n: big(c.you.reportedCases) }), c.you.days),
      col('shadow', t('history.versus.col.shadow'), c.shadow.deaths != null ? big(c.shadow.deaths) : null, t('history.versus.shadowNote'), c.shadow.cases != null ? big(c.shadow.cases) : null, null, null)),
    h('p', { class: 'nd-verdict', dataset: { verdict: m.lost ? 'lost' : m.verdict } }, icon('scales'), h('span', null, m.lost ? T('history.versus.verdict.lost', { day: m.days, span: m.span }) : T(`history.versus.verdict.${m.verdict}`))),
    h('div', { class: 'nd-caveats' },
      H.basisText || H.basis ? h('p', null, h('b', null, t('history.versus.basis')), ' ', h('span', null, txt(H.basisText || H.basis))) : null,
      m.record.uncertainty ? h('p', null, h('b', null, t('history.versus.uncertainty')), ' ', txt(m.record.uncertainty)) : null,
      h('p', null, h('b', null, t('history.versus.factcheck')), ' ', t('history.versus.factcheckCounts', { verified: fc.verified, secondary: fc.secondary, memory: fc.memory })),
      h('p', { class: 'nd-model' }, T('history.versus.model'))),
    CounterfactualBlock(m.cf),
    chart(m.series, t('history.versus.title')));
}
const HISTORY = {
  ending: (m) => h('div', { class: 'db-page db-ending' }, h('div', { class: 'db-kicker' }, T('history.debrief.kicker', { year: m.year, day: m.days })), h('h1', { class: 'db-title' }, m.named ? txt(m.named.title) : T(`history.end.${m.lost ? 'lost' : m.verdict}.title`)), h('div', { class: 'db-rule', 'aria-hidden': 'true' }),
    h('div', { class: 'db-prose' }, ...(m.named ? txt(m.named.text).split('\n\n').map((p) => h('p', null, p)) : [h('p', null, T(`history.end.${m.lost ? 'lost' : m.verdict}.text`))]), m.named?.coda ? h('p', { class: 'nd-sub' }, txt(m.named.coda)) : null, m.lost && m.engineTitle ? h('p', { class: 'nd-sub' }, txt(m.engineTitle)) : null),
    h('p', { class: 'nd-sub' }, `${txt(m.title)} · ${txt(m.eraLabel)}`)),
  versus,
  choices: (m) => h('div', { class: 'db-page' }, h('div', { class: 'db-kicker' }, T('history.debrief.choices.kicker')), h('h2', null, T('history.debrief.choices.title')),
    h('div', { class: 'db-cols' },
      h('div', null, h('h3', null, T('history.debrief.choices.yours')), m.choices.length ? h('ol', { class: 'nd-rows nd-acts' }, m.choices.map((c) => h('li', null, h('span', { class: 'num nd-rows-d' }, t('national.debrief.day', { n: c.day })), h('span', null, h('b', null, txt(c.title)), h('br'), txt(c.label))))) : h('p', { class: 'hud-empty' }, T('history.debrief.choices.none')),
        m.victory?.primary ? h('p', { class: 'db-real' }, h('b', null, t('history.debrief.goal')), ' ', txt(m.victory.primary)) : null),
      h('div', null, h('h3', null, T('national.debrief.cases')), caseRows(m.cases)))),
  sources: (m) => {
    const lacking = m.unavailable.map(toolName).filter(Boolean);
    return h('div', { class: 'db-page' }, h('div', { class: 'db-kicker' }, T('history.debrief.sources.kicker')), h('h2', null, T('history.debrief.sources.title')),
      h('div', { class: 'db-cols' },
        h('div', null, h('h3', null, T('history.debrief.lacking')), lacking.length ? h('div', { class: 'nd-meters' }, lacking.map((x) => h('span', { class: 'chip' }, icon('lock'), h('span', null, x)))) : h('p', { class: 'hud-empty' }, T('history.debrief.lackingNone')),
          m.eraNote ? prose(m.eraNote, 'cprose') : null, h('p', { class: 'db-real' }, T('history.debrief.closing')),
          h('h3', { class: 'nd-gap' }, T('history.debrief.sourcesList')), h('ul', { class: 'nd-sources' }, m.record.sources.map((s) => h('li', null, String(s))))),
        h('div', null, h('h3', null, T('history.debrief.factcheck', { n: m.factcheck.total })),
          h('ul', { class: 'nd-fc' }, m.factcheck.entries.slice(0, 30).map((f) => h('li', { dataset: { confidence: f.confidence } }, h('span', { class: 'tag' }, T(`history.fc.${f.confidence}`)), h('span', null, f.claimText ? txt(f.claimText) : String(f.claim || f.field || ''))))),
          h('p', { class: 'nd-model' }, T('history.debrief.factcheckNote')))));
  },
};

/** showNationalDebrief(app, model, { replay }) — replay: options for "run it again" ({ id, options }). */
export function showNationalDebrief(app, model, { replay } = {}) {
  return new Promise((resolve) => {
    const pages = model.kind === 'history' ? ['ending', 'versus', 'choices', 'sources', 'next'] : ['ending', ...(model.abroad ? ['abroad'] : []), 'record', 'course', 'people', ...(model.history ? ['real'] : []), 'next'];
    const P = model.kind === 'history' ? HISTORY : TAIWAN;
    let i = 0; let done = false;
    const body = h('div', { class: 'db-body' });
    const dots = h('ol', { class: 'db-dots', 'aria-hidden': 'true' }, pages.map(() => h('li')));
    const back = Button({ label: T('campaign.debrief.back'), variant: 'ghost', icon: 'chevronLeft', onClick: () => go(i - 1), attrs: { 'data-campaign-action': 'debrief-back' } });
    const next = Button({ label: T('campaign.continue'), variant: 'primary', iconEnd: 'chevronRight', onClick: () => go(i + 1), attrs: { 'data-campaign-action': 'debrief-next', 'data-autofocus': '' } });
    const layer = h('div', { class: 'debrief natdebrief', dataset: { campaign: 'debrief', kind: model.kind, tone: model.tone }, role: 'dialog', 'aria-modal': 'true', 'aria-label': T('campaign.debrief.label') },
      h('div', { class: 'db-frame', tabIndex: -1 }, body, h('footer', { class: 'db-foot' }, back, dots, next)));
    // shared ending pacing (styles/campaign-film.css): any click or key lets the player skip ahead
    const settle = () => layer.classList.add('is-settled'); layer.addEventListener('pointerdown', settle); layer.addEventListener('keydown', settle);
    const finish = (result) => { if (done) return; done = true; release(); offKey(); animate(layer, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).then(() => { layer.remove(); resolve(result); }); };
    const nk = model.nextKind || model.kind;
    const last = () => h('div', { class: 'db-page db-unlocks' }, h('div', { class: 'db-kicker' }, T(`${nk}.debrief.next.kicker`)), h('h2', null, T(`${nk}.debrief.next.title`)), h('p', { class: 'db-logline' }, T(`${nk}.debrief.next.text`)),
      h('div', { class: 'db-replays' },
        replay ? h('button', { type: 'button', class: 'db-replay is-fresh', dataset: { campaignAction: 'replay-same' }, on: { click: () => { uiSound('ui.click'); finish({ campaign: replay }); } } }, icon('refresh'), h('b', null, T('national.debrief.again')), h('span', null, T(`${nk}.debrief.again`))) : null,
        h('button', { type: 'button', class: 'db-replay', dataset: { campaignAction: 'replay-other' }, on: { click: () => { uiSound('ui.click'); finish({ campaign: { id: model.campaignId, options: {} } }); } } }, icon(model.kind === 'history' ? 'book' : 'shield'), h('b', null, T('national.debrief.other')), h('span', null, T(`${nk}.debrief.other`)))),
      h('div', { class: 'db-end' }, (typeof app.meta?.showResult === 'function' && hasKey('pace.ui.toResult')
        ? Button({ label: T('pace.ui.toResult'), variant: 'primary', iconEnd: 'chevronRight', onClick: () => finish('title'), attrs: { 'data-campaign-action': 'debrief-title', 'data-autofocus': '' } })
        : Button({ label: T('campaign.debrief.toTitle'), variant: 'secondary', icon: 'home', onClick: () => finish('title'), attrs: { 'data-campaign-action': 'debrief-title' } }))));
    function go(n) {
      if (n >= pages.length) { finish('title'); return; }
      i = Math.max(0, n);
      const id = pages[i];
      let page;
      try { page = id === 'next' ? last() : P[id](model); } catch (e) { console.error('[national] debrief page', id, e); page = h('div', { class: 'db-page' }, h('p', { class: 'hud-empty' }, T('national.debrief.pageError'))); }
      body.replaceChildren(page);
      body.scrollTop = 0;
      [...dots.children].forEach((d, k) => d.classList.toggle('is-on', k === i));
      back.el.hidden = i === 0; next.el.hidden = id === 'next';
      layer.dataset.page = id;
      animate(body, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, fill: 'both' });
      (id === 'next' ? body.querySelector('button') : next.el)?.focus({ preventScroll: true });
    }
    host().append(layer);
    const release = trapFocus(layer.firstChild, { initial: next.el });
    const offKey = on(window, 'keydown', (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
      if (ev.target.closest?.('button, [role="radio"], select, input, canvas')) return;
      if (ev.key === 'ArrowRight') { ev.preventDefault(); if (pages[i] !== 'next') go(i + 1); } else if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(i - 1); }
    }, true);
    try { app.ui.toasts?.clear?.(); } catch { /* optional */ }
    try { app.ui.letterbox(false); app.audio.setMusicState?.({ mood: model.tone === 'triumphant' ? 'hope' : model.tone === 'catastrophic' || model.tone === 'grim' ? 'elegy' : 'briefing', intensity: 0.35 }); } catch { /* optional */ }
    animate(layer, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: 'both' });
    go(0);
  });
}

/** The orders card that closes the cold open: who you are, what is asked, what you lack. */
export function ordersBody(model) {
  if (model.kind === 'history') {
    const c = model.campaign; const lacking = (c.eraRules?.unavailable || []).map(toolName).filter(Boolean);
    return [
      h('p', { class: 'nd-orders-lead' }, T('history.orders.lead', { year: c.era.year })),
      c.victory?.primary ? h('div', { class: 'nd-orders-goal' }, icon('target'), h('span', null, txt(c.victory.primary))) : null,
      Array.isArray(c.victory?.secondary) ? h('ul', { class: 'ns-list is-obj' }, c.victory.secondary.map((x) => h('li', null, txt(x)))) : null,
      lacking.length ? h('div', null, h('h3', { class: 'kicker' }, T('history.debrief.lacking')), h('div', { class: 'nd-meters' }, lacking.map((x) => h('span', { class: 'chip' }, icon('lock'), h('span', null, x))))) : null,
      c.eraRules?.note ? paragraphs(c.eraRules.note) : null,
      h('p', { class: 'ns-note' }, icon('scales'), h('span', null, T('history.setup.caveat'))),
    ];
  }
  const s = model.scenario;
  return [
    h('p', { class: 'nd-orders-lead' }, T(model.posting === 'central' ? 'taiwan.orders.central' : 'taiwan.orders.regional', { posting: model.profile ? txt(model.profile.name) : '' })),
    h('h3', { class: 'kicker' }, T('national.status.objectives')),
    h('ul', { class: 'ns-list is-obj' }, s.objectives.map((o) => h('li', null, txt(o.text)))),
    h('p', { class: 'ns-note' }, icon('megaphone'), h('span', null, T('taiwan.orders.briefing'))),
    h('p', { class: 'ns-note' }, icon('info'), h('span', null, T('taiwan.orders.table'))),
  ];
}
