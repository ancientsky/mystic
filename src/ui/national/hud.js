// HUD parts of the national campaigns (Taiwan Command, Taiwan history replays): command status, county hot list,
// county / national context, and the top-bar meters. Everything reads the fog-of-war view (view.national).
import { h, T, t as t0, tl, icon, setKids, sig, fmtNum, fmtPct, big } from '../hud/util.js';
import { word, setWords } from './words.js';
import { hasKey } from '../../i18n/index.js';
import { uiSound } from '../kit/sound.js';
import { DESK_DEFS, createDesk } from './desks.js';

const BUILT_IN_DESKS = ['surveillance', 'field', 'npi', 'health', 'research', 'comms', 'governance'];
const METER_ICON = { ly: 'scales', local: 'users', intl: 'globe', supply: 'layers', data: 'chart', burn: 'thermometer', priv: 'lock' };
const t = (key, params) => t0(word(key), params);            // wording overrides of a non-Taiwan game (words.js)
const pct = (x) => fmtPct(x, 0);
const tri = (v) => (v && typeof v === 'object' ? tl(v) : v ? t(v) : '');
const keyOr = (key, fallback) => (hasKey(word(key)) ? t(key) : fallback);

function meter(id, icon0, labelKey, read, good = 'high') {
  let prev = null; let prevDay = null; let d = 0;
  return {
    id: `nat-${id}`, labelKey: word(labelKey), icon: icon0, tipKey: word(labelKey) === labelKey && hasKey(`national.meter.${id}.tip`) ? `national.meter.${id}.tip` : undefined,
    read(view) {
      const raw = Number(read(view)); if (!Number.isFinite(raw)) return { value: 0, text: '–', trend: 'flat', good: null, tone: 'cyan' };
      if (prevDay !== view.day) { d = prev === null ? 0 : raw - prev; prev = raw; prevDay = view.day; }
      const v = Math.min(1, Math.max(0, raw / 100)); const trend = d > 0.4 ? 'up' : d < -0.4 ? 'down' : 'flat';
      const bad = good === 'high' ? 1 - v : v;
      return { value: v, text: String(Math.round(raw)), trend, good: trend === 'flat' ? null : (trend === 'up') === (good === 'high'), tone: bad > 0.7 ? 'red' : bad > 0.5 ? 'amber' : 'cyan' };
    },
  };
}
const natMeter = (view, id) => view.national?.meters?.find((m) => m.id === id);

/** HUD extension for a national campaign. kind: 'taiwan' | 'history'. */
export function nationalHud({ model, stage }) {
  const m = (id, good) => meter(id, METER_ICON[id], `national.meter.${id}`, (v) => natMeter(v, id)?.value, good);
  setWords(model.words || null);
  // a pack's own gauges (abroad): [{ id, labelKey, good }]
  const packMeters = Array.isArray(model.topbar) ? model.topbar.map((x) => ({ ...meter(x.id, METER_ICON[x.id] || 'chart', x.labelKey, (v) => natMeter(v, x.id)?.value, x.good === 'low' ? 'low' : 'high'), tipKey: undefined })) : null;
  if (packMeters) return {
    situation: false, objectives: false, context: false, saved: false, hiddenDesks: BUILT_IN_DESKS,
    dockDesks: DESK_DEFS.map((d) => createDesk(d, { model, stage })),
    topbarMeters: [meter('trust', 'heart', 'national.meter.trust', (v) => (v.national?.totals?.trust ?? 0) * 100), ...packMeters.slice(0, 4)],
    // a weekly scenario: season and week in place of the day calendar (core top bar, ext.clock)
    clock: typeof model.weekClock === 'function' ? (v) => { const c = model.weekClock(v.day); return { main: t('abroad.clock.season', { year: c.dateISO.slice(0, 4), season: t(`abroad.season.${c.season}`) }), sub: t('abroad.clock.week', { n: c.week }) }; } : undefined,
    widgets: [
      { id: 'nat-status', slot: 'left-top', create: (ctx) => StatusWidget(ctx, { model, stage }) },
      { id: 'nat-hot', slot: 'left-bottom', create: (ctx) => HotList(ctx, { model, stage }) },
      { id: 'nat-county', slot: 'right-top', create: (ctx) => ContextPanel(ctx, { model, stage }) },
    ],
  };
  return {
    situation: false, objectives: false, context: false, saved: false,
    hiddenDesks: BUILT_IN_DESKS,
    dockDesks: DESK_DEFS.map((d) => createDesk(d, { model, stage })),
    topbarMeters: [meter('trust', 'heart', 'national.meter.trust', (v) => (v.national?.totals?.trust ?? 0) * 100), m('ly'), m('local'), m('supply'), m('burn', 'low')],
    widgets: [
      { id: 'nat-status', slot: 'left-top', create: (ctx) => StatusWidget(ctx, { model, stage }) },
      { id: 'nat-hot', slot: 'left-bottom', create: (ctx) => HotList(ctx, { model, stage }) },
      { id: 'nat-county', slot: 'right-top', create: (ctx) => ContextPanel(ctx, { model, stage }) },
    ],
  };
}
/** The world replays keep the standard HUD and add the chapter card. */
export function globalHistoryHud({ model, stage }) {
  return { widgets: [{ id: 'hist-status', slot: 'left-top', create: (ctx) => ChapterWidget(ctx, { model, stage }) }] };
}

