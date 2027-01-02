// Built-in decision events (pure data after module load). These double as authoring examples for the content
// agent: every construct of the conditions / effects DSL appears at least once. Locale keys follow
//   sim.ev.<id>.title · sim.ev.<id>.body · sim.ev.<id>.c.<choice> (label) · sim.ev.<id>.h.<choice> (hint)
const ev = (id, o) => Object.freeze({
  id, titleKey: `sim.ev.${id}.title`, bodyKey: `sim.ev.${id}.body`, ...o,
  choices: (o.choices || []).map((c) => ({ labelKey: `sim.ev.${id}.c.${c.id}`, hintKey: `sim.ev.${id}.h.${c.id}`, ...c })),
});
const V = (v, op, x) => ({ v, op, x });
const add = (v, x, scope) => (scope ? { op: 'add', v, x, scope } : { op: 'add', v, x });
const flag = (name, x = 1, addTo = false) => (addTo ? { op: 'flag', name, x, add: true } : { op: 'flag', name, x });
const chance = (p, then, otherwise = []) => ({ op: 'chance', p, then, else: otherwise });

export const CORE_EVENTS = Object.freeze([
  ev('prep_budget', {
    weight: 3, once: true, maxDay: 45, category: 'governance', speaker: 'diplomat', major: true,
    when: { all: [V('detected', '==', 0), V('day', '>=', 4)] },
    choices: [
      { id: 'defend', cost: { pc: 6 }, effects: [add('credibility', 0.02), flag('prep_defended')] },
      { id: 'trim', effects: [add('funds', 70), { op: 'surv', id: 'ebs', x: -1 }, flag('prep_cut')] },
      { id: 'pivot', effects: [add('funds', 30), add('solidarity', -0.03), flag('prep_cut')] },
    ],
  }),
  ev('concealment', {
    weight: 4, cooldown: 80, category: 'governance', speaker: 'diplomat', major: true,
    when: V('detected', '==', 1),
    target: { kind: 'country', where: { all: [V('t.concealing', '==', 1), V('t.pop', '>', 3e6)] }, pick: 'max', by: 't.pop' },
    choices: [
      { id: 'quiet', cost: { pc: 4 }, effects: [chance(0.5, [{ op: 'reveal' }, add('t.rel', 0.15)], [add('credibility', -0.02)])] },
      { id: 'callout', effects: [{ op: 'reveal' }, add('t.rel', -0.3), add('solidarity', -0.04), add('credibility', 0.03), add('t.trust', -0.04), flag('named_shamed', 1, true)] },
      { id: 'package', cost: { funds: 30 }, effects: [{ op: 'reveal' }, add('t.rel', 0.2), { op: 'grant', k: 'asc', days: 90 }] },
      { id: 'ignore', effects: [add('credibility', -0.05), flag('looked_away', 1, true)] },
    ],
  }),
  ev('mass_gathering', {
    weight: 3, cooldown: 120, category: 'society', speaker: 'epi', major: true,
    when: { all: [V('detected', '==', 1), V('cases7', '>', 50)] },
    target: { kind: 'country', where: { all: [V('t.cases7', '>', 15), V('t.pop', '>', 8e6), V('t.npi.gatherings', '<', 3)] }, pick: 'random' },
    choices: [
      { id: 'cancel', cost: { pc: 5 }, effects: [add('t.econ', -0.03), add('t.trust', -0.02), { op: 'npi', npi: 'gatherings', level: 3, days: 30 }, flag('cancelled_gathering', 1, true)] },
      { id: 'mitigate', cost: { funds: 20 }, effects: [chance(0.6, [{ op: 'seed', x: 60 }], [{ op: 'seed', x: 500 }]), add('t.trust', 0.01)] },
      { id: 'proceed', effects: [{ op: 'seed', x: 900 }, add('t.trust', 0.01), flag('let_it_run', 1, true)] },
    ],
  }),
  ev('voc', {
    weight: 0, category: 'science', speaker: 'epi', urgent: true, major: true, // queued by the engine when sequencing flags a variant
    when: { all: [V('variants', '>=', 1), { not: { flag: 'voc_muted' } }] },
    effects: [flag('voc_seen', 1, true)],
    choices: [
      { id: 'characterise', cost: { funds: 30 }, effects: [add('credibility', 0.03), { op: 'tech', id: 'vx.update', do: 'progress', x: 20 }, flag('voc_studied', 1, true)] },
      { id: 'restrict', cost: { pc: 5 }, effects: [add('solidarity', -0.06), add('infodemic', 0.02), flag('variant_ban', 1, true)] },
      { id: 'reassure', effects: [chance(0.5, [add('trust', 0.01)], [add('credibility', -0.07), add('infodemic', 0.04)])] },
    ],
  }),
  ev('gen_headline', {
    weight: 3, once: true, category: 'science', speaker: 'comms', major: true,   // the similarity figure reaches the newsroom before it reaches a conclusion
    when: { all: [V('detected', '==', 1), { flag: 'gen.first' }, V('daysSinceDetection', '>', 8)] },
    choices: [
      { id: 'explain', cost: { pc: 3 }, effects: [add('credibility', 0.05), add('infodemic', -0.03), flag('gen_explained')] },
      { id: 'name', effects: [add('infodemic', -0.05), add('solidarity', -0.07), add('credibility', -0.04), flag('gen_named_source', 1, true)] },
      { id: 'wait', effects: [chance(0.5, [add('infodemic', 0.03)], [add('infodemic', 0.07), add('trust', -0.02)]), flag('gen_silent')] },
    ],
  }),
  ev('gen_release', {
    weight: 3, once: true, category: 'science', speaker: 'diplomat', major: true,   // somebody else's laboratory asks for the sequences
    when: { all: [{ flag: 'gen.first' }, { not: { flag: 'gen.shared' } }] },
    choices: [
      { id: 'release', effects: [add('credibility', 0.06), add('solidarity', 0.05), flag('openData'), flag('gen_released')] },
      { id: 'after', cost: { pc: 2 }, effects: [add('credibility', -0.01), add('solidarity', -0.02), flag('gen_held_back')] },
      { id: 'refuse', effects: [add('solidarity', -0.08), add('infodemic', 0.05), add('credibility', -0.05), flag('gen_refused')] },
    ],
  }),
  ev('lab_leak_rumor', {
    weight: 2, once: true, category: 'infodemic', speaker: 'comms', major: true,
    when: { all: [V('detected', '==', 1), V('sc.novel', '==', 1), V('infodemic', '>', 0.08), V('daysSinceDetection', '>', 30)] },
    choices: [
      { id: 'investigate', cost: { funds: 15, pc: 4 }, effects: [add('credibility', 0.03), add('infodemic', -0.02), flag('origin_probe')], followUp: { id: 'lab_leak_findings', delay: 60 } },
      { id: 'dismiss', effects: [chance(0.5, [add('infodemic', -0.02)], [add('infodemic', 0.08), add('credibility', -0.04)])] },
      { id: 'silent', effects: [add('infodemic', 0.05)] },
    ],
  }),
  ev('lab_leak_findings', {
    weight: 0, category: 'infodemic', speaker: 'diplomat', major: true,
    choices: [
      { id: 'publish', effects: [add('credibility', 0.06), add('solidarity', -0.03), add('trust', 0.02), flag('published_origin')] },
      { id: 'redact', effects: [add('pc', 8), add('credibility', -0.06), flag('redacted_report'), chance(0.35, [add('trust', -0.04), add('infodemic', 0.06)])] },
    ],
  }),
  ev('vax_safety', {
    weight: 4, cooldown: 200, category: 'science', speaker: 'epi', urgent: true, major: true,
    when: { all: [V('vaxReady', '==', 1), V('vaxCoverage', '>', 0.02)] },
    choices: [
      { id: 'pause', effects: [{ op: 'vax', stockMul: 0.7 }, add('trust', 0.02), add('confidence', -0.02), flag('paused_rollout', 1, true)] },
      { id: 'transparent', effects: [chance(0.75, [add('trust', 0.015), add('credibility', 0.03)], [add('trust', -0.05), add('infodemic', 0.08)])] },
      { id: 'suppress', effects: [flag('suppressed_safety'), chance(0.45, [add('credibility', -0.2), add('trust', -0.08), add('infodemic', 0.12), flag('safety_scandal')])] },
    ],
  }),
  ev('export_ban', {
    weight: 3, cooldown: 160, category: 'governance', speaker: 'logistics', major: true,
    when: { all: [V('detected', '==', 1), V('cases7', '>', 3000), V('countriesAffected', '>=', 6)] },
    target: { kind: 'country', where: { all: [V('t.income', '<=', 2), V('t.pop', '>', 2e7)] }, pick: 'random' },
    choices: [
      { id: 'negotiate', cost: { pc: 8 }, effects: [chance(0.6, [add('solidarity', 0.04), add('t.rel', 0.1)], [add('solidarity', -0.04), { op: 'vax', rateMul: 0.9 }])] },
      { id: 'retaliate', effects: [add('solidarity', -0.09), add('t.rel', -0.3), flag('trade_war', 1, true)] },
      { id: 'alternative', cost: { funds: 80 }, effects: [flag('diversified_supply'), add('solidarity', 0.01)] },
      { id: 'accept', effects: [{ op: 'vax', rateMul: 0.82 }, add('solidarity', -0.04), flag('accepted_ban', 1, true)] },
    ],
  }),
  ev('hcw_strike', {
    weight: 3, cooldown: 120, category: 'health', speaker: 'logistics',
    when: V('overloaded', '>=', 1),
    target: { kind: 'country', where: { any: [V('t.hospLoad', '>', 0.9), V('t.hcw', '<', 0.85)] }, pick: 'max', by: 't.hospLoad' },
    choices: [
      { id: 'hazard', cost: { funds: 25 }, effects: [add('t.hcw', 0.15), add('t.trust', 0.02)] },
      { id: 'airlift', cost: { funds: 12 }, effects: [{ op: 'grant', k: 'ppe', days: 90 }, add('t.hcw', 0.06)] },
      { id: 'appeal', effects: [chance(0.4, [add('t.hcw', 0.04)], [add('t.hcw', -0.12), add('t.trust', -0.03)])] },
    ],
  }),
  ev('compound_disaster', {
    weight: 2, cooldown: 200, category: 'disaster', speaker: 'logistics', major: true,
    when: { all: [V('detected', '==', 1), V('cases7', '>', 200)] },
    target: { kind: 'country', where: { all: [V('t.cases7', '>', 30), V('t.income', '>=', 3)] }, pick: 'random' },
    choices: [
      { id: 'dual', cost: { funds: 40 }, effects: [{ op: 'grant', k: 'surge', days: 60 }, { op: 'seed', x: 80 }, add('t.trust', 0.03)] },
      { id: 'divert', requires: V('teamsIdle', '>=', 1), effects: [{ op: 'seed', x: 150 }, add('t.trust', 0.04), add('credibility', 0.02), flag('humanitarian_first', 1, true)] },
      { id: 'hold', effects: [{ op: 'seed', x: 600 }, add('t.hcw', -0.1), add('t.trust', -0.03)] },
    ],
  }),
  ev('leak', {
    weight: 2, cooldown: 180, category: 'governance', speaker: 'comms',
    when: { all: [V('detected', '==', 1), V('confidence', '<', 0.6), V('day', '>', 60)] },
    choices: [
      { id: 'own', effects: [add('credibility', 0.04), add('confidence', -0.03)] },
      { id: 'hunt', effects: [add('credibility', -0.05), add('trust', -0.01), flag('leak_hunt')] },
      { id: 'spin', effects: [chance(0.5, [add('confidence', 0.03)], [add('credibility', -0.08), add('infodemic', 0.03)])] },
    ],
  }),
  ev('whistleblower', {
    weight: 3, cooldown: 150, category: 'governance', speaker: 'diplomat', major: true,
    when: V('detected', '==', 1),
    target: { kind: 'country', where: { all: [V('t.transp', '<', 0.4), V('t.cases7', '>', 5), V('t.pop', '>', 5e6)] }, pick: 'random' },
    choices: [
      { id: 'protect', effects: [{ op: 'reveal' }, add('t.rel', -0.2), add('trust', 0.01), add('credibility', 0.03), flag('protected_whistleblower', 1, true)] },
      { id: 'channels', cost: { pc: 3 }, effects: [chance(0.5, [{ op: 'reveal' }])] },
      { id: 'ignore', effects: [add('credibility', -0.04), add('t.infodemic', 0.06), flag('looked_away', 1, true)] },
    ],
  }),
  ev('breakthrough', {
    weight: 3, cooldown: 150, category: 'science', speaker: 'epi',
    when: { any: [{ tech: 'vx.mrna', st: 'active' }, { tech: 'vx.vector', st: 'active' }, { tech: 'vx.inact', st: 'active' }, { tech: 'vx.protein', st: 'active' }] },
    choices: [
      { id: 'accelerate', cost: { funds: 40 }, effects: [chance(0.7,
        ['vx.mrna', 'vx.vector', 'vx.inact', 'vx.protein'].map((id) => ({ op: 'tech', id, do: 'progress', x: 25 })),
        ['vx.mrna', 'vx.vector', 'vx.inact', 'vx.protein'].map((id) => ({ op: 'tech', id, do: 'setback', x: 15 })).concat([add('credibility', -0.03)])), flag('cut_corners', 1, true)] },
      { id: 'standard', effects: [add('credibility', 0.01)] },
    ],
  }),
  ev('protest', {
    weight: 4, cooldown: 90, category: 'society', speaker: 'comms', major: true,
    when: V('stringency', '>', 0.12),
    target: { kind: 'country', where: { all: [V('t.fatigue', '>', 0.45), V('t.stringency', '>', 0.25), V('t.pop', '>', 5e6)] }, pick: 'max', by: 't.fatigue' },
    choices: [
      { id: 'ease', effects: [{ op: 'posture', floor: 0, days: 45 }, add('t.fatigue', -0.12), add('t.trust', 0.03)] },
      { id: 'dialogue', cost: { funds: 20 }, effects: [add('t.fatigue', -0.08), { op: 'grant', k: 'comms', days: 60 }, add('t.trust', 0.02)] },
      { id: 'enforce', effects: [add('t.trust', -0.08), add('t.fatigue', 0.05), flag('coerced', 1, true), flag('authoritarian', 1, true)] },
    ],
  }),
  ev('surveillance_tech', {
    weight: 2, once: true, category: 'society', speaker: 'epi', major: true,
    when: { all: [V('detected', '==', 1), V('cases7', '>', 2000), { not: { tech: 'dig.tracing' } }] },
    choices: [
      { id: 'endorse', effects: [{ op: 'tech', id: 'dig.tracing', do: 'grant' }, add('trust', -0.03), flag('endorsed_surveillance'), flag('authoritarian', 2, true)] },
      { id: 'safeguards', cost: { pc: 6, funds: 20 }, effects: [{ op: 'tech', id: 'dig.tracing', do: 'grant' }, add('credibility', 0.02), flag('privacy_safeguards')] },
      { id: 'oppose', effects: [add('trust', 0.01), add('credibility', 0.01), flag('opposed_surveillance')] },
    ],
  }),
  ev('funding_cut', {
    weight: 3, cooldown: 240, category: 'governance', speaker: 'diplomat', major: true,
    when: { all: [V('day', '>', 120), V('detected', '==', 1), { any: [V('confidence', '<', 0.5), V('solidarity', '<', 0.4)] }] },
    choices: [
      { id: 'concede', effects: [{ op: 'income', mode: 'boost', days: 120 }, add('solidarity', -0.06), add('credibility', -0.04), flag('donor_captured')] },
      { id: 'firm', effects: [{ op: 'income', mode: 'cut', days: 120 }, add('credibility', 0.05), flag('stood_firm')] },
      { id: 'coalition', cost: { pc: 10 }, effects: [chance(0.6, [{ op: 'income', mode: 'boost', days: 90 }, add('solidarity', 0.05)], [{ op: 'income', mode: 'cut', days: 60 }])] },
    ],
  }),
  ev('border_cascade', {
    weight: 3, once: true, category: 'governance', speaker: 'diplomat', major: true,
    when: { all: [V('detected', '==', 1), V('countriesAffected', '>=', 8)] },
    choices: [
      { id: 'summit', cost: { pc: 8 }, effects: [add('solidarity', 0.08), flag('held_summit')] },
      { id: 'fortress', effects: [{ op: 'npi', npi: 'border', level: 2, days: 75, scope: 'all' }, add('solidarity', -0.12), flag('fortress')] },
      { id: 'condemn', effects: [add('solidarity', -0.02), add('credibility', 0.02), add('pc', -3)] },
    ],
  }),
  ev('miracle_cure', {
    weight: 3, cooldown: 140, category: 'infodemic', speaker: 'comms',
    when: { all: [V('detected', '==', 1), V('infodemic', '>', 0.2)] },
    choices: [
      { id: 'debunk', cost: { funds: 10 }, effects: [add('infodemic', -0.04), add('credibility', 0.01)] },
      { id: 'platforms', cost: { pc: 5 }, effects: [add('infodemic', -0.08), flag('platform_moderation', 1, true), chance(0.3, [add('trust', -0.02)])] },
      { id: 'ignore', effects: [add('infodemic', 0.06), add('trust', -0.02)] },
    ],
  }),
  ev('equity_plea', {
    weight: 4, cooldown: 200, category: 'governance', speaker: 'diplomat', major: true,
    when: { all: [V('vaxReady', '==', 1), V('vaxPolicy', '==', 'donor'), V('vaxCoverage', '>', 0.03)] },
    choices: [
      { id: 'pledge', cost: { funds: 60 }, effects: [add('solidarity', 0.08), { op: 'vax', stock: 3e7 }, flag('dose_pledge', 1, true)] },
      { id: 'promise', effects: [add('solidarity', 0.02), flag('empty_promise', 1, true), chance(0.5, [add('credibility', -0.05)])] },
      { id: 'refuse', effects: [add('solidarity', -0.1), add('pc', 4), flag('apartheid_warned')] },
    ],
  }),
  ev('hearing', {
    weight: 4, cooldown: 200, category: 'governance', speaker: 'diplomat', urgent: true, major: true,
    when: { all: [V('detected', '==', 1), V('confidence', '<', 0.33)] },
    choices: [
      { id: 'candid', effects: [chance(0.6, [add('confidence', 0.1), add('credibility', 0.04)], [add('confidence', -0.04), add('credibility', 0.02)]), flag('testified')] },
      { id: 'blame', effects: [add('confidence', 0.07), add('solidarity', -0.09), flag('blame_shift', 1, true)] },
      { id: 'sacrifice', effects: [add('confidence', 0.09), add('credibility', -0.05), { op: 'team', x: -1 }, flag('sacrificed_deputy')] },
    ],
  }),
]);
