// One-liners for quiet moments: real epidemiology and ops-room wisdom, in turn. `app.meta.tip()` hands out the next one.
import { t } from '../i18n/index.js';
export const TRUE_TIPS = Array.from({ length: 16 }, (_, i) => `meta.tip.e${i + 1}`);
export const ROOM_TIPS = Array.from({ length: 18 }, (_, i) => `meta.tip.o${i + 1}`);
export const MEME_TIPS = Array.from({ length: 6 }, (_, i) => `meta.tip.m${i + 1}`);

const shuffle = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** createTips({ rnd, meme }) → next() → { key, kind: 'fact' | 'room' | 'meme' }. Facts and jokes alternate; nothing repeats until its list is used up. */
export function createTips({ rnd = Math.random, meme = () => false } = {}) {
  const decks = { fact: [], room: [], meme: [] }; const source = { fact: TRUE_TIPS, room: ROOM_TIPS, meme: MEME_TIPS }; let n = 0;
  return () => { const kind = n++ % 2 === 0 ? 'fact' : meme() && n % 4 === 0 ? 'meme' : 'room'; if (!decks[kind].length) decks[kind] = shuffle(source[kind], rnd); return { key: decks[kind].pop(), kind }; };
}
export const tipText = (tip) => t(tip.key);
