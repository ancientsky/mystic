// Small, dependency-free polygon triangulator (ear clipping with hole bridging). Input rings are arrays of
// [x, y]; rings[0] is the outer boundary, the rest are holes. Returns { vertices: Float32Array(x,y…), indices }.
// Quality is "good enough for extruded map prisms": degenerate input falls back to forced clipping, never loops.

function clean(ring) {
  const out = [];
  for (const p of ring) { const q = out[out.length - 1]; if (!q || q[0] !== p[0] || q[1] !== p[1]) out.push(p); }
  if (out.length > 1) { const a = out[0], b = out[out.length - 1]; if (a[0] === b[0] && a[1] === b[1]) out.pop(); }
  return out;
}
export function signedArea(ring) {
  let a = 0;
  for (let i = 0, n = ring.length; i < n; i++) { const p = ring[i], q = ring[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}
const cross = (ax, ay, bx, by, cx, cy) => (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
function inTri(px, py, ax, ay, bx, by, cx, cy) {
  return cross(ax, ay, bx, by, px, py) >= 0 && cross(bx, by, cx, cy, px, py) >= 0 && cross(cx, cy, ax, ay, px, py) >= 0;
}
function segsIntersect(a, b, c, d) {
  const d1 = cross(c[0], c[1], d[0], d[1], a[0], a[1]), d2 = cross(c[0], c[1], d[0], d[1], b[0], b[1]);
  const d3 = cross(a[0], a[1], b[0], b[1], c[0], c[1]), d4 = cross(a[0], a[1], b[0], b[1], d[0], d[1]);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/** Splices a hole into the outer ring through a mutually visible vertex pair. */
function bridge(outer, hole) {
  let hi = 0;
  for (let i = 1; i < hole.length; i++) if (hole[i][0] > hole[hi][0]) hi = i;
  const M = hole[hi];
  // candidates sorted by distance; take the first whose connecting segment crosses no edge
  const order = outer.map((p, i) => [i, (p[0] - M[0]) ** 2 + (p[1] - M[1]) ** 2]).sort((a, b) => a[1] - b[1]);
  let pick = order[0][0];
  for (const [i] of order) {
    const P = outer[i];
    let ok = true;
    for (let k = 0, n = outer.length; k < n && ok; k++) {
      const a = outer[k], b = outer[(k + 1) % n];
      if (a === P || b === P) continue;
      if (segsIntersect(M, P, a, b)) ok = false;
    }
    for (let k = 0, n = hole.length; k < n && ok; k++) {
      const a = hole[k], b = hole[(k + 1) % n];
      if (a === M || b === M) continue;
      if (segsIntersect(M, P, a, b)) ok = false;
    }
    if (ok) { pick = i; break; }
  }
  const res = outer.slice(0, pick + 1);
  for (let k = 0; k <= hole.length; k++) res.push(hole[(hi + k) % hole.length]);
  res.push(outer[pick]);
  for (let k = pick + 1; k < outer.length; k++) res.push(outer[k]);
  return res;
}

/** Splits a ring that touches itself (repeated vertex) into simple rings. */
function splitPinches(ring) {
  const out = [], stack = [ring];
  while (stack.length) {
    const r = stack.pop();
    const seen = new Map();
    let cut = null;
    for (let i = 0; i < r.length && !cut; i++) {
      const k = r[i][0] + ',' + r[i][1], j = seen.get(k);
      if (j !== undefined) cut = [j, i]; else seen.set(k, i);
    }
    if (!cut) { if (r.length >= 3) out.push(r); continue; }
    stack.push(r.slice(cut[0], cut[1]), r.slice(0, cut[0]).concat(r.slice(cut[1])));
  }
  return out;
}
function inRing(p, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i], b = ring[j];
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
const centre = (r) => { let x = 0, y = 0; for (const p of r) { x += p[0]; y += p[1]; } return [x / r.length, y / r.length]; };

export function triangulate(rings) {
  let outer = clean(rings[0]);
  if (outer.length < 3) return { vertices: new Float32Array(0), indices: [] };
  if (signedArea(outer) < 0) outer.reverse();
  const outers = [], holes = [];
  for (const part of splitPinches(outer)) (signedArea(part) > 0 ? outers : holes).push(part);
  for (const h of rings.slice(1)) { const c = clean(h); if (c.length >= 3) for (const part of splitPinches(c)) holes.push(part); }
  if (outers.length === 1 && holes.length === rings.length - 1 && outers[0].length === outer.length) return triangulateSimple(outer, holes);
  const verts = [], indices = [];
  for (const o of outers) {
    const mine = holes.filter(h => inRing(centre(h), o));
    const t = triangulateSimple(o, mine), base = verts.length / 2;
    for (const v of t.vertices) verts.push(v);
    for (const k of t.indices) indices.push(base + k);
  }
  return { vertices: new Float32Array(verts), indices };
}

function triangulateSimple(outer, holeRings) {
  const holes = holeRings.map(h => (signedArea(h) > 0 ? h.slice().reverse() : h));
  holes.sort((a, b) => Math.max(...b.map(p => p[0])) - Math.max(...a.map(p => p[0])));
  for (const h of holes) outer = bridge(outer, h);

  const n = outer.length;
  const vertices = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { vertices[i * 2] = outer[i][0]; vertices[i * 2 + 1] = outer[i][1]; }
  const prev = new Int32Array(n), next = new Int32Array(n);
  for (let i = 0; i < n; i++) { prev[i] = (i + n - 1) % n; next[i] = (i + 1) % n; }
  const X = (i) => vertices[i * 2], Y = (i) => vertices[i * 2 + 1];
  const indices = [];
  let remaining = n, i = 0, stalled = 0;
  const isEar = (b) => {
    const a = prev[b], c = next[b];
    const ax = X(a), ay = Y(a), bx = X(b), by = Y(b), cx = X(c), cy = Y(c);
    if (cross(ax, ay, bx, by, cx, cy) <= 0) return false;                 // reflex or degenerate
    for (let k = next[c]; k !== a; k = next[k]) {
      const px = X(k), py = Y(k);
      if ((px === ax && py === ay) || (px === bx && py === by) || (px === cx && py === cy)) continue;   // bridge duplicates
      if (inTri(px, py, ax, ay, bx, by, cx, cy)) return false;
    }
    return true;
  };
  while (remaining > 3) {
    if (isEar(i) || stalled > remaining) {
      const a = prev[i], c = next[i];
      if (cross(X(a), Y(a), X(i), Y(i), X(c), Y(c)) !== 0) indices.push(a, i, c);
      next[a] = c; prev[c] = a; remaining--; stalled = 0;
      i = a;
    } else { i = next[i]; stalled++; }
  }
  if (remaining === 3) { const a = prev[i], c = next[i]; indices.push(a, i, c); }
  return { vertices, indices };
}
