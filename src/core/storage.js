// Save-game storage: slots in localStorage with integrity checksum, schema version, migration and import/export.
// Stored record = JSON header line + "\n" + body, so listing slots never needs to decompress campaigns.
import { safeParse, assertPlainJson, isObject, defaultBackend, JsonError } from './safejson.js';
import { pack, unpack, checksum } from './pack.js';

export const SAVE_PREFIX = 'mystic.save.';
export const SCHEMA_VERSION = 1;
export const AUTOSAVE_SLOT = 'autosave';
export const MANUAL_SLOTS = Array.from({ length: 8 }, (_, i) => `slot${i + 1}`);
export const ALL_SLOTS = [AUTOSAVE_SLOT, ...MANUAL_SLOTS];
export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
const MAX_PAYLOAD_CHARS = 24_000_000;
const FORMAT = 'mystic-save';

/** `code`: not_found | bad_slot | corrupt | checksum | version | too_large | invalid | quota | slots_full | unavailable */
export class StorageError extends Error {
  constructor(code, message = code) { super(message); this.name = 'StorageError'; this.code = code; }
}

// Migration hooks: MIGRATIONS[n] upgrades a record {meta, payload} from schema n to n + 1.
const MIGRATIONS = {};
export function registerMigration(fromVersion, fn) { MIGRATIONS[fromVersion] = fn; }

const META_TEXT = { scenario: 64, scenarioId: 64, doctrine: 64, difficulty: 32, commander: 24, dateISO: 32, label: 80, lang: 8, version: 24, outcome: 32, campaign: 24 };
const META_NUM = ['day', 'deathsAverted', 'deaths', 'cases', 'playSeconds', 'seed'];
const THUMB = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const cleanText = (s, max) => s.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, max);

/** Keep only known, typed, bounded metadata plus a few short extra primitives. */
export function sanitizeMeta(meta) {
  if (!isObject(meta)) throw new StorageError('invalid', 'meta must be an object');
  const out = {};
  for (const [k, max] of Object.entries(META_TEXT)) if (typeof meta[k] === 'string') out[k] = cleanText(meta[k], max);
  for (const k of META_NUM) {
    if (typeof meta[k] === 'number' && Number.isFinite(meta[k])) out[k] = meta[k];
    else if (k === 'seed' && typeof meta[k] === 'string') out[k] = cleanText(meta[k], 64);
  }
  if (typeof meta.daily === 'boolean') out.daily = meta.daily;
  if (typeof meta.thumbnail === 'string' && meta.thumbnail.length <= 80_000 && THUMB.test(meta.thumbnail)) out.thumbnail = meta.thumbnail;
  return out;
}

