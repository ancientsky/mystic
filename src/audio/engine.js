// Wires the graph together for any BaseAudioContext, so the same code path runs
// live and inside an OfflineAudioContext (used by the measurements in dev/).

import { createAmbience } from './ambience.js';
import { createConductor } from './conductor.js';
import { createMelodyPlayer } from './melodies.js';
import { createMixer } from './mixer.js';
import { createOrchestra } from './orchestra.js';
import { createSfx } from './sfx.js';
import { makeRng, noiseBuffer } from './util.js';
import { VoicePool } from './voice.js';

export function createEngine(ctx, { seed = 1, bank, light = false } = {}) {
  const rnd = makeRng(seed);
  const mixer = createMixer(ctx, rnd, { light });
  const noise = {
    white: noiseBuffer(ctx, 4, 'white', rnd),
    pink: noiseBuffer(ctx, 5, 'pink', rnd),
    brown: noiseBuffer(ctx, 6, 'brown', rnd),
  };
  // Separate pools: a burst of effects can never cut off the score.
  const musicPool = new VoicePool(ctx, light ? 52 : 120);
  const sfxPool = new VoicePool(ctx, light ? 18 : 40);
  const ambPool = new VoicePool(ctx, light ? 10 : 24);
  const orch = createOrchestra(ctx, mixer, musicPool, bank, noise, makeRng(seed + 1));
  const music = createConductor(ctx, orch, mixer, makeRng(seed + 2));
  const tools = { bank, harmony: music.harmony, light };
  const sfx = createSfx(ctx, mixer, sfxPool, noise, makeRng(seed + 3), tools);
  const melody = createMelodyPlayer(ctx, mixer, ambPool);
  const ambience = createAmbience(ctx, mixer, ambPool, noise, makeRng(seed + 4), tools);
  const pools = [musicPool, sfxPool, ambPool];
  orch.setLow(light);
  let swept = 0;

  return {
    ctx, mixer, music, sfx, ambience, melody, orch, bank,
    tick(horizon) {
      const now = ctx.currentTime;
      music.tick(now, horizon);
      ambience.tick(now, horizon);
      if (now - swept > 2) {
        swept = now;
        for (const p of pools) p.sweep(now);
      }
    },
    setCalm(on) { music.setCalm(on); sfx.setCalm(on); },
    stats: () => ({
      ...music.info(),
      ambience: ambience.info(),
      voices: pools.reduce((n, p) => n + p.live.size, 0),
      transientNodes: pools.reduce((n, p) => n + p.nodeCount(), 0),
      created: pools.reduce((n, p) => n + p.created, 0),
      stolen: pools.reduce((n, p) => n + p.stolen, 0),
    }),
    dispose() { ambience.dispose(); for (const p of pools) p.freeAll(); },
  };
}
