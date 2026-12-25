// Meme mode: an opt-in, plainly labelled, non-canon way to play. The rule changes come from the events pack
// (`MEME_MUTATOR` in src/data/events); without that descriptor the mode is simply not offered. A meme run is recognised by
// its seed (`MEME-…`, or the day's seed on a meme daily), so the mark survives saves, replays and exports.
import { h } from '../ui/kit/dom.js';
import { cssColor } from '../ui/kit/chart.js';
import { t, fmtNum } from '../i18n/index.js';
import { download } from './share.js';

const BAD = new Set(['__proto__', 'constructor', 'prototype']);
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
/** Deep merge of plain data; arrays are joined without duplicates, prototype keys are dropped. */
export function mergeConfig(a, b) {
  const out = { ...a }; if (!isObj(b)) return out;
  for (const k of Object.keys(b)) { if (BAD.has(k)) continue; const v = b[k]; out[k] = Array.isArray(v) && Array.isArray(a?.[k]) ? [...new Set([...a[k], ...v])] : isObj(v) ? mergeConfig(isObj(a?.[k]) ? a[k] : {}, v) : v; }
  return out;
}
/** Accept only what we understand: { id, nameKey?, descKey?, config, extraEvents? }. The pack's own `withMemeMode(config)` is preferred when it exists. */
export function readMutator(mod) {
  const d = mod?.MEME_MUTATOR; if (!isObj(d) || typeof d.id !== 'string') return null; const config = d.config ?? d.configChanges ?? d.changes;
  const apply = typeof mod.withMemeMode === 'function' ? mod.withMemeMode : (c) => ({ ...mergeConfig(c, config), ...(Array.isArray(d.extraEvents) ? { extraEvents: [...(Array.isArray(c.extraEvents) ? c.extraEvents : Array.isArray(mod.GLOBAL_EVENTS) ? mod.GLOBAL_EVENTS : []), ...d.extraEvents] } : {}) });
  return isObj(config) ? { id: d.id, apply, nameKey: typeof d.nameKey === 'string' ? d.nameKey : null, descKey: typeof d.descKey === 'string' ? d.descKey : null, config } : null;
}
/** 1 April, and the 15th of each month while the mangoes are in season. UTC, like every daily. */
export const isMemeDay = (iso) => /^\d{4}-(04-01|0[5-8]-15)$/.test(iso ?? '');
const DAILY = /^DAILY-(\d{4})(\d{2})(\d{2})$/;
export const isMemeSeed = (seed) => /^MEME-/.test(seed ?? '') || (() => { const m = DAILY.exec(seed ?? ''); return !!m && isMemeDay(`${m[1]}-${m[2]}-${m[3]}`); })();
export const isDailySeed = (seed) => DAILY.test(seed ?? '');
/** Config for a new operation: unchanged unless this is a meme run (chosen now, replayed, or the day's own). */
export function memeConfig(config, { on, mutator, rnd = Math.random } = {}) {
  if (!mutator || !isObj(config) || config.campaign) return config;
  let seed = config.seed; const daily = isDailySeed(seed);
  if (!isMemeSeed(seed)) { if (!on || daily || (config.mode ?? 'global') !== 'global') return config; seed = `MEME-${String(seed || Math.floor(rnd() * 0xffffffff).toString(36).toUpperCase()).slice(0, 40)}`; }
  return { ...mutator.apply(config), seed };
}

