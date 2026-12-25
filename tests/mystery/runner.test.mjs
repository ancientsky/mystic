// The campaign runner as a pure state machine (no engine), the engine configuration, the clocks, and MYSTERY_TEXT.
import test from 'node:test';
import assert from 'node:assert/strict';
import { explore, checkText } from '../../src/data/history/validate.js';
import {
  MYSTERY_CAMPAIGN as C, CHAPTERS, CHAPTER_BY_ID, EVENTS, EVENT_BY_ID, PKG_IDS, PACKAGE_BY_ID, EVIDENCE, ENDINGS, BEATS, ACTS, CAST, HYPOTHESIS_AXES, TARGETED_ACTIONS,
  buildMysteryConfig, createMysteryRunner, CHAPTER_PLAN, OPTIONAL_CHAPTER_IDS, ACT_DAYS, LAST_DAY, MYSTERY_TEXT, mysteryStrings, logic as L,
} from '../../src/data/mystery/index.js';

const forPkg = (cf, p) => { const c = structuredClone(cf); Object.assign(c.vars, L.packageVars(p)); return c; };

/** Drive a runner without an engine: one tick per day, chapters answered by `chapter(id)`, first choice of every event. */
function dryRun(pkg, { skip = true, until = LAST_DAY, chapter = () => ({ endingId: 'x', score: 0, effects: [] }), endAt = null, trigger = 'extinct' } = {}) {
  const r = createMysteryRunner({ seed: 'dry', pkg }); const log = { cmds: [], events: [], chapters: [], days: {} };
  const perform = (cmds, day) => { for (const c of cmds) { log.cmds.push(c.type);
    if (c.type === 'chapter') { log.chapters.push(c.id); log.days[c.id] = day; assert.deepEqual(c.vars, L.packageVars(pkg)); perform(c.optional && skip ? r.skipChapter(c.id) : r.onChapterResult(c.id, chapter(c.id)), day); }
    if (c.type === 'triggerEvent') { log.events.push([c.id, day]); r.onDecision(c.id, EVENT_BY_ID[c.id].choices[0].id); } } };
  perform(r.begin(), 0);
  for (let day = 1; day <= until + 5 && r.phase === 'running'; day++) { const ended = endAt !== null && day >= endAt; perform(r.tick({ day: ended ? endAt : day, ended, trigger: ended ? trigger : null, pending: 0 }), day); }
  return { r, log };
}

test('clocks: in every timed chapter the slowest routes run out of time, the best route fits, and running out has an authored ending', () => {
  const timed = CHAPTERS.filter((c) => c.clock);
  assert.deepEqual(timed.map((c) => c.id), ['cf.wm-01-bed-seven', 'cf.wm-02-seven-histories', 'cf.wm-04-manifest']);
  const BEST = { 'cf.wm-01-bed-seven': 'n.end-clean', 'cf.wm-02-seven-histories': 'n.end-true', 'cf.wm-04-manifest': 'n.end-measured' };
  for (const cf of timed) {
    const n = cf.nodes['n.timeout'];
    assert.ok(n && n.type === 'ending' && n.id === 'e.timeout', `${cf.id}: authored timeout ending`);
    for (const p of cf.vars['pkg.a'] === undefined ? ['a'] : PKG_IDS) {
      const x = explore(forPkg(cf, p));
      assert.deepEqual([...x.timeouts], ['n.timeout'], `${cf.id}[${p}]: the clock can run out, into the authored node`);
      assert.ok(x.endings.has('n.timeout') && x.endings.has(BEST[cf.id]), `${cf.id}[${p}]: both the timeout and the best ending are reachable`);
      assert.equal(x.maxTime, cf.clock.budget, `${cf.id}[${p}]: time spent is capped at the budget`);
    }
    // the sum of every costed lead exceeds the budget; any two of them fit
    const costs = Object.values(cf.nodes).flatMap((nd) => (nd.choices ?? []).filter((c) => c.cost?.time && (!c.requires?.some((q) => /^pkg\./.test(q.var ?? '')) || c.requires.some((q) => q.var === 'pkg.a'))).map((c) => [c.id, c.cost.time]));
    const leads = costs.filter(([, t]) => t >= 2).map(([, t]) => t).sort((a, b) => a - b); const fixed = costs.filter(([id, t]) => t < 2 && !/^ask$/.test(id)).reduce((s, [, t]) => s + t, 0);
    assert.equal(leads.length, 3, cf.id);
    assert.ok(fixed + leads[0] + leads[1] + leads[2] > cf.clock.budget, `${cf.id}: doing everything must not fit`);
    assert.ok(fixed + leads[1] + leads[2] <= cf.clock.budget, `${cf.id}: any two leads fit`);
  }
});

