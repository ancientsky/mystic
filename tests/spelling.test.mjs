// Issues #34 and #35: Taiwan CDC's own English names, one spelling and one name for our own institutions, in every language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const src = new URL('../src/', import.meta.url);
const lines = readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.js')).flatMap((f) => readFileSync(new URL(f.replaceAll('\\', '/'), src), 'utf8').split('\n').map((l, i) => [`${f}:${i + 1}`, l]));
const hits = (re, but = /$^/) => lines.filter(([, l]) => re.test(l) && !but.test(l)).map(([at]) => at);

test('Taiwan CDC writes Center: command center and regional center, everywhere', () => {
  assert.deepEqual(hits(/(command|regional) centre/i), []);
  assert.deepEqual(hits(/\b(Taipei|Northern|Central|Southern|Pingtung|Eastern|Kaohsiung|Taichung|Tainan|Hualien) centre/), [], 'short for a Regional Center');
  assert.deepEqual(hits(/regional control cent(er|re)/i), [], 'the glossary says Regional Center');
  const text = (f) => readFileSync(new URL(f, src), 'utf8');
  assert.ok(text('data/taiwan/institutions.js').includes("'Central Epidemic Command Center (CECC)'"));
  for (const r of ['Taipei', 'Northern', 'Central', 'Southern', 'Kaohsiung–Pingtung', 'Eastern']) assert.ok(text('data/taiwan/counties.js').includes(`'${r} Regional Center'`), r);
});

test('British spelling for the rest; names and titles of others stay as they are registered', () => {
  assert.deepEqual(hits(/(assessment|control|medical|health|treatment|operations|call|data) center/i, /Diseases Control Research Center|National Wildlife Health Center/), []);
});

test('Japanese has one name for the regional centers', () => {
  assert.deepEqual(hits(/地域センター|区管センター|区管理センター|地域管制センター|地方センター|地方防疫センター/), []);
  const ja = (f, k) => text(`i18n/locales/ja/${f}.js`).split('\n').find((l) => l.includes(`"${k}"`)); const text = (f) => readFileSync(new URL(f, src), 'utf8');
  for (const f of ['cine', 'sim']) for (const l of text(`i18n/locales/zh-TW/${f}.js`).split('\n').filter((x) => x.includes('區管中心'))) { const k = l.match(/"([^"]+)"/)[1]; assert.match(ja(f, k), /区管制センター/, k); }
});

test('本土病例 is a local case, not a domestic one', () => {
  assert.deepEqual(lines.filter(([, l]) => /本土/.test(l) && /domestic (case|cluster|hepatitis|dengue)/i.test(l)).map(([at]) => at), []);
});
