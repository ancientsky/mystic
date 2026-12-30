// Repository-wide security rules (docs/SECURITY.md) and hostile-save fuzzing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStorage, StorageError } from '../../src/core/storage.js';
import { checksum, pack } from '../../src/core/pack.js';
import { cleanCampaign, cleanCommander, packSave, unpackSave } from '../../src/game/save.js';
import { createPwa, isSlowConnection } from '../../src/core/pwa.js';
import { resolveQuality } from '../../src/core/settings.js';
import { missingImports, buildSw } from '../../scripts/build-sw.mjs';
import { collect } from '../../scripts/font-text.mjs';
import { shim } from './helpers.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const walk = (dir, re) => readdirSync(join(ROOT, dir), { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && re.test(e.name)).map((e) => join(e.parentPath, e.name).slice(ROOT.length).replaceAll('\\', '/'));
const noComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;{}(,])\/\/[^\n]*/g, '$1');

test('no code injects markup, evaluates strings or leaves the origin', () => {
  const RULES = [
    [/\.(innerHTML|outerHTML|srcdoc)\s*\+?=/, 'markup injection'], [/\b(insertAdjacentHTML|createContextualFragment|setHTMLUnsafe|parseFromString)\s*\(/, 'markup injection'], [/document\.write(ln)?\s*\(/, 'document.write'],
    [/(^|[^.\w])eval\s*\(/, 'eval'], [/\bnew\s+Function\b|[^.\w]Function\s*\(/, 'Function constructor'], [/\bset(Timeout|Interval)\s*\(\s*['"`]/, 'string timer'], [/javascript:/i, 'javascript: URL'],
    [/setAttribute\(\s*['"](on|style)/, 'inline handler or style'], [/\b(fetch|import|WebSocket|EventSource|sendBeacon|importScripts)\s*\(\s*['"`](https?:|wss?:|\/\/)/, 'request to another origin'], [/XMLHttpRequest|document\.cookie/, 'unused API'],
  ];
  const bad = [];
  for (const f of [...walk('src', /\.m?js$/), ...walk('dev', /\.m?js$/), ...walk('update', /\.js$/), 'sw.js']) { const s = noComments(read(f)); for (const [re, what] of RULES) if (re.test(s)) bad.push(`${f}: ${what}: ${re.exec(s)[0]}`); }
  for (const f of ['index.html', 'update/index.html', ...walk('dev', /\.html$/)]) {
    const s = read(f); if (/\son\w+\s*=|\sstyle\s*=|<style|<iframe|(src|href)="(https?:)?\/\//i.test(s)) bad.push(`${f}: inline code, style or foreign resource`);
    if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(s)) bad.push(`${f}: inline script`); if (!/Content-Security-Policy/.test(s)) bad.push(`${f}: no CSP`);
  }
  for (const f of walk('styles', /\.css$/)) if (/@import|url\(\s*['"]?(https?:)?\/\//.test(read(f))) bad.push(`${f}: foreign resource`);
  // The game takes no input from its address. Only dev pages do, and they are not deployed.
  for (const f of walk('src', /\.js$/)) if (/location\.(search|hash)|URLSearchParams/.test(noComments(read(f)))) bad.push(`${f}: reads URL parameters`);
  assert.deepEqual(bad, []);
  // Of dev/, only the audio demo is published. It is copied after the worker's file list is made, so it stays on the network.
  const yml = read('.github/workflows/pages.yml'); assert.match(yml, /--exclude='\/dev'/);
  // An exclude without a leading slash matches at any depth: 'scripts' once took src/cine/scripts/ off the site.
  for (const m of yml.matchAll(/--exclude='([^']+)'/g)) assert.ok(m[1].startsWith('/') || ['.*', 'node_modules'].includes(m[1]), `exclude ${m[1]} is not anchored`);
  const copied = [...yml.matchAll(/^.*\bdev\/.*$/gm)].map((m) => m[0]).join(' '); for (const m of copied.matchAll(/(?<!_site\/)\bdev\/([\w.-]+)/g)) assert.match(m[1], /^audio-/, 'a dev page other than the audio demo is published');
});

test('the page policy is strict', () => {
  const csp = /Content-Security-Policy" content="([^"]+)"/.exec(read('index.html'))[1]; const d = Object.fromEntries(csp.split(';').map((x) => { const [k, ...v] = x.trim().split(' '); return [k, v.join(' ')]; }));
  assert.equal(d['default-src'], "'self'"); assert.equal(d['script-src'], "'self'"); assert.equal(d['style-src'], "'self'"); assert.equal(d['connect-src'], "'self'"); assert.equal(d['worker-src'], "'self'"); assert.equal(d['media-src'], "'self'");
  for (const k of ['object-src', 'base-uri', 'form-action', 'frame-src']) assert.equal(d[k], "'none'", k);
  assert.equal(d['require-trusted-types-for'], "'script'"); assert.equal(d['trusted-types'], 'mystic-sw');
  assert.doesNotMatch(csp, /unsafe|\*|https?:/);
});

test('third-party files are inventoried and the engine bundle is the recorded one', () => {
  const doc = read('docs/ASSETS.md');
  assert.ok(doc.includes(createHash('sha256').update(readFileSync(join(ROOT, 'vendor/three.bundle.js'))).digest('hex')), 'vendor hash');
  assert.deepEqual(walk('vendor', /./), ['vendor/three.bundle.js']);
  assert.deepEqual(walk('assets', /./).filter((f) => !/^assets\/(audio|voice\/[\w-]+)\/\w+\.mp3$/.test(f) && !doc.includes(`\`${f.split('/').pop()}\``)), []);
});

test('the supply chain is pinned: actions by commit, packages by hash, no install scripts', () => {
  const yml = read('.github/workflows/pages.yml'); const uses = [...yml.matchAll(/uses:\s*(\S+)(.*)/g)]; assert.ok(uses.length >= 5);
  for (const [, ref, note] of uses) { assert.match(ref, /^actions\/[\w-]+@[0-9a-f]{40}$/, ref); assert.match(note, /# v\d/, `${ref}: say which version it is`); }
  assert.match(yml, /persist-credentials: false/); assert.doesNotMatch(yml, /pull_request_target|\$\{\{\s*github\.(event|head_ref)/);
  assert.match(yml, /--exclude='\.\*'/, 'dot files must not be published');
  assert.match(read('.npmrc'), /^ignore-scripts=true$/m);
  const lock = JSON.parse(read('package-lock.json')); const pkg = JSON.parse(read('package.json')); assert.equal(pkg.dependencies, undefined, 'the site has no installed run-time packages');
  for (const [name, p] of Object.entries(lock.packages)) if (name) { assert.match(p.resolved ?? '', /^https:\/\/registry\.npmjs\.org\//, name); assert.match(p.integrity ?? '', /^sha512-/, name); }
  assert.ok(read('docs/ASSETS.md').includes(`| ${lock.packages['node_modules/three'].version} | MIT`), 'the recorded version of three.js');
});

test('h() and svg() refuse handlers, inline styles, markup and foreign or script URLs', async () => {
  const saved = globalThis.document; const attrs = {}; const el = () => ({ setAttribute: (k, v) => { attrs[k] = v; }, removeAttribute() {}, append() {}, style: {}, dataset: {} });
  globalThis.document = { createElement: el, createElementNS: el, createTextNode: () => ({}) };
  try {
    const { h, svg } = await import('../../src/ui/kit/dom.js');
    for (const tag of ['script', 'SCRIPT', 'iframe', 'object', 'embed', 'base', 'link', 'meta', 'style']) assert.throws(() => h(tag), tag);
    for (const tag of ['script', 'foreignObject', 'animate', 'set']) assert.throws(() => svg(tag), tag);
    for (const k of ['onclick', 'ONERROR', 'STYLE', 'srcdoc', 'srcDoc', 'innerHTML', 'outerHTML']) assert.throws(() => h('a', { [k]: 'x' }), k);
    for (const u of ['javascript:alert(1)', ' javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', '//evil.example/x', '/\\evil.example', 'http://evil.example', 'data:text/html,<b>', 'data:image/svg+xml;base64,AA', 'vbscript:x', 'file:///etc/passwd']) for (const k of ['href', 'src', 'HREF', 'xlink:href', 'formaction']) assert.throws(() => h('a', { [k]: u }), `${k}=${u}`);
    for (const u of ['./a.mp3', '../a', '/mystic/', '#top', 'assets/a.png', 'https://www.who.int/', 'blob:x', 'data:image/png;base64,AA']) assert.doesNotThrow(() => h('a', { href: u }), u);
  } finally { if (saved === undefined) delete globalThis.document; else globalThis.document = saved; }
});

test('narration never carries the player\'s name', () => {
  // No text template has a slot for it, and only these modules handle it at all.
  for (const f of walk('src/i18n', /\.js$/)) assert.doesNotMatch(read(f), /\{(commander|player|playerName)\}/i, f);
  const OK = /^src\/(main|core\/storage|core\/profile|game\/(index|save|campaign)|ui\/screens\/(title|newgame|saves|catalog)|ui\/campaign\/select|meta\/\w+|ui\/hud\/\w+)\.js$/;
  const users = walk('src', /\.js$/).filter((f) => !f.startsWith('src/i18n/') && /(\.|get\(')commander\b/.test(noComments(read(f))));
  assert.deepEqual(users.filter((f) => !OK.test(f)), []);
  for (const f of users) assert.doesNotMatch(noComments(read(f)), /\b(say|speak)\([^;\n]*commander/, f);
});

/* ---------- Fuzzing ---------- */
let seed = 20261225; const rnd = (n) => { seed = (Math.imul(seed, 48271) >>> 0) % 2147483647; return seed % n; };
const EVIL = ['<img src=x onerror=alert(1)>', '"><script>alert(1)</script>', 'javascript:alert(1)', '\u202egnp.exe', '\u0000\u001b[31m', '{commander}', '${1}', '𠮷'.repeat(5000), '__proto__', 'constructor', '../../etc', '%00', 'NaN'];
const JUNK = [null, true, -1, 1e308, 0.1, '', [], {}, [[[]]], ...EVIL];
const file = (doc) => new Blob([typeof doc === 'string' ? doc : JSON.stringify(doc)]);
/** An export file with a correct checksum, whatever is inside: the checksum is no defence against its author. */
const signed = (meta, payload, over = {}) => { const text = typeof payload === 'string' ? payload : JSON.stringify(payload); return { format: 'mystic-save', v: 1, savedAt: 5, kind: typeof payload === 'string' ? 'text' : 'json', meta, checksum: checksum(`${JSON.stringify(meta)}\n${text}`), body: pack(text), ...over }; };
const clean = () => { assert.equal({}.polluted, undefined); assert.deepEqual(Object.keys(Object.prototype), []); };

test('fuzz: hostile import files either load as bounded plain data or fail with a StorageError', async () => {
  const base = { scenarioId: 'x', day: 3, commander: 'Lin' };
  const good = JSON.stringify(signed(base, { a: [1, 2, 3], b: { c: 'd' } })); let accepted = 0; let refused = 0;
  const attempt = async (doc) => {
    const st = createStorage({ backend: shim(), now: () => 10 });
    try { const slot = await st.importSave(file(doc)); accepted++; const s = st.readSave(slot); assert.ok(JSON.stringify(s.meta).length < 82_000); for (const v of Object.values(s.meta)) assert.ok(['string', 'number', 'boolean'].includes(typeof v)); assert.doesNotMatch(s.meta.commander ?? '', /[\u0000-\u001f\u202e]/); } catch (e) { refused++; assert.ok(e instanceof StorageError, `${e?.stack}`); }
    clean();
  };
  for (let i = 0; i < 400; i++) { // damaged bytes
    let s = good; for (let k = rnd(4) + 1; k--;) { const at = rnd(s.length); s = s.slice(0, at) + [String.fromCharCode(rnd(0xffff)), '', '{', '"', s.slice(at, at + rnd(40))][rnd(5)] + s.slice(at + rnd(3)); }
    await attempt(s);
  }
  assert.ok(refused > 300);
  for (let i = 0; i < 300; i++) { // well-formed envelopes around hostile fields
    const meta = { ...base }; for (let k = rnd(4) + 1; k--;) meta[['commander', 'label', 'thumbnail', 'day', 'seed', 'campaign', 'daily', EVIL[rnd(EVIL.length - 5)]][rnd(8)]] = JUNK[rnd(JUNK.length)];
    await attempt(signed(meta, { x: JUNK[rnd(JUNK.length)] }, rnd(3) ? {} : { [['v', 'savedAt', 'kind', 'body', 'meta'][rnd(5)]]: JUNK[rnd(JUNK.length)] }));
  }
  assert.ok(accepted > 50, `${accepted}`);
  for (const text of ['{"__proto__":{"polluted":1}}', '{"a":{"constructor":{"prototype":{"polluted":1}}}}', '['.repeat(200) + ']'.repeat(200)]) for (const kind of ['json', 'text']) {
    const st = createStorage({ backend: shim() }); await assert.rejects(st.importSave(file(signed(base, text, { kind }))), StorageError); clean();
  }
  const bomb = signed(base, 'x'.repeat(24_000_001)); assert.ok(JSON.stringify(bomb).length < 1e6); // a small file that would unpack to a huge one
  await assert.rejects(createStorage({ backend: shim() }).importSave(file(bomb)), (e) => e.code === 'too_large');
  await assert.rejects(createStorage({ backend: shim() }).importSave(file(signed(base, 'x', { body: 'zzzzzz:5:abc' }))), StorageError);
});

test('fuzz: game envelopes and campaign blocks', () => {
  const env = () => JSON.parse(JSON.stringify(packSave({ simText: '{"mystic-sim":1}', config: { commander: 'Lin' }, ui: {}, log: [], campaign: { id: 'unknown', options: { a: 1 }, state: { day: 2, list: [1] }, marks: {} } })));
  const paths = (o, p = []) => (o && typeof o === 'object' ? Object.keys(o).flatMap((k) => [[...p, k], ...paths(o[k], [...p, k])]) : []);
  let refused = 0;
  for (const path of paths(env())) for (const junk of JUNK) {
    const e = env(); let o = e; for (const k of path.slice(0, -1)) o = o[k]; o[path.at(-1)] = junk;
    try { const u = unpackSave(e); assert.ok([...u.config.commander].length <= 24); assert.equal(typeof u.simText, 'string'); } catch (err) { refused++; assert.equal(err.code, 'sim.save.invalid', `${path}: ${err.stack}`); }
    clean();
  }
  assert.ok(refused > 20);
  const evil = JSON.parse('{"id":"unknown","state":{"__proto__":{"polluted":1}}}');
  for (const c of [evil, { id: '../x' }, { id: 'unknown', state: 'x'.repeat(400_001) }, { id: 'unknown', state: { f() {} } }, { id: 'unknown', state: new Date() }, 7, []]) assert.equal(cleanCampaign(c), null);
  let deep = {}; for (let i = 0; i < 100; i++) deep = { deep }; assert.equal(cleanCampaign({ id: 'unknown', state: deep }), null);
  const loop = {}; loop.loop = loop; assert.equal(cleanCampaign({ id: 'unknown', state: loop }), null);
  for (const s of EVIL) { const c = cleanCommander(s); assert.ok([...c].length <= 24); assert.doesNotMatch(c, /[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/); }
  clean();
});

/* ---------- Offline and fonts ---------- */
test('the service worker build lists every file with its hash and refuses to run twice', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mystic-site-'));
  try {
    for (const f of ['index.html', 'sw.js']) cpSync(join(ROOT, f), join(dir, f)); mkdirSync(join(dir, 'assets/audio'), { recursive: true }); writeFileSync(join(dir, 'assets/audio/a.mp3'), 'x'); mkdirSync(join(dir, 'dev')); writeFileSync(join(dir, 'dev/audio-demo.html'), 'x'); writeFileSync(join(dir, '.nojekyll'), ''); mkdirSync(join(dir, 'update')); writeFileSync(join(dir, 'update/index.html'), 'x'); // never in the list: it rescues devices with an old version
    const files = buildSw(dir); assert.deepEqual(Object.keys(files.shell), ['index.html']); assert.deepEqual(Object.keys(files.media), ['assets/audio/a.mp3']);
    const html = readFileSync(join(dir, 'index.html')); assert.equal(files.shell['index.html'], createHash('sha256').update(html).digest('hex').slice(0, 32)); assert.ok(html.includes(`content="${files.build}"`));
    assert.match(readFileSync(join(dir, 'sw.js'), 'utf8'), new RegExp(`const FILES = \\{"build":"${files.build}"`)); assert.throws(() => buildSw(dir));
    writeFileSync(join(dir, 'a.js'), "import { b } from './scripts/b.js';\nconst c = () => import('./a.js');\n"); assert.deepEqual(missingImports(dir), ['a.js -> ./scripts/b.js']); assert.deepEqual(missingImports(join(ROOT, 'src')), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('no worker in development; slow connections start light', async () => {
  let calls = 0; const nav = { serviceWorker: { register: () => { calls++; } } };
  await createPwa({ nav, win: {}, build: 'dev' }).start(); await createPwa({ nav, win: {}, build: undefined }).start(); assert.equal(calls, 0);
  assert.equal(isSlowConnection({}), false); assert.equal(isSlowConnection({ connection: { effectiveType: '4g' } }), false);
  for (const connection of [{ saveData: true }, { effectiveType: '3g' }]) { assert.equal(isSlowConnection({ connection }), true); assert.equal(resolveQuality('auto', { connection }), 'low'); assert.equal(resolveQuality('ultra', { connection }), 'ultra'); }
});

test('a returning player gets a new version at launch without asking; in a game it waits', async () => {
  const run = async (swap, can) => {
    const w = { state: 'installed', postMessage: (m, [port]) => { sent.push(m.type); port.postMessage({ ok: true }); } }; const sent = []; let updates = 0; let offers = 0; let reloads = 0; let change;
    const reg = { waiting: null, installing: null, addEventListener() {}, update: async () => { updates++; } };
    const nav = { serviceWorker: { controller: {}, register: async () => reg, addEventListener: (_, f) => { change = f; }, ready: new Promise(() => {}) } };
    const timer = globalThis.setInterval; globalThis.setInterval = () => 0; const p = createPwa({ nav, win: { location: { reload: () => { reloads++; } } }, build: 'x', canSwap: () => swap, canUpdate: () => can, onUpdate: () => { offers++; } });
    try { await p.early(); await p.early(); } finally { globalThis.setInterval = timer; }
    assert.equal(updates, 1, 'the launch looks for a new version'); reg.waiting = w; p.check(); await new Promise((ok) => setTimeout(ok, 20)); change(); return { sent, offers, reloads };
  };
  assert.deepEqual(await run(true, false), { sent: ['update'], offers: 0, reloads: 1 });
  assert.deepEqual(await run(false, true), { sent: [], offers: 1, reloads: 0 }); assert.deepEqual(await run(false, false), { sent: [], offers: 0, reloads: 0 });
  let used = 0; await createPwa({ nav: { serviceWorker: { controller: null, register: async () => { used++; } } }, win: {}, build: 'x' }).early(); assert.equal(used, 0, 'a first visit loads the game first');
});

test('the version on the title is the version of the package', () => {
  const { version } = JSON.parse(read('package.json')); assert.ok(read('src/main.js').includes(`VERSION = '${version}'`)); assert.equal(JSON.parse(read('package-lock.json')).version, version);
});

test('the bundled CJK faces cover the text (run `npm run build:fonts` after adding a lot of it)', (ctx) => {
  const css = read('styles/fonts-cjk.css'); const used = collect(ROOT);
  for (const [lang, family] of [['zh', 'Mystic Serif TC'], ['ja', 'Mystic Serif JP']]) {
    const have = new Set(); for (const m of css.matchAll(/font-family: '([^']+)'[^}]*unicode-range: ([^;]+);/g)) if (m[1] === family) for (const r of m[2].split(',')) { const [a, b = a] = r.slice(2).split('-').map((x) => parseInt(x, 16)); for (let c = a; c <= b; c++) have.add(c); }
    const missing = [...used[lang].keys()].filter((c) => !have.has(c.codePointAt(0)));
    if (missing.length) ctx.diagnostic(`${family}: ${missing.length} characters fall back to a system font: ${missing.join('')}`);
    assert.ok(missing.length <= 150, `${family} lacks ${missing.length} characters: npm run build:fonts`);
  }
  assert.ok(walk('assets/fonts', /^mystic-serif/).reduce((n, f) => n + readFileSync(join(ROOT, f)).length, 0) <= 1_468_006, 'CJK font budget');
});
