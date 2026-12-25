// Structural validation of the 「幽靈疫情」 Case File chapters. Chapters that depend on the hidden truth are validated
// once per truth variant (tv.* / tg.* set by logic.variantVars), because a variant node is by design unreachable in
// the other worlds: "unreachable / never available" is an error only when it holds in EVERY variant.
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCaseFile, explore, STRUCTURES } from '../../src/data/history/validate.js';
import { CHAPTERS, VARIANT_CHAPTER_IDS, VARIANT_IDS, METERS, SYSTEM_IDS, EVIDENCE_BY_ID, chapterFor, logic } from '../../src/data/cyber/index.js';
import { INTEGRITY_EVENTS, STANCES } from '../../src/data/cyber/helpers.js';

const SOFT = /unreachable in play|can never be available/;
const isVariant = (cf) => VARIANT_CHAPTER_IDS.includes(cf.id);
const runsOf = (cf) => (isVariant(cf) ? VARIANT_IDS.map((v) => [v, structuredClone(chapterFor(cf.id, v))]) : [['-', cf]]);
const endingsOf = (cf) => Object.values(cf.nodes).filter((n) => n.type === 'ending');

test('there are at least seven chapters with unique ids, set in the fictional exercise year', () => {
  assert.ok(CHAPTERS.length >= 7);
  assert.equal(new Set(CHAPTERS.map((c) => c.id)).size, CHAPTERS.length);
  for (const c of CHAPTERS) { assert.match(c.id, /^cf\.ph-0\d-[a-z-]+$/); assert.equal(c.era.year, 2033); assert.ok(STRUCTURES.includes(c.structure), c.id); }
  assert.ok(new Set(CHAPTERS.map((c) => c.structure)).size >= 5, 'chapters should not all decide their endings the same way');
});

test('at least three chapters vary with the hidden truth and declare every tv.* and tg.* variable as a number', () => {
  assert.ok(VARIANT_CHAPTER_IDS.length >= 3, `variant chapters: ${VARIANT_CHAPTER_IDS.length}`);
  for (const c of CHAPTERS.filter(isVariant)) for (const k of Object.keys(logic.variantVars('a'))) assert.equal(typeof c.vars[k], 'number', `${c.id} ${k}`);
});

test('one chapter is a frontline regional-centre investigator verifying cases on foot', () => {
  const f = CHAPTERS.filter((c) => c.kind === 'frontline');
  assert.equal(f.length, 1);
  assert.match(f[0].pov.zh, /區管制中心/);
  assert.ok(f[0].clock, 'the field day is time-boxed');
});

test('chapters use real analytic exhibits: line lists, curves, link charts, documents, timelines, a map', () => {
  const types = new Set(CHAPTERS.flatMap((c) => Object.values(c.exhibits).map((x) => x.type)));
  for (const t of ['table', 'epicurve', 'links', 'document', 'timeline', 'map']) assert.ok(types.has(t), `no exhibit of type ${t}`);
  for (const c of CHAPTERS) assert.ok(Object.keys(c.exhibits).length >= 5, `${c.id}: ${Object.keys(c.exhibits).length} exhibits`);
});

