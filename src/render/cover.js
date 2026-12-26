// What lies on top of the canvas? Read from the page itself, so that no screen has to announce itself: a few points
// are tested against the stack of elements above the canvas, adding up how opaque their backgrounds are. The third
// clear point ends the test, so in normal play this costs three hit tests every 400 ms.
import { COVER } from './pace.js';

const POINTS = [[0.5, 0.5], [0.5, 0.16], [0.22, 0.3], [0.78, 0.3], [0.22, 0.72], [0.78, 0.72], [0.5, 0.86], [0.04, 0.08], [0.96, 0.08], [0.04, 0.92], [0.96, 0.92]];
export const COVERED_AT = 0.92, VEILED_AT = 0.7, DIMMED_AT = 0.4;

/** Alpha of a computed colour: rgb(), rgba(), and the newer "color(srgb r g b / a)" forms. */
export function colorAlpha(c) {
  if (!c || c === 'transparent') return 0;
  const slash = /\/\s*([\d.]+)(%?)\s*\)/.exec(c); if (slash) return slash[2] ? slash[1] / 100 : +slash[1];
  const old = /^rgba\(([^)]+)\)/.exec(c); if (old) { const p = old[1].split(','); return p.length > 3 ? +p[3] : 1; }
  return 1;
}
/** The weakest alpha any gradient layer guarantees; pictures are not judged (they may have holes). */
export function imageAlpha(image) {
  if (!image || image === 'none') return 0;
  let through = 1;
  for (const layer of image.split(/,(?=\s*(?:repeating-)?(?:linear|radial|conic)-gradient\(|\s*url\()/)) {
    if (!/gradient\(/.test(layer)) continue;
    const colours = layer.match(/(?:rgba?|color|oklab|oklch|lab|lch)\([^()]*\)|transparent/g);
    if (colours) through *= 1 - Math.min(...colours.map(colorAlpha));
  }
  return 1 - through;
}
/** How opaque one element's own background is, given its computed style. */
export function surfaceAlpha(cs) {
  if (cs.visibility === 'hidden' || (cs.maskImage && cs.maskImage !== 'none') || /text/.test(cs.backgroundClip || '')) return 0;
  const sized = cs.backgroundSize && !/^(auto|cover|100%( 100%)?)(, (auto|cover|100%( 100%)?))*$/.test(cs.backgroundSize);
  return 1 - (1 - colorAlpha(cs.backgroundColor)) * (1 - (sized ? 0 : imageAlpha(cs.backgroundImage)));
}
export const levelOf = (alpha) => (alpha >= COVERED_AT ? COVER.covered : alpha >= VEILED_AT ? COVER.veiled : alpha >= DIMMED_AT ? COVER.dimmed : COVER.clear);

/** A page may leave a strip open (a bar along the top): two weak points of the eleven are forgiven, but then it is never called covered. */
export function levelFrom(alphas) {
  const s = [...alphas].sort((a, b) => a - b), all = levelOf(s[0]), most = levelOf(s[Math.min(2, s.length - 1)]);
  return Math.max(all, Math.min(most, COVER.veiled));
}

export function createCoverProbe(canvas, { every = 400, whileCovered = 120 } = {}) {
  const doc = canvas.ownerDocument, win = doc?.defaultView;
  let level = COVER.clear, next = 0;
  const soon = () => { next = Math.min(next, win.performance.now() + 60); };       // a tap or a key usually opens or closes something
  if (win) for (const t of ['pointerup', 'keydown']) win.addEventListener(t, soon, { capture: true, passive: true });
  function measure() {
    if (!win || typeof doc.elementsFromPoint !== 'function' || !canvas.isConnected) return COVER.clear;
    const w = win.innerWidth, h = win.innerHeight, own = new Map(), fade = new Map();
    const opacity = (el) => { if (!el || el === doc.documentElement) return 1; let o = fade.get(el); if (o === undefined) { o = +win.getComputedStyle(el).opacity * opacity(el.parentElement); fade.set(el, o); } return o; };
    const alphaOf = (el) => { let a = own.get(el); if (a === undefined) { a = surfaceAlpha(win.getComputedStyle(el)); if (a > 0) a *= opacity(el); own.set(el, a); } return a; };
    // full-screen layers near the top of the tree may let touches through, so that a hit test never sees them
    const sheets = [];
    const collect = (parent, depth) => { for (const el of parent.children) { if (el === canvas || el.contains(canvas) || /^(SCRIPT|STYLE|TEMPLATE)$/.test(el.tagName)) continue; const r = el.getBoundingClientRect(); if (r.left <= 1 && r.top <= 1 && r.right >= w - 1 && r.bottom >= h - 1) { if (alphaOf(el) > 0) sheets.push(el); if (depth > 1) collect(el, depth - 1); } } };
    collect(doc.body, 3);
    const seen = []; let open = 0;
    for (const [px, py] of POINTS) {
      const hits = doc.elementsFromPoint(px * w, py * h); let through = 1;
      for (const el of sheets) if (!hits.includes(el)) through *= 1 - alphaOf(el);
      for (const el of hits) {
        if (el === canvas || el === doc.body || el === doc.documentElement) break;
        through *= 1 - alphaOf(el);
        if (through < 0.02) break;
      }
      seen.push(1 - through);
      if (through > 1 - DIMMED_AT && ++open > 2) return COVER.clear;
    }
    return levelFrom(seen);
  }
  return {
    get level() { return level; },
    poll(now) {
      if (now < next) return level;
      try { level = measure(); } catch { level = COVER.clear; }
      next = now + (level === COVER.covered ? whileCovered : every);
      return level;
    },
    measure,
    dispose() { if (win) for (const t of ['pointerup', 'keydown']) win.removeEventListener(t, soon, { capture: true }); },
  };
}
