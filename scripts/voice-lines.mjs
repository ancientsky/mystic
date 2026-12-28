// Lists what the main cutscenes say aloud, line by line, exactly as the game passes it to the voice.
// Usage: node scripts/voice-lines.mjs [--missing] > lines.json     { lang: [{ key, text }] }
import { t, setLang } from '../src/i18n/index.js';
import { splitProse } from '../src/cine/timeline.js';
import { ENDINGS } from '../src/sim/index.js';
import zh from '../src/i18n/locales/zh-TW/cine.js';
import sim from '../src/i18n/locales/zh-TW/sim.js';
import { lineKey } from '../src/audio/recorded.js';
import { LINES } from '../src/audio/recorded-lines.js';

export const LANGS = ['zh-TW', 'en', 'ja'];
const SPOKEN = [/^cine\.(intro|open\.\w+|post\.\w+|set\.\w+|ppl\.\w+|ms\.\w+|abroad\.act)\.\d+$/, /^cine\.brief\.(\w+\.(open|known|unknown|mission)|handover)$/, /^cine\.hq\.\w+$/, /^cine\.end\.[\w.]+\.(1|2|z)$/, /^cine\.epi\.[\w.-]+\.(1|z)$/,
  /^cine\.abroad\.(est|way)\.(?!k$)\w+$/, /^cine\.act\.(route|didnt|end\.\w+)$/, /^cine\.rec\.say\.\w+$/];

/** Lines with a slot ({country}, {n}) cannot be recorded: the browser's voice reads them. */
export function voiceLines(lang) {
  setLang(lang); const out = new Map(); const add = (key, text) => { if (!/\{/.test(text) && !out.has(text)) out.set(text, key); };
  for (const k of Object.keys(zh)) if (SPOKEN.some((re) => re.test(k))) add(k, t(k));
  for (const [id, e] of Object.entries(ENDINGS)) { const p = e.epilogueKey ?? e.epilogue; for (const s of splitProse(typeof p === 'string' ? t(p) : p?.[lang])) add(`epilogue.${id}`, s); }
  for (const k of Object.keys(sim)) if (/^sim\.coda\.\w+$/.test(k)) for (const s of splitProse(t(k).replace(/^(CODA\.|尾聲。|終章。)\s*/, ''))) add(k, s);
  add(`ui.settings.sample.${lang}`, t(`ui.settings.sample.${lang}`));
  return [...out].map(([text, key]) => ({ key, text }));
}
if (process.argv[1]?.endsWith('voice-lines.mjs')) {
  const missing = process.argv.includes('--missing'); const have = (lang) => new Set((LINES[lang] ?? '').split(' ').map((e) => e.slice(0, 10)));
  console.log(JSON.stringify(Object.fromEntries(LANGS.map((l) => { const h = have(l); return [l, voiceLines(l).filter((x) => !missing || !h.has(lineKey(x.text)))]; })), null, 1));
}
