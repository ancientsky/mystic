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

// uBlock Origin 的 badware 清單會擋 github.io 上詐騙頁常用的檔名。src/core/fullscreen.js 曾被擋，整個遊戲因此打不開（v0.5.6 改名）。
// 規則來源：uBlockOrigin/uAssets filters/badware.txt，例如 ||github.io/*/fullscreen.js。
const BLOCKED_FILE = /(^|\/)(fullscreen|fulls|flscn|esc|text_tel|before|invoke|beep|ai2|al1|(ads?|adv|advert|advertisement|banner|popup|popunder|analytics|tracker|tracking|beacon)([-_.][\w-]*)?)\.(js|mp3|wav|css)$/i;
test('no file name is on the block list of a content filter', () => {
  assert.match('src/core/fullscreen.js', BLOCKED_FILE);
  assert.deepEqual(['src', 'styles', 'vendor', 'assets', 'update'].flatMap((d) => walk(d, /./)).filter((f) => BLOCKED_FILE.test(f)), []);
});
