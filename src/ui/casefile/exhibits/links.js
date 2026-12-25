// Contact graph with a fixed, layered layout: earliest generation first, no physics. HTML cards over SVG links.
import { h, svg } from '../../kit/dom.js';
import { Toggle } from '../../kit/controls.js';
import { icon } from '../../kit/icons.js';
import { onLangChange } from '../../../i18n/index.js';
import { L, C } from '../text.js';

const ICON = { case: 'user', contact: 'users', place: 'home', event: 'calendar' };

/** Generation per node (longest path from a root, cycle-safe) and a barycentre order inside each layer. */
export function layoutLinks(nodes, edges) {
  const ids = nodes.map((n) => n.id); const into = new Map(ids.map((i) => [i, []])); const outOf = new Map(ids.map((i) => [i, []]));
  for (const e of edges) if (into.has(e.from) && into.has(e.to) && e.from !== e.to) { into.get(e.to).push(e.from); outOf.get(e.from).push(e.to); }
  const gen = new Map(); const busy = new Set();
  const depth = (id) => { if (gen.has(id)) return gen.get(id); if (busy.has(id)) return 0; busy.add(id); const d = into.get(id).reduce((m, p) => (busy.has(p) && !gen.has(p) ? m : Math.max(m, depth(p) + 1)), 0); busy.delete(id); gen.set(id, d); return d; };
  ids.forEach(depth);
  // A root that only feeds a later layer sits right before its first target instead of far away at the top.
  for (const id of ids) if (!into.get(id).length && outOf.get(id).length) { const first = Math.min(...outOf.get(id).map((t) => gen.get(t))); if (first > 1 && ids.some((o) => o !== id && gen.get(o) === 0)) gen.set(id, first - 1); }
  const layers = []; for (const id of ids) (layers[gen.get(id)] ??= []).push(id);
  const rows = layers.filter(Boolean); rows.forEach((r, g) => r.forEach((id) => gen.set(id, g)));
  const place = new Map(); const settle = () => rows.forEach((r) => r.forEach((id, i) => place.set(id, (i + 0.5) / r.length)));
  settle();
  for (let pass = 0; pass < 6; pass++) {
    const list = pass % 2 ? rows.slice().reverse() : rows; const near = pass % 2 ? outOf : into;
    for (const r of list) { const w = new Map(r.map((id) => { const n = near.get(id); return [id, n.length ? n.reduce((a, b) => a + place.get(b), 0) / n.length : place.get(id)]; })); r.sort((a, b) => w.get(a) - w.get(b) || ids.indexOf(a) - ids.indexOf(b)); r.forEach((id, i) => place.set(id, (i + 0.5) / r.length)); }
  }
  return { rows, gen, into, outOf, place };
}
const walk = (from, next) => { const seen = new Set([from]); const q = [from]; while (q.length) for (const n of next.get(q.pop()) ?? []) if (!seen.has(n)) { seen.add(n); q.push(n); } return seen; };