function validatePayload(payload) {
  if (typeof payload === 'string') {
    if (payload.length > MAX_PAYLOAD_CHARS) throw new StorageError('too_large');
    // A serialised sim state is JSON text: scan it too, so a poisoned file never reaches the simulator.
    if (/^\s*[{[]/.test(payload)) safeParse(payload, { maxChars: MAX_PAYLOAD_CHARS, maxDepth: 60 });
    return payload;
  }
  if (!isObject(payload) && !Array.isArray(payload)) throw new StorageError('invalid', 'payload missing');
  return assertPlainJson(payload, { maxDepth: 60 });
}

const sumOf = (meta, body) => checksum(`${JSON.stringify(meta)}\n${body}`);
const isQuota = (e) => e && (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22 || e.code === 1014);

/** Reads fall through to `base`; writes and deletions stay in this layer and vanish with it. */
function layerOver(base) {
  const own = new Map();
  return { getItem: (k) => (own.has(k) ? own.get(k) : base.getItem(k)), setItem: (k, v) => { own.set(k, String(v)); }, removeItem: (k) => { own.set(k, null); } };
}

export function createStorage({ backend: store = defaultBackend(), now = () => Date.now() } = {}) {
  let backend = store;
  const listeners = new Set();
  const changed = (slotId) => { for (const fn of [...listeners]) { try { fn(slotId); } catch (e) { console.error(e); } } };
  const keyOf = (slotId) => {
    if (!ALL_SLOTS.includes(slotId)) throw new StorageError('bad_slot', `unknown slot ${slotId}`);
    return SAVE_PREFIX + slotId;
  };
  const wrap = (err) => {
    if (err instanceof StorageError) return err;
    if (err instanceof JsonError) return new StorageError(err.code === 'too_large' ? 'too_large' : 'invalid', err.message);
    return new StorageError('corrupt', err?.message);
  };

  function split(raw) {
    const nl = raw.indexOf('\n');
    if (nl < 0 || nl > 200_000) throw new StorageError('corrupt');
    const header = safeParse(raw.slice(0, nl), { maxChars: 200_000, maxDepth: 6 });
    if (!isObject(header) || header.format !== FORMAT || !Number.isInteger(header.v) || typeof header.checksum !== 'string') throw new StorageError('corrupt');
    return { header, body: raw.slice(nl + 1) };
  }

  function migrate(rec) {
    if (!Number.isInteger(rec.v) || rec.v < 1) throw new StorageError('invalid');
    if (rec.v > SCHEMA_VERSION) throw new StorageError('version');
    while (rec.v < SCHEMA_VERSION) {
      const fn = MIGRATIONS[rec.v];
      if (!fn) throw new StorageError('version');
      const next = fn({ meta: rec.meta, payload: rec.payload });
      rec = { ...rec, meta: next.meta, payload: next.payload, v: rec.v + 1 };
    }
    return rec;
  }

  /** Slot summaries, newest first. Unreadable slots are reported with `corrupt: true`, never thrown. */
  function listSaves() {
    const out = [];
    for (const slotId of ALL_SLOTS) {
      let raw = null;
      try { raw = backend.getItem(SAVE_PREFIX + slotId); } catch { /* storage blocked */ }
      if (raw === null) continue;
      const base = { slotId, auto: slotId === AUTOSAVE_SLOT, bytes: raw.length * 2 };
      try {
        const { header } = split(raw);
        out.push({ ...base, savedAt: Number(header.savedAt) || 0, version: header.v, meta: sanitizeMeta(header.meta), corrupt: false });
      } catch { out.push({ ...base, savedAt: 0, version: 0, meta: {}, corrupt: true }); }
    }
    return out.sort((a, b) => b.savedAt - a.savedAt);
  }

  function writeSave(slotId, { meta, payload } = {}, { savedAt = now() } = {}) {
    const key = keyOf(slotId);
    let record;
    let summary;
    try {
      const cleanMeta = sanitizeMeta(meta ?? {});
      validatePayload(payload);
      const isText = typeof payload === 'string';
      const text = isText ? payload : JSON.stringify(payload);
      if (text.length > MAX_PAYLOAD_CHARS) throw new StorageError('too_large');
      const header = { format: FORMAT, v: SCHEMA_VERSION, savedAt, kind: isText ? 'text' : 'json', meta: cleanMeta, checksum: sumOf(cleanMeta, text) };
      record = `${JSON.stringify(header)}\n${pack(text)}`;
      summary = { slotId, savedAt, meta: cleanMeta, bytes: record.length * 2 };
    } catch (err) { throw wrap(err); }
    // setItem is atomic: on quota failure the previous save in this slot is left intact.
    try { backend.setItem(key, record); } catch (err) { throw new StorageError(isQuota(err) ? 'quota' : 'unavailable', err?.message); }
    changed(slotId);
    return summary;
  }

  function readSave(slotId) {
    const raw = backend.getItem(keyOf(slotId));
    if (raw === null) throw new StorageError('not_found');
    try {
      const { header, body } = split(raw);
      const text = unpack(body);
      if (sumOf(header.meta, text) !== header.checksum) throw new StorageError('checksum');
      const payload = validatePayload(header.kind === 'json' ? safeParse(text, { maxDepth: 60 }) : text);
      const rec = migrate({ v: header.v, meta: header.meta, payload });
      return { slotId, savedAt: Number(header.savedAt) || 0, version: SCHEMA_VERSION, meta: sanitizeMeta(rec.meta), payload: rec.payload };
    } catch (err) { throw wrap(err); }
  }

  function deleteSave(slotId) { backend.removeItem(keyOf(slotId)); changed(slotId); }
  const hasSave = (slotId) => backend.getItem(keyOf(slotId)) !== null;
  const firstFreeSlot = () => MANUAL_SLOTS.find((s) => !hasSave(s)) ?? null;

  /** Portable file: a readable JSON envelope; the payload is packed and base64-free text inside a JSON string. */
  function exportSave(slotId) {
    const { savedAt, meta, payload } = readSave(slotId);
    const kind = typeof payload === 'string' ? 'text' : 'json';
    const text = kind === 'text' ? payload : JSON.stringify(payload);
    const doc = { format: FORMAT, v: SCHEMA_VERSION, savedAt, kind, meta, checksum: sumOf(meta, text), body: pack(text) };
    return new Blob([JSON.stringify(doc)], { type: 'application/json' });
  }
  function exportName(slotId) {
    const m = listSaves().find((s) => s.slotId === slotId)?.meta ?? {};
    const part = String(m.scenarioId ?? m.scenario ?? 'operation').replace(/[^A-Za-z0-9_-]+/g, '-').slice(0, 40) || 'operation';
    return `${part}-day${Math.max(0, Math.round(m.day ?? 0))}.mystic.json`;
  }

  /** Validate a user-supplied File/Blob and store it. Resolves to the slot id it landed in. */
  async function importSave(file, { slotId = null } = {}) {
    if (!file || typeof file.size !== 'number' || typeof file.text !== 'function') throw new StorageError('invalid');
    if (file.size > MAX_IMPORT_BYTES) throw new StorageError('too_large');
    if (file.size === 0) throw new StorageError('invalid');
    let rec;
    try {
      const doc = safeParse(await file.text(), { maxChars: MAX_IMPORT_BYTES, maxDepth: 6 });
      if (!isObject(doc) || doc.format !== FORMAT || !isObject(doc.meta) || typeof doc.body !== 'string' || !['text', 'json'].includes(doc.kind)) throw new StorageError('invalid');
      if (Number.isInteger(doc.v) && doc.v > SCHEMA_VERSION) throw new StorageError('version');
      const text = unpack(doc.body);
      if (sumOf(doc.meta, text) !== doc.checksum) throw new StorageError('checksum');
      const payload = validatePayload(doc.kind === 'json' ? safeParse(text, { maxDepth: 60 }) : text);
      rec = migrate({ v: doc.v, savedAt: doc.savedAt, meta: doc.meta, payload });
    } catch (err) { throw wrap(err); }
    const target = slotId ?? firstFreeSlot();
    if (!target) throw new StorageError('slots_full');
    const t = Number(rec.savedAt);
    writeSave(target, rec, { savedAt: Number.isFinite(t) && t > 0 && t <= now() ? t : now() });
    return target;
  }

  function clearAll() { for (const s of ALL_SLOTS) backend.removeItem(SAVE_PREFIX + s); changed(null); }

  return {
    listSaves, writeSave, readSave, deleteSave, exportSave, exportName, importSave, hasSave, firstFreeSlot, clearAll,
    latest: () => listSaves().find((s) => !s.corrupt) ?? null,
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    /** Demo mode: until the returned function is called, saving and deleting touch only a layer in memory. */
    hold() { const under = backend; const mine = layerOver(under); backend = mine; return () => { if (backend === mine) { backend = under; changed(null); } }; },
    volatile: store.volatile === true,
    AUTOSAVE_SLOT, MANUAL_SLOTS,
  };
}

let instance;
/** Shared instance bound to the browser's localStorage. */
export const storage = new Proxy({}, { get: (_, k) => (instance ??= createStorage())[k] });
