// Which CJK characters does the game show in each language? Shared by build-fonts.mjs and the coverage test.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const HAN = /[\u3400-\u9fff\uf900-\ufaff]|[\u{20000}-\u{2ffff}]/u; const KANA = /[\u3041-\u309f\u30a1-\u30ff]/;
/** Characters the bundled CJK faces are responsible for: CJK symbols, kana, ideographs, full-width forms. */
export const isCjk = (c) => { const o = c.codePointAt(0); return (o >= 0x3000 && o <= 0x30ff) || (o >= 0x3400 && o <= 0x9fff) || (o >= 0xf900 && o <= 0xfaff) || (o >= 0xff00 && o <= 0xffef) || (o >= 0x20000 && o <= 0x2ffff); };
const LITERAL = /(?:\b(zh|ja|en)['"]?\s*:\s*)?('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;

export function* sources(root) {
  for (const e of readdirSync(join(root, 'src'), { recursive: true, withFileTypes: true })) if (e.isFile() && e.name.endsWith('.js')) yield join(e.parentPath, e.name).slice(root.length).replace(/^[\\/]/, '').replaceAll('\\', '/');
}

/** → { zh: Map(char → number of strings that use it), ja: Map(…) }. Locale files go by folder; content packs by `zh:` / `ja:` keys or by position in (zh, en, ja) helpers. */
export function collect(root) {
  const zh = new Map(); const ja = new Map();
  const add = (map, s) => { for (const c of new Set(s)) if (isCjk(c)) map.set(c, (map.get(c) ?? 0) + 1); };
  for (const file of sources(root)) {
    const locale = /locales\/(zh-TW|en|ja)\//.exec(file)?.[1]; if (locale === 'en') continue;
    const code = readFileSync(join(root, file), 'utf8'); let prev = null;
    for (const m of code.matchAll(LITERAL)) {
      const s = m[2]; if (!s) continue; // a comment
      const next = prev && code.slice(prev.end, m.index).trim() === ',' ? prev : null; prev = { s, end: m.index + m[0].length };
      if (!HAN.test(s) && !KANA.test(s) && ![...s].some(isCjk)) continue;
      if (locale === 'zh-TW' || m[1] === 'zh') add(zh, s);
      else if (locale === 'ja' || m[1] === 'ja' || KANA.test(s)) add(ja, s);
      else if (next && !HAN.test(next.s) && /[a-z]/i.test(next.s) && next.s.includes(' ')) add(ja, s); // the slot after the English text
      else add(zh, s);
    }
  }
  return { zh, ja };
}
