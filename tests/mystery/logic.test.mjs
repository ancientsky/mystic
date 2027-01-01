// The campaign's pure rules: the hidden-truth draw, the Evidence Board and its calibration scoring, the effect
// pipeline, and the ending resolver (every ending reachable; every package has several ways to end).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MYSTERY_CAMPAIGN as C, CHAPTERS, EVENTS, PKG_IDS, TRUTH_PACKAGES, PACKAGE_BY_ID, HYPOTHESIS_AXES, BOARD_RULES, TARGETED_ACTIONS,
  EVIDENCE, ENDINGS, CAST, logic as L,
} from '../../src/data/mystery/index.js';
import { explore } from '../../src/data/history/validate.js';

const chipsOn = (axis, opt, n = BOARD_RULES.chips) => {
  const ids = HYPOTHESIS_AXES.find((a) => a.id === axis).options.map((o) => o.id);
  const out = Object.fromEntries(ids.map((k) => [k, 0])); out[opt] = n;
  let rest = BOARD_RULES.chips - n; for (const k of ids) { if (k !== opt && rest > 0) { out[k] += 1; rest--; } }
  for (const k of ids) { if (k !== opt && rest > 0) { out[k] += rest; rest = 0; } }
  return out;
};
const wrongOption = (pkg, axis) => HYPOTHESIS_AXES.find((a) => a.id === axis).options.map((o) => o.id).find((o) => o !== PACKAGE_BY_ID[pkg].truth[axis]);

/** Play a whole run in miniature and return what conclude() says. */
function run(pkg, { right = [], wrong = [], act = 'act2', flags = {}, meters = {}, mandate = 1, deathsRatio = 0.6 } = {}) {
  const s = L.createCampaignState('t', { pkg }); s.act = act;
  for (const axis of right) { const o = PACKAGE_BY_ID[pkg].truth[axis]; assert.ok(L.setAllocation(s, axis, chipsOn(axis, o, 8)).ok); assert.ok(L.commit(s, axis, o).ok); }
  for (const axis of wrong) { const o = wrongOption(pkg, axis); assert.ok(L.setAllocation(s, axis, chipsOn(axis, o, 8)).ok); assert.ok(L.commit(s, axis, o).ok); }
  for (const [k, v] of Object.entries(flags)) s.flags[k] = v;
  s.mandate = mandate;
  const out = L.conclude(s, { deathsRatio });
  if (Object.keys(meters).length) { Object.assign(s.meters, meters); const ctx = L.buildEndingContext(s, { deathsRatio }); return { ...out, ctx, ending: L.resolveEnding(ctx) }; }
  return out;
}
const ALL = ['route', 'source', 'incubation', 'origin'];

test('the hidden truth is a pure function of the seed, and every package can be drawn', () => {
  assert.equal(L.pickTruthPackage('MYSTIC-2031'), L.pickTruthPackage('MYSTIC-2031'));
  const n = Object.fromEntries(PKG_IDS.map((p) => [p, 0]));
  for (let i = 0; i < 1600; i++) n[L.pickTruthPackage(`seed-${i}`)]++;
  for (const p of PKG_IDS) assert.ok(n[p] > 120 && n[p] < 290, `package ${p} drawn ${n[p]} / 1600`);
  // a replay can exclude what the player has already seen
  for (let i = 0; i < 50; i++) assert.ok(!['a', 'b', 'c'].includes(L.pickTruthPackage(`r${i}`, { exclude: ['a', 'b', 'c'] })));
  assert.ok(PKG_IDS.includes(L.pickTruthPackage('x', { exclude: PKG_IDS })), 'excluding everything falls back to the full set');
  const v = L.packageVars('f'); assert.equal(v['pkg.f'], 1); assert.equal(Object.values(v).reduce((a, b) => a + b, 0), 1); assert.equal(Object.keys(v).length, 8);
});

