// Structural validation of the 「未明」 Case File chapters. Chapters with truth-package variants are validated once
// per package (exactly one pkg.* variable set), because a variant node is by design unreachable in the other worlds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCaseFile, explore } from '../../src/data/history/validate.js';
import { CHAPTERS, VARIANT_CHAPTER_IDS, PKG_IDS, METERS, DECISIVE, logic } from '../../src/data/mystery/index.js';

const SOFT = /unreachable in play|can never be available/;
const isVariant = (cf) => VARIANT_CHAPTER_IDS.includes(cf.id);
const forPkg = (cf, p) => { const c = structuredClone(cf); Object.assign(c.vars, logic.packageVars(p)); return c; };
const runsOf = (cf) => (isVariant(cf) ? PKG_IDS.map((p) => [p, forPkg(cf, p)]) : [['-', cf]]);

test('there are at least eight chapters, with unique ids, all of kind "mystery"', () => {
  assert.ok(CHAPTERS.length >= 8);
  assert.equal(new Set(CHAPTERS.map((c) => c.id)).size, CHAPTERS.length);
  for (const c of CHAPTERS) { assert.equal(c.kind, 'mystery', c.id); assert.match(c.id, /^cf\.wm-0\d-[a-z-]+$/); assert.equal(c.era.year, 2031); }
});

test('at least three chapters vary with the hidden truth, and declare every pkg.* variable as a number', () => {
  assert.ok(VARIANT_CHAPTER_IDS.length >= 3, `variant chapters: ${VARIANT_CHAPTER_IDS.length}`);
  for (const c of CHAPTERS.filter(isVariant)) for (const p of PKG_IDS) assert.equal(typeof c.vars[`pkg.${p}`], 'number', `${c.id} pkg.${p}`);
});

for (const cf of CHAPTERS) {
  test(`${cf.id}: binding schema, 15-40 nodes, trilingual text, references, reachability (per package)`, () => {
    const hard = new Set(); const soft = new Map(); const runs = runsOf(cf);
    for (const [p, c] of runs) {
      for (const e of validateCaseFile(c, { minNodes: 15, maxNodes: 40 })) {
        if (SOFT.test(e)) soft.set(e, (soft.get(e) ?? 0) + 1); else hard.add(`[${p}] ${e}`);
      }
    }
    for (const [e, n] of soft) if (n === runs.length) hard.add(`[every package] ${e}`);
    assert.deepEqual([...hard], []);
  });

  test(`${cf.id}: every package can finish, with at least two endings and no dead end; every ending is reachable`, () => {
    const reached = new Set();
    for (const [p, c] of runsOf(cf)) {
      const x = explore(c);
      assert.equal(x.truncated, false, `${cf.id}[${p}] exploration truncated`);
      assert.deepEqual([...x.softlocks], [], `${cf.id}[${p}] dead ends`);
      assert.ok(x.endings.size >= 2, `${cf.id}[${p}] reaches ${x.endings.size} ending(s)`);
      for (const e of x.endings) reached.add(e);
    }
    const all = Object.entries(cf.nodes).filter(([, n]) => n.type === 'ending').map(([id]) => id);
    assert.deepEqual(all.filter((id) => !reached.has(id)), []);
  });

  test(`${cf.id}: ending effects use keys the campaign understands`, () => {
    for (const [id, n] of Object.entries(cf.nodes)) {
      if (n.type !== 'ending') continue;
      for (const { key, value } of n.effects ?? []) {
        assert.equal(typeof value, 'number', `${id} ${key}`);
        if (key === 'mandate') continue;
        const m = /^(mys|flag|sim)\.([a-z0-9_]+)$/.exec(key);
        assert.ok(m, `${cf.id} ${id}: bad effect key ${key}`);
        if (m[1] === 'mys') assert.ok(METERS.includes(m[2]), `${id}: unknown meter ${m[2]}`);
        if (m[1] === 'sim') assert.ok(logic.SIM_HOOKS[m[2]], `${id}: unknown sim hook ${m[2]}`);
      }
    }
  });
}

test('variant chapters really differ: each shows different nodes to different packages', () => {
  for (const cf of CHAPTERS.filter(isVariant)) {
    const sets = PKG_IDS.map((p) => [...explore(forPkg(cf, p)).nodes].sort().join('|'));
    assert.ok(new Set(sets).size >= 2, `${cf.id} is identical in every package`);
  }
});

test('chapter 7: in each truth exactly one study design is decisive, and it is the declared one', () => {
  const cf = CHAPTERS.find((c) => c.id === 'cf.wm-07-one-shot');
  const studies = new Set(Object.values(DECISIVE));
  for (const p of PKG_IDS) {
    const x = explore(forPkg(cf, p));
    const hits = [...x.nodes].filter((n) => n.startsWith('n.hit-'));
    assert.deepEqual(hits, [`n.hit-${p}`], `package ${p}`);
    const nulls = [...x.nodes].filter((n) => n.startsWith('n.null-')).map((n) => n.slice(7));
    assert.ok(!nulls.includes(DECISIVE[p]), `package ${p}: the decisive design also returns a null`);
    assert.equal(nulls.length, 5, `package ${p}: five designs should be uninformative`);
    for (const e of ['n.end-proof', 'n.end-replicate', 'n.end-miss', 'n.end-bluff']) assert.ok(x.endings.has(e), `package ${p} cannot reach ${e}`);
  }
  assert.ok(studies.size >= 5, 'the decisive designs should be spread across the packages');
});

test('chapters 2, 3, 5 and 6: the judgment that is right depends on the package', () => {
  const right = { 'cf.wm-02-seven-histories': 'n.end-true', 'cf.wm-03-second-point': 'n.end-true', 'cf.wm-05-notebook': 'n.end-heard', 'cf.wm-06-quiet-protocol': 'n.end-true-safe' };
  for (const [id, good] of Object.entries(right)) {
    const cf = CHAPTERS.find((c) => c.id === id);
    for (const p of PKG_IDS) assert.ok(explore(forPkg(cf, p)).endings.has(good), `${id}[${p}] cannot reach its correct ending`);
  }
});

test('the Case File player accepts every chapter (when the player module is present)', async () => {
  let engine; try { engine = await import('../../src/casefile/engine.js'); } catch { return; }
  if (typeof engine.validateBasics !== 'function') return;
  for (const cf of CHAPTERS) assert.deepEqual(engine.validateBasics(cf), [], cf.id);
});
