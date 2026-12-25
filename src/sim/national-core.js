// Built-in national core (since round 2): generic national-command actions, endings, objectives and events. Country packs
// (e.g. Taiwan) add their own content on top through config; everything here is country-agnostic.
import { rnd } from './rng.js';
import { wcache } from './worldcache.js';
import { clamp, clamp01, emit } from './util.js';
import { meter, addMeter, orderAlert, homeSlots, setStrategy, holdBriefing, nationalCache, BRIEF_STANCES, VAX_SOURCES, VAX_PRIORITIES, BORDER_TIERS } from './national.js';

const R = (k) => 'sim.reason.' + k;
const N = (id, cat, params = [], extra = {}) => Object.freeze({ id, cat, nameKey: `sim.action.${id}.name`, descKey: `sim.action.${id}.desc`, params: Object.freeze(params), cooldown: 0, modes: Object.freeze(['national']), ...extra });
/** params[].type additions: alert (0–4) | strategy | fregion (foreign region id) | tier (0–3) | hregion (home region) | vsource | vpriority | stance | toggle (0/1). */
export const NATIONAL_ACTIONS = Object.freeze([
  N('nat.alert', 'command', [{ name: 'scope', type: 'scope' }, { name: 'level', type: 'alert' }], { cooldown: 3 }),
  N('nat.strategy', 'command', [{ name: 'strategy', type: 'strategy' }], { cooldown: 30 }),
  N('nat.local.summit', 'command', [], { cooldown: 7 }),
  N('nat.ly.report', 'command', [], { cooldown: 30 }),
  N('nat.budget.special', 'command', [], { cooldown: 120 }),
  N('nat.relief', 'command', [], { cooldown: 60 }),
  N('nat.border.tier', 'border', [{ name: 'region', type: 'fregion' }, { name: 'tier', type: 'tier' }]),
  N('nat.border.testing', 'border', [{ name: 'level', type: 'btest' }], { cooldown: 7 }),
  N('nat.border.quarantine', 'border', [{ name: 'days', type: 'qdays' }], { cooldown: 7 }),
  N('nat.border.crew', 'border', [{ name: 'level', type: 'bcrew' }], { cooldown: 7 }),
  N('nat.border.hotels', 'border', [], { cooldown: 14 }),
  N('nat.border.facility', 'border', [], { cooldown: 21 }),
  N('nat.trace.hire', 'tracing', [], { cooldown: 14 }),
  N('nat.trace.mobilise', 'tracing', [], { cooldown: 45 }),
  N('nat.iso.fence', 'tracing', [], { cooldown: 90 }),
  N('nat.iso.compensate', 'tracing', [{ name: 'on', type: 'toggle' }], { cooldown: 14 }),
  N('nat.iso.expand', 'health', [], { cooldown: 14 }),
  N('nat.beds.wards', 'health', [{ name: 'region', type: 'hregion' }], { cooldown: 21 }),
  N('nat.beds.transfer', 'health', [], { cooldown: 30 }),
  N('nat.supply.production', 'supply', [], { cooldown: 30 }),
  N('nat.supply.ration', 'supply', [{ name: 'on', type: 'toggle' }], { cooldown: 14 }),
  N('nat.supply.requisition', 'supply', [], { cooldown: 30 }),
  N('nat.supply.tests', 'supply', [], { cooldown: 21 }),
  N('nat.supply.antivirals', 'supply', [], { cooldown: 45 }),
  N('nat.vax.order', 'vaccine', [{ name: 'source', type: 'vsource' }], { cooldown: 20 }),
  N('nat.vax.domestic', 'vaccine', []),
  N('nat.vax.eua', 'vaccine', []),
  N('nat.vax.priority', 'vaccine', [{ name: 'priority', type: 'vpriority' }], { cooldown: 14 }),
  N('nat.brief', 'comms', [{ name: 'stance', type: 'stance' }]),
  N('nat.brief.default', 'comms', [{ name: 'stance', type: 'stance' }]),
]);
/** Global-agency actions that make no sense for a national commander (hidden / rejected in national mode). */
export const NATIONAL_HIDDEN = new Set(['npi.posture', 'travel.advisory', 'vax.policy', 'gov.donor', 'gov.ihr', 'gov.pressure', 'gov.incentive', 'comms.briefing', 'npi.fund']);

const nat = (s) => s.nat;
const scopeOk = (s, w, sc) => sc && typeof sc === 'object' && ['home', 'global', 'region', 'country'].includes(sc.kind) && homeSlots(s, w, sc).length > 0;
const popM = (s) => s.nat.pop / 1e6;
const maxLv = (s) => { let x = 0; for (const v of s.nat.alert.lv) if (v > x) x = v; return x; };
const toggle = (get, set, extra) => ({
  check: (s, w, a) => (![0, 1, true, false].includes(a.on) ? R('bad_params') : !!get(s) === !!a.on ? R('already_set') : null),
  cost: () => ({ funds: 0, pc: 1 }), run: (s, w, a) => { set(s, a.on ? 1 : 0); if (extra) extra(s, w, a.on ? 1 : 0); },
});

