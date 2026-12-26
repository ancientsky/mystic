// Voice lifetime management. Every transient sound is a Voice: a small set of
// nodes that is disconnected as a unit when its last source ends, so an
// hour-long session does not accumulate nodes.

import { soon } from './util.js';

export class Voice {
  constructor(pool) {
    this.pool = pool;
    this.ctx = pool.ctx;
    this.nodes = [];
    this.sources = [];
    this.pending = 0;
    this.end = 0;
    this.freed = false;
    this.yielded = false; // gave its place to a newer voice
    // Dedicated release stage: never touched by envelopes, so an early release
    // cannot collide with a scheduled ramp and click.
    this.out = this.gain(1);
  }

  add(node) { this.nodes.push(node); return node; }

  gain(v = 1) {
    const g = this.add(this.ctx.createGain());
    g.gain.value = v;
    return g;
  }

  filter(type, f, q = 0.7) {
    const n = this.add(this.ctx.createBiquadFilter());
    n.type = type;
    n.frequency.value = Math.min(f, this.ctx.sampleRate * 0.45);
    n.Q.value = q;
    return n;
  }

  shaper(curve) {
    const n = this.add(this.ctx.createWaveShaper());
    n.curve = curve;
    return n;
  }

  /** Stereo placement; degrades to a plain gain where StereoPanner is missing. */
  pan(p = 0) {
    if (!this.ctx.createStereoPanner) return this.gain(1);
    const n = this.add(this.ctx.createStereoPanner());
    n.pan.value = Math.max(-1, Math.min(1, p));
    return n;
  }

  osc(type, f, detune = 0) {
    const o = this.add(this.ctx.createOscillator());
    if (typeof type === 'string') o.type = type;
    else o.setPeriodicWave(type);
    o.frequency.value = f;
    o.detune.value = detune;
    try { o.detune.automationRate = 'k-rate'; } catch { /* keep the default */ }
    return o;
  }

  buffer(buf, { loop = false, rate = 1 } = {}) {
    const s = this.add(this.ctx.createBufferSource());
    s.buffer = buf;
    s.loop = loop;
    s.playbackRate.value = rate;
    return s;
  }

  play(src, t0, t1, offset) {
    this.pending++;
    this.sources.push(src);
    this.end = Math.max(this.end, t1);
    src.onended = () => { if (--this.pending <= 0) this.free(); };
    if (offset === undefined) src.start(t0);
    else src.start(t0, offset);
    src.stop(t1);
    return src;
  }

  /** Fade out from time `t` with time constant `tc` and stop early. */
  release(t, tc = 0.3) {
    if (this.freed) return;
    this.out.gain.setTargetAtTime(0, t, tc);
    const stop = t + tc * 7;
    if (stop >= this.end) return;
    this.end = stop;
    for (const s of this.sources) {
      try { s.stop(stop); } catch { /* already stopped */ }
    }
  }

  free() {
    if (this.freed) return;
    this.freed = true;
    for (const s of this.sources) s.onended = null;
    for (const n of this.nodes) n.disconnect();
    this.nodes.length = 0;
    this.sources.length = 0;
    this.pool.live.delete(this);
  }
}

export class VoicePool {
  constructor(ctx, max) {
    this.ctx = ctx;
    this.max = max;
    this.live = new Set();
    this.created = 0;
    this.stolen = 0;
    this.at = 0;
  }

  /**
   * New voice routed to the given destinations. `at` is when it will sound: only voices still sounding then count
   * against the limit, and the one with least left to say makes way at that moment, not now.
   */
  voice(...dests) {
    const now = soon(this.ctx);
    const at = Math.max(now, this.at);
    if (this.live.size >= this.max) {
      let victim = null;
      let sounding = 0;
      for (const v of this.live) {
        if (v.end <= at || v.yielded) continue;
        sounding++;
        if (!victim || v.end < victim.end) victim = v;
      }
      if (victim && sounding >= this.max) {
        victim.yielded = true;
        victim.release(at, 0.025);
        this.stolen++;
      }
    }
    const v = new Voice(this);
    this.live.add(v);
    this.created++;
    for (const d of dests) if (d) v.out.connect(d);
    return v;
  }

  /** Safety net for browsers that drop `ended` events on suspended contexts. */
  sweep(now) {
    for (const v of [...this.live]) if (v.pending <= 0 || v.end + 1 < now) v.free();
  }

  nodeCount() {
    let n = 0;
    for (const v of this.live) n += v.nodes.length;
    return n;
  }

  freeAll() { for (const v of [...this.live]) v.free(); }
}
