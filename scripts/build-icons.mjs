// Draws the app icons (assets/icons/*.png) from the emblem and the wordmark. Needs Playwright (any install on NODE_PATH).
// Usage: NODE_PATH=$(npm root -g) node scripts/build-icons.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../', import.meta.url); const b64 = (p) => readFileSync(new URL(p, root)).toString('base64');
const emblem = `data:image/svg+xml;base64,${b64('favicon.svg')}`; const font = `data:font/woff2;base64,${b64('assets/fonts/orbitron-latin-700-normal.woff2')}`;
/** Content stays inside `safe` of the width: 0.8 is the circle every launcher mask keeps. */
const page = (size, safe) => `<style>@font-face{font-family:O;src:url(${font})}*{margin:0}body{width:${size}px;height:${size}px;display:grid;place-content:center;justify-items:center;gap:${size * 0.035}px;background:radial-gradient(circle at 50% 38%,#12345c,#071022 58%,#05080f)}
img{width:${size * safe * 0.66}px;height:auto;border-radius:50%}b{font:700 ${size * safe * 0.155}px O;letter-spacing:.1em;margin-right:-.1em;color:#eaf8ff}</style><img src="${emblem}"><b>MYSTIC</b>`;
const browser = await chromium.launch();
for (const [name, size, safe] of [['icon-192', 192, 0.98], ['icon-512', 512, 0.98], ['icon-maskable-192', 192, 0.76], ['icon-maskable-512', 512, 0.76], ['apple-touch-icon', 180, 0.92]]) {
  const p = await browser.newPage({ viewport: { width: size, height: size } }); await p.setContent(page(size, safe)); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: new URL(`assets/icons/${name}.png`, root).pathname }); await p.close();
}
await browser.close();
