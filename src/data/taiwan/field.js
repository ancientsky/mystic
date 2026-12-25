// "Cut to the field": turn the opaque ending effects of a Case File into engine effect ops for a running national campaign.
// Pure. See docs/TAIWAN_BIBLE.md §5. The ops are meant to be applied with the case's county (or region seat) as target.
const METER = { dataQuality: 'data', localCoop: 'local', burnout: 'burn', privacyBacklash: 'priv' };
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
export const FIELD_EFFECT_KEYS = ['trust', 'contactsMissed', 'clusterDetectionDays', ...Object.keys(METER)];

/** @param {{key: string, value: number}[]} effects ending.effects of a Case File @returns {object[]} engine Effect[] */
export function fieldEffects(effects = []) {
  const out = [];
  let seed = 0;
  for (const { key, value } of effects) {
    if (key === 'trust') out.push({ op: 'add', v: 't.trust', x: value / 100, scope: 'region' });
    else if (METER[key]) out.push({ op: 'flag', name: `tw.m.${METER[key]}`, x: value, add: true });
    else if (key === 'contactsMissed') seed += Math.max(0, value) * 0.3;            // roughly a third of missed contacts go on to infect someone
    else if (key === 'clusterDetectionDays') {
      if (value > 0) seed += value * 3;
      else if (value < 0) out.push({ op: 'grant', k: 'asc', days: clamp(-value * 4, 4, 28), scope: 'region' });
    } else if (key.startsWith('flag.')) out.push({ op: 'flag', name: `tw.f.${key.slice(5)}`, x: value });
  }
  if (seed >= 1) out.push({ op: 'seed', x: Math.round(clamp(seed, 1, 80)), scope: 'target' });
  return out;
}
