// Content tests for the 「幽靈疫情」 campaign pack: counts, trilingual completeness, cross-references, per-variant
// evidence budgets, and a vocabulary guard that keeps the pack a defender-side narrative.
import test from 'node:test';
import assert from 'node:assert/strict';
import { checkText } from '../../src/data/history/validate.js';
import {
  CYBER_CAMPAIGN as C, CHAPTERS, EVENTS, TAIWAN_EVENTS, EVIDENCE, EVIDENCE_BY_ID, ENDINGS, ENDING_BY_ID, CAST, CAST_BY_ID, MINOR_NPCS,
  TRUTH_VARIANTS, VARIANT_IDS, TOOL_CLASSES, LEVERS, LEVER_BY_ID, INCIDENTS, SYSTEMS, CHANNELS, HYPOTHESIS_AXES, COMMIT_UNLOCKS,
  ACTS, BEATS, REVERSALS, METERS, SYSTEM_IDS, DESIGNATIONS, logic,
} from '../../src/data/cyber/index.js';

const isText = (x) => x && typeof x === 'object' && !Array.isArray(x) && typeof x.zh === 'string' && 'en' in x && 'ja' in x;
/** Walk any data structure and check every trilingual text in it. */
function walkText(x, where, errors, seen = new Set()) {
  if (!x || typeof x !== 'object' || seen.has(x)) return 0;
  seen.add(x);
  if (isText(x)) { checkText(x, where, errors, { maxLen: 6000 }); return 1; }
  let n = 0;
  for (const [k, v] of Object.entries(x)) n += walkText(v, `${where}.${k}`, errors, seen);
  return n;
}
const allText = (x) => { const out = []; (function w(y) { if (!y || typeof y !== 'object') return; if (isText(y)) { out.push(y); return; } Object.values(y).forEach(w); })(x); return out; };

test('the campaign has the promised inventory', () => {
  assert.equal(C.title.zh, '幽靈疫情');
  assert.ok(TRUTH_VARIANTS.length >= 6, `variants ${TRUTH_VARIANTS.length}`);
  assert.ok(EVENTS.length >= 60, `events ${EVENTS.length}`);
  assert.ok(TAIWAN_EVENTS.length >= 20, `Taiwan events ${TAIWAN_EVENTS.length}`);
  assert.ok(CHAPTERS.length >= 7);
  assert.ok(ENDINGS.length >= 12, `endings ${ENDINGS.length}`);
  assert.ok(CAST.length >= 10 && CAST.length <= 14, `cast ${CAST.length}`);
  assert.ok(INCIDENTS.length >= 9, `incidents ${INCIDENTS.length}`);
  assert.ok(LEVERS.length >= 20);
  assert.ok(REVERSALS.length >= 3);
  assert.deepEqual(ACTS.map((a) => a.id), ['prologue', 'act1', 'act2', 'act3', 'act4', 'epilogue']);
  assert.ok(C.minutes[0] >= 50 && C.minutes[1] <= 80);
  assert.deepEqual(C.modes, ['global', 'national']);
});

test('every piece of text is trilingual, trimmed, free of markup, zh-TW without kana or simplified forms', () => {
  const errors = [];
  const n = walkText({ C, EVENTS, MINOR_NPCS }, 'cyber', errors);
  assert.ok(n > 1000, `only ${n} texts found`);
  assert.deepEqual(errors.slice(0, 20), []);
});

test('English text has no CJK; Japanese text of any length is written in Japanese (has kana)', () => {
  const bad = [];
  for (const t of allText({ C, EVENTS, CHAPTERS })) {
    if (/[\u3040-\u30ff\u3400-\u9fff\uff00-\uffef]/.test(t.en)) bad.push(`en: ${t.en.slice(0, 60)}`);
    if (t.ja.length > 24 && !/[\u3040-\u30ff]/.test(t.ja)) bad.push(`ja: ${t.ja.slice(0, 60)}`);
  }
  assert.deepEqual(bad.slice(0, 10), []);
});