test('the Case File player agrees: every chapter validates there with no errors and no clock warnings', async () => {
  let engine; try { engine = await import('../../src/casefile/engine.js'); } catch { return; }
  if (typeof engine.validateCaseFile !== 'function') return;
  for (const cf of CHAPTERS) {
    const r = await engine.validateCaseFile(cf, { minNodes: 15, maxNodes: 40 });
    assert.deepEqual(r.errors ?? [], [], cf.id);
    assert.deepEqual((r.warnings ?? []).filter((w) => /clock|timeout|softlock|truncated/.test(w)), [], cf.id);
    if (cf.clock) { const x = engine.explore(cf); assert.ok(x.timeouts.has('n.timeout') && x.best > 0, `${cf.id}: the player can time out and can also score`); }
  }
});

test('buildMysteryConfig: a complete, hidden engine configuration for the seeded package', () => {
  const a = buildMysteryConfig('MYSTIC-2031'); const b = buildMysteryConfig('MYSTIC-2031');
  assert.equal(a.pkg, L.pickTruthPackage('MYSTIC-2031')); assert.deepEqual(a.config, b.config);
  for (const p of PKG_IDS) {
    const { pkg, config, content } = buildMysteryConfig('s', { pkg: p }); const pk = PACKAGE_BY_ID[p];
    assert.equal(pkg, p); assert.equal(config.scenario.hidden, true); assert.equal(config.scenario.publicId, 'diseasex');
    assert.deepEqual(config.scenario.truth, pk.truth); assert.deepEqual(config.scenario.tools, pk.tools); assert.deepEqual(config.scenario.over, pk.sim.over);
    assert.equal(config.startISO, C.startISO); assert.equal(config.maxDays, LAST_DAY); assert.equal(config.board.role, p);
    assert.equal(config.board.deferVerdicts, true); assert.equal(config.coreEvents, false);
    assert.deepEqual(config.board.rules.actDays, ACT_DAYS); assert.deepEqual(ACT_DAYS, [0, 22, 61, 111, 171]);
    assert.equal(config.board.axes, HYPOTHESIS_AXES); assert.equal(config.board.evidence, EVIDENCE); assert.equal(config.board.targeted, TARGETED_ACTIONS);
    assert.equal(config.extraEvents.length, EVENTS.length); assert.ok(config.extraEvents.every((d) => d.weight === 0 && d.once));
    assert.deepEqual(Object.keys(content).sort(), ['board', 'extraEvents']);
    assert.deepEqual(config.meters.map((m) => m.id), L.ENGINE_METERS); assert.equal(config.flagPrefix, 'mys');
    assert.doesNotThrow(() => JSON.stringify(config));
  }
});

test('runner: begins with the cold open and chapter 1, walks the five acts in order, and ends in the epilogue', () => {
  for (const p of PKG_IDS) {
    const { r, log } = dryRun(p);
    assert.equal(r.phase, 'epilogue'); assert.equal(log.cmds[0], 'beat'); assert.equal(log.cmds[1], 'chapter');
    assert.deepEqual(log.chapters, CHAPTERS.map((c) => c.id), 'every chapter offered once, in order');
    for (const plan of CHAPTER_PLAN) assert.ok(log.days[plan.id] >= plan.day && log.days[plan.id] <= plan.day + 3, `${plan.id} offered on day ${log.days[plan.id]}`);
    assert.equal(r.state.campaign.checkpoints.length, 5, 'five checkpoints');
    assert.deepEqual(r.state.campaign.checkpoints.map((c) => c.act), [1, 2, 3, 4, 5]);
    assert.equal(log.cmds.filter((c) => c === 'epilogue').length, 1); assert.deepEqual(log.cmds.slice(-2), ['revealBoard', 'epilogue']);
    // events: only this package's, only inside their act and window, never two within the gap, none twice
    const ids = log.events.map(([id]) => id); assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.length >= 35, `package ${p}: ${ids.length} decisions scheduled`);
    let last = -9;
    for (const [id, day] of log.events) {
      const ev = EVENT_BY_ID[id]; const act = ACTS.find((a) => a.index === ev.act);
      assert.ok(ev.packages === 'all' || ev.packages.includes(p), `${id} in package ${p}`);
      assert.ok(day >= act.days[0] && day <= act.days[1], `${id} on day ${day}, outside act ${ev.act}`);
      if (ev.trigger.day) assert.ok(day >= ev.trigger.day[0] && day <= ev.trigger.day[1], `${id} on day ${day}, outside its window`);
      assert.ok(day - last >= 2, `${id}: two decisions within the gap`); last = day;
    }
    for (const act of [1, 2, 3, 4, 5]) assert.ok(log.events.filter(([id]) => EVENT_BY_ID[id].act === act).length >= 3, `package ${p}: act ${act} has too few decisions`);
    // beats: structural ones all played, exactly one of reveal / no-reveal
    const beats = r.state.beats;
    for (const id of ['beat.cold-open', 'beat.title', 'beat.board', 'beat.second-point', 'beat.reversal-1', 'beat.fracture', 'beat.reversal-2', 'beat.one-shot', 'beat.hearing', 'beat.run-out']) assert.ok(beats.includes(id), `${p}: ${id}`);
    assert.equal(beats.includes('beat.reveal') + beats.includes('beat.no-reveal'), 1);
    assert.ok(beats.every((id) => BEATS.some((b) => b.id === id)));
  }
});

