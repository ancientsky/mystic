// Top bar: date, speed, resources, global meters, threat badge, and the lives-saved plate under it.
import { rollNumber } from './film.js';
import { h, T, t, icon, txt, cls, data, fmtNum, fmtCompact, fmtPct, funds, big, signed, dateOf, clamp01, key, setKids, addKids } from './util.js';
import { emblem } from '../kit/icons.js';
import { tooltip } from '../kit/overlay.js';
import { AnimatedNumber } from '../kit/display.js';
import { createScope } from '../kit/dom.js';
import { uiSound } from '../kit/sound.js';
import { FullscreenButton } from '../screens/chrome.js';
import { SPEEDS } from '../../game/clock.js';

const METERS = [
  { id: 'trust', icon: 'heart', bad: 'low' }, { id: 'economy', icon: 'chart', bad: 'low' },
  { id: 'confidence', icon: 'award', bad: 'low' }, { id: 'infodemic', icon: 'megaphone', bad: 'high' },
];
const toneOf = (m, v) => (m.bad === 'low' ? (v < 0.3 ? 'red' : v < 0.5 ? 'amber' : 'cyan') : v > 0.5 ? 'red' : v > 0.25 ? 'amber' : 'cyan');

export function TopBar(ctx) {
  const { game } = ctx; const scope = createScope();
  let view = null; let mode = 'run'; let shownGo = false;
  const TIP = { held: 'hud.speed.held', wait: 'hud.speed.wait', busy: 'hud.speed.busy' };

  // ---- date & speed
  const dateMain = h('div', { class: 'top-date-main num' }); const dateSub = h('div', { class: 'top-date-sub' });
  // after a click with the pointer the button gives the focus back, so that the space bar always means pause
  const letGo = (ev) => { if (ev.detail > 0) ev.currentTarget.blur(); };
  const pauseIcon = h('span', { class: 'spd-ico' }, icon('pause')); const pauseLabel = h('span', { class: 'spd-label' });
  const pauseBtn = h('button', { type: 'button', class: 'spd spd-pause', dataset: { hud: 'speed-pause' }, on: { click: (ev) => { letGo(ev); if (pauseBtn.getAttribute('aria-disabled') === 'true') return; uiSound('ui.click'); game.togglePause(); } } }, pauseIcon, pauseLabel);
  const speedBtns = SPEEDS.map((s) => h('button', { type: 'button', class: 'spd', dataset: { speed: String(s), hud: `speed-${s}` }, 'aria-label': T(() => `${s}× ${t('hud.speed.n', { n: s })}`), on: { click: (ev) => { letGo(ev); uiSound('ui.click'); game.chooseSpeed(s); } } },
    h('span', { class: 'num' }, `${s}×`)));
  const dayFill = h('i'); let dayShown = -1;   // how much of the current day has passed: the sign that time is moving
  const speed = h('div', { class: 'top-speed', role: 'group', 'aria-label': T('hud.speed.label'), dataset: { hud: 'speed' } }, pauseBtn, speedBtns, h('span', { class: 'day-bar', 'aria-hidden': 'true' }, dayFill));
  scope.add(tooltip(pauseBtn, () => h('span', null, t(TIP[mode] || 'hud.speed.toggle'), ' ', key(t('ui.key.space'))), { placement: 'bottom' }));

  // ---- resources
  function Res(id, ic, tip) {
    const value = h('span', { class: 'res-value num' }); const sub = h('span', { class: 'res-sub num' }); const fx = h('span', { class: 'res-fx', 'aria-hidden': 'true' });
    const el = h('div', { class: 'res', tabIndex: 0, dataset: { hud: `res-${id}` } }, icon(ic), h('div', { class: 'res-text' }, h('span', { class: 'res-label' }, T(`hud.res.${id}`)), h('div', { class: 'res-line' }, value, sub)), fx);
    scope.add(tooltip(el, tip, { placement: 'bottom' }));
    let last = null;
    return { el, value, sub, flash(v, threshold) {
      if (last !== null && Math.abs(v - last) >= threshold && !document.hidden) {
        const d = v - last; const chip = h('span', { class: ['res-delta', d > 0 ? 'is-up' : 'is-down'] }, signed(Math.round(d), fmtNum));
        setKids(fx, chip);
        chip.addEventListener('animationend', () => chip.remove(), { once: true });
      }
      last = v;
    } };
  }
  let lastFunds = null; let stopRoll = null;
  const tipLines = (...lines) => () => h('div', { class: 'tip-lines' }, lines.map((l) => h('div', null, typeof l === 'function' ? l() : t(l))));
  const res = {
    funds: Res('funds', 'coins', tipLines('hud.res.funds.tip', () => (view ? t('hud.res.funds.income', { n: fmtNum(view.resources.income, 1) }) : ''))),
    pc: Res('pc', 'scales', tipLines('hud.res.pc.tip')),
    teams: Res('teams', 'users', tipLines('hud.res.teams.tip', () => (view ? t('hud.res.teams.detail', { idle: view.resources.teamsIdle, total: view.resources.teamsTotal }) : ''))),
    labs: Res('labs', 'flask', tipLines('hud.res.labs.tip', () => (view ? t('hud.res.labs.detail', { active: view.resources.researchActive, slots: view.resources.researchSlots }) : ''))),
  };
  // a campaign that keeps its own purse shows it here instead of the engine's (one ledger on screen, never two):
  // ext.topbarResources = [{ id, labelKey, icon, tipKey, read(view) → { value:number, text?, sub?, low? } }]
  const extRes = (Array.isArray(ctx.ext?.topbarResources) ? ctx.ext.topbarResources : []).filter((r) => r && typeof r.id === 'string' && typeof r.read === 'function').slice(0, 4).map((def) => {
    const value = h('span', { class: 'res-value num' }); const sub = h('span', { class: 'res-sub num' });
    const el = h('div', { class: 'res', tabIndex: 0, dataset: { hud: `res-${def.id}` } }, icon(def.icon || 'coins'), h('div', { class: 'res-text' }, h('span', { class: 'res-label' }, T(def.labelKey)), h('div', { class: 'res-line' }, value, sub)));
    if (def.tipKey) scope.add(tooltip(el, T(def.tipKey), { placement: 'bottom' }));
    return { def, el, value, sub };
  });
  if (extRes.length) { res.funds.el.hidden = true; res.pc.el.hidden = true; if (ctx.ext.topbarResources.replaceAll) { res.teams.el.hidden = true; res.labs.el.hidden = true; } }
  const resources = h('div', { class: 'top-res', dataset: { hud: 'resources' } }, extRes.map((r) => r.el), Object.values(res).map((r) => r.el));

  // ---- meters
  const meters = METERS.map((m) => {
    const value = h('span', { class: 'meter-value num' }); const arrow = h('span', { class: 'meter-arrow', 'aria-hidden': 'true' }); const fill = h('span', { class: 'meter-fill' });
    const el = h('div', { class: 'meter', tabIndex: 0, dataset: { hud: `meter-${m.id}` } }, icon(m.icon), h('div', { class: 'meter-text' }, h('span', { class: 'meter-label' }, T(`hud.meter.${m.id}`)), h('div', { class: 'meter-line' }, value, arrow)), h('span', { class: 'meter-bar' }, fill));
    scope.add(tooltip(el, tipLines(`hud.meter.${m.id}.tip`), { placement: 'bottom' }));
    return { ...m, el, value, arrow, fill, hist: [], lastDay: -1 };
  });
  // a campaign may replace the four engine meters with its own (read(view) → { value 0..1, text?, tone?, trend? })
  const extMeters = (Array.isArray(ctx.ext?.topbarMeters) ? ctx.ext.topbarMeters : []).filter((m) => m && typeof m.id === 'string' && typeof m.read === 'function').slice(0, 5).map((m) => {
    const value = h('span', { class: 'meter-value num' }); const arrow = h('span', { class: 'meter-arrow', 'aria-hidden': 'true' }); const fill = h('span', { class: 'meter-fill' });
    const el = h('div', { class: 'meter', tabIndex: 0, dataset: { hud: `meter-${m.id}` } }, icon(m.icon || 'chart'), h('div', { class: 'meter-text' }, h('span', { class: 'meter-label' }, T(m.labelKey)), h('div', { class: 'meter-line' }, value, arrow)), h('span', { class: 'meter-bar' }, fill));
    if (m.tipKey) scope.add(tooltip(el, T(m.tipKey), { placement: 'bottom' }));
    return { def: m, el, value, arrow, fill };
  });
  const useExt = extMeters.length > 0;
  const meterBox = h('div', { class: 'top-meters', dataset: { hud: 'meters' } }, (useExt ? extMeters : meters).map((m) => m.el));
  if (ctx.ext?.resources === false) resources.hidden = true;

  // ---- threat badge
  const threatName = h('span', { class: 'threat-name' }); const threatSegs = Array.from({ length: 5 }, () => h('i'));
  const threat = h('div', { class: 'top-threat', tabIndex: 0, dataset: { hud: 'threat', level: '0' } }, h('span', { class: 'threat-label' }, T('hud.threat.label')), threatName, h('span', { class: 'threat-segs', 'aria-hidden': 'true' }, threatSegs));
  scope.add(tooltip(threat, tipLines('hud.threat.tip'), { placement: 'bottom' }));

  const full = FullscreenButton(ctx.app, { class: 'top-full' }); if (full) scope.use(full); // small screens have it in the pause menu
  const menu = h('div', { class: 'top-menu' },
    // a touch screen has no H key: the same list ("what can I do now?") sits behind a button there, in place of the key map
    h('button', { type: 'button', class: 'icon-btn btn-ghost only-touch', dataset: { hud: 'btn-now' }, 'aria-label': T('pace.ui.now'), on: { click: () => { uiSound('ui.click'); ctx.app.game?.pacing?.whatNow?.(); } } }, icon('help')),
    full,
    h('button', { type: 'button', class: 'icon-btn btn-ghost only-keys', 'aria-label': T('ui.help.title'), title: T('ui.help.title'), on: { click: () => { uiSound('ui.click'); ctx.app.ui.showHelp(); } } }, icon('keyboard')),
    h('button', { type: 'button', class: 'icon-btn btn-ghost', dataset: { hud: 'btn-menu' }, 'aria-label': T('ui.pause.title'), title: T('ui.pause.title'), on: { click: () => { uiSound('ui.click'); ctx.app.ui.showPauseMenu(); } } }, icon('menu')));

  const el = h('header', { class: 'hud-top', dataset: { hud: 'topbar' } },
    h('div', { class: 'top-brand' }, emblem({ class: 'top-emblem', animated: false }), h('div', { class: 'top-date', dataset: { hud: 'date' } }, dateMain, dateSub)),
    speed, resources, meterBox, threat, menu);

  // ---- lives saved plate
  const savedNum = scope.use(AnimatedNumber({ value: 0, format: (v) => big(Math.round(v)), duration: 900, class: 'saved-num' }));
  const savedSub = h('div', { class: 'saved-sub' }); const savedLabel = h('div', { class: 'saved-label' }, T('hud.saved.label'));
  const saved = h('div', { class: 'hud-saved is-pending', dataset: { hud: 'saved' }, role: 'status', 'aria-live': 'off' }, savedLabel, h('div', { class: 'saved-value' }, savedNum), savedSub);
  let savedShown = null;

  function update(v, meta) {
    view = v;
    // a campaign whose step is not a day (ext.clock) names its own date and step: { main, sub }
    const own = typeof ctx.ext?.clock === 'function' ? ctx.ext.clock(v) : null;
    txt(dateMain, own?.main ?? dateOf(v));
    txt(dateSub, `${own?.sub ?? t('hud.dayN', { n: fmtNum(v.day) })} · ${t(typeof v.phaseKey === 'string' ? v.phaseKey : typeof v.national?.phaseKey === 'string' ? v.national.phaseKey : `sim.phase.${v.phase}`)}`);   // a national or period game may name its own phases
    // resources
    const r = v.resources;
    // a purchase or a grant rolls the figure to its new value; the daily trickle just updates it
    const jump = lastFunds !== null && Math.abs(r.funds - lastFunds) >= Math.max(4, Math.abs(r.income) * 2.5);
    stopRoll?.(); stopRoll = null;
    if (jump) { res.funds.value.__s = null; stopRoll = rollNumber(res.funds.value, lastFunds, r.funds, { ms: 650, fmt: funds }); } else txt(res.funds.value, funds(r.funds));
    lastFunds = r.funds;
    txt(res.funds.sub, t('hud.res.perDay', { n: signed(Math.round(r.income * 10) / 10, (x) => fmtNum(x, 1)) }));
    cls(res.funds.el, 'is-low', r.funds < 40);
    txt(res.pc.value, fmtNum(Math.round(r.pc))); txt(res.pc.sub, '/100'); cls(res.pc.el, 'is-low', r.pc < 8);
    txt(res.teams.value, fmtNum(r.teamsIdle)); txt(res.teams.sub, `/${fmtNum(r.teamsTotal)} ${t('hud.res.idle')}`);
    txt(res.labs.value, fmtNum(r.researchActive)); txt(res.labs.sub, `/${fmtNum(r.researchSlots)}`);
    res.funds.flash(r.funds, Math.max(4, Math.abs(r.income) * 2.5)); res.pc.flash(r.pc, 1.5); res.teams.flash(r.teamsTotal, 1);
    // meters
    for (const x of extRes) {
      let o = null; try { o = x.def.read(v); } catch { o = null; }
      if (!o) continue;
      txt(x.value, o.text ?? fmtNum(Math.round(Number(o.value) || 0))); txt(x.sub, o.sub ?? ''); cls(x.el, 'is-low', !!o.low);
    }
    for (const m of extMeters) {
      let r = null; try { r = m.def.read(v); } catch { r = null; }
      const val = clamp01(Number(r?.value) || 0);
      txt(m.value, r?.text != null ? String(r.text) : fmtPct(val, 0)); data(m.arrow, 'dir', r?.trend === 'up' || r?.trend > 0 ? 'up' : r?.trend === 'down' || r?.trend < 0 ? 'down' : 'flat'); data(m.arrow, 'good', r?.good == null ? null : r.good ? '1' : '0');
      data(m.el, 'tone', r?.tone || 'cyan');
      const p = Math.round(val * 100); if (m.__p !== p) { m.__p = p; m.fill.style.transform = `scaleX(${p / 100})`; }
    }
    if (!useExt) for (const m of meters) {
      const val = v.meters[m.id] ?? 0;
      if (m.id === 'infodemic') { const tk = v.terms?.infodemic; const k = tk && tk.available === false && typeof tk.key === 'string' ? tk.key : 'hud.meter.infodemic'; if (m.labelKey !== k) { m.labelKey = k; const lab = m.el.querySelector('.meter-label'); if (lab) lab.textContent = t(k); } }   // before 2003: "rumour and the press"
      if (m.lastDay !== v.day) { if (v.day < m.lastDay) m.hist.length = 0; m.lastDay = v.day; m.hist.push(val); if (m.hist.length > 8) m.hist.shift(); }
      const d = val - m.hist[0]; const dir = d > 0.012 ? 'up' : d < -0.012 ? 'down' : 'flat';
      txt(m.value, fmtPct(val, 0)); data(m.arrow, 'dir', dir);
      data(m.arrow, 'good', dir === 'flat' ? null : (dir === 'up') === (m.bad === 'low') ? '1' : '0');
      data(m.el, 'tone', toneOf(m, val));
      const p = Math.round(clamp01(val) * 100); if (m.__p !== p) { m.__p = p; m.fill.style.transform = `scaleX(${p / 100})`; }
    }
    // threat
    const lv = meta.threat; data(threat, 'level', String(lv)); txt(threatName, t(`hud.threat.${lv}`));
    threatSegs.forEach((s, i) => cls(s, 'is-on', i < lv));
    // saved
    // Lives saved is credited only when the player's own orders can account for it and the estimate is clear of
    // its own error; otherwise the plate says the run is level with the world where nobody acted. Never a minus sign.
    const ls = v.global.livesSaved; const acted = meta.acted ?? 1;
    const floor = ls ? Math.max(20, 0.02 * ((v.global.repDeaths || 0) + Math.abs(ls.est))) : 0;
    // the engine's own verdict decides when it gives one (view.counterfactual.significant, SIM_API §17.4); the floor is the fallback
    const level = v.counterfactual ? v.counterfactual.significant === false : false;
    const sign = !ls ? null : level ? 0 : acted > 0 && ls.lo > 0 && ls.est >= floor ? 1 : acted > 0 && ls.hi < 0 && -ls.est >= floor ? -1 : 0;
    cls(saved, 'is-pending', !ls); cls(saved, 'is-negative', sign === -1); cls(saved, 'is-level', sign === 0);
    if (sign) {
      const n = Math.abs(ls.est);
      if (savedShown === null) savedNum.jump(0);
      if (savedShown !== n) { savedShown = n; savedNum.set(n); }
      const a = Math.abs(sign > 0 ? ls.lo : ls.hi); const b = Math.abs(sign > 0 ? ls.hi : ls.lo);
      txt(savedSub, t('hud.saved.range', { lo: fmtCompact(a, 1), hi: fmtCompact(b, 1) }));
      txt(savedLabel, t(sign < 0 ? 'hud.saved.labelNeg' : 'hud.saved.label'));
    } else if (ls) {
      savedShown = null; txt(savedLabel, t('hud.saved.level')); txt(savedSub, t(acted > 0 ? 'hud.saved.levelNoise' : 'hud.saved.levelIdle'));
    } else { savedShown = null; txt(savedSub, t(v.global.detected ? 'hud.saved.early' : 'hud.saved.pending')); txt(savedLabel, t('hud.saved.label')); }
  }

  function setClock(snap) {
    const running = !snap.paused; mode = snap.mode || (running ? 'run' : snap.user ? 'paused' : 'busy');
    const go = mode === 'paused' || mode === 'held' || mode === 'wait'; const label = go ? 'hud.speed.play' : 'hud.speed.pause';
    if (go !== shownGo) { shownGo = go; setKids(pauseIcon, icon(go ? 'play' : 'pause')); }
    txt(pauseLabel, t(label)); pauseBtn.setAttribute('aria-label', TIP[mode] ? `${t(label)}: ${t(TIP[mode])}` : t(label));
    cls(pauseBtn, 'is-paused', go); pauseBtn.setAttribute('aria-disabled', String(mode === 'busy' || mode === 'ended'));
    for (const b of speedBtns) { const on = Number(b.dataset.speed) === snap.speed; b.setAttribute('aria-pressed', String(on)); cls(b, 'is-on', on && running); cls(b, 'is-set', on); }
    data(el, 'clock', running ? 'run' : snap.user ? 'paused' : 'held');
  }
  function setDayProgress(f) { const n = Math.round(clamp01(f) * 60); if (n !== dayShown) { dayShown = n; dayFill.style.transform = `scaleX(${n / 60})`; } }

  return { el, saved, update, setClock, setDayProgress, destroy() { stopRoll?.(); scope.destroy(); } };
}
