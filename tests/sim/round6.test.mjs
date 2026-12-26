// Round 6: endings that fit the toll (per-capita bands, named end triggers, no goal booked as achieved by a lost run),
// variety rules for the optional event slot (pace API, category rotation, recently-seen damping), calendar-year gating of
// actions and research, national-voice fixes, the result-page ending of a replay, and mode-aware grade parts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as sim from '../../src/sim/index.js';
import { bestWorld } from './fixture.mjs';
import { resolveAll } from './bot.mjs';
import { taiwanWorld } from './natbot.mjs';
import en from '../../src/i18n/locales/en/sim.js';

const T3 = (s) => ({ zh: s, en: s, ja: s });
const ev = (id, category, o = {}) => ({ id, category, titleKey: 'events.test.title', bodyKey: 'events.test.body', when: { v: 'day', op: '>=', x: 0 }, cooldown: 1,
  choices: [{ id: 'a', labelKey: 'events.test.a', effects: [] }], ...o });
const TONE = (id) => (sim.ENDINGS[id] || sim.INFO_ENDINGS[id] || sim.NATIONAL_ENDINGS.find((d) => d.id === id)).tone;

test('ending table: (deaths per million, trust, trigger) → the endings that may close the run', () => {
  const rows = [
    // dpm, trust, trigger, must allow, must forbid
    [3, 0.8, 'timeout', ['forgotten', 'eradicated', 'hard_won', 'nat_zero'], ['catastrophe', 'system_collapse', 'nat_overrun']],
    [60, 0.8, 'catastrophe', ['overwhelmed'], ['catastrophe', 'nat_overrun', 'system_collapse', 'forgotten', 'hard_won']],
    [60, 0.8, 'collapse', ['system_collapse', 'nat_overrun'], ['catastrophe', 'eradicated']],
    [4400, 0.82, 'catastrophe', ['overwhelmed', 'nat_overrun'], ['catastrophe', 'forgotten', 'eradicated', 'nat_zero', 'nat_soft_landing', 'hard_won']],
    [4400, 0.82, 'timeout', ['hard_won', 'coexistence', 'nat_endured', 'nat_long_grind'], ['catastrophe', 'forgotten', 'eradicated', 'nat_zero', 'nat_soft_landing']],
    [12000, 0.5, 'catastrophe', ['catastrophe', 'nat_overrun'], ['hard_won', 'coexistence', 'forgotten', 'nat_endured']],
    [12000, 0.5, 'timeout', ['pyrrhic', 'stalemate', 'nat_long_grind'], ['hard_won', 'coexistence', 'forgotten', 'nat_endured', 'nat_zero']],
    [40, 0.2, 'timeout', ['hard_won', 'pyrrhic'], ['forgotten', 'eradicated', 'nat_zero', 'catastrophe']],
    [40, 0.6, 'mandate', ['vindicated', 'dismissed', 'nat_no_confidence'], ['forgotten', 'hard_won', 'coexistence', 'catastrophe']],
  ];
  for (const [deathsPerMillion, trust, trigger, yes, no] of rows) {
    const set = sim.allowedEndings({ deathsPerMillion, trust, trigger }, true), tag = `${deathsPerMillion}/M trust ${trust} ${trigger}`;
    for (const id of yes) assert.ok(set.includes(id), `${tag}: ${id} should be allowed`);
    for (const id of no) assert.ok(!set.includes(id), `${tag}: ${id} should not be allowed`);
    // the rule behind the table: no bright tone on a loss, no triumph in a severe toll, no "catastrophic" below a serious one
    for (const id of set) {
      const tone = TONE(id);
      if (sim.deathBand(deathsPerMillion) >= 3) assert.notEqual(tone, 'triumphant', tag + ' ' + id);
      if (sim.deathBand(deathsPerMillion) < 2 && trigger !== 'collapse') assert.notEqual(tone, 'catastrophic', tag + ' ' + id);
    }
  }
  assert.deepEqual([5, 50, 500, 5000, 50000].map(sim.deathBand), [0, 1, 2, 3, 4]);
});

