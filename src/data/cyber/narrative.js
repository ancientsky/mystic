// THE NARRATIVE EPIDEMIC — belief and panic as their own contagion, pushed by a swarm of automated accounts.
// A deterministic expected-value compartment model (no randomness), so that every test and every save agrees.
// Design: docs/CYBER_BIBLE.md §6. The model describes what a commander can observe and influence from the defender's
// side: how many people believe, how fast, and what it costs. It contains nothing about how such a swarm is built.
//
// Compartments are shares of the ATTENTIVE PUBLIC (they sum to 1):
//   s  have not taken a side          b  believe it and pass it on          r  no longer susceptible
//                                                                              (debunked, inoculated, or simply tired of it)
// a = activity of the automated swarm, 0..1.
import { T } from './helpers.js';

export const NARRATIVE_DEFAULTS = Object.freeze({
  seedB: 0.004,       // believers at the moment the false alert appears
  beta: 0.55,         // organic passing-on per believer per day
  gamma: 0.12,        // natural loss of belief or interest per day
  force: 0.25,        // how hard the swarm pushes the undecided
  sat: 0.7,           // belief cannot pass this share: some people never believe
  swarm: 0.7,         // target swarm activity at full strength (variant)
  ramp: 2,            // days for the swarm to reach its target (variant)
  regrow: 0.2,        // how fast the swarm returns to its target after removals (variant)
  feedback: 0.05,     // how much the swarm's target rises with belief: "it learns what gets attention" (variant)
  steerable: 0.7,     // share of a removal that sticks (variant; low when nobody is in charge of the accounts)
  denialFuel: 0.1,    // extra passing-on caused by a flat official denial (variant; denial becomes material)
  absurd: 0,          // how easy the claims are to laugh off (variant D uses it as bait)
  blame: 0.5,         // how strongly the story points at a scapegoated community (variant)
  cureFraud: 0.35,    // how strongly the story sells a harmful "cure" (variant)
  stopDay: 9999,      // day the operators switch the swarm off (variant)
  flipDay: 9999,      // day the story inverts into "the government lied" (variant G)
  platformLag: 2,     // days between a removal request and its effect
  inoculation: 0.6,   // share of pre-bunked people who are actually protected
});

/** Fuel multipliers on passing-on. */
export const FUEL = Object.freeze({ siteFalseLive: 0.5, deepfakeLive: 0.3, spoofedAlert: 0.4, silent: 0.25, confirm: 0.6 });

/** Harm coefficients: expected events per day at b = 1 (indices, scaled by the game layer to the population in play). */
export const HARM = Object.freeze({ er: 0.6, stockout: 0.08, toxic: 12, violence: 6, harass: 4, erosion: 0.8, silentErosion: 0.3 });

/** The six real harms of a false outbreak, for HUD labels and the AAR. */
export const HARM_KINDS = [
  { id: 'er', name: T('急診壅塞', 'Emergency-department crowding', '救急外来の混雑'), unit: 'load', note: T('沒病的人擠掉了有病的人。', 'The well crowd out the sick.', '病気でない人が、病人の居場所を奪う。') },
  { id: 'stockout', name: T('搶購與缺貨', 'Panic buying and stockouts', '買い占めと品切れ'), unit: 'index', note: T('口罩、退燒藥、漂白水。', 'Masks, antipyretics, bleach.', 'マスク、解熱剤、漂白剤。') },
  { id: 'toxic', name: T('偏方中毒', 'Poisoning from false cures', '偽の治療法による中毒'), unit: 'cases', note: T('甲醇、二氧化氯、過量的藥。', 'Methanol, chlorine dioxide, overdoses.', 'メタノール、二酸化塩素、薬の過量服用。') },
  { id: 'violence', name: T('對被指責社群的暴力', 'Violence against a blamed community', '標的にされた集団への暴力'), unit: 'incidents', note: T('有人被打，有宿舍被丟石頭。', 'People are beaten; a dormitory is stoned.', '殴られる人がいる。宿舎に石が投げ込まれる。') },
  { id: 'harass', name: T('醫護與防疫人員遭騷擾', 'Harassment of health workers', '医療・防疫従事者への嫌がらせ'), unit: 'incidents', note: T('電話、肉搜、守在診所門口的人。', 'Calls, doxxing, people waiting outside the clinic.', '電話、個人情報の晒し、診療所の前で待ち構える人々。') },
  { id: 'erosion', name: T('信任流失', 'Erosion of trust', '信頼の流出'), unit: 'points', note: T('這一項，在下一場真的疫情裡才會殺人。', 'This one kills in the next outbreak, the real one.', 'これが人を殺すのは、次の、本物の流行の時だ。') },
];