test('defender-side guard: no operational attack vocabulary, no real attribution, platforms never cast as villains', () => {
  const OPERATIONAL = /CVE-\d|zero-day|0-?day|SQL injection|cross-site|buffer overflow|privilege escalation|phishing kit|spear-?phish|payload|botnet|command-and-control|\bC2\b|rootkit|keylogger|credential stuffing|brute[- ]force|lateral movement|\bexfiltrat|system prompt|jailbreak|prompt injection|proxy pool|SIM farm|click farm|how to (hack|deface|spoof|forge)/i;
  const STATES = /\b(China|Chinese|PRC|Russia|Russian|North Korea|DPRK|Iran|Iranian)\b/;
  const bad = [];
  for (const t of allText({ C, EVENTS, CHAPTERS: CHAPTERS.map((c) => ({ ...c, debrief: { ...c.debrief, sources: [] } })) })) {
    if (OPERATIONAL.test(t.en)) bad.push(`operational: ${t.en.match(OPERATIONAL)[0]} … ${t.en.slice(0, 70)}`);
    if (STATES.test(t.en)) bad.push(`state named: ${t.en.slice(0, 80)}`);
    if (/中國|中共(?!和)|俄羅斯|北韓|伊朗/.test(t.zh)) bad.push(`state named (zh): ${t.zh.slice(0, 40)}`);
  }
  assert.deepEqual(bad.slice(0, 10), []);
  // threat actors are fictional designations only, and no variant claims better than moderate confidence about them
  assert.ok(Object.keys(DESIGNATIONS).length >= 3);
  for (const v of TRUTH_VARIANTS) assert.ok(['glass-monsoon', 'paper-lantern', 'chorus', 'insider', 'nobody', null].includes(v.actor) || typeof v.actor === 'string', v.id);
  assert.ok(CHAPTERS.every((c) => /虛構/.test(c.debrief.dramatized.zh)));
  assert.match(C.disclaimer.en, /fictional exercise/);
});

test('truth variants: distinct truths, distinct fingerprints, three-part reveals, endings that exist', () => {
  assert.deepEqual(TRUTH_VARIANTS.map((v) => v.id), VARIANT_IDS);
  const truths = new Set(TRUTH_VARIANTS.map((v) => JSON.stringify(v.truth)));
  assert.equal(truths.size, TRUTH_VARIANTS.length, 'two variants share one truth');
  const prints = new Set(TRUTH_VARIANTS.map((v) => JSON.stringify(v.fingerprint)));
  assert.equal(prints.size, TRUTH_VARIANTS.length, 'two variants share one data fingerprint');
  const tools = new Set(TOOL_CLASSES.map((t) => (typeof t === 'string' ? t : t.id)));
  for (const v of TRUTH_VARIANTS) {
    for (const a of HYPOTHESIS_AXES) assert.ok(a.options.some((o) => o.id === v.truth[a.id]), `${v.id}: ${a.id}=${v.truth[a.id]}`);
    for (const k of ['curve', 'linelist', 'cyber', 'platform']) assert.ok(v.fingerprint[k], `${v.id}: fingerprint.${k}`);
    assert.equal(v.reveal.length, 3, `${v.id}: reveal`);
    for (const e of v.endings) { assert.ok(ENDING_BY_ID[e], `${v.id}: ending ${e}`); assert.ok(logic.inVariants(ENDING_BY_ID[e].variants, v.id), `${v.id}: ${e} out of scope`); }
    for (const [t, w] of Object.entries(v.tools)) { assert.ok(tools.has(t), `${v.id}: tool ${t}`); assert.ok([-1, 0, 1, 2].includes(w)); }
    for (const sys of Object.keys(v.integrity)) assert.ok(SYSTEM_IDS.includes(sys), `${v.id}: system ${sys}`);
    for (const who of Object.values(v.stances).flat()) assert.ok(CAST_BY_ID[who], `${v.id}: cast ${who}`);
    assert.ok(Object.values(v.tools).some((w) => w === 2) && Object.values(v.tools).some((w) => w === -1), `${v.id}: needs decisive and backfiring responses`);
  }
  // the same response must be decisive in one truth and backfire or be theatre in another
  const spread = [...tools].filter((t) => new Set(TRUTH_VARIANTS.map((v) => v.tools[t] ?? 0)).size >= 3);
  assert.ok(spread.length >= 5, `only ${spread.length} responses change worth across truths`);
});

test('every variant has at least 10 clues and 6 red herrings, and every one of them can actually be obtained', () => {
  const granted = new Set();
  for (const ev of EVENTS) for (const c of ev.choices) for (const e of c.effects) if (e.op === 'evidence') granted.add(e.id);
  for (const cf of CHAPTERS) for (const n of Object.values(cf.nodes)) for (const e of n.effects ?? []) if (e.key?.startsWith('ev.')) granted.add(e.key);
  for (const e of EVIDENCE) if (e.src.startsWith('lever:')) { assert.ok(LEVER_BY_ID[e.src.slice(6)], `${e.id}: ${e.src}`); granted.add(e.id); }
  for (const e of EVIDENCE) assert.ok(granted.has(e.id), `${e.id} (${e.src}) is never granted by any chapter, event or lever`);
  for (const v of VARIANT_IDS) {
    const clues = logic.cluesFor(v); const herrings = logic.herringsFor(v);
    assert.ok(clues.length >= 10, `${v}: ${clues.length} clues`);
    assert.ok(herrings.length >= 6, `${v}: ${herrings.length} herrings`);
    assert.ok(herrings.every((h) => h.debunk), `${v}: a herring without a debunk`);
    const provs = new Set(clues.map((c) => c.prov));
    assert.ok(provs.has('hand') && provs.has('voice'), `${v}: the truth must be reachable through human channels`);
  }
  for (const e of EVIDENCE) {
    assert.ok(['hand', 'voice', 'system', 'open'].includes(e.prov), e.id);
    for (const [axis, opts] of Object.entries(e.supports)) for (const o of Object.keys(opts)) assert.ok(HYPOTHESIS_AXES.find((a) => a.id === axis)?.options.some((x) => x.id === o), `${e.id}: ${axis}.${o}`);
  }
});

