// Governance models for national / focus-country games (since round 5). A model changes how an alert order turns into
// measures on the ground: who decides, how fast, how hard it binds and what it costs politically. Country packs pick one;
// Taiwan's existing rules are `central` and are unchanged.
import { rnd } from './rng.js';
import { clamp } from './util.js';

/**
 * enforce   multiplier on how strongly an alert level cuts contacts (legal order = 1)
 * delay     multiplier on the acknowledgement delay of regions
 * adopt     'order' (regions comply) | 'roll' (each region decides when asked) | 'own' (regions decide for themselves; the centre only recommends)
 * preempt   multiplier on the political cost when a region acts before the centre
 * over      multiplier on the cost of measures stricter than the centre's own criteria
 * trust     daily trust drift per home region while measures of level >= 2 are in force
 * meter     multipliers on LOSSES of the home gauges (gains are untouched)
 */
export const GOVERNANCE = Object.freeze({
  central: Object.freeze({ id: 'central', enforce: 1, delay: 1, adopt: 'order', preempt: 1, over: 1, trust: 0, meter: Object.freeze({}) }),
  // measures are requests without penalties: weaker compliance, quick to issue, little resentment
  request: Object.freeze({ id: 'request', enforce: 0.62, delay: 0.4, adopt: 'order', preempt: 0.6, over: 0.4, trust: 0.0005, meter: Object.freeze({ local: 0.7, ly: 0.8 }) }),
  // public health is devolved: every nation / province / LGU decides whether to follow, influenced by cooperation
  devolved: Object.freeze({ id: 'devolved', enforce: 0.95, delay: 1, adopt: 'roll', preempt: 0.4, over: 0.8, trust: 0, meter: Object.freeze({ local: 0.8 }) }),
  // federal patchwork: the centre recommends, states adopt (and relax) on their own politics
  federal: Object.freeze({ id: 'federal', enforce: 0.9, delay: 1, adopt: 'own', preempt: 0, over: 0.6, trust: 0, meter: Object.freeze({ local: 0.5 }) }),
  // strong-mandate city-state: orders bind at once and bind hard; mistakes are the centre's alone
  citystate: Object.freeze({ id: 'citystate', enforce: 1.12, delay: 0, adopt: 'order', preempt: 1, over: 1.4, trust: -0.0002, meter: Object.freeze({ ly: 0.5, local: 0.5 }) }),
});
export const GOVERNANCE_IDS = Object.freeze(Object.keys(GOVERNANCE));
export const govOf = (state) => GOVERNANCE[state.nat && state.nat.gov] || GOVERNANCE.central;

const askOf = (al) => { if (!al.ask) al.ask = new Array(al.lv.length).fill(0); return al.ask; };

/** Chance that region k takes up a request for `level` now. `want` = the level its own numbers justify. */
export function adoptChance(G, local, align, want, level, weeks) {
  if (G.adopt === 'roll') return clamp(0.2 + 0.7 * local / 100 - 0.35 * (align - 0.5) + (want >= level ? 0.3 : 0) + 0.12 * weeks, 0.08, 0.98);
  if (G.adopt === 'own') return clamp(0.12 + 0.55 * (1 - align) + (want >= level ? 0.3 : -0.08) + 0.2 * (local - 50) / 50 + 0.05 * weeks, 0.03, 0.95);
  return 1;
}

/**
 * An upward alert order under a non-`order` model: returns the slots that adopt now; the rest keep the request pending.
 * `wantOf(k)` gives the level region k's own numbers justify.
 */
export function requestAlert(state, G, al, slots, level, local, alignOf, wantOf) {
  const ask = askOf(al), yes = [], no = [];
  for (const k of slots) {
    if (level <= al.lv[k]) { ask[k] = 0; yes.push(k); continue; }                         // easing is always taken up
    if (rnd(state.rng) < adoptChance(G, local, alignOf(k), wantOf(k), level, 0)) { ask[k] = 0; yes.push(k); } else { ask[k] = level; no.push(k); }
  }
  al.askDay = state.day;
  return { yes, no };
}

/**
 * Weekly: pending requests are reconsidered; under `own`, regions also tighten and relax on their own judgement.
 * `apply(k, level, kind)` performs the change ('adopt' | 'own' | 'ease').
 */
export function stepGovernance(state, G, al, local, alignOf, wantOf, apply) {
  if (G.adopt === 'order') return;
  const ask = askOf(al), weeks = Math.max(1, Math.floor((state.day - (al.askDay ?? state.day)) / 7));
  for (let k = 0; k < al.lv.length; k++) {
    const want = wantOf(k), a = alignOf(k);
    if (ask[k] > al.lv[k]) {
      if (rnd(state.rng) < adoptChance(G, local, a, want, ask[k], weeks)) { const lv = ask[k]; ask[k] = 0; apply(k, lv, 'adopt'); }
      continue;
    }
    if (G.adopt !== 'own') continue;
    if (want > al.lv[k] && rnd(state.rng) < 0.15 + 0.6 * (1 - a)) apply(k, al.lv[k] + 1, 'own');            // cautious states move first
    else if (al.lv[k] > want + 1 && rnd(state.rng) < 0.08 + 0.5 * a) apply(k, al.lv[k] - 1, 'ease');         // reluctant states reopen early
  }
}
