// Freezes the synthesised parts (choir, pulse) and the busiest effects into buffers once, offline, so that
// the light profile plays one buffer instead of dozens (for some effects, hundreds) of oscillators and filters.

import { BAKED } from './baked.js';
import { createOrchestra } from './orchestra.js';
import { RECIPES } from './sfx.js';
import { createKit } from './synth.js';
import { makeRng, noiseBuffer } from './util.js';
import { VoicePool } from './voice.js';

/** Effects of 100 nodes and more. `alert.cbs` stays live: it differs with the crowd. */
export const FROZEN_SFX = ['notify.swarm', 'phone.buzz', 'projector', 'fax', 'teleprinter', 'static'];
const RATE = 24000; // nothing in these two lives above 12 kHz

export async function bake(bank, { Offline = globalThis.OfflineAudioContext } = {}) {
  if (!Offline || !bank) return;
  for (const [name, s] of Object.entries(BAKED)) {
    if (bank.get(`baked.${name}`)) continue;
    const zones = [];
    let at = 0;
    for (let m = s.from; m <= s.to; m += s.step) { zones.push({ m, start: at, len: s.len }); at += s.len + 0.1; }
    const ctx = new Offline(1, Math.ceil(at * RATE), RATE);
    const dead = ctx.createGain(); // reverb sends go nowhere: the room is added when it is played
    const mixer = { inputs: { music: ctx.destination, stage: dead, hall: dead, delay: dead } };
    const orch = createOrchestra(ctx, mixer, new VoicePool(ctx, 999), bank, {}, makeRng(11), { flat: true });
    for (const z of zones) orch.play(name, z.m, z.start, name === 'choir' ? s.len - s.rel - 1.1 : 0.3, s.vel);
    const buffer = await ctx.startRendering();
    bank.put(`baked.${name}`, { name, buffer, zones });
  }
  await bank.want('glock', true); // the teleprinter's bell
  const scratch = new Offline(1, 1, 32000);
  const noise = Object.fromEntries(['white', 'pink', 'brown'].map((c) => [c, noiseBuffer(scratch, 3, c, makeRng(5))]));
  for (const name of FROZEN_SFX) {
    if (bank.get(`baked.${name}`)) continue;
    const { ctx: dry, voice } = perform(name, new Offline(2, 1, 32000), bank, noise);
    const length = Math.ceil((voice.end + 0.02) * dry.sampleRate);
    const buffer = await perform(name, new Offline(2, length, 32000), bank, noise).ctx.startRendering();
    bank.put(`baked.${name}`, { name, buffer, zones: [] });
  }
}

function perform(name, ctx, bank, noise) {
  const voice = new VoicePool(ctx, 99).voice(ctx.destination);
  RECIPES[name](createKit(voice, noise, makeRng(7), 0, voice.out, 1, { bank }), {});
  return { ctx, voice };
}
