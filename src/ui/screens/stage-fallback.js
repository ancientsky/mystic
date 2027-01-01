// Stand-ins used when a subsystem cannot start, so the shell always works.
import { h } from '../kit/dom.js';
import { createMap2D } from './map2d.js';

/** A CSS planet behind the menus and a flat data map during play (map2d.js); implements the renderer contract. */
export function createFallbackRenderer(canvas, { places, still } = {}) {
  canvas.hidden = true;
  const map = createMap2D({ places, still });
  const el = h('div', { class: 'stage-fallback' }, h('div', { class: 'stage-planet', 'aria-hidden': 'true' }), map.el);
  canvas.after(el); map.api.setInteractive(false); map.api.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2));
  const noop = () => {}; const done = () => Promise.resolve();
  return { isFallback: true, dispose: () => { el.remove(); canvas.hidden = false; }, setQuality: noop, setSunTime: noop, setAutoRotate: noop, playShots: done, stopShots: noop, ...map.api };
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