test('calibration: confident and right > honest uncertainty > confident and wrong, and the gap is asymmetric', () => {
  for (const a of HYPOTHESIS_AXES) {
    const ids = a.options.map((o) => o.id); const truth = ids[0];
    const sure = L.axisPoints(chipsOn(a.id, truth, 10), truth);
    const hedged = L.axisPoints(chipsOn(a.id, truth, 6), truth);
    const flat = L.axisPoints(L.emptyBoard()[a.id], truth);
    const wrongHedged = L.axisPoints(chipsOn(a.id, ids[1], 6), truth);
    const wrongSure = L.axisPoints(chipsOn(a.id, ids[1], 10), truth);
    assert.equal(sure, BOARD_RULES.calibrationScale);
    assert.ok(sure > hedged && hedged > flat && flat > wrongHedged && wrongHedged > wrongSure, `${a.id}: ${[sure, hedged, flat, wrongHedged, wrongSure]}`);
    assert.ok(flat > 0, 'honest uncertainty still scores');
    assert.ok(wrongSure < 0, 'confident error scores below zero');
    assert.ok(flat - wrongSure > sure - flat, 'being confidently wrong loses more than being confidently right gains');
  }
  assert.ok(L.brier({ a: 5, b: 5 }, 'a') === 0.5 && L.brier({ a: 10, b: 0 }, 'a') === 0 && L.brier({ a: 0, b: 10 }, 'a') === 2);
});

test('the board: allocations must use exactly ten chips; a commitment needs conviction, locks the axis and unlocks actions', () => {
  const s = L.createCampaignState('t', { pkg: 'c' });
  for (const a of HYPOTHESIS_AXES) assert.equal(Object.values(s.board[a.id]).reduce((x, y) => x + y, 0), BOARD_RULES.chips, a.id);
  assert.equal(L.setAllocation(s, 'route', { environmental: 11 }).ok, false);
  assert.equal(L.setAllocation(s, 'route', { ...chipsOn('route', 'environmental', 5), nonsense: 0 }).ok, false);
  assert.ok(L.setAllocation(s, 'route', chipsOn('route', 'environmental', 5)).ok);
  assert.equal(L.commit(s, 'route', 'environmental').reason, 'confidence');
  assert.ok(L.setAllocation(s, 'route', chipsOn('route', 'environmental', 7)).ok);
  const c = L.commit(s, 'route', 'environmental', 'act2');
  assert.ok(c.ok && c.unlocked.length >= 1);
  assert.equal(s.board.route.environmental, BOARD_RULES.chips, 'committing puts every chip on the option');
  assert.equal(L.setAllocation(s, 'route', chipsOn('route', 'vehicle', 7)).reason, 'committed');
  const acts = L.unlockedActions(s); assert.ok(acts.length && acts.every((a) => a.option === 'environmental'));
  assert.ok(acts.some((a) => a.effect > 0), 'in package C, environmental actions actually work');
  const cred = s.meters.cred; const r = L.revoke(s, 'route');
  assert.ok(r.ok && r.wasWrong === false && s.meters.cred < cred && !s.commits.route, 'walking back always costs');
});

test('the same action helps in one world and is waste or harm in another', () => {
  for (const a of TARGETED_ACTIONS) {
    const effects = TRUTH_PACKAGES.map((p) => p.tools[a.tool] ?? 0);
    assert.ok(Math.min(...effects) <= 0, `${a.id}: helps everywhere, so it is not a decision`);
  }
  // a few actions are traps (fast, cheap, and never the answer); most must be the right call somewhere
  const traps = TARGETED_ACTIONS.filter((a) => Math.max(...TRUTH_PACKAGES.map((p) => p.tools[a.tool] ?? 0)) <= 0).map((a) => a.id);
  assert.deepEqual(traps, ['ta.cull', 'ta.name']);
});