const kv = (k, v, tone) => h('div', { class: 'kv' }, h('span', { class: 'kv-k' }, k), h('b', { class: ['num', tone && `nat-${tone}`] }, v));
const num5 = (label, value, tone, tip) => h('div', { class: ['nat-num', tone && `is-${tone}`], title: tip || undefined }, h('b', { class: 'num' }, value), h('span', null, label));

function headOf(model) {
  if (typeof model.head === 'function') { const x = model.head(); return { kicker: t(x.kickerKey, x.params), title: tl(x.title), sub: tl(x.sub) }; }
  if (model.kind === 'history') { const c = model.campaign; return { kicker: t('history.hud.kicker', { year: c.era.year }), title: tl(c.title), sub: tl(c.era.label) }; }
  return { kicker: t('taiwan.hud.kicker'), title: tl(model.scenario.title), sub: model.posting === 'central' ? t('taiwan.posting.central') : tri(model.profile?.name) || t('taiwan.posting.central') };
}
function chapterRows(model, view) {
  const st = model.state; const done = st.choices.length; const total = model.beats.length;
  const next = model.beats.find((b) => b.trigger.day > view.day);
  return [kv(t('history.hud.chapters'), `${Math.min(done, total)} / ${total}`), kv(t('history.hud.day'), `${fmtNum(view.day)} / ${fmtNum(model.span)}`), next ? kv(t('history.hud.next'), t('history.hud.nextIn', { n: next.trigger.day - view.day })) : null];
}

/** A history replay's way over a long wait. It stays in place while the card around it is redrawn, so a press is never lost. */
function jumpButton(model) {
  const el = h('button', { type: 'button', class: 'btn btn-sm nat-jump', dataset: { hud: 'hist-jump' }, on: { click: () => { uiSound('ui.click'); model.jump(); } } }, icon('fast'), h('span', null, T('history.jump.button')));
  el.hidden = true; return { el, update(view) { el.hidden = !model.jumpable(view.day); } };
}

