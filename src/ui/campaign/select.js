// Campaign select, laid out like choosing a film: the focused campaign's title stands over its key art (the live globe,
// flown and graded for it); the others wait on a rail of stills along the bottom. One entry per registered campaign
// (src/campaign/registry.js); 'coming' ones are shown but cannot be started. Opened from the title menu.
import { h, T, createScope } from '../kit/dom.js';
import { Button, Segmented } from '../kit/controls.js';
import { icon } from '../kit/icons.js';
import { uiSound } from '../kit/sound.js';
import { hasKey, onLangChange } from '../../i18n/index.js';
import { Page } from '../screens/chrome.js';
import { listCampaigns, loadCampaigns, onCampaignRegistered } from '../../campaign/index.js';
import { seenList, completedCount } from '../../campaign/shared.js';
import { FilmGrain, watchGrain } from '../hud/film.js';

const TOTALS = { unknown: 8, phantom: 8 };
/**
 * Key art: where the live globe goes and how it is graded while a campaign is in focus. A registered campaign may
 * carry its own `keyArt` ({ lat, lon, distance, tilt, grade, amount, channel }) and `teaserKey`; these are the defaults.
 */
const KEY_ART = {
  global: { lat: 18, lon: 12, distance: 2.9, tilt: 8, grade: 'calm', amount: 0.6 },
  unknown: { lat: 22.63, lon: 120.3, distance: 1.75, tilt: 24, grade: 'mystery', amount: 0.9, channel: 'fog' },
  phantom: { lat: 25.03, lon: 121.56, distance: 2.5, tilt: 18, grade: 'phantom', amount: 0.9, channel: 'belief', glitch: true },
  taiwan: { lat: 23.7, lon: 120.95, distance: 1.45, tilt: 30, grade: 'hope', amount: 0.45 },
  history: { lat: 51.51, lon: -0.13, distance: 2.3, tilt: 16, grade: 'archive', amount: 0.9 },
  abroad: { lat: 27, lon: 152, distance: 2.75, tilt: 20, grade: 'hope', amount: 0.7 },          // the ocean between the outbreak and home
};
const artOf = (def) => ({ ...(KEY_ART[def.id] || KEY_ART.global), ...(def.keyArt && typeof def.keyArt === 'object' ? def.keyArt : {}) });
const two = (n) => String(n).padStart(2, '0');

