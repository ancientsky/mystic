// Wires the graph together for any BaseAudioContext, so the same code path runs
// live and inside an OfflineAudioContext (used by the measurements in dev/).

import { createAmbience } from './ambience.js';
import { createOrchestra } from './instruments.js';
import { createMixer } from './mixer.js';
import { createMusic } from './music.js';
import { createSfx } from './sfx.js';
import { makeRng, noiseBuffer } from './util.js';
import { VoicePool } from './voice.js';

export function createEngine(ctx, { seed = 1, bank = {} } = {}) {
  const rnd = makeRng(seed);
  const mixer = createMixer(ctx, rnd);
  const noise = {
    white: noiseBuffer(ctx, 4, 'white', rnd),
    pink: noiseBuffer(ctx, 5, 'pink', rnd),
    brown: noiseBuffer(ctx, 6, 'brown', rnd),
  };
  // Separate pools: a burst of effects can never cut off the score.
  const musicPool = new VoicePool(ctx, 110);
  const sfxPool = new VoicePool(ctx, 26);
  const orch = createOrchestra(ctx, mixer, musicPool, bank, noise, makeRng(seed + 1));
  const music = createMusic(ctx, orch, mixer, makeRng(seed + 2));
  const sfx = createSfx(ctx, mixer, sfxPool, noise, makeRng(seed + 3));
  const ambience = createAmbience(ctx, mixer, sfxPool, noise, makeRng(seed + 4));
  let swept = 0;

  return {
    ctx, mixer, music, sfx, ambience,
    tick(horizon) {
      const now = ctx.currentTime;
      music.tick(now, horizon);
      ambience.tick(now, horizon);
      if (now - swept > 2) {
        swept = now;
        musicPool.sweep(now);
        sfxPool.sweep(now);
      }
    },
    stats: () => ({
      ...music.info(),
      ambience: ambience.info(),
      voices: musicPool.live.size + sfxPool.live.size,
      transientNodes: musicPool.nodeCount() + sfxPool.nodeCount(),
      created: musicPool.created + sfxPool.created,
      stolen: musicPool.stolen + sfxPool.stolen,
    }),
    dispose() { ambience.dispose(); musicPool.freeAll(); sfxPool.freeAll(); },
  };
}
