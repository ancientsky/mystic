// Modal panels: operations log / inbox, intelligence overlay (the fog of war explained), situation report.
import { h, T, t, icon, fmtNum, fmtPct, fmtCompact, big, signed, SEV_ICON, SEV_TONE, Pips, Bar, countryName, countryNameCi, dateOf, clamp01, setKids, addKids } from './util.js';
import { ActionList } from './actions.js';
import { insignia } from './insignia.js';
import { Modal } from '../kit/overlay.js';
import { Button, Segmented, Toggle } from '../kit/controls.js';
import { uiSound } from '../kit/sound.js';
import { LOG_FILTERS } from '../../game/log.js';

/** Event log with filters and "jump to". */
export function LogPanel(ctx) {
  const { game, world } = ctx;
  let filter = 'all';
  const list = h('ol', { class: 'log-list' });
  function draw() {
    const items = game.log.list(filter, 180);
    setKids(list, ...(items.length ? items.map((e) => h('li', { class: ['log-item', e.o && 'is-overseas'], dataset: { tone: SEV_TONE[e.s] || 'mute', kind: e.c } },
      h('span', { class: 'log-day num' }, game.dateOf(e.d)),
      e.t === 'advisor' ? insignia(e.w || 'epi') : icon(SEV_ICON[e.s] || 'info', { class: 'log-icon' }),
      h('p', { class: 'log-text' }, e.t === 'advisor' ? h('b', null, T(`sim.advisor.${e.w || 'epi'}`), ' · ') : e.tk ? h('b', null, T(e.tk, e.tp), ' › ') : e.o ? h('span', { class: 'tag-overseas' }, T('sim.nat.tag.overseas')) : null, T(e.k, e.p)),
      Number.isInteger(e.ci) && world.countries[e.ci] ? h('button', { type: 'button', class: 'link-btn', on: { click: () => { uiSound('ui.click'); modal.close(); game.select(world.countries[e.ci].id, { fly: true }); } } }, icon('target'), T('hud.jump')) : null))
      : [h('li', { class: 'hud-empty' }, T('hud.log.empty'))]));
  }
  const seg = Segmented({ label: T('hud.log.filter'), class: 'segmented-sm', value: filter, options: LOG_FILTERS.map((f) => ({ value: f, label: T(`hud.log.f.${f}`) })), onChange: (v) => { filter = v; draw(); list.scrollTop = 0; } });
  const radio = Toggle({ label: T('hud.log.radio'), value: game.pref('radio'), showLabel: true, onChange: (v) => game.setPref('radio', v) });
  const adv = Toggle({ label: T('hud.log.advisors'), value: game.pref('advisors'), showLabel: true, onChange: (v) => game.setPref('advisors', v) });
  const modal = Modal({ title: T('hud.panel.log'), kicker: T('hud.log.kicker'), size: 'lg', class: 'modal-hud modal-log', body: h('div', { class: 'log-wrap', dataset: { hud: 'log' } }, h('div', { class: 'log-tools' }, seg, h('div', { class: 'log-toggles' }, radio, adv)), list), onClose: () => { seg.destroy(); } });
  draw();
  return { modal, update: draw };
}