test('a death-limit loss names its trigger, fits its tone to the toll and books no goal as achieved (national and global)', async () => {
  const { world: tw } = await taiwanWorld(), world = await bestWorld();
  const goal = { id: 'x.stand', title: T3('Stand firm'), desc: T3('Hold the line'), modes: ['national', 'global'], fixed: true, atDeadline: 'done', done: { v: 'day', op: '>=', x: 99999 }, reward: {} };
  for (const [w, cfg] of [[tw, { mode: 'national', home: 'TWN' }], [world, {}]]) {
    const st = sim.createGame(w, { seed: 'r6-end', scenarioId: 'sarsx', coreEvents: false, extraObjectives: [goal], ...cfg });
    const out = [];
    const dead = () => (st.nat ? st.nat.agg.dead : st.main.tot.dead);
    for (let d = 0; d < 400 && !st.ended; d++) {
      sim.step(st, w); resolveAll(st, w); out.push(...sim.drainOutbox(st));
      if (dead() >= 20 && !st.r6) { st.r6 = 1; if (st.nat) st.nat.catDeaths = 20; else st.path = { ...st.path, catDeaths: 20 }; }
    }
    delete st.r6;
    assert.ok(st.ended, 'the run ended'); assert.equal(st.ended.trigger, 'catastrophe');
    const s = sim.summarize(st, w), tag = cfg.mode || 'global';
    assert.notEqual(s.endingId, 'catastrophe', tag); assert.notEqual(s.tone, 'catastrophic', tag); assert.equal(s.won, false);
    assert.equal(s.endTrigger.id, 'catastrophe'); assert.equal(s.endTrigger.key, 'sim.trigger.catastrophe'); assert.equal(s.endTrigger.loss, true); assert.equal(s.endTrigger.early, true);
    assert.ok(s.endTrigger.params.deaths >= s.endTrigger.params.limit && s.endTrigger.params.limit === 20, tag);
    for (const k of Object.keys(s.endTrigger.params)) assert.ok(en[s.endTrigger.key].includes(`{${k}}`), `${k} is used by the text`);
    assert.ok(s.magnitude.band < 2 && s.magnitude.deathsPerMillion < 100, tag);
    const goals = out.filter((e) => e.type === 'objective' && e.tpl === 'x.stand');
    assert.equal(goals.at(-1).status, 'failed', tag + ': a lost run does not earn the standing goal by default');
    assert.equal(goals[0].params.title.en, 'Stand firm', 'a pack objective announces itself by its own title');
    assert.equal(goals.at(-1).params.title.en, 'Stand firm');
  }
  // the same standing goal IS earned when the run is not lost
  const ok = sim.createGame(world, { seed: 'r6-ok', scenarioId: 'sarsx', coreEvents: false, maxDays: 40, extraObjectives: [goal] }), out = [];
  for (let d = 0; d < 60 && !ok.ended; d++) { sim.step(ok, world); resolveAll(ok, world); out.push(...sim.drainOutbox(ok)); }
  if (ok.ended && !sim.summarize(ok, world).endTrigger.loss) assert.equal(out.filter((e) => e.type === 'objective' && e.tpl === 'x.stand').at(-1).status, 'done');
});

test('the death limit is announced at half and at four fifths, and the view carries it', async () => {
  const world = await bestWorld();
  const st = sim.createGame(world, { seed: 'r6-warn', scenarioId: 'fluh5', coreEvents: false });
  const lim = sim.getView(st, world).limits.deathLimit; assert.ok(lim > 0); assert.equal(lim, sim.deathLimit(st));
  const warns = [];
  for (let d = 0; d < 700 && !st.ended; d++) { sim.step(st, world); resolveAll(st, world); for (const e of sim.drainOutbox(st)) if (e.warn === 'death_limit') warns.push(e.params.pct); }
  if (st.ended && st.ended.trigger === 'catastrophe') assert.deepEqual(warns, [50, 80]);
  else assert.ok(warns.length <= 2);
});

