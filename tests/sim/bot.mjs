// Reusable scripted strategies for balance tests. Bots only read getView() (fog of war respected) and act through
// applyAction / resolveDecision, exactly like a player.
import * as sim from '../../src/sim/index.js';

const GOOD = ['defend', 'package', 'quiet', 'cancel', 'mitigate', 'characterise', 'investigate', 'publish', 'transparent', 'negotiate', 'alternative', 'hazard', 'airlift',
  'dual', 'own', 'protect', 'channels', 'standard', 'dialogue', 'ease', 'safeguards', 'oppose', 'firm', 'coalition', 'summit', 'debunk', 'platforms', 'pledge', 'candid'];
const BAD = ['trim', 'ignore', 'proceed', 'reassure', 'silent', 'redact', 'suppress', 'retaliate', 'accept', 'appeal', 'hold', 'hunt', 'spin', 'enforce', 'endorse', 'concede',
  'fortress', 'refuse', 'blame', 'sacrifice', 'restrict', 'dismiss', 'callout', 'pivot', 'accelerate', 'promise'];

export function resolveAll(state, world, prefer = GOOD) {
  let guard = 0;
  while (state.pendingDecisions.length && guard++ < 10) {
    const dec = sim.getView(state, world).pendingDecisions[0];
    const avail = dec.choices.filter((c) => c.available);
    let pick = null;
    for (const id of prefer) { pick = avail.find((c) => c.id === id); if (pick) break; }
    if (!pick) pick = avail[0];
    sim.resolveDecision(state, world, dec.id, pick.id);
  }
}

const act = (state, world, a) => sim.applyAction(state, world, a).ok;

/** Sensible, proportionate commander. opts: { policy: 'equity', maxPosture: 'strict' } */
/** The reference "what was actually done" scripts of the history calibration: minimal | light | standard | late:<day>. */
export function historicalBot(policy) {
  const p = String(policy || 'standard');
  if (p === 'minimal') return sensibleBot({ minimal: true });
  if (p === 'light') return sensibleBot({ light: true });
  if (p.startsWith('late:')) return sensibleBot({ from: +p.slice(5) });
  return sensibleBot();
}
export function sensibleBot(opts = {}) {
  const policy = opts.policy || 'equity';
  const memo = { lastPosture: {}, lastTeams: -99, lastGlobal: -99 };
  return function tick(state, world) {
    resolveAll(state, world, GOOD);
    if (state.ended) return;
    const v = sim.getView(state, world), day = v.day, funds = () => state.res.funds;
    if (day === 0) { act(state, world, { type: 'surv.upgrade', program: 'ebs' }); act(state, world, { type: 'surv.upgrade', program: 'labnet' }); act(state, world, { type: 'vax.policy', policy }); }
    for (const g of v.signals) if (g.status === 'new' && g.strength >= 0.2) act(state, world, { type: 'intel.verify', signal: g.id });
    if (!v.global.detected) { if (day === 20) act(state, world, { type: 'surv.upgrade', program: 'sentinel' }); return; }
    const since = day - v.sevenOneSeven.detected;
    const hot = v.countries.filter((c) => c.repCases > 0).sort((a, b) => b.newCases7 - a.newCases7);
    // --- communications & governance
    const minimal = opts.minimal || (opts.from !== undefined && day < opts.from);   // the historical minimum: watch, verify, brief — nothing else existed or was tried
    if (day % 10 === 0 || since === 0) act(state, world, { type: 'comms.briefing' });
    if (minimal) { if (since === 1) act(state, world, { type: 'gov.committee' }); return; }
    if (since === 1) act(state, world, { type: 'gov.committee' });
    if (!v.global.pheic.active && v.global.countriesAffected >= 3) { if (!act(state, world, { type: 'gov.pheic' })) act(state, world, { type: 'gov.committee' }); }
    if (funds() < 160) act(state, world, { type: 'gov.donor' });
    if (v.meters.infodemic > 0.15 && funds() > 120) act(state, world, { type: 'comms.rumor' });
    if (since === 30) act(state, world, { type: 'comms.transparency' });
    // --- research priorities
    const routes = v.pathogen.routes || {};
    const order = ['gen.seq', 'dx.pcr', 'oh.source', 'ops.protocol', 'vx.surge', 'vx.fractional', 'vx.mrna', 'tx.amr', 'vx.protein', 'dig.tracing', 'tx.repurposed', 'dx.rapid', 'mfg.scale1', 'log.coldchain',
      'vec.novel', 'tx.antiviral', 'vx.update', 'mfg.scale2', 'ops.forecast', 'mfg.transfer', 'log.ultracold', 'ops.sero'];
    for (const id of order) {
      const t = v.tech[id]; if (!t) continue;
      if ((t.status === 'available' || t.status === 'failed' || t.status === 'stalled') && funds() > t.cost + 40) act(state, world, { type: 'rd.start', tech: id });
    }
    // --- surveillance build-out
    if (day % 15 === 0 && funds() > 260) for (const p of ['genomics', 'sentinel', 'labnet', 'ebs', 'wastewater', 'border']) if (v.surveillance[p].level < 2 && act(state, world, { type: 'surv.upgrade', program: p })) break;
    // --- field teams: small outbreaks first (where a team still makes the difference)
    if (day - memo.lastTeams >= 10 || since <= 1) {
      memo.lastTeams = day;
      const fluid = (routes.fluid || 0) + (routes.contact || 0) > 0.5, env = (routes.vector || 0) + (routes.fecal || 0) > 0.5;
      const tasks = !v.pathogen.identified ? ['investigate', 'trace', 'ipc', 'trace'] : fluid ? ['trace', 'burial', 'ring', 'ipc', 'investigate'] : env ? ['vector', 'vector', 'comms', 'investigate'] : ['trace', 'ipc', 'investigate', 'ring', 'comms'];
      const targets = hot.filter((c) => c.newCases7 > 0 && c.newCases7 < 4000).slice(0, 4);
      if (!targets.length && hot.length) targets.push(hot[0]);
      const teams = v.teams.filter((t) => t.status === 'idle' || t.status === 'active');
      let k = 0;
      for (const t of teams) {
        if (!targets.length) break;
        const c = targets[Math.floor(k / tasks.length) % targets.length]; let task = tasks[k % tasks.length]; k++;
        if (task === 'ring' && !v.global.vaccine.ready) task = 'trace';
        if (t.status === 'active' && t.country === c.id && t.task === task) continue;
        act(state, world, { type: 'team.deploy', team: t.id, country: c.id, task });
      }
      if (funds() > 420 && v.teams.length < 7) act(state, world, { type: 'team.hire' });
    }
    // --- proportionate recommendations
    for (const c of hot.slice(0, 25)) {
      const last = memo.lastPosture[c.id] ?? -99;
      if (day - last < 30 || state.res.pc < 12) continue;
      let want = null;
      if (c.incidence > 40 || (c.hospLoad != null && c.hospLoad > 0.9)) want = 'strict';
      else if (c.incidence > 1.5 || (c.trend > 0 && c.newCases7 > 30)) want = 'targeted';
      else if (c.newCases7 > 0) want = 'vigilance';
      if (c.trend < 0 && c.incidence < 3 && c.stringency > 0.3) want = 'none';
      if (c.fatigue != null && c.fatigue > 0.6 && want === 'strict') want = 'targeted';
      if (opts.light && want && want !== 'none') want = c.incidence > 40 ? 'vigilance' : null;   // the historical light touch: advice, never closures
      if (want && act(state, world, { type: 'npi.posture', scope: { kind: 'country', id: c.id }, posture: want })) memo.lastPosture[c.id] = day;
    }
    if (!opts.light && v.global.countriesAffected >= 20 && day - memo.lastGlobal >= 60 && state.res.pc > 30) { if (act(state, world, { type: 'npi.posture', scope: { kind: 'global' }, posture: 'vigilance' })) memo.lastGlobal = day; }
    // --- health-system support & treatment where it hurts
    if (funds() > 150) for (const c of hot.slice(0, 12)) {
      if (c.hospLoad != null && c.hospLoad > 0.8) { act(state, world, { type: 'hs.surge', country: c.id }); act(state, world, { type: 'hs.oxygen', country: c.id }); }
      if (c.newCases7 > 50 && funds() > 250) { act(state, world, { type: 'hs.ppe', country: c.id }); if (v.global.therapeutic.ready) act(state, world, { type: 'hs.treat', country: c.id }); }
      if (v.global.vaccine.ready && c.vaxCoverage < 0.5 && funds() > 200) act(state, world, { type: 'vax.campaign', country: c.id });
      if (c.infodemic > 0.3 && funds() > 250) act(state, world, { type: 'comms.community', country: c.id });
      if (funds() < 150) break;
    }
    if (since % 20 === 5 && hot[0]) act(state, world, { type: 'gov.ihr', country: hot[0].id });
  };
}