export const NATIONAL_HANDLERS = {
  'nat.alert': {
    check: (s, w, a) => (!scopeOk(s, w, a.scope) || ![0, 1, 2, 3, 4].includes(a.level) ? R('bad_params') : homeSlots(s, w, a.scope).every((k) => nat(s).alert.lv[k] === a.level) ? R('already_set') : null),
    cost: (s, w, a) => { const sl = homeSlots(s, w, a.scope), cur = Math.min(...sl.map((k) => nat(s).alert.lv[k])); const k = a.scope.kind === 'country' ? 1 : a.scope.kind === 'region' ? 2 : 4; return { funds: 0, pc: a.level <= cur ? 0 : a.level <= nat(s).alert.suggested ? 1 : Math.max(1, Math.round((a.level - 1) * k * 0.75)) }; },   // an order the published criteria call for costs next to nothing
    key: (a) => (a.scope.kind === 'home' || a.scope.kind === 'global' ? 'home' : a.scope.kind + ':' + a.scope.id),
    run: (s, w, a) => {
      const n = nat(s), sl = homeSlots(s, w, a.scope), before = maxLv(s), up = sl.some((k) => a.level > n.alert.lv[k]);
      const partial = sl.length < n.n;
      const r = orderAlert(s, w, sl, a.level);
      // an order without warning strains the counties; a partial order is read as singling them out
      if (up && a.level >= 3) addMeter(s, 'local', (s.cd['a:nat.local.summit'] !== undefined && s.day - s.cd['a:nat.local.summit'] <= 7 ? -1 : -4) - (partial ? 1 : 0));
      if (a.level > n.alert.suggested + 1) { s.meters.conf = clamp01(s.meters.conf - 0.015 * (a.level - n.alert.suggested - 1)); s.flags['nat.overreach'] = (s.flags['nat.overreach'] || 0) + 1; }
      if (a.level < n.alert.suggested - 1 && a.level < before) { s.meters.cred = clamp01(s.meters.cred - 0.02); s.flags['nat.early_ease'] = (s.flags['nat.early_ease'] || 0) + 1; }
      if (a.level >= 3 && before < 3) emit(s, { type: 'milestone', key: 'sim.nat.news.alert.' + a.level, params: { level: a.level }, sev: 'critical', cine: 'alert_' + a.level });
      else emit(s, { type: 'news', key: 'sim.nat.news.alert_set', params: { level: a.level, days: r.delay }, sev: a.level >= 2 ? 'warn' : 'info' });
      if (s.detect.respondDay < 0 && s.detect.detectDay >= 0 && a.level >= 1) s.detect.chk.coord = s.detect.chk.coord < 0 ? s.day : s.detect.chk.coord;
      return { ackDays: r.delay, lastToAcknowledge: r.lastNode, ...(r.declined ? { adopted: r.adopted, declined: r.declined } : {}) };
    },
  },
  'nat.strategy': {
    check: (s, w, a) => (!['zero', 'coexist', 'none'].includes(a.strategy) ? R('bad_params') : nat(s).strategy === a.strategy ? R('already_set') : nat(s).strategy === 'coexist' ? R('irreversible') : null),
    cost: (s, w, a) => ({ funds: 0, pc: a.strategy === 'coexist' ? 8 : 3 }),
    run: (s, w, a) => {
      const n = nat(s);
      if (a.strategy === 'coexist') {                       // judged by what stands behind it on the day
        const ready = (n.agg.vax >= 0.7 ? 1 : 0) + (n.sup.antiv > 0 ? 1 : 0) + (n.agg.hospMax < 0.5 ? 1 : 0);
        s.flags['nat.coexist_ready'] = ready;
        s.meters.conf = clamp01(s.meters.conf + (ready >= 2 ? 0.03 : -0.05)); addMeter(s, 'ly', ready >= 2 ? 2 : -6);
      }
      setStrategy(s, w, a.strategy);
    },
  },
  'nat.local.summit': { check: () => null, cost: () => ({ funds: 0, pc: 2 }), run: (s) => { addMeter(s, 'local', 6 + 4 * s.meters.cred); addMeter(s, 'data', 1.5); } },
  'nat.ly.report': {
    check: () => null, cost: () => ({ funds: 0, pc: 3 }),
    run: (s) => { const honest = s.meters.cred >= 0.55; addMeter(s, 'ly', honest ? 7 : 2); if (!honest) s.meters.cred = clamp01(s.meters.cred - 0.01); },
  },
  'nat.budget.special': {
    check: (s) => (meter(s, 'ly') < 25 ? R('need_legislature') : s.detect.detectDay < 0 ? R('need_detection') : null), cost: () => ({ funds: 0, pc: 6 }),
    run: (s) => { const amt = Math.round((90 + 14 * popM(s)) * (0.5 + meter(s, 'ly') / 100)); s.res.funds += amt; addMeter(s, 'ly', -8); s.stats.donorFunds += amt; emit(s, { type: 'news', key: 'sim.nat.news.special_budget', params: { amount: amt }, sev: 'good' }); return { funds: amt }; },
  },
  'nat.relief': {
    check: (s) => (nat(s).agg.econ > 0.97 ? R('not_needed') : null), cost: (s) => ({ funds: Math.round(20 + 4 * popM(s)), pc: 0 }),
    run: (s, w) => { const m = s.main; for (const i of nationalCache(s, w).nodes) { m.eco[i] = clamp(m.eco[i] + 0.035, 0.2, 1); m.tru[i] = clamp(m.tru[i] + 0.012, 0.05, 0.95); m.fat[i] = clamp01(m.fat[i] - 0.02); } addMeter(s, 'ly', 2); },
  },
  'nat.border.tier': {
    check: (s, w, a) => {
      const n = nat(s), all = a.region === 'all';
      if ((!all && !Object.prototype.hasOwnProperty.call(n.border.tiers, a.region)) || ![0, 1, 2, 3].includes(a.tier)) return R('bad_params');
      return (all ? Object.values(n.border.tiers).every((t) => t === a.tier) : n.border.tiers[a.region] === a.tier) ? R('already_set') : null;
    },
    cost: (s, w, a) => { const cur = a.region === 'all' ? Math.min(...Object.values(nat(s).border.tiers)) : nat(s).border.tiers[a.region] ?? 0; return { funds: 0, pc: a.tier > cur ? (a.region === 'all' ? 4 : 1) + (a.tier === 3 ? 2 : 0) : 0 }; },
    key: (a) => a.region,
    run: (s, w, a) => {
      const n = nat(s), nc = nationalCache(s, w), m = s.main, wc = wcache(w);
      for (const r of a.region === 'all' ? nc.fRegions : [a.region]) {
        const was = n.border.tiers[r]; n.border.tiers[r] = a.tier;
        let cases = 0, pop = 0; for (const i of nc.fMembers[r]) { cases += m.r7[i] * 7; pop += wc.pop[i]; }
        const inc = cases * 1e5 / Math.max(1, pop);
        if (a.tier >= 2 && was < 2 && inc < 0.5 && s.detect.detectDay >= 0) { s.meters.sol = clamp01(s.meters.sol - 0.01); addMeter(s, 'intl', -1.5); }   // closing on a region with no outbreak
        if (a.tier < was && inc > 15) s.flags['nat.reopened_hot'] = (s.flags['nat.reopened_hot'] || 0) + 1;
      }
      if (a.tier === 3 && a.region === 'all') emit(s, { type: 'milestone', key: 'sim.nat.news.border_closed', sev: 'critical', cine: 'border_closed' });
    },
  },
  'nat.border.testing': {
    check: (s, w, a) => (![0, 1, 2].includes(a.level) ? R('bad_params') : nat(s).border.test === a.level ? R('already_set') : a.level > 0 && !s.main.dx ? R('need_diagnostics') : null),
    cost: (s, w, a) => ({ funds: a.level > nat(s).border.test ? Math.round(4 * a.level + popM(s) * 0.3) : 0, pc: 0 }), run: (s, w, a) => { nat(s).border.test = a.level; },
  },
  'nat.border.quarantine': {                               // since round 4: quarantine every arrival without cutting travel volume
    check: (s, w, a) => (![0, 7, 10, 14].includes(a.days) ? R('bad_params') : (nat(s).border.q || 0) === a.days ? R('already_set') : null),
    cost: (s, w, a) => ({ funds: a.days > (nat(s).border.q || 0) ? Math.round(3 + popM(s) * 0.2) : 0, pc: a.days > 0 ? 2 : 0 }), run: (s, w, a) => { nat(s).border.q = a.days; },
  },
  'nat.border.crew': {
    check: (s, w, a) => (![0, 1, 2].includes(a.level) ? R('bad_params') : nat(s).border.crew === a.level ? R('already_set') : null),
    cost: (s, w, a) => ({ funds: 0, pc: a.level > nat(s).border.crew ? a.level : 0 }), run: (s, w, a) => { nat(s).border.crew = a.level; },
  },
  'nat.border.hotels': {
    check: () => null, cost: (s) => ({ funds: Math.round(6 + 1.2 * popM(s)), pc: 0 }),
    run: (s) => { const add = Math.round(nat(s).pop * 0.0006); nat(s).border.hotel += add; return { rooms: add }; },
  },
  'nat.border.facility': {
    check: () => null, cost: (s) => ({ funds: Math.round(10 + 1.5 * popM(s)), pc: 1 }),
    run: (s) => { const add = Math.round(nat(s).pop * 0.00015); nat(s).border.facility += add; return { beds: add }; },
  },
  'nat.trace.hire': {
    check: (s) => (nat(s).trace.train.reduce((x, t) => x + t.n, 0) + nat(s).trace.staff > nat(s).pop * 0.0012 ? R('max_level') : null),
    cost: (s) => ({ funds: Math.round(5 + 0.9 * popM(s)), pc: 0 }),
    run: (s) => { const add = Math.max(20, Math.round(nat(s).pop * 0.00003)); nat(s).trace.train.push({ day: s.day + 14, n: add }); return { staff: add, readyDay: s.day + 14 }; },
  },
  'nat.trace.mobilise': {
    check: (s) => (nat(s).trace.lent > 0 ? R('already_set') : null), cost: () => ({ funds: 3, pc: 4 }),
    run: (s) => { const n = nat(s), add = Math.round(n.trace.staff * 0.8); n.trace.lent = add; n.trace.lentUntil = s.day + 45; addMeter(s, 'local', -3); addMeter(s, 'burn', 4); return { staff: add, until: n.trace.lentUntil }; },
  },
  'nat.iso.fence': {
    check: () => null, cost: () => ({ funds: 8, pc: 3 }),
    run: (s, w) => { addMeter(s, 'priv', 14); s.flags['nat.fence'] = s.day + 90; for (const i of nationalCache(s, w).nodes) s.grants.push({ k: 'trace', ci: i, until: s.day + 90 }); s.flags.authoritarian = (s.flags.authoritarian || 0) + 1; },
  },
  'nat.iso.compensate': toggle((s) => s.nat.iso.pay, (s, v) => { s.nat.iso.pay = v; }, (s, w, v) => { addMeter(s, 'ly', v ? -1 : -3); }),
  'nat.iso.expand': {
    check: () => null, cost: (s) => ({ funds: Math.round(8 + 1.4 * popM(s)), pc: 0 }),
    run: (s) => { const add = Math.round(nat(s).pop * 0.0003); nat(s).iso.beds += add; return { beds: add }; },
  },
  'nat.beds.wards': {
    check: (s, w, a) => (!Object.prototype.hasOwnProperty.call(nat(s).iso.wards, a.region) ? R('bad_params') : nat(s).iso.wards[a.region] >= 2 ? R('max_level') : null),
    cost: (s, w, a) => { let p = 0; const wc = wcache(w); for (const i of w.regions[a.region]?.members || []) p += wc.pop[i]; return { funds: Math.round(6 + 3.5 * p / 1e6), pc: 1 }; },
    key: (a) => a.region,
    run: (s, w, a) => { nat(s).iso.wards[a.region]++; addMeter(s, 'burn', 2); return { level: nat(s).iso.wards[a.region] }; },
  },
  'nat.beds.transfer': {
    check: (s) => (nat(s).iso.pool > s.day ? R('already_set') : null), cost: () => ({ funds: 6, pc: 3 }),
    run: (s) => { nat(s).iso.pool = s.day + 30; addMeter(s, 'local', -2); },
  },
  'nat.supply.production': {
    check: (s) => (nat(s).sup.prod >= 3 ? R('max_level') : null), cost: (s) => ({ funds: Math.round(12 + 1.6 * popM(s)), pc: 0 }),
    run: (s) => { nat(s).sup.prod = Math.min(3, nat(s).sup.prod + 0.7); addMeter(s, 'supply', 4); s.flags['nat.mask_team'] = 1; },
  },
  'nat.supply.ration': toggle((s) => s.nat.sup.ration, (s, v) => { s.nat.sup.ration = v; }, (s, w, v) => { if (v) { addMeter(s, 'supply', 5); for (const i of nationalCache(s, w).nodes) s.main.tru[i] = clamp(s.main.tru[i] + 0.008, 0.05, 0.95); } }),
  'nat.supply.requisition': {
    check: () => null, cost: () => ({ funds: 4, pc: 4 }),
    run: (s) => { addMeter(s, 'supply', 16); addMeter(s, 'ly', -3); addMeter(s, 'intl', -2); },
  },
  'nat.supply.tests': {
    check: (s) => (!s.main.dx ? R('need_diagnostics') : null), cost: (s) => ({ funds: Math.round(6 + 1.1 * popM(s)), pc: 0 }),
    run: (s) => { const add = Math.round(nat(s).pop * 0.25); nat(s).sup.tests += add; return { tests: add }; },
  },
  'nat.supply.antivirals': {
    check: (s) => (!s.main.tx.ready ? R('need_therapeutic') : null), cost: (s) => ({ funds: Math.round(10 + 1.8 * popM(s)), pc: 0 }),
    run: (s) => { const add = Math.round(nat(s).pop * 0.03); nat(s).sup.antiv += add; return { courses: add }; },
  },
  'nat.vax.order': {
    check: (s, w, a) => {
      if (!['a', 'b', 'pool'].includes(a.source)) return R('bad_params');
      if (s.path.counter && s.path.counter.vaxBaseDay == null && !s.path.counter.vax && !s.main.vax.ready) return R('no_candidate');
      const open = nat(s).vx.orders.filter((o) => !o.done && o.kind === a.source).length;
      return open >= 2 ? R('in_progress') : s.know.identified || s.main.vax.ready ? null : R('need_identification');
    },
    cost: (s, w, a) => { const src = VAX_SOURCES[a.source] || VAX_SOURCES.a; return { funds: Math.round(src.share * popM(s) * src.cost * 10) / 1, pc: a.source === 'pool' ? 2 : 1 }; },
    key: (a) => a.source,
    run: (s, w, a) => {
      const n = nat(s), src = VAX_SOURCES[a.source], doses = Math.round(n.pop * src.share);
      const early = !s.main.vax.ready;                                  // advance purchase: cheaper place in the queue, real risk of slips
      const lead = Math.round(src.lead * (early ? 0.7 : 1) * (1.25 - meter(s, 'intl') / 200) * (0.85 + 0.3 * rnd(s.rng)));
      const o = { id: n.vx.next++, kind: a.source, doses, left: doses, eta: s.day + lead, placed: s.day };
      n.vx.orders.push(o); if (early) s.flags['nat.advance_purchase'] = 1;
      return { order: o.id, doses, eta: o.eta };
    },
  },
  'nat.vax.domestic': {
    check: (s) => (nat(s).vx.domestic ? R('already_set') : !s.know.identified ? R('need_identification') : null), cost: (s) => ({ funds: Math.round(25 + 2 * popM(s)), pc: 2 }),
    run: (s) => { const n = nat(s), doses = Math.round(n.pop * VAX_SOURCES.domestic.share); n.vx.domestic = 1; n.vx.orders.push({ id: n.vx.next++, kind: 'domestic', doses, left: doses, eta: s.day + Math.round(VAX_SOURCES.domestic.lead * (0.9 + 0.3 * rnd(s.rng))), placed: s.day }); s.flags['nat.domestic_vaccine'] = 1; },
  },
  'nat.vax.eua': {
    check: (s) => (nat(s).vx.orders.some((o) => o.kind === 'domestic' && !o.done && !o.eua) ? null : R('no_candidate')), cost: () => ({ funds: 0, pc: 4 }),
    run: (s) => {
      const n = nat(s), o = n.vx.orders.find((x) => x.kind === 'domestic' && !x.done && !x.eua);
      o.eua = 1;
      if (!o.ready) { o.eta = s.day + 10; n.vx.euaEarly = 1; s.meters.cred = clamp01(s.meters.cred - 0.04); addMeter(s, 'ly', -5); s.flags['nat.eua_early'] = 1; }   // approved on immunobridging before the trial reads out
      else { o.eta = s.day + 7; addMeter(s, 'ly', 2); }
    },
  },
  'nat.vax.priority': {
    check: (s, w, a) => (!VAX_PRIORITIES.includes(a.priority) ? R('bad_params') : nat(s).vx.priority === a.priority ? R('already_set') : null), cost: () => ({ funds: 0, pc: 1 }),
    run: (s, w, a) => { nat(s).vx.priority = a.priority; },
  },
  'nat.brief': {
    check: (s, w, a) => (!BRIEF_STANCES.includes(a.stance) ? R('bad_params') : s.detect.detectDay < 0 ? R('need_detection') : s.day < nat(s).brief.due - (nat(s).phase >= 3 && nat(s).phase <= 4 ? 3 : 7) + 1 && nat(s).brief.held > 0 ? R('too_soon') : null),
    cost: () => ({ funds: 0, pc: 0 }), run: (s, w, a) => { holdBriefing(s, w, a.stance, false); },
  },
  'nat.brief.default': {
    check: (s, w, a) => (!BRIEF_STANCES.includes(a.stance) ? R('bad_params') : nat(s).brief.def === a.stance ? R('already_set') : null), cost: () => ({ funds: 0, pc: 0 }), quiet: true,
    run: (s, w, a) => { nat(s).brief.def = a.stance; },
  },
};

