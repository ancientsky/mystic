// The short scene before a campaign's own debrief (docs/CINE_API.md `epilogue:<endingId>`). It never carries
// player-typed text, never throws, and can never hold the debrief back for long.
const ID = /^[a-z0-9_.:-]{2,80}$/i;
export async function playEpilogue(app, model, extra = {}) {
  try {
    const end = typeof model?.endingId === 'string' && ID.test(model.endingId) ? model.endingId : null;
    if (!end || !app?.cine?.has || !app.cine.play) return false;
    const id = `epilogue:${end}`;
    if (!app.cine.has(id)) return false;
    const num = (x) => (Number.isFinite(x) ? x : undefined);
    const own = model.named?.title ?? model.title;             // a replay with named endings shows the ending, else the campaign
    const ctx = { title: own && typeof own === 'object' ? { zh: String(own.zh ?? ''), en: String(own.en ?? ''), ja: String(own.ja ?? '') } : undefined,
      tone: typeof model.tone === 'string' ? model.tone : undefined, days: num(model.days), year: num(extra.year), lat: num(extra.lat), lon: num(extra.lon), summary: extra.summary };
    await Promise.race([Promise.resolve(app.cine.play(id, ctx)), new Promise((r) => setTimeout(r, 75000))]);
    return true;
  } catch (e) { console.warn('[campaign] epilogue', e); return false; }
}