function StatusWidget(ctx, { model, stage }) {
  const body = h('div', { class: 'nat-body' }); const go = model.jump ? jumpButton(model) : null;
  const el = h('section', { class: 'panel nat-status', dataset: { hud: 'nat-status' }, 'aria-label': T(word('national.status.label')) }, body, go?.el);
  let last = '';
  function update(view) {
    stage?.sync(view);                               // right after the game's own render binding (see stage.js)
    const n = view?.national; if (!n) return;
    const tt = n.totals; const objs = model.kind !== 'history' && model.objectives ? model.objectives(view) : [];
    const s = sig(view.day, n.phase, model.state.act, n.alert.level, n.alert.suggested, n.briefing.dueIn, tt.newCases7, tt.rt?.toFixed(2), tt.importedCaught7, tt.hospLoad?.toFixed(2), n.tracing.untracedShare?.toFixed(2), objs.map((o) => o.status).join(''), model.state.choices?.length, model.state.cf.done.length);
    if (s === last) return; last = s; go?.update(view);
    const head = headOf(model);
    const due = n.briefing.dueIn;
    const pn = typeof model.phaseName === 'function' ? model.phaseName(view) : null;
    const phaseName = pn ? `${t(pn.key, { n: pn.n })} · ${tl(pn.title)}` : model.kind === 'taiwan' && model.phases?.[n.phase]?.name ? tl(model.phases[n.phase].name) : keyOr(`sim.nat.phase.${n.phase}`, String(n.phaseId || ''));
    const alertTone = n.alert.level >= 3 ? 'red' : n.alert.level >= 2 ? 'amber' : 'cyan';
    const open = (desk) => () => { uiSound('ui.click'); ctx.hud.openPanel(`dock:${desk}`); };
    setKids(body,
      h('header', { class: 'nat-head' }, h('div', { class: 'kicker' }, head.kicker), h('h3', { class: 'nat-title' }, head.title), h('div', { class: 'nat-sub' }, icon('flag'), h('span', null, head.sub))),
      h('div', { class: 'nat-phase' }, h('span', { class: 'tag' }, phaseName), h('span', { class: 'nat-day num' }, t(model.weekClock ? 'abroad.clock.weekOf' : 'national.status.day', { n: view.day, total: model.span || view.day }))),
      h('div', { class: 'nat-row' },
        h('button', { type: 'button', class: ['nat-alert', `is-${alertTone}`], dataset: { level: String(n.alert.level), hud: 'nat-alert' }, on: { click: open('nat-command') }, title: t('national.status.alertTip') },
          h('span', { class: 'nat-alert-k' }, t('national.status.alert')), h('b', null, keyOr(`sim.nat.alert.${n.alert.level}`, String(n.alert.level))),
          n.alert.suggested !== n.alert.level ? h('span', { class: 'nat-alert-s' }, t(n.alert.suggested > n.alert.level ? 'national.status.suggestUp' : 'national.status.suggestDown', { level: keyOr(`sim.nat.alert.${n.alert.suggested}`, String(n.alert.suggested)) })) : null),
        h('button', { type: 'button', class: ['nat-brief', due <= 0 && 'is-due'], dataset: { hud: 'nat-brief' }, on: { click: open('nat-command') }, title: t('national.status.briefTip') },
          icon('megaphone'), h('span', null, due <= 0 ? t('national.status.briefDue') : t('national.status.briefIn', { n: due })))),
      h('div', { class: 'nat-nums' },
        num5(t('national.num.cases7'), big(tt.newCases7), tt.newCases7 > 0 ? 'amber' : 'green'),
        num5(t('national.num.rt'), tt.newCases7 >= 10 && Number.isFinite(tt.rt) ? tt.rt.toFixed(2) : '–', tt.rt > 1.05 && tt.newCases7 >= 10 ? 'red' : null),
        num5(t('national.num.imported'), big(tt.importedCaught7 || 0)),
        num5(t('national.num.hosp'), pct(tt.hospLoad || 0), tt.hospLoad > 0.9 ? 'red' : tt.hospLoad > 0.6 ? 'amber' : null),
        num5(t('national.num.untraced'), pct(n.tracing.untracedShare || 0), n.tracing.untracedShare > 0.3 ? 'red' : n.tracing.untracedShare > 0.1 ? 'amber' : null)),
      objs.length ? h('ul', { class: 'nat-objs', 'aria-label': t('national.status.objectives') }, objs.map((o) => h('li', { class: 'nat-obj', dataset: { status: o.status } }, icon(o.status === 'done' ? 'check' : o.status === 'failed' ? 'close' : 'target'), h('span', null, tl(o.text)), h('span', { class: 'nat-obj-s' }, t(`national.obj.${o.status}`))))) : null,
      model.kind === 'history' ? h('div', { class: 'kvs nat-chapters' }, chapterRows(model, view)) : null);
  }
  return { el, update, destroy() {} };
}

function ChapterWidget(ctx, { model }) {
  const body = h('div', { class: 'nat-body' }); const go = jumpButton(model);
  const el = h('section', { class: 'panel nat-status nat-status-global', dataset: { hud: 'hist-status' } }, body, go.el);
  let last = '';
  function update(view) {
    if (!view) return;
    const s = sig(view.day, model.state.choices.length, model.state.cf.done.length);
    if (s === last) return; last = s; go?.update(view);
    const head = headOf(model); const c = model.campaign;
    const lacking = (c.eraRules?.unavailable || []).slice(0, 6);
    setKids(body,
      h('header', { class: 'nat-head' }, h('div', { class: 'kicker' }, head.kicker), h('h3', { class: 'nat-title' }, head.title), h('div', { class: 'nat-sub' }, icon('book'), h('span', null, head.sub))),
      h('div', { class: 'kvs nat-chapters' }, chapterRows(model, view)),
      lacking.length ? h('p', { class: 'nat-era' }, icon('lock'), h('span', null, t('history.hud.lacking', { n: (c.eraRules.unavailable || []).length }))) : null);
  }
  return { el, update, destroy() {} };
}