/** Intelligence overlay: what is known, what is not, and how to see more. */
export function IntelPanel(ctx) {
  const { game, world, sim } = ctx;
  const known = h('div', { class: 'intel-know' }); const net = h('div', { class: 'intel-net' }); const sigs = h('div', { class: 'intel-signals' }); const cover = h('div', { class: 'intel-cover' });
  const actions = ActionList(ctx, { scope: () => ({ kind: 'global' }), filter: (d) => d.cat === 'surveillance' && !d.params.some((p) => p.type === 'country'), maxOptions: 7 });
  const est = (e, f) => (e ? `${f(e.est)} (${f(e.lo)}–${f(e.hi)})` : t('hud.intel.unknown'));
  function draw() {
    const v = game.view(); const p = v.pathogen;
    const know = p.knowledge || { r0: 0, incubation: 0, cfr: 0, routes: 0 };
    const item = (k, level, value) => { const bar = Bar({ label: T(`hud.intel.k.${k}`), tone: level > 0.66 ? 'green' : level > 0.3 ? 'cyan' : 'amber' }); bar.set(level); return h('div', { class: 'know-item' }, h('div', { class: 'know-head' }, h('span', null, T(`hud.intel.k.${k}`)), h('b', { class: 'num' }, value)), bar, h('span', { class: 'know-note' }, T(`hud.intel.conf.${level > 0.66 ? 2 : level > 0.3 ? 1 : 0}`))); };
    const routes = p.routes ? Object.keys(p.routes).map((r) => (p.routes[r] == null ? t(`sim.route.${r}`) : `${t(`sim.route.${r}`)} ${fmtPct(p.routes[r], 0)}`)).join(t('ui.listSep')) : t('hud.intel.unknown');
    setKids(known, 
      h('div', { class: 'intel-agent' }, icon(p.identified ? 'virus' : 'help'), h('div', null, h('b', null, v.global.detected ? T(p.nameKey || 'sim.pathogen.unknown') : T('hud.intel.nothing')), h('span', null, v.global.detected ? T(p.identified ? (p.sequenced ? 'hud.intel.sequenced' : 'hud.intel.identified') : 'hud.intel.unidentified') : T('hud.intel.nothingSub')))),
      item('r0', know.r0, est(p.r0, (x) => fmtNum(x, 1))), item('incubation', know.incubation, p.incubation ? t('hud.sit.days', { n: est(p.incubation, (x) => fmtNum(x, 1)) }) : t('hud.intel.unknown')),
      item('cfr', know.cfr, est(p.ifr, (x) => fmtPct(x, x < 0.01 ? 2 : 1))), item('routes', know.routes, routes));
    setKids(net, ...Object.keys(v.surveillance).map((id) => {
      const s = v.surveillance[id]; const pips = Pips(3); pips.set(s.level);
      return h('div', { class: 'net-row' }, h('span', null, T(id === 'rumor' ? 'sim.action.comms.rumor.name' : `sim.surv.${id}.name`)), pips, h('span', { class: 'net-eta num' }, s.building != null ? t('hud.intel.building', { n: Math.max(0, s.building - v.day) }) : ''));
    }));
    const open = v.signals.filter((s) => s.status === 'new' || s.status === 'verifying').sort((a, b) => b.strength - a.strength);
    setKids(sigs, ...(open.length ? open.slice(0, 8).map((s) => h('div', { class: 'sig-row', dataset: { status: s.status } }, icon('radar'),
      h('div', null, h('b', null, T(s.key, { country: world.countries[s.ci].name })), h('span', null, s.status === 'verifying' ? t('hud.intel.verifying', { n: Math.max(0, (s.eta ?? v.day) - v.day) }) : t('hud.intel.expires', { n: Math.max(0, s.expires - v.day) }))),
      h('span', { class: 'sig-str', title: t('hud.intel.strength') }, h('i', { style: { transform: `scaleX(${clamp01(s.strength)})` } })),
      s.status === 'new' ? h('button', { type: 'button', class: 'btn btn-sm btn-secondary', on: { click: async () => { uiSound('ui.click'); await game.perform({ type: 'intel.verify', signal: s.id }, { id: 'intel.verify', nameKey: 'sim.action.intel.verify.name', cat: 'surveillance' }); draw(); } } }, h('span', { class: 'btn-label' }, T('hud.intel.verify'))) : null,
      h('button', { type: 'button', class: 'icon-btn icon-btn-sm btn-ghost', 'aria-label': T('hud.jump'), on: { click: () => { modal.close(); game.select(s.country, { fly: true }); } } }, icon('target'))))
      : [h('p', { class: 'hud-empty' }, T('hud.intel.noSignals'))]));
    const counts = [0, 0, 0, 0]; const blind = [];
    for (const c of v.countries) { counts[c.intel]++; if ((c.repCases > 0 || c.status === 'rumour') && c.intel <= 1) blind.push(c); }
    const n = v.countries.length;
    setKids(cover, h('div', { class: 'cover-bars' }, counts.map((k, i) => h('div', { class: 'cover-bar', dataset: { level: String(i) } }, h('span', { class: 'cover-fill', style: { transform: `scaleY(${Math.max(0.02, k / n)})` } }), h('b', { class: 'num' }, fmtNum(k)), h('span', null, T(`sim.intel.${i}`))))),
      h('div', { class: 'cover-blind' }, h('h4', null, T('hud.intel.blind')), blind.length ? h('div', { class: 'ctx-chips' }, blind.sort((a, b) => b.newCases7 - a.newCases7).slice(0, 10).map((c) => h('button', { type: 'button', class: 'chip chip-btn', on: { click: () => { modal.close(); game.select(c.id, { fly: true }); } } }, countryNameCi(world, c.ci)))) : h('p', { class: 'hud-empty' }, T('hud.intel.noBlind'))));
    actions.update();
    game.highlight(blind.map((c) => c.id));
  }
  const tips = ['ebs', 'team', 'lab', 'sero', 'ihr'].map((k) => h('li', null, icon('arrowRight'), T(`hud.intel.tip.${k}`)));
  const body = h('div', { class: 'intel', dataset: { hud: 'intel' } },
    h('p', { class: 'intel-lead' }, T('hud.intel.lead')),
    h('div', { class: 'intel-grid' },
      h('section', null, h('h3', { class: 'ctx-h' }, T('hud.intel.known')), known, h('h3', { class: 'ctx-h' }, T('hud.intel.coverage')), cover),
      h('section', null, h('h3', { class: 'ctx-h' }, T('hud.intel.signals')), sigs, h('h3', { class: 'ctx-h' }, T('hud.intel.network')), net, h('h3', { class: 'ctx-h' }, T('hud.intel.how')), h('ul', { class: 'intel-tips' }, tips)),
      h('section', null, h('h3', { class: 'ctx-h' }, T('hud.intel.improve')), actions)));
  const modal = Modal({ title: T('hud.panel.intel'), kicker: T('hud.intel.kicker'), size: 'xl', class: 'modal-hud modal-intel', body, onClose: () => { actions.destroy(); game.highlight([]); } });
  draw();
  return { modal, update: draw };
}

