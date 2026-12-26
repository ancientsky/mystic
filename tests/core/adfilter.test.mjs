// 廣告過濾器（EasyList 等）會用 class / id 名稱藏元素。顧問卡曾用 `.adv-text`，在開著過濾器的手機上只剩圖示與關閉鈕。
import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs'; import { join } from 'node:path';
const ROOT = new URL('../../', import.meta.url).pathname;
const walk = (d, re) => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name), re) : re.test(e.name) ? [join(d, e.name)] : []));
const AD_LIKE = /^(ads?|adv|adverts?|advertisement|advertorial|sponsor(ed|s)?|adbox|adsense|dfp|gpt-ad)(-|_|$)|(-|_)(ads?|adv|advert|sponsor(ed)?)(-|_|$)/i;

test('no class name looks like an advertisement to a content filter', () => {
  const bad = [];
  for (const f of walk('styles', /\.css$/)) for (const m of readFileSync(join(ROOT, f), 'utf8').matchAll(/\.(-?[A-Za-z][\w-]*)(?=[^{}]*\{)/g)) if (AD_LIKE.test(m[1])) bad.push(`${f}: .${m[1]}`);
  for (const f of [...walk('src', /\.js$/), 'index.html']) for (const m of readFileSync(join(ROOT, f), 'utf8').matchAll(/(?:class|className|id)\s*[:=]\s*(['"`])([^'"`]*)\1/g)) for (const c of m[2].split(/\s+/)) if (AD_LIKE.test(c)) bad.push(`${f}: ${c}`);
  assert.deepEqual([...new Set(bad)], []);
});
