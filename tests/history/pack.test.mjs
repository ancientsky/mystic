import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HISTORY_CASEFILES as CASES, HISTORY_CAMPAIGNS as CAMPS } from '../../src/data/history/index.js';
import { validateCaseFile, validateCampaign } from '../../src/data/history/validate.js';
import { validateScenarioDef, validateEraDef, createGame, step, resolveDecision, getView, ACTION_CATALOG, NATIONAL_ACTIONS, TECH_TREE } from '../../src/sim/index.js';
import { bestWorld } from '../sim/fixture.mjs';
import { koreaWorld } from '../sim/koreaworld.mjs';
import { taiwanWorld } from '../sim/natbot.mjs';

const ids = (x) => (Array.isArray(x) ? x.map((y) => y.id) : Object.keys(x));
const taiwan = CASES.filter((c) => (c.tags || []).includes('taiwan'));

test('pack size', () => {
  assert.ok(CASES.length >= 20); assert.ok(CAMPS.length >= 10);
  assert.ok(taiwan.length >= 10, `taiwan ${taiwan.length}`); assert.ok(CASES.length - taiwan.length >= 10);
  for (const l of [CASES, CAMPS]) assert.equal(new Set(l.map((x) => x.id)).size, l.length);
});
for (const c of CASES) test(`case ${c.id}`, () => assert.deepEqual(validateCaseFile(c, { minNodes: 15, maxNodes: 40, minEndings: 3, requireStructure: true }), []));
test('weekly and daily curves span plausible lengths', () => {   // guards against yearly data in a weekly chart
  for (const c of CASES) for (const [k, x] of Object.entries(c.exhibits)) if (x.kind === 'epicurve') assert.ok(['day', 'week'].includes(x.unit) && !/每年|年度/.test(x.title.zh), `${c.id} ${k}`);
});
test('validator rejects broken cases', () => {
  const c = structuredClone(CASES[0]);
  c.nodes[c.start].choices[0].to = 'n.nowhere'; assert.notDeepEqual(validateCaseFile(c), []);
  const d = structuredClone(CASES[0]); d.title.ja = ''; assert.notDeepEqual(validateCaseFile(d), []);
  assert.notDeepEqual(validateCaseFile(CASES[0], { minNodes: 41 }), []);
});
const known = new Set([...ids(ACTION_CATALOG), ...ids(NATIONAL_ACTIONS), ...ids(TECH_TREE)]);
const isKnown = (x) => { const b = x.split(':')[0]; return known.has(b) || (b.endsWith('*') && [...known].some((k) => k.startsWith(b.slice(0, -1)))); };
for (const c of CAMPS) {
  test(`campaign ${c.id}: structure and ids`, () => {
    assert.deepEqual(validateCampaign(c), []);
    const r = c.eraRules, used = [...(r.unavailable || []), ...Object.keys(r.weakened || {}), ...(r.enabled || [])];
    assert.deepEqual(used.filter((x) => !isKnown(x)), []);
    const words = c.briefing.en.split(/\s+/).length; assert.ok(words >= 120 && words <= 200, `briefing ${words} words`);
  });
  test(`campaign ${c.id}: loads and runs in the engine`, async () => {
    assert.deepEqual(validateScenarioDef(c.sim.scenario).errors, []); assert.deepEqual(validateEraDef(c.sim.era).errors, []);
    const world = c.sim.home === 'TWN' ? (await taiwanWorld()).world : c.sim.home === 'KOR' ? await koreaWorld() : await bestWorld();
    const st = createGame(world, { seed: 'history', ...c.sim });
    for (let d = 0; d < 30 && !st.ended; d++) {
      for (const p of [...st.pendingDecisions]) resolveDecision(st, world, p.id, getView(st, world).pendingDecisions.find((x) => x.id === p.id).choices.find((x) => x.available).id);
      assert.equal(step(st, world), true);
    }
  });
}
test('validateCampaign rejects broken campaigns', () => {
  const c = structuredClone(CAMPS[0]); c.beats.length = 2; c.pathogen.r0 = 99; assert.equal(validateCampaign(c).length, 2);
});
test('every node and ending is reachable in the real player engine', async () => {
  const { explore } = await import('../../src/casefile/engine.js');
  for (const c of CASES) {
    const x = explore(c); assert.equal(x.truncated, false, c.id);
    assert.deepEqual(Object.keys(c.nodes).filter((k) => !x.nodes.has(k)), [], c.id);
  }
});
test('clocked cases apply real time pressure', async () => {
  const { explore } = await import('../../src/casefile/engine.js');
  for (const c of CASES.filter((x) => x.clock)) {
    const x = explore(c);
    assert.ok(x.timeouts.size > 0, `${c.id}: no route runs out of time`);          // the slowest routes must not fit
    assert.ok(x.maxTime <= c.clock.budget, `${c.id}: budget not enforced`);
    const tones = [...x.endings].map((e) => c.nodes[e].tone);
    assert.ok(tones.some((t) => t === 'triumphant' || t === 'bittersweet'), `${c.id}: no good ending fits the clock`);
    assert.ok(['timeout', 'n.timeout', 'e.timeout'].some((k) => c.nodes[k]), `${c.id}: no authored timeout node`);
  }
});
test('no two neighbours on a shelf are built the same way', async () => {
  const { shelfOf } = await import('../../src/casefile/library.js');
  const { STRUCTURES } = await import('../../src/data/history/validate.js');
  const shelves = {};
  for (const c of CASES) {
    assert.ok(STRUCTURES.includes(c.structure), `${c.id}: structure ${c.structure}`);
    (shelves[shelfOf(c)] ??= []).push(c);
  }
  for (const [shelf, list] of Object.entries(shelves)) {
    for (let i = 1; i < list.length; i++) {
      assert.notEqual(list[i].structure, list[i - 1].structure, `${shelf}: ${list[i - 1].id} and ${list[i].id} are both ${list[i].structure}`);
    }
    assert.ok(new Set(list.map((c) => c.structure)).size >= Math.min(3, list.length), `${shelf}: too few distinct structures`);
  }
});
test('fact-check list is well formed and points at real cases', async () => {
  const { FACTCHECK, factcheckSummary } = await import('../../src/data/history/factcheck.js');
  const known = new Set([...CASES.map((c) => c.id), ...CAMPS.map((c) => c.id)]);
  assert.ok(FACTCHECK.length >= 60);
  for (const f of FACTCHECK) {
    assert.ok(known.has(f.caseId), `unknown id ${f.caseId}`);
    assert.ok(['verified', 'secondary', 'memory'].includes(f.confidence), `${f.caseId} ${f.confidence}`);
    for (const k of ['field', 'claim']) assert.ok(typeof f[k] === 'string' && f[k].length > 3, `${f.caseId}.${k}`);
    assert.equal(typeof f.note, 'string');
    assert.ok(f.confidence !== 'memory' || f.note.length > 3, `${f.caseId}: a memory entry must say why`);
  }
  const s = factcheckSummary(); assert.equal(s.verified + s.secondary + s.memory, s.total);
  for (const c of CASES.filter((x) => x.kind === 'historical' || x.kind === 'frontline')) {
    assert.ok(FACTCHECK.some((f) => f.caseId === c.id), `${c.id}: no fact-check entry`);
  }
});
test('every beat becomes a valid decision event, with text for every key', async () => {
  const { buildCampaignEvents, unmappedHints } = await import('../../src/data/history/events.js');
  const { HISTORY_TEXT } = await import('../../src/data/history/text.js');
  const { validateEventDef } = await import('../../src/sim/index.js');
  assert.deepEqual(unmappedHints(CAMPS), [], 'advisory hints with no engine mapping');
  const seen = new Set();
  for (const c of CAMPS) {
    const { events, beats, text } = buildCampaignEvents(c);
    assert.ok(events.length >= 6, `${c.id}: ${events.length} decision events`);
    assert.equal(beats.length, events.length);
    for (const e of events) {
      const r = validateEventDef(e); assert.deepEqual(r.errors ?? [], [], `${c.id} ${e.id}`);
      assert.equal(seen.has(e.id), false, `duplicate event id ${e.id}`); seen.add(e.id);
      assert.ok(e.choices.length >= 2 && e.choices.length <= 4, `${c.id} ${e.id}: ${e.choices.length} choices`);
      assert.ok(e.choices.some((ch) => ch.effects.length > 0), `${c.id} ${e.id}: no choice has any effect`);
      for (const k of [e.titleKey, e.bodyKey, ...e.choices.map((ch) => ch.labelKey)]) {
        const t = HISTORY_TEXT[k]; assert.ok(t && t.zh && t.en && t.ja, `missing text for ${k}`);
      }
    }
    for (const b of beats) assert.ok(b.day !== undefined || b.when !== undefined, `${c.id} ${b.id}: no trigger`);
  }
});
test('campaigns carry their decision events into the sim config and declare a status', () => {
  for (const c of CAMPS) {
    assert.ok(['draft', 'playable'].includes(c.status), `${c.id}: status ${c.status}`);
    assert.equal(c.sim.extraEvents.length, c.sim.era.scriptedBeats.length, c.id);
    const ids = new Set(c.sim.extraEvents.map((e) => e.id));
    for (const b of c.sim.era.scriptedBeats) {
      const trig = (b.effects || []).find((e) => e.op === 'trigger');
      assert.ok(trig && ids.has(trig.id), `${c.id} ${b.id}: beat does not fire a known event`);
    }
  }
});
test('a playable campaign reaches its own beats in the engine', async () => {
  const playable = CAMPS.filter((c) => c.status === 'playable');
  assert.ok(playable.length >= 4);
  const c = playable.find((x) => x.sim.home === 'TWN') || playable[0];
  const world = c.sim.home === 'TWN' ? (await taiwanWorld()).world : await bestWorld();
  const st = createGame(world, { seed: 'history', ...c.sim });
  assert.deepEqual(st.xevSkipped ?? [], [], 'events rejected by the engine');
  const fired = new Set();
  const last = Math.max(...c.beats.map((b) => b.trigger.day || 0));
  for (let d = 0; d < last + 30 && !st.ended; d++) {
    for (const p of [...st.pendingDecisions]) {
      fired.add(p.eventId);
      const v = getView(st, world).pendingDecisions.find((x) => x.id === p.id);
      resolveDecision(st, world, p.id, v.choices.find((x) => x.available).id);
    }
    step(st, world);
  }
  assert.ok([...fired].some((id) => c.sim.extraEvents.some((e) => e.id === id)), `${c.id}: no campaign decision fired`);
});
test('the 2026 Andes virus cases: one open door at every gate, and nobody private is identified', async () => {
  const E = await import('../../src/casefile/engine.js');
  const gates = { 'cf.andes-voyage-2026': ['n.gate'], 'cf.tw-andes-traveller-2026': ['n.check', 'n.midnight'] };
  for (const [id, list] of Object.entries(gates)) {
    const c = CASES.find((x) => x.id === id);
    const vars = Object.keys(c.vars); const [a, b] = vars;
    for (const node of list) for (let x = -12; x <= 100; x++) for (let y = -12; y <= 15; y++) {
      const open = E.choicesOf(c, { ...E.createRun(c), node, vars: { [a]: x, [b]: y } });
      assert.equal(open.length, 1, `${id} ${node} ${a}=${x} ${b}=${y}: ${open.length} doors`);
    }
    assert.doesNotMatch(JSON.stringify(c), /Hondius|洪迪亞斯|宏迪斯|ホンディウス|Oceanwide|紐西蘭|New Zealand|ニュージーランド/i, `${id} names the ship, the company or the traveller's country`);
  }
});
test('the 2011 sprout case: one open door at the gate, and no business is named', async () => {
  const E = await import('../../src/casefile/engine.js');
  const c = CASES.find((x) => x.id === 'cf.sprouts-germany-2011');
  for (let proof = -3; proof <= 14; proof++) for (let voice = -14; voice <= 14; voice++) {
    assert.equal(E.choicesOf(c, { ...E.createRun(c), node: 'n.gate', vars: { proof, voice } }).length, 1, `proof=${proof} voice=${voice}`);
  }
  assert.doesNotMatch(JSON.stringify(c), /Bienenb|Gärtnerhof|AGA SAAT|Thompson|Kartoffelkeller/i);
});
test('the 1996 raspberry case: three leads of four, one open door at the gate, and no business is named', async () => {
  const E = await import('../../src/casefile/engine.js');
  const c = CASES.find((x) => x.id === 'cf.raspberries-northamerica-1996');
  for (let proof = -6; proof <= 16; proof++) for (let voice = -12; voice <= 14; voice++) for (const cake of [0, 1]) {
    assert.equal(E.choicesOf(c, { ...E.createRun(c), node: 'n.gate', vars: { proof, voice, cake } }).length, 1, `proof=${proof} voice=${voice} cake=${cake}`);
  }
  // the board: each lead once, and the way out only when the time is spent
  for (const skip of ['doors', 'menus', 'curve', 'paper']) {
    let s = { ...E.createRun(c), node: 'n.board', phase: 'scene' };
    const leads = ['doors', 'menus', 'curve', 'paper'].filter((x) => x !== skip);
    leads.forEach((lead, i) => {
      assert.deepEqual(E.choicesOf(c, s).map((x) => x.choice.id).sort(), [...leads.slice(i), skip].sort());
      s = { ...E.choose(c, s, lead), node: 'n.board', phase: 'scene' };
    });
    assert.deepEqual(E.choicesOf(c, s).map((x) => x.choice.id), ['pack']);
  }
  assert.doesNotMatch(JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } }), /Taco|Taylor|Sysco|Randalls|H-?E-?B\b|Hendricks|Thorne|塔可|泰勒/i);
});
test('the 2008 peanut case: one open door at the gate, the historical pace beats the clock, and no business is named', async () => {
  const E = await import('../../src/casefile/engine.js');
  const c = CASES.find((x) => x.id === 'cf.peanut-usa-2008');
  for (let proof = -4; proof <= 14; proof++) for (let voice = -7; voice <= 9; voice++) for (const cook of [0, 1, 2]) {
    assert.equal(E.choicesOf(c, { ...E.createRun(c), node: 'n.gate', vars: { proof, voice, cook } }).length, 1, `proof=${proof} voice=${voice} cook=${cook}`);
  }
  const days = (node, id) => c.nodes[node].choices.find((x) => x.id === id).cost.time;
  const real = days('n.home', 'menus') + days('n.study', 'both') + days('n.plate', 'bottom') + days('n.warn', 'now');
  assert.equal(real, 18);   // 22 December 2008 to 9 January 2009
  assert.ok(real < c.clock.budget);
  for (const x of CASES) if (x.clock?.done) assert.ok(x.nodes[x.clock.done], `${x.id}: clock.done`);
  assert.doesNotMatch(JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } }), /King Nut|Parnell|Peanut Corp|\bPCA\b|Blakely|Austin|Keebler|Kellogg|Sysco|Skippy|Peter Pan|Costco|好市多|乖乖/i);
});
test('the 1989 tryptophan case: one open door at the gate, five chances to ask, and no business is named', async () => {
  const E = await import('../../src/casefile/engine.js');
  const c = CASES.find((x) => x.id === 'cf.tryptophan-usa-1989');
  for (let proof = -9; proof <= 17; proof++) for (let voice = -9; voice <= 13; voice++) for (let ask = 0; ask <= 5; ask++) {
    assert.equal(E.choicesOf(c, { ...E.createRun(c), node: 'n.gate', vars: { proof, voice, ask } }).length, 1, `proof=${proof} voice=${voice} ask=${ask}`);
  }
  const asks = Object.values(c.nodes).flatMap((n) => n.choices ?? []).filter((x) => x.add?.ask);
  assert.equal(asks.length, 5); for (const x of asks) for (const [l, re] of [['zh', /還有別的嗎/], ['en', /anything else/i], ['ja', /ほかには？/]]) assert.match(x.label[l], re);
  assert.doesNotMatch(JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } }), /Showa|昭和|Denko|電工|Kobayashi|小林|Blevins|Hertzman|Gleich|Stieber/i);
});
test('the 2004 Nipah case: trust opens one door at a time, the record adds up, and nobody is named', async () => {
  const E = await import('../../src/casefile/engine.js'); const c = CASES.find((x) => x.id === 'cf.nipah-bangladesh-2004');
  const open = (node, vars) => E.choicesOf(c, { ...E.createRun(c), node, vars: { ...c.vars, ...vars } }).map(({ choice }) => choice.to);
  for (let trust = -60; trust <= 170; trust += 5) {
    assert.deepEqual(open('n.yard', { trust }), [trust >= 70 ? 'n.gift' : 'n.shut']); assert.equal(open('n.gachhi', { trust }).includes('n.bana'), trust >= 70);
    for (let proof = -9; proof <= 16; proof++) for (let keep = 0; keep <= 6; keep++) assert.equal(open('n.gate', { trust, proof, keep }).length, 1, `${trust} ${proof} ${keep}`);
  }
  for (const cup of [0, 1]) assert.equal(open('n.table', { cup }).length, 1);
  const sum = (a) => a.reduce((x, y) => x + y, 0); assert.equal(sum(c.exhibits['x.curveF'].counts), 36); assert.equal(sum(c.exhibits['x.curveT'].counts), 12);
  assert.doesNotMatch(JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } }), /Luby|Gurley|Nahar|icddr|Muslim|Hindu|Islam|穆斯林|印度教|伊斯蘭|イスラム|ヒンド/i);
});
test('the 1993 Milwaukee case: one open door at the gate, the historical pace beats the clock, and nobody is named', async () => {
  const E = await import('../../src/casefile/engine.js'); const c = CASES.find((x) => x.id === 'cf.milwaukee-water-1993');
  for (let proof = -9; proof <= 20; proof++) for (let trust = -60; trust <= 170; trust += 5) for (let care = 0; care <= 8; care++) for (const cow of [0, 1]) {
    assert.equal(E.choicesOf(c, { ...E.createRun(c), node: 'n.gate', vars: { proof, trust, care, cow } }).length, 1, `${proof} ${trust} ${care} ${cow}`);
  }
  const hours = (node, id) => c.nodes[node].choices.find((x) => x.id === id).cost?.time ?? 0;
  const real = hours('n.monday', 'ring') + hours('n.lab', 'stain') + hours('n.plant', 'ten') + hours('n.seven', 'both') + hours('n.mayor', 'now');
  assert.equal(real, 60); assert.ok(real < c.clock.budget);
  assert.doesNotMatch(JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } }), /Norquist|Nannis|Mac ?Kenzie|\bDavis\b|\bMiller\b|Jell-?O|Imodium|Pick 'n/i);
});
test('a trend is judged by the ruler, and a telephone survey settles on the published estimate', async () => {
  const { daysOver } = await import('../../src/ui/casefile/exhibits/trend.js'); const { homesOf, estimate } = await import('../../src/ui/casefile/exhibits/survey.js');
  const c = CASES.find((x) => x.id === 'cf.milwaukee-water-1993'); const t = c.exhibits['x.turb']; const s = c.exhibits['x.phone'];
  assert.deepEqual(daysOver(t, t.rulers[0]), []); assert.ok(daysOver(t, t.rulers[1]).includes(14)); assert.ok(!daysOver(t, t.rulers[1]).includes(4));
  const homes = homesOf(s); assert.equal(homes.length, 613); assert.equal(homes.flat().length, 1663); assert.equal(homes.flat().reduce((a, b) => a + b, 0), 436); assert.ok(homes.every((h) => h.length >= 1));
  assert.equal(estimate(s, 0, 0), null); const e = estimate(s, 1663, 436); assert.deepEqual([e.pct, e.total, e.net], [26, 419000, 403000]); assert.ok(e.lo < e.total && e.total < e.hi);
  const few = estimate(s, 27, 7); assert.ok(few.hi - few.lo > 3 * (e.hi - e.lo));
  for (const spoil of [(x) => { x['x.turb'].points[3].value = 9; }, (x) => { x['x.turb'].rulers = []; }, (x) => { delete x['x.turb'].rulers[1].line; }, (x) => { x['x.phone'].ill = 2000; }, (x) => { x['x.phone'].homes = 0; }]) {
    const broken = structuredClone(c); spoil(broken.exhibits); assert.notDeepEqual(validateCaseFile(broken), []);
  }
});
test('New York 1999: one door is open at the last report, the name can fall before the flip, and nobody real is named', async () => {
  const E = await import('../../src/casefile/engine.js'); const c = CASES.find((x) => x.id === 'cf.west-nile-newyork-1999'); const open = (node, vars) => E.choicesOf(c, { ...E.createRun(c), node, vars }).length;
  for (let trust = -80; trust <= 160; trust += 5) for (let link = -2; link <= 16; link++) for (const cry of [0, 1]) assert.equal(open('n.glass', { trust, link, cry, sle: 0 }), 1, `${trust} ${link} ${cry}`);
  for (let sle = 0; sle <= 95; sle += 5) assert.equal(open('n.flip', { trust: 50, link: 0, cry: 0, sle }), 1, `${sle}`);
  const falls = Object.values(c.nodes).flatMap((n) => (n.choices ? [Math.min(0, ...n.choices.map((x) => x.add?.sle ?? 0))] : [])).reduce((a, b) => a + b, c.vars.sle);
  assert.ok(falls > 0 && falls < 51, `${falls}`);   // suspicion, never certainty, until the sequences arrive
  assert.doesNotMatch(JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } }), /Asnis|McNamara|Giuliani|Layton|Lipkin|Annapurna|Mostashari/i);
});
test('a panel names only what is on its list, and sheets meet only where every one has a dot', async () => {
  const { namedBy } = await import('../../src/ui/casefile/exhibits/panel.js'); const { shared } = await import('../../src/ui/casefile/exhibits/lightbox.js');
  const c = CASES.find((x) => x.id === 'cf.west-nile-newyork-1999'); const p = c.exhibits['x.panel']; const s = c.exhibits['x.light']; const off = p.wells.findIndex((w) => !w.listed); const names = (...on) => shared(s, new Set(on)).map((q) => q.label.en);
  assert.deepEqual([0, 1, 2].map((r) => namedBy(p, r, new Set())), [0, -1, -1]); assert.deepEqual([0, 1, 2].map((r) => namedBy(p, r, new Set([off]))), [off, off, off]);
  assert.deepEqual(names(0), []); assert.deepEqual(names(0, 1, 2), ['Queens', 'The Bronx', 'Nassau']); assert.ok(names(0, 1).includes('Westchester')); assert.equal(s.sheets[0].points.reduce((a, q) => a + q.n, 0), 50);
  for (const spoil of [(x) => { x.exhibits['x.panel'].wells.forEach((w) => { w.listed = true; }); }, (x) => { x.exhibits['x.panel'].runs[0].signal.pop(); }, (x) => { x.exhibits['x.light'].sheets[0].kind = 'cat'; }, (x) => { x.exhibits['x.light'].sheets.length = 1; }, (x) => { x.gauge.var = 'nope'; }, (x) => { x.gauge.done = 'n.nope'; }]) {
    const broken = structuredClone(c); spoil(broken); assert.notDeepEqual(validateCaseFile(broken), []);
  }
});
test('Kuru: one door is open at the fire and at the last page, the custom is never sensational, and nobody real is named', async () => {
  const E = await import('../../src/casefile/engine.js'); const c = CASES.find((x) => x.id === 'cf.kuru-fore-1957'); const open = (node, vars) => E.choicesOf(c, { ...E.createRun(c), node, vars }).length;
  for (let trust = -120; trust <= 220; trust += 5) for (let ask = 0; ask <= 7; ask++) for (let wait = 0; wait <= 5; wait++) for (const press of [0, 1]) for (const n of ['n.fire', 'n.back']) assert.equal(open(n, { trust, ask, wait, press }), 1, `${n} ${trust} ${ask} ${wait} ${press}`);
  const text = JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } });
  assert.doesNotMatch(text, /Gajdusek|Zigas|Glasse|Lindenbaum|Alpers|Mathews|Hadlow|Collinge|Prusiner|Klitzman|Whitfield|Arens/i);
  assert.doesNotMatch(text, /cannibal|人喰い|食人族|laughing death|笑死病|笑い病/i);
});
test('Minamata: one door is open in the kitchen and at the handover, the good endings need an early word, and nobody real is named', async () => {
  const E = await import('../../src/casefile/engine.js'); const c = CASES.find((x) => x.id === 'cf.minamata-japan-1956'); const open = (node, vars) => E.choicesOf(c, { ...E.createRun(c), node, vars }).map(({ choice }) => choice.to);
  for (let trust = -100; trust <= 180; trust += 5) for (let word = 0; word <= 9; word++) for (let fish = -20; fish <= 90; fish += 10) {
    assert.equal(open('n.kitchen', { trust, word, fish }).length, 1); const last = open('n.hand', { trust, word, fish }); assert.equal(last.length, 1, `${trust} ${word} ${fish}`);
    if (['e.first', 'e.late'].includes(last[0])) assert.ok(fish <= 50);
  }
  const tell = c.nodes['n.tell'].choices; assert.deepEqual(tell.filter((x) => 90 + (x.add.fish ?? 0) <= 50).map((x) => x.id), ['now']);   // only telling the river mouth at once is early enough
  assert.doesNotMatch(JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } }), /Chisso|窒素|チッソ|Hosokawa|細川|Showa|昭和電工|Kitamura|Takeuchi|Irukayama|Harada|原田|Kurland|McAlpine/i);
});
test('patients follow the drain, and a lock of hair remembers what the root has forgotten', async () => {
  const { patientsOf, besideAt, openAt } = await import('../../src/ui/casefile/exhibits/outfall.js'); const { mercuryAt } = await import('../../src/ui/casefile/exhibits/hair.js');
  const c = CASES.find((x) => x.id === 'cf.minamata-japan-1956'); const p = c.exhibits['x.pipe']; const k = c.exhibits['x.hair']; const all = patientsOf(p);
  assert.deepEqual([1953, 1954, 1955, 1956, 1957, 1958, 1959].map((y) => all.filter((q) => p.from + Math.floor(q.month / 12) === y).length), [1, 13, 8, 30, 0, 0, 10]);
  assert.deepEqual(besideAt(p, 67), [52, 0]); assert.deepEqual(besideAt(p, 81), [53, 9]); assert.deepEqual([0, 67, 68, 81].map((m) => openAt(p, m)), [0, 0, 1, 1]);
  p.places.forEach((_, i) => assert.equal(all.filter((q) => q.place === i).length, p.waves.flatMap((w) => w.at).filter(([q]) => q === i).reduce((a, [, n]) => a + n, 0)));
  const [stopped, still] = k.strands; assert.equal(Math.round(mercuryAt(k, stopped, 0)), 16); assert.equal(mercuryAt(k, stopped, 6), 96); assert.equal(mercuryAt(k, stopped, 12), 96); assert.equal(mercuryAt(k, still, 0), mercuryAt(k, still, 12));
  for (const spoil of [(x) => { x['x.pipe'].waves[0].at[0][1] = 3; }, (x) => { x['x.pipe'].outlets[1].on = 70; }, (x) => { delete x['x.pipe'].note; }, (x) => { x['x.hair'].strands[0].stopped = 40; }, (x) => { delete x['x.hair'].note; }]) {
    const broken = structuredClone(c); spoil(broken.exhibits); assert.notDeepEqual(validateCaseFile(broken), []);
  }
});
test('the 2019 EVALI case: one open door at the gate, the last boy tells only when he is alone, and no brand is named', async () => {
  const E = await import('../../src/casefile/engine.js'); const c = CASES.find((x) => x.id === 'cf.evali-usa-2019');
  const open = (node, vars) => E.choicesOf(c, { ...E.createRun(c), node, vars: { ...c.vars, ...vars } }).map(({ choice }) => choice.to);
  for (let trust = -120; trust <= 160; trust += 5) {
    assert.deepEqual(open('n.coffee', { trust }), [trust >= 65 ? 'n.sock' : 'n.shrug']);
    for (let keep = 0; keep <= 4; keep++) for (let say = -6; say <= 7; say++) for (const alone of [0, 1]) {
      const to = open('n.gate', { trust, keep, say, alone }); assert.equal(to.length, 1, `${trust} ${keep} ${say} ${alone}`); if (!alone) assert.notEqual(to[0], 'e.lungs');
    }
  }
  assert.doesNotMatch(JSON.stringify({ ...c, debrief: { ...c.debrief, sources: [] } }), /Dank|Juul|Chronic Cart|Flavors|Honey ?Cut|Cuomo|Andrea|Haupt|Meiman|Layden|Blount/i);
});
test('dots keep the published totals, whichever question or test is chosen', async () => {
  const { sortOf, totalOf } = await import('../../src/ui/casefile/exhibits/piles.js'); const { dotsIn } = await import('../../src/ui/casefile/exhibits/assay.js');
  const c = CASES.find((x) => x.id === 'cf.evali-usa-2019'); const p = c.exhibits['x.piles']; const a = c.exhibits['x.assay'];
  assert.deepEqual(p.views.map(totalOf), [86, 86, 112, 81]); assert.deepEqual(sortOf(p.views[1]).reduce((n, i) => { n[i] += 1; return n; }, [0, 0, 0]), [25, 50, 11]);
  for (const t of a.tests) a.groups.forEach((g, i) => { const d = dotsIn(g.n, t.found[i]); const n = (k) => d.filter((x) => x === k).length; assert.equal(d.length, g.n); assert.deepEqual([n('hit'), n('hit') + n('clear'), n('none')], [...t.found[i], g.n - t.found[i][1]]); });
  for (const spoil of [(x) => { x['x.piles'].views[1].piles[0].n = 26; }, (x) => { x['x.piles'].views.length = 1; }, (x) => { x['x.assay'].tests[0].found[0] = [52, 51]; }, (x) => { x['x.assay'].tests[1].found[0][1] = 60; }, (x) => { delete x['x.assay'].note; }]) {
    const broken = structuredClone(c); spoil(broken.exhibits); assert.notDeepEqual(validateCaseFile(broken), []);
  }
});
test('a family tree counts its own people, and nobody stands below the line of an age chart', async () => {
  const { kinCounts } = await import('../../src/ui/casefile/exhibits/kin.js'); const { dotsOf, floorAt } = await import('../../src/ui/casefile/exhibits/lexis.js');
  const c = CASES.find((x) => x.id === 'cf.kuru-fore-1957'); const k = c.exhibits['x.kin']; const l = c.exhibits['x.lexis'];
  assert.deepEqual(kinCounts(k), { ill: 6, unrelated: 3, came: 7, cameIll: 6, away: 4, awayIll: 0 });
  const dots = dotsOf(l); assert.equal(dots.length, l.dots); assert.deepEqual([1957, 1958, 1974, 1999, 2009].map((y) => floorAt(l, y)), [4, 4, 20, 50, 50]);
  for (const d of dots) { assert.ok(d.year - d.age < l.stop, `${d.year} ${d.age}`); assert.ok(d.age >= floorAt(l, d.year) && d.age < l.maxAge); assert.ok(d.year >= l.from && d.year <= l.to); }
  const early = dots.filter((d) => d.year < 1977).length / dots.length; assert.ok(early > 0.85 && early < 0.98, `${early}`);
  for (const spoil of [(x) => { x['x.kin'].people[0].source = false; }, (x) => { x['x.kin'].children.push(['gran', 'nope']); }, (x) => { x['x.kin'].people[1].kin = 'cousin'; }, (x) => { x['x.lexis'].known[2].age = 30; }, (x) => { delete x['x.lexis'].note; }, (x) => { x['x.lexis'].stop = 1950; }]) {
    const broken = structuredClone(c); spoil(broken.exhibits); assert.notDeepEqual(validateCaseFile(broken), []);
  }
});
test('the night camera starts empty and ends on the published totals', async () => {
  const { visitsOf, tallyAt } = await import('../../src/ui/casefile/exhibits/nightcam.js'); const c = CASES.find((x) => x.id === 'cf.nipah-bangladesh-2004'); const x = c.exhibits['x.night'];
  const [bare, skirt] = x.runs.map((r) => visitsOf(r, x.hours));
  assert.deepEqual(tallyAt(bare, x.hours[0]), { cut: 0, stream: 0, pot: 0, near: 0 }); assert.deepEqual(tallyAt(bare, x.hours[1]), { cut: 91, stream: 4, pot: 0, near: 37 }); assert.equal(bare.length, 132); assert.equal(skirt.length, 0);
  const broken = structuredClone(c); broken.nodes['d.lick'].show = ['x.nope']; assert.match(validateCaseFile(broken).join(), /x\.nope/);
});
test('a chromatogram hides its traces at true scale and shows the suspect once magnified', async () => {
  const { signalAt } = await import('../../src/ui/casefile/exhibits/trace.js');
  const x = CASES.find((c) => c.id === 'cf.tryptophan-usa-1989').exhibits['x.trace']; const [old, bad] = x.runs; const p = x.peaks.find((q) => q.id === 'p4');
  const s = (run) => signalAt(run, x.peaks, x.main, p.at);
  assert.ok(Math.abs(s(bad) - 0.01) < 1e-4); assert.ok(s(bad) > 10 * s(old)); assert.ok((s(bad) / 100) < 0.002); assert.ok((s(bad) / 100) * x.zoom > 0.1);
  for (const q of x.peaks) if (q.id !== 'p4') assert.ok(bad.pct[q.id] / old.pct[q.id] < 2, q.id);   // the newcomer is the only one
  const broken = structuredClone(CASES.find((c) => c.id === 'cf.tryptophan-usa-1989')); broken.exhibits['x.trace'].runs[0].pct.nope = 1; assert.notDeepEqual(validateCaseFile(broken), []);
});