// ---- the picture ----------------------------------------------------------------------------------------------------
const hash = (s) => { let x = 2166136261; for (const c of String(s)) x = Math.imul(x ^ c.charCodeAt(0), 16777619); return x >>> 0; };
export const HEADLINES = 10;
/** A headline about the office and the fruit. Numbers come from the run; nothing the player typed can reach it, and deaths never do. */
export function headlineFor(s, turn = 0) {
  const won = !!s?.won; const days = Math.max(1, Math.round(s?.days ?? 1)); const score = Math.max(0, Math.min(100, Math.round(s?.score ?? 0)));
  const pool = Array.from({ length: HEADLINES }, (_, i) => i + 1).filter((i) => (i === 3 ? won : i === 5 ? s?.stats?.actions >= 5 : i === 7 ? score < 100 : true));
  const key = `meta.meme.h${pool[(hash(`${s?.config?.seed}:${days}`) + turn) % pool.length]}`;
  return { key, params: { days: fmtNum(days), orders: fmtNum(Math.max(1, s?.stats?.actions ?? 1)), score: fmtNum(score), next: fmtNum(Math.min(100, score + 1)), cups: fmtNum(Math.round(days * 2.4) + 1) } };
}
const isCjk = (s) => /[\u3040-\u30ff\u3400-\u9fff]/.test(s);
/** Greedy line breaking that never starts a line with closing punctuation. */
export function wrapText(measure, s, max) {
  const units = isCjk(s) ? s.match(/[A-Za-z0-9.,:%'’-]+\s?|[\s\S][、。，．！？」』）：；…ー]*/g) ?? [] : s.split(/(?<=\s)/); const out = []; let line = '';
  for (const u of units) { if (line && measure((line + u).trimEnd()) > max) { out.push(line.trim()); line = u; } else line += u; }
  if (line.trim()) out.push(line.trim()); return out;
}
function pineapple(g, x, y, k) {
  g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round';
  g.fillStyle = '#3fae6a'; for (const [a, len] of [[-1.05, 74], [1.05, 74], [-0.62, 104], [0.62, 104], [-0.26, 124], [0.26, 124], [0, 136]]) { g.save(); g.translate(0, -84); g.rotate(a); g.beginPath(); g.moveTo(-15, 8); g.quadraticCurveTo(-13, -len * 0.55, 0, -len); g.quadraticCurveTo(13, -len * 0.55, 15, 8); g.closePath(); g.fill(); g.restore(); }
  g.beginPath(); g.ellipse(0, 10, 82, 106, 0, 0, 7); g.fillStyle = '#f0ae2e'; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(130,72,10,.55)'; g.lineWidth = 4; for (let i = -9; i < 10; i++) { g.beginPath(); g.moveTo(i * 27 - 130, -120); g.lineTo(i * 27 + 130, 140); g.moveTo(i * 27 + 130, -120); g.lineTo(i * 27 - 130, 140); g.stroke(); } g.restore();
  g.fillStyle = '#1c1206'; g.beginPath(); g.arc(-26, -4, 9, 0, 7); g.arc(26, -4, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-23, -7, 3, 0, 7); g.arc(29, -7, 3, 0, 7); g.fill(); g.strokeStyle = '#1c1206'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, 30); g.lineTo(14, 30); g.stroke();
  g.strokeStyle = '#d9e8f5'; g.lineWidth = 9; g.beginPath(); g.arc(0, -8, 90, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); g.fillStyle = '#d9e8f5'; g.fillRect(-100, -26, 22, 44); g.fillRect(78, -26, 22, 44); g.lineWidth = 5; g.beginPath(); g.moveTo(-90, 18); g.quadraticCurveTo(-84, 58, -34, 56); g.stroke(); g.beginPath(); g.arc(-32, 56, 7, 0, 7); g.fill(); g.restore();
}
function mango(g, x, y, k, flip = 1) { // a kidney with a beak, blushing on one side; not an orange
  g.save(); g.translate(x, y); g.scale(k * flip, k); g.rotate(-0.42); const c = g.createLinearGradient(-90, 40, 80, -60); c.addColorStop(0, '#ffcf4a'); c.addColorStop(0.5, '#f9a03a'); c.addColorStop(0.8, '#e2583a'); c.addColorStop(1, '#b93a3f'); g.fillStyle = c;
  g.beginPath(); g.moveTo(62, -58); g.bezierCurveTo(112, -40, 108, 26, 58, 52); g.bezierCurveTo(8, 78, -66, 74, -104, 46); g.bezierCurveTo(-122, 34, -116, 22, -98, 18); g.bezierCurveTo(-66, 6, -58, -22, -26, -46); g.bezierCurveTo(2, -66, 40, -68, 62, -58); g.fill();
  g.fillStyle = 'rgba(255,245,200,.35)'; g.beginPath(); g.ellipse(-8, -24, 30, 10, -0.5, 0, 7); g.fill(); g.strokeStyle = '#5b4020'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(66, -56); g.lineTo(78, -80); g.stroke(); g.fillStyle = '#3fae6a'; g.beginPath(); g.ellipse(48, -88, 38, 12, 0.25, 0, 7); g.fill(); g.restore();
}

/** Paint the 1080×1080 picture. */
export function paintMeme(canvas, { headline, kicker, note }) {
  const W = 1080; canvas.width = W; canvas.height = W; const g = canvas.getContext('2d'); const ui = cssColor('--font-ui') || 'sans-serif';
  const bg = g.createLinearGradient(0, 0, 0, W); bg.addColorStop(0, '#0b1626'); bg.addColorStop(1, '#04060b'); g.fillStyle = bg; g.fillRect(0, 0, W, W);
  g.save(); g.beginPath(); g.rect(0, 96, W, 492); g.clip(); g.fillStyle = '#13233b'; g.fillRect(0, 96, W, 492); // the scene: a very serious press conference
  g.strokeStyle = 'rgba(79,216,255,.22)'; g.lineWidth = 2; for (let r = 90; r < 700; r += 66) { g.beginPath(); g.arc(540, 640, r, Math.PI, 0); g.stroke(); } for (let i = 0; i <= 12; i++) { const a = Math.PI + (i / 12) * Math.PI; g.beginPath(); g.moveTo(540, 640); g.lineTo(540 + 700 * Math.cos(a), 640 + 700 * Math.sin(a)); g.stroke(); }
  mango(g, 218, 430, 1.05); mango(g, 868, 440, 0.92, -1); pineapple(g, 540, 360, 1.12);
  g.fillStyle = '#26415f'; g.fillRect(330, 486, 420, 110); g.fillStyle = '#35587d'; g.fillRect(310, 470, 460, 22); g.fillStyle = '#4fd8ff'; g.font = '700 34px Orbitron, sans-serif'; g.textAlign = 'center'; g.fillText('MYSTIC', 540, 552); g.strokeStyle = '#8fa6bd'; g.lineWidth = 6; for (const x of [404, 676]) { g.beginPath(); g.moveTo(x, 470); g.lineTo(x + (x < 540 ? 26 : -26), 424); g.stroke(); g.beginPath(); g.arc(x + (x < 540 ? 28 : -28), 418, 11, 0, 7); g.fillStyle = '#8fa6bd'; g.fill(); } g.restore();
  g.fillStyle = '#ff4d5e'; g.fillRect(0, 588, W, 66); g.fillStyle = '#fff'; g.font = `700 34px ${ui}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(kicker, 54, 622, 970);
  let size = 66; let lines; do { g.font = `700 ${size}px ${ui}`; lines = wrapText((x) => g.measureText(x).width, headline, W - 108); size -= 4; } while (lines.length * size * 1.34 > 292 && size > 30);
  const wide = (x) => g.measureText(x).width; const clause = headline.match(/^(.{4,}?[，、；;:：]|.{4,}?」)\s*(.{4,})$/); // break where a reader would pause, or else into even lines
  if (lines.length === 2 && clause && wide(clause[1]) <= W - 108 && wide(clause[2]) <= W - 108) lines = [clause[1], clause[2]];
  else { let lo = W * 0.4; let hi = W - 108; const n = lines.length; while (hi - lo > 8) { const mid = (lo + hi) / 2; if (wrapText(wide, headline, mid).length > n) lo = mid; else hi = mid; } lines = wrapText(wide, headline, hi); }
  const step = (size + 4) * 1.32; g.fillStyle = '#eef6fd'; let y = 654 + (316 - lines.length * step) / 2 + step / 2; for (const l of lines) { g.fillText(l, 54, y); y += step; }
  g.fillStyle = '#8fa6bd'; g.font = `500 25px ${ui}`; g.fillText(note, 54, 1034, 760); g.textAlign = 'right'; g.fillStyle = '#4fd8ff'; g.font = '700 26px Orbitron, sans-serif'; g.fillText('MYSTIC', W - 54, 1034); g.fillStyle = 'rgba(160,200,235,.25)'; g.fillRect(54, 992, W - 108, 1.5);
  g.fillStyle = '#eef6fd'; g.textAlign = 'left'; g.font = `600 26px ${ui}`; g.fillText(t('meta.meme.live'), 54, 50); g.beginPath(); g.arc(W - 66, 48, 10, 0, 7); g.fillStyle = '#ff4d5e'; g.fill();
  return canvas;
}
export async function drawMeme(canvas, s, turn = 0) {
  await Promise.all(['700 50px Rajdhani', '500 26px Rajdhani', '700 30px Orbitron'].map((f) => document.fonts?.load(f))).catch(() => {});
  const { key, params } = headlineFor(s, turn); return paintMeme(canvas, { headline: t(key, params), kicker: t('meta.meme.kicker'), note: t('meta.meme.note') });
}
export async function saveMeme(canvas, days) { const blob = await new Promise((r) => { canvas.toBlob(r, 'image/png'); }); if (!blob) throw new Error('png'); download(blob, `mystic-headline-day${Math.round(days) || 0}.png`); }
export const memeBadge = () => h('span', { class: 'm-meme-badge' }, t('meta.meme.badge'));