test('waiting costs: an uncommitted route drifts at each checkpoint, and drifts more as the acts pass', () => {
  const s = L.createCampaignState('t', { pkg: 'b' }); const costs = [];
  for (const act of ['act1', 'act2', 'act3', 'act4']) { const before = s.meters.believed + s.meters.pc + s.meters.trust; s.act = act; L.checkpoint(s); costs.push(before - (s.meters.believed + s.meters.pc + s.meters.trust)); }
  assert.ok(costs[costs.length - 1] > 0 && costs[costs.length - 1] >= costs[1], `drift ${costs}`);
  assert.equal(s.checkpoints.length, 4); for (const c of s.checkpoints) assert.deepEqual([c.evidence, c.committed, c.axes], [s.evidence.length, 0, L.AXIS_IDS?.length ?? c.axes]);   // what an act report may show without giving the answer away
  const c = L.createCampaignState('t', { pkg: 'b' }); c.act = 'act2';
  L.setAllocation(c, 'route', chipsOn('route', 'p2p-resp', 8)); L.commit(c, 'route', 'p2p-resp');
  assert.equal(L.checkpoint(c).drift, null, 'a committed route does not drift');
});

test('commitments are settled at the reveal: early and right pays most, wrong costs credibility', () => {
  const early = run('e', { right: ['route'], act: 'act1' }); const late = run('e', { right: ['route'], act: 'act4' }); const bad = run('e', { wrong: ['route'], act: 'act2' });
  assert.ok(early.ctx.cred > late.ctx.cred && late.ctx.cred > bad.ctx.cred, `${early.ctx.cred} ${late.ctx.cred} ${bad.ctx.cred}`);
  assert.equal(bad.ctx.wrongCommits, 1); assert.equal(early.ctx['board.route.correct'], 1); assert.equal(bad.ctx['board.axesCorrect'], 0);
});

test('effects: meters are clamped, another world\'s clue cannot be granted, sim hooks are queued', () => {
  const s = L.createCampaignState('t', { pkg: 'a' });
  const out = L.applyEffects(s, [{ op: 'add', v: 'mys.cred', x: -500 }, { op: 'flag', name: 'mys.demo' }, { op: 'flag', name: 'mys.demo' }, { op: 'evidence', id: 'ev.a.01' }, { op: 'evidence', id: 'ev.b.01' },
    { op: 'evidence', id: 'ev.a.01' }, { op: 'sim', hook: 'ipc', x: 0.4 }, { op: 'cast', who: 'hsu', to: 'trusted' }, { op: 'flag', name: 'mys.__proto__' }]);
  assert.equal(s.meters.cred, 0); assert.equal(s.mandate, 0, 'credibility at zero ends the mandate'); assert.equal(s.flags.demo, 2);
  assert.deepEqual(out.evidence, ['ev.a.01']); assert.deepEqual(s.evidence, ['ev.a.01']); assert.deepEqual(L.drainSimQueue(s), [{ hook: 'ipc', x: 0.4 }]); assert.deepEqual(L.drainSimQueue(s), []);
  assert.equal(s.cast.hsu, 'trusted'); assert.equal(Object.getPrototypeOf(s.flags), Object.prototype);
  assert.doesNotThrow(() => JSON.stringify(s)); assert.deepEqual(JSON.parse(JSON.stringify(s)), s, 'state is plain JSON');
});

test('a chapter result feeds the campaign: effects, flags and the evidence found in that chapter', () => {
  for (const cf of CHAPTERS) {
    for (const pkg of ['a', 'e', 'g']) {
      const s = L.createCampaignState('t', { pkg });
      for (const [id, n] of Object.entries(cf.nodes)) {
        if (n.type !== 'ending') continue;
        const t = structuredClone(s); const out = L.applyChapterResult(t, cf.id, { endingId: n.id ?? id, score: 3, effects: n.effects ?? [] });
        assert.equal(t.chapters[cf.id].score, 3);
        for (const id2 of out.evidence) { const e = EVIDENCE.find((x) => x.id === id2); assert.ok(e.surface || e.roles[pkg], `${id2} granted in ${pkg}`); }
        for (const q of out.sim) assert.ok(L.SIM_HOOKS[q.hook]);
      }
    }
  }
  const s = L.createCampaignState('t', { pkg: 'g' }); const ch8 = CHAPTERS[7];
  L.applyChapterResult(s, ch8.id, { endingId: 'e.hearing-named', effects: ch8.nodes['n.end-named'].effects });
  assert.equal(s.flags.attributed_wrong, 1); assert.equal(L.conclude(s, { deathsRatio: 0.5 }).ending.id, 'e.wrong-war');
});