export function LinkChart(x) {
  const lay = layoutLinks(x.nodes, x.edges); const gens = lay.rows.length; const breadth = Math.max(...lay.rows.map((r) => r.length));
  const wires = svg('svg', { class: 'x-wires', 'aria-hidden': 'true' }); const stage = h('div', { class: 'x-links-stage', role: 'list', 'aria-label': C('x.linksLabel', { n: x.nodes.length, m: x.edges.length }) }, wires);
  const cards = new Map(x.nodes.map((n) => {
    const label = L(n.label); const links = x.edges.filter((e) => e.from === n.id || e.to === n.id);
    const el = h('div', { class: ['x-node', `x-node-${n.kind}`], role: 'listitem', tabIndex: 0, dataset: { gen: lay.gen.get(n.id) },
      on: { pointerenter: () => trace(n.id), pointerleave: () => trace(null), focus: () => trace(n.id), blur: () => trace(null) } },
    icon(ICON[n.kind] ?? 'user'), h('span', null, label), h('span', { class: 'sr-only' }, C(`x.kind.${n.kind}`), links.map((e) => h('span', null, ' · ', L(x.nodes.find((m) => m.id === (e.from === n.id ? e.to : e.from))?.label), e.label ? [' (', L(e.label), ')'] : ''))));
    stage.append(el); return [n.id, el];
  }));
  const bands = lay.rows.map((_, g) => { const b = h('div', { class: 'x-gen', hidden: true }, C('x.gen', { n: g })); stage.append(b); return b; });
  const paths = x.edges.map((e) => { const path = svg('path', { class: 'x-wire' }); const tip = svg('path', { class: 'x-wire-tip' }); wires.append(path, tip); const lab = e.label && h('span', { class: 'x-wire-label', 'aria-hidden': 'true' }, L(e.label)); if (lab) stage.append(lab); return { e, path, tip, lab }; });
  let showGen = false;

  function place() {
    const W = stage.clientWidth; if (!W || !stage.clientHeight) return;
    const down = W / breadth >= (W / gens) * 0.92 || gens > 4; stage.classList.toggle('is-down', down);
    for (const [id, el] of cards) {
      const cellW = down ? Math.min(W / lay.rows[lay.gen.get(id)].length, W / Math.min(breadth, 2)) : W / gens; el.style.maxWidth = `${Math.floor(Math.min(cellW * (down ? 0.94 : 0.66), 230))}px`;
    }
    // Long labels wrap; the sheet scrolls rather than letting cards collide.
    const tall = (r) => Math.max(...r.map((id) => cards.get(id).offsetHeight)); const need = down ? gens * (Math.max(...lay.rows.map(tall)) + 30) : Math.max(...lay.rows.map((r) => r.length * (tall(r) + 12))) + 30;
    stage.style.minHeight = need > 300 ? `${Math.ceil(need)}px` : ''; const H = stage.clientHeight;
    wires.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const slot = down ? W / breadth : H / breadth; const pad = showGen && !down ? 26 : 6;
    // Sideways charts pin the outer columns to the edges, which leaves the most room for link labels.
    const halves = lay.rows.map((r) => Math.max(...r.map((id) => cards.get(id).offsetWidth)) / 2); const left = halves[0] + 2; const right = W - halves.at(-1) - 2;
    const colX = (g) => (gens > 1 ? left + ((right - left) * g) / (gens - 1) : W / 2);
    for (const [id, el] of cards) {
      const g = lay.gen.get(id); const k = lay.place.get(id); const x0 = down ? k * W : colX(g); const y0 = down ? ((g + 0.5) / gens) * H : pad + k * (H - pad);
      el.style.left = `${x0}px`; el.style.top = `${y0}px`;
    }
    bands.forEach((b, g) => { b.hidden = !showGen; if (down) { b.style.left = '0px'; b.style.top = `${(g / gens) * H}px`; b.style.width = '100%'; } else { b.style.left = `${Math.max(0, colX(g) - halves[g] - 6)}px`; b.style.top = '0px'; b.style.width = `${W / gens}px`; } });
    const gap = down ? 0 : Math.max(60, Math.min(...halves.slice(1).map((v, g) => colX(g + 1) - v - colX(g) - halves[g]), W));
    const box = (id) => { const el = cards.get(id); return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth / 2, h: el.offsetHeight / 2 }; };
    const taken = [...cards.keys()].map((id) => { const b = box(id); return [b.x - b.w, b.y - b.h, b.x + b.w, b.y + b.h]; });
    for (const { e, path, tip, lab } of paths) {
      const a = box(e.from); const b = box(e.to); const dir = down ? Math.sign(b.y - a.y) || 1 : Math.sign(b.x - a.x) || 1;
      const p0 = down ? [a.x, a.y + dir * a.h] : [a.x + dir * a.w, a.y]; const p1 = down ? [b.x, b.y - dir * (b.h + 5)] : [b.x - dir * (b.w + 5), b.y]; const m = down ? (p1[1] - p0[1]) * 0.5 : (p1[0] - p0[0]) * 0.5;
      const c0 = down ? [p0[0], p0[1] + m] : [p0[0] + m, p0[1]]; const c1 = down ? [p1[0], p1[1] - m] : [p1[0] - m, p1[1]];
      path.setAttribute('d', `M${p0} C${c0} ${c1} ${p1}`); tip.setAttribute('d', down ? `M${p1[0] - 4.5} ${p1[1] - dir * 7}L${p1}L${p1[0] + 4.5} ${p1[1] - dir * 7}` : `M${p1[0] - dir * 7} ${p1[1] - 4.5}L${p1}L${p1[0] - dir * 7} ${p1[1] + 4.5}`);
      if (lab) {
        lab.style.maxWidth = `${Math.round(Math.min(170, Math.max(64, down ? slot * 0.9 : Math.min(gap, Math.abs(p1[0] - p0[0])) * 0.82)))}px`; const lw = lab.offsetWidth / 2; const lh = lab.offsetHeight / 2; let best = null;
        for (const t of [0.5, 0.62, 0.38, 0.72, 0.28, 0.8, 0.2, 0.87, 0.13]) {
          const u = 1 - t; const q = [0, 1].map((i) => u ** 3 * p0[i] + 3 * u * u * t * c0[i] + 3 * u * t * t * c1[i] + t ** 3 * p1[i]); q[0] = Math.min(W - lw - 2, Math.max(lw + 2, q[0]));
          const r = [q[0] - lw, q[1] - lh, q[0] + lw, q[1] + lh]; const cost = taken.reduce((s, o) => s + Math.max(0, Math.min(r[2], o[2]) - Math.max(r[0], o[0])) * Math.max(0, Math.min(r[3], o[3]) - Math.max(r[1], o[1])), 0);
          if (!best || cost < best.cost - 1) best = { cost, q, r };
        }
        lab.style.left = `${best.q[0]}px`; lab.style.top = `${best.q[1]}px`; taken.push(best.r);
      }
    }
  }
  function trace(id) {
    stage.classList.toggle('is-tracing', id !== null); if (id === null) return;
    const up = walk(id, lay.into); const dn = walk(id, lay.outOf);
    for (const [k, el] of cards) { el.classList.toggle('is-up', up.has(k) && k !== id); el.classList.toggle('is-down-chain', dn.has(k) && k !== id); el.classList.toggle('is-self', k === id); }
    for (const { e, path, tip, lab } of paths) { const on = (up.has(e.from) && up.has(e.to)) || (dn.has(e.from) && dn.has(e.to)); for (const n of [path, tip, lab]) n?.classList.toggle('is-on', on); }
  }
  const ro = new ResizeObserver(place); ro.observe(stage); const off = onLangChange(() => requestAnimationFrame(place));
  document.fonts?.ready?.then(place);
  const toggle = Toggle({ label: C('x.gens'), showLabel: true, onChange: (v) => { showGen = v; stage.classList.toggle('show-gens', v); place(); } });
  const el = h('div', { class: 'x-links', style: { '--x-stage-h': `${Math.min(34, Math.max(19, Math.max(gens * 7.4, breadth * 4.4)))}rem` } }, h('div', { class: 'x-tools' }, toggle, h('span', { class: 'x-note' }, C('x.trace'))), stage);
  return { el, destroy() { ro.disconnect(); off(); } };
}
