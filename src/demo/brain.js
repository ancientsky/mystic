// The demo's commander: a small set of written rules, not a language model and never online. Pure (no DOM, no timers).
// It reads only what a player can read (sim.getView: the fog of war holds for it too) and it names a reason for every
// order, because the audience is there to see why. One order at a time, the most pressing first.
// Contract: docs/DEMO.md.

/** Courses the rules prefer or avoid when a dilemma is put to them. The ids belong to the global event pack: a campaign
 *  uses the same words for other things (「quiet」 there may mean 「hush it up」), so there the order of the courses counts. */
const PREFER = new Set(['defend', 'package', 'quiet', 'cancel', 'mitigate', 'characterise', 'investigate', 'publish', 'transparent', 'negotiate', 'alternative', 'hazard', 'airlift', 'dual', 'own', 'protect', 'channels', 'standard',
  'dialogue', 'ease', 'safeguards', 'oppose', 'firm', 'coalition', 'summit', 'debunk', 'platforms', 'pledge', 'candid']);
const AVOID = new Set(['trim', 'ignore', 'proceed', 'reassure', 'silent', 'redact', 'suppress', 'retaliate', 'accept', 'appeal', 'hold', 'hunt', 'spin', 'enforce', 'endorse', 'concede', 'fortress', 'refuse', 'blame', 'sacrifice', 'restrict',
  'dismiss', 'callout', 'pivot', 'accelerate', 'promise']);

const GLOBAL_EVENT = /^[^.]*$/;                       // campaign events carry a prefix: tw.…, hist.…
/** chooseCourse(decision, resources) → { choice, why } | null. Only courses that are open; never one that empties the purse. */
export function chooseCourse(decision, resources = {}) {
  const open = (decision?.choices ?? []).filter((c) => c.available !== false);
  if (!open.length) return null;
  const own = GLOBAL_EVENT.test(decision.eventId ?? ''); const prefer = (c) => own && PREFER.has(c.id); const avoid = (c) => own && AVOID.has(c.id);
  const rate = (c, i) => {
    const funds = Math.max(0, c.cost?.funds || 0) / Math.max(1, resources.funds || 1); const pc = Math.max(0, c.cost?.pc || 0) / Math.max(1, resources.pc || 1);
    return (prefer(c) ? 3 : 0) - (avoid(c) ? 3 : 0) + (!own && i === 0 ? 1.5 : 0) - (funds > 0.6 ? 4 : funds * 2) - (pc > 0.8 ? 4 : pc * 1.5) - i * 0.25;
  };
  const best = open.map((c, i) => ({ c, s: rate(c, i) })).sort((a, b) => b.s - a.s)[0].c;
  const paid = (best.cost?.funds || 0) > 0 || (best.cost?.pc || 0) > 0;
  return { choice: best, why: avoid(best) || (!prefer(best) && open.length === 1) ? 'demo.why.onlyWay' : prefer(best) ? 'demo.why.principle' : paid ? 'demo.why.worthIt' : 'demo.why.steady' };
}

/** The best road in a case file: the scene choice worth most, the answer the teaching file itself gives. */
export function chooseInCase(node, offered) {
  if (node?.type === 'deduce') return { answer: [...node.answer] };
  const list = (node?.choices ?? []).filter((c) => offered.includes(c.id));
  const best = list.map((c, i) => ({ c, s: (c.points || 0) + (c.add?.trust || 0) * 0.1 - i * 0.01 })).sort((a, b) => b.s - a.s)[0];
  return { choice: best?.c.id ?? offered[0] };
}

const RESEARCH = ['gen.seq', 'dx.pcr', 'oh.source', 'ops.protocol', 'vx.surge', 'vx.fractional', 'vx.mrna', 'tx.amr', 'vx.protein', 'dig.tracing', 'tx.repurposed', 'dx.rapid', 'mfg.scale1', 'log.coldchain', 'vec.novel', 'tx.antiviral',
  'vx.update', 'mfg.scale2', 'ops.forecast', 'mfg.transfer', 'log.ultracold', 'ops.sero'];
const HOME = { kind: 'home' };

