// Album cover: a record for a moon, an epidemic curve for a skyline, one window still lit. node cover.mjs <out.png>
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node-tools/')('playwright');
const ROOT = new URL('../..', import.meta.url).pathname.replace(/\/$/, '');
let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
const W = 1500; let o = '';
const stars = Array.from({ length: 170 }, () => `<circle cx="${rnd() * W}" cy="${rnd() * 900}" r="${0.5 + rnd() * 1.3}" fill="#dfeaff" opacity="${0.15 + rnd() * 0.55}"/>`).join('');
const cx = 750, cy = 560, R = 372; let g = '';
for (let r = 142; r < R - 6; r += 3.1) { const gap = [198, 262, 318].some((q) => Math.abs(r - q) < 3.4); g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${gap ? '#0b0d14' : '#c9cfdd'}" stroke-width="${gap ? 3 : 0.9}" opacity="${gap ? 0.9 : 0.1 + rnd() * 0.16}"/>`; }
// skyline: bars of an epidemic curve
const n = 34, bw = W / n; const curve = (i) => { const x = (i - 12.5) / 5.2; return Math.exp(-x * x / (x < 0 ? 0.9 : 3.4)); };
const back = Array.from({ length: n * 2 }, (_, i) => { const h = 90 + curve(i / 2 + 1.5) * 330 + rnd() * 50; return `<rect x="${i * bw / 2}" y="${1500 - h - 130}" width="${bw / 2 + 1}" height="${h + 130}" fill="#141d33"/>`; }).join('');
let front = ''; let lit = '';
for (let i = 0; i < n; i++) {
  const h = 120 + curve(i) * 400 + rnd() * 26; const y = 1500 - h; front += `<rect x="${i * bw}" y="${y}" width="${bw - 3}" height="${h}" fill="#070b15"/>`;
  if (rnd() < 0.3) front += `<rect x="${i * bw + 10}" y="${y - 16}" width="16" height="16" fill="#070b15"/>`;
  if (rnd() < 0.22) front += `<rect x="${i * bw + 28}" y="${y - 34}" width="2.4" height="34" fill="#070b15"/>`;
  for (let wy = y + 16; wy < 1488; wy += 21) for (let k = 0; k < 3; k++) front += `<rect x="${i * bw + 6 + k * 11.6}" y="${wy}" width="7" height="11" fill="#1a2742" opacity="${0.35 + rnd() * 0.4}"/>`;
  if (i === 20) { const x = i * bw + 17.6, wy = y + 16 + 63; lit = `<circle cx="${x + 3.5}" cy="${wy + 5}" r="110" fill="url(#lamp)"/><rect x="${x - 14}" y="${wy - 3}" width="32" height="16" fill="#ffd58a"/>`; }
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 1500" width="1500" height="1500"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060914"/><stop offset=".55" stop-color="#101a34"/><stop offset=".82" stop-color="#28304d"/><stop offset="1" stop-color="#4a3f4f"/></linearGradient>
<radialGradient id="halo"><stop offset=".55" stop-color="#9db4e8" stop-opacity=".3"/><stop offset="1" stop-color="#9db4e8" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop offset="0" stop-color="#ffc56b" stop-opacity=".6"/><stop offset="1" stop-color="#ffc56b" stop-opacity="0"/></radialGradient>
<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".46" stop-color="#dfe8ff" stop-opacity=".26"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
<radialGradient id="label"><stop offset="0" stop-color="#ffe3ac"/><stop offset="1" stop-color="#e9a24a"/></radialGradient>
<linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070e" stop-opacity="0"/><stop offset="1" stop-color="#05070e" stop-opacity=".9"/></linearGradient></defs>
<rect width="1500" height="1500" fill="url(#sky)"/>${stars}<circle cx="${cx}" cy="${cy}" r="640" fill="url(#halo)"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="#0c0e15"/>${g}<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#sheen)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#dbe6ff" stroke-width="2.4" opacity=".7"/>
<circle cx="${cx}" cy="${cy}" r="132" fill="url(#label)"/><g stroke="#3a2410" stroke-linecap="round"><g stroke-width="3" opacity=".55">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${cx + 108 * Math.sin(a)} ${cy - 108 * Math.cos(a)}L${cx + 120 * Math.sin(a)} ${cy - 120 * Math.cos(a)}"/>`; }).join('')}</g><path d="M${cx} ${cy}V${cy - 92}" stroke-width="5"/><path d="M${cx} ${cy}H${cx + 62}" stroke-width="8"/></g><circle cx="${cx}" cy="${cy}" r="11" fill="#0c0e15"/>
${back}${front}${lit}<rect y="1180" width="1500" height="320" fill="url(#foot)"/>
</svg>`;
const html = `<!doctype html><style>@font-face{font-family:TC;src:url(file://${ROOT}/assets/fonts/mystic-serif-tc-core.woff2)}@font-face{font-family:TC2;src:url(file://${ROOT}/assets/fonts/mystic-serif-tc-rest.woff2)}@font-face{font-family:Raj;src:url(file://${ROOT}/assets/fonts/RAJ)}
body{margin:0;width:1500px;height:1500px;position:relative;background:#000;overflow:hidden}svg{display:block}.t{position:absolute;left:0;right:0;text-align:center;color:#f4ecdc}.a{top:52px;font:700 88px TC,TC2,serif;letter-spacing:.34em;text-indent:.34em}.b{bottom:92px;font:600 47px Raj,sans-serif;letter-spacing:.5em;text-indent:.5em}.c{bottom:48px;font:500 25px Raj,sans-serif;letter-spacing:.3em;text-indent:.3em;color:#b9c4da}</style>
${svg}<div class="t a">夜班電台</div><div class="t b">NIGHT SHIFT RADIO</div><div class="t c">MUSIC FROM OUTBREAK COMMAND</div>`;
import { writeFileSync, readdirSync } from 'node:fs';
const raj = readdirSync(`${ROOT}/assets/fonts`).find((f) => /^raj.*700.*woff2/i.test(f)); console.log(raj);
writeFileSync('/tmp/cover.html', html.replace('RAJ', raj));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1500, height: 1500 }, deviceScaleFactor: 2 });
await p.goto('file:///tmp/cover.html'); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: process.argv[2] }); await b.close();