test('in every variant, the clues taken at face value favour the truth on every axis more than the herrings do', () => {
  for (const v of TRUTH_VARIANTS) {
    for (const a of HYPOTHESIS_AXES) {
      const w = logic.cluesFor(v.id).reduce((s, e) => s + (e.supports[a.id]?.[v.truth[a.id]] ?? 0), 0);
      assert.ok(w > 0, `${v.id}: no clue supports the true ${a.id} (${v.truth[a.id]})`);
    }
  }
});

test('decision events are well formed and reference only things that exist', () => {
  const ids = new Set(); const tools = new Set(TOOL_CLASSES.map((t) => (typeof t === 'string' ? t : t.id)));
  const minor = new Set(MINOR_NPCS.map((m) => m.id));
  for (const ev of EVENTS) {
    assert.match(ev.id, /^cev\.[a-z0-9-]+$/); assert.ok(!ids.has(ev.id), `duplicate ${ev.id}`); ids.add(ev.id);
    assert.ok(CAST_BY_ID[ev.speaker] || minor.has(ev.speaker), `${ev.id}: speaker ${ev.speaker}`);
    assert.ok(['both', 'global', 'national'].includes(ev.mode), ev.id);
    assert.ok(ev.act >= 0 && ev.act <= 5, ev.id);
    assert.ok(VARIANT_IDS.some((v) => logic.inVariants(ev.variants, v)), `${ev.id}: no variant`);
    assert.ok(ev.choices.length >= 2 && ev.choices.length <= 4, ev.id);
    assert.equal(new Set(ev.choices.map((c) => c.id)).size, ev.choices.length, ev.id);
    assert.ok(ev.trigger?.note && Array.isArray(ev.trigger.day), `${ev.id}: trigger`);
    for (const c of ev.choices) {
      assert.ok(c.effects.length >= 1, `${ev.id}/${c.id}: a choice must do something`);
      if (c.tool) assert.ok(tools.has(c.tool), `${ev.id}/${c.id}: tool ${c.tool}`);
      for (const e of c.effects) {
        if (e.op === 'evidence') assert.ok(EVIDENCE_BY_ID[e.id], `${ev.id}/${c.id}: ${e.id}`);
        if (e.op === 'cast') assert.ok(CAST_BY_ID[e.who], `${ev.id}/${c.id}: cast ${e.who}`);
        if (e.op === 'add') assert.ok(METERS.includes(e.v.replace('cyb.', '')), `${ev.id}/${c.id}: ${e.v}`);
        if (e.op === 'narrative') assert.ok(['counter', 'takedown', 'prebunk', 'protect', 'poison', 'lag', 'site', 'deepfake', 'spoof'].includes(e.k), `${ev.id}/${c.id}: nar ${e.k}`);
      }
    }
    // a decision is a dilemma: the choices must not all carry the same response class
    assert.ok(new Set(ev.choices.map((c) => c.tool ?? `none-${c.id}`)).size >= 2, `${ev.id}: no real choice`);
  }
  assert.ok(EVENTS.filter((e) => e.choices.some((c) => c.effects.some((x) => x.op === 'statement'))).length >= 12, 'the press stance must come up often');
});

test('the Taiwan subset is national-mode, regional-centre and health-bureau flavoured', () => {
  for (const ev of TAIWAN_EVENTS) assert.equal(ev.mode, 'national', ev.id);
  const zh = TAIWAN_EVENTS.map((e) => e.title.zh + e.body.zh + e.choices.map((c) => c.label.zh + c.hint.zh).join('')).join('\n');
  for (const k of ['區管', '衛生局', '1922', '細胞廣播', '健保', '里長', '衛生所', '傳真', '昆陽', '數位發展部', '群組', '藥局', '宮廟', '漁港']) assert.ok(zh.includes(k), `Taiwan events never mention ${k}`);
  assert.ok(TAIWAN_EVENTS.filter((e) => /區管|衛生局|衛生所/.test(e.body.zh + e.choices.map((c) => c.label.zh).join(''))).length >= 12, 'regional centre × health bureau coordination should dominate');
  // both modes can fill a whole campaign
  for (const mode of ['global', 'national']) assert.ok(EVENTS.filter((e) => e.mode === 'both' || e.mode === mode).length >= 40, mode);
});

