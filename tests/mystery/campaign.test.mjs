// Structural validation of the 「未明」 campaign data: ids, references, trilingual completeness, the fairness
// quotas of the hidden-truth design (clues, red herrings, endings per package).
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkText } from '../../src/data/history/validate.js';
import {
  MYSTERY_CAMPAIGN as C, CHAPTERS, CHAPTER_BY_ID, EVENTS, EVENT_BY_ID, PKG_IDS, METERS, TRUTH_PACKAGES, TOOL_CLASSES, CAST, CAST_BY_ID,
  MINOR_NPCS, HYPOTHESIS_AXES, BOARD_RULES, TARGETED_ACTIONS, EVIDENCE, EVIDENCE_BY_ID, ENDINGS, ENDING_BY_ID, STINGS, ACTS, BEATS,
  REVERSALS, DECISIVE, logic,
} from '../../src/data/mystery/index.js';

const isT = (v) => v && typeof v === 'object' && !Array.isArray(v) && 'zh' in v && 'en' in v && 'ja' in v;
const unique = (list, what) => assert.equal(new Set(list).size, list.length, `duplicate ${what}: ${list.filter((x, i) => list.indexOf(x) !== i)}`);
const AXES = Object.fromEntries(HYPOTHESIS_AXES.map((a) => [a.id, new Set(a.options.map((o) => o.id))]));
const TONES = ['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'];
const ACT_IDS = ACTS.map((a) => a.id);

test('the campaign exports its parts', () => {
  assert.equal(C.id, 'mystery.weiming');
  for (const k of ['title', 'subtitle', 'logline']) assert.ok(isT(C[k]), k);
  assert.match(C.startISO, /^\d{4}-\d{2}-\d{2}$/);
  for (const k of ['acts', 'beats', 'reversals', 'cast', 'packages', 'hypotheses', 'targetedActions', 'evidence', 'events', 'chapters', 'endings']) assert.ok(Array.isArray(C[k]) && C[k].length, k);
});

