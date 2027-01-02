// Generic action cards generated from sim.listActions(): nothing about the catalogue is hard-coded here.
// A card walks the action's parameters in order: enumerable ones become option buttons, a country parameter comes
// from the current scope or from a click on the globe, and the last step shows cost / availability from previewAction.
import { h, T, t, icon, costChips, reasonText, Pips, sig, countryName, regionName, fmtNum, setKids, addKids } from './util.js';
import { ProgressRing } from '../kit/display.js';
import { getLang, hasKey } from '../../i18n/index.js';
import { uiSound } from '../kit/sound.js';

export const CAT_ICON = { genomics: 'dna', surveillance: 'radar', field: 'users', npi: 'shield', health: 'hospital', research: 'flask', vaccine: 'syringe', comms: 'megaphone', governance: 'scales' };
const scopeSig = (s) => (s ? `${s.kind}:${s.id ?? ''}` : 'global');

/** Option lists for parameters the sim does not expand itself (second enumerable parameter). */
function catalogFor(sim, type) {
  switch (type) {
    case 'task': return sim.TEAM_TASKS.map((x) => ({ value: x.id, labelKey: x.nameKey, descKey: x.descKey }));
    case 'posture': return sim.POSTURES.map((x) => ({ value: x.id, labelKey: x.nameKey }));
    case 'npi': return sim.NPIS.map((x) => ({ value: x.id, labelKey: x.nameKey, descKey: x.descKey }));
    case 'policy': return sim.VAX_POLICIES.map((x) => ({ value: x.id, labelKey: x.nameKey, descKey: x.descKey }));
    case 'program': return sim.SURV_PROGRAMS.map((x) => ({ value: x.id, labelKey: x.nameKey, descKey: x.descKey }));
    case 'level': return [0, 1, 2, 3].map((v) => ({ value: v, labelKey: `sim.level.${v}` }));
    case 'advisory': return [0, 1, 2].map((v) => ({ value: v, labelKey: `sim.advisory.${v}` }));
    // national parameters (SIM_API §13): fixed lists the engine does not expand for a second step
    case 'alert': return [0, 1, 2, 3, 4].map((v) => ({ value: v, labelKey: `sim.nat.alert.${v}` }));
    case 'strategy': return ['zero', 'coexist', 'none'].map((v) => ({ value: v, labelKey: `sim.nat.strategy.${v}` }));
    case 'tier': return (sim.BORDER_TIERS || []).map((x) => ({ value: x.id, labelKey: `sim.nat.tier.${x.id}` }));
    case 'btest': case 'bcrew': return [0, 1, 2].map((v) => ({ value: v, labelKey: `sim.nat.${type}.${v}` }));
    case 'qdays': return [0, 7, 10, 14].map((v) => ({ value: v, labelKey: `sim.nat.qdays.${v}` }));
    case 'vsource': return ['a', 'b', 'pool'].map((v) => ({ value: v, labelKey: `sim.nat.vsource.${v}` }));
    case 'vpriority': return (sim.VAX_PRIORITIES || []).map((v) => ({ value: v, labelKey: `sim.nat.vpriority.${v}` }));
    case 'stance': return (sim.BRIEF_STANCES || []).map((v) => ({ value: v, labelKey: `sim.nat.stance.${v}` }));
    case 'toggle': return [1, 0].map((v) => ({ value: v, labelKey: `sim.toggle.${v}` }));
    default: return [];
  }
}
/** A pack action has no keys: its name and description are trilingual objects ({ zh, en, ja }). */
const tri = (o) => () => { const l = getLang(); const k = l === 'zh-TW' ? 'zh' : l; return String(o?.[k] ?? o?.en ?? o?.zh ?? ''); };
const nameOf = (d) => (d.nameKey ? T(d.nameKey) : d.name && typeof d.name === 'object' ? T(tri(d.name)) : T('hud.act.order'));
const descOf = (d) => (d.descKey ? T(d.descKey) : d.desc && typeof d.desc === 'object' ? T(tri(d.desc)) : '');
const pickLabel = (type) => (hasKey(`hud.act.pick.${type}`) ? T(`hud.act.pick.${type}`) : hasKey(`national.desk.param.${type}`) ? T(`national.desk.param.${type}`) : T('hud.act.pick.option'));
const DESC_FOR = { program: (v) => `sim.surv.${v}.desc`, task: (v) => `sim.task.${v}.desc`, npi: (v) => `sim.npi.${v}.desc`, policy: (v) => `sim.vaxpol.${v}.desc`, tech: (v) => `sim.tech.${v}.desc` };

/**
 * ActionList(ctx, { scope: () => Scope, filter?: (descriptor) => boolean, empty?: T }) → { el, update(), destroy() }
 * ctx.game: { state, world, sim, perform(action, descriptor) → Promise<{ok}>, pickTarget(opts) → Promise<id|null>, view() }
 */
