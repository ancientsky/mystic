// Which synthesised parts the light profile plays from frozen buffers. See prerender.js.
export const BAKED = {
  // from/to/step: midi · len: seconds · vel: loudness at which it was recorded · curve: how level follows velocity
  choir: { from: 48, to: 80, step: 4, len: 7.4, vel: 0.7, curve: 1.3, rel: 1.2 },
  pulse: { from: 26, to: 62, step: 4, len: 0.4, vel: 0.7, curve: 1, rel: 0.03 },
};
