// Right column context panel: what is known about the selected country (through the fog), or the region / global
// picture when nothing is selected, with the actions available at that scope.
import { h, T, t, tl, icon, txt, cls, data, fmtNum, fmtPct, fmtCompact, funds, big, clamp01, Pips, Bar, countryName, regionName, sig, getLang, dateOf, setKids, addKids } from './util.js';
import { Spark } from './charts.js';
import { ActionList } from './actions.js';
import { createScope } from '../kit/dom.js';
import { uiSound } from '../kit/sound.js';

const TABS = ['overview', 'measures', 'actions'];
const relKey = (r) => (r <= -0.3 ? 'hostile' : r < -0.08 ? 'cool' : r < 0.08 ? 'neutral' : r < 0.3 ? 'warm' : 'close');

export function Context(ctx) {
  const { world, game, sim } = ctx; const scope = createScope();
  let tab = 'overview'; let view = null; let mode = 'global'; let builtFor = ''; let parts = null;

  const crumbs = h('nav', { class: 'ctx-crumbs', 'aria-label': T('hud.ctx.scope') });
  const body = h('div', { class: 'ctx-body' });
  const el = h('aside', { class: 'hud-ctx panel', dataset: { hud: 'context' }, 'aria-label': T('hud.ctx.title') }, crumbs, body);
  const actions = scope.use(ActionList(ctx, { scope: () => game.scope(), filter: (d) => scopeFilter(d) }));

  // Which actions make sense at the current scope: country scope → anything that takes a country or a scope;
  // region scope → scope-taking actions; global → handled by the command dock, so only scope-taking ones are echoed here.
  function scopeFilter(d) {
    const sc = game.scope();
    if (sc.kind === 'country') return d.params.some((p) => p.type === 'country' || p.type === 'scope');
    return d.params.some((p) => p.type === 'scope');
  }

  const row = (labelKey, valueEl) => h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T(labelKey)), valueEl);
  const stat = (labelKey) => { const v = h('b', { class: 'num' }); const n = h('span', { class: 'ctx-stat-note num' }); return { el: h('div', { class: 'ctx-stat' }, h('span', { class: 'ctx-stat-label' }, T(labelKey)), v, n), v, n }; };
  const meter = (labelKey, tone) => { const bar = Bar({ label: T(labelKey), tone }); const v = h('span', { class: 'mrow-v num' }); return { el: h('div', { class: 'mrow' }, h('span', { class: 'mrow-k' }, T(labelKey)), bar, v), bar, v }; };
  const tabBar = () => h('div', { class: 'mini-tabs', role: 'tablist' }, TABS.map((id) => h('button', { type: 'button', role: 'tab', class: 'mini-tab', dataset: { tab: id }, 'aria-selected': String(id === tab), on: { click: () => { uiSound('ui.click'); tab = id; builtFor = ''; update(view); } } }, T(`hud.ctx.tab.${id}`))));

  function drawCrumbs(sc) {
    const c = sc.kind === 'country' ? world.countries[world.byId[sc.id]] : null; const region = sc.kind === 'region' ? sc.id : c?.region;
    const link = (label, on, cur) => h('button', { type: 'button', class: ['crumb', cur && 'is-current'], 'aria-current': cur ? 'true' : undefined, on: { click: () => { uiSound('ui.click'); on(); } } }, label);
    setKids(crumbs, link(T('hud.scope.global'), () => game.setScope({ kind: 'global' }), sc.kind === 'global'),
      ...(region && world.regions?.[region] ? [icon('chevronRight'), link(T(() => regionName(world, region)), () => game.setScope({ kind: 'region', id: region }), sc.kind === 'region')] : []),
      ...(c ? [icon('chevronRight'), link(T(() => tl(c.name)), () => {}, true)] : []));
  }

  // ------------------------------------------------------------------ country
  function buildCountry(id) {
    const c = world.countries[world.byId[id]];
    const p = { id, ci: world.byId[id] };
    p.status = h('span', { class: 'tag' }); p.auth = h('span', { class: 'tag tag-quiet' });
    p.intel = Pips(3, 'pips-intel'); p.intelLabel = h('span', { class: 'ctx-intel-label' });
    const head = h('header', { class: 'ctx-head' },
      h('div', { class: 'ctx-name' }, h('h2', null, T(() => tl(c.name))), h('div', { class: 'ctx-tags' }, p.status, p.auth)),
      h('div', { class: 'ctx-head-btns' },
        h('button', { type: 'button', class: 'icon-btn icon-btn-sm btn-ghost', 'aria-label': T('hud.jump'), title: T('hud.jump'), on: { click: () => { uiSound('ui.click'); game.focus(id); } } }, icon('target')),
        h('button', { type: 'button', class: 'icon-btn icon-btn-sm btn-ghost', 'aria-label': T('hud.ctx.deselect'), title: T('hud.ctx.deselect'), on: { click: () => { uiSound('ui.close'); game.select(null); } } }, icon('close'))));
    const intel = h('button', { type: 'button', class: 'ctx-intel', title: T('hud.intel.open'), on: { click: () => { uiSound('ui.click'); game.hud.openPanel('intel'); } } }, icon('eye'), h('span', { class: 'ctx-intel-k' }, T('hud.ctx.intel')), p.intel, p.intelLabel);
    const panes = {};
    if (tab === 'overview') {
      p.cases = stat('hud.ctx.cases'); p.deaths = stat('hud.ctx.deaths'); p.week = stat('hud.ctx.week'); p.inc = stat('hud.ctx.incidence'); p.rt = stat('hud.sit.rt'); p.attack = stat('hud.ctx.attack');
      p.spark = Spark({ label: T('hud.ctx.curve') });
      p.hosp = Bar({ label: T('hud.ctx.hosp'), tone: 'cyan', cls: 'bar-gauge' }); p.hospV = h('b', { class: 'num' }); p.hospNote = h('span', { class: 'ctx-fog' });
      p.trust = meter('hud.ctx.trust', 'cyan'); p.comp = meter('hud.ctx.compliance', 'cyan'); p.fat = meter('hud.ctx.fatigue', 'amber'); p.econ = meter('hud.ctx.econ', 'cyan'); p.vax = meter('hud.ctx.vax', 'green'); p.info = meter('hud.ctx.infodemic', 'amber');
      panes.overview = h('div', { class: 'ctx-pane' },
        h('div', { class: 'ctx-stats' }, p.cases.el, p.deaths.el, p.week.el, p.inc.el, p.rt.el, p.attack.el),
        h('figure', { class: 'ctx-curve' }, h('figcaption', null, T('hud.ctx.curve')), p.spark),
        h('div', { class: 'ctx-gauge' }, h('div', { class: 'ctx-gauge-head' }, h('span', null, icon('bed'), T('hud.ctx.hosp')), p.hospV), p.hosp, p.hospNote),
        h('div', { class: 'mrows' }, p.trust.el, p.comp.el, p.fat.el, p.econ.el, p.vax.el, p.info.el));
    } else if (tab === 'measures') {
      p.str = meter('hud.ctx.stringency', 'cyan'); p.posture = h('b'); p.rel = h('b'); p.sub = h('span', { class: 'tag tag-good', hidden: true }, T('hud.ctx.subsidised'));
      p.npi = sim.NPIS.map((n) => { const pips = Pips(3); return { id: n.id, pips, el: h('div', { class: 'npi-row', title: T(n.descKey) }, h('span', null, T(n.nameKey)), pips) }; });
      p.grants = h('div', { class: 'ctx-chips' }); p.teams = h('div', { class: 'ctx-chips' });
      const inc = ['hud.income.1', 'hud.income.2', 'hud.income.3', 'hud.income.4', 'hud.income.5'][Math.min(4, Math.max(0, (c.income || 3) - 1))];
      panes.measures = h('div', { class: 'ctx-pane' },
        h('h3', { class: 'ctx-h' }, T('hud.ctx.stance')), p.str.el,
        h('div', { class: 'kvs' }, row('hud.ctx.posture', p.posture), row('hud.ctx.relation', h('span', null, p.rel, ' ', p.sub))),
        h('h3', { class: 'ctx-h' }, T('hud.ctx.npis')), h('div', { class: 'npi-grid' }, p.npi.map((n) => n.el)),
        h('h3', { class: 'ctx-h' }, T('hud.ctx.support')), p.grants, p.teams,
        h('h3', { class: 'ctx-h' }, T('hud.ctx.profile')),
        h('div', { class: 'kvs kvs-2' },
          row('hud.ctx.pop', h('b', { class: 'num' }, T(() => fmtCompact(c.pop, 1)))), row('hud.ctx.gdppc', h('b', { class: 'num' }, T(() => `$${fmtCompact(c.gdpPc ?? (c.gdp * 1e6) / Math.max(1, c.pop), 1)}`))),
          row('hud.ctx.income', h('b', null, T(inc))), row('hud.ctx.beds', h('b', { class: 'num' }, T(() => fmtNum(c.beds ?? 0, 1)))),
          row('hud.ctx.ghs', h('b', { class: 'num' }, T(() => fmtNum(c.ghs ?? 0)))), row('hud.ctx.gov', h('b', { class: 'num' }, T(() => fmtPct(c.gov ?? 0, 0)))),
          row('hud.ctx.transp', h('b', { class: 'num' }, T(() => fmtPct(c.transp ?? 0, 0)))), row('hud.ctx.medAge', h('b', { class: 'num' }, T(() => fmtNum(c.medAge ?? 0))))));
    } else panes.actions = h('div', { class: 'ctx-pane ctx-pane-actions' }, actions);
    setKids(body, head, intel, tabBar(), panes[tab]);
    return p;
  }

  function updateCountry(v, p) {
    const c = v.countries[p.ci]; if (!c) return;
    txt(p.status, t(`sim.status.${c.status}`)); data(p.status, 'status', c.status);
    txt(p.auth, t(`sim.authority.${c.authority}`));
    p.intel.set(c.intel); txt(p.intelLabel, t(`sim.intel.${c.intel}`));
    const known = c.repCases > 0;
    if (tab === 'overview') {
      const dash = '—';
      txt(p.cases.v, known ? big(c.repCases) : dash); txt(p.deaths.v, known ? big(c.repDeaths) : dash);
      txt(p.week.v, known ? big(c.newCases7) : dash); txt(p.week.n, known ? t(c.trend > 0 ? 'hud.trend.up' : c.trend < 0 ? 'hud.trend.down' : 'hud.trend.flat') : ''); data(p.week.el, 'tone', c.trend > 0 ? 'amber' : c.trend < 0 ? 'green' : null);
      txt(p.inc.v, known ? fmtNum(c.incidence, c.incidence < 10 ? 1 : 0) : dash); txt(p.inc.n, t('hud.ctx.per100k'));
      txt(p.rt.v, c.rt ? fmtNum(c.rt.est, 2) : dash); txt(p.rt.n, c.rt ? `${fmtNum(c.rt.lo, 1)}–${fmtNum(c.rt.hi, 1)}` : ''); data(p.rt.el, 'tone', c.rt ? (c.rt.est > 1.05 ? 'amber' : c.rt.est < 0.95 ? 'green' : null) : null);
      txt(p.attack.v, c.attackRate != null ? fmtPct(c.attackRate, 1) : dash); txt(p.attack.n, c.attackRate != null ? '' : t('hud.ctx.needSero'));
      const series = v.countryHistory.series[p.ci] || [];
      const sKey = `${series.length}:${series[series.length - 1] || 0}`; if (p.__spark !== sKey) { p.__spark = sKey; p.spark.draw(series.slice(-60), '--chart-1'); }
      if (c.hospLoad != null) { p.hosp.set(Math.min(1, c.hospLoad / 1.5), c.hospLoad > 0.95 ? 'red' : c.hospLoad > 0.75 ? 'amber' : 'cyan'); txt(p.hospV, fmtPct(c.hospLoad, 0)); txt(p.hospNote, c.hospLoad > 0.95 ? t('hud.ctx.hospOver') : ''); cls(p.hospNote, 'is-alert', c.hospLoad > 0.95); }
      else { p.hosp.set(0); txt(p.hospV, '?'); txt(p.hospNote, t('hud.ctx.fog')); cls(p.hospNote, 'is-alert', false); }
      const m = (x, val, tone) => { if (val == null) { x.bar.set(0); txt(x.v, '?'); } else { x.bar.set(val, tone); txt(x.v, fmtPct(val, 0)); } };
      m(p.trust, c.trust, c.trust < 0.3 ? 'red' : 'cyan'); m(p.comp, c.compliance); m(p.fat, c.fatigue, c.fatigue > 0.6 ? 'red' : 'amber'); m(p.econ, c.econ, c.econ < 0.75 ? 'red' : 'cyan'); m(p.vax, c.vaxCoverage); m(p.info, c.infodemic, c.infodemic > 0.4 ? 'red' : 'amber');
    } else if (tab === 'measures') {
      p.str.bar.set(c.stringency); txt(p.str.v, fmtPct(c.stringency, 0));
      let post = 'sim.posture.none'; if (c.posture > 0) { let best = sim.POSTURES[0]; for (const q of sim.POSTURES) if (Math.abs(q.floor - c.posture) < Math.abs(best.floor - c.posture)) best = q; post = best.nameKey; }
      txt(p.posture, t(post)); txt(p.rel, t(`hud.rel.${relKey(c.relation)}`)); p.sub.hidden = !c.subsidised;
      for (const n of p.npi) { const lv = c.npi[n.id] || 0; n.pips.set(lv); cls(n.el, 'is-on', lv > 0); }
      const gr = v.grants.filter((g) => g.country === p.id); const tm = v.teams.filter((x) => x.country === p.id && x.status !== 'idle' && x.status !== 'returning');
      const s = sig(gr.map((g) => `${g.kind}${g.until - v.day}`).join(), tm.map((x) => `${x.id}${x.status}${x.task}${x.eta}`).join());
      if (s !== p.__sup) {
        p.__sup = s;
        setKids(p.grants, ...(gr.length ? gr.map((g) => h('span', { class: 'chip chip-grant' }, t(`hud.grant.${g.kind}`), h('i', { class: 'num' }, t('hud.daysShort', { n: Math.max(0, g.until - v.day) })))) : [h('span', { class: 'ctx-fog' }, t('hud.ctx.noSupport'))]));
        setKids(p.teams, ...tm.map((x) => h('span', { class: 'chip chip-team' }, icon('users'), t('sim.team.label', { n: x.id }), h('i', null, x.status === 'transit' ? t('hud.teams.eta', { n: Math.max(0, x.eta - v.day) }) : x.task ? t(`sim.task.${x.task}.name`) : ''))));
      }
    } else actions.update();
  }

  // ------------------------------------------------------------------ region / global
  function buildWide(sc) {
    const p = { sc };
    const isRegion = sc.kind === 'region';
    const head = h('header', { class: 'ctx-head' }, h('div', { class: 'ctx-name' }, h('h2', null, isRegion ? T(() => regionName(world, sc.id)) : T('hud.ctx.globalTitle')), h('div', { class: 'ctx-tags' }, h('span', { class: 'tag tag-quiet' }, isRegion ? T('hud.ctx.regionTag', { n: world.regions[sc.id].members.length }) : T(`hud.mode.${view?.mode || 'global'}`)))));
    p.week = stat('hud.ctx.week'); p.aff = stat('hud.sit.countries'); p.str = stat('hud.ctx.stringency'); p.vaxc = stat('hud.ctx.vax');
    p.lines = h('div', { class: 'kvs' }); p.list = h('div', { class: 'ctx-list' });
    const pane = tab === 'actions' ? h('div', { class: 'ctx-pane ctx-pane-actions' }, actions)
      : h('div', { class: 'ctx-pane' }, h('div', { class: 'ctx-stats ctx-stats-2' }, p.week.el, p.aff.el, p.str.el, p.vaxc.el), p.lines,
        h('h3', { class: 'ctx-h' }, T(isRegion ? 'hud.ctx.members' : 'hud.ctx.regions')), p.list);
    const tabs = h('div', { class: 'mini-tabs', role: 'tablist' }, ['overview', 'actions'].map((id) => h('button', { type: 'button', role: 'tab', class: 'mini-tab', 'aria-selected': String((tab === 'actions') === (id === 'actions')), on: { click: () => { uiSound('ui.click'); tab = id; builtFor = ''; update(view); } } }, T(`hud.ctx.tab.${id}`))));
    setKids(body, head, tabs, pane);
    return p;
  }

  function updateWide(v, p) {
    if (tab === 'actions') { actions.update(); return; }
    const isRegion = p.sc.kind === 'region';
    const members = isRegion ? world.regions[p.sc.id].members : null;
    let week = 0; let aff = 0; let str = 0; let pop = 0; let vax = 0;
    const each = (c) => { const w = world.countries[c.ci].pop; week += c.newCases7; if (c.repCases > 0) aff++; str += c.stringency * w; vax += c.vaxCoverage * w; pop += w; };
    if (members) for (const ci of members) each(v.countries[ci]); else for (const c of v.countries) each(c);
    txt(p.week.v, v.global.detected ? big(week) : '—'); txt(p.aff.v, fmtNum(aff)); txt(p.str.v, fmtPct(pop ? str / pop : 0, 0)); txt(p.vaxc.v, fmtPct(pop ? vax / pop : 0, 1));
    const g = v.global;
    const lineSig = sig(isRegion, g.pheic.active, g.pheic.committeeDay, g.travelAdvisory, g.vaccine.ready, g.vaccine.policy, g.therapeutic.ready, g.vaccine.dosesPerDay, Math.round((g.vaccine.efficacy || 0) * 100));
    if (lineSig !== p.__lines && !isRegion) {
      p.__lines = lineSig;
      const kv = (k, val, tone) => h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, t(k)), h('b', { class: tone ? `is-${tone}` : '' }, val));
      setKids(p.lines, 
        v.terms?.pheic && v.terms.pheic.key === null ? null : kv('hud.ctx.pheic', g.pheic.active ? t('hud.ctx.pheicOn', { date: dateOf(v, g.pheic.declaredDay) }) : g.pheic.endedDay >= 0 ? t('hud.ctx.pheicEnded') : g.pheic.committeeDay >= 0 ? t('hud.ctx.pheicCommittee') : t('hud.ctx.pheicOff'), g.pheic.active ? 'red' : ''),
        kv('hud.ctx.advisory', t(`sim.advisory.${g.travelAdvisory || 0}`)),
        kv('hud.ctx.vaccine', g.vaccine.ready ? t('hud.ctx.vaccineOn', { ve: fmtPct(g.vaccine.efficacy, 0), rate: fmtCompact(g.vaccine.dosesPerDay, 1) }) : t('hud.ctx.vaccineOff'), g.vaccine.ready ? 'green' : ''),
        kv('hud.ctx.policy', t(`sim.vaxpol.${g.vaccine.policy}.name`)),
        kv('hud.ctx.therapeutic', g.therapeutic.ready ? t('hud.ctx.txOn', { n: fmtPct(g.therapeutic.mortalityReduction, 0) }) : t('hud.ctx.txOff'), g.therapeutic.ready ? 'green' : ''));
    }
    // list: members of the region, or regions of the world, ranked by weekly cases
    let rowsData;
    if (isRegion) rowsData = members.map((ci) => v.countries[ci]).filter((c) => c.repCases > 0).sort((a, b) => b.newCases7 - a.newCases7).slice(0, 12).map((c) => ({ key: c.id, name: countryName(world, c.id), val: c.newCases7, on: () => game.select(c.id, { fly: true }) }));
    else rowsData = Object.keys(world.regions || {}).map((rid) => { let w = 0; for (const ci of world.regions[rid].members) w += v.countries[ci].newCases7; return { key: rid, name: regionName(world, rid), val: w, on: () => game.setScope({ kind: 'region', id: rid }) }; }).sort((a, b) => b.val - a.val);
    const ls = sig(rowsData.map((r) => `${r.key}:${r.val}`).join());
    if (ls !== p.__list) {
      p.__list = ls; const max = Math.max(1, rowsData[0]?.val || 1);
      setKids(p.list, ...(rowsData.length ? rowsData.map((r) => h('button', { type: 'button', class: 'cl-row cl-row-plain', on: { click: () => { uiSound('ui.click'); r.on(); } } }, h('span', { class: 'cl-name' }, r.name), h('span', { class: 'cl-val num' }, big(r.val)), h('span', { class: 'cl-bar', style: { transform: `scaleX(${clamp01(Math.sqrt(r.val / max))})` } })))
        : [h('p', { class: 'hud-empty' }, t('hud.sit.noCountries'))]));
    }
  }

  function update(v) {
    if (!v) return; view = v;
    const sc = game.scope(); mode = sc.kind;
    const key = `${sc.kind}:${sc.id ?? ''}:${tab}`;
    if (key !== builtFor) {
      if (sc.kind !== 'country' && tab === 'measures') tab = 'overview';
      builtFor = `${sc.kind}:${sc.id ?? ''}:${tab}`; actions.reset(); drawCrumbs(sc);
      parts = sc.kind === 'country' ? buildCountry(sc.id) : buildWide(sc);
    }
    if (mode === 'country') updateCountry(v, parts); else updateWide(v, parts);
  }

  return { el, update, showTab(id) { if (TABS.includes(id)) { tab = id; builtFor = ''; update(view); } }, lang: () => getLang(), destroy() { scope.destroy(); } };
}
export { funds };
