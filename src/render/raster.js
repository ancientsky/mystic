// CPU raster helpers shared by the globe (country-ID map) and the theatre (county-ID map). Pure JS, no DOM.

/**
 * Even-odd scanline fill of polygons ([[ring, hole…], …] of [lon, lat]) into a W×H Uint8 id map.
 * `view` = { lon0, lon1, latTop, latBottom } maps degrees to texels (row 0 = latTop).
 * Returns the number of texels written. Sub-texel polygons stamp a single texel so they stay pickable.
 */
export function fillPolys(ids, W, H, polys, id, view, scratch) {
  const sx = W / (view.lon1 - view.lon0), sy = H / (view.latTop - view.latBottom);
  const s = scratch;
  let total = 0;
  for (const poly of polys) {
    let n = 0, ymin = Infinity, ymax = -Infinity;
    for (const ring of poly) {
      const need = n + ring.length;
      if (need > s.x0.length) s.grow(need * 2);
      const { x0, y0, x1, y1 } = s;
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i], b = ring[(i + 1) % ring.length];
        const ay = (view.latTop - a[1]) * sy, by = (view.latTop - b[1]) * sy;
        if (ay === by) continue;
        x0[n] = (a[0] - view.lon0) * sx; y0[n] = ay; x1[n] = (b[0] - view.lon0) * sx; y1[n] = by; n++;
        if (ay < ymin) ymin = ay; if (by < ymin) ymin = by; if (ay > ymax) ymax = ay; if (by > ymax) ymax = by;
      }
    }
    const { x0, y0, x1, y1 } = s;
    let xs = s.xs, filled = 0;
    const r0 = Math.max(0, Math.floor(ymin)), r1 = Math.min(H - 1, Math.ceil(ymax));
    for (let py = r0; py <= r1; py++) {
      const yc = py + 0.5;
      let m = 0;
      for (let e = 0; e < n; e++) {
        const a = y0[e], b = y1[e];
        if ((a <= yc && b > yc) || (b <= yc && a > yc)) {
          if (m === xs.length) { const g = new Float64Array(m * 2); g.set(xs); xs = s.xs = g; }
          xs[m++] = x0[e] + (yc - a) / (b - a) * (x1[e] - x0[e]);
        }
      }
      for (let i = 1; i < m; i++) { const v = xs[i]; let j = i - 1; while (j >= 0 && xs[j] > v) { xs[j + 1] = xs[j]; j--; } xs[j + 1] = v; }
      const row = py * W;
      for (let i = 0; i + 1 < m; i += 2) {
        const xa = Math.max(0, Math.ceil(xs[i] - 0.5)), xb = Math.min(W, Math.ceil(xs[i + 1] - 0.5));
        for (let x = xa; x < xb; x++) ids[row + x] = id;
        if (xb > xa) filled += xb - xa;
      }
    }
    if (!filled && poly[0] && poly[0][0]) {
      const p = poly[0][0];
      const x = Math.floor((p[0] - view.lon0) * sx), y = Math.floor((view.latTop - p[1]) * sy);
      if (x >= 0 && x < W && y >= 0 && y < H && !ids[y * W + x]) { ids[y * W + x] = id; filled = 1; }
    }
    total += filled;
  }
  return total;
}

export function makeScratch() {
  const s = {
    x0: new Float32Array(8192), y0: new Float32Array(8192), x1: new Float32Array(8192), y1: new Float32Array(8192),
    xs: new Float64Array(256),
    grow(n) { for (const k of ['x0', 'y0', 'x1', 'y1']) { const b = new Float32Array(n); b.set(s[k]); s[k] = b; } },
  };
  return s;
}

/** Multi-source BFS dilation of ids into empty texels (optionally wrapping in x). */
export function dilate(ids, W, H, steps, wrapX = true) {
  let frontier = new Int32Array(1 << 16), next = new Int32Array(1 << 16), fn = 0, nn = 0;
  const push = (i) => { if (nn === next.length) { const b = new Int32Array(nn * 2); b.set(next); next = b; } next[nn++] = i; };
  const L = (row, x) => (x === 0 ? (wrapX ? row + W - 1 : -1) : row + x - 1);
  const R = (row, x) => (x === W - 1 ? (wrapX ? row : -1) : row + x + 1);
  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const i = row + x;
      if (!ids[i]) continue;
      const l = L(row, x), r = R(row, x);
      if ((l >= 0 && !ids[l]) || (r >= 0 && !ids[r]) || (y > 0 && !ids[i - W]) || (y < H - 1 && !ids[i + W])) push(i);
    }
  }
  for (let s = 0; s < steps; s++) {
    const t = frontier; frontier = next; next = t; fn = nn; nn = 0;
    for (let f = 0; f < fn; f++) {
      const i = frontier[f], id = ids[i], x = i % W, y = (i - x) / W, row = i - x;
      const l = L(row, x), r = R(row, x);
      if (l >= 0 && !ids[l]) { ids[l] = id; push(l); }
      if (r >= 0 && !ids[r]) { ids[r] = id; push(r); }
      if (y > 0 && !ids[i - W]) { ids[i - W] = id; push(i - W); }
      if (y < H - 1 && !ids[i + W]) { ids[i + W] = id; push(i + W); }
    }
  }
}

