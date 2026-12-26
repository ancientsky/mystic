// The cell broadcast joke, seen and heard (docs/TAIWAN_BIBLE.md §5.8): every phone in range goes off at once.
// The banner is our own design and imitates no real phone or public-warning screen. The sound is the audio engine's
// original `alert.cbs`, which may refuse (once per 90 s, never in the first minute): the picture stands alone.
// Text is fixed and ours: nothing from the player or a save is shown or voiced here.
const LINES = {
  label: ['警報', 'ALERT', '警報'],
  all: ['這一帶的手機，同時響了。', 'Every phone in range goes off at once.', 'この一帯の携帯が、一斉に鳴りました。'],
  some: ['一部分的手機響了。其餘的，慢了半拍。', 'Some of the phones go off. The rest are half a beat behind.', '一部の携帯が鳴りました。残りは半拍おくれです。'],
  few: ['只有零星幾支手機響了。其他人早就關掉通知。', 'A phone or two goes off. Everyone else switched the notices off long ago.', '鳴ったのは一、二台だけ。ほかの人は、とうに通知を切っています。'],
  late: ['……最後還有一支，慢慢地響完。', '…and one last phone, taking its time.', '……最後にもう一台、ゆっくりと鳴り終わりました。'],
};
const langIx = (app) => { const l = app.settings?.get?.('lang') || document.documentElement.lang || 'en'; return l.startsWith('zh') ? 0 : l.startsWith('ja') ? 2 : 1; };
const still = (app) => { try { return !!app.settings?.isReducedMotion?.(); } catch { return true; } };
const cleanOpts = (o) => ({ phones: Math.max(1, Math.min(24, Math.round(Number(o?.phones) || 12))), straggler: o?.straggler === true });
let banner = null; let timers = [];

/** Event id of a SimEvent (a decision card or a news line), or null. */
export function alertEventId(ev) {
  if (!ev || typeof ev !== 'object') return null;
  if (typeof ev.event === 'string') return ev.event;
  const m = typeof ev.key === 'string' ? /^events\.([a-z0-9_.]{1,60})\.title$/.exec(ev.key) : null;
  return m ? m[1] : null;
}

/** One soft 2-pixel shake of the interface, under a second. Nothing under reduced motion. */
export function trembleSoft(app) {
  if (still(app)) return false;
  const root = document.getElementById('ui-root'); if (!root) return false;
  root.classList.remove('ui-tremble-soft'); void root.offsetWidth; root.classList.add('ui-tremble-soft');
  timers.push(setTimeout(() => root.classList.remove('ui-tremble-soft'), 900));
  return true;
}

/**
 * cellAlert(app, { phones, straggler }, { points }) → true. Banner for 5 s, a soft tremble, handset lights on the map
 * when the renderer has them, and the sound if the audio engine allows it now.
 */
export function cellAlert(app, opts, { points = null, sound = true } = {}) {
  const o = cleanOpts(opts); const ix = langIx(app);
  if (sound) { try { app.audio?.sfx?.('alert.cbs', o); } catch { /* the picture stands alone */ } }
  for (const id of timers.splice(0)) clearTimeout(id);
  banner?.remove();
  const root = document.getElementById('ui-root') || document.body;
  banner = document.createElement('div'); banner.className = 'cbs-banner'; banner.dataset.campaign = 'cell-alert'; banner.setAttribute('role', 'status'); banner.dataset.phones = o.phones >= 10 ? 'all' : o.phones >= 3 ? 'some' : 'few';
  const mark = document.createElement('i'); mark.className = 'cbs-mark'; mark.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 3; i++) mark.append(document.createElement('b'));
  const txt = document.createElement('div'); const lab = document.createElement('b'); lab.className = 'cbs-label'; lab.textContent = LINES.label[ix];
  const line = document.createElement('p'); line.textContent = LINES[banner.dataset.phones][ix];
  txt.append(lab, line);
  const row = document.createElement('i'); row.className = 'cbs-phones'; row.setAttribute('aria-hidden', 'true'); for (let i = 0; i < Math.min(12, o.phones); i++) row.append(document.createElement('b'));
  banner.append(mark, txt, row); root.append(banner);
  if (o.straggler) timers.push(setTimeout(() => { if (banner?.isConnected) { const p = document.createElement('p'); p.className = 'cbs-late'; p.textContent = LINES.late[ix]; txt.append(p); } }, 4000));
  const mine = banner;
  timers.push(setTimeout(() => { mine.classList.add('is-leaving'); setTimeout(() => { mine.remove(); if (banner === mine) banner = null; }, 700); }, o.straggler ? 7000 : 4800));
  trembleSoft(app);
  // handsets on the map: cool points that flicker for a few seconds, then go dark again
  try {
    const r = app.renderer; const list = Array.isArray(points) ? points.filter((p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lon)).slice(0, 400) : [];
    if (typeof r?.setHandsets === 'function' && list.length && !still(app)) {
      const lit = []; const per = Math.max(1, Math.round((o.phones * 8) / list.length));
      for (const p of list) for (let i = 0; i < per && lit.length < 1200; i++) lit.push({ lat: p.lat + (((i * 37 + lit.length * 13) % 21) - 10) * 0.012, lon: p.lon + (((i * 53 + lit.length * 7) % 21) - 10) * 0.012, intensity: 0.5 + ((i * 29) % 10) / 20 });
      r.setHandsets(lit); timers.push(setTimeout(() => { try { r.setHandsets([]); } catch { /* gone */ } }, 4200));
    }
  } catch { /* optional */ }
  return true;
}
export function clearCellAlert(app) { for (const id of timers.splice(0)) clearTimeout(id); banner?.remove(); banner = null; try { app?.renderer?.setHandsets?.([]); } catch { /* gone */ } document.getElementById('ui-root')?.classList.remove('ui-tremble-soft'); }