test('events: eligibility respects package, act, day and flags; every package is offered enough decisions', () => {
  for (const p of PKG_IDS) {
    const s = L.createCampaignState('t', { pkg: p }); let n = 0;
    for (const act of ['act1', 'act2', 'act3', 'act4', 'act5']) {
      s.act = act; const open = EVENTS.filter((e) => L.eventEligible(e, s)); n += open.length;
      assert.ok(open.length >= 3, `package ${p}, ${act}: only ${open.length} events without any flag`);
      for (const e of open) assert.ok(e.packages === 'all' || e.packages.includes(p));
    }
    assert.ok(n >= 30, `package ${p} sees ${n} events`);
  }
  const ev = EVENTS.find((e) => e.trigger.day && e.packages === 'all'); const s = L.createCampaignState('t', { pkg: 'a' }); s.act = `act${ev.act}`;
  assert.equal(L.eventEligible(ev, s, { day: ev.trigger.day[0] }), true); assert.equal(L.eventEligible(ev, s, { day: ev.trigger.day[1] + 1 }), false);
  assert.equal(L.eventEligible(ev, s, { day: ev.trigger.day[0], fired: [ev.id] }), false);
});

test('every clue of a package can actually be obtained in that package (from a chapter, an event or the ambient feed)', () => {
  for (const p of PKG_IDS) {
    for (const e of L.cluesFor(p)) {
      const [kind, ref] = e.src.split(':');
      if (kind === 'chapter') {
        const cf = CHAPTERS.find((c) => c.id === ref); const c = structuredClone(cf); Object.assign(c.vars, L.packageVars(p));
        assert.ok(explore(c).endings.size > 0, `${e.id}`);
      } else if (kind === 'event') {
        const ev = EVENTS.find((x) => x.id === ref);
        assert.ok(ev.packages === 'all' || ev.packages.includes(p), `${e.id}: event ${ref} never fires in package ${p}`);
        assert.ok(ev.choices.some((c) => c.effects.some((f) => f.op === 'evidence' && f.id === e.id)), `${e.id}: event ${ref} does not hand it out`);
      } else assert.ok(['informant', 'surv', 'field', 'media', 'lab', 'vet', 'model', 'seq'].includes(kind), `${e.id}: source kind ${kind}`);
    }
  }
});

