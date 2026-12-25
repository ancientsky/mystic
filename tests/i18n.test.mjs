// All three languages must expose identical key sets per domain, and no empty strings.
import test from 'node:test';
import assert from 'node:assert/strict';
const LANGS = ['zh-TW', 'en', 'ja'];
const DOMAINS = ['ui', 'hud', 'sim', 'events', 'cine', 'meta', 'codex'];
for (const d of DOMAINS) {
  test(`i18n key parity: ${d}`, async () => {
    const dicts = {};
    for (const l of LANGS) dicts[l] = (await import(`../src/i18n/locales/${l}/${d}.js`)).default;
    const base = Object.keys(dicts.en).sort();
    for (const l of LANGS) {
      const keys = Object.keys(dicts[l]).sort();
      const missing = base.filter((k) => !(k in dicts[l]));
      const extra = keys.filter((k) => !(k in dicts.en));
      assert.deepEqual({ missing, extra }, { missing: [], extra: [] }, `${l}/${d}`);
      for (const k of keys) {
        assert.equal(typeof dicts[l][k], 'string', `${l}/${d}:${k}`);
        assert.ok(dicts[l][k].trim().length > 0, `empty ${l}/${d}:${k}`);
        assert.ok(k.startsWith(d + '.'), `key ${k} must start with ${d}.`);
        const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
        assert.equal(ph(dicts[l][k]), ph(dicts.en[k]), `placeholder mismatch ${l}/${d}:${k}`);
      }
    }
  });
}