export function CampaignSelectScreen(app) {
  const scope = createScope(); watchGrain(app);
  const chosen = {};                                // campaignId → { optionId: value }
  // campaignId → data: URL of the key art once it has been on screen; remembered between visits so the rail is never
  // blank twice (only our own JPEG thumbnails are ever read back)
  const STILLS_KEY = 'mystic.campaign.stills';
  const okStill = (u) => typeof u === 'string' && u.length < 90000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u);
  const stills = new Map();
  try { const raw = JSON.parse(localStorage.getItem(STILLS_KEY) || '{}'); for (const k of Object.keys(raw || {}).slice(0, 12)) if (/^[a-z0-9-]{2,24}$/.test(k) && okStill(raw[k])) stills.set(k, raw[k]); } catch { /* none yet */ }
  const keepStills = () => { try { localStorage.setItem(STILLS_KEY, JSON.stringify(Object.fromEntries(stills))); } catch { /* full or unavailable */ } };
  let starting = false; let touched = false; let current = null; let flyTimer = 0; let stillTimer = 0; let gone = false;
  const r = () => app.renderer;
  const call = (fn) => { try { return fn(); } catch { return undefined; } };
  const reduced = () => !!app.settings.isReducedMotion?.();

  function start(def) {
    if (starting) return;
    if (def.plain) { app.ui.router.go('newgame'); return; }
    starting = true;
    const c = app.profile.get('commander', ''); const commander = typeof c === 'string' ? c : '';
    // the campaign's own pre-start step (a posting, a year…): its answer is merged into the options; null = backed out
    if (def.setup) { page.el.classList.add('is-setup'); page.el.inert = true; page.el.setAttribute('aria-hidden', 'true'); }     // the poster steps back while the campaign asks its own questions
    Promise.resolve(def.setup ? def.setup(app, { options: { ...(chosen[def.id] || {}) } }) : {})
      .then((picked) => {
        if (def.setup && (picked === null || picked === undefined || typeof picked !== 'object')) return null;
        return app.startGame({ config: { campaign: { id: def.id, options: { ...(chosen[def.id] || {}), ...(picked || {}) } }, seed: Date.now().toString(36), commander } });
      })
      .catch((e) => console.error('[campaign] start', e)).finally(() => { starting = false; page.el.classList.remove('is-setup'); page.el.inert = false; page.el.removeAttribute('aria-hidden'); });
  }

  // ---- the stage: the focused campaign's title over its key art (the live globe, flown and graded)
  const stage = h('section', { class: 'csel-stage', 'aria-live': 'polite' });
  const rail = h('div', { class: 'csel-rail', role: 'tablist', 'aria-label': T('campaign.select.title'), 'aria-orientation': 'horizontal' });

  function stageOf(def, index) {
    const ready = def.status === 'ready';
    const seen = seenList(app, def.id).length; const total = TOTALS[def.id]; const runs = completedCount(app, def.id);
    const opts = ready ? def.options.filter((o) => o.kind === 'choice' && Array.isArray(o.values) && o.values.length > 1 && (typeof o.when !== 'function' || (() => { try { return !!o.when(app); } catch { return false; } })())).map((o) => {
      chosen[def.id] ||= {}; chosen[def.id][o.id] ??= o.values[0].id;
      return h('div', { class: 'csel-opt' }, h('span', { class: 'kicker' }, T(o.labelKey)), Segmented({ label: T(o.labelKey), options: o.values.map((v) => ({ value: v.id, label: T(v.labelKey) })), value: chosen[def.id][o.id], onChange: (v) => { chosen[def.id][o.id] = v; } }));
    }) : [];
    const teaser = def.teaserKey && hasKey(def.teaserKey) ? def.teaserKey : hasKey(`campaign.${def.id}.teaser`) ? `campaign.${def.id}.teaser` : null;
    return h('article', { class: ['csel-card', !ready && 'is-coming'], id: `csel-panel-${def.id}`, role: 'tabpanel', 'aria-labelledby': `csel-tab-${def.id}`, dataset: { campaign: def.id, accent: def.accent, status: def.status } },
      h('div', { class: 'csel-no num', 'aria-hidden': 'true' }, two(index + 1)),
      h('div', { class: 'csel-tag' }, T(def.taglineKey)),
      h('h2', { class: 'csel-title' }, T(def.titleKey)),
      h('div', { class: 'csel-rule', 'aria-hidden': 'true' }),
      // one line sells the film; the long description stays one click away for those who want it
      teaser ? h('p', { class: 'csel-teaser' }, T(teaser)) : h('p', { class: 'csel-teaser csel-teaser-long' }, T(def.descKey)),
      h('div', { class: 'csel-facts' },
        def.metaKey && hasKey(def.metaKey) ? h('span', { class: 'csel-meta' }, T(def.metaKey)) : null,
        total && runs ? h('span', { class: 'csel-progress' }, icon('eye'), h('span', null, T('campaign.select.progress', { n: seen, total }))) : null),
      teaser ? h('details', { class: 'csel-more' }, h('summary', null, T('campaign.select.more')), h('p', { class: 'csel-desc' }, T(def.descKey))) : null,
      h('div', { class: 'csel-foot' }, opts,
        ready ? Button({ label: T(def.plain ? 'campaign.select.standard' : 'campaign.select.begin'), variant: 'primary', size: 'lg', icon: 'play', onClick: () => start(def), attrs: { 'data-campaign-start': def.id } })
          : h('div', { class: 'csel-coming' }, icon('lock'), h('span', null, T('campaign.select.coming')))));
  }

  function tabOf(def, index) {
    const still = stills.get(def.id);
    return h('button', { type: 'button', class: ['csel-tab', def.status !== 'ready' && 'is-coming'], id: `csel-tab-${def.id}`, role: 'tab', 'aria-selected': String(current === def.id), 'aria-controls': `csel-panel-${def.id}`, tabIndex: current === def.id ? 0 : -1,
      dataset: { campaignTab: def.id, accent: def.accent }, on: { click: () => { touched = true; focusOn(def.id, true); }, pointerenter: () => { touched = true; focusOn(def.id, false); }, focus: () => focusOn(def.id, false) } },
    still ? h('img', { class: 'csel-still', src: still, alt: '' }) : h('span', { class: 'csel-still csel-still-blank', 'aria-hidden': 'true' }, icon(def.glyph)),
    h('span', { class: 'csel-tab-no num', 'aria-hidden': 'true' }, two(index + 1)),
    h('span', { class: 'csel-tab-text' }, h('span', { class: 'csel-tab-tag' }, T(def.taglineKey)), h('b', null, T(def.titleKey))));
  }

  /** Fly and grade the globe for a campaign: the picture behind the title is its key art. */
  function showArt(def) {
    const a = artOf(def); const still = reduced();
    call(() => r().setMood?.({ grade: a.grade, amount: a.amount ?? 0.8, seconds: still ? 0 : 1.6 }));
    for (const ch of ['fog', 'belief']) call(() => r().setCountryChannel?.(ch, null));
    if (a.channel === 'belief' && app.world) call(() => { const v = new Float32Array(app.world.countries.length); for (let i = 0; i < v.length; i++) v[i] = 0.25 + 0.6 * Math.abs(Math.sin(i * 12.9898)); r().setCountryChannel?.('belief', v); });
    if (a.channel === 'fog' && app.world) call(() => { const v = new Float32Array(app.world.countries.length).fill(0.55); r().setCountryChannel?.('fog', v); });
    call(() => r().flyTo?.({ lat: a.lat, lon: a.lon, distance: a.distance, tilt: a.tilt ?? 14, seconds: still ? 0 : 3.2 })?.catch?.(() => {}));
    if (a.glitch && !still) setTimeout(() => { if (!gone && current === def.id) call(() => r().glitch?.(0.6)); }, 2200);
    // once the shot has settled, keep a still of it for this campaign's tab
    clearTimeout(stillTimer);
    stillTimer = setTimeout(() => { if (gone || current !== def.id) return; const url = call(() => app.captureThumb?.()); if (okStill(url) && stills.get(def.id) !== url) { stills.set(def.id, url); keepStills(); drawRail(); } }, still ? 400 : 3900);
  }

  function drawStage() {
    const list = listCampaigns(); const i = Math.max(0, list.findIndex((d) => d.id === current)); const def = list[i]; if (!def) { stage.replaceChildren(); return; }
    stage.dataset.accent = def.accent || ''; stage.replaceChildren(stageOf(def, i));
  }
  function drawRail() {
    const hadFocus = rail.contains(document.activeElement);
    rail.replaceChildren(...listCampaigns().map(tabOf));
    if (hadFocus) rail.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
  }
  function focusOn(id, andStartFocus) {
    if (gone) return;
    if (id !== current) {
      current = id; uiSound('ui.hover'); drawStage();
      for (const b of rail.children) { const on = b.dataset.campaignTab === id; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }
      // on a narrow screen the rail scrolls: keep the chosen film in it
      const tab = [...rail.children].find((b) => b.dataset.campaignTab === id); if (tab && rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' });
      const def = listCampaigns().find((d) => d.id === id);
      clearTimeout(flyTimer); flyTimer = setTimeout(() => { if (!gone && def && current === id) showArt(def); }, 140);   // do not chase a sweeping pointer
    }
    if (andStartFocus) stage.querySelector('[data-campaign-start]')?.focus({ preventScroll: true });
  }
  rail.addEventListener('keydown', (ev) => {
    const list = listCampaigns(); const i = list.findIndex((d) => d.id === current); let n = -1;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') n = (i + 1) % list.length; else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') n = (i - 1 + list.length) % list.length;
    else if (ev.key === 'Home') n = 0; else if (ev.key === 'End') n = list.length - 1;
    if (n < 0) return;
    ev.preventDefault(); touched = true; focusOn(list[n].id, false); rail.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
  });
  function draw() {
    const list = listCampaigns();
    if (!list.some((d) => d.id === current)) current = null;
    const first = current || list[0]?.id; current = null; drawRail(); if (first) focusOn(first, false);
  }
  function redraw() { const id = current; drawStage(); drawRail(); current = id; }

  scope.add(onCampaignRegistered(() => redraw()));
  scope.add(onLangChange(() => redraw()));
  call(() => r()?.setInteractive?.(false)); call(() => r()?.setAutoRotate?.(false)); call(() => r()?.stopShots?.());
  draw();
  // until every campaign has registered, the stage shows whichever came first: settle on the first in play order
  // unless the player has already chosen one
  loadCampaigns().then(() => { if (gone) return; if (!touched) { current = null; draw(); } else redraw(); });
  const page = Page({ app, title: T('campaign.select.title'), kicker: T('campaign.select.kicker'), class: 'page-wide page-campaigns' }, stage, rail);
  page.el.append(h('div', { class: 'csel-shade', 'aria-hidden': 'true' }), FilmGrain());
  queueMicrotask(() => { uiSound('ui.open'); stage.querySelector('[data-campaign-start]')?.focus({ preventScroll: true }); });
  return { el: page.el, destroy: () => {
    gone = true; clearTimeout(flyTimer); clearTimeout(stillTimer); scope.destroy();
    for (const ch of ['fog', 'belief']) call(() => r()?.setCountryChannel?.(ch, null));
    call(() => r()?.setMood?.({ grade: 'calm', amount: 0.6, seconds: 1.2 }));
  } };
}

/** Register the screen with the router (once) and open it. */
export function openCampaignSelect(app) {
  const r = app.ui.router;
  if (!openCampaignSelect.done) { r.register('campaigns', CampaignSelectScreen); openCampaignSelect.done = true; }
  return r.go('campaigns');
}