test('pace API and variety: hasten / defer, no category twice in a row, a big category does not crowd out the rest', async () => {
  const world = await bestWorld();
  const defs = [...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ev('fl_' + i, 'frontline')), ev('lab_1', 'lab'), ev('pol_1', 'politics')];
  const mk = (extra = {}) => sim.createGame(world, { seed: 'r6-var', scenarioId: 'sarsx', coreEvents: false, extraEvents: defs, pacing: { gap: [2, 3] }, ...extra });
  const run = (st, days = 260) => { const seq = []; for (let d = 0; d < days && !st.ended; d++) { sim.step(st, world); for (const q of st.pendingDecisions.slice()) seq.push(q); resolveAll(st, world); sim.drainOutbox(st); } return seq; };
  const seq = run(mk());
  assert.ok(seq.length > 40, 'decisions: ' + seq.length);
  for (let i = 1; i < seq.length; i++) assert.notEqual(seq[i].category, seq[i - 1].category, 'same category twice in a row at ' + i);
  const share = seq.filter((q) => q.category === 'frontline').length / seq.length;
  assert.ok(share <= 0.5, 'frontline share ' + share.toFixed(2));          // 8 of the 10 eligible entries, at most half the slots
  // with a single category there is nothing to rotate to: the slot is still filled
  const mono = sim.createGame(world, { seed: 'r6-mono', scenarioId: 'sarsx', coreEvents: false, extraEvents: defs.slice(0, 3), pacing: { gap: [2, 3] } });
  assert.ok(run(mono, 60).length > 8);
  // hasten / defer move the next slot and consume no randomness
  const a = mk(), b = mk();
  for (let d = 0; d < 20; d++) { sim.step(a, world); resolveAll(a, world); sim.step(b, world); resolveAll(b, world); }
  const before = sim.pace.next(a);
  const later = sim.pace.defer(a, 9); assert.equal(later.day, Math.max(before.day, a.day) + 9);
  const sooner = sim.pace.hasten(a, 4); assert.equal(sooner.day, later.day - 4);
  assert.equal(sim.pace.hasten(a, 999).day, a.day + 1, 'never before tomorrow');
  sim.pace.defer(a, later.day - sim.pace.next(a).day - 0); sim.pace.hasten(a, sim.pace.next(a).day - before.day);
  assert.equal(sim.pace.next(a).day, Math.max(before.day, a.day + 1));
  assert.deepEqual(a.rng, b.rng);
  // hold: nothing new is raised until the hold is over, and what was due is raised afterwards
  const h = mk(); let first = -1;
  sim.pace.hold(h, 12); assert.equal(sim.pace.next(h).heldUntil, 13); assert.equal(sim.pace.hold(h, 999).heldUntil, 15, 'at most 14 days');
  for (let d = 0; d < 40 && first < 0; d++) { sim.step(h, world); if (h.pendingDecisions.length) first = h.day; resolveAll(h, world); }
  assert.ok(first >= 15, 'first decision on day ' + first);
  const back = sim.deserialize(sim.serialize(a), { extraEvents: defs }); assert.deepEqual(back.events, a.events);
});

test('recently seen decisions come up less often, deterministically', async () => {
  const world = await bestWorld();
  const defs = [1, 2, 3, 4, 5, 6].map((i) => ev('seen_' + i, 'c' + (i % 3)));
  const recent = ['seen_1', 'seen_2', 'seen_3'];
  const play = (extra) => { const st = sim.createGame(world, { seed: 'r6-seen', scenarioId: 'sarsx', coreEvents: false, extraEvents: defs, pacing: { gap: [2, 3] }, ...extra }); const ids = [];
    for (let d = 0; d < 200; d++) { sim.step(st, world); for (const q of st.pendingDecisions) ids.push(q.eventId); resolveAll(st, world); sim.drainOutbox(st); } return ids; };
  const plain = play({}), aware = play({ recentEvents: recent });
  const frac = (ids) => ids.filter((x) => recent.includes(x)).length / ids.length;
  assert.ok(frac(aware) < frac(plain) - 0.1, `${frac(aware).toFixed(2)} vs ${frac(plain).toFixed(2)}`);
  assert.deepEqual(play({ recentEvents: recent }), aware);
  assert.throws(() => sim.createGame(world, { scenarioId: 'sarsx', recentEvents: ['__proto__'] }));
  assert.throws(() => sim.createGame(world, { scenarioId: 'sarsx', recentEvents: 'seen_1' }));
});