test('every piece of text is trilingual, native-script and free of placeholders', () => {
  const errors = []; let n = 0;
  const walk = (v, where, depth = 0) => {
    if (!v || typeof v !== 'object' || depth > 12) return;
    if (isT(v)) { n++; checkText(v, where, errors, { maxLen: 4000 }); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${where}[${x?.id ?? i}]`, depth + 1)); return; }
    for (const [k, x] of Object.entries(v)) walk(x, `${where}.${k}`, depth + 1);
  };
  walk({ ...C, chapters: [] }, 'campaign');          // chapters are checked by chapters.test.mjs
  assert.deepEqual(errors, []);
  assert.ok(n > 900, `only ${n} text objects found`);
});

test('ids are unique within and across collections', () => {
  unique(EVIDENCE.map((e) => e.id), 'evidence'); unique(EVENTS.map((e) => e.id), 'event'); unique(CAST.map((c) => c.id), 'cast');
  unique(ENDINGS.map((e) => e.id), 'ending'); unique(BEATS.map((b) => b.id), 'beat'); unique(ACT_IDS, 'act');
  unique(TRUTH_PACKAGES.map((p) => p.id), 'package'); unique(TRUTH_PACKAGES.map((p) => p.code), 'package code');
  unique(TARGETED_ACTIONS.map((a) => a.id), 'targeted action'); unique(REVERSALS.map((r) => r.id), 'reversal');
  unique([...EVIDENCE, ...EVENTS, ...ENDINGS, ...BEATS, ...TARGETED_ACTIONS, ...CHAPTERS].map((x) => x.id), 'id across collections');
  for (const e of EVENTS) unique(e.choices.map((c) => c.id), `choice in ${e.id}`);
});

test('the Evidence Board: four axes, legal rules, targeted actions that resolve', () => {
  assert.deepEqual(Object.keys(AXES), ['route', 'source', 'incubation', 'origin']);
  for (const a of HYPOTHESIS_AXES) { assert.ok(isT(a.name), a.id); assert.ok(a.options.length >= 5 && a.options.length <= BOARD_RULES.chips, a.id); for (const o of a.options) { assert.ok(isT(o.name), o.id); assert.ok(isT(o.tell), `${o.id}.tell`); } }
  assert.ok(BOARD_RULES.commit.minChips > BOARD_RULES.chips / 2 && BOARD_RULES.commit.minChips <= BOARD_RULES.chips);
  for (const k of BOARD_RULES.checkpoints) { assert.ok(BOARD_RULES.commit.credRight[k] > 0, k); assert.ok(BOARD_RULES.commit.credWrong[k] < 0, k); }
  // earlier and right is worth more; a wrong commitment costs more the longer it stood
  const r = BOARD_RULES.checkpoints.map((k) => BOARD_RULES.commit.credRight[k]); const w = BOARD_RULES.checkpoints.map((k) => BOARD_RULES.commit.credWrong[k]);
  assert.deepEqual([...r].sort((a, b) => b - a), r); assert.deepEqual([...w].sort((a, b) => b - a), w);
  assert.equal(BOARD_RULES.proofLevels.length, 5);
  for (const a of TARGETED_ACTIONS) {
    assert.ok(AXES[a.axis]?.has(a.option), `${a.id}: ${a.axis}/${a.option}`); assert.ok(TOOL_CLASSES.includes(a.tool), `${a.id}: tool ${a.tool}`);
    assert.ok(isT(a.name) && isT(a.desc), a.id);
  }
  // every axis option that is true in some package unlocks at least one action
  for (const p of TRUTH_PACKAGES) assert.ok(TARGETED_ACTIONS.some((a) => p.truth[a.axis] === a.option && (p.tools[a.tool] ?? 0) > 0), `package ${p.id}: no targeted action helps when you are right`);
});

test('truth packages: at least seven, each complete and internally consistent', () => {
  assert.ok(TRUTH_PACKAGES.length >= 7); assert.deepEqual(TRUTH_PACKAGES.map((p) => p.id), PKG_IDS);
  const sigs = new Set();
  for (const p of TRUTH_PACKAGES) {
    for (const [axis, opts] of Object.entries(AXES)) assert.ok(opts.has(p.truth[axis]), `${p.id}.truth.${axis} = ${p.truth[axis]}`);
    sigs.add(JSON.stringify(p.truth));
    for (const k of ['name', 'logline']) assert.ok(isT(p[k]), `${p.id}.${k}`);
    for (const k of ['curve', 'space', 'people', 'lab']) assert.ok(isT(p.fingerprint[k]), `${p.id}.fingerprint.${k}`);
    assert.ok(p.reveal.length >= 3 && p.reveal.every(isT), `${p.id}.reveal`);
    for (const t of Object.keys(p.tools)) assert.ok(TOOL_CLASSES.includes(t), `${p.id}: tool class ${t}`);
    assert.ok(Object.values(p.tools).some((x) => x > 0) && Object.values(p.tools).some((x) => x < 0), `${p.id}: needs helpful and harmful tools`);
    for (const role of ['right', 'wrong', 'lying', 'compromised']) for (const who of p.stances[role]) assert.ok(CAST_BY_ID[who] || MINOR_NPCS[who], `${p.id}.stances.${role}: ${who}`);
    assert.ok(p.stances.right.length >= 1 && p.stances.wrong.length >= 1, `${p.id}: someone must be right and someone wrong`);
    for (const e of p.endings) { assert.ok(ENDING_BY_ID[e], `${p.id}: ending ${e}`); assert.ok(logic.endingsInScope(p.id).includes(ENDING_BY_ID[e]), `${p.id}: ${e} is out of scope`); }
    assert.equal(p.sim.base, 'diseasex'); assert.ok(p.sim.over && typeof p.sim.over === 'object');
    assert.ok(isT(STINGS[p.id]), `sting ${p.id}`);
  }
  assert.equal(sigs.size, TRUTH_PACKAGES.length, 'two packages share the same four answers');
  // no cast member is right in every world, and none is wrong in every world
  for (const c of CAST) {
    const right = TRUTH_PACKAGES.filter((p) => p.stances.right.includes(c.id)).length; const wrong = TRUTH_PACKAGES.filter((p) => p.stances.wrong.includes(c.id)).length;
    assert.ok(right < TRUTH_PACKAGES.length && wrong < TRUTH_PACKAGES.length, c.id);
  }
});

test('evidence: references resolve; every package has at least 10 clues and 6 red herrings', () => {
  for (const e of EVIDENCE) {
    assert.match(e.id, /^ev\.(s\.[a-z-]+|[a-h]\.\d\d)$/); assert.match(e.grade, /^[A-E][1-5]$/, e.id);
    assert.ok(isT(e.title) && isT(e.text), e.id); assert.ok(e.act >= 1 && e.act <= 5, e.id);
    assert.ok(Object.keys(e.supports).length, `${e.id}: supports nothing`);
    for (const [axis, m] of Object.entries(e.supports)) for (const [opt, w] of Object.entries(m)) { assert.ok(AXES[axis]?.has(opt), `${e.id}: ${axis}/${opt}`); assert.ok(Number.isFinite(w) && w !== 0, `${e.id} weight`); }
    const [kind, ref] = e.src.split(':');
    if (kind === 'chapter') assert.ok(CHAPTER_BY_ID[ref], `${e.id}: chapter ${ref}`);
    if (kind === 'event') assert.ok(EVENT_BY_ID[ref], `${e.id}: event ${ref}`);
    if (kind === 'informant') assert.ok(CAST_BY_ID[ref] || MINOR_NPCS[ref], `${e.id}: informant ${ref}`);
    for (const [p, role] of Object.entries(e.roles)) { assert.ok(PKG_IDS.includes(p), e.id); assert.ok(['clue', 'herring'].includes(role), e.id); }
    if (e.surface) { assert.deepEqual(Object.keys(e.roles).sort(), PKG_IDS, `${e.id}: a surface item needs a role in every package`); assert.ok(isT(e.debunk), `${e.id}.debunk`); }
    else assert.deepEqual(Object.values(e.roles), ['clue'], e.id);
  }
  for (const p of TRUTH_PACKAGES) {
    const clues = logic.cluesFor(p.id); const herrings = logic.herringsFor(p.id);
    assert.ok(clues.length >= 10, `package ${p.id}: ${clues.length} clues`); assert.ok(herrings.length >= 6, `package ${p.id}: ${herrings.length} red herrings`);
    // the clues, taken together, point at the truth on every axis; a clue never points mainly away from it
    const w = logic.weighEvidence(clues.map((e) => e.id));
    for (const axis of Object.keys(AXES)) {
      const best = Object.entries(w[axis]).sort((a, b) => b[1] - a[1])[0];
      assert.equal(best[0], p.truth[axis], `package ${p.id}: clues lean to ${axis}=${best[0]}, truth is ${p.truth[axis]}`);
    }
    // the red herrings, taken together, lean somewhere else on at least one axis
    const h = logic.weighEvidence(herrings.map((e) => e.id));
    assert.ok(Object.keys(AXES).some((axis) => Object.entries(h[axis]).sort((a, b) => b[1] - a[1])[0][0] !== p.truth[axis]), `package ${p.id}: herrings do not mislead`);
    // clues arrive across the acts, not all at the end
    assert.ok(new Set(clues.map((e) => e.act)).size >= 3, `package ${p.id}: clues are bunched in too few acts`);
  }
});

test('cast: 10-14 recurring characters from varied countries, each with a voice, an agenda and a fate', () => {
  assert.ok(CAST.length >= 10 && CAST.length <= 14);
  const from = new Set(CAST.map((c) => c.from)); assert.ok(from.has('TWN') && from.has('JPN')); assert.ok(from.size >= 8, `only ${from.size} countries`);
  for (const c of CAST) {
    for (const k of ['name', 'role', 'bio', 'line']) assert.ok(isT(c[k]), `${c.id}.${k}`);
    for (const k of ['voice', 'agenda']) assert.ok(typeof c[k] === 'string' && c[k].length > 10, `${c.id}.${k}`);
    assert.ok(c.secrets && Object.keys(c.secrets).every((k) => k === '*' || PKG_IDS.includes(k)), `${c.id}.secrets`);
    assert.ok(c.fates.length >= 2, `${c.id}: needs at least two fates`); unique(c.fates.map((f) => f.id), `fate of ${c.id}`);
    assert.deepEqual(c.fates[c.fates.length - 1].when, [], `${c.id}: the last fate must be unconditional`);
    for (const f of c.fates) assert.ok(isT(f.text), `${c.id}.${f.id}`);
  }
});

test('acts, beats and reversals: structure and references', () => {
  assert.deepEqual(ACT_IDS, ['prologue', 'act1', 'act2', 'act3', 'act4', 'act5', 'epilogue']);
  const played = [];
  for (const a of ACTS) {
    assert.ok(isT(a.name) && isT(a.premise), a.id); assert.ok(a.days[0] <= a.days[1], a.id);
    for (const id of a.chapters) { assert.ok(CHAPTER_BY_ID[id], `${a.id}: chapter ${id}`); played.push(id); }
    if (a.checkpoint) assert.ok(BOARD_RULES.checkpoints.includes(a.checkpoint), a.id);
  }
  assert.deepEqual(played, CHAPTERS.map((c) => c.id), 'every chapter is scheduled once, in order');
  for (let i = 1; i < ACTS.length; i++) assert.ok(ACTS[i].days[0] >= ACTS[i - 1].days[1], `${ACTS[i].id} starts before ${ACTS[i - 1].id} ends`);
  for (const b of BEATS) {
    assert.ok(ACT_IDS.includes(b.act), b.id); assert.ok(b.shots.length >= 1, b.id); assert.ok(b.narration.length >= 1 && b.narration.every(isT), b.id);
    for (const s of b.shots) { assert.ok(Math.abs(s.lat) <= 90 && Math.abs(s.lon) <= 180 && s.seconds > 0 && s.distance > 0, `${b.id} shot`); }
    assert.ok(typeof b.music?.mood === 'string' && b.music.intensity >= 0 && b.music.intensity <= 1, `${b.id} music`);
  }
  assert.ok(REVERSALS.length >= 3);
  const NAME = { animal: 'animal-serology', sero: 'serosurvey', env: 'environmental', phylo: 'phylodynamics', cc: 'case-control', strat: 'stratified' };
  for (const r of REVERSALS) { assert.ok(ACT_IDS.includes(r.act), r.id); assert.ok(BEATS.some((b) => b.id === r.beat), `${r.id}: beat ${r.beat}`); assert.ok(isT(r.name), r.id); }
  const [r1, r2, r3] = REVERSALS;
  for (const p of PKG_IDS) {
    assert.equal(EVIDENCE_BY_ID[r1.by[p]]?.roles[p], 'clue', `r1 in ${p}: ${r1.by[p]} must be a clue of that package`);
    assert.ok(CAST_BY_ID[r2.by[p]], `r2 in ${p}: ${r2.by[p]}`);
    const pk = TRUTH_PACKAGES.find((x) => x.id === p);
    assert.ok([...pk.stances.wrong, ...pk.stances.lying, ...pk.stances.compromised].includes(r2.by[p]), `r2 in ${p}: ${r2.by[p]} is not wrong, lying or compromised there`);
    assert.equal(r3.by[p], NAME[DECISIVE[p]], `r3 in ${p} disagrees with chapter 7`);
  }
  assert.ok(Object.keys(r1.by).length === 8 || Object.keys(r2.by).length === 8, 'at least one reversal is package-dependent');
});

test('decision events: at least fifty, well-formed, with effects that resolve', () => {
  assert.ok(EVENTS.length >= 50, `${EVENTS.length} events`);
  const flagsSet = new Set(); const perAct = {};
  for (const e of EVENTS) {
    assert.match(e.id, /^mev\.[a-z0-9-]+$/); assert.ok(e.act >= 1 && e.act <= 5, e.id); perAct[e.act] = (perAct[e.act] ?? 0) + 1;
    assert.ok(e.packages === 'all' || (Array.isArray(e.packages) && e.packages.length && e.packages.every((p) => PKG_IDS.includes(p))), `${e.id}.packages`);
    assert.ok(CAST_BY_ID[e.speaker], `${e.id}: speaker ${e.speaker}`); assert.ok(isT(e.title) && isT(e.body), e.id);
    assert.ok(e.trigger && (e.trigger.day || e.trigger.flags), `${e.id}: no trigger`);
    if (e.trigger.day) { const [a, b] = e.trigger.day; const act = ACTS.find((x) => x.index === e.act); assert.ok(a <= b && a >= act.days[0] && b <= act.days[1], `${e.id}: day window ${a}-${b} outside act ${e.act}`); }
    assert.ok(e.choices.length >= 2 && e.choices.length <= 4, `${e.id}: ${e.choices.length} choices`);
    for (const c of e.choices) {
      assert.ok(isT(c.label) && isT(c.hint), `${e.id}/${c.id}`);
      for (const f of c.effects) {
        if (f.op === 'add') assert.ok(METERS.includes(f.v.replace(/^mys\./, '')) && Number.isFinite(f.x), `${e.id}/${c.id}: ${f.v}`);
        else if (f.op === 'flag') { assert.match(f.name, /^mys\.[a-z0-9_]+$/); flagsSet.add(f.name); }
        else if (f.op === 'evidence') assert.ok(EVIDENCE_BY_ID[f.id], `${e.id}/${c.id}: evidence ${f.id}`);
        else if (f.op === 'cast') assert.ok(CAST_BY_ID[f.who], `${e.id}/${c.id}: cast ${f.who}`);
        else if (f.op === 'sim') assert.ok(logic.SIM_HOOKS[f.hook] && Number.isFinite(f.x), `${e.id}/${c.id}: sim hook ${f.hook}`);
        else assert.fail(`${e.id}/${c.id}: unknown op ${f.op}`);
      }
    }
    // a decision is a decision: the choices must not all do the same thing
    assert.ok(new Set(e.choices.map((c) => JSON.stringify(c.effects))).size >= 2, `${e.id}: every choice has the same effects`);
  }
  for (let a = 1; a <= 5; a++) assert.ok(perAct[a] >= 3, `act ${a} has ${perAct[a]} events`);
  // every flag an event waits for is set by some event choice
  for (const e of EVENTS) for (const f of e.trigger.flags ?? []) assert.ok(flagsSet.has(f), `${e.id} waits for ${f}, which nothing sets`);
  // package-specific evidence handed out by an event that fires in every package must exist for some package
  const granted = new Set(EVENTS.flatMap((e) => e.choices.flatMap((c) => c.effects.filter((f) => f.op === 'evidence').map((f) => f.id))));
  assert.ok(granted.size >= 40, `events hand out only ${granted.size} evidence items`);
});

test('endings: at least twelve, several dark, some unresolved; conditions use known variables; flags are settable', () => {
  assert.ok(ENDINGS.length >= 12, `${ENDINGS.length} endings`);
  const known = new Set(['pkg', 'mandate', 'cred', 'believed', 'trust', 'proof', 'calibration', 'wrongCommits', 'deathsRatio', 'toll', 'board.axesCorrect', 'board.routeCommitAct', ...Object.keys(AXES).map((a) => `board.${a}.correct`)]);
  const settable = new Set();
  for (const e of EVENTS) for (const c of e.choices) for (const f of c.effects) if (f.op === 'flag') settable.add(f.name.replace(/^mys\./, 'flag.'));
  for (const cf of CHAPTERS) for (const n of Object.values(cf.nodes)) for (const f of n.effects ?? []) if (f.key.startsWith('flag.')) settable.add(f.key);
  for (const e of ENDINGS) {
    assert.match(e.id, /^e\.[a-z-]+$/); assert.ok(TONES.includes(e.tone), e.id); assert.ok(isT(e.title) && isT(e.text), e.id);
    assert.ok(e.packages === 'all' || e.packages.every((p) => PKG_IDS.includes(p)), e.id);
    for (const c of e.when) assert.ok(known.has(c.var) || settable.has(c.var), `${e.id}: condition on ${c.var}, which nothing sets`);
  }
  assert.deepEqual(ENDINGS[ENDINGS.length - 1].when, [], 'the last ending is the fallback');
  assert.equal(ENDINGS[ENDINGS.length - 1].packages, 'all');
  assert.ok(ENDINGS.filter((e) => ['grim', 'catastrophic'].includes(e.tone)).length >= 5, 'several endings must be dark');
  assert.ok(ENDINGS.filter((e) => e.tone === 'triumphant').length <= 2, 'triumph must be rare');
  assert.ok(ENDING_BY_ID['e.unproven'] && ENDING_BY_ID['e.open-file'], 'unresolved endings');
  assert.ok(isT(STINGS.universal), 'post-credits sting');
  for (const c of CAST) for (const f of c.fates) for (const w of f.when) assert.ok(known.has(w.var) || w.var === 'ending' || settable.has(w.var) || w.var === 'flag.hsu_died', `${c.id}.${f.id}: ${w.var}`);
});