/** What a world commander would do now, most pressing first. Yields { action, why, params?, place? }. */
function* worldOrders(v, memo) {
  const day = v.day; const funds = v.resources.funds; const due = (key, every) => day - (memo.at[key] ?? -1e6) >= every;
  if (due('ebs', 1e5)) yield { key: 'ebs', action: { type: 'surv.upgrade', program: 'ebs' }, why: 'demo.why.watch' };
  if (day >= 4 && due('labnet', 1e5)) yield { key: 'labnet', action: { type: 'surv.upgrade', program: 'labnet' }, why: 'demo.why.lab' };
  if (day >= 8 && due('fair', 1e5)) yield { key: 'fair', action: { type: 'vax.policy', policy: 'equity' }, why: 'demo.why.fair' };
  const fresh = v.signals.filter((s) => s.status === 'new' && s.strength >= 0.2).sort((a, b) => b.strength - a.strength);
  if (fresh.length) yield { key: `verify:${fresh[0].id}`, action: { type: 'intel.verify', signal: fresh[0].id }, why: 'demo.why.verify', params: { n: fresh.length } };
  if (!v.global.detected) { if (day >= 18 && due('sentinel', 1e5)) yield { key: 'sentinel', action: { type: 'surv.upgrade', program: 'sentinel' }, why: 'demo.why.watch' }; return; }
  const hot = v.countries.filter((c) => c.repCases > 0).sort((a, b) => b.newCases7 - a.newCases7);
  if (due('team', 3)) {
    const idle = v.teams.find((x) => x.status === 'idle'); const stale = v.teams.find((x) => x.status === 'active' && !(v.countries.find((c) => c.id === x.country)?.newCases7 > 0));
    const covered = (id) => v.teams.filter((x) => x.country === id && (x.status === 'active' || x.status === 'transit')).length;
    const target = hot.filter((c) => c.newCases7 > 0 && c.newCases7 < 4000).sort((a, b) => covered(a.id) - covered(b.id) || b.newCases7 - a.newCases7)[0] ?? (idle ? hot[0] : null);
    const team = idle ?? stale;
    if (team && target && team.country !== target.id) {
      const r = v.pathogen.routes || {}; const touch = (r.fluid || 0) + (r.contact || 0) > 0.5; const env = (r.vector || 0) + (r.fecal || 0) > 0.5;
      const tasks = !v.pathogen.identified ? ['investigate', 'trace', 'ipc'] : touch ? ['trace', 'burial', 'ipc'] : env ? ['vector', 'comms', 'investigate'] : ['trace', 'ipc', 'investigate'];
      yield { key: 'team', action: { type: 'team.deploy', team: team.id, country: target.id, task: tasks[covered(target.id) % tasks.length] }, why: 'demo.why.team', params: { n: target.newCases7 }, place: target.id };
    }
  }
  if (due('brief', 14)) yield { key: 'brief', action: { type: 'comms.briefing' }, why: 'demo.why.brief' };
  if (!v.global.pheic.active && v.global.countriesAffected >= 3) {
    if (due('pheic', 6)) yield { key: 'pheic', action: { type: 'gov.pheic' }, why: 'demo.why.pheic', params: { n: v.global.countriesAffected } };
    if (due('committee', 12)) yield { key: 'committee', action: { type: 'gov.committee' }, why: 'demo.why.committee', params: { n: v.global.countriesAffected } };
  }
  if (funds < 160 && due('donor', 10)) yield { key: 'donor', action: { type: 'gov.donor' }, why: 'demo.why.donor' };
  for (const id of RESEARCH) { const x = v.tech[id]; if (x && ['available', 'failed', 'stalled'].includes(x.status) && funds > x.cost + 40 && due(`rd:${id}`, 20)) { yield { key: `rd:${id}`, action: { type: 'rd.start', tech: id }, why: 'demo.why.research' }; break; } }
  for (const c of hot.slice(0, 14)) {
    if (v.resources.pc < 12 || !due(`npi:${c.id}`, 30)) continue;
    let want = null;
    if (c.incidence > 40 || (c.hospLoad != null && c.hospLoad > 0.9)) want = c.fatigue > 0.6 ? 'targeted' : 'strict';
    else if (c.incidence > 1.5 || (c.trend > 0 && c.newCases7 > 30)) want = 'targeted';
    else if (c.newCases7 > 0) want = 'vigilance';
    if (c.trend < 0 && c.incidence < 3 && c.stringency > 0.3) want = 'none';
    if (want) yield { key: `npi:${c.id}`, action: { type: 'npi.posture', scope: { kind: 'country', id: c.id }, posture: want }, why: want === 'none' ? 'demo.why.ease' : want === 'vigilance' ? 'demo.why.vigilance' : 'demo.why.posture', params: { n: c.newCases7 }, place: c.id };
  }
  if (funds > 150) for (const c of hot.slice(0, 10)) {
    if (c.hospLoad != null && c.hospLoad > 0.8 && due(`beds:${c.id}`, 25)) { yield { key: `beds:${c.id}`, action: { type: 'hs.oxygen', country: c.id }, why: 'demo.why.beds', params: { pct: Math.round(c.hospLoad * 100) }, place: c.id }; yield { key: `beds:${c.id}`, action: { type: 'hs.surge', country: c.id }, why: 'demo.why.beds', params: { pct: Math.round(c.hospLoad * 100) }, place: c.id }; }
    if (v.global.vaccine.ready && c.vaxCoverage < 0.5 && funds > 200 && due(`vax:${c.id}`, 40)) yield { key: `vax:${c.id}`, action: { type: 'vax.campaign', country: c.id }, why: 'demo.why.vaccine', place: c.id };
    if (c.newCases7 > 50 && funds > 250 && due(`ppe:${c.id}`, 40)) yield { key: `ppe:${c.id}`, action: { type: 'hs.ppe', country: c.id }, why: 'demo.why.ppe', place: c.id };
  }
  if (v.meters.infodemic > 0.15 && funds > 120 && due('rumor', 15)) yield { key: 'rumor', action: { type: 'comms.rumor' }, why: 'demo.why.rumor', params: { pct: Math.round(v.meters.infodemic * 100) } };
  if (funds > 260 && due('surv', 18)) for (const p of ['genomics', 'sentinel', 'labnet', 'ebs', 'wastewater', 'border']) if (v.surveillance[p]?.level < 2) { yield { key: 'surv', action: { type: 'surv.upgrade', program: p }, why: 'demo.why.watch' }; break; }
  if (funds > 420 && v.teams.length < 7 && due('hire', 25)) yield { key: 'hire', action: { type: 'team.hire' }, why: 'demo.why.hire' };
}

