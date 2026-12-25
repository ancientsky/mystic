// Stand-ins used when a subsystem cannot start, so the shell always works.
import { h } from '../kit/dom.js';

/** CSS planet + star map behind the menus; implements the whole renderer contract as no-ops. */
export function createFallbackRenderer(canvas) {
  canvas.hidden = true;
  const el = h('div', { class: 'stage-fallback', 'aria-hidden': 'true' }, h('div', { class: 'stage-planet' }));
  canvas.after(el);
  const noop = () => {};
  const done = () => Promise.resolve();
  return {
    isFallback: true, resize: noop, render: noop, dispose: () => { el.remove(); canvas.hidden = false; }, setQuality: noop,
    setCountryValues: noop, setActiveLayer: noop, setSelected: noop, setHighlighted: noop, setHotspots: noop, setFlights: noop,
    spawnPulse: noop, spawnTransit: ({ seconds = 0 } = {}) => new Promise((r) => { setTimeout(r, seconds * 1000); }), setMarkers: noop, setSunTime: noop,
    setAutoRotate: noop, setInteractive: noop, flyTo: done, playShots: done, stopShots: noop, on: () => noop,
    getScreenPosition: () => ({ x: 0, y: 0, visible: false }),
  };
}

export function createSilentAudio() {
  const noop = () => {};
  return {
    isFallback: true, unlock: async () => {}, setVolumes: noop, setMuted: noop, setMusicState: noop, sfx: noop, setAmbience: noop,
    speak: async () => {}, stopSpeech: noop, getVoices: () => [], setVoice: noop, setOutputMode: noop, setCalm: noop, setQuality: noop, on: () => noop, suspend: noop, resume: noop,
  };
}

export function hasWebGL2() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}