test('runner: the optional side-chapters can be delegated and the spine stays coherent', () => {
  assert.deepEqual(OPTIONAL_CHAPTER_IDS, ['cf.wm-04-manifest', 'cf.wm-06-quiet-protocol']); assert.deepEqual(C.optionalChapters, OPTIONAL_CHAPTER_IDS);
  assert.deepEqual(ACTS.flatMap((a) => a.optionalChapters ?? []), OPTIONAL_CHAPTER_IDS);
  for (const plan of CHAPTER_PLAN) { assert.ok(CHAPTER_BY_ID[plan.id]); if (plan.optional) { const e = []; checkText(plan.skipNote, plan.id, e); assert.deepEqual(e, []); } }
  for (const p of PKG_IDS) {
    const skipped = dryRun(p, { skip: true }).r; const played = dryRun(p, { skip: false }).r;
    for (const id of OPTIONAL_CHAPTER_IDS) {
      assert.equal(skipped.state.campaign.chapters[id].endingId, 'skipped');
      // what the chapter would have put on the Board is there either way
      for (const ev of EVIDENCE) if (ev.src === `chapter:${id}` && (ev.surface || ev.roles[p])) { assert.ok(skipped.state.campaign.evidence.includes(ev.id), `${p}: ${ev.id} lost by skipping`); assert.ok(played.state.campaign.evidence.includes(ev.id)); }
    }
    // no event waits for a flag that only an optional chapter can set
    const optFlags = new Set(OPTIONAL_CHAPTER_IDS.flatMap((id) => Object.values(CHAPTER_BY_ID[id].nodes).flatMap((n) => (n.effects ?? []).filter((f) => f.key.startsWith('flag.')).map((f) => 'mys.' + f.key.slice(5)))));
    const evFlags = new Set(EVENTS.flatMap((e) => e.choices.flatMap((c) => c.effects.filter((f) => f.op === 'flag').map((f) => f.name))));
    for (const e of EVENTS) for (const f of e.trigger.flags ?? []) assert.ok(evFlags.has(f) || !optFlags.has(f), `${e.id} depends on an optional chapter (${f})`);
    assert.equal(skipped.skipChapter('cf.wm-07-one-shot').length, 0, 'spine chapters cannot be skipped');
    // both ways the run can still end well or badly: the ending resolver does not depend on optional flags alone
    assert.ok(skipped.conclude({ deathsRatio: 0.5 }).ending && played.conclude({ deathsRatio: 0.5 }).ending);
  }
});