function HotList(ctx, { model, stage }) {
  const app = ctx.app; const world = ctx.sim.world;
  const list = h('div', { class: 'nat-hot-list', role: 'list' });
  const el = h('section', { class: 'panel nat-hot', dataset: { hud: 'nat-hot' } }, h('header', { class: 'nat-hot-head' }, h('h3', { class: 'kicker' }, T(word('national.hot.title'))), h('span', { class: 'nat-hot-note' }, T(word('national.hot.note')))), list);
  let last = '';
  function update(view) {
    const n = view?.national; if (!n) return;
    const sel = app.game?.selected?.() || '';
    const rows = n.counties.slice().sort((a, b) => b.newCases7 - a.newCases7 || b.repCases - a.repCases).slice(0, 9);
    const s = sig(sel, rows.map((c) => `${c.id}:${c.newCases7}:${c.alertInForce}:${Math.round(c.hospLoad * 20)}`).join(','));
    if (s === last) return; last = s;
    const keep = list.contains(document.activeElement) ? document.activeElement.dataset.county : null;
    const top = Math.max(1, rows[0]?.newCases7 || 1);
    setKids(list, rows.some((c) => c.repCases > 0) ? rows.filter((c) => c.repCases > 0).map((c) => {
      const bar = h('i', { class: 'nat-hot-bar', 'aria-hidden': 'true' }); bar.style.setProperty('--w', `${Math.round(100 * Math.sqrt(c.newCases7 / top))}%`);
      return h('button', { type: 'button', role: 'listitem', class: ['nat-hot-row', sel === c.id && 'is-selected'], dataset: { county: c.id, alert: String(c.alertInForce) },
        on: { click: () => { uiSound('ui.click'); app.game.select(c.id); stage?.focusNode(c.id); } } },
      bar, h('span', { class: 'nat-hot-name' }, tl(world.countries[c.ci].name)), h('span', { class: 'nat-hot-alert', title: keyOr(`sim.nat.alert.${c.alertInForce}`, '') }, `L${c.alertInForce}`),
      h('span', { class: 'nat-hot-val num' }, t('national.hot.week', { n: big(c.newCases7) })), h('span', { class: ['nat-hot-hosp num', c.hospLoad > 0.9 ? 'nat-red' : c.hospLoad > 0.6 ? 'nat-amber' : null] }, pct(c.hospLoad)));
    }) : h('p', { class: 'hud-empty' }, T(word('national.hot.none'))));
    if (keep) list.querySelector(`[data-county="${CSS.escape(keep)}"]`)?.focus({ preventScroll: true });
  }
  return { el, update, destroy() {} };
}

