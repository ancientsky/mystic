// Recorded narration: the lines of the main cutscenes, read by one AI voice per language. A line is found by its exact
// text, so an edited or translated line simply goes back to the browser's own voice until it is recorded again.
// Files are fetched one by one, a little ahead of the scene that needs them. See docs/AUDIO_API.md, Recorded narration.
import { LINES, FOLDER } from './recorded-lines.js';

/** 48-bit hash of a line, ten characters. Also used by scripts/build-voice.mjs to name the files. */
export function lineKey(text) {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  let a = 0xdeadbeef; let b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return ((b >>> 0) % 65536 * 2 ** 32 + (a >>> 0)).toString(36).padStart(10, '0').slice(-10);
}

/** "key+version+tenths of a second" entries, separated by spaces → Map(key → { file, seconds }) */
function parse(lang, list) {
  const map = new Map();
  for (const e of list.split(' ')) if (e) map.set(e.slice(0, 10), { file: `${FOLDER}/${lang}/${e.slice(0, 12)}.mp3`, seconds: parseInt(e.slice(12), 36) / 10 });
  return map;
}

const KEEP = 40;        // compressed lines kept in memory, about 1 MB
const PATIENCE = 3500;  // ms to wait for a line before the browser voice takes over

/** output() → { ctx, node } of the audio graph while the page may sound, or null. The context may still be waking up. */
export function createRecorded({ output, fetcher = (...a) => globalThis.fetch(...a), lines = LINES, patience = PATIENCE } = {}) {
  const maps = {}; const files = new Map(); let ahead = 0;
  const find = (lang, text) => { if (!Object.hasOwn(lines, lang)) return null; maps[lang] ??= parse(lang, lines[lang]); return maps[lang].get(lineKey(text)) ?? null; };
  function load(file) {
    let p = files.get(file);
    if (p) files.delete(file); // most recently used goes last
    else {
      p = Promise.resolve().then(() => fetcher(file)).then((r) => { if (!r.ok) throw new Error(`${file}: HTTP ${r.status}`); return r.arrayBuffer(); });
      p.catch(() => { if (files.get(file) === p) files.delete(file); });
    }
    files.set(file, p);
    if (files.size > KEEP) files.delete(files.keys().next().value);
    return p;
  }
  return {
    /** Length in seconds, 0 = not recorded. */
    seconds: (lang, text) => find(lang, text)?.seconds ?? 0,
    ready: () => !!output(),
    /** Fetch these lines in order, one at a time. A new call replaces the previous list. */
    async prepare(lang, texts) {
      const mine = ++ahead;
      for (const text of texts) { const x = find(lang, text); if (!x) continue; if (mine !== ahead) return; try { await load(x.file); } catch { return; } }
    },
    /** Play one line. onStart, then onEnd or onError, each at most once. Returns stop(). */
    play(lang, text, { onStart, onEnd, onError }) {
      let src = null; let over = false; const x = find(lang, text);
      const end = (fn) => { if (over) return; over = true; clearTimeout(timer); fn?.(); };
      const timer = setTimeout(() => end(onError), patience);
      (async () => {
        const bytes = await load(x.file); let out = output(); if (over) return; if (!out) throw new Error('no audio graph');
        if (out.ctx.state !== 'running') await out.ctx.resume(); // back from a hidden tab
        const buffer = await out.ctx.decodeAudioData(bytes.slice(0)); out = output(); if (over) return; if (!out) throw new Error('no audio graph');
        clearTimeout(timer);
        src = out.ctx.createBufferSource(); src.buffer = buffer; src.connect(out.node); src.onended = () => { src.disconnect(); end(onEnd); };
        src.start(); onStart?.();
      })().catch(() => end(onError));
      return () => { over = true; clearTimeout(timer); try { src?.stop(); } catch { /* not started */ } };
    },
  };
}
