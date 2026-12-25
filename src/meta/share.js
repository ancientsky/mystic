// Files made on the device: the share card (canvas → PNG) and the JSON run report. No network.
import { perDay } from '../cine/days.js';
import { h } from '../ui/kit/dom.js';
import { t, fmtNum, fmtCompact, getLang } from '../i18n/index.js';
import { cssColor } from '../ui/kit/chart.js';
import { plain, scName, diffName, endingTitle } from './labels.js';

const TINT = { triumphant: '#4dffb5', bittersweet: '#4fd8ff', pyrrhic: '#ffb347', grim: '#ffb347', catastrophic: '#ff4d5e' };
export function download(blob, name) {
  const url = URL.createObjectURL(blob); const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
const safeName = (s) => String(s).replace(/[^\w-]+/g, '-').slice(0, 60);
const fit = (g, s, max, size, weight, family, min = 20) => { let z = size; do { g.font = `${weight} ${z}px ${family}`; z -= 2; } while (g.measureText(s).width > max && z > min); };

/** Paint the 1200×630 card. Player-typed names are left out on purpose: a shared picture carries only the run. */
export function paintCard(canvas, app, s) {
  const W = 1200; const H = 630; canvas.width = W; canvas.height = H; const g = canvas.getContext('2d'); const ui = cssColor('--font-ui') || 'sans-serif'; const tint = TINT[s.tone] ?? '#4fd8ff';
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0b1626'); bg.addColorStop(0.6, '#05080f'); bg.addColorStop(1, '#04060b'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // planet limb and the run's own curves
  g.save(); g.beginPath(); g.arc(980, 900, 560, 0, 7); const lg = g.createRadialGradient(980, 900, 500, 980, 900, 600); lg.addColorStop(0, 'rgba(79,216,255,0)'); lg.addColorStop(0.62, 'rgba(79,216,255,.30)'); lg.addColorStop(1, 'rgba(79,216,255,0)'); g.fillStyle = lg; g.arc(980, 900, 640, 0, 7); g.fill(); g.restore();
  const hist = s.history ?? {}; const a = perDay(hist, 'dth'); const b = perDay(hist, 'sDth'); const max = Math.max(1e-9, ...a, ...b);
  const curve = (arr, stroke, dash, w) => { if (arr.length < 2) return; g.beginPath(); arr.forEach((v, i) => { const x = 70 + (i / (arr.length - 1)) * (W - 140); const y = 560 - (v / max) * 170; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.setLineDash(dash); g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); g.setLineDash([]); };
  curve(b, 'rgba(180,198,216,.55)', [7, 7], 2.5); curve(a, tint, [], 4);
  g.textBaseline = 'alphabetic'; g.fillStyle = '#4fd8ff'; g.font = '700 30px Orbitron, sans-serif'; g.fillText('MYSTIC', 70, 84); g.fillStyle = '#8397ab'; g.font = `500 20px ${ui}`; g.fillText(t('meta.share.fiction'), 250, 83);
  const title = plain(endingTitle(app, s.endingId, s)); g.fillStyle = '#eaf4fc'; fit(g, title, 820, 64, 700, ui, 34); g.fillText(title, 70, 176);
  g.fillStyle = '#b4c6d8'; g.font = `500 26px ${ui}`; g.fillText(`${plain(scName(app, s.config?.scenarioId))}  ·  ${plain(diffName(app, s.config?.difficulty))}`, 70, 220, 820);
  const stats = [[t('meta.share.days'), fmtNum(s.days)], [t('meta.share.deaths'), fmtCompact(s.deaths.actual)], ...(s.livesSaved > 0 ? [[t('meta.share.saved'), fmtCompact(s.livesSaved)]] : [])];
  let x = 70; for (const [label, value] of stats) { g.fillStyle = '#8397ab'; g.font = `500 21px ${ui}`; g.fillText(label, x, 282); const lw = g.measureText(label).width; g.fillStyle = '#eaf4fc'; g.font = `700 50px ${ui}`; g.fillText(value, x, 334); x += Math.max(lw, g.measureText(value).width) + 60; }
  g.strokeStyle = tint; g.lineWidth = 5; g.strokeRect(975, 62, 150, 150); g.fillStyle = tint; g.font = `700 118px ${ui}`; g.textAlign = 'center'; g.fillText(s.grade, 1050, 178); g.textAlign = 'left';
  g.fillStyle = '#8397ab'; g.font = '400 18px "JetBrains Mono", monospace'; g.fillText(`SEED ${s.config?.seed ?? '-'}`, 70, 600);
  return canvas;
}
export async function shareCard(app, s) {
  await Promise.all(['700 50px Rajdhani', '500 26px Rajdhani', '700 30px Orbitron', '400 18px "JetBrains Mono"'].map((f) => document.fonts?.load(f))).catch(() => {}); const canvas = paintCard(document.createElement('canvas'), app, s); const blob = await new Promise((r) => { canvas.toBlob(r, 'image/png'); }); if (!blob) throw new Error('png'); download(blob, `mystic-${safeName(s.endingId)}-${safeName(s.config?.seed)}.png`); return blob;
}
export function reportOf(app, s, notes) {
  return { format: 'mystic.run-report', version: 1, language: getLang(), appVersion: app.version, scenario: plain(scName(app, s.config?.scenarioId)), ending: plain(endingTitle(app, s.endingId, s)), disclaimer: t('meta.share.fiction'), notes: notes.map((n) => t(n.key, n.params)), summary: s };
}
export function exportReport(app, s, notes) { download(new Blob([JSON.stringify(reportOf(app, s, notes), null, 1)], { type: 'application/json' }), `mystic-report-${safeName(s.config?.scenarioId)}-${safeName(s.config?.seed)}.json`); }