export function nationalOptions(state, world, type) {
  const n = state.nat, nc = nationalCache(state, world);
  switch (type) {
    case 'alert': return [0, 1, 2, 3, 4].map((v) => ({ value: v, labelKey: 'sim.nat.alert.' + v }));
    case 'strategy': return ['zero', 'coexist', 'none'].map((v) => ({ value: v, labelKey: 'sim.nat.strategy.' + v }));
    case 'fregion': return [{ value: 'all', labelKey: 'sim.nat.region.all' }, ...nc.fRegions.map((r) => ({ value: r, labelKey: 'sim.nat.region.item', name: world.regions[r]?.name || null, tier: n.border.tiers[r] }))];
    case 'tier': return BORDER_TIERS.map((t) => ({ value: t.id, labelKey: 'sim.nat.tier.' + t.id }));
    case 'btest': return [0, 1, 2].map((v) => ({ value: v, labelKey: 'sim.nat.btest.' + v }));
    case 'qdays': return [0, 7, 10, 14].map((v) => ({ value: v, labelKey: 'sim.nat.qdays.' + v }));
    case 'bcrew': return [0, 1, 2].map((v) => ({ value: v, labelKey: 'sim.nat.bcrew.' + v }));
    case 'hregion': return nc.hRegions.map((r) => ({ value: r, labelKey: 'sim.nat.region.item', name: world.regions[r]?.name || null, level: n.iso.wards[r] }));
    case 'vsource': return ['a', 'b', 'pool'].map((v) => ({ value: v, labelKey: 'sim.nat.vsource.' + v }));
    case 'vpriority': return VAX_PRIORITIES.map((v) => ({ value: v, labelKey: 'sim.nat.vpriority.' + v }));
    case 'stance': return BRIEF_STANCES.map((v) => ({ value: v, labelKey: 'sim.nat.stance.' + v }));
    case 'toggle': return [1, 0].map((v) => ({ value: v, labelKey: 'sim.toggle.' + v }));
    default: return null;
  }
}