/**
 * Chamfer (3-4) distance to the nearest texel with a different id, computed on a grid subsampled by `step`.
 * Output: Uint8Array (W/step × H/step); value = min(255, 3 × distance in output texels) → ≈ 85 texels of range.
 */
export function distanceField(ids, W, H, step = 1, wrapX = true) {
  const w = Math.floor(W / step), h = Math.floor(H / step);
  const d = new Uint16Array(w * h);
  const at = (x, y) => ids[y * step * W + x * step];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = at(x, y);
      const xl = x === 0 ? (wrapX ? w - 1 : 0) : x - 1, xr = x === w - 1 ? (wrapX ? 0 : x) : x + 1;
      const edge = at(xl, y) !== c || at(xr, y) !== c || (y > 0 && at(x, y - 1) !== c) || (y < h - 1 && at(x, y + 1) !== c);
      d[y * w + x] = edge ? 0 : 1000;
    }
  }
  for (let y = 0; y < h; y++) {                 // forward
    const row = y * w;
    for (let x = 0; x < w; x++) {
      let v = d[row + x]; if (v === 0) continue;
      if (x > 0) { const a = d[row + x - 1] + 3; if (a < v) v = a; }
      if (y > 0) {
        const up = row - w;
        let a = d[up + x] + 3; if (a < v) v = a;
        if (x > 0) { a = d[up + x - 1] + 4; if (a < v) v = a; }
        if (x < w - 1) { a = d[up + x + 1] + 4; if (a < v) v = a; }
      }
      d[row + x] = v;
    }
  }
  for (let y = h - 1; y >= 0; y--) {            // backward
    const row = y * w;
    for (let x = w - 1; x >= 0; x--) {
      let v = d[row + x];
      if (v !== 0) {
        if (x < w - 1) { const a = d[row + x + 1] + 3; if (a < v) v = a; }
        if (y < h - 1) {
          const dn = row + w;
          let a = d[dn + x] + 3; if (a < v) v = a;
          if (x < w - 1) { a = d[dn + x + 1] + 4; if (a < v) v = a; }
          if (x > 0) { a = d[dn + x - 1] + 4; if (a < v) v = a; }
        }
        d[row + x] = v;
      }
    }
  }
  // two separable 3-tap smoothing passes remove the stair-steps inherited from the id raster
  const t = new Uint16Array(w * h);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const l = x === 0 ? (wrapX ? w - 1 : 0) : x - 1, r = x === w - 1 ? (wrapX ? 0 : x) : x + 1;
        t[row + x] = (Math.min(d[row + l], 300) + 2 * Math.min(d[row + x], 300) + Math.min(d[row + r], 300) + 2) >> 2;
      }
    }
    for (let y = 0; y < h; y++) {
      const row = y * w, up = y === 0 ? row : row - w, dn = y === h - 1 ? row : row + w;
      for (let x = 0; x < w; x++) d[row + x] = (t[up + x] + 2 * t[row + x] + t[dn + x] + 2) >> 2;
    }
  }
  const out = new Uint8Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = d[i] > 255 ? 255 : d[i];
  return { data: out, width: w, height: h };
}

/** Nearest non-zero id within `radius` texels of (x, y) (0 if none). */
export function nearestId(ids, W, H, x, y, radius, wrapX = true) {
  let best = 0, bd = Infinity;
  for (let dy = -radius; dy <= radius; dy++) {
    const yy = y + dy; if (yy < 0 || yy >= H) continue;
    for (let dx = -radius; dx <= radius; dx++) {
      let xx = x + dx;
      if (xx < 0 || xx >= W) { if (!wrapX) continue; xx = (xx + W) % W; }
      const k = ids[yy * W + xx];
      if (k) { const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = k; } }
    }
  }
  return bd <= radius * radius ? best : 0;
}