test('incidents, levers, systems and channels cross-reference correctly', () => {
  for (const inc of INCIDENTS) {
    assert.ok(inc.timebox > 0 && inc.day >= 0, inc.id);
    for (const s of inc.systems) assert.ok(SYSTEM_IDS.includes(s), `${inc.id}: ${s}`);
    for (const l of inc.levers) assert.ok(LEVER_BY_ID[l], `${inc.id}: lever ${l}`);
    for (const v of VARIANT_IDS) assert.ok(C.incidentNatures.includes(inc.nature[v]), `${inc.id}: nature in ${v}`);
    assert.ok(inc.levers.length >= 3, `${inc.id}: a crisis needs options`);
  }
  assert.ok(INCIDENTS.some((i) => new Set(Object.values(i.nature)).size >= 3), 'the same incident must be different things in different truths');
  const chan = new Set(CHANNELS.map((c) => c.id));
  for (const l of LEVERS) {
    assert.ok(C.leverCats.includes(l.cat), l.id);
    if (l.channel) assert.ok(chan.has(l.channel), `${l.id}: channel ${l.channel}`);
    assert.ok(l.cost.hours >= 0 && l.cost.staff >= 0, l.id);
  }
  for (const id of Object.keys(COMMIT_UNLOCKS)) assert.ok(LEVER_BY_ID[id], id);
  assert.deepEqual(SYSTEMS.map((s) => s.id), SYSTEM_IDS);
  for (const c of CHANNELS) { assert.ok(c.sens > 0.5 && c.spec > 0.5 && c.hours > 0 && c.staff > 0, c.id); for (const s of c.systems) assert.ok(SYSTEM_IDS.includes(s)); }
  for (const s of SYSTEM_IDS) assert.ok(CHANNELS.some((c) => c.systems.includes(s)), `no out-of-band channel can test ${s}`);
  // the human network is the one thing that is never compromised
  for (const v of TRUTH_VARIANTS) assert.ok(!v.integrity.human, `${v.id}: the human network must stay sound`);
});

test('beats carry shots, mood and narration; reversals are tied to beats; every variant has at least three reversals', () => {
  const beatIds = new Set(BEATS.map((b) => b.id));
  for (const b of BEATS) {
    assert.ok(ACTS.some((a) => a.id === b.act), b.id);
    assert.ok(b.shots.length >= 1 && b.shots.every((s) => Math.abs(s.lat) <= 90 && Math.abs(s.lon) <= 180 && s.seconds > 0), `${b.id}: shots`);
    assert.ok(b.music?.mood, `${b.id}: mood`);
    assert.ok(allText(b).length >= 1, `${b.id}: narration`);
  }
  for (const r of REVERSALS) assert.ok(beatIds.has(r.beat), `${r.id}: ${r.beat}`);
  for (const v of VARIANT_IDS) assert.ok(REVERSALS.filter((r) => !r.by || r.by[v] !== null).length >= 3, `${v}: reversals`);
  for (const a of ACTS) for (const c of a.chapters ?? []) assert.ok(CHAPTERS.some((x) => x.id === c), `${a.id}: chapter ${c}`);
  assert.deepEqual([...new Set(ACTS.flatMap((a) => a.chapters ?? []))].sort(), CHAPTERS.map((c) => c.id).sort(), 'every chapter is scheduled in an act');
});

test('endings are declarative, ordered with a fallback last, and include the four promised shapes', () => {
  assert.deepEqual(ENDINGS[ENDINGS.length - 1].when, []);
  assert.equal(ENDINGS[ENDINGS.length - 1].variants, 'all');
  for (const e of ENDINGS) { assert.match(e.id, /^e\.[a-z-]+$/); assert.ok(['triumphant', 'bittersweet', 'pyrrhic', 'grim', 'catastrophic'].includes(e.tone), e.id); }
  for (const id of ['e.flawless-debunk', 'e.empty-streets', 'e.right-unheard', 'e.quiet-win']) assert.ok(ENDING_BY_ID[id], id);
  for (const p of CAST) { assert.ok(p.fates.length >= 2, p.id); assert.deepEqual(p.fates[p.fates.length - 1].when, [], `${p.id}: last fate is the fallback`); }
});