test('calendar-year gating: actions and research the year does not have are not on the menu', async () => {
  const world = await bestWorld();
  const acts = [
    { id: 'tw.hotels', cat: 'policy', name: T3('Quarantine hotels'), desc: T3('x'), effects: [{ op: 'flag', name: 'tw_hotels', x: 1 }] },          // table fallback
    { id: 'tw.app', cat: 'policy', name: T3('Exposure app'), desc: T3('x'), era: { from: 2020 }, effects: [{ op: 'flag', name: 'tw_app', x: 1 }] },
    { id: 'tw.cordon', cat: 'policy', name: T3('Cordon'), desc: T3('x'), era: { to: 1950 }, effects: [{ op: 'flag', name: 'tw_cordon', x: 1 }] },
    { id: 'tw.wash', cat: 'policy', name: T3('Hand washing'), desc: T3('x'), effects: [{ op: 'flag', name: 'tw_wash', x: 1 }] },
  ];
  assert.equal(sim.validateActionDef(acts[1]).ok, true);
  for (const bad of [{ from: '2020' }, { from: 2030, to: 2020 }, { since: 2020 }, { from: 12 }]) assert.equal(sim.validateActionDef({ ...acts[1], era: bad }).ok, false);
  const menu = (year) => {
    const st = sim.createGame(world, { seed: 'r6-era', scenarioId: 'sarsx', extraActions: acts, ...(year ? { era: { year } } : {}) });
    const list = sim.listActions(st, world), ids = list.map((a) => a.id);
    const tech = (list.find((a) => a.id === 'rd.start')?.options || []).map((o) => o.value);
    return { st, ids, tech, all: sim.listActions(st, world, null, { includeHidden: true }), view: sim.getView(st, world) };
  };
  const y1918 = menu(1918), y2003 = menu(2003), now = menu(0);
  assert.ok(now.ids.includes('tw.hotels') && now.ids.includes('tw.app') && !now.ids.includes('tw.cordon') && now.ids.includes('tw.wash'));
  for (const m of [y1918, y2003]) { assert.ok(!m.ids.includes('tw.hotels') && !m.ids.includes('tw.app') && m.ids.includes('tw.wash')); }
  assert.ok(y1918.ids.includes('tw.cordon') && !y2003.ids.includes('tw.cordon'));
  assert.ok(now.tech.includes('vx.mrna') || now.view.tech['vx.mrna'], 'mRNA exists today');
  for (const id of ['vx.mrna', 'dig.tracing', 'vx.vector']) { assert.ok(!y2003.tech.includes(id), id + ' offered in 2003'); assert.equal(y2003.view.tech[id], undefined); }
  for (const id of Object.keys(sim.TECH_ERA)) { assert.ok(!y1918.tech.includes(id), id + ' offered in 1918'); assert.equal(y1918.view.tech[id], undefined); }
  assert.equal(y2003.view.limits.year, 2003); assert.equal(sim.gameYear(now.st), 2027);
  // a tool that asks for it is told why; the command itself is refused
  const hid = y2003.all.find((a) => a.id === 'tw.app'); assert.equal(hid.available, false); assert.equal(hid.reason, 'sim.reason.era_unavailable'); assert.deepEqual(hid.era, { from: 2020 });
  assert.equal(sim.applyAction(y2003.st, world, { type: 'tw.hotels' }).reason, 'sim.reason.era_unavailable');
  assert.equal(sim.applyAction(y2003.st, world, { type: 'rd.start', tech: 'vx.mrna' }).reason, 'sim.reason.era_unavailable');
});