test('runner: it blocks while a chapter is open, mirrors the Board to the engine, and never shows the package', () => {
  const r = createMysteryRunner({ seed: 'k', pkg: 'd' });
  const first = r.begin(); assert.equal(r.blocked, 'cf.wm-01-bed-seven'); assert.deepEqual(r.begin(), []);
  assert.deepEqual(r.tick({ day: 5 }), [], 'nothing happens while a chapter is open');
  const after = r.onChapterResult('cf.wm-01-bed-seven', { endingId: 'e.signal-clean', score: 5, effects: CHAPTER_BY_ID['cf.wm-01-bed-seven'].nodes['n.end-clean'].effects });
  assert.ok(after.some((c) => c.type === 'applyHook' && c.hook === 'ascertain' && c.strength > 0), 'chapter hooks become applyHook commands');
  assert.ok(after.some((c) => c.type === 'act' && c.id === 'act1')); assert.equal(r.blocked, null); assert.equal(first.length, 2);
  // board
  assert.equal(r.commit('route', 'vehicle').reason, 'confidence');
  const chips = { 'p2p-resp': 1, 'p2p-contact': 0, zoonotic: 0, environmental: 1, vehicle: 7, mixed: 1 };
  const set = r.setAllocation('route', chips); assert.ok(set.ok); assert.deepEqual(set.commands[0].action, { type: 'board.setConfidence', axis: 'route', chips: { 'p2p-resp': 1, environmental: 1, vehicle: 7, mixed: 1 } });
  assert.equal(r.act('ta.vehicle-recall').reason, 'locked');
  const cm = r.commit('route', 'vehicle'); assert.ok(cm.ok);
  assert.deepEqual(cm.commands.map((c) => c.type === 'action' ? c.action.type : c.id), ['board.setConfidence', 'board.commit', 'beat.conviction']);
  assert.deepEqual(r.availableActions().map((a) => a.id), ['ta.vehicle-recall']); assert.ok(!('effect' in r.availableActions()[0]), 'the menu does not say whether an action will work');
  const funds = r.state.campaign.meters.funds; const act = r.act('ta.vehicle-recall');
  assert.deepEqual(act.commands, [{ type: 'action', action: { type: 'board.act', id: 'ta.vehicle-recall' } }]); assert.ok(r.state.campaign.meters.funds < funds); assert.equal(r.state.campaign.flags.act_vehicle_recall, 1);
  const rv = r.revoke('route'); assert.deepEqual(rv.commands, [{ type: 'action', action: { type: 'board.revoke', axis: 'route' } }]); assert.deepEqual(r.availableActions(), []);
  // secrecy
  const text = JSON.stringify(r.view()); const pk = PACKAGE_BY_ID.d;
  assert.ok(!text.includes('"pkg"') && !text.includes(pk.code) && !text.includes(pk.name.en) && !text.includes('"roles"') && !text.includes('"supports"'), 'the HUD view leaks nothing about the truth');
  // evidence from the engine: this world's clue is pinned, another world's is not
  assert.deepEqual(r.onSimEvents([{ type: 'evidence', evidence: 'ev.d.01' }, { type: 'evidence', evidence: 'ev.b.01' }, { type: 'anomaly', anomaly: 'no_secondary_cases' }, null]), ['ev.d.01']);
  assert.equal(r.onDecision('mev.nope', 'x').ok, false);
});

test('runner: the state is plain JSON and a saved run resumes identically', () => {
  const play = (r, from, to, log) => { for (let day = from; day <= to && r.phase === 'running'; day++) for (const c of r.tick({ day, pending: 0 })) { log.push(c.type + ':' + (c.id ?? c.act ?? ''));
    if (c.type === 'chapter') for (const d of (c.optional ? r.skipChapter(c.id) : r.onChapterResult(c.id, { endingId: 'x', effects: [] }))) log.push(d.type + ':' + (d.id ?? ''));
    if (c.type === 'triggerEvent') r.onDecision(c.id, EVENT_BY_ID[c.id].choices[1].id); } };
  const a = createMysteryRunner({ seed: 'save', pkg: 'h' }); const la = [];
  for (const c of a.begin()) if (c.type === 'chapter') a.onChapterResult(c.id, { endingId: 'x', effects: [] });
  play(a, 1, 90, la);
  const saved = JSON.parse(JSON.stringify(a.state)); const b = createMysteryRunner({ state: saved }); const lb = [...la];
  play(a, 91, 245, la); play(b, 91, 245, lb);
  assert.deepEqual(lb, la); assert.deepEqual(b.state, a.state); assert.equal(a.phase, 'epilogue');
  assert.equal(a.conclude({ deathsRatio: 0.6 }).ending.id, b.conclude({ deathsRatio: 0.6 }).ending.id);
});

