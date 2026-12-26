import assert from 'node:assert/strict';
import test from 'node:test';
import { createWatchdog, latencyFor, pickProfile, PROFILES } from '../../src/audio/profile.js';
import { VoicePool } from '../../src/audio/voice.js';
import { MELODIES, melodySchedule } from '../../src/audio/melodies.js';

const env = ({ coarse = false, cores = 8, memory = 8, mobile } = {}) => ({
  navigator: { hardwareConcurrency: cores, deviceMemory: memory, ...(mobile === undefined ? {} : { userAgentData: { mobile } }) },
  matchMedia: () => ({ matches: coarse }),
});

test('phones get the light profile and a big buffer, however many cores they have', () => {
  assert.equal(pickProfile('auto', env({ coarse: true })).profile.name, 'light');
  assert.equal(pickProfile('auto', env({ mobile: true, cores: 9 })).profile.name, 'light');
  assert.equal(pickProfile('auto', env({ cores: 4 })).profile.name, 'light');
  assert.equal(pickProfile('auto', env()).profile.name, 'high');
  assert.equal(pickProfile('auto', env(), true).profile.name, 'light', 'after dropouts');
  assert.equal(pickProfile('high', env({ coarse: true }), true).profile.name, 'high', 'the player decides');
  assert.equal(pickProfile('low', env()).profile, pickProfile('light', env()).profile);
  assert.equal(latencyFor(PROFILES.light, env()), 'playback');
  assert.equal(latencyFor(PROFILES.high, env({ coarse: true })), 'playback');
  assert.equal(latencyFor(PROFILES.high, env()), 'interactive');
  assert.ok(PROFILES.light.horizon >= 0.5 && PROFILES.high.horizon >= 0.2);
});

test('watchdog: quiet while clocks agree, speaks up after two bad windows, forgives one and any pause', () => {
  const run = (rate, dog = createWatchdog(), from = 0, secs = 30, under = () => 0) => {
    for (let t = from; t < from + secs; t += 0.04) if (dog.sample(t, t * rate, under(t))) return t;
    return null;
  };
  assert.equal(run(1), null);
  assert.equal(run(1.0005), null, 'ordinary clock drift');
  assert.ok(run(0.9) < 10);
  assert.ok(run(1, undefined, 0, 30, (t) => Math.floor(t * 2)) < 10, 'reported dropouts');
  const dog = createWatchdog();
  dog.sample(0, 0); assert.equal(dog.sample(5, 4), false, 'one bad window');
  dog.reset(); assert.equal(dog.sample(500, 4.1), false, 'a hidden tab is not a dropout');
  assert.equal(run(1, dog, 500, 30), null);
});

test('voice limit counts what sounds at that moment and takes the voice nearest its end', () => {
  const param = () => ({ value: 1, log: [], setTargetAtTime(v, t) { this.log.push(t); } });
  const ctx = { currentTime: 0, createGain: () => ({ gain: param(), connect() {}, disconnect() {} }) };
  const pool = new VoicePool(ctx, 2);
  const note = (at, end) => { pool.at = at; const v = pool.voice(); v.end = end; return v; };
  const a = note(0, 1);
  const b = note(0, 5);
  note(1.2, 6);                       // a is over by then
  assert.equal(pool.stolen, 0);
  note(1.3, 7);
  assert.equal(pool.stolen, 1);
  assert.ok(b.yielded && !a.yielded);
  assert.deepEqual(b.out.gain.log, [1.3], 'it plays on until the new note arrives');
});

test('the second tune fills its bars', () => {
  const { events, seconds } = melodySchedule(MELODIES.maidensPrayer.notes, 60);
  assert.ok(Math.abs(seconds - 15) < 0.05, `${seconds}`); // four bars of four, less the last rest
  assert.ok(events.every((e) => e.m >= 60 && e.m <= 92));
  assert.equal(events[5].m, 91);
});