function ContextPanel(ctx, { model, stage }) {
  const app = ctx.app; const world = ctx.sim.world;
  const el = h('section', { class: 'panel nat-ctx', dataset: { hud: 'nat-context' }, 'aria-live': 'off' });
  let last = '';
  const off = app.bus.on('game:select', () => { last = ''; const v = ctx.sim.view(); update(v); });
  const bar = (value, tone) => { const b = h('span', { class: ['nat-bar', tone && `is-${tone}`], 'aria-hidden': 'true' }, h('i')); b.firstChild.style.setProperty('--w', `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%`); return b; };
  function county(view, c) {
    const node = world.countries[c.ci]; const n = view.national;
    const region = world.regions?.[c.region];
    const isSeat = model.kind === 'taiwan' && model.posting !== 'central' && c.region === model.posting;
    const open = (desk) => () => { uiSound('ui.click'); ctx.hud.openPanel(`dock:${desk}`); };
    return [
      h('header', { class: 'nat-ctx-head' }, h('div', null, h('div', { class: 'kicker' }, region ? tl(region.name) : t('national.ctx.county')), h('h3', { class: 'nat-title' }, tl(node.name))),
        h('button', { type: 'button', class: 'btn btn-ghost btn-icon btn-sm', 'aria-label': t('national.ctx.back'), title: t('national.ctx.back'), dataset: { hud: 'nat-ctx-back' }, on: { click: () => { uiSound('ui.close'); app.game.select(null); stage?.overview(); } } }, icon('close'))),
      isSeat ? h('p', { class: 'nat-ctx-seat' }, icon('flag'), h('span', null, t('taiwan.ctx.seat'))) : null,
      h('div', { class: 'nat-row' }, h('span', { class: ['tag', c.alertInForce >= 3 ? 'tag-urgent' : c.alertInForce >= 2 ? '' : 'tag-quiet'] }, keyOr(`sim.nat.alert.${c.alertInForce}`, `L${c.alertInForce}`)),
        c.ownAlert > n.alert.level ? h('span', { class: 'tag tag-quiet' }, t('national.ctx.ownAlert')) : null, c.pendingDays > 0 ? h('span', { class: 'tag tag-quiet' }, t('national.ctx.pending', { n: c.pendingDays })) : null),
      h('div', { class: 'kvs' },
        kv(t('national.ctx.pop'), big(node.pop)),
        kv(t('national.ctx.cases'), big(c.repCases)), kv(t('national.ctx.cases7'), big(c.newCases7), c.newCases7 > 0 ? 'amber' : null),
        kv(t('national.ctx.incidence'), fmtNum(c.incidence, 2)), kv(t('national.ctx.deaths'), big(c.repDeaths || 0))),
      h('div', { class: 'nat-gauge' }, h('span', null, t('national.ctx.hosp', { beds: big(c.beds) })), bar(c.hospLoad, c.hospLoad > 0.9 ? 'red' : c.hospLoad > 0.6 ? 'amber' : null), h('b', { class: 'num' }, pct(c.hospLoad))),
      h('div', { class: 'nat-gauge' }, h('span', null, t('national.ctx.trust')), bar(c.trust, c.trust < 0.4 ? 'red' : null), h('b', { class: 'num' }, pct(c.trust))),
      h('div', { class: 'nat-gauge' }, h('span', null, t('national.ctx.compliance')), bar(c.compliance), h('b', { class: 'num' }, pct(c.compliance))),
      h('div', { class: 'nat-gauge' }, h('span', null, t('national.ctx.vax')), bar(c.vaxCoverage, 'green'), h('b', { class: 'num' }, pct(c.vaxCoverage))),
      h('div', { class: 'nat-ctx-acts' },
        h('button', { type: 'button', class: 'btn btn-secondary btn-sm', dataset: { hud: 'nat-ctx-alert' }, on: { click: open('nat-command') } }, icon('flag'), h('span', { class: 'btn-label' }, t('national.ctx.actAlert'))),
        h('button', { type: 'button', class: 'btn btn-secondary btn-sm', dataset: { hud: 'nat-ctx-care' }, on: { click: open('nat-care') } }, icon('hospital'), h('span', { class: 'btn-label' }, t('national.ctx.actCare')))),
    ];
  }
  function overview(view) {
    const n = view.national; const others = n.meters.filter((x) => ['intl', 'data', 'priv'].includes(x.id));
    const tiers = n.border.tiers.filter((x) => x.tier > 0).length;
    const v = n.vaccines; const pending = (v.orders || []).filter((o) => !o.done).length;
    return [
      h('header', { class: 'nat-ctx-head' }, h('div', null, h('div', { class: 'kicker' }, t('national.ctx.overview.kicker')), h('h3', { class: 'nat-title' }, t('national.ctx.overview'))), h('span', { class: 'nat-hint' }, t('national.ctx.pickHint'))),
      h('div', { class: 'kvs' },
        kv(t('national.ctx.reported'), big(n.totals.repCases)), kv(t('national.ctx.repDeaths'), big(n.totals.repDeaths)),
        kv(t('national.ctx.counties'), `${n.totals.countiesAffected} / ${n.counties.length}`),
        kv(t('national.ctx.border'), t('national.ctx.borderV', { n: tiers, total: n.border.tiers.length })),
        kv(t('national.ctx.tracing'), pct(n.tracing.load), n.tracing.load > 1 ? 'red' : n.tracing.load > 0.7 ? 'amber' : null),
        kv(t('national.ctx.isolation'), big(n.isolation.beds)),
        kv(t('national.ctx.vaccine'), v.firstDoseDay == null ? (pending ? t('national.ctx.vaxOrdered', { n: pending }) : t('national.ctx.vaxNone')) : pct(v.coverage)),
        kv(t('national.ctx.economy'), pct(n.totals.economy))),
      ...others.map((x) => h('div', { class: 'nat-gauge' }, h('span', null, keyOr(x.nameKey, tl(x.name))), bar(x.value / 100, x.good === 'low' ? (x.value > 60 ? 'red' : x.value > 35 ? 'amber' : null) : x.value < 30 ? 'red' : null), h('b', { class: 'num' }, String(Math.round(x.value))))),
    ];
  }
  function update(view) {
    const n = view?.national; if (!n) return;
    const sel = app.game?.selected?.() || '';
    const c = sel ? n.counties.find((x) => x.id === sel) : null;
    const s = c ? sig('c', view.day, JSON.stringify(c), n.alert.level) : sig('o', view.day, n.totals.repCases, n.tracing.load.toFixed(2), n.meters.map((x) => Math.round(x.value)).join(','), n.vaccines.coverage.toFixed(2));
    if (s === last) return; last = s;
    const keep = el.contains(document.activeElement) ? document.activeElement.dataset.hud : null;
    el.dataset.mode = c ? 'county' : 'overview';
    setKids(el, c ? county(view, c) : overview(view));
    if (keep) el.querySelector(`[data-hud="${keep}"]`)?.focus({ preventScroll: true });
  }
  return { el, update, destroy() { off?.(); } };
}