test('runner: if the outbreak ends early the investigation does not; if the commander is removed it does', () => {
  // burned out on day 40: the remaining spine chapters are still played (optional ones are dropped), then the epilogue
  const early = dryRun('g', { endAt: 40, trigger: 'extinct' });
  assert.equal(early.r.phase, 'epilogue');
  assert.deepEqual(early.log.chapters, CHAPTERS.map((c) => c.id).filter((id) => id !== 'cf.wm-06-quiet-protocol'));
  assert.equal(early.r.state.early.day, 40); assert.equal(early.r.state.campaign.mandate, 1);
  // dismissed on day 70: straight to the epilogue, and the ending is the loss of the mandate
  const lost = dryRun('b', { endAt: 70, trigger: 'no_confidence' });
  assert.equal(lost.r.phase, 'epilogue'); assert.ok(!lost.log.chapters.includes('cf.wm-07-one-shot'));
  assert.equal(lost.r.conclude({ deaths: { actual: 900, counterfactual: 1000 } }).ending.id, 'e.mandate-lost');
  // the hearing can itself end the mandate: the run stops there
  const diss = dryRun('c', { chapter: (id) => (id === 'cf.wm-08-hearing' ? { endingId: 'e.hearing-dissolved', effects: CHAPTER_BY_ID[id].nodes['n.end-dissolved'].effects } : { endingId: 'x', effects: [] }) });
  assert.equal(diss.r.state.campaign.mandate, 0); assert.ok(!diss.r.state.beats.includes('beat.run-out'));
});

test('runner: the epilogue names the truth for the first time and accounts for every clue', () => {
  for (const p of PKG_IDS) {
    const { r } = dryRun(p); const before = JSON.stringify(r.view()); assert.ok(!before.includes(PACKAGE_BY_ID[p].name.en));
    const e = r.conclude({ deaths: { actual: 400, counterfactual: 1000 } });
    assert.equal(e.truth.id, p); assert.deepEqual(e.truth.answers, PACKAGE_BY_ID[p].truth); assert.equal(e.truth.reveal.length, 3);
    assert.ok(ENDINGS.includes(e.ending)); assert.equal(e.ctx.toll, 400); assert.equal(e.ctx.deathsRatio, 0.4);
    assert.equal(e.clues.length + e.missed.length, L.cluesFor(p).length, 'found + missed = all the clues of this truth');
    assert.ok(e.herrings.every((h) => h.debunk), 'every red herring that was found is explained');
    assert.deepEqual(Object.keys(e.fates), CAST.map((c) => c.id)); assert.equal(e.stings.length, 2); assert.deepEqual(e.beats, ['beat.aar', 'beat.sting']);
    assert.equal(r.phase, 'done'); assert.deepEqual(r.tick({ day: 300 }), []);
  }
});

test('conclude().revealed is true whenever the truth was established in the story: decisive hit, replication, or proof at Confirmed', () => {
  const end = (mut) => { const { r } = dryRun('a'); mut(r.state.campaign); return r.conclude({ deathsRatio: 0.5 }); };
  assert.equal(end((c) => { c.flags = {}; c.meters.proof = 2; }).revealed, false);
  assert.equal(end((c) => { c.flags = { decisive_hit: 1 }; c.meters.proof = 1; }).revealed, true);
  assert.equal(end((c) => { c.flags = { decisive_replicated: 1 }; c.meters.proof = 1; }).revealed, true);
  assert.equal(end((c) => { c.flags = {}; c.meters.proof = 4; }).revealed, true, 'proof at Confirmed without the decisive study');
  assert.equal(end((c) => { c.flags = {}; c.meters.proof = 3; }).revealed, false, 'Compelling is not Confirmed');
});

test('targeted actions: the engine is the treasury; the campaign funds gauge never blocks a purchase', () => {
  const r = createMysteryRunner({ seed: 'f', pkg: 'a' }); r.begin(); r.onChapterResult('cf.wm-01-bed-seven', { endingId: 'x', effects: [] });
  r.state.campaign.meters.funds = -500;
  r.setAllocation('source', { wildlife: 1, livestock: 7, human: 1, 'soil-climate': 1, cryosphere: 0, product: 0, facility: 0, 'human-act': 0, multiple: 0 }); r.commit('source', 'livestock');
  assert.equal(r.act('ta.farm-standstill', { funds: 10 }).reason, 'funds', 'refused when the engine cannot pay');
  assert.equal(r.act('ta.farm-standstill', { funds: 400 }).ok, true);
  assert.equal(r.act('ta.cull').ok, true, 'without an observation the engine decides');
  assert.equal(r.state.campaign.flags.cull_nocomp, 1);
  // story costs are guarded in the engine event: never below zero
  for (const ev of EVENTS) for (const c of L.toSimEventDef(ev).choices) for (const f of c.effects) if (f.op === 'add' && f.v === 'funds' && f.x < 0) assert.deepEqual(f.when, { v: 'funds', op: '>=', x: -f.x }, ev.id);
});

