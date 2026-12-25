// Small things for people who press buttons to see what happens. All optional, none blocks input, and every one of them
// can be switched off the way it was switched on.
//   ↑ ↑ ↓ ↓ ← → ← → B A       an old monitor (html[data-crt]; the renderer's videotape grade on the title)
//   the wordmark, seven times  what MYSTIC really stands for
//   the title after midnight   the night shift: warmer light, and somebody has put the kettle on
import { h, T } from '../ui/kit/dom.js';
import { icon } from '../ui/kit/icons.js';
import { t } from '../i18n/index.js';

export const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
/** Key matcher: feed(key) → true when the sequence has just been completed. */
export function createSequence(keys = KONAMI) { let i = 0; return (key) => { const k = String(key).length === 1 ? String(key).toLowerCase() : key; i = k === keys[i] ? i + 1 : k === keys[0] ? (i === 2 && keys[1] === k ? 2 : 1) : 0; if (i < keys.length) return false; i = 0; return true; }; }
/** Click counter: `n` clicks, each within `gap` ms of the last. */
export function createClicker(n = 7, gap = 1400) { let c = 0; let last = -Infinity; return (now) => { c = now - last <= gap ? c + 1 : 1; last = now; if (c < n) return false; c = 0; return true; }; }
export const isNight = (d = new Date()) => d.getHours() < 5;
export const ACRONYMS = 6;

/** A kettle, from noise and one thin whistle, through the game's own ambience bus: it obeys volume, mute and output mode. */
export function kettle(app) {
  try {
    const d = app.audio?._debug; const ctx = d?.context; const out = d?.engine?.mixer?.inputs?.ambience; if (!ctx || !out || ctx.state !== 'running') return false;
    const t0 = ctx.currentTime + 0.1; const len = 9; const bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, t0); bus.gain.exponentialRampToValueAtTime(0.11, t0 + 5); bus.gain.setValueAtTime(0.11, t0 + 7.4); bus.gain.exponentialRampToValueAtTime(0.0001, t0 + len); bus.connect(out);
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const a = buf.getChannelData(0); let low = 0; for (let i = 0; i < a.length; i++) { low = low * 0.96 + (Math.random() * 2 - 1) * 0.04; a[i] = low * 6 + (Math.random() * 2 - 1) * 0.25; }
    const hiss = ctx.createBufferSource(); hiss.buffer = buf; hiss.loop = true; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7; bp.frequency.setValueAtTime(320, t0); bp.frequency.exponentialRampToValueAtTime(1500, t0 + 6); hiss.connect(bp); bp.connect(bus);
    const w = ctx.createOscillator(); w.type = 'sine'; w.frequency.setValueAtTime(1350, t0 + 5); w.frequency.exponentialRampToValueAtTime(2150, t0 + 7); w.frequency.exponentialRampToValueAtTime(1700, t0 + 8.6); const v = ctx.createOscillator(); v.frequency.value = 11; const vg = ctx.createGain(); vg.gain.value = 14; v.connect(vg); vg.connect(w.frequency); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.setValueAtTime(0.0001, t0 + 5); g.gain.exponentialRampToValueAtTime(0.16, t0 + 7); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 8.6); w.connect(g); g.connect(bus);
    for (const n of [hiss, w, v]) { n.start(t0); n.stop(t0 + len + 0.1); } w.onended = () => bus.disconnect(); return true;
  } catch { return false; }
}

/** installEggs(app, { grant(ctx), career, setFlag, tip() }) → { destroy, toggleCrt, night } */
export function installEggs(app, { grant, career, setFlag, tip }) {
  const html = document.documentElement; const offs = []; const seq = createSequence(); const clicker = createClicker(); let word = 0;
  const on = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); offs.push(() => el.removeEventListener(ev, fn, o)); };
  const toast = (o) => app.ui?.toasts?.show({ tone: 'info', timeout: 6500, ...o }); const atTitle = () => app.ui?.router?.current?.() === 'title' && !app.session; const cine = () => html.dataset.cine === 'on';

  // ---- the old monitor
  function toggleCrt() {
    const yes = html.dataset.crt !== 'on'; if (yes) html.dataset.crt = 'on'; else delete html.dataset.crt;
    if (!cine() && !app.session) app.renderer?.setMood?.({ grade: yes ? 'videotape' : 'neutral', amount: yes ? 0.9 : 0, seconds: 0.6 });
    app.audio?.sfx?.('static', { gain: 0.5 }); toast({ icon: 'film', title: T(yes ? 'meta.egg.crtOn' : 'meta.egg.crtOff'), message: yes ? T('meta.egg.crtHow') : undefined }); if (yes) grant({ crt: true });
  }
  on(window, 'keydown', (ev) => { if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target?.tagName ?? '')) return; if (seq(ev.key)) toggleCrt(); });

  // ---- the wordmark
  // By position: the mark itself lets clicks through to the globe.
  const onMark = (ev) => { if (ev.target?.closest?.('.wordmark')) return true; const r = atTitle() && document.querySelector('.title .wordmark')?.getBoundingClientRect(); return !!r && ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; };
  on(document, 'click', (ev) => { if (!onMark(ev) || !clicker(ev.timeStamp)) return; app.audio?.sfx?.('stamp', { gain: 0.6 }); word = (word % ACRONYMS) + 1; toast({ icon: 'info', title: T('meta.egg.word'), message: T(`meta.egg.w${word}`), timeout: 9000 }); grant({ wordmark: true }); });

  // ---- the night shift and the line at the foot of the title
  let kettled = false; let foot = null; let timer = null;
  const nightOn = () => isNight() && !career().flags.nightOff;
  const paint = () => { if (nightOn()) html.dataset.nightshift = 'on'; else delete html.dataset.nightshift; };
  function title() {
    clearInterval(timer); foot?.remove(); foot = null; paint(); if (!atTitle()) return;
    const host = document.querySelector('.title .title-foot'); if (!host) return;
    const line = h('span', { class: 'm-tip-text' }); const show = () => { const x = tip(); line.dataset.kind = x.kind; line.replaceChildren(document.createTextNode(t(x.key))); };
    const lamp = isNight() ? h('button', { type: 'button', class: 'm-lamp', 'aria-pressed': String(nightOn()), 'aria-label': T('meta.egg.night'), title: t('meta.egg.night'), on: { click: () => { setFlag('nightOff', career().flags.nightOff ? 0 : Date.now()); lamp.setAttribute('aria-pressed', String(nightOn())); paint(); } } }, icon('clock'), h('span', null, T('meta.egg.night'))) : null;
    foot = h('p', { class: 'm-tip' }, ...[lamp, line].filter(Boolean)); host.prepend(foot); show(); timer = setInterval(() => { if (!foot?.isConnected) { clearInterval(timer); return; } if (!document.hidden && !cine()) show(); }, 14000);
    if (nightOn() && !kettled) { const boil = () => { if (kettled || !atTitle() || cine() || !nightOn()) return; kettled = kettle(app); }; setTimeout(boil, 6000); on(window, 'pointerdown', () => setTimeout(boil, 4000), { once: true }); }
  }
  const offRoute = app.ui?.router?.onChange?.(() => setTimeout(title, 0)); if (offRoute) offs.push(offRoute); offs.push(app.bus?.on('session:start', () => setTimeout(title, 0)) ?? (() => {}), app.bus?.on('session:end', () => setTimeout(title, 60)) ?? (() => {})); setTimeout(title, 0);
  return { toggleCrt, title, destroy() { clearInterval(timer); foot?.remove(); offs.forEach((f) => f()); delete html.dataset.crt; delete html.dataset.nightshift; } };
}