// ------------------------------------------------------------------------------------------------ endings
const V = (v, op, x) => ({ v, op, x });
const T = (...list) => ({ any: list.map((t) => V('trigger', '==', t)) });
const NE = (id, tone, outcome, priority, when, roads) => Object.freeze({ id, tone, outcome, priority, when, immediate: false, titleKey: `sim.ending.${id}.title`, epilogueKey: `sim.ending.${id}.epilogue`, hintKey: `sim.ending.${id}.hint`, roads, modes: ['national'], builtin: true });
/** National endings as EndingDefs (first true in descending priority). `trigger` is the end trigger of the run. */
export const NATIONAL_ENDINGS = Object.freeze([
  NE('nat_overrun', 'catastrophic', 'catastrophe', 100, T('catastrophe', 'collapse'), ['nat_long_grind', 'nat_soft_landing', 'nat_zero']),
  NE('nat_split', 'grim', 'mandate_lost', 95, T('split'), ['nat_endured', 'nat_soft_landing', 'nat_no_confidence']),
  NE('nat_no_confidence', 'grim', 'mandate_lost', 90, T('mandate', 'no_confidence'), ['nat_endured', 'nat_soft_landing', 'nat_burnout']),
  NE('nat_hollow', 'pyrrhic', 'catastrophe', 85, T('ruin'), ['nat_fortress', 'nat_soft_landing', 'nat_endured']),
  NE('nat_long_grind', 'grim', 'endemic', 70, { all: [V('home.deathsPerMillion', '>=', 900)] }, ['nat_soft_landing', 'nat_endured', 'nat_overrun']),
  NE('nat_vaccine_scramble', 'grim', 'endemic', 65, { all: [V('nat.vaxLagDays', '>=', 150), V('home.vaxCoverage', '<', 0.4), V('home.deathsPerMillion', '>=', 150)] }, ['nat_soft_landing', 'nat_zero', 'nat_long_grind']),
  NE('nat_zero', 'triumphant', 'contained', 60, { all: [V('home.deathsPerMillion', '<', 25), { flag: 'nat.coexist', op: '==', x: 0 }, V('nat.peakBurn', '<', 60), V('nat.closedDays', '<', 300), V('home.repCases', '>', 0)] }, ['nat_fortress', 'nat_burnout', 'nat_soft_landing']),
  NE('nat_soft_landing', 'triumphant', 'endemic', 55, { all: [{ flag: 'nat.coexist' }, V('home.vaxCoverage', '>=', 0.48), V('home.hospOverloadDays', '<', 10), V('home.trust', '>=', 0.42), V('home.deathsPerMillion', '<', 500)] }, ['nat_zero', 'nat_long_grind', 'nat_vaccine_scramble']),
  NE('nat_burnout', 'pyrrhic', 'contained', 50, { all: [V('home.deathsPerMillion', '<', 200), V('nat.peakBurn', '>=', 60)] }, ['nat_zero', 'nat_soft_landing', 'nat_endured']),
  NE('nat_fortress', 'pyrrhic', 'contained', 45, { all: [V('home.deathsPerMillion', '<', 100), V('nat.closedDays', '>=', 300)] }, ['nat_zero', 'nat_soft_landing', 'nat_hollow']),
  NE('nat_endured', 'bittersweet', 'endemic', 0, { all: [] }, ['nat_soft_landing', 'nat_zero', 'nat_long_grind']),
]);