export function ActionList(ctx, { scope, filter = () => true, empty = T('hud.act.none'), maxOptions = 8 } = {}) {
  const { sim } = ctx; const game = ctx.game;
  const el = h('div', { class: 'act-list' });
  let lastSig = ''; const wizard = new Map(); // descriptor id → { chosen: {param: value}, step }

  function describe(list) {
    let s = '';
    for (const d of list) {
      s += `${d.id}:${d.available ? 1 : 0}:${d.reason || ''}:${d.cost?.funds}:${d.cost?.pc}:${d.cooldown || 0}`;
      if (d.options) for (const o of d.options) s += `,${o.value}${o.available ? 1 : 0}${o.cost?.funds}/${o.cost?.pc}${o.level ?? ''}${o.status ?? ''}${o.cooldown || ''}`;
      const w = wizard.get(d.id); if (w) s += `#${JSON.stringify(w.chosen)}`;
      s += ';';
    }
    return s;
  }

  function update(force = false) {
    const sc = scope();
    const hiddenCats = ctx.ext?.hiddenActionCategories; const isHidden = (d) => !!hiddenCats && (hiddenCats.includes(d.cat) || (Array.isArray(d.tags) && d.tags.includes('hidden')));
    const list = sim.listActions(game.state, game.world, sc).filter((d) => !isHidden(d) && filter(d));
    const s = sig(scopeSig(sc), describe(list));
    if (!force && s === lastSig) return;
    lastSig = s;
    const active = document.activeElement; const focusKey = el.contains(active) ? active.dataset.akey : null;
    setKids(el, ...(list.length ? list.map((d) => card(d, sc)) : [h('p', { class: 'hud-empty' }, empty)]));
    if (focusKey) el.querySelector(`[data-akey="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
  }

  const resolved = (p, sc, chosen) => (p.type === 'scope' ? true : p.type === 'country' ? sc?.kind === 'country' || chosen.country !== undefined : chosen[p.name] !== undefined);
  const pending = (d, sc, chosen) => d.params.filter((p) => !resolved(p, sc, chosen));

  function baseAction(d, sc, chosen) {
    const a = { type: d.id, ...chosen };
    for (const p of d.params) { if (p.type === 'scope') a.scope = sc?.kind ? sc : { kind: 'global' }; else if (p.type === 'country' && a.country === undefined && sc?.kind === 'country') a.country = sc.id; }
    return a;
  }
  const setStep = (d, chosen) => { wizard.set(d.id, { chosen }); update(true); };
  async function finish(d, sc, chosen) { wizard.delete(d.id); await game.perform(baseAction(d, sc, chosen), d); update(true); }
  async function pickCountry(d, sc, chosen, last) {
    const id = await game.pickTarget({ titleKey: d.nameKey || 'hud.act.order' });
    if (!id) { update(true); return; }
    if (last) await finish(d, sc, { ...chosen, country: id }); else setStep(d, { ...chosen, country: id });
  }
  const refuse = (d, reason, cooldown) => { uiSound('ui.error'); game.notify({ tone: 'warning', title: nameOf(d), message: reasonText(reason, cooldown) }); };

  function optionButton(d, sc, p, o, chosen, last) {
    const action = { ...baseAction(d, sc, chosen), [p.name]: o.value };
    let avail = o.available; let reason = o.reason; let cost = o.cost; let cooldown = o.cooldown;
    if (last) { const pv = sim.previewAction(game.state, game.world, action); avail = pv.ok; reason = pv.reason; cost = pv.cost; cooldown = pv.cooldown; }
    else if (avail === undefined || reason === 'sim.reason.already_there' || reason === 'sim.reason.no_funds') avail = true; // verdict depends on later steps
    const descKey = o.descKey || DESC_FOR[p.type]?.(o.value);
    const pips = p.type === 'program' && Number.isInteger(o.level) ? Pips(3) : p.type === 'level' ? Pips(3) : null;
    pips?.set(p.type === 'level' ? o.value : o.level);
    return h('button', {
      type: 'button', class: ['act-opt', !avail && 'is-off'], 'aria-disabled': avail ? undefined : 'true', dataset: { akey: `${d.id}|${p.name}|${o.value}` },
      title: !avail ? reasonText(reason, cooldown) : descKey ? T(descKey) : undefined,
      on: { click: () => { if (!avail) { refuse(d, reason, cooldown); return; } uiSound('ui.click'); const next = { ...chosen, [p.name]: o.value }; if (last) finish(d, sc, next); else setStep(d, next); } },
    },
    h('span', { class: 'act-opt-main' }, h('span', { class: 'act-opt-label' }, o.name && typeof o.name === 'object' && !o.params ? T(tri(o.name)) : T(o.labelKey, o.params)), pips,
      o.status && h('span', { class: ['tag', `tag-${o.status}`] }, T(`sim.teamst.${o.status}`))),
    h('span', { class: 'act-opt-side' }, !avail ? h('span', { class: 'act-why' }, reasonText(reason, cooldown)) : last ? costChips(cost, { showFree: false }) : icon('chevronRight')));
  }

  function crumb(p, v) {
    if (p.type === 'country') return T(() => countryName(game.world, v));
    if (p.type === 'team') return T('sim.team.label', { n: v });
    const o = catalogFor(sim, p.type).find((x) => x.value === v);
    return o ? T(o.labelKey) : String(v);
  }

  function card(d, sc) {
    const chosen = wizard.get(d.id)?.chosen || {};
    const todo = pending(d, sc, chosen); const step = todo[0]; const last = todo.length <= 1;
    const picked = d.params.filter((p) => chosen[p.name] !== undefined);
    const ring = d.cooldown && d.cooldownDays ? ProgressRing({ value: d.cooldown / d.cooldownDays, size: 2.1, tone: 'amber', text: () => String(d.cooldown), label: T('hud.reason.cooldown', { n: d.cooldown }) }) : null;
    const head = h('header', { class: 'act-head' },
      h('span', { class: 'act-icon' }, icon(CAT_ICON[d.cat] || 'target')),
      h('div', { class: 'act-title' }, h('h4', null, nameOf(d)),
        picked.length ? h('div', { class: 'act-crumbs' }, picked.map((p) => h('span', { class: 'chip chip-sel' }, crumb(p, chosen[p.name]))),
          h('button', { type: 'button', class: 'link-btn', dataset: { akey: `${d.id}|back` }, on: { click: () => { wizard.delete(d.id); update(true); } } }, T('hud.act.restart'))) : null),
      ring);
    const body = h('div', { class: 'act-body' }, h('p', { class: 'act-desc' }, descOf(d)));
    if (step && step.type !== 'country') {
      const firstEnum = d.params.find((p) => p.type !== 'country' && p.type !== 'scope');
      let opts = step === firstEnum && d.options ? d.options : catalogFor(sim, step.type);
      let hidden = 0;
      if (opts.length > maxOptions) { const on = opts.filter((o) => o.available !== false); const keep = (on.length ? on : opts).slice(0, maxOptions); hidden = opts.length - keep.length; opts = keep; }
      addKids(body, h('div', { class: 'act-step' }, pickLabel(step.type)),
        opts.length ? h('div', { class: ['act-opts', (step.type === 'level' || step.type === 'advisory') && 'act-opts-row'] }, opts.map((o) => optionButton(d, sc, step, o, chosen, last)))
          : h('p', { class: 'act-why' }, reasonText(d.reason || 'sim.reason.no_options')),
        hidden > 0 ? h('p', { class: 'act-more' }, T(step.type === 'tech' ? 'hud.act.moreTech' : 'hud.act.more', { n: hidden })) : '');   // research is not narrowed by a country: the rest is locked, and the tree says why
    } else {
      const target = !!step;
      const pv = target ? { ok: d.available !== false || !!picked.length, reason: d.reason, cost: d.cost } : sim.previewAction(game.state, game.world, baseAction(d, sc, chosen));
      const btn = h('button', {
        type: 'button', class: ['btn', 'btn-sm', pv.ok ? 'btn-primary' : 'btn-secondary', 'act-go'], 'aria-disabled': pv.ok ? undefined : 'true', dataset: { akey: `${d.id}|go` },
        on: { click: () => { if (!pv.ok) { refuse(d, pv.reason, pv.cooldown ?? d.cooldown); return; } uiSound('ui.click'); if (target) pickCountry(d, sc, chosen, last); else finish(d, sc, chosen); } },
      }, icon(target ? 'target' : 'check'), h('span', { class: 'btn-label' }, T(target ? 'hud.act.chooseTarget' : 'hud.act.execute')));
      addKids(body, h('div', { class: 'act-foot' }, h('div', { class: 'act-cost' }, target ? h('span', { class: 'chip chip-free' }, T('hud.act.costByTarget')) : costChips(pv.cost)),
        !pv.ok && h('span', { class: 'act-why' }, reasonText(pv.reason, pv.cooldown ?? d.cooldown)), btn));
    }
    return h('article', { class: ['act-card', !d.available && 'is-off'], dataset: { action: d.id } }, head, body);
  }

  return { el, update, reset() { wizard.clear(); lastSig = ''; }, destroy() { wizard.clear(); } };
}

/** Human label for a scope. */
export const scopeLabel = (world, sc) => (!sc || sc.kind === 'global' ? T('hud.scope.global') : sc.kind === 'region' ? T(() => regionName(world, sc.id)) : T(() => countryName(world, sc.id)));
export { fmtNum, t };