const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

/** Model parameters for a variant: defaults overlaid with its `narrative` block. */
export const narrativeParams = (variant) => ({ ...NARRATIVE_DEFAULTS, ...(variant?.narrative ?? {}) });

export function createNarrative(params = NARRATIVE_DEFAULTS) {
  return {
    day: 0, s: 1 - params.seedB, b: params.seedB, r: 0, a: 0, queue: [], peakB: params.seedB, peakDay: 0, lastR: 0, flipped: false,
    harms: { er: 0, stockout: 0, toxic: 0, violence: 0, harass: 0, erosion: 0 },
  };
}

/** Pre-bunking: warn people of the trick before they meet it. Moves a share of the undecided straight to resistant. */
export function prebunk(ns, fraction, params = NARRATIVE_DEFAULTS) {
  const moved = ns.s * clamp(fraction, 0, 1) * params.inoculation;
  return { ...ns, s: ns.s - moved, r: ns.r + moved };
}

/** File a removal request with the platforms; it takes effect `lag` days later (crisis channels shorten the lag). */
export function requestTakedown(ns, strength, lag) {
  return { ...ns, queue: [...ns.queue, { due: ns.day + Math.max(0, Math.round(lag)), x: clamp(strength, 0, 1) }] };
}

/** Swarm activity the accounts are heading for on a given day. */
export function swarmTarget(day, b, p) {
  if (day >= p.stopDay) return 0;
  return clamp(p.swarm * Math.min(1, (day + 1) / Math.max(1, p.ramp)) + p.feedback * b, 0, 1);
}

/**
 * One day of the narrative epidemic. Pure: returns a new state.
 * inp: {
 *   cred 0..100            credibility: scales everything official
 *   counter 0..1           intensity of counter-messaging today
 *   stance                 'confirm' | 'deny' | 'verifying' | 'silent'   (today's public position)
 *   authMsgs bool          pre-agreed authentication of official messages is in force
 *   siteFalseLive bool     the false alert is still up under a real authority's name
 *   deepfakeLive bool      a fabricated video or audio of an official is circulating unanswered
 *   spoofedAlert bool      a forged emergency message reached handsets today
 *   protect 0..1           protection of the blamed community (patrols, employers, leaders, named statements)
 *   poisonControl 0..1     poison-centre and pharmacy warnings about the false cure
 *   officialConfirmed bool officials have, at any time, confirmed the outbreak as real (matters on the flip day)
 *   boost number           one-off extra pressure from events (campaign meter `panic`, as a fraction)
 * }
 */
