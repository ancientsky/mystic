// Last step of assembling the site: writes the hashed file list into sw.js and the build id into index.html.
// Usage: node scripts/build-sw.mjs <site directory>
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/** media: big or language-bound files that are cached when first used, or in the background once the game is running. */
export const isMedia = (p) => /^assets\/(audio|soundtrack|textures)\//.test(p) || /^assets\/fonts\/mystic-serif-/.test(p);
const UNUSED = /^assets\/textures\/(earth-blue-marble\.jpg|earth-night\.jpg|earth-topology\.png|earth-water\.png|earth_clouds_1024\.png)$/; // see docs/ASSETS.md
const SKIP = /(^|\/)\.|^sw\.js$|^assets\/icons\/og\.jpg$|\.md$|^dev\/|^update\/|^assets\/soundtrack\/.*\.(mp3|zip)$|^assets\/voice\//; // update/ must reach devices with an old version; dev/ holds demo pages, the soundtrack and the narration are large: they are never precached (sw.js keeps narration once heard)
const hash = (data) => createHash('sha256').update(data).digest('hex').slice(0, 32);

export function listFiles(site) {
  const files = { shell: {}, media: {} };
  for (const e of readdirSync(site, { recursive: true, withFileTypes: true })) {
    if (!e.isFile()) continue; const p = relative(site, join(e.parentPath, e.name)).split(sep).join('/');
    if (!SKIP.test(p) && !UNUSED.test(p)) files[isMedia(p) ? 'media' : 'shell'][p] = hash(readFileSync(join(site, p)));
  }
  const sort = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)));
  return { shell: sort(files.shell), media: sort(files.media) };
}
/** Every module the site imports must be in the site. A copy step once dropped src/cine/scripts/, and the films were missing for days. */
export function missingImports(site) {
  const bad = [];
  for (const e of readdirSync(site, { recursive: true, withFileTypes: true })) {
    if (!e.isFile() || !e.name.endsWith('.js')) continue; const f = join(e.parentPath, e.name);
    for (const m of readFileSync(f, 'utf8').replace(/^\s*(\*|\/\/).*$/gm, '').matchAll(/(?:^|[;\s(])(?:from\s*|import\s*\(?\s*)['"](\.{1,2}\/[^'"\n]+)['"]/g)) if (!existsSync(join(e.parentPath, m[1]))) bad.push(`${relative(site, f)} -> ${m[1]}`);
  }
  return bad;
}
export function buildSw(site) {
  const lost = missingImports(site); if (lost.length) throw new Error(`imported files are missing from the site:\n${lost.join('\n')}`);
  const once = (s, a, b) => { if (s.split(a).length !== 2) throw new Error(`"${a}" must occur exactly once`); return s.replace(a, () => b); };
  const page = join(site, 'index.html'); const worker = join(site, 'sw.js'); const code = readFileSync(worker, 'utf8');
  const build = hash(JSON.stringify(listFiles(site)) + code).slice(0, 12);
  writeFileSync(page, once(readFileSync(page, 'utf8'), '<meta name="build" content="dev">', `<meta name="build" content="${build}">`));
  const files = { build, ...listFiles(site) };
  writeFileSync(worker, once(code, '/*__FILES__*/ null', JSON.stringify(files)));
  return files;
}
if (process.argv[1]?.endsWith('build-sw.mjs')) {
  const site = process.argv[2]; if (!site) { console.error('usage: build-sw.mjs <site directory>'); process.exit(2); }
  const f = buildSw(site); console.log(`build ${f.build}: ${Object.keys(f.shell).length} shell files, ${Object.keys(f.media).length} media files`);
}
