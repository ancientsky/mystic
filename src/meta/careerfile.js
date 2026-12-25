// The service record as a file: { format: 'mystic.career', version, meta }. Reading one never trusts it: size limit, plain JSON without prototype
// keys, a known format, and then the same normalize() and migrations that stored careers go through.
import { safeParse, isObject } from '../core/safejson.js';
import { META_VERSION, normalize } from './schema.js';

export const CAREER_FORMAT = 'mystic.career'; export const MAX_CAREER_CHARS = 1024 * 1024;
export const exportCareer = (meta) => JSON.stringify({ format: CAREER_FORMAT, version: META_VERSION, meta: normalize(meta) });
/** → a complete, bounded career. Throws an Error whose `code` is 'too_large' | 'not_json' | 'forbidden_key' | 'format' | 'newer' | 'empty'. */
export function importCareer(text) {
  const bad = (code) => Object.assign(new Error(code), { code }); if (typeof text !== 'string') throw bad('not_json'); if (text.length > MAX_CAREER_CHARS) throw bad('too_large');
  const o = safeParse(text, { maxChars: MAX_CAREER_CHARS, maxDepth: 12 }); if (!isObject(o) || o.format !== CAREER_FORMAT || !isObject(o.meta)) throw bad('format'); if (!(Number(o.version) >= 1)) throw bad('format'); if (o.version > META_VERSION) throw bad('newer');
  const m = normalize(o.meta); if (!m.runs.length && !m.cases.length && !m.xp && !m.totals.runs) throw bad('empty'); return m;
}
