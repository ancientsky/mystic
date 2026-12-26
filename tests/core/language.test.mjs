// Text rules across the whole tree: no silent English fallback, no stale languages, one spelling of 台.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setLang, t } from '../../src/i18n/index.js';
import { commanderLabel } from '../../src/ui/screens/catalog.js';
import { isT, text } from '../../src/ui/kit/dom.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const files = (dir, re) => readdirSync(join(ROOT, dir), { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && re.test(e.name)).map((e) => join(e.parentPath, e.name).slice(ROOT.length).replaceAll('\\', '/')).sort();
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const DOMAINS = ['ui', 'hud', 'sim', 'events', 'cine', 'meta', 'codex'];
const dict = async (lang) => Object.assign({}, ...(await Promise.all(DOMAINS.map(async (d) => (await import(`../../src/i18n/locales/${lang}/${d}.js`)).default))));

test('static keys never fall back to English at run time', async () => {
  const en = await dict('en');
  for (const lang of ['zh-TW', 'ja']) {
    const own = await dict(lang); setLang(lang); const bad = [];
    for (const k of Object.keys(en)) {
      if (own[k] === undefined || t(k) !== own[k]) bad.push(`${k}: falls back`);
      // An English sentence pasted into another language passes a key check. Names, codes and units do not count as sentences.
      else if (own[k] === en[k] && !k.startsWith('ui.settings.sample.') && /[a-z]{3,}(\s+[a-z']+){2,}/.test(own[k])) bad.push(`${k}: untranslated "${own[k].slice(0, 60)}"`);
    }
    assert.deepEqual(bad, [], lang);
  }
  setLang('zh-TW');
});

test('every ui.* key written in the code exists', async () => {
  const en = await dict('en'); const bad = [];
  for (const f of files('src', /\.js$/)) if (!f.startsWith('src/i18n/')) for (const m of read(f).matchAll(/\b(?:T|t|hasKey)\(\s*'(ui\.[\w.-]+)'/g)) if (!(m[1] in en) && m[1] !== 'ui.key') bad.push(`${f}: ${m[1]}`);
  assert.deepEqual(bad, []);
});

test('the default commander name is shown in the current language, whatever an older save stored', () => {
  for (const stored of ['', undefined, 'Incident Commander', '指揮官']) { const l = commanderLabel(stored); assert.ok(isT(l)); setLang('en'); assert.equal(text(l), 'Incident Commander'); setLang('ja'); assert.equal(text(l), '指揮官'); }
  assert.equal(commanderLabel('Lin'), 'Lin'); setLang('zh-TW');
  assert.doesNotMatch(read('src/ui/screens/newgame.js'), /commander: [^,]*commanderPh/, 'the placeholder must not be saved as a name');
});

test('Traditional Chinese text writes 台, not 臺', (ctx) => {
  // Files of other owners that still have it, with their counts. The numbers may only go down; remove a line at zero.
  const PENDING = {};
  const bad = []; const left = [];
  for (const f of [...files('src', /\.js$/), ...files('assets/geo', /\.json$/), 'index.html', 'manifest.webmanifest']) {
    const n = read(f).split('臺').length - 1; if (!n) continue;
    if (n > (PENDING[f] ?? 0)) bad.push(`${f}: ${n}`); else left.push(`${f}: ${n}`);
  }
  if (left.length) ctx.diagnostic(`still to fix: ${left.join(', ')}`);
  assert.deepEqual(bad, []);
});