test('endings: all are reachable, and every package has at least two (in fact many) ways to end', () => {
  const seen = new Set(); const per = Object.fromEntries(PKG_IDS.map((p) => [p, new Set()]));
  const note = (p, o) => { seen.add(o.ending.id); per[p].add(o.ending.id); return o.ending.id; };
  for (const p of PKG_IDS) {
    assert.equal(note(p, run(p, { mandate: 0 })), 'e.mandate-lost');
    assert.equal(note(p, run(p, { deathsRatio: 1.2 })), 'e.long-night');
    // in E the best outcome is its own ending (the source cannot be closed, only this outbreak can)
    assert.equal(note(p, run(p, { right: ALL, act: 'act2', meters: { proof: 3, believed: 70 }, deathsRatio: 0.3 })), p === 'e' ? 'e.thaw' : 'e.first-light');
    assert.equal(note(p, run(p, { right: ALL, act: 'act2', meters: { proof: 1, believed: 20 }, deathsRatio: 0.6 })), 'e.cassandra');
    note(p, run(p, { right: ['source'], wrong: ['route'], meters: { believed: 40 } }));
    note(p, run(p, { right: ALL, act: 'act4', meters: { proof: 2, believed: 50 } }));
    assert.equal(note(p, run(p, { right: ['route', 'incubation', 'origin'], act: 'act3', meters: { proof: 3, believed: 50 }, deathsRatio: 0.6 })), 'e.reckoning');
    note(p, run(p, { right: ['source', 'origin'], meters: { proof: 1 } }));
    note(p, run(p, { right: ['route', 'incubation'], meters: { proof: 1 } }));
    note(p, run(p, { wrong: ['route'], meters: { believed: 40 } }));
    note(p, run(p, { wrong: ['route'], meters: { believed: 80 } }));
    note(p, run(p, { wrong: ['route'], flags: { lockdown_major: 1 }, meters: { believed: 40 } }));
    note(p, run(p, { wrong: ['route', 'incubation'], flags: { stood_down: 1 }, deathsRatio: 0.8 }));
    note(p, run(p, { right: ['route'], flags: { deal_asterion: 1, cull_nocomp: 1, referred_ivm: 1 } }));
    note(p, run(p, { flags: { attributed_wrong: 1 } }));
    note(p, run(p, {}));
  }
  assert.equal(note('a', run('a', { right: ALL, act: 'act5', meters: { proof: 4 } })), 'e.late-dawn');
  assert.deepEqual(ENDINGS.map((e) => e.id).filter((id) => !seen.has(id)), [], 'unreachable endings');
  for (const p of PKG_IDS) {
    assert.ok(per[p].size >= 2, `package ${p}: ${per[p].size} endings`);
    assert.ok(per[p].size >= 6, `package ${p} reaches only ${[...per[p]]}`);
    for (const id of PACKAGE_BY_ID[p].endings) assert.ok(per[p].has(id), `package ${p}: its signature ending ${id} was not reached`);
    for (const id of per[p]) assert.ok(L.endingsInScope(p).some((e) => e.id === id));
  }
  // the unresolved ending is what an uncommitted, unlucky commander gets
  assert.equal(run('d', {}).ending.id, 'e.open-file');
});

test('epilogue: every cast member has a fate in every ending', () => {
  for (const p of PKG_IDS) for (const o of [run(p, {}), run(p, { right: ALL, meters: { proof: 3 }, deathsRatio: 0.3 }), run(p, { mandate: 0 })]) {
    assert.deepEqual(Object.keys(o.fates), CAST.map((c) => c.id));
    for (const [who, f] of Object.entries(o.fates)) assert.ok(f && f.text.zh, `${who} has no fate in ${o.ending.id}`);
  }
});

test('bridge: every event draft converts to an event the simulation engine accepts', async () => {
  let sim; try { sim = await import('../../src/sim/events.js'); } catch { return; }
  if (typeof sim.validateEventDef !== 'function') return;
  for (const ev of EVENTS) { const r = sim.validateEventDef(L.toSimEventDef(ev)); assert.deepEqual(r.errors ?? [], [], ev.id); }
  for (const lang of ['zh', 'en', 'ja']) {
    const strings = L.eventStrings(EVENTS, lang);
    for (const ev of EVENTS) { const d = L.toSimEventDef(ev); for (const k of [d.titleKey, d.bodyKey, ...d.choices.flatMap((c) => [c.labelKey, c.hintKey])]) assert.ok(strings[k], `${lang}: ${k}`); }
  }
});

test('the campaign object is plain data and does not use randomness or the clock', async () => {
  assert.doesNotThrow(() => JSON.stringify(C));
  const { readFileSync, readdirSync } = await import('node:fs'); const { fileURLToPath } = await import('node:url');
  const root = fileURLToPath(new URL('../../src/data/mystery/', import.meta.url));
  const files = [...readdirSync(root).filter((f) => f.endsWith('.js')).map((f) => root + f), ...readdirSync(root + 'chapters').map((f) => `${root}chapters/${f}`)];
  assert.ok(files.length >= 18);
  for (const f of files) { const src = readFileSync(f, 'utf8'); assert.ok(!/Math\.random|Date\.now|new Date\(|document\.(body|get|query|create)|window\.(add|local|set|request)|localStorage/.test(src), f); }
});