export function narrativeStep(ns, inp = {}, params = NARRATIVE_DEFAULTS) {
  const p = params;
  const credF = clamp((inp.cred ?? 50) / 100, 0, 1);
  const stance = inp.stance ?? 'silent';
  let { s, b, r, a } = ns;
  let flipped = ns.flipped;

  // the story inverts: people who had settled on "it is false" are told the government confirmed a fake
  if (!flipped && ns.day >= p.flipDay) {
    const back = r * (inp.officialConfirmed ? 0.6 : 0.1);
    r -= back; s += back; flipped = true;
  }

  // the swarm: heads for its target, loses what removals take away
  const target = swarmTarget(ns.day, b, p);
  a += (a < target ? Math.max(p.regrow, 0.5) : p.regrow) * (target - a);
  const due = ns.queue.filter((q) => q.due <= ns.day);
  for (const q of due) a *= 1 - q.x * p.steerable;
  a = clamp(a, 0, 1);

  const fuel = 1 + (inp.siteFalseLive ? FUEL.siteFalseLive : 0) + (inp.deepfakeLive ? FUEL.deepfakeLive : 0)
    + (inp.spoofedAlert && !inp.authMsgs ? FUEL.spoofedAlert : 0)
    + (stance === 'silent' ? FUEL.silent : 0) + (stance === 'confirm' ? FUEL.confirm : 0) + (stance === 'deny' ? p.denialFuel : 0)
    + Math.max(0, inp.boost ?? 0);
  const counterEff = stance === 'silent' ? 0 : clamp(inp.counter ?? 0, 0, 1) * credF * (inp.authMsgs ? 1.25 : 1);
  const betaEff = p.beta * fuel * (1 - 0.5 * clamp(counterEff, 0, 1));
  const organic = betaEff * s * b;
  const forced = Math.max(0, p.force * a * s * (1 - b / p.sat));
  const newB = Math.min(s, organic + forced);
  const leaveRate = clamp(p.gamma + 0.35 * counterEff + 0.1 * p.absurd * clamp(inp.counter ?? 0, 0, 1), 0, 1);
  const rec = leaveRate * b;
  const lastR = rec > 1e-12 ? newB / rec : 0;

  s = clamp(s - newB, 0, 1); b = clamp(b + newB - rec, 0, 1); r = clamp(1 - s - b, 0, 1);

  const h = ns.harms;
  const harms = {
    er: HARM.er * b,                                                                  // current extra load, not cumulative
    stockout: h.stockout + HARM.stockout * b,
    toxic: h.toxic + HARM.toxic * p.cureFraud * b * (1 - 0.6 * clamp(inp.poisonControl ?? 0, 0, 1)),
    violence: h.violence + HARM.violence * p.blame * b * b * (1 - 0.8 * clamp(inp.protect ?? 0, 0, 1)),
    harass: h.harass + HARM.harass * b,
    erosion: h.erosion + HARM.erosion * b * (1 - credF) + (stance === 'silent' ? HARM.silentErosion : 0),
  };
  const peak = b > ns.peakB;
  return {
    day: ns.day + 1, s, b, r, a, queue: ns.queue.filter((q) => q.due > ns.day), flipped, lastR,
    peakB: peak ? b : ns.peakB, peakDay: peak ? ns.day + 1 : ns.peakDay, harms,
  };
}

/** Run the model for `days` with constant inputs (or a function of the day). Returns the trajectory. */
export function runNarrative(params, days, inputs = {}, start) {
  let ns = start ?? createNarrative(params);
  const out = [ns];
  for (let d = 0; d < days; d++) { ns = narrativeStep(ns, typeof inputs === 'function' ? inputs(ns.day, ns) : inputs, params); out.push(ns); }
  return out;
}

/** Raw weighted harm at which the index reaches 63. Three silent weeks score about 55; a careful campaign about 20. */
export const HARM_SCALE = 250;

/** One number for the campaign meter `harm` (0..100): the weighted sum of what the narrative has cost so far. */
export function harmIndex(ns) {
  const h = ns?.harms ?? {};
  const raw = 3 * (h.toxic ?? 0) + 5 * (h.violence ?? 0) + 0.8 * (h.harass ?? 0) + 4 * (h.stockout ?? 0) + 2 * (h.erosion ?? 0);
  return Math.round(clamp(100 * (1 - Math.exp(-raw / HARM_SCALE)), 0, 100));   // saturating: the first injuries count most
}

/** HUD summary of the narrative curve: only what monitoring could really estimate. */
export function narrativeView(ns) {
  return {
    day: ns.day, belief: Math.round(ns.b * 1000) / 10, resistant: Math.round(ns.r * 1000) / 10, swarm: Math.round(ns.a * 100),
    rn: Math.round(ns.lastR * 100) / 100, peak: Math.round(ns.peakB * 1000) / 10, peakDay: ns.peakDay, erLoad: Math.round(ns.harms.er * 100) / 100,
  };
}
