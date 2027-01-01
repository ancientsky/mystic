// Issues #34 and #35: one spelling and one name for our own institutions, in every language.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const src = new URL('../src/', import.meta.url);
const lines = readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.js')).flatMap((f) => readFileSync(new URL(f.replaceAll('\\', '/'), src), 'utf8').split('\n').map((l, i) => [`${f}:${i + 1}`, l]));
const hits = (re, but = /$^/) => lines.filter(([, l]) => re.test(l) && !but.test(l)).map(([at]) => at);

test('British spelling: command centre, regional centre; names and titles of others stay as they are registered', () => {
  assert.deepEqual(hits(/(command|regional|assessment|control|medical|health|treatment|operations|call|data) center/i, /Regional Centers|regional Centers for Health Development|Diseases Control Research Center|National Wildlife Health Center/), []);
  assert.deepEqual(hits(/regional control centre/i), [], 'the glossary says regional centre');
});

test('Japanese has one name for the regional centres', () => { assert.deepEqual(hits(/地域センター|区管センター/), []); });

test('本土病例 is a local case, not a domestic one', () => {
  assert.deepEqual(lines.filter(([, l]) => /本土/.test(l) && /domestic (case|cluster|hepatitis|dengue)/i.test(l)).map(([at]) => at), []);
});