/** Does nothing but answer decisions (badly). */
export function passiveBot() { return (state, world) => resolveAll(state, world, BAD); }

/** Coercive commander: declares PHEIC early, coordinates lockdowns everywhere, enforces, endorses surveillance. */
export function ironBot() {
  const base = sensibleBot();
  return function tick(state, world) {
    resolveAll(state, world, ['enforce', 'endorse', 'fortress', 'restrict', 'cancel', 'hunt', ...GOOD]);
    if (state.ended) return;
    const v = sim.getView(state, world);
    if (v.global.detected) {
      if (!v.global.pheic.active) { act(state, world, { type: 'gov.committee' }); act(state, world, { type: 'gov.pheic' }); }
      else for (const r of Object.keys(world.regions)) act(state, world, { type: 'npi.coordinate', scope: { kind: 'region', id: r }, posture: 'lockdown' });
    }
    base(state, world);
  };
}

/** Vaccine nationalist: competent response but sells the queue to donors and refuses equity pleas. */
export function donorBot() {
  const base = sensibleBot({ policy: 'donor' });
  return function tick(state, world) { resolveAll(state, world, ['refuse', 'concede', 'accept', ...GOOD]); base(state, world); };
}

/** Run a game to its end (or maxDays). Returns { state, summary, days }. */
export function runGame(world, config, bot, maxDays = 1200) {
  const state = sim.createGame(world, config);
  let days = 0;
  while (!state.ended && days < maxDays) {
    if (bot) bot(state, world);
    if (state.ended) break;
    if (!sim.step(state, world)) { resolveAll(state, world, GOOD); if (!sim.step(state, world)) break; }
    sim.drainOutbox(state);
    days++;
  }
  return { state, summary: sim.summarize(state, world), days };
}
