// Issues #31 and #32: words that had slipped into the Japanese text, and a place name lost in translation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const src = new URL('../src/', import.meta.url);
const files = readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(new URL(f.replaceAll('\\', '/'), src), 'utf8')]);
const strings = files.flatMap(([f, s]) => [...s.matchAll(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g)].map((m) => [f, m[0]])).filter(([, t]) => /[\u3041-\u30ff]/.test(t));

test('Japanese text writes 万華, and does not use 招集力', () => {
  assert.ok(strings.length > 5000);
  assert.deepEqual(strings.filter(([, t]) => /萬華|招集力/.test(t)), []);
});

test('the theatre has one Japanese name in the menu and on its page', () => {
  const pick = (f, k) => readFileSync(new URL(`i18n/locales/ja/${f}.js`, src), 'utf8').match(new RegExp(`['"]${k.replaceAll('.', '\\.')}['"]: ['"]([^'"]+)`))[1];
  assert.equal(pick('hud', 'hud.menu.theatre'), '劇場'); assert.equal(pick('meta', 'meta.title.theatre'), '劇場'); assert.equal(pick('meta', 'meta.tab.theatre'), '劇場');
});

test('the colleague in The Missing Tuesdays names the district in all three languages', () => {
  const s = files.find(([f]) => f.endsWith('missing-tuesdays.js'))[1];
  for (const w of ['萬華啦。', 'Wanhua. Tuesday', '万華だよ。']) assert.ok(s.includes(w), w);
});