// ------------------------------------------------------------------------------------------------ objectives
const NO = (id, o) => Object.freeze({ id, titleKey: `sim.obj.${id}.title`, descKey: `sim.obj.${id}.desc`, modes: ['national'], weight: 4, builtin: true, ...o });
export const NATIONAL_OBJECTIVES = Object.freeze([
  NO('nat_first_brief', { days: 5, offer: { all: [V('home.repCases', '>', 0), { flag: 'nat.briefed', op: '==', x: 0 }] }, done: { flag: 'nat.briefed' }, reward: { pc: 3, conf: 0.015 }, weight: 6 }),
  NO('nat_trace', { days: 30, offer: { all: [V('nat.phase', '>=', 2), V('nat.traceLoad', '>', 0.6)] }, done: { all: [V('nat.traceLoad', '<', 0.8), V('day', '>=', 0)] }, hold: 14, reward: { funds: 30, conf: 0.02 } }),
  NO('nat_quarantine', { days: 30, offer: V('nat.quarLoad', '>', 1), done: V('nat.quarLoad', '<=', 1), reward: { funds: 20, cred: 0.02 } }),
  NO('nat_order', { days: 45, offer: { all: [V('identified', '>=', 1), V('nat.vaxOrdered', '==', 0), V('nat.vaxStock', '==', 0), V('home.vaxCoverage', '<', 0.3), V('nat.phase', '>=', 1)] }, done: V('nat.vaxOrdered', '>', 0), reward: { pc: 4, conf: 0.02 } }),
  NO('nat_coverage', { days: 200, offer: { all: [V('nat.vaxStock', '>', 0), V('home.vaxCoverage', '<', 0.3)] }, done: V('home.vaxCoverage', '>=', 0.6), reward: { funds: 60, conf: 0.04 } }),
  NO('nat_beds', { days: 45, offer: V('home.hospLoad', '>', 0.7), done: V('home.hospLoad', '<', 0.6), hold: 7, reward: { funds: 40, conf: 0.03 } }),
  NO('nat_supply', { days: 40, offer: { flag: 'nat.supplyLow' }, done: { flag: 'nat.supplyLow', op: '==', x: 0 }, hold: 7, reward: { pc: 4, cred: 0.02 } }),
  NO('nat_counties', { days: 45, offer: V('nat.friction', '>', 55), done: V('nat.friction', '<=', 40), reward: { pc: 5, conf: 0.02 } }),
  NO('nat_zero28', { days: 75, offer: { all: [V('nat.phase', '>=', 2), V('home.cases7', '<', 40), V('home.cases7', '>', 0)] }, done: V('home.zeroDays', '>=', 28), reward: { funds: 50, conf: 0.05, cred: 0.02 }, weight: 5 }),
]);
/** Built-in rolling objectives that still make sense for a national commander. */
export const NATIONAL_KEEP_OBJECTIVES = new Set(['prep', 'verify', 'identify']);
/** Built-in world events kept in national mode (the others assume an international agency). */
export const NATIONAL_CORE_EVENTS = ['mass_gathering', 'voc', 'vax_safety', 'hcw_strike', 'compound_disaster', 'leak', 'breakthrough', 'protest', 'surveillance_tech', 'miracle_cure', 'hearing'];