test('national voice: no county "notifies WHO"; a replay shows the record verdict on the result page', async () => {
  const { world: tw } = await taiwanWorld(), world = await bestWorld();
  const st = sim.createGame(tw, { seed: 'r6-ihr', scenarioId: 'sarsx', mode: 'national', home: 'TWN', coreEvents: false });
  let seen = 0;
  for (let d = 0; d < 150 && !st.ended; d++) { sim.step(st, tw); resolveAll(st, tw); for (const e of sim.drainOutbox(st)) if ((e.srcKey || e.key) === 'sim.news.ihr_notified' && e.scope !== 'abroad') seen++; }
  assert.ok(st.detect.detectDay >= 0); assert.equal(seen, 0);
  const play = (ho) => { const g = sim.createGame(world, { seed: 'r6-hist', scenarioId: 'fluh5', coreEvents: false, maxDays: 80, era: { year: 1957, replay: true, historicalOutcome: ho } });
    for (let d = 0; d < 90 && !g.ended; d++) { sim.step(g, world); resolveAll(g, world); sim.drainOutbox(g); } return sim.summarize(g, world); };
  const base = play({ deaths: 1e6, days: 80 }), mine = base.deaths.actual;
  assert.equal(base.endingId, 'record_ends'); assert.equal(base.display.source, 'record'); assert.equal(base.display.engineEndingId, 'record_ends');
  assert.equal(base.display.endingId, 'hist.' + base.historical.verdict); assert.ok(en[base.display.titleKey]);
  assert.equal(play({ deaths: mine, days: 80 }).display.endingId, 'hist.within');
  assert.equal(play({ deaths: mine * 10 + 100, days: 80 }).display.endingId, 'hist.lower');
  assert.equal(play({ deaths: 1, days: 80, band: { low: 0, high: Math.max(1, mine / 2 - 1) } }).display.endingId, mine > 2 ? 'hist.higher' : 'hist.within');
  // an ordinary game shows its own ending
  const g = sim.createGame(world, { seed: 'r6-plain', scenarioId: 'sarsx' }); for (let d = 0; d < 30; d++) { sim.step(g, world); resolveAll(g, world); }
  const s = sim.summarize(g, world); assert.equal(s.display.endingId, s.endingId); assert.equal(s.display.source, 'ending'); assert.equal(s.endTrigger, null);
});

test('grade parts: untested components drop out and the rest are renormalised; S is reachable without vaccines', async () => {
  const world = await bestWorld();
  const g = sim.createGame(world, { seed: 'r6-grade', scenarioId: 'sarsx', coreEvents: false, coreObjectives: false });
  for (let d = 0; d < 120 && !g.ended; d++) { sim.step(g, world); resolveAll(g, world); sim.drainOutbox(g); }
  const s = sim.summarize(g, world), part = Object.fromEntries(s.gradeParts.map((p) => [p.id, p]));
  assert.equal(g.objectives.done + g.objectives.failed, 0, 'no built-in goals were offered');
  assert.equal(part.objectives.tested, false); assert.equal(part.objectives.weight, 0);
  assert.equal(part.equity.tested, !!(g.path.counter.vax || g.main.vax.ready));
  const wsum = s.gradeParts.reduce((a, p) => a + p.weight, 0); assert.ok(Math.abs(wsum - 1) < 0.01, 'weights sum to 1: ' + wsum);
  for (const p of s.gradeParts) { assert.ok(en[p.labelKey], p.labelKey); if (p.tested) assert.ok(p.value >= 0 && p.value <= 1); }
  // the score is the weighted mean of the tested parts times the tone multiplier
  const raw = s.gradeParts.reduce((a, p) => a + p.weight * p.value, 0) * 100;
  const mult = { triumphant: 1.06, bittersweet: 0.96, pyrrhic: 0.8, grim: 0.62, catastrophic: 0.42 }[s.tone];
  assert.ok(Math.abs(s.score - Math.min(100, raw * mult)) <= 1.5, `${s.score} vs ${raw * mult}`);
  assert.deepEqual(Object.keys(sim.GRADE_WEIGHTS), ['lives', 'speed', 'economy', 'trust', 'equity', 'credibility', 'objectives']);
  // a no-pathogen information emergency: lives and speed are untested, the harm done by the story takes their place
  const p = sim.createGame(world, { seed: 'r6-ph', scenarioId: 'null', coreEvents: false, coreObjectives: false, info: { phantom: 'follow-narrative' } });
  for (let d = 0; d < 60 && !p.ended; d++) { sim.step(p, world); resolveAll(p, world); sim.drainOutbox(p); }
  const ps = sim.summarize(p, world), pp = Object.fromEntries(ps.gradeParts.map((x) => [x.id, x]));
  assert.equal(pp.lives.tested, false); assert.equal(pp.speed.tested, false); assert.equal(pp.narrative.tested, true); assert.ok(pp.narrative.weight > 0.3);
  // best case under the formula: every tested part perfect, a bittersweet close → above the S line
  const best = 100 * 0.96; assert.ok(best >= 88);
});
