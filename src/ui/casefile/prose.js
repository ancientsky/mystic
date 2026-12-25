// Scene prose: paragraphs that type themselves out without ever reflowing (the untyped remainder already holds its space).
import { h, text } from '../kit/dom.js';
import { uiSound } from '../kit/sound.js';
import { onLangChange } from '../../i18n/index.js';

const reduced = () => document.documentElement.dataset.motion === 'reduced';

/** Prose({ content: T(), cps?, sound?, onDone }) → { el, play(), skip(), isDone(), destroy() } */
export function Prose({ content, cps = 58, sound = 'typewriter', onDone, class: cls }) {
  const el = h('div', { class: ['cf-prose', cls] });
  const sr = h('div', { class: 'sr-only' }); const vis = h('div', { class: 'cf-prose-ink', 'aria-hidden': 'true' });
  el.append(sr, vis);
  let raf = 0; let done = false; let parts = [];
  const build = (typed) => {
    const paras = text(content).split(/\n\s*\n/).filter((p) => p.trim());
    sr.replaceChildren(...paras.map((p) => h('p', null, p)));
    parts = paras.map((p) => { const on = h('span', { class: 'cf-on' }); const off = h('span', { class: 'cf-off' }); if (typed) on.textContent = p; else off.textContent = p; return { p, chars: [...p], on, off, shown: typed ? Infinity : 0 }; });
    vis.replaceChildren(...parts.map((x) => h('p', null, x.on, x.off)));
  };
  const finish = () => {
    cancelAnimationFrame(raf);
    if (done) return;
    done = true; el.classList.remove('is-typing');
    for (const x of parts) { x.on.textContent = x.p; x.off.textContent = ''; }
    onDone?.();
  };
  const play = () => {
    build(false);
    if (reduced()) { finish(); return; }
    el.classList.add('is-typing');
    const cjk = /[\u3040-\u30ff\u4e00-\u9fff]/.test(parts[0]?.p ?? ''); const rate = cjk ? cps * 0.6 : cps;
    // Pauses at sentence ends give the text a spoken rhythm.
    const pauses = parts.map((x) => { let acc = 0; return x.chars.map((c) => { acc += 1; if (/[。！？.!?]/.test(c)) acc += rate * 0.22; else if (/[，、,;；：:]/.test(c)) acc += rate * 0.07; return acc; }); });
    let base = 0; const start = parts.map((_, i) => { const s = base; base += (pauses[i].at(-1) ?? 0) + rate * 0.3; return s; });
    const t0 = performance.now(); let clicks = 0;
    const step = (now) => {
      const at = ((now - t0) / 1000) * rate; let all = true;
      parts.forEach((x, i) => {
        if (x.shown >= x.chars.length) return;
        let n = x.shown; while (n < x.chars.length && start[i] + pauses[i][n] <= at) n++;
        if (n !== x.shown) {
          x.shown = n; x.on.textContent = x.chars.slice(0, n).join(''); x.off.textContent = x.chars.slice(n).join('');
          if (sound && ++clicks % 3 === 0) uiSound(sound);
        }
        if (n < x.chars.length) all = false;
      });
      if (all) finish(); else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const off = onLangChange(() => { const was = done; cancelAnimationFrame(raf); build(true); if (!was) finish(); });
  return { el, play, skip: finish, isDone: () => done, destroy() { cancelAnimationFrame(raf); done = true; off(); } };
}
