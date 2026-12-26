// Command desks of a national campaign: the engine's national actions and the Taiwan pack's own, grouped the way a
// command centre is organised. Cards are generated from sim.listActions(); every order goes through app.game.act()
// (confirmation, receipt, sound) exactly like the built-in desks.
import { h, T, t as t0, icon, costChips, reasonText, setKids, sig, fmtNum } from '../hud/util.js';
import { word } from './words.js';
import { tl } from '../../i18n/index.js';
import { uiSound } from '../kit/sound.js';
import { hasKey } from '../../i18n/index.js';

const t = (key, params) => t0(word(key), params);            // wording overrides of a non-Taiwan game (words.js)
/** Three desks; each tab lists the sim action categories it shows. */
/** First year in which a national action makes sense in a history replay (quarantine hotels and testing on arrival are 2020 practice). */
const NOT_BEFORE = { 'nat.border.hotels': 2020, 'nat.border.testing': 2020 };
export const DESK_DEFS = [
  { id: 'nat-command', icon: 'flag', tabs: [
    { id: 'command', cats: ['command'], ids: ['nat.brief', 'nat.brief.default'] }, { id: 'legal', cats: ['legal', 'governance'] }, { id: 'local', cats: ['local'] },
    { id: 'comms', cats: ['comms', 'communication'], not: ['nat.brief', 'nat.brief.default'] }, { id: 'intl', cats: ['international'] }] },
  { id: 'nat-border', icon: 'plane', tabs: [
    { id: 'border', cats: ['border'] }, { id: 'tracing', cats: ['tracing'] }, { id: 'surveillance', cats: ['surveillance'] }, { id: 'field', cats: ['field'] }] },
  { id: 'nat-care', icon: 'hospital', tabs: [
    { id: 'community', cats: ['community', 'npi'] }, { id: 'health', cats: ['health', 'medical'] }, { id: 'supply', cats: ['supply', 'supplies'] },
    { id: 'vaccine', cats: ['vaccine', 'vaccines'] }, { id: 'animal', cats: ['reservoir'], optional: true }, { id: 'research', cats: ['research'] }] },
];
const KNOWN = new Set(DESK_DEFS.flatMap((d) => d.tabs.flatMap((x) => x.cats)));
const FIXED = { tier: [0, 1, 2, 3].map((v) => ({ value: v, labelKey: `sim.nat.tier.${v}` })), alert: [0, 1, 2, 3, 4].map((v) => ({ value: v, labelKey: `sim.nat.alert.${v}` })),
  level: [0, 1, 2, 3].map((v) => ({ value: v, labelKey: `sim.level.${v}` })), toggle: [1, 0].map((v) => ({ value: v, labelKey: `sim.toggle.${v}` })) };

export function createDesk(def, { model, stage }) {
  return {
    id: def.id, labelKey: `national.desk.${def.id}`, icon: def.icon,
    create(ctx) { return DeskSheet(def, ctx, { model, stage }); },
  };
}