for (const cf of CHAPTERS) {
  test(`${cf.id}: binding schema, 15-35 nodes, trilingual text, references, reachability (per variant)`, () => {
    const hard = new Set(); const soft = new Map(); const runs = runsOf(cf);
    for (const [v, c] of runs) {
      for (const e of validateCaseFile(c, { minNodes: 15, maxNodes: 35 })) {
        if (SOFT.test(e)) soft.set(e, (soft.get(e) ?? 0) + 1); else hard.add(`[${v}] ${e}`);
      }
    }
    for (const [e, n] of soft) if (n === runs.length) hard.add(`[every variant] ${e}`);
    assert.deepEqual([...hard], []);
  });

  test(`${cf.id}: every variant can finish with at least three endings and no dead end; every ending is reachable somewhere`, () => {
    const reached = new Set();
    for (const [v, c] of runsOf(cf)) {
      const x = explore(c);
      assert.equal(x.truncated, false, `${cf.id}[${v}] exploration truncated`);
      assert.deepEqual([...x.softlocks], [], `${cf.id}[${v}] softlock`);
      assert.ok(x.endings.size >= 3, `${cf.id}[${v}] reaches ${x.endings.size} endings`);
      for (const e of x.endings) reached.add(e);
    }
    for (const n of endingsOf(cf)) assert.ok(reached.has(n.id) || reached.has(Object.entries(cf.nodes).find(([, m]) => m === n)[0]), `${cf.id}: ending ${n.id} unreachable in every variant`);
  });

  test(`${cf.id}: at least two deductions, a debrief with sources, and ending effects the campaign understands`, () => {
    assert.ok(Object.values(cf.nodes).filter((n) => n.type === 'deduce').length >= 2);
    assert.ok(cf.debrief.sources.length >= 3 && cf.debrief.dramatized, 'fiction must say what is invented');
    for (const n of endingsOf(cf)) {
      assert.ok(n.effects.length >= 2, `${n.id}: an ending must change something`);
      for (const { key, value } of n.effects) {
        const [head, a, b] = key.split('.');
        if (head === 'cyb') assert.ok(METERS.includes(a), `${n.id}: meter ${key}`);
        else if (head === 'ev') assert.ok(EVIDENCE_BY_ID[key], `${n.id}: unknown evidence ${key}`);
        else if (head === 'say') { assert.ok(STANCES.includes(a), `${n.id}: stance ${key}`); assert.ok(value >= 0.5 && value <= 1, `${n.id}: confidence ${value}`); }
        else if (head === 'sys') { assert.ok(SYSTEM_IDS.includes(a), `${n.id}: ${key}`); assert.ok(INTEGRITY_EVENTS.includes(b), `${n.id}: ${key}`); }
        else if (head === 'nar') assert.ok(['counter', 'takedown', 'prebunk', 'protect', 'poison', 'lag', 'site', 'deepfake', 'spoof'].includes(a), `${n.id}: ${key}`);
        else assert.ok(['flag', 'sim', 'stmt', 'mandate'].includes(head), `${n.id}: unknown effect key ${key}`);
      }
    }
  });
}

test('variant chapters really differ: each plays at least two ways, and at least three of them play three or more ways', () => {
  let rich = 0;
  for (const cf of CHAPTERS.filter(isVariant)) {
    const sigs = new Set(runsOf(cf).map(([, c]) => [...explore(c).nodes].sort().join(',')));
    assert.ok(sigs.size >= 2, `${cf.id}: only ${sigs.size} distinct plays`);
    if (sigs.size >= 3) rich += 1;
  }
  assert.ok(rich >= 3, `only ${rich} chapters have three or more distinct plays`);
});

test('a chapter result applies cleanly to the campaign state in every variant', () => {
  for (const v of VARIANT_IDS) {
    let s = logic.createCampaignState('chapters', { variant: v });
    for (const cf of CHAPTERS) for (const n of endingsOf(cf)) {
      const t = logic.applyChapterResult(s, cf.id, n.id, n.effects);
      assert.equal(t.chapters[cf.id], n.id);
      for (const id of t.evidence) assert.ok(EVIDENCE_BY_ID[id].roles[v], `${id} granted in ${v} where it does not exist`);
      for (const m of METERS) assert.ok(Number.isFinite(t.meters[m]), `${cf.id}/${n.id}: meter ${m}`);
    }
    s = logic.applyChapterResult(s, CHAPTERS[0].id, endingsOf(CHAPTERS[0])[0].id, endingsOf(CHAPTERS[0])[0].effects);
    assert.ok(s.statements.length >= 1, 'chapter 1 records the first public statement');
  }
});