/** A national command centre (Taiwan, the national replays of history, the other country of 境外起源). */
function* nationalOrders(v, memo) {
  const n = v.national; const day = v.day; const due = (key, every) => day - (memo.at[key] ?? -1e6) >= every; const funds = v.resources.funds;
  const known = !!v.global.detected || (n.totals?.repCases ?? 0) > 0;
  const bites = (v.pathogen?.routes?.vector || 0) > 0.5;                          // mosquito-borne: hotels and masks would be theatre
  if (due('border', 1e5)) yield { key: 'border', action: { type: 'surv.upgrade', program: 'border' }, why: 'demo.why.border' };
  if (day >= 1 && due('labnet', 1e5)) yield { key: 'labnet', action: { type: 'surv.upgrade', program: 'labnet' }, why: 'demo.why.lab' };
  if (!bites && known && (v.pathogen?.identified || day >= 20) && due('supply', 60)) yield { key: 'supply', action: { type: 'nat.supply.production' }, why: 'demo.why.supply' };
  const fresh = v.signals.filter((x) => x.status === 'new' && x.strength >= 0.2).sort((a, b) => b.strength - a.strength);
  if (fresh.length && due('verify', bites ? 12 : 5)) yield { key: 'verify', action: { type: 'intel.verify', signal: fresh[0].id }, why: 'demo.why.verify', params: { n: fresh.length } };
  if (!known) return;
  const cur = n.alert?.level ?? 0; const want = Math.min(bites ? 1 : 3, n.alert?.suggested ?? 0);
  if (want > cur && due('alert', 4)) yield { key: 'alert', action: { type: 'nat.alert', scope: HOME, level: want }, why: 'demo.why.alertUp', params: { n: want } };
  if (want < cur && (n.totals?.zeroDays > 10 || want <= cur - 2) && due('alert', 10)) yield { key: 'alert', action: { type: 'nat.alert', scope: HOME, level: cur - 1 }, why: 'demo.why.alertDown', params: { n: cur - 1 } };
  if (bites) {
    if (n.briefing?.dueIn <= 1 && due('brief', 5)) yield { key: 'brief', action: { type: 'nat.brief', stance: 'candid' }, why: 'demo.why.candid' };
    const hot = n.counties.filter((c) => c.newCases7 > 0).sort((a, b) => b.newCases7 - a.newCases7);
    if (due('mosquito', 60)) yield { key: 'mosquito', action: { type: 'npi.recommend', scope: HOME, npi: 'vector', level: 3 }, why: 'demo.why.nationwide' };
    for (const c of hot.slice(0, 4)) if (due(`clear:${c.id}`, 35)) { yield { key: `clear:${c.id}`, action: { type: 'tw.act.source_clear', country: c.id }, why: 'demo.why.clear', params: { n: c.newCases7 }, place: c.id }; break; }
    const team = v.teams.find((x) => x.status === 'idle'); const there = hot.find((c) => !v.teams.some((x) => x.country === c.id));
    if (team && there && due('team', 4)) yield { key: 'team', action: { type: 'team.deploy', team: team.id, country: there.id, task: 'vector' }, why: 'demo.why.vector', params: { n: there.newCases7 }, place: there.id };
    for (const c of hot.slice(0, 3)) if (due(`talk:${c.id}`, 90)) { yield { key: `talk:${c.id}`, action: { type: 'comms.community', country: c.id }, why: 'demo.why.community', place: c.id }; break; }
    if (due('summit', 45)) yield { key: 'summit', action: { type: 'nat.local.summit' }, why: 'demo.why.summit' };
  } else {
    if (due('tier', 60)) yield { key: 'tier', action: { type: 'nat.border.tier', region: 'all', tier: 1 }, why: 'demo.why.border' };
    if (due('testing', 120)) yield { key: 'testing', action: { type: 'nat.border.testing', level: 1 }, why: 'demo.why.border' };
    if (n.tracing?.load > 0.6 && due('trace', 9)) yield { key: 'trace', action: { type: 'nat.trace.hire' }, why: n.tracing.load > 1 ? 'demo.why.traceOver' : 'demo.why.trace', params: { pct: Math.round(n.tracing.load * 100) } };
    if (n.border?.load > 0.8 && due('hotels', 14)) yield { key: 'hotels', action: { type: 'nat.border.hotels' }, why: 'demo.why.hotels' };
  }
  if (!bites && n.briefing?.dueIn <= 1 && due('brief', 5)) yield { key: 'brief', action: { type: 'nat.brief', stance: 'candid' }, why: 'demo.why.candid' };
  if (n.meters?.find((m) => m.id === 'burn')?.value > 45 && due('staff', 40)) yield { key: 'staff', action: { type: 'tw.act.nurse_support' }, why: 'demo.why.staff' };
  if (v.meters.infodemic > 0.15 && funds > 60 && due('rumor', 15)) yield { key: 'rumor', action: { type: 'comms.rumor' }, why: 'demo.why.rumor', params: { pct: Math.round(v.meters.infodemic * 100) } };
  if (n.totals?.hospLoad > 0.6 && due('beds', 12)) yield { key: 'beds', action: { type: 'nat.beds.transfer' }, why: 'demo.why.beds', params: { pct: Math.round(n.totals.hospLoad * 100) } };
  if (!bites && n.supplies?.gauge < 40 && due('ration', 45)) yield { key: 'ration', action: { type: 'nat.supply.ration', on: 1 }, why: 'demo.why.supply' };
  if (!bites && due('vaxb', 30)) yield { key: 'vaxb', action: { type: 'nat.vax.order', source: 'b' }, why: 'demo.why.vaccineOrder' };
  if (!bites && due('vaxa', 30)) yield { key: 'vaxa', action: { type: 'nat.vax.order', source: 'a' }, why: 'demo.why.vaccineOrder' };
  if (funds < 60 && due('budget', 30)) yield { key: 'budget', action: { type: 'nat.budget.special' }, why: 'demo.why.donor' };
  if (n.totals?.economy < 0.9 && due('relief', 40)) yield { key: 'relief', action: { type: 'nat.relief' }, why: 'demo.why.relief' };
  for (const id of bites ? ['vec.novel', ...RESEARCH] : RESEARCH) { if (bites && /^(vx|mfg|log)\./.test(id)) continue; const x = v.tech?.[id]; if (x && ['available', 'failed', 'stalled'].includes(x.status) && funds > x.cost + 90 && due(`rd:${id}`, 20)) yield { key: `rd:${id}`, action: { type: 'rd.start', tech: id }, why: 'demo.why.research' }; }
  if (funds > 150 && due('surv', 25)) for (const p of ['ebs', 'sentinel', 'labnet', 'genomics']) if (v.surveillance?.[p]?.level < 3) { yield { key: 'surv', action: { type: 'surv.upgrade', program: p }, why: 'demo.why.watch' }; break; }
  if (due('report', 45)) yield { key: 'report', action: { type: 'nat.ly.report' }, why: 'demo.why.report' };
}

export const createMemo = () => ({ at: {}, count: {} });

/**
 * nextOrder(view, memo, open) → { key, action, why, params?, place? } | null
 * `open(action)` says whether the order can be given now (sim.previewAction(...).ok). An order that was refused is not
 * asked for again for a few days. Call `given(memo, order, day)` once it has been carried out.
 */
export function nextOrder(view, memo, open) {
  if (!view || view.ended || view.pendingDecisions?.length) return null;
  const seen = new Set();
  for (const o of view.national ? nationalOrders(view, memo) : worldOrders(view, memo)) {
    const id = JSON.stringify(o.action); if (seen.has(id)) continue; seen.add(id);
    let ok = false; try { ok = !!open(o.action); } catch { ok = false; }
    if (ok) return o;
  }
  return null;
}
export function given(memo, order, day) { memo.at[order.key] = day; memo.count[order.action.type] = (memo.count[order.action.type] ?? 0) + 1; }