/** Periodic situation report: what changed since the last one, a line to remember, and a provisional assessment. */
export function SitrepPanel(ctx, data, summary) {
  const { game } = ctx; const v = game.view(); const d = data.delta;
  const tile = (k, value, delta, tone) => h('div', { class: 'sr-tile', dataset: { tone: tone || '' } }, h('span', { class: 'sr-k' }, T(`hud.sitrep.${k}`)), h('b', { class: 'num' }, value), h('span', { class: 'sr-d num' }, delta));
  const comp = summary ? Object.keys(summary.components || {}).map((k) => { const bar = Bar({ label: T(`sim.score.${k}`), tone: summary.components[k] > 0.66 ? 'green' : summary.components[k] > 0.4 ? 'cyan' : 'amber' }); bar.set(summary.components[k]); return h('div', { class: 'mrow' }, h('span', { class: 'mrow-k' }, T(`sim.score.${k}`)), bar, h('span', { class: 'mrow-v num' }, fmtPct(summary.components[k], 0))); }) : [];
  // the same rule as the plate under the top bar: credit only what the player's orders and a clear estimate account for
  const savedTile = () => {
    const ls = v.global.livesSaved; const acted = summary?.stats ? summary.stats.actions : 1; const floor = ls ? Math.max(20, 0.02 * ((v.global.repDeaths || 0) + Math.abs(ls.est))) : 0;
    const sign = !ls ? 0 : acted > 0 && ls.lo > 0 && ls.est >= floor ? 1 : acted > 0 && ls.hi < 0 && -ls.est >= floor ? -1 : 0;
    if (!sign) return h('div', { class: 'sr-tile', dataset: { tone: '' } }, h('span', { class: 'sr-k' }, T('hud.sitrep.saved')), h('b', { class: 'sr-level' }, ls ? T('hud.saved.level') : '—'), h('span', { class: 'sr-d' }, T(!ls ? 'hud.saved.early' : acted > 0 ? 'hud.saved.levelNoise' : 'hud.saved.levelIdle')));
    return h('div', { class: 'sr-tile', dataset: { tone: sign > 0 ? 'green' : 'red' } }, h('span', { class: 'sr-k' }, T(sign > 0 ? 'hud.sitrep.saved' : 'hud.saved.labelNeg')), h('b', { class: 'num' }, fmtCompact(Math.abs(ls.est), 1)), h('span', { class: 'sr-d num' }, signed(Math.abs(d.saved) * Math.sign(d.saved * sign || 1), (x) => fmtCompact(x, 1))));
  };
  const body = h('div', { class: 'sitrep', dataset: { hud: 'sitrep' } },
    h('p', { class: 'sr-period' }, T('hud.sitrep.period', { from: dateOf(v, data.from), to: dateOf(v, data.to) })),
    h('div', { class: 'sr-tiles' },
      tile('cases', big(data.now.cases), signed(d.cases, big), 'cyan'), tile('deaths', big(data.now.deaths), signed(d.deaths, big), 'amber'),
      tile('countries', fmtNum(data.now.countries), signed(d.countries), d.countries > 0 ? 'amber' : 'green'), savedTile()),
    h('blockquote', { class: 'sr-stat' }, icon('award'), h('p', null, T(data.stat.key, { ...data.stat.params, n: data.stat.params.n !== undefined ? fmtNum(data.stat.params.n) : undefined }))),
    h('div', { class: 'sr-cols' },
      h('section', null, h('h3', { class: 'ctx-h' }, T('hud.sitrep.period2')),
        h('div', { class: 'kvs' },
          h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.sitrep.objectives')), h('b', { class: 'num' }, t('hud.obj.tally', { done: signed(d.done), failed: signed(d.failed) }))),
          h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.meter.trust')), h('b', { class: 'num' }, `${fmtPct(data.now.trust, 0)} (${signed(Math.round(d.trust * 100))})`)),
          h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.meter.confidence')), h('b', { class: 'num' }, `${fmtPct(data.now.conf, 0)} (${signed(Math.round(d.conf * 100))})`)),
          h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, T('hud.sit.rt')), h('b', { class: 'num' }, v.global.rt ? fmtNum(v.global.rt.est, 2) : '—')))),
      summary ? h('section', null, h('h3', { class: 'ctx-h' }, T('hud.sitrep.assessment')), h('div', { class: 'sr-grade' }, h('span', { class: 'grade', dataset: { grade: summary.grade } }, summary.grade), h('div', null, h('b', { class: 'num' }, T('hud.sitrep.score', { n: Math.round(summary.score) })), h('span', null, T('hud.sitrep.provisional')))), h('div', { class: 'mrows' }, comp)) : null));
  const go = Button({ label: T('hud.sitrep.continue'), variant: 'primary', icon: 'play', onClick: () => modal.close(), attrs: { 'data-autofocus': '' } });
  body.append(h('p', { class: 'sr-paused', dataset: { hud: 'sitrep-paused' } }, icon('pause'), T('hud.sitrep.paused')));
  const modal = Modal({ title: T('hud.sitrep.title', { n: v.day }), kicker: T('hud.sitrep.kicker'), size: 'lg', class: 'modal-hud modal-sitrep', body, actions: [go] });
  return { modal };
}
export { countryName };
