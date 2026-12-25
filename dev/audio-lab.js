// Measurement helpers for the audition page: live meters, offline render, WAV export.

const biquad = (x, b0, b1, b2, a1, a2) => {
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
};
/** ITU-R BS.1770 K-weighting for any sample rate. */
export function kWeight(x, fs) {
  let K = Math.tan((Math.PI * 1681.974450955533) / fs);
  let Q = 0.7071752369554196;
  const Vh = 10 ** (3.999843853973347 / 20);
  const Vb = Vh ** 0.4996667741545416;
  let a0 = 1 + K / Q + K * K;
  const y = biquad(x, (Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0);
  K = Math.tan((Math.PI * 38.13547087602444) / fs);
  Q = 0.5003270373238773;
  a0 = 1 + K / Q + K * K;
  return biquad(y, 1, -2, 1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0);
}
const lufs = (e) => -0.691 + 10 * Math.log10(e + 1e-12);
const mean = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const gated = (blocks) => {
  const m = blocks.filter((e) => lufs(e) > -70);
  const gate = lufs(mean(m)) - 10;
  return lufs(mean(m.filter((e) => lufs(e) > gate)));
};

export function analyse(buf) {
  const fs = buf.sampleRate;
  const raw = [0, 1].map((c) => buf.getChannelData(c));
  const k = raw.map((d) => kWeight(d, fs));
  const windows = (sec, hop) => {
    const n = Math.floor(sec * fs);
    const out = [];
    for (let s = 0; s + n <= k[0].length; s += Math.floor(hop * fs)) {
      let e = 0;
      for (const c of k) for (let i = s; i < s + n; i++) e += c[i] * c[i];
      out.push(e / n);
    }
    return out;
  };
  const short = windows(3, 1).map(lufs).filter((v) => v > -70);
  const sorted = short.filter((v) => v > lufs(mean(windows(3, 1))) - 20).sort((a, b) => a - b);
  const at = (p) => sorted[Math.floor(p * (sorted.length - 1))] ?? -70;
  let peak = 0, e = 0, lr = 0, ll = 0, rr = 0;
  const [l, r] = raw;
  for (let i = 0; i < l.length; i++) {
    peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
    e += l[i] ** 2 + r[i] ** 2; lr += l[i] * r[i]; ll += l[i] ** 2; rr += r[i] ** 2;
  }
  const dB = (x) => 20 * Math.log10(x + 1e-9);
  return { integrated: gated(windows(0.4, 0.1)), range: at(0.95) - at(0.1), peak: dB(peak), crest: dB(peak) - dB(Math.sqrt(e / 2 / l.length)), correlation: lr / Math.sqrt(ll * rr || 1), arc: short };
}

export function toWav(buf) {
  const n = buf.length;
  const v = new DataView(new ArrayBuffer(44 + n * 4));
  const text = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  text(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); text(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true);
  v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * 4, true);
  v.setUint16(32, 4, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, n * 4, true);
  const [l, r] = [buf.getChannelData(0), buf.getChannelData(1)];
  for (let i = 0; i < n; i++) {
    v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l[i])) * 32767, true);
    v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, r[i])) * 32767, true);
  }
  return new Blob([v.buffer], { type: 'audio/wav' });
}

/** Render `seconds` of an engine offline. setup(engine) runs once at the start. */
export async function renderOffline(createEngine, seconds, setup, options) {
  const fs = 44100;
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * fs), fs);
  const engine = createEngine(ctx, options);
  engine.mixer.setVolumes({ master: 1, music: 1, sfx: 1, voice: 1 });
  setup(engine);
  for (let t = 0.02; t < seconds - 0.1; t += 0.1) ctx.suspend(t).then(() => { engine.tick(0.3); ctx.resume(); });
  const t0 = performance.now();
  const buffer = await ctx.startRendering();
  return { buffer, cpu: (performance.now() - t0) / seconds / 10, log: engine.music.log ?? [] };
}

/** Live K-weighted meter fed from any node. */
export function createMeter(node) {
  const ctx = node.context;
  const shelf = ctx.createBiquadFilter();
  shelf.type = 'highshelf'; shelf.frequency.value = 1500; shelf.gain.value = 4;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = -6;
  const split = ctx.createChannelSplitter(2);
  node.connect(shelf); shelf.connect(hp); hp.connect(split);
  const taps = [0, 1].map((i) => { const a = ctx.createAnalyser(); a.fftSize = 16384; split.connect(a, i); return a; });
  const data = new Float32Array(16384);
  let blocks = [];
  let peak = 0;
  return {
    read() {
      let e = 0;
      for (const a of taps) {
        a.getFloatTimeDomainData(data);
        let s = 0;
        for (const x of data) { s += x * x; peak = Math.max(peak, Math.abs(x)); }
        e += s / data.length;
      }
      blocks.push(e);
      if (blocks.length > 36000) blocks.shift();
      return { momentary: lufs(e), short: lufs(mean(blocks.slice(-12))), integrated: gated(blocks), peak: 20 * Math.log10(peak + 1e-9) };
    },
    reset() { blocks = []; peak = 0; },
  };
}