test('the engine bridge uses engine ops: hooks, evidence and cast pass natively; nothing is lost except proof and days', () => {
  const lost = new Set();
  for (const ev of EVENTS) {
    const def = L.toSimEventDef(ev);
    ev.choices.forEach((c, i) => {
      const out = def.choices[i].effects; const n = (op) => c.effects.filter((f) => f.op === op).length;
      assert.equal(out.filter((f) => f.op === 'sim').length, n('sim'), ev.id); assert.equal(out.filter((f) => f.op === 'evidence').length, n('evidence'), ev.id);
      assert.equal(out.filter((f) => f.op === 'cast').length, n('cast'), ev.id); assert.equal(out.filter((f) => f.op === 'flag').length, n('flag'), ev.id);
      for (const f of c.effects) if (f.op === 'add' && !out.some((o) => (o.op === 'add' || o.op === 'meter'))) lost.add(f.v.replace(/^mys\./, ''));
      for (const o of out) if (o.op === 'add') assert.ok(['credibility', 'trust', 'confidence', 'pc', 'funds'].includes(o.v) && Math.abs(o.x) <= (o.v === 'funds' ? 200 : o.v === 'pc' ? 30 : 0.3), `${ev.id}: ${o.v} ${o.x}`);
    });
  }
  for (const m of lost) assert.ok(['proof', 'days'].includes(m), `meter ${m} is dropped by the bridge`);
});

test('MYSTERY_TEXT: a flat table per locale, complete, with every key the engine events use', () => {
  assert.deepEqual(Object.keys(MYSTERY_TEXT), ['zh-TW', 'en', 'ja']);
  const keys = Object.keys(MYSTERY_TEXT.en); assert.ok(keys.length > 1000);
  for (const loc of ['zh-TW', 'ja']) assert.deepEqual(Object.keys(MYSTERY_TEXT[loc]), keys);
  for (const loc of Object.keys(MYSTERY_TEXT)) for (const k of keys) { const v = MYSTERY_TEXT[loc][k]; assert.ok(typeof v === 'string' && v.trim() === v && v.length > 0, `${loc} ${k}`); assert.match(k, /^mystery\.[A-Za-z0-9_.-]+$/); }
  assert.deepEqual(mysteryStrings('zh'), MYSTERY_TEXT['zh-TW']); assert.deepEqual(mysteryStrings('xx'), {});
  for (const ev of EVENTS) { const d = L.toSimEventDef(ev); for (const k of [d.titleKey, d.bodyKey, ...d.choices.flatMap((c) => [c.labelKey, c.hintKey])]) assert.ok(MYSTERY_TEXT.en[k], k); }
  for (const e of ENDINGS) { assert.equal(MYSTERY_TEXT.ja[`mystery.end.${e.id.slice(2)}.title`], e.title.ja); assert.equal(MYSTERY_TEXT.en[`mystery.end.${e.id.slice(2)}.text`], e.text.en); }
  for (const b of BEATS) b.narration.forEach((t, i) => assert.equal(MYSTERY_TEXT['zh-TW'][`mystery.beat.${b.id.slice(5)}.n${i}`], t.zh));
  for (const m of buildMysteryConfig('t').config.meters) assert.ok(MYSTERY_TEXT.en[m.nameKey], m.nameKey);
  for (const p of PKG_IDS) assert.ok(MYSTERY_TEXT.en[`mystery.sting.${p}`] && MYSTERY_TEXT.en[`mystery.pkg.${p}.reveal2`]);
  assert.equal(MYSTERY_TEXT['zh-TW']['mystery.title'], '未明'); assert.equal(MYSTERY_TEXT.en['mystery.title'], 'UNKNOWN');
  // one council, one name
  for (const loc of Object.keys(MYSTERY_TEXT)) for (const v of Object.values(MYSTERY_TEXT[loc])) assert.ok(!/(?<!Health )Security Council|安理會|安保理/.test(v), v.slice(0, 60));
});