function DeskSheet(def, ctx, { model }) {
  const app = ctx.app; const sim = ctx.sim.api; const world = ctx.sim.world;
  const homeId = world.national?.home || 'TWN';
  const homeNodes = world.countries.filter((c) => c.parent === homeId || c.id === homeId).sort((a, b) => b.pop - a.pop);
  let tab = def.tabs[0].id; let lastSig = ''; const picked = new Map();          // action id → { param: value }
  const tabBar = h('div', { class: 'nd-tabs', role: 'tablist', 'aria-label': T(`national.desk.${def.id}`) });
  const list = h('div', { class: 'act-list nd-list', role: 'tabpanel' });
  const el = h('div', { class: 'nd-desk', dataset: { hud: `desk-${def.id}` } }, tabBar, list);

  const catalog = (p) => {
    switch (p.type) {
      case 'task': return sim.TEAM_TASKS.map((x) => ({ value: x.id, labelKey: x.nameKey }));
      case 'npi': return sim.NPIS.map((x) => ({ value: x.id, labelKey: x.nameKey }));
      case 'program': return sim.SURV_PROGRAMS.map((x) => ({ value: x.id, labelKey: x.nameKey }));
      case 'stance': return (sim.BRIEF_STANCES || []).map((v) => ({ value: v, labelKey: `sim.nat.stance.${v}` }));
      default: return FIXED[p.type] || [];
    }
  };
  const optLabel = (o) => {
    if (o.labelKey === 'sim.nat.region.item') return tl(world.regions?.[o.value]?.name) || String(o.value);
    if (o.labelKey && hasKey(o.labelKey)) return t(o.labelKey, o.params || undefined);
    return o.name ? tl(o.name) : String(o.value);
  };
  const nameOf = (d) => (d.nameKey && hasKey(word(d.nameKey)) ? t(d.nameKey) : d.name ? tl(d.name) : d.id);
  const descOf = (d) => (d.descKey && hasKey(word(d.descKey)) ? t(d.descKey) : d.desc ? tl(d.desc) : '');
  /** Receipts and the log want an i18n key: pack actions get the keys registered with the campaign. */
  const withKeys = (d) => (d.nameKey ? d : { ...d, nameKey: model.actionName ? model.actionName(d.id) : 'hud.act.order', descKey: model.actionDesc ? model.actionDesc(d.id) : undefined });

  const homeMemo = new Map();
  /** Does a scoped action accept the whole country? (the pack's county-level actions do not) */
  function homeScope(d) {
    if (!d.custom) return true;
    if (!homeMemo.has(d.id)) { let ok = true; try { ok = sim.previewAction(ctx.sim.state, world, { type: d.id, scope: { kind: 'home' } }).reason !== 'sim.reason.bad_params'; } catch { ok = true; } homeMemo.set(d.id, ok); }
    return homeMemo.get(d.id);
  }
  function actionOf(d, chosen) {
    const a = { type: d.id };
    for (const p of d.params) {
      const v = chosen[p.name];
      if (p.type === 'scope') a.scope = v ? { kind: 'country', id: v } : { kind: 'home' };
      else if (p.type === 'country') { if (v) a.country = v; } else if (v !== undefined && v !== '') a[p.name] = v;
    }
    return a;
  }
  const complete = (d, chosen) => d.params.every((p) => p.type === 'scope' || (chosen[p.name] !== undefined && chosen[p.name] !== ''));

  async function run(d, chosen) {
    const r = await app.game.act(actionOf(d, chosen), withKeys(d));
    if (r?.ok) picked.delete(d.id);
    draw(true);
  }

  function select(label, options, value, onChange, key) {
    const s = h('select', { class: 'nd-select', 'aria-label': label, dataset: { akey: key }, on: { change: (ev) => onChange(ev.target.value) } }, options.map((o) => h('option', { value: String(o.value), disabled: o.disabled ? true : undefined }, o.label)));
    s.value = value === undefined || value === null ? '' : String(value);
    return h('label', { class: 'nd-field' }, h('span', { class: 'nd-field-k' }, label), s);
  }

  function card(d) {
    const chosen = picked.get(d.id) || {};
    const set = (name, v) => { const c = { ...(picked.get(d.id) || {}) }; if (v === '' || v === undefined) delete c[name]; else c[name] = v; picked.set(d.id, c); draw(true); };
    const sel = app.game.selected?.(); const selHome = sel && homeNodes.some((n) => n.id === sel) ? sel : '';
    const enums = d.params.filter((p) => p.type !== 'scope' && p.type !== 'country');
    const firstEnum = enums[0];
    const fields = []; let needCounty = false;
    for (const p of d.params) {
      if (p.type === 'scope') {
        const homeOk = homeScope(d);
        if (!homeOk && chosen[p.name] === undefined && selHome) chosen[p.name] = selHome;
        if (!homeOk && !chosen[p.name]) needCounty = true;
        fields.push(select(t('national.desk.scope'), [{ value: '', label: t(homeOk ? 'national.desk.scope.home' : 'national.desk.county.pick') }, ...homeNodes.map((n) => ({ value: n.id, label: tl(n.name) }))], chosen[p.name] ?? '', (v) => set(p.name, v || undefined), `${d.id}|${p.name}`));
      } else if (p.type === 'country') {
        if (chosen[p.name] === undefined && selHome) chosen[p.name] = selHome;
        fields.push(select(t('national.desk.county'), [{ value: '', label: t('national.desk.county.pick') }, ...homeNodes.map((n) => ({ value: n.id, label: tl(n.name) }))], chosen[p.name] ?? '', (v) => set(p.name, v), `${d.id}|${p.name}`));
      }
    }
    // a single short choice becomes one-click option buttons; anything longer is a form
    const single = enums.length === 1 && d.params.every((p) => p === firstEnum || p.type === 'scope' || p.type === 'country');
    let opts = firstEnum ? (d.options && d.options.length ? d.options : catalog(firstEnum)) : [];
    if (firstEnum && firstEnum.type === 'team') opts = (d.options || []).map((o) => ({ ...o, labelKey: 'sim.team.label', params: { n: o.value } }));
    const body = h('div', { class: 'act-body' }, descOf(d) ? h('p', { class: 'act-desc' }, descOf(d)) : null);
    const base = { ...chosen };
    const targetMissing = needCounty || d.params.some((p) => p.type === 'country' && !base[p.name]);
    const fieldsBox = h('div', { class: 'nd-fields' }, fields);
    body.append(fieldsBox);
    const paramLabel = (p) => (hasKey(`national.desk.param.${p.type}`) ? t(`national.desk.param.${p.type}`) : t('national.desk.param.option'));
    if (single && opts.length && opts.length <= 8) {
      body.append(h('div', { class: ['act-opts', opts.length <= 2 ? 'act-opts-row' : null] }, opts.map((o) => {
        const action = actionOf(d, { ...base, [firstEnum.name]: o.value });
        const pv = targetMissing ? { ok: false, reason: 'national.desk.needCounty' } : sim.previewAction(ctx.sim.state, world, action);
        return h('button', { type: 'button', class: ['act-opt', !pv.ok && 'is-off'], 'aria-disabled': pv.ok ? undefined : 'true', dataset: { akey: `${d.id}|${firstEnum.name}|${o.value}` }, title: !pv.ok ? reasonText(pv.reason, pv.cooldown) : undefined,
          on: { click: () => { if (!pv.ok) { uiSound('ui.error'); ctx.hud.toast({ tone: 'warning', title: nameOf(d), message: reasonText(pv.reason, pv.cooldown) }); return; } uiSound('ui.click'); run(d, { ...base, [firstEnum.name]: o.value }); } } },
        h('span', { class: 'act-opt-main' }, h('span', { class: 'act-opt-label' }, optLabel(o))),
        h('span', { class: 'act-opt-side' }, pv.ok ? costChips(pv.cost, { showFree: false }) : h('span', { class: 'act-why' }, reasonText(pv.reason, pv.cooldown))));
      })));
    } else {
      for (const p of enums) {
        const list0 = p === firstEnum ? opts : catalog(p);
        if (!list0.length) continue;
        fieldsBox.append(select(paramLabel(p), [{ value: '', label: t('national.desk.choose') }, ...list0.map((o) => ({ value: o.value, label: optLabel(o) }))], chosen[p.name] ?? '', (v) => { const o = list0.find((x) => String(x.value) === v); set(p.name, o ? o.value : undefined); }, `${d.id}|${p.name}`));
      }
      const ready = complete(d, base) && !targetMissing;
      const noOptions = enums.some((p) => !(p === firstEnum ? opts : catalog(p)).length);
      const pv = noOptions ? { ok: false, reason: d.reason || 'sim.reason.no_options' } : ready ? sim.previewAction(ctx.sim.state, world, actionOf(d, base)) : { ok: false, reason: targetMissing ? 'national.desk.needCounty' : 'national.desk.needChoice', cost: d.cost };
      const btn = h('button', { type: 'button', class: ['btn', 'btn-sm', pv.ok ? 'btn-primary' : 'btn-secondary', 'act-go'], 'aria-disabled': pv.ok ? undefined : 'true', dataset: { akey: `${d.id}|go` },
        on: { click: () => { if (!pv.ok) { uiSound('ui.error'); ctx.hud.toast({ tone: 'warning', title: nameOf(d), message: reasonText(pv.reason, pv.cooldown ?? d.cooldown) }); return; } uiSound('ui.click'); run(d, base); } } },
      icon('check'), h('span', { class: 'btn-label' }, T('hud.act.execute')));
      body.append(h('div', { class: 'act-foot' }, h('div', { class: 'act-cost' }, costChips(pv.cost || d.cost)), !pv.ok ? h('span', { class: 'act-why' }, reasonText(pv.reason, pv.cooldown ?? d.cooldown)) : null, btn));
    }
    if (!fieldsBox.childNodes.length) fieldsBox.remove();
    return h('article', { class: ['act-card', !d.available && 'is-off'], dataset: { action: d.id } },
      h('header', { class: 'act-head' }, h('span', { class: 'act-icon' }, icon(def.icon)), h('div', { class: 'act-title' }, h('h4', null, nameOf(d))),
        d.cooldown ? h('span', { class: 'chip nd-cool' }, icon('clock'), h('span', { class: 'num' }, t('hud.reason.cooldown', { n: d.cooldown }))) : null), body);
  }

  function listFor(tabDef) {
    // a replay of the record does not offer tools its year did not have (the engine gates effects, not the menu)
    const year = Number(ctx.sim.state?.era?.year); const tooEarly = (d) => Number.isFinite(year) && year < (NOT_BEFORE[d.id] || 0);
    const all = sim.listActions(ctx.sim.state, world, { kind: 'home' }).filter((d) => !tooEarly(d));
    const last = def === DESK_DEFS[0] && tabDef.id === 'legal';
    const pick = all.filter((d) => (tabDef.ids?.includes(d.id) || tabDef.cats.includes(d.cat) || (last && !KNOWN.has(d.cat))) && !tabDef.not?.includes(d.id));
    return tabDef.ids ? pick.sort((a, b) => (tabDef.ids.includes(b.id) ? 1 : 0) - (tabDef.ids.includes(a.id) ? 1 : 0) || 0) : pick;
  }
  function draw(force = false) {
    const tabDef = def.tabs.find((x) => x.id === tab) || def.tabs[0];
    const acts = listFor(tabDef);
    let s = sig(tab, app.game.selected?.() || '', JSON.stringify([...picked]));
    for (const d of acts) s += `|${d.id}:${d.available ? 1 : 0}:${d.reason || ''}:${d.cost?.funds}:${d.cost?.pc}:${d.cooldown || 0}:${(d.options || []).map((o) => `${o.value}${o.available ? 1 : 0}`).join(',')}`;
    if (!force && s === lastSig) return;
    lastSig = s;
    const focusKey = el.contains(document.activeElement) ? document.activeElement.dataset.akey : null;
    setKids(tabBar, ...def.tabs.filter((x) => !x.optional || x.id === tab || listFor(x).length).map((x) => h('button', { type: 'button', role: 'tab', class: ['nd-tab', x.id === tab && 'is-on'], 'aria-selected': String(x.id === tab), dataset: { akey: `tab|${x.id}`, tab: x.id }, on: { click: () => { uiSound('ui.click'); tab = x.id; draw(true); } } }, T(`national.tab.${x.id}`))));
    const extra = [];
    if (tabDef.id === 'research') extra.push(h('button', { type: 'button', class: 'sheet-link', on: { click: () => { uiSound('ui.click'); ctx.hud.openPanel('tech'); } } }, icon('flask'), h('span', null, T('hud.tech.openHint'))));
    if (tabDef.id === 'field') extra.push(h('button', { type: 'button', class: 'sheet-link', on: { click: () => { uiSound('ui.click'); ctx.hud.openPanel('teams'); } } }, icon('users'), h('span', null, T('hud.teams.openHint'))));
    const shown = tabDef.id === 'research' ? [] : acts;
    setKids(list, ...extra, ...(shown.length ? shown.map(card) : extra.length ? [] : [h('p', { class: 'hud-empty' }, T('hud.act.none'))]));
    if (focusKey) el.querySelector(`[data-akey="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
  }
  draw(true);
  return { el, update: () => draw(false), destroy() { picked.clear(); } };
}
export { fmtNum };