// ------------------------------------------------------------------------------------------------ events
const ev = (id, o) => Object.freeze({ id, titleKey: `sim.ev.${id}.title`, bodyKey: `sim.ev.${id}.body`, modes: ['national'], ...o,
  choices: (o.choices || []).map((c) => ({ labelKey: `sim.ev.${id}.c.${c.id}`, hintKey: `sim.ev.${id}.h.${c.id}`, ...c })) });
const add = (v, x, scope) => (scope ? { op: 'add', v, x, scope } : { op: 'add', v, x });
const M = (id, x) => ({ op: 'meter', id, x });
const flag = (name, x = 1, a = false) => (a ? { op: 'flag', name, x, add: true } : { op: 'flag', name, x });
const chance = (p, then, otherwise = []) => ({ op: 'chance', p, then, else: otherwise });
const OWN = (extra = []) => ({ kind: 'country', where: { all: [V('t.own', '==', 1), ...extra] } });
/** Generic national decision events (authoring examples of the round-2 DSL: `home` scope, meters, `nat` levers, festivals). */
export const NATIONAL_EVENTS = Object.freeze([
  ev('nat_hotel_leak', { category: 'border', weight: 3, cooldown: 120, when: { all: [V('nat.quarLoad', '>', 0.7), V('nat.border.maxTier', '>=', 1), V('nat.phase', '>=', 1)] }, target: OWN([V('t.pop', '>', 5e5)]),
    choices: [
      { id: 'audit', cost: { funds: 12 }, effects: [{ op: 'seed', x: 4 }, { op: 'nat', k: 'facility', x: 400 }, add('credibility', 0.02), M('burn', 2)] },
      { id: 'quiet', effects: [chance(0.5, [{ op: 'seed', x: 6 }], [{ op: 'seed', x: 40 }, add('credibility', -0.06), flag('nat.hotel_coverup')])] },
      { id: 'blame', effects: [{ op: 'seed', x: 15 }, M('local', -8), add('confidence', 0.01)] },
    ] }),
  ev('nat_county_defies', { category: 'politics', weight: 3, cooldown: 90, when: { all: [V('nat.friction', '>', 50), V('nat.alert', '>=', 2)] }, target: OWN([V('t.pop', '>', 8e5)]),
    choices: [
      { id: 'meet', cost: { pc: 3 }, effects: [M('local', 9), add('t.trust', 0.02)] },
      { id: 'overrule', cost: { pc: 5 }, effects: [M('local', -10), M('ly', -3), flag('authoritarian', 1, true), add('t.trust', -0.04)] },
      { id: 'let', effects: [M('local', -3), add('credibility', -0.03), { op: 'nat', k: 'alert', x: 1, mode: 'set', scope: 'target' }] },
    ] }),
  ev('nat_festival', { category: 'society', weight: 4, cooldown: 60, when: { all: [V('nat.phase', '>=', 2), V('nat.phase', '<=', 5), V('home.cases7', '>', 20), V('festivalNow', '>=', 1)] },
    choices: [
      { id: 'cancel', cost: { pc: 4 }, effects: [add('trust', -0.02), { op: 'npi', npi: 'gatherings', level: 3, days: 14, scope: 'home' }, M('local', -3)] },
      { id: 'guidance', cost: { funds: 10 }, effects: [chance(0.55, [{ op: 'seed', x: 30, scope: 'home' }], [{ op: 'seed', x: 220, scope: 'home' }]), add('trust', 0.01)] },
      { id: 'proceed', effects: [{ op: 'seed', x: 400, scope: 'home' }, add('trust', 0.015), flag('let_it_run', 1, true)] },
    ] }),
  ev('nat_panic_buying', { category: 'supply', weight: 3, cooldown: 150, when: { all: [V('meter.supply', '<', 35), V('nat.phase', '>=', 1)] },
    choices: [
      { id: 'ration', requires: V('nat.rationing', '==', 0), effects: [{ op: 'nat', k: 'ration', x: 1, mode: 'set' }, M('supply', 6), add('trust', 0.01)] },
      { id: 'import', cost: { funds: 30 }, effects: [M('supply', 14), M('intl', -2)] },
      { id: 'appeal', effects: [chance(0.4, [M('supply', 4)], [M('supply', -8), add('infodemic', 0.03), add('trust', -0.02)])] },
    ] }),
  ev('nat_burnout_letter', { category: 'frontline', weight: 3, cooldown: 120, when: V('meter.burn', '>', 55),
    choices: [
      { id: 'rotate', cost: { funds: 20 }, effects: [M('burn', -14), { op: 'nat', k: 'traceStaff', x: -40 }] },
      { id: 'bonus', cost: { funds: 35 }, effects: [M('burn', -8), M('ly', -2)] },
      { id: 'thank', effects: [M('burn', 4), add('credibility', -0.02), flag('nat.thanked_only')] },
    ] }),
  ev('nat_delivery_hearing', { category: 'politics', weight: 3, cooldown: 120, when: { all: [{ flag: 'nat.slips', op: '>=', x: 1 }, V('home.vaxCoverage', '<', 0.4)] },
    choices: [
      { id: 'publish', effects: [M('ly', 6), add('credibility', 0.03), M('intl', -4), flag('nat.contracts_published')] },
      { id: 'closed', cost: { pc: 3 }, effects: [M('ly', 2), M('intl', 1)] },
      { id: 'refuse', effects: [M('ly', -9), add('credibility', -0.03), add('infodemic', 0.03)] },
    ] }),
]);

/** Small daily bookkeeping that feeds the declarative objectives / events above. */
export function stepNationalFlags(state) {
  const n = state.nat, f = state.flags;
  f['nat.briefed'] = n.brief.held > 0 ? 1 : 0;
  f['nat.supplyLow'] = meter(state, 'supply') < 35 ? 1 : meter(state, 'supply') >= 50 ? 0 : (f['nat.supplyLow'] || 0);
  let slips = 0; for (const o of n.vx.orders) slips += o.slips || 0; f['nat.slips'] = slips;
  if (state.main.vax.ready && n.agg.vax < 0.4) n.vaxLag = (n.vaxLag || 0) + 1;
}
