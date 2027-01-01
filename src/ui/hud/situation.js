// Left column: the epidemiological picture as surveillance sees it — epi curve with projection fan, key estimates
// with their intervals, top affected countries, the 7-1-7 tracker and the variant tracker.
import { h, T, t, icon, txt, cls, data, fmtNum, fmtPct, fmtCompact, big, dateOf, clamp01, countryName, countryNameCi, getLang, setKids, addKids } from './util.js';
import { Plot, projection, growthRates } from './charts.js';
import { Segmented } from '../kit/controls.js';
import { createScope } from '../kit/dom.js';
import { tooltip } from '../kit/overlay.js';
import { uiSound } from '../kit/sound.js';
import { fmtDate } from '../../i18n/index.js';

const ROWS = 10;
const TABS = ['countries', 'seven', 'variants'];

export function Situation(ctx) {
  const { world, game } = ctx; const scope = createScope();
  let metric = 'cases'; let scale = 'linear'; let tab = 'countries'; let view = null; let listSig = ''; let varSig = '';

  // ---- header
  const title = h('h2', { class: 'sit-title' }); const sub = h('div', { class: 'sit-sub' });
  const head = h('header', { class: 'sit-head' }, h('div', { class: 'kicker' }, T('hud.sit.kicker')), title, sub);

  // ---- chart
  const plot = scope.use(Plot({ label: T('hud.sit.chart'), cls: 'sit-plot' }));
  const metricSeg = scope.use(Segmented({ label: T('hud.sit.metric'), class: 'segmented-sm', value: metric, options: [{ value: 'cases', label: T('hud.sit.cases') }, { value: 'deaths', label: T('hud.sit.deaths') }], onChange: (v) => { metric = v; drawChart(); } }));
  const scaleSeg = scope.use(Segmented({ label: T('hud.sit.scale'), class: 'segmented-sm', value: scale, options: [{ value: 'linear', label: T('hud.sit.linear') }, { value: 'log', label: T('hud.sit.log') }], onChange: (v) => { scale = v; drawChart(); } }));
  const chartNote = h('div', { class: 'sit-note' });
  const chart = h('section', { class: 'sit-chart', dataset: { hud: 'epi-chart' } }, h('div', { class: 'sit-chart-head' }, metricSeg, scaleSeg), plot, chartNote);

  function drawChart() {
    if (!view) return;
    const hst = view.history; const src = metric === 'cases' ? hst.repCases : hst.repDeaths;
    const x = []; const y = [];
    for (let i = 0; i < hst.days.length; i++) { x.push(hst.days[i]); y.push(src[i] / Math.max(1, hst.width[i])); }
    const g = view.global; const level = (metric === 'cases' ? g.newCases7 : g.newDeaths7) / 7;
    const rates = growthRates(view); const series = [{ name: T(metric === 'cases' ? 'hud.sit.casesDaily' : 'hud.sit.deathsDaily'), x, y, color: metric === 'cases' ? '--chart-1' : '--chart-4', fill: 0.26, width: 1.7 }];
    const bands = []; const vlines = [];
    if (rates && level > 0) {
      const pr = projection({ day: view.day, level, g: rates });
      bands.push({ x: pr.x, lo: pr.lo, hi: pr.hi, color: '--chart-2', alpha: 0.2 });
      series.push({ name: T('hud.sit.projection'), x: pr.x, y: pr.est, color: '--chart-2', dash: [4, 3], width: 1.3 });
      vlines.push({ x: view.day, color: '--ink-3' });
    }
    const p = view.global.pheic; if (p.declaredDay >= 0 && view.terms?.pheic?.key !== null) vlines.push({ x: p.declaredDay, color: '--amber', label: 'PHEIC' });
    plot.draw({ series, bands, vlines, log: scale === 'log', xMin: Math.max(0, (view.sevenOneSeven.detected ?? 0) - 6), fmtX: (d) => fmtDate(d, view.startISO), fmtY: (v) => (v < 10 ? fmtNum(v, 1) : fmtCompact(v, 1)), empty: T(g.detected ? 'hud.sit.noData' : 'hud.sit.empty') });
    txt(chartNote, t(rates && level > 0 ? 'hud.sit.noteFan' : 'hud.sit.note'));
  }

  // ---- stat tiles
  function Tile(id) {
    const value = h('div', { class: 'tile-value num' }); const note = h('div', { class: 'tile-note num' }); const label = h('div', { class: 'tile-label' }, T(`hud.sit.${id}`));
    return { el: h('div', { class: 'tile', dataset: { tile: id } }, label, value, note), value, note, label };
  }
  /** CFR is short on the tile; its name, and whose deaths over whose cases, are said in full to a screen reader and on a tap or hover. */
  function CfrTile() { const x = Tile('cfr'); x.label.setAttribute('aria-hidden', 'true'); x.el.prepend(h('span', { class: 'sr-only' }, T('hud.sit.cfrFull'))); tooltip(x.el, T('hud.sit.cfrFull')); return x; }
  const tiles = { rt: Tile('rt'), doubling: Tile('doubling'), cfr: CfrTile(), cases7: Tile('cases7'), deaths7: Tile('deaths7'), countries: Tile('countries') };
  const rtBand = h('span', { class: 'ci-band' }); const rtMark = h('span', { class: 'ci-mark' });
  addKids(tiles.rt.el, h('div', { class: 'ci', 'aria-hidden': 'true' }, h('span', { class: 'ci-one' }), rtBand, rtMark));
  const stats = h('section', { class: 'sit-stats', dataset: { hud: 'estimates' } }, Object.values(tiles).map((x) => x.el));

  // ---- tabs
  const tabBtns = TABS.map((id) => h('button', { type: 'button', role: 'tab', class: 'mini-tab', dataset: { tab: id }, on: { click: () => { uiSound('ui.click'); setTab(id); } } }, T(`hud.sit.tab.${id}`)));
  const rows = Array.from({ length: ROWS }, (_, i) => {
    const name = h('span', { class: 'cl-name' }); const val = h('span', { class: 'cl-val num' }); const trend = h('span', { class: 'cl-trend', 'aria-hidden': 'true' }); const bar = h('span', { class: 'cl-bar' });
    const el = h('button', { type: 'button', class: 'cl-row', hidden: true, on: { click: () => { const id = el.dataset.id; if (id) { uiSound('ui.click'); game.select(id, { fly: true }); } } } }, h('span', { class: 'cl-rank num' }, String(i + 1)), name, trend, val, bar);
    return { el, name, val, trend, bar };
  });
  const listEmpty = h('p', { class: 'hud-empty' });
  const paneCountries = h('div', { class: 'sit-pane', dataset: { hud: 'countries' } }, h('div', { class: 'cl-head' }, h('span', null, T('hud.sit.col.country')), h('span', null, T('hud.sit.col.week'))), rows.map((r) => r.el), listEmpty);
  // 7-1-7
  const step = (id) => { const st = h('span', { class: 'seven-state num' }); const el = h('div', { class: 'seven-step', dataset: { state: 'wait' } }, h('span', { class: 'seven-n num' }, id === 'notify' ? '1' : '7'), h('div', null, h('div', { class: 'seven-name' }, T(`hud.seven.${id}`)), st)); return { el, st }; };
  const seven = { detect: step('detect'), notify: step('notify'), respond: step('respond') };
  const checks = ['team', 'lab', 'comms', 'coord'].map((id) => { const el = h('li', { class: 'seven-check' }, h('span', { class: 'seven-box' }, icon('check')), T(`hud.seven.chk.${id}`)); return { id, el }; });
  const paneSeven = h('div', { class: 'sit-pane', hidden: true }, h('p', { class: 'pane-intro' }, T('hud.seven.intro')), h('p', { class: 'pane-intro' }, T('hud.seven.formal')), h('p', { class: 'pane-intro' }, T('hud.seven.game')), h('div', { class: 'seven-steps' }, seven.detect.el, seven.notify.el, seven.respond.el), h('ul', { class: 'seven-checks' }, checks.map((c) => c.el)));
  const paneVariants = h('div', { class: 'sit-pane', hidden: true });
  const panes = { countries: paneCountries, seven: paneSeven, variants: paneVariants };
  function setTab(id) { tab = id; for (const b of tabBtns) b.setAttribute('aria-selected', String(b.dataset.tab === id)); for (const k of TABS) panes[k].hidden = k !== id; if (view) updateTab(view); }
  setTab(tab);

  const el = h('aside', { class: 'hud-left panel', dataset: { hud: 'situation' }, 'aria-label': T('hud.sit.kicker') }, head, chart, stats,
    h('div', { class: 'mini-tabs', role: 'tablist' }, tabBtns), paneCountries, paneSeven, paneVariants);

  function updateTab(v) {
    if (tab === 'countries') {
      const list = v.countries.filter((c) => c.repCases > 0 || c.status === 'rumour').sort((a, b) => b.newCases7 - a.newCases7 || b.repCases - a.repCases).slice(0, ROWS);
      const max = Math.max(1, list[0]?.newCases7 || 1);
      for (let i = 0; i < ROWS; i++) {
        const r = rows[i]; const c = list[i];
        if (!c) { if (!r.el.hidden) r.el.hidden = true; continue; }
        if (r.el.hidden) r.el.hidden = false;
        if (r.el.dataset.id !== c.id || r.__lang !== getLang()) { r.el.dataset.id = c.id; r.__lang = getLang(); txt(r.name, countryName(world, c.id)); }
        txt(r.val, c.status === 'rumour' ? t('sim.status.rumour') : big(c.newCases7));
        data(r.trend, 'dir', c.trend > 0 ? 'up' : c.trend < 0 ? 'down' : 'flat'); data(r.el, 'status', c.status);
        const p = Math.round(clamp01(Math.sqrt(c.newCases7 / max)) * 100); if (r.__p !== p) { r.__p = p; r.bar.style.transform = `scaleX(${p / 100})`; }
        cls(r.el, 'is-selected', game.selected() === c.id);
      }
      const s = `${getLang()}${list.length}${v.global.detected}`;
      if (s !== listSig) { listSig = s; listEmpty.hidden = list.length > 0; txt(listEmpty, list.length ? '' : t('hud.sit.noCountries')); }
    } else if (tab === 'seven') {
      const s = v.sevenOneSeven; const since = s.detected != null ? v.day - s.detected : null;
      data(seven.detect.el, 'state', s.detected != null ? 'done' : 'wait'); txt(seven.detect.st, s.detected != null ? dateOf(v, s.detected) : t('hud.seven.waiting'));
      data(seven.notify.el, 'state', s.notified != null ? (s.notifyDays <= 1 ? 'done' : 'late') : s.detected != null ? (since > 1 ? 'late' : 'run') : 'wait');
      txt(seven.notify.st, s.notified != null ? t('hud.seven.days', { n: s.notifyDays }) : s.detected != null ? t('hud.seven.running', { n: since }) : t('hud.seven.waiting'));
      data(seven.respond.el, 'state', s.responded != null ? (s.respondDays <= 7 ? 'done' : 'late') : s.detected != null ? (since > 7 ? 'late' : 'run') : 'wait');
      txt(seven.respond.st, s.responded != null ? t('hud.seven.days', { n: s.respondDays }) : s.detected != null ? t('hud.seven.running', { n: since }) : t('hud.seven.waiting'));
      for (const c of checks) cls(c.el, 'is-done', !!s.checklist[c.id]);
    } else {
      const list = v.strains.filter((s) => s.id > 0);
      const s = `${getLang()}${list.map((x) => `${x.id}${x.transmissibility}${x.immuneEscape}${x.severity}`).join()}${v.surveillance.genomics.level}`;
      if (s === varSig) return; varSig = s;
      const attr = (k, val, f) => h('div', { class: 'var-attr' }, h('span', null, T(`hud.var.${k}`)), h('b', { class: 'num' }, val == null ? T('hud.var.pending') : f(val)));
      setKids(paneVariants, ...(list.length ? list.map((x) => h('article', { class: 'var-card' },
        h('header', null, icon('dna'), h('b', null, T('hud.var.name', { n: x.id })), h('span', { class: 'var-where' }, T(() => `${countryName(world, x.country)} · ${dateOf(view, x.detectedDay)}`))),
        h('div', { class: 'var-attrs' }, attr('trans', x.transmissibility, (n) => `×${fmtNum(n, 2)}`), attr('escape', x.immuneEscape, (n) => fmtPct(n, 0)), attr('sev', x.severity, (n) => `×${fmtNum(n, 2)}`))))
        : [h('p', { class: 'hud-empty' }, T(v.surveillance.genomics.level > 0 ? 'hud.var.none' : 'hud.var.blind'))]));
    }
  }

  function update(v) {
    view = v;
    const p = v.pathogen;
    txt(title, p.nameKey ? t(p.nameKey) : t(v.global.detected ? 'sim.pathogen.unknown' : 'hud.sit.quiet'));
    txt(sub, p.syndromeKey ? `${t(v.scenario.nameKey)} · ${t(p.syndromeKey)}` : t(v.scenario.nameKey));
    const g = v.global;
    // R_t
    if (g.rt) {
      txt(tiles.rt.value, fmtNum(g.rt.est, 2)); txt(tiles.rt.note, `${fmtNum(g.rt.lo, 2)}–${fmtNum(g.rt.hi, 2)}`);
      data(tiles.rt.el, 'tone', g.rt.est > 1.05 ? (g.rt.est > 1.5 ? 'red' : 'amber') : g.rt.est < 0.95 ? 'green' : 'cyan');
      const X = (r) => clamp01(r / 3) * 100; rtBand.style.left = `${X(g.rt.lo)}%`; rtBand.style.width = `${Math.max(1.5, X(g.rt.hi) - X(g.rt.lo))}%`; rtMark.style.left = `${X(g.rt.est)}%`;
      cls(tiles.rt.el, 'has-ci', true);
    } else { txt(tiles.rt.value, '—'); txt(tiles.rt.note, t('hud.sit.unknown')); data(tiles.rt.el, 'tone', null); cls(tiles.rt.el, 'has-ci', false); }
    // doubling / halving
    if (g.doubling) {
      const neg = g.doubling.est < 0; const lo = Math.abs(g.doubling.lo); const hi = Math.abs(g.doubling.hi);
      txt(tiles.doubling.label, t(neg ? 'hud.sit.halving' : 'hud.sit.doubling'));
      txt(tiles.doubling.value, t('hud.sit.days', { n: fmtNum(Math.abs(g.doubling.est), Math.abs(g.doubling.est) < 10 ? 1 : 0) }));
      txt(tiles.doubling.note, `${fmtNum(Math.min(lo, hi), 0)}–${fmtNum(Math.max(lo, hi), 0)}`); data(tiles.doubling.el, 'tone', neg ? 'green' : g.doubling.est < 10 ? 'red' : 'amber');
    } else { txt(tiles.doubling.label, t('hud.sit.doubling')); txt(tiles.doubling.value, '—'); txt(tiles.doubling.note, t(g.detected ? 'hud.sit.stable' : 'hud.sit.unknown')); data(tiles.doubling.el, 'tone', null); }
    if (g.cfr) { txt(tiles.cfr.value, fmtPct(g.cfr.est, g.cfr.est < 0.1 ? 1 : 0)); txt(tiles.cfr.note, `${fmtPct(g.cfr.lo, 1)}–${fmtPct(g.cfr.hi, 1)}`); } else { txt(tiles.cfr.value, '—'); txt(tiles.cfr.note, t('hud.sit.unknown')); }
    txt(tiles.cases7.value, g.detected ? big(g.newCases7) : '—'); txt(tiles.cases7.note, t('hud.sit.total', { n: big(g.repCases) }));
    txt(tiles.deaths7.value, g.detected ? big(g.newDeaths7) : '—'); txt(tiles.deaths7.note, t('hud.sit.total', { n: big(g.repDeaths) }));
    txt(tiles.countries.value, fmtNum(g.countriesAffected)); txt(tiles.countries.note, t('hud.sit.overloaded', { n: g.hospitalsOverloaded })); data(tiles.countries.el, 'tone', g.hospitalsOverloaded > 0 ? 'red' : null);
    drawChart(); updateTab(v);
  }

  return { el, update, redraw: () => plot.redraw(), showTab: setTab, destroy() { scope.destroy(); } };
}
export { countryNameCi };
