// UI sound hook: components call uiSound(); the app connects it to audio.sfx.
let sink = null;
export function setUiSound(fn) { sink = fn; }
export function uiSound(name) { try { sink?.(name); } catch { /* sound must never break the UI */ } }
