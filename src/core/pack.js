// Compact synchronous string compression for save games: UTF-8 → LZ77 (LZ4-like tokens) → 15 bits per UTF-16 unit.
// localStorage quotas count UTF-16 units, and long campaigns serialise to several MB of repetitive JSON.
const MIN_MATCH = 4;
const WINDOW = 65535;
const HASH_BITS = 16;
const MAX_CHAIN = 24;

function compressBytes(src) {
  const n = src.length;
  const out = new Uint8Array(n + Math.ceil(n / 255) + 32);
  let o = 0;
  const writeLen = (v) => { while (v >= 255) { out[o++] = 255; v -= 255; } out[o++] = v; };
  const table = new Int32Array(1 << HASH_BITS).fill(-1);
  const hash = (i) => Math.imul(src[i] | (src[i + 1] << 8) | (src[i + 2] << 16) | (src[i + 3] << 24), 2654435761) >>> (32 - HASH_BITS);
  let anchor = 0;
  let i = 0;
  const emit = (litEnd, matchLen, dist) => {
    const lit = litEnd - anchor;
    const ml = matchLen ? matchLen - MIN_MATCH : 0;
    out[o++] = (Math.min(lit, 15) << 4) | Math.min(ml, 15);
    if (lit >= 15) writeLen(lit - 15);
    out.set(src.subarray(anchor, litEnd), o); o += lit;
    if (!matchLen) return;
    out[o++] = dist & 255; out[o++] = dist >> 8;
    if (ml >= 15) writeLen(ml - 15);
  };
  const prev = new Int32Array(n);
  const insert = (k) => { const hv = hash(k); prev[k] = table[hv]; table[hv] = k; };
  while (i + MIN_MATCH < n) {
    let best = 0; let dist = 0;
    let c = table[hash(i)];
    for (let tries = MAX_CHAIN; c >= 0 && i - c <= WINDOW && tries > 0; tries--, c = prev[c]) {
      if (src[c + best] !== src[i + best]) continue;
      let len = 0;
      while (i + len < n && src[c + len] === src[i + len]) len++;
      if (len > best) { best = len; dist = i - c; if (len > 256) break; }
    }
    insert(i);
    if (best >= MIN_MATCH) {
      emit(i, best, dist);
      const end = i + best;
      for (let k = i + 1; k < end && k + MIN_MATCH < n; k++) insert(k);
      i = end; anchor = end;
    } else i++;
  }
  emit(n, 0, 0);
  return out.subarray(0, o);
}

function decompressBytes(src, size) {
  const out = new Uint8Array(size);
  const bad = () => { throw new Error('corrupt'); };
  let i = 0;
  let o = 0;
  const readLen = (v) => {
    if (v < 15) return v;
    let b;
    do { if (i >= src.length) bad(); b = src[i++]; v += b; } while (b === 255);
    return v;
  };
  while (i < src.length) {
    const token = src[i++];
    const lit = readLen(token >> 4);
    if (i + lit > src.length || o + lit > size) bad();
    out.set(src.subarray(i, i + lit), o); i += lit; o += lit;
    if (o === size) break;
    if (i + 2 > src.length) bad();
    const dist = src[i] | (src[i + 1] << 8); i += 2;
    const len = readLen(token & 15) + MIN_MATCH;
    if (!dist || dist > o || o + len > size) bad();
    for (let k = 0; k < len; k++, o++) out[o] = out[o - dist];
  }
  if (o !== size) bad();
  return out;
}

/** String → packed string. Header: "<rawBytes>:<packedBytes>:" in base 36, then 15-bit units offset by 0x20. */
export function pack(str) {
  const raw = new TextEncoder().encode(str);
  const bytes = compressBytes(raw);
  const units = [];
  let acc = 0; let bits = 0; let chunk = [];
  const push = (u) => { chunk.push(u + 0x20); if (chunk.length === 8192) { units.push(String.fromCharCode.apply(null, chunk)); chunk = []; } };
  for (const b of bytes) {
    acc = (acc << 8) | b; bits += 8;
    while (bits >= 15) { bits -= 15; push((acc >>> bits) & 0x7fff); acc &= (1 << bits) - 1; }
  }
  if (bits) push((acc << (15 - bits)) & 0x7fff);
  if (chunk.length) units.push(String.fromCharCode.apply(null, chunk));
  return `${raw.length.toString(36)}:${bytes.length.toString(36)}:${units.join('')}`;
}

/** Inverse of pack(). Throws on malformed input or when the declared size exceeds `maxBytes`. */
export function unpack(str, maxBytes = 40_000_000) {
  const m = /^([0-9a-z]{1,8}):([0-9a-z]{1,8}):/.exec(str);
  if (!m) throw new Error('corrupt');
  const size = parseInt(m[1], 36);
  const packed = parseInt(m[2], 36);
  if (size > maxBytes || packed > maxBytes + 1024) throw new Error('too_large');
  if (str.length - m[0].length !== Math.ceil((packed * 8) / 15)) throw new Error('corrupt');
  const bytes = new Uint8Array(packed);
  let acc = 0; let bits = 0; let o = 0;
  for (let i = m[0].length; i < str.length; i++) {
    const u = str.charCodeAt(i) - 0x20;
    if (u < 0 || u > 0x7fff) throw new Error('corrupt');
    acc = (acc << 15) | u; bits += 15;
    while (bits >= 8 && o < packed) { bits -= 8; bytes[o++] = (acc >>> bits) & 255; acc &= (1 << bits) - 1; }
    acc &= (1 << bits) - 1;
  }
  return new TextDecoder('utf-8', { fatal: true }).decode(decompressBytes(bytes, size));
}

/** 106-bit non-cryptographic integrity checksum (two cyrb53 lanes). Detects corruption and casual edits, not a signature. */
export function checksum(str) {
  const lane = (seed) => {
    let a = 0xdeadbeef ^ seed; let b = 0x41c6ce57 ^ seed;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, '0');
  };
  return lane(0x4d59) + lane(0x5354);
}
